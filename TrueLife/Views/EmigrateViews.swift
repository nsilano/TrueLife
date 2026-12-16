import SwiftUI

/// Emigrate: pick a country, then either request approval or buy a golden passport.
struct EmigratePopup: View {
    @Environment(GameStore.self) private var store
    @State private var country = ""

    var body: some View {
        let g = store.game
        let list = g.T("COUNTRIES").keys.filter { $0 != g.c.country }
        let rq = g.emigrateReqs(), ok = rq.allSatisfy { $0.1 }
        PopupBox(banner: "Travel", title: "Emigrate", icon: "globe") {
            VStack(spacing: 12) {
                Text("Immigration only approves people who meet every requirement below. Even then, approval is not guaranteed.")
                    .font(Theme.font(15)).foregroundStyle(Theme.text).multilineTextAlignment(.center)
                VStack(alignment: .leading, spacing: 4) {
                    ForEach(Array(rq.enumerated()), id: \.offset) { (_, r) in
                        Text("\(r.1 ? "✓" : "✗") \(r.0)").font(Theme.font(15)).foregroundStyle(r.1 ? Theme.text : Theme.coral)
                    }
                }.frame(maxWidth: .infinity, alignment: .leading)
                Text("Pick your country").font(Theme.font(14, .bold)).foregroundStyle(Theme.blue).frame(maxWidth: .infinity, alignment: .leading)
                Dropdown(selection: $country, options: list.map { ($0, $0) }, boxed: true)
                BlueButton(text: "Apply · $15,000", enabled: ok) { go() }
            }.padding(.horizontal, 22)
        }
        .overlay(alignment: .topLeading) {
            Button { store.emigrateOpen = false } label: {
                Image(systemName: "xmark").font(.system(size: 16, weight: .black)).foregroundStyle(Theme.ember)
                    .frame(width: 40, height: 40).background(.white, in: Circle()).shadow(radius: 4)
            }.buttonStyle(.plain).padding(.leading, 26).padding(.top, -6)
        }
        .onAppear { if country.isEmpty { country = list.first ?? "" } }
    }

    private func go() {
        let k = country
        store.emigrateOpen = false
        store.run { store.game.emigrate(k) }
    }
}

/// Relocate: pick a city in your country and move there.
struct RelocatePopup: View {
    @Environment(GameStore.self) private var store
    @State private var city = ""

    var body: some View {
        let g = store.game
        let list = g.T("COUNTRIES")[g.c.country].strings.filter { $0 != g.c.city }
        PopupBox(banner: "Moving", title: "Relocate", icon: "home") {
            VStack(spacing: 12) {
                Text("You live in \(g.c.city), \(g.c.country). Moving costs about $3,000 and friends back home will drift.")
                    .font(Theme.font(15)).foregroundStyle(Theme.text).multilineTextAlignment(.center)
                Text("Pick your city").font(Theme.font(14, .bold)).foregroundStyle(Theme.blue).frame(maxWidth: .infinity, alignment: .leading)
                Dropdown(selection: $city, options: list.map { ($0, $0) }, boxed: true)
                BlueButton(text: "Move · $3,000") { let k = city; store.relocateOpen = false; store.run { store.game.moveCity(k) } }
            }.padding(.horizontal, 22)
        }
        .overlay(alignment: .topLeading) {
            Button { store.relocateOpen = false } label: {
                Image(systemName: "xmark").font(.system(size: 16, weight: .black)).foregroundStyle(Theme.ember)
                    .frame(width: 40, height: 40).background(.white, in: Circle()).shadow(radius: 4)
            }.buttonStyle(.plain).padding(.leading, 26).padding(.top, -6)
        }
        .onAppear { if city.isEmpty { city = list.first ?? "" } }
    }
}
