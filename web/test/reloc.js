const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,ui,push,renderMain};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"rl.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"rl.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(300);
await pg.evaluate(()=>{const c=__T.C();c.age=30;c.money=50000;__T.push("activities")});await pg.waitForTimeout(600);
await pg.click('[data-a="emiopen"]');await pg.waitForTimeout(500);await pg.screenshot({path:P+"rl.png"});await pg.evaluate(()=>{__T.ui.emi=null;__T.renderMain()});await pg.click('[data-a="reloopen"]');await pg.waitForTimeout(300);
const before=await pg.evaluate(()=>__T.C().city);await pg.click('[data-a="relogo"]');await pg.waitForTimeout(400);
console.log(before,"->",await pg.evaluate(()=>__T.C().city),errs);await b.close()})();
