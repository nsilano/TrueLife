const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,push,renderMain,finSummary,ppl,mkPerson};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"fin.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"fin.html");await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
await pg.evaluate(()=>{const c=__T.C();c.age=40;c.money=173333856;c.invest=250000;__T.S().pending=null;
 c.job={titles:["Director"],level:0,salary:13154000,perf:80};const sp=__T.mkPerson("spouse",null,38,c.last,70);sp.income=33000;c.people.push(sp);__T.push("assets")});
await pg.waitForTimeout(400);await pg.click('[data-a="finopen"]');await pg.waitForTimeout(400);
console.log(await pg.evaluate(()=>document.querySelector("#mdl").textContent.replace(/\s+/g," ")));await pg.screenshot({path:P+"fin.png"});console.log(errs);await b.close()})();
