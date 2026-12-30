const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage({viewport:{width:375,height:667}});p.setDefaultTimeout(3500);
 const url="http://localhost/franchise-credit",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");
 await p.route(url,r=>r.fulfill({contentType:"text/html",body:h.slice(0,i)+";window.T={C,ui,renderMain,S:()=>S};"+h.slice(i)}));
 await p.goto(url);await p.click('[data-a="born"]');
 await p.evaluate(()=>{const c=T.C();c.age=35;c.money=100000;c.home={type:"condo",name:"Condo",value:200000,mortgage:50000,pay:6000,cond:80};T.S().pending=null;T.ui.stack=[{id:"property",arg:"home"}];T.renderMain()});
 await p.click('[data-a="proppayoff"]');await p.getByRole("button",{name:"Never mind",exact:true}).click();
 assert.equal(await p.evaluate(()=>T.C().home.mortgage),50000);
 await p.click('[data-a="proppayoff"]');await p.getByRole("button",{name:"Pay",exact:true}).click();
 assert.equal(await p.evaluate(()=>T.C().home.mortgage),0);
 await p.evaluate(()=>{T.ui.stack=[{id:"loans"}];T.renderMain()});
 if(await p.isVisible('#modal [data-a="okmodal"]'))await p.click('#modal [data-a="okmodal"]');await p.click('[data-a="rentreport"]');assert.equal(await p.evaluate(()=>T.C().cred.rentReporting),true);
 console.log("PASS mortgage confirmation, cancellation, payoff, rent reporting");
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
