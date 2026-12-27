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
    static let basicMoves = [FightMove(key: "basic|Jab", name: "Jab", pow: 4, acc: 0.1), FightMove(key: "basic|Punch", name: "Punch", pow: 6, acc: 0), FightMove(key: "basic|Kick", name: "Kick", pow: 7, acc: -0.06)]
    public func allMoves() -> [FightMove] { Game.basicMoves + martialKnown() }
    public func fightMoveLabel(_ move: FightMove) -> String {
        let style = String(move.key.split(separator: "|", maxSplits: 1).first ?? "")
        let name = martialName(style)
        return name.isEmpty ? move.name : move.name + " (" + name + ")"
    }

    func martialRows() -> [(key: String, title: String, sub: String)] {
        T("MARTIAL").pairs.map { (k, m) in
            let t = m["flag"].string + " " + m["name"].string
            let n = martialKnown().filter { $0.key.hasPrefix(k + "|") }.count
            let s = martialXp(k) > 0 ? "\(martialRank(k)) · \(n) moves" : (c.age >= 18 ? "Start training · \(Fmt.money(Pr.px(80)))" : "Start training")
            return (k, t, s)
        }
    }

    func martialClass(_ k: String) -> Result {
        let m = T("MARTIAL")[k]
        if m.isNull { return NO("Pick a style.") }
        if c.age < 8 { return NO("You're too young.") }
        if c.age >= 18 && c.money < Pr.px(80) { return NO("Classes cost \(Fmt.money(Pr.px(80))).") }
        if c.age >= 18 { c.money -= Pr.px(80) }
        let was = martialLevel(k), had = martialKnown().filter { $0.key.hasPrefix(k + "|") }.count
        var mp = martialMap; mp[k, default: 0] += jsRound(Double(ri(115, 130)) * min(1, learnMul())); c.mart = mp
        let now = martialLevel(k)
        add("fitness", ri(1, 3)); calm(5); learnTo(&c.skills["sports", default: 0], 2); add("mood", 2)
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

    // MARK: The fight: one move, and your training decides how it goes
    public func startFight(_ key: String) {
        let k = T("FOES")[key].isNull ? "thug" : key
        s.fight = FightState(key: k, foe: T("FOES")[k]["name"].string)
    }
    @discardableResult
    public func fightMove(_ key: String) -> FightEnd? {
        guard let F = s.fight else { return nil }
        let f = T("FOES")[F.key], l = Double(martialBest())
        let mv = allMoves().first { $0.key == key } ?? Game.basicMoves[1]
        s.fight = nil
        var t: String, win = false, draw = false, hits = 0
        let brave: Double = Double(trait("bravery") - 50) / 500
        let base: Double = 0.58 + l * 0.07 + mv.acc * 0.5
        let hitP: Double = min(0.95, max(0.2, base - f["skill"].double / 400 + brave))
        if ch(hitP) {
            let r = Double(mv.pow) * (1 + l * 0.12) * (0.85 + rnd() * 0.3) / f["hp"].double
            win = true; addTrait("bravery", 3); addTrait("temper", 2); add("mood", f["wmood"].int)
            t = "You hit \(F.foe) with \(mv.name). " + (r < 0.3 ? "It landed clean and they backed off." : r < 0.65 ? "They crumpled and had to be helped away." : r < 1 ? "They went down hard and didn't get up for a while." : "They were knocked out cold.")
            if let bk = martialMap.max(by: { $0.value < $1.value })?.key { var mp = martialMap; mp[bk, default: 0] += 4; c.mart = mp }
        } else if ch(max(0.06, 0.55 - l * 0.085)) {
            addTrait("bravery", -1)
            let d = max(1, jsRound(f["atk"].double * max(0.35, 1 - l * 0.09) * (0.7 + rnd() * 0.6)))
            let atk = f["atk"].double
            hits = Double(d) >= atk * 1.15 ? 3 : Double(d) >= atk * 0.85 ? 2 : 1
            add("health", -min(d, max(0, c.st.health - 5))); add("mood", f["lmood"].int)
            t = "Your \(mv.name) missed and \(F.foe) hit you \(["once", "twice", "three times"][hits - 1])."
            if let st = f["steal"].doubleOpt {
                let loss = min(jsRound(Double(c.money) * st), 400)
                if loss > 0 { c.money -= loss; t += " You lost \(Fmt.money(loss))." }
            }
        } else {
            draw = true; add("mood", -1); t = "Your \(mv.name) missed. Nobody landed much and it broke up."
        }
        if c.prison != nil && F.key == "inmate" {
            editPrison { pr in
                pr.respect = clamp((pr.respect ?? 20) + (win ? 8 : draw ? 0 : -5))
                if let foe = pr.foe, let i = pr.inmates?.firstIndex(where: { $0.id == foe }) { pr.inmates![i].close = clamp(pr.inmates![i].close - 20) }
                pr.foe = nil
            }
        }
        write(t)
        return FightEnd(win: win, draw: draw, text: t, hits: hits)
    }
    /// The result popup shown when a fight ends.
    public func fightModal(_ end: FightEnd, before: Character) -> Modal {
        var m = outcomeModal(Result(m: end.text), before, "Fight")
        m.title = end.draw ? "It fizzled out" : end.win ? "You won!" : "You lost"
        m.tone = end.draw ? "" : end.win ? "yes" : "no"
        return m
    }
}

extension Game {
    static let traitNames: [(String, String)] = [("calm", "Calm"), ("temper", "Temper"), ("bravery", "Bravery"), ("kindness", "Kindness"), ("honesty", "Honesty")]
    static let traitWords: [String: [String]] = [
        "calm": ["Hot-wired", "Jumpy", "Steady", "Calm", "Zen"], "temper": ["Placid", "Easygoing", "Average", "Short fuse", "Explosive"],
        "bravery": ["Timid", "Cautious", "Average", "Bold", "Fearless"], "kindness": ["Selfish", "Reserved", "Average", "Kind", "Generous"],
        "honesty": ["Fibber", "Bends the truth", "Average", "Honest", "Painfully honest"]]
    public func trait(_ k: String) -> Int { c.traits?[k] ?? 50 }
    public func addTrait(_ k: String, _ v: Int) {
        guard Game.traitNames.contains(where: { $0.0 == k }) else { return }
        var t = c.traits ?? [:]; t[k] = clamp((t[k] ?? 50) + v); c.traits = t
    }
    public func traitWord(_ k: String) -> String {
        let v = trait(k), i = v < 25 ? 0 : v < 45 ? 1 : v <= 55 ? 2 : v < 75 ? 3 : 4
        return Game.traitWords[k]?[i] ?? ""
    }
}
