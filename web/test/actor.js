const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("fs");
(async()=>{
 const browser=await chromium.launch();
 try{
 const p=await browser.newPage({viewport:{width:375,height:667}}),errors=[];
 p.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});p.setDefaultTimeout(3500);
 const path=(process.env.SHOT_DIR||"/tmp")+"/actor";
 const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");
 fs.writeFileSync(path+".html",h.slice(0,i)+";window.T={C,ui,renderMain,castingBoard,actorAction,castingOdds,finishFilm,finishSeries,px,ageUp,NOTICES,occupation,fame,save,S:()=>S};"+h.slice(i));
 await p.goto("file://"+path+".html");
 const tap=(a,x)=>p.click('[data-a="'+a+'"]'+(x?'[data-x="'+x+'"]':'')),go=x=>tap("go",x),cast=x=>tap("casting",x);
 const fit=async()=>{await p.waitForTimeout(350);assert(await p.locator("#mdl").evaluate(m=>m.scrollHeight<=m.clientHeight+1&&m.getBoundingClientRect().bottom<=667),await p.innerText("#mdl"))};
 const state=()=>p.evaluate(()=>T.C());
 await tap("born");await p.evaluate(()=>{T.C().age=13;T.C().wealth="rich";T.S().rng=910;T.renderMain()});await tap("tab","work");
 assert(await p.isDisabled('[data-x="special"]'));await tap("back");
 await tap("tab","activities");await go("group|mindbody");
 const child=await state();await cast("lesson");await fit();await p.evaluate(()=>T.S().rng=910);await cast("train");await tap("okmodal");
 assert.equal((await state()).money,child.money);assert.equal((await state()).actor.skill,6);
 await p.evaluate(()=>{T.C().age=18;T.C().money=100000;T.renderMain()});
 await cast("lesson");await cast("train");await tap("okmodal");
 assert.equal((await state()).money,100000-await p.evaluate(()=>T.px(150)));
 await tap("back");await tap("back");await tap("tab","work");await go("special");await go("actor");
 assert(!(await p.textContent("#pgbody")).includes("Industry reputation"));
 assert(!await p.evaluate(()=>T.actorAction("sign|0").ok));
 await go("actorteam");await go("teamrole|agent");await cast("teamCandidate|agent:0");await fit();await cast("teamHire|agent:0");if(await p.locator('#modal button:visible').count())await p.locator('#modal button:visible').last().click();
 assert.equal((await state()).actor.agent,0);await tap("back");await tap("back");
 await p.reload();await tap("tab","work");await go("special");await go("actor");assert.equal((await state()).actor.agent,0);
 await go("audition");await go("roles|film");await cast("view|film18-0");assert((await p.innerText("#mdl")).includes("extra"));await cast("cancel");await tap("back");await tap("back");
 await go("audition");await cast("extra");await cast("view|extra18-0");await fit();await p.evaluate(()=>T.S().rng=910);await cast("read|extra18-0");await fit();await cast("take|extra18-0");await tap("okmodal");
 await tap("back");
 assert(await p.evaluate(()=>{const a=T.C().actor,r=T.castingBoard("film").find(r=>r.tier===1&&r.score<45);return T.castingOdds({...a,skill:0},r).reason&&T.castingOdds(a,r).callback>T.castingOdds({...a,agent:null},r).callback*1.2}));
 await p.evaluate(()=>T.C().actor.skill=78);
 await go("audition");await go("roles|tv");await cast("view|tv18-8");await fit();
 await p.evaluate(()=>T.S().rng=910);await cast("read|tv18-8");await fit();await cast("negotiate|tv18-8");
 const before=await state();await cast("take|tv18-8");await tap("okmodal");const calm=()=>p.evaluate(()=>{T.S().pending=null;T.S().pq=[];T.S().verdict=null;T.ui.modal=null;T.ui.mq=[];T.save();T.renderMain()});await calm();assert.equal((await state()).money,before.money);
 await p.reload();await tap("tab","work");await go("special");await go("actor");
 assert(!(await p.textContent("#pgbody")).includes("Industry reputation"));
 const show=(await state()).actor.show;assert(show);await go("project|tv");await cast("practicePrompt");await cast("practice");await tap("okmodal");await go("castcrew");const member=show.cast[0].id;await go("castperson|"+member);await cast("contact:rehearse|"+member);await p.evaluate(()=>T.S().rng=910);await cast("contactDo:rehearse|"+member);await tap("okmodal");await cast("contact:gift|"+member);await fit();assert.equal(await p.locator('[data-a="ddp"][data-x^="pf1|"]').count(),5);await tap("ddt","pf1");await tap("ddp","pf1|1");await tap("pact","go");assert(await p.locator(".rbar .delta").count());await tap("okmodal");await tap("back");await tap("back");assert((await state()).actor.show.perf>show.perf);
 await cast("details");await fit();await cast("cancel");await cast("developPrompt");await cast("develop");await tap("okmodal");await cast("press");await cast("promote");await fit();assert((await p.innerText("#mdl")).includes("Publicity stunt"));assert(await p.locator("#mdl .rbar").count()===1);assert(/(Positive|Negative) publicity/.test(await p.innerText("#mdl .rbar")));assert(await p.locator("#mdl .rbar u").evaluate(el=>["var(--green)","var(--coral)"].includes(el.style.background)));await tap("okmodal");
 await p.evaluate(()=>{T.S().rng=3;T.ui.stack=[];T.renderMain()});await p.click("#age");await p.waitForTimeout(300);
 const a=(await state()).actor,gross=show.rate*show.episodes;
 assert.equal(a.credits.find(x=>x.title===show.title&&x.season===show.season).net,gross-Math.round(gross*show.cut/100));assert.equal(a.show.season,show.season+1);
 // Yearly results are kept in Filmography; only a follow-up prompt (e.g. press tour) pops up.
 await p.evaluate(()=>{T.S().pending=null;T.S().pq=[];T.S().verdict=null;T.ui.stack=[];T.renderMain()});await tap("tab","work");await go("special");await go("actor");
 await p.evaluate(()=>{T.ui.modal=null;T.ui.mq=[];T.renderMain()});await go("credits");assert((await p.textContent("#pgbody")).includes(show.title));
 assert(!(await p.textContent("#pgbody")).includes("Critical reception"));
 await go("credit|0");assert.equal(await p.locator("#pgbody > .hero").count(),0);const detail=await p.textContent("#pgbody");
 for(const width of [320,375,430]){await p.setViewportSize({width,height:667});assert(await p.locator(".credit-meters").evaluate(el=>{const rows=[...el.querySelectorAll(".sr")];return rows.every(r=>{const l=r.querySelector("span"),b=r.querySelector(".bar");return l.getBoundingClientRect().right<=b.getBoundingClientRect().left&&l.scrollWidth<=l.clientWidth+1&&b.getBoundingClientRect().left===rows[0].querySelector(".bar").getBoundingClientRect().left})}))}await p.setViewportSize({width:375,height:667});
 for(const label of ["Critical reception","Audience score","Average per episode","Total episode views","Agent commission","Take-home pay"])assert(detail.includes(label),label);
 await tap("back");await go("credit|1");assert.equal(await p.locator("#pgbody > .hero").count(),0);assert((await p.textContent("#pgbody")).includes("Guaranteed fee"));await tap("back");
 assert(await p.evaluate(()=>{const c=T.C(),n=c.money;T.finishSeries();if(c.money!==n)return false;
 c.actor.show.pop=0;c.actor.show.perf=0;c.actor.show.script=0;c.age++;T.S().rng=4;T.finishSeries();return !c.actor.show&&c.money>n&&T.NOTICES.slice(-3).map(m=>m.title).join("|")==="Season results|Payday|Series cancelled"}));
 await p.evaluate(()=>{const c=T.C();c.yr.uses={};c.actor.renown=90;c.fameDev=80;c.actor.skill=85;T.S().pending=null;T.S().pq=[];T.S().verdict=null;T.ui.modal=null;T.ui.mq=[];T.ui.stack=[];T.renderMain()});
 await tap("tab","work");await go("special");await go("actor");await go("audition");await go("roles|film");
 const cash=(await state()).money;
 for(let i=0;i<6&&await p.isVisible("#modal");i++){await p.locator("#modal button:visible").last().click();await p.waitForTimeout(150)}
 const [K,K2]=await p.evaluate(()=>{const c=T.C(),a=c.actor;a.credits.push({title:"Test One",role:"Lead",age:c.age-1,net:1},{title:"Test Two",role:"Lead",age:c.age-1,net:1});return T.castingBoard("film").filter(r=>r.tier>=2&&!r.fr&&T.castingOdds(a,r).book>40).map(r=>r.key)});
 await cast("view|"+K);await p.evaluate(()=>T.S().rng=910);await cast("read|"+K);await cast("terms|"+K);await cast("shareMenu|"+K);await fit();await cast("share1|"+K);if(await p.locator("#modal button:visible").count())await p.locator("#modal button:visible").last().click();
 assert.equal((await state()).money,cash);
 if(!(await state()).actor.film){ await p.evaluate(()=>{T.ui.buy=null;T.ui.modal=null;T.ui.stack=[];T.renderMain()});await tap("tab","work");await go("special");await go("actor");await go("audition");await go("roles|film");await cast("view|"+K2);await p.evaluate(()=>T.S().rng=910);await cast("read|"+K2);await cast("take|"+K2);await tap("okmodal");}
 assert.equal((await state()).money,cash);assert((await state()).actor.film);assert(!await p.evaluate(k=>T.actorAction("take|"+k).ok,K2));
 await p.evaluate(()=>{T.NOTICES.length=0;T.C().age++;T.C().yr.uses={};T.finishFilm();T.ui.mq=T.NOTICES.splice(0);T.ui.modal=T.ui.mq.shift();T.renderMain()});
 assert((await state()).money>cash);await fit();assert((await p.innerText("#mdl")).includes("Worldwide box office"));await tap("okmodal");
 await fit();assert((await p.innerText("#mdl")).includes("Take-home pay"));await tap("okmodal");
 assert.deepEqual(errors,[]);console.log("PASS actor training, eligibility, agent, contract, practice, season pay, renewal and cancellation");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
