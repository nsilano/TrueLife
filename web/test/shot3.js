const {chromium}=require("playwright");const path=require("path");
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:420,height:860},deviceScaleFactor:1});
 const errs=[];pg.on("pageerror",e=>errs.push(e.message));
 await pg.goto("file://"+path.join(__dirname,"../dist/index.html"));
 await pg.waitForTimeout(300);
 const nl=pg.locator('[data-a="newlife"]');if(await nl.count())await nl.first().click();
 await pg.click('[data-x="cty"]');await pg.click('[data-x="cty|Japan"]');await pg.waitForTimeout(100);
 await pg.click('[data-x="cit"]');await pg.click('#cit ~ .ddl .ddo:nth-child(3)');await pg.click('[data-a="wealth"][data-x="rich"]');
 await pg.screenshot({path:"test/shot_setup.png"});
 await pg.fill("#fn","Robin");await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
 console.log(await pg.evaluate(()=>S.chars?JSON.stringify(Object.values(S.chars||{}).length):0).catch(()=>0));
 for(let i=0;i<60;i++){
  if(await pg.isVisible("#modal.on,#modal:not([hidden])").catch(()=>false)){}
  const ev=pg.locator('#mdl.ev, .mdl.ev .band');
  if(await ev.count()&&await pg.isVisible('.mdl.ev')){await pg.waitForTimeout(700);await pg.screenshot({path:"test/shot_event.png"});break}
  const ok=pg.locator('#modal [data-a="okmodal"]');if(await ok.count()&&await ok.first().isVisible()){await ok.first().click();continue}
  try{await pg.click('[data-a="age"]',{timeout:1500})}catch(e){}
  await pg.waitForTimeout(80)}
 console.log(errs,await pg.textContent("body").then(t=>t.slice(0,200)));
 await b.close()})();
