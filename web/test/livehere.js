// Make any owned house your main residence; the old home becomes a rentable property.
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const src=["data.js","art.js","art_fn.js","engine.js","actions.js","activities.js","meet.js","gigs.js","market.js","extras.js","luxury.js","work.js","music.js","politics.js","sports.js","producer.js","model.js","astro.js","street.js","dealer.js","mafia.js","studio.js","casino.js","loans.js","martial.js","races.js","pets.js","dev.js"].map(f=>{try{return fs.readFileSync(W+"/src/"+f,"utf8")}catch(e){return""}}).join("\n");
const t=`
const EVENTS=[],JOBS=__jobs.jobs;const res=[];const ok=(n,c,x)=>res.push([c?"PASS":"FAIL",n,x===undefined?"":x]);
newLife("T","Z","male",{country:"United States"});const c=C();c.age=40;c.money=1e8;
const mk=(a)=>({type:"house",name:"Cottage",addr:a,beds:3,baths:2,age:10,cond:80,value:300000,mortgage:100000,pay:9000,bought:30,rented:false});
c.home=mk("1 Old Rd");c.home.type=Object.keys(HOMES).find(k=>HOMES[k].kind==="own");
const castle=mk("2 Castle Ct");castle.type=c.home.type;castle.tn=null;c.props=[castle];
delete castle.rented;ensureTenant(castle);
ok("castle has a tenant",!!castle.tn);
ok("tenant blocks moving in",propAsk("live","0").ok===false);delete castle.tn;castle.rented=false;const q=propAsk("live","0");ok("asks first",q.ask&&q.ask.buttons[0][1]==="live|0",q.m);
ok("can't move into your own home",propAsk("live","home").ok===false);
const r=propAct("live|0");ok("moved",r.ok&&c.home.addr==="2 Castle Ct"&&c.props.length===1&&c.props[0].addr==="1 Old Rd",r.m);
ok("old home is a property, not auto-rented",c.props[0].rented===false&&!c.props[0].tn);
ok("new home has no tenant",!c.home.tn&&c.home.rented===false);
ok("old home can be rented out whole",listingStop("0")===null||listingStop("0")===undefined,listingStop("0"));
res`;
const out=vm.runInNewContext(src+"\n"+t,{__jobs:jobs,console,Math,JSON});
let bad=0;for(const [s,n,x] of out){console.log(s,n,x!==""?JSON.stringify(x):"");if(s==="FAIL")bad++}
process.exit(bad?1:0);
