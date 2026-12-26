// ---------- Freelance gigs: small cash, no commitment ----------
const GIGS=[
 {id:"lawn",name:"Lawn Mower",icon:"leaf",min:12,pay:[25,90],rate:"$10+/hour",txt:["You mowed lawns all afternoon.","You cut three yards before the sun went down."]},
 {id:"dogwalk",name:"Dog Walker",icon:"paw",min:12,pay:[20,70],rate:"$8+/hour",txt:["You walked a pack of very energetic dogs.","You got dragged around the block by a husky."]},
 {id:"babysit",name:"Babysitter",icon:"baby",min:13,pay:[30,110],charm:25,rate:"$8+/hour",txt:["The kids were asleep by eight. Easy money.","You survived a night of pillow forts and juice boxes."]},
 {id:"petsit",name:"Pet Sitter",icon:"paw",min:14,pay:[30,120],rate:"$8+/hour",txt:["You fed cats and watered plants all weekend.","You house-sat for a very spoiled parrot."]},
 {id:"cleaner",name:"House Cleaner",icon:"spark",min:15,pay:[50,180],rate:"$12+/hour",txt:["You scrubbed a house top to bottom.","You cleaned out a garage nobody had touched in years."]},
 {id:"tutor",name:"Tutor",icon:"pencil",min:15,pay:[40,160],smarts:60,rate:"$15+/hour",txt:["You helped a kid finally understand fractions.","You tutored someone through a mountain of homework."]},
 {id:"courier",name:"Courier",icon:"run",min:16,pay:[40,150],fit:30,rate:"$10+/delivery run",txt:["You raced packages across town on foot.","You made deliveries in the rain."]},
 {id:"handy",name:"Handyman",icon:"wrench",min:16,pay:[70,320],smarts:35,rate:"$20+/hour",txt:["You fixed a leaky faucet and a squeaky door.","You assembled furniture for a very grateful customer."]},
 {id:"caretaker",name:"Caretaker",icon:"heart",min:16,pay:[50,200],charm:30,rate:"$10+/hour",txt:["You spent the day keeping an elderly neighbor company.","You helped someone with groceries and stories."]},
 {id:"photog",name:"Event Photographer",icon:"film",min:16,pay:[80,400],charm:40,rate:"$25+/hour",txt:["You shot a birthday party and got some great candids.","You photographed a small wedding."]},
 {id:"writer",name:"Freelance Writer",icon:"pencil",min:16,pay:[50,300],skill:["writing",25],rate:"$0.10/word",txt:["You wrote product descriptions for a local shop.","You filed a few blog articles before the deadline."]},
 {id:"web",name:"Web Design Gig",icon:"bolt",min:16,pay:[150,900],skill:["coding",35],rate:"$40+/hour",txt:["You built a landing page for a small business.","You fixed a client's broken checkout page at midnight."]},
 {id:"music",name:"Event Musician",icon:"music",min:16,pay:[100,500],skill:["music",35],rate:"$30+/gig",txt:["You played a set at a local wedding.","You busked on a busy corner and the tips poured in."]},
 {id:"trainer",name:"Personal Training",icon:"run",min:18,pay:[60,250],fit:55,rate:"$30+/session",txt:["You put a client through their first real workout.","You ran a boot camp at the park."]},
 {id:"ride",name:"Rideshare Driver",icon:"car",min:18,pay:[60,260],car:true,rate:"$15+/hour",txt:["You drove strangers around until midnight.","A passenger tipped well and told you their life story."]}];
const GIG_NO=["Nobody wanted to hire you for that. You stood on a corner holding a sign for an hour.","You posted a flyer. The only reply was your mom asking if you were okay.","You showed up to a gig and the client politely asked if there'd been a mix-up."];
function gigMiss(g){const c=C();const m=[];
 if(g.charm&&c.st.charm<g.charm)m.push(`Charm ${g.charm}+`);if(g.smarts&&c.st.smarts<g.smarts)m.push(`Smarts ${g.smarts}+`);if(g.fit&&c.fit<g.fit)m.push(`Fitness ${g.fit}+`);
 if(g.skill&&c.skills[g.skill[0]]<g.skill[1])m.push(`${HOBBIES[g.skill[0]].name} skill ${g.skill[1]}+`);if(g.car&&!c.car)m.push("A car");return m}
const GIGS_PER_YEAR=8;
function doGig(id){const g=GIGS.find(x=>x.id===id),c=C();if(!g)return R("Pick a gig.",false);if(c.prison)return R("Not from in here.",false);if(c.age<g.min)return R("You're too young for that gig.",false);
 if((c.yr.gigs||0)>=GIGS_PER_YEAR)return R("You've done enough gigs this year. Time to rest.",false);
 KICK=g.name;try{return act(8,()=>{c.yr.gigs=(c.yr.gigs||0)+1;
  const miss=gigMiss(g);if(miss.length){add("mood",-2);return R(pick(GIG_NO),true,{kicker:g.name,title:"No luck",tone:"no",body:pick(GIG_NO)+`\n\nYou were missing: ${miss.join(", ")}.`,bars:[],money:0})}
  tally("gig");const stat=g.smarts?c.st.smarts:g.charm?c.st.charm:g.fit?c.fit:g.skill?c.skills[g.skill[0]]:50;
  let pay=Math.round(ri(g.pay[0],g.pay[1])*(.8+stat/160));if(ch(.12)){pay=Math.round(pay*1.8);c.money+=pay;return R(`${pick(g.txt)} A happy customer left a big tip.`)}
  if(ch(.06)){add("mood",-3);return R(`${pick(g.txt)} The client stiffed you on the last hour.`)}
  c.money+=pay;if(g.fit||g.id==="lawn")add("fitness",1);return R(pick(g.txt))})}finally{KICK=null}}
// ---------- Job recruiter ----------
const RECRUIT_FEE=250;
function recruit(){const c=C();if(c.age<18)return R("Recruiters only work with adults.",false);if(c.prison)return R("Not from in here.",false);if(c.yr.rec)return R("Your recruiter already sent you leads this year.",false);if(c.money<RECRUIT_FEE)return R(`The recruiter's fee is ${money(RECRUIT_FEE)}.`,false);
 return act(0,()=>{c.money-=RECRUIT_FEE;const ok=JOBS.filter(j=>j.sector!=="military"&&j.sector!=="special"&&!jobStop(j)&&jobReqs(j).every(r=>r.ok||r.soft)).sort((a,b)=>(studyFits(b)-studyFits(a))||(b.salary-a.salary)).slice(0,6);
  c.yr.rec=ok.map(j=>j.id);return R(ok.length?`The recruiter found ${ok.length} openings that match your résumé. They'll also put in a good word.`:"The recruiter looked at your résumé and sighed. Nothing matches yet.")})}
