import SwiftUI
import Observation

/// Holds the live game, runs engine calls, shows popups and auto-saves.
@Observable
@MainActor
final class GameStore {
    private(set) var game: Game
    /// Bumped after every change so views refresh (the engine itself is plain Foundation).
    private(set) var rev = 0
    var modal: Modal? { didSet { if modal == nil, let was = oldValue { readCard(was); if !modalQueue.isEmpty { modal = modalQueue.removeFirst() } } } }
    var modalQueue: [Modal] = []
    var statDelta: [String: Int] = [:]
    /// The +/- next to the main stat bars. Everything done while a menu or prompt covers the bars is added up from what the player last saw,
    /// so leaving shows one net change. A turn that changed nothing clears the old numbers; only looking around keeps them. Web twin: `statNet`.
    private var statSeen: [String: Int]?
    private var statActed = false
    /// True while a menu page is open over the main screen (set by MainView).
    var pagesOpen = false
    private func resetStatDelta() { statDelta = [:]; statSeen = nil; statActed = false }
    func statNet() {
        let c = game.c, now = ["Health": c.st.health, "Mood": c.st.mood, "Smarts": c.st.smarts, "Charm": c.st.charm, "Fitness": c.fit, "Fame": game.fame]
        let was = statSeen ?? now, d = now.filter { $0.value != was[$0.key] }.reduce(into: [String: Int]()) { $0[$1.key] = $1.value - (was[$1.key] ?? $1.value) }
        if !d.isEmpty { statActed = true }
        if statActed && statDelta != d { statDelta = d }
        if statSeen == nil { statSeen = now }
        if !pagesOpen && popupKey == nil && !needsSetup && (c.alive || menuOverGrave) { statSeen = now; statActed = false }
    }
    /// The Finances summary popup.
    var financesOpen = false
    var adoptOpen = false
    var listing: ListingForm? = nil
    /// A screen to open after a popup choice (e.g. graduation); the main view consumes it.
    var navRequest: Route?
    /// The purchase prompt shown before anything is bought.
    var buy: PurchaseInfo?
    /// Person id while the proposal prompt (ring + venue pickers) is open.
    var proposeFor: String?
    /// A running license exam (quiz popup).
    var exam: Exam?
    /// Property ref while the Home Improvement prompt is open.
    var upgradeFor: String?
    /// Borrow popup state (amount and term) while the bank quote is open.
    var loanDraft: LoanDraft?
    /// True while the Emigrate popup (country dropdown, passport and approval buttons) is open.
    var emigrateOpen = false
    /// True while the Relocate popup (city dropdown) is open.
    var relocateOpen = false
    /// Trip kind ("vacation", "cruise", "fantasy") while the trip-planning popup is open.
    var tripKind: String?
    var toast: String?
    /// The crime popup (target + extras dropdowns) while it's open.
    var crimeForm: CrimeForm?
    /// The riot mini-game while it's running.
    /// The snake riot mini-game (parked until character portraits; riots are a prompt for now).
    var riotOpen = false
    /// Hurt feedback: bumped each time you get hit; `hurtHits` is how many red pulses / haptic taps to play.
    var hurtTick = 0
    var hurtHits = 1
    private var pendingHits = 0
    private var hpAt: (h: Int, age: Int, who: String)?
    var needsSetup: Bool
    /// The developer drawer: open or not, its open group and what was typed in its search.
    var devOpen = false
    var devSection = ""
    var devQuery = ""
    let contentError: String?
    private let saveURL: URL
    private let undoURL: URL
    /// The past years this life can go back to.
    private(set) var past = PastYears()
    /// The choice ticked in the turn-back-the-clock prompt (years ago) while it is open.
    var backYears: Int?
    var backChoices: [(ago: Int, age: Int)] { past.choices(at: game.c.age) }
    var canUndo: Bool { !past.isEmpty }

    // New-life setup choices
    var form = SetupForm()
    /// The open page of the new-life screen: "stats" (Attributes), "look" (Appearance) or nil.
    var setupPage: String?
    /// True when there is a life to go back to (so the setup screen shows a close button).
    var canCancelSetup: Bool { !blank }
    /// True until the first life is started: the game holds a placeholder nobody is playing.
    private var blank = true

    // Main menu: kept lives and settings
    private(set) var library = GameLibrary()
    var settings = GameSettings() { didSet { Motion.off = !settings.animations; if let d = try? JSONEncoder().encode(settings) { UserDefaults.standard.set(d, forKey: GameStore.settingsKey) } } }
    private static let settingsKey = "truelife-settings-v1"
    private let libraryURL: URL
    /// Achievement cards waiting to slide in, the one showing, and what was last saved (see Core/Achievements.swift).
    private(set) var achShown: AchCard?
    private var achQueue: [AchCard] = []
    private var achSaved = AchStore()
    private let achURL: URL
    /// The gravestone already read to the end, so coming back from the menu doesn't start it over.
    var graveSeen = ""
    var graveKey: String { "\(c.first)|\(c.last)|\(c.age)|\(game.s.gen ?? 1)" }
    /// True while the main menu is open over a finished life.
    var menuOverGrave = false
    /// Bumped when another life takes over, so the open pages close.
    private(set) var homeTick = 0

    init() {
        var error: String?
        let catalog: Catalog
        do { catalog = try Catalog.load(bundle: .main) }
        catch let e { catalog = Catalog(events: [], jobs: [], world: .null); error = String(describing: e) }
        contentError = error
        let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        saveURL = dir.appendingPathComponent("truelife-save-v3.json")
        undoURL = dir.appendingPathComponent("truelife-undo-v3.json")
        libraryURL = dir.appendingPathComponent("truelife-library-v1.json")
        achURL = dir.appendingPathComponent("truelife-achievements-v1.json")
        if let d = try? Data(contentsOf: libraryURL), let l = try? JSONDecoder().decode(GameLibrary.self, from: d) { library = l }
        if let d = UserDefaults.standard.data(forKey: GameStore.settingsKey), let x = try? JSONDecoder().decode(GameSettings.self, from: d) { settings = x; Motion.off = !x.animations }
        if let d = try? Data(contentsOf: undoURL) { past = PastYears.read(d) }
        let g = Game(catalog: catalog)
        if let data = try? Data(contentsOf: saveURL), let st = try? JSONDecoder().decode(GameState.self, from: data), st.v == GameState.version {
            g.s = st; g.tidyOldSave(); g.settleFaces(); needsSetup = false; blank = false
        } else { needsSetup = true }
        if let d = try? Data(contentsOf: achURL), let a = try? JSONDecoder().decode(AchStore.self, from: d) { g.ach = a; achSaved = a }
        game = g
        form = g.rollSetup()
        unreadCards()
    }

    /// Which prompt is on screen (nil = none), in the order `PopupHost` shows them. A new key means a new prompt, so it animates in;
    /// tables, races and fights keep one key while they play.
    var popupKey: String? {
        _ = rev
        if backYears != nil { return "clock" }
        if let m = modal { return "result|\(m.title)|\(m.body)" }
        if let p = game.s.pending { return "event|\(p.kind)|\(p.title)|\(p.text)" }
        if game.race != nil { return "race" }
        if game.casino != nil { return "casino" }
        if riotOpen { return "riot" }
        if let f = crimeForm { return "crime|" + f.id }
        if game.s.fight != nil { return "fight" }
        if game.s.rent != nil { return "applicant" }
        if listing != nil { return "listing" }
        if adoptOpen, game.c.adoptPool != nil { return "adopt" }
        if financesOpen { return "finances" }
        if let b = buy { return "buy|\(b.sid)|\(b.lid)|\(b.title)|\(b.desc)" }
        if exam != nil { return "exam" }
        if upgradeFor != nil { return "upgrade" }
        if loanDraft != nil { return "loan" }
        if tripKind != nil { return "trip" }
        if relocateOpen { return "relocate" }
        if emigrateOpen { return "emigrate" }
        if proposeFor != nil { return "propose" }
        return nil
    }

    var c: Character { game.c }
    var isDead: Bool { !game.c.alive }

    /// Runs one player action, shows its popup or a short notice.
    func run(_ f: () -> Result) {
        let r = f()
        if r.ok && r.ask == nil { statActed = true }
        if let e = r.exam { exam = e; modal = nil; changed(); return }
        if let a = r.ask { buy = a; modal = nil; changed(); return }
        if let l = r.loan { loanDraft = l; modal = nil; changed(); return }
        if game.s.fight != nil { modal = nil; changed(); return }
        if let m = r.modal { modal = m } else if !r.ok && !r.m.isEmpty { toast = r.m }
        changed()
    }
    func confirmPropose(ring: Int, venue: String) {
        guard let id = proposeFor else { return }
        let r = game.proposeTo(id, ring: ring, venue: venue)
        if r.ok { proposeFor = nil }
        run { r }
    }
    func answerExam(_ i: Int) {
        guard var e = exam else { return }
        if i == e.qs[e.i].a { e.right += 1 }
        e.i += 1
        if e.i < e.qs.count { exam = e; rev += 1; return }
        exam = nil
        run { game.runActivity(e.act, "\(e.right)/\(e.qs.count)") }
    }
    func confirmPerson(_ mode: String, _ value: Int, split: [Int] = []) {
        guard let b = buy else { return }
        buy = nil
        if b.sid == "biz" {
            if mode == "cancel" { changed(); return }
            // A card with both dropdowns and a slider sends the slider after the dropdowns.
            run { game.bizAction(mode, value, b.rangeMax > 0 && !split.isEmpty ? split + [value] : split) }; return
        }
        if b.sid == "dir" {
            if mode == "cancel" { changed(); return }
            let had = game.c.dir?.proj != nil
            run {
                let r = game.dirAction(mode, split.isEmpty ? [value] : split)
                if !had && game.c.dir?.proj != nil { navRequest = .director("home") }
                else if r.ok, mode.hasPrefix("newDo") || mode.hasPrefix("sequel"), let id = game.c.dir?.sid { navRequest = .director("script|\(id)") }
                return r
            }; return
        }
        if b.sid == "page" { if mode == "cancel" { changed() } else { run { game.pageAct(b.lid + mode, split.isEmpty ? [value] : split) } }; return }
        if b.sid == "wr" { if mode == "cancel" { changed() } else { run { game.writeAct(mode) } }; return }
        if b.sid == "social" { run { game.socDo(b, mode, value) }; return }
        if b.sid == "staffterm" { run { game.staffTermConfirm(b, value) }; return }
        run { game.personDo(b, mode, value) }
    }
    func confirmBuy(_ mode: String) {
        guard let b = buy else { return }
        buy = nil
        if b.sid == "life" { lifeAct(b.lid, mode); return }
        if b.sid == "fame" {
            if mode == "cancel" { changed(); return }
            run { game.fameAction(mode) }; return
        }
        if b.sid == "casting" {
            if mode == "cancel" { changed(); return }
            let wasActive = game.c.actor?.show != nil || game.c.actor?.film != nil
            run {
                let result = game.actorAction(mode)
                if result.ok && !wasActive && (game.c.actor?.show != nil || game.c.actor?.film != nil) { navRequest = .casting("actor") }
                return result
            }; return
        }
        if b.sid == "er" {
            if mode == "cancel" { changed(); return }
            run { game.runActivity("er", mode) }; return
        }
        if b.sid == "kid" {
            if mode == "cancel" { changed(); return }
            let p = b.lid.split(separator: "|", maxSplits: 1, omittingEmptySubsequences: false).map(String.init)
            run { game.runActivity(p[0], p.count > 1 && !p[1].isEmpty ? p[1] : nil, kidPay: mode) }; return
        }
        if b.sid == "lotto" { if mode == "cancel" { changed(); return }; run { game.lotteryBuy(Int(mode) ?? 0) }; return }
        if b.sid == "pet" { run { game.act(5) { game.petBuy(b.lid) } }; return }
        if b.act == "loan" { run { game.loanPayoff(mode) }; return }
        if b.act == "pilottrain" { run { game.pilotTrain(mode) }; return }
        if b.act == "staff" || b.act == "staffride" {
            let parts = mode.split(separator: "|").map(String.init)
            guard parts.count >= 2 else { changed(); return }
            if b.act == "staffride" { run { game.useGarage(Int(parts[0]) ?? -1, withStaff: parts[1] == "staff") } }
            else { run { parts[1] == "fire" ? game.staffFire(parts[0]) : game.staffHire(parts[0], cert: parts.count > 2 ? parts[2] : nil) } }
            return
        }
        if b.act == "school" { if mode == "cancel" { changed(); return }; run { game.schoolAct(mode) }; return }
        if b.act != nil { run { game.propAct(mode) }; return }
        run { game.buyListing(b.sid, b.lid, mortgage: mode == "mortgage", finance: mode == "loan") }
    }
    func confirmLoan() {
        guard let d = loanDraft else { return }
        let r = game.takeLoan(d.amt, d.yrs)
        if r.ok { loanDraft = nil }
        run { r }
    }
    func casinoOpen(_ g: String) { run { game.casinoOpen(g) } }
    /// Runs a casino table move, then refreshes and saves.
    func casinoDo(_ f: () -> Void) { withAnimation(.easeOut(duration: 0.2)) { f(); changed() } }
    func ageUp() {
        if game.s.pending == nil && game.c.alive { past.add(game.s); savePast() }
        game.notices = []; game.ageUp(); statActed = true
        game.s.mq = game.c.alive && !game.notices.isEmpty ? game.notices : nil; game.notices = []
        unreadCards(); changed()
    }
    /// Birthday cards are saved until you close them, so quitting the app doesn't lose any.
    private func unreadCards() { game.casino = game.c.alive ? game.s.table : nil; modalQueue = game.c.alive ? game.s.mq ?? [] : []; modal = modalQueue.isEmpty ? nil : modalQueue.removeFirst() }
    private func readCard(_ m: Modal) {
        guard let i = game.s.mq?.firstIndex(of: m) else { return }
        game.s.mq!.removeFirst(i + 1); if game.s.mq!.isEmpty { game.s.mq = nil }
        if let data = try? JSONEncoder().encode(game.s) { try? data.write(to: saveURL, options: .atomic) }
    }
    private func savePast() {
        if past.isEmpty { try? FileManager.default.removeItem(at: undoURL) }
        else if let d = try? JSONEncoder().encode(past) { try? d.write(to: undoURL, options: .atomic) }
    }
    private func clearUndo() { past = PastYears(); backYears = nil; savePast() }
    /// A saved life's past years wait in their own file while another life is played.
    private func yearsURL(_ id: String) -> URL { undoURL.deletingLastPathComponent().appendingPathComponent("truelife-years-\(id).json") }
    private func yearsKeep(_ id: String) { if !past.isEmpty, let d = try? JSONEncoder().encode(past) { try? d.write(to: yearsURL(id), options: .atomic) } }
    private func yearsDrop(_ id: String) { try? FileManager.default.removeItem(at: yearsURL(id)) }
    private func yearsTake(_ id: String) { if let d = try? Data(contentsOf: yearsURL(id)) { past = PastYears.read(d) }; yearsDrop(id); savePast() }
    /// Opens the turn-back-the-clock prompt (the minus button).
    func openBack() { if let o = backChoices.first { backYears = o.ago; rev += 1 } }
    /// Returns the life to how it was the chosen number of years ago.
    func goBack() {
        guard let n = backYears, let st = past.goBack(to: game.c.age - n) else { return }
        let lid = game.s.lid
        game.s = st; game.s.lid = st.lid ?? lid; game.tidyOldSave(); resetStatDelta()
        game.s.rng = Mulberry(seed: UInt32.random(in: 1...UInt32.max)) // re-roll: the next years can go differently
        savePast(); backYears = nil
        modalQueue = []; modal = nil; buy = nil; exam = nil; loanDraft = nil; tripKind = nil; relocateOpen = false; emigrateOpen = false; proposeFor = nil; upgradeFor = nil; toast = nil
        changed()
    }
    /// Names the new babies, or says why these names can't be used.
    func nameBabies(_ names: [String]) -> String? {
        guard game.s.pending?.kind == "babyname" else { return nil }
        game.s.pending!.names = names
        if let no = game.babyNameStop(game.s.pending!) { return no }
        game.choose(0); modal = nil; changed(); return nil
    }
    /// Acceptance speech: store the slider values, then resolve it like any other prompt.
    func giveSpeech(_ g: Int, _ l: Int, _ sm: Int) {
        game.s.pending?.sl = [g, l, sm]; choose(0)
    }
    func choose(_ i: Int) {
        let before = game.s.log.last?.e.count ?? 0, beforeAge = game.s.log.count
        let wasDrive = game.s.pending?.kind == "drive", wasJustice = ["arrest", "lawyer", "plea", "trial"].contains(game.s.pending?.kind ?? "")
        let wasGrad = game.s.pending?.kind == "grad", gradC = game.s.pending?.id == "gradc"
        let old = game.c, fame = game.fame
        game.choose(i); statActed = true
        if wasGrad {
            modal = nil
            navRequest = (gradC ? [Route.programs, Route.sector("board")] : [Route.programs, Route.sector("board"), Route.military])[safe: i]
            changed(); return
        }
        if game.s.fight != nil { modal = nil; changed(); return }
        if wasDrive && i == 0 { modal = nil; run { game.runActivity("license") }; return }
        // Moving straight on to the lawyer or plea prompt: no popup in between.
        if wasJustice && game.verdict == nil && ["lawyer", "plea"].contains(game.s.pending?.kind ?? "") { modal = nil; changed(); return }
        // Premiere and awards steps run back to back; only the final result gets a popup.
        if game.verdict == nil && ["carpet", "award"].contains(game.s.pending?.kind ?? "") { modal = nil; changed(); return }
        // Show what happened as a result popup.
        if let y = game.s.log.last, game.s.log.count == beforeAge, y.e.count > before {
            let e = y.e[before...]
            modal = Modal(kicker: nil, title: "Result", body: e.map { $0.text }.joined(separator: "\n\n"), tone: "", bars: Array(game.statChanges(old, oldFame: fame).prefix(5)), money: 0)
            if let v = game.verdict {
                modal?.kicker = game.verdictKicker ?? "Justice"; modal?.title = v.0; modal?.tone = v.1
                modal?.rows = game.verdictRows ?? []; modal?.meters = game.verdictMeters; modal?.art = game.verdictArt
            }
        }
        game.verdict = nil; game.verdictRows = nil; game.verdictMeters = []; game.verdictArt = nil; game.verdictKicker = nil
        changed()
    }
    /// One move on a deployment minefield: "dig", "flag" or "detect".
    func mine(_ kind: String, _ i: Int, held: Bool = false) {
        guard modal == nil, let f = game.s.pending?.field else { return }
        #if canImport(UIKit)
        if held && settings.buzz && i < f.open.count && f.open[i] == 0 { UIImpactFeedbackGenerator(style: .medium).impactOccurred() }
        #endif
        if let card = game.mineMove(kind, i) { modal = card; statActed = true }
        changed()
    }
    func mineMode(_ mode: String) { game.mineMode(mode); changed() }
    func mineDesert() { if let card = game.mineDesert() { modal = card; statActed = true }; changed() }
    /// Plays one fight round; when the fight ends, shows the result popup.
    func fightDo(_ f: () -> FightEnd?) {
        let before = game.c
        if let end = f() { modal = game.fightModal(end, before: before); if end.hits > 0 { pendingHits = end.hits } }
        changed()
    }
    /// Opens the crime popup (or runs crimes that need no target).
    func openCrime(_ id: String) {
        if let f = game.crimeForm(id) { crimeForm = f; rev += 1 } else { run { game.crimeAct(id) } }
    }
    func commitCrime(_ target: Int, _ extras: [String: Int]) {
        guard let f = crimeForm else { return }
        crimeForm = nil
        run { game.crimeCommit(f, target, extras) }
    }
    func startRiot() {
        let r = game.riotPrompt()
        if !r.ok { toast = r.m }
        changed()
    }
    func endRiot(_ joined: Int, _ won: Bool) { riotOpen = false; changed() }
    func surprise() {
        guard let p = game.s.pending else { return }
        let ok = p.choices.filter { $0.ok }
        if let pick = ok.randomElement() { choose(pick.id) }
    }
    func startLife() {
        guard keepLife() else { return }
        let f = form
        game.newLife(f.first.trimmingCharacters(in: .whitespaces), f.last.trimmingCharacters(in: .whitespaces), f.gender,
                     country: f.country, city: f.city, wealth: f.wealth.isEmpty ? nil : f.wealth, stats: f.stats, look: f.look)
        freshLife(); changed()
    }
    func randomizeForm() { let was = form; form = game.rollSetup(); form.wealth = was.wealth; form.adultPreview = was.adultPreview; form.stats = was.stats; form.look = was.look; rev += 1 }
    /// Death screen: continue the family as one of your children.
    func continueAs(_ id: String) {
        resetStatDelta()
        let gone = game.pastInfo, r = game.continueAs(id)
        if !r.ok { toast = r.m; rev += 1; return }
        library.remember(gone); saveLibrary(); game.s.lid = nil
        clearUndo(); modal = nil; modalQueue = []; changed()
    }
    /// Death screen: start a random new life right away.
    func quickLife() { guard keepLife() else { return }; game.newLife(nil, nil, nil); freshLife(); changed() }
    func startOver() { setupPage = nil; form = game.rollSetup(); needsSetup = true; rev += 1 }
    func cancelSetup() { needsSetup = false; menuOverGrave = false; rev += 1 }
    func changed() {
        game.settleFaces()
        achTick()
        rev += 1
        statNet(); hurtCheck()
        save()
    }
    private func save() { game.s.table = game.casino?.phase == "play" ? game.casino : nil; if let data = try? JSONEncoder().encode(game.s) { try? data.write(to: saveURL, options: .atomic) } }
    /// Leaving the app keeps what a screen drew up (rivals, seats, inmates), so closing it can't deal them again.
    func leaving() { if !needsSetup && !blank { save() } }
}

/// The card that slides in from the top when an achievement is earned.
struct AchCard: Equatable { let id = UUID(); var art: String, tier: String, top: String, name: String, sub: String }

extension GameStore {
    /// After every change: awards what was earned, saves it, and lines up the cards.
    private func achTick() {
        guard !needsSetup, !blank else { return }
        game.achPast = library.past.map { $0.info.country }
        let won = game.achGiven + game.achCheck(); game.achGiven = []
        if won.count > 2 { achQueue.append(AchCard(art: "award_trophy", tier: "g", top: "Achievements earned", name: "\(won.count) at once!", sub: won.prefix(2).map(\.name).joined(separator: ", ") + " and more")) }
        else { achQueue += won.map { AchCard(art: $0.art, tier: $0.tier, top: "Achievement earned", name: $0.name, sub: game.achHow($0)) } }
        if game.ach != achSaved, let d = try? JSONEncoder().encode(game.ach) { achSaved = game.ach; try? d.write(to: achURL, options: .atomic) }
    }
    /// Shows the next card once no prompt is in the way. `AchHost` asks for it whenever a prompt closes.
    func achNext() {
        guard achShown == nil, popupKey == nil, !achQueue.isEmpty else { return }
        achShown = achQueue.removeFirst(); let id = achShown?.id
        DispatchQueue.main.asyncAfter(deadline: .now() + 3.8) { [weak self] in
            guard let self, self.achShown?.id == id else { return }
            self.achShown = nil
            DispatchQueue.main.asyncAfter(deadline: .now() + Motion.close) { self.achNext() }
        }
    }
    func achOpen() { achShown = nil; achQueue = []; guard popupKey == nil else { return }; if isDead { openMenuFromGrave() }; navRequest = .page("achievements"); rev += 1 }
}

// MARK: - Main menu: saved lives and past lives
extension GameStore {
    /// Past lives, newest first. A life that just ended counts as soon as you open the list, and can still be undone until you leave it.
    var pastLives: [PastLife] {
        guard !blank, !game.c.alive else { return library.past }
        var now = game.pastInfo; now.info.id = "now"
        return [now] + library.past
    }
    @discardableResult private func saveLibrary() -> Bool {
        guard let d = try? JSONEncoder().encode(library) else { return false }
        return (try? d.write(to: libraryURL, options: .atomic)) != nil
    }
    private func noRoom(_ m: String) { modal = Modal(kicker: "My Lives", title: "No room", body: m, tone: "no"); rev += 1 }
    /// Keeps the current life before another one takes its place. False (with a popup) if it couldn't be kept.
    private func keepLife(swapping: Bool = false) -> Bool {
        if blank { return true }
        let old = library
        if let m = library.keep(game, swapping: swapping) { noRoom(m); return false }
        if !saveLibrary() { library = old; noRoom("There is no room left to save this life. Delete a saved life first."); return false }
        if game.c.alive { yearsKeep(game.lifeId) }
        return true
    }
    /// Another life is on screen now: drop every prompt and page of the last one.
    private func freshLife() {
        resetStatDelta(); clearUndo(); blank = false; needsSetup = false; menuOverGrave = false; graveSeen = ""
        game.casino = nil; game.race = nil; game.notices = []; modalQueue = []; modal = nil; buy = nil; exam = nil; loanDraft = nil; tripKind = nil; crimeForm = nil; listing = nil
        relocateOpen = false; emigrateOpen = false; financesOpen = false; adoptOpen = false; proposeFor = nil; upgradeFor = nil; toast = nil; navRequest = nil
        homeTick += 1
    }
    func openLife(_ id: String) {
        guard let l = library.lives.first(where: { $0.id == id }) else { return }
        var b = PurchaseInfo(sid: "life", lid: id, icon: "id", title: l.info.name, cat: "My Lives", desc: game.c.alive ? "Pick up where you left off? The life you're playing now is saved." : "Pick up where you left off?")
        b.rows = [("Age", "\(l.info.age)"), ("Occupation", l.info.occ), ("Cash", Fmt.money(l.info.money))]
        b.buttons = [("Play this life", "play"), ("Delete this life", "ask")]
        buy = b; rev += 1
    }
    func lifeAct(_ id: String, _ mode: String) {
        guard let l = library.lives.first(where: { $0.id == id }) else { rev += 1; return }
        switch mode {
        case "ask":
            var b = PurchaseInfo(sid: "life", lid: id, icon: "x", title: "Delete this life?", cat: "My Lives", desc: "\(l.info.name), age \(l.info.age), will be gone for good.")
            b.buttons = [("Delete for good", "del")]
            buy = b
        case "del":
            library.lives.removeAll { $0.id == id }; saveLibrary(); yearsDrop(id)
        case "play":
            guard keepLife(swapping: true) else { return }
            game.s = l.s; game.s.lid = id; game.tidyOldSave(); freshLife(); yearsTake(id); unreadCards(); changed()
            library.lives.removeAll { $0.id == id }; saveLibrary()
        default: break
        }
        rev += 1
    }
    func openMenuFromGrave() { menuOverGrave = true; navRequest = .menu; rev += 1 }
}

extension GameStore {
    /// Plays the hurt feedback when health drops without aging up: a lost fight plays one pulse per punch;
    /// other injuries (accidents, prison fights, risky activities) play one, or two for a big hit.
    func hurtCheck() {
        let c = game.c, who = "\(c.first)|\(c.last)|\(game.s.gen ?? 1)", was = hpAt
        hpAt = (c.st.health, c.age, who)
        let n = max(pendingHits, game.hits); pendingHits = 0; game.hits = 0
        guard c.alive, !needsSetup else { return }
        if n > 0 { hurt(n); return }
        if let w = was, w.who == who, w.age == c.age, c.st.health < w.h - 1 { hurt(w.h - c.st.health >= 15 ? 2 : 1) }
    }
    func hurt(_ n: Int) {
        hurtHits = max(1, min(3, n)); hurtTick += 1
        #if canImport(UIKit)
        guard settings.buzz else { return }
        let gen = UIImpactFeedbackGenerator(style: .heavy)
        gen.prepare()
        for i in 0..<hurtHits {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.42 * Double(i)) { gen.impactOccurred(intensity: 1) }
        }
        #endif
    }
}

extension Array {
    subscript(safe i: Int) -> Element? { i >= 0 && i < count ? self[i] : nil }
}
