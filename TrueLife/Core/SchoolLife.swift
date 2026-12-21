import Foundation

/// School life (middle and high school): clubs and teams, cliques, dance, house party, nurse, private school.
/// Mirrors the "School life" section of web/src/work.js; the lists live in world.json (`SCHOOLX`).
extension Game {
    var clubOK: Bool { c.prison == nil && ["middle", "high"].contains(c.ed.stage) }
    func schoolClub(_ id: String) -> JSON? { T("SCHOOLX")["clubs"].array.first { $0[0].string == id } }
    func schoolClique(_ id: String) -> JSON? { T("SCHOOLX")["cliques"].array.first { $0[0].string == id } }
    public var joinedClubs: [JSON] { (c.ed.clubs ?? []).compactMap { schoolClub($0) } }
    func clubBenefit(_ id: String) -> JSON { T("SCHOOLX")["benefits"][id] }
    func clubSkillLabel(_ k: String) -> String { k == "acting" ? "Acting" : k == "fighting" ? "Fighting" : T("HOBBIES")[k]["name"].string }
    func clubSkillText(_ id: String) -> String {
        clubBenefit(id)[0].pairs.sorted { $0.0 < $1.0 }.map { "\(clubSkillLabel($0.0)) +\($0.1.int)/year" }.joined(separator: " · ")
    }
    func clubCareerBonus(_ j: JobDef) -> Int {
        let years = (c.ed.clubYears ?? [:]).reduce(0) { n, pair in
            let tags = clubBenefit(pair.key)[1].strings
            return n + ((tags.contains(j.id) || tags.contains("@" + j.sector)) ? pair.value : 0)
        }
        return min(12, years * 2)
    }
    func clubTrain(_ id: String) -> [String] {
        var years = c.ed.clubYears ?? [:]; years[id, default: 0] += 1; c.ed.clubYears = years
        var gains: [String] = []
        for (k, v) in clubBenefit(id)[0].pairs.sorted(by: { $0.0 < $1.0 }) {
            let before: Int, after: Int
            if k == "acting" {
                var a = c.actor ?? ActorCareer(); before = a.skill; a.skill = clamp(before + v.int); after = a.skill; c.actor = a
            } else if k == "fighting" {
                before = c.fight.skill; c.fight.skill = clamp(before + v.int); after = c.fight.skill
            } else {
                before = c.skills[k] ?? 0; after = clamp(before + v.int); c.skills[k] = after
            }
            if after > before { gains.append("\(clubSkillLabel(k)) +\(after - before)") }
        }
        return gains
    }
    func bumpMates(_ f: () -> Int) { guard c.ed.mates != nil else { return }; for i in c.ed.mates!.indices { c.ed.mates![i].close = clamp(c.ed.mates![i].close + f()) } }
    func schoolFx(_ fx: JSON) {
        for (k, v) in fx.pairs {
            if k == "grades" { c.ed.grades = clamp(c.ed.grades + v.int) } else { add(k == "fit" ? "fitness" : k, v.int) }
        }
    }
    public func cliqueOdds(_ q: JSON) -> Double {
        let st = q[4][0].string, base = q[4][1].double, div = q[4][2].double
        let v: Double
        switch st {
        case "fit": v = Double(c.fit)
        case "smarts": v = Double(c.st.smarts)
        case "charm": v = Double(c.st.charm)
        case "looks": v = Double(c.looks)
        case "rebel": v = Double(100 - c.karma)
        case "glam": v = Double(c.looks + c.st.charm) / 2
        default: v = 50
        }
        return max(0.1, min(0.9, base + (v - 50) / div))
    }
    func clubOdds(_ k: JSON) -> Double { k[2].string == "t" ? max(0.15, min(0.9, 0.45 + Double(c.fit - 50) / 120 + Double(c.st.health - 60) / 400)) : 1 }
    func schoolPrompt(_ icon: String, _ title: String, _ desc: String, _ rows: [(String, String)], _ buttons: [(String, String)]) -> Result {
        var i = PurchaseInfo(sid: "school", lid: "", icon: icon, title: title, cat: "School", desc: desc)
        i.rows = rows; i.buttons = buttons; i.act = "school"
        var r = R(""); r.ask = i; return r
    }

    /// Opens the confirm prompt for a school action. `token` is "nurse", "change", "party", "dance", "club|id" or "clique|id".
    public func schoolAsk(_ token: String) -> Result {
        let p = token.split(separator: "|", omittingEmptySubsequences: false).map(String.init), k = p[0], id = p.count > 1 ? p[1] : ""
        if k == "nurse" {
            if !inSchool { return NO("You're not in school.") }
            return schoolPrompt("cross", "School Nurse", "Visit the school nurse for a check-up and a rest in the sick room.", [("Visits left this year", String(max(0, 2 - yrCount("nurse"))))], [("Visit the nurse", "nurse|go")])
        }
        if k == "change" {
            if !inSchool { return NO("You're not in school.") }
            if c.ed.priv == true {
                return schoolPrompt("school", "Switch to Public School", "You'd go back to a public school. You'll get new classmates and teachers.", [("Now", "Private school"), ("After", "Public school")], [("Switch to public", "change|go")])
            }
            return schoolPrompt("school", "Private School", "Ask your parents to send you to a private school. They pay the tuition, you get new classmates and teachers, and your grades tend to improve each year. They might say no.", [("Tuition", "Paid by your parents"), ("Grades", "+3 each year")], [("Ask your parents", "change|go")])
        }
        if !clubOK { return NO("That's only for middle and high school students.") }
        if k == "party" {
            if c.age < 12 { return NO("You need to be at least 12.") }
            return schoolPrompt("party", "House Party", "Throw a party while things are quiet at home. A good one makes you popular. If your parents find out, you're in trouble.", [("Guests", "About 20 classmates"), ("Risk", "Parents may find out")], [("Throw the party", "party|go")])
        }
        if k == "dance" {
            if c.age < 12 { return NO("You need to be at least 12.") }
            return schoolPrompt("music", "School Dance", "The school dance is tonight. Go with friends, or work up the courage to ask someone.", [("Dances this year", "\(yrCount("dance")) of 1")], [("Go with friends", "dance|friends"), ("Ask someone to go", "dance|date")])
        }
        if k == "club" {
            guard let x = schoolClub(id) else { return NO("Pick an activity.") }
            let name = x[1].string, lower = name.lowercased(), t = x[2].string == "t", mine = (c.ed.clubs ?? []).contains(id)
            let skill = clubSkillText(id)
            let benefits = [("Yearly skills", skill.isEmpty ? "General stats" : skill), ("Career paths", clubBenefit(id)[2].string), ("Years completed", String(c.ed.clubYears?[id] ?? 0))]
            if mine { return schoolPrompt(x[3].string, name, "You're in the \(lower). Do you want to quit?", [("Type", t ? "Team" : "Club")] + benefits, [("Quit", "quit|" + id)]) }
            return schoolPrompt(x[3].string, name, t ? "Try out for the \(lower). Better fitness and health make the cut more likely. You can try out once a year." : "Join the \(lower). You can be in up to 2 activities at a time.",
                                [("Type", t ? "Team (tryouts)" : "Club"), ("Your activities", "\(joinedClubs.count) of 2")] + benefits, [(t ? "Try out" : "Join", "join|" + id)])
        }
        if k == "clique" {
            guard let x = schoolClique(id) else { return NO("Pick a clique.") }
            let name = x[1].string, lower = name.lowercased()
            if c.ed.clique == id { return schoolPrompt(x[3].string, name, "You hang out with the \(lower). Leave the group?", [], [("Leave", "leave|" + id)]) }
            let cur = c.ed.clique.flatMap { schoolClique($0) }
            return schoolPrompt(x[3].string, name, "\(x[2].string). They might not let you in. You can try each group once a year." + (cur != nil ? " You'd leave the \(cur![1].string.lowercased())." : ""),
                                [("Chance", "\(jsRound(cliqueOdds(x) * 100))%")], [("Try to join", "clique|" + id)])
        }
        return NO("Pick something.")
    }

    /// Resolves a confirmed school action (the button token from `schoolAsk`).
    public func schoolAct(_ token: String) -> Result {
        let p = token.split(separator: "|", omittingEmptySubsequences: false).map(String.init), k = p[0], id = p.count > 1 ? p[1] : ""
        if k == "nurse" {
            if !inSchool { return NO("You're not in school.") }
            if let e = yrLimit("nurse", 2, "seen the nurse enough") { return e }
            yrBump("nurse")
            return act(0) {
                add("health", ri(3, 7)); add("mood", 2)
                let flu = hasCond("flu") && ch(0.5)
                if flu { c.conds.removeAll { $0 == "flu" } }
                return R(flu ? "The nurse checked your temperature and sent you home with soup. The flu is gone." : pickS(["The nurse checked you over and gave you a cold drink and a rest.", "You lay down in the sick room for an hour. You felt much better.", "The nurse found nothing wrong and gave you a sticker."]))
            }
        }
        if k == "change" {
            if !inSchool { return NO("You're not in school.") }
            if c.ed.priv == true { c.ed.priv = false; c.ed.pkey = nil; c.ed.clique = nil; return R("You switched back to a public school. New classmates and new teachers.") }
            if let e = yrLimit("change", 1, "asked about private school") { return e }
            yrBump("change")
            let ps = parents
            if ps.isEmpty { return NO("You have no parent or guardian to ask.") }
            let cl = Double(ps.reduce(0) { $0 + $1.close }) / Double(ps.count)
            return act(0) {
                if ch(0.3 + cl / 250) {
                    c.ed.priv = true; c.ed.pkey = nil; c.ed.clique = nil; add("mood", 4)
                    return R("Your parents agreed. You start at a private school next term, with new classmates and new teachers.", modal: Modal(kicker: nil, title: "Private School", body: "Your parents agreed to pay the tuition. Expect better grades each year.", tone: "yes"))
                }
                for q in ps { closer(q.id, -2) }
                add("mood", -3)
                return R(pickS(["Your parents said private school costs too much.", "Your parents said the school you go to is just fine."]))
            }
        }
        if !clubOK { return NO("That's only for middle and high school students.") }
        if k == "party" {
            if c.age < 12 { return NO("You need to be at least 12.") }
            if let e = yrLimit("hparty", 1, "thrown a party") { return e }
            yrBump("hparty")
            return act(10) {
                let u = rnd()
                schoolPeople()
                if u < 0.55 { add("mood", ri(6, 10)); bumpMates { ri(2, 7) }; return R(pickS(["Everyone showed up. The whole school talked about your party for weeks.", "The music was loud, the snacks ran out and nobody wanted to go home. A great night.", "Your party was the event of the semester."])) }
                if u < 0.85 { add("mood", 3); bumpMates { ri(0, 3) }; return R("Your party was fine. A few people came and left early.") }
                for q in parents { closer(q.id, -ri(8, 15)) }
                add("mood", -4); add("karma", -2)
                return R(pickS(["Your parents came home early and found the whole class in the living room. You are grounded.", "A neighbor called your parents and the party ended with a lecture."]))
            }
        }
        if k == "dance" {
            if c.age < 12 { return NO("You need to be at least 12.") }
            if let e = yrLimit("dance", 1, "been to the dance") { return e }
            yrBump("dance")
            return act(0) {
                let m = schoolPeople().mates
                if id == "friends" { add("mood", ri(3, 6)); bumpMates { ri(1, 4) }; return R(pickS(["You danced with your friends until the lights came on.", "You and your friends took over the dance floor.", "You laughed through every song with your friends."])) }
                let pool = m.filter { $0.age >= 12 && attracted($0) }
                guard let d = pick(pool.isEmpty ? m : pool) else { return R("Nobody was around to ask.") }
                if ch(0.35 + Double(c.st.charm) / 200 + Double(c.looks - 50) / 300 + Double(d.close) / 400) { closer(d.id, 15); add("mood", 8); return R("\(d.first) said yes. You had a great night and a slow dance.") }
                closer(d.id, -3); add("mood", -3)
                return R("You asked \(d.first) and they said no. You went with friends instead and tried to enjoy it.")
            }
        }
        if k == "join" || k == "quit" {
            guard let x = schoolClub(id) else { return NO("Pick an activity.") }
            let name = x[1].string, lower = name.lowercased()
            var clubs = c.ed.clubs ?? []
            if k == "quit" { clubs.removeAll { $0 == id }; c.ed.clubs = clubs; add("mood", -1); return R("You quit the \(lower).") }
            if clubs.contains(id) { return NO("You're already in that.") }
            if clubs.count >= 2 { return NO("You can only do 2 activities at once. Quit one first.") }
            if let e = yrLimit("try:" + id, 1, "tried out") { return e }
            yrBump("try:" + id)
            return act(0) {
                if id == "honor" && c.ed.grades < 75 { add("mood", -3); return R("The Honor Society wants better grades. Try again next year.") }
                if ch(clubOdds(x)) {
                    clubs.append(id); c.ed.clubs = clubs; add("mood", 4); schoolPeople(); bumpMates { 2 }
                    let t = x[2].string == "t"
                    return R(t ? "You made the \(lower)!" : "You joined the \(lower).", modal: Modal(kicker: nil, title: t ? "You made the team!" : "Welcome aboard", body: "You are now in the \(lower). Expect small boosts each school year.", tone: "yes"))
                }
                add("mood", -3)
                return R("You didn't make the \(lower). Try again next year.")
            }
        }
        if k == "clique" || k == "leave" {
            guard let x = schoolClique(id) else { return NO("Pick a clique.") }
            let lower = x[1].string.lowercased()
            if k == "leave" { c.ed.clique = nil; add("mood", -2); return R("You stopped hanging out with the \(lower).") }
            if c.ed.clique == id { return NO("You're already in that group.") }
            if let e = yrLimit("cliq:" + id, 1, "tried that group") { return e }
            yrBump("cliq:" + id)
            return act(0) {
                if ch(cliqueOdds(x)) {
                    c.ed.clique = id; add("mood", 5); schoolPeople(); bumpMates { ri(1, 5) }
                    return R("The \(lower) let you in.", modal: Modal(kicker: nil, title: "You're in", body: "You now hang out with the \(lower). Expect changes every school year.", tone: "yes"))
                }
                add("mood", -4)
                return R(pickS(["The \(lower) weren't interested.", "You tried to sit with the \(lower) and they pretended not to see you."]))
            }
        }
        return NO("Pick something.")
    }

    /// Once a year: activities, clique and private school each nudge your stats. Clears when school ends.
    func schoolYear() {
        if !inSchool {
            if !(c.ed.clubs ?? []).isEmpty || c.ed.clique != nil || c.ed.priv == true { c.ed.clubs = []; c.ed.clique = nil; c.ed.priv = false }
            return
        }
        var bits: [String] = []
        if c.ed.priv == true { c.ed.grades = clamp(c.ed.grades + 3); bits.append("private school") }
        for x in joinedClubs {
            schoolFx(x[4]); let gains = clubTrain(x[0].string); bits.append("the " + x[1].string.lowercased() + (gains.isEmpty ? "" : " (" + gains.joined(separator: ", ") + ")")); schoolPeople(); bumpMates { ri(0, 3) }
            if x[5].int == 1 && ch(0.04) && !hasCond("broken_leg") { c.conds.append("broken_leg"); write("You broke your leg playing for the \(x[1].string.lowercased()).") }
        }
        if let q = c.ed.clique.flatMap({ schoolClique($0) }) {
            schoolFx(q[5]); schoolPeople(); let mx = q[6].int; bumpMates { ri(0, mx) }; bits.append("the " + q[1].string.lowercased())
        }
        if !bits.isEmpty { write("School life this year: " + bits.joined(separator: ", ") + ".") }
    }
}
