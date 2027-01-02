// Fame: score from any source, fame-only events, followers effect, dev forcing.
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const fame=JSON.parse(fs.readFileSync(W+"/content/events_fame.json")).events;
const src=["data.js","art.js","art_fn.js","engine.js","actions.js","activities.js","meet.js","gigs.js","market.js","extras.js","luxury.js","work.js","music.js","politics.js","sports.js","producer.js","model.js","astro.js","street.js","dealer.js","mafia.js","studio.js","casino.js","loans.js","martial.js","races.js","pets.js","dev.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
const t=`
const EVENTS=__fame,JOBS=__jobs.jobs;const res=[];const ok=(n,c,x)=>res.push([c?"PASS":"FAIL",n,x===undefined?"":x]);
newLife("T","Z","male",{country:"United States"});const c=C();S.pending=null;c.age=25;
ok("nobody starts famous",fame()===0&&fameWord()==="Unknown");
ok("no fame events for unknown people",EVENTS.filter(eligible).length===0);
socJoin("tiktok");const a=socAcc("tiktok");a.f=150000;ok("150K followers: locally known",fame()>=30&&fame()<40,fame());
a.f=2e6;ok("2M followers: famous",fame()>=50&&fame()<60&&fameWord()==="Famous",fame());
a.f=0;ok("follower fame goes away",fame()===0);
const J=JOBS.find(j=>j.id==="sp_actor");c.job={id:J.id,titles:J.titles,level:4,salary:1e6,perf:60,sector:J.sector};ok("screen icon is very famous (not social media)",fame()>=80,fame());
c.job.level=0;ok("an extra isn't famous",fame()===0);c.job=null;
c.money=5e8;ok("half a billion dollars makes you known",fame()>=30&&fame()<40,fame());c.money=0;
ok("fame events eligible when famous",(c.fameDev=60,EVENTS.filter(eligible).length>=15),EVENTS.filter(eligible).length);
ok("dev: set fame",devFame("95").ok&&fame()===95&&fameWord()==="Superstar");
ok("dev: fame event now",devFameEvent().ok&&S.pending&&S.pending.cat==="Fame",S.pending&&S.pending.title);
S.pending=null;
// followers effect
a.f=100000;const f0=a.f;apply({followers:.03},{});ok("followers effect grows accounts",a.f===103000,a.f);apply({followers:-.05},{});ok("and shrinks them",a.f===97850,a.f);
// rollFameEvent shows fame events most years
let n=0;for(let i=0;i<200;i++){S.pending=null;S.lastAge={};S.seen={};rollFameEvent();if(S.pending&&S.pending.cat==="Fame")n++}ok("superstars get a fame event most years",n>140,n);
c.fameDev=10;S.pending=null;rollFameEvent();ok("unknown people never do",!S.pending);
ok("dev: back to real fame",devFame("off").ok&&c.fameDev===undefined);
// every event: valid shape, choices that cost money require it
ok("21 fame events, all with minFame",EVENTS.length===21&&EVENTS.every(e=>e.requires.minFame>=30&&e.cat==="Fame"));
ok("paid choices require the money",EVENTS.every(e=>(e.choices||[]).every(x=>!(x.effects&&x.effects.money<=-10000)||(x.requires&&x.requires.minMoney>=-x.effects.money))));
// choosing each option of each event works
let errs=0;c.fameDev=90;c.money=1e6;c.people.push(mkPerson("partner","female",25,null,60));for(const e of EVENTS)if(e.choices)for(let i=0;i<e.choices.length;i++){try{S.pending=null;present(e);choose(i)}catch(x){errs++;res.push(["FAIL","choose "+e.id+" "+i,String(x)])}}
ok("every choice resolves",errs===0);
// Age limits: a famous 14-year-old only gets teen-safe fame events; unknown people get none.
c.fameDev=95;c.age=14;c.people=c.people.filter(p=>p.rel!=="partner");const teen=EVENTS.filter(eligible).map(e=>e.id);
ok("famous 14-year-old: no lawsuits, stalkers, leaks or tabloids",teen.length>0&&!teen.some(id=>["f_lawsuit","f_stalker","f_leak","f_tabloid","f_gala"].includes(id)),teen);
let adultHits=0;for(let i=0;i<300;i++){S.pending=null;S.lastAge={};S.seen={};rollFameEvent();if(S.pending&&EVENTS.find(e=>e.id===S.pending.id).minAge>14)adultHits++}ok("rolled fame events respect age",adultHits===0,adultHits);
for(let i=0;i<20;i++){S.pending=null;devFameEvent();if(S.pending&&EVENTS.find(e=>e.id===S.pending.id).minAge>14)adultHits++}ok("dev fame event respects age",adultHits===0);
c.fameDev=0;c.age=30;let any=0;for(let i=0;i<300;i++){S.pending=null;S.lastAge={};S.seen={};rollFameEvent();if(S.pending)any++}ok("unknown adults never get fame events",any===0&&EVENTS.filter(eligible).length===0);
res`;
const out=vm.runInNewContext(src+"\n"+t,{__jobs:jobs,__fame:fame,console,Math,JSON});
let bad=0;for(const [s,n,x] of out){console.log(s,n,x!==""?JSON.stringify(x):"");if(s==="FAIL")bad++}
process.exit(bad?1:0);
