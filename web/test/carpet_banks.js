// Red carpet and awards text banks are large, varied and filled in correctly.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("Test","Star","female",{country:"United States"});
for(const [k,n] of [["q",50],["qAward",30],["arrive",10],["arriveAward",8],["speech",8],["ansLabels",4],["ansLabels",4]])assert(CARPET[k].length>=n,k);
for(const k of ["q","qAward","arrive","arriveAward","speech"])assert.equal(new Set(CARPET[k]).size,CARPET[k].length,k+" has duplicates");
for(const l of CARPET.ansLabels)assert.equal(l.length,4);
assert(CARPET.arrive.every(t=>t.includes("{t}")&&!t.includes("?"))&&CARPET.arriveAward.every(t=>t.includes("{nm}")));
assert.equal(cfill(CARPET.arrive[0],{t:"Big Movie"}).includes("{"),false);
const seen=new Set();for(let i=0;i<300;i++)seen.add(pick(CARPET.q));assert(seen.size>=40,"questions vary: "+seen.size);
c0();function c0(){const c=C();c.age=30;c.actor=c.actor||{skill:50,credits:[],rep:50};c.st.fame=80;S.pending=null;S.pq=[];c.yr={};
 premierePrompt({title:"Big Movie",part:"a spy",role:"Lead",cast:[]},false);
 const p=S.pending||S.pq[0];assert(p&&p.kind==="carpet"&&p.step===1&&p.choices.length===4&&/"[^"]+" What do you say\?/.test(p.text)&&/Big Movie/.test(p.text),"one combined premiere prompt");
 S.pending=null;S.pq=[];resolveCarpet(p,0);assert(!S.pending&&S.verdict,"answering finishes the premiere (no extra prompt)")}
console.log("PASS carpet banks");
`,{console,assert});
