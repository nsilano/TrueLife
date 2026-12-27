import Foundation

/// Justice: every arrest from age 13 goes police → lawyer → plea → verdict.
extension Game {
    /// Severity index: 0 petty, 1 misdemeanor, 2 felony, 3 serious felony, 4 violent felony.
    static func sevIx(_ y: [Int]) -> Int { let h = y[1]; return h <= 0 ? 0 : h <= 1 ? 1 : h <= 8 ? 2 : h <= 20 ? 3 : 4 }
    func caseFace(_ k: CourtCase) -> String {
        k.fine ? "a fine of up to \(Fmt.money(fineRange.1))" : k.juv ? "up to \(Game.yrs(k.years[1])) in juvenile detention"
            : k.years[1] >= 40 ? "\(k.years[0]) years to life in prison" : "\(k.years[0]) to \(Game.yrs(k.years[1])) in prison"
    }
    static func chargeList(_ k: CourtCase) -> String { let L = k.charges; return L.count < 2 ? L[0] : L.dropLast().joined(separator: ", ") + " and " + L.last! }
    func bribeCost(_ k: CourtCase) -> Int { Pr.px([300, 2000, 12000, 60000, 250000][Game.sevIx(k.years)]) }
    func setVerdict(_ title: String, _ tone: String, _ rows: [[String]]? = nil, kicker: String? = nil, art: String? = nil, meters: [ModalMeter] = []) {
        verdict = (title, tone); verdictRows = rows; verdictMeters = meters; verdictKicker = kicker
        verdictArt = art ?? (tone == "no" && rows != nil ? "handcuffs" : tone == "yes" ? "gavel" : "handcuffs")
    }

    func startTrial(_ crimeName: String, _ years0: [Int], _ text: String) {
        if c.prison != nil { c.prison!.behave = clamp(c.prison!.behave - 10); write("The guards wrote you up for it. No new trial: you're already inside."); return }
        if c.fugitive { let y = recapture(ri(0, 1)); write("The police caught you while you were on the run. You're back in prison for \(y) year\(y == 1 ? "" : "s")."); return }
        logCrime(crimeName)
        var years = years0.map { $0 > 0 ? max(1, jsRound(Double($0) * ci["pun"].double)) : 0 }
        if years[1] > 0 { actorArrestFallout(false) }
        var juv = c.age < 18, adult = ""
        if juv && years[1] >= 12 && c.age >= 16 { juv = false; adult = " Because of how serious it is, you'll be tried as an adult." }
        if juv { years = years[1] <= 0 ? [0, 0] : [0, min(3, Int((Double(years[1]) / 3).rounded(.up)))] }
        let pr = priors(crimeName)
        if pr > 0 {
            var up = ""
            if !juv && years[1] <= 0 && pr >= 3 { years = pr >= 6 ? [1, 2] : [0, 1]; up = " Prosecutors are pushing for jail time this time." }
            adult += "\n\nYour record shows \(priorWord(crimeName, pr)).\(up)"
        }
        s.courtCase = CourtCase(crime: crimeName, charges: [crimeName], years: years, juv: juv, fine: years[1] <= 0, adult: adult, text: text, pat: ri(25, 90))
        arrestPrompt()
    }
    /// The police scene: go quietly, bribe, mouth off or run. The last three can add charges.
    func arrestPrompt() {
        guard let k = s.courtCase else { return }
        let sv = Game.sevIx(k.years), n = [2, 3, ri(4, 8), ri(9, 16), ri(14, 24)][sv], b = bribeCost(k)
        let scene = sv == 0 ? "A security guard held you until the police arrived." : sv == 1 ? "A patrol car pulled up with its lights flashing."
            : sv == 2 ? "\(n) officers surrounded you." : sv == 3 ? "\(n) officers and \(ri(2, 4)) detectives showed up." : "\(n) officers, \(ri(3, 8)) detectives and the police chief are all on the scene."
        var p = Pending(kind: "arrest", title: "Police", cat: "Justice", text: "\(k.text)\(k.adult)\n\n\(scene) What do you do?",
                        choices: [PChoice(id: 0, text: "Go quietly"), PChoice(id: 1, text: "Offer a bribe (\(Fmt.money(b)))", ok: c.money >= b), PChoice(id: 2, text: "Mouth off"), PChoice(id: 3, text: "Make a run for it")])
        p.rows = [["Charge", Fmt.cap(k.crime)]]; p.meters = [PMeter(label: "Patience", value: k.pat)]; p.tone = "no"
        s.pending = p
    }
    func addCharge(_ name: String, _ lo: Int, _ hi: Int) {
        guard var k = s.courtCase else { return }
        k.charges.append(name)
        if k.fine { if hi > 0 { k.fine = false; k.years = [lo, hi] } } else { k.years = [k.years[0] + lo, k.years[1] + hi] }
        if k.juv && !k.fine { k.years = [0, min(5, k.years[1])] }
        s.courtCase = k
    }
    func hurtBy(_ n: Int, _ per: Int) { add("health", -min(per * n, max(0, c.st.health - 5))); hits = n }
    func resolveArrest(_ i: Int) {
        guard let k = s.courtCase else { return }
        let sv = Game.sevIx(k.years)
        if i == 0 { write("You put your hands up and went quietly."); return lawyerPrompt() }
        if i == 1 {
            let b = bribeCost(k); if c.money < b { return lawyerPrompt() }
            if ch([0.6, 0.45, 0.3, 0.15, 0.06][sv] + Double(k.pat - 50) / 300) {
                c.money -= b; write("You slipped the officer \(Fmt.money(b)). They looked around, pocketed it and let you go."); crimeResult("Bribed the police"); s.courtCase = nil; return setVerdict("Let Go", "yes")
            }
            write("The officer refused your \(Fmt.money(b)) and added bribery to your charges."); addCharge("bribing an officer", 1, 3); setVerdict("Add That to the Charges", "no"); return lawyerPrompt()
        }
        if i == 2 {
            add("mood", ri(1, 4))
            if ch(0.5) { hurtBy(ri(1, 2), 5); write("You mouthed off and the officers roughed you up.") } else { write("You mouthed off. The officers just rolled their eyes.") }
            if ch(0.5) { addCharge("resisting arrest", 0, 1); write("They added resisting arrest to your charges."); setVerdict("Add That to the Charges", "no") }
            return lawyerPrompt()
        }
        let pr = max(0.08, min(0.7, 0.2 + Double(c.fit - 50) / 250 + Double(c.st.health - 50) / 500 + [0.2, 0.12, 0, -0.05, -0.08][sv]))
        if ch(pr) {
            s.courtCase = nil
            if k.fine { write("You ran and lost them in an alley. Nobody came after you over something this small."); crimeResult("Ran off"); return setVerdict("You Got Away!", "yes") }
            c.fugitive = true; c.escLeft = max(1, sentenceAt(k.years, 0.5)); c.escCrime = Game.chargeList(k)
            write("You ran and lost them! You're a fugitive now, wanted for \(Game.chargeList(k))."); crimeResult("Fled"); return setVerdict("You Got Away!", "yes")
        }
        hurtBy(ri(1, 2), 6); write("You ran, but they tackled you before you made it a block.")
        addCharge("evading arrest", 1, 3); setVerdict("Add That to the Charges", "no"); lawyerPrompt()
    }
    /// Pick a law firm (cheap or expensive) or take the free public defender. Parents pay for teens who can't.
    func lawyerPrompt() {
        guard var k = s.courtCase else { return }
        let f = lawyerFees(k.years, juv: k.juv), nm = shuffled(T("LAW_FIRMS").strings)
        k.firms = ["Public defender", nm[0], nm[1]]; k.fees = f; s.courtCase = k
        let pp = k.juv && !parents.isEmpty
        func can(_ i: Int) -> Bool { f[i] == 0 || c.money >= f[i] || pp }
        var p = Pending(kind: "lawyer", title: "Criminal Charges", cat: "Justice",
                        text: "You've been charged with \(Game.chargeList(k))\(k.charges.count > 1 ? "" : ", a \(Game.crimeSeverity(k.years))"), and face \(caseFace(k)).\n\nWho will defend you in court?",
                        choices: [PChoice(id: 1, text: nm[0], ok: can(1)), PChoice(id: 2, text: nm[1], ok: can(2)), PChoice(id: 0, text: "Public defender")])
        p.rows = [[nm[0], Fmt.money(f[1])], [nm[1], Fmt.money(f[2])], ["Public defender", Fmt.money(0)]]; p.tone = "no"
        s.pending = p
    }
    func resolveLawyer(_ iIn: Int) {
        guard var k = s.courtCase else { return }
        var i = min(max(iIn, 0), 2); let fee = k.fees.indices.contains(i) ? k.fees[i] : 0
        if fee > 0 {
            if c.money >= fee { c.money -= fee; write("You hired \(k.firms[i]) for \(Fmt.money(fee)).") }
            else if k.juv && !parents.isEmpty { parents.forEach { closer($0.id, -6) }; write("Your parents paid \(Fmt.money(fee)) to hire \(k.firms[i]).") }
            else { i = 0 }
        }
        if i == 0 { write("The court assigned you a public defender.") }
        k.law = i; s.courtCase = k; pleaPrompt()
    }
    func pleaPrompt() {
        guard let k = s.courtCase else { return }
        var p = Pending(kind: "plea", title: "Your Plea", cat: "Justice",
                        text: "The judge asks how you plead to \(Game.chargeList(k)). Pleading guilty usually gets a lighter sentence than losing at trial.",
                        choices: [PChoice(id: 0, text: "Guilty"), PChoice(id: 1, text: "Not guilty"), PChoice(id: 2, text: "No contest")])
        p.rows = [[k.fine ? "Possible fine" : "Possible sentence", Fmt.cap(caseFace(k))]]; p.tone = "no"
        s.pending = p
    }
    /// Guilty: a sure, light sentence. No contest: a little heavier. Not guilty: a trial, where your lawyer's skill decides, but losing costs more.
    func resolvePlea(_ i: Int) {
        guard let k = s.courtCase else { return }
        s.courtCase = nil
        let L = k.law, D = Game.trialDef[L], hi = k.years[1], fr = fineRange, cr = Game.chargeList(k)
        var pos: Double
        if i == 1 {
            write("You pleaded not guilty to \(cr), and the case went to trial.")
            let sevHit = hi <= 0 ? -0.05 : hi <= 1 ? 0 : hi <= 8 ? 0.04 : hi <= 20 ? 0.1 : 0.16
            let chance = D.chance - sevHit + Double(c.st.smarts - 50) / 400 + Double(c.st.charm - 50) / 600 + Double(c.karma - 50) / 600 - 0.05 * Double(min(4, c.record - 1)) - 0.04 * Double(k.charges.count - 1)
            if ch(max(0.03, chance)) {
                write(L == 2 ? "Your lawyers tore the prosecution apart. Not guilty!" : L == 1 ? "Your lawyer found holes in the case. The jury found you not guilty." : "Against the odds, the jury found you not guilty!")
                add("mood", 10); c.record = max(0, c.record - 1); crimeResult("Not guilty"); return setVerdict("Not Guilty!", "yes")
            }
            pos = min(1, D.pos.0 + rnd() * (D.pos.1 - D.pos.0) + 0.05); write("The jury found you guilty.")
        } else {
            pos = max(0, (i == 0 ? 0.15 + rnd() * 0.15 : 0.25 + rnd() * 0.2) - 0.05 * Double(L))
            write(i == 0 ? "You pleaded guilty to \(cr)." : "You pleaded no contest to \(cr).")
        }
        let pm = priorMult(k.charges), np = k.charges.map { priors($0) }.max() ?? 0
        let npRow: [[String]] = np > 0 ? [["Priors for this offense", "\(np)"]] : []
        func conv(_ jail: Bool) { for x in k.charges { addPrior(x, jail: jail) } }
        if k.fine {
            let amt = jsRound((Double(fr.0) + Double(fr.1 - fr.0) * pos) * repeatMult * pm)
            c.money -= amt; conv(false); crimeResult("Fined " + Fmt.money(amt)); write("You were fined \(Fmt.money(amt)).")
            return setVerdict("Guilty", "no", [["Fine", Fmt.money(amt)]] + npRow)
        }
        let y = k.juv ? jsRound(Double(hi) * pos) : sentenceAt(k.years, pos, pm)
        if y <= 0 { conv(false); crimeResult("Probation"); write("You got probation and community service."); return setVerdict("Guilty: Probation", "", [["Sentence", "Probation"]] + npRow) }
        conv(true)
        sendToPrison(y, cr); crimeResult(k.juv ? "\(Game.yrs(y)) juvenile detention" : Game.yrs(y))
        let P = c.prison
        setVerdict("Guilty", "no", [["Sentence", y >= 60 ? "Life" : "\(y) year\(y > 1 ? "s" : "")"], ["Prison", P?.name ?? "Prison"], ["Security", Fmt.cap(P?.sec ?? "medium")]] + npRow)
    }
}
