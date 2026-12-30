import Foundation

// Record labels and publishers: find nobodies, sign them, pay for their work and hope one breaks out before the contract ends. Mirrors TAL in web/src/work.js.

public struct TalWork: Codable, Equatable { public var t: String, q: Int, rev: Int, age: Int, film: Bool? = nil }
public struct TalPlan: Codable, Equatable { public var t: String, money: String, how: String, boss: Bool? = nil }
/// Somebody in the pile or under contract. `off` is how wrong your first guess is, `cut` their share of sales, `left` years on the contract.
public struct TalAct: Codable, Equatable {
    public var id: String, name: String, g: String, talent: Int, off: Double, line: String, fans: Int, ego: Int, mood = 70
    public var heard: Bool? = nil, left = 0, cut = 0.0, buzz = 0, works: [TalWork] = [], proj: TalPlan? = nil
    /// Age of their last release and last tour, and whether that release was rushed.
    public var last: Int? = nil, tour: Int? = nil, rush: Bool? = nil
}
public struct TalSale: Codable, Equatable { public var t: String, n: String, q: Int, rev: Int }
public struct TalLast: Codable, Equatable { public var rev: Int, old: Int, cost: Int, list: [TalSale] }
public struct TalRun: Codable, Equatable {
    /// `back` is what old releases still bring in each year, `due` whose contracts just ran out, `star` who a prompt is about.
    public var style: String, acts: [TalAct] = [], pool: [TalAct] = [], room = 0, reach = 0, hot: String, next: String, back = 0, boss = true
    public var used: [String] = [], due: [String] = [], last: TalLast? = nil, star = "", mine: Int? = nil
}
struct TalRow { var a: TalAct, w: TalPlan, q: Int, d: Double, fee: Double, rev = 0.0 }

extension Game {
    var talT: JSON { T("TAL") }
    func talK(_ b: Business) -> JSON { talT["kind"][b.ind] }
    func talRun(_ b: Business) -> TalRun { b.tal ?? TalRun(style: "", hot: "", next: "") }
    func talAct(_ b: Business, _ id: String) -> TalAct? { b.tal?.acts.first { $0.id == id } }
    func talSet(_ b: inout Business, _ a: TalAct) { if let i = b.tal?.acts.firstIndex(where: { $0.id == a.id }) { b.tal?.acts[i] = a } }
    func talGen(_ b: Business, _ g: String) -> JSON { let G = talK(b)["genres"], x = G[g]; return x.isNull ? G.values[0] : x }
    func talSlots(_ b: Business) -> Int { talT["slots"][b.tal?.room ?? 0].int }
    func talGear(_ b: Business, _ k: String) -> Int { k == "room" ? b.tal?.room ?? 0 : b.tal?.reach ?? 0 }
    func talOne(_ b: Business) -> String { let w = talK(b)["work"].string; return (w.hasPrefix("a") ? "an " : "a ") + w }
    /// How well you judge a stranger: your know-how and the people you pay to listen.
    func talEar(_ b: Business) -> Int { jsRound(Double(bizBrain(b)) * 0.5 + cineCrew(b, talK(b)["ear"].string) * 0.5) }
    func talGuess(_ b: Business, _ x: TalAct) -> Int { x.heard == true ? x.talent : clamp(jsRound(Double(x.talent) + x.off * Double(105 - talEar(b)) * 0.55)) }
    func talWord(_ n: Int) -> String { n >= 80 ? "A star, probably" : n >= 62 ? "Very promising" : n >= 42 ? "Not bad at all" : n >= 25 ? "Needs work" : "Oh dear" }
    func talNew(_ b: Business) -> TalAct {
        let K = talK(b), t = clamp(jsRound(Double(ri(8,92) + ri(8,98)) / 2))
        return TalAct(id: uid6(), name: pickS(Game.actorFirst) + " " + pickS(Game.actorLast), g: pickS(K["genres"].keys), talent: t, off: Double(ri(-100,100)) / 100, line: pickS(K["lines"].strings), fans: ri(0,8), ego: ri(10,85))
    }
    func talPool(_ b: Business) -> [TalAct] {
        var L = (0..<5).map { _ in talNew(b) }, used = Set<String>()
        for i in L.indices { for _ in 0..<20 where used.contains(L[i].line) { L[i].line = pickS(talK(b)["lines"].strings) }; used.insert(L[i].line) }
        return L
    }
    func talStart(_ b: inout Business, _ pick: Int) {
        let G = talK(b)["genres"].keys, g = G[safeIdx: pick] ?? G[0]; var p = TalRun(style: g, hot: pickS(G), next: pickS(G))
        for n in 0...1 { var a = talNew(b); a.g = n == 1 ? pickS(G) : g; a.talent = ri(42,60); a.fans = ri(15,32); a.left = 3 + n; a.cut = 0.14; a.buzz = 20; a.heard = true; p.acts.append(a) }
        p.pool = talPool(b); b.tal = p
    }
    func talName(_ b: inout Business) -> String {
        let W = talK(b)["titles"], used = b.tal?.used ?? []; var t = ""
        for _ in 0..<60 { t = pickS(W[0].strings) + " " + pickS(W[1].strings); if !used.contains(t) { break } }
        b.tal?.used = Array((used + [t]).suffix(60)); return t
    }
    /// How good the next one should turn out, before luck.
    func talHope(_ b: Business, _ a: TalAct, _ w: TalPlan) -> Double {
        let base: Double = Double(a.talent) * 0.62 + cineCrew(b, talK(b)["maker"].string) * 0.14 + talT["money"][w.money][2].double + Double(a.mood - 50) * 0.12
        var more = Double(talGear(b, "room") * 3 + 4 + (w.how == "own" ? 3 : w.how == "safe" ? -2 : 0))
        if a.last == c.age - 1 && a.rush == true { more -= 7 }; if a.tour == c.age { more -= 6 }
        return base + more
    }
    func talPull(_ b: Business, _ a: TalAct, _ w: TalPlan, _ q: Double) -> Double {
        let good: Double = (0.12 + pow(q / 100, 2.4) * 1.7) * (0.55 + Double(a.buzz) / 100 * 0.95) * (0.5 + Double(a.fans) / 100 * 1.5)
        return good * (a.g == b.tal?.hot || w.how == "hot" ? 1.3 : 1) * (a.g == b.tal?.style ? 1.1 : 1)
    }
    func talPot(_ b: Business, _ M: BizMarket) -> Double { bizPool(b, M) * bizRunWell(b) * 0.8 * (0.87 + Double(bizUp(b)) / 100 * 0.25) * (1 + 0.07 * Double(talGear(b, "reach"))) }
    /// One hit pays for a lot of flops, but every new one adds a little less.
    func talSales(_ b: Business, _ M: BizMarket, _ L: inout [TalRow]) {
        let sum = L.reduce(0.0) { $0 + $1.d }, all = sum > 0 ? talPot(b, M) * pow(sum / 0.8, 0.19) : 0
        for i in L.indices { L[i].rev = sum > 0 ? all * L[i].d / sum : 0 }
    }
    /// Printing, shipping and shops, and what the artist takes.
    func talMoney(_ L: [TalRow]) -> (rev: Double, cost: Double) { L.reduce((0.0, 0.0)) { ($0.0 + $1.rev, $0.1 + $1.rev * (0.14 + $1.a.cut) + $1.fee) } }
    func talFee(_ b: Business, _ w: TalPlan) -> Double { Double(jsRound(bizK(b) * talT["money"][w.money][1].double)) }
    func talTell(_ q: Int) -> (String, String) { q >= 88 ? ("A sensation", "Everyone you know owns it.") : q >= 70 ? ("A hit", "People hum it, quote it and pretend they knew first.") : q >= 50 ? ("It did fine", "Nobody returned it.") : q >= 30 ? ("A quiet one", "Their family bought most of them.") : ("A flop", "It's holding up a table somewhere.") }
    func talSettle(_ b: inout Business, _ M: BizMarket) -> BizTurn {
        let K = talK(b), now = c.age; var rows: [[String]] = []
        // Nobody came to the table last year (prison, a board vote, a sold company): the old deal runs on, so nobody sits idle for years.
        if b.run != true { for a in talRun(b).acts where a.left <= 0 { var x = a; x.left = 1; talSet(&b, x); b.tal?.due.removeAll { $0 == a.id } } }
        if talRun(b).boss || b.run == true { talBoss(&b, &rows) }
        var L: [TalRow] = []
        for a in talRun(b).acts { if let w = a.proj {
            let s = w.how == "safe" ? 6 : w.how == "own" ? 22 : 14, q = clamp(jsRound(talHope(b, a, w) + Double(ri(-s, s))))
            L.append(TalRow(a: a, w: w, q: q, d: talPull(b, a, w, Double(q)) * exp(Double(ri(-35,35)) / 100), fee: talFee(b, w) * (w.boss == true ? 1.15 : 1)))
        } }
        talSales(b, M, &L)
        var p = talRun(b), word = 0.0, back = jsRound(Double(p.back) * 0.72); let old = p.back, m = talMoney(L)
        for r in L { if let i = p.acts.firstIndex(where: { $0.id == r.a.id }) {
            var a = p.acts[i]; let q = r.q, w = r.w
            a.works = Array(([TalWork(t: w.t, q: q, rev: jsRound(r.rev), age: now)] + a.works).prefix(8)); a.rush = a.last == now - 1; a.last = now
            a.fans = clamp(jsRound(Double(a.fans) + Double(q - 42) * 0.42 + Double(a.buzz) * 0.06))
            let glad = (w.how == "own" ? 7 : w.how == "hot" ? -7 : 0) + (q >= 70 ? 6 : q < 35 ? -9 : 0)
            a.mood = clamp(a.mood + glad); a.talent = clamp(a.talent + ri(0,2)); a.proj = nil; p.acts[i] = a
            back += jsRound(r.rev * 0.16); word += Double(q - 48) / 5
            if q >= 88 { _ = publicFameChange(1); tell("biz", "\"\(w.t)\" by \(a.name) is everywhere. \(b.name) has a sensation on its hands.", h: "A sensation", p: 58, tone: "yes", row: ["Sensation", "\"\(w.t)\" by \(a.name)"]) }
        } }
        p.back = back; rows.append([capFirst(K["works"].string) + " released", L.isEmpty ? "None. Nobody made anything" : "\(L.count)"])
        if let top = L.max(by: { $0.rev < $1.rev }) { rows.append(["Biggest seller", "\"\(top.w.t)\" by \(top.a.name) · \(top.q)/100"]) }
        if old > 0 { rows.append(["Old \(K["works"].string) still sell", Fmt.money(old)]) }
        p.last = TalLast(rev: jsRound(m.rev), old: old, cost: jsRound(m.cost), list: L.map { TalSale(t: $0.w.t, n: $0.a.name, q: $0.q, rev: jsRound($0.rev)) })
        for i in p.acts.indices {
            var a = p.acts[i]
            if a.last != now { a.fans = clamp(jsRound(Double(a.fans) * 0.93)); a.mood = clamp(a.mood + 4); a.talent = clamp(a.talent + ri(1,3)) }
            a.buzz = jsRound(Double(a.buzz) * 0.5); a.mood = clamp(a.mood - jsRound(Double(a.ego) / 25) + 1); a.left -= 1
            if a.left <= 0 && !p.due.contains(a.id) { p.due.append(a.id) }
            p.acts[i] = a
        }
        p.hot = p.next; p.next = pickS(K["genres"].keys.filter { $0 != p.hot }); p.pool = talPool(b); b.tal = p
        return BizTurn(rev: jsRound(m.rev) + old, cogs: jsRound(m.cost), word: L.isEmpty ? -4 : word / Double(L.count).squareRoot(), rows: rows)
    }
    /// The person you pay to keep things moving: sensible work for whoever is idle, and a new face when the place looks empty.
    func talBoss(_ b: inout Business, _ rows: inout [[String]]) {
        let K = talK(b), boss = K["boss"].string; var n = 0
        for a in talRun(b).acts where a.proj == nil && a.left > 0 && (a.last != c.age - 1 || a.fans > 30) { var x = a; x.proj = TalPlan(t: talName(&b), money: "mid", how: "safe", boss: true); talSet(&b, x); n += 1 }
        if b.run == true { for id in talRun(b).due { if var a = talAct(b, id) { a.left = 3; a.cut = min(0.34, a.cut + 0.03); talSet(&b, a) } }; b.tal?.due = [] }
        let p = talRun(b)
        if p.acts.count < 2 + (b.run == true ? p.room : 0) && Double(b.capital) > bizK(b) * 0.03, let x = p.pool.max(by: { talGuess(b, $0) < talGuess(b, $1) }) { talSign(&b, x, "fair", 4); rows.append([boss, "Signed \(x.name)"]) }
        if n > 0 { rows.append([boss, "Kept \(n) \(K[n > 1 ? "acts" : "act"].string) busy"]) }
    }
    func talAdvance(_ b: Business, _ x: TalAct, _ o: String) -> Int { jsRound(bizK(b) * talT["offer"][o][1].double * (0.8 + Double(x.fans) / 60)) }
    func talYes(_ b: Business, _ x: TalAct, _ o: String, _ years: Int) -> Double {
        let you: Double = Double(c.st.charm - 50) / 220 + Double(b.brand ?? 0) / 300, them: Double = Double(years - 2) * 0.045 + Double(x.ego) / 500 - 0.04
        return min(0.97, max(0.05, talT["offer"][o][3].double + you - them))
    }
    func talSign(_ b: inout Business, _ x: TalAct, _ o: String, _ years: Int) {
        b.capital -= talAdvance(b, x, o); b.tal?.pool.removeAll { $0.id == x.id }
        var a = x; a.heard = true; a.left = years; a.cut = talT["offer"][o][2].double; a.buzz = 10; a.works = []; a.mood = o == "high" ? 85 : o == "fair" ? 70 : 52
        b.tal?.acts.append(a)
    }
    func talStar(_ b: Business) -> TalAct? { let p = talRun(b); return p.acts.first { $0.id == p.star } ?? p.acts.max { $0.fans < $1.fans } }
    func talLeft(_ a: TalAct) -> String { a.left > 1 ? "\(a.left) years left" : a.left == 1 ? "last year of the contract" : "contract is up" }
    func talBest(_ a: TalAct) -> TalWork? { let L = a.works.filter { $0.film != true }, top = L.map { $0.q }.max(); return L.first { $0.q == top } }
    /// Tours for artists, film rights for authors: whether it can happen, why not, and what it's worth.
    func talExtra(_ b: Business, _ a: TalAct) -> (ok: Bool, why: String, n: Int, w: TalWork?) {
        let E = talK(b)["extra"], K: Double = bizK(b) / Double(max(1, talRun(b).acts.count)) * 1.6, need = E["need"].int, off = E["off"].string
        if b.ind == "recordlabel" { let done = a.tour == c.age, n = jsRound(K * (0.012 + pow(Double(a.fans) / 100, 1.6) * 0.11)); return (!done && a.fans >= need, done ? "They're on the road" : a.fans < need ? off : "About " + Fmt.money(n), n, nil) }
        let w = talBest(a), done = yrCount("bizfilm" + a.id) > 0, good = (w?.q ?? 0) >= need
        return (!done && good, done ? "The studio is thinking" : good ? "\"\(w!.t)\"" : off, w.map { jsRound(K * (0.008 + pow(Double($0.q) / 100, 3) * 0.06)) } ?? 0, w)
    }
    func talAdOdds(_ b: Business, _ x: JSON) -> Double {
        let k = x[3].string; if k.isEmpty { return 1 }
        let n = k == "crew" ? kitCrew(b) : Double(k == "charm" ? c.st.charm : c.st.smarts)
        return min(0.92, max(0.1, 0.58 + (n - 50) / 130))
    }

    // MARK: Buttons
    func talAction(_ b: inout Business, _ op: String, _ arg: String, _ v: [Int]) -> Result {
        let p = talRun(b), K = talK(b), k = bizK(b), bank = ("Company capital", Fmt.money(b.capital))
        func short(_ n: Int) -> Result? { b.capital >= n ? nil : bizNo("The company needs \(Fmt.money(n)).") }
        switch op {
        case "tape", "hear", "sign": return talFind(&b, op, arg, v)
        case "make", "makeDo", "ad", "adDo", "nice", "niceDo", "extra", "extraDo", "drop", "dropDo": return talOnePerson(&b, op, arg, v)
        case "boss":
            return bizAsk(K["boss"].string, "Makes sure nobody sits around. Whoever has nothing to do gets a sensible \(K["work"].string), and an empty office gets a new face.", [("Their cut", "15% on top of each \(K["work"].string)"), ("They never", "Take risks, chase crazes or sell buzz"), ("Right now", p.boss ? "Working for you" : "Not hired")], [(p.boss ? "Let them go" : "Hire them", "pl_bossDo"), ("Never mind", "cancel")])
        case "bossDo": b.tal?.boss = !p.boss; return bizDone(p.boss ? "Gone" : "Hired", p.boss ? "It's all up to you now." : "Nobody will sit around any more.")
        case "own", "ownDo":
            let key = K["skill"].string, s = c.skills[key] ?? 0, n = jsRound(k * 0.012), q0 = clamp(jsRound(Double(s) * 0.72 + Double(c.st.smarts) * 0.1 + Double(p.room * 3 + 4)))
            if (p.mine ?? -9) + 3 > c.age { return bizNo("You need a few years between them. So does everyone else.") }
            if op == "own" { return bizAsk(K["own"].string, "You own the place. Nobody can stop you.", [("Costs", Fmt.money(n)), (K["ownNo"].string, "\(s)/100"), ("Probably", talTell(q0).0), ("If it's good", "Fame, reputation and sales"), ("If it's bad", "Everyone will be very polite")], [("Do it", "pl_ownDo"), ("Never mind", "cancel")], art: "hobby_" + key) }
            if let r = short(n) { return r }
            let q = clamp(q0 + ri(-14,14)), t = talName(&b), r = jsRound(talPot(b, bizMarket()) * pow(Double(q) / 100, 2.6) * (0.2 + Double(fame) / 250))
            b.capital += r - n; b.tal?.mine = c.age; b.tal?.back += jsRound(Double(r) * 0.16); bizBrand(&b, Double(jsRound(Double(q - 45) / 5)))
            if q >= 60 { _ = publicFameChange(jsRound(Double(q - 50) / 10)) }
            add("mood", q >= 50 ? 6 : -4); var x = s; learnTo(&x, 4); c.skills[key] = x; let (h, l) = talTell(q)
            return q >= 45 ? bizDone(h, "\"\(t)\" by you: \(q)/100. \(l) It brought in \(Fmt.money(r)).") : Result(m: "\"\(t)\" by you: \(q)/100. \(l) It brought in \(Fmt.money(r)).", ok: false, title: h, tone: "no")
        case "gear", "gearDo":
            let G = K["gear"][arg], l = talGear(b, arg), n = jsRound(k * talT["up"][l].double); if G.isNull { return bizNo("That isn't available.") }
            let now = G[1][l].string
            if op == "gear" {
                let rows = l >= 3 ? [("Upgrade", "It doesn't get better than this")] : [("Next", G[1][l + 1].string), ("Cost", Fmt.money(n)), ("What it does", arg == "room" ? "Room for \(talT["slots"][l + 1].int) \(K["acts"].string), better \(K["works"].string)" : "7% more sales"), bank]
                return bizAsk(G[0].string, "You have: \(now.prefix(1).lowercased() + now.dropFirst()).", rows, l >= 3 ? [("Back", "cancel")] : [("Upgrade it", "pl_gearDo|" + arg), ("Never mind", "cancel")])
            }
            if l >= 3 { return bizNo("It doesn't get better than this.") }
            if let r = short(n) { return r }
            b.capital -= n; if arg == "room" { b.tal?.room = l + 1 } else { b.tal?.reach = l + 1 }
            return bizDone("Upgraded", "\(G[0].string): \(G[1][l + 1].string).")
        case "crowd": return bizAsk("What people want", "Taste changes every year.", [("The craze this year", talGen(b, p.hot)[0].string), ("Next year may bring", talGen(b, p.next)[0].string), ("You're known for", talGen(b, p.style)[0].string)], [("Back", "cancel")], meters: [("Demand", bizMarket().d[b.ind] ?? 50)])
        case "last":
            guard let L = p.last else { return bizNo("Your first report arrives after a year.") }
            return bizAsk("Last year's releases", "\(Fmt.money(L.rev + L.old)) came in.", L.list.sorted { $0.rev > $1.rev }.prefix(5).map { ($0.t, "\($0.n) · \($0.q)/100 · \(Fmt.money($0.rev))") } + (L.old > 0 ? [("Older " + K["works"].string, Fmt.money(L.old))] : []) + [("Costs and their shares", Fmt.money(L.cost))], [("Back", "cancel")])
        default: return bizNo("That isn't available.")
        }
    }
    /// Finding people.
    private func talFind(_ b: inout Business, _ op: String, _ id: String, _ v: [Int]) -> Result {
        guard let i = b.tal?.pool.firstIndex(where: { $0.id == id }), var x = b.tal?.pool[i] else { return bizNo("Somebody else already signed them.") }
        let p = talRun(b), K = talK(b), full = p.acts.count >= talSlots(b), n = jsRound(bizK(b) * talT["hear"].double), offers = talT["offer"].pairs, years = talT["years"].ints
        let o = v.count > 1 ? offers[safeIdx: v[0]]?.0 ?? "fair" : "fair", y = v.count > 1 && years.contains(v[1]) ? v[1] : 4
        if op == "sign" {
            let cost = talAdvance(b, x, o); if full { return bizNo("You have no room for anyone else. Upgrade, or let someone go.") }
            if b.capital < cost { return bizNo("The company needs \(Fmt.money(cost)).") }
            if !ch(talYes(b, x, o, y)) { b.tal?.pool.remove(at: i); return bizNo("\(x.name) read your offer out loud to their friends, laughed, and signed with somebody else.") }
            talSign(&b, x, o, y); return bizDone("Signed", "\(x.name) signed for \(y) years, and hugged the pen. Now give them something to do.")
        }
        if op == "hear" && x.heard != true { if b.capital < n { return bizNo("The company needs \(Fmt.money(n)).") }; b.capital -= n; x.heard = true; b.tal?.pool[i] = x }
        let sure = x.heard == true, guess = talGuess(b, x), odds = ["low", "fair", "high"].map { "\(jsRound(talYes(b, x, $0, 4) * 100))%" }
        return bizAsk(x.name, x.line, [("Makes", talGen(b, x.g)[0].string + (x.g == p.hot ? ", this year's craze" : x.g == p.style ? ", what you're known for" : "")), ("Your guess", sure ? "You're sure: " + talWord(x.talent).lowercased() : talWord(guess)), ("Ego", kitEgo(x.ego)),
                                       full ? ("No room", "You have \(p.acts.count) \(K["acts"].string) already") : ("They'd say yes", "Stingy \(odds[0]), fair \(odds[1]), generous \(odds[2])")],
                      (full ? [] : [("Make the offer", "pl_sign|" + id)]) + (sure ? [] : [("Meet them first · \(Fmt.money(n))", "pl_hear|" + id)]) + [("Not now", "cancel")], meters: [(sure ? "Talent" : "Sounds like", guess)],
                      forms: full ? [] : [FormPick("Offer", offers.map { "\($0.1[0].string) · \(Fmt.money(talAdvance(b, x, $0.0))) now, \(kitPct($0.1[2].double)) of sales" }, val: offers.firstIndex { $0.0 == o }), FormPick("Contract", years.map { "\($0) years" }, values: years, val: y)], art: talGen(b, x.g)[1].string)
    }
    /// One person under contract.
    private func talOnePerson(_ b: inout Business, _ op: String, _ arg: String, _ v: [Int]) -> Result {
        let w = arg.components(separatedBy: ":"), sub = w.count > 1 ? w[1] : ""
        guard var a = talAct(b, w[0]) else { return bizNo("They're not with you any more.") }
        let p = talRun(b), K = talK(b), T = talT, k = bizK(b), bank = ("Company capital", Fmt.money(b.capital)), first = a.name.components(separatedBy: " ")[0], rec = b.ind == "recordlabel"
        func short(_ n: Int) -> Result? { b.capital >= n ? nil : bizNo("The company needs \(Fmt.money(n)).") }
        switch op {
        case "make":
            let moneys = T["money"].pairs, hows = T["how"].pairs, now = a.proj
            let state = a.last == c.age - 1 ? " released one last year. A rushed one is usually worse." : a.mood < 40 ? " is in a terrible mood. It will show." : " has a title, a \(rec ? "melody" : "first line") and no sleep."
            return bizAsk(now.map { "\"\($0.t)\"" } ?? "Make " + talOne(b), a.name + state, [("Out", "At the end of this year"), ("This year's craze", talGen(b, p.hot)[0].string + (a.g == p.hot ? ", which is what they do" : "")), bank], [(now != nil ? "Change the plan" : "Start it", "pl_makeDo|" + a.id), ("Never mind", "cancel")],
                          forms: [FormPick("Money", moneys.map { "\($0.1[0].string) · \(Fmt.money(jsRound(k * $0.1[1].double)))" }, val: moneys.firstIndex { $0.0 == now?.money ?? "mid" }), FormPick("Direction", hows.map { "\($0.1[0].string) · \($0.1[1].string.lowercased())" }, val: hows.firstIndex { $0.0 == now?.how ?? "own" })], art: talGen(b, a.g)[1].string)
        case "makeDo":
            if a.left <= 0 { return bizNo("Their contract is up.") }
            let t = a.proj?.t ?? talName(&b); a.proj = TalPlan(t: t, money: T["money"].keys[safeIdx: v.first ?? 1] ?? "mid", how: T["how"].keys[safeIdx: v[safeIdx: 1] ?? 0] ?? "own"); talSet(&b, a)
            return bizDone("Work begins", "\(a.name) is making \"\(t)\". You pay for it when it comes out, at the end of the year.")
        case "ad", "adDo":
            let ads = K["ad"].pairs; if yrCount("biztad" + a.id) > 0 { return bizNo("Once a year each. People get tired of a face.") }
            if op == "ad" {
                let names = ads.map { x in "\(x.1[0].string) · \(Fmt.money(jsRound(k * x.1[1].double))) · buzz +\(x.1[2].int)" + (x.1[3].isNull ? "" : " · \(kitPct(talAdOdds(b, x.1)))") }
                return bizAsk("Get people talking", "About \(a.name). Half of the buzz is gone by next year, so do it when something is coming out.", [("Coming out", a.proj.map { "\"\($0.t)\", this year" } ?? "Nothing this year"), bank], [("Go for it", "pl_adDo|" + a.id), ("Never mind", "cancel")], meters: [("Buzz", a.buzz)], forms: [FormPick("How", names)])
            }
            let (key, q) = ads[safeIdx: v.first ?? 0] ?? ads[0], n = jsRound(k * q[1].double); if let r = short(n) { return r }
            b.capital -= n; yrBump("biztad" + a.id); let was = a.buzz
            if !ch(talAdOdds(b, q)) { a.buzz = clamp(was - 8); talSet(&b, a); return bizNo(K["adBad"][key].string) }
            a.buzz = clamp(was + q[2].int); talSet(&b, a); return bizDone(q[0].string, "\(K["adOk"][key].string) Buzz +\(a.buzz - was).")
        case "nice", "niceDo":
            if yrCount("biztn" + a.id) > 0 { return bizNo("Once a year. They'd start to worry.") }
            let n = jsRound(k * 0.004), talk = 6 + jsRound(Double(c.st.charm) / 12)
            if op == "nice" { return bizAsk("Look after \(first)", "Unhappy people do worse work, and leave.", [("Listen to them", "Mood +\(talk) (charm)"), ("A thoughtful gift", "\(Fmt.money(n)), mood +20"), ("A bigger share", "Mood +30, 4% more of sales")], [("Listen to them", "pl_niceDo|\(a.id):talk"), ("Send a gift", "pl_niceDo|\(a.id):gift"), ("Give a bigger share", "pl_niceDo|\(a.id):cut"), ("Not now", "cancel")], meters: [("Mood", a.mood)]) }
            if sub == "gift" { if let r = short(n) { return r }; b.capital -= n }
            yrBump("biztn" + a.id); let d = sub == "gift" ? 20 : sub == "cut" ? 30 : talk; a.mood = clamp(a.mood + d); if sub == "cut" { a.cut = min(0.4, a.cut + 0.04) }
            talSet(&b, a); return bizDone("Well done", (sub == "gift" ? "You sent a very small horse. They love it." : sub == "cut" ? "They read the new contract twice and called their mother." : "You listened for four hours. It was mostly about their neighbor.") + " Mood +\(d).")
        case "extra", "extraDo":
            let E = K["extra"], z = talExtra(b, a), hold = min(0.85, max(0.1, 0.5 + Double(c.st.charm - 50) / 130)); if !z.ok { return bizNo(z.why + ".") }
            if op == "extra" {
                let film = z.w ?? TalWork(t: "", q: 0, rev: 0, age: 0)
                let rows = rec ? [("Ticket money", Fmt.money(z.n)), ("Fans", "+6"), ("Mood", "−14"), ("This year's album", "A little worse")] : [("The book", "\"\(film.t)\", \(film.q)/100"), ("On the table", Fmt.money(z.n)), ("Hold out", "60% more, \(kitPct(hold)) it works (charm)"), ("If it fails", "The studio walks away for a year")]
                return bizAsk(E["t"].string, E["x"].string, rows, rec ? [("Send them out", "pl_extraDo|" + a.id), ("Not now", "cancel")] : [("Take the check", "pl_extraDo|" + a.id), ("Hold out for more", "pl_extraDo|\(a.id):hold"), ("Not now", "cancel")], meters: rec ? [("Fans", a.fans), ("Mood", a.mood)] : [], art: E["art"].string)
            }
            if rec {
                let n = jsRound(Double(z.n) * Double(ri(80,120)) / 100); a.tour = c.age; a.fans = clamp(a.fans + 6); a.mood = clamp(a.mood - 14); b.capital += n; talSet(&b, a)
                return bizDone("On the road", pickS(["Forty cities, one bus, no showers.", "They lost their voice in the first city and found it in the last.", "The bus has a name now. It's Gerald."]) + " The tour made \(Fmt.money(n)). Fans +6, mood −14.")
            }
            yrBump("bizfilm" + a.id); if sub == "hold" && !ch(hold) { return bizNo("The studio bought a book about a sad lobster instead.") }
            let n = jsRound(Double(z.n) * (sub == "hold" ? 1.6 : 1)), t = z.w?.t ?? ""; if let i = a.works.firstIndex(where: { $0 == z.w }) { a.works[i].film = true }
            b.capital += n; a.fans = clamp(a.fans + 8); a.mood = clamp(a.mood + 5); talSet(&b, a); bizBrand(&b, 5)
            return bizDone("Sold", "\"\(t)\" is going to be a film. They've already changed the ending. \(Fmt.money(n)) in, fans +8, brand +5.")
        case "drop": return bizAsk("Let \(first) go?", "Someone else will sign them. You'll hear about it if it goes well.", [("Contract", capFirst(talLeft(a))), ("To end it early", a.left > 0 ? Fmt.money(jsRound(k * 0.004 * Double(a.left))) : "Free")], [("Let them go", "pl_dropDo|" + a.id), ("Keep them", "cancel")])
        default:
            b.capital -= jsRound(k * 0.004 * Double(max(0, a.left))); b.tal?.acts.removeAll { $0.id == a.id }; b.tal?.due.removeAll { $0 == a.id }
            return bizDone("Goodbye", "\(a.name) took the coffee machine. Nobody stopped them.")
        }
    }
}

final class BizTalent: BizPlay {
    override var way: String { "talent" }
    override func has(_ b: Business) -> Bool { b.tal != nil }
    override func start(_ g: Game, _ b: inout Business, _ kind: Int) { g.talStart(&b, kind) }
    override func form(_ g: Game) -> (String, [String])? { ("What will you be known for?", g.talT["kind"][id]["genres"].values.map { $0[0].string }) }
    override func act(_ g: Game, _ b: inout Business, _ op: String, _ arg: String, _ v: [Int]) -> Result { g.talAction(&b, op, arg, v) }
    override func year(_ g: Game, _ b: inout Business, _ m: BizMarket) -> BizTurn { g.talSettle(&b, m) }
    override func plan(_ g: Game, _ b: Business) -> (rev: Int, cogs: Int) {
        let p = g.talRun(b)
        var L = p.acts.filter { $0.left > 0 && ($0.proj != nil || p.boss) }.map { a in let w = a.proj ?? TalPlan(t: "", money: "mid", how: "safe"); return TalRow(a: a, w: w, q: 0, d: g.talPull(b, a, w, Double(clamp(g.talHope(b, a, w)))), fee: g.talFee(b, w) * (a.proj != nil ? 1 : 1.15)) }
        g.talSales(b, g.bizMarket(), &L); let m = g.talMoney(L); return (jsRound(m.rev) + p.back, jsRound(m.cost))
    }
    override func auto(_ g: Game, _ b: inout Business) {
        let p = g.talRun(b), k = p.room <= p.reach ? "room" : "reach", n = jsRound(g.bizK(b) * g.talT["up"][g.talGear(b, k)].double)
        if n > 0, let h = b.heir, h.ready >= 50, b.net > 0, b.capital > n * 4 { b.capital -= n; if k == "room" { b.tal?.room += 1 } else { b.tal?.reach += 1 } }
    }
    /// A contract that ran out can't wait: they're already looking at other offices. Three talks a year at most; anyone else stays one more year.
    override func first(_ g: Game) -> Bool {
        guard let b = g.c.biz, let p = b.tal else { return false }
        func ask(_ id: String, _ who: String) { g.c.biz?.tal?.star = who; if let x = g.bizPromptOf(id) { g.bizPrompt(x) } }
        var n = 0; g.c.biz?.tal?.due = []
        for id in p.due { if var a = g.talAct(b, id), a.left <= 0 { n += 1; if n > 3 { a.left = 1; g.talSet(&g.c.biz!, a) } else { ask("tal_renew", id) } } }
        if n > 3 { g.write("Contracts also ran out for \(n == 4 ? "someone else" : "\(n - 3) others") at \(b.name). They agreed to one more year on the same terms.") }
        if n > 0 { return true }
        if let a = p.acts.first(where: { $0.mood < 18 }) { ask("tal_strike", a.id); return true }
        return false
    }
    override func fx(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) {
        guard var a = g.talAct(b, w["act_"] ?? "") else { return }
        a.mood = clamp(a.mood + e["amood"].int); a.fans = clamp(a.fans + e["fans"].int); a.buzz = clamp(a.buzz + e["buzz"].int); a.talent = clamp(a.talent + e["tal"].int)
        if e.has("stay") { a.left = e["stay"].int }; if e.has("cut") { a.cut = min(0.4, a.cut + e["cut"].double) }
        g.talSet(&b, a); if e["gone"].int == 1 { b.tal?.acts.removeAll { $0.id == a.id } }; b.tal?.star = ""
    }
    override func words(_ g: Game, _ b: Business) -> [String: String] {
        let a = g.talStar(b), wk = g.talK(b)["work"].string
        return ["act": a?.name ?? "Your star", "act_": a?.id ?? "", "work": a?.works.first.map { "\"\($0.t)\"" } ?? "their first " + wk, "a_work": g.talOne(b), "wk": wk]
    }
    override func fits(_ g: Game, _ b: Business, _ need: String) -> Bool { need == "tal" && g.talRun(b).acts.contains { !$0.works.isEmpty } }
    override func open(_ g: Game, _ b: Business) -> Double { 1 + ["room", "reach"].reduce(0.0) { t, k in t + (0..<g.talGear(b, k)).reduce(0.0) { $0 + g.talT["up"][$1].double } } }
    override func rent(_ g: Game, _ b: Business) -> Double { 1 + 0.05 * Double(b.tal?.room ?? 0) }
    override func assets(_ g: Game, _ b: Business) -> Int { jsRound(Double(b.tal?.back ?? 0) * 1.5) }
    override func tip(_ g: Game, _ b: Business) -> String {
        let p = g.talRun(b), K = g.talK(b)
        if p.acts.count < g.talSlots(b) { return "You have room for someone new. Go through \(K["pool"].string.lowercased())." }
        if let a = p.acts.first(where: { $0.mood < 40 }) { return "\(a.name) is miserable. Look after them, or lose them." }
        if let a = p.acts.first(where: { $0.left == 1 && $0.fans > 40 }) { return "\(a.name)'s contract ends soon. Keep them happy and be ready to pay." }
        if !p.boss, let a = p.acts.first(where: { $0.proj == nil }) { return "\(a.name) has nothing to do. Make \(g.talOne(b))." }
        if let a = p.acts.first(where: { $0.proj != nil && $0.buzz == 0 }), let w = a.proj { return "Nobody has heard of \"\(w.t)\". Get people talking." }
        return "People may want \(g.talGen(b, p.next)[0].string.lowercased()) next year. Sign someone who makes it."
    }
    private func row(_ x: String, _ t: String, _ sub: String, _ icon: String, _ art: String, bar: Int? = nil, off: Bool = false) -> Block { .row(PageRow(act: "biz:pl_" + x, title: t, sub: sub, icon: icon, art: art, bar: bar, off: off)) }
    override func screen(_ g: Game, _ b: Business) -> [Block] {
        let p = g.talRun(b), K = g.talK(b), key = K["skill"].string, own = g.c.skills[key] ?? 0, wait = (p.mine ?? -9) + 3 - g.c.age
        var L: [Block] = [.section("Your " + K["acts"].string)]
        L += p.acts.isEmpty ? [.card(nil, [.text("Nobody. It's very quiet in here.")])] : p.acts.map { a in let G = g.talGen(b, a.g); return .row(PageRow(to: "bizact|" + a.id, title: a.name, sub: (a.proj.map { "Working on \"\($0.t)\"" } ?? g.talLeft(a)) + " · fans", title2: "(\(G[0].string))", icon: "people", art: G[1].string, bar: a.fans)) }
        L += [.row(PageRow(to: "bizpool", title: K["pool"].string, sub: "\(p.acts.count) of \(g.talSlots(b)) places filled · \(p.pool.count) new this year", icon: "star", art: K["art"].string)),
              row("boss", K["boss"].string, p.boss ? "Keeps everyone busy for you" : "Not hired", "id", "agent_search"),
              row("own", K["own"].string, wait > 0 ? "Again in \(wait) year\(wait > 1 ? "s" : "")" : "\(K["ownNo"].string) · \(own)/100", "pencil", "hobby_" + key, off: wait > 0),
              .section("The " + (b.ind == "recordlabel" ? "Label" : "House"))]
        for k in ["room", "reach"] { let n = g.talGear(b, k), G = K["gear"][k]; L.append(row("gear|" + k, G[0].string, G[1][n].string, "wrench", k == "room" ? "tl26_338" : "popularity_meter", bar: max(6, jsRound(Double(n) / 3 * 100)))) }
        return L + [row("crowd", "What People Want", g.talGen(b, p.hot)[0].string + " this year", "people", "chart_arrow"),
                    row("last", "Last Year's Releases", p.last.map { Fmt.money($0.rev + $0.old) + " in sales" } ?? "Ready after your first year", "chart", "tl26_518", off: p.last == nil)]
    }
    override func page(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        let p = g.talRun(b), K = g.talK(b)
        if id == "bizpool" {
            let L: [Block] = p.pool.map { x in let n = g.talGuess(b, x), G = g.talGen(b, x.g); return row("tape|" + x.id, x.name, G[0].string + " · " + g.talWord(n).lowercased(), "star", G[1].string, bar: max(4, n)) }
            return GamePage(K["pool"].string, [.card(nil, [.fact("Places filled", "\(p.acts.count) of \(g.talSlots(b))"), .fact("Your ear for talent", "\(g.talEar(b))/100"), .fact("People want", g.talGen(b, p.hot)[0].string), .quiet("The bar is your best guess. Know-how and a good \(K["ear"].string.lowercased()) make it better. A new pile arrives every year.")]), .section("New This Year")]
                + (L.isEmpty ? [.card(nil, [.text("You've been through the whole pile.")])] : L))
        }
        guard id == "bizact", let a = g.talAct(b, arg) else { return nil }
        let ex = g.talExtra(b, a), ad = g.yrCount("biztad" + a.id) > 0, nice = g.yrCount("biztn" + a.id) > 0, one = g.talOne(b)
        let doing = a.proj.map { g.talT["money"][$0.money][0].string + " · out at the end of the year" } ?? (a.last == g.c.age - 1 ? "They released one last year" : "Rested and ready")
        var L: [Block] = [.card(nil, [.fact(g.talGen(b, a.g)[0].string + " " + K["act"].string, g.talLeft(a)), .fact("Their share of sales", g.kitPct(a.cut)), .stat("Talent", a.talent), .stat("Fans", a.fans), .stat("Mood", a.mood), .stat("Buzz", a.buzz)]), .section("This Year"),
            row("make|" + a.id, a.proj.map { "\"\($0.t)\"" } ?? "Make \(one)…", doing, "pencil", K["art"].string), row("ad|" + a.id, "Get People Talking", ad ? "Done for this year" : "Buzz sells " + K["works"].string, "spark", "rumor", off: ad),
            row("extra|" + a.id, K["extra"]["t"].string, ex.why, "star", K["extra"]["art"].string, off: !ex.ok), row("nice|" + a.id, "Look After Them", nice ? "Done for this year" : "Happy people do better work", "heart", "actor_fan_mail", off: nice)]
        if !a.works.isEmpty { L += [.section("Their " + g.capFirst(K["works"].string)), .card(nil, a.works.map { .fact($0.t, "\($0.q)/100 · \(Fmt.money($0.rev))") })] }
        return GamePage(a.name, L + [.section("The End"), row("drop|" + a.id, "Let Them Go", "End the contract early", "exit", "resign_job")])
    }
    override func dev(_ g: Game, _ b: inout Business, _ k: String) -> String {
        var p = g.talRun(b)
        switch k {
        case "star": var a = g.talNew(b); a.talent = 97; a.fans = 90; a.ego = 60; a.left = 4; a.cut = 0.2; a.buzz = 60; a.heard = true; b.tal?.acts.append(a); return "\(a.name) just signed."
        case "hear": for i in p.pool.indices { p.pool[i].heard = true }; b.tal = p; return "You know exactly how good they all are."
        case "hits": for i in p.acts.indices { p.acts[i].talent = 98; p.acts[i].fans = 90; p.acts[i].mood = 100; p.acts[i].buzz = 90 }; b.tal = p; return "All \(p.acts.count) of them."
        case "flops": for i in p.acts.indices { p.acts[i].talent = 5; p.acts[i].fans = 5 }; b.tal = p; return "All \(p.acts.count) of them."
        case "pool": let L = g.talPool(b); b.tal?.pool = L; return "Five new strangers."
        case "gear": b.tal?.room = 3; b.tal?.reach = 3; return "The best of everything."
        case "due":
            guard let a = p.acts.first else { return "You have nobody signed." }
            p.acts[0].left = 0; p.due = [a.id]; b.tal = p; g.c.biz = b; g.s.pending = nil; g.s.pq = nil; _ = first(g); b = g.c.biz ?? b; return "\(a.name) wants to talk."
        default: return "That isn't available."
        }
    }
}
