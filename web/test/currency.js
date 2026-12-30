const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,renderMain,newLife,push,ageUp,money};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"cur.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:900}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"cur.html");await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');
const out={};
for(const k of["Japan","United Kingdom","Nigeria","United States","Canada"]){
 await pg.evaluate(k=>{__T.newLife("A","B","male",{country:k});const c=__T.C();c.age=30;c.money=50000;__T.S().pending=null;__T.ui.modal=null;__T.ui.stack=[];__T.renderMain()},k);await pg.waitForTimeout(250);
 out[k]=await pg.evaluate(()=>document.querySelector(".bank")?document.querySelector(".bank").innerText.replace(/\n/g," "):"?");}
console.log(out,errs);
await pg.evaluate(()=>{__T.newLife("A","B","male",{country:"Japan"});const c=__T.C();c.age=30;c.money=50000;__T.S().pending=null;__T.push("assets");});await pg.waitForTimeout(300);await pg.screenshot({path:P+"cur.png"});
await b.close()})()
