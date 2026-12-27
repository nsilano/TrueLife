import Foundation

// Farm, ranch and fishing: what goes where, the forecast, prices that change and ground that gets tired. Mirrors WAY.land in web/src/work.js.

/// One field, pasture or stretch of water. An empty `crop` is resting; `last` is what was there before.
public struct LandPlot: Codable, Equatable { public var id: String, n: String, crop: String, soil: Int, last = "", did: Int? = nil }
public struct LandRun: Codable, Equatable {
    /// `fc` is the chance of each kind of weather, `sells` this year's prices, `was` last year's weather.
    public var plots: [LandPlot] = [], fc: [String: Int] = [:], sells: [String: Double] = [:], was: String? = nil, force: String? = nil, hail: Bool? = nil
}
extension Business {
    var lnd: LandRun { get { way?.land ?? LandRun() } set { way?.land = newValue } }
}

final class BizLand: BizWay {
    override var way: String { "land" }
    static let kinds = ["good", "dry", "wild"]
    func crops(_ g: Game) -> JSON { D(g)["crop"] }
    /// The numbers of a crop: worth, weather, what it takes out of the ground, picture.
    func info(_ g: Game, _ k: String) -> JSON { crops(g)[k][2] }
    func cname(_ g: Game, _ k: String) -> String { crops(g)[k][0].string }
    func sky(_ g: Game, _ k: String) -> JSON { W(g)["sky"][k] }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) {
        let L = crops(g).keys, S = D(g)["spots"].strings; var p = LandRun(plots: (0..<4).map { LandPlot(id: g.uid6(), n: S[$0], crop: L[$0 % 3], soil: g.ri(62,78)) }); p.fc = fore(g); p.sells = market(g); b.lnd = p
    }
    func fore(_ g: Game) -> [String: Int] { let a = g.ri(25,60), d = g.ri(10, 90 - a); return ["good": a, "dry": d, "wild": 100 - a - d] }
    func market(_ g: Game) -> [String: Double] { var M: [String: Double] = [:]; for k in crops(g).keys { M[k] = Double(g.ri(70,140)) / 100 }; return M }
    /// One spot's harvest in one kind of weather. Cover softens the bad years, never the good ones.
    func crop(_ g: Game, _ b: Business, _ x: LandPlot, _ w: String) -> Double {
        if crops(g)[x.crop].isNull { return 0 }
        let i = info(g, x.crop), y = i["w"][w].double, soft = y < 1 ? y + (1 - y) * gearD(b, "cover") * 0.17 : y
        return i["v"].double * soft * (0.35 + Double(x.soil) / 100 * 0.95) * (b.lnd.sells[x.crop] ?? 1) * (x.last == x.crop ? 0.88 : 1.05)
    }
    func hope(_ g: Game, _ b: Business, _ x: LandPlot) -> Double { BizLand.kinds.reduce(0.0) { $0 + crop(g, b, x, $1) * Double(b.lnd.fc[$1] ?? 0) } / 100 }
    override func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        let p = b.lnd, r = g.ri(1,100), good = p.fc["good"] ?? 0, w = !luck ? "" : p.force ?? (r <= good ? "good" : r <= good + (p.fc["dry"] ?? 0) ? "dry" : "wild")
        let L = p.plots.map { w.isEmpty ? hope(g, b, $0) : crop(g, b, $0, w) }, t: Double = L.reduce(0, +), P = pool(g, b, M), top = zip(p.plots, L).map { $0 }.top { $0.1 }
        let rev: Double = P * 0.95 * pow(t / 3.9 + 0.02, 0.72) * (1 + (g.cineCrew(b, D(g)["maker"].string) - 55) / 420)
        let run: Double = P * 0.028 * Double(p.plots.filter { !$0.crop.isEmpty }.count) * pow(4 / Double(max(4, p.plots.count)), 0.4)
        var rows = [["The weather", w.isEmpty ? "?" : sky(g, w)[0].string]]; if let x = top, x.1 > 0 { rows.append(["Best", cname(g, x.0.crop)]) }
        return WaySum(rev: rev, cogs: rev * (0.21 - gearD(b, "tool") * 0.012) + run, rows: rows, w: w, n: L)
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: WaySum, _ rows: inout [[String]]) -> Double {
        var p = b.lnd; p.force = nil; p.was = y.w; let tool = gearD(b, "tool") * 1.2
        for i in p.plots.indices {
            let x = p.plots[i], eat = info(g, x.crop)["eat"].double, d: Double = x.crop.isEmpty ? 26 : -eat * (x.last == x.crop ? 1.5 : 1) + (eat < 0 ? 0 : 3)
            p.plots[i].soil = clamp(jsRound(Double(x.soil) + d + tool)); p.plots[i].last = x.crop; p.plots[i].did = jsRound((y.n[safeIdx: i] ?? 0) * 100)
        }
        p.fc = fore(g); p.sells = market(g); p.hail = y.w == "wild" && g.ch(0.35) ? true : nil; b.lnd = p; return Double(health(b) - 52) / 7
    }
    func health(_ b: Business) -> Int { let L = b.lnd.plots; return L.isEmpty ? 50 : jsRound(Double(L.reduce(0) { $0 + $1.soil }) / Double(L.count)) }
    override func manage(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        for i in b.lnd.plots.indices {
            let x = b.lnd.plots[i]; if x.soil < 34 { b.lnd.plots[i].crop = "" } else if x.crop.isEmpty || (x.last == x.crop && g.ch(0.5)) { b.lnd.plots[i].crop = g.pickS(crops(g).keys.filter { $0 != x.last }) }
        }
    }
    override func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [(D(g)["bar"].string, health(b))] }
    override func nudge(_ b: inout Business, _ n: Int) { for i in b.lnd.plots.indices { b.lnd.plots[i].soil = clamp(b.lnd.plots[i].soil + n) } }
    override func moreWords(_ g: Game, _ b: Business) -> [String: String] { ["spot": b.lnd.plots.first?.n ?? D(g)["spots"][0].string, "crop": b.lnd.plots.first { !$0.crop.isEmpty }.map { cname(g, $0.crop).lowercased() } ?? "dirt"] }
    override func moreOpen(_ g: Game, _ b: Business) -> Double { 0.05 * Double(max(0, b.lnd.plots.count - 4)) }
    override func moreRent(_ g: Game, _ b: Business) -> Double { 0.03 * Double(max(0, b.lnd.plots.count - 4)) }
    override func also(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) {
        if e["rain"].bool { b.lnd.fc = ["good": 75, "dry": 10, "wild": 15] }; if e["price"].bool { for (k, x) in b.lnd.sells { b.lnd.sells[k] = r2(x + 0.25) } }
        if e["one"].bool && !b.lnd.plots.isEmpty { b.lnd.plots[0].soil = clamp(b.lnd.plots[0].soil - 30) }
    }
    override func first(_ g: Game) -> Bool { guard g.c.biz?.lnd.hail == true else { return false }; g.c.biz?.lnd.hail = nil; return show(g, 0) }
    func how(_ x: Double) -> String { x >= 1.25 ? "loves it" : x >= 0.9 ? "fine" : x >= 0.55 ? "suffers" : "a disaster" }
    func cares(_ g: Game, _ b: Business) -> Int { jsRound(g.bizK(b) * 0.004 * Double(b.lnd.plots.count) + g.bizK(b) * 0.006) }

    override func rows(_ g: Game, _ b: Business) -> [Block] {
        let p = b.lnd, D = D(g), f = { (k: String) in p.fc[k] ?? 0 }, done = g.yrCount("bizcare") > 0, soil = D["soil"].string
        let top = BizLand.kinds.top { Double(f($0)) } ?? "good", best = crops(g).keys.top { (p.sells[$0] ?? 0) * info(g, $0)["v"].double } ?? ""
        var L: [Block] = [.section("The sky"), row("sky", "The Forecast", "\(f("good"))% lovely · \(f("dry"))% hot · \(f("wild"))% storms", "sun", sky(g, top)[1].string), go("market", "What It Sells For", "Best now: " + low(cname(g, best)), "chart", "chart_arrow"), .section(D["sec"].string)]
        for x in p.plots { L.append(row("spot|" + x.id, x.n, (x.crop.isEmpty ? "Resting" : cname(g, x.crop) + (x.last == x.crop ? " again" : "")) + " · " + soil, "leaf", x.crop.isEmpty ? "sprout" : info(g, x.crop)["art"].string, bar: x.soil)) }
        return L + [row("more", D["more"].string, "\(p.plots.count) now", "map", "map_pin", off: p.plots.count >= 10), row("care", D["care"][0].string, done ? "Done for this year" : "Better \(soil) everywhere", "heart", D["care"][3].string, off: done)]
    }
    override func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        guard id == "market" else { return nil }
        return GamePage("What It Sells For", [.card(nil, [.quiet("Prices change every year. So does the sky. The bar is the price now.")])] + crops(g).keys.map { k in
            let x = info(g, k), v = x["v"].double, now = b.lnd.sells[k] ?? 1
            return row("crop|" + k, cname(g, k), (v >= 1.35 ? "Worth a lot" : v >= 0.95 ? "Worth a normal amount" : "Cheap") + " · price now " + pct(now), "leaf", x["art"].string, bar: jsRound((now - 0.3) * 70)) })
    }
    override func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? {
        let p = b.lnd, D = D(g), K = g.bizK(b), i = p.plots.firstIndex { $0.id == a }, C = crops(g), soil = g.capFirst(D["soil"].string), N = p.plots.count
        switch op {
        case "sky":
            return g.bizAsk("The forecast", g.pickS(["The man on TV says one thing. Your knee says another.", "A cow is lying down. It means something. Nobody agrees what.", "The old man at the gas station just shook his head."]),
                [("Mild and lovely", "\(p.fc["good"] ?? 0)%"), ("Hot and dry", "\(p.fc["dry"] ?? 0)%"), ("Storms", "\(p.fc["wild"] ?? 0)%"), ("Last year", p.was.map { sky(g, $0)[0].string } ?? "Before your time")], [back])
        case "crop" where !C[a].isNull:
            let x = info(g, a), eat = x["eat"].double, say = { (w: String) in g.capFirst(self.how(x["w"][w].double)) }
            return g.bizAsk(C[a][0].string, C[a][1].string, [("Price now", pct(p.sells[a] ?? 1)), ("Lovely weather", say("good")), ("Hot and dry", say("dry")), ("Storms", say("wild")), ("For " + D["the"].string, eat >= 14 ? "Very hard on it" : eat >= 8 ? "Hard on it" : eat > 0 ? "Gentle" : "Good for it")], [back], art: art(x["art"].string))
        case "spot", "spotDo", "spotSell":
            guard let i else { return g.bizNo("It isn't yours any more.") }
            let x = p.plots[i], n = jsRound(K * (0.02 + Double(x.soil) / 3500)), now = x.crop.isEmpty ? 0 : (C.keys.firstIndex(of: x.crop) ?? -1) + 1
            if op == "spot" {
                var L: [(String, String)] = []; if !x.crop.isEmpty { L.append(("Lovely · hot · storms", BizLand.kinds.map { g.capFirst(how(info(g, x.crop)["w"][$0].double)) }.joined(separator: " · "))) }
                L.append(("Last year", !x.last.isEmpty ? cname(g, x.last) : x.did != nil ? "It rested" : "Nobody wrote it down")); L.append(("The same twice", "Smaller harvest, harder on " + D["the"].string))
                let opts = C.pairs.map { k, q in var y = x; y.crop = k; return q[0].string + " · \(jsRound(hope(g, b, y) * 100)) points" + (x.last == k ? " (again)" : "") }
                return g.bizAsk(x.n, x.crop.isEmpty ? "Nothing happens here this year. That's the point." : C[x.crop][1].string, L, [("That's the plan", "pl_spotDo|" + a), ("Sell it", "pl_spotSell|" + a), back], meters: [(soil, x.soil)], forms: [FormPick("This year", ["Let it rest"] + opts, val: now)])
            }
            if op == "spotDo" {
                let k = C.keys[safeIdx: (v.first ?? 0) - 1] ?? ""; if k == x.crop { return g.bizNo("That was already the plan.") }
                if let r = buy(g, &b, k.isEmpty ? 0 : jsRound(K * 0.004)) { return r }
                b.lnd.plots[i].crop = k; return g.bizDone(k.isEmpty ? "Resting" : cname(g, k), k.isEmpty ? x.n + " gets a year off. Somebody should." : x.n + " is ready. Now look up and hope.")
            }
            if N <= 2 { return g.bizNo("Two is the least you can live on.") }
            b.lnd.plots.remove(at: i); b.capital += n; return g.bizDone("Sold", "\(x.n) has a new owner. \(Fmt.money(n)) for the company.")
        case "more", "moreDo":
            let n = jsRound(K * 0.055); if N >= 10 { return g.bizNo("You can't walk around all of it as it is.") }
            if op == "more" { return g.bizAsk(D["more"].string, "More space means more to sell, and more to rest.", [("Now", "\(N)"), ("Cost", Fmt.money(n)), bank(b)], [("Buy it", "pl_moreDo"), no]) }
            if let r = pay(g, &b, n) { return r }
            let x = fresh(g, D["spots"].strings, p.plots.map { $0.n }), k = C.keys[g.ri(0,2)]; b.lnd.plots.append(LandPlot(id: g.uid6(), n: x, crop: k, soil: g.ri(76,94))); return g.bizDone(x, "It's yours. Decide what goes there.")
        case "care", "careDo":
            if g.yrCount("bizcare") > 0 { return g.bizNo("Done for this year.") }
            let n = cares(g, b); if op == "care" { return g.bizAsk(D["care"][0].string, D["care"][1].string, [("Cost", Fmt.money(n)), ("Everywhere", "+9 " + D["soil"].string)], [("Do it", "pl_careDo"), no], meters: [(soil, health(b))]) }
            if let r = buy(g, &b, n) { return r }
            g.yrBump("bizcare"); nudge(&b, 9); return g.bizDone("Better", D["care"][2].string)
        default: return nil
        }
    }
    override func tip(_ g: Game, _ b: Business) -> String {
        let p = b.lnd, bad = (p.fc["dry"] ?? 0) >= 45 ? "dry" : (p.fc["wild"] ?? 0) >= 45 ? "wild" : ""
        if let x = p.plots.first(where: { $0.soil < 38 && !$0.crop.isEmpty }) { return x.n + " is worn out. Let it rest a year." }
        if !bad.isEmpty && p.plots.contains(where: { !$0.crop.isEmpty && info(g, $0.crop)["w"][bad].double < 0.7 }) { return "It looks \(bad == "dry" ? "hot" : "stormy"). Pick something that can take it." }
        if let x = p.plots.first(where: { !$0.crop.isEmpty && $0.crop == $0.last }) { return x.n + " has the same thing as last year. Change it." }
        if p.plots.count < 6 && Double(b.capital) > g.bizK(b) * 0.4 { return "You can afford more space." }
        return g.yrCount("bizcare") == 0 ? D(g)["care"][0].string + ". It pays you back." : "Don't put everything on one kind of weather."
    }
    override func test(_ g: Game, _ b: inout Business, _ k: String) -> String {
        switch k {
        case "good": b.lnd.force = "good"; return "Lovely, all year."
        case "dry": b.lnd.force = "dry"; return "Not a drop."
        case "wild": b.lnd.force = "wild"; b.lnd.hail = true; alarm(g, &b); return "Hold on to your hat."
        case "soil": for i in b.lnd.plots.indices { b.lnd.plots[i].soil = 100 }; return "Everything grows."
        case "tired": for i in b.lnd.plots.indices { b.lnd.plots[i].soil = 6 }; return "Nothing grows."
        default: return "That isn't available."
        }
    }
}
