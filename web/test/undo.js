// Turn back the clock: the prompt offers only years this life still has, really restores the chosen one, survives a reload, and fits small phones.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("fs");
(async()=>{const b=await chromium.launch();try{const dir=process.env.SHOT_DIR||"/tmp",path=dir+"/undo.html",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");
 fs.writeFileSync(path,h.slice(0,i)+";window.T={C,ui,H,renderMain,undoPack,undoUnpack,undoWrite,undoRead,S:()=>S};"+h.slice(i));const p=await b.newPage({viewport:{width:390,height:844}}),errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto("file://"+path);await p.click('[data-a="born"]');assert(await p.locator("#undo").isHidden());console.log("PASS no way back at birth");
 // Live to an age with no accidents, keeping a copy of every year as it was just before ageing up
 const live=n=>p.evaluate(n=>{const K=window.K||(window.K={});while(T.C().age<n){const s=T.S(),c=T.C();s.pending=null;s.pq=[];s.rent=null;s.fight=null;c.st.health=95;c.alive=true;c.prison=null;c.money=1000+c.age;K[c.age]=JSON.stringify(T.undoUnpack(T.undoPack(s)));T.H.age()}const s=T.S();s.pending=null;s.pq=[];s.rent=null;s.fight=null;T.C().alive=true;T.C().st.health=95;T.ui.modal=null;T.ui.mq=[];T.renderMain()},n);
 const rows=()=>p.$$eval("#mdl .ck",L=>L.map(e=>e.textContent.trim())),open=async()=>{await p.click("#undo");await p.waitForTimeout(700)};
 await live(4);await open();assert.deepEqual(await rows(),["1 year ago (Age 3)","3 years ago (Age 1)"]);
 await p.click("#mdl .pclose");assert(await p.locator("#modal").isHidden());assert.equal(await p.evaluate(()=>T.C().age),4);console.log("PASS young life gets only its own years, X changes nothing");
 await live(46);await open();assert.deepEqual(await rows(),["1 year ago (Age 45)","3 years ago (Age 43)","5 years ago (Age 41)","10 years ago (Age 36)","15 years ago (Age 31)","20 years ago (Age 26)"]);
 assert.equal(await p.locator('.ck[aria-checked="true"]').count(),1);await p.keyboard.press("Escape");assert(await p.locator("#modal").isHidden());
 await p.reload();await p.evaluate(()=>{const s=T.S();s.pending=null;s.pq=[];T.ui.modal=null;T.renderMain()});await open();assert.equal((await rows()).length,6);console.log("PASS six choices, still there after a reload");
 if(process.env.SHOT_DIR){await p.click('.ck[data-x="10"]');await p.screenshot({path:dir+"/clock_390.png"});await p.click('.ck[data-x="1"]')}
 for(const[w,hh]of[[320,520],[320,568],[375,667],[430,932]]){await p.setViewportSize({width:w,height:hh});await p.waitForTimeout(80);const bad=await p.evaluate(()=>{const m=document.getElementById("modal");return[...document.querySelectorAll("#mdl .pclose,#mdl .ck,#mdl .tgo,#mdl h2,#mdl .ck span")].filter(e=>{const r=e.getBoundingClientRect();return r.top<0||r.left<0||r.bottom>innerHeight+.5||r.right>innerWidth+.5}).length+(m.scrollHeight>m.clientHeight+1?100:0)});assert.equal(bad,0,w+"x"+hh);if(process.env.SHOT_DIR)await p.screenshot({path:`${dir}/clock_${w}x${hh}.png`})}
 await p.setViewportSize({width:390,height:844});console.log("PASS fits small phones");
 // Go back ten years: everything is as it was, and only older years stay on offer
 const kept=await p.evaluate(()=>{const e=T.ui.undoStack.find(e=>e.a===36);return T.undoUnpack(e)});assert.equal(kept.c.money,1036);
 await p.click('.ck[data-x="10"]');assert.equal(await p.locator('.ck[aria-checked="true"]').getAttribute("data-x"),"10");await p.click("#mdl .tgo");
 const now=await p.evaluate(()=>JSON.parse(JSON.stringify(T.S())));assert.equal(now.c.age,36);for(const k of["money","people","job","st","ed"])assert.deepEqual(now.c[k],kept.c[k],k);assert.deepEqual(now.log,kept.log);
 assert(await p.locator("#modal").isHidden());assert.equal(await p.$$eval("#log h3",L=>L.at(-1).textContent),"Age 36");await open();assert.deepEqual(await rows(),["1 year ago (Age 35)","3 years ago (Age 33)","5 years ago (Age 31)","10 years ago (Age 26)"]);await p.keyboard.press("Escape");
 await p.reload();assert.equal(await p.evaluate(()=>T.C().age),36);console.log("PASS life, story and older years restored and saved");
 // After death, from the headstone
 await p.evaluate(()=>{const s=T.S();s.pending=null;s.pq=[];T.C().alive=false;T.C().cause="old age";T.ui.modal=null;T.renderMain()});await p.click('#cover [data-a="undo"]');await p.waitForTimeout(700);assert.equal((await rows()).length,4);await p.click("#mdl .tgo");assert.deepEqual(await p.evaluate(()=>[T.C().alive,T.C().age]),[true,35]);console.log("PASS works from the headstone");
 // Saves from before this prompt held a plain list of whole states
 await p.evaluate(()=>{const L=T.ui.undoStack.slice(-3).map(e=>JSON.stringify(T.undoUnpack(e)));localStorage.setItem("truelife.undo.v3",JSON.stringify(L))});await p.reload();assert.deepEqual(await p.evaluate(()=>T.ui.undoStack.map(e=>e.a)),[32,33,34]);console.log("PASS older saves keep their years");
 // Full storage: the life is still saved, old years make room
 const full=await p.evaluate(()=>{const s=T.S(),old=s.log.length;s.pending=null;s.pq=[];let n=0;try{for(;;n++)localStorage.setItem("fill"+n,"x".repeat(20000))}catch(e){}T.C().st.health=95;s.log[0].e.push(["y".repeat(30000),""]);T.H.age();const k=JSON.parse(localStorage.getItem("truelife.save.v2"));for(let j=0;j<n;j++)localStorage.removeItem("fill"+j);return[k.c.age,T.C().age]});assert.equal(full[0],full[1]);console.log("PASS full storage never loses the life");
 assert.deepEqual(errs,[])}finally{await b.close()}})().catch(e=>{console.error("FAIL",e);process.exit(1)});
