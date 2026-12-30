import SwiftUI
import UIKit

/// CI only: opens every screen of the app in the simulator and saves a picture of each one.
/// Not part of the app. `Tests/ScreenTour/run.sh` copies this file into the app target and
/// swaps RootView() for TourView() before building, so nothing here ships.
struct TourView: View {
    @Environment(GameStore.self) private var store
    @State private var n = 0
    var body: some View {
        RootView().id(n)
            .task { await Tour(store: store) { n += 1 }.run() }
    }
}

@MainActor
struct Tour {
    let store: GameStore
    let reset: () -> Void
    typealias Step = (name: String, go: () -> Void)

    static let dir = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("tour")
    private func note(_ s: String, _ file: String = "log.txt") {
        let u = Tour.dir.appendingPathComponent(file)
        let old = (try? String(contentsOf: u, encoding: .utf8)) ?? ""
        try? (old + s + "\n").write(to: u, atomically: true, encoding: .utf8)
    }

    private func pause(_ s: Double) async { try? await Task.sleep(nanoseconds: UInt64(s * 1e9)) }
    private var window: UIWindow? { UIApplication.shared.connectedScenes.compactMap { ($0 as? UIWindowScene)?.windows.first }.first }
    private func shoot(_ name: String) {
        guard let w = window else { note("NO WINDOW \(name)"); return }
        let f = UIGraphicsImageRendererFormat(); f.scale = 2
        let img = UIGraphicsImageRenderer(bounds: w.bounds, format: f).image { _ in w.drawHierarchy(in: w.bounds, afterScreenUpdates: true) }
        try? img.jpegData(compressionQuality: 0.8)?.write(to: Tour.dir.appendingPathComponent(name + ".jpg"))
    }
    private func scrolls(_ v: UIView) -> [UIScrollView] { (v as? UIScrollView).map { [$0] } ?? v.subviews.flatMap(scrolls) }

    /// Clears every popup and gives a healthy adult with money.
    private func clean() {
        let g = store.game
        g.s.pending = nil; g.s.pq = nil; g.s.fight = nil; g.s.rent = nil; g.casino = nil; g.race = nil; g.notices = []; g.verdict = nil
        store.backYears = nil; store.modalQueue = []; store.modal = nil; store.buy = nil; store.exam = nil; store.loanDraft = nil; store.tripKind = nil
        store.relocateOpen = false; store.emigrateOpen = false; store.proposeFor = nil; store.upgradeFor = nil; store.toast = nil
        store.devOpen = false; store.menuOverGrave = false; store.financesOpen = false; store.adoptOpen = false; store.listing = nil; store.crimeForm = nil; store.navRequest = nil
    }
    private func life(_ age: Int, money: Int = 90_000_000) {
        clean(); store.form.country = "United States"; store.form.city = "New York"; store.startLife()
        let g = store.game
        while g.c.alive && g.c.age < age { g.s.pending = nil; g.c.st.health = 90; store.ageUp() }
        g.c.alive = true; g.c.cause = nil; g.c.prison = nil; g.c.fugitive = false; g.c.retired = false; g.c.money = money; g.c.st.health = 90; g.c.yr = YearFlags()
        clean(); store.changed()
    }

    private func steps() -> [Step] {
        var L: [Step] = []
        func add(_ n: String, _ f: @escaping () -> Void) { L.append((n, f)) }
        func open(_ n: String, _ r: Route) { L.append((n, { store.navRequest = r; store.changed() })) }
        let g = store.game
        add("setup") { store.startOver() }
        add("setup_picked") { store.startOver(); store.form.country = "Norway"; store.form.adultPreview = true; store.form.stats = ["smarts": 80, "karma": 20]; store.form.look = ["tone": 6]; store.form.first = "Ingrid"; store.form.last = "Hansen"; store.form.gender = "female" }
        add("setup_stats") { store.setupPage = "stats" }
        add("setup_look") { store.setupPage = "look" }
        add("child_main") { life(8, money: 40) }
        for (n, r) in [("work", Route.work), ("activities", .activities), ("people", .people), ("schoolinfo", .schoolinfo), ("classmates", .classmates), ("faculty", .faculty)] { open("child_" + n, r) }
        add("norway_people") { store.startOver(); store.form.country = "Norway"; store.form.city = "Oslo"; store.startLife(); store.navRequest = .people; store.changed() }
        add("nigeria_people") { store.startOver(); store.form.country = "Nigeria"; store.form.city = "Lagos"; store.startLife(); store.navRequest = .people; store.changed() }
        add("japan_people") { store.startOver(); store.form.country = "Japan"; store.form.city = "Tokyo"; store.startLife(); store.navRequest = .people; store.changed() }
        add("teen_main") { life(15, money: 400) }
        for (n, r) in [("work", Route.work), ("clubs", .schoolClubs), ("cliques", .schoolCliques), ("parttime", .partTime), ("gigs", .gigs)] { open("teen_" + n, r) }
        add("adult_main") {
            life(30); g.c.ed.diploma = true; g.c.license = true; g.c.fameDev = 70; g.c.lic["boat"] = true; g.c.lic["pilot"] = true
            for d in g.listings(partTime: false) where g.c.job == nil { _ = g.applyJob(d.id); g.s.pending = nil }
            g.c.yr = YearFlags(); store.changed()
        }
        let plain: [(String, Route)] = [("work", .work), ("assets", .assets), ("people", .people), ("activities", .activities), ("me", .me), ("fame", .fame), ("love", .love),
            ("special", .special), ("military", .military), ("programs", .programs), ("gigs", .gigs), ("fight", .fight), ("social", .social), ("fast", .fast), ("licenses", .licenses),
            ("recruiter", .recruiter), ("finances", .finances), ("home", .home), ("properties", .properties), ("items", .items), ("invest", .invest), ("shopping", .shopping),
            ("crime", .crime), ("lifestyle", .lifestyle), ("conditions", .conditions), ("relocate", .relocate), ("skills", .skills), ("job", .job), ("coworkers", .coworkers),
            ("hours", .hours), ("hr", .hr), ("vehicle", .vehicle), ("giftcar", .giftCar), ("loans", .loans), ("dock", .dock), ("hangar", .hangar), ("fleet", .fleetCars),
            ("propmgr", .propMgr), ("employees", .employees), ("proplist_rented", .propList("rented")), ("factors_health", .factors("health"))]
        for p in plain { open(p.0, p.1) }
        for k in g.groups.pairs.map({ $0.0 }) { open("group_" + k, .group(k)) }
        for k in g.T("STORES").pairs.map({ $0.0 }) { open("store_" + k, .store(k)) }
        for k in ["finance", "mechanic", "pilot", "captain", "social"] { open("staff_" + k, .staff(k)) }
        for k in ["instagram", "tiktok"] { open("account_" + k, .socAcct(k)) }
        if let p = g.T("PROGRAMS").pairs.first?.0 { open("program", .program(p)) }
        add("person") { if let p = store.c.people.first { store.navRequest = .person(p.id); store.changed() } }
        // Main menu: by now the lives started earlier in the tour are saved
        for (n, r) in [("menu", Route.menu), ("lives", .lives), ("past_none", .pastLives), ("settings", .settings)] { open("menu_" + n, r) }
        add("menu_life_prompt") { if let l = store.library.lives.first { store.openLife(l.id) } }
        add("menu_big_text") { store.settings.bigText = true; store.changed() }
        add("menu_settings_off") { store.settings.bigText = false }
        // Popups
        add("pop_finances") { store.financesOpen = true; store.changed() }
        add("pop_relocate") { store.relocateOpen = true; store.changed() }
        add("pop_emigrate") { store.emigrateOpen = true; store.changed() }
        for t in ["vacation", "cruise", "fantasy"] { add("pop_trip_" + t) { store.tripKind = t; store.changed() } }
        add("pop_adopt") { g.adoptOffers(); store.adoptOpen = true; store.changed() }
        add("pop_casino") { store.casinoOpen("blackjack") }
        add("pop_race") { store.run { g.raceOpen() } }
        add("pop_license") { g.c.license = false; store.run { g.runActivity("license") } }
        add("pop_loan") { store.run { g.loanAsk() } }
        for K in ["burglary", "murder", "cartheft"] { add("pop_crime_" + K) { store.openCrime(K) } }
        add("pop_fight") { g.startFight("bar"); store.changed() }
        for a in g.activities where a.rows == nil && a.link == nil { add("act_" + a.id) { g.c.yr = YearFlags(); store.run { g.runActivity(a.id) } } }
        for i in 0..<10 { add("event_\(i)") { let e = g.events.filter { !($0.choices ?? []).isEmpty && $0.minAge <= 30 && $0.maxAge >= 30 }; if let x = e[safe: (i * 37) % max(1, e.count)] { g.present(x) }; store.changed() } }
        for i in 0..<6 { add("ageup_\(i)") { g.c.st.health = 90; store.ageUp() } }
        add("choose") { if let x = g.events.first(where: { !($0.choices ?? []).isEmpty && $0.minAge <= 30 && $0.maxAge >= 30 }) { g.present(x); store.choose(0) } }
        add("pop_babyname") { life(30); g.c.preg = Pregnancy(text: "The baby you were expecting arrived.", twins: false); g.yBirth(); store.changed() }
        add("pop_babyname_stop") { g.c.preg = Pregnancy(text: "The IVF cycle worked.", twins: true); while g.s.pending == nil || g.s.pending!.ids.count < 2 { g.s.pending = nil; g.c.people.removeAll { $0.rel == "child" }; g.c.preg = Pregnancy(text: "The IVF cycle worked.", twins: true); g.yBirth() }; store.changed() }
        // Actor
        for p in ["actor", "audition", "tv", "film", "voice", "actorteam", "universe", "endorsements", "actorcontacts", "actorlegacy", "honors", "genres", "credits", "otherwork"] {
            add("actor_" + p) { g.c.job = nil; if g.c.actor == nil { _ = g.devActorSkill(); _ = g.devSaga() }; store.navRequest = .casting(p); store.changed() }
        }
        // Company
        open("biz_industries", .biz("industries")); open("biz_sale", .biz("sale"))
        add("biz_company") { g.c.money = 90_000_000; g.c.job = nil; _ = g.bizAction("found|coffee"); _ = g.bizAction("foundDo|coffee"); clean(); store.navRequest = .biz("company"); store.changed() }
        open("biz_staff", .biz("staff"))
        for i in 0..<3 { add("biz_year_\(i)") { g.c.st.health = 90; store.ageUp() } }
        // Investments: every page, one prompt of each kind, the newspaper, the advisor and a sale
        add("inv_empty") { life(34, money: 2_500_000); g.c.job = nil; g.c.biz = nil; g.c.inv = nil; g.s.mkt = nil; clean(); g.c.money = 2_500_000; store.navRequest = .invest; store.changed() }
        for k in ["stock", "coin", "penny", "fund"] {
            open("inv_list_" + k, .page("invlist|" + k))
            add("inv_buy_" + k) { if let a = g.mkt().L.first(where: { $0.k == k }) { store.run { g.pageAct("inv:view|\(a.i)") } } }
        }
        open("inv_bonds", .page("invbonds")); add("inv_buy_bond") { store.run { g.pageAct("inv:bond|b2") } }
        for (n, x) in [("news", "news"), ("opinion", "opinion"), ("answer", "ask|"), ("advisor", "adv")] { add("inv_" + n) { store.run { g.pageAct("inv:" + x, [0]) } } }
        add("inv_advisor_hired") { _ = g.devInv("honest"); store.run { g.pageAct("inv:adv") } }
        add("inv_put") { store.run { g.pageAct("inv:advPut") } }
        add("inv_mine") { _ = g.devInv("some"); _ = g.devInv("next"); g.notices = []; clean(); store.navRequest = .page("invmine"); store.changed() }
        add("inv_sell") { if let a = g.invHoldings.first { store.run { g.pageAct("inv:sell|\(a.0.i)") } } }
        add("inv_sold") { if let a = g.invHoldings.first { store.run { g.pageAct("inv:sellDo|\(a.0.i)", [10]) } } }
        add("inv_mine_bond") { if let b = g.c.inv?.bonds.first { store.run { g.pageAct("inv:mine|" + b.i) } } }
        add("inv_yen") { g.c.country = "Japan"; g.mkt(); store.navRequest = .page("invlist|penny"); store.changed() }
        add("inv_yen_done") { g.c.country = "United States"; g.mkt(); store.changed() }
        // Businesses with their own way to play: the company page, each page of theirs and a few prompts
        for (id, cheat, pages, asks) in [("cinema", "", 3, 5), ("cars", "", 2, 5), ("coffee", "", 2, 5), ("recordlabel", "star", 3, 5), ("streaming", "s50", 7, 8), ("drones", "", 2, 3), ("consoles", "", 2, 4), ("phones", "", 2, 4), ("toys", "", 2, 4), ("grocery", "", 2, 4), ("pets", "", 2, 4), ("oil", "", 2, 4), ("ranch", "", 2, 4), ("fishing", "", 2, 4)] + ["brewery", "softdrinks", "nightclub", "casino", "flowers", "clothing", "salon", "construction", "hotel", "airline", "apps", "software", "cyber", "ai", "games", "pharma", "mining", "solar", "farm", "themepark", "rockets"].map({ ($0, "", 2, 4) }) {
            func rows() -> [PageRow] { (g.bizPlayBlocks ?? []).compactMap { if case .row(let r) = $0 { return r }; return nil } }
            add("bizplay_" + id) { g.c.age = 35; _ = g.devBizOpen(id); if !cheat.isEmpty { _ = g.devBizPlay(cheat) }; clean(); store.navRequest = .biz("company"); store.changed() }
            for k in 0..<pages { add("bizplay_\(id)_page_\(k)") { if let r = rows().filter({ !$0.to.isEmpty })[safe: k] { store.navRequest = .page(r.to); store.changed() } } }
            for k in 0..<asks { add("bizplay_\(id)_ask_\(k)") { if let r = rows().filter({ $0.act.hasPrefix("biz:pl_") && !$0.off })[safe: k] { store.run { g.pageAct(r.act) } } } }
        }
        add("biz_event") { _ = g.devBizEvent("next"); store.changed() }
        add("biz_facilities") { _ = g.devBizOpen("grocery"); clean(); store.run { g.bizAction("facilities") } }
        add("biz_hire") { store.run { g.bizAction("hire") } }
        for id in ["coffee", "cinema"] { add("biz_run_" + id) { _ = g.devBizOpen(id); clean(); store.navRequest = .page("bizrun"); store.changed() } }
        add("biz_payroll") { _ = g.devBizOpen("health"); clean(); store.navRequest = .biz("company"); store.changed(); store.run { g.bizAction("payroll") } }
        for (k, op) in [("web", "site"), ("web", "web"), ("web", "webOnly"), ("full", "close"), ("full", "site")] { add("biz_\(op)_\(k)") { _ = g.devBizSite(k); clean(); store.run { g.bizAction(op) } } }
        // Rivals and takeovers
        add("rivals_company") { _ = g.devBizOpen("bakery"); _ = g.devBizCo("cash"); clean(); store.navRequest = .biz("company"); store.changed() }
        open("rivals_list", .page("bizco")); open("rivals_one", .page("bizco|co1"))
        for (n, op) in [("buy", "co_buy|co1"), ("offer", "co_friend|co1"), ("hostile", "co_hostile|co1"), ("regulator", "co_bid|co3")] { add("rivals_" + n) { store.navRequest = .page("bizco"); store.run { g.bizAction(op, 0, op == "co_bid|co3" ? [50] : []) } } }
        add("rivals_bid") { store.run { g.bizAction("co_bid|co2", 0, [20]) } }
        add("rivals_own") { _ = g.devBizCo("own"); store.navRequest = .page("bizco"); store.changed() }
        open("rivals_mine", .page("bizco|co0"))
        // Developer console and hold'em
        for (n, sec, q) in [("closed", "", ""), ("biz", "biz", ""), ("stats", "stats", ""), ("search", "", "open")] { add("dev_" + n) { store.devOpen = true; store.devSection = sec; store.devQuery = q; store.changed() } }
        add("holdem") { store.devOpen = false; life(34); store.casinoOpen("holdem"); store.casinoDo { g.casinoBet(100) } }
        // Movie director
        add("dir_home") { life(32); g.c.dir = nil; g.c.biz = nil; g.c.job = nil; _ = g.devMaxDir(); store.navRequest = .director("home"); store.changed() }
        open("dir_scripts", .director("scripts")); open("dir_films", .director("films"))
        add("dir_pitch") { store.run { g.dirAction("view|" + g.dirOffers()[0].id) } }
        add("dir_project") { if let r = g.dirOffers().first(where: { !$0.tv }) { g.dirStart(r) }; store.navRequest = .director("home"); store.changed() }
        open("dir_cast", .director("cast")); open("dir_part", .director("part|0"))
        add("dir_offer") { store.run { g.dirAction("pick|0|4") } }
        add("dir_member") { if let n = g.c.dir?.proj?.cast.count { for i in 0..<n { let x = g.dirMakePool(i)[4]; g.dirSign(i, x, x.ask) } }; store.navRequest = .director("part|0"); store.changed() }
        add("dir_budget") { store.run { g.dirAction("budget") } }
        add("dir_film") { _ = g.dirAction("budgetDo", [18, 18, 18, 18, 18]); store.run { g.dirAction("film") } }
        add("dir_event") { _ = g.dirAction("filmDo|0"); if g.s.pending == nil { g.dirSetEvent() }; store.changed() }
        add("dir_release") { clean(); g.dirRelease(); store.changed() }
        add("award_season") { clean(); g.c.dir?.worst = "The Ferry Job"; nominate(); g.awardSeason(); store.changed() }
        add("award_result") { g.s.pending = nil; nominate(); g.awardSeason(); if g.s.pending != nil { store.choose(3) } }
        open("dir_awards", .director("awards")); open("dir_pals", .director("pals")); open("dir_studios", .director("studios")); open("dir_studio", .director("studio|0"))
        add("dir_new") { g.c.yr = YearFlags(); store.navRequest = .director("drawer"); store.run { g.dirAction("new") } }
        add("dir_new2") { clean(); store.run { g.dirAction("new2", [0, 9, 1, 1]) } }
        add("dir_script") { clean(); g.dirWrite([0, 9, 1, 1, 0, 1, 2, 0]); store.navRequest = .director("script|\(g.c.dir?.sid ?? 0)"); store.changed() }
        open("dir_drawer", .director("drawer"))
        add("dir_shop") { store.run { g.dirAction("shop|\(g.c.dir?.sid ?? 0)") } }
        add("dir_offer_studio") { clean(); store.run { g.dirAction("view|" + g.dirBig()[2].id) } }
        add("dir_fund") { clean(); store.run { g.dirAction("fund|\(g.c.dir?.sid ?? 0)") } }
        add("dir_sell") { clean(); g.c.money = 60_000_000; _ = g.dirAction("fundDo|\(g.c.dir?.sid ?? 0)|0|10000000"); if let n = g.c.dir?.proj?.cast.count { for i in 0..<n { let x = g.dirMakePool(i)[4]; g.dirSign(i, x, x.ask) } }; _ = g.dirAction("budgetDo", [18, 18, 18, 18, 18]); _ = g.dirAction("filmDo|0"); clean(); g.c.dir?.proj?.due = g.c.age; g.dirYear(); store.changed() }
        open("writing", .group("writing")); add("writing_ask") { clean(); store.run { g.writeAct("read") } }
        // Cards and choices that used to happen without a prompt
        add("news_card") { clean(); g.news = nil; g.tell("money", "Your landlord sold the building.", h: "New owner", b: "Your landlord sold the building."); g.newsCards(); if !g.notices.isEmpty { store.modal = g.notices.removeFirst() }; store.changed() }
        // Achievements
        add("ach_card") { clean(); store.run { g.devAch("next") }; store.modal = nil; store.changed() }
        add("ach_page") { _ = g.devAch("three"); store.navRequest = .page("achievements"); store.changed() }
        open("ach_group", .page("achgroup|money")); open("ach_group_secret", .page("achgroup|family"))
        // Judge
        add("judge_before") { life(40); g.c.job = nil; g.c.jud = nil; store.navRequest = .page("judge"); store.changed() }
        add("judge_bench") { _ = g.devJudge("papers"); _ = g.devJudge("seat|1"); g.s.pending = nil; store.navRequest = .page("judge"); store.changed() }
        for n in ["judcases", "judhears", "judstaff", "judseat", "judlog", "judprep", "judlaw"] { open("judge_" + n, .page(n)) }
        add("judge_case") { if let x = g.judToday.first(where: { $0.kind == "c" }) { store.navRequest = .page("judcase|" + x.id); store.changed() } }
        add("judge_test") { _ = g.devJudge("test|0"); store.changed() }
        // Military and the minefield
        add("mil_list") { life(24); g.c.job = nil; g.c.mil = nil; store.navRequest = .military; store.changed() }
        add("mil_promotion") { _ = g.devMil("join|navy"); _ = g.devMil("promote"); if !g.notices.isEmpty { store.modal = g.notices.removeFirst() }; store.changed() }
        add("mil_orders") { g.milOrders(2); store.changed() }
        // Every step starts from a clean screen, so each one ships out again.
        func field() { g.milOrders(2); store.choose(0); store.mine("dig", 27) }
        add("mil_field") { g.milOrders(2); store.choose(0); store.changed() }
        add("mil_dug") { field() }
        add("mil_flag") { field(); if let m = g.s.pending?.field?.mines { store.mine("flag", m[0]); if let i = (0..<64).first(where: { !m.contains($0) && g.s.pending?.field?.open[$0] == 0 }) { store.mine("flag", i) }; if let k = m.dropFirst().first { g.mineMode("detect"); store.mine("detect", k); g.mineMode("detect") } }; store.changed() }
        add("mil_wounded") { field(); if let p = g.s.pending, let i = p.field?.mines?[1] { store.modal = g.milHit(p, i, "hurt"); store.changed() } }
        add("mil_medal") { field(); let m = g.s.pending?.field?.mines ?? []; for i in 0..<64 where !m.contains(i) && g.s.pending?.field != nil { store.mine("dig", i) }; store.changed() }
        add("mil_record") { store.navRequest = .military; store.changed() }
        add("mil_field_again") { g.s.pending = nil; g.s.pq = nil; g.milOrders(5); store.choose(0); store.mine("dig", 0); store.changed() }
        add("mil_dev") { g.s.pending = nil; store.devOpen = true; store.devSection = "mil"; store.devQuery = ""; store.changed() }
        // Prison and death
        add("prison_main") { life(32); g.c.prison = Prison(total: 9, left: 7, crime: "burglary"); store.changed() }
        for (n, r) in [("activities", Route.activities), ("prison", .prison), ("mind", .pmind), ("jobs", .pjobs), ("gangs", .pgangs), ("letter", .pletter), ("yard", .pyard)] { open("prison_" + n, r) }
        add("pop_clock") { life(46); store.openBack() }
        add("pop_clock_went_back") { store.openBack(); store.backYears = 10; store.goBack() }
        add("pop_clock_young") { life(4); store.openBack() }
        add("death_stone") { life(70); g.c.alive = false; g.c.cause = "old age"; store.changed() }
        add("death_clock") { store.openBack() }
        add("death_menu") { store.openMenuFromGrave() }
        add("death_past") { store.menuOverGrave = true; store.navRequest = .pastLives; store.changed() }
        add("death_past_life") { store.menuOverGrave = true; store.navRequest = .pastLife("now"); store.changed() }
        add("death_play_saved") { if let l = store.library.lives.first { store.lifeAct(l.id, "play") } }
        return L
    }

    func run() async {
        guard ProcessInfo.processInfo.environment["TOUR"] != nil else { return }
        try? FileManager.default.createDirectory(at: Tour.dir, withIntermediateDirectories: true)
        await pause(1)
        let L = steps(), start = Int(ProcessInfo.processInfo.environment["TOUR_START"] ?? "0") ?? 0
        if start > 0 { life(30); g30() }
        for (i, s) in L.enumerated() where i >= start {
            note("\(i) \(s.name)")   // the last line names the step that crashed
            clean(); reset(); await pause(0.15)
            s.go(); await pause(s.name.hasPrefix("holdem") ? 3 : 0.9)
            let id = String(format: "%03d_", i) + s.name
            shoot(id)
            if let w = window, let sv = scrolls(w).filter({ $0.contentSize.height > $0.bounds.height + 60 }).max(by: { $0.bounds.height < $1.bounds.height }) {
                sv.setContentOffset(CGPoint(x: 0, y: sv.contentSize.height - sv.bounds.height + sv.adjustedContentInset.bottom), animated: false)
                await pause(0.3); shoot(id + "_end")
            }
        }
        note("DONE \(L.count)")
    }
    /// Three nominations at two ceremonies, so the season prompt has something to show.
    private func nominate() {
        store.game.c.dir?.noms = [("Golden Lantern Awards", "Best Director", "mine"), ("Golden Lantern Awards", "Best Picture", "show"), ("Harbor Lights Festival", "Best Director", "mine")].map { x in
            var n = ActorCareer.Nom(cat: x.1, kind: x.2, who: "", odds: 60, title: "The Ferry Job", tv: false, id: "", season: 0, cast: ""); n.nm = x.0; n.minor = x.0 == "Golden Lantern Awards" ? nil : true; n.side = "dir"; return n }
    }
    private func g30() { store.game.c.ed.diploma = true; store.game.c.fameDev = 70 }
}
