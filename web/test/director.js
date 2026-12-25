// The movie director career: every new row and popup button is tapped, popups fit 375x667, plus the budget, casting, release, award and life-link rules.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:+process.env.SCALE||1}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(4000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8").replace(/const (ri=[^\n]*?)?ch=/,m=>m.replace("const","let")),i=h.lastIndexOf("}"),pa=dir+"/director.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={ev:x=>eval(x)};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v,x)=>{const good=v===true;console.log((good?"PASS ":"FAIL ")+n+(good?"":" "+JSON.stringify(x??v)));if(!good)f++},ev=x=>p.evaluate(x=>T.ev(x),x);
const shot=n=>p.screenshot({path:dir+"/dir_"+n.replace(/\W+/g,"_")+".png"});
const fits=async n=>{await p.waitForTimeout(450);const m=await p.evaluate(()=>{const m=document.getElementById("mdl"),r=m.getBoundingClientRect();return document.getElementById("modal")?.hidden?[-1]:[m.scrollHeight,m.clientHeight,Math.round(r.bottom),Math.round(r.top)]});ok(n+" fits 375x667",m[0]>0&&m[0]<=m[1]+2&&m[2]<=668&&m[3]>=-1,m);await shot(n)};
const tap=async x=>{await p.click(`#pgbody [data-x="${x}"]`);await p.waitForTimeout(80)},press=async x=>{await p.click(`#mdl [data-x="${x}"]`);await p.waitForTimeout(120)},okay=async()=>{await p.click('#mdl [data-a="okmodal"]');await p.waitForTimeout(80)};
await ev(`window.fresh=(o={})=>{const c=C();Object.assign(c,{dirPay:0,bizPay:0,first:"Jordan",last:"Vale",country:"United States",city:"Chicago",age:32,prison:null,fugitive:false,retired:false,biz:null,job:null,actor:null,dir:null,record:0,alive:true,money:5e6,stress:30,karma:60,fit:60,looks:60,conds:[],people:[],fameDev:null});for(const k in c.st)c.st[k]=70;c.ed.stage="finished";c.drvAsked=true;c.yr=newYear();S.case=null;S.pending=null;S.pq=[];S.verdict=null;NOTICES.length=0;ui.mq=[];Object.assign(dirD(),{rep:70,skill:55,credits:[1,2,3].map(n=>({title:"Old "+n,genre:"Drama",tv:false,season:0,tier:2,age:29,q:70,pop:70,box:9e7,budget:3e7,take:15e6,fee:1e6,share:0,pay:1e6,hit:true,flop:false,cast:[{role:"Lead",n:"Avery Hale",perf:70}]}))},o);return dirD()};
window.book=(o={},d)=>{d=d||fresh();dirOffers();return dirStart(Object.assign({title:"The Undertaker Rides Out",line:"Business is slow, so he goes looking.",genre:"Western",tv:false,tier:2,eps:0,budget:4e7,script:70,fee:1.4e6,share:0,studio:"Copper Kite Pictures"},o))};
window.castAll=p=>{p.cast.forEach((m,i)=>{if(!m.a){const x=dirMakePool(p,i)[4];dirSign(p,i,x,x.ask)}});return p};window.cash=(p,s=[25,25,20,20])=>dirAction("budgetDo",{sp0:s[0],sp1:s[1],sp2:s[2],sp3:s[3]});
window.show=(s=[{id:"work"},{id:"director"}])=>{ui.modal=null;ui.mq=[];ui.buy=null;S.pending=null;S.pq=[];ui.stack=s;renderMain()};window.lucky=(v,fn)=>{const o=ch;ch=n=>n>=1||v;try{return fn()}finally{ch=o}};0`);

// ---- One film from first tap to premiere ----
await ev(`fresh();show([{id:"work"}])`);await tap("special");await tap("director");await shot("home empty");
await tap("me");await fits("you");await press("cancel");
await tap("learn");await fits("learn");await press("class");await fits("workshop");await okay();
await tap("dirfilms");await shot("films");await tap("credit|0");await fits("past film");await press("cancel");await ev(`show()`);
await tap("dirscripts");await shot("scripts");ok("six scripts, one out of reach",await ev(`(()=>{const L=dirOffers();return L.length===6&&L.some(r=>r.tv)&&new Set(L.map(r=>r.title)).size===6})()`));
const k=await ev(`(()=>{const r=dirOffers().find(r=>!r.tv&&!dirGap(dirD(),r.tier));Object.assign(r,{title:"The Undertaker Rides Out",line:"Business is slow, so he goes looking.",genre:"Western"});renderMain();return r.k})()`);
await tap("view|"+k);await fits("pitch");await ev(`window.__ch=ch;ch=()=>true;0`);await press("pitch|"+k);await fits("job offer");await press("bid|"+k+"|0");await fits("better terms");await press("take|"+k);await fits("hired");await okay();
ok("taking a job returns to the director page",await ev(`top().id==="director"&&dirD().proj.title==="The Undertaker Rides Out"`));await shot("home prep");
await tap("project");await fits("project");await press("cancel");
await tap("dircast");await shot("cast open");await tap("dirpart|0");await shot("actors");await tap("pick|0|4");await fits("offer");await press("offer|0|4|1");await fits("signed");await okay();ok("signing goes back to the cast list",await ev(`top().id==="dircast"`));
await ev(`castAll(dirD().proj);show()`);await tap("budget");await fits("budget");
ok("a slider can't go past what's left",await ev(`(()=>{const e=$("sp0");e.value=100;e.dispatchEvent(new Event("input",{bubbles:true}));return +e.value===34&&[0,1,2,3].reduce((n,j)=>n+ +$("sp"+j).value,0)===100})()`),await ev(`[0,1,2,3].map(j=>$("sp"+j).value)`));
await ev(`(()=>{for(const[j,v]of[[0,8],[1,26],[2,20],[3,20]]){const e=$("sp"+j);e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}))}})()`);
ok("the live total matches",await ev(`$("spr").textContent===money(dirLeft(dirD().proj)-[8,26,20,20].reduce((n,x)=>n+Math.floor(dirLeft(dirD().proj)*x/100),0))`));await shot("budget set");
await press("budgetDo");await fits("budget approved");await okay();
await tap("write");await fits("rewrite");await press("writeDo");await fits("rewritten");await okay();await tap("press");await fits("press");await press("pressDo");await fits("press result");await okay();
await tap("dircast");await shot("cast full");await tap("dirpart|1");await shot("cast member");await tap("coach|1");await fits("coach");await press("coachDo|1");await fits("coached");await okay();
const who=await ev(`dirD().proj.cast[1].a.id`);await tap("castperson|"+who);ok("cast members open the shared relationship page",await ev(`document.getElementById("pgbody").textContent.includes("Compliment")||document.getElementById("pgbody").textContent.includes("Activities")`));
await ev(`show()`);await tap("film");await fits("start filming");await press("filmDo|1");await fits("action");await okay();await fits("trouble on set");ok("trouble comes after the Action popup",await ev(`S.pending?.kind==="dirp"`));
await p.click("#mdl .opt");await fits("trouble result");await okay();await shot("home filming");
await ev(`(()=>{const d=dirD();d.proj.mor=80;d.heat.Western=90;C().age++;NOTICES.length=0;S.pending=null;ch=()=>false;dirRelease();ch=__ch;ui.modal=NOTICES[0];S.pending=null;renderMain()})()`);await fits("release");
await okay();await tap("dirfilms");await tap("credit|0");await fits("new film");await press("cancel");
// ---- Firing, resigning, playing the lead, shorts, tours of every popup ----
await ev(`castAll(book());show()`);await tap("dircast");await tap("dirpart|0");await tap("fire|0");await fits("fire");await press("fireDo|0");await fits("fired");await okay();
await tap("dirpart|0");await tap("more|0");await fits("new auditions");await press("more|0|1");await okay();
await ev(`(()=>{C().actor={skill:70,renown:50,credits:[{title:"X",role:"Lead",part:"P",age:30,net:1e5,perf:70,genre:"Drama"}],agent:null};renderMain()})()`);await tap("self|0");await fits("play the lead");await press("self|0|1");await fits("cast yourself");await okay();await tap("dirpart|0");await shot("self");
await ev(`show()`);await tap("quit");await fits("resign");await press("quitDo");await fits("resigned");await okay();ok("resigning clears the project",await ev(`!dirD().proj`));
await tap("short");await fits("short film");await press("shortCost");await fits("short budget");await press("shortDo|0");await fits("short started");await okay();ok("a short is your own money",await ev(`dirD().proj.tier===0&&C().money<5e6`));await shot("home short");
await ev(`fresh();show()`);await tap("learn");await press("assist");await fits("assistant");
await ev(`show([{id:"work"},{id:"director"},{id:"dirscripts"}]);dirOffers();0`);
for(const e of await ev(`DIR.ev.map(e=>e.id)`)){await ev(`(()=>{const e=DIR.ev.find(e=>e.id==="${e}"),p=castAll(book({title:"The Clockmaker's Third Hand",tv:e.g.includes("tv"),genre:DIR_GENRES.includes(e.g[0])?e.g[0]:"Drama",eps:10}));p.stage="shoot";p.due=34;p.cast[0].a.n="Christopher Montgomery";dirD().seen=DIR.ev.filter(x=>x!==e).map(x=>x.id);NOTICES.length=0;show();dirSetEvent(p);renderMain()})()`);await fits("event "+e);if(await ev(`S.pending?.ctx.ev`)!==e)ok("event "+e+" shows",false)}
ok("every answer to every set event works both ways",await ev(`(()=>{for(const e of DIR.ev)for(let i=0;i<3;i++)for(const v of [true,false]){const p=castAll(book({tv:e.g.includes("tv"),genre:DIR_GENRES.includes(e.g[0])?e.g[0]:"Drama"}));p.stage="shoot";p.due=34;S.verdict=null;const n=S.log.at(-1).e.length;lucky(v,()=>dirResolve({kind:"dirp",ctx:{id:"set",ev:e.id}},i));if(!S.verdict||S.verdict.rows.some(r=>/NaN|undefined/.test(r.join())))return e.id+i+v}S.verdict=null;return true})()`));
await ev(`(()=>{const p=castAll(book()),d=dirD();p.cast.forEach(m=>m.a.perf=95);NOTICES.length=0;show();const k={q:95,pop:95,title:p.title};d.credits.unshift(Object.assign({},d.credits[0],k));lucky(true,()=>dirNominate(d,p,k));renderMain()})()`);await fits("nominated");await p.click("#mdl .opt >> nth=1");await fits("award night");

// ---- Rules ----
const t=(n,x)=>ev(`(()=>{${x}})()`).then(v=>ok(n,v));
await t("the budget must be followed: sliders over 100% are cut back","const p=castAll(book());cash(p,[60,60,60,60]);return dirSpent(p)<=dirLeft(p)&&p.alloc[2]===0");
await t("junk slider values can't make money","const p=castAll(book());cash(p,['x',-50,1e9,null]);return p.alloc.every(n=>n>=0&&Number.isFinite(n))&&dirSpent(p)<=dirLeft(p)");
await t("you can't hire past the budget","const p=book();dirMakePool(p,0);p.pool[0][0].ask=9e7;return !dirAction('offer|0|0|1').ok&&!p.cast[0].a");
await t("cast pay comes out of the budget","const p=book(),x=dirPool(p,0)[4],n=dirLeft(p);lucky(true,()=>dirAction('offer|0|4|1'));return dirLeft(p)===n-x.ask");
await t("firing costs half their pay and clears the budget","const p=castAll(book());cash(p);const n=dirLeft(p),a=p.cast[0].a.pay;dirAction('fireDo|0');return !p.alloc&&dirLeft(p)===n+a-Math.round(a/2)");
await t("filming needs a cast and a budget","const p=book();if(dirAction('filmDo|0').ok)return 'no cast';castAll(p);if(dirAction('filmDo|0').ok)return 'no budget';cash(p);return dirAction('filmDo|0').ok&&p.stage==='shoot'&&!dirAction('fireDo|0').ok&&!cash(p).ok");
await t("money that fits the genre beats an even split","const p=castAll(book({genre:'Action'}));cash(p,[26,14,20,24]);const a=dirFit(p);cash(p,[2,45,20,24]);return a>dirFit(p)+10");
await t("charm, smarts and looks help a pitch, stress and low karma hurt","const d=fresh(),r={tier:2},c=C(),o=dirPitch(d,r);c.st.charm=100;c.st.smarts=100;const a=dirPitch(d,r);c.karma=5;c.stress=100;c.st.mood=5;return a>o&&dirPitch(d,r)<a&&dirPitch(d,r)>10");
await t("famous actors want a known director","const p=book(),d=dirD(),x={fame:90,skill:80,ask:1e6};const a=dirYes(p,x,1);d.rep=5;return a>dirYes(p,x,1)+20&&dirYes(p,x,2)>dirYes(p,x,1)&&dirYes(p,x,0)<dirYes(p,x,1)");
await t("only four pitches a year","const d=fresh();const L=dirOffers();for(const r of L)r.tier=1;lucky(false,()=>L.forEach(r=>dirAction('pitch|'+r.k)));return yrCount('dirPitch')===4&&L.filter(r=>r.st==='open').length===2");
await t("one try at better terms","const d=fresh(),r=dirOffers()[0];r.st='won';const n=r.fee;lucky(true,()=>{dirAction('bid|'+r.k+'|0');dirAction('bid|'+r.k+'|0');dirAction('bid|'+r.k+'|1')});return Math.abs(r.fee-n*1.2)<20&&r.share===0");
await t("no projects in prison, retired, on the run or too young","const c=C();for(const o of [{prison:{left:2}},{retired:true},{fugitive:true},{age:12}]){fresh();Object.assign(c,o);if(dirAction('short').ok||dirAction('class').ok)return JSON.stringify(o)}return true");
await t("studios don't hire children, but children can make shorts","fresh();C().age=15;return !dirAction('view|'+dirOffers()[0].k).ok&&!!dirAction('short').ask");
await t("prison ends the project and hurts your name","const p=castAll(book());p.stage='shoot';p.due=33;const r=dirD().rep;C().money=100;sendToPrison(3,'fraud');return !dirD().proj&&dirD().rep<r&&C().money===100");
await t("a project left alone is cancelled","const p=book();C().age+=2;dirYear();return !dirD().proj");
await t("your estate gets half the fee","const p=castAll(book({fee:1000000}));p.stage='shoot';const m=C().money;die('a test');const g=C().money-m;C().alive=true;return g===500000&&!dirD().proj");
await t("you can't retire in the middle of a film","castAll(book());C().age=60;return !retire().ok");
await t("director pay is taxed once","const p=castAll(book({fee:1000000}));cash(p);p.stage='shoot';p.due=32;NOTICES.length=0;const m=C().money;lucky(false,()=>dirRelease());if(C().money-m!==1000000)return C().money-m;const paid=C().dirPay===1000000,m2=C().money;C().home={type:'parents',value:0,mortgage:0,pay:0};C().props=[];C().invest=0;yMoney();return paid&&C().dirPay===0&&C().money<m2-100000");
await t("starring in your own film is a real acting credit","const p=book();C().actor={skill:80,renown:50,credits:[{title:'X',role:'Lead',part:'P',age:30,net:1e5,perf:70,genre:'Drama'}],agent:null};if(!dirAction('self|0|1').ok)return 'no';castAll(p);cash(p);p.stage='shoot';p.due=32;const s=C().actor.skill;lucky(false,()=>dirRelease());const k=C().actor.credits[0];return k.title===p.title&&k.role==='Lead'&&k.net>0&&C().actor.skill>s&&!!yrCount('screenRole')");
await t("an acting job blocks starring in your own film","const p=book();C().actor={skill:80,renown:50,credits:[],agent:null,film:{title:'Y'}};return !dirAction('self|0|1').ok");
await t("acting fame gives a head start","fresh();C().dir=null;C().actor={skill:80,renown:80,credits:[]};const a=dirNew();C().actor=null;return a.rep===36&&a.skill===16&&dirNew().rep===5");
await t("cast join your contacts and leave after the project","const p=castAll(book()),id=p.cast[0].a.id;yPeople();const a=!!person(id);dirD().proj=null;C().age++;yPeople();C().age+=2;yPeople();return a&&!person(id)");
await t("a renewed show comes back for planning, with the cast","const p=castAll(book({tv:true,eps:10,season:1}));p.season=1;cash(p);p.stage='shoot';p.due=32;const o=ch;let v;ch=n=>n>.5;try{p.script=100;dirD().heat.Western=95;p.buzz=40;p.q=20;dirRelease()}finally{ch=o}const q=dirD().proj;return !!q&&q.season===2&&q.stage==='prep'&&q.cast.every(m=>m.a)&&!q.alloc");
await t("fame, job title and death screen know you direct","const d=fresh();d.renown=60;d.credits[0].age=32;return fame()>=55&&occupation()==='Famous Movie Director'&&hasWork()&&graveCareer()==='Movie Director'&&obituary().join(' ').includes('directed 3 titles')&&dirFacts().length===5");
await t("old saves without a director still work","fresh();delete C().dir;dirYear();return !C().dir&&occupation()!=='Movie Director'&&dirIncome()===0&&dirFacts().length===0&&!!dirScreen().html");
await t("no title or text left blank","for(const g of DIR_GENRES){if(!DIR.film[g]||!DIR.show[g]||DIR.film[g].length<7)return g}const all=DIR_GENRES.flatMap(g=>[...DIR.film[g],...DIR.show[g]].map(x=>x[0]));return new Set(all).size===all.length");
ok("no page errors",errs.length===0,errs);await ev(`fresh();0`);await b.close();console.log(f?f+" FAILED":"ALL PASS");process.exit(f?1:0)})().catch(e=>{console.error(e.message.slice(0,900));process.exit(1)});
