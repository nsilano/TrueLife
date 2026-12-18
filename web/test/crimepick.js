// Crimes open a popup with dropdowns before anything happens: a target (victim, item, car, bank...) and, for some crimes,
// a weapon, disguise, getaway or method. It fits a 375x667 phone. Money follows the target; some targets fight back.
const {chromium}=require("playwright");const fs=require("fs"),os=require("os"),path=require("path");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,H,renderMain,push,crime,crimeForm,crimeCommit,CRIME_VICTIMS,CRIME_FORMS,murderGroups,person,mkPerson};}"+h.slice(i+1);const P=process.env.SHOT_DIR||os.tmpdir();const F=path.join(P,"cp.html");fs.writeFileSync(F,h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:375,height:667}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
let bad=0;const ok=(n,c,x)=>{console.log((c?"PASS ":"FAIL ")+n+(c?"":" "+JSON.stringify(x)));if(!c)bad++};
await pg.goto("file://"+F);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');await pg.waitForTimeout(150);
await pg.evaluate(()=>{const c=__T.C();c.age=25;c.money=0;__T.S().pending=null;__T.push("crime")});await pg.waitForTimeout(500);
for(const id of Object.keys(await pg.evaluate(()=>__T.CRIME_FORMS))){
 await pg.evaluate(()=>{__T.S().pending=null;__T.ui.modal=null;__T.ui.cf=null;__T.renderMain()});
 const lc=await pg.evaluate(()=>__T.S().log.at(-1).e.length);
 await pg.click(`[data-a="crime"][data-x="${id}"]`);await pg.waitForTimeout(400);
 const m=await pg.evaluate(()=>{const el=document.getElementById("mdl"),r=el.getBoundingClientRect(),f=__T.ui.cf;return{cf:!!f,nT:f&&f.T.length,dd:el.querySelectorAll(".dd").length,ex:f&&f.extra.length,sh:el.scrollHeight,chh:el.clientHeight,top:r.top,bot:r.bottom,vh:innerHeight,btn:[...el.querySelectorAll(".opt")].map(o=>o.innerText)}});
 ok(`${id}: popup with ${m.dd} dropdown(s) fits, nothing happened yet`,m.cf&&m.nT>=1&&m.dd===1+m.ex&&m.sh<=m.chh+1&&m.top>=0&&m.bot<=m.vh&&m.btn.length===2&&(await pg.evaluate(()=>__T.S().log.at(-1).e.length))===lc,m);
 if(["bank","murder","cartheft","shoplift","burglary"].includes(id)){await pg.click('#mdl .ddb >> nth=0');await pg.waitForTimeout(350);await pg.screenshot({path:path.join(P,`cf_${id}.png`)});await pg.click('#mdl .ddb >> nth=0');await pg.waitForTimeout(150)}
 await pg.click('#mdl .opt.nm');await pg.waitForTimeout(200);
 const nm=await pg.evaluate(()=>({cf:__T.ui.cf,n:__T.S().log.at(-1).e.length}));ok(`${id}: Never mind does nothing`,!nm.cf&&nm.n===lc,nm);}
// pick the 3rd target and a weapon in the bank popup, then rob it
await pg.click('[data-a="crime"][data-x="bank"]');await pg.waitForTimeout(300);
await pg.click('#mdl .ddb >> nth=0');await pg.waitForTimeout(150);await pg.click('#mdl .ddl:not([hidden]) .ddo >> nth=2');await pg.waitForTimeout(150);
const lbl=await pg.evaluate(()=>__T.ui.cf.T[2]);await pg.click('#mdl [data-a="cfgo"]');await pg.waitForTimeout(400);
const res=await pg.evaluate(()=>__T.S().log.at(-1).e.map(e=>e[0]).join(" / "));
ok("the picked bank shows up in the result",res.toLowerCase().includes(lbl.n.toLowerCase().slice(4,14)),{lbl:lbl.n,res});
// money follows the target
const money=await pg.evaluate(()=>{const c=__T.C(),V=__T.CRIME_VICTIMS.burglary,out={};for(const n of["a junkie's flat","a tech CEO's mansion"]){const v=V.find(x=>x.n===n);let tot=0,k=0;
  for(let i=0;i<300;i++){c.money=0;c.record=0;__T.S().pending=null;const r=__T.crime("burglary",v);if(/got away with/.test(r.m)||/nothing worth/.test(r.m)){tot+=c.money;k++}}out[n]=k?tot/k:-1}return out});
ok("robbing a junkie pays almost nothing, a CEO pays a lot",money["a junkie's flat"]<=60&&money["a tech CEO's mansion"]>=20000,money);
const rich=await pg.evaluate(()=>{let r=0;for(let i=0;i<400;i++)if(__T.crimeForm("burglary").T.some(v=>v.rich))r++;return r/400});ok("a rich target shows up about a third of the time",rich>.25&&rich<.5,rich);
const fight=await pg.evaluate(()=>{const c=__T.C(),v=__T.CRIME_VICTIMS.burglary.find(x=>x.fight>=.45);let f=0;for(let i=0;i<200;i++){c.st.health=90;__T.S().pending=null;const r=__T.crime("burglary",v);if(/caught you and hit you/.test(r.m)){f++;if(c.st.health>=90)return-1}}return f});
ok("a bodybuilder sometimes fights back and hurts you",fight>40,fight);
const wpn=await pg.evaluate(()=>{const c=__T.C();let a=0,b=0;for(let i=0;i<300;i++){c.record=0;__T.S().pending=null;const f=__T.crimeForm("bank");c.money=0;let r=__T.crimeCommit(f,0,{weapon:0,disguise:0,getaway:0});if(__T.S().pending)a++;__T.S().pending=null;c.money=0;r=__T.crimeCommit(f,0,{weapon:5,disguise:5,getaway:5});if(__T.S().pending)b++;__T.S().pending=null}return{noDisguise:a/300,goodGear:b/300}});
ok("a disguise and getaway make you less likely to get caught",wpn.noDisguise>wpn.goodGear+.15,wpn);
// murder: the popup lists family and strangers, plus a method
await pg.evaluate(()=>{__T.S().pending=null;__T.ui.modal=null;__T.ui.cf=null;__T.renderMain()});
await pg.click('[data-a="crime"][data-x="murder"]');await pg.waitForTimeout(300);
const mf=await pg.evaluate(()=>({T:__T.ui.cf.T.map(t=>t.label),ex:__T.ui.cf.extra.map(x=>x.key)}));
ok("murder: pick a family member or a stranger, and a method",mf.T.some(t=>/\((Father|Mother)\)/.test(t))&&mf.T.length>=4&&mf.ex[0]==="method",mf);
const di=mf.T.findIndex(t=>/\(Father\)/.test(t));await pg.click('#mdl .ddb >> nth=0');await pg.waitForTimeout(150);await pg.click(`#mdl .ddl:not([hidden]) .ddo >> nth=${di}`);await pg.waitForTimeout(150);
const dad=await pg.evaluate(i=>__T.ui.cf.T[i].id,di);await pg.click('#mdl [data-a="cfgo"]');await pg.waitForTimeout(400);
const after=await pg.evaluate(id=>{const p=__T.person(id);return{alive:p.alive,pend:__T.S().pending&&__T.S().pending.kind,log:__T.S().log.at(-1).e.map(e=>e[0]).slice(-3).join(" / ")}},dad);
ok("murdering your father: the result names him",/your father/.test(after.log),after);
const kill=await pg.evaluate(()=>{let dead=0,n=0;const c=__T.C();for(let i=0;i<300;i++){const p=__T.mkPerson("friend",null,30,null,50);c.people.push(p);__T.S().pending=null;c.record=0;
 const f=__T.crimeForm("murder"),ti=f.T.findIndex(t=>t.id===p.id);__T.crimeCommit(f,ti,{method:7});n++;if(!p.alive)dead++;__T.S().pending=null}return dead/n});
ok("a murder usually kills the victim",kill>.55,kill);
console.log("errors",errs);await b.close();process.exit(bad||errs.length?1:0)})();
