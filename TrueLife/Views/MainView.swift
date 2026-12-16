import SwiftUI

enum GameTab: String, Identifiable, CaseIterable {
    case me, work, people, doing

    var id: String { rawValue }

    var title: String {
        switch self {
        case .me: return "Me"
        case .work: return "Work"
        case .people: return "People"
        case .doing: return "Do"
        }
    }

    var symbol: String {
        switch self {
        case .me: return "person"
        case .work: return "briefcase"
        case .people: return "person.2"
        case .doing: return "sparkles"
        }
    }
}

/// The one main screen: header, life log, tab bar with AGE button, stats.
struct MainView: View {
    @Environment(GameStore.self) var store
    @State var openTab: GameTab? = nil
    @State var showCover = false
    @State var launched = false

    var body: some View {
        VStack(spacing: 0) {
            HeaderView(character: store.character)
                .fullScreenCover(isPresented: $showCover) {
                    CoverView()
                }
            LifeLogView(log: store.state.log)
                .sheet(item: pendingBinding) { pending in
                    ChoiceSheet(pending: pending, age: store.character.age) { store.choose($0) }
                }
            AgeTabBar(
                ageEnabled: store.canAgeUp,
                age: store.character.age,
                onTab: { tab in
                    store.lastOutcome = nil
                    openTab = tab
                },
                onAge: { store.ageUp() }
            )
            .zIndex(1)
            StatsPanel(stats: store.character.stats)
        }
        .background(Theme.background.ignoresSafeArea())
        .sheet(item: $openTab) { tab in
            TabSheet(tab: tab)
        }
        .onChange(of: wantsCover, initial: true) { _, want in
            let firstCall = !launched
            launched = true
            guard want else {
                showCover = false
                return
            }
            // Let any open sheet finish closing before the cover slides up.
            openTab = nil
            let delay = firstCall ? 0 : 0.45
            DispatchQueue.main.asyncAfter(deadline: .now() + delay) {
                if wantsCover { showCover = true }
            }
        }
        .overlay {
            if let error = store.contentError {
                Text("Content failed to load:\n\(error)")
                    .font(Theme.font(13))
                    .foregroundStyle(Theme.coral)
                    .padding()
                    .background(Theme.panel, in: RoundedRectangle(cornerRadius: 12))
                    .padding()
            }
        }
    }

    private var pendingBinding: Binding<PendingChoice?> {
        Binding(get: { store.state.pending }, set: { _ in })
    }

    private var wantsCover: Bool {
        store.needsSetup || store.isDead
    }
}

/// Wraps each tab in a navigation stack with the shared look.
struct TabSheet: View {
    let tab: GameTab
    @Environment(\.dismiss) var dismiss

    var body: some View {
        NavigationStack {
            Group {
                switch tab {
                case .me: MeTab()
                case .work: WorkTab()
                case .people: PeopleTab()
                case .doing: DoTab()
                }
            }
            .navigationTitle(tab.title)
            .navigationBarTitleDisplayMode(.inline)
            .toolbarBackground(Theme.panel, for: .navigationBar)
            .toolbarBackground(.visible, for: .navigationBar)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Done") { dismiss() }
                        .font(Theme.font(16, .bold))
                        .foregroundStyle(Theme.coral)
                }
            }
        }
        .presentationBackground(Theme.background)
        .presentationDragIndicator(.visible)
    }
}

/// Full-screen cover for the death summary and new-life setup.
struct CoverView: View {
    @Environment(GameStore.self) var store

    var body: some View {
        Group {
            if store.needsSetup {
                NewLifeView()
            } else {
                DeathSummaryView()
            }
        }
        .background(Theme.background.ignoresSafeArea())
    }
}

#Preview {
    MainView()
        .environment(GameStore(saveStore: SaveStore(url: FileManager.default.temporaryDirectory.appendingPathComponent("preview.json"))))
        .preferredColorScheme(.dark)
}
