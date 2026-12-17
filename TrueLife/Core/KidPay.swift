import Foundation

// MARK: - Under 18: paid outings ask "pay it yourself or ask your parents"

struct KidPayState {
    var stop: Result? = nil
    var cost = 0
    var selfCharged = false
    var paid = false
    var granted = false
}

extension Game {
    static let kidSelfCharged: Set<String> = ["concert", "shop", "accs"]

    func kidCost(_ id: String, _ arg: String) -> (Int, String)? {
        switch id {
        case "movies": return (Pr.px(15), "a movie ticket")
        case "concert": return (Pr.px(80), "a concert ticket")
        case "zoo": return (Pr.px(40), "a zoo ticket")
        case "outdoor":
            if arg == "camp" { return (Pr.px(150), "a camping trip") }
            if arg == "fish" { return (Pr.px(40), "a fishing trip") }
            return nil
        case "salon":
            let S2 = T("SALON")[arg]; if S2.isNull { return nil }
            return (S2["cost"].int, S2["name"].string.lowercased())
        case "shop", "accs":
            let X = T("SHOP")[arg].isNull ? T("ACCS")[arg] : T("SHOP")[arg]; if X.isNull { return nil }
            return (jsRound(Double(X["cost"].int) / 8), X["name"].string.lowercased())
        default: return nil
        }
    }

    func kidPayGate(_ id: String, _ arg: String) -> KidPayState? {
        if c.age >= 18 || c.prison != nil { return nil }
        guard let (cost, what) = kidCost(id, arg), cost > 0 else { return nil }
        let selfCh = Game.kidSelfCharged.contains(id)
        guard let mode = kidPay else {
            let broke = c.money < cost
            var info = PurchaseInfo(sid: "kid", lid: id + "|" + arg, icon: "coin", title: broke ? "You're Broke" : "Pay Up", cat: "Your Wallet",
                                    desc: broke ? "You're broke. \(Fmt.cap(what)) costs \(Fmt.money(cost)), so you'll have to ask your parents." : "\(Fmt.cap(what)) costs \(Fmt.money(cost)). Pay for it yourself, or ask your parents?")
            info.noClose = true
            info.rows = [("Price", Fmt.money(cost)), ("Your money", Fmt.money(max(0, c.money)))]
            if !broke { info.buttons.append(("Pay \(Fmt.money(cost))", "pay")) }
            info.buttons.append(("Ask your parents", "ask")); info.buttons.append(("Never mind", "cancel"))
            var r = Result(m: ""); r.ask = info
            return KidPayState(stop: r)
        }
        if mode == "pay" {
            if c.money < cost { return KidPayState(stop: NO("You don't have \(Fmt.money(cost)).")) }
            return KidPayState(cost: cost, selfCharged: selfCh, paid: true)
        }
        let par = parents
        if par.isEmpty { return KidPayState(stop: NO("You don't have anyone to ask. You'll have to pay yourself.")) }
        if !ch(0.5) { par.forEach { closer($0.id, -1) }; return KidPayState(stop: R("You asked your parents for the money for \(what). They said no.")) }
        if selfCh { c.money += cost }
        return KidPayState(cost: cost, selfCharged: selfCh, granted: selfCh)
    }

    func kidPaySettle(_ kp: KidPayState?, _ r: inout Result) {
        guard let kp, kp.cost > 0 else { return }
        if !r.ok { if kp.granted { c.money -= kp.cost }; return }
        if kp.paid && !kp.selfCharged { c.money -= kp.cost }
        if !kp.paid { r.m = "Your parents covered it. " + r.m }
    }
}
