import Foundation

public let MINUS = "−"

// MARK: - Formatting

public enum Fmt {
    public static func grp(_ n: Int) -> String {
        let s = String(abs(n)); var out = ""; var cnt = 0
        for ch in s.reversed() { if cnt > 0 && cnt % 3 == 0 { out.append(",") }; out.append(ch); cnt += 1 }
        return String(out.reversed())
    }
    public static func money(_ v: Int) -> String {
        let x = Pr.fx == 1 ? v : jsRound(Double(v) * Pr.fx)
        return (x < 0 ? MINUS : "") + Pr.prefix + grp(x)
    }
    public static func money(_ v: Double) -> String { money(jsRound(v)) }
    /// Sums too long to read in full, such as opening a hundred thousand locations.
    public static func big(_ v: Int) -> String {
        if abs(v) < 1_000_000_000_000 { return money(v) }
        let t = (Double(v) * Pr.fx / 1e12 * 10).rounded() / 10
        return Pr.prefix + (t == t.rounded() || abs(t) >= 1000 ? grp(Int(t)) : String(t)) + " trillion"
    }
    /// 7.5 or 9, never 9.0.
    static func trim(_ x: Double) -> String { x == x.rounded() ? String(Int(x)) : String(x) }
    /// A slider that counts things shows the number and what it adds up to.
    public static func count(_ n: Int, each: Int) -> String { grp(n) + (each != 0 ? " · " + big(n * each) : "") }
    public static func moneyShort(_ v0: Int) -> String {
        let v = Pr.fx == 1 ? v0 : jsRound(Double(v0) * Pr.fx), P = Pr.prefix
        let a = Double(abs(v)), s = v < 0 ? MINUS : ""
        func t(_ x: Double, _ p: Int) -> String {
            let m = pow(10.0, Double(p)); let r = (x * m).rounded() / m
            return r == r.rounded() ? String(Int(r)) : String(r)
        }
        if a >= 1e9 { return s + P + t(a / 1e9, 2) + "B" }
        if a >= 1e6 { return s + P + t(a / 1e6, 2) + "M" }
        if a >= 1e5 { return s + P + t(a / 1e3, 0) + "K" }
        if a >= 1e4 { return s + P + t(a / 1e3, 1) + "K" }
        return s + P + grp(Int(a.rounded()))
    }
    public static func signed(_ v: Int) -> String { v >= 0 ? "+\(v)" : MINUS + String(abs(v)) }
    public static func signedMoney(_ v: Int) -> String { v >= 0 ? "+" + money(v) : money(v) }
    public static func list(_ a: [String]) -> String {
        a.count < 2 ? (a.first ?? "") : a.dropLast().joined(separator: ", ") + " and " + a.last!
    }
    public static func listOr(_ a: [String]) -> String {
        a.count < 2 ? (a.first ?? "") : a.dropLast().joined(separator: ", ") + " or " + a.last!
    }
    public static func cap(_ s: String) -> String { s.isEmpty ? s : s.prefix(1).uppercased() + s.dropFirst() }
    public static func aOrAn(_ w: String) -> String { "aeiouAEIOU".contains(w.first ?? "x") ? "an" : "a" }
}

/// JavaScript's Math.round (halves round up).
@inline(__always) public func jsRound(_ v: Double) -> Int { Int(floor(v + 0.5)) }
public func clamp(_ v: Double) -> Int { max(0, min(100, jsRound(v))) }
public func clamp(_ v: Int) -> Int { max(0, min(100, v)) }

// MARK: - The game

/// All the rules of the simulation. One instance owns one life (`s`).
/// Faithful port of the web version, so both play the same.
public final class Game {
    /// Which of a film and a TV show the Actor screen manages when both run at once ("film" or "show").
    public var projFocus: String? = nil
    // Business prompts waiting for a yes (not saved).
    var bizDraftFor = ""
    var bizDraftName: String? = nil, bizDraftOffer: Int? = nil, bizDraftHire: BizWorker? = nil, bizDraftSupplier: (String, BizSupplier)? = nil, bizDraftNames: [String] = [], bizDraftDeal: (Int, Int, String)? = nil, bizDraftCook: (String, Int, Int)? = nil
    /// Kinds of business and industries, read once from world.json.
    lazy var stT = StTables(T("STREAM"))
    lazy var bizSectors: [BizSector] = bizLoadSectors()
    public lazy var bizIndustries: [BizIndustry] = bizLoadIndustries()
    lazy var bizPrices: [String: Int] = Dictionary(bizIndustries.flatMap { zip($0.types, $0.prices) }) { a, _ in a }
    public var s: GameState
    public var events: [LifeEvent]
    public var jobs: [JobDef]
    public var W: JSON
    /// Untouched tables: the country rescaling (Country.swift) always starts from these.
    var W0: JSON
    var events0: [LifeEvent]
    var jobs0: [JobDef]
    var appliedCountry: String? = nil

    // Per-action presentation state (see act()).
    var kick: String? = nil
    var actionDepth = 0
    /// Prompts queued by the yearly update (for example a promotion); the store shows the first one after aging.
    public var notices: [Modal] = []
    /// Major things that happened so far while a year is passing (nil outside a birthday).
    var news: [News]? = nil
    var employeeActions: [String]? = nil
    /// The last court verdict (title, tone), read once by the result popup.
    public var verdict: (String, String)? = nil
    /// Extra lines for the verdict popup (sentence, prison, security) and its picture.
    public var verdictRows: [[String]]? = nil
    public var verdictMeters: [ModalMeter] = []
    public var verdictArt: String? = nil
    public var verdictKicker: String? = nil
    /// Punches you just took outside a fight (a victim fighting back, the police roughing you up); the app plays that many red pulses.
    public var hits = 0
    /// The strangers you could pick as a murder victim this year.
    public var strangers: (age: Int, who: String, list: [Stranger])? = nil
    /// Country whose names random people get (set while a new life is being built).
    var nameKey: String? = nil
    var dealArt: String? = nil
    var quiet = false
    /// Faces of people known only by name, so the portrait view doesn't work them out on every redraw.
    var faceCache: [String: ([Int], String)] = [:]
    /// The casino table you're sitting at (not saved).
    public var casino: CasinoSession?
    /// A visit to the race track (not saved).
    /// The player's achievements, kept apart from the life (see Core/Achievements.swift), the countries of finished lives, and test awards waiting for their card.
    public var ach = AchStore(), achPast: [String] = [], achGiven: [Achievement] = []
    public var race: RaceSession?

    public init(catalog: Catalog, seed: UInt32? = nil) {
        events = catalog.events; jobs = Game.milSetup(catalog.jobs); W = catalog.world; W0 = catalog.world; events0 = catalog.events; jobs0 = Game.milSetup(catalog.jobs)
        s = GameState(rng: Mulberry(seed: seed ?? UInt32.random(in: 1...UInt32.max)))
        newLife(nil, nil, nil)
    }

    public var c: Character { get { s.c } set { s.c = newValue } }

    // MARK: Random
    var kidPay: String? = nil
    var devBizLast = ""
    /// Set only by tests: every roll gives this instead of chance.
    var flat: Double? = nil
    /// Tests only: business types that are played the plain way, as old saves were.
    var plainBiz: Set<String> = []
    func rnd() -> Double { flat ?? s.rng.next() }
    func ri(_ a: Int, _ b: Int) -> Int { a + Int(floor(rnd() * Double(b - a + 1))) }
    func ch(_ p: Double) -> Bool { rnd() < p }
    func pick<T>(_ a: [T]) -> T? { a.isEmpty ? nil : a[Int(floor(rnd() * Double(a.count)))] }
    func pickS(_ a: [String]) -> String { pick(a) ?? "" }
    func wpick<T>(_ a: [T], _ w: (T) -> Double) -> T? {
        let tot = a.reduce(0.0) { $0 + max(0, w($1)) }
        if tot <= 0 { return nil }
        var r = rnd() * tot
        for x in a { r -= max(0, w(x)); if r < 0 { return x } }
        return a.last
    }

    // MARK: Table access
    /// Tests set this to take luck out of a release.
    var forcedLuck: Luck? = nil
    func T(_ name: String) -> JSON { if appliedCountry != s.c.country { applyCountry() }; return W[name] }
    var homeJSON: JSON { T("HOMES")[c.home.type] }
    var homeKind: String { homeJSON["kind"].string }
    var homeName: String { c.home.name ?? homeJSON["name"].string }
    func lower(_ s: String) -> String { s.lowercased() }

    // MARK: Character helpers
    var alive: [Person] { c.people.filter { $0.alive } }
    func ppl(_ rel: String) -> [Person] { alive.filter { $0.rel == rel } }
    var partner: Person? { alive.first { $0.rel == "partner" || $0.rel == "spouse" } }
    var parents: [Person] { alive.filter { $0.rel == "mother" || $0.rel == "father" } }
    var pets: [Person] { ppl("pet") }
    func hasCond(_ id: String) -> Bool { c.conds.contains(id) }
    public var isEnrolled: Bool { inSchool || inCollege }
    var inSchool: Bool { ["elementary", "middle", "high"].contains(c.ed.stage) }
    var inCollege: Bool { c.ed.stage == "college" }
    var inPrison: Bool { c.prison != nil }
    func isFamily(_ r: String) -> Bool { ["mother", "father", "sibling", "child"].contains(r) }
    func isRomantic(_ r: String) -> Bool { r == "partner" || r == "spouse" }
    public func relLabel(_ p: Person) -> String {
        let m = p.g == "male"
        switch p.rel {
        case "pet": return p.breed ?? Fmt.cap(p.species ?? "pet")
        case "mother": return "Mother"
        case "father": return "Father"
        case "sibling": return m ? "Brother" : "Sister"
        case "partner": return m ? "Boyfriend" : "Girlfriend"
        case "spouse": return m ? "Husband" : "Wife"
        case "friend": return "Friend"
        case "cast": return "Industry contact"
        case "boss": return "Supervisor"
        case "coworker": return "Coworker"
        case "classmate": return "Classmate"
        case "tenant": return "Tenant"
        case "teacher": return p.occ ?? "Teacher"
        default: return m ? "Son" : "Daughter"
        }
    }
    public func initials(_ f: String, _ l: String) -> String { (String(f.prefix(1)) + String(l.prefix(1))).uppercased() }

    func add(_ k: String, _ v: Int) {
        switch k {
        case "health", "mood", "smarts", "charm", "energy": c.st[k] = clamp(c.st[k] + v)
        case "fitness": c.fit = clamp(c.fit + v)
        case "stress": c.stress = clamp(c.stress + v)
        case "karma": c.karma = clamp(c.karma + v)
        default: break
        }
    }
    /// Edits a person wherever they are: in your life, or on your job's team.
    func mutate(_ id: String, _ f: (inout Person) -> Void) {
        if let i = c.people.firstIndex(where: { $0.id == id }) { f(&c.people[i]); return }
        if let i = c.job?.team?.firstIndex(where: { $0.id == id }) { f(&c.job!.team![i]); return }
        if let i = c.ed.mates?.firstIndex(where: { $0.id == id }) { f(&c.ed.mates![i]); return }
        if let i = c.ed.staff?.firstIndex(where: { $0.id == id }) { f(&c.ed.staff![i]) }
    }
    func closer(_ id: String, _ d: Int) { mutate(id) { $0.close = clamp($0.close + d) } }
    public func person(_ id: String) -> Person? {
        if let p = c.people.first(where: { $0.id == id }) ?? c.job?.team?.first(where: { $0.id == id }) { return p }
        if let p = c.props.compactMap({ $0.tn?.p }).first(where: { $0.id == id }) { return p }
        return c.ed.mates?.first(where: { $0.id == id }) ?? c.ed.staff?.first(where: { $0.id == id })
    }
    func glow(_ n: Int) { c.glow = min(15, c.glow + n) }
    func calm(_ n: Int) { c.calm = min(25, c.calm + n) }
    func learn(_ n: Double) { c.learn = min(40, c.learn + n) }

    public func jobTitle(_ j: Job) -> String { j.titles[min(j.level, j.titles.count - 1)] }
    func recordJob(_ j: Job) {
        var h = c.jobHist ?? []; h.append(JobStint(t: jobTitle(j), emp: j.emp, from: j.since ?? c.age, to: c.age))
        if h.count > 40 { h.removeFirst() }; c.jobHist = h
    }
    func endJob() { if let j = c.job { recordJob(j) }; c.job = nil }
    func logCrime(_ n: String) {
        var l = c.crimeLog ?? []; l.append(CrimeEntry(n: n, age: c.age, res: "")); if l.count > 40 { l.removeFirst() }; c.crimeLog = l
    }
    func crimeResult(_ r: String) { if var l = c.crimeLog, !l.isEmpty { l[l.count - 1].res = r; c.crimeLog = l } }
    func canPromote(_ j: Job) -> Bool { j.level < j.titles.count - 1 }
    var homeEquity: Int { homeKind == "own" ? jsRound(Double(c.home.value - c.home.mortgage)) : 0 }
    var propsEquity: Int { c.props.reduce(0) { $0 + $1.value - $1.mortgage } }
    var allCars: [Car] { (c.car.map { [$0] } ?? []) + (c.parked ?? []) }
    func dropCar() { if var p = c.parked, let i = p.firstIndex(where: { !$0.isStored }) { c.car = p.remove(at: i); c.parked = p } else { c.car = nil } }
    var garageValue: Int { c.garage.reduce(0) { $0 + $1.value } }
    func upkeepOf(_ p: Home) -> Int { jsRound(Double(p.value) * (0.0008 + Double(100 - clamp(p.cond ?? 60)) * 0.000012)) }
    func propertyTax(_ p: Home) -> Int { jsRound(Double(p.value) * ci["ptax"].double) }
    func rentOf(_ p: Home) -> Int { if let t = p.tn { return t.rent * 12 }; return p.rented == false ? 0 : jsRound(Double(p.value) * 0.10 * (Double(max(25, p.cond ?? 60)) / 100).squareRoot()) }
    public var netWorth: Int {
        c.money + invAll + bizStake(c.biz) + homeEquity + propsEquity + garageValue + allCars.reduce(0) { $0 + ($1.isStolen ? Game.fenceValue($1) : $1.value - ($1.loan ?? 0)) } + c.items.reduce(0) { $0 + itemValue($1) } - c.loan - loanBalances
    }
    var highestDegree: Degree? { c.ed.degrees.reduce(nil) { b, d in (b == nil || d.level >= b!.level) ? d : b } }
    func degLabel(_ d: Degree) -> String { ["associate", "bachelor", "master"].contains(d.id) ? "\(d.name) in \(d.field)" : d.name }
    var eduLevel: Int { highestDegree?.level ?? (c.ed.diploma ? 1 : 0) }
    func hasDeg(_ id: String) -> Bool { c.ed.degrees.contains { $0.id == id } }
    func hasLic(_ k: String) -> Bool { k == "driver" ? c.license : (c.lic[k] ?? false) }
    /// Minors always go back to their parents after prison; adults only if a parent will take them in.
    var homeAfterJail: String { (c.age < 18 || canGoHome) ? "parents" : "homeless" }
    var canGoHome: Bool { !parents.isEmpty && (parents.map { $0.close }.max() ?? 0) >= 35 }

    public var wealthTier: String {
        let n = netWorth
        return n < 0 ? "In debt" : n < 2000 ? "Broke" : n < 25000 ? "Scraping by" : n < 150000 ? "Comfortable" : n < 750000 ? "Well off" : n < 5_000_000 ? "Wealthy" : n < 50_000_000 ? "Filthy rich" : "Mogul"
    }
    public var occupation: String {
        if c.prison != nil { return "Inmate" }
        if let b = c.biz, b.run != true { return "CEO of " + b.name }
        if let film = c.actor?.film { return film.part + " in " + film.title }
        if let show = c.actor?.show { return show.part + " in " + show.title }
        if !c.retired, (c.dir?.proj?.tier ?? 0) > 0 || (c.job == nil && c.biz == nil && dirWorking) { return dirTitle }
        if !c.retired, let a = c.actor, a.credits.contains(where: { $0.role != "Extra" && ($0.age == c.age || (c.job == nil && $0.age == c.age - 1)) }) { return a.renown >= 50 ? "Famous Actor" : "Actor" }
        if let j = c.job, !j.partTime || !inSchool { return jobTitle(j) }
        if let b = c.biz, !c.retired { return "Owner of " + b.name }
        if c.retired { return "Retired" }
        if inSchool || inCollege { return "Student" }
        if c.age < 5 { return c.age < 2 ? "Baby" : "Toddler" }
        if let j = c.job { return jobTitle(j) }
        if c.social.ft == true { return creatorTitle }
        return "Unemployed"
    }
    public static let stage: [String: String] = ["none": "Not in school", "elementary": "Elementary School", "middle": "Middle School", "high": "High School", "college": "College", "finished": "Done with school"]
    public var eduSummary: String {
        let e = c.ed
        if e.stage == "college" {
            let P = T("PROGRAMS")[e.program ?? "university"]
            let f = P["field"].stringOpt ?? e.major
            return P["name"].string + (f != nil ? " (\(f!))" : "")
        }
        if inSchool { return Game.stage[e.stage] ?? "" }
        if let t = highestDegree { return degLabel(t) }
        if e.diploma { return "High school diploma" }
        if e.dropped { return "Dropped out" }
        return c.age < 5 ? "Not in school yet" : "No diploma"
    }

    // MARK: Log
    /// Yearly employee actions are summarized per employee (counts); the full list sits behind a "Show all" toggle ("\u{1}" splits summary from details).
    static let empKinds: [(String, String, String)] = [("^scheduled (\\d+) posts", "post scheduled", "posts scheduled"), ("found a tenant", "tenant found", "tenants found"), ("could not find", "search without luck", "searches without luck"), ("found damage", "damage fixed", "damage fixed"), ("inspected|found damage", "inspection", "inspections"), ("raised the rent", "rent raise", "rent raises"), ("held off", "raise held back", "raises held back"), ("addressed tenant concerns", "tenant care visit", "tenant care visits"), ("arranged maintenance", "maintenance job", "maintenance jobs"), ("moving out", "move-out", "move-outs"), ("invested", "investment", "investments"), ("serviced", "car service", "car services"), ("left because", "quit unpaid", "quit unpaid")]
    func summarizeEmployeeActions(_ list: [String]) -> String {
        var by: [String: [(String, Int, String)]] = [:], order: [String] = []
        let who = try? NSRegularExpression(pattern: "^([A-Z]\\S+ [A-Z]\\S+) (.*)$")
        for t in list {
            let ns = t as NSString
            var name = "Staff", rest = t
            if let m = who?.firstMatch(in: t, range: NSRange(location: 0, length: ns.length)) { name = ns.substring(with: m.range(at: 1)); rest = ns.substring(with: m.range(at: 2)) }
            if by[name] == nil { by[name] = []; order.append(name) }
            var hit = false
            for k in Game.empKinds {
                guard let re = try? NSRegularExpression(pattern: k.0), let m = re.firstMatch(in: rest, range: NSRange(location: 0, length: (rest as NSString).length)) else { continue }
                var n = 1
                if m.numberOfRanges > 1, m.range(at: 1).location != NSNotFound { n = Int((rest as NSString).substring(with: m.range(at: 1))) ?? 1 }
                if let i = by[name]!.firstIndex(where: { $0.2 == k.2 }) { by[name]![i].1 += n } else { by[name]!.append((k.1, n, k.2)) }
                hit = true
            }
            if !hit { if let i = by[name]!.firstIndex(where: { $0.2 == "tasks" }) { by[name]![i].1 += 1 } else { by[name]!.append(("task", 1, "tasks")) } }
        }
        let head = order.map { w in w + ": " + by[w]!.map { "\($0.1) " + ($0.1 == 1 ? $0.0 : $0.2) }.joined(separator: ", ") }.joined(separator: "\n")
        return head + "\u{1}" + list.map { "• " + $0 }.joined(separator: "\n")
    }
    func employeeLog(_ text: String) {
        if employeeActions != nil { employeeActions!.append(text) } else { write("Employee Actions", "• " + text) }
    }
    public func write(_ text: String, _ detail: String? = nil, age: Int? = nil) {
        noteLovers()
        if text.isEmpty { return }
        let a = age ?? c.age
        if s.log.last?.age != a { s.log.append(LogYear(age: a)) }
        s.log[s.log.count - 1].e.append(LogEntry(text: text, detail: detail))
    }

    func diff(_ a: Character, _ b: Character) -> String? {
        var out: [String] = []
        for (k, _) in Game.traitNames { let d = (b.traits?[k] ?? 50) - (a.traits?[k] ?? 50); if d != 0 { out.append(Fmt.signed(d) + " " + (Game.traitNames.first { $0.0 == k }?.1 ?? k)) } }
        for k in ["health", "mood", "smarts", "charm", "energy"] {
            let d = b.st[k] - a.st[k]; if d != 0 { out.append(Fmt.signed(d) + " " + Fmt.cap(k)) }
        }
        if b.fit != a.fit { out.append(Fmt.signed(b.fit - a.fit) + " Fitness") }
        if b.stress != a.stress { out.append(Fmt.signed(b.stress - a.stress) + " Stress") }
        let m = b.money - a.money; if m != 0 { out.append(Fmt.signedMoney(m)) }
        var old: [String: Person] = [:]; for p in a.people { old[p.id] = p }
        for p in b.people {
            guard let o = old[p.id], p.alive else { continue }
            let d = p.close - o.close; if d != 0 { out.append(p.first + " " + Fmt.signed(d)) }
        }
        for id in b.conds where !a.conds.contains(id) { out.append("Got " + T("CONDS")[id]["name"].string.lowercased()) }
        for id in a.conds where !b.conds.contains(id) { out.append("Cured " + T("CONDS")[id]["name"].string.lowercased()) }
        return out.isEmpty ? nil : out.joined(separator: " · ")
    }

    // MARK: People
    func nameTable(_ key: String? = nil) -> JSON? {
        let k = key ?? nameKey ?? c.country
        let n = T("NAMES")
        return n.has(k) ? n[k] : nil
    }
    /// Random first name that fits the country (falls back to the general list).
    func fname(_ g: String, _ key: String? = nil) -> String {
        if let N = nameTable(key) { return pickS(g == "male" ? N["m"].strings : N["f"].strings) }
        return pickS(g == "male" ? T("MALE").strings : T("FEMALE").strings)
    }
    func lname(_ key: String? = nil) -> String {
        if let N = nameTable(key) { return pickS(N["l"].strings) }
        return pickS(T("LAST").strings)
    }
    /// No two living brothers or sisters share a first name.
    func kidName(_ g: String, _ taken: [String] = []) -> String {
        let used = taken + c.people.filter { $0.rel == "child" && $0.alive }.map { $0.first }
        var n = fname(g)
        for _ in 0..<40 where used.contains(n) { n = fname(g) }
        return n
    }
    func mkPerson(_ rel: String, _ g: String?, _ age: Int, _ last: String?, _ close: Int) -> Person {
        let gg = g ?? (ch(0.5) ? "male" : "female")
        let id = "p\(s.nid)"; s.nid += 1
        return Person(id: id, first: rel == "child" ? kidName(gg) : fname(gg), last: last ?? lname(), g: gg, rel: rel, age: max(0, age), close: close,
                      looks: ri(15, 95), smarts: ri(15, 95), wealth: ri(10, 90), crazy: ri(5, 95))
    }
    func mkPet(_ species: String, breed: String? = nil, first: String? = nil, g: String? = nil, age: Int = 0, color: String? = nil, mo: Int? = nil, pk: String? = nil, life: Int? = nil, hl: Int? = nil, hp: Int? = nil, sm: Int? = nil, cz: Int? = nil) -> Person {
        let P = T("PETS")[species]; let lf = P["life"].ints
        let id = "p\(s.nid)"; s.nid += 1
        let br = breed ?? (T("PET_BREEDS").has(species) ? pickS(T("PET_BREEDS")[species].strings) : P["noun"].string)
        let col = color ?? pickS((T("PET_COLORS").has(species) ? T("PET_COLORS")[species] : T("PET_COLORS")["other"]).strings)
        var p = Person(id: id, first: first ?? pickS(T("PET_NAMES").strings), last: "", g: g ?? (ch(0.5) ? "male" : "female"), rel: "pet", age: age, close: ri(70, 90), species: species, life: life ?? ri(lf[0], lf[1]))
        p.breed = br; p.color = col; p.mo = mo ?? P["mo"].int; p.pk = pk
        p.hl = hl ?? ri(55, 95); p.hp = hp ?? ri(55, 95); p.sm = sm ?? ri(20, 90); p.cz = cz ?? ri(10, 80)
        return p
    }
    @discardableResult func addFriend() -> Person? {
        if ppl("friend").count >= 8 { return nil }
        let f = mkPerson("friend", nil, max(1, c.age + ri(-2, 2)), nil, ri(40, 65))
        c.people.append(f); s.friendsMade += 1; return f
    }
    func mkPartner(_ g: String?) -> Person {
        let gg = g ?? (ch(0.5) ? "male" : "female")
        let lo = c.age < 18 ? max(13, c.age - 1) : max(18, c.age - 6)
        let hi = c.age < 18 ? min(17, c.age + 1) : c.age + 6
        var p = mkPerson("partner", gg, ri(lo, max(lo, hi)), nil, ri(50, 75))
        if p.age >= 18 { p.income = ri(1, 10) <= 2 ? 0 : jsRound(Double(ri(18, 95) * 1000) * ci["inc"].double) }
        return p
    }

    // MARK: Item values
    func itemValue(_ i: Item) -> Int {
        let y = Double(max(0, c.age - i.bought))
        if i.fake == true { return jsRound(Double(i.cost) * 0.04) }
        let hold = i.hold ?? T("SHOP")[i.id]["hold"].bool
        if hold { return jsRound(Double(i.cost) * pow(1.03, y) * (i.fine == true ? 0.9 : 1)) }
        return jsRound(Double(i.cost) * pow(i.dep ?? 0.6, y) * 0.7)
    }

    // MARK: New life
    /// Stats the player can choose for a new life: key, name, lowest. Anything not chosen is left to chance.
    public static let startStats: [(key: String, name: String, lo: Int)] = [("health", "Health", 10), ("mood", "Mood", 0), ("smarts", "Smarts", 0), ("charm", "Charm", 0), ("fit", "Fitness", 0), ("karma", "Karma", 0)]
    public func newLife(_ first: String?, _ last: String?, _ gender: String?, country: String? = nil, city: String? = nil, wealth: String? = nil, stats: [String: Int] = [:], look: [String: Int] = [:]) {
        let fav = s.fav
        s = GameState(rng: Mulberry(seed: UInt32.random(in: 1...UInt32.max)))
        s.fav = fav
        newLifeSeeded(first, last, gender, country: country, city: city, wealth: wealth, stats: stats, look: look)
    }

    func newLifeSeeded(_ first: String?, _ last: String?, _ gender: String?, country: String?, city: String?, wealth: String?, stats: [String: Int] = [:], look: [String: Int] = [:]) {
        func clean(_ x: String?) -> String? { let t = String((x ?? "").trimmingCharacters(in: .whitespacesAndNewlines).prefix(20)); return t.isEmpty ? nil : t }
        var c = Character()
        c.g = gender ?? (ch(0.5) ? "male" : "female")
        let r = rnd(); c.orient = r < 0.86 ? "straight" : r < 0.93 ? "gay" : "bi"
        let countries = T("COUNTRIES")
        let cn = (country != nil && countries.has(country!)) ? country! : pickS(countries.keys)
        c.country = cn; c.cit = [cn]
        nameKey = cn
        c.last = clean(last) ?? lname(cn)
        c.first = clean(first) ?? fname(c.g, cn)
        let cities = countries[cn].strings
        c.city = (city != nil && cities.contains(city!)) ? city! : pickS(cities)
        c.born = c.city
        c.iq = ri(20, 85); c.looks = ri(20, 90)
        c.wealth = ["poor", "middle", "rich"].contains(wealth ?? "") ? wealth! : (wpick(["poor", "middle", "rich"]) { ["poor": 30.0, "middle": 55.0, "rich": 15.0][$0]! } ?? "middle")
        c.st = Stats(health: ri(75, 100), mood: ri(60, 90), smarts: c.iq, charm: c.looks, energy: 100)
        for x in Game.startStats {
            guard let v = stats[x.key].map({ max(x.lo, clamp($0)) }) else { continue }
            switch x.key {
            case "smarts": c.iq = v; c.st.smarts = v
            case "charm": c.looks = v; c.st.charm = v
            case "fit": c.fit = v
            case "karma": c.karma = v
            default: c.st[x.key] = v
            }
        }
        if let h = look["hair"] { c.look = ["hair": h] }
        if ch(0.04) { c.conds.append("asthma") }
        let momAge = ri(19, 40)
        let mom = mkPerson("mother", "female", momAge, c.last, ri(65, 95))
        let dad = mkPerson("father", "male", max(19, momAge + ri(-3, 7)), c.last, ri(55, 92))
        c.people = [mom, dad]
        let n = momAge < 22 ? 0 : (wpick([0, 1, 2]) { [45.0, 40.0, 15.0][$0] } ?? 0)
        for _ in 0..<n { c.people.append(mkPerson("sibling", nil, ri(1, min(12, momAge - 19)), c.last, ri(45, 85))) }
        s.c = c
        nameKey = nil
        s.log = [LogYear(age: 0)]
        let Wd = ["poor": "a family that struggles to make rent", "middle": "a comfortable, middle-class family", "rich": "a wealthy family"][c.wealth]!
        write("You were born a \(c.g == "male" ? "boy" : "girl") in \(c.city), \(c.country), into \(Wd).")
        write("Your mother is \(mom.first) (\(mom.age)) and your father is \(dad.first) (\(dad.age)).")
        let sibs = ppl("sibling").map { "\(relLabel($0).lowercased()) \($0.first) (\($0.age))" }
        if !sibs.isEmpty { write("You have an older \(Fmt.list(sibs)).") }
        if hasCond("asthma") { write("You were born with asthma.") }
        self.c.dna = lookDna(FaceRef(self.c), look); settleFaces()
    }
}
