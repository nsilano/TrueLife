// Vacation destinations: a big bank, a fresh sample each time, and costs that scale with distance and class.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("T","P","female",{country:"United States"});const c=C();c.age=30;c.money=1e9;c.city="New York";
assert(DEST.length>=100&&new Set(DEST.map(d=>d[0])).size===DEST.length,"bank size and unique keys");
for(const n of ["Las Vegas","New York","Tokyo","Paris","Sydney","Dubai"])assert(DEST.some(d=>d[1].startsWith(n)),n);
const a=tripSample(),b=tripSample();assert.equal(a.length,8);assert.equal(new Set(a).size,8);assert(!a.includes("new_york"),"not your own city");
let nd=0;for(let i=0;i<10;i++)if(tripSample().join()!==a.join())nd++;assert(nd>=8,"sample refreshes");
assert(a.some(k=>destOf(k).km<2500),"includes something near home");
const near=destOf("boston").km,far=destOf("tokyo").km;assert(near<500&&far>9000,"distance: "+near+" "+far);
assert(tripCost("vacation","tokyo","economy")>tripCost("vacation","boston","economy")+500,"far costs more");
assert(tripCost("vacation","tokyo","first")>tripCost("vacation","tokyo","economy")*3,"class scales");
assert(tripCost("vacation","tokyo","budget")<tripCost("vacation","tokyo","economy"));
c.city="Tokyo";assert(destOf("tokyo").km<50&&destOf("boston").km>9000,"home position follows the city");
c.city="Nowhere";c.country="Japan";assert(destOf("osaka").km>300&&destOf("osaka").km<600,"country fallback");
c.city="New York";const m0=c.money;c.st.energy=100;const r=vacation("vacation|las_vegas|economy");assert(r.ok!==false,JSON.stringify(r));assert.equal(m0-c.money,tripCost("vacation","las_vegas","economy"));
assert(tripCost("vacation","lisbon","economy")>0&&destOf("alps"),"old keys still work");
console.log("PASS trip bank");
`,{console,assert});
