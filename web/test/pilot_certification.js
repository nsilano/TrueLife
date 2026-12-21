// Model ratings, cost quotes, upgrades, legacy saves, crew pricing and flight eligibility.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("Test","Pilot","female",{country:"United States"});
const c=C();c.age=35;c.money=1e9;c.lic.pilot=false;c.st.energy=100;S.pending=null;
const plane=(name,kind="plane")=>({name,kind,value:1e6,cond:100});
c.garage=[plane("Skylark Trainer"),plane("Long-Range Jet"),plane("Robin Light Helicopter","heli"),plane("Nimbus Light Jet"),plane("Long-Range Jet")];
assert.equal(pilotModels().length,4);
assert(staffHire("pilot").ok);assert.equal(staffSalary("pilot"),100000);
assert(!useGarage(1,true).ok);assert.equal(garageTripAsk(1).ask.a,"pilottrain");
assert(!pilotTrain("Unowned Aircraft").ok);
let q=pilotTrainCosts("Skylark Trainer");assert.equal(q.total,8500);let cash=c.money;
assert(pilotTrain("Skylark Trainer").ok);assert.equal(c.money,cash-8500);assert(!pilotTrain("Skylark Trainer").ok);
assert(pilotCertified("Skylark Trainer"));assert(!pilotCertified("Long-Range Jet"));assert(!pilotCertified("Robin Light Helicopter"));
q=pilotTrainCosts("Long-Range Jet");assert.equal(q.training,120000);assert.equal(q.uplift,520000);assert.equal(q.salary,620000);assert.equal(q.total,640000);
cash=c.money;c.money=q.total-1;assert(!pilotTrain("Long-Range Jet").ok);assert.equal(c.money,q.total-1);assert(!pilotCertified("Long-Range Jet"));c.money=cash;
assert(pilotTrain("Long-Range Jet").ok);assert.equal(c.money,cash-q.total);assert.equal(staffSalary("pilot"),620000);assert.equal(pilotProfile("Long-Range Jet")[3],2);
assert(staffQualified(c.garage[4]));assert(!staffQualified(c.garage[3]));assert(!useGarage(2,true).ok);
cash=c.money;assert(useGarage(1,true).ok);assert.equal(c.money,cash-14000);assert.equal(employee("pilot").trips,1);
assert.equal(pilotTrainCosts("Nimbus Light Jet").uplift,0);assert(pilotTrain("Nimbus Light Jet").ok);assert.equal(staffSalary("pilot"),620000);
let saved=JSON.parse(JSON.stringify(c.staff));c.staff=saved;assert(pilotCertified("Long-Range Jet"));assert(!pilotCertified("Robin Light Helicopter"));
c.age++;let exp=[];staffRenew(exp);assert.equal(exp[0][1],620000);
assert(staffFire("pilot").ok);assert(!useGarage(4,true).ok);
cash=c.money;assert(staffHire("pilot","Robin Light Helicopter").ok);assert.equal(c.money,cash-140000);assert(pilotCertified("Robin Light Helicopter"));assert(!pilotCertified("Long-Range Jet"));
assert(staffFire("pilot").ok);c.staff.pilot={name:"Legacy",paidAge:c.age,trips:0};assert(!pilotCertified("Long-Range Jet"));assert.equal(pilotTrainCosts("Long-Range Jet").uplift,545000);assert(!useGarage(4,true).ok);
c.age++;exp=[];staffRenew(exp);assert.equal(exp[0][1],100000);assert.equal(pilotTrainCosts("Long-Range Jet").uplift,520000);
console.log("PASS aircraft-specific certification, training cost, two-pilot crew salary, fee, duplicate type, persistence, existing saves, already-certified hire, renewal");
`,{console,assert,Math,JSON});
