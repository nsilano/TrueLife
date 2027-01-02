// Country economy and laws: tax, wages, prices, pensions, tuition, laws, emigration, currency.
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const src=["data.js","art.js","art_fn.js","engine.js","actions.js","activities.js","meet.js","gigs.js","market.js","extras.js","luxury.js","work.js","music.js","politics.js","sports.js","producer.js","model.js","astro.js","street.js","dealer.js","mafia.js","studio.js","casino.js","loans.js","martial.js","races.js","pets.js","dev.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
const t=`
const EVENTS=[],JOBS=__jobs.jobs;const res=[];const ok=(n,c,x)=>res.push([c?"PASS":"FAIL",n,x===undefined?"":x]);
const mk=(country)=>{newLife("T","Z","male",{country});const c=C();c.age=30;c.ed.diploma=true;c.ed.stage="finished";c.money=100000;return c};
let c=mk("United States");c.age=30;
const r0=lottery();ok("lottery opens a prompt",r0.ask&&r0.ask.a==="lotbuy"&&r0.ask.buttons.length===3,r0.ask&&r0.ask.buttons.map(b=>b[1]));
c.money=50;const r1=lottery();ok("poor player only sees 1 ticket",r1.ask&&r1.ask.buttons.map(b=>b[1]).join()==="1,0");
c.money=1000;const m0=c.money;const b1=lotteryBuy(10);ok("10 tickets cost $100",(m0-c.money===100||b1.m.includes("in all")||b1.m.includes("jackpot"))&&(b1.m.includes(money(100))||b1.m.includes("jackpot"))&&c.yr.lottery===1&&b1.ok!==false,[m0,c.money]);
const r2=lottery();ok("one play per year",r2.ok===false&&/already/.test(r2.m),r2.m);
ok("second buy refused",lotteryBuy(1).ok===false);
c.yr=newYear();c.money=1000;const m1=c.money;lotteryBuy(1);ok("1 ticket",m1-c.money<=10&&c.yr.lottery===1);
ok("bad count refused",(c.yr=newYear(),lotteryBuy(5).ok===false));
c.yr=newYear();c.money=1000;{const n=S.log.reduce((a,y)=>a+y.e.length,0);act(0,()=>lottery());ok("opening the prompt adds nothing to the life log",S.log.reduce((a,y)=>a+y.e.length,0)===n)}
c=mk("Egypt");c.age=30;ok("illegal in Egypt",lottery().ok===false);
ok("lottery is a top-level activity",ACTS.find(a=>a.id==="lottery").grp===null);
res`;
const out=vm.runInNewContext(src+"\n"+t,{__jobs:jobs,console,Math,JSON});
let bad=0;for(const [s,n,x] of out){console.log(s,n,x!==""?JSON.stringify(x):"");if(s==="FAIL")bad++}
process.exit(bad?1:0);
