// ===== Music Producer: its own special career. Make beats, take sessions, argue for your points, develop artists of your own and collect on hits for years. =====
const PRD={
 // [name, price to move up, quality bonus, sessions a year, yearly upkeep, art]
 room:[["Bedroom setup",0,0,3,0,"music_keyboard"],["Home studio",12000,6,4,1200,"headset"],["Project studio",85000,11,5,14000,"microphone"],["Flagship studio",750000,17,6,120000,"music_keyboard"]],
 // What an artist at each level pays a producer for one record, in US dollars, and how far the record can reach.
 tier:[["Unknown",800,0,"a kid with a notebook"],["Local favorite",4000,7,"packs the small rooms"],["Rising act",25000,15,"one song from breaking through"],["Star",120000,25,"plays arenas"],["Superstar",400000,34,"the whole world listens"]],
 sound:{pop:"Pop",hiphop:"Hip-Hop",rnb:"R&B",rock:"Rock",country:"Country",electronic:"Electronic",latin:"Latin",indie:"Indie"},
 way:[["trend","Chase the Sound of the Moment","Safe, and it dates fast","smarts"],["raw","Keep It Raw","One take, real feeling","charm"],["push","Push the Artist","Take forty more","charm"],["mine","Use Your Signature Sound","Your fingerprints all over it","smarts"]],
 first:["Nova","Rio","Juno","Kit","Sable","Marlo","Indie","Theo","Lux","Ari","Dev","Cass","Ozzy","Wren","Bex","Cleo"],last:["Blue","Santos","Vega","Holloway","Kane","Marsh","Okoye","Lane","Sterling","Cruz","Fontaine","West"],
 a:["Paper","Midnight","Neon","Salt","Glass","Borrowed","Slow","Golden","Static","Second","Cheap","Wild"],b:["Hearts","Weather","Exit","Summer","Signal","Promises","Ceiling","Mercy","Satellite","Honey","Sirens","Kingdom"]
};
// ---- Things that happen to producers. c: [button, stat (null certain), base chance, ok effects, ok text, bad effects, bad text] ----
const PRD_EV=[
 {id:"sample",t:"That sounds familiar",x:"A lawyer says the hook on {song} was lifted from a record from before you were born.",c:[["Settle quietly",null,100,{money:-30},"A check, a handshake, a new songwriting credit."],["Fight it","smarts",45,{rep:8,fame:2},"Your expert played both songs and the judge shrugged.",{money:-150,rep:-8},"The jury heard it in two seconds."],["Say it was an homage","charm",35,{rep:3},"They were flattered into dropping it.",{money:-90,rep:-5},"Homage costs more than theft, apparently."]]},
 {id:"credit",t:"Your name is missing",x:"{song} is out and the credits list somebody's cousin as producer.",c:[["Demand your credit","charm",55,{rep:6},"They reprinted it with your name first.",{rep:-4,net:-5},"You're 'difficult' now."],["Post the session video","smarts",60,{rep:8,fame:4},"The internet sided with you by lunch.",{net:-10},"The label won't be calling."],["Let it slide","karma",70,{net:7,karma:3},"They owe you, and they know it.",{mood:-8},"Nobody remembers. You do."]]},
 {id:"leak",t:"It's on the internet",x:"An unfinished session file is loose, three weeks before release.",c:[["Release it tonight","smarts",50,{money:25,fame:3},"The surprise drop beat every forecast.",{rep:-5},"The rough mix sounded rough."],["Rebuild the track","ear",60,{ear:3},"The new version is better.",{rep:-4},"Everyone preferred the leak."],["Find who did it","smarts",40,{net:5},"An intern. A very sorry one.",{net:-8},"You accused the wrong engineer."]]},
 {id:"diva",t:"A three a.m. call",x:"{artist} wants you in the studio right now because a dream had a melody in it.",c:[["Get dressed","health",55,{net:9,ear:1},"The dream was right.",{health:-7},"The melody was a car alarm."],["Record it on your phone",null,100,{net:2},"Saved for the morning."],["Go back to sleep",null,100,{net:-6,health:3},"They called somebody else."]]},
 {id:"ghost",t:"Make it, forget it",x:"A big name offers good money for beats you can never say you made.",c:[["Take the money",null,100,{money:80,rep:-3,net:4},"It paid for a lot of cables."],["Ask for credit","charm",35,{money:40,rep:10},"They said yes. Nobody believes it.",{},"They went elsewhere."],["Turn it down",null,100,{karma:4},"Your name stays on your work."]]},
 {id:"ears",t:"A ringing in your ears",x:"A high tone follows you out of the studio and doesn't leave.",c:[["See a specialist and rest",null,100,{money:-8,health:4},"Caught early. Turn it down from now on."],["Buy good ear protection","smarts",80,{health:2},"Problem handled.",{ear:-3},"It was a bit late for that."],["Work through it",null,100,{ear:-6,mood:-5},"The high end isn't what it was."]]},
 {id:"party",t:"An industry party",x:"Somebody who decides things is standing by the food.",c:[["Play them your latest","charm",50,{net:12,fame:1},"They asked for the file before dessert.",{net:-5},"You played it too loud into their ear."],["Just be good company","charm",70,{net:6},"They remember you fondly.",{},"You talked about parking."],["Stay home and work",null,100,{ear:2},"The snare has never been better."]]}];
const prdD=()=>C().prod;
const prdActive=()=>!!C().prod&&!C().prod.quit;
const prdRoom=()=>PRD.room[C().prod.room];
const prdSong=()=>pick(PRD.a)+" "+pick(PRD.b);
const prdStanding=p=>p.rep<20?"Unknown":p.rep<40?"Local name":p.rep<60?"Working producer":p.rep<80?"In demand":"Legend";
function prdNew(sound){const c=C(),k=c.skills.music||0,m=c.mus;const prod=c.prod={sound,ear:clamp(Math.round(14+k*.45+ri(0,22)+(c.st.smarts-50)*.15+(m?(m.craft||0)*.12:0))),rep:clamp(Math.round(4+(m?m.pop*.25:0)+fame()*.15)),net:clamp(Math.round(5+(c.st.charm-50)*.2+(m?m.pop*.2:0))),room:0,start:c.age,done:0,hits:0,plaques:0,awards:0,cat:[],roster:[],offers:[],earned:0,best:0,quit:false,lastEv:""};
 // Everyone's ear has a ceiling. Practice only gets you to yours.
 prod.cap=Math.min(98,Math.round(prod.ear+ri(8,26)+(c.st.smarts-50)*.25));return prod}
function prdStop(){const c=C();return c.age<16?"Producing starts at 16.":c.prison?"No studio in here.":""}
const prdEarn=n=>{n=Math.round(n);if(!n)return;const c=C();c.money+=n;if(n>0){c.prodPay=(c.prodPay||0)+n;if(c.prod)c.prod.earned+=n}};
const prdLimit=()=>Math.max(1,prdRoom()[3]-(C().job?2:0));
const prdArtist=t=>({name:pick(PRD.first)+" "+pick(PRD.last),tier:t,talent:Math.max(20,Math.min(99,ri(25,70)+t*7)),sound:ch(.55)?C().prod.sound:pick(Object.keys(PRD.sound))});
/** Who is calling this year: your reputation and address book decide how big they are. */
function prdOffers(){const p=prdD(),reach=(p.rep*.75+p.net*.25)/100*4;p.offers=[0,1,2].map(i=>prdArtist(Math.max(0,Math.min(4,Math.floor(reach+[-1.1,-.4,.2][i]+rnd()*.7-.25)))));p.offersAt=C().age}
const prdFee=a=>{const p=prdD();return Math.round(px(PRD.tier[a.tier][1])*(.5+p.rep/100)/100)*100};
function prdScore(a,way){const c=C(),p=prdD(),w=PRD.way.find(x=>x[0]===way),st=w[3]==="smarts"?c.st.smarts:c.st.charm;let v=8+p.ear*.34+a.talent*.3+prdRoom()[2]*.6+PRD.tier[a.tier][2]*.34+(st-50)*.08+(c.st.mood-60)*.04+(a.sound===p.sound?5:-4)+ri(-20,18)+(ch(.025)?18:0);
 if(way==="trend")v+=ri(0,6);if(way==="raw")v+=a.talent>=65?8:-4;if(way==="push")v+=c.st.charm>=55?ri(2,9):ri(-9,4);if(way==="mine")v+=(p.ear-55)*.22;return Math.round(v)}
const prdResult=s=>s<56?0:s<72?1:s<88?2:s<104?3:4;
// The higher your name already is, the harder it is to raise.
const prdRep=(p,n)=>{p.rep=clamp(Math.round(p.rep+(n>0?n*Math.max(.15,1-p.rep/115):n)))};
const PRD_RES=["It vanished","A small success","A real hit","A smash","A song of the year"];
/** A finished record: what it pays now, what it keeps paying and what it does for your name. */
function prdRelease(a,deal,way,song){const p=prdD(),score=prdScore(a,way),r=prdResult(score),units=[ri(2,30),ri(40,250),ri(400,1500),ri(1800,6000),ri(7000,16000)][r]*1000*[.15,.4,1,2.4,4][a.tier]|0;
 let paid=deal==="fee"?prdFee(a):deal==="points"?Math.round(prdFee(a)*.5):0;prdEarn(paid);
 // Points pay a cut of what the record makes, about half a cent a stream or sale per point, then fade.
 const points=deal==="points"?4:deal==="spec"?8:0,roy=Math.round(px(units*.0008*points));if(roy){prdEarn(roy);if(r>=1)p.cat.push({t:song,a:a.name,yr:Math.round(roy*.35)})}
 p.done++;if(r>=2){p.hits++;publicFameChange(r-1+(r===4?3:0))}if(r>=3)p.plaques++;p.best=Math.max(p.best,score);prdRep(p,[-1,1,4,7,12][r]+(a.tier>=3&&r>=2?2:0));p.net=clamp(p.net+[0,2,4,6,9][r]);p.ear=clamp(p.ear+(p.ear<p.cap&&ch(.3)?1:0));p.last={t:song,a:a.name,r,score,age:C().age};
 return{r,paid,roy,units,score}}
// ---- Actions ----
const prdAsk=(title,desc,rows,buttons,x)=>R("",false,null,{ask:Object.assign({a:"prd",title,cat:"Music Producer",icon:"star",art:"headset",desc,rows,buttons},x||{})});
const prdDone=(title,msg,tone="yes",x)=>R(msg,true,x&&(x.rows||x.meters)?{kicker:"Music Producer",title,body:msg,tone,art:null,icon:"star",rows:x.rows,meters:x.meters}:null,{title,tone,...x});
const prdNo=msg=>R(msg,false,{kicker:"Music Producer",title:"Not right now",body:msg,tone:"no",art:null,icon:"star"});
function prdAction(cmd,v){v=v||{};return act(0,()=>{
 const c=C(),[op,arg,arg2]=String(cmd).split("|"),stop=prdStop();if(stop)return prdNo(stop);const p=c.prod;
 if(op==="start"){if(prdActive())return prdNo("You already produce.");return prdAsk("Set Up Shop","A laptop, cheap headphones and too much confidence. Pick the sound you know best.",[],[["Start producing","begin"],["Never mind","cancel"]],{form:[{type:"select",id:"snd",label:"Your sound",opts:Object.values(PRD.sound).map((x,i)=>[i,x]),val:0}]})}
 if(op==="begin"){if(prdActive())return prdNo("You already produce.");const s=Object.keys(PRD.sound)[+v.snd||0];if(p){p.quit=false;p.sound=s;p.rep=clamp(p.rep-8)}else prdNew(s);prdOffers();return prdDone(p?"Back at the desk":"Open for business",p?"Your old clients heard. A few of them even answered.":"Your first beat is eight bars long and you think it's perfect.","yes",{meters:[["Ear",c.prod.ear]]})}
 if(!prdActive())return prdNo("You're not producing.");
 if(op==="beats"){if(yrCount("prdBeats")>=3)return prdNo("Your ears are done for the year.");yrBump("prdBeats");const g=p.ear<p.cap?ri(1,p.ear<50?3:1):ch(.05)?1:0;p.ear=clamp(p.ear+g);learnTo(c.skills,4,100,"music");add("stress",3);const sale=ch(p.rep/140+.12)?Math.round(px(ri(1,8)*(40+p.rep*4))):0;prdEarn(sale);return prdDone("Beat session",(g?"Your drums finally knock.":"Twelve beats, one keeper.")+(sale?" You sold a pack for "+money(sale)+".":""),"yes",{meters:[["Ear",p.ear]]})}
 if(op==="net"){if(yrCount("prdNet")>=2)return prdNo("You've worked every room there is this year.");yrBump("prdNet");const good=ch(Math.max(.2,Math.min(.92,.55+(c.st.charm-55)/110)));p.net=clamp(p.net+(good?ri(3,8):1));add("stress",2);return prdDone("Networking",good?pick(["You met a manager who returns calls. Rare.","A singer's cousin loved your beats and passed them on."]):"You handed your card to a caterer.",good?"yes":"no",{meters:[["Connections",p.net]]})}
 if(op==="room"){const n=PRD.room[p.room+1];if(!n)return prdNo("There's nothing bigger to build.");return prdAsk("Build a "+n[0],"Better rooms make better records and fit more sessions into a year.",[["Costs",money(px(n[1]))],["Upkeep",money(px(n[4]))+"/yr"],["Sessions a year",n[3]]],[["Build it","roomDo"],["Not yet","cancel"]])}
 if(op==="roomDo"){const n=PRD.room[p.room+1];if(!n)return prdNo("Nothing bigger.");if(c.money<px(n[1]))return prdNo("You need "+money(px(n[1]))+".");c.money-=px(n[1]);p.room++;add("mood",7);return prdDone("Moved up","Your "+n[0].toLowerCase()+" smells like new foam and debt.")}
 if(op==="open"){const a=p.offers[+arg];if(!a)return prdNo("That session is gone.");if(yrCount("prdSes")>=prdLimit())return prdNo("Your calendar is full this year.");return prdAsk("Session with "+a.name,a.name+" is "+PRD.tier[a.tier][3]+". How do you want to be paid?",[["Artist",PRD.tier[a.tier][0]+" · "+PRD.sound[a.sound]],["Talent",a.talent+" of 100"],["Flat fee",money(prdFee(a))]],[["Flat fee, no royalties","deal|"+arg+"|fee"],["Half fee and 4 points","deal|"+arg+"|points"],["No fee and 8 points","deal|"+arg+"|spec"],["Pass","cancel"]])}
 if(op==="deal"){const a=p.offers[+arg];if(!a||!["fee","points","spec"].includes(arg2))return prdNo("That session is gone.");
  // Big names don't hand out points to people they've barely heard of.
  if(arg2!=="fee"&&a.tier>=3&&p.rep<a.tier*15&&!ch(.25))return prdDone("No points","Their manager laughed at the split. It's a flat fee or nothing.","no");
  return prdAsk("In the Studio","The tape is rolling on your session with "+a.name+". What's the plan?",[],[...PRD.way.map(w=>[w[1],"cut|"+arg+"|"+arg2+"|"+w[0]]),["Call it off","cancel"]])}
 if(op==="cut"){const[i,deal,way]=[arg,arg2,String(cmd).split("|")[3]],a=p.offers[+i];if(!a||!PRD.way.some(w=>w[0]===way)||yrCount("prdSes")>=prdLimit())return prdNo("That session is gone.");yrBump("prdSes");p.offers.splice(+i,1);add("stress",6);const song=prdSong(),o=prdRelease(a,deal,way,song);return prdDone(PRD_RES[o.r],'"'+song+'" by '+a.name+" came out. "+[["Nobody noticed.","It got eleven plays, four of them yours."][ch(.5)?0:1],"It found an audience and kept it.","You heard it from a passing car.","It's everywhere. Strangers hum your drum fill.","The whole year sounded like your studio."][o.r],o.r?"yes":"no",{rows:[["Fee",money(o.paid)],["Royalties so far",money(o.roy)],["Plays and sales",o.units.toLocaleString("en-US")]],meters:[["Reputation",p.rep]]})}
 if(op==="scout"){if(p.roster.length>=3)return prdNo("Three artists is all you can look after.");if(yrCount("prdScout"))return prdNo("You've scouted this year.");yrBump("prdScout");const a=prdArtist(0);a.talent=Math.max(20,Math.min(99,ri(30,80)+Math.round((p.ear-50)*.3)));p.find=a;return prdAsk("You Found Someone",a.name+" was singing "+pick(["behind a laundromat","on a late bus","at a wedding","in a video with nine views"])+".",[["Sound",PRD.sound[a.sound]],["Talent",a.talent+" of 100"],["To sign them",money(px(8000))]],[["Sign them","sign"],["Keep looking","cancel"]])}
 if(op==="sign"){const a=p.find;if(!a||p.roster.length>=3)return prdNo("They've gone.");if(c.money<px(8000))return prdNo("You need "+money(px(8000))+" for studio time and a contract.");c.money-=px(8000);p.find=null;const own=c.biz?.run&&c.biz.ind==="recordlabel";p.roster.push({...a,age:0,push:0,own});return prdDone("Signed",a.name+" is yours to develop."+(own?" Their records will come out on "+c.biz.name+".":""))}
 if(op==="develop"){const a=p.roster[+arg];if(!a)return prdNo("No such artist.");if(yrCount("prdDev"+a.name))return prdNo("You've worked with them this year.");yrBump("prdDev"+a.name);const g=ri(1,5);a.talent=Math.min(99,a.talent+g);a.push=Math.min(3,a.push+1);p.ear=clamp(p.ear+(ch(.3)?1:0));add("stress",3);return prdDone("Developing "+a.name,pick(["Vocal drills, three arguments and one very good chorus.","They finally stopped imitating everyone else."]),"yes",{meters:[["Their talent",a.talent]]})}
 if(op==="drop"){const a=p.roster[+arg];if(!a)return prdNo("No such artist.");return prdAsk("Release "+a.name,"End their contract. You lose their future records.",[["Talent",a.talent+" of 100"]],[["Release them","dropDo|"+arg],["Keep them","cancel"]])}
 if(op==="dropDo"){const a=p.roster[+arg];if(!a)return prdNo("No such artist.");p.roster.splice(+arg,1);return prdDone("Released from contract",a.name+" took it "+pick(["well.","badly, and wrote a song about you."]),"")}
 if(op==="quit")return prdAsk("Stop Producing","Close the studio door. Old royalties keep coming.",[],[["Stop","quitDo"],["Stay","cancel"]]);
 if(op==="quitDo"){p.quit=true;p.roster=[];p.offers=[];return prdDone("Studio closed","You coiled the last cable.","")}
 return prdNo("Nothing to do.")})}
// ---- The year ----
function prdYear(){const c=C(),p=c.prod;if(!p)return;
 // Old records keep paying, a little less every year.
 const roy=p.cat.reduce((s,x)=>s+x.yr,0);prdEarn(roy);p.cat.forEach(x=>x.yr=Math.round(x.yr*.65));p.cat=p.cat.filter(x=>x.yr>=50);
 if(p.quit)return;if(c.prison){p.roster=[];p.offers=[];p.rep=clamp(p.rep-8);return}
 c.money-=px(prdRoom()[4]);if(c.money<0&&p.room>0&&ch(.5)){p.room--;tell("work","You couldn't cover the studio bills and moved somewhere smaller.",{k:"Music Producer",ic:"star",h:"Downsized",p:60,tone:"no"})}
 p.rep=clamp(p.rep-(p.done&&p.last?.age>=c.age-1?1:5));p.net=clamp(p.net-2);
 // Your own artists release a record a year, and some of them break.
 for(const a of p.roster){a.age++;const s=a.talent*.45+p.ear*.2+prdRoom()[2]*.4+a.tier*4+a.push*3+(a.own?5:0)+ri(-22,16),r=prdResult(s);a.push=0;if(r>=1){const share=Math.round(px([0,9000,90000,600000,2500000][r]*[1,1.4,1.9,2.6,3.5][a.tier]*(a.own?1.4:1)));prdEarn(share);if(r>=2){p.hits++;if(r>=3){p.plaques++;a.tier=Math.min(4,a.tier+1)}else if(ch(.4))a.tier=Math.min(4,a.tier+1);prdRep(p,r);publicFameChange(r-1);tell("work",a.name+", your artist, had "+(r===2?"a real hit":r===3?"a smash":"the song of the year")+". Your share: "+money(share)+".",{k:"Music Producer",ic:"star",h:a.name,p:64,tone:"yes"})}}
  if(a.age>=3&&a.tier>=2&&!a.own&&ch(.18)){p.leaving=a.name;queueP({kind:"prdp",ctx:{id:"leave",name:a.name},cat:"Your artist",title:a.name+" wants out",tone:"friend",text:"A major label is offering "+a.name+" a deal that doesn't include you.",choices:opts("Let them go with a hug","Sell their contract","Sue to keep them (may cost "+money(px(40000))+")")})}}
 if(p.last?.age===c.age-1&&p.last.r>=3&&ch(prdAwardOdds()/100*1.5))queueP({kind:"prdp",ctx:{id:"award",t:p.last.t},cat:"Award night",title:"Producer of the Year",tone:"friend",text:'You\'re nominated for "'+p.last.t+'."',choices:opts("Go and dress up","Go in your studio clothes","Skip it")});
 if(p.done&&ch(.45)){const L=PRD_EV.filter(e=>e.id!==p.lastEv),e=pick(L);p.lastEv=e.id;prdQueue(e)}
 prdOffers()}
const prdAwardOdds=()=>{const p=prdD();return Math.round(Math.max(5,Math.min(50,8+((p.last?.score||80)-82)*1.4+p.net*.15)))};
function prdQueue(e){const p=prdD(),fill=t=>(x=>x[0].toUpperCase()+x.slice(1))(t.replace(/\{song\}/g,p.last?'"'+p.last.t+'"':"your newest track").replace(/\{artist\}/g,p.roster[0]?.name||p.last?.a||"A singer"));queueP({kind:"prdp",ctx:{id:"ev",ev:e.id,o:e.c.map(x=>[x[4],x[6]].map(t=>typeof t==="string"?fill(t):null))},cat:"Music Producer",title:e.t,tone:"friend",text:fill(e.x),choices:evOpts(e.c)})}
const prdEvOdds=o=>o[2]>=100?100:Math.round(Math.max(5,Math.min(95,o[2]+((o[1]==="ear"?prdD().ear:o[1]==="karma"?C().karma:C().st[o[1]])-55)*.6)));
function prdApply(p,fx){const c=C(),rows=[],sign=v=>(v<0?"−":"+")+Math.abs(v),names={rep:"Reputation",net:"Connections",ear:"Ear"};
 for(const[k,v]of Object.entries(fx)){if(k in names){p[k]=clamp(p[k]+v);rows.push([names[k],sign(v)])}
  else if(k==="money"){const n=px(v*1000);if(n>0)prdEarn(n);else c.money+=n;rows.push(["Money",(n<0?"−":"+")+money(Math.abs(n))])}
  else if(k==="fame")publicFameChange(v);else add(k,v)}
 return rows}
function prdResolve(q,i){const c=C(),p=c.prod,x=q.ctx;if(!p)return;const done=(title,body,tone,rows,meters)=>{write(body);S.verdict={kicker:"Music Producer",title,tone:tone||"",rows,meters:meters||[["Reputation",p.rep]]}};
 if(x.id==="ev"){const e=PRD_EV.find(k=>k.id===x.ev),o=e?.c[i];if(!o)return;const ok=ch(prdEvOdds(o)/100),rows=prdApply(p,ok?o[3]:o[5]);return done(ok?"It worked":"It went wrong",x.o?.[i]?.[ok?0:1]||(ok?o[4]:o[6]),ok?"yes":"no",rows)}
 if(x.id==="leave"){const k=p.roster.findIndex(a=>a.name===x.name),a=p.roster[k];if(!a)return;
  if(i===0){p.roster.splice(k,1);p.net=clamp(p.net+8);add("karma",5);return done("No hard feelings",x.name+" thanked you in front of everyone who matters.","yes")}
  if(i===1){p.roster.splice(k,1);const n=px(Math.round(60000*Math.pow(3,a.tier-1)));prdEarn(n);return done("Sold","The label paid "+money(n)+" for the contract.","yes")}
  if(ch(.3+c.st.smarts/300)){return done("They stay","The contract held. It's frosty in the studio.","yes")}p.roster.splice(k,1);const n=px(40000);c.money-=n;p.rep=clamp(p.rep-8);return done("You lost","The judge let them walk, and you paid the lawyers.","no",[["Cost",money(n)]])}
 if(x.id==="award"){if(i===2)return done("You stayed in","You heard about it in the morning.");if(ch(prdAwardOdds()/100)){p.awards++;p.rep=clamp(p.rep+10);publicFameChange(6);add("mood",18);return done("You won","A golden needle on a heavy little stand. It's going on the mixing desk.","yes")}add("mood",-6);p.net=clamp(p.net+3);return done("Not this year","You clapped very convincingly.","no")}}
function prdArrest(prison){const p=C().prod;if(!p)return;p.rep=clamp(p.rep-(prison?20:6));if(prison){p.roster=[];p.offers=[]}}
function prdFacts(){const p=C().prod;if(!p||!p.done&&!p.earned)return[];return[["Records produced",p.done],["Hits",p.hits],["Smashes",p.plaques],["Golden Needles",p.awards],["Producer earnings",money(p.earned)]]}
// ---- Screens ----
const prdRow=(x,title,sub,art,o={})=>li({a:"prd",x,title,sub,icon:"star",art,...o});
function producerScreen(){const c=C(),stop=prdStop();if(stop)return{title:"Music Producer",html:card(null,esc(stop))};const p=c.prod;
 if(!prdActive())return{title:"Music Producer",html:(p?card("Your records",prdFacts().map(([k,v])=>il(k,v)).join("")):card(null,"Make the records other people sing. Fees up front, royalties for years."))+prdRow("start",p?"Reopen the Studio":"Start Producing","From a bedroom to a flagship room","music_keyboard")};
 const used=yrCount("prdSes"),left=prdLimit()-used;let h=card(prdStanding(p),statRow("Reputation",p.rep)+statRow("Ear",p.ear)+statRow("Connections",p.net)+il("Studio",prdRoom()[0])+il("Sound",PRD.sound[p.sound])+il("Sessions left",Math.max(0,left))+(c.job?'<div class="muted">A day job takes two sessions a year.</div>':"")+(p.last?il("Latest",esc('"'+p.last.t+'" · '+PRD_RES[p.last.r].toLowerCase())):""));
 h+=sec("Who's calling")+(p.offers.length?p.offers.map((a,i)=>prdRow("open|"+i,a.name,PRD.tier[a.tier][0]+" · "+PRD.sound[a.sound]+" · "+money(prdFee(a)),"microphone",{off:left<=0})).join(""):card(null,"Nobody else is waiting. New calls come next year."));
 h+=sec("Your work")+prdRow("beats","Make Beats",yrCount("prdBeats")>=3?"Done for this year":"Sharpen your ear","headset",{off:yrCount("prdBeats")>=3})+prdRow("net","Work the Room",yrCount("prdNet")>=2?"Done for this year":"Meet people who matter","job_executive",{off:yrCount("prdNet")>=2})+(PRD.room[p.room+1]?prdRow("room","Upgrade the Studio",PRD.room[p.room+1][0]+" · "+moneyShort(px(PRD.room[p.room+1][1])),PRD.room[p.room+1][5]):"")+prdRow("scout","Scout an Artist",p.roster.length>=3?"Your roster is full":yrCount("prdScout")?"Done this year":"Find your own star","fame_star",{off:p.roster.length>=3||!!yrCount("prdScout")});
 if(p.roster.length)h+=sec("Your artists")+p.roster.map((a,i)=>prdRow("develop|"+i,a.name,PRD.tier[a.tier][0]+" · talent "+a.talent+(yrCount("prdDev"+a.name)?" · worked this year":""),"microphone",{off:!!yrCount("prdDev"+a.name)})+prdRow("drop|"+i,"Release "+a.name,"End the contract","head_down")).join("");
 if(p.cat.length)h+=card("Royalties",il("Last year's records",p.cat.length)+il("Coming next birthday",money(p.cat.reduce((s,x)=>s+x.yr,0))));
 return{title:"Music Producer",html:h+prdRow("quit","Stop Producing","Close the studio","head_down")}}
