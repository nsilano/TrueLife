import SwiftUI

/// Job menu: your role, co-workers, hours, HR, resigning and retiring.
struct JobScreen: View {
    @Environment(GameStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    @State private var confirmResign = false
    var body: some View {
        let _ = store.rev
        let g = store.game, c = store.c
        Page(title: "Job") {
            if let j = c.job {
                Row(icon: "briefcase", title: g.jobTitle(j), sub: "Performance", bar: j.perf)
                Note("Employer: \(j.emp)\nSalary: \(Fmt.money(j.salary)) a year · \(j.years) year(s) here\nHours: \(g.T("HOURS")[j.hours ?? "normal"]["name"].string)")
                SectionTitle("Activities")
                NavigationLink(value: Route.coworkers) { Row(icon: "people", title: "Co-Workers", sub: "Popularity", bar: g.popularity, nav: true) }.buttonStyle(.plain)
                NavigationLink(value: Route.hours) { Row(icon: "hourglass", title: "Hours", sub: "Adjust your hours", nav: true) }.buttonStyle(.plain)
                NavigationLink(value: Route.hr) { Row(icon: "megaphone", title: "Human Resources", sub: "Report someone to HR", nav: true) }.buttonStyle(.plain)
                Row(icon: "wave", title: "Resign", sub: "Tender your resignation") { confirmResign = true }
                Row(icon: "flag", title: "Retire", sub: c.age >= 55 ? "Pension is 40% of your salary" : "Consider retirement (age 55+)", off: c.age < 55) { store.run { store.game.retire() } }
                Row(icon: "muscle", title: "Work Harder", sub: "Put in some extra effort", tag: energyTag(15)) { store.run { store.game.workHarder() } }
            } else { Note("You don't have a job right now.") }
        }
        .onChange(of: store.rev) { _, _ in if store.c.job == nil { dismiss() } }
        .confirmationDialog("Resign from your job?", isPresented: $confirmResign, titleVisibility: .visible) {
            Button("Resign", role: .destructive) { store.run { store.game.quitJob() } }
            Button("Cancel", role: .cancel) {}
        }
    }
}

struct MemberRow: View {
    @Environment(GameStore.self) private var store
    var p: Person
    var body: some View {
        let g = store.game
        NavigationLink(value: Route.person(p.id)) {
            HStack(spacing: 12) {
                Text(p.first.prefix(1)).font(Theme.font(16, .bold)).foregroundStyle(Theme.background).frame(width: 38, height: 38).background(p.g == "male" ? Theme.sky : Theme.pink, in: Circle())
                VStack(alignment: .leading, spacing: 3) {
                    Text("\(p.first) \(p.last) (\(p.rel == "boss" ? "Supervisor" : (p.occ ?? g.relLabel(p))))").font(Theme.font(15, .semibold)).foregroundStyle(Theme.text)
                    GeometryReader { geo in
                        ZStack(alignment: .leading) {
                            Capsule().fill(Theme.divider)
                            Capsule().fill(Theme.barColor(p.close)).frame(width: geo.size.width * CGFloat(p.close) / 100)
                        }
                    }.frame(height: 7)
                }
                Image(systemName: "chevron.right").font(.system(size: 12, weight: .bold)).foregroundStyle(Theme.muted)
            }.padding(12).background(Theme.panel, in: RoundedRectangle(cornerRadius: 14))
        }.buttonStyle(.plain)
    }
}

struct CoworkersScreen: View {
    @Environment(GameStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    var body: some View {
        let _ = store.rev
        let g = store.game
        Page(title: store.c.job.map { g.jobTitle($0) } ?? "Co-Workers") {
            let t = g.teamOf()
            if let b = t.first(where: { $0.rel == "boss" }) { MemberRow(p: b) }
            SectionTitle("Team")
            ForEach(t.filter { $0.rel == "coworker" }) { MemberRow(p: $0) }
        }
        .onChange(of: store.rev) { _, _ in if store.c.job == nil { dismiss() } }
    }
}

struct HoursScreen: View {
    @Environment(GameStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    var body: some View {
        let _ = store.rev
        let g = store.game
        Page(title: "Hours") {
            if let j = store.c.job {
                ForEach(["light", "normal", "heavy"], id: \.self) { k in
                    let H = g.T("HOURS")[k]
                    Row(icon: "hourglass", title: H["name"].string, sub: H["sub"].string, tag: (j.hours ?? "normal") == k ? "Current" : nil, off: (j.hours ?? "normal") == k) { store.run { store.game.setHours(k) } }
                }
            }
        }
        .onChange(of: store.rev) { _, _ in if store.c.job == nil { dismiss() } }
    }
}

struct HRScreen: View {
    @Environment(GameStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    var body: some View {
        let _ = store.rev
        let g = store.game
        Page(title: "Human Resources") {
            ForEach(g.teamOf()) { p in
                Row(icon: "megaphone", title: "\(p.first) \(p.last)", sub: p.rel == "boss" ? "Supervisor" : p.occ) { store.run { store.game.reportHR(p.id) } }
            }
        }
        .onChange(of: store.rev) { _, _ in if store.c.job == nil { dismiss() } }
    }
}

/// A supervisor or co-worker: bond bar plus the workplace activities.
struct TeamPersonView: View {
    @Environment(GameStore.self) private var store
    var p: Person
    var body: some View {
        let g = store.game
        Page(title: p.rel == "boss" ? "Supervisor" : p.first) {
            VStack(alignment: .leading, spacing: 8) {
                Text("\(p.first) \(p.last)").font(Theme.font(22, .heavy)).foregroundStyle(Theme.text)
                Text("\(p.rel == "boss" ? "Supervisor" : (p.occ ?? "Co-worker")) · Age \(p.age)").font(Theme.font(14)).foregroundStyle(Theme.muted)
                StatBarRow(label: "Bond", value: p.close)
            }.padding(14).frame(maxWidth: .infinity, alignment: .leading).background(Theme.panel, in: RoundedRectangle(cornerRadius: 14))
            SectionTitle("Activities")
            ForEach(g.workActions(p), id: \.self) { a in
                let d = g.T("WORK_ACTS")[a]
                Row(icon: d[2].string, title: d[0].string, sub: d[1].string.replacingOccurrences(of: "{h}", with: g.him(p)),
                    tag: a == "spend" ? energyTag(10) : nil, warn: a == "insult" || a == "rumor") { store.run { store.game.interact(a, p.id) } }
            }
        }
    }
}

// MARK: - Vehicle

struct VehicleScreen: View {
    @Environment(GameStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    enum Ask { case abandon, sell, scrap }
    @State private var ask: Ask?
    var body: some View {
        let _ = store.rev
        let g = store.game
        Page(title: "Vehicle") {
            if let k = store.c.car {
                let ag = g.carAge(k), kind = (k.body ?? "car").lowercased()
                Row(icon: "suv", title: k.name, sub: "View your \(ag > 0 ? "\(ag)-year old" : "brand-new") \(kind)", tag: k.isStolen ? "STOLEN" : nil)
                if k.isStolen { StolenBar() }
                VStack(alignment: .leading, spacing: 8) {
                    line("Value", Fmt.money(k.value))
                    if k.isStolen { line("Chop shop pays about", Fmt.money(Game.fenceValue(k))) }
                    if (k.loan ?? 0) > 0 { line("Loan balance", Fmt.money(k.loan ?? 0)); line("Payment", "\(Fmt.money(k.pay ?? 0))/yr") }
                    StatBarRow(label: "Condition", value: k.cond)
                    line("Yearly costs", Fmt.money(jsRound(Double(k.value) * 0.08) + 1200))
                }.padding(14).background(Theme.panel, in: RoundedRectangle(cornerRadius: 14))
                SectionTitle("Activities")
                Row(icon: "trash", title: "Abandon", sub: "Leave it somewhere") { ask = .abandon }
                Row(icon: "car", title: "Drive", sub: k.isStolen ? "Take it out for a spin · police could pull you over" : "Take it out for a spin", tag: energyTag(5), warn: k.isStolen) { store.run { store.game.driveCar() } }
                NavigationLink(value: Route.shopping) { Row(icon: "tire", title: "Dealers", sub: "Browse specialty vehicles", nav: true) }.buttonStyle(.plain)
                if k.isStolen { Row(icon: "gift", title: "Gift", sub: "You can't give away a stolen car", off: true) }
                else { NavigationLink(value: Route.giftCar) { Row(icon: "gift", title: "Gift", sub: "Give it to someone", nav: true) }.buttonStyle(.plain) }
                Row(icon: "wrench", title: "Maintenance", sub: "\(Fmt.money(g.carMaintCost(k))) · schedule maintenance") { store.run { store.game.maintainCar() } }
                if !k.isStolen { Row(icon: "coin", title: "Pay Off", sub: (k.loan ?? 0) > 0 ? "Pay off your loan (\(Fmt.money(k.loan ?? 0)))" : "Pay off your loan", off: (k.loan ?? 0) <= 0) { store.run { store.game.payOffCar() } } }
                Row(icon: "hammer", title: "Repair", sub: "\(Fmt.money(g.carRepairCost(k))) · back to top shape") { store.run { store.game.moneyAct { store.game.repairCar() } } }
                Row(icon: "wave", title: "Sell", sub: k.isStolen ? "To a chop shop · about \(Fmt.money(Game.fenceValue(k))) · small risk of a sting" : "You'd get \(Fmt.money(k.value - (k.loan ?? 0)))", warn: k.isStolen) { ask = .sell }
                Row(icon: "trash", title: "Scrap", sub: "Sell it for parts · \(Fmt.money(jsRound(Double(k.value) * 0.1) + 150))") { ask = .scrap }
            } else { Note("You don't have a car.") }
        }
        .onChange(of: store.rev) { _, _ in if store.c.car == nil { dismiss() } }
        .confirmationDialog(ask == .abandon ? "Abandon your car?" : ask == .sell ? (store.c.car?.isStolen == true ? "Sell it to a chop shop?" : "Sell your car?") : "Scrap your car?", isPresented: Binding(get: { ask != nil }, set: { if !$0 { ask = nil } }), titleVisibility: .visible) {
            Button(ask == .abandon ? "Abandon" : ask == .sell ? "Sell" : "Scrap", role: .destructive) {
                let a = ask; ask = nil
                switch a {
                case .abandon: store.run { store.game.abandonCar() }
                case .sell: store.run { store.game.moneyAct { store.game.sellCar() } }
                case .scrap: store.run { store.game.scrapCar() }
                case nil: break
                }
            }
            Button("Cancel", role: .cancel) { ask = nil }
        }
    }
    func line(_ l: String, _ v: String) -> some View {
        HStack { Text(l).font(Theme.font(14)).foregroundStyle(Theme.muted); Spacer(); Text(v).font(Theme.font(14, .bold)).foregroundStyle(Theme.text) }
    }
}

struct GiftCarScreen: View {
    @Environment(GameStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    var body: some View {
        let _ = store.rev
        let g = store.game
        Page(title: "Gift") {
            let list = g.alive.filter { $0.rel != "pet" && $0.age >= 16 }
            if list.isEmpty { Note("There's nobody old enough to drive your car.") }
            ForEach(list) { p in Row(icon: "gift", title: "\(p.first) \(p.last)", sub: g.relLabel(p)) { store.run { store.game.giftCar(p.id) } } }
        }
        .onChange(of: store.rev) { _, _ in if store.c.car == nil { dismiss() } }
    }
}

/// The red "Stolen vehicle" strip on a stolen car's page.
struct StolenBar: View {
    var body: some View {
        HStack(alignment: .top, spacing: 10) {
            Image(systemName: "exclamationmark.shield.fill").font(.system(size: 17, weight: .bold)).foregroundStyle(Color(hex: 0xFF6B6B))
            VStack(alignment: .leading, spacing: 2) {
                Text("STOLEN VEHICLE").font(Theme.font(14, .heavy)).tracking(0.7).foregroundStyle(Color(hex: 0xFF8A8A))
                Text("You own it, but it's reported stolen. Police can pull you over while you drive it, or find it in your garage.").font(Theme.font(13)).foregroundStyle(Color(hex: 0xF6D9D9))
            }
            Spacer(minLength: 0)
        }
        .padding(.horizontal, 12).padding(.vertical, 10)
        .background(LinearGradient(colors: [Color(hex: 0x4A1518), Color(hex: 0x2B1517)], startPoint: .leading, endPoint: .trailing), in: RoundedRectangle(cornerRadius: 12))
        .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color(hex: 0xE2484A), lineWidth: 1.5))
        .accessibilityElement(children: .combine)
    }
}
