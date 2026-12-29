import SwiftUI

enum Route: Hashable {
    case page(String), casting(String), biz(String), director(String), fame, love
    case work, assets, people, activities, me
    case group(String), options(String), petshop(String)
    case schoolinfo, sector(String), partTime, military, special, programs, program(String), gigs, fight, social, socAcct(String), fast, licenses, recruiter
    case parked(Int), fleetCars, dock, hangar, finances, home, properties, items, invest, shopping, store(String), crime, prison, pmind, pjobs, pgangs, pletter, pyard, inmate(String)
    case person(String), lifestyle, conditions, relocate, factors(String), skills
    case job, coworkers, hours, hr, vehicle, giftCar, classmates, faculty, schoolClubs, schoolCliques
    case loans
    case menu, lives, pastLives, pastLife(String), settings
    case property(String), propInfo(String), amenities(String), giftProp(String), propMgr, propList(String), employees, staff(String)
}

struct RootView: View {
    @Environment(GameStore.self) private var store

    var body: some View {
        let _ = store.rev
        ZStack {
            Theme.background.ignoresSafeArea()
            Group {
            if let err = store.contentError {
                Text("Could not load game content:\n\(err)").foregroundStyle(Theme.coral).padding()
            } else if store.needsSetup {
                NewLifeView().transition(.opacity)
            } else {
                MainView().modifier(HurtShake())
                if store.isDead && store.game.s.pending == nil && !store.menuOverGrave { DeathView().transition(.opacity) }
                PopupHost()
                AchHost()
            }
            }
            .transaction { t in if !store.settings.animations { t.animation = nil; t.disablesAnimations = true } }
            HurtFlash()
        }
        .animation(.easeOut(duration: 0.3), value: store.needsSetup)
        .animation(.easeOut(duration: 0.3), value: store.isDead && store.game.s.pending == nil)
    }
}

/// Slides an earned achievement in from the top. Tap it to see the collection.
struct AchHost: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        VStack {
            if let a = store.achShown {
                Button { store.achOpen() } label: { card(a) }.buttonStyle(.plain)
                    .transition(Motion.calm ? .opacity : .asymmetric(insertion: .move(edge: .top).combined(with: .opacity).animation(.spring(response: 0.42, dampingFraction: 0.7)),
                                                                    removal: .move(edge: .top).combined(with: .opacity).animation(.easeIn(duration: Motion.close))))
            }
            Spacer(minLength: 0)
        }
        .padding(.horizontal, 12).padding(.top, store.isDead ? 6 : 46)
        .animation(.easeOut(duration: Motion.close), value: store.achShown)
        .onAppear { store.achNext() }
        .onChange(of: store.rev) { _, _ in store.achNext() }
        .onChange(of: store.popupKey) { _, _ in store.achNext() }
    }
    private func card(_ a: AchCard) -> some View {
        let col = BlockList.medal(a.tier)
        return HStack(spacing: 12) {
            if let ui = ArtImage.image(a.art) { Image(uiImage: ui).resizable().scaledToFit().frame(width: 44, height: 44) }
            VStack(alignment: .leading, spacing: 1) {
                Text(a.top).font(Theme.font(12, .bold)).italic().foregroundStyle(col)
                Text(a.name).font(Theme.font(18, .bold)).foregroundStyle(.white)
                Text(a.sub).font(Theme.font(13)).foregroundStyle(Color(hex: 0xC3CEDE)).fixedSize(horizontal: false, vertical: true)
            }
            Spacer(minLength: 0)
        }
        .padding(.horizontal, 14).padding(.vertical, 9)
        .background(Color(hex: 0x22262B), in: RoundedRectangle(cornerRadius: 20))
        .overlay(RoundedRectangle(cornerRadius: 20).stroke(col, lineWidth: 4))
        .shadow(color: .black.opacity(0.6), radius: 14, y: 8)
        .accessibilityElement(children: .combine)
    }
}

/// The red edge pulse when you get hit: one pulse per punch, with a small shake.
struct HurtFlash: View {
    @Environment(GameStore.self) private var store
    @State private var glow = 0.0
    var body: some View {
        RadialGradient(colors: [.clear, Color(red: 0.86, green: 0.08, blue: 0.08).opacity(0.55), Color(red: 0.67, green: 0, blue: 0).opacity(0.85)],
                       center: .center, startRadius: 120, endRadius: 520)
            .ignoresSafeArea()
            .opacity(glow)
            .allowsHitTesting(false)
            .accessibilityHidden(true)
            .onChange(of: store.hurtTick) { _, _ in
                for i in 0..<store.hurtHits {
                    let t = 0.42 * Double(i)
                    DispatchQueue.main.asyncAfter(deadline: .now() + t) { withAnimation(.easeOut(duration: 0.08)) { glow = 1 } }
                    DispatchQueue.main.asyncAfter(deadline: .now() + t + 0.08) { withAnimation(.easeOut(duration: 0.32)) { glow = 0 } }
                }
            }
    }
}

/// Shakes the screen once per hit, in step with the red pulses.
struct HurtShake: ViewModifier {
    @Environment(GameStore.self) private var store
    @State private var shake: CGFloat = 0
    func body(content: Content) -> some View {
        content.modifier(ShakeEffect(animatableData: shake))
            .onChange(of: store.hurtTick) { _, _ in
                withAnimation(.linear(duration: 0.42 * Double(store.hurtHits))) { shake += CGFloat(store.hurtHits) }
            }
    }
}

/// Shows the pending event popup (event / trial / meet) or the last result popup.
struct PopupHost: View {
    @Environment(GameStore.self) private var store

    var body: some View {
        let _ = store.rev
        ZStack {
            if store.backYears != nil {
                Color(hex: 0x050B14).opacity(0.88).ignoresSafeArea().transition(.opacity)
                ClockPopup().transition(Motion.popup())
            } else if let m = store.modal {
                Color.black.opacity(0.6).ignoresSafeArea().transition(.opacity).onTapGesture { store.modal = nil }
                ResultPopup(m: m).id(store.popupKey).transition(Motion.popup(m.tone))
            } else if let p = store.game.s.pending {
                Color.black.opacity(0.6).ignoresSafeArea().transition(.opacity)
                if p.kind == "babyname" { BabyNamePopup(p: p).id(p.text).transition(Motion.popup("yes")) }
                else if p.kind == "moveout", p.mo != nil { MoveOutPopup(p: p).id(p.text).transition(Motion.popup()) }
                else if p.kind == "depl", p.mode == "field", p.field != nil { MinefieldPopup(p: p).id(store.popupKey).transition(Motion.popup()) }
                else if p.kind == "award", p.step == 2 { SpeechPopup(p: p).transition(Motion.popup()) }
                else { EventPopup(p: p).id(store.popupKey).transition(Motion.popup(p.type == "love" ? "love" : p.tone ?? "")) }
            } else if let rc = store.game.race {
                Color.black.opacity(0.6).ignoresSafeArea().transition(.opacity)
                RacePopup(rc: rc).transition(Motion.popup())
            } else if let cs = store.game.casino {
                Color.black.opacity(0.6).ignoresSafeArea().transition(.opacity)
                CasinoPopup(cs: cs).transition(Motion.popup())
            } else if store.riotOpen {
                Color.black.opacity(0.6).ignoresSafeArea().transition(.opacity)
                RiotPopup().transition(Motion.popup())
            } else if let cf = store.crimeForm {
                Color.black.opacity(0.6).ignoresSafeArea().transition(.opacity).onTapGesture { store.crimeForm = nil }
                CrimeFormPopup(form: cf).id(cf.id).transition(Motion.popup())
            } else if let ft = store.game.s.fight {
                Color.black.opacity(0.6).ignoresSafeArea().transition(.opacity)
                FightPopup(f: ft).transition(Motion.popup())
            } else if let rs = store.game.s.rent {
                Color.black.opacity(0.6).ignoresSafeArea().transition(.opacity)
                ApplicantPopup(d: rs).transition(Motion.popup())
            } else if let lf = store.listing {
                Color.black.opacity(0.6).ignoresSafeArea().transition(.opacity).onTapGesture { store.listing = nil }
                ListingPopup(form: lf).transition(Motion.popup())
            } else if store.adoptOpen, let pool = store.c.adoptPool {
                Color.black.opacity(0.6).ignoresSafeArea().transition(.opacity).onTapGesture { store.adoptOpen = false }
                AdoptPopup(pool: pool).transition(Motion.popup())
            } else if store.financesOpen {
                Color.black.opacity(0.6).ignoresSafeArea().transition(.opacity).onTapGesture { store.financesOpen = false }
                FinancesPopup().transition(Motion.popup())
            } else if let b = store.buy {
                Color.black.opacity(0.6).ignoresSafeArea().transition(.opacity).onTapGesture { if !b.noClose { store.buy = nil } }
                BuyPopup(info: b).id(store.popupKey).transition(Motion.popup())
            } else if let e = store.exam {
                Color.black.opacity(0.6).ignoresSafeArea().transition(.opacity)
                ExamPopup(exam: e).transition(Motion.popup())
            } else if let ref = store.upgradeFor {
                Color.black.opacity(0.6).ignoresSafeArea().transition(.opacity).onTapGesture { store.upgradeFor = nil }
                UpgradePopup(ref: ref).transition(Motion.popup())
            } else if let d = store.loanDraft {
                Color.black.opacity(0.6).ignoresSafeArea().transition(.opacity).onTapGesture { store.loanDraft = nil }
                LoanPopup(draft: d).transition(Motion.popup())
            } else if let tk = store.tripKind {
                Color.black.opacity(0.6).ignoresSafeArea().transition(.opacity).onTapGesture { store.tripKind = nil }
                TripPopup(kind: tk).transition(Motion.popup())
            } else if store.relocateOpen {
                Color.black.opacity(0.6).ignoresSafeArea().transition(.opacity).onTapGesture { store.relocateOpen = false }
                RelocatePopup().transition(Motion.popup())
            } else if store.emigrateOpen {
                Color.black.opacity(0.6).ignoresSafeArea().transition(.opacity).onTapGesture { store.emigrateOpen = false }
                EmigratePopup().transition(Motion.popup())
            } else if let pid = store.proposeFor {
                Color.black.opacity(0.6).ignoresSafeArea().transition(.opacity).onTapGesture { store.proposeFor = nil }
                ProposePopup(personID: pid).transition(Motion.popup())
            }
        }
        .animation(.easeOut(duration: 0.28), value: store.rev)
        // Closing a result doesn't bump `rev`, so without this it vanished at once.
        .animation(.easeOut(duration: 0.3), value: store.popupKey)
    }
}

struct EventPopup: View {
    @Environment(GameStore.self) private var store
    var p: Pending
    private var eventFaces: [PortraitIdentity] {
        if p.person != nil { return [] }
        let names = [p.words["stranger"] ?? "", p.ctx?["rival"] ?? ""] + (p.rows ?? []).filter { $0.count > 1 && ["tenant", "applicant", "director", "agent", "co-star", "employee", "friend", "partner", "child"].contains($0[0].lowercased()) && $0[1].contains(" ") && !$0[1].contains { $0.isNumber || $0 == "$" } }.map { $0[1] }
        return store.game.promptPeople(p.title + " " + p.text, who: p.who, ids: p.ids.keys.sorted().compactMap { p.ids[$0] } + [p.cid].compactMap { $0 }, names: names).map { PortraitIdentity($0) }
    }

    var body: some View {
        let _ = store.rev
        let isLove = p.type == "love", isMeet = p.kind == "meet"
        let border = isMeet ? (isLove ? Theme.pink : Theme.yellow) : (p.tone == "friend" ? Theme.yellow : p.tone == "yes" ? Color(hex: 0x2FB36B) : Theme.ember)
        PopupBox(border: border, banner: p.who != nil ? (p.whoRel ?? "") : (p.cat.isEmpty ? "Life" : p.cat), bannerName: p.who, faces: eventFaces, bannerColor: border, title: p.title.isEmpty ? "Something happened" : p.title, icon: isMeet ? (isLove ? "heart" : "chat") : p.kind == "house" ? "home" : p.kind == "tuition" ? "school" : "spark",
                 art: p.kind == "depl" ? (p.mode == "medal" ? "medal" : "helmet") : p.kind == "judp" ? p.ctx?["art"] : p.kind == "legacy" ? Art.legacy(p.mode) : p.kind == "fan" ? (p.mode == "mail" ? "actor_fan_mail" : "actor_private_security") : ["trial": "gavel", "arrest": "police_badge", "lawyer": "lawyer", "plea": "plea", "riot": "riot", "nolicense": "pulled_over", "carpet": "red_carpet", "award": "award_trophy", "scandal": "paparazzi", "fan": "fame_star"][p.kind]) {
            VStack(spacing: 9) {
                    Text(p.text).font(Theme.font(14)).foregroundStyle(Theme.text).multilineTextAlignment(.center).padding(.horizontal, 14)
                    if let rows = p.rows { PopupRows(rows: rows) }
                    if let ms = p.meters, !ms.isEmpty { PopupMeters(items: ms.map { ($0.label, $0.value) }) }
                    if let person = p.person { PersonCard(person: person) }
                    if p.choices.count > 1 { Text("What will you do?").font(Theme.font(14)).foregroundStyle(Theme.text) }
                    VStack(spacing: 12) {
                        ForEach(p.choices) { c in BlueButton(text: c.text, enabled: c.ok, note: c.note) { store.choose(c.id) } }
                    }.padding(.horizontal, 28)
                    if p.kind == "event" {
                        Button { store.surprise() } label: {
                            HStack(spacing: 8) { Image(systemName: "dice.fill"); Text("Surprise me!").underline() }
                                .font(Theme.font(17, .medium)).foregroundStyle(Color(hex: 0x59A9FF))
                        }.padding(.top, 2)
                    }
            }
        }
    }
}

/// Acceptance speech: three sliders (gratitude, length, smugness) set the tone.
struct SpeechPopup: View {
    @Environment(GameStore.self) private var store
    var p: Pending
    @State private var grat = 50.0
    @State private var len = 50.0
    @State private var smug = 50.0

    var body: some View {
        PopupBox(border: Color(hex: 0x2FB36B), banner: p.cat, title: "Acceptance Speech", icon: "star.fill", art: "award_trophy") {
            VStack(spacing: 9) {
                Text(p.text).font(Theme.font(14)).foregroundStyle(Theme.text).multilineTextAlignment(.center).padding(.horizontal, 14)
                slider("Gratitude", "Modest", "Grateful", $grat)
                slider("Length", "Short", "Long", $len)
                slider("Smugness", "Humble", "Smug", $smug)
                BlueButton(text: "Give the speech") { store.giveSpeech(Int(grat), Int(len), Int(smug)) }.padding(.horizontal, 28)
            }
        }
    }

    private func slider(_ label: String, _ lo: String, _ hi: String, _ v: Binding<Double>) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            HStack { Text(label).font(Theme.font(15, .bold)).foregroundStyle(Theme.sky); Spacer(); Text("\(lo) – \(hi)").font(Theme.font(12)).foregroundStyle(Theme.text) }
            Slider(value: v, in: 0...100, step: 1).tint(Theme.blue)
        }.padding(.horizontal, 18)
    }
}

/// Tenant move-out: a flat option list. Each row says what it does; one Confirm at the bottom. Fits on screen without scrolling.
struct MoveOutPopup: View {
    @Environment(GameStore.self) private var store
    var p: Pending
    @State private var sel = 0

    var body: some View {
        let _ = store.rev
        PopupBox(border: Theme.ember, banner: p.whoRel ?? "Tenant", bannerName: p.who, faces: store.game.promptPeople(p.text, who: p.who).map { PortraitIdentity($0) }, bannerColor: Theme.ember, title: p.title.isEmpty ? "Tenant Moved Out" : p.title, icon: "house.fill") {
            VStack(spacing: 9) {
                Text(p.text).font(Theme.font(14)).foregroundStyle(Theme.text).multilineTextAlignment(.center).padding(.horizontal, 14)
                if let rows = p.rows { PopupRows(rows: rows) }
                VStack(spacing: 0) {
                    ForEach(p.choices) { c in
                        row(c)
                        if c.id != p.choices.last?.id { Rectangle().fill(Color(hex: 0x2A2E32)).frame(height: 1) }
                    }
                }
                .overlay(RoundedRectangle(cornerRadius: 8).stroke(Color(hex: 0x31353A), lineWidth: 1))
                .clipShape(RoundedRectangle(cornerRadius: 8))
                .padding(.horizontal, 14)
                BlueButton(text: "Confirm") { store.choose(sel) }.padding(.horizontal, 28)
            }
        }
    }

    private func row(_ c: PChoice) -> some View {
        let on = c.id == sel
        return HStack(alignment: .top, spacing: 10) {
            Circle().strokeBorder(on ? Color(hex: 0x59C2FF) : Color(hex: 0x5A626C), lineWidth: 2)
                .background(Circle().fill(on ? Color(hex: 0x59C2FF) : .clear).padding(4))
                .frame(width: 16, height: 16).padding(.top, 2)
            VStack(alignment: .leading, spacing: 2) {
                Text(c.text).font(Theme.font(14, .bold)).foregroundStyle(.white)
                if let s = c.sub { Text(s).font(Theme.font(12)).foregroundStyle(Color(hex: 0x9AA4B2)) }
            }
            Spacer(minLength: 0)
        }
        .padding(.horizontal, 10).padding(.vertical, 7)
        .background(on ? Color(hex: 0x1D2A38) : .clear)
        .contentShape(Rectangle())
        .onTapGesture { sel = c.id }
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(on ? [.isButton, .isSelected] : .isButton)
    }
}

/// Dark striped "Label: value" table used inside popups.
struct PopupRows: View {
    var rows: [[String]]
    var body: some View {
        VStack(spacing: 0) {
            ForEach(Array(rows.enumerated()), id: \.offset) { i, r in
                Text("\(r[0]): \(r.count > 1 ? r[1] : "")").font(Theme.font(13, .bold)).foregroundStyle(Theme.text)
                    .frame(maxWidth: .infinity).padding(.vertical, 5)
                    .background(i % 2 == 0 ? Color(hex: 0x1B1D1F) : Color(hex: 0x26292B))
            }
        }.padding(.horizontal, 14)
    }
}

struct PersonCard: View {
    var person: Person
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 12) {
                LifePortrait(PortraitIdentity(person), 46)
                VStack(alignment: .leading) {
                    Text("\(person.first) \(person.last)").font(Theme.font(17, .bold)).foregroundStyle(Theme.text)
                    Text("Age \(person.age)\(person.occ.map { " · \($0)" } ?? "")").font(Theme.font(12)).foregroundStyle(Theme.muted)
                }
            }
            if let f = person.actorFame { StatBarRow(label: "Fame", value: f, color: Theme.yellow) }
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
        let _ = store.rev
        let border = m.tone == "yes" ? Color(hex: 0x2FB36B) : m.tone == "no" ? Theme.ember : Theme.ember
        PopupBox(border: border, banner: m.kicker, faces: (m.folks ?? store.game.promptPeople(m.title + " " + m.body)).map { PortraitIdentity($0) }, bannerColor: border, title: m.title, icon: m.icon ?? (m.tone == "no" ? "x" : "spark"), art: m.art) {
            VStack(spacing: 12) {
                Text(m.body).font(Theme.font(16)).foregroundStyle(Theme.text).multilineTextAlignment(.center).padding(.horizontal, 18)
                ForEach(m.bars) { b in
                    HStack {
                        StatBarRow(label: b.label, value: b.value, color: b.inverted ? Theme.coral : nil, from: store.pagesOpen ? b.value : b.value - b.delta, good: (b.delta > 0) != b.inverted)
                        Text(Fmt.signed(b.delta)).font(Theme.font(12, .bold)).foregroundStyle((b.delta > 0) != b.inverted ? Theme.green : Theme.coral).frame(width: 34, alignment: .trailing)
                    }.padding(.horizontal, 18)
                }
                if m.money != 0 { Text(Fmt.signedMoney(m.money)).font(Theme.font(20, .bold)).foregroundStyle(m.money > 0 ? Theme.green : Theme.coral) }
                if !m.rows.isEmpty { PopupRows(rows: m.rows) }
                if let f = m.field { MiniMineField(f: f) }
                PopupMeters(items: m.meters.map { ($0.label, $0.value) }, tones: Dictionary(m.meters.compactMap { meter in meter.tone.map { (meter.label, $0) } }, uniquingKeysWith: { first, _ in first }), deltas: Dictionary(m.meters.compactMap { meter in meter.delta.map { (meter.label, $0) } }, uniquingKeysWith: { first, _ in first }), inverted: Set(m.meters.filter { $0.inverted }.map { $0.label }))
                BlueButton(text: "OK") { store.modal = nil }.padding(.horizontal, 28)
            }
        }
    }
}

/// "Buy this brand new … today!" popup: details table plus blue buttons and a close X.
struct BuyPopup: View {
    @Environment(GameStore.self) private var store
    var info: PurchaseInfo
    @State private var pick = 0
    @State private var pick2 = 0
    @State private var amount: Int? = nil
    @State private var shares: [Int] = []
    @State private var picks: [Int] = []

    private func formRow(_ i: Int) -> some View {
        let f = info.forms[i]
        return VStack(alignment: .leading, spacing: 4) {
            Text(f.label).font(Theme.font(15, .bold)).foregroundStyle(Theme.sky)
            Dropdown(selection: Binding(get: { String(i < picks.count ? picks[i] : f.val) }, set: { v in if i < picks.count { picks[i] = Int(v) ?? f.val } }),
                     options: f.values.indices.map { (String(f.values[$0]), f.names[$0]) }, boxed: true)
        }.padding(.horizontal, 18)
    }
    private func rangeText(_ n: Int) -> String {
        if info.rangeMoney { return Fmt.money(n) }
        if info.rangeLines != nil { return Fmt.grp(n) }
        if let p = info.rangePrice { return Fmt.grp(n) + " · " + Fmt.big(jsRound(Double(n) * p)) }
        return info.rangeEach.map { Fmt.count(n, each: $0) } ?? Fmt.money(n)
    }
    /// What the slider's number means: what it costs, and every year after. Bad news is red.
    private func sumRows(_ L: [(String, String, Bool)]) -> some View {
        VStack(spacing: 6) {
            ForEach(L.indices, id: \.self) { i in HStack { Text(L[i].0).foregroundStyle(Theme.muted); Spacer(); Text(L[i].1).bold().foregroundStyle(L[i].2 ? Theme.coral : Theme.text) } }
        }.font(Theme.font(15)).padding(.horizontal, 18)
    }
    /// A long prompt sits closer together, so its last button is on screen.
    private var tight: Bool { info.rows.count + info.meters.count + info.split.count * 2 + info.displayButtons.count + (info.chart != nil ? 4 : 0) >= 11 }
    private var answers: [Int] {
        if !info.forms.isEmpty { return picks.count == info.forms.count ? picks : info.forms.map { $0.val } }
        return info.split.isEmpty ? [] : shares.count == info.split.count ? shares : info.split.map { $0.1 }
    }

    /// On a small phone, or when the prompt is long, a few buttons stay put at the bottom and the rest scrolls above them.
    private var pinned: Bool {
        let long = info.rows.count + info.meters.count + info.forms.count * 2 + info.displayButtons.count >= 10
        return (long || UIScreen.main.bounds.height <= 700) && info.displayButtons.count <= 4
    }
    private var choices: some View {
        VStack(spacing: tight || pinned ? 9 : 12) {
            ForEach(Array(info.displayButtons.enumerated()), id: \.offset) { (_, b) in
                BlueButton(text: b.0, enabled: info.note.isEmpty || info.isDismissal(b)) {
                    if info.pact != nil { store.confirmPerson(b.1, info.rangeMax > info.rangeMin ? amount ?? info.rangeVal : info.rangePrice != nil || info.lid == "inv:" && info.rangeMax > 0 ? info.rangeMax : pick + 100 * pick2, split: answers) }
                    else { store.confirmBuy(b.1) }
                }
            }
        }.padding(.horizontal, 22)
    }

    var body: some View {
        let _ = store.rev
        PopupBox(banner: info.who?.1 ?? info.cat, bannerName: info.who?.0, faces: store.game.promptPeople(info.title + " " + info.desc, who: info.who?.0, guess: !(info.pact == "biz" && info.cat == "Business")).map { PortraitIdentity($0) }, title: info.title, icon: info.icon, art: info.art, pic: info.pic, foot: pinned ? AnyView(choices) : nil) {
            VStack(spacing: tight ? 8 : 12) {
                Text(info.desc).font(Theme.font(tight ? 15 : 16)).foregroundStyle(Theme.text).multilineTextAlignment(.center).padding(.horizontal, 18)
                VStack(spacing: 0) {
                    ForEach(Array(info.rows.enumerated()), id: \.offset) { (i, r) in
                        (Text("\(r.0): ").bold() + Text(r.1)).font(Theme.font(tight ? 14 : 17)).foregroundStyle(Theme.text).multilineTextAlignment(.center)
                            .frame(maxWidth: .infinity).padding(.vertical, tight ? 4 : 9)
                            .background(i % 2 == 0 ? Color(hex: 0x1D1F21) : Color(hex: 0x26292B))
                    }
                }.padding(.horizontal, 18)
                PopupMeters(items: info.meters.map { ($0.0, $0.1) })
                if let a = info.chart { PriceChart(asset: a).padding(.horizontal, 14) }
                if !info.paper.isEmpty { Newspaper(name: info.paperName, lines: info.paper) }
                if !info.options.isEmpty {
                    VStack(alignment: .leading, spacing: 6) {
                        Text(info.formLabel).font(Theme.font(15, .bold)).foregroundStyle(Theme.sky)
                        Picker(info.formLabel, selection: $pick) {
                            ForEach(Array(info.options.enumerated()), id: \.offset) { (i, o) in Text(o).tag(i) }
                        }.pickerStyle(.menu).tint(.white).frame(maxWidth: .infinity, alignment: .leading)
                            .padding(.horizontal, 10).background(Color.black, in: RoundedRectangle(cornerRadius: 6))
                    }.padding(.horizontal, 18)
                }
                if !info.options2.isEmpty {
                    VStack(alignment: .leading, spacing: 6) {
                        Text(info.formLabel2).font(Theme.font(15, .bold)).foregroundStyle(Theme.sky)
                        Picker(info.formLabel2, selection: $pick2) {
                            ForEach(Array(info.options2.enumerated()), id: \.offset) { (i, o) in Text(o).tag(i) }
                        }.pickerStyle(.menu).tint(.white).frame(maxWidth: .infinity, alignment: .leading)
                            .padding(.horizontal, 10).background(Color.black, in: RoundedRectangle(cornerRadius: 6))
                    }.padding(.horizontal, 18)
                }
                if info.rangeMax > info.rangeMin {
                    ExactSlider(label: info.formLabel, lo: info.rangeMin, hi: info.rangeMax, curved: info.rangeCurved, cap: info.rangeEach != nil || info.rangePrice != nil || info.rangeLines != nil ? info.rangeCap ?? info.rangeMax : nil, text: rangeText,
                                value: Binding(get: { amount ?? info.rangeVal }, set: { amount = min(info.rangeCap ?? info.rangeMax, info.rangeMin + jsRound(Double($0 - info.rangeMin) / Double(info.rangeStep)) * info.rangeStep) })).padding(.horizontal, 18)
                    if let f = info.rangeLines { sumRows(f(amount ?? info.rangeVal)) }
                }
                else if info.rangePrice != nil, info.rangeMax > 0 { Text("\(info.formLabel): \(rangeText(info.rangeMax))").font(Theme.font(15, .bold)).foregroundStyle(Theme.text) }
                ForEach(info.forms.indices, id: \.self) { formRow($0) }
                if !info.split.isEmpty { SplitSliders(info: info, shares: $shares) }
                if !info.warn.isEmpty { Text(info.warn).font(Theme.font(14, .bold)).foregroundStyle(Theme.yellow).multilineTextAlignment(.center).padding(.horizontal, 18) }
                if !info.note.isEmpty { Text(info.note).font(Theme.font(14, .bold)).foregroundStyle(Theme.yellow).multilineTextAlignment(.center).padding(.horizontal, 18) }
                if !pinned { choices }
            }
        }
        .environment(\.popupClose, info.allowsAutomaticDismissal ? Optional<() -> Void>({ store.buy = nil }) : nil)
        .onAppear { pick = info.pickVal; pick2 = info.pick2Val; shares = info.split.map { $0.1 }; picks = info.forms.map { $0.val } }
        .onChange(of: info) { _, n in pick = n.pickVal; pick2 = n.pick2Val; amount = nil; shares = n.split.map { $0.1 }; picks = n.forms.map { $0.val } }
    }
}

/// Sliders that share one pot of money: pushing one up can never take more than what is left.
struct SplitSliders: View {
    @Environment(GameStore.self) private var store
    var info: PurchaseInfo
    @Binding var shares: [Int]
    private func share(_ i: Int) -> Int { i < shares.count ? shares[i] : info.split[i].1 }
    private func part(_ i: Int) -> Int { info.splitTotal * share(i) / 100 }
    private func set(_ i: Int, _ v: Int) {
        var a = info.split.indices.map { share($0) }
        a[i] = min(max(0, v), 100 - a.indices.filter { $0 != i }.reduce(0) { $0 + a[$1] })
        shares = a
    }
    /// With notes, each part says how much it matters and what the money buys, as you move it.
    @ViewBuilder private func rated(_ i: Int) -> some View {
        let n = store.game.c.dir?.proj.map { store.game.dirRate($0, i, part(i)) } ?? 0
        HStack(alignment: .firstTextBaseline) {
            VStack(alignment: .leading, spacing: 0) {
                Text(info.split[i].0).font(Theme.font(15, .bold)).foregroundStyle(Theme.sky)
                Text(info.splitNotes[i]).font(Theme.font(12)).foregroundStyle(Theme.muted)
            }
            Spacer()
            VStack(alignment: .trailing, spacing: 0) {
                Text(Fmt.money(part(i))).font(Theme.font(15, .bold)).foregroundStyle(Theme.text)
                Text("Rating \(n)/100").font(Theme.font(12, .bold)).foregroundStyle(Theme.barColor(n))
            }
        }
    }
    private func line(_ name: String, _ n: Int) -> some View {
        HStack { Text(name).font(Theme.font(15, .bold)).foregroundStyle(Theme.sky); Spacer(); Text(Fmt.money(n)).font(Theme.font(15, .bold)).foregroundStyle(Theme.text) }
    }
    var body: some View {
        let _ = store.rev
        VStack(alignment: .leading, spacing: 4) {
            ForEach(info.split.indices, id: \.self) { i in
                if i < info.splitNotes.count { rated(i) } else { line(info.split[i].0, part(i)) }
                Slider(value: Binding(get: { Double(share(i)) }, set: { set(i, Int($0.rounded())) }), in: 0...100).frame(height: 26).accessibilityLabel(info.split[i].0)
            }
            Divider().overlay(Theme.muted)
            line(info.formLabel, info.splitTotal - info.split.indices.reduce(0) { $0 + part($1) })
        }.padding(.horizontal, 18)
    }
}

/// Pick a ring from what you own (or an onion ring) and a venue, then propose.
struct ProposePopup: View {
    @Environment(GameStore.self) private var store
    var personID: String
    @State private var ring = 0
    @State private var venue = ""

    var body: some View {
        let _ = store.rev
        let g = store.game, rings = g.proposalRings(), venues = g.venues()
        let name = g.person(personID)?.first ?? "them"
        PopupBox(banner: "Proposal", title: "Pop the Question", icon: "ring") {
            VStack(alignment: .leading, spacing: 12) {
                Text("Choose a ring and a place to propose to \(name). Where you do it matters.")
                    .font(Theme.font(16)).foregroundStyle(Theme.text).multilineTextAlignment(.center).frame(maxWidth: .infinity)
                Text("Ring").font(Theme.font(14, .bold)).foregroundStyle(Theme.muted)
                Dropdown(selection: Binding(get: { String(ring) }, set: { ring = Int($0) ?? ring }),
                         options: rings.map { (String($0.idx), $0.name + ($0.cost > 0 ? " · \(Fmt.money($0.cost))" : "") + ($0.fake ? " (costume)" : "")) }, boxed: true)
                if rings.first?.onion == true {
                    Text("You don't own any jewelry. Go to a jeweler and buy a ring first, or... improvise.")
                        .font(Theme.font(14, .bold)).foregroundStyle(Theme.yellow)
                }
                Text("Venue").font(Theme.font(14, .bold)).foregroundStyle(Theme.muted)
                Dropdown(selection: $venue, options: venues.map { ($0.id, $0.name + ($0.cost > 0 ? " · \(Fmt.money($0.cost))" : "")) }, boxed: true)
                BlueButton(text: "Propose") { store.confirmPropose(ring: rings.contains { $0.idx == ring } ? ring : rings[0].idx, venue: venue.isEmpty ? venues[0].id : venue) }
            }.padding(.horizontal, 22)
        }
        .environment(\.popupClose, { store.proposeFor = nil })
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
            VStack(spacing: 14) {
                Text("Question \(exam.i + 1) of \(exam.qs.count)").font(Theme.font(14, .bold)).foregroundStyle(Theme.muted)
                Text(q.q).font(Theme.font(18)).foregroundStyle(Theme.text).multilineTextAlignment(.center).padding(.horizontal, 18)
                VStack(spacing: 12) {
                    ForEach(Array(q.o.enumerated()), id: \.offset) { (i, t) in BlueButton(text: t) { store.answerExam(i) } }
                }.padding(.horizontal, 22)
            }
        }
        .environment(\.popupClose, { store.exam = nil })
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
            if hidden { RoundedRectangle(cornerRadius: 5).stroke(Color(hex: 0xF4F1EA), lineWidth: 3).padding(2) }
            else {
                VStack(spacing: 0) { Text(Game.cardText(r)).font(Theme.font(19, .bold)); Text(suit).font(Theme.font(17)) }
                    .foregroundStyle(red ? Color(hex: 0xD4261C) : .black)
            }
        }.frame(width: 46, height: 64).shadow(radius: 3)
    }
    /// Seconds before this card is dealt: you, dealer, you, dealer; hits are instant; the dealer draws after the hole card flips.
    private func dealDelay(_ who: String, _ i: Int) -> Double {
        if i < 2 { return Double(i * 2 + (who == "d" ? 1 : 0)) * 0.3 }
        return who == "d" && cs.phase == "done" ? 0.65 + Double(i - 2) * 0.35 : 0
    }
    private func hand(_ h: [Int], hideSecond: Bool, who: String) -> some View {
        HStack(spacing: 6) {
            ForEach(h.indices.map { CardSlot(id: "\(cs.round)\(who)\($0)\(hideSecond && $0 == 1 ? "b" : "f")", i: $0, r: h[$0]) }, id: \.id) { slot in
                let i = slot.i, hidden = hideSecond && i == 1
                cardView(slot.r, i, hidden: hidden)
                    .transition(.asymmetric(
                        insertion: (who == "d" && i == 1 && !hidden && cs.phase == "done" ? AnyTransition.modifier(active: FlipFX(on: true), identity: FlipFX(on: false)).animation(.easeOut(duration: 0.5)) : AnyTransition.modifier(active: DealFX(on: true), identity: DealFX(on: false)).animation(.timingCurve(0.18, 0.8, 0.3, 1, duration: 0.5).delay(dealDelay(who, i)))),
                        removal: .opacity))
            }
        }.frame(minHeight: 66)
    }
    /// Time the table animation takes, so the result and buttons appear only afterwards.
    private var animTime: Double {
        switch cs.game {
        case "blackjack": return cs.phase == "bet" ? 0 : cs.phase == "done" ? 1.0 + Double(max(0, cs.d.count - 2)) * 0.35 : cs.p.count == 2 ? 1.4 : 0.6
        case "craps": return cs.dice.isEmpty ? 0 : 1.1
        case "roulette": return cs.spin == nil ? 0 : 3.7
        case "slots": return cs.phase == "done" ? 2.0 : 0
        case "highlow": return cs.phase == "bet" ? 0 : 0.9
        case "holdem": return cs.phase == "bet" ? 0 : cs.phase == "done" ? 1.0 : cs.stage == 0 ? 1.5 : cs.stage == 1 ? 1.2 : 0.8
        case "keno": return cs.phase == "done" ? Double(cs.draw.count) * 0.09 + 0.6 : 0
        case "sports": return cs.phase == "done" ? 2.4 : 0
        case "fights": return cs.phase == "done" ? Double(cs.res?.rounds ?? 3) * 0.7 + 0.5 : 0
        default: return 0
        }
    }
    private var animKey: String { "\(cs.round)|\(cs.phase)|\(cs.p.count)|\(cs.d.count)|\(cs.rolls)|\(cs.spin ?? -1)|\(cs.streak)|\(cs.stage)|\(cs.reveal)" }
    @State private var settledKey = ""
    private var ready: Bool { animTime == 0 || settledKey == animKey }
    private func label(_ t: String) -> some View { Text(t).font(Theme.font(13, .bold)).foregroundStyle(Theme.muted) }

    var body: some View {
        let _ = store.rev
        let g = store.game, c = store.c
        PopupBox(banner: "Casino", title: cs.name, icon: "dice") {
            VStack(spacing: 8) {
                (Text("Cash ") + Text(Fmt.money(c.money)).bold() + Text(" · Session ") + Text((cs.net >= 0 ? "+" : "−") + Fmt.money(abs(cs.net))).bold().foregroundColor(cs.net >= 0 ? Theme.green : Theme.coral))
                    .font(Theme.font(14)).foregroundStyle(Theme.muted)
                if cs.phase == "bet" { Text(Game.casinoHelp(cs.game)).font(Theme.font(12)).foregroundStyle(Color(hex: 0x8FA6C4)).multilineTextAlignment(.center).padding(.horizontal, 16) }
                table
                if !cs.msg.isEmpty {
                    Text(cs.msg).font(Theme.font(16, .bold)).multilineTextAlignment(.center).padding(.horizontal, 16)
                        .opacity(ready ? 1 : 0).animation(.easeIn(duration: 0.25), value: ready)
                        .foregroundStyle(cs.phase == "done" ? (cs.last > 0 ? Theme.green : cs.last < 0 ? Theme.coral : Theme.text) : Theme.text)
                }
                VStack(spacing: 10) { buttons(g, c.money) }.padding(.horizontal, 24)
                    .opacity(ready ? 1 : 0).allowsHitTesting(ready).animation(.easeIn(duration: 0.25), value: ready)
            }
            .task(id: animKey) {
                let key = animKey, t = animTime
                if t > 0 { try? await Task.sleep(nanoseconds: UInt64(t * 1_000_000_000)) }
                if !Task.isCancelled { settledKey = key }
            }
        }
    }

    @ViewBuilder private var table: some View {
        if cs.phase == "bet" {
            if cs.game == "craps" { crapsTable; label("Tap the Pass line or Don't pass bar, then set your bet") }
            betSlider
        } else if cs.game == "blackjack" {
            let hide = cs.phase == "play"
            label("Dealer" + (hide ? "" : " · \(Game.handTotal(cs.d))")); hand(cs.d, hideSecond: hide, who: "d")
            label("You · \(Game.handTotal(cs.p)) · bet \(Fmt.money(cs.bet))"); hand(cs.p, hideSecond: false, who: "p")
        } else if cs.game == "craps" {
            crapsTable
            label("\(cs.pass ? "Pass line" : "Don't pass") · bet \(Fmt.money(cs.bet)) · \(cs.point.map { "Point is \($0)" } ?? "Come-out roll")")
        } else if cs.game == "roulette" {
            let spinNow: RouletteSpin? = cs.phase == "pick" ? nil : rSpin
            RouletteWheel(spin: spinNow).frame(width: 170, height: 170)
            label(cs.phase == "pick" ? (pick == nil ? "Tap the table to place your bet" : "Bet \(Fmt.money(cs.bet)) on \(rLabel(pick!))") : "Bet \(Fmt.money(cs.bet)) on \(rLabel(pick ?? ""))")
            rouletteTable(live: cs.phase == "pick", win: ready ? cs.spin : nil)
        } else if cs.game == "slots" {
            HStack(spacing: 10) {
                if cs.reels.isEmpty { ForEach(0..<3, id: \.self) { _ in Text("❔").font(.system(size: 52)) } }
                else { ForEach(Array(cs.reels.enumerated()), id: \.offset) { (i, r) in Tumble(final: r, pool: ["🍒", "🍋", "🔔", "⭐", "7️⃣", "💎"], dur: 0.9 + Double(i) * 0.45, key: "\(cs.round)-\(i)", size: 52, rotates: false) } }
            }.padding(.horizontal, 12).background(Color(hex: 0x0B1626), in: RoundedRectangle(cornerRadius: 12))
                .overlay(alignment: .trailing) { SlotLever(pulled: !cs.reels.isEmpty).id("lv\(cs.round)").offset(x: 26) }
            label("Bet \(Fmt.money(cs.bet))")
        } else if cs.game == "highlow" {
            label("Bet \(Fmt.money(cs.bet)) · streak \(cs.streak)" + (cs.streak > 0 ? " · pays \(String(format: "%.2f", cs.mult))×" : ""))
            HStack(spacing: 6) {
                ForEach(Array(cs.hist.suffix(2).enumerated()), id: \.offset) { (i, r) in faceCard(r, r * 3 % 4, id: "h\(cs.round)-\(cs.hist.count - 2 + i)").opacity(0.45).scaleEffect(0.82) }
                faceCard(cs.cur, cs.cur * 3 % 4, deal: cs.hist.isEmpty ? 0 : nil, flip: cs.hist.isEmpty ? nil : 0, id: "h\(cs.round)-\(cs.hist.count)").scaleEffect(1.25).padding(.vertical, 10).padding(.horizontal, 6)
            }
        } else if cs.game == "shuffle" {
            ShuffleTable(cs: cs) { slot in act("pick", "\(slot)") }
        } else if cs.game == "keno" {
            kenoTable
        } else if cs.game == "holdem" {
            let vis = cs.reveal ? 5 : [0, 3, 4, 5][min(cs.stage, 3)]
            let prev = cs.reveal ? [0, 3, 4, 5][min(cs.stage, 3)] : [0, 0, 3, 4][min(cs.stage, 3)]
            let r = "w\(cs.round)"
            label("Dealer")
            // Deal order: you, dealer, you, dealer; community cards drop in one after another; the dealer's cards flip at the showdown.
            HStack(spacing: 6) { ForEach(0..<2, id: \.self) { i in
                if cs.reveal { faceCard(cs.opp[i][0], cs.opp[i][1], flip: 0.25, id: "\(r)or\(i)") }
                else { faceCard(0, 0, hidden: true, deal: Double(i * 2 + 1) * 0.3, id: "\(r)ob\(i)") }
            } }
            label("Board")
            HStack(spacing: 4) { ForEach(0..<5, id: \.self) { i in
                if i < vis { faceCard(cs.board[i][0], cs.board[i][1], deal: Double(max(0, i - prev)) * 0.3, id: "\(r)b\(i)") }
                else { RoundedRectangle(cornerRadius: 7).strokeBorder(Color.white.opacity(0.3), style: StrokeStyle(lineWidth: 2, dash: [4])).frame(width: 46, height: 64) }
            } }
            label("You · stake \(Fmt.money(Int(Double(cs.bet) * cs.mult))) · house takes 15% of wins")
            HStack(spacing: 6) { ForEach(0..<2, id: \.self) { i in faceCard(cs.me[i][0], cs.me[i][1], deal: Double(i * 2) * 0.3, id: "\(r)m\(i)") } }
        } else if cs.game == "sports" || cs.game == "fights" {
            matchTable
        }
    }

    /// A playing card from a rank 2...14 and a suit 0...3.
    private func faceCard(_ r: Int, _ s: Int, hidden: Bool = false, deal: Double? = nil, flip: Double? = nil, id: String = "") -> some View {
        let suits = ["♠", "♥", "♦", "♣"], red = s == 1 || s == 2
        let rank = [11: "J", 12: "Q", 13: "K", 14: "A"][r] ?? String(r)
        return ZStack {
            RoundedRectangle(cornerRadius: 7).fill(hidden ? Color(hex: 0x1B4F9C) : Color(hex: 0xF4F1EA))
            if hidden { RoundedRectangle(cornerRadius: 5).stroke(Color(hex: 0xF4F1EA), lineWidth: 3).padding(2) }
            else { VStack(spacing: 0) { Text(rank).font(Theme.font(19, .bold)); Text(suits[s]).font(Theme.font(17)) }.foregroundStyle(red ? Color(hex: 0xD4261C) : .black) }
        }.frame(width: 46, height: 64).shadow(radius: 3)
            .modifier(CardMotion(deal: deal, flip: flip)).id(id)
    }

    @State private var kSel: [Int] = []
    @State private var kShown = 0
    @ViewBuilder private var kenoTable: some View {
        let done = cs.phase == "done"
        label(done ? "Bet \(Fmt.money(cs.bet)) · \(cs.hits) hits" : "Mark 10 numbers · \(kSel.count)/10")
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 3), count: 10), spacing: 3) {
            ForEach(1...80, id: \.self) { n in
                let di = done ? (cs.draw.firstIndex(of: n) ?? -1) : -1, shown = di >= 0 && di < kShown, mine = done ? cs.mine.contains(n) : kSel.contains(n)
                let hit = shown && mine
                Button {
                    if !done { if let i = kSel.firstIndex(of: n) { kSel.remove(at: i) } else if kSel.count < 10 { kSel.append(n) } }
                } label: {
                    Text("\(n)").font(Theme.font(11, .bold)).frame(maxWidth: .infinity, minHeight: 23)
                        .foregroundStyle(hit ? Color(hex: 0x06301B) : mine && !done ? Color(hex: 0x3A2A00) : .white)
                        .background(hit ? Color(hex: 0x5EE6A8) : shown ? Color(hex: 0x2F8FE0) : mine ? Color(hex: 0xFFC857) : Color(hex: 0x0B3F25), in: RoundedRectangle(cornerRadius: 5))
                        .overlay(RoundedRectangle(cornerRadius: 5).stroke(mine ? Color.white : Color(hex: 0xD9B86A).opacity(0.4), lineWidth: 1.5))
                }.buttonStyle(.plain).disabled(done)
            }
        }
        .task(id: "\(cs.round)|\(cs.phase)") {
            kShown = 0
            guard cs.phase == "done" else { return }
            for i in 0..<cs.draw.count {
                try? await Task.sleep(nanoseconds: 90_000_000)
                if Task.isCancelled { return }
                withAnimation(.easeOut(duration: 0.2)) { kShown = i + 1 }
            }
        }
    }

    @ViewBuilder private var matchTable: some View {
        if cs.phase == "done", let r = cs.res, r.i < cs.games.count {
            let g = cs.games[r.i], fight = cs.game == "fights", wn = r.aWins ? g.a : g.b
            label("You backed \(r.side == "a" ? g.a : g.b) · bet \(Fmt.money(cs.bet))")
            if !fight {
                VStack(spacing: 4) {
                    HStack { Text("").frame(width: 96, alignment: .leading); ForEach(1...4, id: \.self) { q in Text("\(q)").frame(maxWidth: .infinity) }; Text("T").frame(maxWidth: .infinity) }
                        .font(Theme.font(11, .bold)).foregroundStyle(Theme.muted)
                    ForEach(0..<2, id: \.self) { t in
                        let z = t == 0 ? r.A : r.B
                        HStack {
                            Text(t == 0 ? g.a : g.b).font(Theme.font(12, .bold)).lineLimit(2).frame(width: 96, alignment: .leading)
                            ForEach(0..<4, id: \.self) { q in Text("\(z[q])").frame(maxWidth: .infinity).modifier(Reveal(delay: Double(q) * 0.45)) }
                            Text("\(z.reduce(0, +))").foregroundStyle(Color(hex: 0xFFD96A)).frame(maxWidth: .infinity).modifier(Reveal(delay: 1.9))
                        }.font(Theme.font(13, .bold)).foregroundStyle(Color(hex: 0xF4F1EA))
                    }
                }.padding(.horizontal, 6)
            } else {
                let lines = (1...max(1, r.rounds)).map { k in
                    k == r.rounds && r.ko ? "Round \(k): \(wn) ends it!" : "Round \(k): " + ["Both trade heavy shots.", "Jabs and footwork, nobody blinks.", "A big swing lands clean.", "Clinch after clinch.", "The crowd is on its feet."][(k + r.i) % 5]
                }
                VStack(spacing: 3) { ForEach(Array(lines.enumerated()), id: \.offset) { (k, t) in Text(t).font(Theme.font(13, .bold)).foregroundStyle(Color(hex: 0xF4F1EA)).modifier(Reveal(delay: Double(k) * 0.7)) } }
            }
        } else {
            VStack(spacing: 6) {
                ForEach(Array(cs.games.enumerated()), id: \.offset) { (i, g) in
                    HStack(spacing: 4) {
                        sideButton(g.a, g.payA) { act("pick", "\(i)a") }
                        Text("vs").font(Theme.font(11, .bold)).foregroundStyle(Color(hex: 0xCFE6D7))
                        sideButton(g.b, g.payB) { act("pick", "\(i)b") }
                    }
                }
            }
        }
    }
    private func sideButton(_ name: String, _ pay: Double, _ action: @escaping () -> Void) -> some View {
        Button(action: action) {
            VStack(spacing: 1) {
                Text(name).font(Theme.font(12, .bold)).foregroundStyle(Color(hex: 0xF4F1EA)).multilineTextAlignment(.center).lineLimit(3)
                Text("pays " + String(format: "%.2f", pay) + "×").font(Theme.font(12, .bold)).foregroundStyle(Color(hex: 0xFFD96A))
            }.frame(maxWidth: .infinity, minHeight: 44).padding(.horizontal, 4)
                .background(Color(hex: 0x0B3F25), in: RoundedRectangle(cornerRadius: 9)).overlay(RoundedRectangle(cornerRadius: 9).stroke(Color(hex: 0xD9B86A), lineWidth: 2))
        }.buttonStyle(.plain)
    }

    @ViewBuilder private func buttons(_ g: Game, _ money: Int) -> some View {
        if cs.phase == "bet" {
            BlueButton(text: "Place bet · \(Fmt.money(curBet))") { bet(curBet == money ? nil : curBet) }
        } else if cs.phase == "play" && cs.game == "blackjack" {
            BlueButton(text: "Hit") { act("hit") }
            BlueButton(text: "Stand") { act("stand") }
            if cs.p.count == 2 && money >= cs.bet * 2 { BlueButton(text: "Double down") { act("double") } }
        } else if cs.phase == "play" && cs.game == "craps" {
            BlueButton(text: "Roll the dice") { act("roll") }
        } else if cs.phase == "ready" {
            BlueButton(text: "Pull the lever") { act("pull") }
        } else if cs.phase == "play" && cs.game == "highlow" {
            HStack(spacing: 10) {
                BlueButton(text: "Higher", enabled: cs.cur < 14) { act("higher") }
                BlueButton(text: "Lower", enabled: cs.cur > 2) { act("lower") }
            }
            if cs.streak > 0 { Button("Cash out · +\(Fmt.money(max(1, jsRound(Double(cs.bet) * (cs.mult - 1)))))") { act("cash") }.font(Theme.font(16, .semibold)).foregroundStyle(Theme.green).padding(.top, 2) }
        } else if cs.phase == "play" && cs.game == "holdem" {
            HStack(spacing: 10) {
                BlueButton(text: "Fold · lose \(Fmt.money(Int(Double(cs.bet) * cs.mult)))") { act("fold") }
                BlueButton(text: ["See the flop", "See the turn", "See the river", "Showdown"][min(cs.stage, 3)]) { act("call") }
            }
            if cs.stage == 0 && cs.mult == 1 && money >= cs.bet * 2 { Button("Raise · double the stake") { act("raise") }.font(Theme.font(16, .semibold)).foregroundStyle(Theme.blue).padding(.top, 2) }
        } else if cs.phase == "pick" && cs.game == "keno" {
            HStack(spacing: 10) {
                BlueButton(text: "Quick pick") { var s = Set<Int>(); while s.count < 10 { s.insert(Int.random(in: 1...80)) }; kSel = s.sorted() }
                BlueButton(text: "Clear") { kSel = [] }
            }
            BlueButton(text: "Draw the numbers", enabled: kSel.count == 10) { act("draw", kSel.sorted().map(String.init).joined(separator: ",")) }
        } else if cs.phase == "pick" && (cs.game == "shuffle" || cs.game == "sports" || cs.game == "fights") {
            EmptyView()
        } else if cs.phase == "pick" {
            if let k = pick { BlueButton(text: "Lock in bet · pays \(rPays(k)):1") { lock(k) } }
        } else if cs.phase == "done" {
            if money >= 1 && money >= cs.bet { BlueButton(text: "\(cs.game == "slots" ? "Spin again" : cs.game == "keno" ? "Same numbers" : "Play again") · \(Fmt.money(cs.bet))") { store.casinoDo { g.casinoAgain() } } }
            BlueButton(text: "Change bet") { store.casinoDo { g.casinoChangeBet() } }
            Button("Leave the table") { store.casinoDo { g.casinoLeave() } }.font(Theme.font(16, .semibold)).foregroundStyle(Theme.muted).padding(.top, 4)
        }
        if cs.phase == "bet" { Button("Leave the table") { store.casinoDo { g.casinoLeave() } }.font(Theme.font(16, .semibold)).foregroundStyle(Theme.muted).padding(.top, 4) }
    }
    @State private var number = ""
    private var crapsTable: some View {
        let pt = cs.point, bet = cs.phase == "bet", gold = Color(hex: 0xD9B86A), cream = Color(hex: 0xF4F1EA)
        func puck(_ t: String, _ on: Bool) -> some View {
            Text(t).font(Theme.font(10, .bold)).foregroundStyle(on ? .black : .white).frame(width: 26, height: 26)
                .background(on ? Color.white : Color.black, in: Circle()).overlay(Circle().stroke(.white, lineWidth: 2)).shadow(radius: 2)
        }
        func band(_ t: String, _ selected: Bool, _ fill: Color, _ r: CGFloat, _ action: @escaping () -> Void) -> some View {
            Button { if bet { action() } } label: {
                Text(t).font(Theme.font(13, .bold)).tracking(1).foregroundStyle(cream).frame(maxWidth: .infinity).padding(.vertical, 10)
                    .background(fill, in: RoundedRectangle(cornerRadius: r))
                    .overlay(RoundedRectangle(cornerRadius: r).stroke(selected ? Color(hex: 0xFFC857) : gold, lineWidth: selected ? 3 : 2))
                    .overlay(alignment: .trailing) {
                        if selected { Text(bet ? "●" : Fmt.money(cs.bet)).font(Theme.font(10, .bold)).foregroundStyle(Color(hex: 0x3A2A00)).padding(5).frame(minWidth: 28, minHeight: 28)
                            .background(Color(hex: 0xFFD54F), in: Circle()).overlay(Circle().stroke(.white, style: StrokeStyle(lineWidth: 2, dash: [3]))).padding(.trailing, 8) }
                    }
            }.buttonStyle(.plain)
        }
        return VStack(spacing: 5) {
            HStack(spacing: 3) {
                ForEach([4, 5, 6, 8, 9, 10], id: \.self) { n in
                    Text(n == 6 ? "SIX" : n == 9 ? "NINE" : "\(n)").font(Theme.font(15, .bold)).foregroundStyle(cream).frame(maxWidth: .infinity, minHeight: 44)
                        .background(pt == n ? Color.white.opacity(0.1) : .clear, in: RoundedRectangle(cornerRadius: 4))
                        .overlay(RoundedRectangle(cornerRadius: 4).stroke(gold, lineWidth: 1.5))
                        .overlay(alignment: .bottom) { if pt == n { puck("ON", true).offset(y: 6) } }
                }
            }
            HStack(spacing: 4) {
                VStack(spacing: 0) { Text("FIELD").font(Theme.font(12, .bold)); Text("2 · 3 · 4 · 9 · 10 · 11 · 12").font(Theme.font(10)).foregroundStyle(Color(hex: 0xCFE6D7)) }
                    .foregroundStyle(cream).frame(maxWidth: .infinity).padding(.vertical, 6).overlay(RoundedRectangle(cornerRadius: 4).stroke(gold, lineWidth: 1.5)).layoutPriority(2)
                Text("COME").font(Theme.font(12, .bold)).foregroundStyle(cream).frame(maxWidth: .infinity).padding(.vertical, 14).overlay(RoundedRectangle(cornerRadius: 4).stroke(gold, lineWidth: 1.5))
            }
            band("DON'T PASS BAR", !cs.pass, Color(hex: 0x0B3F25), 6) { store.casinoDo { store.game.casinoSetPass(false) } }
            band("PASS LINE", cs.pass, Color(hex: 0x17703F), 14) { store.casinoDo { store.game.casinoSetPass(true) } }
            HStack(spacing: 14) {
                if cs.dice.isEmpty { DieView(v: 1); DieView(v: 6) }
                else { ForEach(Array(cs.dice.enumerated()), id: \.offset) { (i, d) in RollingDie(final: d, key: "\(cs.round)-\(cs.rolls)-\(i)") } }
                if pt == nil { puck("OFF", false) }
            }.frame(maxWidth: .infinity, minHeight: 74).background(Color(hex: 0x0B3F25), in: RoundedRectangle(cornerRadius: 12))
        }.padding(8)
        .background(RadialGradient(colors: [Color(hex: 0x1F7A47), Color(hex: 0x0F5D36)], center: .top, startRadius: 0, endRadius: 260), in: RoundedRectangle(cornerRadius: 16))
        .overlay(RoundedRectangle(cornerRadius: 16).stroke(Color(hex: 0x6B4423), lineWidth: 6))
    }
    @State private var bet: Int? = nil
    @State private var pick: String? = nil
    @State private var rSpin: RouletteSpin? = nil
    private func rLabel(_ k: String) -> String {
        if k.isEmpty { return "…" }
        if k.hasPrefix("n") { return "number " + k.dropFirst() }
        return (Game.rouletteBets.first { $0.key == k }?.label ?? k).lowercased()
    }
    private func rPays(_ k: String) -> Int { k.hasPrefix("n") ? 35 : (Game.rouletteBets.first { $0.key == k }?.mult ?? 1) }
    private func lock(_ k: String) {
        store.casinoDo { if let e = store.game.casinoAct("pick", k) { store.game.casino?.msg = e } }
        if let n = store.game.casino?.spin { rSpin = RouletteSpin.start(n) }
    }
    private var minBet: Int { min(10, store.c.money) }
    private var curBet: Int {
        let mx = store.c.money
        return max(minBet, min(mx, bet ?? (cs.bet > 0 ? cs.bet : 100)))
    }
    private var betSlider: some View {
        let mx = store.c.money
        return VStack(spacing: 6) {
            Text("How much do you want to bet?").font(Theme.font(16, .bold)).foregroundStyle(Theme.text)
            Text(Fmt.money(curBet)).font(Theme.font(32, .bold)).foregroundStyle(Color(hex: 0xFFD96A))
            Slider(value: Binding(get: { Game.betPos(curBet, minBet, mx) }, set: { bet = Game.betFromPos($0, minBet, mx) }), in: 0...1).tint(Color(hex: 0xFFC857))
            HStack { Text(Fmt.money(minBet)); Spacer(); Text(Fmt.money(mx)) }.font(Theme.font(12, .bold)).foregroundStyle(Theme.muted)
            HStack(spacing: 6) {
                ForEach([("Min", 0.0), ("¼", 0.25), ("½", 0.5), ("All in", 1.0)], id: \.0) { q in
                    Button(q.0) {
                        bet = q.1 == 0 ? minBet : q.1 == 1 ? mx : max(minBet, Int(Double(mx) * q.1))
                    }.font(Theme.font(14, .bold)).foregroundStyle(Theme.text).frame(maxWidth: .infinity).padding(.vertical, 7)
                        .background(Color(hex: 0x0B1626), in: RoundedRectangle(cornerRadius: 10)).overlay(RoundedRectangle(cornerRadius: 10).stroke(Color(hex: 0x3B5780), lineWidth: 2))
                }
            }
        }.padding(.horizontal, 20)
    }
    /// The felt layout: 0, three rows of numbers, dozens, and the outside bets.
    private func rouletteTable(live: Bool, win: Int?) -> some View {
        let reds = Game.redNums
        func fill(_ n: Int) -> Color { n == 0 ? Color(hex: 0x1F8A4C) : reds.contains(n) ? Color(hex: 0xC9302C) : Color(hex: 0x1A1A1A) }
        func cell(_ key: String, _ text: String, _ bg: Color, h: CGFloat = 30) -> some View {
            Button { if live { pick = key } } label: {
                Text(text).font(Theme.font(12, .bold)).foregroundStyle(.white).frame(maxWidth: .infinity, minHeight: h)
                    .background(bg, in: RoundedRectangle(cornerRadius: 3))
                    .overlay(RoundedRectangle(cornerRadius: 3).stroke(win == Int(key.dropFirst()) && key.hasPrefix("n") ? Color(hex: 0x5EE6A8) : Color(hex: 0xD9B86A), lineWidth: win == Int(key.dropFirst()) && key.hasPrefix("n") ? 3 : 1.2))
                    .overlay(alignment: .topTrailing) { if pick == key { Circle().fill(Color(hex: 0xFFD54F)).frame(width: 11, height: 11).overlay(Circle().stroke(.white, lineWidth: 1.5)).offset(x: 3, y: -3) } }
                    .overlay { if pick == key { RoundedRectangle(cornerRadius: 3).stroke(Color(hex: 0xFFC857), lineWidth: 3) } }
            }.buttonStyle(.plain)
        }
        let felt = Color(hex: 0x14633A)
        return VStack(spacing: 2) {
            HStack(alignment: .top, spacing: 2) {
                cell("n0", "0", fill(0), h: 94).frame(width: 28)
                VStack(spacing: 2) {
                    ForEach(0..<3, id: \.self) { r in
                        HStack(spacing: 2) { ForEach(0..<12, id: \.self) { c in let n = c * 3 + (3 - r); cell("n\(n)", "\(n)", fill(n)) } }
                    }
                }
            }
            HStack(spacing: 2) { cell("d1", "1st 12", felt); cell("d2", "2nd 12", felt); cell("d3", "3rd 12", felt) }
            HStack(spacing: 2) {
                cell("low", "1–18", felt); cell("even", "Even", felt); cell("red", "◆", Color(hex: 0xC9302C)); cell("black", "◆", Color(hex: 0x1A1A1A)); cell("odd", "Odd", felt); cell("high", "19–36", felt)
            }
        }.opacity(live ? 1 : 0.85).allowsHitTesting(live)
    }
    private func bet(_ v: Int?) { store.casinoDo { if let e = store.game.casinoBet(v) { store.game.casino?.msg = e } } }
    private func act(_ a: String, _ arg: String = "") { store.casinoDo { if let e = store.game.casinoAct(a, arg) { store.game.casino?.msg = e } } }
}

// MARK: - Casino animation helpers

private struct CardSlot { var id: String; var i: Int; var r: Int }

/// A card flying in from the shoe (top right), spinning slightly as it lands.
private struct DealFX: ViewModifier {
    var on: Bool
    func body(content: Content) -> some View {
        content.offset(x: on ? 130 : 0, y: on ? -170 : 0).rotationEffect(.degrees(on ? 45 : 0)).scaleEffect(on ? 0.5 : 1).opacity(on ? 0 : 1)
    }
}
/// The dealer's hole card turning over.
private struct FlipFX: ViewModifier {
    var on: Bool
    func body(content: Content) -> some View { content.rotation3DEffect(.degrees(on ? 90 : 0), axis: (x: 0, y: 1, z: 0)) }
}

/// Dice / slot reel: cycles through random faces, then lands on the real result.
struct Tumble: View {
    var final: String, pool: [String], dur: Double, key: String, size: CGFloat, rotates: Bool
    @State private var shown: String? = nil
    @State private var rot = 0.0
    @State private var spinning = true
    @State private var wobble: CGFloat = 0
    var body: some View {
        Text(shown ?? pool.randomElement() ?? final).font(.system(size: size))
            .rotationEffect(.degrees(rot)).blur(radius: spinning ? 1.2 : 0)
            .offset(y: spinning && !rotates ? wobble : 0)
            .task(id: key) {
                spinning = true
                if rotates { withAnimation(.easeOut(duration: dur)) { rot += 720 } }
                let end = Date().addingTimeInterval(dur)
                while Date() < end { shown = pool.randomElement(); wobble = wobble > 0 ? -5 : 5; try? await Task.sleep(nanoseconds: 80_000_000); if Task.isCancelled { return } }
                shown = final
                withAnimation(.spring(response: 0.3, dampingFraction: 0.45)) { spinning = false }
            }
    }
}

/// Where the wheel and ball are headed once a bet is locked in (all angles in degrees, times in ms).
struct RouletteSpin: Equatable {
    var t0: Double, dur: Double, w0: Double, w1: Double, b0: Double, b1: Double
    static func nowMs() -> Double { Date().timeIntervalSinceReferenceDate * 1000 }
    static func start(_ n: Int) -> RouletteSpin {
        let t0 = nowMs(), w0 = t0 * 0.04, b0 = -t0 * 0.33
        let ak = Double(Game.rouletteOrder.firstIndex(of: n) ?? 0) * 360 / 37
        var d = (b0 - ak).truncatingRemainder(dividingBy: 360); if d < 0 { d += 360 }
        return RouletteSpin(t0: t0, dur: 3400, w0: w0, w1: (w0 / 360).rounded(.up) * 360 + 720, b0: b0, b1: b0 - (d + 1440))
    }
}

/// A real roulette wheel: 37 numbered pockets, the ball circling the rim until a bet is locked in, then dropping into the winning pocket.
struct RouletteWheel: View {
    var spin: RouletteSpin?
    var body: some View {
        TimelineView(.animation) { tl in
            Canvas { ctx, size in
                let t = tl.date.timeIntervalSinceReferenceDate * 1000
                var wa = t * 0.04, ba = -t * 0.33, cy = -101.0
                if let s = spin {
                    let p = min(1, max(0, (t - s.t0) / s.dur)), e = 1 - pow(1 - p, 3)
                    wa = s.w0 + (s.w1 - s.w0) * e; ba = s.b0 + (s.b1 - s.b0) * e
                    let q = max(0, (p - 0.72) / 0.28); cy = -101 + 19 * q * q * (3 - 2 * q)
                }
                var c = ctx
                let k = min(size.width, size.height) / 224
                c.translateBy(x: size.width / 2, y: size.height / 2); c.scaleBy(x: k, y: k)
                c.fill(Path(ellipseIn: CGRect(x: -110, y: -110, width: 220, height: 220)), with: .color(Color(hex: 0x5A3A1A)))
                c.fill(Path(ellipseIn: CGRect(x: -104, y: -104, width: 208, height: 208)), with: .color(Color(hex: 0x2B1B0B)))
                c.stroke(Path(ellipseIn: CGRect(x: -104, y: -104, width: 208, height: 208)), with: .color(Color(hex: 0xD9B86A)), lineWidth: 1.5)
                var w = c; w.rotate(by: .degrees(wa))
                let W = 360.0 / 37
                func pt(_ r: Double, _ a: Double) -> CGPoint { CGPoint(x: r * sin(a * .pi / 180), y: -r * cos(a * .pi / 180)) }
                for (i, n) in Game.rouletteOrder.enumerated() {
                    let a0 = (Double(i) - 0.5) * W, a1 = (Double(i) + 0.5) * W
                    var p = Path(); p.move(to: pt(98, a0))
                    for s in 1...4 { p.addLine(to: pt(98, a0 + (a1 - a0) * Double(s) / 4)) }
                    for s in 0...4 { p.addLine(to: pt(66, a1 - (a1 - a0) * Double(s) / 4)) }
                    p.closeSubpath()
                    let col = n == 0 ? Color(hex: 0x1F8A4C) : Game.redNums.contains(n) ? Color(hex: 0xC9302C) : Color(hex: 0x1A1A1A)
                    w.fill(p, with: .color(col)); w.stroke(p, with: .color(Color(hex: 0xD9B86A)), lineWidth: 0.8)
                    var tc = w; tc.rotate(by: .degrees(Double(i) * W)); tc.translateBy(x: 0, y: -82)
                    tc.draw(Text("\(n)").font(.system(size: 9, weight: .heavy)).foregroundColor(.white), at: .zero)
                }
                w.fill(Path(ellipseIn: CGRect(x: -64, y: -64, width: 128, height: 128)), with: .color(Color(hex: 0x0E3B25)))
                w.stroke(Path(ellipseIn: CGRect(x: -64, y: -64, width: 128, height: 128)), with: .color(Color(hex: 0xD9B86A)), lineWidth: 1.5)
                w.fill(Path(ellipseIn: CGRect(x: -26, y: -26, width: 52, height: 52)), with: .color(Color(hex: 0xD9B86A)))
                w.fill(Path(ellipseIn: CGRect(x: -8, y: -8, width: 16, height: 16)), with: .color(Color(hex: 0x5A3A1A)))
                var bl = c; bl.rotate(by: .degrees(ba))
                bl.fill(Path(ellipseIn: CGRect(x: -4.2, y: cy - 4.2, width: 8.4, height: 8.4)), with: .color(.white))
            }
        }
    }
}

/// A die face with real pips.
struct DieView: View {
    var v: Int
    static let pips: [Int: Set<Int>] = [1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8]]
    var body: some View {
        let on = DieView.pips[max(1, min(6, v))] ?? []
        VStack(spacing: 2) {
            ForEach(0..<3, id: \.self) { r in
                HStack(spacing: 2) { ForEach(0..<3, id: \.self) { c in Circle().fill(Color(hex: 0xB3201A)).opacity(on.contains(r * 3 + c) ? 1 : 0).frame(width: 8, height: 8) } }
            }
        }.padding(6).frame(width: 44, height: 44)
        .background(Color(hex: 0xF7F3EA), in: RoundedRectangle(cornerRadius: 9)).shadow(color: .black.opacity(0.5), radius: 3, y: 2)
    }
}

/// A die that tumbles through faces before landing on the real roll.
struct RollingDie: View {
    var final: Int, key: String
    @State private var shown: Int? = nil
    @State private var rot = 0.0
    @State private var lift: CGFloat = -50
    var body: some View {
        DieView(v: shown ?? Int.random(in: 1...6)).rotationEffect(.degrees(rot)).offset(y: lift)
            .task(id: key) {
                lift = -50
                withAnimation(.easeOut(duration: 0.9)) { rot += 720; lift = 0 }
                let end = Date().addingTimeInterval(0.9)
                while Date() < end { shown = Int.random(in: 1...6); try? await Task.sleep(nanoseconds: 80_000_000); if Task.isCancelled { return } }
                shown = final
            }
    }
}

/// Fades a view in after a delay (scoreboard quarters, fight rounds).
struct Reveal: ViewModifier {
    var delay: Double
    @State private var on = false
    func body(content: Content) -> some View {
        content.opacity(on ? 1 : 0).offset(y: on ? 0 : 4).animation(.easeOut(duration: 0.3).delay(delay), value: on).onAppear { on = true }
    }
}

/// Three-card shuffle: the queen shows, the cards flip, then swap places while you watch. Tap where she ended up.
struct ShuffleTable: View {
    var cs: CasinoSession
    var pick: (Int) -> Void
    @State private var slots = [0, 1, 2]       // slot each physical card sits in
    @State private var faceUp = true
    @State private var busy = true
    @State private var label = "Watch the queen…"

    var body: some View {
        let done = cs.phase == "done"
        VStack(spacing: 6) {
            Text(done ? "Bet \(Fmt.money(cs.bet))" : label).font(Theme.font(13, .bold)).foregroundStyle(Theme.muted)
            GeometryReader { geo in
                let w = geo.size.width / 3
                ForEach(0..<3, id: \.self) { i in
                    let slot = done ? i : slots[i], isQ = done ? i == cs.q : i == cs.q0, up = done || faceUp
                    ZStack {
                        RoundedRectangle(cornerRadius: 9).fill(up ? Color(hex: 0xF4F1EA) : Color(hex: 0x1B4F9C))
                        if up { Text(isQ ? "Q♥" : slot == 0 ? "J♠" : "4♣").font(Theme.font(26, .bold)).foregroundStyle(isQ ? Color(hex: 0xC9302C) : .black) }
                        else { RoundedRectangle(cornerRadius: 6).stroke(Color(hex: 0xF4F1EA), lineWidth: 3).padding(3) }
                    }
                    .frame(width: w - 10, height: 92)
                    .overlay { if done && i == cs.pk { RoundedRectangle(cornerRadius: 10).stroke(Color(hex: 0xFFC857), lineWidth: 3) } }
                    .position(x: w * (CGFloat(slot) + 0.5), y: 48)
                    .onTapGesture { if !busy && !done { pick(slots[i]) } }
                }
            }.frame(height: 100)
        }
        .task(id: cs.round) {
            guard cs.phase == "pick" else { return }
            slots = [0, 1, 2]; faceUp = true; busy = true; label = "Watch the queen…"
            try? await Task.sleep(nanoseconds: 1_300_000_000)
            withAnimation(.easeInOut(duration: 0.3)) { faceUp = false }
            try? await Task.sleep(nanoseconds: 350_000_000)
            for sw in cs.swaps {
                if Task.isCancelled { return }
                guard let a = slots.firstIndex(of: sw[0]), let b = slots.firstIndex(of: sw[1]) else { continue }
                withAnimation(.easeInOut(duration: 0.26)) { slots.swapAt(a, b) }
                try? await Task.sleep(nanoseconds: 300_000_000)
            }
            busy = false; label = "Where's the queen? Tap a card."
        }
    }
}

/// Cards fly in from the shoe (`deal`) or turn over (`flip`) after a delay in seconds.
struct CardMotion: ViewModifier {
    var deal: Double?
    var flip: Double?
    @State private var on = false
    func body(content: Content) -> some View {
        if let d = deal {
            content.offset(x: on ? 0 : 120, y: on ? 0 : -170).rotationEffect(.degrees(on ? 0 : 50)).scaleEffect(on ? 1 : 0.5).opacity(on ? 1 : 0)
                .animation(.timingCurve(0.18, 0.8, 0.3, 1, duration: 0.5).delay(d), value: on).onAppear { on = true }
        } else if let d = flip {
            content.rotation3DEffect(.degrees(on ? 0 : 90), axis: (x: 0, y: 1, z: 0)).scaleEffect(on ? 1 : 1.1)
                .animation(.easeOut(duration: 0.55).delay(d), value: on).onAppear { on = true }
        } else { content }
    }
}

/// The slot machine's lever: pulls down when the reels start to spin.
struct SlotLever: View {
    var pulled: Bool
    @State private var down = false
    var body: some View {
        VStack(spacing: 0) {
            Circle().fill(RadialGradient(colors: [Color(hex: 0xFF8D7A), Color(hex: 0xC9302C)], center: .topLeading, startRadius: 1, endRadius: 14)).frame(width: 15, height: 15)
            RoundedRectangle(cornerRadius: 2).fill(LinearGradient(colors: [Color(hex: 0xE3E8EF), Color(hex: 0x8B95A5)], startPoint: .top, endPoint: .bottom)).frame(width: 5, height: 46)
        }
        .scaleEffect(y: down ? 0.35 : 1, anchor: .bottom)
        .onAppear { if pulled { withAnimation(.easeIn(duration: 0.25)) { down = true }; DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { withAnimation(.easeOut(duration: 0.35)) { down = false } } } }
    }
}
