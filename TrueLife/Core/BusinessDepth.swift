import Foundation

// The deeper CEO path: industry personalities, private and public growth, the roadshow, insider trading, drug trials and succession.
// Mirrors the matching parts of web/src/work.js. Tables (BIZ_SECT, BIZ_IND, BIZ_ROAD, BIZ_OFFER, BIZ_TIPS, BIZ_RX) come from world.json.

public struct BizTip: Codable, Equatable { public var t: String, out: String, d: Double }
/// A roadshow under way. q: which three investors, i: how many have been pitched, dem: investor demand, f: share of the company for sale.
public struct BizRoad: Codable, Equatable { public var age: Int, f: Int, dem: Int, q: [Int], i: Int }
public struct BizTrial: Codable, Equatable { public var k: Int, w: String, ph: Int, age: Int; public var hid: Bool? = nil, old: Bool? = nil }
public struct BizPatent: Codable, Equatable { public var w: String, b: Double, until: Int; public var hid: Bool? = nil, old: Bool? = nil }
/// Next in line. id is set for a child, nil for a hired professional.
public struct BizHeir: Codable, Equatable { public var id: String? = nil; public var name: String, smarts: Int, ready: Int }
public struct BizInside: Codable, Equatable { public var name: String, age: Int, p: Double, fine: Int }

/// dm demand, rn rent, wg wages, vol how wildly demand swings, ql how much quality matters, bw how much brand matters (1 = normal).
public struct BizIndustry: Identifiable {
    public let id: String, name: String, icon: String, art: String?, cost: Int, place: String, roles: [String], types: [String], prices: [Int]
    public let sect: String, line: String, dm: Double, rn: Double, wg: Double, vol: Double, ql: Double, bw: Double, rx: Bool
}
/// A kind of business: the one thing to look after (gauge, action, what it does, cost share) and the yearly check that depends on it.
public struct BizSector: Identifiable {
    public let id: String, name: String, gauge: String, tend: String, why: String, share: Double, check: String, ends: [JSON]
}

extension Game {
    func bizLoadSectors() -> [BizSector] {
        W0["BIZ_SECT"].array.map { x in bizSector(x["id"].string, x["name"].string, x) }
    }
    func bizSector(_ id: String, _ name: String, _ x: JSON) -> BizSector {
        let g = x["g"].array, k = x["k"].array
        return .init(id: id, name: name, gauge: g[0].string, tend: g[1].string, why: g[2].string, share: g[3].double, check: k[0].string, ends: Array(k.dropFirst()))
    }
    func bizLoadIndustries() -> [BizIndustry] {
        let kinds = W0["BIZ_SECT"].array
        return W0["BIZ_IND"].array.map { x in
            let own = x["own"], sect = kinds.first { $0["id"].string == x["sect"].string } ?? .null, art = x["art"].string
            func t(_ k: String) -> Double { own[k].doubleOpt ?? sect[k].doubleOpt ?? 1 }
            return .init(id: x["id"].string, name: x["name"].string, icon: x["icon"].string, art: art.isEmpty ? nil : art, cost: x["cost"].int, place: x["place"].string, roles: x["roles"].strings, types: x["types"].strings, prices: x["price"].ints,
                         sect: x["sect"].string, line: x["line"].string, dm: t("dm"), rn: t("rn"), wg: t("wg"), vol: t("vol"), ql: t("ql"), bw: t("bw"), rx: own.has("rx"))
        }
    }
    public var bizSectorList: [BizSector] { bizSectors }
    public func bizSect(_ ind: String) -> BizSector { let own = bizJ(ind)["sect"], id = bizInd(ind).sect, s = bizSectors.first { $0.id == id } ?? bizSectors[0]; return own.isNull ? s : bizSector(id, s.name, own) }
    public func bizUp(_ b: Business) -> Int { b.up ?? 60 }
    /// The two or three things that make this industry different, in words.
    func bizMatters(_ i: BizIndustry) -> String {
        if bizPlay(i.id) != nil { return bizJ(i.id)["matters"].string }
        let all = [i.ql >= 1.3 ? "quality" : "", i.bw >= 1.3 ? "brand" : "", i.rn >= 1.3 ? "high rent" : "", i.wg >= 1.3 ? "high wages" : "", i.vol >= 1.5 ? "wild swings" : i.vol <= 0.6 ? "steady demand" : "", i.rx ? "drug trials" : ""].filter { !$0.isEmpty }
        return all.isEmpty ? "a bit of everything" : all.prefix(3).joined(separator: ", ")
    }
    /// What one location of an ordinary, decently run company earns a year in this market. Sellers price their companies on it.
    func bizTypical(_ i: BizIndustry, _ m: BizMarket) -> Int {
        let d = Double(m.d[i.id] ?? 50), comp = Double(m.c[i.id] ?? 50)
        let sales: Double = 0.7 * i.dm * (0.3 + d / 100 * 1.4) * (1.3 - comp / 100 * 0.6) * 0.72
        let left: Double = (sales - 0.12 * i.wg - 0.06 * i.rn) * 0.8
        return jsRound(Double(bizPx(i.cost)) * max(0.05, left))
    }

    // MARK: Growth
    /// The stock market values a company higher than a private buyer does.
    static let bizPubX = 1.35
    /// A private company grows on its own money: every new location costs more than the last, and only so many can open in a year.
    /// The stock market pays for speed, and only the very biggest pay more for the last good spots.
    func bizOpened(_ b: Business) -> Int { b.openAge == c.age ? b.openN ?? 0 : 0 }
    func bizPace(_ b: Business) -> Int { let n = b.locs - bizOpened(b); return b.pub != nil ? max(10, n) : max(2, Int((Double(n) * 0.25).rounded(.up))) }
    public func bizOpenLeft(_ b: Business) -> Int { bizFixed(b) ? 0 : max(0, bizPace(b) - bizOpened(b)) }
    /// Drugs still under patent lift demand for everything the company sells.
    public func bizPat(_ b: Business) -> Double { (b.pat ?? []).reduce(0) { $0 + ($1.until > c.age ? $1.b : 0) } }

    // MARK: The yearly check
    /// Each kind of business has one thing to look after, and once in a while somebody checks.
    func bizCheck() {
        guard var b = c.biz else { return }
        let S = bizSect(b.ind), r = bizUp(b) + ri(-25,25), k = r >= 70 ? 0 : r >= 38 ? 1 : 2, e = S.ends[k], w = ["co": b.name]
        if k < 2 { bizFx(&b, e); c.biz = b; write(S.check + ": " + bizFill(e["t"].string, w)); return }
        let fix = bizK(b) * 0.04
        var p = Pending(kind: "bizev", id: "check", title: S.check, cat: "Business", text: bizFill(e["t"].string, w), choices: opts(["Put it right", "Take the hit"]))
        p.tone = "no"; p.meters = [PMeter(label: S.gauge, value: bizUp(b))]
        p.rows = [["Lost sales", Fmt.money(jsRound(-Double(b.rev) * e["rev"].double))], ["Put it right", Fmt.money(jsRound(fix)) + bizDebt(fix, b) + " · halves the damage"], ["Company capital", Fmt.money(b.capital)]]
        queueP(p)
    }
    func bizCheckDo(_ i: Int) -> Bool? {
        guard var b = c.biz else { return nil }
        let e = bizSect(b.ind).ends[2]
        if i == 1 { bizFx(&b, e); c.biz = b; write("You took the hit at \(b.name) and hoped people would forget."); return false }
        let half: [(String, JSON)] = e.pairs.filter { $0.0 != "t" }.map { ($0.0, .num($0.0 == "rev" ? $0.1.double / 2 : Double(jsRound($0.1.double / 2)))) }
        bizFx(&b, .obj(half + [("up", .num(25))]))
        let n = jsRound(bizK(b) * 0.04); b.capital -= n; c.biz = b
        write("You spent \(Fmt.money(n)) putting things right at \(b.name). People noticed the effort."); return true
    }

    // MARK: Drug trials: three phases, one a year
    func bizRxOdds(_ b: Business, _ k: Int, _ ph: Int) -> Double {
        let base = T("BIZ_RX")[k]["p"][ph - 1].double
        return min(0.95, max(0.1, base + Double(bizUp(b) - 50) / 300 + Double(c.st.smarts - 50) / 400))
    }
    func bizRxCost(_ b: Business, _ k: Int, _ ph: Int) -> Int { jsRound(bizK(b) * T("BIZ_RX")[k]["c"][ph - 1].double) }
    func bizRxTurn() {
        guard var b = c.biz, let x = b.rx else { return }
        let lift = T("BIZ_RX")[x.k]["b"].double, ok = ch(bizRxOdds(b, x.k, x.ph)), last = x.ph >= 3, name = "treatment for " + x.w
        b.rx?.age = c.age; c.biz = b
        let next = last ? 0 : bizRxCost(b, x.k, x.ph + 1), debt = bizDebt(Double(next), b), sell = jsRound(bizK(b) * lift * Double(x.ph) * 0.35)
        func q(_ id: String, _ title: String, _ tone: String, _ text: String, _ rows: [[String]], _ choices: [String]) {
            var p = Pending(kind: "bizev", id: "rx", title: title, cat: "Drug trial", text: text, choices: opts(choices))
            p.tone = tone; p.rows = rows; p.ctx = ["s": id, "next": String(next), "sell": String(sell)]
            queueP(p)
        }
        if ok && last {
            q("win", "It works", "yes", "Your \(name) passed its final trial and was approved. The patent is yours for eight years. What will it cost patients?",
              [["Fair price", "Sales +\(jsRound(lift * 100))%, brand and karma up"], ["All they can pay", "Sales +\(jsRound(lift * 140))%, brand and karma down"]], ["Set a fair price", "Charge all they can pay"])
        } else if ok {
            q("next", "Phase \(x.ph) worked", "yes", "The \(name) passed phase \(x.ph) of 3.",
              [["Phase \(x.ph + 1)", Fmt.money(next) + debt + " · \(jsRound(bizRxOdds(b, x.k, x.ph + 1) * 100))% it works"], ["Sell the research", Fmt.money(sell)], ["Company capital", Fmt.money(b.capital)]], ["Pay for phase \(x.ph + 1)", "Sell the research", "Stop here"])
        } else {
            q("fail", "Phase \(x.ph) failed", "no", "The \(name) made some of the volunteers sick. Only your team knows.",
              [["Stop the trial", "Confidence −6, karma up"], ["Bury the results", (last ? "It goes on sale" : Fmt.money(next) + debt) + " · 25% a year it comes out, up to 8 years in prison"]], ["Stop the trial", "Bury the results"])
        }
    }
    func bizRxDo(_ i: Int, _ x: [String: String]) -> Bool? {
        guard var b = c.biz, let r = b.rx else { return nil }
        let lift = T("BIZ_RX")[r.k]["b"].double, next = Int(x["next"] ?? "") ?? 0, sell = Int(x["sell"] ?? "") ?? 0
        func win(_ k: Double) {
            let p = BizPatent(w: r.w, b: Double(jsRound(lift * k * 100)) / 100, until: c.age + 8, hid: b.rx?.hid, old: b.rx?.old)
            bizReplan(&b) { $0.pat = ($0.pat ?? []) + [p] }; b.rx = nil
        }
        switch x["s"] ?? "" {
        case "win":
            win(i == 0 ? 1 : 1.4); bizBrand(&b, i == 0 ? 12 : -8); bizConf(&b, i == 0 ? 6 : 10); c.biz = b; add("karma", i == 0 ? 8 : -12)
            if i == 0 { _ = publicFameChange(2) }
            write(i == 0 ? "Your treatment for \(r.w) is on sale at a fair price. Letters from patients cover a whole wall." : "Your treatment for \(r.w) is on sale, for those who can afford it."); return true
        case "next":
            if i == 0 { b.capital -= next; b.rx?.ph += 1; c.biz = b; write("Phase \(r.ph + 1) has started. You'll know in a year."); return true }
            b.rx = nil
            if i == 1 { b.capital += sell; c.biz = b; write("You sold the research for \(Fmt.money(sell))."); return true }
            c.biz = b; write("You stopped the trial while you were ahead."); return nil
        default:
            if i == 0 { b.rx = nil; bizConf(&b, -6); c.biz = b; add("karma", 5); write("You stopped the trial and told the volunteers the truth."); return false }
            add("karma", -15); add("stress", 8); b.rx?.hid = true
            if r.ph >= 3 { win(1) } else { b.capital -= next; b.rx?.ph += 1 }
            c.biz = b
            write("You buried the results. \(b.rx != nil ? "The trial goes on." : "The treatment is on sale.") You think about the volunteers at night."); return false
        }
    }
    /// A buried trial can surface for as long as the drug or the trial is around.
    func bizRxLeak() -> Bool {
        guard var b = c.biz else { return false }
        let bad = (b.pat ?? []).first { $0.hid == true }?.w, trial = b.rx?.hid == true ? b.rx?.w : nil
        guard let w = bad ?? trial, ch(0.25) else { return false }
        let old = bad != nil ? (b.pat ?? []).first { $0.hid == true }?.old == true : b.rx?.old == true
        b.pat = (b.pat ?? []).filter { $0.hid != true }
        if trial != nil { b.rx = nil }
        bizBrand(&b, -35); bizConf(&b, -30)
        let n = jsRound(bizK(b) * 0.15); b.capital -= n; c.biz = b
        write("A volunteer told the world about the buried trial. Your treatment for \(w) was pulled and \(b.name) paid \(Fmt.money(n))." + (old ? " It happened before your time, so nobody blamed you." : ""))
        if !old { startTrial("hiding drug trial results", [2,8], "You were charged with hiding what your treatment for \(w) did to people.") }
        return true
    }

    // MARK: Handing the company on
    var bizHeirs: [Person] { ppl("child").filter { $0.age >= 18 && $0.age < 70 } }
    func bizRunFit(_ h: BizHeir) -> Int { jsRound(20 + Double(h.ready) * 0.65) }
    func bizRunCut(_ h: BizHeir) -> Double { h.id != nil ? 0.05 : 0.1 }
    var bizWeak: Bool { c.fit < 30 || c.st.health < 50 }
    /// What an owner can still do after handing the company over.
    static let bizOwnerOps: Set<String> = ["me","industry","reports","sheet","holders","stock","divs","divsDo","sellShares","sellSharesDo","buyShares","buySharesDo","window","private","privateDo","resign","resignDo","valuation","bonus","bonusDo","invest","investDo","loan","loanPay","sell","sellDo","succ","takeback","takeDo"]
    /// The person in charge plans production, keeps the team full, looks after the place and opens new locations when there's money.
    func bizRunYear(_ b: inout Business) {
        if let id = b.heir?.id, person(id)?.alive != true { b.heir = nil }
        if b.heir == nil {
            let name = pickS(Game.actorFirst) + " " + pickS(Game.actorLast)
            b.heir = BizHeir(name: name, smarts: 60, ready: 45); tell("biz", "\(name) stepped in to run \(b.name).", rep: true)
        }
        guard let h = b.heir else { return }
        let i = bizInd(b.ind), need = bizNeed(b) - bizHeads(b)
        if need > 0 { bizHire(&b, need) }
        b.up = max(bizUp(b), jsRound(45 + Double(h.ready) * 0.35))
        let n = h.ready >= 50 && b.net > 0 ? min(bizOpenLeft(b), bizOpenCan(b, b.capital / 2)) : 0
        if bizSite(b) != nil { siteFix(&b); let one = bizCost(b.ind); while siteLost(b) > 0.005 && b.capital > one * 2 { b.wh! += 1; b.capital -= one } }
        if n > 0 { bizOpen(&b, n); tell("biz", "\(h.name) opened \(Fmt.grp(n)) new \(n == 1 ? i.place : bizPlaces(i)).", b: "", row: ["Opened", "\(Fmt.grp(n)) new \(n == 1 ? i.place : bizPlaces(i))"], rep: true) }
        for k in b.products.indices { b.products[k].units = jsRound(Double(bizDemandUnits(b, b.products[k])) * 0.95) }
        bizOwn(b)?.auto(self, &b)
    }

    // MARK: Trading on what you know
    func bizNews(_ b: Business) -> Double { 1 + (b.pub?.tip?.d ?? 0) }
    func bizTradeOdds(_ pct: Double) -> Double { min(0.85, 0.2 + pct * 0.02 + 0.12 * Double(c.bizTrades ?? 0)) }
    func bizTraded(_ b: Business, _ pct: Double, _ n: Int) {
        let h = c.bizInside, p = bizTradeOdds(pct), gain = Double(n) * abs(b.pub?.tip?.d ?? 0) * 3
        c.bizInside = BizInside(name: b.name, age: c.age, p: min(0.9, p + (h?.p ?? 0) * 0.5), fine: max(bizPx(10000), jsRound(gain)) + (h?.fine ?? 0))
        c.bizTrades = (c.bizTrades ?? 0) + 1; add("karma", -6); add("stress", 6)
    }
    /// The people who watch the stock market can come for you a year later, even if you've left. True when a trial started.
    func bizInsideYear() -> Bool {
        guard let h = c.bizInside, c.prison == nil, !c.fugitive, c.age > h.age else { return false }
        c.bizInside = nil
        guard ch(h.p) else { return false }
        let fine = h.fine, mine = c.biz?.pub != nil && c.biz?.name == h.name
        c.money -= fine
        if mine, var b = c.biz { bizConf(&b, -25); bizBrand(&b, -10); b.pub?.ban = c.age + 5; c.biz = b }
        write("Investigators asked why you traded \(h.name) shares just before the news. The fine was \(Fmt.money(fine))" + (mine ? ", and you can't trade your own shares for five years." : "."))
        startTrial("insider trading", [1,5], "You were charged with trading \(h.name) shares on news nobody else had.")
        return true
    }

    // MARK: The roadshow: three rooms, then you name a price
    func bizSellOdds(_ dem: Int, _ k: Int) -> Double { min(0.98, max(0.03, (Double(dem) - T("BIZ_OFFER")[k][2].double) / 50 + 0.5)) }
    /// The market pays extra for the business, never for the cash sitting in it.
    func bizHype(_ b: Business) -> Double { bizPart(b) * (bizSunk(b) ? 1 : Game.bizPubX) * (0.9 + Double(bizMood()) / 100 * 0.4) }
    func bizFair(_ b: Business, _ ask: Double = 1) -> Int { max(1, jsRound(bizCash(b) + bizHype(b) * ask)) }
    private func bizRoadAsk(_ b: Business, _ lead: String = "") -> Result {
        guard let r = b.road else { return bizNo("The roadshow is over.") }
        let t = lead.isEmpty ? "" : lead + " ", meters = [("Investor demand", r.dem)]
        if r.i < 3 {
            let x = T("BIZ_ROAD")[r.q[r.i]], a = x["a"].array
            let rows: [(String,String)] = a.map { o in
                let ps = o["ps"].string
                return (o["b"].string, "\(jsRound(bizPitch(b, o) * 100))% it lands" + (ps.isEmpty ? "" : " (\(bizStatName(ps)))"))
            }
            return bizAsk("Pitch \(r.i + 1) of 3", "\(t)\(x["who"].string) asks: \"\(x["q"].string)\"", rows, a.indices.map { (a[$0]["b"].string, "pitch|\($0)") } + [("Never mind","cancel")], meters: meters)
        }
        let prices: [String] = T("BIZ_OFFER").array.enumerated().map { k, o in
            let raise = Double(bizFair(b, o[1].double)) * Double(r.f) / Double(100 - r.f)
            return "\(o[0].string) · raises \(Fmt.money(jsRound(raise))) · \(jsRound(bizSellOdds(r.dem, k) * 100))% sells"
        }
        return bizAsk("Set the price", t + "The pitches are done. Ask too much and nobody buys. Ask too little and you leave money behind.",
            [("Selling", "\(r.f)% of the company"), ("Underwriters keep", "7%"), ("If it doesn't sell out", "The deal is off for this year")],
            [("Ring the bell","offerDo"),("Call it off","roadStop"),("Never mind","cancel")], meters: meters, options: ("Asking price", prices, 1))
    }

    // MARK: Actions
    /// Actions for everything in this file. Returns nil when the command belongs to the main company menu.
    func bizDepth(_ op: String, _ arg: String, _ value: Int, _ b: inout Business) -> Result? {
        let i = bizInd(b.ind), S = bizSect(b.ind), K = bizK(b)
        func once(_ k: String) -> Bool { if yrCount("biz" + k) > 0 { return false }; yrBump("biz" + k); return true }
        switch op {
        case "me":
            guard b.run == true, let h = b.heir else { return nil }
            return bizAsk("Owner", "\(b.name) (\(i.name))", [("In charge", h.name), ("Their pay", "\(jsRound(bizRunCut(h) * 100))% of profit"), ("Total investment", Fmt.money(b.invest))], [("Back","cancel")], meters: [("Performance", b.perf)])
        // Going public
        case "ipo":
            if let stop = bizIpoStop(b) { return bizNo(stop) }
            if b.road?.age == c.age { return bizRoadAsk(b) }
            if yrCount("bizroad") > 0 { return bizNo("You've been on the road once this year. Try again next year.") }
            return bizAsk("Go public", "Pitch three rooms of investors, then name your price. A public company opens new locations for far less and can double in size every year. The market also values it higher.",
                [("Company value", Fmt.money(bizValue(b))), ("Likely market value", Fmt.money(bizFair(b))), ("You own", "\(jsRound(b.stake))%")], [("Start the roadshow","roadGo"),("Not yet","cancel")], meters: [("Market appetite", bizMood())], options: ("Shares to sell", [15,25,35,50].map { "\($0)% of the company" }, 1))
        case "roadGo":
            if let stop = bizIpoStop(b) { return bizNo(stop) }
            if !once("road") { return bizNo("You've been on the road once this year. Try again next year.") }
            var pool = Array(T("BIZ_ROAD").array.indices), q: [Int] = []
            while q.count < 3, !pool.isEmpty { q.append(pool.remove(at: ri(0, pool.count - 1))) }
            b.road = BizRoad(age: c.age, f: [15,25,35,50][max(0, min(3, value))], dem: clamp(jsRound(20 + Double(bizMood()) * 0.3)), q: q, i: 0)
            c.biz = b; add("stress", 4); return bizRoadAsk(b)
        case "pitch", "offerDo", "roadStop":
            guard var r = b.road, r.age == c.age, b.pub == nil else { return bizNo("The roadshow is over.") }
            if op == "roadStop" { b.road = nil; c.biz = b; return bizDone("Called off", "\(b.name) stays private for now.") }
            if op == "pitch" {
                if r.i > 2 { return bizRoadAsk(b) }
                let a = T("BIZ_ROAD")[r.q[r.i]]["a"][max(0, min(2, Int(arg) ?? 0))], e = ch(bizPitch(b, a)) ? a["ok"] : a["bad"]
                r.dem = clamp(r.dem + e[1].int); r.i += 1; b.road = r; c.biz = b
                return bizRoadAsk(b, "\(e[0].string) Demand \(Fmt.signed(e[1].int)).")
            }
            if r.i < 3 { return bizRoadAsk(b) }
            let k = max(0, min(3, value)), ask = T("BIZ_OFFER")[k][1].double, f = r.f
            let pre = bizFair(b, ask), talk = min(1, bizHype(b) * ask / Double(pre)), raised = jsRound(Double(pre) * Double(f) / Double(100 - f)), shares = 1_000_000.0
            b.road = nil
            if !ch(bizSellOdds(r.dem, k)) {
                bizBrand(&b, -6); c.biz = b; add("mood", -6); add("stress", 8)
                write("\(b.name) pulled its stock market launch. Too few people wanted in at that price.")
                return bizNo("Not enough buyers at that price, so the bankers pulled the deal. Brand −6. You can try again next year.")
            }
            bizDilute(&b, Double(f), "Public shareholders"); b.capital += jsRound(Double(raised) * 0.93)
            let offer = Double(pre + raised) / shares, pop = jsRound(((1 / ask - 1) * 70 + Double(r.dem - 50) / 4 + Double(ri(-8,12))) * talk)
            b.pub = BizPublic(shares: shares, price: offer * (1 + Double(pop) / 100), change: pop, conf: clamp(55 + jsRound(Double(r.dem) / 5)), payout: 0, hist: [Double(jsRound(offer * 100)) / 100], year: c.age)
            b.salary = min(b.salary, bizPayCap(b)); c.biz = b; add("mood", 8); _ = publicFameChange(2)
            write("\(b.name) went public.")
            return bizDone("Opening bell", "You raised \(Fmt.money(raised)) at \(bizSharePrice(offer)) a share. The first day closed \(pop >= 0 ? "up" : "down") \(abs(pop))%." + (pop >= 20 ? " You could have asked for more." : ""))
        case "window":
            guard let tip = b.pub?.tip else { return bizAsk("Trading window", "You can trade your own shares freely. When you know something the market doesn't, the window closes until the news is out.", [("Status", "Open")], [("Back","cancel")]) }
            return bizAsk("Trading window", tip.t + " Nobody outside the company knows yet.", [("Status", "Closed until next year's report"), ("When it comes out", "The price should \(tip.d > 0 ? "jump" : "drop")"), ("Trading before then", "Insider trading, up to 5 years")], [("Back","cancel")])
        // Looking after the place
        case "tend":
            return bizAsk(S.tend, "\(S.why) It slips every year. The higher it is, the better the \(S.check.lowercased()) goes.", [("Cost", Fmt.money(jsRound(K * S.share))), ("Adds", "28 to 38"), ("Company capital", Fmt.money(b.capital))], [(S.tend,"tendDo"),("Never mind","cancel")], meters: [(S.gauge, bizUp(b))])
        case "tendDo":
            let n = jsRound(K * S.share)
            if b.capital < n { return bizNo("The company can't afford it.") }
            if !once("tend") { return bizNo("Once a year is enough.") }
            let was = bizUp(b), now = clamp(was + ri(28,38))
            b.capital -= n; b.up = now; c.biz = b
            return bizDone(S.tend, "\(S.gauge) +\(now - was) for \(Fmt.money(n)).")
        // Drug trials
        case "rx" where i.rx:
            if let x = b.rx { return bizAsk("Drug trials", "Your treatment for \(x.w) is in phase \(x.ph) of 3. Results come once a year.", [("Chance it works", "\(jsRound(bizRxOdds(b, x.k, x.ph) * 100))%"), ("What helps", "Lab standards and your smarts")], [("Back","cancel")]) }
            if b.years < 1 { return bizNo("Get through your first year before you start a trial.") }
            let live = (b.pat ?? []).filter { $0.until > c.age }, table = T("BIZ_RX").array
            let list: [String] = table.indices.map { k in
                let odds = [1,2,3].reduce(1.0) { $0 * bizRxOdds(b, k, $1) }
                return "\(capFirst(bizRxName(k))) · \(Fmt.money(bizRxCost(b, k, 1))) · sales +\(jsRound(table[k]["b"].double * 100))% · \(jsRound(odds * 100))% works"
            }
            return bizAsk("Drug trials", "Three phases, one a year. Pass them all and an eight-year patent lifts everything you sell.",
                [("Patents now", live.isEmpty ? "None" : live.map { "\($0.w) (to \($0.until))" }.joined(separator: ", ")), ("Company capital", Fmt.money(b.capital)), ("What helps", "Lab standards and your smarts")],
                [("Start phase 1","rxDo"),("Never mind","cancel")], meters: [(S.gauge, bizUp(b))], options: ("What will you treat?", list, 0))
        case "rxDo" where i.rx:
            let k = max(0, min(2, value)), n = bizRxCost(b, k, 1)
            if b.rx != nil || b.years < 1 { return bizNo("You can't start another trial right now.") }
            if b.capital < n { return bizNo("The company needs \(Fmt.money(n)) for phase 1.") }
            let w = bizRxName(k)
            b.capital -= n; b.rx = BizTrial(k: k, w: w, ph: 1, age: c.age); c.biz = b
            return bizDone("Trial started", "The first volunteers are taking your treatment for \(w). You'll know in a year.")
        case "succ", "succDo", "mentor", "unheir", "unheirDo", "handover", "handDo", "takeback", "takeDo":
            return bizSuccession(op, value, &b)
        default: return nil
        }
    }
    private func bizRxName(_ k: Int) -> String { let w = T("BIZ_RX")[k]["w"].strings; return w[(c.age + k) % max(1, w.count)] }

    private func bizSuccession(_ op: String, _ value: Int, _ b: inout Business) -> Result {
        let kids = bizHeirs
        func once(_ k: String) -> Bool { if yrCount("biz" + k) > 0 { return false }; yrBump("biz" + k); return true }
        if op == "succ" || op == "succDo", b.heir == nil {
            if op == "succ" {
                return bizAsk("Succession", "Who takes over \(b.name) one day? Pick someone and get them ready.",
                    [("Your children", kids.isEmpty ? "None are grown up yet" : "Start low, learn fast if they're smart, take 5% of profit"), ("A professional", "Starts readier, takes 10% of profit")],
                    [("Name them","succDo"),("Never mind","cancel")], options: ("Next in line", kids.map { "\($0.first) · smarts \($0.smarts ?? 50)/100" } + ["Hire a professional"], 0))
            }
            let p = kids.indices.contains(value) ? kids[value] : nil
            if p == nil && !once("pro") { return bizNo("You've already searched for a professional this year.") }
            let h: BizHeir
            if let p {
                let sm = p.smarts ?? 50, inside = b.staff.contains { $0.kin == p.id }
                h = BizHeir(id: p.id, name: p.first + " " + p.last, smarts: sm, ready: clamp(jsRound(Double(sm) * 0.3 + (inside ? 12 : 0))))
            } else { h = BizHeir(name: pickS(Game.actorFirst) + " " + pickS(Game.actorLast), smarts: ri(55,85), ready: ri(35,55)) }
            b.heir = h; c.biz = b
            let rest = kids.filter { $0.id != p?.id }
            if let p { closer(p.id, 8) }
            for x in rest { closer(x.id, -6) }
            return bizDone("Next in line", "\(h.name) will take over \(b.name) one day." + (rest.isEmpty ? "" : " \(Fmt.list(rest.prefix(3).map { $0.first })) took it badly."))
        }
        guard let h = b.heir else { return bizNo("Nobody is next in line.") }
        let cut = "\(jsRound(bizRunCut(h) * 100))% of profit", fit = "\(bizRunFit(h))/100"
        switch op {
        case "succDo": return bizNo("Somebody is already next in line.")
        case "succ":
            if b.run == true {
                return bizAsk("Succession", "\(h.name) runs \(b.name). You still own your share.", [("Their pay", cut), ("They're good for about", fit + " performance")], [("Take back control","takeback"),("Back","cancel")], meters: [("Readiness", h.ready), ("Company performance", b.perf)])
            }
            return bizAsk("Succession", "\(h.name) is next in line at \(b.name).", [("Ready enough to run it at", fit + " performance"), ("Their pay in charge", cut)] + (h.id != nil ? [("If you die", "A ready heir starts stronger")] : []),
                [("Mentor them","mentor"),("Hand over the company","handover"),("Choose someone else","unheir"),("Back","cancel")], meters: [("Readiness", h.ready)])
        case "unheir":
            return bizAsk("Choose someone else", "Drop \(h.name) as the next in line? Their training is lost.", [("Relationship", h.id != nil ? "−15" : "No change")], [("Drop them","unheirDo"),("Keep them","cancel")])
        case "unheirDo":
            if b.run == true { return bizNo("\(h.name) runs the company. Take back control first.") }
            b.heir = nil; c.biz = b
            if let id = h.id { closer(id, -15) }
            return bizDone("Dropped", "\(h.name) is no longer next in line.")
        case "mentor":
            if h.ready >= 100 { return bizNo("\(h.name) is as ready as they'll ever be.") }
            if !once("mentor") { return bizNo("You've mentored \(h.name) this year.") }
            let now = clamp(h.ready + 6 + jsRound(Double(h.smarts) / 12) + ri(0,5))
            b.heir?.ready = now; c.biz = b; add("stress", 2)
            if let id = h.id { closer(id, 4) }
            return bizDone("Mentoring", "You took \(h.name) through a year of meetings. Readiness +\(now - h.ready).")
        case "handover":
            return bizAsk("Hand over the company", "You stay the owner, but \(h.name) makes the decisions. You're free to rest, retire or take another job.",
                [("Performance", "Settles near \(fit) (now \(b.perf))"), ("Their pay", cut), ("Your salary", "Stops. Bonuses and dividends don't")] + (b.pub != nil ? [("Shareholders", h.ready >= 60 ? "Confidence +5" : "Confidence −12, not ready")] : []),
                [("Hand it over","handDo"),("Not yet","cancel")], meters: [("Readiness", h.ready)])
        case "handDo":
            if b.run == true { return bizNo("\(h.name) already runs it.") }
            if !once("hand") { return bizNo("The company has changed hands once this year. Give it time to settle.") }
            b.run = true; b.salary = 0; b.care = nil; b.road = nil; b.pub?.guide = nil
            bizConf(&b, h.ready >= 60 ? 5 : -12); c.biz = b
            if let id = h.id { closer(id, 10) }
            add("stress", -12); write("You handed \(b.name) over to \(h.name).")
            return bizDone("A new chapter", "\(h.name) now runs \(b.name). You still own \(jsRound(b.stake))% of it.")
        case "takeback":
            if b.run != true { return bizNo("You already run it.") }
            if c.retired { return bizNo("You're retired. \(h.name) is staying in charge.") }
            if bizLocked(b) { return bizNo("Shareholders won't have you back as CEO until you're \(b.out ?? 0).") }
            return bizAsk("Take back control", "Step back in as CEO of \(b.name)." + (c.job != nil ? " You'll leave your job." : "") + bothWarn, [("Next in line", "\(h.name) stays")] + (h.id != nil ? [("Relationship", "−8")] : []), [("Take over again","takeDo"),("Leave it","cancel")])
        default:
            if b.run != true || c.retired || bizLocked(b) { return bizNo("You can't do that now.") }
            if !once("hand") { return bizNo("The company has changed hands once this year. Give it time to settle.") }
            if c.job != nil { endJob() }
            b.run = nil; c.biz = b
            if let id = h.id { closer(id, -8) }
            return bizDone("Back in charge", "You're CEO of \(b.name) again.")
        }
    }
}

// Quarterly results and activist investors. Mirrors the same section of web/src/work.js; lines and demands come from BIZ_QTR, BIZ_ACTV and BIZ_DEMAND.
public struct BizQuarterly: Codable, Equatable { public var age: Int, p: [Int], w: [String], m: Int }

extension Game {
    // MARK: Quarterly results: a public company, or one you were hired to run, answers for every quarter
    func bizLocked(_ b: Business) -> Bool { (b.out ?? 0) > c.age && b.stake <= 50 }
    func bizTrust(_ b: Business) -> Int { b.hired == true ? b.board ?? 60 : b.pub?.conf ?? 50 }
    func bizSeat(_ b: Business) -> Bool { (b.seat ?? 0) > c.age }
    /// After three good years in a row, investors expect more each time.
    func bizRaise(_ b: Business) -> Double { 1 + min(0.2, 0.05 * Double(max(0, (b.good ?? 0) - 2))) }
    func bizAim(_ b: Business, _ k: Int) -> Int { jsRound(max(Double(bizCost(b.ind)) * 0.05, Double(b.net)) * Game.bizGuides[k].1 * bizRaise(b)) }
    /// Within 3% counts as on target.
    func bizQtrWord(_ x: Int) -> String { x < -3 ? "missed" : x > 3 ? "beat" : "on target" }
    func bizQuarters(_ b: inout Business) {
        if b.pub == nil && b.hired != true { return }
        let behind = b.pull == true, aim: Double
        b.pull = nil
        if let P = b.pub, P.guide != nil { aim = Double(P.target) }
        else if b.reports.count > 1 { aim = max(Double(bizCost(b.ind)) * 0.05, Double(b.reports[1].net + b.reports[1].salary) * 0.8) * bizRaise(b) }
        else { b.qr = nil; return }
        let i = bizInd(b.ind), vol = i.vol * (bizSeat(b) ? 0.7 : 1), wob = (0..<4).map { _ in Double(ri(-10,10)) * vol / 100 }, mid = wob.reduce(0, +) / 4
        let own = T("BIZ_QTR")[i.sect].strings
        var up = [own[0]] + T("BIZ_QTR")["up"].strings, down = [own[1]] + T("BIZ_QTR")["down"].strings
        let base = Double(b.net) / aim - 1 - mid
        let p: [Int] = wob.indices.map { k in max(-100, min(200, jsRound((base + wob[k] - (behind && k == 0 ? 0.5 : 0)) * 100))) }
        let w: [String] = p.indices.map { k in
            if behind && k == 0 && p[k] < 0 { return "Last year's early sales left a hole" }
            return p[k] < 0 ? down.remove(at: ri(0, down.count - 1)) : up.remove(at: ri(0, up.count - 1))
        }
        let m = p.filter { $0 < -3 }.count
        b.qr = BizQuarterly(age: c.age, p: p, w: w, m: m)
        b.bad = m >= 2 ? (b.bad ?? 0) + 1 : 0; b.good = m < 2 && b.net > 0 ? (b.good ?? 0) + 1 : 0
        tell("biz", "Quarter by quarter, \(b.name): " + p.map { bizQtrWord($0) }.joined(separator: ", ") + ".", p: 54, b: "", row: ["Quarters", capFirst(p.map { bizQtrWord($0) }.joined(separator: ", "))], rep: true, qtr: true)
    }
    func bizStatName(_ k: String) -> String { ["perf": "performance", "ready": "their readiness", "food": "food rating", "cook": "your cooking", "cookhand": "whoever cooks"][k] ?? k }
    /// Where your performance settles when nothing else pushes it: a mix of everything about you.
    public var bizLevel: Int {
        let mind = Double(c.st.smarts) * 0.3 + Double(c.st.charm) * 0.2 + Double(c.st.mood) * 0.15
        let body = Double(c.st.health) * 0.15 + Double(c.karma) * 0.1 + Double(c.st.energy) * 0.1
        return jsRound(10 + 0.8 * (mind + body) + (c.biz.map { Double(bizBrain($0) - 24) * 0.15 } ?? 0))
    }
    /// Late nights count for more when you're sharp and rested.
    var bizHours: (Int, Int) {
        let f = 0.4 + Double(c.st.smarts) * 0.007 + Double(c.st.energy) * 0.003, r = bizWeak ? (4.0, 9.0) : (10.0, 18.0)
        return (jsRound(r.0 * f), jsRound(r.1 * f))
    }
    /// Investors ask around before they trust you.
    func bizPitch(_ b: Business, _ a: JSON) -> Double { min(0.92, max(0.08, bizChance(b, a) + (a["ps"].string == "karma" ? 0 : Double(c.karma - 50) / 250))) }
    var bizExplain: Double { min(0.92, max(0.15, 0.6 + Double(c.st.charm - 50) / 125 + Double(c.karma - 50) / 300)) }
    func bizQtrAsk() {
        guard let b = c.biz, let q = b.qr else { return }
        let caught = bizCaught(heat: (b.heat ?? 0) + 1, pub: b.pub != nil)
        var rows: [[String]] = q.p.indices.map { k in
            let x = q.p[k]
            return ["Q\(k + 1)", (x <= -100 ? "Lost money" : x < -3 ? "Missed by \(-x)%" : x > 3 ? "Beat it by \(x)%" : "On target") + " · " + q.w[k]]
        }
        rows.append(["Explain it", "\(jsRound(bizExplain * 100))% they accept it (charm, karma)" + (b.pub != nil ? " · shares −4%" : "")])
        rows.append(["Cut costs", "+\(Fmt.money(jsRound(bizK(b) * 0.04))) · morale −12, quality −6"])
        rows.append(["Count sales early", "+\(Fmt.money(jsRound(Double(b.rev) * 0.03))) now · a crime, \(jsRound(caught * 100))% caught"])
        var p = Pending(kind: "bizev", id: "qtr", title: ["", "", "Two bad quarters", "Three bad quarters", "Four bad quarters"][q.m], cat: "Business",
                        text: (b.hired == true ? "The owners of " : "Shareholders in ") + b.name + " want to know what went wrong.", choices: opts(["Explain it honestly", "Cut costs to catch up", "Count sales early"]))
        p.tone = "no"; p.rows = rows
        queueP(p)
    }
    func bizQtrDo(_ i: Int) -> Bool? {
        guard var b = c.biz else { return nil }
        if i == 0 {
            let ok = ch(bizExplain)
            if let n = b.pub?.price { b.pub?.price = n * 0.96 }
            bizConf(&b, ok ? 10 : -4); c.biz = b
            write(ok ? "You told them what went wrong and what comes next. They believed you." : "You explained the bad quarters, and nobody liked the answer."); return ok
        }
        if i == 1 {
            let n = jsRound(bizK(b) * 0.04)
            b.capital += n; bizConf(&b, 3)
            for k in b.staff.indices { b.staff[k].morale = clamp(b.staff[k].morale - 12) }
            for k in b.products.indices { b.products[k].sup.q = max(5, b.products[k].sup.q - 6) }
            bizOwn(b)?.cut(self, &b)
            c.biz = b; add("stress", 4)
            write("You cut \(Fmt.money(n)) from the budget at \(b.name). Everyone felt it."); return true
        }
        let n = jsRound(Double(b.rev) * 0.03)
        b.capital += n; b.pull = true; b.heat = (b.heat ?? 0) + 1; bizConf(&b, 6); c.biz = b
        add("karma", -6); add("stress", 6)
        write("You counted \(Fmt.money(n)) of next year's sales at \(b.name) early. The year looks better on paper."); return true
    }

    // MARK: Activist investors: after two bad years, somebody buys in and wants changes
    /// Earlier activists sell their shares back to everyone else.
    func bizFold(_ b: inout Business) {
        let names = T("BIZ_ACTV").strings
        var list = (b.holders ?? []).filter { !names.contains($0.name) }
        guard let k = list.indices.max(by: { list[$0].pct < list[$1].pct }) else { return }
        list[k].pct += (b.holders ?? []).filter { names.contains($0.name) }.reduce(0) { $0 + $1.pct }
        b.holders = list
    }
    func bizActOdds(_ b: Business) -> Double {
        if b.stake > 50 { return 1 }
        let people = Double(bizTrust(b)) / 300 + Double(b.perf - 50) / 200 + Double(c.st.charm - 50) / 200
        return min(0.9, max(0.05, 0.12 + b.stake / 100 * 0.8 + people))
    }
    /// The less you own, the likelier somebody tries.
    func bizActTry() -> Bool {
        guard var b = c.biz, b.pub != nil || b.hired == true, c.age >= (b.actAt ?? 0), (b.bad ?? 0) >= 2 || bizTrust(b) < 35 else { return false }
        guard ch(0.7 - b.stake / 100 * 0.6 + (b.lure == true ? 0.2 : 0)) else { return false }
        bizFold(&b)
        guard var list = b.holders, let k = list.indices.max(by: { list[$0].pct < list[$1].pct }), list[k].pct >= 11 else { return false }
        let pct = ri(5,10), n = pickS(T("BIZ_ACTV").strings)
        var d: [String] = []
        if b.net > 0 && (b.hired == true || (b.pub?.payout ?? 0) < 50) { d.append("div") }
        if b.locs >= 4 { d.append("close") }
        if !bizSeat(b) { d.append("seat") }
        if b.stake < 50 && (b.perf < 45 || (b.bad ?? 0) >= 3) { d += ["ceo", "ceo"] }
        if d.isEmpty { return false }
        list[k].pct -= Double(pct); list.append(BizHolder(name: n, pct: Double(pct)))
        b.holders = list; b.lure = nil; b.actAt = c.age + 3; c.biz = b
        bizActAsk(n, pct, pickS(d)); return true
    }
    func bizActCost(_ b: Business, _ pct: Int) -> Int { jsRound(Double(bizCapValue(b)) * Double(pct) / 100 * 1.25) }
    func bizActShut(_ b: Business) -> Int { max(1, jsRound(Double(b.locs) * 0.2)) }
    func bizActAsk(_ n: String, _ pct: Int, _ d: String) {
        guard let b = c.biz else { return }
        let D = T("BIZ_DEMAND")[d], cost = bizActCost(b, pct), win = bizActOdds(b), k = bizActShut(b), i = bizInd(b.ind), H = b.hired == true
        let deal: String
        switch d {
        case "div": deal = H ? "\(Fmt.money(jsRound(Double(b.net) * 0.25))) leaves the company" : "Dividends at 50% for 3 years"
        case "close": deal = "\(Fmt.grp(k)) \(k == 1 ? i.place : bizPlaces(i)) closed · performance +8"
        case "seat": deal = H ? "Your pay −10% · steadier sales for 5 years" : "Your top pay −1/3 · steadier sales for 5 years"
        default: deal = H ? "You leave with half a year's pay" : "You keep your shares, and can return in a year"
        }
        var rows: [[String]] = [[D["b"].string, deal], ["Refuse", win >= 1 ? "You own more than half, so you can't lose the vote" : "\(jsRound(win * 100))% you win the vote"]]
        if win < 1 {
            rows.append(["What helps", H ? "Confidence, performance, charm" : "Your stake, confidence, performance, charm"])
            rows.append(["If you lose", d == "ceo" ? (H ? "You're fired" : "You're out as CEO for 3 years") : "They get it anyway"])
        }
        rows.append(["Buy them out", Fmt.money(cost) + (b.capital < cost ? ", more than the company has" : " · others may try the same")])
        var p = Pending(kind: "bizev", id: "act", title: "An activist investor", cat: "Business", text: "\(n) bought \(pct)% of \(b.name). " + D["t"].string,
                        choices: opts([(D["b"].string, true), ("Refuse and face a vote", true), ("Buy them out", b.capital >= cost)]))
        p.tone = "no"; p.rows = rows; p.ctx = ["n": n, "pct": String(pct), "d": d]
        p.meters = [PMeter(label: H ? "Board confidence" : "Shareholder confidence", value: bizTrust(b))]
        queueP(p)
    }
    /// Out of the top job, still an owner. Whoever is next in line takes over.
    func bizOust(_ b: inout Business, _ years: Int) -> String {
        let h = b.heir ?? BizHeir(name: pickS(Game.actorFirst) + " " + pickS(Game.actorLast), smarts: 70, ready: 60)
        b.heir = h; b.run = true; b.salary = 0; b.care = nil; b.road = nil; b.out = c.age + years; b.pub?.guide = nil
        return h.name
    }
    func bizActGive(_ b: inout Business, _ d: String) -> String {
        if d == "div" {
            if b.hired == true { let n = jsRound(Double(max(0, b.net)) * 0.25); b.capital -= n; return "\(Fmt.money(n)) went out to the owners" }
            b.pub?.payout = 50; b.pub?.lock = c.age + 3; return "Half of all profit now goes to shareholders"
        }
        if d == "close" {
            let n = bizActShut(b), i = bizInd(b.ind)
            bizReplan(&b) { bizShut(&$0, n); $0.perf = min(100, $0.perf + 8) }
            b.capital += jsRound(Double(bizCost(b.ind)) * 0.35) * n
            for k in b.staff.indices { b.staff[k].morale = clamp(b.staff[k].morale - 8) }
            return "\(Fmt.grp(n)) \(n == 1 ? i.place : bizPlaces(i)) closed"
        }
        b.seat = c.age + 5; b.salary = b.hired == true ? jsRound(Double(b.salary) * 0.9) : min(b.salary, bizPayCap(b))
        return "Their pick joined the board"
    }
    func bizActDo(_ i: Int, _ x: [String: String]) -> Bool? {
        guard var b = c.biz else { return nil }
        let who = x["n"] ?? "The investor", pct = Int(x["pct"] ?? "") ?? 5, d = x["d"] ?? "seat", H = b.hired == true
        b.bad = 0
        if i == 2 {
            let n = bizActCost(b, pct), k = 1 - Double(pct) / 100
            b.capital -= n
            if let shares = b.pub?.shares {
                b.holders = (b.holders ?? []).filter { $0.name != who }.map { BizHolder(name: $0.name, pct: $0.pct / k) }
                b.own = b.stake / k; b.pub?.shares = shares * k
            } else { bizFold(&b) }
            bizConf(&b, -5); b.actAt = c.age + 1; b.lure = true; c.biz = b
            write("\(b.name) paid \(who) \(Fmt.money(n)) to go away. Other investors took note."); return true
        }
        if i == 0 {
            if d == "ceo" {
                if H { c.biz = b; bizLeave("resigned", 0.5); return nil }
                bizConf(&b, 15); let name = bizOust(&b, 1); c.biz = b; add("mood", -5); add("stress", -10)
                write("You stepped aside at \(b.name). \(name) runs it now, and you kept your shares."); return nil
            }
            let t = bizActGive(&b, d); bizConf(&b, 12); c.biz = b
            write("You agreed with \(who). \(t)."); return true
        }
        add("stress", 8)
        if ch(bizActOdds(b)) {
            bizFold(&b); bizConf(&b, max(10, 45 - bizTrust(b))); c.biz = b; add("mood", 5)
            write("The vote went your way. \(who) sold its shares and left."); return true
        }
        add("mood", -8)
        if d == "ceo" {
            if H { c.biz = b; bizLeave("fired", 0.5); return false }
            bizConf(&b, 5); let name = bizOust(&b, 3); c.biz = b
            write("Shareholders voted you out as CEO of \(b.name). \(name) runs it now. You still own your shares."); return false
        }
        let t = bizActGive(&b, d); bizConf(&b, -5); c.biz = b
        write("You lost the vote to \(who). \(t)."); return false
    }
    /// Whoever runs it pays down the company loan out of spare money, and sees drug trials through honestly.
    func bizRunLate() {
        guard var b = c.biz, let h = b.heir else { return }
        let pay = min(b.loan ?? 0, max(0, b.capital) / 2)
        if pay > 0 { b.loan = (b.loan ?? 0) - pay; b.capital -= pay; tell("biz", "\(h.name) repaid \(Fmt.money(pay)) of the company loan.", b: "", row: ["Loan repaid", Fmt.money(pay)], rep: true) }
        guard let x = b.rx, x.age < c.age else { c.biz = b; return }
        let w = x.w, lift = T("BIZ_RX")[x.k]["b"].double, ok = ch(bizRxOdds(b, x.k, x.ph))
        b.rx?.age = c.age
        defer { c.biz = b }
        if !ok { b.rx = nil; tell("biz", "\(h.name) stopped the \(w) trial after phase \(x.ph) failed.", rep: true); return }
        if x.ph >= 3 {
            let p = BizPatent(w: w, b: lift, until: c.age + 8, hid: x.hid, old: x.old)
            bizReplan(&b) { $0.pat = ($0.pat ?? []) + [p] }; b.rx = nil
            tell("biz", "The treatment for \(w) was approved, and \(h.name) set a fair price.", rep: true); return
        }
        let n = bizRxCost(b, x.k, x.ph + 1)
        if b.capital < n {
            let sell = jsRound(bizK(b) * lift * Double(x.ph) * 0.35)
            b.rx = nil; b.capital += sell; tell("biz", "\(h.name) sold the \(w) research for \(Fmt.money(sell)).", rep: true); return
        }
        b.capital -= n; b.rx?.ph += 1
        tell("biz", "The \(w) trial passed phase \(x.ph), and \(h.name) paid for the next one.", rep: true)
    }
}
