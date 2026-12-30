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
            tally("gig")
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
            let ok = jobs.filter { $0.id != "judge" && $0.sector != "military" && $0.sector != "special" && jobStop($0) == nil && jobReqs($0).allSatisfy { $0.ok || $0.soft } }.sorted { (studyFits($0) ? 1 : 0) != (studyFits($1) ? 1 : 0) ? studyFits($0) : $0.salary > $1.salary }.prefix(6)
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
            let up = learnTo(&c.fight.skill, ri(3, 6)); add("fitness", ri(1, 3)); calm(3)
            if ch(0.04) { add("health", -4); return R("You rolled your ankle sparring. Training continues, but slower.") }
            return R(pickS(["You hit the heavy bag until your knuckles went numb.", "You drilled footwork with an old coach who yells a lot.", "You sparred six rounds and went home sore."]) + (up > 0 ? " Fighting skill +\(up)." : c.fight.skill >= 100 ? "" : " " + Game.learnNone))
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
                c.money += purse; c.fight.w += 1; c.fight.earn += purse; learnTo(&c.fight.skill, 2); add("mood", 6); glow(2); add("health", -ri(0, 4))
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
    // Several platforms, one account each. Post from a dropdown of post types, go live, buy (fake) followers, request verification and sponsorships.
    // Followers also grow passively each year, faster the more you posted. Mirrors the social media section of web/src/extras.js.
    struct Platform { let name: String, icon: String, grow: Double, pay: Double, live: Bool, types: [String] }
    struct PostType { let name: String, v: Double, risk: Double, g: Double, st: String?, need: String?, r: [String] }
    static let genreArt = ["Thriller": "genre_thriller", "Horror": "movie_horror", "Sci-fi": "movie_scifi", "Romance": "movie_romance", "Comedy": "movie_comedy", "Mystery": "genre_mystery", "Drama": "movie_drama", "Western": "genre_western", "Action": "movie_action", "Fantasy": "genre_fantasy", "Adventure": "genre_adventure", "Medical": "genre_medical", "Crime": "genre_crime", "Family": "genre_family"]
    static let platArt = ["instagram": "app_photo", "tiktok": "app_short_video", "twitter": "app_microblog", "youtube": "app_video", "facebook": "app_friends", "snapchat": "app_snap"]
    static let platforms: [String: Platform] = [
        "instagram": Platform(name: "Instagram", icon: "star", grow: 1, pay: 1, live: true, types: ["meme", "selfie", "family", "food", "pet", "travel", "outfit", "fit"]),
        "tiktok": Platform(name: "TikTok", icon: "music", grow: 1.4, pay: 0.6, live: true, types: ["trend", "dance", "meme", "prank", "lipsync", "food", "pet", "family"]),
        "twitter": Platform(name: "Twitter", icon: "chat", grow: 0.8, pay: 0.5, live: false, types: ["meme", "hottake", "thread", "rant", "family", "food", "pet"]),
        "youtube": Platform(name: "YouTube", icon: "film", grow: 0.7, pay: 1.6, live: true, types: ["vlog", "prank", "gaming", "review", "tutorial", "family", "food"]),
        "facebook": Platform(name: "Facebook", icon: "globe", grow: 0.5, pay: 0.5, live: true, types: ["family", "meme", "food", "pet", "travel", "rant"]),
        "snapchat": Platform(name: "Snapchat", icon: "spark", grow: 0.6, pay: 0.4, live: false, types: ["selfie", "meme", "food", "pet", "family"]),
    ]
    /// Social media potential: m scales growth, cap is where growth starts to stall (0 = none), brk is the big-break range.
    public static let socTiers: [String: SocTier] = [
        "flop": SocTier(name: "Flop", m: 0.6, cap: 5e4), "normal": SocTier(name: "Normal", m: 1, cap: 5e5),
        "rising": SocTier(name: "Rising", m: 1.6, cap: 5e6, brk: (30000, 200000)), "star": SocTier(name: "Star", m: 2.5, cap: 0, brk: (300000, 1500000)),
    ]
    public static let socTierOrder = ["flop", "normal", "rising", "star"]
    public static let platOrder = ["instagram", "tiktok", "twitter", "youtube", "facebook", "snapchat"]
    static let postTypes: [String: PostType] = [
        "meme": PostType(name: "A TrueLife meme", v: 0.08, risk: 0.03, g: 1, st: nil, need: nil, r: ["You posted a meme about adulting. People tagged their friends in it.", "You posted a meme that was a little too relatable."]),
        "selfie": PostType(name: "A selfie", v: 0.03, risk: 0.01, g: 0.9, st: "looks", need: nil, r: ["You posted a selfie in perfect lighting.", "You posted a selfie. Forty takes, one winner."]),
        "family": PostType(name: "A family photo", v: 0.03, risk: 0.005, g: 0.8, st: nil, need: "family", r: ["You posted a photo with your family. Everyone said you look alike.", "You posted an old family photo. The comments were wholesome."]),
        "food": PostType(name: "A food photo", v: 0.03, risk: 0.005, g: 0.7, st: nil, need: nil, r: ["You posted a photo of your dinner before anyone could eat it.", "You posted a perfectly plated breakfast."]),
        "pet": PostType(name: "A pet photo", v: 0.07, risk: 0.003, g: 1.1, st: nil, need: "pet", r: ["You posted {pet} doing something adorable.", "You posted {pet} asleep in a ridiculous position."]),
        "travel": PostType(name: "A vacation photo", v: 0.04, risk: 0.01, g: 1, st: nil, need: nil, r: ["You posted a sunset photo with no caption. Mysterious.", "You posted a beach photo and made everyone jealous."]),
        "outfit": PostType(name: "An outfit of the day", v: 0.03, risk: 0.01, g: 0.9, st: "looks", need: nil, r: ["You posted your outfit of the day.", "You posted a mirror pic of a new outfit."]),
        "fit": PostType(name: "A workout video", v: 0.04, risk: 0.01, g: 0.9, st: "fit", need: nil, r: ["You posted a workout video. Very sweaty, very motivational.", "You posted your new personal best."]),
        "trend": PostType(name: "A TikTok trend", v: 0.1, risk: 0.03, g: 1.2, st: nil, need: nil, r: ["You jumped on the latest trend.", "You did the trend everyone's doing, with your own twist."]),
        "dance": PostType(name: "A dance video", v: 0.07, risk: 0.02, g: 1.1, st: nil, need: nil, r: ["You posted a dance video. Your moves were questionable but confident.", "You nailed a dance routine on the first take."]),
        "prank": PostType(name: "A prank video", v: 0.09, risk: 0.08, g: 1.2, st: nil, need: nil, r: ["You pranked a friend on camera.", "You posted a prank that had people screaming in the comments."]),
        "lipsync": PostType(name: "A lip sync", v: 0.05, risk: 0.01, g: 1, st: nil, need: nil, r: ["You lip synced to a song everyone knows.", "You posted a dramatic lip sync."]),
        "hottake": PostType(name: "A hot take", v: 0.08, risk: 0.1, g: 1, st: "smarts", need: nil, r: ["You posted a hot take and the replies lit up.", "You posted an opinion nobody asked for. Lots of people answered anyway."]),
        "thread": PostType(name: "A long thread", v: 0.05, risk: 0.03, g: 0.9, st: "smarts", need: nil, r: ["You posted a long thread that people actually read.", "You wrote a thread explaining something you know a lot about."]),
        "rant": PostType(name: "A rant", v: 0.05, risk: 0.06, g: 0.8, st: nil, need: nil, r: ["You ranted about bad drivers.", "You posted a rant about prices at the grocery store."]),
        "vlog": PostType(name: "A day-in-my-life vlog", v: 0.04, risk: 0.01, g: 1, st: nil, need: nil, r: ["You posted a vlog of your whole day.", "You filmed a vlog and edited it all night."]),
        "gaming": PostType(name: "A gaming video", v: 0.05, risk: 0.02, g: 1, st: nil, need: nil, r: ["You posted a gaming video with loud reactions.", "You posted a clip of your best play."]),
        "review": PostType(name: "A product review", v: 0.04, risk: 0.02, g: 0.9, st: "smarts", need: nil, r: ["You reviewed a gadget you bought.", "You posted an honest review. The brand did not like it."]),
        "tutorial": PostType(name: "A tutorial", v: 0.04, risk: 0.005, g: 0.9, st: "smarts", need: nil, r: ["You posted a tutorial that helped a lot of people.", "You posted a step-by-step how-to."]),
    ]
    static let livePost = PostType(name: "live stream", v: 0.06, risk: 0.05, g: 1.6, st: nil, need: nil, r: ["You went live and chatted with viewers for two hours.", "You streamed a Q&A and answered every question."])
    static let followerPacks: [(Int, Int)] = [(1000, 15), (10000, 120), (100000, 1000), (1000000, 9000)]
    static let sponsors = ["Brightbean Coffee", "Zipwave Energy", "Nestwell Mattresses", "Glowmint Toothpaste", "Pocketpal Phone Cases", "Fernwood Skincare", "Crunchwise Snacks", "Pulseband Fitness", "Tidewater Swimwear", "Snugpaw Pet Treats", "Cloudnest Pillows", "Saltbay Sunglasses", "Hearthbox Meal Kits", "Velvet Lane Candles", "Trailmark Backpacks", "Sparkfizz Soda"]
    static let familyRels: Set<String> = ["mother", "father", "sibling", "brother", "sister", "spouse", "partner", "fiance", "child", "grandmother", "grandfather", "grandchild", "stepparent", "stepchild"]
    public static let verifyMin = 10000, sponsorMin = 5000

    public static func fmtK(_ n: Int) -> String {
        func t(_ x: Double, _ p: Int) -> String { var s = String(format: "%.\(p)f", x); if s.hasSuffix(".0") { s.removeLast(2) }; return s }
        return n >= 1_000_000 ? t(Double(n) / 1e6, 1) + "M" : n >= 1000 ? t(Double(n) / 1e3, n >= 10000 ? 0 : 1) + "K" : String(n)
    }
    public func socialStop() -> String? { c.prison != nil ? "No internet in here." : parentSocial ? "Your parents manage these accounts until age 16." : c.age < 13 ? "You have to be 13 to sign up for social media." : nil }
    /// Makes sure the account table exists; moves an old single follower count onto Instagram.
    func socEnsure() {
        if c.social.acc == nil {
            var d: [String: SocialAccount] = [:]
            if c.social.followers > 0 { var a = SocialAccount(); a.f = c.social.followers; a.posts = c.social.posts; d["instagram"] = a }
            c.social.acc = d
        }
    }
    public func socAcc(_ pid: String) -> SocialAccount? { c.social.acc?[pid] }
    func setAcc(_ pid: String, _ f: (inout SocialAccount) -> Void) { socEnsure(); if var a = c.social.acc?[pid] { f(&a); c.social.acc?[pid] = a; c.social.followers = socTotal() } }
    public func socTotal() -> Int {
        if var acc = c.social.acc { for k in acc.keys { acc[k]!.f = min(acc[k]!.f, 2_000_000_000); acc[k]!.fake = min(acc[k]!.fake, 100_000_000) }; c.social.acc = acc }
        return (c.social.acc ?? [:]).values.reduce(0) { $0 + $1.total }
    }
    public func socHandle() -> String {
        if let h = c.social.handle { return h }
        let b0 = (c.first + c.last).lowercased().filter { $0.isLetter || $0.isNumber }, b = b0.isEmpty ? "user" : b0
        let h = "@" + (ch(0.5) ? b : String(b.prefix(12)) + String(ri(1, 99))); c.social.handle = h; return h
    }
    public func socJoin(_ pid: String) -> Result {
        guard let P = Game.platforms[pid] else { return NO("That app doesn't exist.") }
        if let s = socialStop() { return NO(s) }
        socEnsure()
        if socAcc(pid) != nil { return NO("You already have a \(P.name) account.") }
        let big = socBiggest()
        var a = SocialAccount(); let fr = min(60, c.people.filter { $0.alive && $0.rel != "pet" }.count * ri(1, 4))
        let fans = big.map { jsRound(Double($0.1.f) * (0.03 + rnd() * 0.05) * P.grow * socCeil(Double($0.1.f) * 0.05)) } ?? 0
        let t0 = fameTrickle, star = t0 > 0 ? jsRound(t0 * t0 * 8000 * P.grow) : 0
        a.f = fr + fans + star
        c.social.acc?[pid] = a; c.social.followers = socTotal()
        let fansT = fans >= 100 ? " \(Game.fmtK(fans)) of your \(Game.platforms[big!.0]!.name) fans followed you there." : ""
        let starT = star >= 100 ? " \(Game.fmtK(star)) fans of your fame followed you right away." : ""
        return R("You signed up for \(P.name) as \(socHandle()).\(fansT)\(starT)\(fr > 0 ? " \(fr) people you know followed you right away." : "")")
    }
    func postNeedOk(_ k: String) -> Bool {
        guard let T = Game.postTypes[k], let need = T.need else { return true }
        if need == "pet" { return c.people.contains { $0.alive && $0.rel == "pet" } }
        if need == "family" { return c.people.contains { $0.alive && Game.familyRels.contains($0.rel) } }
        return true
    }
    public func postOptions(_ pid: String) -> [String] { (Game.platforms[pid]?.types ?? []).filter { postNeedOk($0) } }
    func socTalent(_ T: PostType) -> Double {
        var t = 0.6 + Double(c.st.charm) / 80 + Double(c.looks) / 200
        if T.st == "looks" { t += Double(c.looks) / 150 } else if T.st == "smarts" { t += Double(c.st.smarts) / 150 } else if T.st == "fit" { t += Double(c.fit) / 150 }
        return t
    }
    public func socPostAsk(_ pid: String) -> Result {
        guard let P = Game.platforms[pid], let a = socAcc(pid) else { return NO("Sign up first.") }
        if let s = socialStop() { return NO(s) }
        let opts = postOptions(pid)
        var info = PurchaseInfo(sid: "social", lid: pid, icon: P.icon, title: "New Post", cat: P.name, desc: "What do you want to post on \(P.name)?")
        info.pact = "post"; info.rows = [("Followers", Game.fmtK(a.total)), ("Posts left this year", postsLeft(pid) > 0 ? String(postsLeft(pid)) : "0 (extra posts reach fewer people)")]
        info.formLabel = "Pick a post"; info.options = opts.map { Game.postTypes[$0]!.name }; info.ctx = ["types": opts.joined(separator: ",")]
        info.buttons = [("Post it", "go")]
        var r = Result(m: ""); r.ask = info; return r
    }
    /// One post (or live stream). Gains shrink a little with each post in the same year.
    public func socPost(_ pid: String, _ k: String?, live: Bool = false) -> Result {
        guard let P = Game.platforms[pid], socAcc(pid) != nil else { return NO("Sign up first.") }
        if let s = socialStop() { return NO(s) }
        let T0: PostType? = live ? Game.livePost : k.flatMap { Game.postTypes[$0] }
        guard let T = T0, live || P.types.contains(k ?? "") else { return NO("Pick something to post.") }
        if !live && !postNeedOk(k!) { return NO(T.need == "pet" ? "You don't have a pet to show off." : "You don't have any family to post.") }
        if live && !P.live { return NO("You can't go live on \(P.name).") }
        return act(live ? 10 : 5) {
            var a = socAcc(pid)!
            let over = max(0, a.yp + 1 - postMax), liveOver = live && (a.yl ?? 0) >= liveMax
            a.posts += 1; a.yp += 1; c.social.posts += 1
            if live { a.yl = (a.yl ?? 0) + 1 }
            let Tt = socTier()
            let fat = 1 / (1 + (c.social.ft == true ? 0.08 : 0.15) * Double(min(a.yp, postMax) - 1))
            let spam = over > 0 || liveOver ? 0.15 / Double(max(1, over)) : 1
            let base = Double(ri(15, 80)) * P.grow * T.g * socTalent(T) * fat * (1 + Double(a.f).squareRoot() / 60) * Tt.m * socCeil(Double(a.f)) * spam * (1 + pow(fameTrickle, 1.5) * 6)
            var gain = max(1, jsRound(base))
            let pet = c.people.first { $0.alive && $0.rel == "pet" }
            let line = pickS(T.r).replacingOccurrences(of: "{pet}", with: pet?.first ?? "your pet")
            let tips = live && over == 0 && !liveOver ? liveTips(a) : 0
            if tips > 0 { c.money += tips }
            let tipT = tips > 0 ? " Viewers sent \(Fmt.money(tips)) in tips." : ""
            // Soft lock: past your yearly allowance, posts reach far fewer people and followers get tired of the spam.
            if over > 0 || liveOver {
                if ch(min(0.6, 0.15 * Double(max(1, over)))) {
                    let lose = max(1, jsRound(Double(a.f) * (0.01 + rnd() * 0.03))); a.f = max(0, a.f - lose)
                    c.social.acc?[pid] = a; c.social.followers = socTotal(); add("mood", -2)
                    return R("\(line) Your followers are getting tired of all the posts. \(Game.fmtK(lose)) unfollowed you.", title: "Too much posting", tone: "no")
                }
                a.f += gain; c.social.acc?[pid] = a; c.social.followers = socTotal()
                return R("\(line) You've posted a lot this year, so hardly anyone saw it. (+\(Game.fmtK(gain)) followers)")
            }
            // The big break: star lives (and rising ones, smaller) get one post that blows up, once they've posted a few times.
            if c.social.broke != true && (c.social.forceBreak == true || (Tt.brk != nil && a.posts >= 3 && ch(0.3))) {
                c.social.broke = true; c.social.forceBreak = false
                let B = Tt.brk ?? Game.socTiers["star"]!.brk!, big = jsRound(Double(ri(B.0, B.1)) * P.grow)
                a.f += big; a.vir += 1; c.social.acc?[pid] = a; glow(6); add("mood", 15)
                let sp = viralSpill(pid, big); c.social.followers = socTotal()
                return R("\(line) Then it blew up. Clips of it were everywhere, and millions of people saw it. You gained \(Game.fmtK(big)) \(P.name) followers overnight\(sp > 0 ? ", and \(Game.fmtK(sp)) more on your other apps" : "").\(tipT)", title: "Overnight sensation!", tone: "yes")
            }
            if ch(T.v * (1 + min(1, Double(a.f) / 1e5) * 0.5) * min(2, Tt.m)) {
                gain = jsRound(max(Double(gain * ri(8, 20)), Double(ri(2000, 40000)) * P.grow * Tt.m * socCeil(Double(a.f)))); a.f += gain; a.vir += 1
                c.social.acc?[pid] = a; let sp = viralSpill(pid, gain); c.social.followers = socTotal(); glow(3); add("mood", 8)
                return R("\(line) It went viral! You gained \(Game.fmtK(gain)) \(P.name) followers.\(sp > 0 ? " Another \(Game.fmtK(sp)) found you on your other apps." : "")\(tipT)", title: "Gone viral!", tone: "yes")
            }
            if ch(T.risk) {
                let lose = jsRound(Double(a.f) * (0.05 + rnd() * 0.2)); a.f = max(0, a.f - lose)
                c.social.acc?[pid] = a; c.social.followers = socTotal(); add("mood", -8); add("stress", 6)
                return R("\(line) It didn't land. People piled on in the comments and you lost \(Game.fmtK(lose)) followers.\(tipT)", title: "Backlash", tone: "no")
            }
            a.f += gain; c.social.acc?[pid] = a; c.social.followers = socTotal(); add("mood", 2)
            return R("\(line) (+\(Game.fmtK(gain)) followers)\(tipT)")
        }
    }
    public func socBuyAsk(_ pid: String) -> Result {
        guard let P = Game.platforms[pid], socAcc(pid) != nil else { return NO("Sign up first.") }
        if let s = socialStop() { return NO(s) }
        if c.age < 18 { return NO("You need a credit card for that. Wait until you're 18.") }
        var info = PurchaseInfo(sid: "social", lid: pid, icon: "coin", title: "Buy Followers", cat: P.name, desc: "A website promises real, active \(P.name) followers. They're not.")
        info.pact = "buy"; info.rows = [("Your money", Fmt.money(c.money))]; info.formLabel = "Pick a package"
        info.options = Game.followerPacks.map { "\(Game.fmtK($0.0)) followers · \(Fmt.money(Pr.px($0.1)))" }
        info.buttons = [("Buy them", "go")]
        var r = Result(m: ""); r.ask = info; return r
    }
    public func socBuy(_ pid: String, _ i: Int) -> Result {
        guard let P = Game.platforms[pid], socAcc(pid) != nil, i >= 0, i < Game.followerPacks.count else { return NO("Pick a package.") }
        let pk = Game.followerPacks[i], cost = Pr.px(pk.1)
        if c.money < cost { return NO("That costs \(Fmt.money(cost)).") }
        return act(0) {
            c.money -= cost; setAcc(pid) { $0.fake += pk.0 }
            return R("You bought \(Game.fmtK(pk.0)) \(P.name) followers for \(Fmt.money(cost)). Your count looks great. Your comments are suspiciously quiet.")
        }
    }
    func fakeShare(_ a: SocialAccount) -> Double { a.total > 0 ? Double(a.fake) / Double(a.total) : 0 }
    /// Verification: needs 10K followers or a viral post, once a year. Odds grow with real followers and virality; bought followers hurt.
    public func verifyOdds(_ pid: String) -> Double {
        guard let a = socAcc(pid) else { return 0 }
        let fam = socTotal() >= 250000
        return max(0.02, min(0.95, 0.05 + log10(Double(max(1, a.f)) / Double(Game.verifyMin)) * 0.25 + Double(a.vir) * 0.08 + (fam ? 0.15 : 0) - fakeShare(a) * 0.6))
    }
    public static func verifyWord(_ p: Double) -> String { p >= 0.6 ? "Your chances look good" : p >= 0.3 ? "Your chances are decent" : p >= 0.12 ? "It's a long shot" : "Very unlikely" }
    public func verifyStop(_ pid: String) -> String? {
        guard let P = Game.platforms[pid], let a = socAcc(pid) else { return "Sign up first." }
        if a.ver { return "You're already verified." }
        if a.vreq == c.age { return "\(P.name) already turned you down this year. Try again next year." }
        if a.total < Game.verifyMin && a.vir == 0 && socTotal() < 250000 { return "\(P.name) only verifies notable accounts. Get \(Game.fmtK(Game.verifyMin)) followers or go viral first." }
        return nil
    }
    public func socVerify(_ pid: String) -> Result {
        guard let P = Game.platforms[pid] else { return NO("Sign up first.") }
        if let s = socialStop() ?? verifyStop(pid) { return NO(s) }
        let p = verifyOdds(pid)
        return act(0) {
            let age = c.age; setAcc(pid) { $0.vreq = age }
            if ch(p) {
                var g = 0; setAcc(pid) { g = jsRound(Double($0.f) * 0.1); $0.f += g; $0.ver = true }
                add("mood", 10); glow(2)
                return R("\(P.name) verified your account! The check mark brought in \(Game.fmtK(g)) new followers.", title: "Verified!", tone: "yes")
            }
            add("mood", -3)
            return R("\(P.name) reviewed your request and said no\(fakeShare(socAcc(pid)!) > 0.3 ? ". They noticed a lot of your followers aren't real" : ""). You can try again next year.", title: "Not this time", tone: "no")
        }
    }
    /// Sponsorships: up to 2 a year per account, from 5K followers. Pay is about $10 per 1,000 real followers, more when verified.
    public func sponsorStop(_ pid: String) -> String? {
        guard let P = Game.platforms[pid], let a = socAcc(pid) else { return "Sign up first." }
        if a.total < Game.sponsorMin { return "Brands want at least \(Game.fmtK(Game.sponsorMin)) followers." }
        if a.sp >= pitchMax { return "You've already pitched \(pitchMax == 4 ? "four" : "two") brands on \(P.name) this year." }
        return nil
    }
    func sponsorPay(_ pid: String) -> Int {
        let P = Game.platforms[pid]!, a = socAcc(pid)!
        return max(Pr.px(50), Pr.px(jsRound((Double(a.f) + Double(a.fake) * 0.1) * 0.01 * P.pay * (a.ver ? 1.5 : 1) * (0.7 + rnd() * 0.6))))
    }
    public func socSponsor(_ pid: String) -> Result {
        guard let P = Game.platforms[pid] else { return NO("Sign up first.") }
        if let s = socialStop() ?? sponsorStop(pid) { return NO(s) }
        setAcc(pid) { $0.sp += 1 }
        let a = socAcc(pid)!, fs = fakeShare(a)
        let odds = min(0.9, 0.5 + log10(Double(a.total) / Double(Game.sponsorMin)) * 0.15 + (a.ver ? 0.1 : 0)) - (fs > 0.5 ? 0.35 : 0)
        if !ch(odds) { return R(pickS(["You pitched a few brands on \(P.name). None of them wrote back.", "A brand looked at your \(P.name) and passed\(fs > 0.5 ? ". Their analytics team said your followers don't engage" : "")."])) }
        let brand = pickS(Game.sponsors), pay = sponsorPay(pid)
        var info = PurchaseInfo(sid: "social", lid: pid, icon: "coin", title: "Sponsorship Offer", cat: P.name, desc: "\(brand) wants you to post about them on \(P.name).")
        info.pact = "deal"; info.noClose = true; info.rows = [("Brand", brand), ("Payment", Fmt.money(pay))]
        info.ctx = ["brand": brand, "pay": String(pay)]; info.buttons = [("Take the deal", "yes"), ("Turn it down", "no")]
        var r = Result(m: ""); r.ask = info; return r
    }
    public func socDeal(_ pid: String, brand: String, pay: Int, yes: Bool) -> Result {
        guard socAcc(pid) != nil else { return NO("") }
        if !yes { return R("You turned down \(brand).") }
        return act(0) {
            c.money += pay; setAcc(pid) { $0.posts += 1; $0.yp += 1 }
            if ch(0.08) { var l = 0; setAcc(pid) { l = jsRound(Double($0.f) * 0.03); $0.f -= l }; return R("You posted an ad for \(brand) and got paid \(Fmt.money(pay)). Some followers called you a sellout and \(Game.fmtK(l)) unfollowed.") }
            add("mood", 3); return R("You posted an ad for \(brand) and got paid \(Fmt.money(pay)).")
        }
    }
    /// Runs a confirmed social media prompt (post / buy / deal) from the popup.
    public func socDo(_ info: PurchaseInfo, _ mode: String, _ value: Int) -> Result {
        switch info.pact {
        case "post": let t = (info.ctx["types"] ?? "").split(separator: ",").map(String.init); return socPost(info.lid, value >= 0 && value < t.count ? t[value] : nil)
        case "buy": return socBuy(info.lid, value)
        case "deal": return socDeal(info.lid, brand: info.ctx["brand"] ?? "", pay: Int(info.ctx["pay"] ?? "") ?? 0, yes: mode == "yes")
        case "merch": return socMerch()
        case "amb": return socAmbDeal(brand: info.ctx["brand"] ?? "", pay: Int(info.ctx["pay"] ?? "") ?? 0, pid: info.lid, yes: mode == "yes")
        default: return NO("")
        }
    }
    /// Yearly: followers grow with how much you posted (or drift away), platforms sometimes purge fake followers.
    func ySocial() {
        socEnsure()
        var lines: [String] = [], gainT = 0, fanT = 0
        for pid in Game.platOrder {
            guard var a = c.social.acc?[pid], let P = Game.platforms[pid] else { continue }
            let Tt = socTier(), yp = min(a.yp, postMax)
            var d = yp > 0 ? jsRound((Double(a.f) * min(0.25, 0.03 * Double(yp)) + Double(yp * ri(5, 30)) * P.grow + (a.ver ? Double(a.f) * 0.03 : 0)) * Tt.m * socCeil(Double(a.f))) : -jsRound(Double(a.f) * 0.06)
            if c.social.ft == true && d > 0 { d = jsRound(Double(d) * 1.5) }
            d += jsRound(Double(crossSpill(pid)) * socCeil(Double(a.f)))
            let ft = fameTrickle
            if ft > 0 { let fs = jsRound((200 * ft + Double(a.f) * 0.05 * ft) * P.grow * (0.7 + rnd() * 0.6)); d += fs; fanT += fs }
            a.f = max(0, a.f + d); gainT += d
            if a.fake > 0 && ch(0.15) { let p = jsRound(Double(a.fake) * (0.3 + rnd() * 0.5)); a.fake -= p; lines.append("\(P.name) purged fake accounts and you lost \(Game.fmtK(p)) followers.") }
            a.yp = 0; a.sp = 0; a.yl = 0; c.social.acc?[pid] = a
        }
        if c.social.ft == true, let j = c.job, !j.partTime { c.social.ft = false; lines.append("You took a full-time job, so you're no longer a full-time creator.") }
        if var d = c.social.amb { d.left -= 1; if d.left <= 0 { lines.append("Your brand ambassador deal with \(d.brand) ended."); c.social.amb = nil } else { c.social.amb = d } }
        c.social.appear = nil
        c.social.followers = socTotal(); c.social.yp = 0
        if !(c.social.acc ?? [:]).isEmpty && (gainT != 0 || !lines.isEmpty) {
            write((gainT >= 0 ? "Your social media grew by \(Game.fmtK(gainT)) followers" : "You barely posted and lost \(Game.fmtK(-gainT)) followers") + " this year." + (fanT >= 10 ? " \(Game.fmtK(fanT)) of them followed you because you're famous." : "") + (lines.isEmpty ? "" : " " + lines.joined(separator: " ")))
        }
    }
    // MARK: Spillover: being big on one app pulls fans onto your other apps
    func socBiggest() -> (String, SocialAccount)? {
        var best: (String, SocialAccount)? = nil
        for (k, a) in c.social.acc ?? [:] { if best == nil || a.f > best!.1.f || (a.f == best!.1.f && k < best!.0) { best = (k, a) } }
        return best.flatMap { $0.1.f > 0 ? $0 : nil }
    }
    /// Yearly: each account gains about 2% of your real followers on your other apps (more on fast-growing apps).
    func crossSpill(_ pid: String) -> Int {
        let o = (c.social.acc ?? [:]).filter { $0.key != pid }.values.reduce(0) { $0 + $1.f }
        return jsRound(Double(min(o, 50_000_000)) * 0.02 * Game.platforms[pid]!.grow * (0.7 + rnd() * 0.6))
    }
    /// A viral post: 5–10% of the new followers also follow you on each other app.
    func viralSpill(_ pid: String, _ gain: Int) -> Int {
        var t = 0
        for k in Game.platOrder where k != pid && c.social.acc?[k] != nil {
            let g = jsRound(Double(gain) * (0.05 + rnd() * 0.05) * Game.platforms[k]!.grow); c.social.acc?[k]?.f += g; t += g
        }
        return t
    }
    // MARK: Influencer career and money
    public var pitchMax: Int { c.social.ft == true ? 4 : 2 }
    // MARK: Hidden potential: each life rolls how far it can go on social media.
    public func socTier() -> SocTier {
        if let k = c.social.tier, let T = Game.socTiers[k] { return T }
        let x = rnd(), k = x < 0.05 ? "star" : x < 0.15 ? "rising" : x < 0.45 ? "flop" : "normal"
        c.social.tier = k; return Game.socTiers[k]!
    }
    /// Growth slows down as you pass your life's ceiling (stars have none).
    public func socCeil(_ f: Double) -> Double { let T = socTier(); return T.cap > 0 ? 1 / (1 + pow(f / T.cap, 2)) : 1 }
    // Yearly allowance per app. Past it, posts still work but barely help, earn no tips, and can cost followers.
    public var postMax: Int { c.social.ft == true ? 12 : 6 }
    public var liveMax: Int { c.social.ft == true ? 4 : 2 }
    public func postsLeft(_ pid: String) -> Int { socAcc(pid).map { max(0, postMax - $0.yp) } ?? 0 }
    public func livesLeft(_ pid: String) -> Int { socAcc(pid).map { max(0, liveMax - ($0.yl ?? 0)) } ?? 0 }
    public var socReal: Int { (c.social.acc ?? [:]).values.reduce(0) { $0 + $1.f } }
    public var creatorTitle: String { socReal >= 10_000_000 ? "Internet Celebrity" : socReal >= 1_000_000 ? "Social Media Star" : socReal >= 100_000 ? "Influencer" : "Content Creator" }
    public func fullTimeStop() -> String? {
        if let s = socialStop() { return s }
        if c.age < 16 { return "You have to be 16 to do this full-time." }
        if let j = c.job, !j.partTime { return "Quit your full-time job first." }
        if socReal < 10000 { return "You need 10K real followers to make a living at it." }
        return nil
    }
    public func socFullTime(_ on: Bool) -> Result {
        if on { if let s = fullTimeStop() { return NO(s) }; if c.social.ft == true { return NO("You're already a full-time creator.") } }
        return act(0) {
            c.social.ft = on
            if on { add("mood", 4); return R("You're now a full-time \(creatorTitle.lowercased()). More posts, more pitches, more growth.", title: "Full-time creator", tone: "yes") }
            return R("You stopped creating full-time. Your accounts are still there.")
        }
    }
    /// Live tips: viewers send money when you go live (from 1K followers).
    func liveTips(_ a: SocialAccount) -> Int { a.f >= 1000 ? Pr.px(jsRound(Double(a.f) * 0.003 * (0.5 + rnd()))) : 0 }
    /// Fan subscriptions: from 25K real followers on an app. About 0.2% of followers pay $5 a month; the app keeps 30%.
    public static let subsMin = 25000, merchMin = 50000, ambMin = 500_000, appearMin = 1_000_000
    public func subsYear(_ pid: String) -> Int { guard let a = socAcc(pid), a.subs == true else { return 0 }; return Pr.px(jsRound(Double(a.f) * 0.002 * 60 * 0.7 * (a.yp > 0 ? 1 : 0.5))) }
    public func socSubs(_ pid: String) -> Result {
        guard let P = Game.platforms[pid], let a = socAcc(pid) else { return NO("Sign up first.") }
        if let s = socialStop() { return NO(s) }
        if a.subs == true { return NO("Fan subscriptions are already on.") }
        if a.f < Game.subsMin { return NO("You need \(Game.fmtK(Game.subsMin)) real followers on \(P.name) first.") }
        return act(0) {
            var l = 0; setAcc(pid) { $0.subs = true; l = jsRound(Double($0.f) * 0.02); $0.f -= l }
            return R("You turned on paid fan subscriptions on \(P.name). About \(Fmt.money(subsYear(pid))) a year at your current size. \(Game.fmtK(l)) people grumbled about paywalls and unfollowed.")
        }
    }
    /// Merch line: from 50K real followers, costs $20,000 to launch. Sales track your real followers, about $0.08 each a year.
    public var merchCost: Int { Pr.px(20000) }
    public func merchYear() -> Int { c.social.merch == true ? Pr.px(jsRound(Double(socReal) * 0.08 * ((c.social.acc ?? [:]).values.contains { $0.yp > 0 } ? 1 : 0.4))) : 0 }
    public func merchStop() -> String? {
        if let s = socialStop() { return s }
        if c.social.merch == true { return "Your merch line is already running." }
        if c.age < 16 { return "You have to be 16 to start a business." }
        if socReal < Game.merchMin { return "You need \(Game.fmtK(Game.merchMin)) real followers before merch will sell." }
        return nil
    }
    public func merchAsk() -> Result {
        if let s = merchStop() { return NO(s) }
        var info = PurchaseInfo(sid: "social", lid: "", icon: "bag", title: "Launch a Merch Line", cat: "Social Media", desc: "Hoodies, mugs and phone cases with your face on them.")
        info.pact = "merch"; info.rows = [("Launch cost", Fmt.money(merchCost)), ("Expected sales", Fmt.money(Pr.px(jsRound(Double(socReal) * 0.08))) + "/yr")]
        info.buttons = [("Launch it · \(Fmt.money(merchCost))", "go")]
        var r = Result(m: ""); r.ask = info; return r
    }
    public func socMerch() -> Result {
        if let s = merchStop() { return NO(s) }
        if c.money < merchCost { return NO("Launching costs \(Fmt.money(merchCost)).") }
        return act(0) {
            c.money -= merchCost; c.social.merch = true; add("mood", 5)
            return R("You launched your merch line. Sales should bring in about \(Fmt.money(merchYear())) a year while you keep posting.", title: "Merch drop!", tone: "yes")
        }
    }
    /// Brand ambassador: a verified account with 500K real followers. A 3-year deal paying about $0.05 per follower a year.
    public func ambStop() -> String? {
        if let s = socialStop() { return s }
        if let d = c.social.amb { return "You're already an ambassador for \(d.brand)." }
        if c.social.ambAsk == c.age { return "You already looked for an ambassador deal this year." }
        guard let b = socBiggest(), b.1.f >= Game.ambMin, b.1.ver else { return "Brands want a verified account with \(Game.fmtK(Game.ambMin)) real followers." }
        return nil
    }
    public func socAmbassador() -> Result {
        if let s = ambStop() { return NO(s) }
        let b = socBiggest()!, P = Game.platforms[b.0]!
        c.social.ambAsk = c.age
        if !ch(0.7) { return R("You asked around for an ambassador deal. Nobody bit this year.") }
        let brand = pickS(Game.sponsors), pay = Pr.px(jsRound(Double(min(b.1.f, 20_000_000)) * 0.05 * P.pay * (0.8 + rnd() * 0.4)))
        var info = PurchaseInfo(sid: "social", lid: b.0, icon: "star", title: "Ambassador Offer", cat: P.name, desc: "\(brand) wants you as the face of their brand for 3 years.")
        info.pact = "amb"; info.noClose = true; info.rows = [("Brand", brand), ("Pay", Fmt.money(pay) + " a year"), ("Length", "3 years")]
        info.ctx = ["brand": brand, "pay": String(pay)]; info.buttons = [("Sign the deal", "yes"), ("Turn it down", "no")]
        var r = Result(m: ""); r.ask = info; return r
    }
    public func socAmbDeal(brand: String, pay: Int, pid: String, yes: Bool) -> Result {
        if !yes { return R("You turned down \(brand).") }
        if c.social.amb != nil { return NO("You already have an ambassador deal.") }
        return act(0) {
            c.social.amb = AmbassadorDeal(brand: brand, pay: pay, left: 3, pid: pid); add("mood", 6)
            return R("You signed a 3-year deal as the face of \(brand). They'll pay you \(Fmt.money(pay)) a year.", title: "Brand ambassador", tone: "yes")
        }
    }
    /// Paid appearance: once a year from 1M real followers. Events, meet-and-greets, award shows.
    public func appearStop() -> String? {
        if let s = socialStop() { return s }
        if c.social.appear == true { return "You already did a paid appearance this year." }
        if socReal < Game.appearMin { return "Event planners want \(Game.fmtK(Game.appearMin)) real followers." }
        return nil
    }
    public func socAppear() -> Result {
        if let s = appearStop() { return NO(s) }
        return act(15) {
            c.social.appear = true
            let pay = Pr.px(jsRound(Double(min(socReal, 100_000_000)) * 0.01 * (0.7 + rnd() * 0.6))); c.money += pay; add("mood", 4)
            return R(pickS(["You hosted a meet-and-greet and got paid \(Fmt.money(pay)).", "You showed up at a launch party for an hour and got paid \(Fmt.money(pay)).", "You presented an award at a show and got paid \(Fmt.money(pay))."]))
        }
    }
    /// Yearly income from social media, row by row (creator payouts, subscriptions, merch, ambassador deal).
    public func socialIncomeRows() -> [(String, Int)] {
        if parentSocial { return [] }
        var L: [(String, Int)] = [], t = 0.0
        for (pid, a) in c.social.acc ?? [:] { guard let P = Game.platforms[pid], a.f >= 10000 else { continue }; t += Double(min(a.f, 20_000_000)) * 0.03 * P.pay * (a.yp > 0 ? 1 : 0.25) }
        if t > 0 { L.append(("Social media payouts", Pr.px(jsRound(t)))) }
        let sub = (c.social.acc ?? [:]).keys.reduce(0) { $0 + subsYear($1) }; if sub > 0 { L.append(("Fan subscriptions", sub)) }
        let m = merchYear(); if m > 0 { L.append(("Merch sales", m)) }
        if let d = c.social.amb { L.append(("\(d.brand) ambassador deal", d.pay)) }
        return L
    }
    public func socialIncome() -> Int { socialIncomeRows().reduce(0) { $0 + $1.1 } }
}

public struct SocTier { public let name: String; public let m: Double; public let cap: Double; public var brk: (Int, Int)? = nil }
