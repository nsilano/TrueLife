import Foundation

/// Small, fast, seedable RNG. Its state is saved with the game so a life
/// replays identically from the same seed (handy for tests).
public struct SplitMix64: RandomNumberGenerator, Codable, Equatable {
    public var state: UInt64

    public init(seed: UInt64) {
        self.state = seed
    }

    public mutating func next() -> UInt64 {
        state &+= 0x9E37_79B9_7F4A_7C15
        var z = state
        z = (z ^ (z >> 30)) &* 0xBF58_476D_1CE4_E5B9
        z = (z ^ (z >> 27)) &* 0x94D0_49BB_1331_11EB
        return z ^ (z >> 31)
    }
}

/// Reference wrapper around the RNG so engine helpers can roll dice while
/// also mutating game state, without fighting Swift's exclusivity rules.
public final class Dice {
    public private(set) var rng: SplitMix64

    public init(_ rng: SplitMix64) {
        self.rng = rng
    }

    public func int(_ range: ClosedRange<Int>) -> Int {
        Int.random(in: range, using: &rng)
    }

    public func double() -> Double {
        Double.random(in: 0..<1, using: &rng)
    }

    /// True with probability `p` (0...1).
    public func chance(_ p: Double) -> Bool {
        double() < p
    }

    public func pick<T>(_ items: [T]) -> T? {
        items.randomElement(using: &rng)
    }

    public func weightedPick<T>(_ items: [T], weight: (T) -> Double) -> T? {
        let total = items.reduce(0) { $0 + max(0, weight($1)) }
        guard total > 0 else { return nil }
        var roll = double() * total
        for item in items {
            roll -= max(0, weight(item))
            if roll < 0 { return item }
        }
        return items.last
    }
}
