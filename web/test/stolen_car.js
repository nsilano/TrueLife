// Car theft: a successful theft parks the car in your vehicles, marked STOLEN. Drive it (police may pull you over), or sell it to a chop shop.
const {chromium}=require("playwright");const fs=require("fs"),os=require("os"),path=require("path");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,H,renderMain,push,crimeForm,crimeCommit,allCars,sellStolen,driveCar,ageUp,fenceValue,netWorth};}"+h.slice(i+1);const P=process.env.SHOT_DIR||os.tmpdir();const F=path.join(P,"sc.html");fs.writeFileSync(F,h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:375,height:667}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
let bad=0;const ok=(n,c,x)=>{console.log((c?"PASS ":"FAIL ")+n+(c?"":" "+JSON.stringify(x)));if(!c)bad++};
await pg.goto("file://"+F);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');await pg.waitForTimeout(150);
const steal=()=>pg.evaluate(()=>{const c=__T.C();for(let k=0;k<200;k++){c.age=25;c.prison=null;c.fugitive=false;__T.S().pending=null;c.yr.uses={};c.st.health=90;const m0=c.money,n0=__T.allCars().length;
  const f=__T.crimeForm("cartheft");const r=__T.crimeCommit(f,0,{});if(__T.allCars().length>n0)return{m:r.m,money:c.money-m0,cars:__T.allCars().map(k=>({n:k.name,s:!!k.stolen,v:k.value})),label:f.T[0].label}}return null});
const s1=await steal();
ok("a successful theft puts the car in your vehicles, not cash",s1&&s1.money===0&&s1.cars.length===1&&s1.cars[0].s&&s1.cars[0].n===s1.label,s1);
ok("result text says it's marked stolen",s1&&/stolen/i.test(s1.m),s1&&s1.m);
const s2=await steal();ok("a second stolen car goes to the garage (parked)",s2&&s2.cars.length===2&&s2.cars.every(x=>x.s),s2);
const nw=await pg.evaluate(()=>{const c=__T.C(),a=__T.netWorth();return{a,fence:__T.allCars().reduce((s,k)=>s+__T.fenceValue(k),0),money:c.money}});ok("net worth counts stolen cars at chop-shop value",nw.a-nw.money<=nw.fence+1,nw);
// UI: vehicles list tag, garage, vehicle page status bar
await pg.evaluate(()=>{__T.S().pending=null;__T.ui.modal=null;__T.push("assets")});await pg.waitForTimeout(300);
const as=await pg.evaluate(()=>document.getElementById("pgbody").innerText);ok("Assets shows the stolen cars in the garage row",/2 stolen/.test(as),as.slice(0,300));
await pg.evaluate(()=>__T.push("fleetcars"));await pg.waitForTimeout(300);
const fl=await pg.evaluate(()=>[...document.querySelectorAll("#pgbody .tag.stolen")].length);ok("garage list tags both cars STOLEN",fl===2,fl);
await pg.screenshot({path:path.join(P,"stolen_garage.png")});
await pg.evaluate(()=>__T.push("vehicle"));await pg.waitForTimeout(300);
const vp=await pg.evaluate(()=>({bar:!!document.querySelector(".stolenbar"),txt:document.getElementById("pgbody").innerText}));
ok("vehicle page shows the stolen status bar and chop-shop sell",vp.bar&&/Chop shop pays about/.test(vp.txt)&&/To a chop shop/.test(vp.txt)&&/police could pull you over/.test(vp.txt),vp.txt.slice(0,500));
await pg.screenshot({path:path.join(P,"stolen_vehicle.png")});
await pg.evaluate(()=>__T.push("pcar","0"));await pg.waitForTimeout(300);
ok("parked stolen car page has the status bar",await pg.evaluate(()=>!!document.querySelector(".stolenbar")));
// selling: fence money ~25%, sometimes a sting
const sell=await pg.evaluate(()=>{let sold=0,sting=0,ratio=[];for(let k=0;k<300;k++){const c=__T.C();c.prison=null;c.fugitive=false;__T.S().pending=null;
  const car={id:"x",name:"2018 Test Car",mood:3,value:20000,cond:70,stolen:true,loan:0,pay:0};c.car=car;c.cars=[];const m0=c.money;const r=__T.sellStolen(car);
  if(__T.S().pending&&__T.S().pending.kind==="arrest"){sting++;continue}if(!__T.allCars().length){sold++;ratio.push((c.money-m0)/20000)}}
  return{sold,sting,lo:Math.min(...ratio),hi:Math.max(...ratio)}});
ok("chop shop pays about a quarter, ~10% stings",sell.lo>=.2&&sell.hi<=.3&&sell.sting>10&&sell.sting<60,sell);
// driving and owning are risky
const drv=await pg.evaluate(()=>{let caught=0;for(let k=0;k<300;k++){const c=__T.C();c.prison=null;c.fugitive=false;__T.S().pending=null;c.yr.uses={};c.license=true;c.st.energy=100;
  c.car={id:"x",name:"2018 Test Car",mood:3,value:20000,cond:90,stolen:true,loan:0,pay:0};c.cars=[];__T.driveCar();if(__T.S().pending&&__T.S().pending.kind==="arrest"&&!c.car)caught++}return caught});
ok("driving a stolen car gets you pulled over sometimes (car taken back)",drv>20&&drv<80,drv);
const own=await pg.evaluate(()=>{let caught=0;for(let k=0;k<200;k++){const c=__T.C();c.prison=null;c.fugitive=false;__T.S().pending=null;c.alive=true;c.age=30;c.st.health=100;
  c.car={id:"x",name:"2018 Test Car",mood:3,value:20000,cond:90,stolen:true,loan:0,pay:0};c.cars=[];c.conds=[];__T.ageUp();if(!c.alive)continue;if(!__T.allCars().some(k=>k.stolen))caught++;c.age=30}return caught});
ok("owning one is a risk each year",own>5&&own<50,own);
console.log("errors",errs);await b.close();process.exit(bad||errs.length?1:0)})();
