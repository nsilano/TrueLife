// Childhood At Home rows, apologising after an insult, and police heat.
const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
const engine=h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"));
vm.runInNewContext(engine+`
newLife("T","A","female",{country:"United States"});S.pending=null;const c=C();c.age=12;c.st.energy=100;
assert(runAct("chores","lawn").ok);assert(c.money>0);assert(runAct("askfor","bike"));assert(ACTS.find(a=>a.id==="sibtime").rows);
const p=parents()[0];interact("insult",p.id);assert(p.grudge);assert(personActions(p).includes("apologise"));
for(let i=0;i<30&&p.grudge;i++)interact("apologise",p.id);assert(!p.grudge);
addHeat(70);assert.equal(c.heat,70);yHeat();assert.equal(c.heat,55);
c.age=20;assert(!runAct("chores","lawn").ok);
console.log("PASS home actions, grudges, heat");
`,{assert,console});
