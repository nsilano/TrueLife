import SwiftUI

struct WorkScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, c = store.c
        Page(title: "Occupation") {
            if g.childActorActive { NavigationLink(value: Route.casting("actor")) { Row(icon:"film",art:"actor_career",title:"Child Actor",sub:"Parent-managed career · Acting skill",bar:c.actor?.skill ?? 0,nav:true) }.buttonStyle(.plain) }
            if let p = c.actor?.show {
                NavigationLink(value: Route.casting("project|tv")) { Row(icon:"tv",art:"tl26_168",title:p.title,sub:p.part + " · Performance",bar:p.perf,nav:true) }.buttonStyle(.plain)
            }
            if let p = c.actor?.film {
                NavigationLink(value: Route.casting("project|film")) { Row(icon:"film",art:"film_reel",title:p.title,sub:p.part + " · Performance",bar:p.perf,nav:true) }.buttonStyle(.plain)
            }
            if !g.childActorActive, let actor = c.actor, actor.show != nil || actor.film != nil || (c.job == nil && !c.retired && actor.credits.contains { $0.age >= c.age - 2 }) {
                NavigationLink(value: Route.casting("actor")) { Row(icon:"mask",art:"actor_career",title:"Actor",sub:"Your acting career",nav:true) }.buttonStyle(.plain)
            }
            if let d = c.dir, !c.retired, d.proj != nil || (c.job == nil && d.credits.contains { $0.age >= c.age - 2 }) {
                NavigationLink(value: Route.director("home")) { Row(icon: "film", title: d.proj?.title ?? "Movie Director", sub: d.proj.map { $0.stage == "prep" ? "Directing · Getting ready" : "Directing · Filming" } ?? "Your directing career", nav: true) }.buttonStyle(.plain)
            }
            if let b = c.biz {
                NavigationLink(value: Route.biz("company")) { Row(icon:"briefcase",title:"\(b.run == true ? "Owner" : "CEO") of \(b.name)",sub:"Performance",bar:b.perf,nav:true) }.buttonStyle(.plain)
            }
            if let j = c.job, j.bench == true || j.id == "judge" {
                NavigationLink(value: Route.page("judge")) { Row(icon: "scale", art: "gavel", title: g.jobTitle(j), sub: "\(j.emp) · \(Fmt.money(j.salary)) a year", bar: j.bench == true ? g.jd.rep : j.perf, nav: true) }.buttonStyle(.plain)
            } else if let j = c.job {
                NavigationLink(value: Route.job) { Row(icon: "briefcase", art: Art.job[j.id], title: g.jobTitle(j), sub: "\(j.emp) · \(Fmt.money(j.salary)) a year", bar: j.perf, nav: true) }.buttonStyle(.plain)
            } else if c.retired { Note("You're retired.") }
            if c.age >= 55 && !c.retired && c.job == nil { Row(icon: "sun", title: "Retire", sub: "Pension is 40% of your last salary") { store.run { store.game.retire() } } }

            if c.age >= 6 && (g.inSchool || g.inCollege) {
                SectionTitle("School · grades \(c.ed.grades)")
                Row(icon: "book", title: "Study Harder", tag: energyTag(15)) { store.run { store.game.studyHard() } }
                Row(icon: "x", title: "Skip Class", warn: true) { store.run { store.game.skipClass() } }
                Row(icon: "exit", title: "Drop Out", warn: true) { store.run { store.game.dropOut() } }
            }
            if c.age >= 18 && !c.ed.diploma && !g.inSchool { Row(icon: "doc", title: "Equivalency Exam", sub: "\(Fmt.money(Pr.px(200))) · get a diploma", tag: energyTag(15)) { store.run { store.game.exam() } } }
            if c.loan > 0 { Row(icon: "coin", title: "Student Loans: \(Fmt.money(c.loan))", sub: "Pay it all off", tag: "Pay") { store.run { store.game.payLoan(nil) } } }

            // every option is listed; ones you are too young for (or retired from) are greyed out with the reason
            SectionTitle("All")
            gate(c, g.inSchool ? 5 : 12, "cap", "Education") { AnyView(NavigationLink(value: Route.programs) { Row(icon: "cap", title: "Education", sub: c.age >= 17 ? "Go back to school" : g.eduSummary, nav: true) }.buttonStyle(.plain)) }
            gate(c, 12, "wrench", "Freelance Gigs") { AnyView(NavigationLink(value: Route.gigs) { Row(icon: "wrench", title: "Freelance Gigs", sub: "Make some quick money", nav: true) }.buttonStyle(.plain)) }
            gate(c, 18, "id", "Job Recruiter", retired: true) { AnyView(NavigationLink(value: Route.recruiter) { Row(icon: "id", title: "Job Recruiter", sub: "Visit the job recruiter", nav: true) }.buttonStyle(.plain)) }
            gate(c, 16, "wallet", "Jobs", retired: true) { AnyView(NavigationLink(value: Route.sector("board")) { Row(icon: "wallet", title: "Jobs", sub: c.job != nil && c.job?.partTime == false ? "Look for a different job" : "Browse full-time job listings", nav: true) }.buttonStyle(.plain)) }
            gate(c, 17, "shield", "Military", retired: true) { AnyView(NavigationLink(value: Route.military) { Row(icon: "shield", title: "Military", sub: "Join the military", nav: true) }.buttonStyle(.plain)) }
            gate(c, 14, "clock", "Part-Time Jobs", retired: true) { AnyView(NavigationLink(value: Route.partTime) { Row(icon: "clock", title: "Part-Time Jobs", sub: "Browse hourly job listings", nav: true) }.buttonStyle(.plain)) }
            gate(c, g.childActorActive ? 6 : 14, "star", "Special Careers", retired: true) { AnyView(NavigationLink(value: Route.special) { Row(icon: "star", title: "Special Careers", sub: "Acting, directing, business and the law", nav: true) }.buttonStyle(.plain)) }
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
        let _ = store.rev
        let g = store.game
        let icon = j.partTime ? "clock" : g.T("SECTORS")[j.sector]["icon"].string
        if j.id == "judge" { NavigationLink(value: Route.page("judge")) { Row(icon: "scale", art: "gavel", title: g.judSeatName(0), title2: "(Special career)", sub: Fmt.money(g.judPay(0)), nav: true) }.buttonStyle(.plain) }
        else { Row(icon: icon, art: Art.job[j.id] ?? (j.sector == "military" ? Art.menu["mil:" + j.id] : nil), title: j.titles[0], title2: "(\(g.T("EMP_LABEL")[j.emp].stringOpt ?? "Company"))", sub: Fmt.money(j.salary)) {
            store.run { store.game.applyJob(j.id) }
        } }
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
        if sector == "military" { MilitaryScreen() } else { list }
    }
    @ViewBuilder private var list: some View {
        let _ = store.rev
        let g = store.game
        let title = sector == "board" ? "Job Board" : g.T("SECTORS")[sector]["name"].string
        Page(title: title) {
            if sector == "board" { ForEach(g.listings(partTime: false).sorted { $0.salary > $1.salary }, id: \.id) { JobRow(j: $0) } }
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
                    Row(icon: col ? (P["icon"].stringOpt ?? "columns") : "school", title: col ? (c.ed.school ?? P["name"].string) : ((c.ed.priv == true ? "Private " : "Public ") + (Game.stage[c.ed.stage] ?? "School")),
                        sub: col ? "\(P["name"].string)\(c.ed.major.map { " · \($0)" } ?? "") · Year \(c.ed.year + 1) of \(c.ed.years)" : "Grades", bar: c.ed.grades, nav: true)
                }.buttonStyle(.plain)
                SectionTitle("Activities")
                if !col { Row(icon: "school", title: "Change Schools", sub: c.ed.priv == true ? "Switch back to public school" : "Ask to go to private school") { store.run { store.game.schoolAsk("change") } } }
                if g.clubOK { NavigationLink(value: Route.schoolClubs) { Row(icon: "cup", title: "Activities", sub: g.joinedClubs.isEmpty ? "Join an extracurricular activity" : "\(g.joinedClubs.count) joined", nav: true) }.buttonStyle(.plain) }
                NavigationLink(value: Route.classmates) { Row(icon: "people", key: "edu:class", title: "Class", sub: "Popularity", bar: g.schoolPopularity, nav: true) }.buttonStyle(.plain)
                if g.clubOK && c.age >= 12 { Row(icon: "party", title: "House Party", sub: "Throw a house party") { store.run { store.game.schoolAsk("party") } } }
                if g.clubOK { NavigationLink(value: Route.schoolCliques) { Row(icon: "people", title: "Cliques", sub: c.ed.clique.flatMap { g.schoolClique($0) }.map { "Hanging with the \($0[1].string.lowercased())" } ?? "Join a school clique", nav: true) }.buttonStyle(.plain) }
                if !col && c.age < 16 { Row(icon: "x", title: "Drop Out", sub: "Locked · you must be 16", off: true) }
                else { Row(icon: "x", title: "Drop Out", sub: col ? "Drop out of university" : "Leave school without a diploma", warn: true) { store.run { store.game.dropOut() } } }
                NavigationLink(value: Route.faculty) { Row(icon: "cap", key: "edu:faculty", title: "Faculty", sub: col ? "Dean and professors" : "Principal and teachers", nav: true) }.buttonStyle(.plain)
                if g.clubOK && c.age >= 12 { Row(icon: "music", title: "School Dance", sub: "Attend a school dance") { store.run { store.game.schoolAsk("dance") } } }
                if !col { Row(icon: "cross", title: "Nurse", sub: "Visit the school nurse") { store.run { store.game.schoolAsk("nurse") } } }
                Row(icon: "exit", title: "Skip School", sub: "Skip class and do something else", warn: true) { store.run { store.game.skipClass() } }
                Row(icon: "pencil", title: "Study Harder", sub: "Put in some extra effort", tag: energyTag(15)) { store.run { store.game.studyHard() } }
            }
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
                Row(icon: x["icon"].string, art: Art.gig[x["id"].string], title: x["name"].string, sub: x["rate"].string + (miss.isEmpty ? "" : " · needs " + miss.joined(separator: ", ")), tag: energyTag(8), warn: !miss.isEmpty) { store.run { store.game.doGig(x["id"].string) } }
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
            Row(icon: "run", title: "Train at the Gym", sub: "\(Fmt.money(Pr.px(40))) · build fight skill", tag: energyTag(15)) { store.run { store.game.trainFight() } }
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
        let g = store.game, s = store.c.social, accs = s.acc ?? [:], inc = g.socialIncome(), stop = g.socialStop()
        let mine = Game.platOrder.filter { accs[$0] != nil }, rest = Game.platOrder.filter { accs[$0] == nil }
        Page(title: "Social Media") {
            if g.parentSocial { Note("Account management: Parents · until age 16") }
            Note("\(Game.fmtK(g.socTotal())) followers · \(s.handle ?? "Not signed up yet") · \(s.posts) posts\(s.ft == true ? " · " + g.creatorTitle : "") · Fame: \(g.fame > 0 ? "\(g.fameWord) (\(g.fame)/100)" + (store.c.fameDev == nil ? ", known for " + g.fameParts.sorted { $0.1 > $1.1 }.map { $0.0 }.joined(separator: ", ") : "") : "Unknown") · Social media income: \(inc > 0 ? Fmt.money(inc) + "/yr" : "needs 10K followers")")
            if !mine.isEmpty {
                SectionTitle("Your accounts")
                ForEach(mine, id: \.self) { k in
                    let P = Game.platforms[k]!, a = accs[k]!
                    NavigationLink(value: Route.socAcct(k)) { Row(icon: P.icon, art: Game.platArt[k], title: P.name, title2: a.ver ? "✓ Verified" : nil, sub: "\(Game.fmtK(a.total)) followers · \(a.posts) posts", nav: true) }.buttonStyle(.plain)
                }
            }
            if !rest.isEmpty {
                SectionTitle("Sign up")
                ForEach(rest, id: \.self) { k in
                    let P = Game.platforms[k]!
                    Row(icon: P.icon, art: Game.platArt[k], title: P.name, sub: stop ?? "Make an account", off: stop != nil) { store.run { store.game.socJoin(k) } }
                }
            }
            if !mine.isEmpty {
                let fs = g.fullTimeStop(), ms = g.merchStop(), amb = g.ambStop(), ps = g.appearStop()
                SectionTitle("Career")
                if s.ft == true { Row(icon: "star", title: "Full-Time Creator", title2: "✓", sub: "Tap to stop doing it full-time") { store.run { store.game.socFullTime(false) } } }
                else { Row(icon: "star", title: "Go Full-Time", sub: fs ?? "More pitches and faster growth", off: fs != nil) { store.run { store.game.socFullTime(true) } } }
                SectionTitle("Make Money")
                Row(icon: "bag", title: "Merch Line", title2: s.merch == true ? "✓" : nil, sub: s.merch == true ? "About \(Fmt.money(g.merchYear()))/yr in sales" : ms ?? "\(Fmt.money(g.merchCost)) to launch", off: s.merch == true || ms != nil) { store.run { store.game.merchAsk() } }
                Row(icon: "star", title: "Brand Ambassador", sub: s.amb.map { "\($0.brand) · \(Fmt.money($0.pay))/yr · \($0.left) yr left" } ?? amb ?? "Look for a long-term deal", off: s.amb != nil || amb != nil) { store.run { store.game.socAmbassador() } }
                Row(icon: "cup", title: "Paid Appearance", sub: ps ?? "Get paid to show up at an event", off: ps != nil) { store.run { store.game.socAppear() } }
            }
        }
    }
}

struct SocialAccountScreen: View {
    @Environment(GameStore.self) private var store
    var pid: String
    var body: some View {
        let _ = store.rev
        let g = store.game, P = Game.platforms[pid]
        Page(title: P?.name ?? "Social Media") {
            if let P, let a = g.socAcc(pid) {
                let stop = g.socialStop(), vs = g.verifyStop(pid), ss = g.sponsorStop(pid), young = store.c.age < 18
                Note("\(Game.fmtK(a.total)) followers · \(store.c.social.handle ?? "") · \(a.posts) posts · \(a.ver ? "Verified ✓" : "Not verified")\(a.fake > 0 ? " · \(Game.fmtK(a.fake)) bought" : "")\(a.vir > 0 ? " · \(a.vir) viral" : "")")
                SectionTitle("Post")
                let pl = g.postsLeft(pid), ll = g.livesLeft(pid)
                Row(icon: "pencil", title: "Post", sub: stop ?? (pl > 0 ? "\(pl) post\(pl == 1 ? "" : "s") left this year" : "Posted a lot this year · fewer people will see it"), warn: stop == nil && pl == 0, off: stop != nil) { store.run { store.game.socPostAsk(pid) } }
                if P.live { Row(icon: "film", title: "Go Live", sub: stop ?? (ll > 0 ? "\(ll) stream\(ll == 1 ? "" : "s") left this year · bigger gains, bigger risks" : "Streamed a lot this year · no tips, small audience"), warn: stop == nil && ll == 0, off: stop != nil) { store.run { store.game.socPost(pid, nil, live: true) } } }
                SectionTitle("Grow")
                Row(icon: "coin", title: "Buy Followers", sub: stop ?? (young ? "You need to be 18" : "Fake, but they look real"), off: stop != nil || young) { store.run { store.game.socBuyAsk(pid) } }
                Row(icon: "shield", title: "Request Verification", sub: a.ver ? "Already verified" : stop ?? vs ?? Game.verifyWord(g.verifyOdds(pid)), off: a.ver || stop != nil || vs != nil) { store.run { store.game.socVerify(pid) } }
                Row(icon: "wallet", title: "Request a Sponsorship", sub: stop ?? ss ?? "\(g.pitchMax - a.sp) pitch\(g.pitchMax - a.sp == 1 ? "" : "es") left this year", off: stop != nil || ss != nil) { store.run { store.game.socSponsor(pid) } }
                Row(icon: "coin", title: "Fan Subscriptions", title2: a.subs == true ? "✓" : nil, sub: a.subs == true ? "About \(Fmt.money(g.subsYear(pid)))/yr" : stop ?? (a.f < Game.subsMin ? "Needs \(Game.fmtK(Game.subsMin)) real followers" : "Fans pay monthly for extras"), off: a.subs == true || stop != nil || a.f < Game.subsMin) { store.run { store.game.socSubs(pid) } }
            } else {
                Note("You don't have this account anymore.")
            }
        }
    }
}

struct FastScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game
        Page(title: "Fast-Track") {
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
                StatBarRow(label: "Grades", value: c.ed.grades, labelWidth: 100)
                StatBarRow(label: "Popularity", value: g.schoolPopularity, labelWidth: 100)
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
                    Row(portrait: PortraitIdentity(p), icon: "people", title: "\(p.first) \(p.last)\(staff ? " (\(p.occ ?? "Teacher"))" : "")", sub: "Relationship", bar: p.close, nav: true)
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
        let _ = store.rev
        let g = store.game
        Page(title: p.first) {
            VStack(alignment: .leading, spacing: 8) {
                LifePortrait(PortraitIdentity(p), 56)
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

struct CastingScreen: View {
    @Environment(GameStore.self) private var store
    let page: String
    private func link(_ dest: String, _ icon: String, _ title: String, _ sub: String, art: String? = nil) -> some View {
        NavigationLink(value: Route.casting(dest)) { Row(icon: icon, art: art, title: title, sub: sub, nav: true) }.buttonStyle(.plain)
    }
    private func teamDesc(_ k: String, _ i: Int?) -> String {
        guard let i else { return "Not hired" }
        let g = store.game
        if k == "agent" { let x = g.T("CASTING")["agent"][i]; return x[0].string + " · " + String(x[2].int) + "%" }
        guard let d = Game.actorTeam[k] else { return "Not hired" }
        return d.1[i] + " · " + Fmt.money(g.teamFee(i)) + "/yr"
    }
    private func choose(_ command: String) { focusProject(); store.run { store.game.actorAction(command) } }
    private func focusProject() { if page.hasPrefix("project|") { store.game.projFocus = page == "project|tv" ? "show" : "film" } }
    var body: some View {
        let _ = store.rev
        let _ = focusProject()
        let g = store.game, a = store.c.actor ?? ActorCareer()
        let title = ["project|tv":a.show?.title ?? "Actor","project|film":a.film?.title ?? "Actor","cast":"Cast & Crew","production":"Actor","special":"Special Careers","actor":"Actor","audition":"Audition","film":"Movie Roles","tv":"Television Roles","voice":"Voice Roles","credits":"Filmography","otherwork":"Other Acting Work","honors":"Honors","genres":"Genre Reputation","universe":"Franchise","actorteam":"My Team","endorsements":"Endorsements","actorcontacts":"Industry Relationships","actorlegacy":"Legacy"]
        Page(title: page.hasPrefix("credit|") ? "Credit details" : title[page] ?? "Actor") {
            switch page {
            case "special":
                SectionTitle("Available careers")
                link("actor","mask","Actor","Build a career in movies and television", art: "actor_career")
                let p = store.c.dir?.proj, young = store.c.age < 14
                NavigationLink(value: Route.director("home")) { Row(icon: "film", title: "Movie Director", sub: young ? "Unlocks at age 14" : p.map { ($0.stage == "prep" ? "Getting ready: " : "Filming: ") + $0.title } ?? "Cast it, budget it, film it", nav: true, off: young) }.buttonStyle(.plain).disabled(young)
                NavigationLink(value: Route.page("judge")) { Row(icon: "scale", art: "gavel", title: "Judge", sub: young ? "Unlocks at age 14" : g.onBench ? g.jobTitle(store.c.job!) : "Law school, the bench and beyond", nav: true, off: young) }.buttonStyle(.plain).disabled(young)
                NavigationLink(value: Route.biz(store.c.biz == nil ? "home" : "company")) { Row(icon:"wallet",title:"Business",sub:store.c.biz.map { ($0.run == true ? "Owner of " : "CEO of ") + $0.name } ?? "Start, buy or run a company",nav:true) }.buttonStyle(.plain)
            case "actor", "production":
                if g.childActorActive {
                    Note("Child actor · Managed by your parents")
                    StatBarRow(label:"Acting skill",value:a.skill,labelWidth:132)
                    StatBarRow(label:"Recognition",value:a.renown,labelWidth:132)
                    Note("\(g.speakingCredits(a)) speaking credits")
                    Note("\(a.credits.count) completed credits · Your earnings: \(Fmt.money(a.credits.reduce(0) { $0 + $1.net })) · Parents’ share: \(Fmt.money(a.credits.reduce(0) { $0 + ($1.parentShare ?? 0) }))")
                    link("credits","film","Filmography","Your childhood roles",art:"film_reel")
                    Row(icon:"exit",title:"Stop Acting",sub:"Ask your parents to end your acting career") { choose("childQuit") }
                } else {
                    Note("\(g.speakingCredits(a)) speaking credits · Extra and reality credits do not count toward auditions.")
                    Note(g.actorRank + " · \(a.credits.count) completed credits · " + Fmt.money(a.credits.reduce(0) { $0 + $1.net }) + " career earnings")
                    StatBarRow(label:"Recognition",value:a.renown,labelWidth:132)
                    StatBarRow(label:"Industry standing",value:g.actRep(a),labelWidth:132)
                    Note("Reputation: " + g.repWord(g.actRep(a)) + (g.typecast(a).map { " · Typecast: " + (Game.genreTag[$0] ?? $0) + " (" + $0 + ")" } ?? "") + ((a.residLast ?? 0) > 0 ? " · Residuals last year " + Fmt.money(a.residLast ?? 0) : ""))
                    if (a.cold ?? 0) >= 2 { Note("Cold streak: \(a.cold!) flops in a row") }
                    if let r = a.rival { Note("Rival: \(r.name) · you lead \(r.l) to \(r.w)") }
                    if a.show != nil || a.film != nil {
                        SectionTitle("Current work")
                        if let sh = a.show { link("project|tv","tv",sh.title,"\(sh.part) (\(sh.role)) · Season \(sh.season)",art:"tl26_168") }
                        if let fl = a.film { link("project|film","film",fl.title,"\(fl.part) (\(fl.role)) · " + (fl.voice == true ? "Recording" : "In production"),art:"film_reel") }
                    }
                    if let u = a.universe { SectionTitle("Franchise"); link("universe","star",u.stage == "offered" && u.comeback != true ? "\"" + g.uDef(u)["code"].string + "\"" : g.uDef(u)["world"].string,u.stage == "signed" ? g.uHero(u)[0].string + " · \(g.uPlural(u,u.n)) of \(u.total)" : u.stage == "offered" ? "Offer closes on your birthday" : g.uStage(u),art:"franchise_shield") }
                    SectionTitle("Find work")
                    link("audition","chat","Audition","Browse screen roles",art:"audition")
                    if a.show == nil && a.film == nil { link("otherwork","mask","Other Acting Work","Cameos, reality TV, stage") }
                    Row(icon:"mask",art:"role_extra",title:"Extra",sub:g.nextExtra() == nil ? "No more calls this year":"Find paid background work",off:g.nextExtra() == nil) { choose("extra") }
                    SectionTitle("My team")
                    link("actorteam","id","My Team","Representation and advisers",art:"actor_team")
                    SectionTitle("Business")
                    if g.fame >= 30 || !(a.endorsements ?? []).isEmpty { link("endorsements","wallet","Endorsements","Brand offers and active deals",art:"brand_deal") } else { Row(icon:"wallet",title:"Endorsements",sub:"Requires fame 30",off:true) }
                    SectionTitle("Your career")
                    link("credits","film","Filmography","\(a.credits.count) credits · Honors · Acting skill",art:"film_reel")
                    link("actorcontacts","people","Relationships","Your industry contacts")
                    link("actorlegacy","star","Legacy","Honors, teaching and farewell tour")
                }
            case "project|tv", "project|film":
                if (page == "project|tv" && a.show != nil) || (page == "project|film" && a.film != nil) {
                    let tv = page == "project|tv"
                    let members = (tv ? a.show?.cast : a.film?.cast) ?? []
                    Row(icon:"id",art:"acting_part",title:(tv ? a.show?.part : a.film?.part) ?? "",sub:((tv ? a.show?.role : a.film?.role) ?? "") + " · Performance",bar:tv ? a.show?.perf : a.film?.perf) { choose("details") }
                    Row(icon:tv ? "tv":"film",art:tv ? "tl26_168":"film_reel",title:(tv ? a.show?.title : a.film?.title) ?? "",sub:tv ? "Season \(a.show?.season ?? 1) · Popularity" : "In production · releases next year",bar:tv ? a.show?.pop : (a.film?.pop ?? a.film?.score)) { choose("details") }
                    SectionTitle("On set", art: "on_set_section")
                    NavigationLink(value: Route.casting("cast")) { Row(icon:"people",art:"cast_member",title:"Cast & Crew",sub:"Relationships",bar:g.actorCastBond(members),nav:true) }.buttonStyle(.plain)
                    Row(icon:"book",art:"develop_character",title:"Develop Character",sub:"Explore your character’s motivations",off:g.yrCount(g.projectUseKey("developTV", tv)) > 0) { choose("developPrompt") }
                    if !tv, a.film?.voice == true { Row(icon:"mask",art:"actor_voice_training",title:"Voice Lessons",sub:"Coach · \(2 - g.yrCount("vlesson")) lessons left",off:g.yrCount("vlesson") >= 2) { choose("vlessonPrompt") } }
                    Row(icon:"mask",art:"role_commitment",title:"Commit to the role",sub:(tv ? a.show?.commitment : a.film?.commitment) != nil ? "Already committed":"Method acting, transformation or stunts",off:(tv ? a.show?.commitment : a.film?.commitment) != nil) { choose("commitRole") }
                    Row(icon:"mask",art:"run_lines",title:"Practice",sub:"Run lines · \(3 - g.yrCount(g.projectUseKey("lines", tv))) sessions left",off:g.yrCount(g.projectUseKey("lines", tv)) >= 3) { choose("practicePrompt") }
                    Row(icon:"star",art:"publicity_stunt",title:"Publicity Stunt",sub:"Attract attention to the production",off:g.yrCount(g.projectUseKey("promoTV", tv)) > 0) { choose("press") }
                    Row(icon:"exit",art:"quit_production",title:"Quit",sub:"Leave the production") { choose("quit") }
                } else { Note("This project has wrapped.") }
            case "actorlegacy":
                SectionTitle("Career")
                ForEach(g.actorCareerFacts,id:\.0) { x in Note(x.0+": "+x.1) }
                SectionTitle("Honors")
                if (a.legacy ?? []).isEmpty { Note("Lifetime Achievement · Age 60 · 25 speaking credits · standing 80") }
                ForEach(a.legacy ?? [],id:\.k) { h in Note(h.t+" · "+(h.done ? "Received at age \(h.age)":"Declined")) }
                SectionTitle("Activities")
                let sp = g.speakingCredits(a), teach = store.c.age >= 40 && sp >= 10 && a.skill >= 70 && g.yrCount("legacyTeach") == 0
                let tour = store.c.age >= 60 && sp >= 20 && a.farewell != true
                Row(icon:"book",title:"Teach Acting",sub:teach ? "Host a paid masterclass":g.yrCount("legacyTeach") > 0 ? "Completed this year":"Age 40 · 10 speaking credits · skill 70",off:!teach) { choose("legacyTeach") }
                Row(icon:"star",title:"Farewell Tour",sub:a.farewell == true ? "Completed":tour ? "Celebrate your career":"Age 60 · 20 speaking credits",off:!tour) { choose("legacyFarewell") }
            case "actorcontacts":
                let list = g.alive.filter { $0.actorContact == true }
                if list.isEmpty { Note("Meet cast and crew through a production.") }
                ForEach(list) { p in NavigationLink(value: Route.person(p.id)) { Row(portrait: PortraitIdentity(p), icon:"people",title:p.first+" "+p.last,sub:p.actorRelation ?? p.occ ?? "Industry contact",bar:p.close,nav:true) }.buttonStyle(.plain) }
            case "endorsements":
                let list = a.endorsements ?? []
                if !list.isEmpty {
                    SectionTitle("Active deals")
                    ForEach(list,id:\.i) { e in Row(icon:"wallet",art:Art.endorse[e.i],title:e.brand,sub:Fmt.money(e.pay)+"/yr · \(e.left) \(e.left == 1 ? "year" : "years") left") { choose("endorseView|"+String(e.i)) } }
                }
                SectionTitle("Offers")
                ForEach(Game.actorBrands.indices.filter { i in !list.contains(where: { $0.i == i }) },id:\.self) { i in
                    let e = g.endorsementOffer(i), stop = g.endorsementStop(a,i)
                    Row(icon:"wallet",art:Art.endorse[i],title:e.brand,sub:stop ?? Fmt.money(e.pay)+"/yr · \(e.left) \(e.left == 1 ? "year" : "years") · Morals clause",off:stop != nil) { choose("endorseView|"+String(i)) }
                }
            case "actorteam":
                ForEach(["agent","manager","publicist","lawyer"],id:\.self) { k in
                    let i = k == "agent" ? a.agent : a.team?[k]
                    let d = Game.actorTeam[k]
                    let desc = teamDesc(k, i)
                    link("teamrole|"+k,"id",k == "agent" ? "Agent":d!.0,desc,art:Art.team[k])
                }
                Row(icon:"id",art:"actor_guild",title:"Stage & Screen Guild",sub:a.guild == true ? "Member":"Join the actors' union") { choose("guild") }
                if g.actRep(a)<60 { Row(icon:"star",title:"Repair Your Image",sub:"Industry standing \(g.actRep(a))") { choose("prRep") } }
            case "universe":
                if let u = a.universe {
                    let d = g.uDef(u), W = g.uWord(u), tv = g.uTV(u), free = u.star == true && u.h == nil, busy = g.universeBusy(a), held = u.history.count - (u.talk ?? 0)
                    Note((free ? "Your choice of character" : g.uHero(u)[0].string + " · " + g.uHero(u)[1].string) + " · " + d["world"].string + " · " + d["kind"].string)
                    if u.total > 0 { Note(Fmt.cap(W) + " \(u.n) of \(u.total) · Story: " + (u.dead == true ? "Died" : u.n < u.total ? g.universeArc(u).name : "Finished")) }
                    StatBarRow(label:"Popularity",value:u.pop)
                    Note(Fmt.grp(u.fans) + " fans")
                    SectionTitle("Contract terms")
                    Note(g.uStage(u) + (u.stage == "signed" ? " · Next fee " : " · First fee ") + g.uFee(u) + (tv ? "" : " · \(u.share)% box office"))
                    if u.stage == "signed" { Note("\(Int(((u.raise ?? 0.18) * 100).rounded()))% raise each \(W) · Next talks: " + (g.universeCanHold(a) ? "open now" : "after " + g.uPlural(u,max(1,3-held))) + " · " + (u.exclusive ? "No other " + (tv ? "shows" : "films") : "Non-exclusive") + (g.bothJobs ? " · Running \(g.c.biz?.name ?? "") too: stress +15, company −8 a year" : "")) }
                    if u.stage == "offered", u.star == true, u.comeback != true { Row(icon:"star",title:"Choose Your Character",sub:free ? "Three leads to pick from" : g.uHero(u)[0].string) { choose("universeHero") } }
                    if ["offered","tested"].contains(u.stage) {
                        if !free { Row(icon:"film",title:"Agree Terms",sub:u.deal.map { "Agreed: " + g.sagaDeal($0)[0].string.lowercased() } ?? "Pick how long to sign for") { choose("universeContract") } }
                        if u.stage == "offered", u.deal != nil { Row(icon:"film",title:"Screen Test",sub:"Casting fit \(g.universeFit(a))%") { choose("universeTest") } }
                        Row(icon:"exit",title:"Turn It Down",sub:"The studio moves on to someone else") { choose("universeDecline") }
                    }
                    if u.stage == "signed" {
                        Row(icon:"film",art:"franchise_next",title:(g.universeFinale(u) ? "The Last " : "Next ") + Fmt.cap(W),sub:busy ? Fmt.cap(W) + " slot booked this year" : g.universeTitle(u) + (tv ? " season \(u.n + 1)" : ""),off:busy) { choose("universeBook") }
                        Row(icon:"film",art:"contract_holdout",title:"Contract Talks",sub:g.universeCanHold(a) ? "Ask for better terms" : "Opens after every third " + W,off:!g.universeCanHold(a)) { choose("universeHoldout") }
                        Row(icon:"exit",art:"franchise_leave",title:"Leave Franchise",sub:g.sevenYears(u) ? "Free to go after seven years" : "End your agreement") { choose("universeLeave") }
                    }
                    if !u.history.isEmpty { SectionTitle(Fmt.cap(W) + " history"); ForEach(Array(u.history.reversed()),id:\.self) { t in if let i = a.credits.firstIndex(where: { $0.universe == true && $0.title + ($0.season.map { " season \($0)" } ?? "") == t }) { link("credit|"+String(i),"film",t,"Completed " + W,art:a.credits[i].season == nil ? "film_reel" : "tv_season") } } }
                    if let past = a.sagas, !past.isEmpty { SectionTitle("Past franchises"); ForEach(past,id:\.world) { x in Note(x.hero + " · \(x.n) releases" + (x.dead ? " · died a hero" : "")) } }
                }
            case "cast":
                let members = (g.projFocus == "film" && a.film != nil ? a.film?.cast : a.show?.cast ?? a.film?.cast) ?? []
                ForEach(members.indices,id:\.self) { i in
                    let m = members[i]
                    if let id = m.id, let p = g.person(id), p.alive {
                        NavigationLink(value:Route.casting("contact|" + id)) { Row(portrait: PortraitIdentity(p), icon:"people",title:p.first + " " + p.last,sub:m.role + " · Relationship",bar:p.close,nav:true) }.buttonStyle(.plain)
                    }
                }
            case "audition":
                Note("TV: " + (a.show != nil || g.yrCount("screenRoleTV") > 0 ? "booked" : "available") + " · Film/voice: " + (a.film != nil || g.yrCount("screenRole") > 0 ? "booked" : "available"))
                link("film","film","Movie Roles","Browse film auditions", art: "clapperboard")
                link("voice","mask","Voice Roles","Animation, games and audiobooks")
                link("tv","tv","Television Roles","Browse series auditions", art: "tv_season")
                link("otherwork","mask","Other Acting Work","Cameos, reality TV, stage")
                Row(icon:"mask",art:"role_extra",title:"Extra",sub:"Apply for paid background work",off:g.nextExtra() == nil) { choose("extra") }
            case "otherwork":
                let f = g.fame
                Row(icon:"mask",title:"Cameo",sub:f >= 25 ? (g.yrCount("cameo") > 0 ? "Done this year" : "A one-day appearance as yourself") : "Needs fame 25",off:f < 25 || g.yrCount("cameo") > 0) { choose("cameo") }
                Row(icon:"mask",title:"Reality TV",sub:store.c.age < 18 ? "Adults only" : g.yrCount("reality") > 0 ? "Filmed this year" : "Paid exposure, risky edit",off:store.c.age < 18 || g.yrCount("reality") > 0) { choose("reality") }
                Row(icon:"mask",title:"Theatre",sub:a.skill < 25 ? "Needs acting skill 25" : g.yrCount("stage") > 0 ? "Run finished this year" : "Sharpen your craft on stage",off:a.skill < 25 || g.yrCount("stage") > 0) { choose("stage") }
            case "honors":
                let aw = a.awards ?? [], lg = (a.legacy ?? []).filter { $0.done }
                Note("Awards won: \(aw.filter { $0.won }.count) · Nominations: \(aw.count) · Industry standing: \(g.actRep(a)) (\(g.repWord(g.actRep(a))))")
                if !lg.isEmpty { SectionTitle("Legacy"); ForEach(lg.indices, id: \.self) { i in Row(icon:"star",art:Art.legacy(lg[i].k),title:lg[i].t,sub:"Age \(lg[i].age)") } }
                if aw.isEmpty { Note("No awards yet. Strong critical and audience scores can earn nominations.") }
                else { SectionTitle("Awards"); ForEach(Array(aw.reversed().enumerated()), id: \.offset) { _, w in Row(icon:"star",art:w.won ? "award_trophy":"ribbon",title:(w.won ? "Won: " : "Nominated: ") + w.cat,sub:w.title + " · " + w.nm + " · age \(w.age)") } }
            case "genres":
                let counts = g.genreCounts(a).sorted { $0.value != $1.value ? $0.value > $1.value : $0.key < $1.key }, tc = g.typecast(a)
                Note(tc.map { "Typecast: " + (Game.genreTag[$0] ?? $0) + " (" + $0 + "). Casting directors favor it (+12) and doubt you elsewhere (-10)." } ?? "Not typecast. Three of your last six credits in one genre typecasts you.")
                if counts.isEmpty { Note("No speaking credits yet.") }
                else { SectionTitle("Credits by genre"); ForEach(counts, id: \.key) { k, v in Row(icon:"film",art:Game.genreArt[k],title:k,sub:"\(v) credit\(v > 1 ? "s" : "")" + (k == tc ? " · your type" : ""),bar:min(100, v * 20)) } }
            case "credits":
                link("honors","star","Honors & Awards","\((a.awards ?? []).filter { $0.won }.count) wins · \((a.legacy ?? []).filter { $0.done }.count) legacy honors", art: "award_trophy")
                link("genres","film","Genre Reputation", g.typecast(a).map { "Known for " + $0 } ?? "Build a reputation in a genre", art: "actor_genre_reputation")
                if a.credits.isEmpty { Note("No completed credits yet.") }
                ForEach(a.credits.indices, id: \.self) { i in
                    let x = a.credits[i]
                    NavigationLink(value: Route.casting("credit|" + String(i))) {
                        Row(icon:x.season == nil ? "film":"tv",art:x.season == nil ? Game.genreArt[x.genre ?? ""] : Art.tvArt(x.genre ?? "", x.title),title:x.title,title2:x.season.map { "(Season \($0))" } ?? (x.voice == true ? "(Voice · " + x.role + ")" : "(" + x.role + " Role)"),sub:"Performance",bar:x.perf,nav:true)
                    }.buttonStyle(.plain)
                }
            default:
                if page.hasPrefix("teamrole|") {
                    let k = String(page.dropFirst(9)), agent = k == "agent", data = Game.actorTeam[k], hired = agent ? a.agent : a.team?[k]
                    if agent || data != nil {
                        ForEach(0..<3,id:\.self) { i in
                            let c = g.T("CASTING")["agent"][i]
                            let face = PortraitIdentity(agent ? c[0].string : data!.1[i], agent ? c[5].int : 30)
                            Row(portrait: face, icon:"id",title:agent ? c[0].string:data!.1[i],sub:(hired == i ? "Hired · ":"")+(agent ? String(c[2].int)+"% commission":Fmt.money(g.teamFee(i))+"/yr")+" · "+(agent ? "Callbacks":data!.2),bar:agent ? c[4].int:g.teamSkill(i),off:hired != nil && hired != i) { choose("teamCandidate|"+k+":"+String(i)) }
                        }
                    }
                } else if page.hasPrefix("credit|"), let i = Int(page.dropFirst(7)), a.credits.indices.contains(i) {
                    ActorCreditContent(credit:a.credits[i])
                } else if page.hasPrefix("contact|"), let p = g.person(String(page.dropFirst(8))), p.alive {
                    ActorContactContent(p:p)
                } else {
                    Note("New calls every birthday. Any part you don't book this year goes to someone else." + (page != "voice" && store.c.age >= 40 ? " At your age, most calls are for \(g.ageBracket(store.c.age)[0].string.lowercased()) parts." : ""))
                    ForEach(g.castingBoard(page), id: \.key) { role in roleRow(role) }
                }
            }
        }.onAppear {
            if page == "actor" || page == "production" || page == "cast" {
                let a = store.c.actor
                let members = (g.projFocus == "film" && a?.film != nil ? a?.film?.cast : a?.show?.cast ?? a?.film?.cast) ?? []
                if (store.c.actor?.show != nil || store.c.actor?.film != nil) && (members.isEmpty || members.contains(where: { $0.id == nil })) {
                    g.prepareActorCast(); store.changed()
                }
            }
        }
    }
    private func roleRow(_ r: CastingCall) -> some View {
        let g = store.game
        let busy = page == "tv" ? store.c.actor?.show != nil : store.c.actor?.film != nil
        let exclusive = page == "tv" ? store.c.actor?.film?.exclusive == true : store.c.actor?.show?.exclusive == true
        let status = exclusive || g.universeExclusive(store.c.actor, page == "tv") ? "Exclusive contract" : busy || g.yrCount(page == "tv" ? "screenRoleTV" : "screenRole") > 0 ? "Booked this year" : g.yrCount("closed" + r.key) > 0 ? "Closed" : (r.fr != nil || g.yrCount("offer" + r.key) > 0) ? "Offer" : g.yrCount("reads") >= g.actorAuditionLimit ? "Limit reached" : ""
        let label = r.score == 0 ? "NEW!" : g.productionLabel(r) + " · " + (page == "tv" ? "Popularity" : "Script Quality")
        return Row(icon: page == "tv" ? "tv" : "film", art: page == "tv" ? Art.tvArt(r.genre, r.title) : Game.genreArt[r.genre], title: r.title, title2: "(\(r.role) Role)", sub: status.isEmpty ? label : status, bar: status.isEmpty && r.score > 0 ? r.score : nil, off: !status.isEmpty && status != "Offer") { choose("view|" + r.key) }
    }
}


struct ActorCreditContent: View {
    let credit: ActorCareer.Credit
    private func item(_ name: String, _ value: String?) -> [String]? { value.map { [name,$0] } }
    private func amount(_ name: String, _ value: Int?) -> [String]? { item(name,value.map { Fmt.money($0) }) }
    var body: some View {
        let x = credit
        let tv = x.season != nil
        Note(x.title)
        PopupRows(rows:[item("Role",x.part.map { $0 + " (" + x.role + ")" } ?? x.role),item("Age at release",String(x.age)),item("Genre",x.genre),item("Format",x.voice == true ? x.fmt : nil),item("Studio",x.studio),item("Season",x.season.map { String($0) }),item("Episodes",x.episodes.map { String($0) }),item("Outcome",x.renewed.map { ($0 ? "Renewed":"Ended") + (x.flop == true ? " · Flop" : "") } ?? (x.flop == true ? "Flop" : x.hit == true ? "Hit" : nil))].compactMap { $0 })
        SectionTitle("Performance & reviews", art: "critic_review")
        if let v = x.perf { StatBarRow(label:"Performance",value:v,art:"performance_meter",labelWidth:112) }
        if let v = tv ? x.retention : x.pop { StatBarRow(label:"Popularity",value:v,art:"popularity_meter",labelWidth:112) }
        if let v = x.critical { StatBarRow(label:"Critical reception",value:v,art:"critic_review",labelWidth:112) }
        if let v = x.audienceScore { StatBarRow(label:"Audience score",value:v,labelWidth:112) }
        if let v = x.impact { StatBarRow(label:"Audience impact",value:v,labelWidth:140) }
        if let n = x.noms { SectionTitle("Awards", art: "award_trophy"); PopupRows(rows:[["Nominations",String(n)],["Wins",String(x.wins ?? 0)]]) }
        if let v = x.averageViewers {
            SectionTitle("Viewership", art: "viewership")
            PopupRows(rows:[item("Average per episode",Fmt.grp(v)),item("Total episode views",x.episodes.map { Fmt.grp(v * $0) })].compactMap { $0 })
        }
        if let box = x.box {
            SectionTitle("Box office", art: "box_office")
            PopupRows(rows:[amount("Production budget",x.budget),amount("Worldwide box office",box),item("Gross / budget",x.budget.flatMap { $0 > 0 ? String(format:"%.2f×",Double(box)/Double($0)) : nil })].compactMap { $0 })
        }
        SectionTitle("Earnings", art: "payday")
        if x.child == true { PopupRows(rows:[amount("Gross earnings",x.rate),amount("Parents’ share (70%)",x.parentShare),amount("Your share (30%)",x.net)].compactMap { $0 }) } else {
        PopupRows(rows:[amount(tv ? "Per episode":"Guaranteed fee",x.rate),amount(x.share.map { "Box office share (\($0)%)" } ?? "Box office share",x.sharePay),amount("Gross earnings",x.fee.map { x.net + $0 }),amount(x.cut.map { "Agent commission (\($0)%)" } ?? "Agent commission",x.fee),amount("Take-home pay",x.net)].compactMap { $0 })
        }
    }
}

struct ActorContactContent: View {
    @Environment(GameStore.self) private var store
    let p: Person
    var body: some View {
        let _ = store.rev
        let g = store.game
        LifePortrait(PortraitIdentity(p), 56)
        Note(p.first + " " + p.last + " · " + (p.occ ?? "Industry contact") + " · Age \(p.age)")
        if let relation = p.actorRelation { Note(relation) }
        StatBarRow(label:"Relationship",value:p.close)
        StatBarRow(label:"Fame",value:p.actorFame ?? 0)
        if p.rel == "cast" {
            SectionTitle("After the project")
            Row(icon:"handshake",title:p.kept == true ? "Lose Touch" : "Stay in Touch",sub:p.kept == true ? "You're staying in contact" : "You'll drift apart after the project unless you do") { store.run { g.actorAction("keep|" + p.id) } }
        }
        SectionTitle("Activities")
        let actions = [("mentor","Ask for Mentorship","Learn from an experienced director","book"),("rival","Declare Rivalry","Challenge an industry peer","bolt"),("askout","On-set Romance","Invite them on a date","heart"),("befriend","Befriend","Make a lasting friendship","people"),("compliment","Compliment","Say something kind","chat"),("talk","Conversation","Catch up","chat"),("gift","Gift","Give a small present","gift"),("hookup","Hook Up","Spend the night together","heart"),("insult","Insult","Risk damaging your relationship","bolt"),("rehearse","Rehearse","Run lines together","film"),("spend","Spend Time","Hang out away from work","clock")]
        ForEach(actions.indices,id:\.self) { i in
            let (action,title,sub,icon) = actions[i]
            if g.actorCanContact(p,action) {
                Row(icon:icon,title:title,sub:sub,off:g.yrCount("cast:" + action + ":" + p.id) >= (action == "rehearse" ? 2 : 1)) { store.run { g.actorAction("contact:" + action + "|" + p.id) } }
            }
        }
    }
}

/// Pick an activity (clubs and teams). Each row opens a confirm prompt first.
struct SchoolClubsScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, mine = store.c.ed.clubs ?? []
        Page(title: "Activities") {
            Note("You can be in up to 2 at a time. Teams hold tryouts once a year.")
            ForEach(Array(g.T("SCHOOLX")["clubs"].array.sorted { $0[1].string < $1[1].string }.enumerated()), id: \.offset) { (_, x) in
                let id = x[0].string, name = x[1].string
                Row(icon: x[3].string, art: Art.club[id], title: name, sub: (mine.contains(id) ? "Joined" : x[2].string == "t" ? "Try out" : "Join") + " · " + (g.clubSkillText(id).isEmpty ? g.clubBenefit(id)[2].string : g.clubSkillText(id))) { store.run { store.game.schoolAsk("club|" + id) } }
            }
        }
    }
}

struct SchoolCliquesScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, cur = store.c.ed.clique
        Page(title: "Cliques") {
            Note("You can hang with one group at a time. Your stats and looks change your chances.")
            ForEach(Array(g.T("SCHOOLX")["cliques"].array.enumerated()), id: \.offset) { (_, x) in
                Row(icon: x[3].string, art: Art.clique[x[0].string], title: x[1].string, sub: cur == x[0].string ? "Your group" : x[2].string) { store.run { store.game.schoolAsk("clique|" + x[0].string) } }
            }
        }
    }
}
