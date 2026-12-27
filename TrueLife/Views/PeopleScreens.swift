import SwiftUI

struct PeopleScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game
        Page(title: "Relationships") {
            let groups: [(String, [Person])] = [
                ("Family", g.alive.filter { g.isFamily($0.rel) && $0.rel != "child" }),
                ("Children", g.ppl("child")),
                ("Partner", g.alive.filter { g.isRomantic($0.rel) }),
                ("Friends", g.ppl("friend")),
                ("Industry contacts", g.alive.filter { $0.rel == "cast" && $0.actorContact == true && ($0.kept == true || $0.actorRelation != nil) }),
                ("Pets", g.pets)]
            ForEach(groups, id: \.0) { (title, list) in
                if !list.isEmpty {
                    SectionTitle(title)
                    ForEach(list) { p in
                        NavigationLink(value: Route.person(p.id)) {
                            HStack(spacing: 12) {
                                if p.rel == "pet" { PetAvatar(p: p, size: 38) } else
                                { LifePortrait(PortraitIdentity(p), 38) }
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
            if g.alive.filter({ $0.rel != "cast" }).isEmpty { Note("You're on your own. Friends and partners find you as you live your life.") }
        }
    }
}

struct LoveScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, age = store.c.age
        Page(title:"Love") {
            if let p = g.partner {
                SectionTitle("Your partner")
                NavigationLink(value: Route.person(p.id)) { Row(portrait: PortraitIdentity(p), icon:"heart",title:p.first + " " + p.last,sub:g.relLabel(p),bar:p.close,nav:true) }.buttonStyle(.plain)
            } else {
                SectionTitle("Meet someone")
                match("date","Find a Date","Meet someone in person", !g.canMeetLove)
                match("app","Dating App",age < 18 ? "Unlocks at 18":"Find a match",age < 18)
                match("lgbt","LGBTQ Dating App",age < 18 ? "Unlocks at 18":"Meet a same-gender match",age < 18)
                match("celebrity","Celebrity Dating",age < 18 ? "Unlocks at 18":g.fame < 30 ? "Needs 30 fame":"Meet a famous match",age < 18 || g.fame < 30)
                match("casual","Casual Dating",age < 18 ? "Unlocks at 18":"Meet without a relationship commitment",age < 18)
            }
            if age >= 18 {
                SectionTitle("Family planning")
                Row(icon:"baby",title:"Adoption",sub:g.adoptStop() ?? "Apply to adopt a child",off:g.adoptStop() != nil) { if let stop = g.adoptStop() { store.run { .no(stop) } } else { g.adoptOffers(); store.adoptOpen = true } }
                NavigationLink(value: Route.group("fertility")) { Row(icon:"heart",title:"Fertility Clinic",sub:"Explore fertility options",nav:true) }.buttonStyle(.plain)
            }
        }
    }
    private func match(_ mode:String,_ title:String,_ sub:String,_ off:Bool) -> some View {
        Row(icon:"heart",title:title,sub:sub,off:off) { store.run { store.game.loveSearch(mode) } }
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
        } else if let p = g.person(id), p.rel == "cast", p.actorContact == true {
            Page(title:p.first) { ActorContactContent(p:p) }
        } else if let p = g.person(id), g.isSchoolPerson(p) {
            SchoolPersonView(p: p)
        } else if let p = g.person(id), g.isTeam(p) {
            TeamPersonView(p: p)
        } else if let p = g.person(id) {
            Page(title: "\(p.first) \(p.last)") {
                VStack(alignment: .leading, spacing: 8) {
                    if p.rel == "pet" { HStack(spacing: 12) { PetAvatar(p: p, size: 54); Text(g.petAgeLabel(p)).font(Theme.font(14)).foregroundStyle(Theme.muted) } }
                    else { LifePortrait(PortraitIdentity(p), 56); Text("\(g.relLabel(p)) · Age \(p.age)\(p.occ.map { " · \($0)" } ?? "")").font(Theme.font(14)).foregroundStyle(Theme.muted) }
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
                    Row(icon: d.icon, title: a == "breakup" && p.rel == "spouse" ? "Divorce" : d.title, sub: d.sub, warn: a == "insult" || a == "breakup") {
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
            LifePortrait(PortraitIdentity(c), 60)
            Note("\(c.first) \(c.last) · Age \(c.age)\nBorn in \(c.born), \(c.country) · Lives in \(c.city), \(c.country)\n\(g.occupation) · \(g.eduSummary)\nNet worth \(Fmt.money(g.netWorth)) · \(g.wealthTier)")
            SectionTitle("Why your stats are what they are")
            ForEach([("health", "Health"), ("mood", "Mood"), ("smarts", "Smarts"), ("charm", "Charm"), ("fitness", "Fitness"), ("stress", "Stress"), ("karma", "Karma")], id: \.0) { (k, t) in
                NavigationLink(value: Route.factors(k)) { Row(icon: "chart", title: t, sub: "What moves it and what it does for you", tag: "\(value(k))", nav: true) }.buttonStyle(.plain)
            }
            if c.age >= 3 {
                SectionTitle("Personality")
                ForEach(Game.traitNames, id: \.0) { (k, t) in Row(icon: "spark", title: t, sub: g.traitWord(k), tag: "\(g.trait(k))") }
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
            Row(icon: "exit", title: "Start a New Life", sub: "This one is kept in Saved Lives") { store.startOver() }
        }
    }
    func value(_ k: String) -> Int {
        let c = store.c
        switch k { case "fitness": return c.fit; case "stress": return c.stress; case "karma": return c.karma; default: return c.st[k] }
    }
}

struct FactorsScreen: View {
    @Environment(GameStore.self) private var store
    var stat: String
    var body: some View {
        let _ = store.rev
        let (F, T) = store.game.factors()
        Page(title: Fmt.cap(stat)) {
            Note(stat == "karma" ? "Kind choices raise karma and cruel ones lower it." : "Each year this stat drifts toward a target built from these factors. Target: \(T[stat] ?? 0).")
            ForEach(Array((F[stat] ?? []).enumerated()), id: \.offset) { (_, f) in
                Row(icon: f.value >= 0 ? "spark" : "x", title: f.name, tag: Fmt.signed(f.value), warn: (f.value < 0) != (stat == "stress"))
            }
            SectionTitle("What it does for you now")
            VStack(spacing: 8) {
                ForEach(store.game.statDoes(stat), id: \.name) { x in
                    HStack { Text(x.name).foregroundStyle(Theme.muted); Spacer(); Text(x.text).bold().foregroundStyle(x.tone > 0 ? Theme.green : x.tone < 0 ? Theme.coral : Theme.muted) }.font(Theme.font(15))
                }
            }.padding(14).background(Theme.panel, in: RoundedRectangle(cornerRadius: 14))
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
            Note("Learning speed at \(store.c.age): \(g.learnWord). New skills come easiest when you're young.")
            ForEach(g.T("HOBBIES").pairs, id: \.0) { (k, v) in StatBarRow(label: v["name"].string, value: store.c.skills[k] ?? 0).padding(14).background(Theme.panel, in: RoundedRectangle(cornerRadius: 14)) }
        }
    }
}
