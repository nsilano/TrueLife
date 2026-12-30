// Learning by age: classes and practice teach the young a lot and taper off with the years, and every prompt promises what it really gives.
const fs=require("fs"),vm=require("vm"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const devopen=require("./devopen");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),engine=h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"));
vm.runInNewContext(engine+`
var ui={};const fresh=(age,o={})=>{newLife("Test","Person","female",{country:"United States"});S.pending=null;S.pq=[];const c=C();Object.assign(c,{age,money:1e7,drvAsked:true,knack:50,conds:[],...o});c.ed.stage=age<18?"high":"finished";for(const k in c.st)c.st[k]=70;c.st.energy=100;c.fit=60;c.stress=10;c.yr.uses={};c.actor={skill:0,renown:0,credits:[],agent:null};return c};
// The curve never rises with age and never reaches zero
let last=9;for(let a=0;a<=120;a++){const m=learnMul(a);assert(m<=last&&m>=.2,a+" "+m);last=m;assert(learnWord(a))}
assert.equal(learnMul(10),1.5);assert.equal(learnMul(28),1);assert.equal(learnMul(55),.5);assert.equal(learnMul(120),.2);
// The same practice is worth less every decade, for every skill
const avg=(age,f,n=400)=>{let t=0;for(let i=0;i<n;i++){const c=fresh(age);t+=f(c)}return t/n};
const W={acting:c=>{c.yr.uses={};actorAction(c.age<18?"paylesson":"train");return c.actor.skill},hobby:c=>{hobby("cooking");return c.skills.cooking},music:c=>{hobby("music");return c.skills.music},
 writing:c=>{for(let i=0;i<9;i++)writeGain(5);return c.skills.writing},fight:c=>{trainFight();return c.fight.skill},workshop:c=>{c.dir=null;const d=dirD(),w=d.skill;dirAction("class");return d.skill-w},set:c=>{c.dir=null;const d=dirD(),w=d.skill;dirAction("assist");return d.skill-w}};
for(const k in W){const L=[16,28,45,60,80].map(a=>k==="fight"&&a>46?null:avg(a,W[k])).filter(x=>x!=null);console.log(k.padEnd(9),L.map(x=>x.toFixed(1)).join("  "));assert(L.every((x,i)=>x>0&&(!i||x<L[i-1])),k+" "+L)}
const mart=a=>avg(a,c=>{martialClass("judo");return martialXp("judo")},100);assert(Math.abs(mart(16)-mart(28))<6&&mart(60)<mart(28)*.5&&mart(80)>20);
// The promise on the prompt is what you get
for(const a of [12,18,28,40,55,70,90]){fresh(a);const t=learnText(6),L=(t.match(/\\d+/g)||[]).map(Number),lo=t.startsWith("Up to")?0:L[0],hi=L.at(-1);for(let i=0;i<200;i++){const g=learnGain(6);assert(g>=lo&&g<=hi,a+" "+t+" "+g)}}
// Old people can still learn, never lose skill, and hear why when nothing sticks
let c=fresh(80),none=0;for(let i=0;i<200;i++){c=fresh(80);c.actor.skill=30;const r=actorAction("train");assert(c.actor.skill>=30);if(c.actor.skill===30){none++;assert(r.m.includes(LEARN_NONE))}else assert(r.m.includes("+"+(c.actor.skill-30)+", now "+c.actor.skill))}
c=fresh(80);let y=0;while(c.actor.skill<100&&y<200){c.yr.uses={};for(let i=0;i<3;i++)actorAction("train");y++}assert(y<200&&y>20,"mastery at 80 takes "+y);
c=fresh(14);let z=0;while(c.actor.skill<100&&z<50){c.yr.uses={};for(let i=0;i<3;i++)actorAction("paylesson");z++}assert(z<=4,z);console.log("years of classes to 100: age 14",z+", age 80",y);
// Caps hold, and skills above a workshop's cap never drop
c=fresh(16);c.skills.art=99;hobby("art");assert.equal(c.skills.art,100);assert.equal(learnTo({skill:90},6,70),0);
`,{console,assert});
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:2}),E=[];p.on("pageerror",e=>E.push(e.message));
 const i=h.lastIndexOf("}"),f=(process.env.SHOT_DIR||"/tmp")+"/learn_page.html";fs.writeFileSync(f,h.slice(0,i)+";window.T={ev:x=>eval(x)};"+h.slice(i));
 await p.goto("file://"+f);await p.click('[data-a="born"]');const ev=s=>p.evaluate(x=>T.ev(x),s),shot=n=>process.env.SHOT_DIR&&p.screenshot({path:process.env.SHOT_DIR+"/learn_"+n+".png"});
 for(const age of [13,60]){await ev(`ui.modal=null;S.pending=null;S.pq=[];Object.assign(C(),{age:${age},money:90000,drvAsked:true});C().yr.uses={};C().st.energy=100;C().ed.stage="${age<18?"middle":"finished"}";ui.stack=[{id:"activities"},{id:"group",arg:"mindbody"}];renderMain()`);
  await p.click('[data-a="casting"][data-x="lesson"]');await p.waitForTimeout(400);const t=await p.innerText("#mdl");assert(t.includes("Skill gain at "+age)&&(age===13?/\+9/:/\+2 to \+3/).test(t),t);
  assert(await p.locator("#mdl").evaluate(m=>m.scrollHeight<=m.clientHeight+1&&m.getBoundingClientRect().bottom<=667),"fits");await shot("class"+age);await p.click('[data-a="casting"][data-x="cancel"]');
  await ev(`ui.modal=null;ui.stack=[{id:"activities"},{id:"group",arg:"hobbies"}];renderMain()`);assert((await p.innerText("#pgbody")).includes("Learning speed at "+age));await p.waitForTimeout(600);await shot("hobbies"+age)}
 await ev(`ui.stack=[];renderMain()`);await p.click("#devtab");await devopen(p,'#dev [data-x="skills|50"]');await p.click('#dev [data-x="skills|50"]');assert(await ev(`C().skills.art===50&&C().actor.skill===50&&C().fight.skill===50`));await ev(`yrBump("actingClass")`);await p.click('#dev [data-x="classes"]');assert(await ev(`yrCount("actingClass")===0`));await p.click('#dev [data-x="skills|0"]');assert(await ev(`C().skills.art===0`));assert((await p.innerText("#dev")).toLowerCase().includes("learning by age"));
 await p.locator('#dev [data-x="skills|0"]').scrollIntoViewIfNeeded();await shot("dev");assert.deepEqual(E,[]);await b.close();console.log("PASS learning by age: curve, every skill, honest prompts, caps, screens and dev buttons")})().catch(e=>{console.error(e);process.exit(1)});
