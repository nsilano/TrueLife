import SwiftUI

/// Pick a name (or leave it random) and start a new life.
struct NewLifeView: View {
    @Environment(GameStore.self) var store
    @State var firstName = ""
    @State var lastName = ""
    @State var gender: GenderChoice = .random

    enum GenderChoice: String, CaseIterable, Identifiable {
        case random = "Random", male = "Boy", female = "Girl"
        var id: String { rawValue }
        var gender: Gender? {
            switch self {
            case .random: return nil
            case .male: return .male
            case .female: return .female
            }
        }
    }

    /// The current life is still going (player chose "start over" from Me).
    private var canCancel: Bool { store.character.isAlive && !store.state.log.isEmpty && store.character.age > 0 }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                HStack {
                    Spacer()
                    if canCancel {
                        Button("Cancel") { store.needsSetup = false }
                            .font(Theme.font(16, .bold))
                            .foregroundStyle(Theme.muted)
                    }
                }
                .frame(height: 30)

                VStack(alignment: .leading, spacing: 4) {
                    Text("A New Life")
                        .font(Theme.font(34, .heavy))
                        .foregroundStyle(Theme.text)
                    Text("Name your character, or leave it blank for a random one.")
                        .font(Theme.font(16))
                        .foregroundStyle(Theme.muted)
                }

                Card {
                    field("First name", text: $firstName)
                    Rectangle().fill(Theme.divider).frame(height: 1)
                    field("Last name", text: $lastName)
                }

                Card(title: "Born a") {
                    Picker("Gender", selection: $gender) {
                        ForEach(GenderChoice.allCases) { Text($0.rawValue).tag($0) }
                    }
                    .pickerStyle(.segmented)
                }

                Text("Your birthplace, parents, siblings and starting stats are left to chance.")
                    .font(Theme.font(14))
                    .foregroundStyle(Theme.muted)

                PrimaryButton(title: "Be Born") {
                    store.startNewLife(firstName: firstName, lastName: lastName, gender: gender.gender)
                }
            }
            .padding(20)
        }
        .scrollDismissesKeyboard(.interactively)
    }

    private func field(_ placeholder: String, text: Binding<String>) -> some View {
        TextField("", text: text, prompt: Text("\(placeholder) (random)").foregroundStyle(Theme.muted.opacity(0.7)))
            .font(Theme.font(18, .semibold))
            .foregroundStyle(Theme.text)
            .textInputAutocapitalization(.words)
            .autocorrectionDisabled()
            .submitLabel(.done)
    }
}
