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
            else { a.team?.removeValue(forKey:k); tell("act", d.1[i]+" left because you could not pay their fees.", h: "Your team is shrinking", tone: "no") }
        }
        c.actor = a
    }
}

extension Game {
    static let actorBrands = [("Velora Thread","Fashion"),("Morrow Weave","Fashion"),("Avenrest","Watches"),("Orivell","Watches"),("Kestrel Sip","Beverages"),("Brindle Bloom","Beverages")]
    func endorsementOffer(_ i: Int) -> ActorCareer.Endorsement {
        let d = Game.actorBrands[i], f = fame
        return .init(i:i,brand:d.0,category:d.1,pay:Pr.px(jsRound(Double(12000+f*f*110)*(1+Double(i)*0.08))),left:1+i%3)
    }
    func endorsementStop(_ a: ActorCareer,_ i: Int) -> String? {
        if c.age < 18 || fame < 30 { return "Requires age 18 and fame 30" }
        if actRep(a)<50 { return "Requires standing 50" }
        if (a.endorsements ?? []).contains(where: { $0.category == Game.actorBrands[i].1 }) { return "Competing brand agreement" }
        if yrCount("endorse"+String(i))>0 { return "Offer closed this year" }; return nil
    }
    func endorsementOp(_ op: String,_ key: String,_ a: inout ActorCareer,ask:(String,String,[(String,String)],[(String,String)],String,[(String,Int)])->Result) -> Result {
        guard let i = Int(key), Game.actorBrands.indices.contains(i) else { return NO("Offer unavailable.") }
        let e = endorsementOffer(i), signed = a.endorsements?.first(where: { $0.i == i })
        if op == "endorseView" {
            if let x = signed { return ask(x.brand,"Your campaign is active.",[("Annual fee",Fmt.money(x.pay)),("Years remaining",String(x.left)),("Morals clause","May cancel after serious scandal")],[("End deal","endorseEnd|"+key),("Back","cancel")],"Endorsements",[]) }
            if let stop = endorsementStop(a,i) { return NO(stop) }
            return ask(e.brand,"The brand wants you as its public face.",[("Annual fee",Fmt.money(e.pay)),("Length","\(e.left) year\(e.left == 1 ? "" : "s")"),("Exclusivity",e.category),("Morals clause","May cancel after serious scandal")],[("Accept","endorseSign|"+key),("Decline","endorseDecline|"+key),("Never mind","cancel")],"Endorsements",[])
        }
        if op == "endorseEnd", signed != nil { a.endorsements = a.endorsements?.filter { $0.i != i }; yrBump("endorse"+key); return R("You ended your campaign with "+e.brand+".",title:"Deal ended") }
        if let stop = endorsementStop(a,i) { return NO(stop) }
        if op == "endorseDecline" { yrBump("endorse"+key); return R("You declined "+e.brand+".") }
        if op == "endorseSign" { yrBump("endorse"+key); a.endorsements = (a.endorsements ?? [])+[e]; return R(e.brand+" will pay "+Fmt.money(e.pay)+"/yr for \(e.left) year\(e.left == 1 ? "" : "s").",title:"Deal signed") }
        return NO("Offer unavailable.")
    }
    func endorsementYear() {
        guard var a = c.actor else { return }; var total = 0, list = a.endorsements ?? []
        for i in list.indices where list[i].left > 0 { let pay = list[i].pay; total += pay; c.money += pay; list[i].left -= 1; write(list[i].brand+" endorsement paid "+Fmt.money(pay)+". \(list[i].left) year\(list[i].left == 1 ? "" : "s") remaining.") }
        a.endorsementLast = total; a.endorsements = list.filter { $0.left > 0 }; c.actor = a
    }
    func endorsementScandal(_ d: Int) {
        guard d <= -7, var a = c.actor else { return }
        a.endorsements = (a.endorsements ?? []).filter { e in if ch(d <= -15 ? 0.95:0.65) { tell("act", e.brand+" dropped your endorsement under its morals clause.", h: "Dropped by a brand", p: 60, tone: "no"); return false }; return true }; c.actor = a
    }
}
