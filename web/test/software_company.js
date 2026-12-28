// Apps, business software and security: a price against rivals, code that ages, new versions and break-ins.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:2,reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(5000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=dir+"/software.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={ev:x=>eval(x)}"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x)));if(!v)f++},ev=x=>p.evaluate(x=>T.ev(x),x),shot=n=>p.screenshot({path:dir+"/software_"+n+".png"});
const fits=async n=>{const m=await p.evaluate(()=>{const m=document.getElementById("mdl");return[m.scrollHeight,m.clientHeight,m.getBoundingClientRect().bottom]});ok(n+" fits 375x667",m[1]>0&&m[0]<=m[1]+2&&m[2]<=668,m)};
const home=()=>ev(`ui.modal=null;ui.buy=null;S.pending=null;S.pq=[];ui.stack=[{id:"work"},{id:"biz"}];renderMain()`);
const tap=async x=>{if(!await p.locator(`#pgbody [data-x="${x}"]`).count()&&await p.locator('#pgbody [data-x="bizrun"]').count())await p.click('#pgbody [data-x="bizrun"]');await p.click(`#pgbody [data-x="${x}"]`);await p.waitForTimeout(80)};
const press=async x=>{await p.waitForTimeout(350);await p.click(`#mdl [data-x="${x}"]`);await p.waitForTimeout(120)};
await ev(`window.mkco=ind=>{const c=C();c.country="United States";c.age=30;c.prison=null;c.fugitive=false;c.retired=false;c.alive=true;c.biz=null;c.job=null;c.money=9e9;S.pending=null;S.pq=[];c.yr.uses={};bizAction("foundDo|"+ind,{});const b=C().biz;b.capital=bizK(b)*3;b.salary=0;return 1};window.year=()=>{C().age++;C().yr.uses={};C().st.health=90;bizYear();const q=[S.pending,...(S.pq||[])].filter(Boolean);S.pending=null;S.pq=[];return q}`);
for(const ind of ["apps","software","cyber"]){await ev(`mkco("${ind}")`);await home();
 await tap("pl_plan");await fits(ind+" price");ok(ind+": rivals' prices are shown",/Rivals charge/.test(await p.textContent("#mdl")));await shot(ind+"_price");
 await home();await tap("bizway|rivals");ok(ind+": the others show price, strength and users",/Price a month[\s\S]*What it can do[\s\S]*Users/.test(await p.textContent("#pgbody")));await shot(ind+"_rivals");
 ok(ind+": dearer loses people",await ev(`(()=>{const b=C().biz,p=b.play,w=p.price;p.price=1;const a=WAY.soft.aim(b);p.price=swBase(b)*4;const z=WAY.soft.aim(b);p.price=w;return a>z})()`));
 await home();await tap("pl_ver");await fits(ind+" version");const cap=await ev("C().biz.capital");await press("pl_verDo");ok(ind+": a new version costs money and takes a year",await ev(`C().biz.capital<${cap}&&!!C().biz.play.build.ver`));
 await ev("year()");ok(ind+": it arrives",await ev("C().biz.play.ver===2&&C().biz.play.old<=1"));
 await ev(`const b=C().biz;b.play.swap=1;b.play.crash=0;ui.modal=null;ui.buy=null;S.pending=null;S.pq=[];WAY.soft.first(b);renderMain()`);await p.waitForTimeout(200);await fits(ind+" old version card");await p.click('#mdl [data-a="choose"][data-x="1"]');await p.waitForTimeout(150);ok(ind+": the old one can be kept running",await ev("C().biz.play.legacy===3"));
 ok(ind+": old code falls behind",await ev(`(()=>{const b=C().biz,p=b.play,a=WAY.soft.good(b);p.old=10;const z=WAY.soft.good(b);p.old=0;return z<a})()`));
 ok(ind+": a break-in hurts, or asks what to say",await ev(`(()=>{const b=C().biz;b.play.users=60;b.brand=30;swBreach(b,[],1);return b.ind==="cyber"?b.play.broke===1:b.play.users<60&&b.brand<30})()`));
 ok(ind+": an old company gets a price",await ev(`(()=>{const b=C().biz,p=b.play;delete p.ver;p.plan=1;swFix(b);return p.price>0&&p.riv.length===3&&p.plan===undefined})()`));}
ok("no page errors",!errs.length,errs.slice(0,3));console.log(f?f+" FAILED":"all passed");await b.close();process.exit(f?1:0)})();
