// Popups, bars and pages ease in and out, never get in the way of a tap, and always end on the true values.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("fs");
(async()=>{const b=await chromium.launch();try{const dir=process.env.SHOT_DIR||"/tmp",path=dir+"/motion.html",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");
 fs.writeFileSync(path,h.slice(0,i)+";window.T={C,ui,renderMain,setStatDelta,MOTION,S:()=>S};"+h.slice(i));const p=await b.newPage({viewport:{width:375,height:667}}),errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto("file://"+path);await p.click('[data-a="born"]');
 const mood=()=>p.evaluate(()=>{const r=document.querySelectorAll("#stats .sr")[1];return{n:+r.querySelector(":scope>b:not(.delta)").textContent,w:Math.round(parseFloat(getComputedStyle(r.querySelector("i")).width)/r.querySelector(".bar").clientWidth*100)}});
 const set=(v,d,modal)=>p.evaluate(([v,d,m])=>{const c=T.C();c.age=30;T.S().pending=null;T.S().pq=[];T.ui.mq=[];c.st.mood=v;T.setStatDelta(d?[{l:"Mood",d}]:[]);T.ui.modal=m;T.renderMain()},[v,d,modal]);
 const moving=()=>p.evaluate(()=>document.getElementById("mdl").getAnimations().length),ghosts=()=>p.evaluate(()=>document.querySelectorAll("#ghosts>*").length);
 await set(40,0,null);await p.waitForTimeout(1500);assert.deepEqual(await mood(),{n:40,w:40});
 // A result opens: the box moves, and the bar underneath waits for it
 await set(70,30,{title:"Good news",body:"You won.",tone:"yes",bars:[{l:"Mood",v:70,d:30}]});assert(await moving()>0);await p.waitForTimeout(1500);assert.deepEqual(await mood(),{n:40,w:40});console.log("PASS bars wait behind a prompt");
 // The next one swaps in; redrawing the same one does not replay it
 await set(70,30,{title:"Bad news",body:"You lost it.",tone:"no"});assert.equal(await ghosts(),1);await p.waitForTimeout(900);assert.equal(await moving(),0);await p.evaluate(()=>T.renderMain());assert.equal(await moving(),0);console.log("PASS prompts swap once");
 // Closing: truly closed at once, taps reach the game, the picture fades and the bar runs to the real value
 await p.evaluate(()=>document.querySelector('#mdl [data-a="okmodal"]').click());
 assert(await p.evaluate(()=>document.getElementById("modal").hidden&&document.elementFromPoint(187,300).closest("#log")!==null));assert.equal(await ghosts(),1);
 await p.waitForTimeout(650);const mid=await mood();assert(mid.w>40&&mid.w<=70,"mid "+JSON.stringify(mid));await p.waitForTimeout(1200);assert.deepEqual(await mood(),{n:70,w:70});assert.equal(await ghosts(),0);assert.equal(await p.locator(".trail").count(),0);console.log("PASS bar catches up after closing");
 // Every bar starts and ends at the same place, and every number sits in the same column, whether or not the stat changed: before, during and after the move
 const lines=()=>p.evaluate(()=>{const s=new Set();document.querySelectorAll("#stats .sr").forEach(r=>{const b=r.querySelector(".bar").getBoundingClientRect(),n=r.querySelector(":scope>b:not(.delta)").getBoundingClientRect();s.add([b.left,b.right,b.height,n.right].map(x=>x.toFixed(1)).join("/"))});return[...s]});
 await set(50,0,null);await p.waitForTimeout(100);const L=[await lines()];await set(25,-25,{title:"Ouch",body:"x",tone:"no"});L.push(await lines());await p.evaluate(()=>document.querySelector('#mdl [data-a="okmodal"]').click());for(let k=0;k<14;k++){L.push(await lines());await p.waitForTimeout(110)}
 assert(L.every(x=>x.length===1&&x[0]===L[0][0]),"bars out of line "+JSON.stringify(L));console.log("PASS bars line up throughout",L[0][0]);
 // Many quick taps in a row still end on the true numbers
 await p.evaluate(()=>{for(let k=0;k<25;k++){T.C().st.mood=(k*37)%100;T.ui.modal=k%2?{title:"t"+k,body:"b"}:null;T.renderMain()}T.ui.modal=null;T.renderMain()});await p.waitForTimeout(1800);const v=await p.evaluate(()=>T.C().st.mood);assert.deepEqual(await mood(),{n:v,w:v});console.log("PASS quick taps");
 // A page slides away without blocking
 await p.click('nav [data-x="activities"]');await p.evaluate(()=>document.getElementById("pgb").click());assert(await p.evaluate(()=>document.getElementById("page").hidden));await p.waitForTimeout(500);assert.equal(await ghosts(),0);console.log("PASS page closes");
 // Reduce Motion: no movement at all
 await p.emulateMedia({reducedMotion:"reduce"});await set(20,-10,{title:"Still",body:"No motion"});assert.equal(await moving(),0);assert.deepEqual(await mood(),{n:20,w:20});console.log("PASS reduced motion");
 assert.deepEqual(errs,[])}finally{await b.close()}})().catch(e=>{console.error("FAIL",e.message);process.exit(1)});
