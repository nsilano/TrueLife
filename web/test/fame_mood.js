// Public reputation affects visible fame (including at 100) and actual mood on every choice/action.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
function fresh(renown=80){
 newLife("Test","Actor","female",{country:"United States"});S.pending=null;S.pq=[];S.verdict=null;
 const c=C();c.age=35;c.money=100000;c.actor={skill:80,renown,credits:[],rep:60};c.st.mood=50;return c;
}
function scandal(i,seed=4,renown=80){
 const c=fresh(renown);S.pending={kind:"scandal",ctx:{cost:25000},choices:opts("Apologize","Deny","Lay low","PR")};S.rng=seed;
 const b=clone(c),f=fame();choose(i);return {f:fame()-f,m:c.st.mood-50,rep:c.actor.rep,changes:statChanges(b,c,f)};
}
let r=scandal(1);assert.equal(r.f,-16);assert.equal(r.m,-13);assert.equal(r.rep,46);
assert(r.changes.some(x=>x.l==="Fame"&&x.d===-16));assert(r.changes.some(x=>x.l==="Mood"&&x.d===-13));
assert.equal(scandal(0).f,-2);assert.equal(scandal(1,910).f,1);for(let s=1;s<30;s++)assert([-1,-8].includes(scandal(2,s).f));assert([0,1].includes(scandal(3).f));
assert.equal(scandal(1,4,100).f,-16);
let c=fresh(100);socJoin("tiktok");socAcc("tiktok").f=1e8;c.st.mood=50;
assert.equal(fame(),100);assert(fameBase()>100);assert.equal(publicFameChange(-16),-16);assert.equal(fame(),84);
assert.equal(publicFameChange(50),11);assert.equal(fame(),95);publicFameChange(40);
let a=act(0,()=>{publicFameChange(0);return R("No headroom")});assert.equal(c.st.mood,50);
c=fresh();c.fameDev=80;S.rng=4;a=fameAction("crash|confirm");assert(a.ok);assert.equal(fame(),70);assert.equal(c.st.mood,42);
c=fresh();present(EVENTS.find(e=>e.id==="f_scam_brand"));choose(2);assert.equal(fame(),68);assert.equal(c.st.mood,40);
c=fresh();S.pending={kind:"carpet",step:1,ctx:{},choices:opts("Humble","Joke","Hype","Gossip")};S.rng=4;choose(3);assert.equal(fame(),72);assert.equal(c.st.mood,44);
c=fresh();S.pending={kind:"award",step:2,sl:[0,100,100],choices:opts("Speech")};S.rng=4;choose(0);assert(fame()<80&&c.st.mood<50);
c=fresh(0);act(0,()=>{publicFameChange(4);return R("Publicity")});assert.equal(fame(),2);assert.equal(c.st.mood,51);
console.log("PASS scandal outcomes, fame/mood bars, 100% fame and multiple sources, crash out, generic scandal, red carpet, awards and first recognition");
`,{assert,console});
