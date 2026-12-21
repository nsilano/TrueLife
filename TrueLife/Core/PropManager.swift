import Foundation

public struct PropManager: Codable, Equatable {
    public var name: String, tag: String
    public var lvl: Int, pct: Int, skill: Int, since: Int
    public var found = 0, out = 0, insp = 0, repairs = 0, fee = 0
}
public struct PMCand: Codable, Equatable { public var name: String, tag: String, does: String; public var lvl: Int, pct: Int, skill: Int }
public struct PMCands: Codable, Equatable { public var age: Int; public var list: [PMCand] }

/// Hire someone to run the rentals: finds tenants, handles move-outs, inspects and bills for damage, for a cut of the rent plus a yearly fee per property.
extension Game {
    static let pmTiers: [(Int, String, Int, Int, String)] = [
        (1, "Basic", 6, 55, "Finds tenants and handles move-outs."),
        (2, "Professional", 9, 75, "Also inspects every year (1 week notice) and bills tenants for damage."),
        (3, "Elite", 12, 92, "Also screens for the best tenants and keeps them happy.")]
    public func pmRetainer(_ lvl: Int) -> Int { Pr.px(1000 * lvl) }
    public func pmFee(_ rev: Int, _ m: PropManager) -> Int { jsRound(Double(rev) * Double(m.pct) / 100) + c.props.count * pmRetainer(m.lvl) }
    public func pmCands() -> [PMCand] {
        if c.pmc == nil || c.pmc!.age != c.age {
            c.pmc = PMCands(age: c.age, list: Game.pmTiers.map { PMCand(name: fname(rnd() < 0.5 ? "male" : "female") + " " + lname(), tag: $0.1, does: $0.4, lvl: $0.0, pct: $0.2, skill: $0.3) })
        }
        return c.pmc!.list
    }
    public func pmAsk(_ kind: String, _ i: String) -> Result {
        var info = PurchaseInfo(sid: "prop", lid: i, icon: "id", title: "", cat: "Property", desc: "")
        if kind == "pmhire" {
            let L = pmCands(); guard let k = Int(i), L.indices.contains(k) else { return NO("Pick a manager.") }
            if c.props.isEmpty { return NO("You need an investment property first.") }
            let m = L[k]
            info.title = "Hire " + m.name; info.desc = m.tag + " property manager. " + m.does
            info.rows = [("Cut of the rent", "\(m.pct)%"), ("Yearly fee per property", Fmt.money(pmRetainer(m.lvl))), ("Properties managed", String(c.props.count))]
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
    func pmStart() { if c.pm != nil { c.pm!.found = 0; c.pm!.out = 0; c.pm!.insp = 0; c.pm!.repairs = 0; c.pm!.fee = 0 } }
    func pmPay(_ rev: Int, _ exp: inout [FinRow]) {
        guard let m = c.pm else { return }
        let fee = pmFee(rev, m); c.pm!.fee = fee
        if fee > 0 { exp.append(FinRow(name: "Property manager", amount: fee)) }
    }
    func pmManage(_ i: Int) {
        guard let m = c.pm, c.props.indices.contains(i), c.props[i].addr != nil else { return }
        let p = c.props[i], addr = p.addr ?? "the property"
        if p.tn == nil && p.rented == false && rnd() < 0.5 + Double(m.skill) / 200 {
            var L = ListingForm(ref: String(i)); L.rent = marketRent(p); L.loc = p.loc ?? "quiet"
            let minImp = [30, 45, 60][m.lvl - 1]
            for _ in 0..<3 {
                var t = mkCandidate(p, L)
                if t.imp >= minImp && t.crim <= (m.lvl >= 2 ? 0 : 1) {
                    let dep = (Int(L.dep) ?? 1) * L.rent; t.depHeld = dep; c.money += dep
                    c.props[i].tn = t; c.props[i].rented = true; c.props[i].insp = nil
                    c.pm!.found += 1
                    write("\(m.name) found a tenant for \(addr): \(t.p.first) \(t.p.last) at \(Fmt.money(L.rent)) a month.")
                    break
                }
            }
        }
        guard c.props[i].tn != nil else { return }
        if m.lvl >= 3 { c.props[i].tn!.sat = clamp(c.props[i].tn!.sat + ri(0, 2)) }
        if m.lvl >= 2 && c.props[i].insp != c.age {
            c.props[i].insp = c.age; c.pm!.insp += 1
            c.props[i].tn!.sat = clamp(c.props[i].tn!.sat + 1)
            if rnd() < 0.15 {
                let t = c.props[i].tn!
                let dmg = max(Pr.px(300), jsRound(Double(p.value) * Double(ri(2, 8)) / 1000)), pays = ch(t.sat >= 50 ? 0.7 : 0.5)
                if !pays { c.money -= dmg }
                c.props[i].tn!.sat = clamp(t.sat - 4)
                if let cd = c.props[i].cond { c.props[i].cond = min(100, cd + ri(8, 14)) }
                c.pm!.repairs += 1
                write("\(m.name) found damage at \(addr) and had it fixed. \(t.p.first) \(pays ? "paid for it" : "refused to pay, so you covered " + Fmt.money(dmg)).")
            }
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
        write(t)
    }
}
