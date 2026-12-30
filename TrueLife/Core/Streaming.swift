import Foundation

// Streaming service: a year is the sum of 52 small weeks in every country you're in, against rivals who fight back.
// The rules come from the owner's own streaming game (Streamer-Sim). Mirrors STREAM and the st... functions in web/src/work.js.

/// A big title. `left` is years on the license (nil for your own), `ex` only on your service, `was` its popularity when signed, `keep` false means never auto-renew.
/// Your own: `cast` who is in it (3 you acting, 4 you directing), `cut` the star's share, `wk` weekly episodes, `sn` seasons, `out` rented to a rival this year.
public struct StTitle: Codable, Equatable {
    public var id: String, t: String, g: String, q: Int, pop: Int, age = 0
    public var film: Bool? = nil, star: Bool? = nil, own: Bool? = nil, mine: Bool? = nil, ex: Bool? = nil, wk: Bool? = nil, out: Bool? = nil, keep: Bool? = nil
    public var left: Int? = nil, was: Int? = nil, spent: Int? = nil, earn: Int? = nil, cast: Int? = nil, sn: Int? = nil, won: Int? = nil
    public var cut: Double? = nil
}
public struct StProd: Codable, Equatable { public var g: String, film: Bool, bud: Int, star: Int, t = "", sn = 1, cost = 0, wk = false, of: String? = nil, q: Int? = nil }
/// A country you're in: subscribers per plan, how known you are, the week it opened this year, and its own price.
public struct StLand: Codable, Equatable { public var n: String, s: [Double], a: Double, w: Int? = nil, pm: Double? = nil, rev: Int? = nil }
public struct StRival: Codable, Equatable { public var id: String, st: Double, lv = 1.0, s: [String: Double] = [:] }
public struct StSport: Codable, Equatable { public var t: String, reg: String, ask: Int, won: Bool? = nil }
public struct StCost: Codable, Equatable { public var k: String, n: Int }
public struct StLast: Codable, Equatable { public var subs: Double, was: Double, join: Double, left: Double, swap: Double, sales: Int, ads: Int, cost: [StCost] }
public struct StreamRun: Codable, Equatable {
    public var kind: String, home: String, mk: [StLand] = [], titles: [StTitle] = [], offers: [StTitle] = [], used: [String] = [], prod: [StProd] = [], riv: [StRival] = []
    public var lib = 1, shelf = 1, price = 2, ad = 2, mkt = 2, dub = 0, host = 1, dc = 0, share = 0, quit = 0, mgr = 0, renew = 1, spent = 0, top = 0, studio = 0
    public var app: [String] = [], hist: [Int] = [], last: StLast? = nil, promo: String? = nil, sport: StSport? = nil, loyal: Bool? = nil, help: Bool? = nil
    /// `vault` is the shelf of rivals you bought, `first` the age you became number one, `boom` a crash the dev console ordered.
    public var vault: Double? = nil, dcNew: Int? = nil, first: Int? = nil, boom: Bool? = nil
}
/// The tables, read once: a year looks them up thousands of times.
struct StPlace { var n: String, hh: Double, tol: Double, ad: Double, lang: String, reg: String, cost: Double, love: [String], need: Double }
final class StTables {
    let all: [String], land: [String: StPlace], j: JSON
    init(_ j: JSON) {
        self.j = j; all = j["land"].keys
        land = Dictionary(uniqueKeysWithValues: j["land"].pairs.map { n, x in (n, StPlace(n: n, hh: x["hh"].double, tol: x["tol"].double, ad: x["ad"].double, lang: x["lang"].string, reg: x["reg"].string, cost: x["cost"].double, love: x["love"].strings, need: x["need"].double)) })
    }
}
struct StYear { var mk: [StLand], riv: [StRival], sales = 0.0, rev = 0.0, ads = 0.0, join = 0.0, left = 0.0, swap = 0.0, bill = 0.0, ops = 0.0, earn: [String: Double] = [:], cost: [(String, Double)] = [], costs = 0 }
struct StLeave { var shows: Double, price: Double, service: Double, rivals: Double, you: Double; var all: Double { shows * price * service * rivals * you } }

extension Game {
    var stJ: JSON { stT.j }
    func stL(_ n: String) -> StPlace { stT.land[n]! }
    func stRunOf(_ b: Business) -> StreamRun { b.stream ?? StreamRun(kind: "all", home: "United States") }
    func stU(_ b: Business) -> Double { T("COUNTRY_INFO")[b.at ?? c.country]["col"].double }
    func stM(_ b: Business, _ n: Double) -> Int { jsRound(n * 1e6 * stU(b)) }
    func stN(_ n: Double) -> String { n >= 1e9 ? String(format: "%.1fB", n / 1e9) : n >= 9.95e6 ? "\(jsRound(n / 1e6))M" : n >= 1e6 ? String(format: "%.1fM", n / 1e6) : n >= 1e4 ? "\(jsRound(n / 1000))K" : Fmt.grp(jsRound(n)) }
    func stPc(_ x: Double) -> String { String(format: "%.1f%%", x * 100) }
    func stIn(_ k: StLand) -> Double { k.s[0] + k.s[1] + k.s[2] }
    func stMk(_ b: Business, _ n: String) -> StLand? { b.stream?.mk.first { $0.n == n } }
    func stSubs(_ b: Business) -> Double { (b.stream?.mk ?? []).reduce(0.0) { $0 + stIn($1) } }
    func stLimit(_ lo: Double, _ x: Double, _ hi: Double) -> Double { max(lo, min(hi, x)) }
    /// A country's fair price. At home it follows what your own country costs, so a cheap country isn't hopeless to start in.
    func stTol(_ b: Business, _ n: String) -> Double { n == b.stream?.home ? max(9, stL(n).tol) : stL(n).tol }
    func stRoom(_ b: Business, _ n: String) -> Double { stL(n).hh * 1e6 * stLimit(1, 1.2 + 0.2 * stTol(b, n), 4.5) }
    func stRivalSubs(_ r: StRival) -> Double { r.s.values.reduce(0, +) }
    func stRivalD(_ r: StRival) -> JSON { stJ["rival"][r.id] }
    func stWorld(_ b: Business) -> Double { stSubs(b) + stRunOf(b).riv.reduce(0.0) { $0 + stRivalSubs($1) } }
    func stRank(_ b: Business) -> Int { let n = stSubs(b); return 1 + stRunOf(b).riv.filter { stRivalSubs($0) > n }.count }
    /// Rights holders charge by the size of your audience, and a very large library gets harder to fill.
    /// Rights and advertising are priced for the countries you're in: a service that only shows in Norway doesn't pay American prices. 1 = the United States.
    func stHome(_ b: Business) -> Double { let all = (b.stream?.mk ?? []).reduce(0.0) { $0 + stL($1.n).hh * stL($1.n).tol }; return stLimit(0.2, pow(all / 1725, 0.35), 1) }
    func stAud(_ b: Business) -> Double { let n = stSubs(b); return stHome(b) * (n < 5e7 ? 1 + n / 5e5 : 101 * (n / 5e7).squareRoot()) }
    func stDeal(_ b: Business) -> Double { 1 - cineCrew(b, "Curator") / 1000 - Double(c.st.charm - 50) / 600 }
    func stSize(_ k: Int) -> Double { stJ["size"][k][1].double }
    func stShelfName(_ b: Business) -> String { let p = stRunOf(b); return "\(Fmt.grp(Int(stSize(p.lib)))) \(stJ["shelf"][p.shelf][0].string.lowercased())" }
    func stLibCost(_ b: Business, _ n: Int? = nil) -> Int {
        let p = stRunOf(b), s = stJ["shelf"][p.shelf], q = s[1].double, N = stSize(n ?? p.lib), big = N > 300 ? 1 + pow((N - 300) / 1000, 1.6) : 1
        let each: Double = Double(stM(b, 0.2)) * N * (0.3 + q * q * 2.2e-4) * (0.5 + s[2].double / 100)
        return jsRound(each * stAud(b) * big * stDeal(b))
    }
    func stFee(_ b: Business, _ t: StTitle, _ yrs: Int = 1, ex: Bool = false, own: Bool? = nil) -> Int {
        let q = Double(t.q), base: Double = Double(stM(b, (t.film == true ? 0.16 : 0.48) * 3)) * (0.3 + q * q * 2.2e-4) * (0.5 + Double(t.pop) / 100)
        let deal: Double = pow(Double(yrs), 0.8) * (1 - min(Double(t.age) / 10, 0.6)) * (ex ? 1.4 : 1) * (t.star == true ? 1.6 : 1) * (own ?? (t.own == true) ? 0.6 : 1)
        return max(1, jsRound(base * deal * stAud(b) * stDeal(b) / 1000) * 1000)
    }
    func stRenew(_ b: Business, _ t: StTitle) -> Int { jsRound(Double(stFee(b, t, 1, ex: t.ex == true, own: false)) * (t.own == true ? 0.6 : 0.8) * (1 + Double(max(0, t.pop - (t.was ?? t.pop))) / 50)) }
    func stLang(_ b: Business, _ from: String, _ to: String) -> Double { from == to ? 1 : b.stream?.dub == 2 ? 0.95 : b.stream?.dub == 1 ? 0.8 : from == "English" ? 0.7 : 0.45 }
    func stFavs(_ b: Business) -> [String] { stJ["kind"][b.stream?.kind ?? "all"][1].strings }
    func stFresh(_ t: StTitle) -> Double { let w = t.wk == true, x = Double(t.age) + (w ? 0.1 : 0.25); return max(t.star == true ? 0.6 : 0.25, exp(-x * (w ? 0.3 : 0.4))) }
    /// How much one big title pulls in one country. A big title weighs as much as four from the shelf.
    func stPull(_ b: Business, _ t: StTitle, _ n: String, _ favs: [String]) -> Double {
        let taste = (stL(n).love.contains(t.g) ? 1.3 : 1) * (b.stream?.kind == "all" ? 1.05 : favs.contains(t.g) ? 1.35 : 0.9), from = t.mine == true ? stL(b.stream?.home ?? "United States").lang : "English"
        let good: Double = 4 * Double(t.q) / 100 * (0.4 + 0.6 * Double(t.pop) / 100) * taste * stLang(b, from, stL(n).lang)
        return good * stFresh(t) * (t.ex == true || t.mine == true && t.out != true ? 1.15 : 1) * (t.star == true ? 1.25 : 1)
    }
    func stLive(_ b: Business, _ n: String) -> Bool { b.stream?.sport?.won == true && b.stream?.sport?.reg == stL(n).reg }
    /// 0 to 1, with less and less added as the catalog grows.
    func stAppeal(_ b: Business, _ n: String) -> (own: [(String, Double)], sum: Double, a: Double) {
        let p = stRunOf(b), s = stJ["shelf"][p.shelf], favs = stFavs(b), own = p.titles.map { ($0.id, stPull(b, $0, n, favs)) }
        let shelf: Double = stSize(p.lib) * s[1].double / 100 * (0.4 + 0.6 * s[2].double / 100) * 0.55 * stLang(b, "English", stL(n).lang) + (p.vault ?? 0)
        let sum = own.reduce(shelf) { $0 + $1.1 }, a: Double = 0.8 * (1 - exp(-sum / 6)) + 0.2 * (1 - exp(-sum / 180))
        return (own, sum, min(0.98, a * (p.app.contains("recs") ? 1.06 : 1) + (stLive(b, n) ? 0.1 : 0)))
    }
    func stReach(_ b: Business) -> Double { ["phone", "tv", "console"].reduce(0.7) { $0 + (b.stream?.app.contains($1) == true ? stJ["app"][$1][4].double : 0) } }
    func stPlans(_ b: Business, _ n: String) -> [Double] { let t = stTol(b, n) * stJ["price"][b.stream?.price ?? 2][1].double * (stMk(b, n)?.pm ?? 1); return [t * 0.45, t, t * 1.5] }
    /// Which plan new people pick.
    func stSplit(_ b: Business, _ P: [Double]) -> [Double] {
        func w(_ x: Double, _ k: Double) -> Double { k / pow(max(x, 1) + 1, 1.2) }
        let L = [(b.stream?.ad ?? 0) > 0 ? w(P[0], 1) : 0, w(P[1], 1), w(P[2], 0.6)], t = L[0] + L[1] + L[2]; return L.map { $0 / t }
    }
    func stBlend(_ b: Business, _ P: [Double]) -> Double { (b.stream?.ad ?? 0) > 0 ? 0.3 * P[0] + 0.5 * P[1] + 0.2 * P[2] : (0.5 * P[1] + 0.2 * P[2]) / 0.7 }
    func stOwnShare(_ b: Business) -> Double { let dc = b.stream?.dc ?? 0; return dc > 0 ? min(1, Double(dc) * 5e6 / max(1, stSubs(b))) : 0 }
    func stHost(_ b: Business) -> JSON { stJ["host"][b.stream?.host ?? 1] }
    func stService(_ b: Business, _ down: Bool = false) -> Double { let o = stOwnShare(b), q = stHost(b)[2].double; return stLimit(0.6, q + (0.99 - q) * o - Double(60 - min(60, bizUp(b))) / 600 - (down ? 0.05 : 0), 1) }
    func stCrash(_ b: Business) -> Double { let o = stOwnShare(b); return stLimit(0.01, (stHost(b)[3].double * (1 - o) + 0.04 * o) * (1.6 - Double(bizUp(b)) / 100), 0.5) }
    func stWell(_ b: Business) -> Double { bizRunWell(b) / 1.04 }
    /// Everything that makes people leave or stay, one number each. 1 is ordinary.
    func stLeave(_ b: Business, _ n: String, _ a: Double? = nil, _ svc: Double? = nil) -> StLeave {
        let p = stRunOf(b); var tot = 0.0, heat = 0.0
        for r in p.riv { let x = r.s[n] ?? 0; tot += x; heat += x * min(1, max(0, 1 - r.lv) * 3) }
        var you: Double = (p.app.contains("offline") ? 0.95 : 1) * (p.app.contains("recs") ? 0.96 : 1) * (p.loyal == true ? 0.8 : 1) * (p.help == true ? 0.88 : 1)
        you *= p.titles.contains { $0.mine == true && $0.wk == true && $0.age < 1 } ? 0.95 : 1
        you *= stJ["share"][p.share][2].double * stJ["quit"][p.quit][1].double * (p.ad > 0 ? 1 + 0.06 * (stJ["adload"][p.ad][1].double - 1) : 1)
        you *= (stLive(b, n) ? 0.9 : 1) / stWell(b).squareRoot()
        return StLeave(shows: 1.6 - (a ?? stAppeal(b, n).a), price: stLimit(0.6, 0.8 + 0.4 * stBlend(b, stPlans(b, n)) / stTol(b, n), 5), service: 1 + (1 - (svc ?? stService(b))) * 3, rivals: 1 + 0.3 * heat / (tot == 0 ? 1 : tot), you: you)
    }
    func stRate(_ x: StLeave) -> Double { min(0.12, 0.009 * x.all) }
    func stMonth(_ x: Double) -> Double { 1 - pow(1 - x, 52.0 / 12) }
    /// The ad money follows your income and is spread over your countries by what they're worth.
    func stAdCost(_ b: Business, _ k: Int) -> Int { jsRound(max(Double(stM(b, 20)) * stHome(b), Double(b.rev)) * stJ["ads"][k][1].double) }
    func stAdMoney(_ b: Business) -> Int { stAdCost(b, b.stream?.mkt ?? 0) }
    func stLandWorth(_ n: String) -> Double { stL(n).hh * stL(n).tol }
    func stLangs(_ b: Business) -> Int { Set((b.stream?.mk ?? []).map { stL($0.n).lang }.filter { $0 != "English" }).count }
    func stDubCost(_ b: Business, _ k: Int) -> Int { jsRound(Double(stM(b, 0.35)) * stJ["dub"][k][1].double * Double(stLangs(b)) * (1 + stSize(b.stream?.lib ?? 0) / 300)) }
    /// A year, week by week. real: false gives next year's guess and changes nothing; otherwise the new subscribers and rivals are in the result.
    func stYear(_ b: Business, _ m: BizMarket, _ real: Bool, down: Bool = false) -> StYear {
        let p = stRunOf(b), U = stU(b), run = stWell(b), svc = stService(b, down), reach = stReach(b), S = stJ["share"][p.share]
        let demand: Double = (0.65 + Double(m.d["streaming"] ?? 50) / 100 * 0.7) * (1.2 - Double(m.c["streaming"] ?? 50) / 100 * 0.4)
        let pr = p.promo.map { stJ["promo"][$0] }, worth = p.mk.reduce(0.0) { $0 + stLandWorth($1.n) }, adv = Double(stAdMoney(b)) / U, rep = cineCrew(b, "Support Rep") / 250
        let fresh: Double = 1 + min(0.4, p.titles.filter { $0.age < 1 }.reduce(0.0) { $0 + Double($1.q) / 1000 }), load = stJ["adload"][p.ad][1].double, loyal = p.loyal == true ? 0.93 : 1.0, bill = 0.25 * (p.share > 0 ? 0.95 : 1)
        let joinK = pr?[2].double ?? 1, payK = pr?[3].double ?? 1, leaveK = pr?[4].double ?? 1, afterK = pr?[5].double ?? 1, blitz = p.promo == "blitz" ? 0.03 : 0
        var out = StYear(mk: p.mk, riv: p.riv)
        for i in p.mk.indices {
            var k = p.mk[i]; let n = k.n, L = stL(n), A = stAppeal(b, n), room = stRoom(b, n), tol = stTol(b, n), P = stPlans(b, n), split = stSplit(b, P), price = stBlend(b, P)
            let who = p.riv.indices.filter { (p.riv[$0].s[n] ?? 0) > 0 }; var rs = who.map { p.riv[$0].s[n]! }
            let x: Double = adv * stLandWorth(n) / worth / (L.hh * 3.12e6), e = exp(-x)
            var eff = 0.0; for (j, r) in who.enumerated() { eff += rs[j] / room * (0.7 + 0.6 * p.riv[r].st / 100) }
            let rf = max(0.2, 1 - 0.6 * eff), pf = min(1.6, 2 / (1 + pow(price / tol, 2.5))), base: Double = 0.2 * min(1, pow(20 / L.hh, 0.7))
            let adsUp: Double = (p.app.contains("party") ? 1.06 : 1) * S[1].double * (stLive(b, n) ? 1.1 : 1) * (1 + Double(b.brand ?? 0) / 400)
            let pull: Double = 0.0027 * min(1, pow(20 / L.hh, 0.3)) * A.a * pf * (1 + 0.6 * (1 - e)), go: Double = pull * rf * reach * svc * run * demand * fresh * adsUp
            let lose = stRate(stLeave(b, n, A.a, svc))
            let sw: [Double] = who.map { r in
                let R = p.riv[r], theirs: Double = tol * stRivalD(R)[3].double * R.lv, cheaper: Double = 0.6 * stLimit(-0.5, (theirs - P[1]) / max(1, theirs), 0.5)
                return A.a * reach - R.st / 100 + cheaper + 0.5 * (svc - 1) + (run - 1) * 0.4
            }
            let outK = sw.map { $0 > 0 ? 0 : min(0.003, -$0 * 0.01) }, outAll = outK.reduce(0, +), sc = outAll > 0.003 ? 0.003 / outAll : 1
            var rev = 0.0, ads = 0.0, join = 0.0, left = 0.0, swap = 0.0; let start = k.w ?? 0
            for w in min(start, 52)..<52 {
                let own = stIn(k), on = pr != nil && w >= 8 && w < 20, off = pr != nil && w >= 20 && w < 26, noise = real ? Double(ri(92,108)) / 100 : 1
                rev += (k.s[0] * P[0] + k.s[1] * P[1] + k.s[2] * P[2]) * (on ? payK : 1) * loyal * 12 / 52
                ads += k.s[0] * 4 * L.ad * load * 12 / 52; out.bill += own * bill
                let theirs = rs.reduce(0, +), full = max(0, 1 - own / room * 2.4), head = max(0, room - own - theirs)
                let want: Double = head * full * go * (base + k.a) * (1 + min(own / room * 3, 0.5)) * (on ? joinK : 1) * noise
                let add = min(head, want), gone: Double = own * min(0.5, lose * (on ? leaveK : off ? afterK : 1))
                // People switch both ways: to you when you're better, to them when they are.
                var inn = 0.0, outs = 0.0; let known: Double = min(1, (0.3 + k.a) * k.a * 4) * full
                for j in rs.indices { if sw[j] > 0 { let v = rs[j] * min(0.002, sw[j] * 0.006) * known; rs[j] -= v; inn += v } else { let v = own * outK[j] * sc; rs[j] += v; outs += v } }
                let keep = own > 0 ? max(0, 1 - (gone + outs) / own) : 1
                for z in 0..<3 { k.s[z] = k.s[z] * keep + (add + inn) * split[z] }
                join += add + inn; left += gone + outs; swap += inn - outs
                let up: Double = (1 - e) * 0.16 * (0.8 + rep) + own / room * 0.05 + (on ? blitz : 0)
                k.a = stLimit(0, k.a + (1 - k.a) * up - k.a * 0.015, 1)
            }
            out.rev += rev; out.ads += ads; out.join += join; out.left += left; out.swap += swap
            out.ops += (208e3 + min(L.hh * 312e3, 1.2e6 + rev * 0.06)) * (1 - Double(start) / 52)
            for (id, v) in A.own { out.earn[id, default: 0] += (rev + ads) * v / A.sum }
            k.w = nil; k.rev = jsRound((rev + ads) * U); out.mk[i] = k; for (j, r) in who.enumerated() { out.riv[r].s[n] = rs[j] }
        }
        out.sales = (out.rev + out.ads) * U; for k in out.earn.keys { out.earn[k]! *= U }
        // Bills follow the audience at the end of the year, so the forecast uses the one it expects by then.
        var end = b; end.stream?.mk = out.mk
        let o = stOwnShare(end), host: Double = out.bill * U * (stHost(b)[1].double * (1 - o) + 0.45 * o), phone: Double = p.app.contains("phone") ? out.rev * U * 0.08 : 0
        let office: Double = out.sales * 0.1 + phone + Double(stM(b, 0.35) * p.app.count + stM(b, 2) * p.dc), stars = p.titles.reduce(0.0) { $0 + (out.earn[$1.id] ?? 0) * ($1.cut ?? 0) }
        out.cost = [("Shelf", Double(stLibCost(end))), ("Shows and films", Double(p.spent)), ("Streaming", host), ("Countries", out.ops * U), ("Advertising", Double(stAdMoney(b))), ("App and office", office),
                    ("Subtitles and dubs", Double(stDubCost(b, p.dub))), ("Keeping people", p.help == true ? out.sales * 0.02 : 0), ("Star shares", stars)]
        out.costs = jsRound(out.cost.reduce(0.0) { $0 + $1.1 }); return out
    }

    // MARK: Titles
    func stTitle(_ p: inout StreamRun, _ g: String, _ pool: [String]? = nil) -> String {
        let all = pool ?? stJ["names"][g].string.components(separatedBy: ";"), x = pickS(all.filter { !p.used.contains($0) }.isEmpty ? all : all.filter { !p.used.contains($0) })
        p.used.append(x); if p.used.count > 160 { p.used.removeFirst() }; return x
    }
    func stOffer(_ p: inout StreamRun, t: String? = nil, g: String? = nil, film: Bool? = nil, q: Int? = nil, pop: Int? = nil, own: Bool = false) -> StTitle {
        let g = g ?? (ch(0.4) && p.kind != "all" ? pickS(stJ["kind"][p.kind][1].strings) : pickS(stJ["genre"].keys)); var x = t ?? stTitle(&p, g)
        let star = x.hasPrefix("*"); if star { x.removeFirst() }; let isFilm = film ?? x.hasPrefix("M|"); if x.hasPrefix("M|") { x.removeFirst(2) }
        let q = q ?? clamp(jsRound(Double(ri(25,98) + ri(25,98)) / 2 + (star ? 14 : 0))), pop = pop ?? clamp(jsRound(Double(q) * 0.55 + Double(ri(0,45) + (star ? 12 : 0))))
        return StTitle(id: uid6(), t: x, g: g, q: q, pop: pop, age: own ? 0 : ri(0, star ? 6 : 3), film: isFilm ? true : nil, star: star ? true : nil, own: own ? true : nil)
    }
    func stOffers(_ p: inout StreamRun) {
        p.offers = []
        for _ in 0..<9 { let x = stOffer(&p); if !(p.titles + p.offers).contains(where: { $0.t == x.t }) { p.offers.append(x) } }
        // Something you made in your own acting or directing career can end up on your own service.
        var mine: [(String, String, Bool)] = []
        if let x = c.actor?.film, x.voice != true { mine.append((x.title, x.genre, true)) }
        if let x = c.dir?.proj { mine.append((x.title, x.genre, !x.tv)) }
        let G = ["Family": "Kids", "Comedy": "Comedy", "Action": "Action", "Adventure": "Action", "Western": "Action", "Sci-fi": "Anime", "Fantasy": "Anime"]
        for x in mine where !x.0.isEmpty && !p.used.contains(x.0) { p.used.append(x.0); let o = stOffer(&p, t: x.0, g: G[x.1] ?? "Drama", film: x.2, pop: clamp(45 + jsRound(Double(fame) / 2)), own: true); p.offers.append(o) }
    }
    func stSlots(_ b: Business) -> Int { let n = stSubs(b); return 2 + (b.stream?.studio ?? 0) + (n >= 5e6 ? 1 : 0) + (n >= 5e7 ? 1 : 0) }
    /// Who can be in it: the three levels, and you, if you act (3) or direct (4).
    func stStars() -> [(Int, String)] {
        var L = stJ["star"].array.enumerated().map { k, x in (k, x[0].string + (x[1].double > 1 ? " · cost +\(jsRound((x[1].double - 1) * 100))%" : "")) }
        if (c.actor?.renown ?? 0) >= 15 || (c.actor?.skill ?? 0) >= 50 { L.append((3, "You, in the lead")) }
        if (c.dir?.skill ?? 0) >= 20 { L.append((4, "You, directing it")) }
        return L
    }
    func stOrigCost(_ b: Business, _ x: StProd) -> Int {
        let n = stJ["budget"][x.bud][x.film ? 1 : 2].double, s = Double(b.stream?.studio ?? 0)
        return jsRound(Double(stM(b, n)) * (stJ["star"][x.star][1].doubleOpt ?? 1) * (s > 0 ? 0.85 - 0.04 * s : 1) * (1 + 0.12 * Double(x.sn - 1)))
    }
    func stOrigQ(_ b: Business, _ x: StProd) -> Int {
        let n = stJ["budget"][x.bud][x.film ? 1 : 2].double, me: Double = x.star == 3 ? Double(c.actor?.skill ?? 0) * 0.06 : x.star == 4 ? Double(c.dir?.skill ?? 0) * 0.12 : 0
        let money: Double = 30 + 45 * (1 - exp(-n / (x.film ? 8 : 30))), team: Double = cineCrew(b, "Curator") / 10 + Double(bizBrain(b) - 24) * 0.1 + Double(3 * (b.stream?.studio ?? 0))
        return clamp(jsRound(money + team + stJ["star"][x.star][2].double + me + (x.q.map { Double($0 - 60) * 0.25 } ?? 0)))
    }
    func stRelease(_ b: inout Business, _ x: StProd) {
        let luck: Double = Double(ri(0,100) + ri(0,100) + ri(0,100) - 150) / 150 * 22, q = clamp(jsRound(Double(stOrigQ(b, x)) + luck + (ch(0.05) ? 20 : 0))), you = x.star > 2
        let buzz: Double = 0.55 * Double(q) + Double(ri(0,45)) + stJ["star"][x.star][3].double + (x.star == 3 ? Double(c.actor?.renown ?? 0) * 0.2 : 0)
        let i = x.film ? nil : b.stream?.titles.firstIndex { $0.id == x.of }
        var t = i.flatMap { b.stream?.titles[$0] } ?? StTitle(id: uid6(), t: x.t, g: x.g, q: 0, pop: 0, film: x.film ? true : nil, mine: true)
        t.q = q; t.pop = clamp(jsRound(buzz)); t.age = 0; t.cast = x.star; t.cut = x.star == 2 ? 0.04 : nil; t.wk = x.wk ? true : nil; t.spent = (i != nil ? t.spent ?? 0 : 0) + x.cost; t.sn = x.sn; t.out = nil
        if let i { b.stream?.titles[i] = t } else { b.stream?.titles.append(t) }
        let good = q >= 75, bad = q < 42; bizBrand(&b, good ? 6 : bad ? -4 : 1); if good && you { _ = publicFameChange(3) }
        tell("biz", (x.film ? "" : "Season \(x.sn) of ") + x.t + (good ? " is a hit on \(b.name)." : bad ? " flopped on \(b.name)." : " came out on \(b.name)."), p: good || bad ? 58 : 50, b: "", row: [x.t + (x.film ? "" : ", season \(x.sn)"), good ? "A hit · quality \(q)" : bad ? "A flop · quality \(q)" : "Did fine · quality \(q)"], rep: true)
    }

    // MARK: Setting up
    /// A pick below zero is a company that was already running: it starts with subscribers and shows.
    func stStart(_ b: inout Business, _ pick: Int) {
        let kinds = stJ["kind"].keys, new = kinds.indices.contains(pick), size = b.locs, home = stT.land[b.at ?? c.country] != nil ? b.at ?? c.country : "United States"
        var p = StreamRun(kind: new ? kinds[pick] : "all", home: home); p.lib = new ? 1 : 2; p.app = new ? [] : ["phone", "tv"]
        // One head office. The world is on its own page.
        b.locs = 1; b.stream = p; b.staff = Array(b.staff.prefix(bizPer(b)))
        for (id, D) in stJ["rival"].pairs {
            func share(_ k: String) -> Double { k == "China" ? 0 : D[5].array.isEmpty ? D[5][k].double : D[5][stJ["regs"].strings.firstIndex(of: stL(k).reg) ?? 0].double }
            let all = stT.all.reduce(0.0) { $0 + stRoom(b, $1) * share($1) }; var r = StRival(id: id, st: D[2].double)
            for k in stT.all where share(k) > 0 { r.s[k] = D[1].double * 1e6 * stRoom(b, k) * share(k) / all }
            p.riv.append(r)
        }
        // Every country starts 65 to 85% full, except the closed one.
        for k in stT.all {
            let sum = p.riv.reduce(0.0) { $0 + ($1.s[k] ?? 0) }, f = (sum == 0 ? 1 : sum) / stRoom(b, k), x = f > 0.85 ? f / 0.85 : f < 0.65 && k != "China" ? f / 0.65 : 1
            if x != 1 { for i in p.riv.indices { if let n = p.riv[i].s[k] { p.riv[i].s[k] = n / x } } }
        }
        let n = new ? 0 : 190_000 * Double(size) * 15 / stTol(b, home); p.mk = [StLand(n: home, s: [n * 0.4, n * 0.45, n * 0.15], a: new ? 0.06 : 0.35)]
        for _ in 0..<(new ? 2 : 4) { var x = stOffer(&p, q: ri(55,80)); if p.titles.contains(where: { $0.t == x.t }) { continue }; x.left = 2; x.was = x.pop; p.titles.append(x) }
        stOffers(&p); b.stream = p; stSport(&b); let subs = stSubs(b); b.stream?.top = stJ["marks"].array.filter { subs >= $0.double }.count
        if !new && b.rev == 0 { b.rev = jsRound(stYear(b, bizMarket(), false).sales) }
    }
    func stSport(_ b: inout Business) {
        var regs: [String] = []; for k in stRunOf(b).mk { let r = stL(k.n).reg; if !regs.contains(r) { regs.append(r) } }
        let s = StSport(t: pickS(stJ["sport"].strings), reg: pickS(regs), ask: jsRound(Double(stM(b, 3)) * min(40, stAud(b)))); b.stream?.sport = s
    }

    // MARK: A year
    func stBuy(_ b: inout Business, _ x: StTitle, _ yrs: Int, _ ex: Bool, _ fee: Int) {
        b.capital -= fee; b.stream?.spent += fee; b.stream?.offers.removeAll { $0.id == x.id }
        var t = x; t.left = yrs; t.ex = ex ? true : nil; t.was = x.pop; t.spent = fee; b.stream?.titles.append(t)
    }
    /// What a title is worth at home and abroad. The manager shops by it.
    func stWorth(_ b: Business, _ x: StTitle) -> Double {
        let favs = stFavs(b); var top = 0.0, all = 0.0
        for k in stRunOf(b).mk { let w = stIn(k) + 1e4; top += stPull(b, x, k.n, favs) * w; all += w }
        return top / all
    }
    func stMore(_ L: [String], _ n: Int) -> String { Fmt.list(Array(L.prefix(n))) + (L.count > n ? " and \(L.count - n) more" : "") }
    func stManager(_ b: inout Business) {
        let p = stRunOf(b), M = stJ["mgr"][p.mgr]; if p.mgr == 0 { return }
        let share: Double = M[1].double * Double(b.rev) + M[2].double * Double(max(0, b.capital)); var left = min(Double(b.capital) * 0.5, share), got: [String] = []
        let L = p.offers.map { ($0, stWorth(b, $0) / Double(stFee(b, $0, 2))) }.sorted { $0.1 > $1.1 }.map { $0.0 }
        for x in L { let f = jsRound(Double(stFee(b, x, 2)) * 1.1); if Double(f) > left || x.q < 50 { continue }; left -= Double(f); stBuy(&b, x, 2, false, f); got.append(x.t) }
        if got.isEmpty { return }
        var names = stMore(got, 3); if names.hasSuffix(".") { names.removeLast() }
        tell("biz", "Your licensing manager at \(b.name) signed \(names).", p: 49, b: "", row: ["New shows", got.prefix(2).joined(separator: ", ") + (got.count > 2 ? " +\(got.count - 2)" : "")], rep: true)
    }
    func stSettle(_ b: inout Business, _ m: BizMarket) -> BizTurn {
        if b.run == true { stAuto(&b) }
        stManager(&b)
        let down = b.stream?.boom == true || ch(stCrash(b)), was = stSubs(b), y = stYear(b, m, true, down: down); var p = stRunOf(b); let paid = p.spent
        p.boom = nil; p.spent = 0; p.mk = y.mk; p.riv = y.riv; var lost = 0.0
        if down { let cut = 0.03 + Double(ri(0,5)) / 100; for i in p.mk.indices { p.mk[i].s = p.mk[i].s.map { lost += $0 * cut; return $0 * (1 - cut) } } }
        for i in p.titles.indices { p.titles[i].earn = jsRound(y.earn[p.titles[i].id] ?? 0) }
        let end = p.mk.reduce(0.0) { $0 + stIn($1) }, mean = max(1, (was + end) / 2), rate = stLimit(0, stMonth(min(0.2, y.left / 52 / mean)), 0.6), top = p.titles.max { ($0.earn ?? 0) < ($1.earn ?? 0) }, sales = jsRound(y.sales)
        p.last = StLast(subs: end, was: was, join: y.join, left: y.left + lost, swap: y.swap, sales: sales, ads: jsRound(y.ads * stU(b)), cost: y.cost.map { StCost(k: $0.0, n: jsRound($0.1)) }); p.hist = Array(([jsRound(end)] + p.hist).prefix(12)); b.stream = p
        var rows = [["Subscribers", "\(stN(end)) (\(end >= was ? "+" : "−")\(stN(abs(end - was))))"], ["Leaving each month", stPc(rate)]]; if let t = top { rows.append(["Most watched", t.t]) }
        if down { tell("biz", "\(b.name) went dark for a whole evening. \(stN(lost)) people cancelled.", p: 55, b: "", row: ["Crash", "\(stN(lost)) people cancelled"], rep: true); bizBrand(&b, -5) }
        let new = p.titles.filter { $0.age < 2 }, show = new.isEmpty ? 45 : Double(new.reduce(0) { $0 + $1.q }) / Double(new.count)
        let rules: Double = (stJ["share"][p.share][3].double + stJ["quit"][p.quit][2].double) * 0.5, word: Double = (show - 55) / 6 + (1 - stJ["price"][p.price][1].double) * 18 + (stService(b) - 0.96) * 60 + rules
        stNext(&b); return BizTurn(rev: sales, cogs: y.costs, paid: paid, word: word, rows: rows)
    }
    func stNext(_ b: inout Business) {
        // Awards first, while the year's originals are still new.
        let T0 = stRunOf(b).titles, best = T0.indices.filter { T0[$0].mine == true && T0[$0].age < 1 && T0[$0].q >= 60 }.max { T0[$0].q * 2 + T0[$0].pop < T0[$1].q * 2 + T0[$1].pop }
        if let i = best, ch(min(0.75, Double(T0[i].q) / 100 * 0.6 + (["Drama", "Documentary"].contains(T0[i].g) ? 0.1 : 0))) {
            var t = T0[i]; t.pop = clamp(t.pop + 8); t.won = (t.won ?? 0) + 1; b.stream?.titles[i] = t; bizBrand(&b, 6); _ = publicFameChange((t.cast ?? 0) > 2 ? 5 : 2)
            tell("biz", "\(t.t) won the biggest prize on television. \(b.name) has the statue in the lobby.", h: "An award for your show", p: 60, tone: "yes", row: ["Award", t.t], rep: true)
        }
        var p = stRunOf(b), gone: [StTitle] = [], kept = 0, cost = 0
        for i in p.titles.indices { p.titles[i].age += 1; p.titles[i].out = nil; let up = p.titles[i].mine != true && ch(0.2); p.titles[i].pop = clamp(p.titles[i].pop + (up ? ri(6,16) : -ri(1,6))) }
        for i in p.titles.indices where p.titles[i].mine != true {
            var t = p.titles[i]; t.left = (t.left ?? 1) - 1
            if t.left! <= 0 {
                b.stream = p; let n = stRenew(b, t), want = t.keep == false ? false : p.renew == 2 || p.renew == 1 && Double(t.earn ?? 0) * 0.5 > Double(n)
                if want && b.capital - n > stM(b, 1) { b.capital -= n; p.spent += n; cost += n; t.left = 1; t.was = t.pop; t.spent = (t.spent ?? 0) + n; kept += 1 } else { gone.append(t) }
            }
            p.titles[i] = t
        }
        p.titles.removeAll { t in gone.contains { $0.id == t.id } }
        if kept > 0 || !gone.isEmpty {
            let G = gone.map { $0.t }, left = G.isEmpty ? "" : "\(stMore(G, 3)) left \(b.name) when the license ran out.", again = kept > 0 ? "You renewed \(kept) license\(kept == 1 ? "" : "s") for \(Fmt.money(cost))." : ""
            tell("biz", [left, again].filter { !$0.isEmpty }.joined(separator: " "), p: 47, b: "", row: G.isEmpty ? ["Renewed", "\(kept) for \(Fmt.money(cost))"] : ["Left your service", G.prefix(2).joined(separator: ", ") + (G.count > 2 ? " +\(G.count - 2)" : "")], rep: true)
        }
        let filmed = p.prod; p.prod = []; b.stream = p; for x in filmed { stRelease(&b, x) }
        p = stRunOf(b); let own = p.titles.filter { $0.mine == true }.sorted { ($0.earn ?? 0) < ($1.earn ?? 0) }
        if own.count > 30 { let drop = own.prefix(own.count - 30).map { $0.id }; p.titles.removeAll { drop.contains($0.id) } }
        // A lapsed show is back on the market for a year.
        p.promo = nil; stOffers(&p); for t in gone.prefix(3) { p.offers.append(StTitle(id: t.id, t: t.t, g: t.g, q: t.q, pop: t.pop, age: t.age, film: t.film, star: t.star, own: t.own)) }
        b.stream = p; stSport(&b)
        if let n = p.dcNew, n > 0 { b.stream?.dc += n; b.stream?.dcNew = nil; tell("biz", "Your new data center is running.", b: "", row: ["Data centers", "\(p.dc + n)"], rep: true) }
        stRivalsMove(&b)
        let n = stSubs(b), marks = stJ["marks"].array.map { $0.double }, k = marks.filter { n >= $0 }.count
        if k > (b.stream?.top ?? 0) {
            b.stream?.top = k; bizBrand(&b, 4); bizConf(&b, 4); _ = publicFameChange(k); add("mood", 3)
            tell("biz", "\(b.name) passed \(stN(marks[k - 1])) subscribers.", h: "\(stN(marks[k - 1])) subscribers", p: 61, tone: "yes", row: ["In the world", "Number \(stRank(b))"], rep: true)
        }
        if b.stream?.first == nil && stRank(b) == 1 {
            b.stream?.first = c.age; bizBrand(&b, 15); _ = publicFameChange(12); add("mood", 12)
            tell("biz", "\(b.name) is the biggest streaming service in the world.", h: "Number one in the world", p: 75, tone: "yes", row: ["Subscribers", stN(n)], rep: true)
        }
    }
    /// Rivals grow into the space that is left, and fight back where you're winning.
    func stRivalsMove(_ b: inout Business) {
        var p = stRunOf(b), grow: [String: (Double, Double)] = [:], war: String? = nil
        let hot = p.mk.map { stIn($0) / stRoom(b, $0.n) }.max() ?? 0, fear = stLimit(0, (hot - 0.25) / 0.35, 1)
        for n in stT.all { let sum = p.riv.reduce(0.0) { $0 + ($1.s[n] ?? 0) }; grow[n] = (max(0, stRoom(b, n) * 0.87 - sum - (stMk(b, n).map(stIn) ?? 0)), sum == 0 ? 1 : sum) }
        for i in p.riv.indices {
            let D = stRivalD(p.riv[i]), speed: Double = 0.22 * (0.7 + D[4].double * 5)
            for n in stT.all { if let x = p.riv[i].s[n], let g = grow[n] { p.riv[i].s[n] = max(0, x + g.0 * speed * x / g.1 * Double(ri(70,130)) / 100) } }
            let st = p.riv[i].st, lv = p.riv[i].lv; p.riv[i].st = stLimit(30, st + (D[2].double - st) * 0.2 + Double(ri(-4,4)) + fear * 2, 92)
            if ch(0.12 + fear * 0.4) { p.riv[i].lv = max(0.75 - 0.1 * fear, lv - Double(ri(8,18)) / 100); if fear > 0.3 && war == nil { war = D[0].string } } else { p.riv[i].lv = lv + (1 - lv) * (fear > 0.3 ? 0.15 : 0.5) }
        }
        b.stream = p; if let w = war { tell("biz", "\(w) cut its prices to win customers back from \(b.name).", p: 53, b: "", row: ["Price war", w + " cut prices"], rep: true) }
    }
    /// A bigger service can open more countries at once: three a year at first, and one more for every five it's in.
    func stSlotsLeft(_ b: Business) -> Int { let L = stRunOf(b).mk; return max(0, 3 + L.filter { $0.w == nil }.count / 5 - L.filter { $0.w != nil }.count) }
    func stLaunch(_ b: Business, _ n: String) -> Int { stM(b, stL(n).cost) }
    func stLock(_ b: Business, _ n: String) -> Bool { stSubs(b) < stL(n).need * 1e6 }
    func stOpen(_ b: inout Business, _ n: String) { b.capital -= stLaunch(b, n); b.stream?.mk.append(StLand(n: n, s: [0, 0, 0], a: 0.02 + Double(max(0, b.brand ?? 0)) / 1000, w: 16)) }
    func stNew(_ b: Business) -> [String] { let on = Set(stRunOf(b).mk.map { $0.n }); return stT.all.filter { !on.contains($0) } }
    func stBestNew(_ b: Business) -> [String] { stNew(b).filter { !stLock(b, $0) }.sorted { stLandWorth($0) / stL($0).cost > stLandWorth($1) / stL($1).cost } }
    /// What an heir does with it: keeps the shows fresh, makes one of their own, and opens a country when there's money.
    func stAuto(_ b: inout Business) {
        guard let h = b.heir else { return }
        var p = stRunOf(b); p.renew = 1; p.price = 2; p.mgr = max(p.mgr, 1); p.host = max(1, p.host); b.stream = p
        if h.ready < 50 || b.capital < stM(b, 8) { return }
        var x = StProd(g: pickS(stJ["genre"].keys), film: ch(0.5), bud: 1, star: 0); x.cost = stOrigCost(b, x)
        if stRunOf(b).prod.isEmpty && b.capital > x.cost * 4 { x.t = stOwnName(&b, x.g, x.film); b.capital -= x.cost; b.stream?.spent += x.cost; b.stream?.prod.append(x) }
        if stSlotsLeft(b) > 0, let n = stBestNew(b).first(where: { b.capital > stLaunch(b, $0) * 5 }) { stOpen(&b, n); tell("biz", "\(h.name) took \(b.name) to \(n).", b: "", row: ["New country", n], rep: true) }
    }
    func stOwnName(_ b: inout Business, _ g: String, _ film: Bool) -> String {
        var p = stRunOf(b); let L = stJ["mine"][g].string.components(separatedBy: ";") + T("DIR")[film ? "film" : "show"][g].array.map { $0[0].string }
        let t = stTitle(&p, g, L.contains { !p.used.contains($0) } ? L : L.map { $0 + ": " + pickS(["Next Generation", "The Return", "After Dark", "New Blood"]) }); b.stream = p; return t
    }
    /// Monthly share of people leaving, over every country, by size.
    func stNowRate(_ b: Business) -> Double { var t = 0.0, w = 0.0; for k in stRunOf(b).mk { let n = stIn(k) + 1000; t += stRate(stLeave(b, k.n)) * n; w += n }; return stMonth(w > 0 ? t / w : 0) }
    func stCents(_ b: Business, _ x: Double) -> String { bizUnit(max(0.01, Double(jsRound(x * stU(b) * 100)) / 100)) }
    func stLoves(_ g: String) -> [String] { stT.all.filter { stL($0).love.contains(g) } }
    func stSvcBar(_ b: Business) -> Int { clamp(jsRound((stService(b) - 0.8) * 500)) }
    /// For testing: makes the service any size. If it's too big for its countries it opens the rest, and rivals make room.
    func stForce(_ b: inout Business, _ want: Double) -> String {
        func room() -> Double { stRunOf(b).mk.reduce(0.0) { $0 + stRoom(b, $1.n) } }
        if want > room() * 0.4 { for n in stNew(b) { b.stream?.mk.append(StLand(n: n, s: [0, 0, 0], a: 0.3)) } }
        let share = want / room(); var p = stRunOf(b)
        for i in p.mk.indices {
            let n = p.mk[i].n, x = stRoom(b, n) * share, theirs = p.riv.reduce(0.0) { $0 + ($1.s[n] ?? 0) }, left = stRoom(b, n) - x
            p.mk[i].s = [x * 0.4, x * 0.45, x * 0.15]; p.mk[i].a = max(p.mk[i].a, min(0.9, 0.2 + share * 2)); p.mk[i].w = nil
            if theirs > left { for r in p.riv.indices { if let s = p.riv[r].s[n] { p.riv[r].s[n] = s * left / theirs } } }
        }
        b.stream = p; b.rev = jsRound(stYear(b, bizMarket(), false).sales); b.capital = max(b.capital, jsRound(Double(b.rev) * 0.3))
        return "\(b.name) has \(stN(stSubs(b))) subscribers and is number \(stRank(b)) in the world."
    }
}
