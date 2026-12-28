import Foundation

// Artificial intelligence: train models skill by skill, price the subscriptions, find the computing power, and never stop, because the others don't.
// Mirrors AI and WAY.ai in web/src/work.js. The tables are world.json's AI.

public struct AiModel: Codable, Equatable {
    public var id: String, fam: String, ver: Int, sk: [Int], size = 1, focus = 0, safe = 1
    /// live, training, ready or off.
    public var st = "live", left = 0, born = 0, flop = false
    public var par: String? = nil, bye: Int? = nil, end: Int? = nil, missed: Bool? = nil
    /// Who used it when it was switched off: paying, at work, free.
    public var had: [Double]? = nil
}
public struct AiRival: Codable, Equatable { public var co: String, fam: String, ver: Int, price: Int, k: [Double], sk: [Int], tech = 60, hype = 1.0, lag: Int? = nil }
public struct AiDC: Codable, Equatable { public var k: Int, n: Int, left: Int }
public struct AiDraft: Codable, Equatable { public var pts = [2, 2, 2, 2, 2, 2], size = 1, time = 1, safe = 1, focus = 0; public var parent: String? = nil, fam = "" }
public struct AiRun: Codable, Equatable {
    public var yr = 0, ceil = 60, tech = 60, next = 3, price = 20, freeOn = true, bizOn = false
    public var subs = 0.0, biz = 0.0, free = 0.0, aware = 0.02, trust = 60, chip = 1.0, peak = 0.0
    public var lab = false, rent = 250000, dcs: [AiDC] = [], models: [AiModel] = [], riv: [AiRival] = []
    public var ask: String? = nil, scandal: String? = nil, draft: AiDraft? = nil, adopting = 0, ran: Int? = nil, star: String? = nil
}
extension Business {
    var aiRun: AiRun { get { way?.ai ?? AiRun() } set { way?.ai = newValue } }
}

private struct AiNext { var paid = 0.0, biz = 0.0, free = 0.0, need = 0.0, lost = 0.0, rent = 0.0 }

final class BizAI: BizWay {
    override var way: String { "ai" }
    private func A(_ g: Game) -> JSON { g.T("AI") }
    private func skills(_ g: Game) -> [JSON] { A(g)["skill"].array }
    private func row(_ g: Game, _ k: String, _ i: Int) -> JSON { let L = A(g)[k].array; return L[max(0, min(L.count - 1, i))] }

    static func n(_ x: Double) -> String {
        if x >= 1e9 { return String(format: "%.1f", Double(jsRound(x / 1e8)) / 10) + "B" }
        if x >= 1e6 { return (x >= 1e7 ? String(jsRound(x / 1e6)) : String(format: "%.1f", Double(jsRound(x / 1e5)) / 10)) + "M" }
        return x >= 1e3 ? "\(jsRound(x / 1e3))K" : String(jsRound(x))
    }
    private func n(_ x: Double) -> String { BizAI.n(x) }
    private func k(_ g: Game, _ b: Business) -> Double { Double(g.bizPx(g.bizInd(b.ind).cost)) }
    private func name(_ m: AiModel) -> String { "\(m.fam) \(m.ver)" }
    private func avg(_ sk: [Int]) -> Int { jsRound(Double(sk.reduce(0, +)) / 6) }
    private func seg(_ g: Game, _ sk: [Int], _ w: Int) -> Double { let S = skills(g); var t = 0.0; for (i, x) in sk.enumerated() { t += Double(x) * S[i][w].double }; return t }
    /// Live models, best first.
    func live(_ p: AiRun) -> [AiModel] { p.models.filter { $0.st == "live" }.ranked { Double(avg($0.sk)) } }
    func top(_ p: AiRun) -> AiModel? { live(p).first }
    private func busy(_ p: AiRun) -> AiModel? { p.models.first { $0.st == "training" } }
    /// The newest and best live model gets most people. Every older one keeps a few who won't move.
    private func split(_ p: AiRun, _ m: AiModel) -> Double { let L = live(p); return m.st != "live" ? 0 : m.id == L.first?.id ? 1 - 0.15 * Double(L.count - 1) : 0.15 }
    private func weight(_ g: Game, _ m: AiModel) -> Double { row(g, "size", m.size)[4].double * (m.focus == 1 ? 0.6 : 1) }
    private func sumLive(_ p: AiRun, _ f: (AiModel) -> Double) -> Double { live(p).reduce(0.0) { $0 + split(p, $1) * f($1) } }
    private func fair(_ g: Game) -> Int { g.bizPx(20) }
    private func rivals(_ b: Business) -> [AiRival] { b.aiRun.riv.enumerated().filter { x in !(b.riv.map { x.offset < $0.count && $0[x.offset].own > 50 } ?? false) }.map { $0.element } }
    private func score(_ g: Game, _ p: AiRun, _ sk: [Int], _ w: Int) -> Double {
        let S = skills(g); var t = 0.0
        for (i, x) in sk.enumerated() where p.riv.allSatisfy({ x > $0.sk[i] + 2 }) { t += S[i][w].double * 12 }
        return seg(g, sk, w) + t
    }
    private func ref(_ g: Game, _ p: AiRun, _ w: Int = 2) -> Double { p.riv.reduce(0.0) { $0 + seg(g, $1.sk, w) } / Double(max(1, p.riv.count)) }
    private func aexp(_ x: Double, _ y: Double) -> Double { exp(max(-60, min(40, x)) / y) }
    private func pull(_ g: Game, _ s: Double, _ r: Double, _ price: Int) -> Double { aexp(s - r, 8) * pow(Double(fair(g)) / Double(max(1, price)), 1.7) }
    private func rest(_ g: Game, _ b: Business) -> Double {
        let r = ref(g, b.aiRun); var t = 2.5
        for x in rivals(b) { t += pull(g, seg(g, x.sk, 2), r, x.price) * x.hype }
        return t
    }
    private func market(_ p: AiRun) -> Double { min(1.2e9, 9e7 * pow(1.18, Double(p.yr))) }
    /// The best your live models manage for one kind of customer.
    private func mine(_ g: Game, _ p: AiRun, _ w: Int) -> Double { max(0, live(p).map { score(g, p, $0.sk, w) }.max() ?? 0) }
    private func rivalSubs(_ g: Game, _ b: Business, _ r: AiRival) -> Double {
        let p = b.aiRun, base = ref(g, p)
        var all = rest(g, b)
        if top(p) != nil { all += pull(g, mine(g, p, 2), base, p.price) * p.aware }
        return Double(jsRound(market(p) * pull(g, seg(g, r.sk, 2), base, r.price) * r.hype / all))
    }
    /// How many points behind the best rival you are, with whichever crowd you're closest with.
    func lag(_ g: Game, _ p: AiRun) -> Int {
        jsRound([2, 3].map { w in (p.riv.map { seg(g, $0.sk, w) }.max() ?? 0) - mine(g, p, w) }.min() ?? 0)
    }
    /// How many would sign up at this price, if they'd all heard of you by now.
    private func target(_ g: Game, _ b: Business, _ price: Int? = nil) -> (paid: Double, biz: Double, free: Double) {
        let p = b.aiRun; if top(p) == nil { return (0, 0, 0) }
        var run: Double = max(0.3, g.bizRunWell(b)) * (0.87 + Double(g.bizUp(b)) / 400)
        run *= g.coLift(b) * (1 + Double(b.brand ?? 0) / 300)
        let mk = market(p) * p.aware * run
        let a: Double = pull(g, mine(g, p, 2), ref(g, p), price ?? p.price)
        let cheap: Double = pow(Double(fair(g)) / Double(max(1, price ?? p.price)), 0.7) * (0.4 + Double(p.trust) / 100)
        let bz: Double = aexp(mine(g, p, 3) - ref(g, p, 3), 6.5) * cheap
        let paid: Double = mk * a / (rest(g, b) + a) * (p.freeOn ? 1.12 : 1)
        let work: Double = p.bizOn ? mk * 0.2 * bz / (2.5 + Double(rivals(b).count) + bz) : 0
        return (paid, work, p.freeOn ? paid * 4 : 0)
    }
    private func own(_ g: Game, _ p: AiRun) -> Double { p.dcs.reduce(0.0) { $0 + ($1.left > 0 ? 0 : row(g, "dc", $1.k)[1].double * Double($1.n)) } }
    private func coming(_ g: Game, _ p: AiRun) -> Double { p.dcs.reduce(0.0) { $0 + ($1.left > 0 ? row(g, "dc", $1.k)[1].double * Double($1.n) : 0) } }
    private func demand(_ g: Game, _ p: AiRun, _ paid: Double, _ biz: Double, _ free: Double) -> Double {
        var w = sumLive(p) { weight(g, $0) }; if w == 0 { w = 1 }
        return (paid + free * 0.07 + biz * 1.6) * w * (1 + 0.12 * Double(max(0, live(p).count - 1)))
    }
    private func need(_ g: Game, _ p: AiRun) -> Double { demand(g, p, p.subs, p.biz, p.free) }
    /// Computing you can actually use: your own, less what training and new technology take, plus what you rent.
    private func room(_ g: Game, _ b: Business, _ need: Double) -> (own: Double, rent: Double, all: Double) {
        let p = b.aiRun
        var mineRoom = own(g, p)
        if let t = busy(p) { mineRoom *= 1 - row(g, "size", t.size)[5].double }
        if p.adopting > 0 { mineRoom *= 0.75 }
        let rented = b.way?.boss == true ? max(0, need * 1.04 - mineRoom) : Double(p.rent)
        return (mineRoom, rented, mineRoom + rented)
    }
    /// Next year: people move part of the way to where they'd like to be. They leave faster than they come, and fastest when you're far behind.
    private func next(_ g: Game, _ b: Business, _ luck: Bool) -> AiNext {
        let p = b.aiRun, T = target(g, b), j: Double = luck ? Double(g.ri(92, 108)) / 100 : 1
        let late = max(0, min(0.35, Double(lag(g, p)) / 60))
        func move(_ was: Double, _ to: Double) -> Double { was + (to * j - was) * (to > was ? 0.5 : 0.55 + late) }
        var paid = move(p.subs, T.paid), biz = move(p.biz, T.biz), free = T.free > 0 ? move(p.free, T.free) : 0
        let want = demand(g, p, paid, biz, free), R = room(g, b, want), lost: Double = want > 1 && R.all < want * 0.97 ? 1 - R.all / want : 0
        paid *= 1 - lost * 0.45; biz *= 1 - lost * 0.6; free *= 1 - lost * 0.45
        return AiNext(paid: paid, biz: biz, free: free, need: want, lost: lost, rent: R.rent)
    }
    private func rentPer(_ g: Game, _ b: Business) -> Double { Double(g.bizPx(A(g)["rent"].int)) * b.aiRun.chip }
    private func power(_ g: Game, _ b: Business) -> Double { Double(g.bizPx(A(g)["power"].int)) * b.aiRun.chip }
    /// The research team and its tools cost what they cost, whether or not anybody is still paying you.
    private func upkeep(_ b: Business, _ rev: Double) -> Double { Double(jsRound(b.aiRun.peak * 0.06 + max(0, b.aiRun.peak - rev) * 0.1)) }
    private func labCost(_ g: Game, _ b: Business) -> Int { jsRound(max(k(g, b) * 0.06, Double(b.rev) * 0.05)) }
    /// What the model would cost to train today.
    private func cost(_ g: Game, _ b: Business, _ size: Int, _ time: Int = 1, _ safe: Int = 1) -> Int {
        let S = row(g, "size", size)
        let base = max(k(g, b) * S[2].double * (1 + 0.1 * Double(b.aiRun.yr)), Double(b.rev) * S[3].double)
        return jsRound(base * row(g, "time", time)[3].double * row(g, "safe", safe)[1].double)
    }
    private func best(_ p: AiRun, _ i: Int? = nil) -> Int { p.riv.map { r in i.map { r.sk[$0] } ?? avg(r.sk) }.max() ?? 0 }
    private func adoptCost(_ g: Game, _ b: Business) -> Int { jsRound(max(k(g, b) * 0.25, Double(b.rev) * 0.08)) }
    /// Where each skill should end up: from the old model (or from nothing) part of the way to the newest technology your lab knows.
    private func aim(_ g: Game, _ b: Business, _ o: AiDraft) -> [Double] {
        let p = b.aiRun, par = p.models.first { $0.id == o.parent }
        var q: Double = 0.95 + (g.cineCrew(b, "Researcher") - 55) / 200
        q += Double(g.bizBrain(b) - 24) / 400 + (p.lab ? 0.05 : 0)
        q = max(0.65, min(1.15, q))
        let far = row(g, "size", o.size)[1].double, reach = row(g, "time", o.time)[2].double, tech = Double(p.tech)
        return o.pts.enumerated().map { i, pts in
            let from: Double = par.map { min(tech, Double($0.sk[i]) * 0.95) } ?? tech * 0.4
            let part: Double = (1 - exp(-Double(pts) * far * reach / 3)) * q
            return from + (tech - from) * min(1, part)
        }
    }
    private func uid(_ g: Game) -> String { let id = "p\(g.s.nid)"; g.s.nid += 1; return id }
    private func make(_ g: Game, _ b: inout Business, _ o: AiDraft) -> AiModel {
        var p = b.aiRun
        let par = p.models.first { $0.id == o.parent }, T = row(g, "time", o.time), flop = g.ch(T[4].double)
        let sk = aim(g, b, o).map { x in jsRound(max(5, min(Double(p.tech), x + Double(g.ri(-3, 3)) - (flop ? 14 : 0)))) }
        let fam = par?.fam ?? (o.fam.isEmpty ? fresh(g, A(g)["fam"].strings, p.models.map { $0.fam }) : o.fam)
        let ver = par != nil ? (p.models.filter { $0.fam == fam }.map { $0.ver }.max() ?? 0) + 1 : 1
        let m = AiModel(id: uid(g), fam: fam, ver: ver, sk: sk, size: o.size, focus: o.focus, safe: o.safe, st: "training", left: T[1].int, born: g.c.age, flop: flop, par: par?.id)
        p.models.append(m); b.aiRun = p
        if m.left == 0 { done(g, &b, m.id) }
        return b.aiRun.models.first { $0.id == m.id } ?? m
    }
    /// Training is over. It waits for you to say what happens to it.
    private func done(_ g: Game, _ b: inout Business, _ id: String) {
        var p = b.aiRun; guard let i = p.models.firstIndex(where: { $0.id == id }) else { return }
        let S = row(g, "safe", p.models[i].safe)
        p.models[i].st = "ready"; p.models[i].left = 0; p.models[i].born = g.c.age; p.trust = clamp(p.trust + S[3].int)
        if g.ch(S[2].double * max(0.1, 1.5 - Double(p.models[i].sk[5]) / Double(p.tech))) { p.scandal = id }
        p.ask = id; b.aiRun = p
    }
    private func setSt(_ b: inout Business, _ id: String, _ st: String) { if let i = b.way?.ai?.models.firstIndex(where: { $0.id == id }) { b.way?.ai?.models[i].st = st } }
    /// Releases a model. `keep`: the older ones stay on.
    private func release(_ g: Game, _ b: inout Business, _ id: String, _ keep: Bool = false) {
        let was = top(b.aiRun); setSt(&b, id, "live")
        if !keep { for x in live(b.aiRun) where x.id != id { retire(g, &b, x.id, true) } }
        if keep && live(b.aiRun).count > 3, let old = live(b.aiRun).filter({ $0.id != id }).last { retire(g, &b, old.id, true) }
        var p = b.aiRun; p.ask = nil
        guard let m = p.models.first(where: { $0.id == id }) else { b.aiRun = p; return }
        if was == nil {
            b.aiRun = p; let T = target(g, b)
            p.subs = max(p.subs, T.paid * 0.3); p.biz = max(p.biz, T.biz * 0.3); p.free = max(p.free, T.free * 0.3); b.aiRun = p
        } else if avg(m.sk) > avg(was!.sk) + 4 { p.aware = min(1, p.aware * 1.12 + 0.005); b.aiRun = p; g.bizBrand(&b, 4) }
        else { b.aiRun = p }
    }
    /// Shutting one down. Most people move to something better, some leave, and nobody likes a swap for something worse. Returns the share lost.
    @discardableResult private func retire(_ g: Game, _ b: inout Business, _ id: String, _ quiet: Bool = false) -> Double {
        var p = b.aiRun; guard let i = p.models.firstIndex(where: { $0.id == id }) else { return 0 }
        let m = p.models[i], share = split(p, m)
        if m.st != "live" { p.models[i].st = "off"; b.aiRun = p; return 0 }
        p.models[i].st = "off"; p.models[i].end = g.c.age
        let soft = m.bye.map { $0 < g.c.age } ?? false; p.models[i].bye = nil
        guard let to = top(p) else { p.models[i].had = [p.subs, p.biz, p.free]; p.subs = 0; p.biz = 0; p.free = 0; b.aiRun = p; return 1 }
        let d = avg(to.sk) - avg(m.sk)
        let f: Double = (d >= 0 ? 0.05 : min(0.5, 0.2 - Double(d) / 50)) * (soft ? 0.4 : 1)
        p.subs *= 1 - share * f; p.free *= 1 - share * f; p.biz *= 1 - min(0.8, share * f * (soft ? 1 : 2))
        if d < 0 { p.trust = clamp(p.trust - jsRound(share * 8)) }
        b.aiRun = p
        if d < 0 { g.bizBrand(&b, Double(-jsRound(share * (soft ? 5 : 12)))) }
        return share * f
    }

    // MARK: Starting out
    override func start(_ g: Game, _ b: inout Business, _ kind: Int) {
        // Companies from before models existed keep their users, as one model and enough computing for them.
        let old = b.way?.soft
        super.start(g, &b, kind)
        if let old { carry(g, &b, old) }
    }
    override func has(_ b: Business) -> Bool { b.way?.ai != nil }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) {
        let big = Double(max(1, b.locs)); b.locs = 1
        var p = AiRun(next: g.ri(2, 4), price: fair(g), aware: 0.02 * big * big)
        p.riv = A(g)["riv"].array.map { x in
            let ver = g.ri(2, 4), price = g.bizPx(x[2].int), ks = x[3].array.map { $0.double }
            return AiRival(co: x[0].string, fam: x[1].string, ver: ver, price: price, k: ks, sk: ks.map { jsRound(60 * $0 * 0.9) + g.ri(-3, 3) })
        }
        let id = uid(g), fam = g.pickS(A(g)["fam"].strings)
        p.models = [AiModel(id: id, fam: fam, ver: 1, sk: [30, 32, 28, 33, 24, 30].map { $0 + g.ri(-3, 3) }, born: g.c.age)]
        b.aiRun = p
        _ = g.coList(&b)
        for (i, x) in A(g)["riv"].array.enumerated() where i < (b.riv?.count ?? 0) { b.riv?[i].name = x[0].string }
        let T = target(g, b); b.way?.ai?.subs = T.paid; b.way?.ai?.free = T.free
    }
    private func carry(_ g: Game, _ b: inout Business, _ old: SoftRun) {
        var p = b.aiRun
        let n: Double = pow(Double(old.users) / 100, 1.7) * 5e7 * pow(Double(max(1, b.locs)), 0.9)
        let q = min(10, old.feat.reduce(0) { $0 + $1.l })
        b.locs = 1; p.yr = min(12, b.years); p.tech = 60 + p.yr * 4; p.ceil = p.tech; p.next = p.yr + g.ri(2, 4)
        for i in p.riv.indices { p.riv[i].tech = p.tech; p.riv[i].sk = p.riv[i].k.map { jsRound(Double(p.tech) * $0 * 0.9) } }
        if !p.models.isEmpty { p.models[0].sk = p.models[0].sk.map { _ in jsRound(Double(p.tech) * (0.55 + Double(q) / 40)) } }
        p.subs = n * 0.2; p.free = n * 0.8; p.aware = min(1, 0.05 + n / 3e8)
        b.aiRun = p
    }

    // MARK: The year
    /// A year of technology: a little every year, and now and then a leap that leaves everybody's best model looking old.
    private func tech(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        var p = b.aiRun; p.ceil += 2; p.tech += 2
        if p.yr >= p.next {
            let n = g.ri(10, 16), mineFirst = p.lab && g.ch(0.4)
            p.ceil += n; p.next = p.yr + g.ri(2, 5); if mineFirst { p.tech = p.ceil }
            for i in p.riv.indices { p.riv[i].lag = mineFirst ? 2 : g.ri(0, 1) }
            g.tell("biz", mineFirst ? "Your research lab found the next big thing before anybody else. Every skill can now reach \(n) points higher, and only you know how." : "A breakthrough. Every skill can now reach \(n) points higher. Adopt it, or your models stop at yesterday's best.",
                   h: mineFirst ? "Your lab did it" : "A breakthrough", p: 66, tone: mineFirst ? "yes" : "no", rows: [["New ceiling", String(p.ceil)], ["Your lab's ceiling", String(p.tech)]], rep: true)
        } else if p.lab && g.ch(0.08) { p.ceil += 6; p.tech += 6; rows.append(["Your lab", "A small discovery, +6"]) }
        b.aiRun = p
    }
    override func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        let y = next(g, b, luck), p = b.aiRun
        let rev: Double = (y.paid + y.biz * 2) * Double(p.price) * 12
        let rent: Double = y.rent * rentPer(g, b) * (b.way?.boss == true ? 1.12 : 1), pw: Double = own(g, p) * power(g, b)
        var cogs: Double = rent + pw
        cogs += rev * 0.1 + upkeep(b, rev)
        if p.lab { cogs += Double(labCost(g, b)) }
        let second = y.lost > 0.03 ? ["Turned away", pct(y.lost) + " of the demand"] : ["Computing", Fmt.money(jsRound(rent + pw))]
        return WaySum(rev: rev, cogs: cogs, rows: [["Subscribers", n(y.paid) + (y.biz >= 1 ? " + " + n(y.biz) + " at work" : "")], second], n: [y.paid, y.biz, y.free, y.lost])
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: WaySum, _ rows: inout [[String]]) -> Double {
        var p = b.aiRun
        let x = y.n.count == 4 ? y.n : { let z = next(g, b, false); return [z.paid, z.biz, z.free, z.lost] }()
        let was = p.subs
        p.subs = x[0]; p.biz = x[1]; p.free = x[2]; p.yr += 1; p.adopting = 0; p.peak = max(y.rev, p.peak * 0.97)
        if x[3] > 0.05 { p.trust = clamp(p.trust - jsRound(x[3] * 15)); b.aiRun = p; g.bizBrand(&b, Double(-jsRound(x[3] * 30))); rows.append(["Slow and down", "Not enough computing"]) }
        let t = top(p)
        let lead: Double = t != nil ? (mine(g, p, 2) - ref(g, p)) / 30 : -0.5
        var grow: Double = 1.24 + max(-0.5, min(0.4, lead))
        grow += Double(max(0, b.brand ?? 0)) / 200 + (p.freeOn ? 0.1 : 0)
        p.aware = min(1, p.aware * grow + 0.003)
        b.aiRun = p
        for m in p.models where m.st == "live" && m.bye != nil && m.bye! < g.c.age { retire(g, &b, m.id); rows.append(["Shut down", name(m)]) }
        p = b.aiRun
        for i in p.dcs.indices where p.dcs[i].left > 0 {
            p.dcs[i].left -= 1
            if p.dcs[i].left == 0 { rows.append(["Built", "\(p.dcs[i].n) × " + row(g, "dc", p.dcs[i].k)[0].string.lowercased()]) }
        }
        b.aiRun = p
        for m in p.models where m.st == "training" {
            guard let i = b.aiRun.models.firstIndex(where: { $0.id == m.id }) else { continue }
            b.way?.ai?.models[i].left -= 1
            if b.aiRun.models[i].left <= 0 { done(g, &b, m.id) }
        }
        tech(g, &b, &rows)
        p = b.aiRun
        // Rivals train, reprice, grow and trip over their own cables by themselves.
        let S = skills(g)
        for i in p.riv.indices {
            var r = p.riv[i]
            r.hype += (1 - r.hype) * 0.3
            if (r.lag ?? 0) > 0 { r.lag! -= 1 } else { r.tech = p.ceil }
            r.sk = r.sk.enumerated().map { j, s in
                let pull: Double = (Double(r.tech) * r.k[j] - Double(s)) * 0.75 + Double(g.ri(-2, 3))
                return jsRound(max(Double(s), min(Double(p.ceil), Double(s) + pull)))
            }
            if g.ch(0.45) { r.ver += 1 }
            if g.ch(0.08) { r.hype = 0.6; rows.append([r.co, g.pickS(["had a scandal", "had a week of outages", "lost its best people"])]) }
            else if g.ch(0.07) { let j = g.ri(0, 5); r.sk[j] = min(p.ceil, r.sk[j] + 12); rows.append([r.co, "leapt ahead at " + low(S[j][0].string)]) }
            else if g.ch(0.1) { r.price = max(g.bizPx(4), min(g.bizPx(40), jsRound(Double(r.price) * (g.ch(0.6) ? 0.8 : 1.2)))); rows.append([r.co, "now charges " + Fmt.money(r.price)]) }
            p.riv[i] = r
        }
        p.models = p.models.filter { $0.st != "off" } + p.models.filter { $0.st == "off" }.suffix(8)
        p.chip += (1 - p.chip) * 0.4
        b.aiRun = p
        // Say so while there's still time to do something about it.
        let behind = lag(g, p)
        if behind > 8 {
            let lead = p.tech < p.ceil ? "There's a breakthrough you haven't adopted, and no model of yours can catch up without it. " : ""
            let body = behind > 18 ? "Your models are far behind. Customers are leaving, and the bills aren't. Train something bold, cut the price, sell data centers, specialize, or sell while it's still worth something." : "Your best model is falling behind the others. Train its successor before customers notice for good."
            g.tell("biz", lead + body, h: behind > 18 ? "Serious trouble" : "Falling behind", p: behind > 18 ? 70 : 57, tone: "no", rows: [["Behind the best rival by", "\(behind) points"]], rep: true)
        }
        var word: Double = (p.subs > was ? 3 : -2) + Double(p.trust - 60) / 10
        if Double(p.price) > Double(fair(g)) * 1.6 { word -= 4 }
        return word
    }
    /// Somebody running the place for you keeps up with the technology, keeps the model fresh and rents what's needed.
    override func manage(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        if b.run != true { return }
        let t = top(b.aiRun)
        if let r = b.aiRun.models.first(where: { $0.st == "ready" }) {
            if t == nil || avg(r.sk) > avg(t!.sk) { release(g, &b, r.id); rows.append(["Released", name(r)]) } else { setSt(&b, r.id, "off") }
            b.way?.ai?.ask = nil
        }
        b.way?.boss = true
        let adopt = adoptCost(g, b)
        if b.aiRun.tech < b.aiRun.ceil && Double(adopt) < Double(b.capital) * 0.3 {
            b.capital -= adopt; let was = b.way?.spent ?? 0; b.way?.spent = was + adopt
            let ceil = b.aiRun.ceil; b.way?.ai?.tech = ceil; b.way?.ai?.adopting = 1
        }
        if busy(b.aiRun) == nil && (t == nil || lag(g, b.aiRun) > 3) {
            let size = Double(cost(g, b, 2)) < Double(b.capital) * 0.4 ? 2 : Double(cost(g, b, 1)) < Double(b.capital) * 0.6 ? 1 : 0, price = cost(g, b, size)
            if price <= b.capital {
                b.capital -= price; let was = b.way?.spent ?? 0; b.way?.spent = was + price
                let m = make(g, &b, AiDraft(size: size, parent: t?.id)); rows.append(["Training", name(m)])
            }
        }
    }

    // MARK: Pages
    private func status(_ p: AiRun, _ m: AiModel) -> String {
        m.st == "live" ? n((p.subs + p.free) * split(p, m)) + " users" + (m.bye != nil ? " · shutting down" : "") : m.st == "ready" ? "Finished, not released" : "Training · \(m.left) year\(s(m.left)) left"
    }
    override func rows(_ g: Game, _ b: Business) -> [Block] {
        let p = b.aiRun, behind = lag(g, p), training = busy(p) != nil, off = p.models.filter { $0.st == "off" }.count
        var L: [Block] = [.section("Your models")]
        for m in p.models.filter({ $0.st != "off" }).ranked({ Double($0.born) }) {
            L.append(go("model:" + m.id, name(m), status(p, m), "brain", "brain", bar: m.st == "training" ? nil : max(3, min(100, jsRound(Double(avg(m.sk)) / Double(p.ceil) * 100)))))
        }
        let line = training ? "One is in training" : p.ran == p.yr ? "Next year" : top(p) == nil ? "You have nothing out" : behind > 8 ? "You're \(behind) points behind" : behind > 0 ? "A rival is ahead" : "You're in front"
        L.append(go("train", "Train a New Model", line, "spark", "laptop_code", off: training || p.ran == p.yr))
        let want = need(g, p)
        L += [.section("The business"), row("price", "Subscriptions", Fmt.money(p.price) + " a month · " + n(p.subs) + " pay", "coin", "coins_stack"),
              go("dc", "Computing Power", "Need " + n(want) + " · have " + n(room(g, b, want).all), "home", "laptop_code"),
              go("tech", "Technology", p.tech < p.ceil ? "A breakthrough to adopt" : p.lab ? "Your research lab is looking" : "Up to date", "spark", "brain"),
              go("market", "The Competition", "\(rivals(b).count) rivals", "people", "chart_arrow"), go("old", "Retired Models", "\(off) in the drawer", "doc", "clipboard", off: off == 0)]
        return L
    }
    private func draft(_ g: Game, _ b: Business, _ parent: String?) -> AiDraft {
        let p = b.aiRun, par = p.models.first { $0.id == parent && $0.st != "training" }
        if let d = p.draft, d.parent == par?.id { return d }
        let d = AiDraft(focus: par?.focus ?? 0, parent: par?.id, fam: par?.fam ?? fresh(g, A(g)["fam"].strings, p.models.map { $0.fam }))
        g.c.biz?.way?.ai?.draft = d
        return d
    }
    override func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        let p = b.aiRun, S = skills(g)
        if id == "model" {
            guard let m = p.models.first(where: { $0.id == arg }) else { return nil }
            let t = top(p)
            var head = m.st == "live" ? n((p.subs + p.free) * split(p, m)) + " people use it." : m.st == "ready" ? "Finished, and waiting for you." : m.st == "off" ? "Switched off. Some people still write to it." : "Still training. Nobody knows how good it'll be, including it."
            head += " " + row(g, "size", m.size)[0].string + ", " + String(format: "%.1f", weight(g, m)) + "× computing."
            var lines: [CardLine] = [.quiet(head)]
            if m.st == "training" { lines += [.fact("Ready in", "\(m.left) year\(s(m.left))"), .fact("Uses of your computing", pct(row(g, "size", m.size)[5].double))] }
            else {
                for (i, x) in S.enumerated() { lines.append(.fact(x[0].string, "\(m.sk[i]) · rival \(best(p, i)) · top \(p.ceil)")) }
                lines.append(.quiet("Yours, then the best rival's, then the most anybody can do today."))
            }
            var L: [Block] = [.card(nil, lines)]
            if m.st == "ready" {
                if let t { L += [row("swap|" + m.id, "Replace " + name(t), "Everyone moves to this one", "spark", "brain"), row("both|" + m.id, "Run Both", "Each one needs its own computing", "people", "brain")] }
                else { L.append(row("swap|" + m.id, "Release It", "Put it in front of people", "spark", "brain")) }
            } else if m.st == "live" {
                let training = busy(p) != nil
                L.append(go("train:" + m.id, "Train Its Successor", training ? "One is in training" : p.ran == p.yr ? "Next year" : "Starts from what this one knows", "spark", "laptop_code", off: training || p.ran == p.yr))
                L.append(m.bye == nil ? row("bye|" + m.id, "Announce It'll Shut Down", "Fewer people leave if they're warned", "chat", "clipboard") : row("unbye|" + m.id, "Keep It After All", "Take the announcement back", "chat", "clipboard"))
                L.append(row("stop|" + m.id, "Shut It Down Now", "Frees its computing", "exit", "clipboard"))
            } else if m.st == "off" { L.append(row("back|" + m.id, "Bring It Back", Fmt.money(jsRound(k(g, b) * 0.02)), "spark", "brain")) }
            return GamePage(name(m), L)
        }
        if id == "train" {
            if busy(p) != nil { return nil }
            let d = draft(g, b, arg.isEmpty ? nil : arg), par = p.models.first { $0.id == d.parent }
            let left = A(g)["points"].int - d.pts.reduce(0, +), goal = aim(g, b, d), price = cost(g, b, d.size, d.time, d.safe)
            let title = par.map { x in "\(x.fam) \((p.models.filter { $0.fam == x.fam }.map { $0.ver }.max() ?? 0) + 1)" } ?? d.fam + " 1"
            var lines: [CardLine] = [.fact("Name", title), .fact("Effort left to place", String(left)), .fact("Cost", Fmt.money(price)), .fact("Company capital", Fmt.money(b.capital)),
                                     .quiet("Tap a skill to put more effort into it. Past five it goes back to none.")]
            if p.tech < p.ceil { lines.append(.quiet("You haven't adopted the latest breakthrough (see Technology), so this model stops at \(p.tech), not \(p.ceil).")) }
            var L: [Block] = [.card(nil, lines)]
            for (i, x) in S.enumerated() {
                let dots = d.pts[i] > 0 ? String(repeating: "●", count: d.pts[i]) : "–"
                L.append(row("pt|\(i)", x[0].string + " " + dots, (par.map { "\($0.sk[i]) now · " } ?? "") + "about \(jsRound(goal[i])) · rival \(best(p, i))", "spark", "brain", bar: max(3, min(100, jsRound(goal[i] / Double(p.ceil) * 100)))))
            }
            func set(_ key: String, _ t: String, _ v: String, _ note: String) -> Block { row("set|" + key, t + ": " + v, note, "wrench", "maintenance_wrench") }
            L += [.section("How"), set("size", "Size", row(g, "size", d.size)[0].string, "Bigger gets further and costs more to run"),
                  set("time", "Time", row(g, "time", d.time)[0].string, d.time > 0 ? "Longer gets further" : "Riskier and weaker, out today"),
                  set("safe", "Safety", row(g, "safe", d.safe)[0].string, "Skipping it invites scandals"),
                  set("focus", "Built", d.focus > 0 ? "Cheap to run" : "For quality", d.focus > 0 ? "Needs 40% less computing" : "Needs its full share of computing")]
            if par == nil { L.append(row("rename", "Another Name", d.fam, "doc", "clipboard")) }
            L.append(row("train", "Start Training", Fmt.money(price) + (left > 0 ? " · \(left) effort unused" : ""), "spark", "laptop_code"))
            return GamePage(par != nil ? "A successor" : "A new model", L)
        }
        if id == "dc" {
            let want = need(g, p), R = room(g, b, want), training = busy(p) != nil, boss = b.way?.boss == true, building = coming(g, p)
            var lines: [CardLine] = [.fact("Users need room for", n(want)), .fact("Your data centers", n(R.own) + (training ? " · some is training" : ""))]
            if building > 0 { lines.append(.fact("Being built", n(building))) }
            lines += [.fact("Rented now", n(R.rent)), .fact("Rent, per user a year", Fmt.money(jsRound(rentPer(g, b)))), .fact("Own, power per user a year", Fmt.money(jsRound(power(g, b)))),
                      .quiet("Too little and it goes slow, and people leave. Too much and you pay for it anyway.")]
            var L: [Block] = [.card(nil, lines), row("boss", "Operations Manager", boss ? "Rents what you're short of, for 12% extra" : "Not hired: you set the rent", "id", "job_executive")]
            if !boss { L.append(row("rent", "Rented Computing", n(Double(p.rent)) + " users · " + Fmt.money(jsRound(Double(p.rent) * rentPer(g, b))) + " a year", "coin", "coins_stack")) }
            L.append(.section("Build your own"))
            for (i, x) in A(g)["dc"].array.enumerated() {
                let each = jsRound(x[1].double * Double(g.bizPx(x[2].int)) * p.chip), yrs = x[3].int
                L.append(row("dc|\(i)", x[0].string, "Room for " + n(x[1].double) + " · " + Fmt.money(each) + " · \(yrs) year\(s(yrs))", "home", "laptop_code"))
            }
            if !p.dcs.isEmpty {
                L.append(.section("Yours"))
                for (i, d) in p.dcs.enumerated() {
                    let x = row(g, "dc", d.k)
                    L.append(row("own|\(i)", "\(d.n) × " + x[0].string, d.left > 0 ? "Ready in \(d.left) year\(s(d.left))" : "Power " + Fmt.money(jsRound(x[1].double * Double(d.n) * power(g, b))) + " a year", "wrench", "maintenance_wrench"))
                }
            }
            return GamePage("Computing Power", L)
        }
        if id == "tech" {
            var L: [Block] = [.card(nil, [.fact("Today's ceiling", String(p.ceil)), .fact("Your lab's ceiling", String(p.tech)), .fact("Best rival, average", String(best(p))), .fact("Your best, average", String(top(p).map { avg($0.sk) } ?? 0)),
                                          .quiet("No skill can go past your lab's ceiling. Breakthroughs raise it every few years.")])]
            if p.tech < p.ceil { L.append(row("adopt", "Adopt the Breakthrough", Fmt.money(adoptCost(g, b)) + " · ties up computing", "spark", "brain")) }
            L.append(row("lab", "Research Lab: " + (p.lab ? "open" : "closed"), Fmt.money(labCost(g, b)) + " a year · you might get there first", "brain", "laptop_code"))
            return GamePage("Technology", L)
        }
        if id == "market" {
            var L: [Block] = [.card(nil, [.quiet("People weigh the price against the skills they care about.")])]
            func card(_ co: String, _ model: String, _ price: Int, _ sk: [Int]?, _ subs: String) {
                var bestAt = "Nothing yet"
                if let sk, let x = sk.enumerated().max(by: { ($0.element, -$0.offset) < ($1.element, -$1.offset) }) { bestAt = S[x.offset][0].string + " \(x.element)" }
                L.append(.card(co, [.fact("Model", model), .fact("Price a month", Fmt.money(price)), .fact("Average skill", String(avg(sk ?? [0, 0, 0, 0, 0, 0]))), .fact("Best at", bestAt), .fact("Subscribers", subs)]))
            }
            card("You", top(p).map { name($0) } ?? "Nothing out", p.price, top(p)?.sk, n(p.subs))
            let active = rivals(b)
            for r in p.riv { card(r.co, "\(r.fam) \(r.ver)", r.price, r.sk, active.contains(r) ? n(rivalSubs(g, b, r)) : "Yours now") }
            return GamePage("The Competition", L)
        }
        if id == "old" {
            let L = p.models.filter { $0.st == "off" }.reversed().map { m in
                go("model:" + m.id, name(m), "Average \(avg(m.sk))" + (m.end.map { $0 >= 18 ? " · shut down at \($0)" : " · shut down before your time" } ?? " · never released"), "doc", "clipboard")
            }
            return GamePage("Retired Models", L.isEmpty ? [.card(nil, [.quiet("Nothing here yet. Models you shut down are kept here, and can be brought back.")])] : L)
        }
        return nil
    }

    // MARK: Buttons
    override func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? {
        var p = b.aiRun
        let m = p.models.first { $0.id == a }, quiet = Result(m: "", ok: false)
        switch op {
        case "pt":
            guard var d = p.draft else { return quiet }
            let i = max(0, min(5, Int(a) ?? 0)), left = A(g)["points"].int - d.pts.reduce(0, +)
            d.pts[i] = d.pts[i] < A(g)["most"].int && left > 0 ? d.pts[i] + 1 : 0; b.way?.ai?.draft = d; return quiet
        case "set":
            guard var d = p.draft else { return quiet }
            switch a { case "size": d.size = (d.size + 1) % 4; case "time": d.time = (d.time + 1) % 3; case "safe": d.safe = (d.safe + 1) % 3; case "focus": d.focus = (d.focus + 1) % 2; default: return quiet }
            b.way?.ai?.draft = d; return quiet
        case "rename":
            guard let d = p.draft else { return quiet }
            b.way?.ai?.draft?.fam = fresh(g, A(g)["fam"].strings, [d.fam] + p.models.map { $0.fam }); return quiet
        case "train":
            if busy(p) != nil { return g.bizNo("One model in training at a time.") }
            if p.ran == p.yr { return g.bizNo("Your team has only just finished a run. They can start the next one next year.") }
            guard let o = p.draft else { return g.bizNo("Choose what to train first.") }
            if !o.pts.contains(where: { $0 > 0 }) { return g.bizNo("Put some effort into at least one skill.") }
            let price = cost(g, b, o.size, o.time, o.safe)
            if let r = buy(g, &b, price) { return r }
            let x = make(g, &b, o); b.way?.ai?.ran = p.yr; b.way?.ai?.draft = nil
            return g.bizDone(x.st == "ready" ? name(x) + " is ready" : "Training started", x.st == "ready" ? "Rushed and finished. Open it to decide what happens to it." : name(x) + " is learning. It cost " + Fmt.money(price) + ", and your data centers will hum about it.")
        case "swap", "both":
            guard let m, m.st == "ready" else { return g.bizNo("It isn't waiting any more.") }
            release(g, &b, m.id, op == "both")
            return g.bizDone(name(m) + " is out", (m.flop ? "People have noticed it isn't very good." : "People are asking it things already.") + (op == "both" ? " Both models are running, and both need computing." : ""))
        case "back":
            guard var x = m, x.st == "off" else { return g.bizNo("It's already on.") }
            if live(p).count >= 3 { return g.bizNo("Three models at once is all your team can keep up.") }
            if let r = buy(g, &b, jsRound(k(g, b) * 0.02)) { return r }
            let only = top(p) == nil
            x.st = "live"; x.end = nil
            if x.missed != true { x.missed = true; p.trust = clamp(p.trust + 3) }
            if let i = p.models.firstIndex(where: { $0.id == a }) { p.models[i] = x }
            b.aiRun = p
            if only {
                let T = target(g, b), h = x.had
                func most(_ t: Double, _ i: Int) -> Double { min(t * 0.4, h.map { $0[i] * 0.6 } ?? .infinity) }
                p.subs = most(T.paid, 0); p.free = most(T.free, 2); p.biz = most(T.biz, 1); b.aiRun = p
            }
            return g.bizDone("It's back", name(x) + " is running again. It says it missed you, which is worrying.")
        case "bye", "unbye":
            guard let i = p.models.firstIndex(where: { $0.id == a }), op == "unbye" || p.models[i].st == "live" else { return g.bizNo("It isn't running.") }
            p.models[i].bye = op == "bye" ? g.c.age : nil; b.aiRun = p
            return op == "bye" ? g.bizDone("Announced", name(p.models[i]) + " shuts down when this year is out. People have time to get used to it.")
                : g.bizDone("It stays", "You took the announcement down and hoped nobody had made a song about it.")
        case "stop":
            guard let m, m.st == "live" else { return g.bizNo("It isn't running.") }
            let other = live(p).first { $0.id != m.id }
            let line = other == nil ? "It's the only one you have out. Every user leaves." : avg(other!.sk) < avg(m.sk) ? "What's left is worse. People will be angry, and some will go." : "Most people will move to \(name(other!)). Some won't."
            var rows = [("Using it", n((p.subs + p.free) * split(p, m)))]
            if let other { rows.append(("Average skill", "\(avg(m.sk)) → \(avg(other.sk))")) }
            return g.bizAsk("Shut down " + name(m) + "?", line, rows, [("Shut it down", "pl_stopDo|" + m.id), ("Keep it", "cancel")])
        case "stopDo":
            guard let m, m.st == "live" else { return g.bizNo("It isn't running.") }
            let f = retire(g, &b, m.id)
            return g.bizDone("Switched off", name(m) + " is gone. " + (f >= 1 ? "So is everybody who paid for it." : pct(f) + " of your users left with it."))
        case "adopt":
            if p.tech >= p.ceil { return g.bizNo("You're already up to date.") }
            if let r = buy(g, &b, adoptCost(g, b)) { return r }
            b.way?.ai?.tech = p.ceil; b.way?.ai?.adopting = 1; b.way?.ai?.draft = nil
            return g.bizDone("Up to date", "Your researchers have learned the new trick. Your next model can reach \(p.ceil) in every skill.")
        case "lab":
            b.way?.ai?.lab = !p.lab
            return g.bizDone(p.lab ? "The lab is closed" : "The lab is open", p.lab ? "The researchers took the chairs." : "A quiet room, expensive chairs, and a whiteboard nobody is allowed to wipe.")
        case "price":
            let low = p.riv.map { $0.price }.min() ?? 0, high = p.riv.map { $0.price }.max() ?? 0
            var each = sumLive(p) { weight(g, $0) }; if each == 0 { each = 1 }
            return g.bizAsk("Subscriptions", "What people pay every month.", [("Rivals charge", Fmt.money(low) + " to " + Fmt.money(high)), ("Computing per user a year", Fmt.money(jsRound(each * rentPer(g, b) * (p.freeOn ? 1.3 : 1))) + " rented")],
                            [("Set the price", "pl_priceDo"), ("Free plan: " + (p.freeOn ? "on" : "off"), "pl_free"), ("Business plan: " + (p.bizOn ? "on" : "off"), "pl_work"), ("Back", "cancel")],
                            range: ("Price a month", max(1, g.bizPx(3)), g.bizPx(80), p.price))
        case "priceDo":
            let was = p.price, x = max(1, min(g.bizPx(80), v.first ?? was)); if x == was { return g.bizNo("The price stays.") }
            p.price = x; if x > was { let f = min(0.25, (Double(x) / Double(was) - 1) * 0.2); p.subs *= 1 - f; p.biz *= 1 - f / 2 }
            b.aiRun = p
            return g.bizDone("New price", Fmt.money(x) + " a month. " + (x > was ? "Some people cancelled on the spot." : "Expect more sign-ups this year."))
        case "free":
            p.freeOn.toggle(); if !p.freeOn { p.free = 0 }; b.aiRun = p
            return g.bizDone("Free plan " + (p.freeOn ? "on" : "off"), p.freeOn ? "More people will hear of you, and pay later. The free ones use computing too." : "The free users are gone. So is the bill for them.")
        case "work":
            p.bizOn.toggle(); if !p.bizOn { p.biz = 0 }; b.aiRun = p
            return g.bizDone("Business plan " + (p.bizOn ? "on" : "off"), p.bizOn ? "Companies pay double and use more. They care about reasoning, coding and safety, and hate sudden changes." : "You stopped selling to companies.")
        case "rent":
            let want = need(g, p)
            var r = g.bizAsk("Rented computing", "Rent room for more users. Paid every year, gone when you stop.", [("Per user a year", Fmt.money(jsRound(rentPer(g, b)))), ("You need", n(want))],
                             [("Set it", "pl_rentDo"), ("Back", "cancel")], range: ("Users to rent room for", 0, max(1_000_000, jsRound(want * 3), p.rent), p.rent))
            let per = rentPer(g, b)
            r.ask?.rangeStep = 1000; r.ask?.rangeLines = { x in [("A year", Fmt.money(jsRound(Double(x) * per)), false)] }
            return r
        case "rentDo":
            let x = max(0, v.first ?? 0); b.way?.ai?.rent = x
            return g.bizDone("Rented", "Room for " + n(Double(x)) + " users, " + Fmt.money(jsRound(Double(x) * rentPer(g, b))) + " a year.")
        case "dc":
            guard let i = Int(a), i >= 0, i < A(g)["dc"].array.count else { return g.bizNo("That isn't available.") }
            let x = row(g, "dc", i), each = jsRound(x[1].double * Double(g.bizPx(x[2].int)) * p.chip), yrs = x[3].int
            var rows = [("Each one", Fmt.money(each)), ("Room for", n(x[1].double) + " users"), ("Power each, a year", Fmt.money(jsRound(x[1].double * power(g, b)))), ("Ready in", "\(yrs) year\(s(yrs))"), bank(b)]
            if b.capital < each { rows.append(("Short of money", "The bank covers the rest")) }
            var r = g.bizAsk(x[0].string, "Cheaper to run than renting, once it's built. It costs power every year, full or empty.", rows, [("Build", "pl_dcDo|" + a), ("Never mind", "cancel")],
                             range: ("How many", 1, max(5, min(50, b.capital / max(1, each))), 1))
            r.ask?.rangeEach = each
            return r
        case "dcDo":
            guard let i = Int(a), i >= 0, i < A(g)["dc"].array.count else { return g.bizNo("That isn't available.") }
            let x = row(g, "dc", i), count = max(1, min(1000, v.first ?? 1)), price = jsRound(x[1].double * Double(g.bizPx(x[2].int)) * p.chip) * count, yrs = x[3].int
            b.capital -= price
            if let j = p.dcs.firstIndex(where: { $0.k == i && $0.left == yrs }) { p.dcs[j].n += count } else { p.dcs.append(AiDC(k: i, n: count, left: yrs)) }
            b.aiRun = p
            return g.bizDone("Ground broken", "\(count) × " + x[0].string.lowercased() + " for " + Fmt.money(price) + "." + (b.capital < 0 ? " The bank charges 12% a year on what you owe." : ""))
        case "own", "ownDo":
            guard let i = Int(a), i >= 0, i < p.dcs.count else { return g.bizNo("You don't have that one.") }
            let d = p.dcs[i], x = row(g, "dc", d.k), sell = jsRound(x[1].double * Double(g.bizPx(x[2].int)) * Double(d.n) * 0.45)
            if op == "own" { return g.bizAsk("\(d.n) × " + x[0].string, "Sell it and you stop paying for its power.", [("Room for", n(x[1].double * Double(d.n)) + " users"), ("A buyer would pay", Fmt.money(sell))], [("Sell", "pl_ownDo|" + a), ("Keep it", "cancel")]) }
            p.dcs.remove(at: i); b.capital += sell; b.aiRun = p
            return g.bizDone("Sold", "It's somebody else's humming now. You got " + Fmt.money(sell) + ".")
        default: return nil
        }
    }

    // MARK: Prompts and the rest
    /// The three skills that changed the most, for the card that asks what to do with a new model.
    private func versus(_ g: Game, _ b: Business, _ m: AiModel, _ o: AiModel?) -> [[String]] {
        var L = [["New: " + name(m), "Average \(avg(m.sk))" + (m.flop ? " · it flopped" : "")]]
        if let o { L.append(["Now: " + name(o), "Average \(avg(o.sk))"]) }
        let S = skills(g)
        let moved = m.sk.indices.map { j in (i: j, x: m.sk[j], d: o.map { abs(m.sk[j] - $0.sk[j]) } ?? m.sk[j]) }.ranked { Double($0.d) }.prefix(3)
        for x in moved { L.append([S[x.i][0].string, (o.map { "\($0.sk[x.i]) → " } ?? "") + "\(x.x) · best rival \(best(b.aiRun, x.i))"]) }
        return L
    }
    override func first(_ g: Game) -> Bool {
        guard var b = g.c.biz, has(b) else { return false }
        if let id = b.aiRun.scandal {
            b.way?.ai?.scandal = nil; g.c.biz = b
            if let m = b.aiRun.models.first(where: { $0.id == id }), m.st != "off", let x = g.bizPromptOf("way_!ai_0") {
                g.c.biz?.way?.ai?.star = name(m); g.bizPrompt(x); g.c.biz?.way?.ai?.star = nil; return true
            }
        }
        if let id = b.aiRun.ask {
            let t = top(b.aiRun); b.way?.ai?.ask = nil; g.c.biz = b
            if let m = b.aiRun.models.first(where: { $0.id == id }), m.st == "ready" {
                var p = Pending(kind: "bizev", id: "aiswap", title: name(m) + " is ready", cat: "Business", text: (m.flop ? "Training went badly. " : "Training is done. ") + "What happens to it?",
                                choices: g.opts(t != nil ? ["Replace the old one", "Run both", "Keep it back"] : ["Release it", "Keep it back"]))
                p.ctx = ["id": "aiswap", "m": id]; p.tone = m.flop ? "no" : "yes"; p.rows = versus(g, b, m, t)
                g.queueP(p); return true
            }
        }
        return false
    }
    /// The answer to the card about a finished model.
    func swap(_ g: Game, _ b: inout Business, _ id: String, _ i: Int) -> Bool? {
        guard let m = b.aiRun.models.first(where: { $0.id == id }), m.st == "ready" else { return nil }
        let had = top(b.aiRun) != nil, keep = had ? 2 : 1
        if i >= keep { setSt(&b, id, "off"); g.write("You kept \(name(m)) back at \(b.name)."); return nil }
        release(g, &b, id, had && i == 1)
        g.write(had && i == 1 ? "\(b.name) launched \(name(m)) alongside the old one." : "\(b.name) launched \(name(m)).")
        return !m.flop
    }
    override func moreWords(_ g: Game, _ b: Business) -> [String: String] { ["model": b.aiRun.star ?? top(b.aiRun).map { name($0) } ?? "your model"] }
    override func also(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) {
        var p = b.aiRun
        if e["viral"].bool || e["viral"].int > 0 { p.aware = min(1, p.aware * 1.6 + 0.02) }
        if e["short"].bool || e["short"].int > 0 { p.chip = 1.45 }
        if e["cheap"].bool || e["cheap"].int > 0 { p.chip = 0.75 }
        if e["flee"].bool || e["flee"].int > 0 { p.subs *= 0.88; p.biz *= 0.82; p.free *= 0.9 }
        if e["dumber"].bool || e["dumber"].int > 0, let t = top(p), let i = p.models.firstIndex(where: { $0.id == t.id }) { p.models[i].sk = p.models[i].sk.map { max(5, min(p.tech, $0 - 4)) } }
        if e["halt"].bool || e["halt"].int > 0, let i = p.models.firstIndex(where: { $0.st == "training" }) { p.models[i].left += 1 }
        b.aiRun = p
    }
    override func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [("Public trust", b.way?.ai?.trust)] }
    override func nudge(_ b: inout Business, _ n: Int) { if let t = b.way?.ai?.trust { b.way?.ai?.trust = clamp(t + n) } }
    override func assets(_ g: Game, _ b: Business) -> Int {
        jsRound(b.aiRun.dcs.reduce(0.0) { $0 + row(g, "dc", $1.k)[1].double * Double(g.bizPx(row(g, "dc", $1.k)[2].int)) * Double($1.n) * 0.45 })
    }
    override func tip(_ g: Game, _ b: Business) -> String {
        let p = b.aiRun, want = need(g, p), behind = lag(g, p)
        if top(p) == nil { return "You have nothing out. Release a model." }
        if room(g, b, want).all < want * 0.95 { return "People are waiting in line. Rent or build more computing." }
        if p.tech < p.ceil { return "There's been a breakthrough. Adopt it before you train again." }
        if behind > 6 && busy(p) == nil { return "Your model is falling behind. Train its successor." }
        if own(g, p) < want * 0.4 && want > 1e6 { return "You rent most of your computing. Owning it is far cheaper." }
        return Double(p.price) > Double(fair(g)) * 1.4 ? "You charge more than the others. The model had better be worth it." : "Keep the next model coming."
    }
    override func test(_ g: Game, _ b: inout Business, _ key: String) -> String {
        switch key {
        case "ready": let m = make(g, &b, AiDraft(size: 2, time: 0, safe: 2, parent: top(b.aiRun)?.id)); return "\(name(m)) is ready, average skill \(avg(m.sk))."
        case "big": let freeOn = b.aiRun.freeOn; b.way?.ai?.subs = 1e7; b.way?.ai?.free = freeOn ? 4e7 : 0; b.way?.ai?.aware = 1; return "10M pay every month."
        case "dc": b.way?.ai?.dcs.append(AiDC(k: 2, n: 1, left: 0)); return "Room for 15M users."
        case "leap": let yr = b.aiRun.yr; b.way?.ai?.next = yr + 1; return "Next year raises the ceiling."
        case "behind":
            var p = b.aiRun; p.ceil += 20; for i in p.riv.indices { p.riv[i].tech = p.ceil; p.riv[i].sk = p.riv[i].sk.map { $0 + 20 } }; b.aiRun = p
            return "Every rival is 20 points better."
        case "scandal": let id = top(b.aiRun)?.id; b.way?.ai?.scandal = id; return "Next year your model says something terrible."
        default: return "That isn't available."
        }
    }
    override func crew(_ g: Game, _ b: Business) -> Double { pow(1 + b.aiRun.peak / k(g, b) / 1.5, 0.7) + own(g, b.aiRun) / 2e7 }
    override func size(_ g: Game, _ b: Business) -> Double { pow(1 + b.aiRun.peak / k(g, b) / 2, 0.8) }
    override func sale(_ g: Game, _ L: BizListing) -> (String, String)? { ("Subscribers", "About " + n(12e4 * Double(L.locs) * Double(L.locs))) }
}
