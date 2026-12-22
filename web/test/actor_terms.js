const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("T","B","male",{country:"United States"});const c=C();c.age=30;S.pending=null;c.actor={skill:100,renown:90,rep:90,credits:Array.from({length:6},()=>({role:"Lead",net:1000}))};const a=c.actor, r=castingBoard("film")[0];c.yr.uses["offer"+r.key]=1;c.yr.uses["rate"+r.key]=r.rate;
assert(actorAction("terms|"+r.key).ask.buttons.some(x=>x[1]==="termPay|"+r.key));actorAction("termPay|"+r.key);c.yr.uses["termPay"+r.key]=2;actorAction("termExclusive|"+r.key);assert(actorAction("take|"+r.key).ok);assert(a.film.exclusive&&a.film.payOrPlay);assert.equal(a.film.rate,Math.round(r.rate*1.1));assert(!actorAction("view|"+castingBoard("tv")[0].key).ask);
console.log("PASS contract terms, persisted clauses, exclusivity, pay uplift");
`,{assert,console});
