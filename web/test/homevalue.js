// Property values rise with upkeep and fall with neglect.
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const src=["data.js","art.js","art_fn.js","engine.js","actions.js","activities.js","meet.js","gigs.js","market.js","extras.js","luxury.js","work.js","music.js","politics.js","sports.js","producer.js","model.js","astro.js","street.js","dealer.js","mafia.js","studio.js","casino.js","loans.js","martial.js","races.js","pets.js","dev.js"].map(f=>{try{return fs.readFileSync(W+"/src/"+f,"utf8")}catch(e){return""}}).join("\n");
const t=`
const EVENTS=[],JOBS=__jobs.jobs;const res=[];const ok=(n,c,x)=>res.push([c?"PASS":"FAIL",n,x===undefined?"":x]);
newLife("T","Z","male",{country:"United States"});const c=C();c.age=40;c.money=1e8;
rnd=()=>.5;
const P=cond=>({value:100000,cond});
const good=P(95),bad=P(20),mid=P(60);
const gg=appreciate(good,0),gb=appreciate(bad,0),gm=appreciate(mid,0);
ok("well kept appreciates well",gg>.05&&good.value>105000,gg);
ok("average appreciates about 3%",Math.abs(gm-.03)<.001,gm);
ok("neglected property loses value",gb<0&&bad.value<100000,[gb,bad.value]);
ok("market swings apply",appreciate(P(60),-.03)<.001&&appreciate(P(60),.03)>.05);
const ht=Object.keys(HOMES).find(k=>HOMES[k].kind==="own");
c.home={type:ht,name:"Cottage",addr:"1 Old Rd",beds:3,baths:2,value:300000,mortgage:0,pay:0,cond:15};c.props=[{type:ht,name:"Cottage",addr:"2 Rd",value:300000,mortgage:0,pay:0,cond:95,rented:false}];c.job=null;
const hv=c.home.value,pv=c.props[0].value;yMoney();
ok("yearly tick: neglected home falls, kept property rises",c.home.value<hv&&c.props[0].value>pv,[hv,c.home.value,pv,c.props[0].value]);
ok("trend recorded",typeof c.home.trend==="number"&&c.home.trend<0);
for(let i=0;i<10;i++){c.props[0].cond=95;yMoney()}ok("a decade of upkeep pays off",c.props[0].value>pv*1.3,c.props[0].value);
res`;
const out=vm.runInNewContext(src+"\n"+t,{__jobs:jobs,console,Math,JSON});
let bad=0;for(const [s,n,x] of out){console.log(s,n,x!==""?JSON.stringify(x):"");if(s==="FAIL")bad++}
process.exit(bad?1:0);

