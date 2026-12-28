import SwiftUI

/// Business career screens. `page`: home, industries, sale, company, product|id, staff, emp|id.
struct BizScreen: View {
    @Environment(GameStore.self) private var store
    let page: String

    private func act(_ command: String) { store.run { store.game.bizAction(command) } }
    private func link(_ dest: String, _ icon: String, _ title: String, _ sub: String, bar: Int? = nil, art: String? = nil) -> some View {
        NavigationLink(value: Route.biz(dest)) { Row(icon: icon, art: art ?? Art.businessIcon[title], title: title, sub: sub, bar: bar, nav: true) }.buttonStyle(.plain)
    }
    private var title: String {
        switch page { case "industries": return "Industries"; case "sale": return "Companies for Sale"; case "staff": return "Employees"; case "home": return "Business"
        default:
            if page.hasPrefix("industries|") { return store.game.bizSectorList.first { "industries|" + $0.id == page }?.name ?? "Industries" }
            return page.hasPrefix("product|") ? "Product" : page.hasPrefix("emp|") ? "Employee" : "Company" }
    }

    @ViewBuilder private func ownership(_ g: Game, _ b: Business) -> some View {
        SectionTitle("Ownership")
        Row(icon: "people", art: Art.businessIcon["Shareholders"], title: "Shareholders", sub: "You own \(jsRound(b.stake))%") { act("holders") }
        if let p = b.pub {
            window(g, p)
            Row(icon: "chat", art: Art.businessIcon["Shareholder Meeting"], title: "Shareholder Meeting", sub: p.guide != nil ? "Forecast \(Fmt.money(p.target))" : "Set next year's forecast") { act("meeting") }
            Row(icon: "coin", art: Art.businessIcon["Dividends"], title: "Dividends", sub: "\(p.payout)% of profit") { act("divs") }
            Row(icon: "exit", art: Art.businessIcon["Sell Shares"], title: "Sell Shares", sub: "Cash out part of your stake") { act("sellShares") }
            Row(icon: "wallet", art: Art.businessIcon["Buy Shares"], title: "Buy Shares", sub: "Own more of it") { act("buyShares") }
            Row(icon: "star", art: Art.businessIcon["Buyback"], title: "Buyback", sub: "Company buys its own shares") { act("buyback") }
            Row(icon: "spark", art: Art.businessIcon["Issue Shares"], title: "Issue Shares", sub: "Raise more money") { act("issue") }
            Row(icon: "lock", art: Art.businessIcon["Take Private"], title: "Take Private", sub: "Buy everyone out") { act("private") }
        } else {
            Row(icon: "people", art: Art.businessIcon["Find Investors"], title: "Find Investors", sub: "Sell a slice for cash") { act("raiseCap") }
            Row(icon: "chart", art: Art.businessIcon["Go Public"], title: "Go Public", sub: g.bizIpoStop(b) ?? (b.road?.age == g.c.age ? "Roadshow under way" : "Ready for an IPO")) { act("ipo") }
        }
    }

    private func window(_ g: Game, _ p: BizPublic) -> some View {
        Row(icon: "lock", art: Art.businessIcon["Trading Window"], title: "Trading Window", sub: (p.ban ?? 0) > g.c.age ? "Banned until \(p.ban ?? 0)" : p.tip != nil ? "Closed · you know something" : "Open") { act("window") }
    }
    private func stock(_ p: BizPublic) -> some View {
        Row(icon: "chart", art: Art.businessIcon["Stock "], title: "Stock \(Fmt.money(jsRound(p.price))) (\(p.change >= 0 ? "+" : "")\(p.change)%)", sub: "Shareholder confidence", bar: p.conf) { act("stock") }
    }
    private func succession(_ b: Business) -> some View {
        Row(icon: "people", art: Art.businessIcon["Succession"], title: "Succession", sub: b.heir.map { b.run == true ? "\($0.name) is in charge" : "\($0.name) · readiness" } ?? "Choose who takes over one day", bar: b.run == true ? nil : b.heir?.ready) { act("succ") }
    }
    /// After a handover you only see what an owner can do.
    @ViewBuilder private func ownerPage(_ g: Game, _ b: Business) -> some View {
        let i = g.bizInd(b.ind)
        Row(icon: "briefcase", art: Art.businessIcon["Owner of "], title: "Owner of \(b.name)", sub: "Performance", bar: b.perf) { act("me") }
        if let p = b.pub { stock(p) }
        succession(b)
        Row(icon: i.icon, art: Art.industryIcon[i.id], title: "\(i.name) (Industry)", sub: "Demand", bar: g.bizMarket().d[i.id]) { act("industry") }
        SectionTitle("Money")
        Row(icon: "doc", art: Art.businessIcon["Annual Reports"], title: "Annual Reports", sub: b.reports.isEmpty ? "Ready after your first year" : "Last year's numbers", off: b.reports.isEmpty) { act("reports") }
        Row(icon: "chart", art: Art.businessIcon["Balance Sheet ("], title: "Balance Sheet (\(Fmt.money(b.capital)))", sub: "Company money and costs") { act("sheet") }
        Row(icon: "coin", art: Art.businessIcon["Take Money Out"], title: "Take Money Out", sub: "As the owner") { act("bonus") }
        Row(icon: "wallet", art: Art.businessIcon["Invest"], title: "Invest", sub: "Put more money in") { act("invest") }
        Row(icon: "scale", art: Art.businessIcon["Valuation"], title: "Valuation", sub: "What is it worth?") { act("valuation") }
        if let n = b.loan, n > 0 { Row(icon: "wallet", art: Art.businessIcon["Company Loan"], title: "Company Loan", sub: "\(Fmt.money(n)) owed") { act("loan") } }
        SectionTitle("Ownership")
        Row(icon: "people", art: Art.businessIcon["Shareholders"], title: "Shareholders", sub: "You own \(jsRound(b.stake))%") { act("holders") }
        if let p = b.pub {
            window(g, p)
            Row(icon: "coin", art: Art.businessIcon["Dividends"], title: "Dividends", sub: "\(p.payout)% of profit") { act("divs") }
            Row(icon: "exit", art: Art.businessIcon["Sell Shares"], title: "Sell Shares", sub: "Cash out part of your stake") { act("sellShares") }
            Row(icon: "wallet", art: Art.businessIcon["Buy Shares"], title: "Buy Shares", sub: "Own more of it") { act("buyShares") }
            Row(icon: "lock", art: Art.businessIcon["Take Private"], title: "Take Private", sub: "Buy everyone out") { act("private") }
            Row(icon: "exit", art: Art.businessIcon["Sell Out"], title: "Sell Out", sub: "Sell all your shares") { act("resign") }
        } else { Row(icon: "exit", art: Art.businessIcon["Sell"], title: "Sell", sub: "Sell the company") { act("sell") } }
    }
    @ViewBuilder private func upkeep(_ g: Game, _ b: Business) -> some View {
        let S = g.bizSect(b.ind)
        Row(icon: S.id == "pharma" ? "shield" : "wrench", art: Art.businessIcon[S.tend], title: S.tend, sub: S.gauge, bar: g.bizUp(b)) { act("tend") }
        if g.bizInd(b.ind).rx {
            let live = g.bizPat(b)
            Row(icon: "pill", art: Art.businessIcon["Drug Trials"], title: "Drug Trials", sub: b.rx.map { "\(g.capFirst($0.w)) · phase \($0.ph) of 3" } ?? (live > 0 ? "Patents lift sales \(jsRound(live * 100))%" : "Develop a new treatment")) { act("rx") }
        }
        if b.hired != true { succession(b) }
    }

    var body: some View {
        let _ = store.rev
        let g = store.game, id = page.components(separatedBy: "|").last ?? ""
        Page(title: title) {
            if page == "industries" {
                ForEach(g.bizSectorList) { x in
                    let list = g.bizIndustries.filter { $0.sect == x.id }
                    link("industries|" + x.id, list.first?.icon ?? "briefcase", x.name, "\(list.count) kinds, from \(Fmt.money(list.map { g.bizPx($0.cost) }.min() ?? 0))", art: Art.sectorIcon[x.id])
                }
            } else if page.hasPrefix("industries|") {
                let m = g.bizMarket()
                ForEach(g.bizIndustries.filter { $0.sect == id }.sorted { $0.cost < $1.cost }) { i in
                    Row(icon: i.icon, art: Art.industryIcon[i.id], title: "\(i.name) (\(Fmt.money(g.bizPx(i.cost))))", sub: "Demand", bar: m.d[i.id]) { act("found|" + i.id) }
                }
            } else if page == "sale" {
                let list = g.bizMarket().sale.filter { !$0.sold }.sorted { $0.price > $1.price }
                if list.isEmpty { Note("Nothing on the market this year.") }
                ForEach(list) { L in Row(icon: g.bizInd(L.ind).icon, art: Art.industryIcon[L.ind], title: L.name, sub: "\(g.bizInd(L.ind).name) · \(Fmt.money(L.price))") { act("buyView|\(L.id)") } }
            } else if let b = store.c.biz {
                let i = g.bizInd(b.ind)
                if page == "staff" {
                    ForEach(b.staff) { w in link("emp|" + w.id, "id", "\(w.name) (\(w.role))", "Morale", bar: w.morale) }
                    if g.bizUnnamed(b) > 0 { Note("And \(Fmt.grp(g.bizUnnamed(b))) more people across your \(g.bizPlaces(i)).") }
                    Row(icon: "spark", art: Art.businessIcon["Hire New Employee…"], title: "Hire New Employee…", sub: g.bizCrewLine(b), bar: min(100, jsRound(Double(g.bizHeads(b)) / Double(g.bizNeed(b)) * 100))) { act("hire") }
                } else if page.hasPrefix("emp|"), let w = b.staff.first(where: { $0.id == id }) {
                    Note("\(w.name) · \(w.role)")
                    StatBarRow(label: "Competence", value: w.skill, labelWidth: 132)
                    StatBarRow(label: "Morale", value: w.morale, labelWidth: 132)
                    SectionTitle("Activities")
                    ForEach([("compliment","Compliment","Say something kind","heart"),("recognize","Recognize","Employee of the year","star"),("bonus","Bonus","Ten percent of a wage","coin"),("spy","Spy","See what they're up to","camera"),("warn","Warn","Put them on notice","bolt"),("yell","Yell","Lose your temper","chat"),("fire","Fire","Let them go","exit")], id: \.0) { x in
                        Row(icon: x.3, art: Art.staffIcon[x.1], title: x.1, sub: x.2, off: x.0 != "fire" && g.yrCount("bize" + x.0 + w.id) > 0) { act("emp_\(x.0)|\(w.id)") }
                    }
                } else if page.hasPrefix("product|"), let p = b.products.first(where: { $0.id == id }) {
                    Row(icon: i.icon, art: Art.businessIcon["Product rating"], title: p.name, sub: p.rating == nil ? "No customer rating yet" : "Customer rating", bar: p.rating) { act("rating|" + p.id) }
                    Row(icon: "home", art: Art.businessIcon["Supplier quality"], title: "\(p.sup.name) (\(g.bizUnit(p.sup.cost))/unit)", sub: "Supplier quality", bar: p.sup.q) { act("rating|" + p.id) }
                    SectionTitle("Activities")
                    if g.foodType(p.type) { NavigationLink(value: Route.page("bizfoods|" + p.id)) { Row(icon: "cup", art: Art.businessIcon["New Supplier"], title: "Food Supplier", sub: "Cheap and grim, or good and pricey", nav: true) }.buttonStyle(.plain) }
                    else { Row(icon: "spark", art: Art.businessIcon["New Supplier"], title: "New Supplier", sub: "Look for a new supplier") { act("supplier|" + p.id) } }
                    Row(icon: "doc", art: Art.businessIcon["Production Plan"], title: "Production Plan", sub: "\(p.units) units at \(g.bizUnit(p.price))") { act("plan|" + p.id) }
                    Row(icon: "pencil", art: Art.businessIcon["Rebrand"], title: "Rebrand", sub: "Give it a new name") { act("rebrand|" + p.id) }
                    Row(icon: "exit", art: Art.businessIcon["Retire"], title: "Retire", sub: "Stop making it") { act("retire|" + p.id) }
                } else if b.run == true {
                    ownerPage(g, b)
                } else {
                    Row(icon: "briefcase", art: Art.businessIcon["CEO of "], title: "CEO of \(b.name)", sub: "Performance", bar: b.perf) { act("me") }
                    if let p = b.pub { stock(p) }
                    if b.hired == true { Row(icon: "people", art: Art.businessIcon["Owned by "], title: "Owned by \(b.holders?.first?.name ?? "investors")", sub: "Board confidence", bar: b.board ?? 60) { act("me") } }
                    Row(icon: i.icon, art: Art.industryIcon[i.id], title: "\(i.name) (Industry)", sub: "Demand", bar: g.bizMarket().d[i.id]) { act("industry") }
                    if let L = g.bizPlayMain { BlockList(blocks: L.blocks) } else {
                    SectionTitle("Products")
                    ForEach(b.products) { p in link("product|" + p.id, i.icon, "\(p.name) (\(p.type))", "\(Fmt.money(p.sales)) annual sales" + (p.short == true ? " · sold out" : (p.left ?? 0) > 0 ? " · \(p.left ?? 0) unsold" : ""), art: Art.productIcon[p.type]) }
                    }
                    SectionTitle("Activities")
                    if let r = g.bizPlayMain?.run { BlockList(blocks: [.row(r)]) }
                    Row(icon: "doc", art: Art.businessIcon["Annual Reports"], title: "Annual Reports", sub: b.reports.isEmpty ? "Ready after your first year" : "Last year's numbers", off: b.reports.isEmpty) { act("reports") }
                    Row(icon: "chart", art: Art.businessIcon["Balance Sheet ("], title: "Balance Sheet (\(Fmt.money(b.capital)))", sub: "Company money and costs") { act("sheet") }
                    Row(icon: "coin", art: Art.businessIcon["Bonus"], title: "Bonus", sub: "For you or the staff") { act("bonus") }
                    Row(icon: "doc", art: Art.businessIcon["Cook the Books"], title: "Cook the Books", sub: (b.fudge ?? 0) > 0 ? "Reported \(Fmt.money(b.net + (b.fudge ?? 0)))" : "Fake a better year", off: b.reports.isEmpty || g.yrCount("bizcook") > 0) { act("cook") }
                    Row(icon: "chat", art: Art.businessIcon["Consultant"], title: "Consultant", sub: "Get expert advice") { act("consult") }
                    link("staff", "id", "Employees", "Morale", bar: g.bizMorale(b))
                    upkeep(g, b)
                    if g.bizMovable(b) { Row(icon: "home", art: Art.businessIcon["Facilities ("], title: b.web?.only == true ? "Facilities (online only)" : "Facilities (\(Fmt.grp(b.locs)) \(b.locs > 1 ? g.bizPlaces(i) : i.place))", sub: b.web?.only == true ? "Open \(g.bizPlaces(i)) again" : "Open more locations") { act("facilities") }; BlockList(blocks: g.bizSiteRows) }
                    if b.hired != true { Row(icon: "wallet", art: Art.businessIcon["Invest"], title: "Invest", sub: "Put more money in") { act("invest") } }
                    Row(icon: "people", art: "tl26_160", title: "Hire Staff", sub: g.bizCrewLine(b), bar: min(100, jsRound(Double(g.bizHeads(b)) / Double(g.bizNeed(b)) * 100))) { act("hire") }
                    Row(icon: "id", art: Art.businessIcon["Payroll ("], title: "Payroll (\(Fmt.grp(g.bizHeads(b))) employees)", sub: "Manage pay") { act("payroll") }
                    Row(icon: "coin", art: Art.businessIcon["Salary"], title: "Salary", sub: "\(Fmt.money(b.salary)) a year") { act("salary") }
                    Row(icon: "party", art: Art.businessIcon["Team Building"], title: "Team Building", sub: "Sponsor an activity") { act("team") }
                    Row(icon: "scale", art: Art.businessIcon["Valuation"], title: "Valuation", sub: "What is it worth?") { act("valuation") }
                    if b.pub != nil || b.hired == true { Row(icon: "exit", art: Art.businessIcon["Step Down"], title: "Step Down", sub: b.hired == true ? "Leave the company" : "Sell out and leave") { act("resign") } }
                    else { Row(icon: "exit", art: Art.businessIcon["Sell"], title: "Sell", sub: "Sell the company") { act("sell") } }
                    if g.bizPlayBlocks == nil { Row(icon: "spark", art: Art.businessIcon["Add New Product…"], title: "Add New Product…", sub: "Develop something new") { act("newProduct") } }
                    SectionTitle("Growth")
                    if let r = g.coRunRow { NavigationLink(value: Route.page("bizco")) { Row(icon: r.icon, art: r.art, title: r.title, sub: r.sub, nav: true) }.buttonStyle(.plain) }
                    Row(icon: "party", art: Art.businessIcon["Marketing"], title: "Marketing", sub: (b.brand ?? 0) < 0 ? "Your name is mud right now" : "Brand", bar: max(0, b.brand ?? 0)) { act("market") }
                    Row(icon: "wallet", art: Art.businessIcon["Company Loan"], title: "Company Loan", sub: (b.loan ?? 0) > 0 ? "\(Fmt.money(b.loan ?? 0)) owed" : "Borrow to grow") { act("loan") }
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
