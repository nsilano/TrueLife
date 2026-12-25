import SwiftUI

extension Theme {
    /// Popups spring up from slightly smaller instead of appearing instantly.
    static let popupIn = AnyTransition.scale(scale: 0.9).combined(with: .opacity)
    static let blue = Color(hex: 0x0078D4)
    static let ember = Color(hex: 0xE63312)
    static let sky = Color(hex: 0x59C2FF)
    static let pink = Color(hex: 0xFF5FA2)
}

/// A sprite-sheet picture from Resources/Icons (nil if the file is missing).
enum ArtImage {
    private static var cache: [String: UIImage] = [:]
    static func image(_ name: String) -> UIImage? {
        guard !name.isEmpty, name != "-" else { return nil }
        if let i = cache[name] { return i }
        let path = Bundle.main.path(forResource: name, ofType: "png", inDirectory: "Icons") ?? Bundle.main.path(forResource: name, ofType: "png")
        guard let path, let i = UIImage(contentsOfFile: path) else { return nil }
        cache[name] = i; return i
    }
}

/// The picture for a row or popup header: the art icon when there is one, otherwise the SF Symbol.
struct IconTile: View {
    var icon: String
    var art: String? = nil
    var size: CGFloat = 34
    var warn = false
    var body: some View {
        if let k = art, let ui = ArtImage.image(k) {
            Image(uiImage: ui).resizable().scaledToFit().padding(3).frame(width: size, height: size)
                .background(Theme.divider.opacity(0.7), in: RoundedRectangle(cornerRadius: 10)).shadow(color: .black.opacity(0.25), radius: 1.5, y: 1)
        } else {
            Image(systemName: Row.symbol(icon)).font(.system(size: size * 0.5, weight: .semibold)).foregroundStyle(warn ? Theme.coral : Theme.yellow)
                .frame(width: size, height: size).background(Theme.divider.opacity(0.7), in: RoundedRectangle(cornerRadius: 10))
        }
    }
}

/// One tappable row: icon, title, subtitle and a trailing chevron or tag.
struct Row: View {
    var icon: String = "sparkle"
    var art: String? = nil
    var key: String? = nil
    var title: String
    var title2: String? = nil
    var sub: String? = nil
    var tag: String? = nil
    var bar: Int? = nil
    var nav = false
    var warn = false
    var off = false
    var action: (() -> Void)? = nil

    var body: some View {
        let content = HStack(spacing: 12) {
            // A row shows its own picture or a blank space, never a stand-in symbol. Pass art "-" to force a blank.
            if let k = art ?? (key == "-" ? nil : Art.menuIcon(key, title)), ArtImage.image(k) != nil { IconTile(icon: icon, art: k, warn: warn) } else { Color.clear.frame(width: 34, height: 34) }
            VStack(alignment: .leading, spacing: 1) {
                (Text(title).font(Theme.font(16, .semibold)) + Text(title2.map { " \($0)" } ?? "").font(Theme.font(14)))
                    .foregroundStyle(Theme.text)
                if let sub, !sub.isEmpty { Text(sub).font(Theme.font(12)).foregroundStyle(Theme.muted).fixedSize(horizontal: false, vertical: true) }
                if let bar {
                    GeometryReader { g in
                        ZStack(alignment: .leading) {
                            Capsule().fill(Theme.divider)
                            Capsule().fill(Theme.barColor(bar)).frame(width: g.size.width * CGFloat(max(0, min(100, bar))) / 100)
                        }
                    }.frame(height: 7).padding(.top, 3)
                }
            }
            Spacer(minLength: 4)
            if let tag { Text(tag).font(Theme.font(11, .bold)).foregroundStyle(Theme.muted).padding(.horizontal, 8).padding(.vertical, 3).background(Theme.divider, in: Capsule()) }
            if nav { Image(systemName: "chevron.right").font(.system(size: 12, weight: .bold)).foregroundStyle(Theme.muted) }
        }
        .padding(.horizontal, 14).padding(.vertical, 10)
        .background(Theme.panel, in: RoundedRectangle(cornerRadius: 14))
        .contentShape(Rectangle())
        .opacity(off ? 0.4 : 1)
        if let action, !off { Button(action: action) { content }.buttonStyle(.plain) } else { content }
    }

    /// Maps the web icon names to SF Symbols.
    static func symbol(_ name: String) -> String {
        let m: [String: String] = ["run": "figure.run", "party": "party.popper", "book": "book.fill", "cross": "cross.case.fill", "mask": "theatermasks.fill",
            "doc": "doc.text.fill", "sun": "sun.max.fill", "pencil": "pencil", "exit": "rectangle.portrait.and.arrow.right", "bolt": "bolt.fill", "leaf": "leaf.fill",
            "plane": "airplane", "music": "music.note", "film": "film", "camera": "camera.fill", "heart": "heart.fill", "gift": "gift.fill", "baby": "figure.and.child.holdinghands",
            "car": "car.fill", "scale": "scalemass.fill", "dice": "dice.fill", "paw": "pawprint.fill", "bag": "bag.fill", "home": "house.fill", "coin": "dollarsign.circle.fill",
            "ring": "circle.circle", "chat": "bubble.left.fill", "moon": "moon.fill", "spark": "sparkles", "scissors": "scissors", "wrench": "wrench.and.screwdriver.fill",
            "shield": "shield.fill", "star": "star.fill", "chart": "chart.line.uptrend.xyaxis", "cap": "graduationcap.fill", "school": "building.columns.fill", "columns": "building.columns.fill",
            "tooth": "mouth.fill", "pill": "pills.fill", "cup": "cup.and.saucer.fill", "heartx": "heart.slash.fill", "vehicle": "sailboat.fill", "globe": "globe", "briefcase": "briefcase.fill", "x": "xmark.circle.fill",
            "people": "person.2.fill", "handshake": "hands.sparkles.fill", "wink": "face.smiling", "shades": "sunglasses.fill", "angry": "flame.fill", "clown": "theatermasks.fill",
            "devil": "flame", "clock": "clock.fill", "megaphone": "megaphone.fill", "wave": "hand.wave.fill", "flag": "flag.fill", "hourglass": "hourglass", "muscle": "dumbbell.fill",
            "tire": "gearshape.2.fill", "trash": "trash.fill", "hammer": "hammer.fill", "suv": "car.side.fill", "wallet": "creditcard.fill", "id": "person.text.rectangle.fill", "lock": "lock.fill"]
        return m[name] ?? "sparkle"
    }
}

struct SectionTitle: View {
    var text: String
    var art: String? = nil
    init(_ t: String, art: String? = nil) { text = t; self.art = art }
    var body: some View { HStack(spacing: 6) { if let art, let ui = ArtImage.image(art) { Image(uiImage: ui).resizable().scaledToFit().frame(width: 20, height: 20) }; label } }
    private var label: some View { Text(text.uppercased()).font(Theme.font(11, .bold)).foregroundStyle(Theme.muted).tracking(1).padding(.top, 10).frame(maxWidth: .infinity, alignment: .leading) }
}

struct Note: View {
    var text: String
    init(_ t: String) { text = t }
    var body: some View { Text(text).font(Theme.font(13)).foregroundStyle(Theme.muted).padding(14).frame(maxWidth: .infinity, alignment: .leading).background(Theme.panel, in: RoundedRectangle(cornerRadius: 14)) }
}

struct StatBarRow: View {
    var label: String
    var value: Int
    var art: String? = nil
    var color: Color? = nil
    var delta: Int? = nil
    var labelWidth: CGFloat? = nil
    var body: some View {
        HStack {
            if let art, let ui = ArtImage.image(art) { Image(uiImage: ui).resizable().scaledToFit().frame(width: 20, height: 20) }
            Text(label).font(Theme.font(14, .semibold)).foregroundStyle(Theme.text).lineLimit(labelWidth == nil ? 1 : 2).minimumScaleFactor(0.8).frame(width: labelWidth ?? (label.count > 8 ? 100 : 72), alignment: .leading)
            GeometryReader { g in
                ZStack(alignment: .leading) {
                    Capsule().fill(Theme.divider)
                    Capsule().fill(color ?? Theme.barColor(value)).frame(width: g.size.width * CGFloat(value) / 100)
                }
            }.frame(height: 10)
            Text("\(value)").font(Theme.font(14, .bold)).foregroundStyle(Theme.text).frame(width: 34, alignment: .trailing)
            if let delta { Text(Fmt.signed(delta)).font(Theme.font(12, .bold)).foregroundStyle(delta == 0 ? Theme.muted : delta > 0 ? Theme.green : Theme.coral).frame(width: 34, alignment: .trailing) }
        }
    }
}

/// A scrolling page of rows with a title, used by every sub-menu.
struct Page<Content: View>: View {
    var title: String
    @ViewBuilder var content: () -> Content
    /// Rows ease in (fade and rise) when a screen opens instead of snapping into place.
    @State private var shown = false
    var body: some View {
        ScrollView {
            LazyVStack(spacing: 8) { content() }.padding(.horizontal, 14).padding(.vertical, 10)
                .opacity(shown ? 1 : 0).offset(y: shown ? 0 : 18)
        }
        .onAppear { withAnimation(.easeOut(duration: 0.38)) { shown = true } }
        .background(Theme.background.ignoresSafeArea())
        .navigationTitle(title).navigationBarTitleDisplayMode(.inline)
        .toolbarBackground(Theme.panel, for: .navigationBar).toolbarBackground(.visible, for: .navigationBar)
    }
}

// MARK: - Popup (matches the reference: orange border, banner, blue buttons)

private struct PopupCloseKey: EnvironmentKey { static let defaultValue: (() -> Void)? = nil }
private struct PopupCloseLabelKey: EnvironmentKey { static let defaultValue = "Never mind" }
extension EnvironmentValues {
    /// Popups have no website-style X: when set, PopupBox shows this as a "Never mind" button at the bottom.
    var popupClose: (() -> Void)? { get { self[PopupCloseKey.self] } set { self[PopupCloseKey.self] = newValue } }
    var popupCloseLabel: String { get { self[PopupCloseLabelKey.self] } set { self[PopupCloseLabelKey.self] = newValue } }
}

struct PopupBox<Inner: View>: View {
    @Environment(\.popupClose) private var popupClose
    @Environment(\.popupCloseLabel) private var popupCloseLabel
    var border: Color = Theme.ember
    var banner: String? = nil
    var bannerName: String? = nil
    var bannerColor: Color = Theme.ember
    var title: String
    var icon: String = "sparkles"
    var art: String? = nil
    /// Turn off when the content uses its own swipes.
    var scrolls = true
    @ViewBuilder var content: () -> Inner

    var body: some View {
        VStack(spacing: 12) {
            if let banner {
                HStack { if let bn = bannerName { Text(bn).font(Theme.font(15, .bold)).foregroundStyle(.white).padding(.leading, 40) }; Spacer()
                    Text(banner).font(Theme.font(20, .heavy)).italic().foregroundStyle(.white).padding(.trailing, 20).padding(.leading, 40).frame(height: 36)
                        .background(LinearGradient(colors: [bannerColor.opacity(0), bannerColor.opacity(0.55), bannerColor], startPoint: .leading, endPoint: .trailing))
                }.padding(.top, 34).padding(.leading, 70).padding(.trailing, -5)
            }
            HStack(spacing: 10) {
                if art != nil { IconTile(icon: icon, art: art, size: 34) } else {
                Image(systemName: Row.symbol(icon)).font(.system(size: 15, weight: .bold)).foregroundStyle(Theme.yellow)
                    .frame(width: 30, height: 30).background(.white.opacity(0.08), in: RoundedRectangle(cornerRadius: 9)) }
                Text(title).font(Theme.font(18, .bold)).foregroundStyle(Theme.sky).multilineTextAlignment(.center)
            }.padding(.horizontal, 14).padding(.top, banner == nil ? 24 : 2)
            if scrolls { PopupScroll { VStack(spacing: 12) { content() }.padding(.bottom, 4) } } else { content() }
            if let popupClose { BlueButton(text: popupCloseLabel, action: popupClose).padding(.horizontal, 22) }
        }
        .padding(.bottom, 16)
        .frame(maxWidth: 320)
        .background(Color(hex: 0x202224), in: RoundedRectangle(cornerRadius: 24))
        .overlay(RoundedRectangle(cornerRadius: 24).stroke(border, lineWidth: 5))
        .clipShape(RoundedRectangle(cornerRadius: 24))
        .padding(.horizontal, 36)
        .shadow(color: .black.opacity(0.5), radius: 20, y: 8)
    }
}

/// Popup body that is only as tall as its content, and scrolls when the content is taller than the screen.
struct PopupScroll<Content: View>: View {
    @ViewBuilder var content: () -> Content
    @State private var height: CGFloat? = nil
    var body: some View {
        ScrollView {
            content().frame(maxWidth: .infinity).background(GeometryReader { g in Color.clear.preference(key: PopupHeightKey.self, value: g.size.height) })
        }
        .scrollBounceBehavior(.basedOnSize)
        .frame(maxHeight: height)
        .onPreferenceChange(PopupHeightKey.self) { height = $0 }
    }
}
private struct PopupHeightKey: PreferenceKey {
    static let defaultValue: CGFloat = 0
    static func reduce(value: inout CGFloat, nextValue: () -> CGFloat) { value = max(value, nextValue()) }
}

struct BlueButton: View {
    var text: String
    var enabled = true
    var action: () -> Void
    var body: some View {
        Button(action: action) {
            Text(text).font(Theme.font(17, .medium)).foregroundStyle(.white).multilineTextAlignment(.center)
                .frame(maxWidth: .infinity, minHeight: 46).padding(.horizontal, 10)
                .background(Theme.blue, in: RoundedRectangle(cornerRadius: 12))
                .shadow(color: Color(hex: 0x00417A), radius: 0, y: 3)
        }.disabled(!enabled).opacity(enabled ? 1 : 0.4).buttonStyle(.plain)
    }
}

/// A feature that exists but is switched off for now.
func lockedRow(_ icon: String, _ title: String, key: String? = nil, art: String? = nil, sub: String = "Locked · coming soon") -> some View {
    Row(icon: icon, art: art, key: key, title: title, sub: sub, tag: "🔒", off: true)
}

/// In-game dropdown (replaces the system menu Picker): a header row that expands into a scrollable list inline.
struct Dropdown: View {
    @Binding var selection: String
    var options: [(value: String, label: String)]
    /// Draw its own box (use in popups); the new-life form already wraps fields in one.
    var boxed = false
    @State private var open = false

    private var current: String { options.first { $0.value == selection }?.label ?? options.first?.label ?? "" }

    var body: some View {
        let inner = VStack(spacing: 0) {
            Button { withAnimation(.easeOut(duration: 0.15)) { open.toggle() } } label: {
                HStack(spacing: 8) {
                    Text(current).lineLimit(1).frame(maxWidth: .infinity, alignment: .leading)
                    Image(systemName: "chevron.down").font(.system(size: 12, weight: .bold)).foregroundStyle(Theme.muted)
                        .rotationEffect(.degrees(open ? 180 : 0))
                }.frame(minHeight: 36).contentShape(Rectangle())
            }.buttonStyle(.plain)
            if open {
                Divider().overlay(Theme.divider)
                ScrollViewReader { proxy in
                    ScrollView {
                        LazyVStack(alignment: .leading, spacing: 0) {
                            ForEach(options, id: \.value) { o in
                                Button { selection = o.value; withAnimation(.easeOut(duration: 0.15)) { open = false } } label: {
                                    Text(o.label).font(Theme.font(14, .semibold)).foregroundStyle(o.value == selection ? Color(hex: 0x9FD0FF) : Theme.text)
                                        .frame(maxWidth: .infinity, alignment: .leading).padding(.vertical, 7).padding(.horizontal, 6)
                                        .background(o.value == selection ? Color(hex: 0x12355F) : Color.clear).contentShape(Rectangle())
                                }.buttonStyle(.plain).id(o.value)
                                Divider().overlay(Theme.divider.opacity(0.6))
                            }
                        }
                    }.frame(maxHeight: 150).onAppear { proxy.scrollTo(selection, anchor: .center) }
                }
            }
        }
        if boxed {
            inner.font(Theme.font(14, .semibold)).foregroundStyle(Theme.text).padding(.horizontal, 12)
                .background(Color(hex: 0x0B1626), in: RoundedRectangle(cornerRadius: 10))
                .overlay(RoundedRectangle(cornerRadius: 10).stroke(open ? Theme.sky : Theme.divider, lineWidth: 2))
        } else { inner }
    }
}

/// Popup meters: labels share one width so every bar starts at the same spot, with tight spacing.
struct PopupMeters: View {
    var items: [(String, Int)]
    var tones: [String: String] = [:]
    var deltas: [String: Int] = [:]
    var inverted: Set<String> = []
    var body: some View {
        let w = CGFloat(min(150, Int((Double(items.map { $0.0.count }.max() ?? 6)) * 7.4 + 4)))
        VStack(spacing: 5) {
            ForEach(Array(items.enumerated()), id: \.offset) { (_, m) in
                HStack(spacing: 10) {
                    Text(m.0).font(Theme.font(14, .bold)).foregroundStyle(Theme.text).frame(width: w, alignment: .trailing)
                    GeometryReader { geo in
                        ZStack(alignment: .leading) {
                            Rectangle().fill(Color(hex: 0x26292B))
                            Rectangle().fill(tones[m.0] == "yes" ? Theme.green : tones[m.0] == "no" ? Theme.coral : tones[m.0] == "intensity" ? Color(hex: 0x59C2FF) : Theme.barColor(m.0 == "Craziness" ? 100 - m.1 : m.1)).frame(width: max(0, geo.size.width * CGFloat(m.1) / 100))
                        }
                    }.frame(height: 14)
                    if let d = deltas[m.0] { Text(Fmt.signed(d)).font(Theme.font(12, .bold)).foregroundStyle(d == 0 ? Theme.muted : (d > 0) != inverted.contains(m.0) ? Theme.green : Theme.coral).frame(width: 34, alignment: .trailing) }
                }
            }
        }.padding(.horizontal, 18)
    }
}
