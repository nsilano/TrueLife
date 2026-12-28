import Foundation

// Fashion, shoes, glasses, jewelry and watches: one collection a year, a show, and the choice between rare and everywhere. Mirrors WAY.runway in web/src/work.js.

/// `t` is the idea, `m` what it's made of, `r` how many are made, `hit` how good it is.
public struct RunwayLook: Codable, Equatable { public var t: String, m: Int, r: Int, n: String, hit: Int }
public struct RunwayClassic: Codable, Equatable { public var n: String, t: String, hit: Int }
public struct RunwayRun: Codable, Equatable {
    public var now: String, next: String, old: String? = nil, fame = 38, cur: RunwayLook, past: [RunwayClassic] = [], made = true, face: RecipeFace? = nil, faces: [RecipeFace] = []
}
extension Business {
    var rwy: RunwayRun { get { way?.runway ?? RunwayRun(now: "", next: "", cur: RunwayLook(t: "", m: 1, r: 2, n: "", hit: 50)) } set { way?.runway = newValue } }
}

final class BizRunway: BizWay {
    override var way: String { "runway" }
    func themes(_ g: Game) -> JSON { D(g)["themes"] }
    func runs(_ g: Game) -> [JSON] { W(g)["run"].array }
    override func starts(_ g: Game) -> (String, [String])? { ("Your first collection", themes(g).values.map { $0["n"].string }) }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) {
        let T = themes(g).keys, k = T[safeIdx: kind], now = k != nil && g.ch(0.5) ? k! : g.pickS(T)
        b.rwy = RunwayRun(now: now, next: g.pickS(T.filter { $0 != now }), cur: RunwayLook(t: k ?? T[0], m: 1, r: 2, n: g.pickS(D(g)["names"].strings), hit: 55), faces: faces(g))
    }
    func hope(_ g: Game, _ b: Business, _ x: RunwayLook) -> Int {
        let p = b.rwy, idea = x.t == p.now ? 34.0 : x.t == p.next ? 26 : x.t == p.old ? -4 : 10
        let n: Double = 18 + idea + Double(x.m) * 7.5 + g.cineCrew(b, D(g)["maker"].string) * 0.2; return clamp(jsRound(n + gearD(b, "studio") * 4 + Double(g.bizBrain(b) - 24) * 0.06))
    }
    /// What a piece is worth depends on how rare it is and how much people look up to you.
    func sell(_ g: Game, _ b: Business, _ r: Int) -> Double { let x = runs(g)[r]; return x[1].double * (x[2].double + Double(b.rwy.fame) / 100 * x[3].double) }
    override func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        let p = b.rwy, c = p.cur, K = g.bizK(b), good: Double = (0.42 + Double(c.hit) / 100) * sell(g, b, c.r) * (0.92 + Double(c.m) * 0.05)
        let more: Double = (1 + Double(p.face?.pull ?? 0) / 100) * (1 + Double(p.past.count) * 0.05) * (1 + gearD(b, "shop") * 0.04) * (luck ? Double(g.ri(90,110)) / 100 : 1)
        let rev: Double = pool(g, b, M) * 1.18 * pow(good, 0.72) * more, make: Double = 0.24 + Double(c.m) * 0.045 + (c.r == 3 ? 0.03 : 0)
        return WaySum(rev: rev, cogs: rev * make + K * (p.face?.fee ?? 0), rows: [[c.n, c.hit >= 85 ? "A sensation" : c.hit >= 65 ? "People loved it" : c.hit >= 45 ? "It did fine" : "Nobody wore it"]])
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: inout WaySum, _ rows: inout [[String]]) -> Double {
        let T = themes(g).keys; var p = b.rwy; let c = p.cur
        p.fame = clamp(jsRound(Double(p.fame) * 0.9 + 3 + runs(g)[c.r][4].double + Double(c.hit - 50) / 6 + (p.face != nil ? 1 : 0)))
        if c.hit >= 80 && !p.past.contains(where: { $0.n == c.n }) { p.past = Array(([RunwayClassic(n: c.n, t: c.t, hit: c.hit)] + p.past).prefix(4)); rows.append(["A classic is born", c.n + " will sell for years"]) }
        rows.append(["Status", "\(p.fame)/100"]); p.old = p.now; p.now = g.ch(0.78) ? p.next : g.pickS(T); p.next = g.pickS(T.filter { $0 != p.now }); p.cur.hit = clamp(c.hit - 28); p.made = false
        if var f = p.face { f.left -= 1; p.face = f; if f.left <= 0 { rows.append(["Contract over", f.who + " has moved on"]); p.face = nil } }
        p.faces = faces(g); b.rwy = p; return Double(c.hit - 52) / 7 + (c.r == 3 ? -2 : 0)
    }
    override func manage(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        let p = b.rwy; if p.made { return }
        var x = RunwayLook(t: g.ch(0.45) ? p.now : g.pickS(themes(g).keys), m: 1, r: 2, n: fresh(g, D(g)["names"].strings, [p.cur.n]), hit: 0)
        x.hit = clamp(hope(g, b, x) + g.ri(-12,8)); b.rwy.cur = x; b.rwy.made = true
    }
    override func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [("Status", b.way?.runway?.fame)] }
    override func nudge(_ b: inout Business, _ n: Int) { b.rwy.fame = clamp(b.rwy.fame + n) }
    override func moreWords(_ g: Game, _ b: Business) -> [String: String] { ["look": b.rwy.cur.n, "place": g.pickS(W(g)["place"].strings), "star": g.pickS(["A famous singer", "A film star", "A young queen", "The president's daughter"])] }
    override func also(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) { if e["hit"].bool { b.rwy.cur.hit = clamp(b.rwy.cur.hit + 20) }; if e["miss"].bool { b.rwy.cur.hit = clamp(b.rwy.cur.hit - 15) } }
    func odds(_ g: Game, _ b: Business, _ k: String) -> Double { max(0.12, min(0.95, (k == "mad" ? 0.3 : k == "week" ? 0.45 : 0.68) + Double(b.rwy.cur.hit - 50) / 140 + Double(g.bizMorale(b) - 55) / 300)) }

    override func rows(_ g: Game, _ b: Business) -> [Block] {
        let p = b.rwy, c = p.cur, T = themes(g), done = g.yrCount("bizshow") > 0, how = p.made ? runs(g)[c.r][0].string.lowercased() + " · how good it is" : "last year's, and it shows"
        var L: [Block] = [.section("The collection"), row("cur", c.n, "\(T[c.t]["n"].string) · \(how)", icon(g), T[c.t]["art"].string, bar: c.hit)]
        L.append(row("new", "Design a Collection…", p.made ? "One a year. This year's is done" : "Nothing new yet this year", "pencil", "tl26_467", off: p.made))
        L.append(row("show", "Put On a Show", done ? "Done for this year" : p.made ? "Make them talk" : "Design something first", "star", "red_carpet", off: done || !p.made))
        L.append(row("want", "What's in Style", T[p.now]["n"].string + " this year", "people", "chart_arrow")); L.append(.section("Your name"))
        L.append(row("fame", "Status", p.fame >= 80 ? "People whisper it" : p.fame >= 60 ? "People recognize it" : p.fame >= 35 ? "People have heard of it" : "People ask you to spell it", "crown", "crown", bar: p.fame))
        L.append(go("past", "The Classics", p.past.isEmpty ? "None yet" : "\(p.past.count) that never stopped selling", "clock", "award_trophy"))
        return L + [go("face", "Famous Face", p.face.map { "\($0.who), \($0.left) more year\(s($0.left))" } ?? "Nobody yet", "star", "talent_agent")]
    }
    override func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        let p = b.rwy, T = themes(g), a = { (f: RecipeFace) in "Sales +\(f.pull)% · \(Fmt.money(self.share(g, b, f.fee))) a year" }
        if id == "past" {
            let L = p.past.enumerated().map { i, x in row("past|\(i)", x.n, T[x.t]["n"].string + " · how good it was", "clock", T[x.t]["art"].string, bar: x.hit) }
            return GamePage("The Classics", [.card(nil, [.quiet("A collection that people love becomes a classic. Each one adds 5% to your sales for good. You can keep four.")])] + (L.isEmpty ? [.card(nil, [.text("Nothing yet. You need a real hit.")])] : L))
        }
        guard id == "face" else { return nil }
        let now: [Block] = p.face.map { [.section("Wearing it now"), row("face|now", $0.who, a($0), "star", "fame_star")] } ?? []
        return GamePage("Famous Face", now + [.section("Would wear it")] + p.faces.enumerated().map { i, x in row("face|\(i)", x.who, a(x), "star", "fame_star") })
    }
    override func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? {
        let p = b.rwy, c = p.cur, D = D(g), T = themes(g), R = runs(g), K = g.bizK(b), good = [("How good it is", c.hit)]
        switch op {
        case "new":
            if p.made { return g.bizNo("One collection a year. Your designers need to sleep.") }
            return g.bizAsk("Design a collection", "What will people want to be seen in?", [("In style", T[p.now]["n"].string), ("Coming, maybe", T[p.next]["n"].string), ("Your status", "\(p.fame)/100")], [("Make it", "pl_newDo"), no],
                forms: [FormPick("The idea", T.values.map { $0["n"].string }, val: T.keys.firstIndex(of: p.now)), FormPick("Made of", D["mats"].strings, val: 1), FormPick("How many", R.map { "\($0[0].string) · status \(Fmt.signed($0[4].int))" }, val: 2)],
                warn: "Rare pieces only pay off when people look up to you. Everywhere sells now and costs you later.")
        case "newDo":
            if p.made { return g.bizNo("One collection a year.") }
            var n = RunwayLook(t: T.keys[safeIdx: v.first ?? -1] ?? p.now, m: max(0, min(3, v[safeIdx: 1] ?? 1)), r: max(0, min(3, v[safeIdx: 2] ?? 2)), n: fresh(g, D["names"].strings, [c.n] + p.past.map { $0.n }), hit: 0)
            let fee = jsRound(K * (0.012 + Double(n.m) * 0.006)); if let r = buy(g, &b, fee) { return r }
            n.hit = clamp(hope(g, b, n) + g.ri(-14,14)); b.rwy.cur = n; b.rwy.made = true
            let say = n.hit >= 80 ? "Your designers went quiet. Then one of them hugged a mannequin." : n.hit >= 60 ? "It's good. People keep touching it." : n.hit >= 40 ? "It's fine. Someone called it \"wearable\"." : "It looked better on paper. The paper was better, too."
            return g.bizDone(n.n, "\(say) It cost \(Fmt.money(fee)) to develop.")
        case "cur":
            return g.bizAsk(c.n, T[c.t]["about"].string, [("Made of", D["mats"][c.m].string), ("How many", R[c.r][0].string), ("The idea is", c.t == p.now ? "In style" : c.t == p.next ? "Ahead of its time" : c.t == p.old ? "Last year's news" : "Its own thing")], [back], meters: good, art: art(T[c.t]["art"].string))
        case "show":
            if g.yrCount("bizshow") > 0 { return g.bizNo("One show a year.") }
            if !p.made { return g.bizNo("You have nothing new to show.") }
            return g.bizAsk("Put on a show", "A good show makes a good collection better, and a bad one famous.", [("You're showing", c.n), bank(b)], [("Send the invitations", "pl_showDo"), no], meters: good,
                forms: [FormPick("Where", W(g)["show"].pairs.dropFirst().map { k, x in "\(x[0].string) · \(Fmt.money(jsRound(K * x[1].double))) · \(pct(odds(g, b, k)))" }, val: 1)])
        case "showDo":
            let S = Array(W(g)["show"].pairs.dropFirst()), (k, x) = S[safeIdx: v.first ?? 1] ?? S[1], mad = k == "mad", up = x[2].int; if g.yrCount("bizshow") > 0 || !p.made { return g.bizNo("Not now.") }
            if let r = buy(g, &b, jsRound(K * x[1].double)) { return r }
            g.yrBump("bizshow"); let at = mad ? "You held it \(g.pickS(W(g)["place"].strings)). " : ""
            if !g.ch(odds(g, b, k)) {
                b.rwy.fame = clamp(p.fame - (mad ? 8 : 4)); b.rwy.cur.hit = clamp(c.hit - 5)
                return g.bizNo(at + g.pickS(["The lights went out, and people clapped at that.", "A model walked into the pond.", "The front row left to feed the parking meter. All of them."]) + " Status −\(mad ? 8 : 4).")
            }
            b.rwy.fame = clamp(p.fame + up); b.rwy.cur.hit = clamp(c.hit + jsRound(Double(up) / 2)); if mad || k == "week" { _ = g.publicFameChange(1) }
            return g.bizDone("They stood up", at + g.pickS(["A critic took off her sunglasses. Nobody knew she had eyes.", "People clapped with both hands.", "Nine people cried, and only two were related to you."]) + " Status +\(up), and the collection got better.")
        case "want":
            return g.bizAsk("What's in style", "Being early is brave. Being late is last year.", [("In style", T[p.now]["n"].string), ("Coming, maybe", T[p.next]["n"].string)] + (p.old.map { [("On its way out", T[$0]["n"].string)] } ?? []), [back], meters: [("Demand", demand(g)), ("Status", p.fame)])
        case "fame":
            return g.bizAsk("Status", "How much people want to be seen with your name on them. It goes up with rare pieces, good shows and hits. It goes down when everyone has one.", R.enumerated().map { i, x in (x[0].string, "Worth \(pct(sell(g, b, i))) to you now, status \(Fmt.signed(x[4].int))") }, [back], meters: [("Status", p.fame)])
        case "past":
            guard let i = Int(a), let x = p.past[safeIdx: i] else { return g.bizNo("That one is gone.") }
            return g.bizAsk(x.n, "It never goes out of style. Your designers are a little jealous of it.", [("What it does", "Sales +5% every year")], [("Bring it back as this year's collection", "pl_pastDo|" + a), back], warn: p.made ? "This year's collection is already made." : "")
        case "pastDo":
            guard let i = Int(a), let x = p.past[safeIdx: i], !p.made else { return g.bizNo("This year's collection is already made.") }
            if let r = buy(g, &b, jsRound(K * 0.008)) { return r }
            b.rwy.cur = RunwayLook(t: x.t, m: 2, r: 1, n: x.n, hit: clamp(jsRound(Double(x.hit) * 0.78))); b.rwy.made = true; return g.bizDone("It's back", "People who missed it the first time are crying in the line. People who didn't are crying at home.")
        case "face" where a == "now":
            guard let f = p.face else { return g.bizNo("Nobody is under contract.") }
            return g.bizAsk(f.who, "Seen everywhere, wearing you.", [("Sales", "+\(f.pull)%"), ("Contract", "\(f.left) more years")], [back])
        case "face", "faceDo":
            guard let i = Int(a), var y = p.faces[safeIdx: i] else { return g.bizNo("They signed with someone else.") }
            let fee = Fmt.money(jsRound(K * y.fee))
            if op == "face" { return g.bizAsk(y.who, "Two years of being seen in your things.", [("Sales", "+\(y.pull)%"), ("Pay", fee + " a year")], [("Sign them for 2 years", "pl_faceDo|" + a), no], warn: p.face.map { $0.who + " would have to go." } ?? "") }
            if Double(b.capital) < K * y.fee { return g.bizNo("The company needs \(fee).") }
            y.left = 2; b.rwy.face = y; b.rwy.faces.remove(at: i); b.rwy.fame = clamp(p.fame + 3); return g.bizDone("Signed", "\(y.who) put it on and didn't take it off. Sales +\(y.pull)%, status +3.")
        default: return nil
        }
    }
    override func tip(_ g: Game, _ b: Business) -> String {
        let p = b.rwy, r = p.cur.r
        if !p.made { return "You have nothing new this year. \(themes(g)[p.now]["n"].string) is what people want." }
        if g.yrCount("bizshow") == 0 { return "Show it off. A city show is a safe start." }
        if p.fame >= 70 && r > 1 { return "People look up to you. Make fewer, and charge more." }
        if p.fame < 40 && r < 1 { return "You're not famous enough to be rare. Make plenty for now." }
        if r == 3 && p.fame < 50 { return "It's everywhere, and that's the problem." }
        return p.face == nil ? "Somebody famous should be wearing this." : "You're the talk of the town. Buy a scarf and say nothing."
    }
    override func test(_ g: Game, _ b: inout Business, _ k: String) -> String {
        switch k {
        case "hit": b.rwy.cur.hit = 97; return b.rwy.cur.n + " is a sensation."
        case "fame": b.rwy.fame = 96; return "Status 96."
        case "none": b.rwy.fame = 5; return "Status 5."
        case "again": b.rwy.made = false; g.c.yr.uses = nil; return "Design again."
        default: return "That isn't available."
        }
    }
}
