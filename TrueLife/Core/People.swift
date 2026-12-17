import Foundation

public var PERSON_ACTIONS: [String: (title: String, sub: String?, icon: String)] { [
    "spend": ("Spend Time", "Spend time with them", "cup"), "talk": ("Conversation", "Have a conversation", "chat"),
    "gift": ("Gift", "Give them a gift", "gift"), "insult": ("Insult", "Insult them", "bolt"),
    "ask": ("Ask for Money", "Ask them for money", "coin"), "compliment": ("Compliment", "Pay them a compliment", "heart"),
    "doctor": ("Doctor", "Take them to the doctor", "pill"), "deal": ("Deal", "Sell something to them", "bag"),
    "givemoney": ("Give Money", "Give them some money", "wallet"), "movie": ("Movie Theater", "Go to the movies with them", "film"),
    "movein": ("Move In Together", "Split the rent", "home"),
    "propose": ("Propose", "Better odds when you're close", "ring"), "baby": ("Have a Baby", "Once a year", "baby"),
    "breakup": ("Break Up", nil, "heartx"), "play": ("Play Together", "Both of you get happier", "paw"), "vet": ("Take to the Vet", "\(Fmt.money(Pr.px(200)))", "cross")] }

extension Game {
    public func personActions(_ p: Person) -> [String] {
        if !p.alive { return [] }
        if p.rel == "pet" { return ["play", "vet"] }
        if c.prison != nil { return p.rel == "friend" ? ["spend"] : ["spend", "insult"] }
        var l: [String] = []
        if c.age >= 3 && p.age >= 10 { l.append("ask") }
        l += ["compliment", "talk"]
        if c.age >= 18 { l += ["doctor", "deal"] }
        l.append("gift")
        if c.age >= 18 { l.append("givemoney") }
        l.append("insult")
        if c.age >= 13 { l.append("movie") }
        l.append("spend")
        if p.rel == "partner" && c.age >= 18 && p.liveIn != true && homeKind != "parents" && homeKind != "none" { l.append("movein") }
        if p.rel == "partner" && c.age >= marryAge { l.append("propose") }
        if isRomantic(p.rel) && c.age >= 18 && c.age <= 50 && p.age >= 18 { l.append("baby") }
        if isRomantic(p.rel) { l.append("breakup") }
        return l
    }

    public func interact(_ a: String, _ id: String) -> Result {
        let p = person(id); kick = p?.first
        defer { kick = nil }
        if p?.rel == "tenant" { return tenantInteract(a, id) }
        if isSchoolPerson(p) { return schoolInteract(a, id) }
        if isTeam(p) { return workInteract(a, id) }
        return interact2(a, id)
    }

    func interact2(_ a: String, _ id: String) -> Result {
        guard let p = person(id), p.alive else { return NO("They're not around anymore.") }
        if !personActions(p).contains(a) { return NO("You can't do that.") }
        let n = p.first, kid = c.age < 13
        func setP(_ f: (inout Person) -> Void) { if let i = c.people.firstIndex(where: { $0.id == id }) { f(&c.people[i]) } }
        switch a {
        case "spend":
            if p.spent == c.age { return NO("You already spent time with \(n) this year.") }
            return act(10) {
                setP { $0.spent = c.age }
                closer(id, ri(4, 10)); add("mood", ri(1, 3)); calm(3)
                if c.prison != nil { return R("\(n) came to visit you in prison.") }
                let L: [String]
                if p.rel == "mother" || p.rel == "father" {
                    L = kid ? ["You baked cookies with \(n).", "\(n) read you a bedtime story.", "You went to the zoo with \(n)."] : ["You had a long dinner with \(n).", "You helped \(n) with chores around the house.", "You watched an old movie with \(n)."]
                } else if isRomantic(p.rel) {
                    L = ["You and \(n) went on a picnic.", "You had a cozy movie night with \(n).", "You and \(n) took a weekend trip."]
                } else if p.rel == "child" {
                    L = p.age < 13 ? ["You took \(n) to the playground.", "You helped \(n) with homework."] : ["You took \(n) out to lunch.", "You and \(n) went to a ball game."]
                } else { L = ["You hung out with \(n).", "You and \(n) played video games all afternoon.", "You grabbed food with \(n)."] }
                return R(pickS(L))
            }
        case "talk":
            if p.talked == c.age { return NO("You already had a conversation with \(n) this year.") }
            return act(0) {
                setP { $0.talked = c.age }
                let good = ch(0.5 + Double(c.st.charm - 50) / 200 + Double(p.close - 50) / 200)
                closer(id, good ? ri(3, 7) : -ri(1, 4)); if good { calm(3) }
                let topic = pickS(Game.topics), agree = good ? ri(62, 96) : ri(8, 42)
                let t = "You and \(n) talked about \(topic). \(good ? "You saw eye to eye." : "It got a little awkward.")"
                return R(t, modal: Modal(kicker: nil, title: "Let's talk", body: t, tone: "", meters: [ModalMeter(label: "Agreement", value: agree)]))
            }
        case "compliment":
            if p.comp == c.age { return NO("You already complimented \(n) this year. Don't overdo it.") }
            return act(0) {
                setP { $0.comp = c.age }
                let good = ch(0.85); closer(id, good ? ri(2, 6) : -1); if good { add("mood", 1) }
                let t = good ? pickS(Game.compliments).replacingOccurrences(of: "{n}", with: n) : "You tried to compliment \(n), but it came out strange."
                return R(t, modal: Modal(kicker: nil, title: good ? "So sweet" : "Oops", body: t, tone: "", meters: [ModalMeter(label: "Their Appreciation", value: person(id)?.close ?? 0)]))
            }
        case "insult":
            return act(0) {
                closer(id, -ri(6, 15)); add("stress", 4)
                let t = ch(0.5) ? "You insulted \(n) and walked away feeling oddly powerful." : "You insulted \(n). The silence afterwards was loud."
                add("mood", ch(0.5) ? 2 : -4)
                return R(t, modal: Modal(kicker: nil, title: "Ouch", body: t, tone: "no", meters: [ModalMeter(label: "Their Appreciation", value: person(id)?.close ?? 0)]))
            }
        case "gift":
            if !kid { return NO("Pick a gift first.") }
            return act(0) { closer(id, ri(6, 12)); return R("You made \(n) a card with way too much glitter.") }
        case "givemoney", "deal", "doctor", "movie": return NO("Choose from the prompt first.")
        case "ask":
            if c.yr.asked.contains(id) { return NO("You already asked \(n) this year.") }
            return act(0) {
                c.yr.asked.append(id); let par = p.rel == "mother" || p.rel == "father"
                if !ch(Double(p.close) / (par ? 130 : 260)) { closer(id, -8); return R("You asked \(n) for money. They said no.") }
                let Wf: Double = ["poor": 0.3, "middle": 1.0, "rich": 5.0][c.wealth] ?? 1
                let base = c.age < 13 ? ri(5, 40) : c.age < 18 ? ri(20, 150) : par ? ri(200, 2000) : ri(20, 250)
                let amt = jsRound(Double(base) * (par ? Wf : 1)); c.money += amt; closer(id, -3)
                return R("You asked \(n) for money and got \(Fmt.money(amt)).")
            }
        case "movein":
            return act(0) { setP { $0.liveIn = true }; closer(id, ri(4, 8)); glow(3); return R("\(n) moved in with you. You're splitting the rent now.") }
        case "propose":
            return NO("Pick a ring and a place first.")
        case "baby":
            if c.preg != nil { return NO("A baby is already on the way.") }
            if c.yr.baby { return NO("Give it a year.") }
            if c.sterile == true && c.g == "male" && p.g != c.g { return NO("Your procedure means no kids with a partner.") }
            if ppl("child").count >= 6 { return NO("Your house is full!") }
            return act(0) {
                c.yr.baby = true; let adopt = p.g == c.g
                let fert = adopt ? 0.6 : max(0.1, 0.6 - Double(max(0, min(c.age, p.age) - 35)) * 0.04)
                if !ch(fert) { return R(adopt ? "You and \(n) applied to adopt. Still waiting to be matched." : "You and \(n) tried for a baby. No luck yet.") }
                if !adopt { c.preg = Pregnancy(text: "The baby you and \(n) were expecting arrived.", twins: false); return R("You and \(n) are expecting a baby! The baby is due in about nine months.") }
                let b = mkPerson("child", nil, 0, c.last, ri(80, 100)); c.people.append(b); add("mood", 12); glow(8)
                let w = b.g == "male" ? "son" : "daughter"
                return R("You and \(n) adopted a baby \(w), \(b.first)!")
            }
        case "breakup":
            return act(0) {
                c.people.removeAll { $0.id == id }; add("mood", p.rel == "spouse" ? -12 : -6); add("stress", 10)
                if p.rel == "spouse" {
                    let half = max(0, (c.money + c.invest) / 2); let fromInv = min(c.invest, half); c.invest -= fromInv; c.money -= half - fromInv
                    return R("You divorced \(n)." + (half > 0 ? " They got \(Fmt.money(half)) in the settlement." : ""))
                }
                return R("You broke up with \(n).")
            }
        case "play":
            if p.played == c.age { return NO("You already played with \(n) this year.") }
            return act(5) { setP { $0.played = c.age }; closer(id, ri(5, 10)); add("mood", ri(2, 4)); calm(5); return R(pickS(["You played fetch with \(n) for an hour.", "\(n) curled up on your lap.", "You took \(n) on a long walk."])) }
        default: // vet
            if c.age >= 18 && c.money < Pr.px(200) { return NO("A vet visit costs \(Fmt.money(Pr.px(200))).") }
            return act(0) {
                if c.age >= 18 { c.money -= Pr.px(200) }
                setP { $0.life = ($0.life ?? 10) + (self.ch(0.5) ? 1 : 0) }; closer(id, 2)
                return R("You took \(n) to the vet. They're in good shape.")
            }
        }
    }
}
