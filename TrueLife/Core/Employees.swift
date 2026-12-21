import Foundation

public struct Employee: Codable, Equatable {
    public var name: String
    public var paidAge: Int
    public var trips = 0, posts = 0, invested = 0, services = 0
    public var socialAge: Int? = nil, investAge: Int? = nil
}

public struct EmployeeRole {
    public let title: String, salary: Int, fee: Int, icon: String, art: String, desc: String
}

extension Game {
    public static let staffRoles = ["pilot", "finance", "social", "captain", "mechanic"]
    public static let staffCatalog: [String: EmployeeRole] = [
        "pilot": .init(title: "Private Pilot", salary: 75000, fee: 2500, icon: "plane", art: "license_pilot", desc: "A licensed pilot stays on standby for your aircraft. Pay a separate service fee each time they fly you."),
        "finance": .init(title: "Finance Manager", salary: 3000, fee: 0, icon: "chart", art: "growth_green", desc: "Invests 10% of cash above $50,000 (local equivalent) after yearly bills. Investment returns are not guaranteed."),
        "social": .init(title: "Social Media Manager", salary: 12000, fee: 0, icon: "phone", art: "social_post", desc: "Schedules up to three posts per existing account yearly, within your post limit. Eligible accounts earn normal platform payouts."),
        "captain": .init(title: "Boat Captain", salary: 40000, fee: 1000, icon: "vehicle", art: "license_boat", desc: "A licensed captain stays on standby for your boats. Pay a separate service fee on each outing."),
        "mechanic": .init(title: "Fleet Mechanic", salary: 10000, fee: 0, icon: "wrench", art: "vehicle_repair", desc: "Services owned cars below 85 condition each year, including stored cars, when you can afford the usual maintenance fee.")
    ]
    public func employee(_ k: String) -> Employee? { c.staff?[k] }
    public func staffSalary(_ k: String) -> Int { Pr.px(Game.staffCatalog[k]?.salary ?? 0) }
    public func staffFee(_ k: String) -> Int { Pr.px(Game.staffCatalog[k]?.fee ?? 0) }
    public func staffRole(_ g: GarageItem) -> String { g.kind == "boat" ? "captain" : "pilot" }
    public var staffCount: Int { (c.staff?.count ?? 0) + (c.pm == nil ? 0 : 1) }

    public func staffHire(_ k: String) -> Result {
        guard let d = Game.staffCatalog[k], c.age >= 18, c.prison == nil else { return NO("You can't hire employees right now.") }
        guard employee(k) == nil else { return NO("You already employ someone in this role.") }
        let cost = staffSalary(k)
        guard c.money >= cost else { return NO("You need \(Fmt.money(cost)) for the first year's salary.") }
        return act(0) {
            let m = Employee(name: fname(ch(0.5) ? "male" : "female") + " " + lname(), paidAge: c.age)
            c.money -= cost
            if c.staff == nil { c.staff = [:] }
            c.staff?[k] = m
            return R("You hired \(m.name) as your \(d.title.lowercased()). You paid \(Fmt.money(cost)) for the first year.")
        }
    }
    public func staffFire(_ k: String) -> Result {
        guard let m = employee(k) else { return NO("You don't employ anyone in this role.") }
        return act(0) { c.staff?.removeValue(forKey: k); return R("You let \(m.name) go.") }
    }
    public func staffAsk(_ k: String, fire: Bool) -> Result {
        guard let d = Game.staffCatalog[k], !fire || employee(k) != nil else { return NO("Pick an employee.") }
        var p = PurchaseInfo(sid: "staff", lid: k, icon: d.icon, title: fire ? "Let \(employee(k)?.name ?? "") go?" : "Hire \(d.title)", cat: "Employees", desc: fire ? "Their services stop immediately. Salary already paid is not refunded." : d.desc)
        p.art = d.art; p.act = "staff"
        if !fire { p.rows = [("Yearly salary", Fmt.money(staffSalary(k)))]; if d.fee > 0 { p.rows.append(("Per trip", Fmt.money(staffFee(k)))) } }
        p.buttons = [(fire ? "Let them go" : "Hire", k + "|" + (fire ? "fire" : "hire"))]
        var r = R(""); r.ask = p; return r
    }
    func staffRenew(_ exp: inout [FinRow]) {
        var cash = c.money
        for k in Game.staffRoles {
            guard var m = employee(k), m.paidAge != c.age, let d = Game.staffCatalog[k] else { continue }
            let salary = staffSalary(k)
            if cash < salary { write("\(m.name) left because you couldn't pay their salary."); c.staff?.removeValue(forKey: k); continue }
            cash -= salary; exp.append(FinRow(name: d.title + " salary", amount: salary))
            m.paidAge = c.age; m.trips = 0; m.posts = 0; m.invested = 0; m.services = 0; c.staff?[k] = m
        }
    }
    func staffSocial() {
        guard var m = employee("social"), c.prison == nil, m.socialAge != c.age else { return }
        socEnsure(); var n = 0
        for pid in Game.platOrder {
            guard var a = socAcc(pid) else { continue }
            let count = min(3, postsLeft(pid))
            a.yp += count; a.posts += count; c.social.acc?[pid] = a; n += count
        }
        c.social.posts += n; m.posts = n; m.socialAge = c.age; c.staff?["social"] = m
        if n > 0 { write("\(m.name) scheduled \(n) posts across your social media accounts.") }
    }
    func staffInvest() {
        guard var m = employee("finance"), m.investAge != c.age else { return }
        let n = max(0, Int(floor(Double(c.money - Pr.px(50000)) * 0.1)))
        m.investAge = c.age; m.invested = n; c.staff?["finance"] = m
        if n > 0 { c.money -= n; c.invest += n; write("\(m.name) invested \(Fmt.money(n)) from your surplus cash.") }
    }
    func staffService(_ k: inout Car, _ exp: inout [FinRow]) {
        guard var m = employee("mechanic"), !k.isStolen, k.cond < 85 else { return }
        let cost = carMaintCost(k)
        guard c.money - exp.reduce(0, { $0 + $1.amount }) >= cost else { return }
        exp.append(FinRow(name: "Fleet mechanic service", amount: cost)); k.cond = min(100, k.cond + ri(12, 22)); m.services += 1; c.staff?["mechanic"] = m
    }
    public func garageTripAsk(_ i: Int) -> Result {
        guard c.garage.indices.contains(i) else { return NO("Pick a vehicle.") }
        let g = c.garage[i], k = staffRole(g), m = employee(k), fuel = max(50, jsRound(Double(g.value) * 0.002))
        var p = PurchaseInfo(sid: "staff", lid: String(i), icon: Game.staffCatalog[k]!.icon, title: k == "pilot" ? "Private flight" : "Boat outing", cat: "Vehicle", desc: "Take your \(g.name) out for the day.")
        p.act = "staffride"; p.rows = [("Fuel", Fmt.money(fuel))]
        if c.lic[k == "pilot" ? "pilot" : "boat"] == true { p.buttons.append(("Operate it yourself", "\(i)|self")) }
        if let m = m { p.rows += [("Crew fee", Fmt.money(staffFee(k))), ("Total with crew", Fmt.money(fuel + staffFee(k)))]; p.buttons.append(("Go with \(m.name)", "\(i)|staff")) }
        guard !p.buttons.isEmpty else { return NO("You need the appropriate license or a hired \(Game.staffCatalog[k]!.title.lowercased()).") }
        var r = R(""); r.ask = p; return r
    }
}
