import SwiftUI

/// Emigrate: pick a country, then either request approval or buy a golden passport.
struct EmigratePopup: View {
    @Environment(GameStore.self) private var store
    @State private var country = ""

    var body: some View {
        let g = store.game
        let list = g.T("COUNTRIES").keys.filter { $0 != g.c.country }
        PopupBox(banner: "Travel", title: "Emigrate", icon: "globe") {
            VStack(spacing: 12) {
                Text("Move to another country today! Approval is not guaranteed. A golden passport skips the line.")
                    .font(Theme.font(15)).foregroundStyle(Theme.text).multilineTextAlignment(.center)
                Text("Pick your country").font(Theme.font(14, .bold)).foregroundStyle(Theme.blue).frame(maxWidth: .infinity, alignment: .leading)
                Dropdown(selection: $country, options: list.map { ($0, $0) }, boxed: true)
                BlueButton(text: "Golden Passport · $250,000") { go("gold") }
                BlueButton(text: "Request Approval · $15,000") { go("ask") }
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

    private func go(_ mode: String) {
        let k = country
        store.emigrateOpen = false
        store.run { store.game.emigrate(k, mode) }
    }
}
