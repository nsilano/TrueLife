// Screenshots: new-life screen, job menu, coworkers, supervisor, vehicle.
const {chromium}=require("playwright");const path=require("path");
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:420,height:860},deviceScaleFactor:1});
 const errs=[];pg.on("pageerror",e=>errs.push(e.message));
 const fs=require("fs");let html=fs.readFileSync(path.join(__dirname,"../dist/index.html"),"utf8");const k=html.lastIndexOf("}",html.lastIndexOf("</script>"));html=html.slice(0,k)+";window.__T={get C(){return C},get S(){return S},push,renderMain,boss,applyJob,listings,buyListing,stock,save,ui};"+html.slice(k);fs.writeFileSync("/tmp/claude-0/s/982147823756/scratchpad/shot4.html",html);await pg.goto("file:///tmp/claude-0/s/982147823756/scratchpad/shot4.html");await pg.waitForTimeout(500);
 await pg.screenshot({path:"/tmp/claude-0/s/982147823756/scratchpad/s_setup.png"});
 await pg.click('[data-a="rerollform"]');await pg.waitForTimeout(100);
 await pg.click('[data-a="born"]');await pg.waitForTimeout(300);
 await pg.evaluate(()=>{const{C,applyJob,listings,buyListing,stock,save,renderMain}=__T;const c=C();c.age=26;c.money=400000;c.license=true;c.ed.diploma=true;c.ed.stage="finished";__T.S.pending=null;
  for(const L of listings(false)){for(let i=0;i<20&&!c.job;i++){c.yr.applied=[];applyJob(L.id)}if(c.job)break}
  c.car=null;buyListing("car_lo1",stock("car_lo1")[0].id,"loan");save();renderMain()});
 await pg.click("nav button:nth-child(2)");await pg.waitForTimeout(200);
 const shot=async n=>{await pg.waitForTimeout(150);await pg.screenshot({path:`/tmp/claude-0/s/982147823756/scratchpad/s_${n}.png`})};
 await pg.evaluate(()=>{__T.ui.stack=[];__T.push("work")});await shot("work");await pg.evaluate(()=>__T.push("jobs"));await shot("jobs");
 await pg.evaluate(()=>__T.push("job"));await shot("job");
 await pg.evaluate(()=>__T.push("coworkers"));await shot("cowork");
 await pg.evaluate(()=>__T.push("person",__T.boss().id));await shot("boss");
 await pg.evaluate(()=>{__T.ui.stack=[];__T.push("vehicle")});await shot("vehicle");
 console.log("errs",errs);await b.close()})();
