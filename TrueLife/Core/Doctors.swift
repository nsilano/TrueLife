import Foundation

/// Doctor visits (BitLife-style list). Each is limited per year instead of costing energy.
extension Game {
    /// Charges adults; returns a refusal result when they can't pay.
    func payFor(_ cost: Int, _ what: String) -> Result? {
        if c.age < 18 { return nil }
        if c.money < cost { return NO("\(what) costs \(Fmt.money(cost)).") }
        c.money -= cost; return nil
    }
    func er(_ arg: String? = nil) -> Result {
        // Same priority as ER_CASES. A flare is stabilized once per year without curing the underlying illness.
        let cases: [(id: String, desc: String, care: String, flare: Bool)] = [
            ("concussion", "Your head is pounding and you've started vomiting after a blow to the head.", "The ER team checked your reflexes and kept you under observation. You went home with a concussion recovery plan.", false),
            ("broken_leg", "Your leg is swelling fast. You can't put any weight on it.", "An X-ray showed a break in your leg. The team set the bone and fitted you with a cast and crutches.", false),
            ("broken_arm", "Your arm is bent at an odd angle and you can barely move it.", "An X-ray confirmed a fracture. The team set your arm and put it in a cast.", false),
            ("heart_disease", "A crushing pain spreads from your chest to your jaw.", "The team ran an ECG and treated the chest pain. You're stable, but your heart disease still needs follow-up.", true),
            ("asthma", "You're gasping for air. Your inhaler hasn't relieved the wheezing.", "A breathing treatment eased the attack. You can breathe comfortably again, but you still have asthma.", true),
            ("pneumonia", "Your fever has spiked and you're struggling to breathe even at rest.", "The team gave you oxygen and started treatment for pneumonia. Your breathing stabilized overnight.", true),
            ("diabetes", "You're shaking and confused. Your blood sugar has dropped dangerously low.", "The team gave you glucose and monitored you until you were alert again. You'll still need care for diabetes.", true),
        ]
        func prompt(_ title: String, _ desc: String, rows: [(String, String)] = [], buttons: [(String, String)] = [("Got it", "cancel")]) -> Result {
            let info = PurchaseInfo(sid: "er", lid: "", icon: "cross", title: title, cat: "Emergency Room", desc: desc, rows: rows, buttons: buttons)
            return Result(m: "", ok: false, ask: info)
        }
        guard let em = cases.first(where: { hasCond($0.id) && (!$0.flare || (c.st.health <= 25 && yrCount("er:" + $0.id) == 0)) }) else {
            guard let id = c.conds.first else { return prompt("ER admission declined", "The triage nurse turned you away. You have no active injury or diagnosed illness.") }
            let k = T("CONDS")[id], name = k["name"].string.lowercased()
            if yrCount("er:" + id) > 0 { return prompt("Follow-up care", "Your emergency has been treated. Follow up with the Doctor about your \(name).") }
            let doc = c.age >= 18 && k["h"].int >= 5 ? "Specialist" : "Doctor"
            return prompt("Routine care", "The nurse found no emergency signs linked to your \(name). See the \(doc) for an exam and a treatment plan.")
        }
        let name = T("CONDS")[em.id]["name"].string
        let quote = (arg ?? "").components(separatedBy: "|")
        guard quote.count == 2, quote[0] == em.id, let base = Int(quote[1]), (1500...6000).contains(base) else {
            let price = ri(1500, 6000), cost = c.age < 18 ? 0 : Pr.hx(price)
            return prompt(name, em.desc, rows: [("ER visit", cost == 0 ? "No charge" : Fmt.money(cost))],
                          buttons: [("Go to the ER", em.id + "|" + String(price)), ("Cancel", "cancel")])
        }
        if let e = payFor(Pr.hx(base), "The emergency room") { return e }
        add("health", ri(8, 15)); add("stress", 4)
        if em.flare { yrBump("er:" + em.id) } else { c.conds.removeAll { $0 == em.id } }
        return R(em.care, title: em.flare ? "Stabilized" : name, tone: "yes")
    }
    func optometrist() -> Result {
        if let e = payFor(Pr.hx(120), "An eye exam") { return e }
        add("mood", 2)
        return R(ch(0.3) ? "Your eyes were slightly worse than last time. You picked out a stylish new pair of glasses." : pickS(["The optometrist said your eyes are in great shape. Better than 20/20, even.", "You read the little letters, looked at the puff of air, and left with a free pamphlet."]))
    }
    func donateBlood() -> Result {
        if c.age < 16 { return NO("You must be 16 to donate.") }
        add("health", -1); add("karma", 4); add("mood", 3)
        return R(pickS(["You donated blood and got a free cookie and a sticker.", "You gave blood. A nurse said you saved up to three lives.", "You rolled up your sleeve, looked away and donated a pint of blood."]))
    }
    func donatePlasma() -> Result {
        if c.age < 18 { return NO("You must be 18 to donate plasma.") }
        let pay = ri(40, 70); c.money += pay; add("health", -2); add("karma", 2)
        return R("You sat in a donation chair for two hours and were paid \(Fmt.money(pay)).")
    }
    func psychiatrist() -> Result {
        if let e = payFor(c.age < 18 ? 0 : Pr.hx(250), "A psychiatrist visit") { return e }
        calm(14); add("mood", ri(3, 8))
        var m = c.age < 18 ? "You talked things through with the school counselor." : "You laid on a couch and talked about your childhood for an hour."
        for id in ["depression", "anxiety"] where hasCond(id) && ch(0.35) {
            c.conds.removeAll { $0 == id }; m += " Your \(T("CONDS")[id]["name"].string.lowercased()) is finally lifting."
        }
        if c.addict.alcohol > 40 || c.addict.gambling > 40 { m += " You talked about your habits." }
        return R(m)
    }
    func witchDoctor() -> Result {
        if let e = payFor(Pr.hx(400), "The witch doctor") { return e }
        let x = rnd()
        if x < 0.25, let id = c.conds.randomElement() {
            c.conds.removeAll { $0 == id }; add("mood", 4)
            return R("The witch doctor shook some bones, chanted for ten minutes and declared your \(T("CONDS")[id]["name"].string.lowercased()) gone. It actually worked!")
        }
        if x < 0.5 { add("mood", 6); return R("You drank something green and bubbling. You feel strangely lighter. You will never know why.") }
        if x < 0.75 { return R("The witch doctor kept your money and handed you a jar of mystery sludge. Nothing happened.") }
        if x < 0.9 { add("health", -6); return R("The sludge was not for drinking. You spent the night regretting it.") }
        add("mood", -3); return R("The witch doctor looked at your palm, gasped, and refused to tell you what he saw.")
    }
    func altDoc(_ kind: String) -> Result {
        let tbl: [String: (String, Int)] = ["acu": ("Acupuncturist", 120), "chiro": ("Chiropractor", 90), "colon": ("Colon hydrotherapy", 200), "homeo": ("Homeopathic doctor", 80)]
        guard let A = tbl[kind] else { return NO("Pick a treatment.") }
        if c.age < 18 { return NO("You must be 18.") }
        if let e = payFor(Pr.hx(A.1), A.0) { return e }
        switch kind {
        case "acu":
            calm(10)
            if ch(0.08) { add("health", -3); return R("The acupuncturist hit a nerve. You left feeling worse than when you came in.") }
            add("health", ri(1, 3)); return R("You lay still while tiny needles did their thing. You feel oddly relaxed.")
        case "chiro":
            if ch(0.06) { add("health", -5); return R("The chiropractor cracked something that was not supposed to crack. Ouch.") }
            add("health", ri(2, 4)); return R("CRACK. Your back feels amazing.")
        case "colon":
            let m = ri(-3, 4); add("mood", m); add("health", ri(-2, 2))
            return R(m >= 0 ? "You got your colon cleansed. You feel lighter. Mostly emotionally." : "You got your colon cleansed. You will never speak of it again.")
        default:
            add("mood", 2)
            if ch(0.03), let id = c.conds.randomElement() {
                c.conds.removeAll { $0 == id }
                return R("The homeopath handed you a vial of water. Your \(T("CONDS")[id]["name"].string.lowercased()) cleared up, which is statistically absurd.")
            }
            return R("The homeopath gave you a tiny vial of what is, scientifically, water. It was very expensive water.")
        }
    }
}
