import SwiftUI

/// Draws any page the engine describes (see Core/Pages.swift): rows to tap, cards to read.
struct BlockPage: View {
    @Environment(GameStore.self) private var store
    let id: String

    var body: some View {
        let _ = store.rev
        let p = store.game.page(id)
        Page(title: p.title) {
            BlockList(blocks: p.blocks)
        }
    }
}

/// The rows and cards themselves, for pages that mix them with their own.
struct BlockList: View {
    @Environment(GameStore.self) private var store
    let blocks: [Block]

    var body: some View {
        let _ = store.rev
        ForEach(blocks.indices, id: \.self) { block(blocks[$0]) }
    }
    @ViewBuilder private func block(_ b: Block) -> some View {
        switch b {
        case .section(let t): SectionTitle(t)
        case .row(let r):
            if r.to.isEmpty {
                Row(icon: r.icon, art: r.art, title: r.title, title2: r.title2, sub: r.sub, tag: r.tag, bar: r.bar, off: r.off, tone: r.tone, pic: r.pic) { store.run { store.game.pageAct(r.act) } }
            } else {
                NavigationLink(value: Route.to(r.to)) { Row(icon: r.icon, art: r.art, title: r.title, title2: r.title2, sub: r.sub, tag: r.tag, bar: r.bar, nav: true, off: r.off, tone: r.tone, pic: r.pic) }.buttonStyle(.plain).disabled(r.off)
            }
        case .card(let title, let lines): card(title, lines)
        case .ach(let a): achRow(a)
        case .ticker(let L): PriceTicker(items: L)
        case .medals(let n, let all, let list): medals(n, all, list)
        }
    }
    static func medal(_ tier: String) -> Color { Color(hex: Game.achTiers.first { $0.id == tier }?.hex ?? 0xFFC857) }
    private func thin(_ part: Double, _ col: Color) -> some View {
        GeometryReader { g in Capsule().fill(Theme.divider).overlay(alignment: .leading) { Capsule().fill(col).frame(width: g.size.width * part) } }.frame(height: 7)
    }
    private func achRow(_ a: AchRow) -> some View {
        let won = !a.who.isEmpty, col = BlockList.medal(a.tier)
        return HStack(spacing: 12) {
            IconTile(icon: "star", art: a.art).saturation(won ? 1 : 0).opacity(won ? 1 : 0.55)
            VStack(alignment: .leading, spacing: 2) {
                Text(a.name).font(Theme.font(16, .semibold)).foregroundStyle(won ? Theme.text : Theme.muted)
                Text(a.how).font(Theme.font(12)).foregroundStyle(Theme.muted).fixedSize(horizontal: false, vertical: true)
                if won { Text(a.who).font(Theme.font(12, .bold)).foregroundStyle(col) }
                if !a.line.isEmpty { thin(a.part, col).padding(.top, 3); Text(a.line).font(Theme.font(12, .bold)).foregroundStyle(col) }
            }
            Spacer(minLength: 4)
            Text(Game.achTiers.first { $0.id == a.tier }?.name ?? "").font(Theme.font(11, .bold)).foregroundStyle(col).opacity(won ? 1 : 0.6)
        }
        .padding(.horizontal, 14).padding(.vertical, 10).background(Theme.panel, in: RoundedRectangle(cornerRadius: 14))
        .overlay(RoundedRectangle(cornerRadius: 14).stroke(won ? col : .clear, lineWidth: 2)).accessibilityElement(children: .combine)
    }
    private func medals(_ n: Int, _ all: Int, _ list: [(String, String)]) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .firstTextBaseline, spacing: 6) { Text("\(n)").font(Theme.font(34, .bold)).foregroundStyle(Theme.text); Text("of \(all) earned").font(Theme.font(14)).foregroundStyle(Theme.muted) }
            thin(all > 0 ? Double(n) / Double(all) : 0, Theme.yellow)
            HStack(spacing: 14) { ForEach(list, id: \.0) { m in HStack(spacing: 5) { Circle().fill(BlockList.medal(m.0)).frame(width: 10, height: 10); Text(m.1).font(Theme.font(12, .bold)).foregroundStyle(Theme.muted) } } }
        }
        .padding(14).frame(maxWidth: .infinity, alignment: .leading).background(Theme.panel, in: RoundedRectangle(cornerRadius: 14))
    }
    private func card(_ title: String?, _ lines: [CardLine]) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            if let title { Text(title).font(Theme.font(15, .bold)).foregroundStyle(Theme.text) }
            ForEach(lines.indices, id: \.self) { line(lines[$0]) }
        }
        .padding(14).frame(maxWidth: .infinity, alignment: .leading).background(Theme.panel, in: RoundedRectangle(cornerRadius: 14))
    }
    @ViewBuilder private func line(_ l: CardLine) -> some View {
        switch l {
        case .big(let t): Text(t).font(Theme.font(18, .bold)).foregroundStyle(Theme.text)
        case .quiet(let t): Text(t).font(Theme.font(13)).foregroundStyle(Theme.muted)
        case .text(let t): Text(t).font(Theme.font(14)).foregroundStyle(Theme.text)
        case .sub(let t): Text(t).font(Theme.font(12, .bold)).foregroundStyle(Theme.sky).padding(.top, 4)
        case .fact(let k, let v):
            HStack(alignment: .top) { Text(k).foregroundStyle(Theme.muted); Spacer(minLength: 12); Text(v).bold().foregroundStyle(Theme.text).multilineTextAlignment(.trailing) }.font(Theme.font(14))
        case .stat(let k, let v): StatBarRow(label: k, value: v, labelWidth: 132)
        case .need(let ok, let t):
            HStack(spacing: 8) { Image(systemName: ok ? "checkmark.circle.fill" : "circle").foregroundStyle(ok ? Theme.green : Theme.muted); Text(t).foregroundStyle(ok ? Theme.text : Theme.muted) }.font(Theme.font(14))
        case .passage(let title, let tag, let paras, let tone): passage(title, tag, paras, tone)
        }
    }
    private func passage(_ title: String, _ tag: String, _ paras: [String], _ tone: String) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack(alignment: .firstTextBaseline) {
                Text(title).font(Theme.font(14, .bold)).foregroundStyle(tone == "bad" ? Theme.coral : Theme.text).strikethrough(tone == "out")
                Spacer(minLength: 8)
                if !tag.isEmpty { Text(tag).font(Theme.font(12)).foregroundStyle(tone == "bad" ? Theme.coral : Theme.muted) }
            }
            ForEach(paras.indices, id: \.self) { Text(paras[$0]).font(Theme.font(13)).foregroundStyle(Theme.text.opacity(0.85)) }
        }
        .padding(.vertical, 4).opacity(tone == "out" ? 0.5 : 1)
    }
}

/// The job page, or the Judge menu when your job is on the bench.
struct JobOrBench: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        if store.c.job?.id == "judge" { BlockPage(id: "judge") } else { JobScreen() }
    }
}

extension Route {
    /// Pages the engine names: its own, and the few ordinary menus it sends you to.
    static func to(_ id: String) -> Route {
        let w = id.components(separatedBy: "|"), arg = w.count > 1 ? w[1] : ""
        switch w[0] {
        case "education": return .programs
        case "licenses": return .licenses
        case "sector": return .sector(arg)
        case "program": return .program(arg)
        default: return .page(id)
        }
    }
}
