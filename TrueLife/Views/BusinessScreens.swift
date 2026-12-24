import SwiftUI

/// Business career screens. `page`: home, industries, sale, company, product|id, staff, emp|id.
struct BizScreen: View {
    @Environment(GameStore.self) private var store
    let page: String

    private func act(_ command: String) { store.run { store.game.bizAction(command) } }
    private func link(_ dest: String, _ icon: String, _ title: String, _ sub: String, bar: Int? = nil) -> some View {
        NavigationLink(value: Route.biz(dest)) { Row(icon: icon, title: title, sub: sub, bar: bar, nav: true) }.buttonStyle(.plain)
    }
    private var title: String {
        switch page { case "industries": return "Industries"; case "sale": return "Companies for Sale"; case "staff": return "Employees"; case "home": return "Business"
        default: return page.hasPrefix("product|") ? "Product" : page.hasPrefix("emp|") ? "Employee" : "Company" }
    }

    @ViewBuilder private func ownership(_ g: Game, _ b: Business) -> some View {
        SectionTitle("Ownership")
        Row(icon: "people", title: "Shareholders", sub: "You own \(jsRound(b.stake))%") { act("holders") }
        if let p = b.pub {
            Row(icon: "chat", title: "Shareholder Meeting", sub: p.guide != nil ? "Forecast \(Fmt.money(p.target))" : "Set next year's forecast") { act("meeting") }
            Row(icon: "coin", title: "Dividends", sub: "\(p.payout)% of profit") { act("divs") }
            Row(icon: "exit", title: "Sell Shares", sub: "Cash out part of your stake") { act("sellShares") }
            Row(icon: "wallet", title: "Buy Shares", sub: "Own more of it") { act("buyShares") }
            Row(icon: "star", title: "Buyback", sub: "Company buys its own shares") { act("buyback") }
            Row(icon: "spark", title: "Issue Shares", sub: "Raise more money") { act("issue") }
            Row(icon: "lock", title: "Take Private", sub: "Buy everyone out") { act("private") }
        } else {
            Row(icon: "people", title: "Find Investors", sub: "Sell a slice for cash") { act("raiseCap") }
            Row(icon: "chart", title: "Go Public", sub: g.bizIpoStop(b) ?? "Ready for an IPO") { act("ipo") }
        }
    }

    var body: some View {
        let _ = store.rev
        let g = store.game, id = page.components(separatedBy: "|").last ?? ""
        Page(title: title) {
            if page == "industries" {
                let m = g.bizMarket()
                ForEach(Game.bizIndustries) { i in
                    Row(icon: i.icon, title: "\(i.name) (\(Fmt.money(g.bizPx(i.cost))))", sub: "Demand", bar: m.d[i.id]) { act("found|" + i.id) }
                }
            } else if page == "sale" {
                let list = g.bizMarket().sale.filter { !$0.sold }.sorted { $0.price > $1.price }
                if list.isEmpty { Note("Nothing on the market this year.") }
                ForEach(list) { L in Row(icon: g.bizInd(L.ind).icon, title: L.name, sub: "\(g.bizInd(L.ind).name) · \(Fmt.money(L.price))") { act("buyView|\(L.id)") } }
            } else if let b = store.c.biz {
                let i = g.bizInd(b.ind)
                if page == "staff" {
                    ForEach(b.staff) { w in link("emp|" + w.id, "id", "\(w.name) (\(w.role))", "Morale", bar: w.morale) }
                    Row(icon: "spark", title: "Hire New Employee…", sub: "\(b.staff.count) on staff") { act("hire") }
                } else if page.hasPrefix("emp|"), let w = b.staff.first(where: { $0.id == id }) {
                    Note("\(w.name) · \(w.role)")
                    StatBarRow(label: "Competence", value: w.skill, labelWidth: 132)
                    StatBarRow(label: "Morale", value: w.morale, labelWidth: 132)
                    SectionTitle("Activities")
                    ForEach([("compliment","Compliment","Say something kind","heart"),("recognize","Recognize","Employee of the year","star"),("bonus","Bonus","Ten percent of a wage","coin"),("spy","Spy","See what they're up to","camera"),("warn","Warn","Put them on notice","bolt"),("yell","Yell","Lose your temper","chat"),("fire","Fire","Let them go","exit")], id: \.0) { x in
                        Row(icon: x.3, title: x.1, sub: x.2, off: x.0 != "fire" && g.yrCount("bize" + x.0 + w.id) > 0) { act("emp_\(x.0)|\(w.id)") }
                    }
                } else if page.hasPrefix("product|"), let p = b.products.first(where: { $0.id == id }) {
                    Row(icon: i.icon, title: p.name, sub: p.rating == nil ? "No customer rating yet" : "Customer rating", bar: p.rating) { act("rating|" + p.id) }
                    Row(icon: "home", title: "\(p.sup.name) (\(g.bizUnit(p.sup.cost))/unit)", sub: "Supplier quality", bar: p.sup.q) { act("rating|" + p.id) }
                    SectionTitle("Activities")
                    Row(icon: "spark", title: "New Supplier", sub: "Look for a new supplier") { act("supplier|" + p.id) }
                    Row(icon: "doc", title: "Production Plan", sub: "\(p.units) units at \(g.bizUnit(p.price))") { act("plan|" + p.id) }
                    Row(icon: "pencil", title: "Rebrand", sub: "Give it a new name") { act("rebrand|" + p.id) }
                    Row(icon: "exit", title: "Retire", sub: "Stop making it") { act("retire|" + p.id) }
                } else {
                    Row(icon: "briefcase", title: "CEO of \(b.name)", sub: "Performance", bar: b.perf) { act("me") }
                    if let p = b.pub { Row(icon: "chart", title: "Stock \(Fmt.money(jsRound(p.price))) (\(p.change >= 0 ? "+" : "")\(p.change)%)", sub: "Shareholder confidence", bar: p.conf) { act("stock") } }
                    if b.hired == true { Row(icon: "people", title: "Owned by \(b.holders?.first?.name ?? "investors")", sub: "Board confidence", bar: b.board ?? 60) { act("me") } }
                    Row(icon: i.icon, title: "\(i.name) (Industry)", sub: "Demand", bar: g.bizMarket().d[i.id]) { act("industry") }
                    SectionTitle("Products")
                    ForEach(b.products) { p in link("product|" + p.id, i.icon, "\(p.name) (\(p.type))", "\(Fmt.money(p.sales)) annual sales" + (p.short == true ? " · sold out" : (p.left ?? 0) > 0 ? " · \(p.left ?? 0) unsold" : "")) }
                    SectionTitle("Activities")
                    Row(icon: "doc", title: "Annual Reports", sub: b.reports.isEmpty ? "Ready after your first year" : "Last year's numbers", off: b.reports.isEmpty) { act("reports") }
                    Row(icon: "chart", title: "Balance Sheet (\(Fmt.money(b.capital)))", sub: "Company money and costs") { act("sheet") }
                    Row(icon: "coin", title: "Bonus", sub: "For you or the staff") { act("bonus") }
                    Row(icon: "doc", title: "Cook the Books", sub: (b.fudge ?? 0) > 0 ? "Reported \(Fmt.money(b.net + (b.fudge ?? 0)))" : "Fake a better year", off: b.reports.isEmpty || g.yrCount("bizcook") > 0) { act("cook") }
                    Row(icon: "chat", title: "Consultant", sub: "Get expert advice") { act("consult") }
                    link("staff", "id", "Employees", "Morale", bar: g.bizMorale(b))
                    Row(icon: "home", title: "Facilities (\(b.locs) \(b.locs > 1 ? g.bizPlaces(i) : i.place))", sub: "Open or close locations") { act("facilities") }
                    if b.hired != true { Row(icon: "wallet", title: "Invest", sub: "Put more money in") { act("invest") } }
                    Row(icon: "id", title: "Payroll (\(g.bizHeads(b)) employees)", sub: "Manage pay") { act("payroll") }
                    Row(icon: "coin", title: "Salary", sub: "\(Fmt.money(b.salary)) a year") { act("salary") }
                    Row(icon: "party", title: "Team Building", sub: "Sponsor an activity") { act("team") }
                    Row(icon: "scale", title: "Valuation", sub: "What is it worth?") { act("valuation") }
                    if b.pub != nil || b.hired == true { Row(icon: "exit", title: "Step Down", sub: b.hired == true ? "Leave the company" : "Sell out and leave") { act("resign") } }
                    else { Row(icon: "exit", title: "Sell", sub: "Sell the company") { act("sell") } }
                    Row(icon: "spark", title: "Add New Product…", sub: "Develop something new") { act("newProduct") }
                    SectionTitle("Growth")
                    Row(icon: "party", title: "Marketing", sub: (b.brand ?? 0) < 0 ? "Your name is mud right now" : "Brand", bar: max(0, b.brand ?? 0)) { act("market") }
                    Row(icon: "wallet", title: "Company Loan", sub: (b.loan ?? 0) > 0 ? "\(Fmt.money(b.loan ?? 0)) owed" : "Borrow to grow") { act("loan") }
                    if b.hired != true { ownership(g, b) }
                }
            } else {
                SectionTitle("Get started")
                link("industries", "spark", "Start a company", "Pick an industry and open your doors")
                link("sale", "wallet", "Companies for sale", "Buy a running business")
                Note("You must be 18. Running a company takes the place of a regular job. Senior executives and former CEOs are sometimes asked to run one, too.")
            }
        }
    }
}
