import Foundation

/// Developer console: cheats for testing. Not part of normal play.
extension Game {
    public func devMoney(_ n: Int) -> Result {
        c.money += n
        return R("\(n < 0 ? "Removed" : "Added") \(Fmt.money(abs(n))). Cash is now \(Fmt.money(c.money)).")
    }
    public func devSetMoney(_ n: Int) -> Result { c.money = n; return R("Cash set to \(Fmt.money(n)).") }

    /// Ages up until `target`, answering any event with its first available choice.
    public func devJump(_ target: Int, safe: Bool) -> Result {
        let t = min(120, target)
        if !c.alive { return NO("This life is over.") }
        if t <= c.age { return NO("Pick an age above your current age.") }
        var n = 0
        while c.alive && c.age < t && n < 130 {
            if let p = s.pending { choose(p.choices.first(where: { $0.ok })?.id ?? 0); s.pending = nil }
            var g = 0
            while s.fight != nil && g < 5 { _ = fightMove(allMoves().max { $0.pow < $1.pow }?.key ?? "basic|Punch"); g += 1 }
            if safe { c.st.health = max(c.st.health, 70) }
            ageUp(); n += 1
        }
        s.pending = nil
        return R(c.alive ? "Jumped ahead to age \(c.age)." : "You died at \(c.age) on the way.")
    }
    public func devMaxStats() -> Result {
        for k in ["health", "mood", "smarts", "charm", "energy"] { c.st[k] = 100 }
        c.fit = 100; c.stress = 0
        return R("Stats maxed out.")
    }
    // Stats: set any of them low, average or high, hold them there, and open any prompt that depends on them.
    public static let devStats: [(key: String, name: String)] = [("health", "Health"), ("mood", "Mood"), ("smarts", "Smarts"), ("charm", "Charm"), ("fitness", "Fitness"), ("energy", "Energy"), ("stress", "Stress"), ("karma", "Karma")]
    func devPut(_ k: String, _ v: Int) {
        switch k { case "fitness": c.fit = v; case "stress": c.stress = v; case "karma": c.karma = v
        default: c.st[k] = v; if k == "smarts" { c.iq = v }; if k == "charm" { c.looks = v } }
        if c.statDev?[k] != nil { c.statDev![k] = v }
    }
    /// `k` is a stat or "all"; `lv` is "lo", "mid" or "hi".
    public func devStat(_ k: String, _ lv: String) -> Result {
        for x in Game.devStats where k == "all" || k == x.key { devPut(x.key, lv == "mid" ? jsRound(statMid(x.key)) : lv == "hi" ? 95 : x.key == "health" ? 20 : 10) }
        let word = ["lo": "low", "mid": "average", "hi": "high"][lv] ?? lv
        return R(k == "all" ? "Every stat is now \(word)." : "\(Fmt.cap(k)) is now \(word) (\(statNow(k))).")
    }
    /// Holding keeps every stat where it is now, year after year, to see how a whole life plays with it.
    public func devHold() -> Result {
        if c.statDev != nil { c.statDev = nil; return R("Stats move on their own again.") }
        c.statDev = Dictionary(uniqueKeysWithValues: Game.devStats.map { ($0.key, statNow($0.key)) }); return R("Stats will stay where they are every year.")
    }
    public var devStatEvents: [LifeEvent] { events.filter { $0.id.hasPrefix("sx_") || ($0.choices ?? []).contains { $0.only == true } }.sorted { ($0.minAge, $0.title ?? "") < ($1.minAge, $1.title ?? "") } }
    /// Opens one stat prompt at any age, or with "fit" one that suits this life. It sets the stats it needs and adds the friend, partner, job or car it talks about.
    public func devStatEvent(_ id: String) -> Result {
        if !c.alive { return NO("This life is over.") }
        if c.prison != nil { return NO("Not from prison.") }
        if s.pending != nil { return NO("Answer the event that's waiting first.") }
        let fits = devStatEvents.filter { e in eligible(e) && (e.id.hasPrefix("sx_") || (e.choices ?? []).contains { $0.only == true && meets($0.requires) }) }
        guard let e = id == "fit" ? fits.randomElement() : devStatEvents.first(where: { $0.id == id }) else { return NO(id == "fit" ? "No stat prompt fits this life right now. Set a stat high or low first." : "Pick a prompt.") }
        let t = tokensOf(e), r = e.requires, job = (r?.hasJob == true || t.contains("boss") || t.contains("coworker")) && c.job == nil, love = (r?.hasPartner == true || t.contains("partner")) && partner == nil, car = (r?.hasCar == true || t.contains("car")) && c.car == nil
        if (job || love || car) && c.age < 18 { return NO("This one needs you to be 18.") }
        for q in [r] + (e.choices ?? []).filter({ $0.only == true }).map({ $0.requires }) {
            for (k, v) in q?.minStats ?? [:] where statNow(k) < v { devPut(k, min(100, v + 10)) }
            for (k, v) in q?.maxStats ?? [:] where statNow(k) > v { devPut(k, max(0, v - 10)) }
        }
        if t.contains("friend") && ppl("friend").isEmpty { addFriend() }
        if love { c.people.append(mkPartner(loveGender())) }
        if job, let j = jobs.first(where: { $0.id == "cashier" }) {
            c.job = Job(id: j.id, titles: j.titles, partTime: false, salary: j.salary, emp: pickS(T("EMP")[j.emp].strings), sector: j.sector, grants: nil, vol: false, mult: j.mult ?? 1.3, promo: j.promo ?? 0.35, danger: nil)
            c.job!.hours = "normal"; c.job!.since = c.age; teamOf()
        }
        if car, let k = T("CARS").pairs.first { c.car = Car(id: k.0, name: k.1["name"].string, mood: k.1["mood"].int, value: k.1["price"].int, cond: 90) }
        settleFaces()
        if let miss = t.sorted().first(where: { !canBind($0, e.id) }) { return NO("This one needs a living \(miss).") }
        present(e); return R("The prompt is open.")
    }
    // Military
    /// `x` is what to do, with a job id after a bar for join.
    public func devMil(_ x: String) -> Result {
        let w = x.components(separatedBy: "|"), k = w[0], v = w.count > 1 ? w[1] : ""
        if c.prison != nil { return NO("Get out of prison first.") }; if c.age < 17 { return NO("Jump to age 18 first.") }
        if k == "join" {
            guard let j = jobs.first(where: { $0.id == v }), Game.milJobMap[v] != nil else { return NO("Pick a branch.") }
            if c.job != nil { endJob() }
            c.ed.diploma = true; c.mil?.dishonor = nil
            var job = Job(id: v, titles: j.titles, partTime: false, salary: j.salary, emp: pickS(T("EMP")[j.emp].strings), sector: "military")
            job.since = c.age; job.perf = 70; job.years = 2; job.mult = 1.3; job.promo = 0; job.hours = "normal"
            c.job = job; c.job!.team = makeTeam(c.job!)
            return R("You're now \(Fmt.aOrAn(jobTitle(c.job!))) \(jobTitle(c.job!)) in the \(milBranch(c.job!).n).")
        }
        if ["win", "hurt", "discharge", "die"].contains(k) {
            var p = s.pending
            if p?.kind != "depl" || p?.mode != "field" {
                if p != nil { return NO("Answer the event on screen first.") }
                if !isMil(c.job) { return NO("Join a branch first.") }
                milShipOut(ri(0, Game.milMissions.count - 1)); p = s.pending
            }
            guard var q = p else { return NO("Join a branch first.") }
            if q.field?.mines == nil { q.field?.mines = mfLay(0) }
            let card = k == "win" ? milWin(q) : milHit(q, q.field?.mines?.first ?? 0, k)
            if let card { notices.append(card) }
            return R("Done.")
        }
        if !isMil(c.job) { return NO("Join a branch first.") }
        if k == "promote" { if !canPromote(c.job!) { return NO("You're already at the top rank.") }; notices.append(milPromote()); return R("Promoted.") }
        if k == "deploy" { if s.pending != nil { return NO("Answer the event on screen first.") }; milOrders(); return R("Deployment orders sent.") }
        return NO("Pick a shortcut.")
    }

    // Judge career
    func devLaw() {
        if !hasDeg("jd") { c.ed.degrees.append(Degree(id: "jd", name: "Law Degree", field: "Law", level: 4)) }
        c.ed.diploma = true; c.lic["law"] = true; c.exp["legal"] = max(c.exp["legal"] ?? 0, 6); _ = jd
    }
    public var devCases: [(String, String)] { T("JUD_CASES").array.map { ($0["k"].string, $0["l"][0].string + ": " + $0["k"].string.map { $0.isUppercase ? " " + $0.lowercased() : String($0) }.joined()) } }
    public var devTests: [String] { JT["eth"].array.map { $0[0].string } }
    /// `x` is what to do, with a number or name after a bar: papers, seat|2, max, docket, case|barFight, hears, test|3, term, back|appeal, back|truth, back|dissent, board.
    public func devJudge(_ x: String) -> Result {
        let w = x.components(separatedBy: "|"), k = w[0], v = w.count > 1 ? w[1] : ""
        if c.prison != nil { return NO("Get out of prison first.") }; if c.age < 18 { return NO("Jump to age 30 first.") }
        if k == "papers" { devLaw(); return R("Law degree, bar exam and 6 years of legal work: done.") }
        if k == "seat" {
            let r = max(0, min(3, Int(v) ?? 0)), a = JT["need"][r][0].int
            if c.age < a { return NO("Jump to age \(a) first.") }; if c.age >= 75 { return NO("Judges must step down at 75.") }
            devLaw(); c.record = 0; jd.know = max(jd.know, [45, 55, 70, 80][r]); jd.rep = max(jd.rep, [35, 50, 65, 80][r]); judSeatTake(r)
            return R("You are now \(Fmt.aOrAn(judSeatName(r))) \(judSeatName(r)).")
        }
        if k == "max" { judBar(); jd.know = 100; jd.rep = 100; jd.trust = 100; jd.cc = 0; for i in jd.bar.indices { jd.bar[i].rel = 100 }; for i in jd.staff.indices { jd.staff[i].rel = 100 }; return R("Judge bars are maxed out.") }
        if !onBench { return NO("Take a seat on the bench first.") }
        let low = NO("Only local and trial judges hear these. Take one of those seats."), busy = NO("Answer the event on screen first.")
        switch k {
        case "docket": jd.docket = []; c.yr = YearFlags(); judDocket(); return R("New docket, and every yearly limit is reset.")
        case "case": if judRank > 1 { return low }; let q = judCase(judRank, v); jd.docket.insert(q, at: 0); return R("Added \(judName(q)) to your trials.")
        case "hears": if judRank > 1 { return low }; for t in ["bail", "war", "vio", "fta", "cont"] { judHearing(t) }; var n = 0; for _ in 0..<60 where n < 3 { if judHearing("hear") { n += 1 } }; return R("Added one of every kind of hearing.")
        case "test": if s.pending != nil { return busy }; judTest(max(0, min(JT["eth"].array.count - 1, Int(v) ?? 0))); return R("Test of character sent.")
        case "term": if s.pending != nil { return busy }; if JT["term"][judRank].int == 0 { return NO("Supreme Court seats have no term.") }; judTerm(); return R("Your term is up.")
        case "back":
            var W = jd.wait.first { $0.k == v }
            if W == nil, v == "dissent", let i = jd.legacy.first(where: { !$0.win })?.i { W = JudWait(k: v, due: 0); W!.i = i }
            if W == nil, v != "dissent", let e = jd.log.first(where: { ["G", "L"].contains($0.v) }) { W = JudWait(k: v, due: 0, id: e.id, p: jd.people.first { $0.n == e.n }?.id, t: e.t, r: pickS(["new", "sent", "harm", "ok"]), v: e.v, wrong: ch(0.5), g: e.v == "G", x: "A box of old files turned up, and the last page settled it.") }
            guard var z = W else { return NO(v == "dissent" ? "Lose a vote on the Supreme Court first." : "Convict someone first.") }
            z.due = c.age; let keep = jd.wait.filter { $0 != W }; jd.wait = [z]; judLater(); jd.wait = keep; return R("It came back. Look at your life story.")
        default: jd.cc = max(3, jd.cc); jd.ccAge = nil; for _ in 0..<40 where jd.ccAge == nil && onBench { judCommission() }; return R("The conduct board has ruled.")
        }
    }
    /// New classmates or coworkers, so popularity starts again from the stats you have now.
    public func devCrowd() -> Result {
        if inSchool || inCollege { c.ed.mates = nil; schoolPeople(); return R("New classmates. Popularity is now \(schoolPopularity).") }
        if let j = c.job { c.job!.team = makeTeam(j); return R("New coworkers. Popularity is now \(popularity).") }
        return NO("You need to be in school or have a job.")
    }
    /// For testing how age slows learning: put every skill at the same level, and give this year's classes back.
    public func devSkills(_ n: Int) -> Result {
        for k in c.skills.keys { c.skills[k] = n }
        var a = c.actor ?? ActorCareer(); a.skill = n; c.actor = a; c.fight.skill = n; c.dir?.skill = n; if n == 0 { c.mart = [:] }
        return R("Every skill is now \(n).")
    }
    public func devClasses() -> Result { c.yr.uses = [:]; c.st.energy = 100; return R("Classes, hobbies and energy are back for this year.") }
    public func devMaxBiz() -> Result {
        guard var b = c.biz else { return NO("You don't run a company.") }
        b.perf = 100; b.brand = 100; b.up = 100; b.heir?.ready = 100; b.pub?.conf = 100
        if b.hired == true { b.board = 100 }
        for k in b.staff.indices { b.staff[k].morale = 100; b.staff[k].skill = 100 }
        c.biz = b; return R("Company bars maxed out.")
    }
    /// Any business for free, with money in the bank.
    public func devBizOpen(_ id: String) -> Result {
        guard let i = bizIndustries.first(where: { $0.id == id }) else { return NO("Pick a business.") }
        if c.age < 18 { return NO("Jump to age 18 or older first.") }
        if !c.alive { return NO("This life is over.") }
        if c.job != nil { endJob() }
        c.prison = nil; c.fugitive = false; c.retired = false; c.biz = nil
        bizCreate(i.id, bizName(i.id), 1, jsRound(bizK(Business(ind: i.id, name: "", locs: 1, capital: 0, invest: 0)) * 3), bizPx(i.cost), kind: 0)
        c.biz?.years = 1; s.pending = nil; s.pq = []
        return R("You now run \(c.biz!.name), \(bizKind(i)), for free. Capital: \(Fmt.money(c.biz!.capital)).")
    }
    public func devBizCash() -> Result {
        guard let b = c.biz else { return NO("You don't run a company.") }
        let n = jsRound(bizK(b) * 3); c.biz?.capital += n; return R("Company capital +\(Fmt.money(n)).")
    }
    /// The yearly prompts this company can get, its own first.
    private var devBizPrompts: [JSON] {
        guard let b = c.biz else { return [] }
        let own = bizPrompts.filter { let need = $0["need"].string; return need == "p:" + b.ind || need.hasPrefix("food:") && foodQ(b) != nil }, ids = Set(own.map { $0["id"].string })
        return (own + T("BIZ_PROMPTS").array.filter { !ids.contains($0["id"].string) && bizFits($0, b) }).filter { !$0["crew"].bool || !b.staff.isEmpty }
    }
    public var devBizList: [(String, String)] { devBizPrompts.map { ($0["id"].string, $0["t"].string) } }
    /// `id` "next" steps through the list.
    public func devBizEvent(_ id: String) -> Result {
        if c.biz == nil { return NO("Open a business first.") }
        let L = devBizPrompts; guard !L.isEmpty, let x = id == "next" ? L[((L.firstIndex { $0["id"].string == devBizLast } ?? -1) + 1) % L.count] : L.first(where: { $0["id"].string == id }) else { return NO("Pick an event.") }
        devBizLast = x["id"].string; s.pending = nil; s.pq = []; bizPrompt(x); return R("Showing \"\(x["t"].string)\".")
    }
    public var devFoods: [(String, String)] { c.biz.flatMap { foodQ($0) } == nil ? [] : T("FOOD_SUP").pairs.map { ($0.0, $0.1[0].string) } }
    public func devBizFood(_ k: String) -> Result {
        let F = T("FOOD_SUP")[k]; guard var b = c.biz, !F.isNull, foodQ(b) != nil else { return NO("This company doesn't sell food.") }
        if foodShop(b) { b.sup = k } else { for i in b.products.indices { b.products[i].sup = foodSup(b, b.products[i].type, k) } }
        c.biz = b; return R("Food now comes from \(F[0].string).")
    }
    /// "biz", "mba", "field" (what this company needs) or "none".
    public func devDegree(_ k: String) -> Result {
        let i = c.biz.map { bizInd($0.ind) }
        func have(_ id: String, _ name: String, _ field: String, _ level: Int) { if !c.ed.degrees.contains(where: { $0.id == id && $0.field == field }) { c.ed.degrees.append(Degree(id: id, name: name, field: field, level: level)) } }
        if k == "none" { c.ed.degrees = []; c.ed.degree = nil }
        else {
            if k == "field" && i == nil { return NO("Open a business first.") }
            c.ed.diploma = true; have("bachelor", "Bachelor's degree", k == "field" ? bizStudy(i!).first ?? "Business" : "Business", 3)
            if k == "mba" { have("mba", "MBA", "Business", 4) }
            c.ed.degree = c.ed.degrees.last?.field
        }
        return R((k == "none" ? "All degrees removed." : "Degree added.") + (i.map { " Know-how is now \(bizKnow($0))/100." } ?? ""))
    }
    public var devField: String? { c.biz.flatMap { bizStudy(bizInd($0.ind)).first } }
    public var devDegrees: String { c.ed.degrees.isEmpty ? "none" : c.ed.degrees.map { $0.name + ($0.id == "mba" ? "" : " in " + $0.field) }.joined(separator: ", ") }
    /// Shortcuts a business with its own way to play adds.
    public var devBizPlays: [(String, String)] { c.biz.map { T("BIZ_PLAY")[$0.ind]["dev"].pairs.map { ($0.0, $0.1[0].string) } } ?? [] }
    public func devBizPlay(_ k: String) -> Result {
        guard var b = c.biz, let P = bizPlayOn(&b) else { return NO("That isn't available.") }
        let t = P.dev(self, &b, k); c.biz = b; return R(t)
    }
    /// Warehouses, online shops and the rules by country.
    /// Money for a takeover, or a piece of the smallest rival you don't control already.
    public func devBizCo(_ k: String) -> Result {
        guard var b = c.biz, coBuys(b) else { return NO("This company has no rivals to buy.") }
        let L = coList(&b).sorted { $0.n < $1.n }
        if k == "cash" { let n = coPrice(b, L[L.count - 2], 75); b.capital += n; c.biz = b; return R("Company capital +\(Fmt.money(n)).") }
        guard let x = L.first(where: { $0.own <= 50 }), let at = b.riv?.firstIndex(where: { $0.id == x.id }) else { c.biz = b; return NO("You own them all.") }
        let own = k == "own" ? 100 : 30
        b.riv![at].own = own; b.riv![at].paid = coStakeCost(b, b.riv![at], own); c.biz = b
        return R("\(b.name) now holds \(own)% of \(x.name).")
    }
    public var devBizSites: [(String, String)] { c.biz.map { bizSite($0) == nil ? [] : [("web", "Max online shop"), ("full", "No room to ship"), ("room", "Enough " + siteNames($0)), ("land", "Move to another country")] } ?? [] }
    public func devBizSite(_ k: String) -> Result {
        guard var b = c.biz, bizSite(b) != nil else { return NO("This business has no warehouse or online shop.") }
        siteFix(&b); defer { c.biz = b }
        let lands = ["United States", "Germany", "Brazil", "Sweden", "India", "Canada"], top = bizWebMax(b)
        if k == "land" {
            b.at = lands[((lands.firstIndex(of: b.at ?? "") ?? -1) + 1) % lands.count]; let n = bizWebMax(b)
            return R("\(b.name) is now based in \(b.at!). Online shop: " + (n > 0 ? "up to \(pctOf(n)) of sales" : "not allowed") + "." + (bizLaw(b).map { " " + $0.1 } ?? ""))
        }
        if k == "room" { b.wh = siteNeed(b); return R("You have \(b.wh!) \(siteNames(b, b.wh!)), exactly enough.") }
        if k == "full" { b.wh = 0; b.locs = max(b.locs, 12); return R("\(b.locs) locations and no \(siteNames(b)).") }
        if top == 0 { return NO("This company can't sell online here.") }
        if b.web?.only == true { return NO("Already online only.") }
        b.web = BizWeb(lvl: webTop, n: Double(b.locs) * top / (1 - top))
        return R("The best online shop: \(pctOf(bizWebShare(b))) of sales." + (bizCanDrop(b) ? " You can go online only." : ""))
    }
    public func devLicense() -> Result { c.license = true; return R("You now have a driver's license.") }
    public func devClearRecord() -> Result { c.record = 0; c.hist = nil; c.fugitive = false; return R("Criminal record cleared.") }
    public func devDiploma() -> Result {
        c.ed.diploma = true
        if c.ed.stage != "college" { c.ed.stage = "finished" }
        return R("High school diploma granted.")
    }
    public func devSocTier(_ k: String) -> Result {
        guard let T = Game.socTiers[k] else { return NO("Pick a level.") }
        c.social.tier = k; return R("Social media potential set to \(T.name).")
    }
    public func devFame(_ v: Int?) -> Result {
        guard let v else { c.fameDev = nil; return R("Fame is back to normal: \(fameWord) (\(fame)/100).") }
        c.fameDev = max(0, min(100, v)); return R("Fame set to \(fameWord) (\(fame)/100).")
    }
    public func devChildActor() -> Result { childActorOffer(true) ? R("Child actor event ready.") : NO("Requires age 6–8, a living parent and no previous offer or waiting event.") }
    /// Every bar casting looks at, for testing parts that ask for one.
    public static let devBars: [(String, String)] = [("charm","Max charm"),("smarts","Max smarts"),("fit","Max fitness"),("health","Max health"),("mood","Max mood"),("karma","Max karma"),("energy","Max energy"),("looks","Max looks"),("stress","No stress"),("rep","Max standing")]
    public func devCastBar(_ k: String) -> Result {
        let all = k == "all" || k == "none", v = k == "none" ? 0 : 100
        for b in all ? Game.devBars.map({ $0.0 }) : [k] {
            switch b {
            case "fit": c.fit = v
            case "karma": c.karma = v
            case "looks": c.looks = v
            case "stress": c.stress = 100 - v
            case "rep": if k != "none" { var a = c.actor ?? ActorCareer(); a.rep = 100; c.actor = a }
            default: c.st[b] = k == "none" && b == "health" ? 20 : v
            }
        }
        return R(k == "all" ? "Every casting bar is maxed out." : k == "none" ? "Casting bars are at their lowest. Health is 20 so you survive." : (Game.devBars.first { $0.0 == k }?.1 ?? k) + ": done.")
    }
    public func devSaga() -> Result {
        var a = c.actor ?? ActorCareer()
        if a.universe?.stage == "signed" { return NO("You're already under a franchise contract.") }
        if c.age < 18 { return NO("You need to be 18.") }
        var u = ActorCareer.Universe(i: ri(0, T("UNIVERSES").array.count - 1), stage: "offered", n: 0, total: 0, rate: Pr.px(2_000_000), share: 1, exclusive: false, pop: 50, fans: 0, last: c.age, history: [])
        u.star = true; u.long = ri(10, 12); a.universe = u; c.actor = a
        return R("A franchise offer is waiting under Actor → Franchise.")
    }
    public func devMaxDir() -> Result {
        var d = dirD(); d.skill = 100; d.rep = 100; d.renown = max(d.renown, 90); d.cold = 0
        while d.features < 3 { d.credits.append(DirCredit(title: ["First Light", "Second Wind", "Third Rail"][d.features], genre: "Drama", tv: false, season: 0, tier: 1, age: c.age - 1, q: 80, pop: 70, box: Pr.px(4_000_000), budget: Pr.px(1_500_000), take: Pr.px(500_000), hit: true, cast: [DirCast(role: "Lead", n: "Avery Hale", perf: 80)])) }
        if var p = d.proj { p.mor = 100; for i in p.cast.indices { p.cast[i].a?.perf = 100 }; d.proj = p }
        c.dir = d
        return R("Director bars maxed out. Three past films were added so every script is open.")
    }
    public func devActorSkill() -> Result {
        var a = c.actor ?? ActorCareer()
        a.skill = 100
        c.actor = a
        return R("Acting skill set to 100/100.")
    }
    public func devFameEvent() -> Result {
        if s.pending != nil { return NO("Answer the event that's waiting first.") }
        if fame < 30 { return NO("You need to be at least locally known (30). Set fame first.") }
        let pool = events.filter { $0.requires?.minFame != nil && !($0.choices ?? []).isEmpty && c.age >= $0.minAge && c.age <= $0.maxAge && meets($0.requires) && tokensOf($0).allSatisfy { canBind($0) } }
        guard let e = pool.randomElement() else { return NO("No fame events fit right now.") }
        present(e); return R("A fame event is waiting.")
    }
    public func devSocBreak() -> Result { c.social.broke = false; c.social.forceBreak = true; return R("Your next post will blow up.") }
    public func devClearEvent() -> Result {
        if s.pending == nil { return NO("No event is waiting.") }
        s.pending = nil; return R("Event dismissed.")
    }
}
