// Major things that happen by themselves at a birthday get a card, grouped by topic and never a pile of them; tuition, moving out and leaving the streets are the player's call.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("fs");
(async()=>{const b=await chromium.launch();try{const dir=process.env.SHOT_DIR||"/tmp",path=dir+"/news_cards.html",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");
 fs.writeFileSync(path,h.slice(0,i)+";window.EV=s=>eval(s);"+h.slice(i));const p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:2,reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto("file://"+path);await p.click('[data-a="born"]');const ev=s=>p.evaluate(s=>EV(s),s);
 const save0=await ev("JSON.stringify(S)");
 // A calm grown-up: no random events, no illness, nobody else dying, so only what the test sets up can happen.
 const fresh=async(age,x="")=>{await ev(`S=JSON.parse(${JSON.stringify(save0)});rollEvents=rollTenantEvent=rollKidEvent=yearMeet=drivePrompt=ceoOffer=childActorOffer=yDisease=yVisa=lifeLink=()=>{};mortality=()=>0;
  ui.modal=null;ui.mq=[];S.mq=null;{const c=C();c.age=${age};c.ed={...c.ed,stage:"finished"};c.home={type:"studio",value:0,mortgage:0,pay:0};c.money=3e5;c.job=null;S.pending=null;S.pq=[];${x}}save();renderMain()`)};
 const age=()=>p.click("#age"),shown=()=>p.evaluate(()=>document.getElementById("modal").hidden?null:document.getElementById("mdl").innerText),cards=()=>ev("JSON.stringify([ui.modal,...ui.mq].filter(Boolean).map(m=>[m.kicker,m.title,m.body]))").then(JSON.parse),log=()=>ev("JSON.stringify(S.log.at(-1).e)");
 const fits=async n=>{const o=await p.evaluate(()=>{const m=document.getElementById("mdl"),r=m.getBoundingClientRect(),w=document.getElementById("modal");return{t:r.top,b:r.bottom,z:+m.style.zoom||1,s:w.scrollHeight-w.clientHeight}});assert(o.t>=0&&o.b<=667&&o.s<=1,n+" does not fit "+JSON.stringify(o));await p.screenshot({path:dir+"/news_"+n+".png"});return o.z};

 // Real years
 await fresh(40,'c.home={type:"apartment",value:0,mortgage:0,pay:0};c.job=null;c.money=-9000;');await age();let L=await cards();assert(L.some(x=>x[1]==="Evicted"),JSON.stringify(L));assert((await log()).includes("evicted"));await fits("evicted");console.log("PASS eviction gets a card and a life story line");
 await fresh(30,'for(const q of parents())q.age=130;mortality=a=>a>=100?1:0;');await age();L=await cards();assert.equal(L.filter(x=>x[0]==="Family").length,1,JSON.stringify(L));assert(/father[^]*mother|mother[^]*father/.test(L[0][2]));assert(await p.locator("#mdl .prm, #mdl [class*=port], #mdl svg").count()>0);await fits("deaths");console.log("PASS two deaths share one card");
 const nm=n=>p.locator("#bn"+n),go=()=>p.click('#mdl [data-a="namego"]'),kids=()=>ev("JSON.stringify(ppl('child').map(k=>k.first))").then(JSON.parse);
 await fresh(30,'c.preg={text:"The baby you and Sam were expecting arrived.",twins:false};');await age();assert.equal((await cards()).length,0);assert.equal(await ev("S.pending?.kind"),"babyname");assert(await ev("(()=>{const q=S.pending.folks[0];return!!q.dna&&JSON.stringify(q.dna)===JSON.stringify(person(q.id).dna)})()"));await fits("baby");
 const face=await ev("JSON.stringify(ppl('child')[0].dna)");await nm(0).fill("  amelia rose ");await p.reload();await p.waitForTimeout(300);if(await p.locator('[data-a="mcont"]:visible').count())await p.click('[data-a="mcont"]');
 await nm(0).fill("  amelia rose ");await nm(0).press("Enter");assert.deepEqual(await kids(),["Amelia rose"]);assert.equal(await ev("C().age"),31);assert((await log()).includes("You named your"));assert.equal(await ev("JSON.stringify(ppl('child')[0].dna)"),face);assert.equal(await shown(),null);console.log("PASS you name the baby; Enter works, the face stays, the game goes on");
 await ev(`(()=>{const n=C().people.length;for(let k=1;k<500;k++){C().people.length=n;S.pending=null;S.pq=[];S.rng=k*7919;C().preg={text:"The IVF cycle worked.",twins:true};yBirth();if(C().people.length===n+2)break}S.pending=S.pending||S.pq.shift();renderMain()})()`);assert.equal(await p.locator(".bname").count(),2);
 await nm(0).fill("Max");await nm(1).fill("max");await go();assert(await p.isVisible("#bnote"));await fits("twins_note");await nm(1).fill("amelia Rose");await go();assert((await p.textContent("#bnote")).includes("already"));
 await p.click('#mdl [data-a="namenew"]');assert(!await p.isVisible("#bnote"));const sug=[await nm(0).inputValue(),await nm(1).inputValue()];assert(sug[0]&&sug[1]&&sug[0]!==sug[1]);await fits("twins");await nm(0).fill("");await nm(1).fill("<b>Zoë</b>");await go();const K=await kids();assert.equal(K.length,3);assert(K[1]&&K[2]!=="");assert(!K.join().includes("<"));console.log("PASS twins, repeated names, suggestions, empty and odd input",K.join(", "));
 await p.reload();await p.waitForTimeout(300);if(await p.locator('[data-a="mcont"]:visible').count())await p.click('[data-a="mcont"]');
 await fresh(30);await age();L=await cards();assert.equal(L.length,0,JSON.stringify(L));console.log("PASS a quiet year has no cards");

 // Grouping
 const make=(topics,prompts=0)=>ev(`(()=>{NEWS=[];NOTICES.length=0;const T=${JSON.stringify(topics)};T.forEach(([g,p],i)=>tell(g,"Line "+i+" about "+g+".",{h:"Title "+i,p}));newsCards(Array(${prompts}).fill({kind:"x"}));return JSON.stringify(NOTICES.splice(0).map(m=>[m.title,m.body]))})()`).then(JSON.parse);
 await fresh(30);
 L=await make([["health",50],["health",70],["family",90]]);assert.deepEqual(L.map(x=>x[0]),["Title 2","Title 1"]);assert(L[1][1].includes("Line 0")&&L[1][1].includes("Line 1"));
 L=await make([["health",50],["work",60],["family",90],["law",80],["home",40]]);assert.deepEqual(L.map(x=>x[0]),["Title 2","Title 3","Also this year"]);for(const n of[0,1,4])assert(L[2][1].includes("Line "+n));
 L=await make([["health",50],["work",60],["family",90],["law",80]],2);assert.deepEqual(L.map(x=>x[0]),["Title 2","Also this year"]);console.log("PASS one card per topic, three at most, two when the year already has prompts");
 L=await ev(`(()=>{NEWS=[];NOTICES.length=0;const q={kind:"pressTour",ctx:{t:"Low Tide"}};tell("act","Low Tide opened.",{film:"Low Tide",h:"In cinemas",brief:[["Worldwide box office","$5"]],rows:[]});newsCards([q]);return JSON.stringify([NOTICES.splice(0).length,q.rows])})()`).then(JSON.parse);assert.deepEqual(L,[0,[["Worldwide box office","$5"]]]);console.log("PASS a film's results join its press tour prompt");

 // Unread cards survive closing the game
 await fresh(40);await ev(`(()=>{const was=yHome;yHome=()=>{yHome=was;tell("home","First thing.",{h:"First card",p:90,tone:"no"});tell("work","Second thing.",{h:"Second card",p:80})}})()`);await age();assert((await shown()).includes("First card"));
 await p.click('#mdl [data-a="okmodal"]');assert((await shown()).includes("Second card"));await p.reload();await p.waitForTimeout(300);
 if(await p.locator('[data-a="mcont"]:visible').count())await p.click('[data-a="mcont"]');assert((await shown()||"").includes("Second card"),"after reload: "+await shown());await p.click('#mdl [data-a="okmodal"]');await p.reload();await p.waitForTimeout(300);assert(!((await shown())||"").includes("Second card"));console.log("PASS unread cards come back after a reload, once");

 // The three choices
 const tap=async t=>{await p.locator("#mdl button",{hasText:t}).first().click();await p.waitForTimeout(60)},clear=async()=>{for(let k=0;k<5&&await p.locator('#modal:not([hidden]) [data-a="okmodal"]').count();k++)await p.click('#mdl [data-a="okmodal"]')};
 const uni='c.ed={...c.ed,stage:"college",program:"university",major:"Business",school:"Harbor State",left:4,years:4,gpa:80,grades:80,year:0,prog:0};c.money=0;c.wealth="poor";c.loan=0;';
 await fresh(19,uni);await age();await clear();assert.equal(await ev("S.pending?.kind"),"tuition",await log());await fits("tuition");await tap("Take out the loan");assert.equal(await ev("C().ed.loanOk"),"university");assert(await ev("C().loan>0&&inCollege()"));await clear();
 await ev("C().money=0");await age();await clear();assert.notEqual(await ev("S.pending?.kind"),"tuition");assert(await ev("C().loan>0"));console.log("PASS tuition loan asked once per program");
 await fresh(19,uni);await age();await clear();await tap("Leave school");assert(await ev("!inCollege()&&C().loan===0&&C().ed.dropped"));await clear();console.log("PASS leaving school leaves no loan");
 const out='c.home={type:"parents",value:0,mortgage:0,pay:0};for(const q of parents())q.close=5;c.money=60000;';
 await fresh(22,out);await age();await clear();assert.equal(await ev("S.pending?.kind"),"house",await log());await fits("moveout");await tap("Rent an apartment");assert.equal(await ev("C().home.type"),"apartment");await clear();
 await fresh(22,out);await age();await clear();await tap("Sleep rough");assert.equal(await ev("C().home.type"),"homeless");await clear();await age();await clear();assert.notEqual(await ev("S.pending?.kind"),"house");console.log("PASS moving out is a choice");
 await fresh(35,'c.home={type:"homeless",value:0,mortgage:0,pay:0};c.money=50000;');await age();await clear();assert.equal(await ev("S.pending?.kind"),"house");await fits("roof");await tap("Rent a studio");assert.equal(await ev("C().home.type"),"studio");console.log("PASS leaving the streets is a choice");

 // The fullest cards still fit a small phone
 const M=[["Popularity",71],["Critical reception",64],["Your performance",78]];
 await fresh(34);await ev(`ui.modal=(()=>{NEWS=[];const f=t=>tell("act",t+" opened.",{film:t,h:"In cinemas",p:65,tone:"yes",b:t+" has finished its run in cinemas.",rows:[["Role","Jordan Navarro (Supporting)"],["Budget","$76,500,000"],["Worldwide box office","$125,613,000"],["You earned","$85,729"]],sum:"$125,613,000 box office · you earned $85,729",meters:${JSON.stringify(M)}});f("The Long Trail to Sage Flats");tell("act","The Long Trail to Sage Flats won Best Picture at the Golden Lantern Awards.",{h:"An award",p:55});newsCards([]);return NOTICES.splice(0)[0]})();renderMain()`);await fits("film");
 await fresh(34,'c.money=5e7;');await ev(`bizCreate("coffee","Copper House",1,2e5,1e5);S.pending=null;S.pq=[];S.rng=3`);await age();assert.equal((await cards()).filter(x=>x[0]==="Business").length,1,JSON.stringify(await cards()));await fits("company");
 assert.deepEqual(errs,[]);console.log("PASS all fit 375x667, no page errors")}finally{await b.close()}})().catch(e=>{console.error("FAIL",e.message);process.exit(1)});
