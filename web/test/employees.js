// Staff hire, payroll, license delegation, per-trip charges, posts and upkeep.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("Test","Employer","female",{country:"United States"});
const c=C();c.age=35;c.money=1e9;c.people=[];c.props=[];c.home={type:"studio"};c.st.energy=100;S.pending=null;
const air=stock("air")[0];c.lic.pilot=false;
assert.equal(buyListing("air",air.id,"cash").modal.title,"Grounded");assert.equal(c.garage.length,0);
let cash=c.money;assert(staffHire("pilot").ok);assert.equal(c.money,cash-staffSalary("pilot"));assert(!staffHire("pilot").ok);
assert(buyListing("air",air.id,"cash").ok);
assert(!useGarage(0).ok);assert(!useGarage(0,true).ok);
assert.equal(garageTripAsk(0).ask.a,"pilottrain");
let quote=pilotTrainCosts(air.name);cash=c.money;assert(pilotTrain(air.name).ok);assert.equal(c.money,cash-quote.total);
assert(pilotCertified(air.name));assert.equal(garageTripAsk(0).ask.buttons.length,1);
cash=c.money;assert(useGarage(0,true).ok);assert.equal(c.money,cash-Math.max(50,Math.round(c.garage[0].value*.002))-staffFee("pilot",c.garage[0]));assert.equal(employee("pilot").trips,1);assert(!useGarage(0,true).ok);
assert(staffHire("captain").ok);assert(staffHire("finance").ok);assert(staffHire("social").ok);assert(staffHire("mechanic").ok);
c.social.acc={instagram:{f:100000,fake:0,posts:0,yp:0,ver:false},youtube:{f:100000,fake:0,posts:0,yp:5,ver:false}};
const passive= socialIncomeRows().find(r=>r[0]==="Social media payouts")[1];
staffSocial();assert.equal(c.social.acc.instagram.yp,3);assert.equal(c.social.acc.youtube.yp,6);assert.equal(employee("social").posts,4);
staffSocial();assert.equal(c.social.acc.instagram.yp,3);assert(socialIncomeRows().find(r=>r[0]==="Social media payouts")[1]>passive);
cash=c.money;const old=c.invest;staffInvest();assert.equal(c.invest-old,Math.floor((cash-px(50000))*.1));assert.equal(c.money+ c.invest,cash+old);staffInvest();assert.equal(c.money,cash-(c.invest-old));
const car={name:"Stored",tier:"sport",mood:8,value:100000,cond:75,miles:1000,stored:true};let exp=[];staffService(car,exp);assert(car.cond>=87);assert.equal(car.miles,1000);assert(car.stored);assert.equal(exp[0][1],carMaintCost(car));assert.equal(employee("mechanic").services,1);
c.age++;exp=[];staffRenew(exp);assert.equal(exp.length,5);assert.equal(exp.reduce((n,r)=>n+r[1],0),Object.keys(EMPLOYEES).reduce((n,k)=>n+staffSalary(k),0));staffRenew(exp);assert.equal(exp.length,5);
assert(staffFire("pilot").ok);assert(!useGarage(0,true).ok);
c.age++;c.money=0;staffRenew([]);assert.equal(staffCount(),0);
console.log("PASS employee hire, standby fees, licensing, passive posting, investment, maintenance, payroll and resignation");
`,{console,assert,Math,JSON});
