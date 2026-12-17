import SwiftUI

struct PetAvatar: View {
    @Environment(GameStore.self) private var store
    var p: Person
    var size: CGFloat
    var body: some View {
        let ic = store.game.petArt(p.species ?? "dog", p.breed)
        Group {
            if let img = ArtImage.image(ic) { Image(uiImage: img).resizable().scaledToFit().padding(size * 0.14) }
            else { Text(p.first.prefix(1)).font(Theme.font(16, .bold)) }
        }.frame(width: size, height: size).background(Color(hex: 0xB48CFF).opacity(0.5), in: Circle())
    }
}

/// The Pets activity page: six places to get an animal.
struct PetsMenu: View {
    @Environment(GameStore.self) private var store
    var body: some View {
        let _ = store.rev
        let g = store.game, age = store.c.age
        let M = g.petMarket()
        Note(age < 18 ? "You'll need to beg your parents to get a pet. Pets you get show up under Relationships." : "Pets cost money every month, but they love you back. Pets you get show up under Relationships.")
        ForEach(Game.petVenues, id: \.key) { v in
            if age < v.minAge {
                lockedRow("paw", v.title, art: v.art, sub: "Age \(v.minAge)+")
            } else if v.key == "exotic" {
                if let E = M.exotic { Row(icon: "paw", art: v.art, key: "-", title: v.title, sub: v.sub) { store.buy = g.petInfo(E.id) } }
                else { lockedRow("paw", v.title, art: v.art, sub: "Nothing in stock this year") }
            } else {
                NavigationLink(value: Route.petshop(v.key)) { Row(icon: "paw", art: v.art, key: "-", title: v.title, sub: v.sub, nav: true) }.buttonStyle(.plain)
            }
        }
    }
}

struct PetShopScreen: View {
    @Environment(GameStore.self) private var store
    var id: String
    var body: some View {
        let _ = store.rev
        let g = store.game
        let M = g.petMarket()
        switch id {
        case "shelter": Page(title: "Animal Shelter") { listings(M.shelter) }
        case "store": Page(title: "Pet Store") { listings(M.store) }
        case "horse": Page(title: "Horse Ranch") { listings(M.horse) }
        case "cats": Page(title: "Cat Breeders") { ForEach(M.catList, id: \.self) { b in breed(b, g.petArt("cat", b), "cat:") } }
        case "dogs": Page(title: "Dog Breeders") { SectionTitle("This Year's Breeds"); ForEach(M.dogList, id: \.self) { b in breed(b, g.petArt("dog", b), "dog:") } }
        default:
            if id.hasPrefix("cat:") { let b = String(id.dropFirst(4)); Page(title: b) { listings(M.cats[b] ?? []) } }
            else if id.hasPrefix("dog:") { let b = String(id.dropFirst(4)); Page(title: b) { listings(M.dogs[b] ?? []) } }
            else { Page(title: "Pets") { Note("Nothing here.") } }
        }
    }
    func breed(_ b: String, _ art: String, _ pre: String) -> some View {
        NavigationLink(value: Route.petshop(pre + b)) { Row(icon: "paw", art: art, key: "-", title: b, nav: true) }.buttonStyle(.plain)
    }
    @ViewBuilder func listings(_ L: [PetListing]) -> some View {
        let g = store.game
        if L.isEmpty { Note("Nothing left here this year. Check back after your next birthday.") }
        ForEach(L) { x in
            Row(icon: "paw", art: g.petArt(x.sp, x.breed), key: "-", title: x.first, title2: "(\(x.breed))", sub: g.petLabel(x)) { store.buy = g.petInfo(x.id) }
        }
    }
}
