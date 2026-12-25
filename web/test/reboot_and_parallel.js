// Studio reboot prompt (only when idle) + one film and one TV show at the same time.
const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
const engine=h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"));
vm.runInNewContext(engine+`
newLife("Test","Actor","female",{country:"United States"});S.pending=null;
const c=C();c.age=45;c.money=500000;
c.actor={skill:70,renown:60,credits:[{title:"Old Hit",role:"Lead",age:25,net:100000,hit:true,genre:"Action",studio:"Kite & Key",rate:80000,part:"Captain Vale",box:9e8,budget:1e8,pop:90,critical:80}],agent:null};
const a=c.actor;
// busy actor: no reboot prompt
a.film={title:"Busy",role:"Lead",part:"X",genre:"Drama",studio:"S",year:45,rate:1000,cut:0,score:50,script:50,perf:40,cast:[],pop:50,budget:1e6,share:0};
let n=0;for(let s=0;s<400;s++){S.rng=s;a.credits[0].reb=0;a.rbN=0;a.rbAge=null;a.fr=[];rebootCheck()}
assert.equal(S.pending,null);assert.equal(a.fr.length,0);
// idle actor: prompt appears with terms
a.film=null;let hit=0;
for(let s=0;s<400&&!hit;s++){S.rng=s;a.credits[0].reb=0;a.rbN=0;a.rbAge=null;a.fr=[];S.pending=null;rebootCheck();if(S.pending)hit=s+1}
assert(hit,"a reboot prompt should appear");
const p=S.pending;assert.equal(p.kind,"reboot");assert(p.text.includes("Old Hit"));assert(p.rows.some(r=>/Guaranteed fee/.test(r[0])));assert.equal(p.choices.length,3);
// decline removes the offer
S.pending=null;resolveReboot(p,2);assert.equal(a.fr.length,0);
// accept signs the film
S.rng=hit-1;a.credits[0].reb=0;a.rbN=0;a.rbAge=null;a.fr=[];S.pending=null;rebootCheck();const p2=S.pending;assert(p2);c.yr.uses={};
S.pending=null;const key0="film"+c.age+"-fr"+p2.ctx.id;const v=actorAction("view|"+key0);const tk=actorAction("take|"+key0);resolveReboot(p2,0);assert(a.film,"film signed "+JSON.stringify([v.m,tk.m,v.ask&&v.ask.title,a.fr.length,yrCount("offer"+key0)]));assert(/Reboot/.test(a.film.title));
// a TV show can run alongside the film in the same year
S.pending=null;S.pq=[];const tvRows=castingBoard("tv");assert(tvRows.length);const tvr=tvRows.find(r=>r.tier)||tvRows[0];
c.yr.uses["offer"+tvr.key]=1;
const rr=actorAction("take|"+tvr.key);assert(a.show,"tv show signed next to the film: "+JSON.stringify(rr.m));assert(a.film);
// a second film is still blocked
const fr=castingBoard("film").find(x=>x.tier);if(fr){c.yr.uses["offer"+fr.key]=1;actorAction("take|"+fr.key);assert(a.film.title!==fr.title)}
// project switcher
assert.equal(activeProduction(),a.show);actorAction("focus");assert.equal(activeProduction(),a.film);
console.log("PASS reboot prompt + parallel projects");
`,{assert,console})
