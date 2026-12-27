import SwiftUI

enum Screens {
    @ViewBuilder static func destination(_ r: Route) -> some View {
        switch r {
        case .activities: ActivitiesScreen()
        case .page(let id): BlockPage(id: id)
        case .fame: FameScreen()
        case .love: LoveScreen()
        case .group(let id): GroupScreen(id: id)
        case .petshop(let id): PetShopScreen(id: id)
        case .options(let id): GroupScreen(id: id)
        case .work: WorkScreen()
        case .sector(let s): SectorScreen(sector: s)
        case .partTime: JobBoardScreen(partTime: true)
        case .military: SectorScreen(sector: "military")
        case .special: CastingScreen(page: "special")
        case .casting(let page): CastingScreen(page: page)
        case .biz(let page): BizScreen(page: page)
        case .director(let page): DirectorScreen(page: page)
        case .programs: ProgramsScreen()
        case .program(let k): ProgramScreen(key: k)
        case .gigs: GigsScreen()
        case .fight: FightScreen()
        case .social: SocialScreen()
        case .socAcct(let k): SocialAccountScreen(pid: k)
        case .fast: FastScreen()
        case .licenses: LicensesScreen()
        case .recruiter: RecruiterScreen()
        case .assets: AssetsScreen()
        case .finances: FinancesScreen()
        case .home: HomeScreen()
        case .property(let r): PropertyScreen(ref: r)
        case .propInfo(let r): PropInfoScreen(ref: r)
        case .amenities(let r): AmenitiesScreen(ref: r)
        case .giftProp(let r): GiftPropScreen(ref: r)
        case .propMgr: PropMgrScreen()
        case .propList(let k): PropListScreen(kind: k)
        case .employees: EmployeesScreen()
        case .staff(let k): EmployeeScreen(k: k)
        case .properties: PropertiesScreen()
        case .dock: GarageScreen(boats: true)
        case .hangar: GarageScreen(boats: false)
        case .fleetCars: FleetCarsScreen()
        case .parked(let i): ParkedCarScreen(i: i)
        case .items: ItemsScreen()
        case .invest: BlockPage(id: "invest")
        case .shopping: ShoppingScreen()
        case .store(let id): StoreScreen(id: id)
        case .crime: CrimeScreen()
        case .prison: PrisonScreen()
        case .pmind: PrisonMindScreen()
        case .pjobs: PrisonJobsScreen()
        case .pgangs: PrisonGangsScreen()
        case .pletter: PrisonLetterScreen()
        case .pyard: PrisonYardScreen()
        case .inmate(let id): InmateScreen(id: id)
        case .people: PeopleScreen()
        case .person(let id): PersonScreen(id: id)
        case .me: MeScreen()
        case .lifestyle: LifestyleScreen()
        case .conditions: ConditionsScreen()
        case .relocate: RelocateScreen()
        case .factors(let k): FactorsScreen(stat: k)
        case .skills: SkillsScreen()
        case .job: JobOrBench()
        case .coworkers: CoworkersScreen()
        case .classmates: SchoolPeopleScreen(staff: false)
        case .faculty: SchoolPeopleScreen(staff: true)
        case .schoolClubs: SchoolClubsScreen()
        case .schoolCliques: SchoolCliquesScreen()
        case .schoolinfo: SchoolInfoScreen()
        case .hours: HoursScreen()
        case .hr: HRScreen()
        case .vehicle: VehicleScreen()
        case .giftCar: GiftCarScreen()
        case .loans: LoansScreen()
        case .menu: MenuScreen()
        case .lives: SavedLivesScreen()
        case .pastLives: PastLivesScreen()
        case .pastLife(let id): PastLifeScreen(id: id)
        case .settings: SettingsScreen()
        }
    }
}

/// Energy is gone (yearly limits instead); kept so call sites stay simple.
func energyTag(_ e: Int) -> String? { nil }

// MARK: - Activities

struct ActivitiesScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, c = store.c
        Page(title: c.prison != nil ? "Prison" : "Activities") {
            if c.prison != nil { PrisonSection() }
            else {
                let items = activityItems(g)
                let favs = g.s.fav.compactMap { k in items.first { $0.key == k } }
                if !favs.isEmpty { SectionTitle("Favorites"); ForEach(favs, id: \.key) { rowView($0) } }
                let rest = items.filter { i in !g.s.fav.contains(i.key) }.sorted { $0.title < $1.title }
                if !rest.isEmpty { SectionTitle(favs.isEmpty ? "All" : "More") }
                ForEach(rest, id: \.key) { rowView($0) }
            }
        }
    }

    struct Item { var key: String; var title: String; var sub: String; var icon: String; var route: Route?; var act: String?; var energy: Int; var lock = 0 }

    func activityItems(_ g: Game) -> [Item] {
        let age = g.c.age; var L: [Item] = []
        L.append(Item(key:"s:love",title:"Love",sub:"Dating and family life",icon:"heart",route:.love,act:nil,energy:0,lock:14))
        if g.fameAvailable { L.append(Item(key:"s:fame",title:"Fame",sub:"Celebrity opportunities",icon:"star",route:.fame,act:nil,energy:0)) }
        for (k, v) in g.groups.pairs where !v["hidden"].bool && !(v["max"].int > 0 && g.c.age > v["max"].int) { L.append(Item(key: "g:" + k, title: v["t"].string, sub: v["s"].string, icon: v["icon"].string, route: .group(k), act: nil, energy: 0, lock: v["min"].int)) }
        for a in g.activities where a.grp == nil && !a.hidden && (a.show?(g) ?? true) { L.append(Item(key: "a:" + a.id, title: a.title(age), sub: a.sub(age), icon: a.icon, route: nil, act: a.id, energy: a.energy, lock: a.minAge)) }
        let screens: [(String, String, String, String, Int, Route)] = [("s:licenses", "Licenses", "Manage your licenses", "doc", 16, .licenses), ("s:lifestyle", "Lifestyle", "Diet, exercise, sleep and habits", "leaf", 12, .lifestyle),
            ("s:crime", "Crime", "Commit a crime", "mask", 10, .crime), ("s:loans", "Loans", "Borrow money and build credit", "wallet", 18, .loans)]
        for s in screens { L.append(Item(key: s.0, title: s.1, sub: s.2, icon: s.3, route: s.5, act: nil, energy: 0, lock: s.4)) }
        L.append(Item(key: "s:relocate", title: "Relocate", sub: "Move to another city", icon: "home", route: nil, act: nil, energy: 0, lock: 18))
        L.append(Item(key: "s:emigrate", title: "Emigrate", sub: "Move to another country", icon: "globe", route: nil, act: nil, energy: 0, lock: 18))
        return L
    }

    @ViewBuilder func rowView(_ it: Item) -> some View {
        if it.lock > store.c.age { lockedRow(it.icon, it.title, key: it.key, sub: "Unlocks at age \(it.lock)") }
        else if it.key == "s:relocate" { Row(icon: it.icon, key: it.key, title: it.title, sub: it.sub) { store.relocateOpen = true } }
        else if it.key == "s:emigrate" { Row(icon: it.icon, key: it.key, title: it.title, sub: it.sub) { store.emigrateOpen = true } }
        else if let r = it.route { NavigationLink(value: r) { Row(icon: it.icon, key: it.key, title: it.title, sub: it.sub, nav: true) }.buttonStyle(.plain) }
        else { Row(icon: it.icon, key: it.key, title: it.title, sub: it.sub, tag: energyTag(it.energy)) { store.run { store.game.runActivity(it.act!) } } }
    }
}


/// Mind & Body > Writing: your skill, your talent and the ways to practice.
struct WritingRows: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, age = store.c.age, room = g.writeRoom
        StatBarRow(label: "Writing skill", value: g.writeSkill, labelWidth: 132)
        Note("Natural talent: \(g.knackWord)")
        Note("Learning speed at \(age): \(g.learnWord)")
        Note("Left to learn this year: " + (room > 0 ? "+\(room)" : "Nothing more"))
        Note("Good writers make better scripts, films and shows, and sell more books.")
        ForEach(Game.writeActs, id: \.id) { a in
            let done = g.writeDone(a.id), young = age < a.min
            Row(icon: "pencil", title: a.title, sub: young ? "Age \(a.min)+" : done ? "Done this year" : a.id == "class" ? a.sub + " · " + Fmt.money(Pr.px(600)) : a.sub, tag: energyTag(a.energy), off: young || done) { store.run { g.writeAct(a.id) } }
        }
        if age >= 10 { Row(icon: "pencil", key: "a:journal", title: "Write in a Journal", sub: "Calm and writing skill", tag: energyTag(5)) { store.run { g.runActivity("journal") } } }
    }
}

struct GroupScreen: View {
    @Environment(GameStore.self) private var store
    var id: String
    @State private var game = ""
    var body: some View {
        let _ = store.rev
        let g = store.game, age = store.c.age
        Page(title: g.groups[id]["t"].stringOpt ?? "Activities") {
            if id == "mindbody", age >= 8 {
                let skill = store.c.actor?.skill ?? 0
                Row(icon:"mask",art:"acting_mask",title:"Acting Classes",sub:"Acting skill \(skill)/100 · \(Fmt.money(Pr.px(150)))" + (age < 18 ? " · Parents pay" : ""),bar:skill) {
                    store.run { g.actorAction("lesson") }
                }
            }
            if id == "hobbies" { Note("Learning speed at \(age): \(g.learnWord). New skills come easiest when you're young.") }
            if id == "pets" { PetsMenu() }
            if id == "writing" { WritingRows() }
            ForEach(g.activities.filter { $0.grp == id && id != "pets" }, id: \.id) { A in
                if let l = A.link {
                    if age >= A.minAge { NavigationLink(value: Route.group(l)) { Row(icon: A.icon, key: "g:" + l, title: A.title(age), sub: A.sub(age), nav: true) }.buttonStyle(.plain) }
                } else if A.rows != nil {
                    ForEach(g.optionRows(A), id: \.key) { o in
                        if A.trip { Row(icon: g.T("TRIPS")[o.key]["icon"].string, key: "trip:" + o.key, title: o.title, sub: o.sub, nav: true) { store.tripKind = o.key } } else {
                        if A.bets && g.T("GAMES")[o.key]["prem"].int == 1 && g.optionRows(A).first(where: { g.T("GAMES")[$0.key]["prem"].int == 1 })?.key == o.key { SectionTitle("Premium Casino Games") }
                        Row(icon: A.icon, art: Art.row[A.id + "|" + o.key], title: o.title, sub: o.sub, tag: energyTag(A.energy), nav: A.bets) {
                            if A.bets && g.T("GAMES")[o.key]["table"].int == 1 { store.casinoOpen(o.key) } else if A.bets { game = o.key } else { store.run { store.game.runActivity(A.id, o.key) } }
                        }
                        }
                    }
                } else if age >= A.minAge {
                    Row(icon: A.icon, key: "a:" + A.id, title: A.title(age), sub: A.sub(age), tag: energyTag(A.energy)) { if A.id == "adopt" { if let s = store.game.adoptStop() { store.run { .no(s) } } else { store.game.adoptOffers(); store.adoptOpen = true } } else { store.run { store.game.runActivity(A.id) } } }
                }
            }
            if !game.isEmpty {
                SectionTitle("Place a bet on \(g.T("GAMES")[game]["name"].string)")
                ForEach([10, 100, 1000, 10000], id: \.self) { b in
                    Row(icon: "coin", title: Fmt.money(b)) { store.run { store.game.runActivity("gamble", "\(game)|\(b)") } }
                }
                Row(icon: "dice", title: "All in", warn: true) { store.run { store.game.runActivity("gamble", "\(game)|all") } }
            }
        }
    }
}

// MARK: - Licenses, lifestyle, crime

struct LicensesScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let c = store.c, g = store.game
        Page(title: "Licenses") {
            licRow("Driver's License", c.age < g.driveAge ? "You must be \(g.driveAge) in \(c.country)" : "Driving test · \(Fmt.money(Pr.px(50)))", c.license, "car", "license", "driver")
            licRow("Boating License", "Boating test · \(Fmt.money(Pr.px(100)))", c.lic["boat"] == true, "vehicle", "boating", "boat")
            if g.hasDeg("jd") { licRow("Law License", "Pass the bar exam · \(Fmt.money(Pr.px(1000)))", c.lic["law"] == true, "scale", "bar", "law") }
            licRow("Pilot's License", "Flight test · \(Fmt.money(Pr.px(12000)))", c.lic["pilot"] == true, "plane", "pilot", "pilot")
            if c.lic["medical"] == true { Row(icon: "cross", art: Art.license["medical"], title: "Medical License", sub: "Earned", tag: "Held") }
        }
    }
    func licRow(_ t: String, _ s: String, _ held: Bool, _ icon: String, _ act: String, _ lic: String) -> some View {
        Row(icon: icon, art: Art.license[lic], title: t, sub: held ? "You have this" : s, tag: held ? "Held" : nil) { if !held { store.run { store.game.runActivity(act) } } }
    }
}

struct LifestyleScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, h = store.c.habits
        Page(title: "Lifestyle") {
            block("Diet", "diet", "DIETS", h.diet)
            block("Exercise", "exercise", "EXERCISE", h.exercise)
            block("Sleep", "sleep", "SLEEP", h.sleep)
            block("Drinking", "drink", "DRINK", h.drink)
            SectionTitle("Smoking")
            Row(icon: "bolt", title: h.smoke ? "Quit smoking" : "Start smoking", sub: h.smoke ? "Hard to do when you're hooked" : "Not a great idea", warn: !h.smoke) { store.run { store.game.lifestyle("smoke", h.smoke ? "no" : "yes") } }
            let _ = g
        }
    }
    @ViewBuilder func block(_ title: String, _ key: String, _ table: String, _ cur: String) -> some View {
        SectionTitle(title)
        ForEach(store.game.T(table).pairs, id: \.0) { (k, v) in
            Row(icon: cur == k ? "star" : "spark", title: v["name"].string, tag: cur == k ? "Current" : nil) { store.run { store.game.lifestyle(key, k) } }
        }
    }
}

struct CrimeScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, age = store.c.age
        Page(title: "Crime") {
            if let h = g.c.heat, h > 0 { StatBarRow(label: "Police heat", value: h) }
            ForEach(Array(g.T("CRIMES").array.sorted { $0["name"].string < $1["name"].string }.enumerated()), id: \.offset) { (_, K) in
                let young = age < K["minAge"].int, nojob = K["needJob"].bool && store.c.job == nil
                let take = K["take"].ints, yrs = K["years"].ints
                let sub = young ? "Age \(K["minAge"].int)+" : nojob ? "You need a job" : K["needJob"].bool ? "Steal from your employer" : K["id"].string == "murder" ? "Pick who · up to life" : g.hasCrimeForm(K["id"].string) ? "Pick a target" + (yrs[1] > 0 ? " · up to \(yrs[1]) yr\(yrs[1] == 1 ? "" : "s")" : " · fines") : take[1] > 0 ? "Take \(Fmt.money(take[0]))–\(Fmt.money(take[1]))" + (yrs[1] > 0 ? " · up to \(yrs[1]) yr\(yrs[1] == 1 ? "" : "s")" : " · fines") : yrs[1] > 0 ? "Up to \(yrs[1]) yr\(yrs[1] == 1 ? "" : "s")" : "Harmless fun, mostly"
                Row(icon: "mask", art: Art.crime[K["id"].string], title: K["name"].string, sub: sub, tag: energyTag(yrs[1] >= 4 ? 20 : 10), warn: true, off: young || nojob) { store.openCrime(K["id"].string) }
            }
            if store.c.fugitive { Row(icon: "exit", title: "Turn yourself in") { store.run { store.game.surrender() } } }
        }
    }
}

// MARK: - Relocate

struct RelocateScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, c = store.c
        Page(title: "Relocate") {
            if c.age < 18 { Note("You can't move on your own yet.") }
            else {
                Note("You live in \(c.city), \(c.country). Moving within the country costs about \(Fmt.money(Pr.px(3000))). Friends back home will drift.")
                SectionTitle("Cities in \(c.country)")
                ForEach(g.T("COUNTRIES")[c.country].strings.filter { $0 != c.city }, id: \.self) { city in
                    Row(icon: "home", title: city, sub: "About \(Fmt.money(Pr.px(3000)))") { store.run { store.game.moveCity(city) } }
                }
                SectionTitle("Emigrate")
                Row(icon: "globe", title: "Emigrate", sub: "Move to another country", nav: true) { store.emigrateOpen = true }
            }
        }
    }
}

struct FameScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game
        Page(title:"Fame") {
            if g.fameAvailable {
                Note(g.fameWord)
                StatBarRow(label:"Fame",value:g.fame,color:Theme.yellow)
                ForEach(Game.fameActs.indices,id:\.self) { i in
                    let a = Game.fameActs[i], used = g.yrCount("fame:" + a.0) > 0
                    Row(icon:a.3,art:["book":"memoir_book","commercial":"commercial_shoot","crash":"crash_out","photo":"photo_shoot","talk":"talk_show"][a.0],title:a.1,sub:used ? "Done this year" : a.2,off:used) { store.run { g.fameAction(a.0) } }
                }
            } else { Note("Celebrity opportunities require fame of 10 or more.") }
        }
    }
}
