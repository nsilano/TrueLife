import SwiftUI

/// Rounded panel used throughout the tab sheets.
struct Card<Content: View>: View {
    var title: String? = nil
    @ViewBuilder var content: Content

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            if let title {
                Text(title.uppercased())
                    .font(Theme.font(12, .bold))
                    .foregroundStyle(Theme.muted)
                    .kerning(0.8)
            }
            content
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Theme.panel, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
    }
}

/// Scrolling sheet body with the last action's result pinned on top.
struct SheetBody<Content: View>: View {
    @Environment(GameStore.self) var store
    let content: Content

    init(@ViewBuilder content: () -> Content) {
        self.content = content()
    }

    var body: some View {
        ScrollView {
            VStack(spacing: 14) {
                if let outcome = store.lastOutcome {
                    OutcomeBanner(outcome: outcome)
                        .transition(.move(edge: .top).combined(with: .opacity))
                }
                content
            }
            .padding(16)
            .animation(.snappy, value: store.lastOutcome)
        }
        .background(Theme.background)
        .scrollContentBackground(.hidden)
    }
}

struct OutcomeBanner: View {
    let outcome: ActionOutcome

    var body: some View {
        HStack(alignment: .top, spacing: 10) {
            Image(systemName: outcome.ok ? "checkmark.circle.fill" : "exclamationmark.circle.fill")
                .foregroundStyle(outcome.ok ? Theme.green : Theme.yellow)
            Text(outcome.message)
                .font(Theme.font(15, .semibold))
                .foregroundStyle(Theme.text)
                .fixedSize(horizontal: false, vertical: true)
            Spacer(minLength: 0)
        }
        .padding(12)
        .background(Theme.divider, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
    }
}

/// A tappable row with icon, title, subtitle and an optional trailing tag.
struct ActionRow: View {
    let symbol: String
    let title: String
    var subtitle: String? = nil
    var tag: String? = nil
    var enabled = true
    var tint: Color = Theme.coral
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 12) {
                Image(systemName: symbol)
                    .font(.system(size: 18, weight: .semibold))
                    .foregroundStyle(tint)
                    .frame(width: 38, height: 38)
                    .background(tint.opacity(0.15), in: RoundedRectangle(cornerRadius: 10, style: .continuous))
                VStack(alignment: .leading, spacing: 0) {
                    Text(title)
                        .font(Theme.font(16, .bold))
                        .foregroundStyle(Theme.text)
                    if let subtitle {
                        Text(subtitle)
                            .font(Theme.font(13))
                            .foregroundStyle(Theme.muted)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                }
                Spacer(minLength: 6)
                if let tag {
                    Text(tag)
                        .font(Theme.font(12, .bold))
                        .foregroundStyle(Theme.muted)
                        .padding(.horizontal, 8)
                        .padding(.vertical, 3)
                        .background(Theme.divider, in: Capsule())
                }
            }
            .padding(12)
            .background(Theme.panel, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
            .contentShape(Rectangle())
        }
        .buttonStyle(PressScaleStyle())
        .disabled(!enabled)
        .opacity(enabled ? 1 : 0.45)
    }
}

/// Label/value line used in summary cards.
struct InfoLine: View {
    let label: String
    let value: String
    var valueColor: Color = Theme.text

    var body: some View {
        HStack {
            Text(label)
                .font(Theme.font(15))
                .foregroundStyle(Theme.muted)
            Spacer()
            Text(value)
                .font(Theme.font(15, .bold))
                .foregroundStyle(valueColor)
                .multilineTextAlignment(.trailing)
        }
    }
}

/// Big full-width button.
struct PrimaryButton: View {
    let title: String
    var color: Color = Theme.coral
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Text(title)
                .font(Theme.font(18, .heavy))
                .foregroundStyle(.white)
                .frame(maxWidth: .infinity)
                .padding(.vertical, 14)
                .background(color, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
        }
        .buttonStyle(PressScaleStyle())
    }
}

extension Person {
    var initials: String { "\(firstName.prefix(1))\(lastName.prefix(1))".uppercased() }

    var avatarColor: Color {
        switch relation {
        case .mother, .father: return Color(hex: 0x6C8CFF)
        case .sibling: return Color(hex: 0x4FB5C8)
        case .partner, .spouse: return Color(hex: 0xFF6FA5)
        case .child: return Theme.yellow
        case .friend: return Color(hex: 0x58C98B)
        }
    }
}

extension Character {
    var educationSummary: String {
        if let degree = education.degree { return "Degree in \(degree)" }
        if education.stage == .college { return "In college (\(education.major ?? "undeclared"))" }
        if education.inSchool { return education.stage.label }
        if education.hasDiploma { return "High school diploma" }
        if education.droppedOut { return "Dropped out" }
        return age < 5 ? "Not in school yet" : "No diploma"
    }
}
