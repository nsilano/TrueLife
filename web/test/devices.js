// Device and vehicle makers: the next model, the rising standard, batch sizes, console games, big orders and two-year factories.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:2,reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(5000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=dir+"/devices.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={ev:x=>eval(x)}"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x)));if(!v)f++},ev=x=>p.evaluate(x=>T.ev(x),x),shot=n=>p.screenshot({path:dir+"/devices_"+n+".png"});
const fits=async n=>{const m=await p.evaluate(()=>{const m=document.getElementById("mdl");return[m.scrollHeight,m.clientHeight,m.getBoundingClientRect().bottom]});ok(n+" fits 375x667",m[1]>0&&m[0]<=m[1]+2&&m[2]<=668,m)};
const home=()=>ev(`ui.modal=null;ui.buy=null;S.pending=null;S.pq=[];ui.stack=[{id:"work"},{id:"biz"}];renderMain()`);
const tap=async x=>{if(!await p.locator(`#pgbody [data-x="${x}"]`).count()&&await p.locator('#pgbody [data-x="bizrun"]').count())await p.click('#pgbody [data-x="bizrun"]');await p.click(`#pgbody [data-x="${x}"]`);await p.waitForTimeout(100)};
const press=async t=>{await p.locator("#mdl button",{hasText:t}).first().click();await p.waitForTimeout(100)},text=()=>p.textContent("#mdl");
await ev(`window.mkco=ind=>{const c=C();c.country="United States";c.age=30;c.prison=null;c.fugitive=false;c.retired=false;c.alive=true;c.biz=null;c.job=null;c.money=9e12;c.st.smarts=90;S.pending=null;S.pq=[];c.yr.uses={};bizAction("foundDo|"+ind,{});const b=C().biz;b.capital=bizK(b)*5;b.salary=0;b.play.boss=false;return 1};window.settle=()=>{const b=C().biz;C().yr.uses={};return motorSettle(b,bizMarket())}`);
// The next model
await ev(`mkco("phones")`);await home();const m0=await ev("C().biz.play.models[0]");await tap("bizcar|"+m0.id);await tap("pl_next|"+m0.id);await fits("next model parts");ok("phones: the next one keeps the name and counts up",(await text()).includes(m0.name+" 2"));
await press("See what you've got");await fits("next model plan");ok("phones: it says what it replaces",/It replaces: The /.test(await text()));await press("Build it");await fits("how many");ok("phones: asks how many to build",/How many phones/.test(await text()));await shot("howmany");
await press("Go big");ok("phones: in production with a batch size",await ev(`C().biz.play.models.some(m=>m.run==="lots"&&m.next)`));
await ev("settle()");ok("phones: the new one takes the old one's place",await ev(`(()=>{const L=C().biz.play.models;return L.length===1&&L[0].name.endsWith(" 2")&&L[0].age===0})()`));
const y=await ev(`(()=>{const y=settle();return y.rows.map(r=>r.join(" "))})()`);ok("phones: the first year says how the batch went",y.some(r=>/unsold|sold out|batch/.test(r)),y);
ok("phones: too big a batch loses money",await ev(`(()=>{const b=C().biz,m=b.play.models[0],run=(k,g)=>{const c=JSON.stringify(b.play);m.age=0;const x=b.play.models[0];x.age=0;x.run=k;x.guess=g;const y=motorSettle(b,bizMarket());b.play=JSON.parse(c);return y.rev-y.cogs};const g=mkGuess(b,b.play.models[0]);return run("plan",g)>run("plan",g*30)})()`));
ok("phones: new technology makes old designs sell less",await ev(`(()=>{const b=C().biz,m=b.play.models[0],a=motorDraw(b,m,bizMarket());b.play.tech++;return motorDraw(b,m,bizMarket())<a*.9})()`));
await home();await tap("bizcar|"+await ev("C().biz.play.models[0].id"));ok("phones: the model page says it's behind",(await p.textContent("#pgbody")).includes("Behind · sells"));await shot("behind");
// Console games
await ev(`mkco("consoles")`);await home();await tap("pl_games");await fits("games");await shot("games");const g0=await ev("C().biz.play.games");await press("Sign them");ok("consoles: signing adds games",await ev("C().biz.play.games")>g0);
ok("consoles: more games, more buyers",await ev(`(()=>{const b=C().biz,m=b.play.models[0];b.play.games=20;const a=motorDraw(b,m,bizMarket());b.play.games=90;return motorDraw(b,m,bizMarket())>a*1.4})()`));
ok("consoles: can sell below cost and earns a cut of games",await ev(`motorPrices(C().biz.play.models[0],mkX(C().biz)).length===8&&settle().rows.some(r=>r[0]==="Your cut of game sales")`));
// Big orders and a two-year factory
await ev(`mkco("chips")`);await home();await tap("pl_orders");ok("chips: no design, no order",(await text()).includes("Start a new design"));
await home();await tap("pl_new");await press("Choose the parts");await press("See what you've got");await press("Build it");await home();await tap("pl_orders");await fits("orders");await shot("orders");const who=await ev("C().biz.play.offers[0].n");await press("Sign with "+who);ok("chips: order signed",await ev("C().biz.play.orders.length===1"));
await ev(`(()=>{const b=C().biz,o=b.play.orders[0];o.min=0;o.yrs=3;settle()})()`);ok("chips: a good chip gets paid",await ev(`(()=>{const y=settle();return y.rows.some(r=>r[0].endsWith("'s order"))})()`));
ok("chips: a bad one is cancelled",await ev(`(()=>{const b=C().biz;b.play.orders[0].min=101;const y=settle();return !b.play.orders.length&&y.rows.some(r=>r[0].endsWith("cancelled"))})()`));
await home();await tap("pl_line");await press("Build it");const L=await ev("C().biz.play.lines");ok("chips: the factory takes two years",await ev("C().biz.play.fab===2"));await ev("settle()");ok("chips: not ready after one",await ev("C().biz.play.lines")===L);await ev("settle()");ok("chips: ready after two",await ev("C().biz.play.lines")===L+1);
// Old saves
ok("an old save gets the new fields",await ev(`(()=>{const b=C().biz;delete b.play.tech;delete b.play.orders;b.play.models.forEach(m=>delete m.tech);mkFix(b);return b.play.tech===0&&b.play.offers.length===2&&!mkBehind(b,b.play.models[0])})()`));
await ev(`mkco("cars")`);await home();await tap("bizcar|"+await ev("C().biz.play.models[0].id"));ok("cars: has a next model, no technology race",(await p.textContent("#pgbody")).includes("Make the Next One")&&await ev("!mkX(C().biz).tech"));
ok("no page errors",!errs.length,errs.slice(0,3));console.log(f?f+" FAILED":"all passed");await b.close();process.exit(f?1:0)})();
