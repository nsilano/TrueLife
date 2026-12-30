// Arrest → lawyer → plea → verdict. Each prompt fits a 375x667 phone; the verdict names the prison and its security.
const {chromium}=require("playwright");const fs=require("fs"),os=require("os"),path=require("path");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,H,renderMain,startTrial,CRIMES};}"+h.slice(i+1);const P=process.env.SHOT_DIR||os.tmpdir();const F=path.join(P,"js.html");fs.writeFileSync(F,h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:375,height:667}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
let bad=0;const ok=(n,c,x)=>{console.log((c?"PASS ":"FAIL ")+n+(c?"":" "+JSON.stringify(x)));if(!c)bad++};
await pg.goto("file://"+F);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');await pg.waitForTimeout(150);
const fit=async n=>{const m=await pg.evaluate(()=>{const el=document.getElementById("mdl"),r=el.getBoundingClientRect(),p=__T.S().pending;return{k:p&&p.kind,sh:el.scrollHeight,chh:el.clientHeight,top:r.top,bot:r.bottom,vh:innerHeight,n:el.querySelectorAll(".opt").length,t:el.innerText.slice(0,160)}});ok(n+" fits",m.sh<=m.chh+1&&m.top>=0&&m.bot<=m.vh,m);return m};
for(const [id,age] of [["murder",30],["shoplift",30],["burglary",15]]){
 await pg.evaluate(([id,age])=>{const c=__T.C();c.age=age;c.money=1e6;c.prison=null;c.fugitive=false;__T.S().pending=null;const K=__T.CRIMES.find(x=>x.id===id);__T.startTrial(K.charge,K.years,`You tried to commit ${K.charge} and got arrested.`);__T.ui.modal=null;__T.renderMain()},[id,age]);await pg.waitForTimeout(350);
 const a=await fit(`${id}: police`);ok(`${id}: police has 4 choices`,a.k==="arrest"&&a.n===4,a);if(id==="murder")await pg.screenshot({path:path.join(P,"j_arrest.png")});
 await pg.click('#mdl .opt >> nth=0');await pg.waitForTimeout(350);
 const l=await fit(`${id}: lawyer`);ok(`${id}: lawyer prompt with 3 choices`,l.k==="lawyer"&&l.n===3,l);if(id==="murder")await pg.screenshot({path:path.join(P,"j_lawyer.png")});
 await pg.click('#mdl .opt >> nth=1');await pg.waitForTimeout(350);
 const pl=await fit(`${id}: plea`);ok(`${id}: plea prompt`,pl.k==="plea"&&pl.n===3,pl);if(id==="murder")await pg.screenshot({path:path.join(P,"j_plea.png")});
 await pg.click('#mdl .opt >> nth=0');await pg.waitForTimeout(400);
 const v=await pg.evaluate(()=>({m:__T.ui.modal&&{k:__T.ui.modal.kicker,t:__T.ui.modal.title,rows:__T.ui.modal.rows},pr:__T.C().prison}));
 ok(`${id}: verdict popup`,v.m&&v.m.k==="Justice"&&/Guilty/.test(v.m.t),v.m);
 if(id==="murder"){ok("murder verdict names the prison",v.pr&&v.m.rows&&v.m.rows.some(r=>r[0]==="Prison"&&r[1]===v.pr.name)&&["medium","maximum"].includes(v.pr.sec),v);await pg.screenshot({path:path.join(P,"j_verdict.png")})}
 await pg.evaluate(()=>{__T.ui.modal=null;__T.renderMain()})}
// running: either you get away (fugitive) or "Add That to the Charges"
let got={};for(let k=0;k<40&&Object.keys(got).length<2;k++){const r=await pg.evaluate(()=>{const c=__T.C();c.age=30;c.prison=null;c.fugitive=false;c.esc=null;__T.S().pending=null;__T.startTrial("burglary",[1,4],"You got arrested.");__T.ui.modal=null;__T.renderMain();__T.H.choose("3");return{t:__T.ui.modal&&__T.ui.modal.title,p:__T.S().pending&&__T.S().pending.kind,f:__T.C().fugitive,ch:__T.S().case&&__T.S().case.charges}});
 if(r.t==="You Got Away!")got.away=r.f;if(r.t==="Add That to the Charges")got.caught=r.p==="lawyer"&&r.ch.includes("evading arrest");}
ok("running: sometimes you get away as a fugitive",got.away===true,got);ok("running: sometimes they add evading arrest",got.caught===true,got);
console.log("errors",errs);await b.close();process.exit(bad||errs.length?1:0)})();
