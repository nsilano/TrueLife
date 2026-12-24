// Arrests and prison must reach the acting career.
const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
const engine=h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"));
vm.runInNewContext(engine+`
newLife("T","A","female",{country:"United States"});S.pending=null;const c=C();c.age=30;
c.actor={skill:80,renown:50,rep:80,credits:[{title:"T",role:"Lead",age:29,net:1000}],agent:null,film:{title:"Busy",role:"Lead"},endorsements:[{brand:"B",pay:1,left:2}]};
sendToPrison(3,"theft");
assert.equal(c.actor.film,null);assert.equal(c.actor.endorsements.length,0);assert.equal(c.actor.rep,55);assert.equal(legalHeat(),6);
console.log("PASS prison ends projects and deals");
`,{assert,console});
