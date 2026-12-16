import SwiftUI

struct DoTab: View {
    @Environment(GameStore.self) var store

    var body: some View {
        let c = store.character
        SheetBody {
            Card {
                StatRow(label: "Energy", value: c.stats.energy)
                Text("Activities use energy. It refills when you age up.")
                    .font(Theme.font(13))
                    .foregroundStyle(Theme.muted)
            }
            ForEach(Activity.allCases) { activity in
                let tooYoung = c.age < activity.minAge
                ActionRow(
                    symbol: activity.symbol,
                    title: activity.title(age: c.age),
                    subtitle: tooYoung ? "Age \(activity.minAge)+" : activity.subtitle(age: c.age),
                    tag: "\(Fmt.minus)\(activity.energyCost) ⚡︎",
                    enabled: !tooYoung && c.isAlive,
                    tint: activity == .crime ? Theme.yellow : Theme.coral
                ) {
                    store.run { engine, state in engine.perform(activity, &state) }
                }
            }
        }
    }
}
