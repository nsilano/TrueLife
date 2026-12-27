import Foundation

// Buttons and pages of the streaming service. Mirrors stAct and the st screens in web/src/work.js.

extension Game {
    func stRivalPrice(_ b: Business, _ r: StRival) -> Int { jsRound(stRivalSubs(r) * 320 * stU(b) * (0.6 + r.st / 200) * (0.6 + r.lv * 0.4)) }
    func stTake(_ b: Business) -> Double { min(0.85, max(0.1, 0.45 + Double(c.st.charm - 50) / 200 + Double(bizBrain(b) - 24) / 300)) }
    func stBid(_ k: Int) -> Double { min(0.92, [0.4, 0.62, 0.85][k] + Double(c.st.charm - 50) / 400) }
    func stPromoCost(_ b: Business, _ k: String) -> Int { jsRound(Double(stM(b, stJ["promo"][k][1].double)) * pow(Double(stRunOf(b).mk.count), 0.8) * min(6, stAud(b).squareRoot()) * 3) }
    func stStudioCost(_ b: Business) -> Int { let n = b.stream?.studio ?? 0; return stM(b, n > 0 ? Double(2 * n + 2) : 3) }
    static let stLocal: [(Double, String)] = [(0.7, "30% lower"), (0.85, "15% lower"), (1, "Like everywhere else"), (1.15, "15% higher"), (1.3, "30% higher")]

    func stAct(_ b: inout Business, _ op: String, _ arg: String, _ v: [Int]) -> Result {
        switch op {
        case "offer", "offerDo", "title", "renewDo", "keep", "rent", "rentDo", "drop", "dropDo", "shelf", "shelfDo", "mgr", "mgrDo": return stShowAct(&b, op, arg, v)
        case "make", "more", "makeDo", "studio", "studioDo": return stMakeAct(&b, op, arg, v)
        case "land", "landDo", "landPrice", "landOut", "landOutDo", "many", "manyDo", "dub", "dubDo", "rival", "rivalDo": return stWorldAct(&b, op, arg, v)
        default: return stMoneyAct(&b, op, arg, v)
        }
    }
    private func poor(_ b: Business, _ n: Int) -> Result? { b.capital >= n ? nil : bizNo("The company needs \(Fmt.money(n)).") }
    private func num(_ v: [Int], _ i: Int, _ top: Int, _ d: Int) -> Int { max(0, min(top, v[safeIdx: i] ?? d)) }
    /// Every yes-or-save popup ends the same way.
    private func save(_ yes: String, _ to: String, _ no: String = "Never mind") -> [(String, String)] { [(yes, "pl_" + to), (no, "cancel")] }

    // MARK: Shows and films
    private func stShowAct(_ b: inout Business, _ op: String, _ arg: String, _ v: [Int]) -> Result {
        let p = stRunOf(b), J = stJ, bank = ("Company capital", Fmt.money(b.capital))
        switch op {
        case "offer", "offerDo":
            guard let x = p.offers.first(where: { $0.id == arg }) else { return bizNo("Somebody else took it.") }
            if op == "offer" {
                let lead = x.own == true ? "You worked on this one, so you get a friend's price. " : x.star == true ? "A legend. Everybody wants it. " : ""
                let deals = (1...3).map { "\($0) year\($0 == 1 ? "" : "s") · \(Fmt.money(stFee(b, x, $0)))" } + ["3 years, only on yours · \(Fmt.money(stFee(b, x, 3, ex: true)))"]
                return bizAsk(x.t, lead + "A \(x.g.lowercased())\(x.film == true ? " film" : " series")" + (x.age > 0 ? ", \(x.age) year\(x.age == 1 ? "" : "s") old." : ", brand new."), [("Loved in", Fmt.list(Array(stLoves(x.g).prefix(3)))), bank], save("License it", "offerDo|" + x.id),
                              meters: [("Quality", x.q), ("Popularity", x.pop)], forms: [FormPick("For how long", deals, val: 1)], art: J["genre"][x.g].string)
            }
            let k = num(v, 0, 3, 1), ex = k == 3, y = min(3, k + 1), n = stFee(b, x, y, ex: ex); if let r = poor(b, n) { return r }
            stBuy(&b, x, y, ex, n); return bizDone("Signed", "\(x.t) is on \(b.name) for \(y) year\(y == 1 ? "" : "s")\(ex ? ", and nowhere else" : "").")
        case "shelf":
            return bizAsk("The shelf", "Older shows and films that fill the pages behind your hits. You pay for it every year, and it costs more as you grow.", [("Now", stShelfName(b)), ("Costs a year", Fmt.money(stLibCost(b)))], save("Change it", "shelfDo"),
                          forms: [FormPick("How much", J["size"].array.indices.map { "\(Fmt.grp(Int(stSize($0)))) titles · \(Fmt.money(stLibCost(b, $0)))" }, val: p.lib), FormPick("How good", J["shelf"].array.map { "\($0[0].string) · quality \($0[1].int)" }, val: p.shelf)])
        case "shelfDo":
            b.stream?.lib = num(v, 0, 5, p.lib); b.stream?.shelf = num(v, 1, 2, p.shelf); return bizDone("Shelf changed", "\(stShelfName(b)), for \(Fmt.money(stLibCost(b))) a year.")
        case "mgr":
            return bizAsk("Licensing manager", "Signs shows for you when the year ends, and follows your rule for licenses that run out.", [("Their cut", "10% on top of what they sign"), ("Now", J["mgr"][p.mgr][0].string)], save("Save", "mgrDo"),
                          forms: [FormPick("Who shops for shows", J["mgr"].array.enumerated().map { k, x in k > 0 ? "\(x[0].string) · about \(jsRound(x[1].double * 100))% of income" : "Only you" }, val: p.mgr), FormPick("Renew when licenses run out", J["renew"].strings, val: p.renew)])
        case "mgrDo":
            let m = num(v, 0, 3, p.mgr), r = num(v, 1, 2, p.renew); b.stream?.mgr = m; b.stream?.renew = r
            return bizDone("Saved", (m > 0 ? "A \(J["mgr"][m][0].string.lowercased()) manager signs shows for you." : "You pick every show yourself.") + " Renewals: \(J["renew"][r].string.lowercased()).")
        default: break
        }
        guard let i = p.titles.firstIndex(where: { $0.id == arg }) else { return bizNo("You don't have that anymore.") }
        var t = p.titles[i]; let mine = t.mine == true, sn = t.sn ?? 1, rent = jsRound(Double(stFee(b, t, 1)) * 0.55)
        switch op {
        case "title":
            let rows = [("Brought in last year", (t.earn ?? 0) > 0 ? Fmt.money(t.earn!) : "Nothing yet"), ("You've spent", Fmt.money(t.spent ?? 0))], M = [("Quality", t.q), ("Popularity", t.pop), ("Still fresh", jsRound(stFresh(t) * 100))], art = J["genre"][t.g].string
            if !mine { return bizAsk(t.t, "A licensed \(t.g.lowercased())\(t.film == true ? " film." : " series.")\(t.ex == true ? " Only you have it." : "")", rows + [("License ends", (t.left ?? 1) <= 1 ? "When this year ends" : "In \(t.left!) years"), ("One more year", Fmt.money(stRenew(b, t)))],
                                     [("Renew it now", "pl_renewDo|" + t.id), (t.keep == false ? "Allow auto-renew" : "Never auto-renew", "pl_keep|" + t.id), ("Back", "cancel")], meters: M, art: art) }
            let what = "Your own \(t.g.lowercased())" + (t.film == true ? " film." : " series, \(sn) season\(sn == 1 ? "" : "s").") + (t.won != nil ? " Award winner." : "") + (t.out == true ? " A rival is showing it too this year." : "")
            return bizAsk(t.t, what, rows, (p.prod.contains { $0.of == t.id } ? [] : [(t.film == true ? "Make a sequel" : "Make season \(sn + 1)", "pl_more|" + t.id)]) + (t.out == true ? [] : [("Rent it to a rival for a year", "pl_rent|" + t.id)]) + [("Take it down", "pl_drop|" + t.id), ("Back", "cancel")], meters: M, art: art)
        case "renewDo":
            if mine { return bizNo("You don't have that license.") }
            if (t.left ?? 1) >= 5 { return bizNo("Five years ahead is as far as they'll go.") }
            let n = stRenew(b, t); if let r = poor(b, n) { return r }
            b.capital -= n; b.stream?.spent += n; t.left = (t.left ?? 1) + 1; t.spent = (t.spent ?? 0) + n; t.was = t.pop; b.stream?.titles[i] = t
            return bizDone("Renewed", "\(t.t) stays another year for \(Fmt.money(n)).")
        case "keep":
            let on = t.keep == false; t.keep = on; b.stream?.titles[i] = t
            return bizDone(on ? "Auto-renew allowed" : "No auto-renew", t.t + (on ? " follows your renewal rule again." : " leaves when its license ends, unless you renew it yourself."))
        case "rent":
            if !mine { return bizNo("That isn't yours to rent out.") }
            return bizAsk("Rent it to a rival", "\(t.t) would be on a rival service too for a year.", [("They pay", Fmt.money(rent)), ("The catch", "It stops being a reason to pick you")], save("Rent it out", "rentDo|" + t.id))
        case "rentDo":
            if !mine || t.out == true { return bizNo("It's already rented out.") }
            t.out = true; b.stream?.titles[i] = t; b.stream?.spent -= rent; b.capital += rent; return bizDone("Rented out", "You got \(Fmt.money(rent)) for a year of \(t.t).")
        case "drop":
            if !mine { return bizNo("That isn't yours.") }
            return bizAsk("Take it down?", "\(t.t) would be gone for good. The people who love it will write to you.", [("Brand", "−4")], save("Take it down", "dropDo|" + t.id, "Keep it"))
        default:
            if !mine { return bizNo("That isn't yours.") }
            b.stream?.titles.remove(at: i); bizBrand(&b, -4); return bizDone("Gone", "\(t.t) is no longer on \(b.name).")
        }
    }

    // MARK: Your own shows
    private func stMakeAct(_ b: inout Business, _ op: String, _ arg: String, _ v: [Int]) -> Result {
        let p = stRunOf(b), J = stJ, bank = ("Company capital", Fmt.money(b.capital)), slots = stSlots(b), old = p.titles.first { $0.id == arg && $0.mine == true }, genres = J["genre"].keys, stars = stStars(), n = p.studio, cost = stStudioCost(b)
        let gear = "Quality +\(3 * (n + 1)), costs −\(jsRound((0.15 + 0.04 * Double(n + 1)) * 100))%, one more at a time"
        switch op {
        case "make", "more":
            if op == "more" && old == nil { return bizNo("That isn't yours.") }
            if p.prod.count >= slots { return bizNo("You can only make \(slots) at a time. A bigger studio would help.") }
            if let o = old, (o.sn ?? 1) >= 8 { return bizNo("\(o.t) has said all it has to say.") }
            let sn = (old?.sn ?? 0) + 1, film = old?.film == true; func price(_ k: Int, _ film: Bool) -> String { Fmt.money(stOrigCost(b, StProd(g: "Drama", film: film, bud: k, star: 0, sn: sn))) }
            var forms: [FormPick] = []
            if old == nil { forms.append(FormPick("What", genres.flatMap { [$0 + " series", $0 + " film"] }, val: 2 * (genres.firstIndex(of: stFavs(b).first ?? "Drama") ?? 0))) }
            forms.append(FormPick("Budget", J["budget"].array.enumerated().map { k, x in "\(x[0].string) · " + (old != nil ? price(k, film) : "\(price(k, false)) series, \(price(k, true)) film") }, val: 1))
            forms.append(FormPick("Who's in it", stars.map { $0.1 }, values: stars.map { $0.0 }, val: 0))
            if !film { forms.append(FormPick("How it comes out", ["All at once · more people join", "Every week · fewer people leave"])) }
            return bizAsk(old.map { film ? "Make a sequel" : "\($0.t), season \(sn)" } ?? "Make an original", (old != nil ? "" : "Yours forever, everywhere. ") + "It comes out next year. Money helps, but nobody can promise a hit.", [("You can make", "\(slots - p.prod.count) more this year"), bank], save("Start filming", old.map { "makeDo|" + $0.id } ?? "makeDo"), forms: forms)
        case "makeDo":
            if p.prod.count >= slots { return bizNo("You can only make \(slots) at a time.") }
            let at = old == nil ? 1 : 0, what = num(v, 0, genres.count * 2 - 1, 0), film = old.map { $0.film == true } ?? (what % 2 == 1), g = old?.g ?? genres[what / 2], who = v[safeIdx: at + 1] ?? 0
            if let o = old, p.prod.contains(where: { $0.of == o.id }) || (o.sn ?? 1) >= 8 { return bizNo("That isn't possible right now.") }
            var x = StProd(g: g, film: film, bud: num(v, at, 3, 1), star: stars.contains { $0.0 == who } ? who : 0, sn: (old?.sn ?? 0) + 1, wk: !film && v[safeIdx: at + 2] == 1, of: old?.id, q: old?.q); x.cost = stOrigCost(b, x); if let r = poor(b, x.cost) { return r }
            if let o = old { x.t = film ? o.t.replacingOccurrences(of: " \\d+$", with: "", options: .regularExpression) + " \(x.sn)" : o.t } else { x.t = stOwnName(&b, g, film) }
            b.capital -= x.cost; b.stream?.spent += x.cost; b.stream?.prod.append(x); if x.star > 2 { add("stress", 5) }
            return bizDone("Cameras are rolling", "\(x.t)\(film ? "" : ", season \(x.sn),") is a \(g.lowercased())\(film ? " film" : " series") for \(Fmt.money(x.cost)). You expect a quality of about \(stOrigQ(b, x)), give or take 15.")
        case "studio":
            if n >= 5 { return bizAsk("Your studio", "The best there is.", [("Films at once", "\(slots)"), ("Costs", "−\(jsRound((0.15 + 0.04 * Double(n)) * 100))%"), ("Quality", "+\(3 * n)")], [("Back", "cancel")]) }
            return bizAsk(n > 0 ? "Grow your studio" : "Build a studio", "Your own stages make your shows better and cheaper.", [("Level", "\(n) of 5"), ("You'd get", gear), ("Cost", Fmt.money(cost)), bank], save(n > 0 ? "Grow it" : "Build it", "studioDo"))
        default:
            if n >= 5 { return bizNo("It can't get any better.") }
            if let r = poor(b, cost) { return r }
            if yrCount("bizstudio") > 0 { return bizNo("The builders need a year between jobs.") }
            yrBump("bizstudio"); b.capital -= cost; b.stream?.studio = n + 1; return bizDone("Studio ready", "Your studio is now level \(n + 1).")
        }
    }

    // MARK: The world and the rivals
    private func stAreas(_ b: Business) -> [(String, [String])] {
        let L = stBestNew(b), n = stSlotsLeft(b); return (stJ["regs"].strings.map { r in (r, Array(L.filter { stL($0).reg == r }.prefix(n))) } + [("The whole world", Array(L.prefix(n)))]).filter { $0.1.count > 1 }
    }
    private func stWorldAct(_ b: inout Business, _ op: String, _ arg: String, _ v: [Int]) -> Result {
        let p = stRunOf(b), J = stJ, bank = ("Company capital", Fmt.money(b.capital))
        switch op {
        case "land", "landDo", "landPrice", "landOut", "landOutDo":
            guard let L = stT.land[arg] else { return bizNo("You can't go there.") }
            let i = p.mk.firstIndex { $0.n == arg }, cost = stLaunch(b, arg), lock = stLock(b, arg), love = Fmt.list(L.love.map { $0.lowercased() })
            if op == "land" {
                let top = p.riv.filter { ($0.s[arg] ?? 0) > 0 }.max { $0.s[arg]! < $1.s[arg]! }, big = top.map { "\(stRivalD($0)[0].string) · \(stN($0.s[arg]!))" } ?? "Nobody"
                guard let i else {
                    return bizAsk(arg, "Take \(b.name) to \(arg). It opens about four months from now.", [("Homes online", Fmt.trim(L.hh) + " million"), ("Fair price", stCents(b, L.tol) + " a month"), ("Language", L.lang + (L.lang == "English" || p.dub > 0 ? "" : " · subtitles would help")), ("They love", love), ("Biggest rival", big), ("Launch cost", Fmt.money(cost)), bank],
                                  (lock ? [] : [("Launch here", "pl_landDo|" + arg)]) + [("Back", "cancel")], warn: lock ? "You need \(stN(L.need * 1e6)) subscribers before partners in \(arg) will talk to you." : "")
                }
                let k = p.mk[i], P = stPlans(b, arg), a = stAppeal(b, arg).a, leave = stMonth(stRate(stLeave(b, arg, a)))
                return bizAsk(arg, k.w != nil ? "You opened here this year." : "\(stN(stIn(k))) subscribers, \(stPc(stIn(k) / stRoom(b, arg))) of all subscriptions.", [("Income last year", Fmt.money(k.rev ?? 0)), ("Leaving each month", stPc(leave)), ("Standard plan", "\(stCents(b, P[1])) · fair is \(stCents(b, stTol(b, arg)))"), ("They love", love), ("Biggest rival", big)],
                              [("Save the price", "pl_landPrice|" + arg)] + (p.mk.count > 1 ? [("Leave the country", "pl_landOut|" + arg)] : []) + [("Back", "cancel")], meters: [("People know you", jsRound(k.a * 100)), ("Your pull here", jsRound(a * 100))],
                              forms: [FormPick("Price here", Game.stLocal.map { $0.1 }, val: Game.stLocal.firstIndex { $0.0 == k.pm ?? 1 } ?? 2)])
            }
            if op == "landDo" {
                if i != nil { return bizNo("You're already there.") }
                if lock { return bizNo("You're not big enough for \(arg) yet.") }
                if stSlotsLeft(b) == 0 { return bizNo("Your team can't open another country this year.") }
                if let r = poor(b, cost) { return r }
                stOpen(&b, arg); return bizDone("Hello, " + arg, "\(b.name) opens in \(arg) this year. You're now in \(p.mk.count + 1) countries.")
            }
            guard let i else { return bizNo("You're not there.") }
            if op == "landPrice" { b.stream?.mk[i].pm = Game.stLocal[num(v, 0, 4, 2)].0; return bizDone("Price set", "The standard plan in \(arg) is now \(stCents(b, stPlans(b, arg)[1])) a month.") }
            let n = stN(stIn(p.mk[i]))
            if op == "landOut" { return bizAsk("Leave \(arg)?", "Everyone there loses \(b.name), and coming back means launching all over again.", [("Subscribers lost", n)], save("Leave", "landOutDo|" + arg, "Stay")) }
            if p.mk.count < 2 { return bizNo("That's your only country.") }
            var q = p; q.mk.remove(at: i); if q.home == arg { q.home = q.mk.max { stIn($0) < stIn($1) }!.n }; b.stream = q; bizBrand(&b, -3)
            return bizDone("Gone", "You left \(arg) and \(n) subscribers behind.")
        case "many", "manyDo":
            let L = stAreas(b); if L.isEmpty { return bizNo(op == "manyDo" ? "Nothing left to open there." : stSlotsLeft(b) < 2 ? "Your team can't open more this year." : "There's no group of countries left to open.") }
            func bill(_ x: [String]) -> Int { x.reduce(0) { $0 + stLaunch(b, $1) } }
            if op == "many" { return bizAsk("Open several at once", "One big launch party, many time zones.", [("Your team can open", "\(stSlotsLeft(b)) more this year"), bank], save("Launch", "manyDo"), forms: [FormPick("Where", L.map { "\($0.0) · \($0.1.count) for \(Fmt.money(bill($0.1)))" })]) }
            let go = L[num(v, 0, L.count - 1, L.count - 1)].1, n = bill(go); if let r = poor(b, n) { return r }
            for x in go { stOpen(&b, x) }; return bizDone("Launch day", "You opened in \(go.count) countries for \(Fmt.money(n)). You're now in \(p.mk.count + go.count).")
        case "dub":
            return bizAsk("Subtitles and dubs", "People leave shows they can't follow. This covers everything you have, in every country you're in.", [("Now", J["dub"][p.dub][0].string)], save("Save", "dubDo"), forms: [FormPick("For other languages", J["dub"].array.enumerated().map { k, x in x[0].string + (k > 0 ? " · about \(Fmt.money(stDubCost(b, k))) a year" : "") }, val: p.dub)])
        case "dubDo": let n = num(v, 0, 2, p.dub); b.stream?.dub = n; return bizDone("Saved", ["Everyone reads lips now.", "Every show gets subtitles.", "Every show gets new voices."][n])
        default:
            guard let i = p.riv.firstIndex(where: { $0.id == arg }) else { return bizNo("They're gone.") }
            let r = p.riv[i], D = stRivalD(r), name = D[0].string, n = stRivalPrice(b, r), too = (stSubs(b) + stRivalSubs(r)) / stWorld(b) > 0.4, near = p.mk.reduce(0.0) { $0 + (r.s[$1.n] ?? 0) }
            if op == "rival" {
                return bizAsk(name, "One of the services you're up against.", [("Subscribers", stN(stRivalSubs(r))), ("In your countries", stN(near)), ("Prices", r.lv < 0.9 ? "Slashed" : D[3].double > 1.05 ? "High" : D[3].double < 0.8 ? "Low" : "Normal"), ("To buy them", Fmt.money(n)), ("Chance they sell", "\(jsRound(stTake(b) * 100))% (charm, know-how)"), bank],
                              (too ? [] : [("Make an offer", "pl_rivalDo|" + r.id)]) + [("Back", "cancel")], meters: [("Their shows", jsRound(r.st))], warn: too ? "Regulators would never allow it. Together you'd be too big." : "")
            }
            if too { return bizNo("Regulators would never allow it.") }
            if let x = poor(b, n) { return x }
            if yrCount("bizrival") > 0 { return bizNo("One takeover attempt a year is all the lawyers can take.") }
            yrBump("bizrival"); if !ch(stTake(b)) { return bizNo("\(name) said no, and told the papers.") }
            var q = p, got = 0.0; b.capital -= n
            for j in q.mk.indices { let k = q.mk[j].n, x = (r.s[k] ?? 0) * 0.75, s = stSplit(b, stPlans(b, k)); got += x; for z in 0..<3 { q.mk[j].s[z] += x * s[z] } }
            q.vault = min(12, (q.vault ?? 0) + r.st / 40); q.riv.remove(at: i); b.stream = q; bizBrand(&b, 6); write("\(b.name) bought \(name) for \(Fmt.money(n)).")
            return bizDone("It's yours", "\(stN(got)) of their subscribers moved to \(b.name), and their old shows came along.")
        }
    }

    // MARK: Money, people and the app
    private func stMoneyAct(_ b: inout Business, _ op: String, _ arg: String, _ v: [Int]) -> Result {
        let p = stRunOf(b), J = stJ, bank = ("Company capital", Fmt.money(b.capital))
        func names(_ k: String) -> [String] { J[k].array.map { $0[0].string } }
        switch op {
        case "subs":
            let rank = ("In the world", "Number \(stRank(b))"); guard let y = p.last else { return bizAsk("Subscribers", "Your first full year isn't over yet.", [("Now", stN(stSubs(b))), rank], [("Back", "cancel")]) }
            return bizAsk("Subscribers", "How last year went.", [("Joined", stN(y.join)), ("Left", stN(y.left)), ("Won from rivals", (y.swap < 0 ? "−" : "+") + stN(abs(y.swap))), ("Income", Fmt.money(y.sales)), ("From ads", Fmt.money(y.ads)), rank], [("Where the money went", "pl_costs"), ("Back", "cancel")])
        case "costs":
            guard let y = p.last else { return bizNo("Your first full year isn't over yet.") }
            return bizAsk("Where the money went", "\(Fmt.money(y.sales)) came in last year. Wages, rent and tax come on top of this.", y.cost.filter { $0.n > 0 }.sorted { $0.n > $1.n }.prefix(7).map { ($0.k, Fmt.money($0.n)) }, [("Back", "cancel")])
        case "price":
            let P = stPlans(b, p.home), home = stTol(b, p.home) * (stMk(b, p.home)?.pm ?? 1)
            return bizAsk("Plans and prices", "Each country's price follows what people there can pay.", [("Standard", stCents(b, P[1]) + " a month"), ("With ads", p.ad > 0 ? stCents(b, P[0]) : "Off"), ("Premium", stCents(b, P[2]))], save("Save", "priceDo"),
                          forms: [FormPick("Price level", J["price"].array.map { "\($0[0].string) · standard \(stCents(b, home * $0[1].double))" }, val: p.price), FormPick("Cheap plan with ads", names("adload"), val: p.ad)])
        case "priceDo":
            var q = p; q.price = num(v, 0, 5, p.price); q.ad = num(v, 1, 3, p.ad)
            if q.ad == 0 && p.ad > 0 { for i in q.mk.indices { let s = q.mk[i].s; q.mk[i].s = [0, s[1] + s[0] * 0.7, s[2]] } }
            b.stream = q; return bizDone("Prices set", "The standard plan is now \(stCents(b, stPlans(b, p.home)[1])) at home." + (q.price > p.price ? " Some people will leave over it." : ""))
        case "ads": return bizAsk("Yearly advertising", "The more people know your name, the faster they join. It follows your income.", [("This year", Fmt.money(stAdMoney(b)))], save("Save", "adsDo"), meters: [("People at home know you", jsRound((stMk(b, p.home)?.a ?? 0) * 100))],
                                  forms: [FormPick("How loud", names("ads").enumerated().map { k, t in t + (k > 0 ? " · " + Fmt.money(stAdCost(b, k)) : "") }, val: p.mkt)])
        case "adsDo": b.stream?.mkt = num(v, 0, 4, p.mkt); return bizDone("Saved", "You'll spend about \(Fmt.money(stAdMoney(b))) on ads this year.")
        case "promo", "promoDo":
            let L = J["promo"].pairs; if let k = p.promo { return bizNo(op == "promo" ? "\(J["promo"][k][0].string) is this year's campaign." : "You've had this year's campaign.") }
            if op == "promo" { return bizAsk("Campaign", "Three months of noise. One a year, or people stop believing you.", [("Deals", "Lots join, some leave when it ends"), ("Billboards", "No price cut"), ("Come back", "Fewer people leave"), bank], save("Run it", "promoDo"), forms: [FormPick("Which one", L.map { "\($0.1[0].string) · \(Fmt.money(stPromoCost(b, $0.0)))" })]) }
            let k = L[num(v, 0, L.count - 1, 0)], n = stPromoCost(b, k.0); if let r = poor(b, n) { return r }
            b.capital -= n; b.stream?.promo = k.0; return bizDone("Campaign booked", "\(k.1[0].string) runs in spring.")
        case "sport", "sportDo":
            let up = [1, 1.25, 1.5]
            guard let s = p.sport, s.won == nil else { return bizNo(op == "sportDo" ? "The auction is over." : p.sport?.won == true ? "You have \(p.sport!.t) this year." : "Somebody else has the rights this year.") }
            if op == "sport" { return bizAsk("Live sports", "\(s.t) is up for auction: every game in \(s.reg) for a year. Fans join, and they don't leave mid-season.", [("Asking price", Fmt.money(s.ask)), bank], save("Send the bid", "sportDo", "Skip it"), forms: [FormPick("Your bid", up.enumerated().map { k, x in "\(Fmt.money(jsRound(Double(s.ask) * x))) · \(jsRound(stBid(k) * 100))% you win" }, val: 1)]) }
            let k = num(v, 0, 2, 1), n = jsRound(Double(s.ask) * up[k]); if let r = poor(b, n) { return r }
            let won = ch(stBid(k)); b.stream?.sport?.won = won; if !won { return bizNo("Somebody bid more for \(s.t). You paid nothing.") }
            b.capital -= n; b.stream?.spent += n; return bizDone("Game on", "\(s.t) is live on \(b.name) for a year.")
        // Keeping people
        case "loyal": return bizAsk("Yearly plan", "Pay for a year and save. People who paid ahead rarely leave.", [("People leaving", "−20%"), ("Income per person", "−7%")], save(p.loyal == true ? "Stop offering it" : "Offer it", "loyalDo", "Back"))
        case "loyalDo": let on = p.loyal != true; b.stream?.loyal = on; return bizDone("Saved", on ? "People can now pay by the year." : "The yearly plan is gone.")
        case "help": return bizAsk("Support team", "Real people who answer within a minute.", [("People leaving", "−12%"), ("Costs", "2% of income")], save(p.help == true ? "Let them go" : "Hire them", "helpDo", "Back"))
        case "helpDo": let on = p.help != true; b.stream?.help = on; return bizDone("Saved", on ? "Somebody finally picks up the phone." : "Callers get music now.")
        case "rules": return bizAsk("House rules", "Small print that decides who stays, and what they say about you.", [("Sharing", "Stricter means more sign-ups, more anger"), ("Cancelling", "Harder means fewer leave, worse name")], save("Save", "rulesDo"), forms: [FormPick("Password sharing", names("share"), val: p.share), FormPick("Cancelling", names("quit"), val: p.quit)])
        case "rulesDo":
            let s = num(v, 0, 2, p.share), q = num(v, 1, 2, p.quit); b.stream?.share = s; b.stream?.quit = q; if q == 2 && p.quit != 2 { add("karma", -6) }
            return bizDone("Saved", "Sharing: \(names("share")[s].lowercased()). Cancelling: \(names("quit")[q].lowercased()).")
        // The app
        case "app", "appDo":
            let x = J["app"][arg], on = p.app.contains(arg), n = stM(b, x[1].double); if x.isNull { return bizNo("That isn't available.") }
            if op == "app" {
                if on { return bizAsk(x[0].string, "Built and running.", [("What it does", x[2].string)], [("Back", "cancel")]) }
                return bizAsk(x[0].string, "Your engineers would build it this year.", [("What it does", x[2].string), ("Cost", Fmt.money(n)), ("To keep it going", Fmt.money(stM(b, 0.35)) + " a year"), bank], save("Build it", "appDo|" + arg))
            }
            if on { return bizNo("You already have that.") }
            if let r = poor(b, n) { return r }
            b.capital -= n; b.stream?.app.append(arg); return bizDone("Launched", "\(x[0].string): \(x[2].string.lowercased()).")
        case "host": return bizAsk("Streaming supplier", "Who carries your shows to people's screens. \(stHost(b)[4].string)", [("Now", stHost(b)[0].string), ("Chance of a crash", "\(jsRound(stCrash(b) * 100))% a year")], save("Save", "hostDo"), meters: [("No buffering", stSvcBar(b))],
                                   forms: [FormPick("Supplier", J["host"].array.map { "\($0[0].string) · cost \(jsRound($0[1].double * 100))% · quality \(jsRound($0[2].double * 100))" }, val: p.host)])
        case "hostDo": b.stream?.host = num(v, 0, 2, p.host); return bizDone("Contract signed", "\(stHost(b)[0].string). \(stHost(b)[4].string)")
        case "dc", "dcDo":
            let n = stM(b, 45), new = p.dcNew ?? 0
            if op == "dc" { return bizAsk("Data centers", "Your own machines carry 5 million people each, for less than half the price. They take a year to build.", [("You have", "\(p.dc)" + (new > 0 ? " · \(new) being built" : "")), ("They carry", "\(jsRound(stOwnShare(b) * 100))% of your people"), ("Cost", Fmt.money(n)), ("To run", Fmt.money(stM(b, 2)) + " a year each"), bank], save("Build one", "dcDo")) }
            if let r = poor(b, n) { return r }
            if new >= 5 { return bizNo("Five at a time is all anyone can build.") }
            b.capital -= n; b.stream?.dcNew = new + 1; return bizDone("Digging", "It opens next year.")
        default: return bizNo("That isn't available.")
        }
    }
}

final class BizStreaming: BizPlay {
    override var way: String { "streaming" }
    /// A company you buy, or one from before this existed, was already running.
    override func usual(_ g: Game) -> Int { -1 }
    override func has(_ b: Business) -> Bool { b.stream != nil }
    override func start(_ g: Game, _ b: inout Business, _ kind: Int) { g.stStart(&b, kind) }
    override func form(_ g: Game) -> (String, [String])? { ("Known for", g.stJ["kind"].values.map { x in let L = x[1].strings; return x[0].string + (L.isEmpty ? "" : " · " + L.joined(separator: ", ").lowercased()) }) }
    override func names(_ g: Game) -> String? { g.pickS(g.stJ["word"].strings) + g.pickS(g.stJ["end"].strings) }
    override func act(_ g: Game, _ b: inout Business, _ op: String, _ arg: String, _ v: [Int]) -> Result { g.stAct(&b, op, arg, v) }
    override func year(_ g: Game, _ b: inout Business, _ m: BizMarket) -> BizTurn { g.stSettle(&b, m) }
    override func plan(_ g: Game, _ b: Business) -> (rev: Int, cogs: Int) { let y = g.stYear(b, g.bizMarket(), false); return (jsRound(y.sales), y.costs) }
    override func rent(_ g: Game, _ b: Business) -> Double { 1 + Double(b.rev) / Double(g.stM(b, 300)) }
    // Bigger prompts, costs and debts for a bigger service. Wages follow income too.
    override func size(_ g: Game, _ b: Business) -> Double { pow(1 + Double(max(0, b.rev)) / Double(g.stM(b, 30)), 0.8) }
    override func crew(_ g: Game, _ b: Business) -> Double { 0.42 + Double(b.rev) / Double(g.stM(b, 130)) }
    override func sale(_ g: Game, _ L: BizListing) -> (String, String)? { ("Subscribers / countries", "About \(g.stN(Double(L.locs) * 190_000)) / 1") }
    override func assets(_ g: Game, _ b: Business) -> Int {
        let p = g.stRunOf(b), own = p.titles.reduce(0.0) { $0 + ($1.mine == true ? Double($1.spent ?? 0) * 0.25 * g.stFresh($1) : 0) }
        return jsRound(g.stSubs(b) * 35 * g.stU(b) + own + Double(g.stM(b, 15) * p.dc))
    }
    override func cut(_ g: Game, _ b: inout Business) { super.cut(g, &b); for i in g.stRunOf(b).mk.indices { b.stream?.mk[i].a *= 0.95 } }
    override func fx(_ g: Game, _ b: inout Business, _ e: JSON, _ w: [String: String]) { if e.has("subs") { let k = 1 + e["subs"].double; for i in g.stRunOf(b).mk.indices { let s = g.stRunOf(b).mk[i].s.map { $0 * k }; b.stream?.mk[i].s = s } } }
    override func tip(_ g: Game, _ b: Business) -> String {
        let p = g.stRunOf(b), a = g.stAppeal(b, p.home).a, x = g.stLeave(b, p.home, a)
        if a < 0.6 { return "There isn't enough to watch. Add a hit, or a bigger shelf." }
        if x.price > 1.35 { return "You charge more than people think it's worth." }
        if !p.app.contains("phone") || !p.app.contains("tv") { return "You're missing an app that half of your customers would use." }
        if (g.stMk(b, p.home)?.a ?? 0) < 0.3 { return "Hardly anybody knows your name yet. Advertise more." }
        if g.stNowRate(b) > 0.045 { return "Too many people leave. Open Keep People and fix the lowest bar." }
        if p.mk.count < 4 && b.capital > g.stM(b, 6) { return "You've outgrown one country. Launch in another." }
        if !p.titles.contains(where: { $0.mine == true }) { return "Licenses run out. Shows you make yourself don't." }
        return p.dub == 0 && p.mk.contains { g.stL($0.n).lang != "English" } ? "Half of your audience can't understand your shows. Add subtitles." : "Keep new shows coming and open one more country."
    }

    // MARK: Pages
    private func row(_ x: String, _ t: String, _ sub: String, _ icon: String, _ art: String, t2: String? = nil, bar: Int? = nil, tag: String? = nil, off: Bool = false) -> Block { .row(PageRow(act: "biz:pl_" + x, title: t, sub: sub, title2: t2, icon: icon, art: art, bar: bar, tag: tag, off: off)) }
    private func go(_ x: String, _ t: String, _ sub: String, _ art: String, bar: Int? = nil) -> Block { .row(PageRow(to: x, title: t, sub: sub, icon: "film", art: art, bar: bar)) }
    private func promo(_ g: Game, _ p: StreamRun) -> Block { row("promo", "Campaign", p.promo.map { g.stJ["promo"][$0][0].string } ?? "One a year", "party", "gift", off: p.promo != nil) }
    override func screen(_ g: Game, _ b: Business) -> [Block] {
        let p = g.stRunOf(b), J = g.stJ, n = p.mk.count, end = p.titles.filter { $0.mine != true && $0.left == 1 }.count, s = p.sport, price = J["price"][p.price][0].string
        let sport = s.map { $0.won == true ? "\($0.t) is yours this year" : $0.won == false ? "Lost this year's auction" : "\($0.t) · \($0.reg)" } ?? "Nothing on offer"
        return [.section("Your service"), row("subs", "Subscribers", "\(g.stN(g.stSubs(b))) · number \(g.stRank(b)) in the world", "people", "viewership"), go("bizworld", "World", "\(n) \(n == 1 ? "country" : "countries") · \(g.stNew(b).count) left to open", "globe"),
                go("bizrivals", "Rivals", "Who you're up against", "tl26_530"), go("bizchurn", "Keep People", g.stPc(g.stNowRate(b)) + " leave each month", "heart_plus"),
                .section("What's on"), go("bizshows", "Shows and Films", "\(p.titles.count) big titles" + (end > 0 ? " · \(end) about to run out" : ""), "tv"), go("bizoffers", "License a Hit", "\(p.offers.count) on the market", "tl26_291"),
                go("bizorig", "Originals", p.prod.isEmpty ? "Make your own" : "\(p.prod.count) being filmed", "clapperboard"), row("shelf", "The Shelf", "\(g.stShelfName(b)) · \(Fmt.money(g.stLibCost(b))) a year", "film", "tl26_339"),
                row("mgr", "Licensing Manager", p.mgr > 0 ? J["mgr"][p.mgr][0].string + ", signs shows for you" : "Not hired · renewals: " + J["renew"][p.renew].string.lowercased(), "id", "contract"), row("sport", "Live Sports", sport, "run", "tl26_471", off: s == nil || s?.won == false),
                .section("Money and people"), row("price", "Plans and Prices", "\(price) · standard \(g.stCents(b, g.stPlans(b, p.home)[1]))", "coin", "tl26_469"), row("ads", "Yearly Advertising", p.mkt > 0 ? Fmt.money(g.stAdMoney(b)) : "None", "megaphone", "publicity_stunt"), promo(g, p),
                go("bizapp", "App and Servers", g.stHost(b)[0].string, "tl26_054", bar: g.stSvcBar(b))]
    }
    private func title(_ g: Game, _ t: StTitle) -> Block {
        let made = (t.earn ?? 0) > 0 ? " · \(Fmt.money(t.earn!)) last year" : "", sub = t.mine == true ? (t.film == true ? "Film" : "Season \(t.sn ?? 1)") + (made.isEmpty ? " · new" : made) : ((t.left ?? 1) <= 1 ? "Runs out this year" : "\(t.left!) years left") + made
        return row("title|" + t.id, t.t, sub, "film", g.stJ["genre"][t.g].string, t2: "(\(t.g))", bar: jsRound(Double(t.q) * g.stFresh(t)))
    }
    private func shows(_ g: Game, _ name: String, _ L: [StTitle]) -> [Block] { L.isEmpty ? [] : [.section(name)] + L.sorted { ($0.earn ?? 0) > ($1.earn ?? 0) }.map { title(g, $0) } }
    override func page(_ g: Game, _ b: Business, _ id: String, _ arg: String) -> GamePage? {
        let p = g.stRunOf(b), J = g.stJ, own = p.titles.filter { $0.mine == true }, n = p.studio, slots = g.stSlots(b)
        switch id {
        case "bizshows":
            let lic = p.titles.filter { $0.mine != true }
            return GamePage("Shows and Films", [.card(nil, [.quiet("The bar is how strong a title still is. Everything fades with age, so keep new things coming.")])] + shows(g, "License runs out this year", lic.filter { ($0.left ?? 1) <= 1 }) + shows(g, "Your originals", own) + shows(g, "Licensed", lic.filter { ($0.left ?? 1) > 1 })
                + (p.titles.isEmpty ? [.card(nil, [.text("Nothing but the shelf. License a hit or make your own.")])] : []))
        case "bizoffers":
            let L: [Block] = p.offers.sorted { $0.q + $0.pop > $1.q + $1.pop }.map { x in row("offer|" + x.id, x.t, Fmt.money(g.stFee(b, x, 1)) + " a year" + (x.own == true ? " · yours" : x.star == true ? " · a legend" : ""), "film", J["genre"][x.g].string, t2: "(\(x.g))", bar: x.q) }
            return GamePage("License a Hit", [.card(nil, [.fact("Company capital", Fmt.money(b.capital)), .quiet("New shows come up every year. The bigger your audience, the more they ask.")]), .section("On the market")] + (L.isEmpty ? [.card(nil, [.text("Nothing left this year.")])] : L))
        case "bizorig":
            let filming: [Block] = p.prod.map { x in .card(nil, [.fact(x.t + (x.film ? "" : ", season \(x.sn)"), "Next year"), .fact(x.g + (x.film ? " film" : " series"), Fmt.money(x.cost))]) }
            return GamePage("Originals", [row("make", "Make an Original", "\(max(0, slots - p.prod.count)) more this year", "spark", "clapperboard", off: p.prod.count >= slots), row("studio", n > 0 ? "Your Studio" : "Build a Studio", n > 0 ? "Level \(n) of 5" : "Better shows for less", "home", "tl26_487", bar: n > 0 ? n * 20 : nil)]
                + (filming.isEmpty ? [] : [.section("Filming now")] + filming) + (own.isEmpty ? [.card(nil, [.quiet("Your own shows never run out, play in every country and can win awards.")])] : shows(g, "Yours forever", own)))
        case "bizworld":
            let left = g.stNew(b)
            var L: [Block] = [.card(nil, [.fact("Your countries", "\(p.mk.count) of \(g.stT.all.count)"), .fact("Subscribers", g.stN(g.stSubs(b))), .fact("You can open", "\(g.stSlotsLeft(b)) more this year")])]
            if left.count > 2 { L.append(row("many", "Open Several at Once", "A whole region in one go", "globe", "plane_jet")) }
            L += [row("dub", "Subtitles and Dubs", ["Off", "Subtitles on", "Dubbed voices"][p.dub], "chat", "tl26_193"), .section("You're in")]
            for k in p.mk.sorted(by: { g.stIn($0) > g.stIn($1) }) {
                let x = g.stIn(k) / g.stRoom(b, k.n) * 100, part = x < 10 ? String(format: "%.1f", x) : "\(jsRound(x))"
                L.append(row("land|" + k.n, k.n, k.w != nil ? "Opening this year" : "\(g.stN(g.stIn(k))) · \(part)% of the market", "globe", "globe", bar: min(100, jsRound(x * 2))))
            }
            for r in J["regs"].strings {
                let M = left.filter { g.stL($0).reg == r }.sorted { g.stLandWorth($0) > g.stLandWorth($1) }; if M.isEmpty { continue }
                L.append(.section(r)); L += M.map { n in let lock = g.stLock(b, n); return row("land|" + n, n, lock ? "Needs \(g.stN(g.stL(n).need * 1e6)) subscribers" : "\(Fmt.money(g.stLaunch(b, n))) · \(Fmt.trim(g.stL(n).hh)) million homes", "globe", "map_pin", tag: lock ? "🔒" : nil) }
            }
            return GamePage("World", L)
        case "bizrivals":
            let L = (p.riv.map { (Optional($0), g.stRivalSubs($0)) } + [(nil, g.stSubs(b))]).sorted { $0.1 > $1.1 }, top = max(1, L[0].1)
            return GamePage("Rivals", L.enumerated().map { k, x in row(x.0.map { "rival|" + $0.id } ?? "subs", "\(k + 1). \(x.0.map { g.stRivalD($0)[0].string } ?? b.name)", "\(g.stN(x.1)) subscribers" + ((x.0?.lv ?? 1) < 0.9 ? " · price cuts" : ""), "tv", x.0 != nil ? "tv" : "fame_star", bar: max(2, jsRound(x.1 / top * 100))) })
        case "bizchurn":
            // Why people leave, worst first, and what you can do about it.
            var t = 0.0, v = [Double](repeating: 0, count: 5); for k in p.mk { let x = g.stLeave(b, k.n), w = g.stIn(k) + 1000; t += w; for (i, y) in [x.shows, x.price, x.service, x.rivals, x.you].enumerated() { v[i] += y * w } }
            v = v.map { $0 / max(1, t) }; let bars: [Double] = [(1.6 - v[0]) * 100, (2.2 - v[1]) * 100 / 1.4, (1.4 - v[2]) * 250, (1.3 - v[3]) * 333, (1.4 - v[4]) * 125], names = ["Your shows", "Your prices", "No buffering", "Calm rivals", "Your perks"]
            let app: [Block] = [("recs", "spark", "brain"), ("offline", "phone", "suitcase")].map { k, icon, art in row("app|" + k, J["app"][k][0].string, p.app.contains(k) ? "Running" : J["app"][k][2].string, icon, art) }
            return GamePage("Keep People", [.card(nil, [.fact("Leave each month", g.stPc(g.stNowRate(b)))] + (p.last.map { [.fact("Left last year", g.stN($0.left))] } ?? []) + names.indices.map { .stat(names[$0], clamp(jsRound(bars[$0]))) } + [.quiet("Low bars are why people cancel.")]), .section("What you can do"),
                row("loyal", "Yearly Plan", p.loyal == true ? "On · fewer leave, a bit less income" : "Off", "coin", "tl26_470"), row("help", "Support Team", p.help == true ? "Answering calls" : "Not hired", "chat", "job_receptionist"), row("rules", "House Rules", "Sharing: " + J["share"][p.share][0].string.lowercased(), "doc", "contract")]
                + app + [promo(g, p), row("price", "Plans and Prices", J["price"][p.price][0].string, "coin", "tl26_469")])
        case "bizapp":
            return GamePage("App and Servers", [.card(nil, [.fact("Homes you can reach", "\(jsRound(g.stReach(b) * 100))%"), .stat("No buffering", g.stSvcBar(b))]), row("host", "Streaming Supplier", "\(g.stHost(b)[0].string) · \(jsRound(g.stCrash(b) * 100))% crash risk", "globe", "tl26_532"),
                row("dc", "Data Centers", p.dc > 0 ? "\(p.dc) · carry \(jsRound(g.stOwnShare(b) * 100))% of your people" : "Your own machines", "home", "tl26_049"), .section("The app")]
                + J["app"].pairs.map { k, x in let on = p.app.contains(k); return row("app|" + k, x[0].string, (on ? "Built" : Fmt.money(g.stM(b, x[1].double))) + " · " + x[2].string.lowercased(), "phone", x[3].string, tag: on ? "✓" : nil) })
        default: return nil
        }
    }
    override func dev(_ g: Game, _ b: inout Business, _ k: String) -> String {
        switch k {
        case "s1": return g.stForce(&b, 1e6)
        case "s50": return g.stForce(&b, 5e7)
        case "top": return g.stForce(&b, (g.stRunOf(b).riv.map(g.stRivalSubs).max() ?? 0) * 1.1)
        case "world": for n in g.stNew(b) { b.stream?.mk.append(StLand(n: n, s: [0, 0, 0], a: 0.3)) }; return "Open in all \(g.stRunOf(b).mk.count) countries."
        case "offers": var p = g.stRunOf(b); g.stOffers(&p); b.stream = p; return "\(p.offers.count) new shows are up for license."
        case "hit":
            let t = g.stOwnName(&b, "Drama", false); g.stRelease(&b, StProd(g: "Drama", film: false, bud: 2, star: 1, t: t)); let i = g.stRunOf(b).titles.count - 1
            b.stream?.titles[i].q = 92; b.stream?.titles[i].pop = 95; return "\(t) is out, with a quality of 92."
        case "expire": var n = 0; for i in g.stRunOf(b).titles.indices where b.stream?.titles[i].mine != true { b.stream?.titles[i].left = 1; n += 1 }; return "\(n) licenses end when this year does."
        case "war": for i in g.stRunOf(b).riv.indices { b.stream?.riv[i].lv = 0.7 }; return "Every rival cut its prices by 30%."
        case "crash": b.stream?.boom = true; return "The servers will crash next year."
        default: return "That isn't available."
        }
    }
}
