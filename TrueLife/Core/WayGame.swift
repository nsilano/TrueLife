import Foundation

// Video games: an idea, a few years of polish, the right day to release it, and fans who remember. Mirrors WAY.game in web/src/work.js.

/// A game in the works. `g` is the genre, `h` what's special, `s` how big, `pol` how polished, `paid` the age you last paid the team.
public struct GameProj: Codable, Equatable { public var g: String, h: String, s: Int, t: String, pol: Int, yrs: Int, hype: Int, paid: Int? = nil }
/// A game that's out. `sc` is its reviews, `sell` how well its first year went, `dlc` the age it last got new hats.
public struct GameOut: Codable, Equatable { public var t: String, g: String, h: String? = nil, s = 0, sc: Int, age = 0, sell: Double, dlc: Int? = nil }
public struct GameRun: Codable, Equatable { public var fans = 32, proj: GameProj? = nil, hot = "", next = "", lib: [GameOut] = [], know: [String] = [], late: Bool? = nil }
extension Business {
    var gam: GameRun { get { way?.game ?? GameRun() } set { way?.game = newValue } }
}

final class BizGames: BizWay {
    override var way: String { "game" }
    static let fade = [1, 0.42, 0.2, 0.1, 0.06]
    func genre(_ g: Game) -> JSON { W(g)["genre"] }
    func gname(_ g: Game, _ k: String) -> String { genre(g)[k][0].string }
    func hooks(_ g: Game) -> JSON { W(g)["hook"] }
    func scope(_ g: Game) -> [JSON] { W(g)["scope"].array }
    func title(_ g: Game, _ k: String) -> String { let a = g.pickS(W(g)["a"].strings); return a + " " + g.pickS(W(g)["z"][k].string.components(separatedBy: "|")) }
    override func begin(_ g: Game, _ b: inout Business, _ kind: Int) {
        let h = g.pickS(hooks(g).keys), t = title(g, "puzzle"), G = genre(g).keys, hot = g.pickS(G), next = g.pickS(G)
        b.gam = GameRun(proj: GameProj(g: "puzzle", h: h, s: 0, t: t, pol: 42, yrs: 1, hype: 20), hot: hot, next: next, lib: [GameOut(t: title(g, "race"), g: "race", sc: 58, sell: 0.95)])
    }
    /// Some ideas belong together, and some ruin each other.
    func combo(_ g: Game, _ k: String, _ h: String) -> Int { let H = hooks(g)[h]; return H[1].strings.contains(k) ? 16 : H[2].strings.contains(k) ? -18 : 0 }
    func speed(_ g: Game, _ b: Business) -> Double { (38 + g.cineCrew(b, "Programmer") * 0.12 + g.cineCrew(b, "Tester") * 0.06) * (1 + gearD(b, "tools") * 0.09) * (g.bizMorale(b) < 40 ? 0.85 : 1) }
    func guess(_ g: Game, _ b: Business, _ x: GameProj) -> Int {
        let n: Double = 6 + Double(x.pol) * 0.62 + Double(combo(g, x.g, x.h)) + (g.cineCrew(b, "Artist") - 50) / 7
        return clamp(jsRound(n + gearD(b, "art") * 3 + Double(g.bizBrain(b) - 24) * 0.05))
    }
    func sells(_ g: Game, _ b: Business, _ x: GameProj, _ sc: Int) -> Double {
        let n: Double = scope(g)[x.s][3].double * pow(Double(sc) / 62, 2.3) * (b.gam.hot == x.g ? 1.3 : 1)
        return n * (0.7 + Double(x.hype) / 100 * 0.75) * (0.75 + Double(b.gam.fans) / 100 * 0.8)
    }
    func fades(_ n: Int) -> Double { BizGames.fade[safeIdx: n] ?? 0 }
    /// How polished it is after another year.
    func soon(_ g: Game, _ b: Business, _ x: GameProj) -> Int { clamp(jsRound(Double(x.pol) + speed(g, b) / scope(g)[x.s][1].double * (x.pol > 75 ? 0.55 : 1))) }
    override func sum(_ g: Game, _ b: Business, _ M: BizMarket, _ luck: Bool) -> WaySum {
        let n = { (x: GameOut) in x.sell * self.fades(x.age) * (x.dlc == g.c.age ? 1.6 : 1) }, t: Double = b.gam.lib.reduce(0.0) { $0 + n($1) } + 0.3 + Double(b.gam.fans) / 400
        let rev: Double = pool(g, b, M) * 0.98 * pow(t / 1.15, 0.6), top = b.gam.lib.top(n)
        return WaySum(rev: rev, cogs: rev * (0.2 - gearD(b, "tools") * 0.01), rows: [["Best seller", top.flatMap { n($0) > 0.05 ? $0.t : nil } ?? "Old games and odd jobs"]])
    }
    override func turn(_ g: Game, _ b: inout Business, _ M: BizMarket, _ y: inout WaySum, _ rows: inout [[String]]) -> Double {
        var p = b.gam, word = 0.0
        for i in p.lib.indices { if p.lib[i].age == 0 { word += Double(p.lib[i].sc - 55) / 4 }; p.lib[i].age += 1 }
        p.lib.removeAll { $0.age >= 5 }
        if var x = p.proj {
            x.yrs += 1; x.pol = soon(g, b, x); x.hype = clamp(jsRound(Double(x.hype) * 0.75)); rows.append([x.t, "\(x.pol)% polished"]); p.proj = x
            if Double(x.yrs) > scope(g)[x.s][1].double + 3 && g.ch(0.5) { p.late = true }
        }
        p.fans = clamp(jsRound(Double(p.fans) * 0.93 + 1)); p.hot = p.next; p.next = g.pickS(genre(g).keys.filter { $0 != p.hot }); b.gam = p; return word
    }
    override func manage(_ g: Game, _ b: inout Business, _ rows: inout [[String]]) {
        let K = g.bizK(b), S = scope(g); if let x = b.gam.proj, x.pol >= 74 { rows.append(["Your producer released", x.t]); _ = release(g, &b) }
        if b.gam.proj == nil {
            guard Double(b.capital) > K * 0.12 else { return }
            let k = g.ch(0.4) ? b.gam.hot : g.pickS(genre(g).keys), h = g.pickS(hooks(g).keys.filter { combo(g, k, $0) >= 0 }), s = Double(b.capital) > K * 0.6 && g.ch(0.4) ? 1 : 0
            _ = buy(g, &b, jsRound(K * S[s][2].double)); let t = title(g, k); b.gam.proj = GameProj(g: k, h: h, s: s, t: t, pol: g.ri(6,14), yrs: 0, hype: 5)
        } else if let x = b.gam.proj, x.yrs > 0, Double(b.capital) > K * 0.1, x.paid != g.c.age { b.gam.proj?.paid = g.c.age; _ = buy(g, &b, jsRound(K * S[x.s][2].double * 0.6)) }
    }
    func release(_ g: Game, _ b: inout Business) -> GameOut? {
        guard let x = b.gam.proj else { return nil }
        let sc = clamp(guess(g, b, x) + g.ri(-7,7)), y = GameOut(t: x.t, g: x.g, h: x.h, s: x.s, sc: sc, sell: r2(sells(g, b, x, sc)))
        b.gam.lib.insert(y, at: 0); b.gam.proj = nil; if !b.gam.know.contains(x.g + x.h) { b.gam.know.append(x.g + x.h) }
        b.gam.fans = clamp(b.gam.fans + jsRound(Double(sc - 52) / 3) + x.s * 2); return y
    }
    override func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [("Fans", b.way?.game?.fans)] }
    override func nudge(_ b: inout Business, _ n: Int) { b.gam.fans = clamp(b.gam.fans + n) }
    override func moreWords(_ g: Game, _ b: Business) -> [String: String] { let p = b.gam; return ["game": p.proj?.t ?? p.lib.first?.t ?? "your next game", "hook": p.proj.map { hooks(g)[$0.h][0].string.lowercased() } ?? "there's a duck"] }
    override func also(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) {
        guard var x = b.gam.proj else { return }
        if e["polish"].bool { x.pol = clamp(x.pol + 16) }; if e["rough"].bool { x.pol = clamp(x.pol - 14) }; if e["talk"].bool { x.hype = clamp(x.hype + 28) }; b.gam.proj = x
    }
    func word(_ n: Int) -> String { n >= 90 ? "a masterpiece" : n >= 78 ? "really good" : n >= 64 ? "good" : n >= 50 ? "fine" : n >= 36 ? "rough" : "a crime" }
    override func first(_ g: Game) -> Bool { guard g.c.biz?.gam.late == true else { return false }; g.c.biz?.gam.late = nil; return g.c.biz?.gam.proj != nil && show(g, 0) }

    override func rows(_ g: Game, _ b: Business) -> [Block] {
        let p = b.gam, G = genre(g); var L: [Block] = [.section("In the works")]
        if let x = p.proj {
            let night = g.yrCount("bizcrunch") > 0, shown = g.yrCount("bizhype") > 0
            L.append(row("proj", x.t, scope(g)[x.s][0].string + " " + gname(g, x.g).lowercased() + " game · polish", "dice", G[x.g][1].string, bar: x.pol))
            L.append(row("crunch", "Work Nights", night ? "They've had enough for this year" : "More polish, less morale", "bolt", "work_harder", off: night))
            L.append(row("hype", "Show People the Game", shown ? "Done for this year" : "Hype", "star", "popularity_meter", bar: x.hype, off: shown))
        } else { L.append(row("new", "Start a New Game…", "The whiteboard is empty", "pencil", "controller")) }
        let fans = p.fans >= 75 ? "They have tattoos" : p.fans >= 45 ? "They wait for the next one" : p.fans >= 20 ? "They remember one of them" : "Your mother, mostly"
        return L + [.section("The studio"), row("want", "What People Play", gname(g, p.hot) + " this year", "people", G[p.hot][1].string), go("lib", "Your Games", p.lib.isEmpty ? "Nothing out there yet" : "\(p.lib.count) still selling", "dice", "controller"), row("fans", "Fans", fans, "people", "followers", bar: p.fans)]
    }
    override func view(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        guard id == "lib" else { return nil }
        let L = b.gam.lib.enumerated().map { i, x in row("lib|\(i)", x.t, (x.age > 0 ? years(x.age) + " old" : "New this year") + " · reviews", "dice", genre(g)[x.g][1].string, bar: x.sc) }
        return GamePage("Your Games", [.card(nil, [.quiet("A game sells most in its first year, then less than half each year after. More content wakes it up again.")])] + (L.isEmpty ? [.card(nil, [.text("Nothing yet. Make something.")])] : L))
    }
    override func does(_ g: Game, _ b: inout Business, _ op: String, _ a: String, _ v: [Int]) -> Result? {
        let p = b.gam, K = g.bizK(b), G = genre(g), H = hooks(g), S = scope(g), smart = g.bizBrain(b) >= 45, y = Int(a).flatMap { p.lib[safeIdx: $0] }
        switch op {
        case "new":
            if p.proj != nil { return g.bizNo("One game at a time. You've tried the other way.") }
            return g.bizAsk("Start a new game", "The team has six ideas. Five of them are the same idea.", [("People play", gname(g, p.hot)), ("Next year, maybe", gname(g, p.next)), bank(b)], [("Start it", "pl_newDo"), no],
                forms: [FormPick("What kind", G.values.map { $0[0].string }, val: G.keys.firstIndex(of: p.next) ?? 0), FormPick("What's special", H.values.map { $0[0].string }),
                        FormPick("How big", S.map { s in "\(s[0].string) · about \(jsRound(s[1].double)) year" + (s[1].double > 1 ? "s" : "") + " · " + Fmt.money(jsRound(K * s[2].double)) }, val: Double(b.capital) > K * 0.5 ? 1 : 0)])
        case "newDo":
            if p.proj != nil { return g.bizNo("One game at a time.") }
            let k = v.first.flatMap { G.keys[safeIdx: $0] } ?? p.hot, h = v[safeIdx: 1].flatMap { H.keys[safeIdx: $0] } ?? "duck", s = max(0, min(2, v[safeIdx: 2] ?? 0))
            if let r = buy(g, &b, jsRound(K * S[s][2].double)) { return r }
            let t = title(g, k), c = combo(g, k, h); b.gam.proj = GameProj(g: k, h: h, s: s, t: t, pol: g.ri(6,14), yrs: 0, hype: 5, paid: g.c.age)
            let say = !smart && !p.know.contains(k + h) ? "The team is excited. The team is always excited." : c > 0 ? "It clicks. The whole room can feel it." : c < 0 ? "Something about it is wrong. It might be everything." : "It's a decent idea. Someone will love it."
            return g.bizDone(t, say + " The work has begun.")
        case "proj":
            guard let x = p.proj else { return g.bizNo("Nobody is making anything.") }
            let c = combo(g, x.g, x.h), idea = !smart && !p.know.contains(x.g + x.h) ? "Hard to say with your know-how" : c > 0 ? "A perfect match" : c < 0 ? "These two don't belong together" : "It works"
            return g.bizAsk(x.t, "\(gname(g, x.g)) · \(low(H[x.h][0].string)).", [("If you release it today", g.capFirst(word(guess(g, b, x)))), ("The idea", idea), ("Next year", x.pol >= 95 ? "It's done. Let go of it" : "About \(soon(g, b, x))% polished")],
                [("Release it now", "pl_out"), ("Another name", "pl_name"), ("Cancel it", "pl_kill"), ("Keep working", "cancel")], meters: [("Polish", x.pol), ("Hype", x.hype)], warn: x.pol < 50 ? "It isn't ready. People will say so, in capitals." : "", art: art(G[x.g][1].string))
        case "name":
            guard let x = p.proj else { return g.bizNo("There's nothing to name.") }
            b.gam.proj?.t = title(g, x.g); return does(g, &b, "proj", "", [])
        case "out":
            guard let r = release(g, &b) else { return g.bizNo("There's nothing to release.") }
            if r.sc >= 88 { g.bizBrand(&b, 12); _ = g.publicFameChange(2); g.add("mood", 6) } else if r.sc < 45 { g.bizBrand(&b, -8); g.add("mood", -4) }
            let say = r.sc >= 88 ? "People are calling in sick to play it. So is your doctor. Brand +12." : r.sc >= 70 ? "\"I meant to play for ten minutes. It's Thursday.\"" : r.sc >= 55 ? "\"It's a game,\" wrote the biggest magazine. They're not wrong." : r.sc >= 45 ? "\"I finished it because I'd paid for it.\"" : "\"My son cried. I cried. We went outside.\" Brand −8."
            return g.bizDone("\(r.t): \(r.sc)/100", say + " " + (r.sell >= 3 ? "It's selling like mad." : r.sell >= 1 ? "It's selling well." : r.sell >= 0.5 ? "It's selling a bit." : "It isn't selling."))
        case "kill":
            guard let x = p.proj else { return g.bizNo("There's nothing to cancel.") }
            return g.bizAsk("Cancel \(x.t)?", "Somewhere, a duck will never exist.", [], [("Cancel it", "pl_killDo"), ("Keep working", "cancel")])
        case "killDo":
            if p.proj == nil { return g.bizNo("There's nothing to cancel.") }
            b.gam.proj = nil; for i in b.staff.indices { b.staff[i].morale = clamp(b.staff[i].morale - 8) }
            return g.bizDone("It's over", "They held a small service and played it one last time. Morale −8.")
        case "crunch", "crunchDo":
            guard let x = p.proj else { return g.bizNo(op == "crunch" ? "There's nothing to work on." : "Not now.") }
            let n = jsRound(20 / S[x.s][1].double + 4)
            if g.yrCount("bizcrunch") > 0 { return g.bizNo(op == "crunch" ? "They've had enough for this year." : "Not now.") }
            if op == "crunch" { return g.bizAsk("Work nights?", "Pizza at ten. Regret at four.", [("Polish", "+\(n)"), ("Morale", "−14")], [("Do it", "pl_crunchDo"), ("Send them home", "cancel")], meters: [("Polish", x.pol), ("Morale", g.bizMorale(b))]) }
            g.yrBump("bizcrunch"); b.gam.proj?.pol = clamp(x.pol + n); for i in b.staff.indices { b.staff[i].morale = clamp(b.staff[i].morale - 14) }; g.add("karma", -2)
            return g.bizDone("Nine weeks later", "Polish +\(n), morale −14. A child asked one of them who they were.")
        case "hype", "hypeDo":
            let L = W(g)["hype"].values, done = g.yrCount("bizhype") > 0
            guard let x = p.proj, !done else { return g.bizNo(op == "hypeDo" ? "Not now." : p.proj == nil ? "There's nothing to show." : "Once a year. Leave them hungry.") }
            if op == "hype" { return g.bizAsk("Show people \(x.t)", "Hype sells games. Then the reviews arrive.", [bank(b)], [("Show it", "pl_hypeDo"), no], meters: [("Hype", x.hype)], forms: [FormPick("How", L.map { q in q[0].string + " · " + (q[1].double > 0 ? Fmt.money(jsRound(K * q[1].double)) : "free") + (q[2].double < 1 ? " · " + pct(q[2].double) : "") })]) }
            let q = L[safeIdx: v.first ?? 0] ?? L[0]; if q[1].double > 0, let r = buy(g, &b, jsRound(K * q[1].double)) { return r }
            g.yrBump("bizhype"); if !g.ch(q[2].double) { b.gam.proj?.hype = clamp(x.hype - 6); return g.bizNo(q[5].string + " Hype −6.") }
            b.gam.proj?.hype = clamp(x.hype + q[3].int); return g.bizDone(q[0].string, "\(q[4].string) Hype +\(q[3].int).")
        case "want":
            return g.bizAsk("What people play", "It changes every year, and it never asks you first.", [("Popular now", gname(g, p.hot)), ("Next year may favor", gname(g, p.next))], [back], meters: [("Demand", demand(g)), ("Fans", p.fans)])
        case "fans":
            return g.bizAsk("Fans", "They buy everything on the first day. They forgive one bad game. One.", [("What helps", "Good reviews"), ("What hurts", "Bad ones, and long silence")], [back], meters: [("Fans", p.fans)])
        case "lib":
            guard let y else { return g.bizNo("Nobody can find that one any more.") }
            var B: [(String, String)] = []; if y.dlc != g.c.age { B.append(("Sell new hats for it", "pl_dlc|" + a)) }; if p.proj == nil { B.append(("Start a sequel", "pl_seq|" + a)) }
            return g.bizAsk(y.t, "\"" + g.capFirst(word(y.sc)) + ".\"", [("Reviews", "\(y.sc)/100"), ("Sells", pct(fades(y.age)) + " of its first year"), ("A pack of new hats", Fmt.money(jsRound(K * 0.02)))], B + [back], art: art(G[y.g][1].string))
        case "dlc":
            guard let y, let i = Int(a), y.dlc != g.c.age else { return g.bizNo("They've got enough hats.") }
            if let r = buy(g, &b, jsRound(K * 0.02)) { return r }
            b.gam.lib[i].dlc = g.c.age; if y.sc < 55 { b.gam.fans = clamp(p.fans - 4) }
            return g.bizDone("New hats", "\(y.t) sells 60% better this year. " + (y.sc < 55 ? "\"Fix the game first,\" they said, wearing the hats. Fans −4." : "One of them is a small, live-looking goose."))
        case "seq":
            guard let y, p.proj == nil else { return g.bizNo("One game at a time.") }
            if let r = buy(g, &b, jsRound(K * S[y.s][2].double)) { return r }
            let w = y.t.components(separatedBy: " "), t = w.count > 1 ? w.last.flatMap { Int($0) }.map { (w.dropLast() + ["\($0 + 1)"]).joined(separator: " ") } ?? y.t + " 2" : y.t + " 2"
            b.gam.proj = GameProj(g: y.g, h: y.h ?? "fish", s: y.s, t: t, pol: g.ri(14,24), yrs: 0, hype: y.sc >= 70 ? 30 : 8, paid: g.c.age)
            return g.bizDone(t, "Same as last time, but more. The work has begun, and some of it is already done.")
        default: return nil
        }
    }
    override func tip(_ g: Game, _ b: Business) -> String {
        guard let x = b.gam.proj else { return "Nobody is making anything. \(gname(g, b.gam.next)) may be big by the time you're done." }
        if x.pol >= 80 { return "It's ready. Release it before you start to hate it." }
        if combo(g, x.g, x.h) < 0 && g.bizBrain(b) >= 30 { return "The idea doesn't fit the game. You could still cancel it." }
        if x.hype < 35 && g.yrCount("bizhype") == 0 { return "Nobody knows about \(x.t). Show it to people." }
        return x.pol < 55 ? "Give it another year. A bad game is bad forever." : "Keep polishing, and keep them fed."
    }
    override func test(_ g: Game, _ b: inout Business, _ k: String) -> String {
        if ["gold", "late"].contains(k) && b.gam.proj == nil { b.gam.proj = GameProj(g: "farm", h: "duck", s: 1, t: "Tiny Turnip", pol: 40, yrs: 1, hype: 10) }
        switch k {
        case "gold": b.gam.proj?.pol = 99; b.gam.proj?.hype = 90; return (b.gam.proj?.t ?? "") + " is perfect."
        case "late": b.gam.late = true; alarm(g, &b); return "They're restless."
        case "fans": b.gam.fans = 97; return "Fans 97."
        case "none": b.gam.fans = 1; return "It's just your mother now."
        default: return "That isn't available."
        }
    }
}
