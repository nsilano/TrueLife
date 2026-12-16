import Foundation

public enum Fmt {
    public static let minus = "\u{2212}"

    /// "$12,340" / "−$1,200"
    public static func money(_ value: Int) -> String {
        let sign = value < 0 ? minus : ""
        return "\(sign)$\(grouped(abs(value)))"
    }

    /// Short form for tight spaces: "$950", "$12.3K", "$1.24M".
    public static func moneyShort(_ value: Int) -> String {
        let sign = value < 0 ? minus : ""
        let v = Double(abs(value))
        let body: String
        switch v {
        case 1_000_000_000...: body = trim(v / 1_000_000_000, 2) + "B"
        case 1_000_000...: body = trim(v / 1_000_000, 2) + "M"
        case 100_000...: body = trim(v / 1_000, 0) + "K"
        case 10_000...: body = trim(v / 1_000, 1) + "K"
        default: body = grouped(abs(value))
        }
        return "\(sign)$\(body)"
    }

    public static func signed(_ value: Int) -> String {
        value >= 0 ? "+\(value)" : "\(minus)\(abs(value))"
    }

    public static func signedMoney(_ value: Int) -> String {
        value >= 0 ? "+\(money(value))" : money(value)
    }

    static func grouped(_ value: Int) -> String {
        let digits = Array(String(value))
        var out = ""
        for (i, ch) in digits.enumerated() {
            if i > 0 && (digits.count - i) % 3 == 0 { out.append(",") }
            out.append(ch)
        }
        return out
    }

    static func trim(_ v: Double, _ places: Int) -> String {
        var s = String(format: "%.\(places)f", v)
        if s.contains(".") {
            while s.hasSuffix("0") { s.removeLast() }
            if s.hasSuffix(".") { s.removeLast() }
        }
        return s
    }

    /// "Mia, Leo and Ana"
    public static func list(_ items: [String]) -> String {
        switch items.count {
        case 0: return ""
        case 1: return items[0]
        default: return items.dropLast().joined(separator: ", ") + " and " + items.last!
        }
    }
}

/// Builds the muted "what changed" line under a log entry.
public enum ChangeSummary {
    public static func between(_ a: Character, _ b: Character) -> String? {
        var parts: [String] = []
        for kind in StatKind.allCases {
            let delta = b.stats[kind] - a.stats[kind]
            if delta != 0 { parts.append("\(Fmt.signed(delta)) \(kind.label)") }
        }
        let money = b.money - a.money
        if money != 0 { parts.append(Fmt.signedMoney(money)) }
        let old = Dictionary(uniqueKeysWithValues: a.people.map { ($0.id, $0) })
        for p in b.people {
            guard let before = old[p.id], p.isAlive else { continue }
            let delta = p.closeness - before.closeness
            if delta != 0 { parts.append("\(p.firstName) \(Fmt.signed(delta))") }
        }
        let had = Set(a.conditions.map(\.id))
        let has = Set(b.conditions.map(\.id))
        for c in b.conditions where !had.contains(c.id) { parts.append("Got \(c.name.lowercased())") }
        for c in a.conditions where !has.contains(c.id) { parts.append("Cured \(c.name.lowercased())") }
        return parts.isEmpty ? nil : parts.joined(separator: " · ")
    }
}
