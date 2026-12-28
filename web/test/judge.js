// The judge career: every new row and popup button is tapped, every popup text fits 375x667, plus the trial, seat, term, appeal, old-save and dev console rules.
const {chromium}=require("playwright"),fs=require("fs");
const devopen=require("./devopen");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:+process.env.SCALE||1,reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(4000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8").replace(/const (ri=[^\n]*?)?ch=/,m=>m.replace("const","let")),i=h.lastIndexOf("}"),pa=dir+"/judge.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={ev:x=>eval(x)};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v,x)=>{const good=v===true;console.log((good?"PASS ":"FAIL ")+n+(good?"":" "+JSON.stringify(x??v)));if(!good)f++},ev=x=>p.evaluate(x=>T.ev(x),x);
const shot=n=>p.screenshot({path:dir+"/jud_"+n.replace(/\W+/g,"_")+".png"});
const fits=async n=>{await p.waitForTimeout(60);const m=await p.evaluate(()=>{const m=document.getElementById("mdl"),r=m.getBoundingClientRect();return document.getElementById("modal")?.hidden?[-1]:[m.scrollHeight,m.clientHeight,Math.round(r.bottom),Math.round(r.top)]});ok(n+" fits 375x667",m[0]>0&&m[0]<=m[1]+2&&m[2]<=668&&m[3]>=-1,m);await shot(n)};
const tap=async x=>{await p.click(`#pgbody [data-x="${x}"]`);await p.waitForTimeout(40)},press=async x=>{await p.click(`#mdl [data-x="${x}"]`);await p.waitForTimeout(50)},pickOpt=async(id,n,name)=>{await p.click(`#mdl .ddb[data-x="${id}"]`);await p.waitForTimeout(150);if(name)await shot(name);await p.locator(`#mdl .ddo[data-x^="${id}|"]`).nth(n).click();await p.waitForTimeout(40)},okay=async()=>{await p.click('#mdl [data-a="okmodal"]');await p.waitForTimeout(40)};
await ev(`window.fresh=(o={})=>{const c=C();Object.assign(c,{first:"Jordan",last:"Vale",country:"United States",city:"Chicago",age:42,prison:null,fugitive:false,retired:false,biz:null,job:null,actor:null,dir:null,jud:null,pension:0,record:0,alive:true,money:5e6,stress:20,karma:60,fit:60,looks:60,conds:[],people:[],fameDev:null},o);for(const k in c.st)c.st[k]=75;c.st.energy=100;c.ed.stage="finished";c.ed.degrees=[{id:"bachelor",name:"Bachelor's degree",field:"English",level:3},{id:"jd",name:"Law Degree",field:"Law",level:4}];c.drvAsked=true;c.lic.law=true;c.exp.legal=12;c.yr={};S.pending=null;S.pq=[];const d=judD();d.know=60;d.rep=60;return d};
window.sit=(r=1,o)=>{const d=fresh(o);judSeatTake(r);return d};window.show=(s=[{id:"work"},{id:"judge"}])=>{ui.modal=null;ui.mq=[];ui.buy=null;S.pending=null;S.pq=[];ui.stack=s;renderMain()};window.lucky=(v,fn)=>{const o=ch;ch=n=>n>=1||v;try{return fn()}finally{ch=o}};
// A popup's size with no animation: the content must fit its box, and the box must fit the screen.
window.size=(ask,modal)=>{ui.modal=null;ui.buy=null;S.pending=null;if(ask)ui.buy=ask;else ui.modal=modal;renderModal();const m=$("mdl"),z=[m.scrollHeight,m.clientHeight,m.offsetHeight];ui.buy=ui.modal=null;return z[0]<=z[1]+2&&z[2]<=667?null:z};
window.big=[];window.poke=(n,x,v)=>{const r=judAction(x,v);C().st.energy=100;const z=size(r.ask,r.ask?null:r.modal);if(z)big.push([n,x.split("|")[0],z,(r.ask?.desc||r.modal?.body||"").length]);const t=JSON.stringify(r);if(/undefined|NaN|\\{[A-Za-z.]+\\}|null (year|month)/.test(t))big.push([n,"bad text",t.slice(0,200)]);return r};0`);

// ---- The menu before the bench ----
await ev(`fresh();show([{id:"work"}])`);await tap("special");ok("Judge is in Special Careers",await ev(`$("pgbody").textContent.includes("Judge")`));await tap("judge");await shot("before");
await tap("you");await fits("you");await press("cancel");
await tap("judprep");await shot("prepare");await tap("study");await fits("read case law");await okay();await tap("watch");await fits("trial from the public seats");await press("watch|go|1");await fits("the judge answers");await okay();
for(const k of await ev(`[...document.querySelectorAll('#pgbody [data-x^="prep|"]')].map(e=>e.dataset.x)`)){await ev(`C().yr={};C().st.energy=100;renderMain()`);if(await p.$(`#pgbody .off[data-x="${k}"],#pgbody [data-x="${k}"][disabled]`))continue;await tap(k);await fits(k);await press(k+"|1");await fits(k+" result");await okay()}
await ev(`show()`);await tap("judlaw");await shot("law library");await tap("read|0");await fits("law topic");await press("cancel");
await ev(`C().yr={};judD().yrs=[4,0,0,0];show()`);await tap("seat|0");await fits("local seat");await press("cancel");await tap("seat|1");await fits("trial seat");await press("run|1");await fits("election");await pickOpt("judm",2);await press("cancel");
await ev(`window.__ch=ch;ch=()=>true;0`);await tap("seat|1");await press("apply|1");await fits("sworn in");await ev(`ch=__ch;0`);await okay();ok("winning the seat makes you a trial judge",await ev(`onBench()&&judRank()===1&&C().job.salary===judPay(1)&&judToday().length>3`));
await shot("bench");

// ---- One whole trial by tapping ----
await ev(`(()=>{const d=judD();let c;for(let i=0;i<400;i++){c=judCase(1);if(c.m.length>1&&c.o.length>1&&c.t2!=null&&c.tw!=null)break}c.plea=c.plea||{k:0,u:.5,l:1};c.dm=c.dm||{u:.5,r:null};d.docket=[c,...d.docket.filter(x=>x.kind==="h")];window.cid=c.id;renderMain()})()`);const id=await ev(`cid`);
await tap("judcases");await shot("trials");await tap("judcase|"+id);await shot("case file");
for(const[w,q]of[["p","pbest"],["d","ddoubt"]]){await tap("ask|"+id+"|"+w);await fits("ask "+w);await press("askdo|"+id+"|"+q);await fits("answer "+w);await press("cancel")}
await tap("plea|"+id);await fits("plea deal");await press("pleado|"+id+"|0");await fits("plea refused");await okay();
for(let n=0;n<14;n++){const nx=await ev(`judNext(judItem(cid)||{v:"x",m:[],o:[],st:"trial"})?.[0]`);if(nx==="mot"){await tap("mot|"+id);await fits("motion "+n);const m=await ev(`"cd".includes(JUD.mot[judLeft(judItem(cid)).m.s][0])?0:1`);await press("motdo|"+id+"|"+m);await okay()}
 else if(nx==="trial"){await tap("trial|"+id);await fits("court in session");await okay();await shot("trial")}
 else if(nx==="obj"){await tap("obj|"+id);await fits("objection "+n);await press("objdo|"+id+"|"+(n%2));await fits("objection ruled "+n);await okay()}
 else if(nx==="dm"){await tap("dm|"+id);await fits("motion to dismiss");await press("dmdo|"+id+"|0");await okay()}
 else break}
ok("the trial reaches the verdict",await ev(`judNext(judItem(cid))[0]==="verdict"`));await tap("more|"+id);await fits("put it off");await press("cancel");
await tap("verdict|"+id);await fits("verdict");await press("verdo|"+id+"|G");await fits("guilty");await okay();await shot("before sentence");await tap("sent|"+id);await fits("sentence");await pickOpt("jd",3,"sentence list");await pickOpt("js",1);await press("sentdo|"+id);await fits("case closed");await okay();
ok("a finished case leaves the case page",await ev(`top().id==="judcases"&&!judItem(cid)`));await ev(`show()`);
ok("the sentence chosen is the one passed",await ev(`!!judD().log[0].s&&judD().people.length===1`));

// ---- Hearings, record, people, paper, staff, the rest of the menu ----
await tap("judhears");await shot("hearings");const hx=await ev(`judToday().find(x=>x.kind==="h").id`);await tap("hear|"+hx);await fits("hearing");await press("heardo|"+hx+"|0");await fits("hearing ruled");await okay();
await ev(`show()`);await tap("judlog");await shot("record");await tap("judfile|"+await ev(`judD().log.find(e=>e.R?.length).id`));await shot("old case");
await ev(`show()`);await tap("judpeople");await tap("person|"+await ev(`judD().people[0].id`));await fits("person");await press("cancel");
await ev(`judNews("Judge Vale throws out the big one");show()`);await tap("judnews");await shot("newspaper");
await ev(`show()`);await tap("judstaff");await shot("staff");for(const j of[0,1,2]){await ev(`judD().staff.forEach(k=>k.rel=80);C().yr={};renderMain()`);await tap("staff|"+j);await fits("staff "+j);await press("staffdo|"+j+"|h");await fits("staff help "+j);await okay();await tap("staff|"+j);await press("staffdo|"+j+"|t");await fits("thanks "+j);await okay()}
await tap("bar|0");await fits("lawyer");await press("meet");await fits("meeting");await okay();
await ev(`show()`);await tap("judseat");await shot("higher court");await ev(`(()=>{const c=C(),d=judD();c.age=52;c.exp.legal=25;d.yrs=[3,14,0,0];d.know=d.rep=90;d.open=[2,3];c.yr={};let n=0;while(!judOpen(2)&&n++<20)c.age++;renderMain()})()`);
await ev(`ch=()=>true;0`);await tap("seat|2");await fits("appeals seat");await press("apply|2");await fits("appeals sworn in");await okay();await ev(`ch=__ch;show()`);ok("the Court of Appeals has appeals, not trials",await ev(`judRank()===2&&judToday().length>0&&judToday().every(x=>x.kind==="r")`));await shot("appeals bench");
await tap("judcases");const rx=await ev(`judToday()[0].id`);await tap("review|"+rx);await fits("appeal");await press("sway|"+rx);await fits("win over");await press("sway|"+rx+"|1");await fits("win over result");await okay();await tap("review|"+rx);await press("vote|"+rx+"|up");await fits("the opinion");await p.click('#mdl [data-x^="vote|"]');await fits("voted");await okay();
await ev(`sit(3,{age:60});show()`);await shot("supreme");await tap("judcases");const bx=await ev(`judToday().find(x=>x.kind==="q").id`);await tap("big|"+bx);await fits("big question");await press("vote|"+bx+"|A");await p.click('#mdl [data-x^="vote|"]');await fits("big question decided");await okay();
await ev(`show()`);await tap("judlog");await tap("land|0");await fits("landmark");await press("cancel");await ev(`show()`);
await tap("auto");await fits("clear the docket");await press("auto|1");await fits("docket clear");await okay();await tap("quit");await fits("step down");await press("quit|1|r");await fits("last session");await okay();ok("retiring from the bench pays half",await ev(`C().retired&&C().pension>0&&!onBench()`));

// ---- Every text at once: sizes and leftovers ----
await ev(`(()=>{big.length=0;const d=sit(1);show();JUD.law.forEach((_,i)=>poke("law "+i,"read|"+i));
 JUD_CASES.forEach(t=>{for(let n=0;n<3;n++){const c=judCase(1,t.k);d.docket=[c];const u=x=>x.replace("#",c.id);for(const q of["pbest","pweak","ddoubt","dclient","pvic","pask"]){c.asked=[];poke(t.k,u("askdo|#|"+q))}c.asked=[];
  if(c.plea)poke(t.k,u("plea|#")),poke(t.k,u("pleado|#|0"));for(let g=0;g<20&&judItem(c.id);g++){const nx=judNext(c)[0];if(nx==="verdict"||nx==="sent"){poke(t.k,u("verdict|#"));if(c.v)break;poke(t.k,u("verdo|#|"+["G","N",c.t2!=null?"L":"G"][n]));if(judItem(c.id)){poke(t.k,u("sent|#"));poke(t.k,u("sentdo|#"),{js:pick(judTerms(c))[0],jc:"none",jd:"none"})}break}
   poke(t.k,u(nx+"|#"));poke(t.k,u((nx==="trial"?"trial":nx+"do")+"|#|0"))}}})
 return 0})()`);ok("every case popup fits and reads clean",await ev(`big.length===0`),await ev(`big.slice(0,8)`));
await ev(`(()=>{big.length=0;const d=sit(1),seen={};show();for(let i=0;i<900;i++){const L=[];judHearing(L);const x=L[0];if(!x)continue;const k=x.type+x.w.slice(0,30);if((seen[k]=(seen[k]||0)+1)>4)continue;x.o.forEach((o,j)=>{d.docket=[x];if(!j)poke(x.type,"hear|"+x.id);poke(x.type,"heardo|"+x.id+"|"+j);x.done=0})}window.nh=Object.keys(seen).length;
 sit(2);for(let i=0;i<250;i++){const x=judReview();judD().docket=[x];poke("review","review|"+x.id);poke("review","vote|"+x.id+"|up|"+pick(["n","b","d","q"]))}
 sit(3);for(let i=0;i<JUD.big.length*6;i++){const x=judBig();if(!x)break;judD().docket=[x];judD().bigs=[];poke("big","big|"+x.id);poke("big","sway|"+x.id);poke("big","vote|"+x.id+"|B|"+pick(["n","b","d","q"]))}return 0})()`);
ok("every hearing, appeal and big question fits",await ev(`big.length===0&&nh>25`),await ev(`[nh,...big.slice(0,8)]`));
const px0=await ev(`JUD.eth.length`);for(let j=0;j<px0;j++){await ev(`sit(1);show();judTest(${j});renderMain()`);await fits("test of character "+j);for(const k of await ev(`S.pending.choices.map((_,i)=>i)`))for(const v of[true,false]){const bad=await ev(`(()=>{sit(1);show();judTest(${j});S.verdict=null;lucky(${v},()=>judResolve(S.pending,${k}));const v=S.verdict;S.pending=null;if(!v)return"nothing shown";const z=size(null,v);return z||(/undefined|NaN|{[A-Za-z.]+}/.test(JSON.stringify(v))?JSON.stringify(v):null)})()`);if(bad)ok("test "+j+" answer "+k,false,bad)}}
await ev(`sit(0);show();judTerm();renderMain()`);await fits("end of term");await p.click("#mdl .opt");await fits("term result");await okay();

// ---- Rules ----
const t=(n,x)=>ev(`(()=>{${x}})()`).then(v=>ok(n,v));
await t("no law degree or license, no seat","fresh();C().lic.law=false;if(judCan(0))return'license';C().lic.law=true;C().ed.degrees=[];return !judCan(0)&&!judAction('apply|0').ok");
await t("the job list points to Special Careers","fresh();const r=applyJob('judge');return !r.ok&&/Special/.test(JSON.stringify(r))&&!onBench()");
await t("one try for a seat a year","fresh();lucky(false,()=>judAction('apply|0'));return !lucky(true,()=>judAction('apply|0')).ok&&!onBench()");
await t("a verdict can't be skipped to","const d=sit(1),c=judCase(1);d.docket=[c];return !judAction('verdo|'+c.id+'|G').ok&&!judAction('sentdo|'+c.id,{js:'x'}).ok&&!c.v");
await t("junk sentence values fall back to the normal range","const d=sit(1),c=judCase(1);d.docket=[c];c.plea=null;c.st='trial';c.m=[];c.o=[];c.dm=null;c.v='G';judAction('sentdo|'+c.id,{js:'junk',jc:'junk',jd:'<b>'});const e=d.log[0];return !!e.s&&!/junk|<b>/.test(JSON.stringify(e))");
await t("evidence you keep out no longer counts","const d=sit(1);for(let i=0;i<200;i++){const c=judCase(1),m=c.m.find(m=>m.e!=null);if(!m)continue;const a=judWeigh(c);m.r=1;return judWeigh(c)<a}return 'none'");
await t("knowledge, a clear head and smarts sharpen your instinct","const d=sit(1);d.know=20;C().st.smarts=40;C().stress=90;const a=judSure();d.know=95;C().st.smarts=95;C().stress=5;const b=judSure();return b>a+12");
await t("the instinct is right about as often as it says","const d=sit(1);let n=0,g=0,s=0;for(let i=0;i<1500;i++){const c=judCase(1);c.plea=null;for(const m of c.m)m.r=JUD.mot[m.s][1];for(const o of c.o)o.r=JUD.obj[o.s][5];const h=judVerdictHint(c),w=judSoundVerdict(c).best;n++;s+=judSure(judT(c.k).c);if(h===w)g++}return Math.abs(g/n*100-s/n)<5||[g/n,s/n]");
await t("a name appears once in a case","const d=sit(1);for(let i=0;i<300;i++){const c=judCase(1),L=[c.t.DL,c.t.PROS,c.t.DEF].map(judLast),v=judT(c.k).v?[c.t.VL]:[],A=L.concat(v);if(new Set(A).size!==A.length)return A}return true");
await t("nobody has a clean past and a record","const d=sit(1);for(let i=0;i<500;i++){const c=judCase(1),R=judReasons(c),x=JSON.stringify(R);if(c.pri.length&&/never been in trouble/.test(x)||!c.pri.length&&/been convicted of (theft|drug)|old conviction/.test(x))return [c.k,c.pri,R]}return true");
await t("an old save's judge moves onto the new bench","fresh();C().job={id:'judge',level:1,salary:90000,perf:60,years:9,yal:3,titles:['x'],emp:'Old Court'};C().jud=null;show();return onBench()&&judRank()===1&&C().job.salary>=judPay(1)&&judToday().length>0&&!/undefined|NaN/.test($('pgbody').textContent)");
await t("prison ends the seat and closes the menu","const d=sit(1),c=C();c.prison={crime:'theft',years:2,served:0,level:'min'};actorArrestFallout(true);const r=judAction('auto');c.prison=null;return !r.ok&&!onBench()");
await t("judges must step down at 75","const d=sit(3,{age:74});C().age=75;NOTICES.length=0;judYear();return !onBench()");
await t("Supreme Court judges have no term","sit(3,{age:60});return !judD().end");
await t("ten years on the bench pass without errors","const d=sit(1);C().age=45;for(let y=0;y<10;y++){C().alive=true;C().prison=null;C().conds=[];C().st.health=90;S.pending=null;S.pq=[];if(onBench())judAction('auto|1');C().st.energy=100;ageUp()}return Number.isFinite(d.rep)&&d.log.length>5&&!/undefined|NaN/.test(JSON.stringify(d))");
await t("a life with a judge in it can be saved and reopened","const a=JSON.stringify(C().jud);save();return JSON.stringify(JSON.parse(JSON.stringify(C())).jud)===a");

// ---- Dev console ----
const dev=async x=>{await ev(`dev.open=true;renderDev()`);await devopen(p,`#dev [data-x="${x}"]`);await p.click(`#dev [data-x="${x}"]`);await p.waitForTimeout(40)};
await ev(`fresh({jud:null,lic:{},age:40});C().ed.degrees=[];show()`);await dev("judge|papers");ok("dev: law degree and license",await ev(`C().lic.law&&judCan(0)`));
for(const r of[0,1,2,3]){await ev(`C().age=60;0`);await dev("judge|seat|"+r);ok("dev: seat "+r,await ev(`onBench()&&judRank()===${r}`))}
await dev("judge|seat|1");await dev("judge|max");ok("dev: max bars",await ev(`judD().rep===100&&judD().know===100`));await dev("judge|docket");await dev("judge|hears");ok("dev: every hearing",await ev(`new Set(judToday().filter(x=>x.kind==="h").map(x=>x.type)).size>=5`));
await ev(`dev.open=true;renderDev()`);await devopen(p,"#devcase");await p.selectOption("#devcase","homeInvasion");await p.click('#dev [data-x="judge|case"]');ok("dev: chosen case",await ev(`judToday().some(x=>x.k==="homeInvasion")`));await p.locator("#devcase").scrollIntoViewIfNeeded();await p.waitForTimeout(200);await shot("dev console");
await ev(`(()=>{const d=judD();for(let i=0;i<60&&!d.log.find(e=>e.v==="G"||e.v==="L");i++){d.docket.push(judCase(1));judAuto()}})()`);
for(const k of["appeal","truth"]){await dev("judge|back|"+k);await fits("dev "+k);await p.click('#mdl [data-a="okmodal"]')}
await dev("judge|board");await fits("dev board");await okay();
await ev(`dev.open=true;renderDev()`);await devopen(p,"#devtest");await p.selectOption("#devtest","1");await p.click('#dev [data-x="judge|test"]');await fits("dev test");ok("dev: test of character",await ev(`S.pending?.kind==="judp"`));await ev(`S.pending=null;0`);
await dev("judge|seat|1");await dev("judge|term");await fits("dev term");await ev(`S.pending=null;fresh({age:10});show()`);await dev("judge|papers");ok("dev: too young says so",await ev(`!C().jud?.top&&/Jump to age/.test($("dev").textContent)`));
ok("no double full stop after p.m.",await ev(`judFill("Stopped at {TIME}. {D} left.",{TIME:"6:05 p.m.",D:"Ana"})==="Stopped at 6:05 p.m. Ana left."`));
ok("no page errors",errs.length===0,errs.slice(0,5));console.log(f?f+" FAILED":"ALL PASS");await b.close();process.exit(f?1:0)})().catch(e=>{console.error((e.stack||'').match(/judge\.js:\d+:\d+/)?.[0],e.message.slice(0,600));process.exit(1)});
