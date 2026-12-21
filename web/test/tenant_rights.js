// Tenant rights: locked rows on a rented property, inspection notice choices, damage options. Taps the UI.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{
 const browser=await chromium.launch();let fails=0;
 try{
 const p=await browser.newPage({viewport:{width:375,height:667}}),errors=[];
 p.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});p.setDefaultTimeout(3500);
 const path=(process.env.SHOT_DIR||"/tmp")+"/tenrights";
 const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");
 fs.writeFileSync(path+".html",h.slice(0,i)+";window.T={C,ui,renderMain,propAct,propAsk,choose0,diff,giftProp,inspectProp,ensureTenant,S:()=>S,setRnd:f=>{rnd=f}};"+h.slice(i));
 await p.goto("file://"+path+".html");
 const ok=(n,c)=>{if(c)console.log("PASS "+n);else{fails++;console.log("FAIL "+n)}};
 await p.click('[data-a="born"]');await p.waitForTimeout(200);
 const setup=()=>p.evaluate(()=>{const c=T.C(),S=T.S();S.pending=null;S.pq=[];c.age=35;c.money=5e6;c.st.energy=100;c.home={type:"colonial",name:"Colonial",addr:"1 Home St",beds:3,baths:2,value:400000,mortgage:0,pay:0,cond:80};
  c.props=[{type:"condo",name:"Condo",addr:"9 Lake Ave",beds:2,baths:1,value:250000,mortgage:0,pay:0,cond:60,rented:true}];T.ensureTenant(c.props[0]);c.props[0].tn.depHeld=2000;c.props[0].insp=null;
  T.ui.stack=[{id:"properties"},{id:"property",arg:"0"}];T.renderMain()});
 await setup();
 const off=a=>p.locator('[data-a="'+a+'"][data-x="0"]').first().evaluate(e=>e.classList.contains("off")||e.disabled||e.getAttribute("aria-disabled")==="true").catch(()=>null);
 for(const a of["propparty","proprenov","propsell","proplive"])ok("locked "+a,await off(a)===true);
 const r=await p.evaluate(()=>[T.propAct("sell|0").ok,T.propAct("party|0").ok,T.propAct("renov|0").ok,T.propAct("live|0").ok,T.giftProp("0",T.C().people?.[0]?.id||"x").ok,T.C().props.length]);
 ok("engine refuses sell/party/renov/live/gift "+r,r.slice(0,5).every(v=>v===false)&&r[5]===1);
 // inspection asks for notice
 await p.click('[data-a="propinspect"]');await p.waitForTimeout(250);
 const btns=await p.locator('#mdl [data-a="propact"]').count();ok("4 notice buttons ("+btns+")",btns===4);
 const fit=await p.locator("#mdl").evaluate(m=>m.scrollHeight<=m.clientHeight+1&&m.getBoundingClientRect().bottom<=667);ok("notice prompt fits",fit);
 // force a damage result with a week's notice
 await p.evaluate(()=>T.setRnd(()=>0.7));
 await p.locator('#mdl [data-a="propact"]').nth(2).click();await p.waitForTimeout(300);
 const pend=await p.evaluate(()=>{const s=T.S();const q=s.pending&&s.pending.kind==="inspdmg"?s.pending:(s.pq||[]).find(x=>x.kind==="inspdmg");return q?q.choices.map(c=>c.text):null});
 ok("damage prompt with options "+JSON.stringify(pend),!!pend&&pend.length>=4);
 // resolve each option on fresh setups
 for(let k=0;k<(pend?pend.length:0);k++){
  await setup();await p.evaluate(()=>T.setRnd(()=>0.7));
  const res=await p.evaluate(k=>{const S=T.S();T.inspectProp("0",7);const pd=S.pending&&S.pending.kind==="inspdmg"?S.pending:(S.pq||[]).find(x=>x.kind==="inspdmg");if(!pd)return"nopd";S.pending=pd;S.pq=[];const m0=T.C().money;try{T.choose0(String(k))}catch(e){return"err "+e.message}return"ok money "+(T.C().money-m0)+" cond "+T.C().props[0].cond},k);
  ok("option "+k+" resolves: "+res,/^ok/.test(res));
 }
 ok("no page errors",errors.length===0);
 }finally{await browser.close()}
 console.log(fails?fails+" failed":"all passed");process.exit(fails?1:0);
})();
