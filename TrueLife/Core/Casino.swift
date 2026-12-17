import Foundation

/// One sitting at a casino table. Blackjack, craps, roulette and slots are played hand by hand.
public struct CasinoSession: Equatable {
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
    public var reels: [String] = []   // slots
}

extension Game {
    public static let casinoChips = [10, 100, 1000, 10000]
    static let redNums: Set<Int> = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]
    public static let rouletteBets: [(key: String, label: String, mult: Int)] = [
        ("red", "Red", 1), ("black", "Black", 1), ("even", "Even", 1), ("odd", "Odd", 1), ("low", "1–18", 1), ("high", "19–36", 1),
        ("d1", "1st 12", 2), ("d2", "2nd 12", 2), ("d3", "3rd 12", 2)]
    /// European wheel order, clockwise from the top.
    public static let rouletteOrder = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26]
    /// Bet slider (0...1, logarithmic so small bets stay easy to pick) to a tidy amount.
    public static func betFromPos(_ p: Double, _ mn: Int, _ mx: Int) -> Int {
        if p <= 0 || mx <= mn { return mn }
        if p >= 1 { return mx }
        let v = exp(log(Double(mn)) + (log(Double(mx)) - log(Double(mn))) * p)
        let pw = pow(10, max(0, floor(log10(v)) - 1))
        return max(mn, min(mx, Int((v / pw).rounded() * pw)))
    }
    public static func betPos(_ b: Int, _ mn: Int, _ mx: Int) -> Double {
        mx <= mn ? 0 : max(0, min(1, (log(Double(max(b, mn))) - log(Double(mn))) / (log(Double(mx)) - log(Double(mn)))))
    }
    /// Short "how to play" text shown on each table.
    public static func casinoHelp(_ g: String) -> String {
        switch g {
        case "blackjack": return "Get closer to 21 than the dealer without going over. Face cards count 10 and an Ace is 1 or 11. Hit takes a card, Stand holds, Double down doubles your bet for one more card. Blackjack pays 3 to 2."
        case "craps": return "First roll: Pass line wins on 7 or 11 and loses on 2, 3 or 12. Any other number becomes the point; keep rolling and you win if the point comes up again before a 7. Don't pass is the opposite."
        case "roulette": return "Put a chip on a number (pays 35 to 1) or an outside bet like red, odd or a dozen, then lock in your bet and watch the ball. Zero is green and loses every outside bet."
        default: return "Spin three reels. Three matching symbols win big (a 💎 jackpot pays 100 times your bet); cherries give part of your bet back."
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
        c.money += profit; cs.net += profit; cs.hands += 1; cs.last = profit; cs.msg = text; cs.phase = "done"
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
        default: // slots
            var bag: [String] = []
            for (sym, w, _) in Game.slotSyms { bag += Array(repeating: sym, count: w) }
            cs.reels = (0..<3).map { _ in pickS(bag) }; cs.phase = "play"; casino = cs
            let pays = Dictionary(uniqueKeysWithValues: Game.slotSyms.map { ($0.0, $0.2) })
            if cs.reels[0] == cs.reels[1] && cs.reels[1] == cs.reels[2] {
                let m = pays[cs.reels[0]] ?? 0; casinoSettle(bet * m - bet, "Three \(cs.reels[0])! You win \(Fmt.money(bet * m))!")
            } else {
                let n = cs.reels.filter { $0 == "🍒" }.count
                if n == 2 { casinoSettle(0, "Two cherries: you get your bet back.") }
                else if n == 1 { casinoSettle(-Int((Double(bet) / 2).rounded(.up)), "One cherry: half your bet back.") }
                else { casinoSettle(-bet, "No match. Better luck next spin.") }
            }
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
        return nil
    }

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
