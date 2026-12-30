const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,ui,push,stock,buyListing};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"fleet.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"fleet.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
const r=await pg.evaluate(()=>{const c=__T.C();c.age=35;c.license=true;c.lic.boat=true;c.lic.pilot=true;c.money=1e9;c.pending=null;
 const buy=(s,n)=>{for(let k=0;k<n;k++)__T.buyListing(s,__T.stock(s)[0].id,"cash")};buy("car_lo1",3);buy("car_hi2",1);buy("boat",3);buy("air",2);
 return{cars:c.cars.length+1,garage:c.garage.length}});console.log(r);
for(const[n,id]of[["a","assets"],["b","fleetcars"],["c","dock"],["d","hangar"]]){await pg.evaluate(id=>{__T.ui.stack.length=0;__T.push(id)},id);await pg.waitForTimeout(450);await pg.screenshot({path:P+`fleet_${n}.png`})}
console.log(await pg.evaluate(()=>{__T.push("fleetcars");return document.querySelector("#pgbody").innerText.slice(0,200)}));console.log(errs);await b.close()})();
