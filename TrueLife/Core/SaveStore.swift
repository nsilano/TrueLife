import Foundation

/// Saves the whole game as one JSON file in the app's Documents folder.
public struct SaveStore {
    public let url: URL

    public init(url: URL) {
        self.url = url
    }

    public static var standard: SaveStore {
        let docs = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first
            ?? URL(fileURLWithPath: NSTemporaryDirectory())
        return SaveStore(url: docs.appendingPathComponent("truelife_save.json"))
    }

    public func load() -> GameState? {
        guard let data = try? Data(contentsOf: url) else { return nil }
        guard let state = try? JSONDecoder().decode(GameState.self, from: data),
              state.version <= GameState.currentVersion else { return nil }
        return state
    }

    public func save(_ state: GameState) throws {
        let data = try JSONEncoder().encode(state)
        try data.write(to: url, options: .atomic)
    }

    public func delete() {
        try? FileManager.default.removeItem(at: url)
    }
}
