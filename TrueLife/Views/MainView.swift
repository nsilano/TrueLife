import SwiftUI

struct MainView: View {
    @Environment(GameStore.self) private var store
    @State private var path: [Route] = []
    @State private var devOpen = false

    var body: some View {
        let _ = store.rev
        NavigationStack(path: $path) {
            VStack(spacing: 0) {
                Header(onTap: { path.append(.me) })
                LifeLog()
                if let t = store.toast { Toast(text: t) }
                StatsPanel()
                BottomBar(path: $path)
            }
            .background(Theme.background.ignoresSafeArea())
            .navigationBarHidden(true)
            .navigationDestination(for: Route.self) { Screens.destination($0) }
            .onChange(of: store.rev) { _, _ in
                if let r = store.navRequest { store.navRequest = nil; path.append(r) }
            }
        }
        .tint(Theme.yellow)
        .overlay(alignment: .leading) {
            if devOpen {
                HStack(spacing: 0) {
                    DevConsole(open: $devOpen).transition(.move(edge: .leading))
                    Color.black.opacity(0.35).onTapGesture { devOpen = false }
                }.ignoresSafeArea()
            }
        }
        .overlay(alignment: .leading) {
            if !devOpen {
                Button { withAnimation { devOpen = true } } label: {
                    Text("DEV").font(Theme.font(11, .bold)).foregroundStyle(Theme.background)
                        .rotationEffect(.degrees(-90)).fixedSize()
                        .frame(width: 22, height: 54).background(Theme.yellow, in: RoundedRectangle(cornerRadius: 6))
                }.offset(y: 120)
            }
        }
    }
}

struct Toast: View {
    @Environment(GameStore.self) private var store
    var text: String
    var body: some View {
        Text(text).font(Theme.font(14, .semibold)).foregroundStyle(Theme.text).multilineTextAlignment(.center)
            .padding(10).frame(maxWidth: .infinity).background(Theme.divider)
            .onTapGesture { store.toast = nil }
            .task(id: text) { try? await Task.sleep(nanoseconds: 3_000_000_000); if store.toast == text { store.toast = nil } }
    }
}

struct Header: View {
    @Environment(GameStore.self) private var store
    var onTap: () -> Void
    var body: some View {
        let c = store.c, g = store.game
        Button(action: onTap) {
            HStack(spacing: 12) {
                Text(g.initials(c.first, c.last)).font(Theme.font(18, .heavy)).foregroundStyle(.white)
                    .frame(width: 48, height: 48).background(Theme.coral, in: Circle())
                VStack(alignment: .leading, spacing: 0) {
                    Text("\(g.flag(c.country)) \(c.first) \(c.last)").font(Theme.font(20, .bold)).foregroundStyle(Theme.text)
                    Text("\(c.country) · Age \(c.age) · \(g.occupation)").font(Theme.font(13)).foregroundStyle(Theme.muted)
                }
                Spacer()
                VStack(alignment: .trailing, spacing: 0) {
                    Text(Fmt.money(c.money)).font(Theme.font(abs(c.money) >= 10_000_000 ? 18 : 22, .heavy)).minimumScaleFactor(0.6).lineLimit(1).foregroundStyle(c.money < 0 ? Theme.coral : Theme.green)
                    Text(g.wealthTier).font(Theme.font(12)).foregroundStyle(Theme.muted)
                }
            }.padding(.horizontal, 16).padding(.vertical, 10).background(Theme.panel)
        }.buttonStyle(.plain)
    }
}

struct LifeLog: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let log = store.game.s.log
        ScrollViewReader { proxy in
            ScrollView {
                LazyVStack(alignment: .leading, spacing: 6) {
                    ForEach(log) { y in
                        if !y.e.isEmpty {
                            Text("Age \(y.age)").font(Theme.font(16, .heavy)).foregroundStyle(Theme.coral).padding(.top, 8)
                            ForEach(y.e) { e in
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(e.text).font(Theme.font(14)).foregroundStyle(Theme.text)
                                    if let d = e.detail, !d.isEmpty { Text(d).font(Theme.font(11)).foregroundStyle(Theme.muted) }
                                }
                                .padding(.leading, 10).overlay(alignment: .leading) { Rectangle().fill(Theme.divider).frame(width: 3) }
                            }
                        }
                    }
                    Color.clear.frame(height: 1).id("end")
                }.padding(.horizontal, 16).padding(.bottom, 8)
            }
            .onChange(of: store.rev) { _, _ in withAnimation { proxy.scrollTo("end", anchor: .bottom) } }
            .onAppear { proxy.scrollTo("end", anchor: .bottom) }
        }
    }
}

struct StatsPanel: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let c = store.c
        VStack(spacing: 6) {
            StatBarRow(label: "Health", value: c.st.health)
            StatBarRow(label: "Mood", value: c.st.mood)
            StatBarRow(label: "Smarts", value: c.st.smarts)
            StatBarRow(label: "Charm", value: c.st.charm)
            StatBarRow(label: "Fitness", value: c.fit)
        }.padding(.horizontal, 16).padding(.vertical, 10).background(Theme.statsBackground)
    }
}

struct BottomBar: View {
    @Environment(GameStore.self) private var store
    @Binding var path: [Route]
    var body: some View {
        HStack(alignment: .bottom) {
            tab("Occupation", "briefcase.fill", .work)
            tab("Assets", "dollarsign.circle.fill", .assets)
            Button { store.ageUp() } label: {
                VStack(spacing: 0) {
                    Image(systemName: "plus").font(.system(size: 24, weight: .heavy))
                    Text("AGE").font(Theme.font(12, .heavy))
                }.foregroundStyle(.white).frame(width: 74, height: 74).background(Theme.coral, in: Circle())
                .shadow(color: Theme.coral.opacity(0.5), radius: 10).offset(y: -12)
            }.disabled(store.game.s.pending != nil || !store.c.alive)
            .overlay(alignment: .topLeading) {
                if store.canUndo && store.c.alive {
                    Button { store.undo() } label: {
                        VStack(spacing: -1) {
                            Image(systemName: "minus").font(.system(size: 15, weight: .heavy))
                            Text("Age").font(Theme.font(10, .heavy))
                        }.foregroundStyle(.white).frame(width: 40, height: 40)
                            .background(Color(hex: 0xD62F3A), in: Circle())
                            .overlay(Circle().stroke(Theme.panel, lineWidth: 3))
                            .shadow(color: .black.opacity(0.4), radius: 4)
                    }.buttonStyle(.plain).accessibilityLabel("Undo last year").offset(x: 44, y: 32)
                }
            }
            tab("Relationships", "heart.fill", .people)
            tab("Activities", "ellipsis.circle.fill", .activities)
        }.padding(.horizontal, 6).padding(.top, 6).padding(.bottom, 4).background(Theme.panel)
    }
    func tab(_ name: String, _ symbol: String, _ r: Route) -> some View {
        Button { path.append(r) } label: {
            VStack(spacing: 3) { Image(systemName: symbol).font(.system(size: 20)); Text(name).font(Theme.font(10, .semibold)) }
                .foregroundStyle(Theme.muted).frame(maxWidth: .infinity)
        }.buttonStyle(.plain)
    }
}

struct DeathView: View {
    @Environment(GameStore.self) private var store
    @State private var picking = false
    var body: some View {
        let c = store.c, g = store.game
        ZStack {
            Theme.background.opacity(0.98).ignoresSafeArea()
            ScrollView {
                if picking { heirPicker(g) } else {
                    VStack(spacing: 14) {
                        stone(c, g)
                        card("Their life") { Text(g.lifeSummary()).font(Theme.font(15)).foregroundStyle(Theme.text) }
                        let acc = g.lifeAccomplishments()
                        if !acc.isEmpty { card("Accomplishments") { ForEach(acc, id: \.self) { Text("★ \($0)").font(Theme.font(15)).foregroundStyle(Theme.text) } } }
                        card("Life in numbers") {
                            line("Peak net worth", Fmt.money(g.s.peakNet)); line("Occupation", c.retired ? "Retired" : c.job.map { g.jobTitle($0) } ?? "None")
                            line("Education", g.eduSummary); line("Children", "\(c.people.filter { $0.rel == "child" }.count)")
                            line("Friends made", "\(g.s.friendsMade)"); line("Jobs held", "\(g.s.jobsHeld)")
                            if c.record > 0 { line("Criminal record", "\(c.record)") }
                            if g.s.yearsInPrison > 0 { line("Years in prison", "\(g.s.yearsInPrison)") }
                        }
                        let kids = g.heirKids
                        if !kids.isEmpty {
                            let P = g.estatePlan()
                            card("Estate") {
                                line("Estate value", Fmt.money(P.gross)); line("Estate tax", P.tax > 0 ? Fmt.money(P.tax) : "None")
                                line("Left to heirs", Fmt.money(P.cash + P.kept.reduce(0) { $0 + max(0, $1.v) }))
                                Text(g.estateWord + ".").font(Theme.font(13)).foregroundStyle(Theme.muted)
                            }
                        }
                        if let tree = g.s.tree, !tree.isEmpty {
                            card("Family line") { ForEach(Array(tree.enumerated()), id: \.offset) { _, t in line("\(Game.genOrd(t.gen)) · \(t.first) \(t.last)", "\(t.age) yrs · \(Fmt.money(t.net))") } }
                        }
                        Button { picking = true } label: {
                            Text(kids.isEmpty ? "Continue as a Child" : "Continue as a Child (\(kids.count))").font(Theme.font(17, .bold)).foregroundStyle(.white)
                                .frame(maxWidth: .infinity, minHeight: 48).background(Theme.coral, in: RoundedRectangle(cornerRadius: 12))
                        }.buttonStyle(.plain).disabled(kids.isEmpty).opacity(kids.isEmpty ? 0.4 : 1)
                        if kids.isEmpty { Text("No living children to continue as.").font(Theme.font(13)).foregroundStyle(Theme.muted) }
                        BlueButton(text: "Start a New Life") { store.quickLife() }
                        BlueButton(text: "Main Menu") { store.startOver() }
                        if store.canUndo { BlueButton(text: store.undoCount > 1 ? "Undo last year (\(store.undoCount))" : "Undo last year") { store.undo() } }
                    }.padding(20)
                }
            }
        }
    }
    private func stone(_ c: Character, _ g: Game) -> some View {
        VStack(spacing: 6) {
            Text("REST IN PEACE").font(Theme.font(13, .bold)).foregroundStyle(Color(hex: 0xDCE2EC)).tracking(1)
            Text("\(c.first)\n\(c.last)").font(Theme.font(30, .heavy)).foregroundStyle(Color(hex: 0xEEF1F6)).multilineTextAlignment(.center).shadow(color: .black.opacity(0.4), radius: 0, y: 2)
            Rectangle().fill(Color.white.opacity(0.3)).frame(width: 160, height: 2).padding(.vertical, 4)
            Text("Born in \(c.born.isEmpty ? c.city : c.born), \(c.country)").font(Theme.font(14)).foregroundStyle(Color(hex: 0xDDE3EC))
            Text("Lived to \(c.age)\(c.cause.map { " · died of \($0)" } ?? "")").font(Theme.font(14)).foregroundStyle(Color(hex: 0xDDE3EC)).multilineTextAlignment(.center)
            VStack(spacing: 1) {
                Text("NET WORTH").font(Theme.font(11, .bold)).foregroundStyle(Color(hex: 0xC9D0DB))
                Text(Fmt.money(g.netWorth)).font(Theme.font(20, .bold)).foregroundStyle(g.netWorth < 0 ? Theme.coral : Theme.green)
            }.padding(.vertical, 6).padding(.horizontal, 14).background(Color.black.opacity(0.2), in: RoundedRectangle(cornerRadius: 10))
            if (g.s.gen ?? 1) > 1 { Text("\(Game.genOrd(g.s.gen ?? 1).uppercased()) GENERATION").font(Theme.font(12, .bold)).foregroundStyle(Color(hex: 0xC9D0DB)) }
        }
        .padding(.top, 34).padding(.bottom, 26).padding(.horizontal, 22).frame(maxWidth: 320)
        .background(LinearGradient(colors: [Color(hex: 0x6E7787), Color(hex: 0x4B5363), Color(hex: 0x3E4554)], startPoint: .top, endPoint: .bottom),
                    in: UnevenRoundedRectangle(topLeadingRadius: 150, bottomLeadingRadius: 14, bottomTrailingRadius: 14, topTrailingRadius: 150))
        .overlay(UnevenRoundedRectangle(topLeadingRadius: 150, bottomLeadingRadius: 14, bottomTrailingRadius: 14, topTrailingRadius: 150).stroke(Color(hex: 0x8C95A5), lineWidth: 3))
        .shadow(color: Color(hex: 0x2A303B), radius: 0, y: 10).padding(.top, 10).padding(.bottom, 8)
    }
    private func heirPicker(_ g: Game) -> some View {
        let P = g.estatePlan(), kids = g.heirKids
        return VStack(alignment: .leading, spacing: 12) {
            Button { picking = false } label: { Text("‹ Back").font(Theme.font(16, .bold)).foregroundStyle(Theme.muted) }.buttonStyle(.plain)
            Text("THE \(store.c.last.uppercased()) FAMILY").font(Theme.font(12, .bold)).foregroundStyle(Theme.sky)
            Text("Continue as…").font(Theme.font(26, .bold)).foregroundStyle(Theme.text)
            Text(g.estateWord + "." + (P.tax > 0 ? " The estate owes \(Fmt.money(P.tax))." : "") + (g.willHeir.map { " Your will leaves everything to \($0.first)." } ?? (kids.count + store.c.people.filter { $0.rel == "spouse" && $0.alive }.count > 1 ? " Without a will, the cash is split between your spouse and children. The child you continue as keeps the homes, cars and belongings." : "")))
                .font(Theme.font(13)).foregroundStyle(Theme.muted)
            ForEach(kids) { k in
                let sh = g.heirShare(k.id), homes = sh.assets ? P.kept.filter { $0.k == "prop" || $0.k == "home" }.count : 0
                Row(icon: "baby", title: "\(k.first) \(k.last)", sub: "\(g.relLabel(k)) · age \(k.age) · " + (sh.assets ? "Inherits \(Fmt.money(sh.cash))\(homes > 0 ? " + \(homes) home\(homes == 1 ? "" : "s")" : "")" : "Inherits nothing (not in the will)"), nav: true) { picking = false; store.continueAs(k.id) }
            }
        }.padding(20)
    }
    private func card<V: View>(_ t: String, @ViewBuilder _ content: () -> V) -> some View {
        VStack(alignment: .leading, spacing: 8) { Text(t.uppercased()).font(Theme.font(12, .bold)).foregroundStyle(Theme.muted); content() }
            .frame(maxWidth: .infinity, alignment: .leading).padding(16).background(Theme.panel, in: RoundedRectangle(cornerRadius: 16))
    }
    private func line(_ l: String, _ v: String) -> some View {
        HStack { Text(l).foregroundStyle(Theme.muted); Spacer(); Text(v).foregroundStyle(Theme.text).bold() }.font(Theme.font(15))
    }
}
