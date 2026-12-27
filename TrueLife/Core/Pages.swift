import Foundation

/// A menu page described by the engine: rows to tap, cards to read. `BlockPage` draws them all the same way, so a career only has to say what is on its pages.
public struct GamePage {
    public var title: String
    public var blocks: [Block]
    public init(_ title: String, _ blocks: [Block]) { self.title = title; self.blocks = blocks }
}
public enum Block {
    case section(String)
    case row(PageRow)
    case card(String?, [CardLine])
    case ach(AchRow)
    /// Earned, of how many, and a line per medal.
    case medals(Int, Int, [(String, String)])
}
public enum CardLine {
    case big(String), quiet(String), text(String), sub(String)
    case fact(String, String)
    case stat(String, Int)
    case need(Bool, String)
    /// A heading with a tag beside it and paragraphs below. Tone: "out" is struck through, "bad" is marked in coral.
    case passage(String, String, [String], String)
}
public struct PageRow {
    /// Either a command for the page's engine, or a page to open.
    public var act = "", to = ""
    public var title: String, sub: String
    public var title2: String? = nil
    public var icon = "", art: String? = nil
    public var bar: Int? = nil
    public var tag: String? = nil
    public var off = false
}

extension Game {
    /// Pages whose names start this way belong to the engine named here.
    public func page(_ id: String) -> GamePage {
        let w = id.components(separatedBy: "|"), arg = w.count > 1 ? w[1] : ""
        return id.hasPrefix("biz") ? bizPage(w[0], arg) : id.hasPrefix("ach") ? achPage(w[0], arg) : id.hasPrefix("jud") ? judPage(w[0], arg) : GamePage("", [])
    }
    /// A tap on a row of one of those pages: "jud:you".
    public func pageAct(_ cmd: String, _ v: [Int] = []) -> Result {
        let i = cmd.firstIndex(of: ":") ?? cmd.endIndex, who = cmd[..<i], x = String(cmd[i...].dropFirst())
        return who == "biz" ? bizAction(x, v.first ?? 0, v) : who == "jud" ? judAction(x, v) : NO("Nothing to do here.")
    }
    /// Case-insensitive pattern check, for the word lists some careers use.
    static func rx(_ s: String, _ pattern: String) -> Bool { s.range(of: pattern, options: [.regularExpression, .caseInsensitive]) != nil }
    static func shuffleDown(_ a: [Int], _ n: Int, _ r: (Int, Int) -> Int) -> [Int] { var a = a; while a.count > n { a.remove(at: r(0, a.count - 1)) }; return a }
}
