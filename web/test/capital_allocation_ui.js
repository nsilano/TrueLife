// Capital allocation through actual mobile navigation and a paid construction confirmation.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
(async()=>{const b=await chromium.launch();try{
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),path="/tmp/capital_allocation_ui.html";
fs.writeFileSync(path,h.slice(0,i)+";window.EV=x=>eval(x);"+h.slice(i));const p=await b.newPage({viewport:{width:375,height:667},reducedMotion:"reduce"}),ev=x=>p.evaluate(x=>EV(x),x);
await p.goto("file://"+path);await p.click('[data-a="born"]');await ev('C().age=35;C().money=1e12;devBizOpen("ai");C().biz.capital=1e12;ui.stack=[{id:"work"},{id:"biz"}];renderMain()');
const tap=x=>p.click('#pgbody [data-x="'+x+'"]');await tap("bizcorporate");await tap("bizcorporate|hq");await tap("cap_build|campus");await p.fill("#capname","Research Campus");await p.click('#mdl [data-x="cap_buildDo|campus"]');assert.equal(await ev('C().biz.corp.projects[0].name'),"Research Campus");console.log("Capital allocation navigation PASS");
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
