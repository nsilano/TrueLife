import SwiftUI

/// The Finances summary popup: balance, income, tax rate, assets, liabilities and net worth.
struct FinancesPopup: View {
    @Environment(GameStore.self) private var store

    var body: some View {
        let g = store.game, c = store.c, F = g.finSummary()
        var rows: [(String, String)] = []
        if let sp = F.spouse { rows.append(("Marriage", "\(c.first) \(c.last) and \(sp.first) \(sp.last)")) }
        rows.append(("Bank Balance", Fmt.money(F.cash)))
        rows.append(("Investment Portfolio", Fmt.money(F.invest)))
        if F.spouse != nil { rows.append(("Combined Income", Fmt.money(F.combined))) }
        rows.append(("Your Income", Fmt.money(F.mine)))
        if let sp = F.spouse { rows.append((sp.g == "male" ? "His Income" : "Her Income", Fmt.money(F.hers))) }
        rows.append(("Tax Rate", "\(F.tax)%"))
        if let cr = F.credit { rows.append(("Credit Score", cr)) }
        rows.append(("Monthly Outflow", Fmt.money(F.outflow)))
        rows += F.owned
        rows.append(("Assets", Fmt.money(F.assets)))
        rows += F.debts
        rows.append(("Liabilities", Fmt.money(F.liab)))
        rows.append(("Net Worth", Fmt.money(F.net)))
        return PopupBox(banner: "You", title: "Finances", icon: "wallet") {
            ScrollView {
                VStack(spacing: 0) {
                    ForEach(Array(rows.enumerated()), id: \.offset) { (i, r) in
                        (Text("\(r.0): ").bold() + Text(r.1)).font(Theme.font(15)).foregroundStyle(Theme.text)
                            .frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, 14).padding(.vertical, 6)
                            .background(i % 2 == 0 ? Color.white.opacity(0.04) : Color.clear)
                    }
                }.padding(.horizontal, 22)
            }.scrollBounceBehavior(.basedOnSize)
        }
        .overlay(alignment: .topLeading) {
            Button { store.financesOpen = false } label: {
                Image(systemName: "xmark").font(.system(size: 16, weight: .black)).foregroundStyle(Theme.ember)
                    .frame(width: 40, height: 40).background(.white, in: Circle()).shadow(radius: 4)
            }.buttonStyle(.plain).padding(.leading, 44).padding(.top, 6)
        }
    }
}
