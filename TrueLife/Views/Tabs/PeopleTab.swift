import SwiftUI

struct PeopleTab: View {
    @Environment(GameStore.self) var store

    var body: some View {
        let c = store.character
        let alive = c.alivePeople
        let family = alive.filter { [.mother, .father, .sibling].contains($0.relation) }
        let love = alive.filter { $0.relation.isRomantic }
        let kids = alive.filter { $0.relation == .child }
        let friends = alive.filter { $0.relation == .friend }
        let gone = c.people.filter { !$0.isAlive && $0.relation != .friend }

        SheetBody {
            if c.age >= 4 {
                HStack(spacing: 10) {
                    if c.age >= 15 && c.partner == nil {
                        Menu {
                            Button("Men") { store.run { e, s in e.findDate(.male, &s) } }
                            Button("Women") { store.run { e, s in e.findDate(.female, &s) } }
                            Button("Anyone") { store.run { e, s in e.findDate(nil, &s) } }
                        } label: {
                            pill("Find a Date", symbol: "heart.fill")
                        }
                    }
                    Button {
                        store.run { e, s in e.makeFriend(&s) }
                    } label: {
                        pill("Make a Friend", symbol: "hand.wave.fill")
                    }
                    .buttonStyle(PressScaleStyle())
                }
            }

            group("Family", family)
            group(love.first?.relation == .spouse ? "Married" : "Dating", love)
            group("Children", kids)
            group("Friends", friends)

            if !gone.isEmpty {
                Card(title: "In memory") {
                    ForEach(gone) { p in
                        Text("\(p.fullName) · \(p.relationLabel) · died at \(p.age)")
                            .font(Theme.font(14))
                            .foregroundStyle(Theme.muted)
                    }
                }
            }
        }
        .navigationDestination(for: UUID.self) { id in
            PersonDetail(personID: id)
        }
    }

    @ViewBuilder
    private func group(_ title: String, _ people: [Person]) -> some View {
        if !people.isEmpty {
            Card(title: title) {
                ForEach(people) { p in
                    NavigationLink(value: p.id) {
                        PersonRow(person: p)
                    }
                    .buttonStyle(.plain)
                    if p.id != people.last?.id {
                        Rectangle().fill(Theme.divider).frame(height: 1)
                    }
                }
            }
        }
    }

    private func pill(_ title: String, symbol: String) -> some View {
        Label(title, systemImage: symbol)
            .font(Theme.font(15, .bold))
            .foregroundStyle(.white)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 11)
            .background(Theme.coral, in: Capsule())
    }
}

struct PersonRow: View {
    let person: Person

    var body: some View {
        HStack(spacing: 12) {
            AvatarView(initials: person.initials, size: 40, color: person.avatarColor)
            VStack(alignment: .leading, spacing: 3) {
                HStack {
                    Text(person.fullName)
                        .font(Theme.font(16, .bold))
                        .foregroundStyle(Theme.text)
                    Spacer()
                    Text("\(person.relationLabel) · \(person.age)")
                        .font(Theme.font(13))
                        .foregroundStyle(Theme.muted)
                }
                MeterBar(value: person.closeness, height: 8)
            }
            Image(systemName: "chevron.right")
                .font(.system(size: 13, weight: .bold))
                .foregroundStyle(Theme.muted)
        }
        .padding(.vertical, 4)
        .contentShape(Rectangle())
    }
}

/// One person: relationship meter and things you can do together.
struct PersonDetail: View {
    @Environment(GameStore.self) var store
    let personID: UUID
    @State var confirm: PersonAction? = nil

    var body: some View {
        let c = store.character
        SheetBody {
            if let p = c.person(personID), p.isAlive {
                Card {
                    HStack(spacing: 14) {
                        AvatarView(initials: p.initials, size: 60, color: p.avatarColor)
                        VStack(alignment: .leading, spacing: 0) {
                            Text(p.fullName)
                                .font(Theme.font(22, .heavy))
                                .foregroundStyle(Theme.text)
                            Text("\(p.relationLabel) · Age \(p.age)")
                                .font(Theme.font(14))
                                .foregroundStyle(Theme.muted)
                        }
                        Spacer()
                    }
                    StatRow(label: "Bond", value: p.closeness)
                }
                ForEach(store.engine.actions(for: p, c)) { action in
                    ActionRow(
                        symbol: symbol(action),
                        title: action.title(for: p, playerAge: c.age),
                        subtitle: subtitle(action),
                        tag: action == .spendTime ? "\(Fmt.minus)10 ⚡︎" : nil,
                        tint: action.isDestructive ? Theme.yellow : Theme.coral
                    ) {
                        if action == .breakUp {
                            confirm = action
                        } else {
                            store.run { e, s in e.interact(action, with: personID, &s) }
                        }
                    }
                }
            } else {
                Card {
                    Text("They're no longer in your life.")
                        .font(Theme.font(16))
                        .foregroundStyle(Theme.muted)
                }
            }
        }
        .navigationTitle(c.person(personID)?.firstName ?? "")
        .confirmationDialog("Are you sure?", isPresented: Binding(get: { confirm != nil }, set: { if !$0 { confirm = nil } }), titleVisibility: .visible) {
            Button("Yes, end it", role: .destructive) {
                store.run { e, s in e.interact(.breakUp, with: personID, &s) }
                confirm = nil
            }
        }
    }

    private func symbol(_ a: PersonAction) -> String {
        switch a {
        case .spendTime: return "cup.and.saucer.fill"
        case .gift: return "gift.fill"
        case .argue: return "bubble.left.and.exclamationmark.bubble.right.fill"
        case .askMoney: return "dollarsign.circle.fill"
        case .propose: return "sparkles"
        case .haveChild: return "figure.and.child.holdinghands"
        case .breakUp: return "heart.slash.fill"
        }
    }

    private func subtitle(_ a: PersonAction) -> String? {
        switch a {
        case .spendTime: return "Grow closer"
        case .gift: return "A sure way to their heart"
        case .argue: return "Hurts your bond"
        case .askMoney: return "Once a year"
        case .propose: return "Better odds when you're close"
        case .haveChild: return "Once a year"
        case .breakUp: return nil
        }
    }
}
