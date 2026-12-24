// Actor menu lists projects; on-set actions live on each project's own page.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:1}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(4000);
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=(process.env.SHOT_DIR||"/tmp")+"/pp.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={C,ui,renderMain,S:()=>S};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
const base={role:"Lead",part:"Arden",genre:"Drama",studio:"S",script:60,perf:80,pop:60,cut:0,rate:1000,cast:[]};
await p.evaluate(b=>{const c=T.C();c.age=30;T.S().pending=null;T.S().pq=[];c.actor={skill:80,renown:40,credits:[],agent:null,show:{...b,title:"Show One",season:2,episodes:8,year:30},film:{...b,title:"Film Two",year:30,score:60,budget:1e6,share:0,fame:20}};T.ui.modal=null;T.ui.stack=[{id:"work"},{id:"actor"}];T.renderMain()},base);
let f=0;const ok=(n,v)=>{console.log((v?"PASS ":"FAIL ")+n);if(!v)f++};const body=()=>p.textContent("#pgbody");
ok("actor page lists both projects and no on-set actions",await p.locator('[data-x^="project|"]').count()===2&&await p.locator('[data-x="practicePrompt"],[data-x="focus"],[data-x="quit"]').count()===0);
await p.screenshot({path:(process.env.SHOT_DIR||"/tmp")+"/actor_hub.png"});
await p.evaluate(()=>{T.ui.stack=[{id:"work"}];T.renderMain()});
ok("occupation shows projects then an Actor button",await p.locator('#pgbody [data-x^="project|"]').count()===2&&await p.locator('#pgbody [data-x="actor"]').count()===1);
await p.click('#pgbody [data-x="actor"]');ok("Actor button opens the actor menu",(await p.textContent("#pgtitle")).includes("Actor"));
for(const [k,t] of [["tv","Show One"],["film","Film Two"]]){await p.click(`[data-x="project|${k}"]`);ok(t+" page has on-set actions",(await p.textContent("#pgtitle")).includes(t)&&await p.locator('[data-x="practicePrompt"]').count()===1);
 await p.click('[data-x="practicePrompt"]');await p.click('#mdl [data-x="practice"]');await p.waitForTimeout(200);for(let j=0;j<3&&await p.isVisible("#modal");j++){await p.locator("#modal button:visible").last().click();await p.waitForTimeout(150)}
 ok(t+" practice used on its own project",(await body()).includes("2 sessions left"));await p.click('[data-a="back"]')}
await p.click('[data-x="project|film"]');await p.click('#pgbody [data-x="quit"]');await p.locator("#modal button:visible").first().click();await p.waitForTimeout(300);
ok("quitting returns to the actor page",await p.evaluate(()=>!T.C().actor.film&&T.ui.stack.at(-1).id==="actor"));
const shown=(patch)=>p.evaluate(x=>{const c=T.C();c.job=null;c.retired=false;c.actor.show=c.actor.film=null;c.actor.credits=[{title:"Old",role:"Lead",age:c.age-x.ago,net:1}];if(x.job)c.job={id:"cashier",titles:["Cashier"],level:0,salary:20000,perf:50,emp:"Shop",sector:"retail",years:1};T.ui.stack=[{id:"work"}];T.renderMain();return !!document.querySelector('#pgbody [data-x="actor"]')},patch);
ok("Actor button stays between recent roles",await shown({ago:1}));ok("gone when the last role is old",!await shown({ago:5}));
ok("gone with a different job, which shows instead",!await shown({ago:1,job:1})&&await p.locator('#pgbody [data-x="job"]').count()===1);
ok("no page errors",!errs.length);if(errs.length)console.log(errs);await b.close();process.exit(f?1:0)})();
