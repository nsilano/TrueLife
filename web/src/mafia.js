// ===== Mafia: its own special career, for adults. Join a family, earn, kick up, climb, watch your back, and find out that nobody retires. =====
const MOB={
 family:[["Bellandi","old, careful and patient",.9],["Vasquez","young, loud and rich",1.15],["O'Rourke","small, loyal and stubborn",1],["Morozov","cold, organized and feared",1.1]],
 rank:["Associate","Soldier","Capo","Underboss","Boss"],
 // Respect and years needed to be considered for the next rank.
 next:[[30,2],[55,4],[75,7],[90,10]],
 // [key, name, lowest rank, take low, take high (US dollars a year), heat, respect, stat, odds, prison years, charge, art]
 job:[["collect","Collect Debts",0,4000,18000,6,4,"fit",70,[0,3],"extortion","martial_arts"],["goods","Move Stolen Goods",0,8000,30000,7,4,"smarts",68,[1,4],"possession of stolen goods","contract"],["numbers","Run a Card Room",0,12000,40000,5,3,"charm",72,[0,2],"illegal gambling","acting_mask"],
  ["truck","Hijack a Truck",1,40000,160000,14,8,"fit",55,[3,9],"armed theft","vehicle_drive"],["union","Lean on a Union",1,60000,200000,10,7,"charm",60,[2,7],"racketeering","job_executive"],["heist","The Vault Job",2,250000,1500000,24,14,"smarts",42,[5,15],"grand theft","bank_columns"],["front","Wash Money Through Fronts",2,150000,600000,9,6,"smarts",66,[3,10],"money laundering","game_sports_bet"]]
};
// ---- Life in the family. c: [button, stat (null certain), base chance, ok effects, ok text, bad effects, bad text] ----
const MOB_EV=[
 {id:"envelope",t:"Sunday envelope",x:"It's time to kick up, and business has been slow.",c:[["Pay in full from your own pocket",null,100,{money:-.12,loyalty:8,respect:3},"Nobody has to know it was your rent."],["Explain the slow month","charm",45,{loyalty:2},"The old man nodded. Once.",{loyalty:-12,respect:-6},"Explaining is what people do before they steal."],["Shave it","smarts",40,{money:.06,karma:-4},"The count went unquestioned.",{loyalty:-25,health:-22},"They counted it twice."]]},
 {id:"order",t:"A favor you can't refuse",x:"{boss} wants a man who talks too much taken care of. Nobody says what that means.",c:[["Do what's asked","fit",65,{respect:18,loyalty:14,karma:-30,heat:22},"You don't sleep well. The family remembers that you did it.",{heat:40,respect:4,karma:-25,charge:1},"You were seen."],["Warn him to leave town","smarts",50,{karma:14,loyalty:2},"He vanished, and they think that was you.",{loyalty:-35,health:-30,karma:10},"They found out who bought the bus ticket."],["Refuse",null,100,{loyalty:-22,respect:-10,karma:8},"The room went very quiet."]]},
 {id:"rat",t:"Someone's talking",x:"There's an informant at the table, and {rival} is hinting it's you.",c:[["Face it head on","charm",55,{respect:10,loyalty:8},"You laughed, and they laughed with you.",{loyalty:-20,health:-18},"Laughing was the wrong call."],["Find the real one","smarts",45,{respect:16,loyalty:14,karma:-10},"You brought proof. It was never mentioned again.",{heat:15,loyalty:-8},"You accused a cousin of the boss."],["Point at {rival}","smarts",35,{respect:8,karma:-18},"It stuck.",{loyalty:-25,respect:-12},"It didn't stick."]]},
 {id:"agent",t:"Two polite people",x:"Federal agents sit down across from you at a diner and order pie.",c:[["Say nothing","charm",75,{loyalty:10,heat:-6},"You ate your pie. They paid.",{heat:18},"You said one thing. It was enough."],["Testify and vanish",null,100,{witness:1},"You signed, and a new name started the same afternoon."],["Tell the family they came","smarts",65,{loyalty:14,respect:5},"Honesty, of a kind.",{loyalty:-10},"Now they wonder why you."]]},
 {id:"family",t:"Two families",x:"{partner} asks where the money comes from and wants the truth.",c:[["Tell the truth","karma",45,{close:10},"They'll keep it. They won't forget it.",{close:-25,heat:8},"They packed a bag."],["Waste management","charm",55,{close:2},"They chose to believe you.",{close:-14},"Nobody believes waste management."],["Promise to get out",null,100,{close:8,loyalty:-4},"You meant it, in the moment."]]},
 {id:"war",t:"War",x:"A car belonging to the {other} family just burned outside your club.",c:[["Broker a sit-down","charm",50,{respect:14,heat:-10},"Peace over veal.",{respect:-8,health:-12},"Somebody threw the veal."],["Hit back","fit",50,{respect:16,heat:22,karma:-15},"They won't try that again soon.",{health:-35,heat:22},"You woke up with a tube in your arm."],["Stay home",null,100,{respect:-12,loyalty:-8},"It was noticed."]]},
 {id:"shop",t:"The old neighborhood",x:"The baker who fed you as a kid can't pay what the family wants.",c:[["Cover it yourself",null,100,{money:-.05,karma:10},"She never found out why the man stopped coming."],["Argue for a lower rate","charm",55,{karma:8,respect:4},"A businesslike mercy.",{loyalty:-10},"Sentiment is expensive."],["Collect every cent",null,100,{money:.04,karma:-16,respect:3},"She didn't look at you."]]}];
const mobD=()=>C().mob;
const mobIn=()=>!!C().mob&&C().mob.stage==="in";
const mobFam=()=>MOB.family[C().mob.fam];
const mobTitle=()=>MOB.rank[C().mob.rank]+" in the "+mobFam()[0]+" family";
function mobStop(){const c=C();return c.age<18?"Not for anyone under 18.":c.prison?"Not from inside.":""}
function mobNew(fam){const c=C();return c.mob={fam,rank:0,stage:"in",respect:8,loyalty:55,heat:0,since:c.age,inRank:0,earned:0,jobs:0,lastEv:"",crew:0,joined:c.age}}
const mobEarn=n=>{n=Math.round(n);if(!n)return;const c=C();c.money+=n;if(n>0){c.mobPay=(c.mobPay||0)+n;if(c.mob)c.mob.earned+=n}};
const mobStat=k=>k==="fit"?C().fit:C().st[k];
const mobOdds=j=>{const m=mobD();return Math.round(Math.max(10,Math.min(92,j[8]+(mobStat(j[7])-55)*.4+m.rank*3-m.heat*.25)))};
/** Leaving alive is the hard part. */
function mobOut(how){const c=C(),m=c.mob;if(!m||m.stage!=="in")return;(c.jobHist=c.jobHist||[]).push({t:MOB.rank[m.rank],emp:MOB.family[m.fam][0]+" family",from:m.joined,to:c.age});m.stage=how;m.heat=0;m.crew=0}
// ---- Actions ----
const mobAsk=(title,desc,rows,buttons,x)=>R("",false,null,{ask:Object.assign({a:"mob",title,cat:"Mafia",icon:"star",art:"job_executive",desc,rows,buttons},x||{})});
const mobDone=(title,msg,tone="yes",x)=>R(msg,true,x&&(x.rows||x.meters)?{kicker:"Mafia",title,body:msg,tone,art:null,icon:"star",rows:x.rows,meters:x.meters}:null,{title,tone,...x});
const mobNo=msg=>R(msg,false,{kicker:"Mafia",title:"Not right now",body:msg,tone:"no",art:null,icon:"star"});
function mobAction(cmd){return act(0,()=>{
 const c=C(),[op,arg]=String(cmd).split("|"),stop=mobStop();if(stop)return mobNo(stop);const m=c.mob;
 if(op==="meet"){const i=+arg,f=MOB.family[i];if(!f)return mobNo("No such family.");if(mobIn())return mobNo("You already belong to a family.");if(m)return mobNo(m.stage==="witness"?"You're under another name now.":"No family will have you back.");return mobAsk("The "+f[0]+" family","They're "+f[1]+". Once you're in, leaving is the hardest thing you'll ever do.",[["They'll want","A test of your nerve"]],[["Ask to join","join|"+i],["Walk away","cancel"]])}
 if(op==="join"){const i=+arg;if(!MOB.family[i]||m)return mobNo("Not possible.");if(yrCount("mobJoin"))return mobNo("Don't ask twice in one year.");yrBump("mobJoin");const odds=Math.max(.15,Math.min(.9,.3+(c.fit-50)/200+(c.st.charm-50)/250+(c.record?.2:0)+(typeof husActive==="function"&&husActive()?c.hust.cred/300:0)));if(!ch(odds)){add("mood",-5);return mobDone("Not yet","They let you buy a round and sent you home.","no")}mobNew(i);add("karma",-10);return mobDone("You're in","Nothing is written down. You're an associate of the "+MOB.family[i][0]+" family.","yes")}
 if(!mobIn())return mobNo("You're not in a family.");
 if(op==="job"){const j=MOB.job.find(x=>x[0]===arg);if(!j||m.rank<j[2])return mobNo("That isn't your job yet.");if(yrCount("mobJob")>=3)return mobNo("Three scores a year. Greed gets people caught.");return mobAsk(j[1],"Do it well and you eat. Do it badly and you may not come home.",[["Your chance",mobOdds(j)+"%"],["Your share",money(px(Math.round(j[3]*mobFam()[2])))+" to "+money(px(Math.round(j[4]*mobFam()[2])))],["If it goes wrong",j[9][1]>=9?"Serious prison":j[9][1]>=4?"Prison":"A short stretch"]],[["Do it","doit|"+j[0]],["Not this one","cancel"]])}
 if(op==="doit"){const j=MOB.job.find(x=>x[0]===arg);if(!j||m.rank<j[2]||yrCount("mobJob")>=3)return mobNo("Not now.");yrBump("mobJob");add("stress",7);m.jobs++;add("karma",-4);
  if(ch(mobOdds(j)/100)){const take=px(Math.round(ri(j[3],j[4])*mobFam()[2])),cut=Math.round(take*[.5,.4,.3,.2,0][m.rank]);mobEarn(take-cut);m.respect=clamp(m.respect+Math.max(1,Math.round(j[6]*Math.max(.2,1-m.respect/120))));m.heat=clamp(m.heat+Math.round(j[5]*.6));m.loyalty=clamp(m.loyalty+2);return mobDone("It came off",{collect:"Everybody paid, and nobody needed a hospital.",goods:"The televisions found good homes.",numbers:"The house always wins, and tonight you're the house.",truck:"The driver took a long walk. You took the truck.",union:"The contract was signed with a very steady hand.",heist:"The vault opened like it was glad to see you.",front:"A laundromat had its best year ever."}[j[0]],"yes",{rows:[["You kept",money(take-cut)],...(cut?[["Kicked up",money(cut)]]:[])],meters:[["Respect",m.respect],["Heat",m.heat]]})}
  m.heat=clamp(m.heat+j[5]);m.respect=clamp(m.respect-4);
  // The heavy scores can go wrong for good.
  if(j[5]>=10&&ch(.025)){die("a "+j[1].toLowerCase()+" job that went wrong");return R("",false)}
  if(ch(.3+m.heat/300)){c.record++;add("mood",-9);startTrial(j[10],j[9],`A ${j[1].toLowerCase()} job went wrong and you were arrested for ${j[10]}.`);return mobDone("Pinched","The lights came on and every door had a badge in it.","no")}
  add("health",-ri(5,20));return mobDone("It went wrong","You got away with a limp and nothing in your pockets.","no",{meters:[["Heat",m.heat]]})}
 if(op==="tribute"||op==="tributeDo"){if(yrCount("mobGift"))return mobNo("Once a year is respect. Twice is fear.");const cost=px([2000,8000,30000,90000,250000][m.rank]);if(c.money<cost)return mobNo("A proper gift costs "+money(cost)+".");if(op==="tribute")return mobAsk("Send a Gift","A case of something old and a sealed envelope.",[["Costs",money(cost)]],[["Send it","tributeDo"],["Not now","cancel"]]);yrBump("mobGift");c.money-=cost;m.loyalty=clamp(m.loyalty+9);m.respect=clamp(m.respect+3);return mobDone("A gift for "+(m.rank===4?"the families":"the boss"),"A case of something old and a sealed envelope.","yes",{meters:[["Loyalty",m.loyalty]]})}
 if(op==="low"){if(yrCount("mobLow"))return mobNo("You've laid low already.");yrBump("mobLow");m.heat=clamp(m.heat-35);m.respect=clamp(m.respect-3);return mobDone("Laying low","You took up gardening. Loudly.","",{meters:[["Heat",m.heat]]})}
 if(op==="ask")return mobAsk("Ask for a Promotion","Ask and be judged. Asking too early is remembered.",[["Respect",m.respect+(m.rank<4?" of "+MOB.next[m.rank][0]:"")],["Years at this rank",m.inRank+(m.rank<4?" of "+MOB.next[m.rank][1]:"")]],m.rank<3?[["Ask","askDo"],["Wait","cancel"]]:[["Back","cancel"]]);
 if(op==="askDo"){if(m.rank>=3||yrCount("mobAsk"))return mobNo("Not this year.");yrBump("mobAsk");const n=MOB.next[m.rank];if(m.respect>=n[0]&&m.inRank>=n[1]&&ch(.25+(m.loyalty-50)/150+[.3,.1,-.15][m.rank])){mobPromote();return mobDone("Made",`You're now ${mobTitle()}.`,"yes")}m.loyalty=clamp(m.loyalty-6);return mobDone("Not yet","They smiled, which is worse than a no.","no",{meters:[["Loyalty",m.loyalty]]})}
 if(op==="leave")return mobAsk("Get Out","Nobody resigns. You can ask for their blessing, or walk into a federal office and become somebody else.",[["If you turn witness","You keep a quarter of your money and move away"]],[["Ask their blessing","bless"],["Turn witness","witness"],["Stay","cancel"]]);
 if(op==="bless"){if(yrCount("mobOut"))return mobNo("You've asked this year.");yrBump("mobOut");const ok=ch(Math.max(.03,Math.min(.6,(m.loyalty-55)/90-m.rank*.08+(c.age>=50?.2:0))));if(ok){mobOut("out");add("mood",15);return mobDone("Blessed","A kiss on each cheek and a warning. You're out.","yes")}m.loyalty=clamp(m.loyalty-18);if(ch(.25)){add("health",-ri(20,45));return mobDone("The answer","Two men explained it to you in a parking garage.","no")}return mobDone("No","\"Nobody leaves,\" they said, and poured you a drink.","no")}
 if(op==="witness"){mobWitness();return mobDone("A new name","You testified behind a screen. Your home, your friends and most of your money are gone, but you're breathing.","",{meters:[["Karma",c.karma]]})}
 return mobNo("Nothing to do.")})}
function mobPromote(){const m=mobD();m.rank=Math.min(4,m.rank+1);m.inRank=0;m.loyalty=clamp(m.loyalty+8);publicFameChange(m.rank===4?8:m.rank>=2?2:0);add("mood",12)}
function mobWitness(){const c=C(),m=c.mob;mobOut("witness");c.money=Math.round(Math.max(0,c.money)*.25);add("karma",18);add("mood",-10);for(const p of c.people)if(p.alive!==false&&p.rel==="friend")p.close=clamp(p.close-40);
 const L=COUNTRIES[c.country];if(L&&L.length>1)c.city=pick(L.filter(x=>x!==c.city))}
// ---- The year ----
function mobYear(){const c=C(),m=c.mob;if(!m)return;
 if(m.stage==="witness"){if(c.age-m.joined<60&&ch(.015)){tell("work","Someone from the old life found your new address. You moved in the night.",{k:"Mafia",ic:"star",h:"Found",p:72,tone:"no"});add("stress",25);add("health",-ri(5,30))}return}
 if(m.stage!=="in")return;
 if(c.prison){m.heat=0;m.loyalty=clamp(m.loyalty+3);return}
 m.inRank++;
 // The family takes care of earners and gets nervous about the rest.
 if(m.jobs===(m.seen||0)&&!m.busy){m.respect=clamp(m.respect-4);m.loyalty=clamp(m.loyalty-3)}m.busy=false;m.seen=m.jobs;
 const crew=[0,0,25000,90000,400000][m.rank];if(crew)mobEarn(px(Math.round(crew*mobFam()[2]*ri(6,14)/10)));
 m.heat=clamp(m.heat-12+m.rank*2);
 if(m.heat>=60&&ch((m.heat-50)/170)){m.heat=clamp(m.heat-35);c.record++;startTrial("racketeering",[2+m.rank,7+m.rank*4],"Federal agents arrested you for racketeering at breakfast.");tell("work","You were arrested for racketeering.",{k:"Mafia",ic:"star",h:"Indicted",p:80,tone:"no"});return}
 // Nobody trusted is nobody safe.
 if(m.loyalty<=15&&ch(.3)){if(ch(.3)){die("an ambush ordered by the "+mobFam()[0]+" family");return}add("health",-ri(25,45));m.loyalty=clamp(m.loyalty+15);tell("work","The family sent a message with a tire iron.",{k:"Mafia",ic:"star",h:"A warning",p:80,tone:"no"})}
 if(m.rank<4){const n=MOB.next[m.rank];if(m.respect>=n[0]&&m.inRank>=n[1]+1&&m.loyalty>=45&&ch([.4,.25,.07,.012][m.rank])){mobPromote();queueP({kind:"mobp",ctx:{id:"made"},cat:"The family",title:m.rank===4?"The chair is yours":"You're moving up",tone:"friend",text:"You're now "+mobTitle()+".",choices:opts("Thank the old man","Celebrate loudly","Stay humble")});return}}
 else if(ch(.04)){if(ch(.4)){die("a bullet meant for the head of the "+mobFam()[0]+" family");return}add("health",-30);tell("work","Someone tried to take your chair. They missed, mostly.",{k:"Mafia",ic:"star",h:"A coup",p:82,tone:"no"})}
 if(ch(.6)){const L=MOB_EV.filter(e=>e.id!==m.lastEv&&(e.id!=="family"||partner())&&(e.id!=="order"||m.rank<3)),e=pick(L);m.lastEv=e.id;mobQueue(e)}}
const mobBase=m=>px([20000,60000,250000,800000,3000000][m.rank]);
const mobLoss=v=>Math.round(Math.max(0,Math.min(C().money,mobBase(C().mob)*-v*4)));
function mobQueue(e){const m=mobD(),PICK1=pick(["Sal Two-Shoes","Rita the Ledger","Big Aldo","Niko Quiet"]),PICK2=pick(MOB.family.filter((f,i)=>i!==m.fam)),fill=t=>t.replace(/\{boss\}/g,m.rank===4?"Your underboss":"The boss").replace(/\{rival\}/g,PICK1).replace(/\{partner\}/g,partner()?.first||"Your partner").replace(/\{other\}/g,PICK2[0]);queueP({kind:"mobp",ctx:{id:"ev",ev:e.id,o:e.c.map(x=>[x[4],x[6]].map(t=>typeof t==="string"?fill(t):null))},cat:"The family",title:e.t,tone:"friend",text:fill(e.x),choices:evOpts(e.c.map(x=>[fill(x[0]),...x.slice(1)]),v=>mobLoss(v),true)})}
const mobEvOdds=o=>o[2]>=100?100:Math.round(Math.max(5,Math.min(95,o[2]+((o[1]==="karma"?C().karma:o[1]==="fit"?C().fit:C().st[o[1]])-55)*.6)));
function mobResolve(q,i){const c=C(),m=c.mob,x=q.ctx;if(!m)return;const done=(title,body,tone,rows)=>{write(body);S.verdict={kicker:"Mafia",title,tone:tone||"",rows,meters:[["Loyalty",m.loyalty]]}};
 if(x.id==="made"){if(i===0){m.loyalty=clamp(m.loyalty+8);return done("Respect","He held your face in both hands.","yes")}if(i===1){m.heat=clamp(m.heat+14);add("mood",10);return done("A big night","The whole street heard. So did the police.","yes")}m.respect=clamp(m.respect+4);return done("Humble","You bought the drinks and left early.","yes")}
 const e=MOB_EV.find(k=>k.id===x.ev),o=e?.c[i];if(!o)return;const ok=ch(mobEvOdds(o)/100),fx=ok?o[3]:o[5],rows=[],sign=v=>(v<0?"−":"+")+Math.abs(v),names={respect:"Respect",loyalty:"Loyalty",heat:"Heat"};m.busy=true;
 for(const[k,v]of Object.entries(fx)){if(k in names){m[k]=clamp(m[k]+v);rows.push([names[k],sign(v)])}
  else if(k==="money"){const base=mobBase(m),n=v<0?-mobLoss(v):Math.round(base*v*4);if(!n)continue;if(n>0)mobEarn(n);else c.money+=n;rows.push(["Money",(n<0?"−":"+")+money(Math.abs(n))])}
  else if(k==="charge"){c.record++;startTrial("manslaughter",[6,18],"A witness picked you out and you were arrested for manslaughter.");rows.push(["Police","Arrested"])}
  else if(k==="close"){const p=partner();if(p)p.close=clamp(p.close+v)}
  else if(k==="witness"){mobWitness();rows.push(["Name","Changed"])}
  else add(k,v)}
 done(ok?"It worked":"It went wrong",x.o?.[i]?.[ok?0:1]||(ok?o[4]:o[6]),ok?"yes":"no",rows)}
function mobArrest(prison){const m=C().mob;if(!m||m.stage!=="in")return;m.heat=clamp(m.heat+6);if(prison)m.respect=clamp(m.respect+3)}
function mobFacts(){const m=C().mob;if(!m)return[];return[["Family",MOB.family[m.fam][0]],["Highest rank",MOB.rank[m.rank]],["Jobs done",m.jobs],["Money from the life",money(m.earned)],...(m.stage==="witness"?[["Ending","Testified and vanished"]]:m.stage==="out"?[["Ending","Walked away with their blessing"]]:[])]}
// ---- Screens ----
const mobRow=(x,title,sub,art,o={})=>li({a:"mob",x,title,sub,icon:"star",art,...o});
function mafiaScreen(){const c=C(),stop=mobStop();if(stop)return{title:"Mafia",html:card(null,esc(stop))};const m=c.mob;
 if(!mobIn()){if(m)return{title:"Mafia",html:card("The old life",mobFacts().map(([k,v])=>il(k,v)).join(""))};return{title:"Mafia",html:card(null,"Four families run this town. Money, loyalty and fear. Nobody hands in a resignation.")+sec("Families")+MOB.family.map((f,i)=>mobRow("meet|"+i,"The "+f[0]+" family",f[1][0].toUpperCase()+f[1].slice(1),["job_executive","party_popper","martial_arts","bank_columns"][i])).join("")}}
 const t=yrCount("mobJob");let h=card(mobTitle(),statRow("Respect",m.respect)+statRow("Loyalty",m.loyalty)+statRow("Heat",m.heat)+il("Years at this rank",m.inRank)+(m.rank===3?il("Next","The chair, if it ever opens"):"")+il("Money from the life",money(m.earned))+(m.rank>=2?'<div class="muted">Your crew pays you every year.</div>':""));
 h+=sec("Scores")+MOB.job.filter(j=>m.rank>=j[2]).map(j=>mobRow("job|"+j[0],j[1],t>=3?"Enough for this year":mobOdds(j)+"% chance",j[11],{off:t>=3})).join("");
 h+=sec("The family")+(m.rank<3?mobRow("ask","Ask for a Promotion","Next: "+MOB.rank[m.rank+1],"crown"):"")+mobRow("tribute","Send a Gift",yrCount("mobGift")?"Done this year":money(px([2000,8000,30000,90000,250000][m.rank]))+" · loyalty","coins_stack",{off:!!yrCount("mobGift")})+mobRow("low","Lay Low",yrCount("mobLow")?"Done this year":"Let the heat fade","acting_mask",{off:!!yrCount("mobLow")})+mobRow("leave","Get Out","Easier said than done","head_down");
 return{title:"Mafia",html:h}}
