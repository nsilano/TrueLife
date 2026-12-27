import Foundation

let familyActions: [String: (title: String, sub: String, icon: String, cost: Int, boost: Int)] = [
    "anniversary":("Celebrate Anniversary","Plan a special day","heart",120,10),
    "counsel":("Counseling","Work on your relationship","chat",200,12),
    "intimacy":("Private Time","Share a romantic moment","heart",0,6),
    "birthcontrol":("Birth Control","Discuss family planning","heart",0,2),
    "vows":("Renew Vows","Celebrate your marriage","ring",500,14),
    "parenttime":("Parenting","Support your child's growth","book",0,9),
    "allowance":("Allowance","Give your child pocket money","wallet",50,5)
]
public var PERSON_ACTIONS: [String: (title: String, sub: String?, icon: String)] {
    var actions: [String: (title: String, sub: String?, icon: String)] = [
    "spend": ("Spend Time", "Spend time with them", "cup"), "talk": ("Conversation", "Have a conversation", "chat"),
    "gift": ("Gift", "Give them a gift", "gift"), "insult": ("Insult", "Insult them", "bolt"), "apologise": ("Apologise", "They are still upset with you", "heart"),
    "ask": ("Ask for Money", "Ask them for money", "coin"), "compliment": ("Compliment", "Pay them a compliment", "heart"),
    "doctor": ("Doctor", "Take them to the doctor", "pill"), "deal": ("Deal", "Sell something to them", "bag"),
    "givemoney": ("Give Money", "Give them some money", "wallet"), "movie": ("Movie Theater", "Go to the movies with them", "film"),
    "movein": ("Move In Together", "Split the rent", "home"),
    "propose": ("Propose", "Better odds when you're close", "ring"), "baby": ("Have a Baby", "Once a year", "baby"),
    "breakup": ("Break Up", nil, "heartx"), "play": ("Play Together", "Both of you get happier", "paw"), "vet": ("Take to the Vet", "\(Fmt.money(Pr.px(200)))", "cross")]
    for (k,d) in familyActions { actions[k] = (d.title,d.sub,d.icon) }
    return actions
}

extension Game {
    /// Not every hangout goes well: the bad ones cost closeness, mood and sometimes money.
    func badHangout(_ p: Person, _ id: String) -> Result {
        let n = p.first, rom = isRomantic(p.rel), par = p.rel == "mother" || p.rel == "father", kid = p.rel == "child"
        let loan = !rom && !par && !kid && c.age >= 18 && c.money >= Pr.px(100) && ch(0.3)
        let t: String
        if loan {
            let m = min(c.money, Pr.px(ri(40, 200))); c.money -= m
            t = pickS(["\(n) \"forgot their wallet\" again, so you covered everything: \(Fmt.money(m)) in total.", "\(n) borrowed \(Fmt.money(m)) and changed the subject when you brought it up."])
        } else if rom { t = pickS(["You and \(n) argued the whole evening about nothing.", "\(n) cancelled at the last minute and barely apologized.", "\(n) spent the whole date on their phone."]) }
        else if par { t = pickS(["\(n) lectured you about your life choices for two hours.", "\(n) was in a terrible mood and took it out on you.", "You and \(n) got into an old argument and neither of you backed down."]) }
        else if kid { t = pickS(["\(n) threw a tantrum in public and you had to leave.", "\(n) wouldn't listen and the whole outing fell apart."]) }
        else { t = pickS(["\(n) spent the whole time complaining.", "\(n) got a bit too drunk and embarrassed you.", "You and \(n) had a falling-out over something stupid."]) }
        closer(id, -ri(2, 8)); add("mood", -ri(1, 4)); add("stress", ri(3, 7))
        return R(t, modal: Modal(kicker: nil, title: "That Went Badly", body: t, tone: "no", meters: [ModalMeter(label: "Their Appreciation", value: person(id)?.close ?? 0)]))
    }
    public func personActions(_ p: Person) -> [String] {
        if !p.alive { return [] }
        if p.rel == "pet" { return ["play", "vet"] }
        if c.prison != nil { return p.rel == "friend" ? ["spend"] : ["spend", "insult"] }
        var l: [String] = []
        if p.grudge == true { l.append("apologise") }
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
        if isRomantic(p.rel) && c.age >= 18 && p.age >= 18 {
            l += ["anniversary","counsel","intimacy"]
            if p.g != c.g { l.append("birthcontrol") }
            if p.rel == "spouse" { l.append("vows") }
            if c.age <= 50 { l.append("baby") }
        }
        if p.rel == "child" && c.age >= 18 && p.age < 18 { l.append("parenttime"); if p.age >= 6 { l.append("allowance") } }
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
                if c.prison == nil && ch(0.15 + (p.close < 30 ? 0.1 : 0) + (c.stress > 70 ? 0.05 : 0)) { return badHangout(p, id) }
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
                let good = ch(min(0.9, max(0.4, 0.72 + Double(c.st.charm - 50) / 250 + Double(p.close - 50) / 300)))
                let blow = !good && ch(0.25)
                closer(id, good ? ri(3, 7) : blow ? -ri(8, 15) : -ri(2, 6))
                if good { calm(3) } else { add("mood", -ri(2, 5)); add("stress", ri(3, blow ? 12 : 8)) }
                let topic = pickS(Game.topics), agree = good ? ri(62, 96) : blow ? ri(0, 14) : ri(8, 42)
                let res = good ? "You saw eye to eye." : blow ? pickS(["It turned into a shouting match.", "They brought up something from years ago and stormed off.", "You said something you couldn't take back."]) : pickS(["It got awkward.", "Neither of you would back down.", "They seemed distracted and short with you."])
                let t = "You and \(n) talked about \(topic). \(res)"
                return R(t, modal: Modal(kicker: nil, title: blow ? "Blowup" : "Let's talk", body: t, tone: good ? "" : "no", meters: [ModalMeter(label: "Agreement", value: agree)]))
            }
        case "compliment":
            if p.comp == c.age { return NO("You already complimented \(n) this year. Don't overdo it.") }
            return act(0) {
                setP { $0.comp = c.age }
                let good = ch(min(0.9, 0.78 + Double(c.st.charm - 50) / 400)); closer(id, good ? ri(2, 6) : -ri(2, 6)); add("mood", good ? 1 : -1)
                let t = good ? pickS(Game.compliments).replacingOccurrences(of: "{n}", with: n) : pickS(["You tried to compliment \(n), but it came out strange.", "\(n) thought you were being sarcastic and got upset.", "\(n) took the compliment the wrong way and gave you a cold look."])
                return R(t, modal: Modal(kicker: nil, title: good ? "So sweet" : "Oops", body: t, tone: "", meters: [ModalMeter(label: "Their Appreciation", value: person(id)?.close ?? 0)]))
            }
        case "apologise":
            return act(0) {
                if ch(0.55 + Double(person(id)?.close ?? 0) / 300) {
                    if let i = c.people.firstIndex(where: { $0.id == id }) { c.people[i].grudge = nil }
                    closer(id, ri(8, 14)); add("karma", 2); return R("\(n) accepted your apology.")
                }
                closer(id, -2); return NO("\(n) isn't ready to forgive you yet.")
            }
        case "insult":
            return act(0) {
                if let i = c.people.firstIndex(where: { $0.id == id }) { c.people[i].grudge = true }
                closer(id, -ri(6, 15)); add("stress", 4)
                let t = ch(0.5) ? "You insulted \(n) and walked away feeling oddly powerful." : "You insulted \(n). The silence afterwards was loud."
                add("mood", ch(0.5) ? 2 : -4)
                return R(t, modal: Modal(kicker: nil, title: "Ouch", body: t, tone: "no", meters: [ModalMeter(label: "Their Appreciation", value: person(id)?.close ?? 0)]))
            }
        case "gift":
            return giftPrompt(id)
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
            if p.g != c.g && p.birthControl == true { return NO("Discuss stopping birth control together first.") }
            if c.preg != nil { return NO("A baby is already on the way.") }
            if c.yr.baby { return NO("Give it a year.") }
            if c.sterile == true && c.g == "male" && p.g != c.g { return NO("Your procedure means no kids with a partner.") }
            if ppl("child").count >= 6 { return NO("Your house is full!") }
            return act(0) {
                c.yr.baby = true; if !ch(min(0.98, 0.35 + Double(p.close)/150)) { return R(n + " isn’t ready for a child yet.") }; let adopt = p.g == c.g
                let fert = adopt ? 0.6 : max(0.1, 0.6 - Double(max(0, min(c.age, p.age) - 35)) * 0.04)
                if !ch(fert) { return R(adopt ? "You and \(n) applied to adopt. Still waiting to be matched." : "You and \(n) tried for a baby. No luck yet.") }
                if !adopt { c.preg = Pregnancy(text: "The baby you and \(n) were expecting arrived.", twins: false, dna: dnaOf(p)); return R("You and \(n) are expecting a baby! The baby is due in about nine months.") }
                var b = mkPerson("child", nil, 0, c.last, ri(80, 100)); b.dna = cultureDna(FaceRef(b), adopted: true); c.people.append(b); tally("adopt"); add("mood", 12); glow(8)
                let w = b.g == "male" ? "son" : "daughter"
                return R("You and \(n) adopted a baby \(w), \(b.first)!")
            }
        case "breakup":
            return act(0) {
                c.people.removeAll { $0.id == id }; add("mood", p.rel == "spouse" ? -12 : -6); add("stress", 10)
                if p.rel == "spouse" {
                    let half = max(0, (c.money + c.invest) / 2); let fromInv = min(c.invest, half); c.invest -= fromInv; c.money -= half - fromInv
                    splitCompany(p)
                    return R("You divorced \(n)." + (half > 0 ? " They got \(Fmt.money(half)) in the settlement." : ""))
                }
                return R("You broke up with \(n).")
            }
        case "play":
            if p.played == c.age { return NO("You already played with \(n) this year.") }
            return act(5) {
                setP { $0.played = c.age }
                if ch(0.15) {
                    let k = ri(0, 2); closer(id, -2); add("mood", -ri(1, 3))
                    if k == 0 { let m = min(c.money, Pr.px(ri(40, 200))); c.money -= m; return R("\(n) knocked over a lamp and chewed through a cable. Cleaning up cost \(Fmt.money(m)).") }
                    if k == 1 { add("health", -ri(1, 3)); return R("\(n) got overexcited and bit you during play.") }
                    add("stress", 6); return R("\(n) bolted out the gate and you spent hours looking for them.")
                }
                closer(id, ri(5, 10)); add("mood", ri(2, 4)); calm(5); return R(pickS(["You played fetch with \(n) for an hour.", "\(n) curled up on your lap.", "You took \(n) on a long walk."])) }
        default: // vet
            if c.age >= 18 && c.money < Pr.px(200) { return NO("A vet visit costs \(Fmt.money(Pr.px(200))).") }
            return act(0) {
                if c.age >= 18 { c.money -= Pr.px(200) }
                if ch(0.3) { let x = min(c.money, Pr.px(ri(100, 600))); c.money -= x; add("mood", -3); closer(id, 1); return R("The vet found a problem with \(n), and the treatment cost another \(Fmt.money(x)).") }
                setP { $0.life = ($0.life ?? 10) + (self.ch(0.5) ? 1 : 0) }; closer(id, 2)
                return R("You took \(n) to the vet. They're in good shape.")
            }
        }
    }
}
