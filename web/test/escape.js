const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,sendToPrison,prisonAct,surrender,ageUp};}"+h.slice(i+1);const P=(process.env.SHOT_DIR||require("os").tmpdir())+"/";fs.writeFileSync(P+"es.html",h);
const b=await chromium.launch(),pg=await b.newPage(),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"es.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
const r=await pg.evaluate(()=>{const T=__T,c=T.C(),o={};c.age=30;T.S().pending=null;T.sendToPrison(8,"burglary");
 o.attempts=[];for(let k=0;k<5&&c.prison;k++)o.attempts.push(T.prisonAct("escape").m.slice(0,40));
 o.left=c.prison&&c.prison.left;
 // force an escape, then surrender: should resume remaining + extra
 if(!c.prison){c.fugitive=false;T.sendToPrison(8,"burglary")}c.prison.left=6;c.prison.total=8;c.esc={left:6,crime:"burglary"};c.prison=null;c.fugitive=true;
 const m=T.surrender();o.surrender=m.m;o.prison=c.prison&&{left:c.prison.left,crime:c.prison.crime};return o});
console.log(JSON.stringify(r,null,1),errs);await b.close()})();
