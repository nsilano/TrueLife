import Foundation

/// Card helpers shared by the casino tables (hold'em scoring).
extension Game {
    static let handNames = ["High card", "Pair", "Two pair", "Three of a kind", "Straight", "Flush", "Full house", "Four of a kind", "Straight flush"]

    func cardName(_ r: Int) -> String { [11: "Jack", 12: "Queen", 13: "King", 14: "Ace"][r] ?? String(r) }

    func score5(_ cs: [(Int, Int)]) -> [Int] {
        let r = cs.map { $0.0 }.sorted(by: >)
        let flush = cs.allSatisfy { $0.1 == cs[0].1 }
        var cnt: [Int: Int] = [:]; r.forEach { cnt[$0, default: 0] += 1 }
        let distinct = Set(r).count == 5
        var st = distinct && r[0] - r[4] == 4 ? r[0] : 0
        if st == 0 && distinct && r == [14, 5, 4, 3, 2] { st = 5 }
        let g = cnt.map { ($0.value, $0.key) }.sorted { $0.0 != $1.0 ? $0.0 > $1.0 : $0.1 > $1.1 }
        let k = g.map { $0.1 }
        var cat = 0
        if st > 0 && flush { cat = 8 } else if g[0].0 == 4 { cat = 7 } else if g[0].0 == 3 && g[1].0 == 2 { cat = 6 } else if flush { cat = 5 }
        else if st > 0 { cat = 4 } else if g[0].0 == 3 { cat = 3 } else if g[0].0 == 2 && g[1].0 == 2 { cat = 2 } else if g[0].0 == 2 { cat = 1 }
        return [cat] + (st > 0 ? [st] : k)
    }
    func cmpScore(_ a: [Int], _ b: [Int]) -> Int {
        for i in 0..<max(a.count, b.count) { let d = (i < a.count ? a[i] : 0) - (i < b.count ? b[i] : 0); if d != 0 { return d } }
        return 0
    }
    func best7(_ cs: [(Int, Int)]) -> [Int] {
        var best: [Int]? = nil
        for i in 0..<7 { for j in (i + 1)..<7 {
            let h = cs.enumerated().filter { $0.offset != i && $0.offset != j }.map { $0.element }
            let sc = score5(h); if best == nil || cmpScore(sc, best!) > 0 { best = sc }
        } }
        return best!
    }
}
