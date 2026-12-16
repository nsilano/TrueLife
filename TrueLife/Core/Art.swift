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
                               "music": "guitar_acoustic", "re_std": "house", "re_lux": "mansion", "air": "plane_prop", "heli": "helicopter", "boat": "sailboat"]

    /// Default picture for a plain icon name, so existing menus get art automatically.
    public static let icon = ["home": "house", "paw": "paw", "gift": "gift", "star": "star", "heart": "heart", "coin": "coins", "wallet": "cash", "bag": "bag_pink", "cap": "gradcap",
                              "school": "gradcap", "columns": "university", "briefcase": "briefcase", "plane": "plane_jet", "ring": "ring", "suv": "suv_white", "car": "car_blue", "vehicle": "sailboat"]
    /// Per-row overrides keyed by activity key.
    public static let activity = ["a:gym": "dumbbell", "s:crime": "handcuffs", "s:loans": "card", "g:shopping": "cart", "g:accessories": "watch_gold", "g:vacation": "plane_jet"]
}
