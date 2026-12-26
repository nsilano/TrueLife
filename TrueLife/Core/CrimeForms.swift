import Foundation

/// One choice in a crime popup's target dropdown (a victim, an item, a car, a bank, or a person to murder).
public struct CrimeTarget: Equatable, Identifiable {
    public var id: String = ""          // murder: a person's id, or "s0".."s3" for a stranger
    public var n: String = ""           // how the result text names it ("a pastor's house")
    public var label: String            // what the dropdown shows
    public var take: [Int] = [0, 0]
    public var c: Double = 0            // added to the chance of getting caught
    public var fight: Double = 0        // chance they catch you and fight back
    public var rich = false
    /// Car theft: the car you'd drive away with (name "2017 Honda Civic", value, body, age).
    public var car: StolenCar? = nil
}
public struct StolenCar: Equatable { public var name: String; public var value: Int; public var tier: Int; public var body: String; public var age: Int }
public struct CrimeExtra: Equatable { public var key: String; public var label: String; public var opts: [String] }
/// The popup for one crime: a target dropdown plus extra dropdowns (weapon, disguise, getaway, method).
public struct CrimeForm: Equatable, Identifiable {
    public var id: String
    public var title: String, art: String?, intro: String, label: String, btn: String
    public var targets: [CrimeTarget]
    public var extra: [CrimeExtra]
}
/// A stranger you could pick as a murder victim (rolled once per year).
public struct Stranger: Equatable { var n: String; var take: [Int]; var fight: Double; var rich: Bool; var first: String; var last: String; var dead = false }
/// What the extra picks add up to.
public struct CrimeMods { var c = 0.0, m = 1.0, kill = 0.8, how: String? = nil }

extension Game {
    func shuffled<E>(_ a: [E]) -> [E] { var a = a; if a.count > 1 { for i in stride(from: a.count - 1, to: 0, by: -1) { a.swapAt(i, ri(0, i)) } }; return a }
    static func lowFirst(_ t: String) -> String { t.isEmpty ? t : t.prefix(1).lowercased() + t.dropFirst() }
    /// n targets: usually all ordinary, and about a third of the time one of them is rich.
    func withRich<E>(_ L: [E], _ n: Int, _ isRich: (E) -> Bool) -> [E] {
        let poor = L.filter { !isRich($0) }, rich = L.filter(isRich)
        var out = Array(shuffled(poor).prefix(!rich.isEmpty && ch(0.35) ? n - 1 : n))
        if out.count < n, let r = pick(rich), out.count < min(n, poor.count) || ch(0.35) { out.insert(r, at: ri(0, out.count)) }
        return out
    }
    func victim(_ j: JSON) -> CrimeTarget {
        CrimeTarget(n: j["n"].string, label: Fmt.cap(j["n"].string), take: j["take"].ints, c: j["c"].double, fight: j["fight"].double, rich: j["rich"].bool)
    }
    public static func wealthWord(_ t: [Int]) -> String {
        let a = Double(t[0] + t[1]) / 2
        return a <= 0 ? "" : a < 60 ? "Broke" : a < 1500 ? "Modest" : a < 10000 ? "Comfortable" : a < 60000 ? "Well-off" : "Rich"
    }
    func victimLine(_ v: CrimeTarget) -> String {
        let x = [v.take[1] > 0 ? Game.wealthWord(v.take) : "", v.fight > 0 ? "might fight back" : "", v.c >= 0.1 ? "tight security" : ""].filter { !$0.isEmpty }
        return Fmt.cap(v.n) + (x.isEmpty ? "" : " (\(x.joined(separator: ", ")))")
    }
    public func hasCrimeForm(_ id: String) -> Bool { T("CRIME_FORMS").has(id) }
    func crimeTargets(_ id: String) -> [CrimeTarget] { withRich(T("CRIME_VICTIMS")[id].array.map(victim), 6) { $0.rich } }
    /// Stolen cars: mostly everyday cars, now and then a luxury or sports car. A fence pays 15-30% of what it's worth.
    func carTargets() -> [CrimeTarget] {
        let Y = Calendar.current.component(.year, from: Date())
        var L: [(JSON, Bool)] = Array(shuffled(T("CAR_LOW").array).prefix(ch(0.35) ? 4 : 5)).map { ($0, false) }
        if L.count < 5, let x = pick(ch(0.6) ? T("CAR_HIGH").array : T("CAR_SPORT").array) { L.insert((x, true), at: ri(0, L.count)) }
        return L.map { (x, r) in
            let yr = Y - ri(0, 15), price = x[1].int, val = jsRound(Double(price) * max(0.25, 1 - Double(Y - yr) * 0.06))
            return CrimeTarget(n: "a \(yr) \(x[0].string)", label: "\(yr) \(x[0].string)", take: [jsRound(Double(val) * 0.15), jsRound(Double(val) * 0.3)],
                               c: price >= 1_000_000 ? 0.25 : price >= 150_000 ? 0.14 : price >= 60_000 ? 0.08 : 0, rich: r,
                               car: StolenCar(name: "\(yr) \(x[0].string)", value: val, tier: x[2].int, body: x[3].stringOpt ?? "Car", age: Y - yr))
        }
    }
    func shopTargets() -> [CrimeTarget] {
        withRich(T("SHOP_ITEMS").array, 6) { $0["rich"].bool }.map { x in
            let p = x["p"].int
            return CrimeTarget(n: Game.lowFirst(x["n"].string), label: "\(x["n"].string) (\(Fmt.money(p)))", take: [p, p], c: x["c"].doubleOpt ?? (p >= 200 ? 0.05 : 0), rich: x["rich"].bool)
        }
    }
    func bankTargets() -> [CrimeTarget] {
        let names = shuffled(T("BANK_NAMES").strings)
        return withRich(T("CRIME_VICTIMS")["bank"].array, 4) { $0["rich"].bool }.enumerated().map { (i, j) in
            var v = victim(j); let l = j["fmt"].string.replacingOccurrences(of: "%", with: names[i % names.count])
            v.n = Game.lowFirst(l); v.label = l + (v.rich ? " (huge vault)" : ""); return v
        }
    }
    /// The popup for one crime. Murder lists real people (family, partner, friends, work, school, tenants) plus a few strangers.
    public func crimeForm(_ id: String) -> CrimeForm? {
        let F = T("CRIME_FORMS")[id]; guard !F.isNull, let K = T("CRIMES").array.first(where: { $0["id"].string == id }) else { return nil }
        let targets: [CrimeTarget]
        switch id {
        case "murder": targets = murderGroups().flatMap { $0.1 }
        case "shoplift": targets = shopTargets()
        case "cartheft": targets = carTargets()
        case "bank": targets = bankTargets()
        default: targets = crimeTargets(id).map { var v = $0; v.label = victimLine($0); return v }
        }
        let extra = F["extra"].array.map { e in CrimeExtra(key: e[0].string, label: e[1].string, opts: T("CRIME_OPTS")[e[0].string].array.map { $0["n"].string }) }
        return CrimeForm(id: id, title: K["name"].string, art: Art.crime[id], intro: F["intro"].string, label: F["label"].string, btn: F["btn"].string, targets: targets, extra: extra)
    }
    /// Commits the crime from the popup: ti is the target, ex the extra picks (e.g. ["weapon": 2]).
    public func crimeCommit(_ f: CrimeForm, _ ti: Int, _ ex: [String: Int]) -> Result {
        guard f.targets.indices.contains(ti) else { return NO("Pick a target.") }
        let t = f.targets[ti]; var o = CrimeMods()
        for x in f.extra {
            let v = T("CRIME_OPTS")[x.key][ex[x.key] ?? 0]
            o.c += v["c"].double; if let m = v["m"].doubleOpt { o.m *= m }; if let k = v["kill"].doubleOpt { o.kill = k }; if let h = v["t"].stringOpt { o.how = h }
        }
        return act(20) { addHeat(f.id == "murder" ? 40 : 15); return f.id == "murder" ? murder(t.id, o) : crime(f.id, t, o) }
    }

    // MARK: Murder
    static let murderRel: [String: Double] = ["mother": 0.68, "father": 0.68, "sibling": 0.66, "partner": 0.7, "spouse": 0.72, "child": 0.7, "friend": 0.58, "boss": 0.6, "coworker": 0.56, "classmate": 0.55, "teacher": 0.58, "tenant": 0.55]
    func strangerList() -> [Stranger] {
        let who = c.first + c.last
        if strangers == nil || strangers!.age != c.age || strangers!.who != who {
            let all = T("STRANGERS").array
            var L = Array(shuffled(all.filter { !$0["rich"].bool }).prefix(ch(0.35) ? 2 : 3))
            if ch(0.35), let r = pick(all.filter { $0["rich"].bool }) { L.append(r) }
            strangers = (c.age, who, L.map { x in Stranger(n: x["n"].string, take: x["take"].ints, fight: x["fight"].double, rich: x["rich"].bool, first: fname(ch(0.5) ? "male" : "female"), last: lname()) })
        }
        return strangers!.list
    }
    /// Everyone you could pick, grouped: family, partner, friends, work, school, tenants, strangers.
    func murderGroups() -> [(String, [CrimeTarget])] {
        func t(_ p: Person, _ rel: String) -> CrimeTarget { CrimeTarget(id: p.id, n: p.first, label: "\(p.first) \(p.last) (\(rel))") }
        let A = alive.filter { $0.rel != "pet" }
        var G: [(String, [CrimeTarget])] = []
        let fam = A.filter { ["mother", "father", "sibling", "child"].contains($0.rel) }, pt = A.filter { isRomantic($0.rel) }, fr = A.filter { $0.rel == "friend" }
        if !fam.isEmpty { G.append(("Family", fam.map { t($0, relLabel($0)) })) }
        if !pt.isEmpty { G.append(("Partner", pt.map { t($0, relLabel($0)) })) }
        if !fr.isEmpty { G.append(("Friends", fr.map { t($0, relLabel($0)) })) }
        if c.job != nil { let team = teamOf().filter { $0.alive }; if !team.isEmpty { G.append(("Work", team.map { t($0, relLabel($0)) })) } }
        if inSchool || inCollege { let sp = schoolPeople(); let all = (sp.mates + sp.staff).filter { $0.alive }; if !all.isEmpty { G.append(("School", all.map { t($0, relLabel($0)) })) } }
        let tn = c.props.compactMap { $0.tn?.p }.filter { $0.alive }
        if !tn.isEmpty { G.append(("Tenants", tn.map { t($0, "Tenant") })) }
        let st = strangerList().enumerated().filter { !$0.element.dead }.map { (i, s) in CrimeTarget(id: "s\(i)", n: s.n, label: "\(s.first) \(s.last) (\(s.n.replacingOccurrences(of: "^(a|an) ", with: "", options: .regularExpression)))", take: s.take, fight: s.fight, rich: s.rich) }
        G.append(("Strangers", st))
        return G
    }
    func victimDies(_ id: String) {
        guard let p = person(id) else { return }
        mutate(id) { $0.alive = false }
        if c.job?.team != nil { c.job!.team!.removeAll { $0.id == id } }
        c.ed.mates?.removeAll { $0.id == id }; c.ed.staff?.removeAll { $0.id == id }
        for i in c.props.indices where c.props[i].tn?.p.id == id { c.props[i].tn = nil; c.props[i].tenant = nil; c.props[i].rented = false }
        if p.rel == "mother" || p.rel == "father" { var notes: [News] = []; inherit(p, &notes); notes.forEach { write($0.t) } }
    }
    func murder(_ id: String, _ o: CrimeMods) -> Result {
        if !c.alive { return NO("You're no longer with us.") }
        if c.age < 16 { return NO("You're too young for that.") }
        var p: Person? = nil, si: Int? = nil
        if id.hasPrefix("s"), let i = Int(id.dropFirst()) { guard let L = strangers?.list, L.indices.contains(i), !L[i].dead else { return NO("Pick someone.") }; si = i }
        else { guard let q = person(id), q.alive, q.rel != "pet" else { return NO("Pick someone.") }; p = q }
        let s = si.map { strangers!.list[$0] }
        let who = p.map { $0.rel == "tenant" ? "your tenant \($0.first) \($0.last)" : "your \(relLabel($0).lowercased()) \($0.first)" } ?? "\(s!.n) named \(s!.first) \(s!.last)"
        var pc = (p.map { Game.murderRel[$0.rel] ?? 0.58 } ?? 0.45) + o.c - Double(c.st.smarts - 50) / 400 + 0.04 * Double(c.record)
        pc = min(0.9, max(0.15, pc))
        add("karma", -40); add("mood", -ri(10, 20)); add("stress", 20); var mem = c.mem ?? [:]; mem["killer"] = true; c.mem = mem
        func markDead() { if let i = si { strangers!.list[i].dead = true } }
        if let s, s.fight > 0, ch(s.fight * max(0.3, 1 - Double(martialBest()) * 0.1)), !ch(pc) {
            let n = ri(1, 3); add("health", -min(9 * n, max(0, c.st.health - 5))); hits = n
            return R("You went after \(who), but they fought back and hit you \(["once", "twice", "three times"][n - 1]). You ran off before anyone saw your face.")
        }
        let did = o.how.map { $0.replacingOccurrences(of: "%", with: who) } ?? "attacked \(who)"
        if ch(pc) {
            c.caught += 1; c.record += 1
            let killed = ch(o.kill * 0.75)
            if killed, let p { victimDies(p.id) } else if let p { mutate(p.id) { $0.close = 0 } }
            markDead()
            let t = killed ? "You \(did). They died, and the police arrested you soon after." : "You \(did), but they survived and told the police it was you."
            startTrial(killed ? "murder" : "attempted murder", killed ? [15, 40] : [5, 15], t); return R(t)
        }
        if !ch(o.kill) {
            if let p { mutate(p.id) { $0.close = min($0.close, 10) }; return R("You \(did), but they survived. They don't know it was you, but something about you scares them now.") }
            markDead(); return R("You \(did), but they survived and you slipped away.")
        }
        if let p { victimDies(p.id) }
        var loot = ""
        if let s { markDead(); let tk = ri(s.take[0], s.take[1]); if tk > 0 { c.money += tk; loot = " You took \(Fmt.money(tk)) off them." } }
        return R("You \(did). They're dead.\(loot) Nobody has connected it to you. Yet.")
    }
}

// MARK: Stolen cars: a successful car theft parks the car in your vehicles, marked as stolen.
extension Game {
    public static func fenceValue(_ k: Car) -> Int { jsRound(Double(k.value) * 0.25) }
    func keepStolenCar(_ K: StolenCar, _ verb: String) -> Result {
        add("mood", ri(1, 4))
        if allCars.count >= 6 { let t = jsRound(Double(K.value) * (0.15 + rnd() * 0.1)); c.money += t; return R("You managed to \(verb), but you had nowhere to park it, so you sold it to a chop shop for \(Fmt.money(t)).") }
        let car = Car(id: "x", name: K.name, mood: K.tier >= 2 ? 8 : K.tier > 0 ? 5 : 3, value: K.value, cond: ri(40, 90), bought: c.age, body: K.body, yrs0: K.age, loan: 0, pay: 0, stolen: true, miles: initialCarMiles(K.age, "low", 0, K.body))
        if c.car != nil { c.parked = (c.parked ?? []) + [car]; return R("You managed to \(verb) and parked it in your garage. It's marked as stolen in your vehicles: drive it at your own risk, or sell it to a chop shop.") }
        c.car = car
        return R("You managed to \(verb). It's your daily driver now, but it's stolen: the police could pull you over. You can also sell it to a chop shop.")
    }
    /// The police find a stolen car: it's taken back and you're arrested for car theft. `parkedIndex` nil means the daily driver.
    @discardableResult func stolenCarCaught(_ parkedIndex: Int?, _ text: String) -> String {
        let nm: String
        if let i = parkedIndex, var p = c.parked, p.indices.contains(i) { nm = p[i].name; p.remove(at: i); c.parked = p } else { nm = c.car?.name ?? "car"; dropCar() }
        c.caught += 1; c.record += 1; add("mood", -ri(5, 10)); add("stress", 15)
        let K = T("CRIMES").array.first { $0["id"].string == "cartheft" }
        let t = text.replacingOccurrences(of: "%", with: nm)
        startTrial(K?["charge"].string ?? "car theft", K?["years"].ints ?? [2, 5], t)
        return t
    }
    /// Selling a stolen car: a chop shop pays about a quarter of its value; now and then the buyer is an undercover cop.
    public func sellStolen(_ parkedIndex: Int?) -> Result {
        guard let k = parkedIndex.map({ (c.parked ?? [])[safeIdx: $0] }) ?? c.car, k.isStolen else { return NO("Pick a stolen car.") }
        return act(0) {
            if ch(0.1) { return R(stolenCarCaught(parkedIndex, "The chop shop buyer for your stolen % was an undercover cop. You were arrested.")) }
            let t = jsRound(Double(Game.fenceValue(k)) * (0.85 + rnd() * 0.3)); c.money += t
            if let i = parkedIndex { c.parked?.remove(at: i) } else { dropCar() }
            add("mood", ri(1, 3))
            return R("A chop shop paid you \(Fmt.money(t)) cash for the stolen \(k.name). No questions asked.")
        }
    }
    /// Yearly random event, only for people who own a car but have no driver's license: the police pull you over.
    func noLicenseEvent() {
        let k = c.car ?? c.parked?.first(where: { !$0.isStored })
        guard let k, !c.license, c.prison == nil, c.age >= 14, s.pending == nil, ch(c.car != nil ? 0.12 : 0.04) else { return }
        let nm = k.name
        var p = Pending(kind: "nolicense", title: "Pulled Over", cat: "Driving",
                        text: (c.car != nil ? "Flashing lights fill your mirror while you're driving your \(nm). The officer walks up and asks for your driver's license. You don't have one." : "A patrol car pulls you over while you're driving the \(nm) from your garage. The officer asks for your driver's license. You don't have one.") + (priors(Game.noLic) > 0 ? " The officer runs your name and finds \(priorWord(Game.noLic))." : ""),
                        choices: [PChoice(id: 0, text: "Admit you have no license"), PChoice(id: 1, text: "Talk your way out of it"), PChoice(id: 2, text: "Drive off")])
        p.rows = [["Car", nm], ["License", "None"], ["Priors for this", priors(Game.noLic) > 0 ? "\(priors(Game.noLic))" : "None"], ["Criminal record", c.record > 0 ? "\(c.record)" : "Clean"]]; p.tone = "no"
        s.pending = p
    }
    static let noLic = "driving without a license"
    func resolveNoLicense(_ i: Int) {
        let pn = priors(Game.noLic)
        let nm = (c.car ?? c.parked?.first(where: { !$0.isStored }))?.name ?? "car"
        func arrested(_ crime: String, _ years: [Int], _ text: String) { c.record += 1; add("mood", -6); add("stress", 12); startTrial(crime, years, text) }
        if i == 0 {
            // Tickets get more expensive with every prior; from the third prior on, you're arrested every time.
            if pn < 3 && ch(0.85 - 0.12 * Double(pn)) {
                let f = jsRound(Double(Pr.px(ri(150, 600))) * (1 + 0.6 * Double(pn))); c.money -= f; add("mood", -3); addPrior(Game.noLic, jail: false)
                write("You told the officer the truth. You got a \(Fmt.money(f)) ticket for driving without a license\(pn > 0 ? " (more than usual because of your \(priorWord(Game.noLic)))" : "") and a stern warning to stay off the road."); return
            }
            return arrested("driving without a license", [0, 1], "You admitted you had no license, but the officer arrested you anyway for driving your \(nm) without one.")
        }
        if i == 1 {
            if ch(max(0.05, 0.2 + Double(c.st.charm) / 250 - 0.08 * Double(pn))) { add("stress", 4); write("You talked fast and the officer let you go with a warning. You got lucky."); return }
            return arrested("driving without a license", [0, 2], "The officer didn't buy your story, ran your name and found you have no license. You were arrested for driving without one and giving false information.")
        }
        if ch(max(0.1, 0.3 - 0.05 * Double(pn))) { add("stress", 10); add("mood", -2); write("You floored it and lost the patrol car. You're not sure the police won't come looking for you."); return }
        arrested("evading police while unlicensed", [1, 3], "You sped off in your \(nm), but the patrol car caught up with you quickly. You were arrested for fleeing the police and driving without a license.")
    }
    /// Keeping a stolen car is a risk every year: more if it's your daily driver.
    func stolenCarYear() {
        if c.prison != nil || s.pending != nil { return }
        if c.car?.isStolen == true && ch(0.1) { write(stolenCarCaught(nil, "The police spotted the stolen % you drive every day and arrested you.")); return }
        for (i, k) in (c.parked ?? []).enumerated() where k.isStolen && ch(0.04) { write(stolenCarCaught(i, "The police tracked down the stolen % parked in your garage and arrested you.")); return }
    }
}
extension Array { subscript(safeIdx i: Int) -> Element? { i >= 0 && i < count ? self[i] : nil } }
