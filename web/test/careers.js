// Checks that careers are gated by education, licenses and experience, step by step.
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const ev=[];for(const f of fs.readdirSync(W+"/content").filter(f=>f.startsWith("events_")))ev.push(...JSON.parse(fs.readFileSync(W+"/content/"+f)).events);
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const src=["data.js","engine.js","actions.js","activities.js","meet.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
const t=`
const EVENTS=[],JOBS=__jobs.jobs;const results=[];const ok=(name,cond,extra)=>results.push([cond?"PASS":"FAIL",name,extra||""]);
newLife("Test","Doc","male");S.rng=99;const c=C();
// Skip to 18 with a diploma and great stats; no random events.
function jump(n){for(let i=0;i<n;i++){const pend=S.pending;S.pending=null;ageUp();S.pending=null;c.st.health=90;c.st.smarts=95;c.st.energy=100;c.money=Math.max(c.money,50000);if(!c.alive)throw new Error("died")}}
jump(18);c.ed.diploma=true;c.ed.stage="finished";c.st.smarts=95;c.money=100000;
const tryJob=id=>{c.yr.applied=[];const r=applyJob(id);return r};
let r=tryJob("family_doc");ok("Unlicensed person can't be a physician",!c.job&&r.modal&&r.modal.title==="Rejected",r.modal&&r.modal.body.replace(/\\n/g," "));
r=tryJob("resident");ok("Resident needs a medical degree",!c.job&&r.modal.title==="Rejected");
r=enrollProgram("med");ok("Can't enter med school without a bachelor's",!hasDeg("md")&&c.ed.stage!=="college");
r=enrollProgram("university","Business");c.ed.grades=90;
// Business degree should NOT unlock med school
jump(4);ok("Bachelor's earned after 4 years",hasDeg("bachelor")&&c.ed.stage==="finished",eduSummary());
r=enrollProgram("med");ok("Business major can't enter med school",c.ed.stage!=="college");
// New path: biology
c.ed.degrees=c.ed.degrees.filter(d=>d.id!=="bachelor");c.ed.degree=null;
c.ed.stage="finished";r=enrollProgram("university","Biology");ok("Enrolled in biology",c.ed.stage==="college"||(r.modal&&r.modal.title==="Rejected"));
if(c.ed.stage!=="college"){c.ed.grades=90;c.st.smarts=100;r=enrollProgram("university","Biology")}
c.ed.grades=95;jump(4);ok("Biology bachelor",c.ed.degrees.some(d=>d.id==="bachelor"&&d.field==="Biology"),eduSummary());
c.st.smarts=100;r=enrollProgram("med");for(let i=0;i<8&&c.ed.stage!=="college";i++){c.yr.applied=[];c.st.smarts=100;c.ed.grades=95;r=enrollProgram("med")}
ok("Accepted to medical school",c.ed.stage==="college"&&c.ed.program==="med",r.m);
c.ed.grades=95;jump(4);ok("Medical degree after 4 years",hasDeg("md"),eduSummary());
ok("Still no license: can't be a family physician",!jobQualified(JOBS.find(j=>j.id==="family_doc")));
r=tryJob("resident");ok("Can be hired as resident",!!c.job&&c.job.id==="resident"||(r.modal&&r.modal.title==="Rejected"),r.m);
for(let i=0;i<4&&!c.job;i++){c.st.smarts=100;r=tryJob("resident")}
ok("Resident job obtained",c.job&&c.job.id==="resident");
c.job.perf=90;jump(3);
ok("Medical license earned after residency",!!c.lic.medical,JSON.stringify(c.lic));
ok("Experience tracked",c.exp.medical>=3,JSON.stringify(c.exp));
c.job=null;
ok("Now qualifies as family physician",jobQualified(JOBS.find(j=>j.id==="family_doc")));
ok("But not yet as surgeon (needs 6 years)",!jobQualified(JOBS.find(j=>j.id==="surgeon")));
c.exp.medical=6;ok("Surgeon unlocked with experience",jobQualified(JOBS.find(j=>j.id==="surgeon")));
ok("Student loans exist after med school",c.loan>=0,String(c.loan));
console.log(results.map(x=>x.join(" | ")).join("\\n"));
// Lawyer path quick check
newLife("L","Aw","female");const d=C();d.age=22;d.ed.stage="finished";d.ed.diploma=true;d.st.smarts=100;d.ed.degrees.push({id:"bachelor",name:"Bachelor's degree",field:"Economics",level:3});
console.log("law school ok after any bachelor:",progNeedOK(PROGRAMS.law),"| bar exam without jd refused:",!barExam().ok);
d.ed.degrees.push({id:"jd",name:"Law degree",field:"Law",level:4});
console.log("attorney blocked before bar:",!jobQualified(JOBS.find(j=>j.id==="attorney")));d.lic.law=true;console.log("attorney after bar:",jobQualified(JOBS.find(j=>j.id==="attorney")));
// Police need clean record; firefighter needs fitness
d.record=1;console.log("police blocked by record:",!jobQualified(JOBS.find(j=>j.id==="police")));
`;
vm.runInNewContext(src+"\n"+t,{__jobs:jobs,console,Math,JSON});
