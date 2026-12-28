import Foundation

/// The achievements belong to the player, not to one life. They are saved on their own, so undo, death and new lives never take one away.
public struct AchStore: Codable, Equatable {
    /// Who earned it, at what age, in which life.
    public struct Won: Codable, Equatable { public var id: String, w: String, a: Int, l: String }
    /// In the order earned.
    public var got: [Won] = []
    /// Counts of things a life doesn't record itself (a trip, a lottery win).
    public var n: [String: Int] = [:]
    public init() {}
    public func has(_ id: String) -> Bool { got.contains { $0.id == id } }
    public func won(_ id: String) -> Won? { got.first { $0.id == id } }
    public func count(_ k: String) -> Int { n[k] ?? 0 }
    public func kinds(_ k: String) -> Int { n.keys.filter { $0.hasPrefix(k + "|") }.count }
}
/// Things that pass but still count later: who you married, where you lived, how low you got.
public struct AchWatch: Codable, Equatable {
    public var wed: [String] = [], lived: [String] = [], hook: [String] = []
    public var jail: Bool? = nil, sick: Bool? = nil, low: Bool? = nil
}
/// Facts about the life on screen that several achievements share.
struct AchFacts {
    let c: Character, w: AchWatch, net: Int, homes: [Home], kids: [Person], fam: [Person], pals: [Person], pets: [Person]
    let accs: [SocialAccount], parts: [ActorCareer.Credit], wins: Bool, dirs: Int, dirWins: Bool, own: Business?, lives: Int, lands: Int
}
/// One achievement. `test` gives how far along you are; without a goal, 1 means done. `from`: where everybody starts, so the bar begins there. `secret`: hidden until earned.
public struct Achievement: Identifiable {
    public let id: String, cat: String, tier: String, name: String, how: String, art: String
    let goalNum: Int, secret: Bool, money: Bool, from: Int, test: (Game, AchFacts) -> Int
}

extension Game {
    public static let achCats: [(id: String, name: String, art: String)] = [("school", "School Days", "gradcap_black"), ("work", "Work", "briefcase"), ("money", "Money", "coins_stack"), ("home", "Homes and Wheels", "house"), ("family", "Love and Family", "heart"), ("pets", "Pets", "paw"), ("self", "Body and Mind", "brain"), ("travel", "Travel", "globe"), ("crime", "Crime", "handcuffs"), ("fame", "Fame", "fame_star"), ("biz", "Business", "chart_arrow"), ("legacy", "Legacy", "crown")]
    public static let achTiers: [(id: String, name: String, hex: UInt32)] = [("g", "Gold", 0xFFC857), ("s", "Silver", 0xC3D0E0), ("b", "Bronze", 0xD08B52)]
    /// Another new career or business only needs a line here: `y` for a yes or no, `n` for a number with a goal.
    static let achAll: [Achievement] = {
        var L: [Achievement] = []
        func y(_ id: String, _ cat: String, _ tier: String, _ name: String, _ how: String, _ art: String, secret: Bool = false, _ t: @escaping (Game, AchFacts) -> Bool) {
            L.append(.init(id: id, cat: cat, tier: tier, name: name, how: how, art: art, goalNum: 0, secret: secret, money: false, from: 0) { t($0, $1) ? 1 : 0 })
        }
        func n(_ id: String, _ cat: String, _ tier: String, _ name: String, _ how: String, _ art: String, goal: Int = 0, money: Bool = false, from: Int = 0, _ t: @escaping (Game, AchFacts) -> Int) {
            L.append(.init(id: id, cat: cat, tier: tier, name: name, how: how, art: art, goalNum: goal, secret: false, money: money, from: from, test: t))
        }
        y("start", "school", "b", "New Backpack", "Start school.", "school") { g, f in g.inSchool }
        y("club", "school", "b", "Sign-Up Sheet", "Join a school club or team.", "club_robotics") { g, f in g.inSchool && !(f.c.ed.clubs ?? []).isEmpty }
        n("teacher", "school", "b", "Extra Credit", "Get a teacher to really like you (80 or more).", "chalkboard", goal: 80) { g, f in (f.c.ed.staff ?? []).map(\.close).max() ?? 0 }
        y("diploma", "school", "b", "Caps in the Air", "Finish high school.", "diploma") { g, f in f.c.ed.diploma }
        n("grades", "school", "s", "Straight A's", "Reach 95 in school grades.", "certificate", goal: 95) { g, f in g.inSchool ? f.c.ed.grades : 0 }
        n("popular", "school", "s", "Hallway Famous", "Have your classmates like you 70 or more on average.", "clique_popular", goal: 70) { g, f in g.achMates }
        y("degree", "school", "s", "Framed on the Wall", "Earn a bachelor's degree.", "diploma_scroll") { g, f in g.hasDeg("bachelor") }
        y("doctor", "school", "g", "Doctor on Board", "Finish medical school.", "stethoscope") { g, f in g.hasDeg("md") }
        n("degrees", "school", "g", "Professional Student", "Earn 4 degrees or certificates in one life.", "university_hall", goal: 4) { g, f in f.c.ed.degrees.count }

        y("job", "work", "b", "First Paycheck", "Get a job.", "payday") { g, f in f.c.job != nil }
        n("gigs", "work", "b", "Side Hustle", "Finish 10 freelance gigs, across all your lives.", "headset", goal: 10) { g, f in g.ach.count("gig") }
        n("thinking", "biz", "s", "It Says Hmm", "Have 10 million people paying for your AI models.", "brain", goal: 10_000_000) { g, f in Int(f.own?.way?.ai?.subs ?? 0) }
        y("frontier", "biz", "g", "Smartest Thing in the Room", "Run a model that beats every rival at all six skills.", "brain") { g, f in
            guard let p = f.own?.way?.ai, p.yr >= 3, let m = (Game.bizPlays["ai"] as? BizAI)?.top(p) else { return false }
            return m.sk.enumerated().allSatisfy { i, x in p.riv.allSatisfy { x > $0.sk[i] } }
        }
        y("uniform", "work", "b", "In Uniform", "Serve in the military.", "helmet") { g, f in f.c.job?.sector == "military" }
        y("tour", "work", "b", "Boots on the Ground", "Complete a deployment.", "helmet") { g, f in (f.c.mil?.log ?? []).contains { $0.r == "Completed" } }
        y("medal", "work", "s", "Pinned", "Earn a military medal.", "medal") { g, f in !(f.c.mil?.medals.isEmpty ?? true) }
        n("tours", "work", "s", "Old Hand", "Complete 4 deployments in one life.", "helmet", goal: 4) { g, f in (f.c.mil?.log ?? []).filter { $0.r == "Completed" }.count }
        y("topbrass", "work", "g", "Top Brass", "Reach the highest rank in a military branch.", "medal") { g, f in f.c.job.map { g.isMil($0) && !g.canPromote($0) } ?? false }
        y("retire", "work", "b", "Out of Office", "Retire.", "beach_chair") { g, f in f.c.retired }
        y("ladder", "work", "s", "Top of the Ladder", "Climb to the highest title of a job with at least 3 ranks.", "job_executive") { g, f in f.c.job.map { $0.titles.count > 2 && !g.canPromote($0) } ?? false }
        n("salary", "work", "s", "Name Your Price", "Earn a salary of $250,000 a year.", "take_home_pay", goal: 250000, money: true) { g, f in f.c.job?.salary ?? 0 }
        n("watch", "work", "s", "The Gold Watch", "Stay in the same job for 25 years.", "watch_gold", goal: 25) { g, f in f.c.job?.years ?? 0 }
        y("space", "work", "g", "Office with a View", "Become an astronaut.", "tl26_070") { g, f in f.c.job?.id == "sp_astronaut" }
        y("president", "work", "g", "Leader of the Nation", "Be elected president.", "bank_columns") { g, f in f.c.job.map { $0.id == "sp_politician" && !g.canPromote($0) } ?? false }

        n("rainy", "money", "b", "Rainy Day Fund", "Have $10,000 in cash.", "piggy_bank", goal: 10000, money: true) { g, f in f.c.money }
        n("invest", "money", "b", "Skin in the Game", "Have $50,000 invested.", "stocks_up", goal: 50000, money: true) { g, f in g.invAll }
        n("mailbox", "money", "s", "Mailbox Money", "Collect $10,000 in dividends and interest in one year.", "tl26_144", goal: 10000, money: true) { g, f in f.c.inv?.last?.cash ?? 0 }
        n("baskets", "money", "s", "Every Egg, Every Basket", "Own a stock, a penny stock, a coin, a fund and a bond at the same time.", "tl26_222", goal: 5) { g, f in Set(g.invHoldings.map { $0.0.k }).count + (f.c.inv?.bonds.isEmpty == false ? 1 : 0) }
        y("tenbag", "money", "g", "Ten Times Over", "Sell an investment for 10 times what you paid.", "tl26_534") { g, f in g.ach.count("tenbag") > 0 }
        y("invbust", "money", "b", "It Was Worth Something Yesterday", "Own something that goes to zero.", "crash_out", secret: true) { g, f in g.ach.count("invbust") > 0 }
        y("lotto", "money", "b", "Lucky Numbers", "Win any lottery prize.", "dice") { g, f in g.ach.count("lotto") > 0 }
        y("horse", "money", "b", "Photo Finish", "Bet on the winning horse at the track.", "thoroughbred_horse") { g, f in g.ach.count("horse") > 0 }
        n("credit", "money", "s", "Good for It", "Reach a credit score of 800.", "credit_score", goal: 800, from: 620) { g, f in f.c.age >= 18 ? g.creditScore : 0 }
        n("comeback", "money", "s", "Comeback Story", "Sink to a net worth of −$10,000, then climb to $100,000.", "growth_green", goal: 100000, money: true) { g, f in f.w.low == true ? max(0, f.net) : 0 }
        y("table", "money", "s", "High Roller", "Win $10,000 or more on a single casino bet.", "craps_dice") { g, f in g.ach.count("table") > 0 }
        n("million", "money", "s", "Seven Digits", "Reach a net worth of $1,000,000.", "cash", goal: 1000000, money: true) { g, f in f.net }
        n("rags", "money", "g", "From Nothing", "Be born into a struggling family and reach a net worth of $1,000,000.", "house_coins", goal: 1000000, money: true) { g, f in f.c.wealth == "poor" ? f.net : 0 }
        n("billion", "money", "g", "Ten Digits", "Reach a net worth of $1,000,000,000.", "crown", goal: 1000000000, money: true) { g, f in f.net }

        y("ownhome", "home", "b", "Keys in Hand", "Own a home.", "house_red_roof") { g, f in !f.homes.isEmpty }
        y("tenant", "home", "b", "Landlord", "Rent a property out to a tenant.", "tenant") { g, f in f.c.props.contains { $0.tn != nil } }
        y("party", "home", "b", "The Neighbors Called", "Throw a house party at a place you own.", "party_popper") { g, f in f.homes.contains { $0.partyYr != nil } }
        n("licenses", "home", "s", "Land, Sea and Sky", "Hold a driver's, boating and pilot's license at the same time.", "license_pilot", goal: 3) { g, f in ["driver", "boat", "pilot"].filter(g.hasLic).count }
        n("garage", "home", "s", "Full Garage", "Own 5 cars at once.", "sport_red", goal: 5) { g, f in g.allCars.count }
        n("amenities", "home", "s", "Never Leave the House", "Build 5 amenities at one property.", "amen_pool", goal: 5) { g, f in f.homes.map { ($0.amen ?? []).count }.max() ?? 0 }
        n("mansion", "home", "s", "Room for Everyone", "Own a home worth $2,500,000.", "mansion", goal: 2500000, money: true) { g, f in f.homes.map(\.value).max() ?? 0 }
        y("aircraft", "home", "s", "Own the Sky", "Own a plane or a helicopter.", "helicopter") { g, f in f.c.garage.contains { $0.kind == "plane" || $0.kind == "heli" } }
        n("street", "home", "g", "The Whole Street", "Own 10 investment properties at once.", "real_estate_portfolio", goal: 10) { g, f in f.c.props.count }
        y("yacht", "home", "g", "A Bigger Boat", "Own a superyacht.", "boat_superyacht") { g, f in f.c.garage.contains { $0.kind == "boat" && $0.name == "Superyacht" } }

        y("love", "family", "b", "Butterflies", "Fall in love.", "heart_pink") { g, f in g.partner != nil }
        y("wed", "family", "b", "I Do", "Get married.", "wedding_rings") { g, f in !f.w.wed.isEmpty }
        y("child", "family", "b", "Tiny Hands", "Have a child.", "baby") { g, f in !f.kids.isEmpty }
        y("grand", "family", "b", "Spoil Them Rotten", "Become a grandparent.", "grandma") { g, f in f.c.mem?["became_grandparent"] == true }
        n("bestie", "family", "b", "Ride or Die", "Get a friendship all the way to 100.", "handshake", goal: 100) { g, f in f.pals.map(\.close).max() ?? 0 }
        n("friends", "family", "b", "The Group Chat", "Have 5 friends at once.", "friends", goal: 5) { g, f in f.pals.count }
        y("split", "family", "b", "Two Moving Vans", "Get divorced.", "heart_broken", secret: true) { g, f in f.w.wed.contains { id in !f.c.people.contains { $0.id == id } } }
        y("adopt", "family", "s", "Chosen Family", "Adopt a child.", "parent_child") { g, f in g.ach.count("adopt") > 0 }
        n("wed3", "family", "s", "Third Time's the Charm", "Marry 3 different people in one life.", "ring2", goal: 3) { g, f in f.w.wed.count }
        n("family5", "family", "s", "Full Minivan", "Have 5 children.", "minivan", goal: 5) { g, f in f.kids.count }
        y("close", "family", "s", "Nobody Left Out", "From age 10, have at least 4 living family members and be close to every one of them (80 or more).", "play_together") { g, f in f.c.age >= 10 && f.fam.count >= 4 && f.fam.allSatisfy { $0.close >= 80 } }
        y("rocking", "family", "g", "Two Rocking Chairs", "Be 75 or older and still close to your spouse (90 or more).", "anniversary") { g, f in f.c.age >= 75 && f.fam.contains { $0.rel == "spouse" && $0.close >= 90 } }

        y("pet", "pets", "b", "Good Company", "Bring home a pet.", "dog") { g, f in !f.pets.isEmpty }
        n("petlove", "pets", "s", "Unconditional", "Get your bond with a pet all the way to 100.", "paw", goal: 100) { g, f in f.pets.map(\.close).max() ?? 0 }
        n("zoo", "pets", "s", "Small Zoo", "Have 4 pets at once.", "pets_menu", goal: 4) { g, f in f.pets.count }
        y("exotic", "pets", "s", "Not in the Lease", "Own an exotic pet.", "bengal_tiger") { g, f in f.pets.contains { $0.species == "exotic" } }

        n("blood", "self", "b", "Pint-Sized Hero", "Donate blood 5 times, across all your lives.", "heart_plus", goal: 5) { g, f in g.ach.count("blood") }
        n("belt", "self", "s", "Nothing Left to Learn", "Reach the top rank in a martial art.", "martial_arts", goal: 6) { g, f in g.martialBest() }
        n("skill", "self", "s", "Ten Thousand Hours", "Raise any hobby skill to 100.", "guitar_acoustic", goal: 100) { g, f in f.c.skills.values.max() ?? 0 }
        n("skills", "self", "s", "A Bit of Everything", "Have all 6 hobby skills at 50 or more.", "palette", goal: 6) { g, f in f.c.skills.values.filter { $0 >= 50 }.count }
        y("cured", "self", "s", "Not Today", "Beat cancer.", "ribbon") { g, f in f.c.alive && f.w.sick == true && !g.achSick }
        y("clean", "self", "s", "One Day at a Time", "Beat a serious addiction.", "quit_drinking") { g, f in f.w.hook.contains { f.c.addict[$0] <= 5 } }
        n("saint", "self", "s", "Heart of Gold", "Reach 100 karma.", "heart", goal: 100) { g, f in f.c.karma }
        n("ring", "self", "g", "Title Fight", "Become a champion in the ring.", "boxing_gloves", goal: 4) { g, f in f.c.fight.rank }
        n("whole", "self", "g", "The Whole Package", "Have health, mood, smarts, charm and fitness at 90 or more at the same time.", "dumbbell", goal: 5) { g, f in [f.c.st.health, f.c.st.mood, f.c.st.smarts, f.c.st.charm, f.c.fit].filter { $0 >= 90 }.count }
        n("hundred", "self", "g", "Triple Digits", "Live to 100.", "clock", goal: 100) { g, f in f.c.age }

        y("trip", "travel", "b", "Wish You Were Here", "Go on a trip.", "suitcase") { g, f in g.ach.count("trip") > 0 }
        n("trips", "travel", "s", "Window Seat", "Visit 10 different places, across all your lives.", "plane_white", goal: 10) { g, f in g.ach.kinds("trip") }
        n("passport", "travel", "s", "Second Passport", "Become a citizen of another country.", "passport", goal: 2, from: 1) { g, f in g.citizens.count }
        n("lands", "travel", "s", "Always Unpacking", "Live in 3 countries in one life.", "globe", goal: 3) { g, f in f.w.lived.count }
        y("orbit", "travel", "g", "Weightless", "Take a flight to the edge of space.", "sun") { g, f in g.ach.count("trip|fantasy|orbit") > 0 }

        y("crime", "crime", "b", "Sticky Fingers", "Get away with a crime.", "balaclava") { g, f in g.ach.kinds("crime") > 0 }
        y("prison", "crime", "b", "Top Bunk or Bottom", "Go to prison.", "prison_plate") { g, f in f.c.prison != nil }
        n("crimes", "crime", "s", "Wide Skill Set", "Get away with 6 different kinds of crime, across all your lives.", "burglar", goal: 6) { g, f in g.ach.kinds("crime") }
        y("ged", "crime", "s", "Cell Block Scholar", "Earn your diploma in prison.", "prison_library") { g, f in g.ach.count("ged") > 0 }
        y("riot", "crime", "s", "Uproar", "Start a prison riot that takes over the block.", "riot") { g, f in g.ach.count("riot") > 0 }
        n("straight", "crime", "s", "Straight and Narrow", "Serve time, get out and reach 80 karma.", "prison_parole", goal: 80) { g, f in f.w.jail == true && f.c.prison == nil && !f.c.fugitive ? f.c.karma : 0 }
        y("bank", "crime", "g", "Inside the Vault", "Rob a bank and get away with it.", "bank_robbery") { g, f in g.ach.count("crime|bank") > 0 }
        y("escape", "crime", "g", "Over the Fence", "Escape from prison.", "prison_escape") { g, f in f.c.fugitive && f.c.escLeft != nil }
        y("secret", "crime", "s", "Skeletons in the Closet", "Die with a killing nobody ever charged you for.", "skull", secret: true) { g, f in !f.c.alive && f.c.mem?["killer"] == true && !(f.c.crimeLog ?? []).contains { $0.n.contains("murder") } }

        y("story", "fame", "b", "In Print", "Get a short story published.", "hobby_writing") { g, f in g.ach.count("story") > 0 }
        y("part", "fame", "b", "One Line, Nailed It", "Land a speaking part in a film or show.", "script") { g, f in !f.parts.isEmpty }
        y("film", "fame", "s", "Directed By", "Direct a film or a show.", "clapperboard") { g, f in f.dirs > 0 }
        y("lead", "fame", "s", "Top Billing", "Play the lead in a film or show.", "role_lead") { g, f in f.parts.contains { $0.role == "Lead" } }
        y("verified", "fame", "s", "It's Really You", "Get a social media account verified.", "verified_badge") { g, f in f.accs.contains { $0.ver } }
        n("followers", "fame", "s", "A Million Strangers", "Reach 1,000,000 real followers.", "followers", goal: 1000000) { g, f in f.accs.reduce(0) { $0 + $1.f } }
        y("worst", "fame", "b", "Burnt Popcorn", "Be named worst director of the year.", "popcorn", secret: true) { g, f in (f.c.dir?.awards ?? []).contains { $0.worst == true } }
        y("award", "fame", "g", "Golden Night", "Win a major acting award.", "award_trophy") { g, f in f.wins }
        y("dirAward", "fame", "g", "The Final Cut", "Win a major award for a film or show you directed.", "film_reel") { g, f in f.dirWins }
        y("saga", "fame", "g", "The Last Chapter", "Finish a whole franchise contract.", "franchise_shield") { g, f in f.c.actor?.universe?.stage == "completed" }
        y("hall", "fame", "g", "Set in Stone", "Accept a star on the Boulevard of Stars.", "actor_walk_of_fame") { g, f in (f.c.actor?.legacy ?? []).contains { $0.k == "star" && $0.done } }
        n("superstar", "fame", "g", "Household Name", "Reach 90 fame.", "fame_star", goal: 90) { g, f in g.fame }

        y("founder", "biz", "b", "Open for Business", "Own a company.", "shop") { g, f in f.own != nil }
        y("ceo", "biz", "s", "Corner Office", "Get hired to run someone else's company.", "contract_offer") { g, f in f.c.biz?.hired == true }
        y("sold", "biz", "s", "Cashing Out", "Sell your company.", "sign_sold") { g, f in (f.c.bizPast ?? []).contains { $0.how == "sold" && $0.hired != true } }
        n("years", "biz", "s", "Built to Last", "Own the same company for 20 years.", "medal", goal: 20) { g, f in f.own?.years ?? 0 }
        y("ipo", "biz", "g", "Ring the Bell", "Take your company public.", "chart_arrow") { g, f in f.own?.pub != nil }
        n("unicorn", "biz", "g", "Unicorn", "Build a company worth $1,000,000,000.", "tower", goal: 1000000000, money: true) { g, f in f.own.map { g.bizCapValue($0) } ?? 0 }

        n("born5", "legacy", "s", "Citizen of the World", "Finish lives in 5 different countries.", "map_pin", goal: 5) { g, f in f.lands }
        n("lives10", "legacy", "s", "Ten Stories", "Finish 10 lives.", "books", goal: 10) { g, f in f.lives }
        n("gen4", "legacy", "g", "The Family Name", "Reach the 4th generation of one family.", "castle", goal: 4) { g, f in g.s.gen ?? 1 }
        n("all", "legacy", "g", "The Whole Shelf", "Earn every other achievement.", "medal_gold") { g, f in g.achList.filter { $0.id != "all" && g.ach.has($0.id) }.count }

        y("robe", "work", "s", "All Rise", "Become a judge.", "job_judge") { g, f in f.c.job?.bench == true }
        n("docket", "work", "b", "Next Case, Please", "Decide 25 cases or hearings as a judge.", "clipboard", goal: 25) { g, f in g.achRulings }
        y("sound", "work", "g", "Fair and Square", "Have 90% sound rulings after at least 100 of them.", "scales") { g, f in (f.c.jud?.n["all"] ?? 0) >= 100 && Double(f.c.jud?.n["sound"] ?? 0) >= Double(f.c.jud?.n["all"] ?? 0) * 0.9 }
        y("supreme", "work", "g", "The Biggest Chair", "Reach the Supreme Court.", "courthouse") { g, f in f.c.job?.bench == true && f.c.job?.level == 3 }
        y("dissent", "work", "g", "Told You So", "Write a dissent that becomes the law years later.", "hobby_writing") { g, f in (f.c.jud?.legacy ?? []).contains { $0.back != nil } }
        y("cinema", "biz", "b", "Now Showing", "Own a movie theater.", "movie_comedy") { g, f in f.own?.cine != nil }
        n("screens", "biz", "s", "Something for Everyone", "Own a movie theater with 8 screens.", "tv", goal: 8) { g, f in f.own?.cine?.screens ?? 0 }
        n("gourmet", "biz", "s", "Every Egg Has a Name", "Serve only the finest food at your own company (quality 88 or more).", "chef_hat", goal: 88) { g, f in Int(f.own.flatMap { g.foodQ($0) } ?? 0) }
        n("viewers", "biz", "s", "Are You Still Watching?", "Have 10 million subscribers at your own streaming service.", "live_stream", goal: 10_000_000) { g, f in f.own.map { Int(g.stSubs($0)) } ?? 0 }
        y("numberone", "biz", "g", "Every Couch on Earth", "Own the biggest streaming service in the world.", "viewership") { g, f in f.own?.stream?.first != nil }
        y("class", "school", "s", "Longer Lunches for All", "Be elected class president.", "microphone") { g, f in f.c.mem?["class_president"] == true }
        return L
    }()
    public var achList: [Achievement] { Game.achAll }
    /// Counts something that leaves no trace in the life itself.
    func tally(_ k: String) { ach.n[k, default: 0] += 1 }
    func achGoal(_ a: Achievement) -> Int { a.id == "all" ? achList.count - 1 : a.goalNum }
    var achSick: Bool { hasCond("cancer") || hasCond("lung_cancer") }
    var achMates: Int { let m = c.ed.mates ?? []; return inSchool && !m.isEmpty ? jsRound(Double(m.reduce(0) { $0 + $1.close }) / Double(m.count)) : 0 }
    var achRulings: Int { let n = c.jud?.n ?? [:]; return ["G", "L", "N", "P", "X", "h"].reduce(0) { $0 + (n[$1] ?? 0) } }
    func achFacts() -> AchFacts {
        let L = alive, A = c.actor, D = c.dir, lands = c.alive ? achPast : [c.country] + achPast
        return AchFacts(c: c, w: c.ach ?? AchWatch(), net: netWorth, homes: (homeKind == "own" ? [c.home] : []) + c.props, kids: L.filter { $0.rel == "child" }, fam: L.filter { isFamily($0.rel) || $0.rel == "spouse" },
                        pals: L.filter { $0.rel == "friend" }, pets: L.filter { $0.rel == "pet" }, accs: Array((c.social.acc ?? [:]).values), parts: (A?.credits ?? []).filter { !Game.skipGenre.contains($0.role) },
                        wins: (A?.awards ?? []).contains { $0.won && $0.mine && $0.minor != true }, dirs: D?.features ?? 0, dirWins: (D?.awards ?? []).contains { $0.won && $0.minor != true },
                        own: c.biz.flatMap { $0.hired == true ? nil : $0 }, lives: lands.count, lands: Set(lands).count)
    }
    /// How far along you are, 0 to 1.
    func achPart(_ a: Achievement, _ f: AchFacts) -> Double {
        let g = achGoal(a), v = a.test(self, f)
        return g > 0 ? max(0, min(1, Double(v - a.from) / Double(g - a.from))) : v > 0 ? 1 : 0
    }
    func achNote() {
        var w = c.ach ?? AchWatch(); let was = w
        func put(_ L: inout [String], _ x: String) { if !L.contains(x) { L.append(x) } }
        for p in ppl("spouse") { put(&w.wed, p.id) }
        put(&w.lived, c.country)
        for k in Addictions.keys where c.addict[k] >= 50 { put(&w.hook, k) }
        if c.prison != nil { w.jail = true }; if achSick { w.sick = true }; if netWorth <= -10000 { w.low = true }
        if w != was || c.ach == nil { c.ach = w }
    }
    /// Awards everything that has just been earned and returns it.
    public func achCheck() -> [Achievement] {
        achNote(); let f = achFacts(); var won: [Achievement] = []
        for a in achList where !ach.has(a.id) && achPart(a, f) >= 1 { achGive(a); won.append(a) }
        return won
    }
    func achGive(_ a: Achievement) { ach.got.append(.init(id: a.id, w: "\(c.first) \(c.last)", a: c.age, l: lifeId)) }

    // MARK: Pages
    public var achCount: String { "\(achList.filter { ach.has($0.id) }.count) of \(achList.count)" }
    /// Earned in the life on screen, for the gravestone.
    public var achHere: [Achievement] { guard let l = s.lid else { return [] }; return achList.filter { ach.won($0.id)?.l == l } }
    /// The goal in the player's own money.
    public func achHow(_ a: Achievement) -> String {
        guard Pr.fx != 1, let r = a.how.range(of: "\\$[0-9,]+[0-9]", options: .regularExpression), let n = Int(a.how[r].filter(\.isNumber)) else { return a.how }
        var a = a.how; a.replaceSubrange(r, with: Fmt.money(n)); return a
    }
    func achRow(_ a: Achievement, _ f: AchFacts) -> AchRow {
        let w = ach.won(a.id), hide = a.secret && w == nil, goal = achGoal(a), v = w != nil || hide || goal == 0 ? 0 : max(0, min(goal, a.test(self, f)))
        func num(_ n: Int) -> String { a.money ? Fmt.moneyShort(n) : Fmt.grp(n) }
        return AchRow(name: hide ? "Secret" : a.name, how: hide ? "You'll know it when it happens." : achHow(a), art: hide ? "eye" : a.art, tier: a.tier, who: w.map { "\($0.w), age \($0.a)" } ?? "", part: v > 0 ? achPart(a, f) : 0, line: v > 0 ? "\(num(v)) of \(num(goal))" : "")
    }
    func achPage(_ k: String, _ arg: String) -> GamePage {
        let f = achFacts()
        if k == "achgroup" {
            let ord = ["g": 0, "s": 1, "b": 2], A = achList.filter { $0.cat == arg }
            let L = A.enumerated().sorted { x, y in
                let p = (ach.has(x.element.id) ? 0 : 1, ord[x.element.tier] ?? 3, x.offset), q = (ach.has(y.element.id) ? 0 : 1, ord[y.element.tier] ?? 3, y.offset); return p < q
            }
            return GamePage(Game.achCats.first { $0.id == arg }?.name ?? "Achievements", L.map { .ach(achRow($0.element, f)) })
        }
        let L = achList, W = L.filter { ach.has($0.id) }
        var b: [Block] = [.medals(W.count, L.count, Game.achTiers.reversed().map { t in (t.id, "\(t.name) \(W.filter { $0.tier == t.id }.count)/\(L.filter { $0.tier == t.id }.count)") })]
        let part = L.filter { !ach.has($0.id) && !$0.secret && $0.id != "all" && achGoal($0) > 0 }.map { ($0, achPart($0, f)) }
        let near = part.filter { $0.1 >= 0.5 }.sorted { $0.1 > $1.1 }.prefix(3)
        if !near.isEmpty { b.append(.section("Almost there")); b += near.map { .ach(achRow($0.0, f)) } }
        let last = ach.got.suffix(3).reversed().compactMap { x in L.first { $0.id == x.id } }
        if !last.isEmpty { b.append(.section("Latest")); b += last.map { .ach(achRow($0, f)) } }
        b.append(.section("Collection"))
        for t in Game.achCats {
            let A = L.filter { $0.cat == t.id }, n = A.filter { ach.has($0.id) }.count
            b.append(.row(PageRow(to: "achgroup|\(t.id)", title: t.name, sub: "", title2: "(\(n) of \(A.count))", art: t.art, bar: A.isEmpty ? 0 : n * 100 / A.count)))
        }
        return GamePage("Achievements", b)
    }

    // MARK: Testing
    /// Earns achievements for testing: one by id, "next" for the next locked one, "three" for a grouped card, "all".
    public func devAch(_ k: String) -> Result {
        let L = achList.filter { !ach.has($0.id) }, P = k == "next" ? Array(L.prefix(1)) : k == "three" ? Array(L.prefix(3)) : k == "all" ? L : L.filter { $0.id == k }
        if P.isEmpty { return NO("Already earned.") }
        for a in P { achGive(a) }
        achGiven += P; return R("\(P.count) earned.")
    }
    public func devAchClear() -> Result { ach = AchStore(); c.ach = nil; achGiven = []; return R("All achievements cleared. Any that this life already meets come straight back.") }
}
/// One achievement as the pages show it: a trophy with who earned it, or a grey picture with how to get it and how far along you are.
public struct AchRow { public var name: String, how: String, art: String, tier: String, who: String, part: Double, line: String }
