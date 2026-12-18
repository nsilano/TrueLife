// Social media screens and prompts on a small phone: prompts must fit with nothing to scroll; no page errors.
const {chromium}=require("playwright");const fs=require("fs");const P=process.env.SHOT_DIR||require("os").tmpdir()+"/";
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,soc,socAcc,renderMain,push,setRnd:v=>{rnd=()=>v}};"+h.slice(i);fs.writeFileSync(P+"soc.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:375,height:667}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"soc.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');
await pg.evaluate(()=>{const c=__T.C();c.age=22;c.money=1e6;__T.S().pending=null;__T.push("social")});await pg.waitForTimeout(200);
let bad=0;const fits=async n=>{const r=await pg.evaluate(()=>{const e=document.getElementById("mdl"),m=e.getBoundingClientRect();return{top:m.top,bottom:m.bottom,h:innerHeight,scroll:e.scrollHeight-e.clientHeight,hidden:document.getElementById("modal").hidden}});
 if(r.hidden||r.top<0||r.bottom>r.h||r.scroll>1){bad++;console.log("DOES NOT FIT",n,JSON.stringify(r))}await pg.screenshot({path:P+`soc_${n}.png`})};
await pg.screenshot({path:P+"soc_list0.png"});
await pg.click('[data-a="socjoin"][data-x="instagram"]');await pg.waitForTimeout(200);await pg.click('[data-a="okmodal"]').catch(()=>{});
await pg.click('[data-a="socjoin"][data-x="twitter"]');await pg.waitForTimeout(200);await pg.click('[data-a="okmodal"]').catch(()=>{});
await pg.screenshot({path:P+"soc_list1.png"});
const names=await pg.$$eval('.li b',x=>x.map(e=>e.textContent));if(!names.some(n=>/Twitter/.test(n))){bad++;console.log("no Twitter row",names)}
await pg.click('[data-a="go"][data-x="socacct|instagram"]');await pg.waitForTimeout(200);await pg.screenshot({path:P+"soc_acct.png"});
await pg.click('[data-a="socpostask"]');await pg.waitForTimeout(200);await fits("post");
await pg.selectOption("#sptype","meme").catch(async()=>{});await pg.click('[data-a="socpost"]');await pg.waitForTimeout(200);await fits("result");await pg.click('[data-a="okmodal"]');
await pg.click('[data-a="socbuyask"]');await pg.waitForTimeout(200);await fits("buy");await pg.click('[data-a="socbuy"]');await pg.waitForTimeout(200);await pg.click('[data-a="okmodal"]');
await pg.evaluate(()=>{const a=__T.socAcc("instagram");a.f=300000;a.sp=0;__T.setRnd(0);__T.renderMain()});
await pg.click('[data-a="socspon"]');await pg.waitForTimeout(200);await fits("sponsor");await pg.click('[data-a="socdeal"][data-x="yes"]');await pg.waitForTimeout(200);await pg.click('[data-a="okmodal"]');
await pg.evaluate(()=>{__T.setRnd(.5);__T.renderMain()});await pg.waitForTimeout(150);await pg.screenshot({path:P+"soc_acct2.png"});
const money=await pg.evaluate(()=>__T.C().money);if(!(money>1e6-200)){bad++;console.log("money",money)}
console.log(errs.length?errs:"no page errors","bad",bad);await b.close();process.exit(bad||errs.length?1:0)})();
