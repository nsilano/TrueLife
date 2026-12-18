// The prison menu: sentence popup, activities, pages (gangs, letters, mind & body, jobs, yard, inmate) and the riot mini-game.
const {chromium}=require("playwright");const fs=require("fs"),os=require("os"),path=require("path");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,H,renderMain,push,sendToPrison,ageUp,riotEnd,inmates,prisonAct,joinGang,prisonJob};}"+h.slice(i+1);const P=process.env.SHOT_DIR||os.tmpdir();const F=path.join(P,"pr.html");fs.writeFileSync(F,h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:375,height:667}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
let bad=0;const ok=(n,c,x)=>{console.log((c?"PASS ":"FAIL ")+n+(c?"":" "+JSON.stringify(x)));if(!c)bad++};
await pg.goto("file://"+F);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');await pg.waitForTimeout(150);
await pg.evaluate(()=>{const c=__T.C();c.age=30;c.money=500000;__T.S().pending=null;__T.sendToPrison(12,"murder");__T.ui.modal=null;__T.renderMain();__T.push("activities")});await pg.waitForTimeout(500);
const t=await pg.evaluate(()=>document.getElementById("page").innerText);
for(const w of["Sentence","Appeal","Bribe a guard","Cry","Escape","Gangs","Infirmary","Letter","Mind & Body","Prison Jobs","Prison Yard","Riot"])ok(`menu has ${w}`,t.includes(w),t.slice(0,300));
await pg.screenshot({path:path.join(P,"p_menu.png")});
await pg.click('[data-a="psent"]');await pg.waitForTimeout(350);
const sm=await pg.evaluate(()=>document.getElementById("mdl").innerText);ok("sentence popup shows prison, security, behavior and respect",/Maximum|Medium/.test(sm)&&/Behavior/.test(sm)&&/Respect/.test(sm),sm);
await pg.screenshot({path:path.join(P,"p_sentence.png")});await pg.click('[data-a="okmodal"]');await pg.waitForTimeout(200);
for(const [pgid,want] of [["pgangs","Iron Saints"],["pletter","Mother"],["pmind","Meditate"],["pjobs","Laundry"],["pyard","Relationship"]]){
 await pg.evaluate(id=>{__T.ui.stack=[];__T.push("activities");__T.push(id)},pgid);await pg.waitForTimeout(300);const tx=await pg.evaluate(()=>document.getElementById("page").innerText);ok(`${pgid} page`,tx.includes(want),tx.slice(0,200));
 if(pgid==="pyard")await pg.screenshot({path:path.join(P,"p_yard.png")})}
const iid=await pg.evaluate(()=>__T.inmates()[0].id);await pg.evaluate(id=>{__T.H.go("inmate|"+id)},iid);await pg.waitForTimeout(300);
await pg.click(`[data-a="inm"][data-x="${iid}|talk"]`);await pg.waitForTimeout(300);
const cl=await pg.evaluate(id=>__T.inmates().find(m=>m.id===id).close,iid);ok("talking to an inmate raises the relationship",cl>0,cl);
// jobs pay each year
await pg.evaluate(()=>{__T.ui.modal=null;const c=__T.C();c.prison.behave=60;__T.prisonJob(0)});const m0=await pg.evaluate(()=>__T.C().money);
await pg.evaluate(()=>{__T.S().pending=null;__T.ageUp();__T.S().pending=null});const m1=await pg.evaluate(()=>({m:__T.C().money,log:__T.S().log.at(-1).e.map(e=>e[0]).join(" / ")}));ok("a prison job pays at age-up",/working in the prison laundry/.test(m1.log),m1);
// gang needs respect
const g=await pg.evaluate(()=>{const pr=__T.C().prison;pr.respect=10;const a=__T.joinGang(2).ok;pr.respect=70;const b=__T.joinGang(0).ok;return{a,b,gang:pr.gang}});ok("gangs need respect",!g.a&&g.b&&g.gang===0,g);
// riot game
await pg.evaluate(()=>{__T.ui.stack=[];__T.ui.modal=null;__T.renderMain();__T.push("activities")});await pg.waitForTimeout(300);
await pg.click('[data-a="riot"]');await pg.waitForTimeout(350);
const rb=await pg.evaluate(()=>{const el=document.getElementById("mdl"),r=el.getBoundingClientRect();return{cells:el.querySelectorAll(".rboard i").length,sh:el.scrollHeight,chh:el.clientHeight,top:r.top,bot:r.bottom,vh:innerHeight}});
ok("riot board shows and fits",rb.cells===121&&rb.sh<=rb.chh+1&&rb.top>=0&&rb.bot<=rb.vh,rb);await pg.screenshot({path:path.join(P,"p_riot.png")});
await pg.click('[data-a="rdir"][data-x="u"]');await pg.waitForTimeout(3500);
const rr=await pg.evaluate(()=>({riot:!!__T.ui.riot,modal:__T.ui.modal&&__T.ui.modal.title}));ok("running into the wall ends the riot with a result",!rr.riot&&/Sound the Alarm|Riot!/.test(rr.modal||""),rr);
const rw=await pg.evaluate(()=>{let esc=0;for(let i=0;i<200;i++){const c=__T.C();if(!c.prison){c.fugitive=false;__T.sendToPrison(10,"murder")}const r=__T.riotEnd(10,true);if(!__T.C().prison)esc++}return esc/200});ok("a full riot sometimes lets you escape",rw>.15&&rw<.45,rw);
console.log("errors",errs);await b.close();process.exit(bad||errs.length?1:0)})();
