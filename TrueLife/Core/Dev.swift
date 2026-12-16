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
            if safe { c.st.health = max(c.st.health, 70); c.st.energy = 100 }
            ageUp(); n += 1
        }
        s.pending = nil
        c.st.energy = max(c.st.energy, 60)
        return R(c.alive ? "Jumped ahead to age \(c.age)." : "You died at \(c.age) on the way.")
    }
    public func devMaxStats() -> Result {
        for k in ["health", "mood", "smarts", "charm", "energy"] { c.st[k] = 100 }
        c.fit = 100; c.stress = 0
        return R("Stats maxed out.")
    }
    public func devEnergy() -> Result { c.st.energy = 100; return R("Energy refilled.") }
    public func devLicense() -> Result { c.license = true; return R("You now have a driver's license.") }
    public func devClearRecord() -> Result { c.record = 0; c.fugitive = false; return R("Criminal record cleared.") }
    public func devDiploma() -> Result {
        c.ed.diploma = true
        if c.ed.stage != "college" { c.ed.stage = "finished" }
        return R("High school diploma granted.")
    }
    public func devClearEvent() -> Result {
        if s.pending == nil { return NO("No event is waiting.") }
        s.pending = nil; return R("Event dismissed.")
    }
}
