// A company you found starts empty and is named by you: the AI company from nothing to its first users.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:2,reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(5000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");fs.writeFileSync(dir+"/fr.html",h.slice(0,i)+";window.T={ev:x=>eval(x)}"+h.slice(i));
await p.goto("file://"+dir+"/fr.html");await p.click('[data-a="born"]');await p.waitForTimeout(200);
let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x).slice(0,400)));if(!v)f++},ev=x=>p.evaluate(x=>T.ev(x),x);
const fits=async n=>{const m=await p.evaluate(()=>{const m=document.getElementById("mdl");return[m.scrollHeight,m.clientHeight,m.getBoundingClientRect().bottom]});ok(n+" fits 375x667",m[0]<=m[1]+2&&m[2]<=668,m)};
const press=async x=>{await p.waitForTimeout(350);await p.click(`#mdl [data-x="${x}"]`);await p.waitForTimeout(150)};
const found=async id=>ev(`C().age=35;C().country="United States";C().money=9e9;C().biz=null;C().job=null;C().yr.uses={};S.pending=null;S.pq=[];ui.modal=null;ui.stack=[];ui.bizName=null;out(bizAction("found|${id}"));renderMain()`);
const tight=[];
for(const id of await ev("BIZ_IND.map(i=>i.id)")){await found(id);const m=await p.evaluate(()=>{const m=document.getElementById("mdl");return[m.scrollHeight,m.clientHeight]});if(m[0]>m[1]+2)tight.push([id,...m]);if(!await p.locator("#coname").count()||await p.inputValue("#coname")!=="")tight.push([id,"name"])}
ok("every founding popup asks for a name, filled in by nobody, and fits",!tight.length,tight.slice(0,6));
await found("ai");await press("foundDo|ai");ok("no name, no company",await ev("!C().biz"));
await found("ai");await p.click('#mdl [data-a="randname"]');ok("random only when asked",(await p.inputValue("#coname")).length>2);await p.fill("#coname","Blank Slate");await p.screenshot({path:dir+"/fresh_found.png"});await press("foundDo|ai");
ok("it starts with a name and nothing else",await ev(`(()=>{const b=C().biz,p=b.play;return b.name==="Blank Slate"&&!b.staff.length&&!bizHeads(b)&&!p.models.length&&!p.subs&&!p.free&&!p.boss&&/Step 1/.test(aiStep(b))})()`));
await ev("ui.modal=null;ui.buy=null");
ok("training needs people",await ev(`(()=>{const p=C().biz.play;p.draft={pts:[2,2,2,2,2,2],size:0,time:1,safe:1,focus:0};bizAction("pl_trainDo",{ainame:"M"});return !p.models.length})()`));
ok("then computing",await ev(`(()=>{const b=C().biz,p=b.play;bizHire(b,bizRoom(b));if(!/Step 2/.test(aiStep(b)))return false;bizAction("pl_trainDo",{ainame:"M"});return !p.models.length&&bizHeads(b)>0&&bizHeads(b)<30})()`));
await ev(`bizAction("pl_bossDo")`);ok("then a model",await ev("/Step 3/.test(aiStep(C().biz))"));
ok("rivals are just as new",await ev(`C().biz.play.riv.every(r=>aiAvg(r.sk)<40)`));
await ev(`ui.modal=null;ui.stack=[{id:"work"},{id:"biz"},{id:"bizrun"}];renderMain()`);ok("the screen says the next step",/Step 3 of 4/.test(await p.textContent("#pgbody")));await p.screenshot({path:dir+"/fresh_step.png"});
ok("first model in year one, users in year two, still solvent",await ev(`(()=>{const b=C().biz,p=b.play;bizAction("pl_trainDo",{ainame:"Seed"});if(!p.models.length)return false;C().age++;C().yr.uses={};bizYear();S.pending=null;S.pq=[];const m=p.models[0];if(m.st==="ready")aiRelease(b,m);C().age++;C().yr.uses={};bizYear();S.pending=null;S.pq=[];return C().biz===b&&m.name==="Seed"&&p.subs>2e4&&b.capital>0})()`),await ev("C().biz&&[C().biz.play.subs,C().biz.capital]"));
await found("bakery");await p.fill("#coname","Crumbs");await press("foundDo|bakery");ok("other businesses start with no staff either",await ev(`C().biz.name==="Crumbs"&&!bizHeads(C().biz)`));
await found("salon");await p.fill("#coname","Snips");await press("foundDo|salon");ok("a salon opens with nobody, and people looking for work",await ev(`(()=>{const b=C().biz;return !b.play.team.length&&b.play.pool.length>=4})()`));
await ev(`ui.modal=null;ui.buy=null;ui.out=null;ui.stack=[{id:"work"},{id:"biz"},{id:"bizway",arg:"hire"}];renderMain()`);const c=await ev("C().biz.play.pool[0].id");await p.click(`#pgbody [data-x="pl_take|${c}"]`);await press("pl_takeDo|"+c);ok("hiring works on the first day",await ev("C().biz.play.team.length===1"));
ok("no page errors",!errs.length,errs.slice(0,3));await b.close();console.log(f?f+" FAILED":"ALL PASS")})();
