// The production company: every row and popup is tapped, popups fit 375x667, then simulated first movies.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:+process.env.SCALE||1}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(4000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8").replace(/const (ri=[^\n]*?)?ch=/,m=>m.replace("const","let")),i=h.lastIndexOf("}"),pa=dir+"/studio.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={ev:x=>eval(x)};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v,x)=>{const good=v===true;console.log((good?"PASS ":"FAIL ")+n+(good?"":" "+JSON.stringify(x??v)));if(!good)f++},ev=x=>p.evaluate(x=>T.ev(x),x);
const shot=async n=>{await p.waitForTimeout(700);await p.screenshot({path:dir+"/"+n+".png"})};
const fits=async n=>{await p.waitForTimeout(450);const m=await p.evaluate(()=>{const m=document.getElementById("mdl"),r=m.getBoundingClientRect();return document.getElementById("modal")?.hidden?[-1]:[m.scrollHeight,m.clientHeight,Math.round(r.bottom),Math.round(r.top)]});ok(n+" fits 375x667",m[0]>0&&m[0]<=m[1]+1&&m[2]<=668&&m[3]>=-1,m)};
const tap=async x=>{await p.click(`#pgbody [data-x="${x}"]`);await p.waitForTimeout(90)},press=async x=>{await p.click(`#mdl [data-x="${x}"]`);await p.waitForTimeout(140)},okay=async()=>{await p.click('#mdl [data-a="okmodal"]');await p.waitForTimeout(90)};
await ev(`window.fresh=(o={})=>{const c=C();Object.assign(c,{musPay:0,first:"Jordan",last:"Vale",g:"female",country:"United States",city:"Nashville",age:22,prison:null,fugitive:false,retired:false,biz:null,job:null,mus:null,record:0,alive:true,money:5e4,stress:20,karma:60,fit:65},o);c.st={health:85,mood:75,smarts:65,looks:65,charm:65};c.yr=newYear();S.pending=null;S.pq=[];return c};
window.show=(s=[{id:"work"},{id:"musician"}])=>{ui.modal=null;ui.mq=[];ui.buy=null;S.pending=null;S.pq=[];ui.stack=s;renderMain()};window.lucky=(v,fn)=>{const o=ch;ch=n=>n>=1||v;try{return fn()}finally{ch=o}};0`);
await ev(`fresh();show([{id:"work"}])`);await tap("special");await shot("00_special");await tap("musician");await shot("01_start");
await ev(`window.fresh=(o={})=>{const c=C();Object.assign(c,{pcoPay:0,first:"Jordan",last:"Vale",g:"female",country:"United States",city:"Los Angeles",age:30,prison:null,fugitive:false,retired:false,biz:null,job:null,pco:null,dir:null,actor:null,record:0,alive:true,money:5e7,stress:20,karma:60,fit:65,people:[]},o);c.st={health:85,mood:75,smarts:65,looks:65,charm:65};c.yr=newYear();S.pending=null;S.pq=[];return c};
window.show=(s=[{id:"work"},{id:"production"}])=>{ui.modal=null;ui.mq=[];ui.buy=null;S.pending=null;S.pq=[];ui.stack=s;renderMain()};window.named=()=>{const d=dirD();d.rep=30;d.skill=40;d.credits=[{title:"Early Days",genre:"Drama",tier:1,age:28,q:60,pop:55,box:1e6,pay:0,cast:[],tv:false,budget:1e6,take:0,fee:0,rates:[50,50,50,50,50]}]};0`);
const close=async()=>{for(let i=0;i<4;i++){if(await p.$('#mdl [data-a="okmodal"]:visible')){await okay()}else break}};
const txt=()=>p.evaluate(()=>document.getElementById("modal").hidden?"":document.getElementById("mdl").innerText);
const first=async re=>{const h=await p.$$('#mdl .opt');for(const o of h)if(re.test(await o.innerText())){await o.click();await p.waitForTimeout(160);return true}throw new Error("no button "+re+" in "+await txt())};
await ev(`fresh();show([{id:"work"}])`);await tap("special");await tap("production");await shot("pco_01_locked");
ok("a stranger can't open a company",await ev(`pcoStop()===null&&pcoName()<12&&!pcoAction("startDo",{}).ok&&!C().pco`));
await ev(`named();show()`);await tap("start");await fits("start");await press("startDo");await close();await shot("pco_02_new");
await tap("in");await fits("put money in");await press("inDo");await close();
await tap("pcofind");await shot("pco_03_find");
const ks=await ev(`C().pco.market.scripts.map(s=>[s.k,s.hot])`),cold=(ks.find(x=>!x[1])||ks[0])[0];
await tap("book|b0");await fits("book rights");await press("cancel");await tap("commission");await fits("commission");await press("cancel");
await tap("script|"+cold);await fits("script");await shot("pco_04_script");await ev(`window.__ch=ch;ch=()=>true;0`);await press("scriptDo|"+cold+"|0");await close();
ok("the script is on the slate",await ev(`C().pco.projects.length===1`));
const id=await ev(`C().pco.projects[0].id`);await shot("pco_05_project");
await tap("rewrite|"+id);await fits("rewrite");await first(/working/i);await close();
await tap("director|"+id);await fits("director list");await shot("pco_06_directors");await press("hireDir|"+id+"|2");await close();
for(let i=0;i<3;i++){if(!await p.$(`#pgbody [data-x="cast|${id}|${i}"]`))continue;await tap("cast|"+id+"|"+i);await fits("casting "+i);if(!i)await shot("pco_07_casting");await press("pick|"+id+"|"+i+"|0");await fits("actor "+i);await press("offer|"+id+"|"+i+"|0|1");await close()}
ok("the parts are filled",await ev(`C().pco.projects[0].cast.every(m=>m.a)&&!!C().pco.projects[0].dir`),await ev(`C().pco.projects[0].cast`));
await tap("loc|"+id);await fits("locations");await p.selectOption("#mdl select","1").catch(()=>{});await press("locDo|"+id);await close();
await tap("budget|"+id);await fits("budget");await press("budgetDo|"+id);await close();
await tap("split|"+id);await fits("department budgets");await shot("pco_08_split");await press("splitDo|"+id);await fits("budgets approved");await close();
await tap("money|"+id);await fits("financing");await shot("pco_09_money");await press("moneyDo|"+id+"|inv");await close();
await ev(`show([{id:"work"},{id:"production"}])`);await tap("pcodepts");await shot("pco_10_departments");await tap("head|camera");await fits("hire a head");await shot("pco_11_hire");await first(/^Hire /);await close();
await tap("head|camera");await fits("your head");await press("cancel");await tap("crew");await fits("staff every chair");await first(/Seasoned crew/);await close();
await ev(`show([{id:"work"},{id:"production"},{id:"pcoproj",arg:"${id}"}])`);await shot("pco_12_ready");if(await ev(`pcoReady(C().pco,C().pco.projects[0])==="Split the budget again"`)){ok("new crew fees ask for a new split",true);await tap("split|"+id);await press("splitDo|"+id);await close();await ev(`show([{id:"work"},{id:"production"},{id:"pcoproj",arg:"${id}"}])`)}await tap("green|"+id);await fits("greenlight");await press("green|"+id+"|1");await close();
ok("filming starts",await ev(`C().pco.projects[0].stage==="shoot"`));
await ev(`ch=window.__ch;C().age++;C().yr=newYear();ui.modal=null;pcoYear();renderMain();0`);
await fits("trouble on set");await shot("pco_13_trouble");
let n=0;while(await ev(`S.pending?.kind==="pcop"&&S.pending.ctx.id!=="screen"`)&&n++<4){await p.click('#mdl .opt');await p.waitForTimeout(200);await fits("set answer "+n);await close()}
await fits("test screening");await shot("pco_14_screening");await p.click('#mdl .opt');await p.waitForTimeout(200);await fits("locked");await close();
await ev(`S.pending=null;S.pq=[];show([{id:"work"},{id:"production"},{id:"pcoproj",arg:"${id}"}])`);await shot("pco_15_cut");
await tap("release|"+id);await fits("release plan");await shot("pco_16_release");await press("releaseDo|"+id+"|2");await fits("opening weekend");await shot("pco_17_opening");await close();
ok("the film is in the library",await ev(`C().pco.library.length===1&&!C().pco.projects.length`));
await ev(`show()`);await shot("pco_18_home");await tap("pcolib");await shot("pco_19_library");const fid=await ev(`C().pco.library[0].id`);await tap("pcofilm|"+fid);await shot("pco_19b_film");ok("film page opens",await p.isVisible('#pgbody [data-x="site|'+fid+'|0"]'));
for(let k=0;k<8;k++){await tap("site|"+fid+"|"+k);await fits("review site "+(k+1));if(!k)await shot("pco_19c_reviews");await press("cancel")}
await tap("who|"+fid+"|d");await fits("director's past films");await press("cancel");
const m=await ev(`(()=>{const f=C().pco.library[0],x=f.m;return[x.got,x.gross+x.rebate+x.placed-x.invCut-x.bank,pcoWeeks(f).reduce((a,b)=>a+b,0),f.box]})()`);ok("the money adds up",m[0]===m[1]&&m[2]===m[3],JSON.stringify(m));
await ev(`show()`);await tap("out");await fits("pay yourself");await press("outDo");await close();
// A book, a commissioned script, your own script, and every other popup.
await ev(`(()=>{const p=C().pco;p.cash+=5e7;dirD().scripts=[{id:99,title:"The Glass Harbor",line:"A keeper waits.",genre:"Drama",tier:1,tv:false,q:64,budget:5e6}];show()})()`);
await tap("pcofind");await tap("book|b1");await press("bookDo|b1");await close();let bid=await ev(`C().pco.projects.at(-1).id`);await tap("adapt|"+bid);await fits("hire a screenwriter");await first(/working/i);await close();
await ev(`show()`);await tap("pcofind");await tap("mine|99");await fits("your script");await press("mineDo|99");await close();
ok("an indie company stops at two projects",await ev(`pcoMax(C().pco)===2&&C().pco.projects.length===2`));await ev(`C().pco.released=2;C().pco.rep=50;show()`);await tap("pcofind");await tap("commission");await first(/new writer/i);await close();
bid=await ev(`C().pco.projects.at(-1).id`);await tap("drop|"+bid);await fits("drop");await press("dropDo|"+bid);await close();
await ev(`show()`);await tap("close");await shot("pco_20_close");
for(const[i,e]of(await ev(`PCO.ev.map(e=>e.id)`)).entries()){await ev(`(()=>{const p=C().pco,e=PCO.ev.find(x=>x.id==="${e}");let j=p.projects[0];j.genre=e.g.includes("any")?"Drama":e.g[0];j.stage="shoot";j.budget=5e6;j.dir=j.dir||{style:0,skill:60,fame:20,fee:1,n:"A B"};j.cast.forEach(m=>m.a=m.a||{n:"C D",perf:60,fame:20,pay:1});show();j.seen=PCO.ev.map(x=>x.id).filter(x=>x!==e.id);p.last=[];pcoSetEvent(p,j);renderMain()})()`);await fits("event "+e);if(!i)await shot("pco_21_event");await ev(`S.pending=null;S.pq=[];ui.modal=null;renderMain()`)}
for(const e of await ev(`PCO.co.map(e=>e.id)`)){await ev(`(()=>{show();const p=C().pco;pcoCoEvent(p,PCO.co.find(x=>x.id==="${e}"));renderMain()})()`);await fits("company event "+e);await ev(`S.pending=null;ui.modal=null;renderMain()`)}
await ev(`(()=>{show();const p=C().pco;p.cash=-5e5;pcoRedPrompt(p);renderMain()})()`);await fits("out of money");await ev(`S.pending=null;show();pcoDatePrompt(C().pco,C().pco.projects[0]);C().pco.projects[0].res=60;renderMain()`);await ev(`S.pending=null;show();pcoAwardPrompt(C().pco,{t:"A Film",q:80});renderMain()`);await fits("award campaign");
ok("every answer works both ways",await ev(`(()=>{const o=ch;try{for(const v of[true,false]){for(const e of PCO.ev)for(let i=0;i<e.c.length;i++){const p=C().pco,j=p.projects[0];j.stage="shoot";j.res=60;pcoResolve({ctx:{id:"set",ev:e.id,j:j.id}},i)}for(const e of PCO.co)for(let i=0;i<e.c.length;i++){const p=C().pco||pcoNew("X");p.heads.art={n:"Z Z",skill:50,rate:.004,min:3e3};p.library.length||p.library.push({title:"Q",tail:1e6,yr:0,keep:1});ch=x=>x>=1||v;pcoResolve({ctx:{id:"co",ev:e.id,k:"art"}},i)}}return Number.isFinite(C().pco.cash)&&Number.isFinite(netWorth())}finally{ch=o}})()`));
ok("prison stops the company",await ev(`(()=>{const c=C(),p=c.pco;p.projects[0].stage="shoot";c.prison={left:3,total:3,served:0,behave:50,crime:"x"};pcoYear();const r=!p.projects.some(j=>j.stage==="shoot")&&!pcoAction("inDo",{}).ok;c.prison=null;return r})()`));
ok("heirs: an adult keeps the company, a child gets its value",await ev(`(()=>{const run=age=>{fresh({money:1e5});named();const p=pcoNew("Vale Pictures");p.cash=1e6;pcoAdd(p,{title:"X",genre:"Drama",size:1,need:5e6,script:60});const k=mkPerson("child",null,age,C().last,70);C().people.push(k);die("old age");continueAs(k.id);return[!!C().pco,C().money]};const a=run(25),b=run(8);return a[0]===true&&b[0]===false&&b[1]>=9e5?true:[a,b]})()`));
ok("a year through AGE works",await ev(`(()=>{fresh();named();pcoNew("Vale Pictures").cash=1e7;for(let i=0;i<5;i++){ageUp();S.pending=null;S.pq=[];ui.modal=null;C().alive=true;C().st.health=85}return true})()`));
// ---- Simulated first movies. careful: pays for a good script, a decent team and the usual budget. rich: the best of everything. careless: cheapest everything, underfunded. ----
const sim=(kind,size,n)=>ev(`(()=>{const out=[];for(let k=0;k<${n};k++){const c=fresh({money:1e9});named();const p=pcoNew("T");p.cash=2e9;const K="${kind}",m=pcoMarket();
 const g=pick(pcoGenres()),need=pcoBudgetOf(${size}),q=K==="careless"?ri(28,45):K==="rich"?ri(72,90):ri(58,76);
 const j=pcoAdd(p,{title:"T"+k,line:"",genre:g,size:${size},need,script:q,src:"script"});
 const D=pcoDirPool(p,j);const di=K==="careless"?0:K==="rich"?D.length-1:Math.min(2,D.length-1);j.dir=D[di];
 if(K!=="careless")for(const[id]of PCO.head)p.heads[id]={n:"H",skill:K==="rich"?ri(78,94):ri(58,74),rate:K==="rich"?.008:.004,min:K==="rich"?1e4:3e3};
 j.cast.forEach((s,i)=>{const L=pcoCastPool(p,j,i).slice().sort((a,b)=>a.skill-b.skill),x=K==="careless"?L[0]:K==="rich"?L.at(-1):L[3];s.a={n:x.n,skill:x.skill,fame:x.fame,quirk:x.quirk,pay:x.ask,perf:clamp(Math.round(x.skill*.72)+ri(4,14))}});
 j.budget=Math.max(Math.round((pcoATL(j)/.8+need*.15)*1.35),Math.round(need*(K==="careless"?.5:K==="rich"?1.5:1.05)));const L=pcoLeft_(j);
 j.alloc=PCO.want[g].map((w,i)=>Math.floor(L*(K==="careless"?[.5,.1,.1,.2,.1][i]:w/100*.9)));j.mine=pcoOwnPart(j);const start=p.cash;pcoGreenlight(p,j);
 for(let y=0;y<3&&j.stage==="shoot";y++){pcoSetEvent(p,j);while(S.pending){const q_=S.pending;S.pending=(S.pq||[]).shift()||null;const e=PCO.ev.find(x=>x.id===q_.ctx.ev);pcoResolve(q_,K==="careless"?e.c.length-1:0)}j.years--;if(j.years<=0){pcoScreening(p,j);const s=S.pending;S.pending=null;pcoResolve(s,K==="careless"?0:j.test<60?1:0)}}
 const r=pcoRelease(p,j,K==="careless"?2:K==="rich"?2:1,Math.max(0,PCO.win.findIndex(w=>w[1].includes(g))),K==="careless"?0:K==="rich"?2:1);const f=r.f;out.push({f,roi:f.profit/Math.max(1,f.cost)});S.verdict=null;S.pending=null;S.pq=[]}
 const pc=t=>Math.round(out.filter(t).length/out.length*100),med=k=>out.map(k).sort((a,b)=>a-b)[out.length>>1];
 return{hit:pc(o=>o.f.hit),flop:pc(o=>o.f.flop),lost:pc(o=>o.f.profit<0),phenomenon:pc(o=>o.f.blow),critics:med(o=>o.f.q),audience:med(o=>o.f.pop),medianBudget:med(o=>Math.round(o.f.budget/1e5)/10),medianProfitM:med(o=>Math.round(o.f.profit/1e5)/10),roiPct:med(o=>Math.round(o.roi*100))}})()`);
for(const k of["careful","rich","careless"])for(const s of[0,1,2,3])console.log("SIM",k,["micro","indie","mid","tentpole"][s],JSON.stringify(await sim(k,s,1500)));
ok("no page errors",errs.length===0,errs);console.log(f?f+" FAILED":"ALL PASS");await b.close()})().catch(e=>{console.log("FAIL crashed",e.message.slice(0,900));process.exit(1)});
