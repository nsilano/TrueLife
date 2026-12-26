import SwiftUI

/// Pick which child to adopt from the agency's list.
struct AdoptPopup: View {
    @Environment(GameStore.self) private var store
    var pool: [AdoptKid]
    @State private var pick = ""

    var body: some View {
        let _ = store.rev
        let opts = pool.map { (String($0.id), $0.label) }
        let kid = pool.first { String($0.id) == pick } ?? pool.first
        PopupBox(banner: "Adoption", portrait: kid.map { PortraitIdentity($0, last: store.c.last) }, title: "Choose a Child", icon: "baby") {
            VStack(spacing: 12) {
                Text("The agency introduced you to \(pool.count) children. Adoption costs \(Fmt.money(Pr.px(15000))).").font(Theme.font(13)).foregroundStyle(Theme.text).multilineTextAlignment(.center)
                Text("Which child?").font(Theme.font(12, .bold)).foregroundStyle(Theme.blue).frame(maxWidth: .infinity, alignment: .leading)
                Dropdown(selection: $pick, options: opts, boxed: true)
                BlueButton(text: "Adopt") { let v = pick.isEmpty ? (opts.first?.0 ?? "0") : pick; store.adoptOpen = false; store.run { store.game.runActivity("adopt", v) } }
            }.padding(.horizontal, 22)
        }
        .environment(\.popupClose, { store.adoptOpen = false })
        .onAppear { if pick.isEmpty { pick = opts.first?.0 ?? "" } }
    }
}
