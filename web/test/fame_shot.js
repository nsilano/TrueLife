// Every fame event prompt fits on a 375x667 phone without scrolling.
const {chromium}=require("playwright");const fs=require("fs"),os=require("os"),path=require("path");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,H,renderMain,present,EVENTS,mkPerson};}"+h.slice(i+1);const P=process.env.SHOT_DIR||os.tmpdir();const F=path.join(P,"fm.html");fs.writeFileSync(F,h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:375,height:667}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+F);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');await pg.waitForTimeout(150);
const ids=await pg.evaluate(()=>{const c=__T.C();c.age=30;c.money=1e6;c.fameDev=90;c.people.push(__T.mkPerson("partner","female",28,null,60));return __T.EVENTS.filter(e=>e.cat==="Fame"&&e.choices).map(e=>e.id)});
let bad=0;
for(const id of ids){await pg.evaluate(id=>{__T.S().pending=null;__T.present(__T.EVENTS.find(e=>e.id===id));__T.renderMain()},id);await pg.waitForTimeout(60);
 const m=await pg.evaluate(()=>{const el=document.querySelector("#modal .mdl")||document.getElementById("mdl");const r=el.getBoundingClientRect();return{sh:el.scrollHeight,chh:el.clientHeight,top:r.top,bot:r.bottom,vh:innerHeight}});
 const fits=m.sh<=m.chh+1&&m.top>=0&&m.bot<=m.vh;if(!fits){bad++;console.log("FAIL",id,JSON.stringify(m))}
 if(id==="f_tabloid")await pg.screenshot({path:path.join(P,"fame_tabloid.png")});}
console.log(bad?"FAIL":"PASS",`${ids.length} fame prompts fit without scrolling`);console.log("errors",errs);await b.close();process.exit(bad||errs.length?1:0)})();
