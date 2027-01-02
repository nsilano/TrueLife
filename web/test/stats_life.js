// Every stat shapes the life: links, event odds and weights, stat-only prompts and choices, the Me screen and the prompt buttons.
const fs=require("fs"),vm=require("vm"),assert=require("node:assert/strict");
const devopen=require("./devopen");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),engine=h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"));
vm.runInNewContext(engine+`
var ui={};const ALL=["health","mood","smarts","charm","fitness","stress","energy","karma"];
const put=(k,v)=>{const c=C();if(k==="fitness")c.fit=v;else if(k==="stress")c.stress=v;else if(k==="karma")c.karma=v;else c.st[k]=v};
const fresh=(age=30,o={})=>{newLife("Test","Person","female",{country:"United States"});S.pending=null;S.pq=[];const c=C();c.age=age;c.ed.stage=age<11?"elementary":age<14?"middle":age<18?"high":"finished";c.drvAsked=true;for(const k of ALL)put(k,STAT_MID[k]);for(const k in o)put(k,o[k]);return c};
// Every stat counts somewhere, an ordinary person is exactly average, and nothing runs away
for(const k of ALL)assert(Object.values(LINKS).filter(L=>L[1][k]).length>=2,k+" is linked to at least two parts of life");
let c=fresh();for(const id in LINKS)assert(Math.abs(pull(id))<1e-9,id);
for(const good of [0,100])for(const s in SECTORS){c=fresh(30);c.job={sector:s};for(const k of ALL)put(k,k==="stress"?100-good:good);for(const id in LINKS){const p=pull(id);assert(Number.isFinite(p)&&Math.abs(p)<=1&&(p>0)===((good===100)!==!!LINKS[id][2]),id+" "+p)}}
c=fresh(12,{charm:95});const a=pull("popular");put("smarts",95);const both=pull("popular");put("charm",50);const b=pull("popular");assert(both>a+b+.05,"good looks and brains together beat the two apart");
// School: liked kids are more popular, are approached more and have more friends
const school=(o,n=150)=>{let pop=0,fr=0,hi=0;for(let i=0;i<n;i++){const c=fresh(8,o),keep=()=>{for(const k in o)put(k,o[k])};schoolPeople();for(let y=0;y<9;y++){c.age++;c.ed.stage=c.age<11?"elementary":c.age<14?"middle":"high";keep();if(!C().ed.mates)schoolPeople();tickSchool();S.pending=null;yearMeet("school");if(S.pending){if(S.pending.type==="friend"){hi++;resolveMeet(S.pending,0)}S.pending=null}yPeople();NOTICES.length=0}pop+=schoolPop();fr+=ppl("friend").length}return{pop:pop/n,fr:fr/n,hi:hi/n}};
const star=school({charm:90,smarts:90}),mid=school({}),shy=school({charm:12,smarts:15});console.log("popularity, friends, approached:",JSON.stringify({star,mid,shy}));
assert(star.pop>mid.pop+12&&mid.pop>shy.pop+5);assert(star.fr>mid.fr&&mid.fr>shy.fr);
// Events: weights lean, odds move and stay sane
const ev=id=>EVENTS.find(e=>e.id===id);
fresh(10,{smarts:95});const w1=leanMul(ev("c_honor_roll"));put("smarts",10);assert(w1>1.5&&leanMul(ev("c_honor_roll"))<.5);
for(const e of EVENTS){for(const k in e.lean||{})assert(k in STAT_MID,e.id+" "+k);for(const x of e.choices||[]){if(x.stat)assert(x.stat in STAT_MID&&x.chance!=null,e.id);if(x.only)assert(x.requires?.minStats,e.id);for(const v of [0,50,100]){if(x.stat)put(x.stat,v);const o=choiceOdds(x);assert(o>=0&&o<=1,e.id)}}assert(!e.choices||e.choices.some(x=>!x.requires),e.id+" always leaves a way out")}
fresh(30,{charm:95});assert(choiceOdds(ev("p_karaoke").choices[0])>.8);assert.equal(choiceNote(ev("p_karaoke").choices[0]),"Your charm helps here");put("charm",10);assert(choiceOdds(ev("p_karaoke").choices[0])<.45);assert.equal(choiceNote(ev("p_karaoke").choices[0]),"Your charm hurts here");
// Choices only some people see, picked by their own number
fresh(30,{charm:40});present(ev("a_mugger"));assert.equal(S.pending.choices.length,3);fresh(30,{charm:90});present(ev("a_mugger"));assert.equal(S.pending.choices.length,4);assert.equal(S.pending.choices[3].note,"Thanks to your charm");
fresh(30,{smarts:90});present(ev("a_investment"));let m=C().money;choose(2);assert.equal(C().money,m);assert(/forty pages/.test(S.log.at(-1).e.at(-1)[0]));assert.equal(S.pending,null);
fresh(30,{smarts:40});present(ev("a_investment"));choose(2);assert(!/forty pages/.test(JSON.stringify(S.log)),"a hidden choice can't be picked");
// Each new prompt appears for the right person, and every answer works both ways
const real=rnd;for(const e of EVENTS.filter(e=>e.id.startsWith("sx_"))){const age=Math.max(e.minAge,Math.min(e.maxAge,Math.round((e.minAge+e.maxAge)/2)));
 const set=()=>{const c=fresh(age);c.money=1e5;const r=e.requires;for(const k in r.minStats||{})put(k,Math.min(100,r.minStats[k]+5));for(const k in r.maxStats||{})put(k,Math.max(0,r.maxStats[k]-5));if(r.hasJob){c.job={since:age,id:"cashier",titles:["Cashier","Head"],level:0,salary:3e4,perf:60,years:2,yal:1,sector:"retail",emp:"Shop"};teamOf()}if(r.hasCar)c.car={id:Object.keys(CARS)[0],value:9000,cond:70};c.people.push(mkPerson("friend","male",age,null,60));if(r.hasPartner)c.people.push(mkPerson("partner","male",age,null,60));return c};
 set();assert(eligible(e),e.id+" shows up for them");for(const k in {...e.requires.minStats,...e.requires.maxStats})put(k,STAT_MID[k]);assert(!eligible(e),e.id+" stays away from an ordinary person");
 for(let i=0;i<e.choices.length;i++)for(const roll of [0,.999]){set();rnd=real;present(e);rnd=()=>roll;try{choose(i)}finally{rnd=real}const t=JSON.stringify(S.log.at(-1).e.at(-1)||"");assert(t.length>12&&!/[{]\\w+[}]|undefined|NaN/.test(t),e.id+" "+t)}}
// Children take after their parents
let sm=0;for(let i=0;i<300;i++){const c=fresh();c.iq=95;c.looks=95;const q=mkPerson("spouse","male",30,null,80);q.smarts=q.looks=95;c.people.push(q);birth(c,"x",false);const k=ppl("child")[0];sm+=k.smarts}assert(sm/300>70);
// The Me screen says the same thing the game does
for(const v of [0,50,100])for(const k of ["health","mood","smarts","charm","fitness","stress","karma"]){fresh(30,{[k]:v});assert(statDoes(k).length>=2,k);for(const [l,t,g] of statDoes(k))assert(v!==100||k==="stress"?g<=0||v!==100:g>=0,k+l+t)}
console.log("PASS every stat shapes the life (engine)");
`,{assert,console,Math,JSON,setTimeout});
const {chromium}=require("playwright");(async()=>{const b=await chromium.launch();try{const dir=process.env.SHOT_DIR||"/tmp",path=dir+"/stats_life.html",i=h.lastIndexOf("}");fs.writeFileSync(path,h.slice(0,i)+";window.EV=s=>eval(s);"+h.slice(i));
 const p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:2,reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+path);await p.click('[data-a="born"]');const ev=s=>p.evaluate(s=>EV(s),s);
 await ev(`(()=>{const c=C();c.age=30;c.ed.stage="finished";c.st.charm=92;c.st.smarts=90;c.karma=20;c.fit=80;c.money=9000;S.pending=null;ui.modal=null;ui.mq=[];ui.stack=[{id:"me"}];renderMain()})()`);
 for(const k of ["charm","karma"]){await p.click(`[data-a="why"][data-x="${k}"]`);await p.waitForTimeout(150);const t=await p.innerText(".why");assert(/What it does for you now/i.test(t)&&/Making friends/.test(t),t);await p.locator(".why").scrollIntoViewIfNeeded();await p.screenshot({path:dir+"/stats_me_"+k+".png"})}
 for(const id of (await ev(`JSON.stringify(EVENTS.filter(e=>e.id.startsWith("sx_")||(e.choices||[]).some(x=>x.only)).map(e=>e.id))`).then(JSON.parse))){
  await ev(`(()=>{const c=C(),e=EVENTS.find(x=>x.id==="${id}");ui.stack=[];ui.modal=null;S.pending=null;for(const k in e.requires?.minStats||{})0;c.st.charm=c.st.smarts=c.fit=95;if(!ppl("friend").length)c.people.push(mkPerson("friend","male",30,null,60));if(!partner())c.people.push(mkPerson("partner","male",30,null,60));if(!c.job){c.job={since:30,id:"cashier",titles:["Cashier","Head"],level:0,salary:3e4,perf:60,years:2,yal:1,sector:"retail",emp:"Shop"};teamOf()}c.car=c.car||{id:Object.keys(CARS)[0],value:9000,cond:70};present(e);renderMain()})()`);
  await p.waitForTimeout(60);const o=await p.evaluate(()=>{const m=document.getElementById("mdl"),r=m.getBoundingClientRect(),w=document.getElementById("modal");return{t:r.top,b:r.bottom,s:w.scrollHeight-w.clientHeight}});assert(o.t>=0&&o.b<=667&&o.s<=1,id+JSON.stringify(o));if(["a_mugger","sx_president","sx_river"].includes(id))await p.screenshot({path:dir+"/stats_"+id+".png"});
  if(id==="a_mugger"){await p.click('#mdl [data-a="choose"][data-x="3"]');await p.waitForTimeout(60);assert(/kept your voice level|not in the mood to chat/.test(await ev("JSON.stringify(S.log)")))}}
 // Developer console: every shortcut is tapped, held stats stay put, and every prompt in the list opens at 8 and at 40 or says why not
 await ev(`(()=>{newLife("Test","Person","female",{country:"United States"});C().age=40;C().ed.stage="finished";C().money=5000;S.pending=null;ui.modal=null;ui.stack=[];renderMain()})()`);await p.click("#devtab");
 const tap=async x=>{await devopen(p,`#dev [data-x="${x}"]`);await p.click(`#dev [data-a="dev"][data-x="${x}"]`)},st=k=>ev(`statNow("${k}")`);
 for(const k of ["health","mood","smarts","charm","fitness","energy","stress","karma"]){await tap("stat|"+k+":lo");assert(await st(k)<=20,k);await tap("stat|"+k+":mid");assert(Math.abs(await ev(`edge("${k}")`))<.05,k);await tap("stat|"+k+":hi");assert.equal(await st(k),95)}
 await tap("crowd");assert(/school or have a job/.test(await p.innerText("#dev")));await tap("stat|all:mid");await tap("statev|fit");assert(/No stat prompt fits/.test(await p.innerText("#dev")));
 await tap("stat|all:hi");await tap("stat|stress:lo");await tap("hold");await p.locator(".dvs3").first().scrollIntoViewIfNeeded();await p.waitForTimeout(300);await p.screenshot({path:dir+"/stats_dev.png"});
 // holding stats does not stop a random death, so a year that ends in one is lived again
 for(let i=0;i<5;i++){await ev("S.pending=null,S.pq=[],ageUp(),S.pending=null,S.pq=[],NOTICES.length=0");if(!await ev("C().alive")){await ev("(()=>{C().alive=true;for(const k in C().statDev)devPut(k,C().statDev[k])})(),0");i--}}assert.deepEqual([await st("charm"),await st("karma"),await st("energy"),await st("stress")],[95,95,95,10]);await ev("renderDev()");await tap("hold");assert(!(await ev("!!C().statDev")));
 await tap("statev|fit");assert.equal(await ev("S.pending.kind"),"event");assert(!await p.evaluate(()=>document.getElementById("dev").classList.contains("on")));await ev("S.pending=null,renderMain()");
 const ids=await p.$$eval("#devstatev option",o=>o.map(x=>x.value));assert(ids.length>=46);
 for(const age of [8,40])for(const id of ids){await ev(`(()=>{newLife("Test","Person","female",{country:"United States"});const c=C();c.age=${age};c.ed.stage=${age}<18?"elementary":"finished";S.pending=null;ui.modal=null;ui.stack=[];dev.open=true;renderMain();renderDev()})()`);await devopen(p,"#devstatev");await p.selectOption("#devstatev",id);await p.click('#dev [data-x="statev"]');
  const got=await ev("S.pending?.id||''"),note=await p.innerText("#dev");if(age===40)assert.equal(got,id,note.slice(0,120));else assert(got===id||/needs you to be 18/.test(note),id);
  if(got){const n=await ev("S.pending.choices.length"),full=await ev(`EVENTS.find(e=>e.id==="${id}").choices.length`);assert.equal(n,full,id+" shows its stat-only choice");await p.locator('#mdl [data-a="choose"]:enabled').first().click()}}
 assert.deepEqual(errs,[]);console.log("PASS every stat shapes the life (screens and developer console)")}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
