// Bugs found by the 20,000-life playtest: zero health, retired CEOs, prison pay, bankruptcy text, out-of-date prompts, titles and wording.
const fs=require("fs"),vm=require("vm"),assert=require("assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
const engine=h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"));
vm.runInNewContext(engine+`
var ui={};
const fresh=(country="United States")=>{newLife("Test","Person","female",{country});S.pending=null;S.pq=[];S.verdict=null;S.bizM=null;ui={};const c=C();c.age=35;c.money=5e7;c.ed.stage="finished";c.job=null;c.people=[];c.home={type:"studio",value:0,mortgage:0,pay:0};c.drvAsked=true;return c};
const jail=c=>{c.prison={total:5,left:5,served:1,crime:"x",behave:50,name:"X"}};
const two=[{i:0,text:"a",ok:true},{i:1,text:"b",ok:true}];
let c;
// Zero health
for(let i=0;i<50;i++){c=fresh();c.st.health=0;ageUp();assert(!c.alive)}
c=fresh();c.st.health=0;S.pending={kind:"drive",choices:two};choose(1);assert(!c.alive);assert.equal(S.pending,null);
c=fresh();c.st.health=1;S.pending={kind:"drive",choices:two};choose(1);assert(c.alive);
// Retiring as a CEO, and starting a company in retirement
c=fresh();c.age=60;bizAction("foundDo|coffee");let r=retire();assert(!r.ok&&/Hand it over or sell it first/.test(r.m),JSON.stringify(r));assert(!c.retired);
c.biz.pub={price:1,shares:1};assert(/step down first/.test(retire().m));c.biz.pub=null;c.biz.hired=1;assert(/\. Step down first/.test(retire().m));c.biz=null;assert(retire().ok);assert.equal(bizStop(),"You're retired.");
// No salary in prison, and it comes back
c=fresh();bizAction("foundDo|coffee");c.biz.capital=1e7;c.biz.salary=2e5;c.biz.care="hire";c.bizPay=0;jail(c);c.age++;bizYear();assert.equal(c.bizPay,0);assert.equal(bizTake(c.biz),0);
c.prison=null;S.pending=null;S.pq=[];c.age++;bizYear();assert.equal(c.bizPay,2e5);
// Bankruptcy text
c=fresh();c.loan=20000;c.money=-9e5;bankrupt();assert.equal(c.loan,20000);assert(/Everything except your student loan/.test(S.log.at(-1).e.at(-1)[0]));
c=fresh();c.money=-9e5;bankrupt();assert(/Your debts were wiped out/.test(S.log.at(-1).e.at(-1)[0]));
// Out-of-date prompts
const ev=id=>EVENTS.find(e=>e.id===id);
c=fresh();const f=mkPerson("friend","male",30,null,60);c.people=[f];present(ev("nm_friend_loan"));assert.equal(S.pending.title,"A Loan for "+f.first);
let p=S.pending;assert(!stalePrompt(p));jail(c);assert(stalePrompt(p));c.prison=null;c.people=[];assert(stalePrompt(p));
S.pending={kind:"drive",choices:two};S.pq=[p,{kind:"meet",choices:two}];choose(1);assert.equal(S.pending.kind,"meet","skips the stale one, keeps the next");
c=fresh();assert(stalePrompt({kind:"bizev",ctx:{id:"review"}}));jail(c);for(const k of ["pressTour","carpet","meet","drive"])assert(stalePrompt({kind:k}));assert(!stalePrompt({kind:"award"}));
// Every title that names someone fills it in
for(const e of EVENTS)for(const m of (e.title||"").matchAll(/\\{(\\w+)\\}/g))assert(tokensOf(e).has(m[1]),e.id);
// Wording
for(const line of CARPET.arrive)for(const t of ["The Last Dinner","A Quiet Town","Glass Harbor"]){const s=cfill(line,{t});assert(!/the (the|a) /i.test(s),s);assert(s.includes(t.replace(/^(The|A) /,"")),s)}
c=fresh();c.job=null;c.retired=false;
// The down payment never beats the price of the house
c=fresh("Nigeria");apply(ev("a_house").choices[0].effects,{});assert(c.home.mortgage>=0);c=fresh("Nigeria");c.lastAge={};if(HOMES.starter.price<=30000)assert(!eligible(ev("a_house")));c=fresh();assert(eligible(ev("a_house")));
console.log("PASS playtest fixes");
`,{console,assert,Math,JSON,setTimeout});
