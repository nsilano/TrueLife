import SwiftUI

@main
struct TrueLifeApp: App {
    @State private var store: GameStore
    @Environment(\.scenePhase) private var phase

    init() {
        FontLoader.registerFonts()
        _store = State(initialValue: GameStore())
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(store)
                .preferredColorScheme(.dark)
                .onChange(of: phase) { _, now in if now != .active { store.leaving() } }
        }
    }
}
