// Browser smoke test of dist/index.html: full-page menus, submenus, funny rejection, education, prison.
const {chromium}=require("playwright");const path=require("path");
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:420,height:860}});
 const errs=[];pg.on("pageerror",e=>errs.push(e.message));pg.on("console",m=>{if(m.type()==="error")errs.push(m.text())});
 await pg.addInitScript(()=>{const ns=Object.assign(async()=>({text:""}),{json:async(prompt)=>{window.__lastPrompt=prompt;await new Promise(r=>setTimeout(r,150));
   return{possible:true,text:"You opened a lemonade stand and sold out by noon.",stats:{mood:6},money:40,closeness:[],condition:null,crime:null,death:null}}});
  window.claude={use:async n=>n==="sample"?ns:null}});
 await pg.goto("file://"+path.join(__dirname,"../dist/index.html"));
 let choose;const click=async s=>{try{await pg.click(s,{timeout:3000})}catch(e){await choose();await pg.click(s,{timeout:5000})}await pg.waitForTimeout(40)};
 const shot=async n=>{await pg.waitForTimeout(250);await pg.screenshot({path:`test/shot_${n}.png`})};
 choose=async()=>{for(let i=0;i<6;i++){if(await pg.isVisible("#modal")){const c=pg.locator('#modal [data-a="choose"]:not([disabled])');if(await c.count())await c.first().click();else await pg.locator('#modal [data-a="okmodal"]').click();await pg.waitForTimeout(20)}else break}};
 const title=async()=>pg.textContent("#pgtitle");
 const R={};
 await pg.fill("#fn","Robin");await click('[data-a="born"]');
 for(let i=0;i<19;i++){await click("#age");await choose()}
 await shot("main");
 // Root tabs open full pages with the right titles
 R.titles={};for(const t of ["work","assets","people","activities"]){await click(`nav [data-a="tab"][data-x="${t}"]`);R.titles[t]=await title();await shot(t);await click("#pgb")}
 await click("#hdr");R.titles.me=await title();await shot("me");await click("#pgb");
 R.pageClosed=!(await pg.isVisible("#page"));
 // Activities submenu + action + back
 await click('nav [data-a="tab"][data-x="activities"]');
 R.rootRows=await pg.locator("#pgbody .li").count();
 await click('#pgbody [data-a="go"][data-x="group|mindbody"]');R.sub=await title();await shot("mindbody");
 await click('#pgbody [data-a="do"][data-x="gym"]');R.gymModal=await pg.textContent("#mdt");await shot("gym");await choose();
 await click("#pgb");R.backTo=await title();
 await click('#pgbody [data-a="go"][data-x="group|salon"]');await shot("salon");await click("#pgb");
 // Favorites edit mode
 await click(".pgt .edit");await shot("favedit");await click(".pgt .edit");
 await click("#pgb");
 // Jobs: browse Medical, apply as an unqualified person -> funny rejection modal
 await click('nav [data-a="tab"][data-x="work"]');await click('#pgbody [data-a="go"][data-x="fields"]');await shot("jobs");
 await click('#pgbody [data-a="go"][data-x="sector|medical"]');await shot("medical");
 await click('#pgbody [data-a="apply"][data-x="family_doc"]');R.modalTitle=await pg.textContent("#mdt");R.modalBody=(await pg.textContent("#mdb")).trim();await shot("rejected");await click('[data-a="okmodal"]');
 await click("#pgb");await click("#pgb");
 // Education programs
 await click('#pgbody [data-a="go"][data-x="education"]');await shot("education");
 await click('#pgbody [data-a="go"][data-x="program|med"]');await shot("program_med");await click("#pgb");
 await click('#pgbody [data-a="go"][data-x="program|community"]');await click('[data-a="enroll"][data-x="community|Business"]');R.enrollModal=await pg.textContent("#mdt");await shot("enrolled");await click('[data-a="okmodal"]');
 await click("#pgb");await click("#pgb");await click("#pgb").catch(()=>{});
 R.closed2=!(await pg.isVisible("#page"));
 // Assets, finances, licenses
 await click('nav [data-a="tab"][data-x="assets"]');await click('#pgbody [data-a="go"][data-x="finances"]');await shot("finances");await click("#pgb");
 await click('#pgbody [data-a="go"][data-x="licenses"]');await shot("licenses");await click("#pgb");await click("#pgb");
 // Try anything
 await click('nav [data-a="tab"][data-x="activities"]');await click('#pgbody [data-a="go"][data-x="anything"]');await pg.fill("#anyin","Open a lemonade stand");await click('[data-a="anything"]');
 await pg.waitForSelector(".banner, #mdl");await pg.waitForTimeout(300);R.any=await pg.textContent(".banner, #mdb");await choose();await click("#pgb");await click("#pgb").catch(()=>{});
 // People page
 await click('nav [data-a="tab"][data-x="people"]');await click('#pgbody [data-a="go"]');R.person=await title();await shot("person");await click("#pgb");await click("#pgb");
 // Prison via the crime screen
 await click('nav [data-a="tab"][data-x="activities"]');await click('#pgbody [data-a="go"][data-x="crime"]');
 let jailed=false;for(let i=0;i<60&&!jailed;i++){
  await choose();if(false){}
  else if(await pg.isVisible('[data-a="crime"][data-x="bank"]')&&await pg.isEnabled('[data-a="crime"][data-x="bank"]')){await click('[data-a="crime"][data-x="bank"]')}
  else{await click("#pgb").catch(()=>{});await click("#pgb").catch(()=>{});await click("#age");await choose();await click('nav [data-a="tab"][data-x="activities"]');await click('#pgbody [data-a="go"][data-x="crime"]').catch(()=>{})}
  jailed=(await pg.textContent("#hdr")).includes("Inmate")}
 R.jailed=jailed;
 if(!(await pg.isVisible("#page")))await click('nav [data-a="tab"][data-x="activities"]');
 await shot("prison");
 for(let i=0;i<3;i++)await click("#pgb").catch(()=>{});
 for(let i=0;i<150;i++){if(await pg.isVisible("#cover"))break;if(!(await pg.isEnabled("#age")))await choose();else await click("#age")}
 R.dead=await pg.isVisible("#cover");
 await pg.reload();R.persisted=(await pg.textContent("#hdr")).slice(0,60);
 console.log(JSON.stringify({errs,...R},null,1));await b.close()})();
