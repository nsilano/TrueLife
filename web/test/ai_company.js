// The AI company: skills, training, subscriptions, computing, breakthroughs, falling behind, old saves and dev buttons.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:2,reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(5000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=dir+"/ai_company.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={ev:x=>eval(x)}"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x)));if(!v)f++},ev=x=>p.evaluate(x=>T.ev(x),x),shot=n=>p.screenshot({path:dir+"/ai_"+n+".png"});
const fits=async n=>{const m=await p.evaluate(()=>{const m=document.getElementById("mdl");return[m.scrollHeight,m.clientHeight,m.getBoundingClientRect().bottom]});ok(n+" fits 375x667",m[1]>0&&m[0]<=m[1]+2&&m[2]<=668,m)};
const home=()=>ev(`ui.modal=null;ui.buy=null;ui.stack=[{id:"work"},{id:"biz"}];renderMain()`);
const tap=async x=>{if(!await p.locator(`#pgbody [data-x="${x}"]`).count()&&await p.locator('#pgbody [data-x="bizrun"]').count())await p.click('#pgbody [data-x="bizrun"]');await p.click(`#pgbody [data-x="${x}"]`);await p.waitForTimeout(80)};
const press=async x=>{await p.waitForTimeout(350);await p.click(`#mdl [data-x="${x}"]`);await p.waitForTimeout(120)};
await ev(`window.mkco=(cash=5e8)=>{const c=C();c.country="United States";c.age=35;c.prison=null;c.fugitive=false;c.retired=false;c.alive=true;c.biz=null;c.bizPast=[];c.job=null;c.money=9e8;c.st.smarts=80;S.pending=null;S.pq=[];c.yr.uses={};bizAction("foundDo|ai",{});const b=C().biz;b.capital=cash;b.salary=0;return b};
 window.year=()=>{C().age++;C().yr.uses={};C().st.health=90;bizYear();const q=[S.pending,...(S.pq||[])].filter(Boolean);S.pending=null;S.pq=[];return q};`);
await ev("mkco()");await home();await shot("company");
ok("it opens with one model, a few users and four rivals",await ev(`(()=>{const p=C().biz.play;return aiLive(p).length===1&&p.subs>0&&p.riv.length===4&&C().biz.locs===1&&C().biz.riv[0].name===p.riv[0].co})()`));
// Train a successor by tapping.
await tap("bizway|train");await shot("train");ok("the training page shows every skill",await p.locator('#pgbody [data-x^="pl_pt|"]').count()===6);
await tap("pl_pt|2");ok("with no effort left a skill goes up only after one is emptied",await ev("C().biz.play.draft.pts.join()")==="0,2,0,2,2,2"||await ev("C().biz.play.draft.pts.reduce((a,b)=>a+b)")<=12);
await ev("C().biz.play.draft.pts=[2,2,2,2,2,2]");await tap("pl_pt|0");await tap("pl_pt|2");ok("effort moves between skills, never past twelve",await ev(`(()=>{const d=C().biz.play.draft;return d.pts[0]===0&&d.pts[2]===3&&d.pts.reduce((a,b)=>a+b)<=12})()`),await ev("C().biz.play.draft.pts"));
await tap("pl_set|size");await tap("pl_set|size");await tap("pl_set|size");ok("size cycles",await ev("C().biz.play.draft.size")===0);
const cap=await ev("C().biz.capital");await tap("pl_train");await fits("name your model");await shot("name");
ok("no name is filled in for you",await p.inputValue("#ainame")==="");await p.click('#mdl [data-x="pl_trainDo"]');await p.waitForTimeout(150);ok("without a name nothing starts",await ev("C().biz.play.models.length")===1);
await ev("ui.modal=null;ui.out=null");await home();await tap("bizway|train");await tap("pl_train");await p.click('#mdl [data-a="randname"]');ok("a random name only when asked",(await p.inputValue("#ainame")).length>2);
await p.fill("#ainame",'Big <b>"Brain"</b> {x}|$5 the second of its name');await p.click('#mdl [data-x="pl_trainDo"]');await p.waitForTimeout(150);
ok("a typed name is kept, short and safe",await ev("C().biz.play.models.at(-1).name")==="Big bBrain/b",await ev("C().biz.play.models.at(-1).name"));ok("training costs money and starts",await ev(`C().biz.capital<${cap}&&!!aiBusy(C().biz.play)`));
ok("a second run can't start",await ev(`(()=>{bizAction("pl_train");return C().biz.play.models.length})()`)===2);
ok("training takes some of your own computing",await ev(`(()=>{const b=C().biz,p=b.play;p.dcs=[{k:1,n:1,left:0}];const a=aiRoom(b,1e7).own,m=aiBusy(p);m.st="off";const c=aiRoom(b,1e7).own;m.st="training";p.dcs=[];return a<c})()`));
await home();ok("a year finishes it and asks what to do",await ev(`(()=>{const q=year();return C().biz.play.models.some(m=>m.st==="ready")&&q.length>0})()`));
await ev(`const b=C().biz,m=b.play.models.find(x=>x.st==="ready");b.play.ask=m.id;S.pending=null;WAY.ai.first(b);renderMain()`);await p.waitForTimeout(200);await fits("new model card");await shot("swap");
await p.click('#mdl [data-a="choose"][data-x="1"]');await p.waitForTimeout(200);ok("both can run, and need more computing",await ev(`(()=>{const p=C().biz.play;return aiLive(p).length===2&&aiDemand(p,{paid:1e6,biz:0,free:0})>1e6*aiSum(p,aiW)})()`));
// The model page: compare, announce, shut down, bring back.
await home();await tap("bizway|model:"+await ev("aiTop(C().biz.play).id"));await tap("pl_rename|"+await ev("aiTop(C().biz.play).id"));await fits("rename");await p.fill("#ainame","Grandma's Helper");await p.click('#mdl [data-x^="pl_renameDo"]');await p.waitForTimeout(150);ok("an old model can be renamed",await ev("aiName(aiTop(C().biz.play))")==="Grandma's Helper");
await home();const id=await ev("aiTop(C().biz.play).id");await tap("bizway|model:"+id);await shot("model");ok("the model page shows mine, the rival's and the ceiling",/rival \d+ · top \d+/.test(await p.textContent("#pgbody")));
await tap("pl_bye|"+id);await fits("announce");ok("a shutdown can be announced",await ev(`aiTop(C().biz.play).bye!=null`));
ok("warned users leave less",await ev(`(()=>{const run=bye=>{const b=mkco(),p=b.play,old=p.models[0],m={...old,id:"n",sk:old.sk.map(x=>x+10),st:"live"};p.models.push(m);p.subs=1e6;old.bye=bye;aiRetire(b,old,bye==null);return p.subs};return run(1)>run(null)})()`));
ok("a worse successor causes a backlash",await ev(`(()=>{const run=d=>{const b=mkco(),p=b.play,old=p.models[0],m={...old,id:"n",sk:old.sk.map(x=>x+d),st:"ready"};p.models.push(m);p.subs=1e6;b.brand=10;aiRelease(b,m,false);return[p.subs,b.brand]};const g=run(8),w=run(-12);return w[0]<g[0]&&w[1]<g[1]})()`));
await ev("mkco()");await home();const one=await ev("aiTop(C().biz.play).id");await tap("bizway|model:"+one);await tap("pl_stop|"+one);await fits("shutting down the only model");ok("it warns that everybody leaves",/Every user leaves/.test(await p.textContent("#mdl")));await press("pl_stopDo|"+one);ok("and they do",await ev("C().biz.play.subs===0&&!aiTop(C().biz.play)"));
await home();await tap("bizway|old");await tap("bizway|model:"+one);await tap("pl_back|"+one);ok("it can be brought back",await ev("!!aiTop(C().biz.play)&&C().biz.play.subs>0"));
// Subscriptions.
await ev("mkco()");await home();await tap("pl_price");await fits("price");await shot("price");ok("rivals' prices are shown",/Rivals charge/.test(await p.textContent("#mdl")));
ok("cheaper wins more people, dearer fewer",await ev(`(()=>{const b=C().biz;return aiTarget(b,10).paid>aiTarget(b,20).paid&&aiTarget(b,20).paid>aiTarget(b,40).paid})()`));
await press("pl_work");ok("business customers can be switched on",await ev("C().biz.play.bizOn&&aiTarget(C().biz).biz>0"));
// Computing.
await ev("mkco()");await home();await tap("bizway|dc");await shot("dc");await tap("pl_dc|1");await fits("build a data center");await press("pl_dcDo|1");ok("a data center takes money and a year",await ev("aiOwn(C().biz.play)===0&&aiComing(C().biz.play)===2e6"));
await ev("year()");ok("then it works",await ev("aiOwn(C().biz.play)===2e6"));
ok("too little computing loses people",await ev(`(()=>{const b=mkco(),p=b.play;p.boss=false;p.rent=0;p.subs=1e6;const y=aiNext(b);return y.lost>.5&&y.paid<1e6*.8})()`));
ok("too much costs money anyway",await ev(`(()=>{const b=mkco(),p=b.play,a=aiMoney(b,aiNext(b)).cogs;p.dcs=[{k:2,n:1,left:0}];return aiMoney(b,aiNext(b)).cogs>a+1e8})()`));
// Technology and the rivals.
ok("a breakthrough raises the ceiling, and waits to be adopted",await ev(`(()=>{const b=mkco(),p=b.play;p.next=1;const c=p.ceil,t=p.tech;year();return p.ceil>c+5&&p.tech===t+1})()`));
await home();await tap("bizway|tech");await shot("tech");await tap("pl_adopt");ok("adopting it costs money and lifts your lab",await ev("C().biz.play.tech===C().biz.play.ceil"));
await home();await tap("bizway|market");await shot("market");ok("rivals show price, skill and subscribers",/Price a month[\s\S]*Average skill[\s\S]*Subscribers/.test(await p.textContent("#pgbody")));
ok("skills can't pass your lab's ceiling",await ev(`(()=>{const b=mkco(),p=b.play;const m=aiMake(b,{pts:[5,5,2,0,0,0],size:3,time:2,safe:1,focus:0});return m.sk.every(x=>x<=p.tech)&&m.sk[0]>m.sk[4]})()`));
const fall=await ev(`(()=>{const out=[];for(let n=0;n<6;n++){const b=mkco(3e8),p=b.play;p.subs=2e6;p.aware=1;p.models[0].sk=[55,55,55,55,55,55];let y=0,warned=false;for(;y<25&&C().biz===b;y++){const q=year();warned=warned||q.some(x=>/behind|trouble/i.test(x.title||""))||S.log.some(a=>a.e.some(e=>/falling behind|far behind/.test(JSON.stringify(e))))}out.push({gone:C().biz!==b,subs:C().biz===b?p.subs:0,warned})}return out})()`);
ok("an owner who never trains loses their customers, after a warning",fall.filter(x=>x.gone||x.subs<1.2e6).length>=3&&fall.every(x=>x.warned),fall);
// Old saves.
ok("a company from before models keeps its users",await ev(`(()=>{const b=mkco();b.play={gear:{},boss:true,users:60,feat:{talk:2,draw:1},bugs:5,plan:2};b.locs=4;bizPlayOn(b);return b.play.models.length===1&&b.play.subs>1e6&&b.locs===1&&aiLive(b.play).length===1})()`));
ok("heirs keep training",await ev(`(()=>{const b=mkco(2e9);b.run=1;b.heir={name:"Sam Doe",ready:80,smarts:80};for(let n=0;n<6&&C().biz===b;n++)year();return b.play.models.length>1})()`));
ok("takeovers still work",await ev(`(()=>{const b=mkco(1e10);bizAction("co_buyDo|co0",{bzco:"20"});return coList(b)[0].own===20})()`));
ok("the company can be valued and go public",await ev(`(()=>{const b=mkco();year();return bizValue(b)>0&&typeof bizIpoStop(b)!=="undefined"})()`));
// Dev console and odd taps.
await ev("mkco()");for(const k of ["ready","big","dc","leap","behind","scandal"])ok("dev: "+k,await ev(`typeof BIZ_PLAY.ai.dev.${k}[1](C().biz)==="string"`));
ok("events fire and every choice resolves",await ev(`(()=>{let n=0;for(const x of BIZ_PLAY.ai.prompts)for(let c=0;c<x.c.length;c++){const b=mkco();S.pending=null;bizPrompt(x);const q=S.pending;S.pending=null;bizResolve(q,c);S.verdict=null;n++;if(!Number.isFinite(b.capital))return 0}return n})()`)>=18);
for(const s of ["biz","bizrun"])for(const size of ["new","big"]){await ev("mkco(5e9)");if(size==="big")await ev("BIZ_PLAY.ai.dev.big[1](C().biz);BIZ_PLAY.ai.dev.dc[1](C().biz);year()");await ev(`ui.modal=null;ui.stack=[{id:"work"},{id:"biz"}${s==="bizrun"?',{id:"bizrun"}':""}];renderMain()`);
 for(const x of await p.$$eval('#pgbody [data-x^="pl_"]',L=>L.map(e=>e.dataset.x))){await ev(`ui.modal=null;ui.buy=null;S.pending=null;renderMain()`);const e=p.locator(`#pgbody [data-x="${x}"]`).first();if(await e.isDisabled())continue;await e.click();await p.waitForTimeout(30);if(await p.isVisible("#modal"))await fits(size+" "+x)}}
// One run a year, however fast it finishes; bringing a model back can't be milked; counts aren't shown as money.
ok("a rushed run still takes the year",await ev(`(()=>{const b=mkco(),p=b.play,go=()=>{p.draft={pts:[2,2,2,2,2,2],size:0,time:0,safe:1,focus:0,parent:aiTop(p).id};bizAction("pl_trainDo",{ainame:"X"})};go();go();const n=p.models.length;year();go();return n===2&&p.models.filter(m=>m.st!=="off").length===3})()`));
ok("shutting down and bringing back gains no users or trust twice",await ev(`(()=>{const b=mkco(),p=b.play,m=p.models[0];p.subs=1e4;const cyc=()=>{aiRetire(b,m,true);bizAction("pl_back|"+m.id)};cyc();const t=p.trust,s=p.subs;cyc();return s<=6001&&p.trust===t&&p.subs<=s})()`));
await ev("mkco();C().biz.play.boss=false");await home();await tap("bizway|dc");await tap("pl_rent");ok("rented room is counted in users, not money",!/\$/.test(await p.textContent("#pfamt")));await press("cancel").catch(()=>ev("ui.modal=null"));
ok("an heir inherits model dates in their own years, and a warned shutdown still happens",await ev(`(()=>{const b=mkco(),c=C();c.age=72;c.people.push({id:"kid1",first:"Lee",last:c.last,g:"male",rel:"child",age:30,alive:true,close:90,looks:50,smarts:80,wealth:50,crazy:30});const m=aiTop(b.play);m.born=60;m.bye=72;die("old age");const r=continueAs("kid1"),n=C().biz.play.models[0];return r.ok&&n.born===18&&n.bye===30})()`));
ok("no page errors",!errs.length,errs.slice(0,3));
console.log(f?f+" FAILED":"all passed");ok("demand for AI only rises",await ev(`(()=>{mkco();let was=0;for(let i=0;i<60;i++){C().age++;const d=bizMarket().d.ai;if(d<was)return false;was=d}return true})()`));
ok("subscribers never swing wildly, and training every other year keeps up",await ev(`(()=>{let bad=[],worst=-99;for(let t=0;t<6;t++){const c=mkco(),p=c.play;let prev=p.subs;for(let y=0;y<15&&C().biz===c;y++){C().yr.uses={};if(p.tech<p.ceil)bizAction("pl_adopt");let r=p.models.find(m=>m.st==="ready");if(r)aiRelease(c,r);if(y%2===0&&!aiBusy(p)){c.capital=Math.max(c.capital,aiCost(c,2)*3);bizAction("pl_trainDo",{ainame:"M"+y})}if(y%2===0&&!aiBusy(p)&&p.ran!==p.yr){p.draft={pts:[2,2,2,2,2,2],size:2,time:1,safe:2,focus:0,parent:aiTop(p).id};bizAction("pl_trainDo",{ainame:"M"+y})}year();r=p.models.find(m=>m.st==="ready");if(r)aiRelease(c,r);const x=p.subs/prev;prev=p.subs;if(x>2.01||x<.45)bad.push(+x.toFixed(2));if(y>2)worst=Math.max(worst,aiLag(p))}}window.lastBad=[bad,worst];return bad.length<2&&worst<=16?true:[bad,worst]})()`)===true,await ev("window.lastBad"));
await ev(`mkco();window.addM=(n)=>{const p=C().biz.play;for(let i=0;i<n;i++){const m={...p.models[0],id:"x"+i,name:"Extra model number "+i,sk:p.models[0].sk.map(x=>x-1),st:"ready",born:C().age};p.models.push(m);aiRelease(C().biz,m,true)}}`);
ok("any number of models can run, and users are shared, never multiplied",await ev(`(()=>{const b=C().biz,p=b.play,paid=aiTarget(b).paid,users=p.subs+p.free;addM(11);const L=aiLive(p),share=L.reduce((t,m)=>t+aiSplit(p,m),0);return L.length===12&&Math.abs(share-1)<1e-9&&L.every(m=>aiSplit(p,m)>0)&&p.subs+p.free===users&&aiTarget(b).paid<=paid*1.01&&aiNeed(p)>0})()`));
ok("years pass and none is closed by the game",await ev(`(()=>{year();year();return aiLive(C().biz.play).length===12})()`));
ok("replacing takes only the best one down",await ev(`(()=>{const p=C().biz.play,m={...p.models[0],id:"new",name:"New one",sk:p.models[0].sk.map(x=>x+9),st:"ready"};p.models.push(m);aiRelease(C().biz,m,false);return aiLive(p).length===12})()`));
await ev("ui.modal=null;ui.buy=null;S.pending=null;S.pq=[]");await ev(`ui.stack=[{id:"work"},{id:"biz"},{id:"bizway",arg:"dc"}];renderMain()`);ok("the computing page says which models use the most",/Which models use it/.test(await p.textContent("#pgbody")));await shot("many_dc");await home();await shot("many");
await b.close();process.exit(f?1:0)})();
