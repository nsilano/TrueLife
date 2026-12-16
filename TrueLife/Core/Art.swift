import Foundation

/// Which sprite-sheet icon fits which thing. Same rules as the web build (`web/src/art_fn.js`).
/// Icon files live in Resources/Icons/<name>.png.
public enum Art {
    static func hsh(_ s: String) -> UInt32 { s.unicodeScalars.reduce(UInt32(7)) { $0 &* 31 &+ UInt32($1.value) } }
    static func pickBy(_ s: String, _ l: [String]) -> String { l[Int(hsh(s)) % l.count] }
    static func has(_ s: String, _ words: [String]) -> Bool { words.contains { s.range(of: $0, options: .caseInsensitive) != nil } }

    public static func car(id: String?, name: String, body: String?, tier: String?) -> String {
        let b = (body ?? "").lowercased(), n = name.isEmpty ? (id ?? "") : name
        if tier == "sport" || b == "hypercar" { return pickBy(n, ["sport_red", "sport_yellow", "sport_red2"]) }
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
        let m = ["fixer": "house_fixer", "condo": "condo", "townhouse": "apartment", "penthouse_o": "tower", "ranch": "house_garage", "colonial": "house_red", "craftsman": "house",
                 "bungalow": "home_small", "farmhouse": "cabin", "starterh": "house", "modernh": "mansion_cream", "villa": "mansion", "lakeh": "mansion_cream", "chateau": "mansion",
                 "ocean": "mansion_cream", "castle": "castle", "apartment": "apartment", "studio": "apartment", "penthouse": "tower", "starter": "house", "family": "house_garage",
                 "mansion": "mansion", "parents": "home_small", "homeless": "cabin"]
        return m[t] ?? "house"
    }

    public static func ride(_ kind: String, _ name: String, _ cls: String?) -> String {
        if kind == "heli" { return "helicopter" }
        if kind == "plane" { return cls == "Blimp" ? "blimp" : cls == "Jet" ? "plane_jet" : "plane_prop" }
        if has(name, ["jet ski"]) { return pickBy(name, ["jetski", "jetski2"]) }
        if has(name, ["sail"]) { return "sailboat" }
        if has(name, ["dinghy"]) { return "sailboat2" }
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
            if has(name, ["electric guitar"]) { return "guitar_electric" }
            if has(name, ["guitar", "ukulele"]) { return pickBy(name, ["guitar_acoustic", "guitar3"]) }
            if has(name, ["piano", "keyboard"]) { return pickBy(name, ["piano", "piano2"]) }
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

    public static let store = ["car_lo1": "car_blue", "car_lo2": "car_red", "car_hi1": "car_black", "car_hi2": "sport_red", "jew_fine": "ring", "jew_fake": "necklace",
                               "music": "guitar_acoustic", "re_std": "house_garage", "re_lux": "mansion", "air": "plane_prop", "heli": "helicopter", "boat": "sailboat"]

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
        "g:martial": "medal",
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
        "g:pets": "dog",
        "g:shopping": "cart",
        "a:surrender": "handcuffs",
        "a:volunteer": "heart_red",
        "a:sweepstakes": "gift_wrapped",
        "s:licenses": "id_card",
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
        "Hours": "calendar",
        "Human Resources": "warning",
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
    ]
}
