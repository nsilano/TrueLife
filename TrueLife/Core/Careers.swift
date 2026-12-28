import Foundation

public struct ReqLine: Equatable {
    public var kind: String
    public var text: String
    public var ok: Bool
    public var hard = false
    public var soft = false
}

extension Game {
    func fill(_ t: String, _ emp: String) -> String { Fmt.cap(t.replacingOccurrences(of: "{emp}", with: emp)) }

    // MARK: Qualifications
    func qualOK(_ q: Qual) -> Bool {
        if let sk = q.skill { return sk.allSatisfy { (c.skills[$0.key] ?? 0) >= $0.value } }
        if let d = q.deg { return hasDeg(d) }
        let need = T("EDU_LEVEL")[q.lvl ?? "none"].int
        if need <= 1 { return eduLevel >= need }
        return c.ed.degrees.contains { $0.level >= need && (q.fields == nil || q.fields!.contains($0.field)) }
    }
    func qualText(_ q: Qual) -> String {
        if let sk = q.skill { return sk.keys.sorted().map { "\(T("HOBBIES")[$0]["name"].string) skill \(sk[$0]!)+" }.joined(separator: " and ") }
        if let d = q.deg { return Fmt.cap(degText(d)) }
        if q.lvl == "diploma" { return "High school diploma" }
        let base = ["associate": "An associate degree or higher", "bachelor": "A bachelor's degree", "master": "A master's degree"][q.lvl ?? ""] ?? ""
        if let f = q.fields {
            return base.replacingOccurrences(of: "A bachelor's degree", with: "Bachelor's").replacingOccurrences(of: "An associate degree or higher", with: "Associate degree or higher") + " in " + Fmt.listOr(f)
        }
        return base
    }

    /// The checklist for a job. Hard requirements must all be met to be considered.
    public func jobReqs(_ j: JobDef) -> [ReqLine] {
        let r = j.req; var L: [ReqLine] = []
        if j.minAge > 18 || j.minAge > c.age { L.append(ReqLine(kind: "age", text: "Age \(j.minAge)+", ok: c.age >= j.minAge)) }
        if let q = r?.qual { L.append(ReqLine(kind: "qual", text: q.map(qualText).joined(separator: " or "), ok: q.contains(where: qualOK), hard: true)) }
        if let l = r?.lic { L.append(ReqLine(kind: "lic", text: T("LICENSES")[l]["name"].string, ok: hasLic(l), hard: true)) }
        if let e = r?.exp { L.append(ReqLine(kind: "exp", text: "\(e.years) years of \(T("SECTORS")[e.sector]["name"].string.lowercased()) experience", ok: (c.exp[e.sector] ?? 0) >= Double(e.years), hard: true)) }
        if let x = r?.charm { L.append(ReqLine(kind: "charm", text: "Charm \(x)+", ok: c.st.charm >= x, hard: true)) }
        if r?.clean == true { L.append(ReqLine(kind: "record", text: "Clean criminal record", ok: c.record == 0, hard: true)) }
        if let x = r?.fit { L.append(ReqLine(kind: "fit", text: "Fitness \(x)+", ok: c.fit >= x, hard: true)) }
        if j.minSmarts > 0 { L.append(ReqLine(kind: "smarts", text: "Smarts \(j.minSmarts)+", ok: c.st.smarts >= j.minSmarts, soft: true)) }
        if j.minCharm > 0 { L.append(ReqLine(kind: "charm", text: "Charm \(j.minCharm)+", ok: c.st.charm >= j.minCharm, soft: true)) }
        return L
    }
    func jobQualified(_ j: JobDef) -> Bool { jobReqs(j).allSatisfy { $0.ok || $0.soft } }

    public func jobStop(_ j: JobDef) -> String? {
        if j.sector == "military", let stop = milStop() { return stop }
        if c.biz != nil && c.biz?.run != true && !j.partTime { return c.biz?.hired == true ? "You're running a company. Step down first." : "You're running a company. Sell it first." }
        if c.prison != nil { return "You can't apply for jobs from prison." }
        if c.fugitive { return "No employer will hire someone who is on the run." }
        if c.age < j.minAge { return "You must be \(j.minAge) to apply." }
        if c.retired { return "You're retired." }
        if inSchool && !j.partTime { return "You can only take part-time jobs while you're in school." }
        if inCollege {
            let P = T("PROGRAMS")[c.ed.program ?? "university"]
            if P["ft"].bool != false && !P["keepJob"].bool && !j.partTime { return "Full-time students can only take part-time jobs." }
        }
        if c.job?.id == j.id { return "You already have this job." }
        if c.yr.applied.contains(j.id) { return "You already applied for this one this year." }
        return nil
    }

    /// This year's job board (stable until your next birthday).
    /// Jobs that fit what the player studied (or is studying).
    func studyFits(_ j: JobDef) -> Bool {
        let qs = j.req?.qual ?? []
        if qs.isEmpty { return false }
        var fields = Set(c.ed.degrees.map { $0.field }), ids = Set(c.ed.degrees.map { $0.id })
        if c.ed.stage == "college" {
            let P = T("PROGRAMS")[c.ed.program ?? "university"]
            ids.insert(P["degree"].string)
            if let m = c.ed.major { fields.insert(m) }
            if let f = P["field"].stringOpt { fields.insert(f) }
        }
        if let d = c.ed.degree { fields.insert(d) }
        return qs.contains { q in
            if let d = q.deg { return ids.contains(d) }
            return (q.fields ?? []).contains { fields.contains($0) }
        }
    }
    public func listings(partTime pt: Bool) -> [JobDef] {
        if (pt ? c.yr.ptl : c.yr.list) == nil {
            var open = jobs.filter { $0.id != "judge" && ($0.req?.exp == nil || jobQualified($0)) && $0.minAge <= c.age && $0.id != c.job?.id && $0.partTime == pt && $0.sector != "military" && $0.sector != "special" }
            if open.count > 1 { for i in stride(from: open.count - 1, to: 0, by: -1) { let k = ri(0, i); open.swapAt(i, k) } }
            let n = pt ? 12 : 10
            let fit = open.filter { studyFits($0) }.sorted { (jobQualified($0) ? 1 : 0) > (jobQualified($1) ? 1 : 0) }
            let rest = open.filter { !studyFits($0) }
            let picked = Array(fit.prefix(Int((Double(n) * 0.7).rounded(.up))) + rest)
            let ids = picked.prefix(n).sorted { $0.salary > $1.salary }.map { $0.id }
            if pt { c.yr.ptl = ids } else { c.yr.list = ids }
        }
        return (pt ? c.yr.ptl! : c.yr.list!).compactMap { id in jobs.first { $0.id == id } }.filter { $0.id != c.job?.id }
    }
    public var milJobs: [JobDef] { jobs.filter { $0.sector == "military" } }
    public func careersIn(_ sec: String) -> [JobDef] {
        jobs.filter { $0.sector == sec && $0.minAge <= c.age + (c.age < 18 ? 0 : 100) && (c.age >= 18 || $0.partTime) }.sorted { $0.salary > $1.salary }
    }

    func rejectLine(_ j: JobDef, _ miss: [ReqLine]?, _ emp: String) -> String {
        let k = miss?.first?.kind ?? "soft"; let RJ = T("REJECT")
        if j.sector == "special" { return fill(pickS(RJ["audition"].strings), emp) }
        let pool: [String]
        if k == "record" { pool = RJ["record"].strings } else if k == "exp" { pool = RJ["exp"].strings }
        else if k == "fit" || (k == "qual" && j.sector == "public") { pool = RJ["safety"].strings }
        else if k == "soft" { pool = RJ["soft"].strings }
        else if j.sector == "medical" && ch(0.7) { pool = RJ["medical"].strings }
        else if j.sector == "legal" && ch(0.7) { pool = RJ["legal"].strings }
        else if j.sector == "finance" && ch(0.5) { pool = RJ["finance"].strings }
        else { pool = RJ["generic"].strings }
        return fill(pickS(pool), emp)
    }

    /// What school gives you in the job market: grades, a diploma and a degree move both your odds and your starting pay.
    var schoolEdge: (pay: Int, odds: Double, why: [String]) {
        let e = c.ed; var pay = 0, odds = 0.0, why: [String] = []
        if e.grades >= 85 { pay += 12; odds += 0.12; why.append("honor grades") } else if e.grades >= 70 { pay += 5; odds += 0.05; why.append("good grades") } else if e.grades < 45 { pay -= 8; odds -= 0.08; why.append("poor grades") }
        if e.degree != nil || !e.degrees.isEmpty { pay += 10; odds += 0.06; why.append("your degree") }
        if c.age >= 18 && !e.diploma { pay -= 15; odds -= 0.12; why.append("no diploma") }
        return (pay, odds, why)
    }
    public func applyJob(_ id: String) -> Result {
        guard let j = jobs.first(where: { $0.id == id }) else { return NO("Pick a job.") }
        if id == "judge" { return NO("Nobody applies for the bench like that. Look under Special Careers, Judge.") }
        if let stop = jobStop(j) { return NO(stop) }
        return act(0) {
            c.yr.applied.append(j.id)
            let emp = pickS(T("EMP")[j.emp].strings.isEmpty ? ["the company"] : T("EMP")[j.emp].strings), title = j.titles[0]
            let miss = jobReqs(j).filter { $0.hard && !$0.ok }
            func reject(_ text: String, _ why: String?) -> Result {
                add("mood", -3)
                let m = "You applied to be \(Fmt.aOrAn(title)) \(title.lowercased()) at \(emp). \(text)"
                return R(m, modal: Modal(kicker: nil, title: "Rejected", body: "You applied for the position of \(title).\n\n\(text)" + (why != nil ? "\n\nYou were missing: \(why!)." : ""), tone: "no", bars: [], money: 0))
            }
            if !miss.isEmpty { return reject(rejectLine(j, miss, emp), miss.map { $0.text }.joined(separator: "; ")) }
            var p = 0.4 + Double(c.st.smarts - j.minSmarts) / 100 + Double(c.st.charm - j.minCharm) / 150
            if c.st.smarts < j.minSmarts || c.st.charm < j.minCharm { p *= 0.3 }
            if c.record > 0 { p -= 0.08 * Double(min(3, c.record)) }
            if homeKind == "none" { p -= 0.15 }; if c.addict.alcohol > 60 { p -= 0.1 }; if (c.yr.rec ?? []).contains(j.id) { p += 0.2 }
            p *= 1 + 0.6 * (pull("hired") - 0.35 * edge("smarts") - 0.25 * edge("charm"))
            p += Double(clubCareerBonus(j)) / 100 + schoolEdge.odds
            p = min(0.95, max(0.03, p))
            if !ch(p) { return reject(rejectLine(j, nil, emp), nil) }
            let old = c.job; if let o = old { recordJob(o) }
            c.job = Job(id: j.id, titles: j.titles, partTime: j.partTime, salary: j.salary * ri(92, 108) / 100 * (100 + schoolEdge.pay) / 100, emp: emp, sector: j.sector, grants: j.grants, vol: j.vol ?? false, mult: j.mult ?? 1.3, promo: j.promo ?? 0.35, danger: j.danger)
            if isMil(c.job) { c.job!.salary = milPay(c.job!) }
            c.job!.hours = "normal"; c.job!.since = c.age; c.job!.team = makeTeam(c.job!)
            c.retired = false; s.jobsHeld += 1; add("mood", 6); glow(3)
            let m = (old != nil ? "You left your job as \(jobTitle(old!).lowercased()). " : "") + "You got hired as \(Fmt.aOrAn(title)) \(title.lowercased()) at \(emp)!"
            return R(m, modal: Modal(kicker: nil, title: "Hired!", body: "\(emp) offered you the position of \(title).\n\nYour salary will be \(Fmt.money(c.job!.salary)) a year." + (schoolEdge.why.isEmpty ? "" : "\n\nYour schooling changed the offer by \(schoolEdge.pay >= 0 ? "+" : "")\(schoolEdge.pay)% (\(schoolEdge.why.joined(separator: ", ")))."), tone: "yes"))
        }
    }

    // MARK: School programs
    func progNeedOK(_ P: JSON) -> Bool {
        let n = P["needs"]
        if n["lvl"].string == "diploma" { return eduLevel >= 1 }
        return c.ed.degrees.contains { $0.level >= 3 && $0.id != "rn" && (!n.has("fields") || n["fields"].strings.contains($0.field)) }
    }
    public func progReqs(_ k: String) -> [ReqLine] {
        let P = T("PROGRAMS")[k], n = P["needs"]
        var L = [ReqLine(kind: "qual", text: n["lvl"].string == "diploma" ? "High school diploma" : n.has("fields") ? "Bachelor's in \(Fmt.listOr(n["fields"].strings))" : "A bachelor's degree", ok: progNeedOK(P), hard: true)]
        if P["clean"].bool { L.append(ReqLine(kind: "record", text: "Clean criminal record", ok: c.record == 0, hard: true)) }
        if let f = P["fit"].intOpt { L.append(ReqLine(kind: "fit", text: "Fitness \(f)+", ok: c.fit >= f, hard: true)) }
        if let m = P["minSmarts"].intOpt, m > 0 { L.append(ReqLine(kind: "smarts", text: "Smarts \(m)+ to improve your odds", ok: c.st.smarts >= m, soft: true)) }
        return L
    }
    public func progStop(_ k: String) -> String? {
        let P = T("PROGRAMS")[k]
        if c.prison != nil { return "You can't enroll from prison." }
        if c.fugitive { return "You can't enroll while you're on the run." }
        if inSchool { return "Finish high school first." }
        if inCollege { return "You're already enrolled somewhere." }
        if c.age < 17 { return "You must be 17 to enroll." }
        if c.ed.stage != "finished" { return "You can't enroll right now." }
        if hasDeg(P["degree"].string) { return "You already have this degree." }
        if k == "university" && c.ed.degrees.contains(where: { $0.level >= 3 }) { return "You already have a bachelor's degree." }
        return nil
    }
    public func enrollProgram(_ k: String, major: String?) -> Result {
        let P = T("PROGRAMS")[k]; if P.isNull { return NO("Pick a program.") }
        if let stop = progStop(k) { return NO(stop) }
        if P["major"].bool && !T("MAJORS").strings.contains(major ?? "") { return NO("Pick a major.") }
        return act(0) {
            let school = pickS(P["schools"].strings), title = P["name"].string
            func reject(_ t: String, _ why: String?) -> Result {
                add("mood", -4)
                return R("You applied to \(school). \(t)", modal: Modal(kicker: nil, title: "Rejected", body: "You applied to \(school) for \(title.lowercased()).\n\n\(t)" + (why != nil ? "\n\nYou were missing: \(why!)." : ""), tone: "no", bars: [], money: 0))
            }
            let missP = progReqs(k).filter { $0.hard && !$0.ok }
            if !progNeedOK(P) || !missP.isEmpty { return reject(fill(pickS(T("ADMIT_NO")["generic"].strings), school), missP.map { $0.text }.joined(separator: "; ")) }
            let ms = P["minSmarts"].int
            let p = ms > 0 ? min(0.98, max(0.35, 0.8 + Double(c.st.smarts - ms) / 90 + Double(c.ed.grades - 60) / 250)) : 1
            if !ch(p) { return reject(fill(pickS(T("ADMIT_NO")["soft"].strings), school), nil) }
            let top = highestDegree
            c.ed.stage = "college"; c.ed.program = k; c.ed.school = school; c.ed.years = P["years"].int; c.ed.year = 0; c.ed.grades = max(50, c.ed.grades)
            c.ed.major = P["field"].stringOpt ?? (P["sameField"].bool && top != nil ? top!.field : major)
            var extra = ""
            if !P["keepJob"].bool, let j = c.job, !j.partTime { extra = " You left your job as \(jobTitle(j).lowercased()) to study full-time."; c.job = nil }
            let tui = Fmt.money(P["tuition"].int)
            let cost = P["parents"].bool ? (c.wealth == "rich" ? "Your parents are covering tuition." : c.wealth == "middle" ? "Your parents are covering half of the tuition." : "Tuition is \(tui) a year.") : "Tuition is \(tui) a year. Student loans will fill any gap."
            add("mood", 6); glow(3)
            return R("You were accepted to \(school) and enrolled in \(P["name"].string.lowercased()).\(extra)", modal: Modal(kicker: nil, title: "Accepted!", body: "\(school) accepted you into \(P["name"].string.lowercased())\(c.ed.major != nil && P["major"].bool ? " (\(c.ed.major!))" : "").\n\n\(cost)", tone: "yes"))
        }
    }

    // MARK: Licenses
    func barExam(_ arg: String? = nil) -> Result {
        if !hasDeg("jd") { return NO("You need a law degree to sit for the bar exam.") }
        if c.lic["law"] == true { return NO("You already passed the bar.") }
        if c.yr.bar { return NO("You've already taken the exam this year.") }
        if c.money < Pr.px(1000) { return NO("The exam costs \(Fmt.money(Pr.px(1000))).") }
        guard let arg = arg else { return examStart("law") }
        let sc = examScore(arg); c.yr.bar = true; c.money -= Pr.px(1000)
        if sc.r >= examNeed("law") { c.lic["law"] = true; add("mood", 10); glow(5); return passed("You passed the bar exam! You're officially a licensed attorney." + examTag(sc)) }
        add("mood", -6); return failed("You failed the bar exam. You can retake it next year." + examTag(sc))
    }
    func pilotLicense(_ arg: String? = nil) -> Result {
        if c.age < 18 { return NO("You must be 18.") }
        if c.lic["pilot"] == true { return NO("You already have your pilot's license.") }
        if !c.ed.diploma && c.ed.degrees.isEmpty { return NO("You need a high school diploma first.") }
        if c.yr.pilot { return NO("You've already tried this year.") }
        if c.money < Pr.px(12000) { return NO("Flight training costs \(Fmt.money(Pr.px(12000))).") }
        guard let arg = arg else { return examStart("pilot") }
        let sc = examScore(arg); c.yr.pilot = true; c.money -= Pr.px(12000)
        if sc.r >= examNeed("pilot") { c.lic["pilot"] = true; add("mood", 8); glow(4); return passed("You passed your flight test and earned your pilot's license!" + examTag(sc)) }
        add("mood", -4); return failed("You flunked your flight test. The instructor looked pale." + examTag(sc))
    }

    // MARK: Misc activities
    func salon(_ kind: String) -> Result {
        let S2 = T("SALON")[kind]; if S2.isNull { return NO("Pick a treatment.") }
        let cost = c.age >= 18 ? S2["cost"].int : 0
        if c.money < cost { return NO("That costs \(Fmt.money(cost)).") }
        c.money -= cost; c.fresh = min(10, c.fresh + S2["fresh"].int); calm(S2["calm"].int); add("mood", S2["mood"].int)
        if S2["charm"].int > 0 { add("charm", S2["charm"].int) }
        glow(1)
        if S2["risk"].double > 0 && ch(S2["risk"].double) { add("health", -3); return R(S2["text"].string + " You also got a nasty sunburn.") }
        return R(S2["text"].string)
    }
    func outdoor(_ kind: String) -> Result {
        let tbl: [String: (String, Int, (Int, Int), Int, Int)] = [
            "hike": ("You hiked a mountain trail and the view was worth every step.", 0, (2, 4), 8, 2),
            "camp": ("You camped under the stars and cooked beans on a fire.", 150, (1, 3), 10, 4),
            "fish": ("You sat by the lake and caught one fish. It was small. You were proud.", 40, (0, 1), 14, 3)]
        guard let O = tbl[kind] else { return NO("Pick something.") }
        if c.age >= 18 && c.money < O.1 { return NO("That costs \(Fmt.money(O.1)).") }
        if c.age >= 18 { c.money -= O.1 }
        add("fitness", ri(O.2.0, O.2.1)); calm(O.3); add("mood", O.4)
        if kind == "hike" && ch(0.03) { add("health", -3); return R("You twisted your ankle on the way down, but it was a good hike.") }
        return R(O.0)
    }
    func plastic(_ kind: String) -> Result {
        let X = T("SURGERIES")[kind]; if X.isNull { return NO("Pick a procedure.") }
        if c.age < 18 { return NO("You must be 18.") }
        if let o = X["only"].stringOpt, c.g != o { return NO("That procedure isn't available to you.") }
        if c.money < X["cost"].int { return NO("\(X["name"].string) costs \(Fmt.money(X["cost"].int)).") }
        c.money -= X["cost"].int
        if ch(X["risk"].double) { c.surgery = max(0, c.surgery - 4); add("charm", -8); add("health", -5); return R("Your \(X["name"].string.lowercased()) went badly wrong. You look worse, and it hurt.") }
        c.surgery += X["gain"].int; add("charm", X["gain"].int / 2); glow(3)
        if X["special"].stringOpt == "gender" { c.g = c.g == "male" ? "female" : "male"; return R("You had gender affirmation surgery. You feel more like yourself than ever.") }
        return R("You had \(X["name"].string.lowercased()). You love the results.")
    }
    func gamble(_ game: String, _ betIn: Int?) -> Result {
        let G = T("GAMES")[game]; if G.isNull { return NO("Pick a game.") }
        if G["table"].int == 1 { return casinoOpen(game) }
        if let g = gambleStop() { return NO(g) }
        let bet = betIn ?? max(0, c.money)
        if bet <= 0 || c.money < bet { return NO("You don't have that much cash.") }
        c.addict.gambling = clamp(c.addict.gambling + (Double(bet) >= Double(c.money) * 0.5 ? 12 : 6))
        let win = ch(G["p"].double), prize = jsRound(Double(bet) * G["pay"].double)
        c.money += win ? prize : -bet; add("mood", win ? 4 : -4); if c.addict.gambling > 60 { add("stress", 5) }
        return R(win ? "You bet \(Fmt.money(bet)) \(G["verb"].string) and won \(Fmt.money(prize))!" : "You bet \(Fmt.money(bet)) \(G["verb"].string) and lost it all.")
    }
    func sweepstakes() -> Result {
        if c.age < 18 { return NO("You must be 18.") }
        if c.yr.sweeps { return NO("You already entered this year.") }
        c.yr.sweeps = true
        if ch(1.0 / 1500) { c.money += 25000; add("mood", 12); return R("You won the sweepstakes: \(Fmt.money(25000))!") }
        return R("You entered a sweepstakes. No luck, but it was free.")
    }
    func shop(_ k: String) -> Result {
        let X = T("SHOP")[k].isNull ? T("ACCS")[k] : T("SHOP")[k]; if X.isNull { return NO("Pick something.") }
        if c.age < 13 { return NO("You're too young to shop alone.") }
        let cost = c.age < 18 ? jsRound(Double(X["cost"].int) / 8) : X["cost"].int
        if c.money < cost { return NO("That costs \(Fmt.money(cost)).") }
        c.money -= cost; add("mood", X["mood"].int); glow(2)
        if X["fresh"].int > 0 { c.fresh = min(10, c.fresh + X["fresh"].int) }
        if X["charm"].int > 0 { add("charm", X["charm"].int) }
        if c.items.count < 30 { c.items.append(Item(id: k, name: X["name"].string, cost: cost, bought: c.age, hold: X["hold"].bool)) }
        return R("You bought \(X["name"].string.lowercased()) for \(Fmt.money(cost)).")
    }
    public func sellItem(_ i: Int) -> Result {
        guard i >= 0, i < c.items.count else { return NO("Pick an item.") }
        let it = c.items[i], v = itemValue(it); c.items.remove(at: i); c.money += v
        return R("You sold your \(it.name.lowercased()) for \(Fmt.money(v)).")
    }
    public func adoptStop() -> String? {
        if c.age < adoptAge { return "You must be \(adoptAge) to adopt in \(c.country)." }
        if ppl("child").count >= 6 { return "Your house is full!" }
        if c.money < Pr.px(15000) { return "Adoption costs about \(Fmt.money(Pr.px(15000)))." }
        if c.yr.baby { return "Give it a year." }
        return nil
    }
    @discardableResult public func adoptOffers() -> [AdoptKid] {
        var L: [AdoptKid] = []
        for _ in 0..<ri(4, 5) { let g = ch(0.5) ? "male" : "female"; L.append(AdoptKid(id: 0, first: kidName(g, L.map { $0.first }), g: g, age: ri(0, 12), close: ri(60, 90))) }
        L.sort { $0.age < $1.age }
        for i in L.indices { L[i].id = i; L[i].dna = cultureDna(FaceRef(first: L[i].first, last: c.last, g: L[i].g), adopted: true) }
        c.adoptPool = L; return L
    }
    func adoptChild(_ arg: String) -> Result {
        if let s = adoptStop() { return NO(s) }
        guard let i = Int(arg), let x = c.adoptPool?.first(where: { $0.id == i }) else { return NO("Pick a child to adopt.") }
        c.yr.baby = true; c.money -= Pr.px(15000); c.adoptPool = nil
        if !ch(0.65) { return R("Your adoption application is still pending. The agency said to check back.") }
        var b = mkPerson("child", x.g, x.age, c.last, x.close); b.first = x.first; b.dna = x.dna ?? cultureDna(FaceRef(b), adopted: true); c.people.append(b); add("mood", 12); glow(8)
        tally("adopt")
        return R("You adopted \(b.first), a \(b.age > 0 ? "\(b.age)-year-old" : "baby") \(b.g == "male" ? "boy" : "girl")!")
    }
    func babyBlocked() -> Result? {
        if c.preg != nil { return NO("A baby is already on the way.") }
        if c.yr.baby { return NO("Give it a year.") }
        if ppl("child").count >= 6 { return NO("Your house is full!") }
        return nil
    }
    func birth(_ text: String, twins: Bool, dna: [Int]? = nil) -> Result {
        func baby() -> Person { var b = mkPerson("child", nil, 0, c.last, ri(80, 100)); b.dna = childDna(FaceRef(b), myDna, dna ?? dnaOf(partner))
            let q = partner; func mix(_ mine: Int, _ theirs: Int?) -> Int { clamp(Double(mine + (theirs ?? 50)) / 2 * 0.6 + Double(ri(10, 95)) * 0.4) }
            b.smarts = mix(c.iq, q?.smarts); b.looks = mix(c.looks, q?.looks); c.people.append(b); return b }
        let b = baby()
        var t = "\(text) You welcomed a baby \(b.g == "male" ? "son" : "daughter")!"
        if twins && ch(0.12) && ppl("child").count < 6 { let b2 = baby(); t += " And a surprise: twins! You also have a \(b.g == b2.g ? "second " : "")\(b2.g == "male" ? "son" : "daughter")." }
        add("mood", 12); glow(8)
        return R(t)
    }
    /// Births happen at the next birthday: conception takes the rest of this year.
    func yBirth() {
        guard let p = c.preg, c.alive else { return }
        c.preg = nil; c.yr.baby = true
        let n = c.people.count, r = birth(p.text, twins: p.twins, dna: p.dna), L = Array(c.people[n...]), two = L.count > 1, it = L[0].g == "male" ? "him" : "her"
        write(r.m)
        var q = Pending(kind: "babyname", id: "babyname", title: two ? "Twins!" : "A New Baby!", cat: "Family", text: r.m + (two ? " What will you name them?" : " What will you name \(it)?"), choices: [PChoice(id: 0, text: two ? "Name them" : "Name \(it)")])
        for (i, b) in L.enumerated() { q.ids["b\(i)"] = b.id }
        q.tone = "yes"; q.names = L.map { $0.first }
        queueP(q)
    }
    /// The babies a naming prompt is about.
    public func babies(_ p: Pending) -> [Person] { p.ids.keys.sorted().compactMap { person(p.ids[$0]!) } }
    /// The names as they will be used: tidied, up to 20 characters. An empty box means the suggested name.
    func babyNames(_ p: Pending) -> [String] {
        babies(p).enumerated().map { i, b in
            let t = (p.names?[safeIdx: i] ?? "").split { $0.isWhitespace || "<>{}".contains($0) }.joined(separator: " "), s = String(t.prefix(20))
            return s.isEmpty ? b.first : s.prefix(1).uppercased() + s.dropFirst()
        }
    }
    /// Why these baby names can't be used, or nil.
    public func babyNameStop(_ p: Pending) -> String? {
        let n = babyNames(p).map { $0.lowercased() }, ids = Set(p.ids.values)
        if Set(n).count < n.count { return "Give each baby a different name." }
        return ppl("child").first { !ids.contains($0.id) && n.contains($0.first.lowercased()) }.map { "You already have a child named \($0.first)." }
    }
    public func newBabyNames(_ p: Pending) -> [String] { babies(p).reduce(into: []) { $0.append(kidName($1.g, $0)) } }
    func resolveBabyName(_ p: Pending) {
        let n = babyNames(p), L = babies(p); guard !L.isEmpty else { return }
        for (i, b) in L.enumerated() { if let k = c.people.firstIndex(where: { $0.id == b.id }) { c.people[k].first = n[i] } }
        write(L.count > 1 ? "You named the twins \(n.joined(separator: " and "))." : "You named your \(L[0].g == "male" ? "son" : "daughter") \(n[0]).")
    }
    func fertility(_ kindIn: String = "treat") -> Result {
        let kind = kindIn.isEmpty ? "treat" : kindIn
        if kind == "donate" {
            if c.g != "male" { return NO("This one isn't available to you.") }
            if c.age < 18 { return NO("You must be 18.") }
            let pay = ri(150, 500); c.money += pay; add("mood", 2); add("karma", 2)
            return R("You made a donation at the clinic and earned \(Fmt.money(pay)). Someone's family will be grateful.")
        }
        if kind == "vasectomy" {
            if c.g != "male" { return NO("This one isn't available to you.") }
            if c.age < 20 { return NO("You must be 20.") }
            if c.sterile == true { return NO("You've already had the procedure.") }
            if c.money < Pr.hx(500) { return NO("The procedure costs \(Fmt.money(Pr.hx(500))).") }
            c.money -= Pr.hx(500); c.sterile = true; add("mood", 1)
            return R("You had a vasectomy. The doctor says you are all set. For good.")
        }
        if c.age < 20 || c.age > (kind == "surrogate" ? 60 : kind == "ivf" ? 50 : 48) { return NO("The clinic can't help at your age.") }
        guard let cost = ["treat": 8000, "ivf": 15000, "surrogate": 50000][kind] else { return NO("Pick a service.") }
        if c.money < cost { return NO("That costs \(Fmt.money(cost)).") }
        if let b = babyBlocked() { return b }
        if c.sterile == true && c.g == "male" && kind != "surrogate" { return NO("The procedure you had makes this impossible.") }
        c.yr.baby = true; c.money -= cost
        let over = Double(max(0, c.age - 33))
        let p = kind == "surrogate" ? 0.92 : kind == "ivf" ? max(0.25, 0.8 - over * 0.03) : max(0.15, 0.65 - over * 0.03)
        if !ch(p) { return R(kind == "ivf" ? "The IVF cycle didn't take this time. The doctors say to try again." : "The treatment didn't work this time. The doctors say to keep trying.") }
        c.preg = Pregnancy(text: kind == "surrogate" ? "A surrogate carried your child to term." : kind == "ivf" ? "The IVF cycle worked." : "The clinic's treatment worked.", twins: kind == "ivf", dna: dnaOf(partner))
        return R(kind == "surrogate" ? "A surrogate is carrying your child. The baby is due in about nine months." : kind == "ivf" ? "The IVF cycle worked! The baby is due in about nine months." : "The treatment worked! The baby is due in about nine months.")
    }
    func pray() -> Result {
        add("mood", ri(2, 4)); calm(6); add("karma", 2)
        return R(ch(0.05) ? "You prayed, and for a moment felt certain someone was listening." : pickS(["You said a quiet prayer and felt lighter.", "You sat in silence and asked for guidance.", "You prayed for the people you love."]))
    }
    func zoo() -> Result {
        let cost = c.age >= 18 ? Pr.px(40) : 0
        if c.money < cost { return NO("Tickets cost \(Fmt.money(Pr.px(40))).") }
        c.money -= cost; add("mood", ri(4, 7)); calm(4); if c.age < 12 { learn(1) }
        return R(pickS(["You watched the penguins waddle around for an hour.", "You fed a giraffe. It was enormous and delighted.", "A monkey stole a stranger's hat. Best day ever."]))
    }
    func setWill(_ id: String) -> Result {
        guard let p = c.people.first(where: { $0.id == id }) else { return NO("Pick someone.") }
        c.heir = id
        return R("You wrote a will and left everything to \(p.first) \(p.last).")
    }
}
