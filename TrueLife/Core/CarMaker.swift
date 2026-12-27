import Foundation

// Car maker and everything else that is designed, tested and launched the same way: motorcycles, phones, toys and more. Each has its own parts, buyers and words (MAKE in world.json).
// Design it part by part, price it, advertise it, freshen it up and pray nothing falls off. Mirrors MOTOR and MAKE in web/src/work.js.

/// `age` is nil while it's in development. `price` is a share of a fair price, `dev` what it cost, `bad` a hidden fault, `scar` a scandal this year.
public struct MotorCar: Codable, Equatable {
    public var id: String, name: String, kind: String, fuel = "gas", parts: [String: Int], price = 1.0, buzz = 0, age: Int? = nil
    public var test: String? = nil, dev: Int? = nil, sold: Int? = nil, review: Int? = nil
    public var seen: Bool? = nil, bad: Bool? = nil, scar: Bool? = nil
}
public struct MotorLast: Codable, Equatable { public var sold: Int, cogs: Int, cars: [MotorSale] }
public struct MotorSale: Codable, Equatable { public var t: String, n: Int, rev: Int }
public struct MotorRun: Codable, Equatable {
    public var models: [MotorCar] = [], used: [String] = [], lines = 2, bots = 0, green: Int
    public var hot: String, next: String, want: String, boss = true, draft: MotorCar? = nil, last: MotorLast? = nil
    /// The car whose fault was just found, and the one a prompt is about.
    public var alarm: String? = nil, star: String? = nil
}
struct MotorRow { var m: MotorCar, d: Double, n = 0, rev = 0 }

extension Game {
    /// The table of whatever your company builds.
    var motorT: JSON { let t = T("MAKE")[c.biz?.ind ?? "cars"]; return t.isNull ? T("MAKE")["cars"] : t }
    var mkOne: String { motorT["one"].stringOpt ?? "car" }
    var mkMany: String { motorT["many"].stringOpt ?? "cars" }
    var mkLine: String { motorT["line_"].stringOpt ?? "assembly line" }
    func mkCrew(_ k: Int) -> String { motorT["crew"][k].stringOpt ?? ["Designer", "Welder", "Engineer"][k] }
    func mkAn(_ w: String) -> String { ("aeiou".contains(w.lowercased().prefix(1)) ? "an " : "a ") + w }
    func wPl(_ w: String) -> String {
        let l = Array(w); if w.hasSuffix("s") && !w.hasSuffix("ss") { return w }
        if w.hasSuffix("y"), l.count > 1, !"aeiou".contains(l[l.count - 2]) { return w.dropLast() + "ies" }
        return w + (["ch", "sh", "x", "ss"].contains { w.hasSuffix($0) } ? "es" : "s")
    }
    /// Prices are round numbers; cheap things are priced to the dollar and cost cents to build.
    func motorR(_ v: Double) -> Int { v >= 2000 ? max(1, jsRound(v / 100) * 100) : v >= 300 ? jsRound(v / 10) * 10 : max(1, jsRound(v)) }
    func motorC(_ v: Double) -> Double { v >= 100 ? Double(jsRound(v)) : Double(jsRound(v * 100)) / 100 }
    var motorParts: [String] { motorT["part"].keys }
    func motorRun(_ b: Business) -> MotorRun { b.motor ?? MotorRun(green: 30, hot: "safe", next: "look", want: "family") }
    func motorOn(_ b: Business) -> [MotorCar] { (b.motor?.models ?? []).filter { $0.age != nil } }
    func motorDevs(_ b: Business) -> [MotorCar] { (b.motor?.models ?? []).filter { $0.age == nil } }
    func motorKind(_ m: MotorCar) -> JSON { motorT["kind"][m.kind] }
    func motorBase(_ m: MotorCar) -> Double { Double(bizPx(motorKind(m)[1].int)) }
    func motorSum(_ m: MotorCar, _ table: String) -> Double { let t = motorT[table]; return m.parts.values.sorted().reduce(0.0) { $0 + t[$1].double } }
    func bizOnlyElectric(_ b: Business) -> Bool { let L = motorOn(b); return !L.isEmpty && L.allSatisfy { $0.fuel == "electric" } }
    func motorFuel(_ m: MotorCar) -> JSON { motorT["fuel"][m.fuel] }
    func motorIdeal(_ b: Business, _ m: MotorCar, _ k: String) -> Int { min(4, motorKind(m)[4][k].int + (b.motor?.hot == k ? 1 : 0)) }
    /// How much buyers like the car itself, 0 to 100. Too little of what they care about hurts most; too much of anything puts them off.
    func motorFit(_ b: Business, _ m: MotorCar) -> Int {
        var n: Double = 100 + (cineCrew(b, mkCrew(0)) - 50) / 8; let care = motorKind(m)[3], miss: [Double] = [0, 30, 62, 88, 100]
        for k in motorParts { let g = (m.parts[k] ?? 0) - motorIdeal(b, m, k); n -= g < 0 ? care[k].double * miss[min(4, -g)] : Double(g * 5) }
        return clamp(jsRound(n))
    }
    func motorGreen(_ b: Business, _ m: MotorCar) -> Double {
        let g = Double(b.motor?.green ?? 0)
        return m.fuel == "gas" ? 1.1 - g * 0.004 : m.fuel == "hybrid" ? 1.02 : 0.74 + g * 0.005 - (["truck", "sport"].contains(m.kind) ? 0.08 : 0)
    }
    func motorCost(_ b: Business, _ m: MotorCar) -> Double {
        let share: Double = motorT["base"].double + motorSum(m, "cost") + motorFuel(m)[1].double
        return motorC(motorBase(m) * share * (1 - 0.06 * Double(b.motor?.bots ?? 0)) * (1.03 - cineCrew(b, mkCrew(1)) / 1500))
    }
    func motorFair(_ m: MotorCar) -> Int { motorR(motorBase(m) * (0.8 + motorSum(m, "worth") + motorFuel(m)[1].double)) }
    func motorPrice(_ m: MotorCar) -> Int { motorR(Double(motorFair(m)) * m.price) }
    func motorDraw(_ b: Business, _ m: MotorCar, _ M: BizMarket) -> Double {
        let like: Double = (0.25 + Double(motorFit(b, m)) / 100) * motorGreen(b, m) * (0.5 + Double(m.buzz) / 100 * 1.1)
        let times: Double = motorT["age"][min(7, max(0, m.age ?? 0))].double * (1 + Double((M.d[b.ind] ?? 50) - 50) / 100 * motorKind(m)[2].double)
        return like * times * (b.motor?.want == m.kind ? 1.25 : 1) * (m.scar == true ? 0.75 : 1) * pow(1.2 / (1 + 0.2 * pow(m.price, 6)), 1.6)
    }
    /// A year of sales. Every extra car adds buyers, but two of the same kind fight over them.
    func motorYear(_ b: Business, _ M: BizMarket, _ luck: () -> Double = { 1 }) -> (L: [MotorRow], rev: Int, cogs: Int) {
        var same: [String: Int] = [:], L = motorOn(b).map { MotorRow(m: $0, d: motorDraw(b, $0, M) * luck()) }.sorted { $0.d > $1.d }, sum = 0.0
        for i in L.indices { let k = L[i].m.kind; L[i].d *= pow(0.6, Double(same[k] ?? 0)); same[k, default: 0] += 1; sum += L[i].d }
        let all: Double = sum > 0 ? bizPool(b, M) * bizRunWell(b) * 0.98 * (0.87 + Double(bizUp(b)) / 100 * 0.25) * pow(sum, 0.6) : 0
        var rev = 0, cogs = 0.0
        for i in L.indices {
            L[i].n = jsRound(all * L[i].d / sum / Double(motorFair(L[i].m))); L[i].rev = L[i].n * motorPrice(L[i].m)
            rev += L[i].rev; cogs += Double(L[i].n) * motorCost(b, L[i].m)
        }
        return (L, rev, jsRound(cogs))
    }
    func motorName(_ p: MotorRun, not: String = "") -> String {
        let used = Set(p.used + p.models.map { $0.name } + [not]), all = motorT["names"].strings, L = all.filter { !used.contains($0) }
        return L.isEmpty ? pickS(all) + " " + pickS(["II", "GT", "Plus", "Mini"]) : pickS(L)
    }
    func motorCar(_ p: MotorRun, _ kind: String, _ parts: [String: Int]? = nil, fuel: String = "gas") -> MotorCar {
        MotorCar(id: uid6(), name: motorName(p), kind: kind, fuel: fuel, parts: parts ?? Dictionary(uniqueKeysWithValues: motorParts.map { ($0, 1) }))
    }
    func motorStart(_ b: inout Business, _ pick: Int) {
        let kinds = motorT["kind"].keys, K = kinds.indices.contains(pick) ? kinds[pick] : motorT["first"].stringOpt ?? "family", I = motorT["kind"][K][4]
        var p = MotorRun(green: ri(20,55), hot: pickS(motorParts), next: pickS(motorParts), want: pickS(kinds)), parts: [String: Int] = [:]
        for k in motorParts { let n = I[k].int; parts[k] = max(0, min(2, n - (n > 1 ? 1 : 0))) }
        var m = motorCar(p, K, parts); m.buzz = 35; m.age = 0; p.models.append(m); b.motor = p
    }
    func motorDevCost(_ b: Business, _ m: MotorCar, _ test: String) -> Int { jsRound(bizK(b) * 0.05 * (0.7 + Double(m.parts.values.reduce(0, +)) * 0.04) * motorT["test"][test][1].double) }
    func motorRisk(_ b: Business, _ test: String) -> Double { max(0.01, motorT["test"][test][2].double * (1.45 - cineCrew(b, mkCrew(2)) / 100 * 0.6 - Double(bizUp(b)) / 400)) }
    func motorOld(_ b: Business) -> MotorCar? { let L = motorOn(b), top = L.map { $0.age ?? 0 }.max(); return L.first { $0.age == top } }
    func motorFull(_ b: Business) -> Bool { (b.motor?.models.count ?? 0) >= (b.motor?.lines ?? 0) }
    /// Put a finished design into development. It goes on sale next year.
    @discardableResult func motorBuild(_ b: inout Business, _ m: MotorCar, _ test: String, _ fee: Double = 1) -> Int {
        let n = jsRound(Double(motorDevCost(b, m, test)) * fee); var m = m
        m.bad = ch(motorRisk(b, test)); m.dev = n; b.capital -= n; b.motor?.models.append(m); return n
    }
    func motorVerdict(_ n: Int) -> String { n >= 85 ? "the \(mkOne) of our dreams" : n >= 70 ? "a really good \(mkOne)" : n >= 55 ? "fine, and so is toast" : n >= 40 ? "a \(mkOne), technically" : motorT["awful"].stringOpt ?? "proof that walking is healthy" }
    func motorSettle(_ b: inout Business, _ M: BizMarket) -> BizTurn {
        let y = motorYear(b, M) { Double(ri(88,112)) / 100 }, L = y.L, sold = L.reduce(0) { $0 + $1.n }
        var rows = [[capFirst(mkMany) + " sold", Fmt.grp(sold)]]
        if L.count > 1, let top = L.max(by: { $0.rev < $1.rev }) { rows.append(["Best seller", "\(top.m.name) · \(Fmt.grp(top.n))"]) }
        var word = L.isEmpty ? -6.0 : 0
        for r in L { let nice: Double = Double(motorFit(b, r.m) - 55) / 7 + (1 / r.m.price - 1) * 14; word += nice * Double(r.rev) / Double(max(1, y.rev)) }
        var p = motorRun(b); p.last = MotorLast(sold: sold, cogs: y.cogs, cars: L.map { MotorSale(t: $0.m.name, n: $0.n, rev: $0.rev) })
        for i in p.models.indices where p.models[i].age != nil {
            p.models[i].sold = L.first { $0.m.id == p.models[i].id }?.n; p.models[i].age! += 1
            p.models[i].buzz = clamp(jsRound(Double(p.models[i].buzz) * 0.65)); p.models[i].scar = nil
            if p.models[i].bad == true && p.alarm == nil && ch(0.45) { p.alarm = p.models[i].id; p.models[i].bad = nil }
        }
        p.hot = p.next; p.next = pickS(motorParts.filter { $0 != p.hot }); if ch(0.5) { p.want = pickS(motorT["kind"].keys) }
        p.green = clamp(p.green + ri(-2,5)); b.motor = p
        motorLaunch(&b, &rows); if p.boss || b.run == true { motorBoss(&b, &rows) }
        return BizTurn(rev: y.rev, cogs: y.cogs, word: word, rows: rows)
    }
    func motorLaunch(_ b: inout Business, _ rows: inout [[String]]) {
        for m in motorDevs(b) {
            while motorOn(b).count >= motorRun(b).lines, let o = motorOld(b) { motorGone(&b, o) }
            guard let i = b.motor?.models.firstIndex(where: { $0.id == m.id }) else { continue }
            let n = clamp(jsRound(Double(motorFit(b, m)) * 0.85 + Double(ri(0,15)))); var x = m
            x.age = 0; x.review = n; x.buzz = clamp(jsRound(15 + Double(b.brand ?? 0) / 4 + Double(n) * 0.35))
            rows.append(["New: \(m.name)", "\(n)/100 in \(pickS(motorT["press"].strings)). \"\(capFirst(motorVerdict(n))).\""])
            if n >= 88 && ch(0.5) {
                bizBrand(&b, 12); _ = publicFameChange(2); x.buzz = clamp(x.buzz + 20)
                tell("biz", "The \(m.name) by \(b.name) is \(capFirst(mkOne)) of the Year. Brand +12.", h: capFirst(mkOne) + " of the Year", p: 58, tone: "yes", row: ["Award", "\(capFirst(mkOne)) of the Year: \(m.name)"])
            }
            b.motor?.models[i] = x
        }
    }
    func motorGone(_ b: inout Business, _ m: MotorCar) { var p = motorRun(b); p.used = Array((p.used + [m.name]).suffix(20)); p.models.removeAll { $0.id == m.id }; b.motor = p }
    /// The chief designer replaces tired cars with decent, unexciting ones.
    func motorBoss(_ b: inout Business, _ rows: inout [[String]]) {
        let p = motorRun(b), old = motorOld(b)
        if !motorDevs(b).isEmpty || b.capital <= 0 || motorOn(b).count >= p.lines && (old?.age ?? 0) < 5 { return }
        let full = motorFull(b), have = motorOn(b).filter { $0.id != old?.id || !full }.map { $0.kind }, K = pick(motorT["kind"].keys.filter { !have.contains($0) }) ?? pickS(motorT["kind"].keys)
        var parts: [String: Int] = [:]; for k in motorParts { parts[k] = max(0, motorT["kind"][K][4][k].int - (ch(0.55) ? 1 : 0)) }
        let m = motorCar(p, K, parts, fuel: p.green > 65 ? "electric" : p.green > 45 ? "hybrid" : "gas"), n = jsRound(Double(motorDevCost(b, m, "normal")) * 1.15)
        if Double(b.capital) < Double(n) * 2.5 { return }
        motorBuild(&b, m, "normal", 1.15); rows.append(["Your chief designer", "Started the \(m.name) for \(Fmt.money(n))"])
    }
    func motorWord(_ b: Business, _ m: MotorCar, _ k: String) -> String { let g = (m.parts[k] ?? 0) - motorIdeal(b, m, k); return g == 0 ? "just right" : g < -1 ? "far too little" : g < 0 ? "a bit more would help" : g > 1 ? "far too much" : "more than they need" }
    /// With enough know-how you see what buyers think without asking them.
    func motorKnows(_ b: Business, _ m: MotorCar) -> Bool { m.seen == true || bizBrain(b) >= 50 }
    func motorAge(_ m: MotorCar) -> String { guard let a = m.age else { return "Out next year" }; return a == 0 ? "New this year" : a < 3 ? "Still fresh" : a < 5 ? "Getting old" : "Out of date" }
    /// The more cars you sell, the less of the company each one is, and the less its campaign costs.
    func motorAdCost(_ b: Business, _ k: String) -> Int { jsRound(bizK(b) * motorT["ad"][k][1].double / Double(max(1, motorOn(b).count)).squareRoot()) }
    func motorAdOdds(_ m: MotorCar, _ k: String) -> Double {
        k == "race" ? min(0.9, 0.15 + Double(m.parts[motorT["hero"][0].stringOpt ?? "engine"] ?? 0) * 0.18 + (m.kind == "sport" ? 0.1 : 0)) : k == "stunt" ? min(0.9, 0.2 + Double(m.parts[motorT["hero"][1].stringOpt ?? "safe"] ?? 0) * 0.17) : k == "star" ? min(0.95, 0.6 + Double(c.st.charm - 50) / 140) : 1
    }
    /// Prices are picked as percentages of a fair price.
    func motorPriceForm(_ m: MotorCar) -> FormPick {
        let L = [80, 90, 100, 110, 120, 135]
        return FormPick("Price", L.map { x in Fmt.money(motorR(Double(motorFair(m)) * Double(x) / 100)) + (x == 100 ? " (fair)" : x > 110 ? " (hurts reputation)" : x < 95 ? " (helps reputation)" : "") }, values: L, val: jsRound(m.price * 100))
    }
    private func motorSetPrice(_ m: inout MotorCar, _ v: Int?) { if let x = v, x > 0 { m.price = max(0.7, min(1.5, Double(x) / 100)) } }

    // MARK: Buttons
    func motorAct(_ b: inout Business, _ op: String, _ arg: String, _ v: [Int]) -> Result {
        let p = motorRun(b), T = motorT, K = bizK(b), bank = ("Company capital", Fmt.money(b.capital))
        func short(_ n: Int) -> Result? { b.capital >= n ? nil : bizNo("The company needs \(Fmt.money(n)).") }
        switch op {
        case "new", "rename", "idea", "parts", "plan", "group", "build": return motorDesign(&b, op, v)
        case "want":
            return bizAsk("What buyers want", "Tastes change every year. Whatever is built for them sells better.", [("Popular now", wPl(T["kind"][p.want][0].string)), ("In demand", T["part"][p.hot][0].string.lowercased()), ("Next year may favor", T["part"][p.next][0].string.lowercased()), (T["trend"].stringOpt ?? "Electric cars", p.green > 65 ? "Everyone wants that" : p.green > 45 ? "More buyers every year" : "Not many buyers yet")], [("Back", "cancel")], meters: [("Demand for " + mkMany, bizMarket().d[b.ind] ?? 50), (T["going"].stringOpt ?? "Going electric", p.green)])
        case "last":
            guard let L = p.last else { return bizNo("Your first sales report arrives after a year.") }
            return bizAsk("Last year's sales", "\(Fmt.grp(L.sold)) \(mkMany) sold.", L.cars.prefix(5).map { ($0.t, "\(Fmt.grp($0.n)) sold · \(Fmt.money($0.rev))") } + [("Cost to build them", Fmt.money(L.cogs))], [("Back", "cancel")])
        case "line", "lineDo":
            let n = jsRound(K * T["line"].double); if p.lines >= T["maxLines"].int { return bizNo("There's no room for another \(mkLine).") }
            if op == "line" { return bizAsk("Add " + mkAn(mkLine), "Each one builds a single model. More models reach more buyers, and the rent goes up.", [(capFirst(wPl(mkLine)) + " now", "\(p.lines)"), ("Cost", Fmt.money(n)), bank], [("Build it", "pl_lineDo"), ("Never mind", "cancel")]) }
            if let r = short(n) { return r }
            b.capital -= n; b.motor?.lines += 1; return bizDone("More room", "You now have \(p.lines + 1) \(wPl(mkLine)). Design something for the new one.")
        case "bots", "botsDo":
            let all = T["bots"].array, n = jsRound(K * T["bots"][p.bots].double); if n == 0 { return bizNo("The robots already do everything they can.") }
            if op == "bots" { return bizAsk("Factory robots", "Robots make every \(mkOne) 6% cheaper to build. The staff are not thrilled.", [("Robots now", "\(p.bots) of \(all.count) stages"), ("Cost", Fmt.money(n)), ("Morale", "−6"), bank], [("Install them", "pl_botsDo"), ("Never mind", "cancel")]) }
            if let r = short(n) { return r }
            b.capital -= n; b.motor?.bots += 1; for i in b.staff.indices { b.staff[i].morale = clamp(b.staff[i].morale - 6) }
            return bizDone("Robots installed", "Every \(mkOne) now costs 6% less to build. Morale −6.")
        case "boss":
            return bizAsk("Chief designer", "When there is room for another model or an old one is badly out of date, your chief designer starts a decent, unexciting replacement.", [("Their cut", "15% on top of each design"), ("Without one", "Old models stay until you act"), ("Right now", p.boss ? "Working for you" : "Not hired")], [(p.boss ? "Let them go" : "Hire them", "pl_bossDo"), ("Never mind", "cancel")])
        case "bossDo": b.motor?.boss = !p.boss; return bizDone(p.boss ? "Designer gone" : "Designer hired", p.boss ? "Every \(mkOne) is up to you now." : "Tired models will be replaced for you.")
        default: return motorCarAct(&b, op, arg, v)
        }
    }
    /// Designing a new one: the idea, the parts, then the price and the tests.
    private func motorDesign(_ b: inout Business, _ op: String, _ v: [Int]) -> Result {
        let p = motorRun(b), T = motorT, K = bizK(b), bank = ("Company capital", Fmt.money(b.capital)), kinds = T["kind"].pairs, fuels = T["fuel"].pairs, tests = T["test"].pairs
        let busy = "Your designers can only work on two at once."
        func short(_ n: Int, _ why: String = "") -> Result? { b.capital >= n ? nil : bizNo("The company needs \(Fmt.money(n))\(why).") }
        if op == "new" && p.draft == nil { let m = motorCar(p, p.want); b.motor?.draft = m }
        guard var d = b.motor?.draft else { return bizNo(op == "rename" ? "There's nothing to name." : "Start a design first.") }
        if op == "rename" || op == "idea", v.count > 1, let k = kinds[safeIdx: v[0]], let f = fuels[safeIdx: v[1]] { d.kind = k.0; d.fuel = f.0; d.seen = nil }
        defer { if op != "build" { b.motor?.draft = d } }
        let x = T["kind"][d.kind], art = x[5].string
        switch op {
        case "new", "rename":
            if op == "rename" { d.name = motorName(p, not: d.name) }
            if motorDevs(b).count >= 2 { return bizNo(busy) }
            return bizAsk("Design a new " + mkOne, "What are you building? You can change your mind until it's built.", [("Name", d.name), ("Buyers want", wPl(T["kind"][p.want][0].string.lowercased()) + " this year")], [("Choose the parts", "pl_idea"), ("Another name", "pl_rename"), ("Never mind", "cancel")],
                          forms: [FormPick("Kind of " + mkOne, kinds.map { "\($0.1[0].string) · about \(Fmt.money(bizPx($0.1[1].int)))" }, val: kinds.firstIndex { $0.0 == d.kind }), FormPick(T["fuelT"].stringOpt ?? "Runs on", fuels.map { $0.1[0].string }, val: fuels.firstIndex { $0.0 == d.fuel })], art: art)
        case "idea", "parts":
            let forms = T["part"].pairs.map { k, q in
                FormPick(q[0].string + (p.hot == k ? " · in demand this year" : ""), q[1].strings.enumerated().map { n, t in t + (n > 0 ? " · +" + bizUnit(motorC(motorBase(d) * T["cost"][n].double)) : "") }, val: d.parts[k] ?? 1)
            }
            return bizAsk("The \(d.name)", x[6].string, [], [("See what you've got", "pl_plan"), ("Change the kind of " + mkOne, "pl_new")], forms: forms, art: art)
        case "plan", "group":
            let fee = jsRound(K * 0.004)
            if op == "plan" && v.count == motorParts.count { for (i, k) in motorParts.enumerated() { d.parts[k] = max(0, min(4, v[i])) }; d.seen = nil }
            if op == "group" {
                motorSetPrice(&d, v.first); if v.count > 1, let t = tests[safeIdx: v[1]] { d.test = t.0 }
                if let r = short(fee) { return r }
                if d.seen != true { b.capital -= fee; d.seen = true }
            }
            let know = motorKnows(b, d), care = x[3], off = motorParts.filter { d.parts[$0] != motorIdeal(b, d, $0) }.sorted { care[$0].double > care[$1].double }.prefix(2)
            let said = !know ? "You think it's good. You drew it, though." : off.isEmpty ? "Everything about it is just right." : off.map { "\(T["part"][$0][0].string): \(motorWord(b, d, $0))." }.joined(separator: " ")
            let old = motorFull(b) ? motorOld(b) : nil, test = d.test ?? "normal"
            return bizAsk("The \(d.name)", said, [("Costs to build", bizUnit(motorCost(b, d)) + " each"), ("Fair price", Fmt.money(motorFair(d)))] + (old.map { [("It replaces", "The \($0.name), your oldest")] } ?? []) + [op == "group" ? ("Company capital", Fmt.money(b.capital)) : bank],
                          [("Build it", "pl_build")] + (know ? [] : [("Ask a focus group · \(Fmt.money(fee))", "pl_group")]) + [("Change the parts", "pl_parts"), ("Not yet", "cancel")], meters: know ? [("Buyers like it", motorFit(b, d))] : [],
                          forms: [motorPriceForm(d), FormPick("Testing", tests.map { "\($0.1[0].string) · \(Fmt.money(motorDevCost(b, d, $0.0))) · \(jsRound(motorRisk(b, $0.0) * 100))% faulty" }, val: tests.firstIndex { $0.0 == test })], art: art)
        default:
            let t = v.count > 1 ? tests[safeIdx: v[1]]?.0 ?? "normal" : "normal", n = motorDevCost(b, d, t)
            if motorDevs(b).count >= 2 { return bizNo(busy) }
            motorSetPrice(&d, v.first); if let r = short(n, " to develop it") { return r }
            d.test = nil; motorBuild(&b, d, t); b.motor?.draft = nil
            return bizDone("In development", "The \(d.name) goes on sale next year. You spent \(Fmt.money(n)) on it.")
        }
    }
    /// One car you already sell.
    private func motorCarAct(_ b: inout Business, _ op: String, _ arg: String, _ v: [Int]) -> Result {
        let w = arg.components(separatedBy: ":"), k = w.count > 1 ? w[1] : ""
        guard let i = b.motor?.models.firstIndex(where: { $0.id == w[0] }), let m = b.motor?.models[i] else { return bizNo("You don't make that \(mkOne) any more.") }
        let T = motorT, K = bizK(b), P = T["part"][k], bank = ("Company capital", Fmt.money(b.capital)), name = "The \(m.name)", live = m.age != nil
        func short(_ n: Int) -> Result? { b.capital >= n ? nil : bizNo("The company needs \(Fmt.money(n)).") }
        switch op {
        case "like", "likeDo":
            let n = jsRound(K * 0.004)
            if op == "likeDo" { if let r = short(n) { return r }; if !motorKnows(b, m) { b.capital -= n; b.motor?.models[i].seen = true } }
            else if !motorKnows(b, m) { return bizAsk(name, "Ask forty strangers what they really think. With more know-how, you would see it yourself.", [("Cost", Fmt.money(n)), ("You see it yourself at", "Know-how of 50, you have \(bizBrain(b))")], [("Ask them", "pl_likeDo|" + m.id), ("Never mind", "cancel")]) }
            return bizAsk(name, "What buyers say about it.", motorParts.map { (T["part"][$0][0].string, capFirst(motorWord(b, m, $0))) }, [("Back", "cancel")], meters: [("Buyers like it", motorFit(b, m))])
        case "part" where !P.isNull:
            let n = m.parts[k] ?? 0, one = jsRound(K * 0.012), done = yrCount("bizcar" + m.id) > 0; if !live { return bizNo("It isn't on sale yet.") }
            let names = P[1].strings.enumerated().map { j, t in t + (j == n ? " (now)" : " · \(j > n ? "+" : "−")\(bizUnit(motorC(motorBase(m) * abs(T["cost"][j].double - T["cost"][n].double)))) to build") }
            return bizAsk(P[0].string, "\(name) now: \(P[1][n].string.lowercased())." + (motorKnows(b, m) ? " Buyers say: \(motorWord(b, m, k))." : ""), [("Cost to change", Fmt.money(one) + " a step"), ("A fresh look", "Any change makes it feel two years newer"), bank],
                          done ? [("Back", "cancel")] : [("Change it", "pl_partDo|\(m.id):\(k)"), ("Never mind", "cancel")], forms: done ? [] : [FormPick("Change to", names, val: min(4, n + 1))], warn: done ? "You've already changed this \(mkOne) this year." : "")
        case "partDo" where !P.isNull:
            let now = m.parts[k] ?? 0, j = max(0, min(4, v.first ?? 0)), n = jsRound(K * 0.012) * abs(j - now)
            if !live || j == now { return bizNo("You left it as it was.") }
            if yrCount("bizcar" + m.id) > 0 { return bizNo("One change a year for each model.") }
            if let r = short(n) { return r }
            b.capital -= n; yrBump("bizcar" + m.id); var x = m; x.parts[k] = j; x.age = max(0, (m.age ?? 0) - 2); let was = motorFit(b, m), new = motorFit(b, x); b.motor?.models[i] = x
            return bizDone("New and improved", "\(name) now has: \(P[1][j].string.lowercased())." + (new > was ? " Buyers like it more." : new < was ? " Buyers like it less." : " Buyers barely noticed."))
        case "price": return bizAsk("Price", "\(name) costs \(bizUnit(motorCost(b, m))) to build.", [("Now", Fmt.money(motorPrice(m))), ("Fair for this " + mkOne, Fmt.money(motorFair(m)))], [("Set the price", "pl_priceDo|" + m.id), ("Never mind", "cancel")], forms: [motorPriceForm(m)])
        case "priceDo": var x = m; motorSetPrice(&x, v.first); b.motor?.models[i] = x; return bizDone("Price set", "\(name) now sells for \(Fmt.money(motorPrice(x))).")
        case "ad", "adDo":
            let ads = T["ad"].pairs, done = yrCount("bizad" + m.id) > 0
            if !live { return bizNo("Wait until it's on sale.") }
            if done { return bizNo("One campaign a year for each model." + (op == "ad" ? " People get tired of it." : "")) }
            if op == "ad" { return bizAsk("Advertise the \(m.name)", "Buzz sells \(mkMany), and it fades by a third every year.", [bank], [("Go for it", "pl_adDo|" + m.id), ("Never mind", "cancel")], meters: [("Buzz", m.buzz)],
                forms: [FormPick("How", ads.map { k, x in let o = motorAdOdds(m, k); return "\(x[0].string) · \(Fmt.money(motorAdCost(b, k)))" + (o < 1 ? " · \(jsRound(o * 100))%" : "") }, val: ads.firstIndex { $0.0 == "tv" })], warn: T["adTip"].stringOpt ?? "Races need a strong engine, stunts need safety, and famous people need charm.") }
            let (a, x) = ads[safeIdx: v.first ?? 1] ?? ads[1], n = motorAdCost(b, a), wild = a == "race" || a == "stunt"; if let r = short(n) { return r }
            b.capital -= n; yrBump("bizad" + m.id)
            func said(_ k: String, _ usual: String) -> String { (T[k][a == "race" ? 0 : 1].stringOpt ?? usual).replacingOccurrences(of: "{T}", with: name).replacingOccurrences(of: "{t}", with: "the " + m.name) }
            if !ch(motorAdOdds(m, a)) {
                b.motor?.models[i].buzz = clamp(m.buzz - 8); if a != "star" { bizBrand(&b, -4) }
                return bizNo(wild ? said("bad", a == "race" ? "{T} finished behind a man on a bicycle." : "It landed on another \(m.name).") + " Buzz −8, brand −4." : "They took the money and were photographed with a rival's. Buzz −8.")
            }
            let buzz = clamp(m.buzz + x[2].int); b.motor?.models[i].buzz = buzz; if wild { bizBrand(&b, 5) }
            let line = ["board": "You can't go anywhere without seeing it.", "tv": "The jingle is stuck in the whole country's head.", "star": "They loved it so much that they forgot to act.", "race": said("good", "{T} won by a full lap."), "stunt": said("good", "It bounced, started, and drove off.")][a] ?? ""
            return bizDone(x[0].string, line + " Buzz +\(buzz - m.buzz)." + (wild ? " Brand +5." : ""))
        case "stop": return bizAsk("Stop making it?", "\(name) will be gone for good.", [("It sold last year", Fmt.grp(m.sold ?? 0))], [("Stop making it", "pl_stopDo|" + m.id), ("Keep it", "cancel")])
        case "stopDo":
            if motorOn(b).count < 2 && live { return bizNo("It's the only \(mkOne) you sell. Design another first.") }
            motorGone(&b, m); return bizDone("End of the line", "\(name) is history. One of them will end up in a museum. Probably.")
        default: return bizNo("That isn't available.")
        }
    }
}

/// Cars and everything built the same way.
final class BizMake: BizPlay {
    override var way: String { "make" }
    override func usual(_ g: Game) -> Int { let T = g.T("MAKE")[id]; return max(0, T["kind"].keys.firstIndex(of: T["first"].stringOpt ?? "family") ?? 0) }
    override func has(_ b: Business) -> Bool { b.motor != nil }
    override func fits(_ g: Game, _ b: Business, _ need: String) -> Bool { need == "mk" && id != "cars" && b.motor != nil }
    override func start(_ g: Game, _ b: inout Business, _ kind: Int) { g.motorStart(&b, kind) }
    override func form(_ g: Game) -> (String, [String])? { ("Your first " + (g.T("MAKE")[id]["one"].stringOpt ?? "car"), g.T("MAKE")[id]["kind"].values.map { "\($0[0].string) · about \(Fmt.money(g.bizPx($0[1].int)))" }) }
    override func act(_ g: Game, _ b: inout Business, _ op: String, _ arg: String, _ v: [Int]) -> Result { g.motorAct(&b, op, arg, v) }
    override func year(_ g: Game, _ b: inout Business, _ m: BizMarket) -> BizTurn { g.motorSettle(&b, m) }
    override func plan(_ g: Game, _ b: Business) -> (rev: Int, cogs: Int) { let y = g.motorYear(b, g.bizMarket()); return (y.rev, y.cogs) }
    override func auto(_ g: Game, _ b: inout Business) {
        let n = jsRound(g.bizK(b) * g.motorT["bots"][b.motor?.bots ?? 0].double)
        if n > 0, let h = b.heir, h.ready >= 50, b.net > 0, b.capital > n * 4 { b.capital -= n; b.motor?.bots += 1 }
    }
    override func first(_ g: Game) -> Bool {
        guard let car = g.c.biz?.motor?.alarm else { return false }
        g.c.biz?.motor?.alarm = nil
        guard let i = g.c.biz?.motor?.models.firstIndex(where: { $0.id == car }), let x = g.bizPromptOf(id == "cars" ? "car_fault" : "mk_fault") else { return false }
        g.c.biz?.motor?.models[i].scar = true; let name = g.c.biz?.motor?.models[i].name; g.c.biz?.motor?.star = name
        g.bizPrompt(x); g.c.biz?.motor?.star = nil; return true
    }
    override func words(_ g: Game, _ b: Business) -> [String: String] {
        let T = g.motorT; var w = ["car": b.motor?.star ?? g.motorOn(b).first?.name ?? "new " + g.mkOne]
        for k in ["fault", "oops", "quiet", "spin"] { if let t = T[k].stringOpt { w[k] = t } }
        return w
    }
    override func open(_ g: Game, _ b: Business) -> Double { let p = g.motorRun(b); return 1 + (0..<p.bots).reduce(0.0) { $0 + g.motorT["bots"][$1].double } + Double(p.lines - 2) * g.motorT["line"].double }
    override func rent(_ g: Game, _ b: Business) -> Double { 1 + 0.1 * Double((b.motor?.lines ?? 2) - 2) }
    override func assets(_ g: Game, _ b: Business) -> Int { jsRound(g.motorDevs(b).reduce(0.0) { $0 + Double($1.dev ?? 0) * 0.7 }) }
    override func tip(_ g: Game, _ b: Business) -> String {
        let L = g.motorOn(b), old = g.motorOld(b), T = g.motorT["part"], bad = L.min { g.motorFit(b, $0) < g.motorFit(b, $1) }
        if !g.motorFull(b) { return "You have room for another model. Design one." }
        if let o = old, (o.age ?? 0) >= 4 { return "The \(o.name) is out of date. Change a part or replace it." }
        if let m = bad, g.motorFit(b, m) < 60 {
            func off(_ k: String) -> Double { Double(abs((m.parts[k] ?? 0) - g.motorIdeal(b, m, k))) * g.motorKind(m)[3][k].double }
            let k = g.motorParts.max { off($0) < off($1) }!; return "Buyers don't love the \(m.name). Its \(T[k][0].string.lowercased()) is the problem."
        }
        if let m = L.first(where: { $0.price > 1.15 }) { return "The \(m.name) costs more than it's worth. Cut the price or improve it." }
        if let m = L.first(where: { $0.buzz < 30 }) { return "Nobody is talking about the \(m.name). Advertise it." }
        return (b.motor?.bots ?? 0) < 2 ? "Robots would make every \(g.mkOne) cheaper to build." : "Buyers are leaning toward \(T[b.motor?.next ?? "look"][0].string.lowercased()) next year. Design for it now."
    }
    private func row(_ x: String, _ t: String, _ sub: String, _ icon: String, _ art: String, bar: Int? = nil, off: Bool = false) -> Block { .row(PageRow(act: "biz:pl_" + x, title: t, sub: sub, icon: icon, art: art, bar: bar, off: off)) }
    override func screen(_ g: Game, _ b: Business) -> [Block] {
        let p = g.motorRun(b), T = g.motorT, bots = T["bots"].array.count
        func car(_ m: MotorCar) -> Block {
            let sub = g.motorAge(m) + (m.sold.map { " · \(Fmt.grp($0)) sold" } ?? "") + (m.age != nil ? " · buzz" : "")
            return .row(PageRow(to: "bizcar|" + m.id, title: m.name, sub: sub, title2: "(\(g.motorKind(m)[0].string))", icon: g.bizInd(b.ind).icon, art: g.motorKind(m)[5].string, bar: m.age == nil ? nil : m.buzz))
        }
        return [.section("Your " + g.mkMany)] + (g.motorOn(b) + g.motorDevs(b)).map(car) + [
            row("new", "Design a New \(g.capFirst(g.mkOne))…", p.draft.map { "Go on with the \($0.name)" } ?? "\(p.models.count) of \(p.lines) \(g.wPl(g.mkLine)) in use", "pencil", "tl26_467"),
            row("want", "What Buyers Want", "\(g.wPl(T["kind"][p.want][0].string)) · \(T["part"][p.hot][0].string.lowercased())", "people", "chart_arrow"),
            row("last", "Last Year's Sales", p.last.map { Fmt.grp($0.sold) + " " + g.mkMany } ?? "Ready after your first year", "chart", "tl26_518", off: p.last == nil),
            .section(T["shop"].stringOpt ?? "Factory"), row("line", "Add " + g.mkAn(g.mkLine.split(separator: " ").map { g.capFirst(String($0)) }.joined(separator: " ")), "\(p.lines) now", "wrench", "tl26_114", off: p.lines >= T["maxLines"].int),
            row("bots", "Factory Robots", p.bots >= bots ? "Fully automated" : "Cheaper to build, grumpier staff", "spark", "tl26_261", bar: jsRound(Double(p.bots) / Double(bots) * 100), off: p.bots >= bots),
            row("boss", "Chief Designer", p.boss ? "Replaces tired models for you" : "Not hired", "id", "job_mech_engineer")]
    }
    override func page(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        guard id == "bizcar", let m = b.motor?.models.first(where: { $0.id == arg }) else { return nil }
        let live = m.age != nil, know = g.motorKnows(b, m), done = g.yrCount("bizad" + m.id) > 0
        let top: [CardLine] = [.fact(g.motorKind(m)[0].string, "\(g.motorFuel(m)[0].string) · \(g.motorAge(m).lowercased())"), .fact("Sells for", Fmt.money(g.motorPrice(m))), .fact("Costs to build", g.bizUnit(g.motorCost(b, m)))]
            + (m.review.map { [.fact("Review score", "\($0)/100")] } ?? []) + (live ? [.stat("Buzz", m.buzz)] : [])
        var L: [Block] = [.card(nil, top), row("like|" + m.id, "What Buyers Think", know ? "How much they like it" : "Ask a focus group", "people", "critic_review", bar: know ? g.motorFit(b, m) : nil)]
        if live { L.append(row("ad|" + m.id, "Advertise", done ? "Done for this year" : "Make people want it", "spark", "popularity_meter", off: done)) }
        L.append(row("price|" + m.id, "Price", Fmt.money(g.motorPrice(m)) + " · " + Fmt.money(g.motorFair(m)) + " is fair", "coin", "payday"))
        if live { L.append(.section("Parts")); L += g.motorT["part"].pairs.map { k, x in let n = m.parts[k] ?? 0; return row("part|\(m.id):\(k)", x[0].string, x[1][n].string, "wrench", x[2].string, bar: max(5, n * 25)) } }
        return GamePage(m.name, L + [.section("The end"), row("stop|" + m.id, "Stop Making It", live ? "Make room for something new" : "Cancel it, and lose what you spent", "exit", "sign_sale")])
    }
    override func dev(_ g: Game, _ b: inout Business, _ k: String) -> String {
        var p = g.motorRun(b)
        switch k {
        case "launch": let n = g.motorDevs(b).count; var rows: [[String]] = []; g.motorLaunch(&b, &rows); return n > 0 ? "\(n) now on sale." : "Nothing is in development."
        case "fault":
            guard let m = g.motorOn(b).first else { return "You don't sell anything." }
            b.motor?.alarm = m.id; g.c.biz = b; g.s.pending = nil; g.s.pq = nil; _ = first(g); b = g.c.biz ?? b; return "The \(m.name) has a problem."
        case "perfect": for i in p.models.indices { for k in g.motorParts { p.models[i].parts[k] = g.motorIdeal(b, p.models[i], k) } }; b.motor = p; return "Everything is exactly what buyers want."
        case "buzz": for i in p.models.indices where p.models[i].age != nil { p.models[i].buzz = 100 }; b.motor = p; return "Everybody is talking about your \(g.mkMany)."
        case "plant": b.motor?.lines = g.motorT["maxLines"].int; b.motor?.bots = g.motorT["bots"].array.count; return "Every line and all the robots."
        case "green": b.motor?.green = 95; return (g.motorT["going"].stringOpt ?? "Going electric") + ": 95/100."
        case "taste":
            p.hot = p.next; p.next = g.pickS(g.motorParts.filter { $0 != p.hot }); p.want = g.pickS(g.motorT["kind"].keys.filter { $0 != p.want }); b.motor = p
            return "Buyers now want \(g.motorT["kind"][p.want][0].string.lowercased())s and \(g.motorT["part"][p.hot][0].string.lowercased())."
        default: return "That isn't available."
        }
    }
}
