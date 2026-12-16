import XCTest
@testable import LifeSimCore

final class EngineTests: XCTestCase {
    static let contentFolder = URL(fileURLWithPath: #filePath)
        .deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()
        .appendingPathComponent("TrueLife/Resources/Content")

    var engine: GameEngine!

    override func setUpWithError() throws {
        engine = GameEngine(catalog: try Catalog.load(folder: Self.contentFolder))
    }

    func testContentLoadsAndIsValid() throws {
        let c = engine.catalog
        XCTAssertGreaterThanOrEqual(c.events.count, 100)
        XCTAssertEqual(Set(c.events.map(\.id)).count, c.events.count, "duplicate event ids")
        let stats = Set(StatKind.allCases.map(\.rawValue))
        let targets: Set<String> = ["mother", "father", "parents", "parent", "sibling", "friend", "partner", "child", "family"]
        let knownTokens: Set<String> = ["name", "city", "stranger", "job", "partner", "parent", "mother", "father", "sibling", "friend", "child"]
        for e in c.events {
            XCTAssertLessThanOrEqual(e.minAge, e.maxAge, e.id)
            var fx: [Effects] = []
            if let f = e.effects { fx.append(f) }
            for ch in e.choices ?? [] {
                if let f = ch.effects { fx.append(f) }
                if let f = ch.failEffects { fx.append(f) }
                if ch.chance != nil && ch.chance! < 1 { XCTAssertNotNil(ch.failResult, "\(e.id) has chance but no failResult") }
            }
            for f in fx {
                for k in f.stats?.keys.map({ $0 }) ?? [] { XCTAssertTrue(stats.contains(k), "\(e.id): bad stat \(k)") }
                for k in f.relationship?.keys.map({ $0 }) ?? [] { XCTAssertTrue(targets.contains(k), "\(e.id): bad target \(k)") }
                if let id = f.addCondition { XCTAssertNotNil(WorldData.conditions[id], "\(e.id): bad condition \(id)") }
            }
            for t in engine.tokens(in: e) { XCTAssertTrue(knownTokens.contains(t), "\(e.id): unknown placeholder {\(t)}") }
        }
        XCTAssertGreaterThan(c.jobs.count, 20)
        for j in c.jobs { XCTAssertFalse(j.titles.isEmpty, j.id) }
    }

    func testNewLifeHasParentsAndBirthLog() {
        let s = engine.newLife(seed: 42)
        XCTAssertEqual(s.character.age, 0)
        XCTAssertEqual(s.character.parents.count, 2)
        XCTAssertEqual(s.log.first?.age, 0)
        XCTAssertFalse(s.log[0].entries.isEmpty)
    }

    func testCustomName() {
        let s = engine.newLife(seed: 1, firstName: "  Robin ", lastName: "Gale", gender: .female)
        XCTAssertEqual(s.character.fullName, "Robin Gale")
        XCTAssertEqual(s.character.gender, .female)
    }

    func testSameSeedSameLife() {
        var a = engine.newLife(seed: 7)
        var b = engine.newLife(seed: 7)
        for _ in 0..<40 {
            engine.ageUp(&a); engine.ageUp(&b)
            if a.pending != nil { engine.choose(&a, option: 0); engine.choose(&b, option: 0) }
        }
        XCTAssertEqual(a.character, b.character)
        XCTAssertEqual(a.log.map { $0.entries.map(\.text) }, b.log.map { $0.entries.map(\.text) })
    }

    func testSchoolProgression() {
        var s = engine.newLife(seed: 99)
        while s.character.age < 18 && s.character.isAlive {
            engine.ageUp(&s)
            s.pending = nil
            if s.character.age == 6 { XCTAssertEqual(s.character.education.stage, .elementary) }
            if s.character.age == 15 { XCTAssertEqual(s.character.education.stage, .high) }
        }
        if s.character.isAlive {
            XCTAssertEqual(s.character.education.stage, .finished)
        }
    }

    func testSaveRoundTrip() throws {
        var s = engine.newLife(seed: 5)
        for _ in 0..<30 { engine.ageUp(&s); if s.pending != nil { engine.choose(&s, option: 0) } }
        let url = FileManager.default.temporaryDirectory.appendingPathComponent("lifesim-test-\(UUID()).json")
        let store = SaveStore(url: url)
        try store.save(s)
        XCTAssertEqual(store.load(), s)
        store.delete()
        XCTAssertNil(store.load())
    }

    func testDeathEndsLife() {
        var s = engine.newLife(seed: 3)
        for _ in 0..<30 { engine.ageUp(&s); s.pending = nil }
        engine.die(&s, cause: "testing")
        XCTAssertFalse(s.character.isAlive)
        XCTAssertEqual(s.character.causeOfDeath, "testing")
        XCTAssertNil(s.pending)
        let before = s
        engine.ageUp(&s)
        XCTAssertEqual(before, s, "dead characters don't age")
        XCTAssertFalse(engine.perform(.gym, &s).ok, "dead characters can't act")
    }

    func testMortalityRisesWithAge() {
        XCTAssertLessThan(engine.mortality(age: 30), engine.mortality(age: 70))
        XCTAssertLessThan(engine.mortality(age: 70), engine.mortality(age: 95))
    }

    func testChoiceEventResolves() throws {
        let event = try XCTUnwrap(engine.catalog.events.first { $0.id == "c_found_wallet" })
        var s = engine.newLife(seed: 8)
        for _ in 0..<8 { engine.ageUp(&s); s.pending = nil }
        let d = Dice(s.rng)
        engine.present(event, &s, d)
        XCTAssertEqual(s.pending?.choices.count, 2)
        let money = s.character.money
        engine.choose(&s, option: 1)
        XCTAssertNil(s.pending)
        XCTAssertEqual(s.character.money, money + 40)
        XCTAssertTrue(s.log.last!.entries.last!.text.contains("kept the $40"))
    }

    func testEnergyLimitsActions() {
        var s = engine.newLife(seed: 11)
        for _ in 0..<20 { engine.ageUp(&s); s.pending = nil }
        var done = 0
        for _ in 0..<20 where engine.perform(.study, &s).ok { done += 1 }
        XCTAssertLessThanOrEqual(done, 100 / Activity.study.energyCost)
        XCTAssertFalse(engine.perform(.study, &s).ok)
    }

    func testJobApplicationRules() {
        var s = engine.newLife(seed: 21)
        for _ in 0..<20 { engine.ageUp(&s); s.pending = nil }
        let dev = engine.catalog.jobs.first { $0.id == "software_dev" }!
        s.character.education.degree = nil
        XCTAssertNotNil(engine.blocker(for: dev, s.character))
        XCTAssertFalse(engine.apply(to: dev, &s).ok)
        let warehouse = engine.catalog.jobs.first { $0.id == "warehouse" }!
        s.character.stats.smarts = 90
        s.character.stats.charm = 90
        s.character.criminalRecord = 0
        _ = engine.apply(to: warehouse, &s)
        XCTAssertFalse(engine.apply(to: warehouse, &s).ok, "only one application per job per year")
    }

    /// Plays many whole lives, choosing random options and doing random
    /// actions, and checks nothing breaks.
    func testFullLivesFuzz() {
        var ages: [Int] = []
        var maxMoney = 0
        var causes: [String: Int] = [:]
        for seed in 1...300 {
            var s = engine.newLife(seed: UInt64(seed))
            var picker = SplitMix64(seed: UInt64(seed) * 31)
            var years = 0
            while s.character.isAlive && years < 130 {
                // A few random actions each year.
                for _ in 0..<Int.random(in: 0...4, using: &picker) {
                    switch Int.random(in: 0...6, using: &picker) {
                    case 0: _ = engine.perform(Activity.allCases.randomElement(using: &picker)!, &s)
                    case 1:
                        if let p = s.character.alivePeople.randomElement(using: &picker),
                           let a = engine.actions(for: p, s.character).randomElement(using: &picker) {
                            _ = engine.interact(a, with: p.id, &s)
                        }
                    case 2:
                        if let j = engine.jobListings(s).randomElement(using: &picker) { _ = engine.apply(to: j, &s) }
                    case 3: _ = engine.findDate(nil, &s)
                    case 4: _ = engine.workHarder(&s)
                    case 5:
                        if engine.canEnrollInCollege(s.character) {
                            _ = engine.enrollInCollege(major: WorldData.majors.randomElement(using: &picker)!, &s)
                        }
                    default: _ = engine.askForPromotion(&s)
                    }
                }
                engine.ageUp(&s)
                years += 1
                if let p = s.pending {
                    let options = p.choices.filter(\.enabled)
                    XCTAssertFalse(options.isEmpty, "\(p.eventID) has no enabled options")
                    engine.choose(&s, option: options.randomElement(using: &picker)?.id ?? 0)
                    XCTAssertNil(s.pending)
                }
                for k in StatKind.allCases { XCTAssertTrue((0...100).contains(s.character.stats[k])) }
                for p in s.character.people { XCTAssertTrue((0...100).contains(p.closeness)) }
                for y in s.log { for e in y.entries { XCTAssertFalse(e.text.contains("{"), "unrendered: \(e.text)") } }
            }
            XCTAssertFalse(s.character.isAlive, "seed \(seed) never died")
            ages.append(s.character.age)
            causes[s.character.causeOfDeath ?? "?", default: 0] += 1
            maxMoney = max(maxMoney, s.peakMoney)
        }
        let avg = Double(ages.reduce(0, +)) / Double(ages.count)
        print("Lifespan avg \(avg), min \(ages.min()!), max \(ages.max()!), peak money \(maxMoney)")
        print("Causes: \(causes.sorted { $0.value > $1.value }.prefix(8))")
        XCTAssertGreaterThan(avg, 55)
        XCTAssertLessThan(avg, 95)
    }
}
