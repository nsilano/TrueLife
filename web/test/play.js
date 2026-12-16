// Browser smoke test of dist/index.html: plays through every tab and category.
const {chromium}=require("playwright");const path=require("path");
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:420,height:860}});
 const errs=[];pg.on("pageerror",e=>errs.push(e.message));pg.on("console",m=>{if(m.type()==="error")errs.push(m.text())});
 await pg.addInitScript(()=>{const ns=Object.assign(async()=>({text:""}),{json:async(prompt)=>{window.__lastPrompt=prompt;await new Promise(r=>setTimeout(r,200));
   return{possible:true,text:"You opened a lemonade stand and sold out by noon.",stats:{mood:6},money:40,closeness:[],condition:null,crime:null,death:null}}});
  window.claude={use:async n=>n==="sample"?ns:null}});
 await pg.goto("file://"+path.join(__dirname,"../dist/index.html"));
 const click=async s=>{await pg.click(s);await pg.waitForTimeout(30)};
 const choose=async()=>{for(let i=0;i<3;i++){if(await pg.isVisible("#choice")){const o=pg.locator("#choice .opt:not([disabled])").first();await o.click();await pg.waitForTimeout(20)}}};
 await pg.fill("#fn","Robin");await click('[data-a="born"]');
 for(let i=0;i<19;i++){await click("#age");await choose()}
 const tabs=["me","work","people","do"];
 for(const t of tabs){await click(`[data-a="tab"][data-x="${t}"]`);await pg.waitForTimeout(350);await pg.screenshot({path:`test/shot_${t}.png`});await click('[data-a="close"]')}
 // Why view
 await click('#stats [data-x="health"]');await pg.waitForTimeout(400);await pg.screenshot({path:"test/shot_why.png"});await click('[data-a="close"]');
 // Do categories
 await click('[data-a="tab"][data-x="do"]');
 for(const cat of ["body","mind","fun","life","money","crime","any"]){await click(`[data-a="cat"][data-x="${cat}"]`);await pg.screenshot({path:`test/shot_do_${cat}.png`})}
 await click('[data-a="cat"][data-x="body"]');await click('[data-a="do"][data-x="gym"]');
 const banner=await pg.textContent(".banner");
 await click('[data-a="cat"][data-x="life"]');await click('[data-a="habit_diet"][data-x="healthy"]');
 await click('[data-a="cat"][data-x="any"]');await pg.fill("#anyin","Open a lemonade stand");await click('[data-a="anything"]');
 await pg.waitForSelector(".banner");await pg.waitForTimeout(400);const anyBanner=await pg.textContent(".banner");
 await pg.screenshot({path:"test/shot_any.png"});
 const prompt=await pg.evaluate(()=>window.__lastPrompt||"");
 await click('[data-a="cat"][data-x="crime"]');
 let jailed=false;for(let i=0;i<40&&!jailed;i++){
  if(await pg.isVisible("#choice")){await click('#choice .opt[data-x="0"]');}
  else if(await pg.isEnabled('[data-a="crime"][data-x="bank"]').catch(()=>false))await click('[data-a="crime"][data-x="bank"]');
  else{await click('[data-a="close"]');await click("#age");await choose();await click('[data-a="tab"][data-x="do"]');await click('[data-a="cat"][data-x="crime"]').catch(()=>{})}
  jailed=(await pg.textContent("#hdr")).includes("Inmate")}
 await click('[data-a="close"]').catch(()=>{});await click('[data-a="tab"][data-x="do"]');await pg.waitForTimeout(350);await pg.screenshot({path:"test/shot_prison.png"});
 await click('[data-a="prison"][data-x="library"]');const prisonBanner=await pg.textContent(".banner").catch(()=>null);
 await click('[data-a="close"]');
 for(let i=0;i<120;i++){if(!(await pg.isVisible("#age:not([disabled])")))await choose();if(await pg.isVisible("#cover"))break;await click("#age")}
 await pg.screenshot({path:"test/shot_end.png"});
 await pg.reload();const persisted=await pg.textContent("#hdr");
 console.log(JSON.stringify({errs,banner,anyBanner,promptHasAge:/"age":\d+/.test(prompt),jailed,prisonBanner,persisted:persisted.slice(0,80),dead:await pg.isVisible("#cover")}));
 await b.close()})();
