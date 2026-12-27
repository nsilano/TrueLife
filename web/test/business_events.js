// Strange days written for each of the 90 businesses, and food suppliers for everyone who serves food.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:2,reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(4000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=dir+"/bizev.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={ev:x=>eval(x)};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x)));if(!v)f++},ev=x=>p.evaluate(x=>T.ev(x),x),shot=n=>p.screenshot({path:dir+"/bizev_"+n+".png"});
const size=()=>p.evaluate(()=>{const m=document.getElementById("mdl");return[m.scrollHeight,m.clientHeight,m.getBoundingClientRect().bottom]}),fits=async n=>{const m=await size();ok(n+" fits 375x667",m[0]<=m[1]+2&&m[2]<=668,m)};
const go=async s=>{await ev(`ui.modal=null;ui.buy=null;S.pending=null;S.pq=[];ui.stack=${JSON.stringify(s)};renderMain()`)},tap=async x=>{if(!await p.locator(`#pgbody [data-x="${x}"]`).count()&&await p.locator('#pgbody [data-x="bizrun"]').count())await p.click('#pgbody [data-x="bizrun"]');await p.click(`#pgbody [data-x="${x}"]`);await p.waitForTimeout(80)},press=async x=>{await p.click(`#mdl [data-x="${x}"]`);await p.waitForTimeout(80)};
// Every business plays its own way now, so chocolate and shoes are made ordinary here to test what all companies share.
await ev("delete BIZ_PLAY.chocolate;delete BIZ_PLAY.shoes");
await ev(`window.fresh=(ind="chocolate")=>{const c=C();c.age=40;c.prison=null;c.fugitive=false;c.retired=false;c.biz=null;c.job=null;c.record=0;c.alive=true;c.money=5e10;c.stress=30;c.karma=50;c.fit=60;for(const k in c.st)c.st[k]=60;c.yr=newYear();S.pending=null;S.pq=[];S.verdict=null;ui.modal=null;ui.buy=null;S.bizM=null;bizAction("foundDo|"+ind,{bzkind:"local"});S.pending=null;S.pq=[];const b=c.biz;b.name="Bluebird Collective";b.capital=bizK(b)*3;b.years=3;b.brand=10;b.up=50;return b};0`);
// 1. Every business has its own days, and every choice does something.
const own=await ev(`BIZ_IND.map(i=>[i.id,BIZ_OWN.filter(x=>x.need==="p:"+i.id).length]).filter(x=>x[1]<2)`);ok("all 90 businesses have at least two of their own",!own.length,own);
const names=await ev(`BIZ_OWN.filter(x=>x.need.startsWith("p:")&&!BIZ_IND.some(i=>"p:"+i.id===x.need)||bizPrompts().filter(q=>q.id===x.id).length!==1).map(x=>x.id)`);ok("ids are unique and point at real businesses",!names.length,names);
const r=await ev(`(()=>{const bad=[],dead=[];let n=0;for(const x of BIZ_OWN)for(let i=0;i<x.c.length;i++)for(const good of [1,0]){if(!good&&!x.c[i].bad)continue;const b=fresh(x.need.startsWith("p:")?x.need.slice(2):"chocolate"),c=C();
 if(x.need==="food:low"||x.need==="food:high")for(const q of b.products)q.sup=foodSup(b,q.type,x.need==="food:low"?"cheap":"best");if(!bizFits(x,b))bad.push(x.id+" never fits");
 if(!x.c[i].bad&&!x.c[i].r&&!x.c[i].cost)bad.push(x.id+i+" gives no hint");bizPrompt(x);const q=S.pending;if(/\\{\\w*\\}?|undefined|NaN/.test(q.title+q.text+q.rows.flat().join()+JSON.stringify(q.choices.map(z=>z.t||z)).replace(/[{}]/g,m=>"")))bad.push(x.id+" raw text");
 const snap=()=>JSON.stringify([c.st,c.stress,c.karma,b.capital,b.brand,b.up,b.perf,b.staff.map(s=>s.morale),fame()]),was=snap(),p0=x.c[i].p;if(p0!=null)x.c[i].p=good?9:-9;choose(i);if(p0!=null)x.c[i].p=p0;n++;
 if(snap()===was)dead.push(x.id+i);const last=JSON.stringify(S.log.at(-1).e.at(-1));if(/\\{\\w+\\}|undefined|NaN/.test(last))bad.push(last);if(!S.verdict)bad.push(x.id+i+" no result popup")}return{bad,dead,n}})()`);
ok("all "+r.n+" outcomes resolve cleanly",!r.bad.length,r.bad.slice(0,12));ok("every choice changes something",!r.dead.length,r.dead);
// 2. They fit the smallest phone, pictures included.
const tall=[];for(const id of await ev("BIZ_OWN.map(x=>x.id)")){await ev(`(()=>{const x=BIZ_OWN.find(q=>q.id==="${id}");fresh(x.need.startsWith("p:")?x.need.slice(2):"chocolate");bizPrompt(x);renderMain()})()`);const m=await size();if(m[0]>m[1]+2||m[2]>668)tall.push([id,m]);if(["own_cinema_0","own_carwash_1","own_rockets_1","own_food_low_0","own_steakhouse_0"].includes(id))await shot(id)}
ok("all prompts fit 375x667",!tall.length,tall);
// 3. They really come up, only for their own business, and not again for twelve years.
const s=await ev(`(()=>{let own=0,years=0,wrong=0,soon=0;for(const ind of ["cars","chocolate","cinema","vet","rockets"])for(let k=0;k<30;k++){const b=fresh(ind),at={};for(let y=0;y<20;y++){C().age++;years++;S.pending=null;S.pq=[];bizRollEvent();const x=BIZ_OWN.find(x=>x.id===S.pending?.ctx?.id);if(!x)continue;own++;if(x.need!=="p:"+ind&&!x.need.startsWith("food:"))wrong++;if(at[x.id]!=null&&C().age-at[x.id]<12)soon++;at[x.id]=C().age}}return{rate:own/years,wrong,soon}})()`);
ok("a business meets its own strange days",s.rate>.07&&s.rate<.3&&!s.wrong&&!s.soon,s);
await ev(`(()=>{fresh("cinema");bizPrompt(BIZ_OWN.find(x=>x.id==="own_cinema_0"));renderMain()})()`);await p.locator("#mdl .opts button,#mdl [data-a=choose]").nth(1).click();await p.waitForTimeout(200);ok("renting the theater to the gamer pays",/eleven hours/.test(await p.textContent("#mdl"))&&/Company capital/.test(await p.textContent("#mdl")));await fits("the result");await shot("result");
// 4. Food suppliers for something you cook.
const pid=await ev(`fresh("chocolate").products[0].id`),prod=[{id:"work"},{id:"biz"},{id:"bizproduct",arg:pid}],list=[...prod,{id:"bizfoods",arg:pid}];await go(prod);await tap("bizfoods|"+pid);
const t=await p.textContent("#pgbody");ok("four suppliers to compare",await p.locator('#pgbody [data-x^="food|"]').count()===4&&/a unit/.test(t)&&/Yours now/.test(t));await shot("suppliers");
for(const k of ["cheap","basic","fresh","best"]){await go(list);await tap("food|"+k+"|"+pid);await fits(k);if(k==="best")await shot("supplier")}
await press("foodDo|best|"+pid);ok("the best costs more and is better",await ev(`(()=>{const b=C().biz,q=b.products[0];return q.sup.tier==="best"&&q.sup.q===96&&q.sup.cost>foodCost(b,q.type,"cheap")*2})()`));
await go(list);await tap("food|cheap|"+pid);await press("foodAll|cheap|"+pid);ok("one supplier for everything",await ev(`C().biz.products.every(q=>q.sup.tier==="cheap")`));
ok("better food sells more",await ev(`(()=>{const b=C().biz,q=b.products[0],n=k=>{q.sup=foodSup(b,q.type,k);return bizDemandUnits(b,q)};return n("best")>n("fresh")&&n("fresh")>n("basic")&&n("basic")>n("cheap")})()`));
await ev(`C().st.charm=100;Math._r=Math.random;C().yr.uses={}`);let deal=false;for(let k=0;k<12&&!deal;k++){await ev("C().yr.uses={}");await go(list);await tap("food|fresh|"+pid);await press("foodHag|fresh|"+pid);deal=await ev("C().biz.deal?.fresh===10")}
ok("haggling can win 10% off for good",deal&&await ev(`(()=>{const b=C().biz,t=b.products[0].type;return foodCost(b,t,"fresh")<bizBase(t)*FOOD_SUP.fresh[3]*.95})()`));await go(list);await tap("food|best|"+pid);ok("one haggle a year",await p.locator('#mdl [data-x^="foodHag"]').count()===0);
// 5. And for the snack counter.
await ev(`fresh("cinema")`);await go([{id:"work"},{id:"biz"},{id:"bizsnacks"}]);await shot("snacks");await tap("bizfoods");ok("theaters choose a food supplier too",/cheaper/.test(await p.textContent("#pgbody"))&&/pricier/.test(await p.textContent("#pgbody")));await shot("theater_suppliers");
await tap("food|best|");await fits("theater supplier");await shot("theater_supplier");const y0=await ev(`JSON.stringify(cineSnack(C().biz,{Comedy:1}))`);await press("foodDo|best|");
ok("great snacks: guests spend more, food costs more",await ev(`(()=>{const a=${y0},z=cineSnack(C().biz,{Comedy:1});return C().biz.play.sup==="best"&&z.spend>a.spend&&z.cost>a.cost*1.5})()`));
ok("the food critic needs top food, the crunch needs bad food",await ev(`(()=>{const b=C().biz,L=()=>BIZ_OWN.filter(x=>x.need.startsWith("food:")&&bizFits(x,b)).map(x=>x.need).join();const hi=L();b.play.sup="cheap";const lo=L();delete b.play.sup;return hi==="food:high"&&lo==="food:low,food:low"&&L()===""})()`));
// 6. Everyone else keeps looking for suppliers the old way.
const q2=await ev(`fresh("shoes").products[0].id`);await go([{id:"work"},{id:"biz"},{id:"bizproduct",arg:q2}]);await tap("supplier|"+q2);await fits("new supplier");await press("supDo|"+q2);ok("shoes still use the old supplier search",await ev(`!C().biz.products[0].sup.tier`));
ok("no script errors",!errs.length,errs);console.log(f?f+" FAILED":"ALL PASS");await b.close();process.exit(f?1:0)})();
