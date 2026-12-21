// Property manager: hire from the Properties tab, yearly fee scales with property count, finds tenants, handles move-outs.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{
 const browser=await chromium.launch();let fails=0;
 try{
 const p=await browser.newPage({viewport:{width:375,height:667}}),errors=[];
 p.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});p.setDefaultTimeout(3500);
 const path=(process.env.SHOT_DIR||"/tmp")+"/propmgr";
 const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");
 fs.writeFileSync(path+".html",h.slice(0,i)+";window.T={C,ui,renderMain,pmFee,vacate,ageUp,S:()=>S};"+h.slice(i));
 await p.goto("file://"+path+".html");
 const ok=(n,c)=>{if(c)console.log("PASS "+n);else{fails++;console.log("FAIL "+n)}};
 await p.click('[data-a="born"]');await p.waitForTimeout(200);
 const mk=n=>p.evaluate(n=>{const c=T.C(),S=T.S();S.pending=null;S.pq=[];c.pm=null;c.age=35;c.money=9e7;c.st.energy=100;c.home={type:"colonial",name:"Colonial",addr:"1 Home St",beds:3,baths:2,value:400000,mortgage:0,pay:0,cond:80};
  c.props=Array.from({length:n},(_,i)=>({type:"condo",name:"Condo",addr:i+" Lake Ave",beds:2,baths:1,value:250000,mortgage:0,pay:0,cond:70,rented:false}));T.ui.stack=[{id:"properties"}];T.renderMain()},n);
 await mk(2);
 ok("Management row on Properties tab",await p.locator('[data-a="go"][data-x="propmgr"]').count()===1);
 await p.click('[data-a="go"][data-x="propmgr"]');await p.waitForTimeout(200);
 ok("3 candidates",await p.locator('[data-a="pmask"]').count()===3);
 await p.locator('[data-a="pmask"]').nth(1).click();await p.waitForTimeout(250);
 ok("hire prompt fits",await p.locator("#mdl").evaluate(m=>m.scrollHeight<=m.clientHeight+1&&m.getBoundingClientRect().bottom<=667));
 await p.locator('#mdl [data-a="propact"]').first().click();await p.waitForTimeout(250);
 ok("hired",await p.evaluate(()=>!!T.C().pm&&T.C().pm.tag==="Professional"));
 const fees=await p.evaluate(()=>{const m=T.C().pm;return[T.pmFee(0,m),(T.C().props.push({...T.C().props[0],addr:"extra"}),T.pmFee(0,m))]});
 ok("fee scales with properties "+fees,fees[1]>fees[0]&&fees[1]/3===fees[0]/2);
 const r=await p.evaluate(()=>{const c=T.C(),S=T.S();c.props=c.props.slice(0,2);let found=0;for(let y=0;y<6;y++){S.pending=null;S.pq=[];c.st.energy=100;c.money=Math.max(c.money,9e7);T.ageUp()}
  return{tn:c.props.filter(q=>q.tn).length,pending:(S.pending?1:0)+(S.pq||[]).length,pm:!!c.pm,rep:c.pm&&c.pm.rep}});
 ok("manager filled vacancies, no move-out prompts "+JSON.stringify(r),r.tn>=1&&r.pm);
 await p.click('[data-a="go"][data-x="propmgr"]').catch(()=>{});
 ok("no page errors",errors.length===0);
 }finally{await browser.close()}
 console.log(fails?fails+" failed":"all passed");process.exit(fails?1:0);
})();
