import Foundation

// Hotel and cruise line: which rooms, what price in which season, what there is to do, and one inspector with a pen. Mirrors WAY.guests in web/src/work.js.

public struct GuestsRun: Codable, Equatable {
    /// `mix` is how many floors have each kind of room, `fee` the price in each season, `rev` the reviews, `want` what guests ask for.
    public var mix: [String: Int] = ["basic": 6, "family": 3, "suite": 1], fee = [2, 2], fun: [String] = [], stars = 2.5, rev = 55, hot = "basic", want = "", full: [Int]? = nil
    public var riv: [FareRival]? = nil, sail: String? = nil, clean: Int? = nil
}
extension Business {
    var gst: GuestsRun { get { way?.guests ?? GuestsRun() } set { way?.guests = newValue } }
}

final class BizGuests: BizWay {
    override var way: String { "guests" }
    func kinds(_ g: Game) -> JSON { W(g)["room"] }
    func fees(_ g: Game) -> [JSON] { W(g)["fee"].array }
    func season(_ g: Game, _ n: Int) -> String { D(g)["season"][n].string }
    func name(_ g: Game, _ k: String) -> String { D(g)["rooms"][k][0].string }
    func fun(_ g: Game, _ k: String) -> JSON { D(g)["fun"][k] }
    /// Where a cruise sails: how many want to go, what they pay, fuel and port costs, storm risk.
    func sail(_ g: Game, _ k: String?) -> JSON { g.T("SAIL")[k ?? "sun"] }
    func clean(_ g: Game, _ n: Int?) -> JSON { g.T("CLEAN")[n ?? 1] }
    func cruise(_ g: Game) -> Bool { D(g)["sail"].bool }
    override func fix(_ g: Game, _ b: inout Business) {
        if b.gst.riv == nil { b.gst.riv = newRivals(g) }
        if cruise(g) && b.gst.sail == nil { b.gst.sail = "sun"; b.gst.clean = 1 }
    }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) { let F = D(g)["fun"].keys; b.gst = GuestsRun(fun: [F[0]], hot: g.pickS(kinds(g).keys), want: g.pickS(F)); fix(g, &b) }
    func total(_ b: Business) -> Int { b.gst.mix.values.reduce(0, +) }
    func star(_ n: Double) -> String { String(repeating: "★", count: Int(n)) + (n == n.rounded() ? "" : "½") }
    /// The stars the place deserves; the real ones follow, half a star a year.
    func aim(_ g: Game, _ b: Business) -> Double {
        let n: Double = 1.2 + gearD(b, "bed") * 0.42 + gearD(b, "food") * 0.42 + Double(b.gst.fun.count) * 0.16
        return max(1, min(5, n + Double(g.bizMorale(b) - 50) / 90 + Double(g.bizUp(b) - 50) / 110))
    }
    /// How many floors of these rooms people would fill in a season.
    func want(_ g: Game, _ b: Business, _ k: String, _ s: Int) -> Double {
        let p = b.gst, r = kinds(g)[k], f = fees(g)[p.fee[s]][1].double, fun: Double = 1 + pow(Double(p.fun.count), 0.75) * 0.085 + (p.fun.contains(p.want) ? 0.08 : 0)
        let n: Double = r[2].double * pow(p.stars / 3, r[3].double * 2) * W(g)["busy"][s].double * fun * (p.hot == k ? 1.3 : 1)
        let dear: Double = pow(f / (rivAvg(p.riv) / 100), -1.35), big: Double = pow(Double(total(b)) / 10, 0.55)
        return n * (1 + Double(p.rev - 55) / 260) * dear * big * (cruise(g) ? sail(g, p.sail)[1].double : 1)
    }
    func filled(_ g: Game, _ b: Business) -> [Int] { sum(g, b, g.bizMarket(), false).full }
    override func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        var b = b; fix(g, &b)
        let p = b.gst, all = Double(total(b)); var t = 0.0
        let full = [0, 1].map { s -> Int in
            var got = 0.0
            for (k, r) in kinds(g).pairs { let n = min(Double(p.mix[k] ?? 0), want(g, b, k, s) * (luck ? Double(g.ri(88,112)) / 100 : 1)); got += n; t += n * r[1].double * fees(g)[p.fee[s]][1].double }
            return min(100, jsRound(got / all * 100))
        }
        let sea = cruise(g) ? sail(g, p.sail) : nil as JSON?
        let rev: Double = pool(g, b, M) * 1.15 * pow(t / 20.5, 0.8) * (sea?[2].double ?? 1)
        let part: Double = sea.map { $0[3].double - 0.06 } ?? 0.205, care: Double = sea == nil ? 0 : clean(g, p.clean)[2].double
        return WaySum(rev: rev, cogs: rev * part + g.bizK(b) * (Double(p.fun.count) * 0.007 + care), rows: [0, 1].map { [season(g, $0), "\(full[$0])% full"] }, full: full)
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: inout WaySum, _ rows: inout [[String]]) -> Double {
        let to = aim(g, b), was = b.gst.stars; var p = b.gst; p.full = y.full
        p.stars = max(1, min(5, to >= was + 0.35 ? was + 0.5 : to <= was - 0.45 ? was - 0.5 : was))
        if p.stars != was { rows.append(["The inspector", (p.stars > was ? "Up" : "Down") + " to \(num(p.stars)) stars"]) }
        let mood: Double = Double(g.bizMorale(b) - 50) * 0.4, fresh: Double = Double(g.bizUp(b) - 55) * 0.25, extras: Double = Double(p.fun.count) * 1.5, dear = Double((p.fee[0] + p.fee[1] - 4) * 7)
        let nice: Double = 35 + mood + p.stars * 6 + extras + fresh - dear
        p.rev = clamp(jsRound(Double(p.rev) * 0.6 + 0.4 * nice)); p.hot = g.pickS(kinds(g).keys); p.want = g.pickS(D(g)["fun"].keys)
        rivMove(g, &p.riv, (fees(g)[p.fee[0]][1].double + fees(g)[p.fee[1]][1].double) * 50, &rows); b.gst = p
        if cruise(g) {
            fix(g, &b)
            let route = b.gst.sail ?? "sun", bug = g.ch(clean(g, b.gst.clean)[1].double + (route == "party" ? 0.07 : 0)), storm = g.ch(sail(g, route)[4].double)
            if bug { let n = jsRound(y.rev * 0.12); b.capital -= n; b.gst.rev = clamp(b.gst.rev - 16); g.bizBrand(&b, -8); rows.append(["Stomach bug on board", "Refunds " + Fmt.money(n) + ", reviews −16"]) }
            if storm { let n = jsRound(y.rev * 0.07); b.capital -= n; b.gst.rev = clamp(b.gst.rev - 6); rows.append(["A hurricane in the way", "Refunds " + Fmt.money(n) + ", reviews −6"]) }
            p = b.gst
        }
        return Double(p.rev - 50) / 6 + (p.stars - was) * 6
    }
    override func manage(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        guard let full = b.gst.full else { return }
        for s in 0...1 { if full[s] < 62 && b.gst.fee[s] > 0 { b.gst.fee[s] -= 1 } else if full[s] >= 97 && b.gst.fee[s] < 3 { b.gst.fee[s] += 1 } }
    }
    override func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [("Guest reviews", b.way?.guests?.rev)] }
    override func nudge(_ b: inout Business, _ n: Int) { b.gst.rev = clamp(b.gst.rev + n) }
    override func moreWords(_ g: Game, _ b: Business) -> [String: String] { ["fun": b.gst.fun.first.map { low(fun(g, $0)[0].string) } ?? "the lobby", "ship": D(g)["place"].string] }
    override func moreOpen(_ g: Game, _ b: Business) -> Double { 0.05 * Double(max(0, total(b) - 10)) }
    override func moreRent(_ g: Game, _ b: Business) -> Double { 0.03 * Double(max(0, total(b) - 10)) - (cruise(g) ? 0.4 : 0.24) }
    /// The kind of room that gives way when another one grows.
    func swap(_ g: Game, _ b: Business, _ a: String) -> String { kinds(g).keys.filter { $0 != a }.top { Double(b.gst.mix[$0] ?? 0) } ?? "basic" }
    func odds(_ g: Game, _ b: Business, _ x: JSON) -> Double { max(0.1, min(0.94, x[1].double + Double(g.bizStat(b, x[2].string) - 50) / 200 + (b.gst.stars - 3) * 0.05)) }

    override func rows(_ g: Game, _ b: Business) -> [Block] {
        let p = b.gst, D = D(g), to = aim(g, b), all = total(b), done = g.yrCount("bizhost") > 0
        let say = p.rev >= 75 ? "\"We never wanted to leave\"" : p.rev >= 55 ? "\"Nice towels\"" : p.rev >= 35 ? "\"The brochure was lovely\"" : "\"We slept in the car\""
        var b = b; fix(g, &b)
        var L: [Block] = []
        if cruise(g) {
            let now = b.gst.clean ?? 1
            L = [.section("The voyage"), row("sail", "Where You Sail", sail(g, b.gst.sail)[0].string, "map", "island"), row("clean", "Health and Cleaning", clean(g, now)[0].string, "spark", "microscope", bar: [25, 60, 100][max(0, min(2, now))])]
        }
        L += [.section(D["sec"].string), row("stars", "Stars", star(p.stars) + " · " + (to >= p.stars + 0.35 ? "on the way up" : to <= p.stars - 0.45 ? "about to lose half a star" : "holding steady"), "star", "fame_star", bar: jsRound(p.stars * 20))]
        L.append(row("rev", "Guest Reviews", say, "chat", "critic_review", bar: p.rev)); L.append(.section("The rooms"))
        for k in kinds(g).keys { let n = p.mix[k] ?? 0; L.append(row("room|" + k, name(g, k), "\(n) of \(all)" + (p.hot == k ? " · in demand this year" : ""), "home", D["rooms"][k][1].string, bar: jsRound(Double(n) / Double(all) * 100))) }
        L.append(row("wing", D["wing"].string, "Room for more guests", "hammer", "tl26_130", off: all >= 24))
        for s in 0...1 { L.append(row("fee|\(s)", season(g, s) + " Prices", fees(g)[p.fee[s]][0].string + (p.full.map { " · last year \($0[s])% full" } ?? ""), s == 1 ? "cloud" : "sun", s == 1 ? "storm" : "sun")) }
        return L + [.section("Things to do"), go("fun", "What Guests Can Do", "\(p.fun.count) things · they're asking for " + low(fun(g, p.want)[0].string), "party", fun(g, p.want)[2].string),
                    row("host", D["host"].stringOpt ?? "Host Something Big", done ? "Done for this year" : "One big booking a year", "party", "Weddings", off: done)]
    }
    override func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        guard id == "fun" else { return nil }
        let p = b.gst
        return GamePage("Things to Do", [.card(nil, [.quiet("Every one brings more guests and helps with the stars. Each costs a little to run.")])] + D(g)["fun"].pairs.map { k, x in
            let on = p.fun.contains(k), hot = p.want == k
            return row("fun|" + k, x[0].string, on ? "Open" + (hot ? " · everybody's asking for it" : "") : (hot ? "They're asking for it · " : "") + Fmt.money(share(g, b, 0.045)), "party", x[2].string, bar: on ? hot ? 95 : 60 : nil) })
    }
    override func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? {
        fix(g, &b)
        let p = b.gst, D = D(g), K = g.bizK(b), all = total(b), r = kinds(g)[a], F = fees(g), now = p.mix[a] ?? 0
        switch op {
        case "sail" where cruise(g):
            let S = g.T("SAIL"), keys = S.keys
            return g.bizAsk("Where you sail", sail(g, p.sail)[5].string, keys.map { k in let x = S[k], pull = x[1].double
                return (x[0].string, (pull > 1.05 ? "Popular" : pull < 0.9 ? "Niche" : "Steady") + " · pays " + pct(x[2].double) + (x[4].double > 0.2 ? " · storms" : "")) },
                [("Set sail", "pl_sailDo"), no], forms: [FormPick("Route", keys.map { S[$0][0].string }, val: keys.firstIndex(of: p.sail ?? "sun") ?? 0)])
        case "sailDo" where cruise(g):
            let keys = g.T("SAIL").keys, n = v.first.flatMap { keys[safeIdx: $0] } ?? p.sail ?? "sun"
            if n == p.sail { return g.bizNo("Same route, same whales.") }
            b.gst.sail = n; return g.bizDone(sail(g, n)[0].string, sail(g, n)[5].string)
        case "clean" where cruise(g):
            let C = g.T("CLEAN").array
            return g.bizAsk("Health and cleaning", "One bad oyster and four hundred people remember your ship forever.",
                C.map { x in (x[0].string, pct(x[1].double) + " chance of a bug · " + (x[2].double > 0 ? Fmt.money(jsRound(K * x[2].double)) + " a year" : "free")) },
                [("Set the standard", "pl_cleanDo"), no], forms: [FormPick("Standard", C.map { $0[0].string }, val: p.clean ?? 1)], art: art("microscope"))
        case "cleanDo" where cruise(g):
            let n = max(0, min(2, v.first ?? p.clean ?? 1)); if n == p.clean { return g.bizNo("Nothing changed.") }
            b.gst.clean = n; return g.bizDone(clean(g, n)[0].string, ["The mop has been given the year off.", "Mops, soap, the usual.", "They're sanitizing the sanitizer."][n])
        case "stars":
            let up = [("beds", gear(b, "bed")), ("food", gear(b, "food"))].filter { $0.1 < 3 }.map { $0.0 }
            return g.bizAsk("Stars", "An inspector with a very small notebook comes once a year. You'll never know which guest it was.", [("Now", num(p.stars) + " stars"), ("Heading for", "About " + num(Double(jsRound(aim(g, b) * 2)) / 2)), ("What helps", (up + ["things to do", "happy staff"]).joined(separator: ", ")), ("What they do", "Suites need them most")], [back])
        case "rev":
            return g.bizAsk("Guest reviews", g.pickS(["\"The pool was wet. Four stars.\"", "\"My husband has never been so quiet.\"", "\"They folded a towel into a swan. I named him.\"", "\"Someone had already eaten the breakfast.\""]), [("What helps", "Fair prices, stars, happy staff"), ("What hurts", "High prices and tired carpets")], [back], meters: [("Reviews", p.rev), ("Staff morale", g.bizMorale(b))])
        case "room" where !r.isNull:
            let free = [0, 1].map { num(Double(jsRound(want(g, b, a, $0) * 10)) / 10) }, x = D["rooms"][a]
            return g.bizAsk(x[0].string, x[2].string, [("Now", "\(now) of \(all) floors"), ("People would fill", "\(free[0]) in \(season(g, 0).lowercased()), \(free[1]) in \(season(g, 1).lowercased())"), ("Earns", a == "basic" ? "The least for each floor" : a == "family" ? "Half as much again" : "Three times as much, if you have the stars"), ("Changing one floor", Fmt.money(jsRound(K * 0.012)))],
                [("Rebuild", "pl_roomDo|" + a), no], forms: [FormPick("Floors with these rooms", (0...all).map { "\($0)" + ($0 == now ? " (now)" : "") }, val: min(all, now + 1))], warn: "The floors come from, or go to, your \(name(g, swap(g, b, a)).lowercased()).", art: art(x[1].string))
        case "roomDo" where !r.isNull:
            let to = max(0, min(all, v.first ?? now)); var d = to - now; if d == 0 { return g.bizNo("Nothing changed.") }
            if let r = buy(g, &b, jsRound(K * 0.012 * Double(abs(d)))) { return r }
            let other = swap(g, b, a); b.gst.mix[a] = to
            for k in [other] + kinds(g).keys where k != a && d != 0 { let n = d > 0 ? min(d, b.gst.mix[k] ?? 0) : d; b.gst.mix[k, default: 0] -= n; d -= n }
            return g.bizDone("Dust and hammers", "\(name(g, a)): \(to) of \(total(b)) floors. One guest slept through all of it.")
        case "wing", "wingDo":
            let n = jsRound(K * 0.06); if all >= 24 { return g.bizNo("Any bigger and people will get lost.") }
            if op == "wing" { return g.bizAsk(D["wing"].string, "One more floor of simple rooms. You can change them later.", [("Now", "\(all) floors"), ("Cost", Fmt.money(n)), bank(b)], [("Build it", "pl_wingDo"), no]) }
            if let r = pay(g, &b, n) { return r }
            b.gst.mix["basic", default: 0] += 1; return g.bizDone("Bigger", "\(all + 1) floors now. The elevator has started to complain.")
        case "fee":
            let s = a == "1" ? 1 : 0
            return g.bizAsk(season(g, s) + " prices", s == 1 ? "Quiet months. An empty bed earns nothing, but a cheap one annoys nobody." : "Everybody comes at once. Some would pay anything.", [("Now", F[p.fee[s]][0].string), ("Yours, a night", Fmt.money(fareOf(g, F[p.fee[s]][1].double * 100))), ("The others", (p.riv ?? []).map { Fmt.money(fareOf(g, Double($0.k))) }.joined(separator: ", ")), ("Last year", p.full.map { "\($0[s])% full" } ?? "No numbers yet"), ("If you change nothing", "\(filled(g, b)[s])% full")],
                [("Set the price", "pl_feeDo|\(s)"), no], forms: [FormPick("Price", F.map { "\($0[0].string) · \(Fmt.money(fareOf(g, $0[1].double * 100)))" }, val: p.fee[s])], warn: b.way?.boss == true ? "Your general manager may move it again." : "")
        case "feeDo":
            let s = a == "1" ? 1 : 0, n = max(0, min(4, v.first ?? p.fee[s])); if n == p.fee[s] { return g.bizNo("The price stays.") }
            b.gst.fee[s] = n; return g.bizDone("\(season(g, s)): \(F[n][0].string.lowercased())", "That should make it about \(filled(g, b)[s])% full.")
        case "fun", "funDo", "funOff":
            let x = fun(g, a), on = p.fun.contains(a), n = jsRound(K * 0.045), run = ("To run", Fmt.money(jsRound(K * 0.007)) + " a year")
            if op == "funOff" { b.gst.fun.removeAll { $0 == a }; b.gst.rev = clamp(p.rev - 3); return g.bizDone("Closed", "One guest is holding a small protest. Reviews −3.") }
            if x.isNull { return g.bizNo("That isn't available.") }
            if op == "fun" { return g.bizAsk(x[0].string, x[1].string, on ? [run] : [("To build", Fmt.money(n)), run, bank(b)], on ? [("Close it", "pl_funOff|" + a), back] : [("Build it", "pl_funDo|" + a), no], art: art(x[2].string)) }
            if on { return g.bizNo("You already have one.") }
            if let r = pay(g, &b, n) { return r }
            b.gst.fun.append(a); b.gst.rev = clamp(p.rev + 3); return g.bizDone("Open", x[0].string + " is ready. " + g.pickS(["A man in a bathrobe was first in line.", "Somebody has already left a towel on it.", "Children found it before the sign was up."]) + " Reviews +3.")
        case "host", "hostDo":
            let P = W(g)["party"].values; if g.yrCount("bizhost") > 0 { return g.bizNo("One big booking a year.") }
            if op == "host" { return g.bizAsk(D["host"].stringOpt ?? "Host something big", "They take over the whole place for a week. It goes well, or it goes on the news.", [("You get paid", "Only if it goes well")], [("Say yes to them", "pl_hostDo"), no], forms: [FormPick("Who", P.map { "\($0[0].string) · \(Fmt.money(jsRound(K * $0[3].double))) · \(pct(odds(g, b, $0)))" })]) }
            let x = P[safeIdx: v.first ?? 0] ?? P[0], up = jsRound(x[4].double / 2); g.yrBump("bizhost")
            if g.ch(odds(g, b, x)) { let n = jsRound(K * x[3].double); b.capital += n; b.gst.rev = clamp(p.rev + up); g.bizBrand(&b, Double(up)); return g.bizDone("What a week", "\(x[5].string) They paid \(Fmt.money(n)). Reviews +\(up), brand +\(up).") }
            let n = jsRound(K * x[3].double * 0.3); b.capital -= n; b.gst.rev = clamp(p.rev - 7); return g.bizNo("\(x[6].string) Repairs: \(Fmt.money(n)). Reviews −7.")
        default: return nil
        }
    }
    override func tip(_ g: Game, _ b: Business) -> String {
        var b = b; fix(g, &b)
        let p = b.gst, f = filled(g, b)
        if f[1] < 60 && p.fee[1] > 0 { return season(g, 1) + " is half empty. Lower the price." }
        if f[0] >= 98 && p.fee[0] < 4 { return "You're full in \(season(g, 0).lowercased()). Charge more." }
        if let k = kinds(g).keys.first(where: { let n = Double(p.mix[$0] ?? 0); return want(g, b, $0, 0) > n * 1.35 && want(g, b, $0, 1) > n * 0.8 }) { return "You turn people away who want \(low(name(g, k))). Rebuild a floor." }
        if !p.fun.contains(p.want) { return "Guests keep asking about \(low(fun(g, p.want)[0].string))." }
        return p.stars < 3.5 ? "Better beds and better food. The inspector sleeps and eats." : "Add another floor. People are sleeping in the lobby, happily."
    }
    override func test(_ g: Game, _ b: inout Business, _ k: String) -> String {
        fix(g, &b)
        switch k {
        case "war": for i in (b.gst.riv ?? []).indices { b.gst.riv?[i].k = 65 }; return "Price war."
        case "five": b.gst.stars = 5; b.gst.rev = 95; return "The inspector cried."
        case "one": b.gst.stars = 1; b.gst.rev = 8; return "The inspector is in the hospital."
        case "fun": b.gst.fun = D(g)["fun"].keys; return "There is so much to do."
        case "big": b.gst.mix = ["basic": 9, "family": 6, "suite": 5]; return "Twenty floors."
        default: return "That isn't available."
        }
    }
}
