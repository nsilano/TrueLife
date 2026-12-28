import Foundation

/// One sitting at a casino table. Blackjack, craps, roulette and slots are played hand by hand.
public struct CasinoSession: Codable, Equatable {
    public var game: String
    public var name: String
    public var bet = 0
    public var phase = "bet"          // bet | play | pick (roulette) | done
    public var net = 0
    public var hands = 0
    /// Bumped on every deal / roll so the views know which cards and dice are new (for animations).
    public var round = 0
    public var rolls = 0
    public var seated = false
    public var msg = ""
    public var last = 0
    public var p: [Int] = []          // blackjack: player cards (1...13)
    public var d: [Int] = []          // blackjack: dealer cards
    public var point: Int? = nil      // craps
    public var dice: [Int] = []
    public var pass = true            // craps: pass line (true) or don't pass
    public var spin: Int? = nil       // roulette result
    public var reels: [String] = []   // slots (empty until the lever is pulled)
    public var cur = 0                // high-low: current card (2...14)
    public var hist: [Int] = []
    public var streak = 0
    public var mult = 1.0             // high-low payout multiplier; hold'em stake multiplier
    public var q0 = 0                 // three-card shuffle: where the queen starts
    public var q = -1                 // ...and where it turns out to be
    public var pk = -1                // ...and the card you picked
    public var swaps: [[Int]] = []
    public var mine: [Int] = []       // keno
    public var draw: [Int] = []
    public var hits = 0
    public var me: [[Int]] = []       // hold'em: [rank 2...14, suit 0...3]
    public var opp: [[Int]] = []
    public var board: [[Int]] = []
    public var stage = 0
    public var reveal = false
    public var games: [CasinoMatch] = []   // sports / fights matchups
    public var res: CasinoResult? = nil
}

public struct CasinoMatch: Codable, Equatable {
    public var a: String, b: String
    public var pa: Double, payA: Double, payB: Double
}
public struct CasinoResult: Codable, Equatable {
    public var i: Int, side: String, aWins: Bool
    public var A: [Int] = [], B: [Int] = []     // sports: points per quarter
    public var ko = false, rounds = 0, how = ""  // fights
}

extension Game {
    public static let casinoChips = [10, 100, 1000, 10000]
    static let redNums: Set<Int> = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]
    public static let rouletteBets: [(key: String, label: String, mult: Int)] = [
        ("red", "Red", 1), ("black", "Black", 1), ("even", "Even", 1), ("odd", "Odd", 1), ("low", "1–18", 1), ("high", "19–36", 1),
        ("d1", "1st 12", 2), ("d2", "2nd 12", 2), ("d3", "3rd 12", 2)]
    /// European wheel order, clockwise from the top.
    public static let rouletteOrder = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26]
    /// Big sliders (0...1) use a gentle curve: fine steps at the low end, and never a leap from hundreds to millions. Halfway is a quarter of the top.
    public static func betFromPos(_ p: Double, _ mn: Int, _ mx: Int) -> Int {
        if p <= 0 || mx <= mn { return mn }
        if p >= 1 { return mx }
        let v = Double(mn) + Double(mx - mn) * p * p
        let pw = pow(10, max(0, floor(log10(max(1, v))) - 2))
        return max(mn, min(mx, Int((v / pw).rounded() * pw)))
    }
    public static func betPos(_ b: Int, _ mn: Int, _ mx: Int) -> Double {
        mx <= mn ? 0 : max(0, min(1, Double(b - mn) / Double(mx - mn))).squareRoot()
    }
    /// One tap on a big slider's minus or plus: a step that fits the size of the number.
    public static func nudged(_ v: Int, _ d: Int) -> Int {
        let st = Int(pow(10, max(0, floor(log10(Double(max(1, d > 0 ? v : v - 1)))) - 1)))
        return d > 0 ? v / st * st + st : (v + st - 1) / st * st - st
    }
    /// Short "how to play" text shown on each table.
    public static func casinoHelp(_ g: String) -> String {
        switch g {
        case "blackjack": return "Get closer to 21 than the dealer without going over. Face cards count 10 and an Ace is 1 or 11. Hit takes a card, Stand holds, Double down doubles your bet for one more card. Blackjack pays 3 to 2."
        case "craps": return "First roll: Pass line wins on 7 or 11 and loses on 2, 3 or 12. Any other number becomes the point; keep rolling and you win if the point comes up again before a 7. Don't pass is the opposite."
        case "roulette": return "Put a chip on a number (pays 35 to 1) or an outside bet like red, odd or a dozen, then lock in your bet and watch the ball. Zero is green and loses every outside bet."
        case "shuffle": return "Follow the queen as the dealer shuffles, then point at her. Pays 1.85 to 1, but street dealers are quick."
        case "highlow": return "Call whether the next card is higher or lower. Each right call raises your payout, and you can cash out any time. A tie loses."
        case "keno": return "Mark 10 numbers out of 80. The house draws 20. More hits pay more, and 0 hits pays too."
        case "holdem": return "Heads-up hold'em against the dealer. Best five-card hand wins. You can raise once, before the flop, to double your stake. Folding loses your stake. The house keeps 15% of what you win."
        case "sports": return "Pick a matchup and a side. Favorites pay less, underdogs pay more."
        case "fights": return "Pick a fighter. Underdogs pay more, but favorites win more often."
        default: return "Pull the lever. Three matching symbols win big (a 💎 jackpot pays 100 times your bet); cherries give part of your bet back."
        }
    }
    static let slotSyms: [(String, Int, Int)] = [("🍒", 6, 5), ("🍋", 5, 8), ("🔔", 4, 12), ("⭐", 3, 20), ("7️⃣", 2, 50), ("💎", 1, 100)]

    public static func cardText(_ r: Int) -> String { ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"][r - 1] }
    public static func handTotal(_ h: [Int]) -> Int {
        var t = 0, a = 0
        for r in h { if r == 1 { a += 1; t += 11 } else { t += r > 10 ? 10 : r } }
        while t > 21 && a > 0 { t -= 10; a -= 1 }
        return t
    }
    func isBJ(_ h: [Int]) -> Bool { h.count == 2 && Game.handTotal(h) == 21 }
    func drawCard() -> Int { ri(1, 13) }

    /// Sit down at a table. Costs energy only once you place your first bet.
    public func casinoOpen(_ game: String) -> Result {
        let G = T("GAMES")[game]
        if G.isNull || G["table"].int != 1 { return NO("Pick a game.") }
        if let g = gambleStop() { return NO(g) }
        if c.prison != nil { return NO("Not from in here.") }
        if s.pending != nil { return NO("Decide on the event first.") }
        if c.money < Pr.px(10) { return NO("You need at least \(Fmt.money(Pr.px(10))) to sit down.") }
        casino = CasinoSession(game: game, name: G["name"].string)
        return R("")
    }

    func casinoSettle(_ profit: Int, _ text: String) {
        guard var cs = casino else { return }
        let heavy = Double(cs.bet) >= Double(c.money - profit) * 0.5
        c.money += profit; if profit >= 10000 { tally("table") }; cs.net += profit; cs.hands += 1; cs.last = profit; cs.msg = text; cs.phase = "done"
        c.addict.gambling = clamp(c.addict.gambling + (heavy ? 5 : 2))
        add("mood", profit > 0 ? 1 : profit < 0 ? -1 : 0)
        if c.addict.gambling > 60 { add("stress", 1) }
        s.peak = max(s.peak, c.money)
        casino = cs
    }

    /// Place a bet and deal / spin. Returns an error message when it can't be done.
    @discardableResult public func casinoBet(_ amount: Int?) -> String? {
        guard var cs = casino else { return "Take a seat first." }
        let bet = amount ?? c.money
        if bet < 1 || bet > c.money { return "You don't have that much cash." }
        cs.seated = true
        cs.bet = bet; cs.msg = ""; cs.last = 0; cs.round += 1
        switch cs.game {
        case "blackjack":
            cs.p = [drawCard(), drawCard()]; cs.d = [drawCard(), drawCard()]; cs.phase = "play"; casino = cs
            let pb = isBJ(cs.p), db = isBJ(cs.d)
            if pb && db { casinoSettle(0, "Both of you have blackjack. Push.") }
            else if pb { casinoSettle(jsRound(Double(bet) * 1.5), "Blackjack! Pays 3 to 2.") }
            else if db { casinoSettle(-bet, "Dealer has blackjack.") }
        case "craps":
            cs.point = nil; cs.dice = []; cs.phase = "play"; casino = cs
        case "roulette":
            cs.phase = "pick"; cs.spin = nil; casino = cs
        case "slots":
            cs.reels = []; cs.phase = "ready"; casino = cs
        case "highlow":
            cs.cur = ri(2, 14); cs.hist = []; cs.streak = 0; cs.mult = 1; cs.phase = "play"
            cs.msg = "The first card is \(cs.cur == 14 ? "an Ace" : "a " + cardName(cs.cur)). Higher or lower?"; casino = cs
        case "shuffle":
            cs.phase = "pick"; cs.q0 = ri(0, 2); cs.q = -1; cs.pk = -1; cs.swaps = []
            for _ in 0..<11 { let a = ri(0, 2); var b = ri(0, 2); if b == a { b = (a + 1 + ri(0, 1)) % 3 }; cs.swaps.append([a, b]) }
            casino = cs
        case "keno":
            cs.phase = "pick"; cs.mine = []; cs.draw = []; cs.hits = 0; casino = cs
        case "holdem":
            var deck: [[Int]] = []; for r in 2...14 { for s in 0..<4 { deck.append([r, s]) } }
            var d: [[Int]] = []; while d.count < 9 { d.append(deck.remove(at: ri(0, deck.count - 1))) }
            cs.me = Array(d[0..<2]); cs.opp = Array(d[2..<4]); cs.board = Array(d[4..<9]); cs.stage = 0; cs.mult = 1; cs.reveal = false
            cs.phase = "play"; cs.msg = "Your hole cards are dealt. Raise now or not at all."; casino = cs
        default: // sports, fights
            cs.games = mkMatches(cs.game); cs.res = nil; cs.phase = "pick"; cs.msg = "Pick a side. The odds show what each one pays."; casino = cs
        }
        return nil
    }

    func bjFinish() {
        guard var cs = casino else { return }
        while Game.handTotal(cs.d) < 17 { cs.d.append(drawCard()) }
        casino = cs
        let p = Game.handTotal(cs.p), d = Game.handTotal(cs.d)
        if d > 21 { casinoSettle(cs.bet, "Dealer busts with \(d). You win!") }
        else if p > d { casinoSettle(cs.bet, "You win, \(p) to \(d).") }
        else if p < d { casinoSettle(-cs.bet, "Dealer wins, \(d) to \(p).") }
        else { casinoSettle(0, "Push at \(p).") }
    }

    /// Player moves: blackjack hit | stand | double, craps roll, roulette pick (a key from `rouletteBets`, or "n17" for a number).
    @discardableResult public func casinoAct(_ a: String, _ arg: String = "") -> String? {
        guard var cs = casino else { return nil }
        if cs.game == "blackjack" && cs.phase == "play" {
            switch a {
            case "hit":
                cs.p.append(drawCard()); casino = cs
                let t = Game.handTotal(cs.p)
                if t > 21 { casinoSettle(-cs.bet, "Bust with \(t). Dealer wins.") } else if t == 21 { bjFinish() }
            case "stand": bjFinish()
            case "double":
                if cs.p.count != 2 || c.money < cs.bet * 2 { return "You can't double right now." }
                cs.bet *= 2; cs.p.append(drawCard()); casino = cs
                let t = Game.handTotal(cs.p)
                if t > 21 { casinoSettle(-cs.bet, "You doubled and busted with \(t).") } else { bjFinish() }
            default: break
            }
        } else if cs.game == "craps" && cs.phase == "play" && a == "roll" {
            let d1 = ri(1, 6), d2 = ri(1, 6), sum = d1 + d2, dp = !cs.pass
            cs.dice = [d1, d2]; cs.rolls += 1; casino = cs
            if cs.point == nil {
                if !dp {
                    if sum == 7 || sum == 11 { casinoSettle(cs.bet, "\(sum)! A natural. Pass line wins.") }
                    else if sum <= 3 || sum == 12 { casinoSettle(-cs.bet, "Craps! You rolled \(sum).") }
                    else { casino?.point = sum; casino?.msg = "The point is \(sum). Roll it again before a 7." }
                } else {
                    if sum == 7 || sum == 11 { casinoSettle(-cs.bet, "\(sum). Don't pass loses.") }
                    else if sum == 2 || sum == 3 { casinoSettle(cs.bet, "\(sum)! Don't pass wins.") }
                    else if sum == 12 { casinoSettle(0, "Boxcars! Push on the don't pass.") }
                    else { casino?.point = sum; casino?.msg = "The point is \(sum). You win if a 7 comes first." }
                }
            } else if sum == cs.point {
                casinoSettle(dp ? -cs.bet : cs.bet, dp ? "You rolled the point (\(sum)). Don't pass loses." : "You hit the point (\(sum))! Pass line wins.")
            } else if sum == 7 {
                casinoSettle(dp ? cs.bet : -cs.bet, dp ? "Seven out! Don't pass wins." : "Seven out! You lose.")
            } else { casino?.msg = "You rolled \(sum). Point is \(cs.point ?? 0). Roll again." }
        } else if cs.game == "roulette" && cs.phase == "pick" && a == "pick" {
            let n = ri(0, 36), red = Game.redNums.contains(n), col = n == 0 ? "green" : red ? "red" : "black"
            var win = false, mult = 1, label = ""
            if arg.hasPrefix("n"), let k = Int(arg.dropFirst()) { win = n == k; mult = 35; label = "number \(k)" }
            else if let B = Game.rouletteBets.first(where: { $0.key == arg }) {
                label = B.label.lowercased(); mult = B.mult
                switch arg {
                case "red": win = red; case "black": win = n > 0 && !red
                case "even": win = n > 0 && n % 2 == 0; case "odd": win = n % 2 == 1
                case "low": win = n >= 1 && n <= 18; case "high": win = n >= 19
                case "d1": win = n >= 1 && n <= 12; case "d2": win = n >= 13 && n <= 24; default: win = n >= 25
                }
            } else { return "Pick a bet." }
            cs.spin = n; casino = cs
            casinoSettle(win ? cs.bet * mult : -cs.bet, "The ball landed on \(n) \(col). Your \(label) bet \(win ? "wins \(Fmt.money(cs.bet * mult))!" : "loses.")")
        }
        else if cs.game == "slots" && cs.phase == "ready" && a == "pull" {
            var bag: [String] = []
            for (sym, w, _) in Game.slotSyms { bag += Array(repeating: sym, count: w) }
            cs.reels = (0..<3).map { _ in pickS(bag) }; casino = cs
            let pays = Dictionary(uniqueKeysWithValues: Game.slotSyms.map { ($0.0, $0.2) }), bet = cs.bet
            if cs.reels[0] == cs.reels[1] && cs.reels[1] == cs.reels[2] {
                let m = pays[cs.reels[0]] ?? 0; casinoSettle(bet * m - bet, "Three \(cs.reels[0])! You win \(Fmt.money(bet * m))!")
            } else {
                let n = cs.reels.filter { $0 == "🍒" }.count
                if n == 2 { casinoSettle(0, "Two cherries: you get your bet back.") }
                else if n == 1 { casinoSettle(-Int((Double(bet) / 2).rounded(.up)), "One cherry: half your bet back.") }
                else { casinoSettle(-bet, "No match. Better luck next spin.") }
            }
        } else if cs.game == "highlow" && cs.phase == "play" {
            let cur = cs.cur
            if a == "cash" {
                if cs.streak < 1 { return "Make a call first." }
                casinoSettle(max(1, jsRound(Double(cs.bet) * (cs.mult - 1))), "You cashed out after \(cs.streak) right call\(cs.streak > 1 ? "s" : "").")
            } else if a == "higher" || a == "lower" {
                let hi = a == "higher", pw = hi ? Double(14 - cur) / 13 : Double(cur - 2) / 13
                if pw <= 0 { return "That can't win." }
                let nx = ri(2, 14), win = hi ? nx > cur : nx < cur, nm = nx == 14 ? "an Ace" : "a " + cardName(nx)
                cs.hist.append(cur); cs.cur = nx
                if win {
                    cs.streak += 1; cs.mult *= 0.94 / pw
                    cs.msg = "Right! It was \(nm). Cash out now for +\(Fmt.money(max(1, jsRound(Double(cs.bet) * (cs.mult - 1))))) or keep going."; casino = cs
                } else { casino = cs; casinoSettle(-cs.bet, "The next card was \(nm). You called \(a) and lost.") }
            }
        } else if cs.game == "shuffle" && cs.phase == "pick" && a == "pick" {
            guard let k = Int(arg), (0...2).contains(k) else { return "Pick a card." }
            let win = ch(1.0 / 3)
            cs.pk = k; cs.q = win ? k : [0, 1, 2].filter { $0 != k }[ri(0, 1)]; casino = cs
            casinoSettle(win ? jsRound(Double(cs.bet) * 1.85) : -cs.bet, win ? "You tracked the queen and pointed right at her!" : "Wrong card. The dealer's hands are quick.")
        } else if cs.game == "keno" && cs.phase == "pick" && a == "draw" {
            let mine = arg.split(separator: ",").compactMap { Int($0) }.filter { $0 >= 1 && $0 <= 80 }
            if Set(mine).count != 10 || mine.count != 10 { return "Mark exactly 10 numbers." }
            var pool = Array(1...80), draw: [Int] = []
            while draw.count < 20 { draw.append(pool.remove(at: ri(0, pool.count - 1))) }
            let hits = mine.filter { draw.contains($0) }.count, pay = T("KENO_PAY").array.map { $0.double }
            let p = jsRound(Double(cs.bet) * pay[hits])
            cs.mine = mine; cs.draw = draw; cs.hits = hits; casino = cs
            casinoSettle(p, "You hit \(hits) of 10. \(p > 0 ? "That pays \(Fmt.money(p))!" : p < 0 ? "You lose \(Fmt.money(-p))." : "No change.")")
        } else if cs.game == "holdem" && cs.phase == "play" {
            if a == "fold" { casinoSettle(-Int(Double(cs.bet) * cs.mult), "You folded and lost your stake.") }
            else if a == "call" || a == "raise" {
                if a == "raise" {
                    if cs.stage > 0 || cs.mult > 1 || c.money < cs.bet * 2 { return "You can only raise before the flop." }
                    cs.mult = 2; casino = cs
                    let paired = Set(cs.opp.map { $0[0] }).count < cs.opp.count, hi = max(cs.opp[0][0], cs.opp[1][0])
                    if !paired && hi <= 10 && ch(0.5) {
                        cs.reveal = true; casino = cs
                        let w = Game.holdemWin(cs.bet / 2)
                        casinoSettle(w, "The dealer folds to your raise. You take the pot: \(Fmt.money(w)) after the house's 15%."); return nil
                    }
                }
                if cs.stage < 3 {
                    cs.stage += 1; cs.msg = ["", "The flop is out. Play on?", "The turn is out. Play on?", "The river is out. One more round."][cs.stage]; casino = cs
                } else {
                    let x = best7((cs.me + cs.board).map { ($0[0], $0[1]) }), y = best7((cs.opp + cs.board).map { ($0[0], $0[1]) }), cm = cmpScore(x, y), st = Int(Double(cs.bet) * cs.mult)
                    let t = "You had \(Game.handNames[x[0]].lowercased()); the dealer had \(Game.handNames[y[0]].lowercased())."
                    cs.stage = 4; cs.reveal = true; casino = cs
                    if cm > 0 { let w = Game.holdemWin(st); casinoSettle(w, t + " You win \(Fmt.money(w)) after the house's 15%.") } else if cm < 0 { casinoSettle(-st, t + " The dealer wins.") } else { casinoSettle(0, t + " It's a split pot.") }
                }
            }
        } else if (cs.game == "sports" || cs.game == "fights") && cs.phase == "pick" && a == "pick" {
            guard arg.count == 2, let i = Int(String(arg.first!)), i < cs.games.count, let side = arg.last.map(String.init), side == "a" || side == "b" else { return "Pick a side." }
            let g = cs.games[i], aWins = ch(g.pa), win = (side == "a") == aWins, pay = side == "a" ? g.payA : g.payB
            var res = CasinoResult(i: i, side: side, aWins: aWins)
            func qs() -> [Int] { (0..<4).map { _ in ri(0, 10) } }
            if cs.game == "sports" {
                var A = qs(), B = qs(), n = 0
                while A.reduce(0, +) == B.reduce(0, +) || (A.reduce(0, +) > B.reduce(0, +)) != aWins {
                    A = qs(); B = qs(); n += 1
                    if n > 60 { let d = abs(A.reduce(0, +) - B.reduce(0, +)) + 1; if aWins { A[3] += d } else { B[3] += d }; break }
                }
                res.A = A; res.B = B
            } else {
                let ko = ch(0.4), rounds = ri(2, 5)
                res.ko = ko; res.rounds = ko ? rounds : 5
                res.how = ko ? pickS(["a knockout", "a body shot that ended it", "a stoppage by the referee"]) : pickS(["a unanimous decision", "a split decision", "the judges' scorecards"])
            }
            cs.res = res; casino = cs
            let nm = aWins ? g.a : g.b, pr = jsRound(Double(cs.bet) * pay)
            let sa = res.A.reduce(0, +), sb = res.B.reduce(0, +)
            let how = cs.game == "fights" ? "by \(res.how)" : "\(max(sa, sb))–\(min(sa, sb))"
            casinoSettle(win ? pr : -cs.bet, "\(nm) won \(how). \(win ? "Your pick pays \(Fmt.money(pr))!" : "Your pick lost.")")
        }
        return nil
    }

    static let mascots = ["Comets", "Foxes", "Ironmen", "Harriers", "Tides", "Wolves", "Stags", "Rovers", "Falcons", "Miners", "Pilots", "Badgers"]
    static let nicks = ["The Hammer", "Slick", "Ice", "Mad Dog", "The Ghost", "Thunder", "Iron Jaw", "Lightning"]
    /// Three matchups with odds. `pa` is side A's win chance; each side pays by its own odds with a small house cut.
    func mkMatches(_ kind: String) -> [CasinoMatch] {
        let cities = T("COUNTRIES")[c.country].strings.isEmpty ? ["Metro"] : T("COUNTRIES")[c.country].strings
        func odds(_ p: Double) -> Double { max(0.15, ((1 - p) / p * 0.93 * 100).rounded() / 100) }
        var used = Set<String>(), out: [CasinoMatch] = []
        for _ in 0..<3 {
            let pa = [0.35, 0.45, 0.55, 0.65, 0.7][ri(0, 4)]
            var a = "", b = ""
            if kind == "sports" {
                var m1 = "", m2 = ""
                repeat { m1 = pickS(Game.mascots); m2 = pickS(Game.mascots) } while m1 == m2 || used.contains(m1) || used.contains(m2)
                used.insert(m1); used.insert(m2)
                let c1 = pickS(cities); var c2 = pickS(cities); if c2 == c1 { c2 = "North " + c2 }
                a = c1 + " " + m1; b = c2 + " " + m2
            } else {
                let g1 = ch(0.5) ? "male" : "female"
                a = "\(fname(g1, c.country)) \"\(pickS(Game.nicks))\" \(lname(c.country))"
                repeat { b = "\(fname(g1, c.country)) \"\(pickS(Game.nicks))\" \(lname(c.country))" } while b == a
            }
            out.append(CasinoMatch(a: a, b: b, pa: pa, payA: odds(pa), payB: odds(1 - pa)))
        }
        return out
    }

    /// The house takes 15% of everything you win at hold'em.
    static func holdemWin(_ n: Int) -> Int { n - Int((Double(n) * 0.15).rounded(.up)) }
    public func casinoSetPass(_ pass: Bool) { casino?.pass = pass }
    public func casinoChangeBet() { casino?.phase = "bet" }
    public func casinoAgain() {
        guard let cs = casino else { return }
        if c.money < 1 || c.money < cs.bet { casino?.phase = "bet"; return }
        casino?.phase = "bet"; casinoBet(cs.bet)
    }
    public func casinoLeave() {
        guard let cs = casino else { return }
        if cs.hands > 0 {
            let n = cs.net
            write("You spent some time at the \(cs.name.lowercased()) table and \(n > 0 ? "walked away \(Fmt.money(n)) up" : n < 0 ? "walked away \(Fmt.money(-n)) down" : "broke even") after \(cs.hands) \(cs.hands == 1 ? "hand" : "hands").")
            add("mood", n > 0 ? 3 : n < 0 ? -3 : 0)
        }
        casino = nil
    }
}
