import Foundation

/// Who a kept life belongs to, for the lists in the main menu. Web twin: `lifeInfo` in web/src/ui.js.
public struct LifeInfo: Codable, Equatable, Identifiable {
    public var id: String, first: String, last: String, g: String, country: String, age: Int, occ: String, money: Int
    public var dna: [Int]? = nil, look: [String: Int]? = nil
    public var name: String { "\(first) \(last)" }
}

/// A living person you can go back to, with the whole game as it was.
public struct SavedLife: Codable, Identifiable {
    public var info: LifeInfo
    public var s: GameState
    public var id: String { info.id }
}

/// A finished life, kept as a short story.
public struct PastLife: Codable, Equatable, Identifiable {
    public var info: LifeInfo
    public var born: String, cause: String, net: Int, gen: Int, sum: String, acc: [String]
    public var id: String { info.id }
}

/// Saved lives and past lives, newest first. Web twin: `keepLife` and `playLife` in web/src/ui.js.
public struct GameLibrary: Codable {
    public static let maxLives = 20, maxPast = 100
    public var lives: [SavedLife] = []
    public var past: [PastLife] = []
    public init() {}

    /// Keeps the current life before another one takes its place: a living one goes to `lives`, a finished one to `past`.
    /// Returns a message if the list is full. `swapping` is true when a saved life is about to leave the list.
    public mutating func keep(_ g: Game, swapping: Bool = false) -> String? {
        if !g.c.alive { remember(g.pastInfo); return nil }
        if lives.count - (swapping ? 1 : 0) >= GameLibrary.maxLives { return "You already have \(GameLibrary.maxLives) saved lives. Delete one from Saved Lives first." }
        lives.insert(SavedLife(info: g.lifeInfo, s: g.s), at: 0)
        return nil
    }
    public mutating func remember(_ p: PastLife) { past = Array(([p] + past).prefix(GameLibrary.maxPast)) }
}

/// The player's choices on the Settings page; they apply to every life.
public struct GameSettings: Codable, Equatable {
    public var bigText = false, buzz = true, animations = true, undoButton = true
    public init() {}
}

extension Game {
    /// The life's own id, made the first time it is needed. A child you continue as is a new life.
    public var lifeId: String {
        if let l = s.lid { return l }
        let l = UUID().uuidString; s.lid = l; return l
    }
    public var lifeInfo: LifeInfo {
        LifeInfo(id: lifeId, first: c.first, last: c.last, g: c.g, country: c.country, age: c.age, occ: occupation, money: c.money, dna: myDna, look: c.look)
    }
    public var pastInfo: PastLife {
        var i = lifeInfo; i.occ = graveCareer
        return PastLife(info: i, born: c.born.isEmpty ? c.city : c.born, cause: c.cause ?? "", net: netWorth, gen: s.gen ?? 1, sum: lifeSummary(), acc: lifeAccomplishments())
    }
}
