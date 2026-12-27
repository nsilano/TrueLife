import Foundation

/// The judge career: law school, the bench and everything in the courthouse, all inside one Judge menu.
/// Mirrors the judge part of web/src/work.js. Cases, motions, objections and hearings are in the JUD and JUD_CASES tables.
public struct JudFolk: Codable, Equatable {
    public var n: String, g: String
    /// Staff job, the side a lawyer is on, how they argue, and where a fellow justice leans.
    public var k: String? = nil, side: String? = nil, st: String? = nil, l: Int? = nil
    public var rel = 50
}
public struct JudOpt: Codable, Equatable { public var t: String, ok: Int, after: String }
/// A motion: which one, the evidence it is about, how you ruled, and the luck of your instinct.
public struct JudMotion: Codable, Equatable { public var s: Int, e: Int? = nil, r: Int? = nil, u: Double }
public struct JudObjection: Codable, Equatable { public var s: Int, w: Int, r: Int? = nil, u: Double }
public struct JudPlea: Codable, Equatable { public var k: Int, u: Double, l: Int, r: Int? = nil }
public struct JudWitness: Codable, Equatable { public var side: String, i: Int, n: String }
public struct JudPrior: Codable, Equatable { public var n: String, w: Int }
public struct JudVoter: Codable, Equatable { public var i: Int, v: String }
public struct JudRuling: Codable, Equatable { public var t: String, ok: Bool, why: String }
/// One thing on the docket. `kind`: c trial, h hearing, r appeal, q Supreme Court question.
public struct JudItem: Codable, Equatable, Identifiable {
    public var id: String, kind: String
    /// Put off until this age.
    public var back: Int? = nil
    // A trial
    public var k = "", t: [String: String] = [:], age = 0, g = "male", su = 0, h = 0, th = 0.0, t2: Double? = nil, st = "file"
    public var m: [JudMotion] = [], o: [JudObjection] = [], pe: [Int] = [], de: [Int] = [], w: [JudWitness] = [], pri: [JudPrior] = [], ag: [Int] = [], mi: [Int] = []
    public var asked: [String] = [], qa: [[String]] = [], v: String? = nil, who: String? = nil, guilty = false, vu = 0.0, tw: Int? = nil
    public var plea: JudPlea? = nil, dm: JudPlea? = nil, cont = false, xs = 0.0, xt: String? = nil
    // A hearing
    public var u = 0.0, type = "", art = "gavel", q = "", opts: [JudOpt] = [], why = "", pid: String? = nil
    // An appeal or a big question
    public var title = "", law = "", right = "", col: [JudVoter] = [], talk = false, i = 0
}
/// Someone you sentenced.
public struct JudPerson: Codable, Equatable, Identifiable {
    public var id: String, n: String, g: String, age: Int
    public var law = "", lv = 0, s = "", st = "", end = 0, hard = 0.0
    public var due: Int? = nil, vn: Int? = nil, gone = false
}
public struct JudFile: Codable, Equatable, Identifiable {
    public var id: String, a: Int, t: String, n: String, law: String, v: String, s: String
    public var R: [JudRuling]? = nil, h: String, ap: String? = nil, tr: String? = nil
}
/// Something that comes back years later: an appeal, the truth, or a dissent.
public struct JudWait: Codable, Equatable {
    public var k: String, due: Int, id = "", p: String? = nil, t = "", r = "", why = "", v = "", wrong = false, g = false, x = "", i = 0
}
public struct JudNews: Codable, Equatable { public var age: Int, h: String }
public struct JudLandmark: Codable, Equatable { public var a: Int, i: Int, v: String, win: Bool, m: Int, back: String? = nil }
public struct Judge: Codable, Equatable {
    public var know = 5, rep = 10, trust = 50
    /// What school had taught you when last counted, and the fractions of points still building up.
    public var b = 0, knowx = 0.0, repx = 0.0
    public var docket: [JudItem] = [], people: [JudPerson] = [], news: [JudNews] = [], log: [JudFile] = [], wait: [JudWait] = [], legacy: [JudLandmark] = []
    public var read: [Int] = [], used: [String] = [], fine: [Int] = [], fineO: [Int] = [], seen: [String] = []
    public var n: [String: Int] = [:]
    public var bar: [JudFolk] = [], staff: [JudFolk] = [], peers: [JudFolk] = []
    public var aid: Int? = nil, aid2: Int? = nil, quiz: Int? = nil, quizT: [String: String]? = nil
    /// Complaints, the last time the board met, seats lost and when.
    public var cc = 0, ccAge: Int? = nil, lost = 0, lostAge: Int? = nil
    public var yrs = [0, 0, 0, 0], top: Int? = nil, since: Int? = nil, at: String? = nil, end = 0, dy: Int? = nil
    public var eth: Int? = nil, eths: [Int] = [], bribe = false, oa: Int? = nil, ou = 0.0, rv: Int? = nil, bigs: [Int] = []
}
/// A sentence on offer: months in prison, months of probation, and how it compares, from -2 far below the chart to 2 far above.
struct JudTerm { var id: String, name: String, mo: Double, pro: Int, cmp: Int }

extension Game {
    static let judV = ["G": "Guilty", "L": "Guilty of the lesser crime", "N": "Not guilty", "P": "Pleaded guilty", "X": "Case dismissed"]
    var JT: JSON { T("JUD") }
    /// Your record in the law. Made the first time it is needed, and what you learned at school is added as you earn it.
    public var jd: Judge {
        get {
            var d = c.jud ?? Judge(know: 5 + jsRound(Double(c.st.smarts) / 20))
            let b = judTaught
            if b > d.b { d.know = clamp(d.know + b - d.b); d.b = b }
            if c.jud == nil || c.jud!.b != d.b { c.jud = d }
            return d
        }
        set { c.jud = newValue }
    }
    /// What school and practice have taught you about the law, before you open a single extra book.
    var judTaught: Int {
        (c.ed.degrees.contains { $0.id != "jd" && Game.rx($0.field + $0.name, "law|criminal") } ? 6 : 0) + (hasDeg("jd") ? 18 : 0) + (hasLic("law") ? 6 : 0) + min(9, jsRound((c.exp["legal"] ?? 0) * 1.5))
    }
    public var onBench: Bool { c.job?.bench == true }
    public var judRank: Int { onBench ? c.job!.level : -1 }
    public func judPay(_ r: Int) -> Int { Int(JT["pay"][r].double * ci["inc"].double) }
    public func judSeatName(_ r: Int) -> String { JT["rank"][r].string }
    func judCourt(_ r: Int) -> String { JT["court"][r].string }
    var judYears: Int { (c.jud?.yrs ?? []).reduce(0, +) }
    /// The more you know, the slower you learn more.
    func judKnow(_ n: Double) {
        var d = jd; d.knowx += n * (0.85 - Double(d.know) / 125)
        let k = floor(d.knowx); d.knowx -= k; d.know = clamp(d.know + Int(k)); jd = d
    }
    /// Reputation is slower to earn the more of it you have, and as quick to lose as ever.
    func judRep(_ n: Double) {
        var d = jd, n = n
        if n > 0 { d.repx += n * (1 - Double(d.rep) / 108); n = floor(d.repx); d.repx -= n }
        d.rep = clamp(d.rep + jsRound(n)); jd = d
    }
    func judTrust(_ n: Int) { jd.trust = clamp(jd.trust + n) }
    /// A clear head on the bench: calm, rested and in good spirits, 0 to 100.
    var judCalm: Int { jsRound(Double(100 - c.stress) * 0.4 + Double(c.st.mood) * 0.3 + Double(c.st.energy) * 0.3) }
    /// Good with words: the writing skill, and smarts where there is none yet.
    var judPen: Int { jsRound(Double(writeTalent) * 0.6 + Double(c.st.smarts) * 0.4) }
    static let judDegs: [(String, [String], String)] = [("med|nurs|psych|pharm|dent|bio", ["violent", "robbery", "family"], "medical"), ("business|account|econ|finance", ["whiteCollar"], "business"),
        ("comput|cod|software|information|engineer", ["cyber", "traffic"], "technical"), ("social|educat|sociol", ["family", "drugs"], "social"), ("criminal|law", ["publicOrder", "property"], "law")]
    /// A degree in the subject of a case helps you see through the experts.
    func judDegree(_ cat: String) -> String {
        for (p, L, w) in Game.judDegs where L.contains(cat) && c.ed.degrees.contains(where: { $0.id != "jd" && Game.rx($0.field + " " + $0.name + " " + $0.id, p) }) { return w }
        return ""
    }
    /// How sure you can be of your own reading of the law, 50 to 96. It is also how often your instinct is right.
    func judSure(_ cat: String = "") -> Int {
        let d = jd, help = (!cat.isEmpty && !judDegree(cat).isEmpty ? 5 : 0) + (d.aid == c.age ? 5 : 0) + (d.aid2 == c.age ? 3 : 0)
        return max(50, min(96, jsRound(38 + Double(d.know) * 0.2 + Double(c.st.smarts) * 0.22 + Double(judCalm) * 0.1 + Double(help))))
    }
    func judWrong(_ u: Double, _ cat: String = "") -> Bool { u * 100 >= Double(judSure(cat)) }

    // MARK: People and words
    func judPerson() -> (n: String, g: String) { let g = ch(0.5) ? "male" : "female"; return (fname(g) + " " + lname(), g) }
    static func judLast(_ n: String) -> String { let l = n.split(separator: " ").dropFirst().joined(separator: " "); return l.isEmpty ? n : l }
    static func judPro(_ g: String, _ p: String = "") -> [String: String] {
        let m = g == "male", k = p.isEmpty ? "" : p + "."
        return [k + "he": m ? "he" : "she", k + "him": m ? "him" : "her", k + "his": m ? "his" : "her", k + "hers": m ? "his" : "hers", k + "himself": m ? "himself" : "herself",
                k + "He": m ? "He" : "She", k + "Him": m ? "Him" : "Her", k + "Himself": m ? "Himself" : "Herself", k + "His": m ? "His" : "Her"]
    }
    /// Puts names into a text. A word that opens a sentence gets its capital, and nobody's "Jr." leaves two full stops behind.
    func judFill(_ s: String, _ t: [String: String]) -> String {
        var s = s
        for _ in 0..<3 where s.contains("{") {
            let a = Array(s); var out = "", i = 0
            while i < a.count {
                guard a[i] == "{", let e = a[i...].firstIndex(of: "}"), e > i + 1, a[(i + 1)..<e].allSatisfy({ $0.isLetter || $0.isNumber || $0 == "." || $0 == "_" }) else { out.append(a[i]); i += 1; continue }
                let k = String(a[(i + 1)..<e]); var v = t[k] ?? (k == "CASH" ? Fmt.money(Pr.px(25000)) : "{" + k + "}")
                if v.hasSuffix("."), e + 1 < a.count, a[e + 1] == "." { v.removeLast() }
                let quote: (Int) -> Bool = { $0 >= 0 && (a[$0] == "\"" || a[$0] == "”") }, space = i > 0 && a[i - 1] == " "
                let spoken = space && quote(i - 2) && i > 2 && (a[i - 3] == "!" || a[i - 3] == "?"), end = space ? (quote(i - 2) ? i - 3 : i - 2) : -1
                let opens = i == 0 || (end >= 0 && ".!?".contains(a[end])), clock = space && i > 4 && (String(a[(i - 5)..<(i - 1)]) == "a.m." || String(a[(i - 5)..<(i - 1)]) == "p.m.")
                if !(spoken && ["he", "she", "they"].contains(v)) && opens && !clock { v = Fmt.cap(v) }
                out += v; i = e + 1
            }
            s = out
        }
        return s
    }
    /// The people of the courthouse, met the first time you need them.
    @discardableResult func judBar() -> [JudFolk] {
        var d = jd; if !d.bar.isEmpty { return d.bar }
        var seen: Set<String> = []
        func one() -> JudFolk {
            var q = judPerson(); for _ in 0..<20 where seen.contains(Game.judLast(q.n)) { q = judPerson() }
            seen.insert(Game.judLast(q.n)); return JudFolk(n: q.n, g: q.g)
        }
        for i in 0..<3 { var p = one(); p.side = "p"; p.st = ["methodical", "aggressive", "pragmatic"][i]; p.rel = ri(40, 60); d.bar.append(p) }
        for i in 0..<4 { var p = one(); p.side = "d"; p.st = ["earnest", "combative", "folksy", "pragmatic"][i]; p.rel = ri(40, 60); d.bar.append(p) }
        for x in JT["staff"].array { var p = one(); p.k = x[0].string; p.rel = ri(45, 65); d.staff.append(p) }
        for l in [2, 1, 1, -1, -2, -1] { var p = one(); p.l = l; p.rel = ri(40, 60); d.peers.append(p) }
        jd = d; return d.bar
    }
    /// How well the courthouse likes working with you, 0 to 100. Stands in for popularity at work.
    var judLiked: Int { judBar(); let L = jd.staff + jd.bar; return jsRound(Double(L.reduce(0) { $0 + $1.rel }) / Double(max(1, L.count))) }

    // MARK: Building a case
    func judT(_ k: String) -> JSON { T("JUD_CASES").array.first { $0["k"].string == k } ?? .null }
    func judText(_ x: JudItem, _ s: String) -> String { judFill(s, x.t) }
    static let judExpert = "detective|officer|analyst|expert|doctor|nurse|agent|investigator|examiner|toxicolog|chemist|engineer|accountant|veterinar|specialist|patholog|surgeon|paramedic|inspector|prosecutor|psycholog|physician|forensic|auditor"
    static func judPlace(_ e: JSON) -> String {
        let s = e[2].string + e[3].string
        return rx(s, "apartment|closet|home|house|bedroom|garage|kitchen|drawer|shed|basement") ? "h" : rx(s, #"car\b|truck|van\b|trunk|pickup|glovebox|vehicle"#) ? "v" : rx(s, "record|account|bank|tower|location") ? "r" : rx(s, "phone|text|message|email|search|laptop|photo") ? "p" : ""
    }
    /// Which stories a stock question or motion makes sense in: people who knew each other, crimes in the street, a night of drinking, a real "who did it".
    static func judFits(_ f: String, _ t: JSON) -> Bool {
        let k = t["k"].string
        switch f {
        case "v": return ["poisoning", "stalking", "dvStrangulation", "propertyLineShooting", "protectiveOrderParty", "imageLeak"].contains(k)
        case "r": return ["storeRobbery", "purseSnatch", "carjacking", "barFight", "homeInvasion", "onePunch", "driveByShooting", "roadRage"].contains(k)
        case "b": return ["barFight", "onePunch", "umpirePunch", "roadRage"].contains(k)
        case "f": return t["v"].bool && ["Assault", "Murder", "Manslaughter"].contains { t["l"][0].string.contains($0) }
        case "w": let i = t["i"].strings.joined(separator: ","); return ["{ALT}", "confess", "someone else", "real "].contains { i.contains($0) }
        default: return false
        }
    }
    /// What the evidence adds up to: the State's side minus the defense's. fair = as it should have been ruled, otherwise as you ruled.
    func judWeigh(_ x: JudItem, fair: Bool = false) -> Double {
        let t = judT(x.k), M = JT["mot"], O = JT["obj"]; var out: Set<Int> = [], s = 0.0
        for m in x.m {
            let q = M[m.s], yes = fair ? q[1].int == 1 : m.r == 1
            if let e = m.e, yes { out.insert(e) }
            if q[0].string == "a" && !yes { s += 1 }
        }
        for i in x.pe where !out.contains(i) { s += t["pe"][i][1].double }
        for i in x.de { s -= t["de"][i][1].double }
        for w in x.w { s += (w.side == "p" ? 1 : -1) * t[w.side + "w"][w.i][4].double }
        for o in x.o { let q = O[o.s], kept = fair || o.r == nil ? !q[5].bool : o.r == 0; if kept { s += q[7].double } }
        return s + x.xs
    }
    func judBest(_ x: JudItem) -> String { let s = judWeigh(x); return s >= x.th ? "G" : x.t2.map { s >= $0 } == true ? "L" : "N" }
    func judSound(_ x: JudItem, _ v: String) -> Bool {
        let s = judWeigh(x)
        return v == "G" ? s >= x.th - 1 : v == "L" ? x.t2.map { s >= $0 - 1 && s <= x.th + 1 } == true : s <= (x.t2 ?? x.th)
    }
    static let judPriors: [JudPrior] = [("Petty theft", 1), ("A bar fight", 1), ("Impaired driving", 1), ("Trespassing", 1), ("Drug possession", 2), ("Breaking and entering", 2), ("Passing bad checks", 2), ("Car theft", 2), ("Assault", 4), ("Robbery", 4)].map { JudPrior(n: $0.0, w: $0.1) }

    func judId() -> String { s.nid += 1; return "j\(s.nid - 1)" }
    func judCase(_ rank: Int, _ key: String? = nil) -> JudItem {
        judBar(); var d = jd
        let J = JT, M = J["mot"], O = J["obj"], pool = T("JUD_CASES").array.filter { let g = J["grade"][$0["l"][1].string].int; return rank > 0 ? g >= 1 : g <= 3 }
        var fresh = pool.filter { !d.used.contains($0["k"].string) }
        if fresh.isEmpty { let keys = pool.map { $0["k"].string }; d.used = d.used.filter { !keys.contains($0) } + d.used.suffix(5); fresh = pool.filter { !d.used.contains($0["k"].string) } }
        var t = pick(fresh)!; if let key, !judT(key).isNull { t = judT(key) }
        d.used.append(t["k"].string)
        var used = Set(d.bar.map { Game.judLast($0.n) })
        func uniq() -> (n: String, g: String) { var q = judPerson(); for _ in 0..<20 where used.contains(Game.judLast(q.n)) { q = judPerson() }; used.insert(Game.judLast(q.n)); return q }
        func last() -> String { Game.judLast(uniq().n) }
        let old = ch(0.12) ? d.people.first { !$0.gone && $0.age >= t["a"][0].int && $0.age <= t["a"][1].int && $0.st != "In prison" } : nil
        let D = old.map { ($0.n, $0.g) } ?? uniq(), V = uniq(), age = old?.age ?? ri(t["a"][0].int, t["a"][1].int)
        let P = pick(d.bar.filter { $0.side == "p" })!, F = pick(d.bar.filter { $0.side == "d" })!
        var tok = Game.judPro(D.1, "D").merging(Game.judPro(V.g, "V")) { a, _ in a }
        tok.merge(["D": D.0, "DL": Game.judLast(D.0), "V": V.n, "VL": Game.judLast(V.n), "DET": "Detective " + last(), "OFF": "Officer " + last(), "ALT": uniq().n, "PROS": P.n, "DEF": F.n,
                   "STREET": pickS(J["streets"].strings), "HOOD": pickS(J["hoods"].strings), "TIME": pickS(["9:40 p.m.", "11:15 p.m.", "2:20 a.m.", "6:05 p.m.", "1:30 a.m."])]) { $1 }
        tok["DATE"] = pickS(["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]) + " \(ri(1, 28))"
        tok["DO"] = pickS(t["o"].isNull ? J["jobs"].strings : t["o"].strings); tok["AMT"] = Fmt.money(Pr.px(ri(8, 90) * 100)); tok["COUNT"] = String(ri(4, 19))
        for (k, v) in t["x"].pairs { tok[k] = pickS(v.strings) }
        var x = JudItem(id: judId(), kind: "c", k: t["k"].string, t: tok, age: age, g: D.1, su: ri(0, t["s"].array.count - 1), h: ri(0, t["h"].array.count - 1), th: t["th"].double, t2: t["t2"].doubleOpt)
        x.who = old?.id
        var W: [JudWitness] = []
        for side in ["p", "d"] { for (i, q) in t[side + "w"].array.enumerated() { W.append(JudWitness(side: side, i: i, n: q[0].stringOpt.map { judFill($0, tok) } ?? uniq().n)) } }
        let lay = W.map { !Game.rx(t[$0.side + "w"][$0.i][1].string, Game.judExpert) }, named = W.map { t[$0.side + "w"][$0.i][0].string.contains("{V}") }
        let band = pickS(["strong", "strong", "strong", "close", "close", "close", "close", "weak", "weak"]), cat = t["c"].string
        let fits = Dictionary(uniqueKeysWithValues: ["v", "r", "b", "f", "w"].map { ($0, Game.judFits($0, t)) })
        let kinds = M.array.map { $0[0].string }, needs = M.array.map { $0[4].string }
        func some(_ key: String, _ n: Int) -> [Int] { Game.shuffleDown(Array(t[key].array.indices), max(1, n), ri) }
        var best: (gap: Double, y: JudItem, s: Double)? = nil; let lo = x.t2 ?? x.th
        for _ in 0..<50 {
            var y = x
            y.pe = some("pe", band == "weak" ? ri(2, 3) : band == "strong" ? ri(4, 6) : ri(3, 4)); y.de = some("de", band == "strong" ? 1 : 2)
            let keep = W.indices.filter { W[$0].side == "p" || band != "strong" || ch(0.4) }; y.w = keep.map { W[$0] }
            for (fl, p) in [("s", 0.65), ("t", 0.8)] {
                guard let e = pick(y.pe.filter { t["pe"][$0][4].string == fl }), ch(p) else { continue }
                let pl = Game.judPlace(t["pe"][e]), all = kinds.indices.filter { kinds[$0] == fl }
                let Q = all.filter { (needs[$0].isEmpty || !pl.isEmpty && needs[$0].contains(pl)) && !d.fine.contains($0) }
                if let s = pick(Q.isEmpty ? all.filter { needs[$0].isEmpty } : Q) { y.m.append(JudMotion(s: s, e: e, u: rnd())) }
            }
            if let l = y.pe.first(where: { Game.rx(t["pe"][$0][2].string, "lineup|identif") }), y.m.count < 2, ch(0.6) { y.m.append(JudMotion(s: pick([19, 20, 21])!, e: l, u: rnd())) }
            if y.m.count < 2 && ch(0.45) {
                var Q = [24, 26, 27, 29]; if ["violent", "robbery"].contains(cat) { Q.append(22) }; if fits["v"]! { Q.append(23) }; if ch(0.35) { Q.append(25) }; if ch(0.35) { Q.append(28) }
                if let s = pick(Q.filter { !d.fine.contains($0) }) { y.m.append(JudMotion(s: s, u: rnd())) }
            }
            let line = y.pe.contains { Game.rx(t["pe"][$0][2].string, "lineup") }; var Q: [(Int, Int)] = []
            for (wi, j) in keep.enumerated() {
                for (k, o) in O.array.enumerated() {
                    let f = o[8].string, cross = o[1].bool, mine = W[j].side == "p" ? (o[0].string == "d") != cross : o[0].string == "p" && !cross
                    if mine && (f.isEmpty || f == "l" && lay[j] || f == "i" && line && lay[j] || fits[f] == true && (lay[j] || f == "w") && (f != "v" || !named[j])) { Q.append((k, wi)) }
                }
            }
            let want = rank > 0 ? 3 : 2
            while y.o.count < want && !Q.isEmpty {
                let q = Q.remove(at: ri(0, Q.count - 1))
                if y.o.contains(where: { $0.s == q.0 || O[$0.s][2].string == O[q.0][2].string }) || d.fineO.contains(q.0) && ch(0.7) { continue }
                y.o.append(JudObjection(s: q.0, w: q.1, u: rnd()))
            }
            y.o.sort { $0.w < $1.w }
            let s = judWeigh(y, fair: true), gap = band == "strong" ? max(0, x.th + 3 - s) : band == "weak" ? max(0, s - (lo - 3)) : max(0, abs(s - (x.th + lo) / 2) - (x.th - lo) / 2 - 1.5)
            if best == nil || gap < best!.gap { best = (gap, y, s) }
            if gap == 0 { break }
        }
        x = best!.y
        d.fine = Array((d.fine + x.m.map { $0.s }).suffix(8)); d.fineO = Array((d.fineO + x.o.map { $0.s }).suffix(6)); jd = d
        x.guilty = ch(max(0.05, min(0.96, 0.5 + (best!.s - lo) * 0.1))); x.vu = rnd()
        if ch(0.45) { x.tw = pick(J["twist"].array.indices.filter { !($0 == 0 && (age < 25 || age > 55)) && !($0 == 2 && age > 45) && !($0 == 1 && age < 23) }) }
        if x.k == "felonGun" { x.pri = [JudPrior(n: "Burglary, twelve years ago", w: 4)] } else if x.k == "habitualDWI" { x.pri = [JudPrior(n: "Impaired driving, three times", w: 6)] }
        else {
            if let old { x.pri = [JudPrior(n: old.law.isEmpty ? "An earlier conviction" : old.law, w: old.lv >= 3 ? 4 : 2)] }
            for _ in 0..<(age < 21 ? (ch(0.25) ? 1 : 0) : pick([0, 0, 0, 0, 1, 1, 2, 3])!) {
                let q = pick(age < 21 ? Game.judPriors.filter { $0.w < 2 && $0.n != "A bar fight" } : Game.judPriors)!
                if !x.pri.contains(where: { $0.n == q.n }) { x.pri.append(q) }
            }
        }
        func mix(_ key: String, _ bad: String) -> [Int] {
            let L = t[key].strings; var out: [Int] = []
            for i in Game.shuffleDown(Array(L.indices), 2, ri) + Array(L.indices) where !out.contains(i) && (bad.isEmpty || !Game.rx(L[i], bad)) { out.append(i) }
            return Array(out.prefix(2))
        }
        // Nobody "has never been in trouble" with a record on the page, and nobody has an old conviction without one.
        let rec = !x.pri.isEmpty
        x.ag = mix("ag", rec ? "" : "convicted of|crimes before"); x.mi = mix("mi", rec ? "never been (in trouble|convicted)" : "old conviction")
        if t["l"][1].string != "A" && band != "weak" && ch(0.3) { let k = ri(0, J["plea"].array.count - 1); x.plea = JudPlea(k: (k == 4 || k == 1) && !t["v"].bool ? 0 : k, u: rnd(), l: t["l2"].isNull ? 0 : 1) }
        if x.plea != nil && x.tw == 4 { x.tw = nil }
        if band == "weak" && ch(0.7) || ch(0.15) { x.dm = JudPlea(k: 0, u: rnd(), l: 0) }
        return x
    }
    /// The State's case alone, for a motion to dismiss.
    func judState(_ x: JudItem) -> Double {
        let t = judT(x.k); var s = judWeigh(x)
        for i in x.de { s += t["de"][i][1].double }
        for w in x.w where w.side == "d" { s += t["dw"][w.i][4].double }
        return s
    }
    func judName(_ x: JudItem) -> String { "State v. " + (x.t["DL"] ?? "") }
    func judLaw(_ x: JudItem, _ lesser: Bool) -> (String, String) { let L = judT(x.k)[lesser && x.t2 != nil ? "l2" : "l"]; return (L[0].string, L[1].string) }
    func judGrade(_ k: String) -> Int { JT["grade"][k].int }

    // MARK: Building hearings
    func judAdd(_ key: String?, _ x: JudItem) -> Bool {
        var d = jd, x = x
        if let key { if d.seen.contains(key) { return false }; d.seen = Array((d.seen + [key]).suffix(26)) }
        x.id = judId(); x.u = rnd(); d.docket.append(x); jd = d; return true
    }
    func judHear(_ type: String, _ art: String, _ q: String, _ o: [(String, Int, String)], _ why: String, _ f: (String) -> String) -> JudItem {
        JudItem(id: "", kind: "h", type: type, art: art, q: f(q), opts: o.map { JudOpt(t: f($0.0), ok: $0.1, after: f($0.2)) }, why: f(why))
    }
    @discardableResult func judHearing(_ force: String? = nil) -> Bool {
        let J = JT, P = judPerson(), V = judPerson(); var t = Game.judPro(P.g)
        t.merge(["N": P.n, "NL": Game.judLast(P.n), "V": V.n, "OFF": "Officer " + lname(), "STREET": pickS(J["streets"].strings), "AMT": Fmt.money(Pr.px(ri(12, 60) * 100))]) { $1 }
        let f: (String) -> String = { self.judFill($0, t) }
        switch force ?? pickS(["bail", "war", "vio", "vio", "fta", "cont", "hear", "hear", "hear", "hear", "hear"]) {
        case "bail":
            let q = pick(T("JUD_CASES").array.filter { $0["l"][1].string != "A" })!, r = pick(J["bail"]["rec"].array)!, e = pick(J["bail"]["tie"].array)!, g = judGrade(q["l"][1].string)
            let risk = (g >= 6 ? 3 : g >= 4 ? 2 : g >= 2 ? 1 : 0) + r[1].int + e[1].int, n = Fmt.money(Pr.px(max(1, g) * 2500))
            let Q = risk <= 1 ? [2, 1, 0, 0] : risk <= 3 ? [1, 2, 1, 0] : risk <= 5 ? [0, 1, 2, 1] : [0, 0, 1, 2]
            return judAdd(nil, judHear("Bail Hearing", "payday", "{N} is charged with " + q["l"][0].string.lowercased() + ". " + r[0].string + " " + e[0].string + " The State wants " + (g <= 1 || risk <= 3 ? "bail" : "{him} held") + ". The defense asks you to let {him} go home until trial.", [
                ("Release on a Promise to Return", Q[0], Q[0] > 0 ? "{NL} signs the form and is on time for every date." : "{NL} is gone by the weekend. It takes four months to find {him}."),
                ("Release with Weekly Check-ins", Q[1], Q[1] > 0 ? "{NL} checks in every Monday, usually early." : "{NL} checks in twice, and then stops."),
                ("Set Bail at " + n, Q[2], Q[2] > 0 ? "{NL}'s family raises the money in two days." : "{NL} can't pay. {He} loses {his} job in the second week."),
                ("Hold Until Trial", Q[3], Q[3] > 0 ? "{NL} is led out by the side door. The trial is moved up." : "{NL} sits in jail for five months. The charge is later reduced.")],
                risk <= 1 ? "The risk is small. Nobody should lose a job waiting for a trial they'll come back for." : risk <= 3 ? "There's some risk, and regular check-ins answer it without jail." : risk <= 5 ? "The charge and the history together call for something more than a promise." : "With this charge and this history, nothing short of custody would be safe.", f))
        case "war":
            let w = pick(J["war"].array)!, z = pick(J["flaw"].array)!, k = z[0].string, facts = ["tip", "stale", "source", "link"].contains(k) ? z[2].string : w[3].string + z[2].string
            if k == "place" && Game.rx(w[1].string, "account|blood") { return judHearing("war") }
            t["CLAIM"] = w[4].string; let ok = z[1].ints
            return judAdd("war" + w[0].string + k, judHear("Search Warrant Request", "clipboard", "{OFF} asks to search " + (k == "place" ? "a home on {STREET}" : w[1].string) + " for " + w[2].string + ". " + facts, [
                ("Sign the Warrant", ok[0], ok[0] > 0 ? "The search takes two hours and finds what the request said it would." : "The search turns something up. Eight months later, another judge throws it all out."),
                ("Fix the Problem, Then Sign", ok[1], ok[1] > 0 ? k == "none" ? "There was nothing to fix. You add a comma and sign it." : "It takes four minutes. The search holds up in court." : "There is no quick fix for this one, and the search is later thrown out."),
                ("Send the Officer Back for More", ok[2], k == "none" ? "{OFF} comes back the next day with the same facts, typed more neatly." : "{OFF} comes back on Thursday with a much better request."),
                ("Refuse It", ok[3], ok[3] > 0 ? "{OFF} isn't happy, but takes the point." : "By the time another judge signs it, the place is empty.")], z[3].string, f))
        case "vio":
            let q = pick(J["vio"].array)!, good = !q[2].array.isEmpty && ch(0.5), n = pick([0, 0, 1, 1, 2])!, e = pickS(q[good ? 2 : 3].strings)
            let Q = q[0].string == "n" ? [0, 1, 1, 2] : q[0].string == "c" ? [0, 2, 2, 1] : good ? [2, 1, 0, 0] : n == 0 ? [1, 2, 1, 0] : n == 1 ? [0, 2, 2, 0] : [0, 1, 2, 2]
            return judAdd(nil, judVio(q, e, Q, n, good, f))
        case "fta":
            let i = ri(0, J["fta"].array.count - 1), q = J["fta"][i], g = q[1].int > 0
            return judAdd("fta\(i)", judHear("Missed Court", "handcuffs", "{N} missed a court date and was brought in by police. " + pickS(q[0].strings) + " The State wants {him} held until trial.", [
                ("Cancel the Arrest Warrant", g ? 2 : 0, g ? "{NL} thanks you twice and writes the new date on {his} hand." : "{NL} misses the next date as well."),
                ("New Date, with Weekly Check-ins", g ? 1 : 2, "{NL} checks in every week and turns up on the day."),
                ("Set Bail at " + Fmt.money(Pr.px(ri(2, 8) * 1000)), g ? 0 : 2, g ? "{NL} can't pay it, and spends the weekend in jail over a misunderstanding." : "{NL}'s family pays it, and makes sure {he} turns up."),
                ("Hold Until Trial", g ? 0 : 1, "{NL} waits seven weeks in jail for a trial that lasts a morning.")],
                g ? "The reason was real, and there was proof. Missing court only matters if somebody meant to." : "The excuse doesn't hold up, but the aim is to get {NL} back to court. Do what it takes and no more.", f))
        case "cont":
            let i = ri(0, J["cont"].array.count - 1), q = J["cont"][i], ok = q[2].int > 0, def = q[0].string == "d"
            return judAdd("cont\(i)", judHear("Request for More Time", "clock", (def ? "The defense" : "The State") + " asks to put off the trial of {N}. The reason: " + q[1].string + " " + (def ? "The State says its witnesses are ready to go." : "The defense says {NL} has waited long enough."), [
                ("Grant It", ok ? 2 : 0, ok ? "The trial starts three weeks later and runs without a hitch." : "The witnesses go home. One of them moves away before the new date."),
                ("A Short Delay, and the Last One", ok ? 2 : 1, "Both sides are ready on the new date, because you told them there wouldn't be another."),
                ("Refuse", ok ? 0 : 2, ok ? "The trial goes ahead without it, and a higher court sends it back." : "There is some grumbling. The trial starts at nine.")],
                ok ? "The reason was real, nobody was to blame, and a short wait makes the trial fairer." : "Delay has a cost: witnesses forget, and people wait in jail. This reason wasn't worth it.", f))
        default:
            let i = ri(0, J["hear"].array.count - 1), q = J["hear"][i]
            return judAdd("hear\(i)", judHear(q[0].string, q[1].string, q[2].string, q[3].array.map { ($0[0].string, $0[1].int, $0[2].string) }, q[4].string, f))
        }
    }
    func judVio(_ q: JSON, _ e: String, _ Q: [Int], _ n: Int, _ good: Bool, _ f: (String) -> String) -> JudItem {
        judHear("Probation Hearing", "prison_parole", "{N} " + q[1].string + ". " + e + " " + (n == 1 ? "This is {his} second time back here." : n > 1 ? "{He} has been back here twice before." : "This is the first time {he} has been back here."), [
            ("Let It Go This Time", Q[0], Q[0] > 0 ? "{NL} walks out standing a little straighter, and isn't back." : "{NL} takes it as permission."),
            ("Keep Probation, Tighten the Terms", Q[1], "{NL} gets a list, reads it twice, and keeps to it."),
            ("90 Days in Jail, Then Probation", Q[2], Q[2] > 0 ? "{NL} comes out ninety days later and does the rest without trouble." : "{NL} loses {his} job and {his} apartment in the ninety days."),
            ("End Probation, Send to Prison", Q[3], Q[3] > 0 ? "{NL} is led away. {He} doesn't look surprised." : "{NL}'s lawyer appeals before the end of the day.")],
            q[0].string == "n" ? "A new crime, or running away, is the kind of breach prison time is kept for." : q[0].string == "c" ? "The victim was promised distance. Letting it go would break that promise." : good ? "{NL} had a real reason and can prove it. Punishing bad luck teaches nothing." : n > 1 ? "The smaller steps have been tried. Something firmer is fair now." : "No good reason, but no new crime either. Tighten the terms before you reach for prison.", f)
    }

    // MARK: Higher courts
    func judReview() -> JudItem {
        judBar(); let t = pick(T("JUD_CASES").array)!, ob = ch(0.4), D = judPerson(), V = judPerson(), L = JT[ob ? "obj" : "mot"].array
        let tok = Game.judPro(D.g, "D").merging(["D": D.n, "DL": Game.judLast(D.n), "V": V.n, "VL": Game.judLast(V.n), "DET": "Detective " + lname(), "OFF": "Officer " + lname()]) { $1 }
        var i = ri(0, L.count - 1); while jd.rv == i + (ob ? 100 : 0) { i = ri(0, L.count - 1) }
        jd.rv = i + (ob ? 100 : 0)
        let q = L[i], right = q[ob ? 5 : 1].int == 1, did = ch(0.5) == right, text: String
        if ob { text = "At trial, " + q[3].string + " " + (q[4].string.hasPrefix("\"") ? "The witness answered: " : "") + q[4].string + " The other side objected (" + q[2].string.lowercased() + "). The trial judge " + (did ? "agreed and struck it." : "let it stand.") }
        else {
            let say = ["c": ["let the charge stand.", "threw out the charge."], "d": ["let the case go on.", "threw out the case."], "a": ["let the State use it.", "kept it out."]][q[0].string] ?? ["allowed the evidence.", "threw out the evidence."]
            text = q[2].string + " The trial judge " + say[did ? 1 : 0]
        }
        let ans = did == right ? "up" : "back", not = did == right ? "back" : "up"
        var x = JudItem(id: judId(), kind: "r", q: judFill(text, tok), why: judFill(q[ob ? 6 : 3].string, tok))
        x.u = rnd(); x.title = "State v. " + Game.judLast(D.n); x.law = t["l"][0].string; x.right = ans
        x.col = [0, 1].map { JudVoter(i: $0, v: ch(0.6) ? ans : not) }; return x
    }
    func judBig() -> JudItem {
        judBar(); let all = Array(JT["big"].array.indices), L = all.filter { !jd.bigs.contains($0) }, i = pick(L.isEmpty ? all : L)!, l = JT["big"][i][4].int
        jd.bigs = Array((jd.bigs + [i]).suffix(12))
        var x = JudItem(id: judId(), kind: "q"); x.i = i
        x.col = jd.peers.enumerated().map { JudVoter(i: $0.offset, v: ($0.element.l ?? 0) * l + ri(-2, 2) > 0 ? "A" : "B") }; return x
    }
    /// The year's work, handed out once when the year starts or when you take a new seat.
    func judDocket() {
        let r = judRank; if r < 0 { return }
        judBar(); let a = c.age
        jd.docket = jd.docket.compactMap { x in guard let b = x.back, b > a || x.kind == "c" && b == a else { return nil }; var x = x; if b == a { x.back = nil }; return x }
        jd.dy = a
        if r >= 2 { if r == 3 { for _ in 0..<2 { let x = judBig(); jd.docket.append(x) } }; for _ in 0..<(r == 3 ? 2 : 4) { let x = judReview(); jd.docket.append(x) }; return }
        for _ in 0..<JT["cases"][r].int { let x = judCase(r); jd.docket.append(x) }
        if let i = jd.people.firstIndex(where: { $0.due == a }) {
            jd.people[i].due = nil; let q = jd.people[i], n = q.vn ?? 0; var t = Game.judPro(q.g); t["N"] = q.n; t["NL"] = Game.judLast(q.n)
            let v = pick(JT["vio"].array.filter { $0[0].string != "c" })!, good = !v[2].array.isEmpty && ch(0.5), Q = v[0].string == "n" ? [0, 1, 1, 2] : good ? [2, 1, 0, 0] : n == 0 ? [1, 2, 1, 0] : [0, 2, 2, 1]
            jd.people[i].vn = n + 1
            var x = judVio(v, pickS(v[good ? 2 : 3].strings), Q, n, good) { self.judFill($0, t) }; x.pid = q.id; _ = judAdd(nil, x)
        }
        var n = 0; for _ in 0..<40 where n < JT["hears"][r].int { if judHearing() { n += 1 } }
    }
    public var judToday: [JudItem] { jd.docket.filter { ($0.back ?? 0) <= c.age } }
    public func judItem(_ id: String) -> JudItem? { judToday.first { $0.id == id } }
    func judPut(_ x: JudItem) { if let i = jd.docket.firstIndex(where: { $0.id == x.id }) { jd.docket[i] = x } }
    func judGone(_ x: JudItem) { jd.docket.removeAll { $0.id == x.id } }
    func judNews(_ h: String) { jd.news.insert(JudNews(age: c.age, h: h), at: 0); if jd.news.count > 40 { jd.news.removeLast() } }
    func judCount(_ k: String, _ n: Int = 1) { jd.n[k, default: 0] += n }
    func judScore(_ ok: Int, _ n: Int = 1) { judCount("all", n); judCount("sound", ok) }
    func judFileAway(_ e: JudFile, _ keep: Int) {
        jd.log.insert(e, at: 0)
        if jd.log.count > 25 { for i in 25..<jd.log.count { jd.log[i].R = nil } }
        if jd.log.count > keep { jd.log.removeLast() }
    }

    // MARK: Ruling
    /// What the case needs next: command, title, line underneath.
    func judNext(_ x: JudItem) -> (String, String, String) {
        let m = x.m.firstIndex { $0.r == nil }, o = x.o.firstIndex { $0.r == nil }
        if x.st == "file" {
            if let p = x.plea, p.r == nil { return ("plea", "Hear the Plea Deal", "Both sides have agreed on something") }
            return m.map { ("mot", "Rule on a Motion", "\($0 + 1) of \(x.m.count) before trial") } ?? ("trial", "Start the Trial", "Hear the witnesses")
        }
        if let o { return ("obj", "Rule on an Objection", "\(o + 1) of \(x.o.count) · " + JT["obj"][x.o[o].s][2].string) }
        if let d = x.dm, d.r == nil { return ("dm", "Motion to Dismiss", "The defense says it isn't enough") }
        return x.v != nil ? ("sent", "Set the Sentence", "Guilty of " + judLaw(x, x.v == "L").0.lowercased()) : ("verdict", "Give Your Verdict", "You have heard everything")
    }
    func judDmRight(_ x: JudItem) -> Int { judState(x) < (x.t2 ?? x.th) - 1 ? 1 : 0 }
    func judHint(_ x: JudItem, _ u: Double, _ right: Bool, _ a: String, _ b: String) -> (String, String) {
        let cat = judT(x.k)["c"].string
        return ("Your instinct", (judWrong(u, cat) != right ? a : b) + " · \(judSure(cat))% sure")
    }
    func judVerdictHint(_ x: JudItem) -> String {
        let b = judBest(x); if !judWrong(x.vu, judT(x.k)["c"].string) { return b }
        let L = (x.t2 != nil ? ["G", "L", "N"] : ["G", "N"]).filter { $0 != b }; return L[Int(x.vu * 1e4) % L.count]
    }
    func judLevel(_ x: JudItem) -> Int { let n = x.pri.reduce(0) { $0 + $1.w }; return n <= 1 ? 1 : n <= 5 ? 2 : n <= 9 ? 3 : n <= 13 ? 4 : n <= 17 ? 5 : 6 }
    static func judMo(_ m: Double) -> String {
        if m < 1 || m < 3 && m != floor(m) { return "\(jsRound(m * 30)) days" }
        let n = Int(m), y = n / 12, r = n % 12, mo = { (k: Int) in "\(k)" + (k == 1 ? " month" : " months") }
        return n < 24 && n != 12 ? mo(n) : "\(y)" + (y == 1 ? " year" : " years") + (r > 0 ? " and " + mo(r) : "")
    }
    func judTerms(_ x: JudItem, _ lesser: Bool) -> [JudTerm] {
        let k = judLaw(x, lesser).1, lv = judLevel(x)
        if k == "A" { return [JudTerm(id: "life25", name: "Life, release review after 25 years", mo: 300, pro: 0, cmp: 0), JudTerm(id: "life", name: "Life in prison", mo: 999, pro: 0, cmp: 1)] }
        if JT["days"].has(k) {
            let mx = JT["days"][k][min(2, lv - 1)].double / 30
            return [JudTerm(id: "fine", name: "A fine and a warning", mo: 0, pro: 0, cmp: -1), JudTerm(id: "p12", name: "Probation for 1 year", mo: 0, pro: 12, cmp: 0), JudTerm(id: "p24", name: "Probation for 2 years", mo: 0, pro: 24, cmp: 0),
                    JudTerm(id: "half", name: Game.judMo(mx / 2) + " in jail", mo: mx / 2, pro: 0, cmp: lv > 1 ? 0 : 1), JudTerm(id: "max", name: Game.judMo(mx) + " in jail", mo: mx, pro: 0, cmp: 1)]
        }
        let g = JT["grid"][k][lv - 1].array.map { $0.double }, half: (Int, Int) -> Double = { Double(jsRound((g[$0] + g[$1]) / 2)) }, pr = JT["prob"][k].int >= lv
        let t: (String, Double, String, Int) -> JudTerm = { JudTerm(id: $0, name: Game.judMo($1) + " in prison" + $2, mo: $1, pro: 0, cmp: $3) }
        var L: [JudTerm] = pr ? [JudTerm(id: "p24", name: "Probation for 2 years", mo: 0, pro: 24, cmp: -1), JudTerm(id: "p36", name: "Probation for 3 years", mo: 0, pro: 36, cmp: 0)] : []
        L += [t("lo", half(0, 1), "", -1), t("mid", half(1, 2), "", 0), t("hi", half(2, 3), "", 1)]
        L.append(pr ? t("dlo", max(1, Double(jsRound(g[0] / 2))), " (below the chart)", -2) : JudTerm(id: "dep", name: "Probation for 5 years (outside the chart)", mo: 0, pro: 60, cmp: -2))
        L.append(t("dhi", Double(jsRound(g[3] * 1.5)), " (above the chart)", 2)); return L
    }
    func judMiddle(_ x: JudItem, _ lesser: Bool) -> JudTerm { let T = judTerms(x, lesser); return T.first { $0.cmp == 0 } ?? T[0] }
    func judReasons(_ x: JudItem) -> (up: [String], down: [String]) {
        let t = judT(x.k), w = x.tw.map { JT["twist"][$0] } ?? .null
        return (x.ag.map { judText(x, t["ag"][$0].string) } + (w[2].string.isEmpty ? [] : [w[2].string]), x.mi.map { judText(x, t["mi"][$0].string) } + (w[1].string.isEmpty ? [] : [w[1].string]))
    }
    /// Does the sentence suit the case? 1 sound, .5 arguable, below that out of line.
    func judFair(_ x: JudItem, _ q: JudTerm) -> Double {
        let R = judReasons(x), lean = R.up.count - R.down.count + (judLevel(x) >= 3 ? 1 : 0)
        return abs(q.cmp) == 2 ? 0.25 : q.cmp == 0 ? 1 : q.cmp < 0 ? (lean <= 0 ? 1 : 0.5) : (lean >= 0 ? 1 : 0.5)
    }
    func judRulings(_ x: JudItem) -> [JudRuling] {
        var L: [JudRuling] = []
        for m in x.m { if let r = m.r { let q = JT["mot"][m.s], k = ["s": "keep out a search", "t": "keep out a statement", "i": "keep out an identification", "a": "keep out earlier acts", "c": "throw out the charge", "d": "end the case over delay"][q[0].string] ?? ""
            L.append(JudRuling(t: (r == 1 ? "Granted" : "Denied") + " a motion to " + k, ok: r == q[1].int, why: judText(x, q[3].string))) } }
        for o in x.o { if let r = o.r { let q = JT["obj"][o.s]; L.append(JudRuling(t: (r == 1 ? "Sustained" : "Overruled") + " an objection: " + q[2].string.lowercased(), ok: r == q[5].int, why: judText(x, q[6].string))) } }
        if let r = x.dm?.r { let right = judDmRight(x)
            L.append(JudRuling(t: (r == 1 ? "Granted" : "Denied") + " the motion to dismiss", ok: r == right || abs(judState(x) - (x.t2 ?? x.th) + 1) <= 1, why: right == 1 ? "Even taken at its best, the State's evidence left out something it had to prove." : "Taken at its best, the State's evidence was enough to go on. Whether to believe it is a question for the verdict.")) }
        if let p = x.plea, let r = p.r { let q = JT["plea"][p.k]; L.append(JudRuling(t: r == 1 ? "Accepted the plea deal" : "Refused the plea deal", ok: q[r == 1 ? 0 : 1].int > 0, why: q[3].string)) }
        return L
    }
    func judMood(_ x: JudItem, _ k: String) -> String { judText(x, pickS(JT["hall"][k].strings)) }
    /// How well the probation conditions fit the crime, 0 to 2.
    func judFit(_ x: JudItem, _ L: [String]) -> Int {
        let W: [String: [String]] = ["drugs": ["treat", "curfew"], "traffic": ["treat", "curfew"], "violent": ["anger", "away"], "robbery": ["away", "repay"], "family": ["anger", "away", "treat"], "property": ["repay", "serve"], "whiteCollar": ["repay", "serve"], "cyber": ["away", "serve"], "publicOrder": ["serve", "curfew"]]
        let w = W[judT(x.k)["c"].string] ?? []; return L.filter { w.contains($0) }.count
    }
    func judSigned(_ n: Int, _ z: Int) -> String { n == z ? "No change" : (n < z ? MINUS : "+") + "\(abs(n - z))" }
    /// Everything that follows once a case is over: the record, the paper, the people and what may come back later.
    @discardableResult func judClose(_ x: JudItem, _ v: String, _ q: JudTerm? = nil, _ cond: [String] = []) -> Result {
        let t = judT(x.k), law = judLaw(x, v == "L" || v == "P" && x.plea?.l == 1), big = judGrade(t["l"][1].string) >= 5, press = (x.tw.map { JT["twist"][$0][3].int } ?? 0) + (big ? 1 : 0)
        var R = judRulings(x); let fine = judSound(x, v)
        if "GLN".contains(v) { R.append(JudRuling(t: "Verdict: " + Game.judV[v]!.lowercased(), ok: fine, why: fine ? "The evidence you allowed in supports it." : v == "N" ? "The evidence you allowed in proved more than that. A verdict of not guilty is final, though: nobody can appeal it." : "The evidence you allowed in doesn't carry the State far enough for this.")) }
        if let q, v != "P" {
            let f = judFair(x, q), name = q.name.components(separatedBy: " (")[0]
            R.append(JudRuling(t: "Sentence: " + name, ok: f >= 0.5, why: abs(q.cmp) == 2 ? "This is outside the sentencing chart. A higher court may send it back." : f == 1 ? "It's within the chart and suits the reasons on both sides." : "It's within the chart, but the reasons you heard point the other way."))
        }
        let good = R.filter { $0.ok }.count, bad = R.count - good, rep0 = jd.rep, tr0 = jd.trust, cmp = q?.cmp ?? 0
        judScore(good, R.count); judRep(R.isEmpty ? 1 : 2.2 * Double(good) / Double(R.count)); if bad > 0 { judRep(-min(3, Double(bad) * 1.2)) }
        judKnow(1); judCount(v)
        if q != nil && v != "P" { judTrust(big && cmp < 0 ? (cmp == -2 ? -5 : -2) : !big && cmp == 2 ? -4 : ri(0, 1)) }
        else { judTrust(v == "N" && big ? (fine ? 0 : -4) : v == "X" && big ? -2 : 1) }
        var sent = ""
        if v != "N" && v != "X", let q {
            let words = ["treat": "treatment", "serve": "community service", "away": "a stay-away order", "repay": "repayment", "curfew": "a curfew", "anger": "anger counseling"]
            sent = q.name + (q.mo >= 300 && judGrade(law.1) >= 9 || cond.isEmpty ? "" : ", with " + Fmt.list(cond.compactMap { words[$0] }))
        }
        let head = judText(x, pickS(JT["news"][v].strings)).replacingOccurrences(of: "{LAW2}", with: law.0.lowercased()).replacingOccurrences(of: "{LAW}", with: law.0.lowercased()); judNews(head)
        let e = JudFile(id: x.id, a: c.age, t: judName(x), n: x.t["D"] ?? "", law: law.0, v: v, s: sent, R: R, h: judText(x, t["h"][x.h].string)); judFileAway(e, 100)
        var pid = x.who.flatMap { w in jd.people.first { $0.id == w }?.id }
        if !sent.isEmpty, let q {
            if pid == nil { pid = judId(); jd.people.insert(JudPerson(id: pid!, n: x.t["D"] ?? "", g: x.g, age: x.age), at: 0) }
            let i = jd.people.firstIndex { $0.id == pid }!; var p = jd.people[i]
            p.law = law.0; p.lv = judGrade(law.1); p.s = sent; p.st = q.pro > 0 ? "On probation" : q.mo > 0 ? "In prison" : "Paid a fine"
            p.end = p.lv >= 9 ? 999 : c.age + max(1, Int(((q.pro > 0 ? Double(q.pro) : q.mo * 0.85) / 12).rounded(.up))); p.hard = q.pro > 0 ? max(0.08, 0.34 - Double(judFit(x, cond)) * 0.12) : 0
            jd.people[i] = p
            if jd.people.filter({ !$0.gone }).count > 60, let z = jd.people.lastIndex(where: { $0.st != "In prison" }) { jd.people.remove(at: z) }
        }
        // The State can't appeal a not-guilty verdict; a conviction can always be looked at again.
        if v == "G" || v == "L", ch(0.22 + 0.13 * Double(bad) + (abs(cmp) == 2 ? 0.25 : 0) + (big ? 0.1 : 0)) {
            let fair = judWeigh(x, fair: true), need = v == "G" ? x.th : x.t2 ?? x.th
            jd.wait.append(JudWait(k: "appeal", due: c.age + ri(1, 2), id: e.id, p: pid, t: e.t, r: fair < need - 1 ? "new" : abs(cmp) == 2 && ch(0.65) ? "sent" : bad > 0 ? "harm" : "ok", why: R.first { !$0.ok }?.why ?? ""))
        }
        let wrong = v == "N" || v == "X" ? x.guilty : !x.guilty
        if ch(wrong ? v == "P" ? 0.12 : 0.32 : 0.05) { jd.wait.append(JudWait(k: "truth", due: c.age + ri(2, 9), id: e.id, p: pid, t: e.t, v: v, wrong: wrong, g: x.guilty, x: judText(x, pickS(t[x.guilty ? "g" : "i"].strings)))) }
        if press >= 2 { _ = publicFameChange(ri(1, 2), before: fame); add("stress", 3) }
        judGone(x)
        let vic = t["v"].bool, hall = v == "G" || v == "L" ? [judMood(x, vic ? cmp < 0 && big ? "vS" : "vG" : "sG"), judMood(x, "dG")] : v == "P" ? [judMood(x, "sG")] : [judMood(x, vic && big ? "vN" : "sN"), judMood(x, "dN")]
        return judDone(v == "N" ? "Not Guilty" : v == "X" ? "Case Dismissed" : v == "P" ? "Plea Accepted" : "Judgment Entered", hall.joined(separator: " "), "", rows:
            [["Verdict", Game.judV[v]!]] + (sent.isEmpty ? [] : [["Sentence", sent]]) + [["Sound rulings", "\(good) of \(R.count)"], ["Headline", head], ["Reputation", judSigned(jd.rep, rep0)], ["Public trust", judSigned(jd.trust, tr0)]])
    }
    /// Lets the clerk's office run what is left: every ruling follows your instinct, right or wrong, and earns less than doing it yourself.
    func judAuto() -> (n: Int, ok: Int, all: Int) {
        let L = judToday, rep = jd.rep; var n = 0, ok = 0, all = 0
        func count() { let R = jd.log[0].R ?? []; all += R.count; ok += R.filter { $0.ok }.count }
        for item in L {
            var x = item; n += 1
            if x.kind == "h" {
                let best = x.opts.indices.max { x.opts[$0].ok < x.opts[$1].ok || x.opts[$0].ok == x.opts[$1].ok && $0 > $1 }!, i = judWrong(x.u) ? ri(0, x.opts.count - 1) : best
                all += 1; if x.opts[i].ok > 0 { ok += 1 }; judHeard(x, i, 0.5); continue
            }
            if x.kind == "r" { let v = judWrong(x.u) ? (x.right == "up" ? "back" : "up") : x.right; all += 1; if v == x.right { ok += 1 }; judVote(x, v, 0.5); continue }
            if x.kind == "q" { judVote(x, pickS(["A", "B"]), 0.5); continue }
            let cat = judT(x.k)["c"].string, call: (Double, Int) -> Int = { self.judWrong($0, cat) ? 1 - $1 : $1 }
            if let p = x.plea, p.r == nil {
                let q = JT["plea"][p.k]; x.plea!.r = call(p.u, q[0].int >= q[1].int ? 1 : 0)
                if x.plea!.r == 1 { judClose(x, "P", judMiddle(x, p.l == 1)); count(); continue }
            }
            for i in x.m.indices where x.m[i].r == nil { x.m[i].r = call(x.m[i].u, JT["mot"][x.m[i].s][1].int) }
            x.st = "trial"
            for i in x.o.indices where x.o[i].r == nil { x.o[i].r = call(x.o[i].u, JT["obj"][x.o[i].s][5].int) }
            if let m = x.dm, m.r == nil { x.dm!.r = call(m.u, judDmRight(x)) }
            if x.dm?.r == 1 || x.m.contains(where: { $0.r == 1 && "cd".contains(JT["mot"][$0.s][0].string) }) { judClose(x, "X") }
            else { let v = judVerdictHint(x); x.v = v; judClose(x, v, v == "N" ? nil : judMiddle(x, v == "L")) }
            count()
        }
        if jd.rep > rep { jd.rep = rep + jsRound(Double(jd.rep - rep) * 0.6) }
        return (n, ok, all)
    }
    /// One hearing, decided.
    func judHeard(_ x: JudItem, _ i: Int, _ k: Double = 1) {
        let q = x.opts[i].ok; judCount("h"); judScore(q > 0 ? 1 : 0); judRep(q == 2 ? 0.6 * k : q == 1 ? 0.3 * k : -0.7)
        if q == 2 && ch(0.4) { judKnow(1) }; if q == 0 { judTrust(-1) }
        judGone(x)
        if let id = x.pid, let j = jd.people.firstIndex(where: { $0.id == id }) {
            if i == 3 { jd.people[j].st = "In prison"; jd.people[j].end = c.age + ri(1, 2); jd.people[j].hard = 0 }
            else if i == 0 && q == 0 { jd.people[j].hard = 0.4 } else { let h = jd.people[j].hard; jd.people[j].hard = (h > 0 ? h : 0.2) * 0.7 }
        }
        if q == 0 && ch(0.3) { judNews(pickS(["Critics question judge's ruling in " + x.type.lowercased() + " case", "Lawyers puzzled by " + x.type.lowercased() + " decision"])) }
    }

    // MARK: Higher court votes
    func judWins(_ x: JudItem, _ v: String) -> Bool { x.col.filter { $0.v == v }.count >= (x.kind == "r" ? 1 : 3) }
    func judVote(_ x: JudItem, _ v: String, _ k: Double = 1) {
        let mates = x.col.filter { $0.v == v }.count, win = judWins(x, v)
        if x.kind == "r" {
            let ok = v == x.right; judScore(ok ? 1 : 0); judRep(ok ? 1.1 * k : -1.3); if ok { judKnow(1) }
            judFileAway(JudFile(id: x.id, a: c.age, t: x.title, n: x.title, law: x.law, v: v == "up" ? "U" : "B", s: win ? "In the majority" : "In dissent", R: [JudRuling(t: v == "up" ? "Voted to uphold" : "Voted to send it back", ok: ok, why: x.why)], h: "Appeal"), 150)
        } else {
            judNews(JT["big"][x.i][(v == "A") == win ? 5 : 6].string)
            jd.legacy.insert(JudLandmark(a: c.age, i: x.i, v: v, win: win, m: mates + 1), at: 0); if jd.legacy.count > 30 { jd.legacy.removeLast() }
            judRep(1.2 * k); judTrust(ri(-2, 2)); _ = publicFameChange(1, before: fame)
        }
        judGone(x)
    }

    // MARK: Getting a seat
    var judLegal: Int { Int(c.exp["legal"] ?? 0) }
    func judSeatYears(_ r: Int) -> Int { let y = jd.yrs; return r == 1 ? y[0] + y[1] : r > 0 ? y[r - 1] : 0 }
    /// What a seat asks for: text, met, where to go.
    func judNeeds(_ r: Int) -> [(String, Bool, String?)] {
        let d = jd, n = JT["need"][r].ints, deg = c.ed.degrees.contains { $0.level >= 3 }; var L: [(String, Bool, String?)] = []
        if r == 0 { L = [("Finish university", deg, "education"), ("Finish law school", hasDeg("jd"), deg ? "program|law" : "education"), ("Pass the bar exam", hasLic("law"), "licenses")] }
        L.append(("Age \(n[0])", c.age >= n[0], nil))
        L.append(("\(n[1]) years of legal work" + (judLegal < n[1] ? " (you have \(judLegal))" : ""), judLegal >= n[1], r == 0 && !onBench ? "sector|legal" : nil))
        if n[2] > 0 { let y = judSeatYears(r); L.append(("\(n[2]) years as " + (r == 2 ? "a trial court judge" : r == 3 ? "an appeals court judge" : "a judge") + (y < n[2] ? " (you have \(y))" : ""), y >= n[2], nil)) }
        L.append(("Legal knowledge \(n[3])", d.know >= n[3], "judprep")); if n[4] > 0 { L.append(("Reputation \(n[4])", d.rep >= n[4], nil)) }
        L.append(("No criminal record", c.record == 0, nil))
        if let a = d.lostAge, c.age - a < 4, !onBench { L.append(("Four years since you lost your seat", false, nil)) }
        return L
    }
    func judCan(_ r: Int) -> Bool { judNeeds(r).allSatisfy { $0.1 } && c.age < 70 && judOpen(r) }
    /// Seats on the two highest courts come free only now and then. The answer is fixed for the year.
    func judOpen(_ r: Int) -> Bool {
        if r < 2 { return true }
        if jd.oa != c.age { jd.oa = c.age; jd.ou = rnd() }
        return jd.ou < (r == 3 ? 0.3 : 0.6)
    }
    func judOdds(_ r: Int, _ run: Bool = false, _ spend: Int = 0) -> Int {
        let d = jd, n = JT["need"][r].ints, know = Double(d.know), rep = Double(d.rep), trust = Double(d.trust - 50), cc = Double(d.cc * 6), lost = Double(d.lost); var o: Double
        if run { o = 24 + Double(c.st.charm - 50) * 0.45 + Double(fame) * 0.35 + rep * 0.25 + trust * 0.3; o += Double(c.looks - 50) * 0.08 + [0, 9, 18, 27][spend] - cc - lost * 8 }
        else { o = (r == 3 ? 22 : r == 2 ? 28 : 36) + min(20, know - Double(n[3])) * 0.8 + (rep - Double(n[4])) * 0.6 + Double(c.st.smarts - 55) * 0.3; o += Double(c.karma - 50) * 0.25 + trust * 0.15 + Double(min(12, (judLegal - n[1]) * 2)) - cc - lost * 15 }
        return jsRound(max(8, min(92, o)))
    }
    static let judSpend = [0, 15000, 60000, 200000]
    func judRuns(_ r: Int) -> Bool { c.country == "United States" && r < 2 }
    func judSeatTake(_ r: Int) {
        let old = c.job; if let old { recordJob(old) }
        c.job = Job(id: "judge", titles: JT["rank"].strings, partTime: false, level: r, salary: judPay(r), perf: max(55, jd.rep), emp: judCourt(r), sector: "legal", mult: 1.1, promo: 0, hours: "normal", team: [], since: c.age)
        c.job!.bench = true; c.retired = false; s.jobsHeld += 1
        var d = jd; let term = JT["term"][r].int; d.end = term > 0 ? c.age + term : 0; d.at = c.country; d.docket = []; d.top = max(d.top ?? 0, r); if old?.bench != true { d.since = c.age }; d.rep = max(d.rep, 30); jd = d
        judDocket(); add("mood", 12); glow(8); judNews(c.first + " " + c.last + " sworn in to the " + judCourt(r)); _ = publicFameChange([1, 2, 4, 10][r], before: fame); if r >= 2 { judTrust(3) }
    }
    /// Leaving the bench for any reason. The job goes, the record stays.
    func judLeave() { if onBench { endJob() }; jd.docket = []; jd.end = 0 }

    // MARK: Every year
    func judYear() {
        if c.job?.id == "judge" && !onBench { judAdopt() }
        if c.jud == nil { return }
        func note(_ h: String, _ t: String, _ tone: String = "no", _ p: Int = 62) { tell("work", t, h: h, p: p, tone: tone) }
        if c.prison == nil && onBench {
            let r = judRank; jd.yrs[r] += 1
            if c.record > 0 { judLeave(); jd.cc += 3; note("Off the bench", "You were removed from the bench. A judge can't have a criminal conviction."); judNews("Judge " + c.last + " removed after conviction") }
            else if let at = jd.at, at != c.country { judLeave(); note("You left the bench", "You gave up your seat when you moved to " + c.country + ".", "") }
            else if c.age >= 75 {
                let n = c.job!.salary * 60 / 100; judLeave(); c.pension = n; c.retired = true; add("mood", 6)
                note("The last session", "Judges must step down at 75. The whole courthouse stood when you walked out. Your pension pays " + Fmt.money(n) + " a year.", "yes", 80); judNews("Judge " + c.last + " retires after \(judYears) years on the bench")
            } else {
                let left = jd.docket.filter { $0.back == nil }
                if !left.isEmpty, (jd.dy ?? 0) < c.age {
                    let cs = left.filter { $0.kind != "h" }.count; judRep(-(Double(cs) * 1.2 + Double(left.count - cs) * 0.5)); judTrust(-cs)
                    if cs > 1 { note("Work left undone", "You left \(left.count) matters on your docket unheard. They went to other judges, and people noticed.", "no", 45) }
                }
                judPeopleYear(); let n = jd.n
                if n["all"] ?? 0 > 40, Double(n["sound"] ?? 0) / Double(n["all"]!) < 0.62, ch(0.25) { jd.cc += 1 }
                judEthics(); judCommission(); if onBench { if jd.end > 0 && c.age >= jd.end { judTerm() }; judDocket() }
            }
        } else { judPeopleYear() }
        judLater()
    }
    /// People you sentenced get older, get out, finish probation or slip up.
    func judPeopleYear() {
        let a = c.age
        for i in jd.people.indices where !jd.people[i].gone {
            var p = jd.people[i]; p.age += 1
            if p.st == "In prison" { if p.age > 84 && ch(0.15) { p.st = "Died in prison"; p.gone = true } else if a >= p.end { p.st = "Released" } }
            else if p.st == "On probation" { if a >= p.end { p.st = "Finished probation" } else if ch(p.hard > 0 ? p.hard : 0.15) && !jd.people.contains(where: { $0.due == a }) { p.due = a } }
            else if p.age > 90 { p.gone = true }
            jd.people[i] = p
        }
    }
    /// Appeals and the truth come back years after the verdict.
    func judLater() {
        let a = c.age, L = jd.wait.indices.filter { jd.wait[$0].due <= a }
        guard let at = L.min(by: { let x = jd.wait[$0], y = jd.wait[$1]; return x.wrong != y.wrong ? x.wrong : x.due != y.due ? x.due < y.due : $0 < $1 }) else { return }
        let w = jd.wait.remove(at: at); for i in jd.wait.indices where jd.wait[i].due <= a { jd.wait[i].due = a + 1 }
        if w.k == "dissent" {
            if let i = jd.legacy.firstIndex(where: { $0.i == w.i && !$0.win }) { jd.legacy[i].back = "Your dissent became the law" }
            add("mood", 6); if onBench { judRep(3) }; judNews("Court reverses itself, citing " + c.last + "'s dissent")
            tell("work", "Years after you were outvoted in " + JT["big"][w.i][0].string + ", the Court changed its mind. It quoted your dissent word for word.", h: "You were right all along", p: 60, tone: "yes", ic: "scale"); return
        }
        let pi = jd.people.firstIndex { $0.id == w.p }, ei = jd.log.firstIndex { $0.id == w.id }, on = onBench
        func say(_ h: String, _ t: String, _ tone: String, _ p: Int = 58, _ row: [String]? = nil) { tell(c.prison != nil ? "law" : "work", t, h: h, p: p, tone: tone, ic: "scale", row: row) }
        func mark(_ t: String) { if let ei { jd.log[ei].ap = t } }
        if w.k == "appeal" {
            judCount("appeal")
            if w.r == "new" {
                judCount("over"); if on { judRep(-5) }; mark("Overturned on appeal"); let free = ch(0.5)
                if let pi, jd.people[pi].st != "Released" { jd.people[pi].st = free ? "Freed on appeal" : "In prison" }
                add("mood", -4); judNews("Conviction overturned in " + w.t)
                say("Overturned", "A higher court threw out your verdict in " + w.t + ". " + (w.why.isEmpty ? "It said the evidence that should have counted wasn't enough." : w.why) + (free ? " The State dropped the case." : " A second trial ended in another conviction."), "no", 58, ["Reputation", on ? MINUS + "5" : "No change"])
            } else if w.r == "sent" {
                judCount("over"); if on { judRep(-2) }; mark("Sentence changed on appeal")
                if let pi, jd.people[pi].st == "In prison" { jd.people[pi].end = max(a + 1, jsRound(Double(jd.people[pi].end + a) / 2)) }
                say("Sentence sent back", "A higher court let the verdict stand in " + w.t + ", but not the sentence. It was outside the chart, and another judge changed it.", "no")
            } else {
                mark("Upheld on appeal"); if on { judRep(w.r == "ok" ? 1.5 : 0.5) }
                say("Upheld", w.r == "ok" ? "A higher court upheld your verdict in " + w.t + " and called it careful work." : "A higher court found a mistake in " + w.t + ", but said it made no difference. The verdict stands.", "yes")
            }
            return
        }
        if let ei { jd.log[ei].tr = w.x }
        if w.wrong && w.v != "N" && w.v != "X" {
            judCount("over"); var who = ""; if let pi { jd.people[pi].st = "Cleared"; jd.people[pi].gone = true; who = jd.people[pi].n + " was cleared. " }
            add("mood", -10); if on { judTrust(-5); judRep(-2) }; judNews("Wrongly convicted: " + w.t + " reopened")
            say("You had it wrong", w.x + " " + who + "You think about " + w.t + " for a long time.", "no", 78, ["Mood", MINUS + "10"])
        } else if w.wrong { add("mood", -5); if on { judTrust(-3) }; judNews("New facts emerge years after " + w.t); say("What really happened", w.x + " There's nothing a court can do about it now. The evidence you had wasn't enough.", "no", 60) }
        else { add("mood", 5); if on { judTrust(2) }; say("You had it right", w.x + " You were right about " + w.t + ".", "yes") }
    }
    /// Now and then, a test of character.
    func judEthics() {
        if jd.bribe && ch(0.22) {
            jd.bribe = false; judNews("Judge " + c.last + " arrested in bribery investigation")
            tell("law", "The man with the envelope was arrested in another case, and he gave the police your name.", h: "The envelope", p: 85, tone: "no", ic: "scale")
            startTrial("bribery", [2, 6], "You were arrested in your chambers for taking a bribe."); return
        }
        if let e = jd.eth, c.age - e < 2 { return }
        if !ch(0.4) { return }
        let all = Array(JT["eth"].array.indices), L = all.filter { !jd.eths.contains($0) }; judTest(pick(L.isEmpty ? all : L)!)
    }
    func judTest(_ i: Int) {
        judBar(); let e = JT["eth"][i], P = pick(jd.bar.filter { $0.side == "p" })!
        jd.eths = Array((jd.eths + [i]).suffix(8)); jd.eth = c.age
        var p = Pending(kind: "judp", id: "eth", title: e[0].string, cat: "On the bench", text: judFill(e[2].string, ["PROS": P.n]), choices: opts(e[3].array.map { $0[0].string })); p.step = i; p.ctx = ["p": P.n, "art": e[1].string]; queueP(p)
    }
    /// Complaints pile up quietly until the conduct board has to act.
    func judCommission() {
        let n = jd.cc; if n < 2 || jd.ccAge.map({ c.age - $0 < 3 }) == true || !ch(0.25 * Double(n)) { return }
        jd.ccAge = c.age
        if n >= 5 && ch(0.6) { judLeave(); add("mood", -15); judNews("Judge " + c.last + " removed from the bench"); tell("work", "The Judicial Conduct Board went through every complaint against you and removed you from the bench.", h: "Removed", p: 85, tone: "no"); return }
        let pay = n >= 4; judRep(pay ? -8 : -4); judTrust(pay ? -6 : -3); if pay { c.money -= jsRound(Double(c.job?.salary ?? 0) / 4) }
        judNews("Judge " + c.last + (pay ? " suspended for three months" : " reprimanded"))
        tell("work", pay ? "The Judicial Conduct Board suspended you for three months without pay." : "The Judicial Conduct Board gave you a public reprimand over complaints about your conduct.", h: pay ? "Suspended" : "Reprimanded", p: 66, tone: "no", row: ["Reputation", MINUS + (pay ? "8" : "4")])
    }
    func judTerm() {
        let d = jd, r = judRank, run = judRuns(r), cost = [0, Pr.px(20000), Pr.px(80000)]; jd.end = c.age + JT["term"][r].int
        let odds: [Int] = (0..<3).map { k in
            var o = run ? 46 + Double(d.trust - 50) * 0.7 + Double(c.st.charm - 50) * 0.2 + Double(fame) * 0.1 : 50 + Double(d.trust - 50) * 0.4 + Double(d.rep - 40) * 0.6
            o += run ? [0, 9, 18][k] : [0, 5, 5][k]; return max(5, min(97, jsRound(o - Double(d.cc * 7))))
        }
        var p = Pending(kind: "judp", id: "term", title: run ? "Election Year" : "Your Term Is Up", cat: "On the bench", text: run ? "Your term is over, and the voters decide whether you stay. How do you want to campaign?" : "Your term is over. A panel will look at your record and decide whether you stay.",
            choices: run ? opts([("Let My Record Speak (\(odds[0])%)", true), ("Signs and Radio, \(Fmt.money(cost[1])) (\(odds[1])%)", c.money >= cost[1]), ("Full Campaign, \(Fmt.money(cost[2])) (\(odds[2])%)", c.money >= cost[2]), ("Step Down", true)]) : opts(["Ask for Another Term (\(odds[0])%)", "Step Down"]))
        p.rows = [["Reputation", "\(d.rep) of 100"], ["Public trust", "\(d.trust) of 100"]]; p.years = odds; p.fees = cost; p.ctx = ["art": "ribbon", "run": run ? "1" : ""]; queueP(p)
    }
    func judResolve(_ p: Pending, _ i: Int) {
        let say = { (t: String, tone: String, art: String, rows: [[String]]) in self.setVerdict(t, tone, rows, kicker: "On the bench", art: art) }
        if p.id == "term" {
            if !onBench { return }
            if i == p.choices.count - 1 { judLeave(); write("You stepped down at the end of your term."); say("You stepped down", "", "courthouse", [["Years on the bench", "\(judYears)"]]); return }
            let run = p.ctx?["run"] == "1", job = jobTitle(c.job!).lowercased(); if run { c.money -= p.fees?[safeIdx: i] ?? 0 }
            if ch(Double(p.years?[safeIdx: i] ?? 50) / 100) {
                add("mood", 7); judRep(1); judNews("Judge " + c.last + (run ? " wins another term" : " keeps seat")); write((run ? "The voters" : "The panel") + " gave you another term as " + job + ".")
                say("Another \(JT["term"][judRank].int) years", "yes", "ribbon", [["Next review", "Age \(jd.end)"]])
            } else {
                judLeave(); jd.lost += 1; jd.lostAge = c.age; add("mood", -12); judNews("Judge " + c.last + " loses seat")
                write(run ? "You lost the election. You cleared out your chambers over a weekend." : "The panel decided not to keep you. You cleared out your chambers over a weekend."); say("You lost your seat", "no", "courthouse", [["Public trust", "\(jd.trust) of 100"], ["What now", "You can go back to practicing law"]])
            }
            return
        }
        let e = JT["eth"][p.step ?? 0], o = e[3][i]; if o.isNull { return }
        write(judFill(o[2].string, ["PROS": p.ctx?["p"] ?? ""])); let q = o[1].double, cash = Pr.px(25000), head = o[4].string; var rows: [[String]] = []
        if q == -1 { c.money += cash; add("karma", -14); add("stress", 10); jd.bribe = true; rows = [["Cash", Fmt.money(cash)]] }
        else if q == 1 { judRep(1.5); add("karma", 3); judTrust(1); rows = [["Public trust", "+1"]] }
        else if q == 0 { add("karma", -3); if o[5].string == "fee" { c.money += cash; rows = [["Fee", Fmt.money(cash)]] } else if o[5].int != 0 { _ = publicFameChange(o[5].int, before: fame) } }
        var told = !head.isEmpty && q == 1
        if o[3].double > 0, ch(o[3].double) { jd.cc += 1; judRep(-3); judTrust(-3); told = !head.isEmpty }
        if told { judNews(head); rows.append(["In the paper", head]) }
        say(e[0].string, q == 1 ? "yes" : q > 0 ? "" : "no", e[1].string, rows)
    }
    /// Trouble with the law reaches the bench at once.
    func judArrest(_ prison: Bool) {
        if c.jud == nil || !onBench { return }
        judTrust(-20); judRep(-15); jd.cc += 2; if prison { judNews("Judge " + c.last + " sent to prison"); judLeave() }
    }
    /// Lives saved before this career existed may hold the old Judge job.
    func judAdopt() {
        guard var j = c.job else { return }; var d = jd; let r = j.level > 0 ? 1 : 0
        d.know = max(d.know, 40); d.rep = max(d.rep, 35 + r * 10); d.top = r; d.at = c.country; d.end = c.age + JT["term"][r].int; d.since = j.since ?? c.age; d.yrs = [max(0, j.years), 0, 0, 0]
        j.bench = true; j.titles = JT["rank"].strings; j.level = r; j.emp = judCourt(r); j.salary = max(j.salary, judPay(r)); j.team = []; j.hours = "normal"; c.job = j; jd = d; judDocket()
    }
    func judWork() {
        guard var j = c.job else { return }
        j.years += 1; j.yal += 1; j.asked = false; j.raised = false; c.exp["legal", default: 0] += 1; j.perf = jd.rep
        j.salary = max(j.salary, min(j.salary * 102 / 100, Int(Double(judPay(j.level)) * 1.3))); c.job = j
        let tick: (JudFolk) -> JudFolk = { var x = $0; x.rel = clamp(x.rel + self.ri(-3, 3) + (x.rel < 45 ? 1 : 0)); return x }
        jd.staff = jd.staff.map(tick); jd.bar = jd.bar.map(tick)
    }
    /// For the grave, the obituary and the life recap.
    public var judFacts: [(String, String)] {
        guard let d = c.jud, let top = d.top else { return [] }
        let v = ["G", "L", "N", "P", "X"].reduce(0) { $0 + (d.n[$1] ?? 0) }; var L = [("Highest seat", judSeatName(top)), ("Years on the bench", "\(judYears)")]
        if v > 0 { L.append(("Cases decided", "\(v)")) }; if let p = judSoundPct { L.append(("Sound rulings", "\(p)%")) }
        if let x = d.legacy.first(where: { $0.win }) ?? d.legacy.first { L.append(("Landmark case", JT["big"][x.i][0].string)) }
        return L
    }
    var judSoundPct: Int? { let n = c.jud?.n ?? [:], a = n["all"] ?? 0; return a > 0 ? jsRound(Double(n["sound"] ?? 0) / Double(a) * 100) : nil }
}
