import SwiftUI

/// Credit score, borrowing power and your loans.
struct LoansScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, c = store.c
        let sc = g.creditScore
        Page(title: "Loans") {
            VStack(alignment: .leading, spacing: 8) {
                Text("CREDIT SCORE").font(Theme.font(11, .bold)).foregroundStyle(Theme.muted).tracking(1)
                HStack(alignment: .firstTextBaseline) {
                    Text("\(sc)").font(Theme.font(34, .bold)).foregroundStyle(Theme.text)
                    Text(Game.creditWord(sc)).font(Theme.font(16, .bold)).foregroundStyle(sc >= 670 ? Theme.blue : sc >= 580 ? Theme.yellow : Theme.coral)
                }
                GeometryReader { geo in
                    ZStack(alignment: .leading) {
                        Capsule().fill(Color.white.opacity(0.1))
                        Capsule().fill(sc >= 670 ? Theme.blue : sc >= 580 ? Theme.yellow : Theme.coral).frame(width: geo.size.width * CGFloat(sc - 300) / 550)
                    }
                }.frame(height: 8)
            }.padding(14).frame(maxWidth: .infinity, alignment: .leading).background(Theme.panel, in: RoundedRectangle(cornerRadius: 14))
            SectionTitle("Credit history")
            Row(icon:"doc",title:"On-time years",tag:String(c.cred?.ok ?? 0))
            Row(icon:"doc",title:"Recent missed years",tag:String(g.recentCreditMisses))
            Row(icon:"doc",title:"Recent inquiries",tag:String(g.recentCreditInquiries))
            Row(icon:"doc",title:"Active loan types",tag:String(g.creditMix))
            Note("On-time mortgage, car, student and personal loan payments build credit. Missed payments and new applications can lower it.")
            Row(icon:"doc",title:"Rent Reporting",sub:c.cred?.rentReporting == true ? "Enabled · tap to disable" : "Disabled · tap to report future rent payments",off:c.age < 18) { store.run { g.rentReporting() } }
            SectionTitle("Borrowing power")
            Row(icon: "coin", title: "Limit", tag: Fmt.money(g.loanLimit))
            Row(icon: "coin", title: "Borrowed", tag: Fmt.money(g.loanTotal))
            Row(icon: "wallet", title: "Available", tag: Fmt.money(g.loanAvail))
            Row(icon: "wallet", title: "Borrow Money", sub: "Take out a loan") { store.run { store.game.loanAsk() } }
            if !g.loanList.isEmpty {
                SectionTitle("Your loans")
                ForEach(Array(g.loanList.enumerated()), id: \.offset) { (i, l) in
                    Row(icon: "wallet", title: l.name, sub: "\(Fmt.money(l.bal)) left · \(String(format: "%.1f", l.rate * 100))% · \(Fmt.money(l.pay))/yr · \(l.left) yr left", nav: true) {
                        store.run { store.game.loanPayoffAsk(i) }
                    }
                }
            }
            if c.loan > 0 { Row(icon: "book", title: "Student loans", sub: "Paid down after school", tag: Fmt.money(c.loan)) }
        }
    }
}

/// Pick an amount and a term; the quote updates as you change them.
struct LoanPopup: View {
    @Environment(GameStore.self) private var store
    var draft: LoanDraft
    @State private var amt = ""
    @State private var yrs = ""
    var body: some View {
        let g = store.game
        let a = Int(amt) ?? draft.amt, y = Int(yrs) ?? draft.yrs
        let q = g.loanQuote(a, y)
        PopupBox(banner: "Bank", title: "Take a Loan", icon: "wallet") {
            ScrollView {
                VStack(alignment: .leading, spacing: 12) {
                    Text("Your credit score is \(g.creditScore) (\(Game.creditWord(g.creditScore))). You can borrow up to \(Fmt.money(g.loanAvail)).")
                        .font(Theme.font(15)).foregroundStyle(Theme.text).multilineTextAlignment(.center).frame(maxWidth: .infinity)
                    Text("How much?").font(Theme.font(14, .bold)).foregroundStyle(Theme.blue)
                    Dropdown(selection: $amt, options: g.loanAmounts.map { (String($0), Fmt.money($0)) }, boxed: true)
                    Text("For how long?").font(Theme.font(14, .bold)).foregroundStyle(Theme.blue)
                    Dropdown(selection: $yrs, options: Game.loanTerms.map { (String($0), "\($0) \($0 == 1 ? "year" : "years")") }, boxed: true)
                    VStack(spacing: 0) {
                        ForEach(Array([("Interest rate", String(format: "%.1f%%", q.rate * 100)), ("Yearly payment", Fmt.money(q.pay)), ("Total repaid", Fmt.money(q.total))].enumerated()), id: \.offset) { (i, r) in
                            (Text("\(r.0): ").bold() + Text(r.1)).font(Theme.font(17)).foregroundStyle(Theme.text)
                                .frame(maxWidth: .infinity).padding(.vertical, 9)
                                .background(i % 2 == 0 ? Color(hex: 0x1D1F21) : Color(hex: 0x26292B))
                        }
                    }
                    BlueButton(text: "Take the loan") {
                        store.loanDraft = LoanDraft(amt: a, yrs: y)
                        store.confirmLoan()
                    }
                }.padding(.horizontal, 22)
            }.scrollBounceBehavior(.basedOnSize)
        }
        .environment(\.popupClose, { store.loanDraft = nil })
        .onAppear { amt = String(draft.amt); yrs = String(draft.yrs) }
    }
}
