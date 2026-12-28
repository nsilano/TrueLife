import Foundation

/// Numbers for the Finances popup (bank balance, income, tax rate, assets, liabilities, net worth).
public struct FinSummary: Equatable {
    public var spouse: Person?
    public var cash: Int, invest: Int, mine: Int, hers: Int, combined: Int
    public var tax: Double
    public var outflow: Int, assets: Int, liab: Int, net: Int
    public var credit: String? = nil
    public var owned: [(String, String)] = []
    public var debts: [(String, String)] = []
    public static func == (a: FinSummary, b: FinSummary) -> Bool { a.cash == b.cash && a.net == b.net && a.liab == b.liab }
}

extension Game {
    public func finSummary() -> FinSummary {
        let sp = ppl("spouse").first
        var regular: Int = (c.job?.salary ?? 0) + (c.biz.map { bizTake($0) } ?? 0)
        regular += (c.retired ? c.pension : 0) + (c.mil?.pension ?? 0)
        regular += statePension + socialIncome()
        let mine = regular + actingIncome + dirIncome
        let hers = (sp != nil && sp!.age >= 18 && (sp!.income ?? 0) > 0) ? jsRound(Double(sp!.income!) * 0.4) : 0
        let carLoans = allCars.reduce(0) { $0 + ($1.loan ?? 0) }
        let mort = (homeKind == "own" ? c.home.mortgage : 0) + c.props.reduce(0) { $0 + $1.mortgage }
        let liab = c.loan + (c.loans ?? []).reduce(0) { $0 + $1.bal } + mort + carLoans + max(0, -c.money)
        let nw = netWorth
        let outflow: Int
        if let f = c.finance { outflow = jsRound(Double(f.spent) / 12) }
        else {
            let housing = homeKind == "rent" ? homeJSON["rent"].int : homeKind == "own" ? c.home.pay : 0
            outflow = jsRound(Double(housing + taxOn(mine)) / 12)
        }
        let tax = mine > 0 ? (Double(taxOn(mine)) / Double(mine) * 1000).rounded() / 10 : 0
        let homeV = homeKind == "own" ? c.home.value : 0
        let propV = c.props.reduce(0) { $0 + $1.value }
        var rentY = 0
        for p in c.props where p.tn != nil || p.rented != false { rentY += rentOf(p) }
        let veh = allCars.reduce(0) { $0 + $1.value } + c.garage.reduce(0) { $0 + $1.value }
        var owned: [(String, String)] = []
        if homeV + propV > 0 { owned.append(("Real Estate", Fmt.money(homeV + propV))) }
        if rentY > 0 { owned.append(("Rental Income", Fmt.money(rentY) + "/yr")) }
        if veh > 0 { owned.append(("Vehicles", Fmt.money(veh))) }
        var debts: [(String, String)] = []
        let bank = (c.loans ?? []).reduce(0) { $0 + $1.bal }
        if mort > 0 { debts.append(("Mortgages", Fmt.money(mort))) }
        if bank > 0 { debts.append(("Bank Loans", Fmt.money(bank))) }
        if c.loan > 0 { debts.append(("Student Loans", Fmt.money(c.loan))) }
        if carLoans > 0 { debts.append(("Car Loans", Fmt.money(carLoans))) }
        var fs = FinSummary(spouse: sp, cash: c.money, invest: invAll, mine: mine, hers: hers, combined: mine + hers, tax: tax, outflow: outflow, assets: nw + liab, liab: liab, net: nw)
        fs.owned = owned; fs.debts = debts
        if c.age >= 18 { fs.credit = "\(creditScore) (\(Game.creditWord(creditScore)))" }
        return fs
    }
}
