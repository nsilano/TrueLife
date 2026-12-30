import Foundation

// What casting looks for, luck, set events and spoilers. Mirrors web/src/work.js; tables live in world.json (CASTING, FLOP_WHY).
extension Game {
    // MARK: What a part asks of you
    static let statName = ["charm": "Charm", "smarts": "Smarts", "fit": "Fitness", "health": "Health", "mood": "Mood", "karma": "Karma"]
    /// Age brackets: [name, up to age, leads kept out of 10, parts of that age]. Set every "leads kept" to 10 and empty the lists in CASTING.ages to switch them off.
    func ageBracket(_ age: Int) -> JSON { let L = T("CASTING")["ages"].array; return L.first { age <= $0[1].int } ?? L.last ?? .null }
    public func castStat(_ k: String) -> Int { k == "fit" ? c.fit : k == "karma" ? c.karma : c.st[k] }
    /// The stat and level the part wants. Bigger parts in bigger productions want more.
    func castNeed(_ r: CastingCall) -> (stat: String, level: Int) {
        let t = T("CASTING")
        let hit = t["partNeeds"].array.first { p in p[1].strings.contains { r.job.contains($0) } }
        var k = hit?[0].string ?? t["needs"][r.genre].stringOpt ?? "charm"
        if r.voice && ["fit", "health"].contains(k) { k = "charm" }
        return (k, [0, 25, 40, 50][r.tier] + productionTier(r) * 6)
    }
    func castGap(_ r: CastingCall) -> Int { let n = castNeed(r); return castStat(n.stat) - n.level }
    func castPartFit(_ r: CastingCall) -> Int { max(-24, min(10, Int(Double(castGap(r)) / 2.5))) }
    /// What you're like to work with right now, bar by bar.
    func castLife() -> [(String, Int)] {
        let h = c.st["health"], mood = c.st["mood"]
        let L: [(String, Int)] = [("charm", (c.st["charm"] - 50) / 10), ("smarts", (c.st["smarts"] - 50) / 25),
            ("karma", c.karma < 40 ? -jsRound(Double(40 - c.karma) / 2) : c.karma >= 75 ? 4 : 0),
            ("health", h < 50 ? -((50 - h) / 5) : h >= 80 ? 2 : 0), ("mood", mood < 35 ? -5 : mood >= 75 ? 2 : 0),
            ("stress", c.stress > 70 ? -((c.stress - 66) / 4) : 0), ("energy", c.st["energy"] < 25 ? -4 : 0)]
        return L.filter { $0.1 != 0 }
    }
    func castDrags() -> [String] { castLife().filter { $0.1 <= -3 }.map { $0.0 } }
    /// Chance that a bold audition lands.
    func riskOdds(_ a: ActorCareer) -> Int { max(20, min(75, 35 + a.skill / 4 + (c.st["charm"] - 50) / 10)) }
    /// Performance you start with: craft, how well the part suits you, and a bold audition that worked.
    func startPerf(_ a: ActorCareer, _ r: CastingCall, _ key: String) -> Int { clamp(a.skill * 6 / 10 + max(-6, min(6, castGap(r) / 5)) + (yrCount("bold" + key) > 0 ? 8 : 0)) }
    func coldPay(_ a: ActorCareer) -> Double { (a.cold ?? 0) >= 2 ? max(0.55, 1 - 0.15 * Double(a.cold! - 1)) : 1 }

    // MARK: Luck
    /// Plenty can sink a good performance. A flop is never the rule, and one makes the next less likely.
    func flopChance(_ a: ActorCareer, _ script: Int, _ perf: Int, _ uni: Bool = false) -> Double {
        let base = 0.15 + (script < 45 ? 0.05 : script >= 80 ? -0.03 : 0) + (perf < 45 ? 0.06 : perf >= 85 ? -0.02 : 0)
        return max(0.03, (uni ? 0.6 : 1) * base * pow(0.6, Double(a.cold ?? 0)))
    }
    struct Luck { var pop = 0, crit = 0; var cap: Int? = nil; var why = "" }
    func projectLuck(_ a: ActorCareer, _ script: Int, _ perf: Int, _ uni: Bool, _ kind: String) -> Luck {
        if let f = forcedLuck { return f }
        if ch(flopChance(a, script, perf, uni)) { return Luck(pop: -ri(25, 40), crit: -ri(4, 16), cap: ri(12, 30), why: pickS(T("FLOP_WHY")[kind].strings)) }
        return ch(0.07) ? Luck(pop: ri(12, 22), crit: ri(4, 10), why: "Word of mouth turned it into a surprise hit.") : Luck()
    }
    /// Books the result: a flop costs recognition (less if you were good in it) and starts or extends a cold streak.
    func settleResult(_ a: inout ActorCareer, role: String, perf: Int, _ credit: inout ActorCareer.Credit, flop: Bool, impact: Int, net: Int) -> String {
        if !flop {
            let was = a.cold ?? 0; a.cold = 0; actorRecognition(&a, role: role, impact: impact, net: net)
            return was >= 2 ? " Your cold streak is over." : ""
        }
        credit.flop = true
        let good = perf >= 75, big = ["Lead", "Regular"].contains(role)
        a.renown = max(0, a.renown - (big ? (good ? 1 : 3) : good ? 0 : 1))
        if Game.mainRoles.contains(role) { a.cold = (a.cold ?? 0) + 1 }
        if !good { a.rep = clamp(actRep(a) - 2) }
        return (good ? " Reviewers still praised your performance." : "") + ((a.cold ?? 0) >= 2 ? " That's \(a.cold!) flops in a row. Studios are offering less until you turn it around." : "")
    }
    /// A long run stops at twice what the same part would pay you today.
    func tvCap(_ rate: Int, _ role: String, _ x: Double) -> Int { jsRound(max(Double(rate), min(x, Double(2 * comebackRate(0, role, true))))) }
    /// Headlines fade every year, slower while you're on screen.
    func fameFade() {
        guard let r = c.fameRep, r != 0 else { return }
        let a = c.actor, on = a.map { a in a.film != nil || a.show != nil || a.credits.contains { $0.age >= c.age - 2 && $0.role != "Extra" } } ?? false
        c.fameRep = Int(Double(r) * (on ? 0.92 : 0.85))
    }

    // MARK: Set events
    private static let fxName = ["perf": "performance", "pop": "popularity", "bond": "cast bond", "rep": "standing", "skill": "acting skill"]
    private func signed(_ n: Int) -> String { (n < 0 ? "−" : "+") + String(abs(n)) }
    private func fxText(_ o: JSON) -> String {
        let t = o.pairs.filter { $0.1.int != 0 }.map { (Game.fxName[$0.0] ?? $0.0) + " " + signed($0.1.int) }.joined(separator: ", ")
        return t.isEmpty ? "no change" : t
    }
    /// A choice is [button, stat that helps, chance, if it works, text, if it doesn't, text].
    func onsetOdds(_ x: JSON) -> Int { x[2].int >= 100 ? 100 : max(5, min(95, x[2].int + (x[1].stringOpt.map { (castStat($0) - 50) / 4 } ?? 0))) }
    /// Something happens on set that fits the kind of project it is, at most once every three years.
    func onsetPrompt(_ tv: Bool) {
        guard var a = c.actor, tv ? a.show != nil : a.film != nil, a.onsetAge == nil || c.age - a.onsetAge! >= 3 else { return }
        let voice = !tv && a.film?.voice == true, genre = tv ? a.show!.genre : a.film!.genre, uni = (tv ? a.show!.universe : a.film!.universe) == true, title = tv ? a.show!.title : a.film!.title
        var seen = a.onset ?? []
        func tags(_ e: JSON) -> [String] { e["g"].strings }
        func fits(_ e: JSON) -> Bool {
            let g = tags(e)
            if g.contains("hero") { return uni }
            if g.contains("any") && !voice { return true }
            return voice ? g.contains("voice") : g.contains(genre) || (tv && g.contains("tv"))
        }
        var L = T("CASTING")["onset"].array.filter { fits($0) && !seen.contains($0["id"].string) }
        if L.isEmpty { return }
        let top = L.filter { tags($0).contains("hero") }, own = !top.isEmpty && ch(0.5) ? top : L.filter { !tags($0).contains("any") }
        if !own.isEmpty && ch(0.8) { L = own }
        guard let e = pick(L) else { return }
        a.onsetAge = c.age; seen.append(e["id"].string); if seen.count > 6 { seen.removeFirst() }
        a.onset = seen; c.actor = a
        let rows = e["c"].array.map { x -> [String] in
            let n = onsetOdds(x)
            return [x[0].string, n >= 100 ? Fmt.cap(fxText(x[3])) : "\(n)%: \(fxText(x[3])); if not, \(fxText(x[5]))"]
        }
        linkP("onset", "On set", e["t"].string, e["x"].string.replacingOccurrences(of: "{t}", with: title), rows, opts(e["c"].array.map { $0[0].string }), ["slot": tv ? "show" : "film", "ev": e["id"].string])
    }
    func onsetResolve(_ x: [String: String], _ i: Int) {
        let tv = x["slot"] == "show"
        guard let a = c.actor, tv ? a.show != nil : a.film != nil, let e = T("CASTING")["onset"].array.first(where: { $0["id"].string == x["ev"] }), i >= 0, i < e["c"].array.count else { return }
        let o = e["c"][i], ok = ch(Double(onsetOdds(o)) / 100), fx = ok ? o[3] : o[5]
        for (k, v) in fx.pairs {
            let n = v.int
            switch k {
            case "perf": if tv { c.actor?.show?.perf = clamp(a.show!.perf + n) } else { c.actor?.film?.perf = clamp(a.film!.perf + n) }
            case "pop": if tv { c.actor?.show?.pop = clamp(a.show!.pop + n) } else { c.actor?.film?.pop = clamp((a.film!.pop ?? a.film!.score) + n) }
            case "rep": repAdd(n)
            case "skill": c.actor?.skill = clamp((c.actor?.skill ?? 0) + n)
            case "bond": for id in ((tv ? a.show!.cast : a.film!.cast) ?? []).compactMap({ $0.id }) { if let ix = c.people.firstIndex(where: { $0.id == id }) { c.people[ix].close = clamp(c.people[ix].close + n) } }
            default: add(k, n)
            }
        }
        write(ok ? o[4].string : o[6].string)
        plainVerdict(ok && o[2].int < 100 ? "It worked" : ok ? "Back to work" : "Not your best day", ok, tv ? a.show!.title : a.film!.title, fx.pairs.filter { $0.1.int != 0 }.map { [Fmt.cap(Game.fxName[$0.0] ?? $0.0), signed($0.1.int)] })
    }
    func plainVerdict(_ title: String, _ good: Bool, _ kicker: String, _ rows: [[String]]) {
        verdict = (title, good ? "yes" : "no"); verdictRows = rows; verdictMeters = []; verdictArt = nil; verdictKicker = kicker
    }

    // MARK: Franchise and company at once
    /// Running a company yourself while a franchise owns your calendar wears you down and costs the company. Hiring someone to run it ends both.
    var uSigned: Bool { c.actor?.universe?.stage == "signed" }
    public var bothJobs: Bool { c.biz != nil && c.biz?.run != true && c.prison == nil && !c.fugitive && uSigned }
    var bothWarn: String { uSigned ? " You're also under a franchise contract. Doing both adds stress and drags the company down." : "" }

    // MARK: Spoilers
    /// Under a franchise contract, somebody is always after the ending.
    func danceOdds() -> Int { max(20, min(90, 50 + (c.st["charm"] - 50) / 2)) }
    func spoilerPrompt() {
        guard var a = c.actor, var u = a.universe, u.stage == "signed", c.prison == nil, !c.fugitive, !c.retired, u.n < u.total, u.spoilAge == nil || c.age - u.spoilAge! >= 2, ch(0.4) else { return }
        let table = T("CASTING")["spoilers"].array
        var seen = u.spoils ?? []
        guard let i = pick(table.indices.filter { !seen.contains($0) }) else { return }
        let e = table[i], n = u.leaks ?? 0, t = universeTitle(u) + (uTV(u) ? " season \(u.n + 1)" : "")
        seen.append(i); if seen.count >= table.count { seen = [] }
        u.spoils = seen; u.spoilAge = c.age; a.universe = u; c.actor = a
        let text = e[1].string.replacingOccurrences(of: "{t}", with: t).replacingOccurrences(of: "{h}", with: uHero(u)[0].string)
        linkP("spoil", "Franchise", e[0].string, text + (n >= 2 ? " The studio has said one more leak could cost you the part." : n > 0 ? " The studio's minder is watching you closely." : ""),
              [["Spoil it", "Fans love it, the studio won't"], ["No comment", "The studio trusts you more"], ["Dance around it", "\(danceOdds())% chance you don't let it slip"]],
              opts(["Spoil it", "No comment", "Dance around the question"]), ["t": t])
    }
    func spoilerResolve(_ x: [String: String], _ i: Int) {
        guard var u = c.actor?.universe, u.stage == "signed" else { return }
        let t = x["t"] ?? ""
        func plus(_ f: Int) -> String { (f >= 0 ? "+" : "") + String(f) }
        if i == 1 { repAdd(2); write("You gave no comment about \(t). The studio noticed."); plainVerdict("Not a word", true, "Franchise", [["Standing", "+2"]]); return }
        if i == 2 && ch(Double(danceOdds()) / 100) {
            u.pop = clamp(u.pop + 5); c.actor?.universe = u
            let f = publicFameChange(4); repAdd(1)
            write("You said a lot about \(t) and gave away nothing. Fans are still picking it apart.")
            plainVerdict("Nicely dodged", true, "Franchise", [["Character popularity", "+5"], ["Fame", plus(f)], ["Standing", "+1"]]); return
        }
        let slip = i == 2, n = (u.leaks ?? 0) + 1, pop = slip ? 4 : 8, r = slip ? 4 : 8
        let f = publicFameChange(slip ? 4 : 8)
        var rows = [["Character popularity", "+\(pop)"], ["Fame", plus(f)], ["Standing", "−\(r)"]]
        u.leaks = n; u.pop = clamp(u.pop + pop); c.actor?.universe = u; repAdd(-r)
        write(slip ? "You tried to dance around it and gave away the ending of \(t) by accident." : "You spoiled \(t), and it was everywhere within the hour.")
        if n >= 3 && ch(0.4) {
            let back = uOwed(u), cut = c.actor.map { uFilming($0) } ?? false; c.money -= back
            if cut { if uTV(u) { c.actor?.show = nil } else { c.actor?.film = nil } }
            c.actor?.universe?.stage = "recast"; c.actor?.universe?.last = c.age
            write("After \(n) leaks, the studio gave \(uHero(u)[0].string) to an actor who can keep a secret." + (cut ? " Your scenes in \(t) are being shot again without you." : "") + (back > 0 ? " They took back \(Fmt.money(back)) of your signing bonus." : ""))
            plainVerdict("One leak too many", false, "Franchise", rows + [["The studio", "Recast you"]] + (back > 0 ? [["Bonus paid back", Fmt.money(back)]] : [])); return
        }
        if n >= 2 {
            let fine = jsRound(Double(universeRate(u)) * 0.1); c.money -= fine
            write("The studio fined you \(Fmt.money(fine)) for breaking your secrecy clause."); rows.append(["Fine", Fmt.money(fine)])
        } else { write("The studio is furious. From now on you only get the pages you're in, and a minder comes to every interview."); rows.append(["The studio", "Furious"]) }
        plainVerdict(slip ? "You let it slip" : "The studio is furious", false, "Franchise", rows)
    }

    // MARK: Awards season
    /// The actor you keep losing parts and prizes to. A new one comes along after 30 years.
    func awardRival(_ a: inout ActorCareer) -> ActorCareer.Rival {
        if let r = a.rival, c.age - r.since <= 30 { return r }
        let r = ActorCareer.Rival(name: pickS(Game.actorFirst) + " " + pickS(Game.actorLast), w: 0, l: 0, since: c.age)
        a.rival = r; return r
    }
    func dirRival() -> ActorCareer.Rival {
        if let r = c.dir?.rival, c.age - r.since <= 25 { return r }
        let r = ActorCareer.Rival(name: pickS(Game.actorFirst) + " " + pickS(Game.actorLast), w: 0, l: 0, since: c.age)
        c.dir?.rival = r; return r
    }
    /// The season in the order it happens: name, films, shows, what it judges, how picky it is. The big night comes last, and winning early makes you the favorite.
    static let awardBodyList: [(nm: String, film: Bool, show: Bool, by: String, picky: Int)] = [("Harbor Lights Festival", true, false, "festival", 10), ("Critics' Table Awards", true, true, "critics", 2), ("Compass Awards", true, true, "both", 0), ("Crowd Choice Awards", true, true, "crowd", 4), ("Royal Crest Awards", true, false, "both", 5)]
    func awardMain(_ tv: Bool) -> String { tv ? "Prime Beacon Awards" : "Golden Lantern Awards" }
    public func awardRank(_ nm: String) -> Int { Game.awardBodyList.firstIndex { $0.nm == nm } ?? 9 }
    /// Which prizes each body gives out.
    func awardGives(_ nm: String, _ cat: String, _ kind: String) -> Bool {
        nm == "Harbor Lights Festival" ? ["mine", "show"].contains(kind) && ["Picture", "Director", "Actor", "Actress"].contains { cat.contains($0) } : nm == "Crowd Choice Awards" ? kind == "show" || cat.contains("Best Act") : true
    }
    func actCat(_ lead: Bool, _ g: String, _ tv: Bool) -> String { (lead ? "Best " : "Best Supporting ") + (g == "female" ? "Actress" : "Actor") + (tv ? " in a Series" : "") }
    func seriesCat(_ genre: String, _ limited: Bool) -> String { limited ? "Best Limited Series" : ["Comedy", "Family"].contains(genre) ? "Best Comedy Series" : "Best Drama Series" }
    /// Every body that nominates a release you directed. One lucky or unlucky year carries across all of them.
    func awardBodies(_ tv: Bool, _ cat: String, _ kind: String, _ score: Int, _ k: DirCredit) -> [(nm: String, odds: Int, minor: Bool)] {
        var L: [(nm: String, odds: Int, minor: Bool)] = []; let mood = ri(0, 99)
        if Double(mood) < dirNomOdds(score) { L.append((awardMain(tv), score, false)) }
        for b in Game.awardBodyList where (tv ? b.show : b.film) && awardGives(b.nm, cat, kind) {
            let s = jsRound(["critics", "festival"].contains(b.by) ? Double(score) * 0.6 + Double(k.q) * 0.4 : b.by == "crowd" ? Double(score) * 0.3 + Double(k.pop) * 0.7 : Double(score)) - b.picky
            if Double(mood + ri(-14, 14)) < dirNomOdds(s) { L.append((b.nm, s, true)) }
        }
        return L
    }
    /// The smaller ceremonies mostly agree with the big one. Few actors are noticed by them alone.
    func awardAdd(_ a: inout ActorCareer, _ noms: [ActorCareer.Nom]) {
        var L = a.noms ?? []
        for n in noms {
            L.append(n)
            if n.kind == "co" { continue }
            for b in Game.awardBodyList where (n.tv ? b.show : b.film) && awardGives(b.nm, n.cat, n.kind) && ch(0.5) { var x = n; x.nm = b.nm; x.minor = true; L.append(x) }
        }
        a.noms = L
    }
    /// A prompt carries its nominations as text, so an old save's prompt still opens.
    func nomText(_ L: [ActorCareer.Nom]) -> String { L.map { [$0.cat, $0.kind, $0.who, String($0.odds), $0.title, $0.id, $0.nm ?? "", $0.minor == true ? "1" : "", $0.side ?? ""].joined(separator: "|") }.joined(separator: ";") }
    func nomsIn(_ x: [String: String]) -> [ActorCareer.Nom] {
        (x["noms"] ?? "").components(separatedBy: ";").compactMap { line in
            let f = line.components(separatedBy: "|"); guard f.count >= 4 else { return nil }
            func at(_ i: Int) -> String { i < f.count ? f[i] : "" }
            var n = ActorCareer.Nom(cat: f[0], kind: f[1], who: f[2], odds: Int(f[3]) ?? 20, title: f.count > 4 ? f[4] : x["t"] ?? "", tv: false, id: at(5), season: 0, cast: "")
            n.nm = at(6).isEmpty ? x["nm"] ?? "" : at(6); n.minor = at(7) == "1" ? true : nil; n.side = at(8).isEmpty ? nil : at(8)
            return n
        }
    }
    /// A short list names every prize. A long one gets a line per ceremony, in the order they happen.
    func awardShort(_ L: [ActorCareer.Nom]) -> Bool { L.count <= 4 && Set(L.map { $0.nm ?? "" }).count == 1 }
    func awardNights(_ L: [ActorCareer.Nom]) -> [(String, [ActorCareer.Nom])] {
        var names: [String] = []
        for n in L where !names.contains(n.nm ?? "") { names.append(n.nm ?? "") }
        return names.enumerated().sorted { (awardRank($0.element), $0.offset) < (awardRank($1.element), $1.offset) }.map { x in (x.element, L.filter { ($0.nm ?? "") == x.element }) }
    }
    func awardName(_ nm: String) -> String { nm.hasSuffix(" Awards") ? String(nm.dropLast(7)) : nm }
    func awardList(_ L: [ActorCareer.Nom]) -> String {
        var u: [String] = []
        for n in L {
            var t = n.cat; if t.hasPrefix("Best ") { t = String(t.dropFirst(5)) }; if t.hasSuffix(" in a Series") { t = String(t.dropLast(12)) }
            if !u.contains(t) { u.append(t) }
        }
        return u.count > 2 ? "\(u[0]) and \(u.count - 1) more" : u.joined(separator: ", ")
    }
    func awardRows(_ L: [ActorCareer.Nom]) -> [[String]] {
        awardShort(L) ? L.map { [$0.cat, $0.kind == "mine" ? "You, " + $0.title : $0.kind == "co" ? $0.who : $0.title] } : awardNights(L).map { [awardName($0.0), awardList($0.1)] }
    }
    /// One awards season a year for everything you acted in or directed: one card with every nomination, then one card with every result. Nothing is won or lost out of sight.
    func awardSeason() {
        let act = c.actor?.noms ?? [], dir = c.dir?.noms ?? [], worst = c.dir?.worst
        c.actor?.noms = nil; c.dir?.noms = nil; c.dir?.worst = nil
        if c.prison != nil || c.fugitive || c.retired { return }
        // A co-star's nomination alone isn't your season.
        if !act.contains(where: { $0.kind != "co" }) && dir.isEmpty {
            guard let worst else { return }
            var q = Pending(kind: "dirp", id: "worst", title: "The Burnt Popcorns", cat: "Awards season", text: "Every winter, the Burnt Popcorns honor the worst of the year. \(worst) is up for Worst Film, and you're up for Worst Director.", choices: opts(["Go and face them", "Stay home"]))
            q.tone = "ask"; q.ctx = ["t": worst]; queueP(q); return
        }
        let mine = act.filter { $0.kind == "mine" }, led = dir.filter { $0.kind != "co" }
        // If you also starred in your own film, its Best Picture isn't listed twice.
        let shows = act.filter { n in n.kind == "show" && !led.contains { $0.title == n.title && $0.kind == "show" } }, co = (act + dir).filter { $0.kind == "co" }
        var noms = (mine + led + shows + co).map { n -> ActorCareer.Nom in var x = n; x.nm = n.nm ?? awardMain(n.tv); return x }
        noms = noms.filter { $0.minor != true } + noms.filter { $0.minor == true }
        guard let top = noms.first, let nm = top.nm else { return }
        if let worst { var w = ActorCareer.Nom(cat: "Worst Director", kind: "worst", who: "", odds: 55, title: worst, tv: false, id: "", season: 0, cast: ""); w.nm = "Burnt Popcorns"; w.minor = true; w.side = "dir"; noms.append(w) }
        let nights = Set(noms.map { $0.nm ?? "" }).count, r: ActorCareer.Rival
        if !dir.isEmpty && mine.isEmpty { r = dirRival() } else { guard var a = c.actor else { return }; r = awardRival(&a); c.actor = a }
        let met = r.w + r.l, fee = dir.isEmpty ? 0 : Pr.px(60000), yours = noms.contains { $0.kind == "mine" }
        var ch0: [(String, Bool)] = [("Attend the ceremon" + (nights > 1 ? "ies" : "y"), true), ("Watch from home", true), ("Take a shot at " + (r.name.components(separatedBy: " ").first ?? r.name), true)]
        if !dir.isEmpty { ch0.append(("Campaign first (\(Fmt.moneyShort(fee)))", c.money >= fee)) }
        var p = Pending(kind: "award", title: yours ? "Nominated!" : "Your \(top.tv ? "show" : "film") is nominated!", cat: "Awards season",
            text: "\(noms.count > 1 ? "\(noms.count) nominations" : "One nomination") \(nights > 1 ? "across \(nights) ceremonies this season" : "at the \(nm)"). " + (met > 0 ? "Your old rival, \(r.name), is up too. Between you, it's \(r.l) to \(r.w)." : "\(r.name) is up too, and the press is already calling you rivals."), choices: opts(ch0))
        p.tone = "yes"; p.step = 0; p.rows = awardRows(noms)
        p.ctx = ["t": top.title, "nm": nm, "rival": r.name, "fee": String(fee), "tv": top.tv ? "1" : "0", "season": String(top.season), "age": String(c.age), "cast": top.cast, "noms": nomText(noms)]
        queueP(p)
    }
    /// A co-star can die between the nomination and the ceremony.
    func livingNominees(_ p: Pending) -> Pending {
        guard p.kind == "award", p.step == 0, let raw = p.ctx?["noms"] else { return p }
        let L = raw.components(separatedBy: ";"), keep = L.indices.filter { i in
            let f = L[i].components(separatedBy: "|")
            return f.count < 6 || f[1] != "co" || f[5].isEmpty || person(f[5])?.alive == true
        }
        if keep.count == L.count { return p }
        var q = p; q.ctx?["noms"] = keep.map { L[$0] }.joined(separator: ";"); q.rows = awardRows(nomsIn(q.ctx ?? [:]))
        return q
    }
}
