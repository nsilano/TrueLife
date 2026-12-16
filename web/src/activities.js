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
function jobStop(j){const c=C();
 if(c.prison)return"You can't apply for jobs from prison.";if(c.age<j.minAge)return`You must be ${j.minAge} to apply.`;if(c.retired)return"You're retired.";
 if(inSchool()&&!j.partTime)return"You can only take part-time jobs while you're in school.";
 if(inCollege()&&PROGRAMS[c.ed.program||"university"].ft!==false&&!PROGRAMS[c.ed.program||"university"].keepJob&&!j.partTime)return"Full-time students can only take part-time jobs.";
 if(c.job&&c.job.id===j.id)return"You already have this job.";
 if(c.yr.applied.includes(j.id))return"You already applied for this one this year.";return null}
function listings(pt){const c=C(),key=pt?"ptl":"list";if(!c.yr[key]){
  const open=JOBS.filter(j=>j.minAge<=c.age&&j.id!==c.job?.id&&!!j.partTime===!!pt&&j.sector!=="military"&&j.sector!=="special").slice();
  for(let i=open.length-1;i>0;i--){const k=ri(0,i);[open[i],open[k]]=[open[k],open[i]]}
  c.yr[key]=open.slice(0,pt?12:10).sort((a,b)=>b.salary-a.salary).map(j=>j.id)}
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
function applyJob(id){const j=JOBS.find(x=>x.id===id);if(!j)return R("Pick a job.",false);const stop=jobStop(j);if(stop)return R(stop,false);
 return act(0,()=>{const c=C();c.yr.applied.push(j.id);
  const emp=pick(EMP[j.emp]||["the company"]),title=j.titles[0],miss=jobReqs(j).filter(r=>r.hard&&!r.ok);
  const reject=(text,why)=>{add("mood",-3);const m=`You applied to be ${aOrAn(title)} ${title.toLowerCase()} at ${emp}. ${text}`;return R(m,true,{title:"Rejected",tone:"no",body:`You applied for the position of ${title}.\n\n${text}`+(why?`\n\nYou were missing: ${why}.`:"")})};
  if(miss.length)return reject(rejectLine(j,miss,emp),miss.map(r=>r.t).join("; "));
  let p=.4+(c.st.smarts-j.minSmarts)/100+(c.st.charm-j.minCharm)/150;
  if(c.st.smarts<j.minSmarts||c.st.charm<j.minCharm)p*=.3;if(c.record>0)p-=.08*Math.min(3,c.record);
  if(homeInfo().kind==="none")p-=.15;if(c.addict.alcohol>60)p-=.1;if((c.yr.rec||[]).includes(j.id))p+=.2;p=Math.min(.95,Math.max(.03,p));
  if(!ch(p))return reject(rejectLine(j,null,emp));
  const old=c.job;c.job={id:j.id,titles:j.titles,partTime:j.partTime,level:0,salary:tr(j.salary*ri(92,108)/100),perf:55,years:0,yal:0,asked:false,emp,sector:j.sector,grants:j.grants||null,vol:!!j.vol,mult:j.mult||1.3,promo:j.promo??.35};
  c.job.hours="normal";c.job.team=makeTeam(c.job);c.retired=false;S.jobsHeld++;add("mood",6);glow(3);
  const m=(old?`You left your job as ${jobTitle(old).toLowerCase()}. `:"")+`You got hired as ${aOrAn(title)} ${title.toLowerCase()} at ${emp}!`;
  return R(m,true,{title:"Hired!",tone:"yes",body:`${emp} offered you the position of ${title}.\n\nYour salary will be ${money(c.job.salary)} a year.`})})}

// ----- School programs -----
function progNeedOK(P){const c=C();const n=P.needs;
 if(n.lvl==="diploma")return eduLevel()>=1;
 return c.ed.degrees.some(d=>d.level>=3&&d.id!=="rn"&&(!n.fields||n.fields.includes(d.field)))}
function progReqs(k){const P=PROGRAMS[k],c=C();const n=P.needs;
 const L=[{hard:true,kind:"qual",t:n.lvl==="diploma"?"High school diploma":n.fields?`Bachelor's in ${listOr(n.fields)}`:"A bachelor's degree",ok:progNeedOK(P)}];
 if(P.clean)L.push({hard:true,kind:"record",t:"Clean criminal record",ok:c.record===0});
 if(P.fit)L.push({hard:true,kind:"fit",t:`Fitness ${P.fit}+`,ok:c.fit>=P.fit});
 if(P.minSmarts)L.push({t:`Smarts ${P.minSmarts}+ for good admission odds`,ok:c.st.smarts>=P.minSmarts,soft:true});
 return L}
function progStop(k){const P=PROGRAMS[k],c=C();
 if(c.prison)return"You can't enroll from prison.";if(inSchool())return"Finish high school first.";if(inCollege())return"You're already enrolled somewhere.";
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
  const p=P.minSmarts?Math.min(.95,Math.max(.04,.5+(c.st.smarts-P.minSmarts)/70+(e.grades-60)/300)):1;
  if(!ch(p))return reject(fill(pick(ADMIT_NO.soft),school));
  const top=highestDegree();
  e.stage="college";e.program=k;e.school=school;e.years=P.years;e.year=0;e.grades=Math.max(50,e.grades);
  e.major=P.field||(P.sameField&&top?top.field:major);
  let extra="";if(!P.keepJob&&c.job&&!c.job.partTime){extra=` You left your job as ${jobTitle(c.job).toLowerCase()} to study full-time.`;c.job=null}
  const cost=P.parents?(c.wealth==="rich"?"Your parents are covering tuition.":c.wealth==="middle"?"Your parents are covering half of the tuition.":`Tuition is ${money(P.tuition)} a year.`):`Tuition is ${money(P.tuition)} a year. Student loans will fill any gap.`;
  add("mood",6);glow(3);
  return R(`You were accepted to ${school} and enrolled in ${P.name.toLowerCase()}.${extra}`,true,{title:"Accepted!",tone:"yes",body:`${school} accepted you into ${P.name.toLowerCase()}${e.major&&P.major?` (${e.major})`:""}.\n\n${cost}`})})}
function payLoan(x){const c=C();if(c.loan<=0)return R("You don't owe any student loans.",false);
 const amt=x==="all"?Math.min(c.loan,Math.max(0,c.money)):Math.min(c.loan,+x||0);if(amt<=0||c.money<amt)return R("You don't have the cash for that.",false);
 c.money-=amt;c.loan-=amt;return R(`You paid ${money(amt)} toward your student loans.`)}

// ----- Licenses -----
function barExam(arg){const c=C();if(!hasDeg("jd"))return R("You need a law degree to sit for the bar exam.",false);if(c.lic.law)return R("You already passed the bar.",false);
 if(c.yr.bar)return R("You've already taken the exam this year.",false);if(c.money<1000)return R("The exam costs $1,000.",false);
 if(arg===undefined)return examStart("law");const {r,n}=examScore(arg);c.yr.bar=true;c.money-=1000;
 if(r>=EXAMS.law.need){c.lic.law=true;add("mood",10);glow(5);return R("You passed the bar exam! You're officially a licensed attorney."+examTag(r,n),true,null,{title:"You passed!",tone:"yes"})}
 add("mood",-6);return R("You failed the bar exam. You can retake it next year."+examTag(r,n),true,null,{title:"You failed",tone:"no"})}
function pilotLicense(arg){const c=C();if(c.age<18)return R("You must be 18.",false);if(c.lic.pilot)return R("You already have your pilot's license.",false);if(!c.ed.diploma&&!c.ed.degrees.length)return R("You need a high school diploma first.",false);
 if(c.yr.pilot)return R("You've already tried this year.",false);if(c.money<12000)return R("Flight training costs $12,000.",false);
 if(arg===undefined)return examStart("pilot");const {r,n}=examScore(arg);c.yr.pilot=true;c.money-=12000;
 if(r>=EXAMS.pilot.need){c.lic.pilot=true;add("mood",8);glow(4);return R("You passed your flight test and earned your pilot's license!"+examTag(r,n),true,null,{title:"You passed!",tone:"yes"})}
 add("mood",-4);return R("You flunked your flight test. The instructor looked pale."+examTag(r,n),true,null,{title:"You failed",tone:"no"})}

// ----- Extra activities -----
function martialArts(){const c=C();if(c.age>=18&&c.money<80)return R("Classes cost $80.",false);if(c.age>=18)c.money-=80;
 add("fitness",ri(2,4));calm(6);c.skills.sports=Math.min(100,c.skills.sports+3);add("mood",2);return R(pick(["You learned a new kick and almost hit the instructor.","You sparred for an hour and earned some bruises.","You practiced forms until they felt like second nature."]))}
function journal(){const c=C();calm(8);add("mood",ri(1,3));c.skills.writing=Math.min(100,c.skills.writing+3);return R(pick(["You wrote in your journal until your hand cramped.","You wrote down everything on your mind and felt lighter.","You looked back at old entries and laughed at yourself."]))}
function salon(kind){const S2={cut:["Haircut",60,3,0,2,"You got a fresh haircut and the mirror approved."],facial:["Facial",120,4,5,2,"You got a facial. Your skin has never been this happy."],massage:["Massage",150,1,14,3,"You got a long massage and forgot your name."],spa:["Spa day",500,6,20,5,"You spent a whole day at the spa. You're a new person."]}[kind];
 if(!S2)return R("Pick a treatment.",false);const c=C(),cost=c.age>=18?S2[1]:0;if(c.money<cost)return R(`That costs ${money(cost)}.`,false);c.money-=cost;
 c.fresh=Math.min(10,c.fresh+S2[2]);calm(S2[3]);add("mood",S2[4]);glow(1);return R(S2[5])}
function outdoor(kind){const c=C();const O={hike:["You hiked a mountain trail and the view was worth every step.",0,[2,4],8,2],camp:["You camped under the stars and cooked beans on a fire.",150,[1,3],10,4],fish:["You sat by the lake and caught one fish. It was small. You were proud.",40,[0,1],14,3]}[kind];
 if(!O)return R("Pick something.",false);if(c.age>=18&&c.money<O[1])return R(`That costs ${money(O[1])}.`,false);if(c.age>=18)c.money-=O[1];
 add("fitness",ri(O[2][0],O[2][1]));calm(O[3]);add("mood",O[4]);
 if(kind==="hike"&&ch(.03)){add("health",-3);return R("You twisted your ankle on the way down, but it was a good hike.")}
 return R(O[0])}
// ----- Doctor visits (BitLife-style list). Each is limited per year instead of costing energy. -----
const payFor=(cost,what)=>{const c=C();if(c.age<18)return null;if(c.money<cost)return R(`${what} costs ${money(cost)}.`,false);c.money-=cost;return null};
function er(){const c=C(),cost=ri(1500,6000);const e=payFor(cost,"The emergency room");if(e)return e;add("health",ri(8,15));add("stress",4);
 const cured=[];c.conds=c.conds.filter(id=>{const k=CONDS[id];if(ch(Math.min(.9,k.dc+.35))){cured.push(k.name.toLowerCase());return false}return true});
 return R((c.age<18?"You spent hours in the emergency room.":`You spent hours in the waiting room and were billed ${money(cost)}.`)+(cured.length?` They treated your ${list(cured)}.`:" They patched you up and sent you home."))}
function optometrist(){const c=C();const e=payFor(120,"An eye exam");if(e)return e;add("mood",2);
 return R(ch(.3)?"Your eyes were slightly worse than last time. You picked out a stylish new pair of glasses.":pick(["The optometrist said your eyes are in great shape. Better than 20/20, even.","You read the little letters, looked at the puff of air, and left with a free pamphlet."]))}
function donateBlood(){const c=C();if(c.age<16)return R("You must be 16 to donate.",false);add("health",-1);add("karma",4);add("mood",3);return R(pick(["You donated blood and got a free cookie and a sticker.","You gave blood. A nurse said you saved up to three lives.","You rolled up your sleeve, looked away and donated a pint of blood."]))}
function donatePlasma(){const c=C();if(c.age<18)return R("You must be 18 to donate plasma.",false);const pay=ri(40,70);c.money+=pay;add("health",-2);add("karma",2);return R(`You sat in a donation chair for two hours and were paid ${money(pay)}.`)}
function psychiatrist(){const c=C(),cost=c.age<18?0:250;const e=payFor(cost,"A psychiatrist visit");if(e)return e;calm(14);add("mood",ri(3,8));
 let m=c.age<18?"You talked things through with the school counselor.":"You laid on a couch and talked about your childhood for an hour.";
 for(const id of["depression","anxiety"])if(hasCond(id)&&ch(.35)){c.conds=c.conds.filter(x=>x!==id);m+=` Your ${CONDS[id].name.toLowerCase()} is finally lifting.`}
 if(c.addict.alcohol>40||c.addict.gambling>40)m+=" You talked about your habits.";return R(m)}
function witchDoctor(){const c=C();const e=payFor(400,"The witch doctor");if(e)return e;const x=rnd();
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
function specialist(){const c=C();const cost=1200;if(c.age>=18&&c.money<cost)return R("A specialist visit costs $1,200.",false);if(c.age>=18)c.money-=cost;
 add("health",ri(3,6));const cured=[],still=[];
 c.conds=c.conds.filter(id=>{const k=CONDS[id];if(ch(Math.min(.95,k.dc+.3))&&k.dc>0||ch(k.dc)){cured.push(k.name.toLowerCase());return false}still.push(k.name.toLowerCase());return true});
 let m="You saw a specialist.";if(cured.length)m+=` They treated your ${list(cured)}.`;if(still.length)m+=` Your ${list(still)} is beyond what anyone can fix right now.`;if(!cured.length&&!still.length)m+=" They found nothing wrong.";return R(m)}
const SURGERIES={nose:{name:"Nose job",cost:6000,gain:5,risk:.05},face:{name:"Facial rejuvenation",cost:12000,gain:9,risk:.08},body:{name:"Body contouring",cost:15000,gain:8,risk:.1},hair:{name:"Hair restoration",cost:7000,gain:4,risk:.03},teeth:{name:"Veneers",cost:4000,gain:4,risk:.02}};
function plastic(kind){const c=C(),X=SURGERIES[kind];if(!X)return R("Pick a procedure.",false);if(c.age<18)return R("You must be 18.",false);if(c.money<X.cost)return R(`${X.name} costs ${money(X.cost)}.`,false);
 c.money-=X.cost;if(ch(X.risk)){c.surgery=Math.max(0,c.surgery-4);add("charm",-8);add("health",-5);return R(`Your ${X.name.toLowerCase()} went badly wrong. You look worse, and it hurt.`)}
 c.surgery+=X.gain;add("charm",tr(X.gain/2));glow(3);return R(`You had ${X.name.toLowerCase()}. You love the results.`)}
function rehabFor(k){const c=C(),ad=c.addict;if(!(k in ad)||ad[k]<20)return R("You don't need rehab for that.",false);if(c.age>=18&&c.money<6000)return R("Rehab costs $6,000.",false);
 if(c.age>=18)c.money-=6000;const name={nicotine:"smoking",alcohol:"drinking",gambling:"gambling"}[k];
 if(ch(.78-ad[k]/300)){ad[k]=10;if(k==="nicotine")c.habits.smoke=false;if(k==="alcohol")c.habits.drink="none";add("health",5);glow(5);return R(`You completed rehab for ${name}. You feel like a new person.`)}
 ad[k]=Math.max(0,ad[k]-15);return R(`You went to rehab for ${name}, but checked yourself out early.`)}
const GAMES={blackjack:{name:"Blackjack",table:true,p:.46,pay:1,verb:"at blackjack"},craps:{name:"Craps",table:true,p:.49,pay:1,verb:"at craps"},roulette:{name:"Roulette",table:true,p:.47,pay:1,verb:"on red at roulette"},slots:{name:"Slot Machines",table:true,p:.28,pay:2.5,verb:"on the slots"},horses:{name:"Horse Races",p:.15,pay:5.5,verb:"on a long-shot horse"},fights:{name:"Fight Betting",p:.45,pay:1.1,verb:"on a prize fight"}};
function gamble(game,bet){const c=C(),G=GAMES[game];if(!G)return R("Pick a game.",false);if(game==="fights")return R("Fight betting is locked for now. It is coming later.",false);if(G.table)return casinoOpen(game);if(c.age<18)return R("You must be 18 to gamble.",false);
 bet=bet==="all"?Math.max(0,c.money):+bet;if(!(bet>0)||c.money<bet)return R("You don't have that much cash.",false);
 c.addict.gambling=clamp(c.addict.gambling+(bet>=c.money*.5?12:6));const win=ch(G.p);const prize=Math.round(bet*G.pay);c.money+=win?prize:-bet;add("mood",win?4:-4);if(c.addict.gambling>60)add("stress",5);
 return R(win?`You bet ${money(bet)} ${G.verb} and won ${money(prize)}!`:`You bet ${money(bet)} ${G.verb} and lost it all.`)}
function sweepstakes(){const c=C();if(c.age<18)return R("You must be 18.",false);if(c.yr.sweeps)return R("You already entered this year.",false);c.yr.sweeps=true;
 if(ch(1/1500)){const w=25000;c.money+=w;add("mood",12);return R(`You won the sweepstakes: ${money(w)}!`)}return R("You entered a sweepstakes. No luck, but it was free.")}
const SHOP={clothes:{name:"New wardrobe",cost:400,mood:3,fresh:3},tech:{name:"Latest gadget",cost:900,mood:4},jewelry:{name:"Fine jewelry",cost:3500,mood:5,fresh:4,hold:true},furniture:{name:"Furniture set",cost:2500,mood:3},art:{name:"Original artwork",cost:6000,mood:4,hold:true}};
const itemValue=i=>{const y=C().age-i.bought;if(i.fake)return Math.round(i.cost*.04);const hold=i.hold??(SHOP[i.id]&&SHOP[i.id].hold);return Math.round(hold?i.cost*1.03**y*(i.fine?.9:1):i.cost*(i.dep||.6)**y*.7)}
function shop(k){const c=C(),X=SHOP[k];if(!X)return R("Pick something.",false);if(c.age<13)return R("You're too young to shop alone.",false);const cost=c.age<18?Math.round(X.cost/8):X.cost;
 if(c.money<cost)return R(`That costs ${money(cost)}.`,false);c.money-=cost;add("mood",X.mood);glow(2);if(X.fresh)c.fresh=Math.min(10,c.fresh+X.fresh);
 if(c.items.length<30)c.items.push({id:k,name:X.name,cost,bought:c.age});return R(`You bought ${X.name.toLowerCase()} for ${money(cost)}.`)}
function sellItem(i){const c=C(),it=c.items[+i];if(!it)return R("Pick an item.",false);const v=itemValue(it);c.items.splice(+i,1);c.money+=v;return R(`You sold your ${it.name.toLowerCase()} for ${money(v)}.`)}
function repairCar(){const c=C();if(!c.car)return R("You don't have a car.",false);const cost=Math.round(c.car.value*.08)+200;if(c.car.cond>=90)return R("Your car is in great shape already.",false);if(c.money<cost)return R(`The repair costs ${money(cost)}.`,false);
 c.money-=cost;c.car.cond=100;return R(`You paid ${money(cost)} to get your car back in top shape.`)}
function adoptChild(){const c=C();if(c.age<21)return R("You must be 21 to adopt.",false);if(ppl("child").length>=6)return R("Your house is full!",false);if(c.money<15000)return R("Adoption costs about $15,000.",false);if(c.yr.baby)return R("Give it a year.",false);
 c.yr.baby=true;c.money-=15000;if(!ch(.65))return R("Your adoption application is still pending. The agency said to check back.");
 const b=mkPerson("child",null,ri(0,5),c.last,ri(65,90));c.people.push(b);add("mood",12);glow(8);return R(`You adopted ${b.first}, a ${b.age}-year-old ${b.g==="male"?"boy":"girl"}!`)}
function fertility(){const c=C();if(c.age<20||c.age>48)return R("The clinic can't help at your age.",false);if(c.money<8000)return R("A fertility treatment costs $8,000.",false);if(c.yr.baby)return R("Give it a year.",false);if(ppl("child").length>=6)return R("Your house is full!",false);
 c.yr.baby=true;c.money-=8000;if(!ch(Math.max(.15,.65-Math.max(0,c.age-33)*.03)))return R("The treatment didn't work this time. The doctors say to keep trying.");
 const b=mkPerson("child",null,0,c.last,ri(80,100));c.people.push(b);add("mood",12);glow(8);return R(`The clinic's treatment worked. You welcomed a baby ${b.g==="male"?"son":"daughter"}, ${b.first}!`)}

// ----- Activities registry -----
// grp: submenu it belongs to (null = top level). rows: expands into one row per option, called with the option key.
const GRPS={
 mindbody:{t:"Mind & Body",s:"Work on self-improvement",icon:"leaf",min:3},
 salon:{t:"Salon & Spa",s:"Take time for yourself",icon:"spark",min:13},
 vacation:{t:"Vacation",s:"Go on a vacation",icon:"plane",min:18},
 outdoor:{t:"Outdoor",s:"Spend time with nature",icon:"leaf",min:6},
 night:{t:"Night Out",s:"Go out and have fun",icon:"party",min:4},
 hobbies:{t:"Hobbies",s:"Build a skill",icon:"music",min:6},
 doctor:{t:"Doctor",s:"Visit the doctor",icon:"cross",min:0},
 altdoc:{t:"Alternative Doctors",s:"Seek alternative medicine",icon:"leaf",min:18,hidden:true},
 surgery:{t:"Plastic Surgery",s:"Change your look",icon:"scissors",min:18},
 rehab:{t:"Rehab",s:"Battle your addictions",icon:"sun",min:13},
 gamble:{t:"Gamble",s:"Visit a local casino",icon:"dice",min:18},
 pets:{t:"Pets",s:"Get a pet",icon:"paw",min:5},
 shopping:{t:"Shopping",s:"Go shopping",icon:"bag",min:13}};
const ACTS=[
 {id:"gym",lim:2,grp:"mindbody",t:a=>a<13?"Play Outside":"Work Out",s:()=>"Fitness and health",e:20,min:3,icon:"run",fn:gym},
 {id:"run",lim:2,grp:"mindbody",t:()=>"Go for a Run",s:()=>"Fitness, less stress",e:15,min:10,icon:"run",fn:run},
 {id:"martial",lim:2,grp:"mindbody",t:()=>"Martial Arts",s:a=>a>=18?"$80":"Learn to fight smart",e:15,min:8,icon:"bolt",fn:martialArts},
 {id:"meditate",lim:2,grp:"mindbody",t:a=>a<13?"Quiet Time":"Yoga & Meditation",s:()=>"Lowers stress",e:10,min:6,icon:"leaf",fn:meditate},
 {id:"journal",lim:2,grp:"mindbody",t:()=>"Write in a Journal",s:()=>"Calm and writing skill",e:5,min:10,icon:"pencil",fn:journal},
 {id:"study",lim:2,grp:"mindbody",t:a=>a<13?"Read Books":"Study on Your Own",s:()=>"Smarts over time",e:15,min:4,icon:"book",fn:study},
 {id:"rest",grp:"mindbody",t:()=>"Take It Easy",s:()=>"Calm and mood, once a year",e:0,min:0,icon:"moon",fn:rest},
 {id:"salon",lim:1,grp:"salon",rows:()=>[["cut","Haircut",`${C().age>=18?"$60":"Free"} · fresh look`],["facial","Facial",C().age>=18?"$120 · fresh look, calm":"Free"],["massage","Massage",C().age>=18?"$150 · deep relaxation":"Free"],["spa","Spa Day",C().age>=18?"$500 · the works":"Free"]],e:5,min:13,icon:"spark",fn:salon},
 {id:"vacation",lim:1,grp:"vacation",rows:()=>Object.entries(TRIPS).map(([k,t])=>[k,t.name,money(t.cost)]),e:10,min:18,icon:"plane",fn:vacation},
 {id:"outdoor",lim:1,grp:"outdoor",rows:()=>[["hike","Go Hiking","Free · fitness and calm"],["camp","Go Camping","$150"],["fish","Go Fishing","$40 · peace and quiet"]],e:15,min:6,icon:"leaf",fn:outdoor},
 {id:"goOut",lim:2,grp:"night",t:a=>a<13?"Play with Friends":"Go Out",s:()=>"Mood, maybe a new friend",e:15,min:4,icon:"party",fn:goOut},
 {id:"party",lim:1,grp:"night",t:()=>"Party",s:()=>"Big fun, some risk",e:20,min:13,icon:"party",fn:party},
 {id:"movies",lim:2,grp:"night",t:()=>"Movies",s:()=>"Cheap and cheerful",e:5,min:6,icon:"film",fn:movies},
 {id:"concert",lim:1,grp:"night",t:()=>"Concert",s:()=>"$80",e:10,min:13,icon:"music",fn:concert},
 {id:"hobby",lim:2,grp:"hobbies",rows:()=>Object.entries(HOBBIES).map(([k,h])=>[k,h.name,`Skill ${C().skills[k]}`]),e:15,min:6,icon:"music",fn:hobby},
  {id:"altlink",grp:"doctor",link:"altdoc",t:()=>"Alternative Doctor",s:()=>"Seek alternative medicine",e:0,min:18,icon:"leaf"},
 {id:"doctor",lim:1,grp:"doctor",t:()=>"Doctor",s:a=>a>=18?"Seek western medicine · $150–$300":"Seek western medicine",e:0,min:0,icon:"cross",fn:doctor},
 {id:"blood",lim:2,grp:"doctor",t:()=>"Donate Blood",s:()=>"Make a blood donation",e:0,min:16,icon:"cross",fn:donateBlood},
 {id:"plasma",lim:3,grp:"doctor",t:()=>"Donate Plasma",s:()=>"Make a plasma donation",e:0,min:18,icon:"coin",fn:donatePlasma},
 {id:"er",lim:2,grp:"doctor",t:()=>"Emergency Room",s:a=>a>=18?"Visit the emergency room · $1,500+":"Visit the emergency room",e:0,min:0,icon:"cross",fn:er},
 {id:"optom",lim:1,grp:"doctor",t:()=>"Optometrist",s:()=>"Visit the optometrist",e:0,min:5,icon:"id",fn:optometrist},
 {id:"therapy",lim:2,grp:"doctor",t:a=>a<18?"School Counselor":"Psychiatrist",s:a=>a<18?"Talk it out":"Visit a shrink · $250",e:0,min:8,icon:"chat",fn:psychiatrist},
 {id:"specialist",lim:1,grp:"doctor",t:()=>"Specialist",s:()=>"$1,200 · better odds on serious conditions",e:0,min:18,icon:"cross",fn:specialist},
 {id:"witch",lim:1,grp:"doctor",t:()=>"Witch Doctor",s:()=>"Seek the last resort · $400",e:0,min:18,icon:"mask",fn:witchDoctor},
 {id:"altdoc",lim:1,grp:"altdoc",rows:()=>[["acu","Acupuncturist","Get acupuncture · $120"],["chiro","Chiropractor","Seek musculoskeletal relief · $90"],["colon","Colon Hydrotherapy","Get your colon cleansed · $200"],["homeo","Homeopathic Doctor","Seek homeopathic medicine · $80"]],e:0,min:18,icon:"leaf",fn:altDoc},
 {id:"plastic",grp:"surgery",rows:()=>Object.entries(SURGERIES).map(([k,x])=>[k,x.name,`${money(x.cost)} · ${Math.round(x.risk*100)}% risk`]),e:10,min:18,icon:"scissors",fn:plastic},
 {id:"rehab",grp:"rehab",rows:()=>Object.entries(C().addict).map(([k,v])=>[k,{nicotine:"Quit Smoking",alcohol:"Quit Drinking",gambling:"Stop Gambling"}[k],`Addiction ${v} · $6,000`]),e:20,min:13,icon:"sun",fn:rehabFor},
 {id:"gamble",grp:"gamble",rows:()=>Object.entries(GAMES).filter(([k])=>k!=="horses").map(([k,g])=>[k,g.name,"Pick a bet"]),bets:true,e:10,min:18,icon:"dice",fn:a=>{const[g,b]=String(a).split("|");return gamble(g,b)}},
 {id:"lottery",grp:"gamble",t:()=>"Lottery Ticket",s:()=>"$10. Long odds.",e:0,min:18,icon:"dice",fn:lottery},
 {id:"pets",grp:"pets",rows:()=>Object.entries(PETS).map(([k,p])=>[k,cap(k),C().age<18?"Ask your parents":money(p.cost)]),e:5,min:5,icon:"paw",fn:adoptPet},
 {id:"shop",grp:"shopping",rows:()=>Object.entries(SHOP).map(([k,x])=>[k,x.name,money(C().age<18?Math.round(x.cost/8):x.cost)]),e:10,min:13,icon:"bag",fn:shop},
 {id:"volunteer",lim:1,grp:null,t:()=>"Volunteer",s:()=>"Do some good",e:15,min:10,icon:"heart",fn:volunteer},
 {id:"track",exam:1,grp:null,t:()=>"Race Tracks",s:()=>"Go to a race track",e:0,min:18,icon:"dice",fn:raceOpen},
 {id:"sweepstakes",grp:null,t:()=>"Sweepstakes",s:()=>"Free entry, once a year",e:0,min:18,icon:"gift",fn:sweepstakes},
 {id:"adopt",grp:null,t:()=>"Adoption",s:()=>"Adopt a child · $15,000",e:10,min:21,icon:"baby",fn:adoptChild},
 {id:"fertility",grp:null,t:()=>"Fertility",s:()=>"Visit a fertility clinic · $8,000",e:10,min:20,icon:"heart",fn:fertility},
 {id:"license",exam:1,grp:null,hidden:true,t:()=>"Driving Test",s:()=>"Get your license",e:10,min:16,icon:"car",fn:drivingTest},
 {id:"bar",exam:1,grp:null,hidden:true,t:()=>"Bar Exam",s:()=>"$1,000",e:20,min:21,icon:"scale",fn:barExam},
 {id:"boating",exam:1,grp:null,hidden:true,t:()=>"Boating Test",s:()=>"$100",e:10,min:16,icon:"vehicle",fn:boatingTest},
 {id:"pilot",exam:1,grp:null,hidden:true,t:()=>"Flight Training",s:()=>"$12,000",e:15,min:18,icon:"plane",fn:pilotLicense}];
