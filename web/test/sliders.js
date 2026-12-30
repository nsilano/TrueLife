// Every popup slider shows the number it is set to, and what it shows is what gets saved.
const {chromium}=require("playwright"),fs=require("fs"),{execSync}=require("child_process");
(async()=>{const b=await chromium.launch(),dir=process.env.SHOT_DIR||"/tmp";let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x).slice(0,900)));if(!v)f++};
const page=async(html,name)=>{const i=html.lastIndexOf("}"),pa=dir+"/sl_"+name+".html";fs.writeFileSync(pa,html.slice(0,i)+";window.T={ev:x=>eval(x)}"+html.slice(i));
 const c=await b.newContext({viewport:{width:375,height:667},deviceScaleFactor:2,reducedMotion:"reduce",hasTouch:true}),p=await c.newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(5000);await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(200);return{p,errs,ev:x=>p.evaluate(x=>T.ev(x),x)}};
const now=await page(fs.readFileSync(__dirname+"/../dist/index.html","utf8"),"now"),p=now.p;
// The AI company's subscription price, on a new company and on one saved before the AI rebuild.
const old=await page(execSync("git show 92e8149~1:web/dist/index.html",{cwd:__dirname+"/..",maxBuffer:1<<28}).toString(),"old");
const saved=await old.ev(`(()=>{const c=C();c.age=35;c.country="United States";c.money=9e8;c.alive=true;S.pending=null;S.pq=[];devBizOpen("ai");ui.stack=[{id:"work"},{id:"biz"}];renderMain();ui.stack=[];save();return localStorage.getItem(SAVE_KEY)})()`);
for(const kind of ["new","old save"]){
 if(kind==="new")await now.ev(`C().age=35;C().country="United States";C().money=9e8;devBizOpen("ai")`);
 else await now.ev(`localStorage.setItem(SAVE_KEY,${JSON.stringify(saved)});S=load();ui.stack=[];ui.lastLogLen=-1`);
 await now.ev(`S.pending=null;S.pq=[];ui.modal=null;ui.buy=null;ui.stack=[{id:"work"},{id:"biz"},{id:"bizway",arg:"plans"}];renderMain()`);
 const pid=await now.ev("C().biz.play.plans[0].id");await p.click('#pgbody [data-x="pl_plan|'+pid+'"]');await p.waitForTimeout(400);
 const was=await p.textContent("#pfamt"),price=await now.ev("C().biz.play.price");
 await p.evaluate(()=>{const e=document.getElementById("planprice");e.value=+e.value+7;e.dispatchEvent(new Event("input",{bubbles:true}))});
 ok(kind+": dragging changes the number shown",await p.textContent("#pfamt")!==was,[was,await p.textContent("#pfamt")]);
 await p.click('#mdl [data-x="planprice|1"]');ok(kind+": plus changes it too",(await p.textContent("#pfamt")).includes(String(price+8)),[price,await p.textContent("#pfamt")]);
 if(kind==="old save")await p.screenshot({path:dir+"/sl_price.png"});
 await p.click('#mdl [data-x^="pl_planDo|"]');await p.waitForTimeout(400);if(await p.locator('#mdl [data-x="pl_planOk"]').count())await p.click('#mdl [data-x="pl_planOk"]');await p.waitForTimeout(150);
 ok(kind+": the new price is saved",await now.ev("C().biz.play.price")===price+8&&JSON.parse(await now.ev("localStorage.getItem(SAVE_KEY)")).c.biz.play.price===price+8,[price,await now.ev("C().biz.play.price")])}
// Every slider the businesses and the bank can open.
await now.ev(`window.sweep=()=>{const bad=[];let n=0;const check=where=>{for(const e of document.querySelectorAll("#mdl .pform input[type=range]")){n++;const l=e.previousElementSibling.querySelector("b");const to=+e.value===+e.max?+e.min:+e.max;if(+e.max===+e.min)continue;e.value=to;e.dataset.p="";e.dispatchEvent(new Event("input",{bubbles:true}));
  const want=slideText(e);if(l.textContent!==locText(want)&&l.textContent!==want)bad.push(where+" "+e.id+" shows "+l.textContent+" not "+want)}};
 return{bad,check,count:()=>n}}`);
await now.ev(`window.W=sweep();window.walk=id=>{const close=()=>{ui.buy=null;ui.modal=null;S.pending=null;S.pq=[];ui.out=null};
 close();C().age=35;C().money=9e8;devBizOpen(id);C().biz.capital=1e10;
 const seen=new Set();let left=70;const go=s=>{close();ui.stack=[...s];drawMain();const rows=[...document.querySelectorAll("#pgbody [data-a]")].map(e=>[e.dataset.a,e.dataset.x]);
  for(const [a,x] of rows){const key=a+String(x).replace(/:.*|\\|(?=[a-z0-9]{6}$).*/,"");if(left<=0||seen.has(key)||!(a==="biz"||a==="go"&&String(x).startsWith("biz")))continue;seen.add(key);left--;close();ui.stack=[...s];
   try{H[a](x);if(ui.buy){drawMain();W.check(id+" "+x)}else if(ui.stack.length>s.length&&s.length<4&&C().biz)go([...ui.stack])}catch(e){W.bad.push(id+" "+x+": "+e.message)}if(!C().biz){close();devBizOpen(id);C().biz.capital=1e10}}};
 go([{id:"work"},{id:"biz"}]);close()}`);
for(const id of await now.ev("Object.keys(BIZ_PLAY)"))await now.ev(`walk(${JSON.stringify(id)})`);
const r=await now.ev("({n:W.count(),bad:W.bad.slice(0,8)})");
ok("every business slider shows its number ("+r.n+" sliders)",r.n>150&&!r.bad.length,r);
ok("no page errors",!now.errs.length,now.errs.slice(0,3));
await b.close();console.log(f?f+" FAILED":"ALL PASS")})();
