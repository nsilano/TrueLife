// Look-alike businesses, each with its own main decision.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:2,reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(5000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=dir+"/kinds.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={ev:x=>eval(x)}"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x)));if(!v)f++},ev=x=>p.evaluate(x=>T.ev(x),x),shot=n=>p.screenshot({path:dir+"/kinds_"+n+".png"});
const fits=async n=>{const m=await p.evaluate(()=>{const m=document.getElementById("mdl");return[m.scrollHeight,m.clientHeight,m.getBoundingClientRect().bottom]});ok(n+" fits 375x667",m[1]>0&&m[0]<=m[1]+2&&m[2]<=668,m)};
const home=()=>ev(`ui.modal=null;ui.buy=null;S.pending=null;S.pq=[];ui.stack=[{id:"work"},{id:"biz"}];renderMain()`);
const tap=async x=>{await home();if(!await p.locator(`#pgbody [data-x="${x}"]`).count()&&await p.locator('#pgbody [data-x="bizrun"]').count())await p.click('#pgbody [data-x="bizrun"]');await p.click(`#pgbody [data-x="${x}"]`);await p.waitForTimeout(100)};
const press=async t=>{await p.locator("#mdl button",{hasText:t}).first().click();await p.waitForTimeout(100)};
await ev(`window.mkco=ind=>{const c=C();c.country="United States";c.age=30;c.prison=null;c.fugitive=false;c.retired=false;c.alive=true;c.biz=null;c.job=null;c.money=9e12;S.pending=null;S.pq=[];c.yr.uses={};bizAction("foundDo|"+ind,{});const b=C().biz;b.capital=bizK(b)*5;b.salary=0;return 1};window.settle=()=>{const b=C().biz,W=WAY[BIZ_PLAY[b.ind].way]||WAY[C().biz.ind==="oil"||C().biz.ind==="mining"?"dig":"land"],y=W.sum(b,bizMarket(),true),rows=[];C().yr.uses={};W.turn(b,bizMarket(),y,rows);return{y,rows:rows.map(r=>r.join(" "))}}`);
// apps
await ev(`mkco("apps")`);await tap("pl_plan");await fits("apps money");await shot("apps");ok("apps: five ways to make money",/Ads everywhere/.test(await p.textContent("#mdl")));await ev(`bizAction("pl_planDo",{swm:"sub",swp:6})`);ok("apps: subscription through the store takes a cut",await ev(`(()=>{const y=WAY.soft.sum(C().biz,bizMarket());return C().biz.play.price===6&&y.rows.some(r=>r[0]==="The app store took")})()`));
ok("apps: no big-client or threat rows",!await p.locator('#pgbody [data-x="pl_threat"]').count());
// business software
await ev(`mkco("software")`);await tap("bizway|clients");ok("software: two clients to start",await ev("C().biz.play.cli.length===2"));await shot("clients");const cid=await ev("C().biz.play.cli[0].id");await p.click(`#pgbody [data-x="pl_cli|${cid}"]`);await p.waitForTimeout(80);await fits("client");await press("Build it their way");ok("software: custom work done",await ev("C().biz.play.cli[0].done===1"));
await home();await p.waitForTimeout(50);const oid=await ev("C().biz.play.offers[0].id");await tap("bizway|clients");await p.click(`#pgbody [data-x="pl_offer|${oid}"]`);await p.waitForTimeout(80);await fits("offer");await press("Sign them");ok("software: signed",await ev("C().biz.play.cli.length===3"));
ok("software: unhappy clients leave at renewal",await ev(`(()=>{const b=C().biz,p=b.play;p.cli.forEach(x=>{x.yrs=1;x.mood=10;x.done=0});settle();return !p.cli.length&&p.offers.length===2})()`));
// security
await ev(`mkco("cyber")`);await tap("pl_threat");await fits("threat");await shot("threat");await ev(`(()=>{const p=C().biz.play;p.threat={k:Object.keys(wd(C().biz).feats)[5],did:""}})()`);await tap("pl_threat");await press("Do it properly");ok("cyber: a proper fix covers you",await ev("softCovered(C().biz)&&C().biz.play.feat[Object.keys(wd(C().biz).feats)[5]]===1"));
ok("cyber: an open threat can hit",await ev(`(()=>{let hit=0;const b=C().biz;for(let i=0;i<30;i++){b.play.threat={k:"trap",did:""};b.play.feat.trap=0;b.play.build=null;const y=settle();hit+=y.rows.some(r=>r.includes("got hit")||/got hit/.test(r))?1:0}return hit>8})()`));
await ev(`(()=>{const b=C().biz;ui.modal=null;ui.buy=null;S.pending=null;S.pq=[];b.play.crash=0;b.play.swap=0;swBreach(b,[],1);WAY.soft.first(b);renderMain()})()`);await p.waitForTimeout(150);ok("cyber: you decide what to say",/Tell everyone today/.test(await p.textContent("#mdl")));await fits("breach");await shot("breach");await press("Keep it quiet");
// oil: the output club
await ev(`mkco("oil")`);await tap("pl_club");await fits("club");await shot("club");await press("Join");ok("oil: in the club at a better price",await ev(`(()=>{const b=C().biz,a=WAY.dig.sum(b,bizMarket()).rev;b.play.club=0;const z=WAY.dig.sum(b,bizMarket()).rev;b.play.club=1;return b.play.club===1&&a>z*1.1})()`));
ok("oil: cheating gets you thrown out",await ev(`(()=>{const b=C().biz,p=b.play;for(let i=0;i<60&&p.club;i++){p.sites.forEach(s=>{s.pace=2;s.left=100});if(!p.sites.length)return false;settle()}return !p.club&&p.ban>0})()`));
ok("oil: no safety row",!await p.locator('#pgbody [data-x="pl_safety"]').count());
// mining: deeper and safer
await ev(`mkco("mining")`);await tap("pl_safety");await fits("safety");await shot("safety");ok("mining: no lock or club row",!await p.locator('#pgbody [data-x="pl_lock"],#pgbody [data-x="pl_club"]').count());
const mid=await ev("C().biz.play.sites[0].id");await tap("pl_site|"+mid);await fits("mine site");await press("Dig deeper");await fits("deeper");await press("Go down");ok("mining: a level deeper",await ev("C().biz.play.sites[0].deep===2"));
ok("mining: deep and unbraced caves in far more",await ev(`(()=>{const b=C().biz;b.play.safety=0;const a=caveOdds(b,{deep:3});b.play.safety=2;return a>caveOdds(b,{deep:3})*4})()`));
ok("no page errors",!errs.length,errs.slice(0,3));console.log(f?f+" FAILED":"all passed");await b.close();process.exit(f?1:0)})();
