import Foundation

extension Game {
    // MARK: Rolling events
    /// Curveballs come more often when life is going too well: high mood or a rich family doubles their weight at most.
    var curveMul: Double { (1 + Double(max(0, c.st.mood - 60)) / 40 + (c.wealth == "rich" ? 0.3 : 0)) * swing("trouble") }
    func rollEvents() {
        let count = wpick([1, 2, 3, 4]) { [30.0, 40.0, 20.0, 10.0][$0 - 1] } ?? 1
        var pool = events.filter { eligible($0) }
        for _ in 0..<count {
            if !c.alive { return }
            let cm = curveMul
            var cands: [LifeEvent?] = pool.map { $0 }
            cands.append(nil)
            let e: LifeEvent? = wpick(cands) { (x: LifeEvent?) -> Double in
                guard let x = x else { return 3 }
                return (x.weight ?? 1) * (x.cat == "Curveball" ? cm : 1) * leanMul(x)
            } ?? nil
            guard let ev = e else { continue }
            pool.removeAll { $0.id == ev.id }
            if let ch = ev.choices, !ch.isEmpty { if s.pending != nil { continue }; present(ev) } else { happen(ev) }
        }
        rollFameEvent()
    }

    func eligible(_ e: LifeEvent) -> Bool {
        if c.age < e.minAge || c.age > e.maxAge { return false }
        if ["t_drivers_test", "t_learners_permit"].contains(e.id), c.age < driveAge { return false }
        if e.id == "p_lawyer_letter", let left = c.prison?.left, left <= 1 { return false }
        if (e.prison ?? false) != (c.prison != nil) { return false }
        if e.once == true && s.seen[e.id] == true { return false }
        if let last = s.lastAge[e.id], c.age - last < (e.cooldown ?? 6) { return false }
        if !meets(e.requires) { return false }
        for t in tokensOf(e) where !canBind(t, e.id) { return false }
        let fx = e.effects
        if let ac = fx?.addCondition, hasCond(ac) { return false }
        // Where homes cost less than the down payment, there is no mortgage to offer.
        if (e.choices ?? []).contains(where: { x in x.effects?.buyHome.map { T("HOMES")[$0.type]["price"].int <= $0.down } ?? false }) { return false }
        if fx?.addSibling == true {
            guard let m = ppl("mother").first, m.age <= 44, !ppl("father").isEmpty else { return false }
        }
        if fx?.addFriend == true && ppl("friend").count >= 8 { return false }
        return true
    }

    func meets(_ r: Requirements?) -> Bool {
        guard let r = r else { return true }
        func val(_ k: String) -> Int { statNow(k) }
        for (k, v) in r.minStats ?? [:] where val(k) < v { return false }
        for (k, v) in r.maxStats ?? [:] where val(k) > v { return false }
        for (k, v) in r.minTraits ?? [:] where trait(k) < v { return false }
        for (k, v) in r.maxTraits ?? [:] where trait(k) > v { return false }
        if let m = r.mem, c.mem?[m] != true { return false }
        if let m = r.noMem, c.mem?[m] == true { return false }
        if let g = r.gender, g != c.g { return false }
        func B(_ v: Bool?, _ x: Bool) -> Bool { v == nil || v! == x }
        if !B(r.hasJob, c.job != nil) || !B(r.inSchool, inSchool) || !B(r.inCollege, inCollege) || !B(r.hasPartner, partner != nil) { return false }
        if !B(r.married, partner?.rel == "spouse") || !B(r.hasDegree, c.ed.degree != nil) || !B(r.retired, c.retired) || !B(r.hasRecord, c.record > 0) { return false }
        if !B(r.smokes, c.habits.smoke) || !B(r.heavyDrinker, c.habits.drink == "heavy") || !B(r.hasCar, c.car != nil) || !B(r.license, c.license) || !B(r.hasPet, !pets.isEmpty) { return false }
        if let h = r.home, homeKind != h { return false }
        if let w = r.wealth, c.wealth != w { return false }
        if let m = r.minMoney, c.money < m { return false }
        if let m = r.maxMoney, c.money > m { return false }
        if let m = r.minFame, fame < m { return false }
        if let m = r.minHeat, (c.heat ?? 0) < m { return false }
        if let m = r.maxFame, fame > m { return false }
        if let x = r.hasCondition, !hasCond(x) { return false }
        if let x = r.lacksCondition, hasCond(x) { return false }
        return true
    }

    // MARK: Placeholders: {name} {city} {mother} {father} {parent} {sibling} {friend} {partner} {child} {pet} {job} {car} {stranger}
    func tokensIn(_ text: String) -> [String] {
        var out: [String] = []; var cur: String? = nil
        for ch in text {
            if ch == "{" { cur = "" }
            else if ch == "}" { if let t = cur, !t.isEmpty { out.append(t) }; cur = nil }
            else if cur != nil { if ch.isLetter || ch.isNumber || ch == "_" { cur!.append(ch) } else { cur = nil } }
        }
        return out
    }
    func tokensOf(_ e: LifeEvent) -> Set<String> {
        var t = [e.text, e.title ?? ""]
        for c in e.choices ?? [] { t.append(c.text); t.append(c.result); t.append(c.failResult ?? "") }
        return Set(t.flatMap { tokensIn($0) })
    }
    static let personTok: Set<String> = ["mother", "father", "sibling", "friend", "child", "pet"]
    /// Who an event can be about: the youngest and oldest a child or sibling can be, or the pets it can't happen to.
    static let evWho: [String: (Int, Int)] = ["s_grandkid": (18, 999), "s_tech": (10, 999), "s_birthday": (14, 999), "a_child_school": (6, 17), "a_child_trouble": (6, 17), "a_child_milestone": (2, 17), "l_kid_pet": (3, 16),
        "a_sibling_loan": (18, 999), "a_sibling_call": (10, 999), "c_sibling_fight": (2, 17), "c_sibling_fort": (2, 17), "c_sibling_toy": (1, 12), "cb_sibling_fight": (6, 999), "st_sib_secret": (4, 20), "st_sib_back": (18, 999), "cr_family": (12, 999), "t_sibling_borrow": (10, 21)]
    static let evNoPet: [String: [String]] = ["a_pet_cuddle": ["fish", "horse"], "l_pet_cuddle": ["fish", "horse"], "a_pet_mess": ["fish", "horse"], "l_pet_chewed": ["fish", "parrot", "horse"], "cb_pet_escaped": ["fish", "horse"], "l_pet_sick": ["fish"], "cb_pet_sick": ["fish"]]
    func evPeople(_ t: String, _ id: String?) -> [Person] {
        ppl(t).filter { p in
            if t == "pet" { return !(Game.evNoPet[id ?? ""] ?? []).contains(p.species ?? "") }
            guard t == "child" || t == "sibling", let w = Game.evWho[id ?? ""] else { return true }
            return p.age >= w.0 && p.age <= w.1
        }
    }
    func canBind(_ t: String, _ id: String? = nil) -> Bool {
        switch t {
        case "name", "city", "stranger": return true
        case "boss", "coworker": return teamOf().contains { $0.rel == t }
        case "job": return c.job != nil
        case "partner": return partner != nil
        case "parent": return !parents.isEmpty
        case "car": return c.car != nil
        default: return Game.personTok.contains(t) ? !evPeople(t, id).isEmpty : false
        }
    }
    func bind(_ tokens: Set<String>, eventId: String? = nil) -> (ids: [String: String], words: [String: String], roles: [String: String]) {
        var ids: [String: String] = [:], words: [String: String] = [:], roles: [String: String] = [:]
        for t in tokens.sorted() {
            switch t {
            case "name": words[t] = c.first
            case "city": words[t] = c.city
            case "job": words[t] = c.job.map { jobTitle($0).lowercased() } ?? "job"
            case "car": words[t] = c.car?.name.lowercased() ?? "car"
            case "stranger": words[t] = fname(ch(0.5) ? "male" : "female")
            default:
                let cand: [Person] = t == "boss" || t == "coworker" ? teamOf().filter { $0.rel == t } : t == "partner" ? (partner.map { [$0] } ?? []) : t == "parent" ? parents : Game.personTok.contains(t) ? evPeople(t, eventId) : []
                if let p = pick(cand) {
                    ids[t] = p.id; words[t] = p.first
                    roles[t] = (p.rel == "pet" ? (p.species ?? "pet") : relLabel(p)).lowercased()
                }
            }
        }
        return (ids, words, roles)
    }

    /// Fills in placeholders. With `label`, the first mention of a person reads
    /// "your mother Dana" so it's clear who they are.
    func render(_ str: String, _ words: [String: String], _ roles: [String: String] = [:], label: Bool = false) -> String {
        var out = "", orig = "", used = Set<String>()
        let chars = Array(str); var i = 0
        func prefixMatchesPossessive(_ pre: String) -> Bool {
            let tail = String(pre.suffix(14)).lowercased()
            for w in ["your", "my", "our"] where tail.contains(w) {
                if let r = tail.range(of: w, options: .backwards) {
                    let rest = tail[r.upperBound...]
                    if rest.first == " " || rest.first == "\u{a0}" {
                        let after = rest.drop(while: { $0 == " " })
                        let word = after.prefix(while: { $0.isLetter || $0.isNumber })
                        if after.dropFirst(word.count).allSatisfy({ $0 == " " }) { return true }
                    }
                }
            }
            return false
        }
        while i < chars.count {
            if chars[i] == "{", let close = chars[(i + 1)...].firstIndex(of: "}") {
                let key = String(chars[(i + 1)..<close])
                if !key.isEmpty, key.allSatisfy({ $0.isLetter || $0.isNumber || $0 == "_" }) {
                    let lit = "{" + key + "}"
                    if let n = words[key] {
                        if label, let role = roles[key], !used.contains(key) {
                            used.insert(key)
                            if prefixMatchesPossessive(orig) { out += n }
                            else {
                                let start = orig.isEmpty || (orig.last == " " && orig.reversed().first(where: { $0 != " " }).map { ".!?".contains($0) } == true)
                                let t = "your \(role) \(n)"
                                out += start ? Fmt.cap(t) : t
                            }
                        } else { out += n }
                    } else { out += lit }
                    orig += lit; i = close + 1; continue
                }
            }
            out.append(chars[i]); orig.append(chars[i]); i += 1
        }
        return out
    }

    // MARK: Happen / present / choose
    func happen(_ e: LifeEvent) {
        s.seen[e.id] = true; s.lastAge[e.id] = c.age
        let b = bind(tokensOf(e), eventId: e.id); let before = c
        if let fx = e.effects { apply(fx, b.ids) }
        let t = render(e.text, b.words, b.roles, label: true), d = diff(before, c)
        if news != nil, let N = Game.newsEvents[e.id] { tell(N.0, t, d, h: N.1, p: N.2, tone: N.3, ic: N.4, who: e.effects?.addSibling == true ? [c.people.last].compactMap { $0 } : b.ids.values.sorted().compactMap { person($0) }) }
        else { write(t, d, age: before.age) }
        if let d = e.effects?.death { die(d) }
    }

    func present(_ e: LifeEvent) {
        s.seen[e.id] = true; s.lastAge[e.id] = c.age
        let b = bind(tokensOf(e), eventId: e.id)
        let cs: [PChoice] = (e.choices ?? []).enumerated().compactMap { (i, x) in
            let ok = meets(x.requires)
            if x.only == true && !ok { return nil }
            var p = PChoice(id: i, text: render(x.text, b.words), ok: ok); p.note = choiceNote(x); return p
        }
        s.pending = Pending(kind: "event", id: e.id, title: Fmt.cap(render(e.title ?? "Something happened", b.words)), cat: e.cat ?? "Life",
                            text: render(e.text, b.words, b.roles, label: true), choices: cs, ids: b.ids, words: b.words, roles: b.roles)
    }

    /// Answer the open popup.
    public func choose(_ i: Int) {
        let oldFame = fame
        choose0(i); fameMood(oldFame)
        if zeroHealth() { return }
        while s.pending == nil, var q = s.pq, !q.isEmpty {
            let p = q.removeFirst(); s.pq = q.isEmpty ? nil : q
            if !stalePrompt(p) { s.pending = p }
        }
    }
    /// An earlier answer this year can make a waiting prompt pointless: you quit the job, lost the person or went to prison.
    func stalePrompt(_ p: Pending) -> Bool {
        let x = p.ctx ?? [:], jailed = c.prison != nil
        if p.ids.values.contains(where: { person($0)?.alive != true }) { return true }
        if p.kind == "event" {
            guard let e = events.first(where: { $0.id == p.id }) else { return true }
            let r = e.requires
            return (e.prison ?? false) != jailed || (r?.hasJob == true && c.job == nil) || (r?.hasPartner == true && partner == nil) || (r?.hasCar == true && c.car == nil)
        }
        if p.kind == "dirp" { return jailed || c.fugitive || (p.id == "set" && !dirShooting) || (p.id == "call" && c.dir?.proj != nil) }
        if p.kind == "house" { return jailed || (x["why"] == "out" ? c.home.type != "studio" : homeKind != "none") }
        if p.kind == "tuition" { return jailed || !inCollege }
        if p.kind == "judp" { return jailed || !onBench }
        if p.kind == "depl" { return p.mode != "medal" && (jailed || !isMil(c.job)) }
        if p.kind == "bizev" { return c.biz == nil || (jailed && p.id != "bank") }
        if p.id == "ceo" && (c.biz != nil || jailed || c.fugitive || c.retired) { return true }
        if p.kind == "link" {
            let id = p.id ?? ""
            if id == "spoil", c.actor?.universe?.stage != "signed" || jailed || c.fugitive { return true }
            if ["care", "split", "wed"].contains(id) && c.biz == nil { return true }
            if id == "wed", person(x["who"] ?? "")?.alive != true { return true }
            if let slot = x["slot"], slot == "show" ? c.actor?.show == nil : c.actor?.film == nil { return true }
            if id == "clash", x["job"] == "1" ? c.job == nil : c.biz == nil { return true }
            return jailed && ["fit", "clash", "set", "wed"].contains(id)
        }
        if ["carpet", "pressTour", "scandal", "reboot", "universe", "tvraise", "fan"].contains(p.kind) && (jailed || c.fugitive) { return true }
        return jailed && ["meet", "drive", "party", "nolicense", "cargift"].contains(p.kind)
    }
    func choose0(_ i: Int) {
        guard let p = s.pending else { return }
        s.pending = nil
        if p.kind == "babyname" { resolveBabyName(p); return }
        if p.kind == "house" { resolveHouse(p, i); return }
        if p.kind == "tuition" { resolveTuition(p, i); return }
        if p.kind == "childactor" { resolveChildActor(i); return }
        if p.kind == "visa" { resolveVisa(p, i); return }
        if p.kind == "bizev" { bizResolve(p, i); return }
        if p.kind == "dirp" { dirResolve(p, i); return }
        if p.kind == "judp" { judResolve(p, i); return }
        if p.kind == "depl" { milResolve(p, i); return }
        if p.kind == "link" { resolveLink(p, i); return }
        if ["carpet","award","scandal","fan","legacy","reboot","universe","tvraise","industry","pressTour"].contains(p.kind) { resolveActing(p, i); return }
        if p.kind == "drive" { if i == 1 { write("You put off the driving test for now. You can take it any time from Licenses.") }; return }
        if p.kind == "grad" {
            if p.id == "gradc" {
                let t = ["You decided to keep studying.", "You started looking for a job in your field.", "You decided to take some time off and enjoy it."]
                write(i >= 0 && i < t.count ? t[i] : "You took a breath.")
                if i == 2 { add("mood", 3) }
                return
            }
            let t = ["You decided to go to college.", "You decided to join the workforce and start earning.", "You decided to join the military.", "You decided to take some time off and figure things out."]
            write(i >= 0 && i < t.count ? t[i] : "You took a breath.")
            if i == 3 { add("mood", 3) }
            return
        }
        if p.kind == "party" { resolveParty(p, i); return }
        if p.kind == "tenant" { resolveTenant(p, i); return }
        if p.kind == "moveout" { resolveMoveOut(p, i); return }
        if p.kind == "inspdmg" { resolveInspDmg(p, i); return }
        if p.kind == "cargift" { resolveCarGift(p, i); return }
        if p.kind == "kid" { resolveKid(p, i); return }
        if p.kind == "trial" { resolveTrial(p, i); return }
        if p.kind == "arrest" { resolveArrest(i); return }
        if p.kind == "riot" { resolveRiot(i); return }
        if p.kind == "nolicense" { resolveNoLicense(i); return }
        if p.kind == "lawyer" { resolveLawyer(i); return }
        if p.kind == "plea" { resolvePlea(i); return }
        if p.kind == "meet" { resolveMeet(p, i); return }
        guard let e = events.first(where: { $0.id == p.id }), let ch0 = e.choices, ch0.indices.contains(i), p.choices.first(where: { $0.id == i })?.ok == true else { return }
        let x = ch0[i]
        if let f = x.fight { startFight(f); for (k, v) in x.effects?.traits ?? [:] { addTrait(k, v) }; return }
        let worked = ch(choiceOdds(x))
        let fx = worked ? x.effects : x.failEffects
        let text = worked ? x.result : (x.failResult ?? x.result)
        let before = c
        if let fx = fx { apply(fx, p.ids) }
        write(render(text, p.words), diff(before, c))
        if let d = fx?.death { die(d) }
    }

    func apply(_ fx: Effects, _ ids: [String: String]) {
        let oldFame = fx.fame != nil ? fame : 0
        for (k, v) in fx.stats ?? [:] { add(k, v) }
        for (k, v) in fx.traits ?? [:] { addTrait(k, v) }
        if let m = fx.mem { var mm = c.mem ?? [:]; mm[m] = true; c.mem = mm }
        if let v = fx.stress { add("stress", v) }
        if let v = fx.fitness { add("fitness", v) }
        if let v = fx.karma { add("karma", v) }
        if let v = fx.money, !(v < 0 && c.age < 18) { c.money += v }
        for (t, d) in fx.relationship ?? [:] { for id in targets(t, ids) { closer(id, d) } }
        if let a = fx.addCondition, !hasCond(a), T("CONDS").has(a) { c.conds.append(a) }
        if let a = fx.cureCondition { c.conds.removeAll { $0 == a } }
        if fx.addFriend == true { addFriend() }
        if fx.addSibling == true { c.people.append(mkPerson("sibling", nil, 0, c.last, ri(55, 80))) }
        if let g = fx.grades { c.ed.grades = clamp(c.ed.grades + g) }
        if let p = fx.performance, c.job != nil { c.job!.perf = clamp(c.job!.perf + p) }
        if fx.fired == true { endJob() }
        if fx.breakUp == true, let p = partner { c.people.removeAll { $0.id == p.id } }
        if fx.criminalRecord == true { c.record += 1; logCrime("an offense") }
        if fx.license == true { c.license = true }
        if fx.wreckCar == true, c.car != nil { dropCar() }
        for (k, v) in fx.addict ?? [:] { c.addict[k] = clamp(c.addict[k] + v) }
        if let l = fx.learn { learn(Double(l)) }
        if let x = fx.followers { fameFollowers(x) }
        if let x = fx.fame { publicFameChange(x, before: oldFame) }
        if let y = fx.prison { startTrial(fx.prisonFor ?? "your crimes", [1, y], "You were arrested.") }
        if let d = fx.prisonDelta, c.prison != nil { c.prison!.left = max(1, c.prison!.left + d); c.prison!.total += d }
        if let b = fx.behave, c.prison != nil { c.prison!.behave = clamp(c.prison!.behave + b) }
        if let bh = fx.buyHome, T("HOMES").has(bh.type), homeKind != "own" {
            let pr = T("HOMES")[bh.type]["price"].int, loan = max(0, pr - bh.down)
            c.home = Home(type: bh.type, value: pr, mortgage: loan, pay: jsRound(Double(loan) * 0.0726))
        }
        if let ap = fx.addPet, T("PETS").has(ap), pets.count < 6 { c.people.append(mkPet(ap)) }
        if fx.petDies == true, let id = ids["pet"], let i = c.people.firstIndex(where: { $0.id == id }), c.people[i].rel == "pet" { c.people[i].alive = false }
    }

    func targets(_ t: String, _ ids: [String: String]) -> [String] {
        if let id = ids[t] { return [id] }
        switch t {
        case "parents": return parents.map { $0.id }
        case "family": return alive.filter { isFamily($0.rel) || $0.rel == "spouse" }.map { $0.id }
        case "partner": return partner.map { [$0.id] } ?? []
        case "parent": return pick(parents).map { [$0.id] } ?? []
        default: return pick(ppl(t)).map { [$0.id] } ?? []
        }
    }
}
