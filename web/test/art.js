const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,ui,push,stock,buyListing};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"art.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860},deviceScaleFactor:2}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"art.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
await pg.evaluate(()=>{const c=__T.C();c.age=35;c.license=true;c.money=1e9;c.pending=null;c.pilot=true;if(c.lic)c.lic.pilot=true;
 for(const[s,n]of[["car_hi2",0],["car_lo1",0],["boat",0],["air",0]]){const L=__T.stock(s)[n];__T.buyListing(s,L.id,"cash")}
 const H=__T.stock("re_lux")[0];__T.buyListing("re_lux",H.id,"cash");});
const shots=[["assets",null],["shopping",null],["store","car_hi2"],["store","re_lux"],["store","jew_fine"],["store","boat"],["properties",null],["listing","car_hi2|car_hi2-0"],["garage","0"],["pcar","0"]];
let n=0;for(const[id,arg]of shots){await pg.evaluate(([id,arg])=>{__T.ui.stack.length=0;__T.push(id,arg)},[id,arg]);await pg.waitForTimeout(500);await pg.screenshot({path:P+`art${n++}.png`})}
console.log(errs);await b.close()})();
