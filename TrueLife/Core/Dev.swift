import Foundation

/// Developer console: cheats for testing. Not part of normal play.
extension Game {
    public func devMoney(_ n: Int) -> Result {
        c.money += n
        return R("\(n < 0 ? "Removed" : "Added") \(Fmt.money(abs(n))). Cash is now \(Fmt.money(c.money)).")
    }
    public func devSetMoney(_ n: Int) -> Result { c.money = n; return R("Cash set to \(Fmt.money(n)).") }

    /// Ages up until `target`, answering any event with its first available choice.
    public func devJump(_ target: Int, safe: Bool) -> Result {
        let t = min(120, target)
        if !c.alive { return NO("This life is over.") }
        if t <= c.age { return NO("Pick an age above your current age.") }
        var n = 0
        while c.alive && c.age < t && n < 130 {
            if let p = s.pending { choose(p.choices.first(where: { $0.ok })?.id ?? 0); s.pending = nil }
            var g = 0
            while s.fight != nil && g < 5 { _ = fightMove(allMoves().max { $0.pow < $1.pow }?.key ?? "basic|Punch"); g += 1 }
            if safe { c.st.health = max(c.st.health, 70) }
            ageUp(); n += 1
        }
        s.pending = nil
        return R(c.alive ? "Jumped ahead to age \(c.age)." : "You died at \(c.age) on the way.")
    }
    public func devMaxStats() -> Result {
        for k in ["health", "mood", "smarts", "charm", "energy"] { c.st[k] = 100 }
        c.fit = 100; c.stress = 0
        return R("Stats maxed out.")
    }
    public func devLicense() -> Result { c.license = true; return R("You now have a driver's license.") }
    public func devClearRecord() -> Result { c.record = 0; c.hist = nil; c.fugitive = false; return R("Criminal record cleared.") }
    public func devDiploma() -> Result {
        c.ed.diploma = true
        if c.ed.stage != "college" { c.ed.stage = "finished" }
        return R("High school diploma granted.")
    }
    public func devSocTier(_ k: String) -> Result {
        guard let T = Game.socTiers[k] else { return NO("Pick a level.") }
        c.social.tier = k; return R("Social media potential set to \(T.name).")
    }
    public func devFame(_ v: Int?) -> Result {
        guard let v else { c.fameDev = nil; return R("Fame is back to normal: \(fameWord) (\(fame)/100).") }
        c.fameDev = max(0, min(100, v)); return R("Fame set to \(fameWord) (\(fame)/100).")
    }
    public func devChildActor() -> Result { childActorOffer(true) ? R("Child actor event ready.") : NO("Requires age 6–8, a living parent and no previous offer or waiting event.") }
    public func devActorSkill() -> Result {
        var a = c.actor ?? ActorCareer()
        a.skill = 100
        c.actor = a
        return R("Acting skill set to 100/100.")
    }
    public func devFameEvent() -> Result {
        if s.pending != nil { return NO("Answer the event that's waiting first.") }
        if fame < 30 { return NO("You need to be at least locally known (30). Set fame first.") }
        let pool = events.filter { $0.requires?.minFame != nil && !($0.choices ?? []).isEmpty && c.age >= $0.minAge && c.age <= $0.maxAge && meets($0.requires) && tokensOf($0).allSatisfy { canBind($0) } }
        guard let e = pool.randomElement() else { return NO("No fame events fit right now.") }
        present(e); return R("A fame event is waiting.")
    }
    public func devSocBreak() -> Result { c.social.broke = false; c.social.forceBreak = true; return R("Your next post will blow up.") }
    public func devClearEvent() -> Result {
        if s.pending == nil { return NO("No event is waiting.") }
        s.pending = nil; return R("Event dismissed.")
    }
}
