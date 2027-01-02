// ---------- Education programs, jobs and the Activities tree ----------
const listOr=a=>a.length<2?(a[0]||""):a.slice(0,-1).join(", ")+" or "+a[a.length-1];
const aOrAn=w=>/^[aeiou]/i.test(w)?"an":"a";
const fill=(t,emp)=>cap(t.replace(/\{emp\}/g,emp));

// ----- Qualifications -----
function qualOK(q){const c=C();
 if(q.skill)return Object.entries(q.skill).every(([k,v])=>c.skills[k]>=v);
 if(q.deg)return hasDeg(q.deg);
 const need=EDU_LEVEL[q.lvl];
 if(need<=1)return eduLevel()>=need;
 return c.ed.degrees.some(d=>d.level>=need&&(!q.fields||q.fields.includes(d.field)))}
const DEG_TEXT=Object.fromEntries(Object.values(PROGRAMS).map(P=>[P.degree,`${aOrAn(P.degName)} ${P.degName.replace(/^(?!MBA)(\w)/,m=>m.toLowerCase())}`]));
function qualText(q){
 if(q.skill)return Object.entries(q.skill).map(([k,v])=>`${HOBBIES[k].name} skill ${v}+`).join(" and ");
 if(q.deg)return cap(DEG_TEXT[q.deg]);
 if(q.lvl==="diploma")return"High school diploma";
 const base={associate:"An associate degree or higher",bachelor:"A bachelor's degree",master:"A master's degree"}[q.lvl];
 return q.fields?`${base.replace("A bachelor's degree","Bachelor's").replace("An associate degree or higher","Associate degree or higher")} in ${listOr(q.fields)}`:base}
// The checklist shown for a job: hard requirements must all be met to be considered.
function jobReqs(j){const c=C(),r=j.req||{},L=[];
 if(j.minAge>18||j.minAge>c.age)L.push({kind:"age",t:`Age ${j.minAge}+`,ok:c.age>=j.minAge});
 if(r.qual)L.push({kind:"qual",hard:true,t:r.qual.map(qualText).join(" or "),ok:r.qual.some(qualOK)});
 if(r.lic)L.push({kind:"lic",hard:true,t:LICENSES[r.lic].name,ok:hasLic(r.lic)});
 if(r.exp)L.push({kind:"exp",hard:true,t:`${r.exp.years} years of ${SECTORS[r.exp.sector].name.toLowerCase()} experience`,ok:(c.exp[r.exp.sector]||0)>=r.exp.years});
 if(r.charm)L.push({kind:"charm",hard:true,t:`Charm ${r.charm}+`,ok:c.st.charm>=r.charm});
 if(r.clean)L.push({kind:"record",hard:true,t:"Clean criminal record",ok:c.record===0});
 if(r.fit)L.push({kind:"fit",hard:true,t:`Fitness ${r.fit}+`,ok:c.fit>=r.fit});
 if(j.minSmarts)L.push({kind:"smarts",t:`Smarts ${j.minSmarts}+`,ok:c.st.smarts>=j.minSmarts,soft:true});
 if(j.minCharm)L.push({kind:"charm",t:`Charm ${j.minCharm}+`,ok:c.st.charm>=j.minCharm,soft:true});
 return L}
const jobQualified=j=>jobReqs(j).every(r=>r.ok||r.soft);
function jobStop(j){const c=C();if(j.sector==="military"&&milStop())return milStop();
 if(c.biz&&!c.biz.run&&!j.partTime)return c.biz.hired?"You're running a company. Step down first.":"You're running a company. Sell it first.";
 if(c.prison)return"You can't apply for jobs from prison.";if(c.fugitive)return"No employer will hire someone who is on the run.";if(c.age<j.minAge)return`You must be ${j.minAge} to apply.`;if(c.retired)return"You're retired.";
 if(inSchool()&&!j.partTime)return"You can only take part-time jobs while you're in school.";
 if(inCollege()&&PROGRAMS[c.ed.program||"university"].ft!==false&&!PROGRAMS[c.ed.program||"university"].keepJob&&!j.partTime)return"Full-time students can only take part-time jobs.";
 if(c.job&&c.job.id===j.id)return"You already have this job.";
 if(c.yr.applied.includes(j.id))return"You already applied for this one this year.";return null}
// Jobs that fit what the player studied (or is studying): a field-specific degree requirement they hold, or a program they are in.
function studyFits(j){const c=C(),e=c.ed,qs=(j.req&&j.req.qual)||[];if(!qs.length)return false;
 const fields=new Set(e.degrees.map(d=>d.field));const ids=new Set(e.degrees.map(d=>d.id));
 if(e.stage==="college"){const P=PROGRAMS[e.program||"university"];if(P){ids.add(P.degree);if(e.major)fields.add(e.major);if(P.field)fields.add(P.field)}}
 if(e.degree)fields.add(e.degree);
 return qs.some(q=>q.deg?ids.has(q.deg):(q.fields&&q.fields.some(f=>fields.has(f))))}
function listings(pt){const c=C(),key=pt?"ptl":"list";if(!c.yr[key]){
  const open=JOBS.filter(j=>j.id!=="judge"&&(!j.req?.exp||jobQualified(j))&&j.minAge<=c.age&&j.id!==c.job?.id&&!!j.partTime===!!pt&&j.sector!=="military"&&j.sector!=="special").slice();
  for(let i=open.length-1;i>0;i--){const k=ri(0,i);[open[i],open[k]]=[open[k],open[i]]}
  const n=pt?12:10,fit=open.filter(studyFits).sort((a,b)=>jobQualified(b)-jobQualified(a)),rest=open.filter(j=>!studyFits(j));
  const pick6=fit.slice(0,Math.min(fit.length,Math.ceil(n*.7)));
  c.yr[key]=pick6.concat(rest).slice(0,n).sort((a,b)=>b.salary-a.salary).map(j=>j.id)}
 return c.yr[key].map(id=>JOBS.find(j=>j.id===id)).filter(j=>j&&j.id!==c.job?.id)}
const milJobs=()=>JOBS.filter(j=>j.sector==="military");
const careersIn=sec=>JOBS.filter(j=>j.sector===sec&&j.minAge<=C().age+(C().age<18?0:100)&&(C().age>=18||j.partTime)).sort((a,b)=>b.salary-a.salary);
function rejectLine(j,miss,emp){
 const k=miss&&miss[0]?miss[0].kind:"soft";let pool;
 if(j.sector==="special")return fill(pick(REJECT.audition),emp);
 if(k==="record")pool=REJECT.record;else if(k==="exp")pool=REJECT.exp;
 else if(k==="fit"||(k==="qual"&&j.sector==="public"))pool=REJECT.safety;
 else if(k==="soft")pool=REJECT.soft;
 else if(j.sector==="medical"&&ch(.7))pool=REJECT.medical;else if(j.sector==="legal"&&ch(.7))pool=REJECT.legal;else if(j.sector==="finance"&&ch(.5))pool=REJECT.finance;
 else pool=REJECT.generic;
 return fill(pick(pool),emp)}
// What school gives you in the job market: grades, a diploma and a degree move both your odds and your starting pay.
function schoolEdge(){const c=C(),e=c.ed;let pay=0,odds=0,why=[];
 if(e.grades>=85){pay+=12;odds+=.12;why.push("honor grades")}else if(e.grades>=70){pay+=5;odds+=.05;why.push("good grades")}else if(e.grades<45){pay-=8;odds-=.08;why.push("poor grades")}
 if(e.degree||e.degrees?.length){pay+=10;odds+=.06;why.push("your degree")}
 if(c.age>=18&&!e.diploma){pay-=15;odds-=.12;why.push("no diploma")}
 return{pay,odds,why}}
function applyJob(id){const j=JOBS.find(x=>x.id===id);if(!j)return R("Pick a job.",false);if(polFullTime())return R("You hold public office. Resign first.",false);if(astActive())return R("You're in the space program. Leave it first.",false);if(athActive())return R("You're a pro athlete. Retire first.",false);if(id==="judge")return R("Nobody applies for the bench like that. Look under Special Careers, Judge.",false);const stop=jobStop(j);if(stop)return R(stop,false);
 return act(0,()=>{const c=C();c.yr.applied.push(j.id);
  const emp=pick(EMP[j.emp]||["the company"]),title=j.titles[0],miss=jobReqs(j).filter(r=>r.hard&&!r.ok);
  const reject=(text,why)=>{add("mood",-3);const m=`You applied to be ${aOrAn(title)} ${title.toLowerCase()} at ${emp}. ${text}`;return R(m,true,{title:"Rejected",tone:"no",body:`You applied for the position of ${title}.\n\n${text}`+(why?`\n\nYou were missing: ${why}.`:"")})};
  if(miss.length)return reject(rejectLine(j,miss,emp),miss.map(r=>r.t).join("; "));
  let p=.4+(c.st.smarts-j.minSmarts)/100+(c.st.charm-j.minCharm)/150;
  if(c.st.smarts<j.minSmarts||c.st.charm<j.minCharm)p*=.3;if(c.record>0)p-=.08*Math.min(3,c.record);
  if(homeInfo().kind==="none")p-=.15;if(c.addict.alcohol>60)p-=.1;if((c.yr.rec||[]).includes(j.id))p+=.2;p*=1+.6*(pull("hired")-.35*edge("smarts")-.25*edge("charm"));p+=clubCareerBonus(j)/100+schoolEdge().odds;p=Math.min(.95,Math.max(.03,p));
  if(!ch(p))return reject(rejectLine(j,null,emp));
  const old=c.job;recordJob(old);c.job={since:c.age,id:j.id,titles:j.titles,partTime:j.partTime,level:0,salary:tr(j.salary*ri(92,108)/100*(100+schoolEdge().pay)/100),perf:55,years:0,yal:0,asked:false,emp,sector:j.sector,grants:j.grants||null,vol:!!j.vol,mult:j.mult||1.3,promo:j.promo??.35};
  if(isMil(c.job))c.job.salary=milPay(c.job);
  c.job.hours="normal";c.job.team=makeTeam(c.job);c.retired=false;S.jobsHeld++;add("mood",6);glow(3);
  const m=(old?`You left your job as ${jobTitle(old).toLowerCase()}. `:"")+`You got hired as ${aOrAn(title)} ${title.toLowerCase()} at ${emp}!`;
  return R(m,true,{title:"Hired!",tone:"yes",body:`${emp} offered you the position of ${title}.\n\nYour salary will be ${money(c.job.salary)} a year.`+(schoolEdge().why.length?`\n\nYour schooling changed the offer by ${schoolEdge().pay>=0?"+":""}${schoolEdge().pay}% (${schoolEdge().why.join(", ")}).`:"")})})}

// ----- School programs -----
function progNeedOK(P){const c=C();const n=P.needs;
 if(n.lvl==="diploma")return eduLevel()>=1;
 return c.ed.degrees.some(d=>d.level>=3&&d.id!=="rn"&&(!n.fields||n.fields.includes(d.field)))}
function progReqs(k){const P=PROGRAMS[k],c=C();const n=P.needs;
 const L=[{hard:true,kind:"qual",t:n.lvl==="diploma"?"High school diploma":n.fields?`Bachelor's in ${listOr(n.fields)}`:"A bachelor's degree",ok:progNeedOK(P)}];
 if(P.clean)L.push({hard:true,kind:"record",t:"Clean criminal record",ok:c.record===0});
 if(P.fit)L.push({hard:true,kind:"fit",t:`Fitness ${P.fit}+`,ok:c.fit>=P.fit});
 if(P.minSmarts)L.push({t:`Smarts ${P.minSmarts}+ to improve your odds`,ok:c.st.smarts>=P.minSmarts,soft:true});
 return L}
function progStop(k){const P=PROGRAMS[k],c=C();
 if(c.prison)return"You can't enroll from prison.";if(c.fugitive)return"You can't enroll while you're on the run.";if(inSchool())return"Finish high school first.";if(inCollege())return"You're already enrolled somewhere.";
 if(c.age<17)return"You must be 17 to enroll.";if(c.ed.stage!=="finished")return"You can't enroll right now.";
 if(hasDeg(P.degree))return"You already have this degree.";
 if(k==="university"&&c.ed.degrees.some(d=>d.level>=3))return"You already have a bachelor's degree.";
 return null}
function enrollProgram(k,major){const P=PROGRAMS[k];if(!P)return R("Pick a program.",false);const stop=progStop(k);if(stop)return R(stop,false);
 if(P.major&&!MAJORS.includes(major))return R("Pick a major.",false);
 return act(0,()=>{const c=C(),e=c.ed,school=pick(P.schools),title=P.name;
  const reject=(t,why)=>{add("mood",-4);return R(`You applied to ${school}. ${t}`,true,{title:"Rejected",tone:"no",body:`You applied to ${school} for ${title.toLowerCase()}.\n\n${t}`+(why?`\n\nYou were missing: ${why}.`:""),bars:[],money:0})};
  const missP=progReqs(k).filter(r=>r.hard&&!r.ok);
  if(!progNeedOK(P)||missP.length)return reject(fill(pick(ADMIT_NO.generic),school),missP.map(r=>r.t).join("; "));
  const p=P.minSmarts?Math.min(.98,Math.max(.35,.8+(c.st.smarts-P.minSmarts)/90+(e.grades-60)/250)):1;
  if(!ch(p))return reject(fill(pick(ADMIT_NO.soft),school));
  const top=highestDegree();
  e.stage="college";e.program=k;e.school=school;e.years=P.years;e.year=0;e.grades=Math.max(50,e.grades);
  e.major=P.field||(P.sameField&&top?top.field:major);
  let extra="";if(!P.keepJob&&c.job&&!c.job.partTime){extra=` You left your job as ${jobTitle(c.job).toLowerCase()} to study full-time.`;endJob()}
  const cost=P.parents?(c.wealth==="rich"?"Your parents are covering tuition.":c.wealth==="middle"?"Your parents are covering half of the tuition.":`Tuition is ${money(P.tuition)} a year.`):`Tuition is ${money(P.tuition)} a year. Student loans will fill any gap.`;
  add("mood",6);glow(3);
  return R(`You were accepted to ${school} and enrolled in ${P.name.toLowerCase()}.${extra}`,true,{title:"Accepted!",tone:"yes",body:`${school} accepted you into ${P.name.toLowerCase()}${e.major&&P.major?` (${e.major})`:""}.\n\n${cost}`})})}
function payLoan(x){const c=C();if(c.loan<=0)return R("You don't owe any student loans.",false);
 const amt=x==="all"?Math.min(c.loan,Math.max(0,c.money)):Math.min(c.loan,+x||0);if(amt<=0||c.money<amt)return R("You don't have the cash for that.",false);
 c.money-=amt;c.loan-=amt;return R(`You paid ${money(amt)} toward your student loans.`)}

// ----- Licenses -----
function barExam(arg){const c=C();if(!hasDeg("jd"))return R("You need a law degree to sit for the bar exam.",false);if(c.lic.law)return R("You already passed the bar.",false);
 if(c.yr.bar)return R("You've already taken the exam this year.",false);if(c.money<px(1000))return R(`The exam costs ${money(px(1000))}.`,false);
 if(arg===undefined)return examStart("law");const {r,n}=examScore(arg);c.yr.bar=true;c.money-=px(1000);
 if(r>=EXAMS.law.need){c.lic.law=true;add("mood",10);glow(5);return R("You passed the bar exam! You're officially a licensed attorney."+examTag(r,n),true,null,{title:"You passed!",tone:"yes"})}
 add("mood",-6);return R("You failed the bar exam. You can retake it next year."+examTag(r,n),true,null,{title:"You failed",tone:"no"})}
function pilotLicense(arg){const c=C();if(c.age<18)return R("You must be 18.",false);if(c.lic.pilot)return R("You already have your pilot's license.",false);if(!c.ed.diploma&&!c.ed.degrees.length)return R("You need a high school diploma first.",false);
 if(c.yr.pilot)return R("You've already tried this year.",false);if(c.money<px(12000))return R(`Flight training costs ${money(px(12000))}.`,false);
 if(arg===undefined)return examStart("pilot");const {r,n}=examScore(arg);c.yr.pilot=true;c.money-=px(12000);
 if(r>=EXAMS.pilot.need){c.lic.pilot=true;add("mood",8);glow(4);return R("You passed your flight test and earned your pilot's license!"+examTag(r,n),true,null,{title:"You passed!",tone:"yes"})}
 add("mood",-4);return R("You flunked your flight test. The instructor looked pale."+examTag(r,n),true,null,{title:"You failed",tone:"no"})}

// ----- Extra activities -----
function journal(){calm(8);add("mood",ri(1,3));const t=writeGain(2);return R(pick(["You wrote in your journal until your hand cramped.","You wrote down everything on your mind and felt lighter.","You looked back at old entries and laughed at yourself."])+t)}
// ----- Writing: a natural knack you're born with, plus practice that adds up over years -----
/** Natural talent, 0 to 100. Set once per character and never changes. */
function knack(){const c=C();if(c.knack==null){let h=7;for(const x of c.first+c.last+c.city)h=(h*31+x.charCodeAt(0))>>>0;c.knack=h%61+(h>>>9)%41}return c.knack}
const knackWord=()=>{const k=knack();return k>=80?"Born storyteller":k>=58?"A natural ear":k>=30?"Average":"Words don't come easily"};
/** What your pages are worth: mostly practice, with a head start for natural writers. */
const writeTalent=()=>clamp(Math.round(C().skills.writing*.85+knack()*.2));
/** How much writing skill practice can still add this year. Natural writers and the young learn faster, and it slows down near the top. */
const writeRoom=()=>Math.max(0,Math.min(100-C().skills.writing,Math.max(1,Math.round(((C().skills.writing>=70?4:7)+Math.round(knack()/20))*learnMul()))-yrCount("writeUp")));
/** Adds practice within the yearly limit and says what happened. */
function writeGain(n){const c=C(),room=writeRoom(),g=Math.min(room,learnGain(n));for(let i=0;i<g;i++)yrBump("writeUp");c.skills.writing+=g;return g?` Writing skill +${g}.`:c.skills.writing>=100?"":room?" "+LEARN_NONE:" You've learned all you can about writing this year."}
const WRITE_ACTS=[["read","Read a Book","Learn from other writers",6,5,2],["story","Write a Short Story","Practice, and maybe get published",10,10,2],["circle","Writers' Group","Share your pages with other writers",16,5,1],["class","Writing Workshop","A weekend with a published author",16,10,1]];
const writeOdds=()=>Math.max(3,Math.min(80,Math.round(writeTalent()*.8-4)));
function writeAct(x){const c=C(),[op,arg]=String(x).split("|"),A=WRITE_ACTS.find(a=>a[0]===op);if(!A)return R("Pick an activity.",false);
 const [,title,,min,e,lim]=A,cost=px(600),used=yrCount("wr:"+op),s=(c.dir?.scripts||[]).filter(s=>!s.group).slice(-1)[0],bar=()=>[["Writing skill",c.skills.writing]];
 if(c.age<min)return R(`You must be ${min}.`,false);if(used>=lim)return R("You've done that enough this year. Try again next year.",false);
 const ask=(desc,rows,buttons)=>R("",false,null,{ask:{a:"wr",title,cat:"Writing",icon:"pencil",art:null,desc,rows,meters:bar(),buttons:[...buttons.map(([l,k])=>[l,op+"|"+k]),["Never mind","cancel"]]}});
 if(!arg){if(op==="read")return ask("What are you in the mood for?",[],[["A great novel","novel"],["A famous movie script","script"],["Something trashy","trash"]]);
  if(op==="story")return ask("You have an idea and a free weekend. A magazine might want it.",[["Chance it gets published",writeOdds()+"%"]],[["Write it and send it out","send"],["Write it for yourself","keep"]]);
  if(op==="circle")return ask("Six writers, one table, too many opinions.",[],[["Read your pages out loud","loud"],["Sit back and listen","listen"],...(s?[["Bring "+s.title,"script"]]:[])]);
  return ask("Two days of classes with someone who has done it for a living.",[["Cost",money(cost)]],[["Pay and go","go"]])}
 if(op==="class"&&c.money<cost)return R(`You need ${money(cost)} for the workshop.`,false);
 return act(e,()=>{yrBump("wr:"+op);let m,t="yes",head=title;
  if(op==="read"){if(arg==="novel"){if(ch(.5))add("smarts",1);m="You finished it at two in the morning and went back to read the first page again."+writeGain(2)}
   else if(arg==="script"){add("stress",1);m="You read it with a pencil and marked every line that did two jobs at once."+writeGain(3)}
   else{add("mood",4);calm(4);m="It was terrible. You read it in one sitting."+writeGain(1)}}
  else if(op==="story"){const n=writeOdds(),up=writeGain(3);if(arg!=="send"){add("mood",2);calm(3);m="You wrote it, read it back, and only winced twice."+up}
   else if(ch(n/100)){const pay=px(60+writeTalent()*ri(4,9));c.money+=pay;tally("story");add("mood",6);glow(5);head="Published";m=`A magazine bought your story for ${money(pay)}.`+up}
   else{add("mood",-3);t="no";head="Rejected";m="The editor sent back a form letter with one kind word written in the corner."+up}}
  else if(op==="circle"){if(arg==="script"&&s){s.group=1;const g=Math.min(97-s.q,ri(2,5));s.q+=Math.max(0,g);m=`They argued about ${s.title} for two hours. By the end you knew what to fix. Script +${Math.max(0,g)}.`+writeGain(2)}
   else if(arg==="loud"){if(ch(.3+writeTalent()/160+c.st.charm/500)){add("mood",5);m="The room went quiet, and then everyone talked at once. They loved it."+writeGain(4)}else{add("mood",-4);t="no";m="Someone asked if it was meant to be funny. It wasn't."+writeGain(4)}}
   else m="You learned more from other people's mistakes than you expected."+writeGain(2)}
  else{c.money-=cost;add("stress",2);m="The author crossed out half your page, and they were right about all of it."+writeGain(5)}
  return R(m,true,{kicker:"Writing",title:head,body:m,tone:t,art:null,icon:"pencil",meters:bar()},{title:head,tone:t})})}
function writingScreen(){const c=C(),room=writeRoom();return{title:"Writing",html:card(null,statRow("Writing skill",c.skills.writing)+il("Natural talent",knackWord())+il("Learning speed at "+c.age,learnWord())+il("Left to learn this year",room?"+"+room:"Nothing more")+`<div class="muted">Good writers make better scripts, films and shows, and sell more books.</div>`)
 +WRITE_ACTS.map(([k,t,s,min,e,lim])=>{const done=yrCount("wr:"+k)>=lim;return li({a:"wr",x:k,icon:"pencil",art:null,title:t,sub:c.age<min?`Age ${min}+`:done?"Done this year":k==="class"?s+" · "+money(px(600)):s,tag:energyTag(e),off:c.age<min||done})}).join("")
 +(c.age>=10?li({a:"do",x:"journal",key:"a:journal",icon:"pencil",title:"Write in a Journal",sub:"Calm and writing skill",tag:energyTag(5)}):"")}}
const SALON={
 cut:{name:"Barber",cost:60,fresh:3,calm:0,mood:2,sub:"fresh look",text:"You got a fresh cut and the mirror approved."},
 dye:{name:"Dye Job",cost:140,fresh:4,calm:0,mood:3,charm:1,sub:"try a new color",text:"You walked out with a brand new color. Heads turned."},
 facial:{name:"Facial",cost:120,fresh:4,calm:5,mood:2,sub:"fresh look, calm",text:"You got a facial. Your skin has never been this happy."},
 massage:{name:"Massage",cost:150,fresh:1,calm:14,mood:3,sub:"deep relaxation",text:"You got a long massage and forgot your name."},
 nails:{name:"Nail Salon",cost:70,fresh:3,calm:3,mood:2,sub:"polished nails",text:"You got your nails done. They look unreal."},
 shave:{name:"Shave",cost:35,fresh:2,calm:3,mood:1,sub:"hot towel shave",text:"You got a hot towel shave and felt ten years younger."},
 tan:{name:"Tanning Salon",cost:50,fresh:2,calm:2,mood:3,charm:1,risk:.04,sub:"a quick glow",text:"You spent a while in the tanning bed and came out glowing."},
 wax:{name:"Waxing Salon",cost:90,fresh:3,calm:-2,mood:1,sub:"smooth and sore",text:"You got waxed. It stung, but you feel smooth."},
 spa:{name:"Spa Day",cost:500,fresh:6,calm:20,mood:5,sub:"the works",text:"You spent a whole day at the spa. You're a new person."}};
function salon(kind){const S2=SALON[kind];if(!S2)return R("Pick a treatment.",false);const c=C(),cost=c.age>=18?S2.cost:0;if(c.money<cost)return R(`That costs ${money(cost)}.`,false);c.money-=cost;
 c.fresh=Math.min(10,c.fresh+S2.fresh);calm(S2.calm);add("mood",S2.mood);if(S2.charm)add("charm",S2.charm);glow(1);
 if(S2.risk&&ch(S2.risk)){add("health",-3);return R(S2.text+" You also got a nasty sunburn.")}return R(S2.text)}
const MOVIES={comedy:{name:"Comedy",mood:5,calm:5,text:"You laughed so hard you got shushed."},documentary:{name:"Documentary",mood:2,calm:2,learn:2,text:"You watched a documentary about deep sea fish and learned too much."},drama:{name:"Drama",mood:3,calm:3,text:"You watched a heavy drama and sat through the whole credits."},horror:{name:"Horror",mood:3,calm:-4,text:"You watched a horror film and checked behind the shower curtain for a week."},romance:{name:"Romance",mood:4,calm:4,charm:1,text:"You cried at a romantic movie and bought popcorn to cope."},action:{name:"Action",mood:5,calm:2,text:"You watched a movie where everything exploded. It was great."},scifi:{name:"Sci-Fi",mood:4,calm:2,learn:1,text:"You watched a space epic and argued about the ending afterward."}};
function movies(kind){const c=C(),M=MOVIES[kind||"comedy"];if(!M)return R("Pick a movie.",false);if(c.age>=18&&c.money<px(20))return R("You can't afford a movie ticket.",false);if(c.age>=18)c.money-=px(15);
 add("mood",M.mood);calm(M.calm);if(M.charm)add("charm",M.charm);if(M.learn)c.learn=Math.min(40,c.learn+M.learn);return R(M.text)}
function outdoor(kind){const c=C();const O={hike:["You hiked a mountain trail and the view was worth every step.",0,[2,4],8,2],camp:["You camped under the stars and cooked beans on a fire.",150,[1,3],10,4],fish:["You sat by the lake and caught one fish. It was small. You were proud.",40,[0,1],14,3]}[kind];
 if(!O)return R("Pick something.",false);if(c.age>=18&&c.money<O[1])return R(`That costs ${money(O[1])}.`,false);if(c.age>=18)c.money-=O[1];
 add("fitness",ri(O[2][0],O[2][1]));calm(O[3]);add("mood",O[4]);
 if(kind==="hike"&&ch(.03)){add("health",-3);return R("You twisted your ankle on the way down, but it was a good hike.")}
 return R(O[0])}
// ----- Doctor visits (BitLife-style list). Each is limited per year instead of costing energy. -----
const payFor=(cost,what)=>{const c=C();if(c.age<18)return null;if(c.money<cost)return R(`${what} costs ${money(cost)}.`,false);c.money-=cost;return null};
// Only active injuries and acute complications qualify. Stabilizing a flare leaves the diagnosis in place.
const ER_CASES=[
 ["concussion","Your head is pounding and you've started vomiting after a blow to the head.","The ER team checked your reflexes and kept you under observation. You went home with a concussion recovery plan."],
 ["broken_leg","Your leg is swelling fast. You can't put any weight on it.","An X-ray showed a break in your leg. The team set the bone and fitted you with a cast and crutches."],
 ["broken_arm","Your arm is bent at an odd angle and you can barely move it.","An X-ray confirmed a fracture. The team set your arm and put it in a cast."],
 ["heart_disease","A crushing pain spreads from your chest to your jaw.","The team ran an ECG and treated the chest pain. You're stable, but your heart disease still needs follow-up.",true],
 ["asthma","You're gasping for air. Your inhaler hasn't relieved the wheezing.","A breathing treatment eased the attack. You can breathe comfortably again, but you still have asthma.",true],
 ["pneumonia","Your fever has spiked and you're struggling to breathe even at rest.","The team gave you oxygen and started treatment for pneumonia. Your breathing stabilized overnight.",true],
 ["diabetes","You're shaking and confused. Your blood sugar has dropped dangerously low.","The team gave you glucose and monitored you until you were alert again. You'll still need care for diabetes.",true]
];
function er(arg){
 const c=C(),em=ER_CASES.find(([id,,,flare])=>hasCond(id)&&(!flare||(c.st.health<=25&&!yrCount("er:"+id))));
 const prompt=(title,desc,rows=[],buttons=[["Got it","cancel"]])=>R("",false,null,{ask:{cat:"Emergency Room",icon:"cross",a:"erchoice",title,desc,rows,buttons}});
 if(!em){
  if(!c.conds.length)return prompt("ER admission declined","The triage nurse turned you away. You have no active injury or diagnosed illness.");
  const id=c.conds[0],name=CONDS[id].name.toLowerCase();
  if(yrCount("er:"+id))return prompt("Follow-up care",`Your emergency has been treated. Follow up with the Doctor about your ${name}.`);
  const doc=c.age>=18&&CONDS[id].h>=5?"Specialist":"Doctor";
  return prompt("Routine care",`The nurse found no emergency signs linked to your ${name}. See the ${doc} for an exam and a treatment plan.`)}
 const [id,desc,care,flare]=em,quote=(arg||"").split("|"),base=Number(quote[1]);
 if(quote[0]!==id||!Number.isInteger(base)||base<1500||base>6000){
  const price=ri(1500,6000),cost=c.age<18?0:hx(price);
  return prompt(CONDS[id].name,desc,[["ER visit",cost?money(cost):"No charge"]],[["Go to the ER",id+"|"+price],["Cancel","cancel"]])}
 const e=payFor(hx(base),"The emergency room");if(e)return e;
 add("health",ri(8,15));add("stress",4);
 if(flare)yrBump("er:"+id);else c.conds=c.conds.filter(x=>x!==id);
 return R(care,true,null,{title:flare?"Stabilized":CONDS[id].name,tone:"yes"})}
function optometrist(){const c=C();const e=payFor(hx(120),"An eye exam");if(e)return e;add("mood",2);
 return R(ch(.3)?"Your eyes were slightly worse than last time. You picked out a stylish new pair of glasses.":pick(["The optometrist said your eyes are in great shape. Better than 20/20, even.","You read the little letters, looked at the puff of air, and left with a free pamphlet."]))}
function donateBlood(){const c=C();if(c.age<16)return R("You must be 16 to donate.",false);add("health",-1);add("karma",4);add("mood",3);return R(pick(["You donated blood and got a free cookie and a sticker.","You gave blood. A nurse said you saved up to three lives.","You rolled up your sleeve, looked away and donated a pint of blood."]))}
function donatePlasma(){const c=C();if(c.age<18)return R("You must be 18 to donate plasma.",false);const pay=ri(40,70);c.money+=pay;add("health",-2);add("karma",2);return R(`You sat in a donation chair for two hours and were paid ${money(pay)}.`)}
function psychiatrist(){const c=C(),cost=c.age<18?0:hx(250);const e=payFor(cost,"A psychiatrist visit");if(e)return e;calm(14);add("mood",ri(3,8));
 let m=c.age<18?"You talked things through with the school counselor.":"You laid on a couch and talked about your childhood for an hour.";
 for(const id of["depression","anxiety"])if(hasCond(id)&&ch(.35)){c.conds=c.conds.filter(x=>x!==id);m+=` Your ${CONDS[id].name.toLowerCase()} is finally lifting.`}
 if(c.addict.alcohol>40||c.addict.gambling>40)m+=" You talked about your habits.";return R(m)}
function witchDoctor(){const c=C();const e=payFor(hx(400),"The witch doctor");if(e)return e;const x=rnd();
 if(x<.25&&c.conds.length){const id=pick(c.conds);c.conds=c.conds.filter(y=>y!==id);add("mood",4);return R(`The witch doctor shook some bones, chanted for ten minutes and declared your ${CONDS[id].name.toLowerCase()} gone. It actually worked!`)}
 if(x<.5){add("mood",6);return R("You drank something green and bubbling. You feel strangely lighter. You will never know why.")}
 if(x<.75)return R("The witch doctor kept your money and handed you a jar of mystery sludge. Nothing happened.");
 if(x<.9){add("health",-6);return R("The sludge was not for drinking. You spent the night regretting it.")}
 add("mood",-3);return R("The witch doctor looked at your palm, gasped, and refused to tell you what he saw.")}
function altDoc(kind){const c=C(),A={acu:["Acupuncturist",120],chiro:["Chiropractor",90],colon:["Colon hydrotherapy",200],homeo:["Homeopathic doctor",80]}[kind];if(!A)return R("Pick a treatment.",false);
 if(c.age<18)return R("You must be 18.",false);const e=payFor(A[1],A[0]);if(e)return e;
 if(kind==="acu"){calm(10);if(ch(.08)){add("health",-3);return R("The acupuncturist hit a nerve. You left feeling worse than when you came in.")}add("health",ri(1,3));return R("You lay still while tiny needles did their thing. You feel oddly relaxed.")}
 if(kind==="chiro"){if(ch(.06)){add("health",-5);return R("The chiropractor cracked something that was not supposed to crack. Ouch.")}add("health",ri(2,4));return R("CRACK. Your back feels amazing.")}
 if(kind==="colon"){const m=ri(-3,4);add("mood",m);add("health",ri(-2,2));return R(m>=0?"You got your colon cleansed. You feel lighter. Mostly emotionally.":"You got your colon cleansed. You will never speak of it again.")}
 add("mood",2);if(c.conds.length&&ch(.03)){const id=pick(c.conds);c.conds=c.conds.filter(y=>y!==id);return R(`The homeopath handed you a vial of water. Your ${CONDS[id].name.toLowerCase()} cleared up, which is statistically absurd.`)}
 return R("The homeopath gave you a tiny vial of what is, scientifically, water. It was very expensive water.")}
function checkupDoctor(){return doctor()}
function specialist(){const c=C();const cost=hx(1200);if(c.age>=18&&c.money<cost)return R(`A specialist visit costs ${money(hx(1200))}.`,false);if(c.age>=18)c.money-=cost;
 add("health",ri(3,6));const cured=[],still=[];
 c.conds=c.conds.filter(id=>{const k=CONDS[id];if(ch(Math.min(.95,k.dc+.3))&&k.dc>0||ch(k.dc)){cured.push(k.name.toLowerCase());return false}still.push(k.name.toLowerCase());return true});
 let m="You saw a specialist.";if(cured.length)m+=` They treated your ${list(cured)}.`;if(still.length)m+=` Your ${list(still)} is beyond what anyone can fix right now.`;if(!cured.length&&!still.length)m+=" They found nothing wrong.";return R(m)}
const SURGERIES={nose:{name:"Nose Job",cost:6000,gain:5,risk:.05},face:{name:"Face Lift",cost:12000,gain:9,risk:.08},wrinkle:{name:"Wrinkle Injections",cost:1500,gain:2,risk:.02},eyelid:{name:"Eyelid Surgery",cost:4500,gain:3,risk:.04},lipo:{name:"Liposuction",cost:9000,gain:6,risk:.07},tuck:{name:"Tummy Tuck",cost:11000,gain:7,risk:.08},body:{name:"Body Contouring",cost:15000,gain:8,risk:.1},hair:{name:"Hair Restoration",cost:7000,gain:4,risk:.03},teeth:{name:"Veneers",cost:4000,gain:4,risk:.02},enhance:{name:"Enhancement Surgery",cost:8000,gain:3,risk:.06,only:"male"},affirm:{name:"Gender Affirmation Surgery",cost:40000,gain:2,risk:.08,special:"gender"}};
function plastic(kind){const c=C(),X=SURGERIES[kind];if(!X)return R("Pick a procedure.",false);if(c.age<18)return R("You must be 18.",false);if(X.only&&c.g!==X.only)return R("That procedure isn't available to you.",false);if(c.money<X.cost)return R(`${X.name} costs ${money(X.cost)}.`,false);
 c.money-=X.cost;if(ch(X.risk)){c.surgery=Math.max(0,c.surgery-4);add("charm",-8);add("health",-5);return R(`Your ${X.name.toLowerCase()} went badly wrong. You look worse, and it hurt.`)}
 c.surgery+=X.gain;add("charm",tr(X.gain/2));glow(3);if(X.special==="gender"){c.g=c.g==="male"?"female":"male";return R(`You had gender affirmation surgery. You feel more like yourself than ever.`)}return R(`You had ${X.name.toLowerCase()}. You love the results.`)}
function rehabFor(k){const c=C(),ad=c.addict;if(!(k in ad)||ad[k]<20)return R("You don't need rehab for that.",false);if(c.age>=18&&c.money<hx(6000))return R(`Rehab costs ${money(hx(6000))}.`,false);
 if(c.age>=18)c.money-=hx(6000);const name={nicotine:"smoking",alcohol:"drinking",gambling:"gambling"}[k];
 if(ch(.78-ad[k]/300)){ad[k]=10;if(k==="nicotine")c.habits.smoke=false;if(k==="alcohol")c.habits.drink="none";add("health",5);glow(5);return R(`You completed rehab for ${name}. You feel like a new person.`)}
 ad[k]=Math.max(0,ad[k]-15);return R(`You went to rehab for ${name}, but checked yourself out early.`)}
const GAMES={blackjack:{name:"Blackjack",table:true,p:.46,pay:1,verb:"at blackjack"},craps:{name:"Craps",table:true,prem:1,p:.49,pay:1,verb:"at craps"},fights:{name:"Fight Betting",table:true,prem:1,p:.45,pay:1.1,verb:"on a prize fight"},highlow:{name:"High-Low",table:true,prem:1,p:.49,pay:1,verb:"at high-low"},holdem:{name:"Texas Hold'em",table:true,prem:1,p:.46,pay:1,verb:"at hold'em"},keno:{name:"Keno",table:true,prem:1,p:.2,pay:1,verb:"at keno"},roulette:{name:"Roulette",table:true,prem:1,p:.47,pay:1,verb:"on red at roulette"},shuffle:{name:"Three-Card Shuffle",table:true,prem:1,p:.33,pay:1.85,verb:"at three-card shuffle"},slots:{name:"Slot Machines",table:true,prem:1,p:.28,pay:2.5,verb:"on the slots"},sports:{name:"Sports Betting",table:true,prem:1,p:.48,pay:1,verb:"on a game"},horses:{name:"Horse Races",p:.15,pay:5.5,verb:"on a long-shot horse"}};
const KENO_PAY=[2,-.5,-.5,-.2,.1,.7,4,20,100,600,4000];
const CARD_N=r=>({11:"Jack",12:"Queen",13:"King",14:"Ace"})[r]||String(r);
const HAND_N=["High card","Pair","Two pair","Three of a kind","Straight","Flush","Full house","Four of a kind","Straight flush"];
function score5(cs){const r=cs.map(x=>x[0]).sort((a,b)=>b-a),fl=cs.every(x=>x[1]===cs[0][1]),cnt={};r.forEach(v=>cnt[v]=(cnt[v]||0)+1);
 let st=new Set(r).size===5&&r[0]-r[4]===4?r[0]:0;if(!st&&new Set(r).size===5&&r.join()==="14,5,4,3,2")st=5;
 const g=Object.entries(cnt).map(([v,n])=>[n,+v]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]),k=g.map(x=>x[1]);
 let cat=0;if(st&&fl)cat=8;else if(g[0][0]===4)cat=7;else if(g[0][0]===3&&g[1][0]===2)cat=6;else if(fl)cat=5;else if(st)cat=4;else if(g[0][0]===3)cat=3;else if(g[0][0]===2&&g[1][0]===2)cat=2;else if(g[0][0]===2)cat=1;
 return[cat,...(st?[st]:k)]}
function best7(cs){let b=null;for(let i=0;i<7;i++)for(let j=i+1;j<7;j++){const h=cs.filter((_,x)=>x!==i&&x!==j),sc=score5(h);if(!b||cmpS(sc,b)>0)b=sc}return b}
function cmpS(a,b){for(let i=0;i<Math.max(a.length,b.length);i++){const d=(a[i]||0)-(b[i]||0);if(d)return d}return 0}
function quickRound(game,bet){
 if(game==="highlow"){let a=ri(2,14),b=ri(2,14);const hi=a<=8,pw=hi?(14-a)/13:(a-2)/13,win=hi?b>a:b<a,mult=.94*(1-pw)/pw;
  return{net:win?Math.max(1,Math.round(bet*mult)):-bet,text:`The card was a ${CARD_N(a)}. You called ${hi?"higher":"lower"} and the next card was a ${CARD_N(b)}.`}}
 if(game==="shuffle"){const pick1=ri(0,2),q=ri(0,2),win=pick1===q;return{net:win?Math.round(bet*1.85):-bet,text:win?"The dealer shuffled the cards at a blur. You tracked the queen and pointed right at her.":"The dealer shuffled the cards at a blur. You pointed at the wrong card."}}
 if(game==="sports"){const me=ri(10,35),them=ri(10,35),fav=ch(.5),w=fav?ch(.57):ch(.39),a=w?Math.max(me,them)+ri(1,6):Math.min(me,them),b=w?Math.min(me,them):Math.max(me,them)+ri(1,6),pay=fav?.75:1.3;
  return{net:w?Math.round(bet*pay):-bet,text:`You backed the ${fav?"favorites":"underdogs"}. They ${w?"won":"lost"} ${w?a:b}-${w?b:a}.`}}
 if(game==="keno"){const pool=[...Array(80).keys()],draw=new Set();while(draw.size<20)draw.add(pool[ri(0,79)]);const mine=new Set();while(mine.size<10)mine.add(pool[ri(0,79)]);
  let hit=0;mine.forEach(x=>{if(draw.has(x))hit++});const m=KENO_PAY[hit];return{net:Math.round(bet*m),text:`You marked 10 numbers and hit ${hit}.`}}
 if(game==="holdem"){const deck=[];for(let r=2;r<=14;r++)for(let s2=0;s2<4;s2++)deck.push([r,s2]);const d=[];while(d.length<9){const x=deck.splice(ri(0,deck.length-1),1)[0];d.push(x)}
  const mine=d.slice(0,2),opp=d.slice(2,4),board=d.slice(4,9),a=best7([...mine,...board]),b=best7([...opp,...board]),cm=cmpS(a,b);
  const t=`Your ${CARD_N(mine[0][0])} and ${CARD_N(mine[1][0])} made ${HAND_N[a[0]].toLowerCase()}; the dealer had ${HAND_N[b[0]].toLowerCase()}.`;
  return cm>0?{net:bet,text:t+" You win."}:cm<0?{net:-bet,text:t+" The dealer wins."}:{net:0,text:t+" It's a split pot."}}
 return{net:-bet,text:""}}
function gamble(game,bet){const c=C(),G=GAMES[game];if(!G)return R("Pick a game.",false);if(G.table)return casinoOpen(game);{const g=gambleStop();if(g)return R(g,false)}
 bet=bet==="all"?Math.max(0,c.money):+bet;if(!(bet>0)||c.money<bet)return R("You don't have that much cash.",false);
 c.addict.gambling=clamp(c.addict.gambling+(bet>=c.money*.5?12:6));
 if(G.quick){const q=quickRound(game,bet);c.money+=q.net;add("mood",q.net>0?4:q.net<0?-4:0);if(c.addict.gambling>60)add("stress",5);
  return R(q.net>0?`${q.text} You bet ${money(bet)} and won ${money(q.net)}!`:q.net<0?`${q.text} You bet ${money(bet)} and lost ${money(-q.net)}.`:`${q.text} You got your ${money(bet)} back.`)}
 const win=ch(G.p);const prize=Math.round(bet*G.pay);c.money+=win?prize:-bet;add("mood",win?4:-4);if(c.addict.gambling>60)add("stress",5);
 return R(win?`You bet ${money(bet)} ${G.verb} and won ${money(prize)}!`:`You bet ${money(bet)} ${G.verb} and lost it all.`)}
function sweepstakes(){const c=C();if(c.age<18)return R("You must be 18.",false);if(c.yr.sweeps)return R("You already entered this year.",false);c.yr.sweeps=true;
 if(ch(1/1500)){const w=25000;c.money+=w;add("mood",12);return R(`You won the sweepstakes: ${money(w)}!`)}return R("You entered a sweepstakes. No luck, but it was free.")}
const SHOP={clothes:{name:"New wardrobe",cost:400,mood:3,fresh:3},tech:{name:"Latest gadget",cost:900,mood:4},jewelry:{name:"Fine jewelry",cost:3500,mood:5,fresh:4,hold:true},furniture:{name:"Furniture set",cost:2500,mood:3},art:{name:"Original artwork",cost:6000,mood:4,hold:true}};
const itemValue=i=>{const y=Math.max(0,C().age-i.bought);if(i.fake)return Math.round(i.cost*.04);const hold=i.hold??((SHOP[i.id]||ACCS[i.id]||{}).hold);return Math.round(hold?i.cost*1.03**y*(i.fine?.9:1):i.cost*(i.dep||.6)**y*.7)}
const ACCS={watch:{name:"Wristwatch",cost:900,mood:3,charm:2},shades:{name:"Sunglasses",cost:180,mood:2,charm:1},bag:{name:"Designer handbag",cost:1800,mood:4,charm:2},hat:{name:"Stylish hat",cost:60,mood:1,charm:1},chain:{name:"Gold chain",cost:2600,mood:4,charm:3,hold:true}};
function shop(k){const c=C(),X=SHOP[k]||ACCS[k];if(!X)return R("Pick something.",false);if(c.age<13)return R("You're too young to shop alone.",false);const cost=c.age<18?Math.round(X.cost/8):X.cost;
 if(c.money<cost)return R(`That costs ${money(cost)}.`,false);c.money-=cost;add("mood",X.mood);glow(2);if(X.fresh)c.fresh=Math.min(10,c.fresh+X.fresh);if(X.charm)add("charm",X.charm);
 if(c.items.length<30)c.items.push({id:k,name:X.name,cost,bought:c.age,hold:!!X.hold});return R(`You bought ${X.name.toLowerCase()} for ${money(cost)}.`)}
function sellItem(i){const c=C(),it=c.items[+i];if(!it)return R("Pick an item.",false);const v=itemValue(it);c.items.splice(+i,1);c.money+=v;return R(`You sold your ${it.name.toLowerCase()} for ${money(v)}.`)}
function repairCar(i=null){const c=C(),k=ownedCar(i);if(!k)return R("Pick a car.",false);const cost=carRepairCost(k);if((k.cond??70)>=90)return R("Your car is in great shape already.",false);if(c.money<cost)return R(`The repair costs ${money(cost)}.`,false);
 c.money-=cost;k.cond=100;return R(`You paid ${money(cost)} to get your car back in top shape.`)}
function adoptStop(){const c=C();if(c.age<CI().adopt)return`You must be ${CI().adopt} to adopt in ${c.country}.`;if(ppl("child").length>=6)return"Your house is full!";if(c.money<px(15000))return`Adoption costs about ${money(px(15000))}.`;if(c.yr.baby)return"Give it a year.";return null}
function adoptOffers(){const c=C(),n=ri(4,5),L=[];for(let i=0;i<n;i++){const g=ch(.5)?"male":"female";L.push({first:kidName(g,L.map(x=>x.first)),g,age:ri(0,12),close:ri(60,90)})}
 for(const x of L)x.dna=cultureDna({...x,last:c.last},true);L.sort((a,b)=>a.age-b.age);c.adoptPool=L;return L}
const adoptLabel=x=>`${x.first} · ${x.age?x.age+"-year-old":"baby"} ${x.g==="male"?"boy":"girl"}`;
function adoptChild(i){const c=C(),stop=adoptStop();if(stop)return R(stop,false);const x=(c.adoptPool||[])[+i];if(!x)return R("Pick a child to adopt.",false);
 c.yr.baby=true;c.money-=px(15000);c.adoptPool=null;if(!ch(.65))return R("Your adoption application is still pending. The agency said to check back.");
 const b=mkPerson("child",x.g,x.age,c.last,x.close);b.first=x.first;b.dna=x.dna||cultureDna(b,true);c.people.push(b);tally("adopt");add("mood",12);glow(8);return R(`You adopted ${b.first}, a ${b.age?b.age+"-year-old":"baby"} ${b.g==="male"?"boy":"girl"}!`)}
function babyOk(){const c=C();if(c.preg)return R("A baby is already on the way.",false);if(c.yr.baby)return R("Give it a year.",false);if(ppl("child").length>=6)return R("Your house is full!",false);return null}
function birth(c,text,twins,dna){const b=mkPerson("child",null,0,c.last,ri(80,100)),q=partner(),mix=(mine,theirs)=>clamp((mine+(theirs??50))/2*.6+ri(10,95)*.4),face=p=>{const d=dna||dnaOf(partner());p.dna=childDna(p,dnaOf(c),d);p.smarts=mix(c.iq,q?.smarts);p.looks=mix(c.looks,q?.looks)};face(b);c.people.push(b);let t=`${text} You welcomed a baby ${b.g==="male"?"son":"daughter"}!`;
 if(twins&&ch(.12)&&ppl("child").length<6){const b2=mkPerson("child",null,0,c.last,ri(80,100));face(b2);c.people.push(b2);t+=` And a surprise: twins! You also have a ${b.g===b2.g?"second ":""}${b2.g==="male"?"son":"daughter"}.`}
 add("mood",12);glow(8);return R(t)}
function fertility(kind){const c=C();kind=kind||"treat";
 if(kind==="donate"){if(c.g!=="male")return R("This one isn't available to you.",false);if(c.age<18)return R("You must be 18.",false);const pay=ri(150,500);c.money+=pay;add("mood",2);add("karma",2);return R(`You made a donation at the clinic and earned ${money(pay)}. Someone's family will be grateful.`)}
 if(kind==="vasectomy"){if(c.g!=="male")return R("This one isn't available to you.",false);if(c.age<20)return R("You must be 20.",false);if(c.sterile)return R("You've already had the procedure.",false);if(c.money<hx(500))return R(`The procedure costs ${money(hx(500))}.`,false);c.money-=hx(500);c.sterile=true;add("mood",1);return R("You had a vasectomy. The doctor says you are all set. For good.")}
 if(c.age<20||c.age>(kind==="surrogate"?60:kind==="ivf"?50:48))return R("The clinic can't help at your age.",false);
 const cost={treat:8000,ivf:15000,surrogate:50000}[kind];if(!cost)return R("Pick a service.",false);if(c.money<cost)return R(`That costs ${money(cost)}.`,false);const bad=babyOk();if(bad)return bad;
 if(c.sterile&&c.g==="male"&&kind!=="surrogate")return R("The procedure you had makes this impossible.",false);
 c.yr.baby=true;c.money-=cost;const p=kind==="surrogate"?.92:kind==="ivf"?Math.max(.25,.8-Math.max(0,c.age-33)*.03):Math.max(.15,.65-Math.max(0,c.age-33)*.03);
 if(!ch(p))return R(kind==="ivf"?"The IVF cycle didn't take this time. The doctors say to try again.":"The treatment didn't work this time. The doctors say to keep trying.");
 c.preg={text:kind==="surrogate"?"A surrogate carried your child to term.":kind==="ivf"?"The IVF cycle worked.":"The clinic's treatment worked.",twins:kind==="ivf",dna:dnaOf(partner())};
 return R(kind==="surrogate"?"A surrogate is carrying your child. The baby is due in about nine months.":kind==="ivf"?"The IVF cycle worked! The baby is due in about nine months.":"The treatment worked! The baby is due in about nine months.")}
/** Births happen at the next birthday: conception takes the rest of this year, the baby arrives with the new one. */
function yBirth(){const c=C(),p=c.preg;if(!p||!c.alive)return;c.preg=null;c.yr.baby=true;const n=c.people.length,r=birth(c,p.text,p.twins,p.dna),L=c.people.slice(n);write(r.m);
 queueP({kind:"babyname",id:"babyname",cat:"Family",icon:"baby",tone:"yes",title:L.length>1?"Twins!":"A New Baby!",text:r.m+(L.length>1?" What will you name them?":" What will you name "+(L[0].g==="male"?"him?":"her?")),ids:Object.fromEntries(L.map((b,i)=>["b"+i,b.id])),folks:L.map(clone),names:L.map(b=>b.first),choices:[{i:0,text:L.length>1?"Name them":"Name "+(L[0].g==="male"?"him":"her"),ok:true}]})}
/** Why these baby names can't be used, or "". An empty box means the suggested name. */
function babyNameStop(p){const n=babyNames(p).map(x=>x.toLowerCase()),ids=Object.values(p.ids);if(new Set(n).size<n.length)return"Give each baby a different name.";
 const k=ppl("child").find(x=>!ids.includes(x.id)&&n.includes(x.first.toLowerCase()));return k?`You already have a child named ${k.first}.`:""}
const babyNames=p=>p.folks.map((b,i)=>{const s=String(p.names[i]||"").replace(/[<>{}\s]+/g," ").trim().slice(0,20);return s?s[0].toUpperCase()+s.slice(1):b.first});
function resolveBabyName(p){const n=babyNames(p),L=Object.values(p.ids).map(person);L.forEach((b,i)=>b.first=n[i]);write(L.length>1?`You named the twins ${n.join(" and ")}.`:`You named your ${L[0].g==="male"?"son":"daughter"} ${n[0]}.`)}

function pray(){const c=C();add("mood",ri(2,4));calm(6);add("karma",2);return R(ch(.05)?"You prayed, and for a moment felt certain someone was listening.":pick(["You said a quiet prayer and felt lighter.","You sat in silence and asked for guidance.","You prayed for the people you love."]))}
function zoo(){const c=C();const cost=c.age>=18?px(40):0;if(c.money<cost)return R(`Tickets cost ${money(px(40))}.`,false);c.money-=cost;add("mood",ri(4,7));calm(4);if(c.age<12)c.learn=Math.min(40,c.learn+1);return R(pick(["You watched the penguins waddle around for an hour.","You fed a giraffe. It was enormous and delighted.","A monkey stole a stranger's hat. Best day ever."]))}
function setWill(id){const c=C(),p=c.people.find(x=>x.id===id);if(!p)return R("Pick someone.",false);c.heir=id;return R(`You wrote a will and left everything to ${p.first} ${p.last}.`)}
// ----- Activities registry -----
// grp: submenu it belongs to (null = top level). rows: expands into one row per option, called with the option key.
const GRPS={
 writing:{t:"Writing",s:"Become a better writer",icon:"pencil",min:6,hidden:1},
 mindbody:{t:"Mind & Body",s:"Work on self-improvement",icon:"leaf",min:3},
 home:{t:"At Home",s:"Chores, allowance and family",icon:"home",min:5,max:17},
 salon:{t:"Salon & Spa",s:"Take time for yourself",icon:"spark",min:13},
 vacation:{t:"Vacation",s:"Go on a vacation",icon:"plane",min:18},
 outdoor:{t:"Outdoor",s:"Spend time with nature",icon:"leaf",min:6},
 night:{t:"Night Out",s:"Go out and have fun",icon:"party",min:4},
 martial:{t:"Martial Arts",s:"Train in a fighting style",icon:"bolt",min:8,hidden:true},
 hobbies:{t:"Hobbies",s:"Build a skill",icon:"music",min:6},
 doctor:{t:"Doctor",s:"Visit the doctor",icon:"cross",min:0},
 altdoc:{t:"Alternative Doctors",s:"Seek alternative medicine",icon:"leaf",min:18,hidden:true},
 fertility:{t:"Fertility",s:"Visit a fertility clinic",icon:"heart",min:18},
 movies:{t:"Movie Theater",s:"Catch a movie",icon:"film",min:6},
 accessories:{t:"Accessories",s:"Add some style",icon:"bag",min:10},
 will:{t:"Will & Testament",s:"Choose who inherits",icon:"doc",min:18},
 surgery:{t:"Plastic Surgery",s:"Change your look",icon:"scissors",min:18},
 rehab:{t:"Rehab",s:"Battle your addictions",icon:"sun",min:13},
 gamble:{t:"Gamble",s:"Visit a local casino",icon:"dice",min:18},
 pets:{t:"Pets",s:"Get a pet",icon:"paw",min:5},
 shopping:{t:"Shopping",s:"Go shopping",icon:"bag",min:13}};
const ACTS=[
 {id:"chores",lim:2,grp:"home",rows:()=>[["tidy","Tidy Your Room","Earn a little"],["lawn","Mow the Lawn","Earn some money"]].concat(C().age>=11?[["babysit","Babysit","Best pay"]]:[]),e:10,min:5,icon:"home",fn:k=>homeAct("chores",k)},
 {id:"askfor",lim:1,grp:"home",rows:()=>[["allowance","Ask for Money","Likely, if you get along"],["bike","Ask for a Bike","A long shot"],["console","Ask for a Game Console","A long shot"],["trip","Ask for a Family Trip","A long shot"]],e:0,min:5,icon:"gift",fn:k=>homeAct("ask",k)},
 {id:"sibtime",lim:2,grp:"home",rows:()=>ppl("sibling").length?[["play","Play Together","Grow closer"],["teach","Help with Homework","Grow closer and smarter"],["prank","Play a Prank","Fun, with a risk of being grounded"]]:[],e:5,min:5,icon:"people",fn:k=>homeAct("sib",k)},
 {id:"gym",lim:2,grp:"mindbody",t:a=>a<13?"Play Outside":"Work Out",s:()=>"Fitness and health",e:20,min:3,icon:"run",fn:gym},
 {id:"run",lim:2,grp:"mindbody",t:()=>"Go for a Run",s:()=>"Fitness, less stress",e:15,min:10,icon:"run",fn:run},
 {id:"martiallink",grp:"mindbody",link:"martial",t:()=>"Martial Arts",s:()=>"Belts, moves and self-defense",e:0,min:8,icon:"bolt"},
 {id:"martial",lim:3,grp:"martial",rows:martialRows,e:15,min:8,icon:"bolt",fn:martialClass},
 {id:"meditate",lim:2,grp:"mindbody",t:a=>a<13?"Quiet Time":"Yoga & Meditation",s:()=>"Lowers stress",e:10,min:6,icon:"leaf",fn:meditate},
 {id:"journal",lim:2,grp:"mindbody",t:()=>"Write in a Journal",s:()=>"Calm and writing skill",e:5,min:10,icon:"pencil",fn:journal},
 {id:"writelink",grp:"mindbody",link:"writing",t:()=>"Writing",s:()=>"Become a better writer",e:0,min:6,icon:"pencil"},
 {id:"study",lim:2,grp:"mindbody",t:a=>a<13?"Read Books":"Study on Your Own",s:()=>"Smarts over time",e:15,min:4,icon:"book",fn:study},
 {id:"rest",grp:"mindbody",t:()=>"Take It Easy",s:()=>"Calm and mood, once a year",e:0,min:0,icon:"moon",fn:rest},
 {id:"salon",lim:1,grp:"salon",rows:()=>Object.entries(SALON).map(([k,x])=>[k,x.name,C().age>=18?`${money(x.cost)} · ${x.sub}`:"Free"]),e:5,min:13,icon:"spark",fn:salon},
 {id:"vacation",trip:true,grp:"vacation",rows:()=>Object.entries(TRIPS).map(([k,t])=>[k,t.name,`Plan a ${t.name.toLowerCase()}`]).sort((a,b)=>a[1].localeCompare(b[1])),e:10,min:18,icon:"plane",fn:vacation},
 {id:"outdoor",lim:1,grp:"outdoor",rows:()=>[["hike","Go Hiking","Free · fitness and calm"],["camp","Go Camping",`${money(px(150))}`],["fish","Go Fishing",`${money(px(40))} · peace and quiet`]],e:15,min:6,icon:"leaf",fn:outdoor},
 {id:"goOut",lim:2,grp:"night",t:a=>a<13?"Play with Friends":"Go Out",s:()=>"Mood, maybe a new friend",e:15,min:4,icon:"party",fn:goOut},
 {id:"party",lim:1,grp:"night",t:()=>"Party",s:()=>"Big fun, some risk",e:20,min:13,icon:"party",fn:party},
 {id:"movies",lim:2,grp:"movies",rows:()=>Object.entries(MOVIES).map(([k,x])=>[k,x.name,C().age>=18?`${money(px(15))}`:"Free"]),e:5,min:6,icon:"film",fn:movies},
 {id:"concert",lim:1,grp:"night",t:()=>"Concert",s:()=>`${money(px(80))}`,e:10,min:13,icon:"music",fn:concert},
 {id:"hobby",lim:2,grp:"hobbies",rows:()=>Object.entries(HOBBIES).map(([k,h])=>[k,h.name,`Skill ${C().skills[k]}`]),e:15,min:6,icon:"music",fn:hobby},
  {id:"altlink",grp:"doctor",link:"altdoc",t:()=>"Alternative Doctor",s:()=>"Seek alternative medicine",e:0,min:18,icon:"leaf"},
 {id:"doctor",lim:1,grp:"doctor",t:()=>"Doctor",s:a=>a>=18?`Seek western medicine · ${money(hx(150))}–${money(hx(300))}`:"Seek western medicine",e:0,min:0,icon:"cross",fn:doctor},
 {id:"blood",lim:2,grp:"doctor",t:()=>"Donate Blood",s:()=>"Make a blood donation",e:0,min:16,icon:"cross",fn:donateBlood},
 {id:"plasma",lim:3,grp:"doctor",t:()=>"Donate Plasma",s:()=>"Make a plasma donation",e:0,min:18,icon:"coin",fn:donatePlasma},
 {id:"er",lim:2,grp:"doctor",t:()=>"Emergency Room",s:a=>a>=18?`Visit the emergency room · ${money(hx(1500))}+`:"Visit the emergency room",e:0,min:0,icon:"cross",fn:er},
 {id:"optom",lim:1,grp:"doctor",t:()=>"Optometrist",s:()=>"Visit the optometrist",e:0,min:5,icon:"id",fn:optometrist},
 {id:"therapy",lim:2,grp:"doctor",t:a=>a<18?"School Counselor":"Psychiatrist",s:a=>a<18?"Talk it out":`Visit a shrink · ${money(hx(250))}`,e:0,min:8,icon:"chat",fn:psychiatrist},
 {id:"specialist",lim:1,grp:"doctor",t:()=>"Specialist",s:()=>`${money(hx(1200))} · better odds on serious conditions`,e:0,min:18,icon:"cross",fn:specialist},
 {id:"witch",lim:1,grp:"doctor",t:()=>"Witch Doctor",s:()=>`Seek the last resort · ${money(hx(400))}`,e:0,min:18,icon:"mask",fn:witchDoctor},
 {id:"altdoc",lim:1,grp:"altdoc",rows:()=>[["acu","Acupuncturist",`Get acupuncture · ${money(hx(120))}`],["chiro","Chiropractor",`Seek musculoskeletal relief · ${money(hx(90))}`],["colon","Colon Hydrotherapy",`Get your colon cleansed · ${money(hx(200))}`],["homeo","Homeopathic Doctor",`Seek homeopathic medicine · ${money(hx(80))}`]],e:0,min:18,icon:"leaf",fn:altDoc},
 {id:"plastic",grp:"surgery",rows:()=>Object.entries(SURGERIES).filter(([k,x])=>!x.only||x.only===C().g).map(([k,x])=>[k,x.name,`${money(x.cost)} · ${Math.round(x.risk*100)}% risk`]),e:10,min:18,icon:"scissors",fn:plastic},
 {id:"rehab",grp:"rehab",rows:()=>Object.entries(C().addict).map(([k,v])=>[k,{nicotine:"Quit Smoking",alcohol:"Quit Drinking",gambling:"Stop Gambling"}[k],`Addiction ${v} · ${money(hx(6000))}`]),e:20,min:13,icon:"sun",fn:rehabFor},
 {id:"gamble",grp:"gamble",rows:()=>Object.entries(GAMES).filter(([k])=>k!=="horses").sort((a,b)=>(a[1].prem|0)-(b[1].prem|0)||a[1].name.localeCompare(b[1].name)).map(([k,g])=>[k,g.name,g.table?"Take a seat at the table":"Pick a bet"]),bets:true,e:10,min:18,icon:"dice",fn:a=>{const[g,b]=String(a).split("|");return gamble(g,b)}},
 {id:"lottery",grp:null,t:()=>"Lottery",s:()=>`Once a year · ${money(px(10))} a ticket`,e:0,min:18,icon:"dice",fn:lottery},
 {id:"shop",grp:"shopping",rows:()=>Object.entries(SHOP).map(([k,x])=>[k,x.name,money(C().age<18?Math.round(x.cost/8):x.cost)]),e:10,min:13,icon:"bag",fn:shop},
 {id:"accs",lim:4,grp:"accessories",rows:()=>Object.entries(ACCS).map(([k,x])=>[k,x.name,money(C().age<18?Math.round(x.cost/8):x.cost)]),e:5,min:10,icon:"bag",fn:shop},
 {id:"will",grp:"will",rows:()=>C().people.filter(p=>p.alive).map(p=>[p.id,`${p.first} ${p.last}`,(C().heir===p.id?"Current heir · ":"")+cap(p.rel)]),e:0,min:18,icon:"doc",fn:setWill},
 {id:"pray",lim:3,grp:null,t:()=>"Pray",s:()=>"Seek peace and guidance",e:0,min:6,icon:"leaf",fn:pray},
 {id:"zoo",lim:2,grp:null,t:()=>"Zoo Trip",s:a=>a>=18?`${money(px(40))} · see the animals`:"See the animals",e:10,min:3,icon:"paw",fn:zoo},
 {id:"surrender",grp:null,show:()=>!!C().fugitive,t:()=>"Surrender…",s:()=>"Turn yourself in",e:0,min:0,icon:"lock",fn:surrender},
 {id:"volunteer",lim:1,grp:null,t:()=>"Volunteer",s:()=>"Do some good",e:15,min:10,icon:"heart",fn:volunteer},
 {id:"track",exam:1,grp:null,t:()=>"Race Tracks",s:()=>"Go to a race track",e:0,min:18,icon:"dice",fn:raceOpen},
 {id:"sweepstakes",grp:null,t:()=>"Sweepstakes",s:()=>"Free entry, once a year",e:0,min:18,icon:"gift",fn:sweepstakes},
 {id:"cage",grp:null,t:()=>"Fight Betting",s:()=>"Put money on Cage Night",e:0,min:18,icon:"dice",fn:cageOpen},
 {id:"lawsuit",grp:null,t:()=>"Lawsuit",s:()=>"Take someone to court",e:0,min:18,icon:"scale",fn:sueOpen},
 {id:"identity",grp:null,t:()=>"Identity",s:()=>"Who you are and who knows",e:0,min:13,icon:"face",fn:identOpen},
 {id:"adopt",grp:null,t:()=>"Adoption",s:()=>`Adopt a child · ${money(px(15000))}`,e:10,get min(){return CI().adopt},icon:"baby",fn:adoptChild},
 {id:"fertility",grp:"fertility",lim:2,rows:()=>[["donate","Donate Sperm","Earn a little cash"],["ivf","IVF",`${money(hx(15000))} · better odds, maybe twins`],["surrogate","Surrogate",`${money(hx(50000))} · a surrogate carries your baby`],["vasectomy","Vasectomy",`${money(hx(500))} · permanent`],["treat","Fertility Treatment",`${money(hx(8000))} · the standard clinic`]].filter(r=>C().g==="male"||!["donate","vasectomy"].includes(r[0])),e:10,min:18,icon:"heart",fn:fertility},
 {id:"license",exam:1,grp:null,hidden:true,t:()=>"Driving Test",s:()=>"Get your license",e:10,min:16,icon:"car",fn:drivingTest},
 {id:"bar",exam:1,grp:null,hidden:true,t:()=>"Bar Exam",s:()=>`${money(px(1000))}`,e:20,min:21,icon:"scale",fn:barExam},
 {id:"boating",exam:1,grp:null,hidden:true,t:()=>"Boating Test",s:()=>`${money(px(100))}`,e:10,min:16,icon:"vehicle",fn:boatingTest},
 {id:"pilot",exam:1,grp:null,hidden:true,t:()=>"Flight Training",s:()=>`${money(px(12000))}`,e:15,min:18,icon:"plane",fn:pilotLicense}];

// ----- Fight betting, lawsuits and identity -----
const actAsk=(a,cat,title,desc,rows,buttons,x)=>R("",true,null,{ask:Object.assign({a,title,cat,icon:"star",desc,rows,buttons},x||{})});
const actPop=(cat,title,msg,tone="yes",rows)=>R(msg,true,{kicker:cat,title,body:msg,tone,art:null,icon:"star",rows},{title,tone});
const actNo=msg=>R(msg,false,{kicker:"Not now",title:"Not right now",body:msg,tone:"no",art:null,icon:"star"});
const CAGE_NAMES=["Bruno Vance","Kofi Adair","Lena Ortiz","Mako Reyes","Dmitri Sokol","Tess Harlan","Ivo Marek","Rosa Quintero","Big Sam Oyelaran","Nina Volkov","Jax Moreno","Priya Rao"];
const CAGE_STYLE=["wrestler","boxer","kickboxer","submission artist","brawler"];
const CAGE_MAX=1000000,CAGE_EDGE=.93;
/** Two fighters and what the house pays. The real chance is hidden; the price gives the house its cut. */
function cageCard(){const c=C();if(!c.cage||c.cage.yr!==c.age||c.cage.done){const n=[...CAGE_NAMES].sort(()=>rnd()-.5),p=ri(22,78)/100,f=(name,q)=>({name,style:pick(CAGE_STYLE),w:Math.round(6+q*18)+ri(-2,2),l:Math.max(0,Math.round(12-q*11)+ri(-2,2)),pays:Math.max(1.08,Math.floor(CAGE_EDGE/q*100)/100)});
  c.cage={yr:c.age,p,f:[f(n[0],p),f(n[1],1-p)],tip:null,done:false}}return c.cage}
function cageStop(){const g=gambleStop();if(g)return g;if(C().prison)return"Not from in here.";if(yrCount("cage")>=3)return"That's three fight nights this year. Enough.";return""}
const cageRows=k=>k.f.map(f=>[f.name,`${f.w} wins, ${f.l} losses · ${f.style} · pays ${f.pays}×`]);
function cageOpen(){const stop=cageStop();if(stop)return actNo(stop);const k=cageCard();
 return actAsk("cage","Cage Night","Tonight's main event",k.tip==null?"Back a fighter, or pay a gym rat for a word about their camps.":`The gym rat says ${k.f[k.tip].name} looks the sharper one this week.`,cageRows(k),[["Back "+k.f[0].name,"pick|0"],["Back "+k.f[1].name,"pick|1"],...(k.tip==null?[["Buy a tip ("+money(px(500))+")","tip"]]:[]),["Never mind","cancel"]])}
function cageAction(x,v={}){const c=C(),[op,a]=x.split("|"),i=+a,stop=cageStop();if(stop)return actNo(stop);const k=cageCard();
 if(op==="tip"){const n=px(500);if(k.tip!=null)return cageOpen();if(c.money<n)return actNo("A tip costs "+money(n)+".");c.money-=n;k.tip=ch(.75)?(k.p>=.5?0:1):(k.p>=.5?1:0);return cageOpen()}
 if(op==="pick"&&k.f[i]){const max=Math.min(CAGE_MAX,Math.floor(c.money));if(max<10)return actNo("You need at least $10.");
  return actAsk("cage","Cage Night","Back "+k.f[i].name,`A win pays ${k.f[i].pays} times your stake.`,[["Your cash",money(c.money)]],[["Place the bet","bet|"+i],...(max>=5000&&!yrCount("cagefix")?[["Fix the fight","fix|"+i]]:[]),["Never mind","cancel"]],{form:[{id:"cagestake",type:"range",label:"Stake",min:10,max,val:Math.min(max,100),log:1}]})}
 const stake=Math.round(+v.cagestake);if(!k.f[i]||!(stake>=10)||stake>Math.min(CAGE_MAX,c.money))return actNo("You can't cover that stake.");
 if(op==="bet")return act(0,()=>cageFight(k,i,stake,k.p));
 if(op==="fix"){const s=Math.min(stake,2e5),bribe=Math.max(2000,Math.round(s*.3));if(c.money<s+bribe)return actNo("You need the stake plus "+money(bribe)+" for the other corner.");
  return actAsk("cage","Cage Night","Buy the other corner",`You pay ${k.f[1-i].name}'s cornerman to leave their fighter flat. People go to prison for this.`,[["Stake",money(s)],["The cornerman",money(bribe)]],[["Do it","fixdo|"+i+"|"+s],["Walk away","cancel"]])}
 return actNo("That isn't on offer.")}
function cageFix(x){const c=C(),[,a,b]=x.split("|"),i=+a,s=+b,stop=cageStop(),k=cageCard(),bribe=Math.max(2000,Math.round(s*.3));if(stop)return actNo(stop);
 if(!k.f[i]||!(s>=10&&s<=2e5)||c.money<s+bribe||yrCount("cagefix"))return actNo("The deal is off.");
 return act(0,()=>{yrBump("cagefix");c.money-=bribe;add("karma",-8);add("stress",8);
  if(ch(.35)){yrBump("cage");k.done=true;c.money-=s;c.record++;startTrial("fraud",[1,5],"The cornerman was wearing a wire. You were arrested for fixing a fight.");return actPop("Cage Night","A wire","The cornerman was already working with the police.","no",[["Lost",money(s+bribe)]])}
  return cageFight(k,i,s,i===0?Math.max(k.p,.85):Math.min(k.p,.15))})}
function cageFight(k,i,stake,p){const c=C(),win=ch(p)?0:1,W=k.f[win];yrBump("cage");k.done=true;c.addict.gambling=clamp(c.addict.gambling+2);
 const how=pick(["by knockout in the second round","by submission in the first","on the judges' cards","when the doctor stopped it in the third"]);
 if(win===i){const got=Math.round(stake*k.f[i].pays)-stake;c.money+=got;add("mood",ri(5,10));return actPop("Cage Night",W.name+" wins",`${W.name} won ${how}. Your ticket is good.`,"yes",[["You won",money(got)]])}
 c.money-=stake;add("mood",-ri(3,8));return actPop("Cage Night",W.name+" wins",`${W.name} won ${how}. You tore up your ticket.`,"no",[["You lost",money(stake)]])}
// Lawsuits: one a year. Fees are paid up front, and most grievances are weaker than they feel.
const SUE_LAWYERS=[["A strip-mall lawyer",3500,0],["A respected firm",20000,.1],["The best litigator in town",75000,.18]];
const SUE_WHY={person:["an unpaid loan","damage to your property","something they said about you","an injury they caused"],work:["unpaid wages","a hostile workplace","being passed over unfairly"],press:["a story that was made up","photographs taken over your wall"]};
const sueWord=s=>s>=.65?"Strong":s>=.45?"Arguable":s>=.25?"Thin":"Very weak";
function sueTargets(){const c=C(),L=[];if(c.job&&c.job.salary>0)L.push({k:"work",name:c.job.employer||c.job.company||"Your employer"});if(fame()>=40)L.push({k:"press",name:"The Daily Flare tabloid"});
 for(const p of alive())if(p.rel!=="pet"&&p.age>=18&&L.length<4&&!["child","partner"].includes(p.rel))L.push({k:"person",id:p.id,name:p.first+(p.last?" "+p.last:"")+" ("+p.rel+")"});return L}
function sueOpen(){const c=C();if(c.prison)return actNo("Not from in here.");if(c.age<18)return actNo("You have to be an adult to sue.");const s=c.suit;
 if(s&&s.yr===c.age&&s.offer!=null)return sueOffer();
 const L=sueTargets();if(!L.length)return actNo("There's nobody to sue.");if(yrCount("sue"))return actNo("One lawsuit a year is plenty.");
 return actAsk("sue","The courts","File a lawsuit","Who wronged you?",[],L.map((t,i)=>[t.name,"who|"+i]).concat([["Never mind","cancel"]]))}
function sueAction(x){const c=C(),[op,a,b]=x.split("|"),i=+a;if(c.prison||c.age<18)return actNo("Not possible now.");
 const T=sueTargets();
 if(op==="who"&&T[i])return actAsk("sue","The courts",T[i].name,"Your complaint is "+SUE_WHY[T[i].k][(c.age+i)%SUE_WHY[T[i].k].length]+". Who argues it?",SUE_LAWYERS.map(([n,f])=>[n,money(px(f))]),SUE_LAWYERS.map(([n],j)=>[n,"file|"+i+"|"+j]).concat([["Never mind","cancel"]]));
 if(op==="file"&&T[i]&&SUE_LAWYERS[+b]){const t=T[i],[ln,fee,edge]=SUE_LAWYERS[+b],cost=px(fee);if(yrCount("sue"))return actNo("One lawsuit a year is plenty.");if(c.money<cost)return actNo(ln+" wants "+money(cost)+" up front.");
  return act(0,()=>{yrBump("sue");c.money-=cost;add("stress",8);const why=SUE_WHY[t.k][(c.age+i)%SUE_WHY[t.k].length];
   const p=t.id!=null?person(t.id):null,worth=t.k==="work"?Math.round(c.job.salary*ri(5,15)/10):t.k==="press"?px(ri(40,400)*1000):px(Math.round((p?.wealth??40)**2*ri(8,30)));
   const str=Math.max(.05,Math.min(.85,rnd()*rnd()*.9+.08+edge+(c.st.smarts-60)/600));
   c.suit={yr:c.age,name:t.name,k:t.k,id:t.id??null,why,str,worth,offer:Math.round(worth*str*(ri(40,70)/100)),fee:cost};
   if(p)p.close=clamp(p.close-35);if(t.k==="work")c.job.perf=clamp((c.job.perf??60)-15);
   return sueOffer()})}
 const s=c.suit;if(!s||s.yr!==c.age||s.offer==null)return actNo("That case is closed.");
 if(op==="settle")return act(0,()=>{const n=s.offer;c.money+=n;s.offer=null;add("mood",5);return actPop("The courts","Settled","They paid to make you go away.","yes",[["You got",money(n)]])});
 if(op==="trial")return act(0,()=>{s.offer=null;if(ch(s.str)){c.money+=s.worth;add("mood",12);if(s.k==="press")publicFameChange(2);return actPop("The courts","You won",`The court agreed about ${s.why}.`,"yes",[["Awarded",money(s.worth)]])}
   const costs=Math.min(Math.max(0,c.money),Math.round(s.fee*(s.str<.25?1.5:.6)));c.money-=costs;add("mood",-14);add("stress",10);if(s.str<.25&&s.k!=="work")publicFameChange(-3);return actPop("The courts","You lost",s.str<.25?"The judge called it a waste of the court's time.":"The jury wasn't persuaded.","no",[["Their costs",money(costs)]])});
 if(op==="drop")return act(0,()=>{s.offer=null;return R("You dropped the case. The fee is gone.")});
 return actNo("That isn't on offer.")}
function sueOffer(){const s=C().suit;return actAsk("sue","The courts","Their offer",`Your lawyer calls your case against ${s.name} ${sueWord(s.str).toLowerCase()}.`,[["They offer",money(s.offer)],["If you win",money(s.worth)],["Your chances",sueWord(s.str)]],[["Take the money","settle"],["Go to trial","trial"],["Drop it","drop"]])}
// Identity: who you're drawn to, who knows, and what you're called.
const ORIENT={straight:"Straight",gay:"Gay",bi:"Bisexual"};
function identOpen(){const c=C();if(c.age<13)return actNo("There's time for all that.");
 return actAsk("ident","You","Identity","This is yours to define.",[["Name",c.first+" "+c.last],["Attracted to",ORIENT[c.orient||"straight"]],...((c.orient||"straight")!=="straight"?[["Who knows",c.out?.length?c.out.length+" "+(c.out.length===1?"person":"people"):"Nobody yet"]]:[])],[["Who I'm attracted to","orient"],...((c.orient||"straight")!=="straight"?[["Tell someone","tell"]]:[]),...(c.age>=18?[["Change my name","name"]]:[]),["Never mind","cancel"]])}
const identPeople=()=>alive().filter(p=>p.rel!=="pet"&&p.age>=12&&!(C().out||[]).includes(p.id)).slice(0,4);
function identAction(x,v={}){const c=C(),[op,a]=x.split("|");if(c.age<13)return actNo("There's time for all that.");
 if(op==="orient")return actAsk("ident","You","Who are you drawn to?","You can change this whenever it changes.",[],Object.entries(ORIENT).filter(([k])=>k!==(c.orient||"straight")).map(([k,n])=>[n,"set|"+k]).concat([["Never mind","cancel"]]));
 if(op==="set"&&ORIENT[a]){if(yrCount("orient"))return actNo("Give it a year before deciding again.");return act(0,()=>{yrBump("orient");c.orient=a;c.out=[];add("mood",4);return actPop("You",ORIENT[a],"Saying it to yourself was the first part.")})}
 if(op==="tell"){const P=identPeople();if(!P.length)return actNo("Everyone close to you already knows.");return actAsk("ident","You","Tell someone","Who do you want to know?",[],P.map(p=>[p.first+" ("+p.rel+")","told|"+p.id]).concat([["Never mind","cancel"]]))}
 if(op==="told"){const p=person(a);if(!p||!p.alive||(c.out||[]).includes(p.id))return actNo("Not them, not now.");if(yrCount("told")>=3)return actNo("That's enough big conversations for one year.");
  return act(0,()=>{yrBump("told");(c.out=c.out||[]).push(p.id);const warm=p.close/100*.7+(100-(p.crazy??40))/100*.3+.15;
   if(ch(warm)){p.close=clamp(p.close+12);add("mood",12);add("stress",-10);return actPop("You","They're glad you told them",p.first+" hugged you and asked if you're happy.","yes",[[p.first,"+12 closeness"]])}
   if(ch(.6)){add("mood",2);return actPop("You","Quiet",p.first+" needs some time with it.","")}
   p.close=clamp(p.close-18);add("mood",-10);add("stress",10);return actPop("You","It went badly",p.first+" said things that will take a while to forget.","no",[[p.first,"−18 closeness"]])})}
 if(op==="name"){if(c.age<18)return actNo("You can change it at 18.");return actAsk("ident","You","Change your name",`The court fee is ${money(px(400))}.`,[],[["Make it legal","named"],["Never mind","cancel"]],{form:[{id:"idfirst",type:"text",label:"First name",val:c.first,max:20},{id:"idlast",type:"text",label:"Last name",val:c.last,max:20}]})}
 if(op==="named"){const clean=s=>String(s||"").replace(/[<>&"]/g,"").trim().slice(0,20),f=clean(v.idfirst)||c.first,l=clean(v.idlast)||c.last,n=px(400);if(c.age<18)return actNo("You can change it at 18.");if(f===c.first&&l===c.last)return actNo("That's already your name.");if(yrCount("rename"))return actNo("Once a year is enough.");if(c.money<n)return actNo("The court wants "+money(n)+".");
  return act(0,()=>{yrBump("rename");c.money-=n;const was=c.first+" "+c.last;c.first=f;c.last=l;return actPop("You","It's official",`${was} is now ${f} ${l}.`)})}
 return actNo("That isn't on offer.")}
