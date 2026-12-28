import Foundation

// Theme park, arcade and bowling: attractions that get old and get dangerous, a ticket price and one big night. Mirrors WAY.park in web/src/work.js.

public struct ParkRide: Codable, Equatable { public var k: String, fresh: Int, safe: Int, shut = false }
public struct ParkRun: Codable, Equatable {
    /// `want` is what people ask for, `show` the age of the last big night that went well, `bad` what just went wrong.
    public var rides: [ParkRide] = [], fee = 2, want = "", show: Int? = nil, bad: String? = nil, spot: String? = nil
}
extension Business {
    var prk: ParkRun { get { way?.park ?? ParkRun() } set { way?.park = newValue } }
}

final class BizPark: BizWay {
    override var way: String { "park" }
    func rides(_ g: Game) -> JSON { D(g)["rides"] }
    /// The numbers of an attraction: pull, cost, and calm (hardly gets old).
    func info(_ g: Game, _ k: String) -> JSON { rides(g)[k][3] }
    func rname(_ g: Game, _ k: String) -> String { rides(g)[k][0].string }
    func fees(_ g: Game) -> [JSON] { W(g)["fee"].array }
    func most(_ g: Game) -> Int { W(g)["max"].int }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) { let K = rides(g).keys; b.prk = ParkRun(rides: (0..<3).map { ParkRide(k: K[$0], fresh: 72 - $0 * 14, safe: 78 - $0 * 9) }, want: g.pickS(Array(K.dropFirst(3)))) }
    func fun(_ g: Game, _ b: Business) -> Double { b.prk.rides.reduce(0.0) { $0 + ($1.shut ? 0 : info(g, $1.k)["pull"].double * (0.35 + Double($1.fresh) / 100 * 0.85) * (b.prk.want == $1.k ? 1.25 : 1)) } }
    override func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        let p = b.prk, f = fees(g)[p.fee], snack = gearD(b, "snack"), F: Double = fun(g, b) * (1 + snack * 0.02 + Double(g.bizMorale(b) - 50) / 500) * (luck ? Double(g.ri(91,109)) / 100 : 1)
        let n: Double = pow(F / 3 + 0.02, 0.52) * f[2].double * (p.show == g.c.age ? 1.12 : 1), rev: Double = pool(g, b, M) * 1.02 * (n * f[1].double * 0.78 + n * (0.22 + snack * 0.045))
        let run: Double = p.rides.reduce(0.0) { $0 + ($1.shut ? 0 : info(g, $1.k)["cost"].double * 0.055) }
        return WaySum(rev: rev, cogs: rev * 0.15 + g.bizK(b) * run, rows: [["Visitors", n >= 1.5 ? "Lines around the block" : n >= 0.95 ? "A good crowd" : n >= 0.6 ? "Some" : "Pigeons, mostly"]], u: n)
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: inout WaySum, _ rows: inout [[String]]) -> Double {
        var p = b.prk; let busy = min(1.4, y.u), fix = gear(b, "fix") * 2
        for i in p.rides.indices {
            var r = p.rides[i]; if r.shut { p.rides[i].shut = false; continue }
            r.fresh = clamp(r.fresh - g.ri(9,16) + (info(g, r.k)["calm"].bool ? 5 : 0)); r.safe = clamp(r.safe - jsRound(Double(g.ri(8,15)) * busy) + fix)
            if r.safe < 34 && g.ch(Double(38 - r.safe) / 70) { p.bad = r.k; r.shut = true } else if r.safe < 50 && g.ch(0.25) { rows.append([rname(g, r.k), "Broke down for a week"]); r.fresh = clamp(r.fresh - 5) }
            p.rides[i] = r
        }
        let K = rides(g).keys.filter { k in !p.rides.contains { $0.k == k } }; p.want = g.ch(0.75) && !K.isEmpty ? g.pickS(K) : p.rides.first?.k ?? K.first ?? ""; b.prk = p
        return (fun(g, b) - 3.1) * 3 - Double(p.fee - 2) * 2.5
    }
    func price(_ g: Game, _ b: Business, _ k: String, _ x: Double) -> Int { jsRound(g.bizK(b) * info(g, k)["cost"].double * x) }
    override func manage(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        for r in b.prk.rides.filter({ $0.safe < 52 }).ranked({ -Double($0.safe) }).prefix(2) { if g.ch(0.85), buy(g, &b, price(g, b, r.k, 0.1)) == nil, let i = b.prk.rides.firstIndex(where: { $0.k == r.k }) { b.prk.rides[i].safe = clamp(r.safe + 42) } }
        if let o = b.prk.rides.top({ -Double($0.fresh) }), o.fresh < 42, Double(b.capital) > g.bizK(b) * 0.15, buy(g, &b, price(g, b, o.k, 0.34)) == nil, let i = b.prk.rides.firstIndex(where: { $0.k == o.k }) { b.prk.rides[i].fresh = 82; rows.append(["Fresh paint", rname(g, o.k)]) }
    }
    override func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [("Fun", clamp(jsRound(fun(g, b) * 16)))] }
    override func nudge(_ b: inout Business, _ n: Int) { for i in b.prk.rides.indices { b.prk.rides[i].fresh = clamp(b.prk.rides[i].fresh + n) } }
    override func moreWords(_ g: Game, _ b: Business) -> [String: String] { let p = b.prk; return ["ride": low(rname(g, p.spot ?? p.bad ?? p.rides.first?.k ?? rides(g).keys[0]))] }
    override func moreOpen(_ g: Game, _ b: Business) -> Double { 0.4 * max(0, b.prk.rides.reduce(0.0) { $0 + info(g, $1.k)["cost"].double } - 0.5) }
    override func assets(_ g: Game, _ b: Business) -> Int { jsRound(b.prk.rides.reduce(0.0) { $0 + info(g, $1.k)["cost"].double * Double($1.fresh) / 100 } * 0.2 * g.bizK(b)) }
    override func also(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) {
        if e["safe"].bool { for i in b.prk.rides.indices { b.prk.rides[i].safe = clamp(b.prk.rides[i].safe + 25) } }
        if e["shut"].bool && !b.prk.rides.isEmpty { b.prk.rides[0].shut = true }; if e["gone"].bool && b.prk.rides.count > 1 { b.prk.rides.removeFirst() }
    }
    override func first(_ g: Game) -> Bool { guard let k = g.c.biz?.prk.bad else { return false }; g.c.biz?.prk.spot = k; g.c.biz?.prk.bad = nil; let ok = show(g, 0); g.c.biz?.prk.spot = nil; return ok }
    func least(_ b: Business) -> Int { min(100, b.prk.rides.map { $0.safe }.min() ?? 100) }
    func checks(_ g: Game, _ b: Business) -> Int { jsRound(Double(b.prk.rides.reduce(0) { $0 + price(g, b, $1.k, 0.1) }) * 0.62) }
    func odds(_ g: Game, _ b: Business) -> Double { min(0.92, 0.55 + Double(g.bizMorale(b) - 50) / 200 + Double(g.bizStat(b, "charm") - 50) / 250) }

    override func rows(_ g: Game, _ b: Business) -> [Block] {
        let p = b.prk, D = D(g), full = p.rides.count >= most(g), check = g.yrCount("bizcheck") > 0, show = g.yrCount("bizshow") > 0; var L: [Block] = [.section(D["sec"].string)]
        for r in p.rides {
            let say = r.shut ? "Closed this year" : r.safe < 34 ? "Dangerous" : r.safe < 52 ? "Making a noise" : r.fresh < 35 ? "Everybody's bored of it" : r.fresh >= 75 ? "The talk of the town" : "Doing fine"
            L.append(row("ride|" + r.k, rname(g, r.k), say + (p.want == r.k ? " · in fashion" : "") + " · fun", "party", rides(g)[r.k][2].string, bar: r.fresh))
        }
        return L + [go("new", D["more"].string, full ? "There's no room left" : "People ask for: " + low(rname(g, p.want)), "spark", rides(g)[p.want][2].string, off: full), .section("The gate"), row("fee", D["fee"].string, fees(g)[p.fee][0].string, "coin", "tl26_173"),
            row("check", "Check Everything", check ? "Done for this year" : "Every screw, every bolt", "wrench", "maintenance_wrench", bar: least(b), off: check), row("show", D["show"][0].string, show ? "Done for this year" : "One big night a year", "star", D["show"][1].string, off: show)]
    }
    override func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        guard id == "new" else { return nil }
        let p = b.prk
        return GamePage(g.capFirst(D(g)["more"].string.replacingOccurrences(of: "…", with: "")), [.card(nil, [.quiet("New things bring a crowd. Then they get old. The bar is how much people like it.")])] + rides(g).pairs.filter { x in !p.rides.contains { $0.k == x.0 } }.map { k, x in
            row("add|" + k, x[0].string, Fmt.money(price(g, b, k, 0.4)) + (p.want == k ? " · everybody wants it" : "") + (x[3]["calm"].bool ? " · never gets old" : ""), "spark", x[2].string, bar: jsRound(x[3]["pull"].double * 42)) })
    }
    override func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? {
        let p = b.prk, D = D(g), K = g.bizK(b), x = rides(g)[a], i = p.rides.firstIndex { $0.k == a }, F = fees(g), n = price(g, b, a, 0.4)
        switch op {
        case "ride", "fix", "fresh", "scrap":
            guard let i else { return g.bizNo("You don't have that any more.") }
            let r = p.rides[i], fix = price(g, b, a, 0.1), new = price(g, b, a, 0.34)
            if op == "ride" { return g.bizAsk(x[0].string, x[1].string, [("Fix it up", Fmt.money(fix) + " · safety +45"), ("Make it feel new", Fmt.money(new) + " · fun up to 90")], [("Fix it up", "pl_fix|" + a), ("Make it feel new", "pl_fresh|" + a), ("Sell it", "pl_scrap|" + a), back], meters: [("Fun", r.fresh), ("Safety", r.safe)]) }
            if op == "fix" {
                if r.safe >= 90 { return g.bizNo("It's as safe as a pillow.") }
                if let no = buy(g, &b, fix) { return no }
                b.prk.rides[i].safe = clamp(r.safe + 45)
                return g.bizDone("Fixed", g.pickS(["They found nine loose screws, one shoe and a sandwich.", "It has stopped saying \"help\".", "The noise is gone. It was a squirrel. He's fine."]) + " Safety is \(clamp(r.safe + 45))/100.")
            }
            if op == "fresh" {
                if r.fresh >= 85 { return g.bizNo("It's still new.") }
                if let no = pay(g, &b, new) { return no }
                b.prk.rides[i].fresh = 90; b.prk.rides[i].safe = clamp(r.safe + 20); return g.bizDone("Good as new", "More lights, louder music, and a smoke machine nobody can turn off. Fun is 90/100.")
            }
            if p.rides.count < 2 { return g.bizNo("That's your last one. Without it, it's a parking lot.") }
            let m = price(g, b, a, 0.12); b.prk.rides.remove(at: i); b.capital += m; return g.bizDone("Gone", "Someone bought it for their garden. \(Fmt.money(m)) for the company.")
        case "add", "addDo":
            if x.isNull || i != nil { return g.bizNo("You already have one.") }
            if op == "add" {
                let pull = x[3]["pull"].double, like = pull >= 1.8 ? "They'd sell their car" : pull >= 1.3 ? "They love it" : pull >= 0.9 ? "They like it" : "It's nice"
                return g.bizAsk(x[0].string, x[1].string, [("Cost", Fmt.money(n)), ("To run", Fmt.money(price(g, b, a, 0.055)) + " a year"), ("How much people like it", like)] + (x[3]["calm"].bool ? [("Gets old", "Hardly ever")] : []) + [bank(b)], [("Build it", "pl_addDo|" + a), no], art: art(x[2].string))
            }
            if p.rides.count >= most(g) { return g.bizNo("There's no room left. Sell something first.") }
            if let r = pay(g, &b, n) { return r }
            b.prk.rides.insert(ParkRide(k: a, fresh: 100, safe: 100), at: 0); return g.bizDone("Opening day", x[0].string + " is open. " + g.pickS(["The first person in line had slept there.", "You went first. You'll go again when your stomach is back.", "A child has already been banned."]))
        case "fee":
            return g.bizAsk(D["fee"].string, "Cheap brings a crowd. Dear brings a view of the empty parking lot.", [("Now", F[p.fee][0].string), ("Fun", pct(fun(g, b) / 3) + " of a normal place"), ("Snacks", "A bigger crowd eats more")], [("Set the price", "pl_feeDo"), no], forms: [FormPick("Price", F.map { "\($0[0].string) · \(pct($0[1].double))" }, val: p.fee)])
        case "feeDo":
            let n = max(0, min(4, v.first ?? p.fee)); if n == p.fee { return g.bizNo("The price stays.") }
            b.prk.fee = n; return g.bizDone(F[n][0].string, "About \(pct(sum(g, b, g.bizMarket(), false).u)) of a normal crowd should come.")
        case "check", "checkDo":
            if g.yrCount("bizcheck") > 0 { return g.bizNo("Everything has been checked this year.") }
            let n = checks(g, b); if op == "check" { return g.bizAsk("Check everything", "One quiet man with a flashlight. He sighs a lot.", [("Cost", Fmt.money(n)), ("Safety", "+30 everywhere")], [("Send him in", "pl_checkDo"), no], meters: [("Least safe", least(b))]) }
            if let r = buy(g, &b, n) { return r }
            g.yrBump("bizcheck"); for i in b.prk.rides.indices { b.prk.rides[i].safe = clamp(b.prk.rides[i].safe + 30) }; return g.bizDone("Checked", "He nodded once. That's the most he's ever done. Safety +30 everywhere.")
        case "show", "showDo":
            if g.yrCount("bizshow") > 0 { return g.bizNo("One big night a year.") }
            let S = D["show"], n = jsRound(K * 0.03); if op == "show" { return g.bizAsk(S[0].string, S[2].string, [("More visitors", "About 12% this year"), ("It goes well", pct(odds(g, b))), bank(b)], [("Do it · \(Fmt.money(n))", "pl_showDo"), no]) }
            if let r = buy(g, &b, n) { return r }
            g.yrBump("bizshow"); if g.ch(odds(g, b)) { b.prk.show = g.c.age; g.bizBrand(&b, 6); return g.bizDone("What a night", S[3].string + " Brand +6.") }
            g.bizBrand(&b, -3); return g.bizNo(S[4].string + " Brand −3.")
        default: return nil
        }
    }
    override func tip(_ g: Game, _ b: Business) -> String {
        let p = b.prk
        if let r = p.rides.first(where: { $0.safe < 40 }) { return "Fix \(low(rname(g, r.k))) before somebody gets hurt." }
        if let r = p.rides.first(where: { $0.fresh < 38 }) { return "Nobody gets excited about \(low(rname(g, r.k))) any more. Make it feel new." }
        if p.rides.count < 5 { return "People want something new. They keep asking for \(low(rname(g, p.want)))." }
        if fun(g, b) > 4.5 && p.fee < 3 { return "It's great in here. You can charge more." }
        return g.yrCount("bizcheck") == 0 ? "Send the man with the flashlight around." : "Build, fix, repeat. That's the whole secret."
    }
    override func test(_ g: Game, _ b: inout Business, _ k: String) -> String {
        switch k {
        case "full": for k in rides(g).keys where b.prk.rides.count < 8 && !b.prk.rides.contains(where: { $0.k == k }) { b.prk.rides.append(ParkRide(k: k, fresh: 100, safe: 100)) }; return "Something for everyone."
        case "old": for i in b.prk.rides.indices { b.prk.rides[i].fresh = 12 }; return "Everybody's bored."
        case "bad": b.prk.bad = b.prk.rides[0].k; b.prk.rides[0].shut = true; alarm(g, &b); return "Oh no."
        case "rust": for i in b.prk.rides.indices { b.prk.rides[i].safe = 8 }; return "Everything is making a noise."
        default: return "That isn't available."
        }
    }
}
