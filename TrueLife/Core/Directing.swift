import Foundation

// The movie director career. Mirrors the "Movie director" part of web/src/work.js; tables live in world.json (DIR).
public struct DirActor: Codable, Equatable {
    public var n: String, g: String, age: Int, skill: Int, fame: Int, quirk: String, ask: Int
    /// Someone already in your life.
    public var pid: String? = nil
}
public struct DirHire: Codable, Equatable {
    public var n: String, id: String? = nil, me: Bool? = nil
    public var skill: Int, fame: Int, quirk: String, pay: Int, perf: Int
}
public struct DirPart: Codable, Equatable { public var role: String, a: DirHire? = nil }
public struct DirProject: Codable, Equatable {
    public var title: String, line: String, genre: String, tv: Bool, tier: Int, eps: Int, season: Int
    public var budget: Int, sunk = 0, script: Int, fee: Int, share: Int, studio: String
    /// "prep" until the cameras roll, then "shoot".
    public var stage = "prep"
    public var made: Int, due = 0, q = 0, buzz = 0, mor: Int
    /// Money for effects, sets, crew and marketing.
    public var alloc: [Int]? = nil
    public var cast: [DirPart]
    public var pool: [Int: [DirActor]] = [:]
    public var wrote: Bool? = nil, pressed: Int? = nil
    /// How it's told, and the big studio or the script of yours behind it.
    public var tone: Int? = nil, theme: String? = nil, rated: Int? = nil, major: String? = nil, brand: Int? = nil, bonus: Int? = nil, story: Int? = nil, seq: Int? = nil
    /// A film you pay for: how much of the money is yours, then how the finished film did ("cut" until you choose how to release it).
    public var own: Bool? = nil, mine: Double? = nil, res: DirOutcome? = nil, spent: Int? = nil, test: Int? = nil, sale: Int? = nil, reach: Double? = nil, buyer: String? = nil
}
public struct DirOutcome: Codable, Equatable { public var q: Int, pop: Int, box: Int, why: String }
/// A job you could take. `DirDraft` is a script you wrote.
public struct DirScript: Codable, Equatable, Identifiable {
    public var id: String, title: String, line: String, genre: String, tv: Bool, tier: Int, eps: Int, budget: Int, script: Int, est: Int, fee: Int, share: Int, studio: String
    /// open, won or closed
    public var st = "open"
    public var bid: Bool? = nil, said: String? = nil
    public var tone: Int? = nil, theme: String? = nil, rated: Int? = nil, story: Int? = nil, seq: Int? = nil, major: String? = nil, need: [Int]? = nil, brand: Int? = nil, bonus: Int? = nil, back: Bool? = nil, age: Int? = nil
    /// What your choices add to the finished film: quality and buzz.
    public var vq: Int? = nil, vb: Int? = nil
    /// The tone and theme they hope to hear, and which of the two you've heard about.
    public var like: [Int]? = nil, hint: Int? = nil
}
/// A script of yours, in the drawer.
public struct DirDraft: Codable, Equatable, Identifiable {
    public var id: Int, title: String, line: String, genre: String, tv: Bool, tier: Int, rated: Int, hero: Int, theme: String, tone: Int, end: Int, age: Int
    /// `tried`: which draft each studio has already seen.
    public var draft = 1, tried: [String: Int] = [:]
    public var twist: Bool? = nil, stale: Bool? = nil
    public var q: Int, budget: Int, eps: Int
    public var seq: Int? = nil, sweet: Int? = nil, deal: DirScript? = nil, worked: Int? = nil, offered: Int? = nil, group: Bool? = nil
}
public struct DirIdea: Codable, Equatable { public var tone: Int, hero: Int, theme: String }
public struct DirSold: Codable, Equatable { public var title: String, q: Int, app: Int, due: Int }
public struct DirBig: Codable, Equatable { public var age: Int, list: [DirScript] }
public struct DirDeal: Codable, Equatable { public var studio: String, left: Int, age: Int }
public struct DirCast: Codable, Equatable { public var role: String, n: String, perf: Int, id: String? = nil }
public struct DirCredit: Codable, Equatable {
    public var title: String, genre: String, tv: Bool, season: Int, tier: Int, age: Int, q: Int, pop: Int, box: Int, budget: Int
    public var take: Int? = nil
    public var fee = 0, share = 0, pay = 0, flop = false, hit = false, cast: [DirCast] = [], prize = ""
    public var noms: Int? = nil, wins: Int? = nil
    public var line: String? = nil, bonus: Int? = nil, over: Int? = nil, studio: String? = nil, renewed: Bool? = nil, rates: [Int]? = nil, tone: Int? = nil, theme: String? = nil, rated: Int? = nil, script: Int? = nil, story: Bool? = nil, seq: Int? = nil
    /// A film you paid for: what you put in and got back, and who bought it.
    public var own: Bool? = nil, put: Int? = nil, got: Int? = nil, net: Int? = nil, sold: String? = nil
}
public struct DirAward: Codable, Equatable { public var title: String, cat: String, age: Int, won: Bool, kind: String, nm: String, minor: Bool? = nil, worst: Bool? = nil }
public struct Directing: Codable, Equatable {
    public var skill: Int, rep: Int, renown = 0
    public var credits: [DirCredit] = [], awards: [DirAward] = []
    /// Flops in a row, set events already seen, and when you were last arrested.
    public var cold = 0, seen: [String] = [], crimeAge: Int? = nil
    public var proj: DirProject? = nil
    public var off: [DirScript]? = nil, offAge: Int? = nil
    public var heat: [String: Int]? = nil
    public var rival: ActorCareer.Rival? = nil
    /// Your scripts, what you wrote lately, the last script number, and scripts you sold that aren't out yet.
    public var scripts: [DirDraft]? = nil, wrote: [DirIdea]? = nil, sid: Int? = nil, sold: [DirSold]? = nil
    /// The big studios: relationships, this year's openings, the next number of each film series, your deal, and when one last called.
    public var stu: [String: Int]? = nil, big: DirBig? = nil, fr: [String: Int]? = nil, deal: DirDeal? = nil, rang: Int? = nil
    /// Each genre's popular theme this year, and what is waiting for the awards season.
    public var hot: [String: Int]? = nil, noms: [ActorCareer.Nom]? = nil, worst: String? = nil
    public var features: Int { credits.filter { $0.tier > 0 }.count }
}

extension Game {
    // MARK: Basics
    public var dirGenres: [String] { T("DIR")["want"].keys }
    func dirWant(_ g: String) -> [Int] { T("DIR")["want"][g].ints }
    func dirQuirk(_ id: String) -> JSON { T("DIR")["quirk"].array.first { $0[0].string == id } ?? .null }
    public func dirKnown(_ id: String) -> String { dirQuirk(id)[1].string }
    func dirNew() -> Directing {
        let a = c.actor
        return Directing(skill: min(25, (a?.skill ?? 0) / 5 + min(8, (c.ed.clubYears?["drama"] ?? 0) * 2)), rep: max(5, min(45, jsRound(Double(a?.renown ?? 0) * 0.45))))
    }
    /// Your director record, made the first time you need it.
    func dirD() -> Directing { if c.dir == nil { c.dir = dirNew() }; return c.dir! }
    /// What the pages show before you have done anything.
    public var dirView: Directing { c.dir ?? dirNew() }
    func dirPx(_ n: Double) -> Int { Pr.px(jsRound(n)) }
    public var dirWorking: Bool {
        guard let d = c.dir, !c.retired else { return false }
        return d.proj != nil || d.credits.contains { $0.age >= c.age - 1 }
    }
    public var dirShooting: Bool { c.dir?.proj?.stage == "shoot" }
    /// What directing pays this year, for banks and the money screen.
    public var dirIncome: Int {
        guard let d = c.dir else { return 0 }
        return max(d.credits.filter { $0.age == c.age }.reduce(0) { $0 + $1.pay }, d.proj?.fee ?? 0)
    }
    func dirRank(_ d: Directing) -> String {
        d.credits.isEmpty ? "Aspiring director" : d.features == 0 ? "Short film maker" : d.rep >= 88 ? "Legendary director" : d.rep >= 70 ? "Big-name director" : d.rep >= 45 ? "Respected director" : "Working director"
    }
    public func dirKind(_ tv: Bool, _ tier: Int) -> String { tv ? (tier == 1 ? "Small series" : tier == 2 ? "Network series" : "Flagship series") : T("DIR")["tier"][tier].string }
    var dirTitle: String { ((c.dir?.renown ?? 0) >= 50 || (c.dir?.rep ?? 0) >= 80 ? "Famous " : "") + "Movie Director" }
    /// What a workshop teaches before age counts: sharp minds take in more.
    var dirClassUp: Int { c.st.smarts >= 70 ? 6 : c.st.smarts < 35 ? 4 : 5 }
    /// Practice on film craft, up to a cap. Returns the points gained.
    @discardableResult func dirLearn(_ n: Int, _ top: Int) -> Int {
        guard var sk = c.dir?.skill else { return 0 }
        let up = learnTo(&sk, n, top: top); c.dir?.skill = sk; return up
    }
    func dirUp(_ up: Int, _ top: Int = 101) -> String {
        let sk = c.dir?.skill ?? 0
        return up > 0 ? " Film craft +\(up), now \(sk)/100." : sk >= top ? " Film craft stays at \(sk)/100." : " " + Game.learnNone
    }
    func dirRep(_ n0: Double, _ cap: Int = 100) {
        guard let rep = c.dir?.rep else { return }
        var n = n0
        if n > 0 { n = rep >= cap ? 0 : Double(min(cap - rep, max(1, jsRound(n * (1 - Double(rep) / 125))))) }
        c.dir?.rep = clamp(rep + jsRound(n))
    }
    /// Everything about you that shows up on screen. Craft matters most, then the bars.
    func dirYou(_ d: Directing, _ genre: String) -> Int {
        let hard = ["Action", "Adventure", "Western"].contains(genre), s = c.st
        var v = Double(d.skill) * 0.55 + Double(s.smarts) * 0.14 + Double(s.charm) * 0.1
        v += Double(s.mood) * 0.08 + Double(s.health) * (hard ? 0.04 : 0.07)
        v += Double(c.fit) * (hard ? 0.06 : 0.03) + Double(c.karma) * 0.03
        v += min(6, Double(c.actor?.skill ?? 0) / 15) - Double(max(0, c.stress - 65)) / 3 - (s.energy < 25 ? 4 : 0)
        return clamp(v)
    }
    public func dirLeft(_ p: DirProject) -> Int { max(0, p.budget - p.sunk - p.cast.reduce(0) { $0 + ($1.a?.pay ?? 0) }) }
    func dirSpent(_ p: DirProject) -> Int { (p.alloc ?? []).reduce(0, +) }
    /// Money kept back for trouble on set.
    public func dirReserve(_ p: DirProject) -> Int { dirLeft(p) - dirSpent(p) }
    /// How good one part of the film looks for the money it got, 1 to 100. Clever directors stretch it further, and big effects need a big film.
    public func dirRate(_ p: DirProject, _ j: Int, _ money: Int? = nil) -> Int {
        guard let m = money ?? p.alloc.map({ j < $0.count ? $0[j] : 0 }) else { return 0 }
        let k = (1 + Double(c.st.smarts - 50) / 400) * (j == 0 ? [0.6, 0.75, 1, 1.15][p.tier] : 1) * 1.1 / T("DIR")["scale"][j].double
        return clamp(100 * (1 - exp(-Double(m) / Double(max(1, p.budget)) * k)))
    }
    /// The whole look and sound of it: the four ratings on screen, weighted by what the genre's fans care about.
    public func dirFit(_ p: DirProject) -> Int {
        if p.alloc == nil { return 0 }
        return jsRound(Double(dirWant(p.genre).enumerated().reduce(0) { $0 + $1.element * dirRate(p, $1.offset) }) / 100)
    }
    func dirMarket(_ p: DirProject) -> Int { dirRate(p, 4) }
    /// How much a genre's fans care about a part, in words.
    func dirCares(_ p: DirProject, _ j: Int) -> String {
        if j > 3 { return p.tier > 0 ? "Fills seats" : "Gets it seen" }
        let w = dirWant(p.genre)[j]
        return w >= 33 ? "Matters a lot" : w >= 20 ? "Matters" : w >= 10 ? "Matters a little" : "Barely matters"
    }
    private func dirBlend(_ v: [Int], _ lead: Double) -> Int {
        guard let f = v.first else { return 0 }
        let r = v.dropFirst()
        return r.isEmpty ? f : jsRound(Double(f) * lead + Double(r.reduce(0, +)) / Double(r.count) * (1 - lead))
    }
    public func dirCastScore(_ p: DirProject) -> Int { dirBlend(p.cast.compactMap { $0.a.map { clamp($0.perf) } }, 0.55) }
    func dirStar(_ p: DirProject) -> Int { dirBlend(p.cast.compactMap { $0.a.map { clamp($0.fame + dirQuirk($0.quirk)[4].int) } }, 0.65) }

    // MARK: Finding work
    func dirNeed(_ t: Int) -> [Int] { T("DIR")["need"][t].ints }
    public func dirGap(_ d: Directing, _ t: Int, _ need: [Int]? = nil) -> String {
        let n = need ?? dirNeed(t)
        if d.rep < n[0] { return "They want reputation \(n[0]). Yours is \(d.rep)." }
        if d.skill < n[1] { return "They want film craft \(n[1]). Yours is \(d.skill)." }
        if d.features < n[2] { return "They want someone who has released \(n[2]) feature\(n[2] > 1 ? "s" : ""). You have \(d.features)." }
        return ""
    }
    /// Flops in a row cut your fee, and a recent big award lifts it.
    func dirCold(_ d: Directing) -> Double { (d.cold >= 2 ? max(0.55, 1 - 0.15 * Double(d.cold - 1)) : 1) * (dirLaurel(d) ? 1.2 : 1) }
    func dirFee(_ d: Directing, _ t: Int, _ tv: Bool, _ budget: Int, _ eps: Int) -> Int {
        let k = Double(d.rep) / 100, cold = dirCold(d)
        if tv { return jsRound(Double(dirPx([0, 30000, 75000, 100000 + 125000 * k][t])) * cold) * eps }
        let base: Double = t == 1 ? max(Double(dirPx(15000)), Double(budget) * 0.04) : t == 2 ? Double(dirPx(225000 + 2300000 * k * k)) : min(Double(budget) * 0.1, Double(dirPx(1000000 + 19000000 * k * k * k * k)))
        return jsRound(base * cold)
    }
    /// Six scripts a year. The next size up is always on the list, so you can see what it takes.
    @discardableResult public func dirOffers() -> [DirScript] {
        var d = dirD()
        if let L = d.off, d.offAge == c.age { return L }
        let old = d.heat ?? [:]; var heat: [String: Int] = [:]
        for g in dirGenres { heat[g] = old[g].map { max(10, min(98, jsRound(Double($0) + Double(50 - $0) * 0.15) + ri(-18, 18))) } ?? ri(25, 90) }
        d.heat = heat
        let hot = d.hot ?? [:]; var now: [String: Int] = [:]
        for g in dirGenres { let was = hot[g]; now[g] = was != nil && ch(0.4) ? was : ri(0, max(0, dirThemes(g).count - 1)) }
        d.hot = now
        let top = [3, 2, 1].first { dirGap(d, $0).isEmpty } ?? 1, t0 = T("DIR"), studios = T("CASTING")["studios"].strings
        var used = Set(d.credits.map { $0.title }), list: [DirScript] = []
        for i in 0..<6 {
            let tv = i == 2 || i == 4, t = i == 5 ? min(3, top + 1) : i == 1 || i == 4 ? max(1, top - 1) : top
            var genre = "", y = JSON.null
            for _ in 0..<40 { genre = pickS(dirGenres); y = pick(t0[tv ? "show" : "film"][genre].array) ?? .null; if !used.contains(y[0].string) { break } }
            used.insert(y[0].string)
            let eps = tv ? pick([6, 8, 8, 10, 10, 13])! : 0
            let m: Double = tv ? (t == 1 ? Double(ri(20, 80)) / 10 : t == 2 ? Double(ri(20, 60)) : Double(ri(80, 180))) : (t == 1 ? Double(ri(3, 50)) / 10 : t == 2 ? Double(ri(12, 60)) : Double(ri(90, 240)))
            let budget = dirPx(m * 1_000_000), script = min(97, ri(28, 88) + (t == top ? d.rep / 12 : 0))
            var x = DirScript(id: "\(c.age)-\(i)", title: y[0].string, line: y[1].string, genre: genre, tv: tv, tier: t, eps: eps, budget: budget, script: script,
                est: clamp(script + jsRound(Double(ri(-100, 100) * (105 - c.st.smarts)) / 500)), fee: dirFee(d, t, tv, budget, eps), share: !tv && t == 3 && d.rep >= 75 ? 2 : 0, studio: pickS(studios))
            dirTaste(&x); list.append(x)
        }
        d.off = list; d.offAge = c.age; c.dir = d
        return list
    }
    var dirTrouble: Int { c.dir?.crimeAge.map { max(0, 6 - (c.age - $0)) } ?? 0 }
    func dirPitch(_ d: Directing, _ r: DirScript) -> Int {
        let n = r.need ?? dirNeed(r.tier)
        var v = 48 + Double(d.rep - n[0]) * 0.5 + Double(d.skill - n[1]) * 0.25
        v += Double(c.st.charm - 50) * 0.3 + Double(c.st.smarts - 50) * 0.12 + Double(c.looks - 50) * 0.06
        v += Double(c.karma - 50) * 0.08 + Double(c.st.mood - 50) * 0.06
        v -= Double(max(0, c.stress - 70)) * 0.3 + Double(d.cold * 5) + Double(dirTrouble * 4)
        if let m = r.major { v += Double(dirRel(d, m) - 30) * 0.4 + (r.back == true ? 12 : 0) }
        if dirLaurel(d) { v += 6 }
        return max(5, min(92, jsRound(v)))
    }
    /// What is holding your pitch back, in words.
    func dirDrags(_ d: Directing) -> [String] {
        var L: [String] = []
        if c.st.charm < 40 { L.append("charm") }; if c.st.smarts < 40 { L.append("smarts") }; if c.karma < 35 { L.append("karma") }; if c.st.mood < 35 { L.append("mood") }
        if c.stress > 75 { L.append("stress") }; if d.cold >= 2 { L.append("your last flops") }; if dirTrouble > 0 { L.append("your arrest") }
        return L
    }
    public var dirStop: String? {
        c.age < 14 ? "You need to be 14 to make films." : c.prison != nil ? "You can't direct from prison." : c.fugitive ? "You can't run a film set while you're on the run." : c.retired ? "You're retired." : nil
    }
    func dirStart(_ r: DirScript, own: Bool = false, mine: Double = 1) {
        var d = dirD()
        let slots = r.tier == 0 ? ["Lead"] : r.tier == 1 ? ["Lead", "Supporting"] : ["Lead", "Co-lead", "Supporting"]
        var p = DirProject(title: r.title, line: r.line, genre: r.genre, tv: r.tv, tier: r.tier, eps: r.eps, season: r.tv ? 1 : 0, budget: r.budget, script: r.script, fee: r.fee, share: r.share, studio: r.studio,
            made: c.age, mor: clamp(55 + jsRound(Double(c.karma - 50) / 5)), cast: slots.map { DirPart(role: $0) })
        p.tone = r.tone; p.theme = r.theme; p.rated = r.rated; p.major = r.major; p.brand = r.brand; p.bonus = r.bonus; p.story = r.story; p.seq = r.seq
        p.q = r.vq ?? 0; p.buzz = r.vb ?? 0
        if own { p.own = true; p.mine = mine }
        d.proj = p; c.dir = d
    }

    // MARK: Casting
    /// What a name costs: a newcomer is cheap, and the price climbs steeply with fame.
    func dirPrice(_ fame: Int, _ t: Int, _ role: String) -> Int {
        let base = t == 0 ? Double(Pr.px(80 + fame * 25)) : Double(Pr.px(15000)) * exp(Double(fame) * 0.075)
        let k = (role == "Lead" ? 1 : role == "Co-lead" ? 0.6 : 0.35) * (1 - Double(c.karma - 50) / 500)
        return max(Pr.px(t == 0 ? 50 : 3000), jsRound(base * k))
    }
    @discardableResult func dirMakePool(_ slot: Int) -> [DirActor] {
        guard let p = c.dir?.proj, slot >= 0, slot < p.cast.count else { return [] }
        let role = p.cast[slot].role, t = p.tier, r = [[0, 14], [4, 48], [18, 82], [42, 99]][t], quirks = T("DIR")["quirk"].array
        var L: [DirActor] = [], taken = Set(p.cast.compactMap { $0.a?.n })
        while L.count < 5 {
            let g = ch(0.5) ? "male" : "female", f = L.count == 4 ? ri(0, 8) : ri(r[0], r[1]), skill = clamp(jsRound(30 + Double(f) * 0.35) + ri(-14, 26)), n = fname(g) + " " + lname()
            if taken.contains(n) { continue }
            taken.insert(n)
            L.append(DirActor(n: n, g: g, age: ri(19, 66), skill: skill, fame: f, quirk: pick(quirks)?[0].string ?? "pro", ask: dirPrice(f, t, role)))
        }
        // People you already know would like to work with you again.
        let known = c.people.filter { q in q.alive && q.actorContact == true && q.occ == "Actor" && q.close >= 40 && q.age >= 18 && (q.kept == true || q.actorRelation != nil || q.rel != "cast") && !taken.contains(q.first + " " + q.last) }
            .sorted { $0.close > $1.close }.dropFirst(slot).prefix(2)
        for q in known {
            let f = q.actorFame ?? 10, sk = q.actSkill ?? clamp(30 + jsRound(Double(q.actorFame ?? 20) * 0.4) + ri(0, 25))
            if q.actSkill == nil { mutate(q.id) { $0.actSkill = sk } }
            L.append(DirActor(n: q.first + " " + q.last, g: q.g, age: q.age, skill: sk, fame: f, quirk: q.close >= 70 ? "kind" : "steady", ask: jsRound(Double(dirPrice(f, t, role)) * (1 - Double(max(0, q.close - 40)) / 150)), pid: q.id))
        }
        c.dir?.proj?.pool[slot] = L
        return L
    }
    @discardableResult public func dirPool(_ slot: Int) -> [DirActor] { c.dir?.proj?.pool[slot] ?? dirMakePool(slot) }
    /// Chance they say yes. Big names want a director with a name, a good script and a fair price. k: 0 less, 1 their price, 2 more.
    func dirYes(_ x: DirActor, _ k: Int) -> Int {
        guard let d = c.dir, let p = d.proj else { return 0 }
        var v = 78 + min(20, Double(d.rep - x.fame) * 0.7) + Double(p.script - 55) * 0.3
        v += Double(c.st.charm - 50) * 0.25 + Double(c.karma - 50) * 0.15 - Double(d.cold * 3)
        if let q = x.pid.flatMap({ person($0) }) { v += Double(q.close - 50) * 0.4 }
        return max(3, min(97, jsRound(v + [-30, 0, 16][k])))
    }
    private func dirOfferPay(_ x: DirActor, _ k: Int) -> Int { jsRound(Double(x.ask) * [0.8, 1, 1.25][k]) }
    func dirSelfPay(_ p: DirProject) -> Int { p.tier == 0 || p.own == true ? 0 : min(jsRound(Double(p.budget) * 0.08), dirPrice(fame, p.tier, "Lead")) }
    public func dirSelfStop(_ p: DirProject) -> String {
        guard let a = c.actor, a.skill >= 25 || speakingCredits(a) > 0 else { return "Needs acting skill 25 or a speaking credit" }
        if childActorActive { return "Your parents still manage your acting" }
        if universeExclusive(a, p.tv) { return "Your franchise contract is exclusive" }
        if p.tv ? a.film?.exclusive == true : a.show?.exclusive == true { return "Your acting contract is exclusive" }
        if p.tv ? (a.show != nil || yrCount("screenRoleTV") > 0) : (a.film != nil || yrCount("screenRole") > 0) { return "You already have a role this year" }
        return ""
    }
    /// Puts an actor in a part. They join your life like any castmate, so everything you can do with castmates works.
    func dirSign(_ slot: Int, _ x: DirActor, _ pay: Int) {
        guard var p = c.dir?.proj, slot >= 0, slot < p.cast.count else { return }
        let Q = dirQuirk(x.quirk)
        var q: Person
        if let o = x.pid.flatMap({ person($0) }) { q = o } else {
            q = mkPerson("cast", x.g, x.age, nil, ri(35, 55))
            var w = x.n.components(separatedBy: " "); q.first = w.removeFirst(); q.last = w.joined(separator: " ")
            q.occ = "Actor"; q.actorContact = true; q.actorFame = x.fame; q.actSkill = x.skill; c.people.append(q)
        }
        p.cast[slot].a = DirHire(n: x.n, id: q.id, skill: x.skill, fame: x.fame, quirk: x.quirk, pay: pay, perf: clamp(jsRound(Double(x.skill) * 0.72) + ri(4, 14) + Q[3].int + (q.close - 50) / 6))
        p.mor = clamp(p.mor + Q[2].int); p.pool[slot] = nil
        dirSet(p)
    }
    /// Saves the project. Hiring after the budget is set can break it, so an impossible budget is cleared.
    func dirSet(_ p0: DirProject) {
        var p = p0
        if p.stage == "prep", p.alloc != nil, dirSpent(p) > dirLeft(p) { p.alloc = nil }
        c.dir?.proj = p
    }
    public func dirReady(_ p: DirProject) -> String { p.cast.contains { $0.a == nil } ? "Fill every part first" : p.alloc == nil ? "Set the budget first" : "" }

    // MARK: On set
    private static let dirFxName = ["q": "quality", "mor": "crew morale", "rep": "reputation", "rel": "studio relationship"]
    func dirSigned(_ n: Int) -> String { (n < 0 ? "−" : "+") + String(abs(n)) }
    private func dirFx(_ o: JSON) -> String {
        o.pairs.filter { $0.1.int != 0 }.map { k, v in
            k == "cost" ? (v.int < 0 ? "budget +\(-v.int)%" : "costs \(v.int)% of budget") : (Game.dirFxName[k] ?? k) + " " + dirSigned(v.int)
        }.joined(separator: ", ")
    }
    func dirOdds(_ x: JSON) -> Int {
        if x[2].int >= 100 { return 100 }
        return max(5, min(95, x[2].int + (x[1].stringOpt.map { (($0 == "looks" ? c.looks : castStat($0)) - 50) / 3 } ?? 0)))
    }
    private func dirFill(_ s: String, _ p: DirProject) -> String {
        s.replacingOccurrences(of: "{t}", with: p.title).replacingOccurrences(of: "{s}", with: p.studio).replacingOccurrences(of: "{l}", with: p.cast.first?.a.map { $0.me == true ? "your co-star" : $0.n } ?? "Your lead")
    }
    func dirSetEvent() {
        guard var d = c.dir, let p = d.proj else { return }
        let all = T("DIR")["ev"].array
        func fits(_ e: JSON) -> Bool { let g = e["g"].strings; return !d.seen.contains(e["id"].string) && (g.contains("tv") ? p.tv : g.contains("own") ? p.own == true : g.contains("big") ? p.major != nil : g.contains("any") || g.contains(p.genre)) }
        var L = all.filter(fits)
        if L.isEmpty { d.seen = []; L = all.filter(fits) }
        let own = L.filter { !$0["g"].strings.contains("any") }
        guard let e = pick(!own.isEmpty && ch(0.65) ? own : L) else { return }
        d.seen.append(e["id"].string); if d.seen.count > 9 { d.seen.removeFirst() }
        c.dir = d
        var q = Pending(kind: "dirp", id: "set", title: e["t"].string, cat: "On set", text: dirFill(e["x"].string, p), choices: opts(e["c"].array.map { $0[0].string }))
        q.tone = "friend"; q.ctx = ["ev": e["id"].string]
        q.rows = e["c"].array.map { x in
            let n = dirOdds(x)
            return [x[0].string, n >= 100 ? Fmt.cap(dirFx(x[3])) : "\(n)%: \(dirFx(x[3])); if not, \(dirFx(x[5]))"]
        }
        queueP(q)
    }
    func dirResolve(_ p: Pending, _ i: Int) {
        switch p.id ?? "" {
        case "sell": dirSellResolve(i); return
        case "call": dirCallResolve(p.ctx?["k"] ?? "", i); return
        case "worst", "speech": dirWorstResolve(p, i); return
        default: break
        }
        guard var s = c.dir?.proj, s.stage == "shoot", let e = T("DIR")["ev"].array.first(where: { $0["id"].string == p.ctx?["ev"] }), i >= 0, i < e["c"].array.count else { return }
        let o = e["c"][i], n = dirOdds(o), ok = ch(Double(n) / 100), fx = ok ? o[3] : o[5]
        var rows: [[String]] = []
        for (k, v) in fx.pairs where v.int != 0 {
            let x = v.int
            var row = [Fmt.cap(Game.dirFxName[k] ?? k), dirSigned(x)]
            switch k {
            case "q": s.q += x
            case "buzz": s.buzz += x
            case "mor": s.mor = clamp(s.mor + x)
            case "rep": dirRep(Double(x))
            case "rel": dirBond(s.major, x)
            case "cost":
                let m = jsRound(Double(s.budget * x) / 100)
                if x < 0 { s.budget -= m } else { s.sunk += m }
                row = ["Budget", (x < 0 ? "+" : "−") + Fmt.money(abs(m))]
            default: add(k, x)
            }
            rows.append(row)
        }
        c.dir?.proj = s
        write(dirFill(ok ? o[4].string : o[6].string, s))
        plainVerdict(ok && n < 100 ? "It worked" : ok ? "Back to work" : "Trouble on set", ok, "On set", rows)
        verdictMeters = [ModalMeter(label: "Crew morale", value: s.mor)]
    }
    /// How far past the budget you are, in percent. The studio remembers.
    func dirOverPct(_ p: DirProject) -> Int {
        let used = p.sunk + p.cast.reduce(0) { $0 + ($1.a?.pay ?? 0) } + dirSpent(p)
        return max(0, jsRound(Double(used - p.budget) / Double(p.budget) * 100))
    }

    // MARK: Release
    func dirFlopChance(_ q: Int, _ cold: Int) -> Double { max(0.03, (0.2 + (q < 45 ? 0.15 : q >= 75 ? -0.08 : q >= 62 ? -0.04 : 0)) * pow(0.6, Double(cold))) }
    /// A good writer lifts any script on set, and one they wrote themselves most of all.
    func dirPen(_ p: DirProject) -> Int { p.story != nil ? jsRound(Double(writeTalent - 40) / 10) : jsRound(Double(writeTalent) / 45) }
    func dirResult(_ d: Directing, _ p: DirProject) -> DirOutcome {
        var v = 0.25 * Double(p.script) + 0.24 * Double(dirCastScore(p)) + 0.23 * Double(dirYou(d, p.genre)) + 0.34 * Double(dirFit(p))
        v += Double(dirPen(p) + p.q) + Double(p.mor - 50) / 8 + (p.tier > 0 ? 0 : min(8, Double(p.budget) / Double(Pr.px(3000))))
        let q = clamp(jsRound(v) - 9 + ri(-10, 10)), flopped = p.tier > 0 && ch(dirFlopChance(q, d.cold)), lucky = !flopped && ch(0.07)
        var u = 0.4 * Double(q) + 0.2 * Double(dirMarket(p)) + 0.18 * Double(dirStar(p))
        u += 0.12 * Double(d.heat?[p.genre] ?? 50) + 0.1 * Double(d.rep) + Double(p.buzz) + Double(p.brand ?? 0) / 10
        // The part this genre's fans came for.
        let want = dirWant(p.genre), best = want.firstIndex(of: want.max() ?? 0) ?? 0
        if p.tier > 0 { u += Double(dirRate(p, best) - 58) / 6 }
        var pop = jsRound(u) - 4 + ri(-14, 14)
        if flopped { pop = min(pop - ri(20, 35), ri(14, 32)) } else if lucky { pop += ri(10, 20) }
        pop = clamp(pop)
        let mult: Double = p.tv || flopped ? 1 : p.tier == 1 && pop >= 68 && ch(0.14) ? Double(ri(30, 110)) / 10 : pop >= 80 && ch(0.08) ? Double(ri(20, 30)) / 10 : 1
        let box = p.tv || p.tier == 0 ? 0 : jsRound(Double(p.budget) * max(5, 3.4 * Double(pop) - 15 + Double(ri(-40, 40))) / 100 * mult)
        let why = flopped ? pickS(["It opened against a bigger title and nobody noticed.", "The trailers gave away the ending.", "Critics called it two films stitched together.", "Word got around that it was long. It was very long.", "Audiences liked the poster more."])
            : mult > 1 ? "It became a phenomenon, and people went back to see it three and four times." : lucky ? "Word of mouth turned it into a surprise hit." : ""
        return DirOutcome(q: q, pop: pop, box: box, why: why)
    }
    /// Critics always mention the best and the worst thing on screen.
    func dirVerdict(_ p: DirProject, _ rates: [Int]) -> String {
        let W = dirWant(p.genre), L = (0..<4).filter { W[$0] >= 14 }, t = T("DIR")
        let good = L.filter { rates[$0] >= 72 }.max { rates[$0] * W[$0] < rates[$1] * W[$1] }, bad = L.filter { rates[$0] < 42 }.max { (100 - rates[$0]) * W[$0] < (100 - rates[$1]) * W[$1] }
        return [good.map { pickS(t["praise"][$0].strings) }, bad.map { pickS(t["pan"][$0].strings) }].compactMap { $0 }.joined(separator: " ")
    }
    func dirFame(_ g: Int) { if let r = c.dir?.renown { var a = ActorCareer(); a.renown = r; c.dir?.renown = min(100, r + renownGain(a, g)) } }
    /// `route` is only for a film you paid for: 0 sell it, 1 share it with a distributor, 2 release it yourself.
    func dirRelease(_ route: Int = 0) {
        guard let d0 = c.dir, var p = d0.proj else { return }
        let own = p.own == true && p.tier > 0, r = p.res ?? dirResult(d0, p), q = r.q, pop = r.pop, over = dirOverPct(p), you = p.cast.compactMap { $0.a }.first { $0.me == true }, rates = (0..<5).map { dirRate(p, $0) }
        let spent = own ? p.spent ?? max(1, p.budget - dirReserve(p)) : p.budget, sale = own && route == 0, mine = p.mine ?? 1
        // A film you paid for earns on what was really spent, so money you never used can't sell tickets.
        let box = own ? (sale ? 0 : jsRound(Double(r.box) * Double(spent) / Double(p.budget) * (route == 2 ? p.reach ?? 1 : 1))) : r.box
        let whole = own ? (sale ? p.sale ?? 0 : jsRound(Double(box) * (route == 2 ? 0.5 : 0.35))) : 0, got = jsRound(Double(whole) * (mine < 1 ? 0.4 : 1)), put = own ? jsRound(Double(spent) * mine) : 0, net = got - put
        let share = jsRound(Double(box * p.share) / 100), take: Int? = own ? whole - spent : p.tv || p.tier == 0 ? nil : jsRound(Double(box) * 0.5) - p.budget, profit = take ?? 0
        let flop = p.tier > 0 && (p.tv ? pop < 35 : own ? Double(profit) < -0.4 * Double(spent) : Double(box) < Double(p.budget) * 0.9), hit = p.tier > 0 && !flop && (p.tv ? pop >= 70 : profit > 0 && (!own || pop >= 50))
        let bonus = hit ? p.bonus ?? 0 : 0, pay = own ? max(0, net) : p.fee + share + bonus
        // Only profit is income: getting your own money back isn't taxed.
        if own { c.money = max(min(0, c.money), c.money + got + jsRound(Double(p.budget - spent) * mine)) } else { c.money += pay }
        c.dirPay = (c.dirPay ?? 0) + pay
        var craft = d0.skill; learnTo(&craft, max(1, (p.tier > 0 ? 6 : 4) * (1 - Double(d0.skill) / 125))); c.dir?.skill = craft
        // Reputation follows the reviews and whether the backers got their money back.
        let ratio = Double(profit) / Double(spent)
        let back: Double = p.tier == 0 ? 0 : p.tv ? Double(pop - 50) / 9 : profit > 0 ? min(7, 2 + ratio * 3) : max(-7, -2 + ratio * 6)
        dirRep(Double(q - (p.tier > 0 ? 52 : 38)) / 6 + back - (own ? 0 : Double(min(10, over))), [22, 68, 90, 100][p.tier])
        if p.tier > 0 { c.dir?.cold = flop ? d0.cold + 1 : 0 }
        dirBond(p.major, (hit ? 14 : flop ? -14 : 3) - min(8, over))
        if p.tier > 0 && !flop { dirFame(jsRound((Double(p.tier * 3) + Double(pop) / 15 + (hit ? 4 : 0)) * 2)) }
        var prize = "", won = 0
        if p.tier == 0 && ch(Double(q - 38) * 0.014) {
            won = Pr.px(ri(2, 14) * 500); c.money += won; c.dirPay = (c.dirPay ?? 0) + won
            prize = pickS(["Brass Heron Festival", "Lowlight Shorts Week", "Tin Roof Film Festival"]); dirRep(3, 24)
        }
        let renewed = p.tv && !c.retired && ch(min(0.95, (Double(pop) * 0.7 + Double(q) * 0.3 + 6) / 100) * pow(0.95, Double(max(0, p.season - 5)))), said = p.tier > 0 ? dirVerdict(p, rates) : ""
        var k = DirCredit(title: p.title, genre: p.genre, tv: p.tv, season: p.season, tier: p.tier, age: c.age, q: q, pop: pop, box: box, budget: spent, take: take, fee: p.fee, share: p.share, pay: pay + won, flop: flop, hit: hit,
            cast: p.cast.compactMap { m in m.a.map { DirCast(role: m.role, n: $0.n, perf: clamp($0.perf), id: $0.id) } }, prize: prize)
        k.line = p.line; k.bonus = bonus; k.over = own ? 0 : over; k.studio = p.studio; k.rates = rates; k.tone = p.tone; k.theme = p.theme; k.rated = p.rated; k.script = p.script; k.story = p.story != nil; k.seq = p.seq
        if p.tv { k.renewed = renewed }
        if own { k.own = true; k.put = put; k.got = got; k.net = net; if sale { k.sold = p.buyer } }
        c.dir?.credits.insert(k, at: 0); add("mood", hit ? 6 : flop ? -8 : !prize.isEmpty ? 5 : 1)
        let canon = dirCanon(p.title)
        if let m = p.major, dirMajor(m)[4].array.contains(where: { $0[0].string == canon }) { var fr = c.dir?.fr ?? [:]; fr[canon] = (dirNum(p.title) ?? 2) + 1; c.dir?.fr = fr }
        var free = ""
        if var deal = c.dir?.deal, deal.studio == p.major {
            deal.left -= 1; c.dir?.deal = deal.left > 0 ? deal : nil
            if deal.left <= 0 { free = " That was your last film for \(deal.studio). You're free to work with anyone." }
        }
        for id in p.cast.compactMap({ $0.a?.id }) where person(id)?.alive == true {
            closer(id, hit ? 6 : flop ? -3 : 2); let up = hit ? ri(3, 8) : 0; mutate(id) { $0.actorFame = clamp(($0.actorFame ?? 0) + up) }
        }
        if hit, let a = c.actor, speakingCredits(a) > 0 { repAdd(2) }
        if let you { dirActed(p, k, renewed, you) }
        let why = r.why.isEmpty ? "" : " " + r.why, log: String
        if p.tv { log = "\(p.title) season \(p.season) aired. Audience \(pop)/100, critics \(q)/100. You were paid \(Fmt.money(pay))." + (renewed ? " It's coming back for season \(p.season + 1)." : " It won't be back.") + why }
        else if own { log = "\(p.title), which you paid for yourself, " + (sale ? "was sold to \(p.buyer ?? "a studio") for \(Fmt.money(whole))" : "sold \(Fmt.money(box)) in tickets") + ". You put in \(Fmt.money(put)) and got back \(Fmt.money(got))." + (sale ? "" : why) }
        else if p.tier > 0 { log = "\(p.title), directed by you, sold \(Fmt.money(box)) in tickets. The studio \(profit > 0 ? "made" : "lost") \(Fmt.money(abs(profit))), and you were paid \(Fmt.money(pay))." + why }
        else { log = "Your short film \(p.title) was shown " + (prize.isEmpty ? "to a small room. Some of them stayed for the end." : "at the \(prize) and won \(Fmt.money(won)).") }
        var rows: [[String]] = [["Genre", p.genre + (p.tone.map { " · " + dirTone($0) } ?? "")]]
        if let t = p.theme { rows.append(["Theme", t]) }
        rows.append(["Starring", k.cast.prefix(2).map { $0.n }.joined(separator: ", ")])
        if p.tier > 0 && !p.tv {
            rows += [["Budget", Fmt.money(k.budget)], sale ? ["Sold for", Fmt.money(whole)] : ["Ticket sales", Fmt.money(box)]]
            if !own { rows.append([profit > 0 ? "Studio's profit" : "Studio's loss", Fmt.money(abs(profit))]) }
        }
        if p.tv { rows.append(["Next season", renewed ? "Renewed" : "Canceled"]) }
        if (k.over ?? 0) > 0 { rows.append(["Over budget", "\(over)%"]) }
        if own { rows += [["You put in", Fmt.money(put)], ["You got back", Fmt.money(got)]] }
        else if pay + won > 0 { rows.append(["Your pay", Fmt.money(pay + won) + (bonus > 0 ? " with the hit bonus" : share > 0 ? " (\(Fmt.money(share)) from tickets)" : "")]) }
        rows.append(["Reputation", dirSigned((c.dir?.rep ?? 0) - d0.rep)])
        let body = (p.tv ? "\(p.title), season \(p.season)." : p.title + ".") + why + (said.isEmpty ? "" : " " + said) + (prize.isEmpty ? "" : " It won a prize at the \(prize).") + free
        let card = Modal(kicker: p.tv ? "Television" : "Cinema", title: !prize.isEmpty ? "Festival winner" : flop ? "A flop" : hit ? "A hit" : p.tier > 0 ? "Your film is out" : "Your short is out",
            body: body, tone: flop ? "no" : "yes", rows: rows, meters: [ModalMeter(label: "Critics", value: q), ModalMeter(label: "Audience", value: pop)], icon: "film")
        // During the year it joins the news cards. Otherwise (you just chose how to sell it) the card comes straight up.
        if news != nil {
            tell("act", log, h: card.title, p: 68, tone: card.tone, b: body, rows: rows, meters: card.meters, film: p.title, k: card.kicker, sum: (hit ? "A hit" : flop ? "A flop" : "Released") + " · you earned " + Fmt.money(pay + won), brief: [["Your pay as director", Fmt.money(pay + won)]])
        } else { write(log); notices.append(card) }
        dirNominate(p, k)
        guard renewed, let d = c.dir else { c.dir?.proj = nil; return }
        p.season += 1; p.stage = "prep"; p.made = c.age; p.q = 0; p.buzz = jsRound(Double(pop - 50) / 8); p.mor = clamp(jsRound(Double(p.mor + 60) / 2)); p.alloc = nil; p.sunk = 0
        p.script = max(25, min(97, p.script + ri(-10, 8))); p.budget = jsRound(Double(p.budget) * (pop >= 75 ? 1.12 : 1))
        p.fee = jsRound(min(Double(p.fee) * 1.06, max(Double(p.fee), Double(dirFee(d, p.tier, true, p.budget, p.eps)) * 1.5)))
        p.pool = [:]; p.wrote = nil; p.pressed = nil
        for i in p.cast.indices {
            guard var a = p.cast[i].a, a.me != true else { p.cast[i].a = nil; continue }
            a.pay = jsRound(Double(a.pay) * 1.08); a.perf = clamp(jsRound(Double(a.skill) * 0.72) + ri(6, 16)); p.cast[i].a = a
        }
        c.dir?.proj = p
    }
    /// Starring in your own film counts as a real acting credit.
    private func dirActed(_ p: DirProject, _ k: DirCredit, _ renewed: Bool, _ m: DirHire) {
        guard var a = c.actor else { return }
        let aud = p.tv ? clamp((2 * k.pop + k.q + k.q) / 4) : clamp((3 * k.pop + k.q) / 4)
        var cr = ActorCareer.Credit(title: p.title, role: p.tv ? "Regular" : "Lead", age: c.age, net: m.pay)
        cr.perf = m.perf; cr.critical = k.q; cr.pop = k.pop; cr.genre = p.genre; cr.rate = p.tv ? jsRound(Double(m.pay) / Double(max(1, p.eps))) : m.pay; cr.cut = 0; cr.fee = 0; cr.part = "Your own lead"; cr.studio = p.studio
        if p.tv { cr.season = p.season; cr.episodes = p.eps; cr.retention = k.pop; cr.impact = k.q; cr.renewed = renewed } else { cr.box = k.box; cr.budget = p.budget; cr.share = 0; cr.sharePay = 0 }
        cr.audience = aud; if p.tv { cr.viewers = 25000 + 2200 * aud * aud }; if k.flop { cr.flop = true }
        c.money += m.pay; learnTo(&a.skill, 3); a.credits.insert(cr, at: 0)
        if p.tier > 0 {
            if k.flop { a.renown = max(0, a.renown - 1) } else { actorRecognition(&a, role: cr.role, impact: k.pop, net: max(1, m.pay)) }
            if m.perf >= 75, k.q >= 75, k.pop >= 65, ch(awardNominationChance("mine", m.perf, k.q, aud, actRep(a), fame)) {
                awardAdd(&a, [.init(cat: actCat(true, c.g, p.tv), kind: "mine", who: "", odds: awardBaseOdds("mine", m.perf, k.q, aud, actRep(a), fame), title: p.title, tv: p.tv, id: "", season: p.season, cast: "")])
            }
        }
        c.actor = a
    }

    // MARK: Awards
    /// Strong reviews and a strong audience both count. Shorts have festivals instead.
    func dirMerit(_ k: DirCredit) -> Int { jsRound(Double(k.q) * 0.65 + Double(k.pop) * 0.35) }
    func dirNomOdds(_ h: Int) -> Double { max(0, min(55, Double(h - 69) * 2.5)) }
    func dirWinOdds(_ h: Int, _ prior: Int) -> Double { max(4, min(42, 9 + Double(h - 72) * 1.3)) * max(0.2, pow(0.8, Double(max(0, prior - 1)))) }
    /// Everything a release is in the running for this year. It all waits for the one awards season, shared with acting.
    func dirNominate(_ p: DirProject, _ k: DirCredit) {
        guard p.tier > 0 else { return }
        let h = dirMerit(k); var L = c.dir?.noms ?? []
        func put(_ cat: String, _ kind: String, _ score: Int, _ who: String = "", _ id: String = "") {
            for b in awardBodies(p.tv, cat, kind, score, k) { var n = ActorCareer.Nom(cat: cat, kind: kind, who: who, odds: b.odds, title: k.title, tv: p.tv, id: id, season: p.season, cast: ""); n.nm = b.nm; n.minor = b.minor ? true : nil; n.side = "dir"; L.append(n) }
        }
        put(p.tv ? "Best Direction" : "Best Director", "mine", h)
        put(p.tv ? seriesCat(k.genre, p.season == 1 && k.renewed != true) : "Best Picture", "show", h)
        if k.story == true { put(p.tv ? "Best Writing" : "Best Screenplay", "write", jsRound(Double(h) * 0.5 + Double(k.script ?? 50) * 0.5)) }
        let want = dirWant(k.genre), rates = k.rates ?? []
        if let j = (0..<min(4, rates.count)).filter({ want[$0] >= 14 }).max(by: { rates[$0] < rates[$1] }), rates[j] >= 70 {
            put(["Best Visual Effects", "Best Production Design", "Best Cinematography", "Best Score"][j], "tech", min(h + 6, jsRound(Double(rates[j]) * 0.6 + Double(h) * 0.4)))
        }
        var n = 0
        for m in p.cast { if let a = m.a, let id = a.id, clamp(a.perf) >= 74, k.q >= 66, n < 2 { n += 1; put(actCat(m.role != "Supporting", person(id)?.g ?? "", p.tv), "co", jsRound(Double(clamp(a.perf)) * 0.6 + Double(h) * 0.4) - 6, a.n, id) } }
        // The other kind of prize.
        if k.flop && k.q < 50 && ch(0.55) { c.dir?.worst = k.title }
        c.dir?.noms = L.isEmpty ? nil : L
    }
    func dirWorstResolve(_ p: Pending, _ i: Int) {
        guard c.dir != nil else { return }
        let t = p.ctx?["t"] ?? ""
        if p.id == "worst" {
            let win = ch(0.55)
            c.dir?.awards.append(DirAward(title: t, cat: "Worst Director", age: c.age, won: false, kind: "worst", nm: "Burnt Popcorns", minor: true, worst: win))
            if i == 1 {
                if win { add("mood", -3) }
                write(win ? "You were named Worst Director for \(t). A courier brought the trophy. It's a small, black, sticky bag." : "Someone else was named Worst Director. You slept fine.")
                plainVerdict(win ? "You won, sadly" : "You lost, happily", !win, "Burnt Popcorns", []); return
            }
            if !win { add("mood", 3); dirRep(1); write("You sat through the Burnt Popcorns and lost Worst Director to someone worse. The room cheered for you anyway."); plainVerdict("You lost, happily", true, "Burnt Popcorns", []); return }
            var q = Pending(kind: "dirp", id: "speech", title: "Worst Director is...", cat: "Burnt Popcorns", text: "It's you. They hand you a trophy that is still warm, and point at the microphone.", choices: opts(["Give a serious speech", "Thank the popcorn", "Read out your worst review"]))
            q.tone = "no"; q.ctx = ["t": t]; queueP(q); return
        }
        let L: [(Double, String, String)] = [
            (0.35 + Double(c.st.charm - 50) / 200, "You talked about how hard it is to make anything at all. The laughing stopped, and then they stood up.", "You talked for nine minutes. They played the fire alarm."),
            (0.6 + Double(c.st.charm - 50) / 200, "You thanked every kernel by name. It was the most watched clip of the week.", "Nobody laughed. Somewhere, a kernel popped."),
            (0.5 + Double(c.st.smarts - 50) / 200, "You read it in the critic's voice. The critic laughed the hardest.", "You got to the second line and it hurt more than you expected.")]
        let x = L[max(0, min(2, i))], ok = ch(x.0)
        dirRep(ok ? (i == 0 ? 4 : 3) : -2); if ok, let r = c.dir?.renown { c.dir?.renown = min(100, r + 2) }
        add("mood", ok ? 5 : -5); write(ok ? x.1 : x.2)
        plainVerdict(ok ? "A good sport" : "Tough crowd", ok, "Burnt Popcorns", [["Reputation", ok ? (i == 0 ? "+4" : "+3") : "−2"]])
    }
    /// Ceremony results for the films you directed. `awardResolve` runs the night itself.
    func dirAwardWon(_ n: ActorCareer.Nom, _ win: Bool) {
        let minor = n.minor == true
        if n.kind != "co" { c.dir?.awards.append(DirAward(title: n.title, cat: n.cat, age: c.age, won: win, kind: n.kind, nm: n.nm ?? "", minor: minor ? true : nil)) }
        if n.kind == "mine" && !minor && win { c.dir?.rival?.l += 1 }
        if let j = c.dir?.credits.firstIndex(where: { $0.title == n.title }), var cr = c.dir?.credits[j] { cr.noms = (cr.noms ?? 0) + 1; cr.wins = (cr.wins ?? 0) + (win ? 1 : 0); c.dir?.credits[j] = cr }
        if !win { return }
        dirRep(minor ? 1 : n.kind == "mine" ? 6 : ["show", "write"].contains(n.kind) ? 4 : 1)
        if n.kind != "co" { dirFame(minor ? 4 : n.kind == "mine" ? 24 : n.kind == "tech" ? 5 : 14) } else if person(n.id) != nil { closer(n.id, minor ? 2 : 6) }
    }

    // MARK: The year
    func dirDropProj(_ why: String, _ rep: Int) {
        guard let p = c.dir?.proj else { return }
        if p.stage == "cut" { dirRelease(); return }
        let n = dirRefund(p)
        tell("act", why + (n > 0 ? " You got \(Fmt.money(n)) of your money back." : ""), h: "You lost the project", p: 72, tone: "no", k: "Directing")
        if rep != 0 { dirRep(Double(rep)) }
        c.dir?.proj = nil
    }
    /// Runs before the acting year, so a role in your own film reaches the same awards season.
    func dirYear() {
        guard let d = c.dir else { return }
        func note(_ h: String, _ t: String, _ tone: String = "no", meters: [ModalMeter] = [], k: String = "Directing") { tell("act", t, h: h, p: 60, tone: tone, meters: meters, k: k) }
        if let p = d.proj {
            let yours = p.own == true || p.tier == 0
            if c.prison != nil { dirDropProj(!yours ? "The studio gave \(p.title) to another director while you were locked up." : "Your \(p.tier > 0 ? "" : "short ")film \(p.title) was never finished.", 0); return }
            if c.fugitive { dirDropProj(yours ? "\(p.title) was never finished. You can't run a set while you're on the run." : "\(p.title) went ahead without you. You can't run a set while you're on the run.", yours ? 0 : -8); return }
        }
        if let deal = d.deal, c.age - deal.age > 7 || c.retired { note("The deal is over", "Your three-film deal with \(deal.studio) ran out. You're free to work with anyone.", ""); c.dir?.deal = nil }
        for s in (d.sold ?? []).filter({ $0.due <= c.age }) {
            let pop = clamp(Double(s.q) * 0.6 + Double(s.app) * 0.25 + Double(ri(-15, 30)))
            note(s.title, "\(s.title), the script you sold, came out with another director. " + (pop >= 70 ? "It was a hit, and your name is on it." : pop < 40 ? "It flopped. They changed everything but the title." : "It did fine without you."), pop >= 70 ? "yes" : pop < 40 ? "no" : "", meters: [ModalMeter(label: "Audience", value: pop)], k: "Cinema")
            dirRep(pop >= 70 ? 2 : 0, 45); if pop >= 70 { add("mood", -1) }
        }
        c.dir?.sold?.removeAll { $0.due <= c.age }
        if c.prison != nil || c.retired { return }
        guard var p = d.proj else {
            dirCall()
            guard let last = d.credits.first?.age else { return }
            if c.age - last > 4, let r = c.dir?.rep, r > 40 { c.dir?.rep = r - 1 }
            if c.age - last > 2 && d.renown > 0 && ch(0.5) { c.dir?.renown -= 1 }
            return
        }
        if p.stage == "prep" {
            for i in p.cast.indices { if let a = p.cast[i].a, let id = a.id, person(id)?.alive != true { note("A part is open", "\(a.n) has died. You need to recast the \(p.cast[i].role.lowercased()) in \(p.title)."); p.cast[i].a = nil; p.alloc = nil } }
            c.dir?.proj = p
            if c.age - p.made >= 2 { let boss = p.tier > 0 && p.own != true; dirDropProj(boss ? "You took too long to start filming, so \(p.studio) gave \(p.title) to someone else." : "You never got around to filming \(p.title).", boss ? -5 : 0) }
            return
        }
        if p.stage == "cut" { dirRelease(); return }
        if c.age >= p.due { if p.own == true && p.tier > 0 { dirFinish() } else { dirRelease() } } else { dirSetEvent() }
    }
    func dirArrest(_ prison: Bool) {
        guard let d = c.dir, !d.credits.isEmpty || d.proj != nil else { return }
        c.dir?.crimeAge = c.age; dirRep(prison ? -20 : -6)
        if prison, let p = d.proj { dirDropProj(p.tier > 0 && p.own != true ? "The studio gave \(p.title) to another director." : "Your film was never finished.", 0) }
    }
    /// For the obituary and the career summary.
    public var dirFacts: [(String, String)] {
        guard let d = c.dir, !d.credits.isEmpty else { return [] }
        var best: [String] = []
        for k in d.credits.sorted(by: { dirMerit($0) > dirMerit($1) }).prefix(3) where !best.contains(k.title) { best.append(k.title) }
        let box = d.credits.reduce(0) { $0 + $1.box }
        return [("Directed", "\(d.credits.count) title\(d.credits.count > 1 ? "s" : "")"), ("Best work", best.joined(separator: "; ")), ("Awards", "\(d.awards.filter { $0.won }.count) win\(d.awards.filter { $0.won }.count == 1 ? "" : "s")")]
            + (box > 0 ? [("Ticket sales", Fmt.money(box))] : []) + [("Directing earnings", Fmt.money(d.credits.reduce(0) { $0 + $1.pay }))]
    }

    // MARK: Popups
    func dirAsk(_ title: String, _ desc: String, _ rows: [(String, String)], _ buttons: [(String, String)], cat: String = "Directing", meters: [(String, Int)] = [], warn: String = "", forms: [FormPick] = []) -> Result {
        var i = PurchaseInfo(sid: "dir", lid: "", icon: "film", title: title, cat: cat, desc: desc, rows: rows, buttons: buttons)
        i.pact = "dir"; i.meters = meters; i.warn = warn; i.forms = forms
        return Result(m: "", ok: false, ask: i)
    }
    func dirDone(_ title: String, _ msg: String, _ tone: String = "yes", rows: [[String]] = [], meters: [(String, Int)] = []) -> Result {
        let m = rows.isEmpty && meters.isEmpty ? nil : Modal(kicker: "Directing", title: title, body: msg, tone: tone, rows: rows, meters: meters.map { ModalMeter(label: $0.0, value: $0.1) }, icon: "film")
        return R(msg, modal: m, title: title, tone: tone)
    }
    func dirNo(_ msg: String) -> Result { Result(m: msg, ok: false, modal: Modal(kicker: "Directing", title: "Not right now", body: msg, tone: "no", icon: "film")) }
    /// `v` carries what the popup's form held: one number, or the four budget percentages.
    public func dirAction(_ cmd: String, _ v: [Int] = []) -> Result { act(0) { self.dir(cmd, v) } }

    func dir(_ cmd: String, _ v: [Int]) -> Result {
        let w = cmd.components(separatedBy: "|"), op = w[0], arg = w.count > 1 ? w[1] : "", arg2 = w.count > 2 ? w[2] : ""
        if let stop = dirStop { return dirNo(stop) }
        let d = dirD(), back = ("Back", "cancel"), never = ("Never mind", "cancel")
        switch op {
        case "me":
            let won = d.awards.filter { $0.won }; var names: [String] = []
            for a in won where !names.contains(a.title) { names.append(a.title) }
            var rows = [("Released", "\(d.credits.count) (\(d.credits.filter { $0.tv }.count) for TV)"), ("Hits / flops", "\(d.credits.filter { $0.hit }.count) / \(d.credits.filter { $0.flop }.count)"),
                ("Directing earnings", Fmt.money(d.credits.reduce(0) { $0 + $1.pay })), ("Awards won", won.isEmpty ? "None yet" : "\(won.count) · " + names.prefix(2).joined(separator: ", "))]
            if let r = d.rival, r.w + r.l > 0 { rows.append(("Rival", "\(r.name) · you lead \(r.l) to \(r.w)")) }
            if let x = d.deal { rows.append(("Film deal", "\(x.studio) · \(x.left) left")) }
            if dirLaurel(d) { rows.append(("Recent winner", "Pay +20%")) }
            if d.cold >= 2 { rows.append(("Cold streak", "\(d.cold) flops in a row")) }
            return dirAsk(c.first + " " + c.last, dirRank(d) + (d.proj.map { ", working on " + $0.title } ?? "") + ".", rows, [back], cat: "You", meters: [("Reputation", d.rep), ("Film craft", d.skill)])
        case "learn":
            var b: [(String, String)] = []
            if yrCount("dirClass") < 2 && d.skill < 60 { b.append(("Take a workshop", "class")) }
            if yrCount("dirAssist") == 0 && !dirShooting && c.age >= 16 { b.append(("Assist on a set", "assist")) }
            return dirAsk("Learn the Craft", "Study it in a classroom, or carry coffee and watch how it's really done.",
                [("Workshop", Fmt.money(Pr.px(600)) + " · craft " + learnText(dirClassUp).lowercased()), ("Assist on a set", "Earn \(Fmt.money(Pr.px(9000))) · craft " + (d.skill >= 70 ? "+0" : learnText(6).lowercased())), ("Workshops left", "\(max(0, 2 - yrCount("dirClass"))) this year")], b + [back],
                meters: [("Film craft", d.skill)], warn: d.skill >= 60 ? "Workshops can't teach you any more. Only making films will." : "")
        case "class":
            let cost = Pr.px(600)
            if yrCount("dirClass") >= 2 || d.skill >= 60 { return dirNo("There's no workshop left for you this year.") }
            if c.money < cost { return dirNo("You need \(Fmt.money(cost)) for a workshop.") }
            c.money -= cost; yrBump("dirClass"); let up = dirLearn(dirClassUp, 60)
            return dirDone("Workshop", pickS(["You spent a week learning where to put the camera.", "You learned to edit, mostly by ruining things.", "You took apart a famous scene, shot by shot."]) + dirUp(up))
        case "assist":
            if yrCount("dirAssist") > 0 || dirShooting || c.age < 16 { return dirNo("You can't take a set job right now.") }
            yrBump("dirAssist"); let pay = Pr.px(9000), good = ch(0.5 + Double(c.st.charm - 50) / 200)
            c.money += pay; c.dirPay = (c.dirPay ?? 0) + pay; let up = dirLearn(6, 70); add("stress", 4); if good { dirRep(2, 20) }
            return dirDone("Assistant on set", pickS(["You fetched coffee for four months and watched everything.", "You held a light until your arm shook, and learned why it was there.", "You kept the call sheet, the peace and a list of every mistake."]) + " You earned \(Fmt.money(pay))." + (good ? " The director remembered your name." : "") + dirUp(up, 70))
        case "short":
            if let p = d.proj { return dirNo("Finish \(p.title) first.") }
            if c.money < Pr.px(2000) { return dirNo("Even a short film costs \(Fmt.money(Pr.px(2000))).") }
            var r = dirAsk("Make a Short Film", "It's your story and your money. A good one gets you noticed at festivals.", [("Costs from", Fmt.money(Pr.px(2000))), ("Can lift reputation to", "22")], [("Next", "shortCost"), never])
            r.ask?.formLabel = "What kind of story?"; r.ask?.options = dirGenres
            return r
        case "shortCost", "shortDo":
            if let p = d.proj { return dirNo("Finish \(p.title) first.") }
            let G = dirGenres, gi = op == "shortDo" ? Int(arg) ?? 0 : v.first ?? 0, g = gi >= 0 && gi < G.count ? G[gi] : "Drama", lo = Pr.px(2000), hi = max(lo, min(c.money, Pr.px(25000)))
            if c.money < lo { return dirNo("You need \(Fmt.money(lo)).") }
            if op == "shortCost" {
                var r = dirAsk("Pay for Your Film", "How much of your own money goes into this \(g.lowercased()) short? More money shows on screen.", [("Your money", Fmt.money(c.money))], [("Start the film", "shortDo|\(gi)"), never])
                r.ask?.formLabel = "Budget"; r.ask?.rangeMin = lo; r.ask?.rangeMax = hi; r.ask?.rangeVal = min(hi, Pr.px(6000))
                return r
            }
            let n = max(lo, min(hi, v.first ?? lo)), used = Set(d.credits.map { $0.title }), L = T("DIR")["film"][g].array, x = L.first { !used.contains($0[0].string) } ?? pick(L) ?? .null
            c.money -= n; dirOffers()
            dirStart(DirScript(id: "", title: x[0].string, line: x[1].string, genre: g, tv: false, tier: 0, eps: 0, budget: n, script: clamp(jsRound(25 + Double(c.st.smarts) * 0.35 + Double(d.skill) * 0.2) + ri(-8, 14)), est: 0, fee: 0, share: 0, studio: "You"))
            return dirDone("Your own film", "You wrote \(x[0].string). \(x[1].string) Now find a lead and split up the \(Fmt.money(n)).")
        case "view", "pitch", "pitchDo", "bid", "take": return dirScriptOp(op, arg, arg2, v)
        case "credit": return dirCreditCard(Int(arg) ?? -1)
        case "sequel": return dirSequel(Int(arg) ?? -1)
        case "new", "new2", "newDo": return dirWriteOp(op, arg, v)
        case "title", "shop", "shopAsk", "shopDo", "notes", "sell", "sellDo", "rework", "reworkDo", "toss", "tossDo", "fund", "fund2", "fundDo": return dirDraftOp(op, Int(arg) ?? -1, arg2, w.count > 3 ? w[3] : "", v)
        case "deal", "dealDo", "undeal", "undealDo", "lunch", "lunchDo": return dirStudioOp(op, Int(arg) ?? -1)
        case "gig", "gigDo": return dirGig(op, Int(arg) ?? -1)
        default: return dirProjectOp(op, arg, arg2, w.count > 3 ? w[3] : "", v)
        }
    }

    func dirProjectOp(_ op: String, _ arg: String, _ arg2: String, _ arg3: String, _ v: [Int]) -> Result {
        guard let d = c.dir, var p = d.proj else { return dirNo("You don't have a project right now.") }
        let prep = p.stage == "prep", never = ("Never mind", "cancel"), slot = Int(arg) ?? -1, m: DirPart? = slot >= 0 && slot < p.cast.count ? p.cast[slot] : nil
        switch op {
        case "project":
            var rows = [("Type", "\(dirKind(p.tv, p.tier)) · \(p.genre)" + (p.tv ? " · season \(p.season)" : ""))]
            if let t = p.tone { rows.append(("Style", dirTone(t) + (p.theme.map { " · " + $0 } ?? ""))) }
            rows += [("Budget", Fmt.money(p.budget)), ("Your fee", p.fee > 0 ? Fmt.money(p.fee) + (p.share > 0 ? " + \(p.share)% of tickets" : "") : (p.mine ?? 1) < 1 ? "40% of what it makes" : p.tier > 0 ? "Everything it makes" : "None, it's your own film")]
            if let b = p.bonus, b > 0 { rows.append(("If it's a hit", "+" + Fmt.money(b))) }
            rows.append(("Stage", prep ? "Getting ready" : "Filming, out " + (p.due - c.age > 1 ? "in \(p.due - c.age) years" : "next year")))
            return dirAsk(p.title, p.line, rows, [("Back", "cancel")], cat: p.own == true ? "Your film" : p.studio, meters: [("Script", p.script), ("Crew morale", p.mor), ("Demand for \(p.genre.lowercased())", d.heat?[p.genre] ?? 50)])
        case "write", "writeDo":
            if p.wrote == true || !prep { return dirNo(prep ? "The script is as good as you can make it." : "You're already filming it.") }
            let n = max(15, min(95, jsRound(44 + Double(c.st.smarts - 50) * 0.5 + Double(d.skill) * 0.15 + Double(writeTalent) * 0.3)))
            if op == "write" { return dirAsk("Work on the Script", "Lock the door and rewrite the weak scenes. You can do it once.", [("If it works", "\(n)% · script +8"), ("If not", "Script −3"), ("Stress", "+4")], [("Rewrite it", "writeDo"), never], meters: [("Script", p.script)]) }
            let ok = ch(Double(n) / 100); p.wrote = true; p.script = max(5, min(100, p.script + (ok ? 8 : -3))); dirSet(p); add("stress", 4)
            return dirDone(ok ? "A better script" : "Too many cooks", (ok ? "The second act finally works." : "You cut the best joke by mistake.") + " Script quality is now \(p.script)/100.", ok ? "yes" : "no")
        case "press", "pressDo":
            if p.pressed == c.age { return dirNo("You've talked to the press this year.") }
            let n = max(15, min(92, jsRound(50 + Double(c.st.charm - 50) * 0.45 + Double(c.looks - 50) * 0.3)))
            if op == "press" { return dirAsk("Talk to the Press", "Give an interview about \(p.title). Charm and looks help.", [("If it goes well", "\(n)% · buzz +6"), ("If not", "Buzz −3")], [("Do the interview", "pressDo"), never]) }
            let ok = ch(Double(n) / 100); p.pressed = c.age; p.buzz += ok ? 6 : -3; dirSet(p)
            return dirDone(ok ? "People are talking" : "A bad quote", ok ? pickS(["You told one good story and everyone printed it.", "The photo alone was worth it."]) : pickS(["You called your own film \"fine\". That was the headline.", "You talked for an hour. They printed one word."]), ok ? "yes" : "no")
        case "budget", "budgetDo":
            if !prep { return dirNo("You're already filming. The money is spent.") }
            let left = dirLeft(p), paid = p.budget - p.sunk - left, short = p.tier == 0
            if op == "budgetDo" {
                var t = 0; p.alloc = (0..<5).map { j in let x = min(max(0, min(100, j < v.count ? v[j] : 0)), 100 - t); t += x; return left * x / 100 }; dirSet(p)
                return dirDone("Budget approved", "The money for \(p.title) is split up, with \(Fmt.money(dirReserve(p))) kept back for surprises. Ratings are out of 100.",
                    meters: ["Effects", "Sets", "Camera", "Music", short ? "Entries" : "Marketing"].enumerated().map { ($0.element, dirRate(p, $0.offset)) })
            }
            let names = T("DIR")["part"].strings.enumerated().map { $0.offset == 4 && short ? "Festival entries" : $0.element }
            // Start from what you chose last time, or an even split that leaves a little spare.
            var cur = p.alloc.map { $0.map { left > 0 ? jsRound(Double($0) / Double(left) * 100) : 0 } } ?? []
            if cur.count != 5 { cur = [18, 18, 18, 18, 18] }
            var rows = [("Budget", Fmt.money(p.budget))]
            if paid > 0 { rows.append(("Cast pay", "−" + Fmt.money(paid))) }
            if p.sunk != 0 { rows.append(("Casting calls", "−" + Fmt.money(p.sunk))) }
            if left < p.budget { rows.append(("Left to split", Fmt.money(left))) }
            var r = dirAsk("Budget", "More money gives a part a better rating. The notes show what \(p.genre.lowercased()) fans care about." + (p.own == true ? " You get back what you don't use." : ""), rows,
                [("Approve the budget", "budgetDo"), never], warn: p.cast.contains { $0.a == nil } ? "You still have parts to cast. Their pay comes out of this." : "")
            r.ask?.formLabel = "Kept for surprises"; r.ask?.splitTotal = left; r.ask?.split = Array(zip(names, cur)); r.ask?.splitNotes = names.indices.map { dirCares(p, $0) }
            return r
        case "pick":
            let L = dirPool(slot), k = Int(arg2) ?? -1
            guard prep, let m, m.a == nil, k >= 0, k < L.count else { return dirNo("They're not available.") }
            let x = L[k], left = dirLeft(p), b = [1, 0, 2].filter { dirOfferPay(x, $0) <= left && !($0 == 2 && dirYes(x, 1) >= 90) }
            return dirAsk(x.n, (x.pid != nil ? "You two know each other. " : "") + "\(m.role) role in \(p.title).", [("Age", "\(x.age)"), ("Wants", Fmt.money(x.ask)), ("Known for", dirKnown(x.quirk)), ("Left in the budget", Fmt.money(left))],
                b.map { (["Offer 20% less", "Offer \(Fmt.money(dirOfferPay(x, 1)))", "Offer 25% more"][$0] + " · \(dirYes(x, $0))%", "offer|\(slot)|\(k)|\($0)") } + [never], cat: "Casting", meters: [("Reputation", x.fame), ("Acting", x.skill)], warn: b.isEmpty ? "You can't afford them." : "")
        case "offer":
            let L = dirPool(slot), i = Int(arg2) ?? -1, k = Int(arg3) ?? -1
            guard prep, let m, m.a == nil, i >= 0, i < L.count, k >= 0, k < 3 else { return dirNo("They're not available.") }
            let x = L[i], pay = dirOfferPay(x, k)
            if pay > dirLeft(p) { return dirNo("There isn't enough left in the budget.") }
            if !ch(Double(dirYes(x, k)) / 100) {
                c.dir?.proj?.pool[slot]?.remove(at: i)
                return dirDone("They said no", k == 0 ? "\(x.n)'s agent laughed and hung up." : x.fame > d.rep + 15 ? "\(x.n) doesn't work with directors they've never heard of." : "\(x.n) read the script and passed.", "no")
            }
            dirSign(slot, x, pay)
            return dirDone("\(x.n) is in", "You signed \(x.n) as your \(m.role.lowercased()) for \(Fmt.money(pay)).")
        case "more":
            guard prep, let m, m.a == nil else { return dirNo("That part is filled.") }
            let cost = jsRound(Double(p.budget) * 0.01)
            if cost > dirLeft(p) { return dirNo("There isn't enough left in the budget.") }
            if arg2 != "1" { return dirAsk("See New Actors", "Hold another round of auditions for the \(m.role.lowercased()) role.", [("Cost", Fmt.money(cost)), ("Left in the budget", Fmt.money(dirLeft(p)))], [("Hold auditions", "more|\(slot)|1"), never], cat: "Casting") }
            p.sunk += cost; dirSet(p); dirMakePool(slot)
            return dirDone("New faces", "You saw 40 people in two days. A few were worth it.")
        case "self":
            guard prep, let m, m.a == nil, m.role == "Lead" else { return dirNo("That part is filled.") }
            let s = dirSelfStop(p), pay = dirSelfPay(p), sk = c.actor?.skill ?? 0
            if !s.isEmpty { return dirNo(s + ".") }
            if pay > dirLeft(p) { return dirNo("There isn't enough left in the budget.") }
            if arg2 != "1" { return dirAsk("Play the Lead Yourself", "Direct it and star in it. It counts as an acting credit, and it's twice the work.", [("Your acting pay", Fmt.money(pay) + " from the budget"), ("Stress", "+12"), ("Performance", "Starts lower")], [("Take the part", "self|\(slot)|1"), never], cat: "Casting", meters: [("Acting skill", sk), ("Fame", fame)]) }
            yrBump(p.tv ? "screenRoleTV" : "screenRole"); add("stress", 12)
            p.cast[slot].a = DirHire(n: c.first + " " + c.last, me: true, skill: sk, fame: fame, quirk: "steady", pay: pay, perf: clamp(jsRound(Double(sk) * 0.8) - 4 + ri(0, 8))); p.pool[slot] = nil; dirSet(p)
            return dirDone("You're the star", "You cast yourself. Nobody was brave enough to argue.")
        case "coach", "coachDo":
            guard var a = m?.a else { return dirNo("Nobody has that part yet.") }
            let key = "dirCoach\(slot)", one = a.n.components(separatedBy: " ")[0], me = a.me == true
            if yrCount(key) > 0 { return dirNo("You've worked with \(me ? "yourself" : one) enough this year.") }
            let close = a.id.flatMap { person($0)?.close } ?? 50
            let n = max(15, min(94, jsRound(52 + Double(c.st.charm - 50) * 0.35 + Double(close - 50) * 0.3 + min(15, Double(c.actor?.skill ?? 0) / 6))))
            if op == "coach" { return dirAsk(me ? "Rehearse Alone" : "Coach \(one)", me ? "Run your own scenes in front of a mirror." : "Take them through the hard scenes one more time. Acting experience helps.", [("If it works", "\(n)% · performance +8"), ("If not", "Performance −2")], [("Start", "coachDo|\(slot)"), never], cat: "Cast", meters: [("Performance", a.perf)]) }
            yrBump(key); let ok = ch(Double(n) / 100); a.perf = clamp(a.perf + (ok ? 8 : -2)); p.cast[slot].a = a; dirSet(p); if let id = a.id { closer(id, ok ? 3 : -4) }
            return dirDone(ok ? "Something clicked" : "Too many notes", (ok ? (me ? "You found the character somewhere around midnight." : "\(a.n) finally understood the scene.") : me ? "You talked yourself out of a good idea." : "\(a.n) wrote down every note and did none of them.") + " Performance is now \(a.perf)/100.", ok ? "yes" : "no")
        case "fire", "fireDo":
            guard let a = m?.a, prep else { return dirNo(prep ? "Nobody has that part yet." : "It's too late to recast. You're already filming.") }
            let half = jsRound(Double(a.pay) / 2), me = a.me == true
            if op == "fire" { return dirAsk(me ? "Give Up the Part" : "Fire \(a.n.components(separatedBy: " ")[0])", me ? "You'll stay on as the director." : "They keep half their pay, and the crew will hear about it.", me ? [] : [("Costs", Fmt.money(half)), ("Crew morale", "−6"), ("Karma", "−4")], [(me ? "Step back" : "Fire them", "fireDo|\(slot)"), never], cat: "Cast") }
            if !me { p.sunk += half; p.mor = clamp(p.mor - 6); add("karma", -4); if let id = a.id { closer(id, -25) } }
            p.cast[slot].a = nil; p.alloc = nil; dirSet(p)
            return dirDone("Part open", (me ? "You gave up the lead." : "\(a.n) is off the project.") + " You need to recast the part and redo the budget.", "")
        case "film", "filmDo":
            let s = prep ? dirReady(p) : "You're already filming"
            if !s.isEmpty { return dirNo(s + ".") }
            let yrs = p.tier == 3 && !p.tv ? 2 : 1
            if op == "film" {
                return dirAsk("Start Filming", "Once the cameras roll, the cast and the budget are locked. How will you run the set?", [("Stay on schedule", "No surprises from you"), ("Chase the perfect shot", "Quality +6, morale −8, stress +8, costs 4%"), ("Shoot fast", "Quality −5, morale +6, saves 4%"),
                    ("Kept for surprises", Fmt.money(dirReserve(p))), ("In " + (p.tv ? "living rooms" : "theaters"), yrs > 1 ? "In two years" : "Next year")], [("Stay on schedule", "filmDo|0"), ("Chase the perfect shot", "filmDo|1"), ("Shoot fast", "filmDo|2"), never], cat: "Filming",
                    meters: [("Script", p.script), ("Cast", dirCastScore(p)), ("Look and sound", dirFit(p)), ("Crew morale", p.mor)])
            }
            let cut = jsRound(Double(p.budget) * 0.04)
            if arg == "1" { p.q += 6; p.mor = clamp(p.mor - 8); p.sunk += cut; add("stress", 8) } else if arg == "2" { p.q -= 5; p.mor = clamp(p.mor + 6); p.sunk -= cut }
            p.stage = "shoot"; p.due = c.age + yrs; p.pool = [:]; c.dir?.proj = p
            let busy = c.job.map { !$0.partTime } ?? false
            if busy { c.job!.perf = clamp(c.job!.perf - 10); add("stress", 5) }
            let r = dirDone("Action!", "You started filming \(p.title)." + (busy ? " Your day job is suffering for it." : ""))
            if p.tier > 0 && ch(0.75) { dirSetEvent() }
            return r
        case "quit", "quitDo":
            let boss = p.tier > 0 && p.own != true, loss = !boss ? 0 : prep ? 4 : 12
            if op == "quit" { return dirAsk(boss ? "Resign" : "Abandon Your Film", boss ? "Walk away from \(p.title). You won't be paid." : "Stop making \(p.title). The money you've spent is gone" + (p.own == true ? ", but you get back what's left." : "."), loss > 0 ? [("Reputation", "−\(loss)")] : [], [(boss ? "Resign" : "Abandon it", "quitDo"), never]) }
            dirRep(Double(-loss)); dirBond(p.major, -12)
            let n = dirRefund(p); c.dir?.proj = nil
            return dirDone(boss ? "You resigned" : "Abandoned", boss ? "\(p.studio) is looking for a new director for \(p.title)." : "You put \(p.title) in a drawer." + (n > 0 ? " You got \(Fmt.money(n)) back." : ""), "")
        default: return dirNo("That isn't available.")
        }
    }
}
