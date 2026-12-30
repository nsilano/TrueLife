import Foundation

// Long franchise contracts: you agree terms before the screen test, film once a year, renegotiate every few films, and on a long deal play the character to their death.
extension Game {
    // Superheroes are only one kind: the call picks a kind first, then a franchise of that kind. Tables: UNIVERSES and SAGA_DEALS in world.json.
    public func uDef(_ u: ActorCareer.Universe) -> JSON { T("UNIVERSES")[u.i] }
    /// [name, who they are, the stat the part wants]
    public func uHero(_ u: ActorCareer.Universe) -> JSON { uDef(u)["heroes"][u.h ?? 0] }
    public func uTV(_ u: ActorCareer.Universe) -> Bool { uDef(u)["tv"].bool }
    public func uWord(_ u: ActorCareer.Universe) -> String { uTV(u) ? "season" : "film" }
    public func uPlural(_ u: ActorCareer.Universe, _ n: Int) -> String { "\(n) \(uWord(u))" + (n == 1 ? "" : "s") }
    static let sagaEnd = 12
    /// [name, films (0: ten to twelve), first fee, raise per film, exclusive]
    public func sagaDeal(_ k: Int) -> JSON { T("SAGA_DEALS")[k] }
    public func uFilming(_ a: ActorCareer) -> Bool { a.universe.map { uTV($0) ? a.show?.universe == true : a.film?.universe == true } ?? false }
    public func universeBusy(_ a: ActorCareer) -> Bool {
        if let u = a.universe, uTV(u) { return a.show != nil || a.film?.exclusive == true || yrCount("screenRoleTV") > 0 }
        return a.film != nil || a.show?.exclusive == true || yrCount("screenRole") > 0
    }
    public func universeExclusive(_ a: ActorCareer?, _ tv: Bool = false) -> Bool { a?.universe.map { $0.stage == "signed" && $0.exclusive && uTV($0) == tv } ?? false }
    public func universeRate(_ u: ActorCareer.Universe) -> Int { jsRound(Double(u.rate) * pow(1 + (u.raise ?? 0.18), Double(u.n - (u.n0 ?? 0)))) }
    public func uFee(_ u: ActorCareer.Universe) -> String { uTV(u) ? Fmt.money(jsRound(Double(universeRate(u)) / 10)) + " an episode" : Fmt.money(universeRate(u)) }
    public func universeTitle(_ u: ActorCareer.Universe) -> String {
        let d = uDef(u), films = d["films"].strings
        if uTV(u) { return d["world"].string }
        return u.n < films.count ? films[u.n].replacingOccurrences(of: "{h}", with: uHero(u)[0].string) : d["world"].string + ": Return \(u.n - films.count + 1)"
    }
    /// Where the character is in a long run, and what that does to the box office.
    public func universeArc(_ u: ActorCareer.Universe) -> (name: String, box: Double) {
        if u.n == 0 { return ("Origin", 1) }
        if u.total < 10 { return ("Rising", 1.1) }
        let p = Double(u.n) / Double(u.total - 1)
        return p < 0.35 ? ("Rising", 1.1) : p < 0.7 ? ("At their peak", 1.4) : p < 1 ? ("Final chapter", 1.15) : ("Farewell", 1.6)
    }
    public func universeFinale(_ u: ActorCareer.Universe) -> Bool { u.total >= 10 && u.n == u.total - 1 }
    public func universeFit(_ a: ActorCareer) -> Int {
        let k = a.universe.map { uHero($0)[2].string } ?? "fit", known = a.universe?.open == true ? a.skill : fame
        let drag = castLife().reduce(0) { $0 + min(0, $1.1) }
        return max(5, min(95, jsRound(Double(a.skill + known + actRep(a)) / 3) + max(-20, min(8, (castStat(k) - 60) / 2)) + drag))
    }
    public func uStage(_ u: ActorCareer.Universe) -> String {
        u.dead == true ? "Your character died" : ["offered": "Offer open", "tested": "Waiting for your signature", "signed": "Under contract", "completed": "Completed", "recast": "Recast", "left": "You left", "declined": "Passed"][u.stage] ?? Fmt.cap(u.stage)
    }
    /// Stars get a private call and pick their character. Unknowns can be found at an open call, for far less money.
    func universeOffer() {
        guard var a = c.actor, c.age >= 18, c.age <= 60, c.prison == nil, !c.fugitive, !c.retired, legalHeat(a) == 0, a.film == nil, yrCount("screenRole") == 0, actRep(a) >= 50, (a.cold ?? 0) < 2 else { return }
        let sp = speakingCredits(a), known = a.skill >= 65 && fame >= 45 && sp >= 4 && actRep(a) >= 55
        let open = !known && fame < 45 && c.age <= 35 && a.skill >= 40 && sp >= 1
        guard known || open else { return }
        var old = a.universe
        if let o = old {
            guard ["completed","recast","left","declined"].contains(o.stage), c.age - o.last >= (o.stage == "declined" ? 4 : 8), ch(0.1) else { return }
            if o.n > 0 && (o.dead == true || o.n >= Game.sagaEnd || o.stage != "completed") {
                a.sagas = (a.sagas ?? []) + [.init(world: uDef(o)["world"].string, hero: uHero(o)[0].string, n: o.history.count, dead: o.dead == true)]; old = nil
            } else if o.n == 0 { old = nil }
        } else if !ch(open ? 0.05 : min(0.25, 0.06 + Double(fame - 45) * 0.003)) { return }
        if var o = old {
            guard known else { return }
            o.rate = max(universeRate(o), Pr.px(800_000)); o.stage = "offered"; o.n0 = o.n; o.total = min(Game.sagaEnd, o.n + 3); o.last = c.age; o.comeback = true; o.deal = nil
            a.universe = o
        } else {
            let seen = (a.sagas ?? []).map { $0.world }, U = T("UNIVERSES").array
            let L = U.indices.filter { !seen.contains(U[$0]["world"].string) && (!U[$0]["tv"].bool || a.show == nil) }
            var kinds: [String] = []; for i in L where !kinds.contains(U[i]["kind"].string) { kinds.append(U[i]["kind"].string) }
            guard let g = pick(kinds), let i = pick(L.filter { U[$0]["kind"].string == g }) else { return }
            let star = !open && fame >= 60
            var u = ActorCareer.Universe(i: i, stage: "offered", n: 0, total: 0, rate: open ? Pr.px(150_000) : Pr.px(250_000 + fame * fame * 500 + sp * 30_000), share: U[i]["tv"].bool || open ? 0 : fame >= 80 ? 3 : 1, exclusive: false, pop: 50, fans: 0, last: c.age, history: [])
            u.h = star ? nil : ri(0, 2); u.star = star; u.open = open; u.long = ri(10, 12)
            a.universe = u
        }
        c.actor = a
        guard let u = a.universe else { return }
        let d = uDef(u), studio = d["studio"].string, code = d["code"].string, hero = uHero(u)[0].string
        let text = u.open == true ? "\(studio) is seeing thousands of unknowns for a lead. The pages only say \"\(code)\", and nobody will tell you what it is."
            : u.comeback == true ? "\(studio) wants you back as \(hero) in \(d["world"].string)."
            : "\(studio) has a secret project called \"\(code)\". " + (u.star == true ? "They want you, and you can choose your character." : "They see you as \(hero).")
        var p = Pending(kind: "universe", title: u.open == true ? "An open casting call" : "A call from the studio", cat: "Franchise", text: text, choices: opts(["Consider the offer","Decline"]))
        p.tone = "friend"
        p.rows = [["Genre", u.open == true ? "They won't say" : d["kind"].string], ["Kind of work", uTV(u) ? "Series, one season a year" : "Films, one a year"], ["Length", u.comeback == true ? uPlural(u, u.total - u.n) : "3 to \(u.long ?? 12) \(uWord(u))s"], ["First fee", "About " + uFee(u)]]
        queueP(p)
    }
    func resolveUniverse(_ i: Int) {
        guard c.actor?.universe?.stage == "offered" else { return }
        if i == 1 { c.actor?.universe?.stage = "declined"; c.actor?.universe?.last = c.age; write("You declined the studio's franchise offer.") }
        else { tell("act", "The franchise offer is under Actor → Franchise until your next birthday.", h: "A franchise wants you", p: 66, tone: "yes", b: "A studio wants to talk to you about a franchise. The offer is under Actor → Franchise until your next birthday.") }
    }
    /// The deal opens up after every third film you make, so asking again and again gets you nowhere.
    public func universeCanHold(_ a: ActorCareer) -> Bool { guard let u = a.universe else { return false }; return u.stage == "signed" && !uFilming(a) && u.history.count - (u.talk ?? 0) >= 3 && u.n < u.total }
    public func sevenYears(_ u: ActorCareer.Universe) -> Bool { u.signed.map { c.age - $0 >= 7 } ?? false }
    func talkOdds(_ a: ActorCareer, _ k: Int) -> Int {
        guard let u = a.universe else { return 5 }
        return max(5, min(95, jsRound(Double(actorLeverage(a)) * 0.7 + Double(u.pop - 50) * 0.5 + (sevenYears(u) ? 10 : 0)) + [20, -10, 0][k]))
    }
    /// The signing bonus is paid for films. Whatever you don't make goes back, even if that puts you in debt.
    func uOwed(_ u: ActorCareer.Universe) -> Int { sevenYears(u) ? 0 : jsRound(Double(u.bonus ?? 0) * Double(max(0, u.total - u.n)) / Double(max(1, u.total - (u.n0 ?? 0)))) }
    /// The studio shoots on schedule. Skip a year and somebody else plays the part in that film.
    func universeMiss() {
        guard let a = c.actor, var u = a.universe, c.prison == nil else { return }
        if ["offered","tested"].contains(u.stage) && c.age > u.last { u.stage = "declined"; u.last = c.age; c.actor?.universe = u; tell("act", "The studio cast someone else in \(uDef(u)["world"].string).", h: "The offer is gone", p: 52); return }
        if u.stage != "signed" || uFilming(a) { return }
        if u.due == nil { u.due = c.age; c.actor?.universe = u }
        if c.age <= u.due! { return }
        let t = universeTitle(u) + (uTV(u) ? " season \(u.n + 1)" : ""), end = universeFinale(u), all = uOwed(u)
        u.n += 1; u.due = c.age; u.missed = (u.missed ?? 0) + 1; u.pop = clamp(u.pop - 8)
        let left = u.total - u.n, fired = u.missed! >= 2 && left > 0, back = fired ? all : all - uOwed(u)
        c.money -= back; repAdd(-6)
        tell("act", "You didn't film \(t), so the studio shot it with another actor. " + (end ? "\(uHero(u)[0].string) was killed off without you." : fired ? "That's two in a row, so they ended your contract." : left > 0 ? uPlural(u, left) + " left on your contract. Miss another and they'll end it." : "Your contract is over.") + (back > 0 ? " They took back \(Fmt.money(back)) of your signing bonus." : ""), "Standing −6", h: left <= 0 || fired ? "Your contract is over" : "They filmed without you", p: 72, tone: "no")
        if left <= 0 || fired { u.stage = "recast"; u.last = c.age; if end { u.dead = true } }
        c.actor?.universe = u
    }
    private func universeSigned(_ a: inout ActorCareer) -> Result {
        guard var u = a.universe else { return NO("No franchise offer.") }
        var bonus = 0
        if let k = u.deal {
            let D = sagaDeal(k)
            u.rate = jsRound(Double(universeRate(u)) * D[2].double); u.n0 = u.n; u.raise = D[3].double; u.exclusive = D[4].bool
            u.total = u.comeback == true ? min(Game.sagaEnd, u.n + 3) : D[1].int > 0 ? D[1].int : u.long ?? 12
            bonus = k == 2 ? universeRate(u) * 2 : 0; u.bonus = bonus; c.money += bonus
        }
        u.missed = nil
        u.stage = "signed"; u.last = c.age; u.signed = c.age; u.due = c.age + 1; u.talk = u.history.count
        a.universe = u; a.rep = clamp(actRep(a) + 3)
        let b = u.open == true ? 6 : 4
        a.renown = min(100, a.renown + renownGain(a, b / 2)); actorFans(b * b * 60)
        return R("You signed for \(uPlural(u, u.total - u.n)) of \(uDef(u)["world"].string)." + (bonus > 0 ? " The studio paid you \(Fmt.money(bonus)) for signing." : "") + " Make one a year, or the studio shoots it with someone else.", title: "You are " + uHero(u)[0].string, tone: "yes")
    }
    func universeOp(_ op: String, _ key: String, _ a: inout ActorCareer, _ cut: Int, ask: (String,String,[(String,String)],[(String,String)],String,[(String,Int)]) -> Result) -> Result {
        guard var u = a.universe else { return NO("No franchise offer.") }
        let d = uDef(u), world = d["world"].string, hero = uHero(u), name = hero[0].string, W = uWord(u), tv = uTV(u), slot = tv ? "season" : "film", K = Int(key)
        let open = ["offered","tested"].contains(u.stage)
        switch op {
        case "universeHero":
            guard u.stage == "offered", u.star == true, u.comeback != true else { return NO("The studio has already chosen the character.") }
            let H = d["heroes"].array
            return ask("Choose your character", "\(world) has three leads. Each part asks for something different.", H.map { ($0[0].string, "\($0[1].string) · \(Game.statName[$0[2].string]!.lowercased()) \(castStat($0[2].string))") },
                H.indices.map { (H[$0][0].string, "universeHeroDo|\($0)") } + [("Never mind","cancel")], "Franchise", [])
        case "universeHeroDo":
            guard u.stage == "offered", u.star == true, u.comeback != true, let k = K, (0...2).contains(k) else { return NO("The studio has already chosen the character.") }
            u.h = k; a.universe = u
            return universeOp("universeContract", "", &a, cut, ask: ask)
        case "universeContract":
            guard open else { return NO("No contract on the table.") }
            if u.star == true && u.h == nil { return NO("Choose your character first.") }
            func F(_ x: Double) -> String { Fmt.money(jsRound(tv ? x / 10 : x)) }
            let r = Double(universeRate(u)), back = u.comeback == true, L = back ? [0] : c.age > 50 ? [0, 1] : [0, 1, 2]
            let rows = L.map { k -> (String, String) in
                let D = sagaDeal(k), n = back ? u.total - u.n : D[1].int > 0 ? D[1].int : u.long ?? 12
                return (back ? "Return deal" : D[0].string, "\(uPlural(u, n)) from \(F(r * D[2].double)), +\(jsRound(D[3].double * 100))% each" + (k == 2 ? ", \(Fmt.money(jsRound(r * 2))) bonus" : ""))
            }
            return ask("Sign for how long?", "Terms are agreed before the screen test and only count if you win the part.",
                [("Character", name)] + rows + [("Box office share", tv ? "None for series" : "\(u.share)%"), ("Other " + (tv ? "shows" : "films"), "Short deal only")] + (c.biz != nil && c.biz?.run != true ? [("Your company", "Stress +15, performance −8/yr")] : []),
                L.map { (back ? "Agree terms" : sagaDeal($0)[0].string, "universeSign|\($0)") } + [("Never mind","cancel")], "Franchise", [])
        case "universeDecline":
            guard open else { return NO("No unsigned deal.") }
            u.stage = "declined"; u.last = c.age; a.universe = u
            return R("You passed on \(world).", title: "Offer declined")
        case "universeSign":
            guard open, !(u.star == true && u.h == nil) else { return NO("No contract available.") }
            if !key.isEmpty {
                guard let k = K, (0...2).contains(k), !(u.comeback == true && k > 0), !(k == 2 && c.age > 50) else { return NO("That deal isn't on offer.") }
                u.deal = k; a.universe = u
            } else if u.stage == "offered" { return NO("Choose how long to sign for.") }
            return u.stage == "tested" ? universeSigned(&a) : universeOp("universeTest", "", &a, cut, ask: ask)
        case "universeTest":
            guard u.stage == "offered", u.deal != nil else { return NO("Agree terms first.") }
            return ask("Screen test", u.open == true ? "You read in front of a blank wall. Now you find out it's \(world)." : "The studio wants to see you in character.",
                [("Character", name), ("Who they are", hero[1].string), ("They want", "\(Game.statName[hero[2].string]!) · yours is \(castStat(hero[2].string))")], [("Perform screen test","universeTestDo"),("Never mind","cancel")], "Franchise", [("Casting fit", universeFit(a))])
        case "universeTestDo":
            guard u.stage == "offered", u.deal != nil else { return NO("Offer no longer available.") }
            if !ch(Double(universeFit(a)) / 100) { u.stage = "declined"; u.last = c.age; a.universe = u; return R("The studio chose another actor, so the contract never took effect.", title: "Not cast", tone: "no") }
            return universeSigned(&a)
        case "universeBook":
            guard u.stage == "signed", !universeBusy(a), u.n < u.total else { return NO("Your \(slot) slot is already booked or the contract ended.") }
            let fin = universeFinale(u)
            return ask(fin ? "The last " + W : "Next " + W, universeTitle(u) + (tv ? ", season \(u.n + 1)" : "") + (fin ? ". The script ends \(name)'s story, and they want your view on how." : ""),
                [("Character", name), ("Story", universeArc(u).name), ("Fee", uFee(u))] + (tv ? [] : [("Box office share", "\(u.share)%")]),
                fin ? [("Die a hero","universeBookDo|die"),("Pass the mantle on","universeBookDo|pass"),("Never mind","cancel")] : [("Begin production","universeBookDo"),("Never mind","cancel")], "Franchise", [("Character popularity", u.pop)])
        case "universeBookDo":
            guard u.stage == "signed", !universeBusy(a), u.n < u.total else { return NO("No available \(slot) slot.") }
            let fin: String? = universeFinale(u) ? (key == "pass" ? "pass" : "die") : nil, rate = universeRate(u), title = universeTitle(u), arc = universeArc(u).box
            let perf = clamp(a.skill * 6 / 10 + max(-6, min(6, (castStat(hero[2].string) - 60) / 5))), genre = d["genre"].string, studio = d["studio"].string
            var list: [ActorCareer.Member] = []; ensureActorCast(&list)
            if tv {
                a.show = .init(title: title, role: "Lead", part: name, genre: genre, studio: studio, year: c.age, season: u.n + 1, rate: jsRound(Double(rate) / 10), episodes: 10, cut: cut, pop: u.pop, script: ri(65, 92), perf: perf, cast: list)
                a.show?.universe = true; a.show?.arc = arc; a.show?.finale = fin; a.show?.exclusive = u.exclusive
            } else {
                a.film = .init(title: title, role: "Lead", part: name, genre: genre, studio: studio, year: c.age, rate: rate, cut: cut, score: u.pop, script: ri(65, 92), perf: perf, fame: fame, budget: Pr.px(85_000_000 + u.n * 15_000_000), share: u.share, cast: list, pop: u.pop, lin: .init(root: world, n: u.n + 1, ln: "universe:\(u.i)"))
                a.film?.universe = true; a.film?.arc = arc; a.film?.finale = fin
            }
            yrBump(tv ? "screenRoleTV" : "screenRole"); c.actor = a; actorLink(tv); a = c.actor ?? a
            return R(title + " is in production.", title: "Booked")
        case "universeHoldout":
            guard universeCanHold(a) else { return NO("Your deal opens up again after every third \(W) you make.") }
            let share = !tv && u.share < 5
            return ask("Contract talks", (sevenYears(u) ? "You've done seven years, so you could walk away free, and the studio knows it. " : "Three more \(W)s are done, so the deal is open again. ") + "You get one ask. Push too hard and they may recast you.",
                [("Next fee", uFee(u)), ("15% more", "\(talkOdds(a, 0))% chance"), ("40% more", "\(talkOdds(a, 1))% chance")] + (share ? [("Bigger box office share", "\(talkOdds(a, 2))% chance")] : []),
                [("Ask for 15% more","universeHoldoutDo|0"),("Ask for 40% more","universeHoldoutDo|1")] + (share ? [("Ask for 1% more of the box office","universeHoldoutDo|2")] : []) + [("Never mind","cancel")], "Franchise", [("Leverage", actorLeverage(a))])
        case "universeHoldoutDo":
            let k = key.isEmpty ? 0 : K ?? -1
            guard universeCanHold(a), (0...2).contains(k), !(k == 2 && (tv || u.share >= 5)) else { return NO("The studio isn't renegotiating now.") }
            let odds = Double(talkOdds(a, k)) / 100
            u.talk = u.history.count; defer { a.universe = u }
            if ch(odds) {
                if k == 2 { u.share += 1; return R("You now get \(u.share)% of the box office.", title: "Share agreed", tone: "yes") }
                let n = k == 1 ? 40 : 15; u.rate = jsRound(Double(u.rate) * (1 + Double(n) / 100))
                return R("Every \(W) left on your contract pays \(n)% more.", title: "Raise agreed", tone: "yes")
            }
            if ch([0, 0.3, 0.1][k]) { u.stage = "recast"; u.last = c.age; a.rep = clamp(actRep(a) - 8); return R("The studio gave the part to someone cheaper. Standing −8.", title: "Recast", tone: "no") }
            return R("The contract stands as you signed it.", title: "Raise refused", tone: "no")
        case "universeLeave", "universeLeaveDo":
            guard u.stage == "signed" else { return NO("No active agreement.") }
            let free = sevenYears(u), owed = uOwed(u)
            if op == "universeLeave" {
                return ask("Leave the franchise?", free ? "No contract can hold you longer than seven years, so you can go without a fight." : "The studio may recast your character, and you give up every \(W) left.",
                    [("Standing", free ? "No change" : "−12")] + (owed > 0 ? [("Bonus to pay back", Fmt.money(owed))] : []), [("Leave","universeLeaveDo"),("Never mind","cancel")], "Franchise", [])
            }
            if uFilming(a) { if tv { a.show = nil } else { a.film = nil } }
            u.stage = "left"; u.last = c.age; a.universe = u; c.money -= owed; if !free { a.rep = clamp(actRep(a) - 12) }
            return R("The studio is free to recast \(name)." + (free ? "" : " Standing −12."), title: "Contract ended", tone: free ? "" : "no")
        default: return NO("Unavailable.")
        }
    }
    func universeRelease(_ title: String, _ season: Int?, _ finale: String?, _ credit: inout ActorCareer.Credit) {
        guard var u = c.actor?.universe else { return }
        let pop = credit.pop ?? credit.retention ?? 0, hero = uHero(u)[0].string, W = uWord(u), world = uDef(u)["world"].string, bad = pop < 35 || (credit.perf ?? 0) < 35, was = universeArc(u).name
        u.n += 1; u.last = c.age; u.due = c.age; u.pop = clamp(jsRound(Double(u.pop + pop) / 2)); u.fans += pop * pop * 150
        u.history.append(title + (season.map { " season \($0)" } ?? "")); credit.universe = true; u.missed = nil; u.weak = bad ? (u.weak ?? 0) + 1 : 0
        defer { c.actor?.universe = u }
        if finale == "die" {
            u.stage = "completed"; u.dead = true
            if var a = c.actor { a.renown = min(100, a.renown + renownGain(a, 6)); c.actor = a }
            repAdd(5); buzz(8); add("mood", 5)
            tell("act", "\(hero) died a hero, and audiences everywhere went quiet. \(u.history.count) \(W)s as one character made you part of \(world) for good.", h: "The end of \(hero)", p: 70, tone: "yes")
        } else if u.n >= u.total {
            u.stage = "completed"; if finale != nil { repAdd(3) }
            tell("act", finale != nil ? "\(hero) handed the fight to someone younger and walked away. The door is open if you ever want to return." : "You completed your contract for \(world). The studio may call again.", h: "Contract complete", p: 70, tone: "yes")
        } else if (u.weak ?? 0) >= 2 {
            u.stage = "recast"; tell("act", "After two weak \(W)s in a row, the studio didn't pick up your option and wrote \(hero) out.", h: "Written out", p: 72, tone: "no")
        } else {
            let now = universeArc(u).name, talks = u.history.count - (u.talk ?? 0) >= 3
            tell("act", "Franchise: \(W) \(u.n) of \(u.total) done. \(hero)'s popularity is \(u.pop)/100." + (bad ? " One more like that and the studio may drop you." : "") + (now != was && now == "At their peak" ? " \(hero) is at the height of their fame." : "") + (talks ? " Your contract is open for talks." : ""), soft: true)
        }
    }
}
