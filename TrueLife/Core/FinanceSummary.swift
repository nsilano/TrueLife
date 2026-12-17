import Foundation

/// Numbers for the Finances popup (bank balance, income, tax rate, assets, liabilities, net worth).
public struct FinSummary: Equatable {
    public var spouse: Person?
    public var cash: Int, invest: Int, mine: Int, hers: Int, combined: Int
    public var tax: Double
    public var outflow: Int, assets: Int, liab: Int, net: Int
}

extension Game {
    public func finSummary() -> FinSummary {
        let sp = ppl("spouse").first
        let mine = (c.job?.salary ?? 0) + (c.retired ? c.pension : 0) + (c.age >= 65 && c.prison == nil ? 14000 : 0) + socialIncome()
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
        return FinSummary(spouse: sp, cash: c.money, invest: c.invest, mine: mine, hers: hers, combined: mine + hers, tax: tax, outflow: outflow, assets: nw + liab, liab: liab, net: nw)
    }
}
