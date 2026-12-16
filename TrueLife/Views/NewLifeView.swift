import SwiftUI

/// "Create a New Life": preview card, identity, birthplace, then Start / Randomize.
struct NewLifeView: View {
    @Environment(GameStore.self) private var store

    var body: some View {
        @Bindable var s = store
        let g = store.game
        VStack(spacing: 0) {
            header
            ScrollView {
                VStack(alignment: .leading, spacing: 12) {
                    preview(g)
                    eyebrow("IDENTITY")
                    HStack(alignment: .top, spacing: 12) {
                        field("First name", icon: "person.fill") { TextField("", text: $s.form.first).textInputAutocapitalization(.words).autocorrectionDisabled() }
                        field("Last name", icon: "person.2.fill") { TextField("", text: $s.form.last).textInputAutocapitalization(.words).autocorrectionDisabled() }
                    }
                    field("Gender", icon: "figure.stand") {
                        Picker("Gender", selection: $s.form.gender) {
                            Text("♂  Male").tag("male"); Text("♀  Female").tag("female")
                        }.pickerStyle(.menu).labelsHidden().tint(Theme.text).frame(maxWidth: .infinity, alignment: .leading)
                    }
                    eyebrow("BIRTHPLACE")
                    field("Birth country", icon: "globe") {
                        Picker("Country", selection: $s.form.country) {
                            ForEach(g.countryNames, id: \.self) { Text("\(g.flag($0))  \($0)").tag($0) }
                        }.pickerStyle(.menu).labelsHidden().tint(Theme.text).frame(maxWidth: .infinity, alignment: .leading)
                        .onChange(of: s.form.country) { _, c in s.form.city = g.cities(in: c).randomElement() ?? "" }
                    }
                    field("Birth city", icon: "mappin.and.ellipse") {
                        Picker("City", selection: $s.form.city) {
                            ForEach(g.cities(in: s.form.country), id: \.self) { Text($0).tag($0) }
                        }.pickerStyle(.menu).labelsHidden().tint(Theme.text).frame(maxWidth: .infinity, alignment: .leading)
                    }
                    field("Family background", icon: "creditcard.fill") {
                        Picker("Wealth", selection: $s.form.wealth) {
                            Text("Random").tag(""); Text("Struggling").tag("poor"); Text("Comfortable").tag("middle"); Text("Wealthy").tag("rich")
                        }.pickerStyle(.menu).labelsHidden().tint(Theme.text).frame(maxWidth: .infinity, alignment: .leading)
                    }
                    Text("Parents, siblings, looks and talents are always left to chance.").font(Theme.font(13)).foregroundStyle(Theme.muted)
                }.padding(14)
            }.scrollDismissesKeyboard(.interactively)
            footer
        }.background(Theme.background.ignoresSafeArea())
    }

    var header: some View {
        HStack(spacing: 12) {
            Image(systemName: "figure.and.child.holdinghands").font(.system(size: 24, weight: .semibold)).foregroundStyle(Theme.coral)
                .frame(width: 50, height: 50).background(Color(hex: 0x0B1626), in: RoundedRectangle(cornerRadius: 12))
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(Theme.divider))
            VStack(alignment: .leading, spacing: 0) {
                Text("TRUELIFE").font(Theme.font(12, .heavy)).tracking(1.5).foregroundStyle(Theme.sky)
                Text("Create a New Life").font(Theme.font(24, .heavy)).foregroundStyle(Theme.text)
            }
            Spacer()
            if store.canCancelSetup {
                Button { store.cancelSetup() } label: {
                    Text("X").font(Theme.font(20, .heavy)).foregroundStyle(Theme.text).frame(width: 42, height: 42)
                        .overlay(RoundedRectangle(cornerRadius: 8).stroke(Theme.divider, lineWidth: 2))
                }.buttonStyle(.plain)
            }
        }
        .padding(.horizontal, 14).padding(.vertical, 10).background(Theme.panel)
        .overlay(alignment: .bottom) { Rectangle().fill(Theme.divider).frame(height: 1) }
    }

    func preview(_ g: Game) -> some View {
        let f = store.form
        let name = "\(f.first) \(f.last)".trimmingCharacters(in: .whitespaces)
        return VStack(spacing: 8) {
            Text(String((f.first.first.map(String.init) ?? "?") + (f.last.first.map(String.init) ?? "")).uppercased())
                .font(Theme.font(38, .heavy)).foregroundStyle(Color(hex: 0x0E1A2B))
                .frame(width: 104, height: 104).background(f.gender == "male" ? Color(hex: 0xBFE0F8) : Color(hex: 0xF8C9DA), in: Circle())
                .padding(4).background(Color(hex: 0x12294A), in: Circle()).overlay(Circle().stroke(Color(hex: 0x3B5A86), lineWidth: 3))
            Text("APPEARANCE PREVIEW").font(Theme.font(12, .heavy)).tracking(1.5).foregroundStyle(Theme.muted).padding(.top, 4)
            HStack(spacing: 8) {
                toggle("Baby", icon: "figure.and.child.holdinghands", on: !f.adultPreview) { store.form.adultPreview = false }
                toggle("Adult", icon: "person.text.rectangle.fill", on: f.adultPreview) { store.form.adultPreview = true }
            }
            Text("New life").font(Theme.font(17, .bold)).foregroundStyle(Theme.sky)
            Text(name.isEmpty ? "Unnamed" : name).font(Theme.font(26, .heavy)).foregroundStyle(Theme.text).multilineTextAlignment(.center)
            Text("\(g.flag(f.country)) \(f.city), \(f.country)").font(Theme.font(17)).foregroundStyle(Theme.muted)
        }
        .frame(maxWidth: .infinity).padding(.vertical, 16).padding(.horizontal, 12)
        .background(LinearGradient(colors: [Color(hex: 0x14305A), Color(hex: 0x102542)], startPoint: .top, endPoint: .bottom), in: RoundedRectangle(cornerRadius: 16))
        .overlay(RoundedRectangle(cornerRadius: 16).stroke(Color(hex: 0x1D3D6B)))
    }

    func toggle(_ t: String, icon: String, on: Bool, _ a: @escaping () -> Void) -> some View {
        Button(action: a) {
            HStack(spacing: 8) { Image(systemName: icon); Text(t).font(Theme.font(16, .bold)) }
                .foregroundStyle(Theme.text).padding(.horizontal, 16).frame(minHeight: 44)
                .background(on ? Theme.blue : .clear, in: RoundedRectangle(cornerRadius: 8))
                .overlay(RoundedRectangle(cornerRadius: 8).stroke(on ? Color(hex: 0x2F8FE0) : Color(hex: 0x3B5A86), lineWidth: 2))
        }.buttonStyle(.plain)
    }

    var footer: some View {
        VStack(spacing: 10) {
            bigButton("Start Life", systemImage: "play.circle.fill") { store.startLife() }
            bigButton("Randomize Details", systemImage: "dice.fill") { store.randomizeForm() }
        }
        .padding(.horizontal, 14).padding(.top, 10).padding(.bottom, 8)
        .background(Theme.background).overlay(alignment: .top) { Rectangle().fill(Theme.divider).frame(height: 1) }
    }

    func bigButton(_ t: String, systemImage: String, _ a: @escaping () -> Void) -> some View {
        Button(action: a) {
            HStack(spacing: 8) { Image(systemName: systemImage); Text(t).font(Theme.font(18, .heavy)) }
                .foregroundStyle(.white).frame(maxWidth: .infinity, minHeight: 54)
                .background(Theme.blue, in: RoundedRectangle(cornerRadius: 10))
                .shadow(color: Color(hex: 0x0A4F8F), radius: 0, y: 4)
        }.buttonStyle(.plain)
    }

    func eyebrow(_ t: String) -> some View { Text(t).font(Theme.font(12, .heavy)).tracking(1.5).foregroundStyle(Theme.sky).padding(.top, 4) }

    func field<C: View>(_ title: String, icon: String, @ViewBuilder _ content: () -> C) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 8) { Image(systemName: icon).foregroundStyle(Theme.sky).frame(width: 22); Text(title).font(Theme.font(16, .bold)).foregroundStyle(Theme.text) }
            content().font(Theme.font(19, .semibold)).foregroundStyle(Theme.text)
                .padding(.horizontal, 14).frame(minHeight: 54, alignment: .leading).frame(maxWidth: .infinity)
                .background(Color(hex: 0x0B1626), in: RoundedRectangle(cornerRadius: 10))
                .overlay(RoundedRectangle(cornerRadius: 10).stroke(Theme.divider, lineWidth: 2))
        }
    }
}
