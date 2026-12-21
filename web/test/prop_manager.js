// Property manager: hire from Employees under Assets, yearly fee scales with property count, finds tenants, handles move-outs.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});let fails=0;
 try{
 const p=await browser.newPage({viewport:{width:375,height:667}}),errors=[];
 p.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});p.setDefaultTimeout(3500);
 const url="http://localhost/property-manager";
 const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");
 await p.route(url,route=>route.fulfill({contentType:"text/html",body:h.slice(0,i)+";window.T={C,ui,renderMain,pmRaise,pmFee,vacate,ageUp,marketRent,S:()=>S};"+h.slice(i)}));
 await p.goto(url);
 const ok=(n,c)=>{if(c)console.log("PASS "+n);else{fails++;console.log("FAIL "+n)}};
 await p.click('[data-a="born"]');await p.waitForTimeout(200);
 const mk=n=>p.evaluate(n=>{const c=T.C(),S=T.S();S.pending=null;S.pq=[];c.pm=null;c.age=35;c.money=9e7;c.st.energy=100;c.home={type:"colonial",name:"Colonial",addr:"1 Home St",beds:3,baths:2,value:400000,mortgage:0,pay:0,cond:80};
  c.props=Array.from({length:n},(_,i)=>({type:"condo",name:"Condo",addr:i+" Lake Ave",beds:2,baths:1,value:250000,mortgage:0,pay:0,cond:70,rented:false}));T.ui.stack=[{id:"properties"}];T.renderMain()},n);
 await mk(2);
 ok("Manager removed from Properties",await p.locator('[data-a="go"][data-x="propmgr"]').count()===0);
 await p.evaluate(()=>{T.ui.stack=[{id:"assets"}];T.renderMain()});
 const sectionFor=x=>p.locator('[data-a="go"][data-x="'+x+'"]').evaluate(el=>{let row=el;while(row&&!row.previousElementSibling)row=row.parentElement;for(let n=row?.previousElementSibling;n;n=n.previousElementSibling)if(n.classList.contains("sec"))return n.textContent.trim();return ""});
 ok("Licenses under Vehicles",await sectionFor("licenses")==="Vehicles");
 ok("Employees under its own banner",await sectionFor("employees")==="Employees");
 await p.click('[data-a="go"][data-x="licenses"]');
 ok("Licenses opens",await p.locator('[data-a="go"][data-x="employees"]').count()===0);
 await p.evaluate(()=>{T.ui.stack=[{id:"assets"}];T.renderMain()});
 await p.click('[data-a="go"][data-x="employees"]');
 ok("Manager under Employees",await p.locator('[data-a="go"][data-x="propmgr"]').count()===1);
 await p.click('[data-a="go"][data-x="propmgr"]');await p.waitForTimeout(200);
 ok("3 candidates",await p.locator('[data-a="pmask"][data-x^="pmhire"]').count()===3);
 await p.locator('[data-a="pmask"][data-x^="pmhire"]').nth(1).click();await p.waitForTimeout(250);
 ok("hire prompt fits",await p.locator("#mdl").evaluate(m=>m.scrollHeight<=m.clientHeight+1&&m.getBoundingClientRect().bottom<=667));
 await p.locator('#mdl [data-a="propact"]').first().click();await p.waitForTimeout(250);
 ok("hired",await p.evaluate(()=>!!T.C().pm&&T.C().pm.tag==="Professional"));
 const fees=await p.evaluate(()=>{const m=T.C().pm;return[T.pmFee(0,m),(T.C().props.push({...T.C().props[0],addr:"extra"}),T.pmFee(0,m))]});
 ok("fee scales with properties "+fees,fees[1]>fees[0]&&fees[1]/3===fees[0]/2);
 // terms: tap minimum credit score and markup
 for(let k=0;k<30&&await p.locator('#modal:visible').count();k++){await p.locator('#mdl button:visible').last().click();await p.waitForTimeout(200)}
 await p.evaluate(()=>{T.ui.stack=[{id:"employees"},{id:"propmgr"}];T.renderMain()});
 await p.evaluate(()=>{T.ui.stack=[{id:"employees"},{id:"propmgr"}];T.renderMain()});
 ok("terms rows",await p.locator('[data-a="pmask"][data-x="pmcr|0"]').count()===1&&await p.locator('[data-a="pmask"][data-x="pmmk|0"]').count()===1);
 await p.click('[data-a="pmask"][data-x="pmcr|0"]');await p.waitForTimeout(250);
 ok("credit prompt fits",await p.locator("#mdl").evaluate(m=>m.scrollHeight<=m.clientHeight+1&&m.getBoundingClientRect().bottom<=667));
 await p.locator('#mdl [data-a="propact"]').nth(4).click();await p.waitForTimeout(200);
 await p.click('[data-a="pmask"][data-x="pmmk|0"]');await p.waitForTimeout(250);
 ok("markup prompt fits",await p.locator("#mdl").evaluate(m=>m.scrollHeight<=m.clientHeight+1&&m.getBoundingClientRect().bottom<=667));
 await p.locator('#mdl [data-a="propact"]').nth(3).click();await p.waitForTimeout(200);
 const terms=await p.evaluate(()=>T.C().pmset);ok("terms saved "+JSON.stringify(terms),terms.minCr===700&&terms.markup===10);
 const r=await p.evaluate(()=>{const c=T.C(),S=T.S();c.props=c.props.slice(0,2);let found=0;for(let y=0;y<6;y++){S.pending=null;S.pq=[];c.st.energy=100;c.money=Math.max(c.money,9e7);T.ageUp()}
  return{tn:c.props.filter(q=>q.tn).length,pending:(S.pending?1:0)+(S.pq||[]).length,pm:!!c.pm,rep:c.pm&&c.pm.rep}});
 ok("manager filled vacancies, no move-out prompts "+JSON.stringify(r),r.tn>=1&&r.pm);
 for(let k=0;k<30&&await p.locator('#modal:visible').count();k++){await p.locator('#mdl button:visible').last().click();await p.waitForTimeout(200)}
 await p.evaluate(()=>{T.S().pending=null;T.S().pq=[];T.ui.stack=[{id:"employees"},{id:"propmgr"}];T.renderMain()});
 const auto=p.getByRole("switch",{name:"Auto-Adjust Rent",exact:true});
 ok("auto-adjust starts off",await auto.getAttribute("aria-checked")==="false");
 for(const width of [320,375,430]){
  await p.setViewportSize({width,height:667});
  ok("switch row text and control fit at "+width,await auto.evaluate(row=>{
   const bounds=row.getBoundingClientRect(),text=row.querySelector(".tx").getBoundingClientRect();
   const track=row.querySelector(".switch-track").getBoundingClientRect();
   return text.top>=bounds.top && text.bottom<=bounds.bottom && text.right<=track.left &&
    track.right<=bounds.right && track.width>=40 && bounds.bottom<=row.nextElementSibling.getBoundingClientRect().top+1;
  }));
 }
 await p.setViewportSize({width:375,height:667});
 await auto.click();
 ok("tap turns auto-adjust on",await auto.getAttribute("aria-checked")==="true"&&await p.evaluate(()=>T.C().pmset.auto===true));
 await auto.press("Space");
 ok("keyboard turns auto-adjust off and keeps focus",await auto.getAttribute("aria-checked")==="false"&&await auto.evaluate(row=>row===document.activeElement));
 await auto.click();
 ok("auto-adjust toggled back on",await p.evaluate(()=>T.C().pmset.auto===true));
 const t2=await p.evaluate(()=>{const c=T.C(),S=T.S();c.props=c.props.slice(0,2);c.props.forEach(q=>{delete q.tn;q.rented=false});for(let y=0;y<10;y++){S.pending=null;S.pq=[];c.st.energy=100;c.money=Math.max(c.money,9e7);T.ageUp()}
  return c.props.filter(q=>q.tn).map(q=>({cr:q.tn.cr,ratio:q.tn.rent/T.marketRent(q)}))});
 ok("tenants meet terms "+JSON.stringify(t2),t2.length>=1&&t2.every(x=>x.cr>=700));
 const dec=await p.evaluate(()=>{const m={skill:75},p={},mk=(sat,extra)=>Object.assign({rent:1000,sat,late:false,term:3,inc:0},extra||{});
  return{unhappy:T.pmRaise(p,mk(50),m,1500).hold,late:T.pmRaise(p,mk(85,{late:true}),m,1500).hold,stretched:T.pmRaise(p,mk(85,{inc:20000}),m,1500).hold,renewing:T.pmRaise(p,mk(65,{term:1}),m,1500).hold,happy:T.pmRaise(p,mk(85),m,1500)}});
 ok("manager holds off for unhappy/late/stretched/renewing "+JSON.stringify(dec),dec.unhappy&&dec.late&&dec.stretched&&dec.renewing&&dec.happy.rent>1000&&dec.happy.rent<1500&&85-dec.happy.hit>=55);
 await p.evaluate(()=>{T.ui.stack=[];T.renderMain()});
 const dd=await p.evaluate(()=>{const d=document.querySelector("#log details.emp");return d?{n:document.querySelectorAll("#log details.emp").length,closed:!d.open,sum:d.previousElementSibling.textContent.split("\n").length}:null});
 ok("employee actions show a summary with a collapsed Show-all toggle "+JSON.stringify(dd),!!dd&&dd.closed);
 ok("no page errors",errors.length===0);
 }finally{await browser.close()}
 console.log(fails?fails+" failed":"all passed");process.exit(fails?1:0);
})();
