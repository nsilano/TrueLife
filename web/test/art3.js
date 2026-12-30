const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,ui,push,renderMain,go:(t)=>{ui.tab=t}};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"art3.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:900},deviceScaleFactor:1.5}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"art3.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
await pg.evaluate(()=>{const c=__T.C();c.age=30;c.money=1e6;c.pending=null;c.license=true});
const shots=[["activities",null],["group","doctor"],["group","night"],["group","vacation"],["work",null],["education",null],["fields",null],["military",null],["assets",null],["group","mindbody"]];
let n=0;for(const[id,arg]of shots){await pg.evaluate(([id,arg])=>{__T.ui.stack.length=0;__T.push(id,arg)},[id,arg]);await pg.waitForTimeout(450);await pg.screenshot({path:P+`m${n++}.png`})}
console.log(errs);await b.close()})();
