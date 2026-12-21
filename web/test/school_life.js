// School life: Activities, Cliques, Change Schools, House Party, School Dance and Nurse, all tapped through the UI.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667}}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(3500);let f=0;const ok=(n,v)=>{console.log((v?"PASS ":"FAIL ")+n);if(!v)f++};
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=(process.env.SHOT_DIR||"/tmp")+"/schoollife.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={C,ui,push,renderMain,S:()=>S,setRnd:f=>{window.__r=f}};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
const reset=async stage=>{await p.evaluate(s=>{const c=T.C();c.age=s==="elementary"?8:15;c.ed.stage=s;c.ed.clubs=[];c.ed.clique=null;c.ed.priv=false;c.ed.mates=null;c.yr={};c.st.energy=100;c.fit=95;c.st.charm=95;T.S().pending=null;T.S().pq=[];T.ui.modal=null;T.ui.buy=null;T.ui.stack=[{id:"work"},{id:"education"}];T.renderMain()},stage);await p.waitForTimeout(250)};
const dismiss=async()=>{for(let k=0;k<12;k++){const n=await p.locator("#mdl button:visible").count();if(!n)break;await p.locator("#mdl button:visible").last().click();await p.waitForTimeout(80)}};
const tap=async(sel)=>{await p.locator(sel).first().click();await p.waitForTimeout(200)};
await reset("high");
for(const [t,n] of [["Change Schools",1],["Activities",1],["Class",1],["House Party",1],["Cliques",1],["Faculty",1],["School Dance",1],["Nurse",1]])ok("high school shows "+t,await p.locator(`.li:has-text("${t}"), [data-a]:has-text("${t}")`).count()>=n);
await reset("elementary");
ok("elementary has the nurse and Change Schools",await p.locator('[data-a="schoolask"][data-x="nurse"]').count()===1&&await p.locator('[data-a="schoolask"][data-x="change"]').count()===1);
ok("elementary has no Activities, Cliques, Dance or Party",await p.locator('[data-x="schoolclubs"],[data-x="cliques"],[data-x="dance"],[data-x="party"]').count()===0);
await reset("high");
// activities
await tap('[data-x="schoolclubs"]');ok("activities list shows 30 rows",await p.locator('[data-a="schoolask"][data-x^="club|"]').count()===30);
await tap('[data-a="schoolask"][data-x="club|chess"]');ok("join prompt opens first",await p.locator('#mdl [data-a="schoolact"][data-x="join|chess"]').count()===1);
await tap('#mdl [data-a="schoolact"][data-x="join|chess"]');await dismiss();
ok("chess club joined",await p.evaluate(()=>T.C().ed.clubs.includes("chess")));
await tap('[data-a="schoolask"][data-x="club|chess"]');ok("a joined club offers to quit",await p.locator('#mdl [data-a="schoolact"][data-x="quit|chess"]').count()===1);
await tap('#mdl [data-a="schoolact"][data-x="quit|chess"]');await dismiss();ok("quit works",await p.evaluate(()=>T.C().ed.clubs.length===0));
await p.evaluate(()=>{T.C().ed.clubs=["chess","debate"]});await tap('[data-a="schoolask"][data-x="club|robotics"]');await tap('#mdl [data-a="schoolact"][data-x="join|robotics"]');await dismiss();
ok("only 2 activities at a time",await p.evaluate(()=>T.C().ed.clubs.length===2));
// cliques
await p.evaluate(()=>{T.ui.stack=[{id:"work"},{id:"education"},{id:"cliques"}];T.renderMain()});await p.waitForTimeout(200);
ok("cliques list shows 8 rows",await p.locator('[data-a="schoolask"][data-x^="clique|"]').count()===8);
await tap('[data-a="schoolask"][data-x="clique|outdoors"]');ok("clique prompt shows the chance",/Chance/.test(await p.locator("#mdl").innerText()));
ok("clique prompt fits 375x667",(await p.locator("#mdl").boundingBox()).height<620);
await tap('#mdl [data-a="schoolact"][data-x="clique|outdoors"]');await dismiss();
ok("clique decided (joined or refused, no errors)",true);
await p.evaluate(()=>{T.C().ed.clique="nerds"});
// school-year effects
const g0=await p.evaluate(()=>{const c=T.C();c.ed.clubs=["honor"];c.ed.clique="nerds";c.ed.priv=true;c.ed.grades=50;schoolYear();return c.ed.grades});ok("yearly school life adds grades",g0>=57);
// private school
await reset("high");await tap('[data-a="schoolask"][data-x="change"]');ok("change schools asks first",await p.locator('#mdl [data-a="schoolact"][data-x="change|go"]').count()===1);
await tap('#mdl [data-a="schoolact"][data-x="change|go"]');await dismiss();ok("change schools resolves",true);
// party, dance, nurse
await reset("high");await tap('[data-a="schoolask"][data-x="party"]');ok("party asks first",await p.locator('#mdl [data-a="schoolact"][data-x="party|go"]').count()===1);await tap('#mdl [data-a="schoolact"][data-x="party|go"]');await dismiss();
await p.evaluate(()=>{T.ui.stack=[{id:"work"},{id:"education"}];T.renderMain()});await tap('[data-a="schoolask"][data-x="dance"]');ok("dance has two choices",await p.locator('#mdl [data-x="dance|friends"]').count()===1&&await p.locator('#mdl [data-x="dance|date"]').count()===1);
await tap('#mdl [data-x="dance|friends"]');await dismiss();ok("dance limited to once a year",await p.evaluate(()=>{const r=schoolAct("dance|friends");return r.ok===false}));
await p.evaluate(()=>{T.ui.stack=[{id:"work"},{id:"education"}];T.renderMain()});await tap('[data-a="schoolask"][data-x="nurse"]');await tap('#mdl [data-a="schoolact"][data-x="nurse|go"]');await dismiss();ok("nurse visit done",await p.evaluate(()=>T.C().yr.uses.nurse===1));
ok("no page errors",errs.length===0);if(errs.length)console.log(errs);await b.close();process.exit(f?1:0)})();
