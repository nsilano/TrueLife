// A studio owner who shops, bets on fights, sues, changes identity and goes bust while films and shows are shooting.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667}}),dir=process.env.SHOT_DIR||"/tmp",errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("console",m=>{if(m.text().startsWith("BAD"))console.log(m.text().slice(0,600))});
let f=0;const ok=(n,v,x)=>{console.log((v===true?"PASS ":"FAIL ")+n+(v===true?"":" "+JSON.stringify(x??v)));if(v!==true)f++};
const t=fs.readFileSync(__dirname+"/studio_more.js","utf8"),SETUP=eval(t.slice(t.indexOf("const SETUP=`")+12,t.indexOf("window.show=s=>")).replace(/$/,"window.show=s=>{ui.modal=null;ui.mq=[];ui.buy=null;S.pending=null;S.pq=[];ui.stack=s;renderMain()};0`"));
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8").replace(/const (ri=[^\n]*?)?ch=/,m=>m.replace("const","let")),i=h.lastIndexOf("}"),pa=dir+"/studio_luxury.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={ev:x=>eval(x)};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);const ev=x=>p.evaluate(x=>T.ev(x),x);await ev(SETUP);await ev("setup();0");
await ev(`window.ans=(k)=>{let n=0,seen=[];while(S.pending&&n++<40){const q=S.pending,c=(q.choices||[]).filter(x=>x.ok!==false);seen.push(q.kind);if(c.length&&!stalePrompt(q)){const I=c[Math.min(c.length-1,k||0)].i??0;try{choose(I)}catch(e){console.log("BAD",JSON.stringify([q.ctx,I,c,q.title]));throw e}}else{S.pending=null;while(!S.pending&&S.pq&&S.pq.length){const x=S.pq.shift();if(!stalePrompt(x))S.pending=x}}if(S.pending===q)S.pending=(S.pq||[]).shift()||null;S.verdict=null;ui.modal=null;ui.buy=null}return seen};
window.year=k=>{ui.modal=null;ui.mq=[];ui.buy=null;ans(k);ageUp();return ans(k)};
window.sane=()=>{const c=C(),p=c.pco;if(![c.money,netWorth()].every(Number.isFinite))return"money "+c.money;if(!p)return true;const ids=new Set([...p.projects.map(j=>j.id),...pcoLive(p).map(s=>"s"+s.id)]);
 if(!Number.isFinite(p.cash))return"cash";if((p.sets||[]).some(s=>s.job&&!ids.has(s.job)&&c.age>45))return"ghost set";if((p.sets||[]).some(s=>s.lot&&!pcoLot(p,s.lot)))return"ghost lot";return true};
window.roll=n=>Math.random()<n;ch=roll;0`);
const film=await ev(`(()=>{const q=C().pco,s=pcoShows(q).find(s=>s.title==="Cold Water"),w=q.staff.find(w=>!w.job);if(w)s.w=w.id;pcoTvFilm(q,s);const j=q.projects.find(j=>j.title==="The Glass Orchard");if(j.set&&pcoSet(q,j.set))pcoSet(q,j.set).left=0;pcoAction("green|"+j.id+"|1",{});S.verdict=null;ans();return[pcoShows(q).filter(s=>s.stage==="film").length,q.projects.filter(j=>j.stage==="shoot").length]})()`);
ok("a film and a show are shooting",film[0]>=1&&film[1]>=1,film);
const snap=await ev(`C().money=5e7;JSON.stringify(S)`),back=()=>ev(`S=JSON.parse(${JSON.stringify(snap)});ch=roll;ui.modal=null;ui.mq=[];ui.buy=null;0`);
// Shopping.
await ev(`(()=>{const l=lux2();luxAction("jewelbuy|5|1");luxAction("jewelbuy|0|0");show([{id:"assets"},{id:"luxury"},{id:"luxcurios"}])})()`);await p.click('#pgbody [data-x="curio|0"]');await p.click('#mdl [data-x="curiobuy|0"]').catch(()=>{});
const bought=await ev(`(()=>{const l=C().lux;return[l.jewels.length,l.curios.length,netWorth()]})()`);ok("jewels bought while shooting",bought[0]>=1,bought);
const worth=await ev(`(()=>{const a=netWorth(),l=C().lux,j=l.jewels;l.jewels=[];const b=netWorth(),q=C().pco;C().pco=null;const c=netWorth();l.jewels=j;C().pco=q;return[a>b,b>c]})()`);ok("net worth counts both the jewels and the company",worth[0]&&worth[1],worth);
// Fight night, honest and fixed.
await ev(`show();H.cage("pick|0");0`);await p.waitForTimeout(150);const bet=await ev(`(()=>{const a=C().money;const r=cageAction("bet|0",{cagestake:1000});S.verdict=null;return[r.ok,a!==C().money]})()`);ok("a fight bet pays or loses",bet[0]&&bet[1],bet);
await ev(`ch=()=>true;C().yrc={};C().cage=null;cageFix("fixdo|0|5000");ch=roll;S.verdict=null;0`);const arrest=await ev(`(()=>{const seen=ans(0);return[!!C().prison||C().record>0,sane()]})()`);ok("a fixed fight can put a studio owner on trial",arrest[0]&&arrest[1]===true,arrest);
for(let y=0;y<6;y++)await ev(`year(${y%3});0`);ok("six years after the arrest",await ev(`sane()`)===true,await ev(`sane()`));
// A lawsuit and a new identity.
await back();const suit=await ev(`(()=>{C().fameRep=60;const r=sueAction("file|0|0");S.verdict=null;const s=sueAction("trial");S.verdict=null;return[r.ok||!!r.ask,s.ok]})()`);ok("sues while films shoot",suit[0]===true,suit);
const id=await ev(`(()=>{const a=identAction("named",{idfirst:"Morgan",idlast:"Reed"});S.verdict=null;identAction("set|bi");S.verdict=null;return[a.ok,C().first+" "+C().last,C().orient,sane()]})()`);ok("new name and orientation",id[0]&&id[1]==="Morgan Reed"&&id[2]==="bi"&&id[3]===true,id);
const who=[];for(const s of[[{id:"work"},{id:"production"}],[{id:"work"},{id:"production"},{id:"pcotv"}],[{id:"work"},{id:"production"},{id:"pcolib"}],[{id:"assets"},{id:"luxury"}]]){await ev(`show(${JSON.stringify(s)})`);who.push(await p.$eval("#pgbody",e=>(e.innerText.match(/undefined|NaN|\[object/)||[""])[0]))}ok("pages read cleanly after both",who.every(x=>!x),who);
// Twenty years with both careers' popups arriving.
const kinds={};for(let y=0;y<20;y++)for(const k of await ev(`year(${y%3})`))kinds[k]=(kinds[k]||0)+1;ok("twenty years with luxury and studio popups",await ev(`sane()`)===true,await ev(`sane()`));console.log("popups",JSON.stringify(kinds));
// Broke: the jewels and the company are both there to be sold.
await back();await ev(`lux2();luxAction("jewelbuy|0|0");S.verdict=null;C().money=-9e8;year(0);year(0);0`);ok("broke with jewels and a studio",await ev(`sane()`)===true,await ev(`sane()`));
// Death passes both on.
await back();await ev(`(()=>{const k=mkPerson("child","f",25,null,90);C().people.push(k);lux2();luxAction("jewelbuy|0|0");S.verdict=null;die("a test");if(typeof continueAs==="function")continueAs(k.id)})()`);await ev(`ui.modal=null;ui.mq=[];ans(0);year(0);0`);ok("the heir plays on",await ev(`sane()`)===true,await ev(`sane()`));
await ev(`const s2=JSON.stringify(S);S=JSON.parse(s2);year(0);0`);ok("save and reload",await ev(`sane()`)===true);
ok("no page errors",errs.length===0,errs.slice(0,4));console.log(f?f+" FAILED":"ALL PASS");await b.close()})().catch(e=>{console.log("FAIL crashed",e.message.slice(0,1500));process.exit(1)});
