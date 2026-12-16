import SwiftUI

/// The turn-based fight popup. Moves come from the martial arts styles the character has trained.
struct FightPopup: View {
    @Environment(GameStore.self) private var store
    var f: FightState
    @State private var move = ""

    private func bar(_ v: Int, _ mx: Int, _ color: Color) -> some View {
        GeometryReader { geo in
            ZStack(alignment: .leading) {
                Capsule().fill(Color.white.opacity(0.12))
                Capsule().fill(color).frame(width: geo.size.width * CGFloat(max(0, v)) / CGFloat(max(1, mx)))
            }
        }.frame(height: 12)
    }

    var body: some View {
        let g = store.game
        let opts = g.allMoves().map { ($0.key, "\($0.name) · power \($0.pow)") } + [("guard", "Guard up · block most damage")]
        PopupBox(banner: "Fight!", title: "Round \(f.round)", icon: "bolt") {
            VStack(spacing: 12) {
                Text(f.log.joined(separator: " ")).font(Theme.font(15)).foregroundStyle(Theme.text).multilineTextAlignment(.center)
                VStack(alignment: .leading, spacing: 6) {
                    Text("\(f.foe.prefix(1).uppercased() + f.foe.dropFirst()) · \(f.fhp)/\(f.fmax)").font(Theme.font(14, .bold)).foregroundStyle(Theme.blue)
                    bar(f.fhp, f.fmax, Theme.ember)
                    Text("You · \(f.php)/\(f.pmax)").font(Theme.font(14, .bold)).foregroundStyle(Theme.blue)
                    bar(f.php, f.pmax, .green)
                    Text("Your move").font(Theme.font(14, .bold)).foregroundStyle(Theme.blue)
                    Dropdown(selection: $move, options: opts, boxed: true)
                }
                BlueButton(text: "Strike") { store.fightDo { store.game.fightMove(move.isEmpty ? (opts.first?.0 ?? "") : move) } }
                BlueButton(text: "Run away") { store.fightDo { store.game.fightFlee() } }
            }.padding(.horizontal, 22)
        }
        .onAppear { if move.isEmpty { move = opts.first?.0 ?? "" } }
    }
}
