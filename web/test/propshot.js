const {chromium}=require("playwright");const fs=require("fs");
(async()=>{const P="/tmp/claude-0/s/982147823756/scratchpad/";const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860}});
await pg.goto("file://"+P+"pp.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
await pg.evaluate(()=>{const T=__T,c=T.C();c.age=40;c.money=5e8;const L=T.stock("re_lux")[0];T.buyListing("re_lux",L.id,"cash");T.buildAmen("home","sauna");T.ui.stack=[{id:"assets"},{id:"properties"},{id:"property",arg:"home"}];T.renderMain()});
await pg.waitForTimeout(500);await pg.screenshot({path:P+"s_pp1.png"});
await pg.click('[data-a="propupg"]');await pg.waitForTimeout(500);await pg.screenshot({path:P+"s_pp2.png"});await b.close()})();
