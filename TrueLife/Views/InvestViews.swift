import SwiftUI

/// A coin in its color with the ticker on it, or a bond certificate with the country's flag.
struct RowPicture: View {
    var pic: RowPic
    var body: some View {
        GeometryReader { g in
            let w = min(g.size.width, g.size.height)
            switch pic {
            case .coin(let col, let t):
                ZStack {
                    Circle().fill(Color(hex: UInt32(col.dropFirst(), radix: 16) ?? 0xE8A33D))
                    Circle().stroke(.black.opacity(0.25), lineWidth: w * 0.034)
                    Circle().fill(.white.opacity(0.2)).padding(w * 0.13)
                    Circle().stroke(.black.opacity(0.2), lineWidth: w * 0.028).padding(w * 0.13)
                    Text(t).font(Theme.font(w * (t.count > 3 ? 0.23 : 0.28), .heavy)).foregroundStyle(Color(hex: 0x1C2430)).lineLimit(1).fixedSize()
                }.frame(width: w, height: w).shadow(color: .black.opacity(0.3), radius: 1.5, y: 1)
            case .bond(let flag):
                ZStack {
                    RoundedRectangle(cornerRadius: w * 0.08).fill(Color(hex: 0xF6E7C1)).overlay(RoundedRectangle(cornerRadius: w * 0.08).stroke(Color(hex: 0xB98A3C), lineWidth: w * 0.045))
                    RoundedRectangle(cornerRadius: w * 0.04).stroke(Color(hex: 0xD9B86A), lineWidth: w * 0.023).padding(w * 0.08)
                    Text(flag).font(.system(size: w * 0.36))
                    Circle().fill(Color(hex: 0xD94F3D)).frame(width: w * 0.18, height: w * 0.18).offset(x: w * 0.24, y: w * 0.2)
                }.frame(width: w * 0.92, height: w * 0.76).frame(width: w, height: w)
            }
        }.accessibilityHidden(true)
    }
}

/// Five years of prices as a shaded line, green when it ended higher than it began.
struct PriceChart: View {
    @Environment(GameStore.self) private var store
    var asset: InvAsset
    var body: some View {
        let g = store.game, P = g.invChart(asset), top = (P.max() ?? 1), mx = max(top * 1.06, 0.0001), up = (asset.h.last ?? 0) >= (asset.h.first ?? 0), col = up ? Color(hex: 0x3FB573) : Color(hex: 0xF0604A), years = max(1, asset.h.count - 1)
        VStack(spacing: 2) {
            Text("\(years)-Year Performance").font(Theme.font(12, .bold)).foregroundStyle(Theme.muted)
            HStack(alignment: .top, spacing: 5) {
                VStack(alignment: .trailing) { Text(g.invAxis(top)); Spacer(minLength: 0); Text(g.invAxis(top / 2)); Spacer(minLength: 0); Text(g.invAxis(0)) }
                    .font(Theme.font(10, .semibold)).foregroundStyle(Color(hex: 0x9FB4D0)).lineLimit(1).fixedSize(horizontal: true, vertical: false).frame(height: 94)
                Canvas { ctx, size in
                    let h = size.height - 10, x = { (j: Int) in size.width * CGFloat(j) / CGFloat(max(1, P.count - 1)) }, y = { (v: Double) in 6 + (h - 6) * CGFloat(1 - v / mx) }
                    for k in [1.0, 0.5, 0] { ctx.stroke(Path { $0.move(to: CGPoint(x: 0, y: y(top * k))); $0.addLine(to: CGPoint(x: size.width, y: y(top * k))) }, with: .color(.white.opacity(0.12)), lineWidth: 1) }
                    var line = Path(); for (j, v) in P.enumerated() { let q = CGPoint(x: x(j), y: y(v)); if j == 0 { line.move(to: q) } else { line.addLine(to: q) } }
                    var area = line; area.addLine(to: CGPoint(x: size.width, y: h)); area.addLine(to: CGPoint(x: 0, y: h)); area.closeSubpath()
                    ctx.fill(area, with: .color(col.opacity(0.33))); ctx.stroke(line, with: .color(col), style: StrokeStyle(lineWidth: 2.2, lineJoin: .round))
                    for j in 0...years { let q = size.width * CGFloat(j) / CGFloat(years); ctx.stroke(Path { $0.move(to: CGPoint(x: q, y: h)); $0.addLine(to: CGPoint(x: q, y: h + 4)) }, with: .color(.white.opacity(0.6)), lineWidth: 1) }
                }.frame(height: 98)
            }
        }.accessibilityElement(children: .ignore).accessibilityLabel("\(up ? "Up" : "Down") over \(years) years")
    }
}

/// The front page with this year's headlines.
struct Newspaper: View {
    var name: String
    var lines: [String]
    private func serif(_ n: CGFloat) -> Font { .system(size: n, weight: .bold, design: .serif) }
    private func bars(_ L: [CGFloat], _ col: UInt32) -> some View { HStack(alignment: .bottom, spacing: 4) { ForEach(L.indices, id: \.self) { Rectangle().fill(Color(hex: col)).frame(width: 7, height: L[$0]) } } }
    var body: some View {
        let ink = Color(hex: 0x3A2620), tints: [UInt32] = [0x8F2A1D, 0x2A4470, 0x45306B, 0x34603D]
        VStack(spacing: 0) {
            Text("MONEY & MARKETS").font(serif(12)).tracking(1.4).frame(maxWidth: .infinity).padding(2).background(Color(hex: 0xE3A78F))
            Text(name).font(serif(17)).multilineTextAlignment(.center).padding(.top, 6).padding(.bottom, 4)
            Rectangle().frame(height: 1); Rectangle().frame(height: 1).padding(.top, 1)
            ForEach(lines.indices, id: \.self) { i in
                Text(lines[i]).font(serif(15)).foregroundStyle(Color(hex: tints[i % 4])).multilineTextAlignment(.center).fixedSize(horizontal: false, vertical: true).padding(.vertical, 9)
                Rectangle().frame(height: 1).opacity(0.33)
            }
            HStack(alignment: .bottom) { bars([8, 13, 10, 18, 15, 22, 19, 27, 24], 0x8A5A44); Spacer(minLength: 8); bars([24, 20, 25, 17, 19, 12, 15, 9, 14], 0x5D7A5A) }.padding(.top, 8).accessibilityHidden(true)
        }
        .foregroundStyle(ink).padding(.horizontal, 14).padding(.top, 12).padding(.bottom, 8).frame(width: 240).background(Color(hex: 0xF3DCC8)).rotationEffect(.degrees(-1)).shadow(color: .black.opacity(0.45), radius: 8, y: 6)
    }
}

/// Share prices sliding by, twice over so the strip never ends.
struct PriceTicker: View {
    var items: [(String, Bool)]
    @State private var width: CGFloat = 0
    @State private var on = false
    private var strip: some View {
        HStack(spacing: 22) { ForEach(items.indices, id: \.self) { i in Text(items[i].0).font(Theme.font(14, .heavy)).foregroundStyle(items[i].1 ? Theme.green : Theme.coral) } }.padding(.trailing, 22).fixedSize()
    }
    var body: some View {
        Color(hex: 0x0B0D10).frame(height: 30).overlay(alignment: .leading) {
            HStack(spacing: 0) { strip.background(GeometryReader { g in Color.clear.onAppear { start(g.size.width) } }); strip }.fixedSize().offset(x: on ? -width : 0)
        }
        .clipShape(RoundedRectangle(cornerRadius: 8)).accessibilityHidden(true)
    }
    private func start(_ w: CGFloat) {
        guard !on, w > 0 else { return }
        width = w; if Motion.calm { return }
        withAnimation(.linear(duration: 80).repeatForever(autoreverses: false)) { on = true }
    }
}
