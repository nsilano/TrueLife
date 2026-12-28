import Foundation

// MARK: - People

public struct Person: Codable, Identifiable, Equatable {
    public var id: String
    public var first: String
    public var last: String
    public var g: String            // "male" | "female"
    public var rel: String          // mother father sibling partner spouse friend child pet
    public var age: Int
    public var close: Int
    public var alive = true
    public var looks: Int? = nil
    public var smarts: Int? = nil
    public var wealth: Int? = nil
    public var crazy: Int? = nil
    public var species: String? = nil
    public var life: Int? = nil
    public var breed: String? = nil
    public var color: String? = nil
    public var mo: Int? = nil
    public var pk: String? = nil
    public var hl: Int? = nil
    public var hp: Int? = nil
    public var sm: Int? = nil
    public var cz: Int? = nil
    public var actorContact: Bool? = nil
    public var actorBonded: Bool? = nil
    /// You chose to stay in touch after the project, and the age the project wrapped.
    public var kept: Bool? = nil
    public var wrapAge: Int? = nil
    public var actorRelation: String? = nil
    public var actorFame: Int? = nil
    /// How well they act, once a director has seen them.
    public var actSkill: Int? = nil
    public var birthControl: Bool? = nil
    public var occ: String? = nil
    public var income: Int? = nil
    public var liveIn: Bool? = nil
    public var met: Int? = nil
    public var talked: Int? = nil
    public var dealt: Int? = nil
    public var grudge: Bool? = nil
    public var comp: Int? = nil
    public var doc: Int? = nil
    public var movied: Int? = nil
    public var spent: Int? = nil
    public var played: Int? = nil
    /// The saved face (see Core/Faces.swift), and a hairstyle picked for a new life.
    public var dna: [Int]? = nil
    public var look: [String: Int]? = nil
}

// MARK: - Character parts

public struct Stats: Codable, Equatable {
    public var health = 90, mood = 70, smarts = 50, charm = 50, energy = 100
    public subscript(k: String) -> Int {
        get { switch k { case "health": return health; case "mood": return mood; case "smarts": return smarts; case "charm": return charm; default: return energy } }
        set { switch k { case "health": health = newValue; case "mood": mood = newValue; case "smarts": smarts = newValue; case "charm": charm = newValue; default: energy = newValue } }
    }
}

public struct Degree: Codable, Equatable {
    public var id: String
    public var name: String
    public var field: String
    public var level: Int
    public var school: String? = nil
}

public struct Education: Codable, Equatable {
    public var stage = "none"
    public var grades = 65
    public var diploma = false
    public var degree: String? = nil
    public var major: String? = nil
    public var year = 0
    public var dropped = false
    public var degrees: [Degree] = []
    public var program: String? = nil
    public var school: String? = nil
    public var years = 4
    public var mates: [Person]? = nil
    public var staff: [Person]? = nil
    public var pkey: String? = nil
    public var clubs: [String]? = nil
    public var clubYears: [String: Int]? = nil
    public var clique: String? = nil
    public var priv: Bool? = nil
    /// The program you agreed to pay for with student loans.
    public var loanOk: String? = nil
}

public struct Grant: Codable, Equatable {
    public var lic: String
    public var years: Int
    public var text: String?
}

public struct Job: Codable, Equatable {
    public var id: String
    public var titles: [String]
    public var partTime: Bool
    public var level = 0
    public var salary: Int
    public var perf = 55
    public var years = 0
    public var yal = 0
    public var asked = false
    public var emp: String
    public var sector: String
    public var grants: Grant? = nil
    public var vol = false
    public var mult = 1.3
    public var promo = 0.35
    public var danger: Double? = nil
    public var hours: String? = nil
    public var raised: Bool? = nil
    /// Consecutive years of poor reviews (warnings, then firing or military discipline).
    public var low: Int? = nil
    public var team: [Person]? = nil
    public var since: Int? = nil
    /// A seat on the bench: the judge career runs this job.
    public var bench: Bool? = nil
    /// Military: you refused orders once, and a medal or deployment has the board's eye.
    public var refused: Bool? = nil, boost: Bool? = nil
}

/// One line of the resume: a job the player used to hold.
public struct JobStint: Codable, Equatable { public var t: String; public var emp: String; public var from: Int; public var to: Int }
/// One entry of the criminal history.
public struct PriorEntry: Codable, Equatable { public var n = 0, fines = 0, jail = 0, last = 0 }
public struct CrimeEntry: Codable, Equatable { public var n: String; public var age: Int; public var res: String }

/// A home you live in or a rental property.
public struct Home: Codable, Equatable {
    public var type: String
    public var value = 0
    public var mortgage = 0
    public var pay = 0
    public var name: String? = nil
    public var addr: String? = nil
    public var beds: Int? = nil
    public var baths: Int? = nil
    public var age: Int? = nil
    public var cond: Int? = nil
    public var bought: Int? = nil
    public var liveIn = false
    // Ownership extras (all optional so older saves still load)
    public var amen: [String]? = nil
    public var used: [String: Int]? = nil
    public var tenant: String? = nil
    public var rented: Bool? = nil
    public var roomer: Bool? = nil
    public var partyYr: Int? = nil
    public var insp: Int? = nil
    public var tn: Tenant? = nil
    public var loc: String? = nil
    public var maint: Int? = nil
    /// Last year's change in value, in percent.
    public var trend: Double? = nil
    public var listYr: Int? = nil
    public var listN: Int? = nil
    public var pmAdj: Int? = nil
    /// What the owner paid when buying it (nil for older saves).
    public var paid: Int? = nil
    public static func simple(_ type: String) -> Home { Home(type: type) }
}

public struct Car: Codable, Equatable {
    public var id: String
    public var name: String
    public var mood: Int
    public var value: Int
    public var cond: Int
    public var tier: String? = nil
    public var bought: Int? = nil
    public var body: String? = nil
    public var yrs0: Int? = nil
    public var loan: Int? = nil
    public var pay: Int? = nil
    /// Taken in a car theft: shown with a STOLEN tag, sells only to a chop shop, and the police can find it.
    public var stolen: Bool? = nil
    public var isStolen: Bool { stolen == true }
    public var stored: Bool? = nil
    public var isStored: Bool { stored == true }
    public var miles: Int? = nil
}

public struct GarageItem: Codable, Equatable {
    public var kind: String
    public var name: String
    public var cls: String? = nil
    public var cost: Int
    public var value: Int
    public var cond: Int
    public var bought: Int
    public var up: Double
    public var fix: Int
    public var dep: Double
    public var used: Int? = nil
}

public struct Item: Codable, Equatable {
    public var id: String
    public var name: String
    public var cost: Int
    public var bought: Int
    public var hold: Bool? = nil
    public var fine: Bool? = nil
    public var fake: Bool? = nil
    public var instr: Bool? = nil
    public var bike: Bool? = nil
    public var dep: Double? = nil
}

public struct Prison: Codable, Equatable {
    public var total: Int
    public var left: Int
    public var served = 0
    public var crime: String
    public var behave = 50
    /// Failed escape attempts so far (each makes the next one harder).
    public var tries: Int? = nil
    /// Respect in the yard (0-100), security level and the prison's name.
    public var respect: Int? = nil
    public var sec: String? = nil
    public var name: String? = nil
    /// The inmates in your block, your prison job and gang (indexes into PRISON_JOBS / PRISON_GANGS), and who you're fighting.
    public var inmates: [Inmate]? = nil
    public var job: Int? = nil
    public var gang: Int? = nil
    public var foe: String? = nil
    /// Last inmate id used (new arrivals take the bunks of inmates who die).
    public var nid: Int? = nil
}

public struct Inmate: Codable, Equatable, Identifiable {
    public var id: String
    public var nick: String
    public var first: String
    /// Real surname (older saves don't have one; it's filled in on load). Shown as First "Nick" Last.
    public var last: String? = nil
    public var age: Int
    public var close: Int
    public var tough: Int
    public var gang: Int? = nil
    public var dna: [Int]? = nil
}

/// A case in progress: police → lawyer → plea → verdict.
public struct CourtCase: Codable, Equatable {
    public var crime: String
    public var charges: [String]
    public var years: [Int]
    public var juv: Bool
    public var fine: Bool
    public var adult: String
    public var text: String
    public var pat: Int
    public var firms: [String] = []
    public var fees: [Int] = []
    public var law: Int = 0
}
public struct PMeter: Codable, Equatable { public var label: String; public var value: Int }

public struct Habits: Codable, Equatable {
    public var diet = "normal"
    public var exercise = "none"
    public var sleep = "normal"
    public var smoke = false
    public var drink = "none"
}

public struct Addictions: Codable, Equatable {
    public var nicotine = 0, alcohol = 0, gambling = 0
    public subscript(k: String) -> Int {
        get { switch k { case "nicotine": return nicotine; case "alcohol": return alcohol; default: return gambling } }
        set { switch k { case "nicotine": nicotine = newValue; case "alcohol": alcohol = newValue; default: gambling = newValue } }
    }
    public static let keys = ["nicotine", "alcohol", "gambling"]
}

public struct FightRecord: Codable, Equatable { public var w = 0, l = 0, rank = 0, skill = 0, earn = 0 }
public struct SocialStats: Codable, Equatable {
    public var followers = 0, posts = 0, yp = 0
    /// One account per platform key (instagram, tiktok, twitter, youtube, facebook, snapchat).
    public var acc: [String: SocialAccount]? = nil
    public var handle: String? = nil
    /// Full-time creator (career), merch line launched, brand ambassador contract, last age you asked for one, paid appearance done this year.
    public var ft: Bool? = nil, merch: Bool? = nil
    public var amb: AmbassadorDeal? = nil
    public var ambAsk: Int? = nil
    public var appear: Bool? = nil
    /// Hidden social media potential rolled once per life (flop, normal, rising, star), whether the one big break has happened, and a dev-forced break.
    public var tier: String? = nil
    public var broke: Bool? = nil, forceBreak: Bool? = nil
}
public struct AmbassadorDeal: Codable, Equatable { public var brand: String, pay: Int, left: Int, pid: String }
/// f: real followers, fake: bought ones, yp: posts this year, ver: verified, vreq: age of the last verification request, sp: sponsor pitches this year, vir: viral posts.
public struct SocialAccount: Codable, Equatable {
    public var f = 0, fake = 0, posts = 0, yp = 0
    public var ver = false
    public var vreq = -1, sp = 0, vir = 0
    /// Paid fan subscriptions turned on.
    public var subs: Bool? = nil
    /// Live streams this year.
    public var yl: Int? = nil
    public var total: Int { f + fake }
}

public struct FinRow: Codable, Equatable { public var name: String; public var amount: Int }
public struct Finance: Codable, Equatable {
    public var inc: [FinRow] = []
    public var exp: [FinRow] = []
    public var ret = 0, gross = 0, spent = 0
}

/// Things limited to once per year; reset every birthday.
public struct YearFlags: Codable, Equatable {
    public var applied: [String] = []
    public var asked: [String] = []
    public var baby = false
    public var rested = false
    /// Per-activity use counts this year (soft limits instead of energy).
    public var uses: [String: Int]? = nil
    public var lottery = 0
    public var promo = false
    public var sweeps = false
    public var bar = false
    public var pilot = false
    public var gigs = 0
    public var fights = 0
    public var list: [String]? = nil
    public var ptl: [String]? = nil
    public var rec: [String]? = nil
}

// MARK: - Character

public struct Character: Codable, Equatable {
    public var first = ""
    public var last = ""
    public var g = "male"
    public var orient = "straight"
    public var city = ""
    public var born = ""
    public var country = "United States"
    public var age = 0
    public var st = Stats()
    public var money = 0
    public var ed = Education()
    public var job: Job? = nil
    public var retired = false
    public var pension = 0
    public var people: [Person] = []
    public var conds: [String] = []
    public var record = 0
    public var cit: [String]? = nil
    public var visa: Visa? = nil
    /// A pregnancy in progress: the baby arrives at the next birthday.
    public var preg: Pregnancy? = nil
    public var jobHist: [JobStint]? = nil
    public var crimeLog: [CrimeEntry]? = nil
    /// Criminal history by offense (lowercased charge name): convictions and tickets the court counts as priors.
    public var hist: [String: PriorEntry]? = nil
    public var caught = 0
    public var alive = true
    public var cause: String? = nil
    public var yr = YearFlags()
    public var fight = FightRecord()
    public var adoptPool: [AdoptKid]? = nil
    /// Martial arts experience per style (nil until the first class).
    public var mart: [String: Int]? = nil
    /// Personality traits (calm, temper, bravery, kindness, honesty), 0-100 with 50 as the default. Shaped by event choices.
    public var traits: [String: Int]? = nil
    /// Memories left by childhood choices, e.g. "bit_doctor", that later events can echo.
    public var mem: [String: Bool]? = nil
    /// Dev console: stats held where they are.
    public var statDev: [String: Int]? = nil
    /// Dev console fame override (0-100).
    public var fameDev: Int? = nil
    public var fameRep: Int? = nil
    public var actor: ActorCareer? = nil
    public var biz: Business? = nil
    /// Movie director career, and directing pay already deposited this year, still to be listed and taxed.
    public var dir: Directing? = nil
    public var mil: MilRecord? = nil
    public var dirPay: Int? = nil
    /// Natural writing talent, and when you last gave an awards speech.
    public var knack: Int? = nil, spoke: Int? = nil
    /// The judge career.
    public var jud: Judge? = nil
    public var ach: AchWatch? = nil
    /// Company pay already deposited this year, still to be listed and taxed.
    public var bizPay: Int? = nil
    public var bizDiv: Int? = nil
    public var bizPast: [BizPast]? = nil
    /// A company sold with faked accounts: the buyer may still find out.
    public var bizHeat: BizHeat? = nil
    /// Trades made on company secrets that could still be found out, and how many there have been.
    public var bizInside: BizInside? = nil
    public var bizTrades: Int? = nil
    /// A famous parent's residuals and name.
    public var royal: Royalty? = nil
    public var famName: FamousName? = nil
    /// Ages: last "home or the set" prompt, and last bankruptcy.
    public var setAge: Int? = nil
    public var brAge: Int? = nil
    /// The age you were last asked about renting a place while homeless.
    public var roofAsk: Int? = nil
    /// Last gift picker, to avoid repeating ordinary gifts between openings.
    public var giftLast: [Int]? = nil
    public var social = SocialStats()
    public var props: [Home] = []
    public var garage: [GarageItem] = []
    public var iq = 50
    public var looks = 50
    public var learn = 0.0
    public var fit = 55
    public var stress = 20
    public var karma = 50
    public var wealth = "middle"
    public var surgery = 0
    public var sterile: Bool? = nil
    /// What was left of your sentence (and the crime) when you escaped, so recapture resumes it plus extra time.
    public var escLeft: Int? = nil
    public var escCrime: String? = nil
    public var heir: String? = nil
    /// Everyone you've ever dated or married (ids), for the headstone's "Lovers" count.
    public var loves: [String]? = nil
    public var petMkt: PetMarket? = nil
    public var petBeg: Int? = nil
    public var calm = 0
    public var glow = 0
    public var helpAge: Int?
    public var heat: Int?
    public var habits = Habits()
    public var addict = Addictions()
    public var smokeYears = 0
    public var heavyYears = 0
    public var home = Home.simple("parents")
    public var car: Car? = nil
    public var parked: [Car]? = nil
    public var held: [Car]? = nil   // cars an heir under 16 will get at 16
    public var license = false
    public var invest = 0
    /// Everything else you invested in (see Core/Invest.swift). `invest` is the Whole Market Fund.
    public var inv: InvBook? = nil
    public var skills: [String: Int] = ["music": 0, "art": 0, "coding": 0, "cooking": 0, "sports": 0, "writing": 0]
    public var prison: Prison? = nil
    public var fugitive = false
    /// A stalker is still following a famous character.
    public var stalk: Bool? = nil
    public var pm: PropManager? = nil
    public var staff: [String: Employee]? = nil
    public var pmc: PMCands? = nil
    public var pmset: PMSet? = nil
    public var finance: Finance? = nil
    public var lic: [String: Bool] = [:]
    public var exp: [String: Double] = [:]
    public var loan = 0
    public var fresh = 0
    public var items: [Item] = []
    public var bankrupt = 0
    public var loans: [Loan]? = nil
    public var cred: Cred? = nil
    /// True once the "time to drive?" prompt has been shown.
    public var drvAsked: Bool? = nil
    /// The saved face (see Core/Faces.swift), and a hairstyle picked for this life.
    public var dna: [Int]? = nil
    public var look: [String: Int]? = nil
}

// MARK: - Log

public struct LogEntry: Codable, Equatable, Identifiable {
    public var id = UUID()
    public var text: String
    public var detail: String? = nil
}
public struct LogYear: Codable, Equatable, Identifiable {
    public var id = UUID()
    public var age: Int
    public var e: [LogEntry] = []
}

// MARK: - Pending popups

public struct PChoice: Codable, Equatable, Identifiable {
    public var id: Int
    public var text: String
    public var ok = true
    public var k: String? = nil
    /// One-line consequence shown under the choice (move-out prompt).
    public var sub: String? = nil
    /// Small line on the button when one of your stats opened it up or changes its odds.
    public var note: String? = nil
}

/// A temporary work or student visa. When `left` runs out the character is sent back home unless they became a citizen.
public struct Visa: Codable, Equatable {
    public var kind: String      // work | student
    public var dest: String
    public var home: String
    public var homeCity: String
    public var left: Int
    public var total: Int
    public var asked = false
}

/// A tenant who has just left: how they left the place and what is at stake.
public struct MoveOut: Codable, Equatable {
    public var lvl: String            // clean | minor | wrecked
    public var dmg: Int, dep: Int, pre: Int, rent: Int
    public var first: String, addr: String
    public var items: [String]
}

public struct Pending: Codable, Equatable {
    public var kind: String            // event | trial | meet
    public var id: String? = nil
    public var title: String = ""
    public var cat: String = ""
    public var text: String
    public var choices: [PChoice]
    public var ids: [String: String] = [:]
    public var words: [String: String] = [:]
    public var roles: [String: String] = [:]
    // trial
    public var crime: String? = nil
    public var ref: String? = nil     // party: which property
    public var eid: Int? = nil        // party: which incident
    public var gift: Car? = nil       // cargift: the car on offer
    public var who: String? = nil     // banner: person's name
    public var whoRel: String? = nil  // banner: relationship
    public var rows: [[String]]? = nil
    public var meters: [PMeter]? = nil
    public var tone: String? = nil
    public var owed: Int? = nil       // late rent owed
    public var cid: String? = nil     // kid event: which child
    public var years: [Int]? = nil
    public var lawyer: Int? = nil
    /// Lawyer fees for the three defenses (public defender, cheap, expensive).
    public var fees: [Int]? = nil
    /// Court (v2): plea deal offered, juvenile court, a fine-only case.
    public var v2: Bool? = nil, juv: Bool? = nil, fine: Bool? = nil
    public var plea: Int? = nil
    // meet
    public var type: String? = nil
    public var person: Person? = nil
    // moveout
    public var mo: MoveOut? = nil
    // acting depth (premiere, awards, scandal, fan, legacy)
    public var step: Int? = nil
    public var mode: String? = nil
    public var ctx: [String: String]? = nil
    /// Acceptance speech sliders: gratitude, length, smugness (0-100).
    public var sl: [Int]? = nil
    /// The names typed for new babies.
    public var names: [String]? = nil
    /// The minefield of a deployment in progress.
    public var field: MineField? = nil
}

// MARK: - Market (shop stock, regenerated every year)

public struct Listing: Codable, Equatable, Identifiable {
    public var id: String
    public var name: String
    public var price: Int
    public var cond: Int
    public var age: Int? = nil
    public var miles: Int? = nil
    public var mood: Int? = nil
    public var tier: String? = nil
    public var type: String? = nil
    public var addr: String? = nil
    public var beds: Int? = nil
    public var baths: Int? = nil
    public var cls: String? = nil
    public var body: String? = nil
}

public struct Market: Codable, Equatable {
    public var yr: Int
    public var L: [String: [Listing]] = [:]
}

// MARK: - Whole save

public struct GameState: Codable, Equatable {
    public static let version = 3
    public var v = GameState.version
    public var fav: [String] = ["s:licenses", "g:mindbody", "g:pets", "g:salon", "g:vacation"]
    public var rng: Mulberry
    public var nid = 1
    public var log: [LogYear] = []
    public var pending: Pending? = nil
    /// Prompts waiting for the current one to be answered (for example two tenants leaving in one year).
    public var pq: [Pending]? = nil
    /// Birthday cards you haven't closed yet.
    public var mq: [Modal]? = nil
    /// A casino hand in the middle of being played, so closing the game can't cancel the bet.
    public var table: CasinoSession? = nil
    /// A street fight in progress (nil when not fighting).
    public var fight: FightState? = nil
    public var bizM: BizMarket? = nil
    public var rent: RentState? = nil
    public var seen: [String: Bool] = [:]
    public var lastAge: [String: Int] = [:]
    public var friendsMade = 0
    public var nextLoan: Int? = nil
    public var jobsHeld = 0
    public var peak = 0
    public var peakNet = 0
    /// Generation number of the life being played (nil = 1) and the family members played before, oldest first.
    public var gen: Int? = nil
    /// The court case you are in the middle of (police → lawyer → plea → verdict).
    public var courtCase: CourtCase? = nil
    public var tree: [Grave]? = nil
    /// Names this life for as long as it lasts: through saves, switches and undo (see `Game.lifeId`).
    public var lid: String? = nil
    public var yearsInPrison = 0
    public var market: Market? = nil
    /// Stocks, bonds and coins: one market for every generation.
    public var mkt: InvMarket? = nil
    public var c = Character()
}

// MARK: - Action results

public struct ModalBar: Codable, Equatable, Identifiable {
    public var id: String { label }
    public var label: String
    public var value: Int
    public var delta: Int
    public var inverted = false
}

public struct Modal: Codable, Equatable {
    public var kicker: String?
    public var title: String
    public var body: String
    public var tone: String        // "yes" | "no" | ""
    public var bars: [ModalBar] = []
    public var money = 0
    public var art: String? = nil
    public var rows: [[String]] = []
    public var meters: [ModalMeter] = []
    public var icon: String? = nil
    /// The faces on a news card.
    public var folks: [Person]? = nil
    public var field: MiniField? = nil
}

public struct ModalMeter: Codable, Equatable, Identifiable {
    public var id: String { label }
    public var label: String
    public var value: Int
    public var tone: String? = nil
    public var delta: Int? = nil
    public var inverted = false
}

/// What an action returns. `ok == false` means nothing happened.
public struct Pregnancy: Codable, Equatable { public var text: String; public var twins: Bool; public var dna: [Int]? = nil }

public struct Result: Equatable {
    public var m: String
    public var ok = true
    public var modal: Modal? = nil
    public var title: String? = nil
    public var tone: String? = nil
    public var logged = false
    /// Set when the action opens a license exam instead of resolving.
    public var exam: Exam? = nil
    /// Set when the action wants a confirmation prompt first (costs money / a choice).
    public var ask: PurchaseInfo? = nil
    /// Set when the bank is ready to quote a loan (opens the borrow popup).
    public var loan: LoanDraft? = nil
    public static func no(_ m: String) -> Result { Result(m: m, ok: false) }
}

/// One license-exam question; `a` is the index of the right answer in `o`.
public struct ExamQ: Equatable { public var q: String; public var o: [String]; public var a: Int }
/// A running license exam (driving, boating, flight, bar).
public struct Exam: Equatable {
    public var lic: String
    public var title: String
    public var act: String
    public var qs: [ExamQ]
    public var i = 0
    public var right = 0
}

/// A turn-based fight started by an event, a prison action or a street encounter.
public struct FightState: Codable, Equatable {
    public var key: String
    public var foe: String
}

public struct FightMove: Equatable, Identifiable {
    public var key: String
    public var name: String
    public var pow: Int
    public var acc: Double
    public var id: String { key }
}

public struct FightEnd: Equatable {
    public var win: Bool
    public var draw: Bool
    public var text: String
    /// How many punches landed on you when you lost (1-3); drives the red pulses and haptic taps.
    public var hits: Int = 0
}

/// A child the adoption agency has introduced you to.
public struct AdoptKid: Codable, Equatable, Identifiable {
    public var id: Int
    public var first: String
    public var g: String
    public var age: Int
    public var close: Int
    public var dna: [Int]? = nil
    public var label: String { "\(first) · \(age > 0 ? "\(age)-year-old" : "baby") \(g == "male" ? "boy" : "girl")" }
}

/// Someone renting one of your investment properties. `p` is the person; the rest is the lease.
public struct Tenant: Codable, Equatable {
    public var p: Person
    public var rent = 0          // per month
    public var feat = "none"
    public var loc = "quiet"
    public var pet = "cats"
    public var dep = "1"
    public var ap = 0.0
    public var since = 0
    public var term = 1
    public var yrs = 0
    public var late = false
    public var depHeld = 0
    public var rentBalance: Bool? = nil // Old saves get a one-time market correction.
    public var sat = 60
    // Background-check details (defaults keep older saves loading)
    public var cr = 700
    public var ev = 0
    public var crim = 0
    public var inc = 0
    public var nw = 0
    public var job = ""
    public var kids = 0
    public var adults = 1
    public var imp = 50
}

/// An interview in progress for one of your listings.
public struct RentState: Codable, Equatable {
    public var form: ListingForm
    public var c: Tenant
    public var checked = false
    public var n = 1
}

/// One finished life in the family line.
public struct Grave: Codable, Equatable { public var first: String, last: String, g: String, born: String, country: String, age: Int, cause: String?, net: Int, gen: Int; public var dna: [Int]? = nil, look: [String: Int]? = nil }
