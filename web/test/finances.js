// Every company has a Finances page, reached by tapping the company page: money, income, costs, market, past years and money moves.
// Usage: node test/finances.js
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(5000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=dir+"/fin_"+process.pid+".html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={ev:x=>eval(x)};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x).slice(0,900)));if(!v)f++},ev=x=>p.evaluate(x=>T.ev(x),x);
await ev(`window.fresh=ind=>{const c=C();c.age=35;c.country="United States";c.prison=null;c.retired=false;c.alive=true;c.biz=null;c.bizPast=[];c.job=null;c.money=9e12;c.ed.degrees=[];for(const k in c.st)c.st[k]=60;c.yr.uses={};S.verdict=null;S.pending=null;S.pq=[];S.bizM=null;ui.modal=null;const b=bizCreate(ind,"Test "+bizInd(ind).name,1,1e6,1e6);b.capital=bizK(b)*3;return b};window.yr=n=>{for(let k=0;k<n&&C().biz;k++){C().age++;C().yr.uses={};C().st.health=80;bizYear();S.pending=null;S.pq=[];NEWS=[];NOTICES.length=0}};0`);
const open=()=>ev(`ui.stack=[{id:"work"},{id:"biz"}];ui.modal=null;ui.buy=null;S.pending=null;S.pq=[];NOTICES.length=0;renderMain();0`),text=()=>ev(`document.getElementById("pgbody").textContent`),tap=x=>p.click(`#pgbody [data-x="${x}"]`);
const bad=await ev(`(()=>{const bad=[];for(const i of BIZ_IND)for(const n of [0,3]){fresh(i.id);yr(n);if(!C().biz)continue;ui.stack=[{id:"work"},{id:"biz"}];renderMain();const row=document.querySelector('#pgbody [data-x="bizfin"]');if(!row){bad.push([i.id,n,"no row"]);continue}row.click();const t=document.getElementById("pgbody").textContent,m=/undefined|NaN|\\[object|Infinity|null(?![a-z])/i.exec(t);if(m)bad.push([i.id,n,t.slice(Math.max(0,m.index-60),m.index+40)]);if(!/Where you stand/.test(t)||!/Your market/.test(t)||n&&!/Last year's costs/.test(t))bad.push([i.id,n,"missing"])}return bad.slice(0,12)})()`);
ok("all businesses open Finances with no gaps",!bad.length,bad);
await ev(`fresh("coffee");yr(3)`);await open();await tap("bizfin");
const sum=await ev(`(()=>{const b=C().biz,r=b.reports[0];return[b.capital,r.rev,r.net]})()`),t=await text();ok("figures are the company's own, in full",sum.every(n=>t.includes("$"+Math.abs(n).toLocaleString("en-US"))),[sum,t.slice(0,600)]);
const before=await ev(`JSON.stringify(C().biz)`);await open();await tap("bizfin");ok("looking changes nothing",before===await ev(`JSON.stringify(C().biz)`));
for(const x of ["invest","bonus","salary","loan"]){await open();await tap("bizfin");await tap(x);ok(x+" opens from Finances",await ev(`!document.getElementById("modal").hidden`));}
await ev(`fresh("coffee");const x=C().biz;yr(2);x.heir={name:"Ada Finch",ready:80,smarts:70};x.run=1;0`);await open();await tap("bizfin");ok("an owner with an heir in charge sees it too",/Take Money Out/.test(await text()));
ok("no page errors",!errs.length,errs);fs.unlinkSync(pa);await b.close();process.exit(f?1:0)})();
