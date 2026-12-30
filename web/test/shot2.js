// Walk through adult work, fight, special career, school and social pages by tapping, with screenshots.
const {chromium}=require("playwright"),path=require("path"),assert=require("node:assert/strict"),dir=process.env.SHOT_DIR||"/tmp";
(async()=>{const b=await chromium.launch(),pg=await b.newPage({viewport:{width:375,height:667},reducedMotion:"reduce"}),errs=[];pg.on("pageerror",e=>errs.push(e.message));pg.setDefaultTimeout(5000);
 await pg.goto("file://"+path.join(__dirname,"../dist/index.html"));
 // Answer whatever is open: an event's first choice, a result's OK, or the first button of any other prompt.
 const settle=async()=>{for(let i=0;i<30&&await pg.isVisible("#modal");i++){for(const s of ['[data-a="choose"]:not([disabled])','[data-a="okmodal"]',"button:not([disabled]):not(.pclose):not([data-a=ddt]):not([data-a=ddp])",".pclose"]){const c=pg.locator("#modal "+s).first();if(await c.count()&&await c.isVisible()){await c.click();break}}await pg.waitForTimeout(40)}assert(!await pg.isVisible("#modal"),"a prompt would not close: "+(await pg.locator("#mdl").innerText()).slice(0,300)+" | "+await pg.evaluate(()=>[...document.querySelectorAll("#modal button")].map(e=>[e.dataset.a,e.dataset.x,e.className,e.disabled].join("~")).join(" , ")))};
 const home=async()=>{await settle();for(let i=0;i<8&&await pg.isVisible("#pgb");i++){await pg.click("#pgb");await pg.waitForTimeout(40);await settle()}};
 const shot=async n=>{await pg.waitForTimeout(200);await pg.screenshot({path:`${dir}/shot_${n}.png`})};
 const start=async()=>{await pg.fill("#fn","Robin");await pg.click('[data-a="born"]');await pg.waitForTimeout(60)};
 const grow=async n=>{for(let i=0;i<n;i++){if(await pg.isVisible("#cover")){await pg.click('#cover [data-a="newlife"]');await start()}await home();if(await pg.isVisible("#cover")){i--;continue}await pg.click("#age");await pg.waitForTimeout(30);await settle()}await home()};
 const tab=async x=>{await home();await pg.click(`nav [data-a="tab"][data-x="${x}"]`);await pg.waitForTimeout(40)};
 const go=async x=>{await pg.locator(`#pgbody [data-a="go"][data-x="${x}"]`).first().click();await pg.waitForTimeout(40);assert(await pg.locator("#pgbody .li, #pgbody .card, #pgbody .pr").count(),x+" page is empty")};
 await start();await grow(19);
 await tab("work");await shot("work3");for(const x of ["special","education"]){await tab("work");await go(x);await shot(x);if(x==="special"){await go("actor");await shot("spec")}else{const p=pg.locator('#pgbody [data-a="go"][data-x^="program|"]');if(await p.count()){await p.first().click();await pg.waitForTimeout(60);await shot("program")}}}
 await tab("activities");await go("group|mindbody");await go("group|martial");await shot("martial");
 await tab("assets");const soc=pg.locator('#pgbody [data-a="go"][data-x="social"]').first();await soc.click();await pg.locator('#pgbody [data-a="socjoin"]').first().click();await pg.waitForTimeout(80);await shot("social");await settle();
 assert.deepEqual(errs,[]);console.log("PASS work, school, martial arts and social pages open by tapping");await b.close()})().catch(e=>{console.log("FAIL",e.message);process.exit(1)});
