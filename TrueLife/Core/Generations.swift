import Foundation

/// Generations: when you die, continue as one of your children. Your estate passes down, minus the country's estate tax.
public struct EstateAsset { public var k: String; public var v: Int; public var n: String; public var idx: Int }
public struct EstatePlan { public var gross = 0, free = 0, tax = 0, taxPaid = 0, cash = 0; public var rate = 0.0; public var sold: [EstateAsset] = [], kept: [EstateAsset] = [] }
public struct HeirShare { public var cash: Int; public var assets: Bool; public var to: Person? = nil; public var split = 1; public var plan: EstatePlan }

extension Game {
    public var heirKids: [Person] { c.people.filter { $0.rel == "child" && $0.alive } }
    public var willHeir: Person? { guard let h = c.heir else { return nil }; return c.people.first { $0.id == h && $0.alive && $0.rel != "pet" } }
    var estRule: (Double, Double) { let e = ci["est"].array; return e.count == 2 ? (e[0].double, e[1].double) : (0, 0) }

    /// What's left after debts and estate tax. Assets are sold (cars and toys first, homes last) when the cash can't cover the tax.
    public func estatePlan() -> EstatePlan {
        var P = EstatePlan(); let E = estRule
        P.gross = netWorth; P.free = jsRound(E.0); P.rate = E.1
        P.tax = max(0, jsRound(Double(P.gross - P.free) * E.1))
        var cash = c.money + invAll - c.loan - loanBalances
        var sell: [EstateAsset] = []
        for (i, k) in allCars.enumerated() { sell.append(EstateAsset(k: "car", v: k.value - (k.loan ?? 0), n: k.name, idx: i)) }
        for (i, g) in c.garage.enumerated() { sell.append(EstateAsset(k: "garage", v: g.value, n: g.name, idx: i)) }
        for (i, it) in c.items.enumerated() { sell.append(EstateAsset(k: "item", v: itemValue(it), n: it.name, idx: i)) }
        sell += c.props.enumerated().map { EstateAsset(k: "prop", v: $0.element.value - $0.element.mortgage, n: $0.element.addr ?? $0.element.name ?? "a property", idx: $0.offset) }.sorted { $0.v < $1.v }
        if let b = c.biz, b.hired != true { sell.append(EstateAsset(k: "biz", v: bizStake(b), n: "your shares in " + b.name, idx: 0)) }
        if homeKind == "own" { sell.append(EstateAsset(k: "home", v: c.home.value - c.home.mortgage, n: homeName, idx: 0)) }
        while cash < P.tax && !sell.isEmpty { let a = sell.removeFirst(); cash += a.v; P.sold.append(a) }
        P.taxPaid = max(0, min(P.tax, cash)); P.cash = max(0, cash - P.tax); P.kept = sell
        return P
    }
    /// A will leaves everything to one person; without one, the cash is split between your spouse and children and the child you continue as keeps the homes, cars and belongings.
    public func heirShare(_ id: String) -> HeirShare {
        let P = estatePlan()
        if let w = willHeir { return w.id == id ? HeirShare(cash: P.cash, assets: true, plan: P) : HeirShare(cash: 0, assets: false, to: w, plan: P) }
        let n = max(1, heirKids.count + (ppl("spouse").isEmpty ? 0 : 1))
        return HeirShare(cash: P.cash / n, assets: true, split: n, plan: P)
    }
    public var estateWord: String { let E = estRule; return E.1 > 0 ? "\(c.country) taxes estates at \(jsRound(E.1 * 100))% above \(Fmt.money(jsRound(E.0)))" : "\(c.country) has no estate tax" }
    public static func genOrd(_ n: Int) -> String { let m = n % 100; return "\(n)" + ((11...13).contains(m) ? "th" : n % 10 == 1 ? "st" : n % 10 == 2 ? "nd" : n % 10 == 3 ? "rd" : "th") }

    /// Big things this person did, for the gravestone.
    public func lifeAccomplishments() -> [String] {
        var a: [String] = []
        if s.peakNet >= 1_000_000_000 { a.append("Became a billionaire") } else if s.peakNet >= 1_000_000 { a.append("Became a millionaire") }
        if let j = c.job { a.append("\(c.retired ? "Retired as" : "Worked as") \(jobTitle(j))") } else if c.retired { a.append("Retired") }
        let L = lifeCareers
        if L.actor { a.append("Acted in \(L.sp) productions") }
        if L.wins > 0 { a.append("Won \(L.wins) acting award\(L.wins == 1 ? "" : "s")") }
        if L.actor, let t = L.best { a.append("Best known for \(t)") }
        if let d = c.dir, d.features > 0, let k = d.credits.max(by: { dirMerit($0) < dirMerit($1) }) { a.append("Directed \(d.features) \(d.features == 1 ? "title" : "titles"), including \(k.title)") }
        if let top = c.jud?.top { a.append("Served " + (judYears > 0 ? "\(judYears) year\(judYears == 1 ? "" : "s") " : "") + "on the bench, rising to " + judSeatName(top)) }
        if let n = c.dir?.awards.filter({ $0.won }).count, n > 0 { a.append("Won \(n) directing award\(n == 1 ? "" : "s")") }
        if let co = L.co { a.append("Ran \(co.name)\(co.years > 1 ? " for \(co.years) years" : "")") }
        if c.social.acc != nil, socReal >= 100_000 { a.append("\(creatorTitle) with \(Game.fmtK(socReal)) followers") }
        if let d = highestDegree { a.append(degLabel(d)) } else if c.ed.diploma { a.append("High school graduate") }
        if let sp = c.people.first(where: { $0.rel == "spouse" && $0.alive }) { a.append("Married to \(sp.first) \(sp.last)") }
        let kids = c.people.filter { $0.rel == "child" }.count
        if kids > 0 { a.append("Raised \(kids) \(kids == 1 ? "child" : "children")") }
        if !c.props.isEmpty { a.append("Owned \(c.props.count) rental propert\(c.props.count == 1 ? "y" : "ies")") }
        if c.fight.w > 0 { a.append("Won \(c.fight.w) fight\(c.fight.w == 1 ? "" : "s")") }
        if c.age >= 100 { a.append("Lived to 100") }
        if c.karma >= 80 { a.append("Known for their kindness") }
        return a
    }
    public func lifeSummary() -> String {
        let g = s.gen ?? 1, kids = c.people.filter { $0.rel == "child" }.count, he = c.g == "male" ? "He" : "She"
        let kidT = "raised \(kids) \(kids == 1 ? "child" : "children")"
        var t = "\(c.first) was born in \(c.born.isEmpty ? c.city : c.born), \(c.country)\(g > 1 ? ", the \(Game.genOrd(g)) generation of the \(c.last) family" : "")."
        let L = lifeCareers, occ: String? = c.retired ? "retired" : c.job.map { jobTitle($0).lowercased() } ?? (L.co != nil ? "business owner" : (c.dir?.features ?? 0) * 2 > L.sp ? "film director" : L.actor ? "professional actor" : nil)
        if let occ { t += " \(he) \(c.retired ? "was retired" : "worked as \("aeiouAEIOU".contains(occ.prefix(1)) ? "an" : "a") \(occ)")\(kids > 0 ? " and \(kidT)" : "")." } else if kids > 0 { t += " \(he) \(kidT)." }
        if c.record > 0 { t += " \(he) had \(c.record) criminal conviction\(c.record == 1 ? "" : "s")\(s.yearsInPrison > 0 ? " and spent \(s.yearsInPrison) year\(s.yearsInPrison == 1 ? "" : "s") in prison" : "")." }
        return t + " \(he) died of \(c.cause ?? "natural causes") at \(c.age)."
    }

    public func continueAs(_ id: String) -> Result {
        let old = c
        if old.alive { return NO("You're still alive.") }
        guard let k = heirKids.first(where: { $0.id == id }) else { return NO("Pick one of your children.") }
        let sh = heirShare(id), P = sh.plan, gen = (s.gen ?? 1) + 1
        func soldIdx(_ kind: String) -> Set<Int> { Set(P.sold.filter { $0.k == kind }.map { $0.idx }) }
        let ownHome = homeKind == "own", hName = homeName, cars = allCars
        s.tree = (s.tree ?? []) + [Grave(first: old.first, last: old.last, g: old.g, born: old.born.isEmpty ? old.city : old.born, country: old.country, age: old.age, cause: old.cause, net: netWorth, gen: s.gen ?? 1, dna: myDna, look: old.look)]
        var n = Character()
        n.first = k.first; n.last = k.last.isEmpty ? old.last : k.last; n.g = k.g; n.age = k.age; n.dna = dnaOf(k)
        n.country = old.country; n.cit = [old.country]; n.city = old.city; n.born = old.city
        n.orient = rnd() < 0.86 ? "straight" : rnd() < 0.5 ? "gay" : "bi"
        n.iq = k.smarts ?? ri(20, 85); n.looks = k.looks ?? ri(20, 90)
        n.st = Stats(health: ri(75, 100), mood: ri(40, 65), smarts: n.iq, charm: n.looks, energy: 100)
        // A writer's child often has the ear for it too.
        if let w = old.knack { n.knack = clamp(jsRound(Double(w) * 0.5) + ri(0, 50)) }
        let a = k.age
        if a >= 18 { n.ed.stage = "finished"; n.ed.diploma = true }
        else if a >= 5 { n.ed.stage = a >= 14 ? "high" : a >= 11 ? "middle" : "elementary"; n.ed.grades = min(95, max(35, n.iq + ri(-10, 15))) }
        // Family: the parent you played is gone, your spouse is now the child's other parent, your other children are their siblings, and the pets come along.
        var par = mkPerson(old.g == "male" ? "father" : "mother", old.g, old.age, old.last, max(50, k.close))
        par.first = old.first; par.alive = false; par.looks = old.looks; par.smarts = old.st.smarts; par.dna = myDna; par.look = old.look
        var fam = [par]
        if var sp = old.people.first(where: { $0.rel == "spouse" && $0.alive }) { sp.rel = sp.g == "male" ? "father" : "mother"; sp.close = ri(55, 90); sp.liveIn = false; fam.append(sp) }
        for p in old.people where p.alive && p.id != k.id {
            if p.rel == "child" { var q = p; q.rel = "sibling"; q.close = ri(45, 85); fam.append(q) } else if p.rel == "pet" { fam.append(p) }
        }
        n.people = fam; n.wealth = old.wealth
        // Inheritance.
        var got: [String] = []
        if sh.assets {
            let sp = soldIdx("prop"), sc = soldIdx("car"), sg = soldIdx("garage"), si = soldIdx("item")
            n.props = old.props.enumerated().filter { !sp.contains($0.offset) }.map { $0.element }
            if ownHome && !P.sold.contains(where: { $0.k == "home" }) {
                if a >= 18 { n.home = old.home } else {
                    var h = Home(type: old.home.type); h.name = hName; h.addr = old.home.addr ?? addrOf(); h.beds = old.home.beds ?? 3; h.baths = old.home.baths ?? 2
                    h.value = old.home.value; h.mortgage = old.home.mortgage; h.pay = old.home.pay; h.cond = old.home.cond ?? 70; h.rented = false; n.props.append(h)
                }
                got.append("the family home")
            }
            let keptCars = cars.enumerated().filter { !sc.contains($0.offset) }.map { $0.element }
            if n.age >= 16 { var p = keptCars; if let i = p.firstIndex(where: { !$0.isStored }) { n.car = p.remove(at: i) }; n.parked = p } else { n.held = keptCars }
            n.garage = old.garage.enumerated().filter { !sg.contains($0.offset) }.map { $0.element }
            n.items = old.items.enumerated().filter { !si.contains($0.offset) }.map { var it = $0.element; it.bought = n.age; return it }
            if !n.props.isEmpty { got.append("\(n.props.count) propert\(n.props.count == 1 ? "y" : "ies")") }
            if !keptCars.isEmpty { got.append("\(keptCars.count) car\(keptCars.count == 1 ? "" : "s")") }
            if !n.garage.isEmpty { got.append("\(n.garage.count) vehicle\(n.garage.count == 1 ? "" : "s") in the garage") }
        }
        if n.home.type == "parents" && a >= 18 { n.home = Home.simple("studio") }
        // The company passes to an adult heir; a child's shares are sold and held for them.
        var extra = 0, firm: String? = nil, groomed = false
        if sh.assets, var b = old.biz, b.hired != true, !P.sold.contains(where: { $0.k == "biz" }) {
            if a >= 18 {
                let own = b.heir != nil && b.heir?.id == k.id; groomed = own && (b.heir?.ready ?? 0) >= 50
                b.perf = own ? 40 + jsRound(Double(b.heir?.ready ?? 0) * 0.4) : 40; b.heir = nil; b.run = nil; b.road = nil; b.qr = nil; b.pull = nil; b.bad = nil; b.out = nil; b.actAt = nil; b.pub?.lock = nil; b.based = b.invest - bizStake(b); b.pub?.tip = nil; b.pub?.ban = nil; b.care = nil; b.wed = nil; b.salary = 0; b.heat = nil; b.fudge = nil; b.at = b.at ?? old.country
                // Dates on the company were counted in the parent's age.
                let d = n.age - old.age
                b.pub?.year += d; b.seen = b.seen?.mapValues { $0 + d }; b.rx?.age += d; b.openAge = b.openAge.map { $0 + d }; b.seat = b.seat.map { $0 + d }
                b.pat = b.pat?.map { var x = $0; x.until += d; if x.hid == true { x.old = true }; return x }; if b.rx?.hid == true { b.rx?.old = true }
                if var x = b.kit { x.mad = x.mad.map { $0 + d }; x.critic = x.critic.map { $0 + d }; b.kit = x }
                if var x = b.tal { x.mine = x.mine.map { $0 + d }; b.tal = x }
                if let L = b.way?.ai?.models { b.way?.ai?.models = L.map { var m = $0; m.born += d; m.end = m.end.map { $0 + d }; m.bye = m.bye.map { $0 + d }; return m } }
                if !groomed { for i in b.staff.indices { b.staff[i].morale = clamp(b.staff[i].morale - 10) } }
                n.biz = b; firm = b.name; got.append("control of " + b.name)
            } else { extra = jsRound(Double(bizStake(b)) * 0.9); got.append(Fmt.money(extra) + " from the sale of " + b.name) }
        }
        if let oa = old.actor, speakingCredits(oa) >= 5 {
            let pay = jsRound(Double(oa.residLast ?? 0) * 0.5)
            if sh.assets && pay >= 100 { n.royal = Royalty(pay: pay, left: 5, from: old.first + "'s old films") }
            n.famName = FamousName(from: old.first, fame: jsRound(Double(max(oa.peakFame ?? 0, oa.renown)) * 0.15))
        }
        n.money = sh.cash + extra
        let tot = n.money + (sh.assets ? P.kept.reduce(0) { $0 + max(0, $1.v) } : 0)
        n.wealth = tot >= 1_000_000 ? "rich" : tot >= 50_000 ? "middle" : old.wealth == "rich" ? "middle" : old.wealth
        // New life, same save: keep the family line and favorites, reset per-life stats.
        s.c = n; s.gen = gen; s.pending = nil; s.pq = nil; s.bizM?.who = n.first + n.last; s.log = [LogYear(age: n.age)]; s.lastAge = [:]
        s.friendsMade = 0; s.jobsHeld = 0; s.peak = n.money; s.peakNet = 0; s.yearsInPrison = 0
        write("You are \(n.first) \(n.last), the \(n.g == "male" ? "son" : "daughter") of \(old.first) \(old.last). \(old.first) died of \(old.cause ?? "natural causes") at \(old.age).")
        if P.tax > 0 { write(P.taxPaid < P.tax ? "The estate couldn't cover the full \(Fmt.money(P.tax)) estate tax." : "The estate paid \(Fmt.money(P.taxPaid)) in estate tax (\(jsRound(P.rate * 100))% above \(Fmt.money(P.free))).") }
        if !P.sold.isEmpty { write("To pay \(P.tax > 0 ? "the tax and debts" : "the debts"), the estate sold \(Fmt.list(P.sold.map { $0.n })).") }
        if !sh.assets, let w = sh.to { write("\(old.first)'s will left everything to \(w.first) \(w.last). You inherited nothing.") }
        else { write("You inherited \(Fmt.money(sh.cash))\(got.isEmpty ? "" : " plus \(Fmt.list(got))")\(sh.split > 1 ? " (the cash was split \(sh.split) ways)" : "").") }
        if let firm { write(groomed ? "\(old.first) got you ready for this. The staff at \(firm) already trust you." : "The staff at \(firm) are watching to see if you can fill \(old.first)'s shoes.") }
        return R("You are now \(n.first) \(n.last), generation \(gen).")
    }
}
