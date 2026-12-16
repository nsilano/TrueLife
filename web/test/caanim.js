const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,ui,out,casinoOpen,H};"+h.slice(i);
const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"cx.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"cx.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
await pg.evaluate(()=>{const c=__T.C();c.age=30;c.money=1e6});
for(const g of ["blackjack","craps","roulette","slots"]){
 await pg.evaluate(g=>__T.out(__T.casinoOpen(g)),g);await pg.waitForTimeout(150);
 await pg.click('#mdl [data-a="cabet"][data-x="100"]');await pg.waitForTimeout(350);await pg.screenshot({path:P+`an_${g}_1.png`});
 const locked=await pg.evaluate(()=>getComputedStyle(document.querySelector("#mdl .opts")).opacity);
 await pg.waitForTimeout(2300);await pg.screenshot({path:P+`an_${g}_2.png`});
 const op=await pg.evaluate(()=>getComputedStyle(document.querySelector("#mdl .opts")).opacity);
 console.log(g,"opts opacity early",locked,"late",op,"phase",await pg.evaluate(()=>__T.ui.casino.phase));
 if(g==="craps"){await pg.click('#mdl [data-a="caact"][data-x="roll"]');await pg.waitForTimeout(400);await pg.screenshot({path:P+"an_craps_3.png"});await pg.waitForTimeout(1800)}
 if(g==="roulette"){await pg.click('#mdl [data-a="caact"][data-x="pick|red"]');await pg.waitForTimeout(700);await pg.screenshot({path:P+"an_roulette_3.png"});await pg.waitForTimeout(1900);await pg.screenshot({path:P+"an_roulette_4.png"})}
 if(g==="blackjack"){await pg.evaluate(()=>{const c=__T.ui.casino;if(c.phase==="play"){}});
  if(await pg.evaluate(()=>__T.ui.casino.phase)==="play"){await pg.click('#mdl [data-a="caact"][data-x="stand"]');await pg.waitForTimeout(300);await pg.screenshot({path:P+"an_blackjack_3.png"});await pg.waitForTimeout(2000)}}
 await pg.evaluate(()=>{__T.H.caleave()});await pg.waitForTimeout(200)}
console.log("errors",errs);await b.close()})();
