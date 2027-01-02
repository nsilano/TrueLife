// Generations: estate tax per country, continuing as a child, wills, the family line.
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const src=["data.js","art.js","art_fn.js","engine.js","actions.js","activities.js","meet.js","gigs.js","market.js","extras.js","luxury.js","work.js","music.js","politics.js","sports.js","producer.js","model.js","astro.js","street.js","dealer.js","mafia.js","studio.js","casino.js","loans.js","martial.js","races.js","pets.js","dev.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
const t=`
const EVENTS=[],JOBS=__jobs.jobs;const res=[];const ok=(n,c,x)=>res.push([c?"PASS":"FAIL",n,x===undefined?"":x]);
function setup(country){newLife("Ann","Rich","female",{country});const c=C();S.pending=null;c.age=80;c.money=0;c.invest=0;c.props=[];c.items=[];c.garage=[];c.car=null;c.cars=[];c.loans=[];c.loan=0;c.home={type:"parents",value:0,mortgage:0,pay:0};
 const k1=mkPerson("child","male",50,c.last,80),k2=mkPerson("child","female",12,c.last,70),sp=mkPerson("spouse","male",78,"Rich",70);k1.smarts=77;c.people.push(k1,k2,sp);return{c,k1,k2,sp}}
// US: no tax under the exemption
let {c,k1,k2,sp}=setup("United States");c.money=5e6;die("old age");
let P=estatePlan();ok("US: no estate tax under $13.99M",P.tax===0&&P.cash===5e6,P);
ok("no will: cash split between spouse and 2 kids",heirShare(k1.id).cash===Math.floor(5e6/3));
// US: tax above the exemption
({c,k1,k2,sp}=setup("United States"));c.money=24e6;die("old age");P=estatePlan();ok("US: 40% above the exemption",P.tax===Math.round((24e6-13990000)*.4),P.tax);
// UK
({c,k1,k2,sp}=setup("United Kingdom"));c.money=1e6;die("old age");P=estatePlan();ok("UK: 40% above 410K",P.tax===Math.round((1e6-410000)*.4),P.tax);
// No estate tax country
({c,k1,k2,sp}=setup("Canada"));c.money=5e7;die("old age");ok("Canada: no estate tax",estatePlan().tax===0&&/no estate tax/.test(estateWord()));
// Assets get sold when cash can't cover the tax
({c,k1,k2,sp}=setup("United Kingdom"));c.props=[{type:"condo",name:"Condo",addr:"9 Lake Ave",beds:2,baths:1,value:300000,mortgage:0,pay:0,cond:60,rented:false},{type:"villa",name:"Villa",addr:"1 Hill Rd",beds:5,baths:4,value:1e6,mortgage:0,pay:0,cond:60,rented:false}];c.money=3e5;die("old age");
P=estatePlan();ok("not enough cash: cheapest property sold first",P.sold.length===1&&P.sold[0].n==="9 Lake Ave"&&P.taxPaid===P.tax,P.sold.map(x=>x.n));
// Continue as the adult son
const peopleBefore=c.people.length;let r=continueAs(k1.id);const n=C();
ok("continue as a child",r.ok&&n.alive&&n.first===k1.first&&n.age===50&&S.gen===2,r.m);
ok("child keeps the unsold property",n.props.length===1&&n.props[0].addr==="1 Hill Rd");
ok("dead parent and other parent and sibling in family",n.people.some(p=>p.rel==="mother"&&!p.alive&&p.first==="Ann")&&n.people.some(p=>p.rel==="father"&&p.alive)&&n.people.some(p=>p.rel==="sibling"&&p.id===k2.id));
ok("family line records the parent",S.tree.length===1&&S.tree[0].first==="Ann"&&S.tree[0].gen===1);
ok("adult heir has finished school and their own place",n.ed.diploma&&n.home.type==="studio");
ok("smarts carried from the child",n.iq===77);
ok("log explains the estate",S.log[0].e.some(e=>/estate tax/.test(e[0]))&&S.log[0].e.some(e=>/inherited/.test(e[0])),S.log[0].e.map(e=>e[0]));
// Will to someone else: child gets nothing
({c,k1,k2,sp}=setup("United States"));c.money=1e6;c.heir=k2.id;die("old age");ok("will: other child gets nothing",heirShare(k1.id).cash===0&&!heirShare(k1.id).assets);
r=continueAs(k2.id);ok("will: heir gets everything",C().money===1e6&&C().ed.stage==="middle",C().money);
// Minor inherits the family home as a property
({c,k1,k2,sp}=setup("United States"));c.home={type:"colonial",value:500000,mortgage:100000,pay:9000};die("old age");continueAs(k2.id);
ok("minor: family home becomes a property",C().props.length===1&&C().props[0].value===500000&&C().home.type==="parents",C().props);
// Generation 3
C().age=70;C().people.push(mkPerson("child","male",40,C().last,70));die("old age");r=continueAs(heirKids()[0].id);ok("third generation",S.gen===3&&S.tree.length===2,S.gen);
// Can't continue while alive or with a stranger
ok("can't continue while alive",!continueAs("nope").ok);
ok("accomplishments + summary",Array.isArray(lifeAccomplishments())&&/was born in/.test(lifeSummary()));
// Every country has an estate rule
ok("all countries have est",Object.values(COUNTRY_INFO).every(x=>Array.isArray(x.est)&&x.est.length===2));
res`;
const out=vm.runInNewContext(src+"\n"+t,{__jobs:jobs,console,Math,JSON});
let bad=0;for(const [s,n,x] of out){console.log(s,n,x!==""?JSON.stringify(x):"");if(s==="FAIL")bad++}
process.exit(bad?1:0);
