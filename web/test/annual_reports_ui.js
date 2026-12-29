// The short annual report is readable on a phone; the archived statements open via real taps.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
(async()=>{const b=await chromium.launch();try{
 const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),path="/tmp/annual_reports_ui.html";
 fs.writeFileSync(path,h.slice(0,i)+";window.EV=x=>eval(x);"+h.slice(i));
 const p=await b.newPage({viewport:{width:375,height:667},reducedMotion:"reduce"}),ev=x=>p.evaluate(x=>EV(x),x);
 await p.goto("file://"+path);await p.click('[data-a="born"]');
 await ev(`const c=C();c.age=35;c.biz=null;c.money=1e12;devBizOpen("ai");c.biz.capital=1e12;NEWS=[];c.age++;bizYear();c.age++;bizYear();S.pending=null;S.pq=[];ui.stack=[{id:"work"},{id:"biz"}];ui.modal=newsCard([NEWS.filter(n=>n.annualBrief).at(-1)]);renderMain()`);
 assert((await p.textContent("#mdl")).includes("Total users"));
 assert(!/Computing|Subscribers|Performance/.test(await p.textContent("#mdl")));
 const box=await p.locator("#mdl").boundingBox();assert(box.height<=667);
 await p.click('#mdl [data-a="okmodal"]');await p.click('#pgbody [data-x="bizreports"]');
 assert.equal(await p.locator('#pgbody [data-x^="bizreports|"]').count(),2);
 await p.click('#pgbody [data-x="bizreports|1"]');
 assert((await p.textContent("#pgbody")).includes("User base"));
 assert((await p.textContent("#pgbody")).includes("Income statement"));
 assert((await p.textContent("#pgbody")).includes("Free users"));
 console.log("Annual report popup and archive navigation PASS");
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
