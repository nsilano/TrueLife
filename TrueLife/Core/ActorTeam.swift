import Foundation
extension Game {
    static let actorTeam: [String:(String,[String],String)] = ["manager":("Manager",["Maren Tallow","Ivo Penn","Tess Arden"],"Improves casting fit"),"publicist":("Publicist",["Nell Vane","Bram Keel","Liora Frost"],"Reduces negative scandal fallout"),"lawyer":("Lawyer",["Ari Vale","Mina Thorn","Cato Wren"],"Improves contract leverage")]
    func teamSkill(_ i: Int) -> Int { [45,70,95][i] }
    func teamFee(_ i: Int) -> Int { Pr.px([8000,24000,65000][i]) }
    func teamBonus(_ a: ActorCareer?, _ k: String) -> Int { guard let i = a?.team?[k], (0...2).contains(i) else { return 0 }; return [3,5,8][i] }
    func teamOp(_ op: String,_ key: String,_ a: inout ActorCareer,ask: (String,String,[(String,String)],[(String,String)],String,[(String,Int)]) -> Result) -> Result {
        let bits = key.components(separatedBy:":")
        guard bits.count == 2, let i = Int(bits[1]), (0...2).contains(i) else { return NO("Candidate unavailable.") }
        let k = bits[0], agent = k == "agent", data = Game.actorTeam[k], candidate = T("CASTING")["agent"][i]
        guard agent || data != nil else { return NO("Candidate unavailable.") }
        let hired = agent ? a.agent : a.team?[k], name = agent ? candidate[0].string : data!.1[i], cost = agent ? Pr.px(750) : teamFee(i), fee = agent ? "\(candidate[2].int)% acting commission":Fmt.money(cost)+"/year", skill = agent ? candidate[4].int : teamSkill(i), effect = agent ? "Improves callbacks":data!.2
        if op == "teamCandidate" {
            if let h = hired, h != i { return NO("End your current representation first.") }
            var rows = [("Fee",fee)]; if agent && hired == nil { rows.append(("Search fee",Fmt.money(cost))) }
            return ask(name,effect,rows,[(hired == nil ? "Contact candidate":"End representation",(hired == nil ? "teamHire|":"teamFire|")+key),("Never mind","cancel")],"My team",[("Skill",skill)])
        }
        if op == "teamFire" && hired == i { if agent { a.agent = nil } else { a.team?.removeValue(forKey:k) }; return R("You parted ways with "+name+".",title:"Representation ended") }
        guard op == "teamHire", hired == nil, (agent || c.age >= 18), c.money >= cost else { return NO("You do not meet the age or fee requirement.") }
        if agent {
            guard yrCount("agentSearch") < 3 else { return NO("No searches left this year.") }
            if i == 1 && !(a.skill >= 45 && speakingCredits(a) >= 1 || a.skill >= 20 && fame >= 25) || i == 2 && !(a.skill >= 75 && speakingCredits(a) >= 4 && fame >= 40) { return NO("Build experience and fame first.") }
            c.money -= cost; yrBump("agentSearch")
            guard ch(Double(agentSearchOdds(a))/100) else { return R("The agent declined representation.",title:"Not interested",tone:"no") }; a.agent = i
        } else { c.money -= cost; var t = a.team ?? [:]; t[k] = i; a.team = t }
        return R("You hired "+name+". "+(agent ? fee:"Paid "+Fmt.money(cost)+" for the first year."),title:"Hired")
    }
    func actorTeamYear() {
        guard var a = c.actor else { return }
        for (k,i) in (a.team ?? [:]).sorted(by: { $0.key < $1.key }) {
            guard let d = Game.actorTeam[k], (0...2).contains(i) else { continue }; let fee = teamFee(i)
            if c.money >= fee { c.money -= fee; write(d.1[i]+" received "+Fmt.money(fee)+" in annual fees.") }
            else { a.team?.removeValue(forKey:k); write(d.1[i]+" left because you could not pay their fees.") }
        }
        c.actor = a
    }
}
