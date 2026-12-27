import Foundation

/// Acting career depth: reputation, typecasting, premieres, awards, scandals, franchises, residuals,
/// guild, other work (voice, cameo, reality, stage), fan mail and stalkers, legacy honors.
/// Mirrors the "Acting career depth" block at the end of web/src/work.js.
extension Game {
    static let genreTag: [String: String] = ["Horror":"Horror icon","Comedy":"Comedy favorite","Drama":"Dramatic actor","Sci-fi":"Sci-fi veteran","Romance":"Romantic lead","Action":"Action hero","Thriller":"Thriller regular","Mystery":"Mystery regular","Western":"Western regular","Fantasy":"Fantasy veteran","Adventure":"Adventure regular","Medical":"Medical-drama regular","Crime":"Crime-drama regular","Family":"Family favorite"]
    static let mainRoles: [String] = ["Lead","Supporting","Regular","Recurring"]
    static let skipGenre: [String] = ["Extra","Reality"]

    func actRep(_ a: ActorCareer?) -> Int { a?.rep ?? 60 }
    func repWord(_ v: Int) -> String { v >= 85 ? "Respected" : v >= 65 ? "Solid" : v >= 45 ? "Shaky" : v >= 20 ? "Damaged" : "Blackballed" }
    var blackballed: Bool { actRep(c.actor) < 20 }
    func repAdd(_ n: Int) {
        guard var a = c.actor else { return }
        let was = actRep(a) < 20
        a.rep = clamp(actRep(a) + n); c.actor = a
        if !was && a.rep! < 20 { tell("act", "Your reputation is in ruins. Studios have stopped returning your calls.", h: "Shut out", p: 72, tone: "no") }
    }
    func genreCounts(_ a: ActorCareer?) -> [String: Int] {
        var g: [String: Int] = [:]
        for x in a?.credits ?? [] { if let k = x.genre, !Game.skipGenre.contains(x.role) { g[k, default: 0] += 1 } }
        return g
    }
    func typecast(_ a: ActorCareer?) -> String? {
        let rec: [ActorCareer.Credit] = Array((a?.credits ?? []).filter { $0.genre != nil && !Game.skipGenre.contains($0.role) }.prefix(6))
        if rec.count < 3 { return nil }
        var g: [String: Int] = [:]
        for x in rec { g[x.genre!, default: 0] += 1 }
        guard let top = g.sorted(by: { $0.value != $1.value ? $0.value > $1.value : $0.key < $1.key }).first else { return nil }
        return top.value >= 3 && top.value * 2 >= rec.count ? top.key : nil
    }
    func queueP(_ pd: Pending) { if s.pending != nil { s.pq = (s.pq ?? []) + [pd] } else { s.pending = pd } }
    func opts(_ t: [(String, Bool)]) -> [PChoice] { t.enumerated().map { PChoice(id: $0.offset, text: $0.element.0, ok: $0.element.1) } }
    func opts(_ t: [String]) -> [PChoice] { opts(t.map { ($0, true) }) }
    func buzz(_ n: Int) {
        if var a = c.actor { a.renown = min(100, a.renown + renownGain(a, max(0, jsRound(Double(n) / 2)))); c.actor = a }
        actorFans(max(0, n) * n * 60)
    }
    func cleanPart(_ p: String) -> String { p.hasPrefix("an ") ? String(p.dropFirst(3)) : p.hasPrefix("a ") ? String(p.dropFirst(2)) : p }
    func capFirst(_ t: String) -> String { t.isEmpty ? t : t.prefix(1).uppercased() + t.dropFirst() }
    func uid6() -> String { String((0..<6).map { _ in "abcdefghijklmnopqrstuvwxyz0123456789".randomElement() ?? "a" }) }

    // MARK: Premiere and red carpet
    /// Half of releases get a red carpet, the other half a press tour.
    func releasePrompt(title: String, part: String, role: String, tv: Bool, season: Int, cast: [ActorCareer.Member], annual: Bool) {
        if !annual { premierePrompt(title: title, part: part, role: role, tv: tv, season: season, cast: cast) }
        else if ch(0.5) || !premierePrompt(title: title, part: part, role: role, tv: tv, season: season, cast: cast) { pressTourPrompt(title, tv, tv ? season : 0) }
    }
    @discardableResult func premierePrompt(title: String, part: String, role: String, tv: Bool, season: Int, cast: [ActorCareer.Member]) -> Bool {
        if yrCount("premiere") > 0 || c.prison != nil || c.fugitive || c.retired { return false }
        if !(Game.mainRoles.contains(role) || fame >= 40) { return false }
        if tv && !(season == 1 || role == "Lead") { return false }
        yrBump("premiere")
        var p = Pending(kind: "carpet", title: tv ? season > 1 ? "Season Premiere" : "Series Premiere" : "Film Premiere", cat: "Premiere",
            text: carpetText(carpetPick("arrive", ["t": title]), "q"),
            choices: opts(carpetLabels("ansLabels")))
        p.tone = "yes"; p.step = 1; p.mode = "premiere"
        p.rows = [[tv ? "Series" : "Film", title], ["Your role", capFirst(cleanPart(part)) + " (" + role + ")"]]
        p.ctx = ["t": title, "auto": "1"].merging(releaseRef(tv ? season : 0, cast)) { a, _ in a }
        queueP(p); return true
    }
    /// Text banks live in world.json (`CARPET`). {t} = title, {nm} = awards name.
    func carpetPick(_ key: String, _ vars: [String: String] = [:]) -> String {
        var t = pickS(T("CARPET")[key].strings)
        for (k, v) in vars {
            // "the {t} premiere" already has its article: The Last Dinner reads "the Last Dinner premiere".
            for article in ["The ", "An ", "A "] where v.hasPrefix(article) {
                for the in ["the ", "The "] { t = t.replacingOccurrences(of: "\(the){\(k)}", with: the + v.dropFirst(article.count)) }
                break
            }
            t = t.replacingOccurrences(of: "{\(k)}", with: v)
        }
        return t
    }
    /// One prompt per event: intro + a reporter's question. The arrival look is rolled automatically (`carpetArrival`).
    func carpetText(_ intro: String, _ qKey: String) -> String {
        "\(intro) \(pickS(["A reporter holds out a microphone", "A host leans in with a microphone", "A camera crew blocks your path", "An entertainment reporter catches your eye", "A radio host shouts your name"])): \"\(carpetPick(qKey))\" What do you say?"
    }
    /// The finished project is no longer the active one, so a release prompt remembers which credit and cast it belongs to.
    func releaseRef(_ season: Int, _ cast: [ActorCareer.Member]) -> [String: String] { ["season": String(season), "age": String(c.age), "cast": cast.compactMap { $0.id }.joined(separator: ",")] }
    @discardableResult func creditPop(_ x: [String: String], _ d: Int) -> Int {
        let t = x["t"] ?? "", age = Int(x["age"] ?? "") ?? c.age, season = Int(x["season"] ?? "") ?? 0
        guard var a = c.actor, let n = a.credits.firstIndex(where: { $0.title == t && $0.age == age && ($0.season ?? 0) == season }) else { return 0 }
        var cr = a.credits[n]
        let tv = season > 0, old = (tv ? cr.retention : cr.pop) ?? 0, new = clamp(old + d)
        if tv { cr.retention = new; if a.show?.title == t { a.show?.pop = new } } else { cr.pop = new }
        cr.audience = nil; cr.viewers = nil; cr.audience = cr.audienceScore
        if tv { cr.viewers = cr.averageViewers }
        a.credits[n] = cr; c.actor = a
        return new - old
    }
    func castCloser(_ x: [String: String]?, _ n: Int) {
        for id in (x?["cast"] ?? "").components(separatedBy: ",") { if let ix = c.people.firstIndex(where: { $0.id == id }) { c.people[ix].close = clamp(c.people[ix].close + n) } }
    }
    func carpetArrival(_ x: [String: String]?) {
        let before = fame, u = rnd(); var m = "", d = 3
        if u < 0.4 { d = 2; buzz(3); repAdd(1); m = carpetPick("wave") }
        else if u < 0.7 {
            if ch(0.6) { d = 4; buzz(7); m = carpetPick("fashionHit") } else { d = -3; repAdd(-2); m = carpetPick("fashionMiss") }
        } else {
            buzz(4)
            castCloser(x, 3)
            m = carpetPick("cast")
        }
        publicFameChange(d, before: before); write(m)
    }
    func carpetLabels(_ key: String) -> [String] { pick(T("CARPET")[key].array)?.strings ?? [] }
    func resolveCarpet(_ p: Pending, _ i: Int) {
        let step = p.step ?? 0, mode = p.mode ?? "premiere"
        if step == 1 && p.ctx?["auto"] == "1" { carpetArrival(p.ctx) }
        let before = fame
        if step == 0 {
            var m = "", d = 3
            if i == 3 { publicFameChange(-1, before: before); repAdd(-1); write("You skipped the carpet. Reporters noticed the empty spot."); return }
            else if i == 0 { d = 2; buzz(3); repAdd(1); m = carpetPick("wave") }
            else if i == 1 {
                if ch(0.6) { d = 4; buzz(7); m = carpetPick("fashionHit") }
                else { d = -3; repAdd(-2); m = carpetPick("fashionMiss") }
            } else {
                buzz(4)
                castCloser(p.ctx, 3)
                m = carpetPick("cast")
            }
            publicFameChange(d, before: before); write(m)
            var q = Pending(kind: "carpet", title: "Red Carpet Interview", cat: p.cat,
                text: "\(pickS(["A reporter holds out a microphone", "A host leans in with a microphone", "A camera crew blocks your path", "An entertainment reporter catches your eye", "A radio host shouts your name"])): \"\(carpetPick(mode == "awards" ? "qAward" : "q"))\" What do you say?",
                choices: opts(carpetLabels("ansLabels")))
            q.tone = "yes"; q.step = 1; q.mode = mode; q.ctx = p.ctx
            s.pending = q
            return
        }
        var line = "", b = 0, r = 0, d = 2, pop = false
        if i == 0 { line = carpetPick("ansHumble"); b = 1; r = 2 }
        else if i == 1 {
            if ch(0.7) { line = carpetPick("ansJokeOk"); b = 4; r = 1; d = 4 }
            else { line = carpetPick("ansJokeBad"); r = -2; d = -3 }
        }
        else if i == 2 { line = carpetPick("ansHype"); b = 3; r = 1; pop = true; d = 3 }
        else { r = -4; if ch(0.5) { line = carpetPick("ansGossipOk"); b = 8; d = 5 }
            else { line = carpetPick("ansGossipBad"); d = -8 } }
        buzz(b); repAdd(r)
        if pop { creditPop(p.ctx ?? [:], 4) }
        publicFameChange(d, before: before); write(line)
        if mode == "awards" { awardResolve(p, attend: true); return }
        setVerdict(d > 0 ? "A night to remember" : "Public backlash", d > 0 ? "yes" : "no", nil, kicker: "Premiere", art: "red_carpet")
    }

    // MARK: Awards
    // Competitive nominations and wins, with diminishing returns for repeated career wins.
    func awardTeamwork(_ cast: [ActorCareer.Member], _ perf: Int, _ crit: Int, _ aud: Int, _ teamRehearsals: Int, _ awardPrep: Int) -> Double {
        let bond = max(0, Double(actorCastBond(cast) - 50) / 50)
        let rehearsals = Double(max(0, min(6, teamRehearsals))) / 6
        let prep = Double(max(0, min(4, awardPrep))) / 4
        let quality = min(Double(clamp(perf)), Double(clamp(crit) + clamp(aud)) / 2) / 100
        return min(1, (0.4 * bond + 0.4 * rehearsals + 0.2 * prep) * quality)
    }
    func awardNominationChance(_ kind: String, _ perf: Int, _ crit: Int, _ aud: Int, _ rep: Int, _ publicFame: Int = 0, _ teamwork: Double = 0) -> Double {
        let odds: Double
        if kind == "mine" { let p = 10 + Double(perf - 68) * 0.9 + Double(crit - 75) * 0.35 + Double(aud - 65) * 0.18; odds = 0.4 * (p + Double(rep) * 0.03 + Double(clamp(publicFame)) * 0.08 + 8 * max(0, min(1, teamwork))) }
        else if kind == "show" { odds = 8 + Double(crit - 75) * 0.85 + Double(aud - 65) * 0.45 }
        else { odds = 6 + Double(crit - 75) * 0.2 + Double(aud - 65) * 0.1 }
        return max(0, min(kind == "mine" ? 36 : kind == "show" ? 35 : 10, odds)) / 100
    }
    func awardBaseOdds(_ kind: String, _ perf: Int, _ crit: Int, _ aud: Int, _ rep: Int, _ publicFame: Int = 0, _ teamwork: Double = 0) -> Int {
        let odds: Double
        if kind == "mine" { odds = 7 + Double(perf - 68) * 0.55 + Double(crit - 75) * 0.28 + Double(rep) * 0.035 + Double(clamp(publicFame)) * 0.04 + 5 * max(0, min(1, teamwork)) }
        else if kind == "show" { odds = 8 + Double(crit - 75) * 0.65 + Double(aud - 65) * 0.3 }
        else { odds = 12 }
        return max(1, min(kind == "co" ? 15 : kind == "mine" ? 44 : 35, jsRound(odds)))
    }
    func awardWinChance(_ base: Int, _ kind: String, _ priorWins: Int, _ attend: Bool) -> Double {
        let odds = max(0, min(kind == "co" ? 15 : kind == "mine" ? 44 : 35, base)) + (attend && kind == "mine" ? 3 : 0)
        let taper = kind == "co" ? 1.0 : max(0.25, pow(0.85, Double(max(0, priorWins - 2))))
        return Double(odds) * taper / 100
    }
    func awardCheck(title: String, role: String, perf: Int, cast: [ActorCareer.Member], tv: Bool, credit: ActorCareer.Credit, teamRehearsals: Int = 0, awardPrep: Int = 0) {
        let crit: Int = credit.critical ?? 0, aud: Int = credit.audienceScore ?? 0, rep0 = actRep(c.actor), publicFame = fame
        if crit < 75 || aud < 65 || c.prison != nil || c.fugitive || c.retired { return }
        let ref = releaseRef(credit.season ?? 0, cast)["cast"] ?? ""
        func nom(_ cat: String, _ kind: String, _ who: String = "", _ id: String = "") -> ActorCareer.Nom { .init(cat: cat, kind: kind, who: who, odds: odds(kind), title: title, tv: tv, id: id, season: credit.season ?? 0, cast: ref) }
        var noms: [ActorCareer.Nom] = []
        let teamwork = awardTeamwork(cast, perf, crit, aud, teamRehearsals, awardPrep)
        func nominate(_ kind: String) -> Bool { ch(awardNominationChance(kind, perf, crit, aud, rep0, publicFame, teamwork)) }
        func odds(_ kind: String) -> Int { awardBaseOdds(kind, perf, crit, aud, rep0, publicFame, teamwork) }
        if nominate("show") { noms.append(nom(tv ? seriesCat(credit.genre ?? "", false) : "Best Picture", "show")) }
        if Game.mainRoles.contains(role) && perf >= 75 && crit >= 75 && nominate("mine") {
            let lead: Bool = role == "Lead" || role == "Regular"
            noms.append(nom(actCat(lead, c.g, tv), "mine"))
        }
        let co: [ActorCareer.Member] = Array(cast.filter { Game.mainRoles.contains($0.role) && !$0.name.isEmpty && $0.role != role && person($0.id ?? "")?.alive == true }.prefix(2))
        for m in co where nominate("co") {
            let lead: Bool = m.role == "Lead" || m.role == "Regular"
            noms.append(nom(actCat(lead, person(m.id ?? "")?.g ?? "", tv), "co", m.name, m.id ?? ""))
        }
        // Everything waits for the one ceremony of the year.
        if !noms.isEmpty, var a = c.actor { awardAdd(&a, noms); c.actor = a }
    }
    func awardResolve(_ p: Pending, attend: Bool, shot: Bool = false, camp: Bool = false) {
        guard let x = p.ctx else { return }
        let noms = nomsIn(x), priorWins = (c.actor?.awards ?? []).filter { $0.won && $0.minor != true }.count
        // The rival is the one from the career you're nominated for.
        let byDir = c.dir?.rival != nil && !noms.contains { $0.side != "dir" }, rival = byDir ? c.dir?.rival : c.actor?.rival
        func score(_ yours: Bool) { if byDir { if yours { c.dir?.rival?.l += 1 } else { c.dir?.rival?.w += 1 } } else if yours { c.actor?.rival?.l += 1 } else { c.actor?.rival?.w += 1 } }
        var wins = 0, myWin = false, toRival = false, lines: [[String]] = [], hot: [String: Int] = [:], res: [(n: ActorCareer.Nom, win: Bool)] = []
        if camp { c.money -= Int(x["fee"] ?? "") ?? 0 }
        // The nights run in order, and winning early makes you the favorite later.
        for n in awardNights(noms).flatMap({ $0.1 }) {
            let t = n.title, nm = n.nm ?? "", minor = n.minor == true, dir = n.side == "dir" && c.dir != nil, key = n.cat + t
            if n.kind == "worst" {
                let win = ch(0.55)
                c.dir?.awards.append(DirAward(title: t, cat: n.cat, age: c.age, won: false, kind: "worst", nm: nm, minor: true, worst: win))
                res.append((n, win)); lines.append([win ? "WON" : "Lost", n.cat + " (you)"]); continue
            }
            let edge = Double(n.kind == "co" ? 0 : min(8, (hot[key] ?? 0) * 3) + (camp ? 5 : 0)), odds: Double
            if dir {
                let prior = (c.dir?.awards ?? []).filter { $0.won && $0.minor != true && $0.kind == n.kind }.count
                odds = min(0.5, (dirWinOdds(n.odds, prior) + edge + (attend && n.kind == "mine" ? 3 : 0)) / 100)
            } else { odds = awardWinChance(n.odds, n.kind, priorWins, attend) + edge / 100 }
            let win = ch(odds)
            if win { wins += 1; hot[key, default: 0] += 1 }
            var who = n.kind == "show" || dir && ["write", "tech"].contains(n.kind) ? t : n.kind == "mine" ? "you" : n.who
            func lose(_ p: Double) { if let r = rival, !toRival, ch(p) { toRival = true; score(false); who += ", to " + r.name } }
            if dir {
                dirAwardWon(n, win)
                if n.kind == "mine" && !minor { if win { myWin = true } else { lose(0.5) } }
            } else if n.kind == "mine" {
                c.actor?.awards = (c.actor?.awards ?? []) + [.init(title: t, cat: n.cat, nm: nm, age: c.age, won: win, mine: true, minor: minor ? true : nil)]
                repAdd(minor ? (win ? 1 : 0) : win ? 6 : 2)
                if var a = c.actor { a.renown = min(100, a.renown + renownGain(a, minor ? (win ? 1 : 0) : win ? 5 : 2)); c.actor = a }
                if win && !minor { myWin = true; buzz(8); score(true) } else if !win && !minor { lose(0.6) }
            } else if n.kind == "show" {
                c.actor?.awards = (c.actor?.awards ?? []) + [.init(title: t, cat: n.cat, nm: nm, age: c.age, won: win, mine: false, minor: minor ? true : nil)]
                if win && !minor { repAdd(2); buzz(4) }
            }
            if !dir, let ix = c.actor?.credits.firstIndex(where: { $0.title == t && $0.age == c.age }), var cr = c.actor?.credits[ix] { cr.noms = (cr.noms ?? 0) + 1; cr.wins = (cr.wins ?? 0) + (win ? 1 : 0); c.actor?.credits[ix] = cr }
            res.append((n, win)); lines.append([win ? "WON" : "Lost", n.cat + " (" + who + ")"])
        }
        let short = awardShort(noms), big = res.filter { $0.win && $0.n.minor != true }, count = noms.filter { $0.kind != "worst" }.count, won = "\(wins) win\(wins == 1 ? "" : "s")"
        if short { write("The \(noms.first?.nm ?? "awards"): \(noms.count) nomination\(noms.count > 1 ? "s" : ""), \(won). " + lines.map { $0[0] + ": " + $0[1] }.joined(separator: ". ") + ".") }
        else {
            let names: [String] = big.prefix(3).map { $0.n.cat + ($0.n.kind == "co" ? " for " + $0.n.who : "") }
            let best = big.isEmpty ? "" : " The \(big[0].n.nm ?? "") went well: " + names.joined(separator: ", ") + "."
            let beaten = toRival ? " \(rival?.name ?? "Your rival") beat you to the big one." : ""
            write("Awards season: \(count) nominations, \(won)." + best + beaten)
        }
        if attend { for id in Set(res.filter { $0.n.side == "dir" && !$0.n.id.isEmpty }.map { $0.n.id }) where person(id) != nil { closer(id, 4) } }
        if res.contains(where: { $0.n.side == "dir" }) { add("mood", myWin ? 8 : wins > 0 ? 4 : -2) }
        if shot {
            add("mood", myWin ? 6 : -8)
            if !myWin { write(toRival ? (rival?.name ?? "Your rival") + " thanked you by name from the stage." : "Your remark about \(x["rival"] ?? "your rival") aged badly.") }
        }
        let rows: [[String]] = short ? lines : awardNights(noms).map { nm, L in
            let w = res.filter { r in r.win && r.n.nm == nm }.map { $0.n }
            return [awardName(nm), w.isEmpty ? "No wins" : "WON " + awardList(w)]
        }
        setVerdict(wins > 0 ? "And the winner is..." : toRival ? "Your rival won" : "Not this time", wins > 0 ? "yes" : "no", rows, kicker: "Awards", art: "award_trophy")
        // A speech is a treat, not a chore: never two years running.
        if myWin && attend && (c.spoke == nil || c.age - c.spoke! >= 3) {
            c.spoke = c.age
            verdict = nil; verdictRows = nil; verdictMeters = []; verdictArt = nil; verdictKicker = nil
            var q = Pending(kind: "award", title: "Acceptance Speech", cat: "Awards", text: carpetPick("speech"),
                choices: opts(["Give the speech"]))
            q.tone = "yes"; q.step = 2; q.ctx = x; q.rows = rows
            s.pending = q
        }
    }
    func resolveAward(_ p: Pending, _ i: Int) {
        if (p.step ?? 0) == 0 {
            if i == 2 { publicFameChange(4); repAdd(-4); if c.actor == nil { dirRep(-4) } }
            awardResolve(p, attend: i != 1, shot: i == 2, camp: i == 3)
            return
        }
        let before = fame
        let sl: [Int] = p.sl ?? [50, 50, 50], g = sl[0], l = sl[1], sm = sl[2]
        let lenAdj: Int = l >= 80 ? -3 : l <= 15 ? -2 : (l >= 30 && l <= 70 ? 2 : 0)
        var rp: Int = jsRound(Double(g - 50) / 20 - Double(max(0, sm - 50)) / 12) + lenAdj
        var b: Int = 3 + jsRound(Double(sm) / 25) + (g >= 70 ? 1 : 0) + (l >= 80 || l <= 15 ? -1 : 0)
        let viral: Bool = sm >= 70 && ch(0.5)
        if viral { rp -= 3; b += 3 }
        let gw: String = g >= 70 ? "thanked everyone from your agent to the caterers" : g <= 30 ? "barely thanked anyone" : "thanked the people who mattered"
        let lw: String = l >= 80 ? "rambled until the orchestra played you off" : l <= 15 ? "kept it to a single sentence" : (l >= 30 && l <= 70 ? "kept it a perfect length" : (l > 70 ? "ran a little long" : "kept it brief"))
        let sw: String = sm >= 70 ? "swaggered and reminded the room you deserved it" : sm <= 25 ? "stayed modest" : "sounded confident"
        buzz(max(1, b)); repAdd(rp); if c.actor == nil { dirRep(Double(rp)) }; publicFameChange(rp < 0 ? -min(10, 2 - rp) : min(6, rp + 1), before: before)
        write("You \(gw), \(lw) and \(sw)." + (viral ? " Clips of your speech went viral, and not everyone loved it." : rp >= 2 ? " The room loved it." : rp <= -2 ? " It landed badly." : ""))
        setVerdict(rp >= 0 ? "Standing ovation" : "Mixed reviews", rp >= 0 ? "yes" : "no", nil, kicker: "Awards", art: "award_trophy", meters: [ModalMeter(label: "Gratitude", value: g, tone: "intensity"), ModalMeter(label: "Length", value: l, tone: "intensity"), ModalMeter(label: "Smugness", value: sm, tone: "intensity")])
    }

    // MARK: Scandals
    static let scandals: [[String]] = [["A Tabloid Photo","A photographer caught you leaving a club at 3 a.m., the night before a shoot."],["Difficult on Set","A trade paper reports you showed up hours late and clashed with the director."],["Leaked Message","A private message you wrote about a co-star leaked online."],["Public Meltdown","A video of you shouting at a fan outside a restaurant went viral."],["Contract Dispute","Word is you walked off a set over a contract fight. Studios are whispering."]]
    func scandalCheck() {
        guard let a = c.actor, c.age >= 18, c.prison == nil, !c.fugitive, !c.retired else { return }
        // Only working actors and lasting stars are worth a headline.
        let recent = a.credits.contains { $0.role != "Extra" && c.age - $0.age <= 5 }
        guard a.show != nil || a.film != nil || recent || (fame >= 40 && speakingCredits(a) > 0) else { return }
        var odds = 0.03
        if (a.professional ?? 0) < 15 { odds += 0.04 }
        if fame >= 40 { odds += 0.02 }
        if !ch(odds) { return }
        let sc: [String] = Game.scandals[ri(0, Game.scandals.count - 1)], cost = Pr.px(25000)
        var p = Pending(kind: "scandal", title: sc[0], cat: "Scandal", text: sc[1] + " The studios are watching how you react.",
            choices: opts([("Apologize publicly", true), ("Deny everything", true), ("Lay low", true), ("Hire a PR firm (\(Fmt.money(cost)))", c.money >= cost)]))
        p.tone = "no"; p.ctx = ["cost": String(cost)]; p.meters = [PMeter(label: "Industry standing", value: actRep(a)), PMeter(label: "Fame", value: fame)]
        queueP(p)
    }
    func resolveScandal(_ p: Pending, _ i: Int) {
        let before = fame; var d = 2
        if i == 0 { d = -2; repAdd(-3); write((p.mode == "auto" ? "An apology went out in your name." : "You apologized publicly.") + " The story faded quickly.") }
        else if i == 1 {
            if ch(0.5) { d = 1; repAdd(-1); write("You denied it, and it blew over.") }
            else { d = -16; repAdd(-14); actorFans(-20000); write("You denied it, then proof surfaced. The backlash was brutal.") }
        } else if i == 2 {
            if ch(0.5) { d = -1; repAdd(-1); write("You laid low, and the story ran out of air within a week.") }
            else { d = -8; repAdd(-8); write("You laid low and let the story run. It hurt your name.") }
        }
        else { d = 3; c.money -= Int(p.ctx?["cost"] ?? "0") ?? 0; repAdd(-1); write("The PR firm spun the story. Barely a ripple.") }
        let r = actRep(c.actor)
        publicFameChange(d < 0 ? min(0,d+teamBonus(c.actor,"publicist")) : d, before: before); endorsementScandal(d)
        if d <= -7 { bizFallout(-10, -8, "The scandal around you spilled over to ") }
        setVerdict("The dust settles", d > 0 ? "yes" : "no", [["Industry standing", "\(r) (\(repWord(r)))"]], kicker: "Scandal", art: "paparazzi")
    }

    // MARK: Franchises: sequels, spin-offs, reboots
    func franchiseCheck(_ credit: inout ActorCareer.Credit, title: String, role: String, part: String, genre: String, studio: String, rate: Int, budget: Int, cast: [ActorCareer.Member], lin: ActorCareer.Lin?, tv: Bool, voice: Bool = false, fmt: String = "") {
        guard var a = c.actor else { return }
        var fr: [ActorCareer.Franchise] = a.fr ?? []
        let hit: Bool = tv ? ((credit.retention ?? 0) >= 85 && (credit.impact ?? 0) >= 80) : ((credit.box ?? 0) * 2 >= (credit.budget ?? 0) * 5 && (credit.pop ?? 0) >= 78 && (credit.critical ?? 0) >= 60)
        if tv { credit.hit = hit; credit.lin = lin ?? .init(root: title, n: 1, ln: uid6()); return }
        if !hit { return }
        credit.hit = true
        let root: String = lin?.root ?? title, n: Int = (lin?.n ?? 1) + 1, ln: String = lin?.ln ?? uid6()
        credit.lin = .init(root: root, n: n - 1, ln: ln)
        let members: [ActorCareer.Member] = cast.filter { m in m.id != nil && (person(m.id!)?.alive ?? false) }
        let bud: Int = Int(Double(budget > 0 ? budget : Pr.px(ri(40, 120) * 1_000_000)) * 1.5)
        func make(_ kind: String, _ ttl: String, _ rl: String, _ rt: Int, _ nn: Int) -> ActorCareer.Franchise {
            .init(id: uid6(), kind: kind, title: ttl, genre: genre, studio: studio, part: part, role: rl, root: root, ln: ln, tv: tv, n: nn, score: 85, script: 60 + ri(0, 30), exp: c.age, rate: rt, budget: bud, eps: tv ? [8, 10, 12][ri(0, 2)] : 1, cast: members, voice: voice, fmt: fmt)
        }
        let baseRate: Int = comebackRate(Double(rate) * 1.35, role, tv)
        if fr.count < 2 && (tv ? ch(0.35) : ch(0.5)) && n <= 5 { fr.append(make("sequel", tv ? root + " (New Chapter)" : root + " \(n)", role, baseRate, n)) }
        if role == "Supporting" || role == "Recurring", fr.count < 2, ch(0.2) { fr.append(make("spinoff", root + ": " + capFirst(cleanPart(part)), tv ? "Regular" : "Lead", comebackRate(Double(rate) * 1.8, "Lead", tv), 1)) }
        let fresh = fr.filter { $0.ln == ln && $0.exp == c.age }
        a.fr = fr; c.actor = a
        if !fresh.isEmpty { tell("act", "Studio buzz: " + fresh.map { $0.title }.joined(separator: " and ") + (fresh.count > 1 ? " are" : " is") + " in development, and they want you back. The part goes to someone else if you don't sign this year.", h: "They want you back", p: 55, tone: "yes", offer: true) }
    }
    /// Studios bringing you back pay close to what you are worth today, not what you earned years ago.
    func comebackRate(_ old: Double, _ role: String, _ tv: Bool) -> Int {
        let base = Double(Pr.px(["Lead","Regular"].contains(role) ? 16000 : 5000))
        let now: Double = base * 10 * Double(actorRatePercent) / 100 * (tv ? 0.06 : 0.9)
        return jsRound(min(max(old, 0.8 * now), 1.5 * now))
    }
    func tvRoot(_ title: String, _ lin: ActorCareer.Lin?) -> String { (lin?.root ?? title).lowercased().trimmingCharacters(in: .whitespacesAndNewlines) }
    func validTVOffers(_ a: ActorCareer) -> [ActorCareer.Franchise] {
        var seen = Set<String>()
        let played = Set(a.credits.map { $0.title.lowercased() })
        return (a.fr ?? []).filter { f in
            if !f.tv { return true }
            let k = tvRoot(f.root, nil)
            let last = a.credits.filter { $0.season != nil && tvRoot($0.title, $0.lin) == k }.map { $0.age }.max() ?? -100
            if c.age > f.exp || f.exp - last < 5 || played.contains(f.title.lowercased()) || seen.contains(k) { return false }
            if let show = a.show, tvRoot(show.title, show.lin) == k { return false }
            seen.insert(k); return true
        }
    }
    func tvFranchiseCheck() {
        guard var a = c.actor else { return }
        var ages = a.tvFrAge ?? [:], titles = a.tvFrTitles ?? []
        for f in a.fr ?? [] where f.tv {
            let k = tvRoot(f.root, nil); ages[k] = max(ages[k] ?? -100, f.exp)
            if !titles.contains(f.title) { titles.append(f.title) }
        }
        a.tvFrAge = ages; a.tvFrTitles = titles; a.fr = validTVOffers(a); c.actor = a
        if actorAway || a.show != nil || a.film != nil || (a.fr ?? []).contains(where: { $0.tv }) || a.tvFrRoll == c.age { return }
        a.tvFrRoll = c.age; c.actor = a
        var latest: [String:ActorCareer.Credit] = [:], hits = Set<String>(), order: [String] = []
        for x in a.credits where x.season != nil {
            let k = tvRoot(x.title, x.lin)
            if latest[k] == nil { order.append(k) }
            if latest[k] == nil || x.age > latest[k]!.age { latest[k] = x }
            if x.hit == true || ((x.retention ?? 0) >= 85 && (x.impact ?? 0) >= 80) { hits.insert(k) }
        }
        let eligible = order.filter { k in
            guard let x = latest[k], hits.contains(k), c.age - x.age >= 5, c.age - (ages[k] ?? -100) >= 5 else { return false }
            if let show = a.show, tvRoot(show.title, show.lin) == k { return false }
            return true
        }
        guard !eligible.isEmpty, ch(0.10) else { return }
        let k = pickS(eligible), x = latest[k]!, root = x.lin?.root ?? x.title
        let kind = c.age - x.age >= 12 && ch(0.35) ? "reboot" : ((x.role == "Recurring" || x.role == "Supporting") && ch(0.25) ? "spinoff" : "sequel")
        let base = kind == "reboot" ? root + " (Reboot)" : kind == "spinoff" ? root + ": " + capFirst(cleanPart(x.part ?? "the next generation")) : root + " (New Chapter)"
        let used = Set((a.credits.map { $0.title } + titles + (a.fr ?? []).map { $0.title }).map { $0.lowercased() })
        var title = base, n = 2
        while used.contains(title.lowercased()) { title = base + " " + String(n); n += 1 }
        titles.append(title); ages[k] = c.age; a.tvFrTitles = titles; a.tvFrAge = ages
        let rate = comebackRate(Double(x.rate ?? (x.net > 0 ? x.net : 50000)) * (kind == "spinoff" ? 1.8 : 1.35), kind == "spinoff" ? "Regular" : x.role, true)
        var fr = a.fr ?? []
        fr.append(.init(id: uid6(), kind: kind, title: title, genre: x.genre ?? "Drama", studio: x.studio ?? "Kite & Key", part: x.part ?? "a returning veteran", role: kind == "spinoff" ? "Regular" : x.role, root: root, ln: x.lin?.ln ?? uid6(), tv: true, n: (x.lin?.n ?? 1) + 1, score: 85, script: 60 + ri(0,30), exp: c.age, rate: rate, budget: Pr.px(ri(40,120) * 1_500_000), eps: [8,10,12][ri(0,2)], cast: []))
        a.fr = fr; c.actor = a
        tell("act", "Studio buzz: " + title + " is in development, and they want you back. The part goes to someone else if you don't sign this year.", h: "They want you back", p: 55, tone: "yes", offer: true)
        if let f = (c.actor?.fr ?? []).last { rebootPrompt(f) }
    }
    /// A studio approaches a free actor like a casting offer: studio, role, pay and commission, with Accept / Review / Decline.
    var actorAway: Bool { c.prison != nil || c.fugitive || c.retired || blackballed }
    /// Why this offer can't be signed right now, or nil if it can.
    func offerBlock(_ f: ActorCareer.Franchise) -> String? {
        let a = c.actor
        if f.tv { return a?.film?.exclusive == true ? "Your film contract is exclusive" : universeExclusive(a, true) ? "Your franchise contract is exclusive" : nil }
        if a?.show?.exclusive == true { return "Your show's contract is exclusive" }
        return universeExclusive(a) ? "Your franchise contract is exclusive" : nil
    }
    func rebootPrompt(_ f: ActorCareer.Franchise) {
        if actorAway || f.notified == true || s.pending?.kind == "reboot" || (s.pq ?? []).contains(where: { $0.kind == "reboot" }) { return }
        if let i = c.actor?.fr?.firstIndex(where: { $0.id == f.id }) { c.actor?.fr?[i].notified = true }
        let a = c.actor ?? ActorCareer(), agent = T("CASTING")["agent"][a.agent ?? -1], cut = agent.isNull ? 0 : agent[2].int
        let gross = f.tv ? f.rate * f.eps : f.rate, fee = (gross * cut + 50) / 100
        let block = offerBlock(f)
        let what = f.kind == "reboot" ? "rebooting" : f.kind == "spinoff" ? "developing a spin-off of" : "making a new chapter of"
        var p = Pending(kind: "reboot", title: f.title, cat: "Acting", text: f.studio + " is " + what + " " + f.root + ", a project you were part of, and they want you back as " + capFirst(cleanPart(f.part)) + ". " + (block.map { $0 + ", so you can't sign yet. The offer stays on your casting board this year." } ?? "Here are the terms."),
            choices: opts([("Accept the role", block == nil), ("Review the contract", true), ("Decline", true)]))
        p.tone = "yes"; p.ctx = ["id": f.id]
        p.rows = [["Studio", f.studio], ["Role", capFirst(cleanPart(f.part)) + " (" + f.role + ")"], [f.tv ? "Per episode" : "Guaranteed fee", Fmt.money(f.rate)]]
            + (f.tv ? [["Episodes", String(f.eps)]] : [["Box office share", "Ask at contract"]])
            + [["Agent (\(cut)%)", Fmt.money(fee)], ["You keep", Fmt.money(gross - fee)]]
        p.meters = [PMeter(label: "Script quality", value: f.script)]
        queueP(p)
    }
    func resolveReboot(_ p: Pending, _ i: Int) {
        guard var a = c.actor, let id = p.ctx?["id"], let f = (a.fr ?? []).first(where: { $0.id == id }) else { return }
        if i == 2 { a.fr = (a.fr ?? []).filter { $0.id != id }; c.actor = a; write("You turned down " + f.title + "."); return }
        if i == 1 { tell("act", (p.mode == "auto" ? f.title + " is waiting" : "You asked to see the contract for " + f.title + ". It is") + " on your casting board this year.", h: "They want you back", p: 55, tone: "yes"); return }
        let key = (f.tv ? "tv" : f.voice == true ? "voice" : "film") + String(c.age) + "-fr" + f.id
        _ = actorAction("view|" + key)
        let r = actorAction("take|" + key)
        write(r.ok ? "You signed on for " + f.title + "." : "You couldn't sign on for " + f.title + " yet. " + r.m + " The offer stays on your casting board this year.")
    }
    func rebootCheck() {
        guard var a = c.actor else { return }
        if actorAway || a.show != nil || a.film != nil || (a.rbN ?? 0) >= 2 || (a.rbAge != nil && c.age - a.rbAge! < 15) || !(a.fr ?? []).isEmpty { return }
        for ix in a.credits.indices {
            let x = a.credits[ix]
            if x.hit == true && x.reb != true && x.season == nil && c.age - x.age >= 12 && Game.mainRoles.contains(x.role) && ch(0.04) {
                a.credits[ix].reb = true; a.rbN = (a.rbN ?? 0) + 1; a.rbAge = c.age
                let root: String = x.lin?.root ?? x.title
                let rt: Int = comebackRate(Double(x.rate ?? (x.net > 0 ? x.net : 50000)) * 2, "Supporting", false)
                var fr: [ActorCareer.Franchise] = a.fr ?? []
                fr.append(.init(id: uid6(), kind: "reboot", title: root + " (Reboot)", genre: x.genre ?? "Drama", studio: x.studio ?? "Kite & Key", part: x.part ?? "a returning veteran", role: "Supporting", root: root, ln: x.lin?.ln ?? uid6(), tv: false, n: 1, score: 88, script: 70 + ri(0, 20), exp: c.age, rate: rt, budget: Pr.px(ri(60, 160) * 1_000_000), eps: 1, cast: []))
                a.fr = fr; c.actor = a
                write("A studio is rebooting \(root) and wants you back as a veteran.")
                if let f = (c.actor?.fr ?? []).last { rebootPrompt(f) }
                return
            }
        }
    }
    func franchiseRows(_ kind: String) -> [CastingCall] {
        guard let a = c.actor, a.fr != nil, !blackballed, kind != "extra" else { return [] }
        let tv = kind == "tv"
        return validTVOffers(a).filter { $0.tv == tv && ($0.voice == true) == (kind == "voice") && c.age <= $0.exp }.map { f -> CastingCall in
            let tier: Int = (f.role == "Lead" || f.role == "Regular") ? 3 : 2
            return CastingCall(key: "\(kind)\(c.age)-fr\(f.id)", title: f.title, genre: f.genre, job: f.part, role: f.role, rating: tv ? "TV-14" : "PG-13",
                director: pickS(T("CASTING")["directors"].array.map { $0.string }), studio: f.studio, part: capFirst(cleanPart(f.part)), season: 1, script: f.script,
                tier: tier, score: f.score, episodes: f.eps, rate: f.rate, budget: f.budget, fr: f.id, voice: f.voice == true, fmt: f.fmt ?? "")
        }
    }
    func seedActorCast(_ fr: ActorCareer.Franchise) -> [ActorCareer.Member] {
        let old: [ActorCareer.Member] = fr.cast.filter { m in m.id != nil && (person(m.id!)?.alive ?? false) }
        return old + [ActorCareer.Member(name: "", role: "Supporting", bond: ri(30, 55)), ActorCareer.Member(name: "", role: "Extra", bond: ri(30, 55))]
    }

    // MARK: Yearly tick: residuals, dues, pension, reputation drift, scandals, reboots, honors
    public var childActorActive: Bool { c.actor?.childActive == true && c.age < 18 }
    public var parentSocial: Bool { c.actor?.childStarted == true && c.age < 16 }
    @discardableResult func childActorOffer(_ force: Bool = false) -> Bool {
        guard c.alive, c.prison == nil, (6...8).contains(c.age), !parents.isEmpty,
              c.actor?.childOffered != true, s.pending == nil, force || ch(0.005) else { return false }
        var a = c.actor ?? ActorCareer(); a.childOffered = true; c.actor = a
        s.pending = Pending(kind:"childactor",id:"childactor",title:"A Shot at the Screen",cat:"Acting",text:"Your parents think you have a talent for performing. They want to arrange coaching, auditions and fan accounts for you. They'll keep 70% of your acting pay for managing your career.",choices:opts(["Give acting a try","I'd rather not"]))
        return true
    }
    func resolveChildActor(_ i: Int) {
        guard i == 0, var a = c.actor else { write("You decided not to pursue acting as a child."); return }
        a.childActive = true; a.childStarted = true; a.familyPaid = max(1,a.familyPaid ?? 0); a.skill = clamp(a.skill+4); c.actor = a
        socEnsure()
        for pid in ["instagram","youtube"] where socAcc(pid) == nil { var acc = SocialAccount(); acc.f = ri(15,60); c.social.acc?[pid] = acc }
        _ = socHandle(); c.social.followers = socTotal()
        write("Your parents enrolled you in acting coaching and opened two supervised fan accounts. They will manage your social media until age 16.")
    }
    func childActorYear() {
        guard var a = c.actor, a.childStarted == true else { return }
        if c.age == 16 { tell("act", "Your parents handed over your social media accounts. You now manage your own following.", h: "Your accounts, your call", p: 52) }
        if c.age >= 18 {
            if a.childActive == true {
                a.childActive = false
                if speakingCredits(a) >= 3 && a.agent == nil { a.agent = 0 }
                c.actor = a
                tell("act", "Your childhood acting career is complete. Your credits, acting skill, recognition and fans carry over to professional auditions." + (a.agent != nil ? " A starter talent agency agreed to represent you." : ""), h: "No longer a child star", p: 60, tone: "yes")
            }
            return
        }
        if c.prison != nil { return }
        if parents.isEmpty {
            if a.childActive == true { a.childActive = false; c.actor = a; tell("act", "Without a parent to manage auditions, your childhood acting career has ended.", h: "The auditions stop", p: 60, tone: "no") }
            return
        }
        var booked = false
        if a.childActive == true {
            let gain = ri(3,6); a.skill = clamp(a.skill+gain)
            booked = ch(min(0.85,0.35+Double(a.skill)*0.006))
            if booked {
                let roles = ["an educational short","a commercial","a guest role on a family series","a small role in a family film"]
                let titles = ["The Lantern Club","Puddle Jumpers","Maple Street Mysteries","A Pocketful of Stars","Paper Moon Picnic","The Backyard Detectives","The Little Harbor","Sunday at the Treehouse"]
                let type = ri(0,3), title = titles[(c.age+ri(0,titles.count-1))%titles.count], role = type < 2 ? "Bit" : "Supporting"
                let gross = Pr.px(ri(400,1200)+a.skill*ri(20,80)+(c.age>=13 ? ri(500,3500) : 0))
                let net = jsRound(Double(gross)*0.3), share = gross-net, perf = clamp(a.skill+ri(-12,15))
                var credit = ActorCareer.Credit(title:title,role:role,age:c.age,net:net,perf:perf,rate:gross,part:roles[type])
                credit.child = true; credit.parentShare = share; a.credits.append(credit); c.money += net
                a.renown = max(a.renown,min(40,a.renown+ri(1,4))); c.actor = a
                actorFans(ri(100,450)+a.renown*ri(8,25))
                tell("act", "Your parents booked \(roles[type]) (“\(title)”). You earned \(Fmt.money(gross)); your parents kept \(Fmt.money(share)) and you received \(Fmt.money(net)).","+\(gain) Acting skill", h: "You booked a part!", tone: "yes")
                if ch(0.25) { c.ed.grades = clamp(c.ed.grades-ri(1,4)); add("stress",ri(2,5)); write("Balancing schoolwork with rehearsals was exhausting this year.") }
            } else { write("Your parents took you to auditions, but you didn't book a role this year. You kept training.","+\(gain) Acting skill") }
            c.actor = a
        }
        if parentSocial {
            var grew = 0
            for pid in ["instagram","youtube"] {
                guard var acc = socAcc(pid) else { continue }
                let n = ri(25,150)+(booked ? ri(100,500) : 0), posts = ri(2,4)
                acc.f += n; grew += n; acc.posts += posts; acc.yp += posts; c.social.posts += posts; c.social.acc?[pid] = acc
            }
            c.social.followers = socTotal()
            write("Your parents shared supervised career updates and gained \(grew) followers for your fan accounts.")
        }
    }

    func actorYear() {
        if var a = c.actor, a.renown > 0, a.film == nil, a.show == nil, !a.credits.contains(where: { $0.age >= c.age - 2 && $0.role != "Extra" }) { a.renown = max(min(a.renown, Int(Double(a.peakFame ?? 0) * 0.15)), a.renown - 3); c.actor = a }
        if c.actor?.childActive == true { return }
        if var a = c.actor {
            var r: Double = 0
            for x in a.credits {
                let d = c.age - x.age
                if d >= 1 && d <= 10 && x.net > 0 && x.child != true && !Game.skipGenre.contains(x.role) {
                    r += Double(x.net) * 0.03 * pow(0.75, Double(d - 1)) * (0.6 + Double(x.audienceScore ?? 50) / 100)
                }
            }
            let resid: Int = min(Pr.px(750_000), jsRound(r * (a.guild == true ? 1.5 : 1.0)))
            a.residLast = resid
            if resid >= 100 { c.money += resid; write("Residuals from your past work paid \(Fmt.money(resid)) this year.") }
            if a.guild == true {
                let due = Pr.px(400)
                if c.money >= due { c.money -= due } else { a.guild = false; tell("act", "You couldn't pay your guild dues, so your membership lapsed.", h: "Out of the guild", tone: "no") }
                if c.age >= 60 && speakingCredits(a) >= 10 { let pn = Pr.px(15000); c.money += pn; write("Your guild pension paid \(Fmt.money(pn)).") }
            }
            if actRep(a) < 60 { a.rep = clamp(actRep(a) + 2) }
            if alive.contains(where: { $0.actorRelation == "Mentor" && $0.close >= 60 }) { let up = learnTo(&a.skill, 2); if up > 0 { write("Your mentor helped you refine your acting skills. +\(up) acting skill.") } }
            c.actor = a
            if let fr = a.fr {
                for f in fr where c.age > f.exp { write(f.title + " went ahead with another actor.") }
                c.actor?.fr = fr.filter { c.age <= $0.exp }
            }
            actorTeamYear()
            endorsementYear()
            universeMiss()
            universeOffer()
            spoilerPrompt()
            if !c.retired { scandalCheck() }
            tvFranchiseCheck()
            rebootCheck()
            if c.actor?.film == nil && yrCount("screenRole") == 0 && !c.retired && c.prison == nil, let f = c.actor?.fr?.first(where: { !$0.tv && $0.notified != true && $0.exp >= c.age }) { rebootPrompt(f) }
            legacyCheck()
        }
        fanCheck()
    }

    // MARK: Fan mail and stalkers
    func fanCheck() {
        let f = fame
        if c.prison != nil || f < 35 || s.pending?.kind == "fan" { return }
        let stalk: Bool = c.stalk == true
        if stalk ? ch(0.35) : (f >= 55 && ch(0.06)) {
            let cost = Pr.px(15000)
            var p = Pending(kind: "fan", title: stalk ? "Still Watching You" : "Someone Is Following You", cat: "Fame",
                text: stalk ? "The person who has been following you is back. Notes keep showing up at your door." : "A fan has been following you home, sending notes and turning up wherever you go. It's getting scary.",
                choices: opts([("Call the police", true), ("Hire security (\(Fmt.money(cost)))", c.money >= cost), ("Confront them", true), ("Ignore it", true)]))
            p.tone = "no"; p.mode = "stalker"; p.ctx = ["cost": String(cost)]
            queueP(p); return
        }
        if ch(0.3) {
            let cost = Pr.px(500)
            var p = Pending(kind: "fan", title: "Fan Mail", cat: "Fame", text: "A huge box of fan mail arrives. People write about how much your work means to them.",
                choices: opts([("Reply personally", true), ("Send signed photos (\(Fmt.money(cost)))", c.money >= cost), ("Ignore it", true)]))
            p.tone = "yes"; p.mode = "mail"; p.ctx = ["cost": String(cost)]
            queueP(p)
        }
    }
    func resolveFan(_ p: Pending, _ i: Int) {
        let cost: Int = Int(p.ctx?["cost"] ?? "0") ?? 0
        if p.mode == "mail" {
            if i == 0 { actorFans(ri(2000, 9000)); add("mood", 4); add("stress", 3); write("You spent an evening replying to fans. They shared your letters online.") }
            else if i == 1 { c.money -= cost; actorFans(ri(4000, 14000)); add("mood", 2); write("You mailed signed photos. Fans were delighted.") }
            else { write("You left the letters in a pile. The fans moved on.") }
            return
        }
        if i == 0 {
            if ch(0.65) { c.stalk = false; write("The police got a restraining order. The stalker stopped.") }
            else { c.stalk = true; add("mood", -3); write("The police could do little. The stalker is still out there.") }
        } else if i == 1 { c.money -= cost; c.stalk = false; write("Security spotted the stalker and had them removed. You feel safe again.") }
        else if i == 2 {
            if ch(0.4) { c.stalk = false; add("mood", 3); write("You confronted them. They apologized and left you alone.") }
            else { c.stalk = true; add("health", -15); add("mood", -8); write("The confrontation turned violent. You were hurt.") }
        } else {
            let second = c.stalk == true
            c.stalk = true; add("stress", 8); add("mood", second ? -10 : -5); if second { add("health", -12) }
            write(second ? "The stalker broke into your home. You were badly shaken and hurt." : "You ignored it. The notes kept coming and you can't sleep.")
        }
    }

    // MARK: Legacy honors
    func legacyCheck() {
        guard var a = c.actor, c.age >= 40, !c.fugitive else { return }
        var lg: [ActorCareer.Honor] = a.legacy ?? []
        let sp = speakingCredits(a), wins = (a.awards ?? []).filter { $0.won && $0.mine && $0.minor != true }.count, rep = actRep(a)
        let L: [(String, String, String, Bool, Int)] = [
            ("star", "A Star on the Boulevard", "The Boulevard of Stars committee has chosen you for a star in the pavement outside the old cinema.", rep >= 75 && a.renown >= 75 && sp >= 8, 6),
            ("hall", "Screen Hall of Fame", "The Screen Hall of Fame wants to induct you for a career of unforgettable performances.", c.age >= 50 && rep >= 85 && a.renown >= 85 && (sp >= 15 || wins >= 2), 10),
            ("life", "Lifetime Achievement Award", "The industry honors you with a Lifetime Achievement Award for decades of great work.", c.age >= 60 && rep >= 80 && sp >= 25, 12)]
        for (k, t, txt, ok, b) in L where ok && !lg.contains(where: { $0.k == k }) {
            lg.append(.init(k: k, t: t, age: c.age, done: false)); a.legacy = lg; c.actor = a
            var p = Pending(kind: "legacy", title: t, cat: "Legacy", text: txt + " Will you accept the honor?", choices: opts(["Attend the ceremony", "Politely decline"]))
            p.tone = "yes"; p.mode = k; p.ctx = ["t": t, "b": String(b)]
            queueP(p); return
        }
    }
    func resolveLegacy(_ p: Pending, _ i: Int) {
        guard var a = c.actor else { return }
        let t: String = p.ctx?["t"] ?? "", b: Int = Int(p.ctx?["b"] ?? "6") ?? 6
        if i == 0 {
            if var lg = a.legacy, let ix = lg.firstIndex(where: { $0.k == p.mode }) { lg[ix].done = true; a.legacy = lg; c.actor = a }
            buzz(b); repAdd(4); add("mood", 8)
            write("You were honored with \(t). Your family and fans were moved.")
            setVerdict(t, "yes", nil, kicker: "Legacy", art: Art.legacy(p.mode) ?? "-")
        } else { repAdd(2); add("mood", 2); write("You politely declined \(t). People admired your humility.") }
    }
    /// Sets the speech sliders and gives the speech (called by the speech popup).
    public func giveSpeech(_ g: Int, _ l: Int, _ sm: Int) { if s.pending?.kind == "award" { s.pending?.sl = [g, l, sm]; choose(0) } }
    func resolveActing(_ p: Pending, _ i: Int) {
        switch p.kind {
        case "industry": return
        case "pressTour": resolvePressTour(p,i)
        case "tvraise":
            guard let a = c.actor, let sh = a.show else { return }
            if i == 2 { c.actor?.show = nil; repAdd(-4); write("You left "+sh.title+" during renewal negotiations. Standing −4.") }
            else if i == 1 {
                if ch(Double(actorLeverage(a))/125) { let n = tvCap(sh.rate, sh.role, Double(sh.rate)*1.2); c.actor?.show?.rate = n; write("The studio agreed to a raise: "+Fmt.money(n)+" per episode.") }
                else if ch(0.15) { c.actor?.show = nil; repAdd(-5); write("The studio recast your role after the holdout. Standing −5.") }
                else { write("The studio refused your raise. Your leverage was \(actorLeverage(a))/100, so they knew they could wait. The original deal remains.") }
            }
        case "universe": resolveUniverse(i)
        case "carpet": resolveCarpet(p, i)
        case "award": resolveAward(p, i)
        case "scandal": resolveScandal(p, i)
        case "reboot": resolveReboot(p, i)
        case "fan": resolveFan(p, i)
        default: resolveLegacy(p, i)
        }
    }

    // MARK: Actor menu actions: reputation repair, guild, other work (called from cast())
    func actorDepthOp(_ op: String, _ key: String, _ a: inout ActorCareer, _ agentCut: Int,
                      ask: ([ (String,String) ], String, String, [(String,String)], String, [(String,Int)]) -> Result) -> Result? {
        func sync(_ f: () -> Void) { c.actor = a; f(); a = c.actor ?? a }
        func done(_ title: String, _ m: String, _ tone: String = "yes") -> Result { R(m, title: title, tone: tone) }
        func askR(_ title: String, _ desc: String, _ rows: [(String,String)], _ buttons: [(String,String)], _ cat: String = "Acting", _ meters: [(String,Int)] = []) -> Result { ask(rows, title, desc, buttons, cat, meters) }
        let f = fame
        if op == "prRep" || op == "prRepDo" {
            let cost = Pr.px(25000)
            if yrCount("prRep") > 0 { return done("Already done", "You already ran an image campaign this year.", "") }
            if op == "prRep" { return askR("Repair your image", "A PR campaign, charity appearances and a few friendly interviews can win studios back. One campaign a year.", [("Cost", Fmt.money(cost)), ("Industry standing", "\(actRep(a)) (\(repWord(actRep(a))))"), ("Expected gain", "About +12")], [("Start campaign · " + Fmt.money(cost), "prRepDo"), ("Back", "cancel")], "Reputation", [("Industry standing", actRep(a))]) }
            if c.money < cost { return done("Too expensive", "You need \(Fmt.money(cost)) for a campaign.", "no") }
            c.money -= cost; yrBump("prRep"); sync { repAdd(ri(9, 15)); publicFameChange(3) }
            return done("Image repaired", "Your campaign changed the conversation. Industry standing is now \(actRep(a)) (\(repWord(actRep(a)))).")
        }
        if op == "guild" || op == "guildJoin" || op == "guildLeave" {
            let sp = speakingCredits(a), fee = Pr.px(2500)
            let req: [(String, Bool)] = [("3 speaking credits", sp >= 3), ("Industry standing 55+", actRep(a) >= 55), ("Age 18+", c.age >= 18), ("Initiation fee " + Fmt.money(fee), c.money >= fee)]
            if op == "guildLeave" { a.guild = false; return done("Left the guild", "You gave up your guild membership.", "") }
            if op == "guildJoin" {
                if a.guild == true || !req.allSatisfy({ $0.1 }) { return NO("You don't meet the requirements.") }
                c.money -= fee; a.guild = true
                return done("Welcome to the guild", "You joined the Stage & Screen Guild. Your new contracts pay 20% more, and your residuals pay 50% more.")
            }
            let ben: [(String, String)] = [("Pay", "+20% on new contracts"), ("Residuals", "+50%"), ("Auditions", "+1 per year"), ("Extra day rate", "+50%"), ("Pension", "From age 60 with 10 speaking credits: " + Fmt.money(Pr.px(15000)) + "/yr"), ("Dues", Fmt.money(Pr.px(400)) + "/yr")]
            if a.guild == true { return askR("Stage & Screen Guild", "You are a guild member in good standing.", ben, [("Leave the guild", "guildLeave"), ("Back", "cancel")], "Union") }
            let rows: [(String, String)] = req.map { ($0.0, $0.1 ? "Met" : "Not yet") } + ben
            return askR("Stage & Screen Guild", "Join the actors' union for better pay and protection.", rows, req.allSatisfy({ $0.1 }) ? [("Join · " + Fmt.money(fee), "guildJoin"), ("Back", "cancel")] : [("Back", "cancel")], "Union", [("Industry standing", actRep(a))])
        }
        guard ["cameo","cameoDo","reality","realityDo","stage","stageDo"].contains(op) else { return nil }
        if a.show != nil || a.film != nil { return done("Finish your project", "You can only take other acting work between projects. Finish or leave your current production first.", "") }
        let gu: Double = a.guild == true ? 1.2 : 1.0
        func addCredit(_ title: String, _ role: String, _ net: Int, _ rate: Int, _ fee: Int, _ genre: String, _ part: String, _ studio: String, _ cut: Int, _ critical: Int? = nil) {
            var cr = ActorCareer.Credit(title: title, role: role, age: c.age, net: net, perf: a.skill, rate: rate, fee: fee, critical: critical, genre: genre, part: part, studio: studio, cut: cut)
            cr.audience = nil
            a.credits.insert(cr, at: 0)
        }
        if blackballed && !op.hasPrefix("reality") { return done("No one is calling", "Your reputation is too damaged for anyone to book you.", "no") }
        let studios: [String] = T("CASTING")["studios"].array.map { $0.string }
        if op.hasPrefix("cameo") {
            let film = T("CASTING")["film"].array, pr = film[(c.age * 5) % film.count], pay = jsRound(Double(Pr.px(20000 + f * 3000)) * gu)
            if f < 25 { return done("Not famous enough", "Studios only offer cameos to recognizable faces. Reach fame 25.", "") }
            if yrCount("cameo") > 0 { return done("Cameo done", "You already did a cameo this year.", "") }
            if op == "cameo" { return askR("Cameo request", "A production wants you to drop in for a one-day cameo as yourself.", [("Film", pr[0].string + " · " + pr[1].string), ("Pay", Fmt.money(pay)), ("Effect", "Buzz and recognition")], [("Accept the cameo", "cameoDo"), ("Decline", "cancel")], "Acting", [("Fame", f)]) }
            yrBump("cameo")
            let fee = (pay * agentCut + 50) / 100, net = pay - fee
            c.money += net; sync { buzz(3); repAdd(1) }; learnTo(&a.skill, 1)
            addCredit(pr[0].string, "Cameo", net, pay, fee, pr[1].string, "Yourself", pickS(studios), agentCut)
            return done("Cameo wrapped", "Audiences cheered when you appeared in \(pr[0].string). You took home \(Fmt.money(net)).")
        }
        if op.hasPrefix("reality") {
            let shows = ["Last Light Island", "House of Strangers", "Bake or Break", "Celebrity Cabin Swap"], pay = Pr.px(5000 + f * 600)
            if c.age < 18 { return done("Too young", "Reality shows only cast adults.", "") }
            if yrCount("reality") > 0 { return done("Already filmed", "You already filmed a reality show this year.", "") }
            if op == "reality" { return askR("Reality TV", "Join a reality show. You get paid and noticed, but the edit isn't in your hands" + (speakingCredits(a) >= 3 ? ", and serious actors may look down on it" : "") + ".", [("Show", shows[c.age % 4]), ("Pay", Fmt.money(pay)), ("Risk", "A villain edit can hurt your name")], [("Sign on", "realityDo"), ("Back", "cancel")], "Acting", [("Industry standing", actRep(a))]) }
            yrBump("reality")
            c.money += pay
            let roll = rnd()
            var msg = ""
            if roll < 0.55 { sync { buzz(5) }; msg = "Viewers adored you. You were a fan favorite." }
            else if roll < 0.85 { sync { buzz(7); if actRep(a) >= 30 { repAdd(-4) } }; msg = "The editors gave you a villain edit. You got attention, and some bad press." }
            else { msg = "You barely made the final cut." }
            if actRep(a) < 30 { sync { repAdd(4) }; msg += " It helped studios forget your scandals." }
            else if speakingCredits(a) >= 3 { sync { repAdd(-2) } }
            addCredit(shows[c.age % 4], "Reality", pay, pay, 0, "Reality", "Yourself", pickS(studios), 0)
            return done("Reality TV", msg + " You earned \(Fmt.money(pay)).")
        }
        let plays = ["Ashes at Dawn", "The Salt Road", "A Quiet Fire"], pay = Pr.px(2500 + a.skill * 80)
        if a.skill < 25 || c.age < 16 { return done("Not ready", "Stage companies want acting skill 25 or higher.", "") }
        if yrCount("stage") > 0 { return done("Season over", "You already did a stage run this year.", "") }
        if op == "stage" { return askR("Theatre", "Spend a season on stage. It pays modestly, but the live audience sharpens your craft.", [("Play", plays[c.age % 3]), ("Pay", Fmt.money(pay)), ("Skill gain", learnText(5))], [("Take the stage", "stageDo"), ("Back", "cancel")], "Acting", [("Acting skill", a.skill)]) }
        yrBump("stage")
        let fee = (pay * agentCut + 50) / 100, net = pay - fee, crit = clamp(a.skill + ri(-10, 15))
        c.money += net; learnTo(&a.skill, 5)
        if crit >= 75 { sync { repAdd(2) } }
        addCredit(plays[c.age % 3] + " (Stage)", "Stage", net, pay, fee, "Drama", "The lead", "Riverside Playhouse", agentCut, crit)
        return done("Curtain call", (crit >= 75 ? "Critics raved. " : "The run was solid. ") + "You took home \(Fmt.money(net)) and your skill is now \(a.skill)/100.")
    }
}

extension Game {
    func actorIndustryEvent(_ kind: String, _ tv: Bool) {
        guard var a = c.actor else { return }
        let title: String, gross: Int, cut: Int, protected: Bool
        let delay = kind != "cancel"
        if tv {
            guard var p = a.show, p.year < c.age else { return }
            title = p.title; gross = p.rate * p.episodes; cut = p.cut; protected = p.payOrPlay == true
            if delay { p.year = c.age; a.show = p; yrBump("screenRoleTV") } else { if p.universe == true { a.universe?.due = c.age }; a.show = nil }
        } else {
            guard var p = a.film, p.year < c.age else { return }
            title = p.title; gross = p.rate; cut = p.cut; protected = p.payOrPlay == true
            if delay { p.year = c.age; a.film = p; yrBump("screenRole") } else { if p.universe == true { a.universe?.due = c.age }; a.film = nil }
        }
        let paid = !delay && protected ? gross - (gross * cut + 50)/100 : 0
        c.actor = a; c.money += paid
        let headline = kind == "strike" ? "Industry strike" : kind == "merger" ? "Studio merger" : "Production cancelled"
        let desc = kind == "strike" ? "A labor dispute halted production." : kind == "merger" ? "New studio ownership paused the shoot." : "Funding disappeared mid-shoot."
        write(headline + ": " + title + ". " + desc + (delay ? " Delayed one year; payment deferred." : paid > 0 ? " Pay-or-play protected " + Fmt.money(paid) + "." : " Your guaranteed fee was lost."))
        var p = Pending(kind:"industry", title:headline, cat:"Industry news", text:desc, choices:opts(["Acknowledge"]))
        p.tone = "no"; p.rows = [["Project",title],["Unpaid fee",Fmt.money(gross-paid)],["Paid now",Fmt.money(paid)]]; queueP(p)
    }
    /// Trouble with the law follows an actor: an arrest costs standing and brand deals; prison ends every project.
    func legalHeat(_ a: ActorCareer) -> Int { a.crimeAge.map { max(0, 6 - (c.age - $0)) } ?? 0 }
    func actorArrestFallout(_ prison: Bool) {
        bizFallout(prison ? -15 : -8, prison ? -20 : -10, "Your arrest made headlines and hurt ")
        dirArrest(prison)
        judArrest(prison)
        guard var a = c.actor, !a.credits.isEmpty || a.film != nil || a.show != nil else { return }
        a.crimeAge = c.age
        if prison {
            let lost = [a.film?.title, a.show?.title].compactMap { $0 }
            a.film = nil; a.show = nil; a.fr = []
            if !lost.isEmpty { write("You were dropped from " + lost.joined(separator: " and ") + ". The role was recast while you were locked up.") }
            if !(a.endorsements ?? []).isEmpty { write("Every brand you worked with ended your deal."); a.endorsements = [] }
            if var u = a.universe, ["signed","offered","tested"].contains(u.stage) { let back = u.stage == "signed" ? uOwed(u) : 0; c.money -= back; u.stage = "recast"; u.last = c.age; a.universe = u; write("The studio recast your franchise character." + (back > 0 ? " They took back \(Fmt.money(back)) of your signing bonus." : "")) }
            c.actor = a; repAdd(-25)
        } else {
            c.actor = a; repAdd(-6); endorsementScandal(-10)
            if var b = c.actor, b.film != nil || b.show != nil, ch(0.15) {
                let title = b.film?.title ?? b.show!.title
                if b.film != nil { b.film = nil } else { b.show = nil }
                c.actor = b; write("The producers of " + title + " let you go after your arrest.")
            }
        }
    }
    func actorAnnual() {
        let start = notices.count
        if let a = c.actor, c.prison == nil, !c.retired {
            let roll = rnd()
            if roll < 0.045 {
                let k = roll < 0.015 ? "strike" : roll < 0.03 ? "merger" : "cancel"
                let tv = a.show != nil && (a.film == nil || ch(0.5))
                actorIndustryEvent(k,tv)
                if k == "strike", a.show != nil, a.film != nil {
                    if tv { c.actor?.film?.year = c.age; yrBump("screenRole") }
                    else { c.actor?.show?.year = c.age; yrBump("screenRoleTV") }
                    write("The strike also delayed your other production.")
                }
            }
        }
        if c.prison == nil { finishFilm(annual:true); finishSeries(annual:true); awardSeason() } else { c.actor?.noms = nil; c.dir?.noms = nil }
        fameFade()
        actorYear()
        notices.removeSubrange(start..<notices.count)
        // One career prompt a year, the biggest first, plus any that need your answer. The rest simply don't come up; nothing is answered for you.
        let order = ["industry","legacy","award","scandal","tvraise","universe","reboot","fan","carpet","pressTour"]
        func must(_ p: Pending) -> Bool { ["industry","legacy","award","scandal","tvraise","dirp"].contains(p.kind) || p.id == "spoil" }
        func rank(_ p: Pending) -> Int { p.kind == "fan" && p.mode == "mail" ? 20 : order.firstIndex(of: p.kind) ?? 15 }
        let all = takePrompts().enumerated().sorted { (rank($0.element), $0.offset) < (rank($1.element), $1.offset) }.map { $0.element }
        var keep: [Pending] = []
        for (n, p) in all.enumerated() {
            if n == 0 || must(p) { keep.append(p) }
            else if p.kind == "universe" { resolveUniverse(0) }
            else if p.kind == "reboot" { var q = p; q.mode = "auto"; resolveReboot(q,1) }
        }
        verdict = nil; verdictRows = nil; verdictMeters = []; verdictArt = nil; verdictKicker = nil
        s.pending = keep.isEmpty ? nil : keep.removeFirst(); s.pq = keep.isEmpty ? nil : keep
    }
}

extension Game {
/// Three rounds per tour, each picked from its own set. Answers run safe, playful, daring.
    static let pressQuestions: [[[String]]] = [[
     ["The host asks what drew you to the role.","Praise the script","Talk about your craft","Say it was the money"],
     ["A podcaster asks how you prepared.","Thank your coach","Act out a scene","Say you just showed up"],
     ["A morning show wants to know who you play.","Describe the character","Answer in character","Spoil the twist"],
     ["A critic asks if the part was a risk.","Say you trusted the team","Joke about your nerves","Say critics take no risks"]
    ],[
     ["A reporter asks about your castmates.","Credit the team","Share a funny story","Claim you carried it"],
     ["Someone asks who was late to set.","Say everyone was great","Blame yourself, with a wink","Name names"],
     ["A host brings up a rumored feud.","Say you're all friends","Invent a silly feud","Confirm it"],
     ["A fan asks about the director.","Praise their patience","Do an impression","Say you'd direct it better"]
    ],[
     ["The audience asks why they should watch.","Highlight the story","Make a bold prediction","Take a shot at rivals"],
     ["The host asks what comes next for you.","Say you're keeping busy","Tease a secret project","Announce you deserve an award"],
     ["A caller says they didn't enjoy it.","Thank them for watching","Offer to refund them yourself","Tell them to stay home"],
     ["The last question is about your private life.","Steer back to the work","Give a playful non-answer","Overshare"]
    ]]
    func pressTourPrompt(_ title: String, _ tv: Bool, _ season: Int) {
        guard c.prison == nil, !c.fugitive, !c.retired else { return }
        queueP(pressTourStage(["t":title,"tv":tv ? "1":"0","season":String(season),"age":String(c.age),"score":"0"],0))
    }
    func pressTourStage(_ ctx: [String:String], _ step: Int) -> Pending {
        let q = pick(Game.pressQuestions[step]) ?? Game.pressQuestions[step][0]
        var p = Pending(kind:"pressTour",title:ctx["t"] ?? "",cat:"Press tour",text:q[0],choices:opts(Array(q.dropFirst())+["Skip tour"]))
        p.step = step; p.ctx = ctx; p.tone = "yes"; p.rows = [["Interview","Question \(step+1) of 3"]]; return p
    }
    func resolvePressTour(_ p: Pending, _ i: Int) {
        guard var ctx = p.ctx, let a = c.actor, let step = p.step else { return }
        let t = ctx["t"] ?? ""
        if i == 3 { write("You skipped the press tour for "+t+"."); return }
        let score = (Int(ctx["score"] ?? "0") ?? 0) + (i == 0 ? 2 : i == 1 ? (ch(0.7) ? 3 : -1) : (ch(0.35) ? 6 : -4))
        ctx["score"] = String(score)
        if step < 2 { s.pending = pressTourStage(ctx,step+1); return }
        let pop = score < 0 ? -min(9,-score) : min(10,score), rep = actRep(a), actual = creditPop(ctx,pop)
        let fd = publicFameChange(score < 0 ? -5 : max(1,score)); repAdd(score < 0 ? -4 : 3)
        func signed(_ n: Int) -> String { (n >= 0 ? "+" : "")+String(n) }
        let rd = actRep(c.actor ?? a)-rep
        write("Your press tour for "+t+(score < 0 ? " drew criticism." : " went over well.")+" Popularity "+signed(actual)+", fame "+signed(fd)+", standing "+signed(rd)+".")
        verdict = (score < 0 ? "Mixed headlines" : "Good publicity", score < 0 ? "no":"yes"); verdictKicker = "Press tour"
        verdictRows = [["Popularity",signed(actual)],["Fame",signed(fd)],["Standing",signed(rd)]]
    }
}

extension Game {
    public var actorCareerFacts: [(String,String)] {
        guard let a = c.actor, !a.credits.isEmpty else { return [] }
        var seen = Set<String>(), roles: [String] = []
        let sorted = a.credits.filter { !Game.skipGenre.contains($0.role) }.sorted { ($0.perf ?? 0) == ($1.perf ?? 0) ? $0.net > $1.net : ($0.perf ?? 0) > ($1.perf ?? 0) }
        for cr in sorted where !seen.contains(cr.title) { seen.insert(cr.title); roles.append(cr.title+(cr.part.map { " · "+$0 } ?? "")); if roles.count == 3 { break } }
        let wins = (a.awards ?? []).filter { $0.won }.count, honors = (a.legacy ?? []).filter { $0.done }.count
        let run = a.credits.filter { $0.universe == true }.count
        let past = (a.sagas ?? []) + (a.universe.map { $0.history.isEmpty ? [] : [.init(world: "", hero: uHero($0)[0].string, n: $0.history.count, dead: $0.dead == true)] } ?? [])
        let sagas = past.map { $0.hero + " × \($0.n)" + ($0.dead ? ", died a hero" : "") }.joined(separator: "; ")
        return [("Top roles",roles.isEmpty ? "Background work" : roles.joined(separator:"; ")),("Awards","\(wins) wins · \(honors) honors"),("Franchise run",run == 0 ? "None" : sagas.isEmpty ? "\(run) releases" : sagas),("Acting earnings",Fmt.money(a.credits.reduce(0) { $0+$1.net }+(a.legacyEarnings ?? 0))),("Peak fame","\(max(a.peakFame ?? 0,fame)) / 100")]
    }
    func actorLegacyOp(_ op: String, _ a: inout ActorCareer, ask: (String,String,[(String,String)],[(String,String)],String,[(String,Int)]) -> Result) -> Result {
        let sp = speakingCredits(a)
        if op.hasPrefix("legacyTeach") {
            guard c.age >= 40, sp >= 10, a.skill >= 70, yrCount("legacyTeach") == 0 else { return NO("Requires age 40, 10 speaking credits, skill 70 and one session per year.") }
            let pay = Pr.px(3000+a.skill*50)
            if op == "legacyTeach" { return ask("Teach acting","Share your screen experience with aspiring actors.",[("Fee",Fmt.money(pay)),("Standing","+2")],[("Teach","legacyTeachDo"),("Never mind","cancel")],"Legacy",[]) }
            yrBump("legacyTeach"); c.money += pay; a.legacyEarnings = (a.legacyEarnings ?? 0)+pay; a.legacyPay = (a.legacyPay ?? 0)+pay; a.rep = clamp(actRep(a)+2)
            return R("Your students learned from your experience. You earned "+Fmt.money(pay)+". Standing +2.",title:"Masterclass")
        }
        guard c.age >= 60, sp >= 20, a.farewell != true else { return NO("Requires age 60, 20 speaking credits and an unused farewell tour.") }
        let pay = Pr.px(25000+fame*1500)
        if op == "legacyFarewell" { return ask("Farewell tour","Reflect on your career with fans. This does not retire you.",[("Pay",Fmt.money(pay)),("Standing","+4"),("Mood","+5")],[("Go on tour","legacyFarewellDo"),("Never mind","cancel")],"Legacy",[]) }
        a.farewell = true; c.money += pay; a.legacyEarnings = (a.legacyEarnings ?? 0)+pay; a.legacyPay = (a.legacyPay ?? 0)+pay; a.rep = clamp(actRep(a)+4); add("mood",5)
        return R("Fans celebrated your work. You earned "+Fmt.money(pay)+". Standing +4.",title:"A final curtain call")
    }
}
