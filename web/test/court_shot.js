// The court prompt (charge, severity, plea deal and 4 options) fits on a 375x667 phone without scrolling; the verdict popup has a court title.
const {chromium}=require("playwright");const fs=require("fs"),os=require("os"),path=require("path");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,H,renderMain,startTrial,CRIMES};}"+h.slice(i+1);const P=process.env.SHOT_DIR||os.tmpdir();const F=path.join(P,"ct.html");fs.writeFileSync(F,h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:375,height:667}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
let bad=0;const ok=(n,c,x)=>{console.log((c?"PASS ":"FAIL ")+n+(c?"":" "+JSON.stringify(x)));if(!c)bad++};
await pg.goto("file://"+F);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');await pg.waitForTimeout(150);
for(const [id,age] of [["murder",30],["shoplift",30],["burglary",15],["hitman",40]]){
 await pg.evaluate(([id,age])=>{const c=__T.C();c.age=age;c.money=1e6;c.prison=null;__T.S().pending=null;const K=__T.CRIMES.find(x=>x.id===id);__T.startTrial(K.charge,K.years,`You tried to commit ${K.charge} and got arrested.`);__T.ui.modal=null;__T.renderMain()},[id,age]);await pg.waitForTimeout(400);
 const m=await pg.evaluate(()=>{const el=document.getElementById("mdl");const r=el.getBoundingClientRect();return{sh:el.scrollHeight,chh:el.clientHeight,top:r.top,bot:r.bottom,vh:innerHeight,n:el.querySelectorAll(".opt").length}});
 ok(`${id} (age ${age}) court prompt fits`,m.sh<=m.chh+1&&m.top>=0&&m.bot<=m.vh&&m.n===4,m);
 if(id==="murder")await pg.screenshot({path:path.join(P,"court.png")});}
await pg.click('#mdl .opt >> nth=3');await pg.waitForTimeout(400);
const v=await pg.evaluate(()=>__T.ui.modal&&{k:__T.ui.modal.kicker,t:__T.ui.modal.title});ok("verdict popup",v&&v.k==="Court"&&/Guilty|Dismissed|Plea/.test(v.t),v);
await pg.screenshot({path:path.join(P,"verdict.png")});
console.log("errors",errs);await b.close();process.exit(bad||errs.length?1:0)})();
