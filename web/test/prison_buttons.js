// Every one-tap row on the prison menu and in Mind & Body actually does something when tapped (regression: the "prison" handler went missing).
const {chromium}=require("playwright");const fs=require("fs"),os=require("os"),path=require("path");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,H,renderMain,push,sendToPrison};}"+h.slice(i+1);const P=process.env.SHOT_DIR||os.tmpdir();const F=path.join(P,"pb.html");fs.writeFileSync(F,h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:375,height:667}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
let bad=0;const ok=(n,c,x)=>{console.log((c?"PASS ":"FAIL ")+n+(c?"":" "+JSON.stringify(x)));if(!c)bad++};
await pg.goto("file://"+F);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');await pg.waitForTimeout(150);
const reset=()=>pg.evaluate(()=>{const c=__T.C();c.age=30;c.alive=true;c.fugitive=false;__T.S().pending=null;__T.ui.modal=null;__T.ui.out=null;c.yr.uses={};c.money=1e7;c.st.health=60;c.ed.diploma=false;
 if(!c.prison)__T.sendToPrison(8,"burglary");c.prison.respect=50;c.prison.behave=50;__T.ui.stack=[];__T.renderMain()});
const tap=async(page,k)=>{await reset();await pg.evaluate(p=>__T.push(p),page);await pg.waitForTimeout(150);
 const before=await pg.evaluate(()=>__T.S().log.reduce((s,y)=>s+y.e.length,0));
 const el=await pg.$(`[data-a="prison"][data-x="${k}"]`);if(!el)return{missing:true};await el.click();await pg.waitForTimeout(250);
 return await pg.evaluate(b=>({logged:__T.S().log.reduce((s,y)=>s+y.e.length,0)>b,modal:!!(__T.ui.modal||document.querySelector("#modal:not([hidden])")),fight:!!__T.S().fight,resp:__T.C().prison&&__T.C().prison.respect,txt:(document.getElementById("mdl")||{}).innerText||""}),before)};
for(const k of ["appeal","bribe","cry","escape","infirmary","behave"]){const r=await tap("activities",k);ok(`Prison › ${k} responds when tapped`,!r.missing&&(r.logged||r.modal),r);if(k==="cry")ok("crying costs a lot of respect",r.resp!=null&&r.resp<=38,r.resp)}
for(const k of ["yard","library","meditate","ged"]){const r=await tap("pmind",k);ok(`Mind & Body › ${k} responds when tapped`,!r.missing&&(r.logged||r.modal),r)}
// Turn yourself in (fugitive)
const sur=await pg.evaluate(()=>{const c=__T.C();c.prison=null;c.fugitive=true;c.esc={left:3,crime:"burglary"};__T.S().pending=null;__T.ui.modal=null;__T.ui.stack=[];__T.renderMain();__T.push("crime");return !!document.querySelector('[data-a="surrender"]')});
if(sur){await pg.click('[data-a="surrender"]');await pg.waitForTimeout(200)}ok("Turn yourself in works",sur&&await pg.evaluate(()=>!!__T.C().prison&&!__T.C().fugitive));
console.log("errors",errs);await b.close();process.exit(bad||errs.length?1:0)})();
