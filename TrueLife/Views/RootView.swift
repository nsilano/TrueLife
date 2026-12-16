import SwiftUI

enum Route: Hashable {
    case work, assets, people, activities, me
    case group(String), options(String)
    case sector(String), partTime, military, special, programs, program(String), gigs, fight, social, fast, licenses, recruiter
    case finances, home, properties, garage, items, invest, shopping, store(String), crime, prison
    case person(String), lifestyle, conditions, relocate, factors(String), skills
    case job, coworkers, hours, hr, vehicle, giftCar
    case property(String), propInfo(String), amenities(String), giftProp(String)
}

struct RootView: View {
    @Environment(GameStore.self) private var store

    var body: some View {
        let _ = store.rev
        ZStack {
            Theme.background.ignoresSafeArea()
            if let err = store.contentError {
                Text("Could not load game content:\n\(err)").foregroundStyle(Theme.coral).padding()
            } else if store.needsSetup {
                NewLifeView()
            } else {
                MainView()
                if store.isDead && store.game.s.pending == nil { DeathView().transition(.opacity) }
                PopupHost()
            }
        }
    }
}

/// Shows the pending event popup (event / trial / meet) or the last result popup.
struct PopupHost: View {
    @Environment(GameStore.self) private var store

    var body: some View {
        let _ = store.rev
        ZStack {
            if let p = store.game.s.pending {
                Color.black.opacity(0.6).ignoresSafeArea()
                EventPopup(p: p)
            } else if let cs = store.game.casino {
                Color.black.opacity(0.6).ignoresSafeArea()
                CasinoPopup(cs: cs)
            } else if let m = store.modal {
                Color.black.opacity(0.6).ignoresSafeArea().onTapGesture { store.modal = nil }
                ResultPopup(m: m)
            } else if let b = store.buy {
                Color.black.opacity(0.6).ignoresSafeArea().onTapGesture { store.buy = nil }
                BuyPopup(info: b)
            } else if let e = store.exam {
                Color.black.opacity(0.6).ignoresSafeArea()
                ExamPopup(exam: e)
            } else if let ref = store.upgradeFor {
                Color.black.opacity(0.6).ignoresSafeArea().onTapGesture { store.upgradeFor = nil }
                UpgradePopup(ref: ref)
            } else if let pid = store.proposeFor {
                Color.black.opacity(0.6).ignoresSafeArea().onTapGesture { store.proposeFor = nil }
                ProposePopup(personID: pid)
            }
        }
        .animation(.easeOut(duration: 0.2), value: store.rev)
    }
}

struct EventPopup: View {
    @Environment(GameStore.self) private var store
    var p: Pending

    var body: some View {
        let isLove = p.type == "love", isMeet = p.kind == "meet"
        let border = isMeet ? (isLove ? Theme.pink : Theme.yellow) : Theme.ember
        PopupBox(border: border, banner: p.cat.isEmpty ? "Life" : p.cat, bannerColor: border, title: p.title.isEmpty ? "Something happened" : p.title, icon: isMeet ? (isLove ? "heart" : "chat") : "spark") {
            ScrollView {
                VStack(spacing: 12) {
                    Text(p.text).font(Theme.font(16)).foregroundStyle(Theme.text).multilineTextAlignment(.center).padding(.horizontal, 18)
                    if let person = p.person { PersonCard(person: person) }
                    Text("What will you do?").font(Theme.font(16)).foregroundStyle(Theme.text)
                    VStack(spacing: 12) {
                        ForEach(p.choices) { c in BlueButton(text: c.text, enabled: c.ok) { store.choose(c.id) } }
                    }.padding(.horizontal, 28)
                    if p.kind == "event" {
                        Button { store.surprise() } label: {
                            HStack(spacing: 8) { Image(systemName: "dice.fill"); Text("Surprise me!").underline() }
                                .font(Theme.font(17, .medium)).foregroundStyle(Color(hex: 0x59A9FF))
                        }.padding(.top, 2)
                    }
                }
            }.frame(maxHeight: 560).fixedSize(horizontal: false, vertical: true)
        }
    }
}

struct PersonCard: View {
    var person: Person
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 12) {
                Text(person.first.prefix(1) + person.last.prefix(1)).font(Theme.font(18, .bold)).foregroundStyle(Theme.background)
                    .frame(width: 46, height: 46).background(person.g == "male" ? Theme.sky : Theme.pink, in: Circle())
                VStack(alignment: .leading) {
                    Text("\(person.first) \(person.last)").font(Theme.font(17, .bold)).foregroundStyle(Theme.text)
                    Text("Age \(person.age)\(person.occ.map { " · \($0)" } ?? "")").font(Theme.font(12)).foregroundStyle(Theme.muted)
                }
            }
            if let l = person.looks { StatBarRow(label: "Looks", value: l, color: Theme.pink) }
            if let s = person.smarts { StatBarRow(label: "Smarts", value: s, color: Theme.sky) }
            if let w = person.wealth { StatBarRow(label: "Money", value: w, color: Theme.green) }
            if let z = person.crazy { StatBarRow(label: "Wild", value: z, color: Theme.yellow) }
        }
        .padding(12).background(.white.opacity(0.05), in: RoundedRectangle(cornerRadius: 14)).padding(.horizontal, 18)
    }
}

struct ResultPopup: View {
    @Environment(GameStore.self) private var store
    var m: Modal

    var body: some View {
        let border = m.tone == "yes" ? Color(hex: 0x2FB36B) : m.tone == "no" ? Theme.ember : Theme.ember
        PopupBox(border: border, banner: m.kicker, bannerColor: border, title: m.title, icon: m.tone == "no" ? "x" : "spark") {
            VStack(spacing: 12) {
                Text(m.body).font(Theme.font(16)).foregroundStyle(Theme.text).multilineTextAlignment(.center).padding(.horizontal, 18)
                ForEach(m.bars) { b in
                    HStack {
                        StatBarRow(label: b.label, value: b.value, color: b.inverted ? Theme.coral : nil)
                        Text(Fmt.signed(b.delta)).font(Theme.font(12, .bold)).foregroundStyle((b.delta > 0) != b.inverted ? Theme.green : Theme.coral)
                    }.padding(.horizontal, 18)
                }
                if m.money != 0 { Text(Fmt.signedMoney(m.money)).font(Theme.font(20, .bold)).foregroundStyle(m.money > 0 ? Theme.green : Theme.coral) }
                BlueButton(text: "OK") { store.modal = nil }.padding(.horizontal, 28)
            }
        }
    }
}

/// "Buy this brand new … today!" popup: details table plus blue buttons and a close X.
struct BuyPopup: View {
    @Environment(GameStore.self) private var store
    var info: PurchaseInfo

    var body: some View {
        PopupBox(banner: info.cat, title: info.title, icon: info.icon) {
            ScrollView {
                VStack(spacing: 12) {
                    Text(info.desc).font(Theme.font(16)).foregroundStyle(Theme.text).multilineTextAlignment(.center).padding(.horizontal, 18)
                    VStack(spacing: 0) {
                        ForEach(Array(info.rows.enumerated()), id: \.offset) { (i, r) in
                            (Text("\(r.0): ").bold() + Text(r.1)).font(Theme.font(17)).foregroundStyle(Theme.text)
                                .frame(maxWidth: .infinity).padding(.vertical, 9)
                                .background(i % 2 == 0 ? Color(hex: 0x1D1F21) : Color(hex: 0x26292B))
                        }
                    }.padding(.horizontal, 18)
                    if !info.note.isEmpty { Text(info.note).font(Theme.font(14, .bold)).foregroundStyle(Theme.yellow).multilineTextAlignment(.center).padding(.horizontal, 18) }
                    VStack(spacing: 12) {
                        ForEach(Array(info.buttons.enumerated()), id: \.offset) { (_, b) in
                            BlueButton(text: b.0, enabled: info.note.isEmpty) { store.confirmBuy(b.1) }
                        }
                    }.padding(.horizontal, 28)
                }
            }.scrollBounceBehavior(.basedOnSize)
        }
        .overlay(alignment: .topLeading) {
            Button { store.buy = nil } label: {
                Image(systemName: "xmark").font(.system(size: 16, weight: .black)).foregroundStyle(Theme.ember)
                    .frame(width: 40, height: 40).background(.white, in: Circle()).shadow(radius: 4)
            }.buttonStyle(.plain).padding(.leading, 26).padding(.top, -6)
        }
    }
}

/// Pick a ring from what you own (or an onion ring) and a venue, then propose.
struct ProposePopup: View {
    @Environment(GameStore.self) private var store
    var personID: String
    @State private var ring = 0
    @State private var venue = ""

    var body: some View {
        let g = store.game, rings = g.proposalRings(), venues = g.venues()
        let name = g.person(personID)?.first ?? "them"
        PopupBox(banner: "Proposal", title: "Pop the Question", icon: "ring") {
            ScrollView {
                VStack(alignment: .leading, spacing: 12) {
                    Text("Choose a ring and a place to propose to \(name). Where you do it matters.")
                        .font(Theme.font(16)).foregroundStyle(Theme.text).multilineTextAlignment(.center).frame(maxWidth: .infinity)
                    Text("Ring").font(Theme.font(14, .bold)).foregroundStyle(Theme.muted)
                    Picker("Ring", selection: $ring) {
                        ForEach(Array(rings.enumerated()), id: \.offset) { (_, r) in
                            Text(r.name + (r.cost > 0 ? " · \(Fmt.money(r.cost))" : "") + (r.fake ? " (costume)" : "")).tag(r.idx)
                        }
                    }.pickerStyle(.menu).tint(Theme.text).frame(maxWidth: .infinity, alignment: .leading)
                        .padding(8).background(Theme.divider, in: RoundedRectangle(cornerRadius: 10))
                    if rings.first?.onion == true {
                        Text("You don't own any jewelry. Go to a jeweler and buy a ring first, or... improvise.")
                            .font(Theme.font(14, .bold)).foregroundStyle(Theme.yellow)
                    }
                    Text("Venue").font(Theme.font(14, .bold)).foregroundStyle(Theme.muted)
                    Picker("Venue", selection: $venue) {
                        ForEach(venues, id: \.id) { v in Text(v.name + (v.cost > 0 ? " · \(Fmt.money(v.cost))" : "")).tag(v.id) }
                    }.pickerStyle(.menu).tint(Theme.text).frame(maxWidth: .infinity, alignment: .leading)
                        .padding(8).background(Theme.divider, in: RoundedRectangle(cornerRadius: 10))
                    BlueButton(text: "Propose") { store.confirmPropose(ring: rings.contains { $0.idx == ring } ? ring : rings[0].idx, venue: venue.isEmpty ? venues[0].id : venue) }
                }.padding(.horizontal, 22)
            }.scrollBounceBehavior(.basedOnSize)
        }
        .overlay(alignment: .topLeading) {
            Button { store.proposeFor = nil } label: {
                Image(systemName: "xmark").font(.system(size: 16, weight: .black)).foregroundStyle(Theme.ember)
                    .frame(width: 40, height: 40).background(.white, in: Circle()).shadow(radius: 4)
            }.buttonStyle(.plain).padding(.leading, 26).padding(.top, -6)
        }
        .onAppear { ring = g.proposalRings()[0].idx; venue = g.venues().first?.id ?? "" }
    }
}

/// License exam: one multiple-choice question at a time.
struct ExamPopup: View {
    @Environment(GameStore.self) private var store
    var exam: Exam

    var body: some View {
        let q = exam.qs[exam.i]
        let icon = ["driver": "car", "boat": "vehicle", "pilot": "plane", "law": "scale"][exam.lic] ?? "car"
        PopupBox(banner: "License", title: exam.title, icon: icon) {
            ScrollView {
                VStack(spacing: 14) {
                    Text("Question \(exam.i + 1) of \(exam.qs.count)").font(Theme.font(14, .bold)).foregroundStyle(Theme.muted)
                    Text(q.q).font(Theme.font(18)).foregroundStyle(Theme.text).multilineTextAlignment(.center).padding(.horizontal, 18)
                    VStack(spacing: 12) {
                        ForEach(Array(q.o.enumerated()), id: \.offset) { (i, t) in BlueButton(text: t) { store.answerExam(i) } }
                    }.padding(.horizontal, 28)
                }
            }.scrollBounceBehavior(.basedOnSize)
        }
        .overlay(alignment: .topLeading) {
            Button { store.exam = nil } label: {
                Image(systemName: "xmark").font(.system(size: 16, weight: .black)).foregroundStyle(Theme.ember)
                    .frame(width: 40, height: 40).background(.white, in: Circle()).shadow(radius: 4)
            }.buttonStyle(.plain).padding(.leading, 26).padding(.top, -6)
        }
    }
}

/// Casino table: blackjack, craps, roulette and slots played hand by hand.
struct CasinoPopup: View {
    @Environment(GameStore.self) private var store
    var cs: CasinoSession

    private func cardView(_ r: Int, _ i: Int, hidden: Bool = false) -> some View {
        let suits = ["♠", "♥", "♦", "♣"], suit = suits[(r + i) % 4], red = suit == "♥" || suit == "♦"
        return ZStack {
            RoundedRectangle(cornerRadius: 7).fill(hidden ? Color(hex: 0x1B4F9C) : Color(hex: 0xF4F1EA))
            if !hidden {
                VStack(spacing: 0) { Text(Game.cardText(r)).font(Theme.font(19, .bold)); Text(suit).font(Theme.font(17)) }
                    .foregroundStyle(red ? Color(hex: 0xD4261C) : .black)
            }
        }.frame(width: 46, height: 64).shadow(radius: 3)
    }
    private func hand(_ h: [Int], hideSecond: Bool) -> some View {
        HStack(spacing: 6) { ForEach(Array(h.enumerated()), id: \.offset) { (i, r) in cardView(r, i, hidden: hideSecond && i == 1) } }
    }
    private func label(_ t: String) -> some View { Text(t).font(Theme.font(13, .bold)).foregroundStyle(Theme.muted) }

    var body: some View {
        let g = store.game, c = store.c, playing = cs.phase == "play" || cs.phase == "pick"
        PopupBox(banner: "Casino", title: cs.name, icon: "dice") {
            ScrollView {
                VStack(spacing: 12) {
                    (Text("Cash ") + Text(Fmt.money(c.money)).bold() + Text(" · Session ") + Text((cs.net >= 0 ? "+" : "−") + Fmt.money(abs(cs.net))).bold().foregroundColor(cs.net >= 0 ? Theme.green : Theme.coral))
                        .font(Theme.font(14)).foregroundStyle(Theme.muted)
                    table
                    if !cs.msg.isEmpty {
                        Text(cs.msg).font(Theme.font(16, .bold)).multilineTextAlignment(.center).padding(.horizontal, 16)
                            .foregroundStyle(cs.phase == "done" ? (cs.last > 0 ? Theme.green : cs.last < 0 ? Theme.coral : Theme.text) : Theme.text)
                    }
                    VStack(spacing: 10) { buttons(g, c.money) }.padding(.horizontal, 24)
                }
            }.scrollBounceBehavior(.basedOnSize)
        }
        .overlay(alignment: .topLeading) {
            if !playing {
                Button { store.casinoDo { g.casinoLeave() } } label: {
                    Image(systemName: "xmark").font(.system(size: 16, weight: .black)).foregroundStyle(Theme.ember)
                        .frame(width: 40, height: 40).background(.white, in: Circle()).shadow(radius: 4)
                }.buttonStyle(.plain).padding(.leading, 26).padding(.top, -6)
            }
        }
    }

    @ViewBuilder private var table: some View {
        if cs.phase == "bet" {
            if cs.game == "craps" {
                HStack(spacing: 8) {
                    BlueButton(text: "Pass line") { store.casinoDo { store.game.casinoSetPass(true) } }.opacity(cs.pass ? 1 : 0.55)
                    BlueButton(text: "Don't pass") { store.casinoDo { store.game.casinoSetPass(false) } }.opacity(cs.pass ? 0.55 : 1)
                }.padding(.horizontal, 24)
            }
            Text("Place your bet.").font(Theme.font(16, .bold)).foregroundStyle(Theme.text)
        } else if cs.game == "blackjack" {
            let hide = cs.phase == "play"
            label("Dealer" + (hide ? "" : " · \(Game.handTotal(cs.d))")); hand(cs.d, hideSecond: hide)
            label("You · \(Game.handTotal(cs.p)) · bet \(Fmt.money(cs.bet))"); hand(cs.p, hideSecond: false)
        } else if cs.game == "craps" {
            label("\(cs.pass ? "Pass line" : "Don't pass") · bet \(Fmt.money(cs.bet))")
            Text(cs.dice.isEmpty ? "🎲 🎲" : cs.dice.map { String(["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"][$0 - 1]) }.joined(separator: " ")).font(.system(size: 52))
            Text(cs.point.map { "Point: \($0)" } ?? "Come-out roll").font(Theme.font(15, .bold)).padding(.horizontal, 14).padding(.vertical, 2).background(.white, in: Capsule()).foregroundStyle(.black)
        } else if cs.game == "roulette" {
            if let n = cs.spin {
                let red = Game.redNums.contains(n)
                Text("\(n)").font(Theme.font(32, .bold)).foregroundStyle(.white).frame(width: 84, height: 84)
                    .background(n == 0 ? Color(hex: 0x1F8A4C) : red ? Color(hex: 0xC9302C) : Color(hex: 0x1A1A1A), in: Circle()).overlay(Circle().stroke(Color(hex: 0xF4F1EA), lineWidth: 4))
            } else { label("Bet \(Fmt.money(cs.bet)) on…") }
        } else {
            Text(cs.reels.joined(separator: " ")).font(.system(size: 52)).padding(.horizontal, 12).background(Color(hex: 0x0B1626), in: RoundedRectangle(cornerRadius: 12))
            label("Bet \(Fmt.money(cs.bet))")
        }
    }

    @ViewBuilder private func buttons(_ g: Game, _ money: Int) -> some View {
        if cs.phase == "bet" {
            ForEach(Game.casinoChips.filter { $0 <= money }, id: \.self) { v in BlueButton(text: Fmt.money(v)) { bet(v) } }
            BlueButton(text: "All in · \(Fmt.money(money))") { bet(nil) }
        } else if cs.phase == "play" && cs.game == "blackjack" {
            BlueButton(text: "Hit") { act("hit") }
            BlueButton(text: "Stand") { act("stand") }
            if cs.p.count == 2 && money >= cs.bet * 2 { BlueButton(text: "Double down") { act("double") } }
        } else if cs.phase == "play" && cs.game == "craps" {
            BlueButton(text: "Roll the dice") { act("roll") }
        } else if cs.phase == "pick" {
            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible()), GridItem(.flexible())], spacing: 8) {
                ForEach(Game.rouletteBets, id: \.key) { b in BlueButton(text: b.label) { act("pick", b.key) } }
            }
            HStack { TextField("0–36", text: $number).keyboardType(.numberPad).textFieldStyle(.roundedBorder).frame(width: 90)
                BlueButton(text: "Single number (35:1)") { if let n = Int(number), (0...36).contains(n) { act("pick", "n\(n)") } } }
        } else if cs.phase == "done" {
            if money >= 1 && money >= cs.bet { BlueButton(text: "\(cs.game == "slots" ? "Spin again" : "Play again") · \(Fmt.money(cs.bet))") { store.casinoDo { g.casinoAgain() } } }
            BlueButton(text: "Change bet") { store.casinoDo { g.casinoChangeBet() } }
            Button("Leave the table") { store.casinoDo { g.casinoLeave() } }.font(Theme.font(16, .semibold)).foregroundStyle(Theme.muted).padding(.top, 4)
        }
        if cs.phase == "bet" { Button("Leave the table") { store.casinoDo { g.casinoLeave() } }.font(Theme.font(16, .semibold)).foregroundStyle(Theme.muted).padding(.top, 4) }
    }
    @State private var number = ""
    private func bet(_ v: Int?) { store.casinoDo { if let e = store.game.casinoBet(v) { store.game.casino?.msg = e } } }
    private func act(_ a: String, _ arg: String = "") { store.casinoDo { if let e = store.game.casinoAct(a, arg) { store.game.casino?.msg = e } } }
}
