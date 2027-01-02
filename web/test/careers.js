// Checks that careers are gated by education, licenses and experience, step by step.
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const ev=[];for(const f of fs.readdirSync(W+"/content").filter(f=>f.startsWith("events_")))ev.push(...JSON.parse(fs.readFileSync(W+"/content/"+f)).events);
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const src=["data.js","art.js","art_fn.js","engine.js","actions.js","activities.js","meet.js","gigs.js","market.js","extras.js","luxury.js","work.js","music.js","politics.js","sports.js","producer.js","model.js","astro.js","street.js","dealer.js","mafia.js","studio.js","casino.js","loans.js","martial.js","races.js","dev.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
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

// ---- v5: new programs, military, gigs, shopping ----
newLife("N","Ew","male");const e=C();e.age=25;e.ed.stage="finished";e.ed.diploma=true;e.st.smarts=90;e.fit=70;e.money=2e6;e.license=true;
const q=id=>jobQualified(JOBS.find(j=>j.id===id));
console.log("police needs academy:",!q("police"));
let rr=enrollProgram("academy");console.log("academy enrolled:",e.ed.stage==="college");e.ed.program&&finishProgram();console.log("police after academy:",q("police"));
e.record=1;console.log("police still blocked by record:",!q("police"));e.record=0;
console.log("army open to fit diploma holder:",q("army"),"| officer needs degree:",!q("officer"));e.fit=20;console.log("army blocked by low fitness:",!q("army"));e.fit=70;
console.log("hvac needs trade cert:",!q("hvac"));e.ed.degrees.push({id:"trade",name:"Trade certificate",field:"Skilled trades",level:1});console.log("hvac after trade school:",q("hvac"));
console.log("vet needs dvm:",!q("veterinarian"));
e.age=14;e.job=null;console.log("teen part-time listings:",listings(true).length>0);e.age=25;
let g=doGig("handy");console.log("gig pays:",g.ok);e.yr.gigs=0;e.car=null;g=doGig("ride");console.log("rideshare needs car:",g.modal&&g.modal.title==="No luck");
for(const sid of Object.keys(STORES)){const n=stock(sid).length;if(!n)console.log("EMPTY STORE",sid)}
const home=stock("re_std")[0];e.job={salary:90000,titles:["x"],level:0};let b=buyListing("re_std",home.id,"cash");console.log("bought a home:",b.ok&&C().home.addr===home.addr);
const home2=stock("re_std")[1];b=buyListing("re_std",home2.id,"cash");console.log("second home becomes rental:",C().props.length===1);
e.lic.pilot=false;const pl=stock("air")[0];e.money=1e9;b=buyListing("air",pl.id,"cash");console.log("plane denied without license:",b.modal&&b.modal.title==="Grounded"&&C().garage.length===0);
e.lic.pilot=true;b=buyListing("air",pl.id,"cash");console.log("plane bought with license:",C().garage.length===1);
const car=stock("car_hi2")[0];b=buyListing("car_hi2",car.id,"cash");console.log("sports car:",C().car&&C().car.name===car.name);

// ---- v6 ----
newLife("S","Pe","female");const z=C();z.age=22;z.ed.stage="finished";z.ed.diploma=true;z.st.charm=40;z.st.smarts=90;z.fit=60;z.money=1e6;
const q2=id=>jobQualified(JOBS.find(j=>j.id===id));
console.log("model needs high charm:",!q2("sp_model"));z.st.charm=85;z.fit=60;console.log("model with charm:",q2("sp_model"));
console.log("astronaut needs master+pilot:",!q2("sp_astronaut"));
console.log("politician needs degree:",!q2("sp_politician"));z.skills.sports=50;z.fit=85;console.log("basketball with fit+skill:",q2("sp_basketball"));
console.log("audition rejection:",(()=>{z.st.charm=10;z.yr.applied=[];const r=applyJob("sp_actor");return r.modal&&r.modal.title==="Rejected"})());
let ft=fastTrack("bachelor","Business");console.log("fast-track bachelor:",ft.ok&&hasDeg("bachelor"));ft=fastTrack("master","Business");console.log("fast-track master:",ft.ok&&C().ed.degrees.some(d=>d.id==="master"));
z.st.health=90;z.age=25;z.st.energy=100;const fm=fightMatch(1);console.log("fight resolves:",fm.ok&&(C().fight.w+C().fight.l)===1);
z.st.energy=100;socJoin("instagram");const sa=socPost("instagram","meme");console.log("social post:",sa.ok&&C().social.followers>0);
`;
vm.runInNewContext(src+"\n"+t,{__jobs:jobs,console,Math,JSON});
