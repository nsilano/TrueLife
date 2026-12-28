import Foundation

// Taxis, delivery vans, trucks and planes: what you own, where it goes, what fuel costs and what breaks. Mirrors WAY.fleet in web/src/work.js.

/// One vehicle. `k` is its type, `r` its route (nil is parked), `n` its name. `used` sells for less, `lease` costs every year.
public struct FleetCar: Codable, Equatable { public var id: String, k: String, r: String?, wear: Int, n: String, broke = false, used: Bool? = nil, lease: Bool? = nil }
/// A big client who wants the same trucks every week: how many, what they pay next to the open road, the on-time record they want.
public struct FleetDeal: Codable, Equatable { public var id: String, n: String, need: Int, rate: Double, min: Int, yrs: Int, late: Int = 0 }
public struct FleetRun: Codable, Equatable {
    /// `drift` is where fuel is heading, `lock` the price you locked in (0 is none), `nxf` what fuel will cost at the end of this year.
    public var fuel = 50, drift = 0, lock = 0, time = 58, hot = "", next = "", v: [FleetCar] = []
    public var riv: [FareRival]? = nil, fare: Int? = nil, nxf: Int? = nil
    /// Taxis: what drivers keep, how many want to drive, the shifts, riders gone to apps, and whose app you're on.
    public var split: Int? = nil, labor: Double? = nil, hours: String? = nil, apps: Int? = nil, join: String? = nil
    public var deals: [FleetDeal]? = nil, offers: [FleetDeal]? = nil, duty: String? = nil, promise: String? = nil, peak: String? = nil
}
extension Business {
    var flt: FleetRun { get { way?.fleet ?? FleetRun() } set { way?.fleet = newValue } }
}
/// Everything that drives one route shares the people waiting there.
struct FleetLine { var r: String, cars: [FleetCar], n: Double, room: Double, want: Double, rev: Double, fuel: Double; var full: Double { min(1, want / room) } }

final class BizFleet: BizWay {
    override var way: String { "fleet" }
    func types(_ g: Game) -> JSON { D(g)["types"] }
    func routes(_ g: Game) -> JSON { D(g)["routes"] }
    func rname(_ g: Game, _ r: String) -> String { routes(g)[r]["n"].string }
    func drivers(_ g: Game) -> Bool { D(g)["drivers"].bool }
    func clients(_ g: Game) -> Bool { !D(g)["clients"].isNull }
    func duty(_ g: Game) -> Bool { D(g)["duty"].bool }
    func speed(_ g: Game) -> Bool { D(g)["speed"].bool }
    func leasing(_ g: Game) -> Bool { D(g)["lease"].bool }
    func dutyOf(_ g: Game, _ b: Business) -> JSON { g.T("DUTY")[b.flt.duty ?? "legal"] }
    func promiseOf(_ g: Game, _ b: Business) -> JSON { g.T("PROMISE")[b.flt.promise ?? "std"] }
    func peakOf(_ g: Game, _ b: Business) -> JSON { g.T("PEAK")[b.flt.peak ?? "none"] }
    func shift(_ g: Game, _ b: Business) -> JSON { g.T("CAB_HOURS")[b.flt.hours ?? "day"] }
    func splits(_ g: Game) -> [JSON] { g.T("SPLIT").array }
    func leaseRate(_ g: Game) -> Double { g.T("LEASE").double }
    func cap(_ g: Game, _ b: Business) -> Double { duty(g) ? dutyOf(g, b)[1].double : speed(g) ? 1 / promiseOf(g, b)[2].double : 1 }
    /// How many of your cabs have somebody in them.
    func fill(_ g: Game, _ b: Business) -> Double {
        let top: Double = splits(g)[b.flt.split ?? 1][1].double + (b.flt.labor ?? 0)
        return min(1, top - (b.flt.hours == "night" ? 0.08 : 0))
    }
    func cabMoney(_ g: Game, _ b: Business) -> Double { (1 - splits(g)[b.flt.split ?? 1][0].double) / 0.5 * fill(g, b) / 0.75 }
    func offer(_ g: Game, _ b: Business) -> FleetDeal {
        let used = (b.flt.deals ?? []).map { $0.n } + (b.flt.offers ?? []).map { $0.n }, big = g.ri(1,4)
        let id = g.uid6(), n = fresh(g, D(g)["clients"].string.components(separatedBy: ","), used)
        let rate: Double = Double(jsRound(Double(105 + big * 7 + g.ri(-10,12)))) / 100, low = 35 + big * 8 + g.ri(-5,5)
        return FleetDeal(id: id, n: n, need: big, rate: rate, min: low, yrs: g.ri(2,4))
    }
    /// A vehicle bought used was half price, so it sells for less than half price however well it's been repaired.
    func sale(_ g: Game, _ b: Business, _ x: FleetCar) -> Int { jsRound(g.bizK(b) * types(g)[x.k]["cost"].double * (1 - Double(x.wear) / 130) * (x.used == true ? 0.45 : 0.7)) }
    /// What fuel will cost by the end of this year, decided now so a lock can be worth something or not.
    func fuelNext(_ g: Game, _ b: inout Business) -> Int {
        if let n = b.flt.nxf { return n }
        let n = clamp(jsRound(Double(b.flt.fuel + b.flt.drift + g.ri(-8,8)))); b.flt.nxf = n; return n
    }
    override func fix(_ g: Game, _ b: inout Business) {
        if drivers(g) && b.flt.split == nil { b.flt.split = 1; b.flt.labor = 0; b.flt.hours = "day"; b.flt.apps = g.ri(4,10); b.flt.join = "" }
        if clients(g) && b.flt.deals == nil {
            b.flt.deals = []; b.flt.offers = []
            for _ in 0..<3 { let o = offer(g, b); b.flt.offers?.append(o) }
        }
        if b.flt.riv == nil { b.flt.riv = newRivals(g); b.flt.fare = 100 }
    }
    override func prepare(_ g: Game, _ b: inout Business) { fix(g, &b); if b.flt.lock == 0 { _ = fuelNext(g, &b) } }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) {
        let R0 = routes(g).keys, T0 = types(g).keys
        b.flt = FleetRun(); fix(g, &b)
        b.flt.fuel = g.ri(35,60); b.flt.drift = g.ri(-15,18); b.flt.hot = g.pickS(R0); b.flt.next = g.pickS(R0)
        for r in R0.prefix(3) { let wear = g.ri(15,45); b.flt.v.append(FleetCar(id: g.uid6(), k: T0[0], r: r, wear: wear, n: name(g, b))) }
    }
    func name(_ g: Game, _ b: Business) -> String { fresh(g, W(g)["nick"].strings, b.flt.v.map { $0.n }) }
    func fail(_ g: Game, _ b: Business, _ x: FleetCar) -> Double { max(0.02, min(0.8, Double(x.wear - 20) / 125 - gearD(b, "shop") * 0.05 - Double(g.bizUp(b) - 55) / 500)) }
    func fuelPrice(_ g: Game, _ b: Business, _ luck: Bool = false) -> Int {
        if b.flt.lock > 0 { return b.flt.lock }
        if !luck { return b.flt.fuel }
        var b = b; return fuelNext(g, &b)
    }
    func lines(_ g: Game, _ b: Business, _ luck: Bool = false) -> [FleetLine] {
        var b = b; fix(g, &b)
        let p = b.flt, R0 = routes(g), T0 = types(g), f: Double = Double(p.fare ?? 100) / 100, pull: Double = pow(Double(p.fare ?? 100) / rivAvg(p.riv), -1.7)
        var keys: [String] = []
        for x in p.v { if let r = x.r, !R0[r].isNull, !keys.contains(r) { keys.append(r) } }
        var cabs = 1.0
        if drivers(g) {
            let join: Double = p.join == "their" ? 1.22 : p.join == "own" ? 1.05 : 1 - Double(p.apps ?? 0) / 220
            cabs = shift(g, b)[1].double * join
        }
        return keys.map { r in
            let R1 = R0[r]
            var want: Double = R1["want"].double * (p.hot == r ? 1.4 : 1) * (1 + Double(p.time - 58) / 220) * pull
            want *= (speed(g) ? promiseOf(g, b)[3].double : 1) * cabs
            want *= luck ? Double(g.ri(88,112)) / 100 : 1
            var room = 0.0, fuel = 0.0, cars: [FleetCar] = []
            for var x in p.v where x.r == r {
                let t = T0[x.k], broke = luck && g.ch(fail(g, b, x)), up: Double = broke ? 0.45 : 1
                let fit: Double = R1["soft"].bool ? 0.55 + t["soft"].double * 0.18 : 0.8 + t["room"].double * 0.13
                x.broke = broke; room += t["room"].double * up * fit * cap(g, b); fuel += t["fuel"].double * R1["far"].double * up; cars.append(x)
            }
            let n = min(room, want), extra: Double = speed(g) ? promiseOf(g, b)[1].double : 1
            return FleetLine(r: r, cars: cars, n: n, room: room, want: want, rev: n * R1["pay"].double * f * extra, fuel: fuel)
        }
    }
    override func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        var b = b; fix(g, &b)
        let p = b.flt, L = lines(g, b, luck), K = g.bizK(b), n = p.v.count
        let room: Double = L.reduce(0.0) { $0 + $1.room }, need: Double = clients(g) ? Double((p.deals ?? []).reduce(0) { $0 + $1.need }) : 0, done = min(need, room)
        var paid = 0.0
        if clients(g) && need > 0 { paid = (p.deals ?? []).reduce(0.0) { $0 + Double($1.need) * $1.rate } * (done / need) }
        let ride: Double = drivers(g) ? cabMoney(g, b) * shift(g, b)[2].double * (p.join == "their" ? 0.8 : 1) : 1
        let open: Double = L.reduce(0.0) { $0 + $1.rev } * (1 - (room > 0 ? done / room : 0))
        let t: Double = open * ride + paid, F: Double = L.reduce(0.0) { $0 + $1.fuel } * (drivers(g) ? fill(g, b) : 1)
        let pw: Double = pow((t + 0.05) / 2.4, 0.68) / ((t + 0.05) / 2.4), u: Double = pool(g, b, M) * 0.42 * pw * (D(g)["k"].doubleOpt ?? 1)
        let broke = L.flatMap { $0.cars }.filter { $0.broke }.map { $0.id }, rev = t * u
        let cost: Double = 0.35 + Double(fuelPrice(g, b, luck)) / 100 * 1.3
        let fuel: Double = F * u * 0.21 * cost * (1 - gearD(b, "plan") * 0.05)
        let leased: Double = p.v.reduce(0.0) { $0 + ($1.lease == true ? types(g)[$1.k]["cost"].double : 0) }
        let lease: Double = leased * leaseRate(g) * K, fine: Double = clients(g) && need > room ? (need - room) * 2.4 * u : 0
        let P: JSON? = speed(g) ? peakOf(g, b) : nil
        let wage: Double = rev * (duty(g) ? dutyOf(g, b)[2].double : P?[2].double ?? 0), all: Double = rev * (1 + (P?[1].double ?? 0))
        let full = L.reduce(0.0) { $0 + $1.want } > room
        var rows = [["Fuel", Fmt.money(jsRound(fuel))]]
        if wage > 0 { rows.append([duty(g) ? "Second drivers" : "Holiday pay", Fmt.money(jsRound(wage))]) }
        if let P, P[1].double > 0 { rows.append(["The holiday rush", "+" + Fmt.money(jsRound(all - rev))]) }
        if lease > 0 { rows.append(["Leases", Fmt.money(jsRound(lease))]) }
        if fine > 0 { rows.append(["Late delivery fines", Fmt.money(jsRound(fine))]) }
        if let x = L.top({ $0.rev }) { rows.append(["Best route", rname(g, x.r)]) }
        if luck && !broke.isEmpty { rows.append(["Broke down", "\(broke.count) of \(n)"]) }
        let parts: Double = wage + fuel + lease + fine
        let cogs: Double = parts + Double(n) * K * 0.006 + (luck ? Double(broke.count) * K * 0.008 : 0)
        return WaySum(rev: all, cogs: cogs, rows: rows, late: broke, n: [full ? 1 : 0, need > room ? 1 : 0])
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: inout WaySum, _ rows: inout [[String]]) -> Double {
        fix(g, &b)
        let R0 = routes(g), n = b.flt.v.count, was = b.flt.fuel, K = g.bizK(b), full = y.n.first == 1, short = y.n.count > 1 && y.n[1] == 1
        var p = b.flt
        for i in p.v.indices {
            let far = p.v[i].r.map { jsRound(9 + R0[$0]["far"].double * 7) } ?? 4
            p.v[i].wear = clamp(p.v[i].wear + far + g.ri(-3,5) + (y.late.contains(p.v[i].id) ? 6 : 0)); p.v[i].broke = false
        }
        let score: Double = 82 - Double(y.late.count) / Double(max(1, n)) * 110 + Double(g.bizMorale(b) - 50) * 0.35
        p.time = clamp(jsRound(Double(p.time) * 0.7 + 0.3 * score))
        p.fuel = fuelNext(g, &b); p.nxf = nil
        p.drift = g.ri(-20,20) + (p.fuel > 70 ? -9 : p.fuel < 30 ? 9 : 0); p.lock = 0
        if abs(p.fuel - was) >= 12 { rows.append(["Fuel is", p.fuel > was ? "more expensive" : "cheaper"]) }
        p.hot = p.next; p.next = g.pickS(R0.keys.filter { $0 != p.hot })
        rivMove(g, &p.riv, Double(p.fare ?? 100), &rows)
        if drivers(g) {
            let drift: Double = (p.labor ?? 0) * 0.5 + Double(g.ri(-14,12)) / 100
            p.labor = max(-0.2, min(0.15, Double(jsRound(drift * 100)) / 100))
            if (p.join ?? "").isEmpty { p.apps = min(70, (p.apps ?? 0) + g.ri(2,7)) }
            if p.hours == "night" { for i in p.v.indices { p.v[i].wear = clamp(p.v[i].wear + 4) } }
            if p.hours == "rush" { for i in p.v.indices { p.v[i].wear = clamp(p.v[i].wear - 2) } }
        }
        b.flt = p
        if duty(g) && g.ch(dutyOf(g, b)[3].double) {
            let cost = jsRound(K * 0.1); b.capital -= cost; g.bizBrand(&b, -10); b.flt.time = clamp(b.flt.time - 6)
            rows.append(["A driver fell asleep", "Accident: " + Fmt.money(cost) + ", brand −10"])
        }
        if speed(g) {
            let pr = b.flt.promise ?? "std", tired = peakOf(g, b)[3].int
            if pr != "std" && full { b.flt.time = clamp(b.flt.time - (pr == "same" ? 11 : 6)); g.bizBrand(&b, -3); rows.append(["Promised too much", "Parcels ran late"]) }
            if tired > 0 { b.flt.time = clamp(b.flt.time - tired); for i in b.flt.v.indices { b.flt.v[i].wear = clamp(b.flt.v[i].wear + 6) } }
        }
        if clients(g) {
            var deals = b.flt.deals ?? [], gone: [(FleetDeal, String)] = []
            for i in deals.indices {
                if short { deals[i].late += 1 }
                deals[i].yrs -= 1
                if deals[i].late >= 2 || b.flt.time < deals[i].min - 10 { gone.append((deals[i], "walked out")) } else if deals[i].yrs <= 0 { gone.append((deals[i], "contract ended")) }
            }
            if short { b.flt.time = clamp(b.flt.time - 9); rows.append(["Deliveries", "Ran late"]) }
            b.flt.deals = deals.filter { x in !gone.contains { $0.0.id == x.id } }
            for (x, why) in gone { rows.append([x.n, why]); if why == "walked out" { g.bizBrand(&b, -4) } }
            b.flt.offers = []
            for _ in 0..<3 { let o = offer(g, b); b.flt.offers?.append(o) }
        }
        let mine = Double(b.flt.fare ?? 100), avg = rivAvg(b.flt.riv), edge: Double = mine < avg * 0.9 ? 1 : mine > avg * 1.25 ? -1 : 0
        return Double(b.flt.time - 55) / 6 + edge
    }
    override func manage(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        fix(g, &b)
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
    override func assets(_ g: Game, _ b: Business) -> Int { jsRound(b.flt.v.reduce(0.0) { $0 + ($1.lease == true ? 0 : worth(g, $1)) } * g.bizK(b) * 0.5) }
    override func moreOpen(_ g: Game, _ b: Business) -> Double { 0.05 * Double(max(0, b.flt.v.count - 3)) }

    /// Each kind of fleet's own decisions, above the road.
    func extra(_ g: Game, _ b: Business) -> [Block] {
        let p = b.flt
        if speed(g) { return [.section("The promise"), row("promise", "Delivery Speed", promiseOf(g, b)[0].string, "clock", "clock"), row("peak", "The Holiday Rush", peakOf(g, b)[0].string, "box", "box")] }
        if drivers(g) {
            let full = p.v.count, on = fill(g, b)
            let apps = p.join == "their" ? "You're on theirs" : p.join == "own" ? "You have your own" : "They've taken " + pct(Double(p.apps ?? 0) / 100) + " of riders"
            return [.section("Drivers and riders"), row("split", "Drivers Keep", pct(splits(g)[p.split ?? 1][0].double) + " of each fare · \(jsRound(Double(full) * on)) of \(full) cabs have a driver", "people", "sport_yellow", bar: jsRound(on * 100)),
                    row("hours", "Busy Hours", shift(g, b)[0].string, "clock", "clock"), row("apps", "The Ride Apps", apps, "phone", "phone", bar: (p.join ?? "").isEmpty ? p.apps ?? 0 : 0)]
        }
        if !clients(g) { return [] }
        let deals = p.deals ?? [], need = deals.reduce(0) { $0 + $1.need }, room: Double = lines(g, b).reduce(0.0) { $0 + $1.room }
        var L: [Block] = [.section("Big clients")]
        if duty(g) { L.append(row("duty", "Driver Hours", dutyOf(g, b)[0].string, "clock", "clock")) }
        L += deals.map { x in row("deal|" + x.id, x.n, "Needs \(x.need) · \(x.yrs)" + (x.yrs > 1 ? " years" : " year") + " left" + (x.late > 0 ? " · one late year already" : ""), "briefcase", "briefcase") }
        let sub = need == 0 ? "Nobody signed yet" : Double(need) > room ? "You promised more than you can carry" : "You've promised \(need) of \(num(Double(jsRound(room * 10)) / 10)) you can carry"
        L.append(go("offers", "Find a Contract", sub, "briefcase", "briefcase"))
        return L
    }
    override func rows(_ g: Game, _ b: Business) -> [Block] {
        var b = b; fix(g, &b)
        let p = b.flt, D = D(g), park = p.v.filter { $0.r == nil }.count, worn = p.v.filter { $0.wear >= 40 }.count, cost = fuelPrice(g, b)
        let fuel = p.lock > 0 ? "Locked in" : p.fuel >= 70 ? "Painfully expensive" : p.fuel >= 45 ? "Normal" : "Cheap"
        let time = p.time >= 80 ? "People set their watches by you" : p.time >= 55 ? "Usually on time" : p.time >= 35 ? "\"Five more minutes\"" : "People walk instead"
        var L: [Block] = [.section(D["sec"].string), go("fleet", D["fleet"].string, "\(p.v.count) in all" + (park > 0 ? " · \(park) standing still" : ""), "car", D["art"].string),
            go("shop", "Buy " + D["one"].string, "New ones break down less", "coin", "vehicle_dealers"), go("routes", D["rname"].string, rname(g, p.hot) + " is busy this year", "map", "map_pin")]
        L += extra(g, b)
        let fare = Fmt.money(fareOf(g, Double(p.fare ?? 100))) + " · others about " + Fmt.money(fareOf(g, rivAvg(p.riv)))
        L += [.section("On the road"), row("fare", D["fname"].string, fare, "coin", "payday"), row("fuel", "Fuel", fuel + " · price", "bolt", "tl26_074", bar: cost), row("time", "On-Time Record", time, "clock", "clock", bar: p.time),
            row("fix", "Repair Everything Worn", "\(worn) could use it", "wrench", "vehicle_repair", off: worn == 0)]
        return L
    }
    override func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        var b = b; fix(g, &b)
        let p = b.flt, D = D(g), K = g.bizK(b), T0 = types(g)
        switch id {
        case "offers":
            let L: [Block] = (p.offers ?? []).map { x -> Block in
                let pays = x.rate >= 1.35 ? "very well" : x.rate >= 1.2 ? "well" : "fairly"
                return row("offer|" + x.id, x.n, "Needs \(x.need) · pays \(pays) · \(x.yrs) years", "briefcase", "briefcase")
            }
            return GamePage("Contracts", [.card(nil, [.quiet("A contract fills your vehicles even in a slow year. If you can't carry it, you pay fines, and after two late years they leave. One truck carries about 1.")])] + (L.isEmpty ? [.card(nil, [.text("No more offers this year.")])] : L))
        case "fleet":
            let L = p.v.map { x -> Block in
                let at: String = (x.lease == true ? "Leased · " : "") + (x.r.map { rname(g, $0) } ?? "Standing still") + " · wear"
                return row("car|" + x.id, x.n, at, "car", T0[x.k]["art"].string, t2: "(" + T0[x.k]["n"].string + ")", bar: x.wear)
            }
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
        fix(g, &b)
        let p = b.flt, K = g.bizK(b), D = D(g), i = p.v.firstIndex { $0.id == a }, fix = jsRound(K * 0.0085), R0 = routes(g), T1 = types(g)[a], keys = R0.keys
        let opts = R0.pairs.map { k, r in r["n"].string + (p.hot == k ? " · busy" : "") + (r["soft"].bool ? " · wants comfort" : "") }, mended = max(4, 12 - gear(b, "shop") * 3)
        switch op {
        case "fare":
            let L = lines(g, b), room: Double = L.reduce(0.0) { $0 + $1.room }, used: Double = L.reduce(0.0) { $0 + $1.n }, fname = D["fname"].string
            return g.bizAsk(fname, "Cheaper fills seats. Dearer earns more on each one, if anybody still buys.",
                (p.riv ?? []).map { ($0.n, Fmt.money(fareOf(g, Double($0.k)))) } + [("How full you are", room > 0 ? pct(used / room) : "Nothing on the road")],
                [("Charge that", "pl_fareDo"), no], range: (fname, fareOf(g, 60), fareOf(g, 170), fareOf(g, Double(p.fare ?? 100))), warn: "Undercut them by much and they cut too.")
        case "fareDo":
            let was = p.fare ?? 100, set = v.first.map { jsRound(Double($0) / Double(g.bizPx(D["fare"].int)) * 100) } ?? was, n = max(60, min(170, set))
            if fareOf(g, Double(n)) == fareOf(g, Double(was)) { return g.bizNo("The price stays.") }
            b.flt.fare = n; let avg = rivAvg(p.riv)
            return g.bizDone(Fmt.money(fareOf(g, Double(n))), Double(n) > avg * 1.05 ? "Dearer than the others. You'd better be on time." : Double(n) < avg * 0.95 ? "Cheaper than the others. They've noticed." : "About what everybody charges.")
        case "split" where drivers(g):
            let full = p.v.count, labor = p.labor ?? 0, S = splits(g)
            return g.bizAsk("What drivers keep", labor < -0.07 ? "Drivers are hard to find this year." : labor > 0.04 ? "Plenty of people want to drive this year." : "Drivers come and go about as usual.",
                [("Now", pct(S[p.split ?? 1][0].double) + " of each fare"), ("Cabs with a driver", "\(jsRound(Double(full) * fill(g, b))) of \(full)")], [("Set it", "pl_splitDo"), no],
                forms: [FormPick("Drivers keep", S.map { x in pct(x[0].double) + " · about \(jsRound(Double(full) * min(1, x[1].double + labor))) of \(full) driving" }, val: p.split ?? 1)], art: art("sport_yellow"))
        case "splitDo" where drivers(g):
            let n = max(0, min(3, v.first ?? p.split ?? 1)); if n == p.split { return g.bizNo("Nothing changed.") }
            b.flt.split = n; return g.bizDone(pct(splits(g)[n][0].double) + " to the driver", "\(jsRound(Double(p.v.count) * fill(g, b))) of \(p.v.count) cabs have somebody in them.")
        case "hours" where drivers(g):
            let H = g.T("CAB_HOURS"), keys = H.keys
            return g.bizAsk("Busy hours", "When should your cabs be out? " + shift(g, b)[4].string, keys.map { (H[$0][0].string, H[$0][4].string) }, [("Change shifts", "pl_hoursDo"), no],
                forms: [FormPick("Shifts", keys.map { H[$0][0].string }, val: keys.firstIndex(of: p.hours ?? "day") ?? 0)])
        case "hoursDo" where drivers(g):
            let H = g.T("CAB_HOURS"), keys = H.keys, n = v.first.flatMap { keys[safeIdx: $0] } ?? p.hours ?? "day"
            if n == p.hours { return g.bizNo("Nothing changed.") }
            b.flt.hours = n; return g.bizDone(H[n][0].string, H[n][4].string)
        case "apps" where drivers(g):
            let own = jsRound(K * 0.09), join = p.join ?? ""
            let text = join == "their" ? "You take rides from Zoomo's app. They keep a fifth of every fare." : join == "own" ? "People book your cabs on your own app. It costs you nothing but pride." : "Riders are moving to apps. Join one and it takes a fifth of every fare, or build your own."
            let buttons: [(String, String)] = join == "own" ? [back] : join == "their" ? [("Leave their app", "pl_appDo|"), ("Build your own", "pl_appDo|own"), no] : [("Join theirs", "pl_appDo|their"), ("Build your own", "pl_appDo|own"), no]
            return g.bizAsk("The ride apps", text, [("Riders gone to apps", join.isEmpty ? pct(Double(p.apps ?? 0) / 100) : "None of yours"), ("Your own app", Fmt.money(own)), bank(b)], buttons)
        case "appDo" where drivers(g):
            if p.join == "own" { return g.bizNo("You already have your own.") }
            if a == "own" { if let r = pay(g, &b, jsRound(K * 0.09)) { return r }; b.flt.join = "own"; return g.bizDone("Your own app", "It only crashed twice on opening day.") }
            let join = a == "their" ? "their" : ""; b.flt.join = join
            return g.bizDone(join.isEmpty ? "Off their app" : "On their app", join.isEmpty ? "Every fare is yours again, if anybody calls." : "Your phones buzz all night. A fifth of it is theirs.")
        case "duty" where duty(g), "promise" where speed(g), "peak" where speed(g):
            let table = g.T(op == "duty" ? "DUTY" : op == "promise" ? "PROMISE" : "PEAK"), keys = table.keys
            let val = keys.firstIndex(of: op == "duty" ? p.duty ?? "legal" : op == "promise" ? p.promise ?? "std" : p.peak ?? "none") ?? 0
            let names = keys.map { table[$0][0].string }
            if op == "duty" { return g.bizAsk("Driver hours", "A truck only earns while it moves. A driver only drives so long.", keys.map { (table[$0][0].string, table[$0][4].string) }, [("Do that", "pl_dutyDo"), no], forms: [FormPick("Hours", names, val: val)], art: art("clock")) }
            if op == "promise" { return g.bizAsk("Delivery speed", "What you promise on the box. Keep it, or pay for it.", keys.map { (table[$0][0].string + " · pays " + pct(table[$0][1].double), table[$0][4].string) }, [("Promise that", "pl_promiseDo"), no], forms: [FormPick("Speed", names, val: val)], art: art("clock")) }
            return g.bizAsk("The holiday rush", "Every December the whole country orders something at once.", [("Turn them away", "No extra money, no trouble"), ("Holiday drivers", "14% more takings, 5% goes on their pay"), ("Doubles", "10% more takings, late parcels and worn vans")],
                            [("Plan on that", "pl_peakDo"), no], forms: [FormPick("Plan", names, val: val)], art: art("box"))
        case "dutyDo" where duty(g), "promiseDo" where speed(g), "peakDo" where speed(g):
            let table = g.T(op == "dutyDo" ? "DUTY" : op == "promiseDo" ? "PROMISE" : "PEAK"), now = op == "dutyDo" ? p.duty ?? "legal" : op == "promiseDo" ? p.promise ?? "std" : p.peak ?? "none"
            guard let n = v.first.flatMap({ table.keys[safeIdx: $0] }), n != now else { return g.bizNo("Nothing changes.") }
            if op == "dutyDo" { b.flt.duty = n; return g.bizDone(table[n][0].string, table[n][4].string) }
            if op == "promiseDo" { b.flt.promise = n; return g.bizDone(table[n][0].string, table[n][4].string) }
            b.flt.peak = n; return g.bizDone(table[n][0].string, n == "temps" ? "A lot of people in antlers start Monday." : n == "cope" ? "Nobody is going home for the holidays." : "A calm December, and a smaller one.")
        case "offer" where clients(g):
            guard let o = (p.offers ?? []).first(where: { $0.id == a }) else { return g.bizNo("That offer is gone.") }
            let room: Double = lines(g, b).reduce(0.0) { $0 + $1.room }, need = (p.deals ?? []).reduce(0) { $0 + $1.need }
            return g.bizAsk(o.n, "They want the same trucks, every week, on time.",
                [("Needs", "\(o.need) of your \(num(Double(jsRound(room * 10)) / 10))"), ("Already promised", "\(need)"), ("Pays", pct(o.rate) + " of the open road"), ("For", "\(o.yrs) years"), ("Wants an on-time record of", "\(o.min)")],
                [("Sign it", "pl_sign|" + o.id), no], meters: [("Your on-time record", p.time)], warn: Double(need + o.need) > room ? "You can't carry this today. Late deliveries cost fines." : "")
        case "sign" where clients(g):
            guard let o = (p.offers ?? []).first(where: { $0.id == a }) else { return g.bizNo("That offer is gone.") }
            if (p.deals ?? []).count >= 4 { return g.bizNo("Four big clients is all your office can handle.") }
            if p.time < o.min { return g.bizNo(o.n + " looked at your on-time record and went elsewhere.") }
            b.flt.offers = (p.offers ?? []).filter { $0.id != a }; b.flt.deals = (p.deals ?? []) + [o]
            return g.bizDone("Signed", "\(o.n) is yours for \(o.yrs) years. Don't be late.")
        case "deal" where clients(g):
            guard let o = (p.deals ?? []).first(where: { $0.id == a }) else { return g.bizNo("That contract is over.") }
            return g.bizAsk(o.n, o.late > 0 ? "They were late once, and they keep mentioning it." : "So far, so polite.",
                [("Needs", "\(o.need)"), ("Pays", pct(o.rate) + " of the open road"), ("Years left", "\(o.yrs)"), ("Leaves if", "Late twice, or on-time record under \(o.min - 10)")], [("Break the contract", "pl_drop|" + o.id), back])
        case "drop" where clients(g):
            guard let o = (p.deals ?? []).first(where: { $0.id == a }) else { return g.bizNo("That contract is over.") }
            b.flt.deals = (p.deals ?? []).filter { $0.id != a }; g.bizBrand(&b, -5); return g.bizDone("Broken", o.n + " will tell everyone at lunch. Brand −5.")
        case "lease" where leasing(g) && !T1.isNull:
            if p.v.count >= 20 { return g.bizNo("There's nowhere left to park.") }
            let y = FleetCar(id: g.uid6(), k: a, r: v.first.flatMap { keys[safeIdx: $0] } ?? p.hot, wear: 8, n: name(g, b), lease: true); b.flt.v.append(y)
            return g.bizDone("Leased", "\(y.n) costs \(Fmt.money(jsRound(K * T1["cost"].double * leaseRate(g)))) a year until you hand it back.")
        case "car", "send", "mend", "sell":
            guard let i else { return g.bizNo("It's gone.") }
            let x = p.v[i], n = sale(g, b, x), leased = x.lease == true
            if op == "car" {
                let t = types(g)[x.k]
                let money = leased ? ("Lease", Fmt.money(jsRound(K * t["cost"].double * leaseRate(g))) + " a year") : ("Worth about", Fmt.money(n))
                return g.bizAsk(x.n, t["about"].string, [("Route", x.r.map { rname(g, $0) } ?? "None"), ("Chance it breaks down", pct(fail(g, b, x)) + " this year"), money],
                    [("Send it there", "pl_send|" + a), ("Repair it · \(Fmt.money(fix))", "pl_mend|" + a), (leased ? "Hand it back" : "Sell it", "pl_sell|" + a), back], meters: [("Wear", x.wear)],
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
            if leased { b.flt.v.remove(at: i); return g.bizDone("Handed back", x.n + " went home. No more payments.") }
            b.flt.v.remove(at: i); b.capital += n; return g.bizDone("Sold", "\(x.n) went for \(Fmt.money(n)). It looked back once.")
        case "fix", "fixDo":
            let n = p.v.filter { $0.wear >= 40 }.count
            if op == "fix" { return n == 0 ? g.bizNo("Everything runs fine.") : g.bizAsk("Repair everything worn", "The mechanic is already rubbing their hands.", [("Worn", "\(n) of \(p.v.count)"), ("Cost", Fmt.money(fix * n)), bank(b)], [("Do it", "pl_fixDo"), no]) }
            if let r = buy(g, &b, fix * n) { return r }
            for i in b.flt.v.indices where b.flt.v[i].wear >= 40 { b.flt.v[i].wear = mended }
            return g.bizDone("Everything runs", "The mechanic went on vacation. A nice one.")
        case "buy" where !T1.isNull:
            let n = jsRound(K * T1["cost"].double), old = jsRound(Double(n) * 0.5), room = T1["room"].double; if p.v.count >= 20 { return g.bizNo("There's nowhere left to park.") }
            var rows: [(String, String)] = [("New", Fmt.money(n)), ("Used", Fmt.money(old) + ", wear around 55"), ("Holds", room >= 1.8 ? "A lot" : room >= 1.2 ? "Quite a bit" : "Not much"), ("Comfort", ["None", "Some", "Good", "Lovely"][T1["soft"].int])]
            var buttons: [(String, String)] = [("Buy it new", "pl_buyDo|" + a), ("Buy it used", "pl_buyOld|" + a)]
            if leasing(g) { rows.append(("Or lease", Fmt.money(jsRound(K * T1["cost"].double * leaseRate(g))) + " a year")); buttons.append(("Lease it", "pl_lease|" + a)) }
            rows.append(bank(b)); buttons.append(no)
            return g.bizAsk(T1["n"].string, T1["about"].string, rows, buttons, forms: [FormPick("Send it to", opts, val: keys.firstIndex(of: p.hot) ?? 0)], art: art(T1["art"].string))
        case "buyDo" where !T1.isNull, "buyOld" where !T1.isNull:
            let old = op == "buyOld"; if p.v.count >= 20 { return g.bizNo("There's nowhere left to park.") }
            if let r = pay(g, &b, jsRound(K * T1["cost"].double * (old ? 0.5 : 1))) { return r }
            let r = v.first.flatMap { keys[safeIdx: $0] } ?? p.hot, wear = old ? g.ri(45,65) : 3, y = FleetCar(id: g.uid6(), k: a, r: r, wear: wear, n: name(g, b), used: old ? true : nil); b.flt.v.append(y)
            return g.bizDone("Meet \(y.n)", (old ? "It came with a smell and a story." : "It smells new. That lasts nine days.") + " It starts on \(rname(g, r)).")
        case "route" where !R0[a].isNull:
            let r = R0[a], l = lines(g, b).first { $0.r == a }, want = r["want"].double, pay = r["pay"].double, far = r["far"].double
            return g.bizAsk(r["n"].string, r["about"].string, [("People waiting", want >= 1.6 ? "A lot" : want >= 1 ? "Enough" : "A few"), ("Pays", pay >= 1.4 ? "Very well" : pay >= 1 ? "Fine" : "Badly"), ("Distance", far >= 1.6 ? "Long, thirsty" : far >= 0.9 ? "Medium" : "Short"),
                ("Wants", r["soft"].bool ? "Comfort" : "Room"), ("You have", l.map { $0.cars.prefix(3).map { $0.n }.joined(separator: ", ") } ?? "Nobody there")], [back], meters: l.map { [("How full they are", jsRound($0.full * 100))] } ?? [])
        case "fuel", "lock":
            let n = jsRound(K * 0.006), locked = p.lock > 0
            if op == "fuel" {
                return g.bizAsk("Fuel", locked ? "Your price is locked in until next year." : "Nobody knows what it will cost. Everybody has a cousin who does.", [("Price now", "\(p.fuel)/100"), ("Your cousin says", p.drift > 8 ? "It's going up" : p.drift < -8 ? "It's coming down" : "It'll stay about the same")],
                    locked ? [back] : [("Lock in today's price · \(Fmt.money(n))", "pl_lock"), ("Take your chances", "cancel")], meters: [("Price", fuelPrice(g, b))])
            }
            if locked { return g.bizNo("It's already locked in.") }
            if let r = buy(g, &b, n) { return r }
            b.flt.lock = max(12, p.fuel - 6); return g.bizDone("Locked in", "This year's fuel costs today's price minus a bit, wherever it goes. Your cousin is upset.")
        case "time":
            return g.bizAsk("On-time record", "People forgive a lot, but not the last bus.", [("What helps", "Repairs, happy staff"), ("What hurts", "Breaking down"), ("At risk now", "\(p.v.filter { $0.wear >= 60 }.count) of \(p.v.count)")], [back], meters: [("On time", p.time)])
        default: return nil
        }
    }
    override func tip(_ g: Game, _ b: Business) -> String {
        var b = b; fix(g, &b)
        let p = b.flt, L = lines(g, b)
        if let x = p.v.first(where: { $0.r == nil }) { return x.n + " is standing still. Send it somewhere." }
        if let x = p.v.first(where: { $0.wear >= 65 }) { return x.n + " is falling apart. Repair it before it does that in traffic." }
        if let l = L.first(where: { $0.want / $0.room < 0.6 }) { return "Too many on \(rname(g, l.r)). Move one somewhere else." }
        if !L.contains(where: { $0.r == p.hot }) { return rname(g, p.hot) + " is busy this year, and you're not there." }
        return p.drift > 8 && p.lock == 0 ? "Fuel is going up. Lock in the price." : "Buy another one. There are people waiting."
    }
    override func test(_ g: Game, _ b: inout Business, _ k: String) -> String {
        fix(g, &b)
        switch k {
        case "war": for i in (b.flt.riv ?? []).indices { b.flt.riv?[i].k = 65 }; return "Price war."
        case "drivers": if !drivers(g) { return "Only taxis hire drivers this way." }; b.flt.labor = -0.2; return "Nobody wants to drive."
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
