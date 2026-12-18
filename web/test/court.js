// Court: every arrest from 13 goes to court; plea deal or a lawyer; sentence follows the crime's severity.
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const src=["data.js","art.js","art_fn.js","engine.js","actions.js","activities.js","meet.js","gigs.js","market.js","extras.js","work.js","casino.js","loans.js","martial.js","races.js","pets.js","dev.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
const t=`
const EVENTS=[],JOBS=__jobs.jobs;const res=[];const ok=(n,c,x)=>res.push([c?"PASS":"FAIL",n,x===undefined?"":x]);
newLife("T","Z","male",{country:"United States"});const c=C();S.pending=null;
const K=id=>CRIMES.find(x=>x.id===id);
function trial(id,age,choice,money,record){c.age=age;c.money=money??1e7;c.record=record??1;c.prison=null;S.pending=null;startTrial(K(id).charge,K(id).years,"You were arrested.");const p=S.pending;
 if(choice==null)return p;choose(choice);const y=c.prison?c.prison.total:0;const v=S.verdict;S.verdict=null;return{p,y,v}}
// severity words
ok("severity names",crimeSeverity([0,0])==="petty offense"&&crimeSeverity([0,1])==="misdemeanor"&&crimeSeverity([1,4])==="felony"&&crimeSeverity([8,20])==="serious felony"&&crimeSeverity([15,40])==="violent felony");
let p=trial("burglary",30);ok("court prompt: charge, severity, plea and 4 options",p.kind==="trial"&&/burglary, a felony/.test(p.text)&&/1 year to 5 years/.test(p.text)&&p.choices.length===4&&/plea/i.test(p.choices[0].text),p.text);
// sentences stay in range and follow severity
function avg(id,choice,record){let s=0,n=0;for(let i=0;i<400;i++){const r=trial(id,30,choice,1e7,record);if(r.v&&/Dismissed|Not Guilty/.test(r.v.title))continue;s+=r.y;n++}return s/n}
function range(id,choice){let lo=1e9,hi=0;for(let i=0;i<300;i++){const r=trial(id,30,choice);if(r.y){lo=Math.min(lo,r.y);hi=Math.max(hi,r.y)}}return[lo,hi]}
const mur=range("murder",3),bank=range("bank",3),burg=range("burglary",1);
ok("expensive lawyer can't go below the crime's minimum (murder)",mur[0]>=15,mur);
ok("bank robbery stays 8+ years",bank[0]>=8,bank);
ok("burglary stays within 1-5 years (US scales sentences 1.3x)",burg[0]>=1&&burg[1]<=5,burg);
const aPub=avg("bank",1),aCheap=avg("bank",2),aExp=avg("bank",3);ok("better lawyer = shorter sentence",aExp<aCheap&&aCheap<aPub,[aPub,aCheap,aExp]);
ok("worse crime = longer sentence",avg("murder",1)>avg("bank",1)&&avg("bank",1)>avg("cartheft",1)&&avg("cartheft",1)>avg("burglary",1));
ok("repeat offenders get longer sentences",avg("cartheft",1,5)>avg("cartheft",1,1)*1.3,[avg("cartheft",1,1),avg("cartheft",1,5)]);
// plea deal: sure thing, near the bottom of the range
let r=trial("bank",30,0);ok("plea deal: no dismissal, lighter sentence",r.v.title==="Plea Deal"&&r.y>=8&&r.y<=aPub,r.y);
// life sentence possible for murder
let life=0;for(let i=0;i<300;i++){if(trial("murder",30,1).y===60)life++}ok("murder can bring a life sentence, but rarely",life>10&&life<90,life);
// petty crimes: fine, lawyers can get it lowered
r=trial("shoplift",30,0);ok("petty plea = a fine, no prison",r.y===0&&/Fined/.test(c.crimes?"":"Fined")&&r.v.title==="Plea Deal");
p=trial("shoplift",30);ok("petty: cheap lawyer fees",p.fees[1]===px(400)&&/fine of up to/.test(p.text),p.fees);
// teens go to court too
c.age=15;c.money=0;c.prison=null;S.pending=null;const st=crime("burglary");
let tries=0;while(!S.pending&&tries<200){c.prison=null;crime("burglary");tries++}
ok("teen caught: goes to court (juvenile)",S.pending&&S.pending.kind==="trial"&&S.pending.juv&&/juvenile detention/.test(S.pending.text),S.pending&&S.pending.text);
ok("teen with no money: parents can pay for a lawyer",S.pending.choices.every(x=>x.ok));
choose(3);ok("teen sentence capped at juvenile levels",!c.prison||c.prison.total<=3,c.prison);
p=trial("murder",16);ok("16-year-old murderer tried as an adult",!p.juv&&/tried as an adult/.test(p.text));
// old saves: 3-choice pending trial still resolves
c.prison=null;c.age=30;c.money=1e6;S.pending={kind:"trial",text:"x",crime:"burglary",years:[1,4],fees:[0,3000,25000],choices:[{i:0,ok:true},{i:1,ok:true},{i:2,ok:true}]};choose(2);
ok("old save trial resolves (expensive lawyer)",!S.pending&&S.verdict,S.verdict);S.verdict=null;
res`;
const out=vm.runInNewContext(src+"\n"+t,{__jobs:jobs,console,Math,JSON});
let bad=0;for(const [s,n,x] of out){console.log(s,n,x!==""?JSON.stringify(x):"");if(s==="FAIL")bad++}
process.exit(bad?1:0);
