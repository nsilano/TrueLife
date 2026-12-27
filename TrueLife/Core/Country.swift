import Foundation

/// Price levels of the country you live in. Static so menu text built outside a `Game` can use them too.
/// px = local prices (housing, food, services), gx = goods (cars, gadgets), hx = out-of-pocket healthcare.
public enum Pr {
    nonisolated(unsafe) public static var col = 1.0
    nonisolated(unsafe) public static var inc = 1.0
    nonisolated(unsafe) public static var hc = 1.0
    nonisolated(unsafe) public static var sym = "$"
    nonisolated(unsafe) public static var fx = 1.0
    /// Currency prefix: alphabetic symbols (kr, R$, AED...) get a non-breaking space.
    static var prefix: String { sym.last.map { $0.isLetter } == true ? sym + "\u{00A0}" : sym }
    public static func px(_ v: Int) -> Int { jsRound(Double(v) * col) }
    public static func gx(_ v: Int) -> Int { jsRound(Double(v) * col.squareRoot()) }
    public static func hx(_ v: Int) -> Int { jsRound(Double(v) * hc * col) }
}

extension JSON {
    func mapObj(_ f: (String, JSON) -> JSON) -> JSON { .obj(pairs.map { ($0.0, f($0.0, $0.1)) }) }
    func mapArr(_ f: (Int, JSON) -> JSON) -> JSON { .arr(array.enumerated().map { f($0.offset, $0.element) }) }
    func setting(_ key: String, _ v: JSON) -> JSON {
        guard case .obj(let kv) = self else { return self }
        var out = kv; if let i = out.firstIndex(where: { $0.0 == key }) { out[i].1 = v } else { out.append((key, v)) }
        return .obj(out)
    }
}

/// Rounds like the web engine: 0 stays 0, otherwise to the nearest `n` with a floor of `n`.
func rnR(_ v: Double, _ n: Int) -> Int { v <= 0 ? 0 : max(n, jsRound(v / Double(n)) * n) }

extension Game {
    // MARK: Country info
    var ci: JSON { let k = W0["COUNTRY_INFO"][s.c.country]; return k.isNull ? W0["COUNTRY_INFO"]["United States"] : k }
    /// Money of a saved or past life, in that life's own currency whoever is being played now.
    public func money(_ v: Int, in country: String) -> String {
        let fx = Pr.fx, sym = Pr.sym, k = countryInfo(country); defer { Pr.fx = fx; Pr.sym = sym }
        Pr.fx = k["fx"].double; Pr.sym = k["sym"].string
        return Fmt.money(v)
    }
    func countryInfo(_ name: String) -> JSON { let k = W0["COUNTRY_INFO"][name]; return k.isNull ? W0["COUNTRY_INFO"]["United States"] : k }
    var drinkAge: Int { ci["drink"].int }
    var smokeAge: Int { ci["smoke"].int }
    var marryAge: Int { ci["marry"].int }
    var adoptAge: Int { ci["adopt"].int }

    func ensureCountry() { if appliedCountry != s.c.country { applyCountry() } }

    /// Income tax: brackets are on US-equivalent income (income / wage level), then scaled back.
    func taxOn(_ x: Int) -> Int {
        let inc = ci["inc"].double, n = Double(max(0, x)) / inc
        var t = 0.0, prev = 0.0
        for b in ci["tax"].array { let cap = b[0].double, r = b[1].double; if n > prev { t += (min(n, cap) - prev) * r }; prev = cap }
        return jsRound(t * inc)
    }
    func payrollOn(_ w: Int) -> Int { jsRound(Double(max(0, w)) * ci["pay"].double) }
    var statePension: Int { (s.c.age >= ci["pen"][0].int && s.c.prison == nil) ? ci["pen"][1].int : 0 }

    /// "Living in <country>" rows for the Me screen.
    public var countryFacts: [(String, String)] {
        let I = ci, c = s.c
        let top = I["tax"].array.filter { $0[1].double > 0 }.last
        let lowest = I["tax"][0][1].double
        var tax = "None"
        if let t = top { tax = lowest > 0 ? "\(jsRound(lowest * 100))–\(jsRound(t[1].double * 100))%" : "up to \(jsRound(t[1].double * 100))%" }
        let hc = I["hc"].double
        let health = hc <= 0.2 ? "Public, nearly free" : hc <= 0.45 ? "Mostly public" : hc <= 0.7 ? "Mixed, you pay a share" : "Mostly out of pocket"
        let hk = c.city == "Hong Kong"
        let gam = hk ? 18 : I["gamble"].intOpt, lot = hk ? 18 : I["lotto"].intOpt
        let tu = I["tu"].double
        let pun = I["pun"].double
        let base: [(String, String)] = [("Citizenship", citizens.joined(separator: " + ")), ("Currency", I["sym"].string + " · " + (T("CODES")[c.country].stringOpt ?? "")), ("Income tax", tax),
                ("Payroll contributions", I["pay"].double > 0 ? "\(jsRound(I["pay"].double * 100))% of wages" : "None"),
                ("State pension", I["pen"][1].int > 0 ? "From age \(I["pen"][0].int)" : "None for you"), ("Unemployment benefit", I["un"].int > 0 ? "Yes" : "None"),
                ("Healthcare", health + (I["ins"].int > 0 ? " · insurance \(Fmt.money(I["ins"].int))/yr" : "")),
                ("University tuition", tu == 0 ? "Free" : tu < 0.3 ? "Low" : tu < 0.8 ? "Moderate" : "High"),
                ("Drinking age", "\(I["drink"].int)"), ("Smoking age", "\(I["smoke"].int)"), ("Marriage age", "\(I["marry"].int)"), ("Adoption age", "\(I["adopt"].int)"),
                ("Casinos", gam == nil ? "Illegal" : "Legal from \(gam!)"), ("Lottery", lot == nil ? "Illegal" : "Legal from \(lot!)"),
                ("Prison sentences", pun >= 1.2 ? "Harsh" : pun <= 0.7 ? "Lenient" : "Average")]
        var out = base
        if let v = c.visa { out.insert(("Visa", "\(Game.visaName(v.kind)) · \(v.left) year\(v.left == 1 ? "" : "s") left"), at: 1) }
        return out
    }

    /// Gambling law: casino age, or lottery age when `lottery` (nil/illegal returns a message).
    func gambleStop(_ lottery: Bool = false) -> String? {
        let I = ci, hk = s.c.city == "Hong Kong"
        let age: Int? = hk ? 18 : (lottery ? I["lotto"].intOpt : I["gamble"].intOpt)
        guard let a = age else { return "\(lottery ? "Lotteries are" : "Gambling is") illegal in \(s.c.country)." }
        if s.c.age < a { return "You must be \(a) to \(lottery ? "buy lottery tickets" : "gamble") in \(s.c.country)." }
        return nil
    }

    // MARK: Rescaling the tables for the country you live in
    func applyCountry() {
        let I = ci, k = s.c.country
        let col = I["col"].double, g = col.squareRoot(), inc = I["inc"].double, tu = I["tu"].double
        Pr.col = col; Pr.inc = inc; Pr.hc = I["hc"].double
        Pr.sym = I["sym"].string.isEmpty ? "$" : I["sym"].string; Pr.fx = I["fx"].double > 0 ? I["fx"].double : 1
        var w = W0
        func tbl(_ n: String, _ f: (String, JSON) -> JSON) { w = w.setting(n, W0[n].mapObj(f)) }
        func rows(_ n: String, _ idx: [Int], _ factor: Double, _ step: Int) {
            w = w.setting(n, W0[n].mapArr { _, row in row.mapArr { i, v in idx.contains(i) ? .num(Double(rnR(v.double * factor, step))) : v } })
        }
        tbl("HOMES") { _, h in
            var o = h
            if h.has("rent") { o = o.setting("rent", .num(Double(rnR(h["rent"].double * col, 10)))) }
            if h.has("price") { o = o.setting("price", .num(Double(rnR(h["price"].double * col, 1000)))) }
            return o
        }
        rows("HOME_STD", [2, 3], col, 1000); rows("HOME_LUX", [2, 3], col, 1000); rows("CAR_LOW", [1], g, 100)
        tbl("CARS") { _, c in c.setting("price", .num(Double(rnR(c["price"].double * g, 100)))) }
        rows("BIKES", [1, 2], g, 5); rows("INSTR", [1, 2], g, 5)
        tbl("SHOP") { _, x in x.setting("cost", .num(Double(rnR(x["cost"].double * g, 5)))) }
        tbl("ACCS") { _, x in x.setting("cost", .num(Double(rnR(x["cost"].double * g, 5)))) }
        tbl("SALON") { _, x in x.setting("cost", .num(Double(rnR(x["cost"].double * col, 5)))) }
        tbl("SURGERIES") { _, x in x.setting("cost", .num(Double(rnR(x["cost"].double * g, 100)))) }
        tbl("DIETS") { _, x in x.setting("food", .num(Double(rnR(x["food"].double * col, 50)))) }
        tbl("DRINK") { _, x in x.setting("cost", .num(Double(jsRound(x["cost"].double * col)))) }
        tbl("PETS") { _, x in x.setting("cost", .num(Double(rnR(x["cost"].double * col, 5)))).setting("mo", .num(Double(rnR(x["mo"].double * col, 1)))) }
        tbl("PET_COST_RANGE") { _, a in a.mapArr { _, v in .num(Double(rnR(v.double * col, 10))) } }
        tbl("TRIPS") { _, t in
            t.setting("opts", t["opts"].mapObj { _, o in o.has("base") ? o.setting("base", .num(Double(rnR(o["base"].double * g, 50)))) : o })
        }
        w = w.setting("GIGS", W0["GIGS"].mapArr { _, x in
            let lo = max(2, jsRound(x["pay"][0].double * inc)), hi = max(4, jsRound(x["pay"][1].double * inc))
            var rate = x["rate"].string
            if let r = rate.range(of: #"\$(\d+(?:\.\d+)?)"#, options: .regularExpression) {
                let num = Double(rate[r].dropFirst()) ?? 0, v = num * inc
                rate.replaceSubrange(r, with: v < 1 ? Pr.prefix + String(format: "%.2f", v * Pr.fx) : Fmt.money(max(1, jsRound(v))))
            }
            return x.setting("pay", .arr([.num(Double(lo)), .num(Double(hi))])).setting("rate", .str(rate))
        })
        tbl("PROGRAMS") { _, p in p.setting("tuition", .num(Double(rnR(p["tuition"].double * tu, 100)))) }
        W = w
        jobs = jobs0.map { var j = $0; j.salary = rnR(Double($0.salary) * inc, 100); return j }
        // Random events: scale every amount by the average of the price and wage levels so text and effects agree.
        let f = (col + inc) / 2
        func rn(_ v: Int) -> Int { let a = abs(v), u = a < 20 ? 1 : a < 100 ? 5 : a < 1000 ? 10 : a < 10000 ? 50 : 100; return max(1, jsRound(Double(a) * f / Double(u)) * u) * (v < 0 ? -1 : 1) }
        func txt(_ s: String) -> String {
            var out = "", rest = Substring(s)
            while let r = rest.range(of: #"\$\d[\d,]*"#, options: .regularExpression) {
                out += rest[rest.startIndex..<r.lowerBound]
                let n = Int(rest[r].dropFirst().replacingOccurrences(of: ",", with: "")) ?? 0
                out += Fmt.money(f == 1 ? n : rn(n)); rest = rest[r.upperBound...]
            }
            return out + rest
        }
        func fx(_ e: Effects?) -> Effects? { guard var x = e else { return nil }; if f != 1, let m = x.money { x.money = rn(m) }; return x }
        func rq(_ r: Requirements?) -> Requirements? { guard var x = r else { return nil }; if f != 1 { if let m = x.minMoney { x.minMoney = rn(m) }; if let m = x.maxMoney { x.maxMoney = rn(m) } }; return x }
        events = events0.map { e in
            var o = e; o.text = txt(e.text); o.effects = fx(e.effects); o.requires = rq(e.requires)
            o.choices = e.choices?.map { ch in
                var c = ch; c.text = txt(ch.text); c.result = txt(ch.result); c.failResult = ch.failResult.map(txt)
                c.effects = fx(ch.effects); c.failEffects = fx(ch.failEffects); c.requires = rq(ch.requires); return c
            }
            return o
        }
        if appliedCountry != nil { s.market = nil; s.c.yr.list = nil; s.c.yr.ptl = nil; s.c.yr.rec = nil }
        appliedCountry = k
    }
}

// MARK: Citizenship and visas
extension Game {
    static func visaName(_ k: String) -> String { k == "work" ? "Work visa" : k == "student" ? "Student visa" : "Permanent move" }
    static func visaYears(_ k: String) -> Int { k == "work" ? 3 : 4 }
    var citizens: [String] { s.c.cit ?? [s.c.country] }
    /// Which ways of moving a destination offers: permanent always, work visas where wages are decent, student visas in university countries.
    public func visaKinds(_ dest: String) -> [String] {
        let D = countryInfo(dest); var k = ["perm"]
        if D["inc"].double >= 0.5 { k.append("work") }
        if D["uni"].intOpt == 1 { k.append("student") }
        return k
    }
    public func visaFee(_ dest: String, _ kind: String = "perm") -> Int {
        let v = countryInfo(dest)["visa"].int
        return kind == "work" ? jsRound(Double(v) * 0.4) : kind == "student" ? jsRound(Double(v) * 0.3) : v
    }
    func citizenFee() -> Int { jsRound(Double(countryInfo(c.country)["visa"].int) * 0.5) }
    func citizenOdds() -> Double {
        if c.record > 0 { return 0.1 }
        return min(0.95, 0.5 + (c.ed.degrees.isEmpty ? 0 : 0.15) + (c.job != nil ? 0.15 : 0) + min(0.1, Double(netWorth) / 1e7))
    }
    /// Yearly visa clock: warns a year before the end and deports at the end.
    func yVisa() {
        guard var v = c.visa, c.alive else { return }
        if citizens.contains(c.country) { c.visa = nil; return }
        v.left -= 1
        let nm = Game.visaName(v.kind).lowercased()
        if v.left <= 0 {
            let from = c.country
            if c.biz != nil && c.biz?.at == nil { c.biz?.at = from }
            c.country = v.home; c.city = v.homeCity
            let j = c.job != nil ? leaveJobForMove() : ""
            c.home = Home.simple("studio"); c.visa = nil; add("mood", -8); add("stress", 12)
            write("Your \(nm) for \(from) ran out and you were sent back to \(c.city), \(c.country).\(j)")
            if s.pending == nil {
                s.pending = Pending(kind: "visa", id: "deported", title: "Deported", cat: "Immigration",
                    text: "Your \(nm) for \(from) has expired and you didn't become a citizen. You were sent back to \(c.city), \(c.country).\(j)",
                    choices: [PChoice(id: 0, text: "Head home")])
            }
            return
        }
        c.visa = v
        if v.left <= 1 && !v.asked {
            c.visa!.asked = true
            let fee = citizenFee()
            queueP(Pending(kind: "visa", id: "citizen", title: "Your Visa Is Almost Up", cat: "Immigration",
                text: "Your \(nm) for \(c.country) ends in about a year. Apply for citizenship (\(Fmt.money(fee)), about \(jsRound(citizenOdds() * 100))% chance) or you'll be deported back to \(v.home).",
                choices: [PChoice(id: 0, text: "Apply for citizenship · \(Fmt.money(fee))", ok: c.money >= fee), PChoice(id: 1, text: "Let it expire")]))
        }
    }
    func resolveVisa(_ p: Pending, _ i: Int) {
        guard p.id != "deported", let v = c.visa else { return }
        if i == 1 { write("You decided to let your visa expire and go back to \(v.home)."); return }
        let fee = citizenFee()
        if c.money < fee { write("You couldn't afford the citizenship fee."); return }
        c.money -= fee
        if ch(citizenOdds()) {
            var z = citizens; if !z.contains(c.country) { z.append(c.country) }
            c.cit = z; c.visa = nil; add("mood", 10); glow(3)
            let other = z.filter { $0 != c.country }.joined(separator: " and ")
            write("You became a citizen of \(c.country)! You keep your \(other.isEmpty ? "other" : other) citizenship too (dual citizenship).")
        } else {
            add("mood", -5)
            write("Your citizenship application was denied. Your visa still ends in \(v.left) year\(v.left == 1 ? "" : "s").")
        }
    }
}

// MARK: Fixed event money
extension Game {
    /// Scale a fixed event amount by the average of the local price and wage levels.
    func evm(_ v: Int) -> Int {
        let f = (Pr.col + Pr.inc) / 2
        if v == 0 || f == 1 { return v }
        let a = abs(v), u = a < 20 ? 1 : a < 100 ? 5 : a < 1000 ? 10 : a < 10000 ? 50 : 100
        return max(1, jsRound(Double(a) * f / Double(u)) * u) * (v < 0 ? -1 : 1)
    }
    func evt(_ s: String) -> String {
        var out = "", rest = Substring(s)
        while let r = rest.range(of: #"\$\d[\d,]*"#, options: .regularExpression) {
            out += rest[rest.startIndex..<r.lowerBound]
            out += Fmt.money(evm(Int(rest[r].dropFirst().replacingOccurrences(of: ",", with: "")) ?? 0)); rest = rest[r.upperBound...]
        }
        return out + rest
    }
}
