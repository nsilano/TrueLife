import Foundation

// Kitchens: build a menu dish by dish, keep a chef happy, pick your spot and survive the critics.
// Eight businesses share it. Each has its own dishes, spots, names for its upgrades, and one thing nobody else does (twist). Mirrors KITCH in web/src/work.js.

public struct KitDish: Codable, Equatable { public var n: String, yrs: Int }
/// `cut` is the chef's pay as a share of the company's size, `fav` the kind of food they love to make.
public struct KitChef: Codable, Equatable { public var name: String, skill: Int, ego: Int, fav: String, mood: Int, cut: Double }
public struct KitSale: Codable, Equatable { public var n: String, c: Int, rev: Int }
public struct KitLast: Codable, Equatable { public var rev: Int, food: Int, chef: Int, dishes: [KitSale] }
public struct KitRun: Codable, Equatable {
    /// `price` is a share of the usual price, `stars` the food rating, `reg` the regulars.
    public var menu: [KitDish], star: String, price = 1.0, spot: String, kitchen = 0, room = 0, stars = 45, reg = 35, hot: String, next: String
    public var chef: KitChef? = nil, chefs: [KitChef] = []
    /// The special thing: a choice ("plan") or picks per field ("mix"). `aim` is what people secretly want: best and second best per field.
    public var plan: String? = nil, mix: [Int]? = nil, aim: [[Int]] = [], tried: [Int]? = nil, seen: [[String]]? = nil
    public var last: KitLast? = nil
    /// Ages when the chef last blew up and a critic last came.
    public var mad: Int? = nil, critic: Int? = nil
}
struct KitYear { var L: [(m: KitDish, d: Double, n: Int, rev: Double)], rev: Int, food: Int, chef: Int }

extension Game {
    var kitT: JSON { T("KITCH") }
    var kitTags: [String] { kitT["tag"].keys }
    func kitNoun(_ k: String) -> String { kitT["tag"][k].string }
    func kitK(_ b: Business) -> JSON { kitT["kind"][b.ind] }
    func kitTw(_ b: Business) -> JSON { kitK(b)["twist"] }
    func kitRun(_ b: Business) -> KitRun { b.kit ?? KitRun(menu: [], star: "", spot: "", hot: "old", next: "light") }
    func kitSpot(_ b: Business) -> JSON { let S = kitK(b)["spots"], x = S[b.kit?.spot ?? ""]; return x.isNull ? S.values[0] : x }
    func kitDish(_ b: Business, _ n: String) -> JSON { kitK(b)["dishes"][n] }
    func kitLikes(_ b: Business) -> [String] { kitSpot(b)[3].string.components(separatedBy: ",") }
    func kitSlots(_ b: Business) -> Int { kitT["slots"][b.kit?.kitchen ?? 0].int }
    func kitGear(_ b: Business, _ k: String) -> Int { k == "kitchen" ? b.kit?.kitchen ?? 0 : b.kit?.room ?? 0 }
    func kitUsd(_ n: Double) -> String { bizUnit(Double(max(1, bizPxD(n)))) }
    func kitUp(_ n: Int) -> Double { kitT["up"][n].double }
    /// How well you cook yourself: practice, culinary school and a bit of sense. It gets thin when you have more than two places to be.
    func kitSelf(_ b: Business) -> Int {
        let school = c.ed.degrees.contains { $0.field == "Culinary arts" } ? 22.0 : 0, me: Double = Double(c.skills["cooking"] ?? 0) * 0.62 + Double(c.st.smarts) * 0.12 + school + 8
        return clamp(jsRound(me * (b.locs > 2 ? 0.5 : 1)))
    }
    func kitCook(_ b: Business) -> Int { b.kit?.chef?.skill ?? (b.run == true ? 35 : kitSelf(b)) }
    /// How many dishes one kitchen can watch before things start to burn.
    func kitCan(_ b: Business) -> Int { 3 + kitCook(b) / 22 }
    func kitQ(_ b: Business, _ m: KitDish) -> Int {
        let d = kitDish(b, m.n), p = kitRun(b), cook = Double(kitCook(b)), crew = b.staff.isEmpty ? 25 : Double(b.staff.reduce(0) { $0 + $1.skill }) / Double(b.staff.count)
        let base: Double = 12 + T("FOOD_SUP")[b.sup ?? "basic"][2].double * 0.4 + cook * 0.42 + (crew - 50) * 0.08
        let hard: Double = max(0, kitT["need"][d["hard"].int].double - cook) * 0.7 + Double(max(0, p.menu.count - kitCan(b)) * 6)
        let love: Int = p.chef.map { d["tags"].strings.contains($0.fav) } == true ? 8 : 0, more: Int = love + min(3, m.yrs) * 2 + p.kitchen * 2
        return clamp(jsRound(base - hard + Double(more)))
    }
    /// How strongly one dish pulls people in here: how good it is, whether this crowd likes that sort of thing, and this year's craze.
    func kitPull(_ b: Business, _ m: KitDish) -> Double {
        let tags = kitDish(b, m.n)["tags"].strings, L = kitLikes(b), crowd = L.contains(tags[0]) ? 1.3 : tags.count > 1 && L.contains(tags[1]) ? 1.15 : 1.0
        let good: Double = (0.35 + Double(kitQ(b, m)) / 100) * crowd * (tags.contains(b.kit?.hot ?? "") ? 1.25 : 1)
        return good * (m.yrs > 0 ? 1 : 1.08) * (b.kit?.star == m.n ? 1.3 : 1)
    }
    /// What people think a meal here is worth, next to the usual price.
    func kitWorth(_ b: Business) -> Double { 0.87 + Double(b.kit?.stars ?? 45) / 100 * 0.3 + Double(b.kit?.room ?? 0) * 0.04 + kitSpot(b)[4].double }
    func kitFlow(_ b: Business) -> Double { pow(1.2 / (1 + 0.2 * pow((b.kit?.price ?? 1) / kitWorth(b), 6)), 1.6) }
    func kitCut(_ b: Business) -> Double { T("FOOD_SUP")[b.sup ?? "basic"][3].double * foodCut(b, b.sup ?? "basic") }
    func kitCost(_ b: Business, _ n: String) -> Double { let d = kitDish(b, n); return Double(jsRound(Double(bizPx(d["price"].int)) * d["cost"].double * kitCut(b) * 100)) / 100 }
    func kitAsk(_ b: Business, _ n: String) -> Double { max(0.01, Double(jsRound(Double(bizPx(kitDish(b, n)["price"].int)) * (b.kit?.price ?? 1) * 100)) / 100) }
    /// A year of meals. A second dish for the same people adds less, so a varied menu beats a long one.
    func kitYear(_ b: Business, _ M: BizMarket, _ luck: () -> Double = { 1 }, _ tw: Double = 1) -> KitYear {
        let p = kitRun(b), sp = kitSpot(b); var same: [String: Int] = [:], sum = 0.0
        var L = p.menu.map { (m: $0, d: kitPull(b, $0) * luck(), n: 0, rev: 0.0) }.sorted { $0.d > $1.d }
        for i in L.indices { let t = kitDish(b, L[i].m.n)["tags"][0].string; L[i].d *= pow(0.62, Double(same[t] ?? 0)); same[t, default: 0] += 1; sum += L[i].d }
        let crowd: Double = bizPool(b, M) * bizRunWell(b) * 0.8 * (kitK(b)["pull"].doubleOpt ?? 1) * (0.87 + Double(bizUp(b)) / 100 * 0.25)
        let place: Double = pow(sum / 3, 0.38) * sp[2].double * (1 + Double(p.stars - 50) / 330) * (1 + Double(p.room) * 0.03)
        let all: Double = sum > 0 ? crowd * place * (kitTw(b)["keep"].int == 1 ? 0.94 + Double(p.reg) / 100 * 0.18 : 1) * tw * kitFlow(b) : 0
        var rev = 0.0, food = 0.0
        for i in L.indices {
            let at: Double = all * L[i].d / sum, n = L[i].m.n
            L[i].rev = at * p.price; L[i].n = max(1, jsRound(L[i].rev / kitAsk(b, n))); rev += L[i].rev; food += at * kitDish(b, n)["cost"].double * kitCut(b)
        }
        return KitYear(L: L, rev: jsRound(rev), food: jsRound(food), chef: p.chef.map { jsRound(bizK(b) * $0.cut) } ?? 0)
    }
    func kitAims(_ b: Business) -> [[Int]] { kitTw(b)["fields"].array.map { f in let n = f[1].array.count, a = ri(0, n - 1); return [a, (a + ri(1, n - 1)) % n] } }
    func kitChef(_ lo: Int = 30, _ hi: Int = 92) -> KitChef {
        let skill = ri(lo, hi), cut: Double = (0.012 + pow(Double(skill) / 100, 2.2) * 0.055) * Double(ri(88,112)) * 100
        return KitChef(name: pickS(Game.actorFirst) + " " + pickS(Game.actorLast), skill: skill, ego: clamp(jsRound(Double(skill) * 0.5 + Double(ri(-5,45)))), fav: pickS(kitTags), mood: ri(60,80), cut: Double(jsRound(cut)) / 10000)
    }
    func kitStart(_ b: inout Business, _ pick: Int) {
        let K = kitK(b), spots = K["spots"].keys, types = bizInd(b.ind).types
        var p = KitRun(menu: types.map { KitDish(n: $0, yrs: 0) }, star: types[0], spot: spots[safeIdx: pick] ?? spots[0], hot: pickS(kitTags), next: pickS(kitTags))
        p.chef = kitChef(36, 52); p.chefs = (0..<3).map { _ in kitChef() }; p.aim = kitAims(b); p.plan = K["twist"]["opts"].isNull ? nil : "none"
        b.kit = p; b.sup = b.sup ?? "basic"
    }

    // MARK: The one thing only this business does
    func kitPicked(_ b: Business, _ P: [Int]? = nil) -> String {
        let F = kitTw(b)["fields"].array, P = P ?? b.kit?.mix ?? [], w = F.indices.map { F[$0][1][P[safeIdx: $0] ?? 0].string }
        return w.enumerated().map { $0 == 0 ? $1 : $1.prefix(1).lowercased() + $1.dropFirst() }.joined(separator: " with ")
    }
    func kitScore(_ b: Business, _ P: [Int]) -> Double { let A = b.kit?.aim ?? []; return P.indices.reduce(0.0) { $0 + (P[$1] == A[safeIdx: $1]?[0] ? 1 : P[$1] == A[safeIdx: $1]?[1] ? 0.5 : 0) } / Double(max(1, P.count)) }
    func kitCrew(_ b: Business) -> Double { b.staff.isEmpty ? 20 : b.staff.reduce(0.0) { $0 + Double($1.skill) * 0.6 + Double($1.morale) * 0.4 } / Double(b.staff.count) }
    func kitOdds(_ b: Business, _ o: JSON) -> Double { min(0.95, max(0.08, o[3].double + ((kitTw(b)["by"].string == "chef" ? Double(kitCook(b)) : kitCrew(b)) - 50) / 140)) }
    func kitHint(_ b: Business) -> String { let F = kitTw(b)["fields"]; return !F.isNull && bizBrain(b) >= 50 ? (b.kit?.aim.first ?? []).sorted().map { F[0][1][$0].string.lowercased() }.joined(separator: " or ") : "" }
    func kitWords(_ n: Double) -> String { n >= 0.9 ? "They love it" : n >= 0.4 ? "They like it" : "They hate it" }
    /// The year's result: what it does to sales, and a line for the yearly report.
    func kitTwist(_ b: inout Business) -> (m: Double, fee: Int, word: Double, food: Int, row: [String]?) {
        let p = kitRun(b), T = kitTw(b), name = T["t"].string
        if T.has("opts") {
            let o = T["opts"][p.plan ?? "none"]; if o[1].double == 0 { return (1, 0, 0, 0, nil) }
            let ok = ch(kitOdds(b, o)), fee = jsRound(bizK(b) * o[1].double)
            return (1 + (ok ? o[2].double : -o[4].double), fee, ok ? o[2].double * 25 : -o[4].double * 50, ok ? 2 : -4, [name, o[ok ? 5 : 6].string])
        }
        guard let P = p.mix else { return (1, 0, 0, 0, nil) }
        let s = kitScore(b, P), row = [name, capFirst(T[s >= 0.75 ? "hit" : s >= 0.4 ? "ok" : "flop"].string.replacingOccurrences(of: "{pick}", with: kitPicked(b).lowercased()))]
        if T["keep"].int == 1 { b.kit?.reg = clamp(jsRound(Double(p.reg) + s * 26 - 9)); return (1, 0, s * 3, 0, row) }
        b.kit?.mix = nil; return (1 + s * 0.24 - 0.07, 0, s * 9 - 3, s >= 0.75 ? 3 : s < 0.4 ? -3 : 0, row)
    }
    func kitSettle(_ b: inout Business, _ M: BizMarket) -> BizTurn {
        let tw = kitTwist(&b), y = kitYear(b, M, { Double(ri(90,110)) / 100 }, tw.m)
        var p = kitRun(b), rows: [[String]] = [], W = 0.0, q = 0.0
        for r in y.L { let k = r.m.n == p.star ? 2.0 : 1; W += k; q += Double(kitQ(b, r.m)) * k }
        let was = p.stars, tidy: Double = Double(bizUp(b) - 50) * 0.04 + Double(tw.food)
        p.stars = clamp(jsRound(Double(was) * 0.5 + q / max(1, W) * 0.5 + tidy)); rows.append(["Food rating", "\(p.stars)/100 (\(Fmt.signed(p.stars - was)))"])
        if let top = y.L.max(by: { $0.rev < $1.rev }) { rows.append(["Best seller", "\(top.m.n) · \(Fmt.grp(top.n))"]) }
        if let r = tw.row { rows.append(r) }
        p.last = KitLast(rev: y.rev, food: y.food, chef: y.chef, dishes: y.L.map { KitSale(n: $0.m.n, c: $0.n, rev: jsRound($0.rev)) })
        for i in p.menu.indices { p.menu[i].yrs += 1 }
        let food = T("FOOD_SUP")[b.sup ?? "basic"][2].int
        if var h = p.chef {
            let likes = p.menu.contains { kitDish(b, $0.n)["tags"].strings.contains(h.fav) }
            var d = ri(-5,2) - jsRound(Double(h.ego) / 22); d += p.stars >= 70 ? 5 : 0; d += food < 35 ? -5 : food >= 88 ? 3 : 0; d += likes ? 2 : -3
            h.mood = clamp(h.mood + d); if h.skill < 96 && ch(0.6) { h.skill += 1 }
            p.chef = h
        } else if b.run != true && c.prison == nil {
            var n = c.skills["cooking"] ?? 0; learnTo(&n, 4); c.skills["cooking"] = n; add("stress", b.locs > 2 ? 10 : 6); rows.append(["You cooked", "Cooking skill \(n), stress up"])
        }
        p.hot = p.next; p.next = pickS(kitTags.filter { $0 != p.hot }); p.chefs = (0..<3).map { _ in kitChef() }; p.seen = nil
        if kitTw(b)["keep"].int != 1 || ch(0.2) { p.aim = kitAims(b) }
        b.kit = p
        let word: Double = Double(p.stars - 52) / 6 + (1 / p.price * kitWorth(b) - 1) * 16 + tw.word
        return BizTurn(rev: y.rev, cogs: y.food + y.chef + tw.fee, word: word, rows: rows)
    }

    // MARK: Buttons
    func kitDeal() -> Double { 1 - min(0.12, max(0, Double(c.st.charm - 50) / 400)) }
    /// A chef earns an ordinary wage on the payroll, and `kitPay` on top.
    func kitAll(_ b: Business, _ h: KitChef) -> Int { bizWage(b) + kitPay(b, h) }
    func kitPay(_ b: Business, _ h: KitChef) -> Int { jsRound(bizK(b) * h.cut * (h == b.kit?.chef ? 1 : kitDeal())) }
    func kitEgo(_ n: Int) -> String { n >= 70 ? "Enormous" : n >= 45 ? "Healthy" : "Hardly any" }
    func kitArt(_ n: String) -> String { Art.productIcon[n] ?? n }
    var kitPrices: [(Double, String)] { kitT["price"].pairs.map { (Double($0.0) ?? 1, $0.1.string) }.sorted { $0.0 < $1.0 } }
    func kitPriceName(_ x: Double) -> String { kitPrices.first { abs($0.0 - x) < 0.001 }?.1 ?? "Normal" }
    func kitPct(_ x: Double) -> String { "\(jsRound(x * 100))%" }
    func kitAct(_ b: inout Business, _ op: String, _ arg: String, _ v: [Int]) -> Result {
        switch op {
        case "dish", "dishOn", "dishOff", "dishStar": return kitDishAct(&b, op, arg)
        case "chef", "self", "selfDo", "care", "careDo", "hire", "hireDo": return kitChefAct(&b, op, arg)
        case "twist", "taste", "twistDo": return kitTwistAct(&b, op, v)
        default: return kitPlaceAct(&b, op, arg, v)
        }
    }
    private func kitDishAct(_ b: inout Business, _ op: String, _ name: String) -> Result {
        let p = kitRun(b), d = kitDish(b, name), m = p.menu.first { $0.n == name }, n = jsRound(bizK(b) * kitT["dish"].double), tags = d["tags"].strings, L = kitLikes(b)
        if d.isNull { return bizNo("Nobody here knows how to make that.") }
        switch op {
        case "dish":
            var rows = [("Sells for", kitUsd(d["price"].double * p.price)), ("Ingredients", bizUnit(kitCost(b, name))), ("This crowd", L.contains(tags[0]) ? "Loves this sort of thing" : tags.count > 1 && L.contains(tags[1]) ? "Likes this sort of thing" : "Has other favorites")]
            if tags.contains(p.hot) { rows.append(("This year", "It's a craze")) }
            if m == nil { rows.append(("Recipe and training", Fmt.money(n))) }
            var btn: [(String, String)] = []
            if m == nil { btn = [("Put it on the menu", "pl_dishOn|" + name), ("Never mind", "cancel")] }
            else { if p.star != name { btn.append(("Make it the signature dish", "pl_dishStar|" + name)) }; if p.menu.count > 1 { btn.append(("Take it off the menu", "pl_dishOff|" + name)) }; btn.append(("Back", "cancel")) }
            return bizAsk(name, capFirst(Fmt.list(tags.map(kitNoun))) + ". " + kitT["hard"][d["hard"].int].string + ".", rows, btn, meters: [(m != nil ? "Tastes" : "Would taste", kitQ(b, m ?? KitDish(n: name, yrs: 0)))],
                          warn: m != nil && p.star != name ? "The signature dish sells best, and it counts double for your food rating." : "", art: kitArt(d["art"].string))
        case "dishOn":
            if m != nil { return bizNo("It's already on the menu.") }
            if p.menu.count >= kitSlots(b) { return bizNo("The kitchen only has room for \(kitSlots(b)) dishes. Take one off, or upgrade it.") }
            if b.capital < n { return bizNo("The company needs \(Fmt.money(n)).") }
            b.capital -= n; b.kit?.menu.append(KitDish(n: name, yrs: 0))
            return bizDone("New on the menu", name + ": " + ["the staff have already eaten four.", "chalked up on the board, spelled right the second time.", "somebody ordered it before the ink was dry."][name.count % 3])
        case "dishStar":
            if m == nil { return bizNo("That isn't on the menu.") }
            b.kit?.star = name; return bizDone("Signature dish", "\(name) is what \(b.name) is known for now.")
        default:
            if m == nil { return bizNo("That isn't on the menu.") }
            if p.menu.count < 2 { return bizNo("You need something to sell.") }
            var q = p; q.menu.removeAll { $0.n == name }; if q.star == name { q.star = q.menu[0].n }; b.kit = q
            return bizDone("Off the menu", "\(name) is gone. Two people will complain about it for years.")
        }
    }
    private func kitChefAct(_ b: inout Business, _ op: String, _ arg: String) -> Result {
        let p = kitRun(b), h = p.chef, K = bizK(b), mine = kitSelf(b), tired = Fmt.signed(b.locs > 2 ? 10 : 6)
        switch op {
        case "chef":
            guard let h else {
                return bizAsk("You're cooking", "Every plate at \(b.name) is yours. It saves a chef's pay and wears you out.", [("Your cooking", "\(mine)/100"), ("Comes from", "Cooking skill, culinary school, smarts"), ("Each year", "Cooking \(learnText(4)), stress \(tired)")] + (b.locs > 2 ? [("You're spread thin", "Half your skill, over \(Fmt.grp(b.locs)) places")] : []), [("Back", "cancel")])
            }
            return bizAsk(h.name, "\(kitK(b)["chef"].string) at \(b.name).", [("Pay", Fmt.money(kitAll(b, h)) + " a year"), ("Loves to make", kitNoun(h.fav)), ("Ego", kitEgo(h.ego)), ("Can handle", "\(kitCan(b)) dishes")],
                          (yrCount("bizchef") > 0 ? [] : [("Treat them well…", "pl_care")]) + [("Cook it yourself (\(mine)/100)", "pl_self"), ("Back", "cancel")], meters: [("Cooking", h.skill), ("Mood", h.mood)])
        case "self":
            return bizAsk("Cook it yourself?", (h.map { "\($0.name) leaves today, and you" } ?? "You") + " put on the apron.", [("Your cooking", "\(mine)/100")] + (h.map { [("Theirs", "\($0.skill)/100"), ("You save", Fmt.money(kitPay(b, $0)) + " a year")] } ?? []) + [("Stress", tired + " a year")], [("Take over the kitchen", "pl_selfDo"), ("Never mind", "cancel")])
        case "selfDo":
            guard let h else { return bizNo("You already do the cooking.") }
            b.kit?.chef = nil; return bizDone("Your kitchen now", "\(h.name) left the hat behind. It's a bit big.")
        case "care", "careDo":
            guard var h else { return bizNo("There's no chef to spoil but you.") }
            let n = jsRound(K * 0.01), kind = 6 + jsRound(Double(c.st.charm) / 12)
            if op == "care" { return bizAsk("Treat \(h.name.components(separatedBy: " ")[0]) well", "One thing a year. An unhappy chef walks out.", [("Say something kind", "Mood +\(kind) (charm)"), ("Give a raise", "Mood +28, pay +15%"), ("Send them to a master", "\(Fmt.money(n)), cooking +4 to +8")],
                [("Say something kind", "pl_careDo|kind"), ("Give a raise", "pl_careDo|raise"), ("Send them to a master", "pl_careDo|learn"), ("Back", "cancel")], meters: [("Mood", h.mood)]) }
            if yrCount("bizchef") > 0 { return bizNo("One thing a year. They'd get suspicious.") }
            if arg == "learn" && b.capital < n { return bizNo("The company needs \(Fmt.money(n)).") }
            yrBump("bizchef"); defer { b.kit?.chef = h }
            if arg == "learn" { b.capital -= n; let was = h.skill; h.skill = min(98, was + ri(4,8)); h.mood = clamp(h.mood + 5); return bizDone("Back from the master", "\(h.name) came home with new knives and a new accent. Cooking +\(h.skill - was).") }
            if arg == "raise" { h.cut *= 1.15; h.mood = clamp(h.mood + 28); return bizDone("Raise given", "\(h.name) hugged you. There was flour everywhere. Mood +28.") }
            h.mood = clamp(h.mood + kind); return bizDone("Well said", "You told \(h.name) the soup changed your life. Mood +\(kind).")
        default:
            guard let i = Int(arg), var x = p.chefs[safeIdx: i] else { return bizNo("They found another kitchen.") }
            if op == "hire" { return bizAsk(x.name, h.map { "\($0.name) would have to go." } ?? "You could finally sit down.", [("Pay", Fmt.money(kitAll(b, x)) + " a year" + (kitDeal() < 1 ? " (your charm helped)" : ""))] + (h.map { [("You pay now", Fmt.money(kitAll(b, $0)) + " a year")] } ?? []) + [("Loves to make", kitNoun(x.fav)), ("Ego", kitEgo(x.ego))],
                [("Hire them", "pl_hireDo|" + arg), ("Never mind", "cancel")], meters: [("Cooking", x.skill), h.map { ("Your chef now", $0.skill) } ?? ("Your cooking", mine)], art: "chef_hat") }
            x.cut *= kitDeal(); b.kit?.chef = x; b.kit?.chefs.remove(at: i); return bizDone("Hired", "\(x.name) tasted everything, sighed, and got to work.")
        }
    }
    /// Prices, place, upgrades and reports.
    private func kitPlaceAct(_ b: inout Business, _ op: String, _ arg: String, _ v: [Int]) -> Result {
        let p = kitRun(b), K = kitK(b), k = bizK(b), bank = ("Company capital", Fmt.money(b.capital)), here = kitSpot(b)
        func short(_ n: Int) -> Result? { b.capital >= n ? nil : bizNo("The company needs \(Fmt.money(n)).") }
        switch op {
        case "price":
            let L = kitPrices, usual = kitDish(b, p.star)["price"].double
            return bizAsk("Prices", "Good food in a nice place can charge more.", [("Now", kitPriceName(p.price)), ("Your place is worth", "About \(kitPct(kitWorth(b))) of the usual price"), ("Overcharging", "Fewer guests, worse reputation")], [("Set the prices", "pl_priceDo"), ("Never mind", "cancel")], meters: [("Food rating", p.stars)],
                          forms: [FormPick("Prices", L.map { "\($0.1) · \(p.star) for \(kitUsd(usual * $0.0))" }, val: L.firstIndex { abs($0.0 - p.price) < 0.001 })])
        case "priceDo": if let x = kitPrices[safeIdx: v.first ?? -1] { b.kit?.price = x.0 }; return bizDone("Prices set", "Prices are now \(kitPriceName(b.kit?.price ?? 1).lowercased()).")
        case "spot", "spotDo":
            let free = K["free"].int == 1, n = free ? 0 : jsRound(k * kitT["move"].double), done = yrCount("bizspot") > 0, S = K["spots"].pairs
            let short_ = ["old": "classics", "light": "light", "rich": "filling", "fancy": "fancy", "wild": "strange", "kids": "kids"]
            if op == "spot" {
                let names = S.map { x in "\(x.1[0].string) · \(x.1[3].string.components(separatedBy: ",").map { short_[$0] ?? "" }.joined(separator: ", ")) · rent \(kitPct(x.1[1].double))" }
                return bizAsk("Where you trade", here[5].string, [("Now", here[0].string), ("They like", Fmt.list(kitLikes(b).map(kitNoun))), ("Moving", free ? "Free, once a year" : Fmt.money(n))] + (free ? [] : [bank]), done ? [("Back", "cancel")] : [("Move there", "pl_spotDo"), ("Stay", "cancel")],
                              forms: done ? [] : [FormPick("Move to", names, val: S.firstIndex { $0.0 == p.spot })], warn: done ? "You've already moved this year." : "")
            }
            guard let x = S[safeIdx: v.first ?? -1], x.0 != p.spot else { return bizNo("You stayed where you are.") }
            if done { return bizNo("You've already moved this year.") }
            if let r = short(n) { return r }
            b.capital -= n; yrBump("bizspot"); b.kit?.spot = x.0; if !free { b.kit?.reg = clamp(p.reg - 10) }
            return bizDone("New spot", x.1[0].string + ". " + x.1[5].string)
        case "gear", "gearDo":
            let G = K["gear"][arg], l = kitGear(b, arg), n = jsRound(k * kitUp(l)); if G.isNull { return bizNo("That isn't available.") }
            if op == "gear" {
                let rows = l >= 3 ? [("Upgrade", "It doesn't get better than this")] : [("Next", G[1][l + 1].string), ("Cost", Fmt.money(n)), ("What it does", arg == "kitchen" ? "Room for \(kitT["slots"][l + 1].int) dishes, better food" : "More guests, who pay more"), bank]
                return bizAsk(G[0].string, "You have: \(G[1][l].string.lowercased()).", rows, l >= 3 ? [("Back", "cancel")] : [("Upgrade it", "pl_gearDo|" + arg), ("Never mind", "cancel")])
            }
            if l >= 3 { return bizNo("It doesn't get better than this.") }
            if let r = short(n) { return r }
            b.capital -= n; if arg == "kitchen" { b.kit?.kitchen = l + 1 } else { b.kit?.room = l + 1 }
            return bizDone("Upgraded", "\(G[0].string): \(G[1][l + 1].string.lowercased()).")
        case "crowd": return bizAsk("What people want", "Crazes change every year. A dish that fits one sells better.", [("The craze this year", capFirst(kitNoun(p.hot))), ("Next year may bring", capFirst(kitNoun(p.next))), ("People here always like", capFirst(Fmt.list(kitLikes(b).map(kitNoun))))], [("Back", "cancel")], meters: [("Demand", bizMarket().d[b.ind] ?? 50), ("Your food rating", p.stars)])
        case "last":
            guard let L = p.last else { return bizNo("Your first report arrives after a year.") }
            return bizAsk("Last year's orders", "\(Fmt.money(L.rev)) went through the till.", L.dishes.sorted { $0.rev > $1.rev }.prefix(5).map { ($0.n, "\(Fmt.grp($0.c)) sold · \(Fmt.money($0.rev))") } + [("Ingredients", Fmt.money(L.food))] + (L.chef > 0 ? [("The chef", Fmt.money(L.chef))] : []), [("Back", "cancel")])
        default: return bizNo("That isn't available.")
        }
    }
    private func kitTwistAct(_ b: inout Business, _ op: String, _ v: [Int]) -> Result {
        let p = kitRun(b), T = kitTw(b), name = T["t"].string, k = bizK(b), opts = T["opts"].pairs, F = T["fields"].array, keep = T["keep"].int == 1
        if !opts.isEmpty {
            if op == "twist" {
                let real = opts.filter { $0.1[1].double > 0 }, names = opts.map { x in x.1[0].string + (x.1[1].double > 0 ? " · \(Fmt.money(jsRound(k * x.1[1].double))) · \(kitPct(kitOdds(b, x.1)))" : "") }
                let now = T["opts"][p.plan ?? "none"][0].string, by = T["by"].string == "chef" ? "Whoever cooks (\(kitCook(b))/100)" : "Your staff's skill and morale (\(jsRound(kitCrew(b)))/100)"
                return bizAsk(name, T["x"].string, [("Now", now), ("Odds depend on", by), ("Paid", "At the end of each year")], [("That's the plan", "pl_twistDo"), ("Never mind", "cancel")], forms: [FormPick("Every year", names, val: opts.firstIndex { $0.0 == p.plan })],
                              warn: "When it works: " + real.map { "+" + kitPct($0.1[2].double) }.joined(separator: ", ") + " sales. When it doesn't: " + real.map { "−" + kitPct($0.1[4].double) }.joined(separator: ", ") + ".")
            }
            guard op == "twistDo", let x = opts[safeIdx: v.first ?? -1] else { return bizNo("Pick something first.") }
            b.kit?.plan = x.0; return bizDone(name, x.0 == "none" ? "Nothing special this year. That's allowed." : "\(x.1[0].string). It starts now, and carries on every year until you change it.")
        }
        let n = jsRound(k * 0.004), pick = F.indices.map { max(0, min(F[$0][1].array.count - 1, v[safeIdx: $0] ?? 0)) }
        switch op {
        case "twist": break
        case "taste":
            if p.seen != nil { return bizNo("One tasting night a year.") }
            if b.capital < n { return bizNo("The company needs \(Fmt.money(n)).") }
            b.capital -= n; b.kit?.tried = pick; b.kit?.seen = pick.indices.map { i in let a = p.aim[safeIdx: i] ?? [0, 0]; return [F[i][1][pick[i]].string, kitWords(pick[i] == a[0] ? 1 : pick[i] == a[1] ? 0.5 : 0)] }
        default:
            if keep && p.mix == pick { return bizNo("That's already your blend.") }
            b.kit?.mix = pick; b.kit?.tried = nil
            if keep && p.mix != nil { b.kit?.reg = clamp(p.reg - 12); return bizDone("New blend", "\(kitPicked(b)). Some regulars walked out. Regulars −12.") }
            return bizDone("It's decided", kitPicked(b) + (keep ? ". It's on every cup from today." : ". You'll know by the end of the year."))
        }
        let q = kitRun(b), hint = kitHint(b), tasted = q.seen.map { $0.map { ($0[0], $0[1]) } } ?? [("A tasting night", Fmt.money(n) + ", once a year")]
        return bizAsk(name, T["x"].string, [("Now", q.mix != nil ? kitPicked(b) : "Nothing chosen")] + (hint.isEmpty ? [] : [("You've heard people want", capFirst(hint))]) + tasted,
                      [("Go with it", "pl_twistDo")] + (q.seen != nil ? [] : [("Try it on forty strangers", "pl_taste")]) + [("Never mind", "cancel")], meters: keep ? [("Regulars", q.reg)] : [], forms: F.indices.map { FormPick(F[$0][0].string, F[$0][1].strings, val: q.tried?[safeIdx: $0] ?? q.mix?[safeIdx: $0] ?? 0) })
    }
}

final class BizKitchen: BizPlay {
    override var way: String { "kitchen" }
    override func has(_ b: Business) -> Bool { b.kit != nil }
    override func start(_ g: Game, _ b: inout Business, _ kind: Int) { g.kitStart(&b, kind) }
    override func form(_ g: Game) -> (String, [String])? { ("Where will you trade?", g.kitT["kind"][id]["spots"].values.map { "\($0[0].string) · rent \(g.kitPct($0[1].double))" }) }
    override func act(_ g: Game, _ b: inout Business, _ op: String, _ arg: String, _ v: [Int]) -> Result { g.kitAct(&b, op, arg, v) }
    override func year(_ g: Game, _ b: inout Business, _ m: BizMarket) -> BizTurn { g.kitSettle(&b, m) }
    override func plan(_ g: Game, _ b: Business) -> (rev: Int, cogs: Int) {
        let o = g.kitTw(b)["opts"][b.kit?.plan ?? "none"], on = o[1].double > 0, q = on ? g.kitOdds(b, o) : 0
        let y = g.kitYear(b, g.bizMarket(), { 1 }, on ? 1 + q * o[2].double - (1 - q) * o[4].double : 1)
        return (y.rev, y.food + y.chef + (on ? jsRound(g.bizK(b) * o[1].double) : 0))
    }
    /// Someone else in charge keeps a cook in the kitchen and fixes the place up now and then.
    override func auto(_ g: Game, _ b: inout Business) {
        var p = g.kitRun(b); let k = p.kitchen <= p.room ? "kitchen" : "room", n = jsRound(g.bizK(b) * g.kitUp(g.kitGear(b, k)))
        if p.chef == nil { p.chef = g.kitChef(40, 70) }; if (p.chef?.mood ?? 0) < 40 { p.chef?.mood = 60 }
        if n > 0, let h = b.heir, h.ready >= 50, b.net > 0, b.capital > n * 4 { b.capital -= n; if k == "kitchen" { p.kitchen += 1 } else { p.room += 1 } }
        b.kit = p
    }
    /// Critics and furious chefs don't wait their turn.
    override func first(_ g: Game) -> Bool {
        guard let b = g.c.biz, let p = b.kit else { return false }
        let age = g.c.age; func show(_ id: String) -> Bool { if let x = g.bizPromptOf(id) { g.bizPrompt(x); return true }; return false }
        if let h = p.chef, h.mood < 25 {
            if age - (p.mad ?? -9) >= 5 { g.c.biz?.kit?.mad = age; return show("kit_mad") }
            g.tell("biz", "\(h.name) quit \(b.name) in the middle of dinner. You're cooking until you find someone.", h: "Your chef quit", p: 56, tone: "no", row: ["Quit", h.name]); g.c.biz?.kit?.chef = nil
        }
        if b.years >= 2 && age - (p.critic ?? -9) >= 5 && g.ch(0.35) { g.c.biz?.kit?.critic = age; return show("kit_critic") }
        return false
    }
    override func words(_ g: Game, _ b: Business) -> [String: String] { let p = g.kitRun(b); return ["prod": g.pickS(p.menu.map { $0.n }).lowercased(), "dish": p.star.lowercased(), "chef": p.chef?.name ?? "The chef"] }
    override func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [("Food rating", b.kit?.stars), ("Chef's mood", b.kit?.chef?.mood)] }
    override func stat(_ g: Game, _ b: Business, _ k: String) -> Int? { k == "food" ? b.kit?.stars : k == "cook" ? g.kitSelf(b) : k == "cookhand" ? g.kitCook(b) : nil }
    override func fits(_ g: Game, _ b: Business, _ need: String) -> Bool { need == "kitch" || need == "kitchef" && b.kit?.chef != nil && (b.kit?.stars ?? 0) >= 60 }
    override func fx(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) {
        var p = g.kitRun(b)
        p.stars = clamp(p.stars + e["food"].int); if e["quit"].int == 1 { p.chef = nil }
        if var h = p.chef { h.mood = clamp(h.mood + e["chef"].int); if e.has("pay") { h.cut *= e["pay"].double }; p.chef = h }
        b.kit = p
    }
    override func open(_ g: Game, _ b: Business) -> Double { 1 + ["kitchen", "room"].reduce(0.0) { t, k in t + (0..<g.kitGear(b, k)).reduce(0.0) { $0 + g.kitUp($1) } } }
    override func rent(_ g: Game, _ b: Business) -> Double { g.kitSpot(b)[1].double * (1 + 0.04 * Double(b.kit?.room ?? 0)) }
    override func tip(_ g: Game, _ b: Business) -> String {
        let p = g.kitRun(b), T = g.kitTw(b), can = g.kitCan(b), bad = p.menu.min { g.kitQ(b, $0) < g.kitQ(b, $1) }, miss = g.kitLikes(b).first { t in !p.menu.contains { g.kitDish(b, $0.n)["tags"].strings.contains(t) } }
        let soon = "Next year may bring a craze for \(g.kitNoun(p.next)). Get ready.", name = T["t"].string
        if let h = p.chef, h.mood < 40 { return "\(h.name) is about to walk out. Do something nice." }
        if p.menu.count > can { return "Your menu is too long for the kitchen. Cut something." }
        if p.price > g.kitWorth(b) * 1.12 { return "You charge more than the food is worth. Cut the prices or cook better." }
        if p.menu.count < min(g.kitSlots(b), can) { return "You have room for another dish. Add one." }
        if let t = miss { return "People here like \(g.kitNoun(t)), and you don't serve any." }
        if let m = bad, g.kitQ(b, m) < 40 { return "The \(m.n.lowercased()) is dragging you down. Take it off or find a better chef." }
        if T.has("opts") { return p.plan == "none" ? "You're missing out on \(name.lowercased())." : soon }
        return p.mix == nil ? "You haven't chosen your \(name.lowercased())." : soon
    }
    private func row(_ x: String, _ t: String, _ sub: String, _ icon: String, _ art: String, t2: String? = nil, bar: Int? = nil, off: Bool = false) -> Block { .row(PageRow(act: "biz:pl_" + x, title: t, sub: sub, title2: t2, icon: icon, art: art, bar: bar, off: off)) }
    override func screen(_ g: Game, _ b: Business) -> [Block] {
        let p = g.kitRun(b), K = g.kitK(b), T = K["twist"], h = p.chef, F = g.T("FOOD_SUP")[b.sup ?? "basic"], worth = g.kitWorth(b), keep = T["keep"].int == 1
        let plan = T.has("opts") ? T["opts"][p.plan ?? "none"][0].string : p.mix != nil ? g.kitPicked(b) : "Nothing chosen yet"
        let fair = p.price > worth * 1.08 ? " · people grumble" : p.price < worth * 0.86 ? " · a bargain" : " · about right", mine = g.kitSelf(b)
        var L: [Block] = [.section("The Food"),
            .row(PageRow(to: "bizmenu", title: "The Menu", sub: "\(p.menu.count) of \(g.kitSlots(b)) dishes · food rating", icon: "doc", art: "service_budget", bar: p.stars)),
            row("chef", h?.name ?? "You're Cooking", h != nil ? K["chef"].string + " · mood" : "Your cooking: \(mine)/100", "id", "chef_hat", bar: h?.mood ?? mine),
            .row(PageRow(to: "bizchefs", title: "Find a Chef", sub: "\(p.chefs.count) looking for work this year", icon: "people", art: "agent_search")),
            .row(PageRow(to: "bizfoods", title: "Food Supplier", sub: F[0].string + " · quality", icon: "cup", art: Art.businessIcon["New Supplier"], bar: F[2].int)),
            row("price", "Prices", g.kitPriceName(p.price) + fair, "coin", "payday"),
            row("twist", T["t"].string, plan + (keep ? " · regulars" : ""), "star", T["art"].string, bar: keep ? p.reg : nil),
            .section("The Place"), row("spot", "Where You Trade", g.kitSpot(b)[0].string, "home", "map_pin")]
        for k in ["kitchen", "room"] { let n = g.kitGear(b, k), G = K["gear"][k]; L.append(row("gear|" + k, G[0].string, G[1][n].string, "wrench", k == "kitchen" ? "tl26_340" : "tl26_338", bar: max(6, jsRound(Double(n) / 3 * 100)))) }
        return L + [row("crowd", "What People Want", capFirst(g.kitNoun(p.hot), g) + " this year", "people", "chart_arrow"),
                    row("last", "Last Year's Orders", p.last.map { Fmt.money($0.rev) + " in sales" } ?? "Ready after your first year", "chart", "tl26_518", off: p.last == nil)]
    }
    private func capFirst(_ t: String, _ g: Game) -> String { g.capFirst(t) }
    override func page(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        let p = g.kitRun(b)
        if id == "bizmenu" {
            let over = p.menu.count - g.kitCan(b), on = p.menu.map { $0.n }
            func dish(_ n: String, _ m: KitDish?) -> Block {
                let d = g.kitDish(b, n)
                return row("dish|" + n, n, g.kitUsd(d["price"].double * (m != nil ? p.price : 1)) + " · " + (m != nil ? "tastes" : g.kitT["hard"][d["hard"].int].string.lowercased()), "cup", g.kitArt(d["art"].string), t2: n == p.star ? "(signature)" : nil, bar: m.map { g.kitQ(b, $0) })
            }
            var top: [CardLine] = [.fact("Dishes", "\(on.count) of \(g.kitSlots(b))"), .fact("People here like", Fmt.list(g.kitLikes(b).map(g.kitNoun))), .fact("This year's craze", g.kitNoun(p.hot))]
            if over > 0 { top.append(.quiet("That's \(over) more than \(p.chef?.name ?? "you") can handle, so everything tastes a little worse.")) }
            return GamePage("The Menu", [.card(nil, top), .section("On the Menu")] + p.menu.map { dish($0.n, $0) } + [.section("Add a Dish")] + g.kitK(b)["dishes"].keys.filter { !on.contains($0) }.map { dish($0, nil) })
        }
        if id == "bizchefs" {
            let now = p.chef.map { "\($0.name) · \($0.skill)/100" } ?? "You · \(g.kitSelf(b))/100"
            return GamePage("Find a Chef", [.card(nil, [.fact("In the kitchen now", now), .quiet("New people look for work every year. Great chefs cost more and get upset more easily.")]), .section("Looking for Work")]
                + p.chefs.enumerated().map { k, h in row("hire|\(k)", h.name, Fmt.money(g.kitAll(b, h)) + " a year · skill", "id", "chef_hat", bar: h.skill) })
        }
        return nil
    }
    override func dev(_ g: Game, _ b: inout Business, _ k: String) -> String {
        func show(_ id: String, _ t: String) -> String { g.c.biz = b; g.s.pending = nil; g.s.pq = nil; if let x = g.bizPromptOf(id) { g.bizPrompt(x) }; return t }
        switch k {
        case "rating": b.kit?.stars = 100; return "Food rating: 100/100."
        case "chef": var h = g.kitChef(95, 95); h.mood = 100; h.ego = 10; b.kit?.chef = h; return "\(h.name) now runs the kitchen."
        case "gear": b.kit?.kitchen = 3; b.kit?.room = 3; return "The best kitchen and the best room."
        case "critic": return show("kit_critic", "A critic is at the door.")
        case "mad": if b.kit?.chef == nil { b.kit?.chef = g.kitChef(60, 60) }; b.kit?.chef?.mood = 5; return show("kit_mad", "The chef has had enough.")
        case "taste": let p = g.kitRun(b); b.kit?.hot = p.next; b.kit?.next = g.pickS(g.kitTags.filter { $0 != p.next }); return "People now want \(g.kitNoun(p.next))."
        case "hit":
            if g.kitTw(b).has("opts") { for i in b.staff.indices { b.staff[i].skill = 95; b.staff[i].morale = 95 }; return "Your staff are now as good as they get." }
            let best = g.kitRun(b).aim.map { $0[0] }; b.kit?.mix = best; return "\(g.kitPicked(b)) is exactly what people want."
        default: return "That isn't available."
        }
    }
}
