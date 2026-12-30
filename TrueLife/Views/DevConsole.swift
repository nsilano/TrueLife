import SwiftUI

/// Side drawer with testing cheats (money, jump to age, quick fixes).
struct DevConsole: View {
    @Environment(GameStore.self) private var store
    @Binding var open: Bool
    @State private var amount = ""
    @State private var age = ""
    @State private var safe = true
    @State private var status = ""
    @State private var sect = ""

    /// One shortcut: a button, or one choice in a list. `words` is what search shows when that differs from the button.
    private struct Shortcut { let title: String, words: String, run: () -> Result
        init(_ title: String, _ words: String? = nil, _ run: @escaping () -> Result) { self.title = title; self.words = words ?? title; self.run = run } }
    private enum DevPart { case sub(String), note(String), why(String), chips([Shortcut]), list(String, [Shortcut]), extra(AnyView) }
    private struct DevGroup { let id: String, title: String, parts: [DevPart] }

    /// A prompt, card or popup that the shortcut raised is shown with the drawer out of the way.
    private func go(_ f: () -> Result) {
        let had = store.game.s.pending != nil
        let r = f(); status = r.m
        let g = store.game
        if !g.notices.isEmpty { store.modalQueue += g.notices; g.notices = []; if store.modal == nil { store.modal = store.modalQueue.removeFirst() }; open = false }
        if !had && g.s.pending != nil { open = false }
        store.changed()
    }
    private func chip(_ t: String, _ f: @escaping () -> Void) -> some View {
        Button(action: f) {
            Text(t).font(Theme.font(14, .semibold)).foregroundStyle(Theme.text)
                .padding(.horizontal, 12).padding(.vertical, 8)
                .background(Theme.panel, in: RoundedRectangle(cornerRadius: 8))
        }.buttonStyle(.plain)
    }
    private func pickMenu(_ t: String, _ items: [Shortcut]) -> some View {
        Menu { ForEach(items.indices, id: \.self) { i in Button(items[i].title) { go(items[i].run) } } } label: {
            Text(t).font(Theme.font(14, .semibold)).foregroundStyle(Theme.text).padding(.horizontal, 12).padding(.vertical, 8).background(Theme.panel, in: RoundedRectangle(cornerRadius: 8))
        }
    }
    private func note(_ t: String, _ color: Color = Theme.muted) -> some View { Text(t).font(Theme.font(12)).foregroundStyle(color).frame(maxWidth: .infinity, alignment: .leading) }
    @ViewBuilder private func show(_ p: DevPart) -> some View {
        switch p {
        case .sub(let t): Text(t.uppercased()).font(Theme.font(12, .bold)).foregroundStyle(Theme.yellow).padding(.top, 4)
        case .note(let t): note(t)
        case .why(let t): if !t.isEmpty { note(t, Theme.yellow) }
        case .chips(let L): FlowRow { ForEach(L.indices, id: \.self) { i in chip(L[i].title) { go(L[i].run) } } }
        case .list(let t, let L): pickMenu(t, L)
        case .extra(let v): v
        }
    }

    private var dead: String { store.c.alive ? "" : "This life is over, so most shortcuts won't do anything." }

    private var moneyGroup: DevGroup {
        let g = store.game
        var add = [1_000, 10_000, 100_000, 1_000_000, 100_000_000].map { n in Shortcut("+" + Fmt.moneyShort(n), "Add " + Fmt.moneyShort(n)) { g.devMoney(n) } }
        add.append(Shortcut("Zero cash") { g.devSetMoney(0) })
        let entry = HStack {
            TextField("Amount", text: $amount).keyboardType(.numberPad).textFieldStyle(.roundedBorder)
            chip("Add") { go { g.devMoney(Int(amount) ?? 0) } }
            chip("Set") { go { g.devSetMoney(Int(amount) ?? 0) } }
        }
        return DevGroup(id: "money", title: "Money", parts: [.chips(add), .extra(AnyView(entry))])
    }
    private var ageGroup: DevGroup {
        let g = store.game, ages = [5, 13, 16, 18, 22, 30, 45, 55, 65, 80]
        let entry = VStack(alignment: .leading, spacing: 8) {
            HStack {
                TextField("Age", text: $age).keyboardType(.numberPad).textFieldStyle(.roundedBorder)
                chip("Go") { go { g.devJump(Int(age) ?? 0, safe: safe) } }
            }
            Toggle("Stay healthy on the way (no dying)", isOn: $safe).font(Theme.font(14)).foregroundStyle(Theme.text)
        }
        return DevGroup(id: "age", title: "Age & events", parts: [
            .why(dead), .sub("Jump to age"), .chips(ages.map { a in Shortcut("\(a)", "Jump to age \(a)") { g.devJump(a, safe: safe) } }), .extra(AnyView(entry)),
            .note("Events on the way are answered with the first available choice."), .sub("Events"), .chips([Shortcut("Dismiss event") { g.devClearEvent() }])])
    }
    private var statsGroup: DevGroup {
        let g = store.game, levels = [("lo", "low"), ("mid", "average"), ("hi", "high")]
        var P: [DevPart] = [.chips([Shortcut("Max stats") { g.devMaxStats() }]), .sub("Set one stat")]
        P.append(.note(Game.devStats.map { "\($0.name) \(g.statNow($0.key))" }.joined(separator: " · ")))
        var one: [Shortcut] = []
        for x in Game.devStats { for l in levels { one.append(Shortcut("\(x.name) \(l.1)") { g.devStat(x.key, l.0) }) } }
        P.append(.chips(one))
        var all = levels.map { l in Shortcut("All \(l.1)") { g.devStat("all", l.0) } }
        all.append(Shortcut(store.c.statDev != nil ? "Let stats move again" : "Hold stats every year") { g.devHold() })
        all.append(Shortcut("New classmates or coworkers") { g.devCrowd() })
        P.append(.chips(all))
        P.append(.sub("Stat prompts"))
        P.append(.chips([Shortcut("Show one that fits me") { g.devStatEvent("fit") }]))
        P.append(.list("Pick a stat prompt", g.devStatEvents.map { e in Shortcut("\(e.title ?? e.id) (\(e.minAge)–\(e.maxAge))", "Show prompt: \(e.title ?? e.id)") { g.devStatEvent(e.id) } }))
        P.append(.sub("Skills and learning"))
        P.append(.note("Skill gains at \(g.c.age): \(Int((g.learnMul() * 100).rounded()))% (\(g.learnWord))"))
        P.append(.chips([Shortcut("All skills to 0") { g.devSkills(0) }, Shortcut("All skills to 50") { g.devSkills(50) }, Shortcut("Classes back this year") { g.devClasses() }]))
        return DevGroup(id: "stats", title: "Stats & skills", parts: P)
    }
    private var schoolGroup: DevGroup {
        let g = store.game
        var L = [Shortcut("Diploma") { g.devDiploma() }, Shortcut("Business degree") { g.devDegree("biz") }, Shortcut("MBA") { g.devDegree("mba") }]
        if let f = g.devField { L.append(Shortcut("Degree in \(f)") { g.devDegree("field") }) }
        L.append(Shortcut("Remove degrees") { g.devDegree("none") })
        L.append(Shortcut("Driver's license") { g.devLicense() })
        L.append(Shortcut("Clear criminal record") { g.devClearRecord() })
        return DevGroup(id: "school", title: "School, papers & record", parts: [.note("Degrees: \(g.devDegrees)"), .chips(L),
                     .why(store.c.biz == nil ? "A degree in your company's field appears once you run a business." : "")])
    }
    private var bizGroup: DevGroup {
        let g = store.game, b = store.c.biz
        var P: [DevPart] = [.why(dead.isEmpty && store.c.age < 18 ? "You need to be 18 to open a business. Jump ahead under Age & events." : dead)]
        P.append(.note(b.map { "\($0.name) · \(g.bizInd($0.ind).name) · know-how \(g.bizKnow(g.bizInd($0.ind)))/100" } ?? "No company yet"))
        P.append(.sub("Open a business, free"))
        let kinds = g.bizSectorList, all = g.bizIndustries
        let filter = Picker("Kind of business", selection: $sect) {
            Text("All \(all.count) types").tag("")
            ForEach(kinds) { k in Text(k.name).tag(k.id) }
        }.tint(Theme.text)
        P.append(.extra(AnyView(filter)))
        let inds = all.filter { sect.isEmpty || $0.sect == sect }.sorted { $0.name < $1.name }
        P.append(.list("Business type", inds.map { i in Shortcut(i.name, "Open \(i.name)") { g.devBizOpen(i.id) } }))
        if let b {
            P.append(.sub("Your company"))
            P.append(.chips([Shortcut("Fill company bank") { g.devBizCash() }, Shortcut("Max company bars") { g.devMaxBiz() }, Shortcut("Next event") { g.devBizEvent("next") }]))
            P.append(.list("Business event", g.devBizList.map { x in Shortcut(x.1, "Show event: \(x.1)") { g.devBizEvent(x.0) } }))
            if !g.devBizPlays.isEmpty { P.append(.sub("\(g.bizInd(b.ind).name) only")); P.append(.chips(g.devBizPlays.map { x in Shortcut(x.1) { g.devBizPlay(x.0) } })) }
            if !g.devBizSites.isEmpty { P.append(.sub("Locations and online")); P.append(.chips(g.devBizSites.map { x in Shortcut(x.1) { g.devBizSite(x.0) } })) }
            if g.coBuys(b) {
                P.append(.sub("Rivals and takeovers"))
                P.append(.chips([Shortcut("Money for a takeover") { g.devBizCo("cash") }, Shortcut("Own a rival") { g.devBizCo("own") }, Shortcut("Hold 30% of one") { g.devBizCo("half") }]))
            }
            if !g.devFoods.isEmpty { P.append(.sub("Food supplier")); P.append(.chips(g.devFoods.map { x in Shortcut(x.1) { g.devBizFood(x.0) } })) }
        } else { P.append(.why("Open a business to get its bank, event and industry shortcuts.")) }
        return DevGroup(id: "biz", title: "Business", parts: P)
    }
    private var investGroup: DevGroup {
        let g = store.game
        return DevGroup(id: "inv", title: "Investments", parts: [.why(store.c.age < 18 ? "Investments need age 18." : ""), .note(g.devInvLine), .chips(Game.devInvs.map { x in Shortcut(x.1) { g.devInv(x.0) } })])
    }
    private var actingGroup: DevGroup {
        let g = store.game, a = store.c.age
        var P: [DevPart] = [.note("Acting skill: \(store.c.actor?.skill ?? 0)/100")]
        P.append(.chips([Shortcut("Max acting skill") { g.devActorSkill() }, Shortcut("Franchise offer") { g.devSaga() }, Shortcut("Child actor event") { g.devChildActor() }]))
        P.append(.why(a < 18 ? "A franchise offer needs age 18." : ""))
        P.append(.why(a < 6 || a > 8 ? "The child actor event needs ages 6 to 8 and a living parent." : ""))
        P.append(.sub("Casting bars"))
        var bars = [Shortcut("Max all") { g.devCastBar("all") }, Shortcut("Zero all") { g.devCastBar("none") }]
        bars += Game.devBars.map { b in Shortcut(b.1) { g.devCastBar(b.0) } }
        P.append(.chips(bars))
        return DevGroup(id: "acting", title: "Acting", parts: P)
    }
    private var directorGroup: DevGroup {
        let g = store.game
        return DevGroup(id: "director", title: "Movie director", parts: [.chips([Shortcut("Max director bars") { g.devMaxDir() }]), .note("Also adds three past films, so every script is open.")])
    }
    private var militaryGroup: DevGroup {
        let g = store.game, c = store.c
        let why = c.prison != nil ? "Military shortcuts don't work from prison." : c.age < 17 ? "Jump to age 18 first." : ""
        var line = "Not serving"
        if let j = c.job, g.isMil(j) { line = "\(g.milBranch(j).n) · \(g.jobTitle(j)) · \(c.mil?.tours ?? 0) deployments" }
        var join: [Shortcut] = Game.milIds.map { id in
            let title = Game.milNames[id]?.0 ?? id
            return Shortcut(title, "Join: \(title)") { g.devMil("join|\(id)") }
        }
        join += [("Promote me", "promote"), ("Start a deployment", "deploy"), ("Clear the minefield", "win"), ("Hit a mine: wounded", "hurt"), ("Hit a mine: discharged", "discharge"), ("Hit a mine: killed", "die")].map { x in
            Shortcut(x.0) { g.devMil(x.1) }
        }
        return DevGroup(id: "mil", title: "Military", parts: [.why(why), .note(line), .chips(join)])
    }
    private var judgeGroup: DevGroup {
        let g = store.game, c = store.c
        var why = ""
        if c.prison != nil { why = "Judge shortcuts don't work from prison." }
        else if c.age < 18 { why = "Judge shortcuts need an adult. Jump to age 30 first." }
        else if !g.onBench { why = "Take a seat first. Bars, cases and court events need one." }
        else if g.judRank > 1 { why = "Cases and hearings are only for local and trial judges." }
        var P: [DevPart] = [.why(why)]
        P.append(.note(c.jud.map { "\(g.onBench ? g.jobTitle(c.job!) : "Not on the bench") · knowledge \($0.know) · reputation \($0.rep) · trust \($0.trust)" } ?? "Not started"))
        var L = [Shortcut("Law degree and bar") { g.devJudge("papers") }]
        for r in 0..<4 { L.append(Shortcut(g.judSeatName(r)) { g.devJudge("seat|\(r)") }) }
        let more = [("max", "Max judge bars"), ("docket", "New docket"), ("hears", "Every kind of hearing"), ("term", "End my term"), ("back|appeal", "An appeal comes back"), ("back|truth", "The truth comes out"), ("back|dissent", "My dissent wins"), ("board", "Conduct board")]
        L += more.map { x in Shortcut(x.1) { g.devJudge(x.0) } }
        P.append(.chips(L))
        P.append(.list("Add a case", g.devCases.map { x in Shortcut(x.1, "Add case: \(x.1)") { g.devJudge("case|" + x.0) } }))
        P.append(.list("Test of character", g.devTests.enumerated().map { x in Shortcut(x.element, "Send test: \(x.element)") { g.devJudge("test|\(x.offset)") } }))
        return DevGroup(id: "judge", title: "Judge", parts: P)
    }
    private var fameGroup: DevGroup {
        let g = store.game, c = store.c
        var P: [DevPart] = [.note("Fame: \(g.fameWord) (\(g.fame)/100)\(c.fameDev != nil ? " · forced" : "")")]
        var L = [("Unknown", 0), ("Famous", 55), ("Very famous", 75), ("Superstar", 95)].map { x in Shortcut(x.0, "Fame: \(x.0)") { g.devFame(x.1) } }
        L.append(Shortcut("Real fame", "Fame: Real fame") { g.devFame(nil) })
        L.append(Shortcut("Fame event now") { g.devFameEvent() })
        P.append(.chips(L))
        P.append(.why(g.fame < 30 ? "A fame event needs fame 30 or more. Set fame first." : ""))
        P.append(.sub("Social media potential"))
        P.append(.note("Now: \(c.social.tier.flatMap { Game.socTiers[$0]?.name } ?? "Not rolled yet")\(c.social.broke == true ? " · big break used" : "")"))
        var S = Game.socTierOrder.map { k in Shortcut(Game.socTiers[k]!.name, "Potential: \(Game.socTiers[k]!.name)") { g.devSocTier(k) } }
        S.append(Shortcut("Blow up next post") { g.devSocBreak() })
        P.append(.chips(S))
        return DevGroup(id: "fame", title: "Fame & social media", parts: P)
    }
    private var achGroup: DevGroup {
        let g = store.game, L = g.achList
        let some = [("next", "Earn the next one"), ("three", "Earn 3 at once"), ("all", "Earn all")].map { x in Shortcut(x.1) { g.devAch(x.0) } } + [Shortcut("Clear all") { g.devAchClear() }]
        return DevGroup(id: "ach", title: "Achievements", parts: [.chips(some), .list("Earn one", L.map { a in Shortcut(a.name, "Earn: \(a.name)") { g.devAch(a.id) } })])
    }
    private var groups: [DevGroup] {
        var L = [moneyGroup, ageGroup, statsGroup, schoolGroup, bizGroup]
        L += [investGroup, actingGroup, directorGroup, judgeGroup, militaryGroup, fameGroup, achGroup]
        return L
    }
    /// Every button and list choice in the console, plus all business types, as one flat list.
    private func found(_ G: [DevGroup], _ words: [Substring]) -> [(String, Shortcut)] {
        var out: [(String, Shortcut)] = []
        let g = store.game
        func look(_ group: String, _ sub: String, _ x: Shortcut) {
            let t = (group + " " + sub + " " + x.words).lowercased()
            if words.allSatisfy({ t.contains($0) }) { out.append((group, x)) }
        }
        for q in G {
            var sub = ""
            for p in q.parts {
                switch p {
                case .sub(let t): sub = t
                case .chips(let L): for x in L { look(q.title, sub, x) }
                case .list(_, let L): if !(q.id == "biz" && sub == "Open a business, free") { for x in L { look(q.title, sub, x) } }
                default: break
                }
            }
            if q.id == "biz" { for i in g.bizIndustries { look(q.title, g.bizSect(i.id).name, Shortcut("Open \(i.name)") { g.devBizOpen(i.id) }) } }
        }
        return out
    }
    @ViewBuilder private func results(_ G: [DevGroup], _ words: [Substring]) -> some View {
        let hits = found(G, words)
        ForEach(Array(hits.prefix(40).enumerated()), id: \.offset) { x in
            Button { go(x.element.1.run) } label: {
                VStack(alignment: .leading, spacing: 2) {
                    Text(x.element.1.words).font(Theme.font(14, .semibold)).foregroundStyle(Theme.text)
                    Text(x.element.0).font(Theme.font(11)).foregroundStyle(Theme.muted)
                }.frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, 12).padding(.vertical, 8).background(Theme.panel, in: RoundedRectangle(cornerRadius: 8))
            }.buttonStyle(.plain)
        }
        if hits.count > 40 { note("Showing 40 of \(hits.count). Type more to narrow it down.") } else if hits.isEmpty { note("No shortcut matches that.") }
    }
    @ViewBuilder private func drawer(_ q: DevGroup) -> some View {
        Button { store.devSection = store.devSection == q.id ? "" : q.id } label: {
            HStack {
                Text(q.title).font(Theme.font(15, .bold)).foregroundStyle(Theme.text)
                Spacer()
                Image(systemName: store.devSection == q.id ? "chevron.down" : "chevron.right").foregroundStyle(Theme.muted)
            }.padding(.horizontal, 12).padding(.vertical, 11).background(Theme.panel, in: RoundedRectangle(cornerRadius: 10))
        }.buttonStyle(.plain)
        if store.devSection == q.id {
            VStack(alignment: .leading, spacing: 10) { ForEach(q.parts.indices, id: \.self) { i in show(q.parts[i]) } }.padding(.horizontal, 4).padding(.bottom, 6)
        }
    }

    var body: some View {
        let _ = store.rev
        let g = store.game
        let words = store.devQuery.lowercased().split(separator: " ")
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text("Developer console").font(Theme.font(20, .bold)).foregroundStyle(Theme.text)
                Spacer()
                Button { open = false } label: { Image(systemName: "xmark").foregroundStyle(Theme.text) }
            }
            note("\(g.c.first) \(g.c.last) · age \(g.c.age) · \(Fmt.money(g.c.money))\(g.c.alive ? "" : " · deceased")")
            TextField("Search shortcuts", text: Binding(get: { store.devQuery }, set: { store.devQuery = $0 })).textFieldStyle(.roundedBorder).autocorrectionDisabled()
            if !status.isEmpty { note(status, Theme.green) }
            ScrollView {
                VStack(alignment: .leading, spacing: 8) {
                    if words.isEmpty { ForEach(groups, id: \.id) { q in drawer(q) } } else { results(groups, words) }
                }.padding(.bottom, 16)
            }
        }
        .padding(.horizontal, 16).padding(.top, 16)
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
