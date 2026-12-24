import Foundation

/// Parents sometimes reward a new driver with a car. Odds and price follow the family's wealth.
extension Game {
    func parentCarGift() {
        if c.age > 25 || c.prison != nil || s.pending != nil { return }
        let par = parents
        if par.isEmpty { return }
        let bond = par.map { $0.close }.max() ?? 0
        let base: Double = c.wealth == "poor" ? 0.1 : c.wealth == "middle" ? 0.3 : c.wealth == "rich" ? 0.55 : 0.2
        if !ch(base * (0.5 + Double(bond) / 200)) { return }
        var tier = "low", age = 0, cond = 0, step = 50.0
        var rows: [JSON] = T("CAR_LOW").array
        if c.wealth == "rich" {
            if rnd() < 0.2 {
                tier = "sport"; age = ri(0, 1); cond = ri(92, 100); step = 500
                rows = T("CAR_SPORT").array.filter { $0[1].int <= 500000 || ch(0.15) }
            } else { tier = "high"; age = ri(0, 3); cond = ri(85, 100); step = 500; rows = T("CAR_HIGH").array }
        } else if c.wealth == "middle" { age = ri(4, 10); cond = ri(55, 80) } else { age = ri(9, 16); cond = ri(30, 55) }
        guard let t = pick(rows) else { return }
        let f: Double = (1 - 0.07 * Double(age)) * (0.65 + Double(cond) / 200) * (0.92 + rnd() * 0.16)
        let price = max(1500, nearest(Double(t[1].int) * f, step))
        let name = t[0].string
        let car = Car(id: "x", name: name, mood: t[2].int, value: price, cond: cond, tier: tier, bought: c.age, body: t[3].string, yrs0: age, loan: 0, pay: 0, miles: initialCarMiles(age, tier, t[2].int, t[3].string))
        let who = par.count > 1 ? "Your parents" : "Your " + (par[0].rel == "mother" ? "mother" : "father")
        var pd = Pending(kind: "cargift", id: "cargift", title: "A Surprise!", cat: "Family",
                         text: "\(who) were so proud of you for passing your driving test that they bought you \(Fmt.aOrAn(name)) \(name), worth about \(Fmt.money(price))!",
                         choices: [PChoice(id: 0, text: "Hug them and say thank you", ok: true), PChoice(id: 1, text: "Play it cool and accept the keys", ok: true), PChoice(id: 2, text: "Politely decline. You'll earn your own", ok: true)])
        pd.gift = car
        s.pending = pd
    }
    func resolveCarGift(_ pd: Pending, _ i: Int) {
        if i == 2 {
            add("karma", 3); parents.forEach { closer($0.id, 2) }
            write("You politely turned down the car. Your parents were impressed by your independence."); return
        }
        guard let car = pd.gift else { return }
        if let cur = c.car { c.parked = (c.parked ?? []) + [cur] }
        c.car = car; glow(4); add("mood", i == 0 ? 12 : 8); parents.forEach { closer($0.id, i == 0 ? 8 : 4) }
        write("You accepted the \(car.name) from your parents\(i == 0 ? " with a big hug" : ""). You're on the road!", "+\(i == 0 ? 12 : 8) Mood")
    }
}
