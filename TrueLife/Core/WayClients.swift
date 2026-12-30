import Foundation

// Salons, studios, clinics and the like: people come for one person, so find the stars, fill their chairs and don't let them walk out with the clients. Mirrors WAY.clients in web/src/work.js.

/// `regs` is how full their book is, `cut` what they take home next to an ordinary one, `q` something about them.
public struct ClientStar: Codable, Equatable { public var id: String, n: String, skill: Int, regs: Int, mood: Int, cut: Double, q: String, star: Bool? = nil }
public struct ClientsRun: Codable, Equatable {
    public var seats = 3, team: [ClientStar] = [], pool: [ClientStar] = [], extra: [String] = [], hot = "", price = 1
    /// Who is about to walk out, and who a prompt is about.
    public var go: String? = nil, star: String? = nil
}
extension Business {
    var cli: ClientsRun { get { way?.clients ?? ClientsRun() } set { way?.clients = newValue } }
}

final class BizClients: BizWay {
    override var way: String { "clients" }
    func prices(_ g: Game) -> [JSON] { W(g)["price"].array }
    func who(_ g: Game) -> String { D(g)["who"].string }
    func seat(_ g: Game) -> String { D(g)["seat"].string }
    func x100(_ v: Double) -> Double { Double(jsRound(v)) / 100 }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) {
        var x = one(g, b), y = one(g, b); x.regs = 52; x.skill = 58; y.regs = 38; y.skill = 50
        b.cli = ClientsRun(team: [x, y], pool: cast(g, b), hot: g.pickS(D(g)["extra"].keys))
    }
    func one(_ g: Game, _ b: Business) -> ClientStar {
        let skill = g.ri(25,90), q = W(g)["quirk"].strings + D(g)["quirks"].strings
        return ClientStar(id: g.uid6(), n: g.bizStaff(id, 1)[0].name, skill: skill, regs: max(0, g.ri(-10,24)), mood: g.ri(58,80), cut: x100((0.7 + Double(skill) / 100 * 0.6) * 100), q: g.pickS(q))
    }
    func cast(_ g: Game, _ b: Business) -> [ClientStar] {
        var x = one(g, b); x.skill = g.ri(68,94); x.regs = g.ri(28,55); x.star = true; x.cut = x100((1.1 + Double(x.skill) / 100 * 0.7) * 100)
        return (0..<3).map { _ in one(g, b) } + [x]
    }
    func fee(_ g: Game, _ b: Business, _ x: ClientStar) -> Int { jsRound(g.bizK(b) * 0.042 * x.cut) }
    func all(_ g: Game, _ b: Business, _ x: ClientStar) -> Int { g.bizWage(b) + fee(g, b, x) }
    func regs(_ g: Game, _ b: Business, _ n: Int) -> String { Fmt.grp(jsRound(Double(n) * D(g)["per"].double * Double(b.locs))) }
    override func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        let p = b.cli, t: Double = p.team.reduce(0.0) { $0 + Double($1.regs) / 100 * (0.55 + Double($1.skill) / 200) } + Double(max(0, p.seats - p.team.count)) * 0.06
        let more: Double = 1 + p.extra.reduce(0.0) { $0 + ($1 == p.hot ? 0.09 : 0.045) }, nice: Double = (1 + gearD(b, "room") * 0.03) * (luck ? Double(g.ri(92,108)) / 100 : 1)
        let rev: Double = pool(g, b, M) * 1.02 * pow((t + 0.12) / 0.88, 0.42) * prices(g)[p.price][1].double * more * nice
        let paid = p.team.reduce(0) { $0 + fee(g, b, $1) }, top = p.team.top { Double($0.regs) }
        return WaySum(rev: rev, cogs: rev * (0.11 - gearD(b, "kit") * 0.01) + Double(paid), rows: [["Regulars", regs(g, b, p.team.reduce(0) { $0 + $1.regs })]] + (top.map { [["Most wanted", $0.n]] } ?? []))
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: inout WaySum, _ rows: inout [[String]]) -> Double {
        var p = b.cli; let lure = prices(g)[p.price][2].double * 0.7, room = gearD(b, "room")
        for i in p.team.indices {
            var x = p.team[i]; let up: Double = Double(x.skill - 42) / 4.5 + Double(x.mood - 50) / 14 + Double(b.brand ?? 0) / 16 + room * 2 + lure
            x.regs = clamp(jsRound(Double(x.regs) + up + Double(g.ri(-4,5)) - (x.regs > 85 ? 6 : x.regs > 65 ? 3 : 0)))
            let glad: Double = ((b.comp - 2) * 3) - 3 + room - (x.star == true && x.regs > 60 ? 3 : 0); x.mood = clamp(jsRound(Double(x.mood) + glad + Double(g.ri(-7,5))))
            x.skill = clamp(x.skill + (x.skill < 60 ? 2 : 1) + (g.ch(0.3) ? 1 : 0)); p.team[i] = x
        }
        if let sad = p.team.filter({ $0.mood < 34 }).top({ Double($0.regs) }), g.ch(0.75), let i = p.team.firstIndex(where: { $0.id == sad.id }) {
            if b.way?.boss == true || b.run == true { p.team[i].cut = x100(sad.cut * 115); p.team[i].mood = clamp(sad.mood + 24); rows.append(["Raise", sad.n + " got one, and stayed"]) } else { p.go = sad.id }
        }
        p.hot = g.pickS(D(g)["extra"].keys); p.pool = cast(g, b); b.cli = p
        return p.team.isEmpty ? -6 : p.team.reduce(0.0) { $0 + Double($1.skill - 52) / 8 } / Double(p.team.count) + (p.price == 2 ? -1 : p.price == 0 ? 1 : 0)
    }
    override func manage(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        while b.cli.team.count < b.cli.seats, var x = b.cli.pool.filter({ $0.star != true }).top({ Double($0.skill) }), b.capital >= fee(g, b, x) {
            b.cli.pool.removeAll { $0.id == x.id }; x.cut = x100(x.cut * 105); b.cli.team.append(x); rows.append(["Your manager hired", x.n])
        }
    }
    override func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [("Regulars", b.way?.clients.map { jsRound(Double($0.team.reduce(0) { $0 + $1.regs }) / Double(max(1, $0.team.count))) })] }
    func star(_ b: Business) -> ClientStar? { let p = b.cli; return p.team.first { $0.id == p.star } ?? p.team.top { Double($0.regs) } }
    override func moreWords(_ g: Game, _ b: Business) -> [String: String] { let x = star(b); return ["star": x?.n ?? "your best " + who(g), "sid_": x?.id ?? "", "who": who(g), "seat": seat(g)] }
    override func fx(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) {
        let i = b.cli.team.firstIndex { $0.id == w["sid_"] }
        if let n = e["way"].intOpt, !b.cli.team.isEmpty { b.cli.team[i ?? 0].regs = clamp(b.cli.team[i ?? 0].regs + n) }
        guard let i else { return }
        var x = b.cli.team[i]
        if e["stay"].bool { x.mood = clamp(x.mood + 45); x.cut = x100(x.cut * 125) }
        if e["glad"].bool { x.mood = clamp(x.mood + 18) }; if e["sour"].bool { x.mood = clamp(x.mood - 14) }; if e["learn"].bool { x.skill = clamp(x.skill + 8) }
        b.cli.team[i] = x; if e["leave"].bool { b.cli.team.remove(at: i) }
        if e["half"].bool { let left = b.cli.team.filter { $0.id != x.id }.count, n = jsRound(Double(x.regs) / 2 / Double(max(1, b.cli.team.count - 1))); if left > 0 { for k in b.cli.team.indices where b.cli.team[k].id != x.id { b.cli.team[k].regs = clamp(b.cli.team[k].regs + n) } } }
    }
    override func moreOpen(_ g: Game, _ b: Business) -> Double { 0.04 * Double(max(0, b.cli.seats - 3)) }
    override func moreRent(_ g: Game, _ b: Business) -> Double { 0.03 * Double(max(0, b.cli.seats - 3)) }
    func deal(_ g: Game, _ x: ClientStar) -> Double { max(0.08, min(0.85, 0.5 + Double(g.c.st.charm - 50) / 140 - (x.star == true ? 0.18 : 0))) }
    override func first(_ g: Game) -> Bool {
        guard let b = g.c.biz, let id = b.cli.go else { return false }
        g.c.biz?.cli.go = nil; guard b.cli.team.contains(where: { $0.id == id }) else { return false }
        g.c.biz?.cli.star = id; let ok = show(g, 0); g.c.biz?.cli.star = nil; return ok
    }

    override func rows(_ g: Game, _ b: Business) -> [Block] {
        let p = b.cli, D = D(g), at = seat(g), a = D["art"].string, free = p.seats - p.team.count; var L: [Block] = [.section(D["sec"].string)]
        for x in p.team { L.append(go("who:" + x.id, x.n, (x.mood < 34 ? "About to leave" : x.mood < 50 ? "Grumpy" : x.star == true ? "A star" : x.q) + " · regulars", "id", a, bar: x.regs)) }
        L.append(free > 0 ? go("hire", "Fill an Empty \(g.capFirst(at))…", "\(free) empty · people are looking for work", "people", "tl26_160") : go("hire", "Who's Looking for Work", "Every \(at) is taken", "people", "tl26_160"))
        L.append(row("seat", "Add " + g.mkAn(g.capFirst(at)), "\(p.seats) now", "hammer", D["seatArt"].stringOpt ?? "tl26_130", off: p.seats >= 12)); L.append(.section("What you offer"))
        for (k, x) in D["extra"].pairs {
            let on = p.extra.contains(k), hot = p.hot == k
            L.append(row("extra|" + k, x[0].string, on ? "On the menu" + (hot ? " · everybody wants it" : "") : (hot ? "Everybody wants it · " : "") + Fmt.money(share(g, b, W(g)["extraCost"].double)), "spark", x[2].string, bar: on ? hot ? 90 : 45 : nil))
        }
        return L + [row("price", "Prices", prices(g)[p.price][0].string, "coin", "payday")]
    }
    override func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        let p = b.cli, D = D(g), a = D["art"].string
        if id == "hire" {
            let top: [CardLine] = [.fact(g.capFirst(g.wPl(seat(g))), "\(p.team.count) of \(p.seats) taken"), .quiet("People follow a good \(who(g)), not a sign. Stars bring their own regulars, and take them along when they go.")]
            return GamePage("Looking for Work", [.card(nil, top)] + p.pool.map { x in row("take|" + x.id, x.n, (x.star == true ? "A star · " : "") + "\(Fmt.money(all(g, b, x))) a year · skill", "id", a, bar: x.skill) })
        }
        guard id == "who", let x = p.team.first(where: { $0.id == arg }) else { return nil }
        let done = g.yrCount("bizpal" + x.id) > 0, at = "pal|\(x.id):", top: [CardLine] = [.fact("Job", g.capFirst(who(g))), .fact("Takes home", Fmt.money(all(g, b, x)) + " a year"), .fact("About", x.q), .stat("Skill", x.skill), .stat("Regulars", x.regs), .stat("Mood", x.mood)]
        return GamePage(x.n, [.card(nil, top), .section("One thing a year"), row(at + "kind", "Say Something Kind", "Mood, if you're charming", "heart", "compliment", off: done), row(at + "raise", "Give a Raise", "15% more, and a much better mood", "coin", "payday", off: done),
            row(at + "learn", D["course"].stringOpt ?? "Send Them on a Course", Fmt.money(share(g, b, 0.012)) + " · skill up", "book", "diploma", off: done), row(at + "ad", "Put Their Face on a Bus", Fmt.money(share(g, b, 0.014)) + " · more regulars", "star", "fame_star", off: done),
            row(at + "rest", "Two Weeks at the Beach", "Mood up, regulars down a little", "sun", "beach_chair", off: done), .section("The end"), row(at + "out", "Let Them Go", "Their regulars go, too", "exit", "resign_job")])
    }
    override func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? {
        let p = b.cli, D = D(g), at = seat(g), full = p.team.count >= p.seats
        switch op {
        case "take", "takeDo", "takeLow":
            guard var c = p.pool.first(where: { $0.id == a }) else { return g.bizNo(op == "take" ? "They found something else." : "There's no room for them.") }
            if op == "take" {
                let say = c.star == true ? "The best \(who(g)) on the street, and they know it." : c.skill >= 65 ? "Good hands. Good shoes." : c.skill >= 45 ? "Careful, friendly, on time." : "Very cheap. You'll see why."
                return g.bizAsk(c.n, say, [("Takes home", Fmt.money(all(g, b, c)) + " a year"), ("Brings along", c.regs > 0 ? regs(g, b, c.regs) + " regulars" : "Nobody"), ("About", c.q)], full ? [back] : [("Hire them", "pl_takeDo|" + c.id), ("Bargain (\(pct(deal(g, c))))", "pl_takeLow|" + c.id), no], meters: [("Skill", c.skill)], warn: full ? "You don't have an empty \(at)." : "")
            }
            if full { return g.bizNo("There's no room for them.") }
            b.cli.pool.removeAll { $0.id == c.id }
            if op == "takeLow" { if !g.ch(deal(g, c)) { return g.bizNo(c.n + " laughed for a while, then started at the place across the street.") }; c.cut = x100(c.cut * 82) }
            b.cli.team.append(c); return g.bizDone("Welcome", c.n + " starts on Monday" + (op == "takeLow" ? ", for less than they wanted" : "") + ".")
        case "seat", "seatDo":
            let n = share(g, b, 0.055); if p.seats >= 12 { return g.bizNo("There's no more room.") }
            if op == "seat" { return g.bizAsk("Add " + g.mkAn(at), "Room for one more person with their own regulars.", [(g.capFirst(g.wPl(at)) + " now", "\(p.seats)"), ("Cost", Fmt.money(n)), bank(b)], [("Build it", "pl_seatDo"), no]) }
            if let r = pay(g, &b, n) { return r }
            b.cli.seats += 1; return g.bizDone("More room", "You now have \(p.seats + 1) \(g.wPl(at)). Fill the new one.")
        case "extra", "extraDo", "extraOff":
            let e = D["extra"][a], n = share(g, b, W(g)["extraCost"].double), on = p.extra.contains(a)
            if op == "extraOff" { b.cli.extra.removeAll { $0 == a }; return g.bizDone("Off the menu", "One man wrote a poem about it. A sad one.") }
            if e.isNull { return g.bizNo(op == "extra" ? "That isn't available." : "You already offer it.") }
            if op == "extra" { return g.bizAsk(e[0].string, e[1].string, [("Sales", "+4.5%, or +9% in a year when everybody wants it")] + (on ? [] : [("To set up", Fmt.money(n)), bank(b)]), on ? [("Stop offering it", "pl_extraOff|" + a), back] : [("Offer it", "pl_extraDo|" + a), no], art: art(e[2].string)) }
            if on { return g.bizNo("You already offer it.") }
            if let r = pay(g, &b, n) { return r }
            b.cli.extra.append(a); return g.bizDone("New on the menu", e[0].string + " starts today. " + g.pickS(["The first customer cried, happily.", "The sign has a spelling mistake. It stays.", "People already ask for it by the wrong name."]))
        case "price":
            return g.bizAsk("Prices", "People forgive a lot, but they remember the bill.", prices(g).map { ($0[0].string, $0[2].int > 0 ? "14% cheaper, regulars grow faster" : $0[2].int < 0 ? "20% dearer, regulars grow slower" : "What everyone else asks") }, [("Set them", "pl_priceDo"), no], forms: [FormPick("From now on", prices(g).map { $0[0].string }, val: p.price)])
        case "priceDo":
            let n = max(0, min(2, v.first ?? p.price)); if n == p.price { return g.bizNo("Nothing changed.") }
            b.cli.price = n; return g.bizDone("New price list", prices(g)[n][0].string + " from now on.")
        case "pal", "palDo": return pal(g, &b, op, a)
        default: return nil
        }
    }
    /// One thing a year for each person who works for you.
    private func pal(_ g: Game, _ b: inout Business, _ op: String, _ a: String) -> Result? {
        let w = a.components(separatedBy: ":"), k = w.count > 1 ? w[1] : "", D = D(g)
        guard let i = b.cli.team.firstIndex(where: { $0.id == w[0] }) else { return g.bizNo("They don't work here any more.") }
        var x = b.cli.team[i]; let F = x.n.components(separatedBy: " ")[0], charm = 5 + jsRound(Double(g.c.st.charm) / 11), some = regs(g, b, x.regs), go = [("Do it", "pl_palDo|" + a), no]
        if k == "out" {
            if op == "pal" { return g.bizAsk("Let \(F) go?", "They'll take the regulars, the good scissors and probably a plant.", [("Regulars who leave", some), ("You save", Fmt.money(fee(g, b, x)) + " a year")], [("Let them go", "pl_palDo|" + a), ("Keep them", "cancel")]) }
            b.cli.team.remove(at: i); return g.bizDone("Goodbye", "\(F) left with a box, a plant and \(some) regulars.")
        }
        if g.yrCount("bizpal" + x.id) > 0 { return g.bizNo("One thing a year for each of them.") }
        if op == "pal" {
            switch k {
            case "kind": return g.bizAsk("Say something kind", "\"I've noticed your work.\" Five words, and they might even be true.", [("Mood", "+\(charm), from your charm")], go)
            case "raise": return g.bizAsk("A raise for " + F, "Nobody has ever cried about this.", [("Now", Fmt.money(all(g, b, x))), ("After", Fmt.money(g.bizWage(b) + jsRound(Double(fee(g, b, x)) * 1.15))), ("Mood", "+24")], go)
            case "learn": return g.bizAsk(D["course"].stringOpt ?? "A course for " + F, D["courseX"].stringOpt ?? "Three days, one certificate, forty bad sandwiches.", [("Cost", Fmt.money(share(g, b, 0.012))), ("Skill", "+4 to +9")], go)
            case "ad": return g.bizAsk(F + " on a bus", "A big smile, driving past everyone's window twice an hour.", [("Cost", Fmt.money(share(g, b, 0.014))), ("Regulars", "+8 to +15"), ("Danger", "It may go to their head")], go)
            case "rest": return g.bizAsk("Two weeks at the beach", F + " hasn't sat down since spring.", [("Mood", "+20"), ("Regulars", "−4")], go)
            default: return nil
            }
        }
        if k == "learn" || k == "ad", let r = buy(g, &b, share(g, b, k == "ad" ? 0.014 : 0.012)) { return r }
        g.yrBump("bizpal" + x.id); defer { b.cli.team[i] = x }
        switch k {
        case "kind": x.mood = clamp(x.mood + charm); return g.bizDone("They blinked twice", "\(F) said \"thanks\" and looked out of the window for a while. Mood +\(charm).")
        case "raise": x.cut = x100(x.cut * 115); x.mood = clamp(x.mood + 24); return g.bizDone("A raise", F + " bought the whole team lunch. Mood +24.")
        case "learn": let n = g.ri(4,9); x.skill = clamp(x.skill + n); return g.bizDone("Certified", "\(F) learned a lot and is now slightly unbearable. Skill +\(n).")
        case "ad":
            let n = g.ri(8,15); x.regs = clamp(x.regs + n)
            if g.ch(0.3) { x.cut = x100(x.cut * 108); return g.bizDone("Famous on route 9", "Regulars +\(n). \(F) now signs things nobody asked them to sign, and wants 8% more.") }
            return g.bizDone("Famous on route 9", "People wave at the bus. Regulars +\(n).")
        case "rest": x.mood = clamp(x.mood + 20); x.regs = clamp(x.regs - 4); return g.bizDone("Sunburnt and happy", F + " came back with shells for everyone. Mood +20, regulars −4.")
        default: return nil
        }
    }
    override func tip(_ g: Game, _ b: Business) -> String {
        let p = b.cli, at = seat(g)
        if p.team.count < p.seats { return "You have an empty \(at). That's rent for nothing. Hire somebody." }
        if let x = p.team.first(where: { $0.mood < 45 }) { return x.n + " is unhappy. A raise is cheaper than losing the regulars." }
        if !p.extra.contains(p.hot) { return "Everybody is asking for \(low(D(g)["extra"][p.hot][0].string)). You don't offer it." }
        if p.team.allSatisfy({ $0.regs > 65 }) { return "Everyone is full. Add \(g.mkAn(at)) and hire a star." }
        return p.team.first { $0.skill < 48 }.map { "Send \($0.n) on a course." } ?? "Keep them happy. They're the whole business."
    }
    override func test(_ g: Game, _ b: inout Business, _ k: String) -> String {
        switch k {
        case "stars": for i in b.cli.team.indices { b.cli.team[i].skill = 95; b.cli.team[i].regs = 95; b.cli.team[i].mood = 95 }; return "Fully booked until spring."
        case "sad": guard let x = b.cli.team.first else { return "Nobody works here." }; b.cli.go = x.id; alarm(g, &b); return "They want to talk."
        case "pool": b.cli.pool = cast(g, b); return "Four new faces."
        case "seats": b.cli.seats = 10; return "Plenty of room."
        default: return "That isn't available."
        }
    }
}
