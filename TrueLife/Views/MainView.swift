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
    var body: some View {
        let c = store.c, g = store.game
        ZStack {
            Theme.background.opacity(0.97).ignoresSafeArea()
            ScrollView {
                VStack(spacing: 14) {
                    Text("RIP").font(Theme.font(48, .heavy)).foregroundStyle(Theme.coral)
                    Text("\(c.first) \(c.last)").font(Theme.font(28, .bold)).foregroundStyle(Theme.text)
                    Text("Died at \(c.age) of \(c.cause ?? "unknown causes")").font(Theme.font(16)).foregroundStyle(Theme.muted).multilineTextAlignment(.center)
                    Note("Born in \(c.born), \(c.country). Final occupation: \(g.occupation).\nNet worth \(Fmt.money(g.netWorth)) · Peak net worth \(Fmt.money(g.s.peakNet))\nFriends made \(g.s.friendsMade) · Jobs held \(g.s.jobsHeld) · Years in prison \(g.s.yearsInPrison)")
                    if store.canUndo { BlueButton(text: store.undoCount > 1 ? "Undo last year (\(store.undoCount))" : "Undo last year") { store.undo() } }
                    BlueButton(text: "Start a new life") { store.startOver() }
                }.padding(24)
            }
        }
    }
}
