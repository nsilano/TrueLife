import Foundation

public struct ProposalRing: Equatable { public var idx: Int; public var name: String; public var fake: Bool; public var cost: Int; public var onion: Bool }
public struct Venue: Equatable { public var id: String; public var name: String; public var cost: Int }

/// Proposals: a ring (or something funny) plus a venue, and the venue changes the reaction.
extension Game {
    /// Jewelry the player owns; if there is none, a funny stand-in.
    public func proposalRings() -> [ProposalRing] {
        var l: [ProposalRing] = []
        for (i, it) in c.items.enumerated() where it.fine == true || it.fake == true {
            l.append(ProposalRing(idx: i, name: it.name, fake: it.fake == true, cost: it.cost, onion: false))
        }
        return l.isEmpty ? [ProposalRing(idx: -1, name: "Onion ring (from the snack bar)", fake: false, cost: 0, onion: true)] : l
    }
    public func venues() -> [Venue] { T("VENUES").array.map { Venue(id: $0["id"].string, name: $0["name"].string, cost: $0["cost"].int) } }

    public func proposeTo(_ id: String, ring ringI: Int, venue: String) -> Result {
        guard let p = person(id), let V = T("VENUES").array.first(where: { $0["id"].string == venue }) else { return NO("Pick a ring and a place first.") }
        if c.age < marryAge || p.age < marryAge { return NO("You must both be \(marryAge) to marry in \(c.country).") }
        let vcost = V["cost"].int, vmod = V["mod"].double, vname = V["name"].string
        if vcost > 0 && c.money < vcost { return NO("You can't afford \(vname.lowercased()) (\(Fmt.money(vcost))).") }
        var item: Item? = nil
        if ringI >= 0 {
            guard ringI < c.items.count, c.items[ringI].fine == true || c.items[ringI].fake == true else { return NO("Pick a ring first.") }
            item = c.items[ringI]
        }
        let n = p.first
        return act(0) {
            c.money -= vcost
            var rm = 0.0, notes = "", bad = false
            if let it = item {
                if it.fake == true {
                    rm = -0.08
                    if ch(0.35) { rm -= 0.25; bad = true; notes = " \(n) held the ring up to the light. \"Is this... plastic?\"" }
                    else { notes = " \(n) didn't notice the ring was a fake. Yet." }
                } else {
                    rm = it.cost >= 20000 ? 0.15 : it.cost >= 4000 ? 0.1 : 0.05
                    notes = " The \(it.name.lowercased()) sparkled."
                }
                if !it.name.lowercased().contains("ring") { rm -= 0.06; notes += " It wasn't exactly a ring, though." }
            } else { rm = -0.3; bad = true; notes = " You presented an onion ring. \(n) stared at it for a long time." }
            let odds = Double(p.close) / 100 * 1.1 - 0.05 + vmod + rm
            func fill(_ s: String) -> String { s.replacingOccurrences(of: "{n}", with: n) }
            if ch(odds) {
                if ringI >= 0 { c.items.remove(at: ringI) }
                if let i = c.people.firstIndex(where: { $0.id == id }) { c.people[i].rel = "spouse"; c.people[i].liveIn = true; c.people[i].close = clamp(c.people[i].close + 15) }
                add("mood", 15); glow(8)
                return R(fill(V["yes"].string) + notes + " You're engaged and married!")
            }
            add("mood", -10)
            let leave = 0.25 + (vmod < -0.1 ? 0.3 : 0) + (bad ? 0.15 : 0)
            if ch(leave) { c.people.removeAll { $0.id == id }; return R(fill(V["no"].string) + notes + " \(n) ended things.") }
            closer(id, vmod < 0 ? -22 : -12)
            return R(fill(V["no"].string) + notes)
        }
    }
}
