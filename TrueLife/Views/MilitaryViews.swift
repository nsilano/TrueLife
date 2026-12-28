import SwiftUI

/// The Military screen: the service record, then enlisted and officer jobs.
struct MilitaryScreen: View {
    @Environment(GameStore.self) private var store

    private func line(_ k: String, _ v: String) -> some View {
        HStack(alignment: .firstTextBaseline) {
            Text(k).font(Theme.font(14)).foregroundStyle(Theme.muted)
            Spacer(minLength: 8)
            Text(v).font(Theme.font(14, .semibold)).foregroundStyle(Theme.text).multilineTextAlignment(.trailing)
        }
    }
    private func card(_ title: String, _ rows: [(String, String)]) -> some View {
        VStack(alignment: .leading, spacing: 7) {
            Text(title).font(Theme.font(15, .bold)).foregroundStyle(Theme.sky)
            ForEach(Array(rows.enumerated()), id: \.offset) { line($0.element.0, $0.element.1) }
        }.padding(14).frame(maxWidth: .infinity, alignment: .leading).background(Theme.panel, in: RoundedRectangle(cornerRadius: 14))
    }
    @ViewBuilder private var record: some View {
        let g = store.game, c = store.c, d = c.mil, job = c.job, on = g.isMil(job)
        if on || d != nil {
            card("Service record", service(on ? job : nil, d))
            if let d, !d.log.isEmpty { card("Deployments", d.log.reversed().map { (Game.milMissions[$0.m][0], "Age \($0.age) · \($0.r)") }) }
            if let d, !d.medals.isEmpty { card("Medals", d.medals.reversed().map { ($0.n, "\($0.c), age \($0.age) · \($0.s)") }) }
        }
    }
    private func service(_ job: Job?, _ d: MilRecord?) -> [(String, String)] {
        var rows: [(String, String)] = []
        if let j = job {
            rows = [("Branch", store.game.milBranch(j).n), ("Rank", store.game.jobTitle(j)), ("Years served", String(j.years)), ("Pay", "\(Fmt.money(j.salary))/yr")]
        } else {
            rows = [("Status", d?.dishonor.map { "Discharged for \($0)" } ?? (d?.pension != nil ? "Retired" : "Former service member"))]
            if let p = d?.pension { rows.append(("Pension", "\(Fmt.money(p))/yr")) }
        }
        rows.append(("Deployments completed", String(d?.tours ?? 0)))
        if let va = d?.va { rows.append(("Disability pay", "\(Fmt.money(va))/yr")) }
        return rows
    }
    private func jobRow(_ j: JobDef) -> some View {
        let n = Game.milNames[j.id] ?? (j.titles[0], "Serve", "shield")
        return Row(icon: n.2, art: Art.menu["mil:" + j.id] ?? "medal_gold", title: n.0, sub: n.1, tag: "\(Fmt.moneyShort(j.salary))/yr") {
            store.run { store.game.applyJob(j.id) }
        }
    }
    var body: some View {
        let _ = store.rev
        let jobs = store.game.milJobs
        Page(title: "Military") {
            record
            SectionTitle("Enlist")
            ForEach(jobs.filter { Game.milJobMap[$0.id]?.kind == "enl" }, id: \.id) { jobRow($0) }
            SectionTitle("Officers")
            ForEach(jobs.filter { Game.milJobMap[$0.id]?.kind == "off" }, id: \.id) { jobRow($0) }
        }
    }
}

/// A mine: a black ball with spikes.
private struct MineMark: View {
    var body: some View {
        GeometryReader { geo in
            let s = min(geo.size.width, geo.size.height)
            ZStack {
                ForEach(0..<4, id: \.self) { i in Capsule().frame(width: s * 0.09, height: s * 0.84).rotationEffect(.degrees(Double(i) * 45)) }
                Circle().frame(width: s * 0.54, height: s * 0.54)
                Circle().fill(.white).frame(width: s * 0.14, height: s * 0.14).offset(x: -s * 0.08, y: -s * 0.08)
            }.foregroundStyle(Color(hex: 0x161616)).frame(width: geo.size.width, height: geo.size.height)
        }
    }
}

private func mineNumberColor(_ n: Int) -> Color {
    Color(hex: n <= 1 ? 0xFFE234 : n == 2 ? 0x2FE0FF : n == 3 ? 0xFF6A5F : 0xFF9CF0)
}
private let sandFill = LinearGradient(colors: [Color(hex: 0xF0D493), Color(hex: 0xCFA85C)], startPoint: .topLeading, endPoint: .bottomTrailing)
private let openFill = Color(hex: 0x756B52)

/// The field after a mine went off, shown small on the card.
struct MiniMineField: View {
    var f: MiniField
    var body: some View {
        VStack(spacing: 1) {
            ForEach(0..<Game.mfSide, id: \.self) { r in
                HStack(spacing: 1) { ForEach(0..<Game.mfSide, id: \.self) { q in cell(r * Game.mfSide + q) } }
            }
        }.padding(3).background(Color(hex: 0x5D5640), in: RoundedRectangle(cornerRadius: 6)).accessibilityHidden(true)
    }
    private func cell(_ i: Int) -> some View {
        let mine = f.mines.contains(i), open = i < f.open.count && f.open[i] != 0, n = open ? Game.mfNum(f.mines, i) : 0
        return ZStack {
            RoundedRectangle(cornerRadius: 2).fill(i == f.boom ? AnyShapeStyle(Color(hex: 0xE2322B)) : open && !mine ? AnyShapeStyle(openFill) : AnyShapeStyle(sandFill))
            if mine { MineMark().padding(3) } else if n > 0 { Text("\(n)").font(Theme.font(11, .heavy)).foregroundStyle(mineNumberColor(n)) }
        }.frame(width: 22, height: 22)
    }
}

/// The deployment minefield: tap to clear, hold to flag, flag mode and the metal detector.
struct MinefieldPopup: View {
    @Environment(GameStore.self) private var store
    var p: Pending
    /// "Desert my post" asks once more.
    @State private var sure = false

    var body: some View {
        let _ = store.rev
        GeometryReader { geo in
            if let f = store.game.s.pending?.field {
                box(f, size: geo.size).frame(width: geo.size.width, height: geo.size.height)
            }
        }
    }

    private func box(_ f: MineField, size: CGSize) -> some View {
        let small = size.height < 700
        // The squares are as big as the screen allows: about 41 points on an iPhone SE.
        let side = max(28, min((min(size.width - 16, 390) - 24) / 8, (size.height - (small ? 190 : 270)) / 8))
        let m = store.game.milMission(p)
        let flags = f.flag.filter { $0 != 0 }.count
        return VStack(spacing: 8) {
            if !small {
                Text("Military").font(Theme.font(20, .heavy)).italic().foregroundStyle(.white).frame(maxWidth: .infinity, alignment: .trailing).padding(.trailing, 20).padding(.top, 14)
            }
            Text("\(Game.milMissions[m][1]) Minefield: \(Game.milMissions[m][0])").font(Theme.font(18, .bold)).foregroundStyle(Theme.sky)
                .lineLimit(1).minimumScaleFactor(0.7).padding(.horizontal, 12).padding(.top, small ? 12 : 0)
            if !small {
                Text("Clear every safe square. A number counts the mines touching that square, corners too. Hold a square to flag it.")
                    .font(Theme.font(13)).foregroundStyle(Theme.text).multilineTextAlignment(.center).padding(.horizontal, 16).fixedSize(horizontal: false, vertical: true)
            }
            Text(f.mode == "detect" ? "Tap a square to check it" : "Safe squares left: \(store.game.mfSafeLeft(f)) · Flags: \(flags)/\(Game.mfMines)")
                .font(Theme.font(14, .semibold)).foregroundStyle(Color(hex: 0x57B8FF))
            VStack(spacing: 2) {
                ForEach(0..<Game.mfSide, id: \.self) { r in
                    HStack(spacing: 2) { ForEach(0..<Game.mfSide, id: \.self) { q in cell(f, r * Game.mfSide + q, side - 2) } }
                }
            }
            .padding(4).background(Color(hex: 0x5D5640), in: RoundedRectangle(cornerRadius: 6))
            .overlay(RoundedRectangle(cornerRadius: 6).strokeBorder(Color(hex: 0xB8B8B0), style: StrokeStyle(lineWidth: 2, dash: [6, 4])))
            HStack(spacing: 10) {
                tool(f.mode == "flag" ? "Flagging: on" : "Flag mode", "flag.fill", on: f.mode == "flag") { sure = false; store.mineMode("flag") }
                tool("Metal detector (\(f.det))", "dot.radiowaves.left.and.right", on: f.mode == "detect", off: f.det < 1) { sure = false; store.mineMode("detect") }
            }.padding(.horizontal, 12)
            VStack(spacing: 8) {
                if sure {
                    wide("Yes, desert. My career ends and I may be jailed.", Color(hex: 0xC62F22)) { store.mineDesert() }
                    wide("Stay with my unit", Theme.blue) { sure = false }
                } else {
                    wide("Desert my post", Color(hex: 0x3A3F45)) { sure = true }
                }
            }.padding(.horizontal, 12).padding(.bottom, 12)
        }
        .frame(width: side * 8 + 24)
        .background(Color(hex: 0x202224), in: RoundedRectangle(cornerRadius: 24))
        .overlay(RoundedRectangle(cornerRadius: 24).stroke(Theme.ember, lineWidth: 5))
    }

    private func cell(_ f: MineField, _ i: Int, _ side: CGFloat) -> some View {
        let open = f.open[i] != 0, flag = f.flag[i]
        let n = open ? Game.mfNum(f.mines ?? [], i) : 0
        let label = open ? (n > 0 ? "\(n) mines nearby" : "clear") : flag == 2 ? "mine found by the detector" : flag == 1 ? "flagged" : "covered"
        return ZStack {
            RoundedRectangle(cornerRadius: 4).fill(open ? AnyShapeStyle(openFill) : AnyShapeStyle(sandFill))
            if flag == 2 { RoundedRectangle(cornerRadius: 4).strokeBorder(Color(hex: 0xE2322B), lineWidth: 3) }
            if n > 0 { Text("\(n)").font(Theme.font(side * 0.52, .heavy)).foregroundStyle(mineNumberColor(n)) }
            if !open && flag != 0 { Image(systemName: "flag.fill").font(.system(size: side * 0.46)).foregroundStyle(Color(hex: 0xE2322B)) }
        }
        .frame(width: side, height: side)
        .contentShape(Rectangle())
        .onTapGesture { sure = false; store.mine(f.mode, i) }
        .onLongPressGesture(minimumDuration: 0.38) { sure = false; store.mine("flag", i, held: true) }
        .accessibilityElement()
        .accessibilityLabel("Row \(i / 8 + 1), square \(i % 8 + 1): \(label)")
        .accessibilityAddTraits(.isButton)
    }

    private func tool(_ title: String, _ icon: String, on: Bool, off: Bool = false, _ action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack(spacing: 6) { Image(systemName: icon); Text(title).lineLimit(1).minimumScaleFactor(0.7) }
                .font(Theme.font(14, .bold)).foregroundStyle(.white).frame(maxWidth: .infinity, minHeight: 40)
                .background(on ? Color(hex: 0xE08A1E) : Theme.blue, in: RoundedRectangle(cornerRadius: 12))
        }.buttonStyle(.plain).disabled(off).opacity(off ? 0.45 : 1)
    }
    private func wide(_ title: String, _ color: Color, _ action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title).font(Theme.font(14, .bold)).foregroundStyle(.white).multilineTextAlignment(.center).padding(.horizontal, 8)
                .frame(maxWidth: .infinity, minHeight: 40).background(color, in: RoundedRectangle(cornerRadius: 12))
        }.buttonStyle(.plain)
    }
}
