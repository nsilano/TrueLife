import SwiftUI

/// The same private random stream as faceModel in the web game. It never advances game state.
struct PortraitIdentity {
    let name: String
    let sex: String
    let age: Int
    init(_ name: String, _ sex: String = "", _ age: Int = 30) {
        self.name = name.trimmingCharacters(in: .whitespacesAndNewlines).precomposedStringWithCanonicalMapping
        self.sex = sex
        self.age = age
    }
    init(_ p: Person) { self.init(p.first + " " + p.last, p.g, p.age) }
    init(_ m: Inmate) { self.init(m.first + " " + (m.last ?? ""), "male", m.age) }
    static func speaker(_ name: String?, _ text: String, _ people: [Person]) -> Self? {
        let words = Set(text.split { !$0.isLetter }.map(String.init))
        let humans = people.filter { $0.rel != "pet" }
        if let name = name, !name.isEmpty {
            if let p = humans.first(where: { $0.first + " " + $0.last == name }) { return Self(p) }
            return Self(name)
        }
        if let p = humans.first(where: { text.contains($0.first + " " + $0.last) }) { return Self(p) }
        let matches = humans.filter { $0.first.count > 2 && words.contains($0.first) }
        if matches.count == 1, let p = matches.first { return Self(p) }
        let roles = "neighbor|neighbour|stranger|classmate|teacher|professor|coach|doctor|nurse|friend|coworker|colleague|supervisor|boss|landlord|tenant|applicant|pilot|manager|agent|director|producer|co-star|reporter|journalist|photographer|fan|officer|cop|judge|lawyer|guard|inmate|thief|mugger|bully|barista|waiter|waitress|boy|girl|kid|man|woman|baby|child|cousin|brother|sister|uncle|aunt|grandmother|grandfather"
        let pattern = #"(?i)\b(?:a|an|the|your) (?:\w+ ){0,2}("# + roles + #")\b"#
        if let range = text.range(of: pattern, options: .regularExpression) {
            let role = String(text[range].split(separator: " ").last ?? "").lowercased()
            if let p = humans.first(where: { $0.rel == role && $0.alive }) { return Self(p) }
            return Self(text, "", role == "baby" ? 0 : ["boy","girl","kid","child"].contains(role) ? 8 : 30)
        }
        return nil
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

    func paint(_ subject: PortraitIdentity, _ context: inout GraphicsContext) {
        var seed: UInt32 = 2166136261
        for byte in subject.name.utf8 { seed = (seed ^ UInt32(byte)) &* 16777619 }
        func draw(_ n: Int) -> Int {
            seed = (seed &* 1664525) &+ 1013904223
            return Int((UInt64(seed) * UInt64(n)) >> 32)
        }
        let face = draw(16), eyes = draw(24), brows = draw(16), ears = draw(8), nose = draw(16), mouth = draw(16)
        let age = subject.age
        let style = (subject.sex == "female" ? [2,3,3,4,4,5] : [0,1,1,2,3,4])[draw(6)]
        let hair = age < 2 ? [10,7,9,10,8,9][style] : style
        let shirt = draw(2), beard = draw(4) == 0 && subject.sex == "male" && age >= 18
        let picks = [draw(6),draw(6),draw(6),draw(6)]
        let gray = min(1.0, max(0.0, Double(age - 34 - draw(24)) / 32))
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
        let front = part("hair",hair)
        let order = [front.replacingOccurrences(of: "_front", with: "_back"), part("top",shirt), "neck",
                     [3,4].contains(hair) ? "" : part("ears",ears), part("face",face), part("brows",brows),
                     part("eyes",eyes), part("nose",nose), part("beard",beard ? 1 : 0), part("mouth",mouth), front]
        for key in order {
            guard let shapes = layers[key] else { continue }
            var group = context
            if key.hasPrefix("baby_") {
                group.translateBy(x: 256, y: outlines[face][2])
                if age < 1 { group.scaleBy(x: 0.78, y: 0.78) }
            }
            if key.hasPrefix("beard") || key.hasPrefix("hair_01") { group.clip(to: Self.path(outlines[face])) }
            if age < 13 && ["eyes","nose","mouth","brows"].contains(where: { key.hasPrefix($0) }) {
                group.translateBy(x: 0, y: age < 3 ? 14 : 7)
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
    let identity: PortraitIdentity
    let size: CGFloat
    init(_ identity: PortraitIdentity, _ size: CGFloat) { self.identity = identity; self.size = size }
    var body: some View {
        Group {
            if let kit = PortraitArt.shared {
                Canvas { ctx, bounds in
                    ctx.scaleBy(x: bounds.width / 512, y: bounds.height / 512)
                    kit.paint(identity, &ctx)
                }
            } else { Image(systemName: "person.fill") }
        }.frame(width: size, height: size).background(Color(hex: 0x192E49)).clipShape(Circle()).accessibilityHidden(true)
    }
}
