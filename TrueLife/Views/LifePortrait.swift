import SwiftUI

/// Who a portrait shows. The face itself comes from `Game.faceModel` (Core/Faces.swift), the same one the web game draws.
struct PortraitIdentity {
    var who: FaceRef
    var age = 30
    var dna: [Int]? = nil
    var look: [String: Int]? = nil
    /// A life kept before faces were saved: it keeps the face it had.
    var kept = false
    /// Someone known only by name.
    init(_ name: String, _ age: Int = 30, dna: [Int]? = nil) { who = FaceRef(first: name); self.age = age; self.dna = dna }
    init(_ p: Person) { who = FaceRef(p); if p.id.isEmpty { who.id = nil }; age = p.age; dna = p.dna; look = p.look }
    init(_ m: Inmate) { who = FaceRef(m); age = m.age; dna = m.dna }
    init(_ c: Character) { who = FaceRef(c); age = c.age; dna = c.dna; look = c.look }
    init(_ e: Employee) { self.init(e.name, dna: e.dna) }
    init(_ m: PropManager) { self.init(m.name, dna: m.dna) }
    init(_ k: AdoptKid, last: String) { who = FaceRef(first: k.first, last: last, g: k.g); age = k.age; dna = k.dna }
    init(_ l: LifeInfo) { who = FaceRef(first: l.first, last: l.last, g: l.g, country: l.country); age = l.age; dna = l.dna; look = l.look; kept = true }
    init(_ t: Grave) { who = FaceRef(first: t.first, last: t.last, g: t.g, country: t.country); age = t.age; dna = t.dna; look = t.look; kept = true }
    /// The new-life page: the face this name, country and set of choices would get.
    @MainActor init(_ f: SetupForm, adult: Bool, _ g: Game, look: [String: Int]? = nil) {
        who = FaceRef(first: f.first, last: f.last, g: f.gender, country: f.country); age = adult ? 25 : 0
        self.look = look ?? f.look; dna = g.lookDna(who, self.look)
    }
}

private struct PortraitArt: Decodable {
    struct Layer: Decodable {
        let path: [CGFloat]
        let fill: String
        let opacity: Double
        let clip: [CGFloat]?
        let stroke: String?
        let width: CGFloat?
    }
    let layers: [String: [Layer]]
    let outlines: [[CGFloat]]
    let colors: [String]
    let palettes: [[String]]
    let groups: [String: [String]]
    static let shared: PortraitArt? = {
        guard let url = Bundle.main.url(forResource: "PortraitVectors", withExtension: "json"),
              let data = try? Data(contentsOf: url) else { return nil }
        return try? JSONDecoder().decode(PortraitArt.self, from: data)
    }()

    // Flattened SVG commands, in the kit's 512-point coordinate space.
    static func path(_ values: [CGFloat]) -> Path {
        var result = Path(), i = 0
        func point() -> CGPoint {
            defer { i += 2 }
            return CGPoint(x: values[i], y: values[i+1])
        }
        while i < values.count {
            let op = Int(values[i])
            i += 1
            switch op {
            case 0: result.move(to: point())
            case 1: result.addLine(to: point())
            case 2:
                let control = point()
                result.addQuadCurve(to: point(), control: control)
            case 3:
                let a = point(), b = point()
                result.addCurve(to: point(), control1: a, control2: b)
            case 4: result.closeSubpath()
            default: break
            }
        }
        return result
    }

    func paint(_ m: FaceModel, _ context: inout GraphicsContext) {
        let picks = [m.skin, m.tone, m.eye, m.cloth], gray = m.gray
        func color(_ key: String) -> Color {
            let i = colors.firstIndex(of: key)
            let hex = i.map { palettes[picks[$0/3]][$0] } ?? key
            let v = Int(hex.dropFirst(), radix: 16) ?? 0x281624
            func channel(_ shift: Int) -> Double {
                let base = Double((v >> shift) & 255)
                if let i = i, (3...5).contains(i) {
                    return (base * (1-gray) + [199.0,135.0,238.0][i-3] * gray) / 255
                }
                return base / 255
            }
            return Color(red: channel(16), green: channel(8), blue: channel(0))
        }
        func part(_ name: String, _ index: Int) -> String { groups[name]?[index] ?? "" }
        let front = part("hair",m.hair)
        let order = [front.replacingOccurrences(of: "_front", with: "_back"), part("top",m.shirt), "neck",
                     [3,4].contains(m.hair) ? "" : part("ears",m.ears), part("face",m.face), part("brows",m.brows),
                     part("eyes",m.eyes), part("nose",m.nose), part("beard",m.beard ? 1 : 0), part("mouth",m.mouth), front]
        for key in order {
            guard let shapes = layers[key] else { continue }
            var group = context
            if key.hasPrefix("baby_") {
                group.translateBy(x: 256, y: outlines[m.face][2])
                group.scaleBy(x: m.babyScale, y: m.babyScale)
            }
            if key.hasPrefix("beard") || key.hasPrefix("hair_01") { group.clip(to: Self.path(outlines[m.face])) }
            if m.young > 0 && ["eyes","nose","mouth","brows"].contains(where: { key.hasPrefix($0) }) {
                group.translateBy(x: 0, y: CGFloat(m.young * 7))
            }
            for layer in shapes {
                var ctx = group
                if let clip = layer.clip { ctx.clip(to: Self.path(clip)) }
                ctx.opacity = layer.opacity
                let path = Self.path(layer.path)
                ctx.fill(path, with: .color(color(layer.fill)), style: FillStyle(eoFill: key.hasPrefix("beard")))
                if let stroke = layer.stroke {
                    ctx.stroke(path, with: .color(color(stroke)), style: StrokeStyle(lineWidth: layer.width ?? 1, lineJoin: .round))
                }
            }
        }
    }
}

struct LifePortrait: View {
    @Environment(GameStore.self) private var store
    let identity: PortraitIdentity
    let size: CGFloat
    init(_ identity: PortraitIdentity, _ size: CGFloat) { self.identity = identity; self.size = size }
    var body: some View {
        Group {
            if let kit = PortraitArt.shared {
                let face = store.game.faceModel(identity.who, age: identity.age, dna: identity.dna, look: identity.look, kept: identity.kept)
                Canvas { ctx, bounds in
                    ctx.scaleBy(x: bounds.width / 512, y: bounds.height / 512)
                    kit.paint(face, &ctx)
                }
            } else { Image(systemName: "person.fill") }
        }.frame(width: size, height: size).background(Color(hex: 0x192E49)).clipShape(Circle()).accessibilityHidden(true)
    }
}
