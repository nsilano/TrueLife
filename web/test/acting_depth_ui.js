// UI test: taps the new actor menu rows, the premiere + awards prompts, and checks every prompt fits 375x667.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("fs");
(async()=>{
 const browser=await chromium.launch();let fails=0;
 try{
 const p=await browser.newPage({viewport:{width:375,height:667}}),errors=[];
 p.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});p.setDefaultTimeout(3500);
 const path=(process.env.SHOT_DIR||"/tmp")+"/actdepth";
 const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");
 fs.writeFileSync(path+".html",h.slice(0,i)+";window.T={C,ui,renderMain,actorAction,finishFilm,fanCheck,scandalCheck,legacyCheck,S:()=>S,setRnd:f=>{rnd=f}};"+h.slice(i));
 await p.goto("file://"+path+".html");
 const tap=(a,x)=>p.click('[data-a="'+a+'"]'+(x?'[data-x="'+x+'"]':'')),ok=(n,c)=>{if(c)console.log("PASS "+n);else{fails++;console.log("FAIL "+n)}};
 const fit=async n=>{await p.waitForTimeout(250);const f=await p.locator("#mdl").evaluate(m=>m.scrollHeight<=m.clientHeight+1&&m.getBoundingClientRect().bottom<=667);ok("fits "+n,f)};
 await tap("born");
 await p.evaluate(()=>{const c=T.C();c.age=30;c.money=5e6;c.actor={skill:90,renown:60,credits:[{title:"A",role:"Lead",age:25,net:200000,genre:"Horror",perf:80,pop:80,critical:80,audience:80},{title:"B",role:"Lead",age:26,net:200000,genre:"Horror",perf:80,pop:80,critical:80,audience:80},{title:"C",role:"Lead",age:27,net:200000,genre:"Horror",perf:80,pop:80,critical:80,audience:80}],agent:null,rep:40};T.renderMain()});
 await tap("tab","work");await tap("go","special");await tap("go","actor");
 let body=await p.textContent("#pgbody");
 ok("honors not on actor menu",!body.includes("Honors &")&&!body.includes("Genre Reputation"));ok("menu shows typecast",body.includes("Horror icon"));
 ok("audition menu row on actor page",body.includes("Audition"));await tap("go","actorteam");body=await p.textContent("#pgbody");ok("team shows guild",body.includes("Stage & Screen Guild"));ok("team shows repair",body.includes("Repair Your Image"));
 await tap("casting","prRep");await fit("pr");await tap("casting","prRepDo");await p.click("#mdl [data-a=okmodal]").catch(()=>{});
 await tap("casting","guild");await fit("guild");await tap("cancel").catch(()=>{});
 await p.evaluate(()=>{T.ui.modal=null;T.ui.buy=null;T.renderMain()});
 await tap("back");
 await tap("go","audition");ok("audition has no decorative hero",await p.locator("#pgbody .hero").count()===0);ok("audition menu lists other acting work",(await p.textContent("#pgbody")).includes("Other Acting Work"));await tap("go","otherwork");body=await p.textContent("#pgbody");ok("other work rows",["Cameo","Reality TV","Theatre"].every(k=>body.includes(k)));
 for(const x of ["cameo","reality","stage"]){await tap("casting",x);await fit(x);await p.evaluate(()=>{T.ui.buy=null;T.ui.modal=null;T.renderMain()})}
 await tap("back");ok("audition menu lists voice roles",(await p.textContent("#pgbody")).includes("Voice Roles"));await tap("back");await tap("go","credits");ok("filmography links honors",(await p.textContent("#pgbody")).includes("Honors & Awards"));await tap("go","genres");ok("genres screen",(await p.textContent("#pgbody")).includes("Horror"));await tap("back");
 await tap("go","honors");ok("honors screen",(await p.textContent("#pgbody")).includes("Awards won"));await tap("back");await tap("back");
 // premiere + awards via the real prompt buttons
 await p.evaluate(()=>{T.ui.modal=null;T.ui.buy=null;const c=T.C(),a=c.actor;a.rep=60;a.film={title:"Glass Mile",role:"Lead",part:"a getaway driver",genre:"Thriller",studio:"Kite & Key",year:c.age-1,rate:1e6,cut:0,score:90,script:95,perf:95,cast:[],pop:95,fame:80,budget:20e6,share:0};T.setRnd(()=>0.99);T.finishFilm();T.setRnd(()=>.5);T.renderMain()});
 let steps=0;for(let g=0;g<14&&steps<9;g++){if(await p.locator('#mdl [data-a="okmodal"]:visible').count()){await fit("result");await p.click('#mdl [data-a="okmodal"]:visible');await p.waitForTimeout(150);continue}if(!await p.locator('#mdl [data-a="choose"]:visible').count())break;steps++;await fit("prompt "+steps);const t=await p.innerText("#mdl");await p.click('#mdl [data-a="choose"][data-x="0"]');await p.waitForTimeout(150)}
 ok("premiere prompt shown and resolved",steps>=1);
 await p.evaluate(()=>{const c=T.C();c.stalk=0;T.setRnd(()=>0);T.fanCheck();T.setRnd(()=>.5);T.renderMain()});
 if(await p.locator('#mdl [data-a="choose"]:visible').count()){await fit("fan");await p.click('#mdl [data-a="choose"][data-x="0"]')}
 await p.evaluate(()=>{const S=T.S();S.verdict=null;S.pq=[];T.ui.modal=null;S.pending={kind:"award",step:2,cat:"Awards",title:"Acceptance Speech",tone:"yes",text:"You won! Set the tone of your speech.",ctx:{},choices:[{i:0,text:"x",ok:true}]};T.renderMain()});
 ok("speech has 3 sliders",await p.locator("#mdl input[type=range]:visible").count()===3);await fit("speech");
 const rp0=await p.evaluate(()=>T.C().actor.rep);
 await p.evaluate(()=>{document.getElementById("sp0").value=95;document.getElementById("sp1").value=50;document.getElementById("sp2").value=5});
 await p.click('#mdl [data-a="speechgo"]');await p.waitForTimeout(200);
 ok("speech resolves and adds standing",await p.evaluate(()=>T.C().actor.rep)>rp0);
 ok("speech result shows three read-only intensity bars",await p.locator("#mdl .rbar").count()===3&&await p.locator("#mdl input[type=range]").count()===0);
 ok("speech intensity bars match selected values",await p.locator("#mdl .rbar u").evaluateAll(els=>els.map(e=>e.style.width).join(","))==="95%,50%,5%");
 ok("speech result has no numeric rows",await p.locator("#mdl .fr").count()===0);await fit("speech result");
 if(await p.locator('#mdl [data-a="okmodal"]:visible').count())await p.click('#mdl [data-a="okmodal"]:visible');
 ok("no page errors",errors.length===0);
 }finally{await browser.close()}
 console.log(fails?fails+" FAILED":"all passed");process.exit(fails?1:0)})();
