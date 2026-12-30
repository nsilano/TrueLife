const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:["--no-sandbox"]});try {
 const p=await b.newPage({viewport:{width:375,height:667},reducedMotion:"reduce"}),errors=[];p.on("pageerror",e=>errors.push(e.message));
 const url="http://localhost/credit-layout",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");
 await p.route(url,r=>r.fulfill({contentType:"text/html",body:h.slice(0,i)+";window.T={C,ui,renderMain,S:()=>S};"+h.slice(i)}));
 await p.goto(url);await p.click('[data-a="born"]');
 await p.evaluate(()=>{const c=T.C();c.age=31;c.actor={skill:100,renown:100,credits:Array.from({length:30},(_,i)=>({title:i%2?"Interstellar Overdrive-Thru":"Frenemies",role:"Supporting",part:"Sam Ortiz",age:28,net:10000,season:i%2?null:2,renewed:i%2===0,perf:100,retention:77,critical:62,impact:79,audience:73,episodes:10,genre:"Comedy",studio:"Cove Street"}))};T.S().pending=null;T.ui.stack=[{id:"credits"}];T.renderMain()});
 for(const width of [320,375,430]){
  await p.setViewportSize({width,height:667});await p.evaluate(()=>document.fonts.ready);
  const list=await p.locator("#pgbody").evaluate(el=>[...el.querySelectorAll(".li")].every(row=>{const r=row.getBoundingClientRect(),t=row.querySelector(".tx").getBoundingClientRect();return t.top>=r.top-1&&t.bottom<=r.bottom+1&&row.getBoundingClientRect().height>=row.querySelector(".tx").scrollHeight}));
  assert(list,"filmography rows fit at "+width);
  await p.click('[data-a="go"][data-x="credit|0"]');
  assert.equal(await p.locator("#pgbody .hero").count(),0);
  const result=await p.locator(".credit-meters").evaluate(card=>[...card.querySelectorAll(".sr")].map(row=>{const [l,b,v]=row.children;return {x:b.getBoundingClientRect().left,clear:l.getBoundingClientRect().right<=b.getBoundingClientRect().left&&b.getBoundingClientRect().right<=v.getBoundingClientRect().left&&l.scrollWidth<=l.clientWidth+1}}));
  assert(result.every(x=>x.clear&&Math.abs(x.x-result[0].x)<1),JSON.stringify(result));
  assert.equal(await p.locator("#pgbody > .card").first().locator("h4").textContent(),"Frenemies");
  await p.click("#pgb");console.log("PASS no hero, aligned meters, uncompressed filmography at "+width+"px");
 }
 assert.equal(errors.length,0,errors.join("\n"));
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
