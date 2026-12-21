// Engine-only balance regression using the rebuilt game.
const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("Test","Actor","female",{country:"United States"});S.pending=null;
const c=C();c.age=10;c.money=0;c.people=parents();parents().forEach(p=>{p.close=50;p.wealth=50});
const expected={poor:35,middle:65,rich:90};
for(const tier of Object.keys(expected)){
 c.wealth=tier;c.yr.uses={};assert.equal(actingParentOdds(),expected[tier]);
 let count=0,completed=0;
 for(let seed=1;seed<=1000;seed++){
  S.rng=seed;c.yr.uses={};c.actor=null;
  actorAction("train");count+=c.actor.skill===6;
  for(let j=0;j<4&&yrCount("actingClass")<3&&actingParentOdds()>0;j++)actorAction("train");
  completed+=c.actor.skill===18;
 }
 assert(Math.abs(count/10-expected[tier])<4);assert.equal(c.money,0);
 console.log(tier+": "+count/10+"% first-class approval; "+completed/10+"% completed all three");
}
c.wealth="poor";c.yr.uses={};c.actor=null;S.rng=4;assert.equal(actorAction("train").title,"Parents said no");
assert(actingParentOdds()>0);assert(actorAction("lesson").ask.buttons.some(x=>x[1]==="train"));
S.rng=910;assert.equal(actorAction("train").title,"Acting class");assert.equal(c.actor.skill,6);assert.equal(c.actor.familyPaid,px(150));assert.equal(c.money,0);
S.rng=4;assert.equal(actorAction("train").title,"Parents said no");assert.equal(actingParentOdds(),0);
assert(!actorAction("train").ok);assert(!actorAction("lesson").ask.buttons.some(x=>x[1]==="train"));
c.money=1000;assert(actorAction("paylesson").ok);assert.equal(c.money,1000-px(150));assert.equal(c.actor.skill,12);
c.yr.uses={};c.wealth="middle";assert.equal(actingParentOdds(),65);
parents().forEach(p=>{p.close=10;p.wealth=10});assert.equal(actingParentOdds(),53);
c.age=18;c.money=1000;c.yr.uses={};assert(actorAction("train").ok);assert.equal(c.money,1000-px(150));
console.log("PASS parental approval, retry, two-refusal lockout, wealth and bond, self-funding, annual reset and adult payment");
`,{assert,console,Date});
