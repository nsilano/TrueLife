import Foundation

/// Martial arts styles, belts, moves and the turn-based fight. Tables (MARTIAL, MXP, FOES) come from world.json.
extension Game {
    var martialMap: [String: Int] { c.mart ?? [:] }
    public func martialXp(_ k: String) -> Int { martialMap[k] ?? 0 }
    public func martialLevel(_ k: String) -> Int {
        let x = martialXp(k), t = T("MXP").ints
        var l = 0
        for (i, v) in t.enumerated() where x >= v { l = i }
        return l
    }
    public func martialBest() -> Int { martialMap.keys.map { martialLevel($0) }.max() ?? 0 }
    public func martialRank(_ k: String) -> String { T("MARTIAL")[k]["ranks"][martialLevel(k)].string }
    public func martialName(_ k: String) -> String { T("MARTIAL")[k]["name"].string }

    /// Moves the character has earned across every style they train.
    public func martialKnown() -> [FightMove] {
        var out: [FightMove] = []
        for (k, _) in T("MARTIAL").pairs where martialMap[k] != nil {
            let lv = martialLevel(k)
            for m in T("MARTIAL")[k]["moves"].array where lv >= m[1].int {
                out.append(FightMove(key: k + "|" + m[0].string, name: m[0].string, pow: m[2].int, acc: m[3].double))
            }
        }
        return out
    }
    static let basicMoves = [FightMove(key: "basic|Punch", name: "Punch", pow: 5, acc: 0), FightMove(key: "basic|Shove", name: "Shove", pow: 3, acc: 0.1)]
    public func allMoves() -> [FightMove] { Game.basicMoves + martialKnown() }

    func martialRows() -> [(key: String, title: String, sub: String)] {
        T("MARTIAL").pairs.map { (k, m) in
            let t = m["flag"].string + " " + m["name"].string
            let n = martialKnown().filter { $0.key.hasPrefix(k + "|") }.count
            let s = martialXp(k) > 0 ? "\(martialRank(k)) · \(n) moves" : (c.age >= 18 ? "Start training · $80" : "Start training")
            return (k, t, s)
        }
    }

    func martialClass(_ k: String) -> Result {
        let m = T("MARTIAL")[k]
        if m.isNull { return NO("Pick a style.") }
        if c.age < 8 { return NO("You're too young.") }
        if c.age >= 18 && c.money < 80 { return NO("Classes cost $80.") }
        if c.age >= 18 { c.money -= 80 }
        let was = martialLevel(k), had = martialKnown().filter { $0.key.hasPrefix(k + "|") }.count
        var mp = martialMap; mp[k, default: 0] += ri(10, 16); c.mart = mp
        let now = martialLevel(k)
        add("fitness", ri(1, 3)); calm(5); c.skills["sports"] = min(100, (c.skills["sports"] ?? 0) + 2); add("mood", 2)
        if ch(0.04) { add("health", -3); add("mood", -1) }
        if now > was {
            let names = martialKnown().filter { $0.key.hasPrefix(k + "|") }.dropFirst(had).map { $0.name }
            let txt = "You earned your \(m["ranks"][now].string) in \(m["name"].string)!" + (names.isEmpty ? "" : " You learned \(names.joined(separator: " and ")).")
            return R(txt, title: now == 6 ? "Top rank!" : "New rank!", tone: "yes")
        }
        let nx = T("MXP").ints[min(6, now + 1)]
        let line = pickS(["You drilled \(m["name"].string) until the moves felt natural.", "You sparred a few rounds of \(m["name"].string) and learned from every mistake.", "Your \(m["name"].string) instructor corrected your stance and pushed you harder."])
        return R(line + (now < 6 ? " (\(martialXp(k))/\(nx) to the next rank)" : ""))
    }

    // MARK: The fight
    public func startFight(_ key: String) {
        let f = T("FOES")[key].isNull ? T("FOES")["thug"] : T("FOES")[key]
        let pmax = jsRound(40 + Double(c.st.health) * 0.3 + Double(c.fit) * 0.3)
        s.fight = FightState(key: T("FOES")[key].isNull ? "thug" : key, foe: f["name"].string, fmax: f["hp"].int, fhp: f["hp"].int, pmax: pmax, php: pmax, round: 1, log: ["It's a fight. Pick your move."])
    }
    /// Hit chance for you, chance they hit you, and how much of their damage lands. Trained fighters barely get touched.
    func fightRates(_ f: JSON) -> (hit: Double, theirHit: Double, dmgMul: Double) {
        let l = Double(martialBest()), sk = f["skill"].double
        return (min(0.97, max(0.2, 0.62 + l * 0.05 - sk / 300)), max(0.06, 0.62 - l * 0.085 - (sk < 20 ? 0.05 : 0)), max(0.35, 1 - l * 0.09))
    }
    func fightFinish(win: Bool, fled: Bool) -> FightEnd {
        guard let F = s.fight else { return FightEnd(win: win, fled: fled, text: "") }
        let f = T("FOES")[F.key]
        s.fight = nil
        let dmg = min(jsRound(Double(F.pmax - F.php) * 0.2), max(0, c.st.health - 5))
        if dmg > 0 { add("health", -dmg) }
        var t: String
        if fled { t = f["flee"].string }
        else if win {
            t = f["win"].string; add("mood", f["wmood"].int)
            if let bk = martialMap.max(by: { $0.value < $1.value })?.key { var mp = martialMap; mp[bk, default: 0] += 6; c.mart = mp }
        } else {
            t = f["lose"].string; add("mood", f["lmood"].int)
            if let st = f["steal"].doubleOpt {
                let loss = min(jsRound(Double(c.money) * st), 400)
                if loss > 0 { c.money -= loss; t += " You lost \(Fmt.money(loss))." }
            }
        }
        write(t)
        return FightEnd(win: win, fled: fled, text: t)
    }
    /// One round. Returns the ending when the fight is over, nil while it goes on.
    @discardableResult
    public func fightMove(_ key: String) -> FightEnd? {
        guard var F = s.fight else { return nil }
        let f = T("FOES")[F.key], r = fightRates(f)
        let mv = key == "guard" ? nil : (allMoves().first { $0.key == key } ?? Game.basicMoves[0])
        var L: [String] = [], guardUp = false
        if let mv = mv {
            if ch(min(0.97, max(0.1, r.hit + mv.acc))) {
                let d = max(1, jsRound(Double(mv.pow) * (1 + Double(martialBest()) * 0.1) * (0.85 + rnd() * 0.3)))
                F.fhp = max(0, F.fhp - d); L.append("You land \(mv.name) (-\(d)).")
            } else { L.append("\(mv.name) missed.") }
        } else { guardUp = true; L.append("You raise your guard and brace.") }
        s.fight = F
        if F.fhp <= 0 { return fightFinish(win: true, fled: false) }
        let foe = F.foe.prefix(1).uppercased() + F.foe.dropFirst()
        if ch(r.theirHit) {
            var d = max(1, jsRound(f["atk"].double * r.dmgMul * (0.8 + rnd() * 0.4)))
            if guardUp { d = jsRound(Double(d) * 0.3) }
            F.php = max(0, F.php - d); L.append("\(foe) hits you (-\(d)).")
        } else { L.append(guardUp ? "You blocked the attack." : "You avoid \(F.foe)'s swing.") }
        s.fight = F
        if F.php <= 0 { return fightFinish(win: false, fled: false) }
        F.round += 1; F.log = L; s.fight = F
        return nil
    }
    @discardableResult
    public func fightFlee() -> FightEnd? {
        guard var F = s.fight else { return nil }
        let f = T("FOES")[F.key]
        if ch(0.45 + Double(martialBest()) * 0.08) { return fightFinish(win: true, fled: true) }
        let r = fightRates(f), d = max(1, jsRound(f["atk"].double * r.dmgMul))
        F.php = max(0, F.php - d); F.log = ["You tried to run but got caught (-\(d))."]; s.fight = F
        if F.php <= 0 { return fightFinish(win: false, fled: false) }
        F.round += 1; s.fight = F
        return nil
    }

    /// The result popup shown when a fight ends.
    public func fightModal(_ end: FightEnd, before: Character) -> Modal {
        var m = outcomeModal(Result(m: end.text), before, "Fight")
        m.title = end.fled ? "You got away" : end.win ? "You won!" : "You lost"
        m.tone = end.win ? "yes" : "no"
        return m
    }
}
