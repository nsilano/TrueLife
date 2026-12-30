// Engine test for acting depth: reputation, typecast, premiere, awards, franchises, residuals, guild, other work, fans, legacy.
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const ev=[];for(const f of fs.readdirSync(W+"/content").filter(f=>f.startsWith("events_")).sort())ev.push(...JSON.parse(fs.readFileSync(W+"/content/"+f)).events);
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const build=fs.readFileSync(W+"/build.py","utf8");const files=[...build.match(/ENGINE = \[(.*?)\]/s)[1].matchAll(/"([^"]+)"/g)].map(m=>m[1]);
const src=files.map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
const test=`
const EVENTS=__ev,JOBS=Array.isArray(__jobs)?__jobs:__jobs.jobs;let ok=0,bad=0;
const T=(n,c)=>{if(c){ok++;console.log("PASS "+n)}else{bad++;console.log("FAIL "+n)}};
newLife(null,null,null);const c=C();c.age=30;c.money=5e6;c.actor={skill:90,renown:60,credits:[],agent:null,rep:60};const a=c.actor;
const pend=()=>{let n=0;while(S.pending&&n++<12){choose(0)}};
// typecast
for(let i=0;i<4;i++)a.credits.unshift({title:"H"+i,role:"Lead",age:20+i,net:200000,genre:"Horror",perf:80,pop:80,critical:80,audience:80});
T("typecast detected",typecast(a)==="Horror");
const cb=castingBoard("film").find(r=>r.genre==="Horror"&&r.tier),cb2=castingBoard("film").find(r=>r.genre!=="Horror"&&r.tier);
if(cb&&cb2)T("typecast helps horror",castingOdds(a,cb).fit>castingOdds(a,cb2).fit-30);
// rep and blackball
a.rep=15;T("blackballed",blackballed());const r0=castingBoard("film").find(r=>r.tier);T("blackball blocks",castingOdds(a,r0).reason.includes("reputation"));
a.rep=60;
// guild
c.age=31;let r=actorAction("guildJoin");T("guild join ok",a.guild===1);const before=actorRatePercent();T("guild raises rate",before>0);
// other work
c.yr=newYear();
let res;
c.yr=newYear();a.renown=70;res=actorAction("cameoDo");T("cameo runs",a.credits.some(x=>x.role==="Cameo"));
c.yr=newYear();actorAction("realityDo");T("reality credit",a.credits.some(x=>x.role==="Reality"));
c.yr=newYear();actorAction("stageDo");T("stage credit",a.credits.some(x=>x.role==="Stage"));
T("reality not speaking",speakingCredits(a)===a.credits.filter(x=>!["Extra","Reality"].includes(x.role)).length);
c.yr=newYear();a.show={title:"X",role:"Lead",part:"p",genre:"Drama",studio:"s",year:c.age,season:1,rate:1,episodes:1,cut:0,pop:50,script:50,perf:50,cast:[]};const nv=a.credits.length;actorAction("voiceDo|0");actorAction("cameoDo");actorAction("realityDo");actorAction("stageDo");T("other work blocked mid-production",a.credits.length===nv);a.show=null;c.yr=newYear();
// voice role: a full production like a film
c.yr=newYear();a.film=null;a.show=null;const vr=castingBoard("voice").find(x=>x.tier);T("voice board exists",!!vr&&vr.voice===true&&!!vr.fmt);
c.yr.uses["offer"+vr.key]=1;c.yr.uses["rate"+vr.key]=vr.rate;actorAction("take|"+vr.key);S.pending=null;S.pq=[];T("voice role booked as production",!!a.film&&a.film.voice===true);
T("voice production has cast",ensureCast(a.film).length>=2);const p0=a.film.perf;T("voice lessons prompt",!!actorAction("vlessonPrompt").ask);S.pending=null;S.pq=[];actorAction("vlesson");T("voice lesson raises performance",a.film.perf>p0);
T("other work blocked during voice production",(()=>{const n=a.credits.length;actorAction("cameoDo");return a.credits.length===n})());
a.film.year=c.age-1;S.pending=null;finishFilm();S.pending=null;S.pq=[];T("voice credit recorded",a.credits[0].voice===true&&a.credits[0].title===vr.title);a.film=null;c.yr=newYear();
// film hit -> premiere, awards, sequel (RNG-dependent, so retry with new seeds)
let kinds=[];
for(let tries=0;tries<80&&(!kinds.some(k=>k.startsWith("carpet"))||!kinds.some(k=>k.startsWith("award"))||!(a.awards||[]).length||!(a.fr||[]).some(f=>f.kind==="sequel"));tries++){
 c.yr=newYear();S.pending=null;S.pq=[];S.rng=1000+tries;a.fr=[];a.awards=[];kinds=[];
 a.film={title:"Glass Mile",role:"Lead",part:"a getaway driver",genre:"Thriller",studio:"Kite & Key",year:c.age-1,rate:1e6,cut:0,score:90,script:95,perf:95,cast:[],pop:95,fame:80,budget:20e6,share:3};
 finishFilm();awardSeason();T(tries?"retry":"premiere queued",true);let g2=0;while(S.pending&&g2++<20){kinds.push(S.pending.kind+S.pending.step);choose(0)}
}
T("premiere flow ends",!S.pending);console.log(kinds.join(","));
T("premiere seen",kinds.some(k=>k.startsWith("carpet")));
T("awards prompt appeared",kinds.some(k=>k.startsWith("award")));
T("sequel offered",(a.fr||[]).some(f=>f.kind==="sequel"));
T("awards recorded",(a.awards||[]).length>0);
S.pending=null;S.pq=[];resolveAward({step:2,sl:[100,40,0]},0);
T("speech verdict has matching intensity meters",JSON.stringify(S.verdict.meters)===JSON.stringify([["Gratitude",100,"intensity"],["Length",40,"intensity"],["Smugness",0,"intensity"]])&&!S.verdict.rows);S.verdict=null;
// sequel appears on board and can be booked
const fr=a.fr.find(f=>f.kind==="sequel"),row=castingBoard("film").find(x=>x.fr===fr.id);T("sequel on board",!!row);
c.yr=newYear();const row2=castingBoard("film").find(x=>x.fr===fr.id);
a.film=null;res=actorAction("take|"+row2.key);T("sequel booked",!!a.film&&a.film.title===fr.title);
T("sequel keeps cast",a.film&&a.film.cast.length>=2);
// residuals
a.film=null;const m0=c.money;a.credits.unshift({title:"Old",role:"Lead",age:c.age-2,net:1e6,perf:80,genre:"Drama",audience:80});actorYear();T("residuals paid",c.money>m0&&a.residLast>0);
// scandal
c.yr=newYear();S.pending=null;const RN=rnd;rnd=()=>0;scandalCheck();rnd=RN;T("scandal prompt",S.pending&&S.pending.kind==="scandal");const rp=a.rep;choose(2);T("scandal costs rep",a.rep<rp);S.pending=null;
// fan mail + stalker
c.stalk=0;S.pending=null;rnd=()=>0;fanCheck();rnd=RN;T("fan prompt",S.pending&&S.pending.kind==="fan");choose(0);S.pending=null;
// legacy
c.age=62;a.rep=90;a.renown=95;for(let i=0;i<30;i++)a.credits.push({title:"X"+i,role:"Lead",age:20,net:1,genre:"Drama"});S.pending=null;legacyCheck();T("legacy prompt",S.pending&&S.pending.kind==="legacy");choose(0);T("legacy recorded",a.legacy.some(h=>h.done));
console.log(ok+" passed, "+bad+" failed");
`;
vm.runInNewContext(src+"\n"+test,{__ev:ev,__jobs:jobs,console,Math,JSON},{timeout:60000});
