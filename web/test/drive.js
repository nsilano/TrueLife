const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={S:()=>S,C,ui,ageUp,choose,driveAge,runAct,H,renderMain};"+h.slice(i);
const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"dr.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"dr.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
const r=await pg.evaluate(()=>{const T=__T,c=T.C(),o=[];
 for(const [ct,age] of [["United Kingdom",17],["Germany",18],["United States",16]]){c.country=ct;c.license=false;c.drvAsked=false;c.age=age-1;c.alive=true;c.prison=null;T.S().pending=null;
  let seen=null;for(let k=0;k<1;k++){T.ageUp();seen=T.S().pending&&T.S().pending.kind}
  o.push([ct,T.driveAge(),c.age,seen]);}
 return o});
console.log(JSON.stringify(r));
// UI: prompt then take test
await pg.evaluate(()=>{const c=__T.C();c.country="United Kingdom";c.license=false;c.drvAsked=false;c.age=16;__T.S().pending=null;__T.ageUp();__T.renderMain()});await pg.waitForTimeout(300);
await pg.screenshot({path:P+"dr_1.png"});
await pg.click('#modal [data-a="choose"][data-x="0"]');await pg.waitForTimeout(300);await pg.screenshot({path:P+"dr_2.png"});
console.log("exam",await pg.evaluate(()=>!!__T.ui.exam),errs);await b.close()})();
