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
    public func devMaxBiz() -> Result {
        guard var b = c.biz else { return NO("You don't run a company.") }
        b.perf = 100; b.brand = 100; b.up = 100; b.heir?.ready = 100; b.pub?.conf = 100
        if b.hired == true { b.board = 100 }
        for k in b.staff.indices { b.staff[k].morale = 100; b.staff[k].skill = 100 }
        c.biz = b; return R("Company bars maxed out.")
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
    /// Every bar casting looks at, for testing parts that ask for one.
    public static let devBars: [(String, String)] = [("charm","Max charm"),("smarts","Max smarts"),("fit","Max fitness"),("health","Max health"),("mood","Max mood"),("karma","Max karma"),("energy","Max energy"),("looks","Max looks"),("stress","No stress"),("rep","Max standing")]
    public func devCastBar(_ k: String) -> Result {
        let all = k == "all" || k == "none", v = k == "none" ? 0 : 100
        for b in all ? Game.devBars.map({ $0.0 }) : [k] {
            switch b {
            case "fit": c.fit = v
            case "karma": c.karma = v
            case "looks": c.looks = v
            case "stress": c.stress = 100 - v
            case "rep": if k != "none" { var a = c.actor ?? ActorCareer(); a.rep = 100; c.actor = a }
            default: c.st[b] = k == "none" && b == "health" ? 20 : v
            }
        }
        return R(k == "all" ? "Every casting bar is maxed out." : k == "none" ? "Casting bars are at their lowest. Health is 20 so you survive." : (Game.devBars.first { $0.0 == k }?.1 ?? k) + ": done.")
    }
    public func devSaga() -> Result {
        var a = c.actor ?? ActorCareer()
        if a.universe?.stage == "signed" { return NO("You're already under a franchise contract.") }
        if c.age < 18 { return NO("You need to be 18.") }
        var u = ActorCareer.Universe(i: ri(0, T("UNIVERSES").array.count - 1), stage: "offered", n: 0, total: 0, rate: Pr.px(2_000_000), share: 1, exclusive: false, pop: 50, fans: 0, last: c.age, history: [])
        u.star = true; u.long = ri(10, 12); a.universe = u; c.actor = a
        return R("A franchise offer is waiting under Actor → Franchise.")
    }
    public func devMaxDir() -> Result {
        var d = dirD(); d.skill = 100; d.rep = 100; d.renown = max(d.renown, 90); d.cold = 0
        while d.features < 3 { d.credits.append(DirCredit(title: ["First Light", "Second Wind", "Third Rail"][d.features], genre: "Drama", tv: false, season: 0, tier: 1, age: c.age - 1, q: 80, pop: 70, box: Pr.px(4_000_000), budget: Pr.px(1_500_000), take: Pr.px(500_000), hit: true, cast: [DirCast(role: "Lead", n: "Avery Hale", perf: 80)])) }
        if var p = d.proj { p.mor = 100; for i in p.cast.indices { p.cast[i].a?.perf = 100 }; d.proj = p }
        c.dir = d
        return R("Director bars maxed out. Three past films were added so every script is open.")
    }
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
