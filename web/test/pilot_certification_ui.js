const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
(async()=>{const browser=await chromium.launch();try{
 const p=await browser.newPage({viewport:{width:375,height:667}});p.setDefaultTimeout(3500);
 const file="/tmp/pilot_certification_ui.html",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");
 fs.writeFileSync(file,h.slice(0,i)+";window.T={C,ui,renderMain,S:()=>S};"+h.slice(i));
 await p.goto("file://"+file);await p.click('[data-a="born"]');
 await p.evaluate(()=>{const c=T.C();c.age=35;c.money=1e8;c.lic.pilot=false;T.S().pending=null;T.S().pq=[];c.garage=[{kind:"plane",name:"Long-Range Jet",value:50000000,cond:100},{kind:"plane",name:"Nimbus Light Jet",value:6000000,cond:100}];T.ui.stack=[{id:"assets"}];T.renderMain()});
 await p.click('[data-x="employees"]');await p.click('[data-x="staff|pilot"]');
 await p.click('[data-a="pilothireask"][data-x="Nimbus Light Jet"]');
 assert(await p.locator('#mdl').innerText().then(x=>x.includes("195,000")));
 await p.click('#mdl [data-a="staffact"]');
 await p.evaluate(()=>{T.ui.out=null;T.ui.buy=null;T.ui.stack=[{id:"assets"},{id:"employees"},{id:"staff",arg:"pilot"}];T.renderMain()});
 // The engine's navigation uses the existing staff route; keep the screen if the result modal remains open.
 await p.click('[data-a="pilottrainask"][data-x="Long-Range Jet"]');
 assert(await p.locator('#mdl').innerText().then(x=>x.includes("620,000")&&x.includes("120,000")));
 await p.click('#mdl [data-a="pilottrain"]');
 assert(await p.evaluate(()=>T.C().staff.pilot.certs.includes("Long-Range Jet")));
 console.log("PASS pilot hire and training confirmations");
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
