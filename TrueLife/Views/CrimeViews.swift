import SwiftUI

// MARK: - Crime popup: pick a target (and a weapon, disguise, getaway or method)

struct CrimeFormPopup: View {
    @Environment(GameStore.self) private var store
    var form: CrimeForm
    @State private var target = "0"
    @State private var picks: [String: String] = [:]

    var body: some View {
        PopupBox(banner: "Crime", title: form.title, icon: "mask", art: form.art) {
            VStack(spacing: 10) {
                Text(form.intro).font(Theme.font(14)).foregroundStyle(Theme.text).multilineTextAlignment(.center)
                label(form.label)
                Dropdown(selection: $target, options: form.targets.enumerated().map { ("\($0.offset)", $0.element.label) }, boxed: true)
                ForEach(form.extra, id: \.key) { x in
                    label(x.label)
                    Dropdown(selection: Binding(get: { picks[x.key] ?? "0" }, set: { picks[x.key] = $0 }),
                             options: x.opts.enumerated().map { ("\($0.offset)", $0.element) }, boxed: true)
                }
                BlueButton(text: form.btn) {
                    store.commitCrime(Int(target) ?? 0, picks.mapValues { Int($0) ?? 0 })
                }
            }.padding(.horizontal, 22)
        }
        .environment(\.popupClose, { store.crimeForm = nil; store.toast = nil })
        .environment(\.popupCloseLabel, "Never mind")
    }
    private func label(_ t: String) -> some View {
        Text(t).font(Theme.font(14, .bold)).foregroundStyle(Theme.blue).frame(maxWidth: .infinity, alignment: .leading)
    }
}

// MARK: - Prison menu (replaces Activities while you're locked up)

struct PrisonSection: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, pr = g.prisonOf() ?? store.c.prison!
        Row(icon: "lock", title: "Sentence", sub: "Behavior · \(pr.left >= 60 ? "life" : "\(pr.left) year\(pr.left == 1 ? "" : "s") left")", bar: pr.behave) {
            if let m = g.sentenceModal() { store.modal = m }
        }
        SectionTitle("Activities")
        act("appeal", "Appeal", "Appeal your sentence", "scale", art: "prison_appeal")
        act("bribe", "Bribe a guard", "Pay your way out", "coin", art: "bribe_guard", warn: true)
        act("cry", "Cry", "Let it all out · the yard will hear about it", "moon", art: "prison_cry")
        act("escape", "Escape", "Attempt to escape", "exit", art: "prison_escape", warn: true)
        NavigationLink(value: Route.pgangs) { Row(icon: "shield", art: "prison_gang", title: "Gangs", sub: pr.gang.map { g.T("PRISON_GANGS")[$0]["n"].string } ?? "Join a gang", nav: true) }.buttonStyle(.plain)
        act("infirmary", "Infirmary", "See the prison doctor", "cross", art: "prison_infirmary")
        NavigationLink(value: Route.pletter) { Row(icon: "pencil", art: "prison_letter", title: "Letter", sub: "Write to someone", nav: true) }.buttonStyle(.plain)
        NavigationLink(value: Route.pmind) { Row(icon: "leaf", title: "Mind & Body", sub: "Pass the time productively", nav: true) }.buttonStyle(.plain)
        NavigationLink(value: Route.pjobs) { Row(icon: "wrench", art: "prison_job", title: "Prison Jobs", sub: pr.job.map { "Working: \(g.T("PRISON_JOBS")[$0]["n"].string)" } ?? "Get a prison job", nav: true) }.buttonStyle(.plain)
        NavigationLink(value: Route.pyard) { Row(icon: "run", art: "prison_yard", title: "Prison Yard", sub: "Respect", bar: pr.respect ?? 20, nav: true) }.buttonStyle(.plain)
        Row(icon: "bolt", art: "riot", title: "Riot", sub: "Start a riot", warn: true) { store.startRiot() }
        act("behave", "Keep your head down", "Follow every rule", "leaf", art: "head_down")
    }
    private func act(_ k: String, _ t: String, _ sub: String, _ icon: String, art: String? = nil, warn: Bool = false) -> some View {
        Row(icon: icon, art: art, title: t, sub: sub, warn: warn) { store.run { store.game.prisonAct(k) } }
    }
}
struct PrisonScreen: View { var body: some View { Page(title: "Prison") { PrisonSection() } } }

struct PrisonMindScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        Page(title: "Mind & Body") {
            row("yard", "Work out", "Work out in the yard", "run", nil)
            row("library", "Library", "Visit the prison library", "book", "prison_library")
            row("meditate", "Meditate", "Meditate in your cell", "leaf", "prison_meditate")
            if !store.c.ed.diploma { row("ged", "Earn a diploma", "Study for your diploma", "doc", "diploma") }
        }
    }
    private func row(_ k: String, _ t: String, _ s: String, _ i: String, _ a: String?) -> some View {
        Row(icon: i, art: a, title: t, sub: s) { store.run { store.game.prisonAct(k) } }
    }
}

struct PrisonJobsScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, cur = g.c.prison?.job
        Page(title: "Prison Jobs") {
            ForEach(Array(g.T("PRISON_JOBS").array.enumerated()), id: \.offset) { (i, J) in
                Row(icon: "wrench", title: J["n"].string, sub: cur == i ? "Your job" : "Pays \(Fmt.money(Pr.px(J["pay"].int))) a year", tag: cur == i ? "✓" : nil) { store.run { store.game.prisonJob(i) } }
            }
            if let j = cur { Row(icon: "x", title: "Quit your job", sub: g.T("PRISON_JOBS")[j]["n"].string, warn: true) { store.run { store.game.quitPrisonJob() } } }
        }
    }
}

struct PrisonGangsScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, cur = g.c.prison?.gang
        Page(title: "Gangs") {
            Note("Gangs protect their own, but the guards notice. Each gang wants a certain amount of respect before they'll take you.")
            ForEach(Array(g.T("PRISON_GANGS").array.enumerated()), id: \.offset) { (i, G) in
                Row(icon: "shield", title: G["n"].string, sub: cur == i ? "Your gang" : "Needs respect \(G["need"].int)+", tag: cur == i ? "✓" : nil) { store.run { store.game.joinGang(i) } }
            }
            if let k = cur { Row(icon: "x", title: "Leave your gang", sub: g.T("PRISON_GANGS")[k]["n"].string, warn: true) { store.run { store.game.leaveGang() } } }
        }
    }
}

struct PrisonLetterScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game
        let L = g.alive.filter { $0.rel != "pet" && !["boss", "coworker", "classmate", "teacher", "tenant"].contains($0.rel) }
        Page(title: "Letter") {
            if L.isEmpty { Note("There's nobody to write to.") }
            ForEach(L, id: \.id) { p in
                Row(portrait: PortraitIdentity(p), icon: "pencil", title: "\(p.first) \(p.last)", sub: g.relLabel(p), bar: p.close) { store.run { store.game.prisonLetter(p.id) } }
            }
        }
    }
}

struct PrisonYardScreen: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        Page(title: "Prison Yard") {
            ForEach(store.game.inmates()) { m in
                NavigationLink(value: Route.inmate(m.id)) { Row(portrait: PortraitIdentity(m), icon: "mask", title: Game.inmateName(m), sub: "Relationship", bar: m.close, nav: true) }.buttonStyle(.plain)
            }
        }
    }
}

struct InmateScreen: View {
    @Environment(GameStore.self) private var store
    var id: String
    var body: some View {
        let _ = store.rev
        let g = store.game
        if let m = g.inmates().first(where: { $0.id == id }) {
            Page(title: m.nick) {
                LifePortrait(PortraitIdentity(m), 56)
                PopupRows(rows: [["Name", Game.inmateName(m)], ["Age", "\(m.age)"], ["Reputation", m.tough >= 75 ? "Dangerous" : m.tough >= 45 ? "Tough" : "Soft"],
                                 ["Gang", m.gang.map { g.T("PRISON_GANGS")[$0]["n"].string } ?? "None"]])
                StatBarRow(label: "Relationship", value: m.close)
                ForEach([("talk", "Talk", "chat"), ("compliment", "Compliment", "star"), ("favor", "Ask for a favor", "gift"), ("insult", "Insult", "x"), ("attack", "Attack", "bolt")], id: \.0) { k in
                    Row(icon: k.2, title: k.1, warn: k.0 == "attack" || k.0 == "insult") { store.run { store.game.inmateAct(id, k.0) } }
                }
            }
        } else { Page(title: "Prison Yard") { EmptyView() } }
    }
}

// MARK: - Riot mini-game: steer through the cell block, round up inmates, avoid walls, guards and your own crowd

struct RiotCell: Hashable { var x: Int; var y: Int }
struct RiotGame: Equatable {
    static let n = 11, goal = 10
    var snake: [RiotCell] = [RiotCell(x: 5, y: 5)]
    var dir: String? = nil, next: String? = nil
    var guards: [RiotCell] = []
    var rec: RiotCell? = nil
    var joined = 0, over = false, won = false
    init() { spawn(rec: true); for _ in 0..<3 { spawn(rec: false) } }
    private func free() -> [RiotCell] {
        var L: [RiotCell] = []; let h = snake[0]
        for x in 0..<Self.n { for y in 0..<Self.n {
            let p = RiotCell(x: x, y: y)
            if snake.contains(p) || guards.contains(p) || rec == p || abs(h.x - x) + abs(h.y - y) < 3 { continue }
            L.append(p)
        } }
        return L
    }
    mutating func spawn(rec r: Bool) { guard let p = free().randomElement() else { return }; if r { rec = p } else { guards.append(p) } }
    mutating func turn(_ d: String) { if dir == nil { dir = d } else { next = d } }
    mutating func step() {
        guard !over, let d0 = dir else { return }
        if let nx = next { let opp = ["u": "d", "d": "u", "l": "r", "r": "l"][d0]; if nx != opp || snake.count == 1 { dir = nx }; next = nil }
        let v = ["u": (0, -1), "d": (0, 1), "l": (-1, 0), "r": (1, 0)][dir!]!, h = snake[0], nh = RiotCell(x: h.x + v.0, y: h.y + v.1)
        let grow = rec == nh, body = grow ? snake : Array(snake.dropLast())
        if nh.x < 0 || nh.y < 0 || nh.x >= Self.n || nh.y >= Self.n || guards.contains(nh) || body.contains(nh) { over = true; return }
        snake.insert(nh, at: 0)
        if grow { joined += 1; rec = nil; if joined >= Self.goal { over = true; won = true; return }; spawn(rec: true); if joined % 3 == 0 { spawn(rec: false) } }
        else { snake.removeLast() }
    }
}

struct RiotPopup: View {
    @Environment(GameStore.self) private var store
    @State private var g = RiotGame()
    let timer = Timer.publish(every: 0.24, on: .main, in: .common).autoconnect()

    var body: some View {
        PopupBox(banner: "Prison", title: "Prison Riot", icon: "bolt", scrolls: false) {
            VStack(spacing: 10) {
                Text("Round up \(RiotGame.goal) inmates. Don't hit the walls, the guards (blue) or your own crowd. Swipe or use the arrows.")
                    .font(Theme.font(13)).foregroundStyle(Theme.text).multilineTextAlignment(.center)
                Text("Inmates: \(g.joined)/\(RiotGame.goal)").font(Theme.font(14, .bold)).foregroundStyle(Theme.yellow)
                board.gesture(DragGesture(minimumDistance: 14).onEnded { v in
                    let dx = v.translation.width, dy = v.translation.height
                    g.turn(abs(dx) > abs(dy) ? (dx > 0 ? "r" : "l") : (dy > 0 ? "d" : "u"))
                })
                if g.over {
                    BlueButton(text: "OK") { store.endRiot(g.joined, g.won) }
                } else {
                    VStack(spacing: 4) {
                        pad("u", "chevron.up")
                        HStack(spacing: 40) { pad("l", "chevron.left"); pad("r", "chevron.right") }
                        pad("d", "chevron.down")
                    }
                }
            }.padding(.horizontal, 18)
        }
        .onReceive(timer) { _ in if !g.over { g.step() } }
    }
    private var board: some View {
        let cell: CGFloat = 22
        return VStack(spacing: 1) {
            ForEach(0..<RiotGame.n, id: \.self) { y in
                HStack(spacing: 1) {
                    ForEach(0..<RiotGame.n, id: \.self) { x in
                        let p = RiotCell(x: x, y: y), i = g.snake.firstIndex(of: p)
                        RoundedRectangle(cornerRadius: 4)
                            .fill(i == 0 ? Theme.yellow : i != nil ? Color(hex: 0xF28C28) : g.guards.contains(p) ? Color(hex: 0x3B82F6) : g.rec == p ? Theme.green : Color.white.opacity(0.06))
                            .frame(width: cell, height: cell)
                    }
                }
            }
        }.padding(4).background(Color.black.opacity(0.4), in: RoundedRectangle(cornerRadius: 8))
    }
    private func pad(_ d: String, _ sym: String) -> some View {
        Button { g.turn(d) } label: {
            Image(systemName: sym).font(.system(size: 18, weight: .bold)).foregroundStyle(.white).frame(width: 46, height: 34)
                .background(Color.white.opacity(0.12), in: RoundedRectangle(cornerRadius: 8))
        }.buttonStyle(.plain).accessibilityLabel(["u": "Up", "d": "Down", "l": "Left", "r": "Right"][d] ?? d)
    }
}

/// A small sideways shake for the whole screen when you get hit.
struct ShakeEffect: GeometryEffect {
    var amount: CGFloat = 7
    var animatableData: CGFloat
    func effectValue(size: CGSize) -> ProjectionTransform {
        ProjectionTransform(CGAffineTransform(translationX: amount * sin(animatableData * .pi * 4), y: 0))
    }
}
