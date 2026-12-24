import SwiftUI

/// Page for one owned property (your home, or an investment property): management and activities.
struct PropertyScreen: View {
    @Environment(GameStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    var ref: String
    var body: some View {
        let _ = store.rev
        let g = store.game
        if let p = g.propOf(ref) {
            let have = (p.amen ?? []).count, ten = g.hasTenant(ref, p), lock = ref != "home" && ten
            Page(title: (p.name ?? g.homeName).capitalized) {
                NavigationLink(value: Route.propInfo(ref)) {
                    Row(icon: "home", art: Art.home(p.type), title: p.addr ?? g.homeName, sub: "View your \(p.beds.map { "\($0)br/\(p.baths ?? 1)ba " } ?? "")\(g.propWord(p))", nav: true)
                }.buttonStyle(.plain)
                if ref != "home", let t = p.tn {
                    NavigationLink(value: Route.person(t.p.id)) { Row(icon: "people", art: "tenant", title: "\(t.p.first) \(t.p.last)", title2: "(Tenant)", sub: "Satisfaction", bar: t.sat, nav: true) }.buttonStyle(.plain)
                }
                SectionTitle("Property Management")
                if p.mortgage > 0 { Row(icon:"coin",title:"Pay Off Mortgage",sub:Fmt.money(p.mortgage) + " remaining") { store.run { g.propAsk("payoff",ref) } } }
                if have > 0 {
                    NavigationLink(value: Route.amenities(ref)) { Row(icon: "star", title: "Amenities", sub: "Enjoy your home's luxury add-ons", nav: true) }.buttonStyle(.plain)
                } else { Row(icon: "star", title: "Amenities", sub: "Enjoy your home's luxury add-ons", off: true) }
                Row(icon: "id", title: "Inspect", sub: "Drop in on your tenant, you choose the notice", off: !ten) { store.run { g.inspectProp(ref) } }
                if ref == "home" {
                    Row(icon: "doc", title: p.roomer == true ? "End Lease" : "Rent a Room", sub: "Rent out a spare room", nav: true) { store.run { g.propAsk("rent", ref) } }
                } else if ten {
                    Row(icon: "doc", art: "lease_agreement", title: "Lease", sub: "View your lease agreement") { store.run { g.leaseInfo(ref) } }
                } else {
                    Row(icon: "doc", title: "Rent", sub: "Put it on the rental market", nav: true) {
                        if let s = g.listingStop(ref) { store.toast = s } else { store.listing = g.listingState(ref) }
                    }
                }
                if ref != "home" { Row(icon: "home", title: "Make This My Home", sub: lock ? "Locked · a tenant lives here" : "Move in and live here", nav: true, off: lock) { store.run { g.propAsk("live", ref) } } }
                Row(icon: "hammer", art: "maintenance_wrench", title: "Maintenance", sub: "Perform maintenance on your property", nav: true) { store.run { g.propAsk("maint", ref) } }
                Row(icon: "wrench", title: "Upgrade", sub: "Add amenities to your home", nav: true) {
                    if g.upgradeQuote(ref)?.left ?? 0 > 0 { store.upgradeFor = ref } else { store.toast = "You're out of room for amenities." }
                }
                SectionTitle("Activities")
                if lock { Row(icon: "gift", title: "Gift", sub: "Locked · a tenant lives here", off: true) } else { NavigationLink(value: Route.giftProp(ref)) { Row(icon: "gift", title: "Gift", sub: "Give it to someone", nav: true) }.buttonStyle(.plain) }
                Row(icon: "party", title: "Party", sub: lock ? "Locked · a tenant lives here" : "Throw a house party", nav: true, off: lock) { store.run { g.propAsk("party", ref) } }
                Row(icon: "wrench", title: "Renovate", sub: lock ? "Locked · a tenant lives here" : "Undertake a renovation project", nav: true, off: lock) { store.run { g.propAsk("renov", ref) } }
                Row(icon: "wave", title: "Sell", sub: lock ? "Locked · a tenant lives here" : "Put it on the market", nav: true, off: lock) { store.run { g.propAsk("sell", ref) } }
            }
        } else {
            Page(title: "Property") { Note("You don't own this anymore.") }.onAppear { dismiss() }
        }
    }
}

struct PropInfoScreen: View {
    @Environment(GameStore.self) private var store
    var ref: String
    var body: some View {
        let _ = store.rev
        let g = store.game
        Page(title: "Details") {
            if let p = g.propOf(ref) {
                Note("\(p.addr ?? g.homeName)\nType: \(p.name ?? g.homeName)\(p.beds.map { "\nSize: \($0)bd/\(p.baths ?? 1)ba" } ?? "")\nValue: \(Fmt.money(p.value))\(p.paid.map { "\nPurchased for: \(Fmt.money($0))\nSince purchase: \(p.value >= $0 ? "+" : "-")\(Fmt.money(abs(p.value - $0))) (\(p.value >= $0 ? "+" : "-")\(abs(jsRound((Double(p.value) / Double(max(1, $0)) - 1) * 100)))%)\nMortgage: \(Fmt.money(p.mortgage))" } ?? " · Mortgage: \(Fmt.money(p.mortgage))") · Equity: \(Fmt.money(p.mortgage)) · Equity: \(Fmt.money(p.value - p.mortgage))\nUpkeep: \(Fmt.money(g.upkeepOf(p)))/yr\(p.trend.map { "\nValue last year: \($0 >= 0 ? "+" : "")\($0)%" } ?? "")\((p.cond ?? 60) < 40 ? "\nNeglect is lowering its value" : "")\(p.cond.map { "\nCondition: \(condText($0))" } ?? "")\(p.tenant.map { "\nTenant: \($0)" } ?? "")\nAmenities: \((p.amen ?? []).count) of \(g.propCap(p))")
            }
        }
    }
}

struct AmenitiesScreen: View {
    @Environment(GameStore.self) private var store
    var ref: String
    var body: some View {
        let _ = store.rev
        let g = store.game
        Page(title: "Amenities") {
            if let p = g.propOf(ref) {
                if (p.amen ?? []).isEmpty { Note("No amenities yet. Try Upgrade.") }
                ForEach(p.amen ?? [], id: \.self) { id in
                    let used = p.used?[id] == store.c.age
                    Row(icon: "star", art: Art.amenity[id], title: g.amenName(id), sub: used ? "Enjoyed this year" : "Enjoy it", tag: used ? nil : energyTag(5), off: used) { store.run { g.useAmen(ref, id) } }
                }
            }
        }
    }
}

struct GiftPropScreen: View {
    @Environment(GameStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    var ref: String
    var body: some View {
        let _ = store.rev
        let g = store.game
        Page(title: "Gift") {
            let list = g.alive.filter { $0.rel != "pet" && $0.age >= 18 }
            if list.isEmpty { Note("There's nobody old enough to give it to.") }
            ForEach(list) { p in Row(icon: "gift", title: "\(p.first) \(p.last)", sub: g.relLabel(p)) { store.run { g.giftProp(ref, p.id) } } }
        }
        .onChange(of: store.rev) { _, _ in if g.propOf(ref) == nil { dismiss() } }
    }
}

/// "Home Improvement" prompt: pick an amenity from a dropdown, then start the project.
struct UpgradePopup: View {
    @Environment(GameStore.self) private var store
    var ref: String
    @State private var pick = ""
    var body: some View {
        let g = store.game
        if let q = g.upgradeQuote(ref) {
            PopupBox(banner: "Property", title: "Home Improvement", icon: "wrench") {
                ScrollView {
                    VStack(alignment: .leading, spacing: 12) {
                        Text("Get a quote for a home improvement project for your \(g.propWord(q.p))\(q.p.addr.map { " at " + $0 } ?? "") today!")
                            .font(Theme.font(16)).foregroundStyle(Theme.text).multilineTextAlignment(.center).frame(maxWidth: .infinity)
                        VStack(spacing: 0) {
                            ForEach(Array(g.propRows(q.p).enumerated()), id: \.offset) { (i, r) in
                                (Text("\(r.0): ").bold() + Text(r.1)).font(Theme.font(17)).foregroundStyle(Theme.text)
                                    .frame(maxWidth: .infinity).padding(.vertical, 9)
                                    .background(i % 2 == 0 ? Color(hex: 0x1D1F21) : Color(hex: 0x26292B))
                            }
                        }
                        Text("Pick your project:").font(Theme.font(14, .bold)).foregroundStyle(Theme.blue)
                        Dropdown(selection: $pick, options: q.list.map { ($0.id, "\($0.name) · \(Fmt.money($0.cost))") }, boxed: true)
                        BlueButton(text: "Start the project") {
                            let id = pick.isEmpty ? (q.list.first?.id ?? "") : pick
                            let r = g.buildAmen(ref, id)
                            if r.ok { store.upgradeFor = nil }
                            store.run { r }
                        }
                    }.padding(.horizontal, 22)
                }.scrollBounceBehavior(.basedOnSize)
            }
            .environment(\.popupClose, { store.upgradeFor = nil })
            .onAppear { pick = q.list.first?.id ?? "" }
        }
    }
}
