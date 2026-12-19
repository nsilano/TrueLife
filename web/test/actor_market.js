const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("fs");
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage({viewport:{width:375,height:667}}),errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  const path=(process.env.SHOT_DIR||"/tmp")+"/actor_market.html",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");
  fs.writeFileSync(path,h.slice(0,i)+";window.T={C,S:()=>S,castingBoard,castingOdds,actorAuditionLimit,actorRatePercent,actorAction};"+h.slice(i));
  await p.goto("file://"+path);
  const result=await p.evaluate(()=>{
   const {C,S,castingBoard,castingOdds,actorAuditionLimit,actorRatePercent,actorAction}=T,c=C();
   c.age=30;c.alive=true;c.money=100000;c.yr.uses={};c.fameDev=0;
   const a=c.actor={skill:0,renown:0,credits:[],agent:null};
   const r=()=>castingBoard("film").find(x=>x.tier===1);
   const out={zero:castingOdds(a,r()).book,novice:actorRatePercent(),baseCalls:castingBoard("film").length,baseLimit:actorAuditionLimit()};
   a.agent=2;out.agentZero=castingOdds(a,r()).book;a.agent=null;
   a.credits=[{role:"Extra",age:29,net:400}];a.skill=15;
   out.low=castingOdds(a,r());out.lowRate=r().rate;
   a.agent=1;out.agent=castingOdds(a,r());a.agent=null;
   a.skill=90;out.skill=castingOdds(a,r());out.skillRate=r().rate;
   c.fameDev=80;out.fameRate=r().rate;out.fameOdds=castingOdds(a,r());
   a.credits.push(...Array.from({length:4},()=>({role:"Supporting",age:29,net:1000})));
   out.star=castingOdds(a,r());out.starRate=r().rate;out.starCalls=castingBoard("film").length;out.starLimit=actorAuditionLimit();
   a.agent=2;out.starAgent=castingOdds(a,r());
   const premium=castingBoard("film")[15];S().rng=910;
   out.offer=!!actorAction("read|"+premium.key).ask;out.quote=premium.rate;
   c.fameDev=0;a.skill=0;a.agent=null;
   out.locked=castingBoard("film").find(x=>x.key===premium.key)?.rate;
   const before=c.money;out.signed=actorAction("take|"+premium.key).ok;out.earned=c.money-before;
   return out;
  });
  assert.equal(result.zero,0);assert.equal(result.agentZero,0);
  assert(result.agent.callback>result.low.callback*5);assert(result.skill.book>result.low.book);assert(result.skillRate>result.lowRate);
  assert(result.fameRate>result.skillRate);assert(result.fameOdds.callback>result.skill.callback);
  assert(result.starRate>result.fameRate);assert(result.star.book>=result.fameOdds.book);
  assert.equal(result.baseCalls,10);assert.equal(result.starCalls,16);assert(result.starLimit>result.baseLimit);
  assert(result.starAgent.callback>=result.star.callback);assert(result.offer);assert.equal(result.locked,result.quote);
  assert(result.signed);assert.equal(result.earned,result.quote-Math.round(result.quote*.16));
  assert.deepEqual(errors,[]);console.log("PASS acting market: skills, fame, experience, representation, additional calls, saved quote and commission",JSON.stringify(result));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
