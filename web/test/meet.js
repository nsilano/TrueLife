// Nights out: result popups appear, and new friends or love interests turn up on their own. There are no "find a date" buttons under Relationships.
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
 await start();await grow(21);await tab("people");assert.equal(await pg.locator('[data-a="date"],[data-a="friend"],[data-a="datemenu"]').count(),0);
 let popups=0,met=0,person=false;
 for(let n=0;n<60&&!(met>=2&&popups>=5);n++){await grow(1);if(await pg.isVisible("#cover"))continue;const old=await pg.locator("#hdr").innerText();if(/Age (\d|1[0-7])\b/.test(old)){await grow(18);continue}
  await tab("activities");const g=pg.locator('#pgbody [data-a="go"][data-x="group|night"]');if(!await g.count())continue;await g.click();
  for(const id of ["party","goOut"]){const el=pg.locator(`#pgbody [data-a="do"][data-x="${id}"]`);if(!await el.count()||await el.isDisabled())continue;await el.click();await pg.waitForTimeout(60);
   for(let i=0;i<8&&await pg.isVisible("#modal");i++){popups++;const t=await pg.locator("#mdl").innerText();assert(!/undefined|NaN|\[object/.test(t),t);if(/love interest|new friend|friend|met|number/i.test(t)&&await pg.locator('#modal [data-a="choose"]').count())met++;
    for(const s of ['[data-a="choose"]:not([disabled])','[data-a="okmodal"]',"button:not([disabled]):not(.pclose):not([data-a=ddt]):not([data-a=ddp])"]){const c=pg.locator("#modal "+s).first();if(await c.count()){await c.click();break}}await pg.waitForTimeout(60)}
   if(!await pg.locator(`#pgbody [data-a="do"]`).count())break}}
 assert(popups>=5,"popups "+popups);assert(met>=1,"nobody met");await shot("meet");
 assert.deepEqual(errs,[]);console.log("PASS nights out show results and lead to new people");await b.close()})().catch(e=>{console.log("FAIL",e.message);process.exit(1)});
