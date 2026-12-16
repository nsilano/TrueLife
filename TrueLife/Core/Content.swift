import Foundation

/// A random event, loaded from the events_*.json files.
///
/// Text can use placeholders: {name} {city} {mother} {father} {parent}
/// {sibling} {friend} {partner} {child} {job} {stranger}. An event whose text
/// names a person you don't have (e.g. {sibling} for an only child) is skipped
/// automatically, so you don't need to add a condition for that.
public struct LifeEvent: Codable, Identifiable, Equatable {
    public var id: String
    public var text: String
    public var minAge: Int
    public var maxAge: Int
    public var weight: Double?
    /// Only ever happens once per life.
    public var once: Bool?
    /// Years before it can happen again (default 6).
    public var cooldown: Int?
    public var requires: Requirements?
    public var effects: Effects?
    public var choices: [EventChoice]?

    public var resolvedWeight: Double { weight ?? 1 }
    public var resolvedCooldown: Int { cooldown ?? 6 }
    public var isChoice: Bool { !(choices ?? []).isEmpty }
}

public struct EventChoice: Codable, Equatable {
    public var text: String
    /// Line written to the log when this choice is picked (and succeeds).
    public var result: String
    public var effects: Effects?
    /// Chance (0...1) that it works out. Missing = always.
    public var chance: Double?
    public var failResult: String?
    public var failEffects: Effects?
    /// Greyed out unless these hold (e.g. enough money).
    public var requires: Requirements?
}

public struct Effects: Codable, Equatable {
    /// Keys: health, mood, smarts, charm, energy.
    public var stats: [String: Int]?
    public var money: Int?
    /// Keys: mother, father, parents, sibling, friend, partner, child, family.
    public var relationship: [String: Int]?
    public var addCondition: String?
    public var cureCondition: String?
    public var addFriend: Bool?
    public var addSibling: Bool?
    public var grades: Int?
    public var performance: Int?
    public var fired: Bool?
    public var breakUp: Bool?
    public var criminalRecord: Bool?
    /// Ends the life with this cause.
    public var death: String?

    public init(stats: [String: Int]? = nil, money: Int? = nil) {
        self.stats = stats
        self.money = money
    }
}

public struct Requirements: Codable, Equatable {
    public var minStats: [String: Int]?
    public var maxStats: [String: Int]?
    public var gender: Gender?
    public var hasJob: Bool?
    public var inSchool: Bool?
    public var inCollege: Bool?
    public var hasPartner: Bool?
    public var married: Bool?
    public var hasDegree: Bool?
    public var retired: Bool?
    public var minMoney: Int?
    public var maxMoney: Int?
    public var hasCondition: String?
    public var lacksCondition: String?
    public var hasRecord: Bool?
}

public struct EventFile: Codable {
    public var events: [LifeEvent]
}

public struct JobFile: Codable {
    public var jobs: [Job]
}

/// All loaded content.
public struct Catalog {
    public var events: [LifeEvent]
    public var jobs: [Job]

    public init(events: [LifeEvent], jobs: [Job]) {
        self.events = events
        self.jobs = jobs
    }

    public static let eventFileNames = ["events_child", "events_teen", "events_adult", "events_senior"]

    /// Loads content from JSON files. `url(name)` maps a file name (without
    /// extension) to its location, so this works with an app bundle or a folder.
    public static func load(url: (String) -> URL?) throws -> Catalog {
        let decoder = JSONDecoder()
        var events: [LifeEvent] = []
        for name in eventFileNames {
            guard let u = url(name) else { throw CatalogError.missingFile(name) }
            do {
                events += try decoder.decode(EventFile.self, from: Data(contentsOf: u)).events
            } catch {
                throw CatalogError.badFile(name, String(describing: error))
            }
        }
        guard let jobsURL = url("jobs") else { throw CatalogError.missingFile("jobs") }
        let jobs: [Job]
        do {
            jobs = try decoder.decode(JobFile.self, from: Data(contentsOf: jobsURL)).jobs
        } catch {
            throw CatalogError.badFile("jobs", String(describing: error))
        }
        return Catalog(events: events, jobs: jobs)
    }

    public static func load(folder: URL) throws -> Catalog {
        try load { folder.appendingPathComponent("\($0).json") }
    }

    public static func load(bundle: Bundle) throws -> Catalog {
        try load { bundle.url(forResource: $0, withExtension: "json") }
    }

    public func event(id: String) -> LifeEvent? {
        events.first { $0.id == id }
    }
}

public enum CatalogError: Error, CustomStringConvertible {
    case missingFile(String)
    case badFile(String, String)

    public var description: String {
        switch self {
        case .missingFile(let n): return "Missing content file \(n).json"
        case .badFile(let n, let e): return "Could not read \(n).json: \(e)"
        }
    }
}
