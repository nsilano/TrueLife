import Foundation

// Apps, business software and security: ship it early and broken or late and good, grow the crowd, then decide how to charge them.
// Apps worry about money from people who won't pay, business software about a few big clients, security about this year's threat.
// Mirrors WAY.soft in web/src/work.js.

/// A feature you've built, from 1 (it exists) to 3 (the best there is).
public struct SoftFeat: Codable, Equatable { public var k: String, l: Int }
public struct SoftRival: Codable, Equatable { public var n: String, s: Double, price: Int, u: Int }
public struct SoftClient: Codable, Equatable { public var id: String, n: String, size: Double, mood: Int, yrs: Int, want: String, done: Int = 0 }
public struct SoftThreat: Codable, Equatable { public var k: String, did: String = "" }
public struct SoftRun: Codable, Equatable {
    /// `build` is what comes out next year ("#ver" is a new version), `bar` how much the rivals can do, `ship` how much came out this year.
    public var users = 30, bugs = 22, feat: [SoftFeat] = [], build: String? = nil, hot = "", next = "", bar = 2.0, buzz = 0, ship = 0, crash: Bool? = nil
    /// Saves from before the monthly price had a plan from 0 (free) to 3.
    public var plan: Int? = nil, price: Int? = nil, ver: Int? = nil, old: Int? = nil, legacy: Int? = nil, riv: [SoftRival]? = nil
    public var mode: String? = nil, cli: [SoftClient]? = nil, offers: [SoftClient]? = nil, threat: SoftThreat? = nil, swap: Bool? = nil, broke: Bool? = nil
    func l(_ k: String) -> Int { feat.first { $0.k == k }?.l ?? 0 }
    mutating func grow(_ k: String) { if let i = feat.firstIndex(where: { $0.k == k }) { feat[i].l += 1 } else { feat.append(SoftFeat(k: k, l: 1)) } }
    var charge: Int { price ?? 0 }
}
extension Business {
    var sft: SoftRun { get { way?.soft ?? SoftRun() } set { way?.soft = newValue } }
}
extension Game {
    /// Old saves get the price, the rivals and each kind's own worry.
    func softFix() {
        guard var b = c.biz, b.way?.soft != nil, let P = bizOwn(b) as? BizSoft else { return }
        P.fix(self, &b); c.biz = b
    }
}

final class BizSoft: BizWay {
    override var way: String { "soft" }
    static let how = ["", "It exists", "It's good", "It's the best there is"]
    func feats(_ g: Game) -> JSON { D(g)["feats"] }
    func fname(_ g: Game, _ k: String) -> String { feats(g)[k][0].string }
    func apps(_ g: Game) -> Bool { D(g)["apps"].bool }
    func clients(_ g: Game) -> Bool { !D(g)["clients"].isNull }
    func threats(_ g: Game) -> Bool { D(g)["threats"].bool }
    func modes(_ g: Game) -> JSON { g.T("APPMODE") }
    func mode(_ g: Game, _ b: Business) -> JSON { modes(g)[b.sft.mode ?? "ads"] }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) {
        let F = feats(g).keys; b.sft = SoftRun(feat: [SoftFeat(k: F[0], l: 1), SoftFeat(k: F[1], l: 1)], hot: g.pickS(F), next: g.pickS(F))
        b.sft.plan = 2; price(g, &b); if apps(g) { b.sft.mode = "ads"; b.sft.price = 0 }; more(g, &b)
    }

    // MARK: The price, the rivals and the code
    func base(_ g: Game) -> Int { g.bizPx(D(g)["fee"].int) }
    func avg(_ b: Business) -> Int { let L = b.sft.riv ?? []; return jsRound(Double(L.reduce(0) { $0 + $1.price }) / Double(max(1, L.count))) }
    func fair(_ g: Game, _ b: Business) -> Double { max(1, Double(base(g)) * max(0.5, min(1.8, 1 + good(g, b) * 0.12))) }
    func pull(_ g: Game, _ b: Business) -> Double {
        if b.sft.charge == 0 { return 1.4 }; let k = Double(b.sft.charge) / fair(g, b)
        return k > 1 ? pow(k, -1.6) : min(1.35, pow(k, -0.6))
    }
    func verCost(_ g: Game, _ b: Business) -> Int { jsRound(g.bizK(b) * 0.14) }
    func word(_ x: Double) -> String { x >= 1.2 ? "Far ahead" : x >= 0.4 ? "Ahead" : x >= -0.4 ? "About level" : x >= -1.2 ? "Behind" : "Far behind" }
    func price(_ g: Game, _ b: inout Business) {
        if b.sft.ver != nil { return }
        b.sft.ver = 1; b.sft.old = 1; b.sft.legacy = 0
        let base = base(g), m = [0, 0.75, 1, 1.5]
        b.sft.price = b.sft.plan.map { jsRound(Double(base) * m[max(0, min(3, $0))]) } ?? base
        b.sft.plan = nil
        let names = Array(D(g)["rivals"].string.components(separatedBy: ",").prefix(3))
        b.sft.riv = names.enumerated().map { i, n in
            let s = Double(g.ri(-5,8)) / 10, at: Double = i == 0 ? 1.4 : i == 1 ? 1 : i == 2 ? 0 : 0.7
            return SoftRival(n: n, s: s, price: jsRound(Double(base) * at), u: g.ri(25,65))
        }
    }
    func client(_ g: Game, _ b: Business) -> SoftClient {
        let used: [String] = ((b.sft.cli ?? []) + (b.sft.offers ?? [])).map { $0.n }
        let sizes: [Double] = [0.07, 0.11, 0.17], at: [Int] = [0, 1, 2]
        let size: Double = sizes[g.pick(at) ?? 0]
        let id = g.uid6(), n = fresh(g, D(g)["clients"].string.components(separatedBy: ","), used), mood = g.ri(55,70), yrs = g.ri(2,3)
        return SoftClient(id: id, n: n, size: size, mood: mood, yrs: yrs, want: g.pickS(feats(g).keys))
    }
    func more(_ g: Game, _ b: inout Business) {
        if apps(g) && b.sft.mode == nil { b.sft.mode = b.sft.charge > 0 ? "sub" : "ads" }
        if clients(g) && b.sft.cli == nil {
            b.sft.cli = []; b.sft.offers = []
            var x = client(g, b), y = client(g, b); x.size = 0.11; x.yrs = 3; y.size = 0.11; y.yrs = 2; b.sft.cli = [x, y]
            let a = client(g, b), z = client(g, b); b.sft.offers = [a, z]
        }
        if threats(g) && b.sft.threat == nil { threat(g, &b) }
    }
    func fix(_ g: Game, _ b: inout Business) { price(g, &b); more(g, &b) }
    func threat(_ g: Game, _ b: inout Business) { let was = b.sft.threat?.k; b.sft.threat = SoftThreat(k: g.pickS(feats(g).keys.filter { $0 != was })) }
    func covered(_ b: Business) -> Bool { guard let t = b.sft.threat else { return false }; return !t.did.isEmpty || b.sft.l(t.k) >= 2 }
    func kept(_ g: Game, _ b: Business) -> Double { clients(g) ? (b.sft.cli ?? []).reduce(0.0) { $0 + $1.size } : 0 }

    /// How much better than the rivals it is. They add things every year, so standing still means falling behind.
    func good(_ g: Game, _ b: Business) -> Double {
        let p = b.sft, t: Double = p.feat.reduce(0.0) { $0 + Double($1.l) * ($1.k == p.hot ? 1.5 : 1) }
        let aged: Double = Double(max(0, (p.old ?? 0) - 4)) * 0.18
        return t + gearD(b, "team") * 0.35 + (g.cineCrew(b, D(g)["maker"].string) - 55) / 90 - p.bar - aged
    }
    func aim(_ g: Game, _ b: Business) -> Int {
        let p = b.sft, x: Double = good(g, b) * 0.42 - 0.55 + Double(p.buzz) / 40 + Double(b.brand ?? 0) / 110
        let M: JSON? = apps(g) ? mode(g, b) : nil
        let charge: Double = (M != nil && p.charge == 0) ? M![1].double : pull(g, b) * (M?[1].double ?? 1)
        let bugs: Double = 1 - Double(max(0, p.bugs - 20)) / 150
        return clamp(jsRound(100 / (1 + exp(-x)) * bugs * charge))
    }
    func count(_ g: Game, _ b: Business, _ u: Double? = nil) -> String {
        let u = u ?? Double(b.sft.users); return Fmt.grp(jsRound(pow(u / 100, 1.7) * D(g)["per"].double * pow(Double(b.locs), 0.9) / 10) * 10)
    }
    func soon(_ g: Game, _ b: Business) -> Double { Double(b.sft.users) * 0.55 + Double(aim(g, b)) * 0.45 }
    func slots(_ b: Business) -> Int { gear(b, "team") >= 2 ? 2 : 1 }
    func cost(_ g: Game, _ b: Business, _ l: Int) -> Int { jsRound(g.bizK(b) * (0.03 + 0.014 * Double(l))) }
    override func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        var b = b; fix(g, &b)
        let p = b.sft, k: Double = p.charge > 0 ? Double(p.charge) / fair(g, b) : apps(g) ? mode(g, b)[2].double : 0.42
        let u: Double = max(4, soon(g, b)) * (luck ? Double(g.ri(94,106)) / 100 : 1), P = pool(g, b, M)
        let crowd: Double = pow(u * min(3, k) / 33, 0.72), cut: Double = clients(g) ? 0.82 : 1
        let own: Double = P * 1.12 * crowd * cut, big: Double = clients(g) ? P * kept(g, b) : 0, rev = own + big
        let store: Double = apps(g) && p.mode == "sub" ? rev * (u > 60 ? 0.24 : 0.12) : 0
        let run: Double = rev * ((p.legacy ?? 0) > 0 ? 0.19 : 0.13), servers: Double = P * pow(u / 33, 0.8) * (0.17 - gearD(b, "serv") * 0.025)
        var rows = [["Users", count(g, b, u)]]
        if store > 0 { rows.append(["The app store took", Fmt.money(jsRound(store))]) }
        if big > 0 { rows.append(["From big clients", Fmt.money(jsRound(big))]) }
        return WaySum(rev: rev, cogs: run + store + big * 0.2 + servers, rows: rows, u: u)
    }
    private func rivalsTurn(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        var L = b.sft.riv ?? []
        for i in L.indices {
            let drift: Double = L[i].s * 0.7 + Double(g.ri(-6,7)) / 10
            L[i].s = max(-1.5, min(1.8, drift))
            L[i].u = clamp(L[i].u + jsRound(L[i].s * 6) + g.ri(-4,4))
            if g.ch(0.12) {
                L[i].price = max(0, jsRound(Double(L[i].price) * (g.ch(0.5) ? 0.75 : 1.25)))
                if L[i].price == 0 && g.ch(0.5) { L[i].price = jsRound(Double(base(g)) * 0.8) }
                rows.append([L[i].n, L[i].price > 0 ? "now " + Fmt.money(L[i].price) + " a month" : "is free now"])
            }
        }
        b.sft.riv = L
    }
    /// Old, buggy code gets broken into. It's worst for the people who sell protection.
    func breach(_ g: Game, _ b: inout Business, _ rows: inout [[String]], _ sure: Bool = false) {
        let odds: Double = max(0, min(0.3, Double(b.sft.bugs - 25) / 200)) + ((b.sft.legacy ?? 0) > 0 ? 0.03 : 0)
        if !sure && !g.ch(odds) { return }
        if threats(g) { b.sft.broke = true; rows.append(["A break-in", "You have to decide what to say"]); return }
        b.sft.users = clamp(b.sft.users - 9); g.bizBrand(&b, -8)
        g.tell("biz", "Somebody broke into " + b.name + " and walked off with what your users trusted you with.", h: "A break-in", p: 60, tone: "no", rows: [["Users", "-9"], ["Brand", "-8"]], rep: true)
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: WaySum, _ rows: inout [[String]]) -> Double {
        fix(g, &b)
        let was = b.sft.users, F = feats(g).keys
        var u = y.u
        if apps(g) {
            if b.sft.mode == "data" && g.ch(0.16) { b.sft.users = clamp(b.sft.users - 14); u = max(4, u - 14); g.bizBrand(&b, -12); rows.append(["In the news", "What you sell about people"]) }
            if b.sft.mode == "web" && g.ch(0.1) { u = max(4, u - 18); rows.append(["The app store", "Pulled you for going around them"]) }
            if g.ch(0.06 + Double(b.sft.buzz) / 900) { u = min(100, u + 22); b.sft.bugs = clamp(b.sft.bugs + 12); rows.append(["It went viral", "A crowd, and the servers are sweating"]) }
        }
        var p = b.sft; p.users = clamp(jsRound(u))
        if p.build == "#ver" { p.ver = (p.ver ?? 1) + 1; p.old = 0; p.bugs = 16; p.buzz = clamp(p.buzz + 30); p.swap = true; rows.append(["Finished", "Version \(p.ver ?? 1)"]) }
        else if let k = p.build { p.grow(k); rows.append(["Finished", fname(g, k)]); p.bugs = clamp(p.bugs + 3); p.buzz = clamp(p.buzz + 16) }
        p.build = nil; p.old = (p.old ?? 0) + 1; if (p.legacy ?? 0) > 0 { p.legacy = (p.legacy ?? 0) - 1 }
        b.sft = p; rivalsTurn(g, &b, &rows); p = b.sft
        p.bugs = clamp(p.bugs + g.ri(3,9) - gear(b, "serv") * 2 - jsRound(Double(g.bizUp(b) - 50) / 12)); p.bar = r2(p.bar + 0.55 + p.bar * 0.03)
        p.buzz = jsRound(Double(p.buzz) * 0.4); p.ship = 0; p.hot = p.next; p.next = g.pickS(F.filter { $0 != p.hot })
        p.bugs = clamp(p.bugs + max(0, (p.old ?? 0) - 3) * 2 + ((p.legacy ?? 0) > 0 ? 3 : 0))
        b.sft = p; breach(g, &b, &rows)
        if clients(g) {
            var L = b.sft.cli ?? [], gone: [String] = []
            for i in L.indices {
                L[i].mood = clamp(L[i].mood + (L[i].done > 0 ? 18 : -9) + (b.sft.bugs >= 45 ? -16 : 3)); L[i].done = 0; L[i].yrs -= 1
                if L[i].yrs <= 0 {
                    if L[i].mood >= 50 { L[i].yrs = g.ri(2,3); L[i].want = g.pickS(F); rows.append([L[i].n, "Renewed"]) }
                    else { gone.append(L[i].id); g.bizBrand(&b, -4); rows.append([L[i].n, "Didn't renew"]) }
                }
            }
            b.sft.cli = L.filter { !gone.contains($0.id) }; b.sft.offers = []
            let a = client(g, b), z = client(g, b); b.sft.offers = [a, z]
        }
        if threats(g), let t = b.sft.threat {
            let n = fname(g, t.k)
            if covered(b) { b.sft.users = clamp(b.sft.users + 5); g.bizBrand(&b, 3); rows.append(["This year's threat", "You were ready (\(n))"]) }
            else if g.ch(0.6) { b.sft.users = clamp(b.sft.users - 13); g.bizBrand(&b, -9); rows.append(["Your clients got hit", "You had no good " + low(n)]) }
            threat(g, &b)
        }
        if b.sft.bugs >= 58 && g.ch(0.65) { b.sft.crash = true }
        p = b.sft
        let mine = Double(p.charge), worth = fair(g, b), price: Double = mine > worth * 1.3 ? -1 : mine < worth * 0.8 ? 1 : 0
        return Double(p.users - was) / 4 + Double(45 - p.bugs) / 12 + price
    }
    override func manage(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        fix(g, &b)
        if b.sft.swap == true { b.sft.swap = nil }
        if b.run == true {
            for i in (b.sft.cli ?? []).indices where b.sft.cli?[i].done == 0 && Double(b.capital) > g.bizK(b) * 0.3 { _ = buy(g, &b, jsRound(g.bizK(b) * 0.035)); b.sft.cli?[i].done = 1 }
            if threats(g) && !covered(b) && Double(b.capital) > g.bizK(b) * 0.3 { _ = buy(g, &b, jsRound(g.bizK(b) * 0.045)); b.sft.threat?.did = "fix" }
        }
        let p = b.sft; if p.build != nil || p.ship > 0 { return }
        if (p.old ?? 0) >= 7 && b.capital > verCost(g, b) * 2 { _ = buy(g, &b, verCost(g, b)); b.sft.build = "#ver"; return }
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
    override func first(_ g: Game) -> Bool {
        guard var b = g.c.biz else { return false }
        if b.sft.broke == true {
            b.way?.soft?.broke = nil; g.c.biz = b
            var p = Pending(kind: "bizev", id: "swbreach", title: "Somebody got in", cat: "Business", text: "They walked off with what your clients trusted you with. Nobody outside knows yet.",
                            choices: g.opts(["Tell everyone today", "Keep it quiet"]))
            p.ctx = ["id": "swbreach"]; p.tone = "no"; p.rows = [["Tell everyone", "Brand −8, users −5"], ["Keep quiet", "Nothing now. 45% it comes out, far worse"]]
            g.queueP(p); return true
        }
        if b.sft.swap == true {
            b.way?.soft?.swap = nil; g.c.biz = b
            var p = Pending(kind: "bizev", id: "swver", title: "Version \(b.sft.ver ?? 1) is ready", cat: "Business", text: "What happens to the old one?",
                            choices: g.opts(["Move everyone over", "Keep the old one running"]))
            p.ctx = ["id": "swver"]; p.tone = "yes"; p.rows = [["Move everyone", "Some will grumble and leave"], ["Keep both", "More support costs and bugs for 3 years"]]
            g.queueP(p); return true
        }
        guard b.sft.crash == true else { return false }
        g.c.biz?.way?.soft?.crash = nil; return show(g, 0)
    }
    /// The answer to the card about a break-in or a new version.
    func answer(_ g: Game, _ b: inout Business, _ id: String, _ i: Int) -> Bool? {
        if id == "swbreach" {
            if i == 0 { b.sft.users = clamp(b.sft.users - 5); g.bizBrand(&b, -8); g.write("You told everyone about the break-in at \(b.name)."); return false }
            if g.ch(0.45) { b.sft.users = clamp(b.sft.users - 18); g.bizBrand(&b, -20); g.write("The break-in at \(b.name) came out, along with the fact that you knew."); return false }
            g.write("You kept quiet about the break-in at \(b.name). So far, so quiet."); return true
        }
        guard b.sft.riv != nil else { return nil }
        if i == 0 {
            let n = b.sft.bugs > 30 ? 12 : 6; b.sft.users = clamp(b.sft.users - n)
            g.write("You moved everyone to version \(b.sft.ver ?? 1) at \(b.name). Some of them haven't forgiven you."); return false
        }
        b.sft.legacy = 3; g.write("You kept the old version of \(b.name)'s product running beside the new one."); return true
    }
    func versus(_ x: Double, _ a: String, _ b: String, _ c: String) -> String { x >= 1 ? a : x >= -0.6 ? b : c }

    override func rows(_ g: Game, _ b: Business) -> [Block] {
        var b = b; fix(g, &b)
        let p = b.sft, busy = p.build != nil || p.ship >= slots(b), aim = aim(g, b), done = g.yrCount("bizpush") > 0, old = p.old ?? 0
        let bugs = p.bugs >= 60 ? "It's mostly bugs" : p.bugs >= 38 ? "People are writing in" : p.bugs >= 18 ? "A normal amount" : "Suspiciously few"
        let now = p.build.map { "Working on " + ($0 == "#ver" ? "version \((p.ver ?? 1) + 1)" : low(fname(g, $0))) } ?? (p.ship >= slots(b) ? "Done for this year" : "People want " + low(fname(g, p.hot)))
        let code = p.build == "#ver" ? "Being written" : "Version \(p.ver ?? 1) · " + (old > 4 ? "showing its age" : old > 0 ? "\(old) year" + (old > 1 ? "s" : "") + " old" : "brand new")
        let money = apps(g) ? mode(g, b)[0].string + (p.charge > 0 ? " · " + Fmt.money(p.charge) + " a month" : "")
            : (p.charge > 0 ? Fmt.money(p.charge) + " a month" : "Free, with ads") + " · rivals about " + Fmt.money(avg(b))
        var L: [Block] = [.section("What you've built"), row("users", "Users", count(g, b) + " people · " + (aim > p.users + 4 ? "growing" : aim < p.users - 4 ? "shrinking" : "steady"), "people", "followers", bar: p.users),
            row("bugs", "Bugs", bugs, "wrench", "tl26_096", bar: p.bugs), go("feats", "What It Can Do", "\(p.feat.count) things · " + versus(good(g, b), "ahead of the others", "about as good as the others", "behind the others"), "spark", D(g)["art"].string),
            go("build", "Build Something New…", now, "pencil", "laptop_code", off: busy), row("ver", "New Version", code, "spark", D(g)["art"].string, off: p.build != nil),
            .section("Getting big"), row("plan", apps(g) ? "How It Makes Money" : "Price", money, "coin", "payday"), go("rivals", "The Others", (p.riv ?? []).map { $0.n }.joined(separator: ", "), "people", "chart_arrow")]
        if clients(g) {
            let c = p.cli ?? []
            L.append(go("clients", "Big Clients", c.isEmpty ? "Nobody signed" : "\(c.count) signed" + (c.contains { $0.mood < 50 } ? " · somebody is unhappy" : ""), "briefcase", "briefcase"))
        } else if threats(g) {
            L.append(row("threat", "This Year's Threat", fname(g, p.threat?.k ?? p.hot) + " · " + (covered(b) ? "you're covered" : "your clients are open"), "fire", "hack"))
        } else { L.append(row("push", "Get More Users", done ? "Done for this year" : "Make noise", "star", "popularity_meter", off: done)) }
        return L
    }
    func size(_ x: Double) -> String { x >= 0.15 ? "A very big one" : x >= 0.1 ? "Big" : "Middling" }
    override func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        var b = b; fix(g, &b)
        let p = b.sft
        if id == "clients" {
            let mine: [Block] = (p.cli ?? []).map { x -> Block in
                let left: String = "Renews in \(x.yrs)" + (x.yrs > 1 ? " years" : " year")
                let mood: String = x.done > 0 ? "delighted this year" : "wants " + low(fname(g, x.want))
                return row("cli|" + x.id, x.n, left + " · " + mood, "briefcase", "briefcase", bar: x.mood)
            }
            let asking: [Block] = (p.offers ?? []).map { x -> Block in
                let sub: String = size(x.size) + " · wants " + low(fname(g, x.want))
                return row("offer|" + x.id, x.n, sub, "people", "contract")
            }
            var blocks: [Block] = [.card(nil, [.quiet("They pay well and want their own things. When a contract runs out, an unhappy one leaves. Bugs annoy them most.")]), .section("Yours")]
            blocks += mine.isEmpty ? [.card(nil, [.quiet("Nobody.")])] : mine
            blocks.append(.section("Asking about you")); blocks += asking
            return GamePage("Big Clients", blocks)
        }
        if id == "rivals" {
            var blocks: [Block] = [.card(nil, [.quiet("People compare the price with what it can do. A better one can charge more.")]),
                .card("You", [.fact("Price a month", p.charge > 0 ? Fmt.money(p.charge) : "Free"), .fact("What it can do", word(good(g, b))), .fact("Users", count(g, b))])]
            blocks += (p.riv ?? []).map { x in .card(x.n, [.fact("Price a month", x.price > 0 ? Fmt.money(x.price) : "Free"), .fact("What it can do", word(x.s)), .fact("Users", count(g, b, Double(x.u)))]) }
            return GamePage("The Others", blocks)
        }
        if id == "feats" { return GamePage("What It Can Do", [.card(nil, [.quiet("Rivals add something every year. What was new becomes normal, so keep building.")])] + p.feat.map { x in row("feat|" + x.k, fname(g, x.k), BizSoft.how[min(3, x.l)] + (p.hot == x.k ? " · what everybody wants" : ""), "spark", feats(g)[x.k][2].string, bar: x.l * 33) }) }
        guard id == "build" else { return nil }
        return GamePage("Build Something New", [.card(nil, [.fact("What people want now", fname(g, p.hot)), .fact("Next year, maybe", fname(g, p.next))])] + feats(g).pairs.map { k, x in
            let l = p.l(k); return row("make|" + k, x[0].string, (l >= 3 ? "It can't get better" : (l > 0 ? "Make it better" : "New") + " · " + Fmt.money(cost(g, b, l))) + (p.hot == k ? " · wanted" : ""), "spark", x[2].string, off: l >= 3) })
    }
    override func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? {
        fix(g, &b)
        let p = b.sft, K = g.bizK(b), f = feats(g)[a], l = p.l(a), team = gear(b, "team")
        let riv = (p.riv ?? []).map { $0.price > 0 ? Fmt.money($0.price) : "free" }.joined(separator: ", ")
        switch op {
        case "cli" where clients(g):
            guard let x = (p.cli ?? []).first(where: { $0.id == a }) else { return g.bizNo("They've gone.") }
            var rows = [("Contract", "Renews in \(x.yrs)" + (x.yrs > 1 ? " years" : " year")), ("They stay if", "Mood is 50 or more")]
            if x.done == 0 { rows.append(("Building it costs", Fmt.money(jsRound(K * 0.035)))) }
            rows.append(bank(b))
            return g.bizAsk(x.n, "\"We'd love \(low(fname(g, x.want))), but our way,\" they said.", rows, x.done > 0 ? [back] : [("Build it their way", "pl_custom|" + x.id), back], meters: [("Mood", x.mood), ("Your bugs", p.bugs)])
        case "custom" where clients(g):
            guard let i = (p.cli ?? []).firstIndex(where: { $0.id == a }), p.cli![i].done == 0 else { return g.bizNo("Already done.") }
            if let r = buy(g, &b, jsRound(K * 0.035)) { return r }
            b.sft.cli![i].done = 1; b.sft.bugs = clamp(p.bugs + 5)
            return g.bizDone("Built their way", p.cli![i].n + " now has a button nobody else will ever press. Mood goes up at year end. Bugs +5.")
        case "offer" where clients(g):
            guard let x = (p.offers ?? []).first(where: { $0.id == a }) else { return g.bizNo("They've gone.") }
            return g.bizAsk(x.n, "A big client is real money every year, and real work.",
                            [("Size", x.size >= 0.15 ? "Very big" : x.size >= 0.1 ? "Big" : "Middling"), ("Wants", low(fname(g, x.want))), ("Contract", "\(x.yrs) years")],
                            [("Sign them", "pl_sign|" + x.id), no], meters: [("Your bugs", p.bugs)])
        case "sign" where clients(g):
            guard let x = (p.offers ?? []).first(where: { $0.id == a }) else { return g.bizNo("They've gone.") }
            if (p.cli ?? []).count >= 4 { return g.bizNo("Four big clients is all your people can look after.") }
            b.sft.offers = (p.offers ?? []).filter { $0.id != a }; b.sft.cli = (p.cli ?? []) + [x]
            return g.bizDone("Signed", x.n + " is yours for \(x.yrs) years.")
        case "threat" where threats(g):
            let t = p.threat?.k ?? p.hot, f2 = feats(g)[t], fast = jsRound(K * 0.035), proper = jsRound(K * 0.075), safe = covered(b)
            var rows = [("Right now", safe ? "You're covered" : "Your clients are open")]
            if !safe { rows += [("A rushed patch", Fmt.money(fast) + ", bugs +14"), ("Do it properly", Fmt.money(proper) + ", and " + low(f2[0].string) + " gets better"), ("Sit it out", "6 in 10 they get hit")] }
            return g.bizAsk("This year's threat", "Somebody new is breaking in, and only good " + low(f2[0].string) + " stops it.", rows,
                            safe ? [back] : [("Rush a patch", "pl_patch"), ("Do it properly", "pl_proper"), ("Sit it out", "cancel")], art: art(f2[2].string))
        case "patch" where threats(g), "proper" where threats(g):
            if covered(b) { return g.bizNo("You're already covered.") }
            if let r = buy(g, &b, jsRound(K * (op == "patch" ? 0.035 : 0.075))) { return r }
            b.sft.threat?.did = op
            if op == "patch" { b.sft.bugs = clamp(p.bugs + 14) }
            else if let k = p.threat?.k { if let i = b.sft.feat.firstIndex(where: { $0.k == k }) { b.sft.feat[i].l = min(3, b.sft.feat[i].l + 1) } else { b.sft.feat.append(SoftFeat(k: k, l: 1)) } }
            return g.bizDone(op == "patch" ? "Patched" : "Done properly", op == "patch" ? "It's held together with tape, but it holds." : "Your clients won't even know it happened. That's the job.")
        case "users":
            return g.bizAsk("Users", count(g, b) + " people use it. Some of them on purpose.", [("Next year, about", count(g, b, soon(g, b))), ("What it can do", versus(good(g, b), "Ahead of the others", "Like the others", "Behind the others")), ("Price", p.charge > 0 ? Fmt.money(p.charge) + " a month" : "Free, with ads"), ("Buzz", "\(p.buzz)/100")], [back], meters: [("Users", p.users), ("Bugs", p.bugs)])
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
        case "plan" where apps(g):
            let M = modes(g), keys = M.keys
            return g.bizAsk("How it makes money", "Most people won't pay. Somebody has to.", [("Rivals charge", riv)] + keys.map { (M[$0][0].string, M[$0][3].string) },
                            [("Do that", "pl_planDo"), no], range: ("If subscribing, a month", 1, jsRound(Double(base(g) * 4)), p.charge > 0 ? p.charge : base(g)),
                            forms: [FormPick("Money from", keys.map { M[$0][0].string }, val: keys.firstIndex(of: p.mode ?? "ads") ?? 0)])
        case "planDo" where apps(g):
            let M = modes(g), keys = M.keys, m = v.first.flatMap { keys.indices.contains($0) ? keys[$0] : nil } ?? p.mode ?? "ads", sub = m == "sub" || m == "web"
            let price = sub ? max(1, min(base(g) * 4, v.count > 1 ? v[1] : (p.charge > 0 ? p.charge : base(g)))) : 0
            if m == p.mode && price == p.charge { return g.bizNo("Nothing changes.") }
            let up = price > p.charge ? min(16, Int((Double(price - p.charge) / Double(base(g)) * 10).rounded(.up))) : 0
            b.sft.mode = m; b.sft.price = price; if up > 0 { b.sft.users = clamp(p.users - up); g.bizBrand(&b, -2) }
            return g.bizDone(M[m][0].string, M[m][3].string + (up > 0 ? " You called it \"an exciting update\". Users −\(up)." : ""))
        case "plan":
            return g.bizAsk("Price", "What one user pays a month. Zero is free, paid for by ads.", [("Rivals charge", riv), ("Worth about", Fmt.money(jsRound(fair(g, b))) + " for what yours does")],
                            [("Charge that", "pl_planDo"), no], range: ("Price a month", 0, base(g) * 4, p.charge), warn: "Going up in price loses some users at once.")
        case "planDo":
            let n = max(0, min(base(g) * 4, v.first ?? p.charge)), was = p.charge
            if n == was { return g.bizNo("The price stays.") }
            b.sft.price = n
            if n > was {
                let x = min(16, Int((Double(n - was) / Double(base(g)) * 10).rounded(.up))); b.sft.users = clamp(p.users - x); g.bizBrand(&b, -2)
                return g.bizDone(n > 0 ? Fmt.money(n) + " a month" : "Free", "You called it \"an exciting update\". Users −\(x).")
            }
            return g.bizDone(n > 0 ? Fmt.money(n) + " a month" : "Free, with ads", "People are pleased, and looking for the catch.")
        case "ver":
            if p.build != nil { return g.bizNo("Your team is already building something.") }
            let old = p.old ?? 0
            return g.bizAsk("Version \((p.ver ?? 1) + 1)", "Write it again from the start: fewer bugs, a fresh face. Then decide what happens to the old one.",
                            [("Cost", Fmt.money(verCost(g, b))), ("Ready in", "1 year"), ("Yours now", "\(old) year" + (old == 1 ? "" : "s") + " old · bugs \(p.bugs)/100"), bank(b)], [("Write it", "pl_verDo"), no])
        case "verDo":
            if p.build != nil { return g.bizNo("Not now.") }
            if let r = buy(g, &b, verCost(g, b)) { return r }
            b.sft.build = "#ver"; return g.bizDone("Started again", "The team deleted a folder called \"final_really_final\". Version \((p.ver ?? 1) + 1) comes out next year.")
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
        var b = b; fix(g, &b)
        let p = b.sft, worth = fair(g, b), mine = Double(p.charge)
        if p.bugs >= 45 { return "Fix the bugs. One more and it falls over." }
        if (p.old ?? 0) > 5 && p.build == nil { return "The code is old. Write a new version before it falls over." }
        if mine > worth * 1.3 { return "You charge more than it's worth next to the others." }
        if p.build == nil && p.ship == 0 { return "You're building nothing. People want \(low(fname(g, p.hot)))." }
        if good(g, b) < -0.5 { return "The others have passed you. Build faster, or hire a better team." }
        if p.users >= 70 && mine < worth * 0.9 { return "You have the crowd. Now charge them." }
        if p.users < 25 && mine > worth * 0.9 { return "Nobody knows you yet. Be cheap, or free, for a while." }
        return g.yrCount("bizpush") == 0 ? "Make some noise this year." : "Ship slowly, fix quickly, and don't read the comments."
    }
    override func test(_ g: Game, _ b: inout Business, _ k: String) -> String {
        fix(g, &b)
        switch k {
        case "big": b.sft.users = 96; return "Users 96/100."
        case "crash": b.sft.bugs = 88; b.sft.crash = true; alarm(g, &b); return "It's down."
        case "best": for k in feats(g).keys { if let i = b.sft.feat.firstIndex(where: { $0.k == k }) { b.sft.feat[i].l = 3 } else { b.sft.feat.append(SoftFeat(k: k, l: 3)) } }; b.sft.bugs = 2; return "It does it all."
        case "old": b.sft.old = 8; return "The code is 8 years old."
        case "breach": var L: [[String]] = []; breach(g, &b, &L, true); return "Somebody got in."
        case "again": b.sft.build = nil; b.sft.ship = 0; g.c.yr.uses = nil; return "Back to work."
        default: return "That isn't available."
        }
    }
}
