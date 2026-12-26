import SwiftUI

/// The fight popup: pick a move from the dropdown and strike once. Your training decides how it goes.
struct FightPopup: View {
    @Environment(GameStore.self) private var store
    var f: FightState
    @State private var move = ""

    var body: some View {
        let _ = store.rev
        let opts = store.game.allMoves().map { ($0.key, store.game.fightMoveLabel($0)) }
        PopupBox(banner: "Fight!", portrait: PortraitIdentity(f.foe), title: "Throw down", icon: "bolt") {
            VStack(spacing: 12) {
                Text("You're in a fight with \(f.foe). Pick your move.").font(Theme.font(15)).foregroundStyle(Theme.text).multilineTextAlignment(.center)
                Text("Your move").font(Theme.font(14, .bold)).foregroundStyle(Theme.blue).frame(maxWidth: .infinity, alignment: .leading)
                Dropdown(selection: $move, options: opts, boxed: true)
                BlueButton(text: "Strike") { store.fightDo { store.game.fightMove(move.isEmpty ? (opts.first?.0 ?? "") : move) } }
            }.padding(.horizontal, 22)
        }
        .onAppear { if move.isEmpty { move = opts.first?.0 ?? "" } }
    }
}
