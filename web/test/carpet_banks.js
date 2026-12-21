// Red carpet and awards text banks are large, varied and filled in correctly.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("Test","Star","female",{country:"United States"});
for(const [k,n] of [["q",50],["qAward",30],["arrive",10],["arriveAward",8],["speech",8],["ansLabels",4],["arriveLabels",4]])assert(CARPET[k].length>=n,k);
for(const k of ["q","qAward","arrive","arriveAward","speech"])assert.equal(new Set(CARPET[k]).size,CARPET[k].length,k+" has duplicates");
for(const l of CARPET.arriveLabels)assert.equal(l.length,4);for(const l of CARPET.arriveAwardLabels)assert.equal(l.length,3);for(const l of CARPET.ansLabels)assert.equal(l.length,4);
assert(CARPET.arrive.every(t=>t.includes("{t}"))&&CARPET.arriveAward.every(t=>t.includes("{nm}")));
assert.equal(cfill(CARPET.arrive[0],{t:"Big Movie"}).includes("{"),false);
const seen=new Set();for(let i=0;i<300;i++)seen.add(pick(CARPET.q));assert(seen.size>=40,"questions vary: "+seen.size);
console.log("PASS carpet banks");
`,{console,assert});
