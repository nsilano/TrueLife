// Military: rank ladders, old saves, the minefield played by touch, and what winning, losing, refusing and deserting do.
const {chromium}=require("playwright"),fs=require("fs"),os=require("os"),path=require("path");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");h=h.slice(0,i)+";window.T={ev:x=>eval(x)};}"+h.slice(i+1);
const P=process.env.SHOT_DIR||os.tmpdir(),F=path.join(P,"military.html");fs.writeFileSync(F,h);
const font=w=>`@font-face{font-family:"Baloo 2";font-weight:${w[1]};src:url(data:font/ttf;base64,${fs.readFileSync(`${__dirname}/../../TrueLife/Resources/Fonts/Baloo2-${w[0]}.ttf`).toString("base64")})}`,css=[["Medium",500],["SemiBold",600],["Bold",700],["ExtraBold",800]].map(font).join("");
const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:375,height:667},deviceScaleFactor:2,hasTouch:true,isMobile:true}),pg=await ctx.newPage(),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await ctx.route("https://fonts.googleapis.com/**",r=>r.fulfill({contentType:"text/css",body:css}));
let bad=0;const ok=(n,c,x)=>{console.log((c?"PASS ":"FAIL ")+n+(c?"":" "+JSON.stringify(x)));if(!c)bad++};
const ev=x=>pg.evaluate(x=>T.ev(x),x),wait=ms=>pg.waitForTimeout(ms),shot=async n=>{if(process.env.SHOT_DIR){await wait(900);await pg.screenshot({path:path.join(P,n+".png")})}};
await pg.goto("file://"+F);await wait(300);await pg.fill("#fn","Ana");await pg.fill("#ln","Reed");await pg.click('[data-a="born"]');
const start=(id="army")=>ev(`(()=>{newLife("Ana","Reed","female",{country:"United States"});freshUi();const c=C();c.age=22;c.ed.stage="finished";c.ed.diploma=true;c.st.smarts=80;c.fit=80;c.st.health=90;S.pending=null;S.pq=[];devMil("join:${id}");renderMain()})()`);
const toField=async()=>{await ev(`{S.pending=null;milOrders(1);save();renderMain()}`);await wait(500);await pg.click('[data-a="choose"][data-x="0"]');await wait(600)};
const touch=await ctx.newCDPSession(pg),at=async k=>{const r=await pg.locator(`[data-mf="${k}"]`).boundingBox();return{x:r.x+r.width/2,y:r.y+r.height/2,w:r.width}};
const press=async(k,ms)=>{const p=await at(k);await touch.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:p.x,y:p.y}]});await wait(ms);await touch.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await wait(120)};

ok("ten branches to join, five enlisted and five officer",await ev(`milJobs().length===10&&milJobs().every(j=>MIL_JOB[j.id]&&j.titles.length===(MIL_JOB[j.id][1]==="off"?10:9))`));
ok("pay rises with every rank",await ev(`Object.values(MIL_PAY).every(L=>L.every((v,i)=>!i||v>=L[i-1]))`));
await start();ok("enlisting by the normal route starts at the lowest rank and its pay",await ev(`(()=>{C().job=null;for(let i=0;i<60&&!C().job;i++){C().yr=newYear();applyJob("navy")}return C().job&&jobTitle(C().job)==="Seaman Recruit"&&C().job.salary===MIL_PAY.enl[0]})()`));
const olds=await ev(`(()=>{const out=[];for(const[id,ts]of[["army",["Private","Specialist","Sergeant","Staff Sergeant","Sergeant Major"]],["navy",["Seaman","Petty Officer","Chief Petty Officer","Senior Chief"]],["air_force",["Airman","Senior Airman","Technical Sergeant","Master Sergeant"]],["marines",["Private","Lance Corporal","Sergeant","Gunnery Sergeant"]],["coast_guard",["Seaman Recruit","Petty Officer","Chief Petty Officer"]],["officer",["Second Lieutenant","Captain","Major","Colonel","General"]]])for(let l=0;l<ts.length;l++){C().job={id,titles:ts,level:l,salary:40000,perf:60,years:3,yal:1,sector:"military"};save();load();const j=C().job;if(j.titles.length<9||j.salary<40000||j.salary<milPay(j)||j.level<l)out.push([id,l,j.level,jobTitle(j)])}return out.length?out:true})()`);ok("old saves move to the full ladder without losing pay",olds===true,olds);

// Promotion popup
await start();await ev(`{devCards=[milPromote()];ui.mq=devCards;ui.modal=ui.mq.shift();devCards=null;renderMain()}`);const pt=await pg.innerText("#mdl");ok("the promotion card names rank, salary with a percentage, and branch",/New Rank: Private Second Class/.test(pt)&&/\(\+\d+\.\d%\)/.test(pt)&&/Branch: Army/.test(pt),pt);await shot("promotion");await pg.click('[data-a="okmodal"]');

// Orders and the field, by touch
await start();await ev(`{S.pending=null;milOrders(1);save();renderMain()}`);await wait(400);ok("orders say where and why",/Cambodia/.test(await pg.innerText("#mdb"))&&/mines/i.test(await pg.innerText("#mdb")));await shot("orders");
await pg.click('[data-a="choose"][data-x="0"]');await wait(600);ok("the field is 64 squares",await pg.locator("[data-mf]").count()===64);
const sq=await at(0);ok("squares are big enough for a thumb",sq.w>=34,sq.w);
ok("the whole prompt is on screen without scrolling",await ev(`(()=>{const r=$("mdl").getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&$("mdl").scrollHeight<=$("mdl").clientHeight+2})()`));
await press(27,60);ok("the first tap is safe and opens an area",await ev(`S.pending?.step==="field"&&!S.pending.f.mines.includes(27)&&S.pending.f.open.filter(Boolean).length>=9`));
const covered=await ev(`S.pending.f.open.map((o,i)=>o?-1:i).filter(i=>i>=0)[0]`);
await press(covered,600);ok("holding flags the square and does not open it",await ev(`S.pending.f.flag[${covered}]===1&&!S.pending.f.open[${covered}]`));
await press(covered,60);ok("a flagged square cannot be tapped open",await ev(`S.pending?.f.flag[${covered}]===1&&!S.pending.f.open[${covered}]`));
await press(covered,600);ok("holding again takes the flag off",await ev(`S.pending.f.flag[${covered}]===0`));
await pg.tap('[data-a="milflag"]');await press(covered,60);ok("flag mode flags with a tap",await ev(`S.pending.f.flag[${covered}]===1`));await pg.tap('[data-a="milflag"]');
const before=await ev(`JSON.stringify(S.pending.f)`);await pg.reload();await wait(800);ok("closing the game brings back the same field",await ev(`JSON.stringify(S.pending?.f)`)===before&&await pg.locator("[data-mf]").count()===64);
ok("the age button cannot skip it",await ev(`(()=>{const a=C().age;ageUp();return C().age===a})()`));
const mine=await ev(`S.pending.f.mines.find(m=>!S.pending.f.flag[m])`),n0=await ev(`S.pending.f.det`);
await pg.tap('[data-a="mildet"]');await press(mine,60);ok("the detector marks a mine without setting it off",await ev(`S.pending?.f.flag[${mine}]===2&&S.pending.f.det===${n0-1}`));
await shot("minefield");
await pg.tap('[data-a="milsure"]');ok("deserting asks first",/Yes, desert/.test(await pg.innerText("#mfout")));await pg.tap('[data-a="milstay"]');
// Clear it for real, by tapping every safe square but the last by engine, the last by touch
const last=await ev(`(()=>{const f=S.pending.f;f.flag.fill(0);const L=[...Array(64).keys()].filter(i=>!f.mines.includes(i)&&!f.open[i]),t=L.at(-1);L.slice(0,-1).forEach(i=>f.open[i]=1);renderMain();return t??-1})()`);
const cash=await ev(`C().money`);await ev(`rnd`);if(last>=0)await press(last,60);else ok("field still open for the last tap",false);await wait(300);
ok("clearing every safe square completes the mission",/Field Cleared/.test(await pg.innerText("#mdl"))&&await ev(`C().mil.tours===1&&C().money===${cash}+4000&&C().job.boost===true`),await pg.innerText("#mdl"));await shot("cleared");
await ev(`{if(!S.pending)milMedal("Field Service Medal",{m:1});save();renderMain()}`);await pg.click('[data-a="okmodal"]');await wait(500);
const mt=await pg.innerText("#mdl");ok("the medal offers wear, pawn and refuse",/Wear it with pride/.test(mt)&&/Pawn it/.test(mt)&&/Refuse the award/.test(mt),mt);await shot("medal");
await pg.click('[data-a="choose"][data-x="0"]');await wait(400);ok("a worn medal is kept",await ev(`C().mil.medals[0].s==="Worn"`));await pg.click('[data-a="okmodal"]');
await ev(`{ui.stack=[{id:"work"},{id:"military"}];renderMain()}`);await wait(300);ok("the service record lists the medal and the deployment",/Field Service Medal|Commendation/.test(await pg.innerText("#pgbody"))&&/Cambodia/.test(await pg.innerText("#pgbody")));await shot("record");
ok("pawning and refusing each do something",await ev(`(()=>{const c=C(),m=c.money,k=c.karma;milMedal("X",{m:1});choose(1);const a=c.money>m&&c.karma<k,p=c.job.perf;S.pending=null;milMedal("Y",{m:1});choose(2);return a&&c.job.perf<p&&c.mil.medals.at(-1).s==="Refused"})()`));

// Hitting a mine
await start();await toField();await press(27,60);const boom=await ev(`S.pending.f.mines[0]`);await ev(`{C().st.health=95;C().fit=95;window.__r=milDeathOdds}`);
await ev(`{const q=rnd;S.rng=S.rng}`);await press(boom,60);await wait(400);ok("stepping on a mine ends the mission one of three ways",await ev(`S.pending?.step!=="field"&&(!C().alive||/Mine!/.test($("mdl").textContent))`));
await start();await toField();await press(27,60);await ev(`{milAfter(milHit(S.pending,S.pending.f.mines[0],"hurt"),clone(C()),0)}`);await wait(400);ok("wounded: the card shows the field",await pg.locator(".mfb.mini .boom").count()===1&&await ev(`!!C().job&&C().st.health<90`));await shot("wounded");
await pg.reload();await wait(700);ok("the result card survives closing the game",/Mine!/.test(await pg.innerText("#mdl")));
await start();await toField();await press(27,60);await ev(`{milAfter(milHit(S.pending,S.pending.f.mines[0],"discharge"),clone(C()),0)}`);ok("discharged: no job, disability pay",await ev(`!C().job&&C().mil.va>0`));
await start();await toField();await press(27,60);await ev(`{milAfter(milHit(S.pending,S.pending.f.mines[0],"die"),clone(C()),0)}`);await wait(600);ok("killed: the life ends",await ev(`!C().alive&&/land mine/.test(C().cause)`));
const odds=await ev(`(()=>{newLife();const c=C();c.st.health=100;c.fit=100;const a=milDeathOdds();c.st.health=20;c.fit=20;return[a,milDeathOdds()]})()`);ok("death is less likely when healthy",odds[0]<odds[1]&&odds[0]>0&&odds[1]<.5,odds);

// Refusing and deserting
await start();await ev(`{C().job.level=3;S.pending=null;milOrders(0);choose(1)}`);ok("first refusal demotes",await ev(`C().job.level===2&&C().job.refused===true`));
await ev(`{milOrders(0);choose(1)}`);ok("second refusal discharges for good",await ev(`!C().job&&applyJob("army").ok===false&&!C().job`));
for(let n=0;n<6;n++){await start();await toField();await pg.tap('[data-a="milsure"]');await pg.tap('[data-a="mildesert"]');await wait(300);
 const r=await ev(`[!C().job,C().mil.dishonor,S.pending?.kind==="arrest"||!!C().fugitive]`);if(n===0){await shot("deserted")}if(!(r[0]&&r[1]==="desertion"&&r[2])){ok("deserting ends the career and brings the police or a manhunt",false,r);break}if(n===5)ok("deserting ends the career and brings the police or a manhunt",true)}

// The boards themselves
const boards=await pg.evaluate(()=>T.ev(`(()=>{let unfair=0,unsafe=0,wrong=0;for(let n=0;n<600;n++){const f=ri(0,63),m=mfLay(f);if(new Set(m).size!==10)wrong++;if(m.includes(f)||mfNear(f).some(k=>m.includes(k)))unsafe++;if(!mfSolvable(m,f))unfair++}return{unfair,unsafe,wrong}})()`));
ok("600 fields: ten mines, a safe first tap, and no guessing needed",!boards.unfair&&!boards.unsafe&&!boards.wrong,boards);

// Whole careers
const life=await pg.evaluate(()=>T.ev(`(()=>{const out={n:0,err:[],top:0,tours:0,died:0,deploy:0,years:0,ranks:{}};const ids=Object.keys(MIL_JOB);for(let n=0;n<400;n++){const id=ids[n%10];newLife();const c=C();c.age=22;c.ed.stage="finished";c.ed.diploma=true;S.pending=null;S.pq=[];devMil("join:"+id);
 for(let y=0;y<34&&c.alive&&isMil(c.job);y++){c.st.health=Math.max(c.st.health,70);c.job.perf=Math.max(c.job.perf,ri(45,85));NEWS=null;NOTICES.length=0;ageUp();let g=0;while(S.pending&&g++<20){const p=S.pending,o=p.choices.filter(q=>q.ok);if(p.kind==="depl"&&p.step==="orders"){out.deploy++;choose(0)}else choose(o.length?pick(o).i:0)}if(isMil(c.job)){out.years++;if(c.job.salary<milPay(c.job))out.err.push("underpaid "+jobTitle(c.job))}}
 out.n++;if(!c.alive)out.died++;if(isMil(c.job)){const k=c.job.level;out.ranks[milKind(c.job)+k]=(out.ranks[milKind(c.job)+k]||0)+1}out.tours+=c.mil?.tours||0}out.err=out.err.slice(0,5);return out})()`));
console.log("careers",JSON.stringify(life));
ok("400 careers: deployments come now and then, not yearly",life.deploy>0&&life.years/life.deploy>3&&life.years/life.deploy<9&&!life.err.length,life);

await pg.setViewportSize({width:320,height:568});await start();await toField();const fit=await ev(`(()=>{const r=$("mdl").getBoundingClientRect();return[r.top,r.bottom,r.right,innerWidth,innerHeight,$("mdl").style.zoom]})()`);ok("fits a small phone",fit[0]>=-1&&fit[1]<=fit[4]+1&&fit[2]<=fit[3]+1,fit);ok("squares stay tappable on a small phone",(await at(0)).w>=24,(await at(0)).w);await shot("small");
for(const[w,h]of[[320,520],[360,640],[412,915],[600,912]]){await pg.setViewportSize({width:w,height:h});await start();await toField();const r=await ev(`(()=>{const r=$("mdl").getBoundingClientRect();return[r.top,r.bottom,r.right,document.querySelector("[data-mf]").getBoundingClientRect().width]})()`);ok(`fits ${w} by ${h}`,r[0]>=-1&&r[1]<=h+1&&r[2]<=w+1&&r[3]>=22,r)}
await pg.setViewportSize({width:375,height:667});await start();
ok("notes don't promise a demotion at the bottom rank, or a promotion board to someone who has left",await ev(`(()=>{S.pending=null;S.pq=[];milOrders(1);const a=S.pq.shift()||S.pending;const x=a.choices[1].note;S.pending=null;S.pq=[];milDischarge("desertion");milMedal("Wounded in Service Medal",{m:1});const m=S.pq.shift()||S.pending;S.pending=null;S.pq=[];return x==="A mark on your record"&&!m.choices.some(c=>/board|career|standing/.test(c.note))})()`));
ok("nobody serves past 62: a warning at 61, then retirement with a pension; a save already past it gets a year's warning",await ev(`(()=>{const run=(age,yrs)=>{newLife("Ana","Reed","female",{country:"United States"});freshUi();const c=C();c.age=age;c.st.health=90;S.pending=null;S.pq=[];devMil("join:army");const j=c.job;j.years=yrs;const a=milAge(j),served=!!c.job;c.age++;const b=milAge(c.job);return[a,served,b,c.job,c.mil.pension/j.salary,!!c.retired,milStop()]};const x=run(61,30),y=run(70,3);return!x[0]&&x[1]&&x[2]&&!x[3]&&Math.abs(x[4]-.75)<.01&&!x[5]&&/retired/.test(x[6])&&!y[0]&&y[2]&&Math.abs(y[4]-.4)<.01})()`));
ok("no page errors",!errs.length,errs.slice(0,5));await b.close();process.exit(bad?1:0)})();
