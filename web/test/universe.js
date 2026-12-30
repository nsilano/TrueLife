const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("Tyler","Brown","male",{country:"United States"});const c=C();c.age=30;S.pending=null;c.actor={skill:100,renown:90,rep:95,credits:Array.from({length:6},(_,i)=>({title:"Original "+i,role:"Lead",age:22+i,net:100000}))};
const a=c.actor;for(let i=0;i<100&&!a.universe;i++)universeOffer(a);assert(a.universe);assert.equal(S.pending.kind,"universe");choose(0);const u=a.universe;u.i=0;assert(u.star&&u.h==null&&u.long>=10&&u.long<=12);
projectLuck=()=>({pop:0,crit:0,why:""});onsetPrompt=()=>{};
assert(!actorAction("universeTest").ok);assert(!actorAction("universeContract").ask);assert(actorAction("universeHero").ask);assert(actorAction("universeHeroDo|0").ask);assert.equal(uHero(u)[0],"Vesper Quill");
assert(actorAction("universeSign|2").ask);const cash0=c.money,rnd0=rnd;rnd=()=>.001;assert(actorAction("universeTestDo").ok);rnd=rnd0;assert.equal(u.stage,"signed");assert.equal(u.total,u.long);assert.equal(c.money-cash0,2*universeRate(u));assert(universeExclusive(a));
assert(!actorAction("view|"+castingBoard("film")[0].key).ok);
assert(actorAction("universeBook").ask);assert(actorAction("universeBookDo").ok);S.pending=null;S.pq=[];assert(a.film.universe);assert(!actorAction("universeBookDo").ok);
const rate=a.film.rate; a.film.perf=100;a.film.pop=100;a.film.fame=100;a.film.script=100;c.age++;c.yr=newYear();S.pending=null;S.pq=[];finishFilm();assert.equal(u.n,1);assert.equal(u.history.length,1);assert(a.credits[0].universe);assert.equal(universeRate(u),Math.round(rate*1.18));assert.equal(a.film,null);
S.pending=null;S.pq=[];assert(actorAction("universeLeave").ask);assert(actorAction("universeLeaveDo").ok);assert.equal(u.stage,"left");assert(!universeExclusive(a));
console.log("PASS franchise offer, contract, exclusive slot, normal film settlement, raise, history and exit");
`,{assert,console});
