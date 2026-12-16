import SwiftUI

struct NewLifeView: View {
    @Environment(GameStore.self) private var store
    @State private var first = ""
    @State private var last = ""
    @State private var gender: String? = nil

    var body: some View {
        @Bindable var s = store
        let countries = store.game.T("COUNTRIES")
        let cities = s.setupCountry.map { countries[$0].strings } ?? []
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                Text("A New Life").font(Theme.font(34, .heavy)).foregroundStyle(Theme.text)
                Text("Name your character, or leave it blank for a random one.").font(Theme.font(14)).foregroundStyle(Theme.muted)
                card {
                    TextField("First name (random)", text: $first).textInputAutocapitalization(.words)
                    Divider().overlay(Theme.divider)
                    TextField("Last name (random)", text: $last).textInputAutocapitalization(.words)
                }
                card("Born in") {
                    Picker("Country", selection: $s.setupCountry) {
                        Text("Random country").tag(String?.none)
                        ForEach(countries.keys, id: \.self) { Text($0).tag(String?.some($0)) }
                    }.pickerStyle(.menu).tint(Theme.text).frame(maxWidth: .infinity, alignment: .leading)
                    .onChange(of: s.setupCountry) { _, _ in s.setupCity = nil }
                    Divider().overlay(Theme.divider)
                    Picker("City", selection: $s.setupCity) {
                        Text(s.setupCountry == nil ? "Pick a country first" : "Random city or town").tag(String?.none)
                        ForEach(cities, id: \.self) { Text($0).tag(String?.some($0)) }
                    }.pickerStyle(.menu).tint(Theme.text).disabled(s.setupCountry == nil).frame(maxWidth: .infinity, alignment: .leading)
                }
                card("Family background") {
                    Picker("Wealth", selection: $s.setupWealth) {
                        Text("Random").tag(String?.none); Text("Struggling").tag(String?.some("poor"))
                        Text("Comfortable").tag(String?.some("middle")); Text("Wealthy").tag(String?.some("rich"))
                    }.pickerStyle(.segmented)
                }
                card("Born a") {
                    Picker("Gender", selection: $gender) {
                        Text("Random").tag(String?.none); Text("Boy").tag(String?.some("male")); Text("Girl").tag(String?.some("female"))
                    }.pickerStyle(.segmented)
                }
                Text("Parents, siblings, looks and talents are always left to chance.").font(Theme.font(13)).foregroundStyle(Theme.muted)
                Button { store.newLife(first: first, last: last, gender: gender) } label: {
                    Text("Be Born").font(Theme.font(20, .heavy)).foregroundStyle(.white).frame(maxWidth: .infinity, minHeight: 54)
                        .background(Theme.coral, in: RoundedRectangle(cornerRadius: 16))
                }
            }.padding(20)
        }
    }

    @ViewBuilder func card<C: View>(_ title: String? = nil, @ViewBuilder _ content: () -> C) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            if let title { Text(title.uppercased()).font(Theme.font(11, .bold)).foregroundStyle(Theme.muted).tracking(1) }
            content()
        }
        .font(Theme.font(17, .semibold)).foregroundStyle(Theme.text)
        .padding(16).frame(maxWidth: .infinity, alignment: .leading)
        .background(Theme.panel, in: RoundedRectangle(cornerRadius: 16))
    }
}
