import Foundation

/// One row in the Activities tree. `rows` expands it into several options.
public struct ActivityDef {
    public var id: String
    public var grp: String?
    public var title: (Int) -> String
    public var sub: (Int) -> String
    public var energy: Int
    public var minAge: Int
    public var icon: String
    public var hidden = false
    public var bets = false
    public var rows: ((Game) -> [(key: String, title: String, sub: String)])? = nil
}

public struct OptionRow: Equatable { public var key: String; public var title: String; public var sub: String }

extension Game {
    public var groups: JSON { T("GRPS") }

    public var activities: [ActivityDef] {
        func A(_ id: String, _ grp: String?, _ t: @escaping (Int) -> String, _ s: @escaping (Int) -> String, _ e: Int, _ min: Int, _ icon: String, hidden: Bool = false) -> ActivityDef {
            ActivityDef(id: id, grp: grp, title: t, sub: s, energy: e, minAge: min, icon: icon, hidden: hidden)
        }
        func rows(_ id: String, _ grp: String, _ e: Int, _ min: Int, _ icon: String, bets: Bool = false, _ r: @escaping (Game) -> [(key: String, title: String, sub: String)]) -> ActivityDef {
            ActivityDef(id: id, grp: grp, title: { _ in id }, sub: { _ in "" }, energy: e, minAge: min, icon: icon, bets: bets, rows: r)
        }
        let adult = { (g: Game) in g.c.age >= 18 }
        return [
            A("gym", "mindbody", { $0 < 13 ? "Play Outside" : "Work Out" }, { _ in "Fitness and health" }, 20, 3, "run"),
            A("run", "mindbody", { _ in "Go for a Run" }, { _ in "Fitness, less stress" }, 15, 10, "run"),
            A("martial", "mindbody", { _ in "Martial Arts" }, { $0 >= 18 ? "$80" : "Learn to fight smart" }, 15, 8, "bolt"),
            A("meditate", "mindbody", { $0 < 13 ? "Quiet Time" : "Yoga & Meditation" }, { _ in "Lowers stress" }, 10, 6, "leaf"),
            A("journal", "mindbody", { _ in "Write in a Journal" }, { _ in "Calm and writing skill" }, 5, 10, "pencil"),
            A("study", "mindbody", { $0 < 13 ? "Read Books" : "Study on Your Own" }, { _ in "Smarts over time" }, 15, 4, "book"),
            A("rest", "mindbody", { _ in "Take It Easy" }, { _ in "+15 energy, once a year" }, 0, 0, "moon"),
            rows("salon", "salon", 5, 13, "spark") { g in [("cut", "Haircut", "\(adult(g) ? "$60" : "Free") · fresh look"), ("facial", "Facial", adult(g) ? "$120 · fresh look, calm" : "Free"), ("massage", "Massage", adult(g) ? "$150 · deep relaxation" : "Free"), ("spa", "Spa Day", adult(g) ? "$500 · the works" : "Free")] },
            rows("vacation", "vacation", 10, 18, "plane") { g in g.T("TRIPS").pairs.map { ($0.0, $0.1["name"].string, Fmt.money($0.1["cost"].int)) } },
            rows("outdoor", "outdoor", 15, 6, "leaf") { _ in [("hike", "Go Hiking", "Free · fitness and calm"), ("camp", "Go Camping", "$150"), ("fish", "Go Fishing", "$40 · peace and quiet")] },
            A("goOut", "night", { $0 < 13 ? "Play with Friends" : "Go Out" }, { _ in "Mood, maybe a new friend" }, 15, 4, "party"),
            A("party", "night", { _ in "Party" }, { _ in "Big fun, some risk" }, 20, 13, "party"),
            A("movies", "night", { _ in "Movies" }, { _ in "Cheap and cheerful" }, 5, 6, "film"),
            A("concert", "night", { _ in "Concert" }, { _ in "$80" }, 10, 13, "music"),
            rows("hobby", "hobbies", 15, 6, "music") { g in g.T("HOBBIES").pairs.map { ($0.0, $0.1["name"].string, "Skill \(g.c.skills[$0.0] ?? 0)") } },
            A("doctor", "doctor", { _ in "Checkup" }, { $0 >= 18 ? "$150–$300 · treat common conditions" : "Treat common conditions" }, 5, 0, "cross"),
            A("specialist", "doctor", { _ in "Specialist" }, { _ in "$1,200 · better odds on serious conditions" }, 5, 18, "cross"),
            A("therapy", "doctor", { $0 < 18 ? "School Counselor" : "Mental Health Clinic" }, { $0 < 18 ? "Talk it out" : "$150 · mood and stress" }, 5, 8, "chat"),
            rows("plastic", "surgery", 10, 18, "scissors") { g in g.T("SURGERIES").pairs.map { ($0.0, $0.1["name"].string, "\(Fmt.money($0.1["cost"].int)) · \(jsRound($0.1["risk"].double * 100))% risk") } },
            rows("rehab", "rehab", 20, 13, "sun") { g in Addictions.keys.map { ($0, ["nicotine": "Quit Smoking", "alcohol": "Quit Drinking", "gambling": "Stop Gambling"][$0]!, "Addiction \(g.c.addict[$0]) · $6,000") } },
            rows("gamble", "gamble", 10, 18, "dice", bets: true) { g in g.T("GAMES").pairs.map { ($0.0, $0.1["name"].string, "Pick a bet") } },
            A("lottery", "gamble", { _ in "Lottery Ticket" }, { _ in "$10. Long odds." }, 0, 18, "dice"),
            rows("pets", "pets", 5, 5, "paw") { g in g.T("PETS").pairs.map { ($0.0, Fmt.cap($0.0), g.c.age < 18 ? "Ask your parents" : Fmt.money($0.1["cost"].int)) } },
            rows("shop", "shopping", 10, 13, "bag") { g in g.T("SHOP").pairs.map { ($0.0, $0.1["name"].string, Fmt.money(g.c.age < 18 ? jsRound(Double($0.1["cost"].int) / 8) : $0.1["cost"].int)) } },
            A("volunteer", nil, { _ in "Volunteer" }, { _ in "Do some good" }, 15, 10, "heart"),
            A("sweepstakes", nil, { _ in "Sweepstakes" }, { _ in "Free entry, once a year" }, 0, 18, "gift"),
            A("adopt", nil, { _ in "Adoption" }, { _ in "Adopt a child · $15,000" }, 10, 21, "baby"),
            A("fertility", nil, { _ in "Fertility" }, { _ in "Visit a fertility clinic · $8,000" }, 10, 20, "heart"),
            A("license", nil, { _ in "Driving Test" }, { _ in "Get your license" }, 10, 16, "car", hidden: true),
            A("bar", nil, { _ in "Bar Exam" }, { _ in "$1,000" }, 20, 21, "scale", hidden: true),
            A("boating", nil, { _ in "Boating Test" }, { _ in "$100" }, 10, 16, "vehicle", hidden: true),
            A("pilot", nil, { _ in "Flight Training" }, { _ in "$12,000" }, 15, 18, "plane", hidden: true),
        ]
    }

    public func optionRows(_ A: ActivityDef) -> [OptionRow] { (A.rows?(self) ?? []).map { OptionRow(key: $0.key, title: $0.title, sub: $0.sub) } }

    /// Runs an Activities-menu item. `arg` is the option key (or "game|bet" for gambling).
    public func runActivity(_ id: String, _ arg: String? = nil) -> Result {
        guard let A = activities.first(where: { $0.id == id }) else { return NO("Unknown activity.") }
        if c.prison != nil { return NO("You can't do that from prison.") }
        if c.age < A.minAge { return NO("You're too young for that.") }
        kick = A.title(c.age) == id ? nil : A.title(c.age); defer { kick = nil }
        let a = arg ?? ""
        // License exams open a quiz first (no energy used until it is finished).
        if arg == nil && ["license", "bar", "pilot", "boating"].contains(id) {
            if !c.alive { return NO("You're no longer with us.") }
            if s.pending != nil { return NO("Decide on the event first.") }
            if A.energy > 0 && c.st.energy < A.energy { return NO(TIRED) }
            switch id { case "license": return drivingTest(nil); case "bar": return barExam(nil); case "pilot": return pilotLicense(nil); default: return boatingTest(nil) }
        }
        let r = act(A.energy) { () -> Result in
            switch id {
            case "gym": return gym()
            case "run": return run()
            case "martial": return martialArts()
            case "meditate": return meditate()
            case "journal": return journal()
            case "study": return study()
            case "rest": return rest()
            case "salon": return salon(a)
            case "vacation": return vacation(a)
            case "outdoor": return outdoor(a)
            case "goOut": return goOut()
            case "party": return party()
            case "movies": return movies()
            case "concert": return concert()
            case "hobby": return hobby(a)
            case "doctor": return doctor()
            case "specialist": return specialist()
            case "therapy": return therapy()
            case "plastic": return plastic(a)
            case "rehab": return rehabFor(a)
            case "gamble": let p = a.split(separator: "|").map(String.init); return gamble(p.first ?? "", p.count > 1 ? (p[1] == "all" ? nil : Int(p[1])) : nil)
            case "lottery": return lottery()
            case "pets": return adoptPet(a)
            case "shop": return shop(a)
            case "volunteer": return volunteer()
            case "sweepstakes": return sweepstakes()
            case "adopt": return adoptChild()
            case "fertility": return fertility()
            case "license": return drivingTest(arg)
            case "bar": return barExam(arg)
            case "boating": return boatingTest(arg)
            case "pilot": return pilotLicense(arg)
            default: return NO("Unknown activity.")
            }
        }
        if r.ok { maybeMeet(id) }
        return r
    }

    public func lifestyle(_ k: String, _ v: String) -> Result {
        quiet = true; defer { quiet = false }
        return act(0) { setHabit(k, v) }
    }
    public func crimeAct(_ id: String) -> Result {
        let K = T("CRIMES").array.first { $0["id"].string == id }
        return act((K?["years"][1].int ?? 0) >= 4 ? 20 : 10) { crime(id) }
    }
    public func moneyAct(_ f: () -> Result) -> Result { act(0, f) }
}
