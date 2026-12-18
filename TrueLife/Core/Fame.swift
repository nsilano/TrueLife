import Foundation

/// Fame: how well-known you are (0-100), from any source. Famous people get fame events (fans, paparazzi, tabloids).
extension Game {
    public var fameParts: [(String, Int)] {
        var out: [(String, Int)] = []
        if let a = c.actor, a.renown > 0 { out.append(("Acting", a.renown)) }
        func lg(_ x: Int) -> Double { log10(Double(max(1, x))) }
        let f = c.social.acc != nil ? socReal : 0
        if f >= 10_000 { out.append(("Social media", jsRound(20 * lg(f) - 60))) }
        if let j = c.job, j.sector == "special" || j.id.hasPrefix("sp_"), j.titles.count > 1 {
            let lv = Double(min(j.level, j.titles.count - 1)) / Double(j.titles.count - 1)
            if lv >= 0.4 { out.append((jobTitle(j), jsRound(25 + lv * 65))) }
        }
        let nw = netWorth
        if nw >= 100_000_000 { out.append(("Wealth", jsRound(20 * lg(nw) - 120))) }
        return out.map { ($0.0, max(0, min(100, $0.1))) }
    }
    public var fame: Int {
        if let d = c.fameDev { return d }
        let v = fameParts.map { $0.1 }.sorted(by: >)
        guard let top = v.first else { return 0 }
        return min(100, top + (v.count > 1 ? jsRound(Double(v[1]) * 0.15) : 0))
    }
    public var fameWord: String { let v = fame; return v >= 90 ? "Superstar" : v >= 70 ? "Very famous" : v >= 50 ? "Famous" : v >= 30 ? "Locally known" : "Unknown" }
    /// Followers effect from events: grows or shrinks every account by a fraction of its real followers.
    func fameFollowers(_ x: Double) {
        guard var acc = c.social.acc, x != 0 else { return }
        for (k, a) in acc { var b = a; b.f = max(0, b.f + jsRound(Double(b.f) * x)); acc[k] = b }
        c.social.acc = acc; c.social.followers = socTotal()
    }
    /// On top of the usual random events, famous people get a fame event most years (more often the more famous they are).
    func rollFameEvent() {
        let v = fame
        if v < 30 || s.pending != nil || !c.alive || c.prison != nil { return }
        if !ch(0.25 + Double(v) / 150) { return }
        let pool = events.filter { $0.requires?.minFame != nil && eligible($0) }
        guard let e = wpick(pool, { $0.weight ?? 1 }) else { return }
        if let chs = e.choices, !chs.isEmpty { present(e) } else { happen(e) }
    }
}
