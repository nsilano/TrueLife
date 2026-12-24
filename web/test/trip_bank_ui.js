const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667}}),errs=[];p.on("pageerror",e=>errs.push(e.message));let f=0;const ok=(n,v)=>{console.log((v?"PASS ":"FAIL ")+n);if(!v)f++};
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=(process.env.SHOT_DIR||"/tmp")+"/tripbank.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={C,ui,renderMain,S:()=>S};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
const open=async()=>{await p.evaluate(()=>{const c=T.C();c.age=40;c.money=1e9;T.S().pending=null;T.S().pq=[];T.ui.trip=null;T.renderMain()});await p.evaluate(()=>{document.querySelector('[data-a="tripopen"][data-x="vacation"]')?.click()}).catch(()=>{});await p.waitForTimeout(150)};
await p.evaluate(()=>{const c=T.C();c.age=40;c.money=1e9;T.S().pending=null;T.S().pq=[];T.ui.trip={kind:"vacation",opts:null};});
const opts=async()=>{await p.evaluate(()=>{T.ui.trip=null});await p.click("body").catch(()=>{});return p.evaluate(()=>{const H=window.H;return null})};
await p.evaluate(()=>{T.ui.trip=null;T.renderMain()});
// open via the real tripopen action twice and compare the lists
const grab=async()=>{await p.evaluate(()=>{T.ui.trip=null;T.renderMain()});await p.evaluate(()=>{const e=document.createElement("button");e.dataset.a="tripopen";e.dataset.x="vacation";document.body.appendChild(e);e.click();e.remove()});await p.waitForTimeout(250);return p.locator('[data-a="ddp"][data-x^="tp1|"]').evaluateAll(n=>n.map(x=>x.dataset.x))};
const a=await grab(),b2=await grab();
ok("8 destinations listed",a.length===8);ok("list refreshes on reopen",a.join()!==b2.join());
await p.evaluate(x=>{const e=document.querySelector(`[data-a="ddp"][data-x="${x}"]`);e.click()},b2[0]);await p.waitForTimeout(150);
ok("cost line shows the distance",/km from home/.test(await p.locator("#tpcost").textContent()));
ok("no page errors",errs.length===0);await b.close();process.exit(f?1:0)})();
