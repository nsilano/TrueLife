import Foundation

let GIGS_PER_YEAR = 8
let RECRUIT_FEE = 250

extension Game {
    // MARK: Freelance gigs
    public func gigMiss(_ g: JSON) -> [String] {
        var m: [String] = []
        if let x = g["charm"].intOpt, c.st.charm < x { m.append("Charm \(x)+") }
        if let x = g["smarts"].intOpt, c.st.smarts < x { m.append("Smarts \(x)+") }
        if let x = g["fit"].intOpt, c.fit < x { m.append("Fitness \(x)+") }
        if g.has("skill") { let k = g["skill"][0].string, v = g["skill"][1].int; if (c.skills[k] ?? 0) < v { m.append("\(T("HOBBIES")[k]["name"].string) skill \(v)+") } }
        if g["car"].bool && c.car == nil { m.append("A car") }
        return m
    }
    public func doGig(_ id: String) -> Result {
        guard let g = T("GIGS").array.first(where: { $0["id"].string == id }) else { return NO("Pick a gig.") }
        if c.prison != nil { return NO("Not from in here.") }
        if c.age < g["min"].int { return NO("You're too young for that gig.") }
        if c.yr.gigs >= GIGS_PER_YEAR { return NO("You've done enough gigs this year. Time to rest.") }
        kick = g["name"].string; defer { kick = nil }
        return act(8) {
            c.yr.gigs += 1
            let miss = gigMiss(g)
            if !miss.isEmpty {
                add("mood", -2); let t = pickS(T("GIG_NO").strings)
                return R(t, modal: Modal(kicker: g["name"].string, title: "No luck", body: t + "\n\nYou were missing: \(miss.joined(separator: ", ")).", tone: "no", bars: [], money: 0))
            }
            let stat: Int = g.has("smarts") ? c.st.smarts : g.has("charm") ? c.st.charm : g.has("fit") ? c.fit : g.has("skill") ? (c.skills[g["skill"][0].string] ?? 0) : 50
            let pay0 = g["pay"].ints
            var pay = jsRound(Double(ri(pay0[0], pay0[1])) * (0.8 + Double(stat) / 160))
            let txt = pickS(g["txt"].strings)
            if ch(0.12) { pay = jsRound(Double(pay) * 1.8); c.money += pay; return R("\(txt) A happy customer left a big tip.") }
            if ch(0.06) { add("mood", -3); return R("\(txt) The client stiffed you on the last hour.") }
            c.money += pay; if g.has("fit") || g["id"].string == "lawn" { add("fitness", 1) }
            return R(txt)
        }
    }

    // MARK: Recruiter
    public func recruit() -> Result {
        if c.age < 18 { return NO("Recruiters only work with adults.") }
        if c.prison != nil { return NO("Not from in here.") }
        if c.yr.rec != nil { return NO("Your recruiter already sent you leads this year.") }
        if c.money < RECRUIT_FEE { return NO("The recruiter's fee is \(Fmt.money(RECRUIT_FEE)).") }
        return act(0) {
            c.money -= RECRUIT_FEE
            let ok = jobs.filter { $0.sector != "military" && $0.sector != "special" && jobStop($0) == nil && jobReqs($0).allSatisfy { $0.ok || $0.soft } }.sorted { (studyFits($0) ? 1 : 0) != (studyFits($1) ? 1 : 0) ? studyFits($0) : $0.salary > $1.salary }.prefix(6)
            c.yr.rec = ok.map { $0.id }
            return R(ok.isEmpty ? "The recruiter looked at your résumé and sighed. Nothing matches yet." : "The recruiter found \(ok.count) openings that match your résumé. They'll also put in a good word.")
        }
    }

    // MARK: Fighting
    public static let ranks = ["Newcomer", "Amateur", "Regional Contender", "National Contender", "Champion"]
    static let purse = [150, 1500, 12000, 90000, 900000], winsFor = [0, 3, 8, 16, 28]
    static let tiers: [(String, Double)] = [("Easier match", -1), ("Even match", 0), ("Step up", 1.2)]
    public func fightStop() -> String? {
        if c.prison != nil { return "Prison fights don't pay." }
        if c.age < 16 { return "You must be 16 to enter the scene." }
        if c.age > 46 { return "Your fighting days are over." }
        if c.st.health < 40 { return "You're too beaten up to fight. Rest and heal first." }
        return nil
    }
    public func fightOdds(_ t: Int) -> Double {
        let f = c.fight, r = f.rank
        return min(0.92, max(0.08, 0.5 + Double(c.fit - 50) / 160 + (Double(f.skill) - (Double(r) * 18 + Game.tiers[t].1 * 12 + 10)) / 110 + Double(c.st.health - 60) / 300 + Double(c.st.smarts - 50) / 400 + Double(martialBest()) * 0.025))
    }
    public static func oddsWord(_ p: Double) -> String { p >= 0.72 ? "Heavy favorite" : p >= 0.57 ? "Favored" : p >= 0.43 ? "Even odds" : p >= 0.28 ? "Underdog" : "Long shot" }
    public func trainFight() -> Result {
        if let s = fightStop(), c.age >= 16, c.age <= 46, c.st.health >= 40 { return NO(s) }
        if c.age < 16 { return NO("You must be 16.") }
        if c.age >= 18 && c.money < Pr.px(40) { return NO("A session at the fight gym costs \(Fmt.money(Pr.px(40))).") }
        if let e = yrLimit("trainf", 2, "trained") { return e }
        return act(15) {
            yrBump("trainf")
            if c.age >= 18 { c.money -= Pr.px(40) }
            c.fight.skill = min(100, c.fight.skill + ri(3, 6)); add("fitness", ri(1, 3)); calm(3)
            if ch(0.04) { add("health", -4); return R("You rolled your ankle sparring. Training continues, but slower.") }
            return R(pickS(["You hit the heavy bag until your knuckles went numb.", "You drilled footwork with an old coach who yells a lot.", "You sparred six rounds and learned something new each time."]))
        }
    }
    public func fightMatch(_ t: Int) -> Result {
        if let s = fightStop() { return NO(s) }
        if t < 0 || t >= Game.tiers.count { return NO("Pick a match.") }
        if c.yr.fights >= 3 { return NO("You've fought enough this year. Let your body heal.") }
        let p = fightOdds(t)
        return act(25) {
            c.yr.fights += 1
            let g = ch(0.9) ? "male" : "female"
            let opp = fname(g) + " \"" + pickS(["The Wall", "Hammer", "Ghost", "Mad Dog", "Slick", "Lightning", "Tank", "Cobra"]) + "\" " + lname()
            if ch(p) {
                var purse = jsRound(Double(Game.purse[c.fight.rank]) * (1 + Double(t) * 0.6) * Double(ri(8, 12)) / 10)
                if c.age < 18 { purse = jsRound(Double(purse) / 10) }
                c.money += purse; c.fight.w += 1; c.fight.earn += purse; c.fight.skill = min(100, c.fight.skill + 2); add("mood", 6); glow(2); add("health", -ri(0, 4))
                let m = "You beat \(opp) " + pickS(["by knockout in the second round.", "on a split decision.", "with a vicious body shot in round four.", "after a slugfest that had the crowd on its feet."])
                var rk = ""
                while c.fight.rank < 4 && c.fight.w >= Game.winsFor[c.fight.rank + 1] { c.fight.rank += 1; rk = " You've been promoted to \(Game.ranks[c.fight.rank])!"; glow(4) }
                return R(m + rk, title: rk.isEmpty ? "Victory!" : "Rank up!", tone: "yes")
            }
            c.fight.l += 1
            let consolation = jsRound(Double(Game.purse[c.fight.rank]) * 0.08); c.money += consolation; c.fight.earn += consolation
            add("health", -ri(3, 14)); add("mood", -5)
            var m = "\(opp) beat you " + pickS(["with a brutal right hook in round three.", "by decision after twelve long rounds.", "after you ran out of gas.", "with a knockout you don't remember."])
            if !hasCond("concussion") && ch(0.18) { c.conds.append("concussion"); m += " You were diagnosed with a concussion." }
            if c.st.health < 25 && ch(0.01) { die("a fatal injury in the ring"); return R(m) }
            return R(m, title: "Defeat", tone: "no")
        }
    }

    // MARK: Fast-track degrees
    public func fastTrack(_ kind: String, _ major: String) -> Result {
        let F = T("FAST")[kind]; if F.isNull { return NO("Pick a degree.") }
        if !T("MAJORS").strings.contains(major) { return NO("Pick a field.") }
        if c.prison != nil { return NO("Not from in here.") }
        if c.age < 18 { return NO("You must be 18.") }
        if !c.ed.diploma && c.ed.degrees.isEmpty { return NO("You need a high school diploma first.") }
        if inSchool || inCollege { return NO("Finish what you're enrolled in first.") }
        if kind == "bachelor" && c.ed.degrees.contains(where: { $0.level >= 3 }) { return NO("You already have a bachelor's degree.") }
        if kind == "master" && !c.ed.degrees.contains(where: { $0.level == 3 }) { return NO("You need a bachelor's degree first.") }
        if kind == "master" && c.ed.degrees.contains(where: { $0.level == 4 && $0.id == "master" }) { return NO("You already have a master's degree.") }
        let cost = F["cost"].int
        if c.money < cost { return NO("This costs \(Fmt.money(cost)).") }
        return act(0) {
            c.money -= cost; c.ed.degrees.append(Degree(id: kind, name: F["name"].string, field: major, level: F["level"].int)); c.ed.degree = major
            add("mood", 8); glow(4); add("smarts", 2)
            let n = F["name"].string.lowercased()
            return R("You paid \(Fmt.money(cost)) for a fast-track \(n) in \(major).", modal: Modal(kicker: "Fast-Track", title: "Overnight expert!", body: "A very discreet academy handed you a \(n) in \(major), a diploma frame and a firm handshake.\n\nNo classes. No exams. Plenty of questions at the next reunion.", tone: "yes", bars: [], money: -cost))
        }
    }

    // MARK: Social media
    public func socialStop() -> String? { c.prison != nil ? "No internet in here." : c.age < 10 ? "You're too young for social media." : nil }
    public static func fmtK(_ n: Int) -> String {
        n >= 1_000_000 ? String(format: "%.1fM", Double(n) / 1e6) : n >= 1000 ? (n >= 10000 ? String(format: "%.0fK", Double(n) / 1e3) : String(format: "%.1fK", Double(n) / 1e3)) : String(n)
    }
    public func socialAct(_ kind: String) -> Result {
        if let s = socialStop() { return NO(s) }
        let tbl: [String: (e: Int, cost: Int, g: (Int, Int), need: Int)] = ["post": (5, 0, (10, 60), 0), "live": (10, 0, (30, 200), 0), "promo": (0, 500, (200, 900), 0), "collab": (10, 0, (100, 800), 1000)]
        guard let K = tbl[kind] else { return NO("Pick something to do.") }
        if K.need > 0 && c.social.followers < K.need { return NO("Creators want \(Game.fmtK(K.need)) followers before they'll collab.") }
        if K.cost > 0 && c.money < K.cost { return NO("That costs \(Fmt.money(K.cost)).") }
        return act(K.e) {
            c.money -= K.cost; c.social.yp += 1; c.social.posts += 1
            let talent = 0.6 + Double(c.st.charm) / 80 + Double(c.looks) / 200
            var gain = jsRound(Double(ri(K.g.0, K.g.1)) * talent * (1 + Double(c.social.followers).squareRoot() / 80))
            if ch(0.04) {
                let v = ri(3, 8); gain *= v; c.social.followers += gain; glow(3); add("mood", 8)
                return R("Your \(kind == "live" ? "stream" : "post") went viral! You gained \(Game.fmtK(gain)) followers overnight.", title: "Gone viral!", tone: "yes")
            }
            if kind != "promo" && ch(0.05) {
                let lose = jsRound(Double(c.social.followers) * 0.2); c.social.followers = max(0, c.social.followers - lose); add("mood", -8); add("stress", 6)
                return R("A joke landed badly and the internet piled on. You lost \(Game.fmtK(lose)) followers.", title: "Canceled?", tone: "no")
            }
            c.social.followers += gain; add("mood", kind == "promo" ? 1 : 3)
            let L: [String] = kind == "live" ? ["You went live and chatted with fans for two hours.", "You streamed a Q&A and read every comment."] : kind == "collab" ? ["You teamed up with another creator and both of you got a bump."] : kind == "promo" ? ["You paid for a promotion and watched the numbers tick up."] : ["You posted a photo with a very good filter.", "You posted a clip that got a respectable number of likes."]
            return R(pickS(L) + " (+\(Game.fmtK(gain)) followers)")
        }
    }
    func ySocial() {
        let sc = c.social
        if sc.followers > 0 {
            let inc = jsRound(Double(socialIncome()) * (sc.yp > 0 ? 1 : 0.3))
            if inc > 0 { write("Your \(Game.fmtK(sc.followers)) followers brought in \(Fmt.money(inc)) in sponsorships.") }
            if sc.yp == 0 && c.age >= 10 { c.social.followers = jsRound(Double(sc.followers) * 0.9) }
        }
        c.social.yp = 0
    }
    func socialIncome() -> Int { c.social.followers >= 5000 ? jsRound(min(Double(c.social.followers) * 0.015, 400000)) : 0 }
}
