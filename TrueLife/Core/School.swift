import Foundation

/// School: classmates, faculty and what you can do with them. Mirrors the school section of web/src/work.js.
extension Game {
    public static let schoolActionOrder = ["befriend", "compliment", "disrespect", "flirt", "gift", "insult", "reportmate", "reportteacher"]

    public func isSchoolPerson(_ p: Person?) -> Bool { p?.rel == "classmate" || p?.rel == "teacher" }
    func schoolKey() -> String { c.ed.stage + "|" + (c.ed.program ?? "") + "|" + (c.ed.school ?? "") }
    func mkMate() -> Person {
        let a = c.ed.stage == "college" ? ri(18, 25) : max(5, c.age + ri(-1, 1))
        var p = mkPerson("classmate", nil, a, nil, ri(5, 35)); p.occ = "Classmate"; return p
    }
    func mkStaff(_ role: String) -> Person {
        var p = mkPerson("teacher", nil, ri(30, 66), nil, ri(10, 40)); p.occ = role; return p
    }
    func staffRoles() -> [String] { c.ed.stage == "college" ? ["Dean", "Professor", "Professor", "Professor"] : ["Principal", "Teacher", "Teacher", "Teacher"] }

    /// Classmates and faculty for the current school, created on first look (older saves have none).
    @discardableResult public func schoolPeople() -> (mates: [Person], staff: [Person]) {
        if !inSchool && !inCollege { return ([], []) }
        if c.ed.mates == nil || c.ed.staff == nil || c.ed.pkey != schoolKey() {
            c.ed.pkey = schoolKey()
            c.ed.mates = (0..<8).map { _ in mkMate() }
            c.ed.staff = staffRoles().map { mkStaff($0) }
        }
        return (c.ed.mates ?? [], c.ed.staff ?? [])
    }
    public var schoolPopularity: Int {
        let m = schoolPeople().mates
        return m.isEmpty ? 0 : jsRound(Double(m.reduce(0) { $0 + $1.close }) / Double(m.count))
    }
    func tickSchool() {
        if !inSchool && !inCollege { c.ed.mates = nil; c.ed.staff = nil; c.ed.pkey = nil; return }
        guard c.ed.mates != nil else { return }
        for i in c.ed.mates!.indices { c.ed.mates![i].age += 1; c.ed.mates![i].close = clamp(c.ed.mates![i].close + ri(-4, 2) + (c.ed.mates![i].close < 40 ? 1 : 0)) }
        for i in (c.ed.staff ?? []).indices { c.ed.staff![i].age += 1; c.ed.staff![i].close = clamp(c.ed.staff![i].close + ri(-3, 2)) }
    }
    func replaceSchoolPerson(_ p: Person) {
        if p.rel == "teacher" {
            if let i = c.ed.staff?.firstIndex(where: { $0.id == p.id }) { c.ed.staff!.remove(at: i); c.ed.staff!.append(mkStaff(p.occ ?? "Teacher")) }
        } else if let i = c.ed.mates?.firstIndex(where: { $0.id == p.id }) { c.ed.mates!.remove(at: i); c.ed.mates!.append(mkMate()) }
    }
    public func schoolActions(_ p: Person) -> [String] {
        if c.prison != nil || !isSchoolPerson(p) { return [] }
        var l = ["befriend", "compliment", "disrespect"]
        if p.rel == "classmate" && c.age >= 16 && p.age >= 16 && attracted(p) { l.append("flirt") }
        l += ["gift", "insult", p.rel == "classmate" ? "reportmate" : "reportteacher"]
        return l
    }

    public func schoolInteract(_ a: String, _ id: String) -> Result {
        guard let p = person(id), isSchoolPerson(p), schoolPeople().mates.contains(where: { $0.id == id }) || schoolPeople().staff.contains(where: { $0.id == id }) else { return NO("They're not around anymore.") }
        if !schoolActions(p).contains(a) { return NO("You can't do that.") }
        let n = p.first, t = p.rel == "teacher", he = p.g == "male" ? "he" : "she", He = he.prefix(1).uppercased() + he.dropFirst()
        let charm = c.st.charm, who = t ? "\((p.occ ?? "teacher").lowercased()) \(p.last)" : n
        switch a {
        case "befriend":
            return act(0) {
                if !ch(0.35 + Double(charm - 50) / 200 + Double(p.close) / 250) { closer(id, -2); return R("You tried to befriend \(who). \(He) wasn't interested.") }
                closer(id, ri(8, 15))
                if !t, let q = person(id), q.close >= 60 {
                    replaceSchoolPerson(q); var f = q; f.rel = "friend"; f.met = c.age; c.people.append(f); s.friendsMade += 1; add("mood", 6)
                    return R("You and \(n) hit it off. You're real friends now!")
                }
                return R(t ? "\(who) took a liking to you." : "You and \(n) are getting along much better.")
            }
        case "compliment":
            return act(0) {
                if ch(0.6 + Double(charm - 50) / 250) { closer(id, ri(3, 8)); return R("You complimented \(who) and \(he) smiled.") }
                closer(id, -2); return R("You complimented \(who). It came out weird.")
            }
        case "disrespect":
            return act(0) {
                closer(id, -ri(8, 16))
                if t { c.ed.grades = clamp(c.ed.grades - ri(2, 5)); return R("You were rude to \(who). Your grades will probably feel it.") }
                add("mood", 1); return R("You ignored \(n) and rolled your eyes. \(He) noticed.")
            }
        case "gift":
            if c.money < Pr.px(20) { return NO("A gift costs \(Fmt.money(Pr.px(20))).") }
            return act(0) {
                c.money -= Pr.px(20); closer(id, ri(5, 11)); if t { c.ed.grades = clamp(c.ed.grades + ri(0, 2)) }
                return R(t ? "You gave \(who) a small gift. \(He) seemed pleased." : "You gave \(n) a gift. \(He) was touched.")
            }
        case "insult":
            return act(0) {
                closer(id, -ri(10, 20))
                if t {
                    c.ed.grades = clamp(c.ed.grades - ri(3, 7)); add("mood", -2)
                    if inSchool && ch(0.3) { parents.forEach { closer($0.id, -6) }; return R("You insulted \(who). The school called your parents.") }
                    return R("You insulted \(who). That's going to hurt your grades.")
                }
                add("mood", 2)
                return R(pickS(["You insulted \(n). It felt good for about eleven seconds.", "You told \(n) exactly what you think. Everyone heard."]))
            }
        case "flirt":
            if partner != nil { return NO("You're already in a relationship.") }
            return act(0) {
                if ch(0.2 + Double(charm - 50) / 150 + Double(c.looks - 50) / 250 + Double(p.close - 50) / 200) {
                    if p.close >= 45 {
                        replaceSchoolPerson(p); var f = p; f.rel = "partner"; f.close = clamp(ri(55, 70)); f.income = 0; f.met = c.age; c.people.append(f)
                        add("mood", 10); glow(4); return R("\(n) said yes! You two are officially dating.")
                    }
                    closer(id, ri(8, 14)); return R("\(n) blushed and giggled. Things are warming up.")
                }
                closer(id, -ri(4, 10)); add("mood", -2); return R("You flirted with \(n). \(He) laughed and walked away.")
            }
        case "reportmate":
            return act(0) {
                closer(id, -15)
                if p.close < 50 && ch(0.5) { replaceSchoolPerson(p); add("mood", 3); return R("You reported \(n). \(He) got detention and transferred soon after.") }
                return R("You reported \(n), but nothing came of it. Now \(he) knows it was you.")
            }
        default:
            return act(0) {
                if p.close < 40 && ch(0.5) { replaceSchoolPerson(p); add("mood", 3); return R("You reported \(who). After a review, \(he) was moved to another school.") }
                closer(id, -12); c.ed.grades = clamp(c.ed.grades - ri(1, 4)); add("mood", -3)
                return R("Nothing happened to \(who), who now knows it was you. Things are awkward.")
            }
        }
    }
}
