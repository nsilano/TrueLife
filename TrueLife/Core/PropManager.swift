import Foundation

public struct PropManager: Codable, Equatable {
    public var name: String, tag: String
    public var lvl: Int, pct: Int, skill: Int, since: Int
    public var found = 0, out = 0, insp = 0, repairs = 0, fee = 0, raised = 0, held = 0, care = 0
    public var dna: [Int]? = nil
}
public struct PMSet: Codable, Equatable { public var minCr = 600, markup = 0; public var auto = false }
public struct PMCand: Codable, Equatable { public var name: String, tag: String, does: String; public var lvl: Int, pct: Int, skill: Int }
public struct PMCands: Codable, Equatable { public var age: Int; public var list: [PMCand] }

/// Hire someone to run the rentals: finds tenants, handles move-outs, inspects and bills for damage, for a cut of the rent plus a yearly fee per property.
extension Game {
    static let pmTiers: [(Int, String, Int, Int, String)] = [
        (1, "Basic", 6, 55, "Finds tenants and handles move-outs."),
        (2, "Professional", 9, 75, "Also inspects every year (1 week notice) and bills tenants for damage."),
        (3, "Elite", 12, 92, "Also screens for the best tenants and keeps them happy.")]
    public static let pmCrOpts = [300, 550, 600, 650, 700, 750], pmMkOpts = [-10, 0, 5, 10, 15, 20, 30]
    public var pmTerms: PMSet { c.pmset ?? PMSet() }
    public static func pmCr(_ v: Int) -> String { v <= 300 ? "Any" : String(v) }
    public static func pmMk(_ v: Int) -> String { (v > 0 ? "+" : "") + "\(v)%" }
    func pmRent(_ p: Home) -> Int {
        let raw = Double(marketRent(p)) * (1 + Double(pmTerms.markup) / 100), s = rentStep(raw)
        return max(s, jsRound(raw / Double(s)) * s)
    }
    public func pmToggleAuto() -> Result {
        var t = pmTerms; t.auto.toggle(); c.pmset = t
        return R(t.auto ? "Your manager will adjust rents every two years to match property values." : "Your manager will leave rents alone.")
    }
    public func pmRetainer(_ lvl: Int) -> Int { Pr.px(1000 * lvl) }
    public func pmFee(_ rev: Int, _ m: PropManager) -> Int { jsRound(Double(rev) * Double(m.pct) / 100) + c.props.reduce(0) { $0 + min(pmRetainer(m.lvl), jsRound(Double($1.value) * 0.001)) } }
    public func pmCands() -> [PMCand] {
        if c.pmc == nil || c.pmc!.age != c.age {
            c.pmc = PMCands(age: c.age, list: Game.pmTiers.map { PMCand(name: fname(rnd() < 0.5 ? "male" : "female") + " " + lname(), tag: $0.1, does: $0.4, lvl: $0.0, pct: $0.2, skill: $0.3) })
        }
        return c.pmc!.list
    }
    public func pmAsk(_ kind: String, _ i: String) -> Result {
        if kind == "pmcr" || kind == "pmmk" {
            let cr = kind == "pmcr", T = pmTerms
            var info = PurchaseInfo(sid: "prop", lid: i, icon: "id", title: cr ? "Minimum Credit Score" : "Rent Markup", cat: "Property", desc: cr ? "Your manager will only accept tenants with at least this credit score. A higher bar means better tenants, but more empty months." : "How far above the market rent your manager lists your properties. Higher rents mean fewer applicants. Current tenants are raised toward it a little each year, and they won't like it.")
            info.rows = [("Now", cr ? Game.pmCr(T.minCr) : Game.pmMk(T.markup))]
            info.buttons = cr ? Game.pmCrOpts.map { (Game.pmCr($0), "pmcrset|\($0)") } : Game.pmMkOpts.map { (Game.pmMk($0), "pmmkset|\($0)") }
            info.act = "prop"
            var r = R(""); r.ask = info; return r
        }
        var info = PurchaseInfo(sid: "prop", lid: i, icon: "id", title: "", cat: "Property", desc: "")
        if kind == "pmhire" {
            let L = pmCands(); guard let k = Int(i), L.indices.contains(k) else { return NO("Pick a manager.") }
            if c.props.isEmpty { return NO("You need an investment property first.") }
            let m = L[k]
            info.title = "Hire " + m.name; info.desc = m.tag + " property manager. " + m.does
            info.rows = [("Cut of the rent", "\(m.pct)%"), ("Yearly fee per property", "Up to " + Fmt.money(pmRetainer(m.lvl)) + " (0.1% value cap)"), ("Properties managed", String(c.props.count)), ("Minimum credit score", Game.pmCr(pmTerms.minCr)), ("Rent markup", Game.pmMk(pmTerms.markup))]
            info.buttons = [("Hire " + m.name, "pmhire|" + i)]
        } else {
            guard let m = c.pm else { return NO("You have no manager.") }
            info.icon = "x"; info.title = "Let " + m.name + " go?"; info.desc = "You will have to run your rentals yourself again."
            info.buttons = [("Let them go", "pmfire|0")]
        }
        info.act = "prop"
        var r = R(""); r.ask = info; return r
    }
    public func pmHire(_ i: String) -> Result {
        let L = pmCands(); guard let k = Int(i), L.indices.contains(k) else { return NO("Pick a manager.") }
        if c.pm != nil { return NO("You already have a property manager.") }
        if c.props.isEmpty { return NO("You need an investment property first.") }
        let m = L[k]
        return act(0) {
            c.pm = PropManager(name: m.name, tag: m.tag, lvl: m.lvl, pct: m.pct, skill: m.skill, since: c.age)
            add("stress", -3)
            return R("\(m.name) is now your property manager. They keep \(m.pct)% of the rent and run your rentals.")
        }
    }
    public func pmFire() -> Result {
        guard let m = c.pm else { return NO("You have no manager.") }
        return act(0) { c.pm = nil; return R("You let \(m.name) go. The rentals are yours to run again.") }
    }
    /// The manager decides each raise: hold off if the tenant is unhappy, late, stretched or about to renew unhappy; otherwise raise by a step sized to how happy they are, never below 55 satisfaction. nil means hold.
    func pmRaise(_ t: Tenant, _ m: PropManager, _ target: Int) -> (rent: Int, hit: Int)? {
        let gap = Double(target) / Double(max(1, t.rent)) - 1
        if gap <= 0.01 { return (t.rent, 0) }
        if t.sat < 55 || t.late || (t.inc > 0 && target * 12 > Int(Double(t.inc) * 0.5)) || (t.term <= 1 && t.sat < 70) { return nil }
        var step = min(gap, (t.sat >= 80 ? 0.10 : t.sat >= 70 ? 0.06 : 0.03) * (0.7 + Double(m.skill) / 150))
        var hit = jsRound(1 + step * 40)
        while hit > t.sat - 55 && step > 0.01 { step *= 0.7; hit = jsRound(1 + step * 40) }
        if hit > t.sat - 55 { return nil }
        let rs = rentStep(Double(t.rent)), rent = max(t.rent + 1, jsRound(Double(t.rent) * (1 + step) / Double(rs)) * rs)
        return (min(rent, target), hit)
    }
    func pmStart() { if c.pm != nil { c.pm!.found = 0; c.pm!.out = 0; c.pm!.insp = 0; c.pm!.repairs = 0; c.pm!.fee = 0; c.pm!.raised = 0; c.pm!.held = 0; c.pm!.care = 0 } }
    func pmPay(_ rev: Int, _ exp: inout [FinRow]) {
        guard let m = c.pm else { return }
        let fee = pmFee(rev, m); c.pm!.fee = fee
        if fee > 0 { exp.append(FinRow(name: "Property manager", amount: fee)) }
    }
    func pmManage(_ i: Int) {
        guard let m = c.pm, c.props.indices.contains(i), c.props[i].addr != nil else { return }
        let p = c.props[i], addr = p.addr ?? "the property"
        let T = pmTerms
        if p.tn == nil && p.rented == false {
            var L = ListingForm(ref: String(i)); L.rent = pmRent(p); L.loc = p.loc ?? "quiet"
            let minImp = [30, 45, 60][m.lvl - 1]
            if rnd() < min(0.98, 0.7 + Double(m.skill) / 300) * min(1, listingChance(p, L) / 0.97) { for _ in 0..<8 {
                var t = mkCandidate(p, L)
                if t.imp >= minImp && t.cr >= T.minCr && t.crim <= (m.lvl >= 2 ? 0 : 1) {
                    let dep = (Int(L.dep) ?? 1) * L.rent; t.depHeld = dep; c.money += dep
                    c.props[i].tn = t; c.props[i].rented = true; c.props[i].insp = nil
                    c.pm!.found += 1
                    employeeLog("\(m.name) found a tenant for \(addr): \(t.p.first) \(t.p.last) at \(Fmt.money(L.rent)) a month.")
                    break
                }
            } }
            if c.props[i].tn == nil { employeeLog("\(m.name) could not find a suitable tenant for \(addr).") }
        }
        guard c.props[i].tn != nil else { return }
        if m.lvl >= 2 {
            let pen = m.lvl >= 3 ? 80 : 65, t0 = c.props[i].tn!
            if let cd = c.props[i].cond, cd < pen, t0.sat < 75 {
                let cost = maintCost(c.props[i]); c.money -= cost; c.props[i].cond = min(100, cd + ri(6, 12)); c.props[i].tn!.sat = clamp(t0.sat + 3); c.pm!.care += 1
                employeeLog("\(m.name) arranged maintenance at \(addr) for \(Fmt.money(cost)).")
            } else if t0.sat < 65 { c.money -= Pr.px(200); c.props[i].tn!.sat = clamp(t0.sat + ri(2, 4)); c.pm!.care += 1; employeeLog("\(m.name) addressed tenant concerns at \(addr) for \(Fmt.money(Pr.px(200))).") }
        }
        if T.auto {
            if c.props[i].pmAdj == nil { c.props[i].pmAdj = c.age }
            else if c.age - c.props[i].pmAdj! >= 2 {
                let target = pmRent(c.props[i]), t = c.props[i].tn!
                if let d = pmRaise(t, m, target) {
                    if d.rent > t.rent {
                        c.props[i].pmAdj = c.age
                        c.props[i].tn!.rent = d.rent; c.props[i].tn!.sat = clamp(t.sat - d.hit); c.pm!.raised += 1
                        employeeLog("\(m.name) raised the rent at \(addr) to \(Fmt.money(d.rent)) a month." + (d.rent < target ? " They kept it gradual so \(t.p.first) would stay happy." : ""))
                    } else { c.props[i].pmAdj = c.age }
                } else { c.pm!.held += 1; employeeLog("\(m.name) held off raising rent at \(addr) to protect tenant retention.") }
            }
        }
        if m.lvl >= 3 { c.props[i].tn!.sat = clamp(c.props[i].tn!.sat + ri(0, 2)) }
        if m.lvl >= 2 && c.props[i].insp != c.age {
            c.props[i].insp = c.age; c.pm!.insp += 1
            c.props[i].tn!.sat = clamp(c.props[i].tn!.sat + 1)
            if rnd() < 0.15 {
                let t = c.props[i].tn!
                let dmg = max(Pr.px(300), jsRound(Double(p.value) * Double(ri(5, 20)) / 10000)), pays = ch(t.sat >= 50 ? 0.7 : 0.5)
                if !pays { c.money -= dmg }
                c.props[i].tn!.sat = clamp(t.sat - 4)
                if let cd = c.props[i].cond { c.props[i].cond = min(100, cd + ri(8, 14)) }
                c.pm!.repairs += 1
                employeeLog("\(m.name) found damage at \(addr) and had it fixed. \(t.p.first) \(pays ? "paid for it" : "refused to pay, so you covered " + Fmt.money(dmg)).")
            } else { employeeLog("\(m.name) inspected \(addr) and found no damage.") }
        }
    }
    func pmVacate(_ i: Int, lvl: String, dmg: Int, dep: Int, pre: Int, first n: String, addr: String) {
        guard let m = c.pm else { return }
        c.pm!.out += 1
        func fixc() { if let cd = c.props[i].cond { c.props[i].cond = max(cd, min(100, pre - ri(0, 4))) } }
        var t = ""
        if lvl == "clean" { c.money -= dep; t = "\(m.name) handled \(n) moving out of \(addr). The place was fine and the deposit went back." }
        else if lvl == "minor" { let used = min(dep, dmg); c.money -= dep - used + dmg; fixc(); t = "\(m.name) handled \(n) moving out of \(addr), and charged \(Fmt.money(used)) of the deposit for repairs. The repairs cost \(Fmt.money(dmg))." }
        else { c.money -= max(dmg, dep); fixc(); t = "\(m.name) handled \(n) moving out of \(addr). The place was wrecked: the deposit went toward the \(Fmt.money(dmg)) repairs." }
        employeeLog(t)
    }
}
