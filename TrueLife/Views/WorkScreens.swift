import SwiftUI

struct WorkScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, c = store.c
        Page(title: "Occupation") {
            if let j = c.job {
                NavigationLink(value: Route.job) { Row(icon: "briefcase", title: g.jobTitle(j), sub: "\(j.emp) · \(Fmt.money(j.salary)) a year", bar: j.perf, nav: true) }.buttonStyle(.plain)
            } else if c.retired { Note("You're retired.") }
            if c.age >= 55 && !c.retired && c.job == nil { Row(icon: "sun", title: "Retire", sub: "Pension is 40% of your last salary") { store.run { store.game.retire() } } }

            if c.age >= 6 && (g.inSchool || g.inCollege) {
                SectionTitle("School · grades \(c.ed.grades)")
                Row(icon: "book", title: "Study Harder", tag: energyTag(15)) { store.run { store.game.studyHard() } }
                Row(icon: "x", title: "Skip Class", warn: true) { store.run { store.game.skipClass() } }
                Row(icon: "exit", title: "Drop Out", warn: true) { store.run { store.game.dropOut() } }
            }
            if c.age >= 18 && !c.ed.diploma && !g.inSchool { Row(icon: "doc", title: "Equivalency Exam", sub: "$200 · get a diploma", tag: energyTag(15)) { store.run { store.game.exam() } } }
            if c.loan > 0 { Row(icon: "coin", title: "Student Loans: \(Fmt.money(c.loan))", sub: "Pay it all off", tag: "Pay") { store.run { store.game.payLoan(nil) } } }

            // every option is listed; ones you are too young for (or retired from) are greyed out with the reason
            let soon = "Locked · coming soon"
            SectionTitle("All")
            gate(c, 12, "cap", "Education") { AnyView(NavigationLink(value: Route.programs) { Row(icon: "cap", title: "Education", sub: c.age >= 17 ? "Go back to school" : g.eduSummary, nav: true) }.buttonStyle(.plain)) }
            gate(c, 12, "wrench", "Freelance Gigs") { AnyView(NavigationLink(value: Route.gigs) { Row(icon: "wrench", title: "Freelance Gigs", sub: "Make some quick money", nav: true) }.buttonStyle(.plain)) }
            gate(c, 18, "id", "Job Recruiter", retired: true) { AnyView(NavigationLink(value: Route.recruiter) { Row(icon: "id", title: "Job Recruiter", sub: "Visit the job recruiter", nav: true) }.buttonStyle(.plain)) }
            gate(c, 16, "wallet", "Jobs", retired: true) { AnyView(NavigationLink(value: Route.sector("board")) { Row(icon: "wallet", title: "Jobs", sub: c.job != nil && c.job?.partTime == false ? "Look for a different job" : "Browse full-time job listings", nav: true) }.buttonStyle(.plain)) }
            gate(c, 17, "shield", "Military", retired: true) { AnyView(NavigationLink(value: Route.military) { Row(icon: "shield", title: "Military", sub: "Join the military", nav: true) }.buttonStyle(.plain)) }
            gate(c, 14, "clock", "Part-Time Jobs", retired: true) { AnyView(NavigationLink(value: Route.partTime) { Row(icon: "clock", title: "Part-Time Jobs", sub: "Browse hourly job listings", nav: true) }.buttonStyle(.plain)) }
            gate(c, 14, "star", "Special Careers", retired: true) { AnyView(lockedRow("star", "Special Careers", sub: soon)) }
        }
    }
    /// A menu row that is locked until `min` age (or while retired) and otherwise shows what `open` builds.
    func gate(_ c: Character, _ min: Int, _ icon: String, _ title: String, retired: Bool = false, _ open: () -> AnyView) -> AnyView {
        if c.age < min { return AnyView(lockedRow(icon, title, sub: "Unlocks at age \(min)")) }
        if retired && c.retired { return AnyView(lockedRow(icon, title, sub: "Not while retired")) }
        return open()
    }
}

struct JobRow: View {
    @Environment(GameStore.self) private var store
    var j: JobDef
    var body: some View {
        let g = store.game
        let icon = j.partTime ? "clock" : g.T("SECTORS")[j.sector]["icon"].string
        Row(icon: icon, art: Art.job[j.id] ?? (j.sector == "military" ? Art.menu["mil:" + j.id] : nil), title: j.titles[0], title2: "(\(g.T("EMP_LABEL")[j.emp].stringOpt ?? "Company"))", sub: Fmt.money(j.salary)) {
            store.run { store.game.applyJob(j.id) }
        }
    }
}

struct JobBoardScreen: View {
    @Environment(GameStore.self) private var store
    var partTime: Bool
    var body: some View {
        let _ = store.rev
        Page(title: partTime ? "Part-Time Jobs" : "Job Board") {
            ForEach(store.game.listings(partTime: partTime).sorted { $0.salary > $1.salary }, id: \.id) { JobRow(j: $0) }
        }
    }
}

struct SectorScreen: View {
    @Environment(GameStore.self) private var store
    var sector: String
    var body: some View {
        let _ = store.rev
        let g = store.game
        let title = sector == "board" ? "Job Board" : g.T("SECTORS")[sector]["name"].string
        Page(title: title) {
            if sector == "board" { ForEach(g.listings(partTime: false).sorted { $0.salary > $1.salary }, id: \.id) { JobRow(j: $0) } }
            else if sector == "military" { ForEach(g.milJobs, id: \.id) { JobRow(j: $0) } }
            else { ForEach(g.careersIn(sector).sorted { $0.salary > $1.salary }, id: \.id) { JobRow(j: $0) } }
        }
    }
}

struct RecruiterScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game
        Page(title: "Job Recruiter") {
            Note("A recruiter finds openings that match your résumé and puts in a good word. Fee \(Fmt.money(RECRUIT_FEE)).")
            Row(icon: "chat", title: "Hire a Recruiter", sub: Fmt.money(RECRUIT_FEE)) { store.run { store.game.recruit() } }
            ForEach((store.c.yr.rec ?? []).compactMap { id in g.jobs.first { $0.id == id } }, id: \.id) { JobRow(j: $0) }
        }
    }
}

// MARK: - Education

struct ProgramsScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game
        Page(title: "Education") {
            if g.isEnrolled {
                let c = store.c, col = c.ed.stage == "college", P = g.T("PROGRAMS")[c.ed.program ?? "university"]
                let _ = g.schoolPeople()
                NavigationLink(value: Route.schoolinfo) {
                    Row(icon: col ? (P["icon"].stringOpt ?? "columns") : "school", title: col ? (c.ed.school ?? P["name"].string) : (Game.stage[c.ed.stage] ?? "School"),
                        sub: col ? "\(P["name"].string)\(c.ed.major.map { " · \($0)" } ?? "") · Year \(c.ed.year + 1) of \(c.ed.years)" : "Grades", bar: c.ed.grades, nav: true)
                }.buttonStyle(.plain)
                SectionTitle("Activities")
                NavigationLink(value: Route.classmates) { Row(icon: "people", key: "edu:class", title: "Class", sub: "Popularity", bar: g.schoolPopularity, nav: true) }.buttonStyle(.plain)
                if !col && c.age < 16 { Row(icon: "x", title: "Drop Out", sub: "Locked · you must be 16", off: true) }
                else { Row(icon: "x", title: "Drop Out", sub: col ? "Drop out of university" : "Leave school without a diploma", warn: true) { store.run { store.game.dropOut() } } }
                NavigationLink(value: Route.faculty) { Row(icon: "cap", key: "edu:faculty", title: "Faculty", sub: col ? "Dean and professors" : "Principal and teachers", nav: true) }.buttonStyle(.plain)
                Row(icon: "exit", title: "Skip School", sub: "Skip class and do something else", warn: true) { store.run { store.game.skipClass() } }
                Row(icon: "pencil", title: "Study Harder", sub: "Put in some extra effort", tag: energyTag(15)) { store.run { store.game.studyHard() } }
            }
            Note("You're: \(g.eduSummary). Programs need the right degrees first, just like real life.")
            ForEach(g.T("PROGRAMS").pairs, id: \.0) { (k, P) in
                NavigationLink(value: Route.program(k)) { Row(icon: P["icon"].string, key: "prog:" + k, title: P["name"].string, sub: "\(P["sub"].string) · \(P["years"].int) yr · \(Fmt.money(P["tuition"].int))/yr", nav: true) }.buttonStyle(.plain)
            }
        }
    }
}

struct ProgramScreen: View {
    @Environment(GameStore.self) private var store
    var key: String
    var body: some View {
        let _ = store.rev
        let g = store.game, P = g.T("PROGRAMS")[key]
        Page(title: P["name"].string) {
            Note(P["sub"].string + ". Tuition \(Fmt.money(P["tuition"].int)) a year for \(P["years"].int) year(s).")
            if let stop = g.progStop(key) { Note(stop) }
            else if P["major"].bool {
                SectionTitle("Choose a major")
                ForEach(g.T("MAJORS").strings, id: \.self) { m in Row(icon: "cap", title: m) { store.run { store.game.enrollProgram(key, major: m) } } }
            } else { Row(icon: "cap", title: "Apply") { store.run { store.game.enrollProgram(key, major: nil) } } }
        }
    }
}

// MARK: - Gigs, fighting, social, fast-track

struct GigsScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, c = store.c
        Page(title: "Freelance Gigs") {
            Note("Small, quick cash with no commitment. \(c.yr.gigs)/\(GIGS_PER_YEAR) gigs this year.")
            ForEach(g.T("GIGS").array.filter { c.age >= $0["min"].int }.enumerated().map { $0 }, id: \.offset) { (_, x) in
                let miss = g.gigMiss(x)
                Row(icon: x["icon"].string, title: x["name"].string, sub: x["rate"].string + (miss.isEmpty ? "" : " · needs " + miss.joined(separator: ", ")), tag: energyTag(8), warn: !miss.isEmpty) { store.run { store.game.doGig(x["id"].string) } }
            }
        }
    }
}

struct FightScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, f = store.c.fight
        Page(title: "Fight Scene") {
            Note("Rank: \(Game.ranks[f.rank]) · \(f.w) wins / \(f.l) losses · Skill \(f.skill) · Earned \(Fmt.money(f.earn))")
            if let s = g.fightStop() { Note(s) }
            Row(icon: "run", title: "Train at the Gym", sub: "$40 · build fight skill", tag: energyTag(15)) { store.run { store.game.trainFight() } }
            ForEach(Array(Game.tiers.enumerated()), id: \.offset) { (i, t) in
                let p = g.fightOdds(i)
                Row(icon: "bolt", title: t.0, sub: "\(Game.oddsWord(p)) · \(jsRound(p * 100))% to win", tag: energyTag(25), warn: true) { store.run { store.game.fightMatch(i) } }
            }
        }
    }
}

struct SocialScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, s = store.c.social
        Page(title: "Social Media") {
            Note("\(Game.fmtK(s.followers)) followers · \(s.posts) posts · Sponsorships: \(g.socialIncome() > 0 ? Fmt.money(g.socialIncome()) + "/yr" : "need 5K followers"). Post regularly or your audience drifts away.")
            Row(icon: "chat", title: "Post Something", sub: "Free", tag: energyTag(5)) { store.run { store.game.socialAct("post") } }
            Row(icon: "film", title: "Go Live", sub: "Bigger gains, bigger risks", tag: energyTag(10)) { store.run { store.game.socialAct("live") } }
            Row(icon: "coin", title: "Buy a Promotion", sub: "$500 · quick follower boost") { store.run { store.game.socialAct("promo") } }
            Row(icon: "star", title: "Collab With a Creator", sub: "Needs 1K followers", tag: energyTag(10)) { store.run { store.game.socialAct("collab") } }
        }
    }
}

struct FastScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let g = store.game
        Page(title: "Fast-Track") {
            Note("Become an overnight expert in the field of your dreams. Not valid for medicine or law, but accepted almost everywhere else.")
            ForEach(g.T("FAST").pairs, id: \.0) { (k, F) in
                SectionTitle("\(F["name"].string) · \(Fmt.money(F["cost"].int))")
                ForEach(g.T("MAJORS").strings, id: \.self) { m in Row(icon: "cap", title: m) { store.run { store.game.fastTrack(k, m) } } }
            }
        }
    }
}

// MARK: - School people

struct SchoolInfoScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, c = store.c, col = c.ed.stage == "college", P = g.T("PROGRAMS")[c.ed.program ?? "university"]
        Page(title: "School") {
            if !g.isEnrolled { Note("You're not in school right now.") } else {
                Row(icon: col ? (P["icon"].stringOpt ?? "columns") : "school", title: col ? (c.ed.school ?? P["name"].string) : "\(c.born) \(Game.stage[c.ed.stage] ?? "School")", sub: col ? P["name"].string : "Public school")
                if col {
                    if let m = c.ed.major { Row(icon: "pencil", title: "Major", sub: m) }
                    Row(icon: "pencil", title: "Year", sub: "\(c.ed.year + 1) of \(c.ed.years)")
                    Row(icon: "coin", title: "Tuition", sub: "\(Fmt.money(P["tuition"].int))/yr")
                    Row(icon: "cap", title: "You earn", sub: P["degName"].string)
                    if c.loan > 0 { Row(icon: "wallet", title: "Student loans", sub: Fmt.money(c.loan), warn: true) }
                } else { Row(icon: "coin", title: "Tuition", sub: "Free · public school") }
                StatBarRow(label: "Grades", value: c.ed.grades)
                StatBarRow(label: "Popularity", value: g.schoolPopularity)
            }
        }
    }
}

struct SchoolPeopleScreen: View {
    @Environment(GameStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    var staff: Bool
    var body: some View {
        let _ = store.rev
        let sp = store.game.schoolPeople()
        Page(title: staff ? "Faculty" : "Class") {
            let L = staff ? sp.staff : sp.mates
            if L.isEmpty { Note("You're not in school.") }
            ForEach(L) { p in
                NavigationLink(value: Route.person(p.id)) {
                    Row(icon: "people", title: "\(p.first) \(p.last)\(staff ? " (\(p.occ ?? "Teacher"))" : "")", sub: "Relationship", bar: p.close, nav: true)
                }.buttonStyle(.plain)
            }
        }
        .onChange(of: store.rev) { _, _ in if !store.game.isEnrolled { dismiss() } }
    }
}

struct SchoolPersonView: View {
    @Environment(GameStore.self) private var store
    var p: Person
    var body: some View {
        let g = store.game
        Page(title: p.first) {
            VStack(alignment: .leading, spacing: 8) {
                Text("\(p.first) \(p.last)").font(Theme.font(22, .heavy)).foregroundStyle(Theme.text)
                Text("\(p.occ ?? "Classmate") · Age \(p.age)").font(Theme.font(14)).foregroundStyle(Theme.muted)
                StatBarRow(label: "Relationship", value: p.close)
            }.padding(14).frame(maxWidth: .infinity, alignment: .leading).background(Theme.panel, in: RoundedRectangle(cornerRadius: 14))
            SectionTitle("Activities")
            ForEach(g.schoolActions(p), id: \.self) { a in
                let d = g.T("SCHOOL_ACTS")[a]
                Row(icon: d[2].string, title: d[0].string, sub: d[1].string.replacingOccurrences(of: "{h}", with: g.him(p)), warn: a == "insult" || a == "disrespect") { store.run { store.game.interact(a, p.id) } }
            }
        }
    }
}
