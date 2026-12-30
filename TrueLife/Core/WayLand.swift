import Foundation

// Farm, ranch and fishing: what goes where, the forecast, prices that change and ground that gets tired. Mirrors WAY.land in web/src/work.js.

/// One field, pasture or stretch of water. An empty `crop` is resting; `last` is what was there before.
public struct LandPlot: Codable, Equatable { public var id: String, n: String, crop: String, soil: Int, last = "", did: Int? = nil }
public struct LandRun: Codable, Equatable {
    /// `fc` is the chance of each kind of weather, `sells` this year's prices, `was` last year's weather.
    public var plots: [LandPlot] = [], fc: [String: Int] = [:], sells: [String: Double] = [:], was: String? = nil, force: String? = nil, hail: Bool? = nil
    /// A farm's silo and price lock, a ranch's herd and vet, and a boat's share of the sea.
    public var silo: Int? = nil, keep: Bool? = nil, lock: Bool? = nil, herd: Int? = nil, plan: String? = nil, vet: Bool? = nil, fish: Int? = nil, effort: String? = nil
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
        let L = crops(g).keys, S = D(g)["spots"].strings; var p = LandRun(plots: (0..<4).map { LandPlot(id: g.uid6(), n: S[$0], crop: L[$0 % 3], soil: g.ri(62,78)) }); p.fc = fore(g); p.sells = market(g); b.lnd = p; fix(g, &b)
    }
    func silos(_ g: Game) -> Bool { D(g)["silo"].int != 0 }
    func herds(_ g: Game) -> Bool { D(g)["herd"].int != 0 }
    func seas(_ g: Game) -> Bool { D(g)["sea"].int != 0 }
    override func fix(_ g: Game, _ b: inout Business) {
        guard b.way?.land != nil else { return }
        if silos(g) && b.lnd.silo == nil { b.lnd.silo = 0; b.lnd.keep = nil; b.lnd.lock = nil }
        if herds(g) && b.lnd.herd == nil { b.lnd.herd = 100; b.lnd.plan = "sell"; b.lnd.vet = nil }
        if seas(g) && b.lnd.fish == nil { b.lnd.fish = 70; b.lnd.effort = "at" }
    }
    func ranch(_ g: Game, _ b: Business) -> JSON { g.T("RANCH")[b.lnd.plan ?? "sell"] }
    func catchOf(_ g: Game, _ b: Business) -> JSON { g.T("FISH")[b.lnd.effort ?? "at"] }
    /// What the herd, or the fish left in the sea, does to the year.
    func landMult(_ g: Game, _ b: Business) -> Double {
        if herds(g) { return Double(b.lnd.herd ?? 100) / 100 * ranch(g, b)[1].double }
        if seas(g) { return catchOf(g, b)[1].double * (0.5 + Double(b.lnd.fish ?? 70) / 140) }
        return 1
    }
    func siloIdx(_ g: Game, _ b: Business) -> Double {
        let L = crops(g).keys.compactMap { b.lnd.sells[$0] }
        return L.reduce(0, +) / Double(max(1, L.count))
    }
    func siloWorth(_ g: Game, _ b: Business) -> Int { jsRound(Double(b.lnd.silo ?? 0) * siloIdx(g, b)) }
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
        let p = b.lnd, open = silos(g) && p.keep != true
        let sw: Double = !open ? 1 : p.lock == true ? 0.95 : luck ? Double(g.ri(70,132)) / 100 : 1
        let r = g.ri(1,100), good = p.fc["good"] ?? 0, w = !luck ? "" : p.force ?? (r <= good ? "good" : r <= good + (p.fc["dry"] ?? 0) ? "dry" : "wild")
        let L = p.plots.map { w.isEmpty ? hope(g, b, $0) : crop(g, b, $0, w) }, t: Double = L.reduce(0, +), P = pool(g, b, M), top = zip(p.plots, L).map { $0 }.top { $0.1 }
        let crew: Double = 1 + (g.cineCrew(b, D(g)["maker"].string) - 55) / 420
        let all: Double = P * 0.95 * pow(t / 3.9 + 0.02, 0.72) * crew * sw * landMult(g, b)
        let vet: Double = herds(g) && p.vet == true ? g.bizK(b) * 0.012 : 0
        let run: Double = P * 0.028 * Double(p.plots.filter { !$0.crop.isEmpty }.count) * pow(4 / Double(max(4, p.plots.count)), 0.4)
        var rows = [["The weather", w.isEmpty ? "?" : sky(g, w)[0].string]]; if let x = top, x.1 > 0 { rows.append(["Best", cname(g, x.0.crop)]) }
        return WaySum(rev: p.keep == true ? 0 : all, cogs: all * (0.21 - gearD(b, "tool") * 0.012) + vet + run, rows: rows, u: all, w: w, n: L)
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: inout WaySum, _ rows: inout [[String]]) -> Double {
        let i0: Double = silos(g) ? siloIdx(g, b) : 1; var p = b.lnd; p.force = nil; p.was = y.w; let tool = gearD(b, "tool") * 1.2
        for i in p.plots.indices {
            let x = p.plots[i], eat = info(g, x.crop)["eat"].double, d: Double = x.crop.isEmpty ? 26 : -eat * (x.last == x.crop ? 1.5 : 1) + (eat < 0 ? 0 : 3)
            p.plots[i].soil = clamp(jsRound(Double(x.soil) + d + tool)); p.plots[i].last = x.crop; p.plots[i].did = jsRound((y.n[safeIdx: i] ?? 0) * 100)
        }
        p.fc = fore(g); p.sells = market(g); p.hail = y.w == "wild" && g.ch(0.35) ? true : nil; b.lnd = p; let h = health(b)
        if silos(g) {
            if let n = p.silo, n > 0 { b.lnd.silo = jsRound(Double(n) * 0.92) }
            if p.keep == true { b.lnd.silo = (b.lnd.silo ?? 0) + jsRound(y.u / i0); rows.append(["Stored", "Worth about " + Fmt.money(siloWorth(g, b))]) }
            b.lnd.lock = nil
        }
        if herds(g) {
            var herd = max(30, min(200, (p.herd ?? 100) + ranch(g, b)[2].int))
            if herd > 140 { for i in b.lnd.plots.indices { b.lnd.plots[i].soil = clamp(b.lnd.plots[i].soil - 5) } }
            if g.ch((herd > 140 ? 0.17 : 0.09) * (p.vet == true ? 0.3 : 1)) { herd = max(30, jsRound(Double(herd) * 0.72)); rows.append(["Sickness in the herd", "You lost more than a quarter"]) }
            b.lnd.herd = herd; rows.append(["Herd", "\(herd) head"])
        }
        if seas(g) {
            let E = catchOf(g, b), was = Double(p.fish ?? 70)
            let back: Double = (75 - was) * 0.08, next: Double = was + E[2].double + back + Double(g.ri(-3,3))
            let fish = max(10, min(100, jsRound(next))); b.lnd.fish = fish
            if g.ch(E[3].double) { let n = jsRound(y.u * 0.3); b.capital -= n; g.bizBrand(&b, -8); rows.append(["Caught over the quota", "Fined \(Fmt.money(n)), brand −8"]) }
            rows.append(["Fish in the sea", fish >= 65 ? "Plenty" : fish >= 40 ? "Thinning out" : "Nearly gone"])
        }
        return Double(h - 52) / 7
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
        var L: [Block] = extra(g, b) + [.section("The sky"), row("sky", "The Forecast", "\(f("good"))% lovely · \(f("dry"))% hot · \(f("wild"))% storms", "sun", sky(g, top)[1].string), go("market", "What It Sells For", "Best now: " + low(cname(g, best)), "chart", "chart_arrow"), .section(D["sec"].string)]
        for x in p.plots { L.append(row("spot|" + x.id, x.n, (x.crop.isEmpty ? "Resting" : cname(g, x.crop) + (x.last == x.crop ? " again" : "")) + " · " + soil, "leaf", x.crop.isEmpty ? "sprout" : info(g, x.crop)["art"].string, bar: x.soil)) }
        return L + [row("more", D["more"].string, "\(p.plots.count) now", "map", "map_pin", off: p.plots.count >= 10), row("care", D["care"][0].string, done ? "Done for this year" : "Better \(soil) everywhere", "heart", D["care"][3].string, off: done)]
    }
    /// Selling for a farm, the herd for a ranch and the sea for a boat.
    func extra(_ g: Game, _ b: Business) -> [Block] {
        let p = b.lnd, art = info(g, crops(g).keys[0])["art"].string
        if silos(g) {
            let keep = p.keep == true, lock: String = keep ? "Nothing to lock while you're storing" : p.lock == true ? "Locked for this harvest" : "Take whatever the price is at harvest"
            var L: [Block] = [.section("Selling"), row("lock", "Lock In a Price", lock, "coin", "contract"), row("silo", "Silo", keep ? "Storing the harvest" : "Selling at harvest", "box", "sprout")]
            if (p.silo ?? 0) > 0 { L.append(row("silosell", "Sell What's Stored", "Worth \(Fmt.money(siloWorth(g, b))) today", "coin", "payday")) }
            return L
        }
        if herds(g) {
            let head = p.herd ?? 100, say: String = "\(head) head · " + ranch(g, b)[0].string.lowercased(), vet: String = p.vet == true ? "On call" : "Nobody looks at them"
            return [.section("The herd"), row("plan", "This Year's Animals", say, "people", art, bar: jsRound(Double(head) / 2)), row("vet", "Vet", vet, "heart", "microscope")]
        }
        let fish = p.fish ?? 70, left: String = fish >= 65 ? "plenty of fish" : fish >= 40 ? "fish are thinning out" : "the sea is nearly empty"
        return [.section("The sea"), row("effort", "How Hard to Fish", catchOf(g, b)[0].string + " · " + left, "leaf", art, bar: fish)]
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
        case "lock" where silos(g):
            if p.keep == true { return g.bizNo("This harvest is going in the silo, so there's nothing to sell yet.") }
            let facts: [(String, String)] = [("Today's prices", "The ones on the market page"), ("At harvest", "Anywhere from 70% to 132% of them")]
            let buttons: [(String, String)] = p.lock == true ? [back] : [("Shake on it", "pl_lockDo"), ("Take my chances", "cancel")]
            return g.bizAsk("Lock in a price", p.lock == true ? "You've already shaken hands." : "A buyer offers 95% of today's price for this harvest. At harvest it could be far higher, or far lower.", facts, buttons, art: art("contract"))
        case "lockDo" where silos(g):
            b.lnd.lock = true; return g.bizDone("Locked in", "95% of today's price, rain or shine.")
        case "silo" where silos(g):
            let keep = p.keep == true, stored: String = (p.silo ?? 0) > 0 ? Fmt.money(siloWorth(g, b)) : "Nothing"
            let facts: [(String, String)] = [("Now", keep ? "Storing" : "Selling at harvest"), ("Stored today", stored), ("Spoils", "8% a year")]
            return g.bizAsk("Silo", "Store this year's harvest instead of selling it, and sell when prices are better. A little spoils every year.", facts, [(keep ? "Sell at harvest" : "Store the harvest", "pl_siloDo"), back], warn: keep ? "" : "No harvest money this year. The bills still come.", art: art("sprout"))
        case "siloDo" where silos(g):
            let keep = p.keep != true; b.lnd.keep = keep ? true : nil; b.lnd.lock = nil
            return g.bizDone(keep ? "Storing" : "Selling", keep ? "The silo doors are open." : "Straight from the field to the buyer.")
        case "silosell" where silos(g):
            if !((p.silo ?? 0) > 0) { return g.bizNo("The silo is empty.") }
            let n = siloWorth(g, b); b.capital += n; b.lnd.silo = 0; return g.bizDone("Sold", Fmt.money(n) + " from the silo.")
        case "plan" where herds(g):
            let R = g.T("RANCH"), head = p.herd ?? 100
            var facts: [(String, String)] = [("Herd", "\(head) head")]
            for k in R.keys { facts.append((R[k][0].string, R[k][3].string)) }
            return g.bizAsk("This year's animals", "A bigger herd sells more next year and eats the grass faster.", facts, [("Decide", "pl_planDo"), no],
                forms: [FormPick("This year", R.keys.map { R[$0][0].string }, val: R.keys.firstIndex(of: p.plan ?? "sell") ?? 1)], warn: head > 125 ? "A crowded herd gets sick and wears out the ground." : "")
        case "planDo" where herds(g):
            let R = g.T("RANCH"), nothing = g.bizNo("Nothing changes.")
            guard let n = v.first, R.keys.indices.contains(n), R.keys[n] != (p.plan ?? "sell") else { return nothing }
            let k = R.keys[n]; b.lnd.plan = k; return g.bizDone(R[k][0].string, R[k][3].string)
        case "vet" where herds(g):
            let cost: String = Fmt.money(jsRound(K * 0.012)) + " a year"
            return g.bizAsk("Vet", "Sickness runs through a herd fast.", [("Chance it spreads", "9% a year without a vet, 3% with one"), ("Vet costs", cost)], [(p.vet == true ? "Let the vet go" : "Call the vet", "pl_vetDo"), back], art: art("microscope"))
        case "vetDo" where herds(g):
            let on = p.vet != true; b.lnd.vet = on ? true : nil
            return g.bizDone(on ? "Vet on call" : "No vet", on ? "The cows have been told to say ah." : "The cows are on their own.")
        case "effort" where seas(g):
            let F = g.T("FISH"), fish = p.fish ?? 70
            let facts: [(String, String)] = [("Fish out there", fish >= 65 ? "Plenty" : fish >= 40 ? "Thinning out" : "Nearly gone"), ("Under", "Less now, more fish later"), ("Over", "30% more now, 30% chance of a fine")]
            return g.bizAsk("How hard to fish", "Every boat shares the same water. What you leave swims back next year.", facts, [("Set it", "pl_effortDo"), no], meters: [("Fish in the sea", fish)],
                forms: [FormPick("Catch", F.keys.map { F[$0][0].string }, val: F.keys.firstIndex(of: p.effort ?? "at") ?? 1)])
        case "effortDo" where seas(g):
            let F = g.T("FISH"), nothing = g.bizNo("Nothing changes.")
            guard let n = v.first, F.keys.indices.contains(n), F.keys[n] != (p.effort ?? "at") else { return nothing }
            let k = F.keys[n]; b.lnd.effort = k; return g.bizDone(F[k][0].string, k == "over" ? "Keep an eye out for the patrol boat." : "The crew nods.")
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
