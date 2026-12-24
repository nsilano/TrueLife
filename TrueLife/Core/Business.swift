import Foundation

// Business career: start or buy a company and run it as CEO. Mirrors the business section of web/src/work.js.

public struct BizSupplier: Codable, Equatable { public var name: String, q: Int, cost: Double }
public struct BizProduct: Codable, Equatable, Identifiable {
    public var id: String, name: String, type: String, price: Double, sup: BizSupplier
    public var units = 0, sales = 0
    public var rating: Int? = nil
    public var short: Bool? = nil, left: Int? = nil
}
public struct BizWorker: Codable, Equatable, Identifiable { public var id: String, name: String, role: String, morale: Int, skill: Int; public var kin: String? = nil }
public struct BizReport: Codable, Equatable { public var age: Int, rev: Int, cogs: Int, payroll: Int, rent: Int, salary: Int, tax: Int, net: Int }
public struct BizHolder: Codable, Equatable { public var name: String, pct: Double }
public struct BizPublic: Codable, Equatable {
    public var shares: Double, price: Double, change: Int, conf: Int, payout: Int, hist: [Double], year: Int
    public var guide: Int? = nil
    public var target = 0
}
public struct Business: Codable, Equatable {
    // Ownership and growth (nil on companies saved before these existed).
    public var loan: Int? = nil, brand: Int? = nil
    public var own: Double? = nil
    public var holders: [BizHolder]? = nil
    public var pub: BizPublic? = nil
    public var ind: String, name: String, locs: Int, capital: Int, invest: Int
    public var salary = 0, perf = 40, comp = 2, years = 0, net = 0, rev = 0
    public var track: Int? = nil
    // Price level last used, who runs it while you're away, last "married to the business" age, bank warning given.
    public var pxr: Int? = nil
    // Country whose prices the company runs on, debt when the bank last gave you a year, own cash still in the company.
    public var at: String? = nil
    public var owed: Int? = nil, paidIn: Int? = nil
    public var care: String? = nil
    public var careFit: Int? = nil, wed: Int? = nil
    public var warned: Bool? = nil
    // Hired CEO: somebody else owns it and the board can fire you. seen: when each prompt last came up. fudge/heat: faked profit and audit risk.
    public var hired: Bool? = nil, board: Int? = nil
    public var seen: [String: Int]? = nil
    public var fudge: Int? = nil, heat: Int? = nil
    public var reports: [BizReport] = []
    public var stake: Double { own ?? 100 }
    public var staff: [BizWorker] = []
    public var products: [BizProduct] = []
}
public struct BizListing: Codable, Equatable, Identifiable { public var id: Int, ind: String, name: String, locs: Int, net: Int, rev: Int, price: Int, capital: Int, sold: Bool }
public struct BizMarket: Codable, Equatable { public var age: Int, who: String, d: [String: Int], c: [String: Int], sale: [BizListing]; public var mood: Int? = nil; public var n: [String: Int]? = nil; public var at: String? = nil }

public struct BizIndustry: Identifiable {
    public let id: String, name: String, icon: String, cost: Int, place: String, roles: [String], types: [String]
}

extension Game {
    public static let bizIndustries: [BizIndustry] = [
        .init(id:"foodtruck",name:"Food Truck",icon:"car",cost:90000,place:"truck",roles:["Cook", "Cashier", "Driver"],types:["Tacos", "Burgers", "Loaded Fries"]),
        .init(id:"gift",name:"Gift Shop",icon:"gift",cost:150000,place:"shop",roles:["Clerk", "Wrapper", "Buyer"],types:["Candles", "Keepsakes", "Greeting Cards"]),
        .init(id:"health",name:"Health Food Store",icon:"leaf",cost:320000,place:"store",roles:["Stocker", "Cashier", "Nutrition Guide"],types:["Smoothies", "Granola", "Vitamins"]),
        .init(id:"cannabis",name:"Cannabis Dispensary",icon:"leaf",cost:450000,place:"dispensary",roles:["Budtender", "Grower", "Trimmer"],types:["Gummies", "Brownies", "Pre-rolls"]),
        .init(id:"brewery",name:"Brewery",icon:"cup",cost:600000,place:"brewery",roles:["Brewer", "Bartender", "Bottler"],types:["Lager", "Pale Ale", "Cider"]),
        .init(id:"coffee",name:"Coffee House",icon:"cup",cost:380000,place:"cafe",roles:["Barista", "Baker", "Cashier"],types:["Espresso", "Cold Brew", "Pastries"]),
        .init(id:"lingerie",name:"Lingerie Boutique",icon:"bag",cost:420000,place:"boutique",roles:["Stylist", "Cashier", "Tailor"],types:["Robes", "Sleepwear", "Intimates Set"]),
        .init(id:"novelty",name:"Novelty Shop",icon:"party",cost:250000,place:"shop",roles:["Clerk", "Demonstrator", "Buyer"],types:["Prank Kit", "Party Hats", "Magic Set"]),
        .init(id:"pets",name:"Pet Supply",icon:"paw",cost:700000,place:"store",roles:["Groomer", "Clerk", "Stocker"],types:["Kibble", "Chew Toys", "Pet Beds"]),
        .init(id:"sports",name:"Sporting Goods",icon:"run",cost:850000,place:"store",roles:["Fitter", "Clerk", "Buyer"],types:["Rackets", "Running Shoes", "Yoga Mats"]),
        .init(id:"music",name:"Music Store",icon:"music",cost:950000,place:"store",roles:["Luthier", "Clerk", "Teacher"],types:["Guitars", "Keyboards", "Drum Kits"]),
        .init(id:"jewelry",name:"Jeweler",icon:"ring",cost:1600000,place:"showroom",roles:["Goldsmith", "Sales Associate", "Appraiser"],types:["Rings", "Watches", "Necklaces"]),
        .init(id:"kitchen",name:"Kitchenware",icon:"wrench",cost:2200000,place:"warehouse",roles:["Designer", "Packer", "Sales Rep"],types:["Skillets", "Blenders", "Knife Sets"]),
        .init(id:"toys",name:"Toy Maker",icon:"gift",cost:520000,place:"workshop",roles:["Toymaker", "Painter", "Packer"],types:["Wooden Trains", "Plush Animals", "Puzzles"]),
        .init(id:"romance",name:"Romance Shop",icon:"heart",cost:560000,place:"shop",roles:["Clerk", "Stylist", "Buyer"],types:["Massage Oils", "Couples Games", "Silk Blindfolds"]),
        .init(id:"beauty",name:"Beauty Supply",icon:"spark",cost:780000,place:"store",roles:["Colorist", "Clerk", "Stocker"],types:["Shampoo", "Lipstick", "Face Cream"]),
        .init(id:"clothing",name:"Clothing Outlet",icon:"bag",cost:1100000,place:"outlet",roles:["Cashier", "Tailor", "Stocker"],types:["Jeans", "Hoodies", "Winter Coats"]),
        .init(id:"furniture",name:"Furniture Store",icon:"home",cost:1900000,place:"showroom",roles:["Carpenter", "Mover", "Salesperson"],types:["Sofas", "Dining Tables", "Bookshelves"]),
        .init(id:"distillery",name:"Distillery",icon:"cup",cost:2800000,place:"distillery",roles:["Distiller", "Cooper", "Bottler"],types:["Whiskey", "Gin", "Spiced Rum"]),
        .init(id:"winery",name:"Winery",icon:"leaf",cost:6000000,place:"vineyard",roles:["Winemaker", "Picker", "Taster"],types:["Red Wine", "White Wine", "Sparkling Wine"]),
        .init(id:"electronics",name:"Consumer Electronics",icon:"bolt",cost:14000000,place:"factory",roles:["Engineer", "Assembler", "Tester"],types:["Headphones", "Tablets", "Smart Speakers"]),
        .init(id:"pharma",name:"Pharmaceuticals",icon:"heart",cost:32000000,place:"plant",roles:["Chemist", "Lab Tech", "Sales Rep"],types:["Allergy Pills", "Pain Relief", "Sleep Aid"]),
        .init(id:"chips",name:"Semiconductors",icon:"bolt",cost:70000000,place:"plant",roles:["Chip Designer", "Technician", "Tester"],types:["Phone Chips", "Memory Chips", "Car Chips"]),
        .init(id:"cars",name:"Car Manufacturer",icon:"car",cost:80000000,place:"factory",roles:["Engineer", "Welder", "Designer"],types:["Compact Cars", "Pickup Trucks", "Electric Cars"]),
        .init(id:"robotics",name:"Robotics",icon:"bolt",cost:9000000,place:"lab",roles:["Engineer", "Assembler", "Programmer"],types:["Home Helper", "Delivery Bot", "Robot Arm"])
    ]
    static let bizPrices: [String: Int] = ["Wooden Trains":28,"Plush Animals":20,"Puzzles":16,"Massage Oils":18,"Couples Games":24,"Silk Blindfolds":15,"Shampoo":12,"Lipstick":16,"Face Cream":30,"Jeans":50,"Hoodies":42,"Winter Coats":120,"Sofas":900,"Dining Tables":650,"Bookshelves":180,"Whiskey":45,"Gin":32,"Spiced Rum":28,"Red Wine":24,"White Wine":20,"Sparkling Wine":35,"Headphones":130,"Tablets":380,"Smart Speakers":90,"Allergy Pills":18,"Pain Relief":14,"Sleep Aid":16,"Phone Chips":60,"Memory Chips":40,"Car Chips":85,"Compact Cars":24000,"Pickup Trucks":42000,"Electric Cars":48000,"Tacos":12,"Burgers":11,"Loaded Fries":8,"Candles":18,"Keepsakes":25,"Greeting Cards":6,"Smoothies":9,"Granola":8,"Vitamins":22,"Gummies":28,"Brownies":12,"Pre-rolls":15,"Lager":8,"Pale Ale":9,"Cider":8,"Espresso":5,"Cold Brew":6,"Pastries":5,"Robes":60,"Sleepwear":45,"Intimates Set":70,"Prank Kit":14,"Party Hats":7,"Magic Set":30,"Kibble":35,"Chew Toys":12,"Pet Beds":55,"Rackets":90,"Running Shoes":110,"Yoga Mats":30,"Guitars":450,"Keyboards":380,"Drum Kits":700,"Rings":900,"Watches":600,"Necklaces":700,"Skillets":60,"Blenders":90,"Knife Sets":130,"Home Helper":4000,"Delivery Bot":6500,"Robot Arm":9000]
    static let bizComp: [(String, Double)] = [("Very low",0.7),("Low",0.85),("Average",1),("Good",1.2),("Excellent",1.45)]
    static let bizTeam: [(String, Int)] = [("Pizza night",60),("Bowling",90),("Comedy club",130),("Baseball game",180),("Escape room",220),("Go-karts",300),("Skydiving",650),("Weekend retreat",1400)]
    static let bizBrands = "Original Classic Daydream Midnight Sunrise Deluxe Homestyle Signature Big-Time Little".components(separatedBy: " ")

    public func bizInd(_ id: String) -> BizIndustry { Game.bizIndustries.first { $0.id == id } ?? Game.bizIndustries[0] }
    func bizName() -> String { pickS("Copper Bluebird Harbor Lucky Maple Sunny North Velvet Iron Wild Golden Juniper".components(separatedBy: " ")) + " " + pickS("Lane Yard Collective Works Supply Corner Brothers House Depot Company".components(separatedBy: " ")) }
    /// "a Brewery", but "a Pharmaceuticals company"; "factories", not "factorys".
    public func bizKind(_ i: BizIndustry) -> String { "a " + i.name + (["pets","sports","kitchen","beauty","electronics","pharma","chips","robotics"].contains(i.id) ? " company" : "") }
    public func bizPlaces(_ i: BizIndustry) -> String { i.place.hasSuffix("y") ? String(i.place.dropLast()) + "ies" : i.place + "s" }
    /// A company keeps the prices of the country it was started in, wherever its owner lives now.
    public func bizPx(_ v: Int) -> Int { guard let at = c.biz?.at, at != c.country else { return Pr.px(v) }; return jsRound(Double(v) * T("COUNTRY_INFO")[at]["col"].double) }
    private func bizCost(_ ind: String) -> Int { bizPx(bizInd(ind).cost) }
    private func bizBasePrice(_ type: String) -> Double { Double(bizPx(Game.bizPrices[type] ?? 20)) }

    /// Demand and competition move each year and are shared by the industry list, listings and your company.
    @discardableResult public func bizMarket() -> BizMarket {
        let who = c.first + c.last
        if let m = s.bizM, m.age == c.age, m.who == who { return m }
        let old = s.bizM?.who == who ? s.bizM : nil
        var m = BizMarket(age: c.age, who: who, d: [:], c: [:], sale: [])
        func edge(_ v: Double) -> Int { max(5, min(98, jsRound(v))) }
        func next(_ v: Int) -> Double { Double(edge(Double(v) + Double(50 - v) * 0.12)) }
        if let o = old { let w = o.mood ?? 50; m.mood = edge(Double(w) + Double(50 - w) * 0.2 + Double(ri(-25,25))) } else { m.mood = ri(10,90) }
        // Demand drifts from last year's level instead of jumping. n holds next year's push, which a consultant can read.
        var push: [String: Int] = [:]
        for i in Game.bizIndustries {
            if let o = old { m.d[i.id] = edge(next(o.d[i.id] ?? 50) + Double(o.n?[i.id] ?? ri(-20,20))); m.c[i.id] = edge(next(o.c[i.id] ?? 50) + Double(ri(-14,14))) }
            else { m.d[i.id] = ri(8,98); m.c[i.id] = ri(10,92) }
            push[i.id] = ri(-20,20)
        }
        m.n = push; m.at = c.biz?.at ?? c.country
        var pool = Game.bizIndustries
        for n in 0..<8 {
            let i = pool.remove(at: ri(0, pool.count - 1))
            let locs = pick([1,1,1,2,2,3,5]) ?? 1
            let base = Double(bizPx(i.cost))
            let net = jsRound(base * (0.08 + Double(m.d[i.id] ?? 50) / 100 * 0.18) * Double(locs) * (Double(ri(75,125)) / 100))
            let rev = jsRound(Double(net) * (Double(ri(24,34)) / 10))
            let price = jsRound((Double(net) * 5 + base * Double(locs) * 0.55) * Double(ri(100,118)) / 100_000) * 1000
            m.sale.append(.init(id: n, ind: i.id, name: bizName(), locs: locs, net: net, rev: rev, price: price, capital: jsRound(base * 0.25 * Double(locs)), sold: false))
        }
        s.bizM = m
        return m
    }
    func bizStop() -> String? {
        if c.age < 18 { return "You must be 18 to run a company." }
        if c.prison != nil { return "You can't run a new company from prison." }
        if c.fugitive { return "Nobody will do business with a fugitive." }
        if c.retired { return "You're retired." }
        if c.biz != nil { return c.biz?.hired == true ? "You already run a company. Step down first." : "You already run a company. Sell it first." }
        return nil
    }
    func bizSupplier(_ type: String) -> BizSupplier {
        let q = ri(25,98), base = bizBasePrice(type)
        let cost = Double(jsRound(base * (0.27 + Double(q) / 100 * 0.2 + Double(ri(-4,4)) / 100) * 100)) / 100
        return .init(name: pickS("Northfield Kettleman Orchard Bright&Co Palmetto Ridgeway Halvorsen Quince".components(separatedBy: " ")) + " " + pickS(["Wholesale","Supply","Makers","Trading"]), q: q, cost: cost)
    }
    func bizProduct(_ type: String, _ used: inout Set<String>) -> BizProduct {
        var brand = ""
        var tries = 0
        repeat { brand = pickS(Game.bizBrands) + " " + type; tries += 1; if tries > 30 { brand += " \(tries - 29)" } } while used.contains(brand)
        used.insert(brand)
        return .init(id: uid6(), name: brand, type: type, price: bizBasePrice(type), sup: bizSupplier(type))
    }
    func bizStaff(_ ind: String, _ n: Int) -> [BizWorker] {
        (0..<n).map { k in .init(id: uid6(), name: pickS(Game.actorFirst) + " " + pickS(Game.actorLast), role: bizInd(ind).roles[k % 3], morale: ri(35,75), skill: ri(30,90)) }
    }
    public func bizWage(_ b: Business) -> Int { jsRound(Double(bizCost(b.ind)) * 0.03 * Game.bizComp[b.comp].1) }
    // Past six locations each new one brings its own crew of four; you only manage the named core team.
    public static let bizMaxLocations = 1_000_000
    func bizCore(_ b: Business) -> Int { min(b.locs, 6) }
    public func bizHeads(_ b: Business) -> Int { b.staff.count + 4 * max(0, b.locs - 6) }
    public func bizPayroll(_ b: Business) -> Int { bizWage(b) * bizHeads(b) }
    public func bizRent(_ b: Business) -> Int { jsRound(Double(bizCost(b.ind)) * 0.06) * b.locs }
    public func bizMorale(_ b: Business) -> Int { b.staff.isEmpty ? 0 : jsRound(Double(b.staff.reduce(0) { $0 + $1.morale }) / Double(b.staff.count)) }
    func bizRoles(_ b: Business) -> Int { Set(b.staff.map { $0.role }).count }
    func bizBrand(_ b: inout Business, _ d: Double) { b.brand = max(-50, min(100, jsRound(Double(b.brand ?? 0) + d))) }
    /// What you really take home each year, for banks and the money screen.
    /// No salary while you're in prison or on the run. Dividends still reach you as an owner.
    public func bizTake(_ b: Business) -> Int { c.prison != nil || c.fugitive ? 0 : min(b.salary, bizPayMax(b)) }
    public func bizUnit(_ n: Double) -> String {
        let cents = jsRound(n * 100)
        return cents % 100 == 0 ? Fmt.money(cents / 100) : Fmt.money(cents / 100) + "." + (cents % 100 < 10 ? "0" : "") + String(cents % 100)
    }
    /// Every company you have run is remembered on your gravestone.
    func bizGone(_ how: String) {
        guard let b = c.biz else { return }
        c.bizPast = (c.bizPast ?? []) + [BizPast(name: b.name, ind: b.ind, years: b.years, how: how, age: c.age, hired: b.hired)]
        if (b.heat ?? 0) > 0 && how != "went under" { c.bizHeat = BizHeat(name: b.name, age: c.age, hired: b.hired) }
        c.biz = nil
    }
    func bizFallout(_ d: Int, _ conf: Int, _ line: String) {
        guard var b = c.biz else { return }
        bizBrand(&b, Double(d)); bizConf(&b, conf)
        c.biz = b
        write(line + b.name + ". Brand \(d > 0 ? "+" : "−")\(abs(d))" + (b.pub != nil ? ", confidence −\(abs(conf))" : "") + ".")
    }
    /// Keep production at the same share of demand when something else changes.
    func bizReplan(_ b: inout Business, _ change: (inout Business) -> Void) {
        let was = b.products.map { bizDemandUnits(b, $0) }
        change(&b)
        for k in b.products.indices where was.indices.contains(k) && was[k] > 0 { b.products[k].units = jsRound(Double(b.products[k].units) * Double(bizDemandUnits(b, b.products[k])) / Double(was[k])) }
    }
    /// How many units a year the market will take of one product at its current price.
    public func bizDemandUnits(_ b: Business, _ p: BizProduct, _ given: BizMarket? = nil) -> Int {
        let m = given ?? bizMarket(), d = Double(m.d[b.ind] ?? 50), comp = Double(m.c[b.ind] ?? 50), n = Double(max(1, b.products.count))
        let market: Double = Double(bizCost(b.ind)) * 0.7 * (0.3 + d / 100 * 1.4) * (1.3 - comp / 100 * 0.6) * Double(b.locs)
        let crew: Double = b.staff.isEmpty ? 0 : b.staff.reduce(0.0) { $0 + Double($1.skill) * 0.5 + Double($1.morale) * 0.5 } / Double(b.staff.count) / 100
        let staffed = min(1.0, Double(b.staff.count) / Double(bizCore(b) * 4))
        let known: Double = (1 + Double(b.brand ?? 0) / 100 * 0.3) * (b.staff.isEmpty ? 1 : 0.94 + 0.03 * Double(min(3, bizRoles(b))))
        let run: Double = known * (0.7 + crew * 0.6) * (0.35 + staffed * 0.65) * (0.85 + Double(b.perf) / 100 * 0.3) * (0.6 + Double(p.sup.q) / 100 * 0.8)
        let price = min(1.8, pow(bizBasePrice(p.type) / p.price, 2))
        return max(0, jsRound(market * pow(2, 0.25) * (n / 2).squareRoot() / n * run * price / bizBasePrice(p.type)))
    }
    /// Buyers pay more for a longer track record, so flipping a new company doesn't pay.
    public func bizValue(_ b: Business?) -> Int {
        guard let b = b else { return 0 }
        let history = min(5.0, Double(b.years + (b.track ?? 0)) * 1.5)
        return max(0, jsRound(Double(b.capital - (b.loan ?? 0)) + Double(max(0, b.net) + (b.fudge ?? 0)) * history + Double(bizCost(b.ind)) * Double(b.locs) * 0.3))
    }
    // MARK: Ownership: outside investors, the stock market and your stake
    public static let bizAds: [(String, Double, Int)] = [("Flyers and posters",0.01,6),("Local ads",0.03,14),("Creator partnership",0.05,20),("TV spot",0.12,35)]
    static let bizGuides: [(String, Double, Double, Int, Int)] = [("Cautious",0.9,0.06,8,10),("Steady",1.1,0.1,12,12),("Bold",1.35,0.18,16,22)]
    static let bizFunds = ["Quillon Capital","Brightwater Partners","Ashgrove Ventures","Tallow Street Fund","Mrs. Oyelaran","The Pemberton Trust","Sandpiper Angels","Kestrel Holdings"]
    public func bizCapValue(_ b: Business) -> Int { if let p = b.pub { return jsRound(p.price * p.shares) }; return bizValue(b) }
    public func bizStake(_ b: Business?) -> Int { guard let b = b else { return 0 }; return jsRound(Double(bizCapValue(b)) * b.stake / 100) }
    func bizOutside(_ b: Business) -> Bool { b.stake < 99.5 }
    func bizSharePrice(_ p: Double) -> String { Fmt.money(jsRound(p)) }
    private func bizMood() -> Int { bizMarket().mood ?? 50 }
    /// New shares dilute everyone who already owns a piece; the newcomer gets pct of the company.
    func bizDilute(_ b: inout Business, _ pct: Double, _ name: String) {
        let k = 1 - pct / 100
        b.own = b.stake * k
        var list = (b.holders ?? []).map { BizHolder(name: $0.name, pct: $0.pct * k) }
        if let j = list.firstIndex(where: { $0.name == name }) { list[j].pct += pct } else { list.append(.init(name: name, pct: pct)) }
        b.holders = list
    }
    /// With shareholders in the room, the board limits what you can take out.
    func bizPayCap(_ b: Business) -> Int { max(bizPx(20000), jsRound(Double(max(0, b.net)) * 0.15)) }
    /// You can't pay yourself out of money the company borrowed. A profitable company with no debt has no limit.
    func bizPayMax(_ b: Business) -> Int {
        if b.hired == true { return b.salary }
        if bizOutside(b) { return bizPayCap(b) }
        let owed = b.loan ?? 0
        return owed > 0 ? max(bizPx(20000), min(max(0, b.capital - owed), jsRound(Double(max(0, b.net)) * 0.5))) : max(bizPx(20000), b.capital)
    }
    func bizBonusCap(_ b: Business) -> Int {
        let spare = max(0, b.capital - (b.loan ?? 0))
        return bizOutside(b) ? min(spare / 2, Int(floor(Double(max(0, b.net)) * (b.hired == true ? 0.1 : 0.25)))) : spare
    }
    func bizIpoStop(_ b: Business) -> String? {
        if b.pub != nil { return "You're already public." }
        if b.years < 3 { return "Banks want three years of results under you." }
        if b.net <= 0 { return "You need a profitable year first." }
        if bizValue(b) < bizPx(1000000) { return "The company needs to be worth at least \(Fmt.money(bizPx(1000000)))." }
        return nil
    }
    /// Cash out of the whole company at a given total price: you get your share.
    @discardableResult func bizExit(_ total: Int, _ line: String) -> Int {
        guard let b = c.biz else { return 0 }
        let n = jsRound(Double(total) * b.stake / 100)
        c.money += n; bizGone("sold"); write(line + " Your share was \(Fmt.money(n)).")
        return n
    }

    // MARK: Yearly dilemmas
    static let bizEvents: [String: (String, String, [String])] = [
        "inspect": ("Inspector at the door","A safety inspector found problems at your company.",["Fix everything properly","Offer a quiet \"fee\"","Ignore the report"]),
        "review": ("A bad review goes viral","Thousands of people are reading about a terrible visit.",["Apologize publicly","Clap back","Say nothing"]),
        "shortage": ("Supply shortage","Your main material is suddenly hard to get.",["Pay the premium","Sell what you have","Use a cheaper source"]),
        "pricewar": ("A rival slashes prices","A competitor opened nearby and is undercutting you.",["Cut your prices","Out-advertise them","Hold firm"]),
        "raise": ("The staff want more","Your team has asked for better pay.",["Give raises","One-time bonus","Say no"]),
        "lawsuit": ("You're being sued","A customer says your product hurt them.",["Settle","Fight it in court"]),
        "breakin": ("Customer data leaked","Someone got into your payment system.",["Come clean and upgrade","Hush it up"]),
        "abroad": ("An overseas offer","A partner wants to open your business abroad with you.",["Fund the expansion","Pass"]),
        "poach": ("A rival wants your best worker","Your strongest employee has another offer.",["Make a counter-offer","Wish them well"]),
        "takeover": ("A takeover offer","A larger company wants to buy yours.",["Accept the offer","Turn it down"]),
        "vote": ("The board calls a vote","Shareholders have lost confidence and want a new CEO.",["Make your case","Step down"]),
        "bank": ("The bank wants a meeting","The company account is empty and the bank is worried. If the debt hasn't shrunk in a year, it closes for good.",["Put in your own cash","Close a third of locations","Give the bank 30%","Take your chances"])
    ]
    /// One-off costs grow with the company, but slower than it does.
    func bizK(_ b: Business) -> Double { Double(bizCost(b.ind)) * Double(b.locs).squareRoot() }
    /// The known costs and odds behind each choice, shown before you pick.
    func bizOdds(_ id: String, _ b: Business) -> [[String]]? {
        let K = bizK(b)
        func m(_ f: Double) -> String { Fmt.money(jsRound(K * f)) }
        switch id {
        case "inspect": return [["Fix everything", m(0.03)], ["Offer a fee", m(0.01) + " · 25% caught"], ["Ignore it", "40% fined " + m(0.06)]]
        case "review": return [["Apologize", m(0.01) + " · brand up a little"], ["Clap back", "50/50 · brand ±20"], ["Say nothing", "Brand −6"]]
        case "shortage": return [["Pay the premium", m(0.03)], ["Sell what you have", "Brand −10"], ["Cheaper source", "Quality −20, cost −15%"]]
        case "pricewar": return [["Cut prices", "Down 15%"], ["Advertise", m(0.04)], ["Hold firm", (bizMarket().c[b.ind] ?? 50) > 50 ? "Risky, the field is crowded" : "Few rivals to lose them to"]]
        case "raise":
            let up = b.comp >= 4 ? "Already top pay, so an 8% bonus" : Fmt.money(jsRound(Double(bizPayroll(b)) * (Game.bizComp[b.comp + 1].1 / Game.bizComp[b.comp].1 - 1))) + " a year"
            return [["Give raises", up], ["One-time bonus", Fmt.money(jsRound(Double(bizPayroll(b)) * 0.08))], ["Say no", "Morale −12, 30% someone quits"]]
        case "lawsuit": return [["Settle", m(0.05)], ["Fight it", "60% win · " + m(0.12) + " if you lose"]]
        case "breakin": return [["Come clean", m(0.03)], ["Hush it up", "45% it leaks · " + m(0.1) + " fine"]]
        case "abroad": return [["Expansion", Fmt.money(bizCost(b.ind)) + " · 30% it flops"], ["Company capital", Fmt.money(b.capital)]]
        default: return nil
        }
    }
    /// In the red, the bank steps in before anything collapses.
    func bizBank(_ b: Business) {
        let need = -b.capital, shut = b.locs / 3
        bizEvent("bank", total: need, rows: [["The company owes", Fmt.money(need)], ["Close a third", shut > 0 ? "\(shut) locations · morale −15" : "Not enough locations"], ["Give the bank 30%", b.stake > 40 ? "They clear the shortfall" : "You own too little"]],
                 choices: opts([("Put in your own cash", b.hired != true && c.money >= need), ("Close a third of locations", shut > 0), ("Give the bank 30%", b.stake > 40), ("Take your chances", true)]))
    }
    func bizCollapse(_ b: Business) {
        let n = jsRound(Double(bizWage(b) * b.staff.count) * 0.1)
        bizGone("went under"); add("mood", -20); add("stress", 20)
        if b.hired == true { write(b.name + " went bankrupt while you were in charge. You're out of a job.", "−20 Mood · +20 Stress"); return }
        var cr = creditRecord(); cr.misses = (cr.misses ?? []) + [c.age]; cr.miss = cr.misses?.count ?? 0; c.cred = cr
        write(b.name + " went bankrupt and closed its doors. Your credit took a hit.", "−20 Mood · +20 Stress")
        linkP("wages", "Business", "The last payroll", "\(b.name) is gone and the staff never got their final checks. The law says you don't have to pay them yourself.",
              [["Final wages", Fmt.money(n)], ["Your cash", Fmt.money(c.money)]], opts([("Pay them yourself", c.money >= n), ("Walk away", true)]), ["n": String(n), "name": b.name])
    }
    func bizEvent(_ id: String, total: Int? = nil, rows: [[String]]? = nil, confidence: Int? = nil, choices: [PChoice]? = nil) {
        guard let b = c.biz, let e = Game.bizEvents[id] else { return }
        var p = Pending(kind: "bizev", id: id, title: e.0, cat: "Business", text: e.1, choices: choices ?? opts(e.2))
        p.tone = "friend"; p.rows = rows ?? bizOdds(id, b); p.eid = total
        if let n = confidence { p.meters = [PMeter(label: b.hired == true ? "Board confidence" : "Shareholder confidence", value: n)] }
        queueP(p)
    }
    func bizRollEvent() {
        guard let b = c.biz, b.years >= 1, c.prison == nil else { return }
        if b.hired == true, let n = b.board, n < 25, ch(0.7) { bizEvent("vote", rows: [["If you lose", "You're out, with half a year's pay"]], confidence: n); return }
        if let p = b.pub, p.conf < 25, b.stake < 50, b.stake < 20 || ch(0.6) { bizEvent("vote", rows: [["Your stake", "\(jsRound(b.stake))%"]], confidence: p.conf); return }
        if b.hired != true && b.years >= 3 && bizCapValue(b) > 0 && ch(b.pub != nil ? 0.07 : 0.04) {
            let total = jsRound(Double(bizCapValue(b)) * Double(ri(125,160)) / 100)
            bizEvent("takeover", total: total, rows: [["Offer for the company", Fmt.money(total)], ["Your share", Fmt.money(jsRound(Double(total) * b.stake / 100))]]); return
        }
        if !ch(0.65) { return }
        var pool = ["inspect","review","shortage","pricewar","lawsuit","breakin"]
        if !b.staff.isEmpty { pool.append("raise") }
        if b.years >= 2 && b.capital >= bizCost(b.ind) { pool.append("abroad") }
        if !b.staff.isEmpty { pool.append("poach") }
        // The same prompt never comes back within five years.
        let table = T("BIZ_PROMPTS").array
        let all = (pool + table.filter { bizFits($0["need"].string, b) }.map { $0["id"].string }).filter { id in b.seen?[id].map { c.age - $0 >= 5 } ?? true }
        if all.isEmpty { return }
        let id = pickS(all)
        var seen = b.seen ?? [:]; seen[id] = c.age; c.biz?.seen = seen
        if let x = table.first(where: { $0["id"].string == id }) { bizPrompt(x) } else { bizEvent(id) }
    }
    /// Whether a prompt makes sense for this company and this life.
    func bizFits(_ need: String, _ b: Business) -> Bool {
        switch need {
        case "staff": return b.staff.count > 1
        case "unhappy": return b.staff.count > 1 && bizMorale(b) < 55
        case "family": return bizKin(b) != nil
        case "stress": return c.stress >= 65
        case "health": return c.st.health < 50
        case "good": return b.perf >= 60 && b.net > 0
        case "hired": return b.hired == true
        default: return true
        }
    }
    func bizKin(_ b: Business) -> Person? {
        alive.filter { p in ["sibling","child","mother","father","spouse","partner"].contains(p.rel) && p.age >= 18 && p.age < 70 && !b.staff.contains { $0.kin == p.id } }.max { $0.close < $1.close }
    }
    /// Odds of a choice working out. Your stat or the company's bar moves them up or down.
    func bizChance(_ b: Business, _ o: JSON) -> Double {
        if !o.has("p") { return 1 }
        var lean = 0
        switch o["ps"].string {
        case "perf": lean = b.perf - 50
        case "morale": lean = bizMorale(b) - 50
        case "charm": lean = c.st.charm - 50
        case "smarts": lean = c.st.smarts - 50
        default: break
        }
        return min(0.92, max(0.08, o["p"].double + Double(lean) / 250))
    }
    func bizFill(_ t: String, _ w: [String: String]) -> String { w.reduce(t) { $0.replacingOccurrences(of: "{\($1.key)}", with: $1.value) } }
    func bizPrompt(_ x: JSON) {
        guard let b = c.biz else { return }
        let who = pick(b.staff), kin = x["need"].string == "family" ? bizKin(b) : nil, K = bizK(b)
        let w: [String: String] = ["co": b.name, "n": who?.name ?? "a worker", "prod": pick(b.products)?.name ?? "your product", "place": bizInd(b.ind).place, "kin": kin?.first ?? "", "kid": kin?.id ?? "", "sid": who?.id ?? ""]
        let rows: [[String]] = x["c"].array.map { o in
            var bits: [String] = []
            if o.has("cost") { bits.append(Fmt.money(jsRound(K * o["cost"].double))) }
            if o.has("p") { let ps = o["ps"].string; bits.append("\(jsRound(bizChance(b, o) * 100))% it works" + (ps.isEmpty ? "" : " (\(ps == "perf" ? "performance" : ps))")) }
            if o.has("r") { bits.append(o["r"].string) }
            return [bizFill(o["b"].string, w), bits.joined(separator: " · ")]
        }
        var p = Pending(kind: "bizev", id: x["id"].string, title: capFirst(bizFill(x["t"].string, w)), cat: "Business", text: bizFill(x["x"].string, w), choices: opts(x["c"].array.map { bizFill($0["b"].string, w) }))
        p.tone = "friend"; p.rows = rows; p.ctx = w
        queueP(p)
    }
    func bizConf(_ b: inout Business, _ d: Int) {
        if let x = b.pub { b.pub?.conf = clamp(x.conf + d) }
        if b.hired == true { b.board = clamp((b.board ?? 60) + d) }
    }
    /// Everything a choice can touch: the company's bars and yours.
    func bizFx(_ b: inout Business, _ e: JSON, _ w: [String: String] = [:]) {
        let K = bizK(b)
        if e.has("brand") { bizBrand(&b, e["brand"].double) }
        if e.has("perf") { b.perf = clamp(b.perf + e["perf"].int) }
        if e.has("conf") { bizConf(&b, e["conf"].int) }
        if e.has("mor") { for j in b.staff.indices { b.staff[j].morale = clamp(b.staff[j].morale + e["mor"].int) } }
        if e.has("cap") { b.capital += jsRound(K * e["cap"].double) }
        for k in ["mood","stress","karma","smarts","health","charm"] where e.has(k) { add(k, e[k].int) }
        if e.has("fame") { _ = publicFameChange(e["fame"].int) }
        if e.has("close"), let id = w["kid"], !id.isEmpty { closer(id, e["close"].int) }
        if e.has("fire"), let id = w["sid"] { b.staff.removeAll { $0.id == id } }
        if e.has("kin"), let p = person(w["kid"] ?? "") {
            b.staff.append(.init(id: uid6(), name: p.first + " " + p.last, role: pickS(bizInd(b.ind).roles), morale: 80, skill: clamp(jsRound(Double(p.smarts ?? 50) * 0.6 + 20)), kin: p.id))
        }
    }
    private func bizBars(_ b: Business) -> [(String, Int?)] { [("Performance", b.perf), ("Brand", b.brand ?? 0), ("Morale", bizMorale(b)), ("Confidence", b.pub?.conf ?? (b.hired == true ? b.board : nil))] }
    /// Shows what the choice did to the company; your own bars are shown by the normal result popup.
    func bizResolve(_ p: Pending, _ i: Int) {
        guard let b = c.biz else { return }
        let was = bizBars(b); verdict = nil
        let good = bizResolve0(p, i)
        if verdict != nil || ["lawyer","trial","plea"].contains(s.pending?.kind ?? "") || !c.alive { return }
        guard let after = c.biz else { setVerdict(p.title, good == false ? "no" : "yes", nil, kicker: "Business", art: "briefcase"); return }
        var rows: [[String]] = [], sum = 0
        for (x, y) in zip(was, bizBars(after)) { if let n = y.1, let o = x.1, n != o { rows.append([y.0, Fmt.signed(n - o)]); sum += n - o } }
        if after.staff.count != b.staff.count { rows.append(["Employees", Fmt.signed(after.staff.count - b.staff.count)]) }
        let d = after.capital - b.capital
        if d != 0 { rows.append(["Company capital", (d > 0 ? "+" : MINUS) + Fmt.money(abs(d))]) }
        setVerdict(p.title, good ?? (sum >= 0) ? "yes" : "no", rows.isEmpty ? nil : rows, kicker: "Business", art: "briefcase")
    }
    // MARK: A company somebody else owns
    /// Leaving a hired job: severance is a share of your yearly pay.
    @discardableResult func bizLeave(_ how: String, _ part: Double) -> Int {
        guard let b = c.biz else { return 0 }
        let n = jsRound(Double(b.salary) * part)
        c.money += n; bizGone(how)
        if how == "fired" { add("mood", -12) }
        write((how == "fired" ? "The board of \(b.name) fired you." : "You stepped down as CEO of \(b.name).") + (n > 0 ? " You left with \(Fmt.money(n)) in severance." : ""))
        return n
    }
    var ceoPush: Double { min(0.85, max(0.15, 0.45 + Double(c.st.charm - 50) / 150)) }
    /// Three roads to the top: start one, buy one, or be asked. Boards want a senior executive or someone who has done it before.
    func ceoOffer() {
        if c.biz != nil || c.prison != nil || c.fugitive || c.retired || !c.alive || c.age < 28 || c.age > 68 || inCollege || c.record > 1 { return }
        let top = c.job.map { $0.id == "exec" && $0.level >= $0.titles.count - 1 && $0.perf >= 65 && $0.yal >= 1 } ?? false
        let past = (c.bizPast ?? []).last { $0.years >= 2 && !["went under","fired"].contains($0.how) }
        guard (top && ch(0.22)) || (past != nil && c.age - past!.age >= 2 && ch(0.08)) else { return }
        guard let i = pick(Game.bizIndustries) else { return }
        let locs = max(ri(2,8), Int((3_000_000 / Double(i.cost)).rounded(.up))), size = i.cost * locs, m = bizMarket()
        let net = jsRound(Double(bizPx(size)) * (0.08 + Double(m.d[i.id] ?? 50) / 100 * 0.18) * Double(ri(75,125)) / 100)
        let salary = jsRound(Double(bizPx(150000)) * (1 + log10(Double(size) / 1_000_000)) / 1000) * 1000
        let name = bizName(), own = pickS(Game.bizFunds)
        linkP("ceo", "Business", "They want you as CEO", "\(own) owns \(name) and is looking for someone to run it." + (c.job.map { " You would leave your job as \(jobTitle($0).lowercased())." } ?? ""),
              [["Industry", i.name], ["Locations", "\(locs)"], ["Last year's profit", Fmt.money(net)], ["Salary", Fmt.money(salary)], ["Ask for more", "\(jsRound(ceoPush * 100))% they agree (charm)"]],
              opts(["Take the job", "Ask for 20% more", "Turn it down"]), ["ind": i.id, "name": name, "own": own, "locs": String(locs), "net": String(net), "salary": String(salary)])
    }
    func ceoAnswer(_ x: [String: String], _ i: Int) {
        let name = x["name"] ?? "the company", own = x["own"] ?? "The owners", ind = x["ind"] ?? "coffee"
        if i == 2 { write("You turned down the top job at \(name)."); return }
        var pay = Int(x["salary"] ?? "") ?? 0
        if i == 1 {
            if ch(ceoPush) { pay = jsRound(Double(pay) * 1.2) }
            else if ch(0.4) { write("\(own) didn't like the counter-offer and hired somebody else."); setVerdict("No deal", "no", nil, kicker: "Business", art: "briefcase"); return }
        }
        let locs = max(1, Int(x["locs"] ?? "") ?? 1), net = Int(x["net"] ?? "") ?? 0
        bizCreate(ind, name, locs, jsRound(Double(bizCost(ind)) * 0.25 * Double(locs)), 0)
        guard var b = c.biz else { return }
        b.hired = true; b.own = 0; b.holders = [.init(name: own, pct: 100)]; b.salary = pay; b.board = 60; b.net = net; b.rev = jsRound(Double(net) * 2.9); b.track = 4
        c.biz = b; add("mood", 10)
        write("You became CEO of \(name) on \(Fmt.money(pay)) a year.", "+10 Mood")
        setVerdict("You got the corner office", "yes", [["Company", name], ["Salary", Fmt.money(pay)], ["Board confidence", "60"]], kicker: "Business", art: "briefcase")
    }
    // MARK: Cooking the books
    func bizCaught(heat: Int, pub: Bool) -> Double { min(0.6, 0.1 + 0.08 * Double(heat) + (pub ? 0.1 : 0)) }
    func bizAudit() {
        guard var b = c.biz else { return }
        let fine = jsRound(Double(b.fudge ?? 0) * 0.5 + bizK(b) * 0.03)
        b.fudge = nil; b.heat = nil; b.capital -= fine; bizBrand(&b, -25); bizConf(&b, -30); c.biz = b
        write("Auditors found the fake numbers at \(b.name). The fine was \(Fmt.money(fine)).", "Brand −25")
        if b.hired == true { bizLeave("fired", 0) }
        startTrial("cooking the books", [1,5], "You were charged with faking the accounts of \(b.name).")
    }
    /// true or false when the choice clearly worked or failed; nil lets the bars decide.
    func bizResolve0(_ p: Pending, _ i: Int) -> Bool? {
        guard var b = c.biz, let id = p.id else { return nil }
        let K = bizK(b), one = bizCost(b.ind)
        if let x = T("BIZ_PROMPTS").array.first(where: { $0["id"].string == id }) {
            let o = x["c"].array[i], ok = ch(bizChance(b, o)), w = p.ctx ?? [:]
            if o.has("cost") { b.capital -= jsRound(K * o["cost"].double) }
            let e = ok ? o["ok"] : o["bad"]
            bizFx(&b, e, w); c.biz = b; write(bizFill(e["t"].string, w))
            return o.has("p") ? ok : nil
        }
        let feel = T("BIZ_FEEL")[id].array
        if feel.indices.contains(i) { bizFx(&b, feel[i]) }
        func pay(_ f: Double) -> String { let n = jsRound(K * f); b.capital -= n; return Fmt.money(n) }
        func brand(_ d: Int) { bizBrand(&b, Double(d)) }
        func conf(_ d: Int) { bizConf(&b, d) }
        func mor(_ d: Int) { for j in b.staff.indices { b.staff[j].morale = clamp(b.staff[j].morale + d) } }
        var msg = ""
        switch id {
        case "inspect":
            if i == 0 { msg = "You fixed every item for \(pay(0.03)). The inspector signed off." }
            else if i == 1 {
                let f = pay(0.01)
                if ch(0.25) { _ = pay(0.08); brand(-20); conf(-15); c.record += 1; c.biz = b
                    write("The inspector reported the bribe. There is a fine, a news story and a court date.")
                    startTrial("bribing an official", [0,2], "You were charged with bribing a safety inspector."); return nil
                }
                else { msg = "The problem quietly went away for \(f)." }
            } else if ch(0.4) { msg = "Ignoring it cost you a \(pay(0.06)) fine."; brand(-10) }
            else { msg = "Nothing came of it, this time." }
        case "review":
            if i == 0 { let f = pay(0.01); brand(ri(2,6)); msg = "You apologized and refunded the customer. It cost \(f) and landed well." }
            else if i == 1 {
                if ch(0.5) { brand(18); msg = "Your comeback went viral. People love it." }
                else { brand(-20); conf(-8); msg = "It looked petty. People are boycotting." }
            } else { brand(-6); msg = "The story faded, slowly." }
        case "shortage":
            if i == 0 { msg = "You paid \(pay(0.03)) to keep the shelves full." }
            else if i == 1 { brand(-10); msg = "Empty shelves sent customers elsewhere." }
            else {
                if !b.products.isEmpty { let s0 = b.products[0].sup; b.products[0].sup = .init(name: "Backlot Supply", q: max(5, s0.q - 20), cost: Double(jsRound(s0.cost * 85)) / 100) }
                msg = "The cheaper source is noticeably worse."
            }
        case "pricewar":
            if i == 0 { bizReplan(&b) { b in for k in b.products.indices { b.products[k].price = Double(jsRound(b.products[k].price * 85)) / 100 } }; msg = "Your prices are down 15%, and you make more to match." }
            else if i == 1 { msg = "You spent \(pay(0.04)) on advertising."; brand(8) }
            else if (bizMarket().c[b.ind] ?? 50) > 50 { brand(-12); msg = "Customers drifted to the cheaper rival." }
            else { msg = "Your regulars stayed. The rival is struggling." }
        case "raise":
            if i == 0 {
                if b.comp >= 4 { let n = jsRound(Double(bizPayroll(b)) * 0.08); b.capital -= n; msg = "They already earn top pay, so you shared \(Fmt.money(n)) in bonuses." }
                else { b.comp += 1; msg = "Raises all round. The mood lifted." }
                mor(10)
            }
            else if i == 1 { let n = jsRound(Double(bizPayroll(b)) * 0.08); b.capital -= n; mor(5); msg = "You shared \(Fmt.money(n)) in bonuses." }
            else {
                mor(-12)
                if !b.staff.isEmpty && ch(0.3) { let x = b.staff.remove(at: ri(0, b.staff.count - 1)); msg = "\(x.name) quit over it." }
                else { msg = "The team is not happy." }
            }
        case "lawsuit":
            if i == 0 { msg = "You settled for \(pay(0.05))." }
            else if ch(0.6) { msg = "You won. Legal fees were \(pay(0.01))." }
            else { msg = "You lost and paid \(pay(0.12))."; brand(-8); conf(-10) }
        case "breakin":
            if i == 0 { msg = "You told customers and spent \(pay(0.03)) on security."; brand(-3) }
            else if ch(0.45) { let f = pay(0.1); brand(-25); conf(-20); msg = "The cover-up leaked. It's a scandal, and the fine was \(f)." }
            else { msg = "Nobody found out." }
        case "abroad":
            if i == 0 {
                if b.capital < one { msg = "The company no longer has the money." }
                else {
                    b.capital -= one
                    if ch(0.3) { msg = "The overseas launch flopped."; conf(-10) }
                    else { b.locs += 1; brand(10); conf(8); msg = "You're international now. Hire staff to fill the new \(bizInd(b.ind).place)." }
                }
            } else { msg = "You stayed close to home." }
        case "poach":
            if let best = b.staff.max(by: { $0.skill < $1.skill }), let k = b.staff.firstIndex(where: { $0.id == best.id }) {
                if i == 0 { let n = jsRound(Double(bizWage(b)) * 0.2); b.capital -= n; b.staff[k].morale = clamp(best.morale + 10); msg = "\(best.name) stayed for a \(Fmt.money(n)) sweetener." }
                else { b.staff.remove(at: k); msg = "\(best.name) left for the rival." }
            } else { msg = "They had already left." }
        case "bank":
            let need = max(0, -b.capital)
            if i == 0 { let n = min(need, max(0, c.money)); c.money -= n; b.capital += n; b.invest += n; b.paidIn = (b.paidIn ?? 0) + n; msg = "You put in \(Fmt.money(n)) of your own to keep the doors open." }
            else if i == 1 {
                let n = b.locs / 3, back = jsRound(Double(one) * 0.35) * n
                bizReplan(&b) { $0.locs -= n }; b.capital += back; mor(-15); msg = "You closed \(n) location\(n == 1 ? "" : "s") and recovered \(Fmt.money(back))."
            }
            else if i == 2 { bizDilute(&b, 30, "The bank"); b.capital = max(0, b.capital); msg = "The bank cleared the shortfall and now owns 30% of \(b.name)." }
            else { b.owed = need; msg = "You asked the bank for one more year. If the debt hasn't shrunk by then, they close you down." }
        case "takeover":
            if i == 0 { bizExit(p.eid ?? bizCapValue(b), "You sold \(b.name) to a larger rival."); return nil }
            conf(b.stake < 50 ? -10 : 0); msg = "You turned the buyer away."
        case "vote":
            let trust = b.hired == true ? b.board ?? 60 : b.pub?.conf ?? 0
            if i == 0, ch(min(0.85, Double(trust) / 100 + Double(b.perf) / 200 + 0.1 + Double(c.st.charm - 50) / 300)) { if b.hired == true { b.board = 45 } else { b.pub?.conf = 40 }; msg = "You won the vote. You keep the job, for now." }
            else if b.hired == true { bizLeave(i == 0 ? "fired" : "resigned", 0.5); return false }
            else { bizExit(jsRound(Double(bizCapValue(b)) * 0.85), i == 0 ? "The board removed you from \(b.name)." : "You stepped down from \(b.name)."); return false }
        default: break
        }
        c.biz = b
        write(msg)
        return nil
    }
    /// The market reprices a public company once a year, and shareholders react.
    func bizPublicYear(_ b: inout Business, _ net: Int) {
        guard var P = b.pub else { return }
        let mood = bizMood(), old = P.price
        let trust: Double = 1 + Double(P.conf - 50) / 500
        let fair: Double = max(Double(bizCost(b.ind)) * 0.2, Double(bizValue(b))) * (0.9 + Double(mood) / 100 * 0.4) * trust / P.shares
        var price = (old * 0.4 + fair * 0.6) * Double(ri(88,112)) / 100
        if let k = P.guide {
            let g = Game.bizGuides[k], hit = b.net >= P.target
            price *= hit ? 1 + g.2 : 1 - g.2
            P.conf = clamp(P.conf + (hit ? g.3 : -g.4))
            write((hit ? "You beat your " : "You missed your ") + g.0.lowercased() + " forecast.")
            P.guide = nil
        } else { P.conf = clamp(P.conf - 3) }
        if net < 0 { P.conf = clamp(P.conf - 15) }
        if net > 0 && P.payout > 0 {
            let total = jsRound(Double(net) * Double(P.payout) / 100), mine = jsRound(Double(total) * b.stake / 100)
            b.capital -= total; c.money += mine; c.bizDiv = (c.bizDiv ?? 0) + mine; P.conf = clamp(P.conf + jsRound(Double(P.payout) / 5) - 2)
            write("Dividends paid. Your share: \(Fmt.money(mine)).")
        }
        P.price = max(0.01, price); P.change = jsRound((P.price / old - 1) * 100)
        P.hist = Array((P.hist + [Double(jsRound(P.price * 100)) / 100]).suffix(8))
        write("\(b.name) shares \(P.change >= 0 ? "rose" : "fell") \(abs(P.change))% to \(bizSharePrice(P.price)).")
        b.pub = P
    }
    private func bizCreate(_ ind: String, _ name: String, _ locs: Int, _ capital: Int, _ paid: Int, _ first: Int = 0, at: String? = nil) {
        var used = Set<String>()
        var b = Business(ind: ind, name: name, locs: locs, capital: capital, invest: paid)
        b.at = at ?? c.country; c.biz = b
        b.perf = ri(30,55)
        b.staff = bizStaff(ind, 4 * min(6, locs))
        let types = bizInd(ind).types, lead = types[max(0, min(types.count - 1, first))]
        for t in ([lead] + types.filter { $0 != lead }).prefix(2) { b.products.append(bizProduct(t, &used)) }
        for k in b.products.indices { b.products[k].units = max(1, jsRound(Double(bizDemandUnits(b, b.products[k])) * 0.9)) }
        if c.job != nil { endJob() }
        c.biz = b
    }
    /// Your side of it: what lifts or drags your performance as CEO each year. The CEO popup shows the same list.
    public func bizDrive(_ b: Business) -> [(String, Int)] {
        var L: [(String, Int)] = []
        func put(_ k: Bool, _ t: String, _ n: Int) { if k { L.append((t, n)) } }
        let mor = bizMorale(b), r = b.reports
        put(c.st.smarts >= 75, "Smarts", 2)
        put(c.ed.degrees.contains { d in ["business","mba","economics","accounting"].contains { (d.field + d.name).lowercased().contains($0) } }, "Business degree", 3)
        put(c.st.charm >= 70, "Charm", 1); put(c.st.mood < 30, "Low mood", -3); put(c.stress > 80, "Stress", -4); put(c.st.health < 35, "Poor health", -4); put(c.addict.alcohol > 60, "Drinking", -4)
        if let now = r.first {
            put(now.net > 0, "Profit", 3); put(now.net < 0, "Losses", -5); put(r.count > 1 && now.net > 0 && now.net > r[1].net, "Growth", 2)
            put(b.products.contains { Double($0.left ?? 0) > Double($0.units) * 0.25 }, "Unsold stock", -3)
        }
        put(!b.staff.isEmpty && mor >= 65, "Happy staff", 2); put(!b.staff.isEmpty && mor < 35, "Unhappy staff", -3)
        return L
    }
    func bizYear() {
        // A buyer can still find the fake numbers after you've sold.
        if let h = c.bizHeat, c.prison == nil {
            if c.age - h.age > 3 { c.bizHeat = nil }
            else if ch(0.15) {
                c.bizHeat = nil; write("\(h.hired == true ? "The board of" : "The new owners of") \(h.name) found the fake numbers and called the police.")
                startTrial("cooking the books", [1,5], "You were charged with faking the accounts of \(h.name) before you \(h.hired == true ? "left" : "sold it")."); return
            }
        }
        guard var b = c.biz else { return }
        if b.hired == true && (c.prison != nil || c.fugitive) { bizLeave("fired", 0); return }
        if let h = b.heat, h > 0, c.prison == nil, !c.fugitive, ch(bizCaught(heat: h, pub: b.pub != nil)) { bizAudit(); return }
        if (b.fudge ?? 0) > 0 { b.fudge = nil } else if let h = b.heat, h > 0 { b.heat = h - 1 }
        // The year that just ended is settled at the demand you planned for; then the market moves.
        let M = s.bizM?.who == c.first + c.last ? s.bizM! : bizMarket(), was = M.d[b.ind] ?? 50
        b.at = b.at ?? c.country
        b.staff.removeAll { w in w.kin.map { person($0)?.alive != true } ?? false }
        var rev = 0.0, cogs = 0.0
        for k in b.products.indices {
            let p = b.products[k]
            let want = jsRound(Double(bizDemandUnits(b, p, M)) * Double(ri(85,115)) / 100), sold = min(p.units, want)
            b.products[k].sales = jsRound(Double(sold) * p.price)
            rev += Double(b.products[k].sales); cogs += Double(p.units) * p.sup.cost
            b.products[k].rating = clamp(Double(p.sup.q) * 0.7 + (bizBasePrice(p.type) / p.price - 1) * 40 + Double(ri(0,30)))
            b.products[k].short = want > p.units; b.products[k].left = max(0, p.units - sold)
        }
        let limit = bizOutside(b) || (b.loan ?? 0) > 0 ? bizPayMax(b) : Int.max
        let salary = c.prison != nil || c.fugitive ? 0 : min(limit, Int(min(Double(b.salary), max(0, Double(b.capital) + rev - cogs))))
        let payroll = bizPayroll(b), rent = bizRent(b)
        let interest = jsRound(Double(b.loan ?? 0) * 0.09)
        let pre = jsRound(rev - cogs - Double(payroll + rent + salary + interest)), tax = max(0, jsRound(Double(pre) * 0.2)), net = pre - tax
        b.capital += net; b.net = net + salary; b.brand = jsRound(Double(b.brand ?? 0) * 0.7); b.rev = jsRound(rev); b.years += 1; c.money += salary; c.bizPay = (c.bizPay ?? 0) + salary
        b.reports.insert(.init(age: c.age, rev: jsRound(rev), cogs: jsRound(cogs), payroll: payroll, rent: rent, salary: salary, tax: tax, net: net), at: 0)
        b.reports = Array(b.reports.prefix(10))
        // Word of mouth: happy customers build the brand, and overcharging for ordinary quality burns it.
        var talk = 0.0
        for p in b.products {
            let k = p.price / bizBasePrice(p.type)
            talk += Double((p.rating ?? 50) - 50) / 10 + (k >= 1.25 && p.sup.q < 75 ? -20 * (k - 1) : k <= 0.9 ? 4 : 0)
        }
        bizBrand(&b, talk / Double(max(1, b.products.count)) + (fame > 30 ? Double(fame - 30) / 10 : 0))
        let drift = (b.comp - 2) * 4 + (c.st.charm >= 70 ? 1 : 0) - (c.karma < 25 ? 2 : 0)
        for k in b.staff.indices { b.staff[k].morale = clamp(b.staff[k].morale + drift + ri(-8,6)) }
        let quit = b.staff.filter { $0.morale < 20 && ch(0.5) }
        if !quit.isEmpty { b.staff.removeAll { w in quit.contains { $0.id == w.id } }; write(quit.map { $0.name }.joined(separator: ", ") + " quit " + b.name + ".") }
        // How well you run it depends on you: sharp, trained and rested leaders slip less.
        let away = c.prison != nil || c.fugitive
        if !away {
            b.care = nil; b.perf = clamp(b.perf + ri(-2,2) - 6 + bizDrive(b).reduce(0) { $0 + $1.1 })
            if b.perf >= 60 && net > 0 && ch(0.3) { add("smarts", 1) }
        }
        else if b.care == "family" { b.perf = clamp(jsRound(Double(b.perf + (b.careFit ?? 50)) / 2)) }
        else if b.care == "hire" {
            b.perf = clamp(jsRound(Double(b.perf + 45) / 2))
            let fee = jsRound(Double(max(0, net)) * 0.1); b.capital -= fee
            if fee > 0 { write("The caretaker running \(b.name) was paid \(Fmt.money(fee)).") }
        } else { b.perf = clamp(b.perf - 20) }
        write(b.name + (net >= 0 ? " made \(Fmt.money(net)) after costs" : " lost \(Fmt.money(-net))") + " this year." + (salary > 0 ? " You drew a \(Fmt.money(salary)) salary." : ""))
        if b.hired == true {
            let slip = b.reports.count > 1 && Double(b.reports[0].net) < Double(b.reports[1].net) * 0.9
            b.board = clamp((b.board ?? 60) + (net < 0 ? -15 : slip ? -4 : 5) + (b.perf >= 65 ? 4 : b.perf < 35 ? -8 : 0))
        }
        if b.pub != nil { bizPublicYear(&b, net) }
        let now = bizMarket().d[b.ind] ?? 50
        if abs(now - was) >= 10 { write("Demand for \(bizInd(b.ind).name.lowercased()) is \(now > was ? "up" : "down") to \(now)/100. Check your production plan.") }
        if b.capital < 0 {
            let deep = Double(b.capital) < -Double(bizCost(b.ind)) * 0.25 * Double(b.locs), stuck = (b.owed ?? 0) > 0 && -b.capital >= (b.owed ?? 0)
            if b.warned == true && (deep || stuck) { c.biz = b; bizCollapse(b); return }
            b.warned = true; b.owed = nil; c.biz = b; bizBank(b); return
        }
        b.warned = nil; b.owed = nil; c.biz = b
        if away && b.care == nil { bizCareAsk(b); return }
        bizRollEvent()
    }

    // MARK: Actions
    private func bizAsk(_ title: String, _ desc: String, _ rows: [(String,String)], _ buttons: [(String,String)], meters: [(String,Int)] = [], range: (String,Int,Int,Int)? = nil, options: (String,[String],Int)? = nil, options2: (String,[String],Int)? = nil) -> Result {
        var info = PurchaseInfo(sid: "biz", lid: "", icon: "wallet", title: title, cat: "Business", desc: desc, rows: rows, buttons: buttons)
        info.meters = meters; info.pact = "biz"
        if let r = range { info.formLabel = r.0; info.rangeMin = r.1; info.rangeMax = max(r.1, r.2); info.rangeVal = r.3 }
        if let o = options { info.formLabel = o.0; info.options = o.1; info.pickVal = o.2 }
        if let o = options2 { info.formLabel2 = o.0; info.options2 = o.1; info.pick2Val = o.2 }
        return Result(m: "", ok: false, ask: info)
    }
    private func bizDriveText(_ b: Business, _ side: Int) -> String {
        let L = bizDrive(b).filter { $0.1 * side > 0 }.map { "\($0.0) \(Fmt.signed($0.1))" }
        return L.isEmpty ? "Nothing" : L.joined(separator: ", ")
    }
    private func bizDone(_ title: String, _ msg: String) -> Result { R(msg, title: title, tone: "yes") }
    private func bizNo(_ msg: String) -> Result { Result(m: msg, ok: false, modal: Modal(kicker: "Business", title: "Not right now", body: msg, tone: "no", bars: [], money: 0)) }
    private func bizSalaryAsk(_ lead: String = "") -> Result {
        guard let b = c.biz else { return bizNo("You don't run a company.") }
        let top = bizPayMax(b)
        return bizAsk("Salary", (lead.isEmpty ? "" : lead + " ") + "What will you pay yourself as CEO of \(b.name)?", [("Company capital", Fmt.money(b.capital))] + ((b.loan ?? 0) > 0 ? [("Company loan", Fmt.money(b.loan ?? 0))] : []), [("Select salary","salaryDo")], range: ("Salary", 0, top, min(top, b.salary > 0 ? b.salary : top / 4)))
    }
    public func bizAction(_ command: String, _ value: Int = 0) -> Result { act(0) { self.biz(command, value) } }

    private func biz(_ command: String, _ value: Int) -> Result {
        let parts = command.components(separatedBy: "|"), op = parts[0], arg = parts.count > 1 ? parts[1] : ""
        let m = bizMarket()
        if op == "found" || op == "foundName" {
            let i = bizInd(arg), cost = bizPx(i.cost)
            if let stop = bizStop() { return bizNo(stop) }
            if op == "foundName" || bizDraftName == nil { bizDraftName = bizName() }
            return bizAsk("Start " + bizKind(i), "Open \"\(bizDraftName ?? "")\"." + (c.job != nil ? " You'll leave your job." : ""),
                [("Startup cost", Fmt.money(cost)), ("Includes", "1 \(i.place), 4 staff, \(Fmt.money(jsRound(Double(cost) * 0.25))) capital")],
                [("Start the company","foundDo|"+i.id),("Another name","foundName|"+i.id),("Never mind","cancel")],
                meters: [("Demand", m.d[i.id] ?? 0), ("Competition", m.c[i.id] ?? 0)], options: ("Main product", i.types.map { "\($0) · \(bizUnit(bizBasePrice($0)))" }, max(0, min(i.types.count - 1, value))))
        }
        if op == "foundDo" {
            let i = bizInd(arg), cost = bizPx(i.cost)
            if let stop = bizStop() { return bizNo(stop) }
            if c.money < cost { return bizNo("You need \(Fmt.money(cost)) to start this company.") }
            c.money -= cost
            let name = bizDraftName ?? bizName(); bizDraftName = nil
            bizCreate(i.id, name, 1, jsRound(Double(cost) * 0.25), cost, value)
            write("You opened \(name), \(bizKind(i)).")
            return bizSalaryAsk("You opened \(name)!")
        }
        if op == "buyView" || op == "buy" {
            guard let k = m.sale.firstIndex(where: { $0.id == Int(arg) }), !m.sale[k].sold else { return bizNo("That company is no longer for sale.") }
            let L = m.sale[k], i = bizInd(L.ind)
            if let stop = bizStop() { return bizNo(stop) }
            if op == "buyView" {
                return bizAsk(L.name, i.name + " business." + (c.job != nil ? " You'll leave your job." : ""),
                    [("Price", Fmt.money(L.price)), ("Owner's claim, revenue / net", Fmt.money(L.rev) + " / " + Fmt.money(L.net)), ("Profit margin", "\(jsRound(Double(L.net) / Double(max(1, L.rev)) * 100))%"), ("Company capital", Fmt.money(L.capital)), ("Staff / \(bizPlaces(i))", "\(L.locs * 4) / \(L.locs)")],
                    [("Make an offer","buy|\(L.id)"),("Never mind","cancel")], meters: [("Demand", m.d[i.id] ?? 0), ("Competition", m.c[i.id] ?? 0)],
                    range: ("Offer", jsRound(Double(L.price) * 0.7), L.price, L.price))
            }
            let offer = min(L.price, max(0, value > 0 ? value : L.price))
            if c.money < offer { return bizNo("You don't have \(Fmt.money(offer)).") }
            if yrCount("bizbid\(L.id)") > 0 { return bizNo("The owner won't hear another offer this year.") }
            yrBump("bizbid\(L.id)")
            if !ch(pow(max(0, Double(offer) / Double(L.price) - 0.68) / 0.32, 0.8)) { return bizNo("The owner of \(L.name) turned down your offer of \(Fmt.money(offer)).") }
            c.money -= offer; s.bizM?.sale[k].sold = true
            bizCreate(L.ind, L.name, L.locs, L.capital, offer, at: m.at)
            c.biz?.net = L.net; c.biz?.rev = L.rev; c.biz?.track = 4
            write("You bought \(L.name) for \(Fmt.money(offer)).")
            return bizSalaryAsk("Your offer was accepted! You bought \(L.name) for \(Fmt.money(offer)).")
        }
        guard var b = c.biz else { return bizNo("You don't run a company.") }
        if c.prison != nil { return bizNo("You can't run the company from a cell.") }
        if c.fugitive { return bizNo("You can't run the company while you're in hiding.") }
        let i = bizInd(b.ind), cost = bizPx(i.cost)
        func once(_ k: String) -> Bool { if yrCount("biz" + k) > 0 { return false }; yrBump("biz" + k); return true }
        func save() { c.biz = b }
        let consultFee = max(bizPx(2500), jsRound(Double(cost) * 0.02))
        if b.hired == true {
            if ["salaryDo","invest","investDo","raiseCap","dealDo","ipo","ipoDo","sell","sellDo"].contains(op) { return bizNo("You run this company, but you don't own it.") }
            let odds = min(0.9, max(0.05, 0.25 + Double(b.perf) / 250 + Double(c.st.charm - 50) / 250 + (b.net > 0 ? 0.1 : -0.2)))
            switch op {
            case "salary":
                return bizAsk("Ask for a raise", "The board sets your pay.", [("Salary", Fmt.money(b.salary)), ("Chance they agree", "\(jsRound(odds * 100))%"), ("If they say no", "Board confidence −6")], [("Ask the board","raiseMe"),("Never mind","cancel")], meters: [("Board confidence", b.board ?? 60), ("Your performance", b.perf)])
            case "raiseMe":
                if !once("payme") { return bizNo("You've asked this year.") }
                if ch(odds) { b.salary = jsRound(Double(b.salary * ri(108,122)) / 100); bizConf(&b, -3); save(); add("mood", 5); return bizDone("Raise approved", "You now earn \(Fmt.money(b.salary)) a year.") }
                bizConf(&b, -6); save(); add("mood", -3); return bizNo("The board said no to a raise.")
            case "resign":
                return bizAsk("Step down", "Leave \(b.name) and look for something else.", [("Years in charge", b.years > 0 ? "\(b.years)" : "<1"), ("Severance", "None")], [("Step down","resignDo"),("Stay","cancel")])
            case "resignDo": bizLeave("resigned", 0); return bizDone("Stepped down", "You're no longer CEO of \(b.name).")
            default: break
            }
        }
        switch op {
        case "salary": return bizSalaryAsk()
        case "cook", "cookDo":
            if b.reports.isEmpty { return bizNo("There's no annual report to change yet.") }
            if yrCount("bizcook") > 0 { return bizNo("This year's numbers are already filed.") }
            let extra = bizDraftCook.flatMap { $0.0 == b.name && $0.1 == c.age ? $0.2 : nil } ?? jsRound(max(Double(b.net), Double(cost) * 0.05) * Double(ri(15,40)) / 100)
            let heat = (b.heat ?? 0) + 1
            bizDraftCook = (b.name, c.age, extra)
            if op == "cook" {
                return bizAsk("Cook the books", "Report more profit than you made. The company looks more valuable until the next report. It's a crime.", [("Real profit", Fmt.money(b.net)), ("You'd report", Fmt.money(b.net + extra)), ("Value today", Fmt.money(bizValue(b))), ("Caught next year", "\(jsRound(bizCaught(heat: heat, pub: b.pub != nil) * 100))%, up to 5 years")], [("File the fake numbers","cookDo"),("Keep it honest","cancel")])
            }
            yrBump("bizcook"); b.heat = heat; b.fudge = extra; bizConf(&b, 6); save(); add("karma", -6); add("stress", 5); bizDraftCook = nil
            return bizDone("Numbers filed", "On paper, \(b.name) is now worth \(Fmt.money(bizValue(b))). Every year you do this makes an audit more likely.")
        case "salaryDo":
            b.salary = min(max(0, value), bizPayMax(b)); save(); return bizDone("Salary set", "You'll pay yourself \(Fmt.money(b.salary)) a year from company money.")
        case "me":
            return bizAsk("CEO", "\(b.name) (\(i.name))", [("Years in position", b.years > 0 ? "\(b.years)" : "<1"), ("Salary", Fmt.money(b.salary))] + (b.hired == true ? [] : [("Total investment", Fmt.money(b.invest))]) + [("Helping you", bizDriveText(b, 1)), ("Holding you back", bizDriveText(b, -1))], [("Put in extra hours","work"),("Back","cancel")], meters: [("Your performance", b.perf)] + (b.hired == true ? [("Board confidence", b.board ?? 60)] : []))
        case "work":
            if !once("work") { return bizNo("You've already pushed hard this year.") }
            b.perf = clamp(b.perf + ri(10,18)); save(); add("mood", -4); add("stress", 6); return bizDone("Extra hours", "You stayed late all year. Your performance is up.")
        case "industry":
            return bizAsk(i.name, "How the industry looks this year.", [("Companies for sale", "\(m.sale.filter { $0.ind == i.id && !$0.sold }.count)")], [("Back","cancel")], meters: [("Demand", m.d[i.id] ?? 0), ("Competition", m.c[i.id] ?? 0)])
        case "reports":
            guard let r = b.reports.first else { return bizNo("Your first annual report arrives after a year.") }
            return bizAsk("Annual report", "Age \(r.age) at \(b.name).", [("Revenue", Fmt.money(r.rev)), ("Cost of goods", Fmt.money(r.cogs)), ("Payroll", Fmt.money(r.payroll)), ("Rent", Fmt.money(r.rent)), ("Salary and tax", Fmt.money(r.salary + r.tax)), ("Net income", Fmt.money(r.net))], [("Back","cancel")])
        case "sheet":
            let cogs = jsRound(b.products.reduce(0.0) { $0 + Double($1.units) * $1.sup.cost })
            return bizAsk("Balance sheet", "Money in the company and what a year costs at today's settings.", [("Capital", Fmt.money(b.capital)), ("Payroll", Fmt.money(bizPayroll(b))), ("Rent", Fmt.money(bizRent(b))), ("Cost of goods", Fmt.money(cogs)), ("Your salary", Fmt.money(b.salary))], [("Back","cancel")])
        case "bonus":
            let top = bizBonusCap(b)
            if top < 1 { return bizNo(bizOutside(b) ? "The board only pays bonuses out of profit." : "There's no spare money for a bonus.") }
            return bizAsk("Take a bonus", b.hired == true ? "The board allows up to a tenth of last year's profit." : bizOutside(b) ? "With shareholders, up to a quarter of last year's profit." : "Any spare capital is yours to take.", [("Company capital", Fmt.money(b.capital))], [("Take it yourself","bonusDo"),("Give it to the staff","bonusStaff"),("Never mind","cancel")], range: ("Bonus", 0, top, top / 4))
        case "bonusDo":
            if !once("bonus") { return bizNo("One bonus a year.") }
            let n = min(max(0, value), bizBonusCap(b))
            // Money you put in yourself comes back untaxed.
            let back = bizOutside(b) ? 0 : min(n, b.paidIn ?? 0)
            b.paidIn = (b.paidIn ?? 0) - back; b.capital -= n; c.money += n; c.bizDiv = (c.bizDiv ?? 0) + n - back
            let sting = Double(n) > Double(bizPayroll(b)) * 0.5
            if sting { for k in b.staff.indices { b.staff[k].morale = clamp(b.staff[k].morale - 10) } }
            save(); return bizDone("Bonus paid", "You took \(Fmt.money(n))." + (back > 0 ? " \(back < n ? Fmt.money(back) + " of it" : "It") was money you had put in, so it isn't taxed." : "") + (sting ? " The staff noticed and aren't thrilled." : ""))
        case "bonusStaff":
            if b.staff.isEmpty { return bizNo("There's nobody to give it to.") }
            let n = min(max(0, value), bizBonusCap(b))
            if n < 1 { return bizNo("Choose an amount.") }
            if !once("sbonus") { return bizNo("One staff bonus a year.") }
            b.capital -= n
            let lift = max(1, min(20, jsRound(Double(n) / Double(max(1, bizPayroll(b))) * 60)))
            for k in b.staff.indices { b.staff[k].morale = clamp(b.staff[k].morale + lift) }
            save(); add("karma", min(5, lift)); add("mood", 2); return bizDone("Bonuses paid", "The staff shared \(Fmt.money(n)). Morale +\(lift).")
        case "consult":
            return bizAsk("Consultant", "An outside expert will look at your company.", [("Fee", Fmt.money(consultFee))], [("Hire them","consultDo"),("Never mind","cancel")])
        case "consultDo":
            if b.capital < consultFee { return bizNo("The company can't afford the fee.") }
            if !once("consult") { return bizNo("You've had advice this year.") }
            b.capital -= consultFee; b.perf = clamp(b.perf + 4); save()
            let low = b.products.first { Double($0.units) < Double(bizDemandUnits(b, $0)) * 0.8 }
            let over = b.products.first { Double($0.units) > Double(bizDemandUnits(b, $0)) * 1.2 }
            let bad = b.products.first { $0.sup.q < 45 }
            let tip: String
            if b.staff.count < bizCore(b) * 4 { tip = "You're short-staffed. Hire until you have four people per \(i.place)." }
            else if bizMorale(b) < 45 { tip = "Morale is low. Raise compensation or run a team activity." }
            else if let p = bad { tip = "The supplier for \(p.name) is hurting quality. Shop around." }
            else if let p = over { tip = "You make far more \(p.name) than you can sell. Cut production or the price." }
            else if let p = low { tip = "Customers want more \(p.name) than you make. Raise production." }
            else if (m.d[i.id] ?? 50) < 35 { tip = "Demand is weak this year. Keep costs low and wait it out." }
            else { tip = "The books look healthy. Another \(i.place) could pay off." }
            let pull = Double(50 - (m.d[i.id] ?? 50)) * 0.12 + Double(m.n?[i.id] ?? 0)
            return bizDone("Consultant's advice", tip + (pull > 6 ? " Demand should rise next year." : pull < -6 ? " Demand looks set to fall next year." : " Demand should hold next year.") + " Your performance +4.")
        case "facilities":
            var buttons = [("Open","openDo")]
            if b.locs > 1 { buttons.append(("Close one","closeDo")) }
            buttons.append(("Back","cancel"))
            return bizAsk("Facilities", "Each \(i.place) adds customers and rent.", [(bizPlaces(i).capitalized, "\(b.locs)"), ("Rent a year", Fmt.money(bizRent(b))), ("Cost to open one", Fmt.money(cost)), ("Company capital", Fmt.money(b.capital))], buttons, options: ("How many to open", ["1","5","25","100","As many as the company can afford"], 0))
        case "openDo":
            let can = max(0, b.capital) / max(1, cost)
            let want = value == 4 ? can : [1,5,25,100][max(0, min(3, value))], n = min(want, Game.bizMaxLocations - b.locs)
            if n > can || (value == 4 && can < 1) { return bizNo("The company needs \(Fmt.money(cost * max(1, n))) in capital. Invest first.") }
            if n < 1 { return bizNo("There's nowhere left on Earth to open one.") }
            b.capital -= cost * n; b.locs += n; save()
            return bizDone("Now open", (n == 1 ? "Your new \(i.place) is open." : "\(n) new locations are open.") + " Hire staff and raise production to fill the demand.")
        case "closeDo":
            if b.locs < 2 { return bizNo("That's your only one.") }
            let back = jsRound(Double(cost) * 0.35)
            bizReplan(&b) { $0.locs -= 1 }; b.capital += back; save(); return bizDone("Closed", "You closed a \(i.place) and recovered \(Fmt.money(back)).")
        case "invest":
            if c.money < 1 { return bizNo("You have nothing to invest.") }
            return bizAsk("Invest", "Put your own money into the company.", [("Company capital", Fmt.money(b.capital)), ("Your cash", Fmt.money(c.money))], [("Invest","investDo"),("Never mind","cancel")], range: ("Amount", 1, c.money, max(1, c.money / 10)))
        case "investDo":
            let n = min(c.money, max(0, value))
            if n < 1 { return bizNo("Choose an amount.") }
            c.money -= n; b.capital += n; b.invest += n; b.paidIn = (b.paidIn ?? 0) + n; save(); return bizDone("Invested", "You put \(Fmt.money(n)) into \(b.name).")
        case "payroll":
            let opts = Game.bizComp.map { "\($0.0) · \(Fmt.money(jsRound(Double(cost) * 0.03 * $0.1))) each" }
            return bizAsk("Payroll", "Set what you pay. Better pay lifts morale each year.", [("Employees", "\(bizHeads(b))"), ("Wage each now", Fmt.money(bizWage(b))), ("Annual payroll", Fmt.money(bizPayroll(b))), ("Company capital", Fmt.money(b.capital))], [("Save","payrollDo"),("Never mind","cancel")], options: ("Compensation", opts, b.comp))
        case "payrollDo":
            let k = max(0, min(4, value)), delta = k - b.comp
            b.comp = k
            for j in b.staff.indices { b.staff[j].morale = clamp(b.staff[j].morale + delta * 7) }
            save(); return bizDone("Payroll saved", "Compensation is now \(Game.bizComp[k].0.lowercased()). Annual payroll: \(Fmt.money(bizPayroll(b))).")
        case "team":
            let opts = Game.bizTeam.map { "\($0.0) · \(Fmt.money(bizPx($0.1) * bizHeads(b)))" }
            return bizAsk("Team building", "Treat the whole crew. The company pays per person.", [("Employees", "\(bizHeads(b))")], [("Book it","teamDo"),("Never mind","cancel")], options: ("Pick your activity", opts, 0))
        case "teamDo":
            let k = max(0, min(Game.bizTeam.count - 1, value)), (name, each) = Game.bizTeam[k], price = bizPx(each) * bizHeads(b)
            if b.capital < price { return bizNo("The company can't afford it.") }
            if !once("team") { return bizNo("One outing a year is enough.") }
            b.capital -= price
            let hurt = each >= 650 && !b.staff.isEmpty && ch(0.08)
            let lift = jsRound(5 + min(14.0, Double(each) / 60)) + ri(-3,3)
            for j in b.staff.indices { b.staff[j].morale = clamp(b.staff[j].morale + (hurt ? -8 : lift)) }
            if !hurt { add("mood", 3); add("stress", -3) }
            save(); return bizDone(name, hurt ? "\((pick(b.staff)?.name) ?? "Someone") got hurt on the outing. Morale took a hit." : "The crew had a great time. Morale +\(lift).")
        case "market", "marketDo":
            // Campaign 4 is you, 5 is the production you're filming.
            let proj: String? = c.actor?.show != nil && (c.actor?.film == nil || projFocus != "film") ? c.actor?.show?.title : c.actor?.film?.title
            let codes = [0,1,2,3] + (fame >= 30 ? [4] : []) + (proj != nil ? [5] : [])
            if op == "market" {
                let list = codes.map { k -> String in
                    k == 5 ? "Put it in \(proj ?? "") · \(Fmt.money(jsRound(Double(cost) * 0.03)))" : k == 4 ? "Be the face yourself · \(Fmt.money(jsRound(Double(cost) * 0.01)))" : "\(Game.bizAds[k].0) · \(Fmt.money(jsRound(Double(cost) * Game.bizAds[k].1)))"
                }
                return bizAsk("Marketing", "Get your name out there. Brand fades every year.", [("Company capital", Fmt.money(b.capital))], [("Run the campaign","marketDo"),("Never mind","cancel")], meters: [("Brand", max(0, b.brand ?? 0))], options: ("Campaign", list, 0))
            }
            let k = codes[max(0, min(codes.count - 1, value))]
            let ad: (String, Double, Int) = k == 5 ? ("a spot in " + (proj ?? ""), 0.03, 15) : k == 4 ? ("your own face", 0.01, jsRound(Double(fame) / 3)) : Game.bizAds[k]
            let price = jsRound(Double(cost) * ad.1)
            if b.capital < price { return bizNo("The company can't afford it.") }
            if !once("ad") { return bizNo("One big campaign a year.") }
            b.capital -= price
            let gain = max(1, ad.2 + ri(-4,4)); bizBrand(&b, Double(gain)); save()
            if k == 5 {
                if let x = c.actor?.show, x.title == proj { c.actor?.show?.pop = clamp(x.pop + 4) }
                else if let x = c.actor?.film { c.actor?.film?.pop = clamp((x.pop ?? x.score) + 4) }
            }
            return bizDone("Campaign launched", "Brand +\(gain) with " + (k == 5 ? ad.0 + ". The film got a boost too" : ad.0.lowercased()) + ".")
        case "loan":
            let owed = b.loan ?? 0, room = max(0, jsRound(Double(bizValue(b) + owed) * 0.5) - owed)
            var buttons: [(String,String)] = []
            if room >= 1 { buttons.append(("Borrow","loanDo")) }
            if owed > 0 { buttons.append(("Repay what you can","loanPay")) }
            buttons.append(("Back","cancel"))
            return bizAsk("Company loan", "The bank lends to the company at 9% a year.", [("Owed now", Fmt.money(owed)), ("Company capital", Fmt.money(b.capital)), ("Can borrow", Fmt.money(room))], buttons, range: room >= 1 ? ("Amount", 1, room, max(1, room / 2)) : nil)
        case "loanDo":
            let owed = b.loan ?? 0, n = min(max(0, jsRound(Double(bizValue(b) + owed) * 0.5) - owed), max(0, value))
            if n < 1 { return bizNo("The bank won't lend more.") }
            if !once("loan") { return bizNo("One company loan a year.") }
            b.loan = owed + n; b.capital += n; save(); return bizDone("Loan approved", "\(Fmt.money(n)) added to company capital.")
        case "loanPay":
            let n = min(b.loan ?? 0, max(0, b.capital))
            if n < 1 { return bizNo("There's no spare capital to repay with.") }
            b.loan = (b.loan ?? 0) - n; b.capital -= n; save(); return bizDone("Loan payment", "You repaid \(Fmt.money(n)). \(Fmt.money(b.loan ?? 0)) left.")
        case "raiseCap":
            if b.pub != nil { return bizNo("Public companies issue shares instead.") }
            if b.years < 1 { return bizNo("Investors want to see a year of results first.") }
            if b.stake <= 40 { return bizNo("You've sold as much as you safely can.") }
            if !once("raise") { return bizNo("One pitch a year.") }
            if !ch(min(0.9, 0.35 + Double(b.perf) / 200 + (b.net > 0 ? 0.2 : 0) + Double(c.st.charm - 50) / 300 - (c.record > 0 ? 0.1 : 0))) { return bizNo("The investors passed this year.") }
            let pct = ri(10,25), who = pickS(Game.bizFunds)
            let amt = jsRound(max(Double(cost) * 0.3, Double(bizValue(b))) * Double(pct) / Double(100 - pct) * Double(ri(80,130)) / 100)
            bizDraftDeal = (pct, amt, who)
            return bizAsk("Investor offer", "\(who) wants to buy in.", [("Money into the company", Fmt.money(amt)), ("Their stake", "\(pct)%"), ("You'd keep", "\(jsRound(b.stake * (1 - Double(pct) / 100)))%")], [("Take the deal","dealDo"),("Turn it down","cancel")])
        case "dealDo":
            guard let d = bizDraftDeal else { return bizNo("That offer has expired.") }
            bizDraftDeal = nil; bizDilute(&b, Double(d.0), d.2); b.capital += d.1; b.salary = min(b.salary, bizPayCap(b)); save()
            return bizDone("Deal done", "\(d.2) now owns \(d.0)% of \(b.name).")
        case "ipo":
            if let stop = bizIpoStop(b) { return bizNo(stop) }
            return bizAsk("Go public", "Sell new shares on the stock market. Underwriters take 7%.", [("Company value", Fmt.money(bizValue(b))), ("You own", "\(jsRound(b.stake))%")], [("File the IPO","ipoDo"),("Not yet","cancel")], meters: [("Market appetite", bizMood())], options: ("Shares to sell", [15,25,35,50].map { "\($0)% of the company" }, 1))
        case "ipoDo":
            if let stop = bizIpoStop(b) { return bizNo(stop) }
            let f = [15,25,35,50][max(0, min(3, value))], mood = bizMood()
            let pre = jsRound(Double(bizValue(b)) * (0.9 + Double(mood) / 100 * 0.4)), raised = jsRound(Double(pre) * Double(f) / Double(100 - f)), shares = 1_000_000.0
            bizDilute(&b, Double(f), "Public shareholders"); b.capital += jsRound(Double(raised) * 0.93)
            let offer = Double(pre + raised) / shares, pop = jsRound(Double(mood - 50) / 2 + Double(ri(-10,15)))
            b.pub = BizPublic(shares: shares, price: offer * (1 + Double(pop) / 100), change: pop, conf: 65, payout: 0, hist: [Double(jsRound(offer * 100)) / 100], year: c.age)
            b.salary = min(b.salary, bizPayCap(b)); save()
            write("\(b.name) went public.")
            return bizDone("Opening bell", "You raised \(Fmt.money(raised)) at \(bizSharePrice(offer)) a share. The first day closed \(pop >= 0 ? "up" : "down") \(abs(pop))%.")
        case "holders":
            var rows: [(String,String)] = [("You", "\(jsRound(b.stake))% · \(Fmt.money(bizStake(b)))")]
            rows += (b.holders ?? []).sorted { $0.pct > $1.pct }.prefix(4).map { ($0.name, "\(jsRound($0.pct))%") }
            if let p = b.pub { rows.append(("Last 4 prices", p.hist.suffix(4).map { bizSharePrice($0) }.joined(separator: ", "))) }
            return bizAsk("Shareholders", b.pub != nil ? "Who owns \(b.name), and how they feel." : "Who owns \(b.name).", rows, [("Back","cancel")], meters: b.pub.map { [("Confidence", $0.conf)] } ?? [])
        case "stock":
            guard let p = b.pub else { return bizNo("The company isn't public.") }
            return bizAsk("\(b.name) stock", p.change >= 0 ? "Up \(p.change)% last time." : "Down \(-p.change)% last time.", [("Share price", bizSharePrice(p.price)), ("Market value", Fmt.money(bizCapValue(b))), ("Your stake", "\(jsRound(b.stake))% · \(Fmt.money(bizStake(b)))"), ("Dividend", "\(p.payout)% of profit")], [("Back","cancel")], meters: [("Market appetite", bizMood())])
        case "meeting","meetingDo","divs","divsDo","sellShares","sellSharesDo","buyShares","buySharesDo","buyback","buybackDo","issue","issueDo","private","privateDo","resign","resignDo":
            guard var P = b.pub else { return bizNo("The company isn't public.") }
            let cap = Double(bizCapValue(b)), sizes = [1,5,10], free = 100 - b.stake, pct = sizes[max(0, min(2, value))], locked = c.age - P.year < 1
            func pctForm(_ f: Double) -> (String,[String],Int) { ("How much", sizes.map { "\($0)% of the company · \(Fmt.money(jsRound(cap * Double($0) / 100 * f)))" }, 0) }
            func fix(_ own: Double) { let before = 100 - b.stake, after = 100 - own; b.holders = (b.holders ?? []).map { BizHolder(name: $0.name, pct: before > 0 ? $0.pct * after / before : 0) }; b.own = own }
            func commit() { b.pub = P; save() }
            let target = Double(max(jsRound(Double(cost) * 0.05), b.net))
            let buyout = jsRound(cap * free / 100 * 1.3)
            switch op {
            case "meeting":
                if yrCount("bizmeet") > 0 { return bizNo("You've held this year's meeting.") }
                return bizAsk("Shareholder meeting", "Tell them what profit to expect next year. Beat it and the stock jumps. Miss it and they turn on you.", [("Last year's profit", Fmt.money(max(0, b.net)))], [("Make the forecast","meetingDo"),("Skip it","cancel")], meters: [("Confidence", P.conf)], options: ("Forecast", Game.bizGuides.map { "\($0.0) · \(Fmt.money(jsRound(target * $0.1)))" }, 1))
            case "meetingDo":
                if !once("meet") { return bizNo("You've held this year's meeting.") }
                let k = max(0, min(2, value)); P.guide = k; P.target = jsRound(target * Game.bizGuides[k].1); commit()
                return bizDone("Meeting held", "You forecast \(Fmt.money(P.target)) in profit next year.")
            case "divs":
                return bizAsk("Dividends", "Share profits with owners, or keep the cash to grow.", [("Now", "\(P.payout)% of profit")], [("Set policy","divsDo"),("Never mind","cancel")], options: ("Pay out", ["No dividend","10% of profit","25% of profit","50% of profit"], [0,10,25,50].firstIndex(of: P.payout) ?? 0))
            case "divsDo":
                P.payout = [0,10,25,50][max(0, min(3, value))]; commit()
                return bizDone("Dividend set", P.payout > 0 ? "You'll pay out \(P.payout)% of profit." : "No dividend. All profit stays in the company.")
            case "sellShares":
                if locked { return bizNo("Your shares are locked up for a year after the IPO.") }
                return bizAsk("Sell your shares", "Cash out part of your stake. Big sales push the price down.", [("You own", "\(jsRound(b.stake))%"), ("Share price", bizSharePrice(P.price))], [("Sell","sellSharesDo"),("Never mind","cancel")], options: pctForm(1))
            case "sellSharesDo":
                if locked { return bizNo("Your shares are locked up.") }
                if b.stake < Double(pct) { return bizNo("You don't own that much.") }
                if yrCount("bizbuysh") > 0 { return bizNo("You bought shares this year. Wait until next year to sell.") }
                if !once("sellsh") { return bizNo("One sale a year.") }
                let n = jsRound(cap * Double(pct) / 100)
                b.own = b.stake - Double(pct)
                var list = b.holders ?? []
                if let j = list.firstIndex(where: { $0.name == "Public shareholders" }) { list[j].pct += Double(pct) } else { list.append(.init(name: "Public shareholders", pct: Double(pct))) }
                b.holders = list; c.money += n; P.price *= 1 - Double(pct) / 200; P.conf = clamp(P.conf - pct); commit()
                return bizDone("Shares sold", "You sold \(pct)% for \(Fmt.money(n)).")
            case "buyShares":
                if free < 1 { return bizNo("You already own it all.") }
                return bizAsk("Buy shares", "Buy more of your own company with your own money.", [("You own", "\(jsRound(b.stake))%"), ("Your cash", Fmt.money(c.money))], [("Buy","buySharesDo"),("Never mind","cancel")], options: pctForm(1.02))
            case "buySharesDo":
                let k = min(Double(pct), free), n = jsRound(cap * k / 100 * 1.02)
                if k <= 0 { return bizNo("Nothing left to buy.") }
                if c.money < n { return bizNo("You need \(Fmt.money(n)).") }
                if yrCount("bizsellsh") > 0 { return bizNo("You sold shares this year. Wait until next year to buy.") }
                if !once("buysh") { return bizNo("One purchase a year.") }
                c.money -= n; fix(b.stake + k); P.price *= 1 + k / 300; P.conf = clamp(P.conf + jsRound(k)); commit()
                return bizDone("Shares bought", "You bought \(jsRound(k))% for \(Fmt.money(n)).")
            case "buyback":
                if free < 5 { return bizNo("Too few shares are left outside your hands.") }
                return bizAsk("Share buyback", "The company buys back 5% of its shares, so everyone left owns more.", [("Cost", Fmt.money(jsRound(cap * 0.05 * 1.05))), ("Company capital", Fmt.money(b.capital))], [("Buy them back","buybackDo"),("Never mind","cancel")])
            case "buybackDo":
                let n = jsRound(cap * 0.05 * 1.05)
                if free < 5 { return bizNo("Too few shares are left.") }
                if b.capital < n { return bizNo("The company can't afford it.") }
                if !once("buyback") { return bizNo("One buyback a year.") }
                b.capital -= n; fix(min(100, b.stake / 0.95)); P.shares *= 0.95; P.price *= 1.03; P.conf = clamp(P.conf + 5); commit()
                return bizDone("Buyback complete", "The company retired 5% of its shares.")
            case "issue":
                return bizAsk("Issue new shares", "Raise cash by creating 10% more shares. Your slice gets smaller.", [("Cash raised", Fmt.money(jsRound(cap * 0.1 * 0.93))), ("You'd keep", "\(jsRound(b.stake / 1.1))%")], [("Issue them","issueDo"),("Never mind","cancel")])
            case "issueDo":
                if !once("issue") { return bizNo("One offering a year.") }
                let n = jsRound(cap * 0.1 * 0.93); bizDilute(&b, 100.0 / 11, "Public shareholders"); b.capital += n; P.shares *= 1.1; P.price *= 0.96; P.conf = clamp(P.conf - 8); commit()
                return bizDone("Shares issued", "\(Fmt.money(n)) raised for the company.")
            case "private":
                return bizAsk("Take it private", "Buy out every other shareholder at a 30% premium.", [("Cost to you", Fmt.money(buyout)), ("Your cash", Fmt.money(c.money))], [("Buy them out","privateDo"),("Never mind","cancel")])
            case "privateDo":
                if c.money < buyout { return bizNo("You need \(Fmt.money(buyout)).") }
                c.money -= buyout; b.own = 100; b.holders = []; b.pub = nil; save()
                return bizDone("Private again", "\(b.name) is all yours.")
            case "resign":
                if locked { return bizNo("You can't leave during the first year after the IPO.") }
                return bizAsk("Step down", "Leave as CEO and sell your shares on the way out, at 10% under the market.", [("You'd receive", Fmt.money(jsRound(Double(bizStake(b)) * 0.9)))], [("Step down","resignDo"),("Stay","cancel")])
            default:
                if locked { return bizNo("Not yet.") }
                let n = bizExit(jsRound(cap * 0.9), "You stepped down from \(b.name).")
                return bizDone("Stepped down", "You walked away with \(Fmt.money(n)).")
            }
        case "valuation":
            return bizAsk("How are we doing?", "A fair market value for your company.", [("Valuation", Fmt.money(bizValue(b))), ("Company", "\(b.name) (\(i.name))"), ("Total investment", Fmt.money(b.invest))], [("Back","cancel")])
        case "sell":
            if b.pub != nil { return bizNo("A public company is sold through its shares.") }
            if b.years < 1 { return bizNo("Buyers want to see a full year under your ownership first.") }
            if yrCount("bizsell") > 0 { return bizNo("No buyers will bid again this year.") }
            let offer = jsRound(Double(bizValue(b)) * Double(ri(80,115)) / 100 * b.stake / 100)
            yrBump("bizsell"); bizDraftOffer = offer
            return bizAsk("A buyer's offer", "Sell \(b.name)? This ends your time as CEO.", [("Offer", Fmt.money(offer)), ("You invested", Fmt.money(b.invest))], [("Sell the company","sellDo"),("Keep it","cancel")])
        case "sellDo":
            guard let n = bizDraftOffer else { return bizNo("That offer has expired.") }
            bizDraftOffer = nil; c.money += n; add("mood", n > b.invest ? 8 : -4); add("stress", -6); bizGone("sold"); return bizDone("Sold", "You sold \(b.name) for \(Fmt.money(n)).")
        case "newProduct":
            let fee = jsRound(Double(cost) * 0.05 * Double(max(1, b.products.count - 1)))
            return bizAsk("New product", "Develop something new.", [("Development cost", Fmt.money(fee)), ("Company capital", Fmt.money(b.capital))], [("Develop it","newDo"),("Never mind","cancel")], options: ("Product", i.types, 0))
        case "newDo":
            let fee = jsRound(Double(cost) * 0.05 * Double(max(1, b.products.count - 1))), t = i.types[max(0, min(i.types.count - 1, value))]
            if b.capital < fee { return bizNo("The company can't afford it.") }
            b.capital -= fee
            var used = Set(b.products.map { $0.name })
            var p = bizProduct(t, &used)
            b.products.append(p)
            p.units = jsRound(Double(bizDemandUnits(b, p)) * 0.9); b.products[b.products.count - 1] = p
            save(); return bizDone("Launched", "\(p.name) is on the shelves.")
        case "hire":
            if b.staff.count >= bizCore(b) * 6 { return bizNo("There's no room for more staff.") }
            var x = bizStaff(b.ind, 1)[0]; x.role = pickS(i.roles); bizDraftHire = x
            return bizAsk("Candidate", "\(x.name) wants to work as a \(x.role).", [("Wage", Fmt.money(bizWage(b)) + " a year")], [("Hire","hireDo"),("Look again","hire"),("Never mind","cancel")], meters: [("Competence", x.skill)])
        case "hireDo":
            guard let x = bizDraftHire, b.staff.count < bizCore(b) * 6 else { return bizNo("That candidate is gone.") }
            bizDraftHire = nil; b.staff.append(x); save(); return bizDone("Hired", "\(x.name) joined \(b.name).")
        case "fireDo":
            guard let x = b.staff.first(where: { $0.id == arg }) else { return bizNo("They've already left.") }
            b.capital -= jsRound(Double(bizWage(b)) * 0.15); b.staff.removeAll { $0.id == arg }
            for j in b.staff.indices { b.staff[j].morale = clamp(b.staff[j].morale - ri(2,6)) }
            save(); add("karma", -2); add("mood", -2); if let k = x.kin { closer(k, -25) }
            return bizDone("Let go", "You fired \(x.name).")
        default: break
        }
        // Products
        if let k = b.products.firstIndex(where: { $0.id == arg }) {
            var p = b.products[k]
            func keep() { b.products[k] = p; save() }
            switch op {
            case "rating":
                return bizAsk(p.name, p.type, [("Price", bizUnit(p.price)), ("Made a year", "\(p.units)"), ("Demand at this price", "\(bizDemandUnits(b, p))"), ("Annual sales", Fmt.money(p.sales))], [("Back","cancel")], meters: p.rating.map { [("Customer rating", $0)] } ?? [])
            case "supplier":
                if yrCount("bizsup" + p.id) >= 3 { return bizNo("No more candidates this year.") }
                yrBump("bizsup" + p.id)
                let n = bizSupplier(p.type); bizDraftSupplier = (p.id, n)
                return bizAsk("New supplier", "You found a new supplier candidate.", [("New", "\(n.name) (\(bizUnit(n.cost))/unit)"), ("Current", "\(p.sup.name) (\(bizUnit(p.sup.cost))/unit)"), ("Product", p.name)], [("Sign with them","supDo|"+p.id),("Look for another","supplier|"+p.id),("Never mind","cancel")], meters: [("New quality", n.q), ("Current quality", p.sup.q)])
            case "supDo":
                guard let d = bizDraftSupplier, d.0 == p.id else { return bizNo("That candidate is gone.") }
                p.sup = d.1; bizDraftSupplier = nil; keep(); return bizDone("Contract signed", "\(p.sup.name) now supplies \(p.name).")
            case "plan":
                let want = bizDemandUnits(b, p), base = bizBasePrice(p.type)
                let mults = [0.5,0.75,0.9,1,1.1,1.25,1.5,2], prices = [0.7,0.85,1,1.15,1.3,1.6]
                let share = Double(p.units) / Double(max(1, want)), near = mults.indices.min { abs(mults[$0] - share) < abs(mults[$1] - share) } ?? 3
                let units = mults.map { "\(jsRound($0 * 100))% of demand" }
                let tags = prices.map { bizUnit(Double(jsRound(base * $0 * 100)) / 100) + ($0 == 1 ? " (typical)" : $0 >= 1.3 ? " (hurts brand)" : $0 < 1 ? " (helps brand)" : "") }
                let now = prices.indices.min { abs(base * prices[$0] - p.price) < abs(base * prices[$1] - p.price) } ?? 2
                return bizAsk("Production plan", "A lower price means more demand. Make too many and you eat the cost.", [("You make now", "\(p.units) a year"), ("Demand at this price", "\(want) a year"), ("Unit cost", bizUnit(p.sup.cost))], [("Save","planDo|"+p.id),("Never mind","cancel")], options: ("Make", units, near), options2: ("Price", tags, now))
            case "planDo":
                // value = units choice + 100 * price choice
                let base = bizBasePrice(p.type)
                let mults = [0.5,0.75,0.9,1,1.1,1.25,1.5,2], prices = [0.7,0.85,1,1.15,1.3,1.6]
                p.price = Double(jsRound(base * prices[max(0, min(prices.count - 1, value / 100))] * 100)) / 100
                p.units = jsRound(Double(bizDemandUnits(b, p)) * mults[max(0, min(mults.count - 1, value % 100))])
                keep(); return bizDone("Plan saved", "\(p.name): \(p.units) units a year at \(bizUnit(p.price)).")
            case "rebrand":
                let names = Game.bizBrands.map { "\($0) \(p.type)" }.filter { n in !b.products.contains { $0.name == n } }.prefix(6)
                bizDraftNames = Array(names)
                return bizAsk("Rebrand", "A new name for \(p.name).", [("Cost", Fmt.money(jsRound(Double(cost) * 0.01)))], [("Rebrand","rebrandDo|"+p.id),("Never mind","cancel")], options: ("New name", bizDraftNames, 0))
            case "rebrandDo":
                let fee = jsRound(Double(cost) * 0.01)
                if b.capital < fee { return bizNo("The company can't afford it.") }
                if !once("rb" + p.id) { return bizNo("Once a year is plenty.") }
                b.capital -= fee
                let old = p.name
                if bizDraftNames.indices.contains(value) { p.name = bizDraftNames[value] }
                let gain = (b.brand ?? 0) < 0 ? 12 : 4; bizBrand(&b, Double(gain))
                keep(); return bizDone("Rebranded", "\(old) is now \(p.name). Brand +\(gain).")
            case "retire":
                return bizAsk("Retire product", "Stop making \(p.name)?", [("Last year's sales", Fmt.money(p.sales))], [("Retire it","retireDo|"+p.id),("Keep it","cancel")])
            case "retireDo":
                if b.products.count < 2 { return bizNo("A company needs at least one product.") }
                b.products.remove(at: k); save(); return bizDone("Retired", "\(p.name) is off the shelves.")
            default: break
            }
        }
        // Employees
        if op.hasPrefix("emp_"), let k = b.staff.firstIndex(where: { $0.id == arg }) {
            var w = b.staff[k]
            let kind = String(op.dropFirst(4)), wage = bizWage(b)
            if kind != "fire" && !once("e" + kind + w.id) { return bizNo("You've already done that this year.") }
            func keep() { b.staff[k] = w; save() }
            switch kind {
            case "compliment": add("karma", 1); w.morale = clamp(w.morale + ri(3,9)); keep(); return bizDone("Compliment", "You told \(w.name) their work matters.")
            case "recognize":
                w.morale = clamp(w.morale + ri(6,12)); b.staff[k] = w
                for j in b.staff.indices where j != k && ch(0.2) { b.staff[j].morale = clamp(b.staff[j].morale - 3) }
                save(); return bizDone("Recognized", "You named \(w.name) employee of the year.")
            case "bonus":
                let n = jsRound(Double(wage) * 0.1)
                if b.capital < n { return bizNo("The company can't afford it.") }
                b.capital -= n; w.morale = clamp(w.morale + ri(12,22)); keep(); return bizDone("Bonus", "You gave \(w.name) a \(Fmt.money(n)) bonus.")
            case "warn": w.morale = clamp(w.morale - ri(4,10)); w.skill = clamp(w.skill + ri(2,7)); keep(); return bizDone("Warning", "You put \(w.name) on notice.")
            case "yell":
                add("karma", -2); add("stress", -2)
                w.morale = clamp(w.morale - ri(12,25)); let up = ri(4,10); w.skill = clamp(w.skill + up)
                if ch(0.08) { let n = jsRound(Double(wage) * 0.5); b.capital -= n; keep(); return bizDone("Complaint", "\(w.name) filed a complaint about your shouting. It cost \(Fmt.money(n)) to settle.") }
                keep(); return bizDone("Yelling", "You shouted at \(w.name). The room went quiet. Competence +\(up).")
            case "spy":
                add("karma", -2)
                if ch(0.15) { let n = jsRound(Double(wage * ri(2,8)) / 10); b.capital += n; w.morale = clamp(w.morale - 20); keep(); return bizDone("Caught", "\(w.name) was skimming. You recovered \(Fmt.money(n)).") }
                if ch(0.3) { w.morale = clamp(w.morale - 12); keep(); return bizDone("Noticed", "\(w.name) caught you snooping and isn't happy.") }
                return bizDone("Nothing", "You watched \(w.name) all week. Just ordinary work.")
            case "fire":
                return bizAsk("Fire \(w.name)?", "Severance comes out of company money.", [("Severance", Fmt.money(jsRound(Double(wage) * 0.15)))], [("Fire them","fireDo|"+w.id),("Never mind","cancel")])
            default: break
            }
        }
        return bizNo("That isn't available.")
    }
}
