// Nic's actor-path decisions: stat demands, risk, fresh lists, contacts, local pay, flops, set events, one awards season, long franchise contracts.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
(()=>{const calm=()=>{S.pending=null;S.pq=[];S.verdict=null};
function star(age=30,o={}){newLife("Test","Actor","female",{country:"United States"});calm();S.rng=77;const c=C();c.age=age;c.yr=newYear();c.money=1e6;c.karma=60;c.fit=70;c.stress=20;Object.assign(c.st,{health:80,mood:70,smarts:60,charm:60,energy:90});
 c.actor={skill:80,renown:60,rep:70,agent:null,credits:Array.from({length:6},(_,i)=>({title:"Old "+i,role:"Lead",age:age-1-i%3,net:1e5,rate:1e5,perf:80,genre:"Drama",studio:"X",part:"A B",tx:1})),...o};c.fameDev=60;return c}
const luck0=projectLuck,onset0=onsetPrompt,rnd0=rnd,quiet=()=>{projectLuck=()=>({pop:0,crit:0,why:""});onsetPrompt=()=>{}},loud=()=>{projectLuck=luck0;onsetPrompt=onset0};
let c=star(),a=c.actor,r;
// ---- every bar moves the odds
const part=()=>castingBoard("film").find(x=>x.tier===2&&x.genre!=="Action"),base=()=>castingOdds(a,part()).fit,b0=base();
for(const [k,bad] of [["karma",0],["stress",100]]){const v=c[k];c[k]=bad;assert(base()<b0,k);c[k]=v}
for(const [k,bad] of [["health",10],["mood",10],["smarts",0],["charm",0],["energy",5]]){const v=c.st[k];c.st[k]=bad;assert(base()<b0,k);c.st[k]=v}
c.karma=0;assert(castDrags().includes("karma"));assert(actorAction("view|"+part().key).ask.desc?.includes("karma")||JSON.stringify(actorAction("view|"+part().key).ask).includes("Holding you back: karma"));c.karma=60;
// ---- parts ask for something
const want=(genre,job="a guest")=>castNeed({genre,job,tier:3,budget:1e6})[0];
assert.equal(want("Romance"),"charm");assert.equal(want("Action"),"fit");assert.equal(want("Mystery"),"smarts");assert.equal(want("Comedy","a lawyer"),"smarts");assert.equal(want("Drama","a boxing coach"),"fit");assert.equal(castNeed({genre:"Action",job:"x",tier:2,voice:true,budget:1})[0],"charm");
const act=castingBoard("film").concat(...[31,32,33].map(n=>{c.age=n;return castingBoard("film")})).find(x=>castNeed(x)[0]==="fit"&&x.tier>1);c.age=30;c.fit=100;const hi=castingOdds(a,act).fit;c.fit=0;assert(castingOdds(a,act).fit<hi-15);c.fit=70;
// ---- fresh lists every year
for(const kind of ["film","tv","voice"])for(let y=20;y<60;y++){c.age=y;const now=castingBoard(kind).map(x=>x.title);c.age=y+1;const next=castingBoard(kind).map(x=>x.title);assert(!next.some(t=>now.includes(t)),kind+" "+y)}
c.age=30;a.fr=[{id:"q",kind:"sequel",title:"Past 2",root:"Past",ln:"x",n:2,part:"Al",role:"Lead",genre:"Drama",studio:"S",tv:false,score:85,script:80,exp:30,rate:1000,budget:1e6,eps:1,cast:[]}];assert.equal(franchiseRows("film").length,1);c.age=31;actorYear();assert(!a.fr.some(x=>x.id==="q"));
// ---- age brackets
c=star(30);a=c.actor;const leads=age=>{let n=0;for(let y=age;y<age+8;y++){c.age=y;n+=castingBoard("film").filter(x=>x.role==="Lead").length}return n};const young=leads(25),parent=leads(45),old=leads(65);assert(young>parent&&parent>old&&old>0,[young,parent,old].join());
c.age=65;assert(Array.from({length:6},(_,i)=>(c.age=65+i,castingBoard("film"))).flat().some(x=>CASTING.ages[3][3].includes(x.job)));
// ---- safe or risky
c=star();a=c.actor;const row=castingBoard("film").find(x=>x.tier===2),n0=()=>{c.yr=newYear();calm();c.actor.film=null};
assert(actorAction("view|"+row.key).ask.buttons.some(b=>b[1]==="readRisk|"+row.key));
const tryRead=op=>{let n=0;S.rng=5;for(let i=0;i<1500;i++){n0();actorAction(op+"|"+row.key);if(yrCount("offer"+row.key))n++}return n/1500};const safe=tryRead("read"),risk=tryRead("readRisk");assert(Math.abs(safe-risk)>.002&&safe>0&&risk>0);
assert(riskOdds({skill:100})>riskOdds({skill:0}));
// ---- pay follows the country
const payIn=k=>{c.country=k;c.yr=newYear();const x=castingBoard("film").find(x=>x.tier===2);return x.rate};const names=Object.keys(COUNTRY_INFO||{}).length?Object.keys(COUNTRY_INFO):[];c.country="United States";const us=px(1000),usPay=payIn("United States");let checked=0;for(const k of names){c.country=k;const p=px(1000);if(Math.abs(p-us)<100)continue;const q=payIn(k);assert(p>us?q>usPay:q<usPay,k+" "+p+" "+q+" "+usPay);checked++}assert(checked>5);c.country="United States";
// ---- contacts are your choice
c=star();a=c.actor;const m=mkPerson("cast",null,30,null,80);m.actorContact=true;c.people=[m];assert(actorAction("keep|"+m.id).ok);assert(m.kept);for(let i=0;i<5;i++){c.age++;m.alive=true;yPeople()}assert(c.people.includes(m)||!m.alive);m.alive=true;if(!c.people.includes(m))c.people.push(m);actorAction("keep|"+m.id);assert(!m.kept);yPeople();c.age++;yPeople();assert(!c.people.includes(m));
// ---- flops happen to anyone, never to most films, and never forever
c=star();a=c.actor;S.rng=11;let flops=0,N=6000;for(let i=0;i<N;i++){a.cold=0;a.film={title:"F",role:"Lead",part:"x",genre:"Drama",studio:"s",year:c.age-1,rate:1e5,cut:0,score:85,script:85,perf:100,cast:[{role:"Director",bond:60}],pop:85,fame:80,budget:3e7,share:0};a.credits=[];c.people=[];calm();finishFilm();if(a.credits[0].flop)flops++}
assert(flops/N>.05&&flops/N<.25,"flops "+flops/N);assert(flopChance({cold:3},85,100)<flopChance({cold:0},85,100)/3);
a.cold=3;assert(coldPay(a)<1&&coldPay({cold:20})>=.55);const cold=actorRatePercent();a.cold=0;assert(cold<actorRatePercent());
// ---- fame fades, publicity is capped
c=star();c.fameDev=null;c.actor.renown=20;c.actor.credits=[];c.fameRep=60;for(let i=0;i<40;i++)fameFade();assert.equal(c.fameRep,0);S.rng=3;for(let i=0;i<400;i++)publicFameChange(20);assert(fame()<=fameBase()+25);
// ---- set events fit the project
c=star();a=c.actor;for(const g of ["Action","Romance","Horror","Comedy"]){for(let i=0;i<40;i++){a.onset=[];a.onsetAge=null;calm();c.st.health=100;c.st.mood=80;a.film={title:"F",role:"Lead",part:"x",genre:g,studio:"s",year:c.age,rate:1,cut:0,score:50,script:50,perf:50,cast:[],pop:50,fame:50,budget:1e6,share:0};onsetPrompt(a.film,"film");const p=S.pending,e=CASTING.onset.find(x=>x.id===p.ctx.ev);assert(e.g.includes(g)||e.g.includes("any"),g+" "+e.id);assert(!p.text.includes("{"));choose(i%3);assert(a.film.perf>=0&&a.film.perf<=100)}}
calm();onsetPrompt(a.film,"film");assert(!S.pending,"at most one every three years");
for(const e of CASTING.onset){assert.equal(e.c.length,3,e.id);for(const o of e.c)assert(o[2]>=100||o[5]&&o[6],e.id+" "+o[0])}
// ---- one awards season a year, with a rival
c=star();a=c.actor;a.noms=[{cat:"Best Lead Performance",kind:"mine",odds:40,t:"One",tv:false},{cat:"Best Lead Performance in a Series",kind:"mine",odds:40,t:"Two",tv:true}];a.credits.unshift({title:"One",role:"Lead",age:c.age,net:1},{title:"Two",role:"Lead",age:c.age,net:1});awardSeason();assert.equal(S.pending.kind,"award");assert(!S.pq?.length);assert(S.pending.text.includes(a.rival.name));assert.equal(S.pending.rows.length,2);choose(1);assert.equal(a.awards.length,2);assert(!a.noms);calm();
{const s={title:"Ref",role:"Lead",perf:100,season:3,cast:[]},cr={title:"Ref",role:"Lead",age:c.age,season:3,critical:95,impact:95,retention:60,perf:100,net:1};a.credits.unshift(cr);const o=awardNominationChance;awardNominationChance=()=>1;awardCheck(s,true,cr);awardNominationChance=o;awardSeason();const x=S.pending.ctx;assert.equal(x.season,3);assert.equal(creditPop(x,4),4);assert.equal(cr.retention,64);calm()}
{const mk=()=>{a.film=a.show=null;a.rep=70;c.yr=newYear();c.money=0;a.universe={i:0,h:0,stage:"signed",n:0,n0:0,total:12,rate:1e6,raise:.18,share:1,exclusive:true,pop:60,fans:0,last:c.age,signed:c.age,due:c.age,bonus:1200000,deal:2,talk:0,history:[]};calm();return a.universe},age=c.age;
let u=mk();c.age++;universeMiss(a);assert.equal(c.money,-100000);assert.equal(a.rep,64);assert.equal(u.stage,"signed");c.age++;universeMiss(a);assert.equal(c.money,-1200000);assert.equal(u.stage,"recast");
u=mk();c.invest=5e6;assert(actorAction("universeLeaveDo").ok);assert.equal(c.money,-1200000);c.invest=0;
u=mk();assert(actorAction("universeBookDo").ok);calm();c.age++;c.yr=newYear();actorIndustryEvent("cancel",false);assert(!a.film);universeMiss(a);assert.equal(u.n,0);assert.equal(u.pop,60);
u=mk();assert(actorAction("universeBookDo").ok);calm();assert(actorAction("leave").ok);assert.equal(a.film,null);assert.equal(c.money,-1200000);assert.equal(u.stage,"left");
u=mk();actorArrestFallout(true);assert.equal(u.stage,"recast");assert.equal(c.money,-1200000);delete a.crimeAge;
u=mk();u.leaks=2;u.rate=0;for(let i=0;i<80&&u.stage==="signed";i++)spoilerResolve({t:"x"},0);assert.equal(u.stage,"recast");assert.equal(c.money,-1200000);
{const lead=castingBoard("film").find(x=>x.tier===3)||{tier:3},hit={title:"H",role:"Lead",age:20,net:1,box:300,budget:100},was=a.credits,f=c.fameDev;c.fameDev=95;a.credits=Array.from({length:15},()=>({...hit,box:100}));assert.equal(filmShareOdds(a,lead,10),0);a.credits=Array.from({length:15},()=>hit);a.rep=90;assert(filmShareOdds(a,lead,10)>0);assert(filmShareOdds(a,lead,5)>filmShareOdds(a,lead,10));c.fameDev=85;assert.equal(filmShareOdds(a,lead,10),0);c.fameDev=f;a.credits=was}
c.age=age;c.money=1e6;a.rep=70;delete a.universe;c.yr=newYear();calm()}
const rv=a.rival.name;for(let i=0;i<30;i++){c.age++;a.noms=[{cat:"Best Lead Performance",kind:"mine",odds:40,t:"One",tv:false}];awardSeason();calm()}assert.equal(a.rival.name,rv);
// ---- dying mid-production pays half either way
for(const k of ["film","show"]){c=star();const m0=c.money;c.actor[k]={title:"T",rate:1000,episodes:10,cut:10};die("old age");assert.equal(c.money-m0,k==="film"?450:4500)}
// ---- long franchise contracts
quiet();
assert(new Set(UNIVERSES.map(d=>d.kind)).size>=9);assert(UNIVERSES.filter(d=>d.kind==="Superhero").length<=UNIVERSES.length/3);
for(const d of UNIVERSES){assert.equal(d.heroes.length,3);for(const x of d.heroes)assert(STAT_NAME[x[2]]);if(!d.tv){assert.equal(d.films.length,12,d.world);assert.equal(new Set(d.films).size,12)}}
{const seen={};S.rng=1;for(let i=0;i<4000;i++){c=star();S.rng=i*7919;delete c.actor.universe;universeOffer(c.actor);const u=c.actor.universe;if(u)seen[UNIVERSES[u.i].kind]=(seen[UNIVERSES[u.i].kind]||0)+1}const t=Object.values(seen).reduce((x,y)=>x+y,0);assert(t>100);assert(seen.Superhero<t*.3,JSON.stringify(seen));assert(Object.keys(seen).length>=9)}
function sign(i,k,long=12){c=star(28,{renown:85});a=c.actor;a.universe={i,h:null,star:true,open:false,stage:"offered",n:0,total:0,long,rate:1e6,share:1,exclusive:false,pop:70,fans:0,last:c.age,history:[]};actorAction("universeHeroDo|1");assert(actorAction("universeContract").ask);assert(actorAction("universeSign|"+k).ask);rnd=()=>.001;actorAction("universeTestDo");rnd=rnd0;assert.equal(a.universe.stage,"signed");return a.universe}
const year=(perf=95)=>{const w=uWork(a);if(w){w.perf=perf;w.script=95;w.pop=90;w.fame=90}c.age++;c.yr=newYear();calm();finishFilm();finishSeries();const p=[S.pending,...(S.pq||[])];calm();return p};
for(const i of [0,3,4,6]){const u=sign(i,2),d=UNIVERSES[i];assert.equal(u.total,12);assert(u.bonus>0);assert(universeExclusive(a,!!d.tv)&&!universeExclusive(a,!d.tv));const fees=[],arcs=[];
 for(let k=0;k<12;k++){assert.equal(universeFinale(u),k===11);arcs.push(universeArc(u)[0]);const q=actorAction("universeBook").ask;assert.equal(q.buttons.some(b=>b[1]==="universeBookDo|die"),k===11);fees.push(universeRate(u));assert(actorAction("universeBookDo|die").ok);calm();assert(!actorAction("universeBookDo").ok);year()}
 assert(u.dead&&u.stage==="completed",d.world);assert.equal(u.history.length,12);assert(fees[11]>fees[0]*6);assert.equal(arcs[0],"Origin");assert(arcs.includes("At their peak"));assert.equal(arcs[11],"Farewell");assert.equal(a.credits.filter(x=>x.universe).length,12);assert(actorCareerFacts().find(x=>x[0]==="Franchise run")[1].includes("died a hero"));
 c.age=50;for(let k=0;k<400&&a.universe===u;k++){a.film=null;c.yr=newYear();calm();universeOffer(a)}assert(a.universe!==u&&a.universe.i!==i&&a.sagas.length===1)}
// passing the mantle leaves the door open
{const u=sign(1,2,10);u.n=9;u.history=Array(9).fill("x");actorAction("universeBookDo|pass");calm();year();assert(!u.dead&&u.stage==="completed")}
// talks: every third film, one ask, no yearly exploit
{const u=sign(2,1);assert(!universeCanHold(a));let asks=0;for(let k=0;k<6;k++){for(let t=0;t<5;t++)if(universeCanHold(a)){asks++;rnd=()=>.001;assert(actorAction("universeHoldout").ask);assert(actorAction("universeHoldoutDo|0").ok);rnd=rnd0}actorAction("universeBookDo");calm();year()}assert.equal(asks,1);assert.equal(u.stage,"completed")}
{const u=sign(2,1);u.history=["a","b","c"];u.n=3;rnd=()=>.999;const fee=universeRate(u);actorAction("universeHoldoutDo|1");rnd=rnd0;assert.equal(universeRate(u),fee);assert(!universeCanHold(a));for(let y=0;y<9;y++){c.age++;assert(!universeCanHold(a))}}
// leaving: bonus back before seven years, free after
{const u=sign(0,2),m0=c.money,s0=actRep(a);actorAction("universeLeaveDo");assert.equal(c.money,m0-u.bonus);assert.equal(actRep(a),s0-12);const w=sign(0,2),m1=c.money,s1=actRep(a);c.age+=7;actorAction("universeLeaveDo");assert.equal(c.money,m1);assert.equal(actRep(a),s1)}
// two weak films end it, one doesn't; an ignored offer lapses; skipping a year costs you the film
{const u=sign(0,1);for(let k=0;k<2;k++){actorAction("universeBookDo");calm();const w=uWork(a);w.score=w.pop=0;w.script=0;w.fame=0;w.perf=0;c.age++;c.yr=newYear();finishFilm();calm();if(!k)assert.equal(u.stage,"signed")}assert.equal(u.stage,"recast")}
{c=star();a=c.actor;a.universe={i:0,h:0,stage:"offered",n:0,total:0,long:12,rate:1e6,share:1,pop:50,fans:0,last:c.age,history:[]};c.age++;universeMiss(a);assert.equal(a.universe.stage,"declined");const u=sign(0,0);c.age+=2;universeMiss(a);assert.equal(u.n,1);assert.equal(u.history.length,0)}
// open call for unknowns
{let u;for(let s=0;s<4000&&!u;s++){c=star(22,{skill:50,renown:0,credits:[{title:"x",role:"Supporting",age:21,net:1}]});c.fameDev=5;S.rng=s*7919;universeOffer(c.actor);u=c.actor.universe}assert(u.open&&u.h!=null&&!u.star);assert(S.pending.text.includes("unknowns"));assert(u.rate<=px(150000));assert(!S.pending.rows.some(x=>x[1]===UNIVERSES[u.i].kind))}
// spoilers: three answers, the studio gets angrier each time
{let u=sign(0,2),seen=new Set(),got=0;for(let k=0;k<200;k++){c.age=30+k%3;u.spoilAge=null;calm();spoilerPrompt(a);if(S.pending){got++;seen.add(S.pending.title);assert.equal(S.pending.choices.length,3);assert(!S.pending.text.includes("{"));choose(1);assert(!u.leaks)}}assert(got>50&&seen.size===CASTING.spoilers.length);
 const ask=i=>{calm();u.spoilAge=null;while(!S.pending)spoilerPrompt(a);const p=S.pending;choose(i);return p};u=sign(0,2);let s=actRep(a),m=c.money;ask(0);assert.equal(actRep(a),s-8);assert.equal(c.money,m);assert.equal(u.leaks,1);assert(ask(0).text.includes("minder"));assert(c.money<m);rnd=()=>.001;const p3=ask(0);rnd=rnd0;assert(p3.text.includes("one more leak"));assert.equal(u.stage,"recast");calm();for(let k=0;k<50;k++)spoilerPrompt(a);assert(!S.pending);
 u=sign(0,2);rnd=()=>.001;ask(2);assert(!u.leaks);rnd=()=>.3;calm();u.spoilAge=null;spoilerPrompt(a);rnd=()=>.999;choose(2);rnd=rnd0;assert.equal(u.leaks,1);assert(!stalePrompt({kind:"link",ctx:{id:"spoil"}}));u.stage="left";assert(stalePrompt({kind:"link",ctx:{id:"spoil"}}))}
// every spoiler prompt in every franchise, for every lead, answer and number of earlier leaks, between films and while filming
{let n=0,won=0,want=0,tries=0,outs=0;const bad=/[{}]|undefined|NaN|the The|object Object/;for(let i=0;i<UNIVERSES.length;i++)for(let h=0;h<3;h++)for(let k=0;k<CASTING.spoilers.length;k++)for(let pick3=0;pick3<3;pick3++)for(let leaks=0;leaks<4;leaks++){
 const at=(i+h*5+k*7+pick3+leaks)%12,tv=!!UNIVERSES[i].tv,filming=(k+leaks)%4===0,u=sign(i,0);Object.assign(u,{h,n:at,total:12,leaks,bonus:leaks%2?1200000:0,n0:0,signed:c.age,spoils:CASTING.spoilers.map((_,x)=>x).filter(x=>x!==k),spoilAge:null});c.st.charm=(n*37)%101;c.money=5e6;a.rep=70;u.pop=50;a.film=a.show=null;
 if(filming){const w={title:universeTitle(u),universe:true,part:uHero(u)[0],role:"Lead",cast:[],perf:50,pop:50,score:50};if(tv)a.show={...w,season:at+1};else a.film=w}
 calm();while(!S.pending)spoilerPrompt(a);const p=S.pending,title=universeTitle(u)+(tv?" season "+(at+1):"");assert.equal(p.title,CASTING.spoilers[k][0]);assert(!bad.test([p.title,p.text,...p.rows.flat()].join(" ")),p.text);assert(p.text.includes(title)||p.text.includes(uHero(u)[0]),p.text);assert(!tv||!p.text.replace("filming","").includes("film"),p.text);
 assert.equal(p.text.includes("one more leak"),leaks>=2);assert.equal(p.text.includes("minder"),leaks===1);const odds=danceOdds(),rate=universeRate(u),owed=uOwed(u),cash=c.money,log=S.log?.length;choose(pick3);n++;const v=S.verdict;assert(v&&v.rows.length&&!bad.test([v.kicker,v.title,...v.rows.flat()].join(" ")),JSON.stringify(v));
 const leaked=(u.leaks||0)-leaks,rep=actRep(a);if(pick3===0)assert.equal(leaked,1);if(pick3===1)assert.equal(leaked,0);if(pick3===2){tries++;want+=odds/100;won+=!leaked}
 if(!leaked){assert.equal(c.money,cash);assert.equal(rep,70+(pick3===1?2:1));assert.equal(u.stage,"signed");assert.equal(uFilming(a),filming)}
 else{assert.equal(rep,pick3?66:62);assert.equal(u.pop,pick3?54:58);if(u.stage==="recast"){outs++;assert(u.leaks>=3);assert.equal(c.money,cash-owed);assert(!uFilming(a),"still filming after being replaced")}else{assert.equal(uFilming(a),filming);assert.equal(c.money,cash-(u.leaks>=2?Math.round(rate*.1):0))}}}
 assert(n===UNIVERSES.length*360&&outs>200,n+" "+outs);assert(Math.abs(won-want)/tries<.04,"dodge odds are not what the button says")}
// the whole contract with one habit: silence keeps the part, spoiling usually loses it
{const life=(ans,lives)=>{let kept=0,asked=0;for(let k=0;k<lives;k++){const u=sign(k%UNIVERSES.length,0);S.rng=k*7919+1;u.total=12;for(let y=0;y<12&&u.stage==="signed";y++){c.age++;calm();a.rep=70;u.due=c.age;spoilerPrompt(a);if(S.pending){asked++;choose(ans)}u.n=Math.min(11,u.n+1)}kept+=u.stage==="signed"}return[kept/lives,asked/lives]},[q,qa]=life(1,300),[l]=life(0,300);assert.equal(q,1);assert(qa>2&&qa<6,qa);assert(l<.9&&l>.2,l)}
// a franchise and a company you run yourself: stress up and performance down, unless someone else runs it
{globalThis.ui={stack:[]};const u=sign(0,2);const T=()=>factors().T.stress,drive=()=>bizDrive(c.biz).find(x=>x[0]==="Franchise schedule")?.[1];c.biz=null;bizAction("foundDo|coffee");assert(c.biz||(c.money=1e8,bizAction("foundDo|coffee"),c.biz));const both=T();assert.equal(drive(),-8);assert(factors().F.stress.some(x=>x[0]==="Company and franchise at once"&&x[1]===15));
 u.stage="completed";assert.equal(T(),both-15);assert.equal(drive(),undefined);u.stage="signed";c.biz.run=1;c.biz.heir={name:"A B",ready:60,smarts:60};assert(!bothJobs());delete c.biz.run;
 const run=on=>{let t=0;for(let k=0;k<400;k++){u.stage=on?"signed":"completed";c.biz.perf=60;c.biz.capital=1e7;c.biz.seen={};calm();const b=c.biz;for(let y=0;y<4&&c.biz;y++){bizYear();calm()}t+=c.biz?.perf??0;c.biz=b}return t/400},off=run(false),on=run(true);assert(on<off-8,on+" vs "+off);
 u.stage="offered";u.total=0;u.n=0;delete u.deal;assert(actorAction("universeContract").ask.rows.some(x=>x[1].includes("Stress +15")));u.stage="signed";c.biz=null;assert(bizAction("found|coffee").ask.desc.includes("franchise contract"));c.biz=null}
// old saves keep their hero and 18% raise
{c=star();a=c.actor;a.universe={i:0,stage:"signed",exclusive:true,n:2,total:4,rate:1e6,share:3,pop:50,fans:0,last:30,history:["a","b"]};assert.equal(uHero(a.universe)[0],"Vesper Quill");assert.equal(universeRate(a.universe),Math.round(1e6*1.18**2));assert.equal(universeTitle(a.universe),"Vesper Quill: Folded Sky")}
loud();
console.log("PASS stats, demands, risk, fresh lists, brackets, local pay, contacts, flops ("+(flops/N*100).toFixed(1)+"% for a great actor), fame fade, set events, awards season, estate pay and franchise contracts")})();
`,{assert,console});
