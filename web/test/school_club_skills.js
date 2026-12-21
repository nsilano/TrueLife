const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("Club","Test","female",{country:"United States"});S.pending=null;
const c=C();assert.equal(SCHOOLX.clubs.length,41);
assert(SCHOOLX.clubs.every(x=>SCHOOLX.benefits[x[0]]));
c.age=10;c.ed.stage="elementary";assert(!schoolAct("join|drama").ok);
c.age=11;c.ed.stage="middle";assert(schoolAsk("club|drama").ask.rows.some(x=>x[0]==="Yearly skills"&&x[1].includes("+6")));
assert(schoolAct("join|drama").ok);assert(schoolAct("join|coding").ok);assert(!schoolAct("join|band").ok);
assert(!c.actor);assert.equal(c.skills.coding,0);
for(let a=12;a<=18;a++){c.age=a;ySchool();if(a===14)assert.equal(c.ed.stage,"high")}
assert.equal(c.actor.skill,42);assert.equal(c.skills.coding,42);assert.equal(c.actor.credits.length,0);
assert.equal(c.actor.renown,0);assert.equal(c.ed.clubYears.drama,7);assert.equal(c.ed.stage,"finished");
assert.equal(clubCareerBonus(JOBS.find(j=>j.id==="software_dev")),12);assert.equal(clubCareerBonus(JOBS.find(j=>j.id==="surgeon")),0);
assert(jobReqs(JOBS.find(j=>j.id==="software_dev")).some(r=>r.hard&&!r.ok));
const r=castingBoard("film")[0],odds=castingOdds(c.actor,r);assert(odds.reason);assert.equal(odds.book,0);
S=JSON.parse(JSON.stringify(S));const d=C();assert.equal(d.ed.clubYears.drama,7);
d.age=19;ySchool();assert.equal(d.actor.skill,42);assert.equal(d.ed.clubs.length,0);
d.ed.stage="high";d.age=16;d.ed.clubs=["wrestling","choir"];d.fight.skill=99;d.skills.music=99;
schoolYear();assert.equal(d.fight.skill,100);assert.equal(d.skills.music,100);assert.equal(d.skills.sports,5);
d.ed.clubs=[];schoolYear();assert.equal(d.ed.clubYears.wrestling,1);
console.log("PASS: all 41 clubs mapped, middle/high progression, final school year, save persistence, hard career gates, skill caps, quit/graduate");
`,{assert,console,Date});
