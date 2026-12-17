import Foundation

/// The "resume" on the Me screen: work history, education and criminal history.
public struct Resume {
    public var work: [(String, String)] = []
    public var education: [(String, String)] = []
    public var crime: [(String, String)] = []
}

extension Game {
    public var resume: Resume {
        var r = Resume()
        if let j = c.job { r.work.append((jobTitle(j), "\(j.emp) · Age \(j.since.map(String.init) ?? "?")–now")) }
        for j in (c.jobHist ?? []).reversed() { r.work.append((j.t, "\(j.emp) · Age \(j.from)–\(j.to)")) }
        if isEnrolled {
            let col = inCollege, P = T("PROGRAMS")[c.ed.program ?? "university"]
            if col {
                let tail = c.ed.major.map { ", \($0)" } ?? ""
                r.education.append((c.ed.school ?? P["name"].string, "Current · \(P["name"].string)\(tail) · \(Fmt.money(P["tuition"].int))/yr tuition"))
            } else { r.education.append((Game.stage[c.ed.stage] ?? "School", "Current · Free public school")) }
        }
        for d in c.ed.degrees.reversed() { r.education.append((degLabel(d), d.school ?? "Graduated")) }
        r.education += pastSchools
        for x in (c.crimeLog ?? []).reversed() { r.crime.append((x.n.prefix(1).uppercased() + x.n.dropFirst(), "Age \(x.age)\(x.res.isEmpty ? "" : " · " + x.res)")) }
        if r.crime.isEmpty && c.record > 0 { r.crime.append(("Offenses", "\(c.record)")) }
        return r
    }
    var pastSchools: [(String, String)] {
        var out: [(String, String)] = []
        let e = c.ed, city = c.born
        if c.age < 5 || e.stage == "none" { return out }
        if c.age >= 11 { out.append(("\(city) Elementary School", "Ages 5–10")) }
        if c.age >= 14 { out.append(("\(city) Middle School", "Ages 11–13")) }
        if e.stage == "finished" || e.stage == "college" || e.dropped == true {
            out.append(("\(city) High School", e.diploma ? "Graduated" : e.dropped == true ? "Dropped out" : "Did not graduate"))
        } else if e.diploma { out.append(("\(city) High School", "Equivalency diploma")) }
        return out.reversed()
    }
}
