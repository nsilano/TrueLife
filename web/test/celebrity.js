const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("fs");
(async()=>{const b=await chromium.launch();try{
 const p=await b.newPage({viewport:{width:375,height:667}}),errors=[];p.on("pageerror",e=>errors.push(e.message));p.setDefaultTimeout(4000);
 const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),path="/tmp/fame.html";
 fs.writeFileSync(path,h.slice(0,i)+";window.T={C,ui,renderMain,actorAction,actorRecognition,actorRank,actorPayFactor,fameAction,fameQuote,fame,px,socJoin,S:()=>S,save};"+h.slice(i));
 await p.goto("file://"+path);
 const tap=(a,x)=>p.click('[data-a="'+a+'"]'+(x?'[data-x="'+x+'"]':''));
 await tap("born");await p.evaluate(()=>{T.C().age=25;T.C().country="Egypt";T.C().money=100000;T.renderMain()});
 assert(!await p.locator('#stats').textContent().then(t=>t.includes("Fame")));
 await tap("tab","activities");assert.equal(await p.locator('#pgbody [data-x="fame"]').count(),0);
 await p.evaluate(()=>{T.C().fameDev=1;T.renderMain()});assert(await p.locator("#stats").textContent().then(t=>t.includes("Fame")));assert.equal(await p.locator('#pgbody [data-x="fame"]').count(),0);
 await p.evaluate(()=>{T.C().fameDev=9;T.renderMain()});assert.equal(await p.locator('#pgbody [data-x="fame"]').count(),0);
 await p.evaluate(()=>{T.C().fameDev=10;T.renderMain()});assert.equal(await p.locator('#pgbody [data-x="fame"]').count(),1);assert((await p.locator('#stats').textContent()).includes("Fame"));
 await p.evaluate(()=>{T.C().fameDev=0;T.renderMain()});assert(!(await p.locator('#stats').textContent()).includes("Fame"));
 await p.evaluate(()=>{delete T.C().fameDev;T.renderMain()});
 assert(await p.evaluate(()=>{const c=T.C();c.actor={skill:70,renown:0,credits:[],agent:null};for(let i=0;i<100;i++)T.actorRecognition(c.actor,"Extra",90,1000);if(c.actor.renown!==12)return false;T.socJoin("tiktok");for(let i=0;i<40;i++)T.actorRecognition(c.actor,"Lead",90,600000);c.actor.credits=[{title:"Test",role:"Lead",age:24,net:600000}];T.renderMain();return T.fame()>=50&&T.actorPayFactor()===1.6&&c.social.acc.tiktok.f>0}));
 assert(await p.locator('#stats').textContent().then(t=>t.includes("Fame")));await p.click('#pgbody [data-x="fame"]');
 for(const key of ["book","commercial","photo","talk","crash"]){
  const before=await p.evaluate(()=>T.C().money);await tap("fameact",key);await p.waitForTimeout(200);
  assert(await p.locator("#mdl").evaluate(m=>m.scrollHeight<=m.clientHeight+1&&m.getBoundingClientRect().bottom<=667));
  assert.equal(await p.evaluate(()=>T.C().money),before);await tap("fameact",key+"|confirm");await tap("okmodal");
  if(key!=="crash")assert(await p.evaluate(()=>T.C().money)>before);
  assert(!await p.evaluate(k=>T.fameAction(k+"|confirm").ok,key));
 }
 assert(await p.evaluate(()=>T.fameQuote("commercial",100)>T.px(1000000)&&T.fameQuote("commercial",10)===T.px(2500)));
 await p.evaluate(()=>{T.save()});await p.reload();assert(await p.evaluate(()=>T.C().fameRep!==undefined&&T.C().yr.uses["fame:book"]===1));
 assert.deepEqual(errors,[]);console.log("PASS fame unlock, actor progression, followers, all five activities, payouts, yearly limits and persistence");
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
