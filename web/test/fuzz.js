// Headless fuzz test: plays many random lives through the engine and checks invariants.
// Usage: node test/fuzz.js [lives] [mode]   mode: random (default) | idle | healthy | wild
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const ev=[];for(const f of fs.readdirSync(W+"/content").filter(f=>f.startsWith("events_")).sort())ev.push(...JSON.parse(fs.readFileSync(W+"/content/"+f)).events);
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const src=["data.js","art.js","art_fn.js","engine.js","actions.js","activities.js","meet.js","gigs.js","market.js","extras.js","luxury.js","work.js","music.js","politics.js","sports.js","producer.js","model.js","astro.js","street.js","dealer.js","mafia.js","studio.js","casino.js","loans.js","martial.js","races.js","dev.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
const N=+process.argv[2]||300,MODE=process.argv[3]||"random";
const harness=`
const EVENTS=__ev, JOBS=Array.isArray(__jobs)?__jobs:__jobs.jobs;
let fuzzSeed=12345;const fr=()=>{fuzzSeed=(fuzzSeed*1103515245+12345)&0x7fffffff;return fuzzSeed/0x7fffffff};
const fp=a=>a[Math.floor(fr()*a.length)];
function check(where){const c=C(),bad=[];
 const walk=(o,p)=>{if(typeof o==="number"&&!Number.isFinite(o))bad.push(p);else if(o&&typeof o==="object")for(const k in o)walk(o[k],p+"."+k)};walk(S,"S");
 for(const k of STATS)if(c.st[k]<0||c.st[k]>100||c.st[k]!==Math.round(c.st[k]))bad.push("stat "+k+"="+c.st[k]);
 for(const k of ["fit","stress","karma"])if(c[k]<0||c[k]>100)bad.push(k+"="+c[k]);
 if(!HOMES[c.home.type])bad.push("home "+c.home.type);
 const ids=c.people.map(p=>p.id);if(new Set(ids).size!==ids.length)bad.push("dup ids");
 if(c.prison&&(c.prison.left<0))bad.push("prison left<0");
 if(c.loan<0)bad.push("loan<0");if(c.ed.stage==="college"&&!PROGRAMS[c.ed.program])bad.push("bad program");
 if(c.job&&c.job.id&&JOBS.find(j=>j.id===c.job.id)){const j=JOBS.find(j=>j.id===c.job.id);}
 if(c.age<18&&c.home.type!=="parents"&&!c.prison)bad.push("kid not at home");
 for(const y of S.log)for(const e of y.e)if(typeof e[0]!=="string"||/undefined|NaN|\\{\\w+\\}/.test(e.join(" ")))bad.push("log: "+e.join(" | "));
 if(bad.length)throw new Error(where+" age "+c.age+": "+bad.slice(0,5).join("; "))}
const counts={};const bump=k=>counts[k]=(counts[k]||0)+1;
function randomAction(){const c=C(),a=c.age;
 const opts=[
  ()=>{const A=fp(ACTS);const rr=A.rows?A.rows():null;if(rr&&!rr.length)return{m:'',ok:false};const row=rr?fp(rr)[0]:undefined;return runAct(A.id,A.bets?row+"|"+fp(["100","1000","all"]):row)},
  ()=>lifestyleAct(fp(["diet","exercise","sleep","drink","smoke"]),fp(["junk","normal","healthy","none","light","regular","intense","short","social","heavy","yes","no"])),
  ()=>moneyAct(fp([rentHome,buyHome,sellHome,moveHome,buyCar,sellCar,invest,withdraw,moveCity,repairCar,sellItem,payLoan]),fp([...Object.keys(HOMES),...Object.keys(CARS),"0","1000","10000","all",...CITIES]),fr()<.5),
  ()=>{const sid=fp(Object.keys(STORES));const L=stock(sid);return L.length?moneyAct(buyListing,sid,fp(L).id,fp(["cash","mortgage"])):R("",false)},
  ()=>trainFight(),()=>fightMatch(fp([0,1,2,5])),()=>socJoin(fp(PLAT_ORDER.concat(["x"]))),()=>socPost(fp(PLAT_ORDER),fp(Object.keys(POSTS).concat(["x"])),fp([false,true])),()=>socBuy(fp(PLAT_ORDER),fp([0,1,2,3,9])),()=>socVerify(fp(PLAT_ORDER)),()=>{const r=socSponsor(fp(PLAT_ORDER));if(r.ask)socDeal(r.ask.ctx,fp([true,false]))},()=>fastTrack(fp(["bachelor","master"]),fp(MAJORS)),()=>applyJob(fp(JOBS.filter(j=>j.sector==="special")).id),
  ()=>doGig(fp(GIGS).id),()=>recruit(),()=>moneyAct(renovate,fp(["home","0","1"])),()=>moneyAct(sellProp,fp(["0","1"])),()=>moneyAct(useGarage,fp(["0","1"])),()=>moneyAct(sellGarage,fp(["0"])),
  ()=>{const j=fp(milJobs());return applyJob(j.id)},()=>{const j=fp(listings(true));return j?applyJob(j.id):R("",false)},
  ()=>crimeAct(fp(CRIMES).id),
  ()=>prisonAct(fp(Object.keys(PRISON_ACTS))),
  ()=>{const p=fp(alive());return p?interact(fp(personActions(p).length?personActions(p):["spend"]),p.id):R("",false)},
  ()=>{const j=fp(listings());return j?applyJob(j.id):R("",false)},()=>applyJob(fp(JOBS).id),()=>enrollProgram(fp(Object.keys(PROGRAMS)),fp(MAJORS)),
  ()=>fp([studyHard,skipClass,workHarder,promo,exam,retire,surrender])(),
  
  ()=>applyAnything(fp([{possible:true,text:"You did a thing.",stats:{mood:50,health:-99,fitness:"x"},money:1e12,closeness:[{name:(alive()[0]||{}).first,delta:500}],condition:"flu"},
    {possible:true,text:"You robbed a jewelry store.",money:50000,crime:{name:"robbery",severity:fp(["minor","serious","major"]),caught:fr()<.5}},
    {possible:false,text:"You can't.",reason:"Too young"},null,{text:5},fr()<.03?{possible:true,text:"You jumped off a cliff.",death:"a cliff dive"}:null]))];
 return fp(opts)()}
function healthyAction(){const c=C();if(c.age>=12){setHabit("diet","healthy");setHabit("exercise","regular")}
 if(c.age>=18&&!c.job){const j=JOBS.find(j=>jobQualified(j)&&!jobStop(j));if(j)applyJob(j.id)}
 if(c.st.energy>=15)runAct("doctor");return runAct("meditate")}
function wildAction(){const c=C();if(c.age>=13)setHabit("smoke","yes");if(c.age>=15)setHabit("drink","heavy");if(c.age>=12){setHabit("diet","junk");setHabit("exercise","none")}
 if(c.age>=14&&fr()<.3)crimeAct(fp(CRIMES.filter(k=>k.minAge<=c.age)).id);return runAct("party")}
const lives=[];
for(let n=0;n<__N;n++){newLife(null,null,null);S.rng=n*7919+1;
 while(C().alive&&C().age<130){
  for(let k=0;k<(__MODE==="idle"?0:4);k++){const r=__MODE==="healthy"?healthyAction():__MODE==="wild"?wildAction():randomAction();if(r&&r.ok)bump("ok");else bump("refused");check("action")}
  if(S.pending){const p=S.pending;const ok=p.choices.filter(x=>x.ok);if(!ok.length)throw new Error("no valid choice in "+(p.id||p.kind));choose(fp(ok).i);bump(p.kind)}
  ageUp();check("ageUp");
  if(C().prison)bump("prisonYear");if(C().fugitive)bump("fugitiveYear");}
 const c=C();lives.push({age:c.age,cause:c.cause,net:netWorth(),record:c.record,conds:c.conds.slice(),habits:c.habits,peak:S.peakNet,prison:S.yearsInPrison,kids:c.people.filter(p=>p.rel==="child").length})}
const ages=lives.map(l=>l.age).sort((a,b)=>a-b),avg=ages.reduce((s,x)=>s+x,0)/ages.length;
const causes={};lives.forEach(l=>{const k=(l.cause||"?").replace(/complications from /,"c: ");causes[k]=(causes[k]||0)+1});
const med=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
console.log(JSON.stringify({mode:__MODE,lives:__N,avgAge:+avg.toFixed(1),median:ages[ages.length>>1],min:ages[0],max:ages[ages.length-1],
 under30:lives.filter(l=>l.age<30).length,medianNet:med(lives.map(l=>l.net)),medianPeak:med(lives.map(l=>l.peak)),everPrison:lives.filter(l=>l.prison).length,avgKids:+(lives.reduce((s,l)=>s+l.kids,0)/__N).toFixed(2),counts,
 topCauses:Object.entries(causes).sort((a,b)=>b[1]-a[1]).slice(0,12)},null,1))`;
vm.runInNewContext(src+"\n"+harness,{__ev:ev,__jobs:jobs,__N:N,__MODE:MODE,console,Math,JSON});
