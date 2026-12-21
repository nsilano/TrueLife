// Collector value retention and real odometer tracking.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("Test","Collector","female",{country:"United States"});
const c=C();c.age=35;c.money=1e9;c.license=true;c.people=[];c.props=[];c.home={type:"studio"};S.pending=null;
const k=(name,tier,mood,extra={})=>({id:"x",name,tier,mood,value:100000,cond:100,miles:1000,loan:0,...extra});
const rare=k("Rare","sport",8),lux=k("Rare luxury","high",6),regular=k("Regular","low",0),ordinaryLuxury=k("Ordinary luxury","high",5),ordinarySport=k("Sport","sport",6);
assert(collectorCar(rare)&&collectorCar(lux));assert(!collectorCar(regular)&&!collectorCar(ordinaryLuxury)&&!collectorCar(ordinarySport));
assert.equal(carAnnualValue({...rare,stored:true},false),100000);
assert.equal(carAnnualValue(lux,false),100000);
assert.equal(carAnnualValue({...regular,stored:true},false),94000);
assert.equal(carAnnualValue(regular,false),92000);
assert.equal(carAnnualValue(regular,true),88000);
assert.equal(carAnnualValue(rare,true),86000);
assert.equal(carAnnualValue({...rare,stored:true,miles:25001},false),94000);
assert.equal(carAnnualValue({...rare,stored:true,cond:84},false),92000);
assert.equal(carAnnualValue({...rare,stored:true,miles:100000,cond:49},false),84000);
assert.equal(carAnnualValue({...rare,stored:true,stolen:true},false),94000);
assert.equal(carAnnualValue({...regular,value:1},false),0);
assert.equal(carMileage({...rare,miles:undefined,yrs0:3}),7500);
assert.equal(carMileage({...regular,miles:undefined,yrs0:3}),30000);
assert.equal(initialCarMiles(0,"sport",8,"Coupe"),0);
for(let i=0;i<100;i++){let miles=initialCarMiles(4,"sport",8,"Coupe");assert(miles>=4000&&miles<=16500)}
// Purchase actually retains the listing's odometer.
const listing=stock("car_hi2")[0];const listed=listing.miles;assert(buyListing("car_hi2",listing.id,"cash").ok);assert.equal(c.car.miles,listed);
// More than 30 years of real annual wear with scheduled maintenance.
c.car={...rare,name:"Daily"};c.cars=[{...rare,name:"Stored",stored:true},{...lux,name:"Parked"}, {...regular,name:"Regular Stored",stored:true}];
for(let i=0;i<35;i++){
 S.pending=null; c.money=1e9;
 for(let j=0;j<3;j++)if(c.cars[j].cond<95)assert(maintainCar(j).ok);
 if(c.car.cond<95)assert(maintainCar().ok);
 c.age++;yMoney();
 assert.equal(c.cars[0].value,100000);assert.equal(c.cars[1].value,100000);
 assert.equal(c.cars[0].miles,1000);assert.equal(c.cars[1].miles,1000);
}
assert(c.cars[2].value<15000);assert(c.car.value<c.cars[2].value);assert(c.car.miles>=281000&&c.car.miles<=421000);
assert.equal(c.cars[0].cond>=85,true);assert.equal(c.cars[1].cond>=85,true);
S.pending=null;c.money=1e9;const start=c.cars[0].miles;assert(recommissionCar(0).ok);assert(useParkedCar(0).ok);assert.equal(c.car.miles,start);
const old=c.car.miles;c.yr=newYear();assert(driveCar().ok);assert(c.car.miles>=old+100&&c.car.miles<=old+300);
assert.equal(JSON.parse(JSON.stringify(c)).car.miles,c.car.miles);
console.log("PASS rarity, mileage, condition, 35-year retention and depreciation, purchase mileage, driving, and save persistence");
`,{assert,console});
