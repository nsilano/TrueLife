import Foundation

/// Quick-resolve casino games (no table): High-Low, Three-Card Shuffle, Sports Betting, Keno and Texas Hold'em.
/// Mirrors `quickRound` in the web engine. `net` is profit (+) or loss (-), 0 is a push.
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

    func quickRound(_ game: String, _ bet: Int) -> (net: Int, text: String) {
        switch game {
        case "highlow":
            let a = ri(2, 14), b = ri(2, 14), hi = a <= 8
            let pw = hi ? Double(14 - a) / 13 : Double(a - 2) / 13
            let win = hi ? b > a : b < a, mult = 0.94 * (1 - pw) / pw
            return (win ? max(1, jsRound(Double(bet) * mult)) : -bet, "The card was a \(cardName(a)). You called \(hi ? "higher" : "lower") and the next card was a \(cardName(b)).")
        case "shuffle":
            let win = ri(0, 2) == ri(0, 2)
            return (win ? jsRound(Double(bet) * 1.85) : -bet, win ? "The dealer shuffled the cards at a blur. You tracked the queen and pointed right at her." : "The dealer shuffled the cards at a blur. You pointed at the wrong card.")
        case "sports":
            let me = ri(10, 35), them = ri(10, 35), fav = ch(0.5), w = fav ? ch(0.57) : ch(0.39)
            let a = w ? max(me, them) + ri(1, 6) : min(me, them), b = w ? min(me, them) : max(me, them) + ri(1, 6)
            return (w ? jsRound(Double(bet) * (fav ? 0.75 : 1.3)) : -bet, "You backed the \(fav ? "favorites" : "underdogs"). They \(w ? "won" : "lost") \(w ? a : b)-\(w ? b : a).")
        case "keno":
            var draw = Set<Int>(), mine = Set<Int>()
            while draw.count < 20 { draw.insert(ri(0, 79)) }
            while mine.count < 10 { mine.insert(ri(0, 79)) }
            let hit = mine.filter { draw.contains($0) }.count
            let pay = T("KENO_PAY").array.map { $0.double }
            return (jsRound(Double(bet) * pay[hit]), "You marked 10 numbers and hit \(hit).")
        case "holdem":
            var deck: [(Int, Int)] = []; for r in 2...14 { for s in 0..<4 { deck.append((r, s)) } }
            var d: [(Int, Int)] = []; while d.count < 9 { d.append(deck.remove(at: ri(0, deck.count - 1))) }
            let mine = Array(d[0..<2]), opp = Array(d[2..<4]), board = Array(d[4..<9])
            let a = best7(mine + board), b = best7(opp + board), cm = cmpScore(a, b)
            let t = "Your \(cardName(mine[0].0)) and \(cardName(mine[1].0)) made \(Game.handNames[a[0]].lowercased()); the dealer had \(Game.handNames[b[0]].lowercased())."
            return cm > 0 ? (bet, t + " You win.") : cm < 0 ? (-bet, t + " The dealer wins.") : (0, t + " It's a split pot.")
        default: return (-bet, "")
        }
    }
}
