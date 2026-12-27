import Foundation

/// The headstone shown first when you die: a badge sash, five facts and a two-paragraph obituary.
/// Picks are seeded by the name and age, so the text stays the same every time it's drawn (same hash as the web version).
public struct GraveBadge: Equatable { public var key: String; public var name: String; public var color: UInt32; public var icon: String }

extension Game {
    static func graveHash(_ t: String) -> UInt32 { var h: UInt32 = 0; for u in t.utf16 { h = h &* 31 &+ UInt32(u) }; return h }
    func gpick(_ a: [String], _ salt: String) -> String { a.isEmpty ? "" : a[Int(Game.graveHash("\(c.first)|\(c.last)|\(c.age)|\(salt)") % UInt32(a.count))] }
    static let graveBadges: [String: (String, UInt32, String)] = ["famous": ("Famous", 0xC9472F, "star"), "billionaire": ("Billionaire", 0x2E8B57, "coin"), "millionaire": ("Millionaire", 0x3A9D64, "coin"),
        "inmate": ("Inmate", 0x5B6270, "lock"), "outlaw": ("Outlaw", 0x7A3B2E, "mask"), "centenarian": ("Centenarian", 0x7B5EA7, "clock"), "young": ("Gone Too Soon", 0x3F6FA8, "heart"), "saint": ("Kind Soul", 0xC58A1D, "heart")]
    public var graveBadge: GraveBadge? {
        let k: String? = fame >= 50 ? "famous" : s.peakNet >= 1_000_000_000 ? "billionaire" : c.prison != nil ? "inmate" : s.peakNet >= 1_000_000 ? "millionaire"
            : c.record >= 3 ? "outlaw" : c.age >= 100 ? "centenarian" : c.age < 18 ? "young" : c.karma >= 85 ? "saint" : nil
        guard let k, let b = Game.graveBadges[k] else { return nil }
        return GraveBadge(key: k, name: b.0, color: b.1, icon: b.2)
    }
    var graveCareer: String {
        if c.prison != nil { return "Inmate" }
        let L = lifeCareers
        if let b = c.biz, b.run != true { return "CEO of " + b.name }; if (c.dir?.features ?? 0) * 2 > L.sp { return "Movie Director" }; if L.actor { return "Actor" }; if let j = c.job { return jobTitle(j) }
        if c.retired, let top = c.jud?.top { return "Retired " + judSeatName(top) }
        if let co = L.co, co.years >= 3 { return (co.hired == true ? "Former CEO of " : "Founder of ") + co.name }; if L.sp > 0 { return "Actor" }; if c.retired { return "Retired" }
        if c.age < 18 { return inSchool ? "Student" : "None" }
        return c.bizPast?.last.map { "Former CEO of " + $0.name } ?? "Unemployed"
    }
    var graveEdu: String {
        if let d = highestDegree { return ["associate": "Community college", "bachelor": "University", "master": "Graduate school"][d.id] ?? d.name }
        if c.ed.stage == "college" { return "College (unfinished)" }; if c.ed.diploma { return "High school" }; if c.ed.dropped { return "Dropped out" }
        return c.age < 6 ? "None" : "Some school"
    }
    public var graveFacts: [(String, String)] {
        [("Net worth", Fmt.money(netWorth)), ("Residence", c.prison != nil ? (c.prison?.name ?? "Prison") : "\(c.city), \(c.country)"), ("Career", graveCareer), ("Education", graveEdu), ("Lovers", "\((c.loves ?? []).count)")]
    }
    /// Everyone you've ever dated or married (called from write(), so it catches every way a romance starts).
    func noteLovers() {
        var L = c.loves ?? []; var changed = false
        for p in c.people where (p.rel == "partner" || p.rel == "spouse") && !L.contains(p.id) { L.append(p.id); changed = true }
        if changed { c.loves = L }
    }
    var mourners: Int { c.people.filter { $0.alive && $0.rel != "pet" && !["boss", "coworker", "classmate", "teacher", "tenant"].contains($0.rel) && $0.close >= 40 }.count }
    public func obituary() -> [String] {
        let male = c.g == "male", he = male ? "he" : "she", his = male ? "his" : "her", He = Fmt.cap(he), His = Fmt.cap(his), nm = "\(c.first) \(c.last)", n = mourners
        let cause = (c.cause ?? "natural causes").lowercased()
        let how = cause.contains("natural") || cause.contains("old age")
            ? gpick(["slipped away quietly in \(his) sleep", "passed on peacefully at home", "closed \(his) eyes for the last time on a calm evening"], "how") : "died of \(cause)"
        var a = "\(nm) \(how) at the age of \(c.age)."
        let fun: String
        if fame >= 50 { fun = gpick(["Fans left flowers and handwritten notes outside \(his) old home for weeks.", "Thousands of strangers posted tributes, and \(n > 0 ? "\(n) loved one\(n == 1 ? "" : "s") said goodbye in person." : "not one of them came to the service.")"], "fun") }
        else if n == 0 { fun = gpick(["Not a single person came to say goodbye.", "The chapel stayed empty; the flowers were from the funeral home."], "fun") }
        else if n <= 3 { fun = gpick(["Only a handful of people came to the service.", "A small group gathered at the graveside in the rain."], "fun") }
        else if n <= 10 { fun = gpick(["Friends and family filled the chapel.", "The service ran long because everyone wanted to speak."], "fun") }
        else { fun = "So many people came that the service spilled out onto the street." }
        a += " " + fun
        let adj = c.karma <= 15 ? "ruthless" : c.st.smarts >= 80 ? "brilliant" : c.looks >= 85 ? "striking" : c.st.charm >= 80 ? "charming" : c.karma >= 80 ? "big-hearted" : c.fit >= 80 ? "tireless"
            : gpick(["quiet", "stubborn", "curious", "restless", "easygoing"], "adj")
        let edu: String
        if let d = highestDegree { edu = "studied \((d.field.isEmpty ? d.name : d.field).lowercased()) at \(d.id == "associate" ? "community college" : "university")" }
        else { edu = c.ed.diploma ? "finished high school" : c.ed.dropped ? "dropped out of school" : "never finished school" }
        let job: String, L0 = lifeCareers
        if let pr = c.prison { job = "spent \(his) final days behind bars at \(pr.name ?? "prison")" }
        else if let j = c.job { let t = jobTitle(j); job = "\(c.retired ? "retired" : "worked") as \("aeiouAEIOU".contains(t.prefix(1)) ? "an" : "a") \(t.lowercased())" }
        else if let d = c.dir, d.features * 2 > L0.sp, let k = d.credits.max(by: { dirMerit($0) < dirMerit($1) }) { job = "directed \(d.features) \(d.features == 1 ? "title" : "titles"), most famously \(k.title)" }
        else if L0.actor { job = "acted in \(L0.sp) productions" + (L0.best.map { ", most famously " + $0 } ?? "") }
        else if let co = L0.co { job = "built \(co.name) " + (co.years > 1 ? "over \(co.years) years" : "from nothing") }
        else { job = c.retired ? "enjoyed a long retirement" : c.age < 18 ? "had a whole life ahead of \(male ? "him" : "her")" : "never held a steady job" }
        var b = "\("aeiou".contains(adj.prefix(1)) ? "An" : "A") \(adj) \(male ? "man" : "woman")\(c.age < 18 ? " (well, \(male ? "boy" : "girl"))" : ""), \(he) \(edu) and \(job)."
        var L: [String] = []
        let kids = c.people.filter { $0.rel == "child" }.count, sp = c.people.first { $0.rel == "spouse" && $0.alive }, pets = c.people.filter { $0.rel == "pet" && $0.alive }
        if s.yearsInPrison > 0 { L.append("\(He) never liked to talk about the \(s.yearsInPrison) year\(s.yearsInPrison == 1 ? "" : "s") \(he) spent locked up.") }
        if c.mem?["killer"] == true { L.append("Some say \(he) carried a secret to the grave.") }
        if s.peakNet >= 1_000_000 { L.append("At \(his) peak, \(he) was worth \(Fmt.money(s.peakNet)).") }
        if c.fight.w >= 3 { L.append("Nobody who saw \(his) fights ever forgot them.") }
        if let p = pets.first { L.append("\(His) \(p.species ?? "pet") \(p.first) still waits by the door.") }
        if let sp { L.append("\(He) is survived by \(his) \(relLabel(sp).lowercased()), \(sp.first)\(kids > 0 ? ", and \(kids) \(kids == 1 ? "child" : "children")" : "").") }
        else if kids > 0 { L.append("\(He) leaves behind \(kids) \(kids == 1 ? "child" : "children").") }
        if (s.gen ?? 1) > 1 { L.append("\(He) was the \(Game.genOrd(s.gen ?? 1)) generation of the \(c.last) family.") }
        if L.isEmpty { L.append(gpick(["\(He) always said \(he)'d get around to the big stuff someday.", "\(His) favorite chair is still by the window.", "Neighbors remember \(his) terrible singing in the shower."], "tail")) }
        b += " " + gpick(L, "fact")
        return [a, b]
    }
}
