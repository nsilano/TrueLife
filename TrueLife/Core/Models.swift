import Foundation

// MARK: - Stats

public enum StatKind: String, Codable, CaseIterable, Identifiable {
    case health, mood, smarts, charm, energy

    public var id: String { rawValue }
    public var label: String { rawValue.capitalized }
}

public struct Stats: Codable, Equatable {
    public var health: Int
    public var mood: Int
    public var smarts: Int
    public var charm: Int
    public var energy: Int

    public init(health: Int, mood: Int, smarts: Int, charm: Int, energy: Int) {
        self.health = health
        self.mood = mood
        self.smarts = smarts
        self.charm = charm
        self.energy = energy
    }

    public subscript(kind: StatKind) -> Int {
        get {
            switch kind {
            case .health: return health
            case .mood: return mood
            case .smarts: return smarts
            case .charm: return charm
            case .energy: return energy
            }
        }
        set {
            let v = min(100, max(0, newValue))
            switch kind {
            case .health: health = v
            case .mood: mood = v
            case .smarts: smarts = v
            case .charm: charm = v
            case .energy: energy = v
            }
        }
    }
}

// MARK: - People

public enum Gender: String, Codable, CaseIterable {
    case male, female

    public var childWord: String { self == .male ? "boy" : "girl" }
}

public enum Relation: String, Codable, CaseIterable {
    case mother, father, sibling, partner, spouse, friend, child

    public func label(for gender: Gender) -> String {
        switch self {
        case .mother: return "Mother"
        case .father: return "Father"
        case .sibling: return gender == .male ? "Brother" : "Sister"
        case .partner: return gender == .male ? "Boyfriend" : "Girlfriend"
        case .spouse: return gender == .male ? "Husband" : "Wife"
        case .friend: return "Friend"
        case .child: return gender == .male ? "Son" : "Daughter"
        }
    }

    public var isFamily: Bool {
        switch self {
        case .mother, .father, .sibling, .child: return true
        default: return false
        }
    }

    public var isRomantic: Bool { self == .partner || self == .spouse }
}

public struct Person: Codable, Identifiable, Equatable {
    public var id: UUID
    public var firstName: String
    public var lastName: String
    public var gender: Gender
    public var relation: Relation
    public var age: Int
    /// 0...100 relationship meter.
    public var closeness: Int
    public var isAlive: Bool = true

    public var fullName: String { "\(firstName) \(lastName)" }
    public var relationLabel: String { relation.label(for: gender) }
}

// MARK: - Health conditions

public struct Condition: Codable, Identifiable, Equatable {
    public var id: String
    public var name: String
    /// Health lost per year while you have it.
    public var healthDrain: Int
    public var moodDrain: Int
    public var energyDrain: Int
    /// Chance per year it goes away on its own.
    public var naturalCure: Double
    /// Chance a doctor visit clears it.
    public var doctorCure: Double
}

// MARK: - Education

public enum SchoolStage: String, Codable {
    case none, elementary, middle, high, college, finished

    public var label: String {
        switch self {
        case .none: return "Not in school"
        case .elementary: return "Elementary School"
        case .middle: return "Middle School"
        case .high: return "High School"
        case .college: return "College"
        case .finished: return "Done with school"
        }
    }
}

public struct Education: Codable, Equatable {
    public var stage: SchoolStage = .none
    /// 0...100 report-card meter.
    public var grades: Int = 65
    public var hasDiploma = false
    public var degree: String? = nil
    public var major: String? = nil
    public var collegeYear = 0
    public var droppedOut = false

    public var inSchool: Bool {
        switch stage {
        case .elementary, .middle, .high: return true
        default: return false
        }
    }
}

// MARK: - Work

public struct Job: Codable, Identifiable, Equatable {
    public var id: String
    /// Title ladder; promotions move one rung up.
    public var titles: [String]
    public var salary: Int
    public var minAge: Int
    public var minSmarts: Int
    public var minCharm: Int
    public var needsDiploma: Bool
    public var needsDegree: Bool
    /// If set, the degree must be in one of these majors.
    public var majors: [String]?
    public var partTime: Bool

    public var title: String { titles.first ?? id }
}

public struct Employment: Codable, Equatable {
    public var job: Job
    public var level: Int
    public var salary: Int
    /// 0...100 performance meter.
    public var performance: Int
    public var years: Int
    public var yearsAtLevel: Int
    public var askedForPromotionThisYear = false

    public var title: String { job.titles[min(level, job.titles.count - 1)] }
    public var canPromote: Bool { level < job.titles.count - 1 }
}

// MARK: - Log

public struct LogEntry: Codable, Identifiable, Equatable {
    public var id: UUID
    public var text: String
    /// Short muted summary of what changed, e.g. "+3 Smarts · −$50".
    public var detail: String?

    public init(text: String, detail: String? = nil) {
        self.id = UUID()
        self.text = text
        self.detail = detail
    }
}

public struct LogYear: Codable, Identifiable, Equatable {
    public var id: UUID
    public var age: Int
    public var entries: [LogEntry]

    public init(age: Int, entries: [LogEntry] = []) {
        self.id = UUID()
        self.age = age
        self.entries = entries
    }
}

// MARK: - Character

public struct Character: Codable, Equatable {
    public var firstName: String
    public var lastName: String
    public var gender: Gender
    public var birthplace: String
    public var age: Int
    public var stats: Stats
    public var money: Int
    public var education = Education()
    public var employment: Employment? = nil
    public var retired = false
    public var pension = 0
    public var people: [Person] = []
    public var conditions: [Condition] = []
    public var criminalRecord = 0
    public var timesCaught = 0
    public var isAlive = true
    public var causeOfDeath: String? = nil
    /// Per-year limits, cleared on every birthday.
    public var thisYear = YearFlags()

    public var fullName: String { "\(firstName) \(lastName)" }

    public var initials: String {
        "\(firstName.prefix(1))\(lastName.prefix(1))".uppercased()
    }

    /// Short occupation line for the header ("Student", "Barista", ...).
    public var occupation: String {
        if let e = employment, !e.job.partTime || !education.inSchool { return e.title }
        if retired { return "Retired" }
        switch education.stage {
        case .elementary, .middle, .high, .college: return "Student"
        default: break
        }
        if age < 5 { return age < 2 ? "Baby" : "Toddler" }
        if let e = employment { return e.title }
        return "Unemployed"
    }

    public var alivePeople: [Person] { people.filter { $0.isAlive } }

    public func people(_ relation: Relation) -> [Person] {
        alivePeople.filter { $0.relation == relation }
    }

    public var partner: Person? {
        alivePeople.first { $0.relation.isRomantic }
    }

    public var parents: [Person] {
        alivePeople.filter { $0.relation == .mother || $0.relation == .father }
    }

    public func has(condition id: String) -> Bool {
        conditions.contains { $0.id == id }
    }
}

public struct YearFlags: Codable, Equatable {
    public var appliedJobs: Set<String> = []
    public var askedMoney: Set<UUID> = []
    public var triedForBaby = false
    public var triedDating = 0
}

// MARK: - Pending choice event

public struct PendingChoice: Codable, Equatable, Identifiable {
    public var id: UUID = UUID()
    public var eventID: String
    public var text: String
    public var choices: [RenderedChoice]
    /// Which person each placeholder ({friend}, {sibling}...) was bound to.
    public var bindings: [String: UUID]
    /// Text each placeholder was replaced with, so results read the same.
    public var words: [String: String]
}

public struct RenderedChoice: Codable, Equatable, Identifiable {
    public var id: Int
    public var text: String
    public var enabled: Bool
}

// MARK: - Whole save file

public struct GameState: Codable, Equatable {
    public static let currentVersion = 1

    public var version = GameState.currentVersion
    public var character: Character
    public var log: [LogYear] = []
    public var pending: PendingChoice? = nil
    public var seenEvents: Set<String> = []
    /// Age at which each event last happened, for repeat cooldowns.
    public var lastSeenAge: [String: Int] = [:]
    public var rng: SplitMix64
    /// Seed this life started from.
    public var seed: UInt64
    /// Counters for the end-of-life summary.
    public var friendsMade = 0
    public var jobsHeld = 0
    public var peakMoney = 0

    public init(character: Character, seed: UInt64) {
        self.character = character
        self.seed = seed
        self.rng = SplitMix64(seed: seed)
    }
}
