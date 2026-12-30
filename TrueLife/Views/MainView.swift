import SwiftUI

struct MainView: View {
    @Environment(GameStore.self) private var store
    @State private var path: [Route] = []

    var body: some View {
        let _ = store.rev
        NavigationStack(path: $path) {
            VStack(spacing: 0) {
                TopBar { path.append(.menu) }
                Header(onTap: { path.append(.me) })
                LifeLog()
                if let t = store.toast { Toast(text: t).transition(.move(edge: .bottom).combined(with: .opacity)) }
                StatsPanel().environment(\.barsHeld, store.popupKey != nil || !path.isEmpty)
                BottomBar(path: $path)
            }
            .animation(.easeOut(duration: 0.3), value: store.toast)
            .background(Theme.background.ignoresSafeArea())
            .navigationBarHidden(true)
            .navigationDestination(for: Route.self) { Screens.destination($0) }
            .onChange(of: store.rev) { _, _ in
                if let r = store.navRequest { store.navRequest = nil; path.append(r) }
            }
            .onChange(of: store.homeTick) { _, _ in path = [] }
            .onChange(of: path) { _, p in if p.isEmpty { store.menuOverGrave = false }; store.pagesOpen = !p.isEmpty; store.statNet() }
            .onChange(of: store.popupKey) { _, _ in store.statNet() }
            .onAppear { store.pagesOpen = !path.isEmpty; store.statNet() }
        }
        .tint(Theme.yellow)
        .environment(\.barsHeld, store.popupKey != nil)
        .overlay(alignment: .leading) {
            if store.devOpen {
                HStack(spacing: 0) {
                    DevConsole(open: Binding(get: { store.devOpen }, set: { store.devOpen = $0 })).transition(.move(edge: .leading))
                    Color.black.opacity(0.35).onTapGesture { store.devOpen = false }
                }.ignoresSafeArea()
            }
        }
        .overlay(alignment: .leading) {
            if !store.devOpen {
                Button { withAnimation { store.devOpen = true } } label: {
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
    /// A fortune in a currency with big numbers is drawn smaller, so your name stays readable.
    private func bankSize(_ v: Int) -> CGFloat { let local = abs(Double(v) * Pr.fx); return local >= 1e9 ? 15 : local >= 1e7 ? 18 : 22 }
    var body: some View {
        let _ = store.rev
        let c = store.c, g = store.game
        Button(action: onTap) {
            HStack(spacing: 12) {
                LifePortrait(PortraitIdentity(c), 48)
                VStack(alignment: .leading, spacing: 0) {
                    Text("\(g.flag(c.country)) \(c.first) \(c.last)").font(Theme.font(20, .bold)).foregroundStyle(Theme.text)
                    Text("\(c.country) · Age \(c.age) · \(g.occupation)").font(Theme.font(13)).foregroundStyle(Theme.muted)
                }
                Spacer()
                VStack(alignment: .trailing, spacing: 0) {
                    Text(Fmt.money(c.money)).font(Theme.font(bankSize(c.money), .heavy)).minimumScaleFactor(0.6).lineLimit(1).foregroundStyle(c.money < 0 ? Theme.coral : Theme.green)
                    Text(g.wealthTier).font(Theme.font(12)).foregroundStyle(Theme.muted)
                }
            }.padding(.horizontal, 16).padding(.vertical, 10).background(Theme.panel)
        }.buttonStyle(.plain)
    }
}

struct LogEntryRow: View {
    @Environment(GameStore.self) private var store
    let e: LogEntry
    @State private var open = false
    var body: some View {
        let parts = (e.detail ?? "").components(separatedBy: "\u{1}")
        let big = store.settings.bigText, small: CGFloat = big ? 15 : 11
        VStack(alignment: .leading, spacing: 2) {
            Text(e.text).font(Theme.font(big ? 18 : 14)).foregroundStyle(Theme.text)
            if let d = parts.first, !d.isEmpty { Text(d).font(Theme.font(small)).foregroundStyle(Theme.muted) }
            if parts.count > 1 {
                Button(open ? "Hide details" : "Show all \(parts[1].split(separator: "\n").count) actions") { open.toggle() }
                    .font(Theme.font(12, .semibold)).foregroundStyle(Theme.coral).buttonStyle(.plain)
                if open { Text(parts[1]).font(Theme.font(small)).foregroundStyle(Theme.muted) }
            }
        }
        .padding(.leading, 10).overlay(alignment: .leading) { Rectangle().fill(Theme.divider).frame(width: 3) }
    }
}

struct LifeLog: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let log = store.game.s.log
        ScrollViewReader { proxy in
            ScrollView {
                LazyVStack(alignment: .leading, spacing: 6) {
                    ForEach(log) { y in
                        if !y.e.isEmpty {
                            Text("Age \(y.age)").font(Theme.font(store.settings.bigText ? 20 : 16, .heavy)).foregroundStyle(Theme.coral).padding(.top, 8)
                            ForEach(y.e) { e in
                                LogEntryRow(e: e).transition(.opacity.combined(with: .offset(y: 14)))
                            }
                        }
                    }
                    Color.clear.frame(height: 1).id("end")
                }.padding(.horizontal, 16).padding(.bottom, 8)
                    .animation(Motion.calm ? nil : Motion.ease(Motion.log), value: store.rev)
            }
            .onChange(of: store.rev) { _, _ in withAnimation { proxy.scrollTo("end", anchor: .bottom) } }
            .onAppear { proxy.scrollTo("end", anchor: .bottom) }
        }
    }
}

struct StatsPanel: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let c = store.c
        VStack(spacing: 6) {
            StatBarRow(label: "Health", value: c.st.health, delta: store.statDelta["Health"], deltaColumn: true)
            StatBarRow(label: "Mood", value: c.st.mood, delta: store.statDelta["Mood"], deltaColumn: true)
            StatBarRow(label: "Smarts", value: c.st.smarts, delta: store.statDelta["Smarts"], deltaColumn: true)
            StatBarRow(label: "Charm", value: c.st.charm, delta: store.statDelta["Charm"], deltaColumn: true)
            StatBarRow(label: "Fitness", value: c.fit, delta: store.statDelta["Fitness"], deltaColumn: true)
            if store.game.fame > 0 { StatBarRow(label: "Fame", value: store.game.fame, color: Theme.yellow, delta: store.statDelta["Fame"], deltaColumn: true) }
        }.padding(.horizontal, 16).padding(.vertical, 10).background(Theme.statsBackground)
    }
}

struct BottomBar: View {
    @Environment(GameStore.self) private var store
    @Binding var path: [Route]
    var body: some View {
        let _ = store.rev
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
                if store.canUndo && store.c.alive && store.settings.undoButton {
                    Button { store.openBack() } label: {
                        VStack(spacing: -1) {
                            Image(systemName: "minus").font(.system(size: 15, weight: .heavy))
                            Text("Age").font(Theme.font(10, .heavy))
                        }.foregroundStyle(.white).frame(width: 40, height: 40)
                            .background(Color(hex: 0xD62F3A), in: Circle())
                            .overlay(Circle().stroke(Theme.panel, lineWidth: 3))
                            .shadow(color: .black.opacity(0.4), radius: 4)
                    }.buttonStyle(.plain).accessibilityLabel("Turn back the clock").offset(x: 44, y: 32)
                }
            }
            tab("Relationships", "heart.fill", .people)
            tab("Activities", "ellipsis.circle.fill", .activities)
        }.padding(.horizontal, 6).padding(.top, 6).padding(.bottom, 4).background(Theme.panel)
        // Going to prison closes any open Occupation, Assets or Relationships page.
        .onChange(of: jailed) { _, j in if j, let r = path.first, [Route.work, .assets, .people].contains(r) { path = [] } }
    }
    private var jailed: Bool { store.c.prison != nil && store.c.alive }
    /// In prison, Occupation, Assets and Relationships lock and read "Inmate"; Activities becomes "Prison".
    func tab(_ name: String, _ symbol: String, _ r: Route) -> some View {
        let locked = jailed && [Route.work, .assets, .people].contains(r), cell = jailed && r == .activities
        return Button {
            if locked, let pr = store.c.prison {
                store.modal = Modal(kicker: "Inmate", title: "You're in prison",
                                    body: "Your \(name.lowercased()) will have to wait until you're out. \(pr.left >= 60 ? "You're serving life." : "\(pr.left) year\(pr.left == 1 ? "" : "s") left.") Everything you can do inside is under Prison.",
                                    tone: "no", art: "handcuffs")
            } else { path.append(r) }
        } label: {
            VStack(spacing: 3) {
                Image(systemName: symbol).font(.system(size: 20))
                    .overlay(alignment: .topTrailing) { if locked { Image(systemName: "lock.fill").font(.system(size: 9, weight: .bold)).offset(x: 9, y: -4) } }
                Text(locked ? "Inmate" : cell ? "Prison" : name).font(Theme.font(10, .semibold))
            }
            .foregroundStyle(cell ? Theme.coral : Theme.muted).opacity(locked ? 0.42 : 1).frame(maxWidth: .infinity)
        }.buttonStyle(.plain)
        .accessibilityLabel(locked ? "\(name), locked while you're in prison" : cell ? "Prison" : name)
    }
}

struct DeathView: View {
    @Environment(GameStore.self) private var store
    @State private var picking = false
    var body: some View {
        let _ = store.rev
        let c = store.c, g = store.game, tomb = store.graveSeen != store.graveKey
        ZStack {
            Theme.background.opacity(0.98).ignoresSafeArea()
            if tomb { TombView { withAnimation(.easeOut(duration: 0.25)) { store.graveSeen = store.graveKey } }.transition(.opacity) } else {
            ScrollView {
                if picking { heirPicker(g) } else {
                    VStack(spacing: 14) {
                        stone(c, g)
                        card("Their life") { Text(g.lifeSummary()).font(Theme.font(15)).foregroundStyle(Theme.text) }
                        let acc = g.lifeAccomplishments()
                        if !acc.isEmpty { card("Accomplishments") { ForEach(acc, id: \.self) { Text("★ \($0)").font(Theme.font(15)).foregroundStyle(Theme.text) } } }
                        let won = g.achHere
                        if !won.isEmpty { card("Achievements earned") { ForEach(won) { a in HStack(spacing: 8) { if let ui = ArtImage.image(a.art) { Image(uiImage: ui).resizable().scaledToFit().frame(width: 24, height: 24) }; Text(a.name).font(Theme.font(15)).foregroundStyle(Theme.text) } } } }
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
                            card("Family line") { ForEach(Array(tree.enumerated()), id: \.offset) { _, t in HStack(spacing: 10) { LifePortrait(PortraitIdentity(t), 38); line("\(Game.genOrd(t.gen)) · \(t.first) \(t.last)", "\(t.age) yrs · \(Fmt.money(t.net))") } } }
                        }
                        Button { picking = true } label: {
                            Text(kids.isEmpty ? "Continue as a Child" : "Continue as a Child (\(kids.count))").font(Theme.font(17, .bold)).foregroundStyle(.white)
                                .frame(maxWidth: .infinity, minHeight: 48).background(Theme.coral, in: RoundedRectangle(cornerRadius: 12))
                        }.buttonStyle(.plain).disabled(kids.isEmpty).opacity(kids.isEmpty ? 0.4 : 1)
                        if kids.isEmpty { Text("No living children to continue as.").font(Theme.font(13)).foregroundStyle(Theme.muted) }
                        BlueButton(text: "Start a New Life") { store.quickLife() }
                        BlueButton(text: "Main Menu") { store.openMenuFromGrave() }
                        if store.canUndo { BlueButton(text: "Turn Back the Clock") { store.openBack() } }
                    }.padding(20)
                }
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
                Row(portrait: PortraitIdentity(k), icon: "baby", title: "\(k.first) \(k.last)", sub: "\(g.relLabel(k)) · age \(k.age) · " + (sh.assets ? "Inherits \(Fmt.money(sh.cash))\(homes > 0 ? " + \(homes) home\(homes == 1 ? "" : "s")" : "")" : "Inherits nothing (not in the will)"), nav: true) { picking = false; store.continueAs(k.id) }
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

/// The headstone shown first when you die: a badge sash, five facts, the obituary, grass at the foot, then Continue.
struct TombView: View {
    @Environment(GameStore.self) private var store
    var onContinue: () -> Void
    var body: some View {
        let _ = store.rev
        let g = store.game, c = store.c, small = UIScreen.main.bounds.height <= 740
        ScrollView {
            VStack(spacing: 14) {
                VStack(spacing: small ? 4 : 6) {
                    TombCandle().frame(width: small ? 40 : 54, height: small ? 46 : 62).padding(.top, small ? 0 : 6)
                    LifePortrait(PortraitIdentity(c), 54)
                    Text("\(c.first) \(c.last)".uppercased()).font(Theme.font(28, .black)).tracking(1.5).foregroundStyle(Color(hex: 0xF4F4F0))
                        .multilineTextAlignment(.center).shadow(color: Color(hex: 0x4A4F50), radius: 0, y: 2)
                    Text("AGED \(c.age) YEAR\(c.age == 1 ? "" : "S")").font(Theme.font(16, .black)).tracking(1.6).foregroundStyle(Color(hex: 0xEDEDE8)).shadow(color: Color(hex: 0x4A4F50), radius: 0, y: 2)
                    VStack(alignment: .leading, spacing: 3) {
                        ForEach(g.graveFacts, id: \.0) { f in (Text("\(f.0): ").bold() + Text(f.1)).font(Theme.font(15)).foregroundStyle(Color(hex: 0xF6F6F2)) }
                    }.frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, 18).padding(.top, 6)
                    ForEach(g.obituary(), id: \.self) { t in
                        Text(t).font(Theme.font(15)).foregroundStyle(Color(hex: 0xE7E9E6)).multilineTextAlignment(.center).padding(.top, 4)
                    }
                    TombGrass().frame(height: small ? 38 : 52).padding(.horizontal, -22).padding(.top, 10)
                }
                .padding(.horizontal, 22).padding(.top, small ? 14 : 26)
                .frame(maxWidth: 360)
                .background(LinearGradient(colors: [Color(hex: 0x9AA0A0), Color(hex: 0x7E8586), Color(hex: 0x6C7374)], startPoint: .top, endPoint: .bottom))
                .overlay(alignment: .topLeading) { if let b = g.graveBadge { TombSash(badge: b) } }
                .clipShape(TombShape())
                .shadow(color: .black.opacity(0.5), radius: 14, y: 8)
                if !g.actorCareerFacts.isEmpty {
                    SectionTitle("Acting career")
                    ForEach(g.actorCareerFacts,id:\.0) { f in Note(f.0+": "+f.1) }
                }
                if !g.dirFacts.isEmpty {
                    SectionTitle("Directing career")
                    ForEach(g.dirFacts, id: \.0) { f in Note(f.0 + ": " + f.1) }
                }
                if !g.judFacts.isEmpty {
                    SectionTitle("On the bench")
                    ForEach(g.judFacts, id: \.0) { f in Note(f.0 + ": " + f.1) }
                }
            }.padding(20).frame(maxWidth: .infinity)
        }
        // Continue stays on screen; a long obituary or career scrolls behind it.
        .safeAreaInset(edge: .bottom, spacing: 0) {
            VStack(spacing: 8) {
                Button(action: onContinue) {
                    Text("Continue").font(Theme.font(21, .black)).foregroundStyle(.white).frame(maxWidth: 360, minHeight: 54)
                        .background(LinearGradient(colors: [Color(hex: 0x2FB24B), Color(hex: 0x1E9638)], startPoint: .top, endPoint: .bottom), in: Capsule())
                        .overlay(Capsule().stroke(.white, lineWidth: 4)).overlay(Capsule().stroke(Color(hex: 0x1E9638), lineWidth: 3).padding(-3))
                }.buttonStyle(.plain)
                if store.canUndo {
                    Button { store.openBack() } label: { Text("Turn back the clock").font(Theme.font(16, .bold)).underline().foregroundStyle(Color(hex: 0xF6D24A)) }.buttonStyle(.plain)
                }
            }.padding(.horizontal, 24).padding(.top, 16).padding(.bottom, 8).frame(maxWidth: .infinity)
                .background(LinearGradient(stops: [.init(color: Theme.background.opacity(0), location: 0), .init(color: Theme.background, location: 0.14)], startPoint: .top, endPoint: .bottom).ignoresSafeArea())
        }
    }
}

/// Headstone outline: a rough, uneven top edge and slightly rounded bottom corners.
struct TombShape: Shape {
    func path(in r: CGRect) -> Path {
        let pts: [(CGFloat, CGFloat)] = [(0, 0.09), (0.06, 0.04), (0.14, 0.024), (0.24, 0.006), (0.38, 0), (0.5, 0.008), (0.63, 0), (0.77, 0.01), (0.88, 0.03), (0.95, 0.055), (1, 0.09)]
        let topH = min(r.height, 560)
        var p = Path()
        p.move(to: CGPoint(x: r.minX, y: r.minY + pts[0].1 * topH))
        for q in pts.dropFirst() { p.addLine(to: CGPoint(x: r.minX + q.0 * r.width, y: r.minY + q.1 * topH)) }
        p.addLine(to: CGPoint(x: r.maxX, y: r.maxY - 10)); p.addQuadCurve(to: CGPoint(x: r.maxX - 10, y: r.maxY), control: CGPoint(x: r.maxX, y: r.maxY))
        p.addLine(to: CGPoint(x: r.minX + 10, y: r.maxY)); p.addQuadCurve(to: CGPoint(x: r.minX, y: r.maxY - 10), control: CGPoint(x: r.minX, y: r.maxY))
        p.closeSubpath()
        return p
    }
}

/// The diagonal badge across the stone's top-left corner (Famous, Millionaire, Inmate…).
struct TombSash: View {
    var badge: GraveBadge
    var body: some View {
        HStack(spacing: 6) {
            Image(systemName: Row.symbol(badge.icon)).font(.system(size: 14, weight: .bold))
            Text(badge.name).font(Theme.font(17, .black)).italic()
        }
        .foregroundStyle(.white).shadow(color: .black.opacity(0.35), radius: 0, y: 2)
        .frame(width: 230).padding(.vertical, 7)
        .background(Color(hex: badge.color))
        .overlay(alignment: .top) { Rectangle().fill(.white.opacity(0.33)).frame(height: 3) }
        .overlay(alignment: .bottom) { Rectangle().fill(.black.opacity(0.2)).frame(height: 3) }
        .rotationEffect(.degrees(-40))
        .offset(x: -62, y: 44)
        .shadow(color: .black.opacity(0.4), radius: 5, y: 4)
        .accessibilityLabel(badge.name)
    }
}

/// A lit candle (the emblem at the top of the stone).
struct TombCandle: View {
    var body: some View {
        Canvas { ctx, size in
            let sx = size.width / 64, sy = size.height / 74
            func r(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat) -> CGRect { CGRect(x: x * sx, y: y * sy, width: w * sx, height: h * sy) }
            ctx.fill(Path(ellipseIn: r(17, 5, 30, 34)), with: .color(Color(hex: 0xFFD86B).opacity(0.18)))
            var fl = Path(); fl.move(to: CGPoint(x: 32 * sx, y: 6 * sy))
            fl.addCurve(to: CGPoint(x: 32 * sx, y: 31 * sy), control1: CGPoint(x: 41 * sx, y: 15 * sy), control2: CGPoint(x: 41 * sx, y: 24 * sy))
            fl.addCurve(to: CGPoint(x: 32 * sx, y: 6 * sy), control1: CGPoint(x: 23 * sx, y: 24 * sy), control2: CGPoint(x: 23 * sx, y: 15 * sy))
            ctx.fill(fl, with: .color(Color(hex: 0xF4B942)))
            ctx.fill(Path(ellipseIn: r(29, 15, 6, 13)), with: .color(Color(hex: 0xFFF3C4)))
            ctx.fill(Path(roundedRect: r(25, 31, 14, 32), cornerRadius: 3 * sx), with: .color(Color(hex: 0xEDE7D9)))
            ctx.fill(Path(r(31.2, 27, 1.6, 5)), with: .color(Color(hex: 0x3A3A3A)))
            ctx.fill(Path(roundedRect: r(17, 62, 30, 7), cornerRadius: 3.5 * sx), with: .color(Color(hex: 0xA89F8C)))
        }.accessibilityHidden(true)
    }
}

/// Grass blades and pebbles along the foot of the stone.
struct TombGrass: View {
    var body: some View {
        Canvas { ctx, size in
            let sx = size.width / 340, sy = size.height / 56
            ctx.fill(Path(CGRect(x: 0, y: 44 * sy, width: size.width, height: 12 * sy)), with: .color(Color(hex: 0x6F6A5E)))
            for (x, y, rx, ry) in [(30.0, 47.0, 14.0, 6.0), (92, 49, 10, 5), (170, 47, 16, 6), (236, 49, 11, 5), (300, 47, 13, 6)] {
                ctx.fill(Path(ellipseIn: CGRect(x: (x - rx) * sx, y: (y - ry) * sy, width: 2 * rx * sx, height: 2 * ry * sy)), with: .color(Color(hex: 0x8E8A80)))
            }
            let cols: [UInt32] = [0x5E8B3A, 0x79A845, 0x4E7A30, 0x8DBB52]
            for i in 0..<46 {
                let x = Double(i) * 7.4 + Double(i % 3) * 1.6, h = Double(18 + (i * 37) % 23), lean = Double((i * 53) % 11 - 5)
                var p = Path(); p.move(to: CGPoint(x: x * sx, y: 44 * sy))
                p.addQuadCurve(to: CGPoint(x: (x + lean + 3) * sx, y: (44 - h) * sy), control: CGPoint(x: (x + lean / 2 + 2) * sx, y: (44 - h / 2) * sy))
                p.addQuadCurve(to: CGPoint(x: (x + 6) * sx, y: 44 * sy), control: CGPoint(x: (x + lean / 2 + 4) * sx, y: (44 - h / 2) * sy))
                p.closeSubpath(); ctx.fill(p, with: .color(Color(hex: cols[i % 4])))
            }
        }.accessibilityHidden(true)
    }
}
