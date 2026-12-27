import SwiftUI

/// Draws any page the engine describes (see Core/Pages.swift): rows to tap, cards to read.
struct BlockPage: View {
    @Environment(GameStore.self) private var store
    let id: String

    var body: some View {
        let _ = store.rev
        let p = store.game.page(id)
        Page(title: p.title) {
            ForEach(p.blocks.indices, id: \.self) { block(p.blocks[$0]) }
        }
    }
    @ViewBuilder private func block(_ b: Block) -> some View {
        switch b {
        case .section(let t): SectionTitle(t)
        case .row(let r):
            if r.to.isEmpty {
                Row(icon: r.icon, art: r.art, title: r.title, title2: r.title2, sub: r.sub, tag: r.tag, bar: r.bar, off: r.off) { store.run { store.game.pageAct(r.act) } }
            } else {
                NavigationLink(value: Route.to(r.to)) { Row(icon: r.icon, art: r.art, title: r.title, title2: r.title2, sub: r.sub, tag: r.tag, bar: r.bar, nav: true, off: r.off) }.buttonStyle(.plain).disabled(r.off)
            }
        case .card(let title, let lines): card(title, lines)
        }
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
