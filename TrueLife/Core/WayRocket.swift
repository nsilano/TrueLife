import Foundation

// Rockets: a few launch pads, missions from nervous customers, tests, the weather and a red button. Mirrors WAY.rocket in web/src/work.js.

public struct RocketJob: Codable, Equatable { public var id: String, n: String, pay: Double, risk: Double, need: Int, x: String, art: String, test = 0 }
public struct RocketRun: Codable, Equatable {
    /// `row` is good launches in a row, `flown` what this year's launches paid, `up` and `down` how they went, `safe` the age you're insured for, `boom` whose rocket just blew up.
    public var rep = 48, row = 0, jobs: [RocketJob] = [], flown = 0.0, up = 0, down = 0, sky = 0, used: [String] = [], board: [RocketJob] = [], safe: Int? = nil, boom: String? = nil
}
extension Business {
    var rkt: RocketRun { get { way?.rocket ?? RocketRun() } set { way?.rocket = newValue } }
}

final class BizRocket: BizWay {
    override var way: String { "rocket" }
    func skies(_ g: Game) -> [JSON] { W(g)["sky"].array }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) { b.rkt = RocketRun(); b.rkt.board = offer(g, b) }
    func pads(_ b: Business) -> Int { 1 + gear(b, "pad") }
    func usedPads(_ b: Business) -> Int { b.rkt.jobs.count + b.rkt.up + b.rkt.down }
    func offer(_ g: Game, _ b: Business) -> [RocketJob] {
        var L: [RocketJob] = []
        while L.count < 4, let x = g.pick(D(g)["who"].array.filter { w in !L.contains { $0.n == w[0].string } && !b.rkt.used.contains(w[0].string) }) {
            L.append(RocketJob(id: g.uid6(), n: x[0].string, pay: Double(jsRound(x[1].double * Double(g.ri(90,112)))) / 100, risk: x[2].double, need: x[3].int, x: x[4].string, art: x[5].string))
        }
        return L
    }
    /// The chance that it works.
    func odds(_ g: Game, _ b: Business, risk: Double, test: Int) -> Double {
        let kit: Double = 0.73 + gearD(b, "eng") * 0.05 + gearD(b, "tank") * 0.035 + gearD(b, "comp") * 0.035 + Double(test) * 0.07 - risk + skies(g)[b.rkt.sky][1].double
        let crew: Double = (g.cineCrew(b, "Engineer") - 55) / 350 + (g.cineCrew(b, "Welder") - 55) / 700
        return max(0.08, min(0.985, kit + crew + Double(g.bizBrain(b) - 24) / 700 + Double(g.bizUp(b) - 55) / 500))
    }
    func odds(_ g: Game, _ b: Business, _ j: RocketJob) -> Double { odds(g, b, risk: j.risk, test: j.test) }
    func bang(_ g: Game, _ b: Business) -> Int { jsRound(g.bizK(b) * (b.rkt.safe == g.c.age ? 0.012 : 0.045)) }
    @discardableResult func launch(_ g: Game, _ b: inout Business, _ j: RocketJob, _ quiet: Bool) -> Bool {
        let good = g.ch(odds(g, b, j)); var p = b.rkt; p.jobs.removeAll { $0.id == j.id }; p.used = Array((p.used + [j.n]).suffix(6))
        if good { p.flown += j.pay; p.up += 1; p.row += 1; p.rep = clamp(p.rep + 4 + jsRound(j.risk * 12) + (p.row % 5 == 0 ? 4 : 0)) }
        else { p.down += 1; p.row = 0; p.rep = clamp(p.rep - 13); b.capital -= bang(g, b); if quiet { p.boom = j.n } }
        b.rkt = p; return good
    }
    /// Everything still on the pad goes up when the year ends, so a real year hands the company back as it is afterwards.
    override func sum(_ g: Game, _ b0: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        var b = b0, up = b.rkt.flown
        if luck { for j in b.rkt.jobs { launch(g, &b, j, true) }; up = b.rkt.flown; b.rkt.jobs = [] }
        else { up += b.rkt.jobs.reduce(0.0) { $0 + $1.pay * odds(g, b, $1) } + (b.way?.boss == true && b.rkt.jobs.isEmpty && b.rkt.flown == 0 ? 0.62 : 0) }
        let p = b.rkt, P = pool(g, b, M), rev: Double = P * 1.1 * (0.34 + 0.66 * pow(up / 1.15, 0.6)) * (1 + Double(p.rep - 50) / 320), n = luck ? p.up + p.down : max(1, usedPads(b))
        return WaySum(rev: rev, cogs: rev * 0.17 + P * 0.11 * Double(n), rows: [["Launches", luck ? "\(p.up) up" + (p.down > 0 ? " · \(p.down) back down, in pieces" : "") : "?"]], after: b)
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: inout WaySum, _ rows: inout [[String]]) -> Double {
        if let x = y.after { b.rkt = x.rkt; b.capital = x.capital }
        var p = b.rkt; let w: Double = Double(p.rep - 52) / 7 + Double(p.up) * 1.5 - Double(p.down) * 3
        p.flown = 0; p.up = 0; p.down = 0; p.sky = g.pick([0, 0, 1, 2]) ?? 0; p.rep = clamp(jsRound(Double(p.rep) + Double(50 - p.rep) * 0.04)); b.rkt = p; b.rkt.board = offer(g, b); return w
    }
    override func manage(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        let p = b.rkt
        if p.jobs.isEmpty && p.flown == 0, let j = p.board.filter({ $0.need <= p.rep }).top({ odds(g, b, $0) * $0.pay.squareRoot() }) ?? p.board.top({ -Double($0.need) }) { b.rkt.board.removeAll { $0.id == j.id }; b.rkt.sky = min(p.sky, 1); b.rkt.jobs.append(j) }
        if b.run == true || g.c.prison != nil { b.rkt.boom = nil }
    }
    override func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [("Reputation", b.way?.rocket?.rep)] }
    override func nudge(_ b: inout Business, _ n: Int) { b.rkt.rep = clamp(b.rkt.rep + n) }
    override func moreWords(_ g: Game, _ b: Business) -> [String: String] { ["client": b.rkt.boom ?? b.rkt.jobs.first?.n ?? "The Weather Office", "rocket": D(g)["names"][min(3, gear(b, "eng"))].string] }
    override func also(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) {
        if e["sky"].bool { b.rkt.sky = 0 }; if e["test"].bool { for i in b.rkt.jobs.indices { b.rkt.jobs[i].test = min(2, b.rkt.jobs[i].test + 1) } }; if e["streak"].bool { b.rkt.row += 2 }
    }
    override func first(_ g: Game) -> Bool { guard g.c.biz?.rkt.boom != nil else { return false }; let ok = show(g, 0); g.c.biz?.rkt.boom = nil; return ok }
    func talk(_ g: Game, _ b: Business, _ q: RocketJob) -> Double { max(0.05, min(0.8, 0.5 - Double(q.need - b.rkt.rep) / 60 + Double(g.bizStat(b, "charm") - 50) / 160)) }
    /// What a year of insurance costs. Better rockets are cheaper to insure.
    func cover(_ g: Game, _ b: Business) -> Int { let bad: Double = 1 - min(0.95, odds(g, b, risk: 0.05, test: 0)); return jsRound(g.bizK(b) * (0.007 + bad * 0.03) * Double(pads(b))) }

    override func rows(_ g: Game, _ b: Business) -> [Block] {
        let p = b.rkt, full = usedPads(b) >= pads(b), sky = skies(g)[p.sky], a = sky[2].string, safe = p.safe == g.c.age; var L: [Block] = [.section("On the pad")]
        for j in p.jobs { L.append(row("job|" + j.id, j.n, (j.test > 0 ? "Tested · " : "Not tested · ") + "chance it works", "rocket", j.art, bar: jsRound(odds(g, b, j) * 100))) }
        L.append(go("board", "Find a Mission…", full ? "Every launch pad is used this year" : "\(p.board.count) people want something in space", "people", "globe", off: full))
        L.append(row("sky", "The Sky", sky[0].string + (p.sky > 0 ? " · you could wait" : " · a good day for it"), "sun", a == "weather" ? "storm" : a)); L.append(.section("The company"))
        let rep = p.rep >= 78 ? "Countries call you" : p.rep >= 55 ? "People trust you with their satellites" : p.rep >= 35 ? "People ask to see the insurance" : "People watch from very far away"
        return L + [row("rep", "Reputation", rep, "star", "verified_badge", bar: p.rep), row("row", "In a Row", p.row > 0 ? "\(p.row) good launch\(p.row > 1 ? "es" : "") without a bang" : "The last one went bang", "spark", "medal_gold"),
            row("safe", "Insurance", safe ? "Covered this year" : "Bangs are expensive", "shield", "police_shield", off: safe)]
    }
    override func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        guard id == "board" else { return nil }
        let p = b.rkt
        return GamePage("Find a Mission", [.card(nil, [.fact("Launch pads used", "\(usedPads(b)) of \(pads(b))"), .quiet("The bar is the chance it works today, before any tests.")])] + p.board.map { j in
            row("bid|" + j.id, j.n, (j.pay >= 1.7 ? "Pays a fortune" : j.pay >= 1.05 ? "Pays well" : j.pay >= 0.7 ? "Pays all right" : "Pays a little") + (j.need > p.rep ? " · wants a bigger name" : ""), "rocket", j.art, bar: jsRound(odds(g, b, j) * 100)) })
    }
    override func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? {
        let p = b.rkt, K = g.bizK(b), full = usedPads(b) >= pads(b), S = skies(g), safe = p.safe == g.c.age, i = p.jobs.firstIndex { $0.id == a }
        switch op {
        case "bid", "bidDo", "bidAsk":
            guard let q = p.board.first(where: { $0.id == a }) else { return g.bizNo("They've gone with somebody else.") }
            if op == "bid" {
                return g.bizAsk(q.n, q.x, [("Pays", pct(q.pay) + " of a normal mission"), ("Chance it works", pct(odds(g, b, q))), ("They want a reputation of", "\(q.need) · you have \(p.rep)")],
                    full ? [back] : [q.need <= p.rep ? ("Take the mission", "pl_bidDo|" + a) : ("Talk them into it · \(pct(talk(g, b, q)))", "pl_bidAsk|" + a), no], warn: full ? "Every launch pad is used this year." : "", art: art(q.art))
            }
            if full { return g.bizNo("Every launch pad is used this year.") }
            if op == "bidDo" && q.need > p.rep { return g.bizNo("They want a bigger name.") }
            b.rkt.board.removeAll { $0.id == a }; if op == "bidAsk" && !g.ch(talk(g, b, q)) { return g.bizNo("They looked at the hole in your parking lot. They said they'd call.") }
            b.rkt.jobs.append(q); return g.bizDone("You have a mission", q.n + " is on the pad. Test it, wait for better weather, or press the button.")
        case "job":
            guard let i else { return g.bizNo("It's already gone up. Or somewhere.") }
            let j = p.jobs[i], o = odds(g, b, j)
            return g.bizAsk(j.n, g.pickS(["The button is red. It has a small sign: \"not yet\".", "Somebody has drawn a smile on the nose.", "The engineers have stopped talking to each other. That's good, they say."]), [("Chance it works", pct(o)), ("The sky", S[p.sky][0].string), ("If it works", pct(j.pay) + " of a normal mission"), ("If it doesn't", Fmt.money(bang(g, b)) + ", reputation −13")],
                [("Press the button", "pl_go|" + a)] + (j.test >= 2 ? [] : [("Test the engine · \(Fmt.money(jsRound(K * 0.014)))", "pl_test|" + a)]) + (p.sky > 0 && g.yrCount("bizwait") == 0 ? [("Wait for better weather", "pl_wait|" + a)] : []) + [back], meters: [("Chance", jsRound(o * 100))], warn: o < 0.6 ? "The neighbors have gone on vacation. All of them." : "")
        case "test":
            guard let i else { return g.bizNo("There's nothing to test.") }
            if p.jobs[i].test >= 2 { return g.bizNo("If you test it any more, there'll be nothing left to launch.") }
            if let r = buy(g, &b, jsRound(K * 0.014)) { return r }
            b.rkt.jobs[i].test += 1; let ok = g.ch(0.7), say = g.pickS(["It roared for nine seconds. The coffee machine is broken.", "They found a wrench inside. It isn't theirs.", "Something came loose. Better today than tomorrow."])
            return g.bizDone(ok ? "A good test" : "A very useful fire", say + " The chance it works is now \(pct(odds(g, b, b.rkt.jobs[i]))).")
        case "wait":
            if p.sky == 0 || g.yrCount("bizwait") > 0 { return g.bizNo("This is as good as it gets this year.") }
            g.yrBump("bizwait"); let n = g.ch(0.62) ? 0 : g.ch(0.5) ? 1 : 2; b.rkt.sky = n; g.bizBrand(&b, -1)
            return n > 0 ? g.bizNo("You waited nine days. It's \(low(S[n][0].string)). The TV crew has eaten everything. Brand −1.") : g.bizDone("Blue sky", "Nine days later, there isn't a cloud. The astronaut has finished two puzzles. Brand −1.")
        case "go":
            guard let i else { return g.bizNo("It's already gone up. Or somewhere.") }
            if launch(g, &b, p.jobs[i], false) {
                g.bizBrand(&b, 5); g.add("mood", 5); if b.rkt.rep >= 70 { _ = g.publicFameChange(1) }
                let n = b.staff.first?.name.components(separatedBy: " ").first ?? "The engineer", say = g.pickS(["Three, two, one. The whole room held hands. It's a tiny star now.", "It went up like it had somewhere to be.", "{n} hugged a cable. {n} hugged everybody."]).replacingOccurrences(of: "{n}", with: n)
                return g.bizDone("It works!", say + " That's \(b.rkt.row) in a row. Reputation \(b.rkt.rep)/100, brand +5.")
            }
            g.bizBrand(&b, -6); g.add("mood", -6)
            return g.bizNo(g.pickS(["It went up, looked around, and came back.", "\"An unplanned early finish,\" said the man on TV.", "There's a new pond behind the launch pad. It's very round."]) + " Nobody was hurt. It cost \(Fmt.money(bang(g, b))). Reputation −13, brand −6.")
        case "sky":
            return g.bizAsk("The sky", "You can't pay it. People have tried.", [("Now", S[p.sky][0].string), ("For the launch", p.sky == 0 ? "+5% chance" : p.sky == 1 ? "−5% chance" : "−17% chance"), ("Waiting", "Once a year, from the mission itself")], [back])
        case "rep":
            return g.bizAsk("Reputation", "It takes nine good launches to build, and one very loud one to lose.", [("What helps", "Launches that work, hard ones most"), ("What it does", "Better missions, better pay")], [back], meters: [("Reputation", p.rep)])
        case "row":
            return g.bizAsk("In a row", "Every fifth good launch in a row, people notice.", [("Now", "\(p.row)"), ("Next party", "\(5 - p.row % 5) more")], [back])
        case "safe", "safeDo":
            if safe { return g.bizNo("You're covered this year.") }
            let n = cover(g, b)
            if op == "safe" { return g.bizAsk("Insurance", "A small man with a big folder. He's afraid of fire.", [("Without it", Fmt.money(jsRound(K * 0.045)) + " for every bang"), ("With it", Fmt.money(jsRound(K * 0.012))), ("Cost this year", Fmt.money(n))], [("Sign", "pl_safeDo"), no]) }
            if let r = buy(g, &b, n) { return r }
            b.rkt.safe = g.c.age; return g.bizDone("Covered", "He shook your hand and moved his car.")
        default: return nil
        }
    }
    override func tip(_ g: Game, _ b: Business) -> String {
        if let j = b.rkt.jobs.first {
            if j.test == 0 { return "Test \(j.n) before you press anything." }
            if b.rkt.sky == 2 { return "The sky is awful. Wait." }
            if odds(g, b, j) >= 0.85 { return j.n + " is ready. Press the button." }
        } else if usedPads(b) < pads(b) { return "There's an empty launch pad. Find a mission." }
        if gear(b, "eng") < 2 { return "Better engines. Everything else is decoration." }
        return pads(b) < 3 ? "Build another launch pad. You can only launch once from each." : "Stay careful. You're one bang away from being a joke."
    }
    override func test(_ g: Game, _ b: inout Business, _ k: String) -> String {
        switch k {
        case "sure": for x in ["eng", "tank", "comp"] { b.way?.gear[x] = 3 }; b.rkt.sky = 0; return "It can't go wrong. It can."
        case "boom": b.rkt.boom = "The Weather Office"; alarm(g, &b); return "Bang."
        case "rep": b.rkt.rep = 96; return "Countries call you."
        case "sky": b.rkt.sky = 2; return "It's awful out there."
        default: return "That isn't available."
        }
    }
}
