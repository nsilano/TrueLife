import Foundation

// Writing: Mind & Body > Writing. A natural talent you're born with, plus practice that adds up over years.
// It feeds scripts, the films and shows you direct, and your memoir. Mirrors the writing part of web/src/activities.js.
extension Game {
    /// Natural talent, 0 to 100. Set once per character and never changes.
    var knack: Int {
        if let k = c.knack { return k }
        var h: UInt32 = 7
        for x in (c.first + c.last + c.city).utf16 { h = h &* 31 &+ UInt32(x) }
        let k = Int(h % 61) + Int((h >> 9) % 41)
        c.knack = k; return k
    }
    public var knackWord: String { let k = knack; return k >= 80 ? "Born storyteller" : k >= 58 ? "A natural ear" : k >= 30 ? "Average" : "Words don't come easily" }
    public var writeSkill: Int { c.skills["writing"] ?? 0 }
    /// What your pages are worth: mostly practice, with a head start for natural writers.
    var writeTalent: Int { clamp(Double(writeSkill) * 0.85 + Double(knack) * 0.2) }
    /// How much writing skill practice can still add this year. Natural writers and the young learn faster, and it slows down near the top.
    public var writeRoom: Int {
        let base = (writeSkill >= 70 ? 4 : 7) + jsRound(Double(knack) / 20)
        return max(0, min(100 - writeSkill, max(1, jsRound(Double(base) * learnMul())) - yrCount("writeUp")))
    }
    /// Adds practice within the yearly limit and says what happened.
    @discardableResult func writeGain(_ n: Int) -> String {
        let room = writeRoom, g = min(room, learnGain(Double(n)))
        for _ in 0..<max(0, g) { yrBump("writeUp") }
        c.skills["writing"] = writeSkill + g
        return g > 0 ? " Writing skill +\(g)." : writeSkill >= 100 ? "" : room > 0 ? " " + Game.learnNone : " You've learned all you can about writing this year."
    }
    /// id, title, what it's for, youngest age, energy, times a year
    public static let writeActs: [(id: String, title: String, sub: String, min: Int, energy: Int, lim: Int)] = [
        ("read", "Read a Book", "Learn from other writers", 6, 5, 2), ("story", "Write a Short Story", "Practice, and maybe get published", 10, 10, 2),
        ("circle", "Writers' Group", "Share your pages with other writers", 16, 5, 1), ("class", "Writing Workshop", "A weekend with a published author", 16, 10, 1)]
    var writeOdds: Int { max(3, min(80, jsRound(Double(writeTalent) * 0.8 - 4))) }
    public func writeDone(_ op: String) -> Bool { yrCount("wr:" + op) >= (Game.writeActs.first { $0.id == op }?.lim ?? 1) }

    public func writeAct(_ cmd: String) -> Result {
        let w = cmd.components(separatedBy: "|"), op = w[0], arg = w.count > 1 ? w[1] : ""
        guard let A = Game.writeActs.first(where: { $0.id == op }) else { return NO("Pick an activity.") }
        let cost = Pr.px(600), si = c.dir?.scripts?.lastIndex { $0.group != true }
        if c.age < A.min { return NO("You must be \(A.min).") }
        if writeDone(op) { return NO("You've done that enough this year. Try again next year.") }
        func ask(_ desc: String, _ rows: [(String, String)], _ buttons: [(String, String)]) -> Result {
            var i = PurchaseInfo(sid: "wr", lid: "", icon: "pencil", title: A.title, cat: "Writing", desc: desc, rows: rows, buttons: buttons.map { ($0.0, op + "|" + $0.1) } + [("Never mind", "cancel")])
            i.pact = "wr"; i.meters = [("Writing skill", writeSkill)]
            return Result(m: "", ok: false, ask: i)
        }
        if arg.isEmpty {
            switch op {
            case "read": return ask("What are you in the mood for?", [], [("A great novel", "novel"), ("A famous movie script", "script"), ("Something trashy", "trash")])
            case "story": return ask("You have an idea and a free weekend. A magazine might want it.", [("Chance it gets published", "\(writeOdds)%")], [("Write it and send it out", "send"), ("Write it for yourself", "keep")])
            case "circle": return ask("Six writers, one table, too many opinions.", [], [("Read your pages out loud", "loud"), ("Sit back and listen", "listen")] + (si.map { [("Bring " + c.dir!.scripts![$0].title, "script")] } ?? []))
            default: return ask("Two days of classes with someone who has done it for a living.", [("Cost", Fmt.money(cost))], [("Pay and go", "go")])
            }
        }
        if op == "class" && c.money < cost { return NO("You need \(Fmt.money(cost)) for the workshop.") }
        return act(A.energy) {
            yrBump("wr:" + op); var m = "", tone = "yes", head = A.title
            switch op {
            case "read":
                if arg == "novel" { if ch(0.5) { add("smarts", 1) }; m = "You finished it at two in the morning and went back to read the first page again." + writeGain(2) }
                else if arg == "script" { add("stress", 1); m = "You read it with a pencil and marked every line that did two jobs at once." + writeGain(3) }
                else { add("mood", 4); calm(4); m = "It was terrible. You read it in one sitting." + writeGain(1) }
            case "story":
                let n = writeOdds, up = writeGain(3)
                if arg != "send" { add("mood", 2); calm(3); m = "You wrote it, read it back, and only winced twice." + up }
                else if ch(Double(n) / 100) { let pay = Pr.px(60 + writeTalent * ri(4, 9)); c.money += pay; tally("story"); add("mood", 6); glow(5); head = "Published"; m = "A magazine bought your story for \(Fmt.money(pay))." + up }
                else { add("mood", -3); tone = "no"; head = "Rejected"; m = "The editor sent back a form letter with one kind word written in the corner." + up }
            case "circle":
                if arg == "script", let si, var x = c.dir?.scripts?[si] {
                    let g = max(0, min(97 - x.q, ri(2, 5))); x.group = true; x.q += g; c.dir?.scripts?[si] = x
                    m = "They argued about \(x.title) for two hours. By the end you knew what to fix. Script +\(g)." + writeGain(2)
                } else if arg == "loud" {
                    if ch(0.3 + Double(writeTalent) / 160 + Double(c.st.charm) / 500) { add("mood", 5); m = "The room went quiet, and then everyone talked at once. They loved it." + writeGain(4) }
                    else { add("mood", -4); tone = "no"; m = "Someone asked if it was meant to be funny. It wasn't." + writeGain(4) }
                } else { m = "You learned more from other people's mistakes than you expected." + writeGain(2) }
            default: c.money -= cost; add("stress", 2); m = "The author crossed out half your page, and they were right about all of it." + writeGain(5)
            }
            return R(m, modal: Modal(kicker: "Writing", title: head, body: m, tone: tone, meters: [ModalMeter(label: "Writing skill", value: writeSkill)], icon: "pencil"), title: head, tone: tone)
        }
    }
}
