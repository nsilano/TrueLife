import Foundation

public struct RaceHorse: Equatable { public var name: String; public var p: Double; public var mult: Double }

/// A visit to the track: gate (pay admission) -> bet -> run (animated) -> done.
public struct RaceSession: Equatable {
    public var track: String
    public var stage = "gate"          // gate | bet | run | done
    public var horses: [RaceHorse] = []
    public var pick = 0                // -1 = just watching
    public var bet = 100
    public var order: [Int] = []       // horse indexes, winner first
    public var rank: [Int] = []        // rank per horse (0 = winner)
    public var times: [Double] = []    // seconds each horse takes
    public var seg: [[Double]] = []    // cumulative segment end times per horse
    public var t0 = 0.0                // ms (reference date) when the race started
    public var msg = ""
    public var won = false
    public var payout = 0
    public var maxTime: Double { times.max() ?? 0 }
    /// 0...1 along the track at `ms` after the start.
    public func pos(_ i: Int, _ ms: Double) -> Double {
        guard i < times.count else { return 0 }
        let t = ms / 1000
        if t >= times[i] { return 1 }
        if t <= 0 { return 0 }
        let s = seg[i]; var j = 0
        while j < 7 && t > s[j] { j += 1 }
        let a = j > 0 ? s[j - 1] : 0
        return (Double(j) + (t - a) / (s[j] - a)) / 8
    }
}

extension Game {
    public static let raceAdmission = 10
    static let horseNames = ["Dust Devil", "Sugar Rush", "Lucky Penny", "Midnight Oats", "Velvet Thunder", "Captain Carrot", "Salt and Pepper", "Rocket Fuel", "Marmalade Sky", "Paper Moon", "Gravy Train", "Copper Kettle", "Jolly Roger Ham", "Turbo Turnip", "Blue Biscuit", "Wild Clementine", "Hoofprint", "Second Wind", "Ginger Snap", "Last Call"]
    public static let horseColors: [UInt32] = [0xE00000, 0xF47421, 0x0A8A2A, 0x0A4DFF, 0x7A0F8F]

    public func raceOpen() -> Result {
        if c.age < 18 { return NO("You must be 18 to go to the track.") }
        if c.prison != nil { return NO("Not from in here.") }
        if s.pending != nil { return NO("Decide on the event first.") }
        if let e = yrLimit("track", 2, "been to the track") { return e }
        if c.money < Game.raceAdmission { return NO("Admission is \(Fmt.money(Game.raceAdmission)).") }
        race = RaceSession(track: c.city + " Downs")
        return R("")
    }
    @discardableResult public func raceGo() -> String? {
        guard var rc = race else { return nil }
        if c.money < Game.raceAdmission { return "You can't afford admission." }
        c.money -= Game.raceAdmission; yrBump("track")
        let names = Game.horseNames.map { ($0, rnd()) }.sorted { $0.1 < $1.1 }.prefix(5).map { $0.0 }
        let w = names.map { _ in 0.6 + rnd() * 1.7 }, tot = w.reduce(0, +)
        rc.horses = names.enumerated().map { (i, n) in let p = w[i] / tot; return RaceHorse(name: n, p: p, mult: max(1.3, (0.86 / p * 10).rounded() / 10)) }
        rc.stage = "bet"; rc.bet = min(100, c.money); rc.pick = 0
        race = rc; return nil
    }
    func raceRun(_ rcIn: RaceSession) {
        var rc = rcIn, left = Array(0..<rc.horses.count), order: [Int] = []
        while !left.isEmpty {
            let tot = left.reduce(0.0) { $0 + rc.horses[$1].p }
            var x = rnd() * tot, k = 0
            while k < left.count { x -= rc.horses[left[k]].p; if x <= 0 { break }; k += 1 }
            k = min(k, left.count - 1); order.append(left[k]); left.remove(at: k)
        }
        rc.order = order; rc.rank = Array(repeating: 0, count: rc.horses.count)
        for (r, h) in order.enumerated() { rc.rank[h] = r }
        rc.times = (0..<rc.horses.count).map { 6 + Double(rc.rank[$0]) * 0.55 + rnd() * 0.2 }
        rc.seg = (0..<rc.horses.count).map { i in
            let w = (0..<8).map { _ in 0.5 + rnd() }, s = w.reduce(0, +); var a = 0.0
            return w.map { a += $0 / s * rc.times[i]; return a }
        }
        rc.stage = "run"; rc.t0 = Date().timeIntervalSinceReferenceDate * 1000
        race = rc
    }
    @discardableResult public func raceBet(_ pick: Int, _ amt: Int) -> String? {
        guard var rc = race else { return nil }
        if amt < 10 { return "The minimum bet is $10." }
        if amt > c.money { return "You don't have that much cash." }
        c.money -= amt; rc.pick = pick; rc.bet = amt; raceRun(rc); return nil
    }
    public func raceWatch() { guard var rc = race else { return }; rc.pick = -1; rc.bet = 0; raceRun(rc) }
    /// Settles the race once the animation is over.
    public func raceFinish() {
        guard var rc = race, rc.stage == "run" else { return }
        let before = c, won = rc.pick >= 0 && rc.pick == rc.order[0], H = rc.horses[rc.order[0]]
        rc.stage = "done"; rc.won = won; rc.payout = 0
        if rc.pick < 0 { add("mood", 2); write("You watched the races at \(rc.track). \(H.name) won.", diff(before, c)) }
        else if won {
            rc.payout = jsRound(Double(rc.bet) * rc.horses[rc.pick].mult); c.money += rc.payout; add("mood", 6); glow(2)
            write("You put \(Fmt.money(rc.bet)) on \(rc.horses[rc.pick].name) at \(rc.track) and won \(Fmt.money(rc.payout - rc.bet))!", diff(before, c))
        } else { add("mood", -2); write("You bet \(Fmt.money(rc.bet)) on \(rc.horses[rc.pick].name) at \(rc.track). \(H.name) won. You lost it all.", diff(before, c)) }
        if rc.pick >= 0 { c.addict.gambling = clamp(c.addict.gambling + (Double(rc.bet) >= Double(c.money + rc.bet) * 0.3 ? 4 : 1)) }
        s.peak = max(s.peak, c.money)
        race = rc
    }
    public func raceLeave() { race = nil }
}
