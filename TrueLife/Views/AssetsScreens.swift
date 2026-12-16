import SwiftUI

struct AssetsScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, c = store.c
        Page(title: "Assets") {
            Note("Net worth \(Fmt.money(g.netWorth)) · Cash \(Fmt.money(c.money)) · Invested \(Fmt.money(c.invest))\(c.loan > 0 ? " · Student loans \(Fmt.money(c.loan))" : "")")
            link(.finances, "chart", "Finances", "Where your money came from and went")
            link(.home, "home", g.homeName, g.homeKind == "own" ? "Worth \(Fmt.money(c.home.value))" : "Where you live", show: true)
            if !c.props.isEmpty { link(.properties, "home", "Properties", "\(c.props.count) rental propert\(c.props.count == 1 ? "y" : "ies")") }
            if let car = c.car { link(.vehicle, "car", car.name, "Worth \(Fmt.money(car.value)) · \(condText(car.cond))\((car.loan ?? 0) > 0 ? " · owe \(Fmt.money(car.loan ?? 0))" : "")") }
            if !c.garage.isEmpty { link(.garage, "plane", "Garage & Hangar", "\(c.garage.count) vehicle(s)") }
            if !c.items.isEmpty { link(.items, "gift", "Belongings", "\(c.items.count) item(s)") }
            if c.age >= 18 { link(.invest, "chart", "Investments", "Index fund · \(Fmt.money(c.invest))") }
            if c.age >= 13 { link(.shopping, "bag", "Shopping", "Cars, homes, jewelry, boats and more") }
        }
    }
    func link(_ r: Route, _ icon: String, _ t: String, _ s: String, show: Bool = true) -> some View {
        NavigationLink(value: r) { Row(icon: icon, title: t, sub: s, nav: true) }.buttonStyle(.plain)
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
                ForEach(Array(f.exp.enumerated()), id: \.offset) { (_, r) in Row(icon: "bag", title: r.name, tag: Fmt.money(r.amount)) }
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
                Row(icon: "wrench", title: "Renovate", sub: "Restore condition and value") { store.run { store.game.renovate(-1) } }
                Row(icon: "coin", title: "Sell Your Home") { store.run { store.game.moneyAct { store.game.sellHome() } } }
            }
            if c.age >= 18 {
                SectionTitle("Rent a place")
                ForEach(g.T("HOMES").pairs.filter { $0.1["kind"].string == "rent" }, id: \.0) { (k, H) in
                    Row(icon: "home", title: H["name"].string, sub: "\(Fmt.money(H["rent"].int)) a year", tag: c.home.type == k ? "Current" : nil) { store.run { store.game.moneyAct { store.game.rentHome(k) } } }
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
            ForEach(Array(store.c.props.enumerated()), id: \.offset) { (i, p) in
                Note("\(p.name ?? "Property") · \(p.addr ?? "")\n\(p.beds ?? 0) bed \(p.baths ?? 0) bath · \(condText(p.cond ?? 60)) · Value \(Fmt.money(p.value)) · Mortgage \(Fmt.money(p.mortgage))\nRent \(Fmt.money(g.rentOf(p)))/yr · Upkeep \(Fmt.money(g.upkeepOf(p)))/yr")
                Row(icon: "wrench", title: "Renovate") { store.run { store.game.renovate(i) } }
                Row(icon: "coin", title: "Sell", sub: "Equity \(Fmt.money(p.value - p.mortgage))") { store.run { store.game.sellProp(i) } }
            }
        }
    }
}

struct GarageScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        Page(title: "Garage & Hangar") {
            ForEach(Array(store.c.garage.enumerated()), id: \.offset) { (i, v) in
                Note("\(v.name)\(v.cls.map { " · \($0)" } ?? "") · \(condText(v.cond)) · Worth \(Fmt.money(v.value))")
                Row(icon: v.kind == "boat" ? "vehicle" : "plane", title: "Take it out", tag: energyTag(10)) { store.run { store.game.useGarage(i) } }
                Row(icon: "coin", title: "Sell") { store.run { store.game.sellGarage(i) } }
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
            Note("Index fund: \(Fmt.money(c.invest)). Returns average about 7% a year but swing a lot.")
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
                    NavigationLink(value: Route.store(s.id)) { Row(icon: s.X["icon"].string, title: s.X["name"].string, sub: s.X["sub"].string, nav: true) }.buttonStyle(.plain)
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
                    VStack(alignment: .leading, spacing: 6) {
                        Text(L.name).font(Theme.font(17, .bold)).foregroundStyle(Theme.text)
                        Text(detail(L, X)).font(Theme.font(12)).foregroundStyle(Theme.muted)
                        HStack {
                            Text(Fmt.money(L.price)).font(Theme.font(18, .heavy)).foregroundStyle(Theme.green)
                            Spacer()
                            if X["kind"].string == "home" {
                                small("Mortgage") { store.run { store.game.buyListing(id, L.id, mortgage: true) } }
                                small("Pay cash") { store.run { store.game.buyListing(id, L.id, mortgage: false) } }
                            } else if X["kind"].string == "car" {
                                small("Finance") { store.run { store.game.buyListing(id, L.id, mortgage: false, finance: true) } }
                                small("Buy") { store.run { store.game.buyListing(id, L.id, mortgage: false) } }
                            } else { small("Buy") { store.run { store.game.buyListing(id, L.id, mortgage: false) } } }
                        }
                    }.padding(14).frame(maxWidth: .infinity, alignment: .leading).background(Theme.panel, in: RoundedRectangle(cornerRadius: 14))
                }
            }
        }
    }
    func detail(_ L: Listing, _ X: JSON) -> String {
        switch X["kind"].string {
        case "car": return "\(L.age ?? 0) yrs old · \((L.miles ?? 0).formatted()) mi · \(condText(L.cond))"
        case "home": return "\(L.addr ?? "") · \(L.beds ?? 0) bed \(L.baths ?? 0) bath · built \(L.age ?? 0) yrs ago · \(condText(L.cond))"
        case "plane", "heli", "boat": return "\(L.cls ?? "") · \(L.age ?? 0) yrs old · \(condText(L.cond))"
        default: return condText(L.cond)
        }
    }
    func small(_ t: String, _ a: @escaping () -> Void) -> some View {
        Button(action: a) { Text(t).font(Theme.font(14, .bold)).foregroundStyle(.white).padding(.horizontal, 14).padding(.vertical, 8).background(Theme.blue, in: Capsule()) }.buttonStyle(.plain)
    }
}
