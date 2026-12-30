import Foundation

// Growth rules by kind of business, and buying rivals. Mirrors BIZ_KIND, BIZ_TOP and the "Rivals" section of web/src/work.js.

/// A company's offer under way for a rival: what you bid over its price, and how its board fights back.
public struct BizBid: Codable, Equatable { public var prem: Int; public var def: String? = nil }
/// Another big name in your trade. n: size in ordinary locations' worth of sales, h: how well it's run, own: the percent your company holds, paid: what it paid.
public struct BizRival: Codable, Equatable, Identifiable {
    public var id: String, name: String, n: Double, h: Int, own = 0, paid = 0
    /// Turned you down this year (your age), the bid under way, cleared by the regulator, and what is left for sale after part is sold off.
    public var no: Int? = nil, bid: BizBid? = nil, cleared: Bool? = nil, cut: Double? = nil
}

extension Game {
    static let coLimit = 0.3, coPrem = [20, 35, 50, 75]

    // MARK: How hard a market is to break into, and how big a company can get before growth gets harder
    private func bizKindRow(_ i: BizIndustry) -> JSON { T("BIZ_KIND")[T("BIZ_TOP")[i.id][0].string] }
    /// What one ordinary location sells a year in the United States. Every size is counted in locations of that size.
    func bizUnitSales(_ i: BizIndustry) -> Double { Double(i.cost) * 0.7 * i.dm * bizLift(i) }
    func bizTopN(_ i: BizIndustry) -> Double { max(8, T("BIZ_TOP")[i.id][1].double * 1e9 / bizUnitSales(i)) }
    func bizRoomN(_ i: BizIndustry) -> Double { max(25, bizTopN(i) * bizKindRow(i)["room"].double) }
    /// How much harder growth is at n locations' worth of sales: 1 means not at all.
    func bizDrag(_ i: BizIndustry, _ n: Double) -> Double {
        let r = bizRoomN(i), top = max(r, bizTopN(i))
        return pow(max(1, n / r), bizKindRow(i)["slow"].double) * pow(max(1, n / top), 0.5)
    }
    /// The same, added up over every size from 0 to n.
    func bizDragSum(_ i: BizIndustry, _ n: Double) -> Double {
        let r = bizRoomN(i), top = max(r, bizTopN(i)), e = bizKindRow(i)["slow"].double
        func part(_ m: Double) -> Double { m <= r ? m : r + r / (1 + e) * (pow(m / r, 1 + e) - 1) }
        if n <= top { return part(n) }
        return part(top) + pow(top / r, e) * top / (1 + e + 0.5) * (pow(n / top, 1 + e + 0.5) - 1)
    }
    func bizStep(_ i: BizIndustry) -> Double { bizKindRow(i)["step"].double }
    /// Years buyers take to trust a new name. 0: at once.
    func bizTrustYears(_ i: BizIndustry) -> Int { bizKindRow(i)["yrs"].int }
    /// A new name in a careful market sells less until buyers trust it.
    func bizTrusted(_ b: Business) -> Double {
        let start = bizKindRow(bizInd(b.ind))["start"].double
        return start + (1 - start) * (b.known ?? 100) / 100
    }
    func bizKnownUp(_ b: Business) -> Double {
        let y = bizTrustYears(bizInd(b.ind)); if y == 0 { return 100 }
        let pull: Double = 0.5 + Double(b.perf) / 200 + Double(b.brand ?? 0) / 160 + Double(bizBrain(b) - 24) / 250
        return 100 / Double(y) * max(0.4, pull)
    }
    /// How much a crew at this pay sells and gets done, next to one on average pay.
    func payWork(_ k: Double) -> Double {
        let P = T("PAY_WORK"), j = min(3, Int(k.rounded(.down)))
        return P[j].double + (P[j + 1].double - P[j].double) * (k - Double(j))
    }

    // MARK: Rivals: buy their shares, take them over, and run them as a parent company
    public func coBuys(_ b: Business) -> Bool { b.ind != "streaming" }
    func coList(_ b: inout Business) -> [BizRival] {
        if let L = b.riv { return L }
        let i = bizInd(b.ind), top = bizTopN(i); var used: Set<String> = [b.name]
        let first = T("CO_NAME").strings, tails = T("CO_TAIL").strings
        let sizes = [max(2, min(6, top * 0.001)), max(5, top * 0.012), max(12, top * 0.08), top * 0.9]
        var L: [BizRival] = []
        for (k, n) in sizes.enumerated() {
            var a = "", tries = 0
            repeat { a = pickS(first); tries += 1 } while (used.contains(a) || b.name.contains(a)) && tries < 40
            used.insert(a); let name = a + " " + pickS(tails)
            let size = Double(jsRound(n * Double(ri(80, 125)) / 100 * 10)) / 10
            L.append(BizRival(id: "co\(k)", name: name, n: size, h: ri(35, 75)))
        }
        b.riv = L; return L
    }
    func coSales(_ b: Business, _ x: BizRival) -> Int {
        let d = Double(bizMarket().d[b.ind] ?? 50)
        return jsRound(x.n * Double(bizPxD(bizUnitSales(bizInd(b.ind)))) * (0.6 + d / 125))
    }
    func coProfit(_ b: Business, _ x: BizRival) -> Int { jsRound(Double(coSales(b, x)) * Double(x.h - 25) / 250) }
    func coValue(_ b: Business, _ x: BizRival) -> Int { jsRound(Double(coSales(b, x)) * (0.5 + Double(x.h) / 100)) }
    func coSubs(_ b: Business) -> [BizRival] { (b.riv ?? []).filter { $0.own > 50 } }
    func coWorth(_ b: Business) -> Int { (b.riv ?? []).reduce(0) { $0 + ($1.own > 0 ? jsRound(Double(coValue(b, $1)) * Double($1.own) / 100 * 0.9) : 0) } }
    /// Fewer rivals to fight: every company you control adds a little to your own sales.
    func coLift(_ b: Business) -> Double { 1 + min(0.1, Double(coSubs(b).count) * 0.03) }
    /// Your slice of the whole trade, with the biggest real company of the kind holding about a third of it.
    func coShare(_ b: Business, _ x: BizRival? = nil) -> Double {
        let others = coSubs(b).reduce(0.0) { $0 + ($1.id == x?.id ? 0 : $1.n) }
        return (bizReach(b) + others + (x?.n ?? 0)) / (bizTopN(bizInd(b.ind)) * 3)
    }
    /// The more of it you already hold, the dearer the next slice.
    func coStakeCost(_ b: Business, _ x: BizRival, _ p: Int) -> Int { jsRound(Double(coValue(b, x)) * Double(p) / 100 * (1 + Double(2 * x.own + p) / 200)) }
    func coStakeBack(_ b: Business, _ x: BizRival, _ p: Int) -> Int { jsRound(Double(coValue(b, x)) * Double(p) / 100 * 0.97) }
    /// What is actually for sale: the company, or what is left of it after part is sold off to please the regulator.
    func coPart(_ x: BizRival) -> BizRival { var y = x; if let n = x.cut { y.n = n }; return y }
    func coPrice(_ b: Business, _ x: BizRival, _ prem: Int) -> Int { jsRound(Double(coValue(b, coPart(x))) * Double(100 - x.own) / 100 * (1 + Double(prem) / 100)) }
    /// The bank will lend up to half of what you're buying.
    func coLoanRoom(_ b: Business, _ x: BizRival) -> Int { jsRound(Double(coValue(b, coPart(x))) * 0.5) }
    func coCanPay(_ b: Business, _ x: BizRival, _ n: Int) -> Bool { max(0, b.capital) + coLoanRoom(b, x) >= n }
    private func coPay(_ b: inout Business, _ n: Int) -> Int {
        let cash = min(n, max(0, b.capital)), lent = n - cash
        b.capital -= cash; if lent > 0 { b.loan = (b.loan ?? 0) + lent }
        return lent
    }
    func coOdds(_ b: Business, _ x: BizRival, _ prem: Int, _ hostile: Bool) -> Double {
        var o: Double = (hostile ? 0.05 : -0.05) + Double(prem) / 100 + Double(x.own) / 150
        o += Double(50 - x.h) / 150 + Double(c.st.charm - 50) / 400 + Double(bizBrain(b) - 24) / 400
        o += hostile ? Double(b.brand ?? 0) / 500 : Double(c.karma - 50) / 250
        return min(0.95, max(0.05, o))
    }
    private func coPct(_ n: Double) -> String { "\(jsRound(n * 100))%" }
    private func coTake(_ b: inout Business, _ x: inout BizRival, _ cost: Int, _ hostile: Bool) -> Result {
        var back = 0
        if let cut = x.cut {
            if x.own > 0 {
                let part = jsRound(Double(x.paid) * (x.n - cut) / x.n); var sold = x; sold.n = x.n - cut
                back = jsRound(Double(coValue(b, sold)) * (Double(x.own) / 100) * 0.97); b.capital += back; x.paid -= part
            }
            x.n = cut; x.cut = nil
        }
        let lent = coPay(&b, cost)
        x.paid += cost; x.own = 100; x.bid = nil; bizConf(&b, hostile ? -4 : 5); bizBrand(&b, hostile ? -3 : 3); add("mood", 10); add("stress", hostile ? 6 : 2)
        write(b.name + (hostile ? " took over " : " bought ") + x.name + " for " + Fmt.money(cost) + ".")
        var msg = x.name + " now belongs to " + b.name + ". You paid " + Fmt.money(cost) + (lent > 0 ? ", " + Fmt.money(lent) + " of it borrowed" : "") + ". "
        msg += hostile ? "Their old boss left with a box and a very long look." : "Their boss stays on to run it."
        if back > 0 { msg += " Your share of the part sold off came to " + Fmt.money(back) + "." }
        return bizDone(hostile ? "It's yours" : "Deal signed", msg)
    }
    /// The regulator steps in when one owner would hold too much of a trade.
    private func coLaw(_ b: Business, _ x: BizRival, _ then: String) -> Result? {
        let s = coShare(b, x); if s <= Game.coLimit { return nil }
        return bizAsk("The regulator objects", "With " + x.name + " you'd hold about " + coPct(min(1, s)) + " of the whole trade. Over " + coPct(Game.coLimit) + " and the government calls it a monopoly.",
                      [("You can", "Sell part of it off first"), ("Or", "Argue it in court"), ("Court costs", Fmt.money(jsRound(Double(coValue(b, x)) * 0.02)))],
                      [("Sell part of it off", "co_split|\(x.id)|\(then)"), ("Fight it in court", "co_court|\(x.id)|\(then)"), ("Walk away", "cancel")])
    }
    private func coPremForm(_ b: Business, _ x: BizRival, _ hostile: Bool, _ val: Int, warn: Bool = true) -> FormPick {
        FormPick("Your price", Game.coPrem.map { q in "\(q)% over: \(Fmt.money(coPrice(b, x, q))) · \(coPct(coOdds(b, x, q, hostile)))" + (!warn || coCanPay(b, x, coPrice(b, x, q)) ? "" : " · can't pay") }, values: Game.coPrem, val: val)
    }
    /// The board's answer to a hostile bid.
    private func coFight(_ b: Business, _ x: BizRival) -> Result {
        let k = x.bid?.def ?? "pill", prem = x.bid?.prem ?? 35, cost = coPrice(b, x, prem + (k == "knight" ? 15 : 0))
        let vote: Double = min(0.9, max(0.1, 0.25 + Double(x.own) / 100 + Double(c.st.charm - 50) / 200 + Double(50 - x.h) / 200))
        let odds: Double = k == "pill" ? min(0.9, 0.4 + Double(c.st.smarts - 50) / 200 + Double(bizBrain(b) - 24) / 300)
            : k == "knight" ? 0.85 : min(0.9, 0.5 + Double(c.karma - 50) / 150 + Double(c.st.charm - 50) / 300)
        let title = k == "pill" ? "Poison pill" : k == "knight" ? "A white knight" : "The staff revolt"
        let text = k == "pill" ? "Their board is letting every other shareholder buy new shares half price, to water yours down."
            : k == "knight" ? "A company friendlier to them has offered to buy \(x.name) instead." : "Their people say they'll walk out the day you walk in."
        let act = k == "pill" ? ("Take them to court", "co_sue") : k == "knight" ? ("Outbid them", "co_raise") : ("Promise no layoffs", "co_promise")
        let fee = jsRound(Double(coValue(b, x)) * 0.03), broke = k == "pill" && b.capital < fee
        let extra = k == "pill" ? " · " + Fmt.money(fee) : k == "knight" ? " · " + Fmt.money(cost) : ""
        var buttons: [(String, String)] = broke ? [] : [(act.0, act.1 + "|" + x.id)]
        buttons += [("Fire their board", "co_vote|" + x.id), ("Walk away", "co_walk|" + x.id)]
        var r = bizAsk(title, text, [("Your offer", Fmt.money(coPrice(b, x, prem))), (act.0, broke ? "Can't pay " + Fmt.money(fee) : coPct(odds) + " it works" + extra), ("Ask the shareholders to fire the board", coPct(vote) + " they do")], buttons)
        // The board is waiting for an answer: this one can't be tapped away.
        r.ask?.noClose = true
        return r
    }
    /// What leaves with the company when it is sold.
    func coGoes(_ b: Business) -> String {
        let n = coSubs(b).count, h = (b.riv ?? []).filter { $0.own > 0 && $0.own <= 50 }.count
        var L: [String] = []
        if n > 0 { L.append(n == 1 ? "the company it owns" : "the \(n) companies it owns") }
        if h > 0 { L.append("its shares in " + (h == 1 ? "another" : "\(h) others")) }
        return L.isEmpty ? "" : " The price includes " + L.joined(separator: " and ") + "."
    }
    private func coLost(_ x: inout BizRival, _ why: String) -> Result {
        x.bid = nil; if x.cut != nil { x.cut = nil; x.cleared = nil }
        x.no = c.age; add("mood", -6); add("stress", 4)
        return bizNo(why)
    }
    /// The "co_..." commands: buy, sell, offer, bid, fight the board, and run a company you control.
    func coAct(_ b: inout Business, _ op: String, _ arg: String, _ v: [Int]) -> Result {
        guard coBuys(b) else { return bizNo("That isn't available.") }
        let a = arg.components(separatedBy: "|"), then = a.count > 1 ? a[1] : ""
        _ = coList(&b)
        guard let at = b.riv?.firstIndex(where: { $0.id == a[0] }) else { return bizNo("That company is gone.") }
        var x = b.riv![at]
        let r = coDo(&b, &x, op, then, v)
        b.riv![at] = x
        return r
    }
    private func coDo(_ b: inout Business, _ x: inout BizRival, _ op: String, _ then: String, _ v: [Int]) -> Result {
        let id = x.id
        func once(_ k: String) -> Bool { if yrCount("co" + k + id) > 0 { return false }; yrBump("co" + k + id); return true }
        switch op {
        case "buy":
            let max1 = min(49 - x.own, Int((Double(max(0, b.capital)) / Double(max(1, coStakeCost(b, x, 1)))).rounded(.down)))
            if x.own > 50 { return bizNo("It's already yours.") }
            if max1 < 1 { return bizNo(x.own >= 49 ? "The market won't sell you more. To control it, you have to take it over." : "The company can't afford even one percent. It costs about \(Fmt.money(coStakeCost(b, x, 1))).") }
            var r = bizAsk("Buy shares", "Buy part of \(x.name) on the stock market. Over 5% and their board finds out.", [("Whole company", Fmt.money(coValue(b, x))), ("You hold", "\(x.own)%"), ("Company capital", Fmt.money(b.capital))],
                           [("Buy", "co_buyDo|" + id), ("Never mind", "cancel")], range: ("Percent to buy", 1, max1, min(5, max1)))
            let now = b, y = x
            r.ask?.rangeLines = { [unowned self] n in [("It costs", Fmt.big(self.coStakeCost(now, y, n)), false), ("Then you hold", "\(y.own + n)%", false)] }
            return r
        case "buyDo":
            var p = max(1, min(49 - x.own, v.first ?? 1)); while p > 1 && coStakeCost(b, x, p) > b.capital { p -= 1 }
            let n = coStakeCost(b, x, p)
            if x.own > 50 || p < 1 || n > b.capital { return bizNo("You can't buy that much.") }
            let was = x.own; b.capital -= n; x.own += p; x.paid += n
            return bizDone("Shares bought", "\(b.name) now owns \(x.own)% of \(x.name)." + (was < 5 && x.own >= 5 ? " Their board noticed, and hired a very expensive law firm." : ""))
        case "sell":
            if x.own < 1 { return bizNo("You don't own any of it.") }
            var r = bizAsk("Sell shares", "Sell your piece of \(x.name) back to the market. It takes 3% for the trouble.", [("You hold", "\(x.own)%"), ("All of it fetches", Fmt.money(coStakeBack(b, x, x.own))), ("You paid", Fmt.money(x.paid))],
                           [("Sell", "co_sellDo|" + id), ("Keep them", "cancel")], range: ("Percent to sell", 1, x.own, x.own))
            let now = b, y = x
            r.ask?.rangeLines = { [unowned self] n in [("You get", Fmt.big(self.coStakeBack(now, y, n)), false), ("Then you hold", "\(y.own - n)%", false)] }
            return r
        case "sellDo":
            if x.own < 1 { return bizNo("You don't own any of it.") }
            let asked = v.first ?? 0, p = min(x.own, max(1, asked == 0 ? x.own : asked)), n = coStakeBack(b, x, p), part = jsRound(Double(x.paid) * Double(p) / Double(x.own))
            b.capital += n; x.paid -= part; x.own -= p; if x.own < 1 { x.own = 0; x.paid = 0 }
            return bizDone("Sold", "You sold \(p)% of \(x.name) for \(Fmt.money(n)). " + (n >= part ? "You made \(Fmt.money(n - part))." : "You lost \(Fmt.money(part - n))."))
        case "friend", "hostile":
            let h = op == "hostile"
            if x.own > 50 { return bizNo("It's already yours.") }
            if x.no == c.age { return bizNo("They've said no once this year. Give it time.") }
            if !coCanPay(b, x, coPrice(b, x, 20)) { return bizNo("You can't raise the money. Even a low offer is \(Fmt.money(coPrice(b, x, 20))), and the bank lends half at most.") }
            var r = bizAsk(h ? "Hostile takeover" : "Offer to buy it", h ? "Go over their board's head and offer every shareholder a price. The board will fight." : "Ask \(x.name)'s board to sell. Politely, with a number.",
                           [(x.cut != nil ? "What's for sale" : "Whole company", Fmt.money(coValue(b, coPart(x)))), ("You hold", "\(x.own)%" + (x.own > 0 ? " · buying the other \(100 - x.own)%" : "")), ("Company capital", Fmt.money(b.capital)), ("Bank will lend", Fmt.money(coLoanRoom(b, x)))],
                           [(h ? "Make the bid" : "Make the offer", (h ? "co_bid|" : "co_offer|") + id), ("Never mind", "cancel")], forms: [coPremForm(b, x, h, coCanPay(b, x, coPrice(b, x, 35)) ? 35 : 20)])
            r.ask?.pid = id
            return r
        case "offer", "bid":
            let h = op == "bid", prem = v.first.flatMap { Game.coPrem.contains($0) ? $0 : nil } ?? 35, cost = coPrice(b, x, prem)
            if x.own > 50 || x.no == c.age { return bizNo("Not this year.") }
            if !coCanPay(b, x, cost) { return bizNo("You can't raise \(Fmt.money(cost)).") }
            if x.cleared != true, let law = coLaw(b, coPart(x), h ? "hostile" : "friend") { x.bid = BizBid(prem: prem); return law }
            if !h {
                if !ch(coOdds(b, x, prem, false)) { x.no = c.age; return bizNo("\(x.name)'s board said no, thank you, and then no again. A hostile bid goes around them.") }
                return coTake(&b, &x, cost, false)
            }
            x.bid = BizBid(prem: prem)
            if ch(coOdds(b, x, prem, true)) { return coTake(&b, &x, cost, true) }
            x.bid?.def = pick(["pill", "knight", "staff"]); x.no = c.age
            return coFight(b, x)
        case "split", "court":
            let prem = x.bid?.prem ?? 35
            if op == "split" {
                let full = bizTopN(bizInd(b.ind)) * 3, room = full * Game.coLimit - (coShare(b, x) * full - x.n), n = (min(x.n, room) * 10).rounded(.down) / 10
                if n < max(1, x.n * 0.1) { return coLost(&x, "Even a small piece of \(x.name) is too much. You're simply too big already.") }
                x.cut = n; x.cleared = true
            } else {
                let fee = jsRound(Double(coValue(b, x)) * 0.02)
                if b.capital < fee { return bizNo("The company can't afford the lawyers.") }
                b.capital -= fee
                if !ch(min(0.7, 0.3 + Double(c.st.smarts - 50) / 200 + Double(c.karma - 50) / 300)) { return coLost(&x, "The court sided with the government. The lawyers kept \(Fmt.money(fee)).") }
                x.cleared = true
            }
            let cost = coPrice(b, x, prem), said = op == "split" ? "The regulator is happy once part of \(x.name) is sold off first, so there is less of it to buy. " : "You won in court. "
            return bizAsk(op == "split" ? "Cut down to size" : "Cleared", said + "The deal can go ahead.", [("Price now", Fmt.money(cost))],
                          [("Go ahead", (then == "hostile" ? "co_bid|" : "co_offer|") + id), ("Drop it", "cancel")], forms: [coPremForm(b, x, then == "hostile", prem, warn: false)])
        case "sue", "raise", "promise", "vote", "walk":
            guard var B = x.bid, B.def != nil else { return bizNo("That fight is over.") }
            func win(_ p: Double, _ why: String) -> Result {
                if !ch(p) { return coLost(&x, why) }
                let cost = coPrice(b, x, B.prem)
                if !coCanPay(b, x, cost) { return coLost(&x, "You won, and then couldn't raise the money.") }
                return coTake(&b, &x, cost, true)
            }
            if op == "walk" { return coLost(&x, "You walked away. \(x.name) threw a small party.") }
            if op == "sue" {
                let fee = jsRound(Double(coValue(b, x)) * 0.03)
                if b.capital < fee { return bizNo("The company can't afford to sue.") }
                b.capital -= fee
                return win(min(0.9, 0.4 + Double(c.st.smarts - 50) / 200 + Double(bizBrain(b) - 24) / 300), "The judge liked their pill. The bid is dead.")
            }
            if op == "raise" { B.prem += 15; x.bid = B; return win(0.85, "Their white knight had deeper pockets after all.") }
            if op == "promise" { add("karma", 2); return win(min(0.9, 0.5 + Double(c.karma - 50) / 150 + Double(c.st.charm - 50) / 300), "The staff didn't believe a word. The bid fell apart.") }
            return win(min(0.9, max(0.1, 0.25 + Double(x.own) / 100 + Double(c.st.charm - 50) / 200 + Double(50 - x.h) / 200)), "The shareholders kept their board.")
        case "resume": return x.bid?.def != nil ? coFight(b, x) : bizNo("That fight is over.")
        default: break
        }
        if x.own <= 50 { return bizNo("You don't control it.") }
        switch op {
        case "fund":
            let n = jsRound(Double(coValue(b, x)) * 0.1)
            if b.capital < n { return bizNo("It takes \(Fmt.money(n)).") }
            if !once("fund") { return bizNo("Once a year is enough.") }
            b.capital -= n; let was = x.h; x.h = clamp(x.h + ri(3, 8))
            x.n = Double(jsRound(x.n * (1 + Double(ri(5, 10)) / 100 / bizDrag(bizInd(b.ind), x.n)) * 10)) / 10
            return bizDone("Money in", "\(x.name) got \(Fmt.money(n)) for new everything. It's run better (+\(x.h - was)) and a bit bigger.")
        case "send":
            let cost = jsRound(Double(coValue(b, x)) * 0.03)
            if b.capital < cost { return bizNo("The trip costs \(Fmt.money(cost)).") }
            if x.h >= 100 { return bizNo("It can't be run any better than it is.") }
            if !once("send") { return bizNo("Your people have only just left.") }
            b.capital -= cost
            let up = ch(min(0.9, 0.5 + Double(bizBrain(b) - 24) / 150)), was = x.h
            x.h = clamp(x.h + (up ? ri(6, 14) : -ri(3, 8))); let d = x.h - was
            return up ? bizDone("Your people arrive", "Your team showed theirs how it's done. It's run better (+\(d)).") : bizNo("Your team and theirs hate each other. It's run worse (\(d)).")
        case "cut":
            if !once("cut") { return bizNo("There's nothing left to cut this year.") }
            let n = max(0, jsRound(Double(coValue(b, x)) * 0.06 * Double(x.own) / 100))
            b.capital += n; x.h = clamp(x.h - ri(8, 15)); add("karma", -4)
            return bizDone("Costs cut", "\(Fmt.money(n)) came out of \(x.name). So did a lot of chairs.")
        default: return bizNo("That isn't available.")
        }
    }
    /// What your holdings do each year: control pays all the profit (or takes the loss), a small stake pays a dividend.
    func coYear(_ b: inout Business) {
        guard var L = b.riv else { return }
        var got = 0, held = 0
        let top = bizTopN(bizInd(b.ind))
        for k in L.indices {
            var x = L[k]
            x.no = nil; x.bid = nil; x.cleared = nil; x.cut = nil
            x.h = clamp(jsRound(Double(x.h) + Double(50 - x.h) * 0.1 + Double(ri(-7, 7))))
            x.n = Double(jsRound(max(1, x.n * (1 + Double(ri(-4, 6)) / 100 * (x.n > top ? 0.3 : 1))) * 10)) / 10
            if x.own > 0 {
                held += 1; let p = coProfit(b, x)
                got += jsRound(x.own > 50 ? Double(p) * Double(x.own) / 100 : Double(max(0, p)) * Double(x.own) / 100 * 0.4)
            }
            L[k] = x
        }
        b.riv = L
        if held == 0 { return }
        b.capital += got; b.coPay = got
        tell("biz", got >= 0 ? "The companies \(b.name) owns paid in \(Fmt.money(got)) this year." : "The companies \(b.name) owns lost it \(Fmt.money(-got)) this year.",
             h: "Your holdings", p: 52, tone: got >= 0 ? "yes" : "no", b: "", row: ["Holdings", (got >= 0 ? "+" : "−") + Fmt.money(abs(got))], rep: true)
    }
    /// A company in debt sells what it owns of other companies before the bank gets to shut it down: small stakes first.
    func coSellForDebt(_ b: inout Business) {
        guard var L = b.riv else { return }
        let order = L.indices.filter { L[$0].own > 0 }.sorted { L[$0].own != L[$1].own ? L[$0].own < L[$1].own : coValue(b, L[$0]) < coValue(b, L[$1]) }
        if order.isEmpty { return }
        var got = 0; var gone: [String] = []
        for k in order {
            if b.capital >= 0 { break }
            let own = L[k].own, all = coStakeBack(b, L[k], own)
            let p = min(own, Int((Double(own) * Double(-b.capital) / Double(max(1, all))).rounded(.up)))
            let n = p >= own ? all : coStakeBack(b, L[k], p)
            b.capital += n; got += n; L[k].paid -= jsRound(Double(L[k].paid) * Double(p) / Double(own)); L[k].own -= p
            if L[k].own < 1 { L[k].own = 0; L[k].paid = 0 }
            gone.append(L[k].name)
        }
        b.riv = L
        if got > 0 { tell("biz", "\(b.name) was in debt, so it sold its shares in \(gone.joined(separator: " and ")) for \(Fmt.money(got)).", h: "Shares sold to pay debts", p: 56, tone: "no", b: "", row: ["Raised", Fmt.money(got)], rep: true) }
    }

    // MARK: The Rivals screens
    private func coRowSub(_ b: Business, _ x: BizRival) -> String {
        if x.own > 50 { let p = coProfit(b, x); return "Yours · " + (p >= 0 ? Fmt.money(p) + " profit a year" : Fmt.money(-p) + " loss a year") }
        return x.own > 0 ? "You hold \(x.own)% · \(Fmt.money(coValue(b, x)))" : "Worth \(Fmt.money(coValue(b, x)))"
    }
    /// The row on the company page that opens the list.
    public var coRunRow: PageRow? {
        guard let b = c.biz, coBuys(b) else { return nil }
        let n = coSubs(b).count, h = (b.riv ?? []).filter { $0.own > 0 && $0.own <= 50 }.count
        return PageRow(to: "bizco", title: "Rivals", sub: n > 0 ? "You own \(n) of them" : h > 0 ? "You hold shares in \(h)" : "Buy shares, or buy them out", icon: "people", art: "tl26_530")
    }
    /// "bizco" lists the rivals, "bizco|co1" shows one of them.
    func coPage(_ arg: String) -> GamePage {
        guard var b = c.biz, b.run != true, coBuys(b) else { return GamePage("Rivals", []) }
        let L = coList(&b); c.biz = b
        let i = bizInd(b.ind), art = Art.industryIcon[i.id]
        func row(_ x: BizRival) -> Block { .row(PageRow(to: "bizco|" + x.id, title: x.name, sub: coRowSub(b, x), icon: i.icon, art: art, bar: x.h)) }
        guard let x = L.first(where: { $0.id == arg }) else {
            var blocks: [Block] = [.card(nil, [.quiet("Buy a slice of a rival, or all of it. A company you control pays you its profit. Your share of the trade: \(pctOf(min(1, coShare(b)))).")])]
            let mine = L.filter { $0.own > 50 }
            if !mine.isEmpty { blocks.append(.section("Your companies")); blocks += mine.map(row) }
            blocks.append(.section("Other names")); blocks += L.filter { $0.own <= 50 }.sorted { $0.n < $1.n }.map(row)
            return GamePage("Rivals", blocks)
        }
        let sub = x.own > 50, p = coProfit(b, x)
        func act(_ k: String, _ t: String, _ u: String, _ ic: String, _ a: String) -> Block { .row(PageRow(act: "biz:co_\(k)|\(x.id)", title: t, sub: u, icon: ic, art: a)) }
        var blocks: [Block] = [.card(nil, [.big(x.name), .fact("Worth", Fmt.money(coValue(b, x))), .fact("Sales a year", Fmt.money(coSales(b, x))), .fact("Profit a year", (p < 0 ? "−" : "") + Fmt.money(abs(p))),
                                            .fact("You hold", "\(x.own)%"), .stat("How well it's run", x.h)] + (sub ? [] : [.quiet("Under half of it pays you a small dividend. Over half, it's yours: you get all your share of its profit, or its losses.")]))]
        if sub {
            blocks += [.section("Running it"), act("fund", "Put Money In", Fmt.money(jsRound(Double(coValue(b, x)) * 0.1)) + " · better and bigger", "coin", "tl26_131"),
                       act("send", "Send Your People", Fmt.money(jsRound(Double(coValue(b, x)) * 0.03)) + " · teach them your way", "people", "tl26_160"),
                       act("cut", "Cut Costs", "Cash now, worse later", "exit", "tl26_517"), act("sell", "Sell It", "Part or all of it", "wallet", "tl26_137")]
        } else {
            blocks.append(.section("Activities"))
            if let def = x.bid?.def { blocks.append(act("resume", "Finish the Fight", (def == "pill" ? "Poison pill" : def == "knight" ? "A white knight" : "The staff revolt") + " · their board is waiting", "bolt", "tl26_142")) }
            blocks += [act("buy", "Buy Shares", "A slice, on the market", "wallet", "tl26_146")]
            if x.own > 0 { blocks.append(act("sell", "Sell Shares", "Cash out", "exit", "tl26_145")) }
            blocks += [act("friend", "Offer to Buy It", "Ask their board nicely", "chat", "handshake"), act("hostile", "Hostile Takeover", "Go over their board's head", "bolt", "tl26_142")]
        }
        return GamePage(sub ? "Your Company" : "Rival", blocks)
    }
}
