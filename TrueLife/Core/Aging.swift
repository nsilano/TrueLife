import Foundation

extension Game {
    func mortality(_ a: Int) -> Double { a < 1 ? 0.002 : a < 50 ? 0.0006 : 0.0012 * exp(Double(a - 50) / 9.5) }

    /// One birthday: everything that happens in a year, in order.
    public func ageUp() {
        guard c.alive, s.pending == nil else { return }
        if zeroHealth() { return }
        let oldFame = fame; news = []
        c.age += 1; c.yr = YearFlags(); s.log.append(LogYear(age: c.age))
        if c.age >= 16, var h = c.held, !h.isEmpty { c.held = nil; if c.car == nil, let i = h.firstIndex(where: { !$0.isStored }) { c.car = h.remove(at: i) }; c.parked = (c.parked ?? []) + h; write("The cars your parent left you are finally yours to drive.") }
        // Career prompts are held back so ordinary life still happens in the same year.
        var held: [Pending] = []
        dirYear(); held += takePrompts()
        actorAnnual(); held += takePrompts()
        bizYear(); held += takePrompts()
        judYear(); held += takePrompts()
        if c.prison != nil { yPrison() } else { yFugitive() }
        yPeople(); childActorYear()
        if c.prison == nil { ySchool(); yWork() }
        yBirth(); yHabits(); yDisease(); yConditions(); yMoney(); ySocial(); yHome()
        yStats()
        yVisa()
        childActorOffer(); drivePrompt(); ceoOffer()
        if c.prison == nil || ch(0.5) { rollEvents() }
        rollTenantEvent(); rollKidEvent()
        if c.alive && s.pending == nil && c.prison == nil { yearMeet(c.age < 5 ? nil : c.age < 18 ? "school" : hasWork ? "work" : "town") }
        if c.alive {
            let own = takePrompts()
            lifeLink(held.count); held += takePrompts() + own
            held = held.map(livingNominees)
            while let p = held.first, stalePrompt(p) { held.removeFirst() }
            if !held.isEmpty { s.pending = held.removeFirst(); s.pq = held.isEmpty ? nil : held }
        }
        checkDeath(); newsCards(); fameMood(oldFame)
        s.peak = max(s.peak, c.money); s.peakNet = max(s.peakNet, netWorth)
        if c.alive, let held = c.statDev { for (k, v) in held { devPut(k, v) } } // held by the developer console, after everything else in the year
    }

    func yStats() {
        let t1 = factors().T
        c.fit = clamp(Double(c.fit) + Double(t1["fitness"]! - c.fit) / 3)
        c.stress = clamp(Double(c.stress) + Double(t1["stress"]! - c.stress) / 2)
        let t2 = factors().T
        c.st.health = clamp(Double(c.st.health) + Double(t2["health"]! - c.st.health) * 0.35 + Double(ri(-2, 2)))
        c.st.mood = clamp(Double(c.st.mood) + Double(t2["mood"]! - c.st.mood) * 0.5 + Double(ri(-3, 3)))
        c.st.charm = clamp(Double(c.st.charm) + Double(t2["charm"]! - c.st.charm) * 0.25)
        c.st.smarts = clamp(Double(c.st.smarts) + Double(t2["smarts"]! - c.st.smarts) * 0.3)
        c.st.energy = factors().T["energy"]!
        c.calm = max(0, c.calm / 2); c.glow = max(0, c.glow / 2)
        c.surgery = max(0, c.surgery - 1); c.fresh = max(0, c.fresh / 2)
        if c.age > 25 && c.learn > 0 { c.learn = max(0, c.learn - 0.5) }
    }

    // MARK: School
    func ySchool() {
        schoolYear()
        let a = c.age
        if a == 5 && c.ed.stage == "none" {
            c.ed.stage = "elementary"
            c.ed.grades = min(95, max(35, c.st.smarts + ri(-10, 15)))
            write("You started elementary school."); return
        }
        if a == 11 && c.ed.stage == "elementary" { c.ed.stage = "middle"; write("You moved up to middle school.") }
        else if a == 14 && c.ed.stage == "middle" { c.ed.stage = "high"; write("You started high school.") }
        else if a == 18 && c.ed.stage == "high" {
            c.ed.stage = "finished"
            if c.ed.grades >= 22 {
                c.ed.diploma = true; add("mood", 8); c.glow += 4
                write(c.ed.grades >= 85 ? "You graduated from high school with honors!" : "You graduated from high school!", "+8 Mood")
                if c.prison == nil {
                    queueP(Pending(kind: "grad", id: "grad", title: "You Graduated!", cat: "School",
                        text: "You graduated from high school\(c.ed.grades >= 85 ? " with honors" : "")! What's next for you?",
                        choices: [PChoice(id: 0, text: "Go to college"), PChoice(id: 1, text: "Join the workforce"), PChoice(id: 2, text: "Join the military"), PChoice(id: 3, text: "Take some time off")]))
                }
            } else { tell("school", "Your grades weren't good enough to graduate high school.", h: "No diploma", p: 75, tone: "no") }
            return
        }
        if inSchool || inCollege {
            let t = min(97, c.st.smarts + 6 + jsRound((pull("grades") - 0.6 * edge("smarts")) * 20))
            let g = Double(c.ed.grades) + Double(Int(Double(t - c.ed.grades) / 4)) + Double(ri(-5, 5)) - (c.st.energy < 25 ? 4 : 0) - (c.habits.drink == "heavy" ? 6 : 0)
            c.ed.grades = clamp(g)
            learn(c.ed.grades >= 50 ? 3 : 1.5)
            if c.ed.grades < 25 && ch(0.4) { write("Your report card was rough this year.") }
        }
        tickSchool()
        if c.ed.stage == "college" {
            c.ed.year += 1
            if c.ed.grades < 12 && ch(0.5) { c.ed.stage = "finished"; c.ed.program = nil; tell("school", "You were kicked out of school for failing grades.", h: "Kicked out", p: 75, tone: "no") }
            else if c.ed.year >= c.ed.years { finishProgram() }
        }
    }

    func degText(_ degree: String) -> String {
        for P in T("PROGRAMS").values where P["degree"].string == degree {
            let n = P["degName"].string
            let l = (n.hasPrefix("MBA") || n.isEmpty) ? n : n.prefix(1).lowercased() + n.dropFirst()
            return "\(Fmt.aOrAn(n)) \(l)"
        }
        return "a degree"
    }

    func finishProgram() {
        let P = T("PROGRAMS")[c.ed.program ?? "university"]
        let field = P["field"].stringOpt ?? c.ed.major ?? "General Studies"
        let deg = P["degree"].string
        c.ed.degrees.append(Degree(id: deg, name: P["degName"].string, field: field, level: P["level"].int, school: c.ed.school))
        c.ed.degree = field; c.ed.stage = "finished"; c.ed.program = nil
        add("mood", 10); c.glow += 5
        let degLine = "\(degText(deg))\(["associate", "bachelor", "master"].contains(deg) ? " in " + field : "")"
        write("You graduated from \(c.ed.school ?? "school") with \(degLine)!", "+10 Mood")
        if c.prison == nil {
            queueP(Pending(kind: "grad", id: "gradc", title: "You Graduated!", cat: "School",
                text: "You graduated from \(c.ed.school ?? "school") and earned \(degLine)! What's next for you?",
                choices: [PChoice(id: 0, text: "Study even more"), PChoice(id: 1, text: "Start job hunting"), PChoice(id: 2, text: "Take some time off")]))
        }
        if deg == "jd" { write("To practice law you still need to pass the bar exam. You'll find it under Licenses in Activities.") }
        if deg == "md" { write("Next step: a residency at a hospital. Look under Medical jobs.") }
        if deg == "rn" { write("You can now work as a nurse.") }
    }

    // MARK: Work
    func yWork() {
        guard var j = c.job else { return }
        if j.bench == true { judWork(); return }
        j.years += 1; j.yal += 1; j.asked = false; j.raised = false
        c.job = j; tickTeam()
        c.exp[j.sector, default: 0] += j.partTime ? 0.5 : 1
        if let g = j.grants, j.years >= g.years, c.lic[g.lic] != true {
            c.lic[g.lic] = true
            write(g.text ?? "You earned a license!", "+" + T("LICENSES")[g.lic]["name"].string)
        }
        if let d = j.danger, ch(d * 6) {
            if ch(0.1) { die("injuries sustained in the line of duty"); return }
            add("health", -ri(6, 14)); add("mood", -6)
            tell("health", pickS(["You were hurt during a training exercise.", "The job left you with scars you can't see and a few you can.", "You took a hard hit on duty and spent weeks recovering."]), "Health down", h: "Hurt on duty", p: 60, tone: "no")
        }
        var d = ri(-8, 5) + drift(pull("work") * 10)
        if c.st.mood < 30 { d -= 4 }; if c.st.energy < 25 { d -= 4 }; if c.addict.alcohol > 60 { d -= 6 }
        if j.hours == "heavy" { add("stress", 4); d += 2 } else if j.hours == "light" { add("stress", -2) }
        j = c.job!
        if c.ed.degree != nil || c.ed.grades >= 85 { d += 1 }
        if let mate = alive.first(where: { $0.rel == "spouse" || $0.rel == "partner" }) { if mate.close >= 70 { d += 2 } else if mate.close < 35 { d -= 3 } }
        j.perf = clamp(j.perf + d)
        // Pay follows performance: strong years earn real raises, average years only keep up with living costs, bad years earn nothing.
        let base = jobs.first { $0.id == j.id }
        let capped = base.map { Double(j.salary) >= Double($0.salary) * pow(j.mult, Double(j.level)) * 1.4 } ?? false
        let pr = isMil(j) || capped ? 0 : j.perf >= 80 ? ri(2, 3) : j.perf >= 65 ? ri(1, 2) : j.perf >= 45 ? 1 : 0
        if pr > 0 {
            j.salary = j.salary * (100 + pr) / 100; c.job = j
            if pr >= 3 { write(j.perf >= 80 ? "Your boss was thrilled with your work. You got a \(pr)% raise and now earn \(Fmt.money(j.salary)) a year." : "Solid reviews earned you a \(pr)% raise. You now earn \(Fmt.money(j.salary)) a year.") }
        } else if j.perf < 30 && !capped && !isMil(j) { c.job = j; write("Your pay didn't change this year. Your reviews were poor.") }
        c.job = j
        // Poor performance has consequences: a warning first, then discipline (military, because you're under contract) or the sack.
        if j.perf < 35 {
            j.low = (j.low ?? 0) + 1; let low = j.low!, mil = j.sector == "military"
            if mil {
                if low == 1 { add("stress", 8); add("mood", -6); j.perf = clamp(j.perf + 8); c.job = j; write("Your commanding officer gave you extra duty for poor performance.", "Stress up · " + MINUS + "6 Mood") }
                else if low == 2 { j.salary = j.salary * 92 / 100; c.job = j; add("mood", -8); tell("work", "You were disciplined and lost part of your pay. You now earn \(Fmt.money(j.salary)) a year.", MINUS + "8 Mood", h: "Pay cut", p: 60, tone: "no") }
                else if j.level > 0 { j.level -= 1; j.salary = isMil(j) ? milPay(j) : Int(Double(j.salary) / j.mult); j.low = 1; c.job = j; add("mood", -12); tell("work", "You were demoted to \(jobTitle(j)) for repeated poor performance.", MINUS + "12 Mood", h: "Demoted", p: 65, tone: "no", row: ["New salary", Fmt.money(j.salary)]) }
                else { endJob(); add("mood", -15); tell("work", "Your contract was ended with an administrative discharge for poor performance.", MINUS + "15 Mood", h: "Discharged", p: 75, tone: "no"); return }
            } else if low == 1 && j.perf >= 15 {
                c.job = j; add("stress", 6); write("Your boss gave you a written warning about your performance. Improve or risk losing your job as \(jobTitle(j).lowercased()).", "Stress up")
            } else if ch(min(0.85, 0.12 + Double(35 - j.perf) / 50 + 0.2 * Double(low - 1))) {
                endJob(); add("mood", -12); tell("work", "You were fired from your job as \(jobTitle(j).lowercased()) for poor performance.", MINUS + "12 Mood", h: "You're fired", p: 75, tone: "no"); return
            } else { c.job = j; write("Your boss is watching your performance closely. Your job is on the line.") }
        } else { j.low = 0; c.job = j }
        if isMil(j) { milYear(); return }
        if j.perf >= 75 && j.yal >= 2 && canPromote(j) && ch(min(0.9, j.promo * swing("promo", 0.6) * (j.perf >= 90 ? 1.4 : 1) * (c.ed.diploma ? 1 : 0.7) * (c.ed.degree != nil || c.ed.grades >= 85 ? 1.15 : 1))) {
            let ot = jobTitle(j), os = j.salary
            j.level += 1; j.yal = 0; j.salary = Int(Double(j.salary) * j.mult); c.job = j
            notices.append(payModal("promo", j, ot, os))
            add("mood", 8); c.glow += 3
            write("You were promoted to \(jobTitle(j))!", "Salary \(Fmt.money(j.salary)) · +8 Mood")
        }
    }

    // MARK: People
    func yPeople() {
        var notes: [News] = []; var hit = 0
        // Castmates drift away a year after the project wraps, unless you chose to stay in touch.
        if c.people.contains(where: { $0.rel == "cast" }) {
            let a = c.actor
            let members = (a?.film?.cast ?? []) + (a?.show?.cast ?? []) + (a?.fr ?? []).flatMap { $0.cast }
            let keep = Set(members.compactMap { $0.id } + (c.dir?.proj?.cast ?? []).compactMap { $0.a?.id })
            for i in c.people.indices where c.people[i].rel == "cast" {
                if keep.contains(c.people[i].id) { c.people[i].wrapAge = nil } else if c.people[i].wrapAge == nil { c.people[i].wrapAge = c.age }
            }
            c.people.removeAll { $0.rel == "cast" && $0.kept != true && $0.actorRelation == nil && c.age > ($0.wrapAge ?? c.age) }
        }
        for i in c.people.indices {
            guard c.people[i].alive else { continue }
            c.people[i].age += 1
            let p = c.people[i]
            let dies = p.rel == "pet" ? p.age >= (p.life ?? 99) : ch(mortality(p.age))
            if dies {
                c.people[i].alive = false
                if p.rel == "cast" && p.kept != true && p.actorRelation == nil { continue }
                hit += p.rel == "cast" ? (p.close >= 60 ? 5 : 0) : p.rel == "friend" ? 5 : p.rel == "pet" ? 8 : 12
                let pet = p.rel == "pet", pal = p.rel == "friend" || p.rel == "cast"
                notes.append(News(g: "family", t: pet ? "Your \(p.species ?? "pet") \(p.first) passed away at \(p.age)." : "Your \(relLabel(p).lowercased()) \(p.first) passed away at \(p.age).", p: pet || pal ? 60 : 90,
                                  h: pet ? "Goodbye, \(p.first)" : pal ? "You lost a friend" : isRomantic(p.rel) || p.rel == "child" ? "You lost \(p.first)" : "A death in the family", tone: "no", ic: pet ? "paw" : "heartx", who: [c.people[i]]))
                if p.rel == "mother" || p.rel == "father" { inherit(p, &notes) }
                continue
            }
            let dec: (Int, Int) = ["mother": (0, 3), "father": (0, 3), "sibling": (0, 3), "friend": (1, 5), "cast": (0, 4), "partner": (0, 4), "spouse": (0, 4), "child": (0, 2), "pet": (0, 2)][p.rel] ?? (0, 2)
            c.people[i].close = clamp(p.close - max(0, ri(dec.0, dec.1) - (p.rel == "pet" ? 0 : drift(pull("keep") * 2))) - (c.prison != nil ? ri(2, 6) : 0))
            if p.rel == "child" && p.age == 18 { notes.append(News(g: "family", t: "Your \(relLabel(p).lowercased()) \(p.first) turned 18 and moved out.", h: "All grown up", ic: "home", who: [c.people[i]])) }
        }
        var leaving = Set<String>()
        for p in alive {
            if p.rel == "friend" && p.close <= 5 { leaving.insert(p.id); let full = !p.last.isEmpty && alive.contains { $0.id != p.id && $0.first == p.first }; write("You and \(p.first)\(full ? " " + p.last : "") drifted apart.") }
            else if isRomantic(p.rel) && (p.close <= 12 || (c.prison != nil && ch(0.25))) && ch(0.5) {
                leaving.insert(p.id); hit += 10
                notes.append(News(g: "family", t: p.rel == "spouse" ? "\(p.first) filed for divorce." : "\(p.first) broke up with you.", p: 80, h: p.rel == "spouse" ? "Divorce papers" : "It's over", tone: "no", ic: "heartx", who: [p]))
                if p.rel == "spouse" { splitCompany(p) }
            }
        }
        c.people.removeAll { leaving.contains($0.id) }
        add("mood", -hit); for n in notes { tell(n.g, n.t, h: n.h, p: n.p, tone: n.tone, ic: n.ic, who: n.who) }
        for i in c.people.indices where c.people[i].alive && c.people[i].grudge == true { c.people[i].close = clamp(c.people[i].close - 3); if ch(0.25) { c.people[i].grudge = nil } }
        yHeat()
        yFamily()
    }

    /// Family and partners carry weight every year: a good home steadies you, a bad one or nobody at all wears you down.
    func yHeat() {
        guard let h = c.heat, h > 0 else { return }
        if c.prison != nil { c.heat = nil; return }
        if h >= 60 {
            add("stress", 6); if c.job?.perf != nil { c.job?.perf = clamp((c.job?.perf ?? 0) - 4) }
            if let m = alive.first(where: { $0.rel == "spouse" || $0.rel == "partner" }), let i = c.people.firstIndex(where: { $0.id == m.id }) { c.people[i].close = clamp(c.people[i].close - 4) }
            write("The police have been asking about you. People around you are nervous.", "+Stress")
        }
        c.heat = max(0, h - 15)
    }
    func addHeat(_ n: Int) { c.heat = min(100, (c.heat ?? 0) + n) }

    // MARK: Home life for children
    func homeAct(_ kind: String, _ k: String) -> Result {
        if c.age > 17 { return NO("You've outgrown that.") }
        let par = parents, sib = ppl("sibling")
        if kind == "chores" {
            if k == "babysit" && c.age < 11 { return NO("You're too young to babysit.") }
            let pay = Pr.px(k == "babysit" ? ri(20, 40) : k == "lawn" ? ri(10, 25) : ri(3, 10))
            c.money += pay; for x in par { closer(x.id, 3) }; add("mood", -1); add("karma", 1)
            return R("You " + (k == "babysit" ? "babysat" : k == "lawn" ? "mowed the lawn" : "tidied up") + " and earned \(Fmt.money(pay)). Your family noticed.")
        }
        guard let p = par.first else { return NO("There's nobody at home to ask.") }
        if kind == "ask" {
            let rich = c.wealth == "rich" ? 0.2 : c.wealth == "poor" ? -0.2 : 0, big = k != "allowance"
            if ch((big ? 0.15 : 0.5) + Double(p.close) / (big ? 300 : 200) + rich) {
                if big { add("mood", k == "trip" ? 14 : 10); if k == "bike" { add("health", 3) }; if k == "console" { add("smarts", 1) }; return R("\(p.first) said yes to the \(k == "trip" ? "family trip" : k == "bike" ? "new bike" : "game console")!") }
                let amt = Pr.px(c.wealth == "rich" ? ri(60, 150) : c.wealth == "poor" ? ri(5, 20) : ri(20, 60)); c.money += amt; return R("\(p.first) gave you \(Fmt.money(amt)).")
            }
            closer(p.id, -3); add("mood", big ? -6 : -3); return NO("\(p.first) said no.")
        }
        if sib.isEmpty { return NO("You don't have a brother or sister.") }
        let s = sib[ri(0, sib.count - 1)]
        if k == "prank" { closer(s.id, -6); add("mood", 5); if ch(0.3) { closer(p.id, -6); return NO("You pranked \(s.first), got caught and were grounded.") }; return R("You pranked \(s.first). It was worth it.") }
        closer(s.id, 8); add("karma", 2); add(k == "teach" ? "smarts" : "mood", 2)
        return R(k == "teach" ? "You helped \(s.first) with homework." : "You and \(s.first) spent the afternoon playing.")
    }

    func yFamily() {
        guard c.age >= 18, c.prison == nil, c.alive else { return }
        let living = alive, mate = living.first { $0.rel == "spouse" || $0.rel == "partner" }, kids = living.filter { $0.rel == "child" }, close = living.filter { $0.close >= 60 }
        if let m = mate, m.close >= 70 { add("mood", 4); add("stress", -4); add("health", 1); write("Life with \(m.first) kept you steady this year.", "+Mood · less stress") }
        else if let m = mate, m.close < 35 { add("mood", -5); add("stress", 6); write("Things are tense with \(m.first), and it is following you to work.", "−Mood · more stress") }
        if kids.contains(where: { $0.close >= 70 }) { add("mood", 2) } else if !kids.isEmpty && kids.allSatisfy({ $0.close < 30 }) { add("mood", -3); write("Your children barely speak to you.", "−3 Mood") }
        if close.isEmpty { add("mood", -4); add("stress", 3); add("health", -1); write("You felt alone this year. There was nobody you could really lean on.", "−Mood · −Health") }
        if c.money < Pr.px(500), let h = close.first(where: { $0.close >= 75 && $0.rel != "child" && $0.rel != "pet" }), c.helpAge == nil || c.age - c.helpAge! >= 5 {
            c.helpAge = c.age; c.money += Pr.px(2000); write("\(h.first) saw you were struggling and helped out with \(Fmt.money(Pr.px(2000))).")
        }
    }

    func inherit(_ p: Person, _ notes: inout [News]) {
        if c.wealth == "poor" { return }
        if c.age < 18 { notes.append(News(g: "family", t: "\(p.first)'s estate was left in the care of your family until you grow up.", p: 55, h: "An inheritance", ic: "wallet")); return }
        let otherParent = !parents.isEmpty, sibs = ppl("sibling").count + 1
        var estate = c.wealth == "rich" ? ri(400_000, 4_000_000) : ri(20_000, 150_000)
        if otherParent { estate = Int(Double(estate) * 0.3) }
        let share = estate / sibs
        if share < 1000 { return }
        c.money += share; notes.append(News(g: "family", t: "You inherited \(Fmt.money(share)) from \(p.first).", p: 55, h: "An inheritance", ic: "wallet"))
    }

    // MARK: Habits & health
    func yHabits() {
        if c.habits.smoke { c.smokeYears += 1; c.addict.nicotine = min(100, c.addict.nicotine + 15) } else { c.addict.nicotine = max(0, c.addict.nicotine - 20) }
        if c.habits.drink == "heavy" { c.heavyYears += 1; c.addict.alcohol = min(100, c.addict.alcohol + 12) }
        else if c.habits.drink == "social" { c.addict.alcohol = max(0, min(100, c.addict.alcohol + (c.addict.alcohol > 40 ? 2 : -3))) }
        else { c.addict.alcohol = max(0, c.addict.alcohol - 15) }
        c.addict.gambling = max(0, c.addict.gambling - 6)
        if !c.habits.smoke && c.addict.nicotine > 70 && ch(0.3) { c.habits.smoke = true; tell("health", "The cravings won. You started smoking again.", h: "Old habits", tone: "no") }
        if c.habits.drink != "heavy" && c.addict.alcohol > 70 && ch(0.3) { c.habits.drink = "heavy"; tell("health", "You slipped back into heavy drinking.", h: "Old habits", tone: "no") }
        if c.addict.alcohol >= 60 && c.age >= 18 && ch(0.12) {
            let before = c; add("health", -5); c.st.mood = clamp(c.st.mood - 5)
            write(pickS(["You blacked out at a party and woke up somewhere unfamiliar.", "You missed a family event because you were drunk.", "Your drinking scared someone close to you."]), diff(before, c))
        }
    }

    /// Youngest age each illness can be diagnosed. Illnesses that aren't listed can come at any age.
    static let condMin = ["anxiety": 8, "depression": 10, "migraines": 10, "acne": 10, "insomnia": 13, "back_pain": 18, "obesity": 12, "high_blood_pressure": 25, "liver_disease": 25, "lung_cancer": 30, "heart_disease": 30, "arthritis": 45, "dementia": 65]
    static func condAge(_ id: String, _ age: Int) -> Bool { age >= (condMin[id] ?? 0) }
    /// Serious diseases come from age and lifestyle, not luck alone.
    func diseaseRisks() -> [(String, Double)] {
        let a = Double(c.age), h = c.habits
        let sed = h.exercise == "none" && c.age >= 18, junk = h.diet == "junk", obese = hasCond("obesity")
        let smk = h.smoke || c.smokeYears > 10, heavy = h.drink == "heavy"
        let fitBonus = c.fit > 70 ? 0.6 : 1.0
        func B(_ b: Bool, _ x: Double) -> Double { b ? x : 1 }
        var R: [(String, Double)] = []
        R.append(("obesity", junk && sed && c.age >= 14 ? 0.15 : (junk || sed) ? 0.03 : 0))
        R.append(("cancer", c.age < 25 ? 0.0002 : 0.0004 * exp((a - 40) / 12)))
        R.append(("lung_cancer", smk && c.age >= 30 ? 0.0006 * exp((a - 40) / 15) * (1 + Double(min(30, c.smokeYears)) / 20) * (c.habits.smoke ? 1.0 : 0.5) : 0))
        R.append(("heart_disease", c.age < 30 ? 0 : 0.0007 * exp((a - 40) / 11) * B(junk, 1.8) * B(sed, 1.6) * B(smk, 2) * B(obese, 2) * B(c.stress > 60, 1.4) * fitBonus))
        R.append(("diabetes", c.age < 20 ? 0.0003 : 0.0008 * exp((a - 30) / 15) * B(junk, 2.5) * B(obese, 3) * B(sed, 1.5)))
        R.append(("high_blood_pressure", c.age < 25 ? 0 : 0.003 * exp((a - 30) / 15) * B(c.stress > 60, 1.8) * B(junk, 1.5) * B(heavy, 1.5) * fitBonus))
        R.append(("liver_disease", heavy && c.age >= 25 ? 0.0025 * (1 + Double(min(30, c.heavyYears)) / 8) : 0))
        R.append(("pneumonia", c.age < 65 ? (smk ? 0.002 : 0.0005) : 0.008 * exp((a - 65) / 10) * B(smk, 2)))
        R.append(("arthritis", c.age < 45 ? 0 : 0.01 * exp((a - 45) / 20) * B(obese, 2)))
        R.append(("depression", c.st.mood < 30 ? 0.15 : c.stress > 70 ? 0.08 : 0.01))
        R.append(("anxiety", c.stress > 65 ? 0.08 : 0.005))
        R.append(("dementia", c.age < 65 ? 0 : 0.002 * exp((a - 65) / 7)))
        R.append(("migraines", c.age >= 10 && c.age < 60 ? 0.006 * B(c.stress > 60, 2) : 0))
        return R
    }

    func yDisease() {
        for (id, p) in diseaseRisks() {
            if hasCond(id) || !Game.condAge(id, c.age) || !ch(p * swing("ill", 0.5)) { continue }
            c.conds.append(id)
            let K = T("CONDS")[id], n = K["name"].string.lowercased(), h = K["h"].int
            let why: String = ["lung_cancer": " Years of smoking caught up with you.", "liver_disease": " The drinking took its toll.", "obesity": " Junk food and the couch caught up with you.", "heart_disease": c.habits.diet == "junk" ? " Your diet didn't help." : ""][id] ?? ""
            tell("health", id == "depression" ? "A heavy fog settled over you. You were diagnosed with depression." : id == "obesity" ? "Your doctor told you that you're now medically obese." + why : "You were diagnosed with \(n)." + why, "Got " + n, h: h >= 5 ? "Bad news from the doctor" : "A diagnosis", p: h >= 5 ? 80 : ["depression", "anxiety"].contains(id) ? 60 : 45, tone: "no",
                 row: [K["name"].string, [("Health", h * 4), ("Mood", K["m"].int), ("Energy", K["e"].int)].filter { $0.1 != 0 }.map { "\($0.0) \(MINUS)\($0.1)" }.joined(separator: " · ")],
                 foot: K["dc"].double <= 0 ? nil : "A doctor may be able to treat it. You'll find one under Activities.")
        }
        if c.age >= 2 && ch(0.07 * swing("ill", 0.8)) {
            let id = ch(0.6) ? "cold" : "flu"
            if !hasCond(id) { c.conds.append(id); write(id == "cold" ? "You caught a nasty cold." : "You came down with the flu.", "Got " + T("CONDS")[id]["name"].string.lowercased()) }
        }
    }

    func yConditions() {
        var cleared: [String] = []
        c.conds = c.conds.filter { id in
            var p = T("CONDS")[id]["nc"].double
            if id == "obesity" && (c.habits.diet == "healthy" || c.habits.exercise == "regular" || c.habits.exercise == "intense") { p = 0.5 }
            if id == "depression" && c.st.mood > 60 { p += 0.25 }
            if id == "anxiety" && c.stress < 35 { p += 0.3 }
            if ch(p) { cleared.append(id); return false }
            return true
        }
        for id in cleared {
            let K = T("CONDS")[id], t = "Your \(K["name"].string.lowercased()) cleared up."
            if K["h"].int >= 5 || ["depression", "diabetes"].contains(id) { tell("health", t, h: "You got better", p: 42, tone: "yes") } else { write(t) }
        }
    }

    // MARK: Money
    /// Yearly value change: about 3% a year, plus or minus the housing market. A well-kept place gains more; a neglected one slides.
    @discardableResult
    func appreciate(_ p: inout Home, _ mkt: Double) -> Double {
        let cd = Double(p.cond ?? 60)
        let g = 0.03 + (cd - 60) / 1000 + (cd < 40 ? (cd - 40) / 500 : 0) + mkt + (rnd() - 0.5) * 0.05
        p.value = max(1, jsRound(Double(p.value) * (1 + g))); p.trend = (g * 1000).rounded() / 10
        return g
    }
    func yMoney() {
        let a = c.age
        var inc: [FinRow] = [], exp: [FinRow] = []
        employeeActions = []; staffRenew(&exp); staffSocial()
        let iv = invYear()
        if let j = c.job { inc.append(FinRow(name: jobTitle(j), amount: j.vol ? jsRound(Double(j.salary) * (0.35 + rnd() * 1.5)) : j.salary)) }
        let acting = actingUntaxed()
        if acting > 0 { inc.append(FinRow(name: "Acting income (after commission)", amount: acting)) }
        // These were deposited when they were earned; here they are listed and taxed.
        let ceo = c.bizPay ?? 0
        let early: [(String, Int)] = [("Residuals", c.actor?.residLast ?? 0), ("Endorsements", c.actor?.endorsementLast ?? 0), ("Teaching and tours", c.actor?.legacyPay ?? 0), ("Directing", c.dirPay ?? 0), ("CEO salary", ceo), ("Dividends and bonuses", c.bizDiv ?? 0)].filter { $0.1 > 0 }
        let paid = acting + early.reduce(0) { $0 + $1.1 }
        for x in early { inc.append(FinRow(name: x.0, amount: x.1)) }
        c.bizPay = nil; c.bizDiv = nil; c.dirPay = nil; c.actor?.legacyPay = nil
        var royal = 0
        if var y = c.royal { royal = y.pay; inc.append(FinRow(name: "Residuals from " + y.from, amount: royal)); y.left -= 1; c.royal = y.left <= 0 ? nil : y }
        if iv.cash > 0 { inc.append(FinRow(name: "Dividends and interest", amount: iv.cash)) }
        if let va = c.mil?.va, va > 0 { inc.append(FinRow(name: "Veterans disability", amount: va)) }
        if let p = c.mil?.pension, p > 0 { inc.append(FinRow(name: "Military pension", amount: p)) }
        if c.retired && c.pension > 0 { inc.append(FinRow(name: "Pension", amount: c.pension)) }
        if statePension > 0 { inc.append(FinRow(name: a >= 65 ? "Senior benefits" : "State pension", amount: statePension)) }
        else if a >= 18 && ci["un"].int > 0 && !hasWork && c.biz == nil && !c.retired && !inCollege && c.prison == nil && homeKind != "parents" && a < ci["pen"][0].int { inc.append(FinRow(name: "Unemployment assistance", amount: ci["un"].int)) }
        if let sp = ppl("spouse").first, sp.age >= 18, let i = sp.income, i > 0 { inc.append(FinRow(name: sp.first + "'s income", amount: Int(Double(i) * 0.4))) }
        for r in socialIncomeRows() { inc.append(FinRow(name: r.0, amount: r.1)) }
        for k in ["art", "music", "writing"] where a >= 14 && (c.skills[k] ?? 0) >= 70 {
            let v = ri(0, Int(Double(c.skills[k]!) * 60))
            if v > 0 { inc.append(FinRow(name: T("HOBBIES")[k]["name"].string + " on the side", amount: v)) }
        }
        if a >= 6 && a < 18 && !parents.isEmpty && c.prison == nil {
            let best = parents.map { $0.close }.max() ?? 0
            let al = jsRound(Double(a) * Double(c.wealth == "rich" ? ri(40, 160) : c.wealth == "middle" ? ri(8, 35) : ri(0, 8)))
            if best >= 45 && al > 0 { inc.append(FinRow(name: "Allowance from your parents", amount: al)) }
        }
        var pRev = 0
        let rentalStart = exp.count
        pmStart()
        for i in c.props.indices {
            let cash = c.money, deposit = c.props[i].tn?.depHeld ?? 0
            var r = tickRental(i)
            pmManage(i)
            if r == 0, let tenant = c.props[i].tn { r = tenant.rent * 10 }
            if r > 0 { inc.append(FinRow(name: "Rent: " + (c.props[i].name ?? "property"), amount: r)); pRev += r }
            let costs = cash - c.money + (c.props[i].tn?.depHeld ?? 0) - deposit
            if costs > 0 { c.money += costs; exp.append(FinRow(name: "Rental repairs & care: " + (c.props[i].name ?? "property"), amount: costs)) }
        }
        pmPay(pRev, &exp)
        var rentalBills = Array(exp.dropFirst(rentalStart))
        if c.home.roomer == true && homeKind == "own" { inc.append(FinRow(name: "Rent: spare room", amount: roomRent(c.home))) }
        let gross = inc.reduce(0) { $0 + $1.amount }
        var taxable: Int = (c.job?.salary ?? 0) + (c.retired ? c.pension : 0) + (c.mil?.pension ?? 0)
        taxable += paid + royal
        let tax = taxOn(taxable); if tax > 0 { exp.append(FinRow(name: "Income tax", amount: tax)) }
        let soc = payrollOn((c.job?.salary ?? 0) + ceo); if soc > 0 { exp.append(FinRow(name: "Social contributions", amount: soc)) }
        if a >= 18 && ci["ins"].int > 0 && (hasWork || c.retired) && c.prison == nil && homeKind != "parents" { exp.append(FinRow(name: "Health insurance", amount: ci["ins"].int)) }
        let home = homeJSON, kind = homeKind
        if kind == "rent" {
            let split = (!ppl("spouse").isEmpty || ppl("partner").contains { $0.liveIn == true }) ? 0.5 : 1.0
            exp.append(FinRow(name: "Rent", amount: jsRound(Double(home["rent"].int) * split)))
        }
        if kind == "own" {
            if c.home.mortgage > 0 {
                let pay = min(c.home.pay, jsRound(Double(c.home.mortgage) * 1.06))
                exp.append(FinRow(name: "Mortgage", amount: pay))
                c.home.mortgage = max(0, jsRound(Double(c.home.mortgage) * 1.06 - Double(pay)))
                if c.home.mortgage == 0 { c.home.pay = 0 }
            }
            exp.append(FinRow(name: "Home upkeep", amount: upkeepOf(c.home)))
        }
        let propertyStart = exp.count
        let hmkt = (rnd() - 0.5) * 0.05   // the housing market: booms and busts that hit every property alike
        for i in c.props.indices {
            let p = c.props[i], nm = p.name ?? "property"
            if p.mortgage > 0 {
                let pay = min(p.pay, jsRound(Double(p.mortgage) * 1.06))
                exp.append(FinRow(name: "Mortgage: " + nm, amount: pay))
                c.props[i].mortgage = max(0, jsRound(Double(p.mortgage) * 1.06 - Double(pay)))
                if c.props[i].mortgage == 0 { c.props[i].pay = 0 }
            }
            exp.append(FinRow(name: "Upkeep: " + nm, amount: upkeepOf(p)))
            exp.append(FinRow(name: "Property tax: " + nm, amount: propertyTax(p)))
            c.props[i].cond = max(5, (p.cond ?? 60) - ri(1, 5))
            appreciate(&c.props[i], hmkt)
        }
        rentalBills.append(contentsOf: exp.dropFirst(propertyStart))
        for i in c.garage.indices {
            let g = c.garage[i]
            exp.append(FinRow(name: "Upkeep: " + g.name, amount: jsRound(Double(g.value) * g.up + Double(g.fix))))
            c.garage[i].value = jsRound(Double(g.value) * (1 - g.dep))
            c.garage[i].cond = max(5, g.cond - ri(2, 6))
            var vehicle = c.garage[i]; staffGarageService(&vehicle, &exp); c.garage[i] = vehicle
        }
        if c.prison == nil && kind == "none" && a >= 18 { exp.append(FinRow(name: "Food", amount: Pr.px(1200))) }
        else if c.prison == nil && kind != "parents" && a >= 18 { exp.append(FinRow(name: "Food", amount: T("DIETS")[c.habits.diet]["food"].int)) }
        else if c.prison == nil && a >= 18 && kind == "parents" { exp.append(FinRow(name: "Chipping in at home", amount: Pr.px(1500))) }
        func carYear(_ car: inout Car, daily: Bool) {
            if (car.loan ?? 0) > 0 {
                var loan = jsRound(Double(car.loan ?? 0) * 1.06); let pay = min(loan, car.pay ?? loan)
                exp.append(FinRow(name: "Car payment", amount: pay)); loan -= pay
                car.loan = loan > 0 ? loan : 0; if loan <= 0 { car.pay = 0 }
            }
            exp.append(FinRow(name: "Car costs", amount: jsRound(Double(car.value) * 0.08) + 1200))
            let driving = daily && !car.isStored
            car.miles = carMileage(car) + (driving ? ri(8000, 12000) : 0)
            car.cond = max(0, car.cond - (car.isStored ? ri(0, 1) : driving ? ri(5, 12) : ri(2, 4)))
            staffService(&car, &exp)
            car.value = carAnnualValue(car, daily: driving)
            if driving && car.cond < 25 { exp.append(FinRow(name: "Breakdown repairs", amount: jsRound(Double(car.value) * 0.05) + 400)); car.cond = 50 }
        }
        if var car = c.car { carYear(&car, daily: true); c.car = car }
        if var p = c.parked { for i in p.indices { carYear(&p[i], daily: false) }; c.parked = p }
        stolenCarYear()
        noLicenseEvent()
        let kids = ppl("child").filter { $0.age < 18 }.count; if kids > 0 { exp.append(FinRow(name: "Kids", amount: kids * Pr.px(12000))) }
        if a >= 18 && !pets.isEmpty { exp.append(FinRow(name: "Pets", amount: pets.reduce(0) { $0 + ($1.mo ?? Pr.px(65)) * 12 })) }
        if c.habits.smoke && a >= 18 { exp.append(FinRow(name: "Cigarettes", amount: Pr.px(2500))) }
        let dc = T("DRINK")[c.habits.drink]["cost"].int
        if dc > 0 && a >= 18 { exp.append(FinRow(name: "Alcohol", amount: dc)) }
        var tuition = 0
        if inCollege {
            let P = T("PROGRAMS")[c.ed.program ?? "university"]; var share = 1.0
            if P["parents"].bool {
                let par = parents, close = par.map { $0.close }.max() ?? 0
                share = c.wealth == "rich" && close >= 40 ? 0 : c.wealth == "middle" && close >= 40 ? 0.5 : 1
            }
            tuition = jsRound(Double(P["tuition"].int) * share)
            if tuition > 0 { exp.append(FinRow(name: "Tuition", amount: tuition)) }
        }
        if c.loan > 0 {
            c.loan = jsRound(Double(c.loan) * 1.05)
            if !inCollege && c.prison == nil && a >= 18 {
                let pay = min(c.loan, max(1500, jsRound(Double(c.loan) * 0.1)))
                exp.append(FinRow(name: "Student loan payment", amount: pay)); c.loan -= pay
            }
        }
        loanYear(&exp)
        if c.money < 0 && a >= 18 { exp.append(FinRow(name: "Debt interest", amount: jsRound(Double(-c.money) * 0.12))) }
        let spent = exp.reduce(0) { $0 + $1.amount }
        c.money = c.money + gross - paid - spent // Acting and company pay was deposited when it was earned.
        // Only landlords get the yearly report: at least one property rented out (or rent collected this year).
        if (pRev > 0 || c.props.contains { $0.tn != nil }) && c.prison == nil { notices.append(portfolioReport(pRev, rentalBills)) }
        loanAfterYear(exp)
        if tuition > 0 && c.money < 0 {
            let b = min(-c.money, tuition); c.loan += b; c.money += b
            // The first shortfall is the player's call; saying yes covers the rest of that program.
            let pg = c.ed.program ?? "university"
            if c.ed.loanOk == pg { write("You took out a \(Fmt.money(b)) student loan to cover tuition.") }
            else {
                var p = Pending(kind: "tuition", id: "tuition", title: "Tuition Is Due", cat: "School", text: "You can't cover this year's tuition at \(c.ed.school ?? "school"). A student loan would pay the rest, this year and until you finish.", choices: opts(["Take out the loan", "Leave school"]))
                p.ctx = ["b": String(b), "tuition": String(tuition), "pg": pg]; p.rows = [["Tuition", Fmt.money(tuition)], ["You're short", Fmt.money(b)], ["Student debt after", Fmt.money(c.loan)]]
                queueP(p)
            }
        }
        let ret = iv.ret
        staffInvest()
        if c.home.value > 0 {
            if c.home.cond != nil { c.home.cond = max(5, c.home.cond! - ri(1, 4)) }
            appreciate(&c.home, hmkt)
        }
        c.finance = Finance(inc: inc, exp: exp, ret: ret, gross: gross, spent: spent)
        if gross > 0 || spent > 0 {
            func nm(_ n: String) -> String {
                for (pre, fmt) in [("Rent: ", { "Rent from " + $0 }), ("Upkeep: ", { $0 + " upkeep" }), ("Property tax: ", { $0 + " property tax" }), ("Mortgage: ", { $0 + " mortgage" })] as [(String, (String) -> String)] where n.hasPrefix(pre) { return fmt(String(n.dropFirst(pre.count))) }
                return n
            }
            func line(_ r: FinRow) -> String { "• " + nm(r.name) + ": " + Fmt.money(r.amount) }
            let top = Array(exp.sorted { $0.amount > $1.amount }.prefix(3)), src = Array(inc.sorted { $0.amount > $1.amount }.prefix(4))
            let text: String = gross == 0 ? "Living costs came to \(Fmt.money(spent)) this year." : (a < 18 && c.job == nil && spent == 0) ? "Your parents gave you \(Fmt.money(gross)) in allowance this year." : "You brought in \(Fmt.money(gross)) and spent \(Fmt.money(spent))."
            var L: [String] = []
            if spent > 0 { L.append("Net " + Fmt.signedMoney(gross - spent)) }
            if !src.isEmpty && (a >= 18 || spent > 0) { L.append("Money in:"); L += src.map(line) }
            if !top.isEmpty && spent > 0 { L.append("Biggest costs:"); L += top.map(line) }
            let detail = L.joined(separator: "\n")
            write(text, detail)
        }
        let actions = employeeActions ?? []; employeeActions = nil
        if !actions.isEmpty { write("Employee Actions · \(actions.count) action\(actions.count > 1 ? "s" : "")", summarizeEmployeeActions(actions)) }
        if ret != 0 { write(ret > 0 ? "Your investments grew by \(Fmt.money(ret))." : "Your investments lost \(Fmt.money(-ret)) in a rough market.", iv.rows.count > 1 ? iv.rows.map { "• \($0.0): \(Fmt.signedMoney(jsRound($0.1)))" }.joined(separator: "\n") : nil) }
        bankrupt()
    }

    func bankrupt() {
        if c.age < 18 || c.money >= 0 { return }
        var income: Int = (c.job?.salary ?? 0) + (c.retired ? c.pension : 0) + (c.mil?.pension ?? 0)
        income += (c.biz.map { bizTake($0) } ?? 0) + actingIncome + dirIncome
        if Double(-c.money) < max(40000, Double(income) * 1.5) { return }
        invCashOut()
        // A healthy company covers its owner: shares are sold if it's public, otherwise it borrows. Only a debt it can't carry costs you the company.
        if c.money < 0, var b = c.biz, b.hired != true {
            let n = -c.money, cap = bizCapValue(b)
            let fits = Double(n) <= Double(bizStake(b)) * 0.5 && (b.pub != nil || Double((b.loan ?? 0) + n) <= Double(bizValue(b)) * 0.6)
            if fits {
                c.money = 0
                if b.pub != nil {
                    let pct = Double(n) / Double(cap) * 100
                    b.own = b.stake - pct
                    var list = b.holders ?? []
                    if let j = list.firstIndex(where: { $0.name == "Public shareholders" }) { list[j].pct += pct } else { list.append(.init(name: "Public shareholders", pct: pct)) }
                    b.holders = list; c.biz = b
                    tell("home", "You were \(Fmt.money(n)) in debt, so shares in \(b.name) worth that much were sold to cover it. If it happens again and your stake can't cover it, you lose the company.", h: "Shares sold", p: 80, tone: "no", ic: "wallet")
                } else {
                    b.loan = (b.loan ?? 0) + n; b.salary = min(b.salary, bizPayMax(b)); c.biz = b
                    tell("home", "You were \(Fmt.money(n)) in debt, so \(b.name) took out a loan to cover it. If the company can't carry the next one, it will be sold.", h: "Your company paid your debts", p: 80, tone: "no", ic: "wallet")
                }
                return
            }
        }
        if c.money < 0, let b = c.biz, b.hired != true {
            let n = bizStake(b) - bizGainTax(bizStake(b), bizBasis(b)); c.money += n; bizGone("sold to pay your debts")
            tell("home", "Your share of \(b.name) was sold for \(Fmt.money(n)) to pay your debts.", h: "You lost the company", p: 85, tone: "no", ic: "wallet")
        }
        for car in allCars where !car.isStolen { c.money += car.value - (car.loan ?? 0) }; c.car = nil; c.parked = nil
        c.money += propsEquity + garageValue; c.props = []; c.garage = []
        if homeKind == "own" { c.money += homeEquity; c.home = Home.simple(canGoHome ? "parents" : "studio") }
        if c.money < 0 {
            c.money = 0; c.bankrupt += 1; c.loans = nil; c.brAge = c.age; add("mood", -10); c.stress = clamp(c.stress + 15)
            tell("home", c.loan > 0 ? "Buried in debt, you declared bankruptcy. Everything except your student loan was wiped out, along with your credit." : "Buried in debt, you declared bankruptcy. Your debts were wiped out, along with your credit.", MINUS + "10 Mood · Assets sold", h: "Bankruptcy", p: 86, tone: "no", ic: "wallet")
        }
    }

    func yHome() {
        let a = c.age, home = homeJSON, kind = homeKind
        if c.prison != nil { return }
        if a < 18 { if kind != "parents" { c.home = Home.simple("parents") }; return }
        if kind == "parents" {
            let par = parents, best = par.map { $0.close }.max() ?? 0
            if par.isEmpty || best < 25 || (a >= 30 && ch(0.15)) {
                let can = Double(c.money) >= Double(T("HOMES")["studio"]["rent"].int) * 0.5 || (c.job?.salary ?? 0) >= 20000
                c.home = Home.simple(can ? "studio" : "homeless")
                let why = par.isEmpty ? "With no family home to stay in, you had to find your own place." : "Your family told you it was time to move out."
                if can { write(why); housePrompt("out", why) }
                else { tell("home", why, h: "Nowhere to live", p: 82, tone: "no"); tell("home", "You couldn't afford a place. You're homeless.", h: "Nowhere to live", p: 81, tone: "no") }
            }
        }
        if kind == "rent" && c.money < -home["rent"].int {
            c.home = Home.simple(canGoHome ? "parents" : "homeless")
            tell("home", "You fell too far behind on rent and were evicted." + (c.home.type == "parents" ? " You moved back in with family." : " You're living on the streets."), h: "Evicted", p: 82, tone: "no")
        }
        if kind == "own" && c.money < -60000 {
            let eq = homeEquity; c.money += eq; let t = (c.home.name ?? home["name"].string).lowercased()
            c.home = Home.simple(canGoHome ? "parents" : "studio")
            tell("home", "The bank foreclosed on your \(t). You got \(Fmt.money(max(0, eq))) back after the mortgage.", h: "The bank took your home", p: 84, tone: "no")
        }
        if kind == "none" && (c.money > 6000 || (c.job?.salary ?? 0) >= 22000) && !(c.roofAsk.map { $0 > a - 3 } ?? false) {
            c.roofAsk = a; housePrompt("roof", "You have enough to rent a place of your own again. Where do you want to live?")
        }
    }

    // MARK: Prison
    func yPrison() {
        guard var pr = c.prison else { return }
        pr.served += 1; pr.left -= 1; s.yearsInPrison += 1
        if let j = pr.job, T("PRISON_JOBS").array.indices.contains(j) {
            let J = T("PRISON_JOBS")[j], pay = Pr.px(J["pay"].int); c.money += pay; pr.behave = clamp(pr.behave + J["behave"].int)
            write("You earned \(Fmt.money(pay)) working in the prison \(J["n"].string.lowercased()).")
        }
        if let r = pr.respect { pr.respect = clamp(r + (pr.gang != nil ? 2 : -2)) }
        if pr.inmates != nil { for i in pr.inmates!.indices { pr.inmates![i].close = clamp(pr.inmates![i].close - ri(0, 3)) } }
        c.prison = pr
        if pr.left <= 0 || (pr.served >= pr.total / 2 && pr.behave >= 70 && ch(0.4)) {
            let early = pr.left > 0; c.prison = nil
            tell("law", early ? "You were granted parole after \(pr.served) year\(pr.served > 1 ? "s" : "") for good behavior." : "You were released from prison after serving \(pr.served) year\(pr.served > 1 ? "s" : "").", h: "You're free", p: 88, tone: "yes")
            c.home = Home.simple(homeAfterJail)
            if c.home.type == "homeless" { tell("law", "With nowhere to go, you ended up on the streets.", p: 87) }
            return
        }
        write("You're serving time for \(pr.crime). \(pr.left) year\(pr.left > 1 ? "s" : "") to go.")
    }

    func sendToPrison(_ years: Int, _ crime: String) {
        if years <= 0 { write("You got probation instead of prison time."); return }
        let sec = c.age < 18 ? "juvenile" : years <= 2 ? "minimum" : years <= 10 ? "medium" : "maximum"
        let name = "\(pickS(T("PRISON_PLACES").strings)) \(T("PRISON_KINDS")[sec].string)"
        var pr = Prison(total: years, left: years, served: 0, crime: crime, behave: 50); pr.respect = ri(10, 30); pr.sec = sec; pr.name = name
        c.prison = pr; c.fugitive = false
        if let j = c.job { tell("law", "You lost your job as \(jobTitle(j).lowercased()).", p: 86); endJob() }
        actorArrestFallout(true)
        if inSchool || inCollege { c.ed.stage = "finished"; c.ed.dropped = true }
        if homeKind == "rent" { c.home = Home.simple("parents") }
        tell("law", "You were sentenced to \(years >= 60 ? "life" : "\(years) year\(years > 1 ? "s" : "")") in prison for \(crime). They sent you to \(name).", h: "Back behind bars", p: 87, tone: "no")
    }

    func yFugitive() {
        if !c.fugitive || c.prison != nil { return }
        if ch(0.25) {
            tell("law", "The police finally tracked you down.", h: "Caught!", p: 89, tone: "no"); _ = recapture(ri(2, 4))
        }
    }

    // MARK: Death
    func deathCause(_ a: Int) -> String {
        pickS(a < 5 ? ["a rare childhood illness", "a sudden infection", "a household accident"]
              : a < 13 ? ["a bicycle accident", "a drowning accident", "a rare illness", "a playground accident"]
              : a < 25 ? ["a car accident", "a freak accident", "a sports injury", "a sudden illness"]
              : a < 40 ? ["a car accident", "an aneurysm", "a freak accident", "a sudden illness"]
              : ["a sudden heart attack", "a car accident", "a stroke", "an aneurysm"])
    }

    var worstCond: JSON? { let conds = T("CONDS"); return c.conds.map { conds[$0] }.sorted { $0["h"].int > $1["h"].int }.first }
    /// Nobody recovers from 0 health: whatever took you there was the end.
    @discardableResult func zeroHealth() -> Bool {
        if !c.alive || c.st.health > 0 { return false }
        die(worstCond.map { "complications from " + $0["name"].string.lowercased() } ?? "failing health")
        return true
    }
    func checkDeath() {
        if !c.alive { return }
        let worst = worstCond
        if zeroHealth() { return }
        var p = mortality(c.age) * swing("death", 0.5)
        if c.st.health < 25 { p += Double(25 - c.st.health) * 0.007 }
        if c.habits.drink == "heavy" && c.car != nil && c.age >= 16 { p += 0.004 }
        if c.home.type == "homeless" { p += 0.01 }
        if !ch(p) { return }
        let cause: String
        if let w = worst, w["h"].int >= 4, c.st.health < 45, ch(0.8) { cause = "complications from " + w["name"].string.lowercased() }
        else if c.age >= 70 { cause = pickS(["natural causes", "old age, peacefully in your sleep", "heart failure"]) }
        else if c.habits.drink == "heavy" && c.car != nil && ch(0.5) { cause = "a drunk-driving crash" }
        else { cause = deathCause(c.age) }
        die(cause)
    }

    func die(_ cause: String) {
        if !c.alive { return }
        c.alive = false; c.cause = cause; c.st.health = 0; s.pending = nil; s.pq = nil; s.courtCase = nil
        for (title, gross, cut) in [c.actor?.film.map { ($0.title, $0.rate, $0.cut) }, c.actor?.show.map { ($0.title, $0.rate * $0.episodes, $0.cut) }].compactMap({ $0 }) {
            let n = jsRound(Double(gross) * (1 - Double(cut) / 100) / 2)
            c.money += n; write("The studio paid your estate \(Fmt.money(n)), half the fee for \(title), which you didn't finish.")
        }
        c.actor?.film = nil; c.actor?.show = nil
        if let p = c.dir?.proj {
            if p.own == true && p.tier > 0 {
                let cut = p.stage == "cut", n = cut ? jsRound(Double(p.sale ?? 0) * ((p.mine ?? 1) < 1 ? 0.4 : 1)) : dirRefund(p)
                if cut { c.money += n }
                if n > 0 { write("Your estate got \(Fmt.money(n)) for \(p.title), the film you were paying for.") }
            } else if p.tier > 0 && p.stage == "shoot" { let n = jsRound(Double(p.fee) / 2); c.money += n; write("\(p.studio) paid your estate \(Fmt.money(n)), half your fee for \(p.title). Another director will finish it.") }
            c.dir?.proj = nil
        }
        write("You died of \(cause) at age \(c.age).")
    }
}
