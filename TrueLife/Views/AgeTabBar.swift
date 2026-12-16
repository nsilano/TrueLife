import SwiftUI

/// Bottom bar: Me, Work, [AGE], People, Do.
struct AgeTabBar: View {
    let ageEnabled: Bool
    let age: Int
    let onTab: (GameTab) -> Void
    let onAge: () -> Void

    var body: some View {
        HStack(spacing: 0) {
            tabButton(.me)
            tabButton(.work)
            Color.clear.frame(maxWidth: .infinity)
            tabButton(.people)
            tabButton(.doing)
        }
        .frame(height: 74)
        .background(Theme.panel)
        .overlay(alignment: .top) {
            Rectangle().fill(Theme.divider).frame(height: 1)
        }
        .overlay(alignment: .top) {
            AgeButton(enabled: ageEnabled, action: onAge)
                .offset(y: -26)
        }
        .sensoryFeedback(.impact(weight: .medium), trigger: age)
    }

    private func tabButton(_ tab: GameTab) -> some View {
        Button {
            onTab(tab)
        } label: {
            VStack(spacing: 4) {
                Image(systemName: tab.symbol)
                    .font(.system(size: 21, weight: .medium))
                Text(tab.title)
                    .font(Theme.font(12, .semibold))
            }
            .foregroundStyle(Theme.muted)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(tab.title)
    }
}

private struct AgeButton: View {
    let enabled: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            VStack(spacing: -6) {
                Image(systemName: "plus")
                    .font(.system(size: 28, weight: .heavy))
                Text("AGE")
                    .font(Theme.font(18, .heavy))
            }
            .foregroundStyle(.white)
            .frame(width: 90, height: 90)
            .background(Theme.coral, in: Circle())
            .overlay(Circle().strokeBorder(Theme.background, lineWidth: 5))
            .shadow(color: .black.opacity(0.35), radius: 8, y: 4)
        }
        .buttonStyle(PressScaleStyle())
        .disabled(!enabled)
        .opacity(enabled ? 1 : 0.55)
        .accessibilityLabel("Age up one year")
    }
}

struct PressScaleStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? 0.93 : 1)
            .animation(.spring(response: 0.25, dampingFraction: 0.6), value: configuration.isPressed)
    }
}
