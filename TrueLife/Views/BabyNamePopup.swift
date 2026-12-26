import SwiftUI

/// A new baby (or twins): the face, a name box that starts with a suggestion, and another suggestion if you want one.
struct BabyNamePopup: View {
    @Environment(GameStore.self) private var store
    var p: Pending
    @State private var names: [String] = []
    @State private var note: String?

    var body: some View {
        let _ = store.rev
        let L = store.game.babies(p)
        PopupBox(border: Color(hex: 0x2FB36B), banner: "Family", faces: L.map { PortraitIdentity($0) }, bannerColor: Color(hex: 0x2FB36B), title: p.title, icon: "baby") {
            VStack(spacing: 10) {
                Text(p.text).font(Theme.font(15)).foregroundStyle(Theme.text).multilineTextAlignment(.center)
                ForEach(Array(L.enumerated()), id: \.element.id) { i, b in
                    VStack(alignment: .leading, spacing: 4) {
                        Text(L.count > 1 ? (b.g == "male" ? "Your son's name" : "Your daughter's name") : "First name").font(Theme.font(14, .bold)).foregroundStyle(Theme.sky)
                        TextField(b.first, text: Binding(get: { names[safe: i] ?? "" }, set: { if names.indices.contains(i) { names[i] = String($0.prefix(20)); note = nil } }))
                            .textInputAutocapitalization(.words).autocorrectionDisabled().submitLabel(.done).multilineTextAlignment(.center).onSubmit(go)
                            .font(Theme.font(17, .semibold)).foregroundStyle(Theme.text).padding(.horizontal, 12).frame(minHeight: 42)
                            .background(Color(hex: 0x0B1626), in: RoundedRectangle(cornerRadius: 10)).overlay(RoundedRectangle(cornerRadius: 10).stroke(Theme.divider, lineWidth: 2))
                    }
                }
                if let note { Text(note).font(Theme.font(13)).foregroundStyle(Theme.yellow).multilineTextAlignment(.center) }
                BlueButton(text: p.choices.first?.text ?? "OK", action: go)
                Button { store.game.s.pending?.names = store.game.newBabyNames(p); names = store.game.s.pending?.names ?? names; note = nil } label: {
                    HStack(spacing: 8) { Image(systemName: "dice.fill"); Text("Suggest \(L.count > 1 ? "other names" : "another name")").underline() }.font(Theme.font(16, .medium)).foregroundStyle(Color(hex: 0x59A9FF))
                }.buttonStyle(.plain)
            }.padding(.horizontal, 22)
        }
        .onAppear { if names.isEmpty { names = p.names ?? L.map { $0.first } } }
    }
    private func go() { note = store.nameBabies(names) }
}
