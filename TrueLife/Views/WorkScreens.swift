import SwiftUI

struct WorkScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, c = store.c
        Page(title: "Occupation") {
            if let j = c.job {
                Note("\(g.jobTitle(j)) at \(j.emp)\nSalary \(Fmt.money(j.salary)) a year · Performance \(j.perf) · \(j.years) years here")
                Row(icon: "bolt", title: "Work Harder", sub: "Boost performance", tag: energyTag(15)) { store.run { store.game.workHarder() } }
                if g.canPromote(j) { Row(icon: "chart", title: "Ask for a Promotion", sub: j.asked ? "Already asked this year" : "Depends on performance") { store.run { store.game.askPromotion() } } }
                Row(icon: "exit", title: "Quit Your Job", warn: true) { store.run { store.game.quitJob() } }
            } else if c.retired { Note("You're retired.") }
            if c.age >= 55 && !c.retired { Row(icon: "sun", title: "Retire", sub: "Pension is 40% of your last salary") { store.run { store.game.retire() } } }

            if c.age >= 6 && (g.inSchool || g.inCollege) {
                SectionTitle("School · grades \(c.ed.grades)")
                Row(icon: "book", title: "Study Harder", tag: energyTag(15)) { store.run { store.game.studyHard() } }
                Row(icon: "x", title: "Skip Class", warn: true) { store.run { store.game.skipClass() } }
                Row(icon: "exit", title: "Drop Out", warn: true) { store.run { store.game.dropOut() } }
            }
            if c.age >= 17 { SectionTitle("Education"); NavigationLink(value: Route.programs) { Row(icon: "cap", title: "Education", sub: g.eduSummary, nav: true) }.buttonStyle(.plain) }
            if c.age >= 18 && !c.ed.diploma && !g.inSchool { Row(icon: "doc", title: "Equivalency Exam", sub: "$200 · get a diploma", tag: energyTag(15)) { store.run { store.game.exam() } } }
            if c.loan > 0 { Row(icon: "coin", title: "Student Loans: \(Fmt.money(c.loan))", sub: "Pay it all off", tag: "Pay") { store.run { store.game.payLoan(nil) } } }

            if c.age >= 13 {
                SectionTitle("Find Work")
                NavigationLink(value: Route.partTime) { Row(icon: "star", title: "Part-Time Jobs", sub: "Odd jobs and shifts", nav: true) }.buttonStyle(.plain)
                NavigationLink(value: Route.gigs) { Row(icon: "bolt", title: "Freelance Gigs", sub: "A small money boost, no commitment", nav: true) }.buttonStyle(.plain)
            }
            if c.age >= 18 {
                NavigationLink(value: Route.sector("board")) { Row(icon: "doc", title: "Job Board", sub: "This year's openings", nav: true) }.buttonStyle(.plain)
                ForEach(g.T("SECTORS").pairs.filter { !["starter", "military", "special"].contains($0.0) }, id: \.0) { (k, v) in
                    NavigationLink(value: Route.sector(k)) { Row(icon: v["icon"].string, title: v["name"].string, sub: v["sub"].string, nav: true) }.buttonStyle(.plain)
                }
                NavigationLink(value: Route.military) { Row(icon: "shield", title: "Military", sub: "Serve your country", nav: true) }.buttonStyle(.plain)
                NavigationLink(value: Route.special) { Row(icon: "star", title: "Special Careers", sub: "Fame, glory and long odds", nav: true) }.buttonStyle(.plain)
                NavigationLink(value: Route.recruiter) { Row(icon: "chat", title: "Job Recruiter", sub: "\(Fmt.money(RECRUIT_FEE)) · leads that match you", nav: true) }.buttonStyle(.plain)
                NavigationLink(value: Route.fast) { Row(icon: "cap", title: "Fast-Track Degree", sub: "Overnight expert", nav: true) }.buttonStyle(.plain)
            }
            if c.age >= 16 { NavigationLink(value: Route.fight) { Row(icon: "bolt", title: "Fight Scene", sub: "Train and fight for prize money", nav: true) }.buttonStyle(.plain) }
        }
    }
}

struct JobRow: View {
    @Environment(GameStore.self) private var store
    var j: JobDef
    var body: some View {
        let g = store.game
        let stop = g.jobStop(j)
        Row(icon: "briefcase", title: j.titles[0], sub: "\(Fmt.money(j.salary)) a year" + (stop != nil ? " · \(stop!)" : ""), tag: j.partTime ? "Part-time" : nil, nav: false, warn: stop != nil) {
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
            ForEach(store.game.listings(partTime: partTime), id: \.id) { JobRow(j: $0) }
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
            if sector == "board" { ForEach(g.listings(partTime: false), id: \.id) { JobRow(j: $0) } }
            else if sector == "military" { ForEach(g.milJobs, id: \.id) { JobRow(j: $0) } }
            else { ForEach(g.careersIn(sector), id: \.id) { JobRow(j: $0) } }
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
            Note("You're: \(g.eduSummary). Programs need the right degrees first, just like real life.")
            ForEach(g.T("PROGRAMS").pairs, id: \.0) { (k, P) in
                NavigationLink(value: Route.program(k)) { Row(icon: P["icon"].string, title: P["name"].string, sub: "\(P["sub"].string) · \(P["years"].int) yr · \(Fmt.money(P["tuition"].int))/yr", nav: true) }.buttonStyle(.plain)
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
