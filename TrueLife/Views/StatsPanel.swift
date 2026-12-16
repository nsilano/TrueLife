import SwiftUI

/// The five stat bars under the tab bar.
struct StatsPanel: View {
    let stats: Stats

    var body: some View {
        VStack(spacing: 7) {
            ForEach(StatKind.allCases) { kind in
                StatRow(label: kind.label, value: stats[kind])
            }
        }
        .padding(.horizontal, 18)
        .padding(.top, 12)
        .padding(.bottom, 8)
        .background(Theme.statsBackground.ignoresSafeArea(edges: .bottom))
    }
}

struct StatRow: View {
    let label: String
    let value: Int
    var labelWidth: CGFloat = 64

    var body: some View {
        HStack(spacing: 10) {
            Text(label)
                .font(Theme.font(14, .semibold))
                .foregroundStyle(Theme.muted)
                .frame(width: labelWidth, alignment: .leading)
            MeterBar(value: value)
            Text("\(value)")
                .font(Theme.font(14, .bold))
                .foregroundStyle(Theme.text)
                .monospacedDigit()
                .frame(width: 32, alignment: .trailing)
                .contentTransition(.numericText())
        }
        .accessibilityElement(children: .combine)
        .accessibilityLabel("\(label) \(value) out of 100")
    }
}

/// Rounded 0–100 bar, colored by value.
struct MeterBar: View {
    let value: Int
    var height: CGFloat = 12
    var color: Color? = nil

    var body: some View {
        GeometryReader { geo in
            ZStack(alignment: .leading) {
                Capsule().fill(Theme.divider)
                Capsule()
                    .fill(color ?? Theme.barColor(value))
                    .frame(width: max(0, geo.size.width * CGFloat(min(100, max(0, value))) / 100))
            }
        }
        .frame(height: height)
        .animation(.easeOut(duration: 0.35), value: value)
    }
}
