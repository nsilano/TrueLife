import XCTest
@testable import LifeSimCore

final class CoreTests: XCTestCase {
    func contentFolder() -> URL {
        URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()
            .appendingPathComponent("TrueLife/Resources/Content")
    }
    func makeGame() throws -> Game {
        let g = Game(catalog: try Catalog.load(folder: contentFolder()))
        // Most company tests are about what every company shares, so they use a plain one. Tests of the ways to play set this back to [].
        g.plainBiz = Set(Game.bizPlays.keys).subtracting(["cinema", "cars", "foodtruck", "bakery", "icecream", "health", "pizzeria", "coffee", "steakhouse", "fastfood", "recordlabel", "publishing", "streaming"])
        return g
    }

    func testContentLoads() throws {
        let cat = try Catalog.load(folder: contentFolder())
        XCTAssertGreaterThan(cat.events.count, 100)
        XCTAssertGreaterThan(cat.jobs.count, 100)
        XCTAssertEqual(cat.world["COUNTRIES"].keys.count, 26)
        XCTAssertTrue(cat.events.allSatisfy { $0.title != nil && $0.cat != nil })
    }

    func testNewLifeHonorsCountryCityWealth() throws {
        let g = try makeGame()
        g.newLife("Robin", "Vance", "female", country: "Japan", city: "Kyoto", wealth: "rich")
        XCTAssertEqual(g.c.country, "Japan"); XCTAssertEqual(g.c.city, "Kyoto"); XCTAssertEqual(g.c.wealth, "rich")
        XCTAssertTrue(g.s.log[0].e[0].text.contains("Kyoto, Japan"))
    }

    func testLibraryKeepsLives() throws {
        let g = try makeGame(); var lib = GameLibrary()
        g.newLife("Ana", "Reed", "female"); g.c.age = 31; g.c.money = 500
        XCTAssertNil(lib.keep(g)); XCTAssertEqual(lib.lives.first?.info.name, "Ana Reed"); XCTAssertEqual(lib.lives.first?.info.money, 500)
        g.newLife("Ben", "Cole", "male"); g.c.age = 70; g.c.alive = false; g.c.cause = "old age"
        XCTAssertNil(lib.keep(g)); XCTAssertEqual(lib.lives.count, 1); XCTAssertEqual(lib.past.first?.info.first, "Ben"); XCTAssertEqual(lib.past.first?.cause, "old age")
        let back = try JSONDecoder().decode(GameLibrary.self, from: JSONEncoder().encode(lib))
        XCTAssertEqual(back.lives.first?.s, lib.lives.first?.s); XCTAssertEqual(back.past, lib.past)
        g.c.alive = true
        while lib.lives.count < GameLibrary.maxLives { XCTAssertNil(lib.keep(g)) }
        XCTAssertNotNil(lib.keep(g)); XCTAssertEqual(lib.lives.count, GameLibrary.maxLives)
        XCTAssertNil(lib.keep(g, swapping: true))
        for _ in 0..<120 { lib.remember(g.pastInfo) }; XCTAssertEqual(lib.past.count, GameLibrary.maxPast)
    }

    /// The same people get the same faces as in the web game (Tests/Fixtures/faces.json, made by web/tools/face_fixture.js).
    func testFacesMatchTheWeb() throws {
        let g = try makeGame(), url = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent("Fixtures/faces.json")
        let F = try JSONParser.parse(Data(contentsOf: url))
        g.c.people = []
        for x in F["names"].array {
            g.c.country = x[2].string; let p = FaceRef(first: x[0].string, last: x[1].string)
            XCTAssertEqual(g.sexOf(p), x[3].string, p.name); XCTAssertEqual(g.cultureDna(p), x[4].ints, p.name)
            XCTAssertEqual(g.cultureDna(p, adopted: true), x[5].ints, p.name); XCTAssertEqual(g.ownDna(p), x[6].ints, p.name)
        }
        g.c.country = "Canada"
        for (i, x) in F["kids"].array.enumerated() {
            let a = F["names"][i][4].ints, b = F["names"][i + 1][4].ints, p = FaceRef(first: x[0].string, last: "Lee", g: "male")
            XCTAssertEqual(g.childDna(p, a, b), x[1].ints); XCTAssertEqual(g.childDna(p, a, nil), x[2].ints)
            XCTAssertEqual(g.parentDna(p, "Zed Q", a, father: true), x[3].ints); XCTAssertEqual(g.parentDna(p, "Zed Q", a, father: false), x[4].ints)
        }
        for x in F["models"].array {
            let m = g.faceModel(FaceRef(first: "X", g: x[1].string), age: x[2].int, dna: F["names"][x[0].int][4].ints), w = x[3]
            XCTAssertEqual([m.face, m.eyes, m.brows, m.ears, m.nose, m.mouth, m.hair, m.shirt, m.skin, m.tone, m.eye, m.cloth, m.young], ["face", "eyes", "brows", "ears", "nose", "mouth", "hair", "shirt", "skin", "tone", "eye", "cloth", "young"].map { w[$0].int })
            XCTAssertEqual(m.beard, w["beard"].bool); XCTAssertEqual(m.gray, w["gray"].double, accuracy: 1e-9); XCTAssertEqual(m.babyScale, w["babyScale"].double)
        }
        // A whole family from a save without faces.
        var c = Character(); c.first = "Ana"; c.last = "Reed"; c.g = "female"; c.country = "Brazil"
        func P(_ id: String, _ f: String, _ l: String, _ s: String, _ rel: String, _ alive: Bool = true) -> Person { Person(id: id, first: f, last: l, g: s, rel: rel, age: 30, close: 50, alive: alive) }
        c.people = [P("p1", "Mia", "Reed", "female", "mother"), P("p2", "Tom", "Reed", "male", "father", false), P("p3", "Sam", "Reed", "male", "sibling"), P("p4", "Li", "Wong", "male", "spouse"),
                    P("p5", "Bo", "Reed", "male", "child"), P("p6", "Fay", "Reed", "female", "child"), P("p7", "Sam", "Reed", "male", "friend")]
        g.s.c = c; g.s.log = [LogYear(age: 3, e: [LogEntry(text: "You adopted Bo, a 3-year-old boy!")])]
        g.s.tree = [("Old", 80), ("Tom", 70)].map { Grave(first: $0.0, last: "Reed", g: "male", born: "", country: "Brazil", age: $0.1, cause: nil, net: 0, gen: 1) }
        g.settleFaces()
        XCTAssertEqual(g.c.dna, F["fam"]["me"].ints); XCTAssertEqual(g.c.people.map { $0.dna ?? [] }, F["fam"]["people"].array.map { $0.ints }); XCTAssertEqual(g.s.tree?.map { $0.dna ?? [] }, F["fam"]["tree"].array.map { $0.ints })
    }

    func testFacesStayAndPassOn() throws {
        let g = try makeGame()
        for i in 0..<40 {
            g.newLife(nil, nil, nil); XCTAssertTrue(g.c.people.allSatisfy { $0.dna?.count == 15 })
            let sp = g.mkPerson("spouse", g.c.g == "male" ? "female" : "male", 30, nil, 90); g.c.people.append(sp); g.settleFaces()
            let spDna = try XCTUnwrap(g.person(sp.id)?.dna)
            g.c.age = 30; g.c.preg = Pregnancy(text: "The baby arrived.", twins: i % 2 == 0, dna: spDna); g.s.pending = nil; g.s.pq = nil; g.yBirth()
            let kid = try XCTUnwrap(g.ppl("child").first), r = { Game.skinRank($0) }, me = try XCTUnwrap(g.c.dna)
            XCTAssertTrue((min(r(me), r(spDna))...max(r(me), r(spDna))).contains(r(kid.dna!)))
            let q = try XCTUnwrap(g.s.pending); XCTAssertEqual(q.kind, "babyname"); XCTAssertEqual(q.names?.first, kid.first)
            g.choose(0); XCTAssertEqual(g.person(kid.id)?.dna, kid.dna)
            g.c.alive = false; g.c.cause = "old age"; XCTAssertTrue(g.continueAs(kid.id).ok)
            XCTAssertEqual(g.c.dna, kid.dna); XCTAssertEqual(g.s.tree?.last?.dna, me); XCTAssertEqual(g.c.people[0].dna, me); XCTAssertEqual(g.c.people[1].dna, spDna)
        }
    }

    func testNameYourBaby() throws {
        let g = try makeGame(); g.newLife("Ana", "Reed", "female"); g.c.age = 30; g.c.people = []
        for (f, id) in [("Max", "k1"), ("Lia", "k2"), ("Noa", "k3")] { g.c.people.append(Person(id: id, first: f, last: "Reed", g: "male", rel: "child", age: 0, close: 90)) }
        var p = Pending(kind: "babyname", text: "", choices: [PChoice(id: 0, text: "Name them")]); p.ids = ["b0": "k1", "b1": "k2"]
        p.names = ["Kai", "kai "]; XCTAssertEqual(g.babyNameStop(p), "Give each baby a different name.")
        p.names = ["noa", "Lia"]; XCTAssertEqual(g.babyNameStop(p), "You already have a child named Noa.")
        p.names = ["  <b>  mary   ann ", ""]; XCTAssertNil(g.babyNameStop(p))
        g.s.pending = p; g.choose(0)
        XCTAssertEqual(g.person("k1")?.first, "B mary ann"); XCTAssertEqual(g.person("k2")?.first, "Lia"); XCTAssertEqual(g.s.log.last?.e.last?.text, "You named the twins B mary ann and Lia.")
    }

    /// The same checks as web/test/news_cards.js.
    func testNewsCards() throws {
        let g = try makeGame(); g.newLife("Ana", "Reed", "female"); g.c.age = 30
        func cards(_ L: [(String, Int)], prompts: Int = 0) -> [Modal] {
            g.news = []; g.notices = []; g.s.pending = nil; g.s.pq = nil
            for (i, x) in L.enumerated() { g.tell(x.0, "Line \(i) about \(x.0).", h: "Title \(i)", p: x.1) }
            for _ in 0..<prompts { g.queueP(Pending(kind: "x", text: "", choices: [])) }
            g.newsCards(); XCTAssertNil(g.news); XCTAssertEqual([g.s.pending].compactMap { $0 }.count + (g.s.pq?.count ?? 0), prompts); return g.notices
        }
        var L = cards([("health", 50), ("health", 70), ("family", 90)])
        XCTAssertEqual(L.map { $0.title }, ["Title 2", "Title 1"]); XCTAssertEqual(L[1].body, "Line 1 about health.\n\nLine 0 about health.")
        L = cards([("health", 50), ("work", 60), ("family", 90), ("law", 80), ("home", 40)])
        XCTAssertEqual(L.map { $0.title }, ["Title 2", "Title 3", "Also this year"]); for i in [0, 1, 4] { XCTAssertTrue(L[2].body.contains("Line \(i)")) }
        L = cards([("health", 50), ("work", 60), ("family", 90), ("law", 80)], prompts: 2); XCTAssertEqual(L.map { $0.title }, ["Title 2", "Also this year"])
        XCTAssertTrue(cards([]).isEmpty)
        // A film's results join its press tour prompt; two films share one card.
        var tour = Pending(kind: "pressTour", text: "", choices: []); tour.ctx = ["t": "Low Tide"]
        g.news = []; g.notices = []; g.s.pending = tour; g.tell("act", "Low Tide opened.", h: "In cinemas", film: "Low Tide", brief: [["Worldwide box office", "$5"]]); g.newsCards()
        XCTAssertTrue(g.notices.isEmpty); XCTAssertEqual(g.s.pending?.rows, [["Worldwide box office", "$5"]])
        g.news = []; g.s.pending = nil; for t in ["A", "B"] { g.tell("act", t, h: t, rows: [["Role", t]], meters: [ModalMeter(label: "Popularity", value: 5)], film: t, sum: "Hit " + t) }; g.newsCards()
        XCTAssertEqual(g.notices.map { $0.rows }, [[["A", "Hit A"], ["B", "Hit B"]]]); XCTAssertEqual(g.notices[0].meters, [])
        // Outside a birthday the line is only written.
        g.notices = []; g.tell("home", "Quiet.", h: "No card"); XCTAssertTrue(g.notices.isEmpty); XCTAssertEqual(g.s.log.last?.e.last?.text, "Quiet.")
        g.s.mq = cards([("health", 50)]); XCTAssertEqual(try JSONDecoder().decode(GameState.self, from: JSONEncoder().encode(g.s)).mq, g.s.mq)
    }

    func testTuitionMovingOutAndARoofAreChoices() throws {
        let g = try makeGame()
        func fresh(_ age: Int) { g.newLife("Ana", "Reed", "female", country: "United States", wealth: "poor"); g.c.age = age; g.c.ed.stage = "finished"; g.s.pending = nil; g.s.pq = nil }
        fresh(19); g.c.ed.stage = "college"; g.c.ed.program = "university"; g.c.ed.school = "Harbor State"; g.c.money = 0; g.yMoney()
        var p = try XCTUnwrap(g.s.pending); XCTAssertEqual(p.kind, "tuition"); XCTAssertFalse(g.stalePrompt(p)); XCTAssertGreaterThan(g.c.loan, 0)
        let was = g.s
        g.choose(1); XCTAssertFalse(g.inCollege); XCTAssertEqual(g.c.loan, 0); XCTAssertTrue(g.c.ed.dropped); XCTAssertTrue(g.stalePrompt(p))
        g.s = was; g.choose(0); XCTAssertEqual(g.c.ed.loanOk, "university"); XCTAssertTrue(g.inCollege)
        g.c.money = 0; g.yMoney(); XCTAssertNil(g.s.pending); XCTAssertGreaterThan(g.c.loan, was.c.loan)
        for (i, home) in [(0, "studio"), (1, "apartment"), (2, "homeless")] {
            fresh(22); for k in g.c.people.indices { g.c.people[k].close = 5 }; g.c.home = Home.simple("parents"); g.c.money = 60000; g.yHome()
            p = try XCTUnwrap(g.s.pending); XCTAssertEqual(p.title, "Time to Move Out"); XCTAssertEqual(g.c.home.type, "studio")
            g.choose(i); XCTAssertEqual(g.c.home.type, home)
        }
        g.yHome(); XCTAssertNil(g.s.pending, "asked again too soon"); g.c.age += 3; g.yHome(); XCTAssertEqual(g.s.pending?.title, "A Roof Again")
        g.choose(0); XCTAssertEqual(g.c.home.type, "studio"); XCTAssertEqual(g.s.log.last?.e.last?.text, "You rented a studio apartment. You have a roof again.")
        // Evicted at a birthday: a line in the story and a card.
        fresh(40); g.c.people = []; g.c.home = Home.simple("apartment"); g.c.money = -20000; g.news = []; g.yHome(); g.newsCards(); XCTAssertEqual(g.notices.first?.title, "Evicted")
    }

    func testNewLifeStatsAndLook() throws {
        let g = try makeGame()
        g.newLife("Ana", "Reed", "female", stats: ["health": 0, "smarts": 91, "charm": 12, "fit": 80, "karma": 7, "mood": 33], look: ["face": 10, "skin": 3, "eye": 4, "tone": 6, "eyes": 11, "brows": 5, "hair": 6])
        XCTAssertEqual([g.c.st.health, g.c.st.smarts, g.c.iq, g.c.st.charm, g.c.looks, g.c.fit, g.c.karma, g.c.st.mood], [10, 91, 91, 12, 12, 80, 7, 33])
        let d = try XCTUnwrap(g.c.dna); XCTAssertEqual([d[0], d[9], d[11], d[10], d[1], d[2]], [10, 3, 4, 6, 11, 5])
        XCTAssertEqual(g.faceModel(FaceRef(g.c), age: 25, dna: d, look: g.c.look).hair, 6)
        g.newLife(nil, nil, nil); XCTAssertNil(g.c.look); XCTAssertEqual(g.c.fit, 55); XCTAssertGreaterThanOrEqual(g.c.st.health, 75)
    }

    func testTurnBackTheClock() throws {
        let g = try makeGame()
        var past = PastYears(), kept: [Int: GameState] = [:]
        func live(to age: Int) {
            while g.c.age < age {
                g.s.pending = nil; g.s.pq = nil; g.c.alive = true; g.c.prison = nil; g.c.st.health = 95; g.c.money = 1000 + g.c.age
                kept[g.c.age] = g.s; past.add(g.s); g.ageUp()
            }
        }
        live(to: 4)
        XCTAssertEqual(past.choices(at: 4).map { $0.ago }, [1, 3])
        live(to: 46)
        XCTAssertEqual(past.years.count, PastYears.keep)
        XCTAssertEqual(past.choices(at: 46).map { $0.age }, [45, 43, 41, 36, 31, 26])
        past = PastYears.read(try JSONEncoder().encode(past)) // through the file
        XCTAssertNil(past.goBack(to: 12))
        let back = try XCTUnwrap(past.goBack(to: 36))
        XCTAssertEqual(back, kept[36]); XCTAssertEqual(back.c.money, 1036)
        XCTAssertEqual(past.choices(at: 36).map { $0.age }, [35, 33, 31, 26])
        // Files from before the prompt hold a plain list of whole games.
        let old = try JSONEncoder().encode([try JSONEncoder().encode(kept[40]!), try JSONEncoder().encode(kept[41]!)])
        XCTAssertEqual(PastYears.read(old).years.map { $0.age }, [40, 41])
    }

    func testSaveRoundTrip() throws {
        let g = try makeGame()
        for _ in 0..<20 { g.s.pending = nil; g.ageUp() }
        let data = try JSONEncoder().encode(g.s)
        let back = try JSONDecoder().decode(GameState.self, from: data)
        XCTAssertEqual(back, g.s)
    }

    func testToddlersMakeNoMoneyAndKidsOnlyGetAllowance() throws {
        let g = try makeGame()
        for seed in 1...40 {
            g.newLife(nil, nil, nil, country: "United States")
            for _ in 0..<17 {
                g.s.pending = nil
                let before = g.c.money; g.ageUp()
                if !g.c.alive { break }
                if g.c.age < 6 { XCTAssertLessThanOrEqual(g.c.money - before, 100, "toddler earned money seed \(seed)") }
                if let f = g.c.finance, g.c.age < 18 { XCTAssertTrue(f.inc.allSatisfy { $0.name.hasPrefix("Allowance") || $0.name.contains("on the side") || $0.name == "Sponsorships" }) }
            }
        }
    }

    func testNoAdultCausesOfDeathForKids() throws {
        let g = try makeGame()
        for _ in 0..<2000 { XCTAssertFalse(g.deathCause(14).contains("heart attack")) }
    }

    func testUnqualifiedApplicantGetsFunnyRejection() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        for _ in 0..<20 { g.s.pending = nil; g.ageUp() }
        g.s.pending = nil; g.c.alive = true; g.c.prison = nil; g.c.fugitive = false; g.c.retired = false
        let r = g.applyJob("surgeon")
        XCTAssertTrue(r.ok)
        XCTAssertEqual(r.modal?.title, "Rejected")
        XCTAssertNil(g.c.job)
    }


    // MARK: Workplace and vehicle

    func hired() throws -> Game {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        for _ in 0..<26 { g.s.pending = nil; g.ageUp(); g.c.st.health = 90 }
        g.s.pending = nil; g.c.alive = true; g.c.money = 500_000; g.c.license = true; g.c.st.energy = 100
        for l in g.listings(partTime: false) { for _ in 0..<25 where g.c.job == nil { g.c.yr.applied = []; _ = g.applyJob(l.id) }; if g.c.job != nil { break } }
        return g
    }

    func testTeamAndSupervisor() throws {
        let g = try hired()
        try XCTSkipIf(g.c.job == nil, "no job found")
        let team = g.teamOf()
        XCTAssertTrue(team.contains { $0.rel == "boss" })
        XCTAssertGreaterThanOrEqual(team.filter { $0.rel == "coworker" }.count, 3)
        let boss = g.boss!, cw = team.first { $0.rel == "coworker" }!
        XCTAssertTrue(g.workActions(boss).contains("raise") && g.workActions(boss).contains("promotion"))
        XCTAssertFalse(g.workActions(cw).contains("raise"))
        XCTAssertEqual(g.person(cw.id)?.first, cw.first)
        // Hours change pay and are reversible.
        let sal = g.c.job!.salary
        XCTAssertTrue(g.setHours("heavy").ok)
        XCTAssertEqual(g.c.job!.salary, jsRound(Double(sal) * 1.2))
        _ = g.setHours("normal"); XCTAssertLessThanOrEqual(abs(g.c.job!.salary - sal), 1)
        // Every action resolves with a message.
        for a in ["spend", "compliment", "gift", "prank", "deal", "convo", "befriend", "insult", "raise", "rumor", "seduce", "promotion"] {
            guard g.c.job != nil else { break }
            g.c.st.energy = 100
            let t = (a == "raise" || a == "promotion") ? g.boss : g.teamOf().first { $0.rel == "coworker" }
            guard let t else { continue }
            let r = g.interact(a, t.id)
            let result = r.ask.map { g.personDo($0, "go", 0) } ?? r
            XCTAssertFalse(result.m.isEmpty, a)
        }
        if g.c.job != nil, let w = g.teamOf().first(where: { $0.rel == "coworker" }) { XCTAssertFalse(g.reportHR(w.id).m.isEmpty) }
        // Team survives a save round trip.
        let data = try JSONEncoder().encode(g.s)
        let back = try JSONDecoder().decode(GameState.self, from: data)
        XCTAssertEqual(back.c.job?.team?.count, g.c.job?.team?.count)
    }

    func testStoresHaveNoDuplicateListings() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States"); g.c.age = 30
        for _ in 0..<30 {
            g.s.market = nil
            for sid in g.T("STORES").keys {
                let names = g.stock(sid).map { $0.name + ($0.addr ?? "") }
                XCTAssertEqual(names.count, Set(names).count, "duplicate listing in \(sid)")
            }
            g.c.age += 1
        }
        XCTAssertFalse(g.T("EMP_LABEL")["hospital"].string.isEmpty)
    }

    func testProposalNeedsRingAndVenue() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 28; g.c.money = 1_000_000
        var p = g.mkPerson("partner", nil, 28, "X", 90); p.close = 90; g.c.people.append(p)
        XCTAssertTrue(g.proposalRings()[0].onion)
        XCTAssertFalse(g.interact("propose", p.id).ok)
        XCTAssertFalse(g.proposeTo(p.id, ring: -1, venue: "nowhere").ok)
        g.c.items = [Item(id: "jewel", name: "Diamond Ring", cost: 12000, bought: 20, hold: true, fine: true)]
        XCTAssertEqual(g.proposalRings().count, 1); XCTAssertFalse(g.proposalRings()[0].onion)
        var yes = [String: Int]()
        for v in ["balloon", "restroom"] {
            for _ in 0..<200 {
                var q = g.mkPerson("partner", nil, 28, "X", 70); q.close = 70; g.c.people.append(q)
                g.c.items = [Item(id: "jewel", name: "Diamond Ring", cost: 12000, bought: 20, hold: true, fine: true)]
                g.c.money = 1_000_000; g.c.st.energy = 100
                _ = g.proposeTo(q.id, ring: 0, venue: v)
                if g.person(q.id)?.rel == "spouse" { yes[v, default: 0] += 1 }
            }
        }
        XCTAssertGreaterThan(yes["balloon"] ?? 0, (yes["restroom"] ?? 0) + 40)
    }

    func testLicenseExams() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 30; g.c.money = 1_000_000_000; g.c.st.energy = 100; g.c.ed.diploma = true
        // driving: opens a quiz, no energy used, then pass
        var r = g.runActivity("license")
        guard let e = r.exam else { return XCTFail("no exam") }
        XCTAssertEqual(e.qs.count, 3); XCTAssertEqual(g.c.st.energy, 100); XCTAssertFalse(g.c.license)
        r = g.runActivity("license", "3/3")
        XCTAssertTrue(g.c.license); XCTAssertEqual(r.title, "You passed!")
        // fail the pilot test
        XCTAssertNotNil(g.runActivity("pilot").exam)
        r = g.runActivity("pilot", "0/4")
        XCTAssertNotEqual(g.c.lic["pilot"], true); XCTAssertEqual(r.title, "You failed")
        // boats need a boating license
        let L = g.stock("boat")[0]
        let money0 = g.c.money; _ = g.buyListing("boat", L.id, mortgage: false)
        XCTAssertEqual(g.c.money, money0); XCTAssertTrue(g.c.garage.isEmpty)
        _ = g.runActivity("boating", "3/3"); XCTAssertEqual(g.c.lic["boat"], true)
        _ = g.buyListing("boat", g.stock("boat")[0].id, mortgage: false)
        XCTAssertEqual(g.c.garage.count, 1)
        // the right answer index is valid for every exam
        for k in ["driver", "boat", "pilot", "law"] { for q in g.examStart(k).exam!.qs { XCTAssertTrue(q.a < q.o.count) } }
    }

    func testPropertyOwnership() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 40; g.c.money = 500_000_000; g.c.st.energy = 100
        let L = g.stock("re_lux")[0]
        _ = g.buyListing("re_lux", L.id, mortgage: false)
        XCTAssertEqual(g.homeKind, "own")
        // upgrade
        let q = g.upgradeQuote("home")!
        XCTAssertGreaterThan(q.left, 0); XCTAssertFalse(q.list.isEmpty)
        let v0 = g.c.home.value
        XCTAssertTrue(g.buildAmen("home", "sauna").ok); XCTAssertGreaterThan(g.c.home.value, v0)
        XCTAssertFalse(g.buildAmen("home", "sauna").ok)
        XCTAssertTrue(g.useAmen("home", "sauna").ok); XCTAssertFalse(g.useAmen("home", "sauna").ok)
        // prompts before spending
        XCTAssertNotNil(g.propAsk("party", "home").ask); XCTAssertNotNil(g.propAsk("sell", "home").ask)
        // renting a room and inspecting
        XCTAssertFalse(g.inspectProp("home").ok)
        XCTAssertTrue(g.propAct("rent|home").ok); XCTAssertEqual(g.c.home.roomer, true)
        XCTAssertTrue(g.inspectProp("home").ok)
        // party raises a choice popup, and it resolves
        _ = g.propAct("party|home")
        guard let pd = g.s.pending else { return XCTFail("no party event") }
        XCTAssertEqual(pd.kind, "party"); XCTAssertFalse(pd.choices.isEmpty)
        g.choose(0); XCTAssertNil(g.s.pending)
        XCTAssertFalse(g.propAsk("party", "home").ok)   // once a year
        // gifting the home
        var p = g.mkPerson("partner", nil, 35, "X", 70); p.close = 70; g.c.people.append(p)
        XCTAssertTrue(g.giftProp("home", p.id).ok); XCTAssertNotEqual(g.homeKind, "own")
    }

    func testCasinoTables() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 30; g.c.money = 1_000_000; g.c.st.energy = 100
        for game in ["blackjack", "craps", "roulette", "slots"] {
            XCTAssertTrue(g.casinoOpen(game).ok); XCTAssertNotNil(g.casino)
            XCTAssertNil(g.casinoBet(100))
            var guardN = 0
            while g.casino?.phase != "done" && guardN < 80 {
                guardN += 1
                switch game {
                case "blackjack": g.casinoAct(Game.handTotal(g.casino!.p) < 17 ? "hit" : "stand")
                case "craps": g.casinoAct("roll")
                case "slots": g.casinoAct("pull")
                default: g.casinoAct("pick", "red")
                }
            }
            XCTAssertEqual(g.casino?.phase, "done", game)
            XCTAssertEqual(g.casino?.hands, 1)
            g.casinoLeave(); XCTAssertNil(g.casino)
        }
        XCTAssertEqual(Game.handTotal([1, 13]), 21); XCTAssertEqual(Game.handTotal([1, 1, 9]), 21); XCTAssertEqual(Game.handTotal([10, 6, 9]), 25)
        g.c.money = 5
        XCTAssertFalse(g.casinoOpen("blackjack").ok)
        g.c.age = 16; g.c.money = 1000
        XCTAssertFalse(g.casinoOpen("blackjack").ok)
    }

    func testDevConsole() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        let m0 = g.c.money
        XCTAssertTrue(g.devMoney(5_000).ok); XCTAssertEqual(g.c.money, m0 + 5_000)
        _ = g.devSetMoney(0); XCTAssertEqual(g.c.money, 0)
        // A random life can still die on the way (accidents), so jump with a new one if that happens.
        for _ in 0..<5 { XCTAssertTrue(g.devJump(30, safe: true).ok); if g.c.alive { break }; g.newLife(nil, nil, nil, country: "United States") }
        XCTAssertTrue(g.c.alive); XCTAssertEqual(g.c.age, 30); XCTAssertNil(g.s.pending)
        XCTAssertFalse(g.devJump(10, safe: true).ok)
        _ = g.devLicense(); XCTAssertTrue(g.c.license)
        _ = g.devMaxStats(); XCTAssertEqual(g.c.st.health, 100)
    }

    func testDevActorSkill() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.actor = nil
        XCTAssertTrue(g.devActorSkill().ok)
        XCTAssertEqual(g.c.actor?.skill, 100)
        XCTAssertTrue(g.c.actor?.credits.isEmpty == true)
        g.c.actor?.skill = 12
        g.c.actor?.renown = 23
        g.c.actor?.agent = 0
        g.c.actor?.credits = [.init(title: "Test", role: "Extra", age: 18, net: 100)]
        g.c.fameDev = 42
        var expected = try XCTUnwrap(g.c.actor)
        expected.skill = 100
        XCTAssertTrue(g.devActorSkill().ok)
        XCTAssertEqual(g.c.actor, expected)
        XCTAssertEqual(g.c.fameDev, 42)
        g.s = try JSONDecoder().decode(GameState.self, from: JSONEncoder().encode(g.s))
        XCTAssertEqual(g.c.actor, expected)
    }

    func testSetupHelpers() throws {
        let g = try makeGame()
        let f = g.rollSetup()
        XCTAssertFalse(f.first.isEmpty); XCTAssertTrue(g.countryNames.contains(f.country)); XCTAssertTrue(g.cities(in: f.country).contains(f.city))
        XCTAssertEqual(g.flag("Ireland"), "🇮🇪")
    }

    func testPurchasePrompt() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 30; g.c.money = 1_000_000; g.c.license = true
        for sid in ["car_lo1", "car_hi1", "car_hi2", "re_std", "jew_fine", "air", "boat", "music"] {
            guard let L = g.stock(sid).first, let p = g.purchaseInfo(sid, L.id) else { XCTFail("no prompt for \(sid)"); continue }
            XCTAssertFalse(p.desc.isEmpty); XCTAssertGreaterThanOrEqual(p.rows.count, 2); XCTAssertFalse(p.buttons.isEmpty)
            if sid.hasPrefix("car") { XCTAssertTrue(p.rows.contains { $0.0 == "Racing Class" }); XCTAssertEqual(p.buttons.first?.1, "loan"); XCTAssertTrue(L.name.contains(" ")) }
        }
    }

    func testVehicleMenu() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        for _ in 0..<30 { g.s.pending = nil; g.ageUp(); g.c.st.health = 90 }
        g.s.pending = nil; g.c.alive = true; g.c.age = 30; g.c.money = 900_000; g.c.license = true; g.c.st.energy = 100
        g.c.car = nil
        g.c.job = Job(id: "x", titles: ["Tester"], partTime: false, salary: 200_000, emp: "Acme", sector: "office")
        guard let L = g.stock("car_lo1").first else { return XCTFail("no stock") }
        XCTAssertTrue(g.buyListing("car_lo1", L.id, mortgage: false, finance: true).ok)
        let k = g.c.car!
        XCTAssertGreaterThan(k.loan ?? 0, 0); XCTAssertEqual(g.carAge(k), L.age); XCTAssertNotNil(k.body)
        XCTAssertFalse(g.driveCar().m.isEmpty); XCTAssertFalse(g.maintainCar().m.isEmpty)
        XCTAssertTrue(g.payOffCar().ok); XCTAssertEqual(g.c.car?.loan, 0)
        let kin = g.c.people.first { $0.alive && $0.age >= 16 && $0.rel != "pet" }
        if let kin { XCTAssertTrue(g.giftCar(kin.id).ok); XCTAssertNil(g.c.car) }
        g.c.car = nil
        _ = g.buyListing("car_lo2", g.stock("car_lo2")[0].id, mortgage: false)
        XCTAssertNotNil(g.c.car); XCTAssertTrue(g.scrapCar().ok); XCTAssertNil(g.c.car)
        _ = g.buyListing("car_lo2", g.stock("car_lo2")[0].id, mortgage: false, finance: true)
        XCTAssertTrue(g.abandonCar().ok); XCTAssertNil(g.c.car)
    }

    /// Plays many lives with random actions and checks invariants hold.
    func testFuzzLives() throws {
        let g = try makeGame()
        var total = 0
        for life in 0..<150 {
            g.newLife(nil, nil, nil, country: "United States")
            var steps = 0
            while g.c.alive && steps < 130 {
                steps += 1
                if let p = g.s.pending { g.choose(p.choices.filter { $0.ok }.randomElement()?.id ?? 0) }
                for _ in 0..<3 {
                    let acts = g.activities.filter { !$0.hidden && g.c.age >= $0.minAge }
                    if let a = acts.randomElement() { _ = g.runActivity(a.id, g.optionRows(a).randomElement()?.key) }
                    if g.s.pending != nil { g.choose(0) }
                    if g.c.age >= 14 && Int.random(in: 0..<12) == 0 { _ = g.crimeAct(["shoplift", "pickpocket", "scam"].randomElement()!) }
                    if g.c.age >= 16, let j = g.jobs.randomElement() { _ = g.applyJob(j.id) }
                    if g.s.pending != nil { g.choose(0) }
                }
                g.s.pending = nil
                g.ageUp()
                for k in ["health", "mood", "smarts", "charm", "energy"] { XCTAssert((0...100).contains(g.c.st[k]), "stat \(k)=\(g.c.st[k]) life \(life)") }
                XCTAssertTrue((0...100).contains(g.c.fit)); XCTAssertTrue((0...100).contains(g.c.stress))
                XCTAssertFalse(g.c.age < 40 && (g.c.cause ?? "").contains("heart attack") , "young heart attack")
            }
            total += g.c.age
        }
        let avg = total / 150
        print("fuzz average age", avg)
        XCTAssertGreaterThan(avg, 55)
    }

    func testLoansAndCredit() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 35; g.c.money = 20000; g.s.pending = nil
        g.c.job = Job(id: "t", titles: ["Analyst"], partTime: false, salary: 60000, emp: "Acme", sector: "office")
        let sc = g.creditScore
        XCTAssertTrue(sc >= 560 && sc <= 850)
        let lim = g.loanLimit
        XCTAssertTrue(lim > 5000 && lim < 60000, "limit \(lim)")
        XCTAssertTrue(g.loanQuote(5000, 3).rate >= 0.06)
        XCTAssertFalse(g.takeLoan(lim + 1000, 3).ok)
        let m0 = g.c.money, nw0 = g.netWorth
        XCTAssertTrue(g.takeLoan(5000, 3).ok)
        XCTAssertEqual(g.c.money, m0 + 5000); XCTAssertEqual(g.netWorth, nw0)
        XCTAssertTrue(g.loanAvail < lim)
        let bal = g.loanList[0].bal
        XCTAssertTrue(g.loanPayoffAsk(0).ask != nil)
        XCTAssertTrue(g.loanPayoff("half|0").ok); XCTAssertTrue(g.loanList[0].bal < bal)
        XCTAssertTrue(g.loanPayoff("all|0").ok); XCTAssertTrue(g.loanList.isEmpty)
        g.c.age = 17; XCTAssertFalse(g.loanAsk().ok)
        g.c.age = 35; g.c.record = 4; g.c.cred = Cred(ok: 0, miss: 3); g.c.money = -50000
        XCTAssertFalse(g.loanAsk().ok)
    }

    func testFranchiseCooldownAndCreditHistory() throws {
        let g = try makeGame()
        g.newLife(nil,nil,nil,country:"United States")
        g.s.pending = nil; g.c.age = 25; g.c.money = 100000
        var a = ActorCareer(); a.skill = 90; a.renown = 90
        a.credits = [.init(title:"Test Series",role:"Recurring",age:25,net:10000,season:3,impact:100,retention:100,hit:true)]
        g.c.actor = a
        for age in 25...29 { g.c.age = age; g.tvFranchiseCheck(); XCTAssertTrue(g.franchiseRows("tv").isEmpty) }
        g.c.age = 30
        for seed in 0..<100 where (g.c.actor?.fr ?? []).isEmpty {
            g.c.actor?.tvFrRoll = nil; g.s.rng = Mulberry(seed:UInt32(seed)); g.tvFranchiseCheck()
        }
        let f = try XCTUnwrap(g.c.actor?.fr?.first)
        XCTAssertEqual(f.root,"Test Series")
        g.c.actor?.fr = []
        for age in 31...34 { g.c.age = age; g.tvFranchiseCheck(); XCTAssertTrue(g.franchiseRows("tv").isEmpty) }
        g.c.age = 35
        for seed in 0..<100 where (g.c.actor?.fr ?? []).isEmpty {
            g.c.actor?.tvFrRoll = nil; g.s.rng = Mulberry(seed:UInt32(seed)); g.tvFranchiseCheck()
        }
        XCTAssertNotEqual(try XCTUnwrap(g.c.actor?.fr?.first).title,f.title)
        g.s.pending = nil; g.s.pq = nil
        g.c.home = Home(type:"condo",value:200000,mortgage:50000,pay:6000)
        g.c.cred = Cred(ok:2,miss:0)
        let before = g.creditScore, worth = g.netWorth
        XCTAssertEqual(g.propAsk("payoff","home").ask?.title,"Pay Off Mortgage")
        XCTAssertTrue(g.propAct("payoff|home").ok)
        XCTAssertEqual(g.c.money,50000); XCTAssertEqual(g.c.home.mortgage,0); XCTAssertEqual(g.c.home.pay,0)
        XCTAssertEqual(g.netWorth,worth); XCTAssertEqual(g.creditScore,before-6)
        g.loanAfterYear([FinRow(name:"Mortgage",amount:5000),FinRow(name:"Car payment",amount:1000)])
        XCTAssertEqual(g.c.cred?.ok,3)
        let score = g.creditScore; g.creditInquiry(); XCTAssertEqual(g.creditScore,score-7)
        g.c.money = -1; g.loanAfterYear([FinRow(name:"Student loan payment",amount:500)])
        XCTAssertEqual(g.creditScore,score-47)
    }

    func testEmergencyTriage() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.s.pending = nil; g.c.age = 30; g.c.money = 100000; g.c.st.health = 60
        g.c.conds = []
        XCTAssertEqual(g.runActivity("er").ask?.title, "ER admission declined")
        g.c.conds = ["cold"]
        XCTAssertEqual(g.runActivity("er").ask?.title, "Routine care")
        g.c.conds.append("broken_leg")
        let quote = try XCTUnwrap(g.runActivity("er").ask?.buttons.first?.1)
        XCTAssertEqual(g.yrCount("er"), 0)
        XCTAssertEqual(g.c.st.health, 60)
        XCTAssertEqual(g.c.money, 100000)
        XCTAssertTrue(g.runActivity("er", quote).m.contains("crutches"))
        XCTAssertEqual(g.c.conds, ["cold"])
        XCTAssertEqual(g.yrCount("er"), 1)
        g.c.conds = ["asthma"]; g.c.st.health = 10; g.c.age = 12; g.c.money = 0
        let flare = try XCTUnwrap(g.runActivity("er").ask?.buttons.first?.1)
        XCTAssertTrue(g.runActivity("er", flare).ok)
        XCTAssertEqual(g.c.money, 0)
        XCTAssertTrue(g.hasCond("asthma"))
        XCTAssertEqual(g.yrCount("er"), 2)
        XCTAssertFalse(g.runActivity("er", flare).ok)
    }

    func testDoctorsAndYearlyLimits() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 30; g.c.money = 100000; g.s.pending = nil; g.c.st.energy = 0
        XCTAssertTrue(g.runActivity("blood").ok); XCTAssertTrue(g.runActivity("blood").ok)
        XCTAssertFalse(g.runActivity("blood").ok)
        XCTAssertTrue(g.runActivity("altdoc", "acu").ok); XCTAssertFalse(g.runActivity("altdoc", "acu").ok)
        XCTAssertTrue(g.runActivity("altdoc", "chiro").ok)
        XCTAssertTrue(g.runActivity("witch").ok); XCTAssertTrue(g.runActivity("optom").ok)
        g.c.conds = []; g.s.pending = nil
        XCTAssertTrue(g.runActivity("gym").ok); g.s.pending = nil; g.c.conds = [] /* a gym injury would block the next visit */; XCTAssertTrue(g.runActivity("gym").ok); g.s.pending = nil; XCTAssertFalse(g.runActivity("gym").ok)
        g.ageUp(); g.s.pending = nil; g.c.money = 100000; g.c.alive = true; g.c.prison = nil; g.c.conds = []; g.c.age = 31
        XCTAssertTrue(g.runActivity("blood").ok)   // limits reset each year
    }

    func testBetSliderAndWheel() {
        XCTAssertEqual(Game.betFromPos(0, 10, 58283), 10)
        XCTAssertEqual(Game.betFromPos(1, 10, 58283), 58283)
        var last = 0
        for i in 0...100 { let v = Game.betFromPos(Double(i) / 100, 10, 58283); XCTAssertTrue(v >= last); last = v }
        XCTAssertTrue(abs(Game.betPos(Game.betFromPos(0.5, 10, 58283), 10, 58283) - 0.5) < 0.02)
        XCTAssertEqual(Game.rouletteOrder.count, 37); XCTAssertEqual(Set(Game.rouletteOrder).count, 37)
    }

    func testDriveAgeAndFightLock() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.country = "Germany"; XCTAssertEqual(g.driveAge, 18)
        g.c.country = "United States"; XCTAssertEqual(g.driveAge, 16)
        g.c.license = false; g.c.drvAsked = nil; g.c.age = 16; g.s.pending = nil
        g.drivePrompt()
        XCTAssertEqual(g.s.pending?.kind, "drive")
        g.choose(1); XCTAssertNil(g.s.pending)
        g.drivePrompt(); XCTAssertNil(g.s.pending)   // asked only once
        g.c.country = "United Kingdom"; g.c.age = 16; XCTAssertFalse(g.runActivity("license").ok)
        g.c.age = 17; XCTAssertTrue(g.runActivity("license").exam != nil)
        g.c.age = 30; g.c.money = 1000
        XCTAssertTrue(g.gamble("fights", 100).ok, "fight betting is a table game now")
    }

    func testHorseRaces() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 30; g.c.money = 10000; g.s.pending = nil
        XCTAssertTrue(g.runActivity("track").ok); XCTAssertEqual(g.race?.stage, "gate")
        XCTAssertNil(g.raceGo()); XCTAssertEqual(g.race?.horses.count, 5); XCTAssertEqual(g.c.money, 9990)
        XCTAssertNotNil(g.raceBet(0, 999_999))
        XCTAssertNil(g.raceBet(1, 500)); XCTAssertEqual(g.race?.stage, "run"); XCTAssertEqual(g.c.money, 9490)
        let rc = g.race!
        for i in 0..<5 { XCTAssertEqual(rc.pos(i, 100_000), 1); XCTAssertEqual(rc.pos(i, 0), 0) }
        // the winner always crosses first
        XCTAssertEqual(rc.times.firstIndex(of: rc.times.min()!), rc.order[0])
        g.raceFinish(); XCTAssertEqual(g.race?.stage, "done")
        if g.race!.won { XCTAssertTrue(g.c.money > 9490) } else { XCTAssertEqual(g.c.money, 9490) }
        g.raceLeave(); XCTAssertNil(g.race)
        // yearly limit: two visits a year
        XCTAssertTrue(g.runActivity("track").ok); g.raceLeave()
        g.raceGo(); g.raceLeave()
    }

    func testNewMenusAndQuickGames() throws {
        let g = try makeGame()
        g.c.age = 35; g.c.g = "male"; g.c.money = 5_000_000
        for k in g.T("SALON").keys { g.c.yr.uses = [:]; XCTAssertTrue(g.salon(k).ok, k) }
        for k in g.T("MOVIES").keys { XCTAssertTrue(g.movies(k).ok, k) }
        for (k, K) in g.T("TRIPS").pairs { for (o, _) in K["opts"].pairs { for (t, _) in K["tiers"].pairs { g.c.yr.uses = [:]; g.s.pending = nil; XCTAssertTrue(g.vacation("\(k)|\(o)|\(t)").m.count > 0) } } }
        g.c.yr.uses = [:]; g.c.age = 35; g.c.money = 100_000
        let before = g.c.money; XCTAssertTrue(g.vacation("cruise|med|suite").ok); XCTAssertEqual(before - g.c.money, g.tripCost("cruise", "med", "suite"))
        XCTAssertTrue(g.vacation("cruise|med|suite").ok); XCTAssertFalse(g.vacation("cruise|med|suite").ok, "two trips a year")
        g.c.money = 5_000_000
        for k in g.T("SURGERIES").keys { g.c.g = "male"; XCTAssertTrue(g.plastic(k).m.count > 0, k) }
        for k in ["donate", "ivf", "surrogate", "vasectomy", "treat"] { g.c.yr.baby = false; g.c.g = "male"; XCTAssertTrue(g.fertility(k).m.count > 0, k) }
        XCTAssertEqual(g.c.sterile, true)
        g.c.g = "male"; g.c.age = 40
        g.c.job = Job(id: "x", titles: ["Analyst"], partTime: false, salary: 60000, emp: "Acme", sector: "office")
        for K in g.T("CRIMES").array { for _ in 0..<6 { g.s.pending = nil; g.c.prison = nil; g.c.alive = true; XCTAssertTrue(g.crime(K["id"].string).m.count > 0) } }
        g.s.pending = nil; g.c.money = 300_000; g.c.age = 30; g.c.home = Home.simple("studio")
        g.c.record = 1; g.c.props = []; g.c.country = "United States"; g.c.cit = ["United States"]; g.c.visa = nil
        XCTAssertFalse(g.emigrate("Canada").ok, "a criminal record blocks emigration")
        XCTAssertFalse(g.emigrateReqs("Canada").allSatisfy { $0.1 })
        g.c.record = 0; g.c.money = 300_000; g.c.fugitive = false
        var moved = false
        for _ in 0..<60 where !moved { g.s.pending = nil; g.c.prison = nil; g.c.fugitive = false; g.c.alive = true; g.c.job = nil; g.c.ed.degrees = [Degree(id: "b", name: "BA", field: "Business", level: 4)]; g.c.money = 300_000; moved = g.emigrate("Canada").ok }
        XCTAssertTrue(moved)
        XCTAssertEqual(g.c.country, "Canada")
        g.c.money = 100
        XCTAssertFalse(g.emigrate("Brazil").ok, "can't afford it")
        g.c.money = 50_000; g.c.conds.append("broken_leg")
        XCTAssertNotNil(g.blockedByLife("gym", nil))
        g.c.conds.removeAll()
        let p = g.c.people.first { $0.alive }
        if let p { XCTAssertTrue(g.setWill(p.id).ok); XCTAssertEqual(g.c.heir, p.id) }
        g.c.fugitive = true
        XCTAssertTrue(g.activities.first { $0.id == "surrender" }!.show!(g))
    }

    func testPromptDismissalsAndMoveLabels() throws {
        var p = PurchaseInfo(sid:"casting",lid:"",icon:"film",title:"Details",cat:"TV",desc:"Info",buttons:[("Back","cancel")])
        XCTAssertEqual(p.displayButtons.map { $0.0 },["Back"])
        XCTAssertFalse(p.allowsAutomaticDismissal)
        p.buttons = [("Do it","promote"),("Back","cancel")]
        XCTAssertEqual(p.displayButtons.map { $0.0 },["Do it","Never mind"])
        XCTAssertEqual(p.displayButtons.map { $0.1 },["promote","cancel"])
        XCTAssertFalse(p.allowsAutomaticDismissal)
        p.buttons = [("Got it","cancel")]
        XCTAssertEqual(p.displayButtons.map { $0.0 },["Got it"])
        XCTAssertFalse(p.allowsAutomaticDismissal)
        p.buttons = [("Buy","cash")]
        XCTAssertTrue(p.allowsAutomaticDismissal)
        p.noClose = true
        XCTAssertFalse(p.allowsAutomaticDismissal)
        let g = try makeGame()
        g.newLife(nil,nil,nil,country:"United States")
        XCTAssertEqual(g.allMoves().map { g.fightMoveLabel($0) },["Jab","Punch","Kick"])
        g.c.mart = ["jiujitsu":330,"boxing":330]
        let moves = g.allMoves()
        XCTAssertEqual(moves.first(where: { $0.key == "jiujitsu|Armbar" }).map { g.fightMoveLabel($0) },"Armbar (Jiu-Jitsu)")
        XCTAssertEqual(moves.first(where: { $0.key == "boxing|Jab" }).map { g.fightMoveLabel($0) },"Jab (Boxing)")
    }

    func testMartialArtsAndFights() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 25; g.c.money = 1_000_000; g.s.pending = nil; g.c.st.health = 80; g.c.fit = 60
        func best() -> String { g.allMoves().max { $0.pow < $1.pow }!.key }
        func sim(_ n: Int) -> Double {
            var w = 0
            for _ in 0..<n {
                g.startFight("mugger")
                if g.fightMove(best())?.win == true { w += 1 }
                g.c.st.health = 80; g.c.money = 1_000_000
            }
            return Double(w) / Double(n)
        }
        XCTAssertEqual(g.allMoves().count, 3)
        let untrained = sim(300)
        for _ in 0..<14 { g.c.yr = YearFlags(); for _ in 0..<3 { _ = g.runActivity("martial", "karate"); g.s.pending = nil } }
        XCTAssertEqual(g.martialLevel("karate"), 6)
        XCTAssertGreaterThan(g.allMoves().count, 6)
        let trained = sim(300)
        XCTAssertGreaterThan(trained, 0.8)
        XCTAssertLessThan(untrained, trained)
        g.startFight("inmate"); XCTAssertNotNil(g.s.fight)
        _ = g.fightMove(best())
        XCTAssertNil(g.s.fight); XCTAssertTrue(g.c.alive)
        // a lost fight says how many punches landed (1-3), which drives the red pulses and haptic taps
        var counts = Set<Int>()
        for _ in 0..<400 {
            g.startFight("thug"); g.c.st.health = 80; g.c.mart = [:]
            guard let r = g.fightMove(best()), !r.win, !r.draw else { continue }
            XCTAssert((1...3).contains(r.hits)); counts.insert(r.hits)
            XCTAssertTrue(r.text.contains("hit you " + ["once", "twice", "three times"][r.hits - 1]))
        }
        XCTAssertEqual(counts, [1, 2, 3])
    }

    func testChildhoodChoicesShapePersonality() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 4; g.s.pending = nil
        guard let e = g.events.first(where: { $0.id == "c_shots" }) else { return XCTFail("no c_shots event") }
        XCTAssertEqual(e.choices?.count, 5)
        g.present(e)
        XCTAssertEqual(g.s.pending?.choices.count, 5)
        g.choose(3) // bite the doctor
        XCTAssertLessThan(g.trait("calm"), 50); XCTAssertGreaterThan(g.trait("temper"), 50)
        XCTAssertEqual(g.c.mem?["bit_doctor"], true)
        g.c.age = 30; g.s.pending = nil
        let flu = g.events.first { $0.id == "a_doctor_bite_story" }!
        XCTAssertTrue(g.eligible(flu))
        let tempE = g.events.first { $0.id == "a_temper_flare" }!
        XCTAssertFalse(g.eligible(tempE))
        g.c.traits?["temper"] = 80
        XCTAssertTrue(g.eligible(tempE))
    }

    func testGraduationAsksWhatsNext() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 17; g.c.ed.stage = "high"; g.c.ed.grades = 80; g.s.pending = nil
        g.ageUp()
        XCTAssertEqual(g.s.pending?.kind, "grad")
        XCTAssertEqual(g.s.pending?.choices.count, 4)
        g.choose(3)
        XCTAssertNil(g.s.pending); XCTAssertTrue(g.c.ed.diploma)
    }

    func testUndoRestoresEverythingBeforeAgeUp() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 30; g.c.money = 5000; g.s.pending = nil
        let snap = try JSONEncoder().encode(g.s)
        let before = g.c
        g.ageUp()
        XCTAssertNotEqual(g.c.age, before.age)
        g.s = try JSONDecoder().decode(GameState.self, from: snap)
        XCTAssertEqual(g.c, before)
    }

    func testFinancesSummaryBalances() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 40; g.c.money = 250_000; g.c.invest = 50_000; g.s.pending = nil
        let F = g.finSummary()
        XCTAssertEqual(F.net, g.netWorth)
        XCTAssertEqual(F.assets - F.liab, F.net)
        XCTAssertEqual(F.cash, 250_000)
    }

    func testSeveralSnapshotsCanBeRestoredInOrder() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 30; g.s.pending = nil
        var snaps: [Data] = [], ages: [Int] = []
        for _ in 0..<4 { snaps.append(try JSONEncoder().encode(g.s)); ages.append(g.c.age); g.s.pending = nil; g.ageUp() }
        for i in stride(from: 3, through: 0, by: -1) {
            g.s = try JSONDecoder().decode(GameState.self, from: snaps[i])
            XCTAssertEqual(g.c.age, ages[i])
        }
    }

    func testOwningSeveralCars() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 30; g.c.license = true; g.c.money = 100_000_000; g.s.pending = nil
        for _ in 0..<5 { let L = g.stock("car_lo1")[0]; _ = g.buyListing("car_lo1", L.id, mortgage: false) }
        XCTAssertEqual(g.allCars.count, 5); XCTAssertEqual(g.c.parked?.count, 4)
        let v = g.netWorth
        g.c.age = 31; g.c.parked![0].loan = 1000
        XCTAssertLessThan(g.netWorth, v)
        _ = g.useParked(0); XCTAssertEqual(g.allCars.count, 5)
        _ = g.sellParked(0); XCTAssertEqual(g.allCars.count, 4)
        g.dropCar(); XCTAssertEqual(g.allCars.count, 3); XCTAssertNotNil(g.c.car)
    }
    func testParkedCarStorageAndWear() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 35; g.c.license = true; g.c.money = 10_000_000; g.s.pending = nil
        let daily = Car(id: "x", name: "Daily", mood: 4, value: 20_000, cond: 80)
        var parked = daily; parked.name = "Parked"; parked.cond = 50
        var collector = daily; collector.name = "Collector"; collector.cond = 60
        g.c.car = daily; g.c.parked = [parked, collector]
        let cash = g.c.money
        XCTAssertTrue(g.maintainCar(0).ok)
        XCTAssertEqual(cash - g.c.money, g.carMaintCost(parked))
        XCTAssertTrue((62...72).contains(g.c.parked![0].cond))
        XCTAssertEqual(g.c.car?.cond, 80)
        XCTAssertTrue(g.moneyAct { g.repairCar(0) }.ok)
        XCTAssertEqual(g.c.parked?[0].cond, 100)
        XCTAssertTrue(g.storeParkedCar(1).ok)
        XCTAssertFalse(g.useParked(1).ok)
        XCTAssertTrue(g.maintainCar(1).ok)
        XCTAssertTrue(g.c.parked![1].isStored)
        let before = g.c.parked![1].cond
        g.yMoney()
        XCTAssertTrue((5...12).contains(80 - g.c.car!.cond))
        XCTAssertTrue((2...4).contains(100 - g.c.parked![0].cond))
        XCTAssertTrue((0...1).contains(before - g.c.parked![1].cond))
        let fee = g.carRecommissionCost(g.c.parked![1])
        g.c.money = fee - 1
        XCTAssertFalse(g.recommissionCar(1).ok)
        XCTAssertTrue(g.c.parked![1].isStored)
        XCTAssertEqual(g.c.money, fee - 1)
        g.c.money = fee + 20
        XCTAssertTrue(g.recommissionCar(1).ok)
        XCTAssertEqual(g.c.money, 20)
        XCTAssertFalse(g.recommissionCar(1).ok)
        XCTAssertTrue(g.useParked(1).ok)
        XCTAssertEqual(g.c.car?.name, "Collector")
        var stored = collector; stored.stored = true
        g.c.parked = [stored]; g.dropCar()
        XCTAssertNil(g.c.car); XCTAssertTrue(g.c.parked![0].isStored)
        g.c.license = false
        for _ in 0..<100 { g.noLicenseEvent(); XCTAssertNil(g.s.pending) }
        g.c.money = 100_000
        XCTAssertTrue(g.recommissionCar(0).ok); XCTAssertTrue(g.useParked(0).ok)
        XCTAssertEqual(g.c.car?.name, "Collector"); XCTAssertTrue(g.c.parked!.isEmpty)
        let legacy = try JSONDecoder().decode(Car.self, from: JSONEncoder().encode(daily))
        XCTAssertFalse(legacy.isStored)
    }
    func testEmployeesAndPaidCrew() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 35; g.c.money = 1_000_000_000; g.c.lic["pilot"] = false; g.s.pending = nil
        let listing = try XCTUnwrap(g.stock("air").first)
        _ = g.buyListing("air", listing.id, mortgage: false)
        XCTAssertTrue(g.c.garage.isEmpty)
        let cash = g.c.money
        XCTAssertTrue(g.staffHire("pilot").ok)
        XCTAssertEqual(g.c.money, cash - g.staffSalary("pilot"))
        XCTAssertFalse(g.staffHire("pilot").ok)
        XCTAssertTrue(g.buyListing("air", listing.id, mortgage: false).ok)
        XCTAssertEqual(g.c.garage.count, 1)
        XCTAssertFalse(g.useGarage(0).ok)
        XCTAssertFalse(g.useGarage(0, withStaff: true).ok)
        XCTAssertEqual(g.garageTripAsk(0).ask?.act, "pilottrain")
        let quote = g.pilotTrainCosts(listing.name), beforeTraining = g.c.money
        XCTAssertTrue(g.pilotTrain(listing.name).ok)
        XCTAssertEqual(g.c.money, beforeTraining - quote.total)
        XCTAssertTrue(g.pilotCertified(listing.name))
        let beforeFlight = g.c.money
        let fuel = max(50, jsRound(Double(g.c.garage[0].value) * 0.002))
        XCTAssertTrue(g.useGarage(0, withStaff: true).ok)
        XCTAssertEqual(g.c.money, beforeFlight - fuel - g.staffFee("pilot", g.c.garage[0]))
        XCTAssertEqual(g.employee("pilot")?.trips, 1)
        XCTAssertTrue(g.staffHire("social").ok)
        var account = SocialAccount(); account.f = 100_000
        g.c.social.acc = ["instagram": account]
        g.staffSocial(); g.staffSocial()
        XCTAssertEqual(g.c.social.acc?["instagram"]?.yp, 3)
        g.c.age += 1
        var expenses: [FinRow] = []; g.staffRenew(&expenses); g.staffRenew(&expenses)
        XCTAssertEqual(expenses.count, 2)
        XCTAssertTrue(g.staffFire("pilot").ok)
        XCTAssertFalse(g.useGarage(0, withStaff: true).ok)
    }

    func testEmployeeTerms() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 35; g.c.money = 100_000_000
        for k in Game.staffRoles { XCTAssertTrue(g.staffHire(k).ok) }
        XCTAssertEqual(g.staffTerm("social","posts"), "3")
        XCTAssertFalse(g.staffTermSet("social","posts","99").ok)
        XCTAssertTrue(g.staffTermSet("social","posts","2").ok)
        XCTAssertTrue(g.staffTermSet("social","scope","youtube").ok)
        XCTAssertTrue(g.staffTermSet("social","minFollowers","1000").ok)
        var account = SocialAccount(); account.f = 2000
        g.c.social.acc = ["instagram": account, "youtube": account]
        g.staffSocial()
        XCTAssertEqual(g.c.social.acc?["instagram"]?.yp, 0)
        XCTAssertEqual(g.c.social.acc?["youtube"]?.yp, 2)
        XCTAssertTrue(g.staffTermSet("finance","investCap","10000").ok)
        let invested = g.c.invest; g.staffInvest()
        XCTAssertEqual(g.c.invest - invested, Pr.px(10000))
        XCTAssertTrue(g.staffTermSet("captain","tripBudget","1000").ok)
        XCTAssertNotNil(g.staffTripStop("captain",Pr.px(1001)))
        XCTAssertTrue(g.staffTermSet("captain","threshold","85").ok)
        var boat = GarageItem(kind: "boat",name: "Test Boat",cost: 100000,value: 100000,cond: 60,bought: 35,up: 0.01,fix: 0,dep: 0.01)
        var exp: [FinRow] = []; g.staffGarageService(&boat,&exp)
        XCTAssertGreaterThan(boat.cond,60); XCTAssertEqual(exp.count,1)
        let m = try XCTUnwrap(g.employee("social"))
        let restored = try JSONDecoder().decode(Employee.self, from: JSONEncoder().encode(m))
        XCTAssertEqual(restored.terms?["scope"],"youtube")
        g.c.age += 1; g.staffRenew(&exp)
        XCTAssertEqual(g.employee("captain")?.serviceSpent,0)
        XCTAssertEqual(g.staffTerm("captain","tripBudget"),"1000")
    }

    func testFleetTargetCondition() throws {
        let g = try makeGame()
        g.newLife(nil,nil,nil,country:"United States")
        g.c.age = 35; g.c.money = 100_000_000
        XCTAssertTrue(g.staffHire("mechanic").ok)
        XCTAssertEqual(g.staffTerm("mechanic","target"),"0")
        XCTAssertTrue(g.staffTermSet("mechanic","target","100").ok)
        XCTAssertTrue(g.staffTermSet("mechanic","threshold","0").ok)
        var car = Car(id:"target",name:"Test Car",mood:8,value:10000,cond:25)
        var exp: [FinRow] = []
        g.staffService(&car,&exp)
        XCTAssertEqual(car.cond,100); XCTAssertEqual(exp.first?.amount,g.carRepairCost(car))
        g.staffService(&car,&exp); XCTAssertEqual(exp.count,1)
        XCTAssertTrue(g.staffTermSet("mechanic","serviceBudget","1000").ok)
        g.c.staff?["mechanic"]?.serviceSpent = 500
        car.value = 100000; car.cond = 60; exp = []
        g.staffService(&car,&exp)
        XCTAssertGreaterThan(car.cond,60); XCTAssertLessThan(car.cond,100)
        XCTAssertLessThanOrEqual(g.employee("mechanic")?.serviceSpent ?? 0,1000)
        XCTAssertTrue(g.staffTermSet("mechanic","stored","no").ok)
        car.stored = true; let before = car.cond; g.staffService(&car,&exp)
        XCTAssertEqual(car.cond,before)
        g.c.age += 1; g.staffRenew(&exp)
        XCTAssertEqual(g.staffTerm("mechanic","target"),"100")
    }

    func testAnnualEmployeeActionsTimeline() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 35; g.c.money = 10_000_000
        XCTAssertTrue(g.staffHire("finance").ok)
        XCTAssertTrue(g.staffHire("social").ok)
        XCTAssertTrue(g.staffHire("mechanic").ok)
        var account = SocialAccount(); account.f = 100_000
        g.c.social.acc = ["instagram": account]
        g.c.car = Car(id: "test", name: "Test Car", mood: 8, value: 100_000, cond: 60)
        g.c.props = [Home(type: "villa", value: 1_000_000, name: "Villa", addr: "1 Test Road", cond: 90, rented: false)]
        XCTAssertTrue(g.pmHire("2").ok)
        g.c.age += 1; g.yMoney()
        let entries = g.s.log.last?.e ?? []
        let report = try XCTUnwrap(entries.firstIndex { $0.text.hasPrefix("Employee Actions") })
        XCTAssertGreaterThan(report, 0)
        XCTAssertEqual(entries.filter { $0.text.hasPrefix("Employee Actions") }.count, 1)
        let detail = entries[report].detail ?? ""
        for phrase in ["scheduled", "invested", "serviced your Test Car", "tenant for 1 Test Road"] {
            XCTAssertTrue(detail.contains(phrase), phrase)
        }
        XCTAssertNil(g.employeeActions)
    }

    func testCarpetBanksAreLargeAndVaried() throws {
        let g = try makeGame()
        let C = g.T("CARPET")
        XCTAssertGreaterThanOrEqual(C["q"].array.count, 50)
        XCTAssertGreaterThanOrEqual(C["qAward"].array.count, 30)
        XCTAssertGreaterThanOrEqual(C["arrive"].array.count, 10)
        XCTAssertGreaterThanOrEqual(C["speech"].array.count, 8)
        XCTAssertEqual(Set(C["q"].strings).count, C["q"].array.count)
        for l in C["ansLabels"].array { XCTAssertEqual(l.array.count, 4) }
        for t in C["arrive"].strings { XCTAssertFalse(t.contains("?")) }
        XCTAssertFalse(g.carpetPick("arrive", ["t": "Big Movie"]).contains("{"))
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 30; g.c.actor = ActorCareer(); g.s.pending = nil; g.s.pq = []
        g.premierePrompt(title: "Big Movie", part: "a spy", role: "Lead", tv: false, season: 1, cast: [])
        let pr = try XCTUnwrap(g.s.pending ?? g.s.pq?.first)
        XCTAssertEqual(pr.step, 1); XCTAssertEqual(pr.choices.count, 4); XCTAssertTrue(pr.text.contains("What do you say?"))
        g.s.pending = nil; g.s.pq = []
        g.resolveCarpet(pr, 0)
        XCTAssertNil(g.s.pending, "answering finishes the premiere with no extra prompt")
        XCTAssertTrue(g.carpetPick("arriveAward", ["nm": "Gala"]).contains("Gala"))
        var seen = Set<String>(); for _ in 0..<300 { seen.insert(g.carpetPick("q")) }
        XCTAssertGreaterThan(seen.count, 40)
    }
    func testSchoolLifeActivitiesCliquesAndMore() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 15; g.c.ed.stage = "high"; g.c.fit = 95; g.c.st.charm = 95; g.c.st.energy = 100;
        XCTAssertEqual(g.T("SCHOOLX")["clubs"].array.count, 41); XCTAssertEqual(g.T("SCHOOLX")["cliques"].array.count, 8)
        XCTAssertNotNil(g.schoolAsk("club|chess").ask)
        XCTAssertTrue(g.schoolAct("join|chess").ok)
        XCTAssertEqual(g.c.ed.clubs ?? [], ["chess"])
        XCTAssertNotNil(g.schoolAsk("club|chess").ask)
        XCTAssertTrue(g.schoolAct("quit|chess").ok); XCTAssertTrue((g.c.ed.clubs ?? []).isEmpty)
        g.c.ed.clubs = ["chess", "debate"]
        XCTAssertFalse(g.schoolAct("join|robotics").ok)
        g.c.ed.clubs = ["honor"]; g.c.ed.clique = "nerds"; g.c.ed.priv = true; g.c.ed.grades = 50
        g.schoolYear()
        XCTAssertGreaterThanOrEqual(g.c.ed.grades, 57)
        XCTAssertNotNil(g.schoolAsk("change").ask); XCTAssertNotNil(g.schoolAsk("party").ask); XCTAssertNotNil(g.schoolAsk("dance").ask); XCTAssertNotNil(g.schoolAsk("nurse").ask)
        XCTAssertTrue(g.schoolAct("dance|friends").ok); XCTAssertFalse(g.schoolAct("dance|friends").ok)
        XCTAssertTrue(g.schoolAct("nurse|go").ok)
        g.c.ed.stage = "elementary"; g.c.age = 8
        XCTAssertNil(g.schoolAsk("party").ask); XCTAssertNotNil(g.schoolAsk("nurse").ask)
        g.c.ed.stage = "finished"; g.schoolYear()
        XCTAssertTrue((g.c.ed.clubs ?? []).isEmpty); XCTAssertNil(g.c.ed.clique)
    }
    func testChildActorPathway() throws {
        let g = try makeGame()
        g.newLife("Child","Actor","female",country:"United States")
        g.c.age = 5; g.s.pending = nil
        XCTAssertFalse(g.devChildActor().ok)
        g.c.age = 6
        XCTAssertTrue(g.devChildActor().ok)
        XCTAssertEqual(g.s.pending?.kind,"childactor")
        g.choose(0)
        XCTAssertTrue(g.childActorActive); XCTAssertTrue(g.parentSocial)
        XCTAssertEqual(g.c.actor?.skill,4)
        XCTAssertEqual(g.c.social.acc?.count,2)
        XCTAssertFalse(g.socJoin("tiktok").ok)
        XCTAssertFalse(g.actorAction("agent").ok)
        for age in 7...17 {
            g.c.age = age; g.c.yr = YearFlags()
            let cash = g.c.money, skill = g.c.actor?.skill ?? 0
            g.childActorYear()
            XCTAssertEqual(g.c.money-cash,g.actingPaid)
            XCTAssertGreaterThanOrEqual(g.c.actor?.skill ?? 0,skill+3)
            XCTAssertEqual(g.parentSocial,age<16)
        }
        let a = try XCTUnwrap(g.c.actor)
        for credit in a.credits {
            XCTAssertTrue(credit.child == true)
            XCTAssertEqual((credit.parentShare ?? 0)+credit.net,credit.rate)
            XCTAssertEqual(credit.net,jsRound(Double(credit.rate ?? 0)*0.3))
        }
        g.c.age = 18; g.childActorYear()
        XCTAssertFalse(g.childActorActive); XCTAssertNil(g.socialStop())
        XCTAssertEqual(g.c.actor?.credits,a.credits)
        XCTAssertEqual(g.c.actor?.skill,a.skill)
        if a.credits.count >= 3 { XCTAssertEqual(g.c.actor?.agent,0) }
        let saved = try JSONEncoder().encode(g.c)
        let decoded = try JSONDecoder().decode(Character.self,from:saved)
        XCTAssertEqual(decoded.actor,g.c.actor)
    }
    func testSchoolClubCareerSkills() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 11; g.c.ed.stage = "middle"
        XCTAssertTrue(g.schoolAct("join|drama").ok)
        XCTAssertTrue(g.schoolAct("join|coding").ok)
        XCTAssertFalse(g.schoolAct("join|band").ok)
        for age in 12...18 { g.c.age = age; g.ySchool() }
        XCTAssertEqual(g.c.actor?.skill, 42)
        XCTAssertEqual(g.c.actor?.credits.count, 0)
        XCTAssertEqual(g.c.skills["coding"], 42)
        XCTAssertEqual(g.c.ed.clubYears?["drama"], 7)
        XCTAssertEqual(g.c.ed.stage, "finished")
        let dev = try XCTUnwrap(g.jobs.first { $0.id == "software_dev" })
        XCTAssertEqual(g.clubCareerBonus(dev), 12)
        XCTAssertFalse(g.jobQualified(dev))
        g.c.age = 19; g.schoolYear()
        XCTAssertEqual(g.c.actor?.skill, 42)
        XCTAssertTrue((g.c.ed.clubs ?? []).isEmpty)
    }
    func testVacationDestinationBank() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 30; g.c.money = 1_000_000_000; g.c.city = "New York"
        XCTAssertGreaterThanOrEqual(g.T("DEST").array.count, 100)
        for n in ["Las Vegas", "New York", "Tokyo", "Paris", "Sydney", "Dubai"] { XCTAssertTrue(g.T("DEST").array.contains { $0[1].string.hasPrefix(n) }, n) }
        let a = g.tripSample()
        XCTAssertEqual(a.count, 8); XCTAssertEqual(Set(a).count, 8); XCTAssertFalse(a.contains("new_york"))
        var changed = 0; for _ in 0..<10 where g.tripSample() != a { changed += 1 }
        XCTAssertGreaterThanOrEqual(changed, 8)
        XCTAssertTrue(a.contains { (g.destOf($0)?.km ?? 9999) < 2500 })
        XCTAssertLessThan(try XCTUnwrap(g.destOf("boston")).km, 500); XCTAssertGreaterThan(try XCTUnwrap(g.destOf("tokyo")).km, 9000)
        XCTAssertGreaterThan(g.tripCost("vacation", "tokyo", "economy"), g.tripCost("vacation", "boston", "economy") + 500)
        XCTAssertGreaterThan(g.tripCost("vacation", "tokyo", "first"), g.tripCost("vacation", "tokyo", "economy") * 3)
        XCTAssertLessThan(g.tripCost("vacation", "tokyo", "budget"), g.tripCost("vacation", "tokyo", "economy"))
        g.c.city = "Tokyo"; XCTAssertLessThan(try XCTUnwrap(g.destOf("tokyo")).km, 50)
        g.c.city = "New York"
        let before = g.c.money, r = g.vacation("vacation|las_vegas|economy")
        XCTAssertTrue(r.ok); XCTAssertEqual(before - g.c.money, g.tripCost("vacation", "las_vegas", "economy"))
        XCTAssertGreaterThan(g.tripCost("vacation", "lisbon", "economy"), 0); XCTAssertNotNil(g.destOf("alps"))
    }
    func testPrivateJetVacation() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 40; g.c.money = 1_000_000_000
        var jet = GarageItem(kind: "plane", name: "Gulfstream G650ER", cost: 60_000_000, value: 60_000_000, cond: 90, bought: 35, up: 0.035, fix: 6000, dep: 0.04)
        jet.cls = "Jet"; g.c.garage = [jet]
        XCTAssertTrue(g.jetTrips.isEmpty)
        XCTAssertTrue(g.staffHire("pilot").ok)
        XCTAssertTrue(g.jetTrips.isEmpty)
        XCTAssertTrue(g.pilotTrain("Gulfstream G650ER").ok)
        XCTAssertEqual(g.jetTrips.count, 1)
        let O = try XCTUnwrap(g.destOf("lisbon")), km = Double(O.km), fee = Double(g.staffFee("pilot", jet))
        XCTAssertEqual(g.tripCost("vacation", "lisbon", "jet0"), jsRound(O.base * 2.2 / 10) * 10 + jsRound(2 * (120_000 * max(0.5, km / 2000) + fee * max(1, km / 4000))))
        XCTAssertEqual(g.tripCost("cruise", "fjords", "jet0"), 0)
        let before = g.c.money
        let r = g.vacation("vacation|lisbon|jet0")
        XCTAssertTrue(r.ok)
        XCTAssertTrue(r.m.contains("flew you there in your Gulfstream G650ER"))
        XCTAssertEqual(before - g.c.money, g.tripCost("vacation", "lisbon", "jet0"))
    }
    func testPilotCertificationCostsAndCrew() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 35; g.c.money = 1_000_000_000; g.c.lic["pilot"] = false; g.s.pending = nil
        func aircraft(_ name: String, _ kind: String = "plane") -> GarageItem {
            GarageItem(kind: kind, name: name, cost: 1_000_000, value: 1_000_000, cond: 100, bought: 35, up: 0.035, fix: 6000, dep: 0.04)
        }
        g.c.garage = [aircraft("Cessna 172 Skyhawk"), aircraft("Gulfstream G650ER"), aircraft("Robin Light Helicopter", "heli")]
        XCTAssertTrue(g.staffHire("pilot").ok)
        XCTAssertEqual(g.staffSalary("pilot"), 100_000)
        XCTAssertFalse(g.useGarage(1, withStaff: true).ok)
        XCTAssertTrue(g.pilotTrain("Cessna 172 Skyhawk").ok)
        XCTAssertFalse(g.pilotCertified("Gulfstream G650ER"))
        XCTAssertEqual(g.pilotTrainCosts("Gulfstream G650ER").total, 640_000)
        let pre = g.c.money
        XCTAssertTrue(g.pilotTrain("Gulfstream G650ER").ok)
        XCTAssertEqual(g.c.money, pre - 640_000)
        XCTAssertEqual(g.staffSalary("pilot"), 620_000)
        let light = g.pilotProfile("HondaJet Elite II")
        XCTAssertEqual(light.captain, 141000)
        XCTAssertEqual(light.firstOfficer, 0)
        XCTAssertEqual(light.salary, 195000)
        let heavy = g.pilotProfile("Gulfstream G650ER")
        XCTAssertEqual(heavy.crew, 2)
        XCTAssertEqual(heavy.captain, 350000)
        XCTAssertEqual(heavy.firstOfficer, 125000)
        XCTAssertEqual(heavy.captain + heavy.firstOfficer + heavy.overhead, 620000)
        XCTAssertFalse(g.pilotTrain("Gulfstream G650ER").ok)
        XCTAssertFalse(g.useGarage(2, withStaff: true).ok)
        XCTAssertTrue(g.staffFire("pilot").ok)
        XCTAssertTrue(g.staffHire("pilot", cert: "Robin Light Helicopter").ok)
        XCTAssertTrue(g.pilotCertified("Robin Light Helicopter"))
        XCTAssertFalse(g.pilotCertified("Gulfstream G650ER"))
    }

    func testCollectorCarValueAndMileage() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 35; g.c.license = true; g.c.money = 1_000_000_000; g.s.pending = nil
        let rare = Car(id: "x", name: "Collector", mood: 8, value: 100_000, cond: 100, tier: "sport", miles: 1_000)
        var regular = rare; regular.name = "Regular"; regular.tier = "low"; regular.mood = 0
        var luxury = rare; luxury.name = "Luxury"; luxury.tier = "high"; luxury.mood = 6
        var ordinaryLuxury = luxury; ordinaryLuxury.mood = 5
        var stored = rare; stored.stored = true
        var storedRegular = regular; storedRegular.stored = true
        XCTAssertTrue(g.collectorCar(rare)); XCTAssertTrue(g.collectorCar(luxury))
        XCTAssertFalse(g.collectorCar(regular)); XCTAssertFalse(g.collectorCar(ordinaryLuxury))
        XCTAssertEqual(g.carAnnualValue(stored, daily: false), 100_000)
        XCTAssertEqual(g.carAnnualValue(luxury, daily: false), 100_000)
        XCTAssertEqual(g.carAnnualValue(storedRegular, daily: false), 94_000)
        XCTAssertEqual(g.carAnnualValue(regular, daily: true), 88_000)
        XCTAssertEqual(g.carAnnualValue(rare, daily: true), 86_000)
        var highMiles = stored; highMiles.miles = 25_001
        XCTAssertEqual(g.carAnnualValue(highMiles, daily: false), 94_000)
        var poor = stored; poor.cond = 84
        XCTAssertEqual(g.carAnnualValue(poor, daily: false), 92_000)
        var legacy = rare; legacy.miles = nil; legacy.yrs0 = 3
        XCTAssertEqual(g.carMileage(legacy), 7500)
        let listing = try XCTUnwrap(g.stock("car_hi2").first)
        XCTAssertTrue(g.buyListing("car_hi2", listing.id, mortgage: false).ok)
        XCTAssertEqual(g.c.car?.miles, listing.miles)
        g.c.car = rare; g.c.parked = [stored, luxury, storedRegular]
        for _ in 0..<35 {
            g.s.pending = nil; g.c.money = 1_000_000_000
            for i in 0..<3 where g.c.parked![i].cond < 95 { XCTAssertTrue(g.maintainCar(i).ok) }
            if g.c.car!.cond < 95 { XCTAssertTrue(g.maintainCar().ok) }
            g.c.age += 1; g.yMoney()
            XCTAssertEqual(g.c.parked?[0].value, 100_000)
            XCTAssertEqual(g.c.parked?[1].value, 100_000)
            XCTAssertEqual(g.c.parked?[0].miles, 1_000)
            XCTAssertEqual(g.c.parked?[1].miles, 1_000)
        }
        XCTAssertLessThan(g.c.parked![2].value, 15_000)
        XCTAssertLessThan(g.c.car!.value, g.c.parked![2].value)
        XCTAssertTrue((281_000...421_000).contains(g.c.car!.miles!))
        g.s.pending = nil; g.c.money = 1_000_000_000
        XCTAssertTrue(g.recommissionCar(0).ok); XCTAssertTrue(g.useParked(0).ok)
        XCTAssertEqual(g.c.car?.miles, 1000)
        let saved = try JSONDecoder().decode(Car.self, from: JSONEncoder().encode(g.c.car!))
        XCTAssertEqual(saved.miles, 1000)
    }
    func testApprovedIconMappings() {
        XCTAssertEqual(Art.menuIcon("s:fame", "Fame"), "fame_star")
        XCTAssertEqual(Art.menuIcon("s:love", "Love"), "heart_pink")
        XCTAssertEqual(Art.menuIcon("a:meditate", "Yoga & Meditation"), "yoga")
        XCTAssertEqual(Art.menuIcon("a:journal", "Write in a Journal"), "journal")
        XCTAssertEqual(Art.menuIcon("a:gym", "Play Outside"), "hobby_sports")
        XCTAssertEqual(Art.menuIcon(nil, "Brand New Feature"), "star")
        XCTAssertEqual(Art.menuIcon(nil, "Brand New Feature", "home"), "house")
        XCTAssertEqual(Art.menuIcon(nil, "WON: Best Director"), "award_trophy"); XCTAssertEqual(Art.menuIcon(nil, "Sell the Company"), "sign_sale"); XCTAssertEqual(Art.menuIcon(nil, "Scarf"), "star")
        // Nothing may be blank: every picture the maps name is a file in the app.
        let dir = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent("TrueLife/Resources/Icons")
        let maps = [Art.menu, Art.row, Art.crime, Art.license, Art.job, Art.action, Art.actionKey, Art.club, Art.clique, Art.amenity, Art.gig, Art.tvGenre, Art.team, Art.franchise, Art.bike, Art.store, Art.variant, Art.symbol]
        for k in Set(maps.flatMap { $0.values } + Art.endorse + Art.word.map { $0.1 }) { XCTAssertTrue(FileManager.default.fileExists(atPath: dir.appendingPathComponent(k + ".png").path), k) }
        XCTAssertEqual(Art.tvArt("Crime", "Example"), "tv_crime")
        XCTAssertNotEqual(Art.tvArt("Comedy", "A"), Art.tvArt("Comedy", "B"))
        XCTAssertEqual(Art.club.count, 41)
        XCTAssertEqual(Art.clique.count, 8)
        XCTAssertEqual(Art.amenity.count, 15)
        XCTAssertEqual(Set(Art.team.values).count, 4)
    }

    func testArtIconsMatchTheThing() throws {
        XCTAssertEqual(Art.car(id: nil, name: "Ferrari 488", body: "Coupe", tier: "sport").hasPrefix("sport"), true)
        XCTAssertEqual(Art.car(id: nil, name: "Ford F-150", body: "Pickup Truck", tier: "low").hasPrefix("pickup"), true)
        XCTAssertTrue(["car_black", "car_black2"].contains(Art.car(id: nil, name: "Audi A8", body: "Sedan", tier: "high")))
        XCTAssertEqual(Art.home("castle"), "castle"); XCTAssertEqual(Art.home("fixer"), "house_fixer")
        XCTAssertEqual(Art.ride("plane", "Promo Blimp", "Blimp"), "blimp"); XCTAssertEqual(Art.ride("boat", "Yacht", "Yacht"), "yacht")
        XCTAssertEqual(Art.item("jewel", "Royal Tiara"), "crown"); XCTAssertEqual(Art.item("instr", "Drum Kit"), "club_band")
        let fm = FileManager.default
        let dir = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent("TrueLife/Resources/Icons")
        var names = Set(Art.menu.values)
        names.formUnion(["castle", "house_fixer", "blimp", "yacht", "crown", "medal", "cash", "sign_sold", "sign_sale", "gavel"])
        for n in names { XCTAssertTrue(fm.fileExists(atPath: dir.appendingPathComponent(n + ".png").path), "missing icon \(n)") }
        let g = try makeGame(); g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 30; g.c.license = true; g.c.money = 10_000_000; g.s.pending = nil
        let L = g.stock("car_hi2")[0]; let p = g.purchaseInfo("car_hi2", L.id)
        XCTAssertNotNil(p?.art)
        let r = g.buyListing("car_hi2", L.id, mortgage: false)
        XCTAssertEqual(r.modal?.art, p?.art)
    }
    func testPromotionPrompt() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 30; g.s.pending = nil
        g.c.job = Job(id: "x", titles: ["Analyst", "Senior Analyst", "Lead"], partTime: false, salary: 60000, emp: "Acme", sector: "office")
        g.c.job!.perf = 99; g.c.job!.yal = 5; g.c.job!.promo = 1
        let m = g.payModal("promo", g.c.job!, "Analyst", 50000)
        XCTAssertEqual(m.kicker, "Promotion")
        XCTAssertTrue(m.body.contains("+20%") && m.body.contains("Previous title: Analyst"))
        g.notices = []
        for _ in 0..<6 where g.notices.isEmpty { g.s.pending = nil; g.c.job?.perf = 99; g.c.job?.yal = 5; g.c.job?.promo = 1; g.ageUp() }
        XCTAssertFalse(g.notices.isEmpty, "yearly promotion should queue a prompt")
    }

    func testArrestThenLawyerThenPlea() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 30; g.c.money = 400_000; g.s.pending = nil
        g.startTrial("burglary", [4, 8], "You were arrested.")
        let a = try XCTUnwrap(g.s.pending)
        XCTAssertEqual(a.kind, "arrest"); XCTAssertEqual(a.choices.count, 4); XCTAssertEqual(a.meters?.first?.label, "Patience")
        g.choose(0)
        let l = try XCTUnwrap(g.s.pending)
        XCTAssertEqual(l.kind, "lawyer"); XCTAssertEqual(l.choices.count, 3); XCTAssertTrue(l.text.contains("felony"))
        let k = try XCTUnwrap(g.s.courtCase); XCTAssertEqual(k.fees[0], 0); XCTAssertTrue(k.fees[1] < k.fees[2])
        g.choose(2)
        XCTAssertEqual(g.s.pending?.kind, "plea"); XCTAssertEqual(g.s.courtCase?.law, 2); XCTAssertLessThan(g.c.money, 400_000)
        g.choose(0)
        XCTAssertNil(g.s.pending); XCTAssertNil(g.s.courtCase); XCTAssertNotNil(g.verdict)
        // Pleading guilty with a good lawyer: never more than the top of the range.
        if let t = g.c.prison?.total { XCTAssertLessThanOrEqual(t, 12) }
        // Teens go to court too; murder at 16 is tried as an adult.
        g.c.prison = nil; g.s.pending = nil; g.c.age = 15; g.startTrial("burglary", [1, 4], "x"); XCTAssertEqual(g.s.courtCase?.juv, true)
        g.s.pending = nil; g.c.age = 16; g.startTrial("murder", [15, 40], "x"); XCTAssertEqual(g.s.courtCase?.juv, false)
        // Running and getting caught adds a charge.
        var added = false
        for _ in 0..<60 where !added { g.s.pending = nil; g.c.fugitive = false; g.c.age = 30; g.startTrial("burglary", [4, 8], "x"); g.choose(3); added = g.s.courtCase?.charges.contains("evading arrest") ?? false }
        XCTAssertTrue(added)
    }

    func testHeadstoneFactsBadgeAndObituary() throws {
        let g = try makeGame()
        g.newLife("Ada", "Stone", "female", country: "United States")
        g.c.age = 84; g.s.peakNet = 3_000_000; g.s.pending = nil
        let p = Person(id: "lv1", first: "Max", last: "Hill", g: "male", rel: "partner", age: 80, close: 70)
        g.c.people.append(p); g.write("x")
        g.c.people.removeAll { $0.id == "lv1" }; g.write("y")
        g.die("heart failure")
        XCTAssertEqual(g.graveBadge?.name, "Millionaire")
        let f = Dictionary(uniqueKeysWithValues: g.graveFacts)
        XCTAssertEqual(f["Lovers"], "1"); XCTAssertNotNil(f["Residence"]); XCTAssertNotNil(f["Career"]); XCTAssertNotNil(f["Education"])
        let ob = g.obituary(); XCTAssertEqual(ob.count, 2); XCTAssertTrue(ob[0].contains("at the age of 84")); XCTAssertEqual(ob, g.obituary(), "stable across draws")
    }

    func testStolenCarsGoToYourVehicles() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        var got = false
        for _ in 0..<200 where !got {
            g.c.age = 25; g.c.prison = nil; g.c.fugitive = false; g.s.pending = nil; g.c.yr.uses = [:]; g.c.st.health = 90; g.c.car = nil; g.c.parked = nil
            let m0 = g.c.money, f = try XCTUnwrap(g.crimeForm("cartheft"))
            _ = g.crimeCommit(f, 0, [:])
            if let k = g.c.car { got = true; XCTAssertTrue(k.isStolen); XCTAssertEqual(k.name, f.targets[0].label); XCTAssertEqual(g.c.money, m0, "not sold right away") }
        }
        XCTAssertTrue(got)
        XCTAssertFalse(g.giftCar("nobody").ok)
        // Selling goes to a chop shop at about a quarter of the value (or a sting).
        var sold = 0, sting = 0
        for _ in 0..<200 {
            g.c.prison = nil; g.c.fugitive = false; g.s.pending = nil
            g.c.car = Car(id: "x", name: "2018 Test Car", mood: 3, value: 20000, cond: 70, stolen: true); g.c.parked = nil
            let m0 = g.c.money; _ = g.sellCar()
            if g.s.pending?.kind == "arrest" { sting += 1 } else if g.c.car == nil { sold += 1; XCTAssertTrue((4000...6000).contains(g.c.money - m0)) }
        }
        XCTAssertGreaterThan(sold, 150); XCTAssertGreaterThan(sting, 5)
    }

    func testCrimeFormsAndPrisonLife() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 25; g.s.pending = nil
        for id in ["pickpocket", "burglary", "shoplift", "cartheft", "bank", "murder"] {
            let f = try XCTUnwrap(g.crimeForm(id), id); XCTAssertFalse(f.targets.isEmpty, id)
            g.s.pending = nil; g.c.prison = nil; g.c.alive = true; g.c.fugitive = false
            XCTAssertFalse(g.crimeCommit(f, 0, [:]).m.isEmpty, id)
        }
        XCTAssertEqual(g.crimeForm("bank")?.extra.map { $0.key }, ["weapon", "disguise", "getaway"])
        g.s.pending = nil; g.s.courtCase = nil; g.c.alive = true; g.c.fugitive = false
        g.sendToPrison(6, "burglary")
        let pr = try XCTUnwrap(g.c.prison); XCTAssertNotNil(pr.name); XCTAssertNotNil(pr.sec)
        XCTAssertEqual(g.inmates().count, 10)
        XCTAssertTrue(g.prisonJob(0).ok); XCTAssertEqual(g.c.prison?.job, 0)
        g.c.prison?.respect = 100; XCTAssertTrue(g.joinGang(0).ok); XCTAssertEqual(g.c.prison?.gang, 0)
        XCTAssertTrue(g.inmateAct("i0", "talk").ok)
        for k in ["cry", "meditate", "infirmary", "yard", "library"] { XCTAssertTrue(g.prisonAct(k).ok, k) }
        XCTAssertNotNil(g.sentenceModal())
        XCTAssertTrue(g.inmates().allSatisfy { Game.inmateName($0).contains("\"\($0.nick)\"") && $0.last != nil })
        // Riots: a prompt with three ways and Never mind; a big riot extends the sentence, one try a year.
        g.c.yr.uses = [:]; XCTAssertTrue(g.riotPrompt().ok); XCTAssertEqual(g.s.pending?.kind, "riot"); XCTAssertEqual(g.s.pending?.choices.count, 4)
        g.choose(3); XCTAssertNil(g.s.pending); XCTAssertEqual(g.yrCount("riot"), 0)
        var extended = 0
        for _ in 0..<40 {
            g.c.fugitive = false; g.s.pending = nil; if g.c.prison == nil { g.sendToPrison(10, "murder") }
            g.c.prison?.respect = 100; for i in g.inmates().indices { g.c.prison!.inmates![i].close = 60 }
            g.c.yr.uses = [:]; let t = g.c.prison!.total; g.resolveRiot(2); if let p = g.c.prison, p.total > t { extended += 1 }
        }
        XCTAssertGreaterThan(extended, 25)
        XCTAssertFalse(g.riotPrompt().ok, "one riot a year")
        g.c.fugitive = false; if g.c.prison == nil { g.sendToPrison(5, "theft") }
        let second = g.inmates()[1]; g.inmateAct(second.id, "attack"); XCTAssertEqual(g.s.fight?.foe, second.nick)
        let end = try XCTUnwrap(g.fightMove("basic|Punch")); XCTAssertFalse(end.text.isEmpty); XCTAssertNil(g.c.prison?.foe)
    }

    func testPerformanceDrivesPromotionFiringAndDiscipline() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 30
        func mk(_ perf: Int, _ sector: String) { g.s.pending = nil; g.c.alive = true; var j = Job(id: "x", titles: ["A", "B", "C"], partTime: false, salary: 60000, emp: "Acme", sector: sector); j.level = 1; j.perf = perf; j.yal = 3; g.c.job = j }
        var fired = 0, raised = 0, promoted = 0, demoted = 0, discharged = 0
        for _ in 0..<200 {
            mk(20, "office"); g.yWork(); if g.c.job == nil { fired += 1 }
            mk(92, "office"); let s0 = g.c.job!.salary; g.c.job!.perf = 92; g.yWork(); if let j = g.c.job, j.salary > s0 { raised += 1; if j.level > 1 { promoted += 1 } }
            mk(20, "military"); g.c.job!.low = 2; g.yWork(); if let j = g.c.job, j.level < 1 { demoted += 1 }
            mk(20, "military"); g.c.job!.level = 0; g.c.job!.low = 2; g.yWork(); if g.c.job == nil { discharged += 1 }
        }
        XCTAssertGreaterThan(fired, 10); XCTAssertEqual(raised, 200); XCTAssertGreaterThan(promoted, 20)
        XCTAssertEqual(demoted, 200); XCTAssertEqual(discharged, 200)
    }

    func testEscapeLimitsAndRecaptureKeepsSentence() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 30; g.s.pending = nil
        g.sendToPrison(6, "burglary")
        // Only one escape attempt per year.
        var tried = 0
        for _ in 0..<5 { if g.c.prison != nil { let r = g.prisonAct("escape"); if r.ok { tried += 1 } } }
        XCTAssertLessThanOrEqual(tried, 1)
        // After escaping, giving yourself up resumes the old sentence plus extra time.
        g.c.prison = Prison(total: 9, left: 7, served: 2, crime: "burglary"); g.c.escLeft = 7; g.c.escCrime = "burglary"
        g.c.prison = nil; g.c.fugitive = true
        _ = g.surrender()
        let p = try XCTUnwrap(g.c.prison)
        XCTAssertGreaterThanOrEqual(p.total, 8, "should serve the 7 remaining years plus extra")
        XCTAssertTrue(p.crime.contains("burglary"))
    }

    func testSchoolClassmatesFacultyAndEasierAdmission() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.s.pending = nil; g.c.age = 18; g.c.ed.stage = "finished"; g.c.ed.diploma = true; g.c.st.smarts = 40; g.c.ed.grades = 60
        var accepted = 0
        for _ in 0..<20 { g.c.ed.stage = "finished"; g.c.ed.program = nil; g.c.job = nil; g.s.pending = nil; _ = g.enrollProgram("university", major: "Business"); if g.c.ed.stage == "college" { accepted += 1 } }
        XCTAssertGreaterThan(accepted, 8, "a 40-smarts applicant should usually get in")
        g.c.ed.stage = "college"; g.c.ed.program = "university"; g.c.ed.school = "Test U"; g.c.ed.mates = nil; g.c.ed.staff = nil
        let sp = g.schoolPeople()
        XCTAssertEqual(sp.mates.count, 8)
        XCTAssertEqual(sp.staff.first?.occ, "Dean")
        let dean = try XCTUnwrap(sp.staff.first)
        XCTAssertTrue(g.schoolActions(dean).contains("reportteacher"))
        XCTAssertFalse(g.schoolActions(dean).contains("flirt"))
        g.c.st.energy = 100; g.s.pending = nil
        XCTAssertTrue(g.interact("compliment", dean.id).ok)
        for _ in 0..<3 { g.s.pending = nil; g.c.st.energy = 100; g.ageUp() }
        XCTAssertTrue(g.c.alive)
    }

    func testAdoptionLetsYouPickTheChild() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.s.pending = nil; g.c.age = 30; g.c.money = 100000; g.c.st.energy = 100
        XCTAssertNil(g.adoptStop())
        let offers = g.adoptOffers()
        XCTAssertGreaterThanOrEqual(offers.count, 4)
        XCTAssertTrue(g.runActivity("adopt", "99").ok == false, "must pick a listed child")
        var got: Person?
        for _ in 0..<12 where got == nil {
            g.c.yr.baby = false; g.c.money = 100000; g.s.pending = nil; g.c.st.energy = 100
            let o = g.adoptOffers(); let pick = o[1]
            _ = g.runActivity("adopt", "1")
            got = g.c.people.first { $0.rel == "child" && $0.first == pick.first && $0.age == pick.age }
        }
        XCTAssertNotNil(got, "the chosen child should join the family")
    }

    func testCollegeGraduationPromptsWithDegree() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 21; g.c.ed.diploma = true; g.c.ed.stage = "college"; g.c.ed.program = "university"; g.c.ed.school = "Test U"; g.c.ed.major = "Business"
        g.c.ed.years = 4; g.c.ed.year = 3; g.c.ed.grades = 80; g.s.pending = nil
        g.finishProgram()
        let p = try XCTUnwrap(g.s.pending)
        XCTAssertEqual(p.id, "gradc")
        XCTAssertTrue(p.text.contains("Business"))
        XCTAssertEqual(p.choices.count, 3)
        g.choose(1)
        XCTAssertNil(g.s.pending)
    }

    func testPropertyManager() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.s.pending = nil; g.c.age = 35; g.c.money = 90_000_000; g.c.st.energy = 100
        g.c.home = Home(type: "colonial", value: 400000, name: "Colonial", addr: "1 Home St", beds: 3, baths: 2, cond: 80)
        g.c.props = (0..<2).map { Home(type: "condo", value: 250000, name: "Condo", addr: "\($0) Lake Ave", beds: 2, baths: 1, cond: 70, rented: false) }
        XCTAssertEqual(g.pmCands().count, 3); XCTAssertEqual(g.pmAsk("pmhire", "1").ask?.buttons.count, 1)
        _ = g.pmHire("1"); XCTAssertEqual(g.c.pm?.tag, "Professional")
        let f2 = g.pmFee(0, g.c.pm!); g.c.props.append(g.c.props[0]); let f3 = g.pmFee(0, g.c.pm!)
        XCTAssertGreaterThan(f3, f2); XCTAssertEqual(f3 * 2, f2 * 3)
        g.c.props.removeLast()
        for _ in 0..<6 { g.s.pending = nil; g.s.pq = nil; g.c.st.energy = 100; g.c.money = max(g.c.money, 90_000_000); g.ageUp() }
        XCTAssertGreaterThanOrEqual(g.c.props.filter { $0.tn != nil }.count, 1)
        XCTAssertNotNil(g.c.pm)
        _ = g.propAct("pmcrset|700"); _ = g.propAct("pmmkset|10"); XCTAssertEqual(g.pmTerms.minCr, 700); XCTAssertEqual(g.pmTerms.markup, 10)
        XCTAssertEqual(g.pmAsk("pmcr", "0").ask?.buttons.count, 6); XCTAssertEqual(g.pmAsk("pmmk", "0").ask?.buttons.count, 7)
        XCTAssertFalse(g.pmTerms.auto); _ = g.propAct("pmauto|0"); XCTAssertTrue(g.pmTerms.auto)
        for q in g.c.props.indices { g.c.props[q].tn = nil; g.c.props[q].rented = false }
        for _ in 0..<10 { g.s.pending = nil; g.s.pq = nil; g.c.st.energy = 100; g.c.money = max(g.c.money, 90_000_000); g.ageUp() }
        for q in g.c.props { if let t = q.tn { XCTAssertGreaterThanOrEqual(t.cr, 700) } }
        let m0 = PropManager(name: "T", tag: "Professional", lvl: 2, pct: 9, skill: 75, since: 35)
        var tt = g.c.props[0].tn ?? Tenant(p: g.mkPerson("tenant", nil, 30, nil, 30), rent: 1000)
        tt.rent = 1000; tt.late = false; tt.term = 3; tt.inc = 0
        tt.sat = 50; XCTAssertNil(g.pmRaise(tt, m0, 1500))
        tt.sat = 85; tt.late = true; XCTAssertNil(g.pmRaise(tt, m0, 1500)); tt.late = false
        tt.inc = 20000; XCTAssertNil(g.pmRaise(tt, m0, 1500)); tt.inc = 0
        tt.sat = 65; tt.term = 1; XCTAssertNil(g.pmRaise(tt, m0, 1500)); tt.term = 3
        tt.sat = 85; let d = g.pmRaise(tt, m0, 1500)!; XCTAssertTrue(d.rent > 1000 && d.rent < 1500 && 85 - d.hit >= 55)
        g.s.pending = nil; g.s.pq = nil; g.c.st.energy = 100; _ = g.pmFire(); XCTAssertNil(g.c.pm)
    }
    func testEmployeeActionSummary() throws {
        let g = try makeGame()
        let list = ["Siti Koh scheduled 18 posts across your social media accounts.", "Aisyah Chua found a tenant for 1 A St: Bo Li at $9 a month.", "Aisyah Chua inspected 1 A St and found no damage.", "Aisyah Chua inspected 2 B St and found no damage.", "Aisyah Chua found damage at 3 C St and had it fixed. Al paid for it.", "Daniel Ong serviced your car for $4."]
        let r = g.summarizeEmployeeActions(list).components(separatedBy: "\u{1}")
        XCTAssertEqual(r.count, 2); XCTAssertEqual(r[1].split(separator: "\n").count, 6)
        let head = r[0].split(separator: "\n").map(String.init)
        XCTAssertEqual(head.count, 3); XCTAssertEqual(head[0], "Siti Koh: 18 posts scheduled")
        XCTAssertTrue(head[1].hasPrefix("Aisyah Chua: 1 tenant found")); XCTAssertTrue(head[1].contains("3 inspections")); XCTAssertEqual(head[2], "Daniel Ong: 1 car service")
    }
    func testTenantRightsAndInspectionNotice() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.s.pending = nil; g.c.age = 35; g.c.money = 5_000_000; g.c.st.energy = 100
        g.c.home = Home(type: "colonial", value: 400000, name: "Colonial", addr: "1 Home St", beds: 3, baths: 2, cond: 80)
        g.c.props = [Home(type: "ranch", value: 300000, name: "Ranch", addr: "7 Old Rd", beds: 3, baths: 2, cond: 60)]
        g.ensureTenantPublic(0); XCTAssertNotNil(g.c.props[0].tn)
        for k in ["party", "renov", "sell", "live"] { XCTAssertEqual(g.propAsk(k, "0").ok, false, k); XCTAssertEqual(g.propAct(k + "|0").ok, false, k) }
        XCTAssertEqual(g.giftProp("0", "x").ok, false); XCTAssertEqual(g.c.props.count, 1)
        let r = g.inspectProp("0"); XCTAssertEqual(r.ask?.buttons.count, 4)
        g.c.props[0].tn!.depHeld = 2000
        var found = false
        for _ in 0..<60 where !found {
            g.s.pending = nil; g.s.pq = nil; g.c.props[0].insp = nil; g.c.st.energy = 100
            _ = g.inspectProp("0", days: 0)
            if let pd = g.s.pending, pd.kind == "inspdmg" { found = true; XCTAssertEqual(pd.choices.count, 5); g.s.pending = pd; g.choose(4); XCTAssertNil(g.s.pending) }
        }
        XCTAssertTrue(found)
    }
    func testRentalListingsTenantsAndMaintenance() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.s.pending = nil; g.c.age = 35; g.c.money = 5_000_000; g.c.st.energy = 100
        g.c.home = Home(type: "colonial", value: 400000, name: "Colonial", addr: "1 Home St", beds: 3, baths: 2, cond: 80)
        g.c.props = [Home(type: "villa", value: 12_979_000, name: "Villa", addr: "4646 E Castle Rd", beds: 5, baths: 7, cond: 70, rented: false),
                     Home(type: "ranch", value: 300000, name: "Ranch", addr: "7 Old Rd", beds: 3, baths: 2, cond: 60)]
        XCTAssertGreaterThan(g.marketRent(g.c.props[0]), g.marketRent(g.c.props[1]) * 20)
        g.ensureTenantPublic(1); XCTAssertNotNil(g.c.props[1].tn); XCTAssertEqual(g.rentOf(g.c.props[1]), g.c.props[1].tn!.rent * 12)
        XCTAssertNil(g.listingStop("0"))
        var L = g.listingState("0"); L.dep = "2"
        g.c.props[0].listYr = g.c.age; g.c.props[0].listN = 5
        let quiet = g.postListing(L); XCTAssertFalse(quiet.ok); XCTAssertEqual(quiet.modal?.title, "Market Is Quiet")
        g.c.props[0].listN = 0
        XCTAssertGreaterThan(g.listingChance(g.c.props[0], L), 0.5)
        var tries = 0
        while g.c.props[0].tn == nil && tries < 12 {
            g.s.pending = nil; g.c.st.energy = 100; g.c.props[0].listN = 0; _ = g.postListing(L); tries += 1
            if g.s.rent != nil {
                XCTAssertTrue(g.rentChoose("check").ok); XCTAssertEqual(g.s.rent?.checked, true)
                XCTAssertGreaterThanOrEqual(g.s.rent!.c.cr, 300)
                XCTAssertTrue(g.rentChoose("next").ok); XCTAssertEqual(g.s.rent?.n, 2)
                g.s.pending = nil; g.c.st.energy = 100
                _ = g.rentChoose("approve"); XCTAssertNil(g.s.rent)
            }
        }
        let t = try XCTUnwrap(g.c.props[0].tn)
        XCTAssertEqual(t.depHeld, 2 * L.rent)
        XCTAssertEqual(g.rentOf(g.c.props[0]), L.rent * 12)
        XCTAssertNotNil(g.listingStop("0"), "already rented")
        XCTAssertTrue(g.leaseInfo("0").ok)
        g.s.pending = nil; g.c.st.energy = 100
        XCTAssertTrue(g.maintain("0").ok)
        XCTAssertTrue(g.interact("compliment", t.p.id).ok)
        g.s.pending = nil; g.c.st.energy = 100
        _ = g.interact("evict", t.p.id)
        XCTAssertNil(g.c.props[0].tn); XCTAssertEqual(g.rentOf(g.c.props[0]), 0)
        for _ in 0..<6 { g.s.pending = nil; g.c.st.energy = 100; g.c.st.health = 100; g.c.conds = []; g.c.money = max(g.c.money, 1_000_000); g.ageUp() }
        XCTAssertTrue(g.c.alive)
    }

    func testTenantEventsOnlyForLandlords() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.s.pending = nil; g.c.age = 35; g.c.money = 5_000_000
        g.c.props = [Home(type: "ranch", value: 300000, name: "Ranch", addr: "7 Old Rd", beds: 3, baths: 2, cond: 60, rented: false)]
        for _ in 0..<300 { g.s.pending = nil; g.rollTenantEvent(); XCTAssertNil(g.s.pending, "no tenant, no landlord events") }
        g.c.props = [Home(type: "ranch", value: 300000, name: "Ranch", addr: "7 Old Rd", beds: 3, baths: 2, cond: 60)]
        g.ensureTenantPublic(0)
        var fired = 0
        for _ in 0..<200 {
            g.s.pending = nil; g.rollTenantEvent()
            if let p = g.s.pending, p.kind == "tenant" {
                fired += 1; XCTAssertGreaterThanOrEqual(p.choices.count, 2)
                g.choose(0)
                if g.c.props.isEmpty { g.c.props = [Home(type: "ranch", value: 300000, name: "Ranch", addr: "7 Old Rd", beds: 3, baths: 2, cond: 60)]; g.ensureTenantPublic(0) }
                if g.c.props[0].tn == nil { g.c.props[0].rented = nil; g.ensureTenantPublic(0) }
            }
        }
        XCTAssertGreaterThan(fired, 20)
    }

    func testRandomNamesMatchCountry() throws {
        let g = try makeGame()
        let names = g.T("NAMES")
        for country in ["Japan", "Mexico", "Nigeria", "Germany", "South Korea"] {
            for _ in 0..<15 {
                g.newLife(nil, nil, nil, country: country)
                let N = names[country]
                XCTAssertTrue(N["l"].strings.contains(g.c.last), "\(country) surname \(g.c.last)")
                XCTAssertTrue((N["m"].strings + N["f"].strings).contains(g.c.first), "\(country) first \(g.c.first)")
                for p in g.c.people { XCTAssertTrue((N["m"].strings + N["f"].strings).contains(p.first), "\(country) relative \(p.first)") }
            }
        }
        var f = g.rollSetup(); f.country = "Japan"; f.gender = "female"; g.rematchNames(&f)
        XCTAssertTrue((names["Japan"]["f"].strings).contains(f.first))
        f.first = "Zed"; f.country = "Mexico"; g.rematchNames(&f)
        XCTAssertEqual(f.first, "Zed", "a name the player typed is never replaced")
    }

    func testRentalUpkeepAndLeaseExpiryCashFlow() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "Singapore")
        g.c.age = 35; g.c.money = 90_000_000
        XCTAssertEqual(g.upkeepOf(Home(type: "villa", value: 100_000, cond: 100)), 80)
        XCTAssertEqual(g.upkeepOf(Home(type: "villa", value: 1_000_000, cond: 80)), 1_040)
        XCTAssertEqual(g.upkeepOf(Home(type: "villa", value: 100_000, cond: 0)), 200)
        var departed = 0
        for seed in 1...100 {
            g.s.rng = Mulberry(seed: UInt32(seed))
            g.s.pending = nil
            g.c.props = [Home(type: "villa", value: 16_800_000, name: "Villa", addr: "7 Old Rd", beds: 3, baths: 2, cond: 80)]
            g.ensureTenantPublic(0)
            guard var t = g.c.props[0].tn else { XCTFail("Tenant missing"); return }
            t.term = 1; t.sat = 90; t.p.close = 90; t.cr = 800; t.crim = 0
            t.pet = "none"; t.inc = t.rent * 30; t.depHeld = 0
            g.c.props[0].tn = t
            XCTAssertEqual(g.tickRental(0), t.rent * 12)
            if g.c.props[0].tn == nil { departed += 1 }
        }
        XCTAssertGreaterThan(departed, 0)
        g.c.props = [Home(type: "villa", value: 1_000_000, name: "Villa", addr: "8 Old Rd", cond: 80)]
        g.ensureTenantPublic(0)
        guard var old = g.c.props[0].tn else { XCTFail("Tenant missing"); return }
        old.rentBalance = nil; old.rent = 6_500; old.inc = 195_000; old.depHeld = 6_500
        old.sat = 90; old.p.close = 90; old.cr = 800; old.crim = 0; old.term = 3; old.pet = "none"
        g.c.props[0].tn = old
        XCTAssertEqual(g.tickRental(0), 120_000)
        XCTAssertEqual(g.tickRental(0), 120_000)
        XCTAssertEqual(g.c.props[0].tn?.rent, 10_000)
        XCTAssertEqual(g.c.props[0].tn?.depHeld, 6_500)
        g.c.props = [Home(type: "villa", value: 1_000_000, cond: 80, rented: false)]
        XCTAssertEqual(g.tickRental(0), 0)
    }

    func testPortfolioReportKidEventsAndLateRent() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.s.pending = nil; g.c.age = 35; g.c.money = 5_000_000
        g.c.props = [Home(type: "ranch", value: 300000, name: "Ranch", addr: "7 Old Rd", beds: 3, baths: 2, cond: 60)]
        g.ensureTenantPublic(0)
        g.notices = []; g.s.pending = nil; g.ageUp()
        let rep = g.notices.first { $0.title == "Real Estate Portfolio" }
        XCTAssertNotNil(rep, "every year a landlord gets the portfolio report")
        XCTAssertEqual(rep?.rows.count, 4)
        XCTAssertGreaterThanOrEqual(rep?.meters.count ?? 0, 1)
        g.c.props = [Home(type: "ranch", value: 300000, name: "Ranch", addr: "7 Old Rd", beds: 3, baths: 2, cond: 60)]
        g.c.props[0].rented = false
        g.notices = []; g.s.pending = nil; g.ageUp()
        XCTAssertNil(g.notices.first { $0.title == "Real Estate Portfolio" }, "owning empty houses doesn't bring the report")
        var k = g.mkPerson("child", nil, 9, "X", 60); k.close = 60; g.c.people.append(k)
        var kidFired = 0, mumps = false
        for _ in 0..<400 {
            g.s.pending = nil; g.rollKidEvent()
            if let p = g.s.pending, p.kind == "kid" {
                kidFired += 1; XCTAssertNotNil(p.who)
                if p.title == "Mumps" { mumps = true }
                g.choose(0)
            }
        }
        XCTAssertGreaterThan(kidFired, 60); XCTAssertTrue(mumps)
        var late = 0
        for _ in 0..<600 {
            g.s.pending = nil; if g.c.props[0].tn == nil { g.c.props[0].rented = nil; g.ensureTenantPublic(0) }
            g.rollTenantEvent()
            if let p = g.s.pending, p.owed != nil { late += 1; XCTAssertEqual(p.rows?.count, 2); XCTAssertEqual(p.title, "Late Rent") }
        }
        XCTAssertGreaterThan(late, 0)
    }

    func testParentsRewardNewDriversByWealth() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        var results: [String: [Int]] = [:]
        for w in ["poor", "middle", "rich"] {
            var vals: [Int] = []
            for _ in 0..<300 {
                g.c.wealth = w; g.c.age = 17; g.c.car = nil; g.c.parked = nil; g.s.pending = nil
                for k in g.c.people.indices where g.c.people[k].rel == "mother" || g.c.people[k].rel == "father" { g.c.people[k].alive = true; g.c.people[k].close = 70 }
                g.parentCarGift()
                if let p = g.s.pending, p.kind == "cargift", let car = p.gift { vals.append(car.value); g.choose(0); XCTAssertNotNil(g.c.car) }
            }
            results[w] = vals
        }
        let avg: ([Int]) -> Double = { $0.isEmpty ? 0 : Double($0.reduce(0, +)) / Double($0.count) }
        XCTAssertLessThan(results["poor"]!.count, results["rich"]!.count)
        XCTAssertLessThan(avg(results["poor"]!), avg(results["middle"]!))
        XCTAssertLessThan(avg(results["middle"]!), avg(results["rich"]!))
        XCTAssertLessThan(results["poor"]!.count, 150, "not every life gets a car")
        g.c.wealth = "rich"; g.c.age = 30; g.s.pending = nil; g.parentCarGift(); XCTAssertNil(g.s.pending, "only young drivers")
    }

    func testPetsMarketBuyAndRelationships() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 30; g.c.money = 5_000_000; g.s.pending = nil
        let M = g.petMarket()
        XCTAssertEqual(M.shelter.count, 8); XCTAssertEqual(M.catList.count, 10); XCTAssertEqual(M.dogList.count, 12)
        XCTAssertNotNil(M.exotic); XCTAssertFalse(M.horse.isEmpty)
        let L = M.shelter[0]
        XCTAssertNotNil(g.petInfo(L.id)?.meters.count == 4 ? 1 : nil)
        let before = g.c.money
        let r = g.petBuy(L.id)
        XCTAssertTrue(r.ok, r.m)
        XCTAssertEqual(g.pets.count, 1)
        XCTAssertEqual(g.c.money, before - L.price)
        XCTAssertFalse(g.allListings().contains { $0.id == L.id }, "bought listing is gone")
        XCTAssertTrue(g.pets[0].breed == L.breed && g.pets[0].rel == "pet")
        XCTAssertFalse(g.petAgeLabel(g.pets[0]).isEmpty)
        XCTAssertEqual(g.petArt("dog", "Beagle"), "beagle"); XCTAssertEqual(g.petArt("horse", "American Quarter Horse"), "quarter_horse"); XCTAssertEqual(g.petArt("dog", "Unknown Hound"), "dog")
        // exotic + horse
        XCTAssertTrue(g.petBuy(g.petMarket().exotic!.id).ok)
        XCTAssertTrue(g.petBuy(g.petMarket().horse[0].id).ok)
        // a child must beg
        g.c.people.removeAll { $0.rel == "pet" }; g.c.age = 9; g.c.petBeg = nil; g.c.petMkt = nil
        let kidL = g.petMarket().shelter[0]
        let m0 = g.c.money
        _ = g.petBuy(kidL.id)
        XCTAssertEqual(g.c.money, m0, "parents pay, not the kid")
        g.c.petMkt = nil; XCTAssertFalse(g.petBuy(g.petMarket().exotic!.id).ok, "kids can't buy exotics")
        // event-added pet gets a breed
        g.c.people.removeAll { $0.rel == "pet" }
        let ev = g.mkPet("dog"); XCTAssertNotNil(ev.breed); XCTAssertNotNil(ev.color)
        // yearly pet cost scales with the animal
        g.c.people.append(g.mkPet("horse")); g.c.people.append(g.mkPet("fish"))
        XCTAssertEqual(g.pets.reduce(0) { $0 + ($1.mo ?? 65) * 12 }, (450 + 6) * 12)
    }

    func testResumeHistoryAndUnlicensedDriving() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 30; g.c.ed.stage = "finished"; g.c.ed.diploma = true
        g.c.job = Job(id: "x", titles: ["Clerk"], partTime: false, salary: 30000, emp: "Acme", sector: "office")
        g.c.job!.since = 22; g.endJob()
        g.c.job = Job(id: "y", titles: ["Barista"], partTime: false, salary: 20000, emp: "Beans", sector: "food")
        g.c.job!.since = 25
        g.logCrime("shoplifting"); g.crimeResult("Probation")
        let r = g.resume
        XCTAssertEqual(r.work.count, 2); XCTAssertEqual(r.work[1].0, "Clerk")
        XCTAssertEqual(r.crime.first?.0, "Shoplifting"); XCTAssertTrue(r.crime.first?.1.contains("Probation") ?? false)
        XCTAssertFalse(r.education.isEmpty)
        g.c.license = false; g.c.money = 50000; g.c.car = nil
        g.c.car = Car(id: "beater", name: "Beater", mood: 1, value: 3000, cond: 80)
        var arrested = false
        for _ in 0..<80 { g.c.yr.uses = [:]; g.c.st.energy = 100; g.s.pending = nil; _ = g.driveCar(); if g.s.pending?.kind == "arrest" { arrested = true; break } }
        XCTAssertTrue(arrested)
    }
    func testJobsFavorWhatYouStudied() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 26; g.c.ed.stage = "finished"; g.c.ed.diploma = true
        g.c.ed.degrees = [Degree(id: "bachelor", name: "Bachelor's degree", field: "Criminal Justice", level: 3)]; g.c.ed.degree = "Criminal Justice"
        g.c.yr.list = nil
        let L = g.listings(partTime: false)
        let fits = L.filter { g.studyFits($0) }
        XCTAssertGreaterThanOrEqual(fits.count, 4)
        XCTAssertTrue(L.contains { $0.id == "investigator" })
    }
    func testTeenPaysOrAsksParents() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 15; g.c.money = 100; g.s.pending = nil; g.c.st.energy = 100
        var r = g.runActivity("movies", "comedy")
        XCTAssertEqual(r.ask?.title, "Pay Up"); XCTAssertEqual(r.ask?.buttons.map { $0.1 }, ["pay", "ask", "cancel"])
        r = g.runActivity("movies", "comedy", kidPay: "pay")
        XCTAssertTrue(r.ok); XCTAssertEqual(g.c.money, 85)
        g.c.money = 3; g.c.yr.uses = [:]
        r = g.runActivity("movies", "drama")
        XCTAssertEqual(r.ask?.title, "You're Broke"); XCTAssertEqual(r.ask?.buttons.count, 2)
        var yes = 0
        for _ in 0..<200 {
            g.c.money = 3; g.c.yr.uses = [:]; g.s.pending = nil
            let q = g.runActivity("concert", nil, kidPay: "ask")
            if q.ok && q.m.hasPrefix("Your parents covered it") { yes += 1 }
            XCTAssertEqual(g.c.money, 3, "parents pay, the kid's wallet doesn't move")
        }
        XCTAssertTrue(yes > 60 && yes < 140, "about 50/50, got \(yes)")
        g.c.age = 20; g.c.yr.uses = [:]; g.s.pending = nil
        XCTAssertNil(g.runActivity("movies", "comedy").ask, "adults just pay")
    }

    func testCountryEconomyAndLaws() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States"); g.c.age = 40
        let us = g.taxOn(80000)
        g.c.country = "Japan"; g.c.city = g.T("COUNTRIES")["Japan"].strings[0]
        XCTAssertNotEqual(g.taxOn(80000), us, "tax differs by country")
        XCTAssertEqual(g.drinkAge, 20)
        g.c.age = 19; g.c.money = 1000
        XCTAssertFalse(g.gamble("fights", 100).ok)
        g.c.country = "United States"; g.c.city = g.T("COUNTRIES")["United States"].strings[0]
        XCTAssertEqual(g.drinkAge, 21)
        let rentUS = g.T("HOMES")["studio"]["rent"].double
        g.c.country = "Japan"; g.c.city = g.T("COUNTRIES")["Japan"].strings[0]
        let rentCH = g.T("HOMES")["studio"]["rent"].double
        XCTAssertNotEqual(rentUS, rentCH, "cost of living differs")
        g.c.country = "United Arab Emirates"; g.c.city = g.T("COUNTRIES")["United Arab Emirates"].strings[0]
        g.c.age = 40; g.c.money = 1000
        XCTAssertFalse(g.casinoOpen("blackjack").ok, "gambling is illegal there")
        XCTAssertTrue(g.countryFacts.count > 3)
    }

    func testVisasAndDualCitizenship() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "India")
        g.c.age = 30; g.c.home = Home.simple("studio"); g.c.ed.degrees = [Degree(id: "b", name: "BA", field: "Business", level: 4)]
        XCTAssertEqual(g.citizens, ["India"])
        XCTAssertTrue(g.visaKinds("Germany").contains("student")); XCTAssertEqual(g.visaKinds("Nigeria"), ["perm"])
        var moved = false
        for _ in 0..<40 where !moved { g.s.pending = nil; g.c.prison = nil; g.c.fugitive = false; g.c.money = 500_000; moved = g.emigrate("Germany", "student").ok }
        XCTAssertTrue(moved); XCTAssertEqual(g.c.country, "Germany"); XCTAssertEqual(g.c.visa?.kind, "student"); XCTAssertEqual(g.c.visa?.left, 4)
        XCTAssertEqual(g.citizens, ["India"])
        for _ in 0..<3 { g.s.pending = nil; g.s.pq = []; g.c.alive = true; g.c.prison = nil; g.c.st["health"] = 90; g.c.conds = []; g.ageUp() }
        XCTAssertTrue(([g.s.pending].compactMap { $0 } + (g.s.pq ?? [])).contains { $0.id == "citizen" })
        // Another prompt in the same year can't swallow the warning.
        g.c.visa?.left = 2; g.c.visa?.asked = false; g.s.pq = []; g.s.pending = Pending(kind: "x", id: "x", title: "", cat: "", text: "", choices: []); g.yVisa()
        XCTAssertEqual(g.s.pq?.first?.id, "citizen"); g.s.pending = g.s.pq?.first; g.s.pq = []
        g.c.money = 500_000
        var tries = 0
        while g.c.visa != nil && tries < 30 { tries += 1; if g.s.pending == nil { g.s.pending = Pending(kind: "visa", id: "citizen", title: "", cat: "", text: "", choices: []) }; g.c.money = 500_000; g.choose(0); if g.c.visa != nil { g.c.visa!.left = 1 } }
        XCTAssertEqual(g.citizens, ["India", "Germany"])
        // deportation
        g.c.country = "India"; g.c.cit = ["India"]
        g.c.visa = Visa(kind: "work", dest: "Canada", home: "India", homeCity: "Jaipur", left: 1, total: 3, asked: true); g.c.country = "Canada"
        g.s.pending = nil; g.c.alive = true; g.ageUp()
        XCTAssertEqual(g.c.country, "India"); XCTAssertNil(g.c.visa)
        // permanent move keeps the old citizenship; citizens move free
        g.c.money = 500_000; g.c.age = 30; g.c.prison = nil; g.c.fugitive = false
        var ok = false
        for _ in 0..<40 where !ok { g.s.pending = nil; g.c.money = 500_000; ok = g.emigrate("Australia", "perm").ok }
        XCTAssertEqual(Set(g.citizens), ["India", "Australia"])
        g.c.money = 0; XCTAssertTrue(g.emigrate("India").ok)
    }

    func testCasinoMiniGames() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States"); g.c.age = 30
        func play(_ game: String, _ step: () -> Void) {
            g.c.money = 1_000_000; g.s.pending = nil; g.c.prison = nil
            XCTAssertTrue(g.casinoOpen(game).ok, game)
            XCTAssertNil(g.casinoBet(100))
            var n = 0
            while g.casino?.phase != "done" && n < 30 { step(); n += 1 }
            XCTAssertEqual(g.casino?.phase, "done", game)
            g.casinoLeave()
        }
        for _ in 0..<20 {
            play("slots") { g.casinoAct("pull") }
            play("highlow") { if (g.casino?.streak ?? 0) >= 2 { g.casinoAct("cash") } else { g.casinoAct((g.casino?.cur ?? 8) <= 8 ? "higher" : "lower") } }
            play("shuffle") { g.casinoAct("pick", "1") }
            play("keno") { g.casinoAct("draw", "1,2,3,4,5,6,7,8,9,10") }
            play("holdem") { g.casinoAct((g.casino?.stage ?? 0) == 0 && g.c.money > 1000 && g.rnd() < 0.3 ? "raise" : "call") }
            play("sports") { g.casinoAct("pick", "\(g.ri(0, 2))\(g.ch(0.5) ? "a" : "b")") }
            play("fights") { g.casinoAct("pick", "\(g.ri(0, 2))\(g.ch(0.5) ? "a" : "b")") }
        }
        g.c.money = 1000; XCTAssertTrue(g.casinoOpen("keno").ok); g.casinoBet(100)
        XCTAssertNotNil(g.casinoAct("draw", "1,2,3"), "keno needs exactly 10 numbers")
        g.casinoLeave()
        XCTAssertEqual(g.casinoOpen("fights").ok, true)
    }

    func testLotteryOncePerYear() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States"); g.c.age = 30; g.c.money = 1000; g.s.pending = nil
        let r = g.lottery()
        XCTAssertEqual(r.ask?.buttons.map { $0.1 }, ["1", "10", "cancel"])
        g.c.money = 50; XCTAssertEqual(g.lottery().ask?.buttons.map { $0.1 }, ["1", "cancel"])
        g.c.money = 1000
        XCTAssertTrue(g.lotteryBuy(10).ok)   // the balance afterwards depends on whether a ticket wins
        XCTAssertFalse(g.lottery().ok); XCTAssertFalse(g.lotteryBuy(1).ok)
        XCTAssertFalse(g.lotteryBuy(5).ok)
        g.c.yr = YearFlags(); let n = g.s.log.reduce(0) { $0 + $1.e.count }; _ = g.act(0) { g.lottery() }; XCTAssertEqual(g.s.log.reduce(0) { $0 + $1.e.count }, n)   // a prompt adds no blank line to the life log
        g.c.yr = YearFlags(); g.c.country = "Egypt"; XCTAssertFalse(g.lottery().ok)
    }

    func testPregnancyTakesAYear() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States"); g.c.age = 30; g.c.money = 1_000_000; g.s.pending = nil; g.c.sterile = false
        let kids = g.ppl("child").count
        var r = g.fertility("surrogate")
        var tries = 0
        while g.c.preg == nil && tries < 20 { g.c.yr.baby = false; r = g.fertility("surrogate"); tries += 1 }
        XCTAssertNotNil(g.c.preg); XCTAssertEqual(g.ppl("child").count, kids)
        g.c.yr.baby = false; XCTAssertFalse(g.fertility("ivf").ok)
        g.ageUp()
        XCTAssertNil(g.c.preg); XCTAssertGreaterThan(g.ppl("child").count, kids)
    }

    func testPersonPrompts() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States"); g.c.age = 30; g.c.money = 100_000; g.s.pending = nil; g.c.st.energy = 100
        let p = g.c.people.first { $0.rel == "mother" }!
        XCTAssertEqual(g.personActions(p), ["ask", "compliment", "talk", "doctor", "deal", "gift", "givemoney", "insult", "movie", "spend"])
        var r = g.interact("compliment", p.id); XCTAssertEqual(r.modal?.meters.first?.label, "Their Appreciation")
        XCTAssertFalse(g.interact("compliment", p.id).ok)
        r = g.interact("talk", p.id); XCTAssertEqual(r.modal?.meters.first?.label, "Agreement")
        r = g.interact("insult", p.id); XCTAssertEqual(r.modal?.title, "Ouch")
        for a in FORM_ACTS where g.personActions(p).contains(a) { let f = g.personForm(a, p.id); XCTAssertNotNil(f?.ask?.pact, a); XCTAssertNotNil(f?.ask?.who, a) }
        let before = g.c.money
        r = g.personDo(g.personForm("gift", p.id)!.ask!, "go", 3); XCTAssertTrue(r.ok); XCTAssertLessThan(g.c.money, before)
        let m1 = g.c.money
        r = g.personDo(g.personForm("givemoney", p.id)!.ask!, "go", 500); XCTAssertEqual(g.c.money, m1 - 500)
        let d = g.personForm("doctor", p.id)!.ask!
        XCTAssertTrue(g.personDo(d, "0", 0).ok); XCTAssertFalse(g.personForm("doctor", p.id)!.ok)
        let mv = g.personForm("movie", p.id)!.ask!
        XCTAssertEqual(g.personDo(mv, "go", 0).modal?.title, "Good times")
        g.c.age = 10; let p2 = g.c.people.first { $0.rel == "mother" }!
        XCTAssertFalse(g.personActions(p2).contains("givemoney"))
    }

    func testRandomizedGifts() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States"); g.c.age = 30; g.c.money = 1000; g.s.pending = nil
        let id = g.c.people.first { $0.rel == "mother" }!.id
        let rolls = (0..<500).map { _ in g.giftOptions() }
        XCTAssertTrue(rolls.allSatisfy { $0.count == 5 && Set($0).count == 5 })
        XCTAssertGreaterThan(Set(rolls).count, 100)
        XCTAssertEqual(Game.gifts.count, 89)
        XCTAssertTrue(zip(rolls,rolls.dropFirst()).allSatisfy { previous, next in
            Set(previous).intersection(next).subtracting([Game.rareGift]).isEmpty
        })
        XCTAssertEqual(Set(rolls.flatMap { $0 }).count,Game.gifts.filter { $0.1 > 0 }.count)
        let history = try XCTUnwrap(g.c.giftLast)
        let decoded = try JSONDecoder().decode(Character.self,from:JSONEncoder().encode(g.c))
        XCTAssertEqual(decoded.giftLast,history)
        XCTAssertTrue(Set(g.giftOptions()).intersection(history).subtracting([Game.rareGift]).isEmpty)
        XCTAssertTrue(rolls.allSatisfy { $0.contains { Game.gifts[$0].3 < 0 } })
        var form = try XCTUnwrap(g.interact("gift", id).ask)
        XCTAssertEqual(form.options.count, 5)
        XCTAssertEqual(g.c.money, 1000)
        form.ctx["gifts"] = "0,12,20"
        g.closer(id, -100); g.closer(id, 40)
        XCTAssertTrue(g.personDo(form, "go", 0).ok)
        XCTAssertGreaterThan(g.person(id)!.close, 40)
        let bond = g.person(id)!.close
        let bad = g.personDo(form, "go", 1)
        XCTAssertTrue(bad.ok)
        XCTAssertLessThan(g.person(id)!.close, bond)
        XCTAssertEqual(bad.modal?.meters.first?.delta, g.person(id)!.close - bond)
        form.ctx["gifts"] = "0,12,20,14"
        g.closer(id, -100); g.closer(id, 2)
        let floor = g.personDo(form, "go", 3)
        XCTAssertEqual(floor.modal?.meters.first?.delta, -2)
        XCTAssertEqual(g.person(id)!.close, 0)
        let balance = g.c.money
        XCTAssertTrue(g.personDo(form, "go", 2).ok)
        XCTAssertEqual(g.person(id)!.close, 100)
        XCTAssertEqual(g.c.money, balance - 5)
        XCTAssertFalse(g.personDo(form, "go", 9).ok)
        g.c.money = 0
        XCTAssertFalse(g.personDo(form, "go", 0).ok)
        g.c.age = 10
        let childRolls = (0..<300).map { _ in g.giftOptions() }
        XCTAssertTrue(childRolls.allSatisfy { $0.prefix(3).allSatisfy { Game.gifts[$0].1 == 0 } && $0.contains { Game.gifts[$0].3 < 0 } })
        XCTAssertTrue(zip(childRolls,childRolls.dropFirst()).allSatisfy { previous, next in
            Set(previous).intersection(next).subtracting([Game.rareGift]).isEmpty
        })
        let kid = try XCTUnwrap(g.interact("gift", id).ask)
        XCTAssertTrue(g.personDo(kid, "go", 0).ok)
        XCTAssertEqual(g.c.money, 0)
    }

    func testMakePropertyMyHome() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States"); g.c.age = 40; g.c.money = 100_000_000; g.s.pending = nil
        var a = Home(type: "family"); a.value = 300_000; a.addr = "1 Old Rd"; a.name = "Cottage"; a.beds = 3; a.baths = 2; a.cond = 80
        var b = a; b.addr = "2 Castle Ct"; b.rented = false
        g.c.home = a; g.c.props = [b]
        XCTAssertNotNil(g.propAsk("live", "0").ask)
        XCTAssertFalse(g.propAsk("live", "home").ok)
        let r = g.propAct("live|0")
        XCTAssertTrue(r.ok); XCTAssertEqual(g.c.home.addr, "2 Castle Ct")
        XCTAssertEqual(g.c.props.count, 1); XCTAssertEqual(g.c.props[0].addr, "1 Old Rd"); XCTAssertEqual(g.c.props[0].rented, false)
    }

    func testPropertyValueFollowsUpkeep() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States"); g.c.age = 40; g.c.money = 100_000_000; g.s.pending = nil; g.c.job = nil
        var kept = Home(type: "family"); kept.value = 300_000; kept.cond = 95; kept.rented = false; kept.addr = "2 Rd"; kept.name = "Cottage"
        var worn = kept; worn.cond = 15; worn.addr = "1 Old Rd"
        g.c.home = worn; g.c.props = [kept]
        var a = Home(type: "family"); a.value = 100_000; a.cond = 95
        var b = a; b.cond = 20
        XCTAssertGreaterThan(g.appreciate(&a, 0), 0.04); XCTAssertLessThan(g.appreciate(&b, 0), 0.0)
        let hv = g.c.home.value, pv = g.c.props[0].value
        g.yMoney()
        XCTAssertLessThan(g.c.home.value, hv); XCTAssertGreaterThan(g.c.props[0].value, pv)
        XCTAssertNotNil(g.c.home.trend)
    }

    func testTenantMoveOutPrompts() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States"); g.c.age = 40; g.c.money = 1_000_000; g.s.pending = nil
        func setup(_ sat: Int, _ dep: Int) -> Int {
            g.s.pending = nil; g.s.pq = nil
            var p = Home(type: "family"); p.value = 400_000; p.addr = "9 Test St"; p.name = "Cottage"; p.cond = 80; p.rented = true
            var L = ListingForm(ref: "0"); L.rent = 2000
            g.c.props = [p]; var t = g.mkTenant(p, L); t.sat = sat; t.depHeld = dep; t.crim = 0
            g.c.props[0].tn = t; g.c.money = 1_000_000
            return 0
        }
        // wrecked tenants get a lawsuit option, clean ones never do
        var wrecked = 0, clean = 0
        for _ in 0..<60 {
            _ = setup(15, 2000); g.vacate(0, "evict")
            if let pd = g.s.pending, pd.kind == "moveout", pd.mo?.lvl == "wrecked" { wrecked += 1; XCTAssertEqual(pd.choices.count, 3); XCTAssertTrue(pd.choices[0].text.hasPrefix("Sue")) }
            _ = setup(95, 2000); g.vacate(0, "left")
            if let pd = g.s.pending, pd.mo?.lvl == "clean" { clean += 1; XCTAssertEqual(pd.choices.count, 2); XCTAssertFalse(pd.choices.contains { $0.text.contains("Sue") }) }
        }
        XCTAssertGreaterThan(wrecked, 0); XCTAssertGreaterThan(clean, 0)
        // returning a clean deposit costs exactly the deposit
        var tried = 0
        while tried < 100 {
            tried += 1; _ = setup(95, 2000); g.vacate(0, "left")
            if g.s.pending?.mo?.lvl == "clean" { let m = g.c.money; g.choose(0); XCTAssertEqual(g.c.money, m - 2000); break }
        }
        // the queue holds a second move-out
        var p2 = g.c.props[0]; p2.addr = "10 Test St"; g.c.props.append(p2)
        g.s.pending = nil; g.s.pq = nil
        for k in 0..<2 { var t = g.mkTenant(g.c.props[k], ListingForm(ref: "\(k)")); t.sat = 90; g.c.props[k].tn = t; g.c.props[k].rented = true }
        g.vacate(0, "left"); g.vacate(1, "left")
        XCTAssertNotNil(g.s.pending); XCTAssertEqual(g.s.pq?.count, 1)
        g.choose(0); XCTAssertNotNil(g.s.pending); g.choose(0); XCTAssertNil(g.s.pending)
        XCTAssertGreaterThanOrEqual(g.T("TEN_EVENTS").array.count, 25)
    }

    func testLawsuitOddsFavorFairClaims() throws {
        XCTAssertEqual(Game.suitOdds(1000, 1000), 0.95, accuracy: 1e-9)
        XCTAssertGreaterThan(Game.suitOdds(500, 1000), 0.95)
        XCTAssertLessThan(Game.suitOdds(3000, 1000), 0.5)
        // a wrecked unit offers one lawsuit row (repairs, 95%) and three choices in all
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States"); g.c.age = 40; g.s.pending = nil
        var found = false
        for _ in 0..<200 {
            g.s.pending = nil; g.s.pq = nil
            var p = Home(type: "family"); p.value = 400_000; p.addr = "9 Test St"; p.cond = 80; p.rented = true
            g.c.props = [p]; var t = g.mkTenant(p, ListingForm(ref: "0")); t.sat = 10; t.depHeld = 2000; t.crim = 3
            g.c.props[0].tn = t; g.c.money = 1_000_000
            g.vacate(0, "evict")
            guard let pd = g.s.pending, let mo = pd.mo, mo.lvl == "wrecked" else { continue }
            XCTAssertEqual(pd.choices.count, 3)
            XCTAssertTrue(pd.choices.allSatisfy { $0.sub != nil })
            XCTAssertTrue(pd.choices[0].sub!.hasPrefix("95% chance to win"))
            let m = g.c.money; g.choose(2)
            XCTAssertEqual(g.c.money, m - 2000 - mo.dmg)
            found = true; break
        }
        XCTAssertTrue(found)
    }

    func testSocialMedia() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States"); g.s.pending = nil; g.c.social.tier = "normal"
        g.c.age = 10; XCTAssertFalse(g.socJoin("instagram").ok)
        g.c.age = 20; g.c.money = 1_000_000
        XCTAssertTrue(g.socJoin("instagram").ok); XCTAssertNotNil(g.socAcc("instagram")); XCTAssertFalse(g.socJoin("instagram").ok)
        XCTAssertEqual(Game.platforms["twitter"]?.name, "Twitter")
        // the post prompt offers a dropdown of post types, including the meme; no pet means no pet photo
        let ask = g.socPostAsk("instagram").ask
        XCTAssertNotNil(ask); XCTAssertTrue(ask!.options.contains("A TrueLife meme")); XCTAssertFalse(ask!.options.contains("A pet photo"))
        XCTAssertTrue(g.socJoin("tiktok").ok); XCTAssertTrue(g.postOptions("tiktok").contains("trend"))
        XCTAssertFalse(g.socPost("instagram", "thread").ok)
        let f0 = g.socAcc("instagram")!.f
        XCTAssertTrue(g.socPost("instagram", "meme").ok); XCTAssertEqual(g.socAcc("instagram")!.posts, 1)
        XCTAssertNotEqual(g.socAcc("instagram")!.f, f0)
        // bought followers are fake and cost money
        let m = g.c.money
        XCTAssertTrue(g.socBuy("instagram", 1).ok); XCTAssertEqual(g.socAcc("instagram")!.fake, 10000); XCTAssertEqual(g.c.money, m - Pr.px(120))
        // verification
        g.c.social.acc?["instagram"]?.f = 500; g.c.social.acc?["instagram"]?.fake = 0; g.c.social.acc?["instagram"]?.vir = 0
        XCTAssertNotNil(g.verifyStop("instagram"))
        g.c.social.acc?["instagram"]?.f = 50000; g.c.social.acc?["instagram"]?.vir = 1
        XCTAssertNil(g.verifyStop("instagram"))
        let pReal = g.verifyOdds("instagram"); g.c.social.acc?["instagram"]?.fake = 200000
        XCTAssertLessThan(g.verifyOdds("instagram"), pReal); g.c.social.acc?["instagram"]?.fake = 0
        _ = g.socVerify("instagram"); XCTAssertFalse(g.socVerify("instagram").ok) // one request a year (or already verified)
        // sponsorships: two pitches a year, tiny accounts can't pitch
        g.c.social.acc?["instagram"]?.f = 200000
        _ = g.socSponsor("instagram"); _ = g.socSponsor("instagram"); XCTAssertFalse(g.socSponsor("instagram").ok)
        g.c.social.acc?["tiktok"]?.f = 100; XCTAssertNotNil(g.sponsorStop("tiktok"))
        // yearly growth: posting a lot grows followers, not posting loses them; resets the yearly counters
        g.c.social.acc?["instagram"]?.yp = 10; let fy = g.socAcc("instagram")!.f
        g.ySocial(); XCTAssertGreaterThan(g.socAcc("instagram")!.f, fy); XCTAssertEqual(g.socAcc("instagram")!.yp, 0); XCTAssertEqual(g.socAcc("instagram")!.sp, 0)
        let fy2 = g.socAcc("instagram")!.f; g.ySocial(); XCTAssertLessThan(g.socAcc("instagram")!.f, fy2)
        g.c.social.acc?["instagram"]?.yp = 3; XCTAssertGreaterThan(g.socialIncome(), 0)
    }

    func testSocialSpilloverAndCreatorCareer() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States"); g.s.pending = nil; g.c.age = 25; g.c.money = 10_000_000; g.c.social.tier = "normal"
        XCTAssertTrue(g.socJoin("tiktok").ok); g.c.social.acc?["tiktok"]?.f = 2_000_000
        XCTAssertTrue(g.socJoin("youtube").ok); XCTAssertGreaterThan(g.socAcc("youtube")!.f, 40_000) // fans followed over
        let yt0 = g.socAcc("youtube")!.f; g.ySocial(); XCTAssertGreaterThan(g.socAcc("youtube")!.f, yt0) // yearly trickle beats the no-posting drift
        XCTAssertTrue(g.socFullTime(true).ok); XCTAssertEqual(g.c.social.ft, true); XCTAssertEqual(g.pitchMax, 4)
        XCTAssertTrue(["Social Media Star", "Internet Celebrity", "Influencer", "Content Creator"].contains(g.occupation))
        g.c.social.acc?["youtube"]?.f = 30_000; XCTAssertTrue(g.socSubs("youtube").ok); XCTAssertGreaterThan(g.subsYear("youtube"), 0)
        let m = g.c.money; XCTAssertTrue(g.socMerch().ok); XCTAssertEqual(g.c.money, m - g.merchCost); XCTAssertGreaterThan(g.merchYear(), 0)
        g.c.social.acc?["tiktok"]?.ver = true; g.c.social.acc?["tiktok"]?.f = 3_000_000
        XCTAssertTrue(g.socAmbDeal(brand: "Brightbean Coffee", pay: 90_000, pid: "tiktok", yes: true).ok); XCTAssertNotNil(g.ambStop())
        let m2 = g.c.money; XCTAssertTrue(g.socAppear().ok); XCTAssertGreaterThan(g.c.money, m2); XCTAssertFalse(g.socAppear().ok)
        g.c.social.acc?["tiktok"]?.yp = 2
        let rows = g.socialIncomeRows().map { $0.0 }
        XCTAssertTrue(rows.contains("Merch sales")); XCTAssertTrue(rows.contains("Fan subscriptions")); XCTAssertTrue(rows.contains { $0.contains("ambassador") })
        g.ySocial(); g.ySocial(); g.ySocial(); XCTAssertNil(g.c.social.amb)
    }

    func testSocialPostLimits() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States"); g.s.pending = nil; g.c.age = 30; g.c.social.tier = "normal"
        XCTAssertTrue(g.socJoin("youtube").ok)
        // Soft lock: posting past the yearly allowance still works, but barely helps.
        var n = 0; for _ in 0..<20 { if g.socPost("youtube", "vlog").ok { n += 1 } }
        XCTAssertEqual(n, 20); XCTAssertTrue(g.socPostAsk("youtube").ok); XCTAssertEqual(g.postsLeft("youtube"), 0)
        g.c.social.acc?["youtube"]?.yp = 0; g.c.social.acc?["youtube"]?.yl = 0
        let m0 = g.c.money
        for _ in 0..<2 { XCTAssertTrue(g.socPost("youtube", nil, live: true).ok) }
        let m1 = g.c.money
        for _ in 0..<3 { XCTAssertTrue(g.socPost("youtube", nil, live: true).ok) }
        XCTAssertGreaterThanOrEqual(m1, m0); XCTAssertEqual(g.c.money, m1)
        g.ySocial(); XCTAssertEqual(g.postsLeft("youtube"), 6); XCTAssertEqual(g.livesLeft("youtube"), 2)
        g.c.social.ft = true; XCTAssertEqual(g.postMax, 12); XCTAssertEqual(g.liveMax, 4)
    }

    func testSocialPotential() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States"); g.s.pending = nil; g.c.age = 30
        var seen: [String: Int] = [:]
        for _ in 0..<2000 { g.c.social.tier = nil; _ = g.socTier(); seen[g.c.social.tier!, default: 0] += 1 }
        XCTAssertLessThan(seen["star"] ?? 0, seen["rising"] ?? 0); XCTAssertLessThan(seen["rising"] ?? 0, seen["flop"] ?? 0)
        XCTAssertTrue(g.devSocTier("flop").ok); XCTAssertLessThan(g.socCeil(2e5), 0.1)
        XCTAssertTrue(g.devSocTier("star").ok); XCTAssertEqual(g.socCeil(2e5), 1); XCTAssertFalse(g.devSocTier("x").ok)
        XCTAssertTrue(g.socJoin("tiktok").ok)
        let f0 = g.socAcc("tiktok")!.f
        _ = g.devSocBreak(); let r = g.socPost("tiktok", "trend")
        XCTAssertEqual(r.title, "Overnight sensation!"); XCTAssertGreaterThan(g.socAcc("tiktok")!.f, f0 + 300_000)
        XCTAssertEqual(g.c.social.broke, true); XCTAssertEqual(g.c.social.forceBreak, false)
    }

    func testGenerationsAndEstateTax() throws {
        let g = try makeGame()
        func setup(_ country: String) -> (Person, Person) {
            g.newLife("Ann", "Rich", "female", country: country); g.s.pending = nil; g.c.age = 80; g.c.money = 0; g.c.invest = 0
            let k1 = g.mkPerson("child", "male", 50, "Rich", 80), k2 = g.mkPerson("child", "female", 12, "Rich", 70), sp = g.mkPerson("spouse", "male", 78, "Rich", 70)
            g.c.people += [k1, k2, sp]; return (k1, k2)
        }
        var (k1, k2) = setup("United States"); g.c.money = 5_000_000; g.die("old age")
        XCTAssertEqual(g.estatePlan().tax, 0); XCTAssertEqual(g.heirShare(k1.id).cash, 5_000_000 / 3)
        (k1, k2) = setup("United Kingdom"); g.c.money = 1_000_000; g.die("old age")
        XCTAssertEqual(g.estatePlan().tax, 236_000)
        (k1, k2) = setup("Canada"); g.c.money = 50_000_000; g.die("old age"); XCTAssertEqual(g.estatePlan().tax, 0)
        (k1, k2) = setup("United Kingdom"); g.c.money = 300_000
        var a = Home(type: "condo"); a.addr = "9 Lake Ave"; a.value = 300_000; var b = Home(type: "villa"); b.addr = "1 Hill Rd"; b.value = 1_000_000
        g.c.props = [a, b]; g.die("old age")
        let P = g.estatePlan(); XCTAssertEqual(P.sold.map { $0.n }, ["9 Lake Ave"]); XCTAssertEqual(P.taxPaid, P.tax)
        XCTAssertTrue(g.continueAs(k1.id).ok)
        XCTAssertTrue(g.c.alive); XCTAssertEqual(g.c.age, 50); XCTAssertEqual(g.s.gen, 2); XCTAssertEqual(g.s.tree?.first?.first, "Ann")
        XCTAssertEqual(g.c.props.map { $0.addr }, ["1 Hill Rd"])
        XCTAssertTrue(g.c.people.contains { $0.rel == "mother" && !$0.alive && $0.first == "Ann" })
        XCTAssertTrue(g.c.people.contains { $0.rel == "sibling" && $0.id == k2.id })
        XCTAssertTrue(g.c.ed.diploma); XCTAssertEqual(g.c.home.type, "studio")
        (k1, k2) = setup("United States"); g.c.money = 1_000_000; g.c.heir = k2.id; g.die("old age")
        XCTAssertEqual(g.heirShare(k1.id).cash, 0); XCTAssertFalse(g.heirShare(k1.id).assets)
        XCTAssertTrue(g.continueAs(k2.id).ok); XCTAssertEqual(g.c.money, 1_000_000); XCTAssertEqual(g.c.ed.stage, "middle")
        XCTAssertFalse(g.continueAs("nope").ok)
        XCTAssertTrue(g.lifeSummary().contains("was born in"))
    }


    func testFameAndFameEvents() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States"); g.s.pending = nil; g.c.age = 25
        XCTAssertEqual(g.fame, 0); XCTAssertEqual(g.fameWord, "Unknown")
        XCTAssertTrue(g.events.filter { $0.requires?.minFame != nil }.count >= 21)
        XCTAssertTrue(g.socJoin("tiktok").ok); g.c.social.acc?["tiktok"]?.f = 2_000_000
        XCTAssertEqual(g.fameWord, "Famous")
        g.fameFollowers(0.03); XCTAssertEqual(g.c.social.acc?["tiktok"]?.f, 2_060_000)
        g.c.social.acc?["tiktok"]?.f = 0; XCTAssertEqual(g.fame, 0)
        XCTAssertTrue(g.devFame(95).ok); XCTAssertEqual(g.fameWord, "Superstar")
        XCTAssertTrue(g.devFameEvent().ok); XCTAssertNotNil(g.s.pending)
        var n = 0
        for _ in 0..<200 { g.s.pending = nil; g.s.lastAge = [:]; g.s.seen = [:]; g.rollFameEvent(); if g.s.pending != nil { n += 1 } }
        XCTAssertGreaterThan(n, 100) // luck: 200 rolls once came to 114
        g.c.age = 14; g.c.fameDev = 95
        let teen = g.events.filter { $0.requires?.minFame != nil && g.eligible($0) }.map { $0.id }
        XCTAssertFalse(teen.isEmpty); XCTAssertFalse(teen.contains { ["f_lawsuit", "f_stalker", "f_leak", "f_tabloid", "f_gala"].contains($0) })
        XCTAssertTrue(g.devFame(nil).ok); XCTAssertNil(g.c.fameDev)
    }

}

extension CoreTests {
    func testFameTrickleBetweenActingAndSocialMedia() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.s.pending = nil; g.c.age = 30
        XCTAssertTrue(g.socJoin("instagram").ok)
        XCTAssertEqual(g.fameTrickle, 0)
        g.c.actor = ActorCareer(); g.c.actor?.renown = 80
        XCTAssertGreaterThan(g.fameTrickle, 0.7)
        // Social fame helps casting and gives a one-time crossover bump on the first speaking credit.
        g.c.actor?.renown = 0
        var a = g.c.social.acc!["instagram"]!; a.f = 2_000_000; g.c.social.acc!["instagram"] = a
        XCTAssertGreaterThan(g.fameSocialPart, 50)
        var actor = g.c.actor!
        g.actorRecognition(&actor, role: "Lead", impact: 50, net: 100_000)
        XCTAssertGreaterThanOrEqual(actor.renown, 3)
        XCTAssertEqual(actor.xover, true)
    }

    func testActorPublicityStunt() throws {
        let g = try makeGame()
        g.newLife(nil,nil,nil,country:"United States")
        g.s.pending = nil; g.c.age = 25
        var a = ActorCareer()
        let show = ActorCareer.Show(title:"Test series",role:"Regular",part:"River",genre:"Comedy",studio:"Test studio",year:25,season:1,rate:1000,episodes:8,cut:0,pop:50,script:60,perf:50,cast:[])
        var tones = Set<String>(), strengths = Set<Int>()
        for seed in 0..<120 {
            a.show = show; g.c.actor = a; g.c.yr = YearFlags()
            g.s.rng = Mulberry(seed:UInt32(seed))
            XCTAssertNotNil(g.actorAction("press").ask)
            XCTAssertEqual(g.c.actor?.show?.pop,50)
            let modal = try XCTUnwrap(g.actorAction("promote").modal)
            let meter = try XCTUnwrap(modal.meters.first)
            let tone = try XCTUnwrap(meter.tone)
            tones.insert(tone); strengths.insert(meter.value)
            XCTAssertEqual(modal.title,"Publicity stunt")
            XCTAssertTrue(modal.body.contains(show.title))
            XCTAssertEqual(modal.meters.count,1)
            XCTAssertEqual(meter.label,tone == "yes" ? "Positive publicity" : "Negative publicity")
            XCTAssertTrue((15...100).contains(meter.value))
            let delta = max(1,(meter.value * (tone == "yes" ? 12 : 10) + 50) / 100)
            XCTAssertEqual(g.c.actor?.show?.pop,50 + (tone == "yes" ? delta : -delta))
            XCTAssertFalse(g.actorAction("promote").ok)
            XCTAssertNil(g.actorAction("press").ask)
        }
        XCTAssertEqual(tones,Set(["yes","no"]))
        XCTAssertGreaterThan(strengths.count,20)
    }

    func testActorMortgageIncomeAndReserves() throws {
        let g = try makeGame()
        g.newLife(nil,nil,nil,country: "United States")
        g.s.pending = nil; g.c.age = 28; g.c.job = nil; g.c.people = []; g.c.props = []
        g.c.home = Home.simple("studio"); g.c.actor = ActorCareer()
        let L = Listing(id:"test",name:"Penthouse",price:7411500,cond:90,type:"penthouse_o",addr:"1 Lake Rd",beds:3,baths:3)
        g.s.market = Market(yr:28,L:["re_lux":[L]])
        let t = g.loanTerms(L.price)
        XCTAssertEqual(t.loan,5929200); XCTAssertEqual(t.need,1076150)
        g.c.actor?.credits = [.init(title:"Past role",role:"Lead",age:27,net:9000000)]
        XCTAssertEqual(g.actingIncome,0)
        g.c.actor?.show = .init(title:"Series",role:"Lead",part:"River",genre:"Drama",studio:"Studio",year:28,season:1,rate:100000,episodes:12,cut:10,pop:80,script:80,perf:80,cast:[])
        XCTAssertEqual(g.loanTerms(L.price).income,1080000)
        g.c.actor?.credits.append(.init(title:"Recent role",role:"Lead",age:28,net:1300000))
        XCTAssertEqual(g.actingIncome,1300000); XCTAssertEqual(g.finSummary().mine,1300000)
        g.c.actor?.show = nil
        g.c.actor?.film = .init(title:"Film",role:"Lead",part:"River",genre:"Drama",studio:"Studio",year:28,rate:2000000,cut:10,score:80,script:80,perf:80,fame:80,budget:10000000,share:5)
        XCTAssertEqual(g.actingIncome,1800000)
        g.c.actor?.film = nil; g.c.money = t.down + 1000
        XCTAssertEqual(g.buyListing("re_lux",L.id,mortgage:true).modal?.title,"Welcome home!")
        XCTAssertEqual(g.c.money,1000); XCTAssertEqual(g.c.home.mortgage,t.loan)
        g.c.home = Home.simple("studio"); g.s.market = Market(yr:28,L:["re_lux":[L]])
        g.c.actor?.credits = []; g.c.money = t.down + 1000
        XCTAssertEqual(g.buyListing("re_lux",L.id,mortgage:true).modal?.title,"Mortgage denied")
        XCTAssertEqual(g.c.money,t.down+1000)
        g.c.money = 5936614
        XCTAssertTrue(g.buyListing("re_lux",L.id,mortgage:true).m.contains("cash reserves"))
        XCTAssertEqual(g.c.money,5936614-t.down); XCTAssertEqual(g.c.home.mortgage,t.loan)
        let withDebt = g.mortgageReserve(t,L)
        g.c.home = Home.simple("studio")
        XCTAssertLessThan(g.mortgageReserve(t,L),withDebt)
        g.c.actor?.credits = [.init(title:"Recent role",role:"Lead",age:28,net:100000)]
        g.c.money = 200000; g.yMoney()
        let report = try XCTUnwrap(g.c.finance)
        XCTAssertTrue(report.inc.contains { $0.name == "Acting income (after commission)" && $0.amount == 100000 })
        XCTAssertEqual(g.c.money,200000+report.gross-report.spent-100000)
    }

    func testSeriesRenewalLongevityAndExternalCancellation() throws {
        let g = try makeGame()
        XCTAssertEqual(g.seriesRenewalChance(1,100,100,100),0.95,accuracy:0.000001)
        XCTAssertEqual(g.seriesRenewalChance(9,100,100,100),0.95,accuracy:0.000001)
        XCTAssertEqual(g.seriesRenewalChance(10,100,100,100),0.95*0.95,accuracy:0.000001)
        for season in 10...50 {
            XCTAssertLessThan(g.seriesRenewalChance(season,100,100,100),g.seriesRenewalChance(season-1,100,100,100))
            XCTAssertGreaterThan(g.seriesRenewalChance(season,90,90,90),g.seriesRenewalChance(season,40,40,40))
            XCTAssertGreaterThan(g.seriesRenewalChance(season,90,90,90),0)
        }
        XCTAssertGreaterThan(g.seriesRenewalChance(9,80,80,90),g.seriesRenewalChance(9,80,80,20))
        g.forcedLuck = .init()
        func settle(_ season: Int, _ quality: Int, _ seed: UInt32) throws -> (Bool,String) {
            g.newLife("Test","Actor","female",country:"United States")
            g.s.pending = nil; g.s.pq = nil; g.c.age = 35; g.c.money = 1000
            g.c.actor = ActorCareer(); g.c.actor?.skill = quality; g.c.actor?.rep = 60
            g.c.actor?.show = .init(title:"Test series",role:"Lead",part:"River",genre:"Drama",studio:"Studio",year:34,season:season,rate:1000,episodes:10,cut:10,pop:quality,script:quality,perf:quality,cast:[])
            g.notices.removeAll(); g.s.rng = Mulberry(seed: seed); g.finishSeries()
            XCTAssertEqual(g.c.money,10000)
            XCTAssertEqual(g.c.actor?.credits.first?.season,season)
            let renewed = g.c.actor?.show != nil
            XCTAssertEqual(g.c.actor?.credits.first?.renewed,renewed)
            if renewed { XCTAssertEqual(g.c.actor?.show?.season,season+1) }
            let notice = try XCTUnwrap(g.notices.first { $0.title == "Next season confirmed" || $0.title == "Series cancelled" })
            g.finishSeries(); XCTAssertEqual(g.c.money,10000)
            return (renewed,notice.body)
        }
        XCTAssertTrue(try settle(9,100,1).0)
        XCTAssertFalse(try settle(9,0,1).0)
        XCTAssertFalse(try settle(25,100,1).0)
        XCTAssertTrue(try settle(25,100,910).0)
        let outside = try settle(1,100,0)
        XCTAssertFalse(outside.0); XCTAssertTrue(outside.1.contains("outside your control"))
        XCTAssertFalse(try settle(9,0,7).1.contains("outside your control"))
    }

    func testActorCareer() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.s.pending = nil; g.c.age = 13
        XCTAssertNil(g.actorAction("agent").ask)
        g.c.age = 18; g.c.money = 3000
        XCTAssertEqual(g.castingBoard("film").count, 10)
        XCTAssertFalse(g.actorAction("sign|0").ok)
        let initialCash = g.c.money
        XCTAssertNotNil(g.actorAction("agent").ask)
        g.s.rng = Mulberry(seed:4)
        XCTAssertNil(g.actorAction("agentSearch").ask)
        XCTAssertEqual(g.c.money, initialCash - Pr.px(750))
        g.s.rng = Mulberry(seed:910)
        XCTAssertEqual(g.actorAction("agentSearch").ask?.title, "Rae Benton")
        g.s = try JSONDecoder().decode(GameState.self, from: JSONEncoder().encode(g.s))
        XCTAssertEqual(g.actorAction("agent").ask?.title, "Rae Benton")
        XCTAssertTrue(g.actorAction("sign|0").ok)
        let agentBalance = g.c.money
        let extra = g.castingBoard("extra")[0]
        XCTAssertFalse(g.actorAction("take|" + extra.key).ok)
        g.s.rng = Mulberry(seed:910)
        XCTAssertNotNil(g.actorAction("read|" + extra.key).ask)
        XCTAssertTrue(g.actorAction("take|" + extra.key).ok)
        XCTAssertFalse(g.actorAction("take|" + extra.key).ok)
        XCTAssertEqual(g.c.money, agentBalance + extra.rate - (extra.rate * 8 + 50) / 100)
        let role = g.castingBoard("tv")[8], balance = g.c.money
        XCTAssertFalse(g.actorAction("take|" + role.key).ok)
        XCTAssertNil(g.actorAction("read|" + role.key).ask)
        XCTAssertEqual(g.yrCount("reads"), 0)
        XCTAssertTrue(g.actorAction("train").ok)
        XCTAssertEqual(g.c.money, balance - Pr.px(150))
        g.c.actor?.skill = 78
        let quoted = g.castingBoard("tv")[8].rate
        g.s.rng = Mulberry(seed: 910)
        XCTAssertEqual(g.actorAction("read|" + role.key).ask?.title, "Contract offer")
        XCTAssertNotNil(g.actorAction("negotiate|" + role.key).ask)
        g.s = try JSONDecoder().decode(GameState.self, from: JSONEncoder().encode(g.s))
        XCTAssertTrue(g.actorAction("fire").ok)
        let cash = g.c.money
        XCTAssertTrue(g.actorAction("take|" + role.key).ok)
        g.s.pending = nil; g.s.pq = nil; g.forcedLuck = .init()
        let show = try XCTUnwrap(g.c.actor?.show)
        XCTAssertEqual(g.c.money,cash)
        XCTAssertEqual(show.rate, (quoted * 115 + 50) / 100)
        XCTAssertEqual(show.cast.count,6)
        let member = try XCTUnwrap(show.cast.first?.id)
        let index = try XCTUnwrap(g.c.people.firstIndex { $0.id == member })
        XCTAssertEqual(g.c.people[index].rel,"cast")
        XCTAssertNotNil(g.actorAction("practicePrompt").ask)
        XCTAssertEqual(g.c.actor?.show?.perf,show.perf)
        XCTAssertTrue(g.actorAction("practice").ok)
        g.c.people[index].close = 80
        XCTAssertNotNil(g.actorAction("contact:rehearse|" + member).ask)
        g.s.rng = Mulberry(seed:910)
        XCTAssertTrue(g.actorAction("contactDo:rehearse|" + member).ok)
        XCTAssertGreaterThan(g.c.people[index].close,80)
        g.s.rng = Mulberry(seed:910)
        XCTAssertTrue(g.actorAction("contactDo:befriend|" + member).ok)
        XCTAssertEqual(g.person(member)?.rel,"friend")
        XCTAssertGreaterThan(g.c.actor?.show?.perf ?? 0, show.perf)
        XCTAssertFalse(g.actorAction("take|" + role.key).ok)
        g.s.rng = Mulberry(seed:910)
        g.c.age += 1; g.c.yr = YearFlags(); g.finishSeries()
        let gross = show.episodes * show.rate
        XCTAssertEqual(g.c.money,cash + gross - (gross * show.cut + 50) / 100)
        XCTAssertEqual(g.c.actor?.show?.season,show.season + 1)
        XCTAssertEqual(g.notices.suffix(3).map { $0.title }, ["Season results","Payday","Next season confirmed"])
        XCTAssertNotNil(g.c.actor?.credits.first?.critical)
        let seasonCredit = try XCTUnwrap(g.c.actor?.credits.first)
        let audience = try XCTUnwrap(seasonCredit.audience)
        XCTAssertEqual(audience,(2 * (seasonCredit.retention ?? 0) + (seasonCredit.impact ?? 0) + (seasonCredit.critical ?? 0)) / 4)
        XCTAssertEqual(seasonCredit.viewers,25000 + 2200 * audience * audience)
        XCTAssertEqual(seasonCredit.studio,show.studio)
        let legacy = ActorCareer.Credit(title:"Old show",role:"Lead",age:20,net:100,season:1,impact:50,retention:50)
        XCTAssertEqual(legacy.averageViewers,5525000)
        let settled = g.c.money
        g.finishSeries()
        XCTAssertEqual(g.c.money,settled)
        XCTAssertEqual(g.c.actor?.credits.count,2)
        XCTAssertTrue(g.actorAction("leave").ok)
        XCTAssertNil(g.c.actor?.show)
        XCTAssertEqual(g.person(member)?.rel,"friend")
        XCTAssertFalse(g.actorCanContact(try XCTUnwrap(g.person(member)),"rehearse"))
    }
}

extension CoreTests {
    func testCelebrityProgression() throws {
        let g = try makeGame()
        g.newLife(nil,nil,nil,country:"United States"); g.s.pending = nil; g.c.age = 25; g.c.money = 100_000
        XCTAssertFalse(g.fameAvailable)
        XCTAssertFalse(g.fameAction("commercial|confirm").ok)
        g.c.fameDev = 9; XCTAssertFalse(g.fameAvailable)
        g.c.fameDev = 10; XCTAssertTrue(g.fameAvailable)
        g.c.fameDev = nil
        var a = ActorCareer()
        for _ in 0..<100 { g.actorRecognition(&a,role:"Extra",impact:90,net:1000) }
        XCTAssertEqual(a.renown,12)
        XCTAssertTrue(g.socJoin("tiktok").ok)
        for _ in 0..<4 { g.actorRecognition(&a,role:"Lead",impact:90,net:600_000) }
        a.credits = [.init(title:"Test",role:"Lead",age:24,net:600_000)]
        g.c.actor = a
        XCTAssertTrue(g.fameAvailable)
        XCTAssertEqual(g.actorPayFactor,1.6)
        XCTAssertGreaterThan(g.socReal,0)
        XCTAssertEqual(g.fameQuote("commercial",10),Pr.px(2500))
        XCTAssertGreaterThan(g.fameQuote("commercial",100),Pr.px(1_000_000))
        for key in ["book","commercial","photo","talk","crash"] {
            let before = g.c.money
            XCTAssertNotNil(g.fameAction(key).ask)
            XCTAssertEqual(g.c.money,before)
            XCTAssertTrue(g.fameAction(key + "|confirm").ok)
            if key != "crash" { XCTAssertGreaterThan(g.c.money,before) }
            XCTAssertFalse(g.fameAction(key + "|confirm").ok)
        }
        g.s = try JSONDecoder().decode(GameState.self,from:JSONEncoder().encode(g.s))
        XCTAssertNotNil(g.c.fameRep)
        XCTAssertEqual(g.yrCount("fame:book"),1)
    }
}

extension CoreTests {
    func testActingParentFunding() throws {
        let g = try makeGame()
        g.newLife(nil,nil,nil,country:"United States"); g.s.pending = nil; g.c.age = 10; g.c.money = 0; g.c.wealth = "poor"
        for p in g.parents { g.mutate(p.id) { $0.close = 50; $0.wealth = 50 } }
        let poor = g.actingParentOdds()
        g.c.wealth = "middle"; XCTAssertEqual(g.actingParentOdds(),poor + 30)
        g.c.wealth = "rich"; let rich = g.actingParentOdds()
        XCTAssertEqual(rich,poor + 55)
        for p in g.parents { g.mutate(p.id) { $0.close = 10 } }
        XCTAssertLessThan(g.actingParentOdds(),rich)
        g.c.wealth = "poor"
        XCTAssertEqual(g.actorAction("lesson").ask?.buttons.map { $0.1 },["train","cancel"])
        g.s.rng = Mulberry(seed:4)
        XCTAssertEqual(g.actorAction("train").title,"Parents said no")
        XCTAssertEqual(g.c.actor?.skill,0); XCTAssertNil(g.c.actor?.familyPaid); XCTAssertEqual(g.c.money,0)
        XCTAssertGreaterThan(g.actingParentOdds(),0)
        XCTAssertEqual(g.actorAction("lesson").ask?.buttons.map { $0.1 },["train","cancel"])
        g.s.rng = Mulberry(seed:4)
        XCTAssertEqual(g.actorAction("train").title,"Parents said no")
        XCTAssertEqual(g.actingParentOdds(),0)
        XCTAssertFalse(g.actorAction("train").ok)
        g.c.money = 1000
        XCTAssertTrue(g.actorAction("paylesson").ok); XCTAssertEqual(g.c.money,1000-Pr.px(150)); XCTAssertEqual(g.c.actor?.skill,9)
        g.c.age += 1; g.c.yr = YearFlags(); g.c.wealth = "rich"
        for p in g.parents { g.mutate(p.id) { $0.close = 90 } }
        g.s.rng = Mulberry(seed:910)
        XCTAssertTrue(g.actorAction("train").ok); XCTAssertEqual(g.c.actor?.skill,18)
        XCTAssertEqual(g.c.actor?.familyPaid,Pr.px(150)); XCTAssertEqual(g.c.money,1000-Pr.px(150))
        XCTAssertEqual(g.actingParentOdds(),100)
        for _ in 0..<2 {
            g.s.rng = Mulberry(seed:4)
            XCTAssertEqual(g.actorAction("train").title,"Acting class")
        }
        XCTAssertEqual(g.c.actor?.skill,36)
        XCTAssertFalse(g.actorAction("train").ok)
        g.c.age += 1; g.c.yr = YearFlags(); g.c.wealth = "poor"
        g.s = try JSONDecoder().decode(GameState.self,from:JSONEncoder().encode(g.s))
        g.s.rng = Mulberry(seed:4)
        XCTAssertEqual(g.actingParentOdds(),100)
        XCTAssertEqual(g.actorAction("train").title,"Acting class")
        XCTAssertEqual(g.c.actor?.familyPaid,4*Pr.px(150))
        XCTAssertEqual(g.c.actor?.skill,45)
    }
}

extension CoreTests {
    func testActorMarket() throws {
        let g = try makeGame()
        g.newLife(nil,nil,nil,country:"United States"); g.s.pending = nil; g.c.age = 30
        g.c.fameDev = 0; g.c.money = 100_000; g.c.actor = ActorCareer()
        func role() -> CastingCall { g.castingBoard("film").first { $0.tier == 1 && $0.score < 45 }! }
        XCTAssertEqual(g.castingBoard("film").count,10)
        XCTAssertEqual(g.actorAuditionLimit,8)
        let extras = g.castingBoard("extra"), cashBefore = g.c.money
        XCTAssertEqual(extras.count,3)
        for x in extras {
            XCTAssertTrue((100...250).contains(x.rate))
            XCTAssertFalse(g.actorAction("take|" + x.key).ok)
            g.s.rng = Mulberry(seed:910)
            XCTAssertNotNil(g.actorAction("read|" + x.key).ask)
            XCTAssertTrue(g.actorAction("take|" + x.key).ok)
        }
        XCTAssertEqual(g.c.actor?.credits.count,3)
        XCTAssertEqual(g.c.actor?.skill,6)
        XCTAssertEqual(g.c.money-cashBefore,extras.reduce(0) { $0 + $1.rate })
        XCTAssertNil(g.actorAction("extra").ask)
        g.c.actor = ActorCareer(); g.c.yr = YearFlags()
        XCTAssertEqual(g.castingOdds(g.c.actor!,role()).book,0)
        g.c.actor?.agent = 2
        XCTAssertEqual(g.castingOdds(g.c.actor!,role()).book,0)
        g.c.actor?.agent = nil
        g.c.actor?.credits = [.init(title:"Background",role:"Extra",age:29,net:400)]
        g.c.actor?.skill = 15
        let low = g.castingOdds(g.c.actor!,role()), lowRate = role().rate
        g.c.actor?.agent = 1
        XCTAssertGreaterThan(g.castingOdds(g.c.actor!,role()).callback,low.callback * 12 / 10)
        g.c.actor?.agent = nil; g.c.actor?.skill = 90
        let skilled = g.castingOdds(g.c.actor!,role()), skilledRate = role().rate
        XCTAssertEqual(g.castingOdds(g.c.actor!,g.castingBoard("film")[0]).book,0)
        XCTAssertGreaterThan(skilled.book,low.book); XCTAssertGreaterThan(skilledRate,lowRate)
        g.c.fameDev = 80
        let famedRate = role().rate
        XCTAssertGreaterThan(famedRate,skilledRate)
        XCTAssertGreaterThan(g.castingOdds(g.c.actor!,role()).callback,skilled.callback)
        g.c.actor?.credits += (0..<10).map { _ in .init(title:"Credit",role:"Supporting",age:29,net:1000) }
        XCTAssertGreaterThan(role().rate,famedRate)
        XCTAssertEqual(g.castingBoard("film").count,16)
        XCTAssertGreaterThan(g.actorAuditionLimit,5)
        let independent = g.castingOdds(g.c.actor!,role())
        g.c.actor?.agent = 2
        let represented = g.castingOdds(g.c.actor!,role())
        XCTAssertEqual(represented.book,independent.book)
        XCTAssertGreaterThan(represented.callback,independent.callback)
        _ = g.devCastBar("all")
        let premium = g.castingBoard("film")[15]
        g.s.rng = Mulberry(seed:910)
        XCTAssertNotNil(g.actorAction("read|" + premium.key).ask)
        // Save and reload the offer, then lose reputation and representation.
        g.s = try JSONDecoder().decode(GameState.self, from: JSONEncoder().encode(g.s))
        g.c.fameDev = 0; g.c.actor?.skill = 0; g.c.actor?.agent = nil
        XCTAssertEqual(g.castingBoard("film").first { $0.key == premium.key }?.rate,premium.rate)
        let cash = g.c.money
        XCTAssertTrue(g.actorAction("take|" + premium.key).ok)
        XCTAssertEqual(g.c.money,cash)
        XCTAssertNotNil(g.c.actor?.film)
        g.c.age += 1; g.c.yr = YearFlags(); g.finishFilm()
        XCTAssertEqual(g.c.money-cash,premium.rate-(premium.rate*16+50)/100)
        XCTAssertNil(g.c.actor?.film)
    }
    func testFilmReleaseAndParticipation() throws {
        let g = try makeGame()
        g.newLife(nil,nil,nil,country:"United States"); g.s.pending = nil; g.c.age = 30
        g.c.money = 100_000; g.c.actor = ActorCareer(); g.c.yr.uses = [:]
        g.c.fameDev = 20; g.c.actor?.skill = 80; g.c.actor?.renown = 20
        let novice = g.castingBoard("film").first { $0.tier == 1 }!
        g.c.yr.uses?["offer" + novice.key] = 1
        g.c.yr.uses?["rate" + novice.key] = novice.rate
        XCTAssertNotNil(g.actorAction("shareMenu|" + novice.key).ask)
        XCTAssertEqual(g.actorAction("share1|" + novice.key).title,"Offer withdrawn")
        XCTAssertFalse(g.actorAction("take|" + novice.key).ok)
        g.c.fameDev = 95; g.c.actor?.skill = 95; g.c.actor?.renown = 95; g.c.actor?.agent = 2
        g.c.actor?.credits = (0..<8).map { _ in .init(title:"Credit",role:"Lead",age:29,net:100000) }
        for k in ["health","mood","smarts","charm","energy"] { g.c.st[k] = 100 }
        g.c.fit = 100; g.c.karma = 100; g.c.stress = 0; g.forcedLuck = .init()
        let star = try XCTUnwrap(g.castingBoard("film").first { $0.tier == 3 })
        g.s.rng = Mulberry(seed:910)
        XCTAssertNotNil(g.actorAction("read|" + star.key).ask)
        g.s.rng = Mulberry(seed:910)
        XCTAssertNotNil(g.actorAction("share1|" + star.key).ask)
        XCTAssertEqual(g.yrCount("filmShare" + star.key),2)
        g.s.rng = Mulberry(seed:910)
        XCTAssertNotNil(g.actorAction("negotiate|" + star.key).ask)
        XCTAssertTrue(g.actorAction("fire").ok)
        let cash = g.c.money
        XCTAssertTrue(g.actorAction("take|" + star.key).ok)
        XCTAssertEqual(g.c.money,cash)
        XCTAssertEqual(g.c.actor?.film?.cut,16)
        g.finishFilm(); XCTAssertEqual(g.c.money,cash)
        g.s = try JSONDecoder().decode(GameState.self,from:JSONEncoder().encode(g.s))
        g.c.age += 1; g.c.yr = YearFlags(); g.notices.removeAll(); g.finishFilm()
        let credit = try XCTUnwrap(g.c.actor?.credits.first)
        XCTAssertEqual(credit.sharePay,((credit.box ?? 0)+50)/100)
        XCTAssertEqual(credit.audience,(3 * (credit.pop ?? 0) + (credit.critical ?? 0)) / 4)
        XCTAssertNil(credit.averageViewers)
        XCTAssertEqual(credit.net,(credit.rate ?? 0)+(credit.sharePay ?? 0)-(credit.fee ?? 0))
        XCTAssertEqual(g.c.money,cash+credit.net)
        XCTAssertNil(g.c.actor?.film)
        XCTAssertEqual(g.notices.map { $0.title },["Film release","Your final compensation"])
        g.finishFilm(); XCTAssertEqual(g.c.money,cash+credit.net)
    }


    func testActingDepth() throws {
        let g = try makeGame()
        g.newLife(nil,nil,nil,country:"United States")
        g.s.pending = nil; g.c.age = 30; g.c.money = 5_000_000
        var a = ActorCareer(); a.skill = 90; a.renown = 70
        for i in 0..<4 { a.credits.insert(.init(title:"H\(i)",role:"Lead",age:20 + i,net:200_000,genre:"Horror"),at:0) }
        g.c.actor = a
        XCTAssertEqual(g.typecast(g.c.actor),"Horror")
        // reputation and the guild
        g.c.actor?.rep = 15; XCTAssertTrue(g.blackballed)
        g.c.actor?.rep = 60
        XCTAssertNil(g.actorAction("guildJoin").ask); XCTAssertEqual(g.c.actor?.guild,true)
        // other work
        g.c.yr = YearFlags(); _ = g.actorAction("stageDo"); XCTAssertTrue(g.c.actor?.credits.contains { $0.role == "Stage" } == true)
        g.c.yr = YearFlags(); _ = g.actorAction("realityDo"); XCTAssertTrue(g.c.actor?.credits.contains { $0.role == "Reality" } == true)
        XCTAssertEqual(g.speakingCredits(g.c.actor), g.c.actor!.credits.filter { $0.role != "Extra" && $0.role != "Reality" }.count)
        g.c.yr = YearFlags(); _ = g.actorAction("voiceDo|0")
        g.c.yr = YearFlags(); _ = g.actorAction("cameoDo"); XCTAssertTrue(g.c.actor?.credits.contains { $0.role == "Cameo" } == true)
        // a hit film: premiere, awards, sequel offer
        var sawCarpet = false, sawAward = false, sawSequel = false, offer: [ActorCareer.Franchise]? = nil
        for seed in 0..<60 where !(sawCarpet && sawAward && sawSequel) {
            g.s.pending = nil; g.s.pq = nil; g.c.yr = YearFlags(); g.s.rng = Mulberry(seed:UInt32(seed))
            g.c.actor?.fr = nil; g.c.actor?.awards = nil
            g.c.actor?.film = .init(title:"Glass Mile",role:"Lead",part:"a getaway driver",genre:"Thriller",studio:"Kite & Key",year:29,rate:1_000_000,cut:0,score:95,script:100,perf:100,fame:90,budget:20_000_000,share:0,cast:[],pop:100)
            g.finishFilm(); g.awardSeason()
            var kinds: [String] = [], guardN = 0
            while let p = g.s.pending, guardN < 20 { kinds.append(p.kind); g.choose(0); guardN += 1 }
            sawCarpet = sawCarpet || kinds.contains("carpet"); sawAward = sawAward || kinds.contains("award")
            if g.c.actor?.fr?.contains(where: { $0.kind == "sequel" }) == true { sawSequel = true; offer = g.c.actor?.fr }
        }
        g.c.actor?.fr = offer
        XCTAssertTrue(sawCarpet); XCTAssertTrue(sawAward); XCTAssertTrue(sawSequel)
        // the sequel shows on the board and can be booked with the old cast
        g.c.yr = YearFlags()
        let fr = try XCTUnwrap(g.c.actor?.fr?.first { $0.kind == "sequel" })
        let row = try XCTUnwrap(g.castingBoard("film").first { $0.fr == fr.id })
        g.c.actor?.film = nil
        _ = g.actorAction("take|" + row.key)
        XCTAssertEqual(g.c.actor?.film?.title, fr.title)
        XCTAssertGreaterThanOrEqual(g.c.actor?.film?.cast?.count ?? 0, 2)
        // residuals pay out
        g.c.actor?.film = nil; g.c.actor?.credits.insert(.init(title:"Old",role:"Lead",age:g.c.age - 2,net:1_000_000,genre:"Drama"),at:0)
        let m0 = g.c.money; g.actorYear(); XCTAssertGreaterThan(g.c.money, m0)
        // scandals and fan events open prompts
        var sawScandal = false
        for seed in 0..<400 where !sawScandal { g.s.pending = nil; g.s.rng = Mulberry(seed:UInt32(seed)); g.scandalCheck(); sawScandal = g.s.pending?.kind == "scandal" }
        XCTAssertTrue(sawScandal)
        let rp = g.actRep(g.c.actor); g.choose(2); XCTAssertLessThan(g.actRep(g.c.actor), rp)
        // legacy honors
        g.s.pending = nil; g.c.age = 62; g.c.actor?.rep = 90; g.c.actor?.renown = 95
        for i in 0..<30 { g.c.actor?.credits.append(.init(title:"X\(i)",role:"Lead",age:20,net:1,genre:"Drama")) }
        g.legacyCheck(); XCTAssertEqual(g.s.pending?.kind, "legacy"); g.choose(0)
        XCTAssertTrue(g.c.actor?.legacy?.contains { $0.done } == true)
    }

}

extension CoreTests {
    func testPublicFameAndMoodConsequences() throws {
        let g = try makeGame()
        func setup(_ renown: Int = 80) {
            g.newLife(nil, nil, nil, country: "United States")
            g.s.pending = nil; g.s.pq = nil; g.c.age = 35; g.c.money = 100_000
            g.c.actor = ActorCareer(); g.c.actor?.renown = renown; g.c.actor?.rep = 60
            g.c.st.mood = 50
        }
        func scandal(_ i: Int, _ seed: UInt32) {
            var p = Pending(kind: "scandal", text: "Scandal", choices: g.opts(["Apologize", "Deny", "Lay low", "PR"]))
            p.ctx = ["cost": "25000"]; g.s.pending = p; g.s.rng = Mulberry(seed: seed)
            g.choose(i)
        }
        setup(); scandal(1, 4)
        XCTAssertEqual(g.fame, 64); XCTAssertEqual(g.c.st.mood, 37); XCTAssertEqual(g.actRep(g.c.actor), 46)
        setup(); scandal(0, 4)
        XCTAssertEqual(g.fame, 78); XCTAssertEqual(g.c.st.mood, 48)   // an apology still costs a little
        setup(100); scandal(1, 4)
        XCTAssertEqual(g.fame, 84); XCTAssertEqual(g.c.st.mood, 37)
        setup(); g.c.fameDev = 80; g.s.rng = Mulberry(seed: 4)
        XCTAssertTrue(g.fameAction("crash|confirm").ok)
        XCTAssertEqual(g.fame, 70); XCTAssertEqual(g.c.st.mood, 42)
        setup()
        let event = try XCTUnwrap(g.events.first { $0.id == "f_scam_brand" })
        g.present(event); g.choose(2)
        XCTAssertEqual(g.fame, 68); XCTAssertEqual(g.c.st.mood, 40)
        setup(100); g.publicFameChange(-16); XCTAssertEqual(g.fame, 84)
        g.publicFameChange(50); XCTAssertEqual(g.fame, 95)   // big stars gain slowly
    }
}

extension CoreTests {
    func testAwardSpeechIntensityMeters() throws {
        let g = try makeGame()
        g.newLife(nil,nil,nil,country:"United States")
        g.c.age = 30; g.c.actor = ActorCareer(); g.s.pending = nil
        var p = Pending(kind:"award",title:"Acceptance Speech",cat:"Awards",text:"Set the tone",choices:[PChoice(id:0,text:"Give the speech")])
        p.step = 2; p.sl = [100,40,0]
        g.resolveAward(p,0)
        XCTAssertNil(g.verdictRows)
        XCTAssertEqual(g.verdictMeters.map { $0.label },["Gratitude","Length","Smugness"])
        XCTAssertEqual(g.verdictMeters.map { $0.value },[100,40,0])
        XCTAssertTrue(g.verdictMeters.allSatisfy { $0.tone == "intensity" && $0.delta == nil })
        g.setVerdict("Other result","yes")
        XCTAssertTrue(g.verdictMeters.isEmpty)
    }
    func testCompetitiveAwardNominationsAndWins() throws {
        let g = try makeGame()
        g.newLife(nil, nil, nil, country: "United States")
        g.c.age = 35; g.s.pending = nil; g.c.actor = ActorCareer()
        g.c.actor?.rep = 100
        for perf in 69...100 {
            XCTAssertGreaterThan(g.awardNominationChance("mine",perf,90,90,80), g.awardNominationChance("mine",perf - 1,90,90,80))
            XCTAssertGreaterThanOrEqual(g.awardBaseOdds("mine",perf,90,90,80), g.awardBaseOdds("mine",perf - 1,90,90,80))
        }
        let nomin = g.awardNominationChance("mine",100,100,100,100)
        let base = g.awardBaseOdds("mine",100,100,100,100)
        XCTAssertEqual(nomin,0.2274,accuracy:0.000001)
        XCTAssertEqual(base,35)
        XCTAssertEqual(g.awardWinChance(base,"mine",0,true),0.38,accuracy:0.000001)
        XCTAssertEqual(g.awardWinChance(100,"mine",0,true),0.47,accuracy:0.000001)
        XCTAssertEqual(g.awardNominationChance("mine",100,100,100,100,100),0.2594,accuracy:0.000001)
        XCTAssertEqual(g.awardBaseOdds("mine",100,100,100,100,100),39)
        XCTAssertGreaterThan(g.awardNominationChance("mine",90,90,90,80,100),g.awardNominationChance("mine",90,90,90,80,50))
        XCTAssertGreaterThan(g.awardBaseOdds("mine",90,90,90,80,100),g.awardBaseOdds("mine",90,90,90,80,50))
        XCTAssertEqual(g.awardNominationChance("show",90,90,90,80,0),g.awardNominationChance("show",90,90,90,80,100))
        XCTAssertEqual(g.awardBaseOdds("co",90,90,90,80,0),g.awardBaseOdds("co",90,90,90,80,100))
        XCTAssertLessThan(g.awardWinChance(base,"mine",3,true),g.awardWinChance(base,"mine",2,true))
        XCTAssertLessThan(g.awardWinChance(base,"mine",10,true),g.awardWinChance(base,"mine",3,true))
        XCTAssertGreaterThan(g.awardWinChance(base,"mine",100,true),0)
        let credit = ActorCareer.Credit(title:"Test",role:"Lead",age:35,net:0,perf:100,critical:100,audience:100)
        g.c.actor?.credits = [credit]
        g.s.rng = Mulberry(seed:4)
        g.awardCheck(title:"Test",role:"Lead",perf:100,cast:[],tv:false,credit:credit)
        // Test many seeded ceremonies: both significant competition and a chance to be nominated.
        var nominated = 0
        for seed in 0..<1000 {
            g.s.pending = nil; g.s.pq = nil; g.s.rng = Mulberry(seed: UInt32(seed)); g.c.actor?.noms = nil
            g.awardCheck(title:"Test",role:"Lead",perf:100,cast:[],tv:false,credit:credit)
            g.awardSeason()
            if g.s.pending?.ctx?["noms"]?.contains("|mine|") == true { nominated += 1 }
        }
        XCTAssertGreaterThan(nominated,170); XCTAssertLessThan(nominated,290)
        g.c.fameDev = 100
        var famousNominated = 0
        for seed in 0..<1000 {
            g.s.pending = nil; g.s.pq = nil; g.s.rng = Mulberry(seed: UInt32(seed)); g.c.actor?.noms = nil
            g.awardCheck(title:"Test",role:"Lead",perf:100,cast:[],tv:false,credit:credit)
            g.awardSeason()
            if g.s.pending?.ctx?["noms"]?.contains("|mine||39") == true { famousNominated += 1 }
        }
        XCTAssertGreaterThan(famousNominated,nominated)
        var p = Pending(kind:"award",text:"Test",choices:g.opts(["Attend","Watch"]))
        p.ctx = ["t":"Test","nm":"Golden Lantern Awards","noms":"Best Lead Performance|mine||35"]
        g.s.pending = nil; g.s.rng = Mulberry(seed:910); g.awardResolve(p, attend:false)
        XCTAssertEqual(g.c.actor?.awards?.last?.won,true)
        g.c.actor?.awards = Array(repeating:.init(title:"Old",cat:"Acting",nm:"Test",age:30,won:true,mine:true),count:100)
        g.s.rng = Mulberry(seed:910); g.awardResolve(p, attend:false)
        XCTAssertEqual(g.c.actor?.awards?.count,101)
        XCTAssertEqual(g.c.actor?.awards?.last?.won,true)
    }
}

extension CoreTests {
    func testActingAwardTeamwork() throws {
        let g = try makeGame()
        g.newLife(nil,nil,nil,country:"United States")
        g.s.pending = nil; g.c.age = 35; g.c.money = 100_000; g.c.fameDev = 100
        g.c.actor = ActorCareer(); g.c.actor?.skill = 100; g.c.actor?.rep = 100
        g.c.actor?.film = .init(title:"Test",role:"Lead",part:"River",genre:"Drama",studio:"Studio",year:35,rate:1000,cut:0,score:100,script:100,perf:100,fame:100,budget:1_000_000,share:0,pop:100)
        g.prepareActorCast()
        let cast = try XCTUnwrap(g.c.actor?.film?.cast)
        let co = cast.filter { !["Director","Producer"].contains($0.role) }
        for m in cast {
            if let ix = g.c.people.firstIndex(where: { $0.id == m.id }) { g.c.people[ix].close = 50 }
        }
        XCTAssertEqual(g.awardTeamwork(cast,100,100,100,0,0),0)
        let director = try XCTUnwrap(cast.first(where: { $0.role == "Director" })?.id)
        let directorIx = try XCTUnwrap(g.c.people.firstIndex(where: {$0.id == director}))
        g.c.people[directorIx].close = 100
        XCTAssertGreaterThan(g.awardTeamwork(cast,100,100,100,0,0),0)
        g.c.people[directorIx].close = 50
        let id = try XCTUnwrap(co.first?.id)
        let ix = try XCTUnwrap(g.c.people.firstIndex(where: {$0.id == id}))
        g.c.people[ix].close = 0; g.s.rng = Mulberry(seed:4)
        XCTAssertTrue(g.actorAction("contactDo:rehearse|" + id).ok)
        XCTAssertEqual(g.c.actor?.film?.teamRehearsals ?? 0,0)
        g.c.people[ix].close = 100; g.s.rng = Mulberry(seed:910)
        XCTAssertTrue(g.actorAction("contactDo:rehearse|" + id).ok)
        XCTAssertEqual(g.c.actor?.film?.teamRehearsals,1)
        XCTAssertTrue(g.actorAction("practice").ok); XCTAssertTrue(g.actorAction("develop").ok)
        XCTAssertEqual(g.c.actor?.film?.awardPrep,2)
        for m in cast {
            if let ix = g.c.people.firstIndex(where: { $0.id == m.id }) { g.c.people[ix].close = 100 }
        }
        XCTAssertEqual(g.awardTeamwork(cast,100,100,100,6,4),1,accuracy:0.000001)
        g.c.people[directorIx].close = 50
        XCTAssertLessThan(g.awardTeamwork(cast,100,100,100,6,4),1)
        g.c.people[directorIx].close = 100
        XCTAssertLessThan(g.awardTeamwork(cast,80,100,100,6,4),1)
        XCTAssertLessThan(g.awardTeamwork(cast,100,100,100,0,4),1)
        XCTAssertLessThan(g.awardTeamwork(cast,100,100,100,6,0),1)
        XCTAssertEqual(g.awardNominationChance("mine",100,100,100,100,100,1),0.2914,accuracy:0.000001)
        let base = g.awardBaseOdds("mine",100,100,100,100,100,1)
        XCTAssertEqual(base,44); XCTAssertEqual(g.awardWinChance(base,"mine",0,true),0.47,accuracy:0.000001)
        g.c.age += 1; g.c.yr = YearFlags()
        XCTAssertEqual(g.c.actor?.film?.teamRehearsals,1); XCTAssertEqual(g.c.actor?.film?.awardPrep,2)
        g.c.actor?.film = nil
        g.c.actor?.show = .init(title:"Series",role:"Lead",part:"River",genre:"Drama",studio:"Studio",year:g.c.age-1,season:1,rate:1000,episodes:10,cut:0,pop:100,script:100,perf:100,cast:cast,teamRehearsals:6,awardPrep:4)
        g.s.rng = Mulberry(seed:1); g.finishSeries()
        XCTAssertEqual(g.c.actor?.show?.teamRehearsals,0); XCTAssertEqual(g.c.actor?.show?.awardPrep,0)
    }
}

extension CoreTests {
    func testEventPromptConsistency() throws {
        let g = try makeGame()
        func fresh() {
            g.newLife(nil, nil, nil, country: "United States")
            g.s.pending = nil; g.s.pq = nil; g.c.age = 35; g.c.money = 100_000
            g.c.fameDev = 70; g.c.st.mood = 50
        }
        let tabloid = try XCTUnwrap(g.events.first { $0.id == "f_tabloid" })
        XCTAssertEqual(tabloid.choices?[0].chance, 0.95)
        fresh(); g.present(tabloid); g.s.rng = Mulberry(seed: 4); g.choose(0)
        XCTAssertEqual(g.c.money, 175_000); XCTAssertGreaterThan(g.fame, 70); XCTAssertGreaterThan(g.c.st.mood, 50)
        fresh(); g.present(tabloid); g.s.rng = Mulberry(seed: 36); g.choose(0)
        XCTAssertEqual(g.c.money, 60_000); XCTAssertLessThan(g.fame, 70); XCTAssertLessThan(g.c.st.mood, 50)
        let loan = try XCTUnwrap(g.events.first { $0.id == "p_borrow" })
        fresh(); g.present(loan); g.s.rng = Mulberry(seed: 1); g.choose(0)
        XCTAssertEqual(g.c.money, 100_000)
        fresh(); g.present(loan); g.s.rng = Mulberry(seed: 36); g.choose(0)
        XCTAssertEqual(g.c.money, 99_900)
        let driving = try XCTUnwrap(g.events.first { $0.id == "t_drivers_test" })
        g.newLife(nil, nil, nil, country: "Singapore"); g.c.age = 16
        XCTAssertFalse(g.eligible(driving))
        let grandchild = try XCTUnwrap(g.events.first { $0.id == "s_grandkid" })
        let visit = try XCTUnwrap(g.events.first { $0.id == "s_grandkid_visit" })
        fresh(); g.c.age = 65
        XCTAssertFalse(g.eligible(visit)); XCTAssertFalse(g.eligible(grandchild))
        g.c.people.append(g.mkPerson("child", nil, 8, g.c.last, 60))
        XCTAssertFalse(g.eligible(grandchild))
        g.c.people.append(g.mkPerson("child", nil, 25, g.c.last, 60))
        XCTAssertTrue(g.eligible(grandchild))
        g.happen(grandchild); XCTAssertTrue(g.eligible(visit))
    }

    func testSlowFameAndStudioProfitShare() throws {
        let g = try makeGame(); g.newLife(nil,nil,nil,country:"United States"); g.s.pending = nil
        var a = ActorCareer(); a.renown = 40
        var total = 0
        for _ in 0..<400 { total += g.renownGain(a, 10) }
        XCTAssertLessThan(total, 400 * 2); XCTAssertGreaterThan(total, 400 / 2)   // ~1.2 per 10 below superstar
        a.renown = 95; XCTAssertTrue((1...2).contains(g.renownGain(a, 10)))
        let r = CastingCall(key:"k",title:"T",genre:"Drama",job:"actor",role:"Lead",rating:"PG",director:"D",studio:"S",part:"P",season:1,script:50,tier:2,score:50,episodes:1,rate:1000,budget:1000000)
        g.c.fameDev = 20; a.skill = 80; XCTAssertEqual(g.filmShareOdds(a, r, 1), 0)
        a.renown = 60; a.skill = 70; g.c.fameDev = 60
        a.credits = (0..<5).map { _ in .init(title:"T",role:"Supporting",age:30,net:1,season:1,impact:50,retention:50,hit:false) }
        let mid = g.filmShareOdds(a, r, 1)
        a.renown = 95; a.skill = 95; g.c.fameDev = 95
        a.credits = (0..<12).map { _ in .init(title:"T",role:"Lead",age:30,net:1,season:1,impact:90,retention:90,hit:true) }
        let star = g.filmShareOdds(a, r, 5)
        XCTAssertGreaterThan(mid, 0); XCTAssertGreaterThan(star, 70)
    }

    func testRebootPromptAndParallelProjects() throws {
        let g = try makeGame(); g.newLife(nil,nil,nil,country:"United States"); g.s.pending = nil
        g.c.age = 45; g.c.money = 500000
        var a = ActorCareer(); a.skill = 70; a.renown = 60
        var old = ActorCareer.Credit(title:"Old Hit",role:"Lead",age:25,net:100000,season:nil,impact:90,retention:90,hit:true)
        old.genre = "Action"; old.studio = "Kite & Key"; old.rate = 80000; old.part = "Captain Vale"
        a.credits = [old]; g.c.actor = a
        // busy: never prompts
        g.c.actor?.film = ActorCareer.Film(title:"Busy",role:"Lead",part:"X",genre:"Drama",studio:"S",year:45,rate:1000,cut:0,score:50,script:50,perf:40,fame:10,budget:1000000,share:0,cast:[],pop:50)
        for seed in 0..<300 { g.s.rng = Mulberry(seed: UInt32(seed)); g.c.actor?.rbN = 0; g.c.actor?.rbAge = nil; g.c.actor?.fr = []; g.c.actor?.credits[0].reb = nil; g.rebootCheck() }
        XCTAssertNil(g.s.pending)
        g.c.actor?.film = nil
        var found: Int? = nil
        for seed in 0..<300 where found == nil {
            g.s.rng = Mulberry(seed: UInt32(seed)); g.s.pending = nil
            g.c.actor?.rbN = 0; g.c.actor?.rbAge = nil; g.c.actor?.fr = []; g.c.actor?.credits[0].reb = nil
            g.rebootCheck(); if g.s.pending != nil { found = seed }
        }
        let p = try XCTUnwrap(g.s.pending); XCTAssertEqual(p.kind, "reboot"); XCTAssertEqual(p.choices.count, 3)
        XCTAssertTrue((p.rows ?? []).contains { $0[0] == "Guaranteed fee" })
        g.s.pending = nil; g.resolveReboot(p, 0)
        XCTAssertNotNil(g.c.actor?.film)
        g.s.pending = nil; g.s.pq = nil
        let tvRow = try XCTUnwrap(g.castingBoard("tv").first(where: { $0.tier > 0 }))
        var u = g.c.yr.uses ?? [:]; u["offer" + tvRow.key] = 1; g.c.yr.uses = u
        _ = g.actorAction("take|" + tvRow.key)
        XCTAssertNotNil(g.c.actor?.show); XCTAssertNotNil(g.c.actor?.film)
        g.s.pending = nil; g.s.pq = nil
        _ = g.actorAction("focus"); XCTAssertEqual(g.projFocus, "film")
        for _ in 0..<3 { XCTAssertTrue(g.actorAction("practice").ok) }
        XCTAssertFalse(g.actorAction("practice").ok)
        XCTAssertTrue(g.actorAction("develop").ok)
        _ = g.actorAction("focus")
        for _ in 0..<3 { XCTAssertTrue(g.actorAction("practice").ok) }
        XCTAssertFalse(g.actorAction("practice").ok)
        XCTAssertTrue(g.actorAction("develop").ok)
        XCTAssertEqual(g.yrCount("lines"), 3)
        XCTAssertEqual(g.yrCount("linesFilm"), 3)
    }

    func testLoveAndParentingActions() throws {
        let g = try makeGame(); g.newLife(nil,nil,"female",country:"United States"); g.s.pending = nil
        g.c.age = 14
        XCTAssertFalse(g.loveSearch("app").ok)
        XCTAssertTrue(g.loveSearch("date").ok)
        XCTAssertLessThan(g.s.pending?.person?.age ?? 99,18)
        g.choose(4)
        g.c.age = 25; g.c.money = 500000; g.c.yr = YearFlags()
        XCTAssertFalse(g.loveSearch("celebrity").ok)
        XCTAssertTrue(g.loveSearch("lgbt").ok)
        XCTAssertEqual(g.s.pending?.person?.g,g.c.g); g.choose(4)
        g.c.fameDev = 60
        XCTAssertTrue(g.loveSearch("celebrity").ok)
        XCTAssertGreaterThanOrEqual(g.s.pending?.person?.actorFame ?? 0,30); g.choose(4)
        let child = g.mkPerson("child","male",8,nil,50)
        g.c.people.append(child)
        let form = try XCTUnwrap(g.personForm("parenttime",child.id)?.ask)
        XCTAssertTrue(g.personDo(form,"go",0).ok)
        XCTAssertEqual(g.person(child.id)?.close,59)
        XCTAssertFalse(g.personDo(form,"go",0).ok)
        XCTAssertFalse(g.personActions(child).contains("intimacy"))
    }
    func testUniqueActorCharacterNames() throws {
        let g = try makeGame(); g.newLife("Tyler","Brown","male",country:"United States")
        g.c.age = 31
        var a = ActorCareer()
        a.credits = [
            .init(title:"Frenemies",role:"Regular",age:30,net:10,season:5,part:"Sam Ortiz"),
            .init(title:"Frenemies",role:"Regular",age:28,net:10,season:2,part:"Sam Ortiz"),
            .init(title:"The Sopranoes",role:"Regular",age:31,net:10,season:1,part:"Sam Ortiz")
        ]
        a.show = .init(title:"The Sopranoes",role:"Regular",part:"Sam Ortiz",genre:"Drama",studio:"S",year:31,season:2,rate:1000,episodes:10,cut:0,pop:80,script:80,perf:80,cast:[])
        g.c.actor = a; g.repairActorNames()
        XCTAssertEqual(g.c.actor?.credits[0].part,"Sam Ortiz")
        XCTAssertEqual(g.c.actor?.credits[1].part,"Sam Ortiz")
        XCTAssertNotEqual(g.c.actor?.show?.part,"Sam Ortiz")
        XCTAssertEqual(g.c.actor?.show?.part,g.c.actor?.credits[2].part)
        let repaired = g.c.actor; g.repairActorNames(); XCTAssertEqual(g.c.actor,repaired)
        g.c.actor?.show = nil
        var names: [String:String] = [:]
        for age in 32...60 {
            g.c.age = age
            for kind in ["film","tv","voice"] {
                for row in g.castingBoard(kind) {
                    let key = kind + "|" + row.title
                    if let old = names[key] { XCTAssertEqual(old,row.part) }
                    names[key] = row.part
                }
            }
        }
        XCTAssertEqual(Set(names.values).count,names.count)
    }

    func testMultiPictureAgreement() throws {
        let g = try makeGame(); g.newLife("Tyler","Brown","male",country:"United States"); g.c.age = 30
        var a = ActorCareer(); a.skill = 100; a.renown = 90
        a.universe = .init(i:0,stage:"tested",n:0,total:3,rate:1000000,share:1,exclusive:true,pop:90,fans:0,last:30,history:[])
        g.c.actor = a
        XCTAssertTrue(g.actorAction("universeSign").ok)
        XCTAssertTrue(g.actorAction("universeBookDo").ok)
        XCTAssertFalse(g.actorAction("universeBookDo").ok)
        g.c.actor?.film?.perf = 100; g.c.age += 1; g.c.yr = YearFlags()
        g.finishFilm()
        XCTAssertEqual(g.c.actor?.universe?.n,1)
        XCTAssertEqual(g.c.actor?.credits.first?.universe,true)
        XCTAssertEqual(g.universeRate(g.c.actor!.universe!),1180000)
    }


    func testArrestAndPrisonHitActingCareer() throws {
        let g = try makeGame(); g.newLife(nil,nil,nil,country:"United States"); g.s.pending = nil; g.c.age = 30
        var a = ActorCareer(); a.skill = 80; a.rep = 80
        a.credits = [.init(title:"T",role:"Lead",age:29,net:1000)]
        a.film = ActorCareer.Film(title:"Busy",role:"Lead",part:"X",genre:"Drama",studio:"S",year:30,rate:1000,cut:0,score:50,script:50,perf:40,fame:10,budget:1000000,share:0,cast:[],pop:50)
        g.c.actor = a
        g.sendToPrison(3,"theft")
        XCTAssertNil(g.c.actor?.film); XCTAssertEqual(g.c.actor?.rep, 55); XCTAssertEqual(g.c.actor?.crimeAge, 30)
        XCTAssertEqual(g.legalHeat(g.c.actor!), 6)
    }

    func testHomeActionsGrudgesAndHeat() throws {
        let g = try makeGame(); g.newLife(nil,nil,nil,country:"United States"); g.s.pending = nil; g.c.age = 12
        XCTAssertTrue(g.homeAct("chores","lawn").ok); XCTAssertGreaterThan(g.c.money, 0)
        let p = try XCTUnwrap(g.parents.first)
        _ = g.interact("insult", p.id)
        XCTAssertTrue(g.personActions(try XCTUnwrap(g.person(p.id))).contains("apologise"))
        g.addHeat(70); g.yHeat(); XCTAssertEqual(g.c.heat, 55)
        g.c.age = 20; XCTAssertFalse(g.homeAct("chores","lawn").ok)
    }
}

extension CoreTests {
    /// A roadshow that can't fail to sell out: demand is pushed to the top before the price is set.
    private func float(_ g: Game, file: StaticString = #filePath, line: UInt = #line) {
        for _ in 0..<40 where g.c.biz?.pub == nil {
            g.c.yr = YearFlags(); XCTAssertNotNil(g.bizAction("roadGo", 1).ask, file: file, line: line)
            for _ in 0..<3 { XCTAssertNotNil(g.bizAction("pitch|0").ask) }
            g.c.biz?.road?.dem = 100; _ = g.bizAction("offerDo", 1)
        }
        XCTAssertNotNil(g.c.biz?.pub, file: file, line: line); g.s.pending = nil; g.s.pq = nil
    }
    func testBusinessStartRunSell() throws {
        let g = try makeGame(); g.newLife(nil, nil, nil, country: "United States"); g.c.age = 30; g.c.money = 50_000_000; g.c.job = nil; g.s.pending = nil
        XCTAssertNotNil(g.bizAction("found|carwash").ask)
        XCTAssertNotNil(g.bizAction("foundDo|carwash").ask)
        XCTAssertEqual(g.c.biz?.ind, "carwash"); XCTAssertEqual(g.c.biz?.staff.count, 4); XCTAssertTrue(g.occupation.hasPrefix("CEO of"))
        _ = g.bizAction("salaryDo", 10_000); XCTAssertEqual(g.c.biz?.salary, 10_000)
        XCTAssertFalse(g.bizAction("sell").ok); XCTAssertNil(g.bizAction("sell").ask)
        g.c.age += 1; g.c.yr = YearFlags(); g.bizYear(); g.s.pending = nil; g.s.pq = nil
        XCTAssertEqual(g.c.biz?.reports.count, 1)
        XCTAssertNotNil(g.bizAction("sell").ask); XCTAssertTrue(g.bizAction("sellDo").ok); XCTAssertNil(g.c.biz)
        g.c.age += 1; g.c.yr = YearFlags()
        g.c.money = 2_000_000_000
        let listing = g.bizMarket().sale[0]
        XCTAssertNotNil(g.bizAction("buy|\(listing.id)", listing.price).ask)
        XCTAssertEqual(g.c.biz?.name, listing.name)
        XCTAssertLessThan(Double(g.bizValue(g.c.biz)), Double(listing.price) * 1.15)
    }
    func testBusinessHasNoEarningsCap() throws {
        let g = try makeGame(); g.newLife(nil, nil, nil); g.c.age = 35; g.c.money = 5_000_000_000; g.c.job = nil; g.s.pending = nil; g.s.pq = nil
        _ = g.bizAction("foundDo|carwash"); g.c.biz?.capital = 1_000_000_000
        let p = g.c.biz!.products[0], one = g.bizDemandUnits(g.c.biz!, p)
        // As many as you like: private at a rising price, public far cheaper.
        XCTAssertTrue(g.bizAction("openDo", 2).ok); XCTAssertEqual(g.c.biz?.locs, 3); XCTAssertEqual(g.bizHeads(g.c.biz!), 4); XCTAssertEqual(g.bizCrewLine(g.c.biz!), "Short 8 people · 4 of 12"); _ = g.bizAction("hireDo", 8)
        let dear = g.bizOpenCost(g.c.biz!); XCTAssertEqual(dear, jsRound(Double(g.bizPx(360_000)) * 1.16))
        g.c.biz?.pub = BizPublic(shares: 1_000_000, price: 50, change: 0, conf: 60, payout: 0, hist: [], year: 30); XCTAssertLessThan(g.bizOpenCost(g.c.biz!), dear)
        g.c.biz?.locs = 51; g.c.biz?.crew = 204; XCTAssertTrue(g.bizAction("openDo", 51).ok); XCTAssertEqual(g.c.biz?.locs, 102)
        XCTAssertGreaterThan(g.bizDemandUnits(g.c.biz!, p), one * 40)
        XCTAssertGreaterThanOrEqual(g.bizHeads(g.c.biz!), 204)
        for _ in 0..<12 { XCTAssertTrue(g.bizAction("newDo", 0).ok) }
        XCTAssertEqual(g.c.biz?.products.count, 14)
    }
    func testBusinessGoesPublic() throws {
        let g = try makeGame(); g.newLife(nil, nil, nil); g.c.age = 35; g.c.money = 5_000_000_000; g.c.job = nil; g.s.pending = nil; g.s.pq = nil
        _ = g.bizAction("foundDo|jewelry")
        g.c.biz?.years = 4; g.c.biz?.net = 900_000; g.c.biz?.capital = 4_000_000
        func adds() { let b = g.c.biz!; XCTAssertEqual(b.stake + (b.holders ?? []).reduce(0) { $0 + $1.pct }, 100, accuracy: 0.01) }
        float(g); XCTAssertNotNil(g.c.biz?.pub); XCTAssertEqual(g.c.biz!.stake, 75, accuracy: 0.01); adds()
        XCTAssertTrue(g.bizAction("meetingDo", 1).ok); XCTAssertTrue(g.bizAction("divsDo", 2).ok)
        XCTAssertFalse(g.bizAction("sellSharesDo", 1).ok)
        g.c.age += 1; g.c.yr = YearFlags()
        XCTAssertTrue(g.bizAction("sellSharesDo", 1).ok); adds()
        // Selling and buying back in the same year isn't allowed.
        XCTAssertFalse(g.bizAction("buySharesDo", 0).ok); g.c.age += 1; g.c.yr = YearFlags()
        XCTAssertTrue(g.bizAction("buySharesDo", 0).ok); XCTAssertTrue(g.bizAction("buybackDo").ok); XCTAssertTrue(g.bizAction("issueDo").ok); adds()
        XCTAssertTrue(g.bizAction("privateDo").ok); XCTAssertNil(g.c.biz?.pub); XCTAssertEqual(g.c.biz?.stake, 100)
        // Every dilemma choice resolves.
        for (id, e) in Game.bizEvents { for i in e.2.indices {
            g.c.biz = nil; g.c.yr = YearFlags(); g.s.pending = nil; g.s.pq = nil; _ = g.bizAction("foundDo|carwash")
            g.bizEvent(id, total: 1_000_000); XCTAssertEqual(g.s.pending?.kind, "bizev"); g.choose(i); XCTAssertNotEqual(g.s.pending?.kind, "bizev")
        } }
    }
}

extension CoreTests {
    /// Acting and business connect to the rest of life (twin of web/test/career_life.js).
    private func adult(_ g: Game) {
        g.newLife(nil, nil, nil, country: "United States"); g.s.pending = nil; g.s.pq = nil; g.s.bizM = nil
        g.c.age = 30; g.c.money = 50_000_000; g.c.job = nil; g.c.people = []; g.c.ed.stage = "finished"; g.c.home = Home.simple("studio"); g.c.drvAsked = true; g.c.actor = nil
    }
    private func star(_ g: Game) { g.c.actor = ActorCareer(); g.c.actor?.skill = 80; g.c.actor?.renown = 60; g.c.actor?.rep = 80 }
    private func film(_ g: Game) -> ActorCareer.Film {
        .init(title: "Glass Harbor", role: "Lead", part: "Mara Vale", genre: "Drama", studio: "Test", year: g.c.age, rate: 1_000_000, cut: 0, score: 80, script: 80, perf: 50, fame: 50, budget: 40_000_000, share: 0, cast: [], pop: 60)
    }
    private func kinds(_ g: Game) -> [String] { ([g.s.pending].compactMap { $0 } + (g.s.pq ?? [])).map { $0.kind } }

    func testCareersCountAsWorkAndAreTaxed() throws {
        let g = try makeGame(); adult(g)
        func has(_ k: String, _ n: String) -> Bool { g.factors().F[k]?.contains { $0.0 == n } ?? false }
        XCTAssertFalse(g.hasWork); XCTAssertTrue(has("mood", "Unemployed"))
        _ = g.bizAction("foundDo|carwash")
        XCTAssertTrue(g.hasWork); XCTAssertFalse(has("mood", "Unemployed")); XCTAssertTrue(has("stress", "Running a company"))
        g.c.biz?.capital = 1_000_000; g.c.biz?.salary = 200_000; g.c.age += 1; g.bizYear(); g.s.pending = nil; g.s.pq = nil
        XCTAssertEqual(g.c.bizPay, 200_000)
        var before = g.c.money; g.yMoney()
        XCTAssertTrue(g.c.finance!.inc.contains { $0.name == "CEO salary" && $0.amount == 200_000 }); XCTAssertLessThan(g.c.money, before)
        XCTAssertNil(g.c.bizPay)
        adult(g); star(g); g.c.actor?.credits = [.init(title: "A", role: "Lead", age: 30, net: 1_000_000)]; g.c.money = 1_000_000
        before = g.c.money; g.yMoney()
        XCTAssertTrue(g.c.finance!.exp.contains { $0.name == "Income tax" && $0.amount > 100_000 }); XCTAssertLessThan(g.c.money, before)
        g.yMoney(); XCTAssertFalse(g.c.finance!.inc.contains { $0.name.hasPrefix("Acting") })
    }
    func testCareerPromptsLeaveRoomForLife() throws {
        let g = try makeGame(); var life = 0, career = 0
        for _ in 0..<60 {
            adult(g); star(g); g.c.actor?.film = film(g); g.ageUp()
            let k = kinds(g)
            if k.contains(where: { ["pressTour","carpet","award","industry","scandal","fan"].contains($0) }) { career += 1 }
            if k.contains(where: { ["event","meet"].contains($0) }) { life += 1 }
        }
        XCTAssertGreaterThan(career, 40); XCTAssertGreaterThan(life, 15)
        adult(g); star(g); g.c.people = [g.mkPerson("cast", nil, 40, nil, 30)]; g.yPeople(); g.c.age += 1; g.yPeople(); XCTAssertTrue(g.c.people.isEmpty)
    }
    func testCompanyTroubleAndLimits() throws {
        let g = try makeGame(); adult(g); _ = g.bizAction("foundDo|carwash"); g.c.biz?.capital = 1_000_000
        XCTAssertTrue(g.bizAction("loanDo", 100_000).ok); XCTAssertFalse(g.bizAction("loanDo", 100_000).ok)
        _ = g.bizAction("salaryDo", 1_000_000_000); XCTAssertLessThanOrEqual(g.c.biz!.salary, max(Pr.px(20000), g.c.biz!.capital - g.c.biz!.loan!))
        g.c.biz?.loan = 0; g.c.biz?.capital = 1_000_000_000_000; _ = g.bizAction("salaryDo", 500_000_000_000); XCTAssertEqual(g.c.biz?.salary, 500_000_000_000)
        // Demand drifts
        var was = g.bizMarket().d["carwash"]!
        for _ in 0..<200 { g.c.age += 1; let d = g.bizMarket().d["carwash"]!; XCTAssertLessThanOrEqual(abs(d - was), 30); was = d }
        // The bank steps in, then the collapse has consequences
        adult(g); _ = g.bizAction("foundDo|carwash"); g.c.biz?.capital = -1_000_000_000; g.c.age += 1; g.bizYear()
        XCTAssertEqual(g.s.pending?.id, "bank"); XCTAssertNotNil(g.c.biz); g.choose(3); g.s.pending = nil; g.s.pq = nil
        let score = g.creditScore; g.c.age += 1; g.bizYear()
        XCTAssertNil(g.c.biz); XCTAssertEqual(g.s.pending?.id, "wages"); XCTAssertLessThan(g.creditScore, score); XCTAssertEqual(g.c.bizPast?.count, 1)
        // Prison, divorce, arrest
        adult(g); _ = g.bizAction("foundDo|carwash"); g.c.biz?.capital = 10_000_000; g.c.people = [g.mkPerson("spouse", nil, 30, nil, 80)]
        g.c.fugitive = true; g.c.age += 1; g.bizYear(); XCTAssertEqual(g.s.pending?.id, "care"); g.choose(0); XCTAssertEqual(g.c.biz?.care, "family")
        g.c.fugitive = false; g.s.pending = nil; g.s.pq = nil; g.splitCompany(g.c.people[0]); XCTAssertEqual(g.s.pending?.id, "split"); g.choose(0)
        XCTAssertEqual(g.c.biz!.stake, 70, accuracy: 0.01)
        g.c.biz?.brand = 20; g.actorArrestFallout(true); XCTAssertEqual(g.c.biz?.brand, 5)
        // Bankruptcy sells the company, clears loans and blocks new ones
        g.c.money = -500_000_000; g.c.loans = [Loan(id: "L", name: "x", orig: 1, bal: 5_000_000, rate: 0.1, pay: 1, left: 3, taken: 1)]; g.bankrupt()
        XCTAssertNil(g.c.biz); XCTAssertTrue(g.loanList.isEmpty); XCTAssertEqual(g.loanLimit, 0)
    }
    func testLifePromptsAllResolve() throws {
        let g = try makeGame(); var seen: [String: Set<Int>] = [:]
        for n in 0..<900 {
            adult(g); g.s.rng = Mulberry(seed: UInt32(n))
            switch n % 5 {
            case 0: g.c.stress = 95; star(g); g.c.actor?.film = film(g); g.actorLink(false)
            case 1: star(g); _ = g.bizAction("foundDo|carwash"); g.s.pending = nil; g.c.actor?.film = film(g); g.actorLink(false)
            case 2: g.c.people = [g.mkPerson("spouse", nil, 30, nil, 80)]; star(g); g.c.actor?.film = film(g); g.actorLink(false)
            case 3: _ = g.bizAction("foundDo|carwash"); g.c.biz?.years = 3; g.c.people = [g.mkPerson("spouse", nil, 30, nil, 40)]; g.lifeLink(0)
            default: g.c.famName = FamousName(from: "Ada", fame: 12); g.lifeLink(0)
            }
            guard let p = g.s.pending, p.kind == "link", let id = p.id else { continue }
            let i = (n / 5) % p.choices.count
            if !p.choices[i].ok { continue }
            let before = g.c; g.choose(i); XCTAssertNotEqual(before, g.c, "\(id) \(i)"); seen[id, default: []].insert(i)
        }
        for k in ["fit","clash","set","wed","name"] { XCTAssertGreaterThanOrEqual(seen[k]?.count ?? 0, 2, k) }
    }
    func testCareersReachTheNextGeneration() throws {
        let g = try makeGame(); adult(g); _ = g.bizAction("foundDo|carwash"); g.c.biz?.years = 9; g.c.age = 70; star(g)
        g.c.actor?.credits = (0..<6).map { .init(title: "F\($0)", role: "Lead", age: 60 + $0, net: 100_000, perf: 70 + $0) }; g.c.actor?.residLast = 9000
        let kid = g.mkPerson("child", nil, 30, nil, 80); g.c.people = [kid]; let name = g.c.biz!.name
        XCTAssertTrue(g.lifeAccomplishments().contains("Acted in 6 productions")); XCTAssertTrue(g.lifeAccomplishments().contains("Ran \(name) for 9 years"))
        XCTAssertEqual(g.graveCareer, "CEO of " + name)
        g.die("old age"); XCTAssertFalse(g.obituary().joined().contains("steady job"))
        XCTAssertTrue(g.continueAs(kid.id).ok); XCTAssertEqual(g.c.biz?.name, name); XCTAssertEqual(g.c.royal?.pay, 4500); XCTAssertNotNil(g.c.famName)
        g.ageUp(); XCTAssertTrue(g.s.pending?.id == "name" || (g.s.pq ?? []).contains { $0.id == "name" })
        adult(g); _ = g.bizAction("foundDo|carwash"); let young = g.mkPerson("child", nil, 9, nil, 80); g.c.people = [young]; let stake = g.bizStake(g.c.biz)
        g.die("old age"); _ = g.continueAs(young.id); XCTAssertNil(g.c.biz); XCTAssertGreaterThan(Double(g.c.money), Double(stake) * 0.85)
        // Old saves without any of the new fields still load.
        let data = try JSONEncoder().encode(g.s); XCTAssertEqual(try JSONDecoder().decode(type(of: g.s), from: data).c, g.c)
    }
    // MARK: The deeper CEO path
    func testIndustriesHaveTheirOwnPersonality() throws {
        let g = try makeGame(); XCTAssertEqual(g.bizSectorList.count, 13)
        for i in g.bizIndustries { XCTAssertEqual(i.types.count, 3); XCTAssertEqual(i.prices.count, 3); XCTAssertEqual(i.roles.count, 3); XCTAssertFalse(i.line.isEmpty); XCTAssertTrue(g.bizSectorList.contains { $0.id == i.sect }) }
        for x in g.bizSectorList {
            company(g, g.bizIndustries.first { $0.sect == x.id }!.id); g.c.biz?.capital = 2_000_000_000; g.c.biz?.rev = 9_000_000; let was = g.bizUp(g.c.biz!)
            XCTAssertNotNil(g.bizAction("tend").ask); XCTAssertTrue(g.bizAction("tendDo").ok); XCTAssertGreaterThan(g.bizUp(g.c.biz!), was)
            for i in 0..<2 {
                var n = 0; while g.s.pending == nil && n < 200 { g.c.biz?.up = 0; g.bizCheck(); n += 1 }
                XCTAssertEqual(g.s.pending?.id, "check"); g.choose(i); XCTAssertNotEqual(g.s.pending?.kind, "bizev"); quiet(g); g.verdict = nil
            }
            for _ in 0..<40 { g.c.biz?.up = 100; g.bizCheck(); XCTAssertNil(g.s.pending) }
        }
        company(g); XCTAssertFalse(g.bizAction("rx").ok); XCTAssertNil(g.bizAction("rx").ask)
        // A cheap country never rounds a price down to nothing.
        g.c.biz = nil; g.c.country = "Nigeria"; for i in g.bizIndustries { for t in i.types { XCTAssertGreaterThanOrEqual(g.bizBasePrice(t), 1) } }
    }
    func testDrugTrials() throws {
        let g = try makeGame(); company(g, "pharma"); g.c.biz?.capital = 2_000_000_000
        XCTAssertNotNil(g.bizAction("rx").ask); XCTAssertTrue(g.bizAction("rxDo", 2).ok); XCTAssertEqual(g.c.biz?.rx?.ph, 1)
        var ends: Set<String> = []
        for ph in 1...3 { for i in 0..<2 { for _ in 0..<12 {
            g.s.courtCase = nil; g.c.prison = nil; quiet(g); g.c.biz?.pat = nil; g.c.biz?.rx = BizTrial(k: 2, w: "paralysis", ph: ph, age: g.c.age - 1); g.bizRxTurn()
            let p = try XCTUnwrap(g.s.pending), k = p.ctx?["s"] ?? ""; ends.insert(k + "\(i)"); g.choose(i)
            if k == "win" { XCTAssertEqual(g.bizPat(g.c.biz!), i == 0 ? 0.7 : 0.98, accuracy: 0.001); XCTAssertNil(g.c.biz?.rx) }
            if k == "next" && i == 0 { XCTAssertEqual(g.c.biz?.rx?.ph, ph + 1) }
            if k == "fail" { if i == 0 { XCTAssertNil(g.c.biz?.rx) } else { XCTAssertTrue(g.c.biz?.rx?.hid == true || g.c.biz?.pat?.first?.hid == true) } }
        } } }
        XCTAssertEqual(ends.count, 6)
        var out = 0
        for _ in 0..<200 { company(g, "pharma"); g.s.courtCase = nil; g.c.biz?.pat = [BizPatent(w: "x", b: 0.3, until: 90, hid: true)]; if g.bizRxLeak() { out += 1; XCTAssertEqual(g.c.biz?.pat?.count, 0); XCTAssertNotNil(g.s.courtCase) } }
        XCTAssertGreaterThan(out, 25); XCTAssertLessThan(out, 80); g.s.courtCase = nil
    }
    func testInsiderTrading() throws {
        let g = try makeGame()
        func listed() { company(g); g.s.courtCase = nil; g.c.prison = nil; g.c.bizInside = nil; g.c.bizTrades = nil; g.c.money = 9_000_000; g.c.biz?.own = 70; g.c.biz?.holders = [BizHolder(name: "Public shareholders", pct: 30)]; g.c.biz?.pub = BizPublic(shares: 1_000_000, price: 50, change: 0, conf: 60, payout: 0, hist: [], year: g.c.age - 3, tip: BizTip(t: "A secret.", out: "News.", d: -0.3)) }
        listed(); let ask = try XCTUnwrap(g.bizAction("sellShares").ask); XCTAssertTrue(ask.rows.contains { $0.1.contains("22%") })
        for k in ["buyback","buybackDo","issue","issueDo","private","privateDo"] { let r = g.bizAction(k); XCTAssertFalse(r.ok); XCTAssertNil(r.ask) }
        g.c.biz?.invest = 7_000_000; g.c.biz?.based = nil; let m = g.c.money; XCTAssertTrue(g.bizAction("sellSharesDo", 2).ok)
        XCTAssertEqual(g.c.money - m, 4_200_000); XCTAssertEqual(g.bizBasis(g.c.biz!), 6_000_000); XCTAssertEqual(g.c.bizTrades, 1); XCTAssertEqual(g.c.bizInside?.p ?? 0, 0.4, accuracy: 0.001)
        var caught = 0
        for _ in 0..<200 {
            listed(); g.c.bizInside = BizInside(name: g.c.biz!.name, age: g.c.age - 1, p: 0.5, fine: 1_000_000); let had = g.c.money
            if g.bizInsideYear() { caught += 1; XCTAssertEqual(had - g.c.money, 1_000_000); XCTAssertEqual(g.s.courtCase?.crime, "insider trading"); XCTAssertEqual(g.c.biz?.pub?.ban, g.c.age + 5); g.s.courtCase = nil; g.s.pending = nil; g.c.biz?.pub?.tip = nil; XCTAssertNil(g.bizAction("buyShares").ask) }
            XCTAssertNil(g.c.bizInside)
        }
        XCTAssertGreaterThan(caught, 70); XCTAssertLessThan(caught, 130); g.s.courtCase = nil
        listed(); g.c.biz?.invest = 2_000_000_000; let had = g.c.money; XCTAssertTrue(g.bizAction("resignDo").ok); XCTAssertEqual(g.c.money - had, 22_050_000)
    }
    func testSuccession() throws {
        let g = try makeGame(); company(g); var a = g.mkPerson("child", nil, 25, g.c.last, 70), z = g.mkPerson("child", nil, 30, g.c.last, 70); a.smarts = 80; z.smarts = 40; g.c.people = [a, z]
        XCTAssertNotNil(g.bizAction("succ").ask); XCTAssertTrue(g.bizAction("succDo", 0).ok); XCTAssertEqual(g.c.biz?.heir?.id, a.id); XCTAssertEqual(g.person(a.id)?.close, 78); XCTAssertEqual(g.person(z.id)?.close, 64)
        let was = g.c.biz!.heir!.ready; XCTAssertTrue(g.bizAction("mentor").ok); XCTAssertGreaterThan(g.c.biz!.heir!.ready, was + 11); XCTAssertFalse(g.bizAction("mentor").ok)
        g.c.biz?.heir?.ready = 90; g.c.age = 66; XCTAssertFalse(g.retire().ok); XCTAssertTrue(g.bizAction("handDo").ok)
        XCTAssertFalse(g.hasWork); XCTAssertFalse(g.factors().F["mood"]!.contains { $0.0 == "Unemployed" }); XCTAssertTrue(g.occupation.hasPrefix("Owner of")); XCTAssertFalse(g.bizAction("work").ok); XCTAssertNotNil(g.bizAction("bonus").ask)
        g.c.bizPay = nil; for _ in 0..<5 { g.c.age += 1; g.c.yr = YearFlags(); g.bizYear(); quiet(g) }
        XCTAssertEqual(g.c.bizPay ?? 0, 0); XCTAssertGreaterThan(g.c.biz?.perf ?? 0, 65)
        XCTAssertNotNil(g.bizAction("takeback").ask); XCTAssertTrue(g.bizAction("takeDo").ok); XCTAssertTrue(g.hasWork)
        g.c.biz?.heir?.ready = 90; g.c.alive = false; XCTAssertTrue(g.continueAs(a.id).ok); XCTAssertEqual(g.c.biz?.perf, 76); XCTAssertNil(g.c.biz?.heir); XCTAssertNil(g.c.biz?.run)
        // The one in charge dies: somebody else steps in.
        company(g); g.c.alive = true; var k = g.mkPerson("child", nil, 25, g.c.last, 70); k.alive = false; g.c.people = [k]; g.c.biz?.heir = BizHeir(id: k.id, name: "Ada X", smarts: 60, ready: 80); g.c.biz?.run = true
        g.c.age += 1; g.bizYear(); XCTAssertNil(g.c.biz?.heir?.id); XCTAssertEqual(g.c.biz?.run, true); quiet(g)
        let data = try JSONEncoder().encode(g.s); XCTAssertEqual(try JSONDecoder().decode(type(of: g.s), from: data).c, g.c)
    }
    func testHealthTaxAndScaledCosts() throws {
        let g = try makeGame(); company(g); let sum = { g.bizDrive(g.c.biz!).reduce(0) { $0 + $1.1 } }
        g.c.st.health = 60; g.c.fit = 50; let mid = sum(); g.c.st.health = 90; g.c.fit = 80; XCTAssertEqual(sum() - mid, 2); g.c.st.health = 45; g.c.fit = 10; XCTAssertEqual(sum() - mid, -4)
        g.c.biz?.perf = 40; let most = 40 + g.bizHours.1; XCTAssertTrue(g.bizAction("work").ok); XCTAssertLessThan(g.c.st.health, 45); XCTAssertLessThanOrEqual(g.c.biz?.perf ?? 99, most)
        g.c.biz?.invest = 1_000_000; g.bizDraftOffer = 3_000_000; let m = g.c.money; XCTAssertTrue(g.bizAction("sellDo").ok); XCTAssertEqual(g.c.money - m, 2_600_000)
        func fee(_ locs: Int) -> Int { company(g); g.c.biz?.capital = 1_000_000_000; g.c.biz?.locs = locs; _ = g.bizAction("newDo", 0); return 1_000_000_000 - (g.c.biz?.capital ?? 0) }
        XCTAssertGreaterThan(fee(100), fee(1) * 30)
        company(g); g.c.biz?.capital = 1000; g.bizPrompt(g.T("BIZ_PROMPTS").array.first { $0["id"].string == "strike" }!); XCTAssertTrue((g.s.pending?.rows ?? []).joined().joined().contains("(debt)"))
    }
    // MARK: Quarterly results and activist investors
    private func listedCo(_ g: Game, own: Double = 30, hired: Bool = false) {
        company(g); g.s.courtCase = nil; g.c.prison = nil; g.c.bizInside = nil
        g.c.biz?.locs = 10; g.c.biz?.net = 1_000_000; g.c.biz?.rev = 5_000_000; g.c.biz?.perf = 60
        if hired { g.c.biz?.hired = true; g.c.biz?.own = 0; g.c.biz?.board = 60; g.c.biz?.salary = 100_000; g.c.biz?.holders = [BizHolder(name: "Kestrel Holdings", pct: 100)] }
        else { g.c.biz?.own = own; g.c.biz?.holders = [BizHolder(name: "Public shareholders", pct: 100 - own)]; g.c.biz?.pub = BizPublic(shares: 1_000_000, price: 50, change: 0, conf: 60, payout: 0, hist: [], year: 30) }
    }
    func testQuarterlyResults() throws {
        let g = try makeGame()
        for (net, good) in [(2_000_000, true), (300_000, false), (-500_000, false)] {
            listedCo(g); g.c.biz?.pub?.guide = 1; g.c.biz?.pub?.target = 1_000_000; g.c.biz?.net = net; g.c.biz?.bad = 1; g.c.biz?.good = 2
            var b = g.c.biz!; g.bizQuarters(&b); let q = try XCTUnwrap(b.qr)
            XCTAssertEqual(q.p.count, 4); XCTAssertEqual(Set(q.w).count, 4); XCTAssertEqual(q.m, good ? 0 : 4); XCTAssertEqual(b.bad, good ? 0 : 2); XCTAssertEqual(b.good, good ? 3 : 0)
            if good { XCTAssertEqual(g.bizRaise(b), 1.05, accuracy: 0.0001) }
        }
        listedCo(g); g.c.biz?.pub = nil; g.c.biz?.own = 100; var b = g.c.biz!; g.bizQuarters(&b); XCTAssertNil(b.qr)
        for hired in [false, true] { for i in 0..<3 { for n in 0..<8 {
            listedCo(g, hired: hired); g.s.rng = Mulberry(seed: UInt32(n)); g.c.biz?.qr = BizQuarterly(age: g.c.age, p: [-10,-20,5,8], w: ["a","b","c","d"], m: 2); g.bizQtrAsk()
            let p = try XCTUnwrap(g.s.pending); XCTAssertEqual(p.id, "qtr"); XCTAssertEqual(p.rows?.count, 7); let was = g.c.biz!; g.verdict = nil; g.choose(i); XCTAssertNotNil(g.verdict); let b = try XCTUnwrap(g.c.biz)
            if i == 0 && !hired { XCTAssertEqual(b.pub!.price, 48, accuracy: 0.001) }
            if i == 1 { XCTAssertLessThan(b.products[0].sup.q, was.products[0].sup.q) }
            if i == 2 { XCTAssertEqual(b.capital - was.capital, 150_000); XCTAssertEqual(b.pull, true); XCTAssertEqual(b.heat, 1) }
        } } }
    }
    func testActivistInvestors() throws {
        let g = try makeGame()
        listedCo(g, own: 60); XCTAssertEqual(g.bizActOdds(g.c.biz!), 1)
        listedCo(g); g.c.st.charm = 90; let sweet = g.bizActOdds(g.c.biz!); g.c.st.charm = 20; XCTAssertGreaterThan(sweet, g.bizActOdds(g.c.biz!) + 0.3)
        listedCo(g); XCTAssertFalse(g.bizActTry())
        listedCo(g); g.c.biz?.bad = 2; var n = 0; while !g.bizActTry() && n < 100 { n += 1 }; XCTAssertEqual(g.s.pending?.id, "act"); XCTAssertEqual(g.c.biz!.stake + g.c.biz!.holders!.reduce(0) { $0 + $1.pct }, 100, accuracy: 0.001); XCTAssertEqual(g.c.biz?.actAt, g.c.age + 3)
        for hired in [false, true] { for d in ["div","close","seat","ceo"] { for i in 0..<3 { for n in 0..<10 {
            listedCo(g, hired: hired); g.s.rng = Mulberry(seed: UInt32(n * 7 + i)); g.c.retired = false; g.c.biz?.capital = 2_000_000_000; g.c.biz?.bad = 2
            g.c.biz?.holders?[0].pct -= 8; g.c.biz?.holders?.append(BizHolder(name: "Loud Oak Fund", pct: 8)); let was = g.c.biz!
            g.bizActAsk("Loud Oak Fund", 8, d); let all = (g.s.pending?.rows ?? []).joined().joined() + (g.s.pending?.text ?? ""); XCTAssertFalse(all.contains("{"))
            g.verdict = nil; g.choose(i); XCTAssertNotNil(g.verdict)
            guard let b = g.c.biz else { XCTAssertTrue(hired && d == "ceo" && i < 2); continue }
            XCTAssertEqual(b.stake + (b.holders ?? []).reduce(0) { $0 + $1.pct }, 100, accuracy: 0.001); XCTAssertEqual(b.bad, 0)
            if i == 2 { XCTAssertFalse((b.holders ?? []).contains { $0.name == "Loud Oak Fund" }); XCTAssertLessThan(b.capital, was.capital); XCTAssertEqual(b.lure, true); continue }
            if i == 0 { switch d {
                case "div": if hired { XCTAssertEqual(was.capital - b.capital, 250_000) } else { XCTAssertEqual(b.pub?.payout, 50); XCTAssertFalse(g.bizAction("divsDo", 0).ok) }
                case "close": XCTAssertEqual(b.locs, 8); XCTAssertEqual(b.perf, 68)
                case "seat": XCTAssertTrue(g.bizSeat(b))
                default: XCTAssertEqual(b.run, true); XCTAssertEqual(b.stake, 30); XCTAssertFalse(g.bizAction("takeback").ok); XCTAssertNil(g.bizAction("takeback").ask); g.c.age += 1; XCTAssertTrue(g.bizAction("takeDo").ok)
            } }
        } } } }
        let data = try JSONEncoder().encode(g.s); XCTAssertEqual(try JSONDecoder().decode(type(of: g.s), from: data).c, g.c)
    }
    // MARK: Found by the stress test
    func testStressTestCompanyFixes() throws {
        let g = try makeGame()
        for pub in [true, false] {
            listedCo(g); if !pub { g.c.biz?.pub = nil }; g.c.biz?.locs = 100; g.c.biz?.capital = 1_000_000_000_000
            for _ in 0..<60 { _ = g.bizAction("openDo", 4) }; XCTAssertEqual(g.c.biz?.locs, 340)
        }
        // Cash is worth its face value on the market.
        listedCo(g); let was = g.bizFair(g.c.biz!); g.c.biz?.capital += 1_000_000_000; XCTAssertEqual(g.bizFair(g.c.biz!) - was, 1_000_000_000)
        // A bonus takes its cash out of the share price, and the last tenth needs a buyout.
        listedCo(g, own: 88); g.c.biz?.net = 400_000_000; g.c.biz?.capital = 2_000_000_000; XCTAssertTrue(g.bizAction("bonusDo", 10_000_000).ok); XCTAssertEqual(g.c.biz!.pub!.price, 40, accuracy: 0.001)
        g.c.money = 1_000_000_000; XCTAssertTrue(g.bizAction("buySharesDo", 2).ok); XCTAssertEqual(g.c.biz!.stake, 90, accuracy: 0.001); g.c.yr = YearFlags(); XCTAssertFalse(g.bizAction("buySharesDo", 2).ok)
        // An insider fine is owed even when the money is somewhere else.
        var caught = 0; for _ in 0..<60 { listedCo(g); g.c.money = 0; g.c.bizInside = BizInside(name: "Q", age: g.c.age - 1, p: 0.9, fine: 1_000_000); if g.bizInsideYear() { caught += 1; XCTAssertEqual(g.c.money, -1_000_000) } }; XCTAssertGreaterThan(caught, 30)
        // Whoever runs the company finishes trials and repays loans, and so can the owner.
        company(g, "pharma"); g.s.courtCase = nil; g.c.biz?.capital = 2_000_000_000; g.c.biz?.loan = 5_000_000; g.c.biz?.rx = BizTrial(k: 0, w: "snoring", ph: 1, age: g.c.age); g.c.biz?.heir = BizHeir(name: "Ada Finch", smarts: 70, ready: 80); g.c.biz?.run = true
        XCTAssertNotNil(g.bizAction("loan").ask); XCTAssertFalse(g.bizAction("loanDo", 1000).ok)
        for _ in 0..<4 { g.c.age += 1; g.c.yr = YearFlags(); g.bizYear(); quiet(g) }
        XCTAssertNil(g.c.biz?.rx); XCTAssertEqual(g.c.biz?.loan, 0)
    }
    func testStatsMatterToTheCEO() throws {
        let g = try makeGame(); company(g)
        for x in g.T("BIZ_PROMPTS").array { for o in x["c"].array where o.has("p") { XCTAssertTrue(o.has("ps"), x["id"].string) } }
        for x in g.T("BIZ_ROAD").array { for a in x["a"].array { XCTAssertTrue(a.has("ps")) } }
        func set(_ v: Int) { g.c.st.smarts = v; g.c.st.charm = v; g.c.st.mood = v; g.c.st.health = v; g.c.st.energy = v; g.c.karma = v }
        set(95); let hi = g.bizLevel, long = g.bizHours; let a = g.T("BIZ_ROAD")[0]["a"][0]; g.c.st.smarts = 50; let good = g.bizPitch(g.c.biz!, a); g.c.karma = 5; XCTAssertGreaterThan(good, g.bizPitch(g.c.biz!, a) + 0.2)
        set(10); g.c.st.health = 60; g.c.fit = 60; XCTAssertGreaterThan(hi, g.bizLevel + 50); XCTAssertGreaterThan(long.0, g.bizHours.0 + 6)
        // One handover or takeback a year, and one search for a professional.
        company(g); g.c.people = []; XCTAssertTrue(g.bizAction("succDo", 0).ok); XCTAssertTrue(g.bizAction("handDo").ok); XCTAssertFalse(g.bizAction("handDo").ok); XCTAssertFalse(g.bizAction("takeDo").ok); g.c.yr = YearFlags(); XCTAssertTrue(g.bizAction("takeDo").ok)
        g.c.yr = YearFlags(); g.c.biz?.heir = nil; XCTAssertTrue(g.bizAction("succDo", 0).ok); XCTAssertTrue(g.bizAction("unheirDo").ok); XCTAssertFalse(g.bizAction("succDo", 0).ok); XCTAssertNil(g.c.biz?.heir)
        // An heir pays for an inherited cover-up but isn't tried for it.
        var out = 0
        for _ in 0..<80 { company(g, "pharma"); g.s.courtCase = nil; g.c.biz?.pat = [BizPatent(w: "x", b: 0.3, until: 90, hid: true, old: true)]; if g.bizRxLeak() { out += 1; XCTAssertNil(g.s.courtCase); XCTAssertEqual(g.c.biz?.pat?.count, 0) } }
        XCTAssertGreaterThan(out, 5)
        company(g, "pharma"); g.c.age = 70; g.c.biz?.pat = [BizPatent(w: "x", b: 0.3, until: 75, hid: true)]; let kid = g.mkPerson("child", nil, 30, g.c.last, 80); g.c.people = [kid]; g.c.alive = false; XCTAssertTrue(g.continueAs(kid.id).ok); XCTAssertEqual(g.c.biz?.pat?.first?.old, true); g.c.alive = true
    }
    // MARK: CEO paths (hired CEO, new prompts, cooking the books)
    private func company(_ g: Game, _ ind: String = "carwash") { adult(g); g.c.bizPast = nil; g.c.bizHeat = nil; g.c.record = 0; g.c.stress = 30; _ = g.bizAction("foundDo|" + ind); g.c.biz?.capital = 10_000_000; g.c.biz?.years = 3; g.s.pending = nil; g.s.pq = nil }
    func testEveryCompanyPromptResolves() throws {
        let g = try makeGame(), table = g.T("BIZ_PROMPTS").array; XCTAssertEqual(table.count, 42); XCTAssertEqual(g.bizIndustries.count, 90)
        for x in table { for i in x["c"].array.indices { for n in 0..<12 {
            company(g); g.s.rng = Mulberry(seed: UInt32(n * 31 + i)); g.c.people = [g.mkPerson("sibling", nil, 35, nil, 70)]
            if x["need"].string == "hired" { g.c.biz?.hired = true; g.c.biz?.own = 0; g.c.biz?.board = 60 }
            g.c.biz?.rev = 5_000_000; g.c.biz?.up = 50; g.c.biz?.heir = BizHeir(name: "Ada Finch", smarts: 60, ready: 40); g.s.courtCase = nil
            if x["need"].string == "tip" { g.c.biz?.pub = BizPublic(shares: 1_000_000, price: 50, change: 0, conf: 60, payout: 0, hist: [], year: 30, tip: BizTip(t: "A secret.", out: "News.", d: 0.2)) }
            if x["need"].string.hasPrefix("s:") { g.c.biz?.ind = g.bizIndustries.first { "s:" + $0.sect == x["need"].string }!.id }
            g.bizPrompt(x); let p = try XCTUnwrap(g.s.pending); let all = p.title + p.text + (p.rows ?? []).joined().joined() + p.choices.map { $0.text }.joined()
            XCTAssertFalse(all.contains("{"), all)
            let before = g.c; g.verdict = nil; g.choose(i)
            if x["id"].string != "mentor" || i != 2 { XCTAssertNotEqual(before, g.c, "\(p.id ?? "") \(i)") }
            if !x["c"][i]["bad"].has("trial") { XCTAssertNotNil(g.verdict) }; let line = g.s.log.last!.e.last!.text; XCTAssertFalse(line.contains("{") || line.isEmpty, line)
        } } }
    }
    func testPromptsDoNotRepeatWithinFiveYears() throws {
        let g = try makeGame()
        for n in 0..<20 {
            company(g); g.s.rng = Mulberry(seed: UInt32(n)); var at: [String: Int] = [:]
            for _ in 0..<15 {
                g.c.age += 1; g.s.pending = nil; g.s.pq = nil; g.bizRollEvent()
                guard let id = g.s.pending?.id, !["takeover","vote","check","rx"].contains(id) else { continue }
                if let a = at[id] { XCTAssertGreaterThanOrEqual(g.c.age - a, 5, id) }; at[id] = g.c.age
            }
        }
    }
    func testYourBarsDriveCEOPerformance() throws {
        let g = try makeGame(); company(g); for k in g.c.biz!.staff.indices { g.c.biz!.staff[k].morale = 50 }
        g.c.ed.degrees = []; g.c.addict.alcohol = 0; g.c.st.smarts = 90; g.c.st.charm = 90; g.c.st.mood = 60; g.c.st.health = 70; g.c.fit = 50
        let sum = { g.bizDrive(g.c.biz!).reduce(0) { $0 + $1.1 } }
        XCTAssertEqual(sum(), 3); g.c.st.smarts = 40; g.c.st.charm = 40; g.c.st.mood = 10; g.c.st.health = 20; g.c.stress = 95; g.c.addict.alcohol = 90; XCTAssertEqual(sum(), -15)
        g.c.biz?.capital = 1_000_000_000; XCTAssertTrue(g.fameParts.contains { $0.0 == "Business" })
    }
    func testHiredCEO() throws {
        let g = try makeGame(); let def = try XCTUnwrap(g.jobs.first { $0.id == "exec" }); XCTAssertEqual(def.titles.last, "President")
        adult(g); g.c.bizPast = [BizPast(name: "Q", ind: "coffee", years: 5, how: "sold", age: 27)]; g.c.age = 40
        var tries = 0; while g.s.pending == nil && tries < 2000 { g.ceoOffer(); tries += 1 }
        XCTAssertEqual(g.s.pending?.id, "ceo"); let worth = g.netWorth; g.choose(0)
        let b = try XCTUnwrap(g.c.biz); XCTAssertEqual(b.hired, true); XCTAssertEqual(g.bizStake(b), 0); XCTAssertEqual(g.netWorth, worth); XCTAssertEqual(g.bizTake(b), b.salary); XCTAssertGreaterThan(b.salary, 0)
        for k in ["invest","raiseCap","ipo","sell","salaryDo"] { let r = g.bizAction(k, 100); XCTAssertFalse(r.ok); XCTAssertNil(r.ask, k) }
        XCTAssertFalse(g.estatePlan().kept.contains { $0.k == "biz" })
        // The board can fire you, with half a year's pay.
        g.c.biz?.board = 0; g.c.biz?.perf = 0; g.c.st.charm = 0; g.bizEvent("vote"); tries = 0
        while g.c.biz != nil && tries < 50 { let m = g.c.money, pay = g.c.biz!.salary; g.choose(0); if g.c.biz == nil { XCTAssertEqual(g.c.money - m, jsRound(Double(pay) * 0.5)) } else { g.c.biz?.board = 0; g.c.biz?.perf = 0; g.s.pending = nil; g.bizEvent("vote") }; tries += 1 }
        XCTAssertNil(g.c.biz); XCTAssertEqual(g.c.bizPast?.last?.how, "fired"); XCTAssertEqual(g.c.bizPast?.last?.hired, true)
        // Prison ends the job.
        company(g); g.c.biz?.hired = true; g.c.biz?.own = 0; g.c.prison = Prison(total: 5, left: 5, served: 1, crime: "x"); g.bizYear(); XCTAssertNil(g.c.biz)
    }
    func testCookingTheBooks() throws {
        let g = try makeGame(); company(g); XCTAssertNil(g.bizAction("cook").ask)
        g.c.biz?.reports = [BizReport(age: 29, rev: 900_000, cogs: 0, payroll: 0, rent: 0, salary: 0, tax: 0, net: 200_000)]; g.c.biz?.net = 200_000
        let v = g.bizValue(g.c.biz); XCTAssertNotNil(g.bizAction("cook").ask); XCTAssertTrue(g.bizAction("cookDo").ok); XCTAssertGreaterThan(g.bizValue(g.c.biz), v); XCTAssertEqual(g.c.biz?.net, 200_000); XCTAssertFalse(g.bizAction("cookDo").ok)
        var caught = 0
        for n in 0..<300 { company(g); g.s.rng = Mulberry(seed: UInt32(n)); g.c.biz?.heat = 2; g.c.biz?.fudge = 100_000; g.c.age += 1; g.bizYear(); XCTAssertEqual(g.c.biz?.fudge ?? 0, 0); if g.c.biz?.heat == nil { caught += 1 } }
        XCTAssertGreaterThan(caught, 45); XCTAssertLessThan(caught, 120)
        // Selling doesn't make it go away.
        company(g); g.c.biz?.heat = 1; g.bizGone("sold"); XCTAssertNotNil(g.c.bizHeat)
        company(g); let m = g.bizMorale(g.c.biz!); XCTAssertTrue(g.bizAction("bonusStaff", 50_000).ok); XCTAssertGreaterThan(g.bizMorale(g.c.biz!), m); XCTAssertEqual(g.c.biz?.capital, 9_950_000)
    }
    func testHoldemFoldCostsTheStakeAndTheHouseTakesACut() throws {
        let g = try makeGame(); adult(g); g.c.money = 100_000; g.s.pending = nil; XCTAssertTrue(g.casinoOpen("holdem").ok)
        XCTAssertNil(g.casinoBet(100)); g.casinoAct("fold"); XCTAssertEqual(g.c.money, 99_900)
        g.casinoAgain(); g.casinoAct("call"); XCTAssertNotNil(g.casinoAct("raise"), "no raising after the flop")
        XCTAssertEqual(Game.holdemWin(200), 170)
        // A hand in play survives being saved and loaded.
        let back = try JSONDecoder().decode(CasinoSession.self, from: JSONEncoder().encode(g.casino!)); XCTAssertEqual(back, g.casino)
    }
    // MARK: Bugs found by the 20,000-life playtest
    func testZeroHealthIsFatal() throws {
        let g = try makeGame(); adult(g); g.c.people = []; g.c.conds = []; g.c.st.health = 0; g.ageUp(); XCTAssertFalse(g.c.alive); XCTAssertEqual(g.c.cause, "failing health")
        adult(g); g.c.alive = true; g.c.st.health = 0
        g.s.pending = Pending(kind: "drive", text: "", choices: [PChoice(id: 0, text: "a", ok: true), PChoice(id: 1, text: "b", ok: true)]); g.choose(1)
        XCTAssertFalse(g.c.alive); XCTAssertNil(g.s.pending)
    }
    func testRetiringAndPrisonStopTheCEO() throws {
        let g = try makeGame(); adult(g); _ = g.bizAction("foundDo|carwash"); g.s.pending = nil; g.c.age = 60
        XCTAssertFalse(g.retire().ok); XCTAssertFalse(g.c.retired)
        g.c.biz?.capital = 10_000_000; g.c.biz?.salary = 200_000; g.c.biz?.care = "hire"; g.c.bizPay = 0
        g.c.prison = Prison(total: 5, left: 5, served: 1, crime: "x"); g.c.age += 1; g.bizYear()
        XCTAssertEqual(g.c.bizPay ?? 0, 0); XCTAssertEqual(g.bizTake(g.c.biz!), 0); XCTAssertEqual(g.c.biz?.salary, 200_000)
        g.c.prison = nil; g.s.pending = nil; g.s.pq = nil; g.c.age += 1; g.bizYear(); XCTAssertEqual(g.c.bizPay, 200_000)
        g.s.pending = nil; g.s.pq = nil; g.c.biz = nil; XCTAssertTrue(g.retire().ok); XCTAssertEqual(g.bizStop(), "You're retired.")
    }
    func testBankruptcySaysStudentLoansStay() throws {
        let g = try makeGame(); adult(g); g.c.loan = 20_000; g.c.money = -900_000; g.bankrupt()
        XCTAssertEqual(g.c.loan, 20_000); XCTAssertTrue(g.s.log.last!.e.contains { $0.text.contains("Everything except your student loan") })
    }
    func testStalePromptsAreSkipped() throws {
        let g = try makeGame(); adult(g); let friend = g.mkPerson("friend", "male", 30, nil, 60); g.c.people = [friend]
        let loan = g.events.first { $0.id == "nm_friend_loan" }!; g.s.pending = nil; g.present(loan)
        XCTAssertEqual(g.s.pending?.title, "A Loan for " + friend.first)
        let p = g.s.pending!; XCTAssertFalse(g.stalePrompt(p)); g.c.prison = Prison(total: 3, left: 3, served: 0, crime: "x"); XCTAssertTrue(g.stalePrompt(p))
        g.c.prison = nil; g.c.people = []; XCTAssertTrue(g.stalePrompt(p))
        g.s.pending = Pending(kind: "drive", text: "", choices: [PChoice(id: 0, text: "a", ok: true), PChoice(id: 1, text: "b", ok: true)]); g.s.pq = [p]
        g.choose(1); XCTAssertNil(g.s.pending)
    }
    func testNoRawTitlesAndNoNegativeMortgage() throws {
        let g = try makeGame(); adult(g)
        for e in g.events where (e.title ?? "").contains("{") { XCTAssertTrue(g.tokensOf(e).contains { (e.title ?? "").contains("{\($0)}") }) }
        g.c.actor = nil; for _ in 0..<60 { let t = g.carpetPick("arrive", ["t": "The Last Dinner"]).lowercased(); XCTAssertFalse(t.contains("the the "), t); XCTAssertTrue(t.contains("last dinner"), t) }
        g.newLife("A", "B", "male", country: "Nigeria"); adult(g); g.c.country = "Nigeria"; g.c.money = 1_000_000; g.c.home = Home.simple("studio")
        let house = g.events.first { $0.id == "a_house" }!
        g.apply(house.choices![0].effects!, [:]); XCTAssertGreaterThanOrEqual(g.c.home.mortgage, 0)
    }
    // MARK: Bugs found by the 25,000-life actor and company playtest
    private func quiet(_ g: Game) { g.s.pending = nil; g.s.pq = nil }
    private func credit(_ title: String, _ role: String, _ age: Int) -> ActorCareer.Credit { ActorCareer.Credit(title: title, role: role, age: age, net: 1) }
    func testInterviewsHelpTheReleasedProject() throws {
        let g = try makeGame(); adult(g); star(g); let mate = g.mkPerson("cast", nil, 30, nil, 50); g.c.people = [mate]
        var cr = credit("Test Film", "Lead", g.c.age); cr.pop = 60; cr.critical = 60; g.c.actor?.credits = [cr]; var f = film(g); f.title = "Other"; g.c.actor?.film = f
        var x = g.releaseRef(0, [.init(name: mate.first, role: "Lead", bond: 50, id: mate.id)]); x["t"] = "Test Film"
        XCTAssertEqual(g.creditPop(x, 4), 4); XCTAssertEqual(g.c.actor?.credits[0].pop, 64); XCTAssertEqual(g.c.actor?.film?.pop, 60)
        g.castCloser(x, 3); XCTAssertEqual(g.person(mate.id)?.close, 53)
    }
    func testAwayActorsGetNoWorkPrompts() throws {
        let g = try makeGame()
        for why in 0..<3 {
            adult(g); star(g); g.c.age = 50; g.c.prison = nil; g.c.fugitive = false; g.c.retired = false
            var hit = credit("Hit", "Lead", 30); hit.hit = true; hit.part = "Jo Hale"; hit.genre = "Drama"; g.c.actor?.credits = [hit]
            if why == 0 { g.c.prison = Prison(total: 5, left: 5, served: 1, crime: "x") } else if why == 1 { g.c.fugitive = true } else { g.c.retired = true }
            for _ in 0..<300 { g.rebootCheck(); g.scandalCheck(); g.premierePrompt(title: "A", part: "Jo Hale", role: "Lead", tv: false, season: 0, cast: []); g.pressTourPrompt("A", false, 0) }
            XCTAssertNil(g.s.pending); XCTAssertTrue((g.s.pq ?? []).isEmpty)
            if why < 2 { XCTAssertTrue(g.stalePrompt(Pending(kind: "reboot", text: "", choices: []))); XCTAssertTrue(g.stalePrompt(Pending(kind: "carpet", text: "", choices: []))) }
        }
        g.c.retired = false
        for (age, role, at) in [(15, "Lead", 14), (35, "Extra", 34), (70, "Lead", 20)] { adult(g); star(g); g.c.age = age; g.c.actor?.renown = 5; g.c.actor?.credits = [credit("x", role, at)]; for _ in 0..<500 { g.scandalCheck() }; XCTAssertNil(g.s.pending, "\(age)") }
        adult(g); star(g); g.c.actor?.credits = [credit("x", "Lead", 29)]; for _ in 0..<800 where g.s.pending == nil { g.scandalCheck() }; XCTAssertEqual(g.s.pending?.kind, "scandal")
    }
    func testContractTalksAfterEveryThirdFilm() throws {
        let g = try makeGame(); adult(g); star(g); g.c.actor?.universe = .init(i: 0, stage: "signed", n: 1, total: 4, rate: 1_000_000, share: 3, exclusive: false, pop: 50, fans: 0, last: 30, history: ["a","b","c"])
        XCTAssertTrue(g.universeCanHold(g.c.actor!)); _ = g.actorAction("universeHoldoutDo"); g.c.actor?.universe?.stage = "signed"; let fee = g.c.actor!.universe!.rate
        for _ in 0..<10 { g.c.age += 1; g.c.yr = YearFlags(); quiet(g); XCTAssertFalse(g.actorAction("universeHoldoutDo").ok) }
        XCTAssertEqual(g.c.actor?.universe?.rate, fee); g.c.actor?.universe?.history += ["d","e"]; XCTAssertFalse(g.universeCanHold(g.c.actor!)); g.c.actor?.universe?.history.append("f"); g.c.actor?.universe?.stage = "signed"; g.c.actor?.universe?.n = 2; XCTAssertTrue(g.universeCanHold(g.c.actor!))
    }
    func testDeadCoStarsAreNotNominated() throws {
        let g = try makeGame()
        for _ in 0..<150 {
            adult(g); star(g); var mate = g.mkPerson("cast", nil, 60, nil, 50); mate.alive = false; g.c.people = [mate]
            var cr = credit("A", "Lead", 30); cr.critical = 95; cr.pop = 95; cr.audience = 95
            g.awardCheck(title: "A", role: "Lead", perf: 95, cast: [.init(name: "Gone Person", role: "Supporting", bond: 50, id: mate.id)], tv: false, credit: cr)
            XCTAssertFalse(g.c.actor?.noms?.contains { $0.kind == "co" } ?? false)
        }
    }
    func testCastPartsFitAndTeachingIsTaxed() throws {
        let g = try makeGame(); adult(g); g.c.g = "male"; g.c.age = 80; XCTAssertEqual(g.castPart("a clever kid"), "a clever inventor"); XCTAssertEqual(g.castPart("a maid of honor"), "a best man")
        g.c.g = "female"; g.c.age = 20; XCTAssertEqual(g.castPart("a farm boy"), "a farm girl"); XCTAssertEqual(g.castPart("a clever kid"), "a clever kid"); g.c.age = 40; XCTAssertEqual(g.castPart("a farm boy"), "a farm hand")
        star(g); g.c.age = 65; g.c.actor?.credits = (0..<15).map { credit("Z\($0)", "Lead", 40) }; XCTAssertTrue(g.actorAction("legacyTeachDo").ok)
        let pay = try XCTUnwrap(g.c.actor?.legacyPay); XCTAssertGreaterThan(pay, 0); g.yMoney()
        XCTAssertTrue(g.c.finance?.inc.contains { $0.name == "Teaching and tours" && $0.amount == pay } ?? false); XCTAssertNil(g.c.actor?.legacyPay)
    }
    // MARK: Actor path depth
    func maxedActor(_ g: Game) { adult(g); star(g); _ = g.devCastBar("all") }
    func saga(_ g: Game, _ i: Int, n: Int = 0, total: Int = 12) { maxedActor(g); g.c.actor?.film = nil; g.c.actor?.show = nil; var u = ActorCareer.Universe(i: i, stage: "signed", n: n, total: total, rate: 1_000_000, share: 1, exclusive: true, pop: 60, fans: 0, last: 30, history: []); u.h = 0; u.signed = g.c.age; u.due = g.c.age + 1; g.c.actor?.universe = u }
    func testCastingUsesEveryBar() throws {
        let g = try makeGame(); maxedActor(g)
        let r = try XCTUnwrap(g.castingBoard("film").first { $0.tier == 2 })
        g.c.fameDev = 80; g.c.actor?.skill = 70; g.c.actor?.credits = (0..<8).map { credit("C\($0)", "Lead", 25) }; let best = g.castingOdds(g.c.actor!, r).book; XCTAssertGreaterThan(best, 25)
        for k in ["charm", "smarts", "health", "mood", "karma"] { _ = g.devCastBar("all"); if k == "karma" { g.c.karma = 0 } else { g.c.st[k] = 1 }; XCTAssertLessThanOrEqual(g.castingOdds(g.c.actor!, r).book, best, k); XCTAssertLessThan(g.castLife().reduce(0) { $0 + $1.1 }, 14, k) }
        _ = g.devCastBar("none"); XCTAssertLessThan(g.castingOdds(g.c.actor!, r).book, best - 20); XCTAssertTrue(g.castDrags().contains("karma"))
        XCTAssertTrue(g.c.alive); XCTAssertEqual(g.c.st["health"], 20)
    }
    func testCastingListsAreNewEveryYear() throws {
        let g = try makeGame(); maxedActor(g)
        for page in ["film", "tv", "voice"] { g.c.age = 30; let a = Set(g.castingBoard(page).map { $0.title }), k = Set(g.castingBoard(page).map { $0.key }); g.c.age = 31; let L = g.castingBoard(page); XCTAssertTrue(k.isDisjoint(with: L.map { $0.key })); XCTAssertLessThan(L.filter { a.contains($0.title) }.count, 7, page) }
        func leads(_ ages: ClosedRange<Int>) -> Int { ages.reduce(0) { n, y in g.c.age = y; return n + g.castingBoard("film").filter { $0.role == "Lead" }.count } }
        XCTAssertLessThan(leads(62...71), leads(25...34))
    }
    func testFlopsAreRandomAndNeverTheRule() throws {
        let g = try makeGame(); var flops = 0
        for _ in 0..<600 { maxedActor(g); g.c.actor?.film = film(g); g.c.age += 1; g.c.yr = YearFlags(); g.finishFilm(annual: true); if g.c.actor?.credits.first?.flop == true { flops += 1 } }
        XCTAssertGreaterThan(flops, 20); XCTAssertLessThan(flops, 200)
        var a = ActorCareer(); a.skill = 80; let one = g.flopChance(a, 60, 60); a.cold = 2; XCTAssertLessThan(g.flopChance(a, 60, 60), one * 0.4); XCTAssertEqual(g.coldPay(a), 0.85, accuracy: 0.001)
    }
    func testFameIsSlowerAndFades() throws {
        let g = try makeGame(); adult(g); g.c.actor = ActorCareer(); g.c.fameRep = 0
        for _ in 0..<300 { g.publicFameChange(8) }
        XCTAssertLessThanOrEqual(g.fame, g.fameBase + 25)
        let was = g.c.fameRep!; g.fameFade(); XCTAssertLessThan(g.c.fameRep!, was); for _ in 0..<40 { g.fameFade() }; XCTAssertEqual(g.c.fameRep, 0)
    }
    func testSetEventsFitTheProject() throws {
        let g = try makeGame(); var seen = 0
        for _ in 0..<300 {
            maxedActor(g); g.c.actor?.film = film(g); g.onsetPrompt(false)
            guard let p = g.s.pending else { continue }
            let e = try XCTUnwrap(g.T("CASTING")["onset"].array.first { $0["id"].string == p.ctx?["ev"] }), tags = e["g"].strings
            XCTAssertTrue(tags.contains("any") || tags.contains(g.c.actor!.film!.genre)); XCTAssertFalse(p.text.contains("{")); XCTAssertEqual(p.choices.count, 3)
            seen += 1; g.choose(seen % 3); g.s.pending = nil; g.onsetPrompt(false); XCTAssertNil(g.s.pending)
        }
        XCTAssertGreaterThan(seen, 250)
    }
    func testOneAwardsSeasonAYear() throws {
        let g = try makeGame(); maxedActor(g); g.s.pq = nil
        func nom(_ t: String, _ tv: Bool) -> ActorCareer.Nom { .init(cat: "Best Lead Performance", kind: "mine", who: "", odds: 30, title: t, tv: tv, id: "", season: tv ? 2 : 0, cast: "") }
        g.c.actor?.credits = [credit("A", "Lead", 30), credit("B", "Lead", 30)]; g.c.actor?.noms = [nom("A", false), nom("B", true)]
        g.awardSeason(); let p = try XCTUnwrap(g.s.pending); XCTAssertEqual(p.kind, "award"); XCTAssertTrue((g.s.pq ?? []).isEmpty); XCTAssertEqual(p.rows?.count, 2); XCTAssertNil(g.c.actor?.noms)
        let name = try XCTUnwrap(g.c.actor?.rival?.name); g.s.pending = nil; g.resolveAward(p, 2)
        XCTAssertEqual(g.c.actor?.awards?.count, 2); XCTAssertEqual(g.c.actor?.awards?.last?.title, "B"); XCTAssertEqual(g.c.actor?.rival?.name, name)
    }
    func testFranchiseRunsToTheLastFilm() throws {
        let g = try makeGame()
        for i in 0..<g.T("UNIVERSES").array.count {
            saga(g, i); g.forcedLuck = .init(pop: 30); let tv = g.uTV(g.c.actor!.universe!)
            for n in 0..<12 {
                let u = g.c.actor!.universe!; XCTAssertEqual(u.n, n); XCTAssertEqual(g.universeFinale(u), n == 11)
                g.s.pending = nil; g.s.pq = nil
                XCTAssertTrue(g.actorAction(n == 11 ? "universeBookDo|die" : "universeBookDo").ok, "\(i) \(n)")
                g.c.actor?.film?.perf = 100; g.c.actor?.show?.perf = 100; g.c.age += 1; g.c.yr = YearFlags()
                g.finishFilm(annual: true); g.finishSeries(annual: true); XCTAssertNil(tv ? g.c.actor?.show?.title : g.c.actor?.film?.title)
                g.universeMiss()
            }
            let u = g.c.actor!.universe!; XCTAssertEqual(u.stage, "completed"); XCTAssertEqual(u.dead, true); XCTAssertEqual(u.history.count, 12); XCTAssertTrue(g.c.alive)
            _ = try JSONDecoder().decode(GameState.self, from: JSONEncoder().encode(g.s))
        }
        g.forcedLuck = nil
    }
    func testFranchiseContractRules() throws {
        let g = try makeGame(); maxedActor(g); g.c.actor?.film = nil; XCTAssertTrue(g.devSaga().ok)
        g.c.actor?.universe?.i = 0
        XCTAssertFalse(g.actorAction("universeContract").ok); XCTAssertNotNil(g.actorAction("universeHero").ask); XCTAssertNotNil(g.actorAction("universeHeroDo|1").ask); XCTAssertEqual(g.c.actor?.universe?.h, 1)
        XCTAssertFalse(g.actorAction("universeTestDo").ok); XCTAssertNotNil(g.actorAction("universeSign|2").ask)
        var tries = 0; while g.c.actor?.universe?.stage != "signed" && tries < 60 { g.c.actor?.universe?.stage = "offered"; _ = g.actorAction("universeTestDo"); tries += 1 }
        var u = g.c.actor!.universe!; XCTAssertTrue((10...12).contains(u.total)); XCTAssertEqual(u.bonus, u.rate * 2); XCTAssertTrue(u.exclusive); XCTAssertEqual(g.universeRate(u), u.rate)
        u.n = 1; XCTAssertEqual(g.universeRate(u), jsRound(Double(u.rate) * 1.18))
        // Skip a year and the studio films without you.
        g.c.age += 2; g.universeMiss(); XCTAssertEqual(g.c.actor?.universe?.n, 1); XCTAssertEqual(g.c.actor?.universe?.history.count, 0)
        // After seven years you can go for free.
        let rep = g.actRep(g.c.actor); XCTAssertFalse(g.sevenYears(g.c.actor!.universe!)); g.c.age += 5; XCTAssertTrue(g.sevenYears(g.c.actor!.universe!)); XCTAssertTrue(g.actorAction("universeLeaveDo").ok); XCTAssertEqual(g.actRep(g.c.actor), rep); XCTAssertEqual(g.c.actor?.universe?.stage, "left")
    }
    func testSiblingsDoNotShareAName() throws {
        let g = try makeGame(); adult(g); g.c.people = []
        for _ in 0..<5 { g.c.people.append(g.mkPerson("child", "male", 0, g.c.last, 90)) }
        XCTAssertEqual(Set(g.c.people.map { $0.first }).count, 5)
        for _ in 0..<60 { let L = g.adoptOffers(); XCTAssertEqual(Set(L.map { $0.first } + g.c.people.map { $0.first }).count, L.count + 5) }
    }
    func testOnlySuperstarsWithHitsAskForATenth() throws {
        let g = try makeGame(); maxedActor(g); g.c.fameDev = 95
        let r = try XCTUnwrap(g.castingBoard("film").first { $0.tier == 3 })
        var hit = credit("H", "Lead", 20); hit.budget = 100; hit.box = 100; var a = g.c.actor!; a.credits = Array(repeating: hit, count: 15)
        XCTAssertEqual(g.filmShareOdds(a, r, 10), 0); hit.box = 300; a.credits = Array(repeating: hit, count: 15); a.rep = 90
        XCTAssertGreaterThan(g.filmShareOdds(a, r, 10), 0); XCTAssertGreaterThan(g.filmShareOdds(a, r, 5), g.filmShareOdds(a, r, 10)); g.c.fameDev = 85; XCTAssertEqual(g.filmShareOdds(a, r, 10), 0)
    }
    func testSkippingFranchiseFilmsCostsTheBonus() throws {
        let g = try makeGame(); saga(g, 0); g.c.actor?.rep = 70; g.c.actor?.universe?.bonus = 1_200_000; g.c.money = 0
        g.c.age += 2; g.universeMiss(); XCTAssertEqual(g.c.money, -100_000); XCTAssertEqual(g.actRep(g.c.actor), 64); XCTAssertEqual(g.c.actor?.universe?.stage, "signed")
        g.c.age += 1; g.universeMiss(); XCTAssertEqual(g.c.money, -1_200_000); XCTAssertEqual(g.actRep(g.c.actor), 58); XCTAssertEqual(g.c.actor?.universe?.stage, "recast")
        // Leaving with no cash still leaves the debt.
        saga(g, 0); g.c.actor?.universe?.bonus = 1_200_000; g.c.money = 0; g.c.invest = 5_000_000; XCTAssertTrue(g.actorAction("universeLeaveDo").ok); XCTAssertEqual(g.c.money, -1_200_000)
        // Being fired for what you did costs the bonus too.
        saga(g, 0); g.c.actor?.universe?.bonus = 1_200_000; g.c.money = 0; g.c.actor?.credits = [credit("A", "Lead", 29)]; g.actorArrestFallout(true); XCTAssertEqual(g.c.money, -1_200_000); XCTAssertEqual(g.c.actor?.universe?.stage, "recast")
        saga(g, 0); g.c.actor?.universe?.bonus = 1_200_000; g.c.actor?.universe?.rate = 0; g.c.actor?.universe?.leaks = 2; g.c.money = 0
        for _ in 0..<80 where g.c.actor?.universe?.stage == "signed" { g.spoilerResolve(["t": "x"], 0) }; XCTAssertEqual(g.c.money, -1_200_000)
        // A cancelled shoot is the studio's doing, not a missed year.
        saga(g, 0); XCTAssertTrue(g.actorAction("universeBookDo").ok); g.c.age += 1; g.c.yr = YearFlags(); g.actorIndustryEvent("cancel", false); XCTAssertNil(g.c.actor?.film); g.universeMiss()
        XCTAssertEqual(g.c.actor?.universe?.n, 0); XCTAssertEqual(g.c.actor?.universe?.pop, 60)
    }
    func testSpoilersAnnoyTheStudio() throws {
        let g = try makeGame(); saga(g, 0, n: 2); g.c.actor?.rep = 70
        for _ in 0..<60 where g.s.pending == nil { g.spoilerPrompt() }
        let p = try XCTUnwrap(g.s.pending); XCTAssertEqual(p.id, "spoil"); XCTAssertEqual(p.choices.count, 3); XCTAssertFalse(p.text.contains("{")); XCTAssertEqual(g.actRep(g.c.actor), 70)
        g.choose(0); XCTAssertEqual(g.actRep(g.c.actor), 62); XCTAssertEqual(g.c.actor?.universe?.leaks, 1); XCTAssertEqual(g.c.actor?.universe?.pop, 68)
        g.s.pending = nil; for _ in 0..<60 { g.spoilerPrompt() }; XCTAssertNil(g.s.pending)
        g.spoilerResolve(["t": "x"], 1); XCTAssertEqual(g.actRep(g.c.actor), 64)
        let cash = g.c.money; g.spoilerResolve(["t": "x"], 0); XCTAssertEqual(g.c.actor?.universe?.leaks, 2); XCTAssertLessThanOrEqual(g.c.money, cash)
        var out = false; for _ in 0..<60 where !out { g.spoilerResolve(["t": "x"], 0); out = g.c.actor?.universe?.stage == "recast" }; XCTAssertTrue(out)
    }
    /// The royalty used to round to nothing where prices are low, so every memoir lost money.
    func testMemoirPaysInCheapCountries() throws {
        let g = try makeGame(); defer { Pr.col = 1 }
        g.c.age = 30; g.c.fameDev = 60; Pr.col = 0.1
        for _ in 0..<50 { g.c.yr = YearFlags(); let before = g.c.money; g.c.money = max(before, 10_000); let m = g.c.money; XCTAssertTrue(g.fameAction("book|confirm").ok); XCTAssertGreaterThan(g.c.money, m) }
    }
    func testEverySpoilerPromptInEveryFranchise() throws {
        let g = try makeGame(); let all = g.T("CASTING")["spoilers"].array.count; var n = 0, tries = 0, won = 0, outs = 0, want = 0.0
        for i in g.T("UNIVERSES").array.indices { for k in 0..<all { for ans in 0..<3 { for leaks in 0..<4 {
            let at = (i + k * 7 + ans + leaks) % 12, filming = (k + leaks) % 4 == 0; saga(g, i, n: at)
            g.c.actor?.universe?.h = (k + leaks) % 3; g.c.actor?.universe?.leaks = leaks; g.c.actor?.universe?.spoils = (0..<all).filter { $0 != k }; g.c.actor?.universe?.bonus = leaks % 2 == 1 ? 1_200_000 : 0
            g.c.actor?.rep = 70; g.c.actor?.universe?.pop = 50; g.c.money = 5_000_000; g.s.pending = nil
            if filming { g.c.actor?.universe?.n = 0; XCTAssertTrue(g.actorAction("universeBookDo|die").ok); g.s.pending = nil; g.c.actor?.rep = 70; XCTAssertTrue(g.uFilming(g.c.actor!)) }
            while g.s.pending == nil { g.spoilerPrompt() }
            let p = try XCTUnwrap(g.s.pending), u = g.c.actor!.universe!, odds = g.danceOdds(), owed = g.uOwed(u), rate = g.universeRate(u), cash = g.c.money
            XCTAssertEqual(p.id, "spoil"); XCTAssertFalse(p.text.contains("{") || p.text.contains("Optional") || p.text.contains("the The"), p.text)
            XCTAssertTrue(p.text.contains(g.universeTitle(u)) || p.text.contains(g.uHero(u)[0].string), p.text); XCTAssertEqual(p.text.contains("one more leak"), leaks >= 2)
            g.choose(ans); n += 1; let now = g.c.actor!.universe!, leaked = (now.leaks ?? 0) > leaks
            if ans == 2 { tries += 1; want += Double(odds) / 100; won += leaked ? 0 : 1 }
            if !leaked { XCTAssertNotEqual(ans, 0); XCTAssertEqual(g.c.money, cash); XCTAssertEqual(g.actRep(g.c.actor), ans == 1 ? 72 : 71); XCTAssertEqual(now.stage, "signed"); XCTAssertEqual(g.uFilming(g.c.actor!), filming) }
            else {
                XCTAssertNotEqual(ans, 1); XCTAssertEqual(g.actRep(g.c.actor), ans == 0 ? 62 : 66); XCTAssertEqual(now.pop, ans == 0 ? 58 : 54)
                if now.stage == "recast" { outs += 1; XCTAssertGreaterThan(leaks, 1); XCTAssertEqual(g.c.money, cash - owed); XCTAssertFalse(g.uFilming(g.c.actor!)) }
                else { XCTAssertEqual(g.uFilming(g.c.actor!), filming); XCTAssertEqual(g.c.money, cash - (leaks >= 1 ? jsRound(Double(rate) * 0.1) : 0)) }
            }
        } } } }
        XCTAssertEqual(n, 14 * all * 12); XCTAssertGreaterThan(outs, 60); XCTAssertEqual(Double(won) / Double(tries), want / Double(tries), accuracy: 0.08)
    }
    func testFranchiseAndCompanyCostBoth() throws {
        let g = try makeGame(); saga(g, 0); g.c.job = nil; g.c.money = 100_000_000
        XCTAssertTrue(g.bizAction("found|carwash").ask!.desc.contains("franchise contract")); _ = g.bizAction("foundDo|carwash"); XCTAssertTrue(g.bothJobs)
        func stress() -> [Factor] { g.factors().F["stress"] ?? [] }
        func drive() -> Int? { g.bizDrive(g.c.biz!).first { $0.0 == "Franchise schedule" }?.1 }
        XCTAssertEqual(stress().first { $0.0 == "Company and franchise at once" }?.1, 15); XCTAssertEqual(drive(), -8)
        g.c.biz?.run = true; XCTAssertFalse(g.bothJobs); XCTAssertNil(drive()); g.c.biz?.run = nil
        g.c.actor?.universe?.stage = "completed"; XCTAssertNil(stress().first { $0.0 == "Company and franchise at once" }); XCTAssertNil(drive())
        let start = g.c.biz!
        func run(_ on: Bool) -> Int { var t = 0; for _ in 0..<200 { g.c.biz = start; g.c.biz?.perf = 60; g.c.biz?.capital = 10_000_000; g.c.actor?.universe?.stage = on ? "signed" : "completed"
            for _ in 0..<4 where g.c.biz != nil { g.bizYear(); g.s.pending = nil; g.s.pq = [] }; t += g.c.biz?.perf ?? 0 }; return t / 200 }
        XCTAssertLessThan(run(true), run(false) - 8)
    }
    func testActorPayFollowsTheCountry() throws {
        let g = try makeGame(); maxedActor(g); defer { Pr.col = 1 }
        Pr.col = 1; let us = g.castingBoard("film").first { $0.tier > 0 }!.rate; Pr.col = 0.4; let low = g.castingBoard("film").first { $0.tier > 0 }!.rate
        XCTAssertEqual(Double(low) / Double(us), 0.4, accuracy: 0.02)
    }
    func testKeepContactsAndEstateHalfPay() throws {
        let g = try makeGame(); maxedActor(g); let p = g.mkPerson("cast", nil, 30, nil, 50); g.c.people = [p]
        XCTAssertTrue(g.actorAction("keep|" + p.id).ok); XCTAssertEqual(g.c.people[0].kept, true)
        for _ in 0..<3 { g.c.age += 1; g.yPeople() }; XCTAssertTrue(g.c.people.contains { $0.id == p.id } || g.c.people.isEmpty)
        g.c.retired = true; XCTAssertTrue(g.actorAction("keep|" + p.id).ok || g.c.people.isEmpty)
    }
    func testDistantCastFade() throws {
        let g = try makeGame(); adult(g); g.c.people = [(30, false), (70, false), (20, true)].map { var p = g.mkPerson("cast", nil, 30, nil, $0.0); p.actorRelation = $0.1 ? "Rival" : nil; return p }
        g.c.people[1].kept = true; g.yPeople(); XCTAssertEqual(g.c.people.count, 3); g.c.age += 1; g.yPeople(); XCTAssertEqual(g.c.people.count, 2)
    }
    func testSmallDebtsDontCostYouTheCompany() throws {
        let g = try makeGame(); company(g); g.c.invest = 0; g.c.biz?.locs = 50; g.c.biz?.net = 20_000_000; g.c.money = -45_000; g.bankrupt()
        XCTAssertNotNil(g.c.biz); XCTAssertEqual(g.c.money, 0); XCTAssertEqual(g.c.biz?.loan, 45_000)
        company(g); g.c.invest = 0; g.c.biz?.years = 5; g.c.biz?.net = 20_000_000; float(g); let own = g.c.biz!.stake; g.c.money = -45_000; g.bankrupt()
        XCTAssertLessThan(g.c.biz!.stake, own); XCTAssertEqual(g.c.biz!.stake + (g.c.biz!.holders ?? []).reduce(0) { $0 + $1.pct }, 100, accuracy: 0.01)
        company(g); g.c.invest = 0; g.c.biz?.capital = 1000; g.c.money = -90_000_000; g.bankrupt(); XCTAssertNil(g.c.biz)
    }
    func testCompanyKeepsItsHomePrices() throws {
        let g = try makeGame(); company(g); XCTAssertEqual(g.c.biz?.at, "United States"); let cost = g.bizPx(360_000); g.c.country = "Nigeria"
        XCTAssertEqual(g.bizPx(360_000), cost); g.c.biz = nil; XCTAssertLessThan(g.bizPx(380_000), cost); g.c.country = "United States"
        // Listings cost about what the company is worth.
        var total = 0.0, n = 0.0
        for _ in 0..<60 { adult(g); g.c.money = 2_000_000_000; let m = g.bizMarket(); for L in m.sale { g.c.biz = nil; g.c.yr = YearFlags(); quiet(g); _ = g.bizAction("buy|\(L.id)", L.price); guard let b = g.c.biz else { continue }; var q = b; q.net = L.net; total += Double(g.bizValue(q)) / Double(L.price); n += 1; g.s.bizM = m }; g.c.biz = nil }
        XCTAssertGreaterThan(n, 20); XCTAssertLessThan(total / n, 1.05); XCTAssertGreaterThan(total / n, 0.8)
    }
    func testBankClosesACompanyThatNeverPaysDown() throws {
        let g = try makeGame(); company(g); g.c.biz?.staff = []; g.c.biz?.salary = 0; for k in g.c.biz!.products.indices { g.c.biz?.products[k].units = 0 }; g.c.biz?.capital = -38_000
        g.c.age += 1; g.bizYear(); XCTAssertEqual(g.s.pending?.id, "bank"); g.choose(3); XCTAssertGreaterThan(g.c.biz?.owed ?? 0, 0)
        quiet(g); g.c.age += 1; g.c.yr = YearFlags(); g.bizYear(); XCTAssertNil(g.c.biz)
    }
    func testPlanUsesTheNewPriceAndCutsKeepPace() throws {
        let g = try makeGame(); company(g); let id = g.c.biz!.products[0].id
        for k in [0, 5] { XCTAssertTrue(g.bizAction("planDo|" + id, 3 + 100 * k).ok); let b = g.c.biz!; XCTAssertEqual(b.products[0].units, g.bizDemandUnits(b, b.products[0])) }
        var b = g.c.biz!; b.locs = 9; for k in b.products.indices { b.products[k].units = g.bizDemandUnits(b, b.products[k]) }
        g.bizReplan(&b) { $0.locs = 6 }; for p in b.products { XCTAssertEqual(Double(p.units), Double(g.bizDemandUnits(b, p)), accuracy: 2) }
    }
    func testFugitiveCEOAndOwnMoneyBack() throws {
        let g = try makeGame(); company(g); g.c.biz?.salary = 200_000; g.c.fugitive = true; XCTAssertFalse(g.bizAction("work").ok); XCTAssertEqual(g.bizTake(g.c.biz!), 0)
        g.c.biz?.care = "hire"; g.c.bizPay = nil; g.c.age += 1; g.bizYear(); XCTAssertEqual(g.c.bizPay ?? 0, 0); g.c.fugitive = false
        company(g); g.c.bizDiv = nil; g.c.biz?.paidIn = 1_000_000; let m = g.c.money; XCTAssertTrue(g.bizAction("bonusDo", 1_500_000).ok); let got = g.c.money - m
        XCTAssertGreaterThan(got, 0); XCTAssertEqual(g.c.bizDiv ?? 0, max(0, got - 1_000_000)); XCTAssertEqual(g.c.biz?.paidIn, max(0, 1_000_000 - got))
    }
    func testHeirAndDivorceKeepTheBooksStraight() throws {
        let g = try makeGame(); company(g); g.c.biz?.net = 4_000_000; g.c.biz?.years = 5; float(g); quiet(g); g.c.age = 70; g.c.biz?.pub?.year = 69; g.c.biz?.seen = ["strike": 68]; g.c.biz?.heat = 3; g.c.biz?.fudge = 5
        let kid = g.mkPerson("child", nil, 30, g.c.last, 80); g.c.people = [kid]; g.c.alive = false; XCTAssertTrue(g.continueAs(kid.id).ok)
        XCTAssertEqual(g.c.biz?.pub?.year, 29); XCTAssertEqual(g.c.biz?.seen?["strike"], 28); XCTAssertEqual(g.c.biz?.heat ?? 0, 0); XCTAssertEqual(g.c.biz?.fudge ?? 0, 0)
        company(g); g.c.money = 2_600_000; g.c.invest = 0; let sp = g.mkPerson("spouse", nil, 40, nil, 20); g.c.people = [sp]; _ = g.interact("breakup", sp.id)
        XCTAssertEqual(g.c.money, 1_300_000); let p = try XCTUnwrap(g.s.pending); XCTAssertEqual(p.choices[1].ok, g.c.money >= jsRound(Double(g.bizStake(g.c.biz!)) * 0.3))
        XCTAssertEqual(g.bizKind(g.bizIndustries.first { $0.id == "pharma" }!), "a Pharmaceuticals company"); XCTAssertEqual(g.bizPlaces(g.bizIndustries.first { $0.id == "cars" }!), "factories")
    }
    func testBlockedComebackCantBeAccepted() throws {
        let g = try makeGame(); adult(g); star(g); let fr = ActorCareer.Franchise(id: "x", kind: "reboot", title: "Hit (Reboot)", genre: "Drama", studio: "Test", part: "Jo Hale", role: "Lead", root: "Hit", ln: "", tv: false, n: 1, score: 80, script: 70, exp: 99, rate: 1_000_000, budget: 1, eps: 0, cast: [])
        for on in [true, false] {
            quiet(g); g.c.actor?.fr = [fr]; g.c.actor?.universe = .init(i: 0, stage: "signed", n: 1, total: 4, rate: 1_000_000, share: 3, exclusive: on, pop: 50, fans: 0, last: 30, history: [])
            g.rebootPrompt(fr); let p = try XCTUnwrap(g.s.pending ?? g.s.pq?.first); XCTAssertEqual(p.choices[0].ok, !on); XCTAssertEqual(p.text.contains("can't sign yet"), on)
        }
    }
    // MARK: Movie director
    private func director(_ g: Game, tier: Int = 2, tv: Bool = false, genre: String = "Western", fee: Int = 1_000_000) {
        adult(g); g.c.st = Stats(health: 70, mood: 70, smarts: 70, charm: 70, energy: 70); g.c.karma = 60; g.c.stress = 30; g.c.fameDev = nil; g.c.dirPay = nil; g.notices = []
        var d = g.dirNew(); d.rep = 70; d.skill = 55
        d.credits = (0..<3).map { DirCredit(title: "Old \($0)", genre: "Drama", tv: false, season: 0, tier: 2, age: 27, q: 70, pop: 70, box: 90_000_000, budget: 30_000_000, take: 15_000_000, pay: 1_000_000, hit: true) }
        g.c.dir = d; g.dirOffers()
        g.dirStart(DirScript(id: "", title: "Test Picture", line: "A test.", genre: genre, tv: tv, tier: tier, eps: tv ? 10 : 0, budget: 40_000_000, script: 70, est: 70, fee: fee, share: 0, studio: "Test"))
    }
    private func castAll(_ g: Game) { for i in g.c.dir!.proj!.cast.indices where g.c.dir!.proj!.cast[i].a == nil { let x = g.dirMakePool(i)[4]; g.dirSign(i, x, x.ask) } }
    private func roll(_ g: Game, due: Int = 30) { castAll(g); _ = g.dirAction("budgetDo", [18, 18, 18, 18, 18]); g.c.dir?.proj?.stage = "shoot"; g.c.dir?.proj?.due = due }
    func testDirectorTablesAndOffers() throws {
        let g = try makeGame(); XCTAssertEqual(g.dirGenres.count, 14)
        for k in g.dirGenres { XCTAssertEqual(g.T("DIR")["film"][k].array.count, 7); XCTAssertEqual(g.T("DIR")["show"][k].array.count, 3) }
        director(g); let L = g.dirOffers(); XCTAssertEqual(L.count, 6); XCTAssertEqual(Set(L.map { $0.title }).count, 6); XCTAssertEqual(L.filter { $0.tv }.count, 2)
        XCTAssertEqual(g.dirOffers(), L); g.c.age += 1; XCTAssertNotEqual(g.dirOffers(), L)
    }
    func testDirectorBudgetMustBeFollowed() throws {
        let g = try makeGame(); director(g); XCTAssertFalse(g.dirAction("filmDo|0").ok); castAll(g); XCTAssertFalse(g.dirAction("filmDo|0").ok)
        for v in [[60, 60, 60, 60], [-5, 900, 3, 4], [], [100, 100, 100, 100]] { XCTAssertTrue(g.dirAction("budgetDo", v).ok); let p = g.c.dir!.proj!; XCTAssertLessThanOrEqual(g.dirSpent(p), g.dirLeft(p)); XCTAssertTrue(p.alloc!.allSatisfy { $0 >= 0 }) }
        let ask = try XCTUnwrap(g.dirAction("budget").ask); XCTAssertEqual(ask.split.count, 5); XCTAssertEqual(ask.splitNotes.count, 5); XCTAssertEqual(ask.splitTotal, g.dirLeft(g.c.dir!.proj!)); XCTAssertEqual(ask.pact, "dir")
        let left = g.dirLeft(g.c.dir!.proj!), pay = g.c.dir!.proj!.cast[0].a!.pay; XCTAssertTrue(g.dirAction("fireDo|0").ok); XCTAssertNil(g.c.dir?.proj?.alloc); XCTAssertEqual(g.dirLeft(g.c.dir!.proj!), left + pay - jsRound(Double(pay) / 2))
        castAll(g); _ = g.dirAction("budgetDo", [18, 18, 18, 18, 18]); XCTAssertTrue(g.dirAction("filmDo|0").ok); quiet(g); XCTAssertEqual(g.c.dir?.proj?.stage, "shoot"); XCTAssertFalse(g.dirAction("fireDo|0").ok); XCTAssertFalse(g.dirAction("budgetDo", [1, 1, 1, 1]).ok)
    }
    func testDirectorGenreMoneyAndStatsMatter() throws {
        let g = try makeGame(); director(g, genre: "Action"); castAll(g); _ = g.dirAction("budgetDo", [35, 8, 30, 8, 12]); let good = g.dirFit(g.c.dir!.proj!); _ = g.dirAction("budgetDo", [2, 45, 4, 30, 12]); XCTAssertGreaterThan(good, g.dirFit(g.c.dir!.proj!) + 10)
        let offer = DirScript(id: "", title: "", line: "", genre: "Drama", tv: false, tier: 2, eps: 0, budget: 1, script: 50, est: 50, fee: 0, share: 0, studio: ""), d = g.c.dir!, mid = g.dirPitch(d, offer); g.c.st.charm = 100; g.c.st.smarts = 100; let high = g.dirPitch(d, offer); XCTAssertGreaterThan(high, mid); g.c.karma = 5; g.c.stress = 100; XCTAssertLessThan(g.dirPitch(d, offer), high); XCTAssertGreaterThan(g.dirPitch(d, offer), 10)
        let x = DirActor(n: "A B", g: "male", age: 30, skill: 80, fame: 90, quirk: "pro", ask: 1_000_000), yes = g.dirYes(x, 1); XCTAssertGreaterThan(g.dirYes(x, 2), yes); XCTAssertLessThan(g.dirYes(x, 0), yes); g.c.dir?.rep = 5; XCTAssertLessThan(g.dirYes(x, 1), yes - 20)
    }
    func testDirectorIsPaidAndTaxedOnce() throws {
        let g = try makeGame(); director(g); roll(g); let m = g.c.money, n = g.c.dir!.credits.count; g.dirRelease()
        XCTAssertEqual(g.c.money, m + 1_000_000); XCTAssertEqual(g.c.dirPay, 1_000_000); XCTAssertEqual(g.c.dir?.credits.count, n + 1); XCTAssertNil(g.c.dir?.proj); XCTAssertEqual(g.notices.count, 1)
        g.c.invest = 0; let before = g.c.money; g.yMoney(); XCTAssertNil(g.c.dirPay); XCTAssertLessThan(g.c.money, before - 100_000)
    }
    func testDirectorLinksToTheRestOfLife() throws {
        let g = try makeGame(); director(g); g.c.dir?.renown = 60; XCTAssertEqual(g.occupation, "Famous Movie Director"); XCTAssertTrue(g.hasWork); XCTAssertGreaterThanOrEqual(g.fame, 55)
        roll(g); g.c.age = 60; XCTAssertFalse(g.retire().ok); g.c.age = 30; let rep = g.c.dir!.rep; g.sendToPrison(3, "fraud"); XCTAssertNil(g.c.dir?.proj); XCTAssertLessThan(g.c.dir!.rep, rep); XCTAssertFalse(g.dirAction("short").ok)
        director(g); roll(g); let m = g.c.money; g.die("a test"); XCTAssertEqual(g.c.money, m + 500_000); XCTAssertTrue(g.obituary().joined().contains("directed 3 titles")); XCTAssertEqual(g.graveCareer, "Movie Director")
        director(g); g.c.age += 2; g.dirYear(); XCTAssertNil(g.c.dir?.proj)
        director(g); castAll(g); let id = g.c.dir!.proj!.cast[0].a!.id!; g.yPeople(); XCTAssertNotNil(g.person(id))
    }
    func testDirectorStarsInOwnFilm() throws {
        let g = try makeGame(); director(g); XCTAssertFalse(g.dirAction("self|0|1").ok); star(g); XCTAssertTrue(g.dirAction("self|0|1").ok); roll(g); g.dirRelease()
        let k = try XCTUnwrap(g.c.actor?.credits.first); XCTAssertEqual(k.title, "Test Picture"); XCTAssertEqual(k.role, "Lead"); XCTAssertGreaterThan(k.net, 0); XCTAssertGreaterThan(g.c.actor!.skill, 80)
        director(g); star(g); g.c.actor?.film = film(g); XCTAssertFalse(g.dirAction("self|0|1").ok)
    }
    func testEverySetEventAndAnswer() throws {
        let g = try makeGame()
        for e in g.T("DIR")["ev"].array { for i in 0..<3 { for _ in 0..<4 {
            let tags = e["g"].strings; director(g, tv: tags.contains("tv"), genre: g.dirGenres.contains(tags[0]) ? tags[0] : "Drama"); if tags.contains("big") { g.c.dir?.proj?.major = "Titan Harbor" }; if tags.contains("own") { g.c.dir?.proj?.own = true }; roll(g, due: 31); quiet(g); g.verdict = nil
            g.dirResolve(Pending(kind: "dirp", id: "set", text: "", choices: []).with(["ev": e["id"].string]), i); XCTAssertNotNil(g.verdict, e["id"].string); XCTAssertFalse((g.verdictRows ?? []).isEmpty)
        } } }
        director(g); roll(g, due: 31); quiet(g); g.dirSetEvent(); let p = try XCTUnwrap(g.s.pending); XCTAssertEqual(p.kind, "dirp"); XCTAssertEqual(p.rows?.count, 3); XCTAssertFalse(p.text.contains("{")); g.choose(0); XCTAssertNil(g.s.pending)
    }
    func testDirectorAwardsAndRenewals() throws {
        let g = try makeGame(); var noms = 0, wins = 0, renewed = 0, shows = 0
        for n in 0..<120 {
            director(g, tv: n % 2 == 0); castAll(g); for i in g.c.dir!.proj!.cast.indices { g.c.dir?.proj?.cast[i].a?.perf = 95 }; g.c.dir?.skill = 100; g.c.dir?.proj?.script = 98; roll(g); quiet(g); g.dirRelease()
            if n % 2 == 0 { shows += 1; if let p = g.c.dir?.proj { renewed += 1; XCTAssertEqual(p.season, 2); XCTAssertEqual(p.stage, "prep"); XCTAssertNil(p.alloc); XCTAssertTrue(p.cast.allSatisfy { $0.a != nil }) } }
            g.awardSeason(); if g.s.pending?.kind == "award" { noms += 1; g.choose(n % 4); wins += g.c.dir!.awards.filter { $0.won }.count }
        }
        XCTAssertGreaterThan(noms, 20); XCTAssertGreaterThan(wins, 3); XCTAssertGreaterThan(renewed, shows / 2)
    }
    /// Your own scripts: write, rework, pitch, sell, or pay for it yourself.
    func testDirectorWritesAndSellsScripts() throws {
        let g = try makeGame(); director(g); g.c.dir?.proj = nil; g.c.yr = YearFlags()
        let ask = try XCTUnwrap(g.dirAction("new").ask); XCTAssertEqual(ask.forms.count, 4); XCTAssertEqual(ask.forms[2].values, [1, 2, 3])
        let two = try XCTUnwrap(g.dirAction("new2", [0, 9, 1, 1]).ask); XCTAssertEqual(two.forms.map { $0.names.count }, [6, 4, 7, 4])
        XCTAssertTrue(g.dirAction(two.buttons[0].1, [0, 1, 2, 0]).ok); let s = try XCTUnwrap(g.c.dir?.scripts?.first); XCTAssertEqual(s.genre, "Drama"); XCTAssertTrue((5...97).contains(s.q)); XCTAssertFalse(s.title.isEmpty)
        XCTAssertFalse(g.dirAction("new").ok); XCTAssertNil(g.dirAction("new").ask)
        XCTAssertTrue(g.dirAction("reworkDo|\(s.id)|0").ok); XCTAssertEqual(g.dirDraft(s.id)?.draft, 2); XCTAssertFalse(g.dirAction("reworkDo|\(s.id)|0").ok)
        XCTAssertNotNil(g.dirAction("shop|\(s.id)").ask); XCTAssertNotNil(g.dirAction("shopAsk|\(s.id)", [3]).ask)
        // Keep pitching until a studio says yes, takes notes or runs out.
        var made = 0, passed = 0, notes = 0
        for _ in 0..<60 {
            director(g); g.c.dir?.proj = nil; g.c.yr = YearFlags(); var x = g.dirWrite([0, 9, 1, 1, 0, 1, 2, 1]); x.q = 80; g.dirPutDraft(x)
            let t = try XCTUnwrap(g.dirAction("shopDo|\(x.id)|3").ask).title
            if t == "They want your script!" { made += 1; XCTAssertTrue(g.dirAction("take|o\(x.id)").ok); XCTAssertEqual(g.c.dir?.proj?.story, x.id); XCTAssertNil(g.dirDraft(x.id)) }
            else if t == "Yes, if..." { notes += 1; _ = g.dirAction("notes|\(x.id)|3"); XCTAssertEqual(g.dirDraft(x.id)?.end, 0); XCTAssertEqual(g.dirDraft(x.id)?.deal?.st, "won") } else { passed += 1 }
        }
        XCTAssertGreaterThan(made, 5); XCTAssertGreaterThan(passed + notes, 3)
        director(g); g.c.dir?.proj = nil; g.c.yr = YearFlags(); var sold = 0
        for _ in 0..<20 { var x = g.dirWrite([0, 9, 1, 1, 0, 1, 2, 0]); x.q = 80; g.dirPutDraft(x); g.c.dir?.heat?[x.genre] = 60; let m = g.c.money; if g.dirAction("sellDo|\(x.id)").tone == "yes" { sold += 1; XCTAssertGreaterThan(g.c.money, m); XCTAssertNil(g.dirDraft(x.id)) } }
        XCTAssertGreaterThan(sold, 2); g.c.age += 3; g.news = []; g.dirYear(); XCTAssertEqual(g.c.dir?.sold?.count, 0); XCTAssertGreaterThanOrEqual(g.news?.count ?? 0, sold)
    }
    func testDirectorPaysForAFilm() throws {
        let g = try makeGame()
        for two in [false, true] { for route in 0..<3 {
            director(g); g.c.dir?.proj = nil; g.c.money = 40_000_000; let s = g.dirWrite([0, 9, 1, 1, 0, 1, 2, 0])
            XCTAssertNotNil(g.dirAction("fund|\(s.id)").ask); XCTAssertNotNil(g.dirAction("fund2|\(s.id)", [10_000_000]).ask)
            XCTAssertTrue(g.dirAction("fundDo|\(s.id)|\(two ? 1 : 0)|10000000").ok); XCTAssertEqual(g.c.money, 30_000_000); XCTAssertEqual(g.c.dir?.proj?.budget, two ? 20_000_000 : 10_000_000)
            roll(g); quiet(g); g.dirYear(); let p = try XCTUnwrap(g.s.pending); XCTAssertEqual(p.id, "sell"); XCTAssertEqual(p.choices.count, 3)
            g.choose(route); XCTAssertNil(g.c.dir?.proj); XCTAssertNotNil(g.verdict); let k = g.c.dir!.credits[0]
            XCTAssertEqual(k.own, true); XCTAssertEqual(k.sold != nil, route == 0); XCTAssertEqual(k.net, k.got! - k.put!)
            // Everything you didn't lose comes back once: unused money plus your part of the earnings.
            let spent = Double(k.budget), mine = two ? 0.5 : 1; XCTAssertEqual(Double(g.c.money), 30_000_000 + Double(k.got!) + (Double(two ? 20_000_000 : 10_000_000) - spent) * mine, accuracy: 2)
        } }
        director(g); g.c.dir?.proj = nil; g.c.money = 40_000_000; let s = g.dirWrite([0, 9, 1, 1, 0, 1, 2, 0]); _ = g.dirAction("fundDo|\(s.id)|0|10000000"); _ = g.dirAction("quitDo"); XCTAssertEqual(g.c.money, 40_000_000)
    }
    func testDirectorBigStudios() throws {
        let g = try makeGame(); director(g); g.c.dir?.proj = nil; g.c.yr = YearFlags()
        let L = g.dirBig(); XCTAssertEqual(L.count, 5); XCTAssertEqual(g.dirBig(), L); XCTAssertTrue(L.allSatisfy { $0.bonus! > 0 && g.dirNum($0.title)! >= 2 })
        XCTAssertFalse(g.dirAction("dealDo|0").ok); g.dirBond("Titan Harbor", 40); XCTAssertTrue(g.dirAction("dealDo|0").ok); XCTAssertEqual(g.c.dir?.deal?.left, 3)
        XCTAssertFalse(g.dirAction("view|" + L[1].id).buttonsPitch); XCTAssertTrue(g.dirAction("take|b0").ok); XCTAssertEqual(g.c.dir?.proj?.major, "Titan Harbor")
        roll(g); g.dirRelease(); XCTAssertEqual(g.c.dir?.deal?.left, 2); XCTAssertNotEqual(g.dirRel(g.c.dir!, "Titan Harbor"), 70)
        XCTAssertTrue(g.dirAction("undealDo|0").ok); XCTAssertNil(g.c.dir?.deal); let m = g.c.money; XCTAssertTrue(g.dirAction("gigDo|0").ok); XCTAssertGreaterThan(g.c.money, m)
        XCTAssertTrue(g.dirAction("lunchDo|2").ok); XCTAssertFalse(g.dirAction("lunchDo|2").ok)
        var calls = 0
        for _ in 0..<40 { director(g); g.c.dir?.proj = nil; g.c.dir?.stu = nil; quiet(g); g.dirCall(); if g.s.pending?.id == "call" { calls += 1; g.choose(calls % 3); if calls % 3 == 0 { XCTAssertNotNil(g.c.dir?.proj) } } }
        XCTAssertGreaterThan(calls, 3)
        XCTAssertEqual(g.dirCanon("Ironclad Nine 4"), "Ironclad Nine"); XCTAssertEqual(g.dirCanon("Weather for Two Moons"), "Weather for Two Moons")
    }
    /// One season for both careers, and the other kind of prize.
    func testDirectorAwardsSeasonAndPopcorns() throws {
        let g = try makeGame(); director(g); quiet(g); g.c.actor = nil; g.c.dir?.proj = nil; g.c.dir?.worst = "Bad Film"; g.awardSeason()
        XCTAssertEqual(g.s.pending?.id, "worst"); g.choose(0); if g.s.pending?.id == "speech" { g.choose(1) }; XCTAssertEqual(g.c.dir?.awards.last?.kind, "worst"); XCTAssertNil(g.s.pending)
        func nom(_ nm: String?, _ kind: String) -> ActorCareer.Nom { var n = ActorCareer.Nom(cat: kind == "mine" ? "Best Director" : "Best Picture", kind: kind, who: "", odds: 95, title: "Old 0", tv: false, id: "", season: 0, cast: ""); n.nm = nm; n.minor = nm == "Golden Lantern Awards" ? nil : true; n.side = "dir"; return n }
        g.c.dir?.noms = [nom("Golden Lantern Awards", "mine"), nom("Harbor Lights Festival", "mine"), nom("Critics' Table Awards", "show")]; g.c.dir?.worst = "Bad Film"; quiet(g); g.awardSeason()
        let p = try XCTUnwrap(g.s.pending); XCTAssertEqual(p.kind, "award"); XCTAssertEqual(p.choices.count, 4); XCTAssertEqual(p.rows?.last?.first, "Burnt Popcorns"); XCTAssertEqual(p.rows?[2].first, "Golden Lantern"); XCTAssertEqual(p.rows?.count, 4)
        let n = g.c.dir!.awards.count; g.choose(3); XCTAssertEqual(g.c.dir?.awards.count, n + 4); XCTAssertNil(g.c.actor)
    }
    /// A natural talent, one yearly limit for every kind of practice, and better pages in the end.
    func testWritingTalent() throws {
        let g = try makeGame(); adult(g); g.c.st.smarts = 70; g.c.money = 50_000
        let yr = [0, 50, 100].map { k -> Int in g.c.knack = k; g.c.skills["writing"] = 0; g.c.yr = YearFlags(); for _ in 0..<30 { g.writeGain(5); _ = g.hobby("writing"); _ = g.journal() }; return g.writeSkill }
        XCTAssertEqual(yr, [7, 10, 12])
        g.c.knack = nil; let k = g.knack; XCTAssertTrue((0...100).contains(k)); g.c.last = "Other"; XCTAssertEqual(g.knack, k)
        g.c.yr = YearFlags(); quiet(g)
        for (op, arg) in [("read", "novel"), ("read", "trash"), ("story", "send"), ("circle", "loud"), ("class", "go")] { XCTAssertNotNil(g.writeAct(op).ask); let r = g.writeAct(op + "|" + arg); XCTAssertTrue(r.ok); XCTAssertEqual(r.modal?.kicker, "Writing") }
        XCTAssertFalse(g.writeAct("read").ok); XCTAssertFalse(g.writeAct("class").ok)
        func pages(_ w: Int) -> Int { g.c.knack = 50; g.c.skills["writing"] = w; return (0..<200).reduce(0) { n, _ in g.c.dir = nil; return n + g.dirWrite([0, 0, 1, 1, 0, 0, 0, 0]).q } / 200 }
        let low = pages(0), high = pages(100); XCTAssertGreaterThan(high, low + 10)
    }
    func testDirectorSaves() throws {
        let g = try makeGame(); director(g); castAll(g); g.dirMakePool(0); let c2 = try JSONDecoder().decode(Character.self, from: JSONEncoder().encode(g.c)); XCTAssertEqual(c2.dir, g.c.dir)
    }
    /// The same careful player as the web balance check: a clear climb, plenty of hits, flops never the rule.
    func testDirectorCareerBalance() throws {
        // A fixed seed: 25 random lives now and then land just outside the limits.
        let g = Game(catalog: try Catalog.load(folder: contentFolder()), seed: 11); var rel = 0, flops = 0, hits = 0, rep = 0, top = 0; let lives = 25
        for _ in 0..<lives {
            adult(g); g.c.age = 18; g.c.dir = nil
            for _ in 18..<60 {
                quiet(g); g.c.st = Stats(health: 60, mood: 60, smarts: 60, charm: 60, energy: 80); g.c.karma = 60; g.c.looks = 60; g.c.fit = 60; g.c.stress = 30; g.c.money = 1_000_000; g.c.yr = YearFlags(); g.c.age += 1; g.dirYear(); quiet(g)
                if g.dirView.proj == nil {
                    for x in ["class", "class", "assist"] { _ = g.dirAction(x) }
                    for r in g.dirOffers().filter({ g.dirGap(g.c.dir!, $0.tier).isEmpty }).sorted(by: { $0.tier != $1.tier ? $0.tier > $1.tier : $0.est > $1.est }) where g.c.dir?.proj == nil { if g.dirAction("pitchDo|" + r.id, [r.like![0], r.like![1]]).ask != nil { _ = g.dirAction("take|" + r.id) } }
                    if g.dirView.proj == nil && g.dirView.features == 0 { _ = g.dirAction("shortDo|\(g.ri(0, 13))", [8000]) }
                }
                guard let p = g.c.dir?.proj, p.stage == "prep" else { continue }
                _ = g.dirAction("writeDo"); _ = g.dirAction("pressDo")
                for i in p.cast.indices { for _ in 0..<12 where g.c.dir!.proj!.cast[i].a == nil {
                    let cap = Double(g.dirLeft(g.c.dir!.proj!)) * (i == 0 ? 0.3 : 0.18), L = g.dirPool(i)
                    if let k = L.indices.filter({ Double(L[$0].ask) <= cap }).max(by: { L[$0].skill + L[$0].fame < L[$1].skill + L[$1].fame }) { _ = g.dirAction("offer|\(i)|\(k)|1") } else { _ = g.dirAction("more|\(i)|1") }
                } }
                let q = g.c.dir!.proj!
                _ = g.dirAction("budgetDo", g.T("DIR")["want"][q.genre].ints.map { max(8, min(32, Int(Double($0) * 0.6))) } + [18]); _ = g.dirAction("filmDo|0"); quiet(g)
            }
            let k = g.dirView.credits.filter { $0.tier > 0 }; rel += k.count; flops += k.filter { $0.flop }.count; hits += k.filter { $0.hit }.count; rep += g.dirView.rep; top += k.contains { $0.tier == 3 } ? 1 : 0
        }
        print("director lives: releases \(rel / lives), flops \(100 * flops / max(1, rel))%, hits \(100 * hits / max(1, rel))%, rep \(rep / lives), reached blockbusters \(top)/\(lives)")
        XCTAssertGreaterThan(rel / lives, 12); XCTAssertLessThan(flops * 3, rel); XCTAssertGreaterThan(hits * 3, rel); XCTAssertGreaterThan(top, lives / 3)
    }
    // MARK: Batch 2: stats, sliders, judge

    func testGentleSlidersAndMoneyAbroad() throws {
        XCTAssertEqual(Game.betFromPos(0, 1, 1_000_000), 1); XCTAssertEqual(Game.betFromPos(1, 1, 1_000_000), 1_000_000); XCTAssertEqual(Game.betFromPos(0.5, 0, 1_000_000), 250_000)
        XCTAssertEqual(Game.nudged(1000, -1), 990); XCTAssertEqual(Game.nudged(990, 1), 1000); XCTAssertEqual(Game.nudged(7, 1), 8); XCTAssertEqual(Game.nudged(12_345, 1), 13_000)
        XCTAssertEqual(Game.betPos(Game.betFromPos(0.3, 100, 5_000_000), 100, 5_000_000), 0.3, accuracy: 0.01)
        let g = try makeGame(); adult(g); XCTAssertEqual(g.money(1000, in: "United States"), "$1,000"); let here = Fmt.money(1000); XCTAssertNotEqual(g.money(1000, in: "Japan"), "$1,000"); XCTAssertEqual(Fmt.money(1000), here)
    }
    func testStatsShapeLifeAndLearning() throws {
        let g = try makeGame(); adult(g)
        XCTAssertGreaterThan(g.learnMul(8), g.learnMul(30)); XCTAssertGreaterThan(g.learnMul(30), g.learnMul(75))
        for (k, _) in Game.devStats { XCTAssertFalse(g.statDoes(k).isEmpty, k); XCTAssertTrue(g.devStat(k, "hi").ok); XCTAssertTrue(g.statDoes(k).contains { k == "stress" ? $0.tone < 0 : $0.tone > 0 }, k) }
        XCTAssertTrue(g.devHold().ok); let was = g.statNow("smarts"); g.c.job = nil; quiet(g); g.ageUp(); if g.c.alive { XCTAssertEqual(g.statNow("smarts"), was) }; _ = g.devHold()
        XCTAssertGreaterThan(g.devStatEvents.count, 30); var opened = 0
        for e in g.devStatEvents where (e.minAge...e.maxAge).contains(30) { quiet(g); g.c.prison = nil; g.c.alive = true; if g.devStatEvent(e.id).ok { opened += 1; XCTAssertFalse(g.s.pending!.choices.isEmpty); XCTAssertFalse(g.s.pending!.text.contains("{"), e.id) } }
        XCTAssertGreaterThan(opened, 5)
        g.c.age = 6; g.c.conds = Array(g.T("CONDS").keys); g.tidyOldSave(); XCTAssertTrue(g.c.conds.allSatisfy { Game.condAge($0, 6) })
    }
    private func bench(_ g: Game, _ r: Int) { adult(g); g.c.age = 50; g.c.prison = nil; g.c.record = 0; g.c.jud = nil; quiet(g); XCTAssertTrue(g.devJudge("seat|\(r)").ok); g.c.st.energy = 100 }
    /// Every story, tried by hand from the file to the sentence. No text may be left with a hole in it.
    func testJudgeTriesEveryCase() throws {
        let g = try makeGame(); bench(g, 1); var ends: [String: Int] = [:]
        func whole(_ r: Result) {
            var L = [r.m]; if let a = r.ask { L += [a.title, a.desc] + a.rows.map { $0.0 }; L += a.rows.map { $0.1 }; L += a.buttons.map { $0.0 } }; if let m = r.modal { L += [m.title, m.body]; L += Array(m.rows.joined()) }
            let t = L.joined(separator: " "); XCTAssertFalse(t.contains("{"), t); XCTAssertTrue(r.ok || r.ask != nil, r.m)
        }
        func check(_ p: GamePage) { XCTAssertFalse(p.blocks.isEmpty); XCTAssertFalse("\(p)".contains("{"), "\(p)") }
        for (n, k) in g.devCases.map({ $0.0 }).enumerated() {
            g.jd.docket = []; XCTAssertTrue(g.devJudge("case|" + k).ok); let id = g.judToday[0].id; g.c.st.energy = 100; check(g.page("judcase|" + id))
            for q in ["pbest", "pvic", "dclient"] { whole(g.judAction("ask|\(id)|" + q.prefix(1))); whole(g.judAction("askdo|\(id)|" + q)) }
            var steps = 0
            while let x = g.judItem(id), steps < 20 {
                steps += 1; let op = g.judNext(x).0; if op != "trial" { whole(g.judAction(op + "|" + id)) }; g.c.st.energy = 100
                switch op {
                case "trial": whole(g.judAction("trial|" + id))
                case "verdict": whole(g.judAction("verdo|\(id)|" + (n % 3 == 0 ? "N" : n % 3 == 1 && x.t2 != nil ? "L" : "G")))
                case "sent": whole(g.judAction("sentdo|" + id, [n % g.judTerms(x, x.v == "L").count, 1, 2]))
                default: whole(g.judAction("\(op)do|\(id)|\(n % 2)"))
                }
                check(g.page("judcase|" + id))
            }
            XCTAssertNil(g.judItem(id), k); let e = g.jd.log[0]; ends[e.v, default: 0] += 1; XCTAssertFalse((e.R ?? []).isEmpty && e.v != "N" && e.v != "P"); check(g.page("judfile|" + e.id)); _ = try JSONDecoder().decode(Judge.self, from: JSONEncoder().encode(g.jd))
        }
        XCTAssertGreaterThan(ends.count, 3); check(g.page("judpeople")); check(g.page("judlog")); check(g.page("judnews"))
        for p in g.jd.people.prefix(3) { whole(g.judAction("person|" + p.id)) }
    }
    func testJudgeHearingsAndHigherCourts() throws {
        let g = try makeGame(); bench(g, 0); for _ in 0..<25 { _ = g.devJudge("hears") }
        for (i, x) in g.judToday.filter({ $0.kind == "h" }).enumerated() {
            XCTAssertFalse((x.q + x.why + x.opts.map { $0.t + $0.after }.joined()).contains("{"), x.q); XCTAssertTrue(x.opts.contains { $0.ok == 2 }, x.type); XCTAssertNotNil(g.judAction("hear|" + x.id).ask); XCTAssertTrue(g.judAction("heardo|\(x.id)|\(i % x.opts.count)").ok); XCTAssertNil(g.judItem(x.id))
        }
        for r in [2, 3] {
            bench(g, r); XCTAssertEqual(g.judToday.count, 4)
            for x in g.judToday {
                g.c.st.energy = 100; XCTAssertNotNil(g.judAction((x.kind == "r" ? "review|" : "big|") + x.id).ask); XCTAssertNotNil(g.judAction("sway|" + x.id).ask); XCTAssertTrue(g.judAction("sway|\(x.id)|1", [0]).ok); XCTAssertFalse(g.judAction("sway|\(x.id)|1", [0]).ok)
                let v = x.kind == "r" ? "up" : "A", ask = g.judAction("vote|\(x.id)|" + v).ask; XCTAssertNotNil(ask); XCTAssertTrue(g.judAction(ask!.buttons[0].1).ok)
            }
            XCTAssertTrue(g.judToday.isEmpty)
        }
        XCTAssertEqual(g.jd.legacy.count, 2); XCTAssertNotNil(g.judAction("land|0").ask); XCTAssertEqual(g.judFacts.last?.0, "Landmark case")
        for i in g.devTests.indices { for ch in 0..<4 { bench(g, 1); quiet(g); _ = g.devJudge("test|\(i)"); guard let p = g.s.pending, ch < p.choices.count else { continue }; XCTAssertFalse(p.text.contains("{")); XCTAssertNotNil(p.ctx?["art"]); g.choose(ch); XCTAssertNil(g.s.pending) } }
    }
    /// The road there, elections, the clerk's shortcut, trouble with the law, and old saves.
    /// Achievements: every picture exists, passing things count later, and a collection outlives undo and new lives.
    func testAchievements() throws {
        let icons = Set(try FileManager.default.contentsOfDirectory(atPath: URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent("TrueLife/Resources/Icons").path).map { ($0 as NSString).deletingPathExtension })
        let g = try makeGame(); g.newLife("Mara", "Quill", "female")
        XCTAssertEqual(Set(g.achList.map(\.id)).count, g.achList.count); XCTAssertGreaterThanOrEqual(g.achList.count, 106)
        for a in g.achList { XCTAssertTrue(icons.contains(a.art), "\(a.id): \(a.art)"); XCTAssertTrue(Game.achCats.contains { $0.id == a.cat }, a.id) }
        _ = g.achCheck(); g.ach = AchStore()
        g.c.age = 30; g.c.money = 0; g.c.invest = 0
        g.c.money = 10_000; XCTAssertTrue(g.achCheck().contains { $0.id == "rainy" })
        XCTAssertFalse(g.achCheck().contains { $0.id == "rainy" })
        g.c.money = -500_000; _ = g.achCheck(); XCTAssertEqual(g.c.ach?.low, true); XCTAssertFalse(g.ach.has("comeback"))
        g.c.money = 900_000; XCTAssertTrue(g.achCheck().contains { $0.id == "comeback" })
        // Progress starts where everybody starts.
        let f = g.achFacts(), pass = try XCTUnwrap(g.achList.first { $0.id == "passport" })
        XCTAssertEqual(g.achPart(pass, f), 0)
        // Counted across lives.
        for _ in 0..<10 { g.tally("gig") }; XCTAssertTrue(g.achCheck().contains { $0.id == "gigs" })
        for k in ["a", "b", "c", "d", "e", "f"] { g.tally("crime|" + k) }; XCTAssertTrue(g.achCheck().contains { $0.id == "crimes" })
        let n = g.ach.got.count; g.newLife("Bo", "Tern", "male"); g.s.lid = nil; XCTAssertEqual(g.ach.got.count, n); XCTAssertTrue(g.achHere.allSatisfy { g.ach.won($0.id)?.w == "Bo Tern" })
        // Secrets stay hidden, and earning them all fills the shelf.
        let row = g.achRow(try XCTUnwrap(g.achList.first { $0.id == "split" }), g.achFacts()); XCTAssertEqual(row.name, "Secret")
        XCTAssertFalse(g.page("achievements").blocks.isEmpty); for c in Game.achCats { XCTAssertFalse(g.page("achgroup|" + c.id).blocks.isEmpty) }
        _ = g.devAch("all"); XCTAssertEqual(g.achCount, "\(g.achList.count) of \(g.achList.count)")
    }

    /// Hiring, letting go, opening on borrowed money, know-how, food suppliers and the strange days written for one business.
    func testBusinessCrewDebtAndFood() throws {
        let g = try makeGame(); g.newLife(nil, nil, nil, country: "United States"); adult(g); g.c.age = 35; g.c.money = 5_000_000; g.c.job = nil
        _ = g.bizAction("foundDo|bakery"); g.c.biz?.capital = 1_000_000; g.c.biz?.crew = nil
        // Opening many costs the same as one after another, whatever the size.
        for (locs, pub) in [(1, false), (7, false), (40, true)] {
            var b = g.c.biz!; b.locs = locs; if pub { b.pub = BizPublic(shares: 1_000_000, price: 50, change: 0, conf: 60, payout: 0, hist: [], year: 30) }
            var one = b, sum = 0; for _ in 0..<12 { sum += g.bizOpenCost(one); one.locs += 1 }
            XCTAssertEqual(Double(g.bizOpenSum(b, 12)), Double(sum), accuracy: Double(sum) * 0.004)
            let can = g.bizOpenCan(b, 9_000_000); XCTAssertLessThanOrEqual(g.bizOpenSum(b, can), 9_000_000); XCTAssertGreaterThan(g.bizOpenSum(b, can + 1), 9_000_000)
        }
        XCTAssertEqual(g.bizAction("facilities").ask?.rangeLines?(2).count, 2); XCTAssertEqual(g.bizAction("facilities").ask?.forms.count, 0); XCTAssertEqual(g.bizAction("payroll").ask?.rangeLines?(g.bizWage(g.c.biz!)).first?.1, "Average")
        XCTAssertTrue(g.bizAction("openDo", 30).ok); XCTAssertEqual(g.c.biz?.locs, 31); XCTAssertLessThan(g.c.biz!.capital, 0)
        let short = g.bizNeed(g.c.biz!) - g.bizHeads(g.c.biz!); XCTAssertEqual(g.bizAction("hire").ask?.rangeVal, short)
        XCTAssertTrue(g.bizAction("hireDo", short).ok); XCTAssertEqual(g.bizHeads(g.c.biz!), 31 * g.bizPer(g.c.biz!)); XCTAssertEqual(g.c.biz!.staff.count, 24)
        let mood = g.bizMorale(g.c.biz!); XCTAssertTrue(g.bizAction("layoffDo", 80).ok); XCTAssertEqual(g.bizHeads(g.c.biz!), 13); XCTAssertLessThan(g.bizMorale(g.c.biz!), mood)
        XCTAssertTrue(g.bizAction("closeDo", 20).ok); XCTAssertEqual(g.c.biz?.locs, 11)
        // Know-how: an ordinary person changes nothing, an MBA helps.
        let i = g.bizInd("bakery"); g.c.st.smarts = 60; g.c.ed.degrees = []; g.c.bizPast = nil; g.c.biz?.years = 0; XCTAssertEqual(g.bizKnow(i), 24); XCTAssertEqual(g.bizKnowLift(24), 1); XCTAssertEqual(g.bizRate(g.c.biz!), 0.09)
        g.c.ed.degrees = [Degree(id: "mba", name: "MBA", field: "Business", level: 4)]; XCTAssertEqual(g.bizKnow(i), 60); XCTAssertLessThan(g.bizRate(g.c.biz!), 0.09); XCTAssertNotNil(g.bizAction("know").ask)
        // The other businesses: food comes from four suppliers, everything else from candidates.
        g.c.biz = nil; g.s.pending = nil; g.c.money = 9_000_000; _ = g.bizAction("foundDo|chocolate"); let p = g.c.biz!.products[0]
        XCTAssertNotNil(p.sup.tier); XCTAssertEqual(g.page("bizfoods|" + p.id).blocks.count, 6)
        XCTAssertNotNil(g.pageAct("biz:food|best|" + p.id).ask); XCTAssertTrue(g.bizAction("foodAll|best|" + p.id).ok); XCTAssertEqual(g.foodQ(g.c.biz!), 96)
        XCTAssertTrue(g.T("BIZ_OWN").array.contains { $0["need"].string == "food:high" && g.bizFits($0, g.c.biz!) }); XCTAssertFalse(g.T("BIZ_OWN").array.contains { $0["need"].string == "food:low" && g.bizFits($0, g.c.biz!) })
        // Every strange day can be shown and answered.
        XCTAssertEqual(g.T("BIZ_OWN").array.count, 184)
        for x in g.T("BIZ_OWN").array { let ind = x["need"].string.hasPrefix("p:") ? String(x["need"].string.dropFirst(2)) : "grocery"
            for k in x["c"].array.indices { g.c.prison = nil; g.c.biz = nil; g.bizCreate(ind, "Test", 1, 500_000, 0); g.s.pending = nil; g.s.pq = nil; g.bizPrompt(x); let q = try XCTUnwrap(g.s.pending); XCTAssertFalse(q.text.contains("{"), q.text); g.s.pending = nil; g.bizResolve(q, k) }
        }
        // Too deep in the red and the buyers walk away.
        g.c.biz = nil; g.bizCreate("bakery", "Deep", 4, -50_000_000, 0); XCTAssertTrue(g.bizSunk(g.c.biz!)); for _ in 0..<3 where g.c.biz != nil { g.c.age += 1; g.s.pending = nil; g.bizYear() }; XCTAssertNil(g.c.biz)
    }

    /// Whole lives of investing with the same luck as the web game: every price, headline, page, prompt, news card and result (Tests/Fixtures/invest.txt, made by web/tools/invest_fixture.js).
    func testInvestmentsMatchTheWeb() throws {
        let g = try makeGame(), url = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent("Fixtures/invest.txt")
        let web = try String(contentsOf: url, encoding: .utf8).split(separator: "\n").map { String($0).trimmingCharacters(in: .whitespaces) }
        var out: [String] = []; func say(_ x: String) { out.append(x.trimmingCharacters(in: .whitespaces)) }
        func f2(_ x: Double) -> String { let t = Game.fixed(x, 2); return t }
        func num(_ x: Double) -> String { Game.jsNum(x) }
        func prec(_ x: Double, _ n: Int) -> String { let d = max(0, n - 1 - Int(floor(log10(abs(x))))); return String(format: "%.\(d)f", x) }
        func text(_ L: [Block]) {
            for b in L {
                switch b {
                case .section(let t): say("# " + t)
                case .ticker(let L): say("tick " + L.map { ($0.1 ? "up " : "dn ") + $0.0 }.joined(separator: " / "))
                case .row(let r):
                    let parts: [String] = [r.act.replacingOccurrences(of: "inv:", with: ""), r.to, r.title, r.title2 ?? "", r.sub, r.tone, r.bar.map { "\($0)" } ?? "", r.tag ?? "", r.art ?? "", r.pic != nil ? "drawn" : ""]
                    say("row " + parts.joined(separator: "|"))
                case .card(_, let lines): for l in lines { switch l { case .fact(let k, let v): say("fact \(k)=\(v)"); case .quiet(let t): say(t); default: say("?") } }
                default: say("?")
                }
            }
        }
        func show(_ r: LifeSimCore.Result) {
            guard let a = r.ask else { say((r.ok ? "yes " : "no ") + (r.title ?? r.modal?.title ?? "") + "|" + r.m); return }
            say("ask \(a.title)|\(a.desc)|\(a.art ?? "")|\(a.pic != nil ? "drawn" : "")|" + (a.who.map { $0.0 + "," + $0.1 } ?? "")); for (k, v) in a.rows { say("- \(k)=\(v)") }; for (k, v) in a.meters { say("m \(k)=\(v)") }
            for f in a.forms { say("f \(f.label): " + f.names.joined(separator: " / ")) }
            if a.rangeMax > 0 { say("f \(a.formLabel): \(a.rangeMin) \(a.rangeMax) \(a.rangeVal) " + (a.rangePrice.map(num) ?? "")) }
            if let q = a.chart, q.i % 4 == 0 { say("chart " + g.invChart(q).map { prec($0, 5) }.joined(separator: " ")) }
            if !a.warn.isEmpty { say("! " + a.warn) }; say("b " + a.buttons.map { $0.0 + ">" + $0.1 }.joined(separator: " / "))
        }
        func market() {
            let M = g.mkt(), order = g.T("INV_SECT").keys
            say("market \(M.y) \(M.id) \(prec(M.m, 8)) \(f2(M.o)) \(num(M.r)) \(num(M.dr)) \(f2(M.ro)) " + order.map { f2(M.sec[$0]!) }.joined(separator: " "))
            for a in M.L {
                let one: [String] = ["\(a.i)", a.k, a.n, a.t ?? "", a.s ?? "", a.a ?? "", num(a.p), a.h.map(num).joined(separator: " "), num(a.d), num(a.v)]
                let two: [String] = [f2(a.o), a.b.map(num) ?? "", a.col ?? "", a.tr.map { "\($0)" } ?? "", a.ix == true ? "1" : "0"]
                say("a " + (one + two).joined(separator: "|"))
            }
            for b in M.bonds { let one: [String] = [b.i, b.f ?? "", b.n, b.a ?? "", "\(b.left)", "\(b.q)", num(b.cp)]; say("bond " + one.joined(separator: "|")) }; for t in M.news { say("news " + t) }
        }
        func mine() {
            let i = g.inv, own = i.own.keys.sorted().map { "\($0):\(f2(i.own[$0]!.u)),\(f2(i.own[$0]!.c))" }.joined(separator: " "), bonds = i.bonds.map { "\($0.i),\($0.left),\(f2($0.amt))" }.joined(separator: " ")
            say("own \(g.c.money) \(g.c.invest) \(g.invAll) loss \(f2(i.loss)) mood \(g.c.st.mood) stress \(g.c.stress) \(own) bonds \(bonds)" + (i.adv.map { " adv \($0.name),\($0.p.age),\($0.skill),\($0.cut),\($0.rep),\($0.crook ? 1 : 0),\(f2($0.bal)),\(f2($0.put))" } ?? ""))
        }
        @discardableResult func go(_ x: String, _ n: Int? = nil) -> LifeSimCore.Result { say("> \(x) " + (n.map { "\($0)" } ?? "")); let r = g.invAction(x, n.map { [$0] } ?? []); show(r); return r }
        func year() {
            g.news = []; let r = g.invYear(), N = g.news!; g.news = nil; g.c.money += r.cash; g.c.yr = YearFlags(); say("year \(r.cash) \(r.ret) " + r.rows.map { "\($0.0)=\(f2($0.1))" }.joined(separator: " / "))
            for n in N { say("tell \(n.h)|\(n.p)|\(n.tone)|\(n.soft ? 1 : 0)|\(n.t)") }; g.c.st.mood = 60; g.c.stress = 20
        }
        func pages() { for x in ["invest", "invmine", "invbonds", "invlist|coin", "invlist|fund", "invlist|penny", "invlist|stock"] { let p = g.page(x); say("page " + p.title); text(p.blocks) } }
        let lives: [(UInt32, Int, Int, Int, Bool)] = [(11, 80, 2_000_000, 0, true), (12, 50, 30_000, 7000, false), (13, 10, 500_000_000, 0, false), (14, 95, 900, 0, false), (15, 60, 30_000_000_000, 0, false)]
        for (seed, smarts, money, fund, mba) in lives {
            g.newLife("Ana", "Reed", "female", country: "United States"); g.c.people = []; g.c.age = 30; g.c.st.smarts = smarts; g.c.st.charm = 60; g.c.st.mood = 60; g.c.st.health = 70; g.c.st.energy = 100; g.c.karma = 50; g.c.stress = 20; g.c.fit = 50
            g.c.job = nil; g.c.biz = nil; g.c.actor = nil; g.c.dir = nil; g.c.money = money; g.c.invest = fund; g.c.inv = nil; g.c.yr = YearFlags(); g.c.home = Home.simple("studio"); g.c.ed.degrees = mba ? [Degree(id: "mba", name: "MBA", field: "Business", level: 4)] : []
            g.s.mkt = nil; g.s.pending = nil; g.s.pq = nil; g.s.lid = "same"; g.s.nid = 100; g.s.rng = Mulberry(seed: seed); say("=== life \(seed)")
            for (rel, age, close, sm, occ) in [("mother", 60, 80, 70, "Bank Teller"), ("friend", 31, 50, 40, ""), ("sibling", 9, 90, 55, ""), ("friend", 33, 10, 99, "")] { var p = g.mkPerson(rel, "female", age, "Reed", close); p.smarts = sm; p.occ = occ; g.c.people.append(p) }
            market(); pages()
            for y in 0..<24 {
                say("--- \(y)"); let M = g.mkt()
                for (j, k) in ["stock", "coin", "penny", "fund", "stock"].enumerated() {
                    let L = M.L.filter { $0.k == k }, a = L[(y * 7 + j * 3) % L.count], r = go("view|\(a.i)")
                    if let f = r.ask, f.rangeMax > 0 { go("buy|\(a.i)", [f.rangeVal, 1, f.rangeMax][(y + j) % 3]) }
                }
                for (j, x) in g.invHoldings.enumerated() where (j + y) % 3 == 0 {
                    let r = go("sell|\(x.0.i)"); guard let q = r.ask else { continue }
                    go("sellDo|\(x.0.i)", (j + y) % 2 == 1 ? max(1, (q.rangeMax > 0 ? q.rangeMax : 1) / 3) : q.rangeMax)
                }
                let b = M.bonds[(y * 5) % M.bonds.count], r = go("bond|" + b.i); if let q = r.ask { go("bondDo|" + b.i, q.rangeVal) }
                if y % 4 == 3, let q = g.inv.bonds.first?.i { go("mine|" + q); go("mineDo|" + q) }
                go("opinion"); go("opinion|\(M.L[y % M.L.count].i)"); for k in 0..<5 { go("ask|", k); go("ask|\(M.L[(y + k) % M.L.count].i)", k) }
                if g.inv.adv == nil { go("adv"); go("advHag"); go("adv|next"); go("advHire") } else { go("adv") }
                go("advPut"); go("advPutDo", g.c.money / 20); go("advTip")
                if y % 5 == 2 { go("advOut"); go("advOutDo", Int(floor((g.inv.adv?.bal ?? 0) / 2))) }; if y % 9 == 8 { go("advFire"); go("advFireDo") }
                mine(); if y == 10 { g.s.mkt!.force = -0.4 }; if y == 12 { g.s.mkt!.force = 0.42 }
                if y == 20 { say("take \(g.invTake(jsRound(Double(g.invAll) / 3)))"); mine() }
                year(); mine(); if y % 6 == 0 { pages(); market() }
            }
            let n = g.invAll; g.invCashOut(); say("cashout \(n)"); mine()
        }
        var bad = 0
        for (i, l) in web.enumerated() where i >= out.count || out[i] != l { bad += 1; if bad <= 4 { XCTFail("line \(i + 1)\nweb:   \(l.prefix(500))\nswift: \(i < out.count ? String(out[i].prefix(500)) : "nothing")") } }
        XCTAssertEqual(bad, 0); XCTAssertEqual(out.count, web.count)
    }

    /// Everything you own counts, everywhere: tax, divorce, bankruptcy, death, old saves, children and prison.
    func testInvestmentsAroundTheGame() throws {
        let g = try makeGame()
        func life(_ country: String = "United States", _ age: Int = 30, _ money: Int = 1_000_000) { g.newLife("Ivy", "Stone", "female", country: country); g.c.age = age; g.c.money = money; g.c.people = []; g.c.home = Home.simple("studio"); g.s.pending = nil; g.s.pq = nil }
        func rich() {
            life("United States", 30, 100_000); let M = g.mkt()
            for k in ["stock", "coin", "penny"] { let a = M.L.first { $0.k == k && $0.p < 5000 }!; g.inv.own[a.i] = InvOwn(u: 20000 / a.p, c: 20000) }
            g.invAdd(20000); var b = M.bonds[0]; b.i = "h1"; b.left = 5; b.q = 0; b.cp = 4; b.amt = 20000; b.c = 20000; g.inv.bonds = [b]; var a = g.advNew(false); a.bal = 20000; a.put = 20000; g.inv.adv = a
        }
        life("Singapore"); XCTAssertEqual(g.invTax(100, 0), 0); for k in g.T("COUNTRIES").keys { XCTAssertTrue(g.T("INV_TAX").has(k), k) }
        life(); XCTAssertEqual(g.invTax(1000, 0), 150); g.invTax(0, 500); XCTAssertEqual(g.invTax(1000, 0), 75); XCTAssertEqual(g.inv.loss, 0)
        rich(); XCTAssertEqual(g.invAll, 120_000, accuracy: 2000); let w = g.c.money + g.invAll, sp = g.mkPerson("spouse", nil, 30, nil, 20); g.c.people = [sp]; _ = g.interact("breakup", sp.id); XCTAssertEqual(g.c.money + g.invAll, w / 2, accuracy: 5)
        rich(); let n = g.invAll; g.c.money = -100_000; g.bankrupt(); XCTAssertEqual(g.c.money, n - 100_000, accuracy: 3); XCTAssertEqual(g.invAll, 0)
        rich(); XCTAssertEqual(g.netWorth, g.c.money + g.invAll); let P = g.estatePlan(); XCTAssertEqual(P.cash + P.taxPaid, g.c.money + g.invAll, accuracy: 3)
        let kid = g.mkPerson("child", nil, 30, "Stone", 80); g.c.people = [kid]; let y = g.mkt().y; g.c.alive = false; _ = g.continueAs(kid.id); XCTAssertEqual(g.s.mkt?.y, y); XCTAssertEqual(g.invAll, 0)
        // Old saves had one number, and children don't start a market.
        life(); g.c.inv = nil; g.s.mkt = nil; g.c.invest = 7000; XCTAssertEqual(g.invAll, 7000); g.yMoney(); XCTAssertNotNil(g.s.mkt); XCTAssertGreaterThan(g.c.invest, 3000)
        life("United States", 8); g.s.mkt = nil; g.yMoney(); XCTAssertNil(g.s.mkt); XCTAssertNil(g.invAction("view|1").ask); life(); g.c.prison = Prison(total: 3, left: 3, crime: "Theft"); XCTAssertNil(g.invAction("view|1").ask)
        // Saving and loading keeps everything.
        rich(); g.s.mkt = g.mkt(); let back = try JSONDecoder().decode(GameState.self, from: JSONEncoder().encode(g.s)); XCTAssertEqual(back.c.inv?.own.count, 3); XCTAssertEqual(back.mkt?.L.count, g.s.mkt?.L.count); XCTAssertEqual(back.c.inv?.adv, g.inv.adv)
        // The developer console, and local money.
        for k in ["next", "boom", "next", "crash", "next", "some", "x10", "bust", "honest", "crook", "run", "sell", "fresh"] { let r = g.devInv(k); XCTAssertTrue(r.ok, k + r.m) }
        life("Japan", 30, 100_000); g.mkt(); XCTAssertTrue(g.invPrice(3.5).contains("¥"), g.invPrice(3.5)); XCTAssertFalse(g.invPrice(420).contains("."), g.invPrice(420))
        // Your own listed company makes the front page.
        XCTAssertEqual(g.invAction("news").ask?.paper.count, 4)
    }
    /// Every row and prompt has a picture: its own drawing or a file in Resources/Icons.
    func testEveryInvestmentHasAPicture() throws {
        let g = try makeGame(), dir = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent("TrueLife/Resources/Icons")
        func there(_ a: String?) -> Bool { a.map { !$0.isEmpty && FileManager.default.fileExists(atPath: dir.appendingPathComponent($0 + ".png").path) } ?? false }
        g.c.age = 30; g.c.money = 1_000_000_000; g.s.pending = nil; _ = g.devInv("some"); _ = g.devInv("honest")
        for id in ["invest", "invmine", "invbonds", "invlist|coin", "invlist|fund", "invlist|penny", "invlist|stock"] {
            for case .row(let r) in g.page(id).blocks {
                XCTAssertTrue(r.pic != nil || there(r.art), "\(id) \(r.title) \(r.art ?? "")")
                if !r.act.isEmpty { let q = g.pageAct(r.act).ask; XCTAssertNotNil(q, r.act); XCTAssertTrue(q?.pic != nil || there(q?.art), "\(r.act) \(q?.art ?? "")") }
            }
        }
        for x in g.T("INV_SMALL").array { XCTAssertTrue(there(x[2].string), x[2].string) }
    }

    /// Saves from before the monthly price keep their users, and get a price, rivals and their own worry.
    func testOldSoftwareSaveGetsAPrice() throws {
        for id in ["apps", "software", "cyber"] {
            let g = try makeGame(); g.plainBiz = []; g.newLife("Ana", "Reed", "female", country: "United States"); g.c.age = 40; g.c.money = 100_000_000
            g.bizCreate(id, "Test Co", 1, 40_000_000, 1000, at: "United States", kind: 0)
            var old = g.c.biz!.way!.soft!; old.ver = nil; old.price = nil; old.riv = nil; old.old = nil; old.mode = nil; old.cli = nil; old.offers = nil; old.threat = nil; old.plan = 2; old.users = 61
            g.c.biz!.way!.soft = try JSONDecoder().decode(SoftRun.self, from: JSONEncoder().encode(old))
            g.tidyOldSave()
            let now = g.c.biz!.way!.soft!
            XCTAssertEqual(now.users, 61); XCTAssertEqual(now.ver, 1); XCTAssertGreaterThan(now.price ?? 0, 0); XCTAssertEqual(now.riv?.count, 3)
            if id == "apps" { XCTAssertEqual(now.mode, "sub") }
            if id == "software" { XCTAssertEqual(now.cli?.count, 2) }
            if id == "cyber" { XCTAssertNotNil(now.threat) }
        }
    }
    /// Fleets, hotels and cruise lines saved before their own decisions get rivals and everything else when opened.
    func testOldTransportAndHotelSaveGetsRivals() throws {
        for id in ["hotel", "cruise", "taxi", "trucking"] {
            let g = try makeGame(); g.plainBiz = []; g.newLife("Ana", "Reed", "female", country: "United States"); g.c.age = 40; g.c.money = 100_000_000
            g.bizCreate(id, "Test Co", 1, 40_000_000, 1000, at: "United States", kind: 0)
            if var o = g.c.biz?.way?.guests { o.riv = nil; o.sail = nil; o.clean = nil; g.c.biz?.way?.guests = try JSONDecoder().decode(GuestsRun.self, from: JSONEncoder().encode(o)) }
            if var o = g.c.biz?.way?.fleet { o.riv = nil; o.fare = nil; o.split = nil; o.deals = nil; o.offers = nil; g.c.biz?.way?.fleet = try JSONDecoder().decode(FleetRun.self, from: JSONEncoder().encode(o)) }
            g.tidyOldSave()
            if id == "hotel" || id == "cruise" { XCTAssertEqual(g.c.biz?.way?.guests?.riv?.count, 3) }
            if id == "cruise" { XCTAssertEqual(g.c.biz?.way?.guests?.sail, "sun") }
            if id == "taxi" || id == "trucking" { XCTAssertEqual(g.c.biz?.way?.fleet?.riv?.count, 3); XCTAssertEqual(g.c.biz?.way?.fleet?.fare, 100) }
            if id == "taxi" { XCTAssertEqual(g.c.biz?.way?.fleet?.split, 1) }
            if id == "trucking" { XCTAssertEqual(g.c.biz?.way?.fleet?.offers?.count, 3) }
        }
    }

    func testOldDeviceMakerSaveStillPlays() throws {
        for id in ["cars", "consoles", "chips", "robotics"] {
            let g = try makeGame(); g.plainBiz = []; g.newLife("Ana", "Reed", "female", country: "United States"); g.c.age = 40; g.c.money = 100_000_000
            g.bizCreate(id, "Test Co", 1, 40_000_000, 1000, at: "United States", kind: 0)
            var b = try XCTUnwrap(g.c.biz), o = try XCTUnwrap(b.motor)
            o.tech = nil; o.games = nil; o.base = nil; o.orders = nil; o.offers = nil
            b.motor = try JSONDecoder().decode(MotorRun.self, from: JSONEncoder().encode(o))
            let P = try XCTUnwrap(g.bizPlay(id))
            _ = P.screen(g, b); _ = P.year(g, &b, g.bizMarket())
            XCTAssertNotNil(b.motor?.tech, id)
            if id == "consoles" { XCTAssertNotNil(b.motor?.games) }
            if id == "chips" { XCTAssertNotNil(b.motor?.offers) }
        }
    }

    func testOldShopLandAndMineSaveIsFilledIn() throws {
        for id in ["grocery", "mining", "farm", "ranch", "fishing"] {
            let g = try makeGame(); g.plainBiz = []; g.newLife("Ana", "Reed", "female", country: "United States"); g.c.age = 40; g.c.money = 100_000_000
            g.bizCreate(id, "Test Co", 1, 40_000_000, 1000, at: "United States", kind: 0)
            if var o = g.c.biz?.way?.shelf { o.them = nil; g.c.biz?.way?.shelf = o }
            if var o = g.c.biz?.way?.dig { o.orep = nil; for i in o.sites.indices { o.sites[i].ore = nil }; g.c.biz?.way?.dig = o }
            if var o = g.c.biz?.way?.land { o.silo = nil; o.herd = nil; o.plan = nil; o.fish = nil; o.effort = nil; g.c.biz?.way?.land = o }
            g.tidyOldSave()
            if id == "grocery" { XCTAssertEqual(g.c.biz?.way?.shelf?.them, 1) }
            if id == "mining" { XCTAssertEqual(g.c.biz?.way?.dig?.sites.first?.ore, "copper") }
            if id == "farm" { XCTAssertEqual(g.c.biz?.way?.land?.silo, 0) }
            if id == "ranch" { XCTAssertEqual(g.c.biz?.way?.land?.herd, 100) }
            if id == "fishing" { XCTAssertEqual(g.c.biz?.way?.land?.fish, 70) }
        }
    }

    /// Every business with its own way to play, walked page by page, button by button and year by year with fixed luck, against the web game (Tests/Fixtures/business.txt, made by web/tools/biz_fixture.js).
    func testBusinessesMatchTheWeb() throws {
        let g = try makeGame(); g.plainBiz = []; let url = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent("Fixtures/business.txt")
        let web = try String(contentsOf: url, encoding: .utf8).split(separator: "\n", omittingEmptySubsequences: true).map { String($0).trimmingCharacters(in: .whitespaces) }
        var out: [String] = [], n = 0; let luck = [0.5, 0.12, 0.88, 0.31, 0.67, 0.02, 0.97]
        func say(_ x: String) { for l in x.components(separatedBy: "\n") { let t = l.trimmingCharacters(in: .whitespaces); if !t.isEmpty { out.append(t) } } }
        func roll() { g.flat = luck[n % luck.count]; n += 1 }
        func market(_ k: Int) { _ = g.bizMarket(); for i in g.s.bizM!.d.keys { g.s.bizM!.d[i] = 40 + k * 15; g.s.bizM!.c[i] = 60 - k * 12; g.s.bizM!.n?[i] = 0 } }
        func text(_ L: [Block]) -> [PageRow] {
            var rows: [PageRow] = []
            for b in L {
                switch b {
                case .section(let t): say("# " + t)
                case .row(let r): rows.append(r); say("row " + [r.title, r.title2 ?? "", r.sub, r.bar.map { "\($0)" } ?? "", r.off ? "off" : "", r.tag ?? ""].joined(separator: "|"))
                case .card(let t, let lines):
                    if let t { say("## " + t) }
                    for l in lines { switch l { case .big(let x), .quiet(let x), .text(let x), .sub(let x): say(x); case .fact(let k, let v): say("fact \(k)=\(v)"); case .stat(let k, let v): say("stat \(k)=\(v)"); case .need(_, let x): say(x); case .passage(let x, _, _, _): say(x) } }
                default: break
                }
            }
            return rows
        }
        func show(_ r: LifeSimCore.Result) {
            guard let a = r.ask else { say((r.ok ? "yes " : "no ") + (r.title ?? r.modal?.title ?? "") + "|" + r.m); return }
            say("ask \(a.title)|\(a.desc)"); for (k, v) in a.rows { say("- \(k)=\(v)") }; for (k, v) in a.meters { say("m \(k)=\(v)") }
            for f in a.forms { say("f \(f.label): " + zip(f.values, f.names).map { ($0 == f.val ? "*" : "") + $1 }.joined(separator: " / ")) }
            if a.rangeMax > 0 { say("f \(a.formLabel): \(a.rangeVal)") }
            if !a.warn.isEmpty { say("! " + a.warn) }; say("b " + a.buttons.map { $0.0 }.joined(separator: " / "))
        }
        func fix(_ x: Double) -> String { String(format: "%.4f", x) }
        func run(_ id: String, _ kind: Int, _ at: String, _ years: Int) {
            g.flat = nil; g.newLife("Ana", "Reed", "female", country: "United States"); g.c.people = []; g.c.age = 40; g.c.money = 100_000_000
            g.c.st.smarts = 70; g.c.st.charm = 60; g.c.st.mood = 60; g.c.st.health = 70; g.c.st.energy = 100; g.c.karma = 50; g.c.stress = 20; g.c.fit = 50; g.c.job = nil; g.s.pending = nil; g.s.pq = nil; g.c.biz = nil
            let P = g.bizPlay(id)!, D = g.T("BIZ_PLAY")[id]
            say("=== \(id) \(webKind(id, kind)) \(at)"); market(1); n = 0; g.flat = 0.5; g.bizCreate(id, "Test Co", D["fixed"].isNull ? 3 : 1, 40_000_000, 1000, at: at, kind: kind)
            g.c.biz!.perf = 55; g.c.biz!.staff = (0..<8).map { BizWorker(id: "w\($0)", name: "Kim Lee", role: g.bizInd(id).roles[$0 % 3], morale: 50 + $0, skill: 40 + $0 * 5) }
            g.c.biz!.crew = 0; g.c.biz!.rev = 6_000_000; g.c.biz!.brand = 20; g.c.biz!.up = 60; market(1)
            for y in 0..<years {
                say("--- year \(y)"); let main = text(P.screen(g, g.c.biz!)); var todo = main
                for t in main where !t.to.isEmpty && !t.to.hasPrefix("bizfoods") {
                    let x = t.to.components(separatedBy: "|"); guard let s = P.page(g, g.c.biz!, x[0], x.count > 1 ? x[1] : "") else { say("no page \(t.to)"); continue }
                    say("page " + s.title); todo += text(s.blocks)
                }
                var k = y
                for o in todo where o.act.hasPrefix("biz:pl_") && !o.off {
                    k += 1; roll(); var x = String(o.act.dropFirst(7)).components(separatedBy: "|"), v: [Int] = []
                    say("> " + x[0]); var b = g.c.biz!; var r = P.act(g, &b, x[0], x.count > 1 ? x[1] : "", v); g.c.biz = b
                    for _ in 0..<3 {
                        show(r); let L = (r.ask?.buttons ?? []).filter { $0.1.hasPrefix("pl_") }; if L.isEmpty { break }
                        let a = r.ask!; v = a.forms.map { $0.values[k % $0.values.count] }; if a.rangeMax > 0 { v.append(a.rangeVal) }
                        x = String(L[k % L.count].1.dropFirst(3)).components(separatedBy: "|"); say("> " + x[0]); roll(); b = g.c.biz!; r = P.act(g, &b, x[0], x.count > 1 ? x[1] : "", v); g.c.biz = b
                    }
                }
                roll(); var b = g.c.biz!; say("capital \(b.capital) value \(P.assets(g, b)) tip " + P.tip(g, b)); let m = P.plan(g, b); say("plan \(m.rev) \(m.cogs)")
                say("rates " + [P.rent(g, b), P.open(g, b), P.crew(g, b), P.size(g, b)].map(fix).joined(separator: " "))
                let Y = P.year(g, &b, g.s.bizM!); say("turn \(Y.rev) \(Y.cogs) \(Y.paid) " + String(format: "%.3f", Y.word)); for r in Y.rows { say("- " + r.joined(separator: "=")) }
                b.capital += Y.rev - Y.cogs + Y.paid; b.rev = Y.rev; b.years += 1; b.up = 60; b.perf = 55; g.c.biz = b; g.c.age += 1; g.c.yr = YearFlags(); g.s.pending = nil; g.s.pq = nil; market(y % 4)
            }
        }
        func webKind(_ id: String, _ k: Int) -> String { web.filter { $0.hasPrefix("=== \(id) ") }.map { $0.components(separatedBy: " ")[2] }[k == 0 ? 0 : 1] }
        for id in g.T("BIZ_PLAY").keys where web.contains(where: { $0.hasPrefix("=== \(id) ") }) { let n = g.bizPlay(id)!.form(g)?.1.count ?? 1; run(id, 0, "United States", 2); run(id, n - 1, "India", 1) }
        if web.contains("=== streaming all United States") || web.contains(where: { $0.hasPrefix("=== streaming ") }) { run("streaming", 0, "United States", 4) }
        /// The parts every company shares: wages, crews, opening and selling locations, warehouses, online shops and the rules by country.
        func co(_ id: String, _ at: String) {
            g.flat = nil; g.newLife("Ana", "Reed", "female", country: "United States"); g.c.people = []; g.c.age = 40; g.c.money = 100_000_000
            g.c.st.smarts = 70; g.c.st.charm = 60; g.c.st.mood = 60; g.c.st.health = 70; g.c.st.energy = 100; g.c.karma = 50; g.c.stress = 20; g.c.fit = 50; g.c.job = nil; g.s.pending = nil; g.s.pq = nil; g.c.biz = nil
            say("=== company \(id) \(at)"); market(1); n = 0; g.flat = 0.5; g.bizCreate(id, "Test Co", g.T("BIZ_PLAY")[id]["fixed"].isNull ? 3 : 1, 40_000_000, 1000, at: at, kind: 0); g.c.biz!.perf = 60; g.c.biz!.brand = 20
            func facts() {
                let b = g.c.biz!; say("size \(b.locs) \(g.bizPer(b)) \(g.bizMost(b)) \(g.bizNeed(b)) \(g.bizHeads(b)) \(g.bizRoom(b))"); say("pay \(g.bizWage(b)) \(g.bizWage(b, 0)) \(g.bizWage(b, 4)) \(g.bizPayroll(b)) \(g.bizKeep(b)) \(g.bizRent(b))")
                say("flow " + [g.bizReach(b), g.bizFlow(b), g.siteLost(b), g.bizWebShare(b), g.bizWebMax(b), g.bizLift(g.bizInd(id))].map(fix).joined(separator: " "))
                say("sums \(jsRound(g.bizPool(b, g.bizMarket()))) \(g.bizOut(b, 1e7)) \(g.bizSpotPay(b)) \(jsRound(g.bizK(b))) \(jsRound(g.bizDebtLine(b))) \(g.siteHave(b))")
                for case .row(let r) in g.bizSiteRows { say("row \(r.title)|\(r.sub)|" + (r.bar.map { "\($0)" } ?? "")) }
            }
            func go(_ op: String, _ v: Int = 0) { say("> " + op); g.c.biz!.capital = max(g.c.biz!.capital, 400_000_000); g.c.yr = YearFlags(); show(g.bizAction(op, v)) }
            func online() { var b = g.c.biz!; if g.bizSite(b) != nil { for r in g.bizWebYear(&b) { say("- " + r.joined(separator: "=")) } }; g.c.biz = b }
            facts(); go("payroll"); go("payrollDo", g.bizWage(g.c.biz!, 3)); go("payrollDo", g.bizWage(g.c.biz!, 0.5)); go("payrollDo", g.bizWage(g.c.biz!) + 1); facts()
            for op in ["facilities", "hire", "close", "site", "web"] { go(op) }; go("openDo", 14); facts(); go("hire"); go("hireDo", 9); go("site"); go("siteDo", 1); go("siteOver"); facts(); go("siteOver"); go("webDo"); go("web"); for _ in 0..<4 { go("webDo") }
            for y in 0..<12 { online(); if y % 4 == 3 { facts() } }
            for op in ["close", "closeDo", "siteSell", "siteSold", "webOnly", "webOnlyDo", "hire", "web", "facilities", "sheet"] { go(op, 4) }
            for _ in 0..<3 { online() }; facts(); go("openDo", 2); facts()
        }
        let ids = web.filter { $0.hasPrefix("=== company ") }.map { String($0.dropFirst(12)) }; for x in ids { let i = x.firstIndex(of: " ")!; co(String(x[..<i]), String(x[x.index(after: i)...])) }
        /// Rivals: the list, shares, offers, hostile bids, the board's fight, the regulator, running a company and the yearly payout.
        func riv(_ id: String, _ at: String) {
            g.flat = nil; g.newLife("Ana", "Reed", "female", country: "United States"); g.c.people = []; g.c.age = 40; g.c.money = 100_000_000
            g.c.st.smarts = 70; g.c.st.charm = 60; g.c.st.mood = 60; g.c.st.health = 70; g.c.st.energy = 100; g.c.karma = 50; g.c.stress = 20; g.c.fit = 50; g.c.job = nil; g.s.pending = nil; g.s.pq = nil; g.c.biz = nil
            say("=== rivals \(id) \(at)"); market(1); n = 0; g.flat = 0.5; g.bizCreate(id, "Test Co", 3, 40_000_000, 1000, at: at, kind: 0); g.c.biz!.perf = 60; g.c.biz!.brand = 20; g.c.biz!.capital = 5_000_000_000
            func see(_ x: String) { let p = g.coPage(x); say("page " + p.title); _ = text(p.blocks) }
            func state() {
                let b = g.c.biz!; say("money \(b.capital) \(b.loan ?? 0) \(g.bizValue(b)) \(jsRound(g.bizPool(b, g.bizMarket()))) \(g.coWorth(b))")
                for x in b.riv! { say("co " + [x.name, fix(x.n), "\(x.h)", "\(x.own)", "\(x.paid)", x.no != nil ? "no" : ""].joined(separator: "|")) }
            }
            func go(_ op: String, _ luck: Double = 0.5, _ v: [Int] = []) { say("> " + op); g.flat = luck; g.c.yr = YearFlags(); show(g.bizAction(op, v.first ?? 0, v)); g.flat = 0.5 }
            see(""); for k in 0..<4 { see("co\(k)") }
            for k in 0..<4 { go("co_buy|co\(k)"); go("co_buyDo|co\(k)", 0.5, [7]) }
            go("co_friend|co1"); go("sell")
            go("co_buyDo|co1", 0.5, [60]); state(); see(""); see("co1"); go("co_sell|co1"); go("co_sellDo|co1", 0.5, [9]); go("co_fund|co1")
            go("co_friend|co0"); go("co_offer|co0", 0.97, [20]); go("co_offer|co0", 0.02, [20]); g.c.biz!.riv![0].no = nil; go("co_offer|co0", 0.02, [75]); see("co0"); state()
            for k in ["fund", "send", "send", "cut", "cut"] { go("co_\(k)|co0", k == "send" ? 0.02 : 0.5) }; see("co0")
            for (def, op, luck) in [("pill", "co_sue", 0.97), ("knight", "co_raise", 0.97), ("staff", "co_promise", 0.97), ("pill", "co_vote", 0.97), ("staff", "co_walk", 0.5), ("pill", "co_sue", 0.02), ("knight", "co_raise", 0.02)] {
                g.c.biz!.riv![1].no = nil; go("co_hostile|co1"); go("co_bid|co1", 0.97, [35]); if g.c.biz!.riv![1].own > 50 { break }
                if g.c.biz!.riv![1].bid != nil { g.c.biz!.riv![1].bid!.def = def; see("co1"); let cash = g.c.biz!.capital; if def == "pill" { g.c.biz!.capital = 0; go("co_resume|co1"); g.c.biz!.capital = cash }; go("co_resume|co1"); go(op + "|co1", luck) }
            }
            state(); see("")
            go("co_hostile|co3"); go("co_bid|co3", 0.02, [50]); go("co_court|co3|hostile", 0.97); g.c.biz!.riv![3].no = nil; go("co_bid|co3", 0.02, [50]); go("co_split|co3|hostile"); go("co_bid|co3", 0.02, [50]); state(); see("")
            g.c.biz!.riv![2].no = nil; go("co_offer|co2", 0.02, [75]); go("co_court|co2|friend", 0.02); go("co_offer|co2", 0.02, [75]); state()
            for k in 0..<3 { g.s.pending = nil; g.s.pq = nil; g.flat = [0.5, 0.88, 0.12][k]; var b = g.c.biz!; g.coYear(&b); g.c.biz = b; g.flat = 0.5; say("year \(b.coPay.map { "\($0)" } ?? "undefined")"); state() }
            var b = g.c.biz!; b.capital = -jsRound(Double(g.coValue(b, b.riv![0])) * 0.5); g.coSellForDebt(&b); g.c.biz = b; state(); b.capital = -10_000_000_000_000; g.coSellForDebt(&b); g.c.biz = b; state(); g.s.pending = nil; g.s.pq = nil
        }
        for at in ["United States", "India"] { for id in ["bakery", "software", "boats"] where web.contains(where: { $0.hasPrefix("=== rivals \(id) ") }) { riv(id, at) } }
        // A bar may land on either side of a half.
        func near(_ a: String, _ b: String) -> Bool { let x = a.components(separatedBy: "="), y = b.components(separatedBy: "="); return a.hasPrefix("stat ") && x[0] == y[0] && abs((Int(x.last!) ?? 0) - (Int(y.last!) ?? 9)) < 2 }
        var bad = 0; for (i, x) in web.enumerated() where bad < 5 && out[safeIdx: i] != x && !near(x, out[safeIdx: i] ?? "") { bad += 1; XCTFail("line \(i + 1): web \"\(x)\", iPhone \"\(out[safeIdx: i] ?? "nothing")\"") }
        XCTAssertEqual(out.count, web.count)
    }
    /// Every business opened from the test drawer, with every shortcut and every prompt it can get.
    /// Every row of every business has a picture that exists, on the company page and on the pages behind it.
    func testEveryBusinessRowHasAPicture() throws {
        let g = try makeGame(); g.plainBiz = []; adult(g)
        let icons = contentFolder().deletingLastPathComponent().appendingPathComponent("Icons"), files = Set(try FileManager.default.contentsOfDirectory(atPath: icons.path))
        func look(_ L: [Block], _ id: String) -> [String] {
            var to: [String] = []
            for case .row(let r) in L { XCTAssertTrue(files.contains((r.art ?? "") + ".png"), "\(id): \(r.title) has no picture (\(r.art ?? "none"))"); if !r.to.isEmpty { to.append(r.to) } }
            return to
        }
        for i in g.bizIndustries { XCTAssertTrue(g.devBizOpen(i.id).ok); for p in look(g.bizPlayBlocks ?? [], i.id) { _ = look(g.page(p).blocks, i.id + " " + p) } }
    }
    func testBusinessShortcuts() throws {
        let g = try makeGame(); g.plainBiz = []; adult(g); XCTAssertFalse(g.devBizCash().ok); XCTAssertEqual(g.bizIndustries.count, g.T("BIZ_IND").array.count)
        for i in g.bizIndustries {
            XCTAssertTrue(g.devBizOpen(i.id).ok, i.id); XCTAssertEqual(g.c.biz?.ind, i.id); XCTAssertTrue(g.devBizCash().ok); XCTAssertFalse(g.devBizList.isEmpty)
            for (k, _) in g.devBizSites { XCTAssertFalse(g.devBizSite(k).m.isEmpty) }
            // The company page and the "Run the ..." page together hold every row of its way to play.
            if let b = g.c.biz, let P = g.bizPlay(b) {
                func rows(_ L: [Block]) -> [String] { L.compactMap { if case .row(let r) = $0 { return r.title + r.act + r.to }; return nil } }
                let x = g.bizSplit(b); XCTAssertEqual((rows(x.main) + rows(x.rest)).sorted(), rows(P.screen(g, b)).sorted(), i.id); XCTAssertFalse(x.main.isEmpty, i.id); XCTAssertFalse(rows(x.rest).isEmpty, i.id); XCTAssertEqual(g.page("bizrun").blocks.count, x.rest.count)
            }
            for (k, t) in g.devBizPlays { let r = g.devBizPlay(k); XCTAssertNotEqual(r.m, "That isn't available.", "\(i.id) \(t)"); XCTAssertFalse(r.m.isEmpty); if g.c.biz == nil { _ = g.devBizOpen(i.id) } }
            for (k, _) in g.devFoods { XCTAssertTrue(g.devBizFood(k).ok) }
            XCTAssertTrue(g.devBizEvent("next").ok); XCTAssertNotNil(g.s.pending); g.choose(0); if g.c.biz == nil { continue }
            let back = try JSONDecoder().decode(GameState.self, from: JSONEncoder().encode(g.s)); XCTAssertEqual(back.c.biz, g.s.c.biz, i.id)
            for _ in 0..<2 where g.c.biz != nil { g.c.age += 1; g.c.yr = YearFlags(); g.s.pending = nil; g.s.pq = nil; g.bizYear() }
        }
        _ = g.devBizOpen("cinema"); g.c.ach = nil; _ = g.achCheck(); XCTAssertTrue(g.ach.has("cinema")); XCTAssertFalse(g.ach.has("numberone"))
        _ = g.devBizOpen("streaming"); _ = g.devBizPlay("s50"); _ = g.achCheck(); XCTAssertTrue(g.ach.has("viewers"))
        // The forecast bills the audience it expects by the end of the year, like the real year does.
        do { let b = g.c.biz!, y = g.stYear(b, g.bizMarket(), false); var end = b; end.stream?.mk = y.mk; XCTAssertNotEqual(g.stSubs(end), g.stSubs(b)); XCTAssertEqual(y.cost[0].1, Double(g.stLibCost(end)), accuracy: 1); XCTAssertNotEqual(y.cost[0].1, Double(g.stLibCost(b))) }
        _ = g.devBizOpen("coffee"); _ = g.devBizFood("best"); _ = g.achCheck(); XCTAssertTrue(g.ach.has("gourmet"))
        for (k, d) in [("none", 0), ("biz", 1), ("mba", 2), ("field", 3)] { XCTAssertTrue(g.devDegree(k).ok); XCTAssertEqual(g.c.ed.degrees.count, d) }
        // A bakery from before bakeries had menus switches over when its page is opened.
        g.bizCreate("grocery", "Old Oven", 2, 500_000, 0); g.c.biz!.ind = "bakery"; _ = g.bizAction("reports"); XCTAssertNotNil(g.c.biz?.kit); XCTAssertTrue(g.c.biz!.products.isEmpty)
    }
    func testJudgeCareer() throws {
        let g = try makeGame(); adult(g); g.c.jud = nil; g.c.job = nil; XCTAssertEqual(g.page("judge").title, "Judge"); XCTAssertFalse(g.judCan(0)); XCTAssertFalse(g.applyJob("judge").ok)
        for _ in 0..<2 { XCTAssertTrue(g.judAction("study").ok) }; XCTAssertFalse(g.judAction("study").ok); XCTAssertNotNil(g.judAction("watch").ask); let k = g.jd.know; XCTAssertTrue(g.judAction("watch|go|1").ok); XCTAssertGreaterThan(g.jd.know, k); XCTAssertNotNil(g.judAction("read|0").ask)
        g.c.age = 40; _ = g.devJudge("papers"); g.c.exp["legal"] = 9; g.c.record = 0; g.jd.know = 60; XCTAssertTrue(g.judCan(0)); g.c.money = 1_000_000; XCTAssertNotNil(g.judAction("seat|0").ask); XCTAssertEqual(g.judAction("run|0").ask?.forms.first?.names.count, 4)
        var tries = 0; while !g.onBench && tries < 60 { tries += 1; g.c.yr = YearFlags(); XCTAssertTrue(g.judAction("apply|0|1", [3]).ok) }
        XCTAssertTrue(g.onBench); XCTAssertTrue(g.teamOf().isEmpty); XCTAssertEqual(g.popularity, g.judLiked); XCTAssertEqual(g.judToday.count, 7); XCTAssertEqual(g.page("judge").blocks.count > 8, true)
        g.c.st.energy = 100; XCTAssertTrue(g.judAction("auto|1").ok); XCTAssertTrue(g.judToday.isEmpty)
        for i in 0..<4 { XCTAssertNotNil(g.judAction("staff|\(i)").ask); XCTAssertTrue(g.judAction("staffdo|\(i)|t").ok); g.jd.staff[i].rel = 80; _ = g.judAction("staffdo|\(i)|h") }
        XCTAssertNotNil(g.judAction("bar|0").ask); XCTAssertTrue(g.judAction("meet").ok)
        quiet(g); XCTAssertTrue(g.devJudge("term").ok); XCTAssertEqual(g.s.pending?.choices.count, 4); g.choose(0); XCTAssertNil(g.s.pending)
        // Old saves: a plain Judge job becomes a seat.
        bench(g, 0); g.c.job!.bench = nil; g.c.jud = nil; g.judYear(); XCTAssertTrue(g.onBench); XCTAssertGreaterThanOrEqual(g.jd.know, 40)
        // Ten years of real birthdays.
        g.s.rng = Mulberry(seed: 77); for _ in 0..<12 where g.c.alive && g.onBench { quiet(g); g.c.st.health = 90; g.c.st.energy = 100; _ = g.judAction("auto|1"); g.ageUp(); while let p = g.s.pending { g.choose(p.choices.first { $0.ok }!.id) }; g.s.courtCase = nil }
        XCTAssertGreaterThan(g.jd.yrs.reduce(0, +), 0); bench(g, 1); g.c.record = 1; g.judYear(); XCTAssertFalse(g.onBench)
        bench(g, 1); g.c.age = 74; quiet(g); g.c.age = 75; g.judYear(); XCTAssertTrue(g.c.retired); XCTAssertGreaterThan(g.c.pension, 0); XCTAssertTrue(g.lifeAccomplishments().contains { $0.contains("on the bench") })
        _ = try JSONDecoder().decode(Character.self, from: JSONEncoder().encode(g.c))
    }
}
private extension Result { var buttonsPitch: Bool { ask?.buttons.contains { $0.1.hasPrefix("pitch") } ?? false } }
private extension Pending { func with(_ x: [String: String]) -> Pending { var p = self; p.ctx = x; return p } }

extension CoreTests {
    /// Ranks, pay, promotion and mine odds, the minefield layouts and the solver, against the web game (Tests/Fixtures/military.txt, made by web/tools/mil_fixture.js).
    func testMilitaryMatchesTheWeb() throws {
        let g = try makeGame(); let url = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent("Fixtures/military.txt")
        let web = try String(contentsOf: url, encoding: .utf8).split(separator: "\n").map(String.init)
        var out: [String] = [], seed = 7
        func next(_ n: Int) -> Int { seed = (seed * 48271) % 2147483647; return seed % n }
        g.newLife("Ana", "Reed", "female", country: "United States"); g.c.people = []; g.c.age = 30
        for id in Game.milIds { let j = g.jobs.first { $0.id == id }!; out.append("job \(id) " + j.titles.joined(separator: ",") + " " + Game.milPayTable[Game.milJobMap[id]!.kind]!.map(String.init).joined(separator: ",")) }
        for m in Game.milMissions { out.append("mission " + m.joined(separator: "|")) }
        for _ in 0..<250 {
            let first = next(64); var mines: [Int] = []
            while mines.count < 10 { let k = next(64); if k != first && !Game.mfNear(first).contains(k) && !mines.contains(k) { mines.append(k) } }
            var open = Array(repeating: 0, count: 64); Game.mfFlood(mines, &open, first)
            out.append("field \(first) " + mines.map(String.init).joined(separator: ",") + " \(Game.mfSolvable(mines, first) ? 1 : 0) \(open.filter { $0 != 0 }.count)")
        }
        for (luck, name) in [(0.02, ".02"), (0.12, ".12"), (0.31, ".31"), (0.5, ".5"), (0.67, ".67"), (0.88, ".88"), (0.97, ".97")] {
            for first in [0, 9, 27, 56, 63] { g.flat = luck; out.append("lay 0\(name) \(first) " + g.mfLay(first).map(String.init).joined(separator: ",")) }
        }
        g.flat = 0.5
        for _ in 0..<400 {
            let id = Game.milIds[next(10)], J = g.jobs.first { $0.id == id }!
            let level = next(J.titles.count), yal = next(8), perf = 30 + next(71), boost = next(2), fit = next(101), smarts = next(101), tours = next(9), health = next(101), mood = next(101), charm = next(101), karma = next(101), stress = next(101)
            g.c.st.smarts = smarts; g.c.st.charm = charm; g.c.st.mood = mood; g.c.st.health = health; g.c.st.energy = 80; g.c.karma = karma; g.c.stress = stress; g.c.fit = fit
            var d = MilRecord(); d.tours = tours; g.c.mil = d
            var j = Job(id: id, titles: J.titles, partTime: false, salary: 30000, emp: "x", sector: "military"); j.level = level; j.yal = yal; j.perf = perf; j.boost = boost == 1; j.years = 5; g.c.job = j
            out.append("odds \(id) \(level) \(yal) \(perf) \(boost) \(fit) \(smarts) \(tours) \(health) \(mood) \(charm) \(karma) \(stress) = " + String(format: "%.6f %.6f", g.milOdds(j), g.milDeathOdds()) + " \(g.milPay(j)) \(g.milDetectors(j)) \(g.milTime(j))")
        }
        for b in ["army", "navy", "air_force", "marines", "coast_guard", "officer"] {
            let short: [(String, Int)] = Game.milOld[b]!.sorted { $0.value < $1.value }.map { ($0.key, $0.value) }
            for (title, _) in short {
                var j = Job(id: b, titles: short.map { $0.0 }, partTime: false, salary: 1000, emp: "x", sector: "military")
                j.level = short.firstIndex { $0.0 == title }!; j.perf = 60; j.years = 3; g.c.job = j; g.milFix()
                out.append("old \(b) \(title) = \(g.c.job!.level) \(g.c.job!.salary)")
            }
        }
        XCTAssertEqual(out.count, web.count)
        let bad = zip(out, web).filter { $0 != $1 }
        XCTAssertTrue(bad.isEmpty, "\(bad.count) lines differ. First:\n swift \(bad.first?.0 ?? "")\n web   \(bad.first?.1 ?? "")")
    }

    /// Join, get orders, clear the field, be wounded and keep the board through a save.
    func testDeploymentFromOrdersToMedal() throws {
        let g = try makeGame(); g.s.rng = Mulberry(seed: 11)
        g.c.age = 22; g.c.ed.diploma = true; g.c.prison = nil
        XCTAssertTrue(g.devMil("join|navy").ok); XCTAssertEqual(g.jobTitle(g.c.job!), "Seaman Recruit")
        g.s.pending = nil; g.s.pq = nil
        g.milOrders(0); XCTAssertEqual(g.s.pending?.title, "Deployment Orders")
        g.choose(0); XCTAssertEqual(g.s.pending?.mode, "field")
        XCTAssertNil(g.mineMove("dig", 27))
        let saved = try JSONDecoder().decode(GameState.self, from: JSONEncoder().encode(g.s))
        XCTAssertEqual(saved.pending?.field, g.s.pending?.field)
        let money = g.c.money, mines = g.s.pending!.field!.mines!
        var card: Modal? = nil
        for i in 0..<64 where !mines.contains(i) && card == nil { card = g.mineMove("dig", i) }
        XCTAssertEqual(card?.title, "Field Cleared"); XCTAssertEqual(g.c.money, money + 4000); XCTAssertEqual(g.c.mil?.tours, 1)
        if g.s.pending?.mode == "medal" { g.choose(0); XCTAssertEqual(g.c.mil?.medals.count, 1) }
        XCTAssertNil(g.s.pending)
        // A mine: wounded, and the board shows on the card.
        g.milOrders(1); g.choose(0); _ = g.mineMove("dig", 0)
        if g.s.pending?.mode == "field" {
            let hit = g.milHit(g.s.pending!, g.s.pending!.field!.mines![0], "hurt")
            XCTAssertEqual(hit?.title, "Mine!"); XCTAssertNotNil(hit?.field); XCTAssertEqual(g.s.pending?.mode, "medal")
        }
        // Refusing twice ends the service and bars you from coming back.
        g.s.pending = nil; g.s.pq = nil
        g.milOrders(2); g.choose(1); XCTAssertEqual(g.c.job?.refused, true)
        g.milOrders(2); g.choose(1); XCTAssertNil(g.c.job); XCTAssertEqual(g.c.mil?.dishonor, "refusing orders")
        XCTAssertNotNil(g.jobStop(g.jobs.first { $0.id == "army" }!))
    }

    /// Nobody serves past 62: a year's warning, then retirement with a pension.
    func testMilitaryRetirement() throws {
        let g = try makeGame(); g.s.rng = Mulberry(seed: 4)
        for (age, years, share) in [(61, 30, 0.75), (70, 3, 0.4)] {
            g.newLife("Ana", "Reed", "female", country: "United States"); g.c.age = age; g.s.pending = nil
            XCTAssertTrue(g.devMil("join|army").ok)
            g.c.job!.years = years; let pay = g.c.job!.salary
            XCTAssertFalse(g.milAge()); XCTAssertNotNil(g.c.job)
            g.c.age += 1
            XCTAssertTrue(g.milAge()); XCTAssertNil(g.c.job)
            XCTAssertEqual(g.c.mil?.pension, jsRound(Double(pay) * share)); XCTAssertFalse(g.c.retired)
            XCTAssertNotNil(g.jobStop(g.jobs.first { $0.id == "army" }!))
        }
    }
}

extension CoreTests {
    /// An AI company from before models existed keeps its users, the card for a finished model releases it, and an heir gets the dates moved.
    func testAICompanyConvertsReleasesAndPassesDown() throws {
        let g = try makeGame(); g.plainBiz = []; adult(g)
        XCTAssertTrue(g.devBizOpen("ai").ok)
        var b = g.c.biz!; var old = WayRun(); old.soft = SoftRun(users: 60, feat: [SoftFeat(k: "a", l: 2)]); b.way = old; b.years = 5; g.c.biz = b
        g.bizSwitch()
        let p = try XCTUnwrap(g.c.biz?.way?.ai); XCTAssertEqual(p.yr, 5); XCTAssertEqual(p.tech, 80); XCTAssertGreaterThan(p.subs, 1_000_000)
        var m = p.models[0]; m.id = "new1"; m.st = "ready"; m.ver = 2; g.c.biz!.way!.ai!.models.append(m); g.c.biz!.way!.ai!.ask = "new1"; g.c.biz!.way!.ai!.scandal = nil
        g.s.pending = nil; g.s.pq = nil
        XCTAssertTrue(try XCTUnwrap(Game.bizPlays["ai"]).first(g)); XCTAssertEqual(g.s.pending?.id, "aiswap")
        g.choose(0)
        XCTAssertEqual(g.c.biz?.way?.ai?.models.first { $0.id == "new1" }?.st, "live")
        XCTAssertEqual(g.c.biz?.way?.ai?.models.first { $0.id != "new1" }?.st, "off")
        let save = try JSONDecoder().decode(GameState.self, from: JSONEncoder().encode(g.s)); XCTAssertEqual(save.c.biz?.way?.ai, g.c.biz?.way?.ai)
    }
}
