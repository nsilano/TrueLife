import Foundation

/// Investments: bonds, crypto, funds, penny stocks, stocks and a financial advisor. Mirrors the investments part of web/src/loans.js.
/// The market belongs to the save, so prices carry on for the next generation. What you own is in `c.inv`; money in the Whole Market Fund stays in `c.invest`.
/// Every year each investment gets a hidden lean for the year ahead (o, about -2 to 2). News, opinions, the advisor and your own read are all guesses at it.

/// One thing on the market. k: stock, penny, coin or fund; h: its last prices, oldest first; d: dividend % a year; v: how much the price jumps around.
public struct InvAsset: Codable, Equatable {
    public var i: Int, k: String, n: String, t: String?, s: String?, a: String?
    public var p: Double, h: [Double], d: Double, v: Double, o: Double
    /// How closely a stock follows the market, a coin's color and trendiness, and whether a fund just follows an index.
    public var b: Double?, col: String?, tr: Int?, ix: Bool?
}
/// A bond on offer, or one you own (then with what you lent and paid). f: the country, for a government bond; q: risk, 0 to 4; cp: interest % a year.
public struct InvBond: Codable, Equatable { public var i: String, n: String, f: String?, a: String?, left: Int, q: Int, cp: Double; public var amt = 0.0, c = 0.0; public var len: Int? = nil }
public struct InvMarket: Codable, Equatable {
    /// Years passed, the next number to hand out, last year's market move and next year's lean, the interest rate, its last change and its lean.
    public var y = 0, id = 1, m = 0.07, o = 0.0, r = 3.8, dr = 0.0, ro = 0.0
    public var sec: [String: Double] = [:], L: [InvAsset] = [], bonds: [InvBond] = [], news: [String] = []
    /// Developer console: next year's market move.
    public var force: Double? = nil
}
public struct InvOwn: Codable, Equatable { public var u = 0.0, c = 0.0 }
public struct InvLast: Codable, Equatable { public var ret: Int, cash: Int }
public struct InvFace: Codable, Equatable { public var first: String, last: String, g: String, age: Int, looks: Int, id: String }
public struct InvAdvisor: Codable, Equatable {
    public var p: InvFace, yrs: Int, skill: Int, crook: Bool, rep: Int, cut: Int, past: [String]
    public var bal = 0.0, put = 0.0, hag: Bool? = nil
    public var name: String { p.first + " " + p.last }
    var they: String { p.g == "male" ? "he" : "she" }
    var them: String { p.g == "male" ? "him" : "her" }
}
/// What you own, by the investment's number. loss: losses that still cancel tax; base: what you paid for the Whole Market Fund; cand: the advisor you're talking to.
public struct InvBook: Codable, Equatable {
    public var own: [Int: InvOwn] = [:], bonds: [InvBond] = [], loss = 0.0
    public var adv: InvAdvisor? = nil, last: InvLast? = nil, base: Double? = nil, cand: InvAdvisor? = nil, tip: Int? = nil, tipY: Int? = nil
}
public struct InvHeld { public var u: Double, v: Int, c: Double }
/// What happened to one investment in a year: the investment, last price, new price, "bust", "crash" or "up", and how many shares each one was split into.
struct InvStep { var a: InvAsset, p: Double, q: Double, ev: String? = nil, split: Double? = nil }

extension Game {
    static let invSpread = [0, 0.7, 2.2, 4.2, 6.5], invFail = [0.0002, 0.002, 0.008, 0.02, 0.045], invRate = ["Very safe", "Safe", "Some risk", "Risky", "Very risky"]
    /// The most one person can put into a single investment. Nobody can buy a penny company many times over.
    static let invCap = ["stock": 20_000_000_000, "coin": 1_000_000_000, "penny": 3_000_000, "fund": 100_000_000_000]
    static let invKind = ["stock": "share", "penny": "share", "coin": "coin", "fund": "unit"], invView = ["Looks weak", "Could go either way", "Looks strong"]

    // MARK: Numbers
    /// A bell curve, about -3.5 to 3.5.
    private func gz() -> Double { let a = rnd(), b = rnd(), c = rnd(), d = rnd(); return (a + b + c + d - 2) * 3.0.squareRoot() }
    private func invLean() -> Double { max(-2.2, min(2.2, Double(jsRound(gz() * 100)) / 100)) }
    /// Five digits are plenty for a price.
    private func sig(_ v: Double) -> Double { Double(String(format: "%.5g", v)) ?? v }
    private func to1(_ v: Double) -> Double { Double(jsRound(v * 10)) / 10 }
    /// Like JavaScript's toFixed: exact halves round up.
    static func fixed(_ v: Double, _ n: Int) -> String {
        let m = pow(10, Double(n)), x = v * m
        return String(format: "%.\(n)f", x - floor(x) == 0.5 && x < 1e9 && (-x).addingProduct(v, m) == 0 ? (floor(x) + 1) / m : v)
    }
    /// A number the way JavaScript writes it, for the steady guesses made from text.
    static func jsNum(_ v: Double) -> String {
        if v == v.rounded(), abs(v) < 1e15 { return String(Int(v)) }
        if abs(v) >= 1e-3 { return "\(v)" }
        var s = String(format: "%.12f", v); while s.hasSuffix("0") { s.removeLast() }; return s
    }
    static func pct(_ r: Double) -> String { (r >= 0 ? "+" : MINUS) + fixed(abs(r * 100), 1) + "%" }
    /// Small prices keep their cents.
    public func invPrice(_ v: Double) -> String {
        if v >= 1000 { return Fmt.money(v) }
        let n = v < 0.1 ? 3 : 2
        if Pr.fx == 1 && Pr.sym == "$" { return "$" + Game.fixed(v, n) }
        let x = (Double(Game.fixed(v, n)) ?? v) * Pr.fx
        return Pr.prefix + (x < 100 ? Game.fixed(x, 2) : Fmt.grp(jsRound(x)))
    }

    // MARK: The market
    /// A newcomer arrives with five years of prices behind it, so every chart has something to show.
    private func invNew(_ M: inout InvMarket, _ k: String, _ n: String, _ t: String?, _ s: String?, _ a: String?, _ p: Double, _ d: Double, _ v: Double, b: Double? = nil, col: String? = nil, tr: Int? = nil, ix: Bool? = nil) -> InvAsset {
        var h = [sig(p)]
        if k != "fund" { for _ in 0..<5 { h.insert(sig(max(0.001, h[0] / exp(gz() * v * 0.8 + 0.03))), at: 0) } }
        let i = M.id; M.id += 1
        return InvAsset(i: i, k: k, n: n, t: t, s: s, a: a, p: sig(p), h: h, d: d, v: v, o: invLean(), b: b, col: col, tr: tr, ix: ix)
    }
    private func invSmall(_ M: inout InvMarket) -> InvAsset {
        let used = Set(M.L.map { $0.n }), kinds = T("INV_SMALL").array, firsts = T("INV_FIRST").strings
        var j = 0
        while true {
            let w = pick(kinds) ?? .null, f = pickS(firsts), n = f + " " + w[0].string
            if used.contains(n) && j < 59 { j += 1; continue }
            let L = Array((f + w[0].string).uppercased().filter { $0.isASCII && $0.isLetter }), raw = [L[0]] + L.dropFirst().filter { !"AEIOU".contains($0) }
            var t = String(raw.prefix(4)), q = 4
            while M.L.contains(where: { $0.t == t }) && q < raw.count { t = String(raw.prefix(3)) + String(raw[q]); q += 1 }
            let x = rnd(), y = rnd()
            return invNew(&M, "penny", n, t, w[1].string, w[2].string, 0.15 + x * y * 4.5, 0, 0.7)
        }
    }
    private func invCoin(_ M: inout InvMarket, _ n: String, _ t: String, _ col: String, _ p: Double? = nil) -> InvAsset {
        let price = p ?? 0.01 * pow(10, rnd() * 3), tr = p != nil ? ri(25, 90) : ri(45, 85)
        return invNew(&M, "coin", n, t, nil, nil, price, 0, 0.6, col: col, tr: tr)
    }
    @discardableResult public func mkt() -> InvMarket {
        if let m = s.mkt { return m }
        var M = InvMarket()
        for k in T("INV_SECT").keys { M.sec[k] = invLean() }
        for d in T("INV_STOCKS").array {
            let v = d[6].double, p = d[4].double * (0.6 + rnd() * 0.7)
            M.L.append(invNew(&M, "stock", d[0].string, d[1].string, d[2].string, d[3].string, p, d[5].double, v, b: Double(jsRound((0.5 + v * 2.6) * 100)) / 100))
        }
        for d in T("INV_COINS").array { let p = d[3].double * (0.4 + rnd() * 1.2); M.L.append(invCoin(&M, d[0].string, d[1].string, d[2].string, p)) }
        for _ in 0..<6 { M.L.append(invSmall(&M)) }
        for d in T("INV_FUNDS").array { M.L.append(invNew(&M, "fund", d[0].string, nil, d[1].string, d[2].string, 100, 0, 0.05, ix: d[3].bool)) }
        for _ in 0..<5 { mktStep(&M) }
        s.mkt = M; return M
    }
    /// One year of prices. Returns what happened, so the holder can be told.
    @discardableResult func mktStep(_ M: inout InvMarket) -> [InvStep] {
        var out: [InvStep] = []
        if let f = M.force { M.m = f } else { let u = rnd(), w = rnd(), z = rnd(); M.m = max(-0.5, min(0.55, 0.07 + 0.07 * M.o + (u + w + z - 1.5) * 0.23)) }
        M.force = nil; M.y += 1
        let m = M.m, was = M.r, order = T("INV_SECT").keys
        let pulled = M.r + (3.8 - M.r) * 0.2 + M.ro * 0.5
        M.r = max(0.5, min(9, to1(pulled + gz() * 0.35))); M.dr = to1(M.r - was)
        var sr: [String: Double] = [:]; for k in order { sr[k] = (M.sec[k] ?? 0) * 0.035 + gz() * 0.05 }
        var j = 0
        while j < M.L.count {
            var a = M.L[j]; let p = a.p, sec = a.s.flatMap { sr[$0] } ?? 0
            var r = 0.0, ev: String? = nil
            switch a.k {
            case "stock":
                let base = (a.b ?? 1) * m + sec + a.o * 0.08
                r = max(-0.85, base + gz() * a.v - a.d / 100)
                if ch(0.0015 + (r < -0.5 ? 0.12 : 0)) || p * (1 + r) < 0.5 { ev = "bust" }
            case "penny":
                r = exp(gz() * 0.7 - 0.245) * (1.03 + a.o * 0.14 + (m - 0.07) * 0.5) - 1
                if ch(max(0.02, 0.09 - 0.03 * a.o)) { ev = "bust" }
            case "coin":
                let old = a.tr ?? 50, od = Double(old), lift = 1.07 + (od - 50) * 0.003 + a.o * 0.13 + (m - 0.07) * 0.6
                r = exp(gz() * 0.55 - 0.15) * lift - 1
                let next = od + a.o * 13
                a.tr = clamp(next + gz() * 11 + (50 - od) * 0.18)
                if old >= 88 && ch(0.3) { r = -Double(ri(55, 85)) / 100; a.tr = ri(20, 45); ev = "crash" }
                if (a.tr ?? 50) < 6 && ch(0.5) || ch(0.012) { ev = "bust" }
            default:
                if a.s == "idx" { r = m } else if a.s == "bond" { r = was / 100 - M.dr * 0.045 + gz() * 0.01 }
                else if a.ix == true { r = 0.065 + (m - 0.07) * 0.6 + (sr["estate"] ?? 0) }
                else { let base = m * 0.95 + sec * 0.6 + a.o * 0.025; r = base + gz() * 0.05 - 0.012 }
            }
            if ev == "bust" {
                out.append(InvStep(a: a, p: p, q: 0, ev: "bust"))
                let fresh = T("INV_COIN_NEW").array.filter { d in !M.L.contains { $0.n == d[0].string } }, x = invSmall(&M)
                if a.k == "penny" { M.L[j] = x }
                else if a.k == "coin" {
                    if let d = pick(fresh) { M.L[j] = invCoin(&M, d[0].string, d[1].string, d[2].string) }
                    else { M.L[j] = invCoin(&M, a.n + " 2", String((a.t ?? "").prefix(3)) + "2", a.col ?? "") }
                } else {
                    var q = x; q.k = "stock"; q.s = a.s
                    if let w = pick(T("INV_SMALL").array.filter { $0[1].string == a.s }) { q.n = (T("INV_FIRST").strings.first { x.n.hasPrefix($0 + " ") } ?? x.n) + " " + w[0].string; q.a = w[2].string }
                    q.p = sig(Double(ri(8, 40))); q.d = Double(ri(0, 3)); q.v = 0.2; q.b = 1.05
                    q.h = x.h.map { sig($0 / x.p * q.p) }
                    if M.L.enumerated().contains(where: { $0.offset != j && $0.element.n == q.n }) { q.n += " Group" }
                    M.L[j] = q
                }
                j += 1; continue
            }
            a.p = sig(max(1e-4, p * (1 + r))); a.h.append(a.p); if a.h.count > 6 { a.h.removeFirst() }
            if a.k == "penny" && a.p > 20 { a.k = "stock"; a.v = 0.28; a.b = 1.2; ev = "up"; M.L[j] = a; M.L.append(invSmall(&M)) }
            var e = InvStep(a: a, p: p, q: a.p, ev: ev)
            // Shares that get too expensive to buy are split, ten for one. Nobody gains or loses.
            if (a.k == "stock" || a.k == "penny") && a.p > 900 { a.p = sig(a.p / 10); a.h = a.h.map { sig($0 / 10) }; e.a = a; e.split = 10 }
            M.L[j] = a; out.append(e); j += 1
        }
        M.o = invLean(); M.ro = invLean(); for k in order { M.sec[k] = invLean() }; for i in M.L.indices { M.L[i].o = invLean() }
        mktBonds(&M); mktNews(&M, out); return out
    }
    /// This year's bonds: seven countries at two lengths, and a few companies that need to borrow.
    private func mktBonds(_ M: inout InvMarket) {
        var L: [InvBond] = []; let base = M.r
        func rate(_ q: Int, _ y: Int) -> Double { let lift = base + Game.invSpread[q] + Double(y) * 0.06; return to1(lift + (rnd() - 0.5) * 0.4) }
        for k in shuffled(T("COUNTRIES").keys).prefix(7).sorted() {
            let n = countryInfo(k)["inc"].double, q = n >= 0.7 ? 0 : n >= 0.5 ? 1 : n >= 0.1 ? 2 : 3, long = ri(7, 10), short = ri(2, 5)
            for y in [long, short] { L.append(InvBond(i: "b\(L.count)", n: k, f: k, a: nil, left: y, q: q, cp: max(0.5, rate(q, y)))) }
        }
        for q in [1, 2, 2, 3, 3, 4] { let y = ri(2, 8), x = invSmall(&M); L.append(InvBond(i: "b\(L.count)", n: x.n, f: nil, a: x.a, left: y, q: q, cp: rate(q, y))) }
        M.bonds = L
    }
    /// Four headlines: the biggest move of the year, which is a fact, and three tips about the year ahead, right about three times in four.
    private func mktNews(_ M: inout InvMarket, _ out: [InvStep]) {
        func good(_ o: Double) -> Bool { ch(0.76) ? o > 0 : o < 0 }
        var L: [String] = [], top: (InvStep, Double)? = nil, best = -1.0
        for x in out where x.a.k != "fund" { let r = x.q / x.p - 1, z = abs(r) * (x.a.k == "stock" ? 2 : 1); if z > best { best = z; top = (x, r) } }
        if let (x, r) = top {
            let n = x.a.n
            L.append(x.ev == "bust" ? n + (x.a.k == "coin" ? " Vanishes, and So Does the Money" : " Goes Bankrupt") : r > 0 ? "\(n) Up \(jsRound(r * 100))% in a Wild Year" : "\(n) Sinks \(jsRound(-r * 100))%, Owners in Shock")
        }
        let names = T("INV_SECT"); var sc = ("", 0.0); for k in names.keys { let v = M.sec[k] ?? 0; if sc.0.isEmpty || abs(v) > abs(sc.1) { sc = (k, v) } }
        let st = pick(M.L.filter { $0.k == "stock" && abs($0.o) > 0.9 }) ?? M.L[0]
        let wild = pick(M.L.filter { ($0.k == "coin" || $0.k == "penny") && abs($0.o) > 0.7 }) ?? M.L.first { $0.k == "coin" } ?? M.L[0]
        if ch(0.5) && abs(M.ro) > 0.8 { L.append(good(M.ro) ? "Interest Rates Likely to Climb, Bond Owners Nervous" : "Rate Cuts on the Way, Good News for Bonds") }
        else { L.append(good(M.o) ? pickS(["Economists Expect a Strong Year for Markets", "Shoppers Are Spending and Markets Like It"]) : pickS(["Economists Warn of a Rough Year Ahead", "Big Investors Quietly Move Into Cash"])) }
        let sn = names[sc.0].string
        L.append(good(sc.1) ? pickS([sn + " Companies Set to Shine, Experts Say", "Bright Outlook for the " + sn + " Sector"]) : pickS(["Trouble Brewing in the " + sn + " Sector", sn + " Companies Brace for a Lean Year"]))
        let a = ch(0.5) ? st : wild
        L.append(good(a.o) ? pickS([a.n + " Is Gaining Fans on Trading Floors", "Insiders at " + a.n + " Are All Smiles"]) : pickS(["Is the Party Over for " + a.n + "?", "Quiet Worries About " + a.n + " Get Louder"]))
        M.news = L
    }
    // Bars on the menu. They mix how last year went with what people expect.
    public var invStockBar: Int { let M = mkt(); return clamp(48 + (M.m - 0.05) * 150 + M.o * 9) }
    public var invBondBar: Int { let M = mkt(); return clamp(58 - M.dr * 16 - M.ro * 9) }
    public func invAsset(_ id: Int) -> InvAsset? { mkt().L.first { $0.i == id } }
    /// What a bond is worth if it's sold today: the payments left, at today's rate.
    public func bondVal(_ b: InvBond) -> Int {
        let y = ((s.mkt?.r ?? 3.8) + Game.invSpread[b.q] + Double(b.left) * 0.06) / 100, k = pow(1 + y, -Double(b.left))
        return jsRound(b.amt * (b.cp / 100 * (1 - k) / y + k))
    }
    public func invYr(_ a: InvAsset) -> Double { a.h.count > 1 ? a.p / a.h[a.h.count - 2] - 1 : 0 }

    // MARK: What you own
    var inv: InvBook { get { c.inv ?? InvBook() } set { c.inv = newValue } }
    var invBase: Double { inv.base ?? Double(c.invest) }
    /// What you hold of one investment: units, what it's worth, and what you paid.
    public func invHeld(_ a: InvAsset) -> InvHeld? {
        if a.s == "idx" { return c.invest > 0 ? InvHeld(u: Double(c.invest) / a.p, v: c.invest, c: invBase) : nil }
        return c.inv?.own[a.i].map { InvHeld(u: $0.u, v: jsRound($0.u * a.p), c: $0.c) }
    }
    public var invHoldings: [(InvAsset, InvHeld)] { (s.mkt?.L ?? []).compactMap { a in invHeld(a).map { (a, $0) } } }
    /// Everything invested, in every form.
    public var invAll: Int {
        guard let i = c.inv, let M = s.mkt else { return c.invest }
        var n = Double(c.invest)
        if !i.own.isEmpty { for a in M.L { if let o = i.own[a.i] { n += o.u * a.p } } }
        for b in i.bonds { n += Double(bondVal(b)) }
        return jsRound(n + (i.adv?.bal ?? 0))
    }
    /// Takes money out of the pile without selling by hand (a divorce).
    @discardableResult func invTake(_ n: Int) -> Int {
        let all = invAll; if all <= 0 || n <= 0 { return 0 }
        let k = max(0, 1 - Double(n) / Double(all)); var i = inv
        i.base = invBase * k; c.invest = jsRound(Double(c.invest) * k)
        for id in i.own.keys { i.own[id]!.u *= k; i.own[id]!.c *= k }
        for j in i.bonds.indices { i.bonds[j].amt *= k; i.bonds[j].c *= k }
        i.adv?.bal *= k; i.adv?.put *= k
        if k < 1e-9 { c.invest = 0; i.base = 0; i.own = [:]; i.bonds = []; i.adv?.bal = 0; i.adv?.put = 0 }
        inv = i; return min(n, all)
    }
    /// Turns everything into cash (bankruptcy).
    func invCashOut() { let n = invAll; invTake(n); c.money += n }
    func invAdd(_ n: Int) { inv.base = invBase + Double(n); c.invest += n }
    /// Tax on a sale. Losses are remembered and cancel later profits. Returns the tax; `peek` only looks.
    @discardableResult func invTax(_ got: Double, _ paid: Double, peek: Bool = false) -> Int {
        let g = got - paid
        if g <= 0 { if !peek { inv.loss -= g }; return 0 }
        let use = min(inv.loss, g); if !peek { inv.loss -= use }
        return jsRound((g - use) * (T("INV_TAX")[c.country].doubleOpt ?? 0.15))
    }

    // MARK: Reading the market
    /// How well you read the market, 0 to 100: smarts and a calm head, plus studying or working in finance.
    public var invKnow: Int {
        let study = c.ed.degrees.contains { $0.id == "mba" || ["accounting", "business", "economics"].contains($0.field.lowercased()) } ? 12 : 0
        return clamp(40 + 100 * pull("invest") + Double(study + (c.job?.sector == "finance" ? 15 : (c.exp["finance"] ?? 0) != 0 ? 8 : 0)))
    }
    static func invTrue(_ o: Double) -> Int { o > 0.55 ? 2 : o < -0.55 ? 0 : 1 }
    /// A steady number from 0 to 1 for a piece of text.
    static func invHash(_ t: String) -> Double {
        var h = graveHash(t); h = (h ^ (h >> 15)) &* 2246822519; h = (h ^ (h >> 13)) &* 3266489917
        return Double(h ^ (h >> 16)) / 4294967296
    }
    /// Somebody's honest guess at a lean. The same person says the same thing all year.
    func invGuess(_ o: Double, _ acc: Double, _ who: String) -> Int {
        let h = Game.invHash("\(who)|\(mkt().y)|\(s.lid ?? "")"), t = Game.invTrue(o)
        return h < acc ? t : [0, 1, 2].filter { $0 != t }[Int((h * 9973).truncatingRemainder(dividingBy: 2))]
    }
    func invRead(_ a: InvAsset) -> Int? { invKnow < 25 ? nil : invGuess(a.o, 0.34 + 0.52 * Double(invKnow) / 100, "me|\(a.i)") }

    // MARK: The financial advisor
    func advNew(_ crooked: Bool? = nil) -> InvAdvisor {
        let p = mkPerson("advisor", nil, ri(27, 66), nil, 50), yrs = max(1, p.age - ri(22, 30)), skill = clamp(Double(ri(15, 80)) + Double(yrs) * 0.6), crook = crooked ?? ch(0.09)
        let rep = clamp(skill + ri(-18, 18) + (crook ? 12 : 0)), cut = max(4, jsRound(6 + Double(skill) * 0.13 + Double(ri(-3, 3)) - (crook ? 5 : 0)))
        let past = shuffled(["a retired dentist", "two soccer players", "a soap opera star", "the owner of a carpet store", "a famous chef", "a lottery winner", "a small-town mayor", "a drummer", "an airline pilot", "a best-selling author"])
        return InvAdvisor(p: InvFace(first: p.first, last: p.last, g: p.g, age: p.age, looks: p.looks ?? 50, id: p.id), yrs: yrs, skill: skill, crook: crook, rep: rep, cut: cut, past: Array(past.prefix(ri(2, 3))))
    }
    /// A year with an advisor. An honest one earns what the market gives plus a little skill, and takes a cut of the profit. A crook invents steady numbers until the day it's all gone.
    /// Returns the gain, and what was stolen.
    func advYear(_ a: inout InvAdvisor, _ m: Double) -> (Double, Double?) {
        a.p.age += 1; a.yrs += 1; if a.bal == 0 { return (0, nil) }
        if a.crook {
            if ch(0.16) { let n = a.bal; a.bal = 0; return (-n, n) }
            let g = Double(jsRound(a.bal * 0.11)); a.bal += g; return (g, nil)
        }
        let edge = m * 0.8 + 0.015 + Double(a.skill - 50) * 0.0007
        var g = a.bal * (edge + gz() * 0.035); if g > 0 { g *= 1 - Double(a.cut) / 100 }
        g = Double(jsRound(max(-a.bal * 0.6, g))); a.bal += g; return (g, nil)
    }

    // MARK: The year
    /// Moves the market on and settles what you own. Returns dividends and interest (cash), the change in value, and the biggest movers.
    func invYear() -> (cash: Int, ret: Int, rows: [(String, Double)]) {
        if s.mkt == nil && c.invest <= 0 && c.inv == nil { return (0, 0, []) }
        var M = mkt(); let start = invAll; var rows: [(String, Double)] = [], cash = 0.0, ret = 0.0
        let steps = mktStep(&M); s.mkt = M; var i = inv
        for x in steps {
            let a = x.a
            if a.s == "idx" {
                if c.invest > 0 {
                    let had = c.invest, r = max(-0.6, M.m + 0.05 * pull("invest")); i.base = i.base ?? Double(had)
                    c.invest = max(0, jsRound(Double(had) * (1 + r))); ret += Double(c.invest - had); rows.append((a.n, Double(c.invest - had)))
                }
                continue
            }
            guard let h = i.own[a.i] else { continue }
            if x.ev == "bust" {
                let n = h.u * x.p; ret -= n; rows.append((a.n, -n)); i.loss += h.c; i.own[a.i] = nil; tally("invbust")
                tell("inv", a.k == "coin" ? "\(a.n) collapsed overnight. Your \(Fmt.money(n)) in it is gone." : "\(a.n) went bankrupt. Your \(Fmt.money(n)) in it is worth nothing.", h: a.k == "coin" ? "A coin collapsed" : "A company went bankrupt", p: 60, tone: "no")
                continue
            }
            let g = h.u * (x.q - x.p); ret += g; rows.append((a.n, g)); if a.d != 0 { cash += h.u * x.p * a.d / 100 }
            if let k = x.split { i.own[a.i]!.u *= k }
            if x.ev == "up" { tell("inv", "\(a.n) outgrew the penny stocks and moved to the main stock market. Your shares are worth \(Fmt.money(i.own[a.i]!.u * a.p)).", h: "From pennies to the big board", p: 58, tone: "yes") }
            else if x.q >= x.p * 2 && g > Double(Pr.px(5000)) { tell("inv", "\(a.n) more than doubled this year. Your \(a.k == "coin" ? "coins are" : "shares are") up \(Fmt.money(g)).", h: "What a year!", p: 45, tone: "yes") }
            else if x.ev == "crash" && -g > Double(Pr.px(1000)) { tell("inv", "Everyone fell out of love with \(a.n) at once. You lost \(Fmt.money(-g)).", h: "The bubble popped", p: 50, tone: "no") }
        }
        var keep: [InvBond] = []
        for b0 in i.bonds {
            var b = b0
            if ch(Game.invFail[b.q]) {
                let back = jsRound(b.amt * 0.4); c.money += back; ret -= b.amt - Double(back); i.loss += max(0, b.c - Double(back)); rows.append((b.n + " bond", Double(back) - b.amt))
                tell("inv", "\(b.n) couldn't pay its debts. You got \(Fmt.money(back)) back of the \(Fmt.money(b.amt)) you lent.", h: "A bond wasn't paid", p: 57, tone: "no"); continue
            }
            cash += b.amt * b.cp / 100; b.left -= 1
            if b.left <= 0 { c.money += jsRound(b.amt); tell("inv", "Your \(b.n) bond ran its course and paid back \(Fmt.money(b.amt)).", h: "A bond paid you back", p: 20, tone: "yes", soft: true); continue }
            keep.append(b)
        }
        i.bonds = keep
        if var a = i.adv {
            let (g, gone) = advYear(&a, M.m); ret += g; if g != 0 { rows.append((a.name, g)) }; i.adv = a
            if let n = gone {
                i.adv = nil; i.loss += a.put; add("mood", -8); add("stress", 12)
                tell("inv", "\(a.name) disappeared, and so did your \(Fmt.money(n)). The steady profits were made up all along.", h: "Your advisor was a fraud", p: 88, tone: "no")
            } else if a.p.age >= 71 {
                c.money += jsRound(a.bal); i.adv = nil
                tell("inv", "\(a.name) retired" + (a.bal != 0 ? " and gave you back your \(Fmt.money(a.bal))" : "") + ".", h: "Your advisor retired", p: 30)
            }
        }
        let R = jsRound(ret), K = jsRound(cash); if start > 0 { i.last = InvLast(ret: R, cash: K) }
        inv = i
        if start > 0 {
            let f = Double(R) / Double(max(Pr.px(20000), netWorth + max(0, -R)))
            if abs(f) >= 0.04 { add("mood", max(-7, min(6, jsRound(f * 25)))) }; if f <= -0.08 { add("stress", min(10, jsRound(-f * 30))) }
            if M.m <= -0.18 && R < 0 { tell("inv", "Stock markets fell \(jsRound(-M.m * 100))% this year. Your investments lost \(Fmt.money(-R)). Markets have always come back before, given time.", h: "The market crashed", p: 65, tone: "no") }
        }
        let big = rows.filter { abs($0.1) >= 1 }.enumerated().sorted { abs($0.element.1) != abs($1.element.1) ? abs($0.element.1) > abs($1.element.1) : $0.offset < $1.offset }.prefix(4).map { $0.element }
        return (K, R, big)
    }
}
