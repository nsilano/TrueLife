import SwiftUI

/// Turn back the clock: pick how many years to go back; the life returns to exactly how it was at that age.
/// Web twin: `clockHtml` in web/src/ui.js.
struct ClockPopup: View {
    @Environment(GameStore.self) private var store

    var body: some View {
        ZStack(alignment: .topLeading) {
            ViewThatFits(in: .vertical) {
                content(row: 54, gap: 14)
                content(row: 42, gap: 7)
                ScrollView { content(row: 42, gap: 7) }.scrollIndicators(.hidden)
            }
            .padding(.top, 50).padding(.bottom, 8)
            .frame(maxWidth: 400, maxHeight: .infinity).frame(maxWidth: .infinity)
            Button { store.backYears = nil } label: {
                Image(systemName: "xmark").font(.system(size: 16, weight: .black)).foregroundStyle(.white)
                    .frame(width: 36, height: 36).overlay(Circle().stroke(.white, lineWidth: 2.5)).contentShape(Circle())
            }.buttonStyle(.plain).accessibilityLabel("Close").padding(.top, 6)
        }.padding(.horizontal, 18)
    }

    private func content(row: CGFloat, gap: CGFloat) -> some View {
        VStack(spacing: gap + 6) {
            VStack(spacing: gap) {
                HStack(spacing: 10) {
                    if let ui = ArtImage.image("turn_back_clock") { Image(uiImage: ui).resizable().scaledToFit().frame(width: 46, height: 46).accessibilityHidden(true) }
                    Text("Turn Back the Clock").font(Theme.font(25, .heavy)).foregroundStyle(.white).lineLimit(1).minimumScaleFactor(0.7)
                }
                Text("Everything since then will be undone.").font(Theme.font(17)).foregroundStyle(Theme.text).multilineTextAlignment(.center)
                ForEach(store.backChoices, id: \.ago) { o in choice(o.ago, o.age, row) }
            }
            .padding(.horizontal, 20).padding(.vertical, 20)
            .background(Theme.statsBackground.opacity(0.72), in: RoundedRectangle(cornerRadius: 24))
            Button { store.goBack() } label: {
                Text("Go Back").font(Theme.font(21, .black)).foregroundStyle(.white).frame(maxWidth: .infinity, minHeight: 58)
                    .background(LinearGradient(colors: [Color(hex: 0x2FB24B), Color(hex: 0x1E9638)], startPoint: .top, endPoint: .bottom), in: Capsule())
                    .overlay(Capsule().stroke(.white, lineWidth: 4)).overlay(Capsule().stroke(Color(hex: 0x1E9638), lineWidth: 3).padding(-3))
            }.buttonStyle(.plain).padding(.horizontal, 4)
        }
    }

    private func choice(_ ago: Int, _ age: Int, _ height: CGFloat) -> some View {
        let on = store.backYears == ago
        return Button { store.backYears = ago } label: {
            HStack(spacing: 20) {
                RoundedRectangle(cornerRadius: 5).fill(Color(hex: 0x03070D)).frame(width: 36, height: 36)
                    .overlay { if on { Image(systemName: "checkmark").font(.system(size: 20, weight: .black)).foregroundStyle(.white) } }
                (Text("\(ago) year\(ago == 1 ? "" : "s") ago").font(Theme.font(18, .heavy)).foregroundStyle(Theme.yellow)
                    + Text(" (Age \(age))").font(Theme.font(18)).foregroundStyle(Theme.text)).lineLimit(1).minimumScaleFactor(0.7)
                Spacer(minLength: 0)
            }.padding(.horizontal, 18).frame(height: height).background(Theme.muted.opacity(0.2)).contentShape(Rectangle())
        }.buttonStyle(.plain).accessibilityAddTraits(on ? [.isSelected] : [])
    }
}
