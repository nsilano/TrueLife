import SwiftUI

/// Movie director screens. `page`: home, scripts, cast, part|index, films, awards, pals, drawer, script|id, studios, studio|index.
struct DirectorScreen: View {
    @Environment(GameStore.self) private var store
    let page: String

    private func act(_ command: String) { store.run { store.game.dirAction(command) } }
    private func link(_ dest: String, _ title: String, _ sub: String, title2: String? = nil, bar: Int? = nil, off: Bool = false) -> some View {
        NavigationLink(value: Route.director(dest)) { Row(icon: "film", title: title, title2: title2, sub: sub, bar: bar, nav: true, off: off) }.buttonStyle(.plain).disabled(off)
    }
    private func genreArt(_ tv: Bool, _ genre: String) -> String? { tv ? Art.tvGenre[genre] : Game.genreArt[genre] }
    private var slot: Int { Int(page.components(separatedBy: "|").last ?? "") ?? 0 }
    private var title: String {
        switch page {
        case "scripts": return "Find a Project"
        case "cast": return "Cast"
        case "films": return "Your Films"
        case "awards": return "Your Awards"
        case "pals": return "Past Cast"
        case "drawer": return "Your Scripts"
        case "studios": return "Big Studios"
        default:
            if page.hasPrefix("script|") { return store.game.dirDraft(slot) == nil ? "Your Scripts" : "Script" }
            if page.hasPrefix("studio|") { return "Studio" }
            guard page.hasPrefix("part|"), let p = store.c.dir?.proj, slot < p.cast.count else { return "Movie Director" }
            return p.cast[slot].a == nil ? p.cast[slot].role + " Role" : "Cast Member"
        }
    }

    var body: some View {
        let _ = store.rev
        let g = store.game, d = g.dirView
        Page(title: title) {
            if let stop = g.dirStop { Note(stop) }
            else if page == "scripts" && d.proj == nil { scripts(g) }
            else if page == "cast", let p = d.proj { castList(g, p) }
            else if page == "films" { films(g, d) }
            else if page == "awards" { awards(g, d) }
            else if page == "pals" { pals(g, d) }
            else if page.hasPrefix("script|"), let s = g.dirDraft(slot) { script(g, d, s) }
            else if page == "drawer" || page.hasPrefix("script|") { drawer(g, d) }
            else if page == "studios" && g.c.age >= 18 { studios(g) }
            else if page.hasPrefix("studio|"), g.c.age >= 18, slot < g.dirMajors.count { studio(g, slot) }
            else if page.hasPrefix("part|"), let p = d.proj, slot < p.cast.count { part(g, p, slot) }
            else { home(g, d) }
        }
    }

    private func many(_ n: Int, _ one: String) -> String { "\(n) \(one)\(n == 1 ? "" : "s")" }
    private func drawerLink(_ d: Directing) -> some View {
        let n = d.scripts?.count ?? 0
        return link("drawer", "Your Scripts", n > 0 ? many(n, "script") + " in the drawer" : "Write your own story")
    }
    @ViewBuilder private func home(_ g: Game, _ d: Directing) -> some View {
        let kid = g.c.age < 18, wins = d.awards.filter { $0.won }.count, noms = d.awards.filter { $0.kind != "worst" }.count, old = g.dirPals(d).count, gigs = g.dirGigsLeft
        Row(icon: "film", title: "You", sub: "Reputation", bar: d.rep) { act("me") }
        if let p = d.proj { project(g, p) } else {
            SectionTitle("Find work")
            drawerLink(d)
            link("scripts", "Find a Project", kid ? "Unlocks at age 18" : "\(g.dirPitchLeft()) pitches left this year", off: kid)
            link("studios", "Big Studios", kid ? "Unlocks at age 18" : d.deal.map { "\($0.left) left on your \($0.studio) deal" } ?? "Running film series and the biggest fees", off: kid)
            Row(icon: "film", title: "Make a Short Film", sub: "Your story, your money") { act("short") }
        }
        SectionTitle("Your career")
        if d.proj != nil { drawerLink(d) }
        Row(icon: "film", title: "Quick Jobs", sub: kid ? "Unlocks at age 18" : gigs > 0 ? "Commercials, music videos and TV" : "Done for this year", off: kid || gigs <= 0) { act("gig") }
        Row(icon: "film", title: "Learn the Craft", sub: "Film craft", bar: d.skill) { act("learn") }
        link("films", "Your Films", "\(d.credits.count) released", off: d.credits.isEmpty)
        link("awards", "Your Awards", many(wins, "win") + " from " + many(noms, "nomination"), off: d.awards.isEmpty)
        link("pals", "Past Cast", old > 0 ? many(old, "actor") + " you still know" : "Nobody yet", off: old == 0)
    }

    @ViewBuilder private func project(_ g: Game, _ p: DirProject) -> some View {
        let prep = p.stage == "prep", ready = g.dirReady(p), filled = p.cast.filter { $0.a != nil }.count, full = filled == p.cast.count, wrote = p.wrote == true, pressed = p.pressed == g.c.age, boss = p.tier > 0 && p.own != true
        Row(icon: "film", art: genreArt(p.tv, p.genre), title: p.title, title2: "(\(p.genre))", sub: prep ? "Getting ready · Script" : "Filming · Script", bar: p.script) { act("project") }
        SectionTitle("On this \(p.tv ? "show" : "film")")
        link("cast", "Cast", full ? "Performance" : "\(filled) of \(p.cast.count) parts filled", bar: full ? g.dirCastScore(p) : nil)
        Row(icon: "film", title: "Budget", sub: !prep ? "\(Fmt.money(max(0, g.dirReserve(p)))) left for surprises" : p.alloc != nil ? "Look and sound" : "\(Fmt.money(g.dirLeft(p))) to split up", bar: prep && p.alloc != nil ? g.dirFit(p) : nil, off: !prep) { act("budget") }
        Row(icon: "film", title: "Work on the Script", sub: wrote ? "Already rewritten" : "One rewrite before filming", off: !prep || wrote) { act("write") }
        Row(icon: "film", title: "Talk to the Press", sub: pressed ? "Done this year" : "Get people talking", off: pressed) { act("press") }
        if prep { Row(icon: "film", title: "Start Filming", sub: ready.isEmpty ? "Everything is ready" : ready, off: !ready.isEmpty) { act("film") } }
        else { Row(icon: "film", title: "Filming", sub: "Out " + (p.due - g.c.age > 1 ? "in \(p.due - g.c.age) years" : "next year") + " · Crew morale", bar: p.mor) { act("project") } }
        Row(icon: "film", title: boss ? "Resign" : "Abandon Your Film", sub: boss ? "Leave the project" : "Stop and lose the money") { act("quit") }
    }

    @ViewBuilder private func drawer(_ g: Game, _ d: Directing) -> some View {
        let L = d.scripts ?? [], done = g.dirWroteThisYear, full = L.count >= 5
        StatBarRow(label: "Writing skill", value: g.writeSkill, labelWidth: 132)
        Note("Natural talent: " + g.knackWord)
        NavigationLink(value: Route.group("writing")) { Row(icon: "pencil", title: "Get Better at Writing", sub: "Better writers make better scripts and more hits", nav: true) }.buttonStyle(.plain)
        Row(icon: "film", title: "Write a Script", sub: full ? "Your drawer is full" : done ? "Done this year" : "Choose the story and how you tell it", off: done || full) { act("new") }
        if L.isEmpty { Note("You can write one script a year and keep up to five.") } else { SectionTitle("In the drawer") }
        ForEach(L) { s in
            let offer = s.deal.flatMap { $0.age == g.c.age && $0.st == "won" ? $0.studio + " wants it" : nil }
            NavigationLink(value: Route.director("script|\(s.id)")) { Row(icon: "film", art: genreArt(s.tv, s.genre), title: s.title, title2: "(\(s.genre))", sub: offer ?? "Script", bar: s.q, nav: true) }.buttonStyle(.plain)
        }
    }

    @ViewBuilder private func script(_ g: Game, _ d: Directing, _ s: DirDraft) -> some View {
        let kid = g.c.age < 18, busy = d.proj.map { "Finish \($0.title) first" }, won = s.deal?.age == g.c.age && s.deal?.st == "won", passed = s.tried.values.filter { $0 == s.draft }.count - (won ? 1 : 0), spent = s.worked == g.c.age, cold = s.offered == s.draft
        SectionTitle(s.title)
        Note(s.line)
        Note("\(s.tv ? "TV show" : "Film") · \(s.genre) · \(g.dirTone(s.tone)) · \(s.theme)")
        Note("Ending: \(g.dirEnding(s.end)) · Audience: \(g.dirRating(s.rated))")
        Note("Asking for \(Fmt.moneyShort(s.budget))\(s.tv ? " a season" : "") · Draft \(s.draft)" + (passed > 0 ? " · Passed on by " + many(passed, "studio") : ""))
        StatBarRow(label: "Script", value: s.q, labelWidth: 132)
        StatBarRow(label: "Studio appeal", value: g.dirAppeal(s), labelWidth: 132)
        SectionTitle("What next?")
        if won, let o = s.deal { Row(icon: "film", title: "Open the Offer", sub: o.studio + " wants to make it", off: busy != nil) { act("view|" + o.id) } }
        else { Row(icon: "film", title: "Pitch It to a Studio", sub: kid ? "Unlocks at age 18" : busy ?? "\(g.dirPitchLeft()) pitches left this year", off: kid || busy != nil) { act("shop|\(s.id)") } }
        Row(icon: "film", title: "Rework It", sub: s.draft >= 4 ? "As good as it will get" : spent ? "Done this year" : "A new draft, and a new chance", off: s.draft >= 4 || spent) { act("rework|\(s.id)") }
        if !s.tv { Row(icon: "film", title: "Pay for It Yourself", sub: kid ? "Unlocks at age 18" : busy ?? "Your money, your risk, your profit", off: kid || busy != nil) { act("fund|\(s.id)") } }
        Row(icon: "film", title: "Sell the Script", sub: kid ? "Unlocks at age 18" : cold ? "Nobody wanted this draft" : "About \(Fmt.moneyShort(g.dirPages(d, s))), and someone else directs", off: kid || cold) { act("sell|\(s.id)") }
        if (s.seq ?? 0) == 0 { Row(icon: "film", title: "Change the Title", sub: "Try another name") { act("title|\(s.id)") } }
        Row(icon: "film", title: "Throw It Away", sub: "Make room in the drawer") { act("toss|\(s.id)") }
    }

    @ViewBuilder private func studios(_ g: Game) -> some View {
        let _ = g.dirBig(), d = g.dirView
        Note("Good films and good manners raise these bars. Flops and broken promises lower them.")
        ForEach(g.dirMajors.indices, id: \.self) { i in
            let name = g.dirMajors[i][0].string
            link("studio|\(i)", name, "Relationship", title2: d.deal.flatMap { $0.studio == name ? "(\($0.left) left)" : nil }, bar: g.dirRel(d, name))
        }
    }

    @ViewBuilder private func studio(_ g: Game, _ i: Int) -> some View {
        let list = g.dirBig(), d = g.dirView, m = g.dirMajors[i], name = m[0].string, rel = g.dirRel(d, name), lunch = g.dirLunched
        SectionTitle(name)
        Note(m[3].string)
        Note("Makes \(m[1].strings.joined(separator: ", ")). Likes them \(g.dirTone(m[2].int).lowercased()).")
        StatBarRow(label: "Relationship", value: rel, labelWidth: 132)
        SectionTitle("Now hiring")
        if i < list.count { opening(g, d, list[i]) }
        SectionTitle("Get to know them")
        Row(icon: "film", title: "Take Them to Lunch", sub: lunch ? "Done this year" : "Charm helps", off: lunch) { act("lunch|\(i)") }
        if let x = d.deal, x.studio == name { Row(icon: "film", title: "Break the Deal", sub: "\(x.left) of 3 films left") { act("undeal|\(i)") } }
        else {
            let off = d.deal != nil || rel < 55 || d.rep < 50
            Row(icon: "film", title: "Three-Film Deal", sub: d.deal.map { "You're signed to " + $0.studio } ?? (rel < 55 ? "Needs a better relationship" : d.rep < 50 ? "Needs reputation 50" : "More pay, but only for them"), off: off) { act("deal|\(i)") }
        }
    }
    private func opening(_ g: Game, _ d: Directing, _ r: DirScript) -> some View {
        let shut = !g.dirBound(d, r.studio).isEmpty || !g.dirGap(d, r.tier, r.need).isEmpty, open = r.st == "open" && !shut && d.proj == nil
        let sub = d.proj.map { "Finish \($0.title) first" } ?? (r.st == "closed" ? "Gone for this year" : r.st == "won" ? "Yours if you want it" : shut ? "Out of reach for now" : "\(Fmt.moneyShort(r.fee)) to direct · Script")
        return Row(icon: "film", art: genreArt(false, r.genre), title: r.title, title2: "(\(r.genre))", sub: sub, bar: open ? r.est : nil, off: d.proj != nil || r.st == "closed") { act("view|" + r.id) }
    }

    @ViewBuilder private func pals(_ g: Game, _ d: Directing) -> some View {
        let L = g.dirPals(d)
        Note(L.isEmpty ? "Nobody yet." : "Actors you stay close to are easier to hire and ask for less.")
        ForEach(L) { q in
            let film = d.credits.first { $0.cast.contains { $0.id == q.id } }?.title
            NavigationLink(value: Route.person(q.id)) { Row(portrait: PortraitIdentity(q), icon: "people", title: q.first + " " + q.last, title2: film.map { "(\($0))" }, sub: "Relationship", bar: q.close, nav: true) }.buttonStyle(.plain)
        }
    }

    @ViewBuilder private func awards(_ g: Game, _ d: Directing) -> some View {
        let nights = Set(d.awards.map { $0.nm }).sorted { (g.awardRank($0), $0) > (g.awardRank($1), $1) }
        Note("Won: \(d.awards.filter { $0.won }.count) · Nominations: \(d.awards.filter { $0.kind != "worst" }.count)")
        ForEach(nights, id: \.self) { nm in
            let L = Array(d.awards.filter { $0.nm == nm }.reversed())
            SectionTitle(nm)
            ForEach(L.indices, id: \.self) { i in Row(icon: "star", title: (L[i].won || L[i].worst == true ? "Won: " : "Nominated: ") + L[i].cat, sub: "\(L[i].title) · age \(L[i].age)", off: true) }
        }
    }

    @ViewBuilder private func scripts(_ g: Game) -> some View {
        let list = g.dirOffers(), d = g.dirView
        Note("New scripts every birthday. You can pitch for four a year.")
        ForEach(list) { r in
            let gap = !g.dirGap(d, r.tier).isEmpty, size = "\(g.dirKind(r.tv, r.tier)) · \(Fmt.moneyShort(r.budget))"
            Row(icon: "film", art: genreArt(r.tv, r.genre), title: r.title, title2: "(\(r.genre))", sub: r.st == "closed" ? "Gone" : r.st == "won" ? "They want you" : size + (gap ? " · out of reach for now" : " · Script"),
                bar: r.st == "open" && !gap ? r.est : nil, off: r.st == "closed") { act("view|" + r.id) }
        }
    }

    @ViewBuilder private func castList(_ g: Game, _ p: DirProject) -> some View {
        Note("Left in the budget: \(Fmt.money(g.dirLeft(p)))")
        Note("Cast pay: \(Fmt.money(p.cast.reduce(0) { $0 + ($1.a?.pay ?? 0) }))")
        ForEach(p.cast.indices, id: \.self) { i in
            let m = p.cast[i]
            link("part|\(i)", m.a?.n ?? m.role + " Role", m.a == nil ? "Open part" : "Performance", title2: m.a == nil ? nil : "(\(m.role))", bar: m.a?.perf)
        }
    }

    @ViewBuilder private func part(_ g: Game, _ p: DirProject, _ i: Int) -> some View {
        let m = p.cast[i], prep = p.stage == "prep"
        if let a = m.a {
            let me = a.me == true, done = g.yrCount("dirCoach\(i)") > 0, q = a.id.flatMap { g.person($0) }
            Note("\(a.n) · \(m.role) · \(Fmt.money(a.pay))")
            if !me { Note("Known for: " + g.dirKnown(a.quirk)) }
            StatBarRow(label: "Performance", value: a.perf, labelWidth: 132)
            StatBarRow(label: "Reputation", value: a.fame, labelWidth: 132)
            if let q { StatBarRow(label: "Relationship", value: q.close, labelWidth: 132) }
            SectionTitle("Activities")
            Row(icon: "film", title: me ? "Rehearse Alone" : "Coach", sub: done ? "Done this year" : "Work on the hard scenes", off: done) { act("coach|\(i)") }
            if let q, q.alive { NavigationLink(value: Route.person(q.id)) { Row(portrait: PortraitIdentity(q), icon: "people", title: "Spend Time Together", sub: "Friendship, dates, gifts and more", nav: true) }.buttonStyle(.plain) }
            if prep { Row(icon: "film", title: me ? "Give Up the Part" : "Fire", sub: me ? "Stay on as director" : "Let them go") { act("fire|\(i)") } }
        } else if prep {
            let list = g.dirPool(i), left = g.dirLeft(p), stop = g.dirSelfStop(p)
            Note("Left in the budget: \(Fmt.money(left))")
            if m.role == "Lead" { Row(icon: "film", title: "Play It Yourself", sub: stop.isEmpty ? "Counts as an acting credit" : stop, off: !stop.isEmpty) { act("self|\(i)") } }
            ForEach(list.indices, id: \.self) { k in
                let x = list[k]
                Row(icon: "people", title: x.n, sub: (x.pid != nil ? "You know them · " : "") + Fmt.moneyShort(x.ask) + (x.ask > left ? " · too expensive" : "") + " · Reputation", bar: x.fame) { act("pick|\(i)|\(k)") }
            }
            Row(icon: "people", title: "See New Actors", sub: "Costs 1% of the budget") { act("more|\(i)") }
        } else { Note("This part was never filled.") }
    }

    @ViewBuilder private func films(_ g: Game, _ d: Directing) -> some View {
        if d.credits.isEmpty { Note("Nothing released yet.") }
        ForEach(d.credits.indices, id: \.self) { i in
            let k = d.credits[i]
            Row(icon: "film", art: genreArt(k.tv, k.genre), title: k.title, title2: k.tv ? "(Season \(k.season))" : "(\(k.genre))", sub: (k.flop ? "Flop" : k.hit ? "Hit" : !k.prize.isEmpty ? "Festival winner" : g.dirKind(k.tv, k.tier)) + " · Audience", bar: k.pop) { act("credit|\(i)") }
        }
    }
}
