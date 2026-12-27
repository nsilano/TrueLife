import Foundation

/// What you can tap in the Judge menu, and the pages under it. The engine is in Judge.swift.
/// Mirrors the second half of the judge part of web/src/work.js.
struct JudPrep { var id, name, line, art, stop, words: String; var odds: Int; var gain, button: String; var rep, know: Double, karma: Int; var good, bad: (String, String) }

extension Game {
    // MARK: Popups
    var judPlace: String { onBench ? judCourt(judRank) : "Law" }
    func judAsk(_ title: String, _ desc: String, _ rows: [(String, String)], _ buttons: [(String, String)], art: String = "gavel", cat: String? = nil, meters: [(String, Int)] = [], warn: String = "", forms: [FormPick] = [], noClose: Bool = false) -> Result {
        var i = PurchaseInfo(sid: "page", lid: "jud:", icon: "scale", title: title, cat: cat ?? judPlace, desc: desc, rows: rows, buttons: buttons)
        i.pact = "page"; i.art = art; i.meters = meters; i.warn = warn; i.forms = forms; i.noClose = noClose; return Result(m: "", ok: false, ask: i)
    }
    func judDone(_ title: String, _ msg: String, _ tone: String = "yes", art: String = "gavel", rows: [[String]] = [], meters: [(String, Int)] = []) -> Result {
        R(msg, modal: Modal(kicker: judPlace, title: title, body: msg, tone: tone, art: art, rows: rows, meters: meters.map { ModalMeter(label: $0.0, value: $0.1) }, icon: "scale"), title: title, tone: tone)
    }
    func judNo(_ msg: String) -> Result { Result(m: msg, ok: false, modal: Modal(kicker: "Law", title: "Not right now", body: msg, tone: "no", art: "gavel", icon: "scale")) }
    var judStop: String? { c.prison != nil ? "You can't do this from prison." : c.fugitive ? "You can't walk into a courthouse while you're on the run." : c.age < 14 ? "You need to be 14 to start on this path." : nil }
    /// "the recorded statement", but a name stays a name.
    func judThe(_ x: JudItem, _ text: String) -> String {
        let s = text.hasPrefix("The ") ? String(text.dropFirst(4)) : text, names = ["DL", "VL", "D", "V"].compactMap { x.t[$0] }
        if names.contains(where: { s.hasPrefix($0) }) { return s }
        if s.range(of: "^([A-Z]{2}|911)", options: .regularExpression) != nil { return "the " + s }
        return "the " + s.split(separator: " ").map { w -> String in
            let w = String(w), bare = String(w.prefix { $0.isLetter }), a = Array(w)
            let title = !a.isEmpty && a[0].isUppercase && (a.count == 1 || a[1].isLowercase)
            return title && !names.contains { $0.contains(bare) } ? w.lowercased() : w
        }.joined(separator: " ")
    }
    private func dot(_ s: String) -> String { s.hasSuffix(".") ? s : s + "." }
    /// What a lawyer says when you ask.
    func judAnswer(_ x: JudItem, _ side: String, _ k: String) -> String {
        let t = judT(x.k), f = { (s: String) in self.judText(x, s) }, DL = x.t["DL"] ?? "", VL = x.t["VL"] ?? ""
        func top(_ key: String, _ L: [Int]) -> JSON { t[key][L.max { t[key][$0][1].double < t[key][$1][1].double } ?? 0] }
        switch k {
        case "best": let e = top("pe", x.pe); return "start with " + judThe(x, f(e[2].string)) + ". " + f(e[3].string)
        case "doubt": let e = top("de", x.de); return "start with " + judThe(x, f(e[2].string)) + ". " + f(e[3].string)
        case "weak":
            if let e = x.m.first(where: { $0.e != nil && $0.r == nil })?.e { return "I worry about " + judThe(x, f(t["pe"][e][2].string)) + ". If you keep it out, we have a harder road." }
            let e = x.pe.min { t["pe"][$0][1].double < t["pe"][$1][1].double } ?? 0
            return "I wouldn't hang the whole case on " + judThe(x, f(t["pe"][e][2].string)) + ". It helps, but it doesn't win this by itself."
        case "vic":
            if !t["v"].bool { return "There's no one person to call. The victim is everybody who has to live with this." }
            if t["vi"].isNull { return VL + " wants it over with, and wants to be told before anyone else hears it." }
            var q = f(pickS(t["vi"].strings)); if let r = q.range(of: #"^[^"]*: (?=")"#, options: .regularExpression) { q.removeSubrange(r) }
            return "I spoke with " + VL + " this morning, and I wrote it down. " + q
        case "ask":
            let T = judTerms(x, false), q = (T.first { $0.cmp == 1 } ?? T.last!).name, timed = Game.rx(q, "year|month|day") && !q.contains("Prob") && !q.contains("Life")
            var w = q.replacingOccurrences(of: " in prison", with: "").replacingOccurrences(of: " in jail", with: ""); if w.hasPrefix("A ") { w = "a " + w.dropFirst(2) }
            return "The State is asking for " + w + (timed ? " behind bars." : ".") + " " + (x.ag.first.map { dot(f(t["ag"][$0].string)) + " That has to count for something." } ?? "")
        case "theory": return f(pickS(t["dt"].strings))
        case "client":
            let job = x.t["DO"] ?? ""
            return DL + " is \(x.age) and works as " + Fmt.aOrAn(job) + " " + job + ". " + (x.mi.first.map { dot(f(t["mi"][$0].string)) + " " } ?? "") + (x.pri.isEmpty ? "There isn't even a parking ticket in the file." : "There's a record, and you'll hear about it if we get that far.")
        default:
            return ["drugs": "There's a bed waiting at a treatment center, and \(DL) has already called them twice.", "traffic": "\(DL) has sold the car. There's a treatment program that starts Monday.", "violent": "There's an anger program on Tuesday nights, and a brother with a spare room on the other side of town.",
                    "robbery": "There's a job at an uncle's garage, and \(DL) will stay away from everyone involved.", "family": "Counseling twice a week, and a room at a cousin's place, well away from the house.", "property": "There's a job, and a third of every paycheck would go to paying it back.",
                    "whiteCollar": "\(DL) can pay it back in three years, and can't touch anybody's books while doing it.", "cyber": "No computer at home, a job in a kitchen, and two hundred hours of service if you want them.", "publicOrder": "\(DL) has a job and has already put in thirty hours at the food bank."][t["c"].string] ?? ""
        }
    }
    func judVisit(_ x: JudItem, _ who: String) -> String { x.t[who == "p" ? "PROS" : "DEF"] ?? "" }
    /// `v` carries what the popup's dropdowns held.
    func judAction(_ cmd: String, _ v: [Int] = []) -> Result { act(0) { self.jud(cmd, v) } }

    private func jud(_ cmd: String, _ v: [Int]) -> Result {
        let w = cmd.components(separatedBy: "|"), op = w[0], a = w.count > 1 ? w[1] : "", b = w.count > 2 ? w[2] : "", n = Int(a) ?? 0
        if let stop = judStop, op != "you" { return judNo(stop) }
        let d = jd, no = ("Cancel", "cancel"), back = ("Back", "cancel")
        if let r = judStudyAct(op, a, b, n) ?? judSeatAct(op, b, n, v) { return r }
        if ["file", "ask", "askdo", "plea", "pleado", "mot", "motdo", "trial", "obj", "objdo", "dm", "dmdo", "verdict", "verdo", "sent", "sentdo", "more", "moredo"].contains(op) {
            guard onBench, let x = judItem(a), x.kind == "c" else { return judNo("That case isn't on your docket any more.") }
            return judTrialAct(op, x, b, v)
        }
        switch op {
        case "you":
            let r = judRank, y = judYears; var rows: [(String, String)] = r < 0 ? [("Legal work", "\(judLegal)" + (judLegal == 1 ? " year" : " years"))] : [("Seat", judSeatName(r)), ("Salary", Fmt.money(c.job!.salary) + " a year"), d.end > 0 ? ("Term ends", "Age \(d.end)") : ("Term", "Until you retire")]
            if y > 0 { rows.append(("Years on the bench", "\(y)")) }; rows.append(("Instinct", "Right \(judSure())% of the time"))
            return judAsk(r < 0 ? "Your Legal Career" : "Judge " + c.last, r < 0 ? "What people in the law know about you so far." : "How the courthouse and the public see you.", rows, [back], art: "job_judge", meters: [("Legal knowledge", d.know), ("Reputation", d.rep), ("Public trust", d.trust), ("Clear head", judCalm)])
        case "hear", "heardo":
            guard let x = judItem(a), x.kind == "h" else { return judNo("That hearing is over.") }
            if op == "heardo" {
                guard let i = Int(b), let o = x.opts[safeIdx: i] else { return judNo("That hearing is over.") }
                add("energy", -2); judHeard(x, i)
                return judDone(o.ok == 2 ? "A Sound Ruling" : o.ok == 1 ? "A Fair Enough Ruling" : "A Poor Ruling", o.after + "\n\n" + x.why, o.ok == 2 ? "yes" : o.ok == 1 ? "" : "no", art: x.art, meters: [("Reputation", jd.rep)])
            }
            let top = x.opts.map { $0.ok }.max() ?? 0, best = x.opts.firstIndex { $0.ok == top } ?? 0, rest = x.opts.indices.filter { $0 != best }, h = judWrong(x.u) ? rest[Int(x.u * 1e4) % rest.count] : best
            return judAsk(x.type, x.q, [("Your instinct", x.opts[h].t + " · \(judSure())% sure")], x.opts.enumerated().map { ($0.element.t, "heardo|\(x.id)|\($0.offset)") } + [no], art: x.art)
        case "review":
            guard let x = judItem(a), x.kind == "r" else { return judNo("That appeal has been decided.") }
            let nm: (String) -> String = { $0 == "up" ? "Uphold" : "Send it back" }, h = judWrong(x.u) ? (x.right == "up" ? "back" : "up") : x.right
            return judAsk(x.title, x.q, x.col.map { (d.peers[$0.i].n, nm($0.v)) } + [("Your instinct", nm(h) + " · \(judSure())% sure")], [("Uphold the Ruling", "vote|\(x.id)|up"), ("Send It Back", "vote|\(x.id)|back")] + (x.talk ? [] : [("Win Over a Colleague", "sway|" + x.id)]) + [no], art: "scales")
        case "big":
            guard let x = judItem(a), x.kind == "q" else { return judNo("That case has been decided.") }
            let q = JT["big"][x.i], k = x.col.filter { $0.v == "A" }.count, many: (Int) -> String = { "\($0)" + ($0 == 1 ? " justice" : " justices") }
            return judAsk(q[0].string, q[1].string, [(q[2].string, many(k)), (q[3].string, many(6 - k))], [(q[2].string, "vote|\(x.id)|A"), (q[3].string, "vote|\(x.id)|B")] + (x.talk ? [] : [("Win Over a Justice", "sway|" + x.id)]) + [no], art: "courthouse")
        case "sway":
            guard var x = judItem(a), !x.col.isEmpty, !x.talk else { return judNo("Minds are made up on this one.") }
            let odds = max(10, min(85, jsRound(38 + Double(c.st.charm - 50) * 0.4 + Double(d.know - 50) * 0.35 + Double(d.rep - 50) * 0.15)))
            if b != "1" {
                let names = x.col.map { d.peers[$0.i].n + ": " + (x.kind == "r" ? $0.v == "up" ? "uphold" : "send it back" : JT["big"][x.i][$0.v == "A" ? 2 : 3].string) }
                return judAsk("Win Over a Colleague", "You can knock on one door before the vote. Charm gets you in, and knowing the law keeps you there.", [("Chance to change their mind", "\(odds)%")], [("Knock on the Door", "sway|\(x.id)|1"), no], art: "friends", forms: [FormPick("Who, and where they stand", names)])
            }
            x.talk = true; let i = x.col.indices.contains(v.first ?? 0) ? v.first ?? 0 : 0, m = x.col[i], p = d.peers[m.i], ok = ch(Double(odds) / 100); add("energy", -2)
            if ok { x.col[i].v = ["up": "back", "back": "up", "A": "B", "B": "A"][m.v] ?? m.v }
            judPut(x); jd.peers[m.i].rel = clamp(p.rel + (ok ? 4 : -2))
            return judDone(ok ? "A Changed Mind" : "No Luck", ok ? p.n + " is quiet for a while, then says, \"All right. You've got me.\"" : p.n + " hears you out, pours you a coffee and doesn't move an inch.", ok ? "yes" : "no", art: "friends")
        case "vote":
            guard let x = judItem(a), !x.col.isEmpty, (x.kind == "r" ? ["up", "back"] : ["A", "B"]).contains(b) else { return judNo("That case has been decided.") }
            let how = w.count > 3 ? w[3] : "", mates = x.col.filter { $0.v == b }.count, win = judWins(x, b), tot = x.col.count + 1, id = "vote|\(x.id)|\(b)|"
            if how.isEmpty {
                return judAsk(win ? "Write for the Court" : "You're Outvoted", win ? "You're in the majority, and the others want you to write the opinion. A narrow one settles this case. A broad one settles a hundred more, and people will argue about it." : "The others see it differently. You can sign on quietly, or write down why they're wrong.",
                    [("The vote", win ? "\(mates + 1) to \(tot - mates - 1)" : "\(tot - mates - 1) to \(mates + 1)")], win ? [("Keep It Narrow", id + "n"), ("Write a Broad Rule", id + "b"), back] : [("Write a Dissent", id + "d"), ("Say Little", id + "q"), back], art: "hobby_writing")
            }
            let rep = d.rep, big = x.kind == "q", ok = !big && b == x.right, pen = judPen; add("energy", -3); judVote(x, b)
            if how == "b" { if big || ok { judRep(1 + Double(pen) / 50); _ = publicFameChange(big ? 2 : 1, before: fame) } else { judRep(-2) }; judTrust(ri(-3, 3)) }
            else if how == "d" { judRep(big || ok ? 1 + Double(pen) / 60 : 0); if big && ch(0.25) { var z = JudWait(k: "dissent", due: c.age + ri(4, 12)); z.i = x.i; jd.wait.append(z) } }
            else if how == "n" { judTrust(1) }
            let W = how == "n" ? "You write eleven careful pages. They answer the question that was asked and not one more." : how == "b" ? "You write the kind of opinion that ends up in textbooks. Two professors are already arguing about footnote nine."
                : how == "q" ? "You vote, sign your name and move on to the next file." : pen >= 60 ? "\"The Court is wrong today,\" your dissent begins, \"and it will know it tomorrow.\" Students copy it onto their walls." : "You explain, over six pages, why the others are wrong. A few people read all six."
            let side = (b == "A" || b == "up") == win, res = big ? JT["big"][x.i][side ? 2 : 3].string : side ? "Upheld" : "Sent back"
            return judDone(big ? JT["big"][x.i][0].string : ok ? "A Sound Vote" : "The Weaker Side", W + (big ? "" : "\n\n" + x.why), big ? "" : ok ? "yes" : "no", art: big ? "courthouse" : "scales", rows: [["Result", res], ["Reputation", (jd.rep < rep ? MINUS : "+") + "\(abs(jd.rep - rep))"]])
        case "auto":
            let L = judToday; if !onBench || L.isEmpty { return judNo("Your docket is clear.") }
            if a != "1" { return judAsk("Clear the Docket", "Follow your first instinct on everything that's left and get home for dinner. You'll earn less respect for it than if you took your time.", [("Left to decide", "\(L.count)"), ("Instinct", "Right \(judSure())% of the time")], [("Rule on Everything", "auto|1"), no], art: "clipboard") }
            if c.st.energy < 10 { return judNo("You're too tired for a day like that. Rest first.") }
            let rep = d.rep, r = judAuto(); add("energy", -10); add("stress", 3)
            return judDone("The Docket Is Clear", "You worked through all of it in one long run. The court reporter asks for the afternoon off.", r.all > 0 && Double(r.ok) / Double(r.all) < 0.6 ? "no" : "yes", art: "clipboard", rows: [["Decided", "\(r.n)"], ["Sound rulings", "\(r.ok) of \(r.all)"], ["Reputation", (jd.rep < rep ? MINUS : "+") + "\(abs(jd.rep - rep))"]])
        case "staff":
            judBar(); guard let k = jd.staff[safeIdx: n] else { return judNo("Nobody by that name works here.") }
            let s = JT["staff"][n], id = s[0].string, did = yrCount("judAid" + id) > 0
            return judAsk(k.n, s[2].string, [("Job", s[1].string)], [("Say Thank You", "staffdo|\(n)|t")] + (did || id == "clerk" && judRank > 1 ? [] : [(s[3].string, "staffdo|\(n)|h")]) + [back], art: "friends", cat: s[1].string, meters: [("Gets along with you", k.rel)])
        case "staffdo": return judStaffAct(n, b)
        case "bar":
            judBar(); guard let k = jd.bar[safeIdx: n] else { return judNo("That lawyer has moved away.") }
            return judAsk(k.n, (k.side == "p" ? "Prosecutor" : "Defense lawyer") + ". " + JT["style"][k.st ?? ""][0].string + ". You can't talk about open cases with one side alone, so anything you say here is said to both.", [], [("Hold a Meeting with Both Sides", "meet"), back], art: "lawyer", meters: [("Respect for you", k.rel)])
        case "meet":
            if !onBench { return judNo("You need a courtroom for that.") }
            if yrCount("judMeet") > 0 { return judNo("One meeting a year is plenty. They have cases to prepare.") }
            yrBump("judMeet"); judBar(); let up = max(1, jsRound(3 + Double(c.st.charm - 50) / 12)); for i in jd.bar.indices { jd.bar[i].rel = clamp(jd.bar[i].rel + up) }; judRep(1)
            return judDone("Both Sides of the Table", "You tell them what drives you mad: late papers, long speeches, surprises. They tell you what drives them mad. The biscuits help.", "yes", art: "friends", meters: [("Courthouse gets along with you", judLiked)])
        case "log":
            guard let e = d.log.first(where: { $0.id == a }) else { return judNo("That file has gone to storage.") }
            let ap = e.h == "Appeal"; var rows = [("Crime", e.law), ("Result", e.v == "U" ? "You voted to uphold" : e.v == "B" ? "You voted to send it back" : Game.judV[e.v] ?? "")]
            if !e.s.isEmpty { rows.append((ap ? "You were" : "Sentence", e.s)) }; if let R = e.R { rows.append(("Sound rulings", "\(R.filter { $0.ok }.count) of \(R.count)")) }; if let x = e.ap { rows.append(("Appeal", x)) }
            return judAsk(e.t, ap ? e.R?.first?.why ?? "You sat on this appeal." : "\"" + e.h + "\" You were \(e.a).", rows, [back], art: "clipboard", warn: e.tr ?? "")
        case "person":
            guard let p = d.people.first(where: { $0.id == a }) else { return judNo("You've lost track of them.") }
            var rows = [("Crime", p.law), ("Sentence", p.s), ("Now", p.st), ("Age", "\(p.age)")], left = p.end - c.age
            if ["In prison", "On probation"].contains(p.st) { rows.append((p.st == "In prison" ? "Out in" : "Ends in", p.end >= 900 ? "Never" : "\(max(1, left))" + (left > 1 ? " years" : " year"))) }; left = 0
            return judAsk(p.n, p.st == "In prison" ? "Still serving the sentence you gave." : p.st == "On probation" ? "Out in the world, with your conditions attached." : "The case is behind " + (p.g == "male" ? "him" : "her") + " now.", rows, [back], art: "prison_visitation")
        case "land":
            guard let e = d.legacy[safeIdx: n] else { return judNo("That ruling isn't in the books.") }
            let q = JT["big"][e.i], mine = e.v == "A"
            return judAsk(q[0].string, q[1].string, [("You voted", q[mine ? 2 : 3].string), ("The Court said", q[mine == e.win ? 2 : 3].string), ("Votes on your side", "\(e.m) of 7"), ("Your age then", "\(e.a)")], [back], art: "courthouse", warn: e.back ?? "")
        default: return judNo("Nothing to do here.")
        }
    }
    /// Getting ready for the bench.
    private func judStudyAct(_ op: String, _ a: String, _ b: String, _ n: Int) -> Result? {
        let d = jd, back = ("Back", "cancel")
        switch op {
        case "read":
            let q = JT["law"][n]; if q.isNull { return judNo("That book is missing.") }
            let new = !d.read.contains(n) && yrCount("judRead") < 4; if new { yrBump("judRead"); jd.read.append(n); judKnow(1.5 * learnMul()) }
            return judAsk(q[1].string, q[2].string, new ? [("Legal knowledge", "Now \(jd.know) of 100")] : [], [back], art: "books", cat: q[0].string)
        case "study":
            if yrCount("judStudy") >= 2 { return judNo("You've read all the cases you can take in this year.") }
            if c.st.energy < 8 { return judNo("You're too tired to read another page.") }
            yrBump("judStudy"); add("energy", -8); judKnow(c.st.smarts >= 70 ? 3 : 2); if ch(0.4) { add("smarts", 1) }
            return judDone("An Evening with the Books", pickS(["You read two hundred pages about a boundary fence. By the end you cared deeply about the fence.", "You worked through a stack of old rulings and began to see where judges go wrong.", "You read until the library lights went off, and then a little longer by the window."]), "yes", art: "books", meters: [("Legal knowledge", jd.know)])
        case "watch":
            if a != "go" {
                if yrCount("judWatch") >= 3 { return judNo("You've spent enough days in the public seats this year.") }
                yrBump("judWatch"); let i = ri(0, JT["obj"].array.count - 1), t = ["DL": lname(), "VL": lname()], q = JT["obj"][i]; jd.quiz = i; jd.quizT = t
                return judAsk("From the Public Seats", judFill(q[3].string + " The witness says: " + q[4].string + " The other side stands up: \"Objection!\"", t), [("The objection", q[2].string)], [("I'd Sustain It (Keep It Out)", "watch|go|1"), ("I'd Overrule It (Let It In)", "watch|go|0")], art: "courthouse", warn: "What would you do? The judge is about to answer.", noClose: true)
            }
            guard let i = d.quiz else { return judNo("The trial is over.") }
            jd.quiz = nil; let q = JT["obj"][i], ok = Int(b) == q[5].int; judKnow(ok ? 3 : 2); if ok { add("mood", 2) }
            return judDone(ok ? "The Judge Agrees" : "The Judge Disagrees", (q[5].int == 1 ? "\"Sustained.\" " : "\"Overruled.\" ") + judFill(q[6].string, d.quizT ?? [:]), ok ? "yes" : "no", art: "courthouse", meters: [("Legal knowledge", jd.know)])
        case "prep":
            guard let p = judPrep().first(where: { $0.id == a }) else { return judNo("That isn't open to you.") }
            if !p.stop.isEmpty { return judNo(p.stop) }
            if b.isEmpty { return judAsk(p.name, p.words, [("Chance of success", "\(p.odds)%"), ("If it goes well", p.gain)], [(p.button, "prep|\(a)|1"), ("Cancel", "cancel")], art: p.art) }
            yrBump("judPrep"); yrBump("jp_" + a); add("energy", -8); let ok = ch(Double(p.odds) / 100)
            if ok { judRep(p.rep); judKnow(p.know); if p.karma != 0 { add("karma", p.karma) }; add("mood", 4) } else { judKnow(1); add("stress", 3) }
            let w = ok ? p.good : p.bad; return judDone(w.0, w.1, ok ? "yes" : "no", art: p.art, meters: [("Reputation", jd.rep), ("Legal knowledge", jd.know)])
        default: return nil
        }
    }
    private func judSeatAct(_ op: String, _ b: String, _ r: Int, _ v: [Int]) -> Result? {
        let no = ("Cancel", "cancel"), taken = r > 3 || onBench && r <= judRank || !judCan(r)
        switch op {
        case "seat":
            if taken { return judNo("You don't have what this seat asks for yet.") }
            if yrCount("judSeat") > 0 { return judNo("You've already tried for a seat this year. The next one opens next year.") }
            let run = judRuns(r), term = JT["term"][r].int
            return judAsk(judSeatName(r), run ? "There are two ways in. A selection panel looks at your record, or you can put your name on the ballot and let the voters choose." : r == 3 ? "One of the seven justices is retiring. The panel is looking at five names, and yours could be one of them." : "A selection panel reads your record, talks to people who have worked with you, and makes its choice.",
                [("Salary", Fmt.money(judPay(r)) + " a year"), ("Term", term > 0 ? "\(term) years" : "Until you retire"), ("The panel would pick you", "\(judOdds(r))%")], [("Go Before the Panel", "apply|\(r)")] + (run ? [("Run for Election", "run|\(r)")] : []) + [no], art: "job_judge")
        case "run":
            if taken || !judRuns(r) || yrCount("judSeat") > 0 { return judNo("You can't run for this seat right now.") }
            let L = Game.judSpend.indices.filter { c.money >= Pr.px(Game.judSpend[$0]) || $0 == 0 }
            return judAsk("Run for Election", "People will vote for the name they've heard and the face they trust. Charm and fame count here, and so does money.", L.map { (["No money at all", "Yard signs", "Radio and mail", "Television"][$0], "\(judOdds(r, true, $0))% chance") }, [("Start the Campaign", "apply|\(r)|1"), no], art: "ribbon",
                forms: [FormPick("Campaign budget", L.map { $0 == 0 ? "Nothing" : Fmt.money(Pr.px(Game.judSpend[$0])) }, values: L)])
        case "apply":
            let run = b == "1"; if taken || yrCount("judSeat") > 0 || run && !judRuns(r) { return judNo("You can't go for this seat right now.") }
            var k = run ? max(0, min(3, v.first ?? 0)) : 0; while k > 0 && c.money < Pr.px(Game.judSpend[k]) { k -= 1 }
            let odds = judOdds(r, run, k); yrBump("judSeat"); c.money -= Pr.px(Game.judSpend[k])
            if ch(Double(odds) / 100) {
                judSeatTake(r); if run { judTrust(4) }
                return judDone("Judge " + c.last, (run ? "The last votes came in after midnight, and you won. " : "The panel chose you. ") + "You put your hand on the book, said the words, and sat down in the big chair. It creaks.", "yes", art: "job_judge", rows: [["Seat", judSeatName(r)], ["Salary", Fmt.money(c.job!.salary) + " a year"], ["On your docket", "\(judToday.count) matters"]])
            }
            add("mood", -6); judRep(1)
            return judDone(run ? "You Lost the Election" : "Not This Time", pickS(run ? ["You lost by four hundred votes. Someone had already taken down your signs.", "The winner's name was easier to spell. People do vote that way."] : ["The panel chose someone with a longer record. One of them told you to try again.", "They thanked you for coming in and picked the prosecutor from upstairs."]), "no", art: "courthouse", rows: [["Your chance was", "\(odds)%"], ["Next try", "Next year"]])
        case "quit":
            if !onBench { return judNo("You're not a judge.") }
            let pen = c.job!.salary / 2, y = judYears, old = c.age >= 55
            if r != 1 { return judAsk("Step Down?", "You'd hang up the robe and leave the bench. Your record stays, and you can go back to practicing law.", [("Years on the bench", "\(y)")] + (old ? [("Pension if you retire", Fmt.money(pen) + " a year")] : []), (old ? [("Retire with a Pension", "quit|1|r")] : []) + [("Resign", "quit|1"), no], art: "resign_job") }
            if b == "r", let z = c.biz, z.run != true { return judNo("You still run " + z.name + ". Step down there first, then retire.") }
            judLeave(); calm(8); let ret = b == "r" && old; if ret { c.pension = pen; c.retired = true; add("mood", 10) }
            judNews("Judge " + c.last + " steps down")
            return judDone(ret ? "The Last Session" : "You Stepped Down", ret ? "The courtroom was full, and nobody was on trial. The bailiff said \"All rise\" one more time, and this time it was for you." : "You folded the robe, left the gavel for the next judge, and carried one box out to the car.", "yes", art: "courthouse", rows: [["Years on the bench", "\(y)"]] + (ret ? [["Pension", Fmt.money(pen) + " a year"]] : []))
        default: return nil
        }
    }
    /// One step of a trial.
    private func judTrialAct(_ op: String, _ item: JudItem, _ b: String, _ v: [Int]) -> Result {
        var x = item; let t = judT(x.k), nx = judNext(x).0, id = x.id, no = ("Cancel", "cancel"), PROS = x.t["PROS"] ?? "", DEF = x.t["DEF"] ?? "", DL = x.t["DL"] ?? "", yes = b == "1"
        let f = { (s: String) in self.judText(x, s) }
        switch op {
        case "ask":
            let L = JT["q"][b].array.filter { !x.asked.contains(b + $0[0].string) }; if x.asked.count >= 3 || L.isEmpty { return judNo("You've asked enough. The lawyers are waiting for you.") }
            let who = judVisit(x, b), st = jd.bar.first { $0.n == who }?.st ?? "pragmatic"
            return judAsk(who, (b == "p" ? "The prosecutor" : "The defense lawyer") + " steps up to the bench. " + JT["style"][st][0].string + ".", [("Questions left", "\(3 - x.asked.count)")], L.map { ($0[1].string, "askdo|\(id)|\(b)\($0[0].string)") } + [no], art: "lawyer")
        case "askdo":
            let side = String(b.prefix(1)), k = String(b.dropFirst()), z = JT["q"][side].array.first { $0[0].string == k }
            guard let z, !x.asked.contains(b), x.asked.count < 3 else { return judNo("You've already asked that.") }
            x.asked.append(b); let who = judVisit(x, side), st = jd.bar.first { $0.n == who }?.st ?? "pragmatic"; var A = judAnswer(x, side, k)
            if ["The", "There's", "There", "A", "An", "No", "Nobody", "It", "If", "Counseling"].contains(where: { A.hasPrefix($0 + " ") }) { A = A.prefix(1).lowercased() + A.dropFirst() }
            A = JT["style"][st][1].string + A; x.qa.append([who, z[1].string, A]); judPut(x)
            return judAsk(z[1].string, A, [], (x.asked.count < 3 ? [("Ask Something Else", "ask|\(id)|\(side)")] : []) + [("Back", "cancel")], art: "lawyer", cat: who)
        case "more", "moredo":
            if x.cont || x.v != nil || x.st == "file" { return judNo(op == "more" ? "Start the trial first, then decide whether you need more." : "It's too late to put this off.") }
            if op == "more" { return judAsk("Put the Case Off?", "You can send the detective back to check everything again. The case returns next year, and the evidence may look different by then.", [("Comes back", "Next year")], [("Put It Off a Year", "moredo|" + id), no], art: "clock") }
            x.cont = true; x.back = c.age + 1; x.xs = x.guilty ? 2 : -2
            x.xt = pickS(x.guilty ? ["The detective went back over every statement. The State's version held up at each point, and the defense's changed twice.", "A second reviewer read the whole file cold and came to the same answer as the first."] : ["The detective went back over every statement. Two of the State's witnesses now tell it differently, and the defense's account held up.", "A second reviewer read the whole file cold and found a gap in the State's story that nobody could close."])
            judPut(x); return judDone("See You Next Year", "The lawyers check their calendars and sigh in unison. " + DL + (x.guilty ? " stares at the table." : " nods slowly."), "", art: "clock")
        case "plea", "pleado":
            guard nx == "plea", let p = x.plea else { return judNo("There's no deal waiting.") }
            let k = JT["plea"][p.k], l = p.l == 1, q = judMiddle(x, l)
            if op == "plea" { return judAsk("Plea Deal: " + DL, f(k[2].string), [("Would plead guilty to", judLaw(x, l).0), ("Agreed sentence", q.name), judHint(x, p.u, k[0].int >= k[1].int, "Accept", "Refuse")], [("Accept the Plea", "pleado|\(id)|1"), ("Refuse It and Hold the Trial", "pleado|\(id)|0"), no], art: "plea") }
            x.plea!.r = yes ? 1 : 0; if yes { add("energy", -3); x.v = "P"; return judClose(x, "P", q) }
            judPut(x); return judDone("The Plea Is Refused", "\"Then we'll have a trial,\" you say. " + DEF + " starts looking for a pen. " + PROS + " starts looking for witnesses.", "", art: "plea")
        case "mot", "motdo":
            guard nx == "mot", let i = x.m.firstIndex(where: { $0.r == nil }) else { return judNo("There are no motions left.") }
            let m = x.m[i], k = JT["mot"][m.s], kind = k[0].string, ends = "cd".contains(kind), e = m.e.map { f(t["pe"][$0][2].string) }
            if op == "mot" {
                let title = ["s": "Motion: Unlawful Search", "t": "Motion: The Statement", "i": "Motion: The Identification", "a": "Motion: Earlier Acts", "c": "Motion: The Charge", "d": "Motion: The Long Wait"][kind] ?? "Motion"
                return judAsk(title, f(k[2].string), (e.map { [("At stake", $0)] } ?? []) + [judHint(x, m.u, k[1].int == 1, "Grant", "Deny")], [(ends ? "Grant It (Case Dismissed)" : "Grant It (Keep It Out)", "motdo|\(id)|1"), (ends ? "Deny It (Case Goes On)" : "Deny It (Let It In)", "motdo|\(id)|0"), no], art: "scales")
            }
            x.m[i].r = yes ? 1 : 0; add("energy", -1); if yes && ends { return judClose(x, "X") }
            judPut(x); let out = PROS + " crosses out a page of notes.", noted = DEF + " asks for the objection to be noted, and it is."
            return judDone(yes ? "Motion Granted" : "Motion Denied", yes ? (e.map { $0 + " is out. " } ?? "") + out : (e.map { $0 + " stays in. " } ?? "") + noted, "", art: "scales")
        case "trial":
            if nx != "trial" { return judNo("There's something to settle first.") }
            if c.st.energy < 6 { return judNo("You're too tired to sit through a trial. Rest first.") }
            x.st = "trial"; judPut(x); add("energy", -6); add("stress", 1); return judDone("Court Is in Session", "\"All rise,\" says the bailiff. " + f(pickS(t["pt"].strings)), "", art: "courthouse")
        case "obj", "objdo":
            guard nx == "obj", let i = x.o.firstIndex(where: { $0.r == nil }) else { return judNo("Nobody is objecting.") }
            let o = x.o[i], k = JT["obj"][o.s], who = k[0].string == "d" ? DEF : PROS, other = k[0].string == "d" ? PROS : DEF, said = k[4].string
            if op == "obj" { return judAsk("Objection!", f(k[3].string + " " + (said.hasPrefix("\"") ? x.w[o.w].n + ": " : "") + said), [("Objecting", who), ("Reason given", k[2].string), judHint(x, o.u, k[5].int == 1, "Sustain", "Overrule")], [("Sustain It (Strike the Answer)", "objdo|\(id)|1"), ("Overrule It (Let It Stand)", "objdo|\(id)|0"), no]) }
            x.o[i].r = yes ? 1 : 0; judPut(x)
            return judDone(yes ? "Sustained" : "Overruled", yes ? "\"Sustained.\" The answer is struck. " + other + " tries the question another way." : "\"Overruled.\" " + who + " sits back down. The answer stays in.", "")
        case "dm", "dmdo":
            guard nx == "dm", let m = x.dm else { return judNo("There's no motion waiting.") }
            if op == "dm" { return judAsk("Motion to Dismiss", DEF + " stands. \"The State has rested, Judge. Take everything they've shown you as true, and it still isn't enough.\" " + PROS + " says it's more than enough.", [("The question", "Could anyone fairly convict?"), judHint(x, m.u, judDmRight(x) == 1, "Grant", "Deny")], [("Grant It (Case Dismissed)", "dmdo|\(id)|1"), ("Deny It (Case Goes On)", "dmdo|\(id)|0"), no], art: "scales") }
            x.dm!.r = yes ? 1 : 0; if yes { return judClose(x, "X") }
            judPut(x); return judDone("Motion Denied", "\"I'll hear the rest,\" you say. " + DEF + " nods and calls the next witness.", "", art: "scales")
        case "verdict":
            if nx != "verdict" { return judNo("You haven't heard everything yet.") }
            let h = judVerdictHint(x), cat = t["c"].string, dg = judDegree(cat); var rows = [("Charge", t["l"][0].string)]
            if x.t2 != nil { rows.append(("Lesser crime", t["l2"][0].string)) }
            rows.append(("Your instinct", (["G": "Guilty", "L": "The lesser crime", "N": "Not guilty"][h] ?? "") + " · \(judSure(cat))% sure")); if !dg.isEmpty { rows.append(("Helps you here", "Your \(dg) degree")) }
            return judAsk("Your Verdict", f(pickS(t["dt"].strings)), rows, [("Guilty", "verdo|\(id)|G")] + (x.t2 != nil ? [("Guilty of the Lesser Crime", "verdo|\(id)|L")] : []) + [("Not Guilty", "verdo|\(id)|N"), no])
        case "verdo":
            if nx != "verdict" || !(b == "G" || b == "N" || b == "L" && x.t2 != nil) { return judNo("You haven't heard everything yet.") }
            x.v = b; if b == "N" { add("energy", -2); return judClose(x, "N") }
            judPut(x); return judDone(b == "G" ? "Guilty" : "Guilty of the Lesser Crime", "The room lets out its breath. " + (t["v"].bool && !t["vi"].isNull ? f(pickS(t["vi"].strings)) : DL + " looks straight ahead.") + " Next comes the sentence.", "")
        case "sent", "sentdo":
            if nx != "sent" { return judNo("There's no verdict yet.") }
            let lesser = x.v == "L", T = judTerms(x, lesser), C = JT["cond"].array, mid = T.firstIndex { $0.cmp == 0 } ?? 0
            if op == "sentdo" {
                let q = T[safeIdx: v.first ?? mid] ?? T[mid]; var L: [String] = []
                if q.pro > 0 { for i in v.dropFirst() { let k = C[safeIdx: i]?[0].string ?? "none"; if k != "none" && !L.contains(k) { L.append(k) } } }
                add("energy", -2); return judClose(x, x.v!, q, L)
            }
            let R = judReasons(x), l = judLaw(x, lesser), g = JT["grid"][l.1][judLevel(x) - 1], many: (Int) -> String = { "\($0)" + ($0 == 1 ? " reason" : " reasons") }
            return judAsk("Sentence: " + DL, l.0 + ". " + (x.pri.isEmpty ? "No criminal record." : "Record: " + x.pri.map { $0.n.lowercased() }.joined(separator: ", ") + "."), (g.isNull ? [] : [("Normal range", Game.judMo(g[1].double) + " to " + Game.judMo(g[2].double))]) + [("For a lighter sentence", many(R.down.count)), ("For a heavier one", many(R.up.count))], [("Pass Sentence", "sentdo|" + id), no],
                forms: [FormPick("Sentence", T.map { $0.name }, val: mid), FormPick("Condition, if probation", C.map { $0[1].string }), FormPick("Second condition", C.map { $0[1].string })])
        default: return judNo("Nothing to do here.")
        }
    }
    private func judStaffAct(_ i: Int, _ b: String) -> Result {
        judBar(); guard onBench, let k = jd.staff[safeIdx: i] else { return judNo("Nobody by that name works here.") }
        let id = JT["staff"][i][0].string
        if b == "t" {
            if yrCount("judTy\(i)") > 0 { return judNo("You've already made " + k.n.split(separator: " ")[0] + "'s year. Any more would be strange.") }
            yrBump("judTy\(i)"); jd.staff[i].rel = clamp(k.rel + (c.st.charm >= 60 ? 9 : 6)); add("mood", 1)
            return judDone("Good Work", k.n + " isn't used to hearing it from a judge, and goes a little pink.", "yes", art: "friends", meters: [("Gets along with you", jd.staff[i].rel)])
        }
        if yrCount("judAid" + id) > 0 { return judNo("You've already asked for that this year.") }
        if k.rel < 50 { return judNo(k.n + " says it would be a pleasure, and then never gets around to it. Get along better first.") }
        yrBump("judAid" + id); jd.staff[i].rel = clamp(k.rel - 3); let sure = { [["Your instinct", "Right \(self.judSure())% of the time this year"]] }
        switch id {
        case "lawclerk": jd.aid = c.age; judKnow(1); return judDone("Forty Pages, with Tabs", k.n + " leaves a memo on your desk that answers questions you hadn't thought of yet.", "yes", art: "books", rows: sure())
        case "clerk":
            guard let h = judToday.first(where: { $0.kind == "h" && $0.pid == nil }) else { return judNo("There's no hearing to move.") }
            judGone(h); add("stress", -3); return judDone("Off Your Desk", k.n + " makes one phone call, and the " + h.type.lowercased() + " belongs to somebody else.", "yes", art: "clipboard")
        case "bailiff": add("stress", -8); add("mood", 3); return judDone("Coffee on the Back Steps", k.n + " tells you about the man who tried to pay a fine in live chickens. You laugh until the coffee goes cold.", "yes", art: "job_barista")
        default: jd.aid2 = c.age; judKnow(1); return judDone("Every Word", k.n + " reads you back your own rulings from the spring. You wince twice and learn something both times.", "yes", art: "books", rows: sure())
        }
    }
    /// Ways to get noticed before you are a judge, and a few that stay open afterwards.
    func judPrep() -> [JudPrep] {
        let law = inCollege && c.ed.program == "law", att = hasLic("law"), done = yrCount("judPrep") >= 2, S = Double(c.st.smarts - 50), C = Double(c.st.charm - 50), K = Double(jd.know), pen = Double(judPen - 40)
        func p(_ id: String, _ name: String, _ line: String, _ art: String, _ open: Bool, _ need: String, _ words: String, _ o: Double, _ gain: String, _ button: String, _ rep: Double, _ know: Double, _ karma: Int, _ good: (String, String), _ bad: (String, String)) -> JudPrep {
            JudPrep(id: id, name: name, line: line, art: art, stop: done ? "Done for this year" : yrCount("jp_" + id) > 0 ? "Done this year" : open ? "" : need, words: words, odds: max(8, min(95, jsRound(o))), gain: gain, button: button, rep: rep, know: know, karma: karma, good: good, bad: bad)
        }
        return [
            p("moot", "Moot Court", "Argue a pretend case", "microphone", law, "Needs law school", "You'll argue a made-up case in front of three real judges, who will interrupt you.", 38 + C * 0.5 + S * 0.4 + K * 0.2, "Reputation, legal knowledge", "Step Up to the Podium", 4, 3, 0, ("Best Speaker", "One of the judges asked for your name, and wrote it down."), ("Interrupted", "You were asked a question about your own case that you couldn't answer. You will never forget the answer now.")),
            p("review", "Law Review", "Get an article printed", "hobby_writing", law, "Needs law school", "The school's law journal prints six articles a year. Good writing and good marks count.", 20 + pen * 0.7 + Double(c.ed.grades - 60) * 0.5, "Reputation, legal knowledge", "Send Your Article", 5, 4, 0, ("In Print", "Forty pages, 212 footnotes, and your name on the front. Your family will pretend to read it."), ("Sent Back", "The editor's note says \"promising.\" It says so in red.")),
            p("clinic", "Legal Clinic", "Free help for real people", "friends", law, "Needs law school", "Students help people who can't pay a lawyer, with a professor looking over their shoulder.", 62 + Double(c.karma - 50) * 0.3 + S * 0.2, "Karma, legal knowledge", "Take a Client", 2, 3, 5, ("She Kept Her Apartment", "It was one letter and one phone call. She brought you a cake."), ("The Deadline", "You filed it a day late. The professor fixed it, and then sat you down for a talk.")),
            p("case", "Take a Big Case", "Win in open court", "lawyer", att && c.job?.sector == "legal" && !onBench, "Needs a legal job and the bar", "The kind of case other lawyers come to watch. Preparation, nerves and a good voice all count.", 30 + S * 0.4 + C * 0.35 + (K - 40) * 0.5 + Double(judCalm - 50) * 0.15, "A lot of reputation", "Argue the Case", 6, 3, 0, ("You Won", "Your closing took eleven minutes. Nobody in the room looked at their phone."), ("You Lost", "The other side found the one page you hadn't read.")),
            p("free", "Take a Case for Free", "For someone who can't pay", "parent_child", att && !onBench, "Needs the bar", "No fee, a lot of evenings, and someone who has nobody else.", 55 + S * 0.3 + (K - 40) * 0.3, "Karma and reputation", "Take the Case", 3, 2, 6, ("Case Won", "Your client cried, then asked how much they owed you. You said it was taken care of."), ("Case Lost", "You did everything there was to do. Your client thanked you anyway.")),
            p("write", "Write for a Law Journal", "Get your name known", "hobby_writing", att, "Needs the bar", "A serious article on a hard question. Judges and panels read these, or say they do.", 22 + pen * 0.7 + (K - 40) * 0.4, "Reputation, legal knowledge", "Send It Off", 4, 3, 0, ("Quoted", "Another court quoted your article. It spelled your name right."), ("Not This Issue", "The reply took five months and was one sentence long.")),
            p("teach", "Teach a Class", "Evenings at the law school", "chalkboard", att && judLegal >= 3, "Needs the bar and 3 years of legal work", "One evening a week, thirty students, and at least one who has read more than you.", 45 + C * 0.4 + (K - 40) * 0.4, "Reputation, legal knowledge", "Take the Class", 3, 3, 1, ("They Stayed Late", "The class ran forty minutes over, and nobody left."), ("A Quiet Room", "Two students fell asleep. One of them was in the front row."))]
    }

    // MARK: Pages, all under the one Judge menu
    private func jrow(_ x: String, _ title: String, _ sub: String, _ art: String, bar: Int? = nil, off: Bool = false) -> Block { .row(PageRow(act: "jud:" + x, title: title, sub: sub, icon: "scale", art: art, bar: bar, off: off)) }
    private func jgo(_ to: String, _ title: String, _ sub: String, _ art: String, bar: Int? = nil, off: Bool = false) -> Block { .row(PageRow(to: to, title: title, sub: sub, icon: "scale", art: art, bar: bar, off: off)) }
    private func many(_ n: Int, _ one: String) -> String { "\(n) \(one)\(n == 1 ? "" : "s")" }

    func judPage(_ id: String, _ arg: String) -> GamePage {
        if let stop = judStop { return GamePage("Judge", [.card(nil, [.quiet(stop)])]) }
        if c.job?.id == "judge" && !onBench { judAdopt() }
        let d = jd, none = GamePage("", [])
        switch id {
        case "judprep":
            let bench = onBench, open = bench ? ["write", "teach"] : hasLic("law") ? ["case", "free", "write", "teach"] : ["moot", "review", "clinic"], read = yrCount("judStudy") >= 2, seen = yrCount("judWatch") >= 3
            return GamePage("Study and Make a Name", [.card(nil, [.stat("Legal knowledge", d.know), .stat("Reputation", d.rep)]), jrow("study", "Read Case Law", read ? "Done for this year" : "Builds legal knowledge", "books", off: read)]
                + (bench ? [] : [jrow("watch", "Sit in on a Trial", seen ? "Done for this year" : "Guess the judge's ruling", "courthouse", off: seen)]) + [.section("Make a name")]
                + judPrep().filter { open.contains($0.id) }.map { jrow("prep|" + $0.id, $0.name, $0.stop.isEmpty ? $0.line : $0.stop, $0.art, off: !$0.stop.isEmpty) })
        case "judlaw":
            var B: [Block] = [.card(nil, [.quiet(yrCount("judRead") < 4 ? "Every new topic adds to your legal knowledge, up to four a year." : "You've learned all you can take in this year. You can still look things up.")])], last = ""
            for (i, x) in JT["law"].array.enumerated() { if x[0].string != last { last = x[0].string; B.append(.section(last)) }; B.append(jrow("read|\(i)", x[1].string, d.read.contains(i) ? "Read" : "Not read yet", "books")) }
            return GamePage("Law Library", B)
        case "judcases" where onBench:
            let L = judToday.filter { $0.kind != "h" }, r = judRank
            var B: [Block] = L.map { x in x.kind == "c" ? jgo("judcase|" + x.id, judName(x), judLaw(x, false).0 + " · " + judNext(x).1, "gavel") : x.kind == "r" ? jrow("review|" + x.id, x.title, x.law, "scales") : jrow("big|" + x.id, JT["big"][x.i][0].string, "A question for the whole country", "courthouse") }
            if B.isEmpty { B = [.card(nil, [.quiet("Nothing left this year. New cases come in on your birthday.")])] }
            return GamePage(r < 2 ? "Trials" : r == 3 ? "Before the Court" : "Appeals to Decide", B + d.docket.filter { ($0.back ?? 0) > c.age }.map { .card(nil, [.quiet(judName($0) + " comes back next year.")]) })
        case "judhears" where onBench:
            let L = judToday.filter { $0.kind == "h" }
            return GamePage("Hearings", L.isEmpty ? [.card(nil, [.quiet("Nothing left this year. New hearings come in on your birthday.")])] : L.map { jrow("hear|" + $0.id, $0.type, Game.firstWords($0.q, 70), $0.art) })
        case "judcase" where onBench:
            guard let x = judItem(arg), x.kind == "c" else { return judPage("judcases", "") }; return judCasePage(x)
        case "judstaff" where onBench:
            judBar(); let e = jd
            func side(_ k: String) -> [Block] { e.bar.enumerated().filter { $0.element.side == k }.map { jrow("bar|\($0.offset)", $0.element.n, JT["style"][$0.element.st ?? ""][0].string, "lawyer", bar: $0.element.rel) } }
            return GamePage("Lawyers and Staff", [.section("Your staff")] + e.staff.enumerated().map { jrow("staff|\($0.offset)", $0.element.n, JT["staff"][$0.offset][1].string, "id_card", bar: $0.element.rel) } + [.section("Prosecutors")] + side("p") + [.section("Defense lawyers")] + side("d"))
        case "judseat" where onBench && judRank < 3:
            let r = judRank + 1, L = judNeeds(r), all = L.allSatisfy { $0.1 }, used = yrCount("judSeat") > 0, open = judOpen(r)
            return GamePage(judSeatName(r), [.card("What it takes", L.map { .need($0.1, $0.0) } + [.fact("Salary", Fmt.money(judPay(r)) + " a year")]),
                jrow("seat|\(r)", r == 1 ? "Go for the Trial Court" : r == 2 ? "Go for the Court of Appeals" : "Go for the Supreme Court", used ? "You tried this year" : !open ? "No seat is open this year" : all ? "The panel would pick you: \(judOdds(r))%" : "You're not ready yet", "gavel", off: !all || used || !open)])
        case "judlog":
            let n = d.n, g = { (k: String) in n[k] ?? 0 }, v = g("G") + g("L") + g("N") + g("P") + g("X"); var F: [CardLine] = []
            if v > 0 { F = [.fact("Cases decided", "\(v)"), .fact("Convicted", "\(g("G") + g("L"))"), .fact("Pleaded guilty", "\(g("P"))"), .fact("Not guilty or dismissed", "\(g("N") + g("X"))")] }
            for (k, t) in [("h", "Hearings"), ("appeal", "Appealed"), ("over", "Changed later")] where g(k) > 0 { F.append(.fact(t, "\(g(k))")) }
            var B: [Block] = [.card("In numbers", F + [.stat("Sound rulings", judSoundPct ?? 0)])]
            if !d.legacy.isEmpty { B.append(.section("Landmark rulings")); for (i, x) in d.legacy.enumerated() { B.append(jrow("land|\(i)", JT["big"][x.i][0].string, (x.win ? "In the majority" : "In dissent") + " · Age \(x.a)", "courthouse")) } }
            if !d.log.isEmpty { B.append(.section("Cases")); for e in d.log.prefix(60) { let sub = (Game.judV[e.v] ?? "Appeal") + " · Age \(e.a)"; B.append(e.R?.isEmpty == false && e.h != "Appeal" ? jgo("judfile|" + e.id, e.t, sub, "clipboard") : jrow("log|" + e.id, e.t, sub, "clipboard")) } }
            return GamePage("Your Record", B)
        case "judfile":
            guard let e = d.log.first(where: { $0.id == arg }) else { return judPage("judlog", "") }
            var F: [CardLine] = [.big(e.n), .quiet(e.h), .fact("Crime", e.law), .fact("Verdict", Game.judV[e.v] ?? "")]; if !e.s.isEmpty { F.append(.fact("Sentence", e.s)) }; F.append(.fact("Your age then", "\(e.a)")); if let a = e.ap { F.append(.fact("Appeal", a)) }
            var B: [Block] = [.card(nil, F)]; if let t = e.tr { B.append(.card("What came out later", [.text(t)])) }
            if let R = e.R { B.append(.card("Looking back", R.map { .passage($0.t, $0.ok ? "Sound" : "Mistake", [$0.why], $0.ok ? "" : "bad") })) }
            return GamePage(e.t, B)
        case "judpeople" where !d.people.isEmpty: return GamePage("People You Sentenced", d.people.map { jrow("person|" + $0.id, $0.n, $0.st + " · " + $0.law, $0.st == "In prison" ? "handcuffs" : $0.st == "On probation" ? "prison_parole" : "id_card") })
        case "judnews" where !d.news.isEmpty: return GamePage("The " + c.city + " Ledger", d.news.map { .card(nil, [.big(Fmt.cap($0.h)), .quiet("When you were \($0.age)")]) })
        default: _ = none; return judHome(d)
        }
    }
    private func judHome(_ d: Judge) -> GamePage {
        let r = judRank, used = yrCount("judSeat") > 0, lib = "\(d.read.count) of \(JT["law"].array.count) topics read"
        var B: [Block] = [jrow("you", r < 0 ? "Your Legal Career" : "Judge " + c.last, r < 0 ? "Legal knowledge" : judSeatName(r) + " · Reputation", "job_judge", bar: r < 0 ? d.know : d.rep)]
        if r < 0 {
            let L = judNeeds(0), all = L.allSatisfy { $0.1 }; B.append(.card("The road to the bench", L.map { .need($0.1, $0.0) }))
            if all { B.append(jrow("seat|0", "Become a Judge", used ? "You tried this year" : "A seat is open on the Local Court", "gavel", off: used)) }
            else if let go = L.first(where: { !$0.1 && $0.2 != nil }), let to = go.2, to != "judprep" { B.append(jgo(to, go.0, to == "licenses" ? "Your next step · Under Licenses" : "Your next step", to == "licenses" ? "license_law" : to == "sector|legal" ? "scales" : "diploma_scroll")) }
            if all { for k in 1...3 where judCan(k) { B.append(jrow("seat|\(k)", "Go for the " + judCourt(k), used ? "You tried this year" : "The panel would pick you: \(judOdds(k))%", "courthouse", off: used)) } }
            B += [.section("Get ready"), jgo("judprep", "Study and Make a Name", "Read, watch trials, take cases", "books"), jgo("judlaw", "Law Library", lib, "prison_library")]
        } else {
            let T = judToday, cs = T.filter { $0.kind != "h" }.count, hs = T.count - cs; B.append(.section("In court"))
            if r < 2 { B += [jgo("judcases", "Trials", cs > 0 ? many(cs, "case") + " waiting for you" : "Nothing left this year", "gavel", off: cs == 0), jgo("judhears", "Hearings", hs > 0 ? many(hs, "matter") + " this year" : "Nothing left this year", "clipboard", off: hs == 0)] }
            else { B.append(jgo("judcases", r == 3 ? "Before the Court" : "Appeals to Decide", cs > 0 ? "\(cs) waiting for you" : "Nothing left this year", "scales", off: cs == 0)) }
            B += [jrow("auto", "Clear the Docket", T.isEmpty ? "Nothing left this year" : "Rule on the rest by instinct", "work_harder", off: T.isEmpty), .section("The courthouse"), jgo("judstaff", "Lawyers and Staff", "Gets along with you", "friends", bar: d.bar.isEmpty ? 50 : judLiked),
                  jgo("judlaw", "Law Library", lib, "prison_library"), jgo("judprep", "Study and Make a Name", "Read, write and teach", "books"), .section("Your seat")]
            if r < 3 { B.append(jgo("judseat", r == 2 ? "The Supreme Court" : "A Higher Court", judNeeds(r + 1).allSatisfy { $0.1 } ? judOpen(r + 1) ? "A seat is open, and you're ready" : "No seat is open this year" : "See what it takes", "courthouse")) }
            B.append(jrow("quit", "Step Down", c.age >= 55 ? "Retire or resign" : "Leave the bench", "resign_job"))
        }
        if d.top != nil {
            B += [.section("After court"), jgo("judlog", "Your Record", judSoundPct.map { "\($0)% of rulings sound" } ?? "No rulings yet", "award_trophy", off: d.log.isEmpty && d.legacy.isEmpty),
                  jgo("judpeople", "People You Sentenced", d.people.isEmpty ? "Nobody yet" : "See where they are now", "prison_visitation", off: d.people.isEmpty), jgo("judnews", "Newspaper", d.news.first?.h ?? "Nothing about you yet", "job_reporter", off: d.news.isEmpty)]
        }
        return GamePage("Judge", B)
    }
    private func judCasePage(_ x: JudItem) -> GamePage {
        let t = judT(x.k), f = { (s: String) in self.judText(x, s) }, nx = judNext(x), out = Set(x.m.filter { $0.r == 1 }.compactMap { $0.e }), on = x.st == "trial", w = x.tw.map { JT["twist"][$0] }, left = 3 - x.asked.count, ask = left > 0 ? many(left, "question") + " left" : "No questions left"
        let ev: (JSON, Bool) -> CardLine = { e, gone in let n = e[1].double; return .passage(f(e[2].string), gone ? "Kept out" : n >= 4 ? "Strong" : n == 3 ? "Solid" : n == 2 ? "Fair" : "Thin", [f(e[3].string)], gone ? "out" : "") }
        var top: [CardLine] = [.big(judName(x)), .quiet(f(t["h"][x.h].string)), .text(f(t["s"][x.su].string)), .fact("Charge", t["l"][0].string)]
        if !t["l2"].isNull { top.append(.fact("Lesser crime", t["l2"][0].string)) }; top += [.fact("Prosecutor", x.t["PROS"] ?? ""), .fact("Defense", x.t["DEF"] ?? "")]
        var B: [Block] = [.card(nil, top), jrow(nx.0 + "|" + x.id, nx.1, nx.2, "gavel")]
        if x.v == nil {
            B += [jrow("ask|\(x.id)|p", "Ask the Prosecutor", ask, "lawyer", off: left <= 0), jrow("ask|\(x.id)|d", "Ask the Defense", ask, "lawyer", off: left <= 0)]
            if on && !x.cont && nx.0 == "verdict" { B.append(jrow("more|" + x.id, "Put the Case Off", "Have it all checked again", "clock")) }
        }
        if !x.qa.isEmpty { B.append(.card("At the bench", x.qa.map { q in .passage(q[1], "", [(q[0] + ": \"" + q[2] + "\"").replacingOccurrences(of: "\"\"", with: "\"")], "") })) }
        if let w, let k = x.tw, on || ![6, 7, 11, 12].contains(k) { B.append(.card("Also in the file", [.text(f(w[0].string))])) }
        if let xt = x.xt, x.back == nil { B.append(.card("What the delay turned up", [.text(f(xt))])) }
        B += [.card("The State's evidence", x.pe.map { ev(t["pe"][$0], out.contains($0)) }), .card("The defense's evidence", x.de.map { ev(t["de"][$0], false) })]
        if on {
            for (i, q) in x.w.enumerated() {
                let k = t[q.side + "w"][q.i]; var L: [CardLine] = [.passage(q.n, f(k[1].string), k[2].strings.map(f), "")]
                if !k[3].array.isEmpty { L += [.sub("Questioned by the other side")] + k[3].strings.map { .text(f($0)) } }
                for o in x.o where o.w == i { if let r = o.r { L.append(.sub((r == 1 ? "Sustained: " : "Overruled: ") + JT["obj"][o.s][2].string.lowercased())) } }
                B.append(.card(q.side == "p" ? "Witness for the State" : "Witness for the defense", L))
            }
            B.append(.card("Closing arguments", [.passage(x.t["PROS"] ?? "", "The State", [f(t["pt"][0].string)], ""), .passage(x.t["DEF"] ?? "", "The defense", [f(t["dt"][0].string)], "")]))
        }
        if x.v != nil {
            let R = judReasons(x), say: ([String]) -> [String] = { $0.isEmpty ? ["Nothing was offered."] : $0.map { self.dot($0) } }
            B.append(.card("Before you decide the sentence", [.passage("For a lighter sentence", "", say(R.down), ""), .passage("For a heavier sentence", "", say(R.up), ""), .fact("Criminal record", x.pri.isEmpty ? "None" : x.pri.map { $0.n }.joined(separator: ", "))]))
        }
        return GamePage(judName(x), B)
    }
    /// The first sentence of a text, cut at a word if it is too long for one line.
    static func firstWords(_ s: String, _ max: Int) -> String {
        let a = Array(s); var end = a.count
        for i in a.indices.dropLast() where ".!?".contains(a[i]) && a[i + 1] == " " { end = i + 1; break }
        if end <= max { return String(a[..<end]) }
        let cut = a[..<max]; return String(cut[..<(cut.lastIndex(of: " ") ?? max)]) + "…"
    }
}
