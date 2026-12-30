const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,push,EVENTS,present,choose,trait,eligible,meets,renderMain};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"traits.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"traits.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
const r=await pg.evaluate(()=>{const c=__T.C(),S=__T.S();c.age=4;S.pending=null;const o={};
 const e=__T.EVENTS.find(x=>x.id==="c_shots");__T.present(e);o.pend=S.pending.choices.map(x=>x.text);
 __T.choose(3);o.calm=__T.trait("calm");o.temper=__T.trait("temper");o.mem=c.mem;o.log=S.log[S.log.length-1].e.slice(-1)[0];
 c.age=30;S.pending=null;const f=__T.EVENTS.find(x=>x.id==="a_flu_shot");o.fluOk=__T.eligible(f);
 const t=__T.EVENTS.find(x=>x.id==="a_temper_flare");o.tempOk=__T.eligible(t);c.traits.temper=80;o.tempOk2=__T.eligible(t);
 // age sanity: every kid-only event has no adult-only requirement
 o.badKid=__T.EVENTS.filter(x=>x.minAge<=6&&/job|boss|partner|car|license|rent/.test(x.text.toLowerCase())).map(x=>x.id);
 __T.push("me");return o});
console.log(JSON.stringify(r,null,1));await pg.waitForTimeout(500);
console.log("pers:",await pg.evaluate(()=>/Personality/.test(document.body.textContent)));
await pg.screenshot({path:P+"me_pers.png"});console.log(errs);await b.close()})();
