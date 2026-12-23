import Foundation

// Business career: start or buy a company and run it as CEO. Mirrors the business section of web/src/work.js.

public struct BizSupplier: Codable, Equatable { public var name: String, q: Int, cost: Double }
public struct BizProduct: Codable, Equatable, Identifiable {
    public var id: String, name: String, type: String, price: Double, sup: BizSupplier
    public var units = 0, sales = 0
    public var rating: Int? = nil
    public var short: Bool? = nil, left: Int? = nil
}
public struct BizWorker: Codable, Equatable, Identifiable { public var id: String, name: String, role: String, morale: Int, skill: Int }
public struct BizReport: Codable, Equatable { public var age: Int, rev: Int, cogs: Int, payroll: Int, rent: Int, salary: Int, tax: Int, net: Int }
public struct Business: Codable, Equatable {
    public var ind: String, name: String, locs: Int, capital: Int, invest: Int
    public var salary = 0, perf = 40, comp = 2, years = 0, net = 0, rev = 0
    public var track: Int? = nil
    public var reports: [BizReport] = []
    public var staff: [BizWorker] = []
    public var products: [BizProduct] = []
}
public struct BizListing: Codable, Equatable, Identifiable { public var id: Int, ind: String, name: String, locs: Int, net: Int, rev: Int, price: Int, capital: Int, sold: Bool }
public struct BizMarket: Codable, Equatable { public var age: Int, who: String, d: [String: Int], c: [String: Int], sale: [BizListing] }

public struct BizIndustry: Identifiable {
    public let id: String, name: String, icon: String, cost: Int, place: String, roles: [String], types: [String]
}

extension Game {
    public static let bizIndustries: [BizIndustry] = [
        .init(id:"foodtruck",name:"Food Truck",icon:"car",cost:90000,place:"truck",roles:["Cook","Cashier","Driver"],types:["Tacos","Burgers","Loaded Fries"]),
        .init(id:"gift",name:"Gift Shop",icon:"gift",cost:150000,place:"shop",roles:["Clerk","Wrapper","Buyer"],types:["Candles","Keepsakes","Greeting Cards"]),
        .init(id:"health",name:"Health Food Store",icon:"leaf",cost:320000,place:"store",roles:["Stocker","Cashier","Nutrition Guide"],types:["Smoothies","Granola","Vitamins"]),
        .init(id:"cannabis",name:"Cannabis Dispensary",icon:"leaf",cost:450000,place:"dispensary",roles:["Budtender","Grower","Trimmer"],types:["Gummies","Brownies","Pre-rolls"]),
        .init(id:"brewery",name:"Brewery",icon:"cup",cost:600000,place:"brewery",roles:["Brewer","Bartender","Bottler"],types:["Lager","Pale Ale","Cider"]),
        .init(id:"coffee",name:"Coffee House",icon:"cup",cost:380000,place:"cafe",roles:["Barista","Baker","Cashier"],types:["Espresso","Cold Brew","Pastries"]),
        .init(id:"lingerie",name:"Lingerie Boutique",icon:"bag",cost:420000,place:"boutique",roles:["Stylist","Cashier","Tailor"],types:["Robes","Sleepwear","Intimates Set"]),
        .init(id:"novelty",name:"Novelty Shop",icon:"party",cost:250000,place:"shop",roles:["Clerk","Demonstrator","Buyer"],types:["Prank Kit","Party Hats","Magic Set"]),
        .init(id:"pets",name:"Pet Supply",icon:"paw",cost:700000,place:"store",roles:["Groomer","Clerk","Stocker"],types:["Kibble","Chew Toys","Pet Beds"]),
        .init(id:"sports",name:"Sporting Goods",icon:"run",cost:850000,place:"store",roles:["Fitter","Clerk","Buyer"],types:["Rackets","Running Shoes","Yoga Mats"]),
        .init(id:"music",name:"Music Store",icon:"music",cost:950000,place:"store",roles:["Luthier","Clerk","Teacher"],types:["Guitars","Keyboards","Drum Kits"]),
        .init(id:"jewelry",name:"Jeweler",icon:"ring",cost:1600000,place:"showroom",roles:["Goldsmith","Sales Associate","Appraiser"],types:["Rings","Watches","Necklaces"]),
        .init(id:"kitchen",name:"Kitchenware",icon:"wrench",cost:2200000,place:"warehouse",roles:["Designer","Packer","Sales Rep"],types:["Skillets","Blenders","Knife Sets"]),
        .init(id:"robotics",name:"Robotics",icon:"bolt",cost:9000000,place:"lab",roles:["Engineer","Assembler","Programmer"],types:["Home Helper","Delivery Bot","Robot Arm"])
    ]
    static let bizPrices: [String: Int] = ["Tacos":12,"Burgers":11,"Loaded Fries":8,"Candles":18,"Keepsakes":25,"Greeting Cards":6,"Smoothies":9,"Granola":8,"Vitamins":22,"Gummies":28,"Brownies":12,"Pre-rolls":15,"Lager":8,"Pale Ale":9,"Cider":8,"Espresso":5,"Cold Brew":6,"Pastries":5,"Robes":60,"Sleepwear":45,"Intimates Set":70,"Prank Kit":14,"Party Hats":7,"Magic Set":30,"Kibble":35,"Chew Toys":12,"Pet Beds":55,"Rackets":90,"Running Shoes":110,"Yoga Mats":30,"Guitars":450,"Keyboards":380,"Drum Kits":700,"Rings":900,"Watches":600,"Necklaces":700,"Skillets":60,"Blenders":90,"Knife Sets":130,"Home Helper":4000,"Delivery Bot":6500,"Robot Arm":9000]
    static let bizComp: [(String, Double)] = [("Very low",0.7),("Low",0.85),("Average",1),("Good",1.2),("Excellent",1.45)]
    static let bizTeam: [(String, Int)] = [("Pizza night",60),("Bowling",90),("Comedy club",130),("Baseball game",180),("Escape room",220),("Go-karts",300),("Skydiving",650),("Weekend retreat",1400)]
    static let bizBrands = "Original Classic Daydream Midnight Sunrise Deluxe Homestyle Signature Big-Time Little".components(separatedBy: " ")

    public func bizInd(_ id: String) -> BizIndustry { Game.bizIndustries.first { $0.id == id } ?? Game.bizIndustries[0] }
    func bizName() -> String { pickS("Copper Bluebird Harbor Lucky Maple Sunny North Velvet Iron Wild Golden Juniper".components(separatedBy: " ")) + " " + pickS("Lane Yard Collective Works Supply Corner Brothers House Depot Company".components(separatedBy: " ")) }
    private func bizCost(_ ind: String) -> Int { Pr.px(bizInd(ind).cost) }
    private func bizBasePrice(_ type: String) -> Double { Double(Pr.px(Game.bizPrices[type] ?? 20)) }

    /// Demand and competition move each year and are shared by the industry list, listings and your company.
    @discardableResult public func bizMarket() -> BizMarket {
        if let m = s.bizM, m.age == c.age, m.who == c.first + c.last { return m }
        var m = BizMarket(age: c.age, who: c.first + c.last, d: [:], c: [:], sale: [])
        for i in Game.bizIndustries { m.d[i.id] = ri(8,98); m.c[i.id] = ri(10,92) }
        var pool = Game.bizIndustries
        for n in 0..<8 {
            let i = pool.remove(at: ri(0, pool.count - 1))
            let locs = pick([1,1,1,2,2,3,5]) ?? 1
            let base = Double(Pr.px(i.cost))
            let net = jsRound(base * (0.08 + Double(m.d[i.id] ?? 50) / 100 * 0.18) * Double(locs) * (Double(ri(75,125)) / 100))
            let rev = jsRound(Double(net) * (Double(ri(24,34)) / 10))
            let price = jsRound(max(base * Double(locs) * 1.1, Double(net * ri(70,90)) / 10) / 1000) * 1000
            m.sale.append(.init(id: n, ind: i.id, name: bizName(), locs: locs, net: net, rev: rev, price: price, capital: jsRound(base * 0.25 * Double(locs)), sold: false))
        }
        s.bizM = m
        return m
    }
    func bizStop() -> String? {
        if c.age < 18 { return "You must be 18 to run a company." }
        if c.prison != nil { return "You can't run a new company from prison." }
        if c.fugitive { return "Nobody will do business with a fugitive." }
        if c.biz != nil { return "You already run a company. Sell it first." }
        return nil
    }
    func bizSupplier(_ type: String) -> BizSupplier {
        let q = ri(25,98), base = bizBasePrice(type)
        let cost = Double(jsRound(base * (0.27 + Double(q) / 100 * 0.2 + Double(ri(-4,4)) / 100) * 100)) / 100
        return .init(name: pickS("Northfield Kettleman Orchard Bright&Co Palmetto Ridgeway Halvorsen Quince".components(separatedBy: " ")) + " " + pickS(["Wholesale","Supply","Makers","Trading"]), q: q, cost: cost)
    }
    func bizProduct(_ type: String, _ used: inout Set<String>) -> BizProduct {
        var brand = ""
        repeat { brand = pickS(Game.bizBrands) + " " + type } while used.contains(brand)
        used.insert(brand)
        return .init(id: uid6(), name: brand, type: type, price: bizBasePrice(type), sup: bizSupplier(type))
    }
    func bizStaff(_ ind: String, _ n: Int) -> [BizWorker] {
        (0..<n).map { k in .init(id: uid6(), name: pickS(Game.actorFirst) + " " + pickS(Game.actorLast), role: bizInd(ind).roles[k % 3], morale: ri(35,75), skill: ri(30,90)) }
    }
    public func bizWage(_ b: Business) -> Int { jsRound(Double(bizCost(b.ind)) * 0.03 * Game.bizComp[b.comp].1) }
    public func bizPayroll(_ b: Business) -> Int { bizWage(b) * b.staff.count }
    public func bizRent(_ b: Business) -> Int { jsRound(Double(bizCost(b.ind)) * 0.06) * b.locs }
    public func bizMorale(_ b: Business) -> Int { b.staff.isEmpty ? 0 : jsRound(Double(b.staff.reduce(0) { $0 + $1.morale }) / Double(b.staff.count)) }
    /// How many units a year the market will take of one product at its current price.
    public func bizDemandUnits(_ b: Business, _ p: BizProduct) -> Int {
        let m = bizMarket(), d = Double(m.d[b.ind] ?? 50), comp = Double(m.c[b.ind] ?? 50), n = Double(max(1, b.products.count))
        let market: Double = Double(bizCost(b.ind)) * 0.7 * (0.3 + d / 100 * 1.4) * (1.3 - comp / 100 * 0.6) * (1 + Double(b.locs - 1) * 0.85)
        let crew: Double = b.staff.isEmpty ? 0 : b.staff.reduce(0.0) { $0 + Double($1.skill) * 0.5 + Double($1.morale) * 0.5 } / Double(b.staff.count) / 100
        let staffed = min(1.0, Double(b.staff.count) / Double(b.locs * 4))
        let run: Double = (0.7 + crew * 0.6) * (0.35 + staffed * 0.65) * (0.85 + Double(b.perf) / 100 * 0.3) * (0.6 + Double(p.sup.q) / 100 * 0.8)
        let price = min(1.8, pow(bizBasePrice(p.type) / p.price, 2))
        return max(0, jsRound(market * pow(n, 0.25) / n * run * price / bizBasePrice(p.type)))
    }
    /// Buyers pay more for a longer track record, so flipping a new company doesn't pay.
    public func bizValue(_ b: Business?) -> Int {
        guard let b = b else { return 0 }
        let history = min(5.0, Double(b.years + (b.track ?? 0)) * 1.5)
        return max(0, jsRound(Double(b.capital) + Double(max(0, b.net)) * history + Double(bizCost(b.ind)) * Double(b.locs) * 0.3))
    }
    private func bizCreate(_ ind: String, _ name: String, _ locs: Int, _ capital: Int, _ paid: Int) {
        var used = Set<String>()
        var b = Business(ind: ind, name: name, locs: locs, capital: capital, invest: paid)
        b.perf = ri(30,55)
        b.staff = bizStaff(ind, 4 * locs)
        for t in bizInd(ind).types.prefix(2) { b.products.append(bizProduct(t, &used)) }
        for k in b.products.indices { b.products[k].units = max(1, jsRound(Double(bizDemandUnits(b, b.products[k])) * 0.9)) }
        if c.job != nil { endJob() }
        c.biz = b
    }
    func bizYear() {
        guard var b = c.biz else { return }
        bizMarket()
        var rev = 0.0, cogs = 0.0
        for k in b.products.indices {
            let p = b.products[k]
            let want = jsRound(Double(bizDemandUnits(b, p)) * Double(ri(85,115)) / 100), sold = min(p.units, want)
            b.products[k].sales = jsRound(Double(sold) * p.price)
            rev += Double(b.products[k].sales); cogs += Double(p.units) * p.sup.cost
            b.products[k].rating = clamp(Double(p.sup.q) * 0.7 + (bizBasePrice(p.type) / p.price - 1) * 40 + Double(ri(0,30)))
            b.products[k].short = want > p.units; b.products[k].left = max(0, p.units - sold)
        }
        let salary = Int(min(Double(b.salary), max(0, Double(b.capital) + rev - cogs)))
        let payroll = bizPayroll(b), rent = bizRent(b)
        let pre = jsRound(rev - cogs - Double(payroll + rent + salary)), tax = max(0, jsRound(Double(pre) * 0.2)), net = pre - tax
        b.capital += net; b.net = net + salary; b.rev = jsRound(rev); b.years += 1; c.money += salary
        b.reports.insert(.init(age: c.age, rev: jsRound(rev), cogs: jsRound(cogs), payroll: payroll, rent: rent, salary: salary, tax: tax, net: net), at: 0)
        b.reports = Array(b.reports.prefix(10))
        let drift = (b.comp - 2) * 4
        for k in b.staff.indices { b.staff[k].morale = clamp(b.staff[k].morale + drift + ri(-8,6)) }
        let quit = b.staff.filter { $0.morale < 20 && ch(0.5) }
        if !quit.isEmpty { b.staff.removeAll { w in quit.contains { $0.id == w.id } }; write(quit.map { $0.name }.joined(separator: ", ") + " quit " + b.name + ".") }
        b.perf = clamp(b.perf - (c.prison != nil ? 20 : ri(2,8)))
        write(b.name + (net >= 0 ? " made \(Fmt.money(net)) after costs" : " lost \(Fmt.money(-net))") + " this year." + (salary > 0 ? " You drew a \(Fmt.money(salary)) salary." : ""))
        c.biz = b
        if b.capital < 0 {
            if Double(b.capital) < -Double(bizCost(b.ind)) * 0.25 { c.biz = nil; write(b.name + " went bankrupt and closed its doors.") }
            else { write(b.name + " is in debt. Invest or cut costs before it goes under.") }
        }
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
    private func bizDone(_ title: String, _ msg: String) -> Result { R(msg, title: title, tone: "yes") }
    private func bizNo(_ msg: String) -> Result { Result(m: msg, ok: false, modal: Modal(kicker: "Business", title: "Not right now", body: msg, tone: "no", bars: [], money: 0)) }
    private func bizSalaryAsk(_ lead: String = "") -> Result {
        guard let b = c.biz else { return bizNo("You don't run a company.") }
        let top = max(Pr.px(20000), jsRound(Double(bizCost(b.ind)) * 0.2))
        return bizAsk("Salary", (lead.isEmpty ? "" : lead + " ") + "What will you pay yourself as CEO of \(b.name)?", [("Company capital", Fmt.money(b.capital))], [("Select salary","salaryDo")], range: ("Salary", 0, top, min(top, b.salary > 0 ? b.salary : top / 4)))
    }
    public func bizAction(_ command: String, _ value: Int = 0) -> Result { act(0) { self.biz(command, value) } }

    private func biz(_ command: String, _ value: Int) -> Result {
        let parts = command.components(separatedBy: "|"), op = parts[0], arg = parts.count > 1 ? parts[1] : ""
        let m = bizMarket()
        if op == "found" || op == "foundName" {
            let i = bizInd(arg), cost = Pr.px(i.cost)
            if let stop = bizStop() { return bizNo(stop) }
            if op == "foundName" || bizDraftName == nil { bizDraftName = bizName() }
            return bizAsk("Start a " + i.name, "Open \"\(bizDraftName ?? "")\"." + (c.job != nil ? " You'll leave your job." : ""),
                [("Startup cost", Fmt.money(cost)), ("Includes", "1 \(i.place), 4 staff, \(Fmt.money(jsRound(Double(cost) * 0.25))) capital")],
                [("Start the company","foundDo|"+i.id),("Another name","foundName|"+i.id),("Never mind","cancel")],
                meters: [("Demand", m.d[i.id] ?? 0), ("Competition", m.c[i.id] ?? 0)])
        }
        if op == "foundDo" {
            let i = bizInd(arg), cost = Pr.px(i.cost)
            if let stop = bizStop() { return bizNo(stop) }
            if c.money < cost { return bizNo("You need \(Fmt.money(cost)) to start this company.") }
            c.money -= cost
            let name = bizDraftName ?? bizName(); bizDraftName = nil
            bizCreate(i.id, name, 1, jsRound(Double(cost) * 0.25), cost)
            write("You opened \(name), a \(i.name).")
            return bizSalaryAsk("You opened \(name)!")
        }
        if op == "buyView" || op == "buy" {
            guard let k = m.sale.firstIndex(where: { $0.id == Int(arg) }), !m.sale[k].sold else { return bizNo("That company is no longer for sale.") }
            let L = m.sale[k], i = bizInd(L.ind)
            if let stop = bizStop() { return bizNo(stop) }
            if op == "buyView" {
                return bizAsk(L.name, i.name + " business." + (c.job != nil ? " You'll leave your job." : ""),
                    [("Price", Fmt.money(L.price)), ("Revenue / Net", Fmt.money(L.rev) + " / " + Fmt.money(L.net)), ("Profit margin", "\(jsRound(Double(L.net) / Double(max(1, L.rev)) * 100))%"), ("Company capital", Fmt.money(L.capital)), ("Staff / \(i.place)s", "\(L.locs * 4) / \(L.locs)")],
                    [("Make an offer","buy|\(L.id)"),("Never mind","cancel")], meters: [("Demand", m.d[i.id] ?? 0), ("Competition", m.c[i.id] ?? 0)],
                    range: ("Offer", jsRound(Double(L.price) * 0.7), L.price, L.price))
            }
            let offer = min(L.price, max(0, value > 0 ? value : L.price))
            if c.money < offer { return bizNo("You don't have \(Fmt.money(offer)).") }
            if yrCount("bizbid\(L.id)") > 0 { return bizNo("The owner won't hear another offer this year.") }
            yrBump("bizbid\(L.id)")
            if !ch(pow(max(0, Double(offer) / Double(L.price) - 0.68) / 0.32, 0.8)) { return bizNo("The owner of \(L.name) turned down your offer of \(Fmt.money(offer)).") }
            c.money -= offer; s.bizM?.sale[k].sold = true
            bizCreate(L.ind, L.name, L.locs, L.capital, offer)
            c.biz?.net = L.net; c.biz?.rev = L.rev; c.biz?.track = 4
            write("You bought \(L.name) for \(Fmt.money(offer)).")
            return bizSalaryAsk("Your offer was accepted! You bought \(L.name) for \(Fmt.money(offer)).")
        }
        guard var b = c.biz else { return bizNo("You don't run a company.") }
        if c.prison != nil { return bizNo("You can't run the company from a cell.") }
        let i = bizInd(b.ind), cost = Pr.px(i.cost)
        func once(_ k: String) -> Bool { if yrCount("biz" + k) > 0 { return false }; yrBump("biz" + k); return true }
        func save() { c.biz = b }
        let consultFee = max(Pr.px(2500), jsRound(Double(cost) * 0.02))
        switch op {
        case "salary": return bizSalaryAsk()
        case "salaryDo":
            b.salary = max(0, value); save(); return bizDone("Salary set", "You'll pay yourself \(Fmt.money(b.salary)) a year from company money.")
        case "me":
            return bizAsk("CEO", "\(b.name) (\(i.name))", [("Years in position", b.years > 0 ? "\(b.years)" : "<1"), ("Salary", Fmt.money(b.salary)), ("Total investment", Fmt.money(b.invest))], [("Put in extra hours","work"),("Back","cancel")], meters: [("Your performance", b.perf)])
        case "work":
            if !once("work") { return bizNo("You've already pushed hard this year.") }
            b.perf = clamp(b.perf + ri(10,18)); save(); add("mood", -4); return bizDone("Extra hours", "You stayed late all year. Your performance is up.")
        case "industry":
            return bizAsk(i.name, "How the industry looks this year.", [("Companies for sale", "\(m.sale.filter { $0.ind == i.id && !$0.sold }.count)")], [("Back","cancel")], meters: [("Demand", m.d[i.id] ?? 0), ("Competition", m.c[i.id] ?? 0)])
        case "reports":
            guard let r = b.reports.first else { return bizNo("Your first annual report arrives after a year.") }
            return bizAsk("Annual report", "Age \(r.age) at \(b.name).", [("Revenue", Fmt.money(r.rev)), ("Cost of goods", Fmt.money(r.cogs)), ("Payroll", Fmt.money(r.payroll)), ("Rent", Fmt.money(r.rent)), ("Salary and tax", Fmt.money(r.salary + r.tax)), ("Net income", Fmt.money(r.net))], [("Back","cancel")])
        case "sheet":
            let cogs = jsRound(b.products.reduce(0.0) { $0 + Double($1.units) * $1.sup.cost })
            return bizAsk("Balance sheet", "Money in the company and what a year costs at today's settings.", [("Capital", Fmt.money(b.capital)), ("Payroll", Fmt.money(bizPayroll(b))), ("Rent", Fmt.money(bizRent(b))), ("Cost of goods", Fmt.money(cogs)), ("Your salary", Fmt.money(b.salary))], [("Back","cancel")])
        case "bonus":
            let top = max(0, b.capital / 2)
            if top < 1 { return bizNo("There's no spare money for a bonus.") }
            return bizAsk("Take a bonus", "Up to half of the company's capital.", [("Company capital", Fmt.money(b.capital))], [("Take it","bonusDo"),("Never mind","cancel")], range: ("Bonus", 0, top, top / 4))
        case "bonusDo":
            if !once("bonus") { return bizNo("One bonus a year.") }
            let n = min(max(0, value), max(0, b.capital) / 2)
            b.capital -= n; c.money += n
            let sting = Double(n) > Double(bizPayroll(b)) * 0.5
            if sting { for k in b.staff.indices { b.staff[k].morale = clamp(b.staff[k].morale - 10) } }
            save(); return bizDone("Bonus paid", "You took \(Fmt.money(n))." + (sting ? " The staff noticed and aren't thrilled." : ""))
        case "consult":
            return bizAsk("Consultant", "An outside expert will look at your company.", [("Fee", Fmt.money(consultFee))], [("Hire them","consultDo"),("Never mind","cancel")])
        case "consultDo":
            if b.capital < consultFee { return bizNo("The company can't afford the fee.") }
            if !once("consult") { return bizNo("You've had advice this year.") }
            b.capital -= consultFee; save()
            let low = b.products.first { Double($0.units) < Double(bizDemandUnits(b, $0)) * 0.8 }
            let over = b.products.first { Double($0.units) > Double(bizDemandUnits(b, $0)) * 1.2 }
            let bad = b.products.first { $0.sup.q < 45 }
            let tip: String
            if b.staff.count < b.locs * 4 { tip = "You're short-staffed. Hire until you have four people per \(i.place)." }
            else if bizMorale(b) < 45 { tip = "Morale is low. Raise compensation or run a team activity." }
            else if let p = bad { tip = "The supplier for \(p.name) is hurting quality. Shop around." }
            else if let p = over { tip = "You make far more \(p.name) than you can sell. Cut production or the price." }
            else if let p = low { tip = "Customers want more \(p.name) than you make. Raise production." }
            else if (m.d[i.id] ?? 50) < 35 { tip = "Demand is weak this year. Keep costs low and wait it out." }
            else { tip = "The books look healthy. Another \(i.place) could pay off." }
            return bizDone("Consultant's advice", tip)
        case "facilities":
            var buttons = [("Open another","openDo")]
            if b.locs > 1 { buttons.append(("Close one","closeDo")) }
            buttons.append(("Back","cancel"))
            return bizAsk("Facilities", "Each \(i.place) adds customers and rent.", [(i.place.capitalized + "s", "\(b.locs)"), ("Rent a year", Fmt.money(bizRent(b))), ("Cost to open one", Fmt.money(cost)), ("Company capital", Fmt.money(b.capital))], buttons)
        case "openDo":
            if b.capital < cost { return bizNo("The company needs \(Fmt.money(cost)) in capital. Invest first.") }
            if !once("open") { return bizNo("One opening a year.") }
            b.capital -= cost; b.locs += 1; save(); return bizDone("Now open", "Your new \(i.place) is open. Hire staff and raise production to fill it.")
        case "closeDo":
            if b.locs < 2 { return bizNo("That's your only one.") }
            let back = jsRound(Double(cost) * 0.35)
            b.locs -= 1; b.capital += back; save(); return bizDone("Closed", "You closed a \(i.place) and recovered \(Fmt.money(back)).")
        case "invest":
            if c.money < 1 { return bizNo("You have nothing to invest.") }
            return bizAsk("Invest", "Put your own money into the company.", [("Company capital", Fmt.money(b.capital)), ("Your cash", Fmt.money(c.money))], [("Invest","investDo"),("Never mind","cancel")], range: ("Amount", 1, c.money, max(1, c.money / 10)))
        case "investDo":
            let n = min(c.money, max(0, value))
            if n < 1 { return bizNo("Choose an amount.") }
            c.money -= n; b.capital += n; b.invest += n; save(); return bizDone("Invested", "You put \(Fmt.money(n)) into \(b.name).")
        case "payroll":
            let opts = Game.bizComp.map { "\($0.0) · \(Fmt.money(jsRound(Double(cost) * 0.03 * $0.1))) each" }
            return bizAsk("Payroll", "Set what you pay. Better pay lifts morale each year.", [("Employees", "\(b.staff.count)"), ("Wage each now", Fmt.money(bizWage(b))), ("Annual payroll", Fmt.money(bizPayroll(b))), ("Company capital", Fmt.money(b.capital))], [("Save","payrollDo"),("Never mind","cancel")], options: ("Compensation", opts, b.comp))
        case "payrollDo":
            let k = max(0, min(4, value)), delta = k - b.comp
            b.comp = k
            for j in b.staff.indices { b.staff[j].morale = clamp(b.staff[j].morale + delta * 7) }
            save(); return bizDone("Payroll saved", "Compensation is now \(Game.bizComp[k].0.lowercased()). Annual payroll: \(Fmt.money(bizPayroll(b))).")
        case "team":
            let opts = Game.bizTeam.map { "\($0.0) · \(Fmt.money(Pr.px($0.1) * b.staff.count))" }
            return bizAsk("Team building", "Treat the whole crew. The company pays per person.", [("Employees", "\(b.staff.count)")], [("Book it","teamDo"),("Never mind","cancel")], options: ("Pick your activity", opts, 0))
        case "teamDo":
            let k = max(0, min(Game.bizTeam.count - 1, value)), (name, each) = Game.bizTeam[k], price = Pr.px(each) * b.staff.count
            if b.capital < price { return bizNo("The company can't afford it.") }
            if !once("team") { return bizNo("One outing a year is enough.") }
            b.capital -= price
            let hurt = each >= 650 && !b.staff.isEmpty && ch(0.08)
            let lift = jsRound(5 + min(14.0, Double(each) / 60)) + ri(-3,3)
            for j in b.staff.indices { b.staff[j].morale = clamp(b.staff[j].morale + (hurt ? -8 : lift)) }
            save(); return bizDone(name, hurt ? "\((pick(b.staff)?.name) ?? "Someone") got hurt on the outing. Morale took a hit." : "The crew had a great time. Morale +\(lift).")
        case "valuation":
            return bizAsk("How are we doing?", "A fair market value for your company.", [("Valuation", Fmt.money(bizValue(b))), ("Company", "\(b.name) (\(i.name))"), ("Total investment", Fmt.money(b.invest))], [("Back","cancel")])
        case "sell":
            if b.years < 1 { return bizNo("Buyers want to see a full year under your ownership first.") }
            if yrCount("bizsell") > 0 { return bizNo("No buyers will bid again this year.") }
            let offer = jsRound(Double(bizValue(b)) * Double(ri(80,115)) / 100)
            yrBump("bizsell"); bizDraftOffer = offer
            return bizAsk("A buyer's offer", "Sell \(b.name)? This ends your time as CEO.", [("Offer", Fmt.money(offer)), ("You invested", Fmt.money(b.invest))], [("Sell the company","sellDo"),("Keep it","cancel")])
        case "sellDo":
            guard let n = bizDraftOffer else { return bizNo("That offer has expired.") }
            bizDraftOffer = nil; c.money += n; c.biz = nil; return bizDone("Sold", "You sold \(b.name) for \(Fmt.money(n)).")
        case "newProduct":
            let fee = jsRound(Double(cost) * 0.05)
            if b.products.count >= 5 { return bizNo("Five products is the most you can carry.") }
            return bizAsk("New product", "Develop something new.", [("Development cost", Fmt.money(fee)), ("Company capital", Fmt.money(b.capital))], [("Develop it","newDo"),("Never mind","cancel")], options: ("Product", i.types, 0))
        case "newDo":
            let fee = jsRound(Double(cost) * 0.05), t = i.types[max(0, min(i.types.count - 1, value))]
            if b.products.count >= 5 { return bizNo("Five products is the most you can carry.") }
            if b.capital < fee { return bizNo("The company can't afford it.") }
            b.capital -= fee
            var used = Set(b.products.map { $0.name })
            var p = bizProduct(t, &used)
            b.products.append(p)
            p.units = jsRound(Double(bizDemandUnits(b, p)) * 0.9); b.products[b.products.count - 1] = p
            save(); return bizDone("Launched", "\(p.name) is on the shelves.")
        case "hire":
            if b.staff.count >= b.locs * 6 { return bizNo("There's no room for more staff.") }
            var x = bizStaff(b.ind, 1)[0]; x.role = pickS(i.roles); bizDraftHire = x
            return bizAsk("Candidate", "\(x.name) wants to work as a \(x.role).", [("Wage", Fmt.money(bizWage(b)) + " a year")], [("Hire","hireDo"),("Look again","hire"),("Never mind","cancel")], meters: [("Competence", x.skill)])
        case "hireDo":
            guard let x = bizDraftHire, b.staff.count < b.locs * 6 else { return bizNo("That candidate is gone.") }
            bizDraftHire = nil; b.staff.append(x); save(); return bizDone("Hired", "\(x.name) joined \(b.name).")
        case "fireDo":
            guard let x = b.staff.first(where: { $0.id == arg }) else { return bizNo("They've already left.") }
            b.capital -= jsRound(Double(bizWage(b)) * 0.15); b.staff.removeAll { $0.id == arg }
            for j in b.staff.indices { b.staff[j].morale = clamp(b.staff[j].morale - ri(2,6)) }
            save(); return bizDone("Let go", "You fired \(x.name).")
        default: break
        }
        // Products
        if let k = b.products.firstIndex(where: { $0.id == arg }) {
            var p = b.products[k]
            func keep() { b.products[k] = p; save() }
            switch op {
            case "rating":
                return bizAsk(p.name, p.type, [("Price", Fmt.money(jsRound(p.price))), ("Made a year", "\(p.units)"), ("Demand at this price", "\(bizDemandUnits(b, p))"), ("Annual sales", Fmt.money(p.sales))], [("Back","cancel")], meters: p.rating.map { [("Customer rating", $0)] } ?? [])
            case "supplier":
                if yrCount("bizsup" + p.id) >= 3 { return bizNo("No more candidates this year.") }
                yrBump("bizsup" + p.id)
                let n = bizSupplier(p.type); bizDraftSupplier = (p.id, n)
                return bizAsk("New supplier", "You found a new supplier candidate.", [("New", "\(n.name) (\(Fmt.money(jsRound(n.cost)))/unit)"), ("Current", "\(p.sup.name) (\(Fmt.money(jsRound(p.sup.cost)))/unit)"), ("Product", p.name)], [("Sign with them","supDo|"+p.id),("Look for another","supplier|"+p.id),("Never mind","cancel")], meters: [("New quality", n.q), ("Current quality", p.sup.q)])
            case "supDo":
                guard let d = bizDraftSupplier, d.0 == p.id else { return bizNo("That candidate is gone.") }
                p.sup = d.1; bizDraftSupplier = nil; keep(); return bizDone("Contract signed", "\(p.sup.name) now supplies \(p.name).")
            case "plan":
                let want = bizDemandUnits(b, p), base = bizBasePrice(p.type)
                let mults = [0.5,0.75,0.9,1,1.1,1.25,1.5,2], prices = [0.7,0.85,1,1.15,1.3,1.6]
                let units = mults.map { "\(jsRound(Double(want) * $0)) (\(jsRound($0 * 100))% of demand)" }
                let tags = prices.map { Fmt.money(jsRound(base * $0)) + ($0 == 1 ? " (typical)" : "") }
                let now = prices.indices.min { abs(base * prices[$0] - p.price) < abs(base * prices[$1] - p.price) } ?? 2
                return bizAsk("Production plan", "Make too many and you eat the cost. Too few and customers go without.", [("Demand at this price", "\(want) a year"), ("Unit cost", Fmt.money(jsRound(p.sup.cost)))], [("Save","planDo|"+p.id),("Never mind","cancel")], options: ("Units a year", units, 3), options2: ("Price", tags, now))
            case "planDo":
                // value = units choice + 100 * price choice
                let want = bizDemandUnits(b, p), base = bizBasePrice(p.type)
                let mults = [0.5,0.75,0.9,1,1.1,1.25,1.5,2], prices = [0.7,0.85,1,1.15,1.3,1.6]
                p.units = jsRound(Double(want) * mults[max(0, min(mults.count - 1, value % 100))])
                p.price = Double(jsRound(base * prices[max(0, min(prices.count - 1, value / 100))] * 100)) / 100
                keep(); return bizDone("Plan saved", "\(p.name): \(p.units) units a year at \(Fmt.money(jsRound(p.price))).")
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
                keep(); return bizDone("Rebranded", "\(old) is now \(p.name).")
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
            case "compliment": w.morale = clamp(w.morale + ri(3,9)); keep(); return bizDone("Compliment", "You told \(w.name) their work matters.")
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
                w.morale = clamp(w.morale - ri(12,25))
                if ch(0.08) { let n = jsRound(Double(wage) * 0.5); b.capital -= n; keep(); return bizDone("Complaint", "\(w.name) filed a complaint about your shouting. It cost \(Fmt.money(n)) to settle.") }
                keep(); return bizDone("Yelling", "You shouted at \(w.name). The room went quiet.")
            case "spy":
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
