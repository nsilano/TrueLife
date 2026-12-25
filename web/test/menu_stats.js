// Everything done inside a menu is saved up: the main stat bars and their +/- move once, by the total, when the player leaves.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("fs");
(async()=>{const b=await chromium.launch();try{const dir=process.env.SHOT_DIR||"/tmp",path=dir+"/menu_stats.html",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");
 fs.writeFileSync(path,h.slice(0,i)+";window.T={C,ui,H,R,act,out,add,renderMain,S:()=>S};"+h.slice(i));const p=await b.newPage({viewport:{width:375,height:667}}),errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto("file://"+path);await p.click('[data-a="born"]');
 const calm=()=>p.evaluate(()=>{const c=T.C();c.age=30;T.S().pending=null;T.S().pq=[];T.ui.mq=[];T.ui.modal=null;T.ui.stack=[];Object.assign(c.st,{health:60,mood:40,smarts:50,charm:50});T.renderMain()});
 const row=n=>p.evaluate(n=>{const r=document.querySelectorAll("#stats .sr")[n];return{n:+r.querySelector(":scope>b:not(.delta)").textContent,w:Math.round(parseFloat(getComputedStyle(r.querySelector("i")).width)/r.querySelector(".bar").clientWidth*100),d:r.querySelector(".delta")?.textContent.replace("\u2212","-")||""}},n);
 const act=(k,n)=>p.evaluate(([k,n])=>T.out(T.act(0,()=>{T.add(k,n);return T.R("You did something.")})),[k,n]);
 const ok=()=>p.click('#mdl [data-a="okmodal"]'),open=x=>p.click(`nav [data-x="${x}"]`),close=()=>p.click("#pgb");
 const start=async()=>{await calm();await p.waitForTimeout(1600)};
 // Three things, a page deeper, then out: nothing moves until the last page closes
 await start();await open("activities");await act("mood",10);
 assert.equal(await p.evaluate(()=>[...document.querySelectorAll("#mdl .mb i")].reduce((n,u)=>n+u.getAnimations().length,0)),0);assert.match(await p.textContent("#mdl .mb .up"),/\+10/);
 await ok();await act("mood",15);await ok();await p.evaluate(()=>T.H.go("crime"));await act("mood",-5);await ok();await act("health",-20);await ok();await p.waitForTimeout(1500);
 let m=await row(1);assert.deepEqual([m.n,m.w],[40,40]);await close();await p.waitForTimeout(1500);m=await row(1);assert.deepEqual([m.n,m.w],[40,40]);console.log("PASS bars wait for the last page");
 await close();await p.waitForTimeout(600);m=await row(1);assert(m.w>40&&m.w<=60,"mid "+JSON.stringify(m));await p.waitForTimeout(1500);
 assert.deepEqual(await row(1),{n:60,w:60,d:"+20"});assert.deepEqual(await row(0),{n:40,w:40,d:"-20"});console.log("PASS leaving shows the total once");
 // Looking around keeps the numbers; doing things that cancel out clears them
 await open("assets");await close();await p.waitForTimeout(300);assert.equal((await row(1)).d,"+20");
 await open("activities");await act("mood",5);await ok();await act("mood",-5);await ok();await close();await p.waitForTimeout(1500);assert.deepEqual(await row(1),{n:60,w:60,d:""});assert.equal((await row(0)).d,"");console.log("PASS no net change shows nothing");
 // Every tab holds, also when the action closes the menu itself, and when the name changes on the way
 for(const x of["work","people","assets"]){await start();await open(x);await act("mood",7);await ok();await p.evaluate(()=>{T.C().last+="x"});await act("mood",7);await ok();await p.waitForTimeout(900);assert.equal((await row(1)).w,40,x);await close();await p.waitForTimeout(1800);assert.deepEqual(await row(1),{n:54,w:54,d:"+14"},x)}
 await start();await open("activities");await act("mood",10);await ok();await p.evaluate(()=>{T.ui.stack=[]});await act("mood",10);assert((await p.evaluate(()=>[...document.querySelectorAll("#mdl .mb i")].reduce((n,u)=>n+u.getAnimations().length,0)))>0);
 await p.waitForTimeout(1300);assert.equal((await row(1)).w,40);await ok();await p.waitForTimeout(1800);assert.deepEqual(await row(1),{n:60,w:60,d:"+20"});console.log("PASS every menu");
 // Animations off: no movement, same total
 await p.emulateMedia({reducedMotion:"reduce"});await calm();await open("activities");await act("mood",10);await ok();await act("mood",10);await ok();await close();assert.deepEqual(await row(1),{n:60,w:60,d:"+20"});console.log("PASS reduced motion");
 assert.deepEqual(errs,[])}finally{await b.close()}})().catch(e=>{console.error("FAIL",e.message);process.exit(1)});
