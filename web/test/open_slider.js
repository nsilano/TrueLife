// Counting sliders: how many locations to open or close.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:2,reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(4000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=dir+"/slider.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={ev:x=>eval(x)};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x)));if(!v)f++},ev=x=>p.evaluate(x=>T.ev(x),x),shot=n=>p.screenshot({path:dir+"/slider_"+n+".png"});
const fits=async n=>{const m=await p.evaluate(()=>{const m=document.getElementById("mdl");return[m.scrollHeight,m.clientHeight,m.getBoundingClientRect().bottom]});ok(n+" fits 375x667",m[0]<=m[1]+2&&m[2]<=668,m)};
const set=async x=>{await ev(`(()=>{const c=C();c.age=30;c.country="United States";c.job=null;c.yr.uses={};S.pending=null;S.pq=[];ui.modal=null;ui.buy=null;devBizOpen("coffee");const b=C().biz;b.capital=1e12;${x||""};ui.stack=[{id:"work"},{id:"biz"}];renderMain()})()`);await p.click('#pgbody [data-x="facilities"]')},press=async x=>{await p.click(`#mdl [data-x="${x}"]`);await p.waitForTimeout(80)},slide=async(id,v)=>p.evaluate(([id,v])=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}))},[id,v]);
await set();ok("a slider, not a list",await p.getAttribute("#bzn","type")==="range"&&await p.getAttribute("#bzn","max")==="2");await slide("bzn","2");ok("it shows the number and the price",/^2 · \$[\d,]+$/.test(await p.textContent("#pfamt")),await p.textContent("#pfamt"));await fits("facilities");await shot("private");await press("openDo");ok("opens two",await ev("C().biz.locs===3"));
const pub="b.pub={shares:1e6,price:50,change:1,conf:60,payout:0,hist:[],year:30,since:1}";
await set(`b.locs=60;${pub}`);await slide("bzn","37");await shot("public");await press("openDo");ok("opens exactly 37",await ev("C().biz.locs===97"),await ev("C().biz.locs"));
await set(`b.locs=60;${pub};b.capital=bizOpenCost(b)*12.5`);ok("stops at what the company can pay for",await p.getAttribute("#bzn","max")==="12"&&/can pay for 12/.test(await p.textContent("#mdl")));await fits("limited");
await set("b.capital=10");ok("says what is missing",/Invest first/.test(await p.textContent("#mdl"))&&await p.locator("#bzn").count()===1);await fits("too poor");await shot("poor");
await set(`b.locs=5000;${pub}`);await slide("bzn","1000");await press("openDo");ok("huge ranges reach the end",await ev("C().biz.locs===10000"),await ev("C().biz.locs"));
await set("b.locs=20");await press("close");await slide("bzclose","7");await fits("close");await shot("close");const c0=await ev("C().biz.capital");await press("closeDo");ok("closes seven and pays back",await ev(`C().biz.locs===13&&C().biz.capital>${c0}`));
await set("b.locs=2");await press("closeDo");ok("the last but one closes in one tap",await ev("C().biz.locs===1"));
await ev(`C().country="Japan";0`);await set(`C().country="Japan"`);await slide("bzn","2");ok("prices follow the country's money",/¥/.test(await p.textContent("#pfamt")),await p.textContent("#pfamt"));
ok("no script errors",!errs.length,errs);console.log(f?f+" FAILED":"ALL PASS");await b.close();process.exit(f?1:0)})();
