import Foundation

// Apps, software, security software and AI: users, features, bugs and rivals who never sleep. Mirrors WAY.soft in web/src/work.js.

/// A feature you've built, from 1 (it exists) to 3 (the best there is).
public struct SoftFeat: Codable, Equatable { public var k: String, l: Int }
public struct SoftRun: Codable, Equatable {
    /// `build` is what comes out next year, `bar` how much the rivals can do, `ship` how much came out this year.
    public var users = 30, bugs = 22, plan = 2, feat: [SoftFeat] = [], build: String? = nil, hot = "", next = "", bar = 2.0, buzz = 0, ship = 0, crash: Bool? = nil
    func l(_ k: String) -> Int { feat.first { $0.k == k }?.l ?? 0 }
    mutating func grow(_ k: String) { if let i = feat.firstIndex(where: { $0.k == k }) { feat[i].l += 1 } else { feat.append(SoftFeat(k: k, l: 1)) } }
}
extension Business {
    var sft: SoftRun { get { way?.soft ?? SoftRun() } set { way?.soft = newValue } }
}

final class BizSoft: BizWay {
    override var way: String { "soft" }
    static let how = ["", "It exists", "It's good", "It's the best there is"]
    func feats(_ g: Game) -> JSON { D(g)["feats"] }
    func fname(_ g: Game, _ k: String) -> String { feats(g)[k][0].string }
    func plans(_ g: Game) -> [JSON] { W(g)["plan"].array }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) { let F = feats(g).keys; b.sft = SoftRun(feat: [SoftFeat(k: F[0], l: 1), SoftFeat(k: F[1], l: 1)], hot: g.pickS(F), next: g.pickS(F)) }
    /// How much better than the rivals it is. They add things every year, so standing still means falling behind.
    func good(_ g: Game, _ b: Business) -> Double {
        let p = b.sft, t: Double = p.feat.reduce(0.0) { $0 + Double($1.l) * ($1.k == p.hot ? 1.5 : 1) }
        return t + gearD(b, "team") * 0.35 + (g.cineCrew(b, D(g)["maker"].string) - 55) / 90 - p.bar
    }
    func aim(_ g: Game, _ b: Business) -> Int {
        let p = b.sft, x: Double = good(g, b) * 0.42 - 0.55 + Double(p.buzz) / 40 + Double(b.brand ?? 0) / 110
        return clamp(jsRound(100 / (1 + exp(-x)) * (1 - Double(max(0, p.bugs - 20)) / 150) * plans(g)[p.plan][2].double))
    }
    func count(_ g: Game, _ b: Business, _ u: Double? = nil) -> String {
        let u = u ?? Double(b.sft.users); return Fmt.grp(jsRound(pow(u / 100, 1.7) * D(g)["per"].double * pow(Double(b.locs), 0.9) / 10) * 10)
    }
    func soon(_ g: Game, _ b: Business) -> Double { Double(b.sft.users) * 0.55 + Double(aim(g, b)) * 0.45 }
    func slots(_ b: Business) -> Int { gear(b, "team") >= 2 ? 2 : 1 }
    func cost(_ g: Game, _ b: Business, _ l: Int) -> Int { jsRound(g.bizK(b) * (0.03 + 0.014 * Double(l))) }
    override func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        let u: Double = max(4, soon(g, b)) * (luck ? Double(g.ri(94,106)) / 100 : 1), P = pool(g, b, M), rev: Double = P * 1.12 * pow(u * plans(g)[b.sft.plan][1].double / 33, 0.72)
        return WaySum(rev: rev, cogs: rev * 0.13 + P * pow(u / 33, 0.8) * (0.17 - gearD(b, "serv") * 0.025), rows: [["Users", count(g, b, u)]], u: u)
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: WaySum, _ rows: inout [[String]]) -> Double {
        var p = b.sft; let was = p.users; p.users = clamp(jsRound(y.u))
        if let k = p.build { p.grow(k); rows.append(["Finished", fname(g, k)]); p.bugs = clamp(p.bugs + 3); p.buzz = clamp(p.buzz + 16) }
        p.build = nil; p.bugs = clamp(p.bugs + g.ri(3,9) - gear(b, "serv") * 2 - jsRound(Double(g.bizUp(b) - 50) / 12)); p.bar = r2(p.bar + 0.55 + p.bar * 0.03)
        p.buzz = jsRound(Double(p.buzz) * 0.4); p.ship = 0; p.hot = p.next; p.next = g.pickS(feats(g).keys.filter { $0 != p.hot })
        if p.bugs >= 58 && g.ch(0.65) { p.crash = true }
        b.sft = p; return Double(p.users - was) / 4 + Double(45 - p.bugs) / 12 + plans(g)[p.plan][3].double
    }
    override func manage(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        let p = b.sft; if p.build != nil || p.ship > 0 { return }
        let L = feats(g).keys.filter { p.l($0) < 3 }.ranked { -Double(p.l($0)) }; guard let k = p.l(p.hot) < 3 && g.ch(0.4) ? p.hot : L.first else { return }
        let n = jsRound(Double(cost(g, b, p.l(k))) * 1.1); if b.capital < n * 2 { return }
        _ = buy(g, &b, n); b.sft.build = k
    }
    override func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [("Users", b.way?.soft?.users)] }
    override func nudge(_ b: inout Business, _ n: Int) { b.sft.users = clamp(b.sft.users + n) }
    override func moreWords(_ g: Game, _ b: Business) -> [String: String] { ["app": D(g)["app"].stringOpt ?? b.name, "feat": b.sft.feat.first.map { fname(g, $0.k).lowercased() } ?? "it", "count": count(g, b)] }
    override func also(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) {
        b.sft.bugs = clamp(b.sft.bugs + e["bugs"].int); if e["buggy"].bool { b.sft.bugs = clamp(b.sft.bugs + 18) }; if e["clean"].bool { b.sft.bugs = clamp(b.sft.bugs - 25) }; if e["talk"].bool { b.sft.buzz = clamp(b.sft.buzz + 30) }
    }
    override func first(_ g: Game) -> Bool { guard g.c.biz?.sft.crash == true else { return false }; g.c.biz?.sft.crash = nil; return show(g, 0) }
    func versus(_ x: Double, _ a: String, _ b: String, _ c: String) -> String { x >= 1 ? a : x >= -0.6 ? b : c }

    override func rows(_ g: Game, _ b: Business) -> [Block] {
        let p = b.sft, busy = p.build != nil || p.ship >= slots(b), aim = aim(g, b), done = g.yrCount("bizpush") > 0
        let bugs = p.bugs >= 60 ? "It's mostly bugs" : p.bugs >= 38 ? "People are writing in" : p.bugs >= 18 ? "A normal amount" : "Suspiciously few"
        let now = p.build.map { "Working on " + low(fname(g, $0)) } ?? (p.ship >= slots(b) ? "Done for this year" : "People want " + low(fname(g, p.hot)))
        return [.section("What you've built"), row("users", "Users", count(g, b) + " people · " + (aim > p.users + 4 ? "growing" : aim < p.users - 4 ? "shrinking" : "steady"), "people", "followers", bar: p.users),
            row("bugs", "Bugs", bugs, "wrench", "tl26_096", bar: p.bugs), go("feats", "What It Can Do", "\(p.feat.count) things · " + versus(good(g, b), "ahead of the others", "about as good as the others", "behind the others"), "spark", D(g)["art"].string),
            go("build", "Build Something New…", now, "pencil", "laptop_code", off: busy), .section("Getting big"), row("plan", "How You Charge", plans(g)[p.plan][0].string, "coin", "payday"),
            row("push", "Get More Users", done ? "Done for this year" : "Make noise", "star", "popularity_meter", off: done)]
    }
    override func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        let p = b.sft
        if id == "feats" { return GamePage("What It Can Do", [.card(nil, [.quiet("Rivals add something every year. What was new becomes normal, so keep building.")])] + p.feat.map { x in row("feat|" + x.k, fname(g, x.k), BizSoft.how[min(3, x.l)] + (p.hot == x.k ? " · what everybody wants" : ""), "spark", feats(g)[x.k][2].string, bar: x.l * 33) }) }
        guard id == "build" else { return nil }
        return GamePage("Build Something New", [.card(nil, [.fact("What people want now", fname(g, p.hot)), .fact("Next year, maybe", fname(g, p.next))])] + feats(g).pairs.map { k, x in
            let l = p.l(k); return row("make|" + k, x[0].string, (l >= 3 ? "It can't get better" : (l > 0 ? "Make it better" : "New") + " · " + Fmt.money(cost(g, b, l))) + (p.hot == k ? " · wanted" : ""), "spark", x[2].string, off: l >= 3) })
    }
    override func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? {
        let p = b.sft, K = g.bizK(b), f = feats(g)[a], l = p.l(a), P = plans(g), team = gear(b, "team")
        switch op {
        case "users":
            return g.bizAsk("Users", count(g, b) + " people use it. Some of them on purpose.", [("Next year, about", count(g, b, soon(g, b))), ("What it can do", versus(good(g, b), "Ahead of the others", "Like the others", "Behind the others")), ("Price", P[p.plan][0].string), ("Buzz", "\(p.buzz)/100")], [back], meters: [("Users", p.users), ("Bugs", p.bugs)])
        case "bugs", "bugsDo":
            let n = jsRound(K * 0.014), done = g.yrCount("bizbugs") > 0
            if op == "bugs" { return g.bizAsk("Bugs", g.pickS(["One of them has been here longer than you have.", "The button works, if you press it with love.", "It thinks it's 1970."]), [("Over 58", "It may go down for everybody")] + (done ? [] : [("A month of fixing", Fmt.money(n) + ", bugs −28")]), (done ? [] : [("Fix them", "pl_bugsDo")]) + [back], meters: [("Bugs", p.bugs)]) }
            if done { return g.bizNo("They've fixed what they could find this year.") }
            if let r = buy(g, &b, n) { return r }
            g.yrBump("bizbugs"); b.sft.bugs = clamp(p.bugs - 28); return g.bizDone("Fixed", "They removed one semicolon and everything started working. Nobody will talk about it. Bugs −28.")
        case "feat" where !f.isNull:
            return g.bizAsk(f[0].string, f[1].string, [("How good it is", l > 0 ? BizSoft.how[min(3, l)] : "Not built")], [back], art: art(f[2].string))
        case "make" where !f.isNull:
            if p.build != nil { return g.bizNo("Your team is already building something.") }
            if p.ship >= slots(b) { return g.bizNo("Your team has shipped enough for one year.") }
            if l >= 3 { return g.bizNo("It can't get any better.") }
            return g.bizAsk(f[0].string, f[1].string, [("Cost", Fmt.money(cost(g, b, l))), ("Ship it now", "Out today · bugs +\(20 - team * 3)"), ("Take your time", "Out next year · bugs +3 · more buzz"), bank(b)], [("Ship it now", "pl_ship|" + a), ("Take your time", "pl_wait|" + a), no], meters: [("Bugs", p.bugs)], art: art(f[2].string))
        case "ship" where !f.isNull, "wait" where !f.isNull:
            if p.build != nil || p.ship >= slots(b) || l >= 3 { return g.bizNo("Not this year.") }
            if let r = buy(g, &b, cost(g, b, l)) { return r }
            if op == "wait" { b.sft.build = a; return g.bizDone("In the works", f[0].string + " comes out next year. The team has bought plants.") }
            b.sft.ship += 1; b.sft.grow(a); b.sft.bugs = clamp(p.bugs + 20 - team * 3); b.sft.buzz = clamp(p.buzz + 10)
            return g.bizDone("Shipped", f[0].string + " is out. It works for almost everyone whose name doesn't have a K in it.")
        case "plan":
            return g.bizAsk("How you charge", "First you get them. Then you ask them for money. Then you find out who they are.", P.map { x in let n = x[1].double; return (x[0].string, n < 1 ? pct(n) + " of the money each, more people" : n > 1 ? "50% more each, fewer people" : "The usual") },
                [("Charge like that", "pl_planDo"), no], forms: [FormPick("From now on", P.map { $0[0].string }, val: p.plan)], warn: "Going up in price loses some users at once.")
        case "planDo":
            let n = max(0, min(3, v.first ?? p.plan)), up = n - p.plan; if up == 0 { return g.bizNo("Nothing changes.") }
            b.sft.plan = n; if up < 0 { return g.bizDone(P[n][0].string, "People are pleased, and looking for the catch.") }
            b.sft.users = clamp(p.users - up * 4); g.bizBrand(&b, Double(-up * 2)); return g.bizDone(P[n][0].string, "You called it \"an exciting update\". Users −\(up * 4), brand −\(up * 2).")
        case "push", "pushDo":
            let L = W(g)["push"].values
            if op == "push" {
                if g.yrCount("bizpush") > 0 { return g.bizNo("Once a year. People need to miss you.") }
                return g.bizAsk("Get more users", "Buzz brings people in. Good features keep them.", [("Buzz", "\(p.buzz)/100"), bank(b)], [("Do it", "pl_pushDo"), no], forms: [FormPick("How", L.map { x in x[0].string + " · " + Fmt.money(jsRound(K * x[1].double)) + (x[2].double < 1 ? " · " + pct(x[2].double) : "") })])
            }
            let x = L[safeIdx: v.first ?? 0] ?? L[0]; if g.yrCount("bizpush") > 0 { return g.bizNo("Once a year.") }
            if let r = buy(g, &b, jsRound(K * x[1].double)) { return r }
            g.yrBump("bizpush"); if !g.ch(x[2].double) { return g.bizNo(x[5].string) }
            b.sft.buzz = clamp(p.buzz + x[3].int); return g.bizDone(x[0].string, "\(x[4].string) Buzz +\(x[3].int).")
        default: return nil
        }
    }
    override func tip(_ g: Game, _ b: Business) -> String {
        let p = b.sft
        if p.bugs >= 45 { return "Fix the bugs. One more and it falls over." }
        if p.build == nil && p.ship == 0 { return "You're building nothing. People want \(low(fname(g, p.hot)))." }
        if good(g, b) < -0.5 { return "The others have passed you. Build faster, or hire a better team." }
        if p.users >= 70 && p.plan < 2 { return "You have the crowd. Now charge them." }
        if p.users < 25 && p.plan > 1 { return "Nobody knows you yet. Be cheap, or free, for a while." }
        return g.yrCount("bizpush") == 0 ? "Make some noise this year." : "Ship slowly, fix quickly, and don't read the comments."
    }
    override func test(_ g: Game, _ b: inout Business, _ k: String) -> String {
        switch k {
        case "big": b.sft.users = 96; return "Users 96/100."
        case "crash": b.sft.bugs = 88; b.sft.crash = true; alarm(g, &b); return "It's down."
        case "best": for k in feats(g).keys { if let i = b.sft.feat.firstIndex(where: { $0.k == k }) { b.sft.feat[i].l = 3 } else { b.sft.feat.append(SoftFeat(k: k, l: 3)) } }; b.sft.bugs = 2; return "It does it all."
        case "again": b.sft.build = nil; b.sft.ship = 0; g.c.yr.uses = nil; return "Back to work."
        default: return "That isn't available."
        }
    }
}
