const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,renderMain,top};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"ad.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"ad.html");await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');await pg.waitForTimeout(150);
await pg.evaluate(()=>{const c=__T.C();c.age=30;c.money=100000;c.st.energy=100;__T.S().pending=null;__T.renderMain()});
await pg.evaluate(()=>{document.querySelector('[data-a="do"][data-x="adopt"]')?0:0});
const n=await pg.evaluate(()=>{const e=[...document.querySelectorAll('[data-a="do"]')].map(x=>x.dataset.x);return e.join(",")});console.log(n.slice(0,200));
await pg.evaluate(()=>{__T.ui.stack=[{id:"activities"}];__T.renderMain()});await pg.waitForTimeout(200);
const has=await pg.evaluate(()=>!!document.querySelector('[data-a="do"][data-x="adopt"]'));console.log("row",has);
if(has){await pg.click('[data-a="do"][data-x="adopt"]');await pg.waitForTimeout(300);await pg.screenshot({path:P+"adopt.png"});
 console.log(await pg.evaluate(()=>!!document.getElementById("adsel")));
 for(let k=0;k<8&&!(await pg.evaluate(()=>__T.C().people.some(p=>p.rel==="child")));k++){if(k>0){await pg.evaluate(()=>{__T.ui.modal=null;__T.S().pending=null;__T.C().yr.baby=false;__T.C().money=100000;__T.C().st.energy=100;__T.renderMain()});await pg.click('[data-a="do"][data-x="adopt"]');await pg.waitForTimeout(200)}await pg.click('[data-a="adoptgo"]');await pg.waitForTimeout(300)}
 console.log(await pg.evaluate(()=>__T.C().people.filter(p=>p.rel==="child").map(p=>p.first+" "+p.age)))}
console.log(errs);await b.close()})();
