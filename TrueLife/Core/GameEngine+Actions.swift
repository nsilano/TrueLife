import Foundation

/// Result of a player action, shown in the tab sheet and written to the log.
public struct ActionOutcome: Equatable {
    public var message: String
    public var ok: Bool

    static func no(_ m: String) -> ActionOutcome { ActionOutcome(message: m, ok: false) }
}

// MARK: - Do tab

public enum Activity: String, CaseIterable, Identifiable {
    case gym, goOut, study, doctor, crime

    public var id: String { rawValue }

    public func title(age: Int) -> String {
        switch self {
        case .gym: return age < 13 ? "Play Outside" : "Gym"
        case .goOut: return age < 13 ? "Play with Friends" : "Go Out"
        case .study: return age < 13 ? "Read Books" : "Study"
        case .doctor: return "Doctor"
        case .crime: return "Petty Crime"
        }
    }

    public func subtitle(age: Int) -> String {
        switch self {
        case .gym: return "+Health"
        case .goOut: return age >= 18 ? "+Mood · costs money" : "+Mood · maybe make a friend"
        case .study: return "+Smarts"
        case .doctor: return age >= 18 ? "Heal up · $150–$300" : "Heal up"
        case .crime: return "Risky. You might get caught."
        }
    }

    public var symbol: String {
        switch self {
        case .gym: return "figure.run"
        case .goOut: return "party.popper"
        case .study: return "book"
        case .doctor: return "cross.case"
        case .crime: return "theatermask.and.paintbrush"
        }
    }

    public var energyCost: Int {
        switch self {
        case .gym: return 20
        case .goOut: return 15
        case .study: return 15
        case .doctor: return 5
        case .crime: return 10
        }
    }

    public var minAge: Int {
        switch self {
        case .gym: return 3
        case .goOut: return 4
        case .study: return 4
        case .doctor: return 0
        case .crime: return 10
        }
    }
}

// MARK: - People tab

public enum PersonAction: String, CaseIterable, Identifiable {
    case spendTime, gift, argue, askMoney, propose, haveChild, breakUp

    public var id: String { rawValue }

    public func title(for p: Person, playerAge: Int) -> String {
        switch self {
        case .spendTime: return "Spend Time"
        case .gift: return playerAge < 13 ? "Make a Card" : "Give a Gift ($100)"
        case .argue: return "Argue"
        case .askMoney: return "Ask for Money"
        case .propose: return "Propose"
        case .haveChild: return "Have a Baby"
        case .breakUp: return p.relation == .spouse ? "Divorce" : "Break Up"
        }
    }

    public var isDestructive: Bool { self == .argue || self == .breakUp }
}

public enum Workplace {
    /// Wage you'd be offered for a job (before promotions).
    static func startingSalary(_ job: Job, _ d: Dice) -> Int {
        job.salary * d.int(92...108) / 100
    }
}

extension GameEngine {
    func canAct(_ s: GameState) -> ActionOutcome? {
        if !s.character.isAlive { return .no("You're no longer with us.") }
        if s.pending != nil { return .no("Decide on the event first.") }
        return nil
    }

    func spendEnergy(_ cost: Int, _ s: inout GameState) -> ActionOutcome? {
        if s.character.stats.energy < cost {
            return .no("You're too tired. Age up to recharge your energy.")
        }
        s.character.stats[.energy] -= cost
        return nil
    }

    /// Wraps an action: checks it's allowed, rolls dice, logs the result with
    /// a "what changed" detail line.
    func act(_ s: inout GameState, energy: Int = 0, _ body: (inout GameState, Dice) -> ActionOutcome) -> ActionOutcome {
        if let blocked = canAct(s) { return blocked }
        if energy > 0 && s.character.stats.energy < energy {
            return .no("You're too tired. Age up to recharge your energy.")
        }
        let before = s.character
        let out: ActionOutcome = rolling(&s) { s, d in
            let result = body(&s, d)
            if result.ok, energy > 0 { s.character.stats[.energy] -= energy }
            return result
        }
        if out.ok {
            s.write(out.message, ChangeSummary.between(before, s.character))
            s.peakMoney = max(s.peakMoney, s.character.money)
        }
        return out
    }

    // MARK: Activities

    public func perform(_ a: Activity, _ s: inout GameState) -> ActionOutcome {
        let age = s.character.age
        guard age >= a.minAge else { return .no("You're too young for that.") }
        return act(&s, energy: a.energyCost) { s, d in
            switch a {
            case .gym: return gym(&s, d)
            case .goOut: return goOut(&s, d)
            case .study: return study(&s, d)
            case .doctor: return doctor(&s, d)
            case .crime: return crime(&s, d)
            }
        }
    }

    func gym(_ s: inout GameState, _ d: Dice) -> ActionOutcome {
        let age = s.character.age
        if d.chance(0.04) {
            let id = age < 40 ? "broken_arm" : "back_pain"
            if !s.character.has(condition: id), let c = WorldData.conditions[id] {
                s.character.conditions.append(c)
                s.character.stats[.health] -= 4
                return ActionOutcome(message: age < 13 ? "You fell off the monkey bars and got hurt." : "You pushed too hard at the gym and hurt yourself.", ok: true)
            }
        }
        s.character.stats[.health] += d.int(2...5)
        s.character.stats[.mood] += d.int(1...3)
        if d.chance(0.25) { s.character.stats[.charm] += 1 }
        let lines = age < 13
            ? ["You ran around outside until the streetlights came on.", "You climbed every tree in the park.", "You raced the neighborhood kids on your bike."]
            : age < 60
            ? ["You crushed a workout at the gym.", "You went for a long run.", "You tried a spin class and survived.", "You lifted weights and felt strong."]
            : ["You took a brisk walk around the block.", "You went to a gentle yoga class.", "You swam a few slow laps at the pool."]
        return ActionOutcome(message: d.pick(lines)!, ok: true)
    }

    func goOut(_ s: inout GameState, _ d: Dice) -> ActionOutcome {
        let age = s.character.age
        if age >= 18 {
            let cost = d.int(40...120)
            guard s.character.money >= cost else { return .no("You can't afford a night out right now.") }
            s.character.money -= cost
        }
        s.character.stats[.mood] += d.int(4...9)
        if d.chance(0.25), let f = addFriend(&s, d) {
            let msg = age < 13
                ? "You played tag at the park and made a new friend, \(f.firstName)."
                : "You went out and hit it off with \(f.firstName). New friend!"
            return ActionOutcome(message: msg, ok: true)
        }
        let lines = age < 13
            ? ["You built a pillow fort with the kids next door.", "You played board games at a friend's house.", "You had a water balloon fight."]
            : age < 18
            ? ["You hung out at the mall with friends.", "You went to a movie with friends.", "You stayed up late at a sleepover."]
            : ["You went out dancing.", "You tried a new restaurant downtown.", "You caught a live show.", "You went to a trivia night and lost spectacularly."]
        return ActionOutcome(message: d.pick(lines)!, ok: true)
    }

    func study(_ s: inout GameState, _ d: Dice) -> ActionOutcome {
        s.character.stats[.smarts] += d.int(1...4)
        s.character.stats[.mood] -= d.int(0...2)
        let ed = s.character.education
        if ed.inSchool || ed.stage == .college {
            s.character.education.grades = min(100, ed.grades + d.int(2...6))
        }
        let age = s.character.age
        let lines = age < 13
            ? ["You read a whole chapter book by yourself.", "You practiced your times tables.", "You read about dinosaurs for hours."]
            : ed.inSchool || ed.stage == .college
            ? ["You hit the books hard.", "You studied at the library until closing.", "You made flashcards for everything."]
            : ["You took an online course.", "You read a thick book on history.", "You learned some basics of a new language."]
        return ActionOutcome(message: d.pick(lines)!, ok: true)
    }

    func doctor(_ s: inout GameState, _ d: Dice) -> ActionOutcome {
        if s.character.age >= 18 {
            let cost = d.int(150...300)
            guard s.character.money >= cost else { return .no("You can't afford a doctor visit (about $300).") }
            s.character.money -= cost
        }
        s.character.stats[.health] += d.int(3...8)
        var cured: [String] = []
        var still: [String] = []
        s.character.conditions = s.character.conditions.filter { c in
            if d.chance(c.doctorCure) { cured.append(c.name.lowercased()); return false }
            still.append(c.name.lowercased())
            return true
        }
        var msg = s.character.age < 18 ? "You went to the doctor." : "You saw a doctor."
        if !cured.isEmpty { msg += " They treated your \(Fmt.list(cured))." }
        if !still.isEmpty { msg += " Your \(Fmt.list(still)) didn't respond to treatment." }
        if cured.isEmpty && still.isEmpty { msg += " Clean bill of health!" }
        return ActionOutcome(message: msg, ok: true)
    }

    func crime(_ s: inout GameState, _ d: Dice) -> ActionOutcome {
        let c = s.character
        let age = c.age
        var catchChance = 0.35 - Double(c.stats.smarts - 50) / 400 + 0.05 * Double(c.criminalRecord)
        catchChance = min(0.6, max(0.15, catchChance))

        let (verb, range): (String, ClosedRange<Int>)
        switch age {
        case ..<13: (verb, range) = (d.pick(["swipe candy from the corner store", "sneak coins from a fountain"])!, 2...25)
        case ..<18: (verb, range) = (d.pick(["shoplift headphones", "sell fake concert tickets", "lift cash from a locker"])!, 20...300)
        default: (verb, range) = (d.pick(["pickpocket a tourist", "steal a bike", "run a sidewalk card scam", "shoplift designer sunglasses"])!, 60...1_500)
        }

        if d.chance(catchChance) {
            s.character.timesCaught += 1
            s.character.stats[.mood] -= d.int(6...12)
            if age < 18 {
                for p in s.character.parents { s.character.adjustCloseness(p.id, by: -12) }
                if age >= 13 { s.character.criminalRecord += 1 }
                return ActionOutcome(message: "You tried to \(verb) and got caught. Your parents had to come get you.", ok: true)
            }
            s.character.criminalRecord += 1
            let fine = d.int(200...1_500)
            s.character.money -= fine
            if s.character.criminalRecord >= 3 {
                var msg = "You tried to \(verb) and got caught. With your record, you spent a month in jail."
                if let e = s.character.employment, d.chance(0.5) {
                    s.character.employment = nil
                    msg += " You lost your job as \(e.title.lowercased())."
                }
                return ActionOutcome(message: msg, ok: true)
            }
            return ActionOutcome(message: "You tried to \(verb) and got caught. You were fined \(Fmt.money(fine)).", ok: true)
        }
        let take = d.int(range)
        s.character.money += take
        s.character.stats[.mood] += d.int(0...3)
        return ActionOutcome(message: "You managed to \(verb) and got away with \(Fmt.money(take)).", ok: true)
    }

    // MARK: - Work tab: school

    public func studyHard(_ s: inout GameState) -> ActionOutcome {
        guard s.character.education.inSchool || s.character.education.stage == .college else { return .no("You're not in school.") }
        return act(&s, energy: 15) { s, d in
            s.character.education.grades = min(100, s.character.education.grades + d.int(6...12))
            s.character.stats[.smarts] += d.int(0...2)
            s.character.stats[.mood] -= d.int(0...2)
            return ActionOutcome(message: d.pick(["You studied hard and aced a test.", "You turned in every assignment on time.", "You stayed after class for extra help."])!, ok: true)
        }
    }

    public func skipClass(_ s: inout GameState) -> ActionOutcome {
        guard s.character.education.inSchool || s.character.education.stage == .college else { return .no("You're not in school.") }
        return act(&s) { s, d in
            s.character.education.grades = max(0, s.character.education.grades - d.int(4...8))
            s.character.stats[.mood] += d.int(3...6)
            if s.character.education.inSchool && d.chance(0.3) {
                for p in s.character.parents { s.character.adjustCloseness(p.id, by: -8) }
                return ActionOutcome(message: "You skipped class and the school called your parents.", ok: true)
            }
            return ActionOutcome(message: "You skipped class and spent the day goofing off.", ok: true)
        }
    }

    public func dropOut(_ s: inout GameState) -> ActionOutcome {
        let ed = s.character.education
        if ed.stage == .high && s.character.age < 16 { return .no("You have to be 16 to drop out.") }
        guard ed.stage == .high || ed.stage == .college else { return .no("There's nothing to drop out of.") }
        return act(&s) { s, _ in
            let wasCollege = s.character.education.stage == .college
            s.character.education.stage = .finished
            s.character.education.droppedOut = true
            return ActionOutcome(message: wasCollege ? "You dropped out of college." : "You dropped out of high school.", ok: true)
        }
    }

    public func canEnrollInCollege(_ c: Character) -> Bool {
        c.age >= 17 && c.education.hasDiploma && c.education.stage == .finished && c.education.degree == nil
    }

    public func enrollInCollege(major: String, _ s: inout GameState) -> ActionOutcome {
        guard canEnrollInCollege(s.character) else {
            return .no(s.character.education.hasDiploma ? "You can't enroll right now." : "You need a high school diploma first.")
        }
        return act(&s) { s, _ in
            s.character.education.stage = .college
            s.character.education.major = major
            s.character.education.collegeYear = 0
            s.character.education.grades = max(50, s.character.education.grades)
            if let e = s.character.employment, !e.job.partTime {
                s.character.employment = nil
            }
            return ActionOutcome(message: "You enrolled in college to study \(major). Tuition is $9,000 a year.", ok: true)
        }
    }

    public func takeEquivalencyExam(_ s: inout GameState) -> ActionOutcome {
        let c = s.character
        guard c.age >= 18, !c.education.hasDiploma, !c.education.inSchool else { return .no("You can't take the exam right now.") }
        guard c.money >= 200 else { return .no("The exam costs $200.") }
        return act(&s, energy: 15) { s, d in
            s.character.money -= 200
            if d.chance(0.25 + Double(s.character.stats.smarts) / 120) {
                s.character.education.hasDiploma = true
                s.character.stats[.mood] += 6
                return ActionOutcome(message: "You passed the high school equivalency exam!", ok: true)
            }
            s.character.stats[.mood] -= 4
            return ActionOutcome(message: "You failed the high school equivalency exam.", ok: true)
        }
    }

    // MARK: - Work tab: jobs

    /// This year's openings (stable for the whole year).
    public func jobListings(_ s: GameState) -> [Job] {
        let c = s.character
        let d = Dice(SplitMix64(seed: s.seed &+ UInt64(c.age) &* 7_919))
        let open = catalog.jobs.filter { job in
            job.minAge <= c.age && job.id != c.employment?.job.id && (c.age < 18 ? job.partTime : true)
        }
        var shuffled = open
        for i in shuffled.indices.reversed() where i > 0 {
            shuffled.swapAt(i, d.int(0...i))
        }
        return Array(shuffled.prefix(7)).sorted { $0.salary < $1.salary }
    }

    /// Why you can't apply, or nil if you can.
    public func blocker(for job: Job, _ c: Character) -> String? {
        if c.age < job.minAge { return "Must be \(job.minAge)+" }
        if c.retired { return "You're retired" }
        if job.needsDegree && c.education.degree == nil { return "Needs a college degree" }
        if let majors = job.majors, !majors.contains(c.education.degree ?? "") {
            return "Needs a degree in \(Fmt.list(majors).replacingOccurrences(of: " and ", with: " or "))"
        }
        if job.needsDiploma && !c.education.hasDiploma { return "Needs a high school diploma" }
        if c.education.inSchool && !job.partTime { return "Part-time only while in school" }
        if c.thisYear.appliedJobs.contains(job.id) { return "Already applied this year" }
        return nil
    }

    public func apply(to job: Job, _ s: inout GameState) -> ActionOutcome {
        if let why = blocker(for: job, s.character) { return .no(why) }
        return act(&s) { s, d in
            let c = s.character
            s.character.thisYear.appliedJobs.insert(job.id)
            var p = 0.4 + Double(c.stats.smarts - job.minSmarts) / 100 + Double(c.stats.charm - job.minCharm) / 150
            if c.stats.smarts < job.minSmarts || c.stats.charm < job.minCharm { p *= 0.3 }
            if c.criminalRecord > 0 { p -= 0.1 * Double(min(3, c.criminalRecord)) }
            p = min(0.95, max(0.03, p))
            guard d.chance(p) else {
                s.character.stats[.mood] -= 2
                return ActionOutcome(message: "You applied to be a \(job.title.lowercased()), but they went with someone else.", ok: true)
            }
            let old = s.character.employment
            s.character.employment = Employment(job: job, level: 0, salary: Workplace.startingSalary(job, d), performance: 55, years: 0, yearsAtLevel: 0)
            s.character.retired = false
            s.jobsHeld += 1
            s.character.stats[.mood] += 6
            var msg = "You got hired as a \(job.title.lowercased())!"
            if let old { msg = "You left your job as \(old.title.lowercased()). " + msg }
            return ActionOutcome(message: msg, ok: true)
        }
    }

    public func workHarder(_ s: inout GameState) -> ActionOutcome {
        guard s.character.employment != nil else { return .no("You don't have a job.") }
        return act(&s, energy: 15) { s, d in
            s.character.employment!.performance = min(100, s.character.employment!.performance + d.int(6...12))
            s.character.stats[.mood] -= d.int(0...3)
            return ActionOutcome(message: d.pick(["You stayed late and impressed your boss.", "You took on an extra project at work.", "You were the first one in every morning."])!, ok: true)
        }
    }

    public func askForPromotion(_ s: inout GameState) -> ActionOutcome {
        guard let e = s.character.employment else { return .no("You don't have a job.") }
        if !e.canPromote { return .no("You're already at the top here.") }
        if e.askedForPromotionThisYear { return .no("You already asked this year.") }
        return act(&s) { s, d in
            s.character.employment!.askedForPromotionThisYear = true
            let p = e.performance >= 60 ? 0.2 + Double(e.performance - 60) / 80 + Double(e.yearsAtLevel) * 0.05 : 0.04
            if d.chance(p) {
                var e2 = s.character.employment!
                e2.level += 1
                e2.yearsAtLevel = 0
                e2.salary = e2.salary * 130 / 100
                s.character.employment = e2
                s.character.stats[.mood] += 8
                return ActionOutcome(message: "You asked for a promotion and got it! You're now a \(e2.title.lowercased()).", ok: true)
            }
            s.character.employment!.performance = max(0, e.performance - 3)
            s.character.stats[.mood] -= 4
            return ActionOutcome(message: "You asked for a promotion. Your boss said \"not this year.\"", ok: true)
        }
    }

    public func quitJob(_ s: inout GameState) -> ActionOutcome {
        guard let e = s.character.employment else { return .no("You don't have a job.") }
        return act(&s) { s, _ in
            s.character.employment = nil
            return ActionOutcome(message: "You quit your job as \(e.title.lowercased()).", ok: true)
        }
    }

    public func retire(_ s: inout GameState) -> ActionOutcome {
        guard s.character.age >= 55 else { return .no("You can retire at 55.") }
        guard !s.character.retired else { return .no("You're already retired.") }
        return act(&s) { s, _ in
            let salary = s.character.employment?.salary ?? 0
            s.character.pension = salary * 40 / 100
            s.character.employment = nil
            s.character.retired = true
            s.character.stats[.mood] += 10
            let msg = salary > 0
                ? "You retired! Your pension pays \(Fmt.money(s.character.pension)) a year."
                : "You retired. No pension, but plenty of free time."
            return ActionOutcome(message: msg, ok: true)
        }
    }

    // MARK: - People tab

    public func actions(for p: Person, _ c: Character) -> [PersonAction] {
        guard p.isAlive else { return [] }
        var list: [PersonAction] = [.spendTime, .gift, .argue]
        if c.age >= 3 && p.age >= 10 { list.append(.askMoney) }
        if p.relation == .partner && c.age >= 18 { list.append(.propose) }
        if p.relation.isRomantic && (18...50).contains(c.age) && p.age >= 18 { list.append(.haveChild) }
        if p.relation.isRomantic { list.append(.breakUp) }
        return list
    }

    public func interact(_ action: PersonAction, with id: UUID, _ s: inout GameState) -> ActionOutcome {
        guard let p = s.character.person(id), p.isAlive else { return .no("They're not around anymore.") }
        guard actions(for: p, s.character).contains(action) else { return .no("You can't do that.") }
        let name = p.firstName
        let kid = s.character.age < 13

        switch action {
        case .spendTime:
            return act(&s, energy: 10) { s, d in
                s.character.adjustCloseness(id, by: d.int(4...10))
                s.character.stats[.mood] += d.int(1...4)
                let lines: [String]
                switch p.relation {
                case .mother, .father: lines = kid ? ["You baked cookies with \(name).", "\(name) read you a bedtime story.", "You went to the zoo with \(name)."] : ["You had a long dinner with \(name).", "You helped \(name) with chores around the house.", "You watched an old movie with \(name)."]
                case .partner, .spouse: lines = ["You and \(name) went on a picnic.", "You had a cozy movie night with \(name).", "You and \(name) took a weekend trip."]
                case .child: lines = p.age < 13 ? ["You took \(name) to the playground.", "You helped \(name) with homework."] : ["You took \(name) out to lunch.", "You and \(name) went to a ball game."]
                default: lines = ["You hung out with \(name).", "You and \(name) played video games all afternoon.", "You grabbed food with \(name)."]
                }
                return ActionOutcome(message: d.pick(lines)!, ok: true)
            }

        case .gift:
            if !kid && s.character.money < 100 { return .no("A gift costs $100.") }
            return act(&s) { s, d in
                if !kid { s.character.money -= 100 }
                s.character.adjustCloseness(id, by: d.int(6...12))
                return ActionOutcome(message: kid ? "You made \(name) a card with way too much glitter." : "You gave \(name) a thoughtful gift.", ok: true)
            }

        case .argue:
            return act(&s) { s, d in
                s.character.adjustCloseness(id, by: -d.int(6...15))
                if d.chance(0.5) {
                    s.character.stats[.mood] += 3
                    return ActionOutcome(message: "You argued with \(name) and won.", ok: true)
                }
                s.character.stats[.mood] -= 5
                return ActionOutcome(message: "You got into a heated argument with \(name).", ok: true)
            }

        case .askMoney:
            if s.character.thisYear.askedMoney.contains(id) { return .no("You already asked \(name) this year.") }
            return act(&s) { s, d in
                s.character.thisYear.askedMoney.insert(id)
                let isParent = p.relation == .mother || p.relation == .father
                let p0 = Double(p.closeness) / (isParent ? 130 : 260)
                guard d.chance(p0) else {
                    s.character.adjustCloseness(id, by: -8)
                    return ActionOutcome(message: "You asked \(name) for money. They said no.", ok: true)
                }
                let age = s.character.age
                let amount: Int
                switch (isParent, age) {
                case (_, ..<13): amount = d.int(5...40)
                case (_, ..<18): amount = d.int(20...150)
                case (true, _): amount = d.int(200...2_000)
                default: amount = d.int(20...250)
                }
                s.character.money += amount
                s.character.adjustCloseness(id, by: -3)
                return ActionOutcome(message: "You asked \(name) for money and got \(Fmt.money(amount)).", ok: true)
            }

        case .propose:
            return act(&s) { s, d in
                s.character.money -= min(max(0, s.character.money), 1_500)
                if d.chance(Double(p.closeness) / 100 * 1.1 - 0.05) {
                    if let i = s.character.people.firstIndex(where: { $0.id == id }) {
                        s.character.people[i].relation = .spouse
                        s.character.people[i].closeness = min(100, s.character.people[i].closeness + 15)
                    }
                    s.character.stats[.mood] += 15
                    return ActionOutcome(message: "You proposed to \(name) and they said yes! You're married.", ok: true)
                }
                s.character.stats[.mood] -= 10
                if d.chance(0.4) {
                    s.character.people.removeAll { $0.id == id }
                    return ActionOutcome(message: "You proposed to \(name). They said no and ended things.", ok: true)
                }
                s.character.adjustCloseness(id, by: -15)
                return ActionOutcome(message: "You proposed to \(name). They said they weren't ready.", ok: true)
            }

        case .haveChild:
            if s.character.thisYear.triedForBaby { return .no("Give it a year.") }
            if s.character.people(.child).count >= 6 { return .no("Your house is full!") }
            return act(&s) { s, d in
                s.character.thisYear.triedForBaby = true
                let adopt = p.gender == s.character.gender
                guard d.chance(adopt ? 0.6 : 0.55) else {
                    return ActionOutcome(message: adopt ? "You and \(name) applied to adopt. Still waiting to be matched." : "You and \(name) tried for a baby. No luck yet.", ok: true)
                }
                let baby = makePerson(.child, gender: nil, age: 0, lastName: s.character.lastName, closeness: d.int(80...100), d: d)
                s.character.people.append(baby)
                s.character.stats[.mood] += 12
                let word = baby.gender == .male ? "son" : "daughter"
                return ActionOutcome(message: adopt ? "You and \(name) adopted a baby \(word), \(baby.firstName)!" : "You and \(name) welcomed a baby \(word), \(baby.firstName)!", ok: true)
            }

        case .breakUp:
            return act(&s) { s, _ in
                s.character.people.removeAll { $0.id == id }
                s.character.stats[.mood] -= p.relation == .spouse ? 12 : 6
                if p.relation == .spouse {
                    let half = max(0, s.character.money / 2)
                    s.character.money -= half
                    return ActionOutcome(message: "You divorced \(name)." + (half > 0 ? " They got half your savings." : ""), ok: true)
                }
                return ActionOutcome(message: "You broke up with \(name).", ok: true)
            }
        }
    }

    public func findDate(_ interest: Gender?, _ s: inout GameState) -> ActionOutcome {
        let c = s.character
        guard c.age >= 15 else { return .no("You're too young to date.") }
        if c.partner != nil { return .no("You're already seeing someone.") }
        if c.thisYear.triedDating >= 3 { return .no("Take a break from dating until next year.") }
        return act(&s, energy: 10) { s, d in
            s.character.thisYear.triedDating += 1
            let p = min(0.9, 0.25 + Double(s.character.stats.charm) / 150)
            guard d.chance(p) else {
                s.character.stats[.mood] -= 3
                return ActionOutcome(message: d.pick(["You went on a date. There was no spark.", "Your date spent the whole time on their phone.", "You got stood up."])!, ok: true)
            }
            let g = interest ?? (d.chance(0.5) ? .male : .female)
            let lo = c.age < 18 ? max(15, c.age - 1) : max(18, c.age - 6)
            let hi = c.age < 18 ? min(17, c.age + 1) : c.age + 6
            let partner = makePerson(.partner, gender: g, age: d.int(lo...max(lo, hi)), lastName: nil, closeness: d.int(50...75), d: d)
            s.character.people.append(partner)
            s.character.stats[.mood] += 8
            return ActionOutcome(message: "You met \(partner.firstName) and started dating!", ok: true)
        }
    }

    public func makeFriend(_ s: inout GameState) -> ActionOutcome {
        guard s.character.age >= 4 else { return .no("You're a little young for that.") }
        if s.character.people(.friend).count >= 8 { return .no("You've got plenty of friends already.") }
        return act(&s, energy: 10) { s, d in
            guard d.chance(0.35 + Double(s.character.stats.charm) / 200) else {
                return ActionOutcome(message: "You tried to make a new friend, but it was awkward.", ok: true)
            }
            let f = addFriend(&s, d)!
            return ActionOutcome(message: "You made a new friend, \(f.firstName).", ok: true)
        }
    }
}
