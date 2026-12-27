import Foundation

// Soft drinks, chocolate, supplements, perfume and beauty: a secret formula, a pretty label, a famous face and a fight for shelf space. Mirrors WAY.recipe in web/src/work.js.

/// A product is a mix of four things, 0 to 4.
public struct RecipeItem: Codable, Equatable { public var k: String, mix: [Int], label: Int, n: String }
/// `pull` is the sales they bring in percent, `fee` a share of the company's size, `wild` how likely a scandal is.
public struct RecipeFace: Codable, Equatable { public var who: String, pull: Int, fee: Double, wild: Int, left = 0 }
public struct RecipeRun: Codable, Equatable {
    /// What people secretly want in each product, and what the tasters have told you about it.
    public var want: [String: [Int]] = [:], know: [String: [Int]] = [:], look = 0, shelf: [String] = ["corner"], force = 30, items: [RecipeItem] = []
    public var face: RecipeFace? = nil, faces: [RecipeFace] = [], oops: Bool? = nil
}
extension Business {
    var rec: RecipeRun { get { way?.recipe ?? RecipeRun() } set { way?.recipe = newValue } }
}

final class BizRecipe: BizWay {
    override var way: String { "recipe" }
    static let levels = ["None", "A drop", "Some", "Plenty", "A shocking amount"]
    static let people = ["A soap opera villain", "A retired boxer", "A pop star", "A weather presenter", "A chess champion", "Somebody's famous dog", "A royal cousin", "A TV chef", "A stand-up comic", "A gold medal swimmer", "A magician", "The nation's favorite grandma"]
    func types(_ g: Game) -> JSON { D(g)["types"] }
    func labels(_ g: Game) -> [String] { D(g)["labels"].strings }
    func shops(_ g: Game) -> JSON { W(g)["shops"] }
    func level(_ n: Int) -> Int { max(0, min(4, n)) }
    override func starts(_ g: Game) -> (String, [String])? { ("Your first product", types(g).values.map { $0["n"].string }) }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) {
        let T = types(g), k = T.keys[safeIdx: kind] ?? T.keys[0]; var p = RecipeRun()
        for (t, x) in T.pairs { p.want[t] = x["w"].ints.map { level($0 + g.ri(-1,1)) } }
        p.look = g.ri(0, labels(g).count - 1); p.faces = cast(g)
        let mix = p.want[k]!.enumerated().map { i, n in i < 2 ? n : level(n + (g.pick([-1, 1]) ?? 1)) }
        p.items = [RecipeItem(k: k, mix: mix, label: g.ri(0, labels(g).count - 1), n: g.pickS(D(g)["names"].strings))]; b.rec = p
    }
    func cast(_ g: Game) -> [RecipeFace] {
        var L: [RecipeFace] = []
        while L.count < 3 { let who = g.pickS(BizRecipe.people.filter { x in !L.contains { $0.who == x } }), pull = g.ri(8,30); L.append(RecipeFace(who: who, pull: pull, fee: Double(jsRound((0.008 + Double(pull) * 0.0014) * 1000)) / 1000, wild: g.ri(5,60))) }
        return L
    }
    func fit(_ g: Game, _ b: Business, _ x: RecipeItem) -> Int {
        let w = b.rec.want[x.k] ?? x.mix, off = zip(x.mix, w).reduce(0) { $0 + [0, 11, 26, 42, 58][min(4, abs($1.0 - $1.1))] }
        return clamp(jsRound(96 - Double(off) + (g.cineCrew(b, D(g)["maker"].string) - 50) / 10))
    }
    func best(_ g: Game, _ b: Business) -> Int { b.rec.items.map { fit(g, b, $0) }.max() ?? 0 }
    func draw(_ g: Game, _ b: Business, _ x: RecipeItem) -> Double { (0.25 + Double(fit(g, b, x)) / 100) * (x.label == b.rec.look ? 1.15 : 1) * [1, 1.06, 1.12, 1.2][gear(b, "pack")] }
    func reach(_ g: Game, _ b: Business) -> Double { 1 + shops(g).pairs.reduce(0.0) { $0 + (b.rec.shelf.contains($1.0) ? $1.1[1].double : 0) } }
    override func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        let p = b.rec, L = p.items.map { ($0, draw(g, b, $0) * (luck ? Double(g.ri(90,110)) / 100 : 1)) }.ranked { $0.1 }, K = g.bizK(b)
        let t = L.enumerated().reduce(0.0) { $0 + $1.element.1 * pow(0.6, Double($1.offset)) }
        let rev: Double = pool(g, b, M) * 1.13 * pow(t * reach(g, b) / 1.5, 0.4) * (1 + Double(p.face?.pull ?? 0) / 100)
        let fees: Double = shops(g).pairs.reduce(0.0) { $0 + (p.shelf.contains($1.0) ? $1.1[2].double : 0) } + (p.face?.fee ?? 0)
        return WaySum(rev: rev, cogs: rev * (0.33 - gearD(b, "lab") * 0.025) + K * fees, rows: [["Best seller", L.first?.0.n ?? "None"]])
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: WaySum, _ rows: inout [[String]]) -> Double {
        let T = types(g), S = shops(g), good = best(g, b); var p = b.rec
        for k in S.keys where p.shelf.contains(k) && k != "corner" && k != "web" && Double(good) + Double(p.force) / 4 < 52 && g.ch(0.5) { p.shelf.removeAll { $0 == k }; rows.append(["Off the shelf", S[k][0].string + " dropped you"]) }
        if g.ch(0.55), let k = g.pick(p.items)?.k {
            let i = g.ri(0,3), n = p.want[k]![i], to = level(n + (g.pick([-1, 1]) ?? 1))
            if to != n { p.want[k]![i] = to; p.know[k]?.removeAll { $0 == i }; rows.append(["Tastes are changing", T[k]["n"].string + ", in some way"]) }
        }
        if g.ch(0.4) { p.look = g.ri(0, labels(g).count - 1) }
        p.force = clamp(jsRound(Double(p.force) * 0.9 + Double(good) * 0.06 + (p.face != nil ? 2 : 0)))
        if var f = p.face {
            f.left -= 1; p.face = f
            if g.ch(Double(f.wild) / 300) { p.oops = true } else if f.left <= 0 { rows.append(["Contract over", f.who + " has moved on"]); p.face = nil }
        }
        p.faces = cast(g); b.rec = p; let all = Double(p.items.count)
        return p.items.reduce(0.0) { $0 + Double(fit(g, b, $1) - 58) / 8 } / all + (p.face.map { Double($0.pull) / 12 } ?? 0)
    }
    override func bars(_ b: Business) -> [(String, Int?)] { [("Shelf power", b.way?.recipe?.force)] }
    override func nudge(_ b: inout Business, _ n: Int) { b.rec.force = clamp(b.rec.force + n) }
    override func also(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) { if e["drop"].bool { b.rec.face = nil } }
    override func moreWords(_ g: Game, _ b: Business) -> [String: String] { ["face": b.rec.face.map { low($0.who) } ?? "your famous face", "mix": b.rec.items.first?.n ?? "your best seller"] }
    override func first(_ g: Game) -> Bool { guard let b = g.c.biz, b.rec.oops == true, b.rec.face != nil else { return false }; g.c.biz?.rec.oops = nil; return show(g, 0) }
    func say(_ g: Game, _ b: Business, _ x: RecipeItem) -> String { let n = fit(g, b, x); return n >= 88 ? "people hide it from guests" : n >= 72 ? "really good" : n >= 55 ? "fine" : n >= 38 ? "people finish it, politely" : "people cross the street" }
    func seen(_ b: Business, _ x: RecipeItem) -> [Int] { (0..<4).filter { b.rec.know[x.k]?.contains($0) == true } }
    func hint(_ b: Business, _ x: RecipeItem, _ i: Int) -> String { let d = x.mix[i] - (b.rec.want[x.k] ?? x.mix)[i]; return d == 0 ? "just right" : d < -1 ? "much more, please" : d < 0 ? "a bit more" : d > 1 ? "far too much" : "a bit less" }
    func odds(_ g: Game, _ b: Business, _ k: String) -> Double {
        let n: Double = shops(g)[k][3].double + Double(best(g, b) - 60) / 130 + Double(b.rec.force - 30) / 220
        return max(0.05, min(0.95, n + Double(b.brand ?? 0) / 300 + Double(g.c.st.charm - 50) / 300))
    }

    override func rows(_ g: Game, _ b: Business) -> [Block] {
        let p = b.rec, T = types(g), N = labels(g); var L: [Block] = [.section("What you make")]
        for (i, x) in p.items.enumerated() {
            let all = seen(b, x).count == 4
            L.append(row("item|\(i)", x.n, "Label: " + low(N[x.label]) + (all ? " · " + say(g, b, x) : ""), icon(g), T[x.k]["art"].string, t2: "(\(T[x.k]["n"].string))", bar: all ? fit(g, b, x) : nil))
        }
        if p.items.count < T.keys.count { L.append(row("new", "Add a Product…", "Another secret formula", "spark", "tl26_138")) }
        return L + [row("want", "What's in Fashion", N[p.look] + " labels", "people", "chart_arrow"), .section("Getting it sold"),
                    go("shelf", "Shelf Space", "\(p.shelf.count) of 5 kinds of shops · shelf power", "bag", "cart", bar: p.force),
                    go("face", "Famous Face", p.face.map { "\($0.who), \($0.left) more year\(s($0.left))" } ?? "Nobody yet", "star", "talent_agent")]
    }
    override func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        let p = b.rec, K = g.bizK(b), a = { (f: RecipeFace) in "Sales +\(f.pull)% · \(Fmt.money(jsRound(K * f.fee))) a year" }
        if id == "shelf" {
            return GamePage("Shelf Space", [.card(nil, [.stat("Shelf power", p.force), .quiet("Shops want products that sell, and names they know. Every shop takes a yearly fee.")])] + shops(g).pairs.map { k, x in
                row("shop|" + k, x[0].string, p.shelf.contains(k) ? "You're on the shelf" : g.yrCount("bizshelf" + k) > 0 ? "They said no this year" : pct(odds(g, b, k)) + " chance they say yes", "bag", x[4].string) })
        }
        guard id == "face" else { return nil }
        let now: [Block] = p.face.map { [.section("Under contract"), row("face|now", $0.who, a($0), "star", "fame_star")] } ?? []
        return GamePage("Famous Face", now + [.section("Looking for work")] + p.faces.enumerated().map { i, x in row("face|\(i)", x.who, a(x) + " · " + (x.wild < 20 ? "well behaved" : x.wild < 42 ? "a bit wild" : "trouble"), "star", "fame_star") })
    }
    override func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? {
        let p = b.rec, D = D(g), T = types(g), N = labels(g), K = g.bizK(b), print = jsRound(K * 0.012), taste = jsRound(K * 0.004), rest = T.keys.filter { k in !p.items.contains { $0.k == k } }
        switch op {
        case "new", "newDo":
            let n = jsRound(K * 0.04); if rest.isEmpty { return g.bizNo("You already make everything.") }
            if op == "new" { return g.bizAsk("A new product", "A new formula starts as a guess. Then the tasters get honest.", [("Cost", Fmt.money(n)), bank(b)], [("Mix it up", "pl_newDo"), no], forms: [FormPick("What", rest.map { T[$0]["n"].string }), FormPick("Label", N.enumerated().map { $1 + ($0 == p.look ? " (in fashion)" : "") }, val: p.look)]) }
            guard let k = rest[safeIdx: v.first ?? 0] else { return g.bizNo("You already make that.") }
            if let r = pay(g, &b, n) { return r }
            let x = RecipeItem(k: k, mix: T[k]["w"].ints.map { level($0 + g.ri(-1,1)) }, label: max(0, min(N.count - 1, v[safeIdx: 1] ?? 0)), n: fresh(g, D["names"].strings, p.items.map { $0.n }))
            b.rec.items.append(x); return g.bizDone("It has a name", x.n + " is on sale. The formula is a first guess, so ask the tasters.")
        case "want":
            return g.bizAsk("What's in fashion", "A label people like sells 15% more. The mix matters most of all.", [("Labels", N[p.look]), ("Your labels", "\(p.items.filter { $0.label == p.look }.count) of \(p.items.count) are in fashion")], [back], meters: [("Demand", demand(g)), ("Competition", g.bizMarket().c[id] ?? 50)])
        case "shop", "shopDo", "shopPay", "shopOff": return shop(g, &b, op, a)
        case "face", "faceDo", "faceOff": return face(g, &b, op, a)
        default: break
        }
        guard ["item", "try", "mix", "mixDo", "label", "labelDo", "stop", "stopDo"].contains(op) else { return nil }
        guard let i = Int(a), let x = p.items[safeIdx: i] else { return g.bizNo("You don't make that any more.") }
        let parts = D["parts"].strings, S = T[x.k], good = ("People like it", fit(g, b, x))
        switch op {
        case "item":
            let S0 = seen(b, x)
            return g.bizAsk(x.n, S["about"].string, [("Label", N[x.label] + (x.label == p.look ? " (in fashion)" : ""))] + parts.enumerated().map { j, q in (q, BizRecipe.levels[x.mix[j]] + (S0.contains(j) ? " · " + hint(b, x, j) : "")) },
                [("Change the formula", "pl_mix|" + a), ("Ask the tasters · \(Fmt.money(taste))", "pl_try|" + a), ("New label · \(Fmt.money(print))", "pl_label|" + a)] + (p.items.count > 1 ? [("Stop making it", "pl_stop|" + a)] : []) + [back], meters: S0.count == 4 ? [good] : [], art: art(S["art"].string))
        case "try":
            let L = (0..<4).filter { p.know[x.k]?.contains($0) != true }
            if L.isEmpty { return g.bizAsk(x.n, "The tasters have nothing to add. \(g.capFirst(say(g, b, x))).", parts.enumerated().map { ($1, g.capFirst(hint(b, x, $0))) }, [("Change the formula", "pl_mix|" + a), back], meters: [good]) }
            if let r = buy(g, &b, taste) { return r }
            let n = g.bizBrain(b) >= 60 ? 4 : g.bizBrain(b) >= 35 ? 3 : 2; var left = L, new: [Int] = []
            while new.count < n && !left.isEmpty { new.append(left.remove(at: g.ri(0, left.count - 1))) }
            b.rec.know[x.k, default: []] += new
            return g.bizAsk("The tasters say…", g.pickS(["Forty strangers, forty cups, one fire alarm.", "One cried. We're not counting that one.", "They were paid in snacks, so be careful."]), new.map { (parts[$0], g.capFirst(hint(b, x, $0))) }, [("Change the formula", "pl_mix|" + a), back],
                warn: L.count > n ? "Ask again to learn about the rest. More know-how gets you better answers." : "")
        case "mix":
            return g.bizAsk("The secret formula", "Only three people know it, and one of them is a parrot.", [("Cost of a new batch", Fmt.money(taste))], [("Mix it", "pl_mixDo|" + a), no],
                forms: parts.enumerated().map { j, n in FormPick(n + (p.know[x.k]?.contains(j) == true ? " · tasters say: " + hint(b, x, j) : ""), BizRecipe.levels, val: x.mix[j]) })
        case "mixDo":
            let n = x.mix.indices.map { level(v[safeIdx: $0] ?? x.mix[$0]) }; if n == x.mix { return g.bizNo("It's exactly the same as before.") }
            if let r = buy(g, &b, taste) { return r }
            b.rec.items[i].mix = n; let was = good.1, now = fit(g, b, b.rec.items[i])
            return g.bizDone("New formula", now > was + 4 ? "The parrot said \"wow\". People will like it more." : now < was - 4 ? "The parrot said nothing. That's bad." : "Different, but not clearly better.")
        case "label": return g.bizAsk("New label", "People buy with their eyes, then complain with their mouths.", [("In fashion", N[p.look]), ("Cost", Fmt.money(print))], [("Print it", "pl_labelDo|" + a), no], forms: [FormPick("Label", N, val: p.look)])
        case "labelDo":
            let n = max(0, min(N.count - 1, v.first ?? x.label)); if n == x.label { return g.bizNo("That's the label it already has.") }
            if let r = pay(g, &b, print) { return r }
            b.rec.items[i].label = n; return g.bizDone("Fresh from the printer", "\(x.n) now wears: \(low(N[n])).")
        case "stop": return g.bizAsk("Stop making \(x.n)?", "Somewhere, one person will be very upset.", [], [("Stop making it", "pl_stopDo|" + a), ("Keep it", "cancel")])
        default:
            if p.items.count < 2 { return g.bizNo("It's all you have.") }
            b.rec.items.remove(at: i); return g.bizDone("The end", "You no longer make \(x.n). The person wrote you a letter.")
        }
    }
    private func shop(_ g: Game, _ b: inout Business, _ op: String, _ a: String) -> Result {
        let x = shops(g)[a], K = g.bizK(b), on = b.rec.shelf.contains(a), done = g.yrCount("bizshelf" + a) > 0; if x.isNull { return g.bizNo("They closed.") }
        let name = x[0].string, fee = ("Fee", Fmt.money(jsRound(K * x[2].double)) + " a year"), more = ("Reach", "+" + pct(x[1].double)), twice = jsRound(K * x[2].double * 2)
        if op == "shopOff" { b.rec.shelf.removeAll { $0 == a }; return g.bizDone("Gone", "You saved the fee. Your spot went to a cat calendar.") }
        if op == "shop" {
            if on { return g.bizAsk(name, "You're on the shelf, at eye level if you squint.", [fee, more], [("Pull out", "pl_shopOff|" + a), back]) }
            let say = ["chain": "Nine thousand stores, one very tired buyer named Doug.", "super": "They want something that flies off the shelf, but not literally.", "world": "They love it. They also think it's soup."][a] ?? "Friendly people with limited space."
            return g.bizAsk(name, say, [fee, more, ("Chance they say yes", pct(odds(g, b, a)))], done ? [back] : [("Make your pitch", "pl_shopDo|" + a), ("Pay for a good spot · \(Fmt.money(twice))", "pl_shopPay|" + a), no], warn: done ? "They already said no this year." : "")
        }
        if on || done { return g.bizNo("Not this year.") }
        if op == "shopPay", let r = buy(g, &b, twice) { return r }
        if !g.ch(op == "shopPay" ? min(0.97, odds(g, b, a) + 0.35) : odds(g, b, a)) {
            g.yrBump("bizshelf" + a); return g.bizNo(g.pickS(["They tried it, chewed for a while and asked about the weather.", "\"We have something just like it, but good.\"", "They said they'd call. They didn't take your number."]))
        }
        b.rec.shelf.append(a); b.rec.force = clamp(b.rec.force + 8)
        return g.bizDone("On the shelf", "\(name) now sell\(a == "chain" ? "s" : "") your products. Reach +\(pct(x[1].double)), shelf power +8.")
    }
    private func face(_ g: Game, _ b: inout Business, _ op: String, _ a: String) -> Result {
        let p = b.rec, K = g.bizK(b), fee = { (f: RecipeFace) in Fmt.money(jsRound(K * f.fee)) }
        if op == "face" && a == "now" {
            guard let f = p.face else { return g.bizNo("Nobody is under contract.") }
            return g.bizAsk(f.who, "The face on every poster.", [("Sales", "+\(f.pull)%"), ("Pay", fee(f) + " a year"), ("Contract", "\(f.left) more years")], [("End it now", "pl_faceOff"), back])
        }
        if op == "faceOff" { let n = jsRound(K * (p.face?.fee ?? 0) * 0.5); b.rec.face = nil; b.capital -= n; return g.bizDone("Goodbye", "You paid \(Fmt.money(n)) to end it early. The posters come down slowly.") }
        guard let i = Int(a), var y = p.faces[safeIdx: i] else { return g.bizNo("They signed with someone else.") }
        if op == "face" {
            return g.bizAsk(y.who, y.wild >= 42 ? "Everybody knows this face. The police do, too." : "Three years of smiling at your product.", [("Sales", "+\(y.pull)%"), ("Pay", fee(y) + " a year"), ("Chance of a scandal", pct(Double(y.wild) / 300) + " a year")], [("Sign them for 3 years", "pl_faceDo|" + a), no], warn: p.face.map { $0.who + " would have to go." } ?? "")
        }
        if Double(b.capital) < K * y.fee { return g.bizNo("The company needs \(fee(y)).") }
        y.left = 3; b.rec.face = y; b.rec.faces.remove(at: i); return g.bizDone("Signed", "\(y.who) now loves \(p.items[0].n), for money. Sales +\(y.pull)%.")
    }
    override func tip(_ g: Game, _ b: Business) -> String {
        let p = b.rec, next = shops(g).keys.filter { !p.shelf.contains($0) }.top { odds(g, b, $0) }
        if let x = p.items.first(where: { seen(b, $0).count < 4 }) { return "You don't really know what people think of \(x.n). Ask the tasters." }
        if let x = p.items.first(where: { fit(g, b, $0) < 70 }) { return "The formula for \(x.n) isn't right yet. The tasters told you what to change." }
        if p.items.count < 3 { return "One more product would bring in people who don't like the others." }
        if let k = next, odds(g, b, k) > 0.35 { return "I think \(low(shops(g)[k][0].string)) would say yes. Go and ask." }
        if p.items.contains(where: { $0.label != p.look }) { return "Your labels look dated. \(g.capFirst(labels(g)[p.look])) is what people like." }
        return p.face == nil ? "A famous face would help. Pick a calm one." : "You're doing everything right. It's unsettling."
    }
    override func test(_ g: Game, _ b: inout Business, _ k: String) -> String {
        switch k {
        case "know": for x in b.rec.want.keys { b.rec.know[x] = [0, 1, 2, 3] }; return "You know what people want."
        case "perfect": for i in b.rec.items.indices { b.rec.items[i].mix = b.rec.want[b.rec.items[i].k] ?? [] }; return "Exactly right."
        case "shelf": b.rec.shelf = shops(g).keys; b.rec.force = 95; return "Every shop on earth."
        case "face": var f = cast(g)[0]; f.left = 2; b.rec.face = f; b.rec.oops = true; alarm(g, &b); return "Oh no."
        default: return "That isn't available."
        }
    }
}
