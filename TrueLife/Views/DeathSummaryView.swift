import SwiftUI

/// End-of-life recap, then on to a new life.
struct DeathSummaryView: View {
    @Environment(GameStore.self) var store

    var body: some View {
        let c = store.character
        let s = store.state
        ScrollView {
            VStack(spacing: 16) {
                VStack(spacing: 8) {
                    AvatarView(initials: c.initials, size: 84, color: Theme.divider)
                    Text("Rest in Peace")
                        .font(Theme.font(15, .bold))
                        .foregroundStyle(Theme.coral)
                        .textCase(.uppercase)
                    Text(c.fullName)
                        .font(Theme.font(30, .heavy))
                        .foregroundStyle(Theme.text)
                        .multilineTextAlignment(.center)
                    Text("Lived to \(c.age)")
                        .font(Theme.font(18, .semibold))
                        .foregroundStyle(Theme.text)
                    if let cause = c.causeOfDeath {
                        Text("Died of \(cause).")
                            .font(Theme.font(15))
                            .foregroundStyle(Theme.muted)
                            .multilineTextAlignment(.center)
                    }
                }
                .padding(.top, 32)

                Card(title: "Life in numbers") {
                    InfoLine(label: "Born in", value: c.birthplace)
                    InfoLine(label: "Final bank balance", value: Fmt.money(c.money), valueColor: c.money < 0 ? Theme.coral : Theme.green)
                    InfoLine(label: "Most money ever", value: Fmt.money(s.peakMoney))
                    InfoLine(label: "Occupation", value: c.retired ? "Retired" : (c.employment?.title ?? "None"))
                    InfoLine(label: "Education", value: c.educationSummary)
                    InfoLine(label: "Children", value: "\(c.people.filter { $0.relation == .child }.count)")
                    InfoLine(label: "Friends made", value: "\(s.friendsMade)")
                    InfoLine(label: "Jobs held", value: "\(s.jobsHeld)")
                    if c.timesCaught > 0 {
                        InfoLine(label: "Times caught", value: "\(c.timesCaught)")
                    }
                }

                Card(title: "Final stats") {
                    ForEach(StatKind.allCases.filter { $0 != .energy }) { kind in
                        StatRow(label: kind.label, value: c.stats[kind])
                    }
                }

                if let last = s.log.last?.entries.suffix(4), !last.isEmpty {
                    Card(title: "Final year") {
                        ForEach(Array(last)) { e in
                            Text(e.text)
                                .font(Theme.font(15))
                                .foregroundStyle(Theme.text)
                                .fixedSize(horizontal: false, vertical: true)
                        }
                    }
                }

                PrimaryButton(title: "Start a New Life") {
                    store.needsSetup = true
                }
                .padding(.top, 4)
            }
            .padding(18)
        }
        .scrollIndicators(.hidden)
    }
}
