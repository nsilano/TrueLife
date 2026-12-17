// Screenshots every casino game/phase at a small phone viewport and fails if anything overflows the screen.
const {chromium}=require("playwright");const fs=require("fs");
const P="/tmp/claude-0/s/982147823756/scratchpad/",W=+process.env.W||390,H=+process.env.H||600;
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={S:()=>S,C,ui,casinoOpen,casinoBet,casinoAct,casinoAgain,casinoLeave,renderMain,out};"+h.slice(i);fs.writeFileSync(P+"cs.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:1}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"cs.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
await pg.evaluate(()=>{const c=__T.C();c.age=30;c.money=126056;c.st.energy=100;c.country="United States";});
const games=(process.env.G||"blackjack,craps,roulette,slots,highlow,shuffle,keno,holdem,sports,fights").split(",");let bad=0;
async function fit(tag){const r=await pg.evaluate(()=>{const m=document.getElementById("mdl");if(!m||m.closest("[hidden]"))return null;const b=m.getBoundingClientRect();return{top:b.top,bottom:b.bottom,h:innerHeight,left:b.left,right:b.right,w:innerWidth}});
 if(!r)return;const ok=r.top>=-1&&r.bottom<=r.h+1&&r.left>=-1&&r.right<=r.w+1;if(!ok){bad++;console.log("OFFSCREEN",tag,JSON.stringify(r))}}
for(const g of games){await pg.evaluate(g=>{const c=__T.C();c.money=126056;c.prison=null;__T.S().pending=null;__T.out(__T.casinoOpen(g))},g);await pg.waitForTimeout(500);
 await pg.screenshot({path:P+`cs_${g}_0.png`});await fit(g+" bet");
 await pg.click("#mdl #bplace").catch(()=>{});await pg.waitForTimeout(500);await pg.screenshot({path:P+`cs_${g}_1.png`});await fit(g+" play");
 const steps=await pg.evaluate(()=>1);
 await pg.evaluate(()=>{const cs=__T.ui.casino;window.__step=cs.phase});
 for(let k=0;k<30;k++){const done=await pg.evaluate(()=>__T.ui.casino&&__T.ui.casino.phase==="done");if(done)break;
  const clicked=await pg.evaluate(()=>{const bs=[...document.querySelectorAll('#mdl [data-a="caact"],#mdl [data-a="rlock"],#mdl [data-a="kdraw"],#mdl [data-a="cashot"]')].filter(x=>!x.disabled);if(!bs.length){const t=document.querySelector('#mdl [data-a="caact"],#mdl .rtbl [data-a],#mdl .keno [data-x],#mdl .mm [data-x]');if(t){t.click();return"pick"}return null}bs[0].click();return"btn"});
  if(!clicked)break;await pg.waitForTimeout(250)}
 await pg.waitForTimeout(4200);await pg.screenshot({path:P+`cs_${g}_2.png`});await fit(g+" done");
 await pg.evaluate(()=>{__T.casinoLeave(__T.ui.casino);__T.ui.casino=null;__T.renderMain()});await pg.waitForTimeout(150)}
console.log("overflow problems",bad,"errors",errs);await b.close();process.exit(bad||errs.length?1:0)})();
