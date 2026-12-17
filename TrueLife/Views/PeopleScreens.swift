import SwiftUI

struct PeopleScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game
        Page(title: "Relationships") {
            let groups: [(String, [Person])] = [
                ("Family", g.alive.filter { g.isFamily($0.rel) }),
                ("Partner", g.alive.filter { g.isRomantic($0.rel) }),
                ("Friends", g.ppl("friend")),
                ("Pets", g.pets)]
            ForEach(groups, id: \.0) { (title, list) in
                if !list.isEmpty {
                    SectionTitle(title)
                    ForEach(list) { p in
                        NavigationLink(value: Route.person(p.id)) {
                            HStack(spacing: 12) {
                                if p.rel == "pet" { PetAvatar(p: p, size: 38) } else
                                { Text(p.first.prefix(1)).font(Theme.font(16, .bold)).foregroundStyle(Theme.background).frame(width: 38, height: 38).background(p.g == "male" ? Theme.sky : Theme.pink, in: Circle()) }
                                VStack(alignment: .leading, spacing: 1) {
                                    Text("\(p.first) \(p.last)").font(Theme.font(16, .semibold)).foregroundStyle(Theme.text)
                                    Text("\(g.relLabel(p)) · \(p.rel == "pet" ? g.petAgeLabel(p) : "\(p.age)")").font(Theme.font(12)).foregroundStyle(Theme.muted)
                                }
                                Spacer()
                                Text("\(p.close)").font(Theme.font(14, .bold)).foregroundStyle(Theme.barColor(p.close))
                            }.padding(12).background(Theme.panel, in: RoundedRectangle(cornerRadius: 14))
                        }.buttonStyle(.plain)
                    }
                }
            }
            if g.alive.isEmpty { Note("You're on your own. Friends and partners find you as you live your life.") }
            Note("New friends and love interests find you naturally, through the things you do.")
        }
    }
}

struct PersonScreen: View {
    @Environment(GameStore.self) private var store
    var id: String
    var body: some View {
        let _ = store.rev
        let g = store.game
        if let p = g.person(id), p.rel == "tenant" {
            TenantPersonView(p: p)
        } else if let p = g.person(id), g.isSchoolPerson(p) {
            SchoolPersonView(p: p)
        } else if let p = g.person(id), g.isTeam(p) {
            TeamPersonView(p: p)
        } else if let p = g.person(id) {
            Page(title: "\(p.first) \(p.last)") {
                VStack(alignment: .leading, spacing: 8) {
                    if p.rel == "pet" { HStack(spacing: 12) { PetAvatar(p: p, size: 54); Text(g.petAgeLabel(p)).font(Theme.font(14)).foregroundStyle(Theme.muted) } }
                    else { Text("\(g.relLabel(p)) · Age \(p.age)\(p.occ.map { " · \($0)" } ?? "")").font(Theme.font(14)).foregroundStyle(Theme.muted) }
                    StatBarRow(label: "Bond", value: p.close)
                    if p.rel == "pet" {
                        StatBarRow(label: "Health", value: p.hl ?? 70, color: Theme.green)
                        StatBarRow(label: "Happiness", value: p.hp ?? 70, color: Theme.yellow)
                        StatBarRow(label: "Smarts", value: p.sm ?? 50, color: Theme.sky)
                        StatBarRow(label: "Craziness", value: p.cz ?? 40, color: Theme.pink)
                        Text("\(p.g == "male" ? "Male" : "Female")\(p.color.map { " · " + $0 } ?? "") · \(Fmt.money(p.mo ?? 65))/month\(p.pk.map { " · " + $0 } ?? "")").font(Theme.font(13)).foregroundStyle(Theme.muted)
                    }
                    if let l = p.looks, p.rel != "pet" { StatBarRow(label: "Looks", value: l, color: Theme.pink) }
                    if let s = p.smarts, p.rel != "pet" { StatBarRow(label: "Smarts", value: s, color: Theme.sky) }
                    if !p.alive { Text("Passed away").foregroundStyle(Theme.coral) }
                }.padding(14).background(Theme.panel, in: RoundedRectangle(cornerRadius: 14))
                ForEach(g.personActions(p), id: \.self) { a in
                    let d = PERSON_ACTIONS[a]!
                    Row(icon: d.icon, title: d.title, sub: d.sub, warn: a == "insult" || a == "breakup") {
                        if a == "propose" { store.proposeFor = id }
                        else if FORM_ACTS.contains(a) { store.run { store.game.personForm(a, id) ?? store.game.interact(a, id) } }
                        else { store.run { store.game.interact(a, id) } }
                    }
                }
            }
        } else { Page(title: "Relationships") { Note("They're not around anymore.") } }
    }
}

// MARK: - Me

struct MeScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, c = store.c
        Page(title: "Me") {
            Note("\(c.first) \(c.last) · Age \(c.age)\nBorn in \(c.born), \(c.country) · Lives in \(c.city), \(c.country)\n\(g.occupation) · \(g.eduSummary)\nNet worth \(Fmt.money(g.netWorth)) · \(g.wealthTier)")
            SectionTitle("Why your stats are what they are")
            ForEach([("health", "Health"), ("mood", "Mood"), ("smarts", "Smarts"), ("charm", "Charm"), ("fitness", "Fitness"), ("stress", "Stress")], id: \.0) { (k, t) in
                NavigationLink(value: Route.factors(k)) { Row(icon: "chart", title: t, sub: "Tap to see what moves it", tag: "\(value(k))", nav: true) }.buttonStyle(.plain)
            }
            if c.age >= 3 {
                SectionTitle("Personality")
                ForEach(Game.traitNames, id: \.0) { (k, t) in Row(icon: "spark", title: t, sub: g.traitWord(k), tag: "\(g.trait(k))") }
                Note("Shaped by how you react to what life throws at you. It follows you for good.")
            }
            SectionTitle("Life")
            NavigationLink(value: Route.conditions) { Row(icon: "cross", title: "Health Conditions", sub: c.conds.isEmpty ? "None" : "\(c.conds.count) active", nav: true) }.buttonStyle(.plain)
            NavigationLink(value: Route.skills) { Row(icon: "music", title: "Skills", sub: "Hobbies and talents", nav: true) }.buttonStyle(.plain)
            NavigationLink(value: Route.lifestyle) { Row(icon: "leaf", title: "Lifestyle", sub: "Diet, exercise, sleep", nav: true) }.buttonStyle(.plain)
            let rs = g.resume
            if c.age >= 14 || !rs.work.isEmpty { SectionTitle("Work history"); if rs.work.isEmpty { Note("No jobs yet.") } else { ForEach(Array(rs.work.enumerated()), id: \.offset) { _, x in Row(icon: "briefcase", title: x.0, sub: x.1) } } }
            if !rs.education.isEmpty { SectionTitle("Education"); ForEach(Array(rs.education.enumerated()), id: \.offset) { _, x in Row(icon: "cap", title: x.0, sub: x.1) } }
            if !rs.crime.isEmpty { SectionTitle("Criminal history"); ForEach(Array(rs.crime.enumerated()), id: \.offset) { _, x in Row(icon: "scale", title: x.0, sub: x.1, warn: true) } }
            SectionTitle("Living in \(c.country)")
            ForEach(Array(g.countryFacts.enumerated()), id: \.offset) { _, x in Row(icon: "globe", title: x.0, sub: x.1) }
            Note("Taxes, prices, wages and laws are approximations of real life in each country.")
            SectionTitle("Game")
            Row(icon: "exit", title: "Start a New Life", sub: "Your current life will be lost", warn: true) { store.startOver() }
        }
    }
    func value(_ k: String) -> Int {
        let c = store.c
        switch k { case "fitness": return c.fit; case "stress": return c.stress; default: return c.st[k] }
    }
}

struct FactorsScreen: View {
    @Environment(GameStore.self) private var store
    var stat: String
    var body: some View {
        let _ = store.rev
        let (F, T) = store.game.factors()
        Page(title: Fmt.cap(stat)) {
            Note("Each year this stat drifts toward a target built from these factors. Target: \(T[stat] ?? 0).")
            ForEach(Array((F[stat] ?? []).enumerated()), id: \.offset) { (_, f) in
                Row(icon: f.value >= 0 ? "spark" : "x", title: f.name, tag: Fmt.signed(f.value), warn: (f.value < 0) != (stat == "stress"))
            }
        }
    }
}

struct ConditionsScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game
        Page(title: "Health Conditions") {
            if store.c.conds.isEmpty { Note("You're in good health. No conditions.") }
            ForEach(store.c.conds, id: \.self) { id in Row(icon: "cross", title: g.T("CONDS")[id]["name"].string, warn: true) }
            Row(icon: "cross", title: "Visit a Doctor", sub: "Treat common conditions", tag: energyTag(5)) { store.run { store.game.runActivity("doctor") } }
        }
    }
}

struct SkillsScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game
        Page(title: "Skills") {
            ForEach(g.T("HOBBIES").pairs, id: \.0) { (k, v) in StatBarRow(label: v["name"].string, value: store.c.skills[k] ?? 0).padding(14).background(Theme.panel, in: RoundedRectangle(cornerRadius: 14)) }
        }
    }
}
