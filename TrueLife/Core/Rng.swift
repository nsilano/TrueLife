import Foundation

/// mulberry32: tiny, fast, seedable. Same algorithm as the web version, so a
/// seed plays out the same way on both.
public struct Mulberry: Codable, Equatable {
    public var state: UInt32
    public init(seed: UInt32) { state = seed }

    public mutating func next() -> Double {
        state = state &+ 0x6D2B79F5
        var t = state
        t = (t ^ (t >> 15)) &* (t | 1)
        t ^= t &+ ((t ^ (t >> 7)) &* (t | 61))
        return Double(t ^ (t >> 14)) / 4294967296.0
    }
}
