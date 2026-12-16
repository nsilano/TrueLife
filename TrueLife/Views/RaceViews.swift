import SwiftUI

/// The race-track popup: pay at the gate, pick a horse and a bet, watch the race, see the results.
struct RacePopup: View {
    @Environment(GameStore.self) private var store
    var rc: RaceSession
    @State private var pos: Double = -1
    @State private var horse = "0"

    private var minBet: Int { min(10, store.c.money) }
    private var curBet: Int {
        let mx = store.c.money
        return Game.betFromPos(pos >= 0 ? pos : Game.betPos(max(minBet, min(mx, rc.bet)), minBet, mx), minBet, mx)
    }
    private func ordinal(_ n: Int) -> String {
        let s = (n % 100 > 10 && n % 100 < 14) ? "th" : ["th", "st", "nd", "rd"][min(n % 10, 4) % 4]
        return "\(n)\(s)"
    }
    private func color(_ i: Int) -> Color { Color(hex: Game.horseColors[i % 5]) }

    var body: some View {
        PopupBox(banner: rc.stage == "gate" ? "Leisure" : "Track", title: rc.track, icon: "dice") {
            ScrollView {
                VStack(spacing: 12) {
                    switch rc.stage {
                    case "gate": gate
                    case "bet": bet
                    default: track
                    }
                }.padding(.horizontal, 22)
            }.scrollBounceBehavior(.basedOnSize)
        }
        .overlay(alignment: .topLeading) {
            if rc.stage == "gate" || rc.stage == "bet" {
                Button { store.casinoDo { store.game.raceLeave() } } label: {
                    Image(systemName: "xmark").font(.system(size: 16, weight: .black)).foregroundStyle(Theme.ember)
                        .frame(width: 40, height: 40).background(.white, in: Circle()).shadow(radius: 4)
                }.buttonStyle(.plain).padding(.leading, 26).padding(.top, -6)
            }
        }
    }

    private func infoRow(_ k: String, _ v: String) -> some View {
        (Text("\(k): ").bold() + Text(v)).font(Theme.font(17)).foregroundStyle(Theme.text).frame(maxWidth: .infinity).padding(.vertical, 9).background(Color(hex: 0x1D1F21))
    }

    private var gate: some View {
        VStack(spacing: 14) {
            Text("Go to the horse races today!").font(Theme.font(17)).foregroundStyle(Theme.text)
            infoRow("Admission", Fmt.money(Game.raceAdmission))
            BlueButton(text: "Let's go!") { store.casinoDo { if let e = store.game.raceGo() { store.game.race?.msg = e } } }
        }
    }

    private var bet: some View {
        let mx = store.c.money
        return VStack(spacing: 12) {
            Text("Place your bets!").font(Theme.font(17)).foregroundStyle(Theme.text)
            infoRow("Bank Balance", Fmt.money(mx))
            Text("Pick your horse:").font(Theme.font(14, .bold)).foregroundStyle(Theme.blue).frame(maxWidth: .infinity, alignment: .leading)
            Dropdown(selection: $horse, options: rc.horses.enumerated().map { (String($0.offset), "\($0.element.name) · " + String(format: "%.1f", $0.element.mult - 1) + ":1") }, boxed: true)
            HStack { Text("Bet").font(Theme.font(14, .bold)).foregroundStyle(Theme.blue); Spacer(); Text(Fmt.money(curBet)).font(Theme.font(20, .bold)).foregroundStyle(Theme.text) }
            Slider(value: Binding(get: { pos >= 0 ? pos : Game.betPos(max(minBet, min(mx, rc.bet)), minBet, mx) }, set: { pos = $0 }), in: 0...1).tint(Theme.blue)
            if !rc.msg.isEmpty { Text(rc.msg).font(Theme.font(13)).foregroundStyle(Theme.coral) }
            BlueButton(text: "Place a bet!") { store.casinoDo { if let e = store.game.raceBet(Int(horse) ?? 0, curBet) { store.game.race?.msg = e } } }
            BlueButton(text: "I just want to watch") { store.casinoDo { store.game.raceWatch() } }
        }
    }

    private var track: some View {
        let done = rc.stage == "done", win = done && rc.pick >= 0 && rc.pick == rc.order[0]
        return VStack(spacing: 10) {
            ZStack {
                Color(hex: 0xA2DFB2)
                HStack(spacing: 0) {
                    Text("START").font(Theme.font(13, .bold)).tracking(2).foregroundStyle(Color(hex: 0xC8F1D3)).rotationEffect(.degrees(-90)).fixedSize().frame(width: 36)
                        .frame(maxHeight: .infinity).background(Color(hex: 0x62D587))
                    Spacer()
                    Text("FINISH").font(Theme.font(13, .bold)).tracking(2).foregroundStyle(Color(hex: 0xC8F1D3)).rotationEffect(.degrees(90)).fixedSize().frame(width: 36)
                        .frame(maxHeight: .infinity).background(Color(hex: 0x62D587))
                }
                TimelineView(.animation(minimumInterval: nil, paused: done)) { tl in
                    let ms = done ? 1e5 : tl.date.timeIntervalSinceReferenceDate * 1000 - rc.t0
                    GeometryReader { geo in
                        let w = geo.size.width - 72, laneH = geo.size.height / 5
                        ForEach(0..<5, id: \.self) { i in
                            let p = rc.pos(i, ms)
                            ZStack(alignment: .leading) {
                                Rectangle().fill(color(i)).frame(width: max(0, w * p), height: 10)
                                Text("🏇").font(.system(size: 30)).scaleEffect(x: -1).offset(x: w * p - 16)
                            }.frame(height: laneH).offset(x: 36, y: laneH * CGFloat(i))
                        }
                    }.padding(.vertical, 6)
                }
            }.frame(height: 248).overlay(Rectangle().stroke(Color(hex: 0x8C5A2B), lineWidth: 5))
            VStack(spacing: 6) {
                ForEach(0..<rc.horses.count, id: \.self) { i in
                    HStack(spacing: 6) {
                        Text(rc.pick == i ? "💵" : "").font(.system(size: 22)).frame(width: 34)
                        Text(rc.horses[i].name).font(Theme.font(14, .bold)).foregroundStyle(.white).frame(maxWidth: .infinity).padding(.vertical, 6).background(color(i))
                        Text(done ? (rc.rank[i] == 0 ? "🏆" : ordinal(rc.rank[i] + 1)) : "").font(Theme.font(15, .bold)).foregroundStyle(Theme.text).frame(width: 44)
                    }
                }
            }
            if done {
                Text(rc.pick < 0 ? "\(rc.horses[rc.order[0]].name) won!" : win ? "🎉 You Won! +\(Fmt.money(rc.payout - rc.bet))" : "😱 You Lost!")
                    .font(Theme.font(26, .bold)).foregroundStyle(win ? Theme.green : Theme.text).padding(.top, 6)
                BlueButton(text: "Continue") { store.casinoDo { store.game.raceLeave() } }
            } else {
                Text(rc.pick >= 0 ? "You have \(Fmt.money(rc.bet)) riding on \(rc.horses[rc.pick].name) to win." : "Enjoy the race!")
                    .font(Theme.font(16)).foregroundStyle(Theme.text).multilineTextAlignment(.center).padding(.top, 6)
                    .task(id: rc.t0) {
                        try? await Task.sleep(nanoseconds: UInt64((rc.maxTime + 0.6) * 1_000_000_000))
                        if !Task.isCancelled { store.casinoDo { store.game.raceFinish() } }
                    }
            }
        }
    }
}
