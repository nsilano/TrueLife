// Engine checks: coworkers, supervisor actions, hours, HR, vehicle menu, car loans.
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const src=["data.js","art.js","art_fn.js","engine.js","actions.js","activities.js","meet.js","gigs.js","market.js","extras.js","luxury.js","work.js","music.js","politics.js","sports.js","producer.js","model.js","astro.js","street.js","dealer.js","mafia.js","studio.js","casino.js","loans.js","martial.js","races.js","dev.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
const t=`
const EVENTS=[],JOBS=__jobs.jobs;const res=[];const ok=(n,c,x)=>res.push([c?"PASS":"FAIL",n,x||""]);
newLife("Test","Worker","male");S.rng=7;const c=C();c.age=25;c.ed.diploma=true;c.ed.stage="finished";c.st.smarts=90;c.st.charm=90;c.money=500000;c.st.energy=100;c.license=true;
const j0=listings(false).find(jobQualified)||JOBS.find(j=>j.id==="admin");
c.yr.applied=[];let r;for(let i=0;i<30&&!c.job;i++){c.yr.applied=[];r=applyJob(j0.id)}
ok("got a job",!!c.job);const j=c.job;
ok("job has a team with a boss",Array.isArray(j.team)&&j.team.some(p=>p.rel==="boss")&&j.team.filter(p=>p.rel==="coworker").length>=3,j.team.length+" people");
ok("hours default normal",j.hours==="normal");
const B=boss(),cw=j.team.find(p=>p.rel==="coworker");
ok("person() finds team members",person(B.id)===B&&person(cw.id)===cw);
ok("boss has promotion+raise, coworker doesn't",workActions(B).includes("promotion")&&workActions(B).includes("raise")&&!workActions(cw).includes("raise")&&!workActions(cw).includes("promotion"));
ok("coworker actions complete",["befriend","compliment","convo","deal","gift","insult","prank","rumor","seduce","spend"].every(a=>workActions(cw).includes(a)));
const sal=j.salary;r=setHours("heavy");ok("overtime raises pay 20%",r.ok&&j.salary===Math.round(sal*1.2),sal+"->"+j.salary);
r=setHours("normal");ok("back to normal restores pay (±1)",Math.abs(j.salary-sal)<=1,j.salary+" vs "+sal);
r=setHours("light");ok("reduced hours cuts pay",j.salary<sal);setHours("normal");
for(const a of ["spend","compliment","gift","prank","deal","convo","befriend","insult","raise","rumor","seduce","promotion"]){c.st.energy=100;const t2=C().job;if(!t2){ok(a+" skipped (fired)",true);continue}const tgt=a==="raise"||a==="promotion"?boss():t2.team.find(p=>p.rel==="coworker");if(!tgt){ok(a+" skipped",true);continue}r=interact(a,tgt.id);if(a==="gift"&&r.ask)r=personDo("gift",tgt.id,"go",{pf1:"0"},r.ask.ctx);ok("action "+a+" runs",r&&typeof r.m==="string"&&r.m.length>0,r&&r.m)}
if(!c.job){for(let i=0;i<30&&!c.job;i++){c.yr.applied=[];applyJob(j0.id)}}
r=reportHR(C().job.team.find(p=>p.rel==="coworker").id);ok("HR report resolves",r&&r.m);
const before=C().job.team.map(p=>p.id).join();for(let i=0;i<20&&C().job;i++){ageUp();S.pending=null;c.st.health=90;c.st.energy=100;c.money=Math.max(c.money,1e5)}
ok("team still populated after years (or job ended)",!C().job||teamOf().length>=4);
// befriend can convert
for(let i=0;i<30&&!C().job;i++){c.yr.applied=[];applyJob(j0.id)}
let conv=false;for(let i=0;i<80&&C().job&&!conv;i++){const cw2=C().job.team.find(p=>p.rel==="coworker");if(!cw2)break;cw2.close=62;c.st.energy=100;const n0=c.people.length;interact("befriend",cw2.id);conv=c.people.length>n0}
ok("befriending a close coworker makes them a friend",conv);
// vehicle
c.alive=true;c.st.health=90;c.prison=null; // the workplace actions above can occasionally be fatal
c.car=null;c.age=30;c.money=900000;c.job={...(c.job||{}),salary:250000,partTime:false}; // the lender checks income, and the random job may pay too little
const L=stock("car_lo1")[0];
r=buyListing("car_lo1",L.id,"loan");ok("financed purchase",c.car&&c.car.loan>0&&c.car.body,r.m);
const k=c.car;ok("car age/body",carAge(k)===L.age&&k.body===L.body,carAge(k)+" "+k.body);
r=driveCar();ok("drive runs",r&&r.m);r=maintainCar();ok("maintenance runs",r&&r.m);
const owed=k.loan;r=payOffCar();ok("pay off clears loan",c.car.loan===0,r.m);
if(!c.people.some(p=>p.alive&&p.age>=16&&p.rel!=="pet"))c.people.push(mkPerson("sibling",null,25,null,70));r=giftCar(c.people.find(p=>p.alive&&p.age>=16&&p.rel!=="pet").id);ok("gift car",r.ok&&!c.car,r.m);
c.car=null;r=buyListing("car_lo1",stock("car_lo1")[0].id,"cash");ok("cash purchase",!!c.car&&!c.car.loan);
r=scrapCar();ok("scrap",!c.car&&r.ok,r.m);
const L2=stock("car_hi1")[0];c.money=10;ok("can't afford luxury with loan",!buyListing("car_hi1",L2.id,"loan").ok);
c.money=300000;buyListing("car_lo2",stock("car_lo2")[0].id,"loan");r=abandonCar();ok("abandon",!c.car&&r.ok,r.m);
// fuzz
let errs=0;for(let n=0;n<60;n++){try{newLife("F","Z");const d=C();d.age=18;d.money=1e5;d.ed.diploma=true;for(let y=0;y<60&&d.alive;y++){S.pending=null;ageUp();S.pending=null;d.st.energy=100;if(d.job){const o=d.job.team&&d.job.team[1];if(o)interact(["spend","gift","rumor","prank","deal"][y%5],o.id)}else if(y%3===0){d.yr.applied=[];applyJob(j0.id)}}}catch(e){errs++;console.log(e.stack)}}
ok("fuzz 60 lives with workplace actions, no exceptions",errs===0,errs);
res`;
const out=vm.runInNewContext(src+"\n"+t,{__jobs:jobs,console,Math,JSON});
let bad=0;for(const[s,n,x]of out){if(s==="FAIL")bad++;console.log(s,n,x&&String(x).slice(0,140))}process.exit(bad?1:0);
