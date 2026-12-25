import SwiftUI

struct AssetsScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, c = store.c
        Page(title: "Assets") {
            Note("Net worth \(Fmt.money(g.netWorth)) · Cash \(Fmt.money(c.money)) · Invested \(Fmt.money(c.invest))\(c.loan > 0 ? " · Student loans \(Fmt.money(c.loan))" : "")")
            Row(icon: "wallet", title: "Finances", sub: "Net worth \(Fmt.moneyShort(g.netWorth))", nav: true) { store.financesOpen = true }
            if c.prison != nil { lockedRow("home", "Home", sub: "Inmate · you live in prison") }
            else { link(.home, "home", g.homeName, g.homeKind == "own" ? "Worth \(Fmt.money(c.home.value))" : "Where you live", show: true) }
            if !c.props.isEmpty { link(.properties, "home", "Properties", "\(c.props.count) rental propert\(c.props.count == 1 ? "y" : "ies")") }
            SectionTitle("Vehicles")
            let cars = g.allCars
            if cars.count >= 2 || (c.car == nil && !cars.isEmpty), let best = cars.max(by: { $0.value < $1.value }) {
                let ns = cars.filter { $0.isStolen }.count
                link(.fleetCars, "car", "Garage", "\(cars.count) cars · \(Fmt.moneyShort(cars.reduce(0) { $0 + $1.value }))\(ns > 0 ? " · \(ns) stolen" : "")", art: "-")
            } else if let car = c.car {
                link(.vehicle, "car", car.name, "\(car.isStolen ? "Stolen · " : "")Worth \(Fmt.money(car.value)) · \(condText(car.cond))\((car.loan ?? 0) > 0 ? " · owe \(Fmt.money(car.loan ?? 0))" : "")", art: Art.car(car))
            }
            let boats = c.garage.filter { $0.kind == "boat" }, air = c.garage.filter { $0.kind != "boat" }
            if !boats.isEmpty, let b = boats.max(by: { $0.value < $1.value }) {
                link(.dock, "vehicle", boats.count >= 2 ? "Dock" : b.name, "\(boats.count) boat\(boats.count == 1 ? "" : "s") · \(Fmt.moneyShort(boats.reduce(0) { $0 + $1.value }))", art: boats.count >= 2 ? "-" : Art.ride(b.kind, b.name, b.cls))
            }
            if !air.isEmpty, let a = air.max(by: { $0.value < $1.value }) {
                link(.hangar, "plane", air.count >= 2 ? "Hangar" : a.name, "\(air.count) aircraft · \(Fmt.moneyShort(air.reduce(0) { $0 + $1.value }))", art: air.count >= 2 ? "-" : Art.ride(a.kind, a.name, a.cls))
            }
            link(.licenses, "id", "Licenses", "Manage your licenses")
            if c.age >= 18 && c.prison == nil {
                SectionTitle("Employees")
                link(.employees, "people", "Employees", g.staffCount > 0 ? "\(g.staffCount) employed" : "Hire and manage staff", art: "-")
            }
            SectionTitle("Misc.")
            if !c.items.isEmpty { link(.items, "gift", "Belongings", "\(c.items.count) item(s)") }
            if c.age >= 18 { lockedRow("chart", "Investments") }
            if c.age < 13 && !store.game.parentSocial { Row(icon: "chat", key: "s:social", title: "Social Media", sub: "Unlocks at age 13", off: true) }
            else { NavigationLink(value: Route.social) { Row(icon: "chat", key: "s:social", title: "Social Media", sub: g.socTotal() > 0 ? "\(Game.fmtK(g.socTotal())) followers" : "Your accounts and followers", nav: true) }.buttonStyle(.plain) }
            if c.age >= 13 { link(.shopping, "bag", "Shopping", "Cars, homes, jewelry, boats and more") }
        }
    }
    func link(_ r: Route, _ icon: String, _ t: String, _ s: String, show: Bool = true, art: String? = nil) -> some View {
        NavigationLink(value: r) { Row(icon: icon, art: art, title: t, sub: s, nav: true) }.buttonStyle(.plain)
    }
}

func condText(_ v: Int) -> String { v >= 85 ? "Excellent" : v >= 65 ? "Good" : v >= 45 ? "Fair" : v >= 25 ? "Poor" : "Wrecked" }

struct FinancesScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let f = store.c.finance
        Page(title: "Finances") {
            if let f {
                SectionTitle("Income last year · \(Fmt.money(f.gross))")
                ForEach(Array(f.inc.enumerated()), id: \.offset) { (_, r) in Row(icon: "coin", title: r.name, tag: Fmt.money(r.amount)) }
                SectionTitle("Spending · \(Fmt.money(f.spent))")
                ForEach(Array(f.exp.enumerated()), id: \.offset) { (_, r) in Row(icon: "coin", title: r.name, tag: Fmt.money(r.amount)) }
                if f.ret != 0 { Row(icon: "chart", title: "Investment return", tag: Fmt.signedMoney(f.ret)) }
            } else { Note("Nothing yet. Age up to see a year of money.") }
        }
    }
}

struct HomeScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, c = store.c
        Page(title: "Home") {
            Note("You live in: \(g.homeName)" + (g.homeKind == "own" ? "\n\(c.home.addr ?? "") · \(c.home.beds ?? 0) bed · \(c.home.baths ?? 0) bath · condition \(condText(c.home.cond ?? 60))\nValue \(Fmt.money(c.home.value)) · Mortgage \(Fmt.money(c.home.mortgage)) · Equity \(Fmt.money(g.homeEquity))" : ""))
            if g.homeKind == "own" {
                NavigationLink(value: Route.property("home")) { Row(icon: "home", art: Art.home(c.home.type), title: c.home.addr ?? g.homeName, sub: "Manage your \(g.homeName.lowercased())", nav: true) }.buttonStyle(.plain)
            }
            if c.age >= 18 {
                SectionTitle("Rent a place")
                ForEach(g.T("HOMES").pairs.filter { $0.1["kind"].string == "rent" }, id: \.0) { (k, H) in
                    Row(icon: "home", art: Art.home(k), title: H["name"].string, sub: "\(Fmt.money(H["rent"].int)) a year", tag: c.home.type == k ? "Current" : nil) { store.run { store.game.moneyAct { store.game.rentHome(k) } } }
                }
                Row(icon: "heart", title: "Move Back In With Family", sub: "Save money") { store.run { store.game.moneyAct { store.game.moveHome() } } }
                NavigationLink(value: Route.shopping) { Row(icon: "bag", title: "Buy a Home", sub: "Browse real estate brokers", nav: true) }.buttonStyle(.plain)
            }
        }
    }
}

struct PropertiesScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game
        Page(title: "Properties") {
            let _ = store.c.props.indices.forEach { g.ensureTenantPublic($0) }
            let all = Array(store.c.props.enumerated())
            let vacant = all.filter { $0.element.tn == nil }, rented = all.filter { $0.element.tn != nil }
            if !vacant.isEmpty { SectionTitle("Owned") }
            if vacant.count >= 3 { propGroupRow("owned", vacant) } else { ForEach(vacant, id: \.offset) { (i, p) in ownedRow(i, p) } }
            if !rented.isEmpty { SectionTitle("Rented out") }
            if rented.count >= 3 { propGroupRow("rented", rented) } else { ForEach(rented, id: \.offset) { (i, p) in rentedRow(i, p) } }
        }
    }
}


extension PropertiesScreen {
    @ViewBuilder func ownedRow(_ i: Int, _ p: Home) -> some View {
        NavigationLink(value: Route.property("\(i)")) {
            Row(icon: "home", art: Art.home(p.type), title: p.addr ?? "Property", title2: "(\(p.name ?? "Property"))", sub: "Condition", bar: p.cond ?? 60, nav: true)
        }.buttonStyle(.plain)
    }
    @ViewBuilder func rentedRow(_ i: Int, _ p: Home) -> some View {
        NavigationLink(value: Route.property("\(i)")) {
            Row(icon: "home", art: Art.home(p.type), title: p.addr ?? "Property", title2: "(\(p.name ?? "Property"))", sub: "Satisfaction · \(Fmt.money(p.tn?.rent ?? 0))/mo", bar: p.tn?.sat ?? 0, nav: true)
        }.buttonStyle(.plain)
    }
    /// Three or more properties in a group collapse into one row that opens a list.
    @ViewBuilder func propGroupRow(_ kind: String, _ L: [(offset: Int, element: Home)]) -> some View {
        let rented = kind == "rented"
        let tot = L.reduce(0) { $0 + ($1.element.tn?.rent ?? 0) }
        let avg = L.isEmpty ? 0 : L.reduce(0) { $0 + (rented ? ($1.element.tn?.sat ?? 0) : ($1.element.cond ?? 60)) } / L.count
        NavigationLink(value: Route.propList(kind)) {
            Row(icon: "home", art: rented ? "real_estate_portfolio" : "-", title: rented ? "Rented Properties" : "Owned Properties", title2: "(\(L.count))", sub: rented ? "\(Fmt.money(tot))/mo total rent · average satisfaction" : "Average condition", bar: avg, nav: true)
        }.buttonStyle(.plain)
    }
}

struct PropListScreen: View {
    @Environment(GameStore.self) private var store
    let kind: String
    var body: some View {
        let _ = store.rev
        let g = store.game, rented = kind == "rented"
        Page(title: rented ? "Rented Properties" : "Owned Properties") {
            let _ = store.c.props.indices.forEach { g.ensureTenantPublic($0) }
            let L = Array(store.c.props.enumerated()).filter { rented ? $0.element.tn != nil : $0.element.tn == nil }
            if L.isEmpty { Note("Nothing here.") }
            ForEach(L, id: \.offset) { (i, p) in
                NavigationLink(value: Route.property("\(i)")) {
                    if rented { Row(icon: "home", art: Art.home(p.type), title: p.addr ?? "Property", title2: "(\(p.name ?? "Property"))", sub: "Satisfaction · \(Fmt.money(p.tn?.rent ?? 0))/mo", bar: p.tn?.sat ?? 0, nav: true) }
                    else { Row(icon: "home", art: Art.home(p.type), title: p.addr ?? "Property", title2: "(\(p.name ?? "Property"))", sub: "Condition", bar: p.cond ?? 60, nav: true) }
                }.buttonStyle(.plain)
            }
        }
    }
}

struct PropMgrScreen: View {
    @Environment(GameStore.self) private var store
    @ViewBuilder private func pmTerms(_ g: Game) -> some View {
        let T = g.pmTerms
        Row(icon: "id", title: "Minimum Credit Score", sub: Game.pmCr(T.minCr) + " · tenants below this are turned away", nav: true) { store.run { g.pmAsk("pmcr", "0") } }
        Row(icon: "coin", title: "Rent Markup", sub: Game.pmMk(T.markup) + " vs market rent · higher rent, fewer applicants", nav: true) { store.run { g.pmAsk("pmmk", "0") } }
        Toggle(isOn: Binding(
            get: { g.pmTerms.auto },
            set: { enabled in
                if g.pmTerms.auto != enabled { store.run { g.pmToggleAuto() } }
            }
        )) {
            HStack(spacing: 12) {
                IconTile(icon: "doc")
                    .accessibilityHidden(true)
                VStack(alignment: .leading, spacing: 1) {
                    Text("Auto-Adjust Rent")
                        .font(Theme.font(16, .semibold))
                        .foregroundStyle(Theme.text)
                    Text("Every two years, your manager can raise rent toward market if the tenant is happy and can afford it.")
                        .font(Theme.font(12))
                        .foregroundStyle(Theme.muted)
                        .fixedSize(horizontal: false, vertical: true)
                }
            }
        }
        .toggleStyle(.switch)
        .tint(Theme.blue)
        .padding(.horizontal, 14).padding(.vertical, 10)
        .background(Theme.panel, in: RoundedRectangle(cornerRadius: 14))
    }
    var body: some View {
        let _ = store.rev
        let g = store.game, c = store.c
        Page(title: "Property Manager") {
            if let m = c.pm {
                let rev = c.props.reduce(0) { $0 + g.rentOf($1) }
                LifePortrait(PortraitIdentity(m.name), 56)
                Note("Manager: \(m.name) · \(m.tag)\nCut of the rent: \(m.pct)% · Fee per property: up to \(Fmt.money(g.pmRetainer(m.lvl)))/yr (0.1% value cap)\nProperties: \(c.props.count) · Estimated yearly cost: \(Fmt.money(g.pmFee(rev, m)))")
                SectionTitle("Last year")
                Note("Tenants found: \(m.found) · Move-outs handled: \(m.out)\nInspections: \(m.insp) · Repairs: \(m.repairs) · Rents raised: \(m.raised) · Held back: \(m.held)\nTenant care visits: \(m.care) · Fees paid: \(Fmt.money(m.fee))")
                SectionTitle("Terms")
                pmTerms(g)
                Row(icon: "x", title: "Let \(m.name) Go", sub: "Run the rentals yourself again") { store.run { g.pmAsk("pmfire", "0") } }
            } else {
                Note("A manager finds tenants, handles move-outs and (from Professional up) inspects and bills tenants for damage. They take a cut of the rent plus a yearly fee per property capped at 0.1% of its value. You own \(c.props.count).")
                SectionTitle("Terms")
                pmTerms(g)
                ForEach(Array(g.pmCands().enumerated()), id: \.offset) { i, x in
                    Row(portrait: PortraitIdentity(x.name), icon: "id", title: x.name, title2: "(\(x.tag))", sub: "\(x.pct)% of rent + up to \(Fmt.money(g.pmRetainer(x.lvl))) per property · \(x.does)") { store.run { g.pmAsk("pmhire", String(i)) } }
                }
            }
        }
    }
}

struct ParkedCarScreen: View {
    @Environment(GameStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    let i: Int
    @State private var action: String? = nil
    var body: some View {
        let _ = store.rev
        let list = store.c.parked ?? []
        Page(title: i < list.count ? list[i].name : "Vehicle") {
            if i < list.count {
                let k = list[i]
                if k.isStolen { StolenBar() }
                Note("Worth \(Fmt.money(k.value)) · \(condText(k.cond))\((k.loan ?? 0) > 0 ? " · owe \(Fmt.money(k.loan ?? 0))" : "")\(k.isStolen ? " · a chop shop pays about \(Fmt.money(Game.fenceValue(k)))" : "")")
                Note("\(store.game.carMileage(k).formatted()) mi · " + (k.isStored ? "Long-term storage · preserved" : "Parked"))
                if k.isStored {
                    Row(icon: "wrench", art: "-", title: "Recommission", sub: "\(Fmt.money(store.game.carRecommissionCost(k))) · return to road-ready condition") { action = "Recommission" }
                } else {
                    Row(icon: "car", art: "-", title: "Make daily driver", sub: store.c.car == nil ? "Make it your car for daily use" : "Swap it with the car you drive now") { store.run { store.game.useParked(i) }; if store.c.car == k { dismiss() } }
                }
                Row(icon: "wrench", art: "maintenance_wrench", title: "Maintenance", sub: "\(Fmt.money(store.game.carMaintCost(k))) · schedule maintenance") { action = "Maintenance" }
                Row(icon: "hammer", title: "Repair", sub: "\(Fmt.money(store.game.carRepairCost(k))) · back to top shape") { action = "Repair" }
                if !k.isStored { Row(icon: "lock", title: "Long-term Storage", sub: "Preserve the car for extended storage") { action = "Long-term Storage" } }
                Row(icon: "coin", art: "-", title: "Sell", sub: k.isStolen ? "To a chop shop · about \(Fmt.money(Game.fenceValue(k))) · small risk of a sting" : "You'd get \(Fmt.money(k.value - (k.loan ?? 0)))", warn: k.isStolen) { store.run { store.game.sellParked(i) }; dismiss() }
            }
        }
        .confirmationDialog(action ?? "", isPresented: Binding(get: { action != nil }, set: { if !$0 { action = nil } }), titleVisibility: .visible) {
            Button(action ?? "Confirm") {
                let a = action; action = nil
                switch a {
                case "Maintenance": store.run { store.game.maintainCar(i) }
                case "Repair": store.run { store.game.moneyAct { store.game.repairCar(i) } }
                case "Long-term Storage": store.run { store.game.storeParkedCar(i) }
                case "Recommission": store.run { store.game.recommissionCar(i) }
                default: break
                }
            }
            Button("Cancel", role: .cancel) { action = nil }
        } message: {
            if list.indices.contains(i) {
                let k = list[i]
                switch action {
                case "Maintenance": Text("Schedule maintenance for \(Fmt.money(store.game.carMaintCost(k))). Storage status won't change.")
                case "Repair": Text("Restore condition for \(Fmt.money(store.game.carRepairCost(k))). Storage status won't change.")
                case "Long-term Storage": Text("Prepare fluids and disconnect the battery for extended storage. It cannot be driven until a paid recommissioning service.")
                case "Recommission": Text("Restore fluids, reconnect the battery and inspect the car for \(Fmt.money(store.game.carRecommissionCost(k))).")
                default: Text("")
                }
            }
        }
    }
}

/// Dock (boats) and Hangar (aircraft). `boats` picks which; indexes stay those of `c.garage`.
struct GarageScreen: View {
    @Environment(GameStore.self) private var store
    var boats: Bool
    var body: some View {
        let _ = store.rev
        let list = Array(store.c.garage.enumerated()).filter { ($0.element.kind == "boat") == boats }
        let total = list.reduce(0) { $0 + $1.element.value }
        Page(title: boats ? "Dock" : "Hangar") {
            if list.isEmpty { Note(boats ? "You don't own any boats." : "You don't own any aircraft.") }
            else {
                Note("\(list.count) · Total value \(Fmt.money(total))")
                ForEach(list, id: \.offset) { (i, v) in
                    Note("\(v.name)\(v.cls.map { " · \($0)" } ?? "") · \(condText(v.cond)) · Worth \(Fmt.money(v.value))")
                    Row(icon: v.kind == "boat" ? "vehicle" : "plane", art: "-", title: "Take it out", tag: energyTag(10)) { store.run { store.game.garageTripAsk(i) } }
                    Row(icon: "coin", art: "-", title: "Sell") { store.run { store.game.sellGarage(i) } }
                }
            }
        }
    }
}

/// Every car you own with the combined value.
struct FleetCarsScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, c = store.c, cars = g.allCars
        let owed = cars.reduce(0) { $0 + ($1.loan ?? 0) }
        Page(title: "Garage") {
            if cars.isEmpty { Note("You don't own a car.") }
            else {
                Note("\(cars.count) cars · Total value \(Fmt.money(cars.reduce(0) { $0 + $1.value }))\(owed > 0 ? " · Loans owed \(Fmt.money(owed))" : "")")
                if let car = c.car {
                    SectionTitle("Daily driver")
                    NavigationLink(value: Route.vehicle) { Row(icon: "car", art: Art.car(car), title: car.name, sub: "\(car.isStolen ? "Stolen · " : "")Worth \(Fmt.money(car.value)) · \(condText(car.cond))", tag: car.isStolen ? "STOLEN" : nil, bar: car.cond, nav: true, warn: car.isStolen) }.buttonStyle(.plain)
                }
                if !(c.parked ?? []).isEmpty { SectionTitle("Parked") }
                ForEach(Array((c.parked ?? []).enumerated()), id: \.offset) { (i, k) in
                    NavigationLink(value: Route.parked(i)) { Row(icon: "car", art: Art.car(k), title: k.name, sub: "\(k.isStored ? "Stored · " : "")\(k.isStolen ? "Stolen · " : "")Worth \(Fmt.money(k.value)) · \(condText(k.cond))", tag: k.isStolen ? "STOLEN" : nil, bar: k.cond, nav: true, warn: k.isStolen) }.buttonStyle(.plain)
                }
            }
        }
    }
}

struct ItemsScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game
        Page(title: "Belongings") {
            ForEach(Array(store.c.items.enumerated()), id: \.offset) { (i, it) in
                Row(icon: "gift", title: it.name, sub: "Worth \(Fmt.money(g.itemValue(it)))", tag: "Sell") { store.run { store.game.sellItem(i) } }
            }
        }
    }
}

struct InvestScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let c = store.c
        Page(title: "Investments") {
            Note("Invested: \(Fmt.money(c.invest))")
            ForEach([1000, 10000, 100000], id: \.self) { a in Row(icon: "chart", title: "Invest \(Fmt.money(a))") { store.run { store.game.moneyAct { store.game.invest(a) } } } }
            Row(icon: "chart", title: "Invest Almost Everything", sub: "Keeps $2,000 in cash") { store.run { store.game.moneyAct { store.game.invest(nil) } } }
            Row(icon: "coin", title: "Cash Out", sub: Fmt.money(c.invest)) { store.run { store.game.moneyAct { store.game.withdraw() } } }
        }
    }
}

// MARK: - Shopping

struct ShoppingScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game
        Page(title: "Shopping") {
            ForEach(g.T("STORE_CATS").strings, id: \.self) { cat in
                SectionTitle(cat)
                ForEach(g.storesIn(cat), id: \.id) { s in
                    NavigationLink(value: Route.store(s.id)) { Row(icon: s.X["icon"].string, art: s.X["kind"].string == "bike" ? "bike_shop" : "-", title: s.X["name"].string, sub: s.X["sub"].string, nav: true) }.buttonStyle(.plain)
                }
            }
        }
    }
}

struct StoreScreen: View {
    @Environment(GameStore.self) private var store
    var id: String
    var body: some View {
        let _ = store.rev
        let g = store.game, X = g.storeJSON(id)
        Page(title: X["name"].string) {
            if let stop = g.storeStop(X) { Note(stop) }
            else {
                ForEach(g.stock(id)) { L in
                    Row(icon: X["icon"].string, art: Art.listing(X["kind"].string, L) ?? "-", title: L.name + (L.addr.map { " (\($0))" } ?? ""), sub: detail(L, X), tag: Fmt.money(L.price), nav: true) { store.buy = g.purchaseInfo(id, L.id) }
                }
            }
        }
    }
    func detail(_ L: Listing, _ X: JSON) -> String {
        switch X["kind"].string {
        case "car": return "\(L.age ?? 0) yrs old · \((L.miles ?? 0).formatted()) mi · \(condText(L.cond))"
        case "home": return "\(L.beds ?? 0) bed \(L.baths ?? 0) bath · built \(L.age ?? 0) yrs ago · \(condText(L.cond))"
        case "plane", "heli", "boat": return "\(L.cls ?? "") · \(L.age ?? 0) yrs old · \(condText(L.cond))"
        default: return condText(L.cond)
        }
    }
    func small(_ t: String, _ a: @escaping () -> Void) -> some View {
        Button(action: a) { Text(t).font(Theme.font(14, .bold)).foregroundStyle(.white).padding(.horizontal, 14).padding(.vertical, 8).background(Theme.blue, in: Capsule()) }.buttonStyle(.plain)
    }
}


struct EmployeesScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game
        Page(title: "Employees") {
            ForEach([true,false], id: \.self) { hired in
                let roles = Game.staffRoles.filter { (g.employee($0) != nil) == hired }
                let property = (store.c.pm != nil) == hired
                if property || !roles.isEmpty {
                    SectionTitle(hired ? "Hired" : "Available to Hire")
                    if property {
                        NavigationLink(value: Route.propMgr) {
                            Row(portrait: store.c.pm.map { PortraitIdentity($0.name) }, icon: "id", title: "Property Manager", sub: store.c.pm.map { $0.name + " · " + $0.tag } ?? "Hire someone to run your rentals", nav: true)
                        }.buttonStyle(.plain)
                    }
                    ForEach(roles, id: \.self) { k in
                        if let d = Game.staffCatalog[k] {
                            NavigationLink(value: Route.staff(k)) {
                                Row(portrait: g.employee(k).map { PortraitIdentity($0.name) }, icon: d.icon, art: "-", title: d.title, sub: (g.employee(k)?.name ?? "Hire") + " · " + Fmt.money(g.staffSalary(k)) + "/yr", nav: true)
                            }.buttonStyle(.plain)
                        }
                    }
                }
            }
        }
    }
}

struct EmployeeScreen: View {
    @Environment(GameStore.self) private var store
    let k: String
    var body: some View {
        let _ = store.rev
        let g = store.game
        if let d = Game.staffCatalog[k] {
            Page(title: d.title) {
                let m = g.employee(k)
                if let m { LifePortrait(PortraitIdentity(m.name), 56) }
                Note((m?.name ?? "Not hired") + " · " + Fmt.money(g.staffSalary(k)) + "/yr" + (d.fee > 0 ? " · " + Fmt.money(g.staffFee(k)) + "/trip" : "") + "\n" + d.desc)
                if let m = m {
                    SectionTitle("Activity")
                    Note(k == "social" ? "Posts scheduled: \(m.posts)" : k == "finance" ? "Invested this year: \(Fmt.money(m.invested))" : k == "mechanic" ? "Cars serviced: \(m.services)" : "Trips this year: \(m.trips)")
                }
                if k == "pilot" {
                    if !g.pilotModels.isEmpty { SectionTitle("Aircraft certifications") }
                    ForEach(g.pilotModels, id: \.self) { name in
                        let cert = g.pilotCertified(name), profile = g.pilotProfile(name)
                        if cert {
                            Row(icon: "plane", title: name, sub: "Certified · \(profile.crew) pilot\(profile.crew == 2 ? "s" : "") · \(Fmt.money(Pr.px(profile.fee)))/flight", tag: "✓")
                        } else {
                            Row(icon: "plane", title: name, sub: m == nil ? "Hire certified crew · \(Fmt.money(Pr.px(profile.salary)))/yr" : "Train crew · \(Fmt.money(g.pilotTrainCosts(name).total)) total") {
                                store.run { m == nil ? g.staffAsk(k, fire: false, cert: name) : g.pilotTrainAsk(name) }
                            }
                        }
                    }
                    if let other = m?.certs?.filter({ !g.pilotModels.contains($0) }), !other.isEmpty {
                        SectionTitle("Other certifications")
                        Note(other.joined(separator: "\n"))
                    }
                }
                if m != nil {
                    SectionTitle("Terms")
                    ForEach(g.staffTermDefs(k), id: \.key) { d in
                        Row(icon: Game.staffCatalog[k]!.icon, title: d.title, sub: g.staffTermLabel(d,g.staffTerm(k,d.key)) + " · " + d.desc, nav: true) {
                            store.run { g.staffTermAsk(k,d.key) }
                        }
                    }
                    if ["pilot","captain","mechanic"].contains(k) {
                        Note("Maintenance this year: " + Fmt.money(m?.serviceSpent ?? 0))
                    }
                }
                SectionTitle("Employment")
                Row(icon: m == nil ? "id" : "x", title: m == nil ? (k == "pilot" ? "Hire standby pilot" : "Hire") : "Let them go", sub: m == nil ? (k == "pilot" ? "No aircraft certifications" : "Pay first year's salary") : "End employment") { store.run { g.staffAsk(k, fire: m != nil) } }
            }
        }
    }
}
