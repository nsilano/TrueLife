// Regression tests for annual rental cash flow and upkeep.
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const src=["data.js","art.js","art_fn.js","engine.js","actions.js","activities.js","meet.js","gigs.js","market.js","extras.js","work.js","casino.js","loans.js","martial.js","races.js","pets.js","dev.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
const t=`
const EVENTS=[],JOBS=__jobs.jobs;const res=[];const ok=(n,c,x)=>res.push([c?"PASS":"FAIL",n,x===undefined?"":x]);
newLife("T","Z","male",{country:"Singapore"});const c=C();c.age=35;c.money=9e7;c.pm=null;
const mk=(value=16800000)=>{const p={type:"villa",name:"Villa",addr:"7 Old Rd",beds:3,baths:2,value,mortgage:0,pay:0,cond:80};ensureTenant(p);Object.assign(p.tn,{term:1,sat:90,close:90,cr:800,crim:0,pet:"none",inc:p.tn.rent*30,depHeld:0});return p};
ok("value and condition scale upkeep",upkeepOf({value:100000,cond:100})===300&&upkeepOf({value:100000,cond:80})===400&&upkeepOf({value:1000000,cond:80})===4000&&upkeepOf({value:100000,cond:0})===800);
let departed=0,late=0,early=0,bad=0;
for(let seed=1;seed<=100;seed++){S.rng=seed;S.pending=null;S.pq=[];let p=mk();c.props=[p];const rent=p.tn.rent;const r=tickRental(p);if(!p.tn)departed++;if(r!==12*rent)bad++}
ok("lease expiry preserves twelve months of rent",departed>0&&bad===0,{departed,bad});
bad=0;
for(let seed=1;seed<=100;seed++){S.rng=seed;S.pending=null;S.pq=[];let p=mk();c.props=[p];p.tn.term=3;p.tn.cr=400;const rent=p.tn.rent,r=tickRental(p);if(p.tn.late){late++;if(r!==10*rent)bad++}else if(r!==12*rent)bad++}
ok("late rent loses two months only",late>0&&bad===0,{late,bad});
bad=0;
for(let seed=1;seed<=100;seed++){S.rng=seed;S.pending=null;S.pq=[];let p=mk();c.props=[p];Object.assign(p.tn,{term:3,sat:0,close:0,rent:p.tn.rent*3});const rent=p.tn.rent,r=tickRental(p);if(!p.tn){early++;if(r!==4*rent&&r!==6*rent)bad++}}
ok("early departure pays partial year",early>0&&bad===0,{early,bad});
ok("vacant home pays no rent",tickRental({rented:false,value:1000000,cond:80})===0);
const p=mk();ok("monthly cost includes property tax",propMonthly(p)===Math.round((upkeepOf(p)+propertyTax(p))/12)&&propMonthly(p,false)===Math.round(upkeepOf(p)/12));
newLife("T","Z","male",{country:"Singapore"});const d=C();d.age=35;d.money=9e7;d.home={type:"villa",name:"Villa",addr:"Home",value:20000000,cond:80,pay:0,mortgage:0};d.props=[mk(),mk(12000000)];d.pm={lvl:1,pct:6,skill:55,name:"Manager"};d.props.forEach(p=>p.tn.term=3);
S.rng=123;S.pending=null;NOTICES.length=0;yMoney();
const rev=d.finance.inc.filter(x=>x[0]==="Rent: Villa").reduce((s,x)=>s+x[1],0),bills=d.finance.exp.filter(x=>/^(Upkeep: Villa|Property tax: Villa|Rental repairs & care: Villa|Mortgage: Villa|Property manager)$/.test(x[0])).reduce((s,x)=>s+x[1],0);
const report=NOTICES.find(x=>x.title==="Real Estate Portfolio");
ok("luxury rentals are profitable, report includes fees and excludes home upkeep",rev>bills&&report.rows[1][1]===money(rev)&&report.rows[2][1]===money(bills)&&report.rows[3][1]===money(rev-bills),{rev,bills,net:rev-bills,rows:report.rows});
res`;
const out=vm.runInNewContext(src+"\n"+t,{__jobs:jobs,console,Math,JSON});
let bad=0;for(const [s,n,x] of out){console.log(s,n,x!==""?JSON.stringify(x):"");if(s==="FAIL")bad++}
process.exit(bad?1:0);
