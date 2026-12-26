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

    func paint(_ m: FaceModel, age: Int, _ context: inout GraphicsContext) {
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
        // Same 12 cubic segments and growth curve as web portraitGrowth.
        func ramp(_ lo: CGFloat, _ hi: CGFloat) -> CGFloat { min(1, max(0, (CGFloat(age)-lo)/(hi-lo))) }
        let child: CGFloat = 0.55 * (1-ramp(0,5)) + 0.45 * (1-ramp(0,21))
        let baby: CGFloat = 1-ramp(0,4), elder = ramp(50,90)
        let infant: [CGFloat] = [256,52,363,52,420,116,421,201,422,219,420,236,420,253,420,276,429,285,427,310,425,337,409,359,387,372,370,383,348,390,322,394,300,398,278,400,256,400,234,400,212,398,190,394,164,390,142,383,125,372,103,359,87,337,85,310,83,285,92,276,92,253,92,236,90,219,91,201,92,116,149,52,256,52]
        var outline = outlines[m.face]
        if child > 0 {
            var j = 0
            for i in outline.indices where i != 0 && (i < 3 || (i-3)%7 != 0) && i < outline.count-1 {
                outline[i] += (infant[j]-outline[i]) * child * 0.88
                j += 1
            }
        }
        func lines(_ ctx: inout GraphicsContext, _ opacity: CGFloat, _ points: [CGFloat]) {
            guard opacity > 0 else { return }
            let shade = color("skin-shadow").opacity(Double(opacity))
            ctx.stroke(Self.path(points), with: .color(shade), style: StrokeStyle(lineWidth: 4, lineCap: .round))
        }
        let front = part("hair",m.hair)
        let order = [front.replacingOccurrences(of: "_front", with: "_back"), part("top",m.shirt), "neck",
                     [3,4].contains(m.hair) ? "" : part("ears",m.ears), part("face",m.face), part("brows",m.brows),
                     part("eyes",m.eyes), part("nose",m.nose), part("beard",m.beard ? 1 : 0), part("mouth",m.mouth), front]
        for key in order {
            guard let shapes = layers[key] else { continue }
            var group = context
            if key.hasPrefix("baby_") {
                group.translateBy(x: 256, y: outline[2])
                group.scaleBy(x: m.babyScale, y: m.babyScale)
            }
            if key.hasPrefix("beard") || key.hasPrefix("hair_01") { group.clip(to: Self.path(outline)) }
            func move(_ anchor: CGFloat, _ y: CGFloat, _ sx: CGFloat, _ sy: CGFloat) {
                group.translateBy(x: 256, y: y)
                group.scaleBy(x: sx, y: sy)
                group.translateBy(x: -256, y: -anchor)
            }
            if key.hasPrefix("top_") { move(512,512,1-0.30*child,1+0.11*child) }
            if key == "neck" { move(410,410-21*child,1-0.31*child,1-0.29*child) }
            if key.hasPrefix("ears") { move(274,274+26*child,1+0.08*child,1-0.22*child+0.08*elder) }
            if key.hasPrefix("eyes") { move(239,239+45*child,1+0.11*child,1+0.24*child-0.14*elder) }
            if key.hasPrefix("brows") { move(194,194+34*child-5*baby+4*elder,1+0.06*child,1-0.38*child-0.25*elder) }
            if key.hasPrefix("nose") { move(292,292+32*child+3*elder,1-0.34*child,1-0.59*child+0.08*elder) }
            if key.hasPrefix("mouth") { move(332,332+19*child,1-0.36*child,1-0.28*child-0.23*elder) }
            if key.hasPrefix("hair_") && child > 0 { move(145,145+14*child,1+0.11*child,1) }
            for (index, layer) in shapes.enumerated() {
                var ctx = group
                let grow = child > 0 && key.hasPrefix("face_") && index < 3
                if grow && index > 0 {
                    ctx.translateBy(x: 3.84, y: 0)
                    ctx.scaleBy(x: 0.985, y: 0.99)
                }
                if let clip = layer.clip { ctx.clip(to: Self.path(clip)) }
                ctx.opacity = layer.opacity
                let path = Self.path(grow ? outline : layer.path)
                ctx.fill(path, with: .color(color(layer.fill)), style: FillStyle(eoFill: key.hasPrefix("beard")))
                if let stroke = layer.stroke {
                    ctx.stroke(path, with: .color(color(stroke)), style: StrokeStyle(lineWidth: layer.width ?? 1, lineJoin: .round))
                }
            }
            if key.hasPrefix("face_") && age > 35 {
                lines(&group, ramp(35,78) * 0.72, [0, 207, 159, 2, 256, 166, 305, 159, 5, 0, 225, 144, 2, 256, 147, 287, 144, 5])
                lines(&group, ramp(38,72) * 0.86, [0, 145, 251, 1, 135, 257, 5, 0, 367, 251, 1, 377, 257, 5, 0, 144, 244, 1, 134, 245, 5, 0, 368, 244, 1, 378, 245, 5])
                lines(&group, ramp(46,77) * 0.84, [0, 156, 267, 2, 180, 279, 206, 267, 5, 0, 306, 267, 2, 332, 279, 356, 267, 5])
                lines(&group, ramp(43,81) * 0.9, [0, 218, 304, 2, 196, 316, 195, 344, 5, 0, 294, 304, 2, 316, 316, 317, 344, 5])
                lines(&group, ramp(65,90) * 0.83, [0, 166, 278, 2, 182, 285, 196, 278, 5, 0, 316, 278, 2, 330, 285, 346, 278, 5, 0, 229, 359, 2, 256, 366, 283, 359, 5, 0, 225, 416, 2, 256, 426, 287, 416, 5])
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
                    kit.paint(face, age: identity.age, &ctx)
                }
            } else { Image(systemName: "person.fill") }
        }.frame(width: size, height: size).background(Color(hex: 0x192E49)).clipShape(Circle()).accessibilityHidden(true)
    }
}
