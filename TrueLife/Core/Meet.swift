import Foundation

let DENY = ["said they were flattered, but they're not looking right now.", "laughed nervously and said they had to be somewhere.", "said they only see you as a friend.", "said they were already seeing someone.", "gave you a polite smile and walked away."]

extension Game {
    func loveGender() -> String {
        switch c.orient { case "gay": return c.g; case "bi": return ch(0.5) ? "male" : "female"; default: return c.g == "male" ? "female" : "male" }
    }
    func npcOcc(_ age: Int) -> String {
        if age < 5 { return "Toddler" }; if age < 18 { return "Student" }; if age >= 68 { return "Retired" }
        return ch(0.08) ? "Between jobs" : pickS(T("JOBS_NPC").strings)
    }
    func loveAge() -> Int { c.age < 18 ? max(13, min(17, c.age + ri(-1, 1))) : max(18, c.age + ri(-6, 6)) }
    func newcomer(_ rel: String, _ g: String?, _ age: Int) -> Person {
        var p = mkPerson(rel, g, age, nil, 0); p.occ = npcOcc(age)
        if age >= 18 && p.occ != "Retired" {
            let inc = jsRound(Double(ri(20, 150) * 1000) * ci["inc"].double); p.income = p.occ == "Between jobs" ? 0 : inc
            p.wealth = max(5, min(98, jsRound(Double(inc) / 1600 + Double(ri(-10, 10)))))
        }
        return p
    }
    var canMeetLove: Bool { c.age >= 14 && partner == nil && c.prison == nil && c.alive }
    var canMeetFriend: Bool { c.age >= 4 && c.prison == nil && ppl("friend").count < 9 }

    func offerMeet(_ type: String, _ at: String, _ scene: String? = nil, mode: String? = nil) {
        var p = type == "love" ? newcomer("partner", mode == "lgbt" ? c.g : loveGender(), loveAge()) : newcomer("friend", nil, c.age < 18 ? max(4, c.age + ri(-1, 1)) : max(18, c.age + ri(-8, 8)))
        if mode == "celebrity" { p.actorFame = ri(30,95); p.occ = pickS(["Actor","Singer","TV Host","Athlete"]); p.income = Pr.px(ri(80,850)*1000); p.wealth = ri(60,99) }
        let he = p.g == "male" ? "he" : "she", him = p.g == "male" ? "him" : "her"
        let text = type == "love" ? (scene ?? "You noticed someone \(at). \(Fmt.cap(he)) noticed you right back.") : (scene ?? "You got to talking with someone \(at).")
        let kid = c.age < 18, cash = kid || c.money >= 15
        let L: [(String, String, Bool)] = mode == "casual" ? [("casual","Meet for a casual date",true),("pass","No, not my type",true)] : type == "love"
            ? [("date", "Ask \(him) on a date", true), ("chat", "Strike up a friendly chat", true), ("treat", kid ? "Share your snacks" : "Buy them a coffee (\(Fmt.money(Pr.px(15))))", cash), ("show", "Try to impress them", true), ("pass", "No, not my type", true)]
            : [("friend", "Become friends", true), ("hang", kid ? "Invite them to hang out" : "Invite them out (\(Fmt.money(Pr.px(15))))", cash), ("nums", "Swap numbers", true), ("pass", "Maybe later", true)].filter { c.age >= 10 || $0.0 != "nums" }
        s.pending = Pending(kind: "meet", title: type == "love" ? "Someone Caught Your Eye" : "Meet Someone New", cat: type == "love" ? "Love Interest" : "New Friend", text: text,
                            choices: L.enumerated().map { PChoice(id: $0.offset, text: $0.element.1, ok: $0.element.2, k: $0.element.0) }, type: type, person: p)
    }

    public func loveSearch(_ mode: String) -> Result {
        let places = ["date":"around town","app":"on a dating app","lgbt":"on an LGBTQ dating app","celebrity":"on a celebrity dating app","casual":"looking for a casual date"]
        guard let place = places[mode], canMeetLove, s.pending == nil else { return NO("You need to be single and free to date.") }
        if mode != "date" && c.age < 18 { return NO("Dating apps unlock at 18.") }
        if mode == "celebrity" && fame < 30 { return NO("Celebrity dating needs 30 fame.") }
        if yrCount("loveSearch") >= 6 { return NO("You've met enough new matches this year.") }
        yrBump("loveSearch"); offerMeet("love", place, mode: mode); return Result(m:"")
    }
    /// Called after an activity succeeds: a chance to bump into someone.
    func maybeMeet(_ id: String) {
        let X = T("SPOTS")[id]
        if X.isNull || s.pending != nil || c.prison != nil || !c.alive { return }
        let wantLove = canMeetLove, wantFriend = canMeetFriend
        if wantLove && ch(X["love"].double * swing("love")) { offerMeet("love", X["at"].string); return }
        if wantFriend && ch(X["friend"].double * swing("friends")) { offerMeet("friend", X["at"].string) }
    }

    /// Why a classmate comes over depends on who you are.
    func schoolHello() -> String {
        let who = Fmt.cap(pickS(T("SCHOOL_FRIEND").strings)), old = c.age >= 11
        var L: [String] = []
        if edge("charm") >= 0.4 { L += ["\(who) saved you a seat, and half the table moved over to make room.", old ? "\(who) wants to be seen walking in with you." : "\(who) picked you first for their team."] }
        if edge("smarts") >= 0.4 { L.append("\(who) asked for help with homework, then stayed to talk.") }
        if edge("fitness") >= 0.5 { L.append("\(who) watched you win a race at recess and came over to say so.") }
        if edge("karma") >= 0.4 { L.append("\(who) remembers the time you were kind to them.") }
        if edge("karma") <= -0.4 && old { L.append("\(who) heard about the trouble you get into and thinks it's funny.") }
        if edge("charm") <= -0.4 { L.append("\(who) noticed you eating alone and sat down without asking.") }
        return pick(L) ?? "\(who) started sitting with you at lunch."
    }

    /// Called once a year at the end of age-up.
    func yearMeet(_ ctx: String?) {
        guard let ctx = ctx, s.pending == nil else { return }
        let place = ["school": "at school", "work": "at work", "town": "around town"][ctx]!
        if canMeetFriend && ch((ctx == "school" ? (ppl("friend").count < 4 ? 0.5 : 0.22) : 0.1) * swing("friends")) {
            offerMeet("friend", place, ctx == "school" ? schoolHello() : ctx == "work" ? "A coworker keeps stopping by your desk to chat." : nil); return
        }
        if canMeetLove && ch((c.age < 18 ? 0.1 : 0.12) * swing("love")) {
            offerMeet("love", place, ctx == "work" ? "Someone from the office keeps finding excuses to talk to you." : ctx == "school" ? "Someone in your class keeps stealing glances at you." : nil)
        }
    }

    func resolveMeet(_ p: Pending, _ i: Int) {
        guard var x = p.person else { return }
        let k = i < p.choices.count ? (p.choices[i].k ?? "") : "", he = x.g == "male" ? "He" : "She", kid = c.age < 18
        func pay() { if !kid { c.money -= Pr.px(15) } }
        func join(_ rel: String, _ close: Int) { x.rel = rel; x.close = clamp(close + jsRound(8 * pull(rel == "friend" ? "friends" : "love"))); x.met = c.age; c.people.append(x) }
        if k == "pass" { write(p.type == "love" ? "You decided \(x.first) wasn't your type." : "You told \(x.first) maybe another time."); return }
        if p.type == "love" {
            if partner != nil { write("You were already seeing someone, so you kept your distance from \(x.first)."); return }
            let who = 0.12 * (pull("love") - 0.4 * edge("charm"))
            let base = who + (x.actorFame.map { max(-0.2, Double(fame - $0)/250) } ?? 0) + 0.42 + Double(c.st.charm - (x.looks ?? 50)) / 220 + Double(c.st.mood - 50) / 300 + (c.job != nil || c.age < 22 ? 0.04 : 0) - (homeKind == "none" ? 0.12 : 0)
            func date(_ odds: Double, _ how: String) {
                if !ch(min(0.9, max(0.1, odds))) { add("mood", -4); add("charm", -1); write("\(how) \(he) \(pickS(DENY))"); return }
                join("partner", ri(50, 70)); add("mood", ri(6, 10)); glow(4); write("\(how) \(he) said yes! You're officially dating \(x.first).")
            }
            switch k {
            case "casual":
                if c.age >= 18 && x.age >= 18 { if ch(min(0.9,max(0.1,base+0.1))) { add("mood",5); write("You and " + x.first + " enjoyed a casual date and parted on good terms.") } else { write(x.first + " wasn’t interested in meeting up.") } }
            case "date": date(base, "You asked \(x.first) out.")
            case "treat": pay(); date(base + 0.14, "You bought \(x.first) \(kid ? "a snack" : "a coffee") and asked about their day.")
            case "show":
                if !(c.st.charm >= 60 || c.fit >= 70) { add("mood", -8); add("charm", -2); write("You tried to impress \(x.first) and it fell flat. Everyone saw."); return }
                date(base + 0.2, "You pulled out all the stops to impress \(x.first).")
            case "chat":
                if ch(0.85) { join("friend", ri(40, 58)); s.friendsMade += 1; add("mood", 2); write("You and \(x.first) chatted for a while and swapped numbers. Who knows where it goes.") }
                else { write("You chatted with \(x.first), but the conversation fizzled out.") }
            default: break
            }
            return
        }
        if k == "hang" {
            pay()
            if ch(0.92) { join("friend", ri(58, 74)); s.friendsMade += 1; add("mood", ri(3, 5)); write("You and \(x.first) spent the afternoon together and clicked. You're friends now.") }
            else { write("\(x.first) was busy, so the hangout never happened.") }
            return
        }
        if k == "nums" {
            if ch(0.95) { join("friend", ri(35, 50)); s.friendsMade += 1; write("You and \(x.first) swapped numbers. It's a start.") }
            else { write("You and \(x.first) never got around to swapping numbers.") }
            return
        }
        if !ch(min(0.97, 0.8 + 0.25 * pull("friends"))) { write("You tried to befriend \(x.first), but it never really clicked."); return }
        join("friend", ri(45, 65)); s.friendsMade += 1; add("mood", ri(2, 4)); write("You and \(x.first) hit it off. You're friends now.")
    }
}
