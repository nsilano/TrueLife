// Regression tests for annual rental cash flow and upkeep.
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const src=["data.js","art.js","art_fn.js","engine.js","actions.js","activities.js","meet.js","gigs.js","market.js","extras.js","luxury.js","work.js","music.js","politics.js","sports.js","producer.js","model.js","astro.js","street.js","dealer.js","mafia.js","studio.js","casino.js","loans.js","martial.js","races.js","pets.js","dev.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
const t=`
const EVENTS=[],JOBS=__jobs.jobs;const res=[];const ok=(n,c,x)=>res.push([c?"PASS":"FAIL",n,x===undefined?"":x]);
newLife("T","Z","male",{country:"Singapore"});const c=C();c.age=35;c.money=9e7;c.pm=null;
const mk=(value=16800000)=>{const p={type:"villa",name:"Villa",addr:"7 Old Rd",beds:3,baths:2,value,mortgage:0,pay:0,cond:80};ensureTenant(p);Object.assign(p.tn,{term:1,sat:90,close:90,cr:800,crim:0,pet:"none",inc:p.tn.rent*30,depHeld:0});return p};
ok("value and condition scale upkeep",upkeepOf({value:100000,cond:100})===80&&upkeepOf({value:100000,cond:80})===104&&upkeepOf({value:1000000,cond:80})===1040&&upkeepOf({value:100000,cond:0})===200);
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
// Legacy contracts correct once, without changing held deposits or affordability.
let old=mk(1000000);Object.assign(old.tn,{rent:6500,inc:195000,term:3,depHeld:6500});delete old.tn.rentBalance;d.props=[old];S.rng=123;
const oldRent=tickRental(old),newRent=old.tn.rent;tickRental(old);
ok("legacy rent adjusts once, deposit stays unchanged",oldRent===120000&&newRent===10000&&old.tn.rent===10000&&old.tn.inc===300000&&old.tn.depHeld===6500);
const balances=[];
for(const financed of [false,true]){
 let sum=[0,0,0,0],counts=[1,2,5,10];
 for(let seed=1;seed<=60;seed++){
  for(let j=0;j<counts.length;j++){
   newLife("T","Z","male",{country:"Singapore"});const c=C();c.age=35;c.money=9e8;S.rng=seed;c.pm={lvl:3,pct:12,skill:92,name:"Manager"};
   c.props=Array.from({length:counts[j]},(_,i)=>{const v=[150000,1000000,16800000][i%3],p=mk(v);p.addr=i+" Road";p.tn.term=2;if(financed)Object.assign(p,{mortgage:Math.round(v*.8),pay:Math.round(v*.8*.0726)});return p});
   let total=0;for(let yr=0;yr<6;yr++){c.age++;NOTICES.length=0;yMoney();const rows=NOTICES.find(x=>x.title==="Real Estate Portfolio")?.rows;if(rows)total+=Number(rows[3][1].replace(MINUS,"-").replace(/[^0-9-]/g,""));else{const expenses=c.finance.exp.filter(x=>/^(Upkeep: Villa|Property tax: Villa|Rental repairs & care: Villa|Mortgage: Villa|Property manager)$/.test(x[0])).reduce((s,x)=>s+x[1],0);total-=expenses}}
   sum[j]+=total/60/6;
  }
 }
 balances.push({financed,annual:sum.map(Math.round)});
 ok("larger "+(financed?"financed":"cash-owned")+" portfolios earn more over six years",sum[0]>0&&sum.every((v,i)=>!i||v>sum[i-1]),sum.map(Math.round));
}
let filled=0,noRent=0;
for(let seed=1;seed<=60;seed++){
 newLife("T","Z","male",{country:"Singapore"});const c=C();c.age=35;c.money=9e8;S.rng=seed;c.pm={lvl:3,pct:12,skill:92,name:"Manager"};
 c.props=[{type:"villa",name:"Villa",addr:"7 Old Rd",value:1000000,mortgage:0,pay:0,cond:90,rented:false}];NOTICES.length=0;yMoney();
 const p=c.props[0];if(p.tn){filled++;const r=c.finance.inc.find(x=>x[0]==="Rent: Villa");if(r?.[1]!==p.tn.rent*10)noRent++}
}
ok("manager fills vacancies with ten months of current-year rent",filled>=35&&noRent===0,{filled,noRent});
res`;
const out=vm.runInNewContext(src+"\n"+t,{__jobs:jobs,console,Math,JSON});
let bad=0;for(const [s,n,x] of out){console.log(s,n,x!==""?JSON.stringify(x):"");if(s==="FAIL")bad++}
process.exit(bad?1:0);
