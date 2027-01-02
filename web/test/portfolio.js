// The yearly Real Estate Portfolio report only shows for landlords (at least one property rented out).
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const src=["data.js","art.js","art_fn.js","engine.js","actions.js","activities.js","meet.js","gigs.js","market.js","extras.js","luxury.js","work.js","music.js","politics.js","sports.js","producer.js","model.js","astro.js","street.js","dealer.js","mafia.js","studio.js","casino.js","loans.js","martial.js","races.js","pets.js","dev.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
const t=`
const EVENTS=[],JOBS=__jobs.jobs;const res=[];const ok=(n,c,x)=>res.push([c?"PASS":"FAIL",n,x===undefined?"":x]);
const report=()=>{S.pending=null;NOTICES.length=0;ageUp();return NOTICES.some(n=>n.title==="Real Estate Portfolio")};
newLife("T","Z","male",{country:"United States"});const c=C();S.pending=null;c.age=35;c.money=5e6;
c.props=[{type:"ranch",name:"Ranch",addr:"7 Old Rd",beds:3,baths:2,value:300000,mortgage:0,pay:0,cond:60,rented:false},{type:"condo",name:"Condo",addr:"9 Lake Ave",beds:2,baths:1,value:250000,mortgage:0,pay:0,cond:60,rented:false}];
ok("owning empty extra houses: no portfolio report",!report());
c.props[0].rented=undefined;ensureTenant(c.props[0]);c.props[0].tn.term=5;c.props[0].tn.sat=90;
ok("renting one out: portfolio report shows",report());
res`;
const out=vm.runInNewContext(src+"\n"+t,{__jobs:jobs,console,Math,JSON});
let bad=0;for(const [s,n,x] of out){console.log(s,n,x!==""?JSON.stringify(x):"");if(s==="FAIL")bad++}
process.exit(bad?1:0);
