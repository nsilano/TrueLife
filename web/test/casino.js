const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={S:()=>S,C,ui,casinoOpen,casinoBet,casinoAct,casinoAgain,casinoLeave,handTotal,H,renderMain,out};"+h.slice(i);
const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"ca.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"ca.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
await pg.evaluate(()=>{const c=__T.C();c.country="United States";c.age=30;c.money=100000;c.st.energy=100});
// engine stats
const r=await pg.evaluate(()=>{const T=__T,c=T.C(),o={};
 for(const g of ["blackjack","craps","roulette","slots"]){let net=0,n=0;for(let k=0;k<3000;k++){c.money=1e6;c.st.energy=100;const cs=T.casinoOpen(g).casino;cs.seated=true;
   T.casinoBet(cs,100);let guard=0;while(cs.phase!=="done"&&guard++<80){if(g==="blackjack")T.casinoAct(cs,handTotal(cs.p)<17?"hit":"stand");else if(g==="craps")T.casinoAct(cs,"roll");else if(g==="roulette")T.casinoAct(cs,"pick","red")}
   if(cs.phase!=="done")return{stuck:g};net+=cs.last;n++}o[g]=(net/(n*100)).toFixed(3)}
 return o});
console.log("edge per $ bet",JSON.stringify(r));
// UI flow
await pg.evaluate(()=>{const c=__T.C();c.money=100000;c.st.energy=100;__T.out(__T.casinoOpen("blackjack"))});await pg.waitForTimeout(400);
await pg.screenshot({path:P+"s_ca0.png"});
await pg.click('#mdl #bplace');await pg.waitForTimeout(300);await pg.screenshot({path:P+"s_ca1.png"});
console.log("phase",await pg.evaluate(()=>__T.ui.casino.phase));
await pg.evaluate(()=>{__T.ui.casino.phase!=="done"&&__T.casinoAct(__T.ui.casino,"stand");__T.renderMain()});await pg.waitForTimeout(300);await pg.screenshot({path:P+"s_ca2.png"});
await pg.click('#mdl [data-a="caleave"]');await pg.waitForTimeout(200);
console.log("closed",await pg.evaluate(()=>__T.ui.casino),errs);await b.close()})();
