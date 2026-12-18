import Foundation

/// Prison life: the Activities tab becomes the prison menu while you're locked up.
extension Game {
    static let secWord = ["juvenile": "Juvenile", "minimum": "Minimum", "medium": "Medium", "maximum": "Maximum"]
    /// Fills in fields older saves don't have (respect, security, prison name).
    @discardableResult func prisonOf() -> Prison? {
        guard var pr = c.prison else { return nil }
        if pr.respect == nil { pr.respect = 20 }
        if pr.sec == nil { pr.sec = pr.total <= 2 ? "minimum" : pr.total <= 10 ? "medium" : "maximum" }
        if pr.name == nil { pr.name = "\(pickS(T("PRISON_PLACES").strings)) \(T("PRISON_KINDS")[pr.sec!].string)" }
        if pr != c.prison { c.prison = pr }
        return pr
    }
    func editPrison(_ f: (inout Prison) -> Void) { prisonOf(); if var pr = c.prison { f(&pr); c.prison = pr } }
    /// The inmates in your block: a nickname, how tough they are, and how they feel about you.
    @discardableResult public func inmates() -> [Inmate] {
        guard prisonOf() != nil else { return [] }
        if c.prison!.inmates == nil {
            let nk = shuffled(T("INMATE_NICKS").strings), gangs = T("PRISON_GANGS").array.count
            c.prison!.inmates = (0..<10).map { i in Inmate(id: "i\(i)", nick: nk[i], first: fname("male"), age: ri(19, 64), close: ri(0, 15), tough: ri(10, 95), gang: ch(0.4) ? ri(0, gangs - 1) : nil) }
        }
        return c.prison!.inmates!
    }
    func freeFromPrison() { c.prison = nil; c.home = Home.simple(canGoHome ? "parents" : "homeless") }
    func appeal() -> Result {
        guard let pr = prisonOf() else { return NO("You're not in prison.") }
        if let e = yrLimit("appeal", 1, "appealed your sentence") { return e }
        let fee = Pr.px(pr.sec == "maximum" ? 20000 : 5000)
        if c.money < fee { return NO("An appeal lawyer wants \(Fmt.money(fee)). You can't afford one.") }
        yrBump("appeal"); c.money -= fee
        let p = 0.12 + Double(c.st.smarts - 50) / 400 + Double(pr.behave - 50) / 400
        if ch(p * 0.25) { freeFromPrison(); crimeResult("Overturned on appeal"); return R("You paid \(Fmt.money(fee)) for an appeal lawyer, and the court overturned your conviction! You walked out a free person.", title: "Conviction Overturned!", tone: "yes") }
        if ch(p) {
            let cut = max(1, jsRound(Double(pr.left) * (0.25 + rnd() * 0.35)))
            editPrison { $0.left = max(1, $0.left - cut); $0.total -= cut }
            return R("You paid \(Fmt.money(fee)) for an appeal lawyer. The judge cut \(cut) year\(cut > 1 ? "s" : "") off your sentence.", title: "Appeal Granted", tone: "yes")
        }
        return R("You paid \(Fmt.money(fee)) for an appeal lawyer, but the court rejected your appeal.", title: "Appeal Denied", tone: "no")
    }
    func bribeGuards() -> Result {
        guard let pr = prisonOf() else { return NO("You're not in prison.") }
        if let e = yrLimit("pbribe", 1, "tried to bribe a guard") { return e }
        let sec = pr.sec ?? "medium", cost = Pr.px(["juvenile": 3000, "minimum": 8000, "medium": 30000, "maximum": 120000][sec] ?? 30000)
        if c.money < cost { return NO("A guard hinted it would take \(Fmt.money(cost)). You don't have it.") }
        yrBump("pbribe")
        if ch(["juvenile": 0.3, "minimum": 0.35, "medium": 0.2, "maximum": 0.08][sec] ?? 0.2) {
            c.money -= cost; freeFromPrison(); crimeResult("Bribed out")
            return R("You paid a guard \(Fmt.money(cost)). Your paperwork got \"lost\" and you walked out the front gate.", title: "You're Out!", tone: "yes")
        }
        c.money -= cost / 2; let extra = ch(0.5)
        editPrison { $0.behave = clamp($0.behave - 20); if extra { $0.left += 1; $0.total += 1 } }
        return R("The guard took \(Fmt.money(cost / 2)) and reported you anyway.\(extra ? " A year was added to your sentence." : "")", title: "Busted", tone: "no")
    }
    public func prisonLetter(_ id: String) -> Result {
        act(0) {
            guard let p = person(id), p.alive else { return NO("Pick someone.") }
            if let e = yrLimit("letter", 3, "written letters") { return e }
            yrBump("letter"); closer(id, ri(4, 10))
            let back = ch(0.3 + Double(p.close) / 200); add("mood", back ? ri(3, 6) : 1)
            return R("You wrote a letter to your \(relLabel(p).lowercased()) \(p.first).\(back ? " \(p.first) wrote back!" : " You never heard back.")")
        }
    }
    public func prisonJob(_ k: Int) -> Result {
        act(0) {
            guard let pr = prisonOf() else { return NO("You're not in prison.") }
            let J = T("PRISON_JOBS")[k]; if J.isNull { return NO("Pick a job.") }
            if pr.job == k { return NO("You already work in the \(J["n"].string.lowercased()).") }
            if pr.behave < 25 { return NO("The warden won't give you a job until your behavior improves.") }
            editPrison { $0.job = k; $0.behave = clamp($0.behave + 3) }
            return R("You got a prison job: \(J["n"].string.lowercased()). It pays \(Fmt.money(J["pay"].int)) a year.")
        }
    }
    public func quitPrisonJob() -> Result {
        act(0) {
            guard let j = prisonOf()?.job else { return NO("You don't have a prison job.") }
            editPrison { $0.job = nil }; return R("You quit your job in the \(T("PRISON_JOBS")[j]["n"].string.lowercased()).")
        }
    }
    public func joinGang(_ k: Int) -> Result {
        act(0) {
            guard let pr = prisonOf() else { return NO("You're not in prison.") }
            let G = T("PRISON_GANGS")[k]; if G.isNull { return NO("Pick a gang.") }
            if pr.gang == k { return NO("You're already in \(G["n"].string).") }
            if (pr.respect ?? 0) < G["need"].int { return NO("\(G["n"].string) laughed you off. You need more respect in the yard first.") }
            if let old = pr.gang { editPrison { $0.respect = clamp(($0.respect ?? 20) - 10) }; write("You left \(T("PRISON_GANGS")[old]["n"].string). They won't forget it.") }
            editPrison { $0.gang = k; $0.respect = clamp(($0.respect ?? 20) + 10); $0.behave = clamp($0.behave - 10) }
            return R("You joined \(G["n"].string). Nobody in the yard will mess with you as easily now.")
        }
    }
    public func leaveGang() -> Result {
        act(0) {
            guard let g = prisonOf()?.gang else { return NO("You're not in a gang.") }
            let n = T("PRISON_GANGS")[g]["n"].string
            editPrison { $0.gang = nil; $0.respect = clamp(($0.respect ?? 20) - 10); $0.behave = clamp($0.behave + 5) }
            if ch(0.4) { hurtBy(ri(1, 3), 7); return R("You walked away from \(n). They jumped you in the shower on your way out.") }
            return R("You walked away from \(n).")
        }
    }
    /// The yard: talk to inmates, make friends or enemies, or start a fight.
    public func inmateAct(_ id: String, _ a: String) -> Result {
        act(a == "attack" ? 0 : 5) {
            guard let i = inmates().firstIndex(where: { $0.id == id }) else { return NO("Pick someone.") }
            let m = c.prison!.inmates![i], nm = m.nick
            func setClose(_ d: Int) { c.prison!.inmates![i].close = clamp(m.close + d) }
            switch a {
            case "talk": setClose(ri(3, 8)); editPrison { $0.respect = clamp(($0.respect ?? 20) + 1) }
                return R(pickS(["You and \(nm) talked about life on the outside.", "\(nm) told you how they ended up in here.", "You traded stories with \(nm) at lunch."]))
            case "compliment": setClose(ri(2, 6)); return R("You told \(nm) their tattoos look sharp.")
            case "favor":
                if m.close < 30 { return NO("\(nm) doesn't know you well enough to help.") }
                add("mood", ri(1, 3) + 2); setClose(-5)
                return R(pickS(["\(nm) snuck you an extra dessert from the kitchen.", "\(nm) got you a contraband candy bar.", "\(nm) warned you about a guard who's out to get you."]))
            case "insult":
                setClose(-ri(8, 15))
                if m.tough > c.fit && ch(0.45) { let n = ri(1, 3); hurtBy(n, 7); editPrison { $0.respect = clamp(($0.respect ?? 20) - 3) }; return R("You insulted \(nm). They hit you \(["once", "twice", "three times"][n - 1]) before the guards broke it up.") }
                editPrison { $0.respect = clamp(($0.respect ?? 20) + 3) }; return R("You insulted \(nm) in front of the whole yard. They backed down.")
            case "attack":
                editPrison { $0.behave = clamp($0.behave - 20); $0.foe = id }
                startFight("inmate"); s.fight?.foe = nm; return R("You squared up to \(nm) in the yard.")
            default: return NO("Nothing happened.")
            }
        }
    }
    /// Riot mini-game result: how many inmates joined before the guards caught you, and whether you got all of them.
    public func riotStart() -> Result? { guard prisonOf() != nil else { return NO("You're not in prison.") }; if let e = yrLimit("riot", 1, "tried to start a riot") { return e }; yrBump("riot"); return nil }
    public func riotEnd(_ n: Int, _ won: Bool) -> Result {
        act(10) {
            guard prisonOf() != nil else { return NO("You're not in prison.") }
            editPrison { $0.behave = clamp($0.behave - (won ? 40 : 25)); $0.respect = clamp(($0.respect ?? 20) + jsRound(Double(n) * 1.5) + (won ? 10 : 0)) }
            if won {
                if ch(0.3) { let pr = c.prison!; c.escLeft = pr.left; c.escCrime = pr.crime; c.prison = nil; c.fugitive = true; c.home = Home.simple("homeless")
                    return R("The riot took over the whole block, and in the chaos you slipped over the fence! You're a fugitive now.", title: "Riot!", tone: "yes") }
                return R("You got \(n) inmates to riot. The block was locked down for a week before the guards took it back. Everyone knows your name now.", title: "Riot!", tone: "yes")
            }
            let extra = ch(0.5) ? ri(1, 2) : 0
            if extra > 0 { editPrison { $0.left += extra; $0.total += extra } }
            return R("Your riot fell apart after \(n) inmate\(n == 1 ? "" : "s") joined.\(extra > 0 ? " \(extra) year\(extra > 1 ? "s were" : " was") added to your sentence for inciting a riot." : "")", title: "Sound the Alarm", tone: "no")
        }
    }
    /// The Sentence popup.
    public func sentenceModal() -> Modal? {
        guard let pr = prisonOf() else { return nil }
        var rows = [["Sentence", pr.total >= 60 ? "Life" : "\(pr.total) year\(pr.total > 1 ? "s" : "")"], ["Years left", pr.total >= 60 ? "Life" : "\(pr.left)"], ["Prison", pr.name ?? ""], ["Security", Game.secWord[pr.sec ?? "medium"] ?? ""], ["Crimes", Game.cap(pr.crime)]]
        if let g = pr.gang { rows.append(["Gang", T("PRISON_GANGS")[g]["n"].string]) }
        return Modal(kicker: "\(c.first) \(c.last)", title: "Prison Sentence", body: "", tone: "", art: "chain", rows: rows, meters: [ModalMeter(label: "Behavior", value: pr.behave), ModalMeter(label: "Respect", value: pr.respect ?? 20)])
    }
}
