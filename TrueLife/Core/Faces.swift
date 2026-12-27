import Foundation

/// Who a face is drawn for: a full person, or someone known only by name. Web twin: the "Inherited faces" section of web/src/engine.js.
public struct FaceRef: Equatable {
    public var first = "", last = "", g = ""
    public var id: String? = nil, country: String? = nil
    public init(first: String, last: String = "", g: String = "", id: String? = nil, country: String? = nil) { self.first = first; self.last = last; self.g = g; self.id = id; self.country = country }
    public init(_ p: Person) { self.init(first: p.first, last: p.last, g: p.g, id: p.id) }
    /// Everyone on your block is a man.
    public init(_ m: Inmate) { self.init(first: m.first, last: m.last ?? "", g: "male", id: m.id) }
    public init(_ c: Character) { self.init(first: c.first, last: c.last, g: c.g, country: c.country) }
    public var name: String { let n = [first, last].filter { !$0.isEmpty }.joined(separator: " "); return n.isEmpty ? "Unknown" : n }
}

/// The private draws behind a face. They never touch the simulation RNG.
struct FaceDraws {
    private var seed: UInt32 = 2166136261
    init(_ text: String) { for b in text.trimmingCharacters(in: .whitespacesAndNewlines).precomposedStringWithCanonicalMapping.utf8 { seed = (seed ^ UInt32(b)) &* 16777619 } }
    mutating func callAsFunction(_ n: Int) -> Int { seed = (seed &* 1664525) &+ 1013904223; return Int((UInt64(seed) * UInt64(n)) >> 32) }
    mutating func any(_ a: [Int]) -> Int { a[self(a.count)] }
}

/// Everything the portrait view needs to draw one face. Web twin: `faceModel` in web/src/ui.js.
public struct FaceModel: Equatable {
    public var face = 0, eyes = 0, brows = 0, ears = 0, nose = 0, mouth = 0, hair = 0, shirt = 0, skin = 0, tone = 0, eye = 0, cloth = 0
    public var beard = false, gray = 0.0, babyScale = 1.0
    /// 2 for a baby, 1 for a child, 0 from 13 on: moves the features down the face.
    public var young = 0
}

extension Game {
    // dna is a person's 15 portrait picks: face, eyes, brows, ears, nose, mouth, hairstyle, shirt, beard, skin, hair color, eye color, cloth, graying, hair type (0 straight, 1 wavy, 2 coily).
    // It is saved on the player and on everyone they know, so a face never changes afterward.
    static let dnaMax = [16, 24, 16, 8, 16, 16, 6, 2, 4, 6, 6, 6, 6, 24]
    /// Palette numbers from lightest to darkest.
    static let skinOrder = [2, 4, 0, 5, 1, 3]
    static let daughterHair = [[3, 4, 3, 4, 3, 3], [3, 4, 3, 2, 3, 4], [2, 5, 2, 5, 4, 3]], sonHair = [[0, 1, 1, 1, 0, 1], [1, 1, 2, 0, 1, 2], [0, 2, 0, 2, 2, 0]]
    /// Face parts the player can choose for a new life: key, name, how many, and the slot in the dna (hair picks the art itself and is kept in `look`).
    public static let looks: [(key: String, name: String, n: Int, slot: Int?)] = [("face", "Face shape", 16, 0), ("eyes", "Eyes", 24, 1), ("eye", "Eye color", 6, 11), ("skin", "Skin", 6, 9), ("brows", "Brows", 16, 2), ("hair", "Hair", 7, nil), ("tone", "Hair color", 7, 10)]

    /// The hair art for a hairstyle pick. A face from before hair types keeps its old style, except that long hair and the bob are for women.
    static func hairOf(_ d: [Int], _ sex: String) -> Int {
        if d.count < 15 { return (sex == "female" ? [2, 3, 3, 4, 4, 5] : [0, 1, 1, 2, 0, 2])[d[6]] }
        return (sex == "female" ? daughterHair : sonHair)[d[14]][d[6]]
    }
    /// What a face is drawn from: the name, plus the id for a second person with the same name.
    private func faceText(_ p: FaceRef) -> String {
        let n = p.name
        guard let id = p.id else { return n }
        let same = s.c.people.filter { $0.rel != "pet" && FaceRef($0).name == n }
        return same.count > 1 && same[0].id != id ? n + "|" + id : n
    }
    func ownDna(_ p: FaceRef) -> [Int] { var draw = FaceDraws(faceText(p)); return Game.dnaMax.map { draw($0) } }
    /// Male or female for someone known only by name.
    func sexOf(_ p: FaceRef) -> String {
        if !p.g.isEmpty { return p.g }
        let n = p.name, f = n.split(separator: " ").first.map(String.init) ?? n, N = W0["NAMES"]
        func has(_ L: JSON) -> Bool { L.array.contains { $0.string == f || n.hasPrefix($0.string + " ") } }
        for (m, w) in [(N[s.c.country]["m"], N[s.c.country]["f"])] + N.values.map({ ($0["m"], $0["f"]) }) + [(W0["MALE"], W0["FEMALE"]), (W0["NAMED_MEN"], W0["NAMED_WOMEN"])] {
            let a = has(m), b = has(w); if a != b { return a ? "male" : "female" }
        }
        var draw = FaceDraws(n + "|sex"); return draw(2) == 1 ? "male" : "female"
    }
    /// The background a name points to: the surname first, then the country the person lives in.
    private func lookOf(_ p: FaceRef, _ draw: inout FaceDraws) -> JSON {
        let n = p.name, here = p.country ?? s.c.country
        func ends(_ x: JSON) -> Bool { n.hasSuffix(" " + x.string) }
        let homes = W0["NAMES"].pairs.filter { $0.1["l"].array.contains(where: ends) }.map { $0.0 }
        let k = homes.isEmpty || homes.contains(here) ? here : homes[0], C = W0["COUNTRY_LOOKS"], L = C.has(k) ? C[k] : C["United States"], usual = L[0].strings, i = draw(usual.count)
        let special = L[1].pairs.first { $0.1.array.contains { ends($0) || n.hasPrefix($0.string + " ") } }?.0
        return W0["LOOKS_OF"][special ?? usual[i]]
    }
    /// The face of anyone who is not blood family: features from the name, coloring and hair from the background the name points to. An adopted child's surname says nothing, so theirs comes from the country.
    func cultureDna(_ p: FaceRef, adopted: Bool = false) -> [Int] {
        var out = ownDna(p), draw = FaceDraws(faceText(p) + "|look")
        let L = lookOf(adopted ? FaceRef(first: p.first, country: p.country) : p, &draw), skin = L["skin"].ints
        var n = draw(skin.reduce(0, +)), r = 0; while n >= skin[r] { n -= skin[r]; r += 1 }
        out[9] = Game.skinOrder[r]; out[10] = draw.any(L["hair"].ints); out[11] = draw.any(L["eye"].ints); out.append(draw.any(L["type"].ints))
        if L.has("eyes") { out[1] = draw.any(L["eyes"].ints) } else if out[1] == 2 { out[1] = 0 }
        return out
    }
    static func skinRank(_ d: [Int]) -> Int { skinOrder.firstIndex(of: d[9]) ?? 0 }
    static func hairType(_ d: [Int]) -> Int { d.count > 14 ? d[14] : skinRank(d) > 3 ? 2 : 1 }
    private static func darkPick(_ i: Int, _ v: Int) -> Bool { v != 2 && v != (i == 10 ? 6 : 4) }
    /// A child of a and b: features from either parent or new ones, a skin tone between theirs, hair and eye color and hair type from one of them. With one known parent, coloring follows that parent.
    func childDna(_ p: FaceRef, _ a: [Int], _ b: [Int]?) -> [Int] {
        var out = cultureDna(p), draw = FaceDraws(p.name + "|kin")
        let o = b ?? a
        for i in 0...5 { let r = draw(5); if r < 2 { out[i] = a[i] } else if r < 4, let b { out[i] = b[i] } }
        let lo = min(Game.skinRank(a), Game.skinRank(o)), hi = max(Game.skinRank(a), Game.skinRank(o)), r = (hi - lo) % 2 == 1 ? lo + (hi - lo - 1) / 2 + draw(2) : (lo + hi) / 2
        out[9] = Game.skinOrder[r]
        for i in [10, 11] { let (x, y) = draw(2) == 1 ? (a, o) : (o, a); out[i] = r > 2 && !Game.darkPick(i, x[i]) ? y[i] : x[i] }
        out[14] = Game.hairType(draw(2) == 1 ? a : o)
        return out
    }
    /// A parent worked out from their child k: the two parents split the child's features, and their skin tones sit evenly around the child's.
    func parentDna(_ p: FaceRef, _ kid: String, _ k: [Int], father: Bool) -> [Int] {
        var out = cultureDna(p), draw = FaceDraws(kid + "|parents")
        let me = father ? 1 : 0
        for i in [0, 1, 2, 3, 4, 5, 10, 11] where draw(2) == me { out[i] = k[i] }
        let r = Game.skinRank(k), gap = draw(4) == 0 && r > 0 && r < 5 ? (draw(2) == me ? 1 : -1) : 0
        out[9] = Game.skinOrder[r + gap]; out[14] = Game.hairType(k)
        for i in [10, 11] where r + gap > 2 && !Game.darkPick(i, out[i]) { out[i] = k[i] }
        return out
    }
    /// Gives a face to the player and everyone they know who has none yet: new people, and saves from before faces were saved.
    public func settleFaces() {
        let gone = s.tree?.last
        func played(_ p: Person) -> Bool { gone.map { ["mother", "father"].contains(p.rel) && FaceRef(p).name == "\($0.first) \($0.last)" } ?? false }
        if c.dna == nil { c.dna = ownDna(FaceRef(c)) }
        let me = c.dna!, myName = FaceRef(c).name, need = c.people.indices.filter { c.people[$0].dna == nil && c.people[$0].rel != "pet" }
        for i in need {
            let p = c.people[i]
            if p.rel == "mother" || p.rel == "father" { c.people[i].dna = parentDna(FaceRef(p), myName, me, father: p.rel == "father") }
            else if p.rel != "sibling" && p.rel != "child" { c.people[i].dna = cultureDna(FaceRef(p)) }
        }
        func par(_ father: Bool) -> [Int] { c.people.first { $0.rel == (father ? "father" : "mother") }?.dna ?? parentDna(FaceRef(first: myName + (father ? "|father" : "|mother")), myName, me, father: father) }
        let other = c.people.first { $0.rel == "spouse" && $0.alive } ?? c.people.first { ["partner", "spouse"].contains($0.rel) }
        for i in need {
            let p = c.people[i]
            if p.rel == "sibling" { c.people[i].dna = childDna(FaceRef(p), par(false), par(true)) }
            else if p.rel == "child" { c.people[i].dna = wasAdopted(p) ? cultureDna(FaceRef(p), adopted: true) : childDna(FaceRef(p), me, other?.dna) }
        }
        func fill(_ L: inout [Person]?) { for i in (L ?? []).indices where L![i].dna == nil { L![i].dna = cultureDna(FaceRef(L![i])) } }
        fill(&c.ed.mates); fill(&c.ed.staff); if c.job != nil { fill(&c.job!.team) }
        for i in c.props.indices { if let t = c.props[i].tn, t.p.dna == nil { c.props[i].tn!.p.dna = cultureDna(FaceRef(t.p)) } }
        for i in (c.prison?.inmates ?? []).indices { let m = c.prison!.inmates![i]; if m.dna == nil { c.prison!.inmates![i].dna = cultureDna(FaceRef(m)) } }
        for (k, m) in c.staff ?? [:] where m.dna == nil { c.staff![k]!.dna = cultureDna(FaceRef(first: m.name)) }
        if let m = c.pm, m.dna == nil { c.pm!.dna = cultureDna(FaceRef(first: m.name)) }
        if let line = s.tree, gone?.dna == nil {
            var kid = (myName, me)
            for i in line.indices.reversed() {
                if line[i].dna != nil { break }
                let ref = FaceRef(first: line[i].first, last: line[i].last, g: line[i].g, country: line[i].country)
                let d = (i == line.count - 1 ? c.people.first(where: played)?.dna : nil) ?? parentDna(ref, kid.0, kid.1, father: line[i].g == "male")
                s.tree![i].dna = d; kid = (ref.name, d)
            }
        }
    }
    /// The player's own face picks go into the dna before the family is worked out from it, so everyone matches the chosen face.
    public func lookDna(_ p: FaceRef, _ look: [String: Int]?) -> [Int] {
        var out = cultureDna(p)
        for l in Game.looks { if let slot = l.slot, let v = look?[l.key] { out[slot] = v } }
        return out
    }
    /// Older saves only say in the life story that a child was adopted.
    private func wasAdopted(_ p: Person) -> Bool {
        let said = ["You adopted \(p.first),", "adopted a baby son, \(p.first)!", "adopted a baby daughter, \(p.first)!"]
        return s.log.contains { $0.e.contains { e in said.contains { e.text.contains($0) } } }
    }
    var myDna: [Int] { if c.dna == nil { settleFaces() }; return c.dna! }
    /// The saved face of someone in your life.
    func dnaOf(_ p: Person?) -> [Int]? {
        guard let p else { return nil }
        if p.dna == nil { settleFaces() }
        return p.dna ?? person(p.id)?.dna
    }

    /// Everything needed to draw a face. `dna` nil: someone known only by name, or a life kept before faces were saved (`kept`), which keeps the face it had.
    public func faceModel(_ p: FaceRef, age: Int, dna: [Int]?, look: [String: Int]? = nil, kept: Bool = false) -> FaceModel {
        let key = "\(p.name)|\(p.g)|\(p.id ?? "")|\(p.country ?? s.c.country)|\(kept)"
        let f: (dna: [Int], sex: String)
        if let dna, !p.g.isEmpty { f = (dna, p.g) } else if let hit = faceCache[key] { f = (dna ?? hit.0, hit.1) } else {
            let made = (dna ?? (kept ? ownDna(p) : cultureDna(p)), sexOf(p))
            if faceCache.count >= 200 { faceCache = [:] }
            faceCache[key] = made; f = made
        }
        let d = f.dna, hair = look?["hair"] ?? Game.hairOf(d, f.sex)
        var m = FaceModel(face: d[0], eyes: d[1], brows: d[2], ears: d[3], nose: d[4], mouth: d[5], hair: age < 2 ? [10, 7, 9, 10, 8, 9, 6][hair] : hair, shirt: d[7], skin: d[9], tone: d[10], eye: d[11], cloth: d[12])
        m.beard = d[8] == 0 && f.sex == "male" && age >= 18
        m.gray = min(1, max(0, Double(age - 34 - d[13]) / 32)); m.babyScale = age < 1 ? 0.78 : 1; m.young = age < 3 ? 2 : age < 13 ? 1 : 0
        return m
    }
}

// MARK: - Faces on prompts
extension Game {
    /// Everyone who can turn up by name in a prompt.
    var facePool: [Person] {
        func named(_ n: String, _ d: [Int]?) -> Person { Person(id: "", first: n, last: "", g: "", rel: "", age: 30, close: 0, dna: d) }
        var L = c.people
        L += c.ed.mates ?? []; L += c.ed.staff ?? []; L += c.job?.team ?? []; L += c.props.compactMap { $0.tn?.p }
        for m in c.prison?.inmates ?? [] { L.append(Person(id: m.id, first: m.first, last: m.last ?? "", g: "male", rel: "inmate", age: m.age, close: m.close, dna: m.dna)) }
        for (_, m) in (c.staff ?? [:]).sorted(by: { $0.key < $1.key }) { L.append(named(m.name, m.dna)) }
        if let m = c.pm { L.append(named(m.name, m.dna)) }
        for m in c.pmc?.list ?? [] { L.append(named(m.name, nil)) }
        return L
    }
    private static let femaleRoles: Set<String> = ["waitress", "girl", "woman", "sister", "aunt", "grandmother"], maleRoles: Set<String> = ["waiter", "boy", "man", "brother", "uncle", "grandfather"], kidRoles: Set<String> = ["boy", "girl", "kid", "child"]
    /// The people a prompt is about: those it names, then your parents, boss or partner, then an unnamed neighbor or stranger. Web twin: `promptPeople` in web/src/ui.js.
    public func promptPeople(_ words: String, who: String? = nil, ids: [String] = [], names: [String] = [], guess: Bool = true) -> [Person] {
        let pool = facePool.filter { $0.rel != "pet" }
        var out: [Person] = []
        func add(_ p: Person?) { if let p, p.rel != "pet", !out.contains(where: { FaceRef($0).name == FaceRef(p).name }) { out.append(p) } }
        func named(_ n: String, _ age: Int = 30) { add(pool.first { FaceRef($0).name == n } ?? Person(id: "", first: n, last: "", g: "", rel: "", age: age, close: 0)) }
        for id in ids { add(pool.first { $0.id == id }) }
        if let who, !who.isEmpty, out.isEmpty, !c.people.contains(where: { $0.rel == "pet" && FaceRef($0).name == who }) { named(who) }
        for n in names where !n.isEmpty { named(n) }
        for p in pool where (!p.last.isEmpty || p.rel.isEmpty) && words.contains(FaceRef(p).name) { add(p) }
        if out.isEmpty, who == nil {
            let tokens = Set(words.split { !($0.isLetter || "'’-".contains($0)) }.map(String.init))
            for p in pool where p.first.count >= 2 && tokens.contains(p.first) && pool.filter({ $0.first == p.first }).count == 1 { add(p) }
        }
        for x in T("CASTING")["agent"].array where words.contains(x[0].string) { named(x[0].string, x[5].int) }
        func said(_ re: String) -> Range<String.Index>? { words.range(of: "(?i)" + re, options: .regularExpression) }
        // "Older than your parents" about a soda isn't about your parents: `guess` is off for company prompts.
        if out.isEmpty, guess {
            if said(#"\b(?:your (?:mom|mother|parents)|both parents)\b"#) != nil { add(pool.first { $0.rel == "mother" && $0.alive }) }
            if said(#"\b(?:your (?:dad|father|parents)|both parents)\b"#) != nil { add(pool.first { $0.rel == "father" && $0.alive }) }
            if said(#"\byour boss\b"#) != nil { add(pool.first { $0.rel == "boss" && $0.alive }) }
            if said(#"\byour (?:partner|spouse|wife|husband|girlfriend|boyfriend)\b"#) != nil { add(partner) }
        }
        if out.isEmpty, guess, let r = said(#"\b(?:a|an|the|your) (?:\w+ ){0,2}(neighbor|neighbour|stranger|classmate|teacher|professor|coach|doctor|nurse|friend|coworker|colleague|supervisor|boss|landlord|tenant|applicant|pilot|manager|agent|director|producer|co-star|reporter|journalist|photographer|fan|officer|cop|judge|lawyer|guard|inmate|thief|mugger|bully|barista|waiter|waitress|boy|girl|kid|man|woman|baby|child|cousin|brother|sister|uncle|aunt|grandmother|grandfather)\b"#) {
            let role = words[r].split(separator: " ").last.map { $0.lowercased() } ?? ""
            add(Person(id: "", first: [c.first, c.last, "\(c.age)", words, role].joined(separator: "|"), last: "", g: Game.femaleRoles.contains(role) ? "female" : Game.maleRoles.contains(role) ? "male" : "", rel: "", age: role == "baby" ? 0 : Game.kidRoles.contains(role) ? 8 : role == "classmate" ? c.age : 30, close: 0))
        }
        return out
    }
}
