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
            c.prison!.inmates = (0..<10).map { i in newInmate("i\(i)", nk[i], gangs) }
        }
        if c.prison!.inmates!.contains(where: { $0.last == nil }) { for i in c.prison!.inmates!.indices where c.prison!.inmates![i].last == nil { c.prison!.inmates![i].last = lname() } }
        return c.prison!.inmates!
    }
    func newInmate(_ id: String, _ nick: String, _ gangs: Int) -> Inmate {
        Inmate(id: id, nick: nick, first: fname("male"), last: lname(), age: ri(19, 64), close: ri(0, 15), tough: ri(10, 95), gang: ch(0.4) ? ri(0, gangs - 1) : nil)
    }
    /// First "Nick" Last.
    public static func inmateName(_ m: Inmate) -> String { "\(m.first) \"\(m.nick)\" \(m.last ?? "")".trimmingCharacters(in: .whitespaces) }
    static func andList(_ L: [String]) -> String { L.count < 2 ? (L.first ?? "") : L.dropLast().joined(separator: ", ") + " and " + L.last! }
    /// A new arrival takes the bunk of an inmate who died.
    func replaceInmate(_ id: String) {
        guard var pr = c.prison, var L = pr.inmates, let k = L.firstIndex(where: { $0.id == id }) else { return }
        let used = L.map { $0.nick }, nk = T("INMATE_NICKS").strings.filter { !used.contains($0) }, n = (pr.nid ?? 10) + 1
        L[k] = newInmate("i\(n)", pick(nk) ?? "New Guy", T("PRISON_GANGS").array.count)
        pr.nid = n; pr.inmates = L; if pr.foe == id { pr.foe = nil }; c.prison = pr
    }
    func freeFromPrison() { c.prison = nil; c.home = Home.simple(homeAfterJail) }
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
    // MARK: Riot (a prompt for now; the snake mini-game in CrimeViews.swift is parked until character portraits exist)
    static let riotNeed = 10
    static let riotWays: [(text: String, bonus: Int, kill: Double, line: String)] = [
        ("Rally the yard", 0, 0.15, "You climbed onto a bench in the yard and started shouting about the guards"),
        ("Start a brawl in the cafeteria", 2, 0.3, "You flipped a tray onto the biggest guy in the cafeteria"),
        ("Set a mattress on fire", 4, 0.5, "You lit a mattress and shoved it into the hallway")]
    public func riotPrompt() -> Result {
        guard let pr = prisonOf() else { return NO("You're not in prison.") }
        if yrCount("riot") >= 1 { return NO("You've already tried to start a riot this year. Try again next year.") }
        let fans = inmates().filter { $0.close >= 40 }.count
        var p = Pending(kind: "riot", title: "Start a Riot", cat: "Prison",
                        text: "You'll need at least \(Game.riotNeed) inmates to join you before the guards lock it down. The more respect you have in the yard, the more will follow you. Bigger chaos pulls in more people, but someone could get killed.",
                        choices: Game.riotWays.enumerated().map { PChoice(id: $0.offset, text: $0.element.text) } + [PChoice(id: 3, text: "Never mind")])
        p.rows = [["Respect", "\(pr.respect ?? 20)/100"], ["Friends in the yard", "\(fans)"], ["Gang", pr.gang.map { T("PRISON_GANGS")[$0]["n"].string } ?? "None"]]; p.tone = "no"
        s.pending = p
        return R("")
    }
    func riotJoin(_ k: Int) -> Int {
        let pr = c.prison!, L = inmates()
        return max(0, jsRound(Double(pr.respect ?? 20) / 12 + Double(L.filter { $0.close >= 40 }.count) * 1.2 + (pr.gang != nil ? 3 : 0) + Double(Game.riotWays[k].bonus) + Double(ri(-2, 5))))
    }
    func resolveRiot(_ k: Int) {
        guard prisonOf() != nil, k < 3 else { write("You thought better of starting a riot."); return }
        yrBump("riot")
        let W = Game.riotWays[k], n = riotJoin(k), L = inmates()
        editPrison { $0.behave = clamp($0.behave - 25) }
        if n < Game.riotNeed {
            let extra = ch(0.5) ? 1 : 0
            editPrison { if extra > 0 { $0.left += 1; $0.total += 1 }; $0.respect = clamp(($0.respect ?? 20) - 5) }
            write("\(W.line), but only \(n) inmate\(n == 1 ? "" : "s") joined in. The guards had it shut down in minutes.\(extra > 0 ? " A year was added to your sentence for inciting a riot." : "")")
            return setVerdict("Sound the Alarm", "no", [["Inmates who joined", "\(n)/\(Game.riotNeed)"], ["Years added", "\(extra)"]], kicker: "Riot", art: "handcuffs")
        }
        tally("riot")
        let hurt = ri(3, 9) + k * 2, dead = ch(W.kill) ? ri(1, k + 1) : 0, guardDied = ch(0.04 + Double(k) * 0.04)
        var you = ""
        if ch(0.35 + Double(k) * 0.1) { let h = ri(1, 3); hurtBy(h, 7); you = " You took \(["a hit", "two hits", "three hits"][h - 1]) in the chaos." }
        let foe = c.prison?.foe, victims = Array(shuffled(L.filter { $0.id != foe }).prefix(dead))
        victims.forEach { replaceInmate($0.id) }
        editPrison { pr in
            for i in (pr.inmates ?? []).indices where pr.inmates![i].close >= 20 { pr.inmates![i].close = clamp(pr.inmates![i].close + 5) }
            pr.respect = clamp((pr.respect ?? 20) + 15 + k * 3); pr.behave = clamp(pr.behave - 20)
        }
        let killedT = dead > 0 ? ", and \(Game.andList(victims.map(Game.inmateName))) \(dead > 1 ? "were" : "was") killed" : ""
        if ch(0.08) {
            let pr = c.prison!; c.escLeft = pr.left; c.escCrime = pr.crime; c.prison = nil; c.fugitive = true; c.home = Home.simple(c.age < 18 ? "parents" : "homeless")
            write("\(W.line), and \(n) inmates joined in. The block exploded. \(hurt) people were hurt\(dead > 0 ? " and \(dead) inmate\(dead > 1 ? "s were" : " was") killed" : ""). In the chaos, you slipped over the fence! You're a fugitive now.\(you)")
            return setVerdict("Riot!", "yes", [["Inmates who joined", "\(n)"], ["Injured", "\(hurt)"], ["Killed", "\(dead + (guardDied ? 1 : 0))"]], kicker: "Riot", art: "handcuffs")
        }
        let extra = ri(1, 3) + (dead > 0 ? ri(1, 3) : 0) + (guardDied ? ri(4, 8) : 0)
        editPrison { $0.left += extra; $0.total += extra }
        write("\(W.line), and \(n) inmates joined in. The riot took over the block for hours. \(hurt) people were hurt\(killedT)\(guardDied ? ". A guard died" : "").\(you) When it was over, \(extra) year\(extra > 1 ? "s were" : " was") added to your sentence for starting it.")
        setVerdict("Riot!", "no", [["Inmates who joined", "\(n)"], ["Injured", "\(hurt)"], ["Killed", "\(dead + (guardDied ? 1 : 0))"], ["Years added", "\(extra)"]], kicker: "Riot", art: "handcuffs")
    }
    /// The Sentence popup.
    public func sentenceModal() -> Modal? {
        guard let pr = prisonOf() else { return nil }
        var rows = [["Sentence", pr.total >= 60 ? "Life" : "\(pr.total) year\(pr.total > 1 ? "s" : "")"], ["Years left", pr.total >= 60 ? "Life" : "\(pr.left)"], ["Prison", pr.name ?? ""], ["Security", Game.secWord[pr.sec ?? "medium"] ?? ""], ["Crimes", Fmt.cap(pr.crime)]]
        if let g = pr.gang { rows.append(["Gang", T("PRISON_GANGS")[g]["n"].string]) }
        return Modal(kicker: "\(c.first) \(c.last)", title: "Prison Sentence", body: "", tone: "", art: "handcuffs", rows: rows, meters: [ModalMeter(label: "Behavior", value: pr.behave), ModalMeter(label: "Respect", value: pr.respect ?? 20)])
    }
}
