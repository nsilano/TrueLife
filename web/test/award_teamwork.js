// On-set relationships, successful rehearsals and independent preparation improve awards.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("Test","Actor","female",{country:"United States"});S.pending=null;S.pq=[];
const c=C();c.age=35;c.money=1e6;c.fameDev=100;c.actor={skill:100,renown:100,rep:100,credits:[],film:{title:"Test",role:"Lead",part:"River",genre:"Drama",studio:"Studio",year:35,rate:1000,cut:0,score:100,pop:100,script:100,perf:100,fame:100,budget:1e6,share:0,cast:[]}};
const f=c.actor.film;ensureCast(f);const co=f.cast.filter(m=>!["Director","Producer"].includes(m.role));for(const m of co)person(m.id).close=50;
assert.equal(awardTeamwork(f,100,100),0);
const realRng=rnd;
rnd=()=>.99;assert(actorAction("contactDo:rehearse|"+co[0].id).ok);assert.equal(f.teamRehearsals||0,0);
rnd=()=>.01;
assert(actorAction("contact:rehearse|"+co[1].id).ask);assert.equal(f.teamRehearsals||0,0);
assert(actorAction("contactDo:rehearse|"+co[1].id).ok);assert.equal(f.teamRehearsals,1);
assert(awardTeamwork(f,100,100)>0);
assert(actorAction("practice").ok);assert(actorAction("develop").ok);assert.equal(f.awardPrep,2);
for(const m of co)person(m.id).close=100;
f.teamRehearsals=6;f.awardPrep=4;
assert.equal(awardTeamwork(f,100,100),1);
assert.equal(awardTeamwork({...f,teamRehearsals:99,awardPrep:99},100,100),1);
assert(awardTeamwork({...f,perf:80},100,100)<1);
assert(awardTeamwork(f,75,65)<1);
assert(awardTeamwork({...f,teamRehearsals:0},100,100)<1);
assert(awardTeamwork({...f,awardPrep:0},100,100)<1);
for(const m of co)person(m.id).close=50;assert(awardTeamwork(f,100,100)<1);
for(const m of co)person(m.id).close=100;
assert(Math.abs(awardNominationChance("mine",100,100,100,100,100,1)-.7285)<1e-9);
assert.equal(awardWinChance(awardBaseOdds("mine",100,100,100,100,100,1),"mine",0,true),.47);
assert(awardWinChance(44,"mine",10,true)<.47);
S=JSON.parse(JSON.stringify(S));const d=C(),saved=d.actor.film;d.age++;d.yr=newYear();assert.equal(awardTeamwork(saved,100,100),1);
rnd=()=>.70;const credit={title:saved.title,age:d.age,critical:100,audience:100};awardCheck(saved,false,credit);
assert.equal(S.pending.ctx.noms.find(x=>x.kind==="mine").odds,44);
S.pending=null;S.pq=[];awardCheck({...saved,cast:[],teamRehearsals:0,awardPrep:0},false,credit);assert.equal(S.pending,null);
rnd=realRng;
// On renewal the just-completed season's progress does not leak into a new season.
d.actor.film=null;d.actor.show={title:"Series",genre:"Drama",studio:"Studio",part:"River",role:"Lead",year:d.age-1,season:1,rate:1000,episodes:10,cut:0,pop:100,script:100,perf:100,cast:saved.cast,teamRehearsals:6,awardPrep:4};
S.pending=null;S.pq=[];S.rng=1;finishSeries();
assert(d.actor.show);assert.equal(d.actor.show.teamRehearsals,0);assert.equal(d.actor.show.awardPrep,0);
console.log("PASS successful rehearsals and preparation recorded, cast bond/production quality contribute, persistence across age-up reset, actual award odds, new season reset");
`,{assert,console});
