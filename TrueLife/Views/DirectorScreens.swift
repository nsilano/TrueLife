import SwiftUI

/// Movie director screens. `page`: home, scripts, cast, part|index, films.
struct DirectorScreen: View {
    @Environment(GameStore.self) private var store
    let page: String

    private func act(_ command: String) { store.run { store.game.dirAction(command) } }
    private func link(_ dest: String, _ title: String, _ sub: String, title2: String? = nil, bar: Int? = nil, off: Bool = false) -> some View {
        NavigationLink(value: Route.director(dest)) { Row(icon: "film", art: "-", title: title, title2: title2, sub: sub, bar: bar, nav: true, off: off) }.buttonStyle(.plain).disabled(off)
    }
    private func genreArt(_ tv: Bool, _ genre: String) -> String { (tv ? Art.tvGenre[genre] : Game.genreArt[genre]) ?? "-" }
    private var slot: Int { Int(page.components(separatedBy: "|").last ?? "") ?? 0 }
    private var title: String {
        switch page {
        case "scripts": return "Find a Project"
        case "cast": return "Cast"
        case "films": return "Your Films"
        default:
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
            else if page.hasPrefix("part|"), let p = d.proj, slot < p.cast.count { part(g, p, slot) }
            else { home(g, d) }
        }
    }

    @ViewBuilder private func home(_ g: Game, _ d: Directing) -> some View {
        Row(icon: "film", art: "-", title: "You", sub: "Reputation", bar: d.rep) { act("me") }
        if let p = d.proj { project(g, p) } else {
            SectionTitle("Find work")
            link("scripts", "Find a Project", g.c.age < 18 ? "Unlocks at age 18" : "\(4 - g.yrCount("dirPitch")) pitches left this year", off: g.c.age < 18)
            Row(icon: "film", art: "-", title: "Make a Short Film", sub: "Your story, your money") { act("short") }
        }
        SectionTitle("Your career")
        Row(icon: "film", art: "-", title: "Learn the Craft", sub: "Film craft", bar: d.skill) { act("learn") }
        link("films", "Your Films", "\(d.credits.count) released · \(d.awards.filter { $0.won }.count) award\(d.awards.filter { $0.won }.count == 1 ? "" : "s")", off: d.credits.isEmpty)
    }

    @ViewBuilder private func project(_ g: Game, _ p: DirProject) -> some View {
        let prep = p.stage == "prep", ready = g.dirReady(p), filled = p.cast.filter { $0.a != nil }.count, full = filled == p.cast.count, wrote = p.wrote == true, pressed = p.pressed == g.c.age
        Row(icon: "film", art: genreArt(p.tv, p.genre), title: p.title, title2: "(\(p.genre))", sub: prep ? "Getting ready · Script" : "Filming · Script", bar: p.script) { act("project") }
        SectionTitle("On this \(p.tv ? "show" : "film")")
        link("cast", "Cast", full ? "Performance" : "\(filled) of \(p.cast.count) parts filled", bar: full ? g.dirCastScore(p) : nil)
        Row(icon: "film", art: "-", title: "Budget", sub: !prep ? "\(Fmt.money(max(0, g.dirReserve(p)))) left for surprises" : p.alloc != nil ? "Budget fit" : "\(Fmt.money(g.dirLeft(p))) to split up", bar: prep && p.alloc != nil ? g.dirFit(p) : nil, off: !prep) { act("budget") }
        Row(icon: "film", art: "-", title: "Work on the Script", sub: wrote ? "Already rewritten" : "One rewrite before filming", off: !prep || wrote) { act("write") }
        Row(icon: "film", art: "-", title: "Talk to the Press", sub: pressed ? "Done this year" : "Get people talking", off: pressed) { act("press") }
        if prep { Row(icon: "film", art: "-", title: "Start Filming", sub: ready.isEmpty ? "Everything is ready" : ready, off: !ready.isEmpty) { act("film") } }
        else { Row(icon: "film", art: "-", title: "Filming", sub: "Out " + (p.due - g.c.age > 1 ? "in \(p.due - g.c.age) years" : "next year") + " · Crew morale", bar: p.mor) { act("project") } }
        Row(icon: "film", art: "-", title: p.tier > 0 ? "Resign" : "Abandon Your Film", sub: p.tier > 0 ? "Leave the project" : "Stop and lose the money") { act("quit") }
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
            Row(icon: "film", art: "-", title: me ? "Rehearse Alone" : "Coach", sub: done ? "Done this year" : "Work on the hard scenes", off: done) { act("coach|\(i)") }
            if let q, q.alive { NavigationLink(value: Route.person(q.id)) { Row(icon: "people", art: "-", title: "Spend Time Together", sub: "Friendship, dates, gifts and more", nav: true) }.buttonStyle(.plain) }
            if prep { Row(icon: "film", art: "-", title: me ? "Give Up the Part" : "Fire", sub: me ? "Stay on as director" : "Let them go") { act("fire|\(i)") } }
        } else if prep {
            let list = g.dirPool(i), left = g.dirLeft(p), stop = g.dirSelfStop(p)
            Note("Left in the budget: \(Fmt.money(left))")
            if m.role == "Lead" { Row(icon: "film", art: "-", title: "Play It Yourself", sub: stop.isEmpty ? "Counts as an acting credit" : stop, off: !stop.isEmpty) { act("self|\(i)") } }
            ForEach(list.indices, id: \.self) { k in
                let x = list[k]
                Row(icon: "people", art: "-", title: x.n, sub: (x.pid != nil ? "You know them · " : "") + Fmt.moneyShort(x.ask) + (x.ask > left ? " · too expensive" : "") + " · Reputation", bar: x.fame) { act("pick|\(i)|\(k)") }
            }
            Row(icon: "people", art: "-", title: "See New Actors", sub: "Costs 1% of the budget") { act("more|\(i)") }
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
