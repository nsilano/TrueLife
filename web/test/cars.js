const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,ui,push,stock,buyListing,allCars,yearTick:typeof ageUp!=='undefined'?ageUp:null,netWorth};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"cars.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"cars.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
const r=await pg.evaluate(()=>{const c=__T.C();c.age=30;c.license=true;c.money=1e8;c.pending=null;const nw0=__T.netWorth();
 for(let k=0;k<5;k++){const L=__T.stock("car_lo1")[0];__T.buyListing("car_lo1",L.id,"cash")}
 const n=__T.allCars().length;__T.push("assets");return{n,parked:c.cars.length,nw0,nw1:__T.netWorth()}});
await pg.waitForTimeout(500);console.log(r);
console.log("asset rows:",await pg.evaluate(()=>[...document.querySelectorAll("#pgbody .li, #pgbody [data-a=go]")].map(e=>e.textContent.trim().slice(0,40)).filter(t=>/Parked|Condition|another/.test(t)).length));
await pg.screenshot({path:P+"cars.png"});console.log(errs);await b.close()})();
