const {chromium}=require("playwright");const path=require("path");
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:420,height:860}});const errs=[];pg.on("pageerror",e=>errs.push(e.message));
 await pg.goto("file://"+path.join(__dirname,"../dist/index.html"));await pg.waitForTimeout(300);
 await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
 await pg.click("#devtab");await pg.waitForTimeout(300);
 await pg.click('#dev [data-x="money|1000000"]');
 await pg.fill("#devage","30");await pg.click('#dev [data-x="agein"]');await pg.waitForTimeout(500);
 await pg.screenshot({path:"/tmp/claude-0/s/982147823756/scratchpad/s_dev.png"});
 console.log(await pg.textContent("#hdr").then(t=>t.slice(0,80)),await pg.textContent("#dev .dvs"),errs);await b.close()})();
