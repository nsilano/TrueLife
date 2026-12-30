// Deterministic web engine regression for new Love actions, per-project limits and direct sequel offers.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
projectLuck=()=>({pop:0,crit:0,why:""});onsetPrompt=()=>{};
newLife("Taylor","Test","female",{country:"United States"});
const c=C();c.age=14;S.pending=null;c.money=2e6;S.rng=4;
assert(!loveSearch("app").ok);assert(loveSearch("date").ok);assert(S.pending.person.age>=13&&S.pending.person.age<=17);choose(4);
c.age=25;c.yr=newYear();assert(!loveSearch("celebrity").ok);assert(loveSearch("lgbt").ok);assert.equal(S.pending.person.g,c.g);choose(4);
c.fameDev=60;assert(loveSearch("celebrity").ok);assert(S.pending.person.actorFame>=30);choose(4);
for(let i=0;i<4;i++){assert(loveSearch("app").ok);choose(4)}assert(!loveSearch("date").ok);
c.yr=newYear();assert(loveSearch("casual").ok);choose(0);assert(!partner());c.yr=newYear();c.st.charm=100;c.st.mood=100;
let p;for(let i=0;i<6&&!p;i++){loveSearch("app");S.rng=4+i;choose(0);p=partner()}
assert(p);assert(!loveSearch("date").ok);p.close=90;p.g="male";
assert(personActions(p).includes("birthcontrol"));assert(!personActions(p).includes("vows"));
S.rng=4;assert(personForm("birthcontrol",p.id).ask);assert(personDo("birthcontrol",p.id,"on",{},{}).ok);assert(p.birthControl);
assert(!interact("baby",p.id).ok);c.yr=newYear();S.rng=4;personDo("birthcontrol",p.id,"off",{},{});assert(!p.birthControl);
p.rel="spouse";assert(personActions(p).includes("vows"));const bal=c.money;S.rng=4;
assert(personDo("vows",p.id,"go",{},{}).ok);assert.equal(c.money,bal-px(500));assert(!personDo("vows",p.id,"go",{},{}).ok);
c.yr=newYear();S.rng=4;assert(interact("baby",p.id).ok); // pregnancy chance tested separately
const kid=mkPerson("child","male",8,c.last,50);c.people.push(kid);const smart=kid.smarts;assert(personForm("parenttime",kid.id).ask);assert(personDo("parenttime",kid.id,"go",{},{}).ok);assert.equal(kid.smarts,clamp(smart+2));assert.equal(kid.close,59);assert(!personDo("parenttime",kid.id,"go",{},{}).ok);
assert(personDo("allowance",kid.id,"go",{},{}).ok);assert.equal(kid.close,64);assert(!personActions(kid).includes("intimacy"));
c.yr=newYear();S.pending=null;S.pq=[];c.actor={skill:80,renown:50,credits:[{title:"Past",role:"Lead",age:23,net:1000}],agent:null};
const a=c.actor, tv=castingBoard("tv")[0], film=castingBoard("film")[0];c.yr.uses["offer"+tv.key]=1;c.yr.uses["offer"+film.key]=1;
assert(actorAction("take|"+tv.key).ok);S.pending=null;S.pq=[];assert(actorAction("take|"+film.key).ok);
for(let i=0;i<3;i++)assert(actorAction("practice").ok);assert(!actorAction("practice").ok);assert(actorAction("develop").ok);assert(actorAction("promote").ok);
const showPerf=a.show.perf;actorAction("focus");assert.equal(activeProduction(),a.film);
for(let i=0;i<3;i++)assert(actorAction("practice").ok);assert(!actorAction("practice").ok);assert(actorAction("develop").ok);assert(actorAction("promote").ok);assert.equal(a.show.perf,showPerf);
assert.equal(yrCount("lines"),3);assert.equal(yrCount("linesFilm"),3);
a.film=null;c.yr=newYear();a.fr=[{id:"seq",kind:"sequel",title:"Past 2",root:"Past",ln:"x",n:2,part:"Alex",role:"Lead",genre:"Drama",studio:"S",tv:false,score:85,script:80,exp:c.age+3,rate:1000,budget:1000000,eps:1,cast:[]}];
S.pending=null;S.pq=[];actorYear();const offer=[S.pending,...S.pq].find(x=>x?.kind==="reboot");assert(offer);assert(a.fr[0].notified);resolveReboot(offer,1);assert.equal(a.fr.length,1);assert(castingBoard("film").some(x=>x.fr==="seq"));
S.pending=null;S.pq=[];actorYear();assert(![S.pending,...S.pq].some(p=>p?.kind==="reboot"));
console.log("PASS dating gates, partner/family actions, independent TV/film limits and direct sequel offer");
`,{assert,console});
