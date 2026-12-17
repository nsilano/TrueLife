import Foundation

/// Property ownership: amenities, tenants, parties, gifting. A "ref" is "home" or an index into `c.props`.
extension Game {
    func propOf(_ ref: String) -> Home? {
        if ref == "home" { return homeKind == "own" ? c.home : nil }
        if let i = Int(ref), i >= 0, i < c.props.count { return c.props[i] }
        return nil
    }
    func setProp(_ ref: String, _ f: (inout Home) -> Void) {
        if ref == "home" { f(&c.home) } else if let i = Int(ref), i < c.props.count { f(&c.props[i]) }
    }
    public func propWord(_ p: Home) -> String { (p.name ?? homeName).lowercased() }
    public func propCap(_ p: Home) -> Int { max(3, (p.beds ?? 2) + 3) }
    public func hasTenant(_ ref: String, _ p: Home) -> Bool { if ref == "home" { return p.roomer == true }; if let i = Int(ref), i < c.props.count { ensureTenant(i) }; return propOf(ref)?.tn != nil }
    public func amenCost(_ p: Home, _ id: String) -> Int {
        guard let a = T("AMEN").array.first(where: { $0["id"].string == id }) else { return 0 }
        return Int((a["base"].double * min(3.5, max(0.6, Double(p.value) / 600000)) / 500).rounded()) * 500
    }
    func partyCost(_ p: Home) -> Int { max(300, Int((Double(p.value) * 0.0004 / 50).rounded()) * 50) }
    func roomRent(_ p: Home) -> Int { jsRound(Double(rentOf(Home(type: p.type, value: p.value, cond: p.cond ?? 70))) * 0.3) }
    func renovCost(_ p: Home) -> Int { jsRound(Double(p.value) * 0.045 * Double(100 - (p.cond ?? 60)) / 50) + 500 }
    public func propRows(_ p: Home) -> [(String, String)] { [("Property Value", Fmt.money(p.value)), ("Remaining Capacity", "\(propCap(p) - (p.amen ?? []).count)")] }
    func amenName(_ id: String) -> String { T("AMEN").array.first { $0["id"].string == id }?["name"].string ?? id }
    func newTenant() -> String { fname(rnd() < 0.5 ? "male" : "female") + " " + lname() }

    /// Builds the confirmation prompt for a money-spending property action (or explains why it can't be done).
    public func propAsk(_ kind: String, _ ref: String) -> Result {
        guard let p = propOf(ref) else { return NO("You don't own that.") }
        let w = propWord(p)
        func ask(_ icon: String, _ title: String, _ desc: String, _ rows: [(String, String)], _ btn: String) -> Result {
            var i = PurchaseInfo(sid: "prop", lid: ref, icon: icon, title: title, cat: "Property", desc: desc)
            i.rows = rows; i.buttons = [(btn, kind + "|" + ref)]; i.act = "prop"
            var r = R(""); r.ask = i; return r
        }
        switch kind {
        case "party":
            if p.partyYr == c.age { return NO("You already threw a party here this year.") }
            let cost = partyCost(p); if c.money < cost { return NO("A party would cost \(Fmt.money(cost)).") }
            return ask("party", "House Party", "Throw a house party at your \(w)!", [("Cost", Fmt.money(cost)), ("Expected Guests", "8–30")], "Throw the party")
        case "renov":
            guard let cond = p.cond else { return NO("Nothing to renovate.") }
            if cond >= 90 { return NO("It's in great shape already.") }
            let cost = renovCost(p); if c.money < cost { return NO("Renovations would cost \(Fmt.money(cost)).") }
            return ask("wrench", "Renovation", "Get a quote for a renovation of your \(w).", [("Condition", condWord(cond)), ("Cost", Fmt.money(cost))], "Start the project")
        case "rent":
            if ref == "home" {
                let on = p.roomer == true
                return ask("home", on ? "End Lease" : "Rent Out a Room", on ? "Ask your roommate to move out?" : "Rent a spare room in your \(w) to a tenant.", [("Income", Fmt.money(roomRent(p)) + "/yr")], on ? "End the lease" : "Find a tenant")
            }
            return NO("Use the listing to rent this property.")
        case "maint":
            guard let cond = p.cond else { return NO("Nothing to maintain.") }
            if p.maint == c.age { return NO("You already had maintenance done this year.") }
            let cost = maintCost(p); if c.money < cost { return NO("Maintenance would cost \(Fmt.money(cost)).") }
            return ask("wrench", "Maintenance", "Schedule maintenance on your \(w).", [("Condition", condWord(cond)), ("Cost", Fmt.money(cost))], "Do the maintenance")
        case "live":
            if ref == "home" { return NO("You already live here.") }
            if c.age < 18 { return NO("You live with your family.") }
            let own = homeKind == "own"
            let what = own ? "Your current home goes back to being a property you can rent out whole." : homeKind == "rent" ? "You'll give up your rental." : "You'll move out of your family's home."
            let ten = p.tn.map { " Your tenant, \($0.p.first), will have to move out." } ?? ""
            return ask("home", "Make This My Home", "Move into your \(w)\(p.addr.map { " at " + $0 } ?? "")? \(what)\(ten)", [("Value", Fmt.money(p.value)), ("Mortgage", Fmt.money(p.mortgage))], "Move in")
        case "sell":
            let eq = p.value - p.mortgage
            return ask("coin", "Sell Property", "Put your \(w)\(p.addr.map { " at " + $0 } ?? "") on the market.", [("Value", Fmt.money(p.value)), ("Mortgage", Fmt.money(p.mortgage)), ("You'd Get", Fmt.money(eq))], "Sell it")
        default: return NO("Unknown.")
        }
    }

    public func propAct(_ token: String) -> Result {
        let parts = token.split(separator: "|").map(String.init); guard parts.count == 2 else { return NO("Unknown.") }
        let k = parts[0], ref = parts[1]
        switch k {
        case "party": return throwParty(ref)
        case "renov": return renovate(ref == "home" ? -1 : (Int(ref) ?? 0))
        case "sell": return ref == "home" ? sellHome() : sellProp(Int(ref) ?? 0)
        case "rent": return toggleRent(ref)
        case "maint": return maintain(ref)
        case "live": return liveHere(ref)
        default: return NO("Unknown.")
        }
    }

    /// Make an owned property your main residence. The old home (if you owned it) becomes a property you can rent out whole.
    public func liveHere(_ ref: String) -> Result {
        guard ref != "home", let i = Int(ref), i >= 0, i < c.props.count else { return NO("You can't move in there.") }
        if c.age < 18 { return NO("You live with your family.") }
        return act(0) {
            let own = homeKind == "own"
            var p = c.props.remove(at: i)
            let evicted = p.tn != nil
            p.tn = nil; p.tenant = nil; p.rented = false
            var oldAddr = "your old address"
            if own { var old = c.home; oldAddr = old.addr ?? oldAddr; old.roomer = false; old.tenant = nil; old.rented = false; c.props.append(old) }
            c.home = p; add("mood", 3); glow(3)
            return R("You moved into your \(p.name?.lowercased() ?? "home") at \(p.addr ?? "the new place")." + (own ? " Your old place at \(oldAddr) is now a property you can rent out." : "") + (evicted ? " Your tenant had to move out." : ""))
        }
    }

    public func toggleRent(_ ref: String) -> Result {
        guard let p = propOf(ref) else { return NO("You don't own that.") }
        return act(0) {
            if ref == "home" {
                if p.roomer == true { setProp(ref) { $0.roomer = false; $0.tenant = nil }; return R("Your roommate moved out. You have the place to yourself again.") }
                let t = newTenant(); setProp(ref) { $0.roomer = true; $0.tenant = t }; add("stress", 3)
                return R("\(t) moved into your spare room and will pay \(Fmt.money(roomRent(p))) a year.")
            }
            return NO("Use the listing to rent this property.")
        }
    }

    public func inspectProp(_ ref: String) -> Result {
        guard let p = propOf(ref) else { return NO("You don't own that.") }
        if !hasTenant(ref, p) { return NO("Nobody is renting this place.") }
        if p.insp == c.age { return NO("You already inspected this year.") }
        return act(0) {
            let tn = ref == "home" ? nil : propOf(ref)?.tn
            var name = p.tenant ?? ""
            if ref == "home" && name.isEmpty { name = newTenant() }
            if let tn { name = tn.p.first + " " + tn.p.last }
            setProp(ref) { $0.insp = c.age; if ref == "home" { $0.tenant = name }; if $0.tn != nil { $0.tn!.p.close = clamp($0.tn!.p.close + 2) } }
            let x = rnd()
            if x < 0.5 { add("mood", 1); setProp(ref) { if $0.tn != nil { $0.tn!.sat = clamp($0.tn!.sat + 3) } }; return R("You dropped in on \(name). The place was spotless and the rent is always on time.") }
            if x < 0.75 { let d = ri(5, 15); setProp(ref) { if let cd = $0.cond { $0.cond = max(5, cd - d) } }; return R("You dropped in on \(name) and found a hole in the wall the size of a basketball. The condition dropped.") }
            if x < 0.9 { let a = ri(max(200, jsRound(Double(p.value) * 0.0004)), max(900, jsRound(Double(p.value) * 0.002))); c.money += a; add("stress", 2); setProp(ref) { if $0.tn != nil { $0.tn!.sat = clamp($0.tn!.sat - 3) } }; return R("\(name) was behind on rent. After a firm chat, you collected \(Fmt.money(a)).") }
            add("mood", -1); return R("You dropped in on \(name) and discovered an unapproved iguana. It seems happy.")
        }
    }

    public func upgradeQuote(_ ref: String) -> (p: Home, left: Int, list: [(id: String, name: String, cost: Int)])? {
        guard let p = propOf(ref) else { return nil }
        let have = p.amen ?? []
        let list = T("AMEN").array.filter { !have.contains($0["id"].string) }.map { (id: $0["id"].string, name: $0["name"].string, cost: amenCost(p, $0["id"].string)) }
        return (p, propCap(p) - have.count, list)
    }

    public func buildAmen(_ ref: String, _ id: String) -> Result {
        guard let p = propOf(ref), T("AMEN").array.contains(where: { $0["id"].string == id }) else { return NO("Pick a project.") }
        let have = p.amen ?? []
        if have.contains(id) { return NO("You already have that.") }
        if have.count >= propCap(p) { return NO("You're out of room for amenities.") }
        let cost = amenCost(p, id); if c.money < cost { return NO("That would cost \(Fmt.money(cost)).") }
        return act(0) {
            c.money -= cost; setProp(ref) { $0.amen = have + [id]; $0.value += jsRound(Double(cost) * 0.5) }
            add("mood", 3); glow(2)
            return R("You built a \(amenName(id).lowercased()) at your \(propWord(p)) for \(Fmt.money(cost)).")
        }
    }

    public func useAmen(_ ref: String, _ id: String) -> Result {
        guard let p = propOf(ref), (p.amen ?? []).contains(id), let a = T("AMEN").array.first(where: { $0["id"].string == id }) else { return NO("You don't have that.") }
        if p.used?[id] == c.age { return NO("You've already enjoyed that this year.") }
        return act(5) {
            setProp(ref) { var u = $0.used ?? [:]; u[id] = c.age; $0.used = u }
            applyFx(a["use"]); return R(a["say"].string)
        }
    }

    /// Flat effect table used by amenities and party incidents.
    func applyFx(_ fx: JSON, _ ref: String? = nil) {
        for k in ["mood", "health", "smarts", "charm"] { let v = fx[k].int; if v != 0 { add(k, v) } }
        if fx["stress"].int != 0 { add("stress", fx["stress"].int) }
        if fx["fit"].int != 0 { add("fitness", fx["fit"].int) }
        if fx["karma"].int != 0 { add("karma", fx["karma"].int) }
        c.money += evm(fx["money"].int)
        c.record += fx["record"].int
        if fx["cond"].int != 0, let r = ref { setProp(r) { if let cd = $0.cond { $0.cond = max(5, min(100, cd + fx["cond"].int)) } } }
    }

    public func throwParty(_ ref: String) -> Result {
        guard let p = propOf(ref) else { return NO("You don't own that.") }
        let cost = partyCost(p)
        if p.partyYr == c.age { return NO("You already threw a party here this year.") }
        if c.money < cost { return NO("A party would cost \(Fmt.money(cost)).") }
        quiet = true; defer { quiet = false }
        return act(0) {
            c.money -= cost; setProp(ref) { $0.partyYr = c.age }
            let g = ri(8, 30), list = T("PARTY").array, ei = Int(floor(rnd() * Double(list.count))), E = list[ei]
            add("mood", ri(5, 10)); add("stress", -4); add("charm", 1)
            let cs = E["c"].array.enumerated().map { PChoice(id: $0.offset, text: $0.element["t"].string, ok: true) }
            var pd = Pending(kind: "party", id: "party", title: "House Party", cat: "Property",
                             text: "\(g) guests came to the party at your \(propWord(p)).\n\n\(E["t"].string)", choices: cs)
            pd.ref = ref; pd.eid = ei; s.pending = pd
            return R("You threw a house party at your \(propWord(p)).")
        }
    }

    func resolveParty(_ pd: Pending, _ i: Int) {
        guard let ref = pd.ref, let ei = pd.eid else { return }
        let xs = T("PARTY")[ei]["c"].array; guard i < xs.count else { return }
        let x = xs[i], worked = ch(x["chance"].doubleOpt ?? 1)
        let fx = worked ? x["fx"] : (x["failFx"].isNull ? x["fx"] : x["failFx"])
        let before = c
        applyFx(fx, ref)
        write(evt(worked ? x["r"].string : (x["failR"].isNull ? x["r"].string : x["failR"].string)), diff(before, c))
    }

    public func giftProp(_ ref: String, _ pid: String) -> Result {
        guard let p = propOf(ref) else { return NO("You don't own that.") }
        guard let q = person(pid), q.alive, q.rel != "pet", q.age >= 18 else { return NO("Pick an adult.") }
        let w = propWord(p)
        return act(0) {
            if ref == "home" { c.home = Home.simple(canGoHome ? "parents" : "studio") } else if let i = Int(ref) { c.props.remove(at: i) }
            closer(pid, ri(25, 40)); add("mood", 6); add("karma", 3)
            return R("You gave your \(w) to \(q.first). \(he(q)) was speechless.\(ref == "home" ? " You moved into a rental for now." : "")")
        }
    }
}
