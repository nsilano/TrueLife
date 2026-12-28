import SwiftUI

extension Theme {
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
    var pic: RowPic? = nil
    var body: some View {
        if let pic { RowPicture(pic: pic).padding(1).frame(width: size, height: size) } else if let k = art, let ui = ArtImage.image(k) {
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
    var portrait: PortraitIdentity? = nil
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
    var tone = ""
    var pic: RowPic? = nil
    var action: (() -> Void)? = nil

    var body: some View {
        let content = HStack(spacing: 12) {
            // Every row has a picture: its own, or the one that fits its name best.
            if let portrait { LifePortrait(portrait, 36) } else { IconTile(icon: icon, art: art ?? Art.menuIcon(key, title, icon), warn: warn, pic: pic) }
            VStack(alignment: .leading, spacing: 1) {
                (Text(title).font(Theme.font(16, .semibold)) + Text(title2.map { " \($0)" } ?? "").font(Theme.font(14)))
                    .foregroundStyle(Theme.text)
                if let sub, !sub.isEmpty { Text(sub).font(Theme.font(12, tone.isEmpty ? .medium : .bold)).foregroundStyle(tone == "up" ? Theme.green : tone == "dn" ? Theme.coral : Theme.muted).fixedSize(horizontal: false, vertical: true) }
                if let bar {
                    LiveBar(value: bar).frame(height: 7).padding(.top, 3)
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

private struct BarsHeldKey: EnvironmentKey { static let defaultValue = false }
private struct BarsFillKey: EnvironmentKey { static let defaultValue = false }
extension EnvironmentValues {
    /// True while a prompt or page covers the bars: they keep the old value, and move once you can see them again.
    var barsHeld: Bool { get { self[BarsHeldKey.self] } set { self[BarsHeldKey.self] = newValue } }
    /// True inside prompts: bars run up from empty (or from the old value) as the prompt opens.
    var barsFill: Bool { get { self[BarsFillKey.self] } set { self[BarsFillKey.self] = newValue } }
}

/// A bar that moves to its new value. A green or red strip marks the gain or loss first, then the bar follows.
struct LiveBar: View {
    @Environment(\.barsHeld) private var held
    @Environment(\.barsFill) private var fills
    var value: Int
    var color: Color? = nil
    var from: Int? = nil
    var good: Bool? = nil
    var track: Color = Theme.divider
    var square = false
    @State private var fill: Double?
    @State private var strip = 0.0
    @State private var stripGood: Bool?

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: square ? 0 : 20), at = fill ?? Double(start)
        GeometryReader { g in
            ZStack(alignment: .leading) {
                shape.fill(track)
                if let stripGood { shape.fill(stripGood ? Color(hex: 0xD6FFE9) : Color(hex: 0xC81E1E)).frame(width: width(strip, g.size.width)) }
                shape.fill(color ?? Theme.barColor(Int(at))).frame(width: width(at, g.size.width))
            }
        }
        .onAppear {
            guard fill == nil else { return }
            fill = Double(start)
            if start != value { move(0.3, marked: from != nil) }
        }
        .onChange(of: value) { _, _ in if !held { move(0.06) } }
        .onChange(of: held) { _, h in if !h { move(Motion.barWait) } }
    }

    private var start: Int { fills && !Motion.calm ? max(0, min(100, from ?? 0)) : value }
    private func width(_ v: Double, _ w: CGFloat) -> CGFloat { w * CGFloat(max(0, min(100, v))) / 100 }
    private func move(_ wait: Double, marked: Bool = true) {
        let a = fill ?? Double(value), b = Double(value), up = b > a
        guard a != b else { return }
        if Motion.calm { stripGood = nil; fill = b; return }
        stripGood = marked ? (good ?? up) : nil; strip = a
        withAnimation(Motion.ease(up ? Motion.barFast : Motion.bar).delay(up ? wait : wait + Motion.barHold)) { strip = b }
        withAnimation(Motion.ease(up ? Motion.bar : Motion.barFast * 1.4).delay(up && marked ? wait + Motion.barFast * 0.6 : wait)) { fill = b }
    }
}

/// A whole number that counts through the values in between while it animates.
private struct CountingText: View, Animatable {
    var n: Double
    var animatableData: Double { get { n } set { n = newValue } }
    var body: some View { Text("\(Int(n.rounded()))") }
}

/// The number beside a bar, counting in step with it.
struct LiveNumber: View {
    @Environment(\.barsHeld) private var held
    @Environment(\.barsFill) private var fills
    var value: Int
    var from: Int? = nil
    @State private var n: Double?
    var body: some View {
        CountingText(n: n ?? Double(start))
            .accessibilityLabel("\(value)")
            .onAppear { guard n == nil else { return }; n = Double(start); if start != value { move(0.3) } }
            .onChange(of: value) { _, _ in if !held { move(0.06) } }
            .onChange(of: held) { _, h in if !h { move(Motion.barWait) } }
    }
    private var start: Int { fills && !Motion.calm ? max(0, min(100, from ?? 0)) : value }
    private func move(_ wait: Double) {
        guard n != Double(value) else { return }
        if Motion.calm { n = Double(value); return }
        let up = Double(value) > (n ?? 0)
        withAnimation(Motion.ease(Motion.bar).delay(up ? wait + Motion.barFast * 0.6 : wait)) { n = Double(value) }
    }
}

/// The +3 or −5 beside a stat: hidden while the bars are held, then it hops in from the side the bar moved to.
struct DeltaChip: View {
    @Environment(\.barsHeld) private var held
    var value: Int
    var delta: Int
    @State private var shownFor: Int?
    var body: some View {
        let on = Motion.calm || shownFor == value
        Text(Fmt.signed(delta)).font(Theme.font(12, .bold)).foregroundStyle(delta == 0 ? Theme.muted : delta > 0 ? Theme.green : Theme.coral)
            .scaleEffect(on ? 1 : 0.6).offset(y: on ? 0 : (delta > 0 ? 12 : -12)).opacity(on ? 1 : 0)
            .onAppear { if !held { show(0.06) } }
            .onChange(of: value) { _, _ in if !held { show(0.06) } }
            .onChange(of: held) { _, h in if !h { show(Motion.barWait) } }
    }
    private func show(_ wait: Double) {
        guard shownFor != value else { return }
        withAnimation(.spring(response: 0.36, dampingFraction: 0.5).delay(wait + 0.12)) { shownFor = value }
    }
}

/// Part of a prompt that fades and rises into place just after the box itself.
struct RiseIn: ViewModifier {
    var delay: Double
    @State private var on = false
    func body(content: Content) -> some View {
        let show = on || Motion.calm
        content.opacity(show ? 1 : 0).offset(y: show ? 0 : 12)
            .onAppear { withAnimation(Motion.ease(Motion.row).delay(Motion.swapWait + delay)) { on = true } }
    }
}

struct StatBarRow: View {
    var label: String
    var value: Int
    var art: String? = nil
    var color: Color? = nil
    var delta: Int? = nil
    var labelWidth: CGFloat? = nil
    /// Keeps the room for the +/− even when this row has none, so every bar in the group has the same length.
    var deltaColumn = false
    /// Prompts that know what changed: where the bar starts, and whether the change is good news.
    var from: Int? = nil
    var good: Bool? = nil
    var body: some View {
        HStack {
            if let art, let ui = ArtImage.image(art) { Image(uiImage: ui).resizable().scaledToFit().frame(width: 20, height: 20) }
            Text(label).font(Theme.font(14, .semibold)).foregroundStyle(Theme.text).lineLimit(labelWidth == nil ? 1 : 2).minimumScaleFactor(0.8).frame(width: labelWidth ?? (label.count > 8 ? 100 : 72), alignment: .leading)
            LiveBar(value: value, color: color, from: from, good: good).frame(height: 10)
            LiveNumber(value: value, from: from).font(Theme.font(14, .bold)).foregroundStyle(Theme.text).frame(width: 34, alignment: .trailing)
            if let delta { DeltaChip(value: value, delta: delta).frame(width: 34, alignment: .trailing) } else if deltaColumn { Color.clear.frame(width: 34, height: 1) }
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
    var portrait: PortraitIdentity? = nil
    /// The people a prompt is about: one takes the picture's place, more stand in a row under the title.
    var faces: [PortraitIdentity] = []
    var bannerColor: Color = Theme.ember
    var title: String
    var icon: String = "sparkles"
    var art: String? = nil
    var pic: RowPic? = nil
    /// Turn off when the content uses its own swipes.
    var scrolls = true
    /// Buttons held below the scrolling part, so a long prompt on a small phone never hides them.
    var foot: AnyView? = nil
    @ViewBuilder var content: () -> Inner
    /// The ribbon and the picture come in after the box.
    @State private var opened = false

    var body: some View {
        let on = opened || Motion.calm
        VStack(spacing: 12) {
            if let banner {
                HStack { if let bn = bannerName { Text(bn).font(Theme.font(15, .bold)).foregroundStyle(.white).lineLimit(2).minimumScaleFactor(0.8).padding(.leading, 40) }; Spacer(minLength: 0)
                    Text(banner).font(Theme.font(20, .heavy)).italic().foregroundStyle(.white).lineLimit(1).minimumScaleFactor(0.7).padding(.trailing, 20).padding(.leading, 40).frame(height: 36)
                        .background(LinearGradient(colors: [bannerColor.opacity(0), bannerColor.opacity(0.55), bannerColor], startPoint: .leading, endPoint: .trailing))
                        .mask(alignment: .trailing) { Rectangle().scaleEffect(x: on ? 1 : 0, anchor: .trailing).animation(Motion.ease(Motion.open).delay(Motion.swapWait), value: opened) }.layoutPriority(1)
                }.padding(.top, 34).padding(.leading, 70).padding(.trailing, -5)
            }
            HStack(spacing: 10) {
                Group { if let portrait = portrait ?? (faces.count == 1 ? faces[0] : nil) { LifePortrait(portrait, 38) } else if art != nil || pic != nil { IconTile(icon: icon, art: art, size: 34, pic: pic) } else {
                Image(systemName: Row.symbol(icon)).font(.system(size: 15, weight: .bold)).foregroundStyle(Theme.yellow)
                    .frame(width: 30, height: 30).background(.white.opacity(0.08), in: RoundedRectangle(cornerRadius: 9)) } }
                    .scaleEffect(on ? 1 : 0.3).rotationEffect(.degrees(on ? 0 : -14)).opacity(on ? 1 : 0)
                    .animation(.spring(response: 0.4, dampingFraction: 0.55).delay(Motion.swapWait + 0.12), value: opened)
                Text(title).font(Theme.font(18, .bold)).foregroundStyle(Theme.sky).multilineTextAlignment(.center)
            }.padding(.horizontal, 14).padding(.top, banner == nil ? 24 : 2)
            if portrait == nil && faces.count > 1 {
                HStack(spacing: 4) { ForEach(Array(faces.prefix(7).enumerated()), id: \.offset) { LifePortrait($0.element, 36) } }.modifier(RiseIn(delay: 0.05))
            }
            Group { if scrolls { PopupScroll { VStack(spacing: 12) { content() }.padding(.bottom, 4) } } else { content() } }.modifier(RiseIn(delay: 0.11))
            if let foot { foot.modifier(RiseIn(delay: 0.18)) }
            if let popupClose { BlueButton(text: popupCloseLabel, action: popupClose).padding(.horizontal, 22).modifier(RiseIn(delay: 0.2)) }
        }
        .environment(\.barsFill, true)
        .onAppear { opened = true }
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
        .onPreferenceChange(PopupHeightKey.self) { h in
            // The first measurement applies at once, so the box doesn't visibly shrink from full height while it opens.
            var t = Transaction(); t.disablesAnimations = height == nil
            withTransaction(t) { height = h }
        }
    }
}
private struct PopupHeightKey: PreferenceKey {
    static let defaultValue: CGFloat = 0
    static func reduce(value: inout CGFloat, nextValue: () -> CGFloat) { value = max(value, nextValue()) }
}

struct BlueButton: View {
    var text: String
    var enabled = true
    /// Small line under the words, such as what one of your stats does to the odds.
    var note: String? = nil
    var action: () -> Void
    var body: some View {
        Button(action: action) {
            VStack(spacing: 1) {
                Text(text).font(Theme.font(17, .medium)).foregroundStyle(.white)
                if let note { Text(note).font(Theme.font(12)).foregroundStyle(Color(hex: note.contains("hurt") ? 0xFFD9C9 : 0xC9F7D8)) }
            }.multilineTextAlignment(.center)
                .frame(maxWidth: .infinity, minHeight: 46).padding(.horizontal, 10)
                .background(Theme.blue, in: RoundedRectangle(cornerRadius: 12))
                .shadow(color: Color(hex: 0x00417A), radius: 0, y: 3)
        }.disabled(!enabled).opacity(enabled ? 1 : 0.4).buttonStyle(.plain)
    }
}

/// A slider for an exact number: minus and plus buttons beside the label, a gentle curve for big ranges, and for counts, a tap on the number to type it.
struct ExactSlider: View {
    var label: String
    var lo: Int
    var hi: Int
    var curved = true
    /// The largest number that can be typed in; nil when typing isn't offered.
    var cap: Int? = nil
    var text: (Int) -> String
    var over: (Int) -> Bool = { _ in false }
    @Binding var value: Int
    @State private var typing = false
    @State private var typed = ""
    @FocusState private var focus: Bool

    private func set(_ v: Int) { value = max(lo, min(cap ?? hi, v)) }
    private func bump(_ d: Int) { set(curved ? Game.nudged(value, d) : value + d * max(1, (hi - lo) / 100)) }
    private func round(_ s: String, _ name: String, _ d: Int) -> some View {
        Button { bump(d) } label: {
            Text(s).font(Theme.font(19, .heavy)).foregroundStyle(Theme.text).frame(width: 34, height: 34)
                .background(Color(hex: 0x0B1626), in: Circle()).overlay(Circle().stroke(Theme.muted.opacity(0.5), lineWidth: 2))
        }.buttonStyle(.plain).accessibilityLabel(name)
    }
    var body: some View {
        VStack(spacing: 4) {
            HStack {
                round("−", "Less", -1)
                VStack(spacing: 0) {
                    Text(label).font(Theme.font(13, .bold)).foregroundStyle(Theme.sky)
                    if typing {
                        HStack(spacing: 8) {
                            TextField(String(value), text: $typed).keyboardType(.numberPad).multilineTextAlignment(.center).focused($focus)
                                .font(Theme.font(16, .bold)).foregroundStyle(Theme.text).frame(width: 110).background(Color(hex: 0x0B1626), in: RoundedRectangle(cornerRadius: 8))
                                .onChange(of: typed) { _, t in if let n = Int(t.filter(\.isNumber).prefix(9)), n > 0 { set(n) } }
                                .onChange(of: focus) { _, on in if !on { typing = false } }
                            Button("Done") { focus = false; typing = false }.font(Theme.font(14, .bold)).foregroundStyle(Theme.sky)
                        }
                    } else {
                        Text(text(value)).font(Theme.font(15, .bold)).foregroundStyle(over(value) ? Theme.coral : Theme.text).underline(cap != nil, pattern: .dot)
                            .onTapGesture { if cap != nil { typed = ""; typing = true; focus = true } }
                    }
                }.frame(maxWidth: .infinity).multilineTextAlignment(.center)
                round("+", "More", 1)
            }
            Slider(value: Binding(get: { curved ? Game.betPos(value, lo, hi) : Double(value - lo) / Double(max(1, hi - lo)) },
                                  set: { p in set(curved ? Game.betFromPos(p, lo, hi) : lo + Int((p * Double(hi - lo)).rounded())) }), in: 0...1).tint(Theme.blue).accessibilityLabel(label)
        }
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
            Button { withAnimation(.easeOut(duration: 0.22)) { open.toggle() } } label: {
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
                                Button { selection = o.value; withAnimation(.easeOut(duration: 0.22)) { open = false } } label: {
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
    @Environment(GameStore.self) private var store
    var items: [(String, Int)]
    var tones: [String: String] = [:]
    var deltas: [String: Int] = [:]
    var inverted: Set<String> = []
    var body: some View {
        let w = CGFloat(min(150, Int((Double(items.map { $0.0.count }.max() ?? 6)) * 7.4 + 4)))
        VStack(spacing: 5) {
            ForEach(Array(items.enumerated()), id: \.offset) { (_, m) in
                HStack(spacing: 10) {
                    Text(m.0).font(Theme.font(14, .bold)).foregroundStyle(Theme.text).lineLimit(1).minimumScaleFactor(0.7).frame(width: max(w, 58), alignment: .trailing)
                    let d = deltas[m.0]
                    LiveBar(value: m.1, color: tones[m.0] == "yes" ? Theme.green : tones[m.0] == "no" ? Theme.coral : tones[m.0] == "intensity" ? Color(hex: 0x59C2FF) : Theme.barColor(m.0 == "Craziness" ? 100 - m.1 : m.1),
                            from: d.map { store.pagesOpen ? m.1 : m.1 - $0 }, good: d.map { ($0 > 0) != inverted.contains(m.0) }, track: Color(hex: 0x26292B), square: true).frame(height: 14)
                    if let d { Text(Fmt.signed(d)).font(Theme.font(12, .bold)).foregroundStyle(d == 0 ? Theme.muted : (d > 0) != inverted.contains(m.0) ? Theme.green : Theme.coral).frame(width: 34, alignment: .trailing) } else if !deltas.isEmpty { Color.clear.frame(width: 34, height: 1) }
                }
            }
        }.padding(.horizontal, 18)
    }
}
