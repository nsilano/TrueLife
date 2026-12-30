import Foundation

// MARK: - Random events (content/events_*.json)

public struct Requirements: Codable, Equatable {
    public var minStats: [String: Int]?
    public var maxStats: [String: Int]?
    public var gender: String?
    public var hasJob: Bool?
    public var inSchool: Bool?
    public var inCollege: Bool?
    public var hasPartner: Bool?
    public var married: Bool?
    public var hasDegree: Bool?
    public var retired: Bool?
    public var hasRecord: Bool?
    public var smokes: Bool?
    public var heavyDrinker: Bool?
    public var hasCar: Bool?
    public var license: Bool?
    public var hasPet: Bool?
    public var home: String?
    public var wealth: String?
    public var minMoney: Int?
    public var maxMoney: Int?
    public var hasCondition: String?
    public var lacksCondition: String?
    public var minTraits: [String: Int]?
    public var maxTraits: [String: Int]?
    public var mem: String?
    public var noMem: String?
    /// Fame score range (0-100) for fame events.
    public var minFame: Int?
    public var minHeat: Int?
    public var maxFame: Int?
}

public struct BuyHome: Codable, Equatable { public var type: String; public var down: Int }

public struct Effects: Codable, Equatable {
    public var stats: [String: Int]?
    public var stress: Int?
    public var fitness: Int?
    public var karma: Int?
    public var money: Int?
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
    public var license: Bool?
    public var wreckCar: Bool?
    public var addict: [String: Int]?
    public var learn: Int?
    public var prison: Int?
    public var prisonFor: String?
    public var prisonDelta: Int?
    public var behave: Int?
    public var buyHome: BuyHome?
    public var addPet: String?
    public var petDies: Bool?
    public var death: String?
    public var traits: [String: Int]?
    public var mem: String?
    /// Grows (or shrinks) every social media account by this fraction of its real followers.
    public var followers: Double?
    public var fame: Int?
}

public struct EventChoice: Codable, Equatable {
    public var text: String
    public var result: String
    public var effects: Effects?
    public var chance: Double?
    public var failResult: String?
    public var failEffects: Effects?
    public var requires: Requirements?
    /// When set, picking this choice starts a fight against this foe (see FOES) instead of resolving at once.
    public var fight: String?
    /// The stat that moves the odds, by up to 25 points either way.
    public var stat: String?
    /// Only shown to players who meet `requires`; everyone else never sees it.
    public var only: Bool?
}

public struct LifeEvent: Codable, Equatable, Identifiable {
    public var id: String
    public var title: String?
    public var cat: String?
    public var text: String
    public var minAge: Int
    public var maxAge: Int
    public var weight: Double?
    public var once: Bool?
    public var cooldown: Int?
    public var prison: Bool?
    public var requires: Requirements?
    /// Which stats make this event come up more (or, below 0, less) often.
    public var lean: [String: Double]?
    public var effects: Effects?
    public var choices: [EventChoice]?
}

// MARK: - Jobs (content/jobs.json)

public struct Qual: Codable, Equatable {
    public var lvl: String?
    public var fields: [String]?
    public var deg: String?
    public var skill: [String: Int]?
}
public struct ExpReq: Codable, Equatable { public var sector: String; public var years: Int }
public struct JobReq: Codable, Equatable {
    public var qual: [Qual]?
    public var lic: String?
    public var exp: ExpReq?
    public var charm: Int?
    public var clean: Bool?
    public var fit: Int?
}
public struct JobDef: Codable, Equatable, Identifiable {
    public var id: String
    public var titles: [String]
    public var sector: String
    public var emp: String
    public var salary: Int
    public var minAge: Int
    public var partTime: Bool
    public var minSmarts: Int
    public var minCharm: Int
    public var req: JobReq?
    public var mult: Double?
    public var promo: Double?
    public var vol: Bool?
    public var danger: Double?
    public var grants: Grant?
}

struct JobFile: Codable { var jobs: [JobDef] }
struct EventFile: Codable { var events: [LifeEvent] }

// MARK: - Everything loaded from disk

public struct Catalog {
    public var events: [LifeEvent]
    public var jobs: [JobDef]
    public var world: JSON

    public static let eventFiles = ["events_child", "events_teen", "events_adult", "events_senior", "events_life", "events_fame", "events_curveball", "events_stories"]

    public init(events: [LifeEvent], jobs: [JobDef], world: JSON) {
        self.events = events; self.jobs = jobs; self.world = world
    }

    public static func load(url: (String) -> URL?) throws -> Catalog {
        let dec = JSONDecoder()
        var events: [LifeEvent] = []
        for n in eventFiles {
            guard let u = url(n) else { throw CatalogError.missing(n) }
            do { events += try dec.decode(EventFile.self, from: Data(contentsOf: u)).events }
            catch { throw CatalogError.bad(n, String(describing: error)) }
        }
        guard let ju = url("jobs") else { throw CatalogError.missing("jobs") }
        let jobs: [JobDef]
        do { jobs = try dec.decode(JobFile.self, from: Data(contentsOf: ju)).jobs }
        catch { throw CatalogError.bad("jobs", String(describing: error)) }
        guard let wu = url("world") else { throw CatalogError.missing("world") }
        let world: JSON
        do { world = try JSONParser.parse(Data(contentsOf: wu)) }
        catch { throw CatalogError.bad("world", String(describing: error)) }
        return Catalog(events: events, jobs: jobs, world: world)
    }

    public static func load(folder: URL) throws -> Catalog {
        try load { folder.appendingPathComponent("\($0).json") }
    }
    public static func load(bundle: Bundle) throws -> Catalog {
        try load { bundle.url(forResource: $0, withExtension: "json") }
    }
}

public enum CatalogError: Error, CustomStringConvertible {
    case missing(String), bad(String, String)
    public var description: String {
        switch self {
        case .missing(let n): return "Missing content file \(n).json"
        case .bad(let n, let e): return "Could not read \(n).json: \(e)"
        }
    }
}
