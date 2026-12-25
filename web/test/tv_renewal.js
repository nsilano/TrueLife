// Renewal uses reception plus a late-season taper and independent network cancellations.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
projectLuck=()=>({pop:0,crit:0,why:""});onsetPrompt=()=>{};
const chance=(s,q)=>seriesRenewalChance(s,q,q,q);
assert.equal(chance(1,100),.95);assert.equal(chance(9,100),.95);
assert(Math.abs(chance(10,100)-.95*.95)<1e-10);
for(let s=10;s<=50;s++){assert(chance(s,100)<chance(s-1,100));assert(chance(s,90)>chance(s,40));assert(chance(s,90)>0)}
assert(seriesRenewalChance(9,80,80,90)>seriesRenewalChance(9,80,80,20));
function settle(season,quality,seed){
 newLife("Test","Actor","female",{country:"United States"});S.pending=null;S.pq=[];
 const c=C();c.age=35;c.money=1000;c.actor={skill:quality,renown:0,credits:[],rep:60,show:{title:"Test series",genre:"Drama",studio:"Studio",part:"River",role:"Lead",year:34,season,rate:1000,episodes:10,cut:10,pop:quality,script:quality,perf:quality,cast:[]}};
 NOTICES.length=0;S.rng=seed;finishSeries();
 assert.equal(c.money,10000);assert.equal(c.actor.credits[0].season,season);
 const notice=NOTICES.find(n=>["Next season confirmed","Series cancelled"].includes(n.title));
 assert.equal(c.actor.credits[0].renewed,!!c.actor.show);
 if(c.actor.show)assert.equal(c.actor.show.season,season+1);
 const settled=c.money;finishSeries();assert.equal(c.money,settled);
 return {renewed:!!c.actor.show,body:notice.body};
}
assert(settle(9,100,1).renewed);assert(!settle(9,0,1).renewed);
assert(!settle(25,100,1).renewed);assert(settle(25,100,910).renewed);
const external=settle(1,100,0);assert(!external.renewed);assert(external.body.includes("outside your control"));
assert(!settle(9,0,7).body.includes("outside your control"));
// Independent 15% roll and the conditional lifetime distribution, 100k seeded synthetic shows.
S.rng=123456;let externalN=0,long=0;
for(let i=0;i<100000;i++){
 let s=1;
 for(;s<=100;s++){const quality=ch(chance(s,100)),outside=ch(.15);if(s===1&&outside)externalN++;if(!quality||outside)break}
 if(s>20)long++;
}
assert(externalN>14500&&externalN<15500);assert(long>0&&long<200);
console.log("PASS renewal reception, years 1–9 unchanged by age, post-9 taper, external cancellation, no hard cap, settled pay; 100k perfect-show simulation: "+externalN+" external first-season cancellations, "+long+" reached season 21");
`,{assert,console});
