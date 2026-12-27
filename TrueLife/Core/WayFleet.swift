import Foundation

// Taxis, delivery vans, trucks and planes: what you own, where it goes, what fuel costs and what breaks. Mirrors WAY.fleet in web/src/work.js.

/// One vehicle. `k` is its type, `r` its route (nil is parked), `n` its name.
public struct FleetCar: Codable, Equatable { public var id: String, k: String, r: String?, wear: Int, n: String, broke = false }
public struct FleetRun: Codable, Equatable {
    /// `drift` is where fuel is heading, `lock` the price you locked in (0 is none).
    public var fuel = 50, drift = 0, lock = 0, time = 58, hot = "", next = "", v: [FleetCar] = []
}
extension Business {
    var flt: FleetRun { get { way?.fleet ?? FleetRun() } set { way?.fleet = newValue } }
}
/// Everything that drives one route shares the people waiting there.
struct FleetLine { var r: String, cars: [FleetCar], room: Double, want: Double, rev: Double, fuel: Double; var full: Double { min(1, want / room) } }

final class BizFleet: BizWay {
    override var way: String { "fleet" }
    func types(_ g: Game) -> JSON { D(g)["types"] }
    func routes(_ g: Game) -> JSON { D(g)["routes"] }
    func rname(_ g: Game, _ r: String) -> String { routes(g)[r]["n"].string }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) {
        let R0 = routes(g).keys, T0 = types(g).keys
        b.flt = FleetRun(fuel: g.ri(35,60), drift: g.ri(-15,18), hot: g.pickS(R0), next: g.pickS(R0))
        for r in R0.prefix(3) { let wear = g.ri(15,45); b.flt.v.append(FleetCar(id: g.uid6(), k: T0[0], r: r, wear: wear, n: name(g, b))) }
    }
    func name(_ g: Game, _ b: Business) -> String { fresh(g, W(g)["nick"].strings, b.flt.v.map { $0.n }) }
    func fail(_ g: Game, _ b: Business, _ x: FleetCar) -> Double { max(0.02, min(0.8, Double(x.wear - 20) / 125 - gearD(b, "shop") * 0.05 - Double(g.bizUp(b) - 55) / 500)) }
    func price(_ b: Business) -> Int { b.flt.lock > 0 ? b.flt.lock : b.flt.fuel }
    func lines(_ g: Game, _ b: Business, _ luck: Bool = false) -> [FleetLine] {
        let p = b.flt, R0 = routes(g), T0 = types(g); var keys: [String] = []
        for x in p.v { if let r = x.r, !R0[r].isNull, !keys.contains(r) { keys.append(r) } }
        return keys.map { r in
            let R1 = R0[r], luckR = Double(p.hot == r ? 1.4 : 1) * (1 + Double(p.time - 58) / 220) * (luck ? Double(g.ri(88,112)) / 100 : 1)
            let want: Double = R1["want"].double * luckR; var room = 0.0, fuel = 0.0, cars: [FleetCar] = []
            for var x in p.v where x.r == r {
                let t = T0[x.k], broke = luck && g.ch(fail(g, b, x)), up: Double = broke ? 0.45 : 1
                let fit: Double = R1["soft"].bool ? 0.55 + t["soft"].double * 0.18 : 0.8 + t["room"].double * 0.13
                x.broke = broke; room += t["room"].double * up * fit; fuel += t["fuel"].double * R1["far"].double * up; cars.append(x)
            }
            return FleetLine(r: r, cars: cars, room: room, want: want, rev: min(room, want) * R1["pay"].double, fuel: fuel)
        }
    }
    override func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        let L = lines(g, b, luck), t: Double = L.reduce(0.0) { $0 + $1.rev }, F: Double = L.reduce(0.0) { $0 + $1.fuel }, n = b.flt.v.count, K = g.bizK(b)
        let pw: Double = pow((t + 0.05) / 2.4, 0.68) / ((t + 0.05) / 2.4), u: Double = pool(g, b, M) * 0.42 * pw * (D(g)["k"].doubleOpt ?? 1)
        let broke = L.flatMap { $0.cars }.filter { $0.broke }.map { $0.id }
        let fuel: Double = F * u * 0.21 * (0.35 + Double(price(b)) / 100 * 1.3) * (1 - gearD(b, "plan") * 0.05)
        var rows = [["Fuel", Fmt.money(jsRound(fuel))]]; if let x = L.top({ $0.rev }) { rows.append(["Best route", rname(g, x.r)]) }
        if !broke.isEmpty { rows.append(["Broke down", "\(broke.count) of \(n)"]) }
        return WaySum(rev: t * u, cogs: fuel + Double(n) * K * 0.006 + Double(broke.count) * K * 0.008, rows: rows, late: broke)
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: WaySum, _ rows: inout [[String]]) -> Double {
        var p = b.flt; let R0 = routes(g), n = p.v.count, was = p.fuel
        for i in p.v.indices {
            let far = p.v[i].r.map { jsRound(9 + R0[$0]["far"].double * 7) } ?? 4
            p.v[i].wear = clamp(p.v[i].wear + far + g.ri(-3,5) + (y.late.contains(p.v[i].id) ? 6 : 0)); p.v[i].broke = false
        }
        let score: Double = 82 - Double(y.late.count) / Double(max(1, n)) * 110 + Double(g.bizMorale(b) - 50) * 0.35
        p.time = clamp(jsRound(Double(p.time) * 0.7 + 0.3 * score)); p.fuel = clamp(p.fuel + p.drift + g.ri(-8,8))
        p.drift = g.ri(-20,20) + (p.fuel > 70 ? -9 : p.fuel < 30 ? 9 : 0); p.lock = 0
        if abs(p.fuel - was) >= 12 { rows.append(["Fuel is", p.fuel > was ? "more expensive" : "cheaper"]) }
        p.hot = p.next; p.next = g.pickS(R0.keys.filter { $0 != p.hot }); b.flt = p; return Double(p.time - 55) / 6
    }
    override func manage(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        for i in b.flt.v.indices where b.flt.v[i].r == nil { b.flt.v[i].r = best(g, b, i) }
        let c = jsRound(g.bizK(b) * 0.0085 * 1.15), n = b.flt.v.count
        for x in b.flt.v.filter({ $0.wear >= 64 }).ranked({ Double($0.wear) }).prefix((n + 3) / 4) where b.capital > c * 4 {
            _ = buy(g, &b, c); if let i = b.flt.v.firstIndex(where: { $0.id == x.id }) { b.flt.v[i].wear = 12 }
        }
    }
    /// The route where this one would earn the most.
    func best(_ g: Game, _ b: Business, _ i: Int) -> String? {
        var b = b; let M = g.bizMarket()
        return routes(g).keys.top { r in b.flt.v[i].r = r; let y = sum(g, b, M, false); return y.rev - y.cogs }
    }
    override func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [("On-time record", b.way?.fleet?.time)] }
    override func nudge(_ b: inout Business, _ n: Int) { b.flt.time = clamp(b.flt.time + n) }
    override func moreWords(_ g: Game, _ b: Business) -> [String: String] {
        let x = b.flt.v.top { Double($0.wear) }
        return ["ride": x?.n ?? "your best driver", "kind": x.map { low(types(g)[$0.k]["n"].string) } ?? "one", "vid": x?.id ?? "", "route": x?.r.map { rname(g, $0) } ?? "the usual route", "crew": D(g)["crew"].string]
    }
    override func also(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) {
        guard let i = b.flt.v.firstIndex(where: { $0.id == w["vid"] }) else { return }
        if e["fixed"].bool { b.flt.v[i].wear = 5 }; if e["wreck"].bool { b.flt.v[i].wear = clamp(b.flt.v[i].wear + 35) }
    }
    func worth(_ g: Game, _ x: FleetCar) -> Double { types(g)[x.k]["cost"].double * (1 - Double(x.wear) / 130) }
    override func assets(_ g: Game, _ b: Business) -> Int { jsRound(b.flt.v.reduce(0.0) { $0 + worth(g, $1) } * g.bizK(b) * 0.5) }
    override func moreOpen(_ g: Game, _ b: Business) -> Double { 0.05 * Double(max(0, b.flt.v.count - 3)) }

    override func rows(_ g: Game, _ b: Business) -> [Block] {
        let p = b.flt, D = D(g), park = p.v.filter { $0.r == nil }.count, worn = p.v.filter { $0.wear >= 40 }.count, cost = price(b)
        let fuel = p.lock > 0 ? "Locked in" : p.fuel >= 70 ? "Painfully expensive" : p.fuel >= 45 ? "Normal" : "Cheap"
        let time = p.time >= 80 ? "People set their watches by you" : p.time >= 55 ? "Usually on time" : p.time >= 35 ? "\"Five more minutes\"" : "People walk instead"
        return [.section(D["sec"].string), go("fleet", D["fleet"].string, "\(p.v.count) in all" + (park > 0 ? " · \(park) standing still" : ""), "car", D["art"].string),
            go("shop", "Buy " + D["one"].string, "New ones break down less", "coin", "vehicle_dealers"), go("routes", D["rname"].string, rname(g, p.hot) + " is busy this year", "map", "map_pin"),
            .section("On the road"), row("fuel", "Fuel", fuel + " · price", "bolt", "tl26_074", bar: cost), row("time", "On-Time Record", time, "clock", "clock", bar: p.time),
            row("fix", "Repair Everything Worn", "\(worn) could use it", "wrench", "vehicle_repair", off: worn == 0)]
    }
    override func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        let p = b.flt, D = D(g), K = g.bizK(b), T0 = types(g)
        switch id {
        case "fleet":
            let L = p.v.map { x in row("car|" + x.id, x.n, (x.r.map { rname(g, $0) } ?? "Standing still") + " · wear", "car", T0[x.k]["art"].string, t2: "(" + T0[x.k]["n"].string + ")", bar: x.wear) }
            return GamePage(D["fleet"].string, [.card(nil, [.quiet("The bar is wear. Worn ones break down, and people remember.")])] + (L.isEmpty ? [.card(nil, [.text("Nothing. You own a parking lot.")])] : L))
        case "shop":
            return GamePage("Buy " + D["one"].string, T0.pairs.map { k, t in
                let size = ["tiny", "small", "medium", "big", "huge"][max(0, min(4, jsRound(t["room"].double * 1.5) - 1))], f = t["fuel"].double
                return row("buy|" + k, t["n"].string, Fmt.money(jsRound(K * t["cost"].double)) + " · \(size) · " + (f < 0.85 ? "sips fuel" : f > 1.4 ? "drinks fuel" : "normal on fuel"), "car", t["art"].string, off: p.v.count >= 20) })
        case "routes":
            let L = lines(g, b)
            return GamePage(D["rname"].string, routes(g).pairs.map { k, r in
                let l = L.first { $0.r == k }, a = r["art"].string
                return row("route|" + k, r["n"].string, (p.hot == k ? "Busy this year · " : "") + (l.map { "\($0.cars.count) on it · full" } ?? "Nobody on it"), "map", a.isEmpty ? D["art"].string : a, bar: l.map { jsRound($0.full * 100) }) })
        default: return nil
        }
    }
    override func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? {
        let p = b.flt, K = g.bizK(b), i = p.v.firstIndex { $0.id == a }, fix = jsRound(K * 0.0085), R0 = routes(g), T1 = types(g)[a], keys = R0.keys
        let opts = R0.pairs.map { k, r in r["n"].string + (p.hot == k ? " · busy" : "") + (r["soft"].bool ? " · wants comfort" : "") }, mended = max(4, 12 - gear(b, "shop") * 3)
        switch op {
        case "car", "send", "mend", "sell":
            guard let i else { return g.bizNo("It's gone.") }
            let x = p.v[i], n = jsRound(K * worth(g, x) * 0.7)
            if op == "car" {
                let t = types(g)[x.k]
                return g.bizAsk(x.n, t["about"].string, [("Route", x.r.map { rname(g, $0) } ?? "None"), ("Chance it breaks down", pct(fail(g, b, x)) + " this year"), ("Worth about", Fmt.money(n))],
                    [("Send it there", "pl_send|" + a), ("Repair it · \(Fmt.money(fix))", "pl_mend|" + a), ("Sell it", "pl_sell|" + a), back], meters: [("Wear", x.wear)],
                    forms: [FormPick("Route", opts + ["Leave it parked"], val: x.r.flatMap { keys.firstIndex(of: $0) } ?? keys.count)], art: art(t["art"].string))
            }
            if op == "send" {
                let r = v.first.flatMap { keys[safeIdx: $0] }; if r == x.r { return g.bizNo("It already does that.") }
                b.flt.v[i].r = r; return g.bizDone(r != nil ? "On its way" : "Parked", x.n + (r.map { " now does \(rname(g, $0))." } ?? " is resting. It didn't ask to."))
            }
            if op == "mend" {
                if x.wear < 10 { return g.bizNo("There's nothing to fix. The mechanic polished it out of boredom.") }
                if let r = buy(g, &b, fix) { return r }
                b.flt.v[i].wear = mended; return g.bizDone("Good as nearly new", "\(x.n) runs again. They found \(g.pickS(["a sandwich", "a wig", "somebody's homework", "nine umbrellas", "a very calm lizard"])) inside.")
            }
            if p.v.count < 2 { return g.bizNo("It's your last one.") }
            b.flt.v.remove(at: i); b.capital += n; return g.bizDone("Sold", "\(x.n) went for \(Fmt.money(n)). It looked back once.")
        case "fix", "fixDo":
            let n = p.v.filter { $0.wear >= 40 }.count
            if op == "fix" { return n == 0 ? g.bizNo("Everything runs fine.") : g.bizAsk("Repair everything worn", "The mechanic is already rubbing their hands.", [("Worn", "\(n) of \(p.v.count)"), ("Cost", Fmt.money(fix * n)), bank(b)], [("Do it", "pl_fixDo"), no]) }
            if let r = buy(g, &b, fix * n) { return r }
            for i in b.flt.v.indices where b.flt.v[i].wear >= 40 { b.flt.v[i].wear = mended }
            return g.bizDone("Everything runs", "The mechanic went on vacation. A nice one.")
        case "buy" where !T1.isNull:
            let n = jsRound(K * T1["cost"].double), old = jsRound(Double(n) * 0.5), room = T1["room"].double; if p.v.count >= 20 { return g.bizNo("There's nowhere left to park.") }
            return g.bizAsk(T1["n"].string, T1["about"].string, [("New", Fmt.money(n)), ("Used", Fmt.money(old) + ", wear around 55"), ("Holds", room >= 1.8 ? "A lot" : room >= 1.2 ? "Quite a bit" : "Not much"), ("Comfort", ["None", "Some", "Good", "Lovely"][T1["soft"].int]), bank(b)],
                [("Buy it new", "pl_buyDo|" + a), ("Buy it used", "pl_buyOld|" + a), no], forms: [FormPick("Send it to", opts, val: keys.firstIndex(of: p.hot) ?? 0)], art: art(T1["art"].string))
        case "buyDo" where !T1.isNull, "buyOld" where !T1.isNull:
            let old = op == "buyOld"; if p.v.count >= 20 { return g.bizNo("There's nowhere left to park.") }
            if let r = pay(g, &b, jsRound(K * T1["cost"].double * (old ? 0.5 : 1))) { return r }
            let r = v.first.flatMap { keys[safeIdx: $0] } ?? p.hot, wear = old ? g.ri(45,65) : 3, y = FleetCar(id: g.uid6(), k: a, r: r, wear: wear, n: name(g, b)); b.flt.v.append(y)
            return g.bizDone("Meet \(y.n)", (old ? "It came with a smell and a story." : "It smells new. That lasts nine days.") + " It starts on \(rname(g, r)).")
        case "route" where !R0[a].isNull:
            let r = R0[a], l = lines(g, b).first { $0.r == a }, want = r["want"].double, pay = r["pay"].double, far = r["far"].double
            return g.bizAsk(r["n"].string, r["about"].string, [("People waiting", want >= 1.6 ? "A lot" : want >= 1 ? "Enough" : "A few"), ("Pays", pay >= 1.4 ? "Very well" : pay >= 1 ? "Fine" : "Badly"), ("Distance", far >= 1.6 ? "Long, thirsty" : far >= 0.9 ? "Medium" : "Short"),
                ("Wants", r["soft"].bool ? "Comfort" : "Room"), ("You have", l.map { $0.cars.prefix(3).map { $0.n }.joined(separator: ", ") } ?? "Nobody there")], [back], meters: l.map { [("How full they are", jsRound($0.full * 100))] } ?? [])
        case "fuel", "lock":
            let n = jsRound(K * 0.006), locked = p.lock > 0
            if op == "fuel" {
                return g.bizAsk("Fuel", locked ? "Your price is locked in until next year." : "Nobody knows what it will cost. Everybody has a cousin who does.", [("Price now", "\(p.fuel)/100"), ("Your cousin says", p.drift > 8 ? "It's going up" : p.drift < -8 ? "It's coming down" : "It'll stay about the same")],
                    locked ? [back] : [("Lock in today's price · \(Fmt.money(n))", "pl_lock"), ("Take your chances", "cancel")], meters: [("Price", price(b))])
            }
            if locked { return g.bizNo("It's already locked in.") }
            if let r = buy(g, &b, n) { return r }
            b.flt.lock = max(12, p.fuel - 6); return g.bizDone("Locked in", "You pay today's price, minus a bit, until the year ends. Your cousin is upset.")
        case "time":
            return g.bizAsk("On-time record", "People forgive a lot, but not the last bus.", [("What helps", "Repairs, happy staff"), ("What hurts", "Breaking down"), ("At risk now", "\(p.v.filter { $0.wear >= 60 }.count) of \(p.v.count)")], [back], meters: [("On time", p.time)])
        default: return nil
        }
    }
    override func tip(_ g: Game, _ b: Business) -> String {
        let p = b.flt, L = lines(g, b)
        if let x = p.v.first(where: { $0.r == nil }) { return x.n + " is standing still. Send it somewhere." }
        if let x = p.v.first(where: { $0.wear >= 65 }) { return x.n + " is falling apart. Repair it before it does that in traffic." }
        if let l = L.first(where: { $0.want / $0.room < 0.6 }) { return "Too many on \(rname(g, l.r)). Move one somewhere else." }
        if !L.contains(where: { $0.r == p.hot }) { return rname(g, p.hot) + " is busy this year, and you're not there." }
        return p.drift > 8 && p.lock == 0 ? "Fuel is going up. Lock in the price." : "Buy another one. There are people waiting."
    }
    override func test(_ g: Game, _ b: inout Business, _ k: String) -> String {
        switch k {
        case "jet": for i in b.flt.v.indices { b.flt.v[i].wear = 0 }; return "Not a scratch."
        case "junk": for i in b.flt.v.indices { b.flt.v[i].wear = 99 }; return "Smoke everywhere."
        case "fuel": b.flt.fuel = 98; return "Fuel 98/100."
        case "more":
            for _ in 0..<5 { let t = g.pickS(types(g).keys); b.flt.v.append(FleetCar(id: g.uid6(), k: t, r: nil, wear: 5, n: name(g, b))); let i = b.flt.v.count - 1; b.flt.v[i].r = best(g, b, i) }
            return "\(b.flt.v.count) in all."
        default: return "That isn't available."
        }
    }
}
