// Real aircraft: basic vs luxury dealers, price bands, art mapping, and no garage cap.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("Test","Pilot","female",{country:"United States"});
const std=PLANES.map(x=>x[0]),lux=PLANES_LUX.map(x=>x[0]);
assert(std.some(n=>/Cessna/.test(n))&&!std.some(n=>/Gulfstream|Boeing/.test(n)),"basic dealer");
assert(lux.some(n=>/Gulfstream/.test(n))&&lux.some(n=>/737/.test(n))&&lux.some(n=>/747/.test(n)),"luxury dealer");
assert(STORES.air.tier==="std"&&STORES.air_lux.tier==="lux");
assert(Math.max(...PLANES.map(x=>x[2]))<4e6&&Math.max(...PLANES_LUX.map(x=>x[2]))>4e8,"price bands");
assert.equal(rideArt("plane","Cessna 172 Skyhawk","Propeller"),"plane_prop");assert.equal(rideArt("plane","Gulfstream G700","Jet"),"plane_long_range");
assert.equal(rideArt("plane","Boeing 747-8 Intercontinental","Jet"),"plane_long_range");assert.equal(rideArt("plane","Cessna 208 Caravan","Propeller"),"plane_turboprop");
const c=C();c.age=40;c.money=5e9;c.lic.pilot=true;c.garage=[];
for(let i=0;i<9;i++)c.garage.push({kind:"plane",name:"x"+i,cls:"Propeller",cost:1,value:1,cond:80,bought:30,up:.035,fix:6000,dep:.04});
for(const id of ["air","air_lux"])assert(stock(id).every(L=>std.concat(lux).includes(L.name)),id+" stock uses real models");
assert(stock("air").every(L=>std.includes(L.name))&&stock("air_lux").every(L=>lux.includes(L.name)),"stock separated");
const L=stock("air_lux")[0];buyListing("air_lux",L.id);assert.equal(c.garage.length,10,"no garage cap");
console.log("PASS aircraft dealers");
`,{console,assert});
