// ===== Model: its own special career. Get signed, go to castings, build a book, land campaigns and decide how much of yourself the job may have. =====
const MODL={
 // [name, commission, pull on castings, how good you must be to get in, what it is]
 agency:[["Freelance",0,0,0,"You chase your own work and your own invoices."],["Little Lantern Models",.15,6,38,"A small, kind agency with a slow phone."],["Meridian Model Management",.2,14,58,"A solid name that gets you into rooms."],["Maison Vireo",.25,24,76,"The agency other agencies copy."]],
 // key: [name, day or job fee in US dollars (low, high), standing needed, how hard the casting is, adults only, what grows, art]
 job:{fit:["Fitting model",[300,800],0,30,false,"poise","acting_mask"],catalog:["Catalog shoot",[600,2500],0,38,false,"book","camera"],commercial:["TV commercial",[2000,15000],14,48,false,"fans","microphone"],editorial:["Magazine editorial",[200,900],18,55,false,"book","memoir_book"],
  runway:["Runway show",[500,6000],22,55,false,"poise","red_carpet"],swim:["Swimwear campaign",[4000,30000],30,58,true,"fans","sailboat"],week:["Fashion Week headline",[8000,45000],50,72,false,"book","red_carpet"],cover:["Magazine cover",[3000,12000],55,75,false,"fans","award_trophy"],
  campaign:["Designer campaign",[60000,500000],65,81,false,"book","fame_star"],face:["Face of a beauty house",[500000,3500000],82,89,true,"fans","fame_star"]},
 brands:["Aurelle","Vantier","Halden","Oro & Ash","Cinder Lane","Petit Marais","Solace","Norhaven","Verity Rose","Kestrel","Lumen","Brightwater"],
 mags:["Gloss","Atelier","Ninth Floor","Marigold","Sharp","Tide"],cities:["Milan","Paris","London","New York","Tokyo","Seoul"]
};
// ---- Things that happen to models. c: [button, stat (null certain), base chance, ok effects, ok text, bad effects, bad text]. adult: grown-ups only. ----
const MODL_EV=[
 {id:"measure",adult:true,t:"The tape measure",x:"Your agency says you'd book more if you were smaller by next season.",c:[["Tell them no","charm",55,{poise:6,karma:4},"They backed down and seemed a little ashamed.",{rep:-8},"The phone went quiet for a while."],["See a doctor about it",null,100,{health:5,poise:3},"The doctor wrote a short, sharp letter. It's on your fridge."],["Starve for it",null,100,{rep:6,health:-18,mood:-14,strain:2},"You booked more. You also fainted on a stairwell."]]},
 {id:"fall",t:"The floor is very shiny",x:"Halfway down the runway for {brand}, your shoe gives up.",c:[["Kick them off and keep walking","charm",55,{rep:8,fans:10,poise:4},"It's the clip of the week, in a good way.",{rep:-6,fans:5,mood:-8},"You tripped on the shoe you'd just removed."],["Get up and finish","fit",70,{poise:6,rep:2},"Flawless recovery.",{health:-8},"Your ankle had other plans."],["Freeze",null,100,{rep:-7,mood:-9},"The music played for a very long time."]]},
 {id:"stylist",t:"A tantrum backstage",x:"A designer is screaming at a young assistant over a button.",c:[["Step in","charm",55,{karma:9,rep:4},"The room went quiet, then applauded.",{karma:9,rep:-8},"You've been crossed off the {brand} list."],["Help the assistant afterward",null,100,{karma:5,net:4},"They remember. Assistants become directors."],["Mind your business",null,100,{karma:-4},"You looked very hard at your nails."]]},
 {id:"unpaid",t:"It's for exposure",x:"A very fashionable magazine wants you for free. Again.",c:[["Do it","smarts",45,{book:9,fans:6},"The photos were the best you've ever had.",{mood:-5},"They cropped your head off."],["Ask to be paid","charm",45,{money:2,rep:4},"They paid, with a face like a lemon.",{rep:-3},"They found someone hungrier."],["Decline politely",null,100,{poise:2},"Rent does not accept exposure."]]},
 {id:"copy",t:"Your face, elsewhere",x:"A billboard for a foot cream is using a photo of you nobody paid for.",c:[["Sue them","smarts",55,{money:60,rep:3},"They settled within a week.",{money:-15},"Their lawyers were better than their cream."],["Post about it","charm",55,{fans:12,money:10},"The internet did the invoicing for you.",{rep:-4},"Now you're the foot cream one."],["Take it as a compliment",null,100,{mood:-2},"It is a very large billboard."]]},
 {id:"rival",t:"Another face",x:"{rival} booked your job and told the room you're 'very last season'.",c:[["Outwork them","fit",55,{book:7,rep:5},"By spring they were asking who does your walk.",{strain:1,health:-6},"You burned out trying."],["Be gracious","karma",55,{rep:4,net:6},"Everyone noticed who had class.",{},"Nobody noticed at all."],["Fire back","charm",45,{fans:14,fame:2},"Your reply did numbers.",{rep:-10},"Booked less, followed more. Not ideal."]]},
 {id:"abroad",t:"A season overseas",x:"A booker offers three months in {city}, sharing a flat with five models and one bathroom.",c:[["Go","health",60,{book:12,rep:8,close:-6},"You came home with a book people stare at.",{health:-9,money:-6,close:-6},"Flu, lost luggage and no bookings."],["Stay home",null,100,{close:5},"You slept in your own bed."],["Go, but pay for your own room",null,100,{money:-12,book:8,rep:5},"Expensive and worth it."]]}];
const modlD=()=>C().modl;
const modlActive=()=>!!C().modl&&!C().modl.quit;
const modlStanding=m=>m.rep<20?"New face":m.rep<40?"Working model":m.rep<60?"Runway regular":m.rep<80?"Cover model":"Supermodel";
/** What a camera sees: looks first, then shape, ease and the book. */
function modlGrade(){const c=C(),m=modlD();return Math.round(c.looks*.56+c.fit*.16+c.st.charm*.12+m.poise*.16)}
/** The highest standing this face can reach. Great looks have no limit; ordinary ones stop at a good working career. */
const modlCap=()=>Math.max(20,Math.min(100,Math.round(38+(modlGrade()-58)*1.6)));
/** Standing moves both ways, but nothing lifts it past what the face can carry. */
const modlRep=(m,v)=>{m.rep=clamp(v>0?Math.min(Math.max(m.rep,modlCap()),m.rep+v):m.rep+v)};
/** What an agency's everyday work pays a model who turned up this year. */
const modlSteady=m=>m.agency&&m.rep>=10?px(Math.round((6000+m.rep*900)*(1+m.agency*.2)/100)*100):0;
function modlStop(){const c=C();return c.age<16?"Agencies sign models from 16.":c.prison?"No castings in here.":c.fugitive?"A famous face is a bad idea right now.":""}
function modlNew(){const c=C();return c.modl={agency:0,rep:clamp(Math.round(2+fame()*.3)),book:5,poise:clamp(Math.round(10+c.st.charm*.25+ri(0,12))),fans:clamp(Math.round(2+fame()*.5)),net:5,jobs:0,covers:0,campaigns:0,awards:0,earned:0,strain:0,offers:[],quit:false,start:c.age,line:0,lastEv:"",top:0}}
const modlEarn=n=>{n=Math.round(n);if(!n)return;const c=C();c.money+=n;if(n>0){c.modlPay=(c.modlPay||0)+n;if(c.modl)c.modl.earned+=n}};
const modlSlots=()=>Math.max(2,7-(C().job?3:0)-(inSchool()?2:0));
function modlOffers(){const c=C(),m=modlD(),adult=c.age>=18,reach=m.rep+MODL.agency[m.agency][2]*.6;const L=Object.entries(MODL.job).filter(([k,j])=>j[2]<=reach+4&&(adult||!j[4]));
 // Mostly the best work within reach, with some bread and butter.
 L.sort((a,b)=>b[1][2]-a[1][2]);const out=[];for(let i=0;i<5;i++){const [k,j]=i<2?pick(L.slice(0,3)):pick(L);out.push({k,who:k==="cover"||k==="editorial"?pick(MODL.mags):pick(MODL.brands),city:pick(MODL.cities),fee:Math.round(px(ri(j[1][0],j[1][1]))*(.7+m.rep/150)/100)*100})}m.offers=out}
function modlOdds(o){const c=C(),m=modlD(),j=MODL.job[o.k];const age=Math.max(0,c.age-27)*3.2;return Math.round(Math.max(3,Math.min(92,28+(modlGrade()-j[3])*2.4+m.book*.1+m.rep*.1+m.fans*.03+MODL.agency[m.agency][2]*.4-age-m.strain*4)))}
// ---- Actions ----
const modlAsk=(title,desc,rows,buttons,x)=>R("",false,null,{ask:Object.assign({a:"modl",title,cat:"Model",icon:"star",art:"camera",desc,rows,buttons},x||{})});
const modlDone=(title,msg,tone="yes",x)=>R(msg,true,x&&(x.rows||x.meters)?{kicker:"Model",title,body:msg,tone,art:null,icon:"star",rows:x.rows,meters:x.meters}:null,{title,tone,...x});
const modlNo=msg=>R(msg,false,{kicker:"Model",title:"Not right now",body:msg,tone:"no",art:null,icon:"star"});
function modlAction(cmd,v){return act(0,()=>{
 const c=C(),[op,arg]=String(cmd).split("|"),stop=modlStop();if(stop)return modlNo(stop);const m=c.modl;
 if(op==="start"){if(modlActive())return modlNo("You're already modeling.");return modlAsk("Become a Model",c.age<18?"You're under 18, so you'll only be offered age-appropriate work and your pay goes through your agency.":"Test shots, open calls and a lot of waiting in corridors.",[["Test shots cost",money(px(600))]],[["Get test shots","begin"],["Never mind","cancel"]])}
 if(op==="begin"){if(modlActive())return modlNo("You're already modeling.");if(c.money<px(600))return modlNo("Test shots cost "+money(px(600))+".");c.money-=px(600);if(m){m.quit=false;m.rep=clamp(m.rep-10)}else modlNew();modlOffers();return modlDone("Your first book","Twelve photos, one of them good. The casting calls can start.","yes",{meters:[["Camera grade",modlGrade()]]})}
 if(!modlActive())return modlNo("You're not modeling.");
 if(op==="agencies")return modlAsk("Agencies","A better agency opens better doors and keeps more of your pay.",[["Your camera grade",modlGrade()+" of 100"],["Now with",MODL.agency[m.agency][0]]],[...MODL.agency.map((a,i)=>i===m.agency?null:[a[0]+(i?" · "+Math.round(a[1]*100)+"%":""),"sign|"+i]).filter(Boolean),["Back","cancel"]],{note:""});
 if(op==="sign"){const i=+arg,a=MODL.agency[i];if(!a||i===m.agency)return modlNo("Pick another agency.");if(!i){m.agency=0;return modlDone("Freelance","You keep every cent and make every call.","")}if(yrCount("modlSign"))return modlNo("One agency meeting a year.");yrBump("modlSign");if(modlGrade()+m.rep*.3+ri(-6,6)<a[3]){add("mood",-6);return modlDone("Not this time",a[0]+" said to come back with a stronger book.","no")}m.agency=i;add("mood",8);return modlDone("Signed","Welcome to "+a[0]+". "+a[4],"yes",{rows:[["Their cut",Math.round(a[1]*100)+"%"]]})}
 if(op==="cast"){const o=m.offers[+arg];if(!o)return modlNo("That call is closed.");if(yrCount("modlJob")>=modlSlots())return modlNo("Your calendar is full this year.");const j=MODL.job[o.k];if(j[4]&&c.age<18)return modlNo("That job is for adults.");yrBump("modlJob");m.offers.splice(+arg,1);add("stress",4);
  if(!ch(modlOdds(o)/100)){add("mood",-3);return modlDone("Not booked",pick(["\"Thank you, we'll call.\" They will not call.","They wanted someone taller. Or shorter. It was unclear.","You were number forty of two hundred."]),"no")}
  const cut=MODL.agency[m.agency][1],pay=Math.round(o.fee*(1-cut));modlEarn(pay);m.jobs++;m.top=Math.max(m.top,o.fee);if(o.k==="cover"){m.covers++;publicFameChange(4)}if(o.k==="campaign"||o.k==="face"){m.campaigns++;publicFameChange(o.k==="face"?9:5)}
  const up={book:[3,6],poise:[3,6],fans:[3,8]}[j[5]];m[j[5]]=clamp(m[j[5]]+ri(...up));// Better jobs count far more than extra ones, and a face only carries so far.
  const done=m.yj||0,gain=Math.max(done<3?1:0,Math.round(Math.pow((j[3]-20)/10,1.4)*(done<3?1:.25)*Math.max(.15,1-m.rep/110)));m.yj=done+1;modlRep(m,gain);
  return modlDone("Booked!",{fit:"You stood very still while someone pinned a sleeve.",catalog:"Forty outfits, one smile, "+o.who+" loved it.",commercial:"You drank the same juice sixty times for "+o.who+".",editorial:o.who+" made you wear a kettle. It looks incredible.",runway:"You walked for "+o.who+" in "+o.city+" and didn't fall.",swim:"Three cold mornings on a beach for "+o.who+".",week:"You closed the "+o.who+" show in "+o.city+".",cover:"You're on the cover of "+o.who+".",campaign:o.who+" put you on walls in "+o.city+".",face:"You're the new face of "+o.who+"."}[o.k],"yes",{rows:[["Your pay",money(pay)],...(cut?[["Agency took",money(o.fee-pay)]]:[])],meters:[["Standing",m.rep]]})}
 if(op==="walk"){if(yrCount("modlWalk")>=3)return modlNo("Enough practice for one year.");yrBump("modlWalk");const g=m.poise<60?ri(3,7):m.poise<90?ri(1,3):ch(.3)?1:0;m.poise=clamp(m.poise+g);add("stress",1);return modlDone("Practice",pick(["Up and down the hallway with a book on your head.","A coach said \"less duck\". You tried less duck."]),"yes",{meters:[["Poise",m.poise]]})}
 if(op==="shoot")return modlAsk("Test Shoot","A day with a good photographer makes your book stronger.",[["Costs",money(px(1500))]],[["Book it","shootDo"],["Not now","cancel"]]);
 if(op==="shootDo"){if(yrCount("modlShoot"))return modlNo("One test shoot a year.");if(c.money<px(1500))return modlNo("A good photographer costs "+money(px(1500))+".");yrBump("modlShoot");c.money-=px(1500);const g=ri(4,10);m.book=clamp(m.book+g);return modlDone("New photos","One of them makes you look like you know a secret.","yes",{meters:[["Book",m.book]]})}
 if(op==="care")return modlAsk("Look After Yourself","A trainer, a nutritionist and someone to talk to.",[["Costs",money(px(900))]],[["Book it","careDo"],["Not now","cancel"]]);
 if(op==="careDo"){if(yrCount("modlCare"))return modlNo("Done for this year.");yrBump("modlCare");if(c.money<px(900))return modlNo("It costs "+money(px(900))+".");c.money-=px(900);m.strain=Math.max(0,m.strain-1);add("health",6);add("mood",7);add("stress",-10);c.fit=clamp(c.fit+3);return modlDone("Looking after yourself","A trainer, a nutritionist and someone to talk to. You feel like a person again.")}
 if(op==="post"){if(yrCount("modlPost"))return modlNo("Your followers have seen enough this year.");yrBump("modlPost");const good=ch(.4+c.st.charm/200);m.fans=clamp(m.fans+(good?ri(4,11):1));return modlDone("Posting",good?"A behind-the-scenes video went around twice.":"Your mother liked it.","yes",{meters:[["Fans",m.fans]]})}
 if(op==="line"){if(c.age<18||m.rep<55&&!m.line)return modlNo("Nobody would buy it yet.");if(m.line)return modlNo("Your label is already running.");const cost=px(120000);return modlAsk("Your Own Label","Put your name on clothes. It can pay for years, or sit in a warehouse.",[["To launch",money(cost)]],[["Launch it","lineDo"],["Not yet","cancel"]])}
 if(op==="lineDo"){const cost=px(120000);if(m.line||c.age<18||m.rep<55)return modlNo("Not possible.");if(c.money<cost)return modlNo("You need "+money(cost)+".");c.money-=cost;m.line=1;m.strength=Math.round(m.fans*.4+m.rep*.3+c.st.smarts*.2+ri(-20,20));return modlDone("Label launched","The first boxes arrived. They smell like cardboard and hope.")}
 if(op==="quit")return modlAsk("Leave Modeling","Hand back the book and stop taking calls.",[],[["Leave","quitDo"],["Stay","cancel"]]);
 if(op==="quitDo"){m.quit=true;m.offers=[];return modlDone("Done posing","You ate a whole sandwich on the way home.","")}
 return modlNo("Nothing to do.")})}
// ---- The year ----
function modlYear(){const c=C(),m=c.modl;if(!m)return;
 // A label keeps selling, or keeps costing.
 if(m.line){const n=px(Math.round((m.strength-45)*ri(1500,4000)/100)*100);if(n>0)modlEarn(n);else c.money+=n;m.strength+=ri(-7,5);if(m.strength<20){m.line=0;tell("work","Your clothing label closed. There are still boxes in the garage.",{k:"Model",ic:"star",h:"Label closed",p:58,tone:"no"})}}
 const yj=m.yj||0;m.yj=0;
 if(m.quit)return;if(c.prison){m.offers=[];m.agency=0;m.rep=clamp(m.rep-20);return}
 const steady=yj?modlSteady(m):0;if(steady){modlEarn(steady);tell("work",MODL.agency[m.agency][0]+" kept you in showroom and catalog work between the big calls: "+money(steady)+".",{k:"Model",ic:"star",h:"Steady work",p:40,tone:"yes"})}
 m.rep=clamp(m.rep-(c.age>30?Math.min(9,2+(c.age-30)):yj?1:3));m.fans=clamp(m.fans-3);m.book=clamp(m.book-4);
 if(m.strain){add("health",-3*m.strain);add("mood",-3*m.strain);if(ch(.3))m.strain--}
 if(m.agency&&m.rep<MODL.agency[m.agency][3]*.3&&ch(.5)){tell("work",MODL.agency[m.agency][0]+" didn't renew your contract.",{k:"Model",ic:"star",h:"Dropped",p:62,tone:"no"});m.agency=0}
 if(m.rep>=62&&m.fans>=35&&ch(modlAwardOdds()/100))queueP({kind:"modlp",ctx:{id:"award"},cat:"Award night",title:"Model of the Year",tone:"friend",text:"You're nominated.",choices:opts("Go in something daring and tasteful","Wear a young designer","Skip it")});
 if(m.jobs&&ch(.5)){const L=MODL_EV.filter(e=>e.id!==m.lastEv&&(!e.adult||c.age>=18)&&(e.id!=="fall"||m.rep>=22)),e=pick(L);m.lastEv=e.id;modlQueue(e)}
 modlOffers()}
const modlAwardOdds=()=>{const m=modlD();return Math.round(Math.max(5,Math.min(40,(m.rep-55)*.6+m.fans*.12)))};
function modlQueue(e){const PICK1=pick(MODL.brands),PICK2=pick(MODL.cities),PICK3=pick(["Sable Orin","Lior Vance","Mika Sorel","Anouk Devi","Tavi Brandt"]),fill=t=>t.replace(/\{brand\}/g,PICK1).replace(/\{city\}/g,PICK2).replace(/\{rival\}/g,PICK3);queueP({kind:"modlp",ctx:{id:"ev",ev:e.id,o:e.c.map(x=>[x[4],x[6]].map(t=>typeof t==="string"?fill(t):null))},cat:"Model",title:e.t,tone:"friend",text:fill(e.x),choices:evOpts(e.c)})}
const modlEvOdds=o=>o[2]>=100?100:Math.round(Math.max(5,Math.min(95,o[2]+((o[1]==="karma"?C().karma:o[1]==="fit"?C().fit:C().st[o[1]])-55)*.6)));
function modlApply(m,fx){const c=C(),rows=[],sign=v=>(v<0?"−":"+")+Math.abs(v),names={rep:"Standing",book:"Book",poise:"Poise",fans:"Fans",net:"Connections"};
 for(const[k,v]of Object.entries(fx)){if(k in names){if(k==="rep")modlRep(m,v);else m[k]=clamp(m[k]+v);rows.push([names[k],sign(v)])}
  else if(k==="money"){const n=px(v*1000);if(n>0)modlEarn(n);else c.money+=n;rows.push(["Money",(n<0?"−":"+")+money(Math.abs(n))])}
  else if(k==="strain")m.strain=Math.min(3,m.strain+v);
  else if(k==="close"){const q=partner()||c.people.find(p=>p.alive!==false&&["mother","father","sibling"].includes(p.rel));if(q)q.close=clamp(q.close+v)}
  else if(k==="fame")publicFameChange(v);else add(k,v)}
 return rows}
function modlResolve(q,i){const c=C(),m=c.modl,x=q.ctx;if(!m)return;const done=(title,body,tone,rows,meters)=>{write(body);S.verdict={kicker:"Model",title,tone:tone||"",rows,meters:meters||[["Standing",m.rep]]}};
 if(x.id==="ev"){const e=MODL_EV.find(k=>k.id===x.ev),o=e?.c[i];if(!o||e.adult&&c.age<18)return;const ok=ch(modlEvOdds(o)/100),rows=modlApply(m,ok?o[3]:o[5]);return done(ok?"It worked":"It went wrong",x.o?.[i]?.[ok?0:1]||(ok?o[4]:o[6]),ok?"yes":"no",rows)}
 if(x.id==="award"){if(i===2)return done("You stayed in","You watched it in pajamas.");if(ch(modlAwardOdds()/100+.1)){m.awards++;modlRep(m,9);publicFameChange(7);add("mood",18);if(i===1)add("karma",5);return done("Model of the Year",i===1?"You thanked the young designer by name. Their phone hasn't stopped.":"The photo of you holding it is going in every magazine.","yes")}add("mood",-5);if(i===1){add("karma",4);m.net=clamp(m.net+4)}return done("Not this year","You clapped like a professional.","no")}}
function modlArrest(prison){const m=C().modl;if(!m)return;m.rep=clamp(m.rep-(prison?30:10));if(prison){m.offers=[];m.agency=0}}
function modlFacts(){const m=C().modl;if(!m||!m.jobs)return[];return[["Jobs booked",m.jobs],["Covers",m.covers],["Campaigns",m.campaigns],["Model of the Year",m.awards],["Modeling earnings",money(m.earned)]]}
// ---- Screens ----
const modlRow=(x,title,sub,art,o={})=>li({a:"modl",x,title,sub,icon:"star",art,...o});
function modelScreen(){const c=C(),stop=modlStop();if(stop)return{title:"Model",html:card(null,esc(stop))};const m=c.modl;
 if(!modlActive())return{title:"Model",html:(m?card("Your book",modlFacts().map(([k,v])=>il(k,v)).join("")):card(null,"Castings, campaigns and runways. Looks open the door; the rest keeps it open."))+modlRow("start",m?"Come Back":"Become a Model","Test shots and open calls","camera")};
 const used=yrCount("modlJob"),left=Math.max(0,modlSlots()-used),a=MODL.agency[m.agency];
 let h=card(modlStanding(m),statRow("Standing",m.rep)+statRow("Camera grade",modlGrade())+il("Standing your face can reach",modlCap())+statRow("Book",m.book)+statRow("Poise",m.poise)+statRow("Fans",m.fans)+il("Agency",a[0])+il("Bookings left",left)+(m.strain?il("Strain",["","Tired","Worn down","Running on empty"][m.strain]):"")+(m.line?il("Your label","Selling"):""));
 h+=sec("Casting calls")+(m.offers.length?m.offers.map((o,i)=>{const j=MODL.job[o.k];return modlRow("cast|"+i,j[0]+" · "+o.who,o.city+" · "+money(o.fee)+" · "+modlOdds(o)+"% chance",j[6],{off:left<=0})}).join(""):card(null,"No more calls this year."));
 h+=sec("Your work")+modlRow("agencies","Agencies",a[0],"job_executive")+modlRow("walk","Practice Your Walk",yrCount("modlWalk")>=3?"Done for this year":"Poise","red_carpet",{off:yrCount("modlWalk")>=3})+modlRow("shoot","Test Shoot",yrCount("modlShoot")?"Done this year":money(px(1500))+" · better book","camera",{off:!!yrCount("modlShoot")})+modlRow("post","Post Online",yrCount("modlPost")?"Done this year":"Grow your fans","headset",{off:!!yrCount("modlPost")})+modlRow("care","Look After Yourself",yrCount("modlCare")?"Done this year":money(px(900))+" · health and calm","heart_pink",{off:!!yrCount("modlCare")})+(c.age>=18&&!m.line&&m.rep>=55?modlRow("line","Start a Clothing Label","Put your name on it","contract"):"")+modlRow("quit","Leave Modeling","Hand back the book","head_down");
 return{title:"Model",html:h}}
