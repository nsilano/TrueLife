const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("T","B","male",{country:"United States"});const c=C();c.age=30;c.actor={skill:50,renown:0,credits:[]};const prod={};ensureCast(prod);const d=person(prod.cast.find(m=>m.role==="Director").id);d.close=80;assert(castContactAvailable(d,"mentor"));assert(!castContactAvailable(d,"rival"));d.actorRelation="Mentor";d.actorBonded=true;assert(!castContactAvailable(d,"mentor"));const old=c.actor.skill;actorYear();const gain=c.actor.skill-old,full=2*learnMul();assert(gain>=Math.floor(full)&&gain<=Math.ceil(full),"mentor gain "+gain+" of "+full);assert(gain>0);assert(!person(prod.cast[0].id).actorBonded);
console.log("PASS mentor eligibility, passive skill and unbonded cast separation");
`,{assert,console});
