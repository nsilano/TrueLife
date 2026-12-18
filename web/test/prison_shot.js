// The prison menu: sentence popup, activities, pages (gangs, letters, mind & body, jobs, yard, inmate) and the riot prompt (the snake mini-game is parked until character portraits).
const {chromium}=require("playwright");const fs=require("fs"),os=require("os"),path=require("path");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,H,renderMain,push,sendToPrison,ageUp,resolveRiot,riotPrompt,inmates,inmateName,prisonAct,joinGang,prisonJob};}"+h.slice(i+1);const P=process.env.SHOT_DIR||os.tmpdir();const F=path.join(P,"pr.html");fs.writeFileSync(F,h);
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
// yard names: First "Nick" Last
const nm=await pg.evaluate(()=>{__T.ui.stack=[];__T.ui.modal=null;__T.push("pyard");return{rows:[...document.querySelectorAll("#pgbody .li .t,#pgbody .li b")].map(x=>x.textContent).slice(0,3),txt:document.getElementById("pgbody").innerText}});
ok("yard shows real names with nicknames in quotes",/^[^"\n]+ "[^"]+" [^"\n]+$/m.test(nm.txt),nm.txt.slice(0,200));await pg.waitForTimeout(500);await pg.screenshot({path:path.join(P,"p_yard_names.png")});
// riot prompt
await pg.evaluate(()=>{__T.ui.stack=[];__T.ui.modal=null;__T.C().yr.uses={};__T.renderMain();__T.push("activities")});await pg.waitForTimeout(300);
await pg.click('[data-a="riot"]');await pg.waitForTimeout(350);
const rp=await pg.evaluate(()=>{const el=document.getElementById("mdl"),r=el.getBoundingClientRect();return{kind:__T.S().pending&&__T.S().pending.kind,opts:[...el.querySelectorAll(".opt")].map(b=>b.textContent),sh:el.scrollHeight,chh:el.clientHeight,bot:r.bottom,vh:innerHeight}});
ok("riot opens a prompt with 3 ways + Never mind, no scrolling",rp.kind==="riot"&&rp.opts.length===4&&rp.opts[3]==="Never mind"&&rp.sh<=rp.chh+1&&rp.bot<=rp.vh,rp);
await pg.screenshot({path:path.join(P,"p_riot.png")});
await pg.evaluate(()=>{__T.C().prison.respect=100;__T.inmates().forEach(m=>m.close=60)});
await pg.click('.opt[data-x="2"]');await pg.waitForTimeout(400);
const rr=await pg.evaluate(()=>({modal:__T.ui.modal&&{t:__T.ui.modal.title,k:__T.ui.modal.kicker,rows:__T.ui.modal.rows}}));
ok("a full riot breaks out with a result popup",rr.modal&&/Riot!/.test(rr.modal.t)&&rr.modal.k==="Riot"&&rr.modal.rows.some(r=>r[0]==="Injured"),rr);await pg.screenshot({path:path.join(P,"p_riot_result.png")});
const st=await pg.evaluate(()=>{let esc=0,ext=0,dead=0,fizz=0;for(let i=0;i<300;i++){const c=__T.C();c.fugitive=false;if(!c.prison)__T.sendToPrison(10,"murder");const pr=c.prison;
  const k=i%3,low=i%4===0;pr.respect=low?0:100;__T.inmates().forEach(m=>m.close=low?0:60);c.yr.uses={};const before=pr.total,ids=__T.inmates().map(m=>m.id).join();
  __T.resolveRiot({},k);if(!c.prison){esc++;continue}if(c.prison.total>before)ext++;if(__T.inmates().map(m=>m.id).join()!==ids)dead++;if(low)fizz++}return{esc,ext,dead,fizz}});
ok("riots extend sentences, sometimes kill inmates (replaced by new arrivals), rarely let you escape",st.ext>150&&st.dead>20&&st.esc>2&&st.esc<50,st);
const nv=await pg.evaluate(()=>{const c=__T.C();c.fugitive=false;if(!c.prison)__T.sendToPrison(5,"theft");c.yr.uses={};const t=c.prison.total;__T.resolveRiot({},3);return c.prison.total===t&&!(c.yr.uses||{}).riot});ok("Never mind changes nothing",nv);
const once=await pg.evaluate(()=>{const c=__T.C();c.yr.uses={};__T.resolveRiot({},0);return __T.riotPrompt().ok});ok("one riot a year",!once);
console.log("errors",errs);await b.close();process.exit(bad||errs.length?1:0)})();
