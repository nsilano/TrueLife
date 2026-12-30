// Acting and business connect to the rest of life: held prompts, taxes, family, health, divorce, prison, collapse, heirs.
const fs=require("fs"),vm=require("vm"),assert=require("assert/strict"),{chromium}=require("playwright");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
const engine=h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"));
vm.runInNewContext(engine+`
var ui={};
const fresh=()=>{newLife("Test","Person","female",{country:"United States"});S.pending=null;S.pq=[];S.verdict=null;S.bizM=null;ui={};const c=C();c.age=30;c.money=5e7;c.ed.stage="finished";c.job=null;c.people=[];c.home={type:"studio",value:0,mortgage:0,pay:0};c.drvAsked=true;return c};
// Every business plays its own way now, so chocolate is made ordinary here to test what all companies share.
delete BIZ_PLAY.chocolate;
const firm=(id="chocolate")=>{bizAction("foundDo|"+id);return C().biz};
const star=c=>{c.actor={skill:80,renown:60,rep:80,credits:[],agent:null};return c.actor};
const film=(o={})=>({title:"Glass Harbor",role:"Lead",part:"Mara Vale",genre:"Drama",studio:"Test",year:C().age,rate:1e6,cut:0,score:80,script:80,perf:50,cast:[],pop:60,fame:50,budget:4e7,share:0,...o});
let c,b;
// Work status
c=fresh();assert(!hasWork());assert(factors().F.mood.some(x=>x[0]==="Unemployed"));b=firm();assert(hasWork());assert(!factors().F.mood.some(x=>x[0]==="Unemployed"));assert(factors().F.stress.some(x=>x[0]==="Running a company"));
c=fresh();star(c).film=film();assert(factors().F.stress.some(x=>x[0]==="On set"));
// Pay is listed, taxed once and never counted twice
c=fresh();star(c).credits=[{title:"A",role:"Lead",age:30,net:1e6}];c.money=1e6;yMoney();assert(c.finance.exp.some(x=>x[0]==="Income tax"&&x[1]>1e5));assert(c.money<1e6);const m1=c.money;yMoney();assert(!c.finance.inc.some(x=>/Acting/.test(x[0])));
c=fresh();b=firm();b.capital=1e6;b.salary=2e5;c.age++;bizYear();assert(c.bizPay===2e5);const m2=c.money;yMoney();assert(c.finance.inc.some(x=>x[0]==="CEO salary"&&x[1]===2e5));assert(c.money<m2);assert(!c.finance.inc.some(x=>x[0]==="Unemployment assistance"));
// Career prompts no longer block ordinary life
let both=0,life=0;for(let n=0;n<300;n++){c=fresh();star(c).film=film();ageUp();const all=[S.pending,...S.pq].filter(Boolean).map(p=>p.kind);if(all.some(k=>["pressTour","carpet","award","industry"].includes(k)))both++;if(all.some(k=>["event","meet"].includes(k)))life++}
assert(both>210,"career prompts "+both);assert(life>60,"life events beside career prompts "+life);
// Your own nominations always reach you
c=fresh();star(c);queueP({kind:"award",step:0,ctx:{t:"A",nm:"B",noms:[{kind:"mine",cat:"Best",odds:20}]},choices:opts("Go","Stay")});queueP({kind:"universe",choices:opts("a","b")});c.actor.universe={stage:"x"};{const keep=S.pending;actorAnnual();assert([S.pending,...S.pq].includes(keep))}
// Strangers from a set leave quietly
c=fresh();star(c);c.people=[mkPerson("cast",null,95,null,30)];c.people[0].actorContact=true;const mood=c.st.mood;yPeople();c.age++;yPeople();assert.equal(c.people.length,0);
// Salary cannot drain a loan, one loan a year, bankruptcy clears loans and blocks new ones
c=fresh();b=firm();b.capital=1e6;bizAction("loanDo",{pf1:1e5});assert(b.loan>0);const owed=b.loan;S.pending=null;bizAction("loanDo",{pf1:1e5});assert.equal(b.loan,owed);bizAction("salaryDo",{pf1:1e9});assert(b.salary<=Math.max(px(20000),b.capital),"the cash is the only limit without a board");
b.loan=0;b.net=1e9;b.capital=1e12;bizAction("salaryDo",{pf1:5e11});assert.equal(b.salary,5e11,"no limit without debt");
c=fresh();b=firm();c.money=-5e8;c.loans=[{id:"L1",name:"x",orig:1,bal:5e6,rate:.1,pay:1,left:3}];bankrupt();assert.equal(c.biz,null);assert.equal(c.loans.length,0);assert.equal(loanLimit(),0);c.age+=8;c.money=1e6;assert(loanLimit()>0);
// Demand drifts
{let big=0,n=0;c=fresh();let was=bizMarket().d.chocolate;for(let i=0;i<300;i++){c.age++;const d=bizMarket().d.chocolate;if(Math.abs(d-was)>30)big++;was=d}assert.equal(big,0)}
// Overpricing ordinary goods costs the brand, cheap prices build it
const brandAfter=k=>{let t=0;for(let n=0;n<40;n++){c=fresh();b=firm();b.capital=1e9;for(const p of b.products){p.sup.q=60;p.price*=k}b.brand=0;c.age++;bizYear();t+=b.brand}return t/40};assert(brandAfter(1.6)<-8);assert(brandAfter(.85)>2);
// Bank meeting before collapse, then collapse with consequences
c=fresh();b=firm();b.capital=-1e9;c.age++;bizYear();assert.equal(S.pending.ctx.id,"bank");assert(c.biz);choose(3);S.pending=null;S.pq=[];const cs=creditScore();c.st.mood=60;c.age++;bizYear();assert.equal(c.biz,null);assert.equal(S.pending.ctx.id,"wages");assert(c.st.mood<=40);assert(creditScore()<cs);const kar=c.karma;choose(1);assert(c.karma<=kar);assert.equal(c.bizPast.length,1);
c=fresh();b=firm();b.capital=-5e4;bizBank(b);choose(2);assert.equal(Math.round(b.own),70);assert(b.capital>=0);
// Prison: someone has to run it
c=fresh();b=firm();b.capital=1e7;c.people=[mkPerson("spouse",null,30,null,80)];c.prison={total:3,left:3,served:0,crime:"x",behave:50};c.age++;bizYear();assert.equal(S.pending.ctx.id,"care");choose(0);assert.equal(b.care,"family");S.pending=null;S.pq=[];c.age++;bizYear();assert(!S.pending||S.pending.ctx.id!=="care");
// Divorce reaches the company
c=fresh();b=firm();c.people=[mkPerson("spouse",null,30,null,50)];interact("breakup",c.people[0].id);assert.equal(S.pending.ctx.id,"split");choose(0);assert.equal(Math.round(b.own),70);assert(Math.abs(b.own+b.holders.reduce((s,x)=>s+x.pct,0)-100)<.01);
// A scandal and an arrest follow you to the office
c=fresh();b=firm();b.brand=20;actorArrestFallout(true);assert.equal(b.brand,5);
// Every life prompt, every choice
const need=new Set(["fit","clash","set","wed","name"]),seen={};
for(let n=0;n<900;n++){c=fresh();const k=n%5;if(k===0){c.stress=95;star(c).film=film();actorLink(c.actor.film,false)}if(k===1){star(c).film=film();if(n%2)firm();else c.job={id:"x",titles:["Clerk"],level:0,salary:5e4,perf:60,sector:"office"};actorLink(c.actor.film,false)}
 if(k===2){c.people=[mkPerson("spouse",null,30,null,80)];star(c).film=film();actorLink(c.actor.film,false)}if(k===3){b=firm();b.years=3;c.people=[mkPerson("spouse",null,30,null,40)];lifeLink(0)}if(k===4){c.famName={from:"Ada",fame:12};lifeLink(0)}
 const p=S.pending;if(!p)continue;const i=n%3%p.choices.length;(seen[p.ctx.id]||(seen[p.ctx.id]=new Set())).add(i);if(p.choices[i].ok){const before=clone(c);choose(i);assert(JSON.stringify(before)!==JSON.stringify(c),p.ctx.id+i+" changes nothing")}}
for(const k of need)assert(seen[k]?.size>=2,k+" never appeared");
// Heirs
c=fresh();b=firm();b.capital=2e6;b.years=9;c.age=70;star(c).credits=Array.from({length:6},(_,i)=>({title:"F"+i,role:"Lead",age:60+i,net:1e5,perf:70+i}));c.actor.residLast=9000;const kid=mkPerson("child",null,30,"Person",80);c.people=[kid];
assert(lifeAccomplishments().some(x=>x==="Acted in 6 productions"));assert(lifeAccomplishments().some(x=>x.startsWith("Ran ")));assert(graveCareer().startsWith("CEO of"));die("old age");assert(!obituary().join().includes("steady job"));
continueAs(kid.id);assert.equal(C().biz,b);assert.equal(C().royal.pay,4500);assert(C().famName);ageUp();assert([S.pending,...S.pq].filter(Boolean).some(p=>p.kind==="link"&&p.ctx.id==="name"));
c=fresh();b=firm();const young=mkPerson("child",null,9,"Person",80);c.people=[young];const stake=bizStake(b);die("old age");continueAs(young.id);assert(!C().biz);assert(C().money>=stake*.85);
console.log("PASS engine: work status, taxes, prompts, market, bank, prison, divorce, heirs");
`,{console,assert});
(async()=>{const br=await chromium.launch(),p=await br.newPage({viewport:{width:375,height:667}}),errs=[];p.on("pageerror",e=>errs.push(e.message));
const dir=process.env.SHOT_DIR||"/tmp",i=h.lastIndexOf("}"),pa=dir+"/career_life.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={C,ui,S:()=>S,renderMain,opts,run:x=>eval(x)};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
const make={fit:'c.stress=95;while(!S.pending)actorLink(f,false)',clash:'c.stress=20;c.job={id:"x",titles:["Clerk"],level:0,salary:50000,perf:60,sector:"office"};while(!S.pending){f.clash=0;actorLink(f,false)}',clashBiz:'c.stress=20;c.job=null;while(!S.pending){f.clash=0;actorLink(f,false)}',set:'c.stress=20;c.biz=null;c.setAge=null;while(!S.pending){c.setAge=null;actorLink(f,false)}',wed:'c.biz.years=3;while(!S.pending){c.biz.wed=null;lifeLink(0)}',name:'c.famName={from:"Ada",fame:12};lifeLink(0)',care:'c.prison={total:3,left:3,served:0,crime:"x",behave:50};bizCareAsk(c.biz)',split:'splitCompany(c.people[0])',wages:'bizCollapse(c.biz)',bank:'c.biz.capital=-500000;c.biz.locs=6;bizBank(c.biz)'};
for(const [k,code] of Object.entries(make)){let n=3;for(let x=0;x<n;x++){
 await p.evaluate(code=>T.run('{const c=C();S.pending=null;S.pq=[];S.verdict=null;S.case=null;c.prison=null;c.age=30;c.st.health=90;c.addict.alcohol=0;c.money=5e7;c.people=[mkPerson("spouse",null,30,null,70),mkPerson("child",null,6,null,70)];c.job=null;c.biz=null;bizCreate("chocolate","Harbor Lane",3,200000,640000);const f={title:"Glass Harbor and the Long Night",role:"Lead",part:"Mara Vale",genre:"Drama",studio:"Test",year:30,rate:1e6,cut:0,score:80,script:80,perf:50,cast:[],pop:60,fame:50,budget:4e7,share:0};c.actor={skill:80,renown:60,rep:80,credits:[],agent:null,film:f};'+code+';ui.modal=null;ui.buy=null;renderMain()}'),code);
 await p.waitForTimeout(60);const btn=p.locator('#mdl [data-a="choose"]');n=await btn.count();assert(n>=2,k+" buttons");
 if(!x){const r=await p.evaluate(()=>{const m=document.getElementById("mdl");return[m.scrollHeight,m.clientHeight,m.getBoundingClientRect().top,m.getBoundingClientRect().bottom]});assert(r[0]<=r[1]+2&&r[2]>=0&&r[3]<=668,k+" fits "+r);await p.screenshot({path:dir+"/link_"+k+".png"})}
 if(await btn.nth(x).isDisabled())continue;const before=await p.evaluate(()=>T.S().pending.ctx.id);await btn.nth(x).click();await p.waitForTimeout(60);assert(await p.evaluate(b=>T.S().pending?.ctx?.id!==b,before),k+" "+x+" resolves")}}
assert.deepEqual(errs,[]);console.log("PASS every life prompt opens, fits 375x667 and answers to a tap");await br.close()})().catch(e=>{console.error(e);process.exit(1)});
