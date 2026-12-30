import Foundation

/// The years a life can go back to: the whole game as it was just before each age-up, oldest first.
/// Web twin: `undoPush`, `backChoices` and `backgo` in web/src/ui.js; keep the numbers the same.
public struct PastYears: Codable {
    public struct Year: Codable {
        public var age: Int
        var d: Data
        var z: Bool
    }
    public static let keep = 20
    public static let steps = [1, 3, 5, 10, 15, 20]
    public private(set) var years: [Year] = []
    public init() {}

    public var isEmpty: Bool { years.isEmpty }

    /// Remembers the game as it is now. Drops the oldest year past `keep`.
    public mutating func add(_ s: GameState) {
        guard let raw = try? JSONEncoder().encode(s) else { return }
        let small = PastYears.pack(raw)
        years.append(Year(age: s.c.age, d: small ?? raw, z: small != nil))
        if years.count > PastYears.keep { years.removeFirst(years.count - PastYears.keep) }
    }

    /// The choices on offer at this age: how many years ago, and the age then. Only years this life still has.
    public func choices(at age: Int) -> [(ago: Int, age: Int)] {
        PastYears.steps.filter { n in years.contains { $0.age == age - n } }.map { ($0, age - $0) }
    }

    /// The game as it was at an age. That year and everything after it leave the list.
    public mutating func goBack(to age: Int) -> GameState? {
        guard let i = years.firstIndex(where: { $0.age == age }) else { return nil }
        let y = years[i]
        guard let raw = y.z ? PastYears.unpack(y.d) : y.d, let s = try? JSONDecoder().decode(GameState.self, from: raw) else { return nil }
        years.removeSubrange(i...)
        return s
    }

    /// Reads the saved file. Files from before this prompt hold a plain list of whole games.
    public static func read(_ file: Data) -> PastYears {
        if let p = try? JSONDecoder().decode(PastYears.self, from: file) { return p }
        var p = PastYears()
        for d in (try? JSONDecoder().decode([Data].self, from: file)) ?? [] {
            if let s = try? JSONDecoder().decode(GameState.self, from: d) { p.add(s) }
        }
        return p
    }

    // Saves shrink a lot when compressed. Linux, where the engine tests run, has no `NSData.compressed`, so years stay plain there.
    private static func pack(_ d: Data) -> Data? {
        #if canImport(Darwin)
        return (try? (d as NSData).compressed(using: .lzfse)) as Data?
        #else
        return nil
        #endif
    }
    private static func unpack(_ d: Data) -> Data? {
        #if canImport(Darwin)
        return (try? (d as NSData).decompressed(using: .lzfse)) as Data?
        #else
        return nil
        #endif
    }
}
