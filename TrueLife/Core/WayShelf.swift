import Foundation

// Shops: bet on what people will want, fill the shelves before anyone knows, and get rid of what you got wrong. Mirrors WAY.shelf in web/src/work.js.

public struct ShelfRun: Codable, Equatable {
    /// `on` is what you sell, `left` last year's leftovers, `win` what stands in the window, `show` how good the window is.
    public var on: [String] = [], left: [String: Double] = [:], order: [String: Int]? = nil, price = 1, win: String? = nil, show = 40
    /// What people will really want (1 is ordinary), how far off your feeling is, and what you know for sure.
    public var want: [String: Double] = [:], off: [String: Double] = [:], tip: [String] = []
    /// The other store's price, and each big shop's own decision.
    public var them: Int? = nil, fresh: String? = nil, live: String? = nil, clinic: Bool? = nil, team: String? = nil, how: String? = nil, brand: String? = nil, hot: Bool? = nil
}
struct ShelfLine { var k: String, have: Double, want: Double, over: Double, rev: Double }
extension Business {
    var shp: ShelfRun { get { way?.shelf ?? ShelfRun() } set { way?.shelf = newValue } }
}

final class BizShelf: BizWay {
    override var way: String { "shelf" }
    func cats(_ g: Game) -> JSON { D(g)["cats"] }
    func name(_ g: Game, _ k: String) -> String { cats(g)[k]["n"].string }
    func lv(_ g: Game) -> [JSON] { W(g)["lv"].array }
    func prices(_ g: Game) -> [JSON] { W(g)["price"].array }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) { b.shp = ShelfRun(on: Array(cats(g).keys.prefix(4))); fix(g, &b); season(g, &b) }
    override func fix(_ g: Game, _ b: inout Business) { if road(g) != nil && b.way?.shelf != nil && b.shp.them == nil { b.shp.them = 1 } }
    func road(_ g: Game) -> String? { D(g)["road"].stringOpt }
    /// Cheaper than the store down the road brings more people in.
    func pull(_ g: Game, _ b: Business) -> Double { road(g) == nil ? 1 : 1 + Double((b.shp.them ?? 1) - b.shp.price) * 0.1 }
    func season(_ g: Game, _ b: inout Business) {
        b.shp.want = [:]; b.shp.off = [:]; b.shp.tip = []
        for (k, x) in cats(g).pairs {
            let z: Double = (g.rnd() + g.rnd() + g.rnd() - 1.5) * 1.6, n = max(0.12, min(3, exp(z * x["swing"].double * 0.62)))
            b.shp.want[k] = Double(jsRound(n * 100)) / 100; b.shp.off[k] = (g.rnd() - 0.5) * 2
        }
    }
    /// What you think people will want: closer to the truth with know-how, a good buyer, or a tip.
    func blur(_ g: Game, _ b: Business) -> Double { max(0.1, 0.95 - Double(g.bizBrain(b)) / 125 - g.cineCrew(b, D(g)["buyer"].stringOpt ?? "Buyer") / 330) }
    func guess(_ g: Game, _ b: Business, _ k: String) -> Double { let p = b.shp; return max(0.1, (p.want[k] ?? 1) * exp(p.tip.contains(k) ? 0 : (p.off[k] ?? 0) * blur(g, b))) }
    func say(_ n: Double) -> String { n >= 1.9 ? "people will fight over it" : n >= 1.3 ? "should sell very well" : n >= 0.8 ? "the usual" : n >= 0.45 ? "a slow year" : "nobody wants it" }
    func best(_ g: Game, _ n: Double) -> Int { let L = lv(g); return L.indices.map { $0 }.top { -abs(L[$0][1].double - n) } ?? 2 }
    func unit(_ g: Game, _ b: Business, _ M: BizMarket) -> Double { pool(g, b, M) * 0.35 * pow(4 / Double(max(1, b.shp.on.count)), 0.35) * (1 + gearD(b, "room") * 0.04) }
    func cost(_ g: Game, _ b: Business, _ u: Double, _ o: [String: Int]) -> Double { let L = lv(g); return cats(g).keys.reduce(0.0) { t, k in o[k].map { t + L[$0][1].double * u * ($0 == 4 ? 0.36 : 0.4) * (1 - gearD(b, "deal") * 0.05) } ?? t } }
    func safe(_ g: Game, _ b: Business) -> [String: Int] { Dictionary(uniqueKeysWithValues: b.shp.on.map { ($0, max(1, min(3, best(g, (guess(g, b, $0) + 1) / 2)))) }) }
    func fav(_ g: Game, _ b: Business) -> [String] { b.shp.on.ranked { guess(g, b, $0) } }
    override func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        let p = b.shp, u = unit(g, b, M), O = p.order ?? safe(g, b), P = prices(g)[p.price], lv = lv(g)
        let L = p.on.map { k -> ShelfLine in
            let want: Double = (luck ? p.want[k] ?? 1 : guess(g, b, k)) * P[2].double * pull(g, b) * demand(b) * (p.win == k ? 1.4 : 1) * (1 + Double(p.show - 40) / 300)
            let have: Double = lv[O[k] ?? 2][1].double + (p.left[k] ?? 0), n = min(have, want); return ShelfLine(k: k, have: have, want: want, over: have - n, rev: n * u * P[1].double)
        }
        var rows: [[String]] = []
        if let x = L.top({ $0.rev }) { rows.append(["Best seller", name(g, x.k)]) }
        if let x = L.filter({ $0.want > $0.have + 0.25 }).top({ $0.want - $0.have }) { rows.append(["Sold out early", name(g, x.k)]) }
        if let x = L.filter({ $0.over > 0.35 }).top({ $0.over }) { rows.append(["Nobody wanted", name(g, x.k)]) }
        return WaySum(rev: L.reduce(0) { $0 + $1.rev }, cogs: cost(g, b, u, O), rows: rows, shelf: L)
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: inout WaySum, _ rows: inout [[String]]) -> Double {
        let keep = D(g)["keep"].double; settle(g, &b, &y, &rows, unit(g, b, M))
        let L = y.shelf, all = Double(max(1, L.count)); var p = b.shp
        for r in L { let n = Double(jsRound(r.over * keep * 100)) / 100; p.left[r.k] = n > 0.08 ? n : nil }
        let miss = L.reduce(0.0) { $0 + max(0, $1.want - $1.have) } / all, over = L.reduce(0.0) { $0 + $1.over } / all
        p.order = nil; p.win = nil; p.show = clamp(jsRound(Double(p.show) * 0.8 + 8 + gearD(b, "window") * 3)); if y.rows.count > 2 && rows.isEmpty { rows.append(y.rows[2]) }
        b.shp = p; season(g, &b)
        if let them = road(g) {
            let was = p.them ?? 1, now: Int = p.price == 0 && g.ch(0.7) ? 0 : g.ch(0.55) ? 1 : g.ri(0,2)
            b.shp.them = now; if now != was && now < p.price { rows.append([them, "Cut their prices"]) }
        }
        return 3 - miss * 7 - over * 2 + prices(g)[p.price][3].double + Double(p.show - 40) / 15
    }
    override func manage(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        if b.shp.order == nil { b.shp.order = safe(g, b) }
        if b.run == true && b.shp.win == nil && big(b) == nil { b.shp.win = fav(g, b).first }
    }
    override func assets(_ g: Game, _ b: Business) -> Int { jsRound(b.shp.left.values.reduce(0, +) * g.bizK(b) * 0.03) }
    override func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [("Window appeal", b.way?.shelf?.show)] }
    override func nudge(_ b: inout Business, _ n: Int) { b.shp.show = clamp(b.shp.show + n) }
    override func moreWords(_ g: Game, _ b: Business) -> [String: String] { guard let k = b.shp.on.top({ b.shp.left[$0] ?? 0 }) else { return ["cat": "stock"] }; return ["cat": low(name(g, k)), "ck": k] }
    override func also(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) {
        guard let k = w["ck"] else { return }
        if e["clear"].bool { b.shp.left[k] = nil }; if e["pile"].bool { b.shp.left[k, default: 0] += 0.8 }
    }
    override func moreOpen(_ g: Game, _ b: Business) -> Double { 0.05 * Double(max(0, b.shp.on.count - 4)) }

    override func rows(_ g: Game, _ b: Business) -> [Block] {
        let p = b.shp, n = p.left.values.reduce(0, +), hot = fav(g, b)[0]
        var L: [Block] = [.section("This season"), row("order", p.order != nil ? "Change the Order" : "Order for the Season…", p.order.map { "Ordered · " + Fmt.money(jsRound(cost(g, b, unit(g, b, g.bizMarket()), $0))) } ?? "Nothing ordered yet", "cart", D(g)["art"].stringOpt ?? "cart")]
        L.append(row("tips", "What People Will Want", g.capFirst(low(name(g, hot))) + ", you think", "people", "chart_arrow"))
        if let x = dealRow(g, b) { L.append(row("deal", x.0, x.1, "contract", x.2)) }
        else { L.append(row("win", "The Shop Window", (p.win.map { name(g, $0) } ?? "Nothing in it yet") + " · appeal", "star", "tl26_108", bar: p.show)) }
        L.append(row("left", "Leftovers", n > 0.1 ? "\(p.on.filter { p.left[$0] != nil }.count) kinds from last year" : "The back room is empty", "box", "box", off: n <= 0.1))
        L.append(.section("The shelves"))
        for k in p.on { let x = guess(g, b, k); L.append(row("cat|" + k, name(g, k), say(x), icon(g), cats(g)[k]["art"].string, bar: jsRound(min(100, x * 42)))) }
        if p.on.count < cats(g).keys.count { L.append(row("add", "Sell Something New…", "Another kind of customer", "spark", "tl26_138")) }
        L.append(row("price", "Prices", prices(g)[p.price][0].string, "coin", "payday"))
        if let them = road(g) { L.append(row("road", them, "Down the road · " + prices(g)[p.them ?? 1][0].string.lowercased(), "people", "chart_arrow")) }
        return L
    }
    override func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? {
        let p = b.shp, D = D(g), K = g.bizK(b), u = unit(g, b, g.bizMarket()), x = cats(g)[a], lv = lv(g), keep = D["keep"].double, look = [("Window appeal", p.show)], pet = D["pet"].stringOpt ?? "goose"
        switch op {
        case "deal", "dealDo":
            if big(b) == nil { return nil }
            return deal(g, &b, op, v)
        case "road" where road(g) != nil:
            let them = road(g)!, n = jsRound((pull(g, b) - 1) * 100), P = prices(g)
            let effect: String = n != 0 ? "You get \(abs(n))% \(n > 0 ? "more" : "fewer") customers" : "Nothing either way"
            let facts: [(String, String)] = [("Their prices", P[p.them ?? 1][0].string), ("Yours", P[p.price][0].string), ("Because of that", effect), ("Watch out", "Go cheap and they usually follow")]
            return g.bizAsk(them, "The other store. Their manager waves, and counts your customers.", facts, [("Change your prices", "pl_price"), back], art: art("chart_arrow"))
        case "order":
            return g.bizAsk("Order for the season", "You pay when the year ends, sold or not. What you guess wrong stays with you.", [("The usual of one thing", "About \(Fmt.money(jsRound(u * 0.4)))")], [("Place the order", "pl_orderDo"), no],
                forms: p.on.map { k in FormPick("\(name(g, k)) · \(say(guess(g, b, k)))", lv.map { $0[0].string }, val: p.order?[k] ?? best(g, max(0, guess(g, b, k) - (p.left[k] ?? 0)))) })
        case "orderDo":
            let o = Dictionary(uniqueKeysWithValues: p.on.enumerated().map { ($1, max(0, min(4, v[safeIdx: $0] ?? 2))) }); b.shp.order = o
            return g.bizDone("Ordered", "The trucks are on their way. It comes to \(Fmt.money(jsRound(cost(g, b, u, o)))).")
        case "tips":
            let n = jsRound(K * 0.004), L = fav(g, b)
            return g.bizAsk("What people will want", g.bizBrain(b) >= 60 ? "You've got a nose for this." : "It's mostly a guess. Know-how and a good buyer make it a better one.", L.prefix(5).map { (name(g, $0), g.capFirst(say(guess(g, b, $0))) + (p.tip.contains($0) ? " (sure)" : "")) },
                (L.allSatisfy { p.tip.contains($0) } ? [] : [("Pay a trend spotter · \(Fmt.money(n))", "pl_spot")]) + [back])
        case "spot":
            let L = p.on.filter { !p.tip.contains($0) }; if L.isEmpty { return g.bizNo("You already know everything.") }
            if let r = buy(g, &b, jsRound(K * 0.004)) { return r }
            let k = g.pickS(L); b.shp.tip.append(k); return g.bizDone("The spotter called", "\"\(name(g, k))? \(g.capFirst(say(p.want[k] ?? 1))),\" she said, and hung up. She's never wrong. She's never nice, either.")
        case "win":
            if let k = p.win { return g.bizAsk("The shop window", name(g, k) + " is in it until next year.", [("What it does", "40% more people want it")], [back], meters: look) }
            return g.bizAsk("The shop window", "Whatever stands in the window sells 40% better. Make sure you have enough of it.", [], [("Decorate it", "pl_winDo"), no], meters: look,
                forms: [FormPick("Put in the window", p.on.map { name(g, $0) }), FormPick("How", ["Neat and tidy · free", "With lights · \(Fmt.money(jsRound(K * 0.006))) · appeal +8", "With a live \(pet) · \(Fmt.money(jsRound(K * 0.012))) · 60% · appeal +22"], val: 1)])
        case "winDo":
            let k = p.on[safeIdx: v.first ?? 0] ?? p.on[0], h = v[safeIdx: 1] ?? 1, N = name(g, k); if p.win != nil { return g.bizNo("The window is done for this year.") }
            if h > 0, let r = buy(g, &b, jsRound(K * (h == 2 ? 0.012 : 0.006))) { return r }
            b.shp.win = k
            if h == 2 {
                if g.ch(0.6) { b.shp.show = clamp(p.show + 22); return g.bizDone("People are staring", "The \(pet) sat down next to the \(low(N)) and looked rich. Appeal +22.") }
                b.shp.show = clamp(p.show - 4); return g.bizNo("The \(pet) ate part of the \(low(N)) and was sick on the glass. Appeal −4.")
            }
            if h == 1 { b.shp.show = clamp(p.show + 8) }
            return g.bizDone("In the window", N + " is in the window" + (h == 0 ? "." : ", with lights. Appeal +8."))
        case "left", "leftDo":
            let L = p.on.filter { p.left[$0] != nil }, n = jsRound(L.reduce(0.0) { $0 + p.left[$1]! } * u * 0.34); if L.isEmpty && op == "left" { return g.bizNo("The back room is empty.") }
            if op == "left" {
                return g.bizAsk("Leftovers", keep >= 0.7 ? "It keeps. Next year somebody may want it." : keep >= 0.35 ? "It's getting old, and it knows it." : "It won't last. You can smell time passing.",
                    L.prefix(4).map { (name(g, $0), p.left[$0]! >= 1.2 ? "Far too much" : p.left[$0]! >= 0.6 ? "A lot" : "A bit") } + [("A clearance sale brings", Fmt.money(n))], [("Everything must go", "pl_leftDo"), ("Keep it for the season", "cancel")])
            }
            b.shp.left = [:]; b.capital += n; g.bizBrand(&b, -1)
            return g.bizDone("Everything went", g.pickS(["Two people fought over the last one, and both lost.", "A man bought all of it. He wouldn't say why.", "The banner said CLOSING DOWN. You're not. It worked."]) + " You got \(Fmt.money(n)). Brand −1.")
        case "price":
            let said: String = road(g).map { $0 + " down the road is on " + prices(g)[p.them ?? 1][0].string.lowercased() + "." } ?? "Cheap brings a crowd. Fancy brings fewer people, and better shoes."
            return g.bizAsk("Prices", said, prices(g).map { q in (q[0].string, q[2].double > 1 ? "18% more customers, 14% less each" : q[2].double < 1 ? "26% fewer customers, 20% more each" : "What everyone else asks") }, [("Set them", "pl_priceDo"), no], forms: [FormPick("From now on", prices(g).map { $0[0].string }, val: p.price)])
        case "priceDo":
            let n = max(0, min(2, v.first ?? p.price)); if n == p.price { return g.bizNo("The price tags stay.") }
            b.shp.price = n; return g.bizDone("New price tags", prices(g)[n][0].string + " from now on.")
        case "add", "addDo":
            let L = cats(g).keys.filter { !p.on.contains($0) }, n = jsRound(K * 0.05); if L.isEmpty { return g.bizNo("You sell everything there is.") }
            if op == "add" { return g.bizAsk("Sell something new", "More kinds of things spread the risk and bring in new people. Each one adds a bit less than the last.", [("New shelves", Fmt.money(n)), bank(b)], [("Make room", "pl_addDo"), no], forms: [FormPick("What", L.map { name(g, $0) })]) }
            let k = L[safeIdx: v.first ?? 0] ?? L[0]; if let r = pay(g, &b, n) { return r }
            b.shp.on.append(k); if p.order != nil { b.shp.order?[k] = 2 }
            return g.bizDone("New on the shelves", "You now sell \(low(name(g, k))). \(cats(g)[k]["about"].string)")
        case "cat" where !x.isNull:
            let w = x["swing"].double; var L = [("This season", g.capFirst(say(guess(g, b, a))) + (p.tip.contains(a) ? " (sure)" : ", you think")), ("How much it swings", w >= 1.2 ? "Wildly" : w >= 0.7 ? "Quite a bit" : "Hardly at all")]
            if let n = p.left[a] { L.append(("Left from last year", n >= 1 ? "A lot" : "Some")) }
            if let o = p.order { L.append(("Ordered", lv[o[a] ?? 2][0].string)) }
            return g.bizAsk(x["n"].string, x["about"].string, L, (p.on.count > 3 ? [("Stop selling it", "pl_drop|" + a)] : []) + [back], art: art(x["art"].string))
        case "drop":
            if !p.on.contains(a) || p.on.count < 4 { return g.bizNo("You need something to sell.") }
            b.shp.on.removeAll { $0 == a }; b.shp.left[a] = nil; b.shp.order?[a] = nil; if p.win == a { b.shp.win = nil }
            return g.bizDone("Gone", "The shelf is empty. A cat has moved in.")
        default: return nil
        }
    }
    override func tip(_ g: Game, _ b: Business) -> String {
        let p = b.shp, hot = name(g, fav(g, b)[0])
        if p.order == nil { return "Place your order. \(hot) looks like the thing this year." }
        if p.win == nil { return "The window is empty. Put \(low(hot)) in it." }
        if p.left.values.contains(where: { $0 >= 0.8 }) && D(g)["keep"].double < 0.6 { return "Hold a clearance sale. Old stock only gets older." }
        if p.on.count < cats(g).keys.count { return "You could sell one more kind of thing." }
        return blur(g, b) > 0.5 ? "You guess a lot. A trend spotter, a better buyer or a book about business would help." : "Full shelves, no leftovers. Lovely."
    }
    override func test(_ g: Game, _ b: inout Business, _ k: String) -> String {
        switch k {
        case "road":
            guard let them = road(g) else { return "No rival down the road for this shop." }
            b.shp.them = 0; return them + " cut their prices."
        case "know": b.shp.tip = cats(g).keys; return "You know what everyone wants."
        case "hot": for x in b.shp.want.keys { b.shp.want[x] = 2.7 }; return "Order trucks."
        case "cold": for x in b.shp.want.keys { b.shp.want[x] = 0.15 }; return "Quiet out there."
        case "pile": for x in b.shp.on { b.shp.left[x] = 1.4 }; return "You can't close the door."
        default: return "That isn't available."
        }
    }
}

// Each big shop has its own headache, and it takes the window's place. Mirrors SHOPW.
extension BizShelf {
    func big(_ b: Business) -> String? { ["grocery", "pets", "sports", "furniture", "kitchen"].contains(b.ind) ? b.ind : nil }
    func demand(_ b: Business) -> Double {
        let p = b.shp
        switch b.ind {
        case "grocery": return p.fresh == "daily" ? 1.1 : 1
        case "pets": return p.live == "adopt" ? 1.07 : 1
        case "sports": return p.team == "local" ? 1.08 : 1
        case "furniture": return p.how == "order" ? 0.85 : p.how == "credit" ? 1.22 : 1
        case "kitchen": return p.brand == "own" ? 0.9 : p.brand == "chef" ? p.hot == true ? 1.35 : 1 : 1
        default: return 1
        }
    }
    private func table(_ b: Business) -> (name: String, key: String) {
        let p = b.shp
        switch b.ind {
        case "grocery": return ("FRESH", p.fresh ?? "bin")
        case "pets": return ("LIVE", p.live ?? "none")
        case "sports": return ("DEAL", p.team ?? "none")
        case "furniture": return ("HOW", p.how ?? "stock")
        default: return ("SHOPBRAND", p.brand ?? "mix")
        }
    }
    func dealRow(_ g: Game, _ b: Business) -> (String, String, String)? {
        guard let kind = big(b) else { return nil }
        let T = table(b); var sub: String = g.T(T.name)[T.key][0].string
        switch kind {
        case "grocery": return ("Freshness", sub, "Fresh Produce")
        case "pets": if b.shp.clinic == true { sub += " · with a vet" }; return ("Animals and Vet", sub, "tl26_138")
        case "sports": return ("Team Deals", sub, "golf")
        case "furniture": return ("How You Sell It", sub, "beach_chair")
        default: if T.key == "chef" { sub += b.shp.hot == true ? " · the chef is hot" : " · the chef is not" }; return ("Brands", sub, "tv_reality")
        }
    }
    func deal(_ g: Game, _ b: inout Business, _ op: String, _ v: [Int]) -> Result? {
        guard let row = dealRow(g, b) else { return nil }
        let T = table(b), t = g.T(T.name), keys = t.keys, p = b.shp, K = g.bizK(b)
        if op == "deal" {
            var facts: [(String, String)] = keys.map { (t[$0][0].string, t[$0][1].string) }, text = "", label = ""
            var more: FormPick? = nil
            switch b.ind {
            case "grocery": text = "Half of what you sell is slowly going off."; label = "Near its date"
            case "pets":
                text = "The animals are what people come to see, and what goes wrong."; label = "Live animals"
                let cost: String = p.clinic == true ? "Open" : Fmt.money(jsRound(K * 0.15)) + " once, then fees every year"
                facts.append(("A vet in the back", cost))
                if p.clinic != true { more = FormPick("Add a vet", ["Not now", "Open a clinic"], val: 0) }
            case "sports":
                text = "People buy the shirt of whoever's winning."; label = "Sponsor"
                let near: String = Fmt.money(jsRound(K * 0.012)) + " a year", top: String = Fmt.money(jsRound(K * 0.07)) + " a year"
                facts.append(("The local team", near)); facts.append(("A pro team", top))
            case "furniture": text = "A sofa nobody wants sits there for years."; label = "Sell it"
            default:
                text = "Nobody needs a new pan. They need the pan they saw on television."; label = "On the shelves"
                let fee: String = Fmt.money(jsRound(K * 0.045)) + " a year"
                facts.append(("The chef's fee", fee))
            }
            var forms: [FormPick] = [FormPick(label, keys.map { t[$0][0].string }, val: keys.firstIndex(of: T.key) ?? 0)]
            if let more { forms.append(more) }
            return g.bizAsk(row.0, text, facts, [("Do that", "pl_dealDo"), ("Never mind", "cancel")], forms: forms, art: art(row.2))
        }
        let nothing = g.bizNo("Nothing changed.")
        guard let n = v.first, keys.indices.contains(n) else { return nothing }
        let k = keys[n], vet = b.ind == "pets" && p.clinic != true && v.count > 1 && v[1] == 1
        if k == T.key && !vet { return nothing }
        switch b.ind {
        case "grocery": b.shp.fresh = k
        case "pets":
            if vet { if let r = buy(g, &b, jsRound(K * 0.15)) { return r }; b.shp.clinic = true }
            b.shp.live = k
        case "sports": b.shp.team = k
        case "furniture": b.shp.how = k
        default: b.shp.brand = k; if k == "chef" { b.shp.hot = true }
        }
        var said: String = t[k][1].string
        if vet { said += ". The vet has moved in" }
        return g.bizDone(t[k][0].string, said + ".")
    }
    /// What the big shop's own choice does to the year.
    func settle(_ g: Game, _ b: inout Business, _ y: inout WaySum, _ rows: inout [[String]], _ u: Double) {
        let p = b.shp, K = g.bizK(b)
        switch b.ind {
        case "grocery":
            let k = p.fresh ?? "bin", over = y.shelf.reduce(0.0) { $0 + $1.over }
            if k == "mark" { let n: Double = over * u * 0.24; y.rev += n; y.cogs += y.rev * 0.02; rows.append(["Marked down and sold", Fmt.money(jsRound(n))]) }
            if k == "daily" { y.cogs += y.rev * 0.03 }
            if k == "give" && over > 0.1 { g.bizBrand(&b, 3); g.add("karma", 2); rows.append(["The food bank", "Thanked you in the paper"]) }
        case "pets":
            if p.live == "adopt" { y.cogs += y.rev * 0.01; g.bizBrand(&b, 2) }
            if p.live == "breed" {
                y.rev *= 1.12
                if g.ch(0.15) { let n = jsRound(K * 0.08); b.capital -= n; g.bizBrand(&b, -12); g.add("karma", -4); rows.append(["A sick litter", "Vet bills \(Fmt.money(n)), brand −12"]) }
            }
            if p.clinic == true { let n = jsRound(K * Double(g.ri(30,55)) / 1000); y.rev += Double(n); rows.append(["The vet's fees", Fmt.money(n)]) }
        case "sports":
            if p.team == "local" { y.cogs += K * 0.012 }
            if p.team == "pro" {
                let won = g.ch(0.45); y.cogs += K * 0.07; y.rev *= won ? 1.35 : 0.95
                rows.append(["Your team", won ? "Won it all. Shirts flew off the shelf" : "Lost. Nobody wants the shirt"])
            }
        case "furniture":
            if p.how == "order" {
                let over = y.shelf.reduce(0.0) { $0 + $1.over }; let saved: Double = over * u * 0.36
                y.cogs = max(0, y.cogs - saved); b.shp.left = [:]
                for i in y.shelf.indices { y.shelf[i].over = 0 }
            }
            if p.how == "credit" { let n: Double = y.rev * Double(g.ri(3,11)) / 100; y.cogs += n; rows.append(["Never paid", Fmt.money(jsRound(n))]) }
        case "kitchen":
            if p.brand == "own" { y.cogs *= 0.84 }
            if p.brand == "chef" {
                y.cogs += K * 0.045
                let was = p.hot == true, now = g.ch(was ? 0.7 : 0.35); b.shp.hot = now
                if was && !now { rows.append(["Your chef", "Threw a pan at a judge. Out of fashion"]) }
            }
        default: break
        }
    }
}
