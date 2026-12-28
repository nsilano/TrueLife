import Foundation

let TIRED = "You're too tired. Age up to recharge your energy."

extension Game {
    func R(_ m: String, modal: Modal? = nil, title: String? = nil, tone: String? = nil) -> Result {
        Result(m: m, ok: true, modal: modal, title: title, tone: tone)
    }
    func NO(_ m: String) -> Result { .no(m) }

    public func statChanges(_ before: Character, oldFame: Int? = nil) -> [ModalBar] {
        let a = c; var L: [ModalBar] = []
        func add(_ label: String, _ x: Int?, _ y: Int?, _ inv: Bool = false) {
            guard let x, let y, x != y else { return }
            L.append(ModalBar(label: label, value: y, delta: y - x, inverted: inv))
        }
        for k in ["health", "mood", "smarts", "charm"] { add(Fmt.cap(k), before.st[k], a.st[k]) }
        add("Fitness", before.fit, a.fit); add("Stress", before.stress, a.stress, true)
        add("Karma", before.karma, a.karma); add("Fame", oldFame, fame)
        add("Grades", before.ed.grades, a.ed.grades)
        if before.job?.id == a.job?.id { add("Job performance", before.job?.perf, a.job?.perf) }
        for k in a.skills.keys.sorted() { add(Fmt.cap(k) + " skill", before.skills[k] ?? 0, a.skills[k]) }
        for k in Addictions.keys { add(Fmt.cap(k) + " addiction", before.addict[k], a.addict[k], true) }
        for k in (a.traits ?? [:]).keys.sorted() { add(Fmt.cap(k), before.traits?[k] ?? 50, a.traits?[k], k == "temper") }
        add("Acting skill", before.actor?.skill ?? 0, a.actor?.skill ?? 0)
        add("Fighting skill", before.fight.skill, a.fight.skill)
        if let x = before.actor?.show, let y = a.actor?.show, x.title == y.title { add("Performance", x.perf, y.perf); add("Popularity", x.pop, y.pop) }
        if let x = before.actor?.film, let y = a.actor?.film, x.title == y.title { add("Performance", x.perf, y.perf); add("Popularity", x.pop, y.pop) }
        add("Behavior", before.prison?.behave, a.prison?.behave); add("Respect", before.prison?.respect, a.prison?.respect)
        func people(_ c: Character) -> [Person] {
            var p = c.people; p += c.job?.team ?? []; p += c.ed.mates ?? []; p += c.ed.staff ?? []; p += c.props.compactMap { $0.tn?.p }; return p
        }
        let prev = Dictionary(people(before).map { ($0.id, $0) }, uniquingKeysWith: { first, _ in first })
        var seen = Set<String>(), bonds: [(Person, Person)] = []
        for p in people(a) where seen.insert(p.id).inserted {
            if let q = prev[p.id] {
                if q.close != p.close { bonds.append((p, q)) }
                if p.rel == "pet" { add("Pet health", q.hl, p.hl); add("Pet happiness", q.hp, p.hp); add("Pet smarts", q.sm, p.sm); add("Pet craziness", q.cz, p.cz, true) }
            }
        }
        for (p, q) in bonds { add(bonds.count == 1 ? "Relationship" : p.first + " bond", q.close, p.close) }
        if before.home.addr == a.home.addr && before.home.type == a.home.type { add("Home condition", before.home.cond, a.home.cond) }
        if before.car?.id == a.car?.id && before.car?.name == a.car?.name { add("Car condition", before.car?.cond, a.car?.cond) }
        for p in a.props {
            if let addr = p.addr, let q = before.props.first(where: { $0.addr == addr }) {
                add("Property condition", q.cond, p.cond); add("Tenant satisfaction", q.tn?.sat, p.tn?.sat)
            }
        }
        for p in a.prison?.inmates ?? [] {
            if let q = before.prison?.inmates?.first(where: { $0.id == p.id }) { add(p.nick + " bond", q.close, p.close) }
        }
        return L.enumerated().sorted { x, y in
            let dx = abs(x.element.delta), dy = abs(y.element.delta); return dx != dy ? dx > dy : x.offset < y.offset
        }.map { $0.element }
    }

    func attachStatChanges(_ modal: inout Modal, _ changes: [ModalBar]) {
        var left = changes
        for i in modal.meters.indices {
            let m = modal.meters[i]
            if let j = left.firstIndex(where: { $0.value == m.value && ($0.label == m.label || (m.label == "Their Appreciation" && $0.label == "Relationship")) }) {
                let b = left.remove(at: j)
                if m.delta == nil { modal.meters[i].delta = b.delta; modal.meters[i].inverted = b.inverted }
            }
        }
        let used = Set(modal.bars.map { $0.label })
        modal.bars = Array((modal.bars + left.filter { !used.contains($0.label) }).prefix(5))
    }

    func outcomeModal(_ r: Result, _ before: Character, _ kicker: String?, changes: [ModalBar]? = nil) -> Modal {
        let a = c, L = changes ?? statChanges(before)
        let score = L.reduce(0) { $0 + ($1.inverted ? -$1.delta : $1.delta) }
        let m = a.money - before.money
        let tone = score > 1 ? "yes" : score < -1 ? "no" : ""
        let base = L.filter { ["Health","Mood","Smarts","Charm","Fitness","Stress"].contains($0.label) }.reduce(0) { $0 + ($1.inverted ? -$1.delta : $1.delta) }
        let pos = ["Pure gains", "Nice work!", "That felt good", "Time well spent", "Feeling great"], neg = ["Ouch", "That stung", "Not your day", "Rough one"]
        return Modal(kicker: kicker, title: base > 1 ? pickS(pos) : base < -1 ? pickS(neg) : tone == "yes" ? "Progress" : tone == "no" ? "Setback" : (kicker ?? "Done"), body: r.m, tone: tone, bars: Array(L.prefix(5)), money: m)
    }

    /// Runs one player action (energy is gone; yearly soft limits live in `yrLimit`): logs the result and builds its popup.
    public func act(_ energy: Int, _ fn: () -> Result) -> Result {
        if !c.alive { return NO("You're no longer with us.") }
        if s.pending != nil { return NO("Decide on the event first.") }
        let before = c, oldFame = fame
        actionDepth += 1
        var r = fn()
        actionDepth -= 1
        if r.ok {
            if actionDepth == 0 { fameMood(oldFame) }
            write(r.m, diff(before, c)); s.peak = max(s.peak, c.money)
            let changes = statChanges(before, oldFame: oldFame)
            if r.modal == nil && !quiet {
                var m = outcomeModal(r, before, kick, changes: changes)
                if let t = r.title { m.title = t }
                if let t = r.tone { m.tone = t }
                r.modal = m
            } else if var m = r.modal { attachStatChanges(&m, changes); r.modal = m }
        }
        return r
    }

    // MARK: Yearly soft limits
    /// Promotions and raises get their own prompt: new title, old and new salary, and the percentage raise.
    func payModal(_ kind: String, _ j: Job, _ oldTitle: String, _ oldSalary: Int) -> Modal {
        let pct = jsRound((Double(j.salary) / Double(oldSalary) - 1) * 100)
        if kind == "raise" {
            return Modal(kicker: "Raise", title: "Raise approved!", body: "Your title: \(jobTitle(j))\n\nSalary: \(Fmt.money(oldSalary)) → \(Fmt.money(j.salary)) a year\nRaise: +\(pct)%", tone: "yes", bars: [], money: 0, art: "cash")
        }
        return Modal(kicker: "Promotion", title: "You were promoted!", body: "New title: \(jobTitle(j))\nPrevious title: \(oldTitle)\nEmployer: \(j.emp)\n\nSalary: \(Fmt.money(oldSalary)) → \(Fmt.money(j.salary)) a year\nRaise: +\(pct)%", tone: "yes", bars: [], money: 0, art: "medal")
    }
    func yrCount(_ k: String) -> Int { c.yr.uses?[k] ?? 0 }
    func yrBump(_ k: String) { var u = c.yr.uses ?? [:]; u[k, default: 0] += 1; c.yr.uses = u }
    func yrLimit(_ k: String, _ max: Int, _ what: String) -> Result? {
        yrCount(k) >= max ? NO(max == 1 ? "You've already \(what) this year. Try again next year." : "You've \(what) enough this year. Try again next year.") : nil
    }

    // MARK: Body & mind
    func gym() -> Result {
        let a = c.age
        let risk = 0.02 + (a > 50 ? 0.03 : 0) + (c.fit < 30 ? 0.02 : 0)
        if ch(risk) {
            let id = a < 40 ? pickS(["broken_arm", "broken_leg"]) : "back_pain"
            if !hasCond(id) { c.conds.append(id); add("health", -4); return R(a < 13 ? "You fell off the monkey bars and got hurt." : "You pushed too hard working out and hurt yourself.") }
        }
        let gain = c.fit < 40 ? ri(3, 6) : c.fit < 70 ? ri(2, 4) : ri(1, 2)
        add("fitness", gain); add("health", ri(1, 3)); glow(2); calm(4)
        return R(pickS(a < 13 ? ["You ran around outside until the streetlights came on.", "You climbed every tree in the park.", "You raced the neighborhood kids on your bike."] : a < 60 ? ["You crushed a workout at the gym.", "You lifted weights and felt strong.", "You tried a spin class and survived."] : ["You took a brisk walk around the block.", "You went to a gentle aqua aerobics class."]))
    }
    func run() -> Result {
        if c.st.health < 30 { return NO("You're not well enough to go running.") }
        add("fitness", ri(2, 4)); calm(6); glow(1)
        if c.habits.smoke && ch(0.5) { add("health", -1); return R("You went for a run and spent half of it coughing. The cigarettes aren't helping.") }
        return R(pickS(["You went for a long run at sunrise.", "You ran five miles without stopping.", "You jogged around the park listening to podcasts."]))
    }
    func meditate() -> Result {
        calm(ri(10, 16)); glow(2); add("mood", ri(1, 3))
        return R(pickS(c.age < 13 ? ["You lay in the grass and watched the clouds go by.", "You took slow, deep breaths until your body felt calm.", "You curled up in a quiet corner with a blanket."] : ["You meditated for an hour and felt your shoulders drop.", "You went to a yoga class and stretched out the stress.", "You sat quietly by the water and cleared your head."]))
    }
    func rest() -> Result {
        if c.yr.rested { return NO("You've already taken it easy this year.") }
        c.yr.rested = true; calm(6); add("mood", ri(1, 3))
        return R("You took a lazy weekend off. No plans, no alarms.")
    }
    func doctor() -> Result {
        if c.age >= 18 { let cost = Pr.hx(ri(150, 300)); if c.money < cost { return NO("You can't afford a doctor visit (about \(Fmt.money(Pr.hx(300)))).") }; c.money -= cost }
        add("health", ri(2, 5)); var cured: [String] = [], still: [String] = []
        c.conds = c.conds.filter { id in
            let k = T("CONDS")[id]
            if ch(k["dc"].double) { cured.append(k["name"].string.lowercased()); return false }
            still.append(k["name"].string.lowercased()); return true
        }
        var m = c.age < 18 ? "You went to the doctor." : "You saw a doctor."
        if !cured.isEmpty { m += " They treated your \(Fmt.list(cured))." }
        if !still.isEmpty { m += " Your \(Fmt.list(still)) didn't respond to treatment." }
        if cured.isEmpty && still.isEmpty {
            var warn: [String] = []
            if c.habits.smoke { warn.append("quit smoking") }
            if c.habits.diet == "junk" { warn.append("eat better") }
            if c.habits.exercise == "none" && c.age >= 18 { warn.append("exercise more") }
            if c.habits.drink == "heavy" { warn.append("cut back on drinking") }
            if c.stress > 60 { warn.append("reduce your stress") }
            m += warn.isEmpty ? " Clean bill of health!" : " Clean bill of health for now, but they told you to \(Fmt.list(warn))."
        }
        return R(m)
    }
    func specialist() -> Result {
        let cost = Pr.hx(1200)
        if c.age >= 18 && c.money < cost { return NO("A specialist visit costs \(Fmt.money(Pr.hx(1200))).") }
        if c.age >= 18 { c.money -= cost }
        add("health", ri(3, 6)); var cured: [String] = [], still: [String] = []
        c.conds = c.conds.filter { id in
            let k = T("CONDS")[id]; let dc = k["dc"].double
            if (ch(min(0.95, dc + 0.3)) && dc > 0) || ch(dc) { cured.append(k["name"].string.lowercased()); return false }
            still.append(k["name"].string.lowercased()); return true
        }
        var m = "You saw a specialist."
        if !cured.isEmpty { m += " They treated your \(Fmt.list(cured))." }
        if !still.isEmpty { m += " Your \(Fmt.list(still)) is beyond what anyone can fix right now." }
        if cured.isEmpty && still.isEmpty { m += " They found nothing wrong." }
        return R(m)
    }
    func therapy() -> Result {
        let cost = c.age < 18 ? 0 : Pr.hx(150)
        if c.money < cost { return NO("A therapy session costs \(Fmt.money(Pr.hx(150))).") }
        c.money -= cost; calm(12); add("mood", ri(3, 7))
        var m = c.age < 18 ? "You talked things through with the school counselor." : "You spent an hour with a therapist."
        for id in ["depression", "anxiety"] where hasCond(id) && ch(0.25) {
            c.conds.removeAll { $0 == id }; m += " Your \(T("CONDS")[id]["name"].string.lowercased()) is finally lifting."
        }
        if c.addict.alcohol > 40 || c.addict.gambling > 40 { m += " You talked about your habits." }
        return R(m)
    }
    func rehabFor(_ k: String) -> Result {
        guard Addictions.keys.contains(k), c.addict[k] >= 20 else { return NO("You don't need rehab for that.") }
        if c.age >= 18 && c.money < Pr.hx(6000) { return NO("Rehab costs \(Fmt.money(Pr.hx(6000))).") }
        if c.age >= 18 { c.money -= Pr.hx(6000) }
        let name = ["nicotine": "smoking", "alcohol": "drinking", "gambling": "gambling"][k]!
        if ch(0.78 - Double(c.addict[k]) / 300) {
            c.addict[k] = 10
            if k == "nicotine" { c.habits.smoke = false }
            if k == "alcohol" { c.habits.drink = "none" }
            add("health", 5); glow(5)
            return R("You completed rehab for \(name). You feel like a new person.")
        }
        c.addict[k] = max(0, c.addict[k] - 15)
        return R("You went to rehab for \(name), but checked yourself out early.")
    }
    func journal() -> Result {
        calm(8); add("mood", ri(1, 3)); let up = writeGain(2)
        return R(pickS(["You wrote in your journal until your hand cramped.", "You wrote down everything on your mind and felt lighter.", "You looked back at old entries and laughed at yourself."]) + up)
    }
    func study() -> Result {
        let a = c.age; learn(Double(ri(1, 2))); add("smarts", ri(0, 2))
        let sch = inSchool || inCollege; if sch { c.ed.grades = clamp(c.ed.grades + ri(2, 6)) }
        return R(pickS(a < 7 ? ["You looked through a big picture book and named every animal.", "You practiced writing your own name.", "You counted all the way to twenty."] : a < 13 ? ["You read a whole chapter book by yourself.", "You practiced your times tables.", "You read about dinosaurs for hours."] : sch ? ["You hit the books hard.", "You studied at the library until closing.", "You made flashcards for everything."] : ["You took an online course.", "You read a thick book on history.", "You learned some basics of a new language."]))
    }

    // MARK: Fun
    func goOut() -> Result {
        let a = c.age
        if a >= 18 { let cost = Pr.px(ri(40, 120)); if c.money < cost { return NO("You can't afford a night out right now.") }; c.money -= cost }
        add("mood", ri(3, 6)); glow(2); calm(3)
        if ch(0.25), let f = addFriend() {
            return R(a < 13 ? "You played tag at the park and made a new friend, \(f.first)." : "You went out and hit it off with \(f.first). New friend!")
        }
        return R(pickS(a < 13 ? ["You built a pillow fort with the kids next door.", "You had a water balloon fight."] : a < 18 ? ["You hung out at the mall with friends.", "You went to a movie with friends."] : ["You went out dancing.", "You tried a new restaurant downtown.", "You went to a trivia night and lost spectacularly."]))
    }
    func party() -> Result {
        let a = c.age
        if a >= 18 { if c.money < Pr.px(60) { return NO("You can't afford to party right now.") }; c.money -= ri(30, 60) }
        add("mood", ri(5, 9)); glow(3)
        let drinks = c.habits.drink != "none" || (a >= 15 && ch(0.5))
        if drinks && a >= 13 { c.addict.alcohol = clamp(c.addict.alcohol + 3) }
        if a < drinkAge && drinks && ch(0.12) { parents.forEach { closer($0.id, -10) }; return R("You went to a wild party and got caught drinking underage (the legal age in \(c.country) is \(drinkAge)). Your parents were furious.") }
        if drinks && ch(0.1) { add("health", -3); return R("You partied way too hard. The hangover lasted two days.") }
        if partner == nil && a >= 15 && ch(0.12 + Double(c.st.charm) / 400) {
            let p = mkPartner(nil); c.people.append(p); return R("You met \(p.first) at a party and started dating!")
        }
        return R(pickS(["You partied until sunrise.", "You danced on a table at a house party.", "You went to a rooftop party and watched the city lights."]))
    }
    func movies(_ kindIn: String = "") -> Result {
        let M = T("MOVIES")[kindIn.isEmpty ? "comedy" : kindIn]; if M.isNull { return NO("Pick a movie.") }
        if c.age >= 18 && c.money < Pr.px(20) { return NO("You can't afford a movie ticket.") }
        if c.age >= 18 { c.money -= Pr.px(15) }
        add("mood", M["mood"].int); calm(M["calm"].int)
        if M["charm"].int > 0 { add("charm", M["charm"].int) }
        if M["learn"].int > 0 { learn(Double(M["learn"].int)) }
        return R(M["text"].string)
    }
    func concert() -> Result {
        if c.money < Pr.px(80) { return NO("Concert tickets cost \(Fmt.money(Pr.px(80))).") }
        c.money -= Pr.px(80); add("mood", ri(5, 8)); glow(3); calm(5)
        return R(pickS(["You screamed every lyric at a sold-out concert.", "You saw your favorite band live and lost your voice.", "You went to an outdoor music festival."]))
    }
    func volunteer() -> Result {
        add("karma", ri(4, 8)); add("mood", ri(2, 4)); glow(2); if ch(0.3) { add("charm", 1) }
        return R(pickS(["You volunteered at a soup kitchen.", "You spent a weekend cleaning up the beach.", c.age < 16 ? "You packed food boxes for families in need." : "You helped build a house for a family in need.", "You read to kids at the library."]))
    }
    func hobby(_ k: String) -> Result {
        let H = T("HOBBIES")[k]; if H.isNull { return NO("Pick a hobby.") }
        let skill = c.skills[k] ?? 0
        let talent: Double = k == "coding" || k == "writing" ? Double(c.st.smarts) : k == "sports" ? Double(c.fit) : k == "music" ? Double(c.st.smarts + c.st.charm) / 2 : 60
        let own = k == "music" && c.items.contains(where: { $0.instr == true }) ? 2 : 0
        let gain = max(2, jsRound(4 + talent / 15 - Double(skill) / 20 + Double(ri(-1, 2)))) + own
        if k == "writing" { writeGain(gain) } else { learnTo(&c.skills[k, default: 0], gain) }
        add("mood", H["mood"].intOpt ?? 1); calm(5)
        if H["charm"].int > 0 && ch(0.4) { add("charm", H["charm"].int) }
        if H["learn"].int > 0 { learn(Double(H["learn"].int)) }
        if H["fitness"].int > 0 { add("fitness", H["fitness"].int) }
        if H["health"].int > 0 { add("health", H["health"].int) }
        var m = pickS(H["lines"].strings); let sk = c.skills[k]!
        if sk >= 80 && ch(0.2) { m += " People say you're genuinely gifted at \(H["name"].string.lowercased())." }
        let name = H["name"].string
        if sk > skill { return R(m + " (\(name) skill +\(sk - skill), now \(sk))") }
        return R(m + (sk >= 100 || k == "writing" && writeRoom == 0 ? "" : " " + Game.learnNone) + " (\(name) skill \(sk))")
    }
    /// Private jet option on vacations: an owned jet your hired pilot is certified for. Tier key is "jet<garage index>".
    public var jetTrips: [(g: GarageItem, i: Int)] {
        guard employee("pilot") != nil else { return [] }
        return c.garage.enumerated().filter { $0.element.kind == "plane" && $0.element.cls == "Jet" && pilotCertified($0.element.name) }.map { (g: $0.element, i: $0.offset) }
    }
    func jetTier(_ kind: String, _ tier: String) -> (g: GarageItem, fuel: Int, fee: Int)? {
        guard kind == "vacation", tier.hasPrefix("jet"), let x = jetTrips.first(where: { "jet\($0.i)" == tier }) else { return nil }
        return (x.g, max(50, jsRound(Double(x.g.value) * 0.002)), staffFee("pilot", x.g))
    }
    struct TripDest { var name = "", short = "", base = 0.0, mood = 0.0, stress = 0.0, learn = 0, charm = 0, fitness = 0, risk: Double? = nil, cond = "", hurt = "", texts: [String] = [], km = 0, legacy = false }
    /// Vacation destinations come from the DEST bank; cost scales with distance from home (lodging by level and class + flight by distance and class).
    func geoHome() -> (Double, Double) {
        if let d = T("DEST").array.first(where: { $0[1].string.components(separatedBy: ",")[0] == c.city }) { return (d[2].double, d[3].double) }
        let g = T("HOMEGEO")[c.country]; return g.isNull ? (40, -90) : (g[0].double, g[1].double)
    }
    func kmBetween(_ a: (Double, Double), _ b: (Double, Double)) -> Int {
        let r = Double.pi / 180, dl = (b.0 - a.0) * r, dn = (b.1 - a.1) * r
        let x = pow(sin(dl / 2), 2) + cos(a.0 * r) * cos(b.0 * r) * pow(sin(dn / 2), 2)
        return jsRound(12742 * asin(sqrt(x)))
    }
    func destOf(_ key: String) -> TripDest? {
        if let d = T("DEST").array.first(where: { $0[0].string == key }) {
            let T0 = T("DEST_TYPES")[d[4].string], n = d[1].string.components(separatedBy: ",")[0]
            var o = TripDest(); o.name = d[1].string; o.short = n; o.base = Double(T("LODGE")[d[5].int].int)
            o.mood = T0["mood"].double; o.stress = T0["stress"].double; o.learn = T0["learn"].int; o.charm = T0["charm"].int; o.fitness = T0["fitness"].int
            o.risk = T0["risk"].doubleOpt; o.cond = T0["cond"].string; o.hurt = T0["hurt"].string.replacingOccurrences(of: "{n}", with: n)
            o.texts = T0["texts"].strings; o.km = kmBetween(geoHome(), (d[2].double, d[3].double)); return o
        }
        let O = T("TRIPS")["vacation"]["opts"][key]; if O.isNull { return nil }
        var o = TripDest(); o.name = O["name"].string; o.base = O["base"].double; o.mood = O["mood"].double; o.stress = O["stress"].double
        o.learn = O["learn"].int; o.charm = O["charm"].int; o.fitness = O["fitness"].int; o.risk = O["risk"].doubleOpt; o.cond = O["cond"].string; o.hurt = O["hurt"].string
        o.texts = [O["text"].string]; o.km = 4000; o.legacy = true; return o
    }
    func tripOpt(_ kind: String, _ opt: String) -> TripDest? {
        if kind == "vacation" { return destOf(opt) }
        let O = T("TRIPS")[kind]["opts"][opt]; if O.isNull { return nil }
        var o = TripDest(); o.name = O["name"].string; o.base = O["base"].double; o.mood = O["mood"].double; o.stress = O["stress"].double
        o.learn = O["learn"].int; o.charm = O["charm"].int; o.fitness = O["fitness"].int; o.risk = O["risk"].doubleOpt; o.cond = O["cond"].string; o.hurt = O["hurt"].string; o.texts = [O["text"].string]; return o
    }
    /// A handful of options each time the menu opens: up to two near home, the rest from anywhere.
    public func tripSample(_ n: Int = 8) -> [String] {
        let h = geoHome(), home = c.city
        let pool = T("DEST").array.filter { $0[1].string.components(separatedBy: ",")[0] != home }
        func km(_ d: JSON) -> Int { kmBetween(h, (d[2].double, d[3].double)) }
        let near = Array(shuffled(pool.filter { km($0) < 2500 }).prefix(2)), nearKeys = Set(near.map { $0[0].string })
        let rest = Array(shuffled(pool.filter { !nearKeys.contains($0[0].string) }).prefix(n - near.count))
        return (near + rest).sorted { $0[1].string < $1[1].string }.map { $0[0].string }
    }
    public func tripName(_ kind: String, _ opt: String) -> String { tripOpt(kind, opt)?.name ?? opt }
    public func tripKm(_ kind: String, _ opt: String) -> Int { kind == "vacation" ? (destOf(opt)?.km ?? 0) : 0 }
    func tripCost(_ kind: String, _ opt: String, _ tier: String) -> Int {
        let K = T("TRIPS")[kind], X = K["tiers"][tier], J = jetTier(kind, tier)
        guard let O = tripOpt(kind, opt), J != nil || !X.isNull else { return 0 }
        if kind != "vacation" { return jsRound(O.base * X["mult"].double / 10) * 10 }
        let km = Double(O.km)
        if let J = J { let fuel = Double(J.fuel) * max(0.5, km / 2000), fee = Double(J.fee) * max(1, km / 4000); return jsRound(O.base * 2.2 / 10) * 10 + jsRound(2 * (fuel + fee)) }
        let fm = X["fm"].doubleOpt ?? 1
        return jsRound((O.base * X["mult"].double + (O.legacy ? 0 : (60 + km * 0.14) * fm)) / 10) * 10
    }
    /// `arg` is "kind|option|tier", e.g. "cruise|med|suite".
    func vacation(_ arg: String) -> Result {
        let p = arg.split(separator: "|", omittingEmptySubsequences: false).map(String.init)
        guard p.count == 3 else { return NO("Pick a trip.") }
        let K = T("TRIPS")[p[0]], X = K["tiers"][p[2]], J = jetTier(p[0], p[2])
        guard let O = tripOpt(p[0], p[1]), !(X.isNull && J == nil) else { return NO("Pick a trip.") }
        if c.age < 18 { return NO("You'll need to be 18 to plan your own trips.") }
        let cost = tripCost(p[0], p[1], p[2])
        if let J { let km = Double(O.km), fuel = Double(J.fuel) * max(0.5, km / 2000), fee = Double(J.fee) * max(1, km / 4000), transport = jsRound(2 * (fuel + fee)); if let stop = staffTripStop("pilot",transport) { return NO(stop) } }
        if c.money < cost { return NO("This trip costs \(Fmt.money(cost)).") }
        if let e = yrLimit("trip", 2, "gone on enough trips") { return e }
        yrBump("trip")
        c.money -= cost
        let q = J != nil ? 1.6 : X["q"].double
        var jt = ""
        if J != nil, var crew = employee("pilot") { crew.trips += 1; c.staff?["pilot"] = crew; jt = "\(crew.name) flew you there in your \(J!.g.name). " }
        add("mood", jsRound(O.mood * q)); calm(jsRound(O.stress * q)); glow(5)
        if O.charm > 0 { add("charm", O.charm) }
        if O.learn > 0 { learn(Double(O.learn)) }
        if O.fitness > 0 { add("fitness", O.fitness) }
        if let risk = O.risk, ch(risk) {
            if !hasCond(O.cond) { c.conds.append(O.cond) }
            return R(jt + O.hurt)
        }
        let tx = pickS(O.texts).replacingOccurrences(of: "{n}", with: O.short)
        if partner == nil && ch(0.1) {
            let pp = mkPartner(nil); c.people.append(pp)
            return R(jt + tx + " You also met \(pp.first) and started a long-distance romance.")
        }
        return R(jt + tx)
    }
    /// Lottery: one play a year. Opens a prompt to buy 1 ticket or 10.
    func lottery() -> Result {
        if let g = gambleStop(true) { return NO(g) }
        if c.yr.lottery >= 1 { return NO("You already played the lottery this year.") }
        let t = Pr.px(10)
        if c.money < t { return NO("A ticket costs \(Fmt.money(t)).") }
        var info = PurchaseInfo(sid: "lotto", lid: "", icon: "dice", title: "Lottery Tickets", cat: "Lottery",
                                desc: "You can play once a year. One ticket costs \(Fmt.money(t)). Ten tickets give you more chances.")
        info.noClose = true
        info.rows = [("Ticket", Fmt.money(t)), ("Your money", Fmt.money(c.money))]
        info.buttons = [("Buy 1 ticket · \(Fmt.money(t))", "1")]
        if c.money >= t * 10 { info.buttons.append(("Buy 10 tickets · \(Fmt.money(t * 10))", "10")) }
        info.buttons.append(("Never mind", "cancel"))
        var r = Result(m: ""); r.ask = info
        return r
    }
    func lotteryBuy(_ n: Int) -> Result {
        guard n == 1 || n == 10 else { return NO("Pick 1 or 10 tickets.") }
        if let g = gambleStop(true) { return NO(g) }
        if c.yr.lottery >= 1 { return NO("You already played the lottery this year.") }
        let t = Pr.px(10), cost = t * n
        if c.money < cost { return NO("\(n) tickets cost \(Fmt.money(cost)).") }
        c.yr.lottery = 1; c.money -= cost; c.addict.gambling = clamp(c.addict.gambling + (n > 1 ? 2 : 1))
        var won = 0, jack = 0, hits = 0
        for _ in 0..<n { if ch(1.0 / 500000) { jack += ri(5, 60) * 1_000_000 } else if ch(1.0 / 60) { won += Pr.px(ri(20, 800)); hits += 1 } }
        c.money += won + jack
        if jack > 0 { tally("lotto"); add("mood", 30); return R("You won the lottery jackpot: \(Fmt.money(jack))!") }
        if won > 0 { tally("lotto"); add("mood", 4); return R("You bought \(n) ticket\(n > 1 ? "s" : "") for \(Fmt.money(cost)). \(hits > 1 ? "\(hits) of them won" : "One won"), for \(Fmt.money(won)) in all.") }
        return R("You bought \(n) ticket\(n > 1 ? "s" : "") for \(Fmt.money(cost)). No winners this year.")
    }
    // MARK: Lifestyle
    func setHabit(_ k: String, _ v: String) -> Result {
        let tables: [String: [String]] = ["diet": T("DIETS").keys, "exercise": T("EXERCISE").keys, "sleep": T("SLEEP").keys, "drink": T("DRINK").keys, "smoke": ["yes", "no"]]
        guard let opts = tables[k], opts.contains(v) else { return NO("Pick an option.") }
        if c.age < 12 { return NO("Your parents decide that for now.") }
        switch k {
        case "smoke":
            if v == "yes" {
                if c.habits.smoke { return NO("You already smoke.") }
                if c.age < 13 { return NO("You're too young.") }
                c.habits.smoke = true; c.addict.nicotine = clamp(c.addict.nicotine + 10); return R("You started smoking." + (c.age < smokeAge ? " It's illegal under \(smokeAge) in \(c.country)." : ""))
            }
            if !c.habits.smoke { return NO("You don't smoke.") }
            if ch(max(0.08, 1 - Double(c.addict.nicotine) / 110)) {
                c.habits.smoke = false
                return R(c.addict.nicotine > 50 ? "You quit smoking cold turkey. The cravings are brutal, but you did it." : "You quit smoking.")
            }
            add("mood", -3); return R("You tried to quit smoking but caved within a week.")
        case "drink":
            if v == c.habits.drink { return NO("That's already your habit.") }
            if c.age < 15 && v != "none" { return NO("You're too young to drink.") }
            if c.habits.drink == "heavy" && v != "heavy" && c.addict.alcohol > 40 && !ch(1 - Double(c.addict.alcohol) / 120) { add("mood", -3); return R("You tried to cut back on drinking but couldn't stick with it.") }
            c.habits.drink = v
            return R(["none": "You stopped drinking.", "social": "You decided to drink only socially.", "heavy": "You started drinking heavily."][v]! + (v != "none" && c.age < drinkAge ? " The legal drinking age in \(c.country) is \(drinkAge)." : ""))
        case "diet":
            if v == c.habits.diet { return NO("That's already your diet.") }
            c.habits.diet = v
            return R(["junk": "You switched to fast food and frozen pizza.", "normal": "You went back to eating normally.", "healthy": "You started eating healthy: vegetables, whole grains, fewer snacks."][v]!)
        case "exercise":
            if v == c.habits.exercise { return NO("That's already your routine.") }
            c.habits.exercise = v
            return R(["none": "You stopped exercising.", "light": "You started a light exercise routine.", "regular": "You committed to working out a few times a week.", "intense": "You started training intensely almost every day."][v]!)
        default:
            if v == c.habits.sleep { return NO("That's already how you sleep.") }
            c.habits.sleep = v
            return R(v == "short" ? "You started cutting sleep to get more done." : "You started getting a full night's sleep.")
        }
    }

    // MARK: Money & stuff
    func rentHome(_ type: String) -> Result {
        let H = T("HOMES")[type]; if H.isNull { return NO("Pick a place.") }
        if c.age < 18 { return NO("You need to be 18 to rent a place.") }
        if H["kind"].string != "rent" { return NO("That's not for rent.") }
        if c.home.type == type { return NO("You already live there.") }
        let deposit = jsRound(Double(H["rent"].int) / 6)
        if c.money < deposit { return NO("You need \(Fmt.money(deposit)) for the deposit.") }
        if homeKind == "own" { return NO("Sell your home first.") }
        c.money -= deposit; c.home = Home.simple(type); glow(3)
        return R("You moved into a \(H["name"].string.lowercased()) (\(Fmt.money(H["rent"].int)) a year).")
    }
    func sellHome() -> Result {
        if homeKind != "own" { return NO("You don't own a home.") }
        let eq = homeEquity, name = homeName.lowercased()
        c.money += eq; c.home = Home.simple(canGoHome ? "parents" : "studio")
        return R("You sold your \(name) and walked away with \(Fmt.money(eq)). You moved into a \(homeJSON["name"].string.lowercased()) for now.")
    }
    func moveHome() -> Result {
        if c.age < 18 { return NO("You live with your family.") }
        if homeKind == "parents" { return NO("You already live with family.") }
        if !canGoHome { return NO("Your family won't take you in right now.") }
        if homeKind == "own" { return NO("Sell your home first.") }
        c.home = Home.simple("parents"); return R("You moved back in with family to save money.")
    }
    func sellCar() -> Result {
        guard let car = c.car else { return NO("You don't have a car.") }
        if car.isStolen { return sellStolen(nil) }
        let owed = car.loan ?? 0
        c.money += car.value - owed; dropCar()
        return R("You sold your \(car.name.lowercased()) for \(Fmt.money(car.value))\(owed > 0 ? " and paid off the \(Fmt.money(owed)) loan" : "").")
    }
    func repairCar(_ i: Int? = nil) -> Result {
        guard var car = ownedCar(i) else { return NO("Pick a car.") }
        let cost = jsRound(Double(car.value) * 0.08) + 200
        if car.cond >= 90 { return NO("Your car is in great shape already.") }
        if c.money < cost { return NO("The repair costs \(Fmt.money(cost)).") }
        c.money -= cost; car.cond = 100; setOwnedCar(i, car)
        return R("You paid \(Fmt.money(cost)) to get your car back in top shape.")
    }
    // Licenses are earned by passing a short quiz: the first call (no score) opens the exam, the second ("right/total") applies the result.
    func examStart(_ lic: String) -> Result {
        let E = T("EXAMS")[lic]
        var pool = E["qs"].array, qs: [ExamQ] = []
        let n = E["n"].int
        while qs.count < n && !pool.isEmpty {
            let q = pool.remove(at: Int(floor(rnd() * Double(pool.count))))
            var o = q["a"].strings.enumerated().map { ($0.offset, $0.element) }
            if o.count > 1 { for i in stride(from: o.count - 1, to: 0, by: -1) { let j = Int(floor(rnd() * Double(i + 1))); o.swapAt(i, j) } }
            qs.append(ExamQ(q: q["q"].string, o: o.map { $0.1 }, a: o.firstIndex { $0.0 == 0 } ?? 0))
        }
        var r = R("")
        r.exam = Exam(lic: lic, title: E["title"].string, act: E["act"].string, qs: qs)
        return r
    }
    func examScore(_ a: String) -> (r: Int, n: Int) {
        let p = a.split(separator: "/").compactMap { Int($0) }
        return (p.first ?? 0, p.count > 1 ? p[1] : 0)
    }
    func examTag(_ s: (r: Int, n: Int)) -> String { " You got \(s.r) of \(s.n) questions right." }
    func examNeed(_ lic: String) -> Int { T("EXAMS")[lic]["need"].int }
    func passed(_ m: String) -> Result { var r = R(m); r.title = "You passed!"; r.tone = "yes"; return r }
    func failed(_ m: String) -> Result { var r = R(m); r.title = "You failed"; r.tone = "no"; return r }

    func drivingTest(_ arg: String? = nil) -> Result {
        if c.age < driveAge { return NO("You must be \(driveAge) to drive in \(c.country).") }
        if c.license { return NO("You already have a license.") }
        if c.money < Pr.px(50) && c.age >= 18 { return NO("The test costs \(Fmt.money(Pr.px(50))).") }
        guard let arg = arg else { return examStart("driver") }
        let sc = examScore(arg)
        if c.age >= 18 { c.money -= Pr.px(50) }
        if sc.r >= examNeed("driver") { c.license = true; glow(3); parentCarGift(); return passed("You passed your driving test!" + examTag(sc)) }
        add("mood", -3)
        return failed(pickS(["You failed your driving test. You rolled through a stop sign.", "You failed your driving test after a disastrous parallel park."]) + examTag(sc))
    }
    func boatingTest(_ arg: String? = nil) -> Result {
        if c.age < 16 { return NO("You must be 16.") }
        if c.lic["boat"] == true { return NO("You already have a boating license.") }
        if c.money < Pr.px(100) { return NO("The test costs \(Fmt.money(Pr.px(100))).") }
        guard let arg = arg else { return examStart("boat") }
        let sc = examScore(arg); c.money -= Pr.px(100)
        if sc.r >= examNeed("boat") { c.lic["boat"] = true; add("mood", 4); glow(2); return passed("You passed your boating test! You can now buy a boat." + examTag(sc)) }
        add("mood", -3); return failed("You failed the boating test. The examiner suggested a kayak." + examTag(sc))
    }
    func invest(_ amt: Int?) -> Result {
        if c.age < 18 { return NO("You must be 18 to invest.") }
        let a = amt ?? max(0, c.money - 2000)
        if a <= 0 || c.money < a { return NO("You don't have that much cash to invest.") }
        c.money -= a; invAdd(a)
        return R("You put \(Fmt.money(a)) into the Whole Market Fund.")
    }
    func withdraw() -> Result {
        if c.invest <= 0 { return NO("You have nothing invested.") }
        let v = c.invest, t = invTax(Double(v), invBase); c.money += v - t; c.invest = 0; inv.base = 0
        return R("You cashed out \(Fmt.money(v)) from your investments" + (t != 0 ? ", with \(Fmt.money(t)) in tax" : "") + ".")
    }
    func payLoan(_ x: Int?) -> Result {
        if c.loan <= 0 { return NO("You don't owe any student loans.") }
        let amt = x == nil ? min(c.loan, max(0, c.money)) : min(c.loan, x!)
        if amt <= 0 || c.money < amt { return NO("You don't have the cash for that.") }
        c.money -= amt; c.loan -= amt
        return R("You paid \(Fmt.money(amt)) toward your student loans.")
    }
    func leaveJobForMove() -> String {
        guard let j = c.job else { return "" }
        endJob()
        return " You left your job as \(jobTitle(j).lowercased()) to move."
    }
    func moveCity(_ city: String) -> Result {
        if c.prison != nil { return NO("Not from in here.") }
        if !T("COUNTRIES")[c.country].strings.contains(city) { return NO("Pick a city.") }
        if c.age < 18 { return NO("You can't move on your own yet.") }
        if city == c.city { return NO("You already live there.") }
        if c.money < Pr.px(3000) { return NO("Moving costs about \(Fmt.money(Pr.px(3000))).") }
        if homeKind == "own" { return NO("Sell your home first.") }
        c.money -= Pr.px(3000); c.city = city
        for i in c.people.indices where c.people[i].alive && c.people[i].rel == "friend" { c.people[i].close = clamp(c.people[i].close - 20) }
        for i in c.people.indices where c.people[i].alive && (c.people[i].rel == "mother" || c.people[i].rel == "father") { c.people[i].close = clamp(c.people[i].close - 5) }
        if homeKind == "parents" { c.home = Home.simple("studio") }
        let jl = leaveJobForMove()
        glow(3)
        return R("You packed up and moved to \(city). Your friends back home will miss you.\(jl)")
    }
    /// Everything that has to be true before you may emigrate, in display order.
    public func emigrateReqs(_ dest: String? = nil, _ kind: String = "perm") -> [(String, Bool)] {
        let d = dest ?? "", D = countryInfo(d), fee = visaFee(d, kind)
        let free: [(String, Bool)] = [("No home or property to sell first", homeKind != "own" && c.props.isEmpty), ("No outstanding loans", loanTotal == 0)]
        if citizens.contains(d) { return [("Not on the run or in prison", !c.fugitive && c.prison == nil)] + free }
        var L: [(String, Bool)] = [("Age 18 or older", c.age >= 18), ("Clean criminal record", !(c.record > 0)), ("Not on the run or in prison", !c.fugitive && c.prison == nil),
                                   ("\(Fmt.money(fee)) for visas, flights and shipping", c.money >= fee)]
        let deg = !c.ed.degrees.isEmpty
        if kind == "work" { L.append(("A job offer: you need a job or a degree", deg || c.job != nil)) }
        else if kind == "perm" && D["skilled"].bool { L.append(("A degree or a job (they only take skilled workers)", deg || c.job != nil)) }
        return L + free
    }
    func emigrate(_ country: String, _ kind0: String = "perm") -> Result {
        let cs = T("COUNTRIES")
        if !cs.has(country) { return NO("Pick a country.") }
        if country == c.country { return NO("You already live there.") }
        let cz = citizens.contains(country)
        let kind = cz ? "perm" : (visaKinds(country).contains(kind0) ? kind0 : "perm")
        let fee = cz ? 0 : visaFee(country, kind)
        if let bad = emigrateReqs(country, kind).first(where: { !$0.1 }) { return NO("You can't emigrate yet. Requirement: \(bad.0.lowercased()).") }
        let edu = c.ed.degrees.isEmpty ? 0.0 : 0.12, jb = c.job != nil ? 0.08 : 0.0
        if !cz && ch((kind == "perm" ? 0.3 : 0.15) - edu - jb - min(0.1, Double(netWorth) / 1e7)) { return NO("Immigration officials reviewed your \(kind == "perm" ? "application" : "visa application") and politely declined it.") }
        let oldC = c.country, oldCity = c.city, prev = c.visa
        var z = citizens
        return act(0) {
            c.money -= fee; let city = pickS(cs[country].strings); if c.biz != nil && c.biz?.at == nil { c.biz?.at = c.country }; c.country = country; c.city = city
            let jl = leaveJobForMove()
            for i in c.people.indices where c.people[i].alive && c.people[i].rel == "friend" { c.people[i].close = clamp(c.people[i].close - 30) }
            for i in c.people.indices where c.people[i].alive && (c.people[i].rel == "mother" || c.people[i].rel == "father") { c.people[i].close = clamp(c.people[i].close - 10) }
            if let k = c.people.firstIndex(where: { $0.alive && $0.rel == "partner" }) { c.people[k].close = clamp(c.people[k].close - 25) }
            c.home = Home.simple("studio"); add("mood", ri(-4, 8)); add("stress", 8); glow(3)
            var note = ""
            if cz { c.visa = nil; note = "\n\nYou're a citizen of \(country), so there was no visa and no fee." }
            else if kind == "perm" {
                if !z.contains(country) { z.append(country) }
                c.cit = z; c.visa = nil
                note = "\n\nYou are now a citizen of \(country)\(z.count > 1 ? " and keep your other citizenship" : "")."
            } else {
                let y = Game.visaYears(kind)
                c.cit = z
                c.visa = Visa(kind: kind, dest: country, home: prev?.home ?? oldC, homeCity: prev?.homeCity ?? oldCity, left: y, total: y)
                note = "\n\nYour \(Game.visaName(kind).lowercased()) lasts \(y) years. Near the end you can apply for citizenship, or you'll be sent home."
            }
            return R("You moved to \(country) and settled in \(city).\(jl)", modal: Modal(kicker: kind == "perm" || cz ? "New country" : Game.visaName(kind), title: "Fresh start!", body: "You packed your life into a few suitcases and moved to \(city), \(country).\(fee > 0 ? "\n\nVisas, flights and shipping cost \(Fmt.money(fee))." : "") Old friendships will fade.\(jl)\(note)", tone: "yes", bars: [], money: -fee))
        }
    }

    // MARK: Crime & justice
    func crime(_ id: String, _ v: CrimeTarget? = nil, _ o: CrimeMods = CrimeMods()) -> Result {
        guard let K = T("CRIMES").array.first(where: { $0["id"].string == id }) else { return NO("Pick a crime.") }
        if c.age < K["minAge"].int { return NO("You're too young for that.") }
        if K["needJob"].bool && c.job == nil { return NO("You need a job to steal from.") }
        let yrs = K["years"].ints, take = K["take"].ints
        var pc = K["catch"].double + (v?.c ?? 0) + o.c - Double(c.st.smarts - 50) / (K["smartsHelps"].bool ? 250 : 500) + 0.04 * Double(c.record) - Double(c.fit - 50) / 800
        pc = min(0.85, max(0.08, pc))
        let tpl = T("CRIME_VERB")[id].stringOpt
        let verb = v != nil && tpl != nil ? tpl!.replacingOccurrences(of: "%", with: v!.n) : pickS(K["verbs"].strings); add("karma", -6)
        if let v, v.fight > 0, ch(v.fight * max(0.3, 1 - Double(martialBest()) * 0.1)) {
            let who = v.n.replacingOccurrences(of: "'s .*$", with: "", options: .regularExpression).replacingOccurrences(of: "^(a|an|the) ", with: "the ", options: .regularExpression)
            let n = ri(1, 3), d = ri(6, 9) * n
            add("health", -min(d, max(0, c.st.health - 5))); add("mood", -ri(4, 9)); addTrait("bravery", -1); hits = n
            return R("You tried to \(verb), but \(who) caught you and hit you \(["once", "twice", "three times"][n - 1]). You got away with nothing.")
        }
        if ch(pc) {
            c.caught += 1; add("mood", -ri(5, 10)); add("stress", 15)
            if c.age < 13 { parents.forEach { closer($0.id, -12) }; return R("You tried to \(verb) and got caught. Your parents had to come get you.") }
            if c.age < 18 { parents.forEach { closer($0.id, -15) } }
            c.record += 1
            if K["needJob"].bool, let j = c.job { endJob(); write("You were fired from your job as \(jobTitle(j).lowercased()).") }
            let w = yrs[1] <= 0 ? "got caught" : "got arrested"
            startTrial(K["charge"].string, yrs, "You tried to \(verb) and \(w).")
            return R("You tried to \(verb) and \(w).")
        }
        tally("crime|" + id)
        if K["guilt"].int > 0 { add("karma", -K["guilt"].int); add("mood", -ri(10, 20)); add("stress", 20) }
        if K["needJob"].bool, let j = c.job { let t2 = ri(jsRound(Double(j.salary) * 0.08), jsRound(Double(j.salary) * 0.6)); c.money += t2; add("mood", ri(0, 3)); return R("You managed to \(verb) and got away with \(Fmt.money(t2)).") }
        if v == nil && take[1] == 0 { add("mood", ri(1, 4)); return R(K["guilt"].int > 0 ? "You managed to \(verb). Nobody has connected it to you. Yet." : "You managed to \(verb) and got away with it.") }
        if id == "cartheft", let car = v?.car { return keepStolenCar(car, verb) }
        let tk = v?.take ?? take
        if tk[1] == 0 { add("mood", ri(1, 4)); return R("You managed to \(verb) and got away with it.") }
        let t = jsRound(Double(ri(tk[0], tk[1])) * o.m); c.money += t; add("mood", ri(0, 3))
        if t <= 0 { return R("You managed to \(verb), but there was nothing worth taking.") }
        return R("You managed to \(verb) and got away with \(Fmt.money(t)).")
    }
    /// Every arrest from age 13 goes to court. You choose: plead guilty for a sure, lighter deal, or fight it with a public defender, a cheap lawyer or an expensive one.
    /// The crime's severity sets the sentence range; a better defense moves you toward the bottom of it (never below), repeat offenders get longer.
    static let trialDef: [(name: String, chance: Double, pos: (Double, Double))] = [("Public defender", 0.12, (0.45, 1)), ("Cheap lawyer", 0.3, (0.25, 0.8)), ("Expensive lawyer", 0.55, (0, 0.45))]
    public static func crimeSeverity(_ y: [Int]) -> String { let h = y[1]; return h <= 0 ? "petty offense" : h <= 1 ? "misdemeanor" : h <= 8 ? "felony" : h <= 20 ? "serious felony" : "violent felony" }
    func lawyerFees(_ years: [Int]? = nil, juv: Bool = false) -> [Int] {
        let m = max(0, c.money), h = years?[1] ?? 5
        if juv || h <= 0 { return [0, Pr.px(h <= 0 ? 400 : 1500), Pr.px(h <= 0 ? 2500 : 6000)] }
        if h <= 1 { return [0, Pr.px(1500), Pr.px(8000)] }
        return [0, min(25000, max(3000, Int(Double(m) * 0.02))), min(1_000_000, max(25000, Int(Double(m) * 0.1)))]
    }
    var fineRange: (Int, Int) { (Pr.px(200), Pr.px(1500)) }
    /// Repeat offenders: each prior conviction adds 15% (up to double), but never past half again the crime's maximum.
    var repeatMult: Double { 1 + min(1, 0.15 * Double(max(0, c.record - 1))) }
    // MARK: Criminal history: every conviction or ticket is filed under its offense. The court looks at your priors for the SAME offense and gets tougher.
    static func offKey(_ n: String) -> String {
        var s = n.lowercased().trimmingCharacters(in: .whitespaces)
        for a in ["a ", "an ", "the "] where s.hasPrefix(a) { s = String(s.dropFirst(a.count)); break }
        return s.trimmingCharacters(in: .whitespaces)
    }
    func priors(_ o: String) -> Int { c.hist?[Game.offKey(o)]?.n ?? 0 }
    func addPrior(_ o: String, jail: Bool) {
        let k = Game.offKey(o); if k.isEmpty { return }
        var h = c.hist ?? [:], e = h[k] ?? PriorEntry(); e.n += 1; e.last = c.age
        if jail { e.jail += 1 } else { e.fines += 1 }
        h[k] = e; c.hist = h
    }
    /// Each prior for the same offense adds 25% to the sentence or fine (up to +150%).
    func priorMult(_ list: [String]) -> Double { 1 + min(1.5, 0.25 * Double(list.map { priors($0) }.max() ?? 0)) }
    func priorWord(_ o: String, _ n: Int? = nil) -> String { let k = n ?? priors(o); return "\(k) prior\(k == 1 ? "" : "s") for \(Game.offKey(o))" }
    func sentenceAt(_ years: [Int], _ pos: Double, _ pm: Double = 1) -> Int {
        let lo = years[0], hi = years[1]
        if hi >= 40 && pos >= 0.95 { return 60 }
        let base = Double(lo) + Double(hi - lo) * pos
        return max(lo, jsRound(min(Double(hi) * (hi <= 4 ? 1.25 : hi <= 8 ? 1.4 : 1.5), base * repeatMult * pm)))
    }
    static func yrs(_ y: Int) -> String { y >= 60 ? "life in prison" : "\(y) year\(y == 1 ? "" : "s")" }
    /// Old saves: a v1/v2 court prompt (plea deal or a lawyer in one step) still resolves.
    func resolveTrial(_ p: Pending, _ iIn: Int) {
        let i = p.v2 == true ? min(max(iIn, 0), 3) : min(max(iIn, 0), 2) + 1
        let yrs = p.years ?? [1, 2], hi = yrs[1], fr = fineRange, crimeName = p.crime ?? "your crimes", juv = p.juv == true
        if i == 0 {
            write("You took the plea deal and pleaded guilty to \(crimeName).")
            let pl = p.plea ?? 0
            if p.fine == true { c.money -= pl; crimeResult("Fined " + Fmt.money(pl)); write("You paid a \(Fmt.money(pl)) fine."); verdict = ("Plea Deal", ""); return }
            if juv || pl <= 0 { crimeResult("Probation"); write("You got probation and community service."); verdict = ("Plea Deal", ""); return }
            crimeResult(Game.yrs(pl)); write("You were sentenced to \(Game.yrs(pl))."); verdict = ("Plea Deal", "no"); sendToPrison(pl, crimeName); return
        }
        let k = i - 1, D = Game.trialDef[k], fee = (p.fees ?? lawyerFees(yrs))[k]
        if fee > 0 {
            let an = k == 2 ? "an" : "a"
            if c.money >= fee { c.money -= fee; write("You hired \(an) \(D.name.lowercased()) for \(Fmt.money(fee)).") }
            else if juv && !parents.isEmpty { parents.forEach { closer($0.id, -6) }; write("Your parents paid \(Fmt.money(fee)) for \(an) \(D.name.lowercased()).") }
            else { var q = p; q.v2 = true; return resolveTrial(q, 1) }
        } else { write("You were assigned a public defender.") }
        let sevHit = hi <= 0 ? -0.05 : hi <= 1 ? 0 : hi <= 8 ? 0.04 : hi <= 20 ? 0.1 : 0.16
        let chance = D.chance - sevHit + Double(c.st.smarts - 50) / 400 + Double(c.st.charm - 50) / 600 + Double(c.karma - 50) / 600 - 0.05 * Double(min(4, c.record - 1))
        if ch(max(0.03, chance)) {
            write(k == 2 ? "Your lawyer tore the prosecution apart. The charges were dismissed!" : k == 1 ? "Your lawyer found a hole in the case. The charges were dropped." : "Against the odds, the jury found you not guilty!")
            add("mood", 10); c.record = max(0, c.record - 1); crimeResult("Charges dismissed"); verdict = (k == 0 ? "Not Guilty!" : "Charges Dismissed!", "yes"); return
        }
        let pos = D.pos.0 + rnd() * (D.pos.1 - D.pos.0)
        if p.fine == true {
            let amt = jsRound((Double(fr.0) + Double(fr.1 - fr.0) * pos) * repeatMult)
            c.money -= amt; crimeResult("Fined " + Fmt.money(amt)); write("You were found guilty and fined \(Fmt.money(amt))."); verdict = ("Guilty", "no"); return
        }
        let y = juv ? jsRound(Double(hi) * pos) : sentenceAt(yrs, pos)
        if y <= 0 { crimeResult("Probation"); write("You were found guilty but got probation\(k > 0 ? " thanks to your lawyer" : "")."); verdict = ("Guilty: Probation", ""); return }
        write("\(k == 0 ? "The jury found you guilty." : "You were found guilty. Your lawyer argued for the lightest sentence they could.") You were sentenced to \(juv ? "\(Game.yrs(y)) in juvenile detention" : Game.yrs(y)).")
        crimeResult(juv ? "\(Game.yrs(y)) juvenile detention" : Game.yrs(y)); verdict = ("Guilty", "no")
        sendToPrison(y, juv ? "juvenile " + crimeName : crimeName)
    }
    func prisonAct(_ k: String) -> Result {
        if c.prison == nil { return NO("You're not in prison.") }
        let fn: (() -> Result)?
        switch k {
        case "appeal": fn = { self.appeal() }
        case "bribe": fn = { self.bribeGuards() }
        case "cry": fn = {
            // Crying inside costs a lot of respect: the whole yard hears about it.
            self.add("mood", self.ri(2, 5)); self.add("stress", -self.ri(3, 8))
            let lost = self.ri(12, 20)
            var before = 0, after = 0
            self.editPrison { pr in
                before = pr.respect ?? 20; after = clamp(before - lost); pr.respect = after
                if var list = pr.inmates {
                    for i in list.indices where self.ch(0.5) { list[i].close = clamp(list[i].close - self.ri(2, 6)) }
                    pr.inmates = list
                }
            }
            let line = self.pickS(["You cried into your pillow after lights out. Your cellmate heard every sob and told the whole yard by breakfast.", "You broke down crying in the cafeteria line. Nobody in the yard will let you forget it.", "You sobbed in the shower, and someone saw. Now the whole block thinks you're soft."])
            return self.R("\(line) (Respect \(before) → \(after))", title: "Everyone Saw", tone: "no") }
        case "infirmary": fn = {
            if let e = self.yrLimit("infirm", 2, "visited the infirmary") { return e }
            self.yrBump("infirm"); self.add("health", self.ri(4, 12)); return self.R(self.pickS(["The prison doctor patched you up.", "A nurse gave you some pills and sent you back to your cell."])) }
        case "meditate": fn = { self.add("stress", -self.ri(6, 12)); self.add("mood", self.ri(1, 3)); self.calm(3); return self.R("You sat cross-legged on your bunk and breathed slowly until the noise faded.") }
        case "yard": fn = { self.add("fitness", self.ri(3, 6)); self.add("health", self.ri(1, 3)); return self.R("You did push-ups in the yard until your arms gave out.") }
        case "library": fn = { self.learn(2); self.add("smarts", 1); self.calm(4); return self.R(self.pickS(["You read a dusty history book cover to cover.", "You studied law books in the prison library."])) }
        case "behave": fn = { self.c.prison!.behave = clamp(self.c.prison!.behave + 12); self.add("mood", -1); return self.R("You kept your head down and followed every rule.") }
        case "ged": fn = {
            if self.c.ed.diploma { return self.NO("You already have a diploma.") }
            if self.ch(0.3 + Double(self.c.st.smarts) / 150) { self.c.ed.diploma = true; self.tally("ged"); self.c.prison!.behave = clamp(self.c.prison!.behave + 10); return self.R("You earned your high school diploma in prison!") }
            return self.R("You studied for the diploma exam but failed it.") }
        case "fight": fn = {
            self.c.prison!.behave = clamp(self.c.prison!.behave - 20)
            self.startFight("inmate")
            return self.R("You squared up to someone in the yard.") }
        case "escape": fn = {
            if let e = self.yrLimit("escape", 1, "tried to escape") { return e }
            self.yrBump("escape")
            let tries = self.c.prison!.tries ?? 0
            let p = max(0.02, 0.05 + Double(self.c.st.smarts) / 600 + Double(self.c.fit) / 600 - 0.02 * Double(tries))
            if self.ch(p) { let cn = self.c.prison!.crime; self.c.escLeft = self.c.prison!.left; self.c.escCrime = cn; self.c.prison = nil; self.c.fugitive = true; self.c.home = Home.simple(self.c.age < 18 ? "parents" : "homeless"); return self.R("You escaped from prison! You're a fugitive now, wanted for \(cn).") }
            let extra = self.ri(2, 4); self.c.prison!.tries = tries + 1; self.c.prison!.left += extra; self.c.prison!.total += extra; self.c.prison!.behave = clamp(self.c.prison!.behave - 30)
            return self.R("Your escape attempt failed. \(extra) years were added to your sentence.") }
        default: fn = nil
        }
        guard let f = fn else { return NO("Can't do that here.") }
        return act(k == "behave" ? 0 : 10, f)
    }
    /// Getting caught after an escape: you serve what was left of the old sentence plus extra time for the escape.
    func recapture(_ extra: Int) -> Int {
        let left = max(1, c.escLeft ?? 0), crime = c.escCrime ?? "escaping prison"
        c.fugitive = false; c.escLeft = nil; c.escCrime = nil
        let y = left + extra
        sendToPrison(y, crime + " and escaping prison")
        return y
    }
    func surrender() -> Result {
        if !c.fugitive { return NO("You're not on the run.") }
        let y = recapture(ri(1, 2))
        return R("You turned yourself in. You'll serve the rest of your old sentence plus extra time for escaping: \(y) years in all.")
    }

    // MARK: School & work
    func studyHard() -> Result {
        if !inSchool && !inCollege { return NO("You're not in school.") }
        if let e = yrLimit("studyHard", 2, "studied hard") { return e }
        return act(15) {
            yrBump("studyHard")
            c.ed.grades = clamp(c.ed.grades + ri(6, 12)); learn(1); add("stress", 4)
            return R(pickS(["You studied hard and aced a test.", "You turned in every assignment on time.", "You stayed after class for extra help."]))
        }
    }
    func skipClass() -> Result {
        if !inSchool && !inCollege { return NO("You're not in school.") }
        return act(0) {
            c.ed.grades = clamp(c.ed.grades - ri(4, 8)); add("mood", ri(2, 4)); calm(4)
            if inSchool && ch(0.3) { parents.forEach { closer($0.id, -8) }; return R("You skipped class and the school called your parents.") }
            return R("You skipped class and spent the day goofing off.")
        }
    }
    func dropOut() -> Result {
        let e = c.ed
        if e.stage == "high" && c.age < 16 { return NO("You have to be 16 to drop out.") }
        if e.stage != "high" && e.stage != "college" { return NO("There's nothing to drop out of.") }
        return act(0) {
            let col = c.ed.stage == "college"; c.ed.stage = "finished"; c.ed.program = nil; c.ed.dropped = true
            return R(col ? "You dropped out of college." : "You dropped out of high school.")
        }
    }
    func exam() -> Result {
        if c.age < 18 || c.ed.diploma || inSchool { return NO("You can't take the exam right now.") }
        if c.money < Pr.px(200) { return NO("The exam costs \(Fmt.money(Pr.px(200))).") }
        return act(15) {
            c.money -= Pr.px(200)
            if ch(0.25 + Double(c.st.smarts) / 120) { c.ed.diploma = true; add("mood", 6); return R("You passed the high school equivalency exam!") }
            add("mood", -4); return R("You failed the high school equivalency exam.")
        }
    }
    func workHarder() -> Result {
        if c.job == nil { return NO("You don't have a job.") }
        if let e = yrLimit("harder", 2, "worked harder") { return e }
        return act(15) {
            yrBump("harder")
            c.job!.perf = clamp(c.job!.perf + ri(6, 12)); add("stress", 5)
            return R(pickS(["You stayed late and impressed your boss.", "You took on an extra project at work.", "You were the first one in every morning."]))
        }
    }
    func askPromotion(bonus: Double = 0) -> Result {
        guard let j = c.job else { return NO("You don't have a job.") }
        if isMil(j) { return milAsk() }
        if !canPromote(j) { return NO("You're already at the top here.") }
        if j.asked { return NO("You already asked this year.") }
        return act(0) {
            c.job!.asked = true
            let p = j.perf >= 60 ? 0.2 + Double(j.perf - 60) / 80 + Double(j.yal) * 0.05 : 0.04
            let pr = (p + bonus) * swing("promo", 0.6)
            if ch(pr) {
                let ot = jobTitle(j), os = j.salary
                c.job!.level += 1; c.job!.yal = 0; c.job!.salary = Int(Double(j.salary) * 1.3); add("mood", 8); glow(3)
                return R("You asked for a promotion and got it! You're now a \(jobTitle(c.job!).lowercased()).", modal: payModal("promo", c.job!, ot, os))
            }
            c.job!.perf = clamp(j.perf - 3); add("mood", -4)
            return R("You asked for a promotion. Your boss said \"not this year.\"")
        }
    }
    func quitJob() -> Result {
        guard let j = c.job else { return NO("You don't have a job.") }
        return act(0) { endJob(); calm(8); return R("You quit your job as \(jobTitle(j).lowercased()).") }
    }
    func retire() -> Result {
        if c.age < 55 { return NO("You can retire at 55.") }
        if c.retired { return NO("You're already retired.") }
        if let b = c.biz, b.run != true { return NO(b.hired == true ? "You still run \(b.name). Step down first, then retire." : b.pub != nil ? "You still run \(b.name). Hand it over or step down first, then retire." : "You still run \(b.name). Hand it over or sell it first, then retire.") }
        if let p = c.dir?.proj, p.tier > 0 { return NO("You're still directing \(p.title). Finish it or resign first, then retire.") }
        return act(0) {
            let sal = c.job?.salary ?? 0; c.pension = sal * 40 / 100; endJob(); c.retired = true; add("mood", 10)
            return R(sal > 0 ? "You retired! Your pension pays \(Fmt.money(c.pension)) a year." : "You retired. No pension, but plenty of free time.")
        }
    }
}
