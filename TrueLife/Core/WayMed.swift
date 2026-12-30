import Foundation

// Medicine, treatments and devices: three-phase trials, patents that run out, and what people can pay. Mirrors WAY.med in web/src/work.js.

/// An idea, or a trial under way. `w` is what it's for, `ph` the phase (0 to 2), `care` extra careful.
public struct MedTrial: Codable, Equatable { public var id: String, n: String, w: String, size: Double, odds: Double, x: String, ph = 0, care = false }
/// What's in the shops. `pat` is years of patent left, `price` how greedy you are (0 to 2).
public struct MedDrug: Codable, Equatable { public var id: String, n: String, w: String, size: Double, pat: Int, price: Int, bad: Bool? = nil, again: Bool? = nil }
public struct MedRun: Codable, Equatable {
    public var labs = 2, trust = 55, pipe: [MedTrial] = [], meds: [MedDrug] = [], ideas: [MedTrial] = [], used: [String] = []
    /// Trials that ended this year and wait for a decision, and the one a prompt is about.
    public var won: [MedTrial]? = nil, lost: [MedTrial]? = nil, star: MedTrial? = nil
}
extension Business {
    var med: MedRun { get { way?.med ?? MedRun() } set { way?.med = newValue } }
}

final class BizMed: BizWay {
    override var way: String { "med" }
    func phase(_ g: Game) -> [JSON] { W(g)["ph"].array }
    func prices(_ g: Game) -> [JSON] { W(g)["price"].array }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) {
        b.med = MedRun(meds: D(g)["old"].array.prefix(2).map { MedDrug(id: g.uid6(), n: $0[0].string, w: $0[1].string, size: 0.42, pat: 0, price: 1) })
        b.med.ideas = cast(g, b); b.med.pipe.append(b.med.ideas.removeFirst())
    }
    func cast(_ g: Game, _ b: Business) -> [MedTrial] {
        let p = b.med, I = D(g)["ills"].array, busy = p.used + p.pipe.map { $0.w } + p.meds.map { $0.w }; var L: [MedTrial] = []
        while L.count < 4 {
            let F = I.filter { x in !L.contains { $0.w == x[0].string } }, G = F.filter { !busy.contains($0[0].string) }; guard let x = g.pick(G.isEmpty ? F : G) else { break }
            L.append(MedTrial(id: g.uid6(), n: title(g, b, L), w: x[0].string, size: dbl(x[1]), odds: dbl(x[2]), x: x[3].string))
        }
        return L.ranked { -$0.size }
    }
    func title(_ g: Game, _ b: Business, _ L: [MedTrial]) -> String {
        let used = L.map { $0.n } + b.med.pipe.map { $0.n } + b.med.meds.map { $0.n }, A = D(g)["a"].strings, Z = D(g)["z"].strings, one = { () -> String in let a = g.pickS(A); return a + g.pickS(Z) }
        for _ in 0..<30 { let n = one(); if !used.contains(n) { return n } }
        return one()
    }
    /// The chance that it gets through its phase.
    func pass(_ g: Game, _ b: Business, _ x: MedTrial, _ ph: Int? = nil) -> Double {
        let crew: Double = (g.cineCrew(b, D(g)["maker"].string) - 55) / 330 + gearD(b, "lab") * 0.035
        return max(0.08, min(0.95, phase(g)[ph ?? x.ph][2].double * x.odds + crew + Double(g.bizUp(b) - 55) / 600 + Double(g.bizBrain(b) - 24) / 600 + (x.care ? 0.08 : 0)))
    }
    func all(_ g: Game, _ b: Business, _ x: MedTrial) -> Double { (x.ph..<3).reduce(1.0) { $0 * pass(g, b, x, $1) } }
    func earn(_ g: Game, _ b: Business, _ m: MedDrug) -> Double { m.size * prices(g)[m.price][1].double * (m.pat > 0 ? 1 : 0.32) * (1 + Double(b.med.trust - 55) / 260) }
    func costs(_ g: Game, _ x: MedTrial) -> Double { phase(g)[x.ph][1].double * (x.care ? 1.4 : 1) }
    override func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        let L = b.med.meds.map { m in (m.n, earn(g, b, m) * (luck ? Double(g.ri(92,108)) / 100 : 1)) }.ranked { $0.1 }, t: Double = L.reduce(0.0) { $0 + $1.1 }
        let rev: Double = pool(g, b, M) * 0.98 * pow((t + 0.16) / 0.42, 0.55) * (1 + gearD(b, "sales") * 0.04)
        return WaySum(rev: rev, cogs: rev * 0.2 + g.bizK(b) * b.med.pipe.reduce(0.0) { $0 + costs(g, $1) }, rows: [["Best seller", L.first?.0 ?? "None"]])
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: inout WaySum, _ rows: inout [[String]]) -> Double {
        var p = b.med, word = 0.0; let P = prices(g)
        for i in p.meds.indices {
            let m = p.meds[i], q = P[m.price][2].double
            if m.pat > 0 { p.meds[i].pat -= 1; if m.pat == 1 { rows.append(["Patent over", "Everybody can make \(m.n) now"]) } }
            word += q * 0.25 * m.size; p.trust = clamp(jsRound(Double(p.trust) + q * 0.22 * min(1, m.size)))
        }
        for var x in p.pipe {
            let i = p.pipe.firstIndex { $0.id == x.id } ?? 0
            if g.ch(pass(g, b, x)) { x.ph += 1; if x.ph >= 3 { p.pipe.remove(at: i); p.won = (p.won ?? []) + [x] } else { p.pipe[i] = x; rows.append([x.n, "Passed. Now in phase \(x.ph + 1)"]) } }
            else { p.pipe.remove(at: i); if x.ph == 2 { p.lost = (p.lost ?? []) + [x] } else { rows.append([x.n, x.ph > 0 ? "It did nothing at all" : "It turned people a bit blue"]) } }
        }
        let few = p.meds.count < 3; p.meds = Array(p.meds.filter { $0.pat > 0 || $0.size >= 0.3 || few }.suffix(9))
        for i in p.meds.indices where p.meds[i].pat == 0 { p.meds[i].size = max(0.3, Double(jsRound(p.meds[i].size * 92)) / 100) }
        p.trust = clamp(jsRound(Double(p.trust) + Double(55 - p.trust) * 0.06)); b.med = p; b.med.ideas = cast(g, b); return word + Double(p.trust - 55) / 12
    }
    override func manage(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        while b.med.pipe.count < b.med.labs && Double(b.capital) > g.bizK(b) * 0.12 {
            guard let x = b.med.ideas.top({ all(g, b, $0) * $0.size.squareRoot() }) else { break }
            enlist(&b, x)
        }
        if b.run == true || g.c.prison != nil { for x in b.med.won ?? [] { sell(g, &b, x, 1) }; b.med.won = nil; b.med.lost = nil }
    }
    func enlist(_ b: inout Business, _ x: MedTrial) { b.med.ideas.removeAll { $0.id == x.id }; b.med.used = Array((b.med.used + [x.w]).suffix(8)); b.med.pipe.append(x) }
    func sell(_ g: Game, _ b: inout Business, _ x: MedTrial, _ price: Int) { b.med.meds.append(MedDrug(id: x.id, n: x.n, w: x.w, size: x.size, pat: W(g)["years"].int, price: price)) }
    override func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [("Public trust", b.way?.med?.trust)] }
    override func nudge(_ b: inout Business, _ n: Int) { b.med.trust = clamp(b.med.trust + n) }
    override func moreWords(_ g: Game, _ b: Business) -> [String: String] { let p = b.med; return ["med": p.star?.n ?? p.meds.first?.n ?? "the new one", "ill": p.star?.w ?? p.meds.first?.w ?? "it", "patient": D(g)["who"].string] }
    override func assets(_ g: Game, _ b: Business) -> Int { jsRound(b.med.pipe.reduce(0.0) { $0 + [0.02, 0.06, 0.14][$1.ph] * $1.size } * g.bizK(b)) }
    override func moreOpen(_ g: Game, _ b: Business) -> Double { 0.05 * Double(max(0, b.med.labs - 2)) }
    override func also(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) {
        guard var x = b.med.star else { return }
        for (i, k) in ["cheap", "fair", "greedy"].enumerated() where e[k].bool { sell(g, &b, x, i) }
        if e["bury"].bool { b.med.meds.append(MedDrug(id: x.id, n: x.n, w: x.w, size: x.size * 0.8, pat: 9, price: 1, bad: true)) }
        if e["retry"].bool && b.med.pipe.count < b.med.labs { x.ph = 1; x.odds *= 1.05; b.med.pipe.append(x) }
    }
    func offer(_ g: Game, _ b: Business, _ x: MedTrial) -> Int { jsRound(g.bizK(b) * [0.012, 0.07, 0.17][x.ph] * x.size.squareRoot() * x.odds) }
    override func first(_ g: Game) -> Bool {
        guard let p = g.c.biz?.med else { return false }
        if let x = p.won?.first { g.c.biz?.med.won?.removeFirst(); g.c.biz?.med.star = x; return show(g, 0) }
        if let x = p.lost?.first { g.c.biz?.med.lost?.removeFirst(); g.c.biz?.med.star = x; return show(g, 1) }
        return false
    }

    override func rows(_ g: Game, _ b: Business) -> [Block] {
        let p = b.med, a = D(g)["art"].string, free = p.labs - p.pipe.count; var L: [Block] = [.section("The labs")]
        for x in p.pipe { L.append(row("trial|" + x.id, x.n, "For \(x.w) · phase \(x.ph + 1) of 3 · chance", "pill", a, bar: jsRound(pass(g, b, x) * 100))) }
        L.append(free > 0 ? go("ideas", "Start a Trial…", "\(free) empty lab\(s(free))", "spark", "microscope") : go("ideas", "Next Year's Ideas", "Every lab is busy", "spark", "microscope"))
        L.append(row("lab", "Build Another Lab", "\(p.labs) now", "home", "tl26_097", off: p.labs >= 8)); L.append(.section("In the shops"))
        for m in p.meds { L.append(row("med|" + m.id, m.n, "For \(m.w) · " + (m.pat > 0 ? years(m.pat) + " of patent left" : "anyone can copy it"), "pill", a, bar: min(100, jsRound(earn(g, b, m) * 45)))) }
        let say = p.trust >= 75 ? "People name babies after you" : p.trust >= 50 ? "People trust you" : p.trust >= 30 ? "People read the small print" : "People throw tomatoes"
        return L + [row("trust", "Public Trust", say, "heart", "handshake", bar: p.trust)]
    }
    override func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        guard id == "ideas" else { return nil }
        let p = b.med
        return GamePage("Start a Trial", [.card(nil, [.fact("Labs in use", "\(p.pipe.count) of \(p.labs)"), .quiet("Three phases, a year each. Most ideas fail, so have more than one. The bar is the chance it makes it all the way.")])] + p.ideas.map { x in
            let size = x.size >= 2.4 ? "it would change everything" : x.size >= 1.4 ? "a big market" : x.size >= 0.8 ? "a decent market" : "a small market"
            return row("idea|" + x.id, x.n, "For \(x.w) · \(size)", "pill", D(g)["art"].string, bar: jsRound(all(g, b, x) * 100)) })
    }
    override func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? {
        let p = b.med, K = g.bizK(b), P = phase(g), Q = prices(g), idea = p.ideas.first { $0.id == a }, m = p.meds.first { $0.id == a }, full = p.pipe.count >= p.labs
        switch op {
        case "idea":
            guard let i = idea else { return g.bizNo("Somebody else is working on it now.") }
            return g.bizAsk(i.n, i.x, [("For", i.w), ("Phase 1 costs", Fmt.money(jsRound(K * P[0][1].double))), ("All three", Fmt.money(jsRound(K * P.reduce(0.0) { $0 + $1[1].double }))), ("Chance it gets there", pct(all(g, b, i)))],
                full ? [back] : [("Start the trial", "pl_ideaDo|" + a), ("Start it, extra careful (+40%)", "pl_ideaCare|" + a), no], warn: full ? "Every lab is busy." : "", art: art(D(g)["art"].string))
        case "ideaDo", "ideaCare":
            guard var i = idea, !full else { return g.bizNo("There's no empty lab.") }
            i.care = op == "ideaCare"; enlist(&b, i); return g.bizDone("Volunteers wanted", "Forty people signed up for \(i.n). They were promised a sandwich. You'll know more next year.")
        case "trial", "give", "stop":
            guard let x = p.pipe.first(where: { $0.id == a }) else { return g.bizNo("That trial is over.") }
            let n = offer(g, b, x)
            if op == "trial" { return g.bizAsk(x.n, x.x, [("For", x.w), ("Now", P[x.ph][0].string), ("Costs this year", Fmt.money(jsRound(K * costs(g, x)))), ("Chance it passes", pct(pass(g, b, x)))], [("Sell the research · \(Fmt.money(n))", "pl_give|" + a), ("Stop the trial", "pl_stop|" + a), back], meters: [("Phase", (x.ph + 1) * 33)]) }
            b.med.pipe.removeAll { $0.id == a }; if op == "stop" { return g.bizDone("Stopped", "The volunteers kept the T-shirts.") }
            b.capital += n; return g.bizDone("Sold", "A rival paid \(Fmt.money(n)) for \(x.n) and asked nine questions you'd rather not answer.")
        case "lab", "labDo":
            let n = jsRound(K * 0.07); if p.labs >= 8 { return g.bizNo("There are no scientists left. You have all of them.") }
            if op == "lab" { return g.bizAsk("Build another lab", "One more trial at the same time.", [("Labs now", "\(p.labs)"), ("Cost", Fmt.money(n)), bank(b)], [("Build it", "pl_labDo"), no]) }
            if let r = pay(g, &b, n) { return r }
            b.med.labs += 1; return g.bizDone("A new lab", "White walls, white coats, one forbidden coffee machine.")
        case "med":
            guard let m else { return g.bizNo("You don't make that any more.") }
            let q = Q[m.price][2].double, paint = m.pat > 0 && m.pat <= 3 && m.again != true
            return g.bizAsk(m.n, "For \(m.w).", [("Price", Q[m.price][0].string), ("Patent", m.pat > 0 ? "\(m.pat) more years" : "Over"), ("What the price does", q > 0 ? "People love you for it" : q < 0 ? "Some people go without" : "Nobody writes songs about it")] + (paint ? [("A new color", "4 more years of patent · " + Fmt.money(jsRound(K * 0.04)))] : []),
                [("Set the price", "pl_medDo|" + a)] + (paint ? [("Change the color", "pl_color|" + a)] : []) + [back], forms: [FormPick("Price", Q.map { "\($0[0].string) · \(pct($0[1].double))" }, val: m.price)])
        case "medDo":
            guard let m, let i = p.meds.firstIndex(where: { $0.id == a }) else { return g.bizNo("You don't make that any more.") }
            let n = max(0, min(2, v.first ?? m.price)), up = n - m.price; if up == 0 { return g.bizNo("The price stays.") }
            b.med.meds[i].price = n; b.med.trust = clamp(p.trust - up * 5); g.add("karma", -up * 4)
            return g.bizDone("New price", up > 0 ? "Your accountant smiled. Your pharmacist didn't. Trust −\(up * 5), karma −\(up * 4)." : "Somebody's grandmother sent you a pie. Trust +\(-up * 5), karma +\(-up * 4).")
        case "color":
            guard let m, let i = p.meds.firstIndex(where: { $0.id == a }), m.again != true, m.pat > 0, m.pat <= 3 else { return g.bizNo("The patent office saw through that one.") }
            if let r = buy(g, &b, jsRound(K * 0.04)) { return r }
            b.med.meds[i].again = true; b.med.meds[i].pat += 4; b.med.trust = clamp(p.trust - 6); g.add("karma", -4)
            return g.bizDone("It's blue now", "\(m.n) is officially brand new. Four more years. Trust −6, karma −4.")
        case "trust":
            return g.bizAsk("Public trust", "People forgive a lot from someone who made their dad better.", [("What helps", "Prices people can pay, honesty"), ("What hurts", "Prices they can't"), ("What it does", "Trusted companies sell more")], [("Give some away for free", "pl_free"), back], meters: [("Trust", p.trust)])
        case "free":
            if g.yrCount("bizfree") > 0 { return g.bizNo("You've already done that this year.") }
            if let r = buy(g, &b, jsRound(K * 0.02)) { return r }
            g.yrBump("bizfree"); b.med.trust = clamp(p.trust + 11); g.add("karma", 6); return g.bizDone("Boxes on a truck", "A whole town got better. They named a bench after you. Trust +11, karma +6.")
        default: return nil
        }
    }
    override func tip(_ g: Game, _ b: Business) -> String {
        let p = b.med
        if p.pipe.count < p.labs { return "You have an empty lab. Most trials fail, so start several." }
        if p.trust < 35 { return "People don't trust you. Lower a price or give something away." }
        if !p.meds.contains(where: { $0.pat > 3 }) && p.labs < 4 { return "You're living off old medicine. Build another lab." }
        if let m = p.meds.first(where: { $0.pat > 0 && $0.pat <= 3 }) { return m.n + " loses its patent soon. Have the next one ready." }
        return p.pipe.contains { $0.ph == 2 } ? "Something is in phase 3. Keep the lab spotless." : "Patience. It takes three years to find out you were wrong."
    }
    override func test(_ g: Game, _ b: inout Business, _ k: String) -> String {
        switch k {
        case "win", "fail":
            b.med.star = b.med.ideas.first; b.med.pipe = Array(b.med.pipe.prefix(1)); let x = b.med.star.map { [$0] } ?? []
            b.med.won = k == "win" ? x : []; if k == "fail" { b.med.lost = x }; alarm(g, &b); return k == "win" ? "It works!" : "It doesn't work."
        case "luck": for i in b.med.pipe.indices { b.med.pipe[i].odds = 2.5 }; for i in b.med.ideas.indices { b.med.ideas[i].odds = 2.5 }; return "They can't fail. Nearly."
        case "end": for i in b.med.meds.indices { b.med.meds[i].pat = 0 }; return "Everybody can copy you."
        default: return "That isn't available."
        }
    }
}
