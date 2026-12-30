import Foundation

// Solar power: fields of panels, promises to customers, batteries for the night and a grid that pays whatever it likes. Mirrors WAY.sun in web/src/work.js.

public struct SunFarm: Codable, Equatable { public var id: String, n: String, sun: Int, size: Double, dust: Int }
/// A customer you have. `asked` is the age you last asked them for more money.
public struct SunDeal: Codable, Equatable { public var id: String, n: String, need: Double, pay: Double, yrs: Int, x = "", night = false, asked: Int? = nil }
public struct SunRun: Codable, Equatable {
    /// `law` is 1 when the government pays part of a field, −1 when there's a new tax.
    public var farms: [SunFarm] = [], deals: [SunDeal] = [], grid = 0.7, trust = 55, law = 0, used: [String] = [], land: [SunFarm] = [], asks: [SunDeal] = []
}
extension Business {
    var sol: SunRun { get { way?.sun ?? SunRun() } set { way?.sun = newValue } }
}

final class BizSun: BizWay {
    override var way: String { "sun" }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) {
        b.sol = SunRun(farms: [SunFarm(id: g.uid6(), n: "Behind the Mall", sun: 62, size: 1, dust: 15), SunFarm(id: g.uid6(), n: "Aunt May's Field", sun: 70, size: 1, dust: 10)], deals: [SunDeal(id: g.uid6(), n: "The Town Hall", need: 0.9, pay: 1, yrs: 3)])
        renew(g, &b)
    }
    /// This year's land for sale and customers looking for power.
    func renew(_ g: Game, _ b: inout Business) {
        var p = b.sol; let D = D(g); p.land = []; p.asks = []; var land: [SunFarm] = []
        for _ in 0..<3 {
            let L = D["land"].array, F = L.filter { !(p.used + p.farms.map { $0.n }).contains($0[0].string) }; guard let x = g.pick(F.isEmpty ? L : F) else { break }
            p.used = Array((p.used + [x[0].string]).suffix(7)); let sun = clamp(jsRound(dbl(x[1])) + g.ri(-5,5)), size: Double = [1, 1, 1.5, 2][g.ri(0,3)]; land.append(SunFarm(id: g.uid6(), n: x[0].string, sun: sun, size: size, dust: 0))
        }
        p.land = land
        while p.asks.count < 3 {
            guard let x = g.pick(D["who"].array.filter { w in !(p.asks + p.deals).contains { $0.n == w[0].string } }) else { break }
            let pay = r2(dbl(x[2]) + Double(g.ri(-8,8)) / 100); p.asks.append(SunDeal(id: g.uid6(), n: x[0].string, need: dbl(x[1]), pay: pay, yrs: g.ri(3,6), x: x[3].string, night: dbl(x[4]) != 0))
        }
        b.sol = p
    }
    func make(_ g: Game, _ b: Business) -> Double {
        let t: Double = b.sol.farms.reduce(0.0) { $0 + $1.size * Double($1.sun) / 65 * (1 - Double($1.dust) / 220) }
        return t * (1 + gearD(b, "panel") * 0.07) * (0.92 + (g.cineCrew(b, "Electrician") - 50) / 400)
    }
    func need(_ b: Business) -> Double { b.sol.deals.reduce(0.0) { $0 + $1.need } }
    override func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        let p = b.sol, w: Double = luck ? Double(g.ri(88,112)) / 100 : 1, m = make(g, b) * w, n = need(b), bat = gearD(b, "bat"), short = max(0, n - m), P = pool(g, b, M)
        let v: Double = p.deals.reduce(0.0) { $0 + $1.need * $1.pay * ($1.night ? 0.62 + bat * 0.14 : 1) } + max(0, m - n) * p.grid * (0.8 + bat * 0.12), rev: Double = P * 0.94 * pow(max(0.02, v) / 1.6, 0.5)
        return WaySum(rev: rev, cogs: rev * 0.2 + P * short * 0.62 + g.bizK(b) * 0.005 * Double(p.farms.count), rows: [["Power", pct(min(9, m / max(0.1, n))) + " of what you promised"]], u: short)
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: inout WaySum, _ rows: inout [[String]]) -> Double {
        var p = b.sol; let out = y.u > 0.12; p.trust = clamp(jsRound(Double(p.trust + (out ? -14 : 3)) + Double(55 - p.trust) * 0.06)); if out { rows.append(["You ran out", "You bought power to keep your promises"]) }
        for i in p.farms.indices { p.farms[i].dust = clamp(p.farms[i].dust + g.ri(8,18)) }
        for i in p.deals.indices { p.deals[i].yrs -= 1 }
        for i in p.deals.indices where p.deals[i].yrs <= 0 {
            if p.trust >= 52 && g.ch(0.65) { p.deals[i].yrs = g.ri(3,5); p.deals[i].pay = Double(jsRound(p.deals[i].pay * 104)) / 100; rows.append([p.deals[i].n, "Stayed with you"]) } else { rows.append([p.deals[i].n, "Contract over"]) }
        }
        p.deals.removeAll { $0.yrs <= 0 }; p.grid = r2(max(0.3, min(1.5, 0.75 + (p.grid - 0.75) * 0.4 + (g.rnd() - 0.5) * 0.8)))
        if g.ch(0.4) { p.law = g.pick([-1, 0, 1]) ?? 0 }
        b.sol = p; renew(g, &b); return Double(p.trust - 52) / 8
    }
    func cost(_ g: Game, _ b: Business, _ f: SunFarm) -> Int { jsRound(g.bizK(b) * 0.085 * f.size * (b.sol.law > 0 ? 0.7 : b.sol.law < 0 ? 1.2 : 1)) }
    func wash(_ g: Game, _ b: Business) -> Int { jsRound(g.bizK(b) * 0.004 * Double(b.sol.farms.count)) }
    override func manage(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        let m = make(g, b); if g.yrCount("bizdust") == 0 && b.sol.farms.contains(where: { $0.dust > 40 }) { _ = buy(g, &b, wash(g, b)); for i in b.sol.farms.indices { b.sol.farms[i].dust = 5 } }
        let n = need(b); if var a = b.sol.asks.filter({ !$0.night && n + $0.need < m * 0.95 }).top({ $0.pay }), g.ch(0.7) {
            b.sol.asks.removeAll { $0.id == a.id }; a.pay = Double(jsRound(a.pay * 93)) / 100; b.sol.deals.append(a); rows.append(["New customer", a.n])
        }
    }
    override func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [("Reliable", b.way?.sun?.trust)] }
    override func nudge(_ b: inout Business, _ n: Int) { b.sol.trust = clamp(b.sol.trust + n) }
    override func moreWords(_ g: Game, _ b: Business) -> [String: String] { ["site": b.sol.farms.first?.n ?? "the field", "client": b.sol.deals.first?.n ?? "The Town Hall"] }
    override func moreOpen(_ g: Game, _ b: Business) -> Double { 0.085 * max(0, b.sol.farms.reduce(0.0) { $0 + $1.size } - 2) }
    override func also(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) {
        for i in b.sol.farms.indices { if e["clean"].bool { b.sol.farms[i].dust = 0 }; if e["dirty"].bool { b.sol.farms[i].dust = clamp(b.sol.farms[i].dust + 30) }; if e["more"].bool { b.sol.farms[i].sun = clamp(b.sol.farms[i].sun + 4) } }
        if e["law"].bool { b.sol.law = 1 }; if e["lost"].bool && !b.sol.deals.isEmpty { b.sol.deals.removeFirst() }
    }
    func pays(_ x: Double) -> String { x >= 1.15 ? "Pays well" : x >= 0.9 ? "Pays fairly" : "Pays little" }
    func big(_ x: Double) -> String { x >= 2 ? "Huge" : x > 1 ? "Big" : "Normal" }

    override func rows(_ g: Game, _ b: Business) -> [Block] {
        let p = b.sol, m = make(g, b), n = need(b), done = g.yrCount("bizdust") > 0, many = p.farms.count >= 9
        var L: [Block] = [.section("The power"), row("power", "Power", n > m * 1.02 ? "You've promised more than you make" : n > m * 0.8 ? "Almost all of it is promised" : "There's some to spare", "bolt", "sun", bar: min(100, jsRound(n / max(0.1, m) * 100)))]
        for d in p.deals { L.append(row("deal|" + d.id, d.n, pays(d.pay) + " · " + years(d.yrs) + " left", "handshake", "contract")) }
        L.append(go("asks", "Find Customers…", p.asks.isEmpty ? "Everybody has signed already" : "\(p.asks.count) want your power", "people", "job_sales_rep"))
        L.append(row("grid", "The Rest Goes to the Grid", p.grid >= 1.1 ? "It pays very well this year" : p.grid >= 0.65 ? "It pays a normal price" : "It pays almost nothing", "chart", "tl26_213", bar: jsRound(p.grid * 66))); L.append(.section("The fields"))
        for f in p.farms {
            let sun = f.sun >= 80 ? "Burning hot" : f.sun >= 62 ? "Sunny" : f.sun >= 45 ? "Sun, sometimes" : "Mostly clouds", dust = f.dust >= 40 ? " · filthy" : f.dust >= 22 ? " · dusty" : ""
            L.append(row("farm|" + f.id, f.n, sun + dust + " · sun", "sun", "tl26_072", bar: f.sun))
        }
        let law = many ? "You own enough sunshine" : p.law > 0 ? "The government pays 30% this year" : p.law < 0 ? "A new tax makes it 20% dearer" : "Three places to choose from"
        return L + [go("land", "Build Another Field…", law, "map", "map_pin", off: many), row("dust", "Clean the Panels", done ? "Sparkling" : "Dust eats your power", "broom", "job_cleaner", off: done),
            row("trust", "Reliability", p.trust >= 70 ? "People forget you exist. That's good" : p.trust >= 45 ? "The lights stay on, mostly" : "People have bought candles", "shield", "handshake", bar: p.trust)]
    }
    override func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        let p = b.sol
        if id == "asks" {
            return GamePage("Find Customers", [.card(nil, [.fact("You make", pct(make(g, b))), .fact("Already promised", pct(need(b))), .quiet("100% is what one good field makes. Promise too much and you have to buy the rest, at a terrible price.")])] + p.asks.map { a in
                row("ask|" + a.id, a.n, "Needs \(pct(a.need)) · \(pays(a.pay).lowercased())" + (a.night ? " · at night" : ""), "people", a.night ? "sleeping" : "job_sales_rep", bar: min(100, jsRound(a.pay * 60))) })
        }
        guard id == "land" else { return nil }
        let say = p.law > 0 ? "The government loves the sun this year. It pays 30% of every new field." : p.law < 0 ? "There's a new tax on shiny things. Fields cost 20% more." : "More sun is more power. The bar is the sun."
        return GamePage("Build Another Field", [.card(nil, [.quiet(say)])] + p.land.map { f in row("land|" + f.id, f.n, Fmt.money(cost(g, b, f)) + " · " + (f.size >= 2 ? "huge" : f.size > 1 ? "big" : "normal size"), "map", "map_pin", bar: f.sun) })
    }
    override func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? {
        let p = b.sol, K = g.bizK(b), i = p.deals.firstIndex { $0.id == a }, f = p.farms.first { $0.id == a }, l = p.land.first { $0.id == a }, charm = g.bizStat(b, "charm")
        switch op {
        case "power":
            let m = make(g, b), n = need(b), short = max(0, n - m)
            return g.bizAsk("Power", "It comes for free, every morning. Except when it doesn't.", [("You make", pct(m) + " of a good field"), ("You've promised", pct(n)), (short > 0 ? "You'll have to buy" : "Left for the grid", pct(short > 0 ? short : max(0, m - n)))], [back])
        case "deal":
            guard let i else { return nil }
            let d = p.deals[i]
            return g.bizAsk(d.n, "They pay, you shine.", [("Needs", pct(d.need)), ("Pays", pct(d.pay) + " of normal"), ("Ends in", years(d.yrs))] + (d.night ? [("When", "At night. Batteries help")] : []), [("Ask for more money", "pl_more|" + a), ("Break the contract", "pl_drop|" + a), back])
        case "more":
            guard let i else { return g.bizNo("They've gone.") }
            let d = p.deals[i]; if d.asked == g.c.age { return g.bizNo("You've asked them this year. They remember.") }
            b.sol.deals[i].asked = g.c.age
            if g.ch(0.25 + Double(p.trust - 45) / 110 + Double(charm - 50) / 200) { b.sol.deals[i].pay = Double(jsRound(d.pay * 110)) / 100; return g.bizDone("They said yes", "They pay 10% more. They're keeping an eye on the light bulb.") }
            b.sol.deals[i].yrs = max(1, d.yrs - 1); return g.bizNo("\"We'll think about it,\" they said, thinking about somebody else. The contract is a year shorter.")
        case "drop":
            guard let i else { return g.bizNo("They've gone.") }
            b.sol.deals.remove(at: i); b.sol.trust = clamp(p.trust - 10); return g.bizDone("Lights out", p.deals[i].n + " has bought a lot of candles. Reliability −10.")
        case "ask", "askDo", "askHard":
            guard var k = p.asks.first(where: { $0.id == a }) else { return g.bizNo("They signed with somebody else.") }
            if op == "ask" {
                let m = make(g, b), after = need(b) + k.need
                return g.bizAsk(k.n, k.x, [("Needs", pct(k.need)), ("Pays", pct(k.pay) + " of normal"), ("For", "\(k.yrs) years"), ("Promised after this", pct(after) + " of " + pct(m))], [("Sign them", "pl_askDo|" + a), ("Ask for 12% more", "pl_askHard|" + a), no],
                    warn: after > m ? "That's more than you make." : k.night && gear(b, "bat") < 2 ? "They want it at night. Without batteries they pay much less." : "")
            }
            b.sol.asks.removeAll { $0.id == a }
            if op == "askHard" { if !g.ch(0.42 + Double(charm - 50) / 150 + Double(p.trust - 50) / 200) { return g.bizNo(k.n + " has gone back to coal. Out of spite.") }; k.pay = Double(jsRound(k.pay * 112)) / 100 }
            b.sol.deals.append(k); return g.bizDone("Signed", k.n + " runs on sunshine now. " + g.pickS(["They've told everybody.", "They keep looking up.", "They asked what happens in winter. You coughed."]))
        case "farm", "farmSell":
            guard let f else { return g.bizNo("It isn't yours any more.") }
            if op == "farm" { return g.bizAsk(f.n, g.pickS(["Sheep keep the grass short. One of them has ideas.", "It hums a little. The neighbors say it hums a lot.", "A hawk sits on the third row. Always the third."]), [("Size", big(f.size))], [("Sell the field", "pl_farmSell|" + a), back], meters: [("Sun", f.sun), ("Dust", f.dust)]) }
            if p.farms.count < 2 { return g.bizNo("That's your last one. Without it you're just somebody with a cable.") }
            let n = jsRound(K * 0.05 * f.size); b.sol.farms.removeAll { $0.id == a }; b.capital += n; return g.bizDone("Sold", "The hawk stays. \(Fmt.money(n)) for the company.")
        case "land", "landDo":
            guard let l else { return g.bizNo("Somebody built a parking lot there.") }
            if op == "land" { return g.bizAsk(l.n, "The owner is squinting. That's a good sign.", [("Size", big(l.size)), ("Cost", Fmt.money(cost(g, b, l))), bank(b)], [("Build it", "pl_landDo|" + a), no], meters: [("Sun", l.sun)]) }
            if p.farms.count >= 9 { return g.bizNo("You own enough sunshine.") }
            if let r = pay(g, &b, cost(g, b, l)) { return r }
            b.sol.land.removeAll { $0.id == a }; b.sol.farms.append(l); return g.bizDone("It's shining", l.n + " is covered in panels. Birds are using them as mirrors.")
        case "dust", "dustDo":
            if g.yrCount("bizdust") > 0 { return g.bizNo("They're already clean.") }
            if op == "dust" { return g.bizAsk("Clean the panels", "Dust, leaves, and one very loyal pigeon.", [("Cost", Fmt.money(wash(g, b)))], [("Clean them", "pl_dustDo"), no], meters: [("Dust", jsRound(Double(p.farms.reduce(0) { $0 + $1.dust }) / Double(max(1, p.farms.count))))]) }
            if let r = buy(g, &b, wash(g, b)) { return r }
            g.yrBump("bizdust"); for i in b.sol.farms.indices { b.sol.farms[i].dust = 0 }; return g.bizDone("Spotless", "A pilot has complained about the glare. The pigeon is back.")
        case "grid":
            return g.bizAsk("The grid", "Whatever you haven't promised goes here. The price changes every year, and nobody knows why. They have a meeting about it.", [("It pays", pct(p.grid) + " of normal"), ("Batteries", "You sell when it's dark and dear")], [back])
        case "trust":
            return g.bizAsk("Reliability", "When the lights are on, nobody thinks of you. When they're off, everybody does.", [("What helps", "Making more than you've promised"), ("What it does", "Customers stay and pay more")], [back], meters: [("Reliability", p.trust)])
        default: return nil
        }
    }
    override func tip(_ g: Game, _ b: Business) -> String {
        let p = b.sol, m = make(g, b), n = need(b)
        if n > m { return "You've promised more than you make. Build a field or drop a customer." }
        if p.law > 0 && p.farms.count < 9 { return "The government pays 30% of new fields this year. Build!" }
        if p.farms.contains(where: { $0.dust >= 40 }) { return "Clean the panels. Dust eats your power." }
        if n < m * 0.65 && p.grid < 1 { return "You have power to spare. Find a customer." }
        return p.asks.contains { $0.night && $0.pay >= 1.2 } && gear(b, "bat") < 2 ? "The best customers want power at night. Buy batteries." : "Keep a little more than you promise. Clouds happen."
    }
    override func test(_ g: Game, _ b: inout Business, _ k: String) -> String {
        switch k {
        case "sun": for i in b.sol.farms.indices { b.sol.farms[i].sun = 100; b.sol.farms[i].dust = 0 }; return "It's very bright."
        case "dark": for i in b.sol.farms.indices { b.sol.farms[i].sun = 8; b.sol.farms[i].dust = 70 }; return "It's very dark."
        case "law": b.sol.law = 1; return "New fields are 30% cheaper."
        case "grid": b.sol.grid = 1.5; return "The grid pays 150%."
        default: return "That isn't available."
        }
    }
}
