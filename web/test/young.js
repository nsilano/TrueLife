const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,ui,push};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"young.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:900}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"young.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
await pg.evaluate(()=>{const c=__T.C();c.age=7;c.pending=null;__T.ui.tab="work";document.querySelector('[data-a="tab"][data-x="work"]')&&0});
await pg.evaluate(()=>{__T.ui.stack.length=0;__T.push("activities")});await pg.waitForTimeout(500);await pg.screenshot({path:P+"young.png"});
console.log(await pg.evaluate(()=>[...document.querySelectorAll("#pgbody .li")].map(e=>e.innerText.replace(/\n/g," | ")+(e.disabled?" [off]":"")).join("\n")));console.log(errs);await b.close()})();
