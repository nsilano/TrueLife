import Foundation

extension Game {
    static let universes: [(world: String, hero: String, studio: String, films: [String])] = [
        ("The Asterwake Saga","Vesper Quill","Lantern Forge Pictures",["Vesper Quill: First Ember","Asterwake: The Hollow Alliance","Vesper Quill: Folded Sky","Asterwake: Rift of Suns","Vesper Quill: Silent Orbit","Asterwake: Last Meridian"]),
        ("The Lumenward Cycle","Sable Prism","Cinderlight Cinema",["Sable Prism: Glass Horizon","Lumenward: The Beacon Pact","Sable Prism: Night of Mirrors","Lumenward: The Broken Crown","Sable Prism: The Pale Signal","Lumenward: Dawn Unbound"]),
        ("The Tideglass Chronicle","Orin Flux","Gilded Harbor Filmworks",["Orin Flux: Blue Fire","Tideglass: The Current Guard","Orin Flux: Deep Echo","Tideglass: The Sunken Gate","Orin Flux: Storm Atlas","Tideglass: The Final Current"])]
    func universeBusy(_ a: ActorCareer) -> Bool { a.film != nil || a.show?.exclusive == true || yrCount("screenRole") > 0 }
    func universeRate(_ u: ActorCareer.Universe) -> Int { jsRound(Double(u.rate) * pow(1.18,Double(u.n))) }
    func universeTitle(_ u: ActorCareer.Universe) -> String { let d = Game.universes[u.i]; return u.n < d.films.count ? d.films[u.n] : d.world + ": Return " + String(u.n - d.films.count + 1) }
    func universeFit(_ a: ActorCareer) -> Int { min(95,jsRound(Double(a.skill + fame + actRep(a))/3)) }
    /// One raise demand per film: the studio has to see you work before it hears another.
    public func universeCanHold(_ a: ActorCareer) -> Bool { guard let u = a.universe else { return false }; return u.stage == "signed" && a.film?.universe != true && u.held != u.n && u.n < u.total }
    func universeOffer() {
        guard var a = c.actor, c.age >= 18, c.prison == nil, !c.fugitive, !c.retired, legalHeat(a) == 0, !universeBusy(a), a.skill >= 65, fame >= 45, speakingCredits(a) >= 4, actRep(a) >= 55 else { return }
        if var u = a.universe {
            guard ["completed","recast","left","declined"].contains(u.stage), c.age-u.last >= 8, ch(0.08) else { return }
            u.stage = "offered"; u.total = u.n + 3; u.last = c.age; u.rate = max(u.rate,Pr.px(800000)); u.comeback = true; a.universe = u
        } else {
            guard ch(min(0.25,0.06 + Double(fame-45)*0.003)) else { return }
            a.universe = .init(i:ri(0,2),stage:"offered",n:0,total:ri(3,6),rate:Pr.px(250000+fame*fame*1000+speakingCredits(a)*40000),share:fame >= 80 ? 3 : 1,exclusive:true,pop:50,fans:0,last:c.age,history:[])
        }
        c.actor = a
        guard let u = a.universe else { return }
        let d = Game.universes[u.i]
        var p = Pending(kind:"universe",title:"A call from the studio",cat:"Franchise",text:d.studio+" wants you to screen test as "+d.hero+" in "+d.world+".",choices:opts(["Consider the offer","Decline"]))
        p.tone = "friend"; p.rows = [["Pictures",String(u.total-u.n)],["Starting fee",Fmt.money(universeRate(u))],["Character",d.hero]]; p.meters = [.init(label:"Casting fit",value:universeFit(a))]
        queueP(p)
    }
    func resolveUniverse(_ i: Int) {
        guard c.actor?.universe?.stage == "offered" else { return }
        if i == 1 { c.actor?.universe?.stage = "declined"; c.actor?.universe?.last = c.age; write("You declined the studio's franchise offer.") }
        else { write("The franchise screen test is available under Actor → Franchise.") }
    }
    func universeOp(_ op: String, _ a: inout ActorCareer, _ cut: Int, ask: (String,String,[(String,String)],[(String,String)],String,[(String,Int)]) -> Result) -> Result {
        guard var u = a.universe else { return NO("No franchise offer.") }
        defer { a.universe = u }
        let d = Game.universes[u.i], fit = universeFit(a)
        let terms = [("Character",d.hero),("Pictures remaining",String(u.total-u.n)),("Next fee",Fmt.money(universeRate(u))),("Annual increases","18%"),("Box office share","\(u.share)%"),("Exclusivity",u.exclusive ? "No outside films":"Non-exclusive")]
        func contract() -> Result { ask("Multi-picture contract","Solo and ensemble films count toward the deal.",terms,[("Sign the agreement","universeSign"),("Decline","universeDecline"),("Never mind","cancel")],"Franchise",[]) }
        switch op {
        case "universeTest":
            guard u.stage == "offered" else { return NO("No screen test available.") }
            return ask("Screen test","The studio wants to see you in character.",[("Character",d.hero),("Studio",d.studio)],[("Perform screen test","universeTestDo"),("Never mind","cancel")],"Franchise",[("Casting fit",fit)])
        case "universeTestDo":
            guard u.stage == "offered" else { return NO("No screen test available.") }
            if !ch(Double(fit)/100) { u.stage = "declined"; u.last = c.age; return R("The studio chose another actor.",title:"Not cast",tone:"no") }
            u.stage = "tested"; return contract()
        case "universeContract":
            return u.stage == "tested" ? contract() : NO("Complete the screen test first.")
        case "universeDecline":
            guard ["offered","tested"].contains(u.stage) else { return NO("No unsigned deal.") }; u.stage = "declined"; u.last = c.age; return R("You passed on "+d.world+".")
        case "universeSign":
            guard u.stage == "tested" else { return NO("No contract available.") }; u.stage = "signed"; u.last = c.age; return R("You signed for \(u.total-u.n) pictures as "+d.hero+".",title:"Franchise signed")
        case "universeBook":
            guard u.stage == "signed", !universeBusy(a), u.n < u.total else { return NO("Your film slot is booked or the contract ended.") }
            return ask("Next franchise film",universeTitle(u),[("Character",d.hero),("Fee",Fmt.money(universeRate(u))),("Box office share","\(u.share)%")],[("Begin production","universeBookDo"),("Never mind","cancel")],"Franchise",[("Character popularity",u.pop)])
        case "universeBookDo":
            guard u.stage == "signed", !universeBusy(a), u.n < u.total else { return NO("No available film slot.") }
            a.film = .init(title:universeTitle(u),role:"Lead",part:d.hero,genre:"Action",studio:d.studio,year:c.age,rate:universeRate(u),cut:cut,score:u.pop,script:ri(65,92),perf:a.skill*6/10,fame:fame,budget:Pr.px(85000000+u.n*15000000),share:u.share,pop:u.pop,lin:.init(root:d.world,n:u.n+1,ln:"universe:\(u.i)"))
            a.film?.universe = true
            var list: [ActorCareer.Member] = []; ensureActorCast(&list); a.film?.cast = list
            yrBump("screenRole"); c.actor = a; actorLink(false); a = c.actor ?? a; return R(universeTitle(u)+" is in production.",title:"Booked")
        case "universeHoldout":
            guard universeCanHold(a) else { return NO("You can hold out once before each film.") }
            return ask("Hold out for more","Ask for another 25% on future fees. The studio could recast you.",[("Next fee",Fmt.money(universeRate(u))),("Requested",Fmt.money(jsRound(Double(universeRate(u))*1.25)))],[("Demand a raise","universeHoldoutDo"),("Never mind","cancel")],"Franchise",[("Leverage",actorLeverage(a))])
        case "universeHoldoutDo":
            guard universeCanHold(a) else { return NO("Holdout unavailable.") }; u.held = u.n
            if ch(Double(actorLeverage(a))/125) { u.rate = jsRound(Double(u.rate)*1.25); return R("Future franchise fees increased 25%.",title:"Raise agreed") }
            if ch(0.35) { u.stage = "recast"; u.last = c.age; a.rep = clamp(actRep(a)-8); return R("The studio replaced you. Standing −8.",title:"Recast",tone:"no") }
            return R("The existing contract remains in force.",title:"Raise refused",tone:"no")
        case "universeLeave":
            guard u.stage == "signed" else { return NO("No active agreement.") }
            return ask("Leave the franchise?","The studio may recast your character. You forfeit future films and lose standing.",[("Standing","−12")],[("Leave","universeLeaveDo"),("Never mind","cancel")],"Franchise",[])
        case "universeLeaveDo":
            guard u.stage == "signed" else { return NO("No active agreement.") }; if a.film?.universe == true { a.film = nil }; u.stage = "left"; u.last = c.age; a.rep = clamp(actRep(a)-12); return R("The studio is free to recast "+d.hero+". Standing −12.",title:"Contract ended",tone:"no")
        default: return NO("Unavailable.")
        }
    }
    func universeRelease(_ m: ActorCareer.Film, _ credit: inout ActorCareer.Credit) {
        guard var u = c.actor?.universe else { return }
        u.n += 1; u.last = c.age; let pop = credit.pop ?? 0
        u.pop = clamp(jsRound(Double(u.pop+pop)/2)); u.fans += pop*pop*150; u.history.append(m.title); credit.universe = true
        if u.n >= u.total { u.stage = "completed"; write("You completed "+Game.universes[u.i].world+". Your character became part of its legacy.") }
        else if pop < 35 || (credit.perf ?? 0) < 35 { u.stage = "recast"; write("The studio wrote "+Game.universes[u.i].hero+" out after disappointing reviews.") }
        else { write("Franchise: film \(u.n) of \(u.total) completed. Character popularity \(u.pop)/100.") }
        c.actor?.universe = u
    }
}
