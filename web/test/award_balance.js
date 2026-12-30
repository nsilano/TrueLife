// Award quality affects both competitive nomination and winning, with no career cap.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("Test","Actor","female",{country:"United States"});const c=C();c.age=35;
c.actor={skill:100,renown:80,credits:[],rep:100,awards:[]};const a=c.actor;
const n=p=>awardNominationChance("mine",p,90,90,80);
const w=p=>awardWinChance(awardBaseOdds("mine",p,90,90,80),"mine",0,true);
assert(n(100)>n(90)&&n(90)>n(80)&&n(80)>n(68));assert(w(100)>w(90)&&w(90)>w(80)&&w(80)>w(68));
assert(awardNominationChance("mine",100,100,100,100)<.60);
assert.equal(awardWinChance(awardBaseOdds("mine",100,100,100,100),"mine",0,true),.38);
assert(awardNominationChance("show",100,100,100,100)<=.45);
assert(awardWinChance(100,"mine",0,true)<=.47); // also cap old saved pending nominations
assert(awardWinChance(35,"mine",3,true)<awardWinChance(35,"mine",2,true));
assert(awardWinChance(35,"mine",10,true)<awardWinChance(35,"mine",3,true));
assert(awardWinChance(35,"mine",100,true)>0);
assert(awardWinChance(12,"co",100,true)===awardWinChance(12,"co",0,true));
const s={title:"Test",role:"Lead",perf:100,cast:[{role:"Director",id:"d",name:"Director"}]};
const check=(perf,crit=100,aud=100)=>{S.pending=null;S.pq=[];s.perf=perf;const credit={title:s.title,age:c.age,critical:crit,audience:aud};a.credits=[credit];delete a.noms;awardCheck(s,false,credit);awardSeason();return S.pending};
// A film can be nominated without you, and that comes on a card too. Your own nomination is what these checks are about.
const own=p=>p?.ctx.noms.some(n=>n.kind==="mine")?p:null,main=()=>a.awards.filter(w=>!w.minor);
// Fame is an independent, bounded advantage, without changing eligibility/production or co-star odds.
const personalN=f=>awardNominationChance("mine",90,90,90,80,f),personalW=f=>awardWinChance(awardBaseOdds("mine",90,90,90,80,f),"mine",0,true);
assert(personalN(100)>personalN(50)&&personalN(50)>personalN(0));
assert(personalW(100)>personalW(50)&&personalW(50)>personalW(0));
assert(Math.abs(awardNominationChance("mine",100,100,100,100,100)-.2594)<1e-9);
assert.equal(awardWinChance(awardBaseOdds("mine",100,100,100,100,100),"mine",0,true),.42);
for(const kind of ["show","co"]){assert.equal(awardNominationChance(kind,90,90,90,80,0),awardNominationChance(kind,90,90,90,80,100));assert.equal(awardBaseOdds(kind,90,90,90,80,0),awardBaseOdds(kind,90,90,90,80,100))}
const realRng=rnd;
c.fameDev=0;rnd=()=>.24;assert.equal(own(check(100)),null);
c.fameDev=100;let famous=check(100);assert(famous);assert.equal(famous.ctx.noms.find(x=>x.kind==="mine").odds,39);
assert.equal(own(check(74)),null); // fame cannot bypass personal performance gate
c.fameDev=0;
rnd=()=>.99;assert.equal(own(check(100)),null);
rnd=()=>.20;assert.equal(own(check(75,75,65)),null);
assert(check(100).ctx.noms.some(x=>x.kind==="mine"));
assert.equal(own(check(100,74,100)),null); // existing reception gate
let p=check(100);S.pending=null;awardResolve(p,true);
assert(a.awards.some(x=>x.mine&&x.won));assert.equal(main().filter(x=>x.won).length,2);assert.equal(a.credits[0].wins,a.awards.filter(x=>x.won).length);
a.awards=Array.from({length:20},()=>({won:true,mine:true}));
p=check(100);S.pending=null;awardResolve(p,true);
assert.equal(a.credits[0].wins,0);
rnd=()=>.01;p=check(100);S.pending=null;awardResolve(p,true);
assert(a.awards.slice(20).some(x=>x.won&&x.mine)||a.awards.filter(x=>x.won&&x.mine).length>20); // no hard ceiling
rnd=realRng;S.rng=9090;
for(const perf of [68,80,90,100]){
 let nominations=0,wins=0;
 const np=awardNominationChance("mine",perf,100,100,100),wp=awardWinChance(awardBaseOdds("mine",perf,100,100,100),"mine",0,true);
 for(let i=0;i<100000;i++)if(ch(np)){nominations++;if(ch(wp))wins++}
 assert(Math.abs(nominations/100000-np)<.01);assert(Math.abs(wins/100000-np*wp)<.01);
 console.log(perf+" performance: "+(nominations/1000).toFixed(1)+"% nominated, "+(wins/1000).toFixed(1)+"% overall personal wins (perfect reception, no prior-win penalty)");
}
console.log("PASS competitive nomination and win odds, actual award flow, stored odds cap, career taper without hard cap");
`,{assert,console});
