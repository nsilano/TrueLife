import Foundation

// Ways to play: some businesses replace products and production plans with something of their own. Mirrors BIZ_PLAY in web/src/work.js.

/// What a year at one of these businesses came to. `paid`: costs already taken out of capital. `word`: what it did to the brand.
struct BizTurn { var rev = 0, cogs = 0, paid = 0, word = 0.0, rows: [[String]] = [] }

/// One kind of business with its own way to play. The defaults fit an ordinary company, so a kind only says what is different.
/// Its fixed texts, prompts and numbers are in world.json (BIZ_PLAY and its own table); what it keeps is a field on `Business`.
class BizPlay {
    let id: String
    init(_ id: String) { self.id = id }
    func has(_ b: Business) -> Bool { false }
    func start(_ g: Game, _ b: inout Business, _ kind: Int) {}
    /// The choice in the start popup.
    func form(_ g: Game) -> (String, [String])? { nil }
    /// Which of them is picked at first, and used for companies you buy.
    func usual(_ g: Game) -> Int { 0 }
    func names(_ g: Game) -> String? { nil }
    /// Its part of the company page, and its own pages ("biz..." ids).
    func screen(_ g: Game, _ b: Business) -> [Block] { [] }
    func page(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? { nil }
    /// Its buttons ("pl_..."). `b` is saved afterwards.
    func act(_ g: Game, _ b: inout Business, _ op: String, _ arg: String, _ v: [Int]) -> Result { g.bizNo("That isn't available.") }
    func year(_ g: Game, _ b: inout Business, _ m: BizMarket) -> BizTurn { BizTurn() }
    /// Next year's guess.
    func plan(_ g: Game, _ b: Business) -> (rev: Int, cogs: Int) { (0, 0) }
    /// What an heir in charge does.
    func auto(_ g: Game, _ b: inout Business) {}
    /// Lets a prompt choice change what this business keeps. `w`: the prompt's words.
    func fx(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) {}
    /// Something urgent, before any other prompt.
    func first(_ g: Game) -> Bool { false }
    func words(_ g: Game, _ b: Business) -> [String: String] { [:] }
    /// Bars the result of a prompt can show, stats a choice can lean on, and extra rules for when a prompt fits.
    func bars(_ g: Game, _ b: Business) -> [(String, Int?)] { [] }
    func stat(_ g: Game, _ b: Business, _ k: String) -> Int? { nil }
    func fits(_ g: Game, _ b: Business, _ need: String) -> Bool { false }
    func rent(_ g: Game, _ b: Business) -> Double { 1 }
    func open(_ g: Game, _ b: Business) -> Double { 1 }
    /// How many people a location needs, next to an ordinary one.
    func crew(_ g: Game, _ b: Business) -> Double { 1 }
    /// Which of its rows are products (see Game.bizMain).
    var way: String { "" }
    /// How big prompts and debts are.
    func size(_ g: Game, _ b: Business) -> Double { 1 }
    func sale(_ g: Game, _ L: BizListing) -> (String, String)? { nil }
    /// Counts toward the company's value.
    func assets(_ g: Game, _ b: Business) -> Int { 0 }
    func tip(_ g: Game, _ b: Business) -> String { "The books look healthy." }
    func cut(_ g: Game, _ b: inout Business) { b.up = clamp(g.bizUp(b) - 6) }
    func dev(_ g: Game, _ b: inout Business, _ k: String) -> String { "That isn't available." }
}

extension Game {
    static let bizPlays: [String: BizPlay] = {
        let food: [BizPlay] = ["foodtruck", "bakery", "icecream", "health", "pizzeria", "coffee", "steakhouse", "fastfood"].map { BizKitchen($0) }
        let make: [BizPlay] = ["cars", "motorcycles", "bikes", "boats", "planes", "drones", "robotics", "electronics", "batteries", "consoles", "phones", "chips", "toys"].map { BizMake($0) }
        var ways: [BizPlay] = ["brewery", "distillery", "winery"].map { BizCellar($0) }
        ways += ["softdrinks", "chocolate", "vitamins", "perfume", "beauty"].map { BizRecipe($0) }
        ways += [BizClub("nightclub"), BizCasino("casino")]
        ways += ["flowers", "gift", "novelty", "books", "romance", "pets", "sports", "music", "furniture", "kitchen", "grocery", "cannabis"].map { BizShelf($0) }
        ways += ["clothing", "shoes", "lingerie", "eyewear", "jewelry", "watches"].map { BizRunway($0) }
        ways += ["salon", "tattoo", "spa", "gym", "daycare", "vet", "dental", "funeral", "carwash"].map { BizClients($0) }
        ways += ["construction", "cleaning", "security", "paper"].map { BizJobs($0) }
        ways += ["hotel", "cruise"].map { BizGuests($0) }
        ways += ["taxi", "delivery", "trucking", "airline"].map { BizFleet($0) }
        ways += ["apps", "software", "cyber"].map { BizSoft($0) }
        ways.append(BizAI("ai"))
        ways += [BizGames("games")]
        ways += ["pharma", "biotech", "meddev"].map { BizMed($0) }
        ways += ["mining", "oil"].map { BizDig($0) }
        ways += [BizSun("solar"), BizRocket("rockets")]
        ways += ["farm", "ranch", "fishing"].map { BizLand($0) }
        ways += ["themepark", "arcade", "bowling"].map { BizPark($0) }
        let all: [BizPlay] = [BizCinema("cinema"), BizTalent("recordlabel"), BizTalent("publishing"), BizStreaming("streaming")] + food + make + ways
        return Dictionary(uniqueKeysWithValues: all.map { ($0.id, $0) })
    }()
    func bizPlay(_ ind: String) -> BizPlay? { plainBiz.contains(ind) ? nil : Game.bizPlays[ind] }
    func bizPlay(_ b: Business?) -> BizPlay? { b.flatMap { bizPlay($0.ind) } }
    /// The way to play, once the company has switched over to it.
    func bizOwn(_ b: Business) -> BizPlay? { bizPlay(b).flatMap { $0.has(b) ? $0 : nil } }
    func bizJ(_ ind: String) -> JSON { bizPlay(ind) == nil ? .null : T("BIZ_PLAY")[ind] }
    /// Companies from before their industry had its own way to play switch over the first time they're touched.
    @discardableResult func bizPlayOn(_ b: inout Business) -> BizPlay? {
        guard let P = bizPlay(b) else { return nil }
        if !P.has(b) { b.products = []; P.start(self, &b, P.usual(self)) }
        return P
    }
    public func bizSwitch() { bizPayFix(); if var b = c.biz, let P = bizPlay(b), !P.has(b) { bizPlayOn(&b); c.biz = b } }
    /// The share of the startup cost that is left as company money on the first day.
    func bizSeed(_ ind: String) -> Double { bizJ(ind)["seed"].doubleOpt ?? 0.25 }
    func bizFixed(_ b: Business) -> Bool { bizJ(b.ind)["fixed"].int == 1 }
    /// Ordinary prompts, those of businesses with their own way to play, and the strange days written for one business.
    var bizPrompts: [JSON] { T("BIZ_PROMPTS").array + Game.bizPlays.keys.sorted().flatMap { T("BIZ_PLAY")[$0]["prompts"].array } + T("BIZ_OWN").array }
    func bizPromptOf(_ id: String) -> JSON? { bizPrompts.first { $0["id"].string == id } }

    // MARK: Know-how, 0 to 100: smarts, what you studied and years in charge
    /// 24 is an ordinary person with no degree; a sharp owner with an MBA and the right field is near 100.
    func bizStudy(_ i: BizIndustry) -> [String] { let S = T("BIZ_STUDY"); return (S[i.id].isNull ? S[i.sect] : S[i.id]).strings }
    public func bizKnowRows(_ i: BizIndustry) -> [(String, Int)] {
        let D = c.ed.degrees, core = ["Business", "Economics", "Accounting"], fit = bizStudy(i)
        func top(_ L: [Degree], _ f: (Degree) -> Int) -> (Degree, Int)? { L.enumerated().map { ($0.offset, $0.element, f($0.element)) }.sorted { ($1.2, $0.0) < ($0.2, $1.0) }.first.map { ($0.1, $0.2) } }
        var L = [("Smarts", jsRound(Double(c.st.smarts) * 0.4))]
        let biz = top(D.filter { core.contains($0.field) }) { d in d.id == "mba" ? 36 : d.level >= 4 ? 31 : d.level == 3 ? (d.field == "Business" ? 22 : 18) : 11 }
        let own = top(D.filter { d in fit.contains(d.field) && d != biz?.0 }) { d in d.level >= 1 && d.level <= 4 ? [0, 9, 13, 18, 24][d.level] : 9 }
        if let x = biz { L.append((x.0.id == "mba" ? "MBA" : "\(x.0.name) in \(x.0.field)", x.1)) }
        if let x = own { L.append(("\(x.0.name) in \(x.0.field)", x.1)) }
        if biz == nil && own == nil && D.contains(where: { $0.level >= 3 }) { L.append(("Other degree", 5)) }
        let now = c.biz.map { $0.run == true ? 0 : $0.years } ?? 0, yrs = min(10, now + (c.bizPast ?? []).reduce(0) { $0 + $1.years })
        if yrs > 0 { L.append(("Experience", yrs)) }
        return L
    }
    public func bizKnow(_ i: BizIndustry) -> Int { min(100, bizKnowRows(i).reduce(0) { $0 + $1.1 }) }
    /// The know-how of whoever is making the decisions right now.
    func bizBrain(_ b: Business) -> Int { b.run == true ? jsRound(Double(b.heir?.smarts ?? 60) * 0.4) : bizKnow(bizInd(b.ind)) }
    func bizKnowLift(_ n: Int) -> Double { max(0.88, 1 + Double(n - 24) * 0.005) }
    func bizRate(_ b: Business) -> Double { max(0.05, min(0.09, 0.09 - Double(bizBrain(b) - 24) * 0.0006)) }
    func bizKnowAsk(_ b: Business) -> Result {
        let i = bizInd(b.ind), n = bizKnow(i), lift = jsRound((bizKnowLift(n) - 1) * 100), fit = bizStudy(i)
        var help: [String] = []
        if !c.ed.degrees.contains(where: { $0.id == "mba" }) { help.append("an MBA") }
        if !c.ed.degrees.contains(where: { fit.contains($0.field) }) { help.append("studying " + fit.prefix(2).joined(separator: " or ").lowercased()) }
        return bizAsk("Your know-how", "What you bring to \(b.name). Smarts and the right degrees bring in more customers, better odds, cheaper loans and stronger results.",
                      bizKnowRows(i).map { ($0.0, "+\($0.1)") } + [("Effect on sales", (lift < 0 ? MINUS : "+") + "\(abs(lift))%")] + (help.isEmpty ? [] : [("Would help", capFirst(help.joined(separator: ", or ")))]),
                      [("Back", "cancel")], meters: [("Total", n)])
    }

    /// Whether it can open and close locations at all.
    public func bizMovable(_ b: Business) -> Bool { !bizFixed(b) }

    // MARK: Opening locations, on the bank's money if need be
    static let bizOD = 0.12
    func bizOne(_ b: Business) -> Double { Double(bizCost(b.ind)) * (bizOwn(b)?.open(self, b) ?? 1) }
    public func bizOpenCost(_ b: Business) -> Int {
        let i = bizInd(b.ind), step: Double = b.pub != nil ? 0 : bizStep(i) * Double(b.locs - 1)
        return jsRound(bizOne(b) * (bizDrag(i, Double(b.locs)) + step))
    }
    /// Opening many at once costs the same as opening them one after another, because each new one raises the price of the next.
    public func bizOpenSum(_ b: Business, _ count: Int) -> Int {
        let L = Double(b.locs), one = bizOne(b), n = Double(count)
        if count <= 1 { return count < 1 ? 0 : bizOpenCost(b) }
        let i = bizInd(b.ind), k: Double = b.pub != nil ? 0 : bizStep(i)
        let drag: Double = bizDragSum(i, L + n - 0.5) - bizDragSum(i, L - 0.5)
        let steps: Double = k * (n * (L - 1) + n * (n - 1) / 2)
        return jsRound(one * (drag + steps))
    }
    /// How many this much money pays for.
    func bizOpenCan(_ b: Business, _ cash: Int) -> Int {
        var lo = 0, hi = Game.bizMaxLocations - b.locs
        while lo < hi { let m = (lo + hi + 1) / 2; if bizOpenSum(b, m) <= cash { lo = m } else { hi = m - 1 } }
        return lo
    }
    @discardableResult func bizOpen(_ b: inout Business, _ n: Int) -> Int {
        siteFix(&b); let cost = bizOpenSum(b, n)
        b.openN = bizOpened(b) + n; b.openAge = c.age; b.crew = bizCrew(b)
        b.capital -= cost
        if b.web?.only == true { b.web?.only = nil; b.locs = 0 }
        b.locs += n; return cost
    }
    /// Money the company doesn't have comes from the bank, at a price. Past the line, the bank and the buyers stop believing in it.
    func bizDebtLine(_ b: Business) -> Double { Double(bizCost(b.ind)) * 0.25 * max(1, bizReach(b)) * bizSize(b) }
    func bizSunk(_ b: Business) -> Bool { Double(b.capital) < -bizDebtLine(b) }
    func bizSize(_ b: Business) -> Double { bizOwn(b)?.size(self, b) ?? 1 }

    // MARK: Food suppliers: cheap and grim, or lovely and expensive
    static let foodTiers = ["cheap", "basic", "fresh", "best"], foodArt = ["cheap": "Combo Meals", "basic": "Ready Meals", "fresh": "Fresh Produce", "best": "Chef's Tasting"]
    func foodInd(_ i: BizIndustry) -> Bool { i.sect == "food" || i.id == "grocery" }
    public func foodType(_ type: String) -> Bool { bizIndustries.contains { foodInd($0) && $0.types.contains(type) } }
    func foodCut(_ b: Business?, _ k: String) -> Double { 1 - Double(b?.deal?[k] ?? 0) / 100 }
    func foodSup(_ b: Business?, _ type: String, _ k: String) -> BizSupplier {
        let F = T("FOOD_SUP")[k]
        return .init(name: F[0].string, q: F[2].int, cost: Double(jsRound(bizBasePrice(type) * F[3].double * foodCut(b, k) * 100)) / 100, tier: k)
    }
    /// A business that buys its food in one go: a snack counter or a kitchen.
    func foodShop(_ b: Business) -> Bool { bizOwn(b) != nil && b.sup != nil }
    /// How good the food is on average, or nil for a company that serves none.
    public func foodQ(_ b: Business) -> Double? {
        if foodShop(b) { return T("FOOD_SUP")[b.sup ?? "basic"][2].double }
        guard foodInd(bizInd(b.ind)), !b.products.isEmpty else { return nil }
        return Double(b.products.reduce(0) { $0 + $1.sup.q }) / Double(b.products.count)
    }
    /// A kitchen's food cost and a snack counter's use different columns of the table.
    func foodKitchen(_ b: Business) -> Bool { foodShop(b) && bizInd(b.ind).sect == "food" }
    func foodPrice(_ b: Business, _ p: BizProduct?, _ k: String) -> String {
        if let p { return bizUnit(foodSup(b, p.type, k).cost) + " a unit" }
        let F = T("FOOD_SUP"), n = jsRound(((foodKitchen(b) ? F[k][3].double / F["basic"][3].double : F[k][4].double) * foodCut(b, k) - 1) * 100)
        return n != 0 ? "\(abs(n))% " + (n < 0 ? "cheaper" : "pricier") : "normal price"
    }
    var foodHaggle: Double { min(0.85, max(0.1, 0.4 + Double(c.st.charm - 50) / 110)) }
    /// arg is a product, or nothing for a snack counter or kitchen.
    func foodPage(_ id: String) -> GamePage {
        guard let b = c.biz else { return GamePage("", []) }
        let p = b.products.first { $0.id == id }, F = T("FOOD_SUP")
        if p == nil && !foodShop(b) { return GamePage("", []) }
        let now = p != nil ? p!.sup.tier : b.sup ?? "basic"
        return GamePage("Food Suppliers", [.card(nil, [.fact(p?.name ?? (foodKitchen(b) ? "Your kitchen" : "Your snacks"), "From " + (p?.sup.name ?? F[now ?? "basic"][0].string)), .quiet("Better food costs more, but people buy more of it and remember it. Cheap food only pays if your prices are low too.")]), .section("Suppliers")]
            + Game.foodTiers.map { k in .row(PageRow(act: "biz:food|\(k)|\(p?.id ?? "")", title: F[k][0].string, sub: (k == now ? "Yours now · " : "") + foodPrice(b, p, k) + " · quality", icon: "cup", art: Art.productIcon[Game.foodArt[k]!], bar: F[k][2].int)) })
    }
    func foodAct(_ b: inout Business, _ op: String, _ k: String, _ id: String) -> Result {
        let x = T("FOOD_SUP")[k], j = b.products.firstIndex { $0.id == id }, p = j.map { b.products[$0] }, shop = p == nil && foodShop(b), menu = foodKitchen(b)
        if x.isNull || p == nil && !shop { return bizNo("That supplier isn't available.") }
        let name = x[0].string, tier = p != nil ? p!.sup.tier : b.sup ?? "basic", mine = tier == k, z = k + "|" + (p?.id ?? "")
        let all = p != nil && b.products.contains { $0.id != id && $0.sup.tier != k }
        switch op {
        case "food":
            var rows = [(p != nil ? "Each unit costs" : "Your food cost", p != nil ? foodPrice(b, p, k) : capFirst(foodPrice(b, p, k)))]
            if let p { rows.append(("Now", p.sup.name + " · " + bizUnit(p.sup.cost))) }
            else if !menu {
                let m = x[5].double, r = x[6].int
                rows += [("Guests spend", m == 1 ? "The usual" : "\(abs(jsRound((m - 1) * 100)))% " + (m < 1 ? "less" : "more")), ("Reputation a year", r != 0 ? Fmt.signed(r) : "No change")]
            }
            let cut = b.deal?[k] ?? 0, done = yrCount("bizhaggle") > 0
            rows.append(cut > 0 ? ("Your discount", "\(cut)%") : ("Haggle for 10% off", done ? "Done for this year" : "\(jsRound(foodHaggle * 100))% it works (charm)"))
            var btn: [(String, String)] = mine ? [] : [("Buy from them", "foodDo|" + z)]
            if all { btn.append(("Use them for everything", "foodAll|" + z)) }
            if cut == 0 && !done { btn.append(("Haggle", "foodHag|" + z)) }
            return bizAsk(name, x[1].string, rows, btn + [("Never mind", "cancel")], meters: [("Quality", x[2].int)] + (p != nil && !mine ? [("Quality now", p!.sup.q)] : []))
        case "foodDo":
            if let j { b.products[j].sup = foodSup(b, b.products[j].type, k) } else { b.sup = k }
            return bizDone("Deal signed", "\(name) now supplies " + (p?.name ?? (menu ? "your kitchen" : "your snack counter")) + ".")
        case "foodAll" where p != nil:
            for i in b.products.indices { b.products[i].sup = foodSup(b, b.products[i].type, k) }
            return bizDone("Deal signed", "\(name) now supplies everything you sell.")
        case "foodHag":
            if yrCount("bizhaggle") > 0 || (b.deal?[k] ?? 0) > 0 { return bizNo("You've done your haggling for this year.") }
            yrBump("bizhaggle")
            if !ch(foodHaggle) { add("mood", -1); return bizNo("They laughed, then stopped laughing. The price stays.") }
            var d = b.deal ?? [:]; d[k] = 10; b.deal = d
            for i in b.products.indices where b.products[i].sup.tier == k { b.products[i].sup = foodSup(b, b.products[i].type, k) }
            add("mood", 2); return bizDone("You got a deal", "\(name) will give you 10% off for good.")
        default: return bizNo("That supplier isn't available.")
        }
    }

    // MARK: Pages
    /// Pages of a business: "bizfoods|id" and whatever its way to play adds.
    func bizPage(_ id: String, _ arg: String) -> GamePage {
        if id == "bizfoods" { return foodPage(arg) }
        if id == "bizco" { return coPage(arg) }
        guard let b = c.biz, b.run != true, let P = bizOwn(b) else { return GamePage("", []) }
        if id == "bizrun" { return GamePage(bizRunName(b), bizSplit(b).rest) }
        return P.page(self, b, id, arg) ?? GamePage("", [])
    }
    /// The part of the company page that a way to play fills in.
    public var bizPlayBlocks: [Block]? { c.biz.flatMap { b in bizOwn(b)?.screen(self, b) } }
}
