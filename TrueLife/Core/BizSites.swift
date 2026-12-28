import Foundation

// Real wages and crews, warehouses and plants, online shops, and selling locations. Mirrors "Warehouses, plants and online shops" and BIZ_PAY in web/src/work.js.

/// An online shop. `n`: how many stores' worth it sells. `only`: no other stores are left. `told`: the player knows it could stand alone.
public struct BizWeb: Codable, Equatable { public var lvl: Int, n: Double, only: Bool? = nil, told: Bool? = nil, big: Bool? = nil }

extension Game {
    // MARK: Pay. Levels run from 0 (very low) to 4 (excellent), and the slider can stop anywhere in between
    func bizPayRow(_ ind: String) -> (Double, Int) { let x = T("BIZ_PAY")[ind]; return x.isNull ? (40, 4) : (x[0].double, x[1].int) }
    func payOld(_ i: BizIndustry) -> Double { Double(i.cost) * 0.12 * i.wg }
    /// Bigger places need more people instead of paying each one a fortune.
    func bizCrew1(_ i: BizIndustry) -> Int { let p = bizPayRow(i.id); return max(p.1, jsRound(payOld(i) / p.0 / 1000)) }
    /// Small shops pay real wages, and sell enough to afford them.
    func bizLift(_ i: BizIndustry) -> Double {
        let more: Double = max(0, Double(bizCrew1(i)) * bizPayRow(i.id).0 * 1000 - payOld(i))
        return 1 + more / (Double(i.cost) * 0.7 * i.dm) / (i.sect == "shop" ? 0.5 : i.sect == "service" ? 0.75 : 0.6)
    }
    func payMul(_ k: Double) -> Double { let j = min(3, Int(k)), a = Game.bizComp[j].1; return a + (Game.bizComp[j + 1].1 - a) * (k - Double(j)) }
    public func payWord(_ k: Double) -> String { Game.bizComp[max(0, min(4, jsRound(k)))].0 }
    func payRound(_ n: Double) -> Int { let u = n >= 20000 ? 100.0 : n >= 2000 ? 10 : 1; return jsRound(n / u) * Int(u) }
    func payBase(_ b: Business) -> Double { let I = T("COUNTRY_INFO")[b.at ?? c.country]; return bizPayRow(b.ind).0 * 1000 * (I.isNull ? ci : I)["inc"].double }
    public func bizWage(_ b: Business) -> Int { bizWage(b, b.comp) }
    func bizWage(_ b: Business, _ k: Double) -> Int { payRound(payBase(b) * payMul(k)) }
    /// The level a wage stands for.
    func payLevel(_ b: Business, _ w: Int) -> Double {
        let m = Double(w) / payBase(b), L = Game.bizComp
        for j in 0..<4 where m <= L[j + 1].1 { return max(0, Double(j) + (m - L[j].1) / (L[j + 1].1 - L[j].1)) }
        return 4
    }
    func payMorale(_ k: Double) -> Int { jsRound((k - 2) * 4) }
    func payStep(_ b: Business) -> Int { payRound(max(1, Double(bizWage(b, 2)) / 350)) }

    // MARK: Crew. Every location needs its people, with room for half as many again. The first two dozen have names and moods; b.crew counts everyone after that
    public func bizPer(_ b: Business) -> Int { max(1, jsRound(Double(bizCrew1(bizInd(b.ind))) * (bizOwn(b)?.crew(self, b) ?? 1))) }
    func bizMost(_ b: Business) -> Int { Int((Double(bizPer(b)) * 1.5).rounded(.up)) }
    func bizCrew(_ b: Business) -> Int { b.crew ?? max(0, bizPer(b) * b.locs - 24) }
    public func bizHeads(_ b: Business) -> Int { b.staff.count + bizCrew(b) }
    public func bizNeed(_ b: Business) -> Int {
        let n = bizPer(b); guard let w = b.web else { return b.locs * n }
        return bizStores(b) * n + Int((w.n * Double(n) / 2).rounded(.up)) + (w.only == true ? (n + 1) / 2 : 0)
    }
    func bizSeats(_ b: Business) -> Int { Int((Double(bizNeed(b)) * 1.5).rounded(.up)) }
    func bizRoom(_ b: Business) -> Int { max(0, bizSeats(b) - bizHeads(b)) }
    /// Companies from before real wages had four people in every location. They keep the same share of the crew they need.
    func payFix(_ b: inout Business) {
        if b.pay != nil { return }
        b.pay = 1
        let old = Double(b.locs * 4), have = b.staff.count + (b.crew ?? 4 * max(0, b.locs - 6)), want = jsRound(Double(have) / old * Double(bizNeed(b)))
        b.staff = Array(b.staff.prefix(max(1, want))); b.crew = max(0, want - b.staff.count)
    }
    public func bizPayFix() { if var b = c.biz, b.pay == nil { payFix(&b); c.biz = b } }
    public func bizUnnamed(_ b: Business) -> Int { bizCrew(b) }
    public func bizCrewLine(_ b: Business) -> String {
        let n = bizNeed(b) - bizHeads(b)
        return (n > 0 ? "Short \(Fmt.grp(n)) \(n == 1 ? "person" : "people") · " : "Fully staffed · ") + "\(Fmt.grp(bizHeads(b))) of \(Fmt.grp(bizNeed(b)))"
    }
    /// What one location costs every year: its rent and the wages of the people it needs.
    func bizKeep(_ b: Business) -> Int { jsRound(Double(bizRent(b)) / Double(max(1, b.locs))) + bizPer(b) * bizWage(b) }
    @discardableResult func bizHire(_ b: inout Business, _ want: Int) -> Int {
        let n = min(want, bizRoom(b)); b.crew = bizCrew(b)
        let k = min(n, max(0, min(24, bizSeats(b)) - b.staff.count)), roles = bizInd(b.ind).roles
        if k > 0 { b.staff += bizStaff(b.ind, k, pay: b.comp).map { var s = $0; s.role = pickS(roles); return s } }
        b.crew = (b.crew ?? 0) + n - k; return n
    }
    /// Closing a location sends its share of the unnamed crew home too.
    func bizShut(_ b: inout Business, _ n: Int) {
        let was = b.locs, crew = bizCrew(b)
        b.locs = max(1, b.locs - n); b.crew = min(jsRound(Double(crew) * Double(b.locs) / Double(was)), max(0, bizSeats(b) - b.staff.count))
    }

    // MARK: Warehouses, plants and online shops
    static let webShip = 0.15, siteFree = 5.0, siteEach = 10, siteKeepCut = 0.1, siteOverCut = 0.2
    /// [what it is called, 1 if it makes things, the most of its sales that can come from an online shop, 1 if it can live without its own stores], or nothing.
    func bizSite(_ b: Business) -> JSON? { let s = T("SITE")[b.ind]; return s.isNull ? nil : s }
    /// Real rules: the most of its sales that may be online here, and why.
    func bizLaw(_ b: Business) -> (Double, String)? {
        let at = b.at ?? c.country, us = at == "United States"
        func drink(_ n: Double, _ why: String) -> (Double, String)? {
            us ? (n, why) : at == "Sweden" || at == "Norway" ? (0, "In \(at), the state's own shops sell the strong stuff. Nobody else may.") : at == "India" ? (0, "Most of India doesn't allow alcohol to be sold online.") : nil
        }
        switch b.ind {
        case "cars":
            if us { return bizOnlyElectric(b) ? (0.15, "Some states let a maker of only electric cars sell to drivers directly. The rest say dealers only.") : (0, "In the United States, car makers have to sell through dealers. Some states make an exception for a maker of only electric cars.") }
            return at == "Brazil" ? (0, "In Brazil, the law says car makers sell through dealers.") : nil
        case "motorcycles": return us || at == "Brazil" ? (0, "In \(us ? "the United States" : "Brazil"), motorcycle makers sell through dealers.") : nil
        case "brewery": return drink(0.1, "Few states let a brewery mail beer. The rest goes through distributors.")
        case "distillery": return drink(0.1, "Few states let a distillery mail bottles. The rest goes through distributors.")
        case "winery": return drink(0.4, "Nearly every state lets a winery mail wine to people's homes.")
        case "cannabis": return (0.2, us ? "You can deliver nearby, but it can't cross a state line." : "You can only deliver close to home.")
        case "pharma": return us ? (0.15, "You can sell straight to patients who pay cash and have a prescription. The rest goes through pharmacies.") : (0, "Prescription medicine goes through pharmacies here, not a maker's website.")
        default: return nil
        }
    }
    func webLvl(_ k: Int) -> JSON { T("WEB_LVL")[k] }
    var webTop: Int { T("WEB_LVL").array.count - 1 }
    func bizWebMax(_ b: Business) -> Double { guard let s = bizSite(b) else { return 0 }; return min(s[2].double, bizLaw(b)?.0 ?? 1) }
    // Everything is counted in locations: an online shop that sells as much as three stores adds 3.
    public func bizStores(_ b: Business) -> Int { b.web?.only == true ? 0 : b.locs }
    func bizReach(_ b: Business) -> Double { Double(bizStores(b)) + (b.web?.n ?? 0) }
    func bizWebShare(_ b: Business) -> Double { (b.web?.n ?? 0) / max(0.01, bizReach(b)) }
    func bizCanDrop(_ b: Business) -> Bool { bizSite(b)?[3].int == 1 && bizWebMax(b) >= 0.5 }
    func siteNeed(_ b: Business) -> Int { bizSite(b) == nil ? 0 : max(0, Int(((bizReach(b) - Game.siteFree) / Double(Game.siteEach) - 1e-9).rounded(.up))) }
    func siteHave(_ b: Business) -> Int { b.wh ?? siteNeed(b) }
    func siteRoom(_ b: Business) -> Double { Game.siteFree + Double(Game.siteEach * siteHave(b)) }
    /// Companies from before warehouses existed start with as many as they need.
    func siteFix(_ b: inout Business) { if b.wh == nil { b.wh = siteNeed(b) } }
    func siteFull(_ b: Business) -> Double { bizSite(b) == nil ? 0 : bizReach(b) / siteRoom(b) }
    func siteLost(_ b: Business) -> Double { let f = siteFull(b); return f > 1 ? 1 - 1 / f : 0 }
    /// How many locations' worth it can really sell.
    func bizFlow(_ b: Business) -> Double { b.over == true || bizSite(b) == nil ? bizReach(b) : min(bizReach(b), siteRoom(b)) }
    func siteKeep(_ b: Business) -> Int { jsRound(Double(bizCost(b.ind)) * Game.siteKeepCut) }
    func siteNames(_ b: Business, _ n: Int = 2) -> String { let s = bizSite(b)?[0].string ?? "warehouse"; return n == 1 ? s : bizMany(s) }
    func siteBack(_ b: Business) -> Int { jsRound(Double(bizCost(b.ind)) * 0.5) }
    /// What shipping, warehouses and helpers cost a year on top of the usual books.
    func bizOut(_ b: Business, _ rev: Double) -> Int {
        if bizSite(b) == nil { return 0 }
        return jsRound(Double(siteHave(b) * siteKeep(b)) + rev * bizWebShare(b) * Game.webShip + (b.over == true ? rev * siteLost(b) * Game.siteOverCut : 0))
    }
    /// What a location sells for. A busy industry and a well-run place bring a better price, but never what it cost.
    func bizSpot(_ b: Business) -> Double { min(0.55, max(0.25, 0.38 + Double((bizMarket().d[b.ind] ?? 50) - 50) / 250 + Double(b.perf - 50) / 400)) }
    func bizSpotPay(_ b: Business) -> Int { jsRound(Double(min(bizCost(b.ind), bizOpenCost(b))) * bizSpot(b)) }
    func webCost(_ b: Business) -> Int { let k = b.web?.lvl ?? 0; return k >= webTop ? 0 : jsRound(Double(bizCost(b.ind)) * pow(bizReach(b), 0.8) * webLvl(k + 1)[2].double) }
    func pctOf(_ x: Double) -> String { x > 0 && x < 0.01 ? "Under 1%" : "\(jsRound(x * 100))%" }
    private func one1(_ x: Double) -> String { let t = jsRound(x * 10); return Fmt.grp(t / 10) + (t % 10 == 0 ? "" : ".\(t % 10)") }
    /// A year of online orders. Next to stores it fills up to what the shop can win; on its own it grows or shrinks with the name, the site and how well you run it.
    func bizWebYear(_ b: inout Business) -> [[String]] {
        siteFix(&b); var rows: [[String]] = []
        if var w = b.web {
            let lift: Double = Double(b.brand ?? 0) / 250 + Double(b.perf - 50) / 200 + (payWork(b.comp) - 1) * 0.5, only = w.only == true
            if only {
                let push: Double = 0.06 + Double(w.lvl) * 0.03 + lift + Double((bizMarket().d[b.ind] ?? 50) - 50) / 250
                var g: Double = push / (1 + log10(1 + w.n) / 2)
                // Past the size where its market fills up a company still grows, only slower the bigger it gets.
                if g > 0 {
                    let d = bizDrag(bizInd(b.ind), w.n); g /= d
                    if d > 1.3 && w.big != true { w.big = true; tell("biz", "\(b.name) is now one of the big names online. From here it still grows, just slower.", h: "Online giant", p: 61, rep: true) }
                }
                w.n = max(0.3, w.n * (1 + min(0.4, max(-0.25, g))))
            } else {
                let s = bizWebMax(b) * webLvl(w.lvl)[1].double, top = Double(b.locs) * s / (1 - s)
                w.n += (top - w.n) * (top > w.n ? min(0.25, max(0.05, 0.1 + lift / 2)) : 0.15)
            }
            b.web = w; rows.append(["Online sales", only ? "All of them" : pctOf(bizWebShare(b)) + " of sales"])
            if !only && w.told != true && bizCanDrop(b) && bizWebShare(b) >= 0.5 {
                b.web?.told = true; tell("biz", "More than half of what \(b.name) sells is ordered online. You could sell the \(bizPlaces(bizInd(b.ind))) and go online only.", h: "The internet likes you", p: 60, rep: true)
            }
        }
        let lost = siteLost(b); if lost > 0.005 { rows.append([b.over == true ? "Others shipped" : "Turned away", pctOf(lost) + " of orders, no room in your " + siteNames(b, b.wh == 0 ? 2 : b.wh ?? 2)]) }
        return rows
    }
    /// Close every store and keep one of them as the office. Some store customers follow you online.
    @discardableResult func bizGoWeb(_ b: inout Business) -> Int {
        let n = b.locs, back = bizSpotPay(b) * (n - 1), old = bizHeads(b); b.web?.n += Double(n) * 0.3
        bizReplan(&b) { $0.locs = 1; $0.web?.only = true }; b.crew = max(0, min(old, bizNeed(b)) - b.staff.count); b.capital += back; return back
    }
    /// The rows on the company page.
    public var bizSiteRows: [Block] {
        guard let b = c.biz else { return [] }
        let full = siteFull(b), lost = siteLost(b), n = siteHave(b), law = bizLaw(b), top = bizWebMax(b), i = bizInd(b.ind); var L: [Block] = []
        if let s = bizSite(b) {
            L.append(.row(PageRow(act: "biz:site", title: "\(capFirst(siteNames(b))) (\(Fmt.grp(n)))", sub: lost > 0.005 ? (b.over == true ? "Others ship " : "Full: ") + pctOf(lost) + (b.over == true ? " for you" : " of orders turned away") : "\(jsRound(full * 100))% full",
                                  icon: "home", art: s[1].int == 1 ? "tl26_114" : "tl26_531", bar: min(100, jsRound(full * 100)))))
            if top > 0 || law != nil {
                L.append(.row(PageRow(act: "biz:web", title: "Online Shop", sub: top == 0 ? "Not allowed here" : b.web == nil ? "Not open yet" : b.web?.only == true ? "All your sales" : pctOf(bizWebShare(b)) + " of sales", icon: "globe", art: "tl26_529", bar: b.web == nil ? nil : jsRound(bizWebShare(b) * 100))))
            }
        }
        if b.web?.only != true { L.append(.row(PageRow(act: "biz:close", title: "Sell Locations", sub: b.locs > 1 ? "About \(Fmt.money(bizSpotPay(b))) each" : "You only have one", icon: "exit", art: "tl26_517"))) }
        _ = i; return L
    }
    func siteAct(_ b: inout Business, _ op: String, _ value: Int) -> Result {
        guard let s = bizSite(b) else { return bizNo("This kind of business doesn't need one.") }
        siteFix(&b)
        let i = bizInd(b.ind), places = bizPlaces(i), cost = bizCost(b.ind), one = s[0].string, many = siteNames(b), w = b.web, only = w?.only == true, over = b.over == true, wh = b.wh ?? 0
        switch op {
        case "site":
            let need = siteNeed(b) - wh, lost = siteLost(b), can = max(0, Int((Double(b.capital) / Double(cost)).rounded(.down))), online = (w?.n ?? 0) >= 0.05 ? " (online \(one1(w!.n)))" : "", keep = siteKeep(b), cap = b.capital
            var r = bizAsk(capFirst(many), (s[1].int == 1 ? "They make what your " + (only ? "online shop sells" : places + " sell") : "Everything you sell passes through them") + ". No room means no sale.",
                           [("You have", Fmt.grp(wh) + (wh > 0 ? " · " + (siteFull(b) > 1 ? "full" : "\(jsRound(siteFull(b) * 100))% full") : "")), ("Room for", "\(one1(siteRoom(b))) \(places)' worth of sales"), ("In use", one1(bizReach(b)) + online), ("Each new one adds", "\(Game.siteEach) \(places)")],
                           [("Buy", "siteDo")] + (wh > 0 ? [("Sell one for \(Fmt.money(siteBack(b)))", "siteSell")] : []) + [(over ? "Turn extra orders away" : "Let others ship the extra", "siteOver"), ("Back", "cancel")],
                           range: ("How many to buy", 1, max(10, need * 2, can), max(1, need)),
                           warn: over ? "Others ship what doesn't fit and keep \(jsRound(Game.siteOverCut * 100))% of those sales." : lost > 0.005 ? "You turn away \(pctOf(lost)) of orders. \(Fmt.grp(need)) more would fix it." : "")
            r.ask?.rangeEach = cost; r.ask?.rangeLines = { n in Game.openLines(n, cost * n, cap, keep * n) }; return r
        case "siteDo":
            let n = max(1, value); b.wh = wh + n; b.capital -= cost * n; let red = b.capital < 0
            return R((n == 1 ? "Your new \(one) is open." : "\(Fmt.grp(n)) new \(many) are open.") + " You now have room for \(one1(siteRoom(b))) \(places)' worth of sales." + (siteLost(b) > 0.005 ? " It's still not enough." : "") + (red ? " \(b.name) now owes the bank \(Fmt.money(-b.capital)). That costs \(Fmt.money(jsRound(Double(-b.capital) * Game.bizOD))) a year." : ""),
                     title: red ? "Open, on borrowed money" : "Now open", tone: red ? "no" : "yes")
        case "siteSell":
            if wh < 1 { return bizNo("You don't own one.") }
            var after = b; after.wh = wh - 1
            return bizAsk("Sell a \(one)?", "Fifty percent back, and somebody else's problem.", [("You'd get", Fmt.money(siteBack(b))), ("You save", Fmt.money(siteKeep(b)) + " a year"), ("Then", (siteFull(after) > 1 ? "Full" : "\(jsRound(siteFull(after) * 100))% full") + (siteLost(after) > 0.005 ? ", \(pctOf(siteLost(after))) of orders lost" : ""))], [("Sell it", "siteSold"), ("Keep it", "cancel")])
        case "siteSold":
            if wh < 1 { return bizNo("You don't own one.") }
            b.wh = wh - 1; b.capital += siteBack(b); return bizDone("Sold", "The \(one) went for \(Fmt.money(siteBack(b))).")
        case "siteOver":
            b.over = over ? nil : true
            return bizDone(over ? "Just us, then" : "Help is on the way", over ? "When your \(many) are full, extra orders are turned away." : "When your \(many) are full, other companies ship the rest and keep \(jsRound(Game.siteOverCut * 100))% of those sales.")
        default: break
        }
        let top = bizWebMax(b), law = bizLaw(b)
        if top == 0 { return law.map { bizAsk("Online Shop", $0.1, [("Your country", b.at ?? c.country), ("Online sales", "Not allowed")], [("Back", "cancel")]) } ?? bizNo("Nobody buys this online.") }
        let lvl = w?.lvl ?? 0, next = lvl < webTop ? webLvl(lvl + 1) : nil, price = webCost(b), ready = bizCanDrop(b) && !only && w != nil && bizWebShare(b) >= 0.5
        switch op {
        case "web":
            var rows: [(String, String)] = []
            if let w { rows += [("Now", webLvl(w.lvl)[0].string), ("Online", only ? "All your sales" : pctOf(bizWebShare(b)) + " of sales")] }
            if let x = next { rows += [(w != nil ? "Next step" : "You start with", x[0].string), ("It costs", Fmt.money(price)), only ? ("What it does", "Online sales grow faster") : ("Online could reach", pctOf(top * x[1].double) + " of sales")] }
            rows += [("Shipping", "\(jsRound(Game.webShip * 100))% of online sales"), ("Company capital", Fmt.money(b.capital))]
            return bizAsk("Online Shop", law?.1 ?? (only ? "Your whole business is one website and a lot of tape." : bizCanDrop(b) ? "Sell to people who never leave the sofa. Once half your sales are online, you can close the \(places)." : "Sell to people who never leave the sofa. You'll still need your \(places)."), rows,
                          (next != nil ? [(w != nil ? "Improve it" : "Open the online shop", "webDo")] : []) + (ready ? [("Go online only", "webOnly")] : []) + [("Back", "cancel")],
                          warn: over || siteLost(b) <= 0.005 || w == nil ? "" : "Your \(many) are full. Buy more, or online orders get turned away.")
        case "webDo":
            guard let x = next else { return bizNo("It's already as good as it gets.") }
            if b.capital < price { return bizNo("The company can't pay for that yet. It costs \(Fmt.money(price)).") }
            b.capital -= price
            if w == nil { b.web = BizWeb(lvl: 1, n: min(Double(b.locs) * 0.05, Double(b.locs) * top * 0.3)) } else { b.web?.lvl += 1 }
            return bizDone(w != nil ? "Improved" : "You're online", w != nil ? "Your shop is now \"\(x[0].string.lowercased())\". Orders will build up year by year." : "The first order came from your aunt. More will follow, a bit more every year.")
        default: break
        }
        if !ready { return bizNo(only ? "You're already online only." : "At least half your sales have to be online first.") }
        if op == "webOnly" {
            var after = b; after.web?.only = true; after.web?.n += Double(b.locs) * 0.3; after.locs = 1
            return bizAsk("Go online only?", "Sell every \(i.place) but one, which becomes your office. You can open \(places) again later.", [("\(capFirst(places)) to sell", Fmt.grp(b.locs - 1)), ("Money back", Fmt.money(bizSpotPay(b) * (b.locs - 1))), ("Customers who follow you", "3 in 10, plus your online ones"), ("Sales next year", "About \(jsRound(bizFlow(after) / bizFlow(b) * 100))% of today's"), ("Staff needed", "\(Fmt.grp(bizNeed(after))) (now \(Fmt.grp(bizNeed(b))))")],
                          [("Close the \(places)", "webOnlyDo"), ("Never mind", "cancel")])
        }
        if op == "webOnlyDo" { let back = bizGoWeb(&b); return bizDone("Online only", "The last customer took a photo of the door. " + (back > 0 ? "Selling the \(places) brought in \(Fmt.money(back)). " : "") + "\(b.name) now lives on the internet.") }
        return bizNo("That isn't available.")
    }
    /// The lines under a buying slider: what it costs now, red when it's more than there is, and every year after.
    static func openLines(_ n: Int, _ total: Int, _ have: Int, _ keep: Int) -> [(String, String, Bool)] {
        let them = n > 1 ? "them" : "it"
        return [("To open " + them, Fmt.big(total), total > have), ("To keep " + them, Fmt.big(keep) + " a year", false)]
    }

    // MARK: The company page shows what you sell and one row for something new. Everything else is one tap away, under Run the ...
    /// Rows that are your products, and the one row that adds a new one.
    static let bizMain: [String: (String, String?)] = [
        "make": ("^bizcar\\|", "^pl_new$"), "kitchen": ("^bizmenu", nil), "talent": ("^bizact\\|", "^bizpool"), "streaming": ("^bizshows", "^bizoffers"), "cinema": ("^bizfilms\\|0", "^bizfilms\\|1"),
        "recipe": ("^pl_item\\|", "^pl_new$"), "shelf": ("^pl_cat\\|", "^pl_add$"), "cellar": ("^bizway\\|cask", "^pl_new$"), "club": ("^(pl_dj\\||bizway\\|book)", nil), "casino": ("^bizway\\|floor", nil),
        "runway": ("^pl_cur$", "^pl_new$"), "jobs": ("^pl_job\\|", "^bizway\\|bids"), "clients": ("^bizway\\|who", "^bizway\\|hire"), "guests": ("^pl_room\\|", "^pl_wing$"), "soft": ("^bizway\\|feats", "^bizway\\|build"), "ai": ("^bizway\\|model:", "^bizway\\|train"),
        "game": ("^(pl_proj$|bizway\\|lib)", "^pl_new$"), "med": ("^(pl_trial|pl_med)\\|", "^bizway\\|ideas"), "rocket": ("^pl_job\\|", "^bizway\\|board"), "sun": ("^pl_farm\\|", "^bizway\\|land"), "dig": ("^pl_site\\|", "^bizway\\|land"),
        "land": ("^pl_spot\\|", "^pl_more$"), "fleet": ("^bizway\\|fleet", "^bizway\\|shop"), "park": ("^pl_ride\\|", "^bizway\\|new")]
    func bizSplit(_ b: Business) -> (main: [Block], rest: [Block], names: [String]) {
        guard let P = bizOwn(b), let (own, add) = Game.bizMain[P.way] else { return ([], [], []) }
        var sec = "", head = "", kept: [Block] = [], more: [Block] = [], rest: [Block] = [], open = "", names: [String] = []
        for e in P.screen(self, b) {
            if case .section(let t) = e { sec = t; open = t; continue }
            var x = "", title = ""
            if case .row(let r) = e { x = r.to.isEmpty ? String(r.act.drop { $0 != ":" }.dropFirst()) : r.to; title = r.title }
            if !x.isEmpty && Game.rx(x, own) { if head.isEmpty { head = sec }; kept.append(e) }
            else if !x.isEmpty, let a = add, Game.rx(x, a) { if head.isEmpty { head = sec }; more.append(e) }
            else if title.isEmpty && kept.isEmpty && more.isEmpty && add?.contains("bids") == true { if head.isEmpty { head = sec }; kept.append(e) }
            else {
                if !open.isEmpty && open == head { open = "Day to day" }
                if !open.isEmpty { rest.append(.section(open)); open = "" }
                rest.append(e); let n = title.replacingOccurrences(of: "…", with: "").trimmingCharacters(in: .whitespaces); if !n.isEmpty { names.append(n) }
            }
        }
        if own.contains("pl_trial") { head = "What you make" }
        return ((head.isEmpty ? [] : [.section(head)]) + kept + more, rest, names)
    }
    public func bizRunName(_ b: Business) -> String { "Run the " + capFirst(bizInd(b.ind).place) }
    /// The products of a business with its own way to play, and the row to everything else about it.
    public var bizPlayMain: (blocks: [Block], run: PageRow?)? {
        guard let b = c.biz, bizOwn(b) != nil else { return nil }
        let x = bizSplit(b), L = x.names
        return (x.main, L.isEmpty ? nil : PageRow(to: "bizrun", title: bizRunName(b), sub: L.prefix(2).joined(separator: ", ") + (L.count > 2 ? " and \(L.count - 2) more" : ""), icon: "wrench", art: "maintenance_wrench"))
    }
}
