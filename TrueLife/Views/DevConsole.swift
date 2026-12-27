import SwiftUI

/// Side drawer with testing cheats (money, jump to age, quick fixes).
struct DevConsole: View {
    @Environment(GameStore.self) private var store
    @Binding var open: Bool
    @State private var amount = ""
    @State private var age = ""
    @State private var safe = true
    @State private var status = ""

    private func go(_ f: () -> Result) {
        let r = f(); status = r.m; store.changed()
    }
    private func chip(_ t: String, _ f: @escaping () -> Void) -> some View {
        Button(action: f) {
            Text(t).font(Theme.font(14, .semibold)).foregroundStyle(Theme.text)
                .padding(.horizontal, 12).padding(.vertical, 8)
                .background(Theme.panel, in: RoundedRectangle(cornerRadius: 8))
        }.buttonStyle(.plain)
    }
    private func pickMenu(_ t: String, _ items: [(String, String)], _ f: @escaping (String) -> Void) -> some View {
        Menu { ForEach(items, id: \.0) { x in Button(x.1) { f(x.0) } } } label: {
            Text(t).font(Theme.font(14, .semibold)).foregroundStyle(Theme.text).padding(.horizontal, 12).padding(.vertical, 8).background(Theme.panel, in: RoundedRectangle(cornerRadius: 8))
        }
    }
    private func head(_ t: String) -> some View {
        Text(t.uppercased()).font(Theme.font(12, .bold)).foregroundStyle(Theme.yellow).padding(.top, 8)
    }

    var body: some View {
        let _ = store.rev
        let g = store.game
        ScrollView {
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    Text("Developer console").font(Theme.font(20, .bold)).foregroundStyle(Theme.text)
                    Spacer()
                    Button { open = false } label: { Image(systemName: "xmark").foregroundStyle(Theme.text) }
                }
                Text("\(g.c.first) \(g.c.last) · age \(g.c.age) · \(Fmt.money(g.c.money))").font(Theme.font(13)).foregroundStyle(Theme.muted)
                if !status.isEmpty { Text(status).font(Theme.font(13)).foregroundStyle(Theme.green) }

                head("Money")
                FlowRow { ForEach([("+$1K", 1_000), ("+$10K", 10_000), ("+$100K", 100_000), ("+$1M", 1_000_000), ("+$100M", 100_000_000)], id: \.0) { (t, v) in chip(t) { go { g.devMoney(v) } } }
                    chip("Zero it") { go { g.devSetMoney(0) } } }
                HStack {
                    TextField("Amount", text: $amount).keyboardType(.numberPad).textFieldStyle(.roundedBorder)
                    chip("Add") { go { g.devMoney(Int(amount) ?? 0) } }
                    chip("Set") { go { g.devSetMoney(Int(amount) ?? 0) } }
                }

                head("Jump to age")
                FlowRow { ForEach([5, 13, 16, 18, 22, 30, 45, 55, 65, 80], id: \.self) { a in chip("\(a)") { go { g.devJump(a, safe: safe) } } } }
                HStack {
                    TextField("Age", text: $age).keyboardType(.numberPad).textFieldStyle(.roundedBorder)
                    chip("Go") { go { g.devJump(Int(age) ?? 0, safe: safe) } }
                }
                Toggle("Stay healthy on the way (no dying)", isOn: $safe).font(Theme.font(14)).foregroundStyle(Theme.text)
                Text("Events on the way are auto-answered with the first available choice.").font(Theme.font(12)).foregroundStyle(Theme.muted)

                head("Stats")
                Text(Game.devStats.map { "\($0.name) \(g.statNow($0.key))" }.joined(separator: " · ") + (store.c.statDev != nil ? " · held" : "")).font(Theme.font(12)).foregroundStyle(Theme.muted)
                FlowRow {
                    ForEach([("lo", "Low"), ("mid", "Average"), ("hi", "High")], id: \.0) { l in chip("All \(l.1.lowercased())") { go { g.devStat("all", l.0) } } }
                    ForEach(Game.devStats, id: \.key) { x in
                        chip("\(x.name) low") { go { g.devStat(x.key, "lo") } }
                        chip("\(x.name) high") { go { g.devStat(x.key, "hi") } }
                    }
                    chip(store.c.statDev != nil ? "Let stats move" : "Hold stats here") { go { g.devHold() } }
                    chip("New classmates or coworkers") { go { g.devCrowd() } }
                }
                FlowRow {
                    chip("Stat prompt that fits") { go { g.devStatEvent("fit") }; if g.s.pending != nil { open = false } }
                    pickMenu("Pick a stat prompt", g.devStatEvents.map { ($0.id, $0.title ?? $0.id) }) { k in go { g.devStatEvent(k) }; if g.s.pending != nil { open = false } }
                }

                head("Learning by age")
                Text("Skill gains at \(g.c.age): \(Int((g.learnMul() * 100).rounded()))% (\(g.learnWord))").font(Theme.font(12)).foregroundStyle(Theme.muted)
                FlowRow {
                    chip("Zero every skill") { go { g.devSkills(0) } }
                    chip("Every skill 50") { go { g.devSkills(50) } }
                    chip("Classes and energy back") { go { g.devClasses() } }
                }

                head("Fame")
                Text("Now: \(g.fameWord) (\(g.fame)/100)\(store.c.fameDev != nil ? " · forced" : "")").font(Theme.font(12)).foregroundStyle(Theme.muted)
                FlowRow {
                    ForEach([("Unknown", 0), ("Famous", 55), ("Very famous", 75), ("Superstar", 95)], id: \.0) { (t, v) in chip(t) { go { g.devFame(v) } } }
                    chip("Real fame") { go { g.devFame(nil) } }
                    chip("Fame event now") { go { g.devFameEvent() } }
                }

                head("Acting")
                Text("Acting skill: \(store.c.actor?.skill ?? 0)/100").font(Theme.font(12)).foregroundStyle(Theme.muted)
                FlowRow { chip("Max acting skill (100%)") { go { g.devActorSkill() } }; chip("Franchise offer") { go { g.devSaga() } }; chip("Max all casting bars") { go { g.devCastBar("all") } }; chip("Zero casting bars") { go { g.devCastBar("none") } }; ForEach(Game.devBars, id: \.0) { b in chip(b.1) { go { g.devCastBar(b.0) } } }; chip("Force child actor event") { go { g.devChildActor(); }; if g.s.pending?.kind == "childactor" { open = false } } }

                head("Achievements")
                FlowRow {
                    ForEach([("next", "Earn the next one"), ("three", "Earn three at once"), ("all", "Earn them all")], id: \.0) { x in chip(x.1) { go { g.devAch(x.0) } } }
                    pickMenu("Earn one", g.achList.map { ($0.id, $0.name) }) { k in go { g.devAch(k) } }
                    chip("Clear them all") { go { g.devAchClear() } }
                }

                head("Judge career")
                Text(store.c.jud.map { "\(g.onBench ? g.jobTitle(store.c.job!) : "Not on the bench") · knowledge \($0.know) · reputation \($0.rep) · trust \($0.trust)" } ?? "Not started").font(Theme.font(12)).foregroundStyle(Theme.muted)
                FlowRow {
                    chip("Law degree and bar") { go { g.devJudge("papers") } }
                    ForEach(0..<4, id: \.self) { r in chip(g.judSeatName(r)) { go { g.devJudge("seat|\(r)") } } }
                    ForEach([("max", "Max judge bars"), ("docket", "New docket"), ("hears", "Every kind of hearing"), ("term", "End my term"), ("back|appeal", "An appeal comes back"), ("back|truth", "The truth comes out"), ("back|dissent", "My dissent wins"), ("board", "Conduct board")], id: \.0) { x in
                        chip(x.1) { go { g.devJudge(x.0) }; if g.s.pending != nil { open = false } }
                    }
                }
                HStack {
                    pickMenu("Add a case", g.devCases) { k in go { g.devJudge("case|" + k) } }
                    pickMenu("Test of character", g.devTests.enumerated().map { ("\($0.offset)", $0.element) }) { k in go { g.devJudge("test|" + k) }; if g.s.pending != nil { open = false } }
                }

                head("Investments")
                Text(g.devInvLine).font(Theme.font(12)).foregroundStyle(Theme.muted)
                FlowRow {
                    ForEach(Game.devInvs, id: \.0) { x in
                        chip(x.1) { go { g.devInv(x.0) }; if !g.notices.isEmpty { store.modalQueue = g.notices; g.notices = []; store.modal = store.modalQueue.removeFirst(); open = false } }
                    }
                }

                head("Business")
                Text(store.c.biz.map { "\($0.name) · \(g.bizInd($0.ind).name) · know-how \(g.bizKnow(g.bizInd($0.ind)))/100" } ?? "No company yet").font(Theme.font(12)).foregroundStyle(Theme.muted)
                pickMenu("Open one free", g.bizIndustries.map { ($0.id, $0.name) }.sorted { $0.1 < $1.1 }) { k in go { g.devBizOpen(k) } }
                if store.c.biz != nil {
                    FlowRow {
                        pickMenu("Show event", g.devBizList) { k in go { g.devBizEvent(k) }; if g.s.pending != nil { open = false } }
                        chip("Next event") { go { g.devBizEvent("next") }; if g.s.pending != nil { open = false } }
                        chip("Fill company bank") { go { g.devBizCash() } }
                        chip("Max company bars") { go { g.devMaxBiz() } }
                        ForEach(g.devBizPlays, id: \.0) { x in chip(x.1) { go { g.devBizPlay(x.0) }; if g.s.pending != nil { open = false } } }
                    }
                }
                if !g.devBizSites.isEmpty {
                    Text("Locations and online").font(Theme.font(12)).foregroundStyle(Theme.muted)
                    FlowRow { ForEach(g.devBizSites, id: \.0) { x in chip(x.1) { go { g.devBizSite(x.0) } } } }
                }
                if !g.devFoods.isEmpty {
                    Text("Food supplier").font(Theme.font(12)).foregroundStyle(Theme.muted)
                    FlowRow { ForEach(g.devFoods, id: \.0) { x in chip(x.1) { go { g.devBizFood(x.0) } } } }
                }
                Text("Degrees: \(g.devDegrees)").font(Theme.font(12)).foregroundStyle(Theme.muted)
                FlowRow {
                    chip("Business degree") { go { g.devDegree("biz") } }
                    chip("MBA") { go { g.devDegree("mba") } }
                    if let f = g.devField { chip("Degree in \(f)") { go { g.devDegree("field") } } }
                    chip("No degrees") { go { g.devDegree("none") } }
                }

                head("Social media potential")
                Text("Now: \(store.c.social.tier.flatMap { Game.socTiers[$0]?.name } ?? "Not rolled yet")\(store.c.social.broke == true ? " · big break used" : "")").font(Theme.font(12)).foregroundStyle(Theme.muted)
                FlowRow {
                    ForEach(Game.socTierOrder, id: \.self) { k in chip(Game.socTiers[k]!.name) { go { g.devSocTier(k) } } }
                    chip("Blow up next post") { go { g.devSocBreak() } }
                }

                head("Quick fixes")
                FlowRow {
                    chip("Max stats") { go { g.devMaxStats() } }
                    chip("Max director bars") { go { g.devMaxDir() } }
                    chip("Get license") { go { g.devLicense() } }
                    chip("Diploma") { go { g.devDiploma() } }
                    chip("Clear record") { go { g.devClearRecord() } }
                    chip("Dismiss event") { go { g.devClearEvent() } }
                }
            }.padding(16)
        }
        .frame(width: 310).frame(maxHeight: .infinity)
        .background(Theme.background.ignoresSafeArea())
        .overlay(alignment: .trailing) { Rectangle().fill(Theme.divider).frame(width: 1) }
    }
}

/// Simple wrapping layout for chips.
struct FlowRow<Content: View>: View {
    @ViewBuilder var content: Content
    var body: some View { WrapLayout(spacing: 8) { content } }
}
struct WrapLayout: Layout {
    var spacing: CGFloat = 8
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let w = proposal.width ?? 300
        var x: CGFloat = 0, y: CGFloat = 0, rowH: CGFloat = 0
        for v in subviews {
            let s = v.sizeThatFits(.unspecified)
            if x + s.width > w { x = 0; y += rowH + spacing; rowH = 0 }
            x += s.width + spacing; rowH = max(rowH, s.height)
        }
        return CGSize(width: w, height: y + rowH)
    }
    func placeSubviews(in b: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        var x = b.minX, y = b.minY, rowH: CGFloat = 0
        for v in subviews {
            let s = v.sizeThatFits(.unspecified)
            if x + s.width > b.maxX { x = b.minX; y += rowH + spacing; rowH = 0 }
            v.place(at: CGPoint(x: x, y: y), proposal: .unspecified)
            x += s.width + spacing; rowH = max(rowH, s.height)
        }
    }
}
