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
    /// Rows open a trip-planning popup instead of running.
    public var trip = false
    /// Yearly soft limit (nil = unlimited). Rows count per option.
    public var lim: Int? = nil
    /// Opens another (hidden) group instead of running.
    public var link: String? = nil
    public var show: ((Game) -> Bool)? = nil
    public var rows: ((Game) -> [(key: String, title: String, sub: String)])? = nil
}

public struct OptionRow: Equatable { public var key: String; public var title: String; public var sub: String }

extension Game {
    public var groups: JSON { T("GRPS") }

    public var activities: [ActivityDef] {
        func A(_ id: String, _ grp: String?, _ t: @escaping (Int) -> String, _ s: @escaping (Int) -> String, _ e: Int, _ min: Int, _ icon: String, hidden: Bool = false, lim: Int? = nil, link: String? = nil, show: ((Game) -> Bool)? = nil) -> ActivityDef {
            ActivityDef(id: id, grp: grp, title: t, sub: s, energy: e, minAge: min, icon: icon, hidden: hidden, lim: lim, link: link, show: show)
        }
        func rows(_ id: String, _ grp: String, _ e: Int, _ min: Int, _ icon: String, bets: Bool = false, trip: Bool = false, lim: Int? = nil, _ r: @escaping (Game) -> [(key: String, title: String, sub: String)]) -> ActivityDef {
            ActivityDef(id: id, grp: grp, title: { _ in id }, sub: { _ in "" }, energy: e, minAge: min, icon: icon, bets: bets, trip: trip, lim: lim, rows: r)
        }
        let adult = { (g: Game) in g.c.age >= 18 }
        return [
            rows("chores", "home", 10, 5, "home", lim: 2) { g in [("tidy", "Tidy Your Room", "Earn a little"), ("lawn", "Mow the Lawn", "Earn some money")] + (g.c.age >= 11 ? [("babysit", "Babysit", "Best pay")] : []) },
            rows("askfor", "home", 0, 5, "gift", lim: 1) { _ in [("allowance", "Ask for Money", "Likely, if you get along"), ("bike", "Ask for a Bike", "A long shot"), ("console", "Ask for a Game Console", "A long shot"), ("trip", "Ask for a Family Trip", "A long shot")] },
            rows("sibtime", "home", 5, 5, "people", lim: 2) { g in g.ppl("sibling").isEmpty ? [] : [("play", "Play Together", "Grow closer"), ("teach", "Help with Homework", "Grow closer and smarter"), ("prank", "Play a Prank", "Fun, with a risk of being grounded")] },
            A("gym", "mindbody", { $0 < 13 ? "Play Outside" : "Work Out" }, { _ in "Fitness and health" }, 20, 3, "run", lim: 2),
            A("run", "mindbody", { _ in "Go for a Run" }, { _ in "Fitness, less stress" }, 15, 10, "run", lim: 2),
            A("martiallink", "mindbody", { _ in "Martial Arts" }, { _ in "Belts, moves and self-defense" }, 0, 8, "bolt", link: "martial"),
            rows("martial", "martial", 15, 8, "bolt", lim: 3) { g in g.martialRows() },
            A("meditate", "mindbody", { $0 < 13 ? "Quiet Time" : "Yoga & Meditation" }, { _ in "Lowers stress" }, 10, 6, "leaf", lim: 2),
            A("journal", "mindbody", { _ in "Write in a Journal" }, { _ in "Calm and writing skill" }, 5, 10, "pencil", lim: 2),
            A("writelink", "mindbody", { _ in "Writing" }, { _ in "Become a better writer" }, 0, 6, "pencil", link: "writing"),
            A("study", "mindbody", { $0 < 13 ? "Read Books" : "Study on Your Own" }, { _ in "Smarts over time" }, 15, 4, "book", lim: 2),
            A("rest", "mindbody", { _ in "Take It Easy" }, { _ in "Calm and mood, once a year" }, 0, 0, "moon"),
            rows("salon", "salon", 5, 13, "spark", lim: 1) { g in g.T("SALON").pairs.map { ($0.0, $0.1["name"].string, adult(g) ? "\(Fmt.money($0.1["cost"].int)) · \($0.1["sub"].string)" : "Free") } },
            rows("vacation", "vacation", 10, 18, "plane", trip: true) { g in g.T("TRIPS").pairs.map { ($0.0, $0.1["name"].string, "Plan a \($0.1["name"].string.lowercased())") }.sorted { $0.1 < $1.1 } },
            rows("outdoor", "outdoor", 15, 6, "leaf", lim: 1) { _ in [("hike", "Go Hiking", "Free · fitness and calm"), ("camp", "Go Camping", "\(Fmt.money(Pr.px(150)))"), ("fish", "Go Fishing", "\(Fmt.money(Pr.px(40))) · peace and quiet")] },
            A("goOut", "night", { $0 < 13 ? "Play with Friends" : "Go Out" }, { _ in "Mood, maybe a new friend" }, 15, 4, "party", lim: 2),
            A("party", "night", { _ in "Party" }, { _ in "Big fun, some risk" }, 20, 13, "party", lim: 1),
            rows("movies", "movies", 5, 6, "film", lim: 2) { g in g.T("MOVIES").pairs.map { ($0.0, $0.1["name"].string, adult(g) ? "\(Fmt.money(Pr.px(15)))" : "Free") } },
            A("concert", "night", { _ in "Concert" }, { _ in "\(Fmt.money(Pr.px(80)))" }, 10, 13, "music", lim: 1),
            rows("hobby", "hobbies", 15, 6, "music", lim: 2) { g in g.T("HOBBIES").pairs.map { ($0.0, $0.1["name"].string, "Skill \(g.c.skills[$0.0] ?? 0)") } },
            A("altlink", "doctor", { _ in "Alternative Doctor" }, { _ in "Seek alternative medicine" }, 0, 18, "leaf", link: "altdoc"),
            A("doctor", "doctor", { _ in "Doctor" }, { $0 >= 18 ? "Seek western medicine · \(Fmt.money(Pr.hx(150)))–\(Fmt.money(Pr.hx(300)))" : "Seek western medicine" }, 0, 0, "cross", lim: 1),
            A("blood", "doctor", { _ in "Donate Blood" }, { _ in "Make a blood donation" }, 0, 16, "cross", lim: 2),
            A("plasma", "doctor", { _ in "Donate Plasma" }, { _ in "Make a plasma donation" }, 0, 18, "coin", lim: 3),
            A("er", "doctor", { _ in "Emergency Room" }, { $0 >= 18 ? "Visit the emergency room · \(Fmt.money(Pr.hx(1500)))+" : "Visit the emergency room" }, 0, 0, "cross", lim: 2),
            A("optom", "doctor", { _ in "Optometrist" }, { _ in "Visit the optometrist" }, 0, 5, "id", lim: 1),
            A("therapy", "doctor", { $0 < 18 ? "School Counselor" : "Psychiatrist" }, { $0 < 18 ? "Talk it out" : "Visit a shrink · \(Fmt.money(Pr.hx(250)))" }, 0, 8, "chat", lim: 2),
            A("specialist", "doctor", { _ in "Specialist" }, { _ in "\(Fmt.money(Pr.hx(1200))) · better odds on serious conditions" }, 0, 18, "cross", lim: 1),
            A("witch", "doctor", { _ in "Witch Doctor" }, { _ in "Seek the last resort · \(Fmt.money(Pr.hx(400)))" }, 0, 18, "mask", lim: 1),
            rows("altdoc", "altdoc", 0, 18, "leaf", lim: 1) { _ in [("acu", "Acupuncturist", "Get acupuncture · \(Fmt.money(Pr.hx(120)))"), ("chiro", "Chiropractor", "Seek musculoskeletal relief · \(Fmt.money(Pr.hx(90)))"), ("colon", "Colon Hydrotherapy", "Get your colon cleansed · \(Fmt.money(Pr.hx(200)))"), ("homeo", "Homeopathic Doctor", "Seek homeopathic medicine · \(Fmt.money(Pr.hx(80)))")] },
            rows("plastic", "surgery", 10, 18, "scissors") { g in g.T("SURGERIES").pairs.map { ($0.0, $0.1["name"].string, "\(Fmt.money($0.1["cost"].int)) · \(jsRound($0.1["risk"].double * 100))% risk") } },
            rows("rehab", "rehab", 20, 13, "sun") { g in Addictions.keys.map { ($0, ["nicotine": "Quit Smoking", "alcohol": "Quit Drinking", "gambling": "Stop Gambling"][$0]!, "Addiction \(g.c.addict[$0]) · \(Fmt.money(Pr.hx(6000)))") } },
            rows("gamble", "gamble", 10, 18, "dice", bets: true) { g in
                g.T("GAMES").pairs.filter { $0.0 != "horses" }
                    .sorted { ($0.1["prem"].int, $0.1["name"].string) < ($1.1["prem"].int, $1.1["name"].string) }
                    .map { ($0.0, $0.1["name"].string, $0.1["table"].int == 1 ? "Take a seat at the table" : "Pick a bet") }
            },
            A("lottery", nil, { _ in "Lottery" }, { _ in "Once a year · \(Fmt.money(Pr.px(10))) a ticket" }, 0, 18, "dice"),
            rows("shop", "shopping", 10, 13, "bag") { g in g.T("SHOP").pairs.map { ($0.0, $0.1["name"].string, Fmt.money(g.c.age < 18 ? jsRound(Double($0.1["cost"].int) / 8) : $0.1["cost"].int)) } },
            A("volunteer", nil, { _ in "Volunteer" }, { _ in "Do some good" }, 15, 10, "heart", lim: 1),
            A("track", nil, { _ in "Race Tracks" }, { _ in "Go to a race track" }, 0, 18, "dice"),
            A("sweepstakes", nil, { _ in "Sweepstakes" }, { _ in "Free entry, once a year" }, 0, 18, "gift"),
            A("adopt", nil, { _ in "Adoption" }, { _ in "Adopt a child · \(Fmt.money(Pr.px(15000)))" }, 10, 18, "baby"),
            rows("fertility", "fertility", 10, 18, "heart", lim: 2) { g in
                var r = [("donate", "Donate Sperm", "Earn a little cash"), ("ivf", "IVF", "\(Fmt.money(Pr.hx(15000))) · better odds, maybe twins"), ("surrogate", "Surrogate", "\(Fmt.money(Pr.hx(50000))) · a surrogate carries your baby"), ("vasectomy", "Vasectomy", "\(Fmt.money(Pr.hx(500))) · permanent"), ("treat", "Fertility Treatment", "\(Fmt.money(Pr.hx(8000))) · the standard clinic")]
                if g.c.g != "male" { r = r.filter { $0.0 != "donate" && $0.0 != "vasectomy" } }
                return r
            },
            rows("accs", "accessories", 5, 10, "bag", lim: 4) { g in g.T("ACCS").pairs.map { ($0.0, $0.1["name"].string, Fmt.money(g.c.age < 18 ? jsRound(Double($0.1["cost"].int) / 8) : $0.1["cost"].int)) } },
            rows("will", "will", 0, 18, "doc") { g in g.c.people.filter { $0.alive }.map { ($0.id, "\($0.first) \($0.last)", (g.c.heir == $0.id ? "Current heir · " : "") + Fmt.cap($0.rel)) } },
            A("pray", nil, { _ in "Pray" }, { _ in "Seek peace and guidance" }, 0, 6, "leaf", lim: 3),
            A("zoo", nil, { _ in "Zoo Trip" }, { $0 >= 18 ? "\(Fmt.money(Pr.px(40))) · see the animals" : "See the animals" }, 10, 3, "paw", lim: 2),
            A("surrender", nil, { _ in "Surrender…" }, { _ in "Turn yourself in" }, 0, 0, "lock", show: { $0.c.fugitive }),
            A("license", nil, { _ in "Driving Test" }, { _ in "Get your license" }, 10, 16, "car", hidden: true),
            A("bar", nil, { _ in "Bar Exam" }, { _ in "\(Fmt.money(Pr.px(1000)))" }, 20, 21, "scale", hidden: true),
            A("boating", nil, { _ in "Boating Test" }, { _ in "\(Fmt.money(Pr.px(100)))" }, 10, 16, "vehicle", hidden: true),
            A("pilot", nil, { _ in "Flight Training" }, { _ in "\(Fmt.money(Pr.px(12000)))" }, 15, 18, "plane", hidden: true),
        ]
    }

    /// Things that only make sense in certain life situations (injuries, on the run, no home).
    func blockedByLife(_ id: String, _ arg: String?) -> String? {
        let hurt = hasCond("broken_leg") ? "broken leg" : hasCond("broken_arm") ? "broken arm" : hasCond("concussion") ? "concussion" : nil
        if let h = hurt, ["gym", "run", "martial", "outdoor"].contains(id) || (id == "hobby" && arg == "sports") { return "With a \(h) you can't do that. Let it heal first." }
        if c.fugitive && (id == "vacation" || id == "track") { return "You can't risk it while you're on the run." }
        if id == "pets" && homeKind == "none" { return "You can't keep a pet with nowhere to live." }
        return nil
    }

    public func optionRows(_ A: ActivityDef) -> [OptionRow] { (A.rows?(self) ?? []).map { OptionRow(key: $0.key, title: $0.title, sub: $0.sub) } }

    /// Runs an Activities-menu item. `arg` is the option key (or "game|bet" for gambling).
    public func runActivity(_ id: String, _ arg: String? = nil, kidPay: String? = nil) -> Result {
        self.kidPay = kidPay; defer { self.kidPay = nil }
        guard let A = activities.first(where: { $0.id == id }) else { return NO("Unknown activity.") }
        if c.prison != nil { return NO("You can't do that from prison.") }
        if c.age < A.minAge { return NO("You're too young for that.") }
        kick = A.title(c.age) == id ? nil : A.title(c.age); defer { kick = nil }
        let a = arg ?? ""
        if let why = blockedByLife(id, arg) { return NO(why) }
        if id == "track" { return raceOpen() }
        if A.link != nil { return NO("Open it from the menu.") }
        let lk = A.id + (A.rows != nil && arg != nil ? "|" + a : "")
        if let m = A.lim, yrCount(lk) >= m { return NO(m == 1 ? "You've already done that this year. Try again next year." : "You've done that enough this year. Try again next year.") }
        // License exams open a quiz first.
        if arg == nil && ["license", "bar", "pilot", "boating"].contains(id) {
            if !c.alive { return NO("You're no longer with us.") }
            if s.pending != nil { return NO("Decide on the event first.") }
            switch id { case "license": return drivingTest(nil); case "bar": return barExam(nil); case "pilot": return pilotLicense(nil); default: return boatingTest(nil) }
        }
        var kp: KidPayState? = nil
        if let gate = kidPayGate(A.id, a) { if let stop = gate.stop { return stop }; kp = gate }
        var r = act(A.energy) { () -> Result in
            switch id {
            case "gym": return gym()
            case "chores": return homeAct("chores", a)
            case "askfor": return homeAct("ask", a)
            case "sibtime": return homeAct("sib", a)
            case "run": return run()
            case "martial": return martialClass(a)
            case "meditate": return meditate()
            case "journal": return journal()
            case "study": return study()
            case "rest": return rest()
            case "salon": return salon(a)
            case "vacation": return vacation(a)
            case "outdoor": return outdoor(a)
            case "goOut": return goOut()
            case "party": return party()
            case "movies": return movies(a)
            case "concert": return concert()
            case "hobby": return hobby(a)
            case "doctor": return doctor()
            case "specialist": return specialist()
            case "therapy": return psychiatrist()
            case "blood": return donateBlood()
            case "plasma": return donatePlasma()
            case "er": return er(arg)
            case "optom": return optometrist()
            case "witch": return witchDoctor()
            case "altdoc": return altDoc(a)
            case "plastic": return plastic(a)
            case "rehab": return rehabFor(a)
            case "gamble": let p = a.split(separator: "|").map(String.init); return gamble(p.first ?? "", p.count > 1 ? (p[1] == "all" ? nil : Int(p[1])) : nil)
            case "lottery": return lottery()
            case "shop": return shop(a)
            case "volunteer": return volunteer()
            case "sweepstakes": return sweepstakes()
            case "adopt": return adoptChild(a)
            case "fertility": return fertility(a)
            case "accs": return shop(a)
            case "will": return setWill(a)
            case "pray": return pray()
            case "zoo": return zoo()
            case "surrender": return surrender()
            case "license": return drivingTest(arg)
            case "bar": return barExam(arg)
            case "boating": return boatingTest(arg)
            case "pilot": return pilotLicense(arg)
            default: return NO("Unknown activity.")
            }
        }
        kidPaySettle(kp, &r)
        if r.ok {
            if A.lim != nil { yrBump(lk) }; maybeMeet(id)
            if id == "blood" { tally("blood") }
            if id == "vacation" { tally("trip"); tally("trip|" + a.components(separatedBy: "|").prefix(2).joined(separator: "|")) }
        }
        return r
    }

    public func lifestyle(_ k: String, _ v: String) -> Result {
        quiet = true; defer { quiet = false }
        return act(0) { setHabit(k, v) }
    }
    public func crimeAct(_ id: String) -> Result {
        let K = T("CRIMES").array.first { $0["id"].string == id }
        return act((K?["years"][1].int ?? 0) >= 4 ? 20 : 10) { addHeat((K?["years"][1].int ?? 0) >= 4 ? 20 : 12); return crime(id) }
    }
    public func moneyAct(_ f: () -> Result) -> Result { act(0, f) }
}
