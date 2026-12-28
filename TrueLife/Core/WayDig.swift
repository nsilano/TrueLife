import Foundation

// Mines and wells: land nobody has looked under, a price that jumps, a pile to sit on and neighbors with tractors. Mirrors WAY.dig in web/src/work.js.

/// A place you dig. `size` is how rich it is, `left` how much is left, `pace` how fast (0 to 2).
public struct DigSite: Codable, Equatable { public var id: String, n: String, size: Double, left: Int, pace = 1
    /// The metal a mine digs there, and how far down it goes.
    public var ore: String? = nil, deep: Int? = nil }
/// Land for sale. `t` is what's really down there, `look` how good it looks from the road, `ask` the price.
public struct DigLot: Codable, Equatable { public var id: String, n: String, t: Double, look: Int, ask: Double, known = false }
public struct DigRun: Codable, Equatable {
    public var sites: [DigSite] = [], lots: [DigLot] = [], price = 1.0, nx = 1.0, keep = 0, pile = 0.0, folk = 55, used: [String] = []
    /// Places that just ran dry, and the one a prompt is about.
    public var dead: [String]? = nil, spot: String? = nil
    /// A price fixed for this year, each metal's own price, the output club and the roof.
    public var lock: Double? = nil, orep: [String: Double]? = nil, club: Bool? = nil, ban: Int? = nil, safety: Int? = nil
}
extension Business {
    var dig: DigRun { get { way?.dig ?? DigRun() } set { way?.dig = newValue } }
}

final class BizDig: BizWay {
    override var way: String { "dig" }
    func paces(_ g: Game) -> [JSON] { W(g)["pace"].array }
    func holds(_ g: Game) -> [JSON] { W(g)["hold"].array }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) {
        var p = DigRun(); let L = [lot(g, &p), lot(g, &p)]
        p.sites = L.enumerated().map { i, s in DigSite(id: s.id, n: s.n, size: i == 1 ? 0.62 : 0.5, left: i == 1 ? 95 : 80) }
        p.nx = walk(g, 1); p.lots = deal(g, &p); b.dig = p; fix(g, &b)
    }
    func mines(_ g: Game) -> Bool { D(g)["ores"].int != 0 }
    func clubbed(_ g: Game) -> Bool { D(g)["club"].int != 0 }
    override func fix(_ g: Game, _ b: inout Business) {
        guard b.way?.dig != nil, mines(g) else { return }
        if b.dig.orep == nil { b.dig.orep = ["copper": 1, "gold": 1, "lithium": 1] }
        for i in b.dig.sites.indices where b.dig.sites[i].ore == nil { b.dig.sites[i].ore = "copper" }
    }
    func oreOf(_ b: Business, _ x: DigSite) -> Double { b.dig.orep?[x.ore ?? "copper"] ?? 1 }
    func oreAvg(_ g: Game, _ b: Business) -> Double {
        let L = b.dig.sites; if !mines(g) || L.isEmpty { return 1 }
        let size = L.reduce(0.0) { $0 + $1.size }
        return L.reduce(0.0) { $0 + oreOf(b, $1) * $1.size } / (size == 0 ? 1 : size)
    }
    func safety(_ g: Game, _ n: Int) -> JSON { g.T("SAFETY").array[n] }
    func caveOdds(_ g: Game, _ b: Business, _ deep: Int) -> Double { (0.02 + Double(deep - 1) * 0.09) * safety(g, b.dig.safety ?? 1)[1].double }
    func lot(_ g: Game, _ p: inout DigRun) -> DigLot {
        let n = fresh(g, D(g)["places"].strings, p.used + p.sites.map { $0.n } + p.lots.map { $0.n }); p.used = Array((p.used + [n]).suffix(10))
        let r = g.rnd(), t: Double = r < 0.22 ? 0 : Double(r < 0.62 ? g.ri(35,65) : r < 0.9 ? g.ri(70,110) : g.ri(135,210)) / 100
        let look = clamp(jsRound(t * 42 + Double(g.ri(-26,26)))), ask: Double = 0.05 + t * 0.045 + Double(g.ri(-12,22)) / 1000
        return DigLot(id: g.uid6(), n: n, t: t, look: look, ask: Double(jsRound(ask * 1000)) / 1000)
    }
    func deal(_ g: Game, _ p: inout DigRun) -> [DigLot] { (0..<4).map { _ in lot(g, &p) } }
    /// Next year's price: it drifts back to normal, with a kick.
    func walk(_ g: Game, _ x: Double) -> Double { let a = g.rnd(), k: Double = (a + g.rnd() - 1) * 0.62; return r2(max(0.5, min(1.9, 1 + (x - 1) * 0.45 + k))) }
    func word(_ x: Double) -> String { x >= 1.45 ? "through the roof" : x >= 1.15 ? "high" : x >= 0.88 ? "normal" : x >= 0.68 ? "low" : "on the floor" }
    override func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        let p = b.dig, P = paces(g), out: Double = p.sites.reduce(0.0) { $0 + $1.size * P[$1.pace][1].double * min(1, Double($1.left) / 22 + 0.25) }
        let crew: Double = 1 + gearD(b, "rig") * 0.05 + (g.cineCrew(b, D(g)["maker"].string) - 55) / 500, u: Double = pow(out / 1.1 + 0.02, 0.62) * crew * (luck ? Double(g.ri(92,108)) / 100 : 1)
        let k = holds(g)[p.keep][1].double, pool = pool(g, b, M), upkeep: Double = 0.006 * Double(p.sites.count) + (mines(g) ? safety(g, p.safety ?? 1)[2].double : 0)
        let cost: Double = pool * u * (0.3 - gearD(b, "rig") * 0.015) + g.bizK(b) * upkeep, now = luck ? p.nx : p.price
        let at: Double = p.lock ?? now, club: Double = p.club == true ? g.T("CLUB").double : 1
        let rev: Double = pool * 1.08 * u * (1 - k) * at * oreAvg(g, b) * club
        return WaySum(rev: rev, cogs: cost, rows: [["Price", p.lock != nil ? "Locked in" : g.capFirst(word(now))]], u: u)
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: inout WaySum, _ rows: inout [[String]]) -> Double {
        let P = paces(g), k = holds(g)[b.dig.keep][1].double
        if clubbed(g) {
            if let n = b.dig.ban, n > 0 { b.dig.ban = n - 1 }
            if b.dig.club == true && b.dig.sites.contains(where: { $0.pace == 2 }) && g.ch(0.3) {
                let n = jsRound(y.rev * 0.3); b.capital -= n; b.dig.club = nil; b.dig.ban = 3
                rows.append(["The output club", "Caught you over your quota: \(Fmt.money(n)) and you're out"])
            }
        }
        if mines(g) {
            for i in b.dig.sites.indices where g.ch(caveOdds(g, b, b.dig.sites[i].deep ?? 1)) {
                let n = jsRound(g.bizK(b) * 0.1); b.capital -= n; b.dig.sites[i].left = clamp(b.dig.sites[i].left - 20); b.dig.folk = clamp(b.dig.folk - 14); g.bizBrand(&b, -10)
                rows.append(["Cave-in at " + b.dig.sites[i].n, Fmt.money(n) + ", locals and brand down"])
            }
        }
        var p = b.dig, folk = 0.0
        if k > 0 { p.pile = min(room(b), r2(p.pile + y.u * k)); b.dig = p; rows.append(["In storage", held(b)]) }
        for i in p.sites.indices {
            p.sites[i].left = clamp(jsRound(Double(p.sites[i].left) - P[p.sites[i].pace][2].double * 13)); folk += P[p.sites[i].pace][3].double
            if g.ch(0.09) && p.sites[i].left > 0 { p.sites[i].left = clamp(p.sites[i].left + g.ri(18,35)); rows.append([p.sites[i].n, "There's more than you thought"]) }
        }
        let mood: Double = folk / Double(max(1, p.sites.count)) + Double(55 - p.folk) * 0.07 + gearD(b, "safe") * 1.2 - 1
        p.folk = clamp(jsRound(Double(p.folk) + mood)); let dry = p.sites.filter { $0.left <= 0 }.map { $0.n }; if !dry.isEmpty { p.dead = (p.dead ?? []) + dry }
        p.sites.removeAll { $0.left <= 0 }; p.price = p.nx; p.nx = walk(g, p.price); p.lock = nil
        if mines(g) {
            for (metal, x) in g.T("ORE").pairs {
                let a = g.rnd(), kick: Double = (a + g.rnd() - 1) * x[1].double, was = p.orep?[metal] ?? 1
                if p.orep == nil { p.orep = [:] }
                p.orep?[metal] = r2(max(0.5, min(2, 1 + (was - 1) * 0.5 + kick)))
            }
        }
        p.lots = deal(g, &p); b.dig = p; return Double(p.folk - 52) / 9
    }
    func room(_ b: Business) -> Double { Double(jsRound((1 + gearD(b, "store") * 0.9) * 10)) / 10 }
    func held(_ b: Business) -> String { pct(b.dig.pile / room(b)) + " full" }
    func worth(_ g: Game, _ b: Business) -> Int { jsRound(b.dig.pile * pool(g, b, g.bizMarket()) * 1.02 * b.dig.price) }
    override func manage(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        let K = g.bizK(b), p = b.dig; if p.pile > 0 && p.price >= 1.15 { let n = worth(g, b); b.capital += n; b.dig.pile = 0; rows.append(["Sold from storage", Fmt.money(n)]) }
        if p.sites.count < 2 || (p.sites.count < 4 && p.sites.allSatisfy { $0.left < 30 }), let x = p.lots.filter({ $0.look >= 24 }).top({ Double($0.look) / $0.ask }) ?? p.lots.first, Double(b.capital) > K * x.ask * 1.3 {
            b.capital -= jsRound(K * (x.ask + 0.012)); b.dig.lots.removeAll { $0.id == x.id }
            if x.t > 0.1 { b.dig.sites.append(DigSite(id: x.id, n: x.n, size: x.t, left: g.ri(80,100))) } else { rows.append([x.n, "Nothing down there"]) }
        }
        if b.run == true || g.c.prison != nil, let n = b.dig.dead?.count, n > 0 { b.capital -= jsRound(K * 0.02 * Double(n)); b.dig.dead = nil }
    }
    override func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [("The locals", b.way?.dig?.folk)] }
    override func nudge(_ b: inout Business, _ n: Int) { b.dig.folk = clamp(b.dig.folk + n) }
    override func moreWords(_ g: Game, _ b: Business) -> [String: String] { ["site": b.dig.spot ?? b.dig.sites.first?.n ?? "the old one"] }
    override func assets(_ g: Game, _ b: Business) -> Int { jsRound((b.dig.sites.reduce(0.0) { $0 + $1.size * Double($1.left) / 100 } * 0.06 + b.dig.pile * 0.08) * g.bizK(b)) }
    override func also(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) {
        if !b.dig.sites.isEmpty { if e["more"].bool { b.dig.sites[0].left = clamp(b.dig.sites[0].left + 35) }; if e["gone"].bool { b.dig.sites[0].left = clamp(b.dig.sites[0].left - 30) } }
        if e["price"].bool { b.dig.price = min(1.9, r2(b.dig.price + 0.35)) }; if e["crash"].bool { b.dig.price = max(0.5, r2(b.dig.price - 0.3)) }
    }
    override func first(_ g: Game) -> Bool {
        guard let p = g.c.biz?.dig else { return false }
        if let n = p.dead?.first { g.c.biz?.dig.dead?.removeFirst(); g.c.biz?.dig.spot = n; let ok = show(g, 0); g.c.biz?.dig.spot = nil; return ok }
        return p.folk < 22 && g.ch(0.6) && show(g, 1)
    }
    /// How well you read the market depends on your know-how.
    func guess(_ g: Game, _ b: Business) -> String {
        let p = b.dig, d = p.nx - p.price
        return g.bizBrain(b) >= 45 ? (d > 0.12 ? "higher" : d < -0.12 ? "lower" : "about the same") : p.nx > 1.2 ? "high, maybe" : p.nx < 0.8 ? "low, maybe" : "who knows"
    }
    func rich(_ t: Double) -> String { t < 0.1 ? "nothing at all" : t < 0.5 ? "a little" : t < 0.75 ? "decent" : t < 1.2 ? "rich" : "very, very rich" }

    override func rows(_ g: Game, _ b: Business) -> [Block] {
        let p = b.dig, D = D(g), many = p.sites.count >= 6, folk = p.folk >= 75 ? "They wave" : p.folk >= 50 ? "They nod" : p.folk >= 30 ? "They've made signs" : "They've made a wall"
        var L: [Block] = [.section("The price")]
        if clubbed(g) {
            let locked: String = p.lock.map { "Locked at " + pct($0) + " of normal" } ?? "A buyer will fix today's price"
            var say = "Countries and companies holding the price up"
            if p.club == true { say = "You're in: better price, a pumping limit" } else if let n = p.ban, n > 0 { say = "Thrown out for \(n) more year" + s(n) }
            L.append(row("lock", "Sell This Year's Early", locked, "coin", "contract")); L.append(row("club", "The Output Club", say, "people", "contract"))
        } else {
            let n = p.safety ?? 1, down = p.sites.contains { ($0.deep ?? 1) > 1 }
            L.append(row("safety", "Safety", safety(g, n)[0].string + " · " + (down ? "you're digging deep" : "shallow digging"), "wrench", "microscope", bar: [20, 60, 100][n]))
        }
        L.append(row("price", D["what"].string, g.capFirst(word(p.price)) + " · by year end, people think: " + guess(g, b), "chart", D["art"].string, bar: jsRound((p.price - 0.4) * 66)))
        if !(clubbed(g) && p.keep == 0 && !(p.pile > 0)) {
            L.append(row("keep", "What to Do With It", holds(g)[p.keep][0].string, "box", "contract"))
            L.append(row("pile", "In Storage", p.pile > 0 ? held(b) + " · worth " + Fmt.money(worth(g, b)) : "Empty", "box", D["store"].string, bar: jsRound(p.pile / room(b) * 100), off: !(p.pile > 0)))
        }
        L.append(.section(D["sec"].string))
        if mines(g) {
            for x in p.sites { let metal = x.ore ?? "copper", at: String = pct(p.orep?[metal] ?? 1); L.append(row("ore|" + x.id, "Metal at " + x.n, g.T("ORE")[metal][0].string + " · price " + at, "spark", "tl26_074")) }
        }
        for x in p.sites { L.append(row("site|" + x.id, x.n, paces(g)[x.pace][0].string + " · " + (x.size >= 1.2 ? "very rich" : x.size >= 0.75 ? "rich" : x.size >= 0.5 ? "decent" : "poor") + " · what's left", "hammer", D["hole"].string, bar: x.left)) }
        if p.sites.isEmpty { L.append(.card(nil, [.quiet("You have nowhere to dig. Your people are playing cards.")])) }
        return L + [go("land", "Find New Land…", many ? "You have enough holes for now" : "\(p.lots.count) pieces of land for sale", "map", "map_pin", off: many), row("folk", "The Locals", folk, "people", "followers", bar: p.folk)]
    }
    override func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        guard id == "land" else { return nil }
        return GamePage("Find New Land", [.card(nil, [.quiet("The bar is how good it looks from the road. A survey tells you what's really down there. Skip it, and you may have bought a very nice view.")])] + b.dig.lots.map { x in
            row("offer|" + x.id, x.n, Fmt.money(share(g, b, x.ask)) + " · " + (x.known ? rich(x.t) : "not surveyed"), "map", x.known ? D(g)["art"].string : "map_pin", bar: x.known ? min(100, jsRound(x.t * 50)) : x.look) })
    }
    override func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? {
        let p = b.dig, D = D(g), K = g.bizK(b), P = paces(g), H = holds(g), i = p.sites.firstIndex { $0.id == a }, j = p.lots.firstIndex { $0.id == a }
        let ORE = g.T("ORE"), deepOf = { (x: DigSite) -> Int in x.deep ?? 1 }
        switch op {
        case "club" where clubbed(g):
            if let n = p.ban, n > 0 { return g.bizNo("They won't have you back for \(n) more year\(s(n)).") }
            let facts: [(String, String)] = [("Price for members", pct(g.T("CLUB").double)), ("The limit", "No Day and night"), ("If you cheat", "3 in 10 a year: a big fine, out for 3 years")]
            return g.bizAsk("The output club", "Members pump no faster than Normal, and everybody gets a better price.", facts, [(p.club == true ? "Leave the club" : "Join", "pl_clubDo"), back], art: art("contract"))
        case "clubDo" where clubbed(g):
            if let n = p.ban, n > 0 { return g.bizNo("Not yet.") }
            let join = p.club != true; b.dig.club = join ? true : nil
            if join { for k in b.dig.sites.indices where b.dig.sites[k].pace == 2 { b.dig.sites[k].pace = 1 } }
            return g.bizDone(join ? "Welcome to the club" : "You left", join ? "Your wells are back to Normal. There are biscuits at the meetings." : "Pump as you like, at the ordinary price.")
        case "safety" where mines(g):
            let S = g.T("SAFETY").array
            let facts: [(String, String)] = S.map { x -> (String, String) in
                let cost: String = x[2].double > 0 ? Fmt.money(jsRound(K * x[2].double)) + " a year" : "Free"
                return (x[0].string, cost + " · cave-ins " + pct(x[1].double) + " as likely")
            }
            return g.bizAsk("Safety", "Deep seams pay more, and the roof has opinions about it.", facts, [("Set it", "pl_safetyDo"), no], forms: [FormPick("Standard", S.map { $0[0].string }, val: p.safety ?? 1)], art: art("microscope"))
        case "safetyDo" where mines(g):
            let n = max(0, min(2, v.first ?? p.safety ?? 1)); if n == (p.safety ?? 1) { return g.bizNo("Nothing changed.") }
            b.dig.safety = n
            return g.bizDone(safety(g, n)[0].string, ["Everyone has been issued a hat and a positive attitude.", "Props, pumps and a man who checks them.", "There is more steel down there than rock."][n])
        case "deeper" where mines(g):
            guard let i else { return g.bizNo("That one's empty.") }
            let x = p.sites[i]; if deepOf(x) >= 3 { return g.bizNo("Any deeper and you'd come out the other side.") }
            let odds: String = pct(caveOdds(g, b, deepOf(x) + 1)) + " a year"
            let facts: [(String, String)] = [("Cost", Fmt.money(jsRound(K * 0.035))), ("You get", "Richer seam, more years left"), ("Cave-in chance after", odds), bank(b)]
            return g.bizAsk("Dig deeper at " + x.n, "Down where nobody has been, there's usually more of it.", facts, [("Go down", "pl_deeperDo|" + a), no], art: art("tl26_130"))
        case "deeperDo" where mines(g):
            guard let i, deepOf(p.sites[i]) < 3 else { return g.bizNo("Not this one.") }
            if let r = buy(g, &b, jsRound(K * 0.035)) { return r }
            let level = deepOf(p.sites[i]) + 1
            b.dig.sites[i].deep = level; b.dig.sites[i].size = Double(jsRound(p.sites[i].size * 130)) / 100; b.dig.sites[i].left = clamp(p.sites[i].left + 25)
            return g.bizDone("Going down", "\(p.sites[i].n) is on level \(level). The lift takes a while.")
        case "lock":
            let offer: String = pct(p.price * 0.97) + " of normal", later: String = "Whatever the price is then. People think: " + guess(g, b)
            let buttons: [(String, String)] = p.lock != nil ? [back] : [("Sign it", "pl_lockDo"), ("Take my chances", "cancel")]
            return g.bizAsk("Sell this year's early", p.lock != nil ? "You've already signed." : "A buyer will take everything you dig this year at a price fixed today. No surprises, either way.", [("They offer", offer), ("You'd get at year end", later)], buttons, art: art("contract"))
        case "lockDo":
            let at = Double(jsRound(p.price * 97)) / 100; b.dig.lock = at
            return g.bizDone("Signed", "This year's digging is sold at \(pct(at)) of normal.")
        case "ore":
            guard let i, mines(g) else { return g.bizNo("That one's empty.") }
            let facts: [(String, String)] = ORE.pairs.map { k, x in (x[0].string + " · " + pct(p.orep?[k] ?? 1), x[2].string) }
            return g.bizAsk("What to dig at " + p.sites[i].n, "Each metal has its own price, and they rarely move together.", facts, [("Retool", "pl_oreDo|" + a), no],
                forms: [FormPick("Metal", ORE.pairs.map { $0.1[0].string }, val: ORE.keys.firstIndex(of: p.sites[i].ore ?? "copper") ?? 0)], warn: "Retooling costs \(Fmt.money(jsRound(K * 0.02))).")
        case "oreDo":
            let nothing = g.bizNo("Nothing changes.")
            guard let i, mines(g), let n = v.first, ORE.keys.indices.contains(n), ORE.keys[n] != (p.sites[i].ore ?? "copper") else { return nothing }
            if let r = buy(g, &b, jsRound(K * 0.02)) { return r }
            let metal = ORE.keys[n], name = ORE[metal][0].string; b.dig.sites[i].ore = metal
            return g.bizDone(name, "\(p.sites[i].n) now digs \(name.lowercased()).")
        case "price":
            return g.bizAsk(D["what"].string, "It goes up when somebody sneezes in another country.", [("Now", pct(p.price) + " of normal"), ("Next year, people think", g.capFirst(guess(g, b))), ("In storage", p.pile > 0 ? held(b) : "Nothing")], [back])
        case "keep":
            return g.bizAsk("What to do with it", "Sell now and eat now, or keep it until the price is better. Digging costs the same either way.", [("Price now", g.capFirst(word(p.price))), ("Next year", g.capFirst(guess(g, b))), ("Storage", held(b))], [("Decide", "pl_keepDo"), no],
                forms: [FormPick("From now on", H.map { $0[0].string }, val: p.keep)], warn: "When the storage is full, the rest is lost.")
        case "keepDo":
            let n = max(0, min(2, v.first ?? p.keep)); if n == p.keep { return g.bizNo("Nothing changes.") }
            b.dig.keep = n; return g.bizDone(H[n][0].string, n > 0 ? "The trucks have turned around." : "The trucks are lined up at the gate.")
        case "pile", "pileDo":
            if !(p.pile > 0) { return g.bizNo(op == "pile" ? "There's nothing in there but an echo." : "There's nothing left.") }
            let n = worth(g, b)
            if op == "pile" { return g.bizAsk("In storage", "It isn't getting any younger, but it isn't getting any older either.", [("Storage", held(b)), ("Price now", g.capFirst(word(p.price))), ("Next year", g.capFirst(guess(g, b))), ("Worth today", Fmt.money(n))], [("Sell it all", "pl_pileDo"), ("Wait", "cancel")]) }
            b.capital += n; b.dig.pile = 0; return g.bizDone("Sold", Fmt.money(n) + " for the whole pile. " + (p.price >= 1.3 ? "You may never stop smiling." : p.price < 0.8 ? "You could have waited. You know that." : "A fair price."))
        case "site", "siteDo", "siteSell":
            guard let i else { return g.bizNo("That one's empty.") }
            let x = p.sites[i], q = P[x.pace], n = max(0, min(2, v.first ?? x.pace))
            if op == "site" {
                return g.bizAsk(x.n, g.pickS(D["jokes"].strings), [("What's left", "About \(max(1, jsRound(Double(x.left) / (q[2].double * 13)))) years like this"), ("The locals", q[3].int < 0 ? "Can't sleep" : q[3].int > 0 ? "Don't mind" : "Put up with it")],
                    [("Set the pace", "pl_siteDo|" + a)] + (mines(g) && deepOf(x) < 3 ? [("Dig deeper", "pl_deeper|" + a)] : []) + [("Sell the land", "pl_siteSell|" + a), back], meters: [("Left", x.left)], forms: [FormPick("How fast", P.map { "\($0[0].string) · \(pct($0[1].double))" }, val: x.pace)])
            }
            if op == "siteDo" {
                if n == x.pace { return g.bizNo("The pace stays.") }
                b.dig.sites[i].pace = n; if clubbed(g) && p.club == true && n == 2 { return g.bizDone("Over the limit", "The club has satellites. Three in ten they notice this year.") }
                return g.bizDone(P[n][0].string, n == 2 ? "The lights stay on all night. So do the neighbors." : n == 1 ? "Everybody goes home at six." : "It'll last longer. So will the coffee breaks.")
            }
            let m = jsRound(K * 0.05 * x.size * Double(x.left) / 100); b.dig.sites.remove(at: i); b.capital += m; return g.bizDone("Sold", "Somebody else's hole now. \(Fmt.money(m)) for the company.")
        case "offer":
            guard let j else { return g.bizNo("Somebody else bought it.") }
            let x = p.lots[j]
            return g.bizAsk(x.n, x.known ? "The geologist has been. The geologist drew you a picture." : "The seller says it's full. The seller won't look at you.", [("Price", Fmt.money(jsRound(K * x.ask))), ("What's there", x.known ? g.capFirst(rich(x.t)) : "Nobody knows")] + (x.known ? [] : [("A survey", Fmt.money(jsRound(K * 0.012)))]) + [bank(b)],
                [("Buy it", "pl_buy|" + a)] + (x.known ? [] : [("Survey it first", "pl_look|" + a)]) + [no], meters: x.known ? [] : [("How it looks", x.look)])
        case "look":
            guard let j, !p.lots[j].known else { return g.bizNo("You already know.") }
            if let r = buy(g, &b, jsRound(K * 0.012)) { return r }
            b.dig.lots[j].known = true; return does(g, &b, "offer", a, [])
        case "buy":
            guard let j else { return g.bizNo("Somebody else bought it.") }
            let x = p.lots[j]; if p.sites.count >= 6 { return g.bizNo("You have enough holes for now.") }
            if let r = pay(g, &b, jsRound(K * x.ask)) { return r }
            b.dig.lots.remove(at: j); if x.t < 0.1 { return g.bizNo("You dug for a month. You found \(g.pickS(["a boot", "a very old spoon", "more dirt", "a sign that said \"told you\""])). \(x.n) is empty.") }
            b.dig.sites.append(DigSite(id: x.id, n: x.n, size: x.t, left: g.ri(82,100))); return g.bizDone("Yours", "\(x.n): \(rich(x.t)). " + (x.t >= 1.3 ? "The geologist is crying on a rock. Happy crying." : "The first truck is on its way."))
        case "folk", "folkDo":
            let n = jsRound(K * 0.018), done = g.yrCount("biztown") > 0
            if op == "folk" { return g.bizAsk("The locals", "They live next to your hole. They have opinions about it.", [("What helps", "Digging slowly, cleaning up, safety"), ("What hurts", "Day and night, and leaving a mess"), ("Give the town something", Fmt.money(n))], (done ? [] : [("Build them something", "pl_folkDo")]) + [back], meters: [("Goodwill", p.folk)]) }
            if done { return g.bizNo("Once a year is generous enough.") }
            if let r = buy(g, &b, n) { return r }
            g.yrBump("biztown"); b.dig.folk = clamp(p.folk + 13); g.add("karma", 3); return g.bizDone("A gift to the town", "They wanted a school. They got a school, and a statue of you that looks like someone else. Goodwill +13, karma +3.")
        default: return nil
        }
    }
    override func tip(_ g: Game, _ b: Business) -> String {
        let p = b.dig
        if p.sites.isEmpty { return "You have nowhere to dig. Find new land." }
        if p.pile > 0 && p.price >= 1.3 { return "The price is high and you're sitting on a pile. Sell it." }
        if p.price < 0.75 && p.keep == 0 && room(b) > p.pile + 0.5 { return "The price is terrible. Keep what you dig until it's better." }
        if p.sites.allSatisfy({ $0.left < 35 }) { return "You're running out. Survey new land before you need it." }
        if p.folk < 35 { return "The locals are angry. Slow down, or give the town something." }
        return p.sites.count < 3 ? "You could dig in more places at once. Survey first." : "Dig slowly when it's cheap, and like mad when it isn't."
    }
    override func test(_ g: Game, _ b: inout Business, _ k: String) -> String {
        switch k {
        case "rich": for i in b.dig.lots.indices { b.dig.lots[i].t = 2 }; for i in b.dig.sites.indices { b.dig.sites[i].size = 2; b.dig.sites[i].left = 100 }; return "There's treasure everywhere."
        case "high": b.dig.price = 1.85; return "The price is mad."
        case "low": b.dig.price = 0.5; return "The price is on the floor."
        case "end": b.dig.dead = [b.dig.sites.first?.n ?? "The Old One"]; if !b.dig.sites.isEmpty { b.dig.sites.removeFirst() }; alarm(g, &b); return "It's empty."
        case "mad": b.dig.folk = 6; return "Somebody has a pitchfork."
        default: return "That isn't available."
        }
    }
}
