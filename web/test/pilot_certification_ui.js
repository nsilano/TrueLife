const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await browser.newPage({viewport:{width:375,height:667}});p.setDefaultTimeout(3500);
 const url="http://localhost/pilot-certification",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");
 await p.route(url,route=>route.fulfill({contentType:"text/html",body:h.slice(0,i)+";window.T={C,ui,renderMain,S:()=>S};"+h.slice(i)}));
 await p.goto(url);await p.click('[data-a="born"]');
 await p.evaluate(()=>{const c=T.C();c.country="United States";c.age=35;c.money=1e8;c.lic.pilot=false;T.S().pending=null;T.S().pq=[];c.garage=[{kind:"plane",name:"Gulfstream G650ER",value:50000000,cond:100},{kind:"plane",name:"HondaJet Elite II",value:6000000,cond:100}];T.ui.stack=[{id:"assets"}];T.renderMain()});
 await p.click('[data-x="employees"]');await p.click('[data-x="staff|pilot"]');
 await p.click('[data-a="pilothireask"][data-x="HondaJet Elite II"]');
 assert(await p.locator('#mdl').innerText().then(x=>x.includes("195,000")&&x.includes("141,000")&&x.includes("54,000")));
 await p.click('#mdl [data-a="staffact"]');
 await p.evaluate(()=>{T.ui.out=null;T.ui.buy=null;T.ui.modal=null;T.ui.stack=[{id:"assets"},{id:"employees"},{id:"staff",arg:"pilot"}];T.renderMain()});
 // The engine's navigation uses the existing staff route; keep the screen if the result modal remains open.
 await p.click('[data-a="pilottrainask"][data-x="Gulfstream G650ER"]');
 assert(await p.locator('#mdl').innerText().then(x=>x.includes("620,000")&&x.includes("120,000")));
 await p.click('#mdl [data-a="pilottrain"]');
 assert(await p.evaluate(()=>T.C().staff.pilot.certs.includes("Gulfstream G650ER")));
 await p.evaluate(()=>{delete T.C().staff.pilot;T.ui.out=null;T.ui.buy=null;T.ui.modal=null;T.ui.stack=[{id:"assets"},{id:"employees"},{id:"staff",arg:"pilot"}];T.renderMain()});
 await p.click('[data-a="pilothireask"][data-x="Gulfstream G650ER"]');
 const quote=await p.locator('#mdl').innerText();
 for(const cost of ["350,000","125,000","145,000","620,000"]) assert(quote.includes(cost));
 await p.click('#mdl [data-a="staffact"]');
 assert(await p.evaluate(()=>T.C().staff.pilot.certs.includes("Gulfstream G650ER")));
 console.log("PASS pilot hire breakdowns and training confirmations");
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
