// Browser test: activity result popups, organic meetings (love/friend), no manual date/friend buttons.
const {chromium}=require("playwright");const path=require("path");
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:420,height:860}});
 const errs=[];pg.on("pageerror",e=>errs.push(e.message));
 await pg.goto("file://"+path.join(__dirname,"../dist/index.html"));
 const click=async s=>{await pg.click(s,{timeout:4000});await pg.waitForTimeout(30)};
 const dismiss=async()=>{for(let i=0;i<8;i++){if(!(await pg.isVisible("#modal")))break;const c=pg.locator('#modal [data-a="choose"]:not([disabled])');if(await c.count())await c.first().click();else await pg.locator('#modal [data-a="okmodal"]').click();await pg.waitForTimeout(20)}};
 const R={meets:{love:0,friend:0},popups:0};
 await pg.fill("#fn","Robin");await click('[data-a="born"]');
 for(let i=0;i<22;i++){await click("#age");await dismiss()}
 await click('nav [data-a="tab"][data-x="people"]');R.peopleButtons=await pg.locator('[data-a="date"],[data-a="friend"],[data-a="datemenu"]').count();await click("#pgb");
 let shotLove=false,shotFriend=false,shotRes=false;
 for(let n=0;n<80;n++){
  if(await pg.isVisible('#cover')){R.deaths=(R.deaths||0)+1;await click('#cover [data-a="newlife"]');await pg.fill('#fn','Robin');await click('[data-a="born"]');for(let i=0;i<20;i++){await click('#age');await dismiss()}}
  if(n%2===0){await click("#age");await dismiss()}
  if(await pg.isVisible('#cover'))continue;
  await click('nav [data-a="tab"][data-x="activities"]');await click('#pgbody [data-a="go"][data-x="group|night"]');
  for(const id of ["party","goOut"]){
   const el=pg.locator(`#pgbody [data-a="do"][data-x="${id}"]`);if(!(await el.count())||await el.isDisabled())continue;
   await el.click();await pg.waitForTimeout(60);
   if(await pg.isVisible("#modal")){R.popups++;if(!shotRes){await pg.waitForTimeout(350);await pg.screenshot({path:"test/shot_result.png"});shotRes=true}await pg.locator('#modal [data-a="okmodal"]').click();await pg.waitForTimeout(40)}
   if(await pg.isVisible("#modal")){const kick=await pg.textContent("#mdl .kick");const k=/love/i.test(kick)?"love":"friend";R.meets[k]++;
    if(k==="love"&&!shotLove){await pg.screenshot({path:"test/shot_love.png"});shotLove=true}if(k==="friend"&&!shotFriend){await pg.screenshot({path:"test/shot_friend.png"});shotFriend=true}
    await pg.locator('#modal [data-a="choose"]:not([disabled])').first().click();await pg.waitForTimeout(40);if(await pg.isVisible("#modal")){R.after=(await pg.textContent("#mdb")).slice(0,90);await dismiss()}}
  }
  await click("#pgb");await click("#pgb").catch(()=>{});await dismiss();
  if(!(await pg.isVisible("#hdr")))break;
 }
 await click('nav [data-a="tab"][data-x="people"]');await pg.screenshot({path:"test/shot_people.png"});
 const row=pg.locator('#pgbody .pr[data-x^="person|"]').last();await row.click();await pg.waitForTimeout(100);await pg.screenshot({path:"test/shot_person.png"});
 console.log(JSON.stringify({R,errs}));await b.close()})();
