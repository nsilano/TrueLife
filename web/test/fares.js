// Fares and room rates against the others: airline, taxi, delivery, trucking, hotel and cruise.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:2,reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(5000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=dir+"/fares.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={ev:x=>eval(x)}"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x)));if(!v)f++},ev=x=>p.evaluate(x=>T.ev(x),x),shot=n=>p.screenshot({path:dir+"/fares_"+n+".png"});
const fits=async n=>{const m=await p.evaluate(()=>{const m=document.getElementById("mdl");return[m.scrollHeight,m.clientHeight,m.getBoundingClientRect().bottom]});ok(n+" fits 375x667",m[1]>0&&m[0]<=m[1]+2&&m[2]<=668,m)};
const home=()=>ev(`ui.modal=null;ui.buy=null;S.pending=null;S.pq=[];ui.stack=[{id:"work"},{id:"biz"}];renderMain()`);
const tap=async x=>{if(!await p.locator(`#pgbody [data-x="${x}"]`).count()&&await p.locator('#pgbody [data-x="bizrun"]').count())await p.click('#pgbody [data-x="bizrun"]');await p.click(`#pgbody [data-x="${x}"]`);await p.waitForTimeout(80)};
await ev(`window.mkco=ind=>{const c=C();c.country="United States";c.age=30;c.prison=null;c.fugitive=false;c.retired=false;c.alive=true;c.biz=null;c.job=null;c.money=9e10;S.pending=null;S.pq=[];c.yr.uses={};bizAction("foundDo|"+ind,{});const b=C().biz;b.capital=bizK(b)*3;b.salary=0;return 1}`);
for(const ind of ["airline","taxi","delivery","trucking"]){await ev(`mkco("${ind}")`);await home();await tap("pl_fare");await fits(ind+" fares");ok(ind+": the others' prices and how full you are",/How full you are/.test(await p.textContent("#mdl")));await shot(ind);
 ok(ind+": dearer means fewer customers",await ev(`(()=>{const b=C().biz,p=b.play,n=f=>{p.fare=f;return WAY.fleet.lines(b).reduce((t,l)=>t+l.want,0)};const r=n(70)>n(100)&&n(100)>n(150);p.fare=100;return r})()`));
 await ev(`bizAction("pl_fareDo",{gfare:fareOf(C().biz,70)})`);ok(ind+": the price is set",await ev("C().biz.play.fare<=75"));
 ok(ind+": undercutting starts a price war",await ev(`(()=>{const b=C().biz,a=rivAvg(b.play),rows=[];rivMove(b,60,rows);return rivAvg(b.play)<a&&rows[0][0]==="Price war"})()`));
 ok(ind+": an old company gets rivals at the usual price",await ev(`(()=>{const b=C().biz;delete b.play.riv;delete b.play.fare;rivFix(b);return b.play.fare===100&&b.play.riv.length===3})()`));}
for(const ind of ["hotel","cruise"]){await ev(`mkco("${ind}")`);await home();await tap("pl_fee|0");await fits(ind+" prices");ok(ind+": rates in money, yours and theirs",/Yours, a night[\s\S]*The others/.test(await p.textContent("#mdl")));await shot(ind);
 ok(ind+": cheaper rivals take your guests",await ev(`(()=>{const b=C().biz,p=b.play,n=()=>WAY.guests.want(b,"basic",0),a=n();p.riv.forEach(x=>x.k=70);return n()<a})()`));}
const open_=async ind=>{await ev(`mkco("${ind}")`);await home()},press=async(t)=>{await p.locator("#mdl button",{hasText:t}).first().click();await p.waitForTimeout(100)};
await open_("airline");await home();await tap("bizway|shop");await tap("pl_buy|jet");await fits("lease offer");const n0=await ev("C().biz.play.v.length"),c0=await ev("C().biz.capital");await press("Lease it");ok("airline: leasing costs nothing up front",await ev("C().biz.play.v.length")===n0+1&&await ev("C().biz.capital")===c0);
ok("airline: the lease is a yearly cost and not an asset",await ev(`(()=>{const b=C().biz,y=WAY.fleet.sum(b,bizMarket());return y.rows.some(r=>r[0]==="Leases")&&WAY.fleet.assets(b)<b.play.v.reduce((t,x)=>t+wd(b).types[x.k].cost,0)*bizK(b)*.5})()`));
await open_("taxi");for(const x of ["pl_split","pl_hours","pl_apps"]){await home();await tap(x);await fits("taxi "+x);await shot(x)}
ok("taxi: a tight labor market rewards a bigger share",await ev(`(()=>{const b=C().biz,p=b.play;p.labor=-.2;p.split=0;const a=fltMoney(b);p.split=2;return fltMoney(b)>a})()`));
await ev(`bizAction("pl_appDo|their",{})`);ok("taxi: joining the app",await ev(`C().biz.play.join==="their"`));await ev(`bizAction("pl_hoursDo",{ghr:"night"});bizAction("pl_splitDo",{gsp:2})`);ok("taxi: shifts and split are set",await ev(`C().biz.play.hours==="night"&&C().biz.play.split===2`));
for(const ind of ["trucking","delivery"]){await open_(ind);await tap("bizway|offers");const id=await ev("C().biz.play.offers[0].id");await tap("pl_offer|"+id);await fits(ind+" offer");await shot(ind+"_offer");await ev("C().biz.play.time=90");await press("Sign it");ok(ind+": signed",await ev("C().biz.play.deals.length")===1);
 ok(ind+": too few trucks means fines and then they walk",await ev(`(()=>{const b=C().biz,p=b.play,W=WAY.fleet;p.deals[0].need=40;p.deals[0].yrs=5;let y=W.sum(b,bizMarket());if(!y.short||!y.rows.some(r=>r[0]==="Late delivery fines"))return false;W.turn(b,bizMarket(),y,[]);y=W.sum(b,bizMarket());W.turn(b,bizMarket(),y,[]);return !p.deals.length&&p.offers.length===3})()`));}
await open_("cruise");for(const x of ["pl_sail","pl_clean"]){await home();await tap(x);await fits("cruise "+x);await shot(x)}
await ev(`bizAction("pl_sailDo",{gsl:"ice"});bizAction("pl_cleanDo",{gcl:2})`);ok("cruise: route and cleaning are set",await ev(`C().biz.play.sail==="ice"&&C().biz.play.clean===2`));
ok("cruise: old save gets a route",await ev(`(()=>{const b=C().biz;delete b.play.sail;crFix(b);return b.play.sail==="sun"})()`));
await open_("hotel");ok("hotel: no voyage rows",!(await p.textContent("#pgbody")).includes("Where You Sail"));
ok("no page errors",!errs.length,errs.slice(0,3));console.log(f?f+" FAILED":"all passed");await b.close();process.exit(f?1:0)})();
