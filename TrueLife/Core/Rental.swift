import Foundation

/// Renting out investment properties: listings, tenants, leases and maintenance. Mirrors the rental section of web/src/work.js.
public struct ListingForm: Codable, Equatable {
    public var ref: String
    public var feat = "none"
    public var loc = "quiet"
    public var pet = "cats"
    public var dep = "1"
    public var rent = 0
}

extension Game {
    public static let lsFeat: [(String, String, Double)] = [("none", "No standout feature", 0), ("ceil", "High ceilings", 0.03), ("kitchen", "Updated kitchen", 0.05), ("floors", "Hardwood floors", 0.03), ("yard", "Big backyard", 0.04), ("light", "Lots of natural light", 0.03), ("smart", "Smart-home wiring", 0.04), ("park", "Private parking", 0.04), ("view", "Great view", 0.05)]
    public static let lsLoc: [(String, String, Double)] = [("hwy", "Near busy highway", -0.08), ("quiet", "Quiet street", 0.05), ("down", "Walkable downtown", 0.07), ("school", "Near good schools", 0.06), ("train", "Near a train station", 0.04), ("club", "Next to a nightclub", -0.06), ("indus", "Next to a factory", -0.09)]
    public static let lsPet: [(String, String, Double, Double)] = [("none", "No pets", -0.03, 0), ("cats", "Cats only", 0, 0.02), ("small", "Small pets", 0.01, 0.04), ("all", "All pets allowed", 0.04, 0.1)]
    public static let lsDep: [(String, String, Double)] = [("0", "No deposit", 0.04), ("1", "One month's rent", 0), ("2", "Two months' rent", -0.02), ("3", "Three months' rent", -0.04)]
    public static var tenActs: [(String, String, String, String)] { [("askout", "Ask Out", "Ask {h} out", "heart"), ("befriend", "Befriend", "Befriend {h}", "handshake"), ("compliment", "Compliment", "Pay {h} a compliment", "wink"), ("convo", "Conversation", "Have a conversation with {h}", "chat"), ("evict", "Evict", "Evict {h}", "boot"), ("gift", "Gift", "Give {h} a gift (\(Fmt.money(Pr.px(100))))", "gift"), ("hookup", "Hook Up", "Hook up with {h}", "heart")] }

    public func ensureTenantPublic(_ i: Int) { ensureTenant(i) }
    func rentStep(_ v: Double) -> Int { v < 1500 ? 10 : v < 6000 ? 50 : v < 30000 ? 250 : 1000 }
    public func marketRent(_ p: Home) -> Int {
        let raw = Double(p.value) * 0.065 / 12 * (Double(max(5, p.cond ?? 60)) / 100).squareRoot(), s = rentStep(raw)
        return max(s, jsRound(raw / Double(s)) * s)
    }
    public func rentRange(_ p: Home) -> (m: Int, s: Int, lo: Int, hi: Int) {
        let m = marketRent(p), s = rentStep(Double(m))
        return (m, s, max(s, jsRound(Double(m) * 0.5 / Double(s)) * s), max(s * 2, jsRound(Double(m) * 1.6 / Double(s)) * s))
    }
    public func propMonthly(_ p: Home) -> Int {
        let up: Int = upkeepOf(Home(type: p.type, value: p.value, cond: p.cond ?? 60))
        let pay: Int = p.mortgage > 0 ? min(p.pay, jsRound(Double(p.mortgage) * 1.06)) : 0
        return jsRound(Double(up + pay) / 12.0)
    }
    func maintCost(_ p: Home) -> Int { jsRound(Double(p.value) * 0.004) + 200 }
    public func listAppeal(_ L: ListingForm) -> Double {
        let f: Double = Game.lsFeat.first { $0.0 == L.feat }?.2 ?? 0
        let l: Double = Game.lsLoc.first { $0.0 == L.loc }?.2 ?? 0
        let pt: Double = Game.lsPet.first { $0.0 == L.pet }?.2 ?? 0
        let d: Double = Game.lsDep.first { $0.0 == L.dep }?.2 ?? 0
        return f + l + pt + d
    }
    public func listingChance(_ p: Home, _ L: ListingForm) -> Double {
        let r: Double = Double(L.rent) / Double(marketRent(p))
        let raw: Double = 0.95 - (r - 1.0) * 1.6 + listAppeal(L)
        return max(0.05, min(0.97, raw))
    }
    func tenTarget(_ p: Home, _ t: Tenant) -> Double {
        let m = Double(marketRent(p))
        let maintBonus: Double = (p.maint != nil && c.age - p.maint! <= 1) ? 8.0 : 0.0
        let rentRatio: Double = Double(t.rent) / m - 1.0
        let condTerm: Double = (Double(p.cond ?? 60) - 60.0) / 2.5
        let closeTerm: Double = (Double(t.p.close) - 30.0) / 6.0
        var v: Double = 62.0 + t.ap * 60.0
        v -= rentRatio * 70.0
        v += condTerm + maintBonus + closeTerm
        return max(5.0, min(98.0, v))
    }
    func mkTenant(_ p: Home, _ L: ListingForm) -> Tenant {
        var pr = mkPerson("tenant", nil, ri(21, 68), nil, ri(20, 45)); pr.occ = "Tenant"
        var t = Tenant(p: pr, rent: L.rent, feat: L.feat, loc: L.loc, pet: L.pet, dep: L.dep, ap: listAppeal(L), since: c.age, term: ri(1, 3), yrs: 0, late: false, depHeld: 0, sat: 60)
        t.sat = jsRound(max(30, min(90, tenTarget(p, t))))
        return t
    }
    /// Older saves treated every investment property as rented; give those a real tenant on first look.
    func ensureTenant(_ i: Int) {
        guard i >= 0, i < c.props.count else { return }
        let p = c.props[i]
        if p.tn != nil || p.rented == false || p.addr == nil || p.value == 0 { return }
        var L = ListingForm(ref: "\(i)"); L.rent = marketRent(p); L.loc = p.loc ?? "quiet"
        c.props[i].tn = mkTenant(p, L); c.props[i].rented = true
    }
    func vacate(_ i: Int, _ why: String) {
        guard i < c.props.count, let t = c.props[i].tn else { return }
        let p = c.props[i]; var extra = ""
        if t.depHeld > 0 {
            if t.sat >= 40 && (p.cond ?? 60) >= 30 && why != "evict" { c.money -= t.depHeld; extra = " You returned the \(Fmt.money(t.depHeld)) deposit." }
            else { extra = " You kept the \(Fmt.money(t.depHeld)) deposit." }
        }
        c.props[i].tn = nil; c.props[i].rented = false
        write("\(t.p.first) \(t.p.last) \(why == "evict" ? "was evicted from" : why == "left" ? "moved out of" : "is no longer renting") \(p.addr ?? "the property").\(extra)")
    }
    func tickRental(_ i: Int) {
        ensureTenant(i)
        guard i < c.props.count, var t = c.props[i].tn else { return }
        let p = c.props[i]
        t.p.age += 1; t.yrs += 1; t.late = false; t.p.close = clamp(t.p.close + ri(-4, 3))
        t.sat = clamp(t.sat + jsRound((tenTarget(p, t) - Double(t.sat)) / 2) + ri(-5, 5))
        c.props[i].tn = t
        let dmg = Game.lsPet.first { $0.0 == t.pet }?.3 ?? 0
        if ch(dmg) { let d = ri(4, 10); if let cd = c.props[i].cond { c.props[i].cond = max(5, cd - d) }; write("\(t.p.first)'s pets chewed up part of \(p.addr ?? "the property").") }
        let wobble = (t.cr < 550 && ch(0.3)) || (t.inc > 0 && t.rent * 12 > jsRound(Double(t.inc) * 0.6) && ch(0.3))
        if t.crim > 0 && ch(0.08 * Double(t.crim)) { let d = ri(4, 12); if let cd = c.props[i].cond { c.props[i].cond = max(5, cd - d) }; write("\(t.p.first) \(t.p.last) was caught causing trouble at \(p.addr ?? "the property"). The place took a beating.") }
        if ((t.sat < 35 && ch(0.4)) || wobble) && !c.props[i].tn!.late { c.props[i].tn!.late = true; write("\(t.p.first) \(t.p.last) fell behind on the rent at \(p.addr ?? "the property").") }
        if t.sat < 20 && ch(0.5) { vacate(i, "left"); return }
        c.props[i].tn!.term -= 1
        if c.props[i].tn!.term <= 0 {
            if t.sat >= 45 && ch(0.75) { c.props[i].tn!.term = ri(1, 3); write("\(t.p.first) \(t.p.last) renewed the lease at \(p.addr ?? "the property").") }
            else { vacate(i, "left") }
        }
    }

    public func listingStop(_ ref: String) -> String? {
        guard ref != "home", let i = Int(ref), i < c.props.count else { return "You can only list investment properties." }
        if c.prison != nil { return "You can't do that from prison." }
        ensureTenant(i)
        if c.props[i].tn != nil { return "This property already has a tenant." }
        return nil
    }
    public func listingState(_ ref: String) -> ListingForm {
        var L = ListingForm(ref: ref)
        if let i = Int(ref), i < c.props.count {
            if c.props[i].loc == nil { c.props[i].loc = pickS(Game.lsLoc.map { $0.0 }) }
            L.loc = c.props[i].loc ?? "quiet"; L.rent = rentRange(c.props[i]).m
        }
        return L
    }
    public func postListing(_ L0: ListingForm) -> Result {
        if let s = listingStop(L0.ref) { return NO(s) }
        guard let i = Int(L0.ref), i < c.props.count else { return NO("You don't own that.") }
        let p = c.props[i], r = rentRange(p)
        var L = L0; L.rent = max(r.lo, min(r.hi, L.rent))
        if c.props[i].listYr != c.age { c.props[i].listYr = c.age; c.props[i].listN = 0 }
        if (c.props[i].listN ?? 0) >= 3 { return NO("The market is quiet. Try again next year.") }
        return act(0) {
            c.props[i].listN = (c.props[i].listN ?? 0) + 1; c.props[i].loc = L.loc
            let addr = p.addr ?? "the property"
            if !ch(listingChance(p, L)) {
                return R("Nobody applied for \(addr) at \(Fmt.money(L.rent)) a month. Try a lower rent or a more appealing listing.", modal: Modal(kicker: "Property", title: "No Applicants", body: "Your listing for \(addr) at \(Fmt.money(L.rent)) a month didn't get any serious applicants.\n\nTry a lower rent, a better feature, or a friendlier pet or deposit policy.", tone: "no", bars: [], money: 0))
            }
            s.rent = RentState(form: L, c: mkCandidate(p, L))
            return R("Someone applied to rent \(addr).")
        }
    }
    static let candJobs = ["Teacher", "Nurse", "Accountant", "Electrician", "Chef", "Software developer", "Magician", "Dentist", "Musician", "Barista", "Lawyer", "Plumber", "Pilot", "Photographer", "Mechanic", "Real estate agent", "Artist", "Engineer", "Banker", "Actor", "Pharmacist", "Librarian", "Carpenter", "Designer", "Consultant"]
    func mkCandidate(_ p: Home, _ L: ListingForm) -> Tenant {
        var t = mkTenant(p, L)
        let base: Int = [520, 580, 640, 690, 720, 760, 800].randomElementUsing(self)
        t.cr = max(300, min(850, base + ri(-60, 60)))
        let x = rnd(), y = rnd()
        t.ev = x < 0.8 ? 0 : x < 0.95 ? 1 : 2
        t.crim = y < 0.82 ? 0 : y < 0.95 ? 1 : 2
        t.inc = jsRound(Double(L.rent * 12) * (1.1 + rnd() * 5) / 1000) * 1000
        t.nw = jsRound(Double(t.inc) * (0.3 + rnd() * 11) / 1000) * 1000
        t.kids = ch(0.45) ? ri(1, 3) : 0; t.adults = ch(0.6) ? 1 : 2
        t.job = pickS(Game.candJobs)
        let credTerm: Int = (t.cr - 300) / 10
        let raw: Int = 25 + credTerm + ri(-12, 30) - t.ev * 10 - t.crim * 12
        t.imp = max(5, min(98, raw))
        t.p.close = max(10, min(60, t.imp / 2 + ri(-5, 5)))
        return t
    }
    public func rentChoose(_ k0: String) -> Result {
        guard var D = s.rent, let i = Int(D.form.ref), i < c.props.count, c.props[i].tn == nil else { s.rent = nil; return NO("That listing is closed.") }
        var k = k0
        if k == "surprise" { k = pickS(D.checked ? ["approve", "next", "stop"] : ["approve", "check", "next", "stop"]) }
        let p = c.props[i], addr = p.addr ?? "the property"
        switch k {
        case "check": D.checked = true; s.rent = D; return R("The background check came back.")
        case "approve":
            let t = D.c, L = D.form; s.rent = nil
            return act(0) {
                var t2 = t; let dep = (Int(L.dep) ?? 1) * L.rent
                t2.depHeld = dep; c.money += dep
                c.props[i].tn = t2; c.props[i].rented = true; c.props[i].insp = nil
                return R("\(t.p.first) \(t.p.last) signed a lease for \(addr) at \(Fmt.money(L.rent)) a month.", modal: Modal(kicker: "Property", title: "Tenant Found", body: "\(t.p.first) \(t.p.last) will rent \(addr) for \(Fmt.money(L.rent)) a month (\(Fmt.money(L.rent * 12)) a year)." + (dep > 0 ? "\n\nYou collected a \(Fmt.money(dep)) security deposit." : ""), tone: "yes", bars: [], money: 0))
            }
        case "next":
            if D.n >= 5 { s.rent = nil; return R("No more applicants came in. Try again later.", modal: Modal(kicker: "Property", title: "No More Applicants", body: "You've interviewed everyone who applied for \(addr). Try posting again with different terms.", tone: "no", bars: [], money: 0)) }
            D.n += 1; D.c = mkCandidate(p, D.form); D.checked = false; s.rent = D
            return R("You looked for another candidate.")
        case "stop": s.rent = nil; return R("You stopped looking for a tenant for \(addr).")
        default: return NO("Pick an option.")
        }
    }
    public func leaseInfo(_ ref: String) -> Result {
        guard let i = Int(ref), i < c.props.count else { return NO("Nobody is renting this place.") }
        ensureTenant(i)
        guard let t = c.props[i].tn else { return NO("Nobody is renting this place.") }
        let p = c.props[i]
        let pet = Game.lsPet.first { $0.0 == t.pet }?.1 ?? ""
        let body = "Tenant: \(t.p.first) \(t.p.last)\nRent: \(Fmt.money(t.rent)) a month (\(Fmt.money(t.rent * 12)) a year)\nMarket rent: \(Fmt.money(marketRent(p))) a month\nDeposit held: \(t.depHeld > 0 ? Fmt.money(t.depHeld) : "none")\nPets: \(pet)\nLease started: age \(t.since)\nYears left on lease: \(max(1, t.term))\nSatisfaction: \(t.sat)%"
        return R("", modal: Modal(kicker: "Property", title: "Lease Agreement", body: body, tone: "", bars: [], money: 0))
    }
    public func maintain(_ ref: String) -> Result {
        guard let p = propOf(ref), p.cond != nil else { return NO("Nothing to maintain.") }
        if p.maint == c.age { return NO("You already had maintenance done this year.") }
        let cost = maintCost(p); if c.money < cost { return NO("Maintenance would cost \(Fmt.money(cost)).") }
        return act(0) {
            c.money -= cost
            let up = ri(6, 12), sat = ri(4, 9)
            setProp(ref) { $0.maint = c.age; $0.cond = min(100, ($0.cond ?? 60) + up); if ref != "home", $0.tn != nil { $0.tn!.sat = clamp($0.tn!.sat + sat) } }
            let nm = ref != "home" ? propOf(ref)?.tn?.p.first : nil
            return R("You paid \(Fmt.money(cost)) for maintenance at your \(propWord(p))\(nm.map { ". \($0) noticed and is happier" } ?? "").")
        }
    }

    // MARK: Tenant page
    func tenantIndex(_ id: String) -> Int? { c.props.firstIndex { $0.tn?.p.id == id } }
    public func tenantActions(_ p: Person) -> [String] {
        if c.prison != nil { return [] }
        let romance = c.age >= 18 && p.age >= 18 && attracted(p)
        var l = ["askout", "befriend", "compliment", "convo", "evict", "gift"]
        if romance { l.append("hookup") } else { l.removeFirst() }
        return l
    }
    public func tenantInteract(_ a: String, _ id: String) -> Result {
        guard let i = tenantIndex(id), let t = c.props[i].tn else { return NO("They're not your tenant anymore.") }
        let p = t.p
        if !tenantActions(p).contains(a) { return NO("You can't do that.") }
        let n = p.first, he = p.g == "male" ? "he" : "she", He = he.prefix(1).uppercased() + he.dropFirst(), charm = c.st.charm
        func bump(_ close: Int, _ sat: Int = 0) { c.props[i].tn!.p.close = clamp(c.props[i].tn!.p.close + close); c.props[i].tn!.sat = clamp(c.props[i].tn!.sat + sat) }
        switch a {
        case "befriend":
            return act(0) {
                if ch(0.4 + Double(charm - 50) / 200 + Double(p.close) / 300) { bump(ri(8, 14), 3); return R("You and \(n) are getting along better. Maybe being friends with your landlord isn't so bad.") }
                bump(-2); return R("\(n) kept things professional.")
            }
        case "compliment":
            return act(0) {
                if ch(0.6 + Double(charm - 50) / 250) { bump(ri(3, 8), 2); return R("You complimented \(n)'s taste in decorating and \(he) beamed.") }
                bump(-2); return R("You complimented \(n). It came out strangely.")
            }
        case "convo":
            if p.talked == c.age { return NO("You already had a real conversation with \(n) this year.") }
            return act(0) {
                c.props[i].tn!.p.talked = c.age
                let good = ch(0.55 + Double(charm - 50) / 200)
                bump(good ? ri(3, 7) : -ri(1, 4), good ? 2 : 0)
                return R(good ? "You and \(n) chatted for an hour about the neighborhood." : "You tried to chat with \(n), but \(he) was in a hurry.")
            }
        case "gift":
            if c.money < Pr.px(100) { return NO("A gift costs \(Fmt.money(Pr.px(100))).") }
            return act(0) { c.money -= Pr.px(100); bump(ri(6, 12), ri(3, 7)); return R("You gave \(n) a gift. \(He) was thrilled.") }
        case "evict":
            return act(0) { add("mood", -2); add("karma", -1); let ad = c.props[i].addr ?? "the property"; vacate(i, "evict"); return R("You evicted \(n) from \(ad). The place is empty now.") }
        case "askout":
            if partner != nil { return NO("You're already in a relationship.") }
            return act(0) {
                if ch(0.15 + Double(charm - 50) / 150 + Double(c.looks - 50) / 250 + Double(p.close - 50) / 200) {
                    var q = c.props[i].tn!.p; c.props[i].tn = nil; c.props[i].rented = false
                    q.rel = "partner"; q.close = clamp(ri(55, 70)); q.income = jsRound(Double(ri(20, 80) * 1000) * ci["inc"].double); q.met = c.age; c.people.append(q)
                    add("mood", 10); glow(4)
                    return R("\(n) said yes! \(He) moved out of \(c.props[i].addr ?? "the property") to be with you.")
                }
                bump(-ri(5, 12)); add("mood", -3)
                return R("\(n) turned you down. Things are a little awkward at \(c.props[i].addr ?? "the property").")
            }
        default:
            return act(0) {
                if ch(0.2 + Double(charm - 50) / 150 + Double(p.close - 40) / 200) { bump(ri(6, 12)); add("mood", 5); return R("You and \(n) spent the evening together. It stayed between you two.") }
                bump(-ri(5, 10), -5); add("mood", -3)
                return R("\(n) wasn't interested and left it at that.")
            }
        }
    }
}

extension Array where Element == Int {
    func randomElementUsing(_ g: Game) -> Int { g.pick(self) ?? 700 }
}

// MARK: - Landlord events (only when at least one property has a tenant)

extension Game {
    func landlordProps() -> [Int] {
        for i in c.props.indices { ensureTenant(i) }
        return c.props.indices.filter { c.props[$0].tn != nil }
    }
    func rollTenantEvent() {
        if s.pending != nil || c.prison != nil || c.age < 18 || !c.alive { return }
        let L = landlordProps()
        if L.isEmpty || !ch(0.3) { return }
        let i = pick(L) ?? L[0]
        guard let t = c.props[i].tn else { return }
        let list = T("TEN_EVENTS").array
        if list.isEmpty { return }
        let eid = ri(0, list.count - 1), E = list[eid]
        func fill(_ x: String) -> String { x.replacingOccurrences(of: "{n}", with: t.p.first).replacingOccurrences(of: "{a}", with: c.props[i].addr ?? "the property") }
        let male = t.p.g == "male", he = male ? "he" : "she", him = male ? "him" : "her"
        func fill2(_ x: String) -> String { fill(x).replacingOccurrences(of: "{him}", with: him).replacingOccurrences(of: "{he}", with: he) }
        let cs = E["c"].array.enumerated().map { PChoice(id: $0.offset, text: fill2($0.element["t"].string), ok: true) }
        var pd = Pending(kind: "tenant", id: "tenant", title: "Tenant", cat: "Landlord", text: fill2(E["t"].string), choices: cs)
        pd.ref = String(i); pd.eid = eid
        pd.who = "\(t.p.first) \(t.p.last)"; pd.whoRel = "Tenant"
        if E["late"].intOpt != nil {
            let m = ri(2, 4), words = ["", "one", "two", "three", "four", "five"]
            pd.owed = t.rent * m; pd.title = "Late Rent"
            pd.text = "Your tenant, \(t.p.first) \(t.p.last), is \(words[m]) months behind on rent!\n\n\(Fmt.cap(he)) says it's because \(he) just couldn't afford it."
            pd.rows = [["Rent", Fmt.money(t.rent) + " per Month"], ["Amount Owed", Fmt.money(t.rent * m)]]
        }
        s.pending = pd
    }
    func applyTenFx(_ fx: JSON, _ i: Int, owed: Int = 0) {
        guard i < c.props.count, c.props[i].tn != nil else { return }
        if let v = fx["owed"].doubleOpt, owed > 0 { c.money += jsRound(v * Double(owed)) }
        if let v = fx["sat"].intOpt { c.props[i].tn!.sat = clamp(c.props[i].tn!.sat + v) }
        if let v = fx["close"].intOpt { c.props[i].tn!.p.close = clamp(c.props[i].tn!.p.close + v) }
        if let v = fx["cond"].intOpt, let cd = c.props[i].cond { c.props[i].cond = max(5, min(100, cd + v)) }
        if let v = fx["value"].doubleOpt { c.props[i].value = jsRound(Double(c.props[i].value) * (1 + v / 100)) }
        if let v = fx["mr"].doubleOpt { c.money += jsRound(v * Double(c.props[i].tn!.rent)) }
        if let v = fx["money"].intOpt { c.money += evm(v) }
        for k in ["mood", "karma", "stress"] { if let v = fx[k].intOpt { add(k, v) } }
        if let v = fx["rentPct"].doubleOpt { c.props[i].tn!.rent = max(10, jsRound(Double(c.props[i].tn!.rent) * (1 + v / 100))) }
        if let v = fx["term"].intOpt { c.props[i].tn!.term = max(1, c.props[i].tn!.term + v) }
    }
    func resolveTenant(_ pd: Pending, _ k: Int) {
        guard let ref = pd.ref, let i = Int(ref), let ei = pd.eid, i < c.props.count, let t = c.props[i].tn else { return }
        let list = T("TEN_EVENTS").array
        guard ei < list.count else { return }
        let xs = list[ei]["c"].array
        guard k < xs.count else { return }
        let x = xs[k], worked = ch(x["chance"].doubleOpt ?? 1)
        let fx = worked ? x["fx"] : (x["failFx"].isNull ? x["fx"] : x["failFx"])
        let before = c
        applyTenFx(fx, i, owed: pd.owed ?? 0)
        let raw = worked ? x["r"].string : (x["failR"].isNull ? x["r"].string : x["failR"].string)
        write(raw.replacingOccurrences(of: "{n}", with: t.p.first).replacingOccurrences(of: "{him}", with: t.p.g == "male" ? "him" : "her").replacingOccurrences(of: "{a}", with: c.props[i].addr ?? "the property"), diff(before, c))
        if let v = fx["vacate"].stringOpt { vacate(i, v) }
    }
}
