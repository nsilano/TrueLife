import Foundation

/// A bank loan: interest compounds yearly, a scheduled payment comes out of each year's finances.
public struct Loan: Codable, Equatable, Identifiable {
    public var id: String
    public var name: String
    public var orig: Int
    public var bal: Int
    public var rate: Double
    public var pay: Int
    public var left: Int
    public var taken: Int
}
/// Credit history: on-time years and missed years.
public struct Cred: Codable, Equatable { public var ok = 0, miss = 0 }
/// What the borrow popup is showing.
public struct LoanDraft: Equatable { public var amt: Int; public var yrs: Int }
public struct LoanQuote: Equatable { public var rate: Double, pay: Int, total: Int, interest: Int }

/// Loans & credit: score comes from history, net worth and debts; borrowing power scales with income and net worth.
extension Game {
    public static let loanTerms = [1, 3, 5, 10]
    public var loanList: [Loan] { c.loans ?? [] }
    var loanBalances: Int { loanList.reduce(0) { $0 + $1.bal } }
    public var loanTotal: Int { loanBalances + c.loan }
    public var incomeNow: Int { (c.job?.salary ?? 0) + (c.retired ? c.pension : 0) + actingIncome + c.props.reduce(0) { $0 + rentOf($1) } }
    var netBeforeLoans: Int { netWorth + loanBalances }

    public var creditScore: Int {
        let cr = c.cred ?? Cred(), inc = Double(max(incomeNow, 1))
        var s = 540.0 + Double(min(60, max(0, c.age - 18) * 3)) + Double(min(60, cr.ok * 8))
        let w = Double(max(1, netBeforeLoans))
        s += max(0, min(150, (log10(w) - 3) * 38))
        s -= min(90, Double(loanTotal) / inc * 35)
        s -= Double(cr.miss * 40); s -= Double(c.record * 25)
        if netWorth < 0 { s -= 60 }
        return Int(max(300, min(850, s)).rounded())
    }
    public static func creditWord(_ s: Int) -> String { s >= 800 ? "Exceptional" : s >= 740 ? "Very good" : s >= 670 ? "Good" : s >= 580 ? "Fair" : "Poor" }
    public var loanLimit: Int {
        if c.age < 18 { return 0 }
        let sc = Double(creditScore), base = Double(incomeNow) * 0.8 + Double(max(0, netBeforeLoans)) * 0.3
        let mult = min(1.2, max(0, (sc - 540) / 250))
        return Int((base * mult / 100).rounded()) * 100
    }
    public var loanAvail: Int { max(0, loanLimit - loanTotal) }
    func loanRate(_ sc: Int, _ yrs: Int) -> Double {
        let r = max(0.06, min(0.35, 0.30 - Double(sc - 540) / 310 * 0.22 + (yrs > 5 ? 0.01 : 0)))
        return (r * 1000).rounded() / 1000
    }
    func loanPay(_ p: Int, _ r: Double, _ n: Int) -> Int { Int((Double(p) * r / (1 - pow(1 + r, -Double(n)))).rounded()) }
    public func loanQuote(_ amt: Int, _ yrs: Int) -> LoanQuote {
        let r = loanRate(creditScore, yrs), pay = loanPay(amt, r, yrs)
        return LoanQuote(rate: r, pay: pay, total: pay * yrs, interest: pay * yrs - amt)
    }
    public var loanAmounts: [Int] {
        let av = loanAvail
        var L = [500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1_000_000, 2_500_000, 5_000_000, 10_000_000, 50_000_000].filter { $0 <= av }
        if av >= 500 && (L.isEmpty || L.last! < av) { L.append(av / 100 * 100) }
        return L
    }

    /// Opens the borrow popup, or explains why the bank said no.
    public func loanAsk() -> Result {
        if c.age < 18 { return NO("You must be 18 to borrow money.") }
        if c.prison != nil { return NO("Not from in here.") }
        if c.fugitive { return NO("No bank will lend to someone on the run.") }
        let sc = creditScore
        if sc < 560 { return NO("The bank turned you down. Your credit score is \(sc) (\(Game.creditWord(sc))). Pay down debts and keep your record clean.") }
        if loanAvail < 500 { return NO("The bank says you've borrowed all you can for now. Your limit is \(Fmt.money(loanLimit)).") }
        let am = loanAmounts
        var r = R(""); r.loan = LoanDraft(amt: am[min(am.count - 1, 2)], yrs: 3); return r
    }
    public func takeLoan(_ amt: Int, _ yrs: Int) -> Result {
        if c.age < 18 { return NO("You must be 18.") }
        if !Game.loanTerms.contains(yrs) { return NO("Pick a term.") }
        if amt < 500 || amt > loanAvail { return NO("The most you can borrow right now is \(Fmt.money(loanAvail)).") }
        let q = loanQuote(amt, yrs)
        return act(0) {
            c.money += amt
            s.nextLoan = (s.nextLoan ?? 0) + 1
            var L = c.loans ?? []
            L.append(Loan(id: "L\(s.nextLoan!)", name: (amt >= 100000 ? "Large" : amt >= 10000 ? "Personal" : "Small") + " loan", orig: amt, bal: amt, rate: q.rate, pay: q.pay, left: yrs, taken: c.age))
            c.loans = L; add("mood", 3)
            return R("The bank approved your \(Fmt.money(amt)) loan at \(String(format: "%.1f", q.rate * 100))% over \(yrs) \(yrs == 1 ? "year" : "years"). You'll pay \(Fmt.money(q.pay)) a year.", title: "Approved!", tone: "yes")
        }
    }
    /// Confirmation prompt for paying a loan down. Buttons carry `all|i` or `half|i`.
    public func loanPayoffAsk(_ i: Int) -> Result {
        guard i >= 0, i < loanList.count else { return NO("That loan is gone.") }
        let l = loanList[i]
        var p = PurchaseInfo(sid: "", lid: "", icon: "wallet", title: l.name, cat: "Loan", desc: "You owe \(Fmt.money(l.bal)) at \(String(format: "%.1f", l.rate * 100))% interest.")
        p.rows = [("Balance", Fmt.money(l.bal)), ("Yearly Payment", Fmt.money(l.pay)), ("Years Left", String(l.left)), ("Your Cash", Fmt.money(c.money))]
        p.buttons = [("Pay it off · " + Fmt.money(l.bal), "all|\(i)"), ("Pay half · " + Fmt.money(jsRound(Double(l.bal) / 2)), "half|\(i)")]
        p.act = "loan"
        var r = R(""); r.ask = p; return r
    }
    public func loanPayoff(_ token: String) -> Result {
        let t = token.split(separator: "|").map(String.init)
        guard t.count == 2, let i = Int(t[1]), i >= 0, i < loanList.count else { return NO("That loan is gone.") }
        let l = loanList[i], amt = t[0] == "all" ? l.bal : jsRound(Double(l.bal) / 2)
        if c.money < amt { return NO("You need \(Fmt.money(amt)) in cash.") }
        return act(0) {
            c.money -= amt
            var L = c.loans ?? []; L[i].bal -= amt
            if L[i].bal <= 0 {
                L.remove(at: i); c.loans = L
                var cr = c.cred ?? Cred(); cr.ok += 1; c.cred = cr; add("mood", 5)
                return R("You paid off your loan. Your credit score will thank you.", title: "Debt free!", tone: "yes")
            }
            L[i].pay = loanPay(L[i].bal, L[i].rate, max(1, L[i].left)); c.loans = L
            return R("You paid \(Fmt.money(amt)) toward your loan. \(Fmt.money(L[i].bal)) to go.")
        }
    }
    /// Once a year from the finance step: interest, scheduled payments, credit history.
    func loanYear(_ exp: inout [FinRow]) {
        guard var rows = c.loans, !rows.isEmpty else { return }
        var cr = c.cred ?? Cred()
        for i in stride(from: rows.count - 1, through: 0, by: -1) {
            var l = rows[i]
            l.bal = jsRound(Double(l.bal) * (1 + l.rate))
            let pay = min(l.pay, l.bal)
            exp.append(FinRow(name: "Loan payment: " + l.name, amount: pay)); l.bal -= pay; l.left -= 1
            if l.bal <= 0 { rows.remove(at: i); cr.ok += 1; write("You made the final payment on your \(l.name.lowercased()).") }
            else { if l.left <= 0 { l.left = 2; l.pay = loanPay(l.bal, l.rate, 2) }; rows[i] = l }
        }
        c.loans = rows; c.cred = cr
    }
    func loanAfterYear() {
        if loanList.isEmpty { return }
        var cr = c.cred ?? Cred()
        if c.money < 0 { cr.miss += 1; write("You fell behind on your loan payments. Your credit score took a hit.") } else { cr.ok = min(20, cr.ok + 1) }
        c.cred = cr
    }
}
