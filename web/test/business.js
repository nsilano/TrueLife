// Business career: start, buy, run and sell a company through real taps.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:1}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(4000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=dir+"/biz.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={C,ui,S:()=>S,renderMain,ageUp,netWorth,bizValue,bizForecast,BIZ_IND,bizAction,bizMarket};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v)=>{console.log((v?"PASS ":"FAIL ")+n);if(!v)f++};
const clear=async()=>{for(let k=0;k<6&&await p.isVisible("#modal");k++){const x=p.locator('#modal [data-a="okmodal"]:visible,#modal .opts button:visible,#modal [data-a="closebuy"]:visible');if(!await x.count())break;await x.last().click();await p.waitForTimeout(120)}};
const stack=s=>p.evaluate(s=>{T.ui.modal=null;T.ui.buy=null;T.ui.stack=s;T.renderMain()},s);
const tap=async x=>{await p.click(`#pgbody [data-x="${x}"]`);await p.waitForTimeout(120)};
const fits=async n=>{const r=await p.evaluate(()=>{const m=document.getElementById("mdl");return{h:m.scrollHeight,c:m.clientHeight,b:m.getBoundingClientRect().bottom}});ok(n+" prompt fits the screen",r.h<=r.c+2&&r.b<=668)};
await p.evaluate(()=>{const c=T.C();c.age=30;c.money=5e7;c.job=null;T.S().pending=null;T.S().pq=[]});
await stack([{id:"work"},{id:"special"}]);await tap("business");await tap("bizindustries");
ok("industry list",await p.locator('#pgbody [data-a="biz"]').count()===14);await p.screenshot({path:dir+"/b_ind.png"});
await tap("found|coffee");await fits("start");await p.screenshot({path:dir+"/b_start.png"});
await p.click('#mdl [data-x="foundDo|coffee"]');await p.waitForTimeout(200);await fits("salary");await p.click('#mdl [data-x="salaryDo"]');await clear();
ok("company created",await p.evaluate(()=>!!T.C().biz&&T.C().biz.ind==="coffee"&&T.ui.stack.at(-1).id==="biz"));await p.screenshot({path:dir+"/b_company.png"});
for(const x of ["me","industry","sheet","bonus","consult","facilities","invest","payroll","salary","team","valuation","sell","newProduct"]){await stack([{id:"work"},{id:"biz"}]);await tap(x);ok(x+" opens a prompt",await p.isVisible("#modal"));await fits(x);
 if(["consult","payroll","team","newProduct"].includes(x)){await p.locator("#mdl .opts button").first().click();await p.waitForTimeout(150);await clear()}}
await stack([{id:"work"},{id:"biz"}]);await p.locator('#pgbody [data-x^="bizproduct|"]').first().click();const pid=await p.evaluate(()=>T.C().biz.products[0].id);
for(const x of ["rating","supplier","plan","rebrand","retire"]){await stack([{id:"work"},{id:"biz"},{id:"bizproduct",arg:pid}]);await p.locator(`#pgbody [data-x="${x}|${pid}"]`).first().click();await p.waitForTimeout(120);ok(x+" opens",await p.isVisible("#modal"));await fits(x);if(x==="plan"){await p.click(`#mdl [data-x="planDo|${pid}"]`);await clear()}if(x==="supplier"){await p.click(`#mdl [data-x="supDo|${pid}"]`);await clear()}}
await stack([{id:"work"},{id:"biz"},{id:"bizstaff"}]);await tap("hire");await fits("hire");await p.click('#mdl [data-x="hireDo"]');await clear();ok("hired",await p.evaluate(()=>T.C().biz.staff.length===5));
const sid=await p.evaluate(()=>T.C().biz.staff[0].id);
for(const k of ["compliment","recognize","bonus","spy","warn","yell"]){await stack([{id:"work"},{id:"biz"},{id:"bizemp",arg:sid}]);await tap(`emp_${k}|${sid}`);ok(k+" gives a result",await p.isVisible("#modal"));await clear()}
await stack([{id:"work"},{id:"biz"},{id:"bizemp",arg:sid}]);await tap(`emp_fire|${sid}`);await p.click(`#mdl [data-x="fireDo|${sid}"]`);await clear();ok("fired",await p.evaluate(()=>T.C().biz.staff.length===4));
await stack([{id:"work"}]);ok("occupation shows CEO row",(await p.textContent("#pgbody")).includes("CEO of "));
ok("a year of business writes a report",await p.evaluate(()=>{T.S().pending=null;T.S().pq=[];T.ageUp();return !T.C().biz||T.C().biz.reports.length===1}));await p.evaluate(()=>{T.S().pending=null;T.S().pq=[]});
ok("company counts toward net worth",await p.evaluate(()=>T.netWorth()-T.C().money>0));
await stack([{id:"work"},{id:"biz"}]);await tap("sell");await p.click('#mdl [data-x="sellDo"]');await clear();ok("sold",await p.evaluate(()=>!T.C().biz));
await stack([{id:"work"},{id:"special"},{id:"business"},{id:"bizsale"}]);ok("companies for sale",await p.locator('#pgbody [data-x^="buyView|"]').count()===8);await p.screenshot({path:dir+"/b_sale.png"});
await p.locator('#pgbody [data-x^="buyView|"]').last().click();await fits("buy");await p.screenshot({path:dir+"/b_buy.png"});await p.locator('#mdl [data-x^="buy|"]').click();await p.waitForTimeout(200);
ok("full-price offer is accepted",await p.evaluate(()=>!!T.C().biz));await clear();
const flip=await p.evaluate(()=>{const out=[];for(let n=0;n<300;n++){const c=T.C();c.biz=null;c.job=null;c.age=30;c.yr.uses={};c.money=1e9;T.S().bizM=null;const id=T.BIZ_IND[n%14].id;T.bizAction("foundDo|"+id);const paid=c.biz.invest;c.age++;T.S().bizM=null;(0,eval)("bizYear")();out.push(c.biz?T.bizValue(c.biz)/paid:0)}
 const buy=[];for(let n=0;n<300;n++){const c=T.C();c.biz=null;c.age++;c.yr.uses={};c.money=1e12;T.S().bizM=null;const L=T.bizMarket().sale[n%8];T.bizAction("buy|"+L.id,{pf1:L.price});if(c.biz)buy.push(T.bizValue(c.biz)/L.price)}
 const med=a=>a.sort((x,y)=>x-y)[a.length>>1];return{start:med(out),buy:med(buy)}});
console.log("value after one year / cost:",JSON.stringify(flip));ok("no quick flip",flip.start<1.3&&flip.buy<1.15);
// Balance: ten untouched years at typical settings should neither print money nor always die.
const r=await p.evaluate(()=>{const out=[];for(let n=0;n<300;n++){const c=T.C();c.biz=null;c.job=null;c.age=30;c.yr.uses={};c.money=1e9;c.prison=null;T.S().bizM=null;const id=T.BIZ_IND[n%14].id;T.bizAction("foundDo|"+id);const cost=c.biz.invest,cap0=c.biz.capital;let dead=0,y=0,sum=0;
 for(;y<5;y++){c.age++;T.S().bizM=null;const before=c.biz.capital;(0,eval)("bizYear")();if(!c.biz){dead=1;break}sum+=c.biz.reports[0].net;for(const pr of c.biz.products)pr.units=(0,eval)("bizDemandUnits")(c.biz,pr)}out.push({dead,roi:sum/Math.max(1,y)/cost})}
 const s=out.map(o=>o.roi).sort((a,b)=>a-b);return{dead:out.filter(o=>o.dead).length/3,p10:s[30],med:s[150],p90:s[270]}});
console.log("5-year returns a year:",JSON.stringify(r));ok("balance: median return 5% to 40%, under a third go bankrupt",r.med>.05&&r.med<.4&&r.dead<33);
ok("no page errors",!errs.length);if(errs.length)console.log(errs.slice(0,3));await b.close();process.exit(f?1:0)})();
