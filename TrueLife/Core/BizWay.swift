import Foundation

// Ways: groups of businesses that share one way to play, each with its own words, choices and prices. Mirrors WAY and wayAdd in web/src/work.js.
// A way's own tables are in world.json (WAY), a business's words and choices under BIZ_PLAY[id].data. The ways themselves are in the Way*.swift files.

/// What every way keeps, and the part that belongs to one of them. `spent`: running costs paid during the year.
public struct WayRun: Codable, Equatable {
    public var gear: [String: Int] = [:], boss = true, last: [[String]]? = nil, spent: Int? = nil
    public var cellar: CellarRun? = nil, recipe: RecipeRun? = nil, club: ClubRun? = nil, casino: CasinoRun? = nil, shelf: ShelfRun? = nil, runway: RunwayRun? = nil, clients: ClientsRun? = nil, jobs: JobsRun? = nil, guests: GuestsRun? = nil
    public var fleet: FleetRun? = nil, soft: SoftRun? = nil, game: GameRun? = nil, med: MedRun? = nil
    public var ai: AiRun? = nil
    public var dig: DigRun? = nil, sun: SunRun? = nil, land: LandRun? = nil, park: ParkRun? = nil, rocket: RocketRun? = nil
}
/// A year's money before anything changes.
struct WaySum { var rev: Double, cogs: Double, rows: [[String]] = [], shelf: [ShelfLine] = [], late: [String] = [], full: [Int] = [], u = 0.0, w = "", n: [Double] = [], after: Business? = nil }

extension Array {
    /// The first one with the highest score.
    func top(_ f: (Element) -> Double) -> Element? { var best: (Element, Double)?; for x in self { let n = f(x); if best == nil || n > best!.1 { best = (x, n) } }; return best?.0 }
    /// Highest first; equals keep their order.
    func ranked(_ f: (Element) -> Double) -> [Element] { enumerated().map { ($0.offset, $0.element, f($0.element)) }.sorted { ($1.2, $0.0) < ($0.2, $1.0) }.map { $0.1 } }
}

class BizWay: BizPlay {
    // What a way says about itself.
    func begin(_ g: Game, _ b: inout Business, _ kind: Int) {}
    func rows(_ g: Game, _ b: Business) -> [Block] { [] }
    func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? { nil }
    func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? { nil }
    /// `luck` is off for next year's guess.
    func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum { WaySum(rev: 0, cogs: 0) }
    /// What a year changes. Returns word of mouth.
    func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: inout WaySum, _ rows: inout [[String]]) -> Double { 0 }
    /// What the hired manager does before the year ends.
    func manage(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {}
    func geared(_ g: Game, _ b: inout Business, _ k: String) {}
    /// What an effect called "way" moves: its own bar.
    func nudge(_ b: inout Business, _ n: Int) {}
    func moreOpen(_ g: Game, _ b: Business) -> Double { 0 }
    func moreRent(_ g: Game, _ b: Business) -> Double { 0 }
    func moreWords(_ g: Game, _ b: Business) -> [String: String] { [:] }
    /// Its own test buttons.
    func test(_ g: Game, _ b: inout Business, _ k: String) -> String { "That isn't available." }
    /// The choice a company starts with: a question and its answers.
    func starts(_ g: Game) -> (String, [String])? { nil }

    /// Puts an older save of this way right.
    func fix(_ g: Game, _ b: inout Business) {}
    /// Anything decided before the year's sums that has to still be there when the year turns.
    func prepare(_ g: Game, _ b: inout Business) {}

    // MARK: Tables
    func D(_ g: Game) -> JSON { g.T("BIZ_PLAY")[id]["data"] }
    func W(_ g: Game) -> JSON { g.T("WAY")[way] }
    func bossOf(_ g: Game) -> JSON { W(g)["boss"] }
    func bossName(_ g: Game) -> String { D(g)["boss"].stringOpt ?? bossOf(g)[0].string }
    static let up = [0.05, 0.1, 0.17]
    func gear(_ b: Business, _ k: String) -> Int { b.way?.gear[k] ?? 0 }
    func gearD(_ b: Business, _ k: String) -> Double { Double(gear(b, k)) }
    func gearAll(_ g: Game, _ b: Business) -> Double { let G = D(g)["gear"].keys; return Double(G.reduce(0) { $0 + gear(b, $1) }) / Double(max(1, G.count * 3)) }

    // MARK: Small tools
    /// What an ordinary company of this size would sell, before anything the way itself decides (that part is a score near 1).
    func pool(_ g: Game, _ b: Business, _ M: BizMarket) -> Double { g.bizPool(b, M) * g.bizRunWell(b) * 0.8 * (0.87 + Double(g.bizUp(b)) / 100 * 0.25) }
    /// An investment comes out of the company's money.
    func pay(_ g: Game, _ b: inout Business, _ n: Int) -> Result? { if b.capital < n { return g.bizNo("The company needs \(Fmt.money(n)).") }; b.capital -= n; return nil }
    /// A running cost also counts against this year's profit.
    func buy(_ g: Game, _ b: inout Business, _ n: Int) -> Result? { if let no = pay(g, &b, n) { return no }; let was = b.way?.spent ?? 0; b.way?.spent = was + n; return nil }
    func share(_ g: Game, _ b: Business, _ x: Double) -> Int { jsRound(g.bizK(b) * x) }
    func bank(_ b: Business) -> (String, String) { ("Company capital", Fmt.money(b.capital)) }
    func pct(_ x: Double) -> String { "\(jsRound(x * 100))%" }
    func low(_ t: String) -> String {
        let l = Array(t.unicodeScalars.prefix(2)), up = { (x: Unicode.Scalar) in x.value >= 65 && x.value <= 90 }
        if l.count == 2, up(l[0]), up(l[1]) || l[1] == "-" { return t }
        return Game.lowFirst(t)
    }
    func fresh(_ g: Game, _ L: [String], _ used: [String]) -> String { let F = L.filter { !used.contains($0) }; return F.isEmpty ? g.pickS(L) + " \(g.ri(2,99))" : g.pickS(F) }
    func art(_ a: String?) -> String? { a.flatMap { $0.isEmpty ? nil : Art.productIcon[$0] ?? $0 } }
    /// 3 or 3.5, never 3.0.
    func num(_ x: Double) -> String { x == x.rounded() ? "\(Int(x))" : "\(x)" }
    /// A number from a table, also when it was written as text.
    func dbl(_ x: JSON) -> Double { x.doubleOpt ?? Double(x.string) ?? 0 }
    func r2(_ x: Double) -> Double { Double(jsRound(x * 100)) / 100 }
    func s(_ n: Int) -> String { n == 1 ? "" : "s" }
    func years(_ n: Int) -> String { "\(n) year" + (n > 1 ? "s" : "") }
    var no: (String, String) { ("Never mind", "cancel") }
    var back: (String, String) { ("Back", "cancel") }
    func row(_ x: String, _ t: String, _ sub: String, _ icon: String, _ a: String?, t2: String? = nil, bar: Int? = nil, off: Bool = false) -> Block { .row(PageRow(act: "biz:pl_" + x, title: t, sub: sub, title2: t2, icon: icon, art: art(a), bar: bar, off: off)) }
    func go(_ x: String, _ t: String, _ sub: String, _ icon: String, _ a: String?, t2: String? = nil, bar: Int? = nil, off: Bool = false) -> Block { .row(PageRow(to: "bizway|" + x, title: t, sub: sub, title2: t2, icon: icon, art: art(a), bar: bar, off: off)) }
    static let people = ["A soap opera villain", "A retired boxer", "A pop star", "A weather presenter", "A chess champion", "Somebody's famous dog", "A royal cousin", "A TV chef", "A stand-up comic", "A gold medal swimmer", "A magician", "The nation's favorite grandma"]
    /// Famous people looking for a contract this year.
    func faces(_ g: Game) -> [RecipeFace] {
        var L: [RecipeFace] = []
        while L.count < 3 { let who = g.pickS(BizWay.people.filter { x in !L.contains { $0.who == x } }), pull = g.ri(8,30); L.append(RecipeFace(who: who, pull: pull, fee: Double(jsRound((0.008 + Double(pull) * 0.0014) * 1000)) / 1000, wild: g.ri(5,60))) }
        return L
    }
    func icon(_ g: Game) -> String { g.bizInd(id).icon }
    func demand(_ g: Game) -> Int { g.bizMarket().d[id] ?? 50 }
    /// Stops whatever is on screen and shows the way's own emergency.
    func alarm(_ g: Game, _ b: inout Business) { g.c.biz = b; g.s.pending = nil; g.s.pq = nil; _ = first(g); b = g.c.biz ?? b }
    /// Shows one of the way's own prompts that never come up by chance.
    func show(_ g: Game, _ n: Int) -> Bool { guard let x = g.bizPromptOf("way_!\(way)_\(n)") else { return false }; g.bizPrompt(x); return true }

    // MARK: The parts every way shares
    override func has(_ b: Business) -> Bool { b.way != nil }
    override func form(_ g: Game) -> (String, [String])? { starts(g) }
    override func start(_ g: Game, _ b: inout Business, _ kind: Int) { b.way = WayRun(gear: Dictionary(uniqueKeysWithValues: D(g)["gear"].keys.map { ($0, 0) })); begin(g, &b, kind) }
    override func screen(_ g: Game, _ b: Business) -> [Block] {
        let D = D(g), G = D["gear"].pairs, boss = b.way?.boss == true; var L = rows(g, b) + [.section(D["shop"].stringOpt ?? "The place")]
        for (k, x) in G { L.append(row("gear|" + k, x[0].string, x[1][gear(b, k)].string, "wrench", x[3].string, bar: jsRound(8 + gearD(b, k) * 30.6))) }
        if !bossOf(g).isNull { L.append(row("boss", bossName(g), boss ? bossOf(g)[1].string : "Not hired", "id", "job_executive")) }
        return L + [row("last", "Last Year", b.way?.last != nil ? "Where the money came from" : "Ready after your first year", "chart", "chart_arrow", off: b.way?.last == nil)]
    }
    override func page(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        guard id == "bizway" else { return nil }
        let w = arg.components(separatedBy: ":"); return view(g, b, w[0], w.dropFirst().joined(separator: ":"))
    }
    override func act(_ g: Game, _ b: inout Business, _ op: String, _ arg: String, _ v: [Int]) -> Result {
        let W = bossOf(g), boss = b.way?.boss == true
        switch op {
        case "gear", "gearDo":
            let x = D(g)["gear"][arg], l = gear(b, arg); if x.isNull { return g.bizNo("That isn't available.") }
            if l >= 3 { return g.bizAsk(x[0].string, "You have: \(low(x[1][3].string)). It doesn't get better than this.", [("What it does", x[2].string)], [back]) }
            let n = share(g, b, BizWay.up[l])
            if op == "gear" { return g.bizAsk(x[0].string, "You have: \(low(x[1][l].string)).", [("Next", x[1][l + 1].string), ("What it does", x[2].string), ("Cost", Fmt.money(n)), bank(b)], [("Upgrade", "pl_gearDo|" + arg), no]) }
            if let r = pay(g, &b, n) { return r }
            b.way?.gear[arg] = l + 1; geared(g, &b, arg); return g.bizDone("Upgraded", "You now have: \(low(x[1][l + 1].string)).")
        case "boss" where !W.isNull:
            return g.bizAsk(bossName(g), W[2].string, [("Their cut", W[3].string), ("Right now", boss ? "Working for you" : "Not hired")], [(boss ? "Let them go" : "Hire them", "pl_bossDo"), no])
        case "bossDo" where !W.isNull:
            b.way?.boss = !boss; return g.bizDone(boss ? "Gone" : "Hired", boss ? "Every decision is yours now." : "They'll take care of whatever you leave open.")
        case "last":
            guard let L = b.way?.last else { return g.bizNo("Your first report arrives after a year.") }
            return g.bizAsk("Last year", "Where the money came from, and where it went.", L.map { ($0[0], $0[1]) }, [back])
        default: return does(g, &b, op, arg, v) ?? g.bizNo("That isn't available.")
        }
    }
    override func year(_ g: Game, _ b: inout Business, _ m: BizMarket) -> BizTurn {
        var rows: [[String]] = []; if b.way?.boss == true || b.run == true { manage(g, &b, &rows) }
        prepare(g, &b); var y = sum(g, b, m, true); let was = b.way?.spent ?? 0; b.way?.spent = nil; y.cogs += Double(was)
        let word = turn(g, &b, m, &y, &rows)
        b.way?.last = Array(([["Sales", Fmt.money(jsRound(y.rev))], [W(g)["costs"].stringOpt ?? "Direct costs", Fmt.money(jsRound(y.cogs))]] + y.rows).prefix(6))
        return BizTurn(rev: jsRound(y.rev), cogs: jsRound(y.cogs), paid: was, word: word, rows: Array((y.rows.prefix(2) + rows).prefix(5)))
    }
    override func plan(_ g: Game, _ b: Business) -> (rev: Int, cogs: Int) { let y = sum(g, b, g.bizMarket(), false); return (jsRound(y.rev), jsRound(y.cogs + Double(b.way?.spent ?? 0))) }
    override func auto(_ g: Game, _ b: inout Business) {
        guard let k = D(g)["gear"].keys.filter({ gear(b, $0) < 3 }).top({ -gearD(b, $0) }), let h = b.heir else { return }
        let n = g.bizK(b) * BizWay.up[gear(b, k)]; if h.ready >= 50 && b.net > 0 && Double(b.capital) > n * 5 { b.capital -= jsRound(n); b.way?.gear[k, default: 0] += 1 }
    }
    override func words(_ g: Game, _ b: Business) -> [String: String] { ["thing": D(g)["things"].string].merging(moreWords(g, b)) { $1 } }
    override func fx(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) { if let n = e["way"].intOpt { nudge(&b, n) }; also(g, &b, e, w) }
    func also(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) {}
    override func open(_ g: Game, _ b: Business) -> Double { 1 + (b.way?.gear.values.reduce(0.0) { $0 + BizWay.up.prefix($1).reduce(0, +) } ?? 0) + moreOpen(g, b) }
    override func rent(_ g: Game, _ b: Business) -> Double { 1 + moreRent(g, b) }
    override func dev(_ g: Game, _ b: inout Business, _ k: String) -> String {
        if k == "gear" { for x in D(g)["gear"].keys { b.way?.gear[x] = 3 }; return "The best of everything." }
        return test(g, &b, k)
    }
}

// MARK: - Fares and room rates against the others

/// Another company's price next to yours, where 100 is ordinary.
public struct FareRival: Codable, Equatable { public var n: String, k: Int }
extension Game {
    /// Old saves of the ways to play get whatever they're missing.
    func wayFix() {
        guard var b = c.biz else { return }
        if b.motor != nil { mkFix(&b); c.biz = b }
        guard b.way != nil, let P = bizOwn(b) as? BizWay else { return }
        P.fix(self, &b); c.biz = b
    }
}
extension BizWay {
    static let usual = [115.0, 100.0, 86.0]
    func newRivals(_ g: Game) -> [FareRival] {
        D(g)["rivals"].string.components(separatedBy: ",").prefix(3).enumerated().map { i, n in FareRival(n: n, k: Int(BizWay.usual[i]) + g.ri(-4,4)) }
    }
    func rivAvg(_ L: [FareRival]?) -> Double { let L = L ?? []; return L.isEmpty ? 100 : Double(L.reduce(0) { $0 + $1.k }) / Double(L.count) }
    /// What a price on that scale comes to in money.
    func fareOf(_ g: Game, _ k: Double) -> Int { max(1, jsRound(Double(g.bizPx(D(g)["fare"].int)) * k / 100)) }
    /// They drift back toward their own habits, cut when you undercut them hard, and creep up when you charge a lot.
    func rivMove(_ g: Game, _ L: inout [FareRival]?, _ mine: Double, _ rows: inout [[String]]) {
        guard var list = L else { return }
        let was = rivAvg(list), cut = mine < was * 0.85, high = mine > was * 1.2
        for i in list.indices {
            let home: Double = BizWay.usual[min(2, i)], luck = Double(g.ri(-5,5)), now = Double(list[i].k)
            let next: Double = now + (home - now) * 0.25 + luck - (cut ? 9 : 0) + (high ? 4 : 0)
            list[i].k = max(62, min(165, jsRound(next)))
        }
        L = list; if cut { rows.append(["Price war", "The others cut their prices too"]) }
    }
}
