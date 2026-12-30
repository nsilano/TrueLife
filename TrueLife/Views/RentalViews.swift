import SwiftUI

/// "Property Listing" popup: choose the listing details and the monthly rent, then post it.
struct ListingPopup: View {
    @Environment(GameStore.self) private var store
    @State var form: ListingForm
    @State private var rent: Double = 0

    var body: some View {
        let _ = store.rev
        let g = store.game
        if let p = g.propOf(form.ref) {
            let r = g.rentRange(p)
            let cur = Int(rent.rounded()) / r.s * r.s
            var f = form
            let _ = { f.rent = cur }()
            let chance = Int((g.listingChance(p, f) * 100).rounded())
            PopupBox(banner: "Property", title: "Property Listing", icon: "home") {
                VStack(spacing: 10) {
                    Text("Create a property listing for your \(p.beds.map { "\($0)br/\(p.baths ?? 1)ba " } ?? "")\(g.propWord(p)) at \(p.addr ?? "") today!").font(Theme.font(13)).foregroundStyle(Theme.text).multilineTextAlignment(.center)
                    VStack(spacing: 4) {
                        Text("Property Value: \(Fmt.money(p.value))").font(Theme.font(13, .bold))
                        Text("Monthly Expenses: \(Fmt.money(g.propMonthly(p)))").font(Theme.font(13, .bold))
                        Text("Market Rent: \(Fmt.money(r.m))/mo").font(Theme.font(13, .bold))
                    }.foregroundStyle(Theme.text).frame(maxWidth: .infinity).padding(8).background(Theme.panel, in: RoundedRectangle(cornerRadius: 8))
                    field("Key Feature:", Game.lsFeat.map { ($0.0, $0.1) }, $form.feat)
                    field("Location:", Game.lsLoc.map { ($0.0, $0.1) }, $form.loc)
                    field("Pet Policy:", Game.lsPet.map { ($0.0, $0.1) }, $form.pet)
                    field("Deposit:", Game.lsDep.map { ($0.0, $0.1) }, $form.dep)
                    HStack { Text("Rent Per Month").font(Theme.font(12, .bold)).foregroundStyle(Theme.blue); Spacer(); Text(Fmt.money(cur)).font(Theme.font(13, .bold)).foregroundStyle(Theme.text) }
                    Slider(value: $rent, in: Double(r.lo)...Double(r.hi), step: Double(r.s)).tint(Theme.blue)
                    Text((cur > Int(Double(r.m) * 1.15) ? "Priced above the market. " : cur < Int(Double(r.m) * 0.85) ? "A bargain for tenants. " : "Fair market price. ") + "Chance of finding a tenant: about \(chance)%.").font(Theme.font(13)).foregroundStyle(Theme.yellow).multilineTextAlignment(.center)
                    BlueButton(text: "Post") {
                        var post = form; post.rent = cur; store.listing = nil
                        store.run { store.game.postListing(post) }
                    }
                }.padding(.horizontal, 22)
            }
            .onAppear { if rent == 0 { rent = Double(form.rent == 0 ? r.m : form.rent) } }
        }
    }
    private func field(_ label: String, _ opts: [(String, String)], _ sel: Binding<String>) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(label).font(Theme.font(12, .bold)).foregroundStyle(Theme.blue)
            Dropdown(selection: sel, options: opts, boxed: true)
        }
    }
}

/// A tenant's page: relationship and satisfaction plus things to do with them.
struct TenantPersonView: View {
    @Environment(GameStore.self) private var store
    var p: Person
    var body: some View {
        let _ = store.rev
        let g = store.game
        let sat = g.c.props.compactMap { $0.tn }.first { $0.p.id == p.id }?.sat ?? 0
        Page(title: "Tenant") {
            VStack(alignment: .leading, spacing: 8) {
                LifePortrait(PortraitIdentity(p), 56)
                Text("\(p.first) \(p.last)").font(Theme.font(22, .heavy)).foregroundStyle(Theme.text)
                Text("Tenant · Age \(p.age)").font(Theme.font(14)).foregroundStyle(Theme.muted)
                StatBarRow(label: "Relationship", value: p.close)
                StatBarRow(label: "Satisfaction", value: sat)
            }.padding(14).frame(maxWidth: .infinity, alignment: .leading).background(Theme.panel, in: RoundedRectangle(cornerRadius: 14))
            SectionTitle("Activities")
            ForEach(g.tenantActions(p), id: \.self) { a in
                let d = Game.tenActs.first { $0.0 == a }!
                Row(icon: d.3, title: d.1, sub: d.2.replacingOccurrences(of: "{h}", with: g.him(p)), warn: a == "evict") { store.run { store.game.interact(a, p.id) } }
            }
        }
    }
}

/// Tenant interview: first the applicant, then (optionally) their background check.
struct ApplicantPopup: View {
    @Environment(GameStore.self) private var store
    var d: RentState
    var body: some View {
        let _ = store.rev
        let t = d.c, he = t.p.g == "male" ? "him" : "her", nm = "\(t.p.first) \(t.p.last)", p = store.game.propOf(d.form.ref)
        PopupBox(banner: "Tenant", portrait: PortraitIdentity(t.p), title: d.checked ? "Background Check" : "Applicant", icon: d.checked ? "doc" : "people") {
            VStack(spacing: 10) {
                Text(nm).font(Theme.font(13, .bold)).foregroundStyle(Theme.text)
                if d.checked {
                    Text("The background check for \(nm) has been processed.\n\nWhat will you do?").font(Theme.font(13)).foregroundStyle(Theme.text).multilineTextAlignment(.center)
                } else {
                    Text("A new potential tenant named \(nm) has applied to live in your \(p.map { "\($0.beds.map { "\($0)br/" } ?? "")" } ?? "")property at \(p?.addr ?? "").").font(Theme.font(13)).foregroundStyle(Theme.text).multilineTextAlignment(.center)
                }
                VStack(spacing: 2) {
                    line("Name", nm); line("Gender", t.p.g == "male" ? "Male" : "Female"); line("Age", "\(t.p.age)")
                    if d.checked {
                        line("Employment", t.job); line("Income", Fmt.money(t.inc)); line("Net Worth", Fmt.money(t.nw)); line("Past Evictions", "\(t.ev)")
                        line("Criminal Record", t.crim == 0 ? "None" : "\(t.crim) offense\(t.crim > 1 ? "s" : "")")
                    } else {
                        line("Household", "\(t.adults) Adult\(t.adults > 1 ? "s" : "")" + (t.kids > 0 ? ", \(t.kids) Child\(t.kids > 1 ? "ren" : "")" : ""))
                    }
                }
                if d.checked { StatBarRow(label: "Credit Score \(t.cr)", value: (t.cr - 300) * 100 / 550) } else { StatBarRow(label: "First Impression", value: t.imp) }
                if d.checked {
                    BlueButton(text: "Approve \(he) application") { pick("approve") }
                    BlueButton(text: "Look for another candidate") { pick("next") }
                    BlueButton(text: "Pass and stop looking") { pick("stop") }
                } else {
                    BlueButton(text: "Approve \(he) on the spot") { pick("approve") }
                    BlueButton(text: "Do a background check") { pick("check") }
                    BlueButton(text: "Pass and look for another candidate") { pick("next") }
                    BlueButton(text: "Pass and stop looking") { pick("stop") }
                }
                Button { pick("surprise") } label: { Text("🎲 Surprise me!").font(Theme.font(13, .bold)).underline().foregroundStyle(Theme.blue) }
            }.padding(.horizontal, 22)
        }
    }
    private func line(_ k: String, _ v: String) -> some View {
        Text("\(k): \(v)").font(Theme.font(13)).foregroundStyle(Theme.text).frame(maxWidth: .infinity).padding(.vertical, 5).background(Theme.panel, in: RoundedRectangle(cornerRadius: 4))
    }
    private func pick(_ k: String) { store.run { store.game.rentChoose(k) } }
}
