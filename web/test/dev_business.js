// Dev console shortcuts for businesses: open any of the 90, show their events, theater, suppliers, degrees.
const {chromium}=require("playwright"),fs=require("fs");
const devopen=require("./devopen");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(4000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=dir+"/devbiz.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={ev:x=>eval(x)};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x)));if(!v)f++},ev=x=>p.evaluate(x=>T.ev(x),x),tap=async x=>{await devopen(p,`#dev [data-x="${x}"]`);await p.click(`#dev [data-x="${x}"]`);await p.waitForTimeout(60)},say=()=>p.textContent("#dev .dvs + .dvm");
const open=async()=>{if(!await ev("dev.open")){await ev("S.pending=null;S.pq=[];renderMain()");await p.click("#devtab");await p.waitForTimeout(260)}};
await open();await tap("bizopen");ok("too young to run one",/18/.test(await say()));await ev("S.pending=null;C().age=30;C().ed.stage='finished';C().money=500;renderMain()");
await devopen(p,"#devind");await p.selectOption("#devind","cinema");await tap("bizopen");ok("opens a theater without spending your money",await ev(`C().biz?.ind==="cinema"&&C().money===500&&ui.stack.at(-1).id==="biz"`));
for(const [k,v] of [["ties","C().biz.play.ties===100"],["gear","Object.values(C().biz.play.gear).every(n=>n===3)"],["fill","cineSpot(C().biz)===0"],["hits","cineBooked(C().biz,0).every(f=>f.q===95)"],["flops","cineBooked(C().biz,0).every(f=>f.q===5)"],["slate","cineIn(C().biz,2).length>5"]]){await tap("bizplay|"+k);ok("theater: "+k,await ev(v),await say())}
for(const k of ["cheap","best"]){await tap("food|"+k);ok("supplier: "+k,await ev(`C().biz.play.sup==="${k}"`))}
await ev("C().ed.degrees=[];C().st.smarts=50;renderMain()");const k0=await ev("bizKnow(bizInd('cinema'))");await tap("degree|biz");const k1=await ev("bizKnow(bizInd('cinema'))");await tap("degree|mba");const k2=await ev("bizKnow(bizInd('cinema'))");await tap("degree|field");const k3=await ev("bizKnow(bizInd('cinema'))");ok("degrees raise know-how step by step",k0<k1&&k1<k2&&k2<k3,[k0,k1,k2,k3]);await tap("degree|none");ok("and can be removed",await ev("!C().ed.degrees.length"));
const c0=await ev("C().biz.capital");await tap("bizcash");ok("fills the company bank",await ev(`C().biz.capital>${c0}`));await p.screenshot({path:dir+"/devbiz.png"});
await devopen(p,"#devevt");await p.selectOption("#devevt","own_cinema_0");await tap("bizev");ok("shows the chosen event",await p.isVisible("#modal")&&/video games/.test(await p.textContent("#mdl"))&&!await ev("dev.open"));
await open();await tap("bizev|next");ok("next event moves on",/proposal/.test(await p.textContent("#mdl")));
await open();await devopen(p,"#devind");await p.selectOption("#devind","coffee");await tap("bizopen");await tap("food|best");ok("swaps to another business, suppliers too",await ev(`C().biz.ind==="coffee"&&C().biz.products.every(q=>q.sup.tier==="best")`));
const bad=await ev(`BIZ_IND.filter(i=>{dev.evt="";const r=devBizOpen(i.id);return!r.ok||C().biz.ind!==i.id||devBizList().filter(x=>x.need==="p:"+i.id).length<2||!devBizEvent("next").ok||!S.pending}).map(i=>i.id)`);ok("all 90 open and show their own event",!bad.length,bad);
ok("no script errors",!errs.length,errs);console.log(f?f+" FAILED":"ALL PASS");await b.close();process.exit(f?1:0)})();
