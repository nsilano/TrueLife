// Business career: start, buy, run and sell a company through real taps.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:1}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(4000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=dir+"/biz.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={bizStaff,bizCrew1,bizInd,C,ui,bizHeads,S:()=>S,renderMain,BIZ_PLAY,ageUp,netWorth,bizValue,bizForecast,BIZ_IND,bizAction,bizMarket};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v)=>{console.log((v?"PASS ":"FAIL ")+n);if(!v)f++};
const clear=async()=>{for(let k=0;k<6&&await p.isVisible("#modal");k++){const x=p.locator('#modal [data-a="okmodal"]:visible,#modal .opts button:visible,#modal [data-a="closebuy"]:visible');if(!await x.count())break;await x.last().click();await p.waitForTimeout(120)}};
const stack=s=>p.evaluate(s=>{T.ui.modal=null;T.ui.buy=null;T.ui.stack=s;T.renderMain()},s);
const tap=async x=>{await p.click(`#pgbody [data-x="${x}"]`);await p.waitForTimeout(120)};
const fits=async n=>{const r=await p.evaluate(()=>{const m=document.getElementById("mdl");return{h:m.scrollHeight,c:m.clientHeight,b:m.getBoundingClientRect().bottom}});ok(n+" prompt fits the screen",r.h<=r.c+2&&r.b<=668);if(!(r.h<=r.c+2&&r.b<=668)){console.log("  "+JSON.stringify(r));await p.screenshot({path:dir+"/b_toobig.png"})}};
await p.evaluate(()=>{const c=T.C();c.age=30;c.money=5e7;c.job=null;T.S().pending=null;T.S().pq=[]});
await stack([{id:"work"},{id:"special"}]);await tap("business");await tap("bizindustries");
ok("kinds of business",await p.locator('#pgbody [data-x^="bizindustries|"]').count()===13);await p.screenshot({path:dir+"/b_ind.png"});await tap("bizindustries|food");ok("food businesses",await p.locator('#pgbody [data-a="biz"]').count()===10);await p.screenshot({path:dir+"/b_food.png"});
// Every business plays its own way now, so all of them are made ordinary here to test what all companies share.
await p.evaluate(()=>{for(const k in T.BIZ_PLAY)delete T.BIZ_PLAY[k];window.devBizFound=id=>{T.bizAction("foundDo|"+id);const b=T.C().biz;if(b){b.staff=T.bizStaff(id,Math.min(24,T.bizCrew1(T.bizInd(id))));delete b.crew}}});
await tap("found|chocolate");await fits("start");await p.screenshot({path:dir+"/b_start.png"});
await p.fill("#coname","Cocoa Works");await p.click('#mdl [data-x="foundDo|chocolate"]');await p.waitForTimeout(200);await fits("salary");await p.click('#mdl [data-x="salaryDo"]');await clear();
await p.evaluate(()=>{const b=T.C().biz;b.staff=T.bizStaff(b.ind,4);delete b.crew});ok("company created",await p.evaluate(()=>!!T.C().biz&&T.C().biz.ind==="chocolate"&&T.ui.stack.at(-1).id==="biz"));await p.screenshot({path:dir+"/b_company.png"});
for(const x of ["me","industry","sheet","bonus","consult","facilities","invest","payroll","salary","team","valuation","sell","newProduct"]){await stack([{id:"work"},{id:"biz"}]);await tap(x);ok(x+" opens a prompt",await p.isVisible("#modal"));await fits(x);
 if(["consult","payroll","team","newProduct"].includes(x)){await p.locator("#mdl .opts button").first().click();await p.waitForTimeout(150);await clear()}}
await stack([{id:"work"},{id:"biz"}]);await p.locator('#pgbody [data-x^="bizproduct|"]').first().click();const pid=await p.evaluate(()=>T.C().biz.products[0].id);
for(const x of ["rating","plan","rebrand","retire"]){await stack([{id:"work"},{id:"biz"},{id:"bizproduct",arg:pid}]);await p.locator(`#pgbody [data-x="${x}|${pid}"]`).first().click();await p.waitForTimeout(120);ok(x+" opens",await p.isVisible("#modal"));await fits(x);if(x==="plan"){await p.click(`#mdl [data-x="planDo|${pid}"]`);await clear()}}
await stack([{id:"work"},{id:"biz"},{id:"bizstaff"}]);await tap("hire");await fits("hire");await p.locator("#bzhire").fill("1");await p.click('#mdl [data-x="hireDo"]');await clear();ok("hired",await p.evaluate(()=>T.C().biz.staff.length===5));
const sid=await p.evaluate(()=>T.C().biz.staff[0].id);
for(const k of ["compliment","recognize","bonus","spy","warn","yell"]){await stack([{id:"work"},{id:"biz"},{id:"bizemp",arg:sid}]);await tap(`emp_${k}|${sid}`);ok(k+" gives a result",await p.isVisible("#modal"));await clear()}
await stack([{id:"work"},{id:"biz"},{id:"bizemp",arg:sid}]);await tap(`emp_fire|${sid}`);await p.click(`#mdl [data-x="fireDo|${sid}"]`);await clear();ok("fired",await p.evaluate(()=>T.C().biz.staff.length===4));
await stack([{id:"work"}]);ok("occupation shows CEO row",(await p.textContent("#pgbody")).includes("CEO of "));
ok("a year of business writes a report",await p.evaluate(()=>{T.S().pending=null;T.S().pq=[];T.ageUp();return !T.C().biz||T.C().biz.reports.length===1}));await p.evaluate(()=>{T.S().pending=null;T.S().pq=[]});
ok("company counts toward net worth",await p.evaluate(()=>T.netWorth()-T.C().money>0));
await stack([{id:"work"},{id:"biz"}]);await tap("sell");await p.click('#mdl [data-x="sellDo"]');await clear();ok("sold",await p.evaluate(()=>!T.C().biz));
await stack([{id:"work"},{id:"special"},{id:"business"},{id:"bizsale"}]);ok("companies for sale",await p.locator('#pgbody [data-x^="buyView|"]').count()===14);await p.screenshot({path:dir+"/b_sale.png"});
await p.locator('#pgbody [data-x^="buyView|"]').last().click();await fits("buy");await p.screenshot({path:dir+"/b_buy.png"});await p.locator('#mdl [data-x^="buy|"]').click();await p.waitForTimeout(200);
ok("full-price offer is accepted",await p.evaluate(()=>!!T.C().biz));await clear();
const flip=await p.evaluate(()=>{const out=[];for(let n=0;n<300;n++){const c=T.C();T.S().pending=null;T.S().pq=[];c.biz=null;c.job=null;c.age=30;c.yr.uses={};c.money=1e9;T.S().bizM=null;const id=T.BIZ_IND[n%90].id;window.devBizFound(id);const paid=c.biz.invest;c.age++;T.S().bizM=null;(0,eval)("bizYear")();out.push(c.biz?T.bizValue(c.biz)/paid:0)}
 const buy=[];for(let n=0;n<300;n++){const c=T.C();T.S().pending=null;T.S().pq=[];c.biz=null;c.age++;c.yr.uses={};c.money=1e12;T.S().bizM=null;const L=T.bizMarket().sale[n%14];T.bizAction("buy|"+L.id,{pf1:L.price});if(c.biz)buy.push(T.bizValue(c.biz)/L.price)}
 const med=a=>a.sort((x,y)=>x-y)[a.length>>1];return{start:med(out),buy:med(buy)}});
console.log("value after one year / cost:",JSON.stringify(flip));ok("no quick flip",flip.start<1.3&&flip.buy<1.15);
// Balance: ten untouched years at typical settings should neither print money nor always die.
const r=await p.evaluate(()=>{const out=[];for(let n=0;n<300;n++){const c=T.C();T.S().pending=null;T.S().pq=[];c.biz=null;c.job=null;c.age=30;c.yr.uses={};c.money=1e9;c.prison=null;T.S().bizM=null;const id=T.BIZ_IND[n%90].id;window.devBizFound(id);const cost=c.biz.invest,cap0=c.biz.capital;let dead=0,y=0,sum=0;
 for(;y<5;y++){c.age++;T.S().bizM=null;const before=c.biz.capital;(0,eval)("bizYear")();if(!c.biz){dead=1;break}sum+=c.biz.reports[0].net;for(const pr of c.biz.products)pr.units=(0,eval)("bizDemandUnits")(c.biz,pr)}out.push({dead,roi:sum/Math.max(1,y)/cost})}
 const s=out.map(o=>o.roi).sort((a,b)=>a-b);return{dead:out.filter(o=>o.dead).length/3,p10:s[30],med:s[150],p90:s[270]}});
console.log("5-year returns a year:",JSON.stringify(r));ok("balance: median return 5% to 40%, under a third go bankrupt",r.med>.05&&r.med<.4&&r.dead<33);
// ---- Growth, investors, IPO, shareholders and dilemmas ----
const fresh=()=>p.evaluate(()=>{const c=T.C();c.biz=null;c.job=null;c.age=35;c.yr.uses={};c.money=5e9;c.prison=null;c.fugitive=false;c.alive=true;T.S().pending=null;T.S().pq=[];T.ui.modal=null;T.ui.buy=null;T.S().bizM=null;window.devBizOpen("jewelry");const b=c.biz;if(!b)throw new Error("nobiz "+JSON.stringify([T.ui.modal,c.age,c.money,c.st,c.prison]).slice(0,600));b.years=4;b.net=900000;b.capital=4e6;T.ui.buy=null;T.ui.modal=null});
const run=async(x,fit=true)=>{await stack([{id:"work"},{id:"biz"}]);await tap(x);ok(x+" opens a prompt",await p.isVisible("#modal"));if(fit)await fits(x)};
const go0=async x=>{await p.click(`#mdl [data-x="${x}"]`);await p.waitForTimeout(150)};
const go=async x=>{await p.click(`#mdl [data-x="${x}"]`);await p.waitForTimeout(150);await clear()};
await fresh();await run("market");await go("marketDo");ok("marketing gets you noticed",await p.evaluate(()=>T.C().biz.noticed>0));
await run("loan");await go("loanDo");ok("loan adds money and debt",await p.evaluate(()=>T.C().biz.loan>0));await run("holders");await clear();
let offered=false;for(let k=0;k<8&&!offered;k++){await p.evaluate(()=>{T.C().yr.uses={}});await stack([{id:"work"},{id:"biz"}]);await tap("raiseCap");offered=await p.locator('#mdl [data-x="dealDo"]').count()===1;if(offered){await fits("investor");await go("dealDo")}else await clear()}
ok("investor deal dilutes you",offered&&await p.evaluate(()=>T.C().biz.own<100&&T.C().biz.holders.length===1));
await run("ipo");await p.screenshot({path:dir+"/b_ipo.png"});await go0("roadGo");for(let k=0;k<3;k++){await fits("pitch "+k);await p.screenshot({path:dir+"/b_pitch.png"});await p.locator('#mdl [data-x^="pitch|"]').first().click();await p.waitForTimeout(120)}await fits("price");await p.screenshot({path:dir+"/b_price.png"});await p.evaluate(()=>{T.C().biz.road.dem=100});await go("offerDo");ok("company is public",await p.evaluate(()=>!!T.C().biz.pub&&T.C().biz.own<76));
ok("shares add to 100%",await p.evaluate(()=>{const b=T.C().biz;return Math.abs(b.own+b.holders.reduce((s,h)=>s+h.pct,0)-100)<.01}));await p.screenshot({path:dir+"/b_public.png"});
await run("stock");await clear();await run("holders");await p.screenshot({path:dir+"/b_holders.png"});await clear();
await run("meeting");await go("meetingDo");await run("divs");await go("divsDo");await run("buyShares");await go("buySharesDo");await run("buyback");await go("buybackDo");await run("issue");await go("issueDo");
ok("shares still add to 100%",await p.evaluate(()=>{const b=T.C().biz;return Math.abs(b.own+b.holders.reduce((s,h)=>s+h.pct,0)-100)<.01}));
await run("sellShares");ok("lock-up blocks selling",(await p.textContent("#mdl")).includes("locked"));await clear();
await p.evaluate(()=>{T.C().age++;T.C().yr.uses={}});await run("sellShares");await go("sellSharesDo");ok("shares still add up after selling",await p.evaluate(()=>{const b=T.C().biz;return Math.abs(b.own+b.holders.reduce((s,h)=>s+h.pct,0)-100)<.01}));
await run("private");await go("privateDo");ok("taken private",await p.evaluate(()=>!T.C().biz.pub&&T.C().biz.own===100));
// Every dilemma, every choice, through the real popup.
let bad=[];for(const [id,n] of [["inspect",3],["review",3],["shortage",3],["pricewar",3],["raise",3],["lawsuit",2],["breakin",2],["abroad",2],["poach",2],["takeover",2],["vote",2],["bank",4]])for(let i=0;i<n;i++){await fresh();
 await p.evaluate(([id,n])=>{const b=T.C().biz;if(id==="vote"){b.pub={shares:1e6,price:5,change:0,conf:10,payout:0,hist:[5],year:30};b.own=40;b.holders=[{name:"Public shareholders",pct:60}]}T.ui.stack=[];T.S().pending=null;if(id==="bank"){b.capital=-5000;b.locs=6;b.own=100;T.C().money=1e6;return (0,eval)("bizBank")(b),T.renderMain()}(0,eval)("bizEvent")(id,id==="takeover"?{n:1e7,r:[["Offer","x"]]}:undefined);T.renderMain()},[id,n]);
 const btn=p.locator("#mdl button[data-a]:visible");const count=await p.locator('#mdl [data-a="choose"]').count();if(count!==n){bad.push(id+" buttons "+count);continue}
 await p.locator('#mdl [data-a="choose"]').nth(i).click();await p.waitForTimeout(100);await clear();if(await p.evaluate(()=>T.S().pending?.kind==="bizev"))bad.push(id+" "+i+" stuck")}
ok("every dilemma choice resolves "+bad.join(", "),!bad.length);
const yrs=await p.evaluate(()=>{let pub=0,dead=0;for(let n=0;n<60;n++){const c=T.C();c.biz=null;c.job=null;c.age=25;c.yr.uses={};c.money=1e9;T.S().pending=null;T.S().pq=[];T.S().bizM=null;window.devBizFound("music");const b=c.biz;b.years=3;b.net=5e5;b.capital=3e6;T.bizAction("ipoDo",{bzfloat:50});
 for(let y=0;y<15&&c.biz;y++){c.age++;c.yr.uses={};T.S().bizM=null;(0,eval)("bizYear")();while(T.S().pending){const q=T.S().pending;if(q.kind!=="bizev"&&q.kind!=="link"){T.S().pending=T.S().pq.shift()||null;T.S().case=null;continue}(0,eval)("choose")(Math.floor(Math.random()*q.choices.length))}if(c.biz)for(const pr of c.biz.products)pr.units=(0,eval)("bizDemandUnits")(c.biz,pr)}
 if(!c.biz)dead++;else if(c.biz.pub)pub++;if(!(c.money>=0||c.money<0))return"NaN money"}return{pub,gone:dead}});
ok("15 public years run cleanly "+JSON.stringify(yrs),typeof yrs==="object");
await fresh();await p.evaluate(()=>{T.C().biz.capital=1e11});await run("facilities");await p.evaluate(()=>{const e=document.querySelector("#mdl #bzn");e.dataset.v="2";e.dataset.p=e.value});await go("openDo");ok("private: no yearly limit",await p.evaluate(()=>T.C().biz.locs===3&&T.bizAction("openDo",{bzn:40}).ok&&T.C().biz.locs===43));
await p.evaluate(()=>{const b=T.C().biz;b.locs=101;b.openN=0;b.pub={shares:1e6,price:50,change:1,conf:60,payout:0,hist:[],year:30}});await run("facilities");await p.evaluate(()=>{const e=document.querySelector("#mdl #bzn");e.dataset.v="100";e.dataset.p=e.value});await go("openDo");ok("public: 100 locations at once",await p.evaluate(()=>T.C().biz.locs===201));await p.evaluate(()=>{T.C().biz.locs=101;T.C().biz.pub=null});
ok("no product cap",await p.evaluate(()=>{for(let k=0;k<14;k++)T.bizAction("newDo",{});const n=T.C().biz.products.length;T.ui.modal=null;return n===16}));
ok("payroll counts every crew",await p.evaluate(()=>{const b=T.C().biz;T.renderMain();return document.querySelector("#pgbody").textContent.includes("Payroll ("+(T.bizHeads(b))+" employees)")}));
ok("no page errors",!errs.length);if(errs.length)console.log(errs.slice(0,3));await b.close();process.exit(f?1:0)})();
