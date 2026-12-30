// Regression: parked service, preservation, fees, annual wear and safe switching.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("Test","Driver","female",{country:"United States"});S.pending=null;
const c=C();c.age=35;c.money=10000000;c.license=true;c.people=[];c.props=[];c.home={type:"studio"};
const car=(name,cond=80)=>({id:"x",name,cond,value:20000,mood:4,loan:0});
c.car=car("Daily");c.cars=[car("Parked",50),car("Collector",60)];
const cash=c.money,fee=carMaintCost(c.cars[0]);
assert(maintainCar(0).ok);assert.equal(cash-c.money,fee);assert(c.cars[0].cond>=62&&c.cars[0].cond<=72);assert.equal(c.car.cond,80);
assert(moneyAct(repairCar,0).ok);assert.equal(c.cars[0].cond,100);assert.equal(c.car.cond,80);
assert(storeParkedCar(1).ok);assert(c.cars[1].stored);assert(!useParkedCar(1).ok);assert.equal(c.car.name,"Daily");
assert(maintainCar(1).ok);assert(c.cars[1].stored);
const before=[c.car.cond,c.cars[0].cond,c.cars[1].cond];yMoney();
assert(before[0]-c.car.cond>=5&&before[0]-c.car.cond<=12);assert(before[1]-c.cars[0].cond>=2&&before[1]-c.cars[0].cond<=4);assert(before[2]-c.cars[1].cond>=0&&before[2]-c.cars[1].cond<=1);
assert.equal(c.cars[1].value,c.cars[1].cond>=85?18800:18400);const f=carRecommissionCost(c.cars[1]);c.money=f-1;assert(!recommissionCar(1).ok);assert(c.cars[1].stored);assert.equal(c.money,f-1);
c.money=f+20;assert(recommissionCar(1).ok);assert.equal(c.money,20);assert(!c.cars[1].stored);assert(!recommissionCar(1).ok);assert(useParkedCar(1).ok);assert.equal(c.car.name,"Collector");assert.equal(c.cars[1].name,"Daily");
c.cars=[{...car("Stored",10),stored:true},car("Parked",10)];dropCar();assert.equal(c.car.name,"Parked");assert.equal(c.cars.length,1);dropCar();assert.equal(c.car,null);assert(c.cars[0].stored);c.license=false;S.pending=null;for(let i=0;i<200;i++)assert(!noLicenseEvent());
c.license=true;c.money=100000;let n=c.cars[0].cond;yMoney();assert(c.cars[0].cond<=n&&c.cars[0].cond>=n-1);assert(!c.finance.exp.some(r=>r[0]==="Breakdown repairs"));
assert(recommissionCar(0).ok);assert(useParkedCar(0).ok);assert.equal(c.cars.length,0);assert.equal(c.car.name,"Stored");
console.log("PASS parked maintenance/repair, storage wear, separate fee, insufficient funds, stored driving denial, no auto-activation, no stored-only traffic stop");
`,{assert,console});
