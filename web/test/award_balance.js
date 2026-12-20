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
assert(awardWinChance(100,"mine",0,true)<=.38); // also cap old saved pending nominations
assert(awardWinChance(35,"mine",3,true)<awardWinChance(35,"mine",2,true));
assert(awardWinChance(35,"mine",10,true)<awardWinChance(35,"mine",3,true));
assert(awardWinChance(35,"mine",100,true)>0);
assert(awardWinChance(12,"co",100,true)===awardWinChance(12,"co",0,true));
const s={title:"Test",role:"Lead",perf:100,cast:[{role:"Director",id:"d",name:"Director"}]};
const check=(perf,crit=100,aud=100)=>{S.pending=null;S.pq=[];s.perf=perf;const credit={title:s.title,age:c.age,critical:crit,audience:aud};a.credits=[credit];awardCheck(s,false,credit);return S.pending};
const realRng=rnd;
rnd=()=>.99;assert.equal(check(100),null);
rnd=()=>.20;assert.equal(check(68,75,65),null);
assert(check(100).ctx.noms.some(x=>x.kind==="mine"));
assert.equal(check(100,74,100),null); // existing reception gate
let p=check(100);S.pending=null;awardResolve(p,true);
assert(a.awards.some(x=>x.mine&&x.won));assert.equal(a.credits[0].wins,2);
a.awards=Array.from({length:20},()=>({won:true,mine:true}));
p=check(100);S.pending=null;awardResolve(p,true);
assert.equal(a.credits[0].wins,0);
rnd=()=>.01;p=check(100);S.pending=null;awardResolve(p,true);
assert(a.awards.at(-1).won&&a.awards.at(-1).mine); // no hard ceiling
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
