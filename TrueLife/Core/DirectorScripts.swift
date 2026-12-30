import Foundation

// Movie director, round two: your own scripts, paying for them yourself, the big studios and quick jobs.
// Mirrors the same parts of web/src/work.js; tables live in world.json (DIR).
extension Game {
    // MARK: Tone, theme and taste
    public func dirTone(_ i: Int) -> String { T("DIR")["tone"][i][0].string }
    func dirThemes(_ g: String) -> [String] { T("DIR")["theme"][g].strings }
    func dirSuits(_ t: Int, _ g: String) -> Bool { T("DIR")["tone"][t][3].strings.contains(g) }
    /// What the people behind a script are hoping you'll say. hint: 0 = you've heard about the tone, 1 = the theme.
    func dirTaste(_ r: inout DirScript) {
        let g = r.genre
        r.like = [pick(T("DIR")["tone"].array.indices.filter { dirSuits($0, g) }) ?? 0, ri(0, max(0, dirThemes(g).count - 1))]
        r.hint = ri(0, 1); r.rated = g == "Family" ? 0 : ["Horror", "Crime", "Thriller"].contains(g) ? 2 : pick([0, 1, 1, 2])!
    }
    func dirHotTheme(_ d: Directing, _ g: String) -> String { let L = dirThemes(g), i = d.hot?[g] ?? 0; return i < L.count ? L[i] : "" }
    public func dirRel(_ d: Directing, _ name: String) -> Int { d.stu?[name] ?? 30 }
    func dirBond(_ name: String?, _ n: Int) { guard let name, let d = c.dir else { return }; var s = d.stu ?? [:]; s[name] = clamp(dirRel(d, name) + n); c.dir?.stu = s }
    public var dirMajors: [JSON] { T("DIR")["majors"].array }
    func dirMajor(_ name: String) -> JSON { dirMajors.first { $0[0].string == name } ?? .null }
    /// A three-film deal means nobody else can hire you.
    public func dirBound(_ d: Directing, _ name: String) -> String {
        guard let x = d.deal, x.studio != name else { return "" }
        return "You promised your next \(x.left > 1 ? "\(x.left) films" : "film") to \(x.studio)."
    }
    /// A big award opens doors for three years.
    func dirLaurel(_ d: Directing) -> Bool { d.awards.contains { $0.won && $0.minor != true && ["mine", "show"].contains($0.kind) && c.age - $0.age <= 3 } }
    /// A title without its sequel number, and the number.
    func dirCanon(_ t: String) -> String { dirNum(t) == nil ? t : t.components(separatedBy: " ").dropLast().joined(separator: " ") }
    func dirNum(_ t: String) -> Int? { let w = t.components(separatedBy: " "); guard w.count > 1, let x = w.last, !x.isEmpty, x.allSatisfy({ $0.isNumber }) else { return nil }; return Int(x) }

    // MARK: Your own scripts
    /// Before the money, how much a studio would like it. Quality helps, but so do a happy ending and a popular genre.
    public func dirAppeal(_ s: DirDraft) -> Int {
        let d = dirView, t = T("DIR")
        var v = 8 + Double(s.q) * 0.5 + Double(d.heat?[s.genre] ?? 50) * 0.2
        v += Double(t["tone"][s.tone][1].int + t["end"][s.end][1].int + t["rated"][s.rated][1].int)
        v += Double((dirHotTheme(d, s.genre) == s.theme ? 8 : 0) + ((s.seq ?? 0) > 0 ? 14 : 0) - (s.tier - 1) * 3 + (s.sweet ?? 0))
        return clamp(v)
    }
    func dirNewTitle(_ g: String) -> String {
        let W = T("DIR")["word"][g], used = Set((c.dir?.credits ?? []).map { $0.title } + (c.dir?.scripts ?? []).map { $0.title }); var t = ""
        for _ in 0..<30 { t = "The \(pickS(W[0].strings)) \(pickS(W[1].strings))"; if !used.contains(t) { break } }
        return t
    }
    /// v: [film 0 / show 1, genre, size 1-3, age rating, hero, theme, tone, ending]
    @discardableResult func dirWrite(_ v: [Int]) -> DirDraft {
        dirOffers()
        let d = dirD(), t = T("DIR"), G = dirGenres
        func n(_ i: Int, _ lo: Int, _ hi: Int) -> Int { max(lo, min(hi, i < v.count ? v[i] : lo)) }
        let tv = n(0, 0, 1) == 1, genre = G[n(1, 0, G.count - 1)], tier = n(2, 1, 3), rated = n(3, 0, 2), hero = n(4, 0, t["hero"].array.count - 1), theme = dirThemes(genre)[n(5, 0, 3)], tone = n(6, 0, t["tone"].array.count - 1), end = n(7, 0, 3), E = t["end"][end], H = t["hero"][hero]
        // A twist only works if you're clever enough to hide it, and the same trick twice gets old.
        let twist = end == 2 ? (ch(Double(c.st.smarts) / 110) ? 7 : -4) : 0
        let last = ((d.scripts ?? []).map { DirIdea(tone: $0.tone, hero: $0.hero, theme: $0.theme) } + (d.wrote ?? [])).suffix(2), stale = last.filter { $0.tone == tone && $0.hero == hero || $0.theme == theme }.count * 5
        var q = 13 + Double(c.st.smarts) * 0.22 + Double(d.skill) * 0.18 + Double(writeTalent) * 0.22 + Double(c.st.mood) * 0.05
        q += Double(t["tone"][tone][2].int + (dirSuits(tone, genre) ? 6 : -5) + (H[2].strings.contains(genre) ? 4 : -2) + E[2].int + twist - stale)
        let m = tier == 1 ? Double(ri(20, 60)) / 10 : tier == 2 ? Double(ri(18, 55)) : Double(ri(100, 210)), id = (d.sid ?? 0) + 1
        let s = DirDraft(id: id, title: dirNewTitle(genre), line: H[1].string + " " + pickS(t["plot"][genre].strings), genre: genre, tv: tv, tier: tier, rated: rated, hero: hero, theme: theme, tone: tone, end: end, age: c.age,
            twist: end == 2 ? twist > 0 : nil, stale: stale > 0, q: max(5, min(97, jsRound(q) + ri(-12, 14))), budget: dirPx(m * (tv && tier > 1 ? 0.8 : 1) * 1_000_000), eps: tv ? pick([6, 8, 8, 10, 10])! : 0)
        c.dir?.sid = id; c.dir?.scripts = (d.scripts ?? []) + [s]; c.dir?.wrote = Array(((d.wrote ?? []) + [DirIdea(tone: tone, hero: hero, theme: theme)]).suffix(3))
        return s
    }
    public func dirDraft(_ id: Int) -> DirDraft? { c.dir?.scripts?.first { $0.id == id } }
    func dirPutDraft(_ s: DirDraft) { if let i = c.dir?.scripts?.firstIndex(where: { $0.id == s.id }) { c.dir?.scripts?[i] = s } }
    func dirDrop(_ id: Int) { c.dir?.scripts?.removeAll { $0.id == id } }
    /// The chance one big studio buys it with you attached.
    func dirBuyOdds(_ d: Directing, _ s: DirDraft, _ m: JSON) -> Int {
        var v = 30 + Double(dirAppeal(s) - 50) * 0.9 + Double((m[1].strings.contains(s.genre) ? 12 : -10) + (m[2].int == s.tone ? 8 : 0))
        v += Double(d.rep - [0, 15, 35, 65][s.tier]) * 0.4 + Double(c.st.charm - 50) * 0.25 + Double(c.karma - 50) * 0.06 - Double(max(0, c.stress - 70)) * 0.3
        v += Double(dirRel(d, m[0].string) - 30) * 0.35 + Double((dirLaurel(d) ? 6 : 0) - d.cold * 5 - dirTrouble * 4)
        return max(3, min(90, jsRound(v)))
    }
    /// The honest reason they said no, so you know what to change.
    func dirWhyNot(_ d: Directing, _ s: DirDraft, _ m: JSON) -> String {
        let t = T("DIR"), g = s.genre.lowercased()
        var L: [(Double, String)] = [(m[1].strings.contains(s.genre) ? 0 : 14, "\"We don't really make \(g).\""), (Double(58 - s.q) * 1.1, "\"It isn't ready. The middle sags.\""), (Double(48 - (d.heat?[s.genre] ?? 50)) * 0.7, "\"Nobody is buying \(g) this year.\"")]
        L += [(Double(-t["tone"][s.tone][1].int), "\"It's a bit \(dirTone(s.tone).lowercased()) for us.\""), (Double(-t["end"][s.end][1].int) * 0.9, "\"Does it have to end like that?\"")]
        L += [(Double([0, 15, 35, 65][s.tier] - d.rep) * 0.7, "\"It's a lot of money for someone we don't know.\""), (Double(d.cold * 5), "\"We saw how the last one did.\"")]
        let x = L.max { $0.0 < $1.0 }!
        return x.0 > 3 ? x.1 : "\"We love it. We just don't love it enough.\""
    }
    /// What they pay for the pages alone, on top of a directing fee or as a straight sale.
    public func dirPages(_ d: Directing, _ s: DirDraft) -> Int { jsRound(Double(dirPx([0, 30000, 140000, 450000][s.tier])) * (0.3 + Double(dirAppeal(s)) / 100) * (0.5 + Double(d.rep) / 100) / 100) * 100 }
    /// What your choices do to the finished film: vq is quality, vb is how much people talk about it. The script's own quality already counts the rest.
    func dirVibe(_ s: DirDraft, _ r: inout DirScript) {
        let t = T("DIR")
        r.vq = s.end == 1 ? 2 : 0
        r.vb = t["end"][s.end][3].int + t["rated"][s.rated][2].int + (dirHotTheme(dirD(), s.genre) == s.theme ? 5 : 0) + ((s.seq ?? 0) > 0 ? 8 : 0)
        r.tone = s.tone; r.theme = s.theme; r.rated = s.rated; r.story = s.id; r.seq = s.seq
    }
    func dirGreen(_ s: DirDraft, _ m: JSON) {
        let d = dirD(), name = m[0].string
        var r = DirScript(id: "o\(s.id)", title: s.title, line: s.line, genre: s.genre, tv: s.tv, tier: s.tier, eps: s.eps, budget: s.budget, script: s.q, est: s.q, fee: dirFee(d, s.tier, s.tv, s.budget, s.eps) + dirPages(d, s), share: d.rep >= 60 && !s.tv ? 3 : 0, studio: name)
        r.st = "won"; r.age = c.age; r.major = name; dirVibe(s, &r)
        var x = s; x.deal = r; dirPutDraft(x)
    }

    // MARK: Paying for it yourself
    var dirMinOwn: Int { Pr.px(100_000) }
    func dirOwnTier(_ n: Int) -> Int { n < Pr.px(8_000_000) ? 1 : n < Pr.px(80_000_000) ? 2 : 3 }
    /// Pays back money that is still yours if a film you're paying for stops early.
    func dirRefund(_ p: DirProject) -> Int {
        if p.own != true || p.tier == 0 { return 0 }
        let kept = p.stage == "prep" ? Double(p.budget - p.sunk) - p.cast.reduce(0.0) { $0 + Double($1.a?.pay ?? 0) / 2 } : Double(dirReserve(p)), n = jsRound(max(0, kept) * (p.mine ?? 1))
        c.money += n; return n
    }
    /// The film is finished. A test screening says roughly how it will do, and you choose how the world gets to see it.
    func dirFinish() {
        guard let d = c.dir, var p = d.proj else { return }
        let r = dirResult(d, p), spent = max(1, p.budget - dirReserve(p)), buyer = pick(dirMajors)?[0].string ?? "a studio", mine = p.mine ?? 1
        let test = clamp(r.pop + jsRound(Double(ri(-100, 100) * (115 - c.st.smarts)) / 600)), sale = jsRound(Double(spent) * max(0.1, min(1.2, (Double(r.q + r.pop) / 2 + Double(ri(-8, 8)) - 22) / 60))), reach = max(0.3, min(0.95, 0.3 + Double(fame) / 300 + Double(d.rep) / 300))
        p.stage = "cut"; p.res = r; p.spent = spent; p.test = test; p.sale = sale; p.reach = reach; p.buyer = buyer; c.dir?.proj = p
        var q = Pending(kind: "dirp", id: "sell", title: p.title + " is finished", cat: "Your film", text: "You paid for it, so you decide how people see it. The test audience has gone home, and they left notes.",
            choices: opts(["Sell it to " + buyer, "Share it with a distributor", "Release it yourself"]))
        q.tone = "friend"; q.meters = [PMeter(label: "Test audience", value: test)]
        q.rows = [["You put in", Fmt.money(jsRound(Double(spent) * mine))]] + (mine < 1 ? [["Your part of the earnings", "40%"]] : [])
            + [["Sell it to " + buyer, Fmt.money(sale) + ", for certain"], ["Distributor", "35% of ticket sales"], ["On your own", "50% of tickets, in \(jsRound(reach * 100))% of theaters"]]
        queueP(q)
    }
    func dirSellResolve(_ i: Int) {
        guard c.dir?.proj?.stage == "cut" else { return }
        let n = notices.count; dirRelease(i)
        if notices.count > n { let x = notices[n]; notices.removeSubrange(n...); verdict = (x.title, x.tone); verdictRows = x.rows; verdictMeters = x.meters; verdictArt = nil; verdictKicker = x.kicker }
    }

    // MARK: The big studios
    func dirBigFee(_ d: Directing, _ t: Int, _ budget: Int) -> Int {
        let k = Double(d.rep) / 100, top = dirPx(t == 3 ? 1_500_000 + 20_500_000 * pow(k, 3.5) : 800_000 + 4_200_000 * k * k)
        return jsRound(min(Double(budget) * 0.13, Double(top)) * dirCold(d))
    }
    /// Each big studio has one opening a year, always the next film in one of its running series.
    @discardableResult public func dirBig() -> [DirScript] {
        dirOffers()
        guard var d = c.dir else { return [] }
        if let b = d.big, b.age == c.age { return b.list }
        var fr = d.fr ?? [:], list: [DirScript] = []
        for (i, m) in dirMajors.enumerated() {
            guard let F = pick(m[4].array) else { continue }
            let title = F[0].string, genre = F[1].string, name = m[0].string, n = fr[title] ?? ri(2, 4); fr[title] = n
            let t = ["Action", "Sci-fi", "Adventure", "Fantasy", "Family"].contains(genre) && d.rep >= 55 ? 3 : 2, budget = dirPx(Double(t == 3 ? ri(110, 260) : ri(28, 80)) * 1_000_000), back = d.credits.first { dirCanon($0.title) == title }?.hit == true, deal = d.deal?.studio == name
            let script = ri(38, 80), fee = jsRound(Double(dirBigFee(d, t, budget)) * (back ? 1.25 : 1) * (deal ? 1.25 : 1))
            var r = DirScript(id: "b\(i)", title: "\(title) \(n)", line: F[2].string, genre: genre, tv: false, tier: t, eps: 0, budget: budget, script: script, est: clamp(script + jsRound(Double(ri(-100, 100) * (105 - c.st.smarts)) / 500)), fee: fee, share: d.rep >= 80 ? 2 : 0, studio: name)
            r.st = deal ? "won" : "open"; r.major = name; r.need = t == 3 ? [62, 52, 2] : [42, 36, 1]; r.brand = ri(45, 85); r.back = back; r.vq = -3; r.bonus = jsRound(Double(fee) * 0.25); dirTaste(&r)
            list.append(r)
        }
        d.fr = fr; d.big = DirBig(age: c.age, list: list); c.dir = d
        return list
    }
    /// Every job you could look at right now, wherever it came from.
    func dirJob(_ k: String) -> DirScript? { (dirOffers() + dirBig() + (c.dir?.scripts ?? []).compactMap { $0.deal }.filter { $0.age == c.age }).first { $0.id == k } }
    func dirPutJob(_ r: DirScript) {
        if let i = c.dir?.off?.firstIndex(where: { $0.id == r.id }) { c.dir?.off?[i] = r }
        else if let i = c.dir?.big?.list.firstIndex(where: { $0.id == r.id }) { c.dir?.big?.list[i] = r }
        else if let i = c.dir?.scripts?.firstIndex(where: { $0.deal?.id == r.id }) { c.dir?.scripts?[i].deal = r }
    }
    /// Sometimes the phone rings.
    func dirCall() {
        guard let d = c.dir, d.proj == nil, d.rep >= 50, d.rang == nil || c.age - d.rang! >= 3, ch(0.35) else { return }
        let L = dirBig().filter { $0.st == "open" && dirGap(d, $0.tier, $0.need).isEmpty && dirBound(d, $0.studio).isEmpty && dirRel(d, $0.studio) >= 25 }
        guard let r = pick(L) else { return }
        c.dir?.rang = c.age
        var q = Pending(kind: "dirp", id: "call", title: r.studio + " is on the line", cat: "Phone call", text: "They want you for \(r.title). No pitch and no meeting. \(r.line)", choices: opts(["Say yes", "Ask for 20% more", "Turn them down"]))
        q.tone = "friend"; q.ctx = ["k": r.id]; q.rows = [["Your fee", Fmt.money(r.fee)], ["If it's a hit", "+" + Fmt.money(r.bonus ?? 0)], ["Budget", Fmt.money(r.budget)]]; q.meters = [PMeter(label: "Script", value: r.est)]
        queueP(q)
    }
    func dirCallResolve(_ k: String, _ i: Int) {
        guard var r = dirBig().first(where: { $0.id == k }), let d = c.dir, d.proj == nil, r.st == "open" else { return }
        if i == 2 { dirBond(r.major, -3); r.st = "closed"; dirPutJob(r); write("You told \(r.studio) that you were busy. They said they'd remember that."); return }
        if i == 1 {
            if ch(max(0.1, min(0.85, 0.4 + Double(d.rep - 50) / 120 + Double(c.st.charm - 50) / 250))) { r.fee = jsRound(Double(r.fee) * 1.2); r.bonus = jsRound(Double(r.fee) * 0.25) }
            else if ch(0.4) { r.st = "closed"; dirPutJob(r); write("\(r.studio) laughed, and then they hung up."); plainVerdict("They hung up", false, "Phone call", [["Studio relationship", "−4"]]); dirBond(r.major, -4); return }
        }
        r.st = "closed"; dirPutJob(r); dirStart(r)
        write("You signed on to direct \(r.title) for \(Fmt.money(r.fee)).")
        plainVerdict("You're the director", true, "Contract", [["Your fee", Fmt.money(r.fee)], ["Next", "Cast it and split the budget"]])
    }
    /// Actors from your films who are still in your life.
    public func dirPals(_ d: Directing) -> [Person] {
        let on = Set((d.proj?.cast ?? []).compactMap { $0.a?.id }), ids = Set(d.credits.flatMap { $0.cast.compactMap { $0.id } })
        return c.people.filter { $0.alive && ids.contains($0.id) && !on.contains($0.id) }.sorted { $0.close > $1.close }
    }
    public func dirPitchLeft() -> Int { max(0, 4 - yrCount("dirPitch")) }
    public var dirGigsLeft: Int { max(0, 2 - yrCount("dirGig")) }
    public var dirWroteThisYear: Bool { yrCount("dirWrite") > 0 }
    public var dirLunched: Bool { yrCount("dirLunch") > 0 }
    /// "A happy ending" reads as "Happy ending" on the script's page.
    public func dirEnding(_ i: Int) -> String {
        let t = T("DIR")["end"][i][0].string
        return t.hasPrefix("A ") ? Fmt.cap(String(t.dropFirst(2))) : t
    }
    public func dirRating(_ i: Int) -> String { T("DIR")["rated"][i][0].string }

    // MARK: Popups: jobs and films
    private var never: (String, String) { ("Never mind", "cancel") }
    private func dirFeeText(_ r: DirScript) -> String { r.tv ? "\(r.eps) × \(Fmt.money(jsRound(Double(r.fee) / Double(max(1, r.eps)))))" : Fmt.money(r.fee) }
    func dirScriptOp(_ op: String, _ id: String, _ arg2: String, _ v: [Int]) -> Result {
        if let p = c.dir?.proj { return dirNo("Finish \(p.title) first.") }
        guard var r = dirJob(id), let d = c.dir else { return dirNo("That script is gone.") }
        if c.age < 18 { return dirNo("Studios only hire adults. Make short films until you're 18.") }
        if r.st == "closed" { return dirNo("They hired someone else.") }
        let left = 4 - yrCount("dirPitch"), bound = dirBound(d, r.studio), gap = bound.isEmpty ? dirGap(d, r.tier, r.need) : bound, odds = dirPitch(d, r), drags = dirDrags(d), t = T("DIR"), themes = dirThemes(r.genre)
        if r.st == "open" {
            if op == "pitch" || op == "pitchDo" {
                if !gap.isEmpty { return dirNo(gap) }
                if left <= 0 { return dirNo("You've pitched four times this year. New scripts arrive on your birthday.") }
                let like = r.like ?? [0, 0], tones = t["tone"].array.map { $0[0].string }
                if op == "pitch" {
                    let want = r.hint == 1 ? "it to be about \"\(themes[like[1]].lowercased())\"" : "something " + tones[like[0]].lowercased()
                    return dirAsk("Your Idea", "Tell \(r.studio) how you'd make \(r.title). You've heard they want \(want).", [("Your chances", "\(odds)% before your idea"), ("The right idea", "Adds up to 20%"), ("Popular this year", dirHotTheme(d, r.genre))],
                        [("Make the pitch", "pitchDo|" + r.id), never], cat: "The pitch", forms: [FormPick("Tone", tones), FormPick("Theme", themes)])
                }
                let tn = max(0, min(tones.count - 1, v.first ?? 0)), th = max(0, min(themes.count - 1, v.count > 1 ? v[1] : 0)), fits = dirSuits(tn, r.genre), mind = (tn == like[0] ? 12 : fits ? 0 : -14) + (th == like[1] ? 8 : -2)
                yrBump("dirPitch")
                if !ch(Double(max(3, min(95, odds + mind))) / 100) {
                    r.st = "closed"; dirPutJob(r); dirBond(r.major, -1)
                    let to = d.rival != nil && ch(0.4) ? d.rival!.name + ", your rival" : "another director"
                    return dirDone("They passed", (!fits ? pickS(["\"A \(tones[tn].lowercased()) \(r.genre.lowercased())?\" they said, and looked at the door.", "They asked if you were joking. You weren't."])
                        : pickS(["You talked for 20 minutes. They looked at their phones for 15.", "They loved your ideas and hired someone else.", "They said they'd call. They called someone else."])) + " \(r.title) went to \(to).", "no")
                }
                r.st = "won"; r.tone = tn; r.theme = themes[th]; r.vq = (r.vq ?? 0) + (fits ? 3 : -3); r.vb = (r.vb ?? 0) + (r.theme == dirHotTheme(d, r.genre) ? 5 : 0); dirPutJob(r)
            } else {
                var rows = [("Type", "\(dirKind(r.tv, r.tier)) · \(r.genre)")]
                if let a = r.rated { rows.append(("Audience", t["rated"][a][0].string)) }
                rows += [("Studio", r.studio), ("Budget", Fmt.money(r.budget) + (r.tv ? " a season" : "")), ("Your fee", dirFeeText(r))]
                if let b = r.bonus { rows.append(("If it's a hit", "+" + Fmt.money(b))) }
                if r.share > 0 { rows.append(("Ticket sales", "\(r.share)% to you")) }
                if gap.isEmpty { rows.append(("Your pitch", "\(odds)% chance" + (drags.isEmpty ? "" : " · held back by " + drags.joined(separator: ", ")))) }
                return dirAsk(r.title, r.line + (gap.isEmpty ? "" : " " + gap), rows, !gap.isEmpty || left <= 0 ? [("Back", "cancel")] : [("Pitch your idea", "pitch|" + r.id), never], cat: r.tv ? "Television" : "Film",
                    meters: [("Script", r.est), ("Demand for \(r.genre.lowercased())", d.heat?[r.genre] ?? 50)], warn: gap.isEmpty && left <= 0 ? "You've used all four pitches this year." : "")
            }
        }
        let pts = r.tv ? 0 : r.tier == 1 ? 3 : r.tier == 2 ? 2 : d.rep >= 90 ? 8 : d.rep >= 75 ? 4 : 1
        if op == "bid" && r.bid != true {
            let points = arg2 == "1" && !r.tv, n = max(5, min(85, jsRound(30 + Double(d.rep - (r.need ?? dirNeed(r.tier))[0]) * 0.8 + Double(c.st.charm - 50) * 0.3 - (points ? 8 : 0))))
            r.bid = true
            if ch(Double(n) / 100) {
                if points { r.share += pts } else { r.fee = jsRound(Double(r.fee) * 1.2 / Double(max(1, r.eps))) * max(1, r.eps); if r.bonus != nil { r.bonus = jsRound(Double(r.fee) * 0.25) } }
                r.said = "They agreed."
            } else if ch(0.15) { r.st = "closed"; dirPutJob(r); return dirDone("Offer withdrawn", "They didn't like being pushed, so they hired someone cheaper.", "no") }
            else { r.said = "They wouldn't move." }
            dirPutJob(r)
        }
        if op == "take" {
            if !gap.isEmpty { return dirNo(gap) }
            r.st = "closed"; dirPutJob(r); dirStart(r); if let x = r.story { dirDrop(x) }
            return dirDone("You're the director", "\(r.title) is yours. Find your cast, split up the budget, then start filming.")
        }
        var rows = [("Your fee", dirFeeText(r))]
        if !r.tv { rows.append(("Ticket sales", r.share > 0 ? "\(r.share)% to you" : "None")) }
        if let b = r.bonus { rows.append(("If it's a hit", "+" + Fmt.money(b))) }
        rows.append(("Budget to work with", Fmt.money(r.budget)))
        var b = [("Take the job", "take|" + r.id)]
        if r.bid != true { b.append(("Ask for 20% more", "bid|\(r.id)|0")); if !r.tv { b.append(("Ask for \(pts)% of ticket sales", "bid|\(r.id)|1")) } }
        let yours = r.story != nil
        return dirAsk(yours ? "They want your script!" : "You got the job!", (r.said.map { $0 + " " } ?? "") + "\(r.studio)\(yours ? " will pay for " : " wants you for ")\(r.title)\(yours ? ", with you directing." : ".")" + (r.bid == true ? "" : " You can push once for better terms. They might walk away."), rows, b + [never], cat: "Contract")
    }
    /// The next film in a story you wrote, once it's a hit and you haven't already written or made it.
    private func dirCanSequel(_ i: Int) -> Bool {
        guard let d = c.dir, i >= 0, i < d.credits.count else { return false }
        let k = d.credits[i], name = dirCanon(k.title)
        return k.hit && k.tier > 0 && !k.tv && k.story == true && !(d.scripts ?? []).contains { dirCanon($0.title) == name } && !d.credits.prefix(i).contains { dirCanon($0.title) == name }
    }
    func dirCreditCard(_ i: Int) -> Result {
        guard let d = c.dir, i >= 0, i < d.credits.count else { return dirNo("That title is unavailable.") }
        let k = d.credits[i]
        var rows = [("Type", "\(dirKind(k.tv, k.tier)) · \(k.genre)")]
        if let t = k.tone { rows.append(("Style", dirTone(t) + (k.theme.map { " · " + $0 } ?? ""))) }
        rows += [("Starring", k.cast.prefix(2).map { $0.n }.joined(separator: ", ")), ("Budget", Fmt.money(k.budget))]
        if k.own == true { rows += [k.sold.map { ("Sold to", $0) } ?? ("Ticket sales", Fmt.money(k.box)), ("You put in", Fmt.money(k.put ?? 0)), ("You got back", Fmt.money(k.got ?? 0))] }
        else { if k.take != nil { rows.append(("Ticket sales", Fmt.money(k.box))) }; rows.append(("You earned", Fmt.money(k.pay))) }
        if let n = k.noms { rows.append(("Awards", "\(k.wins ?? 0) won of \(n)")) } else if !k.prize.isEmpty { rows.append(("Festival prize", k.prize)) }
        return dirAsk(k.title, (k.tv ? "Season \(k.season). " : "") + "Released when you were \(k.age).", rows, (dirCanSequel(i) ? [("Write a sequel", "sequel|\(i)")] : []) + [("Back", "cancel")], cat: k.flop ? "Flop" : k.hit ? "Hit" : "Your films",
            meters: [("Critics", k.q), ("Audience", k.pop)] + zip(["Effects", "Sets", "Camera", "Music", "Marketing"], k.rates ?? []).map { ($0, $1) })
    }
    private var dirWriteStop: String? { (c.dir?.scripts ?? []).count >= 5 ? "Your drawer is full. Get rid of a script first." : yrCount("dirWrite") > 0 ? "You've already written a script this year." : nil }
    func dirSequel(_ i: Int) -> Result {
        guard let d = c.dir, i >= 0, i < d.credits.count, d.credits[i].story == true, d.credits[i].hit, !d.credits[i].tv else { return dirNo("You can't write a sequel to that.") }
        if let s = dirWriteStop { return dirNo(s) }
        if !dirCanSequel(i) { return dirNo("You've already written that sequel.") }
        yrBump("dirWrite"); dirOffers()
        let k = d.credits[i], seq = (k.seq ?? 0) + 1, tier = min(3, k.tier + 1), id = (d.sid ?? 0) + 1, m = tier == 1 ? Double(ri(30, 70)) / 10 : tier == 2 ? Double(ri(25, 65)) : Double(ri(110, 220))
        var q = Double(k.script ?? 50) * 0.45 + Double(c.st.smarts) * 0.15 + Double(d.skill) * 0.1
        q += Double(writeTalent) * 0.15 + 8 - Double(seq * 4)
        let s = DirDraft(id: id, title: "\(dirCanon(k.title)) \((dirNum(k.title) ?? 1) + 1)", line: k.line ?? "The story isn't over.", genre: k.genre, tv: false, tier: tier, rated: k.rated ?? 1, hero: 0, theme: k.theme ?? dirThemes(k.genre).first ?? "", tone: k.tone ?? 0, end: 0, age: c.age,
            q: max(10, min(92, jsRound(q) + ri(-8, 8))), budget: dirPx(m * 1_000_000), eps: 0, seq: seq)
        c.dir?.sid = id; c.dir?.scripts = (c.dir?.scripts ?? []) + [s]
        return dirDone(s.title, "People already know the name, so studios will like it more. The story is harder the second time.")
    }

    // MARK: Popups: your scripts
    func dirWriteOp(_ op: String, _ arg: String, _ v: [Int]) -> Result {
        if let s = dirWriteStop { return dirNo(s) }
        dirOffers()
        let d = dirD(), t = T("DIR"), G = dirGenres
        func n(_ i: Int, _ hi: Int) -> Int { max(0, min(hi, i < v.count ? v[i] : 0)) }
        func names(_ k: String) -> [String] { t[k].array.map { $0[0].string } }
        if op == "new" {
            return dirAsk("Write a Script", "What do you want to make? Bigger films are harder to sell.", [], [("Next", "new2"), never], cat: "Writing", forms: [
                FormPick("Format", ["Film", "TV show"]), FormPick("Genre", G.map { let h = d.heat?[$0] ?? 50; return $0 + (h >= 70 ? " (in demand)" : h <= 30 ? " (out of fashion)" : "") }),
                FormPick("Size", ["Small", "Medium", "Epic"], values: [1, 2, 3]), FormPick("Audience", names("rated"), val: 1)])
        }
        if op == "new2" {
            let a = [n(0, 1), n(1, G.count - 1), max(1, n(2, 3)), n(3, 2)], g = G[a[1]]
            return dirAsk("Your Story", "People can't get enough of \"\(dirHotTheme(d, g).lowercased())\" this year.", [], [("Write it", "newDo|" + a.map(String.init).joined(separator: ",")), never], cat: g + (a[0] == 1 ? " show" : " film"),
                forms: [FormPick("Who is it about?", names("hero")), FormPick("Theme", dirThemes(g)), FormPick("Tone", names("tone")), FormPick("How does it end?", names("end"))])
        }
        yrBump("dirWrite"); add("stress", 4)
        var a = arg.components(separatedBy: ",").prefix(4).map { Int($0) ?? 0 }; while a.count < 4 { a.append(0) }
        let s = dirWrite(a + [n(0, 99), n(1, 99), n(2, 99), n(3, 99)])
        return dirDone(s.title, s.line + (s.twist == true ? " Nobody will see the ending coming." : s.twist == false ? " Everyone will see the twist coming." : "") + (s.stale == true ? " It feels a lot like your last one." : ""),
            rows: [["Type", (s.tv ? "TV show" : "Film") + " · " + s.genre]], meters: [("Script", s.q), ("Studio appeal", dirAppeal(s))])
    }
    func dirDraftOp(_ op: String, _ id: Int, _ arg2: String, _ arg3: String, _ v: [Int]) -> Result {
        guard var s = dirDraft(id) else { return dirNo("That script is gone.") }
        dirOffers()
        let d = dirD(), bars = [("Script", s.q), ("Studio appeal", dirAppeal(s))]
        switch op {
        case "title":
            if (s.seq ?? 0) == 0 { s.title = dirNewTitle(s.genre); dirPutDraft(s) }
            return dirDone("A new title", "It's now called \(s.title).")
        case "toss": return dirAsk("Throw It Away", "Throw out \(s.title)? You can't get it back.", [], [("Throw it away", "tossDo|\(id)"), never], cat: "Writing")
        case "tossDo": dirDrop(id); return dirDone("Gone", "You threw out \(s.title). The bin liked it.", "")
        case "rework":
            if s.worked == c.age { return dirNo("You've worked on it enough this year.") }
            if s.draft >= 4 { return dirNo("There's nothing left to fix. It's as good as it will get.") }
            return dirAsk("Rework \(s.title)", "Every studio will look at a new draft again, even the ones that passed.", [("Make it better", "Usually script +7"), ("Make it easier to sell", "Appeal +10, script −4"), ("Stress", "+3")],
                [("Make it better", "reworkDo|\(id)|0"), ("Make it easier to sell", "reworkDo|\(id)|1"), never], cat: "Writing", meters: bars)
        case "reworkDo":
            if s.worked == c.age || s.draft >= 4 { return dirNo("You've worked on it enough this year.") }
            s.worked = c.age; s.draft += 1; s.tried = [:]; s.deal = nil; add("stress", 3); var good = true
            if arg2 == "1" { s.sweet = (s.sweet ?? 0) + 12; s.q = max(5, s.q - 4) }
            else { good = ch(max(0.2, min(0.92, 0.56 + Double(c.st.smarts - 50) / 160 + Double(d.skill) / 600 + Double(writeTalent) / 350))); s.q = max(5, min(97, s.q + (good ? 7 : -2))) }
            dirPutDraft(s)
            return dirDone("Draft \(s.draft)", arg2 == "1" ? "You cut the slow parts and added a dog. Studios will like it more." : good ? "You found the scene the whole story was missing." : "You moved everything around and then moved most of it back.", good ? "yes" : "no", meters: [("Script", s.q), ("Studio appeal", dirAppeal(s))])
        default: break
        }
        if c.age < 18 { return dirNo("You need to be 18 to sign a contract. Keep writing until then.") }
        // Selling the pages and walking away.
        if op == "sell" || op == "sellDo" {
            let price = dirPages(d, s), app = dirAppeal(s), n = max(5, min(85, jsRound(20 + Double(app - 40) * 1.1)))
            if d.deal != nil { return dirNo(dirBound(d, "")) }
            if s.offered == s.draft { return dirNo("Nobody wanted to buy this draft. Rework it and try again.") }
            if op == "sell" { return dirAsk("Sell the Script", "Take the money and let someone else direct it.", [("They'd pay about", Fmt.money(price)), ("Chance of a buyer", "\(n)%")], [("Sell it", "sellDo|\(id)"), never], cat: "Writing", warn: "You won't get it back, even if it becomes a hit.") }
            if !ch(Double(n) / 100) { s.offered = s.draft; dirPutDraft(s); return dirDone("No buyers", "Your script went to eleven offices and came back with eleven coffee rings.", "no") }
            dirDrop(id); c.dir?.sold = (d.sold ?? []) + [DirSold(title: s.title, q: s.q, app: app, due: c.age + ri(1, 2))]
            c.money += price; c.dirPay = (c.dirPay ?? 0) + price; dirRep(2, 30)
            return dirDone("Sold", "Someone paid \(Fmt.money(price)) for \(s.title). You'll have to buy a ticket like everyone else.")
        }
        if let p = d.proj { return dirNo("Finish \(p.title) first.") }
        let M = dirMajors
        if op == "shop" {
            let L = M.indices.filter { s.tried[M[$0][0].string] != s.draft && dirBound(d, M[$0][0].string).isEmpty }
            if L.isEmpty { return dirNo(d.deal != nil ? dirBound(d, "") + " They've already passed on this draft." : "Every studio has seen this draft. Rework it, sell it or pay for it yourself.") }
            return dirAsk("Pitch \(s.title)", "Every studio has its own taste. Each one looks at a draft once.", [("Asking for", Fmt.money(s.budget) + (s.tv ? " a season" : "")), ("Pitches left", "\(dirPitchLeft()) this year")], [("Next", "shopAsk|\(id)"), never], cat: "The pitch",
                forms: [FormPick("Studio", L.map { M[$0][0].string + " · " + M[$0][1].strings.prefix(3).joined(separator: ", ") }, values: L)])
        }
        if op == "shopAsk" || op == "shopDo" {
            let mi = op == "shopDo" ? Int(arg2) ?? -1 : v.first ?? -1
            guard mi >= 0, mi < M.count, s.tried[M[mi][0].string] != s.draft else { return dirNo("They've already seen this draft.") }
            let m = M[mi], name = m[0].string, b = dirBound(d, name), gap = b.isEmpty ? dirGap(d, s.tier) : b, n = dirBuyOdds(d, s, m), left = dirPitchLeft(), G = m[1].strings
            if op == "shopAsk" {
                return dirAsk(name, "\(m[3].string) They like \(dirTone(m[2].int).lowercased()) \(G[0].lowercased()) and \(G[1].lowercased())." + (gap.isEmpty ? "" : " " + gap), !gap.isEmpty ? [("For a film this size", Fmt.money(s.budget))] : [("Asking for", Fmt.money(s.budget)), ("Your chances", "\(n)%")],
                    !gap.isEmpty || left <= 0 ? [("Back", "cancel")] : [("Pitch it", "shopDo|\(id)|\(mi)"), never], cat: "The pitch", meters: [("Studio appeal", dirAppeal(s)), ("Relationship", dirRel(d, name))],
                    warn: !gap.isEmpty ? "You could write something smaller, sell it, or pay for it yourself." : left <= 0 ? "You've used all four pitches this year." : "")
            }
            if !gap.isEmpty { return dirNo(gap) }
            if left <= 0 { return dirNo("You've pitched four times this year.") }
            yrBump("dirPitch"); s.tried[name] = s.draft; dirPutDraft(s); let x = ri(1, 100)
            if x <= n { dirGreen(s, m); return dirScriptOp("view", "o\(id)", "", []) }
            var out: [(String, String)] = s.tv ? [] : [("Pay for it yourself", "fund|\(id)")]
            if x <= n + 18 && (s.end != 0 || s.tone != m[2].int) {
                return dirAsk("Yes, if...", "\(name) will make \(s.title) if you change it. They want it \(dirTone(m[2].int).lowercased())\(s.end != 0 ? ", with a happy ending" : "").", [("Budget", Fmt.money(s.budget)), ("Script", "−6")],
                    [("Make the changes", "notes|\(id)|\(mi)")] + out + [("Put it in the drawer", "cancel")], cat: "Notes", meters: [("Script", s.q)])
            }
            if s.draft < 4 && s.worked != c.age { out.append(("Rework it", "rework|\(id)")) }
            return dirAsk("They passed", "\(name) won't make \(s.title). \(dirWhyNot(d, s, m))", [], out + [("Put it in the drawer", "cancel")], cat: "The pitch", meters: bars)
        }
        if op == "notes" {
            let mi = Int(arg2) ?? -1
            guard mi >= 0, mi < M.count, s.tried[M[mi][0].string] == s.draft, dirBound(d, M[mi][0].string).isEmpty, dirGap(d, s.tier).isEmpty else { return dirNo("That offer is gone.") }
            s.q = max(5, s.q - 6); s.tone = M[mi][2].int; s.end = 0; dirPutDraft(s); dirGreen(s, M[mi]); dirBond(M[mi][0].string, 3)
            return dirScriptOp("view", "o\(id)", "", [])
        }
        // Your own money.
        if s.tv { return dirNo("A show needs a network. You can only pay for films yourself.") }
        if d.deal != nil { return dirNo(dirBound(d, "")) }
        let lo = dirMinOwn, hi = min(c.money, Pr.px(150_000_000))
        if hi < lo { return dirNo("The smallest real film costs \(Fmt.money(lo)).") }
        if op == "fund" {
            var r = dirAsk("Pay for It Yourself", "No studio and no notes. If \(s.title) flops, your money is gone. If it works, you keep the profit.", [("Your money", Fmt.money(c.money)), ("A fuller crew", "From \(Fmt.money(Pr.px(8_000_000)))")], [("Next", "fund2|\(id)"), never], cat: "Your money", meters: [("Script", s.q)])
            r.ask?.formLabel = "You put in"; r.ask?.rangeMin = lo; r.ask?.rangeMax = hi; r.ask?.rangeVal = max(lo, min(hi, jsRound(Double(c.money) * 0.25 / 1000) * 1000))
            return r
        }
        let n = max(lo, min(hi, (op == "fundDo" ? Int(arg3) : v.first) ?? lo)), can = d.rep >= 12
        if op == "fund2" {
            return dirAsk("Who's Paying?", "Investors would match your \(Fmt.money(n)), so the film gets twice the budget. They'd keep 60% of what comes back.", [("On your own", "Budget " + Fmt.money(n)), ("With investors", can ? "Budget " + Fmt.money(n * 2) : "Needs reputation 12")],
                [("Do it alone", "fundDo|\(id)|0|\(n)")] + (can ? [("Bring in investors", "fundDo|\(id)|1|\(n)")] : []) + [never], cat: "Your money", warn: Double(n) > Double(c.money) * 0.6 ? "That's most of what you have." : "")
        }
        let two = arg2 == "1" && can, total = n * (two ? 2 : 1)
        c.money -= n
        var r = DirScript(id: "", title: s.title, line: s.line, genre: s.genre, tv: false, tier: dirOwnTier(total), eps: 0, budget: total, script: s.q, est: s.q, fee: 0, share: 0, studio: "Your own production")
        dirVibe(s, &r); dirStart(r, own: true, mine: two ? 0.5 : 1); dirDrop(id)
        return dirDone("It's your film", "\(s.title) has a budget of \(Fmt.money(total)). Find your cast, split up the money, then start filming.")
    }

    // MARK: Popups: studios and quick jobs
    func dirStudioOp(_ op: String, _ i: Int) -> Result {
        let M = dirMajors; guard i >= 0, i < M.count else { return dirNo("They're not in.") }
        dirBig()
        let d = dirD(), name = M[i][0].string, rel = dirRel(d, name)
        switch op {
        case "lunch", "lunchDo":
            let cost = Pr.px(400), n = max(15, min(92, jsRound(55 + Double(c.st.charm - 50) * 0.5 + Double(c.karma - 50) * 0.1)))
            if yrCount("dirLunch") > 0 { return dirNo("You've done enough networking for one year.") }
            if c.money < cost { return dirNo("You need \(Fmt.money(cost)) for lunch.") }
            if op == "lunch" { return dirAsk("Lunch With \(name)", "Buy lunch for someone who can say yes.", [("Costs", Fmt.money(cost)), ("If it goes well", "\(n)% · relationship +8"), ("If not", "Relationship −3")], [("Book a table", "lunchDo|\(i)"), never], cat: "Networking", meters: [("Relationship", rel)]) }
            yrBump("dirLunch"); c.money -= cost; let ok = ch(Double(n) / 100); dirBond(name, ok ? 8 : -3)
            return dirDone(ok ? "A good lunch" : "A long lunch", ok ? pickS(["You didn't mention work until dessert. It worked.", "They laughed at your story about the wet sofa."]) : pickS(["They took three calls and left before the bill.", "You knocked a full glass into the wrong lap."]), ok ? "yes" : "no", meters: [("Relationship", dirRel(dirD(), name))])
        case "undeal", "undealDo":
            guard let deal = d.deal, deal.studio == name else { return dirNo("You don't have a deal with them.") }
            if let p = d.proj, p.major == name { return dirNo("Finish \(p.title) first.") }
            if op == "undeal" { return dirAsk("Break the Deal", "Walk away from \(name) with \(deal.left) left to make.", [("Reputation", "−8"), ("Relationship", "−35")], [("Break it", "undealDo|\(i)"), never], cat: "Contract") }
            c.dir?.deal = nil; dirRep(-8); dirBond(name, -35)
            return dirDone("Deal broken", "\(name) took your name off the parking space.", "no")
        default:
            if let x = d.deal { return dirNo("You already have a deal with \(x.studio).") }
            if rel < 55 { return dirNo("They want to know you better first.") }
            if d.rep < 50 { return dirNo("They want reputation 50. Yours is \(d.rep).") }
            if let p = d.proj, p.major != name { return dirNo("Finish \(p.title) first.") }
            if op == "deal" { return dirAsk("Three-Film Deal", "\(name) wants your next three films. You can't work for anyone else until they're done.", [("Your fee", "25% higher"), ("Pitching", "None needed for their films"), ("Runs for", "7 years at most")], [("Sign it", "dealDo|\(i)"), never], cat: "Contract", meters: [("Relationship", rel)]) }
            c.dir?.deal = DirDeal(studio: name, left: 3, age: c.age)
            if var r = c.dir?.big?.list.first(where: { $0.id == "b\(i)" }), r.st == "open" { r.st = "won"; r.fee = jsRound(Double(r.fee) * 1.25); r.bonus = jsRound(Double(r.fee) * 0.25); dirPutJob(r) }
            return dirDone("Signed", "Your next three films belong to \(name). There's a parking space with your name on it.")
        }
    }
    func dirGig(_ op: String, _ i: Int) -> Result {
        if c.age < 18 { return dirNo("You need to be 18 for paid directing work.") }
        let d = dirD(), rep = Double(d.rep)
        let J: [(String, Int, Int, Double)] = [("Commercial", dirPx(8000 + rep * 900), 2, 0.75 + Double(c.st.charm - 50) / 250), ("Music video", dirPx(4000 + rep * 350), 3, 0.55 + Double(c.st.mood - 50) / 300 + Double(d.skill) / 400), ("TV episode", dirPx(42000 + rep * 400), 4, 0.5 + Double(d.skill) / 250 + Double(c.st.smarts - 50) / 300)]
        func can(_ i: Int) -> Bool { i < 2 || d.rep >= 20 && d.skill >= 25 }
        if yrCount("dirGig") >= 2 { return dirNo("You've taken two quick jobs this year. That's plenty.") }
        if op == "gig" {
            return dirAsk("Quick Jobs", "A few days of work between bigger things. Do it well and people hear about it.", J.indices.map { (J[$0].0, can($0) ? "\(Fmt.money(J[$0].1)) · craft \(d.skill >= 75 ? "+0" : learnText(J[$0].2).lowercased())" : "Needs reputation 20, craft 25") },
                J.indices.filter(can).map { (J[$0].0, "gigDo|\($0)") } + [never], cat: "Work", meters: [("Film craft", d.skill)])
        }
        guard i >= 0, i < 3, can(i) else { return dirNo("That job isn't open to you.") }
        let j = J[i]; yrBump("dirGig"); c.money += j.1; c.dirPay = (c.dirPay ?? 0) + j.1
        let ok = ch(max(0.15, min(0.92, j.3))); dirLearn(j.2, 75); dirRep(ok ? 2 : -1, [20, 30, 45][i]); add("stress", 2)
        let good = ["You made a mop look heroic. The mop company cried.", "The band hated it. The fans watched it nine million times.", "You directed episode six. It's the one everybody talks about."], bad = ["You filmed a sandwich for 14 hours. It wilted.", "The singer walked out, so you filmed the drummer.", "You directed episode six. The network showed episode seven instead."]
        return dirDone(j.0, (ok ? good : bad)[i] + " You were paid \(Fmt.money(j.1)).", ok ? "yes" : "no", meters: [("Film craft", c.dir?.skill ?? 0), ("Reputation", c.dir?.rep ?? 0)])
    }
}
