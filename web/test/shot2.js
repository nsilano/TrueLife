const {chromium}=require("playwright");const path=require("path");
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:420,height:860}});
 const errs=[];pg.on("pageerror",e=>errs.push(e.message));
 await pg.goto("file://"+path.join(__dirname,"../dist/index.html"));
 const dismiss=async()=>{for(let i=0;i<8;i++){if(!(await pg.isVisible("#modal")))break;const c=pg.locator('#modal [data-a="choose"]:not([disabled])');if(await c.count())await c.first().click();else await pg.locator('#modal [data-a="okmodal"]').click();await pg.waitForTimeout(20)}};
 const click=async s=>{try{await pg.click(s,{timeout:3000})}catch(e){await dismiss();await pg.click(s,{timeout:5000})}await pg.waitForTimeout(40)};
 const shot=async n=>{await pg.waitForTimeout(250);await pg.screenshot({path:`test/shot_${n}.png`})};
 await pg.fill("#fn","Robin");await click('[data-a="born"]');
 for(let i=0;i<20;i++){await click("#age");await dismiss()}
 await click('nav [data-a="tab"][data-x="work"]');await shot("work3");
 await click('#pgbody [data-a="go"][data-x="fight"]');await shot("fight");await click('#pgbody [data-a="trainf"]');await shot("trained");await dismiss();await click("#pgb");
 await click('#pgbody [data-a="go"][data-x="special"]');await shot("special");await click('#pgbody [data-a="go"][data-x^="spec|"]');await shot("spec");await click('#pgbody [data-a="apply"]');await shot("audition");await dismiss();await click("#pgb");await click("#pgb");
 await click('#pgbody [data-a="go"][data-x="education"]');await shot("edu3");await click('#pgbody [data-a="go"][data-x="fast"]');await shot("fast");await click("#pgb");await click("#pgb");await click("#pgb").catch(()=>{});
 await click('nav [data-a="tab"][data-x="activities"]');await click('#pgbody [data-a="go"][data-x="social"]');await click('#pgbody [data-a="soc"][data-x="post"]');await shot("social");
 console.log(JSON.stringify({errs}));await b.close()})();
