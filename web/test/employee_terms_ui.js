const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await browser.newPage({viewport:{width:375,height:667}});p.setDefaultTimeout(3500);
 const url="http://localhost/employee-terms",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");
 await p.route(url,r=>r.fulfill({contentType:"text/html",body:h.slice(0,i)+";window.T={C,ui,renderMain,S:()=>S};"+h.slice(i)}));
 await p.goto(url);await p.click('[data-a="born"]');
 await p.evaluate(()=>{const c=T.C();c.age=35;c.money=1e8;T.S().pending=null;T.S().pq=[];T.ui.stack=[{id:"assets"}];T.renderMain()});
 await p.click('[data-x="employees"]');
 const section=()=>p.locator('[data-x="staff|social"]').evaluate(el=>{for(let n=el.previousElementSibling;n;n=n.previousElementSibling)if(n.classList.contains("sec"))return n.textContent.trim();return ""});
 assert.equal(await section(),"Available to Hire");
 await p.click('[data-x="staff|social"]');await p.click('[data-a="staffask"]');await p.click('#mdl [data-a="staffact"]');
 await p.evaluate(()=>{T.ui.out=null;T.ui.buy=null;T.ui.modal=null;T.renderMain()});
 await p.click('[data-a="stafftermask"][data-x="social|posts"]');
 await p.click('[data-a="ddt"][data-x="staffvalue"]');await p.click('[data-a="ddp"][data-x="staffvalue|2"]');await p.click('[data-a="stafftermset"]');
 assert.equal(await p.evaluate(()=>T.C().staff.social.terms.posts),"2");
 await p.evaluate(()=>{T.ui.out=null;T.ui.buy=null;T.ui.modal=null;T.renderMain()});
 for(const width of [320,375,430]){await p.setViewportSize({width,height:667});assert(await p.locator('.pgbody').evaluate(el=>{const cards=[...el.querySelectorAll(':scope>.employee-card')];return cards.length===2&&cards.every(c=>c.getBoundingClientRect().bottom<=c.nextElementSibling.getBoundingClientRect().top&&c.scrollHeight<=c.clientHeight+1)}))}
 await p.click('#pgb');assert.equal(await section(),"Hired");
 await p.click('[data-x="staff|social"]');await p.click('[data-a="staffask"]');await p.click('#mdl [data-a="staffact"]');
 await p.evaluate(()=>{T.ui.out=null;T.ui.buy=null;T.ui.modal=null;T.renderMain()});
 await p.click('#pgb');assert.equal(await section(),"Available to Hire");
 await p.click('[data-x="staff|mechanic"]');await p.click('[data-a="staffask"]');await p.click('#mdl [data-a="staffact"]');
 await p.evaluate(()=>{T.ui.out=null;T.ui.buy=null;T.ui.modal=null;T.renderMain()});
 await p.click('[data-a="stafftermask"][data-x="mechanic|target"]');
 await p.click('[data-a="ddt"][data-x="staffvalue"]');await p.click('[data-a="ddp"][data-x="staffvalue|100"]');await p.click('[data-a="stafftermset"]');
 assert.equal(await p.evaluate(()=>T.C().staff.mechanic.terms.target),"100");
 console.log("PASS staff grouping, term picker, firing and employee card spacing");
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
