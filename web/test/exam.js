const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={S:()=>S,C,ui,runAct,out,buyListing,stock,STORES};"+h.slice(i);
const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"e.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"e.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
await pg.evaluate(()=>{const c=__T.C();c.age=30;c.money=1e9;c.license=false;c.st.energy=100;c.ed.diploma=true});
// boat purchase blocked
console.log("boat blocked:",await pg.evaluate(()=>{const sid="boat",L=__T.stock(sid)[0];return JSON.stringify(__T.buyListing(sid,L.id,"cash").m||"").slice(0,80)}));
await pg.evaluate(()=>{__T.out(__T.runAct("license"))});await pg.waitForTimeout(500);
await pg.screenshot({path:P+"s_exam.png"});
// answer correctly using hidden state
for(let k=0;k<3;k++){const a=await pg.evaluate(()=>__T.ui.exam.qs[__T.ui.exam.i].a);await pg.click(`#mdl [data-a="exans"][data-x="${a}"]`);await pg.waitForTimeout(150)}
console.log("driver:",await pg.evaluate(()=>__T.C().license),(await pg.textContent("#mdl")).slice(0,120));
await pg.evaluate(()=>{document.querySelector('#mdl [data-a="okmodal"]')&&0});
// fail path: pilot all wrong
await pg.evaluate(()=>{__T.ui.modal=null;__T.out(__T.runAct("pilot"))});
for(let k=0;k<4;k++){const a=await pg.evaluate(()=>{const e=__T.ui.exam;return (e.qs[e.i].a+1)%e.qs[e.i].o.length});await pg.click(`#mdl [data-a="exans"][data-x="${a}"]`);await pg.waitForTimeout(100)}
console.log("pilot:",await pg.evaluate(()=>!!__T.C().lic.pilot),(await pg.textContent("#mdl")).slice(0,100));
// boat license then buy
await pg.evaluate(()=>{__T.ui.modal=null;const c=__T.C();c.lic.boat=true;});
console.log("boat ok:",await pg.evaluate(()=>{const L=__T.stock("boat")[0];return __T.buyListing("boat",L.id,"cash").ok}));
console.log(errs);await b.close()})();
