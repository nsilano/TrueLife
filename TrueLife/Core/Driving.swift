import Foundation

/// Driving age differs by country; the game prompts for the driving test the year you reach it.
extension Game {
    public var driveAge: Int { let d = T("DRIVE")[c.country][0]; return d.isNull ? 18 : d.int }
    func drivePrompt() {
        if c.license || c.drvAsked == true || c.prison != nil || c.age < driveAge || s.pending != nil { return }
        c.drvAsked = true
        let note = T("DRIVE")[c.country][1].stringOpt ?? ""
        s.pending = Pending(kind: "drive", id: "drive", title: "Time to Drive?", cat: "Driving",
            text: "You're \(c.age), old enough to get a driver's license in \(c.country). \(note) Ready to take the driving test?",
            choices: [PChoice(id: 0, text: "Take the driving test"), PChoice(id: 1, text: "Maybe later")])
    }
}
