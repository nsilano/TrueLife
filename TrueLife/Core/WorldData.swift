import Foundation

/// Name lists, fictional places and other built-in tables.
public enum WorldData {
    public static let maleNames = [
        "Aaron", "Adrian", "Ali", "Andre", "Ben", "Caleb", "Carlos", "Dante", "David", "Diego",
        "Eli", "Elias", "Ethan", "Felix", "Gabriel", "Hassan", "Henry", "Hugo", "Isaac", "Jack",
        "James", "Jamal", "Jonah", "Jun", "Kai", "Kenji", "Leo", "Liam", "Lucas", "Marco",
        "Mateo", "Max", "Miles", "Milo", "Nate", "Noah", "Omar", "Oscar", "Owen", "Rafael",
        "Ravi", "Rory", "Sam", "Santiago", "Theo", "Tomas", "Victor", "Wes", "Xavier", "Zane",
    ]

    public static let femaleNames = [
        "Abby", "Aisha", "Alma", "Amara", "Ana", "Bea", "Chloe", "Clara", "Dana", "Daria",
        "Elena", "Ella", "Emma", "Eva", "Fatima", "Gemma", "Grace", "Hana", "Ivy", "Jade",
        "Julia", "June", "Kira", "Layla", "Lena", "Lila", "Lucia", "Maya", "Mei", "Mia",
        "Nadia", "Nina", "Nora", "Olive", "Paige", "Priya", "Quinn", "Rosa", "Ruby", "Sara",
        "Selin", "Sofia", "Tess", "Uma", "Vera", "Wren", "Yara", "Yuki", "Zara", "Zoe",
    ]

    public static let lastNames = [
        "Abbott", "Alvarez", "Ashby", "Bauer", "Bell", "Brennan", "Castillo", "Chen", "Cole", "Dalton",
        "Diaz", "Ellison", "Ferreira", "Fischer", "Flores", "Garner", "Grant", "Hale", "Hayes", "Ito",
        "Jensen", "Kapoor", "Kim", "Larsen", "Lowe", "Marsh", "Mendez", "Moreau", "Nakamura", "Novak",
        "Okafor", "Ortiz", "Park", "Patel", "Quinlan", "Reyes", "Rossi", "Santos", "Shaw", "Silva",
        "Sloane", "Tanaka", "Torres", "Vance", "Walsh", "Webb", "Whitlock", "Yilmaz", "Young", "Zhou",
    ]

    /// Made-up towns and cities.
    public static let cities = [
        "Juniper Bay", "Port Cassel", "Brightwater", "Ashford Hollow", "New Harlow", "Silvermere",
        "Kestrel Point", "Oakhaven", "Lumen City", "Fairhaven Heights", "Stonebridge", "Westmarch",
        "Marigold Springs", "Halcyon", "Redfern", "Willowmere", "Copperton", "North Elsby",
    ]

    public static let majors = [
        "Business", "Computer Science", "Nursing", "Education", "Fine Arts",
        "Engineering", "Biology", "Journalism", "Law & Policy",
    ]

    public static func firstName(_ gender: Gender, dice: Dice) -> String {
        dice.pick(gender == .male ? maleNames : femaleNames) ?? "Sam"
    }

    public static let conditions: [String: Condition] = {
        let list = [
            Condition(id: "flu", name: "Flu", healthDrain: 4, moodDrain: 3, energyDrain: 10, naturalCure: 0.8, doctorCure: 0.95),
            Condition(id: "cold", name: "Common cold", healthDrain: 1, moodDrain: 2, energyDrain: 5, naturalCure: 0.95, doctorCure: 1),
            Condition(id: "broken_arm", name: "Broken arm", healthDrain: 3, moodDrain: 4, energyDrain: 5, naturalCure: 0.9, doctorCure: 1),
            Condition(id: "asthma", name: "Asthma", healthDrain: 2, moodDrain: 0, energyDrain: 10, naturalCure: 0.05, doctorCure: 0.2),
            Condition(id: "migraines", name: "Migraines", healthDrain: 1, moodDrain: 5, energyDrain: 8, naturalCure: 0.15, doctorCure: 0.5),
            Condition(id: "acne", name: "Acne", healthDrain: 0, moodDrain: 4, energyDrain: 0, naturalCure: 0.4, doctorCure: 0.7),
            Condition(id: "back_pain", name: "Back pain", healthDrain: 2, moodDrain: 4, energyDrain: 8, naturalCure: 0.2, doctorCure: 0.5),
            Condition(id: "insomnia", name: "Insomnia", healthDrain: 2, moodDrain: 5, energyDrain: 20, naturalCure: 0.3, doctorCure: 0.6),
            Condition(id: "depression", name: "Depression", healthDrain: 2, moodDrain: 12, energyDrain: 15, naturalCure: 0.15, doctorCure: 0.45),
            Condition(id: "high_blood_pressure", name: "High blood pressure", healthDrain: 2, moodDrain: 0, energyDrain: 5, naturalCure: 0.05, doctorCure: 0.4),
            Condition(id: "diabetes", name: "Diabetes", healthDrain: 3, moodDrain: 2, energyDrain: 8, naturalCure: 0, doctorCure: 0.15),
            Condition(id: "arthritis", name: "Arthritis", healthDrain: 2, moodDrain: 4, energyDrain: 12, naturalCure: 0, doctorCure: 0.2),
            Condition(id: "heart_disease", name: "Heart disease", healthDrain: 5, moodDrain: 3, energyDrain: 12, naturalCure: 0, doctorCure: 0.3),
            Condition(id: "cancer", name: "Cancer", healthDrain: 9, moodDrain: 10, energyDrain: 20, naturalCure: 0.02, doctorCure: 0.35),
            Condition(id: "pneumonia", name: "Pneumonia", healthDrain: 6, moodDrain: 5, energyDrain: 20, naturalCure: 0.5, doctorCure: 0.9),
        ]
        return Dictionary(uniqueKeysWithValues: list.map { ($0.id, $0) })
    }()
}
