import SwiftUI

/// Emigrate: pick a country, then either request approval or buy a golden passport.
struct EmigratePopup: View {
    @Environment(GameStore.self) private var store
    @State private var country = ""
    @State private var kind = "perm"

    var body: some View {
        let _ = store.rev
        let g = store.game
        let list = g.T("COUNTRIES").keys.filter { $0 != g.c.country }
        let dst = country.isEmpty ? (list.first ?? "") : country
        let cz = g.citizens.contains(dst)
        let kinds = cz ? ["perm"] : g.visaKinds(dst)
        let kd = kinds.contains(kind) ? kind : "perm"
        let names = ["perm": "Immigrate permanently (citizenship)", "work": "Work visa · 3 years", "student": "Student visa · 4 years"]
        let rq = g.emigrateReqs(dst, kd), ok = rq.allSatisfy { $0.1 }
        PopupBox(banner: "Travel", title: "Emigrate", icon: "globe") {
            VStack(spacing: 12) {
                Text("Immigration only approves people who meet every requirement below. Even then, approval is not guaranteed.")
                    .font(Theme.font(15)).foregroundStyle(Theme.text).multilineTextAlignment(.center)
                VStack(alignment: .leading, spacing: 4) {
                    ForEach(Array(rq.enumerated()), id: \.offset) { (_, r) in
                        Text("\(r.1 ? "✓" : "✗") \(r.0)").font(Theme.font(15)).foregroundStyle(r.1 ? Theme.text : Theme.coral).fixedSize(horizontal: false, vertical: true)
                    }
                }.frame(maxWidth: .infinity, alignment: .leading)
                Text("Pick your country").font(Theme.font(14, .bold)).foregroundStyle(Theme.blue).frame(maxWidth: .infinity, alignment: .leading)
                Dropdown(selection: $country, options: list.map { ($0, $0) }, boxed: true)
                if cz {
                    Text("You're already a citizen there.").font(Theme.font(13)).foregroundStyle(Theme.muted)
                } else {
                    Text("How do you want to go?").font(Theme.font(14, .bold)).foregroundStyle(Theme.blue).frame(maxWidth: .infinity, alignment: .leading)
                    Dropdown(selection: $kind, options: kinds.map { ($0, names[$0] ?? $0) }, boxed: true)
                }
                BlueButton(text: cz ? "Move there · free" : "Apply · \(Fmt.money(g.visaFee(dst, kd)))", enabled: ok) { go(kd) }
            }.padding(.horizontal, 22)
        }
        .environment(\.popupClose, { store.emigrateOpen = false })
        .onAppear { if country.isEmpty { country = list.first ?? "" } }
    }

    private func go(_ kd: String) {
        let k = country
        store.emigrateOpen = false
        store.run { store.game.emigrate(k, kd) }
    }
}

/// Relocate: pick a city in your country and move there.
struct RelocatePopup: View {
    @Environment(GameStore.self) private var store
    @State private var city = ""

    var body: some View {
        let _ = store.rev
        let g = store.game
        let list = g.T("COUNTRIES")[g.c.country].strings.filter { $0 != g.c.city }
        PopupBox(banner: "Moving", title: "Relocate", icon: "home") {
            VStack(spacing: 12) {
                if list.isEmpty {
                    Text("\(g.c.country) is one city, so there's nowhere else to move inside the country. Try Emigrate.")
                        .font(Theme.font(15)).foregroundStyle(Theme.text).multilineTextAlignment(.center)
                    BlueButton(text: "Okay") { store.relocateOpen = false }
                } else {
                Text("You live in \(g.c.city), \(g.c.country). Moving costs about \(Fmt.money(Pr.px(3000))) and friends back home will drift.")
                    .font(Theme.font(15)).foregroundStyle(Theme.text).multilineTextAlignment(.center)
                Text("Pick your city").font(Theme.font(14, .bold)).foregroundStyle(Theme.blue).frame(maxWidth: .infinity, alignment: .leading)
                Dropdown(selection: $city, options: list.map { ($0, $0) }, boxed: true)
                BlueButton(text: "Move · \(Fmt.money(Pr.px(3000)))") { let k = city; store.relocateOpen = false; store.run { store.game.moveCity(k) } }
                }
            }.padding(.horizontal, 22)
        }
        .environment(\.popupClose, { store.relocateOpen = false })
        .onAppear { if city.isEmpty { city = list.first ?? "" } }
    }
}

/// Trip planning: pick a destination and a class of travel, see the total, then book.
struct TripPopup: View {
    @Environment(GameStore.self) private var store
    var kind: String
    @State private var opt = ""
    @State private var tier = ""
    @State private var opts: [String] = []

    var body: some View {
        let _ = store.rev
        let g = store.game, K = g.T("TRIPS")[kind]
        let o1 = kind == "vacation" ? opts.map { ($0, g.tripName(kind, $0)) } : K["opts"].pairs.map { ($0.0, $0.1["name"].string) }, o2 = K["tiers"].pairs.map { ($0.0, $0.1["name"].string) } + (kind == "vacation" ? g.jetTrips.map { ("jet\($0.i)", "Private jet · " + $0.g.name) } : [])
        let cost = g.tripCost(kind, opt, tier), afford = g.c.money >= cost
        PopupBox(banner: "Travel", title: K["title"].string, icon: K["icon"].string) {
            VStack(spacing: 12) {
                Text("Plan a \(K["name"].string.lowercased()) today!").font(Theme.font(15)).foregroundStyle(Theme.text)
                Text(K["pick1"].string).font(Theme.font(14, .bold)).foregroundStyle(Theme.blue).frame(maxWidth: .infinity, alignment: .leading)
                Dropdown(selection: $opt, options: o1, boxed: true)
                Text(K["pick2"].string).font(Theme.font(14, .bold)).foregroundStyle(Theme.blue).frame(maxWidth: .infinity, alignment: .leading)
                Dropdown(selection: $tier, options: o2, boxed: true)
                Text("Total: \(Fmt.money(cost))" + (g.tripKm(kind, opt) > 0 ? " · \(g.tripKm(kind, opt).formatted()) km from home" : "") + (afford ? "" : " · you can't afford this")).font(Theme.font(15, .bold)).foregroundStyle(afford ? Theme.yellow : Theme.coral)
                BlueButton(text: "Book it") { let a = "\(kind)|\(opt)|\(tier)"; store.tripKind = nil; store.run { store.game.runActivity("vacation", a) } }
            }.padding(.horizontal, 22)
        }
        .environment(\.popupClose, { store.tripKind = nil })
        .onAppear {
            if opts.isEmpty && kind == "vacation" { opts = g.tripSample(); opt = opts.first ?? "" }
            if opt.isEmpty { opt = o1.first?.0 ?? "" }
            if tier.isEmpty { tier = o2.count > 1 ? o2[1].0 : (o2.first?.0 ?? "") }
        }
    }
}
