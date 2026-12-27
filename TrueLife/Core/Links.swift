import Foundation

// Stats shape the life, and skills are easier to learn young. Mirrors "Stats shape the life" in web/src/engine.js.
// LINKS is the one place that says what each stat does. Each part of life lists the stats behind it and how strongly each one counts,
// from -1 to 1. The Me screen reads the same table to show the player.
extension Game {
    /// `bad` is true when more of it is bad news.
    struct Link { let id: String, name: String, stats: [(String, Double)]; var bad = false }
    static let links: [Link] = [
        Link(id: "friends", name: "Making friends", stats: [("charm", 0.35), ("smarts", 0.1), ("karma", 0.15), ("mood", 0.15), ("energy", 0.1), ("stress", -0.1)]),
        Link(id: "keep", name: "Keeping friends and family close", stats: [("karma", 0.25), ("mood", 0.2), ("charm", 0.15), ("stress", -0.3)]),
        Link(id: "popular", name: "Popularity at school and work", stats: [("charm", 0.45), ("smarts", 0.2), ("fitness", 0.15), ("mood", 0.15), ("karma", 0.1), ("stress", -0.05)]),
        Link(id: "love", name: "Dates and romance", stats: [("charm", 0.4), ("fitness", 0.2), ("mood", 0.15), ("smarts", 0.1), ("karma", 0.1), ("health", 0.05)]),
        Link(id: "grades", name: "School grades", stats: [("smarts", 0.6), ("mood", 0.15), ("health", 0.1), ("energy", 0.1), ("stress", -0.2)]),
        Link(id: "hired", name: "Getting hired", stats: [("smarts", 0.35), ("charm", 0.25), ("mood", 0.1), ("karma", 0.1), ("fitness", 0.05), ("health", 0.05)]),
        Link(id: "promo", name: "Raises and promotions", stats: [("charm", 0.25), ("smarts", 0.15), ("karma", 0.1), ("mood", 0.1), ("stress", -0.1)]),
        Link(id: "work", name: "Doing well at work", stats: [("health", 0.2), ("mood", 0.15), ("energy", 0.15), ("stress", -0.25)]),
        Link(id: "ill", name: "Getting sick", stats: [("health", -0.35), ("fitness", -0.2), ("mood", -0.1), ("stress", 0.25)], bad: true),
        Link(id: "death", name: "Risk of dying", stats: [("health", -0.25), ("fitness", -0.15), ("stress", 0.1)], bad: true),
        Link(id: "trouble", name: "Bad luck", stats: [("karma", -0.35), ("energy", -0.1), ("smarts", -0.1), ("stress", 0.1)], bad: true),
        Link(id: "court", name: "Luck in court", stats: [("smarts", 0.25), ("charm", 0.2), ("karma", 0.2)]),
        Link(id: "invest", name: "Investment returns", stats: [("smarts", 0.3), ("stress", -0.1)])]
    /// What actually drives the job: strong backs for hands-on work, charm for dealing with people, smarts for the rest.
    static let jobStats: [String: [(String, Double)]] = ["military": [("fitness", 0.2), ("smarts", 0.1)], "public": [("fitness", 0.15), ("smarts", 0.15)], "trades": [("fitness", 0.15), ("smarts", 0.15)], "retail": [("charm", 0.2), ("smarts", 0.1)], "office": [("charm", 0.15), ("smarts", 0.15)], "arts": [("charm", 0.2), ("smarts", 0.1)], "special": [("charm", 0.2), ("fitness", 0.1)], "starter": [("charm", 0.15), ("smarts", 0.15)], "education": [("smarts", 0.2), ("charm", 0.1)], "legal": [("smarts", 0.2), ("charm", 0.1)]]

    public func statNow(_ k: String) -> Int { k == "fitness" ? c.fit : k == "stress" ? c.stress : k == "karma" ? c.karma : k == "popularity" ? crowd : c.st[k] }
    /// What is ordinary at this age: a fit and healthy 80-year-old is judged against other 80-year-olds.
    func statMid(_ k: String) -> Double {
        let a = c.age
        switch k {
        case "health": return Double(min(80, healthBase(a) - 8))
        case "energy": return Double(min(75, energyBase(a) - 25))
        case "fitness": return max(15, 45 - Double(max(0, a - 30)) * 0.6)
        case "mood": return 60
        case "stress", "popularity": return 35
        default: return 50
        }
    }
    /// How far a stat is from ordinary: 0 is average, 1 is as high as it goes, -1 as low.
    func edge(_ k: String) -> Double { let v = Double(statNow(k)), m = statMid(k); return v >= m ? (v - m) / (100 - m) : (v - m) / m }
    func linkStats(_ k: String) -> [(String, Double)] {
        let L = Game.links.first { $0.id == k }?.stats ?? []
        return k == "work" ? L + (Game.jobStats[c.job?.sector ?? ""] ?? [("smarts", 0.3)]) : L
    }
    /// The pull of all the stats on one part of life, about -1 to 1. Being both good-looking and bright counts for more than either alone.
    func pull(_ k: String) -> Double {
        var n = linkStats(k).reduce(0.0) { $0 + $1.1 * edge($1.0) }
        if k == "popular" || k == "friends" { n += 0.2 * max(0, min(edge("charm"), edge("smarts"))) }
        return max(-1, min(1, n))
    }
    /// 1 for an ordinary person, up to 1+size for the best stats and 1-size for the worst.
    func swing(_ k: String, _ size: Double = 1) -> Double { 1 + size * pull(k) }
    /// Rounds a small number up or down at random, so a tenth of a point still counts over the years.
    func drift(_ n: Double) -> Int { Int(floor(n + rnd())) }

    // MARK: Learning by age
    /// How fast a new skill sinks in, by age: half as fast again for a child, normal at 28, then slower every year. It never reaches zero.
    static let learnCurve: [(Double, Double)] = [(0, 1.5), (14, 1.5), (20, 1.25), (28, 1), (40, 0.75), (55, 0.5), (70, 0.3), (85, 0.2)]
    public func learnMul(_ age: Int? = nil) -> Double {
        let a = Double(age ?? c.age), L = Game.learnCurve
        guard let i = L.firstIndex(where: { $0.0 > a }), i > 0 else { return 0.2 }
        let (p, q) = L[i - 1], (r, s) = L[i]
        return q + (s - q) * (a - p) / (r - p)
    }
    /// What n points of practice really teach at this age.
    func learnGain(_ n: Double) -> Int { let x = n * learnMul(); return x == x.rounded() ? Int(x) : drift(x) }
    /// Practice on anything with a skill (acting, directing, fighting), up to a cap. Returns the points gained.
    @discardableResult func learnTo(_ v: inout Int, _ n: Double, top: Int = 100) -> Int {
        let was = v; if was < top { v = min(top, was + learnGain(n)) }; return v - was
    }
    @discardableResult func learnTo(_ v: inout Int, _ n: Int, top: Int = 100) -> Int { learnTo(&v, Double(n), top: top) }
    /// The gain to promise on a prompt, such as "+9" or "+4 to +5".
    public func learnText(_ n: Int) -> String {
        let x = Double(jsRound(Double(n) * learnMul() * 100)) / 100, a = Int(floor(x)), b = Int(ceil(x))
        return a == b ? "+\(a)" : a > 0 ? "+\(a) to +\(b)" : "Up to +\(b)"
    }
    public var learnWord: String { let m = learnMul(); return m >= 1.35 ? "Very fast" : m > 1.05 ? "Fast" : m >= 0.9 ? "Normal" : m >= 0.6 ? "A little slow" : m >= 0.35 ? "Slow" : "Very slow" }
    /// Said after a class that taught nothing.
    static let learnNone = "Nothing new stuck this time. It takes more practice at your age."

    /// How liked you are where you spend your days, 0 to 100.
    var crowd: Int { inSchool || inCollege ? schoolPopularity : c.job != nil ? popularity : 35 }

    // MARK: What a stat does for you, for the Me screen
    /// Whether a part of life matters yet: no job worries for a six-year-old.
    func linkOn(_ id: String) -> Bool {
        let sch = inSchool || inCollege
        switch id {
        case "grades": return sch
        case "popular": return sch || c.job != nil
        case "work", "promo": return c.job != nil
        case "hired", "love": return c.age >= 14
        case "invest", "court": return c.age >= 18
        default: return true
        }
    }
    /// What one stat is doing for the player right now: part of life, words, and good (1), bad (-1) or neither (0).
    public func statDoes(_ k: String) -> [(name: String, text: String, tone: Int)] {
        let e = edge(k)
        return Game.links.compactMap { L in
            guard linkOn(L.id), let w = linkStats(L.id).last(where: { $0.0 == k })?.1 else { return nil }
            let n = w * e, a = abs(n), good = (n > 0) != L.bad
            if a < 0.03 { return (L.name, "No effect", 0) }
            let word = L.bad ? (n > 0 ? "More likely" : "Less likely") : (n > 0 ? "Helps" : "Hurts")
            return (L.name, word + (a >= 0.15 ? (L.bad ? ", a lot" : " a lot") : a < 0.07 ? ", a little" : ""), good ? 1 : -1)
        }
    }

    // MARK: Events that lean on stats
    /// An event's "lean" says which stats make it come up more (or, below 0, less) often.
    func leanMul(_ e: LifeEvent) -> Double {
        guard let L = e.lean else { return 1 }
        return min(3, L.sorted { $0.key < $1.key }.reduce(1.0) { $0 * max(0.15, 1 + $1.value * edge($1.key)) })
    }
    /// The odds of a risky choice: a choice's "stat" moves them by up to 25 points either way.
    func choiceOdds(_ x: EventChoice) -> Double {
        guard let p = x.chance else { return 1 }
        return x.stat.map { max(0.05, min(0.97, p + 0.25 * edge($0))) } ?? p
    }
    /// The small line on a choice button when one of your stats opened it up or changes its odds.
    func choiceNote(_ x: EventChoice) -> String? {
        if x.only == true, let r = x.requires?.minStats { return "Thanks to your " + r.keys.sorted().joined(separator: " and ") }
        guard x.chance != nil, let k = x.stat else { return nil }
        let e = edge(k)
        return abs(e) < 0.3 ? nil : "Your \(k) \(e > 0 ? "help" : "hurt")\(k == "smarts" ? "" : "s") here"
    }
}
