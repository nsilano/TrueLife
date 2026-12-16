import SwiftUI

/// Pops up when a year rolls an event that needs a decision.
struct ChoiceSheet: View {
    let pending: PendingChoice
    let age: Int
    let onChoose: (Int) -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 18) {
            Text("Age \(age)")
                .font(Theme.font(15, .heavy))
                .foregroundStyle(Theme.coral)
            Text(pending.text)
                .font(Theme.font(22, .bold))
                .foregroundStyle(Theme.text)
                .fixedSize(horizontal: false, vertical: true)
            VStack(spacing: 10) {
                ForEach(pending.choices) { choice in
                    Button {
                        onChoose(choice.id)
                    } label: {
                        HStack {
                            Text(choice.text)
                                .font(Theme.font(17, .bold))
                                .foregroundStyle(Theme.text)
                                .multilineTextAlignment(.leading)
                            Spacer()
                            Image(systemName: choice.enabled ? "chevron.right" : "lock.fill")
                                .font(.system(size: 14, weight: .bold))
                                .foregroundStyle(Theme.muted)
                        }
                        .padding(16)
                        .background(Theme.panel, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
                        .overlay(
                            RoundedRectangle(cornerRadius: 14, style: .continuous)
                                .strokeBorder(Theme.divider, lineWidth: 1)
                        )
                    }
                    .buttonStyle(PressScaleStyle())
                    .disabled(!choice.enabled)
                    .opacity(choice.enabled ? 1 : 0.45)
                }
            }
            Spacer(minLength: 0)
        }
        .padding(22)
        .padding(.top, 8)
        .presentationDetents([.medium, .large])
        .presentationBackground(Theme.background)
        .presentationDragIndicator(.hidden)
        .interactiveDismissDisabled()
    }
}
