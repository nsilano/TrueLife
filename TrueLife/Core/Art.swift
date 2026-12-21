import Foundation

/// Which sprite-sheet icon fits which thing. Same rules as the web build (`web/src/art_fn.js`).
/// Icon files live in Resources/Icons/<name>.png.
public enum Art {
    static func hsh(_ s: String) -> UInt32 { s.unicodeScalars.reduce(UInt32(7)) { $0 &* 31 &+ UInt32($1.value) } }
    static func pickBy(_ s: String, _ l: [String]) -> String { l[Int(hsh(s)) % l.count] }
    static func has(_ s: String, _ words: [String]) -> Bool { words.contains { s.range(of: $0, options: .caseInsensitive) != nil } }

    public static func car(id: String?, name: String, body: String?, tier: String?) -> String {
        let b = (body ?? "").lowercased(), n = name.isEmpty ? (id ?? "") : name
        if b == "hypercar" { return "car_hypercar" }
        if has(n, ["Tesla"]) { return "car_electric" }
        if b == "hatchback" { return "car_hatchback" }
        if b == "crossover" || has(n, ["Nissan Rogue", "Mazda CX-5"]) { return "car_crossover" }
        if has(n, ["Bentley Continental GT", "Aston Martin DB11"]) { return "car_grand_tourer" }
        if b == "convertible" { return "car_convertible" }
        if tier == "sport" { return pickBy(n, ["sport_red", "sport_yellow", "sport_red2"]) }
        if id == "sports" { return "sport_red" }; if id == "luxury" { return "car_black" }
        if id == "suv" { return "suv_white" }; if id == "beater" { return "car_blue2" }
        if tier == "high" { return b == "suv" ? "suv_white" : pickBy(n, ["car_black", "car_black2"]) }
        switch b {
        case "pickup truck": return pickBy(n, ["pickup_red", "pickup_white"])
        case "minivan": return "minivan"
        case "wagon": return "wagon"
        case "suv": return "suv_white"
        case "hatchback": return "car_blue2"
        case "coupe": return "car_red"
        default: return pickBy(n, ["car_blue", "car_red", "car_blue2"])
        }
    }
    public static func car(_ k: Car) -> String { car(id: k.id, name: k.name, body: k.body, tier: k.tier) }

    public static func home(_ t: String) -> String {
        let m = ["fixer": "house_fixer", "condo": "condo", "townhouse": "home_townhouse", "penthouse_o": "tower", "ranch": "home_ranch", "colonial": "home_colonial", "craftsman": "home_craftsman",
                 "bungalow": "home_bungalow", "farmhouse": "home_farmhouse", "starterh": "house", "modernh": "home_modern_glass", "villa": "home_villa", "lakeh": "home_lakefront", "chateau": "home_chateau",
                 "ocean": "home_oceanfront", "castle": "castle", "apartment": "apartment", "studio": "home_studio", "penthouse": "tower", "starter": "house", "family": "house_garage",
                 "mansion": "mansion", "parents": "home_small", "homeless": "home_homeless"]
        return m[t] ?? "house"
    }

    public static func ride(_ kind: String, _ name: String, _ cls: String?) -> String {
        if kind == "heli" { return "helicopter" }
        if kind == "plane" {
            if has(name, ["turboprop", "caravan", "pc-12"]) { return "plane_turboprop" }
            if has(name, ["business jet", "hondajet", "phenom", "citation", "learjet", "g280", "g500", "challenger"]) { return "plane_business_jet" }
            if has(name, ["long-range jet", "g650", "g700", "global", "747", "787", "777"]) { return "plane_long_range" }
            if has(name, ["737"]) { return "plane_jet" }
            return cls == "Blimp" ? "blimp" : cls == "Jet" ? "plane_jet" : "plane_prop" }
        if has(name, ["jet ski"]) { return pickBy(name, ["jetski", "jetski2"]) }
        if has(name, ["sail"]) { return "sailboat" }
        if has(name, ["dinghy"]) { return "boat_dinghy" }
        if has(name, ["fishing boat"]) { return "boat_fishing" }
        if has(name, ["cabin cruiser"]) { return "boat_cabin_cruiser" }
        if has(name, ["superyacht"]) { return "boat_superyacht" }
        if has(name, ["yacht", "cruiser"]) { return "yacht" }
        return "speedboat"
    }

    public static func item(_ kind: String, _ name: String) -> String? {
        if kind == "jewel" || kind == "fake" {
            if has(name, ["ring"]) { return pickBy(name, ["ring", "ring2"]) }
            if has(name, ["watch"]) { return pickBy(name, ["watch_gold", "watch_black"]) }
            if has(name, ["tiara", "crown"]) { return "crown" }
            if has(name, ["chain"]) { return "chain" }
            return "necklace"
        }
        if kind == "instr" {
            if has(name, ["ukulele"]) { return "music_ukulele" }
            if has(name, ["keyboard"]) { return "music_keyboard" }
            if has(name, ["electric guitar"]) { return "guitar_electric" }
            if has(name, ["guitar"]) { return pickBy(name, ["guitar_acoustic", "guitar3"]) }
            if has(name, ["piano"]) { return pickBy(name, ["piano", "piano2"]) }
        }
        return nil
    }

    public static func listing(_ kind: String, _ L: Listing) -> String? {
        switch kind {
        case "car": return car(id: nil, name: L.name, body: L.body, tier: L.tier)
        case "home": return home(L.type ?? "")
        case "plane", "heli", "boat": return ride(kind, L.name, L.cls)
        default: return item(kind, L.name)
        }
    }

    public static func legacy(_ k: String?) -> String {
        ["star": "actor_walk_of_fame", "hall": "actor_hall_of_fame", "life": "actor_lifetime_achievement"][k ?? ""] ?? "award_trophy"
    }

    public static let store = ["car_lo1": "car_blue", "car_lo2": "car_red", "car_hi1": "car_black", "car_hi2": "sport_red", "jew_fine": "ring", "jew_fake": "necklace",
                               "music": "guitar_acoustic", "re_std": "house_garage", "re_lux": "mansion", "air": "plane_prop", "air_lux": "plane_business_jet", "heli": "helicopter", "boat": "sailboat"]

    /// One picture per menu (no two menus share an icon). Keys: "g:" group, "a:" activity, "s:" screen item, "sec:" sector, "prog:" program, "trip:" trip type, or a menu title.
    public static let menu: [String: String] = [
        "g:mindbody": "heartbeat",
        "a:gym": "dumbbell",
        "a:run": "sneaker",
        "a:study": "books",
        "a:rest": "sleeping",
        "g:vacation": "beach_chair",
        "trip:cruise": "cruise_ship",
        "trip:fantasy": "island",
        "trip:vacation": "plane_white",
        "g:outdoor": "mountains",
        "g:night": "wine",
        "a:goOut": "beer",
        "a:party": "party_popper",
        "a:concert": "microphone",
        "g:hobbies": "guitar_folk",
        "g:martial": "martial_arts",
        "g:salon": "salon_spa",
        "a:pray": "praying_hands",
        "a:zoo": "zoo_elephant",
        "s:buycar": "car_key",
        "Fight": "boxing_gloves",
        "mil:coast_guard": "coast_guard",
        "g:doctor": "stethoscope",
        "a:doctor": "firstaid",
        "a:blood": "iv_drip",
        "a:plasma": "syringe",
        "a:er": "siren",
        "a:optom": "eye",
        "a:therapy": "brain",
        "a:specialist": "dna",
        "a:witch": "skull",
        "g:altdoc": "sprout",
        "g:fertility": "baby",
        "a:adopt": "parent_child",
        "g:movies": "popcorn",
        "g:accessories": "watch_gold",
        "g:will": "contract",
        "g:surgery": "bandage",
        "g:rehab": "pills",
        "g:gamble": "slot_machine",
        "a:lottery": "dice",
        "a:track": "horse",
        "g:pets": "pets_menu",
        "edu:class": "classmates",
        "edu:faculty": "faculty",
        "g:shopping": "cart",
        "a:surrender": "handcuffs",
        "a:volunteer": "heart_red",
        "a:sweepstakes": "gift_wrapped",
        "s:licenses": "license_card",
        "s:lifestyle": "groceries",
        "s:social": "phone",
        "s:crime": "balaclava",
        "s:loans": "credit_card",
        "s:relocate": "map_pin",
        "s:emigrate": "passport",
        "Fast-Track Degree": "certificate",
        "Education": "gradcap_black",
        "Freelance Gigs": "headset",
        "Job Recruiter": "resume",
        "Jobs": "briefcase",
        "Part-Time Jobs": "clock",
        "Military": "helmet",
        "Special Careers": "star",
        "Retire": "palm",
        "Co-Workers": "friends",
        "Hours": "change_work_hours",
        "Human Resources": "hr_report",
        "sec:starter": "box",
        "sec:retail": "shop",
        "sec:trades": "hardhat",
        "sec:office": "clipboard",
        "sec:finance": "growth_green",
        "sec:tech": "laptop_code",
        "sec:medical": "medic_badge",
        "sec:legal": "scales",
        "sec:education": "chalkboard",
        "sec:public": "police_shield",
        "sec:arts": "palette",
        "prog:community": "school",
        "prog:university": "university_hall",
        "prog:grad": "diploma_scroll",
        "prog:business": "chart_arrow",
        "prog:med": "microscope",
        "prog:dental": "tooth",
        "prog:law": "gavel",
        "prog:nursing": "hospital_bed",
        "prog:vet": "paw_brown",
        "prog:trade": "gear",
        "prog:bootcamp": "laptop",
        "prog:culinary": "chef_hat",
        "prog:academy": "police_car",
        "prog:pharmacy": "flask",
        "mil:army": "tank",
        "mil:navy": "warship",
        "mil:air_force": "jet_fighter",
        "mil:marines": "marines_helmet",
        "mil:officer": "medal_gold",
        "Finances": "wallet",
        "Investments": "stocks_up",
        "Properties": "house_red_roof",
        "Belongings": "suitcase",
        "Westgate Mall": "mall",
        "Go Shopping": "bag_pink",
        "Resign": "resign_job",
        "Work Harder": "work_harder",
        "Compliment": "compliment",
        "Insult": "insult",
        "Prank": "prank",
        "Rumor": "rumor",
        "Seduce": "seduce",
        "Spend Time": "spend_time",
        "Ask for Money": "ask_money",
        "Give Money": "give_money",
        "Move In Together": "move_in_together",
        "Disrespect": "relationship_disrespect",
        "Ask Out": "date_outing",
        "Abandon": "vehicle_abandon",
        "Drive": "vehicle_drive",
        "Dealers": "vehicle_dealers",
        "Repair": "vehicle_repair",
        "Scrap": "vehicle_scrap",
        "Evict": "property_eviction",
        "Inspect": "property_inspection",
        "Renovate": "property_renovation",
        "Post": "social_post",
        "Take to the Vet": "pet_vet",
        "Study Harder": "school_study_harder",
        "Skip School": "school_skip_class",
        "Tuition": "school_tuition",
        "Rehearse": "actor_rehearse",
        "Ask for a Visit": "prison_visitation",
        "Pay Off": "vehicle_payoff",
    ]

    /// Pictures for the rows inside a submenu: key is "<activity id>|<row key>".
    public static let row: [String: String] = [
        "martial|boxing": "ma_boxing",
        "martial|jiujitsu": "ma_jiu_jitsu",
        "martial|judo": "ma_judo",
        "martial|karate": "ma_karate",
        "martial|kravmaga": "ma_krav_maga",
        "martial|kungfu": "ma_kung_fu",
        "martial|muaythai": "ma_muay_thai",
        "martial|taekwondo": "ma_taekwondo",
        "martial|wrestling": "ma_wrestling",
        "salon|cut": "salon_barber",
        "salon|dye": "salon_dye",
        "salon|facial": "salon_facial",
        "salon|massage": "salon_massage",
        "salon|nails": "salon_nails",
        "salon|shave": "salon_shave",
        "salon|tan": "salon_tanning",
        "salon|wax": "salon_waxing",
        "salon|spa": "salon_spa_day",
        "movies|comedy": "movie_comedy",
        "movies|documentary": "movie_documentary",
        "movies|drama": "movie_drama",
        "movies|horror": "movie_horror",
        "movies|romance": "movie_romance",
        "movies|action": "movie_action",
        "movies|scifi": "movie_scifi",
        "hobby|music": "hobby_music",
        "hobby|art": "hobby_painting",
        "hobby|coding": "hobby_coding",
        "hobby|cooking": "hobby_cooking",
        "hobby|sports": "hobby_sports",
        "hobby|writing": "hobby_writing",
        "altdoc|acu": "alt_acupuncture",
        "altdoc|chiro": "alt_chiropractor",
        "altdoc|colon": "alt_colon",
        "altdoc|homeo": "alt_homeopathy",
        "fertility|ivf": "fert_ivf",
        "fertility|surrogate": "fert_surrogate",
        "fertility|treat": "fert_treatment",
        "plastic|nose": "surg_nose",
        "plastic|face": "surg_facelift",
        "plastic|wrinkle": "surg_wrinkle",
        "plastic|eyelid": "surg_eyelid",
        "plastic|lipo": "surg_lipo",
        "plastic|tuck": "surg_tummy",
        "plastic|body": "surg_body",
        "plastic|hair": "surg_hair",
        "plastic|teeth": "surg_veneers",
        "plastic|affirm": "surg_affirmation",
        "gamble|blackjack": "game_blackjack",
        "gamble|craps": "craps_dice",
        "gamble|fights": "game_fight_bet",
        "gamble|highlow": "game_high_low",
        "gamble|keno": "game_keno",
        "gamble|roulette": "game_roulette",
        "gamble|slots": "slots_machine",
        "gamble|sports": "game_sports_bet",
        "gamble|holdem": "texas_holdem",
        "gamble|shuffle": "game_shuffle",
        "pets|dog": "dog",
        "pets|cat": "cat",
        "pets|rabbit": "pet_rabbit",
        "pets|parrot": "pet_parrot",
        "pets|hamster": "hamster",
        "accs|watch": "watch_black",
        "accs|shades": "acc_sunglasses",
        "accs|bag": "bag_red",
        "accs|hat": "acc_hat",
        "accs|chain": "chain",
        "shop|clothes": "shop_wardrobe",
        "shop|tech": "shop_gadget",
        "shop|jewelry": "necklace",
        "shop|furniture": "shop_furniture",
        "shop|art": "shop_artwork",
        "outdoor|hike": "hiking_boot",
        "outdoor|camp": "tent",
        "outdoor|fish": "fishing_rod",
        "rehab|nicotine": "cigarette",
        "rehab|alcohol": "quit_drinking",
        "rehab|gambling": "stop_gambling",
    ]
    public static let crime: [String: String] = [
        "shoplift": "shoplift",
        "pickpocket": "pickpocket",
        "burglary": "burglar",
        "cartheft": "car_theft",
        "scam": "scam",
        "bank": "bank_robbery",
        "porch": "porch_pirate",
        "mischief": "mischief",
        "hack": "hack",
        "embezzle": "embezzle",
        "hitman": "hitman",
        "murder": "murder",
    ]
    public static let license: [String: String] = [
        "driver": "license_driver",
        "boat": "license_boat",
        "law": "license_law",
        "medical": "license_medical",
        "pilot": "license_pilot",
    ]
    public static let job: [String: String] = [
        "surgeon": "job_surgeon",
        "judge": "job_judge",
        "data_analyst": "job_data_analyst",
        "elevator_tech": "job_elevator_mech",
        "banker": "job_loan_officer",
        "teacher": "job_student_teacher",
        "sales_rep": "job_sales_rep",
        "reporter": "job_reporter",
        "admin": "job_admin_assistant",
        "receptionist": "job_receptionist",
    ]

    // MARK: Per-breed pet faces (fall back to the species icon)
    static let petFaces: Set<String> = ["abyssinian_cat", "african_lion", "alaskan_malamute", "american_shorthair_cat", "appaloosa_horse", "arabian_horse", "australian_cattle_dog", "ball_python", "basset_hound", "beagle", "bengal_cat", "bengal_tiger", "bernese_mountain_dog", "betta_fish", "bichon_frise", "birman_cat", "bloodhound", "bluetick_coonhound", "border_collie", "boston_terrier", "boxer_dog", "bulldog", "capuchin_monkey", "capybara", "chartreux_cat", "clydesdale_horse", "cockatiel", "corgi", "dachshund", "fennec_fox", "german_shepherd", "golden_retriever", "green_iguana", "greyhound", "guinea_pig", "himalayan_cat", "house_cat", "husky", "labrador_retriever", "lemur", "maine_coon_cat", "mustang_horse", "mutt", "parakeet", "peacock", "persian_cat", "pointer_dog", "poodle", "pug", "quarter_horse", "ragdoll_cat", "rat", "rottweiler", "savannah_cat", "shiba_inu", "siamese_cat", "snow_leopard", "sphynx_cat", "sugar_glider", "thoroughbred_horse", "tortoise"]
    static let petAlias: [String: String] = ["american_quarter_horse": "quarter_horse", "boxer": "boxer_dog", "pointer": "pointer_dog", "rabbit": "pet_rabbit", "labrador": "labrador_retriever"]
    public static func petSlug(_ breed: String) -> String {
        var out = "", gap = false
        for ch in breed.lowercased() { if ch.isLetter && ch.isASCII { if gap && !out.isEmpty { out += "_" }; out.append(ch); gap = false } else { gap = true } }
        return out
    }
}
