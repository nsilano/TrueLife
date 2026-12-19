import Foundation

/// Actions that open a prompt (pick something, then confirm) instead of happening right away.
public let FORM_ACTS: Set<String> = ["gift", "givemoney", "deal", "doctor", "movie"]

extension Game {
    static let topics = ["whether pineapple belongs on pizza", "the best way to load a dishwasher", "which decade had the best music", "whether cereal counts as soup", "how early is too early to put up holiday lights", "the right way to fold a fitted sheet", "whether a hot dog is a sandwich", "who really won the last family game night", "what the neighbors are up to", "the best road trip snack"]
    static let compliments = ["You told {n} that nobody tells a story quite like they do.", "You told {n} they have the kindest laugh you know.", "You told {n} you admire how they never give up.", "You told {n} they make every room feel warmer.", "You told {n} they are one of a kind.", "You told {n} they always know exactly what to say."]
    static let gifts: [(String, Int, Int, Int, String)] = [
        ("Scented candle", 25, 3, 8, "liked it"),
        ("Box of chocolates", 30, 5, 10, "enjoyed it"),
        ("Bouquet of tulips", 40, 5, 12, "was delighted"),
        ("Cozy blanket", 45, 5, 12, "loved it"),
        ("Leather wallet", 60, 4, 11, "liked it"),
        ("Fancy watch", 250, 9, 18, "was impressed"),
        ("Espresso machine", 300, 8, 18, "was thrilled"),
        ("Tablet computer", 500, 12, 23, "was thrilled"),
        ("Weekend getaway voucher", 400, 10, 22, "was overjoyed"),
        ("Tiny desktop cactus", 12, 1, 5, "thought it was cute"),
        ("Novelty potato trophy", 9, -10, -4, "was a little confused"),
        ("Rubber chicken", 8, -12, -5, "didn't know what to say"),
        ("Single loose shoelace", 2, -18, -8, "looked insulted"),
        ("Empty biscuit tin", 4, -30, -15, "was disappointed"),
        ("Used toothbrush", 3, -50, -30, "was disgusted"),
        ("Handmade card", 0, 4, 9, "was touched"),
        ("Paper flower", 0, 3, 8, "smiled"),
        ("Friendship bracelet", 0, 5, 10, "loved it"),
        ("Hand-drawn portrait", 0, 3, 9, "was touched"),
        ("Glitter-covered rock", 0, -7, -3, "was puzzled"),
        ("TrueLife Keepsake", 5, 100, 100, "absolutely adored it")
    ]
    static let rareGift = 20

    func giftOptions() -> [Int] {
        var ids: [Int] = []
        func take(_ list: [Int], _ n: Int) {
            var left = list
            for _ in 0..<n where !left.isEmpty { ids.append(left.remove(at: ri(0, left.count - 1))) }
        }
        if c.age < 13 {
            take([15,16,17,18], 2); ids.append(19); take([0,1,2,3,4,9,10,11,12,13,14], 2)
        } else {
            take(Array(0...8), 2); take([9,10,11], 1); take([12,13,14], 1)
            take(Array(0...14).filter { !ids.contains($0) }, 1)
        }
        if ch(0.03) { ids[4] = Game.rareGift }
        return ids
    }

    func giftAllowed(_ p: Person) -> Bool {
        guard p.alive, c.alive, c.prison == nil else { return false }
        if isTeam(p) { return workActions(p).contains("gift") }
        if isSchoolPerson(p) { return schoolActions(p).contains("gift") }
        if p.rel == "tenant" { return tenantIndex(p.id) != nil && tenantActions(p).contains("gift") }
        return personActions(p).contains("gift")
    }

    public func giftPrompt(_ id: String) -> Result {
        guard let p = person(id), giftAllowed(p) else { return NO("You can't give them a gift right now.") }
        if p.actorContact == true && yrCount("cast:gift:" + id) > 0 { return NO("You've already given them a gift this year.") }
        let ids = giftOptions()
        var info = PurchaseInfo(sid: "person", lid: id, icon: "gift", title: "Gift", cat: relLabel(p), desc: "Choose a gift for \(p.first).")
        info.who = (p.first + (p.last.isEmpty ? "" : " " + p.last), relLabel(p))
        info.pact = "gift"; info.pid = id; info.formLabel = "Gift"
        info.ctx = ["gifts": ids.map(String.init).joined(separator: ",")]
        info.options = ids.map { let g = Game.gifts[$0]; return "\(g.0) (\(Fmt.money(Pr.px(g.1))))" }
        info.buttons = [("Give the gift", "go")]
        return Result(m: "", ok: false, ask: info)
    }

    func giveSelectedGift(_ info: PurchaseInfo, _ value: Int) -> Result {
        let id = info.pid
        guard let p = person(id), giftAllowed(p) else { return NO("You can't give them a gift right now.") }
        let key = "cast:gift:" + id
        if p.actorContact == true && yrCount(key) > 0 { return NO("You've already given them a gift this year.") }
        let ids = (info.ctx["gifts"] ?? "").split(separator: ",").compactMap { Int($0) }
        guard ids.indices.contains(value), Game.gifts.indices.contains(ids[value]) else { return NO("Pick a gift first.") }
        let g = Game.gifts[ids[value]], cost = Pr.px(g.1)
        if c.money < cost { return NO("\(g.0) costs \(Fmt.money(cost)).") }
        return act(0) {
            c.money -= cost
            if p.actorContact == true { yrBump(key) }
            let d = ri(g.2, g.3)
            if let i = tenantIndex(id) {
                c.props[i].tn!.p.close = clamp(c.props[i].tn!.p.close + d)
                if d > 0 { c.props[i].tn!.sat = clamp(c.props[i].tn!.sat + ri(3,7)) }
                else if d < 0 { c.props[i].tn!.sat = clamp(c.props[i].tn!.sat - 3) }
            } else { closer(id, d) }
            if d > 0 {
                add("mood",1)
                if p.rel == "boss", let perf = c.job?.perf { c.job?.perf = clamp(perf + 3) }
                if p.rel == "teacher" { c.ed.grades = clamp(c.ed.grades + ri(0,2)) }
            } else if d < 0 { add("mood",-1) }
            let t = "You gave \(p.first) \(g.0). \(p.first) \(g.4)."
            return okResult(t, d > 0 ? "Gift well received" : d < 0 ? "Bad gift" : "A strange gift", tone: d < 0 ? "no" : d > 0 ? "yes" : "", meters: [.init(label: "Relationship", value: person(id)?.close ?? 0, delta: (person(id)?.close ?? 0) - p.close)])
        }
    }

    static let dealItems: [(String, Int)] = [("A tea cozy", 20), ("Hand-knit mittens", 35), ("A jar of homemade jam", 15), ("A used bicycle", 120), ("A vintage radio", 90), ("A painting you made", 150), ("A fancy pen set", 60), ("A garden gnome", 25), ("Your old guitar", 200), ("A set of encyclopedias", 40)]
    static let movieTitles: [(String, String)] = [("The Last Lighthouse", "Drama"), ("Gnome Alone Tonight", "Comedy"), ("When Harry Met Ronda", "Romantic Comedy"), ("Midnight at the Marina", "Thriller"), ("Starfall Academy", "Adventure"), ("The Long Way Home", "Drama"), ("Pancake Panic", "Comedy"), ("Echoes in the Cellar", "Horror"), ("Orbit of Two", "Romantic Comedy"), ("The Great Kettle Heist", "Comedy")]

    private func okResult(_ t: String, _ title: String, tone: String = "", meters: [ModalMeter] = []) -> Result {
        R(t, modal: Modal(kicker: nil, title: title, body: t, tone: tone, meters: meters))
    }

    /// The prompt for gift / give money / deal / doctor / movie. Returns nil for actions without a person prompt.
    public func personForm(_ a: String, _ id: String) -> Result? {
        if a == "gift" { return giftPrompt(id) }
        guard let p = person(id), p.alive else { return NO("They're not around anymore.") }
        if !personActions(p).contains(a) { return NO("You can't do that.") }
        let n = p.first
        var info = PurchaseInfo(sid: "person", lid: id, icon: "gift", title: "", cat: relLabel(p), desc: "")
        info.who = (p.first + (p.last.isEmpty ? "" : " " + p.last), relLabel(p)); info.pact = a; info.pid = id
        switch a {
        case "givemoney":
            if c.money < Pr.px(20) { return NO("You don't have any money to spare.") }
            let mn = Pr.px(20), mx = max(mn, c.money)
            info.title = "Give Money"; info.icon = "wallet"; info.desc = "Give \(n) some money today!"
            info.rows = [("Bank Balance", Fmt.money(c.money))]; info.formLabel = "Amount"
            info.rangeMin = mn; info.rangeMax = mx; info.rangeVal = min(mx, max(mn, Pr.px(100)))
            info.buttons = [("Give it to them", "go")]
        case "deal":
            if p.dealt == c.age { return NO("You already tried to sell something to \(n) this year.") }
            info.title = "Deal"; info.icon = "bag"; info.desc = "Sell \(n) something today!"
            info.options = Game.dealItems.map { $0.0 }; info.formLabel = "Pick an item:"
            info.buttons = [("Make an offer", "go")]
        case "doctor":
            if p.doc == c.age { return NO("You already took \(n) to the doctor this year.") }
            let names = (0..<2).map { i in "Dr. " + (i == 0 ? lname() : lname() + "-" + lname()) }
            let reps = [ri(40, 95), ri(40, 95)]
            info.title = "Doctor"; info.icon = "pill"; info.desc = "Which local doctor will you take \(n) to see? The bars show their reputation."
            info.rows = [("Consultation Fee", Fmt.money(Pr.px(100)))]
            info.meters = [(names[0], reps[0]), (names[1], reps[1])]
            info.docs = [(names[0], reps[0]), (names[1], reps[1])]
            info.buttons = [(names[0], "0"), (names[1], "1")]
        default: // movie
            if p.movied == c.age { return NO("You already went to the movies with \(n) this year.") }
            let mv = Game.movieTitles[ri(0, Game.movieTitles.count - 1)]
            info.title = "Movie Theater"; info.icon = "film"; info.desc = "Take \(n) to the theater today!"
            info.rows = [("Movie", mv.0), ("Genre", mv.1)] + (c.age >= 18 ? [("Tickets", Fmt.money(Pr.px(30)))] : [])
            info.movie = mv.0
            info.buttons = [("Take them to the theater", "go")]
        }
        var r = Result(m: ""); r.ask = info
        return r
    }

    /// Runs the confirmed prompt. `value` is the picked option index or the slider amount.
    public func personDo(_ info: PurchaseInfo, _ mode: String, _ value: Int) -> Result {
        if info.pact == "gift" { return giveSelectedGift(info, value) }
        guard let a = info.pact, let p = person(info.pid), p.alive else { return NO("They're not around anymore.") }
        if !personActions(p).contains(a) { return NO("You can't do that.") }
        let n = p.first, id = p.id
        func setP(_ f: (inout Person) -> Void) { if let i = c.people.firstIndex(where: { $0.id == id }) { f(&c.people[i]) } }
        let appreciation = { [self] in [ModalMeter(label: "Their Appreciation", value: person(id)?.close ?? 0)] }
        switch a {
        case "givemoney":
            let amt = value
            if amt <= 0 { return NO("Pick an amount.") }
            if c.money < amt { return NO("You don't have that much.") }
            return act(0) {
                c.money -= amt
                let rel = Double(amt) / Double(max(Pr.px(100), 1))
                closer(id, min(15, jsRound(2 + log10(1 + rel) * 4))); add("mood", 2); add("karma", 1)
                return okResult("You gave \(n) \(Fmt.money(amt)).", "How generous", meters: appreciation())
            }
        case "deal":
            guard value >= 0, value < Game.dealItems.count else { return NO("Pick an item first.") }
            let it = Game.dealItems[value]
            return act(0) {
                setP { $0.dealt = c.age }
                let price = Pr.px(it.1), ok = ch(min(0.9, 0.2 + Double(p.close) / 150))
                var name = it.0; for pre in ["A ", "An "] where name.hasPrefix(pre) { name = String(name.dropFirst(pre.count)) }
                if ok { c.money += price; closer(id, -1); return okResult("\(n) bought your \(name.lowercased()) for \(Fmt.money(price)).", "Sold!") }
                closer(id, -ri(2, 5)); return okResult("\(n) politely declined your \(name.lowercased()).", "No sale", tone: "no")
            }
        case "doctor":
            guard let idx = Int(mode), idx >= 0, idx < info.docs.count else { return NO("Pick a doctor.") }
            let d = info.docs[idx], fee = Pr.px(100)
            if c.money < fee { return NO("The consultation costs \(Fmt.money(fee)).") }
            return act(0) {
                c.money -= fee; setP { $0.doc = c.age }; closer(id, ri(2, 5))
                let found = ch(min(0.5, max(0, Double(p.age - 40) / 120 + 0.05)))
                if found {
                    if ch(Double(d.1) / 110) { add("karma", 2); return okResult("\(d.0) spotted a problem early and \(n) got the right treatment.", "Caught in time") }
                    closer(id, -1); return okResult("\(d.0) wasn't sure what was wrong with \(n). It might be worth a second opinion.", "Hmm", tone: "no")
                }
                return okResult("\(d.0) determined that \(n) is not currently suffering from any conditions.", "All good")
            }
        default: // movie
            let cost = c.age >= 18 ? Pr.px(30) : 0
            if c.money < cost { return NO("Tickets cost \(Fmt.money(cost)).") }
            let mv = info.movie
            return act(0) {
                setP { $0.movied = c.age }; c.money -= cost; closer(id, ri(4, 9)); add("mood", ri(2, 4)); calm(3)
                return okResult(pickS(["You and \(n) watched \(mv) and shared a giant bucket of popcorn.", "\(n) cried at the end of \(mv). You pretended not to.", "You and \(n) argued about the plot of \(mv) all the way home."]), "Good times")
            }
        }
    }
}
