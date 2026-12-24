// Three or more rented (or owned) properties collapse into one row that opens a list. Taps the UI.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{
 const browser=await chromium.launch();let fails=0;
 try{
 const p=await browser.newPage({viewport:{width:375,height:667}}),errors=[];
 p.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});p.setDefaultTimeout(3500);
 const path=(process.env.SHOT_DIR||"/tmp")+"/propgroup";
 const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");
 fs.writeFileSync(path+".html",h.slice(0,i)+";window.T={C,ui,renderMain,ensureTenant,S:()=>S};"+h.slice(i));
 await p.goto("file://"+path+".html");
 const ok=(n,c)=>{if(c)console.log("PASS "+n);else{fails++;console.log("FAIL "+n)}};
 await p.click('[data-a="born"]');await p.waitForTimeout(200);
 const mk=(n,rented)=>p.evaluate(([n,rented])=>{const c=T.C();T.S().pending=null;c.age=35;c.home={type:"colonial",name:"Colonial",addr:"1 Home St",beds:3,baths:2,value:400000,mortgage:0,pay:0,cond:80};
  c.props=Array.from({length:n},(_,i)=>({type:"condo",name:"Condo",addr:i+" Lake Ave",beds:2,baths:1,value:250000,mortgage:0,pay:0,cond:70,rented}));c.props.forEach(T.ensureTenant);T.ui.stack=[{id:"properties"}];T.renderMain()},[n,rented]);
 await mk(2,true);
 ok("2 rented properties stay individual",await p.locator('[data-a="go"][data-x^="property|"]:not([data-x="property|home"])').count()>=2&&await p.locator('[data-x="proplist|rented"]').count()===0);
 await mk(4,true);
 ok("4 rented properties collapse into one row",await p.locator('[data-a="go"][data-x^="property|"]:not([data-x="property|home"])').count()===0&&await p.locator('[data-x="proplist|rented"]').count()===1);
 await p.click('[data-x="proplist|rented"]');await p.waitForTimeout(250);
 ok("tapping opens a list of all 4",await p.locator('[data-a="go"][data-x^="property|"]:not([data-x="property|home"])').count()===4);
 await p.locator('[data-a="go"][data-x^="property|"]:not([data-x="property|home"])').first().click();await p.waitForTimeout(250);
 ok("a property opens from the list",await p.locator('[data-a="propinspect"]').count()===1);
 await mk(3,false);
 ok("3 vacant properties collapse into Owned Properties",await p.locator('[data-x="proplist|owned"]').count()===1);
 await p.evaluate(()=>{const c=T.C();c.props[0].paid=200000;c.props[0].value=250000;T.ui.stack=[{id:"properties"},{id:"property",arg:"0"},{id:"propinfo",arg:"0"}];T.renderMain()});await p.waitForTimeout(250);
 const info=await p.evaluate(()=>document.body.innerText);
ok("property details show purchase price and gain",/Purchased for\s*\D*[\d,]+/.test(info)&&/Since purchase\s*\+\D*[\d,]+ \(\+25%\)/.test(info));
 ok("no page errors",errors.length===0);
 }finally{await browser.close()}
 console.log(fails?fails+" failed":"all passed");process.exit(fails?1:0);
})();
