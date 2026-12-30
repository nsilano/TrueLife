// Vacation planning offers an owned, pilot-certified private jet as a travel class.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("Test","Pilot","female",{country:"United States"});
const c=C();c.age=40;c.money=1e9;c.garage=[{kind:"plane",name:"Gulfstream G650ER",cls:"Jet",cost:6e7,value:6e7,cond:90,bought:35,up:.035,fix:6000,dep:.04}];
assert.equal(jetTrips().length,0,"no pilot, no jet option");
c.staff=c.staff||{};c.staff.pilot={name:"Cap",paidAge:c.age,trips:0,certs:[]};assert.equal(jetTrips().length,0,"uncertified pilot");
c.staff.pilot.certs=["Gulfstream G650ER"];assert.equal(jetTrips().length,1);
const O=destOf("lisbon"),fee=staffFee("pilot",c.garage[0]),fuel=120000,km=O.km;
assert.equal(tripCost("vacation","lisbon","jet0"),Math.round(O.base*2.2/10)*10+Math.round(2*(fuel*Math.max(.5,km/2000)+fee*Math.max(1,km/4000))));
assert.equal(tripCost("cruise","fjords","jet0"),0,"cruise has no jet");
const m0=c.money,r=vacation("vacation|lisbon|jet0");assert(r.ok!==false&&/flew you there in your Gulfstream G650ER/.test(r.text||r.msg||JSON.stringify(r)),JSON.stringify(r));
assert.equal(m0-c.money,tripCost("vacation","lisbon","jet0"));assert.equal(c.staff.pilot.trips,1);
console.log("PASS jet vacation");
`,{console,assert});
