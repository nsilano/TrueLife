import Foundation

// MARK: - Pets: venues, yearly listings, buying
// Pets live in `c.people` with rel "pet", so they show up in Relationships.

public struct PetListing: Codable, Equatable, Identifiable {
    public var id: String
    public var sp: String
    public var breed: String
    public var first: String
    public var g: String
    public var age: Int
    public var price: Int
    public var color: String
    public var mo: Int
    public var life: Int
    public var pk: String? = nil
    public var hl: Int, hp: Int, sm: Int, cz: Int
    public var venue: String
}

public struct PetMarket: Codable, Equatable {
    public var age: Int
    public var shelter: [PetListing] = []
    public var cats: [String: [PetListing]] = [:]
    public var dogs: [String: [PetListing]] = [:]
    public var horse: [PetListing] = []
    public var store: [PetListing] = []
    public var exotic: PetListing? = nil
    public var catList: [String] = []
    public var dogList: [String] = []
}

public struct PetVenue { public let key, title, sub: String; public let minAge: Int; public let art: String }

extension Game {
    public static let petVenues: [PetVenue] = [
        PetVenue(key: "shelter", title: "Animal Shelter", sub: "Rescue an animal in need", minAge: 5, art: "animal_shelter"),
        PetVenue(key: "cats", title: "Cat Breeders", sub: "Buy a pure bred cat", minAge: 5, art: "cat_breeders"),
        PetVenue(key: "dogs", title: "Dog Breeders", sub: "Buy a pure bred dog", minAge: 5, art: "dog_breeders"),
        PetVenue(key: "exotic", title: "Exotic Pet Dealer", sub: "Look for an exotic pet", minAge: 18, art: "exotic_pet_dealer"),
        PetVenue(key: "horse", title: "Horse Ranch", sub: "Buy a horse", minAge: 18, art: "horse_ranch"),
        PetVenue(key: "store", title: "Pet Store", sub: "Visit the pet store", minAge: 5, art: "pet_store")]

    func petHash(_ s: String) -> Int { var h: UInt32 = 0; for u in s.unicodeScalars { h = h &* 31 &+ UInt32(truncatingIfNeeded: u.value) }; return Int(h) }
    func r5(_ n: Double) -> Int { jsRound(n / 5) * 5 }
    func shuf<X>(_ a: [X]) -> [X] { a.map { ($0, rnd()) }.sorted { $0.1 < $1.1 }.map { $0.0 } }
    public func petArt(_ sp: String, _ breed: String?) -> String {
        let s = Art.petSlug(breed ?? ""); let k = Art.petAlias[s] ?? s
        return Art.petFaces.contains(k) ? k : petIcon(sp)
    }
    func petNoun(_ sp: String) -> String { T("PETS")[sp]["noun"].string }
    public func petIcon(_ sp: String) -> String { T("PETS")[sp]["ic"].string }

    public func petAgeLabel(_ p: Person) -> String {
        let sp = p.species ?? "dog"; let P = T("PETS")[sp]
        return p.age < 1 ? P["baby"].string : "\(p.age)-Year Old \(sp == "exotic" ? (p.pk ?? P["noun"].string) : P["noun"].string)"
    }
    public func petLabel(_ L: PetListing) -> String {
        let P = T("PETS")[L.sp]
        return L.age < 1 ? P["baby"].string : "\(L.age)-Year Old \(L.sp == "exotic" ? (L.pk ?? "") : P["noun"].string)"
    }

    func petListing(_ sp: String, _ breed: String, _ price: Int, venue: String, age: Int? = nil, color: String? = nil, mo: Int? = nil, pk: String? = nil, life: Int? = nil) -> PetListing {
        let P = T("PETS")[sp]; let lf = P["life"].ints
        let id = "L\(s.nid)"; s.nid += 1
        let a = age ?? (lf[1] >= 10 ? ri(0, 4) : ri(0, 2))
        let col = color ?? pickS((T("PET_COLORS").has(sp) ? T("PET_COLORS")[sp] : T("PET_COLORS")["other"]).strings)
        return PetListing(id: id, sp: sp, breed: breed, first: pickS(T("PET_NAMES").strings), g: ch(0.5) ? "male" : "female", age: a, price: price, color: col,
                          mo: mo ?? P["mo"].int, life: life ?? ri(lf[0], lf[1]), pk: pk, hl: ri(55, 95), hp: ri(55, 95), sm: ri(20, 90), cz: ri(10, 80), venue: venue)
    }
    func breedListing(_ sp: String, _ breed: String, _ venue: String) -> PetListing {
        let rg = T("PET_COST_RANGE")[sp].ints
        let base = Double(rg[0]) + Double(rg[1] - rg[0]) * Double(petHash(breed) % 10) / 10
        return petListing(sp, breed, max(50, r5(base * (0.8 + rnd() * 0.5))), venue: venue)
    }

    @discardableResult public func petMarket() -> PetMarket {
        if let m = c.petMkt, m.age == c.age { return m }
        var M = PetMarket(age: c.age)
        let shy: [(String, String)] = [("dog", "Mutt"), ("dog", "Mutt"), ("dog", "Bulldog"), ("dog", "Pointer"), ("dog", "Beagle"), ("cat", "House Cat"), ("cat", "House Cat"), ("cat", "Persian Cat"), ("rabbit", "Rabbit"), ("fish", "Betta Fish")]
        for (sp, b) in shuf(shy).prefix(8) { M.shelter.append(petListing(sp, b, ri(5, 30) * 5, venue: "shelter", age: ri(0, 9))) }
        M.catList = Array(shuf(T("PET_BREEDS")["cat"].strings).prefix(10)).sorted()
        M.dogList = Array(shuf(T("PET_BREEDS")["dog"].strings).prefix(12)).sorted()
        for b in M.catList { M.cats[b] = (0..<ri(2, 4)).map { _ in breedListing("cat", b, "cats") } }
        for b in M.dogList { M.dogs[b] = (0..<ri(2, 4)).map { _ in breedListing("dog", b, "dogs") } }
        M.horse = shuf(T("PET_BREEDS")["horse"].strings).prefix(ri(4, 6)).map { breedListing("horse", $0, "horse") }
        let sm: [(String, String, Int)] = [("guinea", "Guinea Pig", ri(20, 60)), ("parrot", "Cockatiel", ri(60, 180)), ("fish", "Goldfish", ri(5, 15)), ("parrot", "Parakeet", ri(25, 60)), ("rabbit", "Rabbit", ri(40, 120)), ("rat", "Rat", ri(10, 30)), ("hamster", "Hamster", ri(15, 35)), ("fish", "Betta Fish", ri(10, 25))]
        M.store = shuf(sm).prefix(5).map { petListing($0.0, $0.1, $0.2, venue: "store") }
        M.store.append(petListing("dog", pickS(T("PET_BREEDS")["dog"].strings), ri(250, 900), venue: "store", age: 0))
        M.store.append(petListing("cat", pickS(T("PET_BREEDS")["cat"].strings), ri(150, 600), venue: "store", age: 0))
        M.store = shuf(M.store)
        if let E = pick(T("EXOTICS").array) {
            let pr = E[2].ints, lf = E[4].ints
            M.exotic = petListing("exotic", E[1].string, r5(Double(ri(pr[0], pr[1]))), venue: "exotic", age: ri(1, min(25, lf[0])), color: pickS(T("PET_COLORS")["other"].strings), mo: E[3].int, pk: E[0].string, life: ri(lf[0], lf[1]))
        }
        c.petMkt = M
        return M
    }
    func allListings() -> [PetListing] {
        let M = petMarket()
        var all: [PetListing] = M.shelter
        for v in M.cats.values { all += v }
        for v in M.dogs.values { all += v }
        all += M.horse
        all += M.store
        if let e = M.exotic { all.append(e) }
        return all
    }
    func petAn(_ w: String) -> String { "aeiou".contains(w.lowercased().first ?? "x") ? "an" : "a" }

    public func petInfo(_ id: String) -> PurchaseInfo? {
        guard let L = allListings().first(where: { $0.id == id }) else { return nil }
        let kid = c.age < 18, P = T("PETS")[L.sp]
        let who = ["shelter": "The shelter", "cats": "The breeder", "dogs": "The breeder", "horse": "The ranch", "store": "The pet store", "exotic": "The exotic pet dealer"][L.venue] ?? "The shop"
        let word = L.sp == "exotic" ? L.breed.lowercased() : L.breed
        let him = L.g == "male" ? "him" : "her"
        var info = PurchaseInfo(sid: "pet", lid: L.id, icon: "paw", title: L.sp == "exotic" ? "Exotic Pet" : L.venue == "shelter" ? "Rescue" : "New Pet",
                                cat: L.sp == "exotic" ? (L.pk ?? "Exotic") : P["noun"].string,
                                desc: "\(who) has \(petAn(word)) \(word) named \(L.first) available for \(Fmt.money(L.price)).")
        info.art = petArt(L.sp, L.breed)
        info.rows = [("Age", L.age < 1 ? "Under a year" : "\(L.age) Year\(L.age > 1 ? "s" : "")"), ("Gender", Fmt.cap(L.g)), ("Color", L.color), ("Price", Fmt.money(L.price)), ("Monthly Expense", Fmt.money(L.mo))]
        info.meters = [("Health", L.hl), ("Happiness", L.hp), ("Smarts", L.sm), ("Craziness", L.cz)]
        if kid && (L.venue == "exotic" || L.venue == "horse") { info.note = "You're too young for this." }
        info.buttons = [(kid ? "Beg your parents" : L.venue == "shelter" ? "Adopt \(him)" : "Buy \(him)", "pet")]
        return info
    }

    func removeListing(_ id: String) {
        guard var M = c.petMkt else { return }
        M.shelter.removeAll { $0.id == id }; M.horse.removeAll { $0.id == id }; M.store.removeAll { $0.id == id }
        for k in M.cats.keys { M.cats[k]?.removeAll { $0.id == id } }
        for k in M.dogs.keys { M.dogs[k]?.removeAll { $0.id == id } }
        if M.exotic?.id == id { M.exotic = nil }
        c.petMkt = M
    }

    public func petBuy(_ id: String) -> Result {
        guard let L = allListings().first(where: { $0.id == id }) else { return NO("Someone else already took that one.") }
        if pets.count >= 6 { return NO("You have enough pets for now.") }
        if homeKind == "none" { return NO("You can't keep a pet with nowhere to live.") }
        if c.age < 5 { return NO("You're too young.") }
        let kid = c.age < 18
        let shown = L.sp == "exotic" ? L.breed.lowercased() : L.breed
        if kid {
            if L.venue == "exotic" || L.venue == "horse" { return NO("Your parents laugh. You're not old enough for that.") }
            if c.petBeg == c.age { return NO("You already begged this year. Give your parents a rest.") }
            let best = parents.map { $0.close }.max() ?? 0
            let cheap = L.price <= 600 ? 1.0 : L.price <= 1500 ? 0.75 : 0.5
            if !ch(Double(best) / 130 * cheap) {
                c.petBeg = c.age; parents.forEach { closer($0.id, -2) }; add("mood", -3)
                return R("You begged for \(L.first) the \(shown). Your parents said no.")
            }
        } else {
            if c.money < L.price { return NO("\(L.first) costs \(Fmt.money(L.price)).") }
            c.money -= L.price
        }
        c.people.append(mkPet(L.sp, breed: L.breed, first: L.first, g: L.g, age: L.age, color: L.color, mo: L.mo, pk: L.pk, life: L.life, hl: L.hl, hp: L.hp, sm: L.sm, cz: L.cz))
        removeListing(id); glow(4); add("mood", ri(4, 8))
        let he = L.g == "male" ? "He" : "She"
        return R(kid ? "Your parents caved. You got \(L.first), a \(shown)!" : "You \(L.venue == "shelter" ? "adopted" : "bought") \(L.first), \(petAn(L.breed)) \(shown). \(he)'s a new member of the family.")
    }
}
