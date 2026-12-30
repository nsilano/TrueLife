const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
function reset(age=6){newLife("Child","Actor","female",{country:"United States"});S.pending=null;C().age=age;C().ed.stage="elementary";return C()}
let c=reset(5);assert(!devChildActor().ok);c.age=9;assert(!devChildActor().ok);
c=reset();assert(devChildActor().ok);assert.equal(S.pending.kind,"childactor");choose(1);assert(!c.actor.childStarted);assert(!devChildActor().ok);
c=reset();assert(devChildActor().ok);choose(0);assert(childActorActive());assert(parentSocial());assert.equal(c.actor.skill,4);assert.equal(Object.keys(soc().acc).length,2);assert(!socJoin("tiktok").ok);assert(!socPostAsk("instagram").ok);assert(!actorAction("agent").ok);assert.equal(socialIncome(),0);
S.rng=123456;const initialFollowers=socTotal();let total=0;
for(let age=7;age<=17;age++){c.age=age;c.yr=newYear();let before=c.money,oldSkill=c.actor.skill;childActorYear();let paid=actingPaid();assert.equal(c.money-before,paid);total+=paid;assert(c.actor.skill>=oldSkill+3);if(age<16)assert(parentSocial());else assert(!parentSocial());}
assert(c.actor.credits.length>=1);assert(c.actor.credits.every(x=>x.child&&x.rate===x.net+x.parentShare&&x.net===Math.round(x.rate*.3)));assert(total>0);assert(socTotal()>initialFollowers);assert(c.actor.renown>0&&c.actor.renown<=40);
const skills=c.actor.skill,credits=c.actor.credits.length;S=JSON.parse(JSON.stringify(S));c=C();c.age=18;childActorYear();assert(!childActorActive());assert.equal(c.actor.skill,skills);assert.equal(c.actor.credits.length,credits);if(credits>=3)assert.equal(c.actor.agent,0);assert(!socialStop());assert(castingBoard("film").some(x=>!castingOdds(c.actor,x).reason));
c=reset();devChildActor();choose(0);assert(actorAction("childQuit").ask);assert(actorAction("childQuitConfirm").ok);assert(!childActorActive());assert(parentSocial());let count=c.actor.credits.length;c.age=7;childActorYear();assert.equal(c.actor.credits.length,count);
c=reset();devChildActor();choose(0);c.people.filter(x=>["mother","father"].includes(x.rel)).forEach(x=>x.alive=false);c.age=7;childActorYear();assert(!childActorActive());
c=reset();devChildActor();choose(0);S.rng=123456;const old=c.actor.skill;ageUp();assert(C().actor.skill>old);assert.equal(C().age,7);assert(C().actor.childActive);
let offers=0;for(let i=0;i<3000;i++){c=reset();S.rng=(i*2654435761)|0;if(childActorOffer())offers++}assert(offers>=4&&offers<=30,offers);
console.log("PASS child offer rarity, age limits, decline, skill, net/parent split, supervised accounts, transition, persistence, quit and orphan handling",offers);
`,{assert,console,Date});
