import Foundation

/// All game rules. Stateless apart from the loaded content: every call takes
/// the `GameState` to change. Randomness comes from the RNG saved in the
/// state, so the same seed always plays out the same way.
public struct GameEngine {
    public let catalog: Catalog

    public init(catalog: Catalog) {
        self.catalog = catalog
    }

    /// Runs `body` with a Dice backed by the state's RNG, then stores the RNG back.
    func rolling<T>(_ s: inout GameState, _ body: (inout GameState, Dice) -> T) -> T {
        let dice = Dice(s.rng)
        let result = body(&s, dice)
        s.rng = dice.rng
        return result
    }

    // MARK: - New life

    public func newLife(
        seed: UInt64,
        firstName: String? = nil,
        lastName: String? = nil,
        gender: Gender? = nil
    ) -> GameState {
        let d = Dice(SplitMix64(seed: seed ^ 0xA5A5_5A5A_1234_8765))
        let g = gender ?? (d.chance(0.5) ? .male : .female)
        let last = clean(lastName) ?? d.pick(WorldData.lastNames)!
        let first = clean(firstName) ?? WorldData.firstName(g, dice: d)
        let city = d.pick(WorldData.cities)!
        let stats = Stats(
            health: d.int(72...100),
            mood: d.int(60...90),
            smarts: d.int(15...95),
            charm: d.int(15...95),
            energy: 100
        )
        var c = Character(firstName: first, lastName: last, gender: g, birthplace: city, age: 0, stats: stats, money: 0)

        let momAge = d.int(19...40)
        let mom = makePerson(.mother, gender: .female, age: momAge, lastName: last, closeness: d.int(65...95), d: d)
        let dad = makePerson(.father, gender: .male, age: max(19, momAge + d.int(-3...7)), lastName: last, closeness: d.int(55...92), d: d)
        c.people = [mom, dad]
        let olderSiblings = momAge < 22 ? 0 : (d.weightedPick([0, 1, 2]) { [45.0, 40.0, 15.0][$0] } ?? 0)
        for _ in 0..<olderSiblings {
            let age = d.int(1...min(12, momAge - 19))
            c.people.append(makePerson(.sibling, gender: nil, age: age, lastName: last, closeness: d.int(45...85), d: d))
        }

        var s = GameState(character: c, seed: seed)
        s.log.append(LogYear(age: 0))
        s.write("You were born a \(g.childWord) in \(city).")
        s.write("Your mother is \(mom.firstName) (\(mom.age)) and your father is \(dad.firstName) (\(dad.age)).")
        let sibs = c.people(.sibling).map { "\($0.relationLabel.lowercased()) \($0.firstName) (\($0.age))" }
        if !sibs.isEmpty {
            s.write("You have an older \(Fmt.list(sibs)).")
        }
        return s
    }

    private func clean(_ name: String?) -> String? {
        guard let n = name?.trimmingCharacters(in: .whitespacesAndNewlines), !n.isEmpty else { return nil }
        return String(n.prefix(20))
    }

    func makePerson(_ relation: Relation, gender: Gender?, age: Int, lastName: String?, closeness: Int, d: Dice) -> Person {
        let g = gender ?? (d.chance(0.5) ? .male : .female)
        return Person(
            id: UUID(uuid: uuidBytes(d)),
            firstName: WorldData.firstName(g, dice: d),
            lastName: lastName ?? d.pick(WorldData.lastNames)!,
            gender: g,
            relation: relation,
            age: max(0, age),
            closeness: closeness
        )
    }

    /// Deterministic UUIDs so seeded lives are fully reproducible.
    private func uuidBytes(_ d: Dice) -> uuid_t {
        var a = d.int(0...Int(UInt32.max))
        var b = d.int(0...Int(UInt32.max))
        var c = d.int(0...Int(UInt32.max))
        var e = d.int(0...Int(UInt32.max))
        func byte(_ v: inout Int) -> UInt8 { let x = UInt8(v & 0xFF); v >>= 8; return x }
        return (byte(&a), byte(&a), byte(&a), byte(&a), byte(&b), byte(&b), (byte(&b) & 0x0F) | 0x40, byte(&b),
                (byte(&c) & 0x3F) | 0x80, byte(&c), byte(&c), byte(&c), byte(&e), byte(&e), byte(&e), byte(&e))
    }

    // MARK: - Age up

    /// Adds a year: passive drift, school/work/money/people updates,
    /// 1–4 random events, then a death check. Choice events are left in
    /// `state.pending` for the UI to show.
    public func ageUp(_ s: inout GameState) {
        guard s.character.isAlive, s.pending == nil else { return }
        rolling(&s) { s, d in
            s.character.age += 1
            s.character.thisYear = YearFlags()
            s.log.append(LogYear(age: s.character.age))

            yearlyBody(&s, d)
            yearlySchool(&s, d)
            yearlyWork(&s, d)
            yearlyMoney(&s, d)
            yearlyPeople(&s, d)
            rollEvents(&s, d)
            checkDeath(&s, d)
            s.peakMoney = max(s.peakMoney, s.character.money)
        }
    }

    func yearlyBody(_ s: inout GameState, _ d: Dice) {
        let age = s.character.age
        var st = s.character.stats

        // Health drifts toward what's typical for your age; conditions,
        // events and choices push it around from there.
        let target = healthTarget(age: age)
        st[.health] += (target - st.health) / 5 + d.int(-2...2)

        // Ongoing conditions.
        var moodDrain = 0, energyDrain = 0
        var cleared: [String] = []
        s.character.conditions = s.character.conditions.filter { c in
            st[.health] -= c.healthDrain
            moodDrain += c.moodDrain
            energyDrain += c.energyDrain
            if d.chance(c.naturalCure) {
                cleared.append(c.name.lowercased())
                return false
            }
            return true
        }

        // Mood drifts back toward a comfortable middle.
        var mood = st.mood + (60 - st.mood) / 5 + d.int(-4...4) - moodDrain
        if age >= 18 && s.character.money < 0 { mood -= 3 }
        st[.mood] = mood

        // Smarts: toddlers soak things up; school helps; old age slowly takes.
        if age <= 4 {
            st[.smarts] += d.int(0...2)
        } else if s.character.education.inSchool || s.character.education.stage == .college {
            st[.smarts] += d.int(0...max(0, s.character.education.grades / 30))
        } else if age >= 72 {
            st[.smarts] -= d.int(0...2)
        }

        if (12...19).contains(age) {
            st[.charm] += d.int(-2...3)
        } else if age >= 75 {
            st[.charm] -= d.int(0...1)
        }

        // Energy is your action budget for the year.
        let baseline = age < 40 ? 100 : max(45, 100 - (age - 40))
        st[.energy] = min(baseline - energyDrain, st.health + 40)

        s.character.stats = st
        for name in cleared {
            s.write("Your \(name) cleared up.")
        }

        // The occasional seasonal bug.
        if age >= 2 && d.chance(0.07) {
            let id = d.chance(0.6) ? "cold" : "flu"
            if !s.character.has(condition: id), let c = WorldData.conditions[id] {
                s.character.conditions.append(c)
                s.write(id == "cold" ? "You caught a nasty cold." : "You came down with the flu.", "Got \(c.name.lowercased())")
            }
        }
    }

    func yearlySchool(_ s: inout GameState, _ d: Dice) {
        let age = s.character.age
        var ed = s.character.education
        defer { s.character.education = ed }

        switch (age, ed.stage) {
        case (5, .none):
            ed.stage = .elementary
            ed.grades = min(95, max(35, s.character.stats.smarts + d.int(-10...15)))
            s.write("You started elementary school.")
            return
        case (11, .elementary):
            ed.stage = .middle
            s.write("You moved up to middle school.")
        case (14, .middle):
            ed.stage = .high
            s.write("You started high school.")
        case (18, .high):
            ed.stage = .finished
            if ed.grades >= 22 {
                ed.hasDiploma = true
                s.character.stats[.mood] += 8
                s.write(ed.grades >= 85 ? "You graduated from high school with honors!" : "You graduated from high school!", "+8 Mood")
                s.write("You can enroll in college from the Work tab.")
            } else {
                s.write("Your grades weren't good enough to graduate high school.")
            }
            return
        default:
            break
        }

        if ed.inSchool || ed.stage == .college {
            // Grades drift toward what your smarts can support, with some luck.
            let target = min(95, s.character.stats.smarts + 6)
            ed.grades = min(100, max(0, ed.grades + (target - ed.grades) / 4 + d.int(-5...5)))
            if ed.grades < 25 && d.chance(0.4) {
                s.write("Your report card was rough this year.")
            }
        }

        if ed.stage == .college {
            ed.collegeYear += 1
            if ed.grades < 12 && d.chance(0.5) {
                ed.stage = .finished
                s.write("You were kicked out of college for failing grades.")
            } else if ed.collegeYear >= 4 {
                ed.stage = .finished
                ed.degree = ed.major ?? "General Studies"
                s.character.stats[.smarts] += 5
                s.character.stats[.mood] += 10
                s.write("You graduated from college with a degree in \(ed.degree!)!", "+5 Smarts · +10 Mood")
            }
        }
    }

    func yearlyWork(_ s: inout GameState, _ d: Dice) {
        guard var e = s.character.employment else { return }
        e.years += 1
        e.yearsAtLevel += 1
        e.askedForPromotionThisYear = false
        var drift = d.int(-8...5) + (s.character.stats.smarts - 50) / 15
        if s.character.stats.mood < 30 { drift -= 4 }
        e.performance = min(100, max(0, e.performance + drift))
        e.salary = e.salary * 102 / 100

        if e.performance < 20 && d.chance(0.45) {
            s.character.employment = nil
            s.character.stats[.mood] -= 12
            s.write("You were fired from your job as \(e.title.lowercased()).", "\(Fmt.minus)12 Mood")
            return
        }
        if e.performance >= 75 && e.yearsAtLevel >= 2 && e.canPromote && d.chance(0.35) {
            e.level += 1
            e.yearsAtLevel = 0
            e.salary = e.salary * 130 / 100
            s.character.stats[.mood] += 8
            s.character.employment = e
            s.write("You were promoted to \(e.title)!", "Salary \(Fmt.money(e.salary)) · +8 Mood")
            return
        }
        s.character.employment = e
    }

    func yearlyMoney(_ s: inout GameState, _ d: Dice) {
        let c = s.character
        let income = (c.employment?.salary ?? 0) + (c.retired ? c.pension : 0)
        guard c.age >= 18 || income > 0 else { return }

        var spent = 0
        if c.age >= 18 {
            spent = 5_000 + income * 30 / 100
            if c.education.stage == .college { spent += 9_000 }
        }
        s.character.money += income - spent
        if income > 0 {
            s.write("You earned \(Fmt.money(income)) and spent \(Fmt.money(spent)).", "Net \(Fmt.signedMoney(income - spent))")
        } else if c.education.stage == .college {
            s.write("Tuition and rent cost you \(Fmt.money(spent)) this year.", "\(Fmt.signedMoney(-spent))")
        }
    }

    func yearlyPeople(_ s: inout GameState, _ d: Dice) {
        var notes: [(String, String?)] = []
        var moodHit = 0
        for i in s.character.people.indices where s.character.people[i].isAlive {
            var p = s.character.people[i]
            p.age += 1

            if d.chance(mortality(age: p.age)) {
                p.isAlive = false
                let hit = p.relation == .friend ? 5 : 12
                moodHit += hit
                notes.append(("Your \(p.relationLabel.lowercased()) \(p.firstName) passed away at \(p.age).", nil))
                s.character.people[i] = p
                continue
            }

            switch p.relation {
            case .mother, .father, .sibling: p.closeness -= d.int(0...3)
            case .friend: p.closeness -= d.int(1...5)
            case .partner, .spouse: p.closeness -= d.int(0...4)
            case .child: p.closeness -= d.int(0...2)
            }
            p.closeness = min(100, max(0, p.closeness))

            if p.relation == .child && p.age == 18 {
                notes.append(("Your \(p.relationLabel.lowercased()) \(p.firstName) turned 18 and moved out.", nil))
            }
            s.character.people[i] = p
        }

        // Friends who fade away, partners who leave.
        var leaving: Set<UUID> = []
        for p in s.character.alivePeople {
            if p.relation == .friend && p.closeness <= 5 {
                leaving.insert(p.id)
                notes.append(("You and \(p.firstName) drifted apart.", nil))
            } else if p.relation.isRomantic && p.closeness <= 12 && d.chance(0.5) {
                leaving.insert(p.id)
                moodHit += 10
                notes.append((p.relation == .spouse
                    ? "\(p.firstName) filed for divorce."
                    : "\(p.firstName) broke up with you.", nil))
            }
        }
        s.character.people.removeAll { leaving.contains($0.id) }
        s.character.stats[.mood] -= moodHit
        for (text, detail) in notes { s.write(text, detail) }
    }

    /// Typical health for an age: high and flat when young, sloping down after 50.
    public func healthTarget(age: Int) -> Int {
        switch age {
        case ..<40: return 92
        case 40..<60: return 92 - (age - 40) / 2
        case 60..<80: return 82 - (age - 60)
        default: return max(20, 62 - (age - 80) * 2)
        }
    }

    /// Yearly chance of dying of natural causes at a given age.
    public func mortality(age: Int) -> Double {
        if age < 1 { return 0.002 }
        if age < 50 { return 0.0006 }
        return 0.0012 * exp(Double(age - 50) / 9.5)
    }

    func checkDeath(_ s: inout GameState, _ d: Dice) {
        guard s.character.isAlive else { return }
        let c = s.character
        let worst = c.conditions.max { $0.healthDrain < $1.healthDrain }
        if c.stats.health <= 0 {
            die(&s, cause: worst.map { "complications from \($0.name.lowercased())" } ?? "failing health")
            return
        }
        var p = mortality(age: c.age)
        if c.stats.health < 25 { p += Double(25 - c.stats.health) * 0.012 }
        guard d.chance(p) else { return }

        let cause: String
        if let w = worst, w.healthDrain >= 4, c.stats.health < 45, d.chance(0.8) {
            cause = "complications from \(w.name.lowercased())"
        } else if c.age >= 70 {
            cause = d.pick(["natural causes", "old age, peacefully in your sleep", "heart failure"])!
        } else {
            cause = d.pick(["a sudden heart attack", "a car accident", "a stroke", "an aneurysm"])!
        }
        die(&s, cause: cause)
    }

    func die(_ s: inout GameState, cause: String) {
        guard s.character.isAlive else { return }
        s.character.isAlive = false
        s.character.causeOfDeath = cause
        s.character.stats[.health] = 0
        s.pending = nil
        s.write("You died of \(cause) at age \(s.character.age).")
    }

    // MARK: - Random events

    /// Weight of "nothing happens" in each event slot.
    static let quietWeight = 3.0

    func rollEvents(_ s: inout GameState, _ d: Dice) {
        let count = d.weightedPick([1, 2, 3, 4]) { [30.0, 40.0, 20.0, 10.0][$0 - 1] } ?? 2
        var pool = catalog.events.filter { eligible($0, s) }
        for _ in 0..<count {
            // A "quiet" slot keeps rare events rare even when few events are eligible.
            let options: [LifeEvent?] = pool + [nil]
            guard s.character.isAlive,
                  let pick = d.weightedPick(options, weight: { $0?.resolvedWeight ?? Self.quietWeight }) else { return }
            guard let e = pick else { continue }
            pool.removeAll { $0.id == e.id }
            if e.isChoice {
                if s.pending != nil { continue }
                present(e, &s, d)
            } else {
                happen(e, &s, d)
            }
        }
    }

    public func eligible(_ e: LifeEvent, _ s: GameState) -> Bool {
        let c = s.character
        guard (e.minAge...e.maxAge).contains(c.age) else { return false }
        if e.once == true && s.seenEvents.contains(e.id) { return false }
        if let last = s.lastSeenAge[e.id], c.age - last < e.resolvedCooldown { return false }
        guard meets(e.requires, c) else { return false }
        for token in tokens(in: e) where !canBind(token, c) { return false }
        if let id = e.effects?.addCondition, c.has(condition: id) { return false }
        if e.effects?.addSibling == true {
            guard let mom = c.people(.mother).first, mom.age <= 44, !c.people(.father).isEmpty else { return false }
        }
        if e.effects?.addFriend == true && c.people(.friend).count >= 8 { return false }
        return true
    }

    public func meets(_ r: Requirements?, _ c: Character) -> Bool {
        guard let r else { return true }
        for (k, v) in r.minStats ?? [:] {
            if let kind = StatKind(rawValue: k), c.stats[kind] < v { return false }
        }
        for (k, v) in r.maxStats ?? [:] {
            if let kind = StatKind(rawValue: k), c.stats[kind] > v { return false }
        }
        if let g = r.gender, g != c.gender { return false }
        if let v = r.hasJob, v != (c.employment != nil) { return false }
        if let v = r.inSchool, v != c.education.inSchool { return false }
        if let v = r.inCollege, v != (c.education.stage == .college) { return false }
        if let v = r.hasPartner, v != (c.partner != nil) { return false }
        if let v = r.married, v != (c.partner?.relation == .spouse) { return false }
        if let v = r.hasDegree, v != (c.education.degree != nil) { return false }
        if let v = r.retired, v != c.retired { return false }
        if let v = r.minMoney, c.money < v { return false }
        if let v = r.maxMoney, c.money > v { return false }
        if let id = r.hasCondition, !c.has(condition: id) { return false }
        if let id = r.lacksCondition, c.has(condition: id) { return false }
        if let v = r.hasRecord, v != (c.criminalRecord > 0) { return false }
        return true
    }

    // MARK: Placeholders

    static let personTokens: [String: Relation?] = [
        "mother": .mother, "father": .father, "sibling": .sibling, "friend": .friend,
        "child": .child, "partner": nil, "parent": nil,
    ]

    func tokens(in e: LifeEvent) -> Set<String> {
        var texts = [e.text]
        for ch in e.choices ?? [] {
            texts += [ch.text, ch.result, ch.failResult ?? ""]
        }
        var out: Set<String> = []
        for t in texts { out.formUnion(Self.tokens(in: t)) }
        return out
    }

    static func tokens(in text: String) -> Set<String> {
        var out: Set<String> = []
        var rest = Substring(text)
        while let open = rest.firstIndex(of: "{") {
            let after = rest[rest.index(after: open)...]
            guard let close = after.firstIndex(of: "}") else { break }
            out.insert(String(after[..<close]))
            rest = after[after.index(after: close)...]
        }
        return out
    }

    func canBind(_ token: String, _ c: Character) -> Bool {
        switch token {
        case "name", "city", "stranger": return true
        case "job": return c.employment != nil
        case "partner": return c.partner != nil
        case "parent": return !c.parents.isEmpty
        default:
            if let rel = Self.personTokens[token], let rel { return !c.people(rel).isEmpty }
            return false
        }
    }

    /// Picks who each placeholder refers to for this telling of the event.
    func bind(_ tokens: Set<String>, _ c: Character, _ d: Dice) -> (ids: [String: UUID], words: [String: String]) {
        var ids: [String: UUID] = [:]
        var words: [String: String] = [:]
        for t in tokens.sorted() {
            switch t {
            case "name": words[t] = c.firstName
            case "city": words[t] = c.birthplace
            case "job": words[t] = c.employment?.title.lowercased() ?? "job"
            case "stranger": words[t] = WorldData.firstName(d.chance(0.5) ? .male : .female, dice: d)
            default:
                let candidates: [Person]
                switch t {
                case "partner": candidates = c.partner.map { [$0] } ?? []
                case "parent": candidates = c.parents
                default:
                    if let rel = Self.personTokens[t], let rel { candidates = c.people(rel) } else { candidates = [] }
                }
                if let p = d.pick(candidates) {
                    ids[t] = p.id
                    words[t] = p.firstName
                }
            }
        }
        return (ids, words)
    }

    static func render(_ text: String, _ words: [String: String]) -> String {
        var out = text
        for (k, v) in words { out = out.replacingOccurrences(of: "{\(k)}", with: v) }
        return out
    }

    // MARK: Event outcomes

    func happen(_ e: LifeEvent, _ s: inout GameState, _ d: Dice) {
        s.seenEvents.insert(e.id)
        s.lastSeenAge[e.id] = s.character.age
        let (ids, words) = bind(tokens(in: e), s.character, d)
        let before = s.character
        if let fx = e.effects { apply(fx, &s, ids, d) }
        s.write(Self.render(e.text, words), ChangeSummary.between(before, s.character), at: before.age)
        if let cause = e.effects?.death { die(&s, cause: cause) }
    }

    func present(_ e: LifeEvent, _ s: inout GameState, _ d: Dice) {
        s.seenEvents.insert(e.id)
        s.lastSeenAge[e.id] = s.character.age
        let (ids, words) = bind(tokens(in: e), s.character, d)
        let choices = (e.choices ?? []).enumerated().map { i, ch in
            RenderedChoice(id: i, text: Self.render(ch.text, words), enabled: meets(ch.requires, s.character))
        }
        s.pending = PendingChoice(eventID: e.id, text: Self.render(e.text, words), choices: choices, bindings: ids, words: words)
    }

    /// Resolves the pending choice event with the picked option.
    public func choose(_ s: inout GameState, option: Int) {
        guard let p = s.pending,
              let e = catalog.event(id: p.eventID),
              let choices = e.choices, choices.indices.contains(option),
              p.choices.first(where: { $0.id == option })?.enabled ?? false
        else {
            s.pending = nil
            return
        }
        rolling(&s) { s, d in
            s.pending = nil
            let ch = choices[option]
            let worked = d.chance(ch.chance ?? 1)
            let fx = worked ? ch.effects : (ch.failEffects ?? nil)
            let text = worked ? ch.result : (ch.failResult ?? ch.result)
            let before = s.character
            if let fx { apply(fx, &s, p.bindings, d) }
            s.write(Self.render(text, p.words), ChangeSummary.between(before, s.character))
            if let cause = fx?.death { die(&s, cause: cause) }
        }
    }

    func apply(_ fx: Effects, _ s: inout GameState, _ ids: [String: UUID], _ d: Dice) {
        for (k, v) in fx.stats ?? [:] {
            if let kind = StatKind(rawValue: k) { s.character.stats[kind] += v }
        }
        if let m = fx.money { s.character.money += m }
        for (target, delta) in fx.relationship ?? [:] {
            for id in targets(target, s.character, ids, d) {
                s.character.adjustCloseness(id, by: delta)
            }
        }
        if let id = fx.addCondition, !s.character.has(condition: id), let c = WorldData.conditions[id] {
            s.character.conditions.append(c)
        }
        if let id = fx.cureCondition {
            s.character.conditions.removeAll { $0.id == id }
        }
        if fx.addFriend == true { addFriend(&s, d) }
        if fx.addSibling == true {
            let sib = makePerson(.sibling, gender: nil, age: 0, lastName: s.character.lastName, closeness: d.int(55...80), d: d)
            s.character.people.append(sib)
        }
        if let g = fx.grades {
            s.character.education.grades = min(100, max(0, s.character.education.grades + g))
        }
        if let p = fx.performance, var e = s.character.employment {
            e.performance = min(100, max(0, e.performance + p))
            s.character.employment = e
        }
        if fx.fired == true { s.character.employment = nil }
        if fx.breakUp == true, let p = s.character.partner {
            s.character.people.removeAll { $0.id == p.id }
        }
        if fx.criminalRecord == true { s.character.criminalRecord += 1 }
    }

    func targets(_ target: String, _ c: Character, _ ids: [String: UUID], _ d: Dice) -> [UUID] {
        if let id = ids[target] { return [id] }
        switch target {
        case "parents": return c.parents.map(\.id)
        case "family": return c.alivePeople.filter { $0.relation.isFamily || $0.relation == .spouse }.map(\.id)
        case "partner": return c.partner.map { [$0.id] } ?? []
        case "parent": return d.pick(c.parents).map { [$0.id] } ?? []
        default:
            if let rel = Relation(rawValue: target), let p = d.pick(c.people(rel)) { return [p.id] }
            return []
        }
    }

    @discardableResult
    func addFriend(_ s: inout GameState, _ d: Dice) -> Person? {
        guard s.character.people(.friend).count < 8 else { return nil }
        let age = max(1, s.character.age + d.int(-2...2))
        let f = makePerson(.friend, gender: nil, age: age, lastName: nil, closeness: d.int(40...65), d: d)
        s.character.people.append(f)
        s.friendsMade += 1
        return f
    }
}

// MARK: - Helpers on state

extension GameState {
    /// Appends a line to the log for the current age (or `age`).
    public mutating func write(_ text: String, _ detail: String? = nil, at age: Int? = nil) {
        let a = age ?? character.age
        if log.last?.age != a { log.append(LogYear(age: a)) }
        log[log.count - 1].entries.append(LogEntry(text: text, detail: detail))
    }
}

extension Character {
    public mutating func adjustCloseness(_ id: UUID, by delta: Int) {
        guard let i = people.firstIndex(where: { $0.id == id }) else { return }
        people[i].closeness = min(100, max(0, people[i].closeness + delta))
    }

    public func person(_ id: UUID) -> Person? {
        people.first { $0.id == id }
    }
}
