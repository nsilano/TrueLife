// Pregnancy and unlicensed car buying.
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const src=["data.js","art.js","art_fn.js","engine.js","actions.js","activities.js","meet.js","gigs.js","market.js","extras.js","luxury.js","work.js","music.js","politics.js","sports.js","producer.js","model.js","astro.js","street.js","dealer.js","mafia.js","studio.js","casino.js","loans.js","martial.js","races.js","pets.js","dev.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
const t=`
const EVENTS=[],JOBS=__jobs.jobs;const res=[];const ok=(n,c,x)=>res.push([c?"PASS":"FAIL",n,x===undefined?"":x]);
const mk=(country)=>{newLife("T","Z","male",{country});const c=C();c.age=30;c.ed.diploma=true;c.ed.stage="finished";c.money=100000;return c};
let c=mk("United States");c.age=30;rnd=()=>0;
c.money=1e6;const kids0=c.people.filter(p=>p.rel==="child").length;
const r=fertility("surrogate");ok("surrogate starts a pregnancy",r.ok!==false&&c.preg&&/due/.test(r.m),r.m);
ok("no baby yet",c.people.filter(p=>p.rel==="child").length===kids0);
c.yr.baby=false;ok("no second attempt while pregnant",fertility("ivf").ok===false);
ageUp();ok("baby arrives next year",c.people.filter(p=>p.rel==="child").length>kids0&&!c.preg);
c=mk("United States");c.license=false;c.money=1e7;
const sid="car_hi1",l0=stock(sid)[0],pi=purchaseInfo(sid,l0.id);
ok("car popup has license warning but no block",!!pi&&!pi.note&&/license/.test(pi.warn),pi&&[pi.note,pi.warn]);
c.money=1e9;c.age=30;const br=buyListing(sid,l0.id,"cash");ok("can buy a car with no license",br.ok!==false,br.m);
res`;
const out=vm.runInNewContext(src+"\n"+t,{__jobs:jobs,console,Math,JSON});
let bad=0;for(const [s,n,x] of out){console.log(s,n,x!==""?JSON.stringify(x):"");if(s==="FAIL")bad++}
process.exit(bad?1:0);
