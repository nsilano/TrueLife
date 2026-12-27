import Foundation

// Movie theater: license films, some long before they come out, and build a place worth leaving home for. Mirrors CINE in web/src/work.js.

public struct CineBook: Codable, Equatable { public var fee: Int, locs: Int, paid: Bool? = nil }
/// `when` 0 is this year, 1 next year, 2 in two years. `q` is how good it turns out, `seen` what you thought at an early screening.
public struct CineFilm: Codable, Equatable {
    public var id: String, t: String, g: String, size: Int, q: Int, buzz: Int, when: Int, st: String
    public var own: Bool? = nil, book: CineBook? = nil, gone: Bool? = nil, seen: Int? = nil
}
public struct CineLast: Codable, Equatable { public var guests: Int, tickets: Int, snacks: Int, fees: Int, food: Int }
public struct CineRun: Codable, Equatable {
    public var kind: String, screens: Int, gear: [String: Int], price: Int? = nil, snacks: [String], snackP = 1, ties: Int
    public var hot: String, next: String, films: [CineFilm] = [], used: [String] = [], booker = true, last: CineLast? = nil
}
struct CineYear { var rows: [(f: CineFilm, n: Int)], guests: Int, tickets: Int, snacks: Int, food: Int, fees: Int, paid: Int, ratio: Double }

extension Game {
    static let cineGears = ["seat", "screen", "proj", "sound"]
    var cineT: JSON { T("CINE") }
    var cineGenres: [String] { cineT["genre"].keys }
    func cineAn(_ g: String) -> String { ("AEIOU".contains(g.prefix(1)) ? "An " : "A ") + g.lowercased() }
    func cineRun(_ b: Business) -> CineRun { b.cine ?? CineRun(kind: "local", screens: 3, gear: [:], snacks: [], ties: 20, hot: "Action", next: "Drama") }
    func cineLvl(_ b: Business, _ k: String) -> Int { b.cine?.gear[k] ?? 0 }
    func cineGear(_ b: Business, _ k: String, _ n: Int? = nil) -> String {
        let G = cineT["gear"][k], drive = b.cine?.kind == "drive" && !G[2].isNull
        return G[drive ? 2 : 1][n ?? cineLvl(b, k)].string
    }
    func cineCrew(_ b: Business, _ role: String) -> Double {
        let L = b.staff.filter { $0.role == role }
        return L.isEmpty ? 25 : Double(L.reduce(0) { $0 + $1.skill }) / Double(L.count)
    }
    /// 0 to 1: how good the picture, sound and seats are for one kind of film, and overall.
    func cineFit(_ b: Business, _ g: String) -> Double {
        let w = cineT["genre"][g]["w"], crew = cineCrew(b, "Projectionist") / 100
        let see: Double = w[0].double * Double(cineLvl(b, "screen") + cineLvl(b, "proj")) / 6 * (0.85 + crew * 0.3)
        let hear: Double = w[1].double * Double(cineLvl(b, "sound")) / 3, sit: Double = w[2].double * Double(cineLvl(b, "seat")) / 3
        return min(1, see + hear + sit)
    }
    func cineAll(_ b: Business) -> Double { Double(Game.cineGears.reduce(0) { $0 + cineLvl(b, $1) }) / 12 }
    /// What people think a ticket here is worth.
    func cineFair(_ b: Business) -> Int { max(1, jsRound(Double(bizPx(14)) * (0.86 + 0.44 * cineAll(b)))) }
    func cinePrice(_ b: Business) -> Int { b.cine?.price ?? cineFair(b) }
    func cineSeats() -> Double { Double(bizPx(bizInd("cinema").cost)) * 0.77 * 1.15 / Double(bizPx(20)) / 3 }
    func cineIn(_ b: Business, _ n: Int) -> [CineFilm] { (b.cine?.films ?? []).filter { $0.when == n } }
    func cineBooked(_ b: Business, _ n: Int) -> [CineFilm] { cineIn(b, n).filter { $0.book != nil } }
    /// The license covers every theater you own. Earlier is cheaper, and studios are kinder to people they like.
    func cineFee(_ b: Business, _ f: CineFilm, _ when: Int? = nil) -> Int {
        let base: Double = cineSeats() * Double(bizPx(14)) * 0.4 * (0.65 + Double(bizMarket().d["cinema"] ?? 50) / 100 * 0.7)
        let pull: Double = cineT["size"][f.size][1].double * (0.45 + Double(f.buzz) / 100 * 1.1) * [1, 0.8, 0.65][when ?? f.when]
        let nice: Double = 1 - Double(b.cine?.ties ?? 0) / 100 * 0.12 - Double(c.st.charm - 50) / 100 * 0.12
        return max(1, jsRound(base * pull * nice * (f.own == true ? 0.6 : 1) * Double(b.locs) / 100) * 100)
    }
    func cineGone(_ b: Business, _ f: CineFilm) -> Double { [0, 0.05, 0.25, 0.55][f.size] * (1.15 - Double(b.cine?.ties ?? 0) / 200) }
    func cineSpot(_ b: Business) -> Int { (b.cine?.screens ?? 0) - cineBooked(b, 0).count }
    /// How strongly a film pulls people in at this theater. rep: how many of the same kind are already showing.
    func cineDraw(_ b: Business, _ f: CineFilm, _ q: Double, _ rep: Int) -> Double {
        let p = cineRun(b), pull: Double = cineT["size"][f.size][1].double * (p.kind == "art" && f.size < 2 ? 1.2 : 1) * (0.45 + q / 100 * 1.1)
        let place: Double = (0.82 + 0.5 * cineFit(b, f.g)) * (cineT["kind"][p.kind][3][f.g].doubleOpt ?? 1)
        return pull * place * (p.hot == f.g ? 1.25 : 1) * pow(0.85, Double(rep))
    }
    func cineSnack(_ b: Business, _ mix: [String: Double]) -> (spend: Double, cost: Double) {
        let p = cineRun(b); var sum = 0.0, cost = 0.0
        for k in p.snacks {
            let S = cineT["snack"][k], x = S[2].double * (1 + 0.5 * S[4].strings.reduce(0.0) { $0 + (mix[$1] ?? 0) })
            sum += x; cost += x * S[3].double
        }
        let crowd = cineGenres.reduce(0.0) { $0 + (mix[$1] ?? 0) * cineT["genre"][$1]["snack"].double }, hungry = crowd == 0 ? 1 : crowd
        let sat = sum > 0 ? 9 * (1 - exp(-sum / 9)) / sum : 0, P = cineT["snackPrice"][p.snackP]
        let k: Double = sat * hungry * P[2].double * (0.85 + cineCrew(b, "Cashier") / 100 * 0.3) * (p.kind == "drive" ? 1.4 : 1)
        let F = b.sup ?? "basic", f = T("FOOD_SUP")[F], one = Double(bizPx(1000)) / 1000
        return (one * sum * k * P[1].double * f[5].double, one * cost * k * f[4].double * f[5].double * foodCut(b, F))
    }
    /// One year at the box office. see(f): how good each film turns out to be.
    func cineYear(_ b: Business, _ m: BizMarket, _ see: (CineFilm) -> Double, _ luck: () -> Double = { 1 }) -> CineYear {
        let p = cineRun(b), L = cineBooked(b, 0)
        var same: [String: Int] = [:], pulls: [(CineFilm, Double)] = [], all = 0.0
        for f in L.sorted(by: { see($0) > see($1) }) {
            let d = cineDraw(b, f, see(f), same[f.g] ?? 0) * luck()
            same[f.g, default: 0] += 1; all += d; pulls.append((f, d))
        }
        let empty = Double(max(0, p.screens - L.count)), total = all + empty * 0.25, price = cinePrice(b), ratio = Double(price) / Double(cineFair(b))
        let crowd: Double = bizPool(b, m) * bizRunWell(b) * 1.15 / Double(bizPx(20)) * pow(total / 3, 0.8)
        let guests: Double = crowd * (1.2 / (1 + 0.2 * pow(ratio, 6))) * (0.87 + Double(bizUp(b)) / 100 * 0.25)
        var mix: [String: Double] = [:], rows: [(f: CineFilm, n: Int)] = []
        for (f, d) in pulls { rows.append((f, jsRound(guests * d / total))); mix[f.g, default: 0] += d / total }
        let sn = cineSnack(b, mix), stand: Double = bizK(b) * 0.003 * Double(p.snacks.count)
        var fees: Double = empty * cineSeats() * Double(bizPx(14)) * 0.05 * Double(b.locs), paid = 0
        for f in L { if let k = f.book { fees += Double(cineOwed(b, k)); if k.paid == true { paid += k.fee } } }
        return CineYear(rows: rows.sorted { $0.n > $1.n }, guests: jsRound(guests), tickets: jsRound(guests * Double(price)), snacks: jsRound(guests * sn.spend), food: jsRound(guests * sn.cost + stand), fees: jsRound(fees), paid: paid, ratio: ratio)
    }
    /// Theaters opened since the license was signed pay their share too.
    func cineOwed(_ b: Business, _ k: CineBook) -> Int { jsRound(Double(k.fee) * max(1, Double(b.locs) / Double(max(1, k.locs)))) }

    // MARK: Films
    func cineTitle(_ p: inout CineRun, _ g: String) -> String {
        let G = cineT["genre"][g]; var t = ""
        for _ in 0..<40 {
            let a = pickS(G["a"].strings), x = pickS(G["b"].strings)
            t = Game.rx(a, "^(The|My|An?|Three|One|Grandpa|Captain|Professor|Princess|Uncle|Super|Letters|Sundays|Lost|Meet|Dancing|Back|Engaged|Stranded|Goodbye|What|Leaving|Waiting|Forgiving)\\b") ? a + " " + x : "The " + a + " " + x
            if !p.used.contains(t) { break }
        }
        p.used.append(t); if p.used.count > 300 { p.used.removeFirst() }
        return t
    }
    func cineFilm(_ p: inout CineRun, _ size: Int, _ when: Int, t: String? = nil, g: String? = nil, q: Int? = nil, buzz: Int? = nil, own: Bool? = nil) -> CineFilm {
        let g = g ?? pickS(cineGenres), q = q ?? clamp(jsRound(Double(ri(5,95) + ri(5,95)) / 2 + (size == 3 ? 6 : 0))), w = [12, 24, 34][when]
        let title = t ?? cineTitle(&p, g), hype = buzz ?? max(8, min(96, q + (size - 1) * 4 + ri(-w, w)))
        return CineFilm(id: uid6(), t: title, g: g, size: size, q: q, buzz: hype, when: when, st: pickS(cineT["studios"].strings), own: own)
    }
    func cineSlate(_ p: inout CineRun, _ when: Int) {
        for (s, n) in [(3, ri(1,2)), (2, 3), (1, 4), (0, 4)] { for _ in 0..<n { let f = cineFilm(&p, s, when); p.films.append(f) } }
    }
    func cineStart(_ b: inout Business, _ pick: Int) {
        let kinds = cineT["kind"].keys, K = kinds.indices.contains(pick) ? kinds[pick] : "local", T = cineT["kind"][K]
        var p = CineRun(kind: K, screens: T[1].int, gear: Dictionary(uniqueKeysWithValues: T[2].pairs.map { ($0.0, $0.1.int) }), snacks: ["popcorn", "soda"] + (K == "art" ? ["coffee"] : K == "drive" ? ["tacos"] : []),
                        ties: clamp(20 + jsRound(Double(c.st.charm) / 8)), hot: pickS(cineGenres), next: pickS(cineGenres))
        for w in 0...2 { cineSlate(&p, w) }
        b.cine = p; b.sup = b.sup ?? "basic"
        for i in p.films.indices where p.films[i].when == 0 && ch(cineGone(b, p.films[i]) * 0.6) { b.cine?.films[i].gone = true }
    }
    /// The film booker fills screens you left empty, from whatever is still around.
    @discardableResult func cineFill(_ b: inout Business) -> Int {
        var got = 0
        while cineSpot(b) > 0 {
            let have = cineBooked(b, 0).map { $0.g }
            guard let f = cineIn(b, 0).filter({ $0.book == nil && $0.gone != true && $0.size < 3 })
                .map({ f in (f, Double(ri(0,60)) + Double(f.buzz) * 0.4 - Double(have.filter { $0 == f.g }.count * 40)) }).max(by: { $0.1 < $1.1 })?.0, let i = b.cine?.films.firstIndex(where: { $0.id == f.id }) else { break }
            let deal = CineBook(fee: jsRound(Double(cineFee(b, f)) * 1.15), locs: b.locs); b.cine?.films[i].book = deal; got += 1
        }
        return got
    }
    func cineSettle(_ b: inout Business, _ m: BizMarket) -> BizTurn {
        if cineRun(b).booker || b.run == true { cineFill(&b) }
        let p = cineRun(b), rain = p.kind == "drive" && ch(0.3) ? 0.82 : 1.0
        func hit(_ f: CineFilm) -> Double { Double(f.q) * 0.75 + Double(f.buzz) * 0.25 }
        let y = cineYear(b, m, hit) { rain * Double(ri(90,110)) / 100 }, top = y.rows.first, flop = y.rows.filter { hit($0.f) < 38 }.min { hit($0.f) < hit($1.f) }
        var rows = [["Guests", Fmt.grp(y.guests)], ["Tickets / snacks", Fmt.money(y.tickets) + " / " + Fmt.money(y.snacks)]]
        if let t = top { rows.append(["Biggest film", "\(t.f.t) · \(Fmt.grp(t.n)) guests"]) }
        if let f = flop, f.f.id != top?.f.id { rows.append(["Biggest letdown", f.f.t]) }
        if rain < 1 { rows.append(["Weather", "A wet summer kept cars away"]) }
        b.cine?.last = CineLast(guests: y.guests, tickets: y.tickets, snacks: y.snacks, fees: y.fees, food: y.food)
        let seen = Double(max(1, y.rows.reduce(0) { $0 + $1.n })), avg = y.rows.isEmpty ? 25 : y.rows.reduce(0.0) { $0 + hit($1.f) * Double($1.n) } / seen
        let good: Double = avg * 0.4 + cineAll(b) * 30 + Double(bizUp(b)) * 0.2 + (1 / y.ratio - 1) * 40 - 42
        let word: Double = good / 3 + cineT["snackPrice"][p.snackP][3].double + T("FOOD_SUP")[b.sup ?? "basic"][6].double
        // Studios remember who shows their films, and who shows them well.
        let liked: Int = min(9, y.rows.count * 2) + (cineAll(b) > 0.6 ? 2 : 0) + (c.st.charm >= 70 ? 1 : 0)
        b.cine?.ties = clamp(p.ties - 3 + liked)
        // Things wear out.
        for k in Game.cineGears where cineLvl(b, k) > 0 && ch(0.06 + Double(100 - bizUp(b)) / 1500) {
            let left = cineLvl(b, k) - 1; b.cine?.gear[k] = left
            let name = cineT["gear"][k][0].string, now = cineGear(b, k).lowercased()
            tell("biz", "The \(name.lowercased()) at \(b.name) wore out. You're back to \(now).", p: 52, b: "", row: ["Worn out", "\(name), now \(now)"], rep: true); break
        }
        cineNext(&b)
        return BizTurn(rev: y.tickets + y.snacks, cogs: y.fees + y.food, paid: y.paid, word: word, rows: rows)
    }
    /// A new year: films move closer, buzz moves toward the truth, and some never make it.
    func cineNext(_ b: inout Business) {
        var p = cineRun(b), keep: [CineFilm] = []
        for f in cineIn(b, 0) where f.q >= 76 && f.size > 0 && ch(0.5) {
            var w = f.t.components(separatedBy: " "), n = 2
            if w.count > 1, let last = Int(w.last!) { n = last + 1; w.removeLast() }
            let t = w.joined(separator: " ") + " \(n)"
            if !p.used.contains(t) { p.used.append(t); let x = cineFilm(&p, min(3, f.size + (ch(0.4) ? 1 : 0)), 2, t: t, g: f.g, q: clamp(f.q - ri(-4,34)), buzz: min(96, f.q + ri(-6,14))); keep.append(x) }
        }
        for var f in p.films where f.when > 0 {
            if ch(0.03) {
                if let k = f.book { let n = jsRound(Double(k.fee) / 2); b.capital += n; tell("biz", "The studio cancelled \(f.t). You got half of your money back: \(Fmt.money(n)).", p: 56, b: "", row: ["Cancelled", "\(f.t), \(Fmt.money(n)) back"], rep: true) }
                continue
            }
            if ch(0.07) { if f.book != nil { tell("biz", "\(f.t) was delayed by a year. Your license still counts.", p: 51, b: "", row: ["Delayed a year", f.t], rep: true) } }
            else {
                f.when -= 1; f.buzz = max(5, min(97, jsRound(Double(f.buzz) + Double(f.q - f.buzz) * (f.when > 0 ? 0.35 : 0.6) + Double(ri(-8,8)))))
                if f.when == 0 && f.book == nil && ch(cineGone(b, f)) { f.gone = true }
            }
            keep.append(f)
        }
        p.films = keep; cineSlate(&p, 2)
        while p.films.filter({ $0.when == 0 && $0.gone != true }).count < min(p.screens + 2, 12) { let x = cineFilm(&p, ri(0,1), 0); p.films.append(x) }
        p.hot = ch(0.75) ? p.next : pickS(cineGenres); p.next = pickS(cineGenres.filter { $0 != p.hot })
        // A film you're making yourself can play on your own screens.
        var mine: [(String, String, Int)] = []
        if let x = c.actor?.film, x.voice != true { mine.append((x.title, x.genre, 1)) }
        if let x = c.dir?.proj, !x.tv { mine.append((x.title, x.genre, x.tier)) }
        for x in mine where !x.0.isEmpty && !p.used.contains(x.0) {
            p.used.append(x.0); let f = cineFilm(&p, max(0, min(3, x.2)), 0, t: x.0, g: cineGenres.contains(x.1) ? x.1 : "Drama", buzz: clamp(45 + jsRound(Double(fame) / 2)), own: true); p.films.append(f)
        }
        b.cine = p
    }

    // MARK: The building
    func cineUp(_ n: Int) -> Double { cineT["up"][n].double }
    func cineUpCost(_ b: Business, _ k: String) -> Int { jsRound(bizK(b) * cineUp(cineLvl(b, k)) * pow(Double(b.cine?.screens ?? 3) / 3, 0.8)) }
    func cineAddCost(_ b: Business) -> Int { jsRound(bizK(b) * cineT["addScreen"].double) }
    /// Extra cost of fitting out a new location like the ones you have, as a share of a plain one.
    func cineOpen(_ b: Business) -> Double {
        let n = Double(b.cine?.screens ?? 3), fit = Game.cineGears.reduce(0.0) { t, k in t + (0..<cineLvl(b, k)).reduce(0.0) { $0 + cineUp($1) } }
        return 1 + fit * pow(n / 3, 0.8) - 0.12 + max(0, n - 3) * cineT["addScreen"].double
    }
    func cineSee(_ x: Int) -> String { x >= 80 ? "A masterpiece" : x >= 62 ? "Really good" : x >= 42 ? "Fine, nothing more" : x >= 25 ? "Weak" : "A disaster" }
    func cineNightOdds(_ b: Business) -> Double { min(0.92, max(0.25, 0.6 + Double(bizMorale(b) - 50) / 200 + Double(c.st.charm - 50) / 250)) }
    func cineNightOk(_ b: Business, _ x: JSON) -> Bool { let need = x[1].string; return need.isEmpty || cineBooked(b, 0).contains { need == "big" ? $0.size > 1 : $0.g == need } }
    func cineNights(_ b: Business) -> [(String, JSON)] { cineT["night"].pairs.filter { cineNightOk(b, $0.1) } }

    // MARK: Buttons
    func cineAct(_ b: inout Business, _ op: String, _ arg: String, _ v: [Int]) -> Result {
        let p = cineRun(b), K = bizK(b), T = cineT, bank = ("Company capital", Fmt.money(b.capital)), old = b
        let everywhere = b.locs > 1 ? " All \(Fmt.grp(b.locs)) of your theaters get it." : ""
        func short(_ n: Int) -> Result? { b.capital >= n ? nil : bizNo("The company needs \(Fmt.money(n)).") }
        switch op {
        case "film", "book", "drop", "peek": return cineFilmAct(&b, op, arg)
        case "ties":
            return bizAsk("Studio ties", "How much the studios like doing business with you. They grow when you show their films in a good theater.", [("At \(T["tiesPeek"].int)", "Invited to watch films early"), ("At \(T["ties2"].int)", "License films two years ahead"), ("Always", "Cheaper licenses, fewer lost to rivals")], [("Take a studio to dinner", "pl_dine"), ("Back", "cancel")], meters: [("Studio ties", p.ties)])
        case "dine":
            let n = jsRound(K * 0.006); if b.capital < n { return bizNo("The company needs \(Fmt.money(n)) for that.") }
            if yrCount("bizdine") > 0 { return bizNo("One big dinner a year is enough.") }
            yrBump("bizdine"); b.capital -= n; let d = max(2, jsRound(4 + Double(c.st.charm - 40) / 8) + ri(0,3)); b.cine?.ties = clamp(p.ties + d)
            return bizDone("Dinner with the studio", "You spent \(Fmt.money(n)) and talked about everything except money. Studio ties +\(d).")
        case "last":
            guard let L = p.last else { return bizNo("Your first box office report arrives after a year.") }
            return bizAsk("Last year's box office", "\(Fmt.grp(L.guests)) guests came through the doors.", [("Tickets", Fmt.money(L.tickets)), ("Snacks", Fmt.money(L.snacks)), ("Films cost", Fmt.money(L.fees)), ("Food cost", Fmt.money(L.food))], [("Back", "cancel")])
        case "gear":
            let G = T["gear"][arg], n = cineLvl(b, arg); if G.isNull { return bizNo("That isn't available.") }
            if n > 2 { return bizAsk(G[0].string, "You already have the best there is.", [("Now", cineGear(b, arg))], [("Back", "cancel")]) }
            return bizAsk(G[0].string, "Better gear draws bigger crowds, and people will pay more for a ticket." + everywhere, [("Now", cineGear(b, arg)), ("Next", cineGear(b, arg, n + 1)), ("Matters most for", G[3].string), ("Cost", Fmt.money(cineUpCost(b, arg))), bank], [("Upgrade", "pl_gearDo|" + arg), ("Never mind", "cancel")])
        case "gearDo":
            let n = cineLvl(b, arg); if T["gear"][arg].isNull || n > 2 { return bizNo("There's nothing better to buy.") }
            let cost = cineUpCost(b, arg); if let r = short(cost) { return r }
            b.capital -= cost; b.cine?.gear[arg] = n + 1; let was = cineFair(old), now = cineFair(b)
            return bizDone("Upgraded", "You now have \(cineGear(b, arg).lowercased())." + (now > was ? " A fair ticket here went from \(Fmt.money(was)) to \(Fmt.money(now))." : ""))
        case "screens", "screensDo":
            let cost = cineAddCost(b); if p.screens >= T["maxScreens"].int { return bizNo("There's no room for another screen.") }
            if op == "screens" { return bizAsk("Add a screen", "Another screen means another film at the same time, and more rent." + everywhere, [("Screens now", "\(p.screens)"), ("Cost", Fmt.money(cost)), bank], [("Build it", "pl_screensDo"), ("Never mind", "cancel")]) }
            if let r = short(cost) { return r }
            if yrCount("bizscreen") >= 2 { return bizNo("Two new screens a year is all the builders can manage.") }
            yrBump("bizscreen"); b.capital -= cost; b.cine?.screens = p.screens + 1
            return bizDone("New screen", "You now have \(p.screens + 1) screens. Book a film for the new one.")
        case "price":
            let fair = cineFair(b), now = cinePrice(b); var L: [Int] = []
            for x in [0.7, 0.85, 1, 1.15, 1.3, 1.5] { let n = max(1, jsRound(Double(fair) * x)); if !L.contains(n) { L.append(n) } }
            let near = L.reduce(L[0]) { abs($1 - now) < abs($0 - now) ? $1 : $0 }
            let names = L.map { x in Fmt.money(x) + (x == fair ? " (fair)" : Double(x) > Double(fair) * 1.2 ? " (hurts reputation)" : Double(x) < Double(fair) * 0.9 ? " (helps reputation)" : "") }
            return bizAsk("Ticket price", "Better seats, screens and sound make a ticket worth more.", [("Now", Fmt.money(now)), ("Fair for this theater", Fmt.money(fair))], [("Set the price", "pl_priceDo"), ("Never mind", "cancel")], forms: [FormPick("A ticket costs", names, values: L, val: near)])
        case "priceDo":
            let fair = cineFair(b), want = v.first ?? 0, n = max(1, min(jsRound(Double(fair) * 1.5), want > 0 ? want : fair)); b.cine?.price = n
            return bizDone("Price set", "A ticket now costs \(Fmt.money(n)).")
        case "snack", "snackOn", "snackOff": return cineSnackAct(&b, op, arg, everywhere)
        case "snackP":
            let L = T["snackPrice"].array
            return bizAsk("Snack prices", "Snacks are where theaters make their money. Push too hard and people bring their own.", [("Now", L[p.snackP][0].string)], [("Set prices", "pl_snackPDo"), ("Never mind", "cancel")], forms: [FormPick("Prices", L.map { x in x[0].string + (x[3].int != 0 ? " (reputation \(Fmt.signed(x[3].int)) a year)" : "") }, val: p.snackP)])
        case "snackPDo":
            let n = max(0, min(3, v.first ?? 0)); b.cine?.snackP = n; return bizDone("Prices set", "Snack prices: \(T["snackPrice"][n][0].string.lowercased()).")
        case "booker":
            return bizAsk("Film booker", "Before the year ends, your booker fills any empty screens with small and mid-size films, or a big one if it's left.", [("Their cut", "15% on top of each license"), ("Without one", "Empty screens show old reruns"), ("Right now", p.booker ? "Working for you" : "Not hired")], [(p.booker ? "Let them go" : "Hire them", "pl_bookerDo"), ("Never mind", "cancel")])
        case "bookerDo":
            b.cine?.booker = !p.booker; return bizDone(p.booker ? "Booker gone" : "Booker hired", p.booker ? "Every screen is up to you now." : "Empty screens will be filled for you.")
        case "night":
            if yrCount("biznight") > 0 { return bizNo("You've had this year's special night.") }
            return bizAsk("Special night", "One night a year that people talk about. How it goes depends on your staff's morale and your charm.", [("Chance it's a hit", "\(jsRound(cineNightOdds(b) * 100))%"), bank], [("Put it on", "pl_nightDo"), ("Never mind", "cancel")],
                          forms: [FormPick("What kind", cineNights(b).map { $0.1[0].string + " · " + Fmt.money(jsRound(K * $0.1[2].double)) })], warn: "A kids' morning, horror all-nighter, date night or premiere needs the right film on your screens.")
        case "nightDo":
            let L = cineNights(b), x = (L[safeIdx: v.first ?? 0] ?? L[0]).1, name = x[0].string, n = jsRound(K * x[2].double)
            if let r = short(n) { return r }
            if yrCount("biznight") > 0 { return bizNo("You've had this year's special night.") }
            yrBump("biznight"); b.capital -= n; let ok = ch(cineNightOdds(b)), lift = jsRound(x[2].double * 500) + 4 + ri(0,4)
            if !ok { bizBrand(&b, -3); add("mood", -2); return bizNo("\(name): the film started an hour late and half the room left. Brand −3.") }
            let back = jsRound(Double(n) * 1.6); b.capital += back; bizBrand(&b, Double(lift)); add("mood", 3)
            return bizDone(name, "The line went around the corner. You took in \(Fmt.money(back)). Brand +\(lift).")
        default: return bizNo("That isn't available.")
        }
    }
    private func cineFilmAct(_ b: inout Business, _ op: String, _ id: String) -> Result {
        let p = cineRun(b), T = cineT
        guard let i = p.films.firstIndex(where: { $0.id == id }) else { return bizNo(op == "book" ? "That license is no longer available." : op == "drop" ? "You don't have that license." : "That film is gone.") }
        let f = p.films[i], fee = cineFee(b, f), pre = f.when > 0, full = cineBooked(b, f.when).count >= p.screens, art = T["genre"][f.g]["art"].string
        switch op {
        case "film":
            var rows = [("Comes out", T["when"][f.when].string), ("Size", T["size"][f.size][0].string)]
            if let x = f.seen { rows.append(("You watched it", cineSee(x))) }
            if let k = f.book {
                rows += [("License", Fmt.money(k.fee) + (k.paid == true ? " · paid" : " · due when the year ends")), ("If you drop it", (k.paid == true ? Fmt.money(jsRound(Double(k.fee) * 0.4)) + " back, " : "") + "studio ties −6")]
                return bizAsk(f.t, (f.own == true ? "Your own \(f.g.lowercased()) film." : "\(cineAn(f.g)) film from \(f.st).") + " You have the license.", rows, [("Keep it", "cancel"), ("Drop it", "pl_drop|" + id)], meters: [("Buzz", f.buzz)], art: art)
            }
            if f.gone == true { return bizNo("A rival chain has the only license for \(f.t).") }
            rows.append(("License", Fmt.money(fee) + (pre ? " · paid now" : " · paid when the year ends")))
            if pre { rows.append(("If you wait", "About " + Fmt.money(cineFee(b, f, 0)) + (f.size > 1 ? " · \(jsRound(cineGone(b, f) * 100))% a rival takes it" : ""))) }
            let same = cineBooked(b, f.when).filter { $0.g == f.g }.count
            if p.hot == f.g && !pre { rows.append(("In demand", "Audiences want \(f.g.lowercased()) this year")) }
            if same > 0 { rows.append(("Same kind", "\(same) already booked, so it draws less")) }
            rows.append(("Company capital", Fmt.money(b.capital)))
            let btn = (full ? [] : [("License it", "pl_book|" + id)]) + (f.seen == nil ? [("Watch it early", "pl_peek|" + id)] : []) + [("Never mind", "cancel")]
            return bizAsk(f.t, (f.own == true ? "Your own \(f.g.lowercased()) film, and the studio gives you a friend's price." : "\(cineAn(f.g)) film from \(f.st).") + (pre ? " Nobody knows yet how good it is." : ""), rows, btn, meters: [("Buzz", f.buzz)], warn: full ? "All \(p.screens) screens are booked for that year." : "", art: art)
        case "book":
            if f.book != nil || f.gone == true { return bizNo("That license is no longer available.") }
            if f.when == 2 && p.ties < T["ties2"].int { return bizNo("Studios don't show you films this early yet.") }
            if full { return bizNo("All your screens are booked for that year.") }
            if pre && b.capital < fee { return bizNo("The company needs \(Fmt.money(fee)) to buy it early.") }
            if pre { b.capital -= fee }
            b.cine?.films[i].book = CineBook(fee: fee, locs: b.locs, paid: pre ? true : nil)
            return bizDone("License signed", f.t + (pre ? " is yours for \(Fmt.money(fee)). It opens \(f.when == 1 ? "next year" : "in two years")." : " is on your screens this year. The \(Fmt.money(fee)) comes out of the box office."))
        case "drop":
            guard let k = f.book else { return bizNo("You don't have that license.") }
            let n = k.paid == true ? jsRound(Double(k.fee) * 0.4) : 0; b.capital += n; b.cine?.films[i].book = nil; b.cine?.ties = clamp(p.ties - 6)
            return bizDone("License dropped", "You gave up \(f.t)." + (n > 0 ? " The studio returned \(Fmt.money(n))." : "") + " Studio ties −6.")
        default:
            if f.gone == true { return bizNo("That film is gone.") }
            if p.ties < T["tiesPeek"].int { return bizNo("Studios only invite people they know. You need studio ties of \(T["tiesPeek"].int).") }
            if yrCount("bizpeek") >= 2 { return bizNo("Two early screenings a year is all you get.") }
            yrBump("bizpeek"); let n = max(4, jsRound(32 - Double(bizBrain(b)) * 0.3)), x = clamp(f.q + ri(-n, n)); b.cine?.films[i].seen = x; add("mood", 1)
            return bizDone("Early screening", "You watched \(f.t) in an empty room. Your verdict: \(cineSee(x).lowercased()). The more you know, the more often you're right.")
        }
    }
    private func cineSnackAct(_ b: inout Business, _ op: String, _ k: String, _ everywhere: String) -> Result {
        let p = cineRun(b), x = cineT["snack"][k], on = p.snacks.contains(k), cost = jsRound(bizK(b) * x[1].double), name = x[0].string
        if op == "snackOn" {
            if x.isNull || on { return bizNo("That's already on the menu.") }
            if b.capital < cost { return bizNo("The company needs \(Fmt.money(cost)).") }
            b.capital -= cost; b.cine?.snacks.append(k); return bizDone("On the menu", "\(name) added to the snack counter.")
        }
        if op == "snackOff" { if !on { return bizNo("That isn't on the menu.") }; b.cine?.snacks.removeAll { $0 == k }; return bizDone("Off the menu", "\(name) is gone from the snack counter.") }
        if x.isNull { return bizNo("That isn't on the list.") }
        let like = x[4].strings.map { $0.lowercased() }, each = Double(jsRound(Double(bizPx(100)) / 100 * x[2].double * 100)) / 100
        let rows = [("A guest spends about", bizUnit(each)), ("It costs you", "\(jsRound(x[3].double * 100))% of that"), ("Sells best with", like.isEmpty ? "every film" : Fmt.list(like) + " films")]
        if on { return bizAsk(name, "On the menu now.", rows, [("Keep it", "cancel"), ("Take it off the menu", "pl_snackOff|" + k)]) }
        return bizAsk(name, "Add it to the menu? The more you sell, the less each new item adds." + everywhere, rows + [("To set up", Fmt.money(cost)), ("Company capital", Fmt.money(b.capital))], [("Add it", "pl_snackOn|" + k), ("Never mind", "cancel")])
    }
}

final class BizCinema: BizPlay {
    override var way: String { "cinema" }
    override func has(_ b: Business) -> Bool { b.cine != nil }
    override func start(_ g: Game, _ b: inout Business, _ kind: Int) { g.cineStart(&b, kind) }
    override func form(_ g: Game) -> (String, [String])? { ("What kind of theater?", g.cineT["kind"].values.map { "\($0[0].string) · \($0[1].int) screens" }) }
    override func act(_ g: Game, _ b: inout Business, _ op: String, _ arg: String, _ v: [Int]) -> Result { g.cineAct(&b, op, arg, v) }
    override func year(_ g: Game, _ b: inout Business, _ m: BizMarket) -> BizTurn { g.cineSettle(&b, m) }
    override func plan(_ g: Game, _ b: Business) -> (rev: Int, cogs: Int) { let y = g.cineYear(b, g.bizMarket()) { Double($0.buzz) }; return (y.tickets + y.snacks, y.fees + y.food) }
    override func auto(_ g: Game, _ b: inout Business) {
        let fair = g.cineFair(b); b.cine?.price = fair
        guard let h = b.heir, h.ready >= 50, b.net > 0, let k = Game.cineGears.filter({ g.cineLvl(b, $0) < 3 }).min(by: { g.cineLvl(b, $0) < g.cineLvl(b, $1) }) else { return }
        let n = g.cineUpCost(b, k); if b.capital <= n * 3 { return }
        let up = g.cineLvl(b, k) + 1; b.capital -= n; b.cine?.gear[k] = up
        g.tell("biz", "\(h.name) put in \(g.cineGear(b, k).lowercased()) at \(b.name).", b: "", row: ["Upgraded", g.cineGear(b, k)], rep: true)
    }
    override func fx(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) { if e.has("ties") { let was = b.cine?.ties ?? 0; b.cine?.ties = clamp(was + e["ties"].int) } }
    override func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [("Studio ties", b.cine?.ties)] }
    override func rent(_ g: Game, _ b: Business) -> Double { (1 + 0.1 * Double((b.cine?.screens ?? 3) - 3)) * (b.cine?.kind == "drive" ? 0.75 : 1) }
    override func open(_ g: Game, _ b: Business) -> Double { g.cineOpen(b) }
    override func assets(_ g: Game, _ b: Business) -> Int { jsRound((b.cine?.films ?? []).reduce(0.0) { $0 + ($1.book?.paid == true ? Double($1.book!.fee) * 0.8 : 0) }) }
    override func tip(_ g: Game, _ b: Business) -> String {
        let p = g.cineRun(b), low = Game.cineGears.min { g.cineLvl(b, $0) < g.cineLvl(b, $1) }!, price = Double(g.cinePrice(b)), fair = Double(g.cineFair(b))
        if g.cineSpot(b) > 0 { return "You have empty screens this year. Book something, anything." }
        if price > fair * 1.2 { return "Your tickets cost more than the place is worth. Cut the price or upgrade." }
        if price < fair * 0.85 { return "Your theater is worth more than you charge. Raise the ticket price." }
        if p.snacks.count < 5 { return "Your snack counter is too small. That's where the money is." }
        if g.cineLvl(b, low) < 2 { return "Your \(g.cineT["gear"][low][0].string.lowercased()) \(low == "sound" || low == "screen" ? "is" : "are") holding you back." }
        return "Audiences are leaning toward \(p.next.lowercased()) next year. Book early."
    }
    override func screen(_ g: Game, _ b: Business) -> [Block] {
        let p = g.cineRun(b), T = g.cineT, open = p.ties >= T["ties2"].int, done = g.yrCount("biznight") > 0
        func n(_ k: Int) -> Int { g.cineBooked(b, k).count }
        func row(_ x: String, _ t: String, _ sub: String, _ icon: String, _ art: String, bar: Int? = nil, off: Bool = false) -> Block { .row(PageRow(act: "biz:pl_" + x, title: t, sub: sub, icon: icon, art: art, bar: bar, off: off)) }
        let art = ["seat": "tl26_337", "screen": "tl26_263", "proj": "film_reel", "sound": "tl26_264"]
        var L: [Block] = [.section("Films"),
            .row(PageRow(to: "bizfilms|0", title: "On Your Screens", sub: "\(n(0)) of \(p.screens) booked this year", icon: "film", art: "film_reel", bar: min(100, jsRound(Double(n(0)) / Double(p.screens) * 100)))),
            .row(PageRow(to: "bizfilms|1", title: "Coming Next Year", sub: n(1) > 0 ? "\(n(1)) licensed early" : "License films before they're out", icon: "film", art: "film_premiere")),
            .row(open ? PageRow(to: "bizfilms|2", title: "In Two Years", sub: n(2) > 0 ? "\(n(2)) licensed early" : "Cheapest, and the biggest gamble", icon: "film", art: "clapperboard")
                      : PageRow(title: "In Two Years", sub: "Needs studio ties of \(T["ties2"].int)", icon: "film", art: "clapperboard", tag: "🔒", off: true)),
            row("ties", "Studio Ties", "How much the studios like you", "people", "handshake", bar: p.ties),
            row("last", "Last Year's Box Office", p.last.map { Fmt.grp($0.guests) + " guests" } ?? "Ready after your first year", "chart", "tl26_518", off: p.last == nil),
            row("booker", "Film Booker", p.booker ? "Fills empty screens for you" : "Not hired", "id", "tl26_532"),
            .section("Your " + (b.locs > 1 ? "Theaters" : T["kind"][p.kind][0].string))]
        L += Game.cineGears.map { k in row("gear|" + k, T["gear"][k][0].string, g.cineGear(b, k), "star", art[k]!, bar: max(6, jsRound(Double(g.cineLvl(b, k)) / 3 * 100))) }
        L += [row("screens", "Add a Screen", "\(p.screens) screens" + (b.locs > 1 ? " in each theater" : ""), "film", "tl26_291", off: p.screens >= T["maxScreens"].int),
              row("price", "Ticket Price", Fmt.money(g.cinePrice(b)) + " · " + Fmt.money(g.cineFair(b)) + " is fair", "coin", "tl26_289"),
              .row(PageRow(to: "bizsnacks", title: "Snack Counter", sub: "\(p.snacks.count) on the menu", icon: "cup", art: "tl26_290")),
              row("night", "Special Night", done ? "Done for this year" : "One big night a year", "party", "fame_star", off: done)]
        return L
    }
    override func page(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        let p = g.cineRun(b), T = g.cineT
        if id == "bizfilms" {
            let want = Int(arg) ?? 0, n = want == 1 || want == 2 && p.ties >= T["ties2"].int ? want : 0
            let L = g.cineIn(b, n).sorted { ($0.size, $0.buzz) > ($1.size, $1.buzz) }, mine = L.filter { $0.book != nil }, rest = L.filter { $0.book == nil }
            func row(_ f: CineFilm) -> Block {
                let gone = f.gone == true, sub = gone ? "A rival booked it" : T["size"][f.size][0].string + " · " + (f.book != nil ? "licensed" : Fmt.money(g.cineFee(b, f))) + " · buzz"
                return .row(PageRow(act: "biz:pl_film|" + f.id, title: f.t, sub: sub, title2: "(\(f.g))", icon: "film", art: T["genre"][f.g]["art"].string, bar: gone ? nil : f.buzz, off: gone))
            }
            var top: [CardLine] = [.fact("Screens booked", "\(mine.count) of \(p.screens)")]
            if n == 0 { top.append(.fact("Audiences want", p.hot)) }; if n == 1 { top.append(.fact("Next year may favor", p.next)) }
            top.append(.quiet(n > 0 ? "You pay now, and it costs less than waiting. Buzz can still rise or fall a lot." : "You pay when the year ends, out of the box office. Mix the kinds of films, because two of the same share a crowd."))
            return GamePage(["This Year's Films", "Coming Next Year", "In Two Years"][n], [.card(nil, top)] + (mine.isEmpty ? [] : [.section("Yours")] + mine.map(row)) + [.section("For license")] + (rest.isEmpty ? [.card(nil, [.text("Nothing left.")])] : rest.map(row)))
        }
        if id == "bizsnacks" {
            let F = g.T("FOOD_SUP")[b.sup ?? "basic"], K = g.bizK(b)
            func row(_ k: String) -> Block { let x = T["snack"][k]; return .row(PageRow(act: "biz:pl_snack|" + k, title: x[0].string, sub: p.snacks.contains(k) ? "On the menu" : Fmt.money(jsRound(K * x[1].double)) + " to set up", icon: "cup", art: Art.productIcon[x[5].string])) }
            let on = T["snack"].keys.filter { p.snacks.contains($0) }, off = T["snack"].keys.filter { !p.snacks.contains($0) }
            return GamePage("Snack Counter", [.row(PageRow(act: "biz:pl_snackP", title: "Snack Prices", sub: T["snackPrice"][p.snackP][0].string, icon: "coin", art: "tl26_144")),
                .row(PageRow(to: "bizfoods", title: "Food Supplier", sub: F[0].string + " · quality", icon: "cup", art: Art.businessIcon["New Supplier"], bar: F[2].int))]
                + (on.isEmpty ? [] : [.section("On the menu")] + on.map(row)) + (off.isEmpty ? [] : [.section("Add something")] + off.map(row)))
        }
        return nil
    }
    override func dev(_ g: Game, _ b: inout Business, _ k: String) -> String {
        let booked = (b.cine?.films ?? []).indices.filter { b.cine!.films[$0].book != nil }, n = booked.count
        switch k {
        case "ties": b.cine?.ties = 100; return "Studios love you. Films two years ahead are open."
        case "gear": for k in Game.cineGears { b.cine?.gear[k] = 3 }; return "Best seats, screens, projectors and sound."
        case "fill": let n = g.cineFill(&b); return n > 0 ? "\(n) film\(n > 1 ? "s" : "") booked for this year." : "Your screens are already full."
        case "hits", "flops": for i in booked { b.cine?.films[i].q = k == "hits" ? 95 : 5 }; return n > 0 ? "\(n) booked film\(n > 1 ? "s are" : " is") now \(k == "hits" ? "great" : "awful")." : "Book a film first."
        case "slate": var p = g.cineRun(b); p.films = p.films.filter { $0.book != nil }; for w in 0...2 { g.cineSlate(&p, w) }; b.cine = p; return "A fresh list of films is out."
        default: return "That isn't available."
        }
    }
}
