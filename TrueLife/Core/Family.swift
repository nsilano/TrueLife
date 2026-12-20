import Foundation

// Yearly real-estate report and random events with your kids.
extension Game {
    func portfolioReport(_ rev: Int, _ exp: [FinRow]) -> Modal {
        let P = c.props
        let rented = P.filter { $0.tn != nil }
        var bills = 0
        for p in P { let nm = p.name ?? "property"; for r in exp where r.name.hasSuffix(": " + nm) { bills += r.amount } }
        let cond = P.isEmpty ? 0 : jsRound(Double(P.reduce(0) { $0 + ($1.cond ?? 70) }) / Double(P.count))
        let sat = rented.isEmpty ? 0 : jsRound(Double(rented.reduce(0) { $0 + ($1.tn?.sat ?? 0) }) / Double(rented.count))
        var body = "The annual report for your real estate portfolio is now available!"
        if rented.isEmpty { body += "\n\nNone of your properties are rented out right now." }
        else if sat >= 65 { body += "\n\nYour tenants are generally pleased with their living conditions." }
        else if sat >= 40 { body += "\n\nYour tenants are mostly content, though some have complaints." }
        else { body += "\n\nYour tenants are unhappy with their living conditions." }
        var m = Modal(kicker: "Property", title: "Real Estate Portfolio", body: body, tone: "", bars: [], money: 0, art: "real_estate_portfolio")
        m.icon = "home"
        m.rows = [["Properties Rented", "\(rented.count) of \(P.count)"], ["Total Revenue", Fmt.money(rev)], ["Net Earnings", Fmt.money(rev - bills)]]
        m.meters = [ModalMeter(label: "Property Condition", value: cond)] + (rented.isEmpty ? [] : [ModalMeter(label: "Tenant Satisfaction", value: sat)])
        return m
    }

    func rollKidEvent() {
        if s.pending != nil || c.prison != nil || !c.alive || !ch(0.4) { return }
        let kids = ppl("child").filter { $0.age >= 1 && $0.age < 18 }
        guard let k = pick(kids) else { return }
        let list = T("KID_EVENTS").array
        let pool = list.enumerated().filter { e in let a = e.element["a"].array; return k.age >= a[0].int && k.age <= a[1].int }
        guard let (eid, E) = pick(pool).map({ ($0.offset, $0.element) }) else { return }
        let rel = relLabel(k).lowercased()
        func fill(_ x: String) -> String { x.replacingOccurrences(of: "{n}", with: k.first).replacingOccurrences(of: "{rel}", with: rel) }
        let ill = E["ill"].intOpt != nil, good = E["good"].intOpt != nil
        let cs: [PChoice] = E["c"].array.isEmpty ? [PChoice(id: 0, text: "OK", ok: true)]
            : E["c"].array.enumerated().map { PChoice(id: $0.offset, text: fill($0.element["t"].string), ok: true) }
        var pd = Pending(kind: "kid", id: "kid", title: ill ? E["n"].string : good ? "Proud Moment" : "Parenting", cat: relLabel(k), text: fill(E["t"].string), choices: cs)
        pd.eid = eid; pd.cid = k.id; pd.who = "\(k.first) \(k.last)"; pd.whoRel = relLabel(k); pd.tone = (ill || good) ? "yes" : ""
        if s.pending == nil { s.pending = pd }
    }

    func resolveKid(_ pd: Pending, _ i: Int) {
        guard let cid = pd.cid, let k = person(cid), let ei = pd.eid else { return }
        let list = T("KID_EVENTS").array
        guard ei < list.count else { return }
        let E = list[ei]
        func fill(_ x: String) -> String { x.replacingOccurrences(of: "{n}", with: k.first).replacingOccurrences(of: "{rel}", with: relLabel(k).lowercased()) }
        var money = 0, mood = 0, karma = 0, close = 0, text = ""
        if !E["c"].array.isEmpty {
            guard i < E["c"].array.count else { return }
            let x = E["c"].array[i], fx = x["fx"]
            money = evm(fx["money"].intOpt ?? 0); mood = fx["mood"].intOpt ?? 0; karma = fx["karma"].intOpt ?? 0; close = fx["close"].intOpt ?? 0
            text = x["r"].string
        } else if E["ill"].intOpt != nil {
            let cost = E["cost"].array, m = evm(ri(cost[0].int, cost[1].int))
            money = -m; mood = -2; close = 2
            text = "\(k.first) recovered after a visit to the doctor. It cost \(Fmt.money(m))."
        } else { mood = E["mood"].intOpt ?? 0; close = E["close"].intOpt ?? 0; text = "You couldn't have been prouder." }
        let before = c
        c.money += money
        if mood != 0 { add("mood", mood) }
        if karma != 0 { add("karma", karma) }
        if close != 0 { closer(k.id, close) }
        write(fill(text), diff(before, c))
    }
}
