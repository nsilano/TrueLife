import SwiftUI

struct HeaderView: View {
    let character: Character

    var body: some View {
        HStack(spacing: 12) {
            AvatarView(initials: character.initials, size: 54)
            VStack(alignment: .leading, spacing: 0) {
                Text(character.fullName)
                    .font(Theme.font(22, .heavy))
                    .foregroundStyle(Theme.text)
                    .lineLimit(1)
                    .minimumScaleFactor(0.7)
                Text("\(character.occupation) · Age \(character.age)")
                    .font(Theme.font(14))
                    .foregroundStyle(Theme.muted)
                    .lineLimit(1)
            }
            Spacer(minLength: 8)
            VStack(alignment: .trailing, spacing: 0) {
                Text(Fmt.moneyShort(character.money))
                    .font(Theme.font(24, .heavy))
                    .foregroundStyle(character.money < 0 ? Theme.coral : Theme.green)
                    .lineLimit(1)
                    .minimumScaleFactor(0.6)
                    .contentTransition(.numericText())
                Text("Bank")
                    .font(Theme.font(12))
                    .foregroundStyle(Theme.muted)
            }
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 12)
        .background(Theme.panel.ignoresSafeArea(edges: .top))
        .overlay(alignment: .bottom) {
            Rectangle().fill(Theme.divider).frame(height: 1)
        }
        .animation(.default, value: character.money)
    }
}

struct AvatarView: View {
    let initials: String
    var size: CGFloat = 54
    var color: Color = Theme.coral

    var body: some View {
        Text(initials)
            .font(Theme.font(size * 0.38, .heavy))
            .foregroundStyle(.white)
            .frame(width: size, height: size)
            .background(color, in: Circle())
            .overlay(Circle().strokeBorder(.white.opacity(0.35), lineWidth: 2))
    }
}
