import Foundation

// Construction, cleaning, security and paper: bid on jobs, do what you promised, and don't promise too much. Mirrors WAY.jobs in web/src/work.js.

/// A job you can bid on. `f` is the fair pay a year (1 is an ordinary company's sales), `riv` how many others want it.
public struct JobOffer: Codable, Equatable { public var id: String, t: String, x: String, who: String, need: Int, yrs: Int, f: Double, riv: Int }
/// A job you have. `glad` is how happy the client is.
public struct JobDeal: Codable, Equatable { public var id: String, t: String, x: String, who: String, need: Int, left: Int, f: Double, glad = 60, late = false }
public struct JobsRun: Codable, Equatable {
    public var crews = 3, rep = 42, pace = 1, jobs: [JobDeal] = [], pool: [JobOffer] = []
    /// The client who is about to call, and the one a prompt is about.
    public var mad: String? = nil, star: String? = nil
}
extension Business {
    var job: JobsRun { get { way?.jobs ?? JobsRun() } set { way?.jobs = newValue } }
}

final class BizJobs: BizWay {
    override var way: String { "jobs" }
    /// One-time jobs like a building, instead of contracts that can be signed again.
    func once(_ g: Game) -> Bool { D(g)["once"].bool }
    func paces(_ g: Game) -> [JSON] { W(g)["pace"].array }
    func bids(_ g: Game) -> [JSON] { W(g)["bid"].array }
    func x1000(_ v: Double) -> Double { Double(jsRound(v * 1000)) / 1000 }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) {
        b.job = JobsRun(); b.job.pool = market(g, b)
        for x in b.job.pool.prefix(2) where load(b) + x.need <= 3 { b.job.jobs.append(sign(x, 1)) }
        let mine = b.job.jobs.map { $0.id }; b.job.pool.removeAll { mine.contains($0.id) }
    }
    func market(_ g: Game, _ b: Business) -> [JobOffer] {
        let D = D(g), once = once(g), most = max(1, min(4, 1 + Int(Double(b.job.crews) / 2.5))), J = D["jobs"].array; var L: [JobOffer] = []
        while L.count < (once ? 7 : 5) {
            guard let x = g.pick(J.filter { q in !L.contains { $0.t == q[0].string } }) else { break }
            let need = L.isEmpty ? 1 : g.ri(1, most), yrs = once ? min(3, max(1, need - g.ri(0,1))) : g.ri(2,4)
            let f: Double = (once ? 0.34 : 0.27) * Double(need) * (1 + Double(need - 1) * 0.05) * Double(g.ri(84,122)) / 100
            L.append(JobOffer(id: g.uid6(), t: x[0].string, x: x[1].string, who: g.pickS(D["who"].strings), need: need, yrs: yrs, f: x1000(f), riv: g.ri(1,5)))
        }
        return L.ranked { -Double($0.need) }
    }
    func sign(_ x: JobOffer, _ m: Double) -> JobDeal { JobDeal(id: x.id, t: x.t, x: x.x, who: x.who, need: x.need, left: x.yrs, f: x1000(x.f * m)) }
    func load(_ b: Business) -> Int { b.job.jobs.reduce(0) { $0 + $1.need } }
    /// How many crews' worth of work gets done in a year.
    func able(_ g: Game, _ b: Business) -> Double { Double(b.job.crews) * paces(g)[b.job.pace][1].double * (1 + gearD(b, "kit") * 0.07) }
    func odds(_ g: Game, _ b: Business, _ x: JobOffer, _ i: Int) -> Double {
        let n: Double = 0.56 + bids(g)[i][2].double + Double(b.job.rep - 42) / 140 - Double(x.riv - 2) * 0.05 - Double(x.need - 1) * 0.04
        return max(0.04, min(0.95, n + Double(g.c.st.charm - 50) / 500 + Double(b.brand ?? 0) / 400 + Double(g.bizBrain(b) - 24) / 500))
    }
    /// The chance that a job runs late.
    func risk(_ g: Game, _ b: Business) -> Double { max(0.03, min(0.92, (Double(load(b)) / able(g, b) - 1) * 1.5 + 0.08 - Double(g.bizUp(b) - 55) / 400 - (b.job.pace == 0 ? 0.05 : 0))) }
    func cash(_ g: Game, _ b: Business, _ f: Double) -> Int { jsRound(pool(g, b, g.bizMarket()) * f * 1.1) }
    override func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        let p = b.job, r = risk(g, b), late = p.jobs.filter { _ in luck && g.ch(r) }.map { $0.id }
        let all: Double = p.jobs.reduce(0.0) { $0 + $1.f * (late.contains($1.id) ? 0.62 : 1) } + Double(max(0, p.crews - load(b))) * 0.075
        let rev: Double = pool(g, b, M) * 1.05 * pow(all / 0.72, 0.64), n = p.jobs.count
        return WaySum(rev: rev, cogs: rev * (0.2 - gearD(b, "buy") * 0.015) + g.bizK(b) * 0.024 * Double(max(0, p.crews - 1)), rows: [["Jobs", n == 0 ? "Only odd jobs" : "\(n)" + (late.isEmpty ? " · all on time" : " · \(late.count) ran late")]], late: late)
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: inout WaySum, _ rows: inout [[String]]) -> Double {
        let once = once(g), P = paces(g)[b.job.pace]; var p = b.job, word = 0.0
        for i in p.jobs.indices {
            var j = p.jobs[i]; j.late = y.late.contains(j.id)
            if j.late { j.glad = clamp(j.glad - g.ri(18,30)); p.rep = clamp(p.rep - 5); word -= 3; if once && g.ch(0.5) { j.left += 1 } }
            else { j.glad = clamp(jsRound(Double(j.glad + g.ri(5,14) + P[3].int * 2) + Double(g.bizUp(b) - 55) / 12)); p.rep = clamp(jsRound(Double(p.rep) + 1.5 + Double(j.need) * 0.6)); word += 1.5 }
            j.left -= 1; p.jobs[i] = j
        }
        if let bad = p.jobs.filter({ $0.late && $0.left > 0 }).top({ $0.f }), g.ch(0.55) { p.mad = bad.id }
        for i in p.jobs.indices where p.jobs[i].left <= 0 {
            if !once && p.jobs[i].glad >= 62 { p.jobs[i].left = g.ri(2,3); p.jobs[i].f = x1000(p.jobs[i].f * 1.03); rows.append(["Signed again", p.jobs[i].t]) } else { rows.append([once ? "Finished" : "Contract over", p.jobs[i].t]) }
        }
        p.jobs.removeAll { $0.left <= 0 }; p.rep = clamp(jsRound(Double(p.rep) + Double(45 - p.rep) * 0.04 + P[3].double * 0.5))
        if P[2].int != 0 { b.up = clamp(g.bizUp(b) + min(0, P[2].int)) }
        b.job = p; b.job.pool = market(g, b); return word
    }
    override func manage(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        for x in b.job.pool where load(b) + x.need <= b.job.crews { b.job.pool.removeAll { $0.id == x.id }; if g.ch(odds(g, b, x, 1)) { b.job.jobs.append(sign(x, 0.96)) } }
    }
    override func assets(_ g: Game, _ b: Business) -> Int { jsRound(b.job.jobs.reduce(0.0) { $0 + $1.f * Double(max(0, $1.left - 1)) } * g.bizK(b) * 0.12) }
    override func moreOpen(_ g: Game, _ b: Business) -> Double { 0.045 * Double(max(0, b.job.crews - 3)) }
    override func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [("Good name", b.way?.jobs?.rep)] }
    override func nudge(_ b: inout Business, _ n: Int) { b.job.rep = clamp(b.job.rep + n) }
    override func moreWords(_ g: Game, _ b: Business) -> [String: String] { let p = b.job, j = p.jobs.first { $0.id == p.star } ?? p.jobs.first; return ["job": j?.t ?? "your next job", "client": j?.who ?? "The client", "jid": j?.id ?? ""] }
    override func also(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) {
        guard let i = b.job.jobs.firstIndex(where: { $0.id == w["jid"] }) else { return }
        if e["happy"].bool { b.job.jobs[i].glad = clamp(b.job.jobs[i].glad + 30) }; if e["angry"].bool { b.job.jobs[i].glad = clamp(b.job.jobs[i].glad - 25) }; if e["quit"].bool { b.job.jobs.remove(at: i) }
    }
    override func first(_ g: Game) -> Bool {
        guard let b = g.c.biz, let id = b.job.mad else { return false }
        g.c.biz?.job.mad = nil; guard b.job.jobs.contains(where: { $0.id == id }) else { return false }
        g.c.biz?.job.star = id; let ok = show(g, 0); g.c.biz?.job.star = nil; return ok
    }
    func crews(_ n: Int) -> String { "\(n) crew\(s(n))" }

    override func rows(_ g: Game, _ b: Business) -> [Block] {
        let p = b.job, D = D(g), l = load(b), able = Double(jsRound(able(g, b) * 10)) / 10; var L: [Block] = [.section("Jobs you have")]
        for j in p.jobs { L.append(row("job|" + j.id, j.t, "\(crews(j.need)) · \(j.left > 1 ? "\(j.left) years left" : "last year") · happy", "doc", D["art"].string, bar: j.glad)) }
        if p.jobs.isEmpty { L.append(.card(nil, [.text("Nothing signed. The crews are playing cards.")])) }
        return L + [go("bids", "Jobs to Bid On", "\(p.pool.count) this year", "people", "contract_offer"), .section("The crews"),
            row("crew", "Hire Another Crew", "\(l) of \(num(able)) crews busy" + (Double(l) > able ? " · too much promised" : ""), "people", D["crewArt"].stringOpt ?? "hardhat", bar: min(100, jsRound(Double(l) / able * 100)), off: p.crews >= 14),
            row("pace", "How Fast You Work", "\(paces(g)[p.pace][0].string) · \(pct(risk(g, b))) chance a job runs late", "bolt", "fleet_target"),
            row("rep", "Your Good Name", p.rep >= 75 ? "They call you first" : p.rep >= 50 ? "They call you back" : p.rep >= 30 ? "They ask for references" : "They ask for a deposit", "star", "handshake", bar: p.rep)]
    }
    override func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        guard id == "bids" else { return nil }
        let p = b.job, one = { (x: Double) in self.num(Double(jsRound(x * 10)) / 10) }, a = D(g)["art"].string
        let L = p.pool.map { x in row("bid|" + x.id, x.t, "\(crews(x.need)) · \(years(x.yrs)) · \(x.riv) rival\(s(x.riv)) · \(Fmt.money(cash(g, b, x.f)))", "doc", a) }
        return GamePage("Jobs to Bid On", [.card(nil, [.fact("Crews free", "\(one(max(0, able(g, b) - Double(load(b))))) of \(one(able(g, b)))"), .quiet("One bid for each job. If you promise more than your crews can do, something will be late.")])] + (L.isEmpty ? [.card(nil, [.text("You've bid on everything.")])] : L))
    }
    override func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? {
        let p = b.job, K = g.bizK(b), B = bids(g), P = paces(g)
        switch op {
        case "bid", "bidDo":
            guard let x = p.pool.first(where: { $0.id == a }) else { return g.bizNo("Someone else got it.") }
            if op == "bid" {
                return g.bizAsk(x.t, x.x, [("Client", x.who), ("Needs", "\(crews(x.need)) for \(years(x.yrs))"), ("Fair price", "About \(Fmt.money(cash(g, b, x.f))) a year"), ("Rivals", "\(x.riv)")], [("Send the bid", "pl_bidDo|" + x.id), no],
                    forms: [FormPick("Your bid", B.enumerated().map { i, q in "\(q[0].string) · \(Fmt.money(cash(g, b, x.f * q[1].double))) · \(pct(odds(g, b, x, i)))" }, val: 1)], warn: Double(load(b) + x.need) > able(g, b) ? "You don't have enough free crews for this one." : "")
            }
            let i = max(0, min(3, v.first ?? 1)), ok = g.ch(odds(g, b, x, i)); b.job.pool.removeAll { $0.id == x.id }
            if !ok { return g.bizNo(g.pickS(["It went to somebody's brother-in-law.", "\"Yours was the best one,\" they said, and picked another.", "They chose the bid written on a napkin. It was a very cheap napkin."])) }
            b.job.jobs.append(sign(x, B[i][1].double))
            return g.bizDone("You got it", "\(x.t) is yours for \(years(x.yrs)), at \(Fmt.money(cash(g, b, x.f * B[i][1].double))) a year." + (Double(load(b)) > able(g, b) ? " You don't have the crews for it yet." : ""))
        case "job", "lunch", "quit", "quitDo":
            let done = g.yrCount("bizcare" + a) > 0, i = p.jobs.firstIndex { $0.id == a }, lunch = "One lunch a year. They're watching their weight."
            guard let i else { return g.bizNo(op == "lunch" ? lunch : "That job is over.") }
            let j = p.jobs[i], fine = jsRound(pool(g, b, g.bizMarket()) * j.f * 1.1 * 0.3), n = jsRound(K * 0.003)
            if op == "job" {
                var L = [("Client", j.who), ("Pays about", Fmt.money(cash(g, b, j.f)) + " a year"), ("Needs", crews(j.need)), ("Time left", years(j.left))]; if j.late { L.append(("Last year", "It ran late")) }
                return g.bizAsk(j.t, j.x, L, (done ? [] : [("Take them to lunch · \(Fmt.money(n))", "pl_lunch|" + a)]) + [("Walk away from it", "pl_quit|" + a), back], meters: [("How happy they are", j.glad)])
            }
            if op == "lunch" {
                if done { return g.bizNo(lunch) }
                if let r = buy(g, &b, n) { return r }
                g.yrBump("bizcare" + a); let up = 8 + jsRound(Double(g.c.st.charm) / 10); b.job.jobs[i].glad = clamp(j.glad + up)
                return g.bizDone("A long lunch", g.pickS(["They talked about their boat. You nodded at the right times.", "You both had the soup. A bond was formed.", "They showed you four hundred photos of a dog. It's a good dog."]) + " Happiness +\(up).")
            }
            if op == "quit" { return g.bizAsk("Walk away?", "It frees the crews. It also gets around.", [("Fine", Fmt.money(fine)), ("Good name", "−9")], [("Walk away", "pl_quitDo|" + a), ("Stay", "cancel")]) }
            b.capital -= fine; b.job.rep = clamp(p.rep - 9); b.job.jobs.remove(at: i); return g.bizDone("You left", "You paid \(Fmt.money(fine)) and drove away without looking back. One of your ladders is still there. Good name −9.")
        case "crew", "crewDo":
            let n = jsRound(K * 0.05); if p.crews >= 14 { return g.bizNo("You can't find any more people who get up at five.") }
            if op == "crew" { return g.bizAsk("Hire another crew", D(g)["crew"].stringOpt ?? "Six people, a van and strong opinions about lunch.", [("Crews now", "\(p.crews)"), ("To set up", Fmt.money(n)), ("Every year", Fmt.money(jsRound(K * 0.024))), bank(b)], [("Hire them", "pl_crewDo")] + (p.crews > 1 ? [("Let a crew go", "pl_crewOff")] : []) + [no]) }
            if let r = pay(g, &b, n) { return r }
            b.job.crews += 1; return g.bizDone("One more crew", "You have \(p.crews + 1) crews. The van smells of fries already.")
        case "crewOff":
            if p.crews < 2 { return g.bizNo("Somebody has to do the work.") }
            b.job.crews -= 1; for i in b.staff.indices { b.staff[i].morale = clamp(b.staff[i].morale - 4) }
            return g.bizDone("One crew less", "They took it well. They also took the good drill. Morale −4.")
        case "pace":
            let care = g.bizSect(id).gauge.lowercased()
            return g.bizAsk("How fast you work", "Fast work fits more jobs into a year, and more accidents.", P.map { ($0[0].string, $0[1].double == 1 ? "Normal" : $0[1].double > 1 ? "30% more work, \(care) −14" : "12% less work, happier clients") }, [("That's the pace", "pl_paceDo"), no], meters: [("Chance a job runs late", jsRound(risk(g, b) * 100))], forms: [FormPick("From now on", P.map { $0[0].string }, val: p.pace)])
        case "paceDo":
            let n = max(0, min(2, v.first ?? p.pace)); if n == p.pace { return g.bizNo("Same pace as before.") }
            b.job.pace = n; return g.bizDone(P[n][0].string, n == 2 ? "Everyone is running. One of them is running away." : n == 0 ? "They now measure everything twice, including lunch." : "A sensible pace. Suspiciously sensible.")
        case "rep":
            return g.bizAsk("Your good name", "Finish on time and it grows. It wins you jobs at better prices, and bigger ones.", [("Good for bids", "+\(max(0, jsRound(Double(p.rep - 42) / 1.4)))%"), ("Jobs you have", "\(p.jobs.count)")], [back], meters: [("Good name", p.rep)])
        default: return nil
        }
    }
    override func tip(_ g: Game, _ b: Business) -> String {
        let p = b.job, l = Double(load(b)), able = able(g, b)
        if l > able { return "You promised more than you can do. Hire a crew, work faster or walk away from something." }
        if l <= able - 1 { return p.pool.isEmpty ? "Crews without work still cost money." : "You have crews doing nothing. Bid on something, even low." }
        if p.rep >= 65 { return "Your name is good. Start bidding high." }
        return p.pace == 2 ? "Rushing will catch up with you. It always does." : "Finish what you have, on time. Then hire another crew."
    }
    override func test(_ g: Game, _ b: inout Business, _ k: String) -> String {
        switch k {
        case "win": b.job.jobs += b.job.pool.map { sign($0, 1.2) }; b.job.pool = []; b.job.crews = max(b.job.crews, load(b)); return "\(b.job.jobs.count) jobs, and enough crews."
        case "mad": if b.job.jobs.isEmpty { if b.job.pool.isEmpty { b.job.pool = market(g, b) }; b.job.jobs.append(sign(b.job.pool[0], 1)) }; b.job.mad = b.job.jobs[0].id; alarm(g, &b); return "They want a word."
        case "name": b.job.rep = 97; return "Good name 97."
        case "pool": b.job.pool = market(g, b); return "Five new ones."
        default: return "That isn't available."
        }
    }
}
