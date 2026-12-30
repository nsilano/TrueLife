// Selling locations, warehouses and plants, online shops, and the real rules about them.
const {chromium}=require("playwright"),fs=require("fs");
const devopen=require("./devopen");
(async()=>{const br=await chromium.launch(),p=await br.newPage({viewport:{width:375,height:667},deviceScaleFactor:2,reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(4000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=dir+"/sites.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={ev:x=>eval(x)};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x)));if(!v)f++},ev=x=>p.evaluate(x=>T.ev(x),x),shot=n=>p.screenshot({path:dir+"/sites_"+n+".png"}),txt=()=>p.textContent("#mdl"),page=()=>p.textContent("#pgbody");
const fit=async()=>p.evaluate(()=>{const m=document.getElementById("mdl"),r=m.getBoundingClientRect();return m.scrollHeight<=m.clientHeight+2&&r.bottom<=668&&r.top>=0}),fits=async n=>ok(n+" fits 375x667",await fit());
const set=async(id,x="",at="United States")=>ev(`(()=>{const c=C();c.age=35;c.country="United States";c.job=null;c.prison=null;c.yr.uses={};S.pending=null;S.pq=[];ui.modal=null;ui.buy=null;devBizOpen("${id}");const b=C().biz;b.at="${at}";b.capital=1e12;${x};ui.stack=[{id:"work"},{id:"biz"}];renderMain()})()`);
const row=async x=>{await p.click(`#pgbody [data-x="${x}"]`);await p.waitForTimeout(30)},press=async x=>{await p.click(`#mdl [data-x="${x}"]`);await p.waitForTimeout(40)},done=()=>ev("ui.modal=null;ui.buy=null;renderMain()"),year=()=>ev("(()=>{const c=C();c.age++;c.yr.uses={};c.stress=20;bizYear();S.pending=null;S.pq=[]})()");
const slide=(id,v)=>p.evaluate(([id,v])=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}))},[id,v]),has=x=>p.locator(`#pgbody [data-x="${x}"]`).count();
// Every business: the right rows are there, each one opens, and every popup fits.
const ids=await ev("BIZ_IND.map(i=>i.id)"),bad=[],count={site:0,web:0,none:0,drop:0};
for(const id of ids){await set(id,'if(!BIZ_PLAY[b.ind].fixed)b.locs=8;b.over=0;b.wh=0');const T_=await ev(`(()=>{const b=C().biz;return{s:!!SITE["${id}"],max:bizWebMax(b),law:!!bizLaw(b),drop:bizCanDrop(b),fixed:!!BIZ_PLAY["${id}"].fixed}})()`);
 if(!!await has("site")!==T_.s||!!await has("web")!==(T_.s&&(T_.max>0||T_.law))||!!await has("close")===T_.fixed)bad.push(id+" rows");
 if(!T_.s)count.none++;if(T_.drop)count.drop++;
 if(!T_.fixed){await row("close");if(!await fit()||!/Each one sells for/.test(await txt()))bad.push(id+" close");await done()}
 if(T_.s){count.site++;await row("site");const t=await txt();if(!await fit()||/undefined|NaN/.test(t)||!/You have/.test(t))bad.push(id+" site");await done()}
 if(await has("web")){await row("web");const t=await txt();if(!await fit()||/undefined|NaN/.test(t))bad.push(id+" web");if(T_.max){count.web++;await press("webDo");if(!await ev("C().biz.web?.lvl===1"))bad.push(id+" open web")}else if(!/Not allowed/.test(t))bad.push(id+" law");await done()}
 for(let y=0;y<2;y++)await year();if(!await ev("!C().biz||[C().biz.capital,C().biz.rev,bizValue(C().biz),bizNeed(C().biz)].every(Number.isFinite)"))bad.push(id+" money")}
ok("all "+ids.length+" businesses have the right rows and working popups",!bad.length,bad);console.log(JSON.stringify(count));
ok("restaurants, hotels, casinos and salons have neither",await ev('["foodtruck","bakery","pizzeria","coffee","steakhouse","fastfood","hotel","casino","nightclub","salon","gym","spa","dental","vet","cinema","themepark","cruise","airline"].every(x=>!SITE[x])'));
// Selling locations.
await set("books","b.locs=12;b.wh=1");await shot("page");await row("close");await shot("close");await slide("bzclose","5");const c0=await ev("[C().biz.capital,bizSpotPay(C().biz)]");await press("closeDo");ok("sells five for the price shown",await ev(`C().biz.locs===7&&C().biz.capital===${c0[0]}+5*${c0[1]}`));await fits("sold");
ok("selling pays less than opening costs",await ev('BIZ_IND.every(i=>{devBizOpen(i.id);const b=C().biz;b.locs=9;b.perf=100;bizMarket().d[i.id]=100;return bizSpotPay(b)<bizOpenCost(b)*.56})'));
await set("books");await row("close");ok("the only one can't be sold",/only store/.test(await txt()),await txt());await done();
// Warehouses cap sales.
await set("books","b.locs=30;b.wh=0;bizHire(b,200)");ok("no room is written on the page",/Full: 83% of orders turned away/.test(await page()),await page());await row("site");await fits("warehouse");await shot("site_full");ok("suggests how many to buy",/^3/.test(await p.textContent("#pfamt"))&&/3 more would fix it/.test(await txt()),await p.inputValue("#bzsite"));
const cap=await ev("bizForecast(C().biz).rev");await press("siteDo");await fits("bought");ok("three warehouses let every store sell",await ev(`C().biz.wh===3&&Math.abs(bizForecast(C().biz).rev/${cap}-6)<.3`),await ev(`[C().biz.wh,bizForecast(C().biz).rev/${cap}]`));await done();
await ev("C().biz.locs=60;renderMain()");await row("site");await fits("warehouse with every button");await shot("site_all");await done();await ev("C().biz.locs=30;renderMain()");await row("site");await press("siteSell");await fits("sell one");await press("siteSold");ok("sells one",await ev("C().biz.wh===2"));await done();
const tight=await ev("bizForecast(C().biz)");await row("site");await press("siteOver");ok("others can ship the rest, for a cut",await ev(`(()=>{const f=bizForecast(C().biz);return f.rev>${tight.rev}*1.1&&f.out>${tight.out}})()`));await done();ok("the page says so",/Others ship/.test(await page()));
await set("books","b.locs=5");await year();ok("small companies need none",await ev("C().biz.wh===0"));await set("grocery","b.locs=400;b.years=5");await year();ok("an old save starts with enough",await ev("C().biz.wh===40&&!siteLost(C().biz)"),await ev("C().biz.wh"));
await p.evaluate(()=>0);await set("books","b.locs=5;b.wh=0");await row("facilities");await slide("bzn","1");await ev("bizAction('openDo',{bzn:10})");ok("opening past your room warns you",await ev("/turn away/.test(bizAction('openDo',{bzn:1}).msg||JSON.stringify(bizAction('openDo',{bzn:1})))"));await done();
// Online shop, from nothing to online only and back.
await set("books","b.locs=6;bizHire(b,99);b.perf=70");await row("web");await fits("web closed");await shot("web_new");ok("can't go online only on day one",!await p.locator('#mdl [data-x="webOnly"]').count());await press("webDo");await fits("web opened");await done();
for(let k=0;k<3;k++){await row("web");await press("webDo");await done()}ok("four steps, then done",await ev("C().biz.web.lvl===4"));await ev("C().biz.wh=9;0");const share=[];for(let y=0;y<9;y++){share.push(await ev("bizWebShare(C().biz)"));await ev("C().biz.perf=70;C().biz.capital=1e12;0");await year()}
ok("online sales build up year by year",share[1]>share[0]&&share[8]>.5&&share[2]<.5,share.map(x=>x.toFixed(2)));
await done();await row("web");await fits("web ready");await shot("web_ready");await press("webOnly");await fits("online only");await shot("web_only");const m0=await ev("C().biz.capital");await press("webOnlyDo");await fits("gone online");await done();ok("stores are sold",await ev(`C().biz.locs===1&&C().biz.web.only===1&&C().biz.capital>${m0}`));await shot("page_only");
ok("the page shows it",/Facilities \(online only\)/.test(await page())&&/All your sales/.test(await page())&&!await has("close"),await page());const n0=await ev("C().biz.web.n");for(let y=0;y<5;y++){await ev("C().biz.perf=75;C().biz.brand=40;bizHire(C().biz,99);0");await year()}ok("a well-run online business grows",await ev(`C().biz.web.n>${n0}*1.3&&C().biz.rev>0`),[n0,await ev("C().biz.web.n")]);
await done();await row("hire");await fits("hire online");await shot("hire_online");await done();await row("facilities");await fits("reopen");await press("openDo");ok("stores can come back",await ev("C().biz.locs===1&&!C().biz.web.only&&bizStores(C().biz)===1"));await done();
// Real rules.
const rule=(id,at,x="")=>ev(`(()=>{devBizOpen("${id}");const b=C().biz;b.at="${at}";${x};return bizWebMax(b)})()`);
ok("US and Brazilian car makers sell through dealers",await rule("cars","United States")===0&&await rule("cars","Brazil")===0&&await rule("motorcycles","United States")===0);ok("other countries let them sell directly",await rule("cars","Germany")>0);
ok("an electric-only car maker gets some US states",await rule("cars","United States",'b.play.models=[{age:30,fuel:"electric"}]')===.15&&await rule("cars","United States",'b.play.models=[{age:30,fuel:"electric"},{age:30,fuel:"gas"}]')===0);
ok("beer goes through distributors, wine can be mailed",await rule("brewery","United States")===.1&&await rule("winery","United States")===.4&&await rule("brewery","Sweden")===0&&await rule("winery","Norway")===0);
ok("medicine: US patients only",await rule("pharma","United States")===.15&&await rule("pharma","Germany")===0);ok("cannabis stays local",await rule("cannabis","Canada")===.2);
await set("cars");await row("web");ok("the popup explains the dealer rule",/dealers/.test(await txt()));await fits("dealer rule");await shot("law");await done();
// Heirs, old companies and the dev console.
ok("an heir buys the warehouses they need",await ev(`(()=>{devBizOpen("books");const b=C().biz;b.locs=40;b.wh=0;b.capital=1e9;b.run=1;b.heir={name:"Ann Lee",ready:70,smarts:70};bizRunYear(b);return b.wh===4||b.wh===5})()`),await ev("C().biz.wh"));
await set("books");for(const[k,t]of[["web","C().biz.web.lvl===4"],["full","siteLost(C().biz)>0"],["room","!siteLost(C().biz)"],["land",'C().biz.at==="Germany"']]){await ev(`dev.open=true;renderDev()`);await devopen(p,`#dev [data-x="bizsite|${k}"]`);await p.click(`#dev [data-x="bizsite|${k}"]`);ok("dev button "+k,await ev(t))}
ok("no page errors",!errs.length,errs);console.log(f?f+" FAILED":"ALL PASS");await br.close();process.exit(f?1:0)})();
