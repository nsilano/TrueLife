// Headless play-test: plays N lives (default 100) with ten different strategies through the real engine,
// checks many invariants after every action and every age-up, and reports the bugs it finds.
// Usage: node test/playtest.js [lives=100] [seed=1]
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const ev=[];for(const f of fs.readdirSync(W+"/content").filter(f=>f.startsWith("events_")).sort())ev.push(...JSON.parse(fs.readFileSync(W+"/content/"+f)).events);
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const build=fs.readFileSync(W+"/build.py","utf8");const files=[...build.match(/ENGINE = \[(.*?)\]/s)[1].matchAll(/"([^"]+)"/g)].map(m=>m[1]);
const src=files.map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
const N=+process.argv[2]||100,SEED=+process.argv[3]||1;
const harness=`
const EVENTS=__ev, JOBS=Array.isArray(__jobs)?__jobs:__jobs.jobs;
let fz=__SEED*7919+13;const fr=()=>{fz=(fz*1103515245+12345)&0x7fffffff;return fz/0x7fffffff};
const fp=a=>a.length?a[Math.floor(fr()*a.length)]:undefined;
const BUGS={};let CTX="";
function bug(sig,detail){const k=sig;const b=BUGS[k]||(BUGS[k]={n:0,first:null,strategies:{}});b.n++;b.strategies[CTX.split(" ")[0]]=1;if(!b.first)b.first=CTX+" :: "+String(detail||"").slice(0,300)}
const T={ev:{},evBad:{},talk:{good:0,bad:0,blow:0},spend:{good:0,bad:0},comp:{good:0,bad:0},nolic:{fired:0,bad:0},trials:0,verdicts:{},prisonEntries:0,stolen:0,acting:{signed:0,credits:0,tvSeasons:0},fameMax:0,fameLives:0,social:{accts:0},gifts:0,heirs:0,pulled:{ticket:0,arrest:0}};
// ---- instrumentation
const _happen=happen,_present=present;
function evNeg(e){const l=[e.effects,...(e.choices||[]).map(c=>c.effects)].filter(Boolean);return l.some(x=>(x.stats&&x.stats.mood<0)||x.money<0||(x.stats&&x.stats.health<0))}
happen=function(e){T.ev[e.cat||"?"]=(T.ev[e.cat||"?"]||0)+1;if(evNeg(e))T.evBad[e.cat||"?"]=(T.evBad[e.cat||"?"]||0)+1;return _happen.apply(this,arguments)};
present=function(e){T.ev[e.cat||"?"]=(T.ev[e.cat||"?"]||0)+1;if(evNeg(e))T.evBad[e.cat||"?"]=(T.evBad[e.cat||"?"]||0)+1;return _present.apply(this,arguments)};
const _nle=noLicenseEvent;noLicenseEvent=function(){const c=C(),had=!!S.pending,r=_nle.apply(this,arguments);if(r){T.nolic.fired++;const own=!!(c.car||(c.cars||[]).length);if(c.license||!own||c.prison||c.age<14){T.nolic.bad++;bug("NOLICENSE EVENT fired when it shouldn't (license="+c.license+" owns="+own+" prison="+!!c.prison+" age="+c.age+")")}}return r};
const _rp=resolvePlea;resolvePlea=function(p,i){const c=C(),tot=()=>Object.values(c.hist||{}).reduce((a,h)=>a+h.n,0),b=tot(),ch0=S.case?S.case.charges.length:0;S.verdict=null;const r=_rp.apply(this,arguments);const d=tot()-b,t=S.verdict&&S.verdict.title||"";T.verdicts[t.split(":")[0]]=(T.verdicts[t.split(":")[0]]||0)+1;
 if(/^Guilty|Fined/.test(t)&&d<1)bug("PRIORS guilty verdict added no prior",t);if(/Not Guilty|Acquit|Free/i.test(t)&&d>0)bug("PRIORS acquittal added a prior",t);if(!t&&S.case===null&&ch0)bug("PLEA no verdict shown","");return r};
const _st=startTrial;startTrial=function(name,years,text,o){T.trials++;const c=C(),pr=priors(name);const r=_st.apply(this,arguments);if(S.case){const k=S.case;if(k.years[1]<k.years[0])bug("TRIAL years inverted",JSON.stringify(k.years));if(pr>=6&&!k.juv&&k.years[1]>0&&k.years[0]<1&&years[1]<=0)bug("6+ priors fine-only charge not raised to jail",JSON.stringify(k.years))}return r};
const _stp=sendToPrison;sendToPrison=function(y,cr){T.prisonEntries++;const kk=y>=60?'life':y>=15?'15+':y>=8?'8-14':y>=3?'3-7':'1-2';(T.sentBuckets||(T.sentBuckets={}))[kk]=(T.sentBuckets[kk]||0)+1;T.sentTotal=(T.sentTotal||0)+Math.min(y,60);if(!(y>=1))bug("SENTENCE <1 year sent to prison",y);return _stp.apply(this,arguments)};
const _ssd=sellStolen;
T.act={};const AC=(k,n=1)=>{T.act[k]=(T.act[k]||0)+n};
const _aa=actorAction;actorAction=function(cmd){const a=C().actor,wasG=!!(a&&a.guild),n0=a?a.credits.length:0;const r=_aa.apply(this,arguments);const a2=C().actor;if(a2&&a2.credits.length>n0)AC("credit_"+a2.credits[0].role);if(/^guildJoin/.test(cmd)&&a2&&a2.guild&&!wasG)AC("guildJoined");if(/^prRepDo/.test(cmd)&&r&&r.ok)AC("prRepairs");return r};
const _fc=franchiseCheck;franchiseCheck=function(){const a=C().actor,n0=((a&&a.fr)||[]).length;const r=_fc.apply(this,arguments);const b=C().actor;AC("frOffers",((b&&b.fr)||[]).length-n0);return r};
const _rb=rebootCheck;rebootCheck=function(){const a=C().actor,n0=((a&&a.fr)||[]).length;const r=_rb.apply(this,arguments);const b=C().actor;AC("rebootOffers",((b&&b.fr)||[]).length-n0);return r};
const _sc=seedCast;seedCast=function(s,fr){AC("frBooked_"+fr.kind);return _sc.apply(this,arguments)};
const _ar=awardResolve;awardResolve=function(p,att){const a=C().actor,n0=((a&&a.awards)||[]).length,w0=((a&&a.awards)||[]).filter(x=>x.won).length;const r=_ar.apply(this,arguments);const b=C().actor,aw=(b&&b.awards)||[];AC("awardNoms",aw.length-n0);AC("awardWins",aw.filter(x=>x.won).length-w0);AC(att?"ceremonyAttended":"ceremonySkipped");return r};
const _ay=actorYear;actorYear=function(){const r=_ay.apply(this,arguments);const a=C().actor;if(a&&a.residLast>0){AC("residualYears");AC("residualTotal",a.residLast)}if(a&&a.guild)AC("guildYears");return r};
// ---- invariants
function check(where){const _nw=netWorth();if(_nw>1e12){const c=C();bug("NETWORTH over $1 trillion","money="+Math.round(c.money)+" invest="+Math.round(c.invest)+" home="+Math.round(homeEquity())+" props="+Math.round(propsEquity())+" garage="+Math.round(garageValue())+" cars="+allCars().reduce((s,k)=>s+(k.value||0),0)+" items="+c.items.reduce((s,i)=>s+itemValue(i),0)+JSON.stringify(c.items.slice().sort((a,b)=>itemValue(b)-itemValue(a)).slice(0,2).map(i=>({id:i.id,cost:i.cost,bought:i.bought,hold:i.hold,fine:i.fine,fake:i.fake,dep:i.dep,n:c.items.length})))+" loan="+c.loan+" loans="+JSON.stringify((c.loans||[]).map(l=>l.bal))+" age="+c.age+" fame="+fame()+" followers="+(c.social&&c.social.followers)+" job="+(c.job&&c.job.salary))}
const c=C(),bad=[];
 const walk=(o,p,d)=>{if(d>6)return;if(typeof o==="number"&&!Number.isFinite(o))bad.push("NaN/Infinity at "+p);else if(o&&typeof o==="object")for(const k in o)walk(o[k],p+"."+k,d+1)};walk(S,"S",0);
 for(const k of STATS)if(c.st[k]<0||c.st[k]>100||c.st[k]!==Math.round(c.st[k]))bad.push("stat "+k+"="+c.st[k]);
 for(const k of ["fit","stress","karma"])if(c[k]<0||c[k]>100)bad.push(k+"="+c[k]);
 if(c.looks<0||c.looks>100)bad.push("looks="+c.looks);
 if(!HOMES[c.home.type])bad.push("home "+c.home.type);
 const ids=c.people.map(p=>p.id);if(new Set(ids).size!==ids.length)bad.push("duplicate person ids");
 if(c.prison&&c.prison.left<0)bad.push("prison left<0");
 if(c.prison&&c.fugitive)bad.push("in prison AND fugitive");
 if(c.prison&&c.job&&!c.job.prisonJob)bad.push("outside job while in prison: "+(c.job.title||c.job.id));
 if(c.age<18&&c.home.type!=="parents"&&!c.prison&&!c.emancipated)bad.push("kid not at home: home="+c.home.type+" fugitive="+c.fugitive+" esc="+JSON.stringify(c.esc||null)+" prisonYrs="+S.yearsInPrison+" lastLog="+JSON.stringify((S.log[S.log.length-1]||{e:[]}).e.slice(-4)));
 if(c.loan<0)bad.push("loan<0");
 if(c.record<0)bad.push("record<0");
 if(c.hist)for(const k in c.hist){const e=c.hist[k];if(!(e.n>=1)||e.fines+e.jail!==e.n)bad.push("bad hist "+k+JSON.stringify(e))}
 if(c.actor){const a=c.actor;if(a.rep!=null&&(!Number.isInteger(a.rep)||a.rep<0||a.rep>100))bad.push("actor rep="+a.rep);if(a.guild!=null&&a.guild!==0&&a.guild!==1&&a.guild!==true&&a.guild!==false)bad.push("guild="+a.guild);for(const w of a.awards||[])if(!w.cat||!w.title||typeof w.won!=="boolean"||!(w.age>=0))bad.push("bad award "+JSON.stringify(w));for(const f of a.fr||[]){if(!f.title||!(f.rate>0)||!(f.exp>=c.age-0)&&where==="ageUp")bad.push("bad franchise offer "+JSON.stringify(f).slice(0,120));if(f.exp<c.age-1)bad.push("expired franchise offer kept")}for(const x of a.credits){if(x.noms!=null&&(x.wins>x.noms))bad.push("wins>noms on "+x.title);if(x.role==="Reality"&&x.genre!=="Reality")bad.push("reality credit genre");if(!Number.isFinite(x.net))bad.push("credit net "+x.title)}if(typecast(a)&&!genreCounts(a)[typecast(a)])bad.push("typecast genre without credits");if(blackballed()){for(const kd of ["film","tv"])for(const r of castingBoard(kd)){if(r.fr)bad.push("franchise offer shown while blackballed");else if(r.tier&&!castingOdds(a,r).reason)bad.push("blackballed but a role is open: "+r.title)}}if(where==="ageUp"){AC("actorYears");if(blackballed())AC("blackballedYears");if(typecast(a))AC("typecastYears");if(a.rep!=null)T.act.minRep=Math.min(T.act.minRep==null?100:T.act.minRep,a.rep)}if(c.stalk!=null&&typeof c.stalk!=="number"&&typeof c.stalk!=="boolean")bad.push("stalk="+c.stalk);if(a.renown<0||a.renown>100)bad.push("renown="+a.renown);if(a.skill<0||a.skill>100)bad.push("acting skill="+a.skill);if(c.age<8&&a.skill>0)void 0;if(!c.actor.childActive&&!(c.actor.credits||[]).some(x=>x.child))if(a.credits.some(x=>x.role!=="Extra"&&c.age<14))bad.push("speaking credit before 14")}
 const f=fame();if(!(f>=0&&f<=100))bad.push("fame="+f);
 if(c.social&&c.social.acc){let sum=0;for(const k in c.social.acc){const a=c.social.acc[k];if(a.f<0||a.fake<0)bad.push("negative followers "+k);sum+=accTotal(a)}if(c.social.followers!==socTotal()&&Math.abs(c.social.followers-socTotal())>0)bad.push("social.followers "+c.social.followers+" != socTotal "+socTotal());if(!(c.actor&&(c.actor.childActive||(c.actor.credits||[]).some(x=>x.child))))if(c.age<13&&Object.keys(c.social.acc).length)bad.push("kid under 13 has a social account")}
 const cars=allCars();if(cars.length>7)bad.push("too many cars "+cars.length);if(new Set(cars).size!==cars.length)bad.push("same car object twice");
 for(const k of cars){if(!(k.value>=0))bad.push("car value "+k.value);if(k.stolen&&!k.name)bad.push("stolen car without name")}
 if(c.car&&c.age<16&&!c.prison)bad.push("owns a car under 16: age "+c.age);
 if(!c.alive&&!c.cause)bad.push("dead without cause");
 if(S.case&&!S.pending&&!S.verdict&&where==="ageUp")bad.push("court case left open after a year: "+JSON.stringify({crime:S.case.crime,charges:S.case.charges,years:S.case.years,pq:(S.pq||[]).length,prison:!!c.prison,fug:c.fugitive,lastLog:(S.log[S.log.length-1]||{e:[]}).e.slice(-3).map(x=>x[0].slice(0,90))}));
 for(const y of S.log)for(const e of y.e)if(typeof e[0]!=="string"||/undefined|NaN|\\[object|\\{\\w+\\}/.test(e.join(" ")))bad.push("log text: "+e.join(" | ").slice(0,160));
 for(const m of bad)bug("INVARIANT "+m.replace(/[0-9.]+/g,"#").slice(0,90),where+" age "+c.age+": "+m);
 S.log.forEach(y=>y.e.length=Math.min(y.e.length,40));if(S.log.length>3)S.log.splice(0,S.log.length-3)}
function pend(strategy){let g=0;while(S.pending&&g++<40){const p=S.pending,ok=(p.choices||[]).filter(x=>x.ok!==false);if(!ok.length){bug("PROMPT with no valid choice: "+(p.id||p.kind));S.pending=null;break}
  let pick=fp(ok);
  if(strategy==="criminal"&&p.kind==="arrest")pick=fp(ok.filter(x=>x.i!==3).length?ok.filter(x=>x.i!==3):ok);
  if(p.kind==="nolicense")T.pulled[pick.i===0?"ticket":"arrest"]++;
  if(p.kind==='award'&&p.step===2)p.sl=[Math.floor(fr()*101),Math.floor(fr()*101),Math.floor(fr()*101)];
  if(['carpet','award','scandal','fan','legacy'].includes(p.kind)){AC(p.kind+(p.step!=null?':'+p.step:'')+(p.type?':'+p.type:'')+(p.mode&&p.kind!=='carpet'?':'+p.mode:''));if(p.kind==='scandal')AC('scandal_'+pick.i);if(p.kind==='award'&&p.step===2)AC('speechSl_g'+(p.sl[0]>=70?'hi':p.sl[0]<=30?'lo':'mid'))}
  try{choose(pick.i)}catch(e){bug("EXCEPTION in choose("+(p.kind||p.id)+"): "+e.message,(e.stack||"").split("\\n")[1])}
  if(S.pq&&S.pq.length&&!S.pending)S.pending=S.pq.shift()}
 if(g>=40)bug("PROMPT LOOP never ends","kind "+(S.pending&&S.pending.kind));
 if(S.verdict)S.verdict=null}
function tryDo(name,fn){try{return fn()}catch(e){bug("EXCEPTION in "+name+": "+e.message.slice(0,90),(e.stack||"").split("\\n").slice(0,3).join(" | "));return null}}
// ---- helpers per system
function doPeople(){const c=C();for(const p of alive().slice(0,8)){const acts=personActions(p).filter(a=>!["propose","breakup","movein","baby","givemoney","deal","doctor","movie"].includes(a)||fr()<.15);
  const a=fp(acts);if(!a)continue;const before=p.close;const r=tryDo("interact "+a,()=>interact(a,p.id));S.pending&&pend("");
  if(r&&r.ok!==false&&p.alive){const d=p.close-before;if(a==="talk"||a==="convo"){T.talk[d>0?"good":d<0?"bad":"good"]++;if(d<=-8)T.talk.blow++}if(a==="spend"){T.spend[d>0?"good":"bad"]++}if(a==="compliment"){T.comp[d>0?"good":"bad"]++}}}}
function doActor(){const c=C();if(c.age<8)return;const a=c.actor;
 if(c.age<14){tryDo("acting lesson",()=>actorAction(fp(["train","paylesson","lesson"])));return}
 for(const k of ["train","paylesson"])if(fr()<.5)tryDo("acting class",()=>actorAction(k));
 if(!a||!a.agent){tryDo("agent search",()=>actorAction("agentSearch"));const off=c.yr.uses&&c.yr.uses.agentOffer;if(off)tryDo("sign agent",()=>actorAction("sign|"+(off-1)))}
 for(const kind of ["extra","film","tv"]){let b=[];tryDo("castingBoard "+kind,()=>{b=castingBoard(kind)});for(const r of b.slice(0,3)){for(const op of fp([["read","take"],["take"],["read","negotiate","take"],["pass"]])||[]){const res=tryDo("actor "+op,()=>actorAction(op+"|"+r.key));if(res&&res.ask&&fr()<.5)tryDo("actor ask",()=>actorAction("take|"+r.key));if(S.pending)pend("")}}}
 if(c.actor&&c.actor.show){for(const op of ["practice","develop","press"])if(fr()<.6)tryDo("actor "+op,()=>actorAction(op))}
 if(c.actor)T.acting.credits=Math.max(T.acting.credits,c.actor.credits.length);if(c.actor&&c.actor.agent!=null)T.acting.signed++}
function doFame(){if(fame()>=10){for(const k of FAME_ACTS.map(x=>x[0]))if(fr()<.4)tryDo("fame "+k,()=>fameAction(k))}}
function doSocial(){const c=C();if(c.age<13)return;for(const p of PLAT_ORDER)if(fr()<.5&&!socAcc(p))tryDo("socJoin",()=>socJoin(p));
 for(const p of PLAT_ORDER)if(socAcc(p)){for(let i=0;i<fp([1,2,4,8]);i++)tryDo("socPost",()=>socPost(p,fp(PLAT_ORDER.map(()=>fp(Object.keys(POSTS)))),fr()<.15));if(S.pending)pend("");if(fr()<.2)tryDo("socVerify",()=>socVerify(p));if(fr()<.1)tryDo("socBuy",()=>socBuy(p,fp([0,1,2,3])))}}
function doCrime(n){const c=C();for(let i=0;i<n;i++){const K=fp(CRIMES.filter(k=>k.minAge<=c.age));if(!K||c.prison)return;
  if(fr()<.5){const f=tryDo("crimeForm "+K.id,()=>crimeForm(K.id));if(f&&f.T&&f.T.length){const ex={};for(const x of f.extra)ex[x.key]=Math.floor(fr()*x.opts.length);tryDo("crimeCommit "+K.id,()=>crimeCommit(f,Math.floor(fr()*f.T.length),ex))}else if(f)bug("CRIME FORM with no targets: "+K.id)}
  else tryDo("crimeAct "+K.id,()=>crimeAct(K.id));pend("criminal")}}
function doPrison(){const c=C();if(!c.prison)return;for(let i=0;i<4;i++){const k=fp(Object.keys(PRISON_ACTS));tryDo("prisonAct "+k,()=>prisonAct(k));pend("");if(!C().prison)return}
 const L=inmates();if(L&&L.length&&fr()<.6)tryDo("inmateAct",()=>inmateAct(fp(L).id,fp(["talk","compliment","favor","insult","attack"])));pend("")}
function doCars(){const c=C();if(c.age<16)return;if(!c.car&&fr()<.5)tryDo("buyCar",()=>moneyAct(buyCar,fp(Object.keys(CARS))));
 for(const k of allCars())if(k.stolen)T.stolen++;
 if(c.car&&fr()<.6)tryDo("driveCar",()=>driveCar());pend("");if(fr()<.1&&c.car)tryDo("sellCar",()=>moneyAct(sellCar));
 if(c.cars&&c.cars.length&&fr()<.2)tryDo("sellpcar",()=>sellStolen(fp(c.cars)))}
function doWork(){const c=C();if(c.age<16)return;
 if(!c.job&&c.age>=18){const j=fp(listings()||[]);if(j)tryDo("applyJob",()=>applyJob(j.id))}
 if(c.job&&fr()<.5)tryDo("work",()=>fp([workHarder,promo])());
 if(fr()<.2&&c.age>=18)tryDo("enroll",()=>enrollProgram(fp(Object.keys(PROGRAMS)),fp(MAJORS)));
 if(inSchool()&&fr()<.5)tryDo("study",()=>fp([studyHard,skipClass])())}
function doMoney(){const c=C();tryDo("moneyAct",()=>moneyAct(fp([rentHome,buyHome,sellHome,moveHome,invest,withdraw,payLoan,renovate,moveCity]),fp([...Object.keys(HOMES),"0","1000","10000","all",...CITIES]),fr()<.5));pend("")}
function doLife(){const c=C();if(c.age>=12)for(const [k,v] of [["diet",fp(["junk","normal","healthy"])],["exercise",fp(["none","light","regular","intense"])],["drink",fp(["none","social","heavy"])],["smoke",fp(["yes","no"])]])if(fr()<.3)tryDo("habit",()=>lifestyleAct(k,v));
 const A=fp(ACTS);if(A&&A.fn){tryDo("act "+A.id,()=>{const rr=A.rows?A.rows():null;if(rr&&!rr.length)return;return runAct(A.id,rr?fp(rr)[0]:undefined)});pend("")}}
// ---- strategies
const STRATS={
 actor:{n:()=>3,setup(){C().money+=30000},year(){doActor();doFame();doSocial();doPeople();doCars();doLife()}},
 influencer:{n:()=>3,setup(){},year(){doSocial();doFame();doPeople();doActor();doLife()}},
 criminal:{n:()=>3,setup(){},year(){doCrime(fp([1,2,3]));doPrison();doPeople();doCars();doLife()}},
 nolicense:{n:()=>3,setup(){C().money+=60000},year(){const c=C();c.license=false;doCars();for(let i=0;i<3;i++)tryDo("noLicenseEvent",()=>{if(!S.pending&&!c.prison&&noLicenseEvent())pend("")});doCrime(fr()<.3?1:0);doPrison();doWork();doLife()}},
 thief:{n:()=>3,setup(){C().money+=20000},year(){const c=C();if(c.age>=16&&!c.prison){const f=tryDo("crimeForm cartheft",()=>crimeForm("cartheft"));if(f){tryDo("crimeCommit cartheft",()=>crimeCommit(f,Math.floor(fr()*f.T.length),{}));pend("criminal")}}doCars();doPrison();doLife()}},
 social:{n:()=>3,setup(){},year(){doPeople();doPeople();doWork();doLife();doMoney()}},
 tycoon:{n:()=>3,setup(){C().money+=5000},year(){doWork();doMoney();doCars();doSocial();doLife()}},
 student:{n:()=>3,setup(){},year(){doWork();doLife();doPeople();doActor()}},
 wild:{n:()=>3,setup(){},year(){const c=C();if(c.age>=13)lifestyleAct("smoke","yes");if(c.age>=15)lifestyleAct("drink","heavy");doCrime(fr()<.5?1:0);doPrison();doPeople();doLife();doFame()}},
 mixed:{n:()=>4,setup(){},year(){for(let i=0;i<4;i++)fp([doActor,doFame,doSocial,doPeople,doCrime.bind(null,1),doPrison,doCars,doWork,doMoney,doLife])()}}
};
function doActDepth(r){const c=C();if(c.age<8||c.prison)return;
 if(c.age<14){doActor();return}
 const A=()=>C().actor;
 for(let i=0;i<2;i++)if(fr()<.6)tryDo("train",()=>actorAction(fp(["train","paylesson"])));
 if(r.agent&&(!A()||A().agent==null)){tryDo("agent search",()=>actorAction("agentSearch"));const off=c.yr.uses&&c.yr.uses.agentOffer;if(off)tryDo("sign agent",()=>actorAction("sign|"+(off-1)))}
 pend("");
 for(const kind of ["film","tv","voice","extra"]){let b=[];tryDo("board "+kind,()=>{b=castingBoard(kind)});b=b.slice().sort(()=>fr()-.5);b.sort((x,y)=>(y.fr?1:0)-(x.fr?1:0));
  for(const row of b.slice(0,4)){const res=row.fr?tryDo("take franchise",()=>actorAction("take|"+row.key)):null;if(row.fr){AC("frTried");continue}
   for(const op of fp([["read","take"],["take"],["read","negotiate","take"],["pass"]])||[]){const rs=tryDo("actor "+op,()=>actorAction(op+"|"+row.key));if(rs&&rs.ask&&fr()<.5)tryDo("actor ask",()=>actorAction(fp(["view","read","take"])+"|"+row.key))}}}
 const a=A();if(a&&(a.show||a.film)){for(const op of ["practice","develop","press"])if(fr()<.6)tryDo("actor "+op,()=>actorAction(op));if(fr()<.1)tryDo("quit",()=>actorAction("leave"))}
 if(r.guild){if(fr()<.5)tryDo("guildJoin",()=>actorAction("guildJoin"));if(fr()<.5)tryDo("guild view",()=>actorAction("guild"));if(fr()<.03)tryDo("guildLeave",()=>actorAction("guildLeave"))}
 if(r.other){for(const op of ["cameo","cameoDo","reality","realityDo","stage","stageDo"])if(fr()<.35)tryDo("other "+op,()=>actorAction(op))}
 if(A()&&(A().rep==null?60:A().rep)<60&&fr()<.6){tryDo("prRep",()=>actorAction("prRep"));tryDo("prRepDo",()=>actorAction("prRepDo"))}

 doCareerExtras();pend("")}
function makeAct(n){const r={cash:Math.floor(50000+fr()*fr()*3000000),boost:fr()<.6,rep:fr()<.35?(fr()<.4?Math.floor(fr()*20):Math.floor(fr()*100)):null,agent:fr()<.8,guild:fr()<.7,other:fr()<.8,crime:fr()<.15,social:fr()<.5,people:fr()<.5,fame:fr()<.3,smoke:fr()<.15};
 return{path:"act"+(r.boost?"+boost":"")+(r.rep!=null?"+rep"+r.rep:"")+(r.crime?"+crime":"")+(r.social?"+social":"")+(r.fame?"+fame":"")+(r.guild?"+guild":"")+(r.other?"+other":""),setup(){C().money+=r.cash},
  year(){const c=C();if(c.age>=72){if(c.actor&&(c.actor.show||c.actor.film))return;return}if(r.smoke&&c.age>=13)lifestyleAct("smoke","yes");if(r.boost&&c.age>=14&&!(c.actor&&c.actor.boosted)){tryDo("boost",()=>{const a=c.actor??={skill:0,renown:0,credits:[],agent:null};a.boosted=1;a.skill=Math.max(a.skill,30+Math.floor(fr()*70));if(r.rep!=null)a.rep=r.rep})}
   doActDepth(r);if(r.social)doSocial();if(r.fame)doFame();if(r.people)doPeople();if(r.crime){doCrime(1);doPrison()}doLife()}}}
// ---- newer systems (school life, franchise universe, team, endorsements, legacy, role commitment)
function actOp(k){const r=tryDo("actor "+k,()=>actorAction(k));if(r&&r.ok!==false)AC("op_"+k.split("|")[0]);pend("");return r}
function doCareerExtras(){const c=C(),a=c.actor;if(!a||c.prison||c.age<14)return;
 if(a.universe)for(const k of ["universeTest","universeTestDo","universeContract",fr()<.8?"universeSign":"universeDecline","universeBook","universeBookDo"])actOp(k);
 if(a.universe&&fr()<.08)fp([()=>{actOp("universeHoldout");actOp("universeHoldoutDo")},()=>{actOp("universeLeave");actOp("universeLeaveDo")}])();
 if(fr()<.3){const role=fp(["agent",...Object.keys(ACTOR_TEAM)]),i=ri(0,2);actOp("teamCandidate|"+role+":"+i);actOp("teamHire|"+role+":"+i);if(fr()<.1)actOp("teamFire|"+role+":"+i)}
 if(fr()<.4){const i=ri(0,ACTOR_BRANDS.length-1);actOp("endorseView|"+i);actOp((fr()<.75?"endorseSign|":fr()<.5?"endorseDecline|":"endorseEnd|")+i)}
 if(fr()<.2){actOp("legacyTeach");actOp("legacyTeachDo")}if(fr()<.05){actOp("legacyFarewell");actOp("legacyFarewellDo")}
 if((a.show||a.film)&&fr()<.3){actOp("commitRole");actOp(fp(["commitMethod","commitBody","commitStunts"]))}}
function doSchool(){const c=C();if(!inSchool()||c.prison)return;const k=fp(SCHOOLX.clubs)[0],q=fp(SCHOOLX.cliques)[0];
 for(const t of [["join|"+k,.5],["clique|"+q,.25],["party|go",.2],["dance|"+fp(["friends","date"]),.2],["nurse|go",.1],["change|go",.05],["quit|"+k,.05]])if(fr()<t[1]){const r=tryDo("school "+t[0].split("|")[0],()=>schoolAct(t[0]));if(r&&r.ok!==false)AC("school_"+t[0].split("|")[0]);pend("")}}
// ---- randomized controlled lives: every habit is an independent coin flip, so outcome differences show whether a choice matters.
const FLAGS=["study","exercise","junkfood","smoker","drinker","criminal","social","worker","actor","trained","romance","investor"];
function makeFlags(n){const f={};for(const k of FLAGS)f[k]=fr()<.5;return{flags:f,path:"flags "+FLAGS.filter(k=>f[k]).join("+"),setup(){C().money+=2000},
 year(){const c=C();if(c.age>=13){tryDo("habit",()=>{lifestyleAct("exercise",f.exercise?"regular":"none");lifestyleAct("diet",f.junkfood?"junk":"healthy");lifestyleAct("smoke",f.smoker?"yes":"no");lifestyleAct("drink",f.drinker?"heavy":"none")});pend("")}
  if(inSchool()){tryDo("study",()=>f.study?studyHard():skipClass());pend("");doSchool()}
  if(f.study&&c.age>=18&&c.age<23&&!inSchool()&&!inCollege()&&!(c.ed&&c.ed.degree))MODS.school();
  if(f.worker)doWork();if(f.criminal){doCrime(1);doPrison()}if(f.social){doPeople();doSocial()}if(f.romance)MODS.romance();if(f.investor&&c.age>=18)doMoney();
  if(f.trained&&c.age>=8&&!c.prison){tryDo("train",()=>actorAction(fp(["train","paylesson"])));pend("")}
  if(f.actor){doActDepth({agent:true,guild:true,other:true});doCareerExtras()}}}}
const SNAMES=Object.keys(STRATS);const lives=[];
// Chaos mode: every life gets its own random recipe (modules, weights, vices, crime appetite, license, wealth).
const MODS={people:()=>doPeople(),actor:()=>doActor(),fame:()=>doFame(),social:()=>doSocial(),crime1:()=>doCrime(1),crime2:()=>doCrime(2),prison:()=>doPrison(),cars:()=>doCars(),work:()=>doWork(),money:()=>doMoney(),life:()=>doLife()};
function makeChaos(n){const keys=Object.keys(MODS),k=2+Math.floor(fr()*5),set=[];while(set.length<k){const m=fp(keys);if(!set.includes(m))set.push(m)}
 if(!set.includes("prison"))set.push("prison");
 const r={set,reps:1+Math.floor(fr()*4),smoke:fr()<.3,drink:fr()<.35?fp(["light","heavy"]):null,nolic:fr()<.2,cash:Math.floor(fr()*fr()*200000),stopAt:fr()<.15?20+Math.floor(fr()*50):999};
 return{path:r.set.join("+")+(r.smoke?"+smoke":"")+(r.drink?"+"+r.drink:"")+(r.nolic?"+nolic":""),setup(){C().money+=r.cash},year(){const c=C();if(c.age>=r.stopAt&&!c.prison)return;if(r.nolic)c.license=false;if(r.smoke&&c.age>=13)lifestyleAct("smoke","yes");if(r.drink&&c.age>=15)lifestyleAct("drink",r.drink);doLife();for(let i=0;i<r.reps;i++)for(const m of r.set)if(fr()<.6)tryDo("mod "+m,MODS[m])}}}
MODS.loan=()=>{const c=C();if(c.age>=18&&fr()<.5)tryDo("takeLoan",()=>takeLoan(fp([1000,20000,100000]),fp([1,5,10])));else if((c.loans||[]).length)tryDo("payLoan",()=>moneyAct(payLoan,"1000",false));pend("")};
MODS.school=()=>{const c=C();if(c.age>=17&&!inSchool()&&!inCollege()){const k=fp(Object.keys(PROGRAMS));tryDo("enroll "+k,()=>enrollProgram(k,undefined))}pend("")};
MODS.adopt=()=>{const c=C();if(c.age>=21&&fr()<.4){tryDo("adoptOffers",()=>adoptOffers());tryDo("adoptChild",()=>adoptChild(0))}pend("")};
MODS.emigrate=()=>{const c=C();if(c.age>=18&&fr()<.3){const d=fp(Object.keys(COUNTRIES).filter(x=>x!==c.country));tryDo("emigrate",()=>emigrate(d,fp(visaKinds(d))))}pend("")};
MODS.license=()=>{const c=C();if(!c.license&&c.age>=driveAge()&&!c.prison){let r=tryDo("drivingTest",()=>drivingTest());if(r&&r.exam){const e=r.exam,right=Math.floor(fr()*(e.qs.length+1));r=tryDo("examResult",()=>runAct(e.act,right+"/"+e.qs.length))}const k=r&&(r.m||r.text||JSON.stringify(r).slice(0,60));(T.dtest=T.dtest||{})[String(k).slice(0,50)]=((T.dtest||{})[String(k).slice(0,50)]||0)+1}pend("")};
MODS.romance=()=>{const c=C();if(c.prison)return;const p=alive().find(x=>x.rel==="partner");if(p){if(fr()<.5){const r=tryDo("proposeTo",()=>proposeTo(p.id,-1,"beach"));const k=r&&(r.m||r.text||JSON.stringify(r).slice(0,60));(T.prop=T.prop||{})[String(k).slice(0,60)]=((T.prop||{})[String(k).slice(0,60)]||0)+1}}else if(c.age>=16){const q=alive().find(x=>["friend","classmate","coworker","stranger"].includes(x.rel)&&x.age>=16&&Math.abs(x.age-c.age)<12);if(q)tryDo("askout",()=>interact("askout",q.id))}pend("")};
const PATHS={};const __nameOf=p=>p.first+(p.last?' '+p.last:'');if(typeof nameOf==="undefined")globalThis.nameOf=__nameOf;

const MEGA=["flags","flags","flags","flags","act","act","chaos","chaos","strat","strat"];
for(let n=0;n<__N;n++){const kind=__MEGA?MEGA[(n+__SEED)%MEGA.length]:__ACT?"act":__CHAOS?"chaos":"strat";const ST=kind==="flags"?makeFlags(n):kind==="act"?makeAct(n):kind==="chaos"?makeChaos(n):STRATS[SNAMES[fp(SNAMES.map((x,i)=>i))]],name=kind==="strat"?(Object.keys(STRATS).find(k=>STRATS[k]===ST)):kind;PATHS[ST.path]=1;CTX=name+" #"+n;
 tryDo("newLife",()=>newLife(null,null,null));S.rng=n*7919+__SEED;if(fr()<.3)tryDo("setCountry",()=>{});
 const life={flags:ST.flags,path:ST.path,name,age:0,cause:"",net:0,prison:0,fame:0,kids:0,record:0};
 tryDo("setup",()=>ST.setup());
 let guard=0;
 while(C().alive&&C().age<125&&guard++<2500){CTX=name+" #"+n+" age "+C().age;if(__TRACE==="#"+n&&guard>1)console.log("TRACE",C().age,"prison="+!!C().prison,"fug="+C().fugitive,"pending="+(S.pending&&S.pending.kind),"case="+(S.case&&S.case.crime),"home="+C().home.type,"money="+C().money,"energy="+C().st.energy,(S.log[S.log.length-1]||{e:[]}).e.slice(-2).map(x=>x[0].slice(0,80)).join(" / "));
  pend(name);
  tryDo("year",()=>ST.year());pend(name);check("action");
  tryDo("ageUp",()=>ageUp());pend(name);check("ageUp");
  if(C().prison)life.prison++;if(C().people.some(p=>p.rel==="spouse"))life.everMarried=1;if(C().actor)life.credits=Math.max(life.credits||0,C().actor.credits.length);
  if(fame()>T.fameMax)T.fameMax=fame();life.fame=Math.max(life.fame,fame());
  if(!C().alive&&!__ACT&&fr()<.5&&C().people.filter(p=>p.rel==="child"&&p.alive!==false).length){const kids=heirKids?heirKids():[];if(kids&&kids.length){T.heirs++;const r=tryDo("continueAs",()=>continueAs(fp(kids).id));pend(name);check("heir");if(r&&r.ok===false)bug("continueAs refused",r.m)}}}
 if(guard>=2500)bug("LIFE never ended (age "+C().age+")",name);
 const c=C();life.age=c.age;life.cause=c.cause;life.net=netWorth();life.record=c.record;life.country=c.country;life.married=c.people.some(p=>p.rel==="spouse");life.divorced=!!c.divorced;life.degree=!!(c.ed&&c.ed.degree);life.maxMoney=S.peakNet||0;life.job=c.job?jobTitle(c.job):"";life.actorCredits=(c.actor&&c.actor.credits||[]).length;life.followers=(c.social&&c.social.followers)||0;life.pets=(c.people||[]).filter(p=>p.rel==="pet").length;life.licensed=!!c.license;life.gen=S.gen||1;life.homeEnd=c.home&&c.home.type;life.loans=(c.loans||[]).length;life.kids=c.people.filter(p=>p.rel==="child").length;if(c.social&&c.social.acc&&Object.keys(c.social.acc).length)T.social.accts++;if(life.fame>=10)T.fameLives++;lives.push(life)}
const by={};for(const l of lives){const b=by[l.name]||(by[l.name]={lives:0,age:0,prison:0,fame:0,net:[]});b.lives++;b.age+=l.age;b.prison+=l.prison;b.fame=Math.max(b.fame,l.fame);b.net.push(l.net)}
for(const k in by){const b=by[k];b.avgAge=+(b.age/b.lives).toFixed(1);b.avgPrisonYears=+(b.prison/b.lives).toFixed(1);b.medNet=b.net.sort((a,b)=>a-b)[b.net.length>>1];delete b.age;delete b.prison;delete b.net}
const bugs=Object.entries(BUGS).sort((a,b)=>b[1].n-a[1].n).map(([k,v])=>({bug:k,count:v.n,strategies:Object.keys(v.strategies).join(","),first:v.first}));
const causes={};lives.forEach(l=>{const k=(l.cause||"?").replace(/complications from /,"c: ");causes[k]=(causes[k]||0)+1});
const pct=(a,p)=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[Math.min(a.length-1,Math.floor(a.length*p))]:0};
const nets=lives.map(l=>l.net),ageBand={};lives.forEach(l=>{const b=l.age<20?"<20":l.age<40?"20-39":l.age<60?"40-59":l.age<80?"60-79":"80+";ageBand[b]=(ageBand[b]||0)+1});
const byCountry={};lives.forEach(l=>{const b=byCountry[l.country]||(byCountry[l.country]={n:0,age:0,net:[]});b.n++;b.age+=l.age;b.net.push(l.net)});for(const k in byCountry){const b=byCountry[k];b.avgAge=+(b.age/b.n).toFixed(1);b.medNet=pct(b.net,.5);delete b.age;delete b.net}
const fun={livesPlayed:lives.length,netWorth:{p10:pct(nets,.1),median:pct(nets,.5),p90:pct(nets,.9),p99:pct(nets,.99),max:Math.max(...nets),broke:nets.filter(x=>x<0).length},ageBands:ageBand,married:lives.filter(l=>l.married).length,withKids:lives.filter(l=>l.kids>0).length,avgKids:+(lives.reduce((s,l)=>s+l.kids,0)/lives.length).toFixed(2),withDegree:lives.filter(l=>l.degree).length,licensed:lives.filter(l=>l.licensed).length,everPrison:lives.filter(l=>l.prison>0).length,lifeSentences:T.sentBuckets&&T.sentBuckets.life,acted:lives.filter(l=>l.actorCredits>0).length,maxCredits:Math.max(...lives.map(l=>l.actorCredits)),famous:lives.filter(l=>l.fame>=50).length,influencers:lives.filter(l=>l.followers>=100000).length,maxFollowers:Math.max(...lives.map(l=>l.followers)),withPets:lives.filter(l=>l.pets>0).length,heirsGen:Math.max(...lives.map(l=>l.gen)),homeless:lives.filter(l=>l.homeEnd==="homeless").length,topJobs:Object.entries(lives.reduce((o,l)=>{if(l.job)o[l.job]=(o[l.job]||0)+1;return o},{})).sort((a,b)=>b[1]-a[1]).slice(0,5),countries:byCountry};
const FX={};for(const l of lives){if(!l.flags)continue;for(const k of FLAGS){const g=FX[k]||(FX[k]=[{n:0},{n:0}]),b=g[l.flags[k]?1:0];b.n++;for(const [m,v] of Object.entries({age:l.age,net:l.net,fame:l.fame,prison:l.prison?1:0,record:l.record?1:0,degree:l.degree?1:0,married:l.everMarried?1:0,credits:l.credits||0,broke:l.net<0?1:0,millionaire:l.net>1e6?1:0,famous:l.fame>=50?1:0}))b[m]=(b[m]||0)+v}}
console.log(JSON.stringify({effects:FX,lives:__N,seed:__SEED,fun,uniquePaths:Object.keys(PATHS).length,young:lives.filter(l=>l.age<30).map(l=>l.age+' '+l.cause+' | '+(l.path||'')).slice(0,25),bugs,stats:{...T,byStrategy:by,topCauses:Object.entries(causes).sort((a,b)=>b[1]-a[1]).slice(0,8),ages:{min:Math.min(...lives.map(l=>l.age)),max:Math.max(...lives.map(l=>l.age)),avg:+(lives.reduce((s,l)=>s+l.age,0)/__N).toFixed(1)}}},null,1))`;
let mz=SEED*104729+7;const SM=Object.create(Math);SM.random=()=>{mz=(mz*1103515245+12345)&0x7fffffff;return mz/0x7fffffff};
const TRACE=process.env.PT_TRACE||'';
vm.runInNewContext(src+"\n"+harness,{__ev:ev,__jobs:jobs,__N:N,__SEED:SEED,__TRACE:TRACE,__CHAOS:!!process.env.PT_CHAOS,__ACT:!!process.env.PT_ACT,__MEGA:!!process.env.PT_MEGA,console,Math:SM,JSON},{timeout:3600000});
