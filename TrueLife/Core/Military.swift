import Foundation

// Military: real rank ladders, deployments played as a minefield, and medals. Same numbers and words as web/src/work.js (MIL_*, mil..., mf...).

/// The service record, kept for life.
public struct MilRecord: Codable, Equatable {
    public struct Medal: Codable, Equatable { public var age: Int; public var n: String; public var c: String; public var s: String }
    public struct Tour: Codable, Equatable { public var m: Int; public var age: Int; public var r: String }
    public var tours = 0
    public var medals: [Medal] = []
    public var log: [Tour] = []
    /// Age at the last orders.
    public var last: Int? = nil
    /// Yearly veterans disability payment.
    public var va: Int? = nil
    public var dishonor: String? = nil
    /// Retirement: the age the warning came, and the yearly pension.
    public var warned: Int? = nil
    public var pension: Int? = nil
}

/// A minefield in progress. It is saved with the prompt, so closing the app brings back the same board.
public struct MineField: Codable, Equatable {
    /// Laid at the first tap (nil before it).
    public var mines: [Int]? = nil
    public var open: [Int]
    /// 0 no flag, 1 flagged by the player, 2 found by the metal detector.
    public var flag: [Int]
    public var det: Int
    public var had: Int
    public var mode = "dig"
}

/// The small picture of the field on the "Mine!" card.
public struct MiniField: Codable, Equatable {
    public var mines: [Int]
    public var open: [Int]
    public var boom: Int
}

public struct MilBranch {
    public let n: String, chance: Double, enl: [String], off: [String]
}

extension Game {
    /// 2026 US basic pay (monthly table x 12) at the usual years of service for each grade.
    public static let milPayTable = ["enl": [28900, 32400, 36200, 42400, 49000, 58000, 70000, 87000, 107000], "off": [49800, 65500, 93000, 117000, 141000, 177000, 195000, 217000, 228000, 228000]]
    /// Fewest years in a rank before the next one, and the yearly chance once you have them.
    static let milWait = ["enl": [1, 1, 1, 2, 3, 3, 3, 3], "off": [2, 2, 5, 5, 5, 4, 3, 3, 3]]
    static let milChance: [String: [Double]] = ["enl": [0.95, 0.9, 0.8, 0.5, 0.3, 0.18, 0.09, 0.05], "off": [0.95, 0.9, 0.65, 0.45, 0.25, 0.08, 0.08, 0.07, 0.05]]
    public static let milBranches: [String: MilBranch] = {
        func L(_ s: String) -> [String] { s.components(separatedBy: ",") }
        let sea = L("Ensign,Lieutenant Junior Grade,Lieutenant,Lieutenant Commander,Commander,Captain,Rear Admiral (Lower Half),Rear Admiral,Vice Admiral,Admiral")
        let land = L("Second Lieutenant,First Lieutenant,Captain,Major,Lieutenant Colonel,Colonel,Brigadier General,Major General,Lieutenant General,General")
        let petty = L("Seaman Recruit,Seaman Apprentice,Seaman,Petty Officer Third Class,Petty Officer Second Class,Petty Officer First Class,Chief Petty Officer,Senior Chief Petty Officer,Master Chief Petty Officer")
        return [
            "army": MilBranch(n: "Army", chance: 0.27, enl: L("Private,Private Second Class,Private First Class,Specialist,Sergeant,Staff Sergeant,Sergeant First Class,Master Sergeant,Sergeant Major"), off: land),
            "navy": MilBranch(n: "Navy", chance: 0.22, enl: petty, off: sea),
            "air_force": MilBranch(n: "Air Force", chance: 0.18, enl: L("Airman Basic,Airman,Airman First Class,Senior Airman,Staff Sergeant,Technical Sergeant,Master Sergeant,Senior Master Sergeant,Chief Master Sergeant"), off: land),
            "marines": MilBranch(n: "Marines", chance: 0.3, enl: L("Private,Private First Class,Lance Corporal,Corporal,Sergeant,Staff Sergeant,Gunnery Sergeant,Master Sergeant,Master Gunnery Sergeant"), off: land),
            "coast_guard": MilBranch(n: "Coast Guard", chance: 0.1, enl: petty, off: sea)
        ]
    }()
    /// Each branch has an enlisted job and an officer job. "officer" is the old commission, now the Army's. In list order.
    public static let milIds = ["army", "navy", "air_force", "marines", "coast_guard", "officer", "navy_officer", "air_officer", "marines_officer", "coast_officer"]
    public static let milJobMap: [String: (branch: String, kind: String)] = [
        "army": ("army", "enl"), "navy": ("navy", "enl"), "air_force": ("air_force", "enl"), "marines": ("marines", "enl"), "coast_guard": ("coast_guard", "enl"),
        "officer": ("army", "off"), "navy_officer": ("navy", "off"), "air_officer": ("air_force", "off"), "marines_officer": ("marines", "off"), "coast_officer": ("coast_guard", "off")
    ]
    /// Name and line shown for each job on the Military screen.
    public static let milNames: [String: (String, String, String)] = [
        "army": ("Army", "Defend the land", "shield"), "navy": ("Navy", "Defend the sea", "vehicle"), "air_force": ("Air Force", "Defend the air", "plane"),
        "marines": ("Marines", "Attack the beach", "bolt"), "coast_guard": ("Coast Guard", "Defend the homeland", "vehicle"),
        "officer": ("Army Officer", "A commission, with a degree", "star"), "navy_officer": ("Navy Officer", "A commission, with a degree", "star"),
        "air_officer": ("Air Force Officer", "A commission, with a degree", "star"), "marines_officer": ("Marine Officer", "A commission, with a degree", "star"),
        "coast_officer": ("Coast Guard Officer", "A commission, with a degree", "star")
    ]
    /// Ranks older saves used, and the grade each one was.
    static let milOld: [String: [String: Int]] = [
        "army": ["Private": 0, "Specialist": 3, "Sergeant": 4, "Staff Sergeant": 5, "Sergeant Major": 8], "navy": ["Seaman": 2, "Petty Officer": 3, "Chief Petty Officer": 6, "Senior Chief": 7],
        "air_force": ["Airman": 1, "Senior Airman": 3, "Technical Sergeant": 5, "Master Sergeant": 6], "marines": ["Private": 0, "Lance Corporal": 2, "Sergeant": 4, "Gunnery Sergeant": 6],
        "coast_guard": ["Seaman Recruit": 0, "Petty Officer": 3, "Chief Petty Officer": 6], "officer": ["Second Lieutenant": 0, "Captain": 2, "Major": 3, "Colonel": 5, "General": 6]
    ]

    /// Puts the full ladders on the military jobs and adds the officer jobs the content file doesn't have.
    static func milSetup(_ list: [JobDef]) -> [JobDef] {
        var out = list
        guard let base = list.first(where: { $0.id == "officer" }) else { return out }
        for id in milIds {
            guard let m = milJobMap[id], let B = milBranches[m.branch] else { continue }
            var i = out.firstIndex { $0.id == id }
            if i == nil { var j = base; j.id = id; j.emp = "mil_" + m.branch; out.append(j); i = out.count - 1 }
            out[i!].titles = m.kind == "off" ? B.off : B.enl
            out[i!].salary = milPayTable[m.kind]![0]
            out[i!].promo = 0
        }
        return out
    }

    public func isMil(_ j: Job?) -> Bool { j != nil && j!.sector == "military" && Game.milJobMap[j!.id] != nil }
    func milKind(_ j: Job) -> String { Game.milJobMap[j.id]!.kind }
    public func milBranch(_ j: Job) -> MilBranch { Game.milBranches[Game.milJobMap[j.id]!.branch]! }
    func milLadder(_ j: Job) -> [String] { milKind(j) == "off" ? milBranch(j).off : milBranch(j).enl }
    func milPay(_ j: Job) -> Int { Game.milPayTable[milKind(j)]![min(j.level, j.titles.count - 1)] }
    var milD: MilRecord { c.mil ?? MilRecord() }
    func editMil(_ f: (inout MilRecord) -> Void) { var d = milD; f(&d); c.mil = d }

    /// Old saves held a short ladder with other names: keep the rank's title, move to the full ladder and never lower the pay.
    func milFix() {
        guard var j = c.job, isMil(j) else { return }
        let full = milLadder(j)
        if j.titles == full { return }
        let old = j.titles[min(j.level, j.titles.count - 1)]
        let m = Game.milJobMap[j.id]!
        let at = Game.milOld[m.branch == "army" && m.kind == "off" ? "officer" : m.branch]?[old]
        j.level = at ?? max(0, full.firstIndex(of: old) ?? 0); j.titles = full; j.salary = max(j.salary, milPay(j)); j.promo = 0
        c.job = j
    }

    // MARK: Promotions
    func milTime(_ j: Job) -> Int { let w = Game.milWait[milKind(j)]!; return j.level < w.count ? w[j.level] : 99 }
    func milOdds(_ j: Job) -> Double {
        let d = milD, k = milKind(j), i = j.level, senior = k == "off" ? i >= 3 : i >= 4
        let need = i >= (k == "off" ? 6 : 7) ? 75 : senior ? 60 : 45
        if !canPromote(j) || j.yal < milTime(j) || j.perf < need { return 0 }
        var p: Double = Game.milChance[k]![i] * swing("promo", 0.5)
        p *= 1 + Double(j.perf - 60) / 120
        p *= 1 + Double(c.fit - 50) / 250 + Double(c.st.smarts - 50) / 250
        p *= 1 + min(0.18, Double(d.tours) * 0.03)
        if j.boost == true { p *= 1.25 }
        return min(0.95, p)
    }
    func milPromote() -> Modal {
        var j = c.job!
        let ot = jobTitle(j), os = j.salary
        j.level += 1; j.yal = 0; j.boost = false; j.salary = max(Int(Double(os) * 1.02), milPay(j)); c.job = j
        add("mood", 8); c.glow += 3
        let pct = String(format: "%.1f", (Double(j.salary) / Double(os) - 1) * 100), t = jobTitle(j)
        write("You were promoted to \(t)!", "Salary \(Fmt.money(j.salary)) · +8 Mood")
        return Modal(kicker: "Military", title: "New Stripes", body: "Your promotion came through. You were \(Fmt.aOrAn(ot)) \(ot). As of today you are \(Fmt.aOrAn(t)) \(t).", tone: "yes", art: "medal",
                     rows: [["New Rank", t], ["New Salary", "\(Fmt.money(j.salary)) (+\(pct)%)"], ["Branch", milBranch(j).n]])
    }
    // Nobody serves past 62 (the real US rule): one year's warning, then retirement. 2.5% of pay a year served, at least 40% and at most 75%.
    public static let milEnd = 62
    func milPension(_ j: Job) -> Int { jsRound(Double(j.salary) * max(0.4, min(0.75, 0.025 * Double(j.years)))) }
    /// Retires them if their time is up. A save already past the age gets the same year's warning first.
    func milAge() -> Bool {
        guard let j = c.job else { return false }
        let d = milD, end = Game.milEnd
        if c.age >= end, let warned = d.warned, warned < c.age {
            let n = milPension(j), r = jobTitle(j), y = j.years
            editMil { $0.pension = n }; endJob(); add("mood", 6)
            tell("work", "You turned \(c.age), and your time in uniform is over. You retired as \(Fmt.aOrAn(r)) \(r), with full honors and a cake with a tank on it.", h: "Retired", p: 80, tone: "yes",
                 rows: [["Years served", String(y)], ["Military pension", "\(Fmt.money(n)) a year"]])
            return true
        }
        if c.age >= end - 1 && d.warned == nil {
            editMil { $0.warned = c.age }
            tell("work", "\(end) is the oldest anyone can serve. \(c.age < end ? "Next year you turn \(end) and retire" : "You're past it, so next year is your last").", h: "Retirement ahead", p: 70,
                 rows: [["Your pension would be", "\(Fmt.money(milPension(j))) a year"]])
        }
        return false
    }
    func milYear() {
        if milAge() { return }
        guard var j = c.job else { return }
        j.salary = max(j.salary, Int(Double(milPay(j)) * (1 + min(0.12, Double(j.yal) * 0.015)))); c.job = j
        if ch(milOdds(j)) { notices.append(milPromote()) }
        let now = c.job!, d = milD
        let odds = milBranch(now).chance * (milKind(now) == "off" ? 0.8 : 1) * 1.25
        if now.years >= 2 && c.age <= 55 && c.prison == nil && c.age - (d.last ?? -9) >= 2 && ch(odds) { milOrders() }
    }
    func milAsk() -> Result {
        guard let j = c.job else { return NO("You don't have a job.") }
        if !canPromote(j) { return NO("You're already at the top rank.") }
        if j.asked { return NO("You already asked this year.") }
        if j.yal < milTime(j) {
            let n = milTime(j) - j.yal, t = jobTitle(j)
            return NO("The board won't look at you yet. You need \(n) more year\(n > 1 ? "s" : "") as \(Fmt.aOrAn(t)) \(t).")
        }
        return act(0) {
            c.job!.asked = true
            if ch(milOdds(c.job!) * 0.6) {
                let m = milPromote(), t = jobTitle(c.job!)
                return R("You asked to go before the board early, and it worked. You're now \(Fmt.aOrAn(t)) \(t).", modal: m)
            }
            c.job!.perf = clamp(c.job!.perf - 2); add("mood", -3)
            return R("You asked to go before the board. They said your time will come.")
        }
    }
    func milStop() -> String? {
        if c.mil?.dishonor != nil { return "The military won't take you back after how you left." }
        if c.mil?.pension != nil { return "You've retired from the military." }
        return c.age >= Game.milEnd ? "The military takes nobody over \(Game.milEnd - 1)." : nil
    }

    // MARK: Deployments
    /// Own places and words: country, flag, where, why.
    public static let milMissions: [[String]] = [
        ["Kenya", "🇰🇪", "the dry bush north of Marsabit", "Armed raiders mined the only road to three villages, and food trucks can't get through."],
        ["Cambodia", "🇰🇭", "the rice fields outside Battambang", "Old mines from a long-ago war still lie where families want to plant."],
        ["Colombia", "🇨🇴", "the hill country of Meta", "A rebel group left mines along the path children walk to school."],
        ["Ukraine", "🇺🇦", "farmland near Kherson", "Farmers can't bring in a harvest until the fields are checked."],
        ["Angola", "🇦🇴", "a river crossing in Moxico", "A bridge is being rebuilt, and the banks on both sides were mined."],
        ["Bosnia", "🇧🇦", "a mountain road above Zenica", "Spring floods washed old mines down onto a road people use every day."],
        ["Mali", "🇲🇱", "a desert supply route near Gao", "A convoy of medicine has to cross ground that fighters have seeded with mines."],
        ["Lebanon", "🇱🇧", "olive groves along the southern hills", "The growers have waited years to walk their own trees."],
        ["Iraq", "🇮🇶", "the outskirts of a town near Mosul", "Families are coming home, and the fighters who held it left traps behind."],
        ["Yemen", "🇾🇪", "the approach to a port near Mocha", "Relief ships can unload, but nothing can leave the docks until the road is safe."]
    ]
    func milMission(_ p: Pending) -> Int { max(0, min(Game.milMissions.count - 1, Int(p.ctx?["m"] ?? "") ?? 0)) }
    func milPlace(_ m: Int) -> String { "\(Game.milMissions[m][2]) in \(Game.milMissions[m][0])" }
    func milOrders(_ x: Int? = nil) {
        let j = c.job!, L = Game.milMissions.indices.filter { Game.milMissions[$0][0] != c.country }
        let m = x ?? (pick(L) ?? 0), M = Game.milMissions[m], again = j.refused == true
        editMil { $0.last = c.age }
        var p = Pending(kind: "depl", id: "deploy", title: "Deployment Orders", cat: "Military",
                        text: "Orders came down. Your unit is shipping out to \(M[2]) in \(M[0]).\n\n\(M[3]) You're on the team that clears it.",
                        choices: [PChoice(id: 0, text: "Ship out"), PChoice(id: 1, text: "Refuse the orders", note: again ? "You refused once already. This ends your service." : j.level > 0 ? "Demotion and a mark on your record" : "A mark on your record")])
        p.mode = "orders"; p.ctx = ["m": String(m)]; p.tone = "no"
        p.rows = [["Destination", "\(M[1]) \(M[0])"], ["Your Rank", jobTitle(j)], ["Branch", milBranch(j).n]]
        queueP(p)
    }

    // MARK: The minefield: 8 by 8 with 10 mines, laid at the first tap so that it is always safe and the field can be solved by logic.
    public static let mfSide = 8, mfMines = 10, mfCells = 64
    public static func mfNear(_ i: Int) -> [Int] {
        let r = i / mfSide, q = i % mfSide
        var out: [Int] = []
        for a in -1...1 { for b in -1...1 { let x = r + a, y = q + b; if (a != 0 || b != 0) && x >= 0 && y >= 0 && x < mfSide && y < mfSide { out.append(x * mfSide + y) } } }
        return out
    }
    public static func mfNum(_ mines: [Int], _ i: Int) -> Int { mfNear(i).filter { mines.contains($0) }.count }
    static func mfFlood(_ mines: [Int], _ open: inout [Int], _ i: Int) {
        var st = [i]
        while let k = st.popLast() {
            if open[k] != 0 || mines.contains(k) { continue }
            open[k] = 1
            if mfNum(mines, k) == 0 { st.append(contentsOf: mfNear(k)) }
        }
    }
    /// Whether the field can be finished from this first tap without ever guessing.
    static func mfSolvable(_ mines: [Int], _ first: Int) -> Bool {
        var open = Array(repeating: 0, count: mfCells), known = Set<Int>()
        mfFlood(mines, &open, first)
        var again = true
        while again {
            again = false
            var rules: [([Int], Int)] = []
            for i in 0..<mfCells where open[i] != 0 {
                let near = mfNear(i), u = near.filter { open[$0] == 0 && !known.contains($0) }
                if !u.isEmpty { rules.append((u, mfNum(mines, i) - near.filter { known.contains($0) }.count)) }
            }
            let left = (0..<mfCells).filter { open[$0] == 0 && !known.contains($0) }
            if !left.isEmpty { rules.append((left, mfMines - known.count)) }
            func solve(_ u: [Int], _ n: Int) {
                for k in u {
                    if open[k] != 0 || known.contains(k) { continue }
                    if n == 0 { mfFlood(mines, &open, k); again = true } else if n == u.count { known.insert(k); again = true }
                }
            }
            for (u, n) in rules { solve(u, n) }
            if !again {
                for (a, n) in rules {
                    for (b, m) in rules where a.count < b.count && a.allSatisfy({ b.contains($0) }) { solve(b.filter { !a.contains($0) }, m - n) }
                }
            }
        }
        return open.filter { $0 != 0 }.count == mfCells - mfMines
    }
    func mfLay(_ first: Int) -> [Int] {
        let near = Game.mfNear(first)
        var free = (0..<Game.mfCells).filter { $0 != first && !near.contains($0) }, mines: [Int] = []
        for _ in 0..<400 {
            for i in stride(from: free.count - 1, to: 0, by: -1) { let k = ri(0, i); free.swapAt(i, k) }
            mines = Array(free.prefix(Game.mfMines))
            if Game.mfSolvable(mines, first) { break }
        }
        return mines
    }
    func milDetectors(_ j: Job) -> Int { 1 + (c.st.smarts >= 70 ? 1 : 0) + (j.level >= (milKind(j) == "off" ? 2 : 4) ? 1 : 0) }
    func milShipOut(_ m: Int) {
        let det = milDetectors(c.job!)
        var p = Pending(kind: "depl", id: "field", title: "Minefield", cat: "Military", text: "", choices: [PChoice(id: 0, text: "Let the squad finish")])
        p.mode = "field"; p.ctx = ["m": String(m)]
        p.field = MineField(open: Array(repeating: 0, count: Game.mfCells), flag: Array(repeating: 0, count: Game.mfCells), det: det, had: det)
        s.pending = p
    }
    public func mfSafeLeft(_ f: MineField) -> Int { Game.mfCells - Game.mfMines - f.open.filter { $0 != 0 }.count }
    /// One move on the field: "dig", "flag" or "detect" on square i. Returns the card to show if the mission ended.
    func mfMove(_ kind: String, _ i: Int) -> Modal? {
        guard var p = s.pending, p.kind == "depl", p.mode == "field", var f = p.field, i >= 0, i < Game.mfCells, f.open[i] == 0 else { return nil }
        func keep() { p.field = f; s.pending = p }
        if kind == "flag" { if f.flag[i] != 2 { f.flag[i] = f.flag[i] != 0 ? 0 : 1 }; keep(); return nil }
        if kind == "detect" { if f.det < 1 || f.flag[i] == 2 { return nil } } else if f.flag[i] != 0 { return nil }
        if f.mines == nil { f.mines = mfLay(i) }
        let mines = f.mines!
        if kind == "detect" {
            f.det -= 1; f.mode = "dig"
            if mines.contains(i) { f.flag[i] = 2; keep(); return nil }
            f.flag[i] = 0
        } else if mines.contains(i) { keep(); return milHit(p, i) }
        Game.mfFlood(mines, &f.open, i)
        for k in 0..<Game.mfCells where f.open[k] != 0 { f.flag[k] = 0 }
        keep()
        return mfSafeLeft(f) > 0 ? nil : milWin(p)
    }
    /// A tap or a hold on the board. The card to show comes back when the mission ends.
    public func mineMove(_ kind: String, _ i: Int) -> Modal? {
        let before = c, oldFame = fame
        guard var card = mfMove(kind, i) else { return nil }
        return milAfter(&card, before, oldFame)
    }
    public func mineMode(_ mode: String) {
        guard var p = s.pending, var f = p.field else { return }
        if mode == "detect" && f.det < 1 { return }
        f.mode = f.mode == mode ? "dig" : mode; p.field = f; s.pending = p
    }
    public func mineDesert() -> Modal? {
        guard s.pending?.mode == "field" else { return nil }
        let before = c, oldFame = fame
        guard var card = milDesert() else { return nil }
        return milAfter(&card, before, oldFame)
    }
    private func milAfter(_ card: inout Modal, _ before: Character, _ oldFame: Int) -> Modal? {
        fameMood(oldFame)
        if zeroHealth() || !c.alive { return nil }
        while s.pending == nil, var q = s.pq, !q.isEmpty {
            let p = q.removeFirst(); s.pq = q.isEmpty ? nil : q
            if !stalePrompt(p) { s.pending = p }
        }
        card.bars = Array(statChanges(before, oldFame: oldFame).prefix(5))
        return card
    }

    func milMedal(_ name: String, _ m: Int) {
        let on = isMil(c.job)
        var p = Pending(kind: "depl", id: "medal", title: "Medal", cat: "Military", text: "You've been awarded the \(name) for your service in \(Game.milMissions[m][0]).",
                        choices: [PChoice(id: 0, text: "Wear it with pride", note: on ? "Mood up, and the promotion board notices" : "Mood and charm up"),
                                  PChoice(id: 1, text: "Pawn it", note: on ? "Quick cash that costs you karma and standing" : "Quick cash that costs you karma"),
                                  PChoice(id: 2, text: "Refuse the award", note: on ? "Good for karma, bad for your career" : "Good for karma")])
        p.mode = "medal"; p.ctx = ["m": String(m), "medal": name]
        queueP(p)
    }
    func milWin(_ p: Pending) -> Modal {
        let m = milMission(p), bonus = 4000, f = p.field!
        s.pending = nil
        editMil { $0.tours += 1; $0.log.append(.init(m: m, age: c.age, r: "Completed")) }
        c.money += bonus
        if isMil(c.job) { c.job!.perf = clamp(c.job!.perf + 15); c.job!.boost = true }
        add("mood", 8); add("stress", 8)
        write("You completed a deployment to \(milPlace(m)). Every safe square was cleared.", "+\(Fmt.money(bonus)) combat pay · +8 Mood")
        let clean = f.det == f.had
        if ch(0.35 + (clean ? 0.25 : 0)) { milMedal(clean ? "Clearance Commendation" : "Field Service Medal", m) }
        return Modal(kicker: "Military", title: "Field Cleared", body: "You completed a deployment to \(milPlace(m)). Your team walked out the way it walked in.", tone: "yes", art: "helmet",
                     rows: [["Combat Pay", Fmt.money(bonus)], ["Deployments", String(milD.tours)]])
    }
    func milDeathOdds() -> Double {
        var p: Double = 0.22
        p -= Double(c.st.health - 60) / 250
        p -= Double(c.fit - 50) / 350
        return max(0.07, min(0.45, p))
    }
    /// A mine went off. nil means it killed you.
    func milHit(_ p: Pending, _ i: Int, _ force: String? = nil) -> Modal? {
        let m = milMission(p), where_ = milPlace(m), r = rnd(), dieOdds = milDeathOdds()
        s.pending = nil
        let how = force ?? (r < dieOdds ? "die" : r < dieOdds + 0.25 ? "discharge" : "hurt")
        editMil { $0.log.append(.init(m: m, age: c.age, r: how == "die" ? "Killed in action" : "Wounded")) }
        if how == "die" { write("You stepped on a mine in \(where_)."); die("a land mine while serving in \(Game.milMissions[m][0])"); return nil }
        editMil { $0.tours += 1 }
        let loss = how == "discharge" ? ri(30, 45) : ri(18, 32)
        c.st.health = max(5, c.st.health - loss); c.fit = clamp(c.fit - ri(8, 18)); add("mood", -14); add("stress", 18)
        var card = Modal(kicker: "Military", title: "Mine!", body: "", tone: "no", art: "helmet")
        card.field = MiniField(mines: p.field?.mines ?? [], open: p.field?.open ?? [], boom: i)
        if how == "discharge" {
            let va = 14000
            editMil { $0.va = va }; endJob()
            write("You stepped on a mine in \(where_). The injuries ended your service.", "Health \(MINUS)\(loss)")
            card.body = "A mine went off under you in \(where_). You survived, but you can't serve any more. You were given a medical discharge and a disability payment of \(Fmt.money(va)) a year."
        } else {
            if isMil(c.job) { c.job!.perf = clamp(c.job!.perf - 4) }
            write("You were wounded by a mine in \(where_), and recovered.", "Health \(MINUS)\(loss)")
            card.body = "A mine went off a few steps from you in \(where_). You spent months in a military hospital, and you're cleared to go back to your unit."
        }
        milMedal("Wounded in Service Medal", m)
        return card
    }
    func milDischarge(_ why: String) { editMil { $0.dishonor = why }; endJob() }
    func milDesert() -> Modal? {
        guard let p = s.pending, p.kind == "depl", p.mode != "medal" else { return nil }
        let m = milMission(p), where_ = milPlace(m)
        s.pending = nil
        editMil { $0.log.append(.init(m: m, age: c.age, r: "Deserted")) }
        milDischarge("desertion"); add("mood", -12); add("karma", -10); write("You deserted your post in \(where_).")
        if ch(0.7) {
            startTrial("desertion", [1, 5], "Military police tracked you down two weeks after you walked away from your post.")
            return Modal(kicker: "Military", title: "Deserter", body: "You walked away from your post in \(where_). Your service is over, and the military police are coming for you.", tone: "no", art: "handcuffs")
        }
        c.record += 1; logCrime("desertion"); c.fugitive = true; c.escLeft = ri(1, 3); c.escCrime = "desertion"
        return Modal(kicker: "Military", title: "Deserter", body: "You walked away from your post in \(where_) and got out of the country's reach for now. You're a wanted deserter.", tone: "no", art: "handcuffs")
    }
    func milResolve(_ p: Pending, _ i: Int) {
        let m = milMission(p)
        if p.mode == "field" {   // only reached by the developer console and test bots: the squad finishes the field
            var q = p
            if q.field?.mines == nil { q.field?.mines = mfLay(0) }
            _ = milWin(q); return
        }
        if p.mode == "medal" {
            let name = p.ctx?["medal"] ?? "Field Service Medal"
            editMil { $0.medals.append(.init(age: c.age, n: name, c: Game.milMissions[m][0], s: ["Worn", "Pawned", "Refused"][max(0, min(2, i))])) }
            if i == 0 {
                add("mood", 6); add("charm", 2); if isMil(c.job) { c.job!.boost = true }
                write("You pinned on your \(name) and wore it with pride.", "+6 Mood"); setVerdict("Worn With Pride", "yes", kicker: "Military", art: "helmet")
            } else if i == 1 {
                let v = ri(120, 450)
                c.money += v; add("karma", -6); add("mood", -3); if isMil(c.job) { c.job!.perf = clamp(c.job!.perf - 6) }
                write("You pawned your \(name) for \(Fmt.money(v)).", "Karma down"); setVerdict("Sold for Cash", "no", kicker: "Military", art: "helmet")
            } else {
                add("karma", 5); if isMil(c.job) { c.job!.perf = clamp(c.job!.perf - 10); c.job!.boost = false }
                write("You refused the \(name). Your commanding officer didn't take it well.", isMil(c.job) ? "Karma up · performance down" : "Karma up"); setVerdict("Thanks, But No", "", kicker: "Military", art: "helmet")
            }
            return
        }
        guard isMil(c.job) else { return }
        if i == 0 { milShipOut(m); return }
        editMil { $0.log.append(.init(m: m, age: c.age, r: "Refused")) }
        if c.job!.refused == true {
            milDischarge("refusing orders"); add("mood", -10); write("You refused deployment orders a second time. You were given a bad conduct discharge.", "\(MINUS)10 Mood")
            setVerdict("Discharged", "no", kicker: "Military", art: "helmet"); return
        }
        var j = c.job!
        j.refused = true
        let down = j.level > 0
        if down { j.level -= 1; j.salary = milPay(j) }
        j.yal = 0; j.perf = clamp(j.perf - 25); c.job = j; add("mood", -8)
        write("You refused your deployment orders." + (down ? " You were reduced in rank to \(jobTitle(j))." : " It went on your record."), "\(MINUS)8 Mood")
        setVerdict("Orders Refused", "no", kicker: "Military", art: "helmet")
    }
}
