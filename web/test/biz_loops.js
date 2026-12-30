// Money loops and locked prices in the business types: buy, repair and sell; fuel, ore and crop locks; big orders.
const {chromium}=require("playwright");
(async()=>{const fs=require("fs");let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
const P=(process.env.SHOT_DIR||"/tmp")+"/biz_loops.html";fs.writeFileSync(P,h.slice(0,i)+";window.T={ev:x=>eval(x)};"+h.slice(i));
const br=await chromium.launch(),p=await br.newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+require("path").resolve(P));await p.click('[data-a="born"]');await p.waitForTimeout(300);
const ev=x=>p.evaluate(x=>T.ev(x),x),ok=(n,v)=>console.log((v?"PASS ":"FAIL ")+n);
await ev(`renderMain=()=>{};window.fresh=id=>{const c=C();c.age=30;c.biz=null;c.yr=newYear();devBizOpen(id);const b=c.biz;b.capital=bizK(b)*5;return b}`);
ok("a used plane repaired and sold loses money",await ev(`(()=>{const b=fresh("airline"),p=b.play,c=b.capital;bizAction("pl_buyOld|wide",{});const x=p.v.at(-1);bizAction("pl_mend|"+x.id,{});bizAction("pl_sell|"+x.id,{});return x.used===1&&p.v.length===3&&b.capital<c})()`));
ok("locked fuel holds whatever the year's price does",await ev(`(()=>{const b=fresh("airline"),p=b.play;bizAction("pl_lock",{});const l=p.lock;p.nxf=99;return l>0&&WAY.fleet.price(b,true)===l})()`));
ok("unlocked fuel is charged at the year-end price",await ev(`(()=>{const b=fresh("airline"),p=b.play;p.nxf=99;const a=WAY.fleet.price(b,true);bizYear();S.pending=null;S.pq=[];return a===99&&p.fuel===99})()`));
ok("oil sells at the year-end price unless sold early",await ev(`(()=>{const b=fresh("oil"),p=b.play;p.price=1;p.nx=1.6;const up=WAY.dig.sum(b,bizMarket(),true).rows[0][1];bizAction("pl_lockDo",{});return up!=="Locked in"&&up===cap(WAY.dig.word(1.6))&&p.lock===.97})()`));
ok("the silo holds the crop, not last year's money",await ev(`(()=>{const b=fresh("farm"),p=b.play;bizAction("pl_siloDo",{});bizAction("pl_lockDo",{});const i0=siloIdx(b),y=WAY.land.sum(b,bizMarket(),false);WAY.land.turn(b,bizMarket(),y,[]);return!p.lock&&p.silo===Math.round(y.all/i0)})()`));
ok("cutting the price before a big order doesn't inflate it",await ev(`(()=>{const sign=cut=>{const b=fresh("chips"),p=b.play,m=p.models[0];const d={...m,id:"dev",name:"Next",age:null,price:cut};p.models.push(d);const o=p.offers[0];o.share=.25;bizAction("pl_orderDo|"+o.id,{});const u=p.orders[0].units;return u/mkGuess(b,{...d,price:1})};return Math.abs(sign(.8)-.25)<.02})()`));
console.log(errs.length?"FAIL page errors "+errs.slice(0,3):"PASS no page errors");await br.close()})();
