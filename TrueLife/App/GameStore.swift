import SwiftUI
import Observation

/// Holds the live game, runs engine calls, and auto-saves after every change.
@Observable
@MainActor
final class GameStore {
    private(set) var state: GameState
    let engine: GameEngine
    /// Result of the last action, shown as a banner in the open tab.
    var lastOutcome: ActionOutcome?
    /// True on first launch (no save yet) or when the player chose to start over.
    var needsSetup: Bool
    /// Set if the bundled JSON content failed to load.
    let contentError: String?

    private let saveStore: SaveStore

    init(saveStore: SaveStore = .standard) {
        var error: String?
        let catalog: Catalog
        do {
            catalog = try Catalog.load(bundle: .main)
        } catch let e {
            catalog = Catalog(events: [], jobs: [])
            error = String(describing: e)
        }
        let engine = GameEngine(catalog: catalog)
        self.engine = engine
        self.contentError = error
        self.saveStore = saveStore
        if let saved = saveStore.load() {
            state = saved
            needsSetup = false
        } else {
            state = engine.newLife(seed: Self.freshSeed())
            needsSetup = true
        }
    }

    static func freshSeed() -> UInt64 {
        UInt64.random(in: 1...UInt64.max)
    }

    var character: Character { state.character }
    var isDead: Bool { !state.character.isAlive }
    var canAgeUp: Bool { state.character.isAlive && state.pending == nil && !needsSetup }

    // MARK: Actions

    func ageUp() {
        guard canAgeUp else { return }
        engine.ageUp(&state)
        lastOutcome = nil
        save()
    }

    func choose(_ option: Int) {
        engine.choose(&state, option: option)
        save()
    }

    /// Runs one player action through the engine.
    @discardableResult
    func run(_ action: (GameEngine, inout GameState) -> ActionOutcome) -> ActionOutcome {
        let outcome = action(engine, &state)
        lastOutcome = outcome
        if outcome.ok { save() }
        return outcome
    }

    func startNewLife(firstName: String?, lastName: String?, gender: Gender?) {
        state = engine.newLife(seed: Self.freshSeed(), firstName: firstName, lastName: lastName, gender: gender)
        needsSetup = false
        lastOutcome = nil
        save()
    }

    func save() {
        do {
            try saveStore.save(state)
        } catch {
            print("Save failed: \(error)")
        }
    }
}
