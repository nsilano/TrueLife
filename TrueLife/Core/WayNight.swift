import Foundation

// Nightclub and casino. Mirrors WAY.club and WAY.casino in web/src/work.js.

// MARK: Nightclub: book DJs, decide who gets in, sell tables, and stay the hot place for one more year

/// `s` is what they play, `draw` the crowd they bring, `fee` a share of the company's size.
public struct ClubDJ: Codable, Equatable { public var id: String, n: String, s: String, draw: Int, ego: Int, fee: Double }
public struct ClubRun: Codable, Equatable {
    /// `stale` is how many years old the look is. `dj` holds Friday, Saturday and Thursday.
    public var theme = "jungle", stale = 0, heat = 52, door = "smart", tab = 1, hot = "house", next = "hip", dj: [ClubDJ?] = [nil, nil, nil], pool: [ClubDJ] = [], cold: Bool? = nil
}
extension Business {
    var clb: ClubRun { get { way?.club ?? ClubRun() } set { way?.club = newValue } }
}

final class BizClub: BizWay {
    override var way: String { "club" }
    func night(_ g: Game, _ i: Int) -> String { W(g)["night"][i].string }
    func sound(_ g: Game, _ k: String) -> JSON { W(g)["sound"][k] }
    func tables(_ g: Game) -> [JSON] { W(g)["table"].array }
    func door(_ g: Game, _ b: Business) -> JSON { W(g)["door"][b.clb.door] }
    override func starts(_ g: Game) -> (String, [String])? { ("The look of the place", W(g)["theme"].values.map { $0[0].string }) }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) {
        let S = W(g)["sound"].keys; var p = ClubRun(theme: W(g)["theme"].keys[safeIdx: kind] ?? "jungle", hot: g.pickS(S), next: g.pickS(S))
        p.pool = cast(g, p); var x = p.pool.removeFirst(); x.draw = 45; p.dj[1] = x; b.clb = p
    }
    func cast(_ g: Game, _ p: ClubRun) -> [ClubDJ] {
        var L: [ClubDJ] = []; let used = p.dj.compactMap { $0?.n }, S = W(g)["sound"].keys, N = W(g)["names"].strings
        while L.count < 6 {
            let n = g.pickS(N.filter { x in !used.contains(x) && !L.contains { $0.n == x } }), draw = g.ri(22,96), fee: Double = 0.006 + pow(Double(draw) / 100, 2) * 0.055
            L.append(ClubDJ(id: g.uid6(), n: n, s: g.pickS(S), draw: draw, ego: g.ri(10,90), fee: Double(jsRound(fee * 1000)) / 1000))
        }
        return L
    }
    func pull(_ b: Business, _ x: ClubDJ?) -> Int { x.map { clamp($0.draw + ($0.s == b.clb.hot ? 15 : 0)) } ?? 22 }
    /// The year's DJs together; Saturday counts most.
    func mix(_ g: Game, _ b: Business) -> Double { let F = W(g)["full"].array.map { $0.double }; return (0..<3).reduce(0.0) { $0 + Double(pull(b, b.clb.dj[$1])) * F[$1] } / F.reduce(0, +) }
    override func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        let p = b.clb, h = Double(p.heat) / 100, t = tables(g)[p.tab][1].double, K = g.bizK(b)
        let crowd: Double = p.door == "list" ? 0.42 + Double(max(0, p.heat - 30)) / 100 * 1.05 : door(g, b)[1].double
        let full: Double = (0.42 + h * 0.85) * (0.62 + mix(g, b) / 100 * 0.62) * crowd * door(g, b)[3].double, sold: Double = 1 + t * (h * 1.7 - 0.25)
        let rev: Double = pool(g, b, M) * 1.13 * pow(full * sold / 0.83, 0.6) * (1 + gearD(b, "sound") * 0.03) * (luck ? Double(g.ri(88,112)) / 100 : 1)
        let fees = p.dj.reduce(0.0) { $0 + ($1?.fee ?? 0) }, best = p.dj.compactMap { $0 }.top { Double(pull(b, $0)) }
        return WaySum(rev: rev, cogs: rev * (0.27 - gearD(b, "bars") * 0.02) + K * fees, rows: [["Biggest night", best?.n ?? "The barman's playlist"]])
    }
    /// Where heat is going if nothing changes.
    func target(_ g: Game, _ b: Business) -> Int {
        let p = b.clb, n: Double = mix(g, b) * 0.72 + Double(max(0, 18 - p.stale * 6)) + door(g, b)[2].double * 1.4 + tables(g)[p.tab][2].double
        return clamp(jsRound(n + gearD(b, "light") * 4 + Double(b.brand ?? 0) / 12))
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: inout WaySum, _ rows: inout [[String]]) -> Double {
        let was = b.clb.heat, S = W(g)["sound"].keys, to = target(g, b); var p = b.clb
        p.heat = clamp(jsRound(Double(was) * 0.45 + Double(to) * 0.55 + Double(g.ri(-6,6)))); p.stale += 1
        rows.append(["Heat", "\(p.heat)/100, " + (p.heat > was ? "up from " : p.heat < was ? "down from " : "still ") + "\(was)"])
        p.hot = p.next; p.next = g.pickS(S.filter { $0 != p.hot }); p.dj = [nil, nil, nil]; p.pool = cast(g, p); if p.heat < 22 && was >= 22 { p.cold = true }
        b.clb = p; return Double(p.heat - 48) / 8
    }
    override func manage(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        for i in 0..<3 where b.clb.dj[i] == nil && !b.clb.pool.isEmpty {
            let ok = b.clb.pool.filter { $0.fee <= 0.03 }.ranked { Double(pull(b, $0)) }
            guard var y = ok[safeIdx: min(ok.count - 1, i == 2 ? 2 : 1)], Double(b.capital) >= g.bizK(b) * y.fee * 2 else { continue }
            b.clb.pool.removeAll { $0.id == y.id }; y.fee *= 1.15; b.clb.dj[i] = y
        }
        if b.run == true && b.clb.stale >= 3 && Double(b.capital) > g.bizK(b) * 0.3 { b.capital -= share(g, b, 0.06); let now = b.clb.theme; b.clb.theme = g.pickS(W(g)["theme"].keys.filter { $0 != now }); b.clb.stale = 0 }
    }
    override func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [("Heat", b.way?.club?.heat)] }
    override func nudge(_ b: inout Business, _ n: Int) { b.clb.heat = clamp(b.clb.heat + n) }
    override func moreWords(_ g: Game, _ b: Business) -> [String: String] { ["dj": b.clb.dj.compactMap { $0 }.first?.n ?? "Your DJ", "theme": W(g)["theme"][b.clb.theme][0].string.lowercased()] }
    override func first(_ g: Game) -> Bool { guard g.c.biz?.clb.cold == true else { return false }; g.c.biz?.clb.cold = nil; return show(g, 0) }
    func deal(_ g: Game, _ x: ClubDJ) -> Double { max(0.05, min(0.85, 0.55 + Double(g.c.st.charm - 50) / 150 - Double(x.ego) / 220)) }
    func odds(_ g: Game, _ b: Business, _ x: JSON) -> Double { max(0.1, min(0.95, x[2].double + Double(g.bizMorale(b) - 55) / 200)) }

    override func rows(_ g: Game, _ b: Business) -> [Block] {
        let p = b.clb, T = W(g)["theme"][p.theme], h = p.heat, done = g.yrCount("bizparty") > 0
        let say = h >= 80 ? "People lie about having been here" : h >= 60 ? "The place to be" : h >= 40 ? "Busy on Saturdays" : h >= 20 ? "There's room to dance. A lot of room" : "The cleaners outnumber the guests"
        var L: [Block] = [row("heat", "How Hot You Are", say, "spark", "fire", bar: h), .section("This year's nights")]
        for (i, d) in p.dj.enumerated() {
            if let x = d { L.append(row("dj|\(i)", x.n, "\(night(g, i)) · \(sound(g, x.s)[0].string) · draw", "music", sound(g, x.s)[1].string, bar: pull(b, x))) }
            else { L.append(go("book:\(i)", night(g, i) + " Night", "Nobody booked", "music", "microphone")) }
        }
        return L + [.section("The rules"), row("door", "Who Gets In", door(g, b)[0].string, "shield", "tl26_236"), row("table", "VIP Tables", tables(g)[p.tab][0].string, "star", "VIP Tables"),
                    row("theme", "The Look", T[0].string + (p.stale > 0 ? " · \(years(p.stale)) old" : " · brand new"), "palette", T[1].string),
                    row("party", "One Big Night", done ? "Done for this year" : "Heat, if it goes well", "party", "party_popper", off: done)]
    }
    override func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        guard id == "book" else { return nil }
        let p = b.clb, i = max(0, min(2, Int(arg) ?? 0))
        let top: [CardLine] = [.fact("Night", night(g, i)), .fact("People want", sound(g, p.hot)[0].string), .fact("Next year, maybe", sound(g, p.next)[0].string), .quiet("The bar is the crowd they bring. The right music brings more.")]
        return GamePage("Book a DJ", [.card(nil, top)] + p.pool.map { x in row("sign|\(i):\(x.id)", x.n, "\(sound(g, x.s)[0].string) · \(Fmt.money(share(g, b, x.fee))) · draw", "music", sound(g, x.s)[1].string, bar: pull(b, x)) })
    }
    override func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? {
        let p = b.clb, W = W(g), w = a.components(separatedBy: ":"), i = max(0, min(2, Int(w[0]) ?? 0)), x = w.count > 1 ? p.pool.first { $0.id == w[1] } : nil, hot = [("Heat", p.heat)]
        switch op {
        case "heat":
            return g.bizAsk("How hot you are", "Heat fades by itself. DJs, a fresh look and a picky door bring it back.", [("This year's DJs", "Draw \(jsRound(mix(g, b)))/100"), ("The look", p.stale >= 3 ? "Everyone has seen it" : p.stale > 0 ? "Getting familiar" : "Brand new"), ("If nothing changes", "Around \(jsRound(Double(p.heat) * 0.45 + Double(target(g, b)) * 0.55)) next year")], [back], meters: hot)
        case "sign":
            guard let x else { return g.bizNo("They're playing somewhere else.") }
            if p.dj[i] != nil { return g.bizNo("That night is taken.") }
            let S = sound(g, x.s)
            return g.bizAsk(x.n, x.draw >= 80 ? "The bathroom line will have a line." : x.draw >= 55 ? "People know the name. Some know the face." : "His cousins will all come.",
                [("Night", night(g, i)), ("Plays", S[0].string + (x.s == p.hot ? " (what people want)" : "")), ("Fee", Fmt.money(share(g, b, x.fee))), ("Ego", x.ego >= 66 ? "Needs a room for his room" : x.ego >= 33 ? "Normal, for a DJ" : "Brings his own sandwiches")],
                [("Book it", "pl_signDo|" + a), ("Haggle (\(pct(deal(g, x))))", "pl_signHag|" + a), no], meters: [("Draw", pull(b, x))], art: art(S[1].string))
        case "signDo", "signHag":
            guard var x, p.dj[i] == nil else { return g.bizNo("That night is gone.") }
            if op == "signHag" {
                if !g.ch(deal(g, x)) { b.clb.pool.removeAll { $0.id == x.id }; return g.bizNo("\(x.n) was so insulted that the room got quiet. They left.") }
                x.fee *= 0.7; if let k = p.pool.firstIndex(where: { $0.id == x.id }) { b.clb.pool[k] = x }
            }
            if Double(b.capital) < g.bizK(b) * x.fee { return g.bizNo("The company needs \(Fmt.money(share(g, b, x.fee))).") }
            b.clb.dj[i] = x; b.clb.pool.removeAll { $0.id == x.id }; return g.bizDone("Booked", "\(x.n) plays every \(night(g, i)) this year" + (op == "signHag" ? ", for 30% less" : "") + ".")
        case "dj", "djOff":
            guard let x = p.dj[i] else { return g.bizNo("Nobody is booked.") }
            if op == "dj" { return g.bizAsk(x.n, "Every \(night(g, i)) at \(b.name).", [("Plays", sound(g, x.s)[0].string), ("Fee", Fmt.money(share(g, b, x.fee)) + " when the year ends")], [("Cancel · pay half", "pl_djOff|" + a), back], meters: [("Draw", pull(b, x))]) }
            if let r = buy(g, &b, jsRound(g.bizK(b) * x.fee / 2)) { return r }
            b.clb.dj[i] = nil; return g.bizDone("Canceled", "\(x.n) took half the money and all the ice.")
        case "door":
            let D = W["door"], d = D[p.door]
            return g.bizAsk("Who gets in?", d[4].string, [("Right now", d[0].string), ("Everybody", "Fuller, cheaper drinks, heat goes down"), ("Only the list", "Big spenders, heat goes up, empty if you're not hot")], [("That's the rule", "pl_doorDo"), no], meters: hot, forms: [FormPick("Let in", D.values.map { $0[0].string }, val: D.keys.firstIndex(of: p.door))])
        case "doorDo":
            guard let k = W["door"].keys[safeIdx: v.first ?? -1], k != p.door else { return g.bizNo("The rule stays the same.") }
            b.clb.door = k; return g.bizDone("New rule at the door", W["door"][k][4].string)
        case "table":
            return g.bizAsk("VIP tables", "A table, a rope and a bottle with a sparkler in it. Big money, but nobody dances on a sofa.", tables(g).map { t in (t[0].string, (t[1].double > 0 ? "Up to +\(pct(t[1].double * 1.4)) sales" : "No extra sales") + " · heat \(Fmt.signed(t[2].int))") }, [("Set them up", "pl_tableDo"), no], forms: [FormPick("Tables", tables(g).map { $0[0].string }, val: p.tab)])
        case "tableDo":
            let n = max(0, min(3, v.first ?? p.tab)); if n == p.tab { return g.bizNo("Nothing moved.") }
            b.clb.tab = n; return g.bizDone("Furniture moved", n == 3 ? "There's a lot of rope now. People trip over it, politely." : "You now have: \(low(tables(g)[n][0].string)).")
        case "theme", "themeDo":
            let T = W["theme"], n = share(g, b, 0.06), rest = T.keys.filter { $0 != p.theme }
            if op == "theme" { return g.bizAsk("The look", T[p.theme][2].string + " A look is worth less every year.", [("Now", T[p.theme][0].string), ("Age", p.stale > 0 ? years(p.stale) : "Brand new"), ("A new look", Fmt.money(n)), bank(b)], [("Rebuild it", "pl_themeDo"), no], forms: [FormPick("Turn it into", rest.map { T[$0][0].string })]) }
            let k = rest[safeIdx: v.first ?? 0] ?? rest[0]; if let r = pay(g, &b, n) { return r }
            b.clb.theme = k; b.clb.stale = 0; b.clb.heat = clamp(p.heat + 8); return g.bizDone(T[k][0].string, T[k][2].string + " Heat +8.")
        case "party", "partyDo":
            let P = W["party"].values; if g.yrCount("bizparty") > 0 { return g.bizNo(op == "party" ? "One a year. The floor is still sticky." : "One a year.") }
            if op == "party" { return g.bizAsk("One big night", "A single night that people talk about, or testify about.", [("Odds depend on", "Your staff's morale"), bank(b)], [("Do it", "pl_partyDo"), no], forms: [FormPick("What", P.map { "\($0[0].string) · \(Fmt.money(share(g, b, $0[1].double))) · \(pct(odds(g, b, $0))) · heat +\($0[3].int)" })]) }
            let x = P[safeIdx: v.first ?? 0] ?? P[0]; if let r = buy(g, &b, share(g, b, x[1].double)) { return r }
            g.yrBump("bizparty"); if !g.ch(odds(g, b, x)) { b.clb.heat = clamp(p.heat - 8); return g.bizNo(x[5].string + " Heat −8.") }
            b.clb.heat = clamp(p.heat + x[3].int); return g.bizDone(x[0].string, x[4].string + " Heat +\(x[3].int).")
        default: return nil
        }
    }
    override func tip(_ g: Game, _ b: Business) -> String {
        let p = b.clb
        if let e = p.dj.firstIndex(where: { $0 == nil }) { return "You have nobody for \(night(g, e)) night. Book someone who plays \(sound(g, p.hot)[0].string.lowercased())." }
        if p.stale >= 3 { return "Everyone has seen the \(W(g)["theme"][p.theme][0].string.lowercased()). Change the look." }
        if p.heat >= 70 && p.door != "list" { return "You're hot enough to turn people away. Try only the list." }
        if p.heat < 50 && p.door == "list" { return "The list is empty. So is the club. Open the door." }
        if p.heat < 45 && p.tab > 1 { return "Too many tables, not enough dancing." }
        return g.yrCount("bizparty") == 0 ? "You haven't thrown your big night yet." : "It's working. Don't ask why, and don't touch the lights."
    }
    override func test(_ g: Game, _ b: inout Business, _ k: String) -> String {
        switch k {
        case "hot": b.clb.heat = 98; return "Heat 98."
        case "cold": b.clb.heat = 8; b.clb.cold = true; alarm(g, &b); return "Heat 8."
        case "stars": for i in b.clb.pool.indices { b.clb.pool[i].draw = 97; b.clb.pool[i].fee = 0.01 }; return "Six legends, nearly free."
        case "again": g.c.yr.uses = nil; return "You can do it again."
        default: return "That isn't available."
        }
    }
}

// MARK: Casino: lay out the floor, set the odds, court people who lose beautifully, and keep cheats and regulators apart

/// `purse` is what they play with, as a share of the company's size.
public struct Whale: Codable, Equatable { public var id: String, n: String, purse: Double, skill: Int }
public struct CasinoRun: Codable, Equatable {
    public var floor: [String: Int] = [:], size = 8, odds = 1, trust = 65, hot = "slots", next = "black", whales: [Whale] = [], won = 0, raid: Bool? = nil
}
extension Business {
    var csn: CasinoRun { get { way?.casino ?? CasinoRun() } set { way?.casino = newValue } }
}

final class BizCasino: BizWay {
    override var way: String { "casino" }
    static let first = ["slots", "black", "roul", "poker"]
    func games(_ g: Game) -> JSON { W(g)["game"] }
    override func starts(_ g: Game) -> (String, [String])? { ("Your main attraction", BizCasino.first.map { games(g)[$0][0].string }) }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) {
        let k = BizCasino.first[safeIdx: kind] ?? "slots", G = games(g).keys; var p = CasinoRun(floor: ["slots": 3, "black": 1, "roul": 1, "poker": 1], hot: g.pickS(G), next: g.pickS(G), whales: guests(g))
        p.floor[k, default: 0] += 2; b.csn = p
    }
    func guests(_ g: Game) -> [Whale] {
        var L: [Whale] = []; let N = W(g)["whale"].strings
        while L.count < 3 { let n = g.pickS(N.filter { x in !L.contains { $0.n == x } }); L.append(Whale(id: g.uid6(), n: n, purse: Double(g.ri(2,12)) / 100, skill: g.ri(10,85))) }
        return L
    }
    func used(_ b: Business) -> Int { b.csn.floor.values.reduce(0, +) }
    /// The games on the floor, in the order of the table.
    func floor(_ g: Game, _ b: Business) -> [String] { games(g).keys.filter { (b.csn.floor[$0] ?? 0) > 0 } }
    /// Every extra area of the same game brings in fewer people than the one before.
    func crowd(_ g: Game, _ b: Business, _ k: String) -> Double { let n = Double(b.csn.floor[k] ?? 0); return n > 0 ? games(g)[k][1].double * (1 - pow(0.74, n)) / 0.26 * (b.csn.hot == k ? 1.3 : 1) : 0 }
    func odds(_ g: Game, _ b: Business) -> JSON { W(g)["odds"][b.csn.odds] }
    override func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        let p = b.csn, O = odds(g, b); var t = 0.0, best: (String, Double)?
        for k in floor(g, b) { let x = games(g)[k], e: Double = crowd(g, b, k) * x[2].double * (luck ? 1 + Double(g.ri(-100,100)) / 100 * x[3].double : 1); t += e; if best == nil || e > best!.1 { best = (x[0].string, e) } }
        let rev: Double = pool(g, b, M) * 1.1 * pow(t / 5.6, 0.85) * O[1].double * O[2].double * (1 + gearD(b, "show") * 0.05) * (0.93 + Double(p.trust) / 100 * 0.12)
        let steal: Double = luck && g.ch(max(0.02, 0.22 - gearD(b, "eyes") * 0.065)) ? Double(g.ri(4,9)) / 100 : 0
        return WaySum(rev: rev * (1 - steal), cogs: rev * (0.34 - gearD(b, "eyes") * 0.012), rows: [["Best game", best?.0 ?? "None"]] + (steal > 0 ? [["Cheats took", Fmt.money(jsRound(rev * steal))]] : []))
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: inout WaySum, _ rows: inout [[String]]) -> Double {
        let was = b.csn.trust, O = odds(g, b), n: Double = Double(was) + O[3].double * 0.8 + Double(g.bizUp(b) - 55) / 10 + Double(62 - was) * 0.1; var p = b.csn
        p.trust = clamp(jsRound(n)); p.hot = p.next; p.next = g.pickS(games(g).keys.filter { $0 != p.hot }); p.whales = guests(g)
        if abs(p.trust - was) >= 6 { rows.append(["Regulators", "Trust " + (p.trust > was ? "up" : "down") + " to \(p.trust)"]) }
        if p.trust < 28 && g.ch(0.6) { p.raid = true }
        b.csn = p; return (O[2].double - 1) * 32 + gearD(b, "show") + (b.locs > 1 ? 0 : 1)
    }
    override func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [("Regulators' trust", b.way?.casino?.trust)] }
    override func nudge(_ b: inout Business, _ n: Int) { b.csn.trust = clamp(b.csn.trust + n) }
    override func moreWords(_ g: Game, _ b: Business) -> [String: String] { ["game": floor(g, b).top { Double(b.csn.floor[$0] ?? 0) }.map { games(g)[$0][0].string.lowercased() } ?? "slot machines"] }
    override func first(_ g: Game) -> Bool { guard g.c.biz?.csn.raid == true else { return false }; g.c.biz?.csn.raid = nil; return show(g, 0) }
    func edge(_ g: Game, _ b: Business, _ x: Whale) -> Double { max(0.3, min(0.86, 0.74 - Double(x.skill) / 260 + (odds(g, b)[1].double - 1) * 0.35)) }
    func come(_ g: Game, _ b: Business, _ q: JSON) -> Double { max(0.05, min(0.97, q[2].double + Double(b.brand ?? 0) / 300 + Double(g.c.st.charm - 50) / 300)) }

    override func rows(_ g: Game, _ b: Business) -> [Block] {
        let p = b.csn, free = p.size - used(b), t = p.trust
        return [.section("The floor"), go("floor", "The Casino Floor", "\(used(b)) of \(p.size) areas in use" + (free > 0 ? " · room for more" : ""), "dice", "slots_machine"), row("odds", "The Odds", odds(g, b)[0].string, "scale", "scales"),
                row("want", "What People Play", games(g)[p.hot][0].string + " this year", "people", "chart_arrow"), go("whale", "High Rollers", g.yrCount("bizwhale") > 0 ? "One has visited this year" : "\(p.whales.count) are in the mood", "star", "High-Roller Suites"),
                row("trust", "The Regulators", t >= 70 ? "They wave when they drive by" : t >= 45 ? "They count twice" : t >= 28 ? "They bring their own chairs" : "They have a key", "shield", "gavel", bar: t)]
    }
    override func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        let p = b.csn, full = p.size >= 16
        if id == "floor" {
            let L = games(g).pairs.ranked { Double(p.floor[$0.0] ?? 0) }.map { k, x -> Block in
                let n = p.floor[k] ?? 0; return row("game|" + k, x[0].string, (n > 0 ? "\(n) area\(s(n))" : "Not on the floor") + (p.hot == k ? " · popular this year" : ""), "dice", x[4].string, bar: n > 0 ? min(100, n * 20) : nil)
            }
            let top: [CardLine] = [.fact("Areas in use", "\(used(b)) of \(p.size)"), .quiet("A second area of the same game brings in fewer people than the first. A mix keeps everyone busy.")]
            return GamePage("The Floor", [.card(nil, top)] + L + [.section("Building"), row("wing", "Build Another Area", full ? "The building is full" : Fmt.money(share(g, b, 0.05)), "hammer", "tl26_071", off: full)])
        }
        guard id == "whale" else { return nil }
        return GamePage("High Rollers", [.card(nil, [.quiet("One a year. They lose more often than they win, but nobody told them. The better they play, the more it can hurt.")])] + p.whales.map { x in
            row("whale|" + x.id, x.n, "Plays with \(Fmt.money(share(g, b, x.purse))) · " + (x.skill >= 65 ? "dangerously good" : x.skill >= 38 ? "knows the rules" : "hopeless"), "star", "High-Roller Suites", off: g.yrCount("bizwhale") > 0) })
    }
    override func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? {
        let p = b.csn, x = games(g)[a], free = p.size - used(b), n = p.floor[a] ?? 0, O = W(g)["odds"].array
        switch op {
        case "game" where !x.isNull:
            let c = x[1].double, w = x[3].double
            return g.bizAsk(x[0].string, x[5].string, [("On the floor", "\(n) area\(s(n))"), ("Free areas", "\(free)"), ("Brings in", c >= 0.9 ? "A lot of people" : c >= 0.7 ? "Some people" : "Very few, very rich"), ("Swings", w >= 0.3 ? "Wild" : w >= 0.12 ? "Some years hurt" : "Calm")],
                [("Set it up", "pl_gameDo|" + a), no], forms: [FormPick("How many areas", (0...(n + free)).map { $0 == 0 ? "None" : "\($0)" + ($0 == n ? " (now)" : "") }, val: n + (free > 0 ? 1 : 0))], warn: "Moving things around costs \(Fmt.money(share(g, b, 0.004))) for each area.", art: art(x[4].string))
        case "gameDo" where !x.isNull:
            let to = max(0, min(n + free, v.first ?? n)); if to == n { return g.bizNo("Nothing moved.") }
            if used(b) - n + to < 1 { return g.bizNo("A casino without games is just a carpet.") }
            if let r = buy(g, &b, share(g, b, 0.004 * Double(abs(to - n)))) { return r }
            b.csn.floor[a] = to > 0 ? to : nil; return g.bizDone("New floor plan", "\(x[0].string): \(to > 0 ? "\(to)" : "no") area\(s(to)). The carpet stays. It's holding the floor together.")
        case "wing", "wingDo":
            let n = share(g, b, 0.05); if p.size >= 16 { return g.bizNo("The building is full.") }
            if op == "wing" { return g.bizAsk("Build another area", "More room, no windows, no clocks.", [("Areas now", "\(p.size)"), ("Cost", Fmt.money(n)), bank(b)], [("Build it", "pl_wingDo"), no]) }
            if let r = pay(g, &b, n) { return r }
            b.csn.size += 1; return g.bizDone("More room", "You now have \(p.size + 1) areas. Put something in the new one.")
        case "odds":
            return g.bizAsk("The odds", "The house always wins. The question is how fast.", O.map { q in (q[0].string, (q[1].double == 1 ? "Normal take" : "Take \(Fmt.signed(jsRound((q[1].double - 1) * 100)))%") + ", trust \(Fmt.signed(q[3].int)) a year") }, [("Set the odds", "pl_oddsDo"), no], meters: [("Regulators' trust", p.trust)], forms: [FormPick("From now on", O.map { $0[0].string }, val: p.odds)])
        case "oddsDo":
            let n = max(0, min(3, v.first ?? p.odds)); if n == p.odds { return g.bizNo("The odds stay as they are.") }
            b.csn.odds = n; return g.bizDone(O[n][0].string + " odds", O[n][4].string)
        case "want":
            let n = p.floor[p.hot] ?? 0; return g.bizAsk("What people play", "A film, a song or a lucky aunt is enough to change it.", [("Popular now", games(g)[p.hot][0].string), ("Next year may favor", games(g)[p.next][0].string), ("On your floor", n > 0 ? "\(n) area\(s(n))" : "None")], [back], meters: [("Demand", demand(g))])
        case "trust":
            return g.bizAsk("The regulators", "Six people in gray who can close you in an afternoon.", [("Your odds", "\(O[p.odds][0].string), trust \(Fmt.signed(O[p.odds][3].int)) a year"), ("License standing", "\(g.bizUp(b))/100"), ("Below 28", "They raid the place")], [("Open the books for them", "pl_trustDo"), back], meters: [("Trust", p.trust)])
        case "trustDo":
            let n = share(g, b, 0.012); if g.yrCount("bizbooks") > 0 { return g.bizNo("They've already read this year's books. Twice.") }
            if let r = buy(g, &b, n) { return r }
            g.yrBump("bizbooks"); b.csn.trust = clamp(p.trust + 12); return g.bizDone("Nothing to hide", "They found one mistake, in your favor. You paid \(Fmt.money(n)) for the accountants. Trust +12.")
        case "whale", "whaleDo":
            let P = W(g)["perk"].values; guard let x = p.whales.first(where: { $0.id == a }) else { return g.bizNo(op == "whale" ? "They went to another casino." : "Not this year.") }
            if g.yrCount("bizwhale") > 0 { return g.bizNo(op == "whale" ? "One a year. Your heart needs a rest." : "Not this year.") }
            if op == "whale" {
                return g.bizAsk(x.n, x.skill >= 65 ? "Has been asked to leave eleven casinos, always politely." : x.skill >= 38 ? "Plays well until midnight." : "Once bet on a horse at a poker table.", [("Plays with", Fmt.money(share(g, b, x.purse))), ("Chance the house wins", pct(edge(g, b, x)))], [("Send the invitation", "pl_whaleDo|" + a), no],
                    forms: [FormPick("Offer them", P.map { q in q[0].string + (q[1].double > 0 ? " · \(Fmt.money(share(g, b, q[1].double)))" : " · free") + " · \(pct(come(g, b, q))) they come" }, val: 1)])
            }
            let q = P[safeIdx: v.first ?? 1] ?? P[1], who = x.n.components(separatedBy: ",")[0]; if let r = buy(g, &b, share(g, b, q[1].double)) { return r }
            g.yrBump("bizwhale"); if !g.ch(come(g, b, q)) { return g.bizNo(who + " sent the invitation back, corrected in red.") }
            let win = g.ch(edge(g, b, x)), n = jsRound(g.bizK(b) * x.purse * Double(g.ri(70,110)) / 100); b.capital += win ? n : -n; b.csn.won += win ? n : -n
            if win { g.add("mood", 4); return g.bizDone("The house wins", "\(who) lost \(Fmt.money(n)), tipped the piano player and asked when to come back.") }
            g.bizBrand(&b, 8); g.add("stress", 5); return g.bizNo("\(who) won \(Fmt.money(n)) and rode the elevator up and down, singing. The papers loved it. Brand +8.")
        default: return nil
        }
    }
    override func tip(_ g: Game, _ b: Business) -> String {
        let p = b.csn, free = p.size - used(b)
        if free > 0 { return "You have \(free) empty area\(s(free)) on the floor. Empty carpet doesn't pay." }
        if (p.floor[p.hot] ?? 0) == 0 { return "Everyone wants \(games(g)[p.hot][0].string.lowercased()), and you don't have any." }
        if p.trust < 40 { return "The regulators are losing patience. Ease the odds or open the books." }
        if let k = floor(g, b).first(where: { p.floor[$0]! >= 5 }) { return "You have too many \(games(g)[k][0].string.lowercased()). Mix it up." }
        if g.yrCount("bizwhale") == 0 { return "Invite a high roller. Pick one who plays badly." }
        return p.size < 16 ? "Build another area. There's always room for one more way to lose." : "The house is winning. Try to look sorry."
    }
    override func test(_ g: Game, _ b: inout Business, _ k: String) -> String {
        switch k {
        case "love": b.csn.trust = 97; return "Trust 97."
        case "raid": b.csn.raid = true; b.csn.trust = 12; alarm(g, &b); return "They're here."
        case "fools": for i in b.csn.whales.indices { b.csn.whales[i].skill = 1; b.csn.whales[i].purse = 0.2 }; g.c.yr.uses = nil; return "They can't even hold the cards."
        case "big": b.csn.size = 16; return "Sixteen areas."
        default: return "That isn't available."
        }
    }
}
