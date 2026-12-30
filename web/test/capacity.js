const {chromium}=require("playwright"),fs=require("fs"),path=require("path");
// Going over a limit (computing, warehouses) shows red, says so, and asks before the year goes by.
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667}});let errs=[];p.on("pageerror",e=>errs.push(e.message));
const h=fs.readFileSync(path.join(__dirname,"../dist/index.html"),"utf8"),i=h.lastIndexOf("}"),f=path.join(process.env.SHOT_DIR||"/tmp","cap.html");fs.writeFileSync(f,h.slice(0,i)+";window.T={ev:x=>eval(x)}"+h.slice(i));
await p.goto("file://"+f);await p.click('[data-a="born"]');await p.waitForTimeout(200);
const ev=x=>p.evaluate(s=>T.ev(s),x),ok=(n,v,d)=>console.log((v?"PASS ":"FAIL ")+n+(v||d===undefined?"":" "+JSON.stringify(d)));
await ev(`(()=>{const c=C();c.age=35;c.money=9e8;c.st.smarts=80;S.pending=null;S.pq=[];ui.modal=null;devBizOpen("ai");const b=C().biz,p=b.play;p.subs=30e6;p.free=80e6;p.rent=1000;p.boss=0;p.dcs=[];ui.stack=[{id:"work"},{id:"biz"}];renderMain()})()`);
const row=p.locator('#pgbody [data-x="ovgo|dc"]');ok("the company page says it is over",await row.count()===1&&/Over by/.test(await row.textContent()));
ok("without scrolling",await row.evaluate(e=>e.getBoundingClientRect().bottom<=667));ok("with a pulsing red bar",await row.locator(".mb.over").count()===1);await p.waitForTimeout(1200);await p.screenshot({path:(process.env.SHOT_DIR||"/tmp")+"/over_company.png"});
await row.click();ok("tapping it opens computing",/What's using it/i.test(await p.textContent("#pgbody")));ok("its bar is red too",await p.locator("#pgbody .tb.over").count()===1);
const age=await ev("C().age");await ev(`ui.stack=[];renderMain()`);await p.click('[data-a="age"]');const t=await p.textContent("#mdl");
ok("a popup comes before the year",/Over computing power/.test(t)&&/Carry on anyway/.test(t)&&await ev("C().age")===age,t.slice(0,200));
ok("it fits",await p.evaluate(()=>{const m=document.querySelector("#mdl > *");return m.getBoundingClientRect().bottom<=667&&m.getBoundingClientRect().top>=0}));await p.waitForTimeout(1200);await p.screenshot({path:(process.env.SHOT_DIR||"/tmp")+"/over_popup.png"});
await p.click('#mdl [data-x="pl_rent"]');ok("rent is offered right there",/Rented computing/.test(await p.textContent("#mdl")));
await ev("ui.buy=null;ui.modal=null;ui.out=null;renderMain()");await p.click('[data-a="age"]');await p.click('#mdl [data-x="ovage"]');ok("carry on passes the year",await ev("C().age")===age+1);
ok("the year's news says who was turned away",await ev(`[ui.modal,...(ui.mq||[]),S.pending,...(S.pq||[])].some(x=>x&&/turned away/i.test(JSON.stringify(x)))`));
await ev("ui.modal=null;ui.mq=[];S.mq=null;S.pending=null;S.pq=[];ui.out=null;renderMain()");await p.click('[data-a="age"]');ok("and it doesn't nag again",await ev("C().age")===age+2||!/Carry on anyway/.test(await p.textContent("#mdl")));
await ev("ui.modal=null;ui.mq=[];S.mq=null;S.pending=null;S.pq=[];C().biz.play.boss=1;ui.stack=[{id:'work'},{id:'biz'}];renderMain()");ok("with room again the warning goes",await p.locator('#pgbody [data-x="ovgo|dc"]').count()===0);
await ev("ui.stack=[];renderMain()");await p.click('[data-a="age"]');ok("and it would ask afresh next time",await ev("C().biz.overOk===undefined"));
// The numbers add up: two finished campuses hold 200M whatever is training; unfinished ones say when.
await ev(`(()=>{ui.modal=null;ui.buy=null;ui.mq=[];S.pending=null;S.pq=[];const b=C().biz,p=b.play;p.boss=0;p.rent=0;p.subs=30e6;p.biz=2e6;p.free=40e6;const m={...p.models[0],id:"t1",st:"training",left:1,size:3},n={...m,id:"t2"};p.models.push(m,n);p.dcs=[{k:3,n:2,left:0}];ui.stack=[{id:"work"},{id:"biz"},{id:"bizway",arg:"dc"}];renderMain()})()`);
ok("two finished campuses are enough, with two big runs going",await ev(`(()=>{const b=C().biz;return aiRoom(b,aiNeed(b)).all===200e6&&!bizOver(b)})()`),await ev("[aiNeed(C().biz),aiRoom(C().biz,aiNeed(C().biz)).all]"));
ok("the page shows total room and what's spare",/Total room200M/.test(await p.textContent("#pgbody"))&&/Spare/.test(await p.textContent("#pgbody")));
ok("the rows add up to what users need",await ev(`(()=>{const L=aiLoad(C().biz),num=s=>{const m=/^([+−]?)([0-9.]+)([KMB]?)$/.exec(s);return m?(m[1]==="−"?-1:1)*m[2]*({K:1e3,M:1e6,B:1e9}[m[3]]||1):NaN};return Math.abs(L.rows.reduce((t,r)=>t+num(r[1]),0)-L.need)<L.need*.03})()`),await ev("JSON.stringify(aiLoad(C().biz).rows)"));
ok("unfinished campuses say what's coming and when",await ev(`(()=>{const b=C().biz;b.play.dcs=[{k:3,n:2,left:2}];const o=bizOver(b);return !!o&&/\\+200M ready in 2 years/.test(o.sub)})()`));
ok("an old save's block of campuses counts in full",await ev(`(()=>{const b=C().biz,p=b.play;p.dcs=[{k:3,n:2,left:0},{k:1,n:3,left:0}];return aiOwn(p)===206e6&&p.dcs.length===5})()`));
// Building says how long it lasts, growth waits in line instead of spilling over, and the free plan can be tightened.
await ev(`(()=>{const b=C().biz,p=b.play;ui.modal=null;ui.buy=null;p.boss=0;p.rent=0;p.subs=30e6;p.biz=0;p.free=40e6;p.models=p.models.filter(m=>m.st!=="training");p.dcs=[{k:3,n:1,left:0}];C().country="United States";b.capital=81e9;ui.stack=[{id:"work"},{id:"biz"},{id:"bizway",arg:"dc"}];renderMain()})()`);
await p.click('#pgbody [data-x="bizway|building:3"]');await p.click('#pgbody [data-x="pl_dc|3"]');ok("a new campus says how long it lasts",/Enough for/.test(await p.textContent("#mdl")),(await p.textContent("#mdl")).slice(0,200));
const quote=async n=>await p.textContent("#pfamt")===await ev("countText("+n+",+document.getElementById('ain').dataset.each,true)");
ok("a campus shows its construction total at one",await quote(1));
await p.click('#mdl [data-x="ain|1"]');ok("plus updates the construction total",await quote(2));
await p.locator("#ain").fill("4");ok("the slider shows the total for four campuses",await quote(4));
ok("the capacity estimate stays visible alongside the total",/Enough for/.test(await p.textContent("#mdl")));
await p.click('#mdl [data-x="ain|-1"]');ok("minus updates the construction total",await quote(3));
await p.click("#pfamt");await p.fill("#rgtype","4");await p.press("#rgtype","Enter");ok("typing a quantity updates the total",await quote(4));
ok("the build quote fits 375x667",await p.evaluate(()=>{const m=document.getElementById("mdl"),r=m.getBoundingClientRect();return m.scrollHeight<=m.clientHeight+2&&r.top>=0&&r.bottom<=668}));
const cost=await ev("+document.getElementById('ain').dataset.each*4"),cash=await ev("C().biz.capital");
await p.click('#mdl [data-x="pl_dcDo|3"]');ok("the displayed construction total is what the company pays",await ev("C().biz.capital")===cash-cost);

ok("a full company queues new users and loses none",await ev(`(()=>{const b=C().biz,p=b.play;p.dcs=[{k:3,n:1,left:0}];p.subs=aiNeed(b)>0?p.subs*(98e6/aiNeed(b)):p.subs;p.free=0;p.subs*=98e6/aiNeed(b);const x=aiNext(b);return x.need<=104e6&&x.lost===0})()`));
await ev(`(()=>{ui.buy=null;ui.modal=null;const p=C().biz.play;p.freeOn=true;p.freeLim=false;p.free=40e6;ui.stack=[{id:"work"},{id:"biz"},{id:"bizway",arg:"plans"}];renderMain()})()`);
const f0=await ev("aiNeed(C().biz)");await p.click('#pgbody [data-x="pl_freeplan"]');await p.click('#mdl [data-x="pl_freelim"]');ok("a limited free plan takes less computing",await ev("C().biz.play.freeLim")&&await ev("aiNeed(C().biz)")<f0);
// Alike buildings share a row; the row opens one, with its upgrade and Sell.
await ev(`(()=>{const b=C().biz,p=b.play;ui.modal=null;ui.buy=null;ui.mq=[];S.pending=null;S.pq=[];b.capital=1e12;p.dcs=[...Array.from({length:28},()=>({id:uid(),n:1,k:3,left:0,cool:true,ex:true})),{id:uid(),n:1,k:3,left:2}];ui.stack=[{id:"work"},{id:"biz"},{id:"bizway",arg:"building:3"}];renderMain()})()`);
const rows=p.locator('#pgbody [data-x^="pl_dcview|"]');ok("29 campuses make two rows, the unfinished one first",await rows.count()===2&&/Building/.test(await rows.first().textContent()));
ok("the list fits the width",await p.evaluate(()=>document.getElementById("pgbody").scrollWidth<=375));
await rows.nth(1).click();ok("a row opens its building",/One of 28 alike/.test(await p.textContent("#mdl")));
ok("the popup fits",await p.evaluate(()=>{const r=document.querySelector("#mdl > *").getBoundingClientRect();return r.top>=0&&r.bottom<=667}));
await p.click('#mdl [data-x^="pl_expand|"]');ok("upgrade still asks first",/Installation/.test(await p.textContent("#mdl")));await ev("ui.buy=null;ui.modal=null;ui.out=null;renderMain()");
await rows.nth(1).click();await p.click('#mdl [data-x^="pl_own|"]');await p.click('#mdl [data-x^="pl_ownDo|"]');ok("and one can be sold from there",await ev("C().biz.play.dcs.length===28"));
ok("no errors",!errs.length,errs.slice(0,3));await b.close()})();
