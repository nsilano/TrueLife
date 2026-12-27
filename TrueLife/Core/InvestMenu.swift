import Foundation

/// The investments pages and prompts: buying, selling, asking around and the financial advisor. Mirrors the second half of the investments part of web/src/loans.js, and its pages in web/src/ui.js.
extension Game {
    // MARK: Popups
    private func invAsk(_ title: String, _ desc: String, _ rows: [(String, String)], _ buttons: [(String, String)], art: String? = "stocks_up", pic: RowPic? = nil, who: (String, String)? = nil, meters: [(String, Int)] = [], warn: String = "",
                        forms: [FormPick] = [], range: (String, Int, Int, Int)? = nil, each: Double? = nil, chart: InvAsset? = nil) -> Result {
        var i = PurchaseInfo(sid: "page", lid: "inv:", icon: "chart", title: title, cat: "Investing", desc: desc, rows: rows, buttons: buttons)
        i.pact = "page"; i.art = art; i.pic = pic; i.who = who; i.meters = meters; i.warn = warn; i.forms = forms; i.chart = chart
        if let r = range { i.formLabel = r.0; i.rangeMin = r.1; i.rangeMax = max(r.1, r.2); i.rangeVal = r.3; i.rangePrice = each }
        return Result(m: "", ok: false, ask: i)
    }
    private func invNo(_ msg: String) -> Result { Result(m: msg, ok: false, modal: Modal(kicker: "Investing", title: "Not right now", body: msg, tone: "no")) }
    private func invDone(_ title: String, _ msg: String, _ tone: String = "yes") -> Result { R(msg, title: title, tone: tone) }
    func unitsOf(_ a: InvAsset, _ n: Double) -> String { let w = Game.invKind[a.k] ?? "", k = Int(floor(n)); return "\(Fmt.grp(k)) \(w)\(k == 1 ? "" : "s")" }
    func invPic(_ a: InvAsset) -> RowPic? { a.k == "coin" ? .coin(a.col ?? "", a.t ?? "") : nil }
    func bondPic(_ b: InvBond) -> RowPic? { b.f.map { .bond(flag($0)) } }
    private func bondWho(_ b: InvBond) -> String { b.f.map { ($0.hasPrefix("United") || $0.hasPrefix("Netherlands") ? "the " : "") + $0 } ?? b.n }

    /// People who will talk money with you, closest first. The advisor comes before everyone.
    var invPeople: [Person] {
        var L = alive.filter { $0.rel != "pet" && $0.age >= 6 && (isFamily($0.rel) || isRomantic($0.rel) || $0.rel == "friend") }
        for p in (c.job?.team ?? []).filter({ $0.alive }).prefix(8) where !L.contains(where: { $0.id == p.id }) { L.append(p) }
        return Array(L.enumerated().sorted { $0.element.close != $1.element.close ? $0.element.close > $1.element.close : $0.offset < $1.offset }.map { $0.element }.prefix(30))
    }
    private func pick2(_ id: String, _ L: [String]) -> String { L[Int(Game.graveHash("\(id)|\(mkt().y)") % UInt32(L.count))] }
    private func invSay(_ id: String, _ age: Int, _ v: Int, _ what: String) -> String {
        if age < 13 { return pick2(id, ["\"Buy the one with the best name!\"", "\"Is it like trading cards? Then trade it.\"", "\"You should buy ice cream instead.\""]) }
        let L = [["\"Honestly? I'd stay away from \(what) this year.\"", "\"I've got a bad feeling about \(what).\"", "\"If I had money in \(what), I'd take it out.\""],
                 ["\"No idea. \(what == "the market" ? "The market" : Fmt.cap(what)) could go anywhere.\"", "\"I wouldn't bet the house on it, but I wouldn't run either.\"", "\"Flip a coin. That's what the experts do.\""],
                 ["\"I'd put money in \(what) right now if I were you.\"", "\"This is going to be a good year for \(what).\"", "\"Everything I hear about \(what) is good.\""]]
        return L[v][Int(Game.graveHash("\(id)\(mkt().y)\(what)") % 3)]
    }

    // MARK: Buying, selling and asking
    /// `v` holds what the popup's form held: an amount, or which person was picked.
    public func invAction(_ cmd: String, _ v: [Int] = []) -> Result {
        let w = cmd.components(separatedBy: "|"), op = w[0], id = w.count > 1 ? w[1] : ""
        if !c.alive { return NO("You're no longer with us.") }
        if c.age < 18 { return invNo("You must be 18 to invest.") }
        if c.prison != nil { return invNo("You can't trade from prison.") }
        if s.pending != nil { return NO("Decide on the event first.") }
        let M = mkt(), amt = v.first ?? 0, cash = c.money, never = ("Never mind", "cancel")
        switch op {
        case "news": return invNews(M)
        case "view", "buy", "sell", "sellDo": return invTrade(op, id, amt)
        case "bond", "bondDo":
            guard let b = M.bonds.first(where: { $0.i == id }) else { return invNo("That bond is no longer on offer.") }
            let lo = 100, hi = min(cash, 10_000_000_000), floorText = "Bonds start at \(Fmt.money(lo))."
            if hi < lo { return invNo(floorText) }
            if op == "bond" {
                return invAsk(b.n + " Bond", "You lend them money. They pay interest every year and give it all back at the end, unless they go broke first.", [("Length", "\(b.left) years"), ("Interest", Game.fixed(b.cp, 1) + "% a year"), ("Safety", Game.invRate[b.q])],
                              [("Buy", "bondDo|" + b.i), never], art: b.a, pic: bondPic(b), range: ("Amount", lo, hi, max(lo, jsRound(Double(hi) * 0.1))))
            }
            if amt < lo { return invNo(floorText) }
            let n = min(amt, hi)
            return act(0) {
                var h = b; h.i = "h\(M.id)"; s.mkt?.id += 1; h.amt = Double(n); h.c = Double(n); h.len = b.left; c.money -= n; inv.bonds.append(h)
                return invDone("Bought", "You lent \(Fmt.money(n)) to \(bondWho(b)) for \(b.left) years at \(Game.fixed(b.cp, 1))%.")
            }
        case "mine", "mineDo":
            guard let b = inv.bonds.first(where: { $0.i == id }) else { return invNo("That bond is already gone.") }
            let val = bondVal(b)
            if op == "mine" {
                return invAsk(b.n + " Bond", "Keep it and you get everything back at the end. Sell early and you get today's price, which falls when interest rates rise.",
                              [("You lent", Fmt.money(b.amt)), ("Interest", Fmt.money(b.amt * b.cp / 100) + " a year"), ("Years left", "\(b.left)"), ("Safety", Game.invRate[b.q]), ("Today's price", Fmt.money(val))], [("Sell now", "mineDo|" + b.i), ("Keep it", "cancel")], art: b.a, pic: bondPic(b))
            }
            return act(0) {
                let tax = invTax(Double(val), b.c); c.money += val - tax; inv.bonds.removeAll { $0.i == id }
                return invDone("Sold", "You sold your \(b.n) bond for \(Fmt.money(val))" + (tax != 0 ? ", with \(Fmt.money(tax)) in tax" : "") + ".")
            }
        case "opinion":
            let a = Int(id).flatMap { invAsset($0) }, L = invPeople, A = inv.adv
            if L.isEmpty && A == nil { return invNo("There's nobody around to ask.") }
            return invAsk("Opinion", "Whose opinion will you ask about \(a?.n ?? "the market")?", [], [("Ask them", "ask|" + (a.map { "\($0.i)" } ?? "")), a.map { ("Back", "view|\($0.i)") } ?? never], art: "chat_bubbles",
                          forms: [FormPick("Pick your person", (A.map { [$0.name + " (Advisor)"] } ?? []) + L.map { "\($0.first) (\(relLabel($0)))" })])
        case "ask": return invOpinion(Int(id).flatMap { invAsset($0) }, amt)
        default: return invAdvisor(op, id, amt)
        }
    }
    private func invNews(_ M: InvMarket) -> Result {
        var r = invAsk("Headlines", "The top money stories this year.", [], [("Put it down", "cancel")], art: "job_reporter"), L = M.news
        // If your own company is on the stock market, it makes the front page.
        if let b = c.biz, let p = b.pub, b.hired != true, !L.isEmpty { L[0] = "\(b.name) Shares \(p.change >= 0 ? "Climb" : "Slip") \(abs(p.change))%" }
        r.ask?.icon = "doc"; r.ask?.paper = L; r.ask?.paperName = "The \(c.city) Ledger"; return r
    }
    /// Stocks, coins and funds.
    private func invTrade(_ op: String, _ id: String, _ amt: Int) -> Result {
        guard let a = Int(id).flatMap({ invAsset($0) }) else { return invNo("This one isn't traded any more.") }
        let cash = c.money, h = invHeld(a), fund = a.k == "fund", coin = a.k == "coin", room = max(0, (Game.invCap[a.k] ?? 0) - (h?.v ?? 0)), can = min(cash, room)
        let most = fund ? can : Int(floor(Double(can) / a.p + 1e-9)), read = invRead(a).map { Game.invView[$0] }, w = Game.invKind[a.k] ?? "", yr = invYr(a), never = ("Never mind", "cancel")
        let meters = coin ? [("Trendiness", a.tr ?? 0)] : fund ? [("Performance", clamp(45 + yr * 180))] : []
        switch op {
        case "view":
            var facts: [(String, String)] = []
            if !fund { facts.append((coin ? "Coin" : "Company", (a.t ?? "") + (coin ? "" : " · " + T("INV_SECT")[a.s ?? ""].string))); facts.append(("Price", invPrice(a.p))) }
            facts.append(("Last year", Game.pct(yr))); if a.d != 0 { facts.append(("Dividend", Fmt.trim(a.d) + "% a year")) }
            if fund && a.ix != true { facts.append(("Yearly fee", "1.2%")) }
            if let read { facts.append(("Your read", read)) }
            if let h { facts.append(("You own", (fund ? "" : unitsOf(a, h.u) + ", ") + Fmt.money(h.v))) }
            let desc = a.s == "idx" ? "A small piece of every company on the market. Cheap, simple and hard to beat." : a.s == "bond" ? "A mix of safe bonds. Slow and steady." : fund && a.ix == true ? "Homes, offices and malls, all in one fund."
                : fund ? "A manager picks the investments for you, mostly in \(T("INV_SECT")[a.s ?? ""].string.lowercased())." : coin ? "Prices follow the hype, up and down." : a.k == "penny" ? "A tiny company. It could take off, and it could be gone next year." : "Buy a small piece of \(a.n)."
            let buttons = (most >= 1 ? [("Buy", "buy|\(a.i)")] : []) + (h != nil ? [("Sell", "sell|\(a.i)")] : []) + [("Ask for an opinion", "opinion|\(a.i)"), never]
            let warn = most >= 1 ? "" : Double(room) < (fund ? 1 : a.p) ? "You own as much as anyone may buy." : "You can't afford \(fund ? "this" : "a single " + w) right now."
            return invAsk(a.n, desc, facts, buttons, art: a.a, pic: invPic(a), meters: meters, warn: warn, range: most >= 1 ? (fund ? "Amount" : Fmt.cap(w) + "s to buy", 1, most, max(1, jsRound(Double(most) * 0.1))) : nil, each: fund ? nil : a.p, chart: a)
        case "buy":
            let n = min(amt, most); if n < 1 { return invNo(most < 1 ? "You can't afford this right now." : "Choose how much to buy.") }
            let cost = fund ? n : min(cash, max(1, jsRound(Double(n) * a.p)))
            return act(0) {
                c.money -= cost
                if a.s == "idx" { invAdd(cost) } else { var o = inv.own[a.i] ?? InvOwn(); o.u += fund ? Double(cost) / a.p : Double(n); o.c += Double(cost); inv.own[a.i] = o }
                return invDone("Bought", fund ? "You put \(Fmt.money(cost)) into the \(a.n)." : "You bought \(unitsOf(a, Double(n))) \(coin ? "of" : "in") \(a.n) for \(Fmt.money(cost)).")
            }
        default: break
        }
        guard let h else { return invNo("You don't own any.") }
        let top = fund ? h.v : Int(floor(h.u + 1e-9)), part = top < 1, worth = Double(h.v)
        if op == "sell" {
            return invAsk("Sell " + a.n, "You own \(fund ? Fmt.money(h.v) : unitsOf(a, h.u) + " worth " + Fmt.money(h.v)).", [("You paid", Fmt.money(h.c)), (worth >= h.c ? "Profit" : "Loss", Fmt.money(abs(worth - h.c))), ("Tax if you sell it all", Fmt.money(invTax(worth, h.c, peek: true)))] + (read.map { [("Your read", $0)] } ?? []),
                          [("Sell", "sellDo|\(a.i)"), never], art: a.a, pic: invPic(a), meters: meters, range: part ? nil : (fund ? "Amount" : Fmt.cap(w) + "s to sell", 1, top, top), each: fund ? nil : a.p, chart: a)
        }
        let n = part ? top : min(amt, top); if !part && n < 1 { return invNo("Choose how much to sell.") }
        let all = part || n >= top, k = all ? 1 : fund ? Double(n) / worth : Double(n) / h.u, got = jsRound(worth * k), paid = h.c * k
        return act(0) {
            let tax = invTax(Double(got), paid); c.money += got - tax
            if a.s == "idx" { c.invest = all ? 0 : max(0, c.invest - got); inv.base = all ? 0 : h.c - paid } else if all { inv.own[a.i] = nil } else { inv.own[a.i]!.u *= 1 - k; inv.own[a.i]!.c -= paid }
            if Double(got) >= paid * 10 && got >= Pr.px(1000) { tally("tenbag") }
            let g = jsRound(Double(got) - paid), what = fund ? "\(Fmt.money(got)) of the \(a.n)" : "\(part ? "the last" : unitsOf(a, Double(n))) \(coin ? "of" : "in") \(a.n) for \(Fmt.money(got))"
            return invDone(g >= 0 ? "Sold" : "Sold at a loss", "You sold \(what). That's a \(g >= 0 ? "profit" : "loss") of \(Fmt.money(abs(g)))" + (tax != 0 ? ", with \(Fmt.money(tax)) in tax" : "") + ".", g >= 0 ? "yes" : "no")
        }
    }
    /// Somebody else's opinion. `n` is their place in the list, with the advisor first if you have one.
    private func invOpinion(_ a: InvAsset?, _ n: Int) -> Result {
        let A = n == 0 ? inv.adv : nil, k = n - (inv.adv != nil ? 1 : 0), L = invPeople
        guard A != nil || L.indices.contains(k) else { return invNo("They're not around.") }
        let p = A == nil ? L[k] : nil, first = A?.p.first ?? p!.first, id = A?.p.id ?? p!.id, age = A?.p.age ?? p!.age, smarts = A?.skill ?? p!.smarts ?? 50, what = a?.n ?? "the market"
        let back = a.map { [("Back to " + $0.n, "view|\($0.i)")] } ?? [("OK", "cancel")], who = (first + " " + (A?.p.last ?? p!.last), p.map { relLabel($0) } ?? "Advisor")
        if let p, p.close < 20 { return invAsk("Opinion", "\(first) doesn't want to talk to you, let alone about money.", [], back, art: "chat_bubbles", who: who) }
        let acc = A != nil ? 0.45 + Double(smarts) * 0.0045 : age < 13 ? 0.34 : 0.34 + Double(smarts) * 0.0035 + (Game.rx(p?.occ ?? "", "bank|broker|econom|account|financ") ? 0.2 : 0)
        let g = invGuess(a?.o ?? mkt().o, acc, "\(id)|" + (a.map { "\($0.i)" } ?? "all"))
        if p != nil && yrCount("invask" + id) == 0 { yrBump("invask" + id); closer(id, 1) }
        return invAsk("Opinion", "\(first) thinks about it. \(invSay(id, age, g, what))", [(A != nil ? "Experience" : "Smarts", A.map { "\($0.yrs) years" } ?? "\(smarts)/100")], back, art: "chat_bubbles", who: who)
    }
    private func invAdvisor(_ op: String, _ id: String, _ amt: Int) -> Result {
        let cash = c.money, never = ("Never mind", "cancel"), face = "job_financial_advisor"
        if op == "adv" {
            if let A = inv.adv {
                return invAsk("Financial Advisor", A.bal != 0 ? "\(A.name) looks after \(Fmt.money(A.bal)) for you." : "\(A.name) is waiting for you to hand over some money to invest.",
                              [("Experience", "\(A.yrs) years"), ("Commission", "\(A.cut)% of profits"), ("You put in", Fmt.money(A.put)), (A.bal >= A.put ? "Profit" : "Loss", Fmt.money(abs(A.bal - A.put)))],
                              (cash >= 1 ? [("Hand over money", "advPut")] : []) + (A.bal != 0 ? [("Take money out", "advOut")] : []) + [("What should I buy?", "advTip"), ("Let \(A.them) go", "advFire"), never], art: face, who: (A.name, "Advisor"), meters: [("Reputation", A.rep)])
            }
            if id == "next" || inv.cand == nil {
                if yrCount("advlook") >= 6 { return invNo("You've met every advisor in town this year. Try again next year.") }
                yrBump("advlook"); inv.cand = advNew()
            }
            let A = inv.cand!, sus = A.crook && invKnow >= 60, says = A.crook ? "\(A.they) has never had a losing year" : pick2(A.p.id, ["good investing is mostly patience", "\(A.they) treats every client's money like \(A.they == "he" ? "his" : "her") own", "\(A.they) always beats a savings account"])
            return invAsk("Financial Advisor", "\(A.name) would like to invest your money for you. \(Fmt.cap(A.they)) says \(says).", [("Age", "\(A.p.age)"), ("Experience", "\(A.yrs) year" + (A.yrs == 1 ? "" : "s")), ("Commission", "\(A.cut)% of profits"), ("Past clients", Fmt.list(A.past))],
                          [("Hire " + A.them, "advHire")] + (A.hag == true ? [] : [("Haggle", "advHag")]) + [("Look for someone else", "adv|next"), never], art: face, who: (A.name, "Advisor"), meters: [("Reputation", A.rep)], warn: sus ? "No honest advisor wins every single year." : "")
        }
        if op == "advHag" {
            guard var a = inv.cand, a.hag != true else { return invAdvisor("adv", "", 0) }
            a.hag = true; let n = ch(max(0.15, min(0.85, 0.45 + 0.4 * edge("charm")))) ? max(1, jsRound(Double(a.cut) * 0.25)) : 0
            a.cut = max(3, a.cut - n); inv.cand = a
            return invAsk("Financial Advisor", n > 0 ? "\(a.p.first) laughs and agrees to \(a.cut)%." : "\(a.p.first) smiles politely. The commission stays at \(a.cut)%.", [], [("Back", "adv")], art: "handshake", who: (a.name, "Advisor"))
        }
        if op == "advHire" {
            guard let a = inv.cand, inv.adv == nil else { return invNo("There's nobody to hire.") }
            return act(0) { inv.adv = a; inv.cand = nil; return invDone("Hired", "\(a.name) is now your financial advisor. Hand over some money when you're ready.") }
        }
        guard let A = inv.adv else { return invNo("You don't have an advisor.") }
        let who = (A.name, "Advisor"), held = Int(floor(A.bal))
        switch op {
        case "advPut":
            return cash < 1 ? invNo("You have no cash to hand over.") : invAsk("Hand Over Money", "How much should \(A.p.first) invest for you?", [("With \(A.p.first) now", Fmt.money(A.bal))], [("Hand it over", "advPutDo"), never], art: face, who: who, range: ("Amount", 1, cash, max(1, jsRound(Double(cash) * 0.1))))
        case "advPutDo":
            let n = min(cash, amt); if n < 1 { return invNo("Choose an amount.") }
            return act(0) { c.money -= n; inv.adv!.bal += Double(n); inv.adv!.put += Double(n); return invDone("Money handed over", "You gave \(A.name) \(Fmt.money(n)) to invest.") }
        case "advOut":
            return A.bal < 1 ? invNo("There's nothing to take out.") : invAsk("Take Money Out", "\(A.p.first) has \(Fmt.money(A.bal)) of yours.", [("Tax if you take it all", Fmt.money(invTax(A.bal, A.put, peek: true)))], [("Take it", "advOutDo"), never], art: face, who: who, range: ("Amount", 1, held, held))
        case "advOutDo", "advFireDo":
            let fire = op == "advFireDo", n = fire ? jsRound(A.bal) : min(held, amt); if !fire && n < 1 { return invNo("Choose an amount.") }
            return act(0) {
                let k = A.bal != 0 ? min(1, Double(n) / A.bal) : 0, paid = A.put * k, tax = invTax(Double(n), paid); c.money += n - tax
                inv.adv!.bal = max(0, A.bal - Double(n)); inv.adv!.put -= paid; if fire { inv.adv = nil }
                return invDone(fire ? "Let go" : "Paid out", n != 0 ? (fire ? "You let \(A.name) go and got back" : "\(A.name) paid you") + " \(Fmt.money(n))" + (tax != 0 ? ", with \(Fmt.money(tax)) in tax" : "") + "." : "You let \(A.name) go.")
            }
        case "advFire":
            return invAsk("Let \(A.them) go?", A.bal != 0 ? "\(A.name) will pay back your \(Fmt.money(A.bal))." : "\(A.name) has none of your money right now.", A.bal != 0 ? [("Tax on the profit", Fmt.money(invTax(A.bal, A.put, peek: true)))] : [], [("Let \(A.them) go", "advFireDo"), never], art: face, who: who)
        case "advTip":
            let M = mkt()
            if inv.tipY != M.y {
                let L = shuffled(M.L.filter { $0.k != "fund" }).prefix(2 + jsRound(Double(A.skill) / 18)); var best = L[0]; for a in L where a.o > best.o { best = a }
                inv.tip = best.i; inv.tipY = M.y
            }
            guard let a = inv.tip.flatMap({ invAsset($0) }) else { return invNo(A.p.first + " has nothing for you this year.") }
            return invAsk("A Tip", "\"If it were my money, I'd look at \(a.n).\" Tips are guesses, even good ones.", [("Type", ["stock": "Stock", "penny": "Penny stock", "coin": "Crypto"][a.k] ?? ""), ("Price", invPrice(a.p))], [("Look at " + a.n, "view|\(a.i)"), never], art: face, who: who)
        default: return invNo("Pick something from the list.")
        }
    }

    // MARK: Pages
    private func arrow(_ up: Bool) -> String { up ? "▲" : "▼" }
    private func invRow(_ a: InvAsset) -> Block {
        let d = a.h.count > 1 ? a.p - a.h[a.h.count - 2] : 0, shares = a.k == "stock" || a.k == "penny"
        return .row(PageRow(act: "inv:view|\(a.i)", title: a.n, sub: shares ? "\(invPrice(a.p)) (\(arrow(d >= 0))\(invPrice(abs(d))))" : a.k == "coin" ? "Trendiness" : "Performance", title2: a.t.map { "(\($0))" }, icon: "chart", art: a.a,
                            bar: a.k == "coin" ? a.tr : a.k == "fund" ? clamp(45 + invYr(a) * 180) : nil, tag: invHeld(a) != nil ? "Own" : nil, tone: shares ? (d >= 0 ? "up" : "dn") : "", pic: invPic(a)))
    }
    private func bondRow(_ b: InvBond, mine: Bool = false) -> Block {
        .row(PageRow(act: "inv:" + (mine ? "mine|" : "bond|") + b.i, title: b.n + " Bond", sub: mine ? "\(Fmt.money(b.amt)) at \(Game.fixed(b.cp, 1))%" : "\(Game.fixed(b.cp, 1))% a year · \(Game.invRate[b.q])", title2: "(\(b.left)-Yr\(mine ? " left" : ""))", icon: "doc", art: b.a, pic: bondPic(b)))
    }
    /// Names in alphabetical order.
    private func byName(_ L: [InvAsset]) -> [InvAsset] { L.sorted { $0.n < $1.n } }
    func invPage(_ id: String, _ arg: String) -> GamePage {
        let M = mkt(), i = inv, all = invAll, A = i.adv
        switch id {
        case "invlist": return invListPage(arg, M)
        case "invbonds": return GamePage("Bond Market", [.section("Government")] + M.bonds.filter { $0.f != nil }.map { bondRow($0) } + [.section("Corporate")] + M.bonds.filter { $0.f == nil }.map { bondRow($0) })
        case "invmine": return invMinePage()
        default:
            let moved = all != 0 ? i.last.flatMap { $0.ret != 0 ? $0.ret : nil } : nil
            let mine = all == 0 ? "You haven't invested anything yet" : Fmt.money(all) + (moved.map { " (\(arrow($0 > 0))\(Fmt.moneyShort(abs($0))) last year)" } ?? "")
            return GamePage("Investments", [.section("Your Money"), .row(PageRow(to: "invmine", title: "Your Portfolio", sub: mine, icon: "wallet", art: "tl26_506", tone: moved.map { $0 > 0 ? "up" : "dn" } ?? "")),
                .section("Tools"), .row(PageRow(act: "inv:adv", title: "Financial Advisor", sub: A.map { $0.name + ($0.bal != 0 ? " · " + Fmt.moneyShort(jsRound($0.bal)) : "") } ?? "Look for a financial advisor", icon: "people", art: "job_financial_advisor")),
                .row(PageRow(act: "inv:news", title: "Financial News", sub: "Pick up a newspaper", icon: "doc", art: "job_reporter")), .row(PageRow(act: "inv:opinion", title: "Opinion", sub: "See what someone else has to say", icon: "chat", art: "chat_bubbles")),
                .section("Investment Types"), .row(PageRow(to: "invbonds", title: "Bonds", sub: "Market health", icon: "doc", art: "tl26_107", bar: invBondBar)), .row(PageRow(to: "invlist|coin", title: "Crypto", sub: "Invest in cryptocurrency", icon: "coin", art: "tl26_277")),
                .row(PageRow(to: "invlist|fund", title: "Funds", sub: "Let someone else do the picking", icon: "chart", art: "tl26_519")), .row(PageRow(to: "invlist|penny", title: "Penny Stocks", sub: "Tiny companies, big risks", icon: "chart", art: "tl26_131")),
                .row(PageRow(to: "invlist|stock", title: "Stocks", sub: "Market health", icon: "chart", art: "tl26_120", bar: invStockBar))])
        }
    }
    private func invListPage(_ k: String, _ M: InvMarket) -> GamePage {
        let L = M.L.filter { $0.k == k }
        func down(_ L: [InvAsset], _ f: (InvAsset) -> Double) -> [InvAsset] { L.enumerated().sorted { f($0.element) != f($1.element) ? f($0.element) > f($1.element) : $0.offset < $1.offset }.map { $0.element } }
        switch k {
        case "coin": return GamePage("Cryptocurrencies", down(L) { Double($0.tr ?? 0) }.map(invRow))
        case "penny": return GamePage("Penny Stocks", byName(L).map(invRow))
        case "fund": return GamePage("Funds", [.section("Simple and Cheap")] + L.filter { $0.ix == true }.map(invRow) + [.section("Active")] + down(L.filter { $0.ix != true }, invYr).map(invRow))
        default:
            var B: [Block] = [.ticker(L.map { a in let r = jsRound(invYr(a) * 100); return ("\(a.t ?? "") (\(arrow(r >= 0))\(abs(r))%)", r >= 0) })]
            for (s, n) in T("INV_SECT").pairs { let Q = byName(L.filter { $0.s == s }); if !Q.isEmpty { B.append(.section(n.string + " Sector")); B += Q.map(invRow) } }
            return GamePage("Stock Market", B)
        }
    }
    private func invMinePage() -> GamePage {
        let i = inv, H = invHoldings, k = invKnow
        var facts: [CardLine] = [.fact("Total", Fmt.money(invAll))]
        if let L = i.last { facts.append(.fact("Last year", Fmt.signedMoney(L.ret))); if L.cash != 0 { facts.append(.fact("Dividends and interest", "+" + Fmt.money(L.cash))) } }
        if i.loss >= 1 { facts.append(.fact("Losses that cut your next tax", Fmt.money(i.loss))) }
        facts.append(.fact("Your eye for the market", k >= 75 ? "Sharp" : k >= 50 ? "Good" : k >= 25 ? "Shaky" : "None yet"))
        var B: [Block] = [.card(nil, facts)]
        for (q, t) in [("stock", "Stocks"), ("penny", "Penny Stocks"), ("coin", "Crypto"), ("fund", "Funds")] {
            let Q = H.filter { $0.0.k == q }.enumerated().sorted { $0.element.1.v != $1.element.1.v ? $0.element.1.v > $1.element.1.v : $0.offset < $1.offset }.map { $0.element }
            if Q.isEmpty { continue }; B.append(.section(t))
            for (a, x) in Q {
                guard case .row(var r) = invRow(a) else { continue }
                let up = Double(x.v) >= x.c; r.sub = "\(Fmt.money(x.v)) (\(arrow(up))\(Fmt.moneyShort(jsRound(abs(Double(x.v) - x.c)))))"; r.tone = up ? "up" : "dn"; r.bar = nil; r.tag = nil; B.append(.row(r))
            }
        }
        if !i.bonds.isEmpty { B.append(.section("Bonds")); B += i.bonds.map { bondRow($0, mine: true) } }
        if let A = i.adv {
            B.append(.section("Advisor"))
            B.append(.row(PageRow(act: "inv:adv", title: A.name, sub: A.bal != 0 ? "\(Fmt.money(A.bal)) (\(arrow(A.bal >= A.put))\(Fmt.moneyShort(jsRound(abs(A.bal - A.put)))))" : "No money handed over yet", icon: "people", art: "job_financial_advisor", tone: A.bal != 0 ? (A.bal >= A.put ? "up" : "dn") : "")))
        }
        if H.isEmpty && i.bonds.isEmpty { B.append(.card(nil, [.quiet("You don't own any investments yet. The Whole Market Fund is a gentle place to start.")])) }
        return GamePage("Your Portfolio", B)
    }

    // MARK: Chart
    /// Five years of prices as points for a shaded line. Years are real; the wiggle between them is drawn from the investment's own number, so it never changes.
    public func invChart(_ a: InvAsset) -> [Double] {
        let H = a.h, n = 8; var P: [Double] = []
        for y in 0..<max(0, H.count - 1) {
            for s in 0..<n {
                let f = Double(s) / Double(n), wide = min(0.5, a.v * 0.9) * (s > 0 ? sin(Double.pi * f) : 0)
                let e = (Game.invHash("\(a.i)|\(Game.jsNum(H[y]))|\(s)") - 0.5) * wide
                P.append(max(0, H[y] + (H[y + 1] - H[y]) * f) * (1 + e))
            }
        }
        return P + [H.last ?? 0]
    }
    public func invAxis(_ v: Double) -> String { v == 0 ? invPrice(0).replacingOccurrences(of: ".00", with: "").replacingOccurrences(of: ".000", with: "") : v >= 1000 ? Fmt.moneyShort(jsRound(v)) : v >= 10 ? Fmt.money(v) : invPrice(v) }

    // MARK: Developer console
    public var devInvLine: String {
        guard let M = s.mkt else { return "No market yet" }
        return "Market last year \(Game.pct(M.m)) · interest rate \(Fmt.trim(M.r))% · invested \(Fmt.money(invAll))" + (inv.adv.map { " · advisor \($0.crook ? "is a crook" : "is honest"), skill \($0.skill)" } ?? "")
    }
    public static let devInvs = [("next", "Next market year"), ("boom", "Boom next year"), ("crash", "Crash next year"), ("some", "A bit of everything"), ("x10", "Everything ×10"), ("bust", "A holding goes to zero"),
                                 ("honest", "Honest advisor"), ("crook", "Crooked advisor"), ("run", "Advisor runs off"), ("sell", "Clear investments"), ("fresh", "New market")]
    /// Market years run without aging the character; the news cards wait in `notices`.
    public func devInv(_ k: String) -> Result {
        if c.age < 18 { return NO("Jump to age 18 or older first.") }
        let M = mkt()
        func year<X>(_ f: () -> X) -> X { let old = news; news = []; notices = []; let r = f(); newsCards(); news = old; return r }
        switch k {
        case "next": let r = year { invYear() }; c.money += r.cash; return R("A market year passed: stocks \(Game.pct(mkt().m)), you \(Fmt.signedMoney(r.ret)), dividends and interest \(Fmt.money(r.cash)).")
        case "boom": s.mkt?.force = 0.42; return R("Stocks will jump 42% next year.")
        case "crash": s.mkt?.force = -0.4; return R("Stocks will fall 40% next year.")
        case "some":
            for t in ["stock", "stock", "stock", "penny", "coin", "fund"] {
                if let a = pick(M.L.filter { $0.k == t && $0.s != "idx" && inv.own[$0.i] == nil }) { let u = max(1, Double(jsRound(20000 / a.p))); inv.own[a.i] = InvOwn(u: u, c: Double(jsRound(u * a.p))) }
            }
            invAdd(20000)
            if var b = pick(M.bonds) { b.i = "h\(M.id)"; s.mkt?.id += 1; b.amt = 20000; b.c = 20000; b.len = b.left; inv.bonds.append(b) }
            return R("You now own a bit of everything.")
        case "x10":
            for j in M.L.indices where inv.own[M.L[j].i] != nil { let p = Double(String(format: "%.5g", M.L[j].p * 10)) ?? 0; s.mkt!.L[j].p = p; s.mkt!.L[j].h.append(p); if s.mkt!.L[j].h.count > 6 { s.mkt!.L[j].h.removeFirst() } }
            return R("Every stock, coin and fund you own is worth 10 times more.")
        case "bust":
            guard let id = inv.own.keys.min(), let h = inv.own[id], let a = invAsset(id) else { return NO("You own nothing that can go to zero.") }
            year { tell("inv", "\(a.n) went to zero. Your \(Fmt.money(h.u * a.p)) in it is gone.", h: "Down to nothing", p: 60, tone: "no") }
            inv.loss += h.c; inv.own[id] = nil; tally("invbust"); return R(a.n + " went to zero.")
        case "honest", "crook":
            var a = advNew(k == "crook"); a.bal = 50000; a.put = 50000; inv.adv = a
            return R("\(a.name) now looks after \(Fmt.money(50000)) for you. " + (k == "crook" ? "It's a scam." : "Skill \(a.skill)."))
        case "run":
            guard let a = inv.adv else { return NO("Get an advisor first.") }
            inv.adv = nil; year { tell("inv", "\(a.name) disappeared, and so did your \(Fmt.money(a.bal)).", h: "Your advisor was a fraud", p: 88, tone: "no") }; return R("The advisor is gone.")
        case "sell": invTake(invAll); inv.own = [:]; inv.bonds = []; inv.adv = nil; inv.loss = 0; return R("Your investments are gone, without any cash back.")
        default: invTake(invAll); inv.own = [:]; inv.bonds = []; s.mkt = nil; mkt(); return R("A brand new market. Your old investments are gone.")
        }
    }
}
