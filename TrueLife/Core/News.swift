import Foundation

/// One major thing that happened by itself at a birthday (see `Game.tell`).
struct News {
    var g: String, t: String, p = 50, h = "", tone = "", ic: String? = nil, who: [Person] = [], b: String? = nil
    var row: [String]? = nil, rows: [[String]] = [], meters: [ModalMeter] = [], foot: String? = nil, soft = false
    var film: String? = nil, k: String? = nil, sum = "", brief: [[String]] = [], offer = false, rep = false, qtr = false
}

// MARK: - News cards
// Anything major that happens by itself at a birthday gets a card, so nothing big turns up only in the life story.
extension Game {
    static let newsCat = ["family": "Family", "health": "Health", "work": "Work", "school": "School", "home": "Money & home", "law": "Justice", "act": "Acting", "biz": "Business", "inv": "Investing"]
    static let newsIcon = ["family": "heart", "health": "cross", "work": "briefcase", "school": "school", "home": "home", "law": "lock", "act": "film", "biz": "briefcase", "inv": "chart"]
    /// Random events without a choice that are too big to only appear in the life story: topic, card title, how big, tone, icon.
    static let newsEvents: [String: (String, String, Int, String, String?)] = [
        "c_new_sibling": ("family", "A new baby at home", 70, "yes", "baby"), "s_grandkid": ("family", "You're a grandparent!", 70, "yes", "baby"), "c_asthma": ("health", "A diagnosis", 45, "no", nil),
        "a_accident": ("health", "A serious crash", 85, "no", nil), "a_inheritance": ("home", "A surprise inheritance", 45, "yes", "wallet"), "l_roof": ("home", "Storm damage", 45, "no", nil),
        "cb_pipe_burst": ("home", "A burst pipe", 45, "no", nil), "cb_break_in": ("home", "A break-in", 45, "no", nil), "cb_bad_tip": ("home", "A bad investment", 45, "no", "wallet")]

    /// Writes the line and, while a year is passing, puts it on that topic's card.
    /// d: the small detail line, h: card title, p: how big the news is (the biggest leads), ic: icon, who: people to show,
    /// b: words for the card if they differ from the line ("" for none), row/rows/meters: facts to list, soft: only shown if the topic has a card anyway.
    func tell(_ g: String, _ t: String, _ d: String? = nil, h: String = "", p: Int = 50, tone: String = "", ic: String? = nil, who: [Person] = [], b: String? = nil,
              row: [String]? = nil, rows: [[String]] = [], meters: [ModalMeter] = [], foot: String? = nil, soft: Bool = false,
              film: String? = nil, k: String? = nil, sum: String = "", brief: [[String]] = [], offer: Bool = false, rep: Bool = false, qtr: Bool = false) {
        write(t, d)
        news?.append(News(g: g, t: t, p: p, h: h, tone: tone, ic: ic, who: who, b: b, row: row, rows: rows, meters: meters, foot: foot, soft: soft, film: film, k: k, sum: sum, brief: brief, offer: offer, rep: rep, qtr: qtr))
    }
    func newsCard(_ L: [News]) -> Modal {
        let top = L[0], many = L.filter { $0.film != nil }.count > 1
        var foots: [String] = []
        for f in L.compactMap({ $0.foot }) where !f.isEmpty && !foots.contains(f) { foots.append(f) }
        let words = L.map { $0.b ?? $0.t }.filter { !$0.isEmpty }
        var m = Modal(kicker: top.k ?? Game.newsCat[top.g], title: top.h, body: (words + foots).joined(separator: "\n\n"), tone: top.tone)
        for n in L { if many, let f = n.film { m.rows.append([f, n.sum]) } else if let r = n.row { m.rows.append(r) } else { m.rows += n.rows } }
        m.meters = many ? [] : L.first { !$0.meters.isEmpty }?.meters ?? []
        m.icon = top.ic ?? Game.newsIcon[top.g]
        m.folks = Array(L.flatMap { $0.who }.filter { $0.rel != "pet" }.prefix(4))
        return m
    }
    /// One card per topic. Two at most, one if there are already two prompts this year; if several topics are left over they share a card.
    func newsCards() {
        var all = news ?? []; news = nil
        if all.isEmpty || !c.alive { return }
        // A baby born this year gets its family face before it goes on the card.
        settleFaces()
        for i in all.indices { for j in all[i].who.indices where all[i].who[j].dna == nil { all[i].who[j].dna = person(all[i].who[j].id)?.dna } }
        var prompts = takePrompts(), topics: [String] = [], by: [String: [News]] = [:]
        for n in all {
            // The interview about a film shows how it did, and an offer or a bad quarter that has its own prompt isn't told twice.
            if let f = n.film, let i = prompts.firstIndex(where: { ["carpet", "pressTour"].contains($0.kind) && $0.ctx?["t"] == f }) { prompts[i].rows = (prompts[i].rows ?? []) + n.brief; continue }
            if n.offer && prompts.contains(where: { $0.kind == "reboot" }) || n.qtr && prompts.contains(where: { $0.kind == "bizev" && $0.id == "qtr" }) || n.rep && c.biz == nil { continue }
            if by[n.g] == nil { topics.append(n.g) }
            by[n.g, default: []].append(n)
        }
        let count = prompts.count
        if !prompts.isEmpty { s.pending = prompts.removeFirst(); s.pq = prompts.isEmpty ? nil : prompts }
        let L = topics.map { by[$0]! }.filter { $0.contains { !$0.soft } }.map { bigFirst($0) { $0.p } }
        let sorted = bigFirst(L) { $0[0].p }, room = count > 1 ? 1 : 2, own = sorted.count <= room + 1 ? sorted : Array(sorted.prefix(room)), rest = sorted.dropFirst(own.count)
        var cards = own.map(newsCard)
        if !rest.isEmpty { cards.append(Modal(kicker: "Your year", title: "Also this year", body: rest.flatMap { $0.filter { !$0.soft && $0.row == nil }.prefix(3).map { $0.t } }.joined(separator: "\n\n"), tone: "", icon: "doc")) }
        notices = cards + notices
    }
    /// Biggest first; equals keep their order.
    private func bigFirst<X>(_ L: [X], _ size: (X) -> Int) -> [X] { L.enumerated().sorted { size($0.element) != size($1.element) ? size($0.element) > size($1.element) : $0.offset < $1.offset }.map { $0.element } }

    // MARK: Choices that used to be made for you
    /// Asks where to live. "out": you had to leave home, and a studio is yours unless you pick something else. "roof": you're homeless and can afford a place.
    func housePrompt(_ why: String, _ text: String) {
        let H = T("HOMES"), studio = H["studio"]["rent"].int, flat = H["apartment"]["rent"].int, out = why == "out"
        let can = Double(c.money) >= Double(flat) * 0.5 || (c.job.map { $0.salary >= flat * 2 } ?? false)
        var p = Pending(kind: "house", id: "house", title: out ? "Time to Move Out" : "A Roof Again", cat: "Home", text: out ? text + " Where will you go?" : text,
                        choices: opts([("Rent a studio", true), ("Rent an apartment", can), (out ? "Sleep rough and save money" : "Not yet, keep saving", true)]))
        p.ctx = ["why": why]; p.rows = [["Studio apartment", Fmt.money(studio) + " a year"], ["Apartment", Fmt.money(flat) + " a year"], ["Your cash", Fmt.money(c.money)]]
        queueP(p)
    }
    func resolveHouse(_ p: Pending, _ i: Int) {
        let out = p.ctx?["why"] == "out"
        if i != 0 && i != 1 {
            if out { c.home = Home.simple("homeless") }
            c.roofAsk = c.age
            write(out ? "You decided to sleep rough and save your money." : "You decided to keep saving and stay where you are for now."); return
        }
        c.home = Home.simple(i == 0 ? "studio" : "apartment")
        write(out ? "You rented \(i == 0 ? "a small studio apartment" : "an apartment")." : "You rented \(i == 0 ? "a studio" : "an") apartment. You have a roof again.")
    }
    func resolveTuition(_ p: Pending, _ i: Int) {
        let b = Int(p.ctx?["b"] ?? "") ?? 0, tuition = Int(p.ctx?["tuition"] ?? "") ?? 0
        if i == 0 { c.ed.loanOk = p.ctx?["pg"]; write("You took out a \(Fmt.money(b)) student loan to cover tuition."); return }
        c.loan = max(0, c.loan - b); c.money += tuition - b
        let n = c.ed.school ?? "school"; c.ed.stage = "finished"; c.ed.program = nil; c.ed.dropped = true
        add("mood", -4); write("You couldn't pay for \(n), so you left without finishing.")
    }
}
