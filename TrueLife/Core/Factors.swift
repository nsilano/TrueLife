import Foundation

/// "Why are my stats what they are?" Every stat drifts each year toward a
/// target built from these named factors, so the UI can explain itself.
public typealias Factor = (name: String, value: Int)

extension Game {
    func healthBase(_ a: Int) -> Int { a < 40 ? 88 : a < 60 ? 88 - (a - 40) / 2 : a < 80 ? 78 - (a - 60) : max(18, 58 - (a - 80) * 2) }
    func energyBase(_ a: Int) -> Int { a < 40 ? 100 : max(45, 100 - (a - 40)) }

    public func factors() -> (F: [String: [Factor]], T: [String: Int]) {
        let a = c.age, h = c.habits
        var F: [String: [Factor]] = [:]
        let adult = a >= 18, kidsYoung = ppl("child").filter { $0.age < 13 }.count, heavy = h.drink == "heavy"
        let p = partner, friends = ppl("friend").count, home = homeJSON
        let conds = T("CONDS")
        let exName = T("EXERCISE")[h.exercise]["name"].string
        func rr(_ x: Double) -> Int { jsRound(x) }

        // Fitness
        var fit: [Factor] = [(a < 12 ? "Active childhood" : "Exercise: " + exName, a < 12 ? 55 : T("EXERCISE")[h.exercise]["fit"].int)]
        if a > 30 { fit.append(("Age", -rr(Double(a - 30) * 0.6))) }
        if h.smoke { fit.append(("Smoking", -10)) }
        if heavy { fit.append(("Heavy drinking", -6)) }
        if h.diet == "junk" { fit.append(("Junk food", -6)) }
        if h.diet == "healthy" { fit.append(("Healthy diet", 4)) }
        if hasCond("obesity") { fit.append(("Obesity", -10)) }
        if a >= 12 && a < 18 && inSchool { fit.append(("Gym class", 10)) }
        if (c.skills["sports"] ?? 0) >= 40 { fit.append(("Plays sports", 6)) }
        if c.prison != nil { fit.append(("Prison yard", 5)) }
        F["fitness"] = fit

        // Stress
        var st: [Factor] = [("Baseline", 15)]
        if inSchool { st.append(("School", 10)) }
        if inCollege { st.append(("College", 18)) }
        if let j = c.job {
            st.append((j.partTime ? "Part-time job" : "Full-time job", j.partTime ? 6 : 20))
            if j.perf < 35 { st.append(("Struggling at work", 12)) }
        }
        if let p = c.dir?.proj, c.prison == nil { st.append(p.stage == "shoot" ? ("Directing " + (p.tier == 0 ? "a short" : p.tv ? "a show" : "a film"), [4, 10, 14, 20][p.tier]) : ("Planning a film", p.tier > 0 ? 5 : 2)) }
        if let b = c.biz, b.run != true, c.prison == nil { st.append(("Running a company", 18 + (b.net < 0 ? 5 : 0) + (b.capital < 0 ? 8 : 0))) }
        let onSet = c.actor?.film != nil || c.actor?.show != nil
        if onSet && c.prison == nil { st.append(("On set", 10)) }
        if bothJobs { st.append(("Company and franchise at once", 15)) }
        if adult && c.money < 0 { st.append(("Debt", min(25, 8 + rr(Double(-c.money) / 5000)))) }
        if adult && !hasWork && c.biz == nil && !c.retired && !inCollege && c.prison == nil && c.money < 20000 { st.append(("Money worries", 10)) }
        if kidsYoung > 0 { st.append(("Young kids", min(15, kidsYoung * 5))) }
        if c.st.health < 40 { st.append(("Poor health", 10)) }
        if c.prison != nil { st.append(("Prison", 30)) }
        if c.fugitive { st.append(("On the run", 25)) }
        if home["kind"].string == "none" { st.append(("No home", 25)) }
        if h.sleep == "short" { st.append(("Too little sleep", 10)) }
        if a >= 12 && (h.exercise == "regular" || h.exercise == "intense") { st.append(("Exercise", -8)) }
        if c.retired { st.append(("Retired", -10)) }
        if c.addict.gambling > 50 { st.append(("Gambling problem", 10)) }
        if hasCond("anxiety") { st.append(("Anxiety", 12)) }
        if c.calm != 0 { st.append(("Recent relaxation", -c.calm)) }
        F["stress"] = st

        // Health
        var he: [Factor] = [("Age \(a)", healthBase(a))]
        he.append(("Fitness", rr(Double(c.fit - 50) / 5)))
        if h.diet == "junk" { he.append(("Junk food", -6)) }
        if h.diet == "healthy" { he.append(("Healthy diet", 4)) }
        if h.sleep == "short" { he.append(("Too little sleep", -5)) }
        if h.smoke { he.append(("Smoking", -(5 + min(10, c.smokeYears / 5)))) }
        if heavy { he.append(("Heavy drinking", -6)) }
        if c.stress > 50 { he.append(("Stress", -rr(Double(c.stress - 50) / 5))) }
        for id in c.conds { let k = conds[id]; if k["h"].int != 0 { he.append((k["name"].string, -k["h"].int * 4)) } }
        if home["kind"].string == "none" { he.append(("Living rough", -10)) }
        if c.prison != nil { he.append(("Prison", -5)) }
        if (c.skills["cooking"] ?? 0) >= 50 { he.append(("Good cook", 3)) }
        F["health"] = he

        // Mood
        var mo: [Factor] = [("Baseline", 55)]
        if let p = p { mo.append((p.rel == "spouse" ? "Marriage" : "Relationship", rr(Double(p.close - 50) / 5))) }
        else if a >= 25 { mo.append(("Single", -3)) }
        let par = parents
        if a < 25 && !par.isEmpty {
            let avg = Double(par.reduce(0) { $0 + $1.close }) / Double(par.count)
            mo.append(("Parents", rr((avg - 50) / 8)))
        }
        if a >= 6 { if friends == 0 { mo.append(("No friends", -6)) } else if friends >= 3 { mo.append(("Good friends", 4)) } else { mo.append(("A few friends", 1)) } }
        let kids = ppl("child"); if !kids.isEmpty { mo.append(("Children", min(6, kids.count * 2))) }
        if !pets.isEmpty { mo.append(("Pets", min(6, 2 + pets.count * 2))) }
        if adult && c.money < 0 { mo.append(("In debt", -min(12, 6 + rr(Double(-c.money) / 20000)))) }
        if adult && netWorth > 250000 { mo.append(("Financial security", netWorth > 2_000_000 ? 8 : 4)) }
        if adult && !hasWork && c.biz == nil && !c.retired && !inCollege && c.prison == nil { mo.append(c.social.ft == true ? ("Creator life", 2) : ("Unemployed", -8)) }
        if let j = c.job, !j.partTime { mo.append(("Job", j.perf >= 70 ? 4 : j.perf < 35 ? -5 : 1)) }
        if let b = c.biz, b.run != true { mo.append(("Your company", b.perf >= 70 ? 4 : b.perf < 35 ? -5 : 1)) }
        else if c.job == nil && dirWorking, let d = c.dir { mo.append(("Directing career", d.cold >= 2 ? -5 : d.rep >= 70 ? 4 : 1)) }
        else if c.job == nil && actorWorking { let r = actRep(c.actor); mo.append(("Acting career", r >= 75 ? 4 : r < 35 ? -5 : 1)) }
        if c.st.health < 45 { mo.append(("Poor health", -rr(Double(45 - c.st.health) / 3))) }
        for id in c.conds { let k = conds[id]; if k["m"].int != 0 { mo.append((k["name"].string, -k["m"].int)) } }
        if adult || home["kind"].string != "parents" {
            let kind = home["kind"].string
            let v = home["mood"].int + (kind == "parents" && a >= 25 ? -4 : 0) + ((c.home.cond != nil && kind == "own") ? rr(Double(c.home.cond! - 60) / 25) : 0)
            mo.append(("Home: " + homeName, v))
        }
        if let car = c.car, car.mood != 0 { mo.append((car.name, car.mood)) }
        if !c.garage.isEmpty { mo.append(("Toys: \(c.garage.count)", min(6, c.garage.count * 2))) }
        if a >= 12 {
            if h.exercise == "regular" || h.exercise == "intense" { mo.append(("Exercise", 4)) }
            if h.sleep == "short" { mo.append(("Too little sleep", -5)) }
            if heavy { mo.append(("Heavy drinking", -4)) }
        }
        if c.addict.nicotine > 60 && !h.smoke { mo.append(("Cravings", -4)) }
        if c.stress > 40 { mo.append(("Stress", -rr(Double(c.stress - 40) / 4))) }
        if c.prison != nil { mo.append(("Prison", -20)) }
        if c.karma >= 75 { mo.append(("Good deeds", 3)) }
        if trait("calm") >= 65 { mo.append(("Calm nature", 2)) }
        if trait("temper") >= 70 { mo.append(("Short temper", -2)) }
        if c.glow != 0 { mo.append(("Recent good times", c.glow)) }
        F["mood"] = mo

        // Charm
        var chm: [Factor] = [("Natural charm", c.looks)]
        chm.append(("Fitness", rr(Double(c.fit - 50) / 6)))
        if a > 40 { chm.append(("Age", -rr(Double(a - 40) / 3))) }
        if h.smoke { chm.append(("Smoking", -3)) }
        if heavy { chm.append(("Heavy drinking", -3)) }
        if h.diet == "healthy" { chm.append(("Healthy diet", 2)) }
        if h.sleep == "short" { chm.append(("Tired look", -2)) }
        if friends >= 3 { chm.append(("Social life", 3)) }
        if (c.skills["music"] ?? 0) >= 40 { chm.append(("Musician", 3)) }
        if c.surgery != 0 { chm.append(("Cosmetic work", c.surgery)) }
        if c.fresh != 0 { chm.append(("Fresh look", c.fresh)) }
        if hasCond("acne") { chm.append(("Acne", -4)) }
        if hasCond("obesity") { chm.append(("Obesity", -4)) }
        if home["kind"].string == "none" { chm.append(("Living rough", -10)) }
        if c.prison != nil { chm.append(("Prison", -5)) }
        F["charm"] = chm

        // Smarts
        var sm: [Factor] = [("Natural ability", c.iq), ("Learning", rr(c.learn * 0.6))]
        if c.ed.diploma { sm.append(("Diploma", 3)) }
        if let t = highestDegree { sm.append((t.name, t.level >= 4 ? 10 : t.level == 3 ? 8 : 4)) }
        if a > 65 { sm.append(("Aging", -rr(Double(a - 65) / 2))) }
        if heavy { sm.append(("Heavy drinking", -4)) }
        if hasCond("dementia") { sm.append(("Dementia", -20)) }
        F["smarts"] = sm

        // Energy
        var en: [Factor] = [("Age \(a)", energyBase(a)), ("Fitness", rr(Double(c.fit - 50) / 5))]
        if let j = c.job { en.append((j.partTime ? "Part-time job" : "Full-time job", j.partTime ? -5 : -15)) }
        if c.biz != nil && c.biz?.run != true && c.prison == nil { en.append(("Running a company", -15)) }
        if onSet && c.prison == nil { en.append(("On set", -5)) }
        if let p = c.dir?.proj, p.stage == "shoot", c.prison == nil { en.append(("Directing", [-3, -7, -9, -12][p.tier])) }
        if inSchool || inCollege { en.append(("School", -10)) }
        if kidsYoung > 0 { en.append(("Young kids", -min(15, kidsYoung * 5))) }
        if c.stress > 60 { en.append(("Stress", -rr(Double(c.stress - 60) / 2))) }
        for id in c.conds { let k = conds[id]; if k["e"].int != 0 { en.append((k["name"].string, -k["e"].int)) } }
        if h.sleep == "short" { en.append(("Less sleep, more hours", 10)) }
        if heavy { en.append(("Hangovers", -8)) }
        if c.st.health < 40 { en.append(("Poor health", -10)) }
        F["energy"] = en

        var Tt: [String: Int] = [:]
        for (k, v) in F { Tt[k] = clamp(v.reduce(0) { $0 + $1.value }) }
        return (F, Tt)
    }
}
