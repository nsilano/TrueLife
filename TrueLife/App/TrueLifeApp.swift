import SwiftUI

@main
struct TrueLifeApp: App {
    @State private var store: GameStore

    init() {
        FontLoader.registerFonts()
        _store = State(initialValue: GameStore())
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(store)
                .preferredColorScheme(.dark)
        }
    }
}
