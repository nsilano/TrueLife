import Foundation

public struct LoanTerms { public var down: Int; public var loan: Int; public var pay: Int; public var need: Int; public var income: Int }

extension Game {
    func nearest(_ x: Double, _ n: Double) -> Int { jsRound(x / n) * Int(n) }
    func addrOf() -> String { "\(ri(10, 9899)) \(pickS(T("STREETS").strings)) \(pickS(T("ROADS").strings))" }

    public func storeJSON(_ id: String) -> JSON { T("STORES")[id] }
    public func storesIn(_ cat: String) -> [(id: String, X: JSON)] { T("STORES").pairs.filter { $0.1["cat"].string == cat }.map { ($0.0, $0.1) } }

    func makeStock(_ id: String) -> [Listing] {
        let X = T("STORES")[id], kind = X["kind"].string, tier = X["tier"].string
        let n = kind == "home" ? ri(8, 10) : kind == "car" ? ri(6, 9) : ri(5, 8)
        var out: [Listing] = []
        var seen = Set<String>()
        for i in 0..<n {
            let lid = "\(id)-\(i)"; var L: Listing; var tries = 0
            repeat {
            switch kind {
            case "car":
                let tbl = tier == "low" ? T("CAR_LOW") : tier == "high" ? T("CAR_HIGH") : T("CAR_SPORT")
                let t = pick(tbl.array)!
                let age = tier == "low" ? ri(2, 17) : ri(0, 4), cond = tier == "low" ? ri(30, 88) : ri(82, 100)
                let f = (1 - 0.07 * Double(age)) * (0.65 + Double(cond) / 200) * (0.92 + rnd() * 0.16)
                L = Listing(id: lid, name: t[0].string, price: max(1500, nearest(Double(t[1].int) * f, tier == "low" ? 50 : 500)), cond: cond, age: age,
                            miles: initialCarMiles(age, tier, t[2].int, t[3].string), mood: t[2].int, tier: tier, body: t[3].string)
            case "home":
                let t = pick((tier == "std" ? T("HOME_STD") : T("HOME_LUX")).array)!
                let key = t[1].string
                let cond = key == "fixer" ? ri(15, 45) : tier == "std" ? ri(35, 100) : ri(70, 100)
                let age = key == "fixer" ? ri(40, 110) : tier == "std" ? ri(0, 90) : ri(0, 200)
                let base = Double(t[2].int) + rnd() * Double(t[3].int - t[2].int)
                let price = nearest(base * (0.72 + Double(cond) / 360), tier == "std" ? 1000 : 5000)
                L = Listing(id: lid, name: t[0].string, price: price, cond: cond, age: age, mood: T("HMOOD")[key].int, type: key, addr: addrOf(), beds: ri(t[4][0].int, t[4][1].int), baths: ri(t[5][0].int, t[5][1].int))
            case "bike", "jewel", "fake", "instr":
                let tbl = kind == "bike" ? T("BIKES") : kind == "jewel" ? T("FINE") : kind == "fake" ? T("FAKE") : T("INSTR")
                let t = pick(tbl.array)!
                let span = Double(t[2].int - t[1].int) * (kind == "jewel" ? 0.4 : 1)
                let step: Double = kind == "bike" || kind == "instr" ? 10 : kind == "jewel" ? 50 : 5
                let cond = kind == "bike" ? ri(60, 100) : kind == "instr" ? ri(70, 100) : 100
                L = Listing(id: lid, name: t[0].string, price: nearest(Double(t[1].int) + rnd() * span, step), cond: cond)
            default:
                let tbl = kind == "plane" ? (tier == "lux" ? T("PLANES_LUX") : T("PLANES")) : kind == "heli" ? T("HELIS") : T("BOATS")
                let t = pick(tbl.array)!
                L = Listing(id: lid, name: t[0].string, price: nearest(Double(t[1].int) + rnd() * Double(t[2].int - t[1].int), 1000), cond: ri(60, 100), age: ri(0, 12), cls: t[3].string)
            }
            tries += 1
            } while seen.contains(L.name + (L.addr ?? "")) && tries < 25
            if !seen.insert(L.name + (L.addr ?? "")).inserted { continue }
            out.append(L)
        }
        return out.sorted { $0.price > $1.price }
    }

    /// Stock changes every year; the same shelf stays put within a year.
    public func stock(_ id: String) -> [Listing] {
        ensureCountry()
        if s.market == nil || s.market!.yr != c.age { s.market = Market(yr: c.age) }
        if s.market!.L[id] == nil { s.market!.L[id] = makeStock(id) }
        return s.market!.L[id]!
    }
    public func findL(_ sid: String, _ lid: String) -> Listing? { stock(sid).first { $0.id == lid } }

    public func storeStop(_ X: JSON) -> String? {
        if c.prison != nil { return "You can't shop from prison." }
        if c.age < X["min"].int {
            return X["kind"].string == "car" ? "You must be 16 to buy a car." : (c.age < 18 && X["min"].int >= 18) ? "You must be 18 to shop here." : "You're too young to shop here."
        }
        return nil
    }

    public func loanTerms(_ price: Int) -> LoanTerms {
        let down = jsRound(Double(price) * 0.2), loan = price - down, pay = jsRound(Double(loan) * 0.0726)
        let income = incomeNow + jsRound(Double(ppl("spouse").first?.income ?? 0) * 0.5)
        return LoanTerms(down: down, loan: loan, pay: pay, need: jsRound(Double(pay) * 2.5), income: income)
    }
    // Five years of new mortgage, upkeep and existing debt service after the down payment.
    func mortgageReserve(_ t: LoanTerms, _ L: Listing) -> Int {
        let homes = [c.home] + c.props
        let homeDebt = homes.reduce(0) { $0 + ($1.mortgage > 0 ? $1.pay : 0) }
        let carDebt = allCars.reduce(0) { $0 + (($1.loan ?? 0) > 0 ? ($1.pay ?? $1.loan ?? 0) : 0) }
        let bankDebt = loanList.reduce(0) { $0 + $1.pay }
        let studentDebt = c.loan > 0 ? min(c.loan, max(1500, jsRound(Double(c.loan) * 0.1))) : 0
        let upkeep = upkeepOf(Home(type: L.type ?? "condo", value: L.price, cond: L.cond))
        return 5 * (t.pay + upkeep + homeDebt + carDebt + bankDebt + studentDebt)
    }
    func soldOut(_ sid: String, _ lid: String) { s.market?.L[sid]?.removeAll { $0.id == lid } }

    func deal(_ title: String, _ body: String, tone: String = "yes") -> Result {
        R(body, modal: Modal(kicker: "Purchase", title: title, body: body, tone: tone, bars: [], money: 0, art: dealArt))
    }
    func denied(_ title: String, _ body: String) -> Result {
        R(body, modal: Modal(kicker: "Denied", title: title, body: body, tone: "no", bars: [], money: 0))
    }

    public func buyListing(_ sid: String, _ lid: String, mortgage: Bool, finance: Bool = false) -> Result {
        let X = T("STORES")[sid]; if X.isNull { return NO("Unknown store.") }
        guard let L = findL(sid, lid) else { return NO("That one just sold.") }
        if let stop = storeStop(X) { return NO(stop) }
        let kind = X["kind"].string
        if c.money < (mortgage || finance ? jsRound(Double(L.price) * 0.2) : L.price) {
            return NO(mortgage ? "You need \(Fmt.money(jsRound(Double(L.price) * 0.2))) for the down payment." : "You can't afford \(L.name) (\(Fmt.money(L.price))).")
        }
        return act(0) {
            let price = L.price
            dealArt = Art.listing(kind, L)
            if kind == "car" {
                let trade = 0
                var loan = 0, pay = 0
                if finance {
                    creditInquiry()
                    let t = loanTerms(price); loan = t.loan; pay = jsRound(Double(loan) * 0.24)
                    let need = jsRound(Double(pay) * 2.5)
                    if t.income < need {
                        return denied("Loan denied", pickS(["The finance manager slid your application back across the desk. They'd want \(Fmt.money(need)) a year in income for this one.", "Declined. The lender wants to see about \(Fmt.money(need)) a year in income before financing \(Fmt.money(loan))."]))
                    }
                }
                c.money -= (finance ? price - loan : price) - trade
                if let old = c.car { c.parked = (c.parked ?? []) + [old] }
                c.car = Car(id: "x", name: L.name, mood: L.mood ?? 0, value: price, cond: L.cond, tier: L.tier, bought: c.age, body: L.body, yrs0: L.age, loan: loan, pay: pay, miles: L.miles ?? initialCarMiles(L.age ?? 0, L.tier, L.mood ?? 0, L.body)); glow(4); soldOut(sid, lid)
                return deal("Nice ride!", "You bought a \(L.name) for \(Fmt.money(price))\(finance ? " with a car loan (\(Fmt.money(pay)) a year)" : "")\(trade > 0 ? " and traded in your old car for \(Fmt.money(trade))" : "").")
            }
            if kind == "home" {
                if mortgage { creditInquiry() }
                let t = loanTerms(price)
                let reserve = mortgageReserve(t, L)
                let backed = c.money - t.down >= reserve
                if mortgage && t.income < t.need && !backed {
                    return denied("Mortgage denied", "The bank needs \(Fmt.money(t.need)) in yearly income or \(Fmt.money(reserve)) in cash reserves after the down payment. You have \(Fmt.money(t.income)) in qualifying income and \(Fmt.money(max(0, c.money - t.down))) left after the down payment.")
                }
                let reserveNote = mortgage && t.income < t.need ? " Your cash reserves secured the mortgage." : ""
                c.money -= mortgage ? t.down : price
                var rec = Home(type: L.type ?? "condo", value: price, mortgage: mortgage ? t.loan : 0, pay: mortgage ? t.pay : 0, name: L.name, addr: L.addr, beds: L.beds, baths: L.baths, age: L.age, cond: L.cond, bought: c.age, rented: false)
                rec.paid = price
                soldOut(sid, lid); glow(6)
                if homeKind == "own" {
                    c.props.append(rec)
                    return deal("Property acquired!", "You bought \(Fmt.aOrAn(L.name)) \(L.name.lowercased()) at \(L.addr ?? "") as an investment. List it for rent from its property page to start earning about \(Fmt.money(marketRent(rec))) a month." + reserveNote)
                }
                c.home = rec
                return deal("Welcome home!", "You bought \(Fmt.aOrAn(L.name)) \(L.name.lowercased()) at \(L.addr ?? "") for \(Fmt.money(price))\(mortgage ? " with a mortgage" : " in cash"). You moved in right away." + reserveNote)
            }
            if (kind == "plane" || kind == "heli") && c.lic["pilot"] != true && employee("pilot") == nil {
                return denied("Grounded", "You need a pilot’s license or a hired private pilot.")
            }
            if kind == "boat" && c.lic["boat"] != true && employee("captain") == nil {
                return denied("Adrift", "You need a boating license or a hired boat captain.")
            }
            if kind == "plane" || kind == "heli" || kind == "boat" {
                c.money -= price
                c.garage.append(GarageItem(kind: kind, name: L.name, cls: L.cls, cost: price, value: price, cond: L.cond, bought: c.age, up: kind == "boat" ? 0.05 : 0.035, fix: kind == "boat" ? 900 : kind == "heli" ? 8000 : 6000, dep: kind == "boat" ? 0.06 : 0.04))
                glow(5); soldOut(sid, lid)
                let needsTraining = kind != "boat" && employee("pilot") != nil && !pilotCertified(L.name)
                return deal(kind == "boat" ? "Anchors aweigh!" : needsTraining ? "Aircraft acquired!" : "Cleared for takeoff!", "You bought a \(L.name) for \(Fmt.money(price))." + (needsTraining ? " Your pilot must be certified for this model before flying it." : ""))
            }
            if c.items.count >= 30 { return denied("Full house", "You've got too much stuff. Sell something first.") }
            c.money -= price
            var it = Item(id: kind, name: L.name, cost: price, bought: c.age)
            switch kind {
            case "jewel":
                it.hold = true; it.fine = true; c.items.append(it); add("mood", 4); c.fresh = min(10, c.fresh + 4); add("charm", price >= 20000 ? 2 : 1); soldOut(sid, lid)
                return deal("Something sparkly", "You bought a \(L.name.lowercased()) for \(Fmt.money(price)). It will hold its value.")
            case "fake":
                it.fake = true; c.items.append(it); add("mood", 2); c.fresh = min(10, c.fresh + 1); soldOut(sid, lid)
                return ch(0.1) ? deal("Busted", "You bought a \(L.name.lowercased()) for \(Fmt.money(price)). A friend squinted at it and said \"that's cute. Is it real?\" You said yes.", tone: "no")
                    : deal("Shiny", "You bought a \(L.name.lowercased()) for \(Fmt.money(price)). Nobody will know. It's worth almost nothing, but it looks great.")
            case "instr":
                it.instr = true; it.dep = 0.9; c.items.append(it); add("mood", 3); soldOut(sid, lid)
                return deal("Music to your ears", "You bought \(Fmt.aOrAn(L.name)) \(L.name.lowercased()) for \(Fmt.money(price)). Your music practice will go a lot better now.")
            case "bike":
                it.bike = true; it.dep = 0.8; c.items.append(it); add("fitness", 2); add("mood", 3); soldOut(sid, lid)
                return deal("Ready to ride", "You bought a \(L.name.lowercased()) for \(Fmt.money(price)).")
            default:
                return NO("Nothing happened.")
            }
        }
    }

    public func sellProp(_ i: Int) -> Result {
        guard i >= 0, i < c.props.count else { return NO("Pick a property.") }
        let p = c.props[i], eq = p.value - p.mortgage
        return act(0) { c.money += eq; c.props.remove(at: i); return R("You sold the \((p.name ?? "property").lowercased()) at \(p.addr ?? "") and walked away with \(Fmt.money(eq)).") }
    }
    /// `which`: -1 = your home, otherwise an index into your rental properties.
    public func renovate(_ which: Int) -> Result {
        let p: Home? = which < 0 ? c.home : (which < c.props.count ? c.props[which] : nil)
        guard let h = p, let cond = h.cond else { return NO("Nothing to renovate.") }
        if which < 0 && homeKind != "own" { return NO("You don't own this place.") }
        if cond >= 90 { return NO("It's in great shape already.") }
        let cost = jsRound(Double(h.value) * 0.045 * Double(100 - cond) / 50) + 500
        if c.money < cost { return NO("Renovations would cost \(Fmt.money(cost)).") }
        return act(0) {
            c.money -= cost
            let nc = min(100, cond + ri(35, 55)), nv = jsRound(Double(h.value) * 1.04)
            if which < 0 { c.home.cond = nc; c.home.value = nv } else { c.props[which].cond = nc; c.props[which].value = nv }
            glow(2); return R("You paid \(Fmt.money(cost)) to renovate. The place looks new again.")
        }
    }
    public func sellParked(_ i: Int) -> Result {
        guard var p = c.parked, i >= 0, i < p.count else { return NO("Pick a car.") }
        if p[i].isStolen { return sellStolen(i) }
        let k = p[i], v = k.value - (k.loan ?? 0)
        p.remove(at: i); c.parked = p; c.money += v
        return R("You sold your \(k.name.lowercased()) for \(Fmt.money(v)).")
    }
    public func useParked(_ i: Int) -> Result {
        guard var p = c.parked, i >= 0, i < p.count else { return NO("Pick a car.") }
        let k = p[i]
        if k.isStored { return NO("Recommission the car before making it your daily driver.") }
        return act(0) {
            if let old = c.car { p[i] = old } else { p.remove(at: i) }
            c.parked = p; c.car = k
            return R("Now driving your \(k.name.lowercased()).")
        }
    }
    public func sellGarage(_ i: Int) -> Result {
        guard i >= 0, i < c.garage.count else { return NO("Pick a vehicle.") }
        let g = c.garage[i]
        return act(0) { c.money += g.value; c.garage.remove(at: i); return R("You sold your \(g.name) for \(Fmt.money(g.value)).") }
    }
    public func useGarage(_ i: Int, withStaff: Bool = false) -> Result {
        guard i >= 0, i < c.garage.count else { return NO("Pick a vehicle.") }
        let g = c.garage[i], fuel = max(50, jsRound(Double(g.value) * 0.002))
        let role = staffRole(g), m = employee(role)
        guard c.prison == nil else { return NO("You can't take a vehicle out while incarcerated.") }
        if withStaff, role == "pilot", m != nil, !pilotCertified(g.name) { return NO("Your pilot needs certification for the " + g.name + ".") }
        guard withStaff ? m != nil : c.lic[role == "pilot" ? "pilot" : "boat"] == true else { return NO("You need the appropriate license or hired crew.") }
        let cost = fuel + (withStaff ? staffFee(role, g) : 0)
        if withStaff, let stop = staffTripStop(role,cost) { return NO(stop) }
        if c.money < cost { return NO("The outing would cost \(Fmt.money(cost)).") }
        if (g.used ?? 0) == c.age && c.age > 0 { return NO("You already took your \(g.name) out this year.") }
        return act(10) {
            c.garage[i].used = c.age
            c.money -= cost; if withStaff, var crew = m { crew.trips += 1; c.staff?[role] = crew }; add("mood", ri(5, 9)); calm(12); add("stress", -8); glow(2)
            if g.cond < 30 && ch(0.3) { add("mood", -4); return R("Your \(g.name) broke down halfway. You spent the day waiting for help.") }
            if withStaff, let crew = m { return R("\(crew.name) took you out in your \(g.name). You paid \(Fmt.money(cost)) in total: \(Fmt.money(cost - fuel)) for their service and \(Fmt.money(fuel)) for fuel.") }
            return R(pickS(g.kind == "boat" ? ["You spent the day on the water in your \(g.name).", "You cruised out at sunrise and watched the sea turn gold."] : ["You took your \(g.name) up for a spin and the world looked tiny.", "You flew somewhere just for lunch. Because you can."]))
        }
    }
}

// MARK: - Purchase prompt: everything you buy shows this popup first

/// One dropdown in a prompt: each option is a value and its name.
public struct FormPick: Equatable {
    public var label: String, values: [Int], names: [String], val: Int
    init(_ label: String, _ names: [String], values: [Int]? = nil, val: Int? = nil) { self.label = label; self.names = names; self.values = values ?? Array(names.indices); self.val = val ?? self.values.first ?? 0 }
}
public struct PurchaseInfo: Equatable {
    public var sid: String, lid: String, icon: String, title: String, cat: String, desc: String
    public var rows: [(String, String)] = []
    public var buttons: [(String, String)] = []   // (label, mode: cash | loan | mortgage)
    public var note = ""
    /// A caution that doesn't stop the purchase.
    public var warn = ""
    public var art: String? = nil
    public var meters: [(String, Int)] = []
    public var noClose = false
    // Person prompts (gift, give money, deal, doctor, movie)
    public var who: (String, String)? = nil
    public var pact: String? = nil
    public var pid = ""
    public var formLabel = ""
    public var options: [String] = []
    /// Starting choice, and an optional second dropdown (business production plan).
    public var pickVal = 0, pick2Val = 0
    public var formLabel2 = ""
    public var options2: [String] = []
    public var rangeMin = 0, rangeMax = 0, rangeVal = 0
    /// A slider that counts things instead of money: what each one costs. `rangeLines` are the lines under it for a number: name, value, and whether it is bad news.
    public var rangeEach: Int? = nil
    /// The same for shares and coins, whose price can have cents.
    public var rangePrice: Double? = nil
    /// Drawn picture, price chart and newspaper headlines (investments).
    public var pic: RowPic? = nil, chart: InvAsset? = nil, paper: [String] = [], paperName = ""
    public var rangeLines: ((Int) -> [(String, String, Bool)])? = nil
    /// The number is an amount of money even though it has lines under it, and it moves in these steps.
    public var rangeMoney = false, rangeStep = 1
    /// The largest number that can be typed in, when it is more than the slider's end shows.
    public var rangeCap: Int? = nil
    /// Big ranges use the gentle curve.
    public var rangeCurved: Bool { rangeEach != nil || rangePrice != nil ? rangeMax > 150 : rangeMax > rangeMin * 50 }
    /// Sliders that share one pot of money: (name, starting percent). `formLabel` names what is left over.
    public var split: [(String, Int)] = []
    public var splitTotal = 0
    /// A small note beside each slider's name. With notes, each slider also shows how that part will rate.
    public var splitNotes: [String] = []
    /// Any number of dropdowns, answered in order.
    public var forms: [FormPick] = []
    public var docs: [(String, Int)] = []
    public var movie = ""
    /// Non-nil for property prompts: confirming runs `propAct(mode)` instead of buying a listing.
    public var act: String? = nil
    /// Extra values a prompt carries to its confirm step (social media: platform, brand, pay).
    public var ctx: [String: String] = [:]
    /// Display-only dismissal policy: underlying action modes are unchanged.
    public func isDismissal(_ button: (String, String)) -> Bool {
        button.1 == "cancel" || button.1.hasPrefix("cancel|") || ["back","cancel","never mind"].contains(button.0.lowercased())
    }
    public var displayButtons: [(String, String)] {
        let label = buttons.contains(where: { !isDismissal($0) }) ? "Never mind" : "Back"
        var seen = false
        return buttons.compactMap { b in
            guard isDismissal(b) else { return b }
            guard !seen else { return nil }
            seen = true
            return (["got it","ok"].contains(b.0.lowercased()) ? b.0 : label, b.1)
        }
    }
    public var allowsAutomaticDismissal: Bool { !noClose && !buttons.contains(where: { isDismissal($0) }) }
    public static func == (a: PurchaseInfo, b: PurchaseInfo) -> Bool { a.sid == b.sid && a.lid == b.lid && a.title == b.title }
}

extension Game {
    static let carColors = ["White", "Black", "Silver", "Gray", "Red", "Blue", "Green", "Yellow", "Orange", "Burgundy"]
    public func condWord(_ v: Int) -> String { v >= 85 ? "Excellent" : v >= 65 ? "Good" : v >= 45 ? "Fair" : v >= 25 ? "Poor" : "Wrecked" }
    func racingClass(_ m: Int) -> String { m <= 1 ? "D" : m <= 4 ? "C" : m == 5 ? "B" : m == 6 ? "A" : "S" }

    public func purchaseInfo(_ sid: String, _ lid: String) -> PurchaseInfo? {
        let X = T("STORES")[sid]
        guard !X.isNull, let L = findL(sid, lid) else { return nil }
        let kind = X["kind"].string
        var o = PurchaseInfo(sid: sid, lid: lid, icon: X["icon"].string, title: L.name, cat: "Item", desc: "")
        o.art = Art.listing(kind, L)
        o.rows = [("Price", Fmt.money(L.price))]; o.buttons = [("Buy it", "cash")]; o.note = storeStop(X) ?? ""; o.warn = X["kind"].string == "car" && !c.license ? "Careful: you don't have a driver's license. If you get pulled over, you could be arrested." : ""
        switch kind {
        case "car":
            let age = L.age ?? 0, used = age > 0
            o.cat = "Car"; o.desc = "Buy this \(used ? "\(age)-year old" : "brand new") \(L.name) today!"
            let sum = lid.unicodeScalars.reduce(0) { $0 + Int($1.value) }
            o.rows += [("Status", used ? "Used" : "New"), ("Color", Game.carColors[sum % Game.carColors.count]), ("Type", L.body ?? "Car"), ("Racing Class", racingClass(L.mood ?? 0))]
            if used { o.rows.append(("Mileage", "\((L.miles ?? 0).formatted()) mi")) }
            o.rows += [("Condition", condWord(L.cond)), ("Yearly Expense", Fmt.money(jsRound(Double(L.price) * 0.08) + 1200))]
            o.buttons = [("Apply for a car loan", "loan"), ("Buy it with cash", "cash")]
        case "home":
            let t = loanTerms(L.price), probe = Home(type: L.type ?? "", value: L.price, cond: L.cond)
            o.cat = "Property"; o.desc = "This \(L.name.lowercased()) at \(L.addr ?? "") could be yours."
            o.rows += [("Address", L.addr ?? ""), ("Size", "\(L.beds ?? 0) bed / \(L.baths ?? 0) bath"), ("Age", "\(L.age ?? 0) years"), ("Condition", condWord(L.cond)),
                       ("Yearly Upkeep", Fmt.money(upkeepOf(probe))), ("Yearly Mortgage", Fmt.money(t.pay)), ("Down Payment", Fmt.money(t.down))]
            if homeKind == "own" { o.rows.append(("Rents for", Fmt.money(marketRent(probe)) + "/mo")) }
            o.buttons = [("Apply for a mortgage", "mortgage"), ("Buy it with cash", "cash")]
        case "plane", "heli", "boat":
            o.cat = kind == "boat" ? "Boat" : "Aircraft"; o.desc = "Take this \(L.name) home today!"
            let up = jsRound(Double(L.price) * (kind == "boat" ? 0.05 : 0.035) + (kind == "boat" ? 900 : kind == "heli" ? 8000 : 6000))
            o.rows += [("Type", L.cls ?? ""), ("Age", "\(L.age ?? 0) years"), ("Condition", condWord(L.cond)), ("Yearly Expense", Fmt.money(up))]
            o.rows.append(("Requires", kind == "boat" ? "Boating license or captain" : "Pilot’s license or model-certified crew"))
            if kind != "boat" { o.rows.append(("Annual crew cost", Fmt.money(Pr.px(pilotProfile(L.name).salary)) + "/yr")) }
            o.buttons = [("Buy it with cash", "cash")]
        default:
            o.cat = kind == "jewel" || kind == "fake" ? "Jewelry" : kind == "instr" ? "Instrument" : kind == "bike" ? "Bicycle" : "Item"
            o.desc = "Add this \(L.name.lowercased()) to your collection."
            if kind == "jewel" { o.rows.append(("Holds its value", "Yes")) }
            if kind == "fake" { o.rows.append(("Resale value", "Next to nothing")) }
            o.rows.append(("Condition", condWord(L.cond)))
        }
        return o
    }
}
