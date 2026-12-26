import Foundation

public struct Employee: Codable, Equatable {
    public var name: String
    public var paidAge: Int
    public var trips = 0, posts = 0, invested = 0, services = 0
    public var terms: [String: String]? = nil
    public var serviceSpent: Int? = nil
    public var certs: [String]? = nil
    public var paidSalary: Int? = nil
    public var socialAge: Int? = nil, investAge: Int? = nil
    public var dna: [Int]? = nil
}

public struct PilotProfile {
    public let captain: Int, firstOfficer: Int, overhead: Int, training: Int, fee: Int
    public var salary: Int { captain + firstOfficer + overhead }
    public var crew: Int { firstOfficer > 0 ? 2 : 1 }
}

public struct EmployeeRole {
    public let title: String, salary: Int, fee: Int, icon: String, art: String?, desc: String
}

extension Game {
    public static let staffRoles = ["pilot", "finance", "social", "captain", "mechanic"]
    public static let staffCatalog: [String: EmployeeRole] = [
        "pilot": .init(title: "Private Pilot", salary: 100000, fee: 0, icon: "plane", art: "license_pilot", desc: "Annual compensation is based on your highest-cost certification. Each aircraft model needs its own certification and flight fee; larger aircraft may require two pilots."),
        "finance": .init(title: "Finance Manager", salary: 3000, fee: 0, icon: "chart", art: "growth_green", desc: "Invests surplus cash after yearly bills according to your terms. Investment returns are not guaranteed."),
        "social": .init(title: "Social Media Manager", salary: 12000, fee: 0, icon: "phone", art: "social_post", desc: "Schedules posts on existing accounts according to your terms, within platform limits. Eligible accounts earn normal platform payouts."),
        "captain": .init(title: "Boat Captain", salary: 40000, fee: 1000, icon: "vehicle", art: "license_boat", desc: "A licensed captain stays on standby for your boats. Pay a separate service fee on each outing."),
        "mechanic": .init(title: "Fleet Mechanic", salary: 10000, fee: 0, icon: "wrench", art: "vehicle_repair", desc: "Services owned cars according to your condition threshold and budget.")
    ]
    public func employee(_ k: String) -> Employee? { c.staff?[k] }
    static let pilotTypes: [String: PilotProfile] = [
        // older saves keep the earlier made-up model names below
        "Cessna 152": .init(captain: 55000, firstOfficer: 0, overhead: 28000, training: 6500, fee: 2000),
        "Piper PA-28 Cherokee": .init(captain: 60000, firstOfficer: 0, overhead: 32000, training: 8000, fee: 2400),
        "Cessna 172 Skyhawk": .init(captain: 65000, firstOfficer: 0, overhead: 35000, training: 8500, fee: 2500),
        "Cessna 182 Skylane": .init(captain: 75000, firstOfficer: 0, overhead: 32000, training: 10000, fee: 2700),
        "Cirrus SR22": .init(captain: 95000, firstOfficer: 0, overhead: 30000, training: 12000, fee: 3000),
        "Beechcraft Bonanza G36": .init(captain: 100000, firstOfficer: 0, overhead: 32000, training: 13000, fee: 3200),
        "Cessna 208 Caravan": .init(captain: 130000, firstOfficer: 0, overhead: 50000, training: 25000, fee: 5000),
        "Pilatus PC-12 NGX": .init(captain: 140000, firstOfficer: 0, overhead: 52000, training: 28000, fee: 5500),
        "HondaJet Elite II": .init(captain: 141000, firstOfficer: 0, overhead: 54000, training: 35000, fee: 6000),
        "Embraer Phenom 300E": .init(captain: 150000, firstOfficer: 0, overhead: 58000, training: 40000, fee: 6500),
        "Cessna Citation Latitude": .init(captain: 180000, firstOfficer: 60000, overhead: 80000, training: 50000, fee: 7500),
        "Learjet 75": .init(captain: 190000, firstOfficer: 80000, overhead: 95000, training: 60000, fee: 8000),
        "Gulfstream G280": .init(captain: 220000, firstOfficer: 110000, overhead: 115000, training: 75000, fee: 8500),
        "Bombardier Challenger 350": .init(captain: 225000, firstOfficer: 110000, overhead: 115000, training: 75000, fee: 9000),
        "Gulfstream G500": .init(captain: 260000, firstOfficer: 115000, overhead: 125000, training: 90000, fee: 10000),
        "Gulfstream G650ER": .init(captain: 350000, firstOfficer: 125000, overhead: 145000, training: 120000, fee: 12000),
        "Bombardier Global 7500": .init(captain: 355000, firstOfficer: 125000, overhead: 148000, training: 125000, fee: 12500),
        "Gulfstream G700": .init(captain: 355000, firstOfficer: 125000, overhead: 148000, training: 125000, fee: 12500),
        "Boeing 737 BBJ": .init(captain: 400000, firstOfficer: 200000, overhead: 180000, training: 150000, fee: 16000),
        "Boeing 787 Dreamliner": .init(captain: 480000, firstOfficer: 250000, overhead: 220000, training: 190000, fee: 22000),
        "Boeing 747-8 Intercontinental": .init(captain: 550000, firstOfficer: 300000, overhead: 260000, training: 240000, fee: 28000),
        "Skylark Trainer": .init(captain: 65000, firstOfficer: 0, overhead: 35000, training: 8500, fee: 2500),
        "Cirrus-style Cruiser": .init(captain: 95000, firstOfficer: 0, overhead: 30000, training: 12000, fee: 3000),
        "Aerowing Turboprop": .init(captain: 130000, firstOfficer: 0, overhead: 50000, training: 25000, fee: 5000),
        "Nimbus Light Jet": .init(captain: 141000, firstOfficer: 0, overhead: 54000, training: 35000, fee: 6000),
        "Falcon-class Business Jet": .init(captain: 220000, firstOfficer: 110000, overhead: 115000, training: 75000, fee: 8500),
        "Long-Range Jet": .init(captain: 350000, firstOfficer: 125000, overhead: 145000, training: 120000, fee: 12000),
        "Promo Blimp": .init(captain: 120000, firstOfficer: 65000, overhead: 75000, training: 45000, fee: 6500),
        "Robin Light Helicopter": .init(captain: 100000, firstOfficer: 0, overhead: 40000, training: 18000, fee: 3500),
        "Gryphon Executive Chopper": .init(captain: 165000, firstOfficer: 0, overhead: 60000, training: 40000, fee: 6500),
        "Rescue Rotor": .init(captain: 130000, firstOfficer: 0, overhead: 50000, training: 30000, fee: 5000)
    ]
    public func pilotProfile(_ name: String) -> PilotProfile { Game.pilotTypes[name] ?? .init(captain: 130000, firstOfficer: 0, overhead: 50000, training: 25000, fee: 5000) }
    public var pilotModels: [String] {
        var seen = Set<String>()
        return c.garage.filter { $0.kind == "plane" || $0.kind == "heli" }.map { $0.name }.filter { seen.insert($0).inserted }
    }
    public func pilotCertified(_ name: String) -> Bool { employee("pilot")?.certs?.contains(name) == true }
    func pilotRawSalary(_ certs: [String]? = nil) -> Int { max(Game.staffCatalog["pilot"]!.salary, (certs ?? employee("pilot")?.certs ?? []).map { pilotProfile($0).salary }.max() ?? 0) }
    public func staffSalary(_ k: String) -> Int { Pr.px(k == "pilot" ? pilotRawSalary() : (Game.staffCatalog[k]?.salary ?? 0)) }
    public func staffFee(_ k: String, _ g: GarageItem? = nil) -> Int { Pr.px(k == "pilot" && g != nil ? pilotProfile(g!.name).fee : (Game.staffCatalog[k]?.fee ?? 0)) }
    public func staffQualified(_ g: GarageItem) -> Bool { employee(staffRole(g)) != nil && (staffRole(g) != "pilot" || pilotCertified(g.name)) }
    public func pilotTrainCosts(_ name: String) -> (training: Int, uplift: Int, salary: Int, total: Int, raw: Int) {
        let m = employee("pilot"), raw = pilotRawSalary((m?.certs ?? []) + [name])
        let training = Pr.px(pilotProfile(name).training), uplift = Pr.px(max(0, raw - (m?.paidSalary ?? 75000)))
        return (training, uplift, Pr.px(raw), training + uplift, raw)
    }
    public func pilotTrainAsk(_ name: String) -> Result {
        guard employee("pilot") != nil, pilotModels.contains(name), !pilotCertified(name) else { return NO("Choose an owned aircraft your pilot is not certified for.") }
        let t = pilotTrainCosts(name), crew = pilotProfile(name).crew
        var p = PurchaseInfo(sid: "staff", lid: name, icon: "plane", title: name, cat: "Pilot Training", desc: "Train and certify your crew for this aircraft model. " + (crew == 2 ? "Includes a qualified second pilot. " : "") + "The flight is not included.")
        p.act = "pilottrain"
        p.rows = [("Certification", Fmt.money(t.training)), ("Payroll increase this year", Fmt.money(t.uplift)), ("New annual compensation", Fmt.money(t.salary)), ("Total due", Fmt.money(t.total))]
        p.buttons = [("Pay and train", name)]
        var r = R(""); r.ask = p; return r
    }
    public func pilotTrain(_ name: String) -> Result {
        guard var m = employee("pilot"), c.age >= 18, c.prison == nil, pilotModels.contains(name), !pilotCertified(name) else { return NO("Choose an owned aircraft your pilot is not certified for.") }
        let t = pilotTrainCosts(name)
        guard c.money >= t.total else { return NO("Training and the salary adjustment cost \(Fmt.money(t.total)).") }
        return act(0) {
            c.money -= t.total; m.certs = (m.certs ?? []) + [name]; m.paidSalary = t.raw; c.staff?["pilot"] = m
            return R(m.name + " completed certification for the " + name + ". Your crew can now fly it.")
        }
    }
    public func staffRole(_ g: GarageItem) -> String { g.kind == "boat" ? "captain" : "pilot" }
    public var staffCount: Int { (c.staff?.count ?? 0) + (c.pm == nil ? 0 : 1) }

    public func staffHire(_ k: String, cert: String? = nil) -> Result {
        guard let d = Game.staffCatalog[k], c.age >= 18, c.prison == nil else { return NO("You can't hire employees right now.") }
        guard employee(k) == nil else { return NO("You already employ someone in this role.") }
        if let cert, k != "pilot" || !pilotModels.contains(cert) { return NO("Pick an owned aircraft.") }
        let cost = cert.map { Pr.px(pilotRawSalary([$0])) } ?? staffSalary(k)
        guard c.money >= cost else { return NO("You need \(Fmt.money(cost)) for the first year's salary.") }
        return act(0) {
            var m = Employee(name: fname(ch(0.5) ? "male" : "female") + " " + lname(), paidAge: c.age)
            if k == "pilot" { m.certs = cert.map { [$0] } ?? []; m.paidSalary = pilotRawSalary(m.certs) }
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
    public func staffAsk(_ k: String, fire: Bool, cert: String? = nil) -> Result {
        guard let d = Game.staffCatalog[k], !fire || employee(k) != nil else { return NO("Pick an employee.") }
        if let cert, k != "pilot" || !pilotModels.contains(cert) { return NO("Pick an owned aircraft.") }
        var p = PurchaseInfo(sid: "staff", lid: k, icon: d.icon, title: fire ? "Let \(employee(k)?.name ?? "") go?" : "Hire \(d.title)", cat: "Employees", desc: fire ? "Their services stop immediately. Salary already paid is not refunded." : (cert.map { "Recruit a crew already certified on the " + $0 + "." } ?? d.desc))
        p.art = d.art; p.act = "staff"
        if !fire {
            if let cert {
                let profile = pilotProfile(cert)
                p.rows = [("Captain base pay", Fmt.money(Pr.px(profile.captain)))]
                if profile.firstOfficer > 0 {
                    p.rows.append(("First officer base pay", Fmt.money(Pr.px(profile.firstOfficer))))
                }
                p.rows += [
                    ("Taxes, benefits & recurrent training", Fmt.money(Pr.px(profile.overhead))),
                    ("Annual crew cost", Fmt.money(Pr.px(profile.salary))),
                    ("Per flight", Fmt.money(Pr.px(profile.fee)))
                ]
            } else {
                p.rows = [("Yearly salary", Fmt.money(staffSalary(k)))]
                if d.fee > 0 { p.rows.append(("Per trip", Fmt.money(staffFee(k)))) }
            }
        }
        p.buttons = [(fire ? "Let them go" : "Hire", k + "|" + (fire ? "fire" : "hire" + (cert.map { "|" + $0 } ?? "")))]
        var r = R(""); r.ask = p; return r
    }
    func staffRenew(_ exp: inout [FinRow]) {
        var cash = c.money
        for k in Game.staffRoles {
            guard var m = employee(k), m.paidAge != c.age, let d = Game.staffCatalog[k] else { continue }
            let salary = staffSalary(k)
            if cash < salary { employeeLog("\(m.name) left because you couldn't pay their salary."); c.staff?.removeValue(forKey: k); continue }
            cash -= salary; exp.append(FinRow(name: d.title + " salary", amount: salary))
            m.paidAge = c.age; if k == "pilot" { m.paidSalary = pilotRawSalary() }; m.trips = 0; m.posts = 0; m.invested = 0; m.services = 0; m.serviceSpent = 0; c.staff?[k] = m
        }
    }
    func staffSocial() {
        guard var m = employee("social"), c.prison == nil, m.socialAge != c.age else { return }
        socEnsure(); var n = 0
        for pid in Game.platOrder {
            guard var a = socAcc(pid), (staffTerm("social","scope") == "all" || staffTerm("social","scope") == pid), a.f >= staffTermInt("social","minFollowers") else { continue }
            let count = min(staffTermInt("social","posts"), postsLeft(pid))
            a.yp += count; a.posts += count; c.social.acc?[pid] = a; n += count
        }
        c.social.posts += n; m.posts = n; m.socialAge = c.age; c.staff?["social"] = m
        if n > 0 { employeeLog("\(m.name) scheduled \(n) posts across your social media accounts.") }
    }
    func staffInvest() {
        guard var m = employee("finance"), m.investAge != c.age else { return }
        let cap = staffTermInt("finance","investCap")
        let n = min(cap > 0 ? Pr.px(cap) : Int.max, max(0, Int(floor(Double(c.money - Pr.px(staffTermInt("finance","reserve"))) * (Double(staffTermInt("finance","investPercent")) / 100)))))
        m.investAge = c.age; m.invested = n; c.staff?["finance"] = m
        if n > 0 { c.money -= n; c.invest += n; employeeLog("\(m.name) invested \(Fmt.money(n)) from your surplus cash.") }
    }
    func staffTargetServiceCost(_ k: Car, _ gain: Int) -> Int {
        min(carRepairCost(k), max(120, Int(ceil(Double(carMaintCost(k)) * Double(gain) / 17))))
    }
    func staffService(_ k: inout Car, _ exp: inout [FinRow]) {
        guard var m = employee("mechanic"), !k.isStolen, !k.isStored || staffTerm("mechanic","stored") == "yes" else { return }
        let target = staffTermInt("mechanic","target"), before = k.cond
        guard before < (target > 0 ? target : staffTermInt("mechanic","threshold")) else { return }
        var cost = carMaintCost(k), gain = 0
        if target > 0 {
            gain = target - before
            while gain > 0 && !staffMaintenanceAllowed("mechanic",staffTargetServiceCost(k,gain),exp) { gain -= 1 }
            guard gain > 0 else {
                employeeLog("\(m.name) could not service your \(k.name) to \(target)% because of available cash or the maintenance budget.")
                return
            }
            cost = staffTargetServiceCost(k,gain)
        } else {
            guard staffMaintenanceAllowed("mechanic",cost,exp) else { return }
            gain = ri(12,22)
        }
        exp.append(FinRow(name: "Fleet mechanic service", amount: cost)); k.cond = min(100,before + gain)
        m.services += 1; m.serviceSpent = (m.serviceSpent ?? 0) + cost; c.staff?["mechanic"] = m
        if target > 0 {
            employeeLog("\(m.name) serviced your \(k.name) from \(before)% to \(k.cond)% for \(Fmt.money(cost))." + (k.cond < target ? " Target \(target)% was limited by available cash or the maintenance budget." : ""))
        } else { employeeLog("\(m.name) serviced your \(k.name) for \(Fmt.money(cost)).") }
    }
    public func garageTripAsk(_ i: Int) -> Result {
        guard c.garage.indices.contains(i) else { return NO("Pick a vehicle.") }
        let g = c.garage[i], k = staffRole(g), m = employee(k), fuel = max(50, jsRound(Double(g.value) * 0.002))
        if k == "pilot", m != nil, !pilotCertified(g.name), c.lic["pilot"] != true { return pilotTrainAsk(g.name) }
        var p = PurchaseInfo(sid: "staff", lid: String(i), icon: Game.staffCatalog[k]!.icon, title: k == "pilot" ? "Private flight" : "Boat outing", cat: "Vehicle", desc: "Take your \(g.name) out for the day.")
        p.act = "staffride"; p.rows = [("Fuel", Fmt.money(fuel))]
        if c.lic[k == "pilot" ? "pilot" : "boat"] == true { p.buttons.append(("Operate it yourself", "\(i)|self")) }
        let stop = staffQualified(g) ? staffTripStop(k,fuel + staffFee(k,g)) : nil
        if let stop { p.desc += " " + stop }
        if let m = m, staffQualified(g), stop == nil { p.rows += [("Crew fee", Fmt.money(staffFee(k,g))), ("Total with crew", Fmt.money(fuel + staffFee(k,g)))]; p.buttons.append(("Go with \(m.name)", "\(i)|staff")) }
        if k == "pilot", m != nil, !pilotCertified(g.name) { p.desc += " Your pilot needs certification before they can fly it." }
        guard !p.buttons.isEmpty else { return NO(stop ?? "You need the appropriate license or a hired \(Game.staffCatalog[k]!.title.lowercased()).") }
        var r = R(""); r.ask = p; return r
    }
}

public struct EmployeeTerm {
    public let key: String, title: String, desc: String, base: String, values: [String], format: String
}

extension Game {
    static let employeeTerms: [String: [EmployeeTerm]] = [
        "social": [
            .init(key: "posts", title: "Posts per account", desc: "Maximum automatic posts per account each year, within normal platform limits.", base: "3", values: ["0", "1", "2", "3", "4", "6"], format: "posts"),
            .init(key: "scope", title: "Managed accounts", desc: "Choose which existing platform accounts your manager handles.", base: "all", values: ["all", "instagram", "tiktok", "twitter", "youtube", "facebook", "snapchat"], format: "platform"),
            .init(key: "minFollowers", title: "Minimum followers", desc: "Only schedule posts on accounts with at least this many real followers.", base: "0", values: ["0", "100", "1000", "10000", "100000"], format: "followers")
        ],
        "finance": [
            .init(key: "reserve", title: "Cash reserve", desc: "Keep this amount available after annual bills before investing.", base: "50000", values: ["10000", "50000", "100000", "250000", "1000000"], format: "money"),
            .init(key: "investPercent", title: "Investment allocation", desc: "Invest this share of cash above your reserve.", base: "10", values: ["0", "5", "10", "20", "30"], format: "percent"),
            .init(key: "investCap", title: "Annual investment cap", desc: "Maximum amount your manager may invest each year.", base: "0", values: ["0", "10000", "50000", "250000", "1000000"], format: "limitMoney")
        ],
        "mechanic": [
            .init(key: "target", title: "Target condition", desc: "Maintain each eligible car at this condition on age-up, as funds allow. Routine service uses the Service below setting.", base: "0", values: ["0", "70", "80", "85", "90", "95", "100"], format: "target"),
            .init(key: "threshold", title: "Service below", desc: "Routine service only: automatically service cars below this condition when no target is set.", base: "85", values: ["0", "70", "85", "95"], format: "condition"),
            .init(key: "serviceBudget", title: "Annual service budget", desc: "Maximum total delegated maintenance spending each year.", base: "0", values: ["0", "1000", "5000", "25000", "100000"], format: "limitMoney"),
            .init(key: "stored", title: "Stored cars", desc: "Include cars in long-term storage in automatic service.", base: "yes", values: ["yes", "no"], format: "toggle")
        ],
        "pilot": [
            .init(key: "tripLimit", title: "Annual trip limit", desc: "Maximum crew-operated outings or private round trips each year.", base: "0", values: ["0", "1", "3", "5", "10", "20"], format: "limitCount"),
            .init(key: "tripBudget", title: "Per-trip budget", desc: "Maximum fuel and crew fees per outing or private round trip.", base: "0", values: ["0", "10000", "50000", "100000", "250000", "1000000"], format: "limitMoney"),
            .init(key: "threshold", title: "Service below", desc: "Authorize preventive maintenance on qualified vehicles below this condition.", base: "0", values: ["0", "70", "85", "95"], format: "condition"),
            .init(key: "serviceBudget", title: "Annual service budget", desc: "Maximum total delegated maintenance spending each year.", base: "0", values: ["0", "10000", "50000", "100000", "250000", "1000000"], format: "limitMoney")
        ],
        "captain": [
            .init(key: "tripLimit", title: "Annual trip limit", desc: "Maximum crew-operated outings or private round trips each year.", base: "0", values: ["0", "1", "3", "5", "10", "20"], format: "limitCount"),
            .init(key: "tripBudget", title: "Per-trip budget", desc: "Maximum fuel and crew fees per outing or private round trip.", base: "0", values: ["0", "1000", "5000", "25000", "100000", "500000"], format: "limitMoney"),
            .init(key: "threshold", title: "Service below", desc: "Authorize preventive maintenance on qualified vehicles below this condition.", base: "0", values: ["0", "70", "85", "95"], format: "condition"),
            .init(key: "serviceBudget", title: "Annual service budget", desc: "Maximum total delegated maintenance spending each year.", base: "0", values: ["0", "1000", "5000", "25000", "100000", "500000"], format: "limitMoney")
        ]
    ]
    public func staffTermDefs(_ k: String) -> [EmployeeTerm] { Game.employeeTerms[k] ?? [] }
    public func staffTerm(_ k: String, _ key: String) -> String {
        guard let d = staffTermDefs(k).first(where: { $0.key == key }) else { return "" }
        let v = employee(k)?.terms?[key] ?? d.base
        return d.values.contains(v) ? v : d.base
    }
    func staffTermInt(_ k: String, _ key: String) -> Int { Int(staffTerm(k,key)) ?? 0 }
    public func staffTermLabel(_ d: EmployeeTerm, _ v: String) -> String {
        switch d.format {
        case "money": return Fmt.money(Pr.px(Int(v) ?? 0))
        case "limitMoney": return v == "0" ? "Unlimited" : Fmt.money(Pr.px(Int(v) ?? 0))
        case "limitCount": return v == "0" ? "Unlimited" : v + " trips"
        case "percent": return v + "%"
        case "condition": return v == "0" ? "Off" : v + "% condition"
        case "target": return v == "0" ? "Routine service" : v + "% condition"
        case "posts": return v == "0" ? "Paused" : v + " per year"
        case "followers": return v == "0" ? "Any account" : (Int(v) ?? 0).formatted() + " followers"
        case "platform": return v == "all" ? "All accounts" : ["instagram":"Instagram","tiktok":"TikTok","twitter":"Twitter","youtube":"YouTube","facebook":"Facebook","snapchat":"Snapchat"][v] ?? v
        case "toggle": return v == "yes" ? "Include" : "Exclude"
        default: return v
        }
    }
    public func staffTermAsk(_ k: String, _ key: String) -> Result {
        guard employee(k) != nil, let d = staffTermDefs(k).first(where: { $0.key == key }), let role = Game.staffCatalog[k] else { return NO("Choose a hired employee's term.") }
        let current = staffTerm(k,key), values = [current] + d.values.filter { $0 != current }
        var p = PurchaseInfo(sid: "staffterm", lid: k, icon: role.icon, title: d.title, cat: "Employee Terms", desc: d.desc)
        p.pact = "staffterm"; p.formLabel = "Setting"; p.options = values.map { staffTermLabel(d,$0) }; p.ctx = ["key":key,"values":values.joined(separator:"|")]
        p.buttons = [("Save terms","save")]
        var r = R(""); r.ask = p; return r
    }
    public func staffTermConfirm(_ p: PurchaseInfo, _ value: Int) -> Result {
        let values = (p.ctx["values"] ?? "").split(separator: "|").map(String.init)
        guard values.indices.contains(value) else { return NO("Choose a valid employment term.") }
        return staffTermSet(p.lid,p.ctx["key"] ?? "",values[value])
    }
    public func staffTermSet(_ k: String, _ key: String, _ value: String) -> Result {
        guard var m = employee(k), let d = staffTermDefs(k).first(where: { $0.key == key }), d.values.contains(value), c.age >= 18, c.prison == nil else { return NO("Choose a valid employment term.") }
        return act(0) {
            var terms = m.terms ?? [:]; terms[key] = value; m.terms = terms; c.staff?[k] = m
            return R(m.name + "'s " + d.title.lowercased() + " is now " + staffTermLabel(d,value) + ".")
        }
    }
    func staffTripStop(_ k: String, _ cost: Int) -> String? {
        let n = staffTermInt(k,"tripLimit"), b = staffTermInt(k,"tripBudget")
        if n > 0, (employee(k)?.trips ?? 0) >= n { return "Your crew has reached its annual trip limit." }
        if b > 0, cost > Pr.px(b) { return "This trip exceeds your crew's per-trip budget." }
        return nil
    }
    func staffMaintenanceAllowed(_ k: String, _ cost: Int, _ exp: [FinRow]) -> Bool {
        let b = staffTermInt(k,"serviceBudget")
        return (b == 0 || (employee(k)?.serviceSpent ?? 0) + cost <= Pr.px(b)) && c.money - exp.reduce(0, { $0 + $1.amount }) >= cost
    }
    func staffGarageService(_ g: inout GarageItem, _ exp: inout [FinRow]) {
        let k = staffRole(g)
        guard var m = employee(k), staffQualified(g), g.cond < staffTermInt(k,"threshold"), let role = Game.staffCatalog[k] else { return }
        let cost = max(Pr.px(200),jsRound(Double(g.value) * 0.001))
        guard staffMaintenanceAllowed(k,cost,exp) else { return }
        exp.append(FinRow(name: role.title + " maintenance", amount: cost))
        g.cond = min(100,g.cond + ri(12,22)); m.services += 1; m.serviceSpent = (m.serviceSpent ?? 0) + cost; c.staff?[k] = m
        employeeLog(m.name + " arranged maintenance for your " + g.name + " for " + Fmt.money(cost) + ".")
    }
}
