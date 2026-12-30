const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,NOTICES,jobTitle,renderMain};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"pm.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"pm.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
await pg.evaluate(()=>{const c=__T.C();c.age=29;c.job={id:"x",titles:["Analyst","Senior Analyst","Lead"],partTime:false,level:0,salary:60000,perf:99,yal:5,promo:1,mult:1.3,emp:"Acme Corp",asked:false};__T.S().pending=null;__T.renderMain()});
let seen=false;for(let n=0;n<6&&!seen;n++){await pg.evaluate(()=>{const c=__T.C();__T.S().pending=null;__T.S().pq=[];__T.ui.modal=null;__T.ui.mq=[];c.alive=true;c.st.health=90;c.prison=null;if(c.job){c.job.perf=99;c.job.yal=5}__T.renderMain()});await pg.click('[data-a="age"]');await pg.waitForTimeout(500);seen=await pg.evaluate(()=>!!(__T.ui.modal&&__T.ui.modal.kicker==="Promotion"))}
console.log("promo modal",seen);await pg.screenshot({path:P+"pm.png"});console.log(errs);await b.close()})();
