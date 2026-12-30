// Renaming your company, and one you bought, by tapping.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:2,reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(5000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");fs.writeFileSync(dir+"/rn.html",h.slice(0,i)+";window.T={ev:x=>eval(x)}"+h.slice(i));
await p.goto("file://"+dir+"/rn.html");await p.click('[data-a="born"]');await p.waitForTimeout(200);
let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x).slice(0,400)));if(!v)f++},ev=x=>p.evaluate(x=>T.ev(x),x);
const fits=async n=>{const m=await p.evaluate(()=>{const m=document.getElementById("mdl");return[m.scrollHeight,m.clientHeight,m.getBoundingClientRect().bottom]});ok(n+" fits 375x667",m[0]<=m[1]+2&&m[2]<=668,m)};
const press=async x=>{await p.waitForTimeout(350);await p.click(`#mdl [data-x="${x}"]`);await p.waitForTimeout(150)};
for(const id of ["ai","bakery","cars"]){await ev(`C().age=35;C().money=9e8;S.pending=null;S.pq=[];ui.modal=null;ui.buy=null;devBizOpen("${id}");C().biz.capital=1e12;ui.stack=[{id:"work"},{id:"biz"}];renderMain()`);
 await p.click('#pgbody [data-x="me"]');await fits(id+" owner card");await press("rename");await fits(id+" rename");
 await p.click('#mdl [data-a="randname"]');ok(id+": random fills a name",(await p.inputValue("#coname")).length>2);
 await p.fill("#coname","Nic & Sons <Co>");if(id==="ai")await p.screenshot({path:dir+"/rename.png"});await press("renameCo");
 ok(id+": the new name is used",await ev("C().biz.name")==="Nic Sons Co"&&(await p.textContent("#pgbody")).includes("Nic Sons Co"),await ev("C().biz.name"));
 const cid=await ev("(()=>{const x=coList(C().biz)[1];x.own=80;ui.modal=null;ui.stack=[{id:'work'},{id:'biz'},{id:'bizco',arg:x.id}];renderMain();return x.id})()");
 await p.click(`#pgbody [data-x="co_name|${cid}"]`);await fits(id+" bought rename");await p.fill("#coname","Second Shop");await press("co_nameDo|"+cid);
 ok(id+": a bought company can be renamed",await ev(`coList(C().biz).find(x=>x.id==="${cid}").name`)==="Second Shop")}
ok("no page errors",!errs.length,errs.slice(0,3));await b.close();console.log(f?f+" FAILED":"ALL PASS")})();
