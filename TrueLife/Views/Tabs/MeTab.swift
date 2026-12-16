import SwiftUI

struct MeTab: View {
    @Environment(GameStore.self) var store
    @State var confirmRestart = false

    var body: some View {
        let c = store.character
        SheetBody {
            Card {
                HStack(spacing: 14) {
                    AvatarView(initials: c.initials, size: 64)
                    VStack(alignment: .leading, spacing: 0) {
                        Text(c.fullName)
                            .font(Theme.font(22, .heavy))
                            .foregroundStyle(Theme.text)
                        Text("\(c.gender == .male ? "Male" : "Female") · Age \(c.age)")
                            .font(Theme.font(14))
                            .foregroundStyle(Theme.muted)
                        Text("Born in \(c.birthplace)")
                            .font(Theme.font(14))
                            .foregroundStyle(Theme.muted)
                    }
                    Spacer()
                }
            }

            Card(title: "Stats") {
                ForEach(StatKind.allCases) { kind in
                    StatRow(label: kind.label, value: c.stats[kind])
                }
            }

            Card(title: "Life") {
                InfoLine(label: "Bank", value: Fmt.money(c.money), valueColor: c.money < 0 ? Theme.coral : Theme.green)
                InfoLine(label: "Occupation", value: c.occupation)
                if let e = c.employment {
                    InfoLine(label: "Salary", value: "\(Fmt.money(e.salary))/yr")
                }
                if c.retired && c.pension > 0 {
                    InfoLine(label: "Pension", value: "\(Fmt.money(c.pension))/yr")
                }
                InfoLine(label: "Education", value: c.educationSummary)
                InfoLine(label: "Relationship", value: c.partner.map { "\($0.relationLabel): \($0.firstName)" } ?? "Single")
                if c.criminalRecord > 0 {
                    InfoLine(label: "Criminal record", value: "\(c.criminalRecord) offense\(c.criminalRecord == 1 ? "" : "s")", valueColor: Theme.coral)
                }
            }

            Card(title: "Health") {
                if c.conditions.isEmpty {
                    Text("No health conditions. You're in good shape.")
                        .font(Theme.font(15))
                        .foregroundStyle(Theme.muted)
                } else {
                    ForEach(c.conditions) { condition in
                        HStack {
                            Image(systemName: "cross.circle.fill")
                                .foregroundStyle(condition.healthDrain >= 5 ? Theme.coral : Theme.yellow)
                            Text(condition.name)
                                .font(Theme.font(16, .semibold))
                                .foregroundStyle(Theme.text)
                            Spacer()
                            Text("\(Fmt.minus)\(condition.healthDrain) health/yr")
                                .font(Theme.font(13))
                                .foregroundStyle(Theme.muted)
                        }
                    }
                    Text("See a doctor from the Do tab.")
                        .font(Theme.font(13))
                        .foregroundStyle(Theme.muted)
                }
            }

            Button {
                confirmRestart = true
            } label: {
                Text("Start a New Life")
                    .font(Theme.font(16, .bold))
                    .foregroundStyle(Theme.coral)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 12)
            }
            .confirmationDialog("Abandon this life and start over?", isPresented: $confirmRestart, titleVisibility: .visible) {
                Button("Start Over", role: .destructive) { store.needsSetup = true }
                Button("Keep Living", role: .cancel) {}
            }
        }
    }
}
