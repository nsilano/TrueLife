// Tenant move-out: clean / minor damage / wrecked, deposit choices, lawsuits, queueing, new landlord events.
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const src=["data.js","art.js","art_fn.js","engine.js","actions.js","activities.js","meet.js","gigs.js","market.js","extras.js","work.js","casino.js","loans.js","martial.js","races.js","pets.js","dev.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
const t=`
const EVENTS=[],JOBS=__jobs.jobs;const res=[];const ok=(n,c,x)=>res.push([c?"PASS":"FAIL",n,x===undefined?"":x]);
newLife("T","Z","male",{country:"United States"});const c=C();c.age=40;c.money=1e6;
const ht=Object.keys(HOMES).find(k=>HOMES[k].kind==="own");
function setup(sat,dep,rv){S.pending=null;S.pq=[];const p={type:ht,name:"Cottage",addr:"9 Test St",beds:3,baths:2,value:400000,mortgage:0,pay:0,cond:80,rented:true};
 const tn=mkTenant(p,{rent:2000,feat:"none",loc:"quiet",pet:"none",dep:"1"});tn.sat=sat;tn.depHeld=dep;tn.crim=0;p.tn=tn;c.props=[p];c.money=1e6;rnd=()=>rv;return p}
// clean
let p=setup(90,2000,.9);vacate(p,"left");let pd=S.pending;
ok("clean prompt",pd&&pd.kind==="moveout"&&pd.mo.lvl==="clean"&&pd.choices.length===2,pd&&pd.mo);
ok("clean has no lawsuit option",!pd.choices.some(x=>/sue/i.test(x.text)));
let m=c.money;choose(0);ok("clean: return full deposit",c.money===m-2000,c.money-m);
p=setup(90,2000,.9);vacate(p,"left");m=c.money;choose(1);ok("clean: keeping deposit gets you sued",c.money<m-2000,c.money-m);
// minor
p=setup(90,2000,.15);vacate(p,"left");pd=S.pending;
ok("minor prompt",pd.mo.lvl==="minor"&&pd.mo.items.length>=2&&pd.mo.dmg>0&&pd.choices.length===3,pd.mo);
ok("minor has no lawsuit option",!pd.choices.some(x=>/sue/i.test(x.text)));
const dmg=pd.mo.dmg;m=c.money;choose(0);ok("minor: repairs charged to deposit",Math.abs((c.money-m)+Math.max(dmg,2000))<=1,[c.money-m,dmg]);
p=setup(90,2000,.15);vacate(p,"left");m=c.money;const d2=S.pending.mo.dmg;choose(1);ok("minor: return deposit and pay repairs",c.money===m-2000-d2);
// wrecked
p=setup(20,2000,0);const cond0=p.cond;vacate(p,"left");pd=S.pending;
ok("wrecked prompt",pd.mo.lvl==="wrecked"&&pd.choices.length===4&&/Sue/.test(pd.choices[0].text)&&p.cond<cond0-25,[pd.mo,p.cond]);
const D=pd.mo.dmg;ok("wrecked damage scales with value",D>=400000*.03&&D<=400000*.09);
m=c.money;rnd=()=>0;choose(0);ok("wrecked: winning a lawsuit pays out",c.money-m===-D+D,c.money-m);
p=setup(20,2000,0);vacate(p,"left");m=c.money;const D3=S.pending.mo.dmg;rnd=()=>.99;choose(0);ok("wrecked: losing costs deposit, fees and repairs",c.money<m-2000-D3,c.money-m);
p=setup(20,2000,0);vacate(p,"left");m=c.money;const D4=S.pending.mo.dmg;choose(3);ok("wrecked: let it go",c.money===m-2000-D4);
ok("repairs restore the condition",p.cond>=70,p.cond);
p=setup(20,2000,0);vacate(p,"left");m=c.money;const D5=S.pending.mo.dmg;choose(2);ok("wrecked: keep deposit, cover the rest",c.money===m-Math.max(D5,2000),c.money-m);
// lawsuit odds favor fair claims
ok("fair claim wins about 95%",Math.abs(suitOdds(1000,1000)-.95)<1e-9);
ok("asking less is even safer",suitOdds(500,1000)>.95);
ok("odds fall as the claim grows",suitOdds(1500,1000)<suitOdds(1000,1000)&&suitOdds(3000,1000)<suitOdds(1500,1000)&&suitOdds(10000,1000)<=.03,[suitOdds(1500,1000),suitOdds(3000,1000),suitOdds(10000,1000)]);
p=setup(20,2000,0);vacate(p,"left");pd=S.pending;
ok("wrecked rows have a consequence line",pd.choices.every(x=>x.sub)&&/95% chance to win/.test(pd.choices[0].sub),pd.choices[0].sub);
ok("second option is a custom claim",pd.choices[1].custom===true);
const D6=pd.mo.dmg;pd.mo.claim=D6*2;m=c.money;rnd=()=>.55;choose(1);ok("custom claim at 2x wins below 60%",c.money-m===-D6+D6*2,c.money-m);
p=setup(20,2000,0);vacate(p,"left");const D7=S.pending.mo.dmg;S.pending.mo.claim=D7*2;m=c.money;rnd=()=>.65;choose(1);ok("custom claim at 2x loses above 60%",c.money===m-D7-2000-suitFee(D7*2),c.money-m);
p=setup(20,2000,0);vacate(p,"left");const D8=S.pending.mo.dmg;S.pending.mo.claim=D8*1000;m=c.money;rnd=()=>.02;choose(1);ok("absurd claims are capped at 10x",c.money-m===-D8+D8*10,c.money-m);
// queue
p=setup(90,0,.9);const p2=JSON.parse(JSON.stringify(p));p2.addr="10 Test St";c.props.push(p2);vacate(c.props[0],"left");vacate(c.props[1],"left");
ok("second move-out waits in the queue",S.pending&&S.pq.length===1);choose(0);ok("queue advances",S.pending&&S.pending.mo.addr==="10 Test St"&&S.pq.length===0);choose(0);ok("queue empties",!S.pending);
// events
ok("new landlord events exist",TEN_EVENTS.length>=25,TEN_EVENTS.length);
p=setup(70,0,.5);rnd=()=>0;const E=TEN_EVENTS.findIndex(e=>/offers to buy/.test(e.t));
S.pending={kind:"tenant",id:"tenant",ref:"0",eid:E,choices:[{i:0,ok:true}]};m=c.money;choose(0);ok("selling to a tenant removes the property and pays you",c.props.length===0&&c.money>m+400000,[c.props.length,c.money-m]);
res`;
const out=vm.runInNewContext(src+"\n"+t,{__jobs:jobs,console,Math,JSON});
let bad=0;for(const [s,n,x] of out){console.log(s,n,x!==""?JSON.stringify(x):"");if(s==="FAIL")bad++}
process.exit(bad?1:0);
