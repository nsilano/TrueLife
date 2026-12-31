// ===== Street Hustler: its own special career. Work a corner, learn the crowd, dodge the police, hold your spot and maybe turn it into something honest. =====
const HUS={
 // [key, name, youngest age, legal, take low, take high, heat, stat that helps, art, needs cred, kit]
 gig:[["cans","Collect Cans",12,true,15,60,0,"fit","head_down",0],["windows","Wash Windshields",14,true,30,130,2,"charm","job_car_wash",0],["busk","Busk for Change",12,true,20,220,1,"music","microphone",0],
  ["flip","Flip Thrift Finds",16,true,-40,420,0,"smarts","contract",8],["cart","Sell From a Cart",16,true,90,380,1,"charm","game_sports_bet",18,"cart"],["knock","Sell Knockoffs",16,false,120,700,7,"charm","contract",12],
  ["scalp","Scalp Tickets",18,false,100,1100,8,"smarts","fame_star",25],["cards","Three-Card Table",18,false,80,1600,11,"charm","acting_mask",35],["long","Run the Long Con",18,false,1500,14000,16,"smarts","job_executive",65]],
 // [name, price, pull on earnings, cred needed, extra heat]
 spot:[["A quiet side street",0,1,0,0],["The bus station",150,1.5,15,1],["The tourist square",900,2.3,35,3],["Outside the stadium",4000,3.2,60,4]],
 kit:{cart:["A push cart",600,"Needed to sell from a cart"],amp:["A battery amp",180,"Busking pays half as much again"],look:["A sharp suit",450,"Marks believe you"]},
 rank:["Rookie","Known face","Corner regular","Street boss","Street legend"]
};
// ---- Things that happen out there. c: [button, stat (null certain), base chance, ok effects, ok text, bad effects, bad text]. adult: grown-ups only ----
const HUS_EV=[
 {id:"cop",t:"A familiar uniform",x:"Officer {cop} has noticed you're on this corner every single day.",c:[["Chat about their weekend","charm",55,{heat:-18},"Turns out you both hate the same team.",{heat:12},"They wrote your name down, spelled correctly."],["Move along quietly",null,100,{heat:-8,cred:-3},"Another day, another curb."],["Argue about your rights","smarts",40,{cred:9},"You were right and everyone saw it.",{heat:20,money:-.2},"A ticket, and they took your table."]]},
 {id:"rival",t:"That's my spot",x:"{rival} has set up exactly where you stand, and isn't moving.",c:[["Stare them down","fit",55,{cred:10},"They packed up with great dignity.",{health:-12,cred:-8},"They were stronger than they looked."],["Split the day","charm",65,{cred:4,net:1},"Mornings yours, afternoons theirs. It works.",{cred:-5},"They took mornings and afternoons."],["Find another corner",null,100,{cred:-6},"The new one smells of fish."]]},
 {id:"kid",t:"A shadow",x:"A hungry kid has been watching you work and wants to learn.",c:[["Buy them a meal and send them to school",null,100,{money:-.05,karma:9},"They rolled their eyes and went."],["Teach them something honest","charm",70,{karma:6,cred:4},"They're better at it than you.",{},"They got bored by Tuesday."],["Make them your lookout",null,100,{karma:-12,heat:-10},"It works, and you don't love yourself for it."]]},
 {id:"wallet",t:"A dropped wallet",x:"A thick wallet hits the pavement and its owner keeps walking.",c:[["Run after them","karma",70,{karma:8,money:.1,cred:3},"They cried and gave you a reward.",{karma:8},"They counted it twice and said nothing."],["Keep it","smarts",60,{money:.4,karma:-8},"Nobody saw a thing.",{heat:25,karma:-8},"There was a camera. There's always a camera."],["Hand it to the officer",null,100,{karma:6,heat:-10},"The officer looked at you differently."]]},
 {id:"rain",t:"Three weeks of rain",x:"Nobody stops for anything.",c:[["Work anyway","health",50,{money:.08,cred:5},"You're the only game in town.",{health:-10},"Pneumonia's cousin came to stay."],["Sell umbrellas","smarts",70,{money:.25},"You should have been doing this all along.",{money:-.05},"The umbrellas turned inside out."],["Stay dry",null,100,{mood:3},"You watched it from a doorway."]]},
 {id:"mark",adult:true,t:"The wrong mark",x:"The person who just lost money to you is {boss}'s cousin.",c:[["Give it back with interest",null,100,{money:-.3,cred:-4},"No hard feelings. Few, anyway."],["Talk fast","charm",45,{cred:12},"They left laughing and confused.",{health:-22,money:-.3},"They did not leave laughing."],["Run","fit",60,{heat:4},"You've never run like that.",{health:-18},"They had a friend at the corner."]]},
 {id:"film",t:"Going viral",x:"Someone filmed your act and two million people watched.",c:[["Lean into it","charm",60,{cred:14,money:.2,fame:4},"Tourists ask for you by name.",{heat:15,fame:3},"The police have the internet too."],["Ask them to take it down",null,100,{},"It's still up. It will always be up."],["Sell shirts","smarts",55,{money:.35,fame:2},"Your face, on strangers' chests.",{money:-.08},"Forty shirts under your bed."]]}];
const husD=()=>C().hust;
const husActive=()=>!!C().hust&&!C().hust.quit;
const husRank=h=>HUS.rank[h.cred<20?0:h.cred<40?1:h.cred<62?2:h.cred<85?3:4];
function husStop(){const c=C();return c.age<12?"Too young to work a corner.":c.prison?"No corners in here.":""}
function husNew(){const c=C();return c.hust={cred:2,skill:clamp(Math.round(8+c.st.charm*.2+ri(0,12))),heat:0,spot:0,kit:{},earned:0,days:0,busts:0,quit:false,lastEv:"",best:0,book:false}}
const husEarn=n=>{n=Math.round(n);if(!n)return;const c=C();c.money+=n;if(n>0){c.husPay=(c.husPay||0)+n;if(c.hust){c.hust.earned+=n;c.hust.best=Math.max(c.hust.best,n)}}};
const husShifts=()=>Math.max(2,6-(C().job?3:0)-(inSchool()?2:0));
const husStat=k=>k==="music"?C().skills.music||0:k==="fit"?C().fit:C().st[k];
/** A year's worth of one hustle: what the corner, your practice and your nerve bring in. */
function husTake(g,fixed){const h=husD(),spot=HUS.spot[h.spot],stat=husStat(g[7]);const mult=(g[0]==="flip"||g[0]==="long"?1:spot[2])*(.5+h.skill/100+Math.max(0,stat-40)/150+h.cred/200)*(g[0]==="busk"&&h.kit.amp?1.5:1)*(g[0]==="cards"||g[0]==="long"?h.kit.look?1.25:1:1);
 // A shift here stands for a good few weeks of work.
 return Math.round(px((fixed??ri(g[4],g[5]))*mult*3.2))}
const husRisk=g=>{const h=husD();if(g[3])return Math.min(.25,(g[6]+HUS.spot[h.spot][4])*.004+h.heat*.0012);return Math.max(.02,Math.min(.6,g[6]*.0055+HUS.spot[h.spot][4]*.006+h.heat*.002-h.skill*.0012))};
// ---- Actions ----
const husAsk=(title,desc,rows,buttons,x)=>R("",false,null,{ask:Object.assign({a:"hus",title,cat:"Street Hustler",icon:"star",art:"head_down",desc,rows,buttons},x||{})});
const husDone=(title,msg,tone="yes",x)=>R(msg,true,x&&(x.rows||x.meters)?{kicker:"Street Hustler",title,body:msg,tone,art:null,icon:"star",rows:x.rows,meters:x.meters}:null,{title,tone,...x});
const husNo=msg=>R(msg,false,{kicker:"Street Hustler",title:"Not right now",body:msg,tone:"no",art:null,icon:"star"});
function husAction(cmd){return act(0,()=>{
 const c=C(),[op,arg]=String(cmd).split("|"),stop=husStop();if(stop)return husNo(stop);let h=c.hust;
 if(op==="start"){if(husActive())return husNo("You're already out there.");if(h){h.quit=false;h.cred=clamp(h.cred-10)}else h=husNew();return husDone("The curb","You picked a corner and tried to look like you belonged there.","yes",{meters:[["Street cred",h.cred]]})}
 if(!husActive())return husNo("You're not hustling.");
 if(op==="work"){const g=HUS.gig.find(x=>x[0]===arg);if(!g)return husNo("No such hustle.");if(c.age<g[2])return husNo("Not until you're "+g[2]+".");if(h.cred<g[9])return husNo("Nobody trusts you with that yet.");if(g[10]&&!h.kit[g[10]])return husNo("You need "+HUS.kit[g[10]][0].toLowerCase()+".");
  return husAsk(g[1],g[3]?"Honest work, mostly. A good few weeks of it.":"Against the law. A good few weeks of it pays well, until it doesn't.",[["Likely take",money(Math.max(0,husTake(g,g[4])))+" to "+money(husTake(g,g[5]))],["Trouble",g[3]?husRisk(g)>.08?"A little":"None to speak of":husRisk(g)>.2?"High":"Real"],["Shifts left",husShifts()-yrCount("husWork")]],[["Get to work","go|"+g[0]],["Not today","cancel"]])}
 if(op==="go"){const g=HUS.gig.find(x=>x[0]===arg);if(!g||c.age<g[2]||h.cred<g[9]||g[10]&&!h.kit[g[10]])return husNo("You can't do that.");if(yrCount("husWork")>=husShifts())return husNo("Your feet are done for the year.");yrBump("husWork");h.days++;add("stress",2);
  if(ch(husRisk(g))){h.heat=clamp(h.heat+12);if(!g[3]){h.busts++;const serious=g[0]==="long"||g[0]==="cards",name=g[0]==="knock"?"selling counterfeit goods":g[0]==="scalp"?"ticket scalping":"fraud";c.record++;add("mood",-7);startTrial(name,serious?[0,3]:[0,0],"You were arrested for "+name+".");h.cred=clamp(h.cred-2);return husDone("Busted","A hand on your shoulder and a very polite voice.","no")}const fine=Math.min(c.money,px(ri(40,200)));c.money-=fine;return husDone("Moved on","An officer cited you for blocking the pavement and took "+money(fine)+".","no")}
  const n=husTake(g);husEarn(n);if(n<0)c.money+=n;const gain=(g[3]?1.6:3.4)*Math.max(.12,1-h.cred/100);h.cred=clamp(Math.round(h.cred+Math.floor(gain)+(ch(gain%1)?1:0)));h.skill=clamp(h.skill+(h.skill<90&&ch(.45)?1:0));if(!g[3]){h.heat=clamp(h.heat+g[6]);add("karma",g[0]==="long"?-10:-3)}else if(g[0]==="busk")learnTo(c.skills,3,100,"music");if(g[0]==="cans")add("karma",1);
  return husDone(g[1],{cans:"A mountain of cans and one excellent sandwich.",windows:"Most drivers waved you off. Enough didn't.",busk:"Somebody cried at your second song. In a good way.",flip:n<0?"The vase was a fake. So was the certificate.":"You bought junk and sold treasure.",cart:"The lunch crowd knows your order before you do.",knock:"\"Genuine\", you said, with a straight face.",scalp:"Sold out show, sold out you.",cards:"Find the queen. They never do.",long:"Three weeks of patience and one very expensive handshake."}[g[0]],n<0?"no":"yes",{rows:[[n<0?"You lost":"You made",money(Math.abs(n))]],meters:[["Street cred",h.cred],["Heat",h.heat]]})}
 if(op==="spot"){const i=+arg,s=HUS.spot[i];if(!s||i===h.spot)return husNo("You're already there.");if(h.cred<s[3])return husNo("You'd be run off. Needs cred "+s[3]+".");const cost=px(s[1]);if(c.money<cost)return husNo("Holding that spot costs "+money(cost)+".");c.money-=cost;h.spot=i;return husDone("New ground",s[0]+" is yours, for now.")}
 if(op==="buy"){const k=HUS.kit[arg];if(!k||h.kit[arg])return husNo("You have it.");const cost=px(k[1]);if(c.money<cost)return husNo("It costs "+money(cost)+".");c.money-=cost;h.kit[arg]=true;return husDone("Bought",k[0]+". "+k[2]+".")}
 if(op==="low"){if(yrCount("husLow"))return husNo("You've kept your head down already.");yrBump("husLow");h.heat=clamp(h.heat-35);add("mood",-2);return husDone("Laying low","You grew a moustache and visited an aunt.","yes",{meters:[["Heat",h.heat]]})}
 if(op==="book"){if(h.book||h.cred<62)return husNo("Nobody's asking yet.");h.book=true;const n=px(Math.round(8000+h.cred*300+fame()*900+(c.skills.writing||0)*200));husEarn(n);publicFameChange(5);return husDone("Your story","A publisher wanted the whole thing. You left out two names. It earned "+money(n)+".")}
 if(op==="quit")return husAsk("Leave the Streets","Walk away from the corner. Your name fades.",[],[["Walk away","quitDo"],["Stay","cancel"]]);
 if(op==="quitDo"){h.quit=true;h.heat=0;return husDone("Done with the curb","You gave your folding table to somebody who needed it.","")}
 return husNo("Nothing to do.")})}
// ---- The year ----
function husYear(){const c=C(),h=c.hust;if(!h||h.quit)return;if(c.prison){h.cred=clamp(h.cred-6);h.heat=0;h.spot=0;return}
 h.heat=clamp(h.heat-15);h.cred=clamp(h.cred-(h.days>(h.seen||0)?4:9));h.seen=h.days;
 if(h.spot&&h.cred<HUS.spot[h.spot][3]-8){h.spot--;tell("work","Somebody hungrier took your spot.",{k:"Street Hustler",ic:"star",h:"Pushed out",p:58,tone:"no"})}
 if(h.days&&ch(.55)){const L=HUS_EV.filter(e=>e.id!==h.lastEv&&(!e.adult||c.age>=18)),e=pick(L);h.lastEv=e.id;husQueue(e)}}
function husQueue(e){const PICK1=pick(["Delgado","Whitaker","Osei","Brandt"]),PICK2=pick(["Two-Coat Manny","Dice Ortega","Loud Lorraine","Skinny Pete Vale"]),PICK3=pick(["a loan shark","the pier boss","a very large man"]),fill=t=>t.replace(/\{cop\}/g,PICK1).replace(/\{rival\}/g,PICK2).replace(/\{boss\}/g,PICK3);queueP({kind:"husp",ctx:{id:"ev",ev:e.id,o:e.c.map(x=>[x[4],x[6]].map(t=>typeof t==="string"?fill(t):null))},cat:"Street Hustler",title:e.t,tone:"friend",text:fill(e.x),choices:opts(...e.c.map(x=>x[0]))})}
const husEvOdds=o=>o[2]>=100?100:Math.round(Math.max(5,Math.min(95,o[2]+((o[1]==="karma"?C().karma:o[1]==="fit"?C().fit:C().st[o[1]])-55)*.6)));
function husResolve(q,i){const c=C(),h=c.hust,x=q.ctx;if(!h)return;const e=HUS_EV.find(k=>k.id===x.ev),o=e?.c[i];if(!o||e.adult&&c.age<18)return;const ok=ch(husEvOdds(o)/100),fx=ok?o[3]:o[5],rows=[],sign=v=>(v<0?"−":"+")+Math.abs(v);
 // Money in these moments scales with how big an operator you are.
 const size=px(400+h.cred*45);
 for(const[k,v]of Object.entries(fx)){if(k==="cred"){h.cred=clamp(h.cred+v);rows.push(["Street cred",sign(v)])}else if(k==="heat"){h.heat=clamp(h.heat+v);rows.push(["Heat",sign(v)])}else if(k==="money"){let n=Math.round(v*size*10);if(n<0)n=-Math.min(c.money,-n);if(!n)continue;if(n>0)husEarn(n);else c.money+=n;rows.push(["Money",(n<0?"−":"+")+money(Math.abs(n))])}else if(k==="net")h.skill=clamp(h.skill+v);else if(k==="fame")publicFameChange(v);else add(k,v)}
 const body=x.o?.[i]?.[ok?0:1]||(ok?o[4]:o[6]);write(body);S.verdict={kicker:"Street Hustler",title:ok?"It worked":"It went wrong",tone:ok?"yes":"no",rows,meters:[["Street cred",h.cred]]}}
function husArrest(prison){const h=C().hust;if(!h)return;h.heat=clamp(h.heat+10);if(prison){h.cred=clamp(h.cred-10);h.spot=0}}
function husFacts(){const h=C().hust;if(!h||!h.days)return[];return[["Street rank",husRank(h)],["Times busted",h.busts],["Best single haul",money(h.best)],["Hustle earnings",money(h.earned)]]}
// ---- Screens ----
const husRow=(x,title,sub,art,o={})=>li({a:"hus",x,title,sub,icon:"star",art,...o});
function streetScreen(){const c=C(),stop=husStop();if(stop)return{title:"Street Hustler",html:card(null,esc(stop))};const h=c.hust;
 if(!husActive())return{title:"Street Hustler",html:(h?card("Your name out there",husFacts().map(([k,v])=>il(k,v)).join("")):card(null,"No boss and no paycheck. Only the crowd, the weather and the police."))+husRow("start",h?"Go Back Out":"Start Hustling","Find yourself a corner","head_down")};
 const left=Math.max(0,husShifts()-yrCount("husWork"));let out=card(husRank(h),statRow("Street cred",h.cred)+statRow("Skill",h.skill)+statRow("Heat",h.heat)+il("Spot",HUS.spot[h.spot][0])+il("Shifts left",left));
 const gigs=HUS.gig.filter(g=>c.age>=g[2]);
 out+=sec("Honest work")+gigs.filter(g=>g[3]).map(g=>{const why=h.cred<g[9]?"Needs cred "+g[9]:g[10]&&!h.kit[g[10]]?"Needs "+HUS.kit[g[10]][0].toLowerCase():"";return husRow("work|"+g[0],g[1],why||"Legal",g[8],{off:!!why||left<=0})}).join("");
 const shady=gigs.filter(g=>!g[3]);if(shady.length)out+=sec("Against the law")+shady.map(g=>husRow("work|"+g[0],g[1],h.cred<g[9]?"Needs cred "+g[9]:husRisk(g)>.2?"Risky right now":"Pays well",g[8],{off:h.cred<g[9]||left<=0})).join("");
 out+=sec("Your patch")+HUS.spot.map((s,i)=>i===h.spot?"":husRow("spot|"+i,s[0],h.cred<s[3]?"Needs cred "+s[3]:s[1]?money(px(s[1]))+" to claim":"Free","game_sports_bet",{off:h.cred<s[3]})).join("")+Object.entries(HUS.kit).map(([k,x])=>h.kit[k]?"":husRow("buy|"+k,"Buy "+x[0].toLowerCase(),money(px(x[1]))+" · "+x[2],"contract")).join("")+husRow("low","Lay Low",yrCount("husLow")?"Done this year":"Let the heat fade","head_down",{off:!!yrCount("husLow")})+(h.cred>=62&&!h.book?husRow("book","Sell Your Story","A publisher is curious","memoir_book"):"")+husRow("quit","Leave the Streets","Walk away","party_popper");
 return{title:"Street Hustler",html:out}}
