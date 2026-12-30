import Foundation

/// The workplace: your team, supervisor, hours and HR, plus the vehicle menu.
/// Mirrors web/src/work.js.
extension Game {
    // MARK: Team

    public static let hoursMult: [String: Double] = ["light": 0.75, "normal": 1, "heavy": 1.2]
    public static let workActionOrder = ["befriend", "compliment", "convo", "deal", "gift", "insult", "prank", "promotion", "raise", "rumor", "seduce", "spend"]

    func mkTeamMember(_ j: Job, boss: Bool) -> Person {
        var p = mkPerson(boss ? "boss" : "coworker", nil, boss ? ri(30, 58) : ri(19, 62), nil, clamp((boss ? ri(30, 55) : ri(25, 62)) + jsRound(12 * pull("popular"))))
        p.occ = boss ? "Supervisor" : j.titles[ri(0, min(j.titles.count - 1, j.level + 1))]
        return p
    }
    func makeTeam(_ j: Job) -> [Person] {
        let n = j.partTime ? ri(3, 5) : ri(5, 8)
        var t = [mkTeamMember(j, boss: true)]
        for _ in 0..<n { t.append(mkTeamMember(j, boss: false)) }
        return t
    }
    /// The job's team, created on first look (older saves have none).
    @discardableResult public func teamOf() -> [Person] {
        guard var j = c.job, j.bench != true else { return [] }
        if j.team?.isEmpty ?? true { j.team = makeTeam(j); c.job = j }
        if c.job?.hours == nil { c.job?.hours = "normal" }
        return c.job?.team ?? []
    }
    public var boss: Person? { teamOf().first { $0.rel == "boss" } }
    public func isTeam(_ p: Person?) -> Bool { p?.rel == "boss" || p?.rel == "coworker" }
    public var popularity: Int {
        if onBench { return judLiked }
        let t = teamOf().filter { $0.rel == "coworker" }
        return t.isEmpty ? 0 : jsRound(Double(t.reduce(0) { $0 + $1.close }) / Double(t.count))
    }
    @discardableResult func dropMember(_ id: String) -> Person? {
        guard let j = c.job, var t = j.team, let i = t.firstIndex(where: { $0.id == id }) else { return nil }
        let old = t.remove(at: i); t.append(mkTeamMember(j, boss: old.rel == "boss")); c.job?.team = t
        return old
    }
    func tickTeam() {
        guard c.job != nil else { return }
        let liked = pull("popular") * 4
        for p in teamOf() {
            mutate(p.id) { $0.age += 1; $0.close = clamp($0.close + ri(-4, 2) + ($0.close < 40 ? 1 : 0) + drift(liked)) }
            if ch(p.rel == "boss" ? 0.06 : 0.12) { dropMember(p.id) }
        }
    }
    public func workActions(_ p: Person) -> [String] {
        if c.prison != nil || !isTeam(p) { return [] }
        var l = ["befriend", "compliment", "convo", "deal", "gift", "insult", "prank"]
        if p.rel == "boss" { l += ["promotion", "raise"] }
        l.append("rumor")
        if c.age >= 18 && p.age >= 18 { l.append("seduce") }
        l.append("spend"); return l
    }
    func attracted(_ p: Person) -> Bool { c.orient == "bi" || (c.orient == "gay" ? p.g == c.g : p.g != c.g) }
    func him(_ p: Person) -> String { p.g == "male" ? "him" : "her" }
    func he(_ p: Person) -> String { p.g == "male" ? "He" : "She" }
    func hisWord(_ p: Person) -> String { p.g == "male" ? "his" : "her" }

    // MARK: Hours & HR

    public func setHours(_ h: String) -> Result {
        guard let j = c.job else { return NO("You don't have a job.") }
        guard let m = Game.hoursMult[h] else { return NO("Pick your hours.") }
        teamOf(); let cur = c.job?.hours ?? j.hours ?? "normal"
        if cur == h { return NO("You already work \(T("HOURS")[h]["name"].string.lowercased()).") }
        return act(0) {
            let old = Game.hoursMult[cur] ?? 1
            c.job!.salary = jsRound(Double(c.job!.salary) * m / old); c.job!.hours = h
            let s = Fmt.money(c.job!.salary)
            return R(h == "heavy" ? "You signed up for overtime. Your salary is now \(s) a year." : h == "light" ? "You cut back your hours. Your salary is now \(s) a year." : "You went back to standard hours. Your salary is now \(s) a year.")
        }
    }
    public func reportHR(_ id: String) -> Result {
        guard c.job != nil, let p = person(id), isTeam(p), teamOf().contains(where: { $0.id == id }) else { return NO("They're not around anymore.") }
        return act(0) {
            let n = p.first
            if p.close < 40 && ch(0.6) { dropMember(id); add("mood", 4); c.job!.perf = clamp(c.job!.perf + 2); return R("You reported \(n) to HR. After an investigation, \(n) was let go.") }
            if ch(0.2) && p.close < 40 { closer(id, -10); return R("HR looked into it and issued \(n) a warning.") }
            closer(id, -15); c.job!.perf = clamp(c.job!.perf - ri(3, 7)); add("mood", -4)
            return R("HR found nothing. \(n) knows it was you, and things are awkward now.")
        }
    }

    // MARK: Coworker actions

    public func workInteract(_ a: String, _ id: String) -> Result {
        guard c.job != nil, let p = person(id), isTeam(p), teamOf().contains(where: { $0.id == id }) else { return NO("They're not around anymore.") }
        if !workActions(p).contains(a) { return NO("You can't do that.") }
        let n = p.first, b = p.rel == "boss", charm = c.st.charm
        switch a {
        case "spend":
            if p.spent == c.age { return NO("You already spent time with \(n) this year.") }
            return act(10) { mutate(id) { $0.spent = c.age }; closer(id, ri(4, 9)); add("mood", ri(1, 3)); return R(pickS(["You had lunch with \(n).", "You and \(n) grabbed coffee and talked shop.", "You and \(n) stayed late chatting after the office emptied."])) }
        case "convo":
            if p.talked == c.age { return NO("You already had a real conversation with \(n) this year.") }
            return act(0) {
                mutate(id) { $0.talked = c.age }
                let good = ch(0.55 + Double(charm - 50) / 200 + Double(p.close - 50) / 250)
                closer(id, good ? ri(3, 7) : -ri(1, 4))
                return R(good ? "You and \(n) had a great chat by the water cooler." : "You tried to chat with \(n), but \(he(p).lowercased()) kept staring at \(hisWord(p)) screen.")
            }
        case "compliment":
            return act(0) {
                if ch(0.6 + Double(charm - 50) / 250) { closer(id, ri(3, 8)); return R("You complimented \(n)'s work and \(he(p).lowercased()) beamed.") }
                closer(id, -2); return R("You complimented \(n). It came out weird and \(he(p).lowercased()) backed away slowly.")
            }
        case "befriend":
            return act(0) {
                if !ch(0.3 + Double(charm - 50) / 200 + Double(p.close) / 250) { closer(id, -2); return R("You tried to befriend \(n). \(he(p)) was polite, but not interested.") }
                closer(id, ri(8, 15))
                if !b, let q = person(id), q.close >= 60 {
                    c.job!.team!.removeAll { $0.id == id }; c.job!.team!.append(mkTeamMember(c.job!, boss: false))
                    var f = q; f.rel = "friend"; f.met = c.age; c.people.append(f); s.friendsMade += 1; add("mood", 6)
                    return R("You and \(n) hit it off. You're real friends now!")
                }
                return R("You and \(n) are getting along much better.")
            }
        case "deal":
            if p.dealt == c.age { return NO("You already pitched \(n) this year.") }
            return act(0) {
                mutate(id) { $0.dealt = c.age }
                if ch(0.35 + Double(charm) / 250 + Double(p.close) / 300) {
                    let amt = ri(40, 400) * (b ? 2 : 1); c.money += amt; closer(id, 2)
                    return R(pickS(["You sold \(n) some old gadgets and made \(Fmt.money(amt)).", "\(n) bought your homemade merch for \(Fmt.money(amt)).", "You flipped a \"can't-miss deal\" to \(n) and pocketed \(Fmt.money(amt))."]))
                }
                closer(id, -4); return R("You tried to sell \(n) something. \(he(p)) wasn't buying it.")
            }
        case "gift":
            return giftPrompt(id)
        case "insult":
            return act(0) {
                closer(id, -ri(10, 20))
                if b && ch(0.3) && c.job!.perf < 70 { endJob(); add("mood", -10); return R("You insulted \(n), your supervisor. You were fired on the spot.") }
                if ch(0.3) { c.job!.perf = clamp(c.job!.perf - ri(5, 10)); add("mood", -3); return R("You insulted \(n). HR got involved and it's going on your record.") }
                add("mood", 2); return R("You insulted \(n). It felt good for about eleven seconds.")
            }
        case "prank":
            return act(0) {
                if ch(0.5) {
                    closer(id, ri(4, 9)); add("mood", 4)
                    return R(pickS(["You hid \(n)'s stapler in a cup of gelatin. \(he(p)) laughed for a full minute.", "You covered \(n)'s desk in sticky notes. It was a hit."]))
                }
                closer(id, -ri(6, 14)); c.job!.perf = clamp(c.job!.perf - ri(3, 7)); add("mood", -2)
                return R("Your prank on \(n) fell flat. Someone mentioned it to management.")
            }
        case "promotion":
            return askPromotion(bonus: Double(jsRound(Double(p.close - 50) / 3)) / 100)
        case "raise":
            if c.job!.raised == true { return NO("You already asked for a raise this year.") }
            return act(0) {
                c.job!.raised = true
                let pr = c.job!.perf >= 60 ? 0.2 + Double(c.job!.perf - 60) / 120 + Double(p.close - 50) / 300 : 0.05
                if ch(pr * swing("promo", 0.6)) {
                    let k = ri(4, 10), os = c.job!.salary; c.job!.salary = jsRound(Double(c.job!.salary) * Double(100 + k) / 100); add("mood", 6)
                    return R("\(n) approved a \(k)% raise! You now earn \(Fmt.money(c.job!.salary)) a year.", modal: payModal("raise", c.job!, jobTitle(c.job!), os))
                }
                c.job!.perf = clamp(c.job!.perf - 2); add("mood", -3)
                return R("You asked \(n) for a raise. \"Budgets are tight,\" \(he(p).lowercased()) said.")
            }
        case "rumor":
            return act(0) {
                if ch(0.45) {
                    dropMember(id); add("mood", 3)
                    return R(b ? "The rumor spread and \(n) was reassigned. You have a new supervisor." : "The rumor about \(n) took off. \(he(p)) left the company soon after.")
                }
                closer(id, -ri(15, 30)); c.job!.perf = clamp(c.job!.perf - ri(4, 10)); add("mood", -4)
                if ch(0.15) && c.job!.perf < 60 { endJob(); return R("Your rumor about \(n) traced back to you. You were fired.") }
                return R("Your rumor about \(n) traced back to you. Everyone is giving you the cold shoulder.")
            }
        default: // seduce
            if partner != nil { return NO("You're already in a relationship.") }
            if !attracted(p) { return NO("\(n) isn't who you're looking for.") }
            return act(0) {
                if ch(0.15 + Double(charm - 50) / 150 + Double(c.looks - 50) / 250 + Double(p.close - 50) / 200) {
                    c.job!.team!.removeAll { $0.id == id }; c.job!.team!.append(mkTeamMember(c.job!, boss: b))
                    var f = p; f.rel = "partner"; f.close = clamp(ri(55, 70)); f.income = jsRound(Double(ri(25, 90) * 1000) * ci["inc"].double); f.met = c.age
                    c.people.append(f); add("mood", 10); glow(5)
                    return R("\(n) said yes! You two are officially dating.")
                }
                closer(id, -ri(6, 16)); add("mood", -3)
                if p.close < 30 { c.job!.perf = clamp(c.job!.perf - 6); return R("\(n) reported you to HR for the advance. Awkward.") }
                return R("You tried to seduce \(n). \(he(p)) politely declined.")
            }
        }
    }

    // MARK: Vehicle

    public func carAge(_ k: Car) -> Int { (k.yrs0 ?? 0) + (c.age - (k.bought ?? c.age)) }
    // Collector grade matches the upper end of the existing luxury/sports catalog.
    func rareCar(_ tier: String?, _ mood: Int, _ body: String?) -> Bool {
        body?.lowercased() == "hypercar" || (tier == "high" && mood >= 6) || (tier == "sport" && mood >= 7)
    }
    func collectorCar(_ car: Car) -> Bool { !car.isStolen && rareCar(car.tier, car.mood, car.body) }
    public func carMileage(_ car: Car) -> Int {
        max(0, car.miles ?? (max(0, car.yrs0 ?? 0) * (collectorCar(car) ? 2500 : 10000)))
    }
    func initialCarMiles(_ age: Int, _ tier: String?, _ mood: Int, _ body: String?) -> Int {
        if age <= 0 { return 0 }
        if rareCar(tier, mood, body) { return age * ri(1, 4) * 1000 + ri(0, 500) }
        return age * ri(7, 14) * 1000 + ri(0, 5) * 1000
    }
    func carAnnualValue(_ car: Car, daily: Bool) -> Int {
        let miles = carMileage(car), rare = collectorCar(car)
        if !daily && rare && car.cond >= 85 && miles <= 25000 { return car.value }
        let base = daily ? (rare ? 0.14 : 0.12) : (car.isStored ? 0.06 : 0.08)
        let condition = car.cond < 50 ? 0.05 : car.cond < 85 ? 0.02 : 0
        let mileage = miles >= 100000 ? 0.05 : miles >= 50000 ? 0.03 : 0
        return max(0, min(car.value - 1, jsRound(Double(car.value) * (1 - base - condition - mileage))))
    }
    public func carRepairCost(_ k: Car) -> Int { jsRound(Double(k.value) * 0.08) + 200 }
    public func carMaintCost(_ k: Car) -> Int { jsRound(Double(k.value) * 0.03) + 120 }

    public func driveCar() -> Result {
        guard let k = c.car else { return NO("You don't have a car.") }
        if k.isStored { return NO("Recommission the car before driving it.") }
        if c.prison != nil { return NO("You're in prison.") }
        if let e = yrLimit("drive", 2, "gone for drives") { return e }
        return act(5) {
            yrBump("drive")
            let nm = k.name
            c.car!.miles = carMileage(k) + ri(100, 300)
            if k.isStolen && ch(0.15) { return R(stolenCarCaught(nil, "A patrol car ran the plates on the % you were driving. It was reported stolen, and you were arrested.")) }
            if !c.license && ch(0.18) {
                c.record += 1; add("mood", -6); add("stress", 12)
                startTrial("driving without a license", [0, 1], "You were pulled over in your \(nm). You had no driver's license, so you were arrested.")
                return R("You were pulled over in your \(nm) and arrested for driving without a license.")
            }
            if k.cond < 35 && ch(0.3) {
                let fee = jsRound(Double(k.value) * 0.03) + 80; c.money -= fee; add("mood", -3)
                return R("Your \(nm) broke down on the highway. The tow cost \(Fmt.money(fee)).")
            }
            if ch(0.05 + Double(100 - k.cond) / 1500 + (c.habits.drink == "heavy" ? 0.05 : 0)) {
                c.car!.cond = max(5, k.cond - ri(20, 40)); c.car!.value = jsRound(Double(k.value) * 0.85); add("health", -ri(4, 12)); add("mood", -6)
                return R("You got into a fender bender in your \(nm). You're shaken, and so is the car.")
            }
            if ch(0.08) { let f = ri(80, 250); c.money -= f; add("mood", -2); return R("You were pulled over in your \(nm) for speeding. The ticket was \(Fmt.money(f)).") }
            add("mood", ri(3, 7)); calm(6); add("stress", -5)
            return R(pickS(["You took your \(nm) out on a long, open road.", "You rolled the windows down and drove with the radio up.", "You drove to the coast and back for no reason at all."]))
        }
    }
    func ownedCar(_ i: Int?) -> Car? {
        if let i { return (c.parked ?? [])[safeIdx: i] }
        return c.car
    }
    func setOwnedCar(_ i: Int?, _ k: Car) {
        if let i { c.parked?[i] = k } else { c.car = k }
    }
    public func carRecommissionCost(_ k: Car) -> Int { jsRound(Double(k.value) * 0.015) + 300 }
    public func maintainCar(_ i: Int? = nil) -> Result {
        guard var k = ownedCar(i) else { return NO("Pick a car.") }
        let cost = carMaintCost(k)
        if k.cond >= 95 { return NO("It's in excellent condition already.") }
        if c.money < cost { return NO("Scheduled maintenance costs \(Fmt.money(cost)).") }
        return act(0) { c.money -= cost; k.cond = min(100, k.cond + ri(12, 22)); setOwnedCar(i, k); return R("You paid \(Fmt.money(cost)) for scheduled maintenance on your \(k.name).") }
    }
    public func storeParkedCar(_ i: Int) -> Result {
        guard var k = ownedCar(i), !k.isStored else { return NO("Pick a parked car that isn't already stored.") }
        return act(0) { k.stored = true; setOwnedCar(i, k); return R("You had your \(k.name) prepared for long-term storage. It will deteriorate very slowly, but can't be driven until recommissioned.") }
    }
    public func recommissionCar(_ i: Int) -> Result {
        guard var k = ownedCar(i), k.isStored else { return NO("Pick a stored car.") }
        let cost = carRecommissionCost(k)
        if c.money < cost { return NO("Recommissioning costs \(Fmt.money(cost)).") }
        return act(0) { c.money -= cost; k.stored = false; setOwnedCar(i, k); return R("You paid \(Fmt.money(cost)) to restore fluids, reconnect the battery and check your \(k.name). It's ready to be made your daily driver.") }
    }
    public func payOffCar() -> Result {
        guard let k = c.car else { return NO("You don't have a car.") }
        let owed = k.loan ?? 0
        if owed <= 0 { return NO("You don't owe anything on it.") }
        if c.money <= 0 { return NO("You don't have any cash.") }
        return act(0) {
            let p = min(owed, c.money); c.money -= p; c.car!.loan = owed - p
            if owed - p <= 0 { c.car!.loan = 0; c.car!.pay = 0; return R("You paid off your car loan: \(Fmt.money(p)).") }
            return R("You paid \(Fmt.money(p)) toward your car loan. \(Fmt.money(owed - p)) left.")
        }
    }
    public func abandonCar() -> Result {
        guard let k = c.car else { return NO("You don't have a car.") }
        return act(0) {
            var m = "You left your \(k.name.lowercased()) on a quiet street and walked away."
            if let o = k.loan, o > 0 { c.money -= o; m += " The bank still collected \(Fmt.money(o)) from you." }
            add("karma", -3); dropCar(); return R(m)
        }
    }
    public func scrapCar() -> Result {
        guard let k = c.car else { return NO("You don't have a car.") }
        return act(0) {
            let pay = jsRound(Double(k.value) * 0.1) + 150, owed = k.loan ?? 0
            c.money += pay - owed; dropCar()
            return R("You sent your \(k.name.lowercased()) to the scrapyard for \(Fmt.money(pay))\(owed > 0 ? ", and the loan took \(Fmt.money(owed)) of it" : "").")
        }
    }
    public func giftCar(_ id: String) -> Result {
        guard let k = c.car else { return NO("You don't have a car.") }
        if k.isStolen { return NO("You can't give away a stolen car. Sell it to a chop shop instead.") }
        guard let p = c.people.first(where: { $0.id == id }), p.alive, p.rel != "pet", p.age >= 16 else { return NO("Pick someone who can drive.") }
        if (k.loan ?? 0) > 0 { return NO("Pay off the loan before you give it away.") }
        return act(0) {
            dropCar(); closer(id, ri(25, 40)); add("mood", 6); add("karma", 3)
            return R("You gave your \(k.name.lowercased()) to \(p.first). \(he(p)) was speechless.")
        }
    }
}

// MARK: - New-life setup helpers

public struct SetupForm: Equatable {
    public var first = "", last = "", gender = "male", country = "United States", city = "New York", wealth = ""
    public var adultPreview = false
    /// Chosen starting stats and face parts; anything missing is left to chance.
    public var stats: [String: Int] = [:], look: [String: Int] = [:]
    /// The names the game rolled; while they are untouched, changing country/gender re-rolls them to match.
    public var autoFirst = "", autoLast = ""
}

extension Game {
    /// A fresh random identity and birthplace for the setup screen.
    public func rollSetup() -> SetupForm {
        var f = SetupForm()
        f.gender = ch(0.5) ? "male" : "female"
        f.country = pickS(T("COUNTRIES").keys); f.city = pickS(T("COUNTRIES")[f.country].strings)
        f.first = fname(f.gender, f.country); f.last = lname(f.country)
        f.autoFirst = f.first; f.autoLast = f.last
        return f
    }
    /// Called when the setup screen's country or gender changes: untouched random names are re-rolled to fit.
    public func rematchNames(_ f: inout SetupForm) {
        if f.first == f.autoFirst { f.first = fname(f.gender, f.country); f.autoFirst = f.first }
        if f.last == f.autoLast { f.last = lname(f.country); f.autoLast = f.last }
    }
    public var countryNames: [String] { T("COUNTRIES").keys }
    public func cities(in country: String) -> [String] { T("COUNTRIES")[country].strings }
    /// Flag emoji built from the country's two-letter code.
    public func flag(_ country: String) -> String {
        let code = T("CODES")[country].string
        if code.count != 2 { return "🌍" }
        var out = ""
        for u in code.unicodeScalars { if let f = UnicodeScalar(127397 + u.value) { out.unicodeScalars.append(f) } }
        return out
    }
}
