import Foundation

/// Fame: how well-known you are (0-100), from any source. Famous people get fame events (fans, paparazzi, tabloids).
extension Game {
    public var fameParts: [(String, Int)] {
        var out: [(String, Int)] = []
        if let a = c.actor, a.renown > 0 { out.append(("Acting", a.renown)) }
        if let d = c.dir, d.renown > 0 { out.append(("Directing", d.renown)) }
        func lg(_ x: Int) -> Double { log10(Double(max(1, x))) }
        let f = c.social.acc != nil ? socReal : 0
        if f >= 10_000 { out.append(("Social media", jsRound(12 + 17 * (lg(f) - 4)))) }
        if let j = c.job, j.sector == "special" || j.id.hasPrefix("sp_"), j.titles.count > 1 {
            let lv = Double(min(j.level, j.titles.count - 1)) / Double(j.titles.count - 1)
            if lv >= 0.4 { out.append((jobTitle(j), jsRound(10 + lv * 80))) }
        }
        if let b = c.biz {
            let v = jsRound(12 * (log10(max(1, Double(bizCapValue(b)) / Double(Pr.px(10000)) * 10000)) - 7) + (b.pub != nil ? 6 : 0))
            if v >= 1 { out.append(("Business", v)) }
        }
        let nw = netWorth
        if nw >= 100_000_000 { out.append(("Wealth", jsRound(25 + 15 * (lg(nw) - 8)))) }
        return out.map { ($0.0, max(0, min(100, $0.1))) }
    }
    var fameBase: Int {
        let v = fameParts.map { $0.1 }.sorted(by: >)
        return (v.first ?? 0) + (v.count > 1 ? jsRound(Double(v[1]) * 0.15) : 0)
    }
    public var fame: Int { c.fameDev ?? clamp(fameBase + (c.fameRep ?? 0)) }
    @discardableResult
    func publicFameChange(_ delta: Int, before: Int? = nil) -> Int {
        // The better known you are, the less one good headline adds. Publicity alone never puts you more than 25 above what you've earned.
        let old = before ?? fame
        var gain = delta
        if delta > 0 { let k = Double(delta) * (old < 30 ? 0.5 : old < 60 ? 0.35 : old < 85 ? 0.22 : 0.15), w = Int(k); gain = w + (ch(k - Double(w)) ? 1 : 0) }
        var target = clamp(old + gain)
        if c.fameDev != nil { c.fameDev = target; return target - old }
        if gain > 0 { target = max(old, min(target, fameBase + 25)) }
        c.fameRep = target - fameBase
        return target - old
    }
    /// Actual fame changes affect mood once per completed action, choice or year.
    func fameMood(_ before: Int) {
        if let a = c.actor { c.actor?.peakFame = max(a.peakFame ?? 0,max(before,fame)) }
        guard c.alive else { return }
        let d = fame - before
        if d != 0 { add("mood", d < 0 ? -min(25, max(1, jsRound(Double(-d) * 0.8))) : min(15, max(1, jsRound(Double(d) * 0.5)))) }
    }
    /// Fame trickles between careers: acting/other fame feeds your social media; social fame opens doors in acting.
    var fameSocialPart: Int { fameParts.first { $0.0 == "Social media" }?.1 ?? 0 }
    var fameOther: Int {
        if let d = c.fameDev { return d }
        return fameParts.filter { $0.0 != "Social media" }.map { $0.1 }.max() ?? 0
    }
    var fameTrickle: Double { max(0, Double(fameOther - 5) / 95) }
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

extension Game {
    public static let fameActs = [("book","Book","Publish a memoir","book"),("commercial","Commercial","Film a paid advertisement","film"),("crash","Crash Out","Go wild on a livestream","chat"),("photo","Photo Shoot","Model for a magazine","camera"),("talk","Talk Show","Visit a late-night show","tv")]
    public var fameAvailable: Bool { fame >= 10 && c.prison == nil }
    public func fameQuote(_ k: String, _ v: Int) -> Int {
        let t = max(0, Double(v - 10) / 90), mult = t*t*t
        return Pr.px(k == "commercial" ? 2500 + jsRound(1500000 * mult) : k == "photo" ? 1500 + jsRound(150000 * mult) : 4000 + jsRound(75000 * mult))
    }
    public func fameAction(_ cmd: String) -> Result {
        act(0) {
            if childActorActive { return NO("Your parents manage your public appearances until adulthood.") }
            let parts = cmd.components(separatedBy:"|"), k = parts[0], mode = parts.count > 1 ? parts[1] : "", v = fame
            guard let row = Self.fameActs.first(where: { $0.0 == k }), fameAvailable else { return NO("You need at least 10% fame to do that.") }
            guard yrCount("fame:" + k) == 0 else { return NO("You've already done this activity this year.") }
            let cost = Pr.px(1000), copies = jsRound(Double(1000 + v*v*2) * (0.7 + Double(writeTalent) * 0.006)), royalty = Pr.px(3000), quote = fameQuote(k,v)
            if mode.isEmpty {
                let desc = k == "book" ? "Publish a memoir. Sales depend on your fame and how well you write." : k == "crash" ? "Start a public rant on a livestream? Fans might rally behind you or turn against you." : row.2 + "."
                let rows: [(String,String)] = k == "book" ? [("Writing skill",String(writeSkill)),("Publishing cost",Fmt.money(cost)),("Royalty per 1,000 copies",Fmt.money(royalty))] : k == "crash" ? [] : [("Appearance fee",Fmt.money(quote))]
                let info = PurchaseInfo(sid:"fame",lid:"",icon:row.3,title:row.1,cat:"Fame",desc:desc,rows:rows,buttons:[(k == "book" ? "Publish" : k == "crash" ? "Go live" : "Accept",k + "|confirm"),("Cancel","cancel")])
                return Result(m:"",ok:false,ask:info)
            }
            guard mode == "confirm" else { return NO("Cancelled.") }
            if k == "book" && c.money < cost { return NO("You need " + Fmt.money(cost) + " to publish.") }
            yrBump("fame:" + k)
            var delta = 2, msg = "", tone = "yes"
            if k == "book" {
                let sold = jsRound(Double(copies * ri(50,150)) / 100), profit = jsRound(Double(sold * royalty) / 1000) - cost
                c.money += profit; msg = "Your memoir sold \(sold) copies. Profit after publishing: " + Fmt.money(profit) + "."
            } else if k == "crash" {
                let good = ch(0.45); delta = good ? 6 : -10; tone = good ? "yes" : "no"; fameFollowers(good ? 0.12 : -0.15)
                msg = good ? "Fans backed your unfiltered rant." : "The livestream backfired. Fans unfollowed you."
            } else {
                c.money += quote
                msg = (["commercial":"Your commercial aired","photo":"Your magazine feature hit newsstands","talk":"Your late-night interview aired"][k] ?? "") + ". You earned " + Fmt.money(quote) + "."
                delta = k == "commercial" ? 1 : 3
            }
            if k != "crash" { actorFans(v * 20) }
            delta = publicFameChange(delta, before: v)
            return R(msg + " Fame " + (delta > 0 ? "+" : "") + String(delta) + " points.",title:row.1,tone:tone)
        }
    }
}
