import Foundation

// Brewery, distillery and winery: make a few batches a year, sell them young or let them get old and expensive. Mirrors WAY.cellar in web/src/work.js.

/// A batch keeps the quality it was made with; time does the rest. `s` is the style, `q` the quality.
public struct Cask: Codable, Equatable { public var id: String, n: String, s: String, q: Int, age = 0, sell = false, medal: String? = nil }
public struct CellarRun: Codable, Equatable {
    /// `fav` is your specialty, `sky` how kind this year is, `fame` your name at tastings.
    public var fav: String, hot: String, next: String, sky: Int, fame = 20, made = 0, cask: [Cask] = [], used: [String] = []
}
extension Business {
    var cel: CellarRun { get { way?.cellar ?? CellarRun(fav: "", hot: "", next: "", sky: 50) } set { way?.cellar = newValue } }
}

final class BizCellar: BizWay {
    override var way: String { "cellar" }
    func styles(_ g: Game) -> JSON { D(g)["styles"] }
    func style(_ g: Game, _ k: String) -> JSON { styles(g)[k] }
    func peak(_ g: Game, _ x: Cask) -> Int { style(g, x.s)["peak"].int }
    override func starts(_ g: Game) -> (String, [String])? { ("Your specialty", styles(g).values.map { $0["n"].string }) }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) {
        let K = styles(g).keys, fav = K[safeIdx: kind] ?? K[0]
        b.cel = CellarRun(fav: fav, hot: g.pickS(K), next: g.pickS(K), sky: g.ri(35,80))
        for s in [fav, g.pickS(K), g.pickS(K)] { var x = batch(g, &b, s, 1); x.sell = true; b.cel.cask.append(x) }
        var x = batch(g, &b, K[K.count - 1], 1); x.age = 1; b.cel.cask.append(x)
    }
    func batch(_ g: Game, _ b: inout Business, _ s: String, _ grade: Int) -> Cask {
        let p = b.cel, D = D(g), sky: Double = W(g)["grade"][grade][2].double + Double(p.sky) * 0.22, crew: Double = g.cineCrew(b, D["maker"].string) * 0.18
        let more: Int = (s == p.fav ? 6 : 0) + gear(b, "vat") * 4 + g.ri(-6,6), q = clamp(jsRound(sky + crew + Double(more) + Double(g.bizBrain(b) - 24) * 0.08))
        let n = fresh(g, D["names"].strings, p.used); b.cel.used = Array((p.used + [n]).suffix(16)); return Cask(id: g.uid6(), n: n, s: s, q: q)
    }
    func vats(_ b: Business) -> Int { 3 + gear(b, "vat") }
    func room(_ b: Business) -> Int { 8 + gear(b, "cellar") * 6 }
    /// How much a batch gains with age, and how it slides once it's past its best.
    func old(_ g: Game, _ x: Cask) -> Double {
        let S = style(g, x.s), peak = S["peak"].double, age = Double(x.age), k: Double = peak > 0 ? min(1, age / peak) : 1
        return max(0.4, 1 + S["gain"].double * pow(k, 1.15) - max(0, age - peak) * (peak > 5 ? 0.09 : 0.16))
    }
    func worth(_ g: Game, _ b: Business, _ x: Cask) -> Double {
        let it: Double = style(g, x.s)["v"].double * (0.35 + Double(x.q) / 100) * old(g, x) * (b.cel.hot == x.s ? 1.25 : 1) * (x.medal != nil ? 1.3 : 1)
        return it * (1 + Double(b.cel.fame - 20) / 250) * (1 + gearD(b, "bar") * 0.05)
    }
    func cash(_ g: Game, _ b: Business, _ x: Cask) -> Int { jsRound(pool(g, b, g.bizMarket()) * 0.36 * worth(g, b, x)) }
    override func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        let L = b.cel.cask.filter { $0.sell }, all = L.reduce(0.0) { $0 + worth(g, b, $1) * (luck ? Double(g.ri(90,110)) / 100 : 1) }
        let rev: Double = pool(g, b, M) * 1.08 * pow(all / 3, 0.58), keep = Double(b.cel.cask.count - L.count)
        return WaySum(rev: rev, cogs: rev * 0.13 + keep * g.bizK(b) * 0.004, rows: [["Batches sold", L.top { worth(g, b, $0) }.map { "\(L.count) · best: \($0.n)" } ?? "None"]])
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: inout WaySum, _ rows: inout [[String]]) -> Double {
        let D = D(g), K = styles(g).keys, L = b.cel.cask.filter { $0.sell }, wild = D["wild"].ints
        let word = L.isEmpty ? -4 : L.reduce(0.0) { $0 + Double($1.q - 52) / 7 + (old(g, $1) - 1) * 2 } / Double(L.count)
        b.cel.cask.removeAll { $0.sell }; for i in b.cel.cask.indices { b.cel.cask[i].age += 1 }
        let ripe = b.cel.cask.filter { $0.age == peak(g, $0) && peak(g, $0) > 1 }; if !ripe.isEmpty { rows.append(["At its best now", ripe.prefix(2).map { $0.n }.joined(separator: ", ")]) }
        b.cel.fame = clamp(jsRound(Double(b.cel.fame) * 0.93)); b.cel.made = 0; b.cel.hot = b.cel.next; b.cel.next = g.pickS(K); b.cel.sky = wild.count == 2 ? g.ri(wild[0], wild[1]) : g.ri(45,75)
        if b.cel.sky >= 88, let t = D["sky"].stringOpt { rows.append([t, "The best in a decade"]) }
        return word
    }
    override func manage(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        let K = styles(g).keys, quick = K.filter { style(g, $0)["peak"].int <= 1 }, n = jsRound(g.bizK(b) * W(g)["grade"][1][1].double * 1.1)
        for i in b.cel.cask.indices { let k = peak(g, b.cel.cask[i]); if k > 0 && b.cel.cask[i].age >= k { b.cel.cask[i].sell = true } }
        while b.cel.made < vats(b) && b.cel.cask.filter({ !$0.sell }).count < room(b) && Double(b.capital) > Double(n) * 1.5 {
            let s = g.ch(0.2) && b.cel.cask.count < room(b) - 2 ? g.pickS(K) : g.pickS(quick); _ = buy(g, &b, n); b.cel.made += 1
            var x = batch(g, &b, s, 1); x.sell = style(g, s)["peak"].int <= 1; b.cel.cask.append(x)
        }
    }
    override func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [("Tasting fame", b.way?.cellar?.fame)] }
    override func nudge(_ b: inout Business, _ n: Int) { b.cel.fame = clamp(b.cel.fame + n) }
    override func moreWords(_ g: Game, _ b: Business) -> [String: String] { let x = b.cel.cask.top { Double($0.age) }; return ["old": x?.n ?? "the oldest barrel", "cask": x?.id ?? ""] }
    override func also(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) { if e["lose"].bool { b.cel.cask.removeAll { $0.id == w["cask"] } } }
    func age(_ x: Cask) -> String { x.age > 0 ? years(x.age) + " old" : "Made this year" }
    func word(_ g: Game, _ x: Cask) -> String { let d = peak(g, x) - x.age; return d > 0 ? "best in " + years(d) : d == 0 ? "at its best" : "past its best" }
    func odds(_ g: Game, _ x: Cask) -> Double { max(0.04, min(0.9, Double(x.q) / 100 * 0.75 - 0.12 + min(0.2, Double(x.age) * 0.025) + Double(g.c.st.charm - 50) / 500)) }

    override func rows(_ g: Game, _ b: Business) -> [Block] {
        let p = b.cel, D = D(g), left = vats(b) - p.made, on = p.cask.filter { $0.sell }.count, done = g.yrCount("bizmedal") > 0
        var L: [Block] = [.section(D["sec"].stringOpt ?? "The cellar"), row("new", "Start a Batch…", left > 0 ? "\(left) of \(vats(b)) vats empty" : "Every vat is full this year", "spark", style(g, p.hot)["art"].string, off: left == 0)]
        L.append(go("cask", "The Cellar", "\(p.cask.count) of \(room(b)) places · \(on) for sale this year", "box", D["art"].string))
        L.append(row("taste", "Tasting Contest", done ? "Done for this year" : "Medals make a batch worth 30% more", "star", "medal_gold", off: done))
        L.append(row("want", "What People Drink", style(g, p.hot)["n"].string + " this year", "people", "chart_arrow"))
        if let t = D["sky"].stringOpt { L.append(row("sky", t, p.sky >= 75 ? "A great year" : p.sky >= 50 ? "A decent year" : "A poor year", "sun", D["skyArt"].stringOpt ?? "sun", bar: p.sky)) }
        return L
    }
    override func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        let p = b.cel, L = p.cask.ranked { ($0.sell ? 10000 : 0) + Double($0.age) }, on = L.filter { $0.sell }, off = L.filter { !$0.sell }
        func one(_ x: Cask) -> Block { let S = style(g, x.s); return row("cask|" + x.id, x.n, "\(age(x)) · \(word(g, x)) · quality", "cup", S["art"].string, t2: "(\(S["n"].string))", bar: x.q) }
        var out: [Block] = [.card(nil, [.fact("Room used", "\(p.cask.count) of \(room(b))"), .quiet("What you mark for sale leaves at the end of the year. The rest gets a year older.")])]
        if !on.isEmpty { out += [.section("Going on sale")] + on.map(one) }
        if !off.isEmpty { out += [.section("Getting older")] + off.map(one) }
        return GamePage("The Cellar", L.isEmpty ? out + [.card(nil, [.text("Empty. Even the spider left.")])] : out)
    }
    override func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? {
        let p = b.cel, D = D(g), S = styles(g), K = g.bizK(b), G = W(g)["grade"].array, i = p.cask.firstIndex { $0.id == a }, full = p.cask.count >= room(b), fam = ("Tasting fame", p.fame)
        switch op {
        case "new":
            if p.made >= vats(b) { return g.bizNo("Every vat is full this year.") }
            let sky = D["sky"].stringOpt.map { "\($0): \(p.sky)/100." } ?? "What goes in decides how good it can get."
            return g.bizAsk("Start a batch", "\(S[p.fav]["n"].string) is your specialty. " + sky, [("Popular now", S[p.hot]["n"].string), ("Room", "\(p.cask.count) of \(room(b))"), bank(b)], [("Make it", "pl_newDo"), no],
                forms: [FormPick("What", S.values.map { $0["n"].string + " · " + ($0["peak"].int > 1 ? "best at \($0["peak"].int) years" : "drink it young") }, val: S.keys.firstIndex(of: p.fav)),
                        FormPick(D["grain"].stringOpt ?? "Ingredients", G.map { "\($0[0].string) · \(Fmt.money(jsRound(K * $0[1].double)))" }, val: 1), FormPick("Then", ["Sell it this year", "Let it get older"])],
                warn: full ? "The cellar is full. You can only make something to sell this year." : "")
        case "newDo":
            let s = S.keys[safeIdx: v.first ?? -1] ?? p.fav, grade = max(0, min(2, v[safeIdx: 1] ?? 1)), sell = v[safeIdx: 2] != 1
            if p.made >= vats(b) { return g.bizNo("Every vat is full this year.") }
            if !sell && full { return g.bizNo("There's no room to keep anything. Sell something first.") }
            if let r = buy(g, &b, jsRound(K * G[grade][1].double)) { return r }
            var y = batch(g, &b, s, grade); y.sell = sell; b.cel.made += 1; b.cel.cask.append(y)
            return g.bizDone(y.n, "A new \(low(S[s]["n"].string)). Quality \(y.q)/100." + (sell ? " It goes on sale this year." : " It goes to the back of the cellar, in the dark, to think."))
        case "cask", "flip", "sip":
            guard let i else { return g.bizNo("That one is gone.") }
            let x = p.cask[i], T = S[x.s]
            if op == "flip" { b.cel.cask[i].sell = !x.sell; return g.bizDone(x.sell ? "Back to the dark" : "For sale", x.n + (x.sell ? " stays in the cellar another year." : " goes on sale this year.")) }
            if op == "sip" {
                if g.yrCount("bizsip") > 0 { return g.bizNo("One glass a year. It's a business, not a hobby.") }
                g.yrBump("bizsip"); g.add("mood", x.q >= 60 ? 4 : -2)
                return g.bizDone("Cheers", x.q >= 85 ? "You sat down. You called your mother. It's that good. Mood +4." : x.q >= 60 ? "Lovely. You had to check that it's yours. Mood +4." : "It tastes like a wet dog's diary. Mood −2.")
            }
            var L = [("Age", "\(age(x)), \(word(g, x))"), ("Sells for about", Fmt.money(cash(g, b, x)))], later = x; later.age = max(x.age + 1, T["peak"].int)
            if T["peak"].int > x.age { L.append(("At its best, about", Fmt.money(cash(g, b, later)))) }
            if let m = x.medal { L.append(("Medal", m)) }
            return g.bizAsk(x.n, T["about"].string, L, [(x.sell ? "Keep it instead" : "Sell it this year", "pl_flip|" + x.id), ("Drink a glass yourself", "pl_sip|" + x.id), back], meters: [("Quality", x.q)], art: art(T["art"].string))
        case "taste", "tasteDo":
            let L = Array(p.cask.filter { $0.medal == nil }.ranked { Double($0.q) }.prefix(5)), n = jsRound(K * 0.008)
            if g.yrCount("bizmedal") > 0 { return g.bizNo("One contest a year.") }
            if L.isEmpty { return g.bizNo("You have nothing to enter.") }
            if op == "taste" { return g.bizAsk("Tasting contest", "Twelve judges, one bucket. Quality matters most, and age helps.", [("Entry", Fmt.money(n)), ("A medal", "That batch sells for 30% more, tasting fame +12")], [("Enter it", "pl_tasteDo"), no], meters: [fam], forms: [FormPick("Which one", L.map { "\($0.n) · \(pct(odds(g, $0))) for a medal" })]) }
            let q = L[safeIdx: v.first ?? 0] ?? L[0]; if let r = buy(g, &b, n) { return r }
            g.yrBump("bizmedal")
            if !g.ch(odds(g, q)) { b.cel.fame = clamp(p.fame - 2); return g.bizNo("A judge wrote \"wet\" next to \(q.n). Tasting fame −2.") }
            let medal = q.q >= 80 ? "Gold" : "Silver"; if let k = p.cask.firstIndex(where: { $0.id == q.id }) { b.cel.cask[k].medal = medal }
            b.cel.fame = clamp(p.fame + 12); g.bizBrand(&b, 6); return g.bizDone(medal + " medal", "The judges didn't use the bucket. \(q.n) now sells for 30% more. Tasting fame +12, brand +6.")
        case "want":
            return g.bizAsk("What people drink", "Tastes change every year. Whatever is popular sells for a quarter more.", [("Popular now", S[p.hot]["n"].string), ("Next year may favor", S[p.next]["n"].string), ("Your specialty", S[p.fav]["n"].string + ", quality +6")], [back], meters: [("Demand", demand(g)), fam])
        case "sky" where D.has("sky"):
            let t = D["sky"].string; return g.bizAsk(t, p.sky >= 75 ? D["good"].string : p.sky >= 50 ? "A decent year. Nobody will write a song about it." : D["poor"].string, [("What it means", "Quality \(Fmt.signed(jsRound(Double(p.sky - 60) * 0.22))) for everything you make this year")], [back], meters: [(t, p.sky)])
        default: return nil
        }
    }
    override func tip(_ g: Game, _ b: Business) -> String {
        let p = b.cel, left = vats(b) - p.made
        if let x = p.cask.first(where: { !$0.sell && $0.age > peak(g, $0) }) { return "\(x.n) is past its best. Sell it before it turns to vinegar." }
        if p.sky >= 80 { return "This is a great year. Make the best you can, and keep some." }
        if !p.cask.contains(where: { $0.sell }) { return "Nothing is for sale this year. You'll have no income." }
        if left > 0 { return "You still have \(left) empty vat\(s(left)) this year." }
        return p.cask.count < 5 ? "Lay down something slow. In ten years you'll thank yourself." : "Enter your best batch in the tasting contest. Medals sell."
    }
    override func test(_ g: Game, _ b: inout Business, _ k: String) -> String {
        switch k {
        case "ripe": for i in b.cel.cask.indices { b.cel.cask[i].age += 5 }; return "The dust is real."
        case "great": for i in b.cel.cask.indices { b.cel.cask[i].q = 99 }; return "Everything tastes like heaven."
        case "sky": b.cel.sky = 98; return "Conditions: 98/100."
        case "again": b.cel.made = 0; g.c.yr.uses = nil; return "You can make more this year."
        default: return "That isn't available."
        }
    }
}
