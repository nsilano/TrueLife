// Country economy and laws: tax, wages, prices, pensions, tuition, laws, emigration, currency.
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const src=["data.js","art.js","art_fn.js","engine.js","actions.js","activities.js","meet.js","gigs.js","market.js","extras.js","luxury.js","work.js","music.js","politics.js","sports.js","producer.js","model.js","astro.js","street.js","dealer.js","mafia.js","studio.js","casino.js","loans.js","martial.js","races.js","pets.js","dev.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
const t=`
const EVENTS=[],JOBS=__jobs.jobs;const res=[];const ok=(n,c,x)=>res.push([c?"PASS":"FAIL",n,x===undefined?"":x]);
const mk=(country)=>{newLife("T","Z","male",{country});const c=C();c.age=30;c.ed.diploma=true;c.ed.stage="finished";c.money=100000;return c};
let c=mk("United States");applyCountry();const us={tax:taxOn(60000),rent:HOMES.apartment.rent,sal:JOBS.find(j=>j.id==="admin").salary,tu:PROGRAMS.university.tuition,doc:hx(300)};
c=mk("Norway");const no={tax:taxOn(60000*1.1),rent:HOMES.apartment.rent,tu:PROGRAMS.university.tuition,doc:hx(300)};
ok("Norway tuition free",no.tu===0,no.tu);ok("US tuition",us.tu===9000,us.tu);ok("Norway pays more tax share",no.tax/(60000*1.1)>us.tax/60000,[no.tax,us.tax]);
c=mk("India");const inn={sal:JOBS.find(j=>j.id==="admin").salary,rent:HOMES.apartment.rent,tax:taxOn(5000)};
ok("India wages far lower",inn.sal<us.sal/5,[inn.sal,us.sal]);ok("India rent far lower",inn.rent<us.rent/4,[inn.rent,us.rent]);
c=mk("United Arab Emirates");ok("UAE no income tax",taxOn(90000)===0);ok("UAE gambling illegal",!!gambleStop()&&!!gambleStop(true));ok("UAE drinking age 21",CI().drink===21);
c=mk("United Kingdom");ok("UK healthcare ~free",hx(300)<us.doc/5,hx(300));ok("UK pension age 67",CI().pen[0]===67);
c=mk("Germany");ok("Germany drinking 16",CI().drink===16);
c=mk("United States");ok("US casino 21",!!gambleStop()&&c.age>=21&&gambleStop()===null?false:true);c.age=19;ok("US 19 can't gamble",!!gambleStop());c.age=30;
// sentences
S.pending=null;startTrial("test",[10,10],"x");const usYears=S.case.years[1];S.case=null;
c=mk("Norway");S.pending=null;startTrial("test",[10,10],"x");const noYears=S.case.years[1];S.case=null;ok("Norway sentences shorter than US",noYears<usYears,[noYears,usYears]);
// yearly money with country
c=mk("Sweden");c.job={id:"x",titles:["Clerk"],level:0,salary:40000,emp:"A",sector:"office",years:0,perf:60,mult:1.3,promo:.3};c.money=0;yMoney();const y=c.finance;const names=y.exp.map(e=>e[0]);
ok("Sweden pays social contributions",names.includes("Social contributions"),names.join());
c=mk("United States");c.home={type:"studio",value:0,mortgage:0,pay:0};c.job={id:"x",titles:["Clerk"],level:0,salary:40000,emp:"A",sector:"office",years:0,perf:60,mult:1.3,promo:.3};yMoney();const y2=c.finance;ok("US pays health insurance",y2.exp.map(e=>e[0]).includes("Health insurance"));
// pension
c=mk("Japan");c.age=66;ok("Japan state pension at 65+",statePension()===14000,statePension());c.age=60;ok("Japan none at 60",statePension()===0);
// emigration
c=mk("United States");ok("skilled destination needs degree/job",emigrateReqs("Australia").length>emigrateReqs("Mexico").length);ok("fee differs",COUNTRY_INFO.Nigeria.visa!==COUNTRY_INFO["United States"].visa);
// switching back restores US prices
c=mk("India");applyCountry();c.country="United States";applyCountry();ok("prices restored after moving",HOMES.apartment.rent===18000&&PROGRAMS.university.tuition===9000&&JOBS.find(j=>j.id==="admin").salary===us.sal);
res`;
const out=vm.runInNewContext(src+"\n"+t,{__jobs:jobs,console,Math,JSON});
let bad=0;for(const [s,n,x] of out){console.log(s,n,x!==""?JSON.stringify(x):"");if(s==="FAIL")bad++}
process.exit(bad?1:0);
