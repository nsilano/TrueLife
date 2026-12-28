import Foundation

public struct ActorCareer: Codable, Equatable {
    public struct Member: Codable, Equatable {
        public var name, role: String
        public var bond: Int
        public var id: String? = nil
    }
    public struct Show: Codable, Equatable {
        public var clash: Bool? = nil
        public var payOrPlay: Bool? = nil, exclusive: Bool? = nil
        public var commitment: String? = nil
        public var universe: Bool? = nil
        public var title, role, part, genre, studio: String
        public var year, season, rate, episodes, cut, pop, script, perf: Int
        public var cast: [Member]
        public var lin: Lin? = nil
        public var teamRehearsals: Int? = nil
        public var awardPrep: Int? = nil
        /// Franchise work: box office multiplier for the character's stage, and how a last one ends ("die" or "pass").
        public var arc: Double? = nil
        public var finale: String? = nil
    }
    public struct Film: Codable, Equatable {
        public var clash: Bool? = nil
        public var payOrPlay: Bool? = nil, exclusive: Bool? = nil
        public var commitment: String? = nil
        public var universe: Bool? = nil
        public var title, role, part, genre, studio: String
        public var year, rate, cut, score, script, perf, fame, budget, share: Int
        public var cast: [Member]? = nil
        public var pop: Int? = nil
        public var lin: Lin? = nil
        /// Voice productions (animation, games, audiobooks) are films with this flag.
        public var voice: Bool? = nil
        public var fmt: String? = nil
        public var teamRehearsals: Int? = nil
        public var awardPrep: Int? = nil
        /// Franchise work: box office multiplier for the character's stage, and how a last one ends ("die" or "pass").
        public var arc: Double? = nil
        public var finale: String? = nil
    }
    /// Franchise lineage: the original title, how many films so far, and a lineage id.
    public struct Lin: Codable, Equatable { public var root: String; public var n: Int; public var ln: String }
    public struct Franchise: Codable, Equatable {
        public var notified: Bool? = nil
        public var id, kind, title, genre, studio, part, role, root, ln: String
        public var tv: Bool
        public var n, score, script, exp, rate, budget, eps: Int
        public var cast: [Member]
        public var voice: Bool? = nil
        public var fmt: String? = nil
    }
    public struct Award: Codable, Equatable { public var title, cat, nm: String; public var age: Int; public var won, mine: Bool; public var minor: Bool? = nil }
    public struct Honor: Codable, Equatable { public var k, t: String; public var age: Int; public var done: Bool }
    public struct Universe: Codable, Equatable {
        public var i: Int
        public var stage: String
        public var n, total, rate, share: Int
        public var exclusive: Bool
        public var pop, fans, last: Int
        public var history: [String]
        public var comeback: Bool? = nil
        /// Kept so older saves still load; contract talks replaced it.
        public var held: Int? = nil
        /// Character index, whether you may choose it, and whether you came from an open call.
        public var h: Int? = nil
        public var star, open, dead: Bool?
        /// Films in a long deal, the deal picked, age signed, age the next film is due, films made at the last talks, weak films in a row.
        public var long, deal, signed, due, talk, weak, n0, bonus, missed: Int?
        public var raise: Double? = nil
        public var leaks, spoilAge: Int?
        public var spoils: [Int]? = nil
    }
    public struct Saga: Codable, Equatable { public var world, hero: String; public var n: Int; public var dead: Bool }
    public struct Rival: Codable, Equatable { public var name: String; public var w, l, since: Int }
    /// A nomination waiting for the one ceremony of the year.
    public struct Nom: Codable, Equatable { public var cat, kind, who: String; public var odds: Int; public var title: String; public var tv: Bool; public var id: String; public var season: Int; public var cast: String
        /// The ceremony, if not the big one, and "dir" for a prize you won as a director.
        public var nm: String? = nil, minor: Bool? = nil, side: String? = nil }
    public var sagas: [Saga]?
    public var rival: Rival?
    public var noms: [Nom]?
    /// Flops in a row.
    public var cold: Int?
    public var onset: [String]?
    public var onsetAge, fitAge, clashAge: Int?
    public var universe: Universe?
    public var team: [String:Int]?
    public struct Endorsement: Codable, Equatable { public var i: Int; public var brand, category: String; public var pay,left: Int }
    public var endorsements: [Endorsement]?
    public var endorsementLast: Int?
    public var peakFame, legacyEarnings, legacyPay: Int?
    public var farewell: Bool?
    public var show: Show?
    public var film: Film?
    public var childOffered, childStarted, childActive: Bool?
    public var familyPaid: Int?
    public var professional: Int?
    public struct Credit: Codable, Equatable {
        /// Pay already put through the yearly tax bill.
        public var tx: Bool? = nil
        public var universe: Bool? = nil
        public var title, role: String
        public var age, net: Int
        public var perf, season, impact, retention, episodes, rate, fee: Int?
        public var renewed: Bool?
        public var critical: Int?
        public var pop, box, budget, share, sharePay: Int?
        public var genre: String?
        public var part, studio: String?
        public var cut, audience, viewers: Int?
        public var noms, wins: Int?
        public var hit, reb, voice, flop: Bool?
        public var child: Bool? = nil
        public var parentShare: Int? = nil
        public var fmt: String?
        public var lin: Lin?
        public var audienceScore: Int? {
            if let audience { return audience }
            if season != nil, let retention, let impact { return clamp((2 * retention + impact + (critical ?? impact)) / 4) }
            if let pop, let critical { return clamp((3 * pop + critical) / 4) }
            return nil
        }
        public var averageViewers: Int? {
            guard season != nil else { return nil }
            if let viewers { return viewers }
            guard let score = audienceScore else { return nil }
            return 25000 + 2200 * score * score
        }
    }
    public var skill = 0, renown = 0
    /// Set once the first speaking credit has turned social-media fans into acting recognition.
    public var xover: Bool?
    public var credits: [Credit] = []
    public var agent: Int?
    /// Industry standing 0-100 (default 60), guild membership, awards, franchise offers, honors.
    public var rep: Int?
    public var guild: Bool?
    public var awards: [Award]?
    public var fr: [Franchise]?
    public var crimeAge: Int?
    /// Trades on a famous parent's name.
    public var nep: Bool?
    public var tvFrAge: [String:Int]?
    public var tvFrTitles: [String]?
    public var tvFrRoll: Int?
    public var legacy: [Honor]?
    public var residLast: Int?
    public var rbN, rbAge: Int?
}

struct CastingCall {
    let key, title, genre, job, role, rating, director, studio: String
    let part: String
    let season, script: Int
    let tier, score, episodes, rate, budget: Int
    var fr: String? = nil
    var voice: Bool = false
    var fmt: String = ""
}

extension Game {
    public var actorRank: String {
        guard let a = c.actor, !a.credits.isEmpty else { return "Aspiring actor" }
        return a.renown >= 90 ? "Screen superstar" : a.renown >= 70 ? "Major star" : a.renown >= 50 ? "Established star" : a.renown >= 25 ? "Working actor" : "Small-time actor"
    }
    // Credits are dated when paid; only guaranteed contract fees count before release.
    var actingPaid: Int { (c.actor?.credits ?? []).filter { $0.age == c.age }.reduce(0) { $0 + $1.net } }
    var actingIncome: Int {
        func net(_ gross: Int, _ cut: Int) -> Int { gross - jsRound(Double(gross) * Double(cut) / 100) }
        let tv = c.actor?.show.map { net($0.rate * $0.episodes, $0.cut) } ?? 0
        let film = c.actor?.film.map { net($0.rate, $0.cut) } ?? 0
        return max(actingPaid, tv + film)
    }
    var actorPayFactor: Double {
        let earned = (c.actor?.credits ?? []).filter { $0.age < c.age }.reduce(0) { $0 + $1.net }
        return earned >= 10_000_000 ? 3 : earned >= 2_000_000 ? 2 : earned >= 500_000 ? 1.6 : earned >= 100_000 ? 1.25 : 1
    }
    public func speakingCredits(_ a: ActorCareer?) -> Int {
        (a?.credits ?? []).filter { $0.role != "Extra" && $0.role != "Reality" }.count
    }
    // Pay is a ladder: newcomers earn little, and fame (which includes followers) multiplies it steeply, helped by skill, experience, past earnings, the guild and awards.
    var actorRatePercent: Int {
        let a = c.actor ?? ActorCareer()
        let skill = Double(a.skill) / 100, f = Double(fame) / 100, xp = min(1.0, Double(speakingCredits(a)) / 25)
        let wins = (a.awards ?? []).filter { $0.won && $0.mine && $0.minor != true }.count
        let craft: Double = 0.25 + 0.35 * skill
        let star: Double = 1 + 24 * f * f * (0.4 + 0.6 * xp)
        let aList: Double = 1 + 0.5 * f * f * f * f * xp
        let past: Double = 1 + (actorPayFactor - 1) * 0.1
        let extra: Double = (a.guild == true ? 1.2 : 1.0) * (1 + min(0.4, Double(wins) * 0.08))
        return jsRound(100 * craft * star * aList * past * extra * coldPay(a))
    }
    // Big parts go to proven names: fame and speaking credits needed, by production level and role size.
    func roleGate(_ r: CastingCall) -> (fame: Int, credits: Int)? {
        let l = productionTier(r)
        if l == 2 && r.tier == 3 { return (35, 6) }
        if l == 2 && r.tier == 2 { return (15, 3) }
        if l == 1 && r.tier == 3 { return (12, 3) }
        return nil
    }
    /// Pay not yet put through the yearly tax bill, including jobs finished between birthdays.
    func actingUntaxed() -> Int {
        guard var a = c.actor else { return 0 }
        var n = 0
        for i in a.credits.indices where a.credits[i].tx != true && a.credits[i].age >= c.age - 1 { a.credits[i].tx = true; n += a.credits[i].net }
        c.actor = a; return n
    }
    /// Romance leads want looks, action parts want fitness.
    func lookFit(_ r: CastingCall) -> Int {
        r.genre == "Romance" ? jsRound(Double(c.looks - 50) / 10) : r.genre == "Action" ? jsRound(Double(c.fit - 50) / 10) : 0
    }
    public var actorAuditionLimit: Int {
        8 + fame / 20 + min(3, speakingCredits(c.actor) / 2) + (c.actor?.agent != nil ? 2 : 0) + (c.actor?.guild == true ? 1 : 0)
    }
    func actorCallCount(_ kind: String) -> Int {
        let skill = c.actor?.skill ?? 0, credits = speakingCredits(c.actor), f = fame
        var count = (c.actor?.cold ?? 0) >= 2 ? 8 : 10 + (skill >= 65 && credits >= 2 && f >= 30 ? 3 : 0) + (skill >= 85 && credits >= 4 && f >= 65 ? 3 : 0)
        // A drop in fame must not invalidate an outstanding offer.
        for i in count..<16 where yrCount("offer\(kind)\(c.age)-\(i)") > 0 { count = i + 1 }
        return count
    }
    func productionTier(_ r: CastingCall) -> Int { r.score >= 75 ? 2 : r.score >= 45 ? 1 : 0 }
    func productionLabel(_ r: CastingCall) -> String { ["Independent","Studio","Major studio"][productionTier(r)] }
    func nextExtra() -> CastingCall? { castingBoard("extra").first { yrCount("closed" + $0.key) == 0 } }
    func castingOdds(_ a: ActorCareer, _ r: CastingCall) -> (fit: Int, reason: String, callback: Int, book: Int) {
        let bonus = T("CASTING")["agent"][a.agent ?? -1][3].int
        let spoken = speakingCredits(a), f = fame, social = fameSocialPart, level = productionTier(r)
        let need = max(8, [0,12,35,65][r.tier] - min(15, social / 5), level == 2 ? [0,45,60,75][r.tier] : level == 1 ? [0,25,40,65][r.tier] : 0)
        let required = [[0,0,0,1],[0,0,1,3],[0,2,3,5]][level][r.tier]
        var reason = ""
        if r.tier > 0 && blackballed { reason = "Your reputation is in ruins. No studio will hire you until you repair it." }
        else if a.credits.isEmpty && a.skill < 40 { reason = "Build a portfolio as an extra first, or reach 40 acting skill." }
        else if spoken < required { reason = "This \(productionLabel(r).lowercased()) production requires \(required) speaking credits. You have \(spoken). Extra and reality roles do not count." }
        else if r.tier == 2 && spoken == 0 && a.credits.count < 2 && a.skill < 70 { reason = "Complete two background jobs first, or reach 70 acting skill." }
        else if a.skill < need { reason = "Reach \(need) acting skill with Acting Classes." }
        else if r.fr == nil, let g = roleGate(r), f < g.fame || spoken < g.credits { reason = "A part this big goes to proven names: fame \(g.fame) and \(g.credits) speaking credits. You have fame \(f) and \(spoken)." }
        else if r.tier == 3 && r.fr == nil && castGap(r) < -25 { let n = castNeed(r); reason = "This lead needs \(Game.statName[n.stat]!.lowercased()) \(n.level) or close to it. Yours is \(castStat(n.stat))." }
        let base1: Int = a.skill * 65 / 100
        let base2: Int = min(20, 2 * a.credits.count + 3 * spoken)
        let base3: Int = f / 5 + social / 8 + (a.professional ?? 0) / 8
        let tc: String? = typecast(a)
        let tcAdj: Int = tc == nil ? 0 : (r.genre == tc ? 12 : -10)
        let craft: Int = tcAdj + base1 + base2 + base3 + min(7, c.ed.clubYears?["drama"] ?? 0) + teamBonus(a,"manager") - 8 * (r.tier - 1)
        // Craft and fame only get you so far. The rest is whether you suit the part and what you're like to work with.
        let life: Int = castLife().reduce(0) { $0 + $1.1 }
        let suits: Int = (r.tier > 0 ? castPartFit(r) : 0) + (r.voice ? 0 : lookFit(r))
        let fit = clamp(min(85, craft) + suits + life - legalHeat(a) * 5 - ((a.cold ?? 0) >= 2 ? 8 : 0))
        let callback0 = bonus > 0 ? min(90, 35 + 2 * bonus + fit * 45 / 100 + f / 5) : min(80, 15 + fit * 40 / 100 + f * 30 / 100 + min(15, 3 * spoken))
        let callback = callback0 + (a.nep == true && spoken < 5 ? 15 : 0)
        let book = reason.isEmpty ? min(90, max(5, fit + f / 10 - r.score / 5 - 6)) : 0
        return (fit, reason, callback, book)
    }
    func renownScale(_ r: Int) -> Double { r >= 90 ? 0.12 : r >= 60 ? 0.05 : r >= 30 ? 0.085 : 0.15 }
    func renownGain(_ a: ActorCareer, _ g: Int) -> Int {
        if g <= 0 { return 0 }
        let k = Double(g) * renownScale(a.renown), w = Int(k.rounded(.down))
        return w + (ch(k - Double(w)) ? 1 : 0)
    }
    func actorLeverage(_ a: ActorCareer) -> Int { jsRound(Double(fame) * 0.35 + Double(a.renown) * 0.25 + Double(a.skill) * 0.25 + min(15, Double(speakingCredits(a)) * 1.5) + Double(teamBonus(a,"lawyer"))) }
    func actorRecognition(_ a: inout ActorCareer, role: String, impact: Int, net: Int) {
        let tier = role == "Extra" ? 0 : ["Bit","Ensemble"].contains(role) ? 1 : role == "Lead" ? 3 : 2
        let raw = tier > 0 ? max(1, tier * 2 + impact / 20 + min(5, Int(log10(Double(max(1,net)))) - 2)) : 1
        let gain = tier > 0 ? renownGain(a, raw) : raw
        a.renown = max(a.renown, min(tier > 0 ? 100 : 12, a.renown + gain))
        if tier > 0 { actorFans(gain * gain * 25 + net / 50) }
        if tier > 0, a.xover != true {
            a.xover = true
            let sf = fameSocialPart
            if sf >= 20 { let b = renownGain(a, min(30, jsRound(Double(sf) * 0.3))); a.renown = min(100, a.renown + b); write("Your social media following turned out to watch: +\(b) recognition as an actor.") }
        }
    }
    func actorFans(_ n: Int) {
        guard var acc = c.social.acc else { return }
        for (k, a) in acc { var b = a; b.f = max(0, b.f + n); acc[k] = b }
        c.social.acc = acc; c.social.followers = socTotal()
    }
    func extraOdds(_ a: ActorCareer) -> Int { min(100, 85 + a.credits.count * 3 + a.skill / 5) }
    func agentSearchOdds(_ a: ActorCareer) -> Int {
        min(95, 20 + a.skill * 40 / 100 + min(25, a.credits.count * 4) + fame * 30 / 100)
    }
    func ensureActorCast(_ members: inout [ActorCareer.Member]) {
        if members.isEmpty {
            members = ["Lead","Supporting","Recurring","Extra","Director","Producer"].map { .init(name:"",role:$0,bond:ri(25,55)) }
        }
        for i in members.indices where members[i].id == nil {
            if members[i].role == "Director", members[i].name.isEmpty, ch(0.35), let old = alive.first(where: { p in p.actorContact == true && p.occ == "Director" && p.close >= 60 && !members.contains(where: { $0.id == p.id }) }) { members[i].id = old.id; members[i].name = old.first+" "+old.last; continue }
            var p = mkPerson("cast",nil,max(18,c.age + ri(-12,18)),nil,clamp(members[i].bond + (c.karma - 50) / 5))
            if !members[i].name.isEmpty {
                let parts = members[i].name.split(separator:" ")
                p.first = String(parts.first ?? "")
                p.last = parts.dropFirst().joined(separator:" ")
            }
            p.occ = ["Director","Producer"].contains(members[i].role) ? members[i].role : "Actor"
            p.actorContact = true; p.actorFame = ri(5,80)
            c.people.append(p); members[i].id = p.id; members[i].name = p.first + " " + p.last
        }
    }
    func projectUseKey(_ k: String, _ tv: Bool) -> String { tv ? k : k + "Film" }
    public func prepareActorCast() {
        guard var a = c.actor else { return }
        if var show = a.show { ensureActorCast(&show.cast); a.show = show }
        if var film = a.film { var list = film.cast ?? []; ensureActorCast(&list); film.cast = list; a.film = film }
        c.actor = a
    }
    func actorCastBond(_ members: [ActorCareer.Member]) -> Int {
        let bonds = members.compactMap { m -> Int? in
            guard let id = m.id else { return m.bond }
            guard let p = person(id), p.alive else { return nil }
            return p.close
        }
        return bonds.isEmpty ? 50 : bonds.reduce(0,+) / bonds.count
    }
    func actorProfessional(_ a: inout ActorCareer, _ perf: Int, _ bond: Int) {
        a.professional = clamp((a.professional ?? 0) + jsRound(Double(perf - 45)/9 + Double(bond - 50)/14))
    }
    func actorCanContact(_ p: Person, _ action: String) -> Bool {
        guard p.alive, p.actorContact == true else { return false }
        if action == "mentor" { return p.occ == "Director" && p.close >= 60 && p.actorRelation == nil }
        if action == "rival" { return p.occ == "Actor" && p.rel == "cast" && p.actorRelation == nil }
        if action == "rehearse" {
            let members = (projFocus == "film" && c.actor?.film != nil ? c.actor?.film?.cast : c.actor?.show?.cast ?? c.actor?.film?.cast) ?? []
            return members.contains { $0.id == p.id && !["Director","Producer"].contains($0.role) }
        }
        if action == "befriend" { return p.rel == "cast" }
        if ["askout","hookup"].contains(action) { return c.age >= 18 && p.age >= 18 && attracted(p) && partner == nil && ["cast","friend"].contains(p.rel) }
        return true
    }
    // Audience score also drives the simulated viewership; impact factors in acting performance.
    // After season nine the discount compounds, without a fixed season limit.
    func seriesRenewalChance(_ season: Int, _ impact: Int, _ retention: Int, _ critical: Int) -> Double {
        let audience = (2 * retention + impact + critical) / 4
        let base = Double(min(95, (2 * impact + 2 * retention + audience) / 5)) / 100
        return base * pow(0.95, Double(max(0, season - 9)))
    }
    func finishSeries(annual: Bool = false) {
        guard var a = c.actor, var show = a.show, show.year < c.age else { return }
        let gross = show.rate * show.episodes, fee = (gross * show.cut + 50) / 100, net = gross - fee
        let uni = show.universe == true, luck = projectLuck(a, show.script, show.perf, uni, "tv"), bond = actorCastBond(show.cast)
        let impact = clamp((show.perf * 2 + show.script + show.pop) / 4 + (bond - 50)/5 + ri(-12,12))
        let lift = uni ? jsRound(((show.arc ?? 1) - 1) * 25) : 0
        let retention = min(luck.cap ?? 100, clamp((show.pop + impact * 2) / 3 + ri(-10,10) + luck.pop + lift)), flop = retention < 35
        let critical = clamp((show.script * 2 + show.perf + impact) / 4 + luck.crit)
        let eligible = c.prison == nil && !c.retired && !uni
        let qualityRenewal = eligible && ch(seriesRenewalChance(show.season, impact, retention, critical))
        let external = eligible && ch(0.15), renewed = qualityRenewal && !external
        let cancelReason = external ? pickS(["The network cut its programming budget.", "The studio lost its financing.", "The distributor pulled out of the next season.", "New network leadership dropped the show."]) : ""
        c.money += net; learnTo(&a.skill, 4); actorProfessional(&a,show.perf,bond)
        var credit = ActorCareer.Credit(title: show.title, role: show.role, age: c.age, net: net, perf: show.perf, season: show.season,
                               impact: impact, retention: retention, episodes: show.episodes, rate: show.rate, fee: fee, renewed: uni ? nil : renewed, critical: critical, genre: show.genre, part: show.part, studio: show.studio, cut: show.cut)
        credit.audience = credit.audienceScore; credit.viewers = credit.averageViewers; credit.lin = show.lin
        let after = settleResult(&a, role: show.role, perf: show.perf, &credit, flop: flop, impact: impact, net: net)
        a.credits.insert(credit, at: 0)
        c.actor = a; repAdd(jsRound(Double(show.perf - 50) / 12)); if renewed { releasePrompt(title: show.title, part: show.part, role: show.role, tv: true, season: show.season, cast: show.cast, annual: annual) }
        awardCheck(title: show.title, role: show.role, perf: show.perf, cast: show.cast, tv: true, credit: credit, teamRehearsals: show.teamRehearsals ?? 0, awardPrep: show.awardPrep ?? 0)
        if uni { universeRelease(show.title, show.season, show.finale, &credit) } else { franchiseCheck(&credit, title: show.title, role: show.role, part: show.part, genre: show.genre, studio: show.studio, rate: show.rate, budget: 0, cast: show.cast, lin: show.lin, tv: true) }
        a = c.actor ?? a; if !a.credits.isEmpty { a.credits[0] = credit }
        let outcome = (uni ? "" : renewed ? " Renewed for season \(show.season + 1)!" : " The show ended." + (cancelReason.isEmpty ? "" : " " + cancelReason)) + (luck.why.isEmpty ? "" : " " + luck.why) + after
        let role = ["Role", "\(show.part) (\(show.role))"], earned = ["You earned", Fmt.money(net)], next = "Season \(show.season + 1)", why = luck.why.isEmpty ? "" : " " + luck.why
        tell("act", "\(show.title) season \(show.season) paid you \(Fmt.money(net)) after \(Fmt.money(fee)) commission for \(show.episodes) episodes. Audience impact \(impact)/100, retention \(retention)%.\(outcome)",
             h: uni ? "Season results" : renewed ? "Renewed!" : "Series canceled", p: 65, tone: uni || renewed ? "yes" : "no",
             b: "\(show.title) has finished season \(show.season)." + (uni ? "" : renewed ? " It will return for another." : " It won't be back." + (cancelReason.isEmpty ? "" : " " + cancelReason)) + why + after,
             rows: [role, earned], meters: [.init(label: "Popularity", value: retention), .init(label: "Critical reception", value: critical), .init(label: "Your performance", value: show.perf)],
             film: show.title, sum: (uni ? "Season \(show.season) aired" : renewed ? "Renewed for season \(show.season + 1)" : "Canceled") + " · you earned " + Fmt.money(net), brief: (renewed ? [["Renewed", next]] : []) + [earned])
        let showRows = [["Series","\(show.title) · \(show.genre)"],["Role","\(show.part) (\(show.role))"],["Studio",show.studio]]
        notices.append(Modal(kicker:"Television",title:"Season results",body:"\(show.title) has finished airing.",tone:"yes",
            art:"season_finale",rows:showRows + [["Season",String(show.season)],["Episodes",String(show.episodes)]],
            meters:[.init(label:"Popularity",value:retention),.init(label:"Critical reception",value:critical),.init(label:"Your performance",value:show.perf)],icon:"film"))
        notices.append(Modal(kicker:"Season earnings",title:"Payday",body:"\(show.title) · Season \(show.season)",tone:"yes",
            art:"payday",rows:[["Per episode",Fmt.money(show.rate)],["Episodes",String(show.episodes)],["Gross earnings",Fmt.money(gross)],["Commission (\(show.cut)%)",Fmt.money(fee)],["Take-home pay",Fmt.money(net)]],icon:"film"))
        if !uni { notices.append(Modal(kicker:"Television",title:renewed ? "Next season confirmed" : "Series cancelled",body:renewed ? "\(show.title) will return for season \(show.season + 1)." : "\(show.title) will not return next season." + (cancelReason.isEmpty ? "" : " " + cancelReason + " This was outside your control."),tone:renewed ? "yes" : "no",
            rows:showRows + [["Seasons aired",String(show.season)]],meters:[.init(label:"Popularity",value:retention),.init(label:"Audience impact",value:impact)],icon:"film")) }
        if renewed {
            show.lin = credit.lin; show.year = c.age; show.season += 1; show.pop = retention; show.perf = a.skill * 6 / 10; show.teamRehearsals = 0; show.awardPrep = 0; show.commitment = nil; c.actor = a; show.rate = tvCap(show.rate, show.role, Double(show.rate) * 1.05)
            yrBump("screenRoleTV"); a.show = show
        } else { a.show = nil }
        c.actor = a
        if renewed && show.season >= 3 && show.season % 4 == 0 && fame >= 40 {
            var p = Pending(kind:"tvraise",title:"Renewal negotiations",cat:"Television",text:show.studio+" renewed "+show.title+". Will you hold out for a raise?",choices:opts(["Keep current deal","Request a raise","Leave series"]))
            p.tone = "friend"; p.rows = [["Current rate",Fmt.money(show.rate)],["Requested rate",Fmt.money(tvCap(show.rate, show.role, Double(show.rate)*1.2))]]; p.meters = [.init(label:"Leverage",value:actorLeverage(a))]; queueP(p)
        }
    }
    /// Only the biggest names, coming off real hits, can ask for a tenth of the box office.
    func bigShare(_ a: ActorCareer, _ r: CastingCall) -> Bool { r.tier == 3 && fame >= 90 && speakingCredits(a) >= 15 && a.credits.filter { $0.role == "Lead" && ($0.box ?? 0) > 0 && Double($0.box!) >= 2.5 * Double($0.budget ?? 0) }.count >= 5 }
    func filmShareOdds(_ a: ActorCareer, _ r: CastingCall, _ pct: Int) -> Int {
        if pct > 5 && !bigShare(a, r) { return 0 }
        let lev = actorLeverage(a), sc = speakingCredits(a)
        guard lev >= 52, fame >= 30, a.skill >= 45, sc >= 3, r.tier >= 2 else { return 0 }
        let star = fame >= 80 && a.skill >= 70 && sc >= 8
        return max(0, min(95, jsRound(Double(lev - 50) * 2.4 - Double(pct > 5 ? 84 : (pct - 1) * 12) + (r.tier == 3 ? 5 : 0) + (star ? 15 : 0))))
    }
    func finishFilm(annual: Bool = false) {
        guard var a = c.actor, let m = a.film, m.year < c.age else { return }
        let luck = projectLuck(a, m.script, m.perf, m.universe == true, m.voice == true ? "voice" : "film"), bond = actorCastBond(m.cast ?? [])
        let critical = clamp((m.script * 2 + m.perf) / 3 + (bond - 50)/5 + ri(-15,15) + luck.crit)
        let pop = min(luck.cap ?? 100, clamp(((m.pop ?? m.score) + m.perf + critical + m.fame) / 4 + ri(-20,20) + luck.pop))
        // Once in a while a well-loved film turns into a phenomenon.
        let smash = forcedLuck == nil && luck.cap == nil && m.voice != true && pop >= 80 && ch(0.06) ? Double(ri(20,30)) / 10 : 1
        let mult = max(5, 3.4 * Double(pop) - 15 + Double(ri(-40,40))) / 100 * (luck.cap != nil ? 1 : m.arc ?? 1) * smash
        let box = jsRound(Double(m.budget) * mult), flop = Double(box) < Double(m.budget) * 0.9
        let share = (box * m.share + 50) / 100, gross = m.rate + share
        let fee = (gross * m.cut + 50) / 100, net = gross - fee
        a.film = nil; c.money += net; learnTo(&a.skill, 4); actorProfessional(&a,m.perf,bond)
        var credit = ActorCareer.Credit(title:m.title,role:m.role,age:c.age,net:net,perf:m.perf,rate:m.rate,fee:fee,critical:critical,pop:pop,box:box,budget:m.budget,share:m.share,sharePay:share,genre:m.genre,part:m.part,studio:m.studio,cut:m.cut)
        credit.audience = credit.audienceScore; credit.lin = m.lin
        if m.voice == true { credit.voice = true; credit.fmt = m.fmt }
        let after = (smash > 1 ? " It became a phenomenon, and people went back to see it three and four times." : luck.why.isEmpty ? "" : " " + luck.why) + settleResult(&a, role: m.role, perf: m.perf, &credit, flop: flop, impact: pop, net: net)
        a.credits.insert(credit,at:0)
        c.actor = a
        repAdd(jsRound(Double(m.perf - 50) / 12)); if m.voice != true { releasePrompt(title: m.title, part: m.part, role: m.role, tv: false, season: 1, cast: m.cast ?? [], annual: annual) }
        awardCheck(title: m.title, role: m.role, perf: m.perf, cast: m.cast ?? [], tv: false, credit: credit, teamRehearsals: m.teamRehearsals ?? 0, awardPrep: m.awardPrep ?? 0)
        if m.universe == true { universeRelease(m.title, nil, m.finale, &credit) } else { franchiseCheck(&credit, title: m.title, role: m.role, part: m.part, genre: m.genre, studio: m.studio, rate: m.rate, budget: m.budget, cast: m.cast ?? [], lin: m.lin, tv: false, voice: m.voice == true, fmt: m.fmt ?? "") }
        if var a2 = c.actor, !a2.credits.isEmpty { a2.credits[0] = credit; c.actor = a2 }
        let isVoice = m.voice == true, fmtName = m.fmt ?? "Film"
        let life = isVoice && fmtName != "Animated feature", earned = ["You earned", Fmt.money(net)]
        let title: String = flop ? "A flop" : smash > 1 ? "A phenomenon!" : isVoice ? "It's out!" : "In cinemas"
        let body: String = m.title + (isVoice ? " has been released." : " has finished its run in cinemas.") + (flop && !isVoice ? " It didn't earn back its budget." : "") + after
        let line: String = (isVoice ? "\(m.title) (\(fmtName.lowercased())) was released and earned \(Fmt.money(box)). You received \(Fmt.money(net)) after commission." : "\(m.title) opened in cinemas with \(Fmt.money(box)) worldwide box office\(flop ? ", less than it cost to make" : ""). You received \(Fmt.money(net)) after commission.") + after
        tell("act", line, h: title, p: 65, tone: flop ? "no" : "yes", b: body,
             rows: [["Role", m.part + " (" + m.role + ")"], ["Budget", Fmt.money(m.budget)], [life ? "Lifetime sales" : "Worldwide box office", Fmt.money(box)], earned],
             meters: [.init(label: "Popularity", value: pop), .init(label: "Critical reception", value: critical), .init(label: "Your performance", value: m.perf)],
             film: m.title, sum: Fmt.money(box) + (isVoice ? " earned" : " box office") + " · you earned " + Fmt.money(net), brief: [["Worldwide box office", Fmt.money(box)], earned])
        notices.append(Modal(kicker:isVoice ? "Voice acting" : "Cinema",title:isVoice ? "Release" : "Film release",body:isVoice ? "\(m.title) has been released." : "\(m.title) has completed its theatrical run.",tone:"yes",
            art:"film_premiere",rows:[[isVoice ? fmtName : "Film",m.title + " · " + m.genre],["Role",m.part + " (" + m.role + ")"],["Studio",m.studio],["Production budget",Fmt.money(m.budget)],[isVoice && fmtName != "Animated feature" ? "Lifetime sales" : "Worldwide box office",Fmt.money(box)]],
            meters:[.init(label:"Popularity",value:pop),.init(label:"Critical reception",value:critical),.init(label:"Your performance",value:m.perf)],icon:"film"))
        notices.append(Modal(kicker:"Film earnings",title:"Your final compensation",body:m.title + " · The studio has settled your contract.",tone:"yes",
            art:"final_compensation",rows:[["Guaranteed fee",Fmt.money(m.rate)],["Box office share (\(m.share)%)",Fmt.money(share)],["Gross earnings",Fmt.money(gross)],["Commission (\(m.cut)%)",Fmt.money(fee)],["Take-home pay",Fmt.money(net)]],icon:"film"))
    }
    static let actorFirst = "Avery Rowan Morgan Quinn Ellis Reese Harper Jordan Cameron Remy Arden Blair Devon Sage Lane Parker Sidney Rory Casey Emery Drew Taylor Jamie Robin Alex Jesse Lennon Marlow Riley Finley Noel Micah".components(separatedBy:" ")
    static let actorLast = "Hale Mercer Voss Brooks Calder Lin Navarro Shaw Bennett Hart Sato Cruz Ward Bishop Reyes Adler Stone Sloane Wells Chen Finch Moss Price Keene Ellis Cross Patel Flores Vale Pierce Reed Quinn".components(separatedBy:" ")
    private func actorNameKey(_ kind: String, _ title: String) -> String { kind + "|" + title.trimmingCharacters(in: .whitespacesAndNewlines).lowercased() }
    private func actorNameHash(_ key: String) -> Int { key.utf16.reduce(0) { ($0 * 31 + Int($1)) % 1024 } }
    private func actorNamed(_ part: String) -> Bool { part.range(of:"^[A-Z][a-z]+ [A-Z][a-z]+$",options:.regularExpression) != nil }
    private func actorNameAt(_ i: Int) -> String { Game.actorFirst[i % 32] + " " + Game.actorLast[(i / 32) % 32] }
    private func actorFreeName(_ seed: Int, _ used: Set<String>) -> String {
        for i in 0..<1024 { let n = actorNameAt((seed + i * 37) % 1024); if !used.contains(n) { return n } }
        var i = 2; while used.contains(actorNameAt(seed) + " " + String(i)) { i += 1 }; return actorNameAt(seed) + " " + String(i)
    }
    private func actorCreditKey(_ x: ActorCareer.Credit) -> String { actorNameKey(x.season != nil ? "tv" : x.voice == true ? "voice" : "film", x.lin?.root ?? x.title) }
    private func actorCreditNamed(_ x: ActorCareer.Credit) -> Bool { x.child != true && !["Extra","Reality","Stage","Cameo"].contains(x.role) && actorNamed(x.part ?? "") }
    private func actorNameRecords(_ a: ActorCareer) -> [(String,String)] {
        var records = a.credits.filter(actorCreditNamed).sorted { $0.age < $1.age }.map { (actorCreditKey($0), $0.part ?? "") }
        if let x = a.show { records.append((actorNameKey("tv",x.lin?.root ?? x.title),x.part)) }
        if let x = a.film { records.append((actorNameKey(x.voice == true ? "voice" : "film",x.lin?.root ?? x.title),x.part)) }
        for x in a.fr ?? [] { records.append((actorNameKey(x.tv ? "tv" : x.voice == true ? "voice" : "film",x.root),x.part)) }
        return records
    }
    /// Puts an older save right when it is opened.
    public func tidyOldSave() {
        repairActorNames(); bizPayFix(); milFix(); softFix()
        c.conds.removeAll { !Game.condAge($0, c.age) } // small children used to be able to get anxiety or depression
    }
    public func repairActorNames() {
        guard var a = c.actor else { return }
        let records = actorNameRecords(a)
        var used = Set(records.map { $0.1 }), owners: [String:String] = [:], changes: [String:String] = [:]
        func repair(_ key: String, _ name: String) -> String {
            guard actorNamed(name) else { return name }
            let id = key + "|" + name
            if let change = changes[id] { return change }
            if let owner = owners[name], owner != key {
                let fresh = actorFreeName(actorNameHash(key),used)
                used.insert(fresh); changes[id] = fresh; owners[fresh] = key
                return fresh
            }
            owners[name] = key; return name
        }
        let ordered = a.credits.indices.sorted { a.credits[$0].age == a.credits[$1].age ? $0 < $1 : a.credits[$0].age < a.credits[$1].age }
        for i in ordered where actorCreditNamed(a.credits[i]) {
            let x = a.credits[i]; a.credits[i].part = repair(actorCreditKey(x),x.part ?? "")
        }
        if var x = a.show { x.part = repair(actorNameKey("tv",x.lin?.root ?? x.title),x.part); a.show = x }
        if var x = a.film { x.part = repair(actorNameKey(x.voice == true ? "voice" : "film",x.lin?.root ?? x.title),x.part); a.film = x }
        if var fr = a.fr { for i in fr.indices { let x = fr[i]; fr[i].part = repair(actorNameKey(x.tv ? "tv" : x.voice == true ? "voice" : "film",x.root),x.part) }; a.fr = fr }
        c.actor = a
    }
    private func actorCatalogNames(_ a: ActorCareer) -> [String:String] {
        let records = actorNameRecords(a)
        var used = Set(records.map { $0.1 }), out: [String:String] = [:], i = 0
        for (k,n) in records where actorNamed(n) { out[k] = n }
        for kind in ["film","tv","voice"] {
            for item in T("CASTING")[kind].array {
                let key = actorNameKey(kind,item[0].string), seed = (i * 37 + 17) % 1024; i += 1
                if out[key] == nil { let name = actorFreeName(seed,used); used.insert(name); out[key] = name }
            }
        }
        return out
    }
    /// Screen parts are written for one face; these swap the ones that can't fit yours. Voice work has no such limits.
    func castPart(_ part: String) -> String {
        let t = T("CASTING")["swap"]
        if c.age >= 30, t["grown"].has(part) { return t["grown"][part].string }
        return t[c.g].has(part) ? t[c.g][part].string : part
    }
    func castingBoard(_ kind: String) -> [CastingCall] {
        let table = T("CASTING"), age = c.age, tv = kind == "tv", extra = kind == "extra", voice = kind == "voice"
        let pool = table[tv ? "tv" : voice ? "voice" : "film"].array
        let names = actorCatalogNames(c.actor ?? ActorCareer())
        let agentPay = [1, 1.08, 1.18][max(0, min(2, c.actor?.agent ?? 0))]
        let bracket = ageBracket(age)
        let normal: [CastingCall] = (0..<(extra ? 3 : voice ? min(8, actorCallCount(kind)) : actorCallCount(kind))).map { i -> CastingCall in
            // A full window apart each year, so no call carries over: whatever you didn't book went to someone else.
            let n = age * 16 + (extra ? 80 : 0) + i
            let item = pool[n % pool.count]
            let first = extra ? "Extra" : i >= 10 ? (i % 2 != 0 ? "Lead" : tv ? "Regular" : "Supporting") : table[tv ? "tvRoles" : "filmRoles"][(i + age) % 10].string
            let big = ["Lead", "Regular"].contains(first), cut2 = big && !voice && (n * 7 + i * 3) % 10 >= bracket[2].int, grown = bracket[3].strings
            let role = cut2 ? (tv ? "Recurring" : "Supporting") : first, own = !extra && !voice && !grown.isEmpty && (cut2 || (!big && n % 2 == 0))
            let tier = extra ? 0 : (["Bit", "Ensemble"].contains(role) ? 1 : (role == "Lead" ? 3 : 2))
            let score = i >= 10 ? 70 + n % 26 : tv && i == 9 ? 0 : 91 - 9 * i + n % 9
            let episodes = tv ? (role == "Recurring" ? 3 + n % 6 : [6,8,10,12,16,22,24][(n + age) % 7]) : 1
            let key = "\(kind)\(age)-\(i)", base = Pr.px([0,1200,5000,16000][tier]) * (2 + score / 10)
            let locked = yrCount("rate" + key)
            let rate0 = extra ? jsRound(Double(Pr.px(100 + n * 71 % 151)) * (c.actor?.guild == true ? 1.5 : 1.0)) : locked > 0 ? locked : jsRound(Double(base * actorRatePercent) * agentPay / 100)
            let least = Double(Pr.px(tier * (voice ? 2000 : tv ? 1500 : 3000)))
            let rate = locked > 0 || extra ? rate0 : jsRound(max(least, Double(rate0) * (voice ? 0.4 : tv ? 0.06 : 0.9)))
            let budget0 = extra ? (4 + n * 13 % 77) * 1000000 : score >= 75 ? (40 + n * 13 % 111) * 1000000 : score >= 45 ? (8 + n * 13 % 23) * 1000000 : (1 + n % 40) * 100000
            // Fresh offers never pay more than the production could afford.
            let budget1: Int = Pr.px(voice ? jsRound(Double(budget0) * 0.4) : budget0)
            let paid: Int = extra || locked > 0 ? rate : min(rate, jsRound(Double(budget1) * (tv ? 0.015 : 0.2)))
            let rating = tv ? "TV-14" : (item[1].string == "Horror" ? "R" : (n % 3 != 0 ? "PG-13" : "PG"))
            return CastingCall(key: key, title: item[0].string, genre: item[1].string,
                job: extra ? table["extras"][n % 5].string : voice ? item[2].string : own ? grown[n % grown.count] : castPart(item[2].string), role: role, rating: rating,
                director: table["directors"][(n + age) % 7].string, studio: table["studios"][n % 5].string,
                part: extra ? table["extras"][n % 5].string : names[actorNameKey(kind,item[0].string)] ?? item[2].string, season: score > 0 ? 2 + n % 8 : 1, script: 30 + n * 23 % 70,
                tier: tier, score: score, episodes: episodes, rate: paid, budget: budget1, voice: voice, fmt: voice ? item[4].string : "")
        }
        return franchiseRows(kind) + normal.filter { r in
            // A film you made in the last four years isn't cast again.
            r.tier == 0 || tv || !(c.actor?.credits.contains { $0.season == nil && $0.title == r.title && age - $0.age <= 4 } ?? false)
        }.filter { r in !tv || !(c.actor?.credits.contains { $0.season != nil && $0.title == r.title } ?? false) }
    }

    func actingParentOdds() -> Int {
        let p = parents
        guard !p.isEmpty else { return 0 }
        if (c.actor?.familyPaid ?? 0) > 0 { return 100 }
        guard yrCount("actingParentNo") < 2 else { return 0 }
        let bond = p.reduce(0) { $0 + $1.close } / p.count
        let wealth = p.reduce(0) { $0 + ($1.wealth ?? 50) } / p.count
        let base = ["poor":35,"middle":65,"rich":90][c.wealth] ?? 65
        let odds = base + (bond - 50) / 5 + (wealth - 50) / 10 - (p.count == 1 ? 4 : 0) - min(9,3 * ppl("sibling").count)
        return min(98,max(20,odds))
    }
    public func actorAction(_ command: String) -> Result {
        act(0) { self.cast(command) }
    }
    private func cast(_ command: String) -> Result {
        let lesson = ["lesson","train","paylesson"].contains(command)
        if childActorActive && !lesson {
            if command == "childQuit" {
                let info = PurchaseInfo(sid:"casting",lid:"",icon:"mask",title:"Step away from acting?",cat:"Acting",desc:"Stop parent-arranged auditions and coaching. You keep your credits and skills; your fan accounts stay supervised until 16.",buttons:[("Stop acting","childQuitConfirm"),("Keep acting","cancel")])
                return Result(m:"",ok:false,ask:info)
            }
            if command == "childQuitConfirm" {
                c.actor?.childActive = false
                return R("You asked your parents to stop arranging acting work.")
            }
            return NO("Your parents manage auditions until adulthood.")
        }
        if c.fugitive, !["lesson","train","paylesson","leave","quit","fire"].contains(command.components(separatedBy: "|")[0]), !command.hasPrefix("contact"), !command.hasPrefix("keep"), !command.hasPrefix("teamFire") {
            return NO("You can't work in front of a camera while you're on the run.")
        }
        guard c.prison == nil, (lesson ? c.age >= 8 : c.age >= 14 && (!c.retired || command.hasPrefix("contact") || command.hasPrefix("keep") || command.hasPrefix("legacy"))) else { return NO("Acting is unavailable right now.") }
        var a = c.actor ?? ActorCareer()
        defer { c.actor = a }
        let parts = command.components(separatedBy: "|"), bold = parts[0] == "readRisk", op = bold ? "read" : parts[0], key = parts.count > 1 ? parts[1] : ""
        let agents = T("CASTING")["agent"], agent = agents[a.agent ?? -1]
        func ask(_ title: String, _ desc: String, _ rows: [(String,String)], _ buttons: [(String,String)], _ cat: String = "Acting", _ meters: [(String,Int)] = []) -> Result {
            var info = PurchaseInfo(sid: "casting", lid: "", icon: "film", title: title, cat: cat, desc: desc, rows: rows, buttons: buttons)
            info.art = ["Acting Classes":"acting_mask","Contract offer":"contract_offer","Film contract":"contract_offer","Box office participation":"box_office_share","Extra":"role_extra","Leave the production?":"quit_production","Publicity stunt":"publicity_stunt","Talent agent search":"agent_search"][title]
            info.meters = meters
            info.noClose = buttons.count > 1 && title != "Talent agents"
            return Result(m: "", ok: false, ask: info)
        }
        if op.hasPrefix("legacy") { return actorLegacyOp(op,&a,ask:ask) }
        if op.hasPrefix("endorse") { return endorsementOp(op,key,&a,ask:ask) }
        if op.hasPrefix("team") { return teamOp(op,key,&a,ask:ask) }
        if op.hasPrefix("universe") { return universeOp(op, key, &a, agent.isNull ? 0 : agent[2].int, ask: ask) }
        if let r = actorDepthOp(op, key, &a, agent.isNull ? 0 : agent[2].int, ask: { rows, title, desc, buttons, cat, meters in ask(title, desc, rows, buttons, cat, meters) }) { return r }
        let searchCost = Pr.px(750), offerAgent = yrCount("agentOffer") - 1
        func profile(_ i: Int, _ signed: Bool) -> Result {
            let x = agents[i], name = x[0].string
            let clients = x[7].array.map { $0.string }.joined(separator:", ")
            return ask(name, signed ? "Your current representative. Ending representation affects future auditions only." : "This agent is interested in representing you.",
                [("Agency",x[1].string),("Age / experience","\(x[5].int) years old · \(x[6].int) in business"),("Clients",clients),("Commission","\(x[2].int)% of acting pay"),("Callback bonus","+\(2 * x[3].int) points")],
                signed ? [("End representation","fire"),("Keep agent","cancel")] : [("Sign with " + name,"sign|\(i)"),("Decline","declineAgent|\(i)")],"Representation",[("Reputation",x[4].int)])
        }
        if op == "agent" {
            if let i = a.agent { return profile(i,true) }
            if offerAgent >= 0 { return profile(offerAgent,false) }
            return ask("Talent agent search","Pay to contact agencies. A search may end without an interested representative.",[("Search fee",Fmt.money(searchCost)),("Searches left",String(max(0,3-yrCount("agentSearch"))))],[("Start search","agentSearch"),("Back","cancel")],"Representation")
        }
        if op == "fire", a.agent != nil {
            a.agent = nil
            return R("You parted ways with \(agent[0].string).", title: "Independent", tone: "")
        }
        if op == "agentSearch", a.agent == nil {
            if offerAgent >= 0 { return profile(offerAgent,false) }
            if yrCount("agentSearch") >= 3 { return NO("No more agent searches this year.") }
            if c.money < searchCost { return R("You need \(Fmt.money(searchCost)) to start a search.",title:"Search unaffordable",tone:"no") }
            c.money -= searchCost; yrBump("agentSearch")
            let f = fame, spoken = speakingCredits(a)
            var eligible = [0]
            if (a.skill >= 45 && spoken >= 1) || (a.skill >= 20 && f >= 25) { eligible.append(1) }
            if a.skill >= 75 && spoken >= 4 && f >= 40 { eligible.append(2) }
            let available = eligible.filter { yrCount("agentSeen\($0)") == 0 }
            guard !available.isEmpty, ch(Double(agentSearchOdds(a)) / 100) else {
                return R("No agency agreed to represent you. The search fee covered outreach, not a signing.",title:"No interested agents",tone:"no")
            }
            let i = f >= 40 ? available.last! : pick(available)!
            yrBump("agentSeen\(i)"); c.yr.uses?["agentOffer"] = i + 1
            return profile(i,false)
        }
        if a.agent == nil, offerAgent >= 0, key == String(offerAgent), ["sign","declineAgent"].contains(op) {
            let x = agents[offerAgent], name = x[0].string
            c.yr.uses?.removeValue(forKey:"agentOffer")
            if op == "declineAgent" { return R("You turned down \(name).",title:"Offer declined",tone:"") }
            a.agent = offerAgent
            return R("You signed with \(name) for \(x[2].int)% of future acting pay.", title: "Representation", tone: "yes")
        }
        if ["sign","declineAgent","agentSearch"].contains(op) { return NO("No agent offer available.") }
        if lesson {
            let cost = Pr.px(150), kid = c.age < 18
            if a.skill >= 100 || yrCount("actingClass") >= 3 { return NO(a.skill >= 100 ? "Your skill is at its peak." : "You've completed three sessions this year.") }
            let par = parents, approved = (a.familyPaid ?? 0) > 0
            let declined = !approved && yrCount("actingParentNo") >= 2, parentPay = kid && op == "train"
            if op == "lesson" {
                let desc = !kid ? "Build your acting skill with a scene coach." : par.isEmpty ? "No parent is available to help pay." : approved ? "Your parents support your acting career and will pay for up to three lessons each year until you turn 18." : declined ? "Your parents have declined to fund more lessons this year." : c.money < cost ? "Ask your parents to support your acting training until you turn 18. They may say no." : "Pay yourself or ask your parents to support your acting training."
                var rows = [("Session",Fmt.money(cost)),("Your money",Fmt.money(max(0,c.money))),("Remaining",String(3-yrCount("actingClass")))]
                if a.skill < 100 { rows.insert(("Skill gain at \(c.age)", learnText(6)), at: 1) }
                if kid { rows.append(("Family spending",Fmt.money(a.familyPaid ?? 0))) }
                var buttons: [(String,String)] = []
                if !kid { buttons.append(("Pay and train","train")) }
                else if c.money >= cost { buttons.append(("Pay for it yourself","paylesson")) }
                if kid && !par.isEmpty && !declined { buttons.append((approved ? "Attend lesson" : "Ask your parents","train")) }
                buttons.append(("Back","cancel"))
                return ask("Acting Classes",desc,rows,buttons,"Mind & Body",[("Acting skill",a.skill)])
            }
            if parentPay {
                if par.isEmpty { return NO("You have no parent available to pay for lessons.") }
                if declined { return NO("Your parents have declined twice this year. Try next year or pay yourself.") }
                if !approved && !ch(Double(actingParentOdds()) / 100) {
                    yrBump("actingParentNo")
                    return R((c.wealth == "poor" ? "Your parents said money is tight." : "Your parents decided not to pay for this class.") + (yrCount("actingParentNo") < 2 ? " You can ask again once this year." : " They will not fund more lessons this year."),title:"Parents said no",tone:"no")
                }
                yrBump("actingParentPaid"); a.familyPaid = (a.familyPaid ?? 0) + cost
            } else {
                if c.money < cost { return NO("You need \(Fmt.money(cost)) to attend.") }
                c.money -= cost
            }
            yrBump("actingClass"); let up = learnTo(&a.skill, 6)
            return R((parentPay ? (approved ? "Your parents paid " : "Your parents agreed to support your acting training until you turn 18 and paid ") : "You paid ") + "\(Fmt.money(cost)) for scene study. " + (up > 0 ? "Acting skill +\(up), now \(a.skill)/100." : Game.learnNone), title: "Acting class")
        }
        if op.hasPrefix("contact:") || op.hasPrefix("contactDo:") {
            let action = String(op.split(separator:":").last ?? "")
            let choices = ["mentor":"Ask for Mentorship","rival":"Declare Rivalry","askout":"On-set Romance","befriend":"Befriend","compliment":"Compliment","talk":"Conversation","gift":"Gift","hookup":"Hook Up","insult":"Insult","rehearse":"Rehearse","spend":"Spend Time"]
            guard let label = choices[action], let i = c.people.firstIndex(where: { $0.id == key }), actorCanContact(c.people[i],action) else { return NO("That interaction is unavailable.") }
            if action == "gift" { return op.hasPrefix("contact:") ? giftPrompt(key) : NO("Choose a gift first.") }
            var p = c.people[i]
            let count = "cast:" + action + ":" + key, cost = 0
            guard yrCount(count) < (action == "rehearse" ? 2 : 1) else { return NO("You've already done this enough this year.") }
            if op.hasPrefix("contact:") { return ask(label,label + " with " + p.first + "?",cost > 0 ? [("Cost",Fmt.money(cost))] : [],[("Go ahead","contactDo:" + action + "|" + key),("Cancel","cancel")],"Industry contact",[("Relationship",p.close)]) }
            guard c.money >= cost else { return NO("You cannot afford that gift.") }
            yrBump(count); c.money -= cost
            let accepted = ["insult","rival"].contains(action) || ch(min(0.98,0.3 + Double(p.close)/115 + (action == "rehearse" ? 0.22 : 0)))
            guard accepted else { p.close = clamp(p.close - 3); c.people[i] = p; return R(p.first + " wasn't interested today.",title:"Not this time",tone:"no") }
            p.close = clamp(p.close + (["mentor":10,"rival":-15,"askout":12,"befriend":12,"compliment":7,"talk":6,"gift":9,"hookup":7,"insult":-15,"rehearse":8,"spend":10][action] ?? 0))
            if ["mentor","rival","befriend","askout"].contains(action) { p.kept = true }
            var taught = 0
            if action == "mentor" { p.actorRelation = "Mentor"; taught = learnTo(&a.skill, 4); a.rep = clamp(actRep(a)+2) }
            if action == "rival" { p.actorRelation = "Rival"; a.rep = clamp(actRep(a)-2) }
            if action == "befriend" { p.rel = "friend"; s.friendsMade += 1 }
            if action == "askout" { p.rel = "partner"; p.met = c.age; p.income = Pr.px(25000 + ri(0,45000)) }
            if action == "rehearse" {
                let increase = p.close >= 50 ? 7 : 4
                if (a.film == nil || projFocus != "film"), var show = a.show { show.perf = clamp(show.perf + increase); show.teamRehearsals = min(6, (show.teamRehearsals ?? 0) + 1); a.show = show }
                else if var film = a.film { film.perf = clamp(film.perf + increase); film.teamRehearsals = min(6, (film.teamRehearsals ?? 0) + 1); a.film = film }
                learnTo(&a.skill, 1)
            }
            c.people[i] = p
            let msg = label + " · " + p.first + ". Relationship \(p.close)/100."
            return R(msg + (action == "mentor" ? (taught > 0 ? " Acting skill +\(taught), standing +2." : " Standing +2.") : "") + (action == "rehearse" ? " Performance \((projFocus == "film" && a.film != nil ? a.film?.perf : a.show?.perf ?? a.film?.perf) ?? 0)/100." : ""),title:label,tone:action == "insult" ? "no" : "yes")
        }
        if op == "keep" {
            guard let i = c.people.firstIndex(where: { $0.id == key && $0.alive && $0.rel == "cast" }) else { return NO("That person is unavailable.") }
            let on = c.people[i].kept != true, first = c.people[i].first
            c.people[i].kept = on; c.people[i].wrapAge = nil; if !on { c.people[i].actorRelation = nil }
            return R(on ? "You and \(first) will stay in touch after the project ends." : "You and \(first) will drift apart once you're not working together.", title: on ? "Staying in touch" : "Out of touch", tone: on ? "yes" : "")
        }
        let castOps = ["view","read","negotiate","take","pass","roll","shareMenu","share1","share3","share5","share10","terms","termPay","termExclusive"]
        if (a.show != nil || a.film != nil) && !(op == "extra" || (!key.isEmpty && castOps.contains(op))) {
            let tv = a.show != nil && (a.film == nil || projFocus != "film")
            var members = (tv ? a.show?.cast : a.film?.cast) ?? []
            ensureActorCast(&members)
            let title = tv ? a.show!.title : a.film!.title, part = tv ? a.show!.part : a.film!.part
            let role = tv ? a.show!.role : a.film!.role, genre = tv ? a.show!.genre : a.film!.genre, studio = tv ? a.show!.studio : a.film!.studio
            var perf = tv ? a.show!.perf : a.film!.perf, pop = tv ? a.show!.pop : (a.film?.pop ?? a.film?.score ?? 0)
            let script = tv ? a.show!.script : a.film!.script
            var awardPrep = (tv ? a.show?.awardPrep : a.film?.awardPrep) ?? 0
            defer {
                if tv { a.show?.cast = members; a.show?.perf = perf; a.show?.pop = pop; a.show?.awardPrep = awardPrep }
                else { a.film?.cast = members; a.film?.perf = perf; a.film?.pop = pop; a.film?.awardPrep = awardPrep }
            }
            let committed = tv ? a.show?.commitment : a.film?.commitment
            let isVoice = !tv && a.film?.voice == true
            if ["commitRole","commitMethod","commitBody","commitStunts"].contains(op) && perf >= 100 { return NO("Your performance can't get any better.") }
            if op == "commitRole" {
                guard committed == nil else { return NO("Already committed to this project.") }
                return ask("Commit to the role","Choose one approach for this production. Demanding preparation comes with trade-offs.",[("Method acting","+12 performance · −8 mood")] + (isVoice ? [] : [("Transformation","+15 performance · −8 health"),("Own stunts","+10 performance · 30% injury risk")]),[("Method acting","commitMethod")] + (isVoice ? [] : [("Body transformation","commitBody"),("Own stunts","commitStunts")]) + [("Never mind","cancel")],"On set",[("Performance",perf)])
            }
            if ["commitMethod","commitBody","commitStunts"].contains(op) {
                guard committed == nil else { return NO("Already committed to this project.") }
                let old = perf; var message = ""
                if op == "commitMethod" { perf = clamp(perf+12); add("mood",-8); message = "You immersed yourself in the role. Mood −8." }
                else if op == "commitBody" { perf = clamp(perf+15); add("health",-8); message = "You worked with the production team on a demanding physical transformation. Health −8." }
                else { perf = clamp(perf+10); let hurt = ch(0.3); if hurt { add("health",-15); add("mood",-5) }; message = hurt ? "You were injured performing a stunt. Health −15, mood −5.":"You completed the stunt safely." }
                if tv { a.show?.commitment = op } else { a.film?.commitment = op }
                return R(message+" Performance +"+String(perf-old)+".",title:"Committed to the role")
            }
            if op == "details" {
                var rows = [("Character",part + " (" + role + ")")]
                if tv, let show = a.show { rows += [("Season",String(show.season)),("Episodes","\(show.episodes) × " + Fmt.money(show.rate)),("Commission","\(show.cut)%")] }
                if !tv, let film = a.film { rows += [("Release age",String(film.year+1)),("Guaranteed fee",Fmt.money(film.rate)),("Box office share","\(film.share)%"),("Commission","\(film.cut)%")] }
                return ask(title,genre + " · " + studio,rows,[("Back","cancel")],tv ? "Television" : "Movie",[("Popularity",pop),("Script quality",script),("Performance",perf),("Cast relationships",actorCastBond(members))])
            }
            if op == "quit" { return ask("Leave the production?","You will forfeit this project's pay and cannot book another role of this type until next year.",[],[("Leave production","leave"),("Stay","cancel")]) }
            if op == "focus", a.show != nil, a.film != nil { projFocus = tv ? "film" : "show"; return R("Now managing " + (tv ? a.film!.title : a.show!.title) + ".") }
            if op == "leave" { var owed = 0; if yrCount(tv ? "screenRoleTV" : "screenRole") == 0 { yrBump(tv ? "screenRoleTV" : "screenRole") }; if (tv ? a.show?.universe : a.film?.universe) == true, let u = a.universe { owed = uOwed(u); c.money -= owed; a.universe?.stage = "left"; a.universe?.last = c.age }; if tv { a.show = nil } else { a.film = nil }; projFocus = nil; a.professional = clamp((a.professional ?? 0)-4); c.actor = a; repAdd(-8); a = c.actor ?? a; return R("You walked away from " + title + "." + (owed > 0 ? " The studio took back \(Fmt.money(owed)) of your signing bonus." : ""),title:"Left the cast") }
            if op == "press", yrCount(projectUseKey("promoTV", tv)) == 0 { return ask("Publicity stunt","Try a random stunt to promote your production. The public may love it or turn against you.",[("Chance it goes well","60%")],[("Do it","promote"),("Cancel","cancel")]) }
            if op == "promote", yrCount(projectUseKey("promoTV", tv)) == 0 {
                yrBump(projectUseKey("promoTV", tv))
                let good = ch(0.6), level = ri(0,2)
                let intensity = ri([15,40,75][level],[39,74,100][level])
                let stories = good ? [
                    ["You surprised a small cinema audience with free popcorn. Fans shared a few cheerful photos.","You handed out handwritten thank-you notes at a fan gathering. The gesture earned warm reactions."],
                    ["You performed an improvised scene in a public plaza. A video of it spread across fan pages.","You served coffee in character at a neighborhood café. The surprise drew enthusiastic local coverage."],
                    ["You staged a surprise charity performance. Clips went viral and viewers praised your generosity.","You led a flash mob celebrating the production. The footage became a sensation online."]
                ] : [
                    ["You wore an extravagant costume to a press appearance. A few reporters mocked the outfit.","You made a confusing promotional joke at a fan event. The audience barely laughed."],
                    ["You staged a fake feud with a co-star for the cameras. Fans called the stunt manipulative.","You interrupted a press interview with a bizarre dance routine. The clip drew widespread ridicule."],
                    ["You announced a fake premiere date as a prank. Angry fans and critics demanded an apology.","You staged a lavish red-carpet entrance and ignored the waiting fans. The footage triggered a major backlash."]
                ]
                let body = pickS(stories[level]) + " The stunt promoted " + title + "."
                let tone = good ? "yes" : "no"
                pop = clamp(pop + (good ? 1 : -1) * max(1,(intensity * (good ? 12 : 10) + 50) / 100))
                publicFameChange((good ? 1 : -1) * max(1, (intensity * (good ? 6 : 8) + 50) / 100))
                return R(body,modal:Modal(kicker:"Acting",title:"Publicity stunt",body:body,tone:tone,meters:[ModalMeter(label:good ? "Positive publicity" : "Negative publicity",value:intensity,tone:tone)],icon:"star"))
            }
            if op == "vlessonPrompt", !tv, a.film?.voice == true {
                let cost = Pr.px(300), left = 2 - yrCount("vlesson")
                return ask("Voice lessons", "Work with a vocal coach on range, accents and breath control for \(title).", [("Cost",Fmt.money(cost)),("Lessons left",String(left))], left > 0 ? [("Take a lesson · " + Fmt.money(cost),"vlesson"),("Back","cancel")] : [("Back","cancel")], "Mind & Body", [("Performance",perf)])
            }
            if op == "vlesson", !tv, a.film?.voice == true {
                let cost = Pr.px(300)
                if yrCount("vlesson") >= 2 { return NO("No voice lessons left this year.") }
                if c.money < cost { return R("You need \(Fmt.money(cost)) for a lesson.", title: "Too expensive", tone: "no") }
                c.money -= cost; yrBump("vlesson"); awardPrep = min(4, awardPrep + 1); perf = clamp(perf + 7); learnTo(&a.skill, 1)
                return R("Your coach worked on your range. Performance is now \(perf)/100.", title: "Voice lesson", tone: "yes")
            }
            if op == "practicePrompt" || op == "developPrompt" {
                let practice = op == "practicePrompt"
                return ask(practice ? "Practice lines" : "Develop your character",practice ? "Set aside time to work through your scenes." : "Study your character's motivations and try a new approach.",[],[("Start",practice ? "practice" : "develop"),("Cancel","cancel")],"On set",[("Performance",perf)])
            }
            if op == "practice", yrCount(projectUseKey("lines", tv)) < 3 {
                yrBump(projectUseKey("lines", tv)); awardPrep = min(4, awardPrep + 1); perf = clamp(perf + 9); learnTo(&a.skill, 1); add("stress", 3)
                return R("You practiced as \(part). Performance is now \(perf)/100. Stress +3.",title:"Lines rehearsed")
            }
            if op == "develop", yrCount(projectUseKey("developTV", tv)) == 0 {
                yrBump(projectUseKey("developTV", tv)); awardPrep = min(4, awardPrep + 1); perf = clamp(perf + 8); add("stress", 3)
                return R("You explored \(part)'s motivations. Performance is now \(perf)/100. Stress +3.",title:"In character")
            }
            return NO("That activity is unavailable or already completed this year.")
        }
        if op == "extra" {
            guard let next = nextExtra(), yrCount("background") < 3 else { return NO("No more background calls this year.") }
            let remaining = castingBoard("extra").filter { yrCount("closed" + $0.key) == 0 }.count
            return ask("Extra", "Find a paid background part on a local film set. Each completed shoot builds your portfolio.", [("Calls left",String(remaining))], [("Search for work","view|" + next.key)])
        }
        guard let r = ["film","tv","voice","extra"].flatMap({ castingBoard($0) }).first(where: { $0.key == key }) else { return NO("That casting call has expired.") }
        if r.tier > 0 && (key.hasPrefix("tv") ? a.film?.exclusive == true : a.show?.exclusive == true) { return NO("Your current project has an exclusivity clause.") }
        if r.tier > 0 && universeExclusive(a, key.hasPrefix("tv")) { return NO(key.hasPrefix("tv") ? "Your franchise contract is exclusive to this studio for television." : "Your franchise contract is exclusive to this studio for films and voice work.") }
        let extra = r.tier == 0, tv = key.hasPrefix("tv"), slot = extra ? "background" : (tv ? "screenRoleTV" : "screenRole")
        guard (extra || (tv ? a.show == nil : a.film == nil)), yrCount(slot) < (extra ? 3 : 1), yrCount("closed" + key) == 0 else { return NO("This casting call is closed.") }
        if r.fr != nil && yrCount("offer" + key) == 0 && yrCount("closed" + key) == 0 {
            var u = c.yr.uses ?? [:]; u["offer" + key] = (agent.isNull ? 0 : agent[2].int) + 1; u["rate" + key] = r.rate; c.yr.uses = u
        }
        let offer = yrCount("offer" + key), cut = offer > 0 ? offer - 1 : agent[2].int
        let gross = r.rate * r.episodes, fee = (gross * cut + 50) / 100, net = gross - fee
        let (fit, reason, callback, book) = castingOdds(a,r)
        if (offer == 0 && !["view","read"].contains(op)) || (extra && bold) { return NO("No offer available.") }
        if !extra && offer == 0 && !reason.isEmpty && op != "view" { return R(reason,title:"More experience needed",tone:"no") }
        let bonus = agent[3].int
        let drags = extra ? [] : castDrags(), need = castNeed(r), wants = ("They want","\(Game.statName[need.stat]!) \(need.level) · yours is \(castStat(need.stat))")
        let odds = reason.isEmpty ? "Callback \(callback)%, then \(book)% to book. A risky read works \(riskOdds(a))% of the time: +20 if it does, −20 if not." + (drags.isEmpty ? "" : " Holding you back: \(drags.joined(separator: ", ")).") : reason
        if op == "read", !extra, offer == 0 {
            if yrCount("reads") >= actorAuditionLimit { return NO("You've used all your auditions this year.") }
            yrBump("reads")
            if !ch(Double(callback)/100) {
                yrBump("closed" + key)
                return R("\(r.studio) passed on your request for \(r.title)." + (bonus == 0 ? " An agent can help you get seen." : ""), title:"No callback",tone:"no")
            }
            let landed = bold && ch(Double(riskOdds(a)) / 100), said = bold ? (landed ? "Your bold read surprised the room. " : "Your bold read confused the room. ") : ""
            if !ch(Double(bold ? max(3, min(95, book + (landed ? 20 : -20))) : book)/100) {
                yrBump("closed" + key)
                let winner = a.rival != nil && r.tier > 1 && ch(0.3) ? a.rival!.name + ", your rival" : "someone else"
                return R((said.isEmpty ? "You auditioned for \(r.title). " : said) + "The part went to \(winner).",title:"Not cast",tone:"no")
            }
            if landed { yrBump("bold" + key) }
            c.yr.uses?["offer" + key] = cut + 1
            c.yr.uses?["rate" + key] = r.rate
        }
        if op == "read", extra, offer == 0 {
            yrBump("extraRead" + key)
            if !ch(Double(extraOdds(a)) / 100) {
                yrBump("closed" + key)
                return R("The background casting team filled the available places.",title:"Not selected",tone:"no")
            }
            c.yr.uses?["offer" + key] = cut + 1
            c.yr.uses?["rate" + key] = r.rate
        }
        let ready = yrCount("offer" + key) > 0
        let payKey = "termPay"+key, exKey = "termExclusive"+key
        if ready && !extra && ["terms","termPay","termExclusive"].contains(op) {
            if op == "termPay" && yrCount(payKey) == 0 { c.yr.uses?[payKey] = ch(max(0.05,Double(actorLeverage(a))/125)) ? 2 : 1 }
            if op == "termExclusive" { if tv ? a.film != nil : a.show != nil { return NO("Finish your other project before agreeing to exclusivity.") }; c.yr.uses?[exKey] = yrCount(exKey) > 0 ? 0 : 1 }
            var buttons: [(String,String)] = []
            if yrCount(payKey) == 0 { buttons.append(("Request pay-or-play","termPay|"+key)) }
            buttons.append((yrCount(exKey)>0 ? "Remove exclusivity":"Add exclusivity","termExclusive|"+key))
            if !tv && yrCount("filmShare"+key) == 0 { buttons.append(("Box office share","shareMenu|"+key)) }
            buttons.append(("Back to contract","view|"+key))
            return ask("Contract terms","Pay-or-play protects your fee if the studio shuts production down. Exclusive work blocks other screen bookings and adds 10% to your fee.",[("Pay-or-play",yrCount(payKey)==2 ? "Agreed":yrCount(payKey)>0 ? "Refused":"Not requested"),("Exclusivity",yrCount(exKey)>0 ? "Included (+10%)":"None")],buttons,"Acting",[("Leverage",actorLeverage(a))])
        }
        let request = extra ? [("Apply for background work","read|" + key),("Back","cancel")] : reason.isEmpty ? [("Play it safe","read|" + key),("Take a risk","readRisk|" + key),("Back","cancel")] : [("Back","cancel")]
        var rate = yrCount(exKey)>0 ? jsRound(Double(r.rate)*1.1):r.rate
        if tv {
            if !ready {
                let rows = [("Character",r.part + " · " + r.role),("Genre",r.genre),wants,("Producer",r.studio + " · " + productionLabel(r)),("Years running",String(r.season - 1)),("Episodes","\(r.episodes) × \(Fmt.money(rate))")]
                return ask(r.title,odds,rows,request,"Television",[("Popularity",r.score),("Script quality",r.script),("Your fit",fit)])
            }
            if op == "negotiate", yrCount("bid" + key) == 0 {
                let won = ch(0.55)
                if !won && ch(0.18) { yrBump("closed" + key); return R("The studio didn't like being pushed and gave the part to someone else.",title:"Offer withdrawn",tone:"no") }
                c.yr.uses?["bid" + key] = won ? 2 : 1
            }
            let bid = yrCount("bid" + key)
            if bid == 2 { rate = (rate * 115 + 50) / 100 }
            let total = rate * r.episodes
            if ["view","read","negotiate"].contains(op) {
                var choices = [("Accept","take|" + key)]
                if bid == 0 { choices.append(("Negotiate","negotiate|" + key)) }
                choices += [("Terms","terms|" + key),("Pass","pass|" + key)]
                let text = bid == 2 ? "They agreed to a 15% raise." : (bid == 1 ? "The studio held its price." : "You got the part! Pay arrives at season end. Asking for more carries an 8% risk of losing it.")
                let rows = [("Show","\(r.title) · Season \(r.season)"),("Role",r.part + " · " + r.role),("Per episode",Fmt.money(rate)),("Episodes",String(r.episodes)),("Agent","\(cut)%"),("Season net",Fmt.money(total - (total * cut + 50) / 100))]
                return ask("Contract offer",text,rows,choices,"Television")
            }
        }
        if !tv && !extra && ready {
            let bidKey = "bid" + key, shareKey = "filmShare" + key, tickets = !["Audiobook","Video game"].contains(r.fmt)
            if op == "negotiate", yrCount(bidKey) == 0 {
                let won = ch(0.55)
                if !won && ch(0.18) { yrBump("closed" + key); return R("The studio didn't like being pushed and gave the part to someone else.",title:"Offer withdrawn",tone:"no") }
                c.yr.uses?[bidKey] = won ? 2 : 1
            }
            if op == "shareMenu", yrCount(shareKey) == 0 {
                return ask(tickets ? "Box office participation" : "Sales participation","Ask for a percentage of worldwide \(tickets ? "ticket " : "")sales, on top of your fee. An unreasonable demand can cost you the role.",[],[("Request 1%","share1|" + key),("Request 3%","share3|" + key),("Request 5%","share5|" + key)] + (bigShare(a, r) ? [("Request 10%","share10|" + key)] : []) + [("Back to contract","view|" + key)],"Movie")
            }
            if ["share1","share3","share5","share10"].contains(op), yrCount(shareKey) == 0, let pct = Int(op.dropFirst(5)) {
                let odds = filmShareOdds(a,r,pct)
                if odds == 0 {
                    yrBump("closed" + key)
                    return R("The producer laughed: ‘You want a slice of our \(tickets ? "box office" : "sales")? We haven't even put your name on the poster.’ They withdrew the offer.",title:"Offer withdrawn",tone:"no")
                }
                c.yr.uses?[shareKey] = ch(Double(odds)/100) ? pct + 1 : 1
            }
            let bid = yrCount(bidKey), decision = yrCount(shareKey), pct = max(0,decision - 1)
            if bid == 2 { rate = (rate * 115 + 50) / 100 }
            if ["view","read","negotiate","shareMenu","share1","share3","share5","share10","terms","termPay","termExclusive"].contains(op) {
                var choices = [("Accept role","take|" + key)]
                if bid == 0 { choices.append(("Negotiate fee","negotiate|" + key)) }
                choices.append(("Terms","terms|" + key))
                choices.append(("Pass","pass|" + key))
                let message = decision == 1 ? "They declined to share \(tickets ? "ticket " : "")sales. The guaranteed fee still stands." : pct > 0 ? "The studio agreed to \(pct)% of worldwide \(tickets ? "ticket " : "")sales." : bid == 2 ? "They agreed to a 15% raise." : bid > 0 ? "The studio held its price." : (tickets ? "Film this year; the contract pays when the film is released next year." : "Record this year; the contract pays when it comes out next year.") + " Asking for more carries an 8% risk of losing the part."
                return ask(tickets ? "Film contract" : "Voice contract",message,[(tickets ? "Film" : r.fmt,r.title + " · " + r.genre),("Role",r.part + " · " + r.role),("Guaranteed fee",Fmt.money(rate)),(tickets ? "Box office share" : "Sales share","\(pct)%"),("Agent commission","\(cut)%")],choices,"Movie")
            }
        }
        if op == "view" || op == "read" {
            var rows = [("Role",Fmt.cap(r.job) + " (\(r.role))"),(tv ? "Series" : "Film",r.title + " · " + r.genre),
                        extra ? ("Rating",r.rating) : wants,("Director",r.director),("Producer",r.studio + (extra ? "" : " · " + productionLabel(r))),("Budget",Fmt.money(r.budget))]
            rows.append(tv ? ("Episodes","\(r.episodes) × " + Fmt.money(r.rate)) : ("Gross pay",Fmt.money(gross)))
            if cut > 0 { rows.append(("Agent (\(cut)%)",Fmt.money(fee))) }
            rows.append(("You keep",Fmt.money(net)))
            let text = extra ? "Join the background cast for a day." : "Film now. This fills your main role for the year."
            let buttons = ready ? [("Accept role","take|" + key),("Pass","pass|" + key),("🎲 Surprise me","roll|" + key)] : request
            return ask(extra ? "Extra role" : (ready ? "You got the part!" : r.title), ready ? text : extra ? "Apply for a day of background work. \(extraOdds(a))% chance of being picked." : odds, rows, buttons, tv ? "Television" : "Movie")
        }
        guard ready, ["pass","take","roll"].contains(op) else { return NO("No offer available.") }
        yrBump("closed" + key)
        if op == "pass" || (op == "roll" && ch(0.5)) { return R("You turned down \(r.title).", title: "Passed", tone: "") }
        yrBump(slot)
        if tv {
            a.show = .init(title:r.title,role:r.role,part:r.part,genre:r.genre,studio:r.studio,year:c.age,season:r.season,rate:rate,episodes:r.episodes,cut:cut,pop:r.score == 0 ? 45 : r.score,script:r.script,perf:startPerf(a,r,key),cast:[])
            var list: [ActorCareer.Member] = []
            if let fid = r.fr, let fo = a.fr?.first(where: { $0.id == fid }) { list = seedActorCast(fo); a.show?.lin = .init(root: fo.root, n: fo.n, ln: fo.ln); a.fr = a.fr?.filter { $0.id != fid } }
            ensureActorCast(&list); a.show?.cast = list; a.show?.payOrPlay = yrCount(payKey)==2; a.show?.exclusive = yrCount(exKey)>0
            c.actor = a; actorLink(true); a = c.actor ?? a
            return R("You play \(r.part) in \(r.title). Practice from the project's page before aging up. You'll earn \(Fmt.money(rate)) per episode for \(r.episodes) episodes at season end.",title:"Contract signed")
        }
        if !extra {
            a.film = .init(title:r.title,role:r.role,part:r.part,genre:r.genre,studio:r.studio,year:c.age,rate:rate,cut:cut,score:r.score,script:r.script,perf:startPerf(a,r,key),fame:fame,budget:r.budget,share:max(0,yrCount("filmShare" + key) - 1),pop:r.score)
            var list: [ActorCareer.Member] = []
            if let fid = r.fr, let fo = a.fr?.first(where: { $0.id == fid }) { list = seedActorCast(fo); a.film?.lin = .init(root: fo.root, n: fo.n, ln: fo.ln); a.fr = a.fr?.filter { $0.id != fid } }
            ensureActorCast(&list); a.film?.cast = list; a.film?.payOrPlay = yrCount(payKey)==2; a.film?.exclusive = yrCount(exKey)>0
            if r.voice { a.film?.voice = true; a.film?.fmt = r.fmt }
            c.actor = a; actorLink(false); a = c.actor ?? a
            return R("You joined \(r.title). Develop your role and rehearse before aging up. The film releases and pays next year.",title:"Contract signed")
        }
        c.money += net
        learnTo(&a.skill, 3)
        actorRecognition(&a, role:r.role, impact:(r.score + a.skill) / 2, net:net)
        a.credits.insert(.init(title: r.title, role: r.role, age: c.age, net: net, perf:a.skill, rate:r.rate, fee:fee, genre:r.genre, part:r.job, studio:r.studio, cut:cut), at: 0)
        let episodes = tv ? " for \(r.episodes) episodes" : ""
        let commission = fee > 0 ? " Your agent earned \(Fmt.money(fee))." : ""
        return R("You played \(r.job) in \(r.title)\(episodes).\(commission) You took home \(Fmt.money(net)).", title: "That's a wrap!", tone: "yes")
    }
}
