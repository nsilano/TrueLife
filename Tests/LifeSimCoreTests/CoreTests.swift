import XCTest
@testable import LifeSimCore

final class CoreTests: XCTestCase {
    func contentFolder() -> URL {
        URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()
            .appendingPathComponent("TrueLife/Resources/Content")
    }
    func makeGame() throws -> Game { Game(catalog: try Catalog.load(folder: contentFolder())) }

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

    func testSaveRoundTrip() throws {
        let g = try makeGame()
        for _ in 0..<20 { g.s.pending = nil; g.ageUp() }
        let data = try JSONEncoder().encode(g.s)
        let back = try JSONDecoder().decode(State.self, from: data)
        XCTAssertEqual(back, g.s)
    }

    func testToddlersMakeNoMoneyAndKidsOnlyGetAllowance() throws {
        let g = try makeGame()
        for seed in 1...40 {
            g.newLife(nil, nil, nil)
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
        g.newLife(nil, nil, nil)
        for _ in 0..<20 { g.s.pending = nil; g.ageUp() }
        g.s.pending = nil; g.c.alive = true
        let r = g.applyJob("surgeon")
        XCTAssertTrue(r.ok)
        XCTAssertEqual(r.modal?.title, "Rejected")
        XCTAssertNil(g.c.job)
    }

    /// Plays many lives with random actions and checks invariants hold.
    func testFuzzLives() throws {
        let g = try makeGame()
        var total = 0
        for life in 0..<150 {
            g.newLife(nil, nil, nil)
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
}
