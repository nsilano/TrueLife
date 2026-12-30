// Tap through the new research proposal flow at a phone viewport.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
(async()=>{const b=await chromium.launch();try{
 const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),path="/tmp/ai_research_ui.html";
 fs.writeFileSync(path,h.slice(0,i)+";window.EV=x=>eval(x);"+h.slice(i));
 const p=await b.newPage({viewport:{width:375,height:667},reducedMotion:"reduce"}),ev=x=>p.evaluate(x=>EV(x),x);
 await p.goto("file://"+path);await p.click('[data-a="born"]');
 await ev(`C().age=35;C().money=1e12;devBizOpen("ai");C().biz.capital=1e12;C().biz.play.lab=true;ui.stack=[{id:"work"},{id:"biz"}];renderMain()`);
 const tap=async x=>{if(!await p.locator('#pgbody [data-x="'+x+'"]').count()&&await p.locator('#pgbody [data-x="bizrun"]').count())await p.click('#pgbody [data-x="bizrun"]');await p.click('#pgbody [data-x="'+x+'"]')};
 await tap("bizway|tech");await tap("bizway|rdprojects");await tap("bizway|rdfield:0");await tap("pl_rdStart|0");
 const choose=async(id,v)=>{await p.click('#mdl [data-a="ddt"][data-x="'+id+'"]');await p.click('#mdl [data-x="'+id+'|'+v+'"]')};await choose("rdyears","2");await choose("rdfund","2");await p.click('#mdl [data-x="pl_rdQuote|0"]');
 assert((await p.textContent("#mdl")).includes("Estimated success"));
 const bounds=await p.locator("#mdl").boundingBox();assert(bounds.height<=667);
 await p.click('#mdl [data-x="pl_rdStartDo|0:2:2:0"]');
 assert.equal(await ev("C().biz.play.rd.projects.length"),1);
 if(await p.locator('#mdl [data-a="okmodal"]:visible').count())await p.click('#mdl [data-a="okmodal"]');
 await tap("bizway|rdproject:"+await ev("C().biz.play.rd.projects[0].id"));
 assert((await p.textContent("#pgbody")).includes("Adjust Funding"));
 console.log("AI research phone navigation and project confirmation PASS");
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
