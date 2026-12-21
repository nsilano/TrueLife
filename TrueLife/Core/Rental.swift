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
    public static var tenActs: [(String, String, String, String)] { [("askout", "Ask Out", "Ask {h} out", "heart"), ("befriend", "Befriend", "Befriend {h}", "handshake"), ("compliment", "Compliment", "Pay {h} a compliment", "wink"), ("convo", "Conversation", "Have a conversation with {h}", "chat"), ("evict", "Evict", "Evict {h}", "boot"), ("gift", "Gift", "Choose a gift for {h}", "gift"), ("hookup", "Hook Up", "Hook up with {h}", "heart")] }

    public func ensureTenantPublic(_ i: Int) { ensureTenant(i) }
    func rentStep(_ v: Double) -> Int { v < 1500 ? 10 : v < 6000 ? 50 : v < 30000 ? 250 : 1000 }
    public func marketRent(_ p: Home) -> Int {
        let raw = Double(p.value) * 0.10 / 12 * (Double(max(25, p.cond ?? 60)) / 100).squareRoot(), s = rentStep(raw)
        return max(s, jsRound(raw / Double(s)) * s)
    }
    public func rentRange(_ p: Home) -> (m: Int, s: Int, lo: Int, hi: Int) {
        let m = marketRent(p), s = rentStep(Double(m))
        return (m, s, max(s, jsRound(Double(m) * 0.5 / Double(s)) * s), max(s * 2, jsRound(Double(m) * 1.6 / Double(s)) * s))
    }
    public func propMonthly(_ p: Home) -> Int {
        let up: Int = upkeepOf(Home(type: p.type, value: p.value, cond: p.cond ?? 60))
        let pay: Int = p.mortgage > 0 ? min(p.pay, jsRound(Double(p.mortgage) * 1.06)) : 0
        return jsRound(Double(up + pay + propertyTax(p)) / 12.0)
    }
    func maintCost(_ p: Home) -> Int { jsRound(Double(p.value) * 0.001) + 200 }
    public func listAppeal(_ L: ListingForm) -> Double {
        let f: Double = Game.lsFeat.first { $0.0 == L.feat }?.2 ?? 0
        let l: Double = Game.lsLoc.first { $0.0 == L.loc }?.2 ?? 0
        let pt: Double = Game.lsPet.first { $0.0 == L.pet }?.2 ?? 0
        let d: Double = Game.lsDep.first { $0.0 == L.dep }?.2 ?? 0
        return f + l + pt + d
    }
    public func listingChance(_ p: Home, _ L: ListingForm) -> Double {
        let r: Double = Double(L.rent) / Double(marketRent(p))
        let raw: Double = 0.97 - (r - 1.0) * 0.7 + listAppeal(L)
        return max(0.12, min(0.99, raw))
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
        t.rentBalance = true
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
    // MARK: Moving out: perfect, a few things broken, or wrecked. You decide what happens to the deposit.
    static let breaks: [(String, Double)] = [("a broken toilet", 0.0006), ("a leaking sink", 0.0003), ("burst pipes", 0.001), ("a hole in the wall", 0.0004), ("a cracked window", 0.0002), ("stained carpet", 0.0004), ("a broken oven", 0.0005), ("a smashed door", 0.0004)]
    func joinList(_ a: [String]) -> String { a.count < 2 ? a.joined() : a.dropLast().joined(separator: ", ") + " and " + a[a.count - 1] }
    func moveOutLevel(_ t: Tenant, _ why: String) -> String {
        let pWreck = max(0.02, min(0.6, 0.04 + Double(60 - t.sat) / 200 + Double(t.crim) * 0.06 + (why == "evict" ? 0.25 : 0) + (t.late ? 0.05 : 0)))
        let x = rnd()
        return x < pWreck ? "wrecked" : x < pWreck + (t.sat >= 70 ? 0.2 : 0.4) ? "minor" : "clean"
    }
    // Lawsuit odds: claim what the repairs cost and you almost always win. Ask for a bit more and the odds dip a little; ask for an absurd amount and you'll probably lose.
    static let suitPts: [(Double, Double)] = [(0, 0.97), (1, 0.95), (1.25, 0.9), (1.5, 0.8), (2, 0.6), (3, 0.3), (5, 0.08), (8, 0.03)]
    public static func suitOdds(_ claim: Int, _ dmg: Int) -> Double {
        let r = dmg > 0 ? Double(claim) / Double(dmg) : 99
        for i in 1..<suitPts.count {
            let (a, pa) = suitPts[i - 1], (b, pb) = suitPts[i]
            if r <= b { return pa + (pb - pa) * (r - a) / (b - a) }
        }
        return suitPts[suitPts.count - 1].1
    }
    public static func suitFee(_ x: Int) -> Int { max(Pr.px(500), jsRound(Double(x) * 0.12)) }
    public static func suitLine(_ claim: Int, _ dmg: Int, _ dep: Int) -> String {
        "\(jsRound(suitOdds(claim, dmg) * 100))% chance to win. Lose and you pay \(Fmt.money(suitFee(claim))) in fees\(dep > 0 ? " and return the deposit" : "")."
    }
    func moveOutChoices(_ m: MoveOut) -> [PChoice] {
        let dmg = m.dmg, dep = m.dep, n = m.first
        var L: [(String, String)] = []
        if m.lvl == "clean" {
            L = dep > 0 ? [("Return the full deposit", "\(n) gets back all \(Fmt.money(dep)). Good for karma."), ("Keep the deposit anyway", "Against the law. They will almost certainly sue you, and win.")]
                : [("Wish them well", "Nothing is owed either way.")]
        } else if m.lvl == "minor" {
            L = dep > 0 ? [("Charge the repairs to the deposit", dmg >= dep ? "You keep the whole \(Fmt.money(dep)) and pay the other \(Fmt.money(dmg - dep)) yourself." : "You keep \(Fmt.money(dmg)) and return the other \(Fmt.money(dep - dmg))."),
                           ("Return the full deposit and pay for repairs", "You pay \(Fmt.money(dep + dmg)) in total. Good for karma."),
                           ("Keep the whole deposit", "Half the time they let it go. Otherwise they sue and you pay legal fees.")]
                : [("Pay for the repairs yourself", "You pay \(Fmt.money(dmg))."), ("Bill \(n) for the repairs", "They might pay. If they refuse, you cover it.")]
        } else {
            L = [("Sue for \(Fmt.money(dmg)) (repairs)", Game.suitLine(dmg, dmg, dep)),
                 (dep > 0 ? "Keep the deposit and cover the rest" : "Pay the repairs yourself", dep > 0 ? (dmg > dep ? "You keep the deposit and pay \(Fmt.money(dmg - dep)) more." : "You keep \(Fmt.money(dmg)) and return \(Fmt.money(dep - dmg)).") : "You pay \(Fmt.money(dmg))."),
                 ("Let it go and pay for the damages", "You return the deposit and pay \(Fmt.money(dmg)). Good karma.")]
        }
        return L.enumerated().map { var c = PChoice(id: $0.offset, text: $0.element.0, ok: true); c.sub = $0.element.1; return c }
    }
    func vacate(_ i: Int, _ why: String) {
        guard i < c.props.count, let t = c.props[i].tn else { return }
        let p = c.props[i], lvl = moveOutLevel(t, why), pre = p.cond ?? 60, dep = t.depHeld
        var dmg = 0, items: [String] = []
        if lvl == "wrecked" {
            dmg = max(Pr.px(2000), jsRound(Double(p.value) * Double(ri(5, 15)) / 1000))
            if let cd = p.cond { c.props[i].cond = max(5, cd - ri(30, 50)) }
        } else if lvl == "minor" {
            let k = ri(2, 3), pool = Array(Game.breaks.map { ($0, rnd()) }.sorted { $0.1 < $1.1 }.map { $0.0 }.prefix(k))
            items = pool.map { $0.0 }; dmg = max(Pr.px(300), jsRound(Double(p.value) * pool.reduce(0) { $0 + $1.1 }))
            if let cd = p.cond { c.props[i].cond = max(5, cd - ri(4, 10)) }
        }
        let full = "\(t.p.first) \(t.p.last)", addr = p.addr ?? "the property", verb = why == "evict" ? "was evicted from" : "moved out of"
        c.props[i].tn = nil; c.props[i].rented = false
        if c.pm != nil { pmVacate(i, lvl: lvl, dmg: dmg, dep: dep, pre: pre, first: t.p.first, addr: addr); return }
        let head = "\(full) \(verb) \(addr)."
        let text = lvl == "clean" ? "\(head)\n\nThe place is in perfect shape, exactly as you handed it over."
            : lvl == "minor" ? "\(head)\n\nThey left a few things broken: \(joinList(items)). Repairs will cost about \(Fmt.money(dmg))."
            : "\(head)\n\nThe place is wrecked and unlivable. The repairs will cost about \(Fmt.money(dmg))."
        var rows = [["Security Deposit", dep > 0 ? Fmt.money(dep) : "None"]]; if dmg > 0 { rows.append(["Repair Cost", Fmt.money(dmg)]) }
        let n = t.p.first
        let mo = MoveOut(lvl: lvl, dmg: dmg, dep: dep, pre: pre, rent: t.rent, first: n, addr: addr, items: items)
        var pd = Pending(kind: "moveout", id: "moveout", title: "Tenant Moved Out", cat: "Landlord", text: text, choices: moveOutChoices(mo))
        pd.rows = rows; pd.who = full; pd.whoRel = "Tenant"
        pd.mo = mo
        if s.pending != nil { s.pq = (s.pq ?? []) + [pd] } else { s.pending = pd }
    }
    func resolveMoveOut(_ pd: Pending, _ k: Int) {
        guard let m = pd.mo else { return }
        let pi = c.props.firstIndex { $0.addr == m.addr }, n = m.first, dmg = m.dmg, dep = m.dep, before = c
        func repair() { if let pi, let cd = c.props[pi].cond { c.props[pi].cond = max(cd, min(100, m.pre - ri(0, 4))) } }
        func fee(_ x: Int) -> Int { Game.suitFee(x) }
        var t = ""
        if m.lvl == "clean" {
            if dep == 0 || k == 0 {
                if dep > 0 { c.money -= dep; add("karma", 1) }
                add("mood", 2)
                t = dep > 0 ? "You returned the full \(Fmt.money(dep)) deposit. \(n) thanked you and left a nice review." : "You wished \(n) well."
            } else {
                let back = jsRound(Double(dep) * 1.5), f = fee(dep * 2); c.money -= back + f
                add("karma", -3); add("mood", -5); add("stress", 5)
                t = "You kept the deposit anyway, which is against the law. \(n) sued and won. You paid back the \(Fmt.money(dep)) deposit plus a penalty and \(Fmt.money(f)) in legal fees."
            }
        } else if m.lvl == "minor" {
            if dep == 0 {
                if k == 0 { c.money -= dmg; repair(); t = "You paid \(Fmt.money(dmg)) for the repairs yourself." }
                else {
                    repair()
                    if ch(0.6) { t = "\(n) agreed to pay for the repairs, and you had them fixed. It cost you nothing in the end." }
                    else { c.money -= dmg; add("stress", 2); t = "\(n) refused to pay. You covered the \(Fmt.money(dmg)) yourself." }
                }
            } else if k == 0 {
                let used = min(dep, dmg), back = dep - used, rest = dmg - used
                c.money -= back + dmg; repair()
                t = "You used \(Fmt.money(used)) of the deposit for the repairs and returned the other \(Fmt.money(back))." + (rest > 0 ? " The repairs ran over by \(Fmt.money(rest)), which you covered." : "")
            } else if k == 1 {
                c.money -= dep + dmg; repair(); add("karma", 1); add("mood", 1)
                t = "You returned the full \(Fmt.money(dep)) deposit and paid \(Fmt.money(dmg)) for repairs yourself. \(n) was grateful."
            } else {
                repair()
                if ch(0.5) { c.money -= dmg; add("karma", -2); t = "You kept the whole deposit. \(n) grumbled but let it go. You paid \(Fmt.money(dmg)) for the repairs." }
                else {
                    let back = max(0, dep - dmg), f = fee(dep); c.money -= back + dmg + f; add("karma", -3); add("stress", 4)
                    t = "You kept the whole deposit. \(n) took you to court and won. You had to return \(Fmt.money(back)), plus \(Fmt.money(f)) in legal fees, and pay \(Fmt.money(dmg)) for the repairs."
                }
            }
        } else {
            // saves from before had two lawsuit rows; now there is one
            let j = pd.choices.count == 4 ? (k <= 1 ? 0 : k - 1) : k
            if j == 0 {
                let claim = dmg, win = ch(Game.suitOdds(claim, dmg))
                repair(); c.money -= dmg
                if win { c.money += claim; add("mood", 4); t = "You sued \(n) for \(Fmt.money(claim)) and won. You kept the \(Fmt.money(dep)) deposit too, and the repairs cost you \(Fmt.money(dmg))." }
                else {
                    let f = fee(claim); c.money -= dep + f; add("mood", -4); add("stress", 5)
                    t = "You sued \(n) for \(Fmt.money(claim)) and lost. You had to return the \(Fmt.money(dep)) deposit, pay \(Fmt.money(f)) in legal fees, and cover the \(Fmt.money(dmg)) repairs."
                }
            } else if j == 1 {
                let rest = dmg - dep; repair(); c.money -= max(dmg, dep)
                t = dep > 0 ? (rest > 0 ? "You kept the \(Fmt.money(dep)) deposit toward the repairs and covered the remaining \(Fmt.money(rest))." : "You kept \(Fmt.money(dmg)) of the deposit for the repairs and returned the other \(Fmt.money(-rest)).") : "You paid \(Fmt.money(dmg)) to fix the place yourself."
            } else {
                c.money -= dep + dmg; repair(); add("karma", 2); add("mood", -1)
                t = "You let it go. You returned the \(Fmt.money(dep)) deposit and paid \(Fmt.money(dmg)) for the repairs yourself."
            }
        }
        write(t, diff(before, c))
    }
    func tickRental(_ i: Int) -> Int {
        ensureTenant(i)
        guard i < c.props.count else { return 0 }
        guard var t = c.props[i].tn else { return rentOf(c.props[i]) }
        let p = c.props[i]
        if t.rentBalance != true {
            t.rent = jsRound(Double(t.rent) * 10 / 6.5)
            if t.inc > 0 { t.inc = jsRound(Double(t.inc) * 10 / 6.5) }
            t.rentBalance = true
        }
        t.p.age += 1; t.yrs += 1; t.late = false; t.p.close = clamp(t.p.close + ri(-4, 3))
        t.sat = clamp(t.sat + jsRound((tenTarget(p, t) - Double(t.sat)) / 2) + ri(-5, 5))
        c.props[i].tn = t
        let dmg = Game.lsPet.first { $0.0 == t.pet }?.3 ?? 0
        if ch(dmg) { let d = ri(4, 10); if let cd = c.props[i].cond { c.props[i].cond = max(5, cd - d) }; write("\(t.p.first)'s pets chewed up part of \(p.addr ?? "the property").") }
        let wobble = (t.cr < 550 && ch(0.3)) || (t.inc > 0 && t.rent * 12 > jsRound(Double(t.inc) * 0.6) && ch(0.3))
        if t.crim > 0 && ch(0.08 * Double(t.crim)) { let d = ri(4, 12); if let cd = c.props[i].cond { c.props[i].cond = max(5, cd - d) }; write("\(t.p.first) \(t.p.last) was caught causing trouble at \(p.addr ?? "the property"). The place took a beating.") }
        if ((t.sat < 35 && ch(0.4)) || wobble) && !c.props[i].tn!.late { c.props[i].tn!.late = true; write("\(t.p.first) \(t.p.last) fell behind on the rent at \(p.addr ?? "the property").") }
        let late = c.props[i].tn!.late
        let rent = t.rent * (late ? 10 : 12)
        if t.sat < 20 && ch(0.5) { vacate(i, "left"); return t.rent * (late ? 4 : 6) }
        c.props[i].tn!.term -= 1
        if c.props[i].tn!.term <= 0 {
            if t.sat >= 45 && ch(0.75) { c.props[i].tn!.term = ri(1, 3); write("\(t.p.first) \(t.p.last) renewed the lease at \(p.addr ?? "the property").") }
            else { vacate(i, "left") }
        }
        return rent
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
        if (c.props[i].listN ?? 0) >= 5 {
            var q = NO("The market is quiet. Try again next year.")
            q.modal = Modal(kicker: "Property", title: "Market Is Quiet", body: "You've already listed \(p.addr ?? "the property") five times this year and nobody new is looking.\n\nTry again next year.", tone: "no", bars: [], money: 0)
            return q
        }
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
            return giftPrompt(id)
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
        if s.pending == nil { s.pending = pd }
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
        if let v = fx["sell"].doubleOpt {
            let eq = jsRound(Double(c.props[i].value) * v) - c.props[i].mortgage
            c.money += eq; c.props.remove(at: i)
            write("You netted \(Fmt.money(eq)) after paying off the mortgage."); return
        }
        if let v = fx["vacate"].stringOpt { vacate(i, v) }
    }
}
