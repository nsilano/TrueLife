// New life form: pick family wealth, country and city from the dropdowns, then play until the first event.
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
 const pick=async(id,want)=>{await pg.click(`[data-a="ddt"][data-x="${id}"]`);await pg.waitForTimeout(60);const o=pg.locator(".ddl .ddo:visible");const n=await o.count();assert(n>1,id+" has no choices");const el=want?o.filter({hasText:want}).first():o.nth(1);const t=(await el.innerText()).trim();await el.click();await pg.waitForTimeout(80);assert((await pg.locator(`[data-a="ddt"][data-x="${id}"]`).innerText()).includes(t.split("\n")[0]),id+" did not keep "+t);return t};
 await pick("cty","Japan");const city=await pick("cit");await pick("wlt","Wealthy");await shot("setup");await start();
 assert(/Japan/.test(await pg.locator("#hdr").innerText()));
 let ev=false;for(let i=0;i<40&&!ev;i++){await home();if(await pg.isVisible("#cover"))break;await pg.click("#age");await pg.waitForTimeout(60);ev=await pg.locator('#modal [data-a="choose"]').count()>0;if(!ev)await settle()}
 assert(ev,"no event in 40 years");await shot("event");await settle();
 assert.deepEqual(errs,[]);console.log("PASS birthplace, city and wealth stick, and the first event opens");await b.close()})().catch(e=>{console.log("FAIL",e.message);process.exit(1)});
