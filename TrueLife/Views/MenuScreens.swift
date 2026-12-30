import SwiftUI

/// The slim bar above the header: the menu button and the game's name.
struct TopBar: View {
    var onMenu: () -> Void
    var body: some View {
        ZStack {
            Text("TRUELIFE").font(Theme.font(17, .heavy)).tracking(2.4).foregroundStyle(Theme.sky)
            HStack {
                Button(action: onMenu) {
                    Image(systemName: "line.3.horizontal").font(.system(size: 21, weight: .bold)).foregroundStyle(Theme.text)
                        .frame(width: 56, height: 40).contentShape(Rectangle())
                }.buttonStyle(.plain).accessibilityLabel("Main menu")
                Spacer()
            }
        }.frame(height: 40).background(Color(hex: 0x0A1F3D).ignoresSafeArea(edges: .top))
    }
}

struct MenuScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let saved = store.library.lives.count, past = store.pastLives.count
        Page(title: "Main Menu") {
            SectionTitle("My lives")
            Row(art: Art.menu["menu:new"], title: "New Life", sub: store.c.alive ? "The life you're playing is saved" : "Start over as someone new", nav: true) { store.startOver() }
            NavigationLink(value: Route.lives) { Row(title: "Saved Lives", title2: saved > 0 ? "(\(saved))" : nil, sub: "Pick up a life where you left it", nav: true) }.buttonStyle(.plain)
            NavigationLink(value: Route.pastLives) { Row(art: Art.menu["menu:past"], title: "Past Lives", title2: past > 0 ? "(\(past))" : nil, sub: "Look back at the lives you finished", nav: true) }.buttonStyle(.plain)
            SectionTitle("Game")
            NavigationLink(value: Route.page("achievements")) { Row(art: "award_trophy", title: "Achievements", title2: "(\(store.game.achCount))", sub: "Everything you've earned, in every life", nav: true) }.buttonStyle(.plain)
            NavigationLink(value: Route.settings) { Row(title: "Settings", sub: "Text size, animations and buttons", nav: true) }.buttonStyle(.plain)
        }
    }
}

/// One kept life: face, name and a line about them.
struct LifeRow: View {
    @Environment(GameStore.self) private var store
    var life: LifeInfo
    var sub: String
    var body: some View {
        let _ = store.rev
        HStack(spacing: 12) {
            LifeAvatar(life: life, size: 40)
            VStack(alignment: .leading, spacing: 1) {
                Text("\(store.game.flag(life.country)) \(life.name)").font(Theme.font(16, .semibold)).foregroundStyle(Theme.text)
                Text(sub).font(Theme.font(12)).foregroundStyle(Theme.muted).fixedSize(horizontal: false, vertical: true)
            }
            Spacer(minLength: 4)
            Image(systemName: "chevron.right").font(.system(size: 12, weight: .bold)).foregroundStyle(Theme.muted)
        }
        .padding(.horizontal, 14).padding(.vertical, 10)
        .background(Theme.panel, in: RoundedRectangle(cornerRadius: 14)).contentShape(Rectangle())
    }
}

struct LifeAvatar: View {
    @Environment(GameStore.self) private var store
    var life: LifeInfo
    var size: CGFloat
    var body: some View {
        LifePortrait(PortraitIdentity(life), size)
    }
}

struct SavedLivesScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        Page(title: "Saved Lives") {
            if store.library.lives.isEmpty { Note("No saved lives yet. When you start a new life, the one you're playing is kept here.") }
            ForEach(store.library.lives) { l in
                Button { store.openLife(l.id) } label: { LifeRow(life: l.info, sub: "Age \(l.info.age) · \(l.info.occ) · \(store.game.money(l.info.money, in: l.info.country))") }.buttonStyle(.plain)
            }
        }
    }
}

struct PastLivesScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let L = store.pastLives
        Page(title: "Past Lives") {
            if L.isEmpty { Note("Nobody here yet. Lives you finish are remembered on this page.") }
            ForEach(L) { p in
                NavigationLink(value: Route.pastLife(p.id)) { LifeRow(life: p.info, sub: "Lived to \(p.info.age) · \(p.info.occ) · \(store.game.money(p.net, in: p.info.country))") }.buttonStyle(.plain)
            }
        }
    }
}

struct PastLifeScreen: View {
    @Environment(GameStore.self) private var store
    var id: String
    var body: some View {
        let _ = store.rev
        Page(title: "Past Life") {
            if let p = store.pastLives.first(where: { $0.id == id }) {
                HStack(spacing: 14) {
                    LifeAvatar(life: p.info, size: 60)
                    VStack(alignment: .leading, spacing: 0) {
                        Text(p.info.name).font(Theme.font(20, .heavy)).foregroundStyle(Theme.text)
                        Text("Lived to \(p.info.age)").font(Theme.font(14)).foregroundStyle(Theme.muted)
                        if p.gen > 1 { Text("\(Game.genOrd(p.gen)) generation").font(Theme.font(14)).foregroundStyle(Theme.muted) }
                    }
                    Spacer()
                }.padding(14).background(Theme.panel, in: RoundedRectangle(cornerRadius: 14))
                SectionTitle("Life")
                VStack(spacing: 8) {
                    line("Born in", "\(p.born), \(p.info.country)")
                    if !p.cause.isEmpty { line("Died of", p.cause) }
                    line("Career", p.info.occ); line("Net worth", store.game.money(p.net, in: p.info.country))
                }.padding(14).background(Theme.panel, in: RoundedRectangle(cornerRadius: 14))
                SectionTitle("Their life")
                Note(p.sum)
                if !p.acc.isEmpty {
                    SectionTitle("Accomplishments")
                    Note(p.acc.map { "★ " + $0 }.joined(separator: "\n"))
                }
            }
        }
    }
    private func line(_ l: String, _ v: String) -> some View {
        HStack(alignment: .top) { Text(l).foregroundStyle(Theme.muted); Spacer(); Text(v).foregroundStyle(Theme.text).bold().multilineTextAlignment(.trailing) }.font(Theme.font(15))
    }
}

struct SettingsScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        @Bindable var s = store
        Page(title: "Settings") {
            row("Bigger Text", "Makes your life story easier to read", $s.settings.bigText)
            row("Animations", "Pages, popups and bars move", $s.settings.animations)
            row("Undo Button", "Show the red minus next to Age", $s.settings.undoButton)
            row("Vibration", "Buzz when you get hurt", $s.settings.buzz)
        }
    }
    private func row(_ title: String, _ sub: String, _ on: Binding<Bool>) -> some View {
        Toggle(isOn: on) {
            VStack(alignment: .leading, spacing: 1) {
                Text(title).font(Theme.font(16, .semibold)).foregroundStyle(Theme.text)
                Text(sub).font(Theme.font(12)).foregroundStyle(Theme.muted)
            }
        }
        .toggleStyle(.switch).tint(Theme.blue)
        .padding(.horizontal, 14).padding(.vertical, 10)
        .background(Theme.panel, in: RoundedRectangle(cornerRadius: 14))
    }
}
