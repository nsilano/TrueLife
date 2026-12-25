import Foundation

// Ties acting and business to family, health, work and the law. Mirrors the "Career and life" block in web/src/work.js.

public struct BizPast: Codable, Equatable { public var name: String, ind: String, years: Int, how: String, age: Int; public var hired: Bool? = nil }
public struct BizHeat: Codable, Equatable { public var name: String, age: Int; public var hired: Bool? = nil }
public struct Royalty: Codable, Equatable { public var pay: Int, left: Int, from: String }
public struct FamousName: Codable, Equatable { public var from: String, fame: Int }

extension Game {
    /// Acting and running a company count as work, just like a regular job.
    public var actorWorking: Bool {
        guard let a = c.actor, !c.retired else { return false }
        return a.film != nil || a.show != nil || a.credits.contains { $0.role != "Extra" && $0.age >= c.age - 1 }
    }
    public var hasWork: Bool { c.job != nil || (c.biz != nil && c.biz?.run != true) || actorWorking || dirWorking }
    func takePrompts() -> [Pending] {
        let r = [s.pending].compactMap { $0 } + (s.pq ?? [])
        s.pending = nil; s.pq = nil
        return r
    }
    /// Careers outside the regular job list, for the gravestone and obituary.
    var lifeCareers: (sp: Int, co: BizPast?, actor: Bool, best: String?, wins: Int) {
        let sp = speakingCredits(c.actor)
        var all = c.bizPast ?? []
        if let b = c.biz { all.append(.init(name: b.name, ind: b.ind, years: b.years, how: "", age: c.age, hired: b.hired)) }
        var co: BizPast? = nil
        for x in all where co == nil || x.years > co!.years { co = x }
        if let x = co, x.years < 1, c.biz == nil { co = nil }
        var best: ActorCareer.Credit? = nil
        for x in c.actor?.credits ?? [] where !Game.skipGenre.contains(x.role) && (best == nil || (x.perf ?? 0) > (best!.perf ?? 0)) { best = x }
        return (sp, co, sp >= 5, best?.title, (c.actor?.awards ?? []).filter { $0.won && $0.mine }.count)
    }

    // MARK: Prompts
    func linkP(_ id: String, _ cat: String, _ title: String, _ text: String, _ rows: [[String]], _ choices: [PChoice], _ ctx: [String: String] = [:], _ meters: [PMeter]? = nil) {
        var p = Pending(kind: "link", id: id, title: title, cat: cat, text: text, choices: choices)
        p.tone = id == "wages" ? "no" : "friend"; p.rows = rows; p.ctx = ctx; p.meters = meters
        queueP(p)
    }
    var linkFamily: [Person] { [partner].compactMap { $0 } + ppl("child").filter { $0.age < 13 } }
    /// Who could keep the company running while you're gone.
    var bizDeputy: Person? {
        alive.filter { ["spouse","partner","child","sibling","mother","father"].contains($0.rel) && $0.age >= 18 && $0.age < 75 && $0.close >= 50 }.max { ($0.smarts ?? 0) < ($1.smarts ?? 0) }
    }
    func bizCareAsk(_ b: Business) {
        let d = bizDeputy, n = jsRound(Double(bizStake(b)) * 0.6)
        linkP("care", "Business", "Who runs it now?", "You can't run \(b.name) from \(c.prison != nil ? "a cell" : "hiding"). Somebody has to.",
              [["Family", d.map { "\($0.first) · smarts \($0.smarts ?? 0)/100" } ?? "Nobody close enough"], ["Caretaker", "10% of profit"], ["Quick sale", Fmt.money(n)]] + (b.salary > 0 ? [["Your salary", c.prison != nil ? "Paused until you're out" : "Paused while you hide"]] : []),
              opts([(d.map { "Ask " + $0.first } ?? "Ask family", d != nil), ("Hire a caretaker", true), ("Sell it cheap", true)]), ["who": d?.id ?? ""])
    }
    /// A project is starting: does the rest of your life have room for it?
    func actorLink(_ tv: Bool) {
        guard let a = c.actor, c.prison == nil, a.childActive != true else { return }
        if tv ? a.show == nil : a.film == nil { return }
        if c.age < 18 || (!tv && a.film?.voice == true) { if ch(0.5) { onsetPrompt(tv) }; return }
        let title = tv ? a.show!.title : a.film!.title, gross = tv ? a.show!.rate * a.show!.episodes : a.film!.rate
        let slot = tv ? "show" : "film", cost = max(Pr.px(2000), jsRound(Double(gross) * 0.05))
        if (c.st.health < 40 || c.stress > 75 || c.addict.alcohol > 60) && (a.fitAge == nil || c.age - a.fitAge! >= 6) && ch(0.5) {
            c.actor?.fitAge = c.age
            let why = c.addict.alcohol > 60 ? "The drinking is starting to show." : c.st.health < 40 ? "Your body is telling you to stop." : "You haven't slept properly in weeks."
            linkP("fit", "Acting", "Fit to film?", why + " The first day on \(title) is close.",
                  [["Push through", "35% chance you collapse"], ["Ask for a delay", "Standing −3, a year later"], ["Get help", Fmt.money(cost)]],
                  opts([("Push through", true), ("Ask for a delay", true), ("Get help first", c.money >= cost)]), ["slot": slot, "cost": String(cost)],
                  [PMeter(label: "Health", value: c.st.health), PMeter(label: "Stress", value: c.stress)])
            return
        }
        let clashed = tv ? a.show!.clash == true : a.film!.clash == true, fullTime = c.job.map { !$0.partTime } ?? false
        if !clashed && (fullTime || (c.biz != nil && c.biz?.run != true)) && (a.clashAge == nil || c.age - a.clashAge! >= 4) && ch(0.6) {
            c.actor?.clashAge = c.age
            if tv { c.actor?.show?.clash = true } else { c.actor?.film?.clash = true }
            let j = c.job
            let rows: [[String]] = j != nil ? [["Unpaid leave", "−" + Fmt.money(jsRound(Double(j!.salary) * 0.4))], ["Do both", "Stress +15, job −15"]]
                : [["Hand it to a deputy", "Company performance −10"], ["Do both", "Stress +15, both suffer"], ["Company first", "Your performance −10"]]
            linkP("clash", "Acting", "Schedule clash", "\(title) shoots when " + (j != nil ? "you're due at work." : "\(c.biz?.name ?? "the company") needs you most."), rows,
                  opts(j != nil ? ["Take unpaid leave", "Do both", "Quit your job"] : ["Hand it to a deputy", "Do both", "Put the company first"]), ["slot": slot, "job": j != nil ? "1" : ""])
            return
        }
        let F = linkFamily
        if !F.isEmpty, c.setAge == nil || c.age - c.setAge! >= 6, ch(0.35) {
            c.setAge = c.age
            linkP("set", "Acting", "Home or the set", "\(title) films far from home for months. \(Fmt.list(F.prefix(2).map { $0.first })) \(F.count > 1 ? "want" : "wants") to know what the plan is.",
                  [["Bring them along", Fmt.money(cost) + " · closer"], ["Fly home a lot", "Performance −6, stress +5"], ["Stay on set", "Performance +6, family −10"]],
                  opts([("Bring them along", c.money >= cost), ("Fly home whenever you can", true), ("Stay focused on the work", true)]), ["slot": slot, "cost": String(cost)])
            return
        }
        if ch(0.5) { onsetPrompt(tv) }
    }
    /// Once a year, if there is room among this year's prompts.
    func lifeLink(_ n: Int) {
        guard c.alive, c.age >= 16 else { return }
        if let f = c.famName, c.prison == nil {
            c.famName = nil
            linkP("name", "Acting", "The family name", "People still talk about \(f.from)'s work on screen. If you ever want to act, that name opens doors, and it follows you through them.",
                  [["Use the name", "Callbacks +15, some fame, standing −8"], ["Your own name", "Standing +6, no favors"]], opts(["Use the family name", "Make your own name"]), ["fame": String(f.fame)])
            return
        }
        if n >= 2 || c.prison != nil { return }
        if let sh = c.actor?.show, sh.year == c.age { actorLink(true); if s.pending != nil { return } }
        guard let b = c.biz else { return }
        if b.run != true, b.years >= 2, b.wed == nil, let m = partner, ch(m.close < 50 ? 0.25 : 0.12) {
            let cost = Pr.px(8000); c.biz?.wed = c.age
            linkP("wed", "Business", "Married to the business", "\(m.first) says you're married to \(b.name), not to \(m.g == "male" ? "him" : "her").",
                  [["Cut back", "Company performance −12"], ["Take a trip", Fmt.money(cost)], ["Keep going", "\(m.first) −15, performance +4"]],
                  opts([("Cut back your hours", true), ("Take a trip together", c.money >= cost), ("The company needs me", true)]), ["who": m.id, "cost": String(cost)], [PMeter(label: "Relationship", value: m.close)])
            return
        }
        if let w = b.wed, c.age - w >= 5 { c.biz?.wed = nil }
    }
    /// A divorce reaches the company too.
    func splitCompany(_ p: Person) {
        guard let b = c.biz, b.stake >= 5 else { return }
        let share = jsRound(Double(bizStake(b)) * 0.3)
        if share < 1 { return }
        linkP("split", "Business", "Dividing the company", "\(p.first)'s lawyer wants a piece of \(b.name).", [["Hand over shares", "30% of your stake"], ["Buy them out", Fmt.money(share)], ["Company borrows it", Fmt.money(share)]],
              opts([("Hand over shares", true), ("Pay from your own money", c.money >= share), ("Let the company borrow it", Double((b.loan ?? 0) + share) <= Double(bizValue(b)) * 0.6)]), ["n": String(share), "who": p.first + " " + p.last])
    }
    func resolveLink(_ p: Pending, _ i: Int) {
        let x = p.ctx ?? [:], cost = Int(x["cost"] ?? "") ?? 0, n = Int(x["n"] ?? "") ?? 0, tv = x["slot"] == "show", who = person(x["who"] ?? "")
        func perf(_ d: Int) { if tv { if let v = c.actor?.show?.perf { c.actor?.show?.perf = clamp(v + d) } } else if let v = c.actor?.film?.perf { c.actor?.film?.perf = clamp(v + d) } }
        func later() { if tv { c.actor?.show?.year = c.age + 1 } else { c.actor?.film?.year = c.age + 1 } }
        func bp(_ d: Int) { if let v = c.biz?.perf { c.biz?.perf = clamp(v + d) } }
        switch p.id ?? "" {
        case "ceo": ceoAnswer(x, i)
        case "onset": onsetResolve(x, i)
        case "spoil": spoilerResolve(x, i)
        case "wages":
            let name = x["name"] ?? "the company"
            if i == 0 { c.money -= n; add("karma", 10); write("You paid the last wages at \(name) out of your own pocket. The staff won't forget it.", "+Karma") }
            else { add("karma", -10); add("mood", -3); write("You walked away from the last payroll at \(name).", "−Karma") }
        case "name":
            if c.actor == nil { c.actor = ActorCareer() }
            if i == 0 {
                c.actor?.nep = true; c.actor?.renown = max(c.actor?.renown ?? 0, Int(x["fame"] ?? "") ?? 0); repAdd(-8)
                write("You'll audition under the family name. Doors open faster, and people whisper.")
            } else { repAdd(6); write("You decided any credit you earn will be your own.") }
        case "care":
            guard let b = c.biz else { return }
            if i == 0, let d = who { c.biz?.care = "family"; c.biz?.careFit = 30 + jsRound(Double(d.smarts ?? 50) * 0.5); closer(d.id, 4); write("\(d.first) is running \(b.name) while you're away.") }
            else if i == 2 { bizExit(jsRound(Double(bizCapValue(b)) * 0.6), "You sold \(b.name) in a hurry.") }
            else { c.biz?.care = "hire"; write("A caretaker is running \(b.name) for 10% of the profit.") }
        case "split":
            guard var b = c.biz else { return }
            if i == 1 && c.money >= n { c.money -= n; write("You paid \(Fmt.money(n)) to keep all of your shares.") }
            else if i == 2 { c.biz?.loan = (b.loan ?? 0) + n; write("\(b.name) borrowed \(Fmt.money(n)) to settle the divorce.") }
            else {
                let cut = b.stake * 0.3, name = x["who"] ?? "Your ex"
                b.own = b.stake - cut; b.holders = (b.holders ?? []) + [BizHolder(name: name, pct: cut)]; b.salary = min(b.salary, bizPayMax(b)); c.biz = b
                write("\(name) now owns \(jsRound(cut))% of \(b.name).")
            }
        case "wed":
            if i == 0 { bp(-12); if let q = who { closer(q.id, 12) }; add("stress", -6); write("You left the office on time all year. Things feel better at home.") }
            else if i == 1 { c.money -= cost; if let q = who { closer(q.id, 7) }; add("mood", 4); write("You took a real trip together and only checked your phone twice.") }
            else { bp(4); if let q = who { closer(q.id, -15) }; write("You chose the company. \(who?.first ?? "Your partner") went quiet.") }
        case "set":
            let F = linkFamily
            if i == 0 { c.money -= cost; F.forEach { closer($0.id, 6) }; write("Your family came along for the shoot. It cost \(Fmt.money(cost)) and was worth it.") }
            else if i == 1 { perf(-6); add("stress", 5); F.forEach { closer($0.id, 3) }; write("You flew home every chance you got. You were tired on set.") }
            else { perf(6); F.forEach { closer($0.id, -10) }; write("You stayed on set and gave it everything. You missed a lot at home.") }
        case "clash":
            if x["job"] == "1" {
                if i == 0 { if let j = c.job { c.money -= jsRound(Double(j.salary) * 0.4) }; write("You took unpaid leave to film.") }
                else if i == 1 { add("stress", 15); if let v = c.job?.perf { c.job?.perf = clamp(v - 15) }; write("You worked days and filmed nights. Your boss noticed.") }
                else { let t = c.job.map { jobTitle($0).lowercased() } ?? ""; if c.job != nil { endJob() }; write("You quit your job" + (t.isEmpty ? "" : " as " + t) + " to act.") }
            } else if i == 0 { bp(-10); write("A deputy ran \(c.biz?.name ?? "the company") while you filmed. Things slipped a little.") }
            else if i == 1 { add("stress", 15); bp(-6); perf(-6); write("You took calls between takes. Both jobs got half of you.") }
            else { perf(-10); bp(3); write("The company came first. You turned up on set underprepared.") }
        case "fit":
            if i == 0 {
                if ch(0.35) { add("health", -15); later(); write("You collapsed on the first week of filming. The production was pushed back a year.", "−15 Health") }
                else { add("stress", 6); perf(4); write("You pushed through, and the strain gave the part an edge.") }
            } else if i == 1 { repAdd(-3); add("stress", -12); later(); write("The studio agreed to wait a year. They weren't happy.") }
            else {
                c.money -= cost; add("stress", -15); add("health", 8); c.addict.alcohol = clamp(c.addict.alcohol - 25); if c.habits.drink == "heavy" { c.habits.drink = "social" }; perf(-5)
                write("You got help before filming started. You lost some rehearsal time, and it was the right call.")
            }
        default: break
        }
    }
}
