// The musician career: every row and popup is tapped, popups fit 375x667, then the rules and many simulated lives.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:+process.env.SCALE||1}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(4000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8").replace(/const (ri=[^\n]*?)?ch=/,m=>m.replace("const","let")),i=h.lastIndexOf("}"),pa=dir+"/musician.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={ev:x=>eval(x)};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v,x)=>{const good=v===true;console.log((good?"PASS ":"FAIL ")+n+(good?"":" "+JSON.stringify(x??v)));if(!good)f++},ev=x=>p.evaluate(x=>T.ev(x),x);
const shot=async n=>{await p.waitForTimeout(700);await p.screenshot({path:dir+"/"+n+".png"})};
const fits=async n=>{await p.waitForTimeout(450);const m=await p.evaluate(()=>{const m=document.getElementById("mdl"),r=m.getBoundingClientRect();return document.getElementById("modal")?.hidden?[-1]:[m.scrollHeight,m.clientHeight,Math.round(r.bottom),Math.round(r.top)]});ok(n+" fits 375x667",m[0]>0&&m[0]<=m[1]+1&&m[2]<=668&&m[3]>=-1,m)};
const tap=async x=>{await p.click(`#pgbody [data-x="${x}"]`);await p.waitForTimeout(90)},press=async x=>{await p.click(`#mdl [data-x="${x}"]`);await p.waitForTimeout(140)},okay=async()=>{await p.click('#mdl [data-a="okmodal"]');await p.waitForTimeout(90)};
await ev(`window.fresh=(o={})=>{const c=C();Object.assign(c,{musPay:0,first:"Jordan",last:"Vale",g:"female",country:"United States",city:"Nashville",age:22,prison:null,fugitive:false,retired:false,biz:null,job:null,mus:null,record:0,alive:true,money:5e4,stress:20,karma:60,fit:65},o);c.st={health:85,mood:75,smarts:65,looks:65,charm:65};c.yr=newYear();S.pending=null;S.pq=[];return c};
window.show=(s=[{id:"work"},{id:"musician"}])=>{ui.modal=null;ui.mq=[];ui.buy=null;S.pending=null;S.pq=[];ui.stack=s;renderMain()};window.lucky=(v,fn)=>{const o=ch;ch=n=>n>=1||v;try{return fn()}finally{ch=o}};0`);
await ev(`fresh();show([{id:"work"}])`);await tap("special");await shot("00_special");await tap("musician");await shot("01_start");
await tap("start");await fits("start");await press("begin");await fits("began");await okay();await shot("02_home_new");
await tap("practice");await fits("practice");await press("p|solo");await fits("practiced");await okay();
await tap("write");await fits("write");await press("writeDo");await fits("written");await okay();
await tap("gig");await fits("gigs");await press("gigDo|0");await fits("busked");await okay();
await tap("name");await fits("stage name");await press("nameDo");await fits("named");await okay();
await tap("genre");await fits("genre");await press("cancel");
await tap("me");await fits("me");await press("cancel");
await tap("musband");await shot("03_bands");await tap("join|0");await fits("band offer");await shot("04_band_offer");await press("cancel");await tap("form");await fits("form band");await press("formDo");await fits("formed");await okay();await shot("05_band");
await tap("rehearse|work");await fits("rehearsal");await okay();await tap("fire|0");await fits("fire");await press("cancel");await tap("leave");await fits("leave");await press("leaveDo");await fits("left");await okay();
await ev(`(()=>{const m=musD();m.craft=80;m.write=80;m.perf=75;while(m.songs.length<12)m.songs.push({id:++m.sid,t:musTitleFor(m,"love"),theme:"love",q:ri(60,85)});show()})()`);
await tap("mussongs");await shot("06_songbook");await ev(`show()`);
await tap("demo");await fits("demo");await ev(`window.__ch=ch;ch=()=>true;0`);await press("demoDo");await fits("offer");await shot("07_contract");await press("push|adv");await fits("pushed offer");await press("sign");await fits("signed");await okay();await ev(`ch=__ch;0`);
await tap("single");await fits("single");await press("singleDo");await fits("single out");await shot("08_single");await okay();
await tap("album");await fits("album");await press("albumDo");await fits("album out");await shot("09_album");await okay();
await ev(`(()=>{const m=musD();m.pop=60;m.peak=60;show()})()`);
await tap("concert");await fits("concert");await press("concertDo");await fits("concert done");await okay();
await tap("tour");await fits("tour");await shot("10_tour");await press("tourDo");await fits("toured");await shot("11_tour_result");await okay();
await ev(`show()`);await shot("12_home_star");await p.evaluate(()=>{const e=document.getElementById("pgbody");e.scrollTop=e.scrollHeight});await shot("13_home_bottom");await ev(`show()`);
await tap("me");await fits("me signed");await shot("14_me");await press("cancel");
await tap("musdisco");await shot("15_disco");await ev(`show()`);await tap("quit");await fits("quit contract");await press("cancel");
await ev(`(()=>{C().age++;C().yr=newYear();show()})()`);await ev(`show([{id:"work"}])`);await shot("16_work");ok("occupation shows the musician",await ev(`occupation().includes("Singer")||occupation().includes("Star")`),await ev(`occupation()`));
for(const e of await ev(`MUS_EV.map(e=>e.id)`)){await ev(`(()=>{const c=C(),m=musD();if(!partner()){const q=mkPerson("partner",null,25,null,70);c.people.push(q)}m.band=m.band||{name:"The Paper Foxes",mem:musMembers("singer",60,3),chem:70,lead:1,since:c.age};show();musQueue(m,MUS_EV.find(x=>x.id==="${e}"));renderMain()})()`);await fits("event "+e);if(e==="festival")await shot("17_event");}
ok("every event answer works both ways",await ev(`(()=>{const c=C(),m=musD();for(const e of MUS_EV)for(let i=0;i<e.c.length;i++)for(const v of [true,false]){c.money=1e7;m.pop=50;const o=ch;ch=n=>n>=1||v;try{const p={ctx:{id:"ev",ev:e.id,mate:"x"}};S.verdict=null;musResolve(p,i);if(!S.verdict)return e.id+i}finally{ch=o}if(![m.pop,m.resp,m.craft,c.money].every(Number.isFinite))return e.id+" nan"}return true})()`));
await ev(`(()=>{const m=musD();m.pop=70;m.releases.unshift({t:"Water Tower",type:"album",q:90,crit:92,tier:3,units:2e6,streams:0,age:C().age,gross:px(16e6),mine:1,lab:null,theme:"hometown"});C().age++;C().yr=newYear();NOTICES.length=0;show();musYear();renderMain()})()`);await fits("nomination");await shot("18_nomination");
ok("a great album gets a nomination",await ev(`S.pending?.ctx?.id==="award"`),await ev(`S.pending`));await p.click("#mdl .opt");await fits("award result");await shot("19_award");await okay();
await tap("musawards");await shot("20_awards");
ok("dead or jailed musicians are safe",await ev(`(()=>{const c=C();musArrest(true);c.prison={left:3,total:3,served:0,behave:50,crime:"x"};musYear();const r=musStop()!==""&&!musAction("tourDo",{}).ok;c.prison=null;return r})()`));
ok("you can't tour without releases or as a child",await ev(`(()=>{fresh({age:12});musAction("begin",{});return !musAction("tourDo",{}).ok&&!musAction("singleDo",{}).ok&&!musAction("demoDo",{}).ok})()`));
ok("advance is paid back before royalties",await ev(`(()=>{fresh();const m=musNew("pop","singer");musSign(m,{name:"X",tier:"major",adv:1e6,rate:.2,years:5,albums:3});const a=musRoyalty(m,1e6,{name:"X",rate:.2});return m.label.owed===8e5&&a===120000})()`),await ev(`musD().label.owed`));
ok("the sp_singer job turns into the career",await ev(`(()=>{const c=fresh();c.job={id:"sp_singer",level:2,titles:["a","b","c","d","e"],salary:1,since:20};const m=musNew("pop","singer");return !c.job&&m.pop===38})()`));
// ---- Simulated lives: a hopeless one, a steady one and a great one. ----
const run=(talent,effort,n)=>ev(`(()=>{const out=[];for(let k=0;k<${n};k++){const c=fresh({age:15,money:2000});c.skills.music=${talent};c.st.charm=c.st.looks=c.st.smarts=${talent>=70?85:talent>=40?60:35};const m=musNew("pop","singer");let best=0,tours=0,signed=0;
 while(c.age<60&&c.alive){c.yr=newYear();S.pending=null;S.pq=[];
  for(let i=0;i<${effort};i++)musAction("p|"+(i%2?"write":c.money>5000?"lesson":"solo"));for(let i=0;i<${effort};i++){musAction("writeDo",{mt:ri(0,6)})}
  if(c.age<23)for(let i=0;i<3;i++)musAction("gigDo|"+(m.craft>=25?3:m.craft>=10?2:0));
  if(!m.label&&c.age>=16&&${effort}>1){musAction("demoDo");if(m.pending){musAction("sign")}}
  if(m.label)signed=1;if(${effort}>1&&m.songs.length)musAction("singleDo",{mp:c.money>px(60000)?1:0,mm:c.money>px(100000)?1:0});
  if(m.songs.length>=8&&${effort}>2)musAction("albumDo",{mp:2,mm:2});
  if(m.releases.length&&c.age>=18&&${effort}>1&&musAction("tourDo",{ml:m.pop>=55?2:m.pop>=25?1:0,mk:1}).ok)tours++;
  best=Math.max(best,m.pop);const before=c.age;c.age++;c.yr=newYear();S.pending=null;S.pq=[];musYear();while(S.pending){const q=S.pending;S.pending=(S.pq||[]).shift()||null;musResolve(q,q.ctx.id==="catalog"?1:0)}c.st.health=85;c.st.mood=75;c.stress=20;}
 out.push({best,end:m.pop,resp:m.resp,earned:m.earned,signed,tours,wins:m.awards.filter(w=>w.won).length,rel:m.releases.length})}
 const med=k=>out.map(o=>o[k]).sort((a,b)=>a-b)[Math.floor(out.length/2)];return{medPeak:med("best"),medEnd:med("end"),medResp:med("resp"),medEarned:med("earned"),p90Earned:out.map(o=>o.earned).sort((a,b)=>a-b)[Math.floor(out.length*.9)],stars:out.filter(o=>o.best>=72).length,signed:out.filter(o=>o.signed).length,medWins:med("wins"),medRel:med("rel"),medTours:med("tours"),n:out.length}})()`);
for(const[n,t,e]of[["weak and lazy",5,1],["weak but hard working",5,4],["average",45,3],["gifted and hard working",90,4]])console.log("SIM",n,JSON.stringify(await run(t,e,150)));
ok("no page errors",errs.length===0,errs);console.log(f?f+" FAILED":"ALL PASS");await b.close()})().catch(e=>{console.log("FAIL crashed",e.message.slice(0,600));process.exit(1)});
