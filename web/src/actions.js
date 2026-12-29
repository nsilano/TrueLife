// ---------- Player actions ----------
// Every action returns {m: message, ok}. ok=false means nothing happened.
// A popup with no text of its own shows the result line.
const R=(m,ok=true,modal,extra)=>Object.assign({m,ok,modal:modal?.title&&modal.body==null&&!modal.rows&&!modal.meters?{...modal,body:m}:modal},extra||{});
const TIRED="You're too tired. Age up to recharge your energy.";
let KICK=null,QUIET=false,actionDepth=0;
const POS=["Pure gains","Nice work!","That felt good","Time well spent","Feeling great"],NEG=["Ouch","That stung","Not your day","Rough one"];
// Compare actual stored values, not the requested change (stats clamp at 0/100).
function statChanges(before,a,oldFame){const L=[],add=(l,x,y,inv=false)=>{if(Number.isFinite(x)&&Number.isFinite(y)&&Math.round(x)!==Math.round(y))L.push({l,v:Math.round(y),d:Math.round(y)-Math.round(x),inv})};
 for(const k of ["health","mood","smarts","charm"])add(cap(k),before.st[k],a.st[k]);
 add("Fitness",before.fit,a.fit);add("Stress",before.stress,a.stress,true);add("Karma",before.karma,a.karma);add("Fame",oldFame,fame());
 add("Grades",before.ed.grades,a.ed.grades);if(before.job?.id===a.job?.id)add("Job performance",before.job?.perf,a.job?.perf);
 for(const k of Object.keys(a.skills||{}))add(cap(k)+" skill",before.skills?.[k]||0,a.skills[k]);
 for(const k of Object.keys(a.addict||{}))add(cap(k)+" addiction",before.addict?.[k],a.addict[k],true);
 for(const k of Object.keys(a.traits||{}))add(cap(k),before.traits?.[k]??50,a.traits[k],k==="temper");
 add("Acting skill",before.actor?.skill||0,a.actor?.skill||0);add("Fighting skill",before.fight?.skill,a.fight?.skill);
 for(const k of ["show","film"]){const x=before.actor?.[k],y=a.actor?.[k];if(x&&y&&x.title===y.title){add("Performance",x.perf,y.perf);add("Popularity",x.pop,y.pop)}}
 add("Behavior",before.prison?.behave,a.prison?.behave);add("Respect",before.prison?.respect,a.prison?.respect);
 const people=c=>[...c.people,...(c.job?.team||[]),...(c.ed.mates||[]),...(c.ed.staff||[]),...(c.props||[]).map(p=>p.tn).filter(Boolean),...(c.prison?.inmates||[])];
 const prev=new Map(people(before).map(p=>[p.id,p])),seen=new Set(),bonds=[];
 for(const p of people(a)){if(seen.has(p.id))continue;seen.add(p.id);const q=prev.get(p.id);if(!q)continue;if(q.close!==p.close)bonds.push([p,q]);add("Tenant satisfaction",q.sat,p.sat);if(p.rel==="pet"){for(const [k,l] of [["hl","Pet health"],["hp","Pet happiness"],["sm","Pet smarts"],["cz","Pet craziness"]])add(l,q[k],p[k],k==="cz")}}
 for(const [p,q] of bonds)add(bonds.length===1?"Relationship":(p.first||p.nick)+" bond",q.close,p.close);
 if(before.home?.addr===a.home?.addr&&before.home?.type===a.home?.type)add("Home condition",before.home?.cond,a.home?.cond);
 if(before.car?.id===a.car?.id&&before.car?.name===a.car?.name)add("Car condition",before.car?.cond,a.car?.cond);
 for(const p of a.props||[]){const q=(before.props||[]).find(x=>x.addr&&x.addr===p.addr);if(q)add("Property condition",q.cond,p.cond)}
 return L.sort((x,y)=>Math.abs(y.d)-Math.abs(x.d))}
function attachStatChanges(m,L){if(!m)return;const left=L.slice();
 for(const meter of m.meters||[]){if(meter[3]!=null)continue;const i=left.findIndex(b=>b.v===meter[1]&&(b.l===meter[0]||meter[0]==="Their Appreciation"&&b.l==="Relationship"));if(i>=0){const b=left.splice(i,1)[0];meter[3]=b.d;meter[4]=b.inv}}
 const used=new Set((m.bars||[]).map(b=>b.l));m.bars=[...(m.bars||[]),...left.filter(b=>!used.has(b.l)&&!(m.meters||[]).some(x=>x[3]!=null&&x[1]===b.v&&x[3]===b.d&&(x[0]===b.l||x[0]==="Their Appreciation"&&b.l==="Relationship")))].slice(0,5)}
function outcomeModal(r,before,kick,L=statChanges(before,C())){const a=C();
 const score=L.reduce((s,x)=>s+(x.inv?-x.d:x.d),0),m=Math.round(a.money-before.money);
 const tone=score>1?"yes":score<-1?"no":"",base=L.filter(b=>["Health","Mood","Smarts","Charm","Fitness","Stress"].includes(b.l)).reduce((s,b)=>s+(b.inv?-b.d:b.d),0);
 return{kicker:kick||null,title:base>1?pick(POS):base<-1?pick(NEG):tone==="yes"?"Progress":tone==="no"?"Setback":(kick||"Done"),body:r.m,tone,bars:L.slice(0,5),money:m||0}}
// Yearly soft limits ("you've done enough of that this year"): replaces the old energy system.
function yrCount(key){const c=C();return((c.yr.uses=c.yr.uses||{})[key])||0}
function yrBump(key){const c=C();c.yr.uses=c.yr.uses||{};c.yr.uses[key]=(c.yr.uses[key]||0)+1}
function yrLimit(key,max,what){if(yrCount(key)>=max)return R(max===1?`You've already ${what||"done that"} this year. Try again next year.`:`You've done that enough this year. Try again next year.`,false);yrBump(key);return null}
function act(energy,fn){const c=C();
 if(!c.alive)return R("You're no longer with us.",false);
 if(S.pending)return R("Decide on the event first.",false);
 const before=clone(c),oldFame=fame();let r;actionDepth++;try{r=fn()}finally{actionDepth--}
 if(r.ok){if(!actionDepth)fameMood(oldFame);write(r.m,diff(before,C()));S.peak=Math.max(S.peak,C().money);
  const L=statChanges(before,C(),oldFame);r.changes=L;
  if(!r.modal&&!QUIET){r.modal=outcomeModal(r,before,KICK,L);if(r.title)r.modal.title=r.title;if(r.tone!==undefined)r.modal.tone=r.tone}else if(r.modal)attachStatChanges(r.modal,L)}
 return r}
const glow=n=>{C().glow=Math.min(15,C().glow+n)};
const calm=n=>{C().calm=Math.min(25,C().calm+n)};

// ----- Body & mind -----
function gym(){const c=C(),a=c.age;
 const risk=.02+(a>50?.03:0)+(c.fit<30?.02:0);
 if(ch(risk)){const id=a<40?pick(["broken_arm","broken_leg"]):"back_pain";if(!hasCond(id)){c.conds.push(id);add("health",-4);return R(a<13?"You fell off the monkey bars and got hurt.":"You pushed too hard working out and hurt yourself.")}}
 const gain=c.fit<40?ri(3,6):c.fit<70?ri(2,4):ri(1,2);
 add("fitness",gain);add("health",ri(1,3));glow(2);calm(4);
 return R(pick(a<13?["You ran around outside until the streetlights came on.","You climbed every tree in the park.","You raced the neighborhood kids on your bike."]:a<60?["You crushed a workout at the gym.","You lifted weights and felt strong.","You tried a spin class and survived."]:["You took a brisk walk around the block.","You went to a gentle aqua aerobics class."]))}
function run(){const c=C();if(c.st.health<30)return R("You're not well enough to go running.",false);
 add("fitness",ri(2,4));calm(6);glow(1);if(c.habits.smoke&&ch(.5)){add("health",-1);return R("You went for a run and spent half of it coughing. The cigarettes aren't helping.")}
 return R(pick(["You went for a long run at sunrise.","You ran five miles without stopping.","You jogged around the park listening to podcasts."]))}
function meditate(){calm(ri(10,16));glow(2);add("mood",ri(1,3));return R(pick(C().age<13?["You lay in the grass and watched the clouds go by.","You took slow, deep breaths until your body felt calm.","You curled up in a quiet corner with a blanket."]:["You meditated for an hour and felt your shoulders drop.","You went to a yoga class and stretched out the stress.","You sat quietly by the water and cleared your head."]))}
function rest(){const c=C();if(c.yr.rested)return R("You've already taken it easy this year.",false);c.yr.rested=true;
 calm(6);add("mood",ri(1,3));return R("You took a lazy weekend off. No plans, no alarms.")}
function doctor(){const c=C();
 if(c.age>=18){const cost=hx(ri(150,300));if(c.money<cost)return R(`You can't afford a doctor visit (about ${money(hx(300))}).`,false);c.money-=cost}
 add("health",ri(2,5));const cured=[],still=[];
 c.conds=c.conds.filter(id=>{const k=CONDS[id];if(ch(k.dc)){cured.push(k.name.toLowerCase());return false}still.push(k.name.toLowerCase());return true});
 let m=c.age<18?"You went to the doctor.":"You saw a doctor.";
 if(cured.length)m+=` They treated your ${list(cured)}.`;if(still.length)m+=` Your ${list(still)} didn't respond to treatment.`;
 if(!cured.length&&!still.length){const R2=diseaseRisks(),warn=[];
  if(c.habits.smoke)warn.push("quit smoking");if(c.habits.diet==="junk")warn.push("eat better");if(c.habits.exercise==="none"&&c.age>=18)warn.push("exercise more");if(c.habits.drink==="heavy")warn.push("cut back on drinking");if(c.stress>60)warn.push("reduce your stress");
  m+=warn.length?` Clean bill of health for now, but they told you to ${list(warn)}.`:" Clean bill of health!"}
 return R(m)}
function therapy(){const c=C(),cost=c.age<18?0:hx(150);if(c.money<cost)return R(`A therapy session costs ${money(hx(150))}.`,false);c.money-=cost;
 calm(12);add("mood",ri(3,7));let m=c.age<18?"You talked things through with the school counselor.":"You spent an hour with a therapist.";
 for(const id of ["depression","anxiety"])if(hasCond(id)&&ch(.25)){c.conds=c.conds.filter(x=>x!==id);m+=` Your ${CONDS[id].name.toLowerCase()} is finally lifting.`}
 if(c.addict.alcohol>40||c.addict.gambling>40)m+=" You talked about your habits.";
 return R(m)}
function rehab(){const c=C(),ad=c.addict;const worst=Object.entries(ad).sort((x,y)=>y[1]-x[1])[0];
 if(worst[1]<30)return R("You don't need rehab.",false);if(c.money<hx(6000)&&c.age>=18)return R(`Rehab costs ${money(hx(6000))}.`,false);
 if(c.age>=18)c.money-=hx(6000);
 const p=.75-worst[1]/300;const name={nicotine:"smoking",alcohol:"drinking",gambling:"gambling"}[worst[0]];
 if(ch(p)){ad[worst[0]]=10;if(worst[0]==="nicotine")c.habits.smoke=false;if(worst[0]==="alcohol")c.habits.drink="none";add("health",5);glow(5);return R(`You completed rehab for ${name}. You feel like a new person.`)}
 ad[worst[0]]=Math.max(0,ad[worst[0]]-15);return R(`You went to rehab for ${name}, but checked yourself out early.`)}

// ----- Fun -----
function goOut(){const c=C(),a=c.age;
 if(a>=18){const cost=px(ri(40,120));if(c.money<cost)return R("You can't afford a night out right now.",false);c.money-=cost}
 add("mood",ri(3,6));glow(2);calm(3);
 if(ch(.25)){const f=addFriend();if(f)return R(a<13?`You played tag at the park and made a new friend, ${f.first}.`:`You went out and hit it off with ${f.first}. New friend!`)}
 return R(pick(a<13?["You built a pillow fort with the kids next door.","You had a water balloon fight."]:a<18?["You hung out at the mall with friends.","You went to a movie with friends."]:["You went out dancing.","You tried a new restaurant downtown.","You went to a trivia night and lost spectacularly."]))}
function party(){const c=C(),a=c.age;
 if(a>=18){if(c.money<px(60))return R("You can't afford to party right now.",false);c.money-=px(ri(30,60))}
 add("mood",ri(5,9));glow(3);
 const drinks=c.habits.drink!=="none"||a>=15&&ch(.5);
 if(drinks&&a>=13)c.addict.alcohol=clamp(c.addict.alcohol+3);
 if(a<CI().drink&&drinks&&ch(.12)){parents().forEach(p=>closer(p.id,-10));return R(`You went to a wild party and got caught drinking underage (the legal age in ${c.country} is ${CI().drink}).`+" Your parents were furious.")}
 if(drinks&&ch(.1)){add("health",-3);return R("You partied way too hard. The hangover lasted two days.")}
 if(!partner()&&a>=15&&ch(.12+c.st.charm/400)){const p=mkPartner(null);c.people.push(p);return R(`You met ${p.first} at a party and started dating!`)}
 return R(pick(["You partied until sunrise.","You danced on a table at a house party.","You went to a rooftop party and watched the city lights."]))}
function concert(){const c=C();if(c.money<px(80))return R(`Concert tickets cost ${money(px(80))}.`,false);c.money-=px(80);add("mood",ri(5,8));glow(3);calm(5);
 return R(pick(["You screamed every lyric at a sold-out concert.","You saw your favorite band live and lost your voice.","You went to an outdoor music festival."]))}
function volunteer(){const c=C();add("karma",ri(4,8));add("mood",ri(2,4));glow(2);if(ch(.3))add("charm",1);
 return R(pick(["You volunteered at a soup kitchen.","You spent a weekend cleaning up the beach.",c.age<16?"You packed food boxes for families in need.":"You helped build a house for a family in need.","You read to kids at the library."]))}
function hobby(k){const c=C(),H=HOBBIES[k];if(!H)return R("Pick a hobby.",false);
 const talent=k==="coding"||k==="writing"?c.st.smarts:k==="sports"?c.fit:k==="music"?(c.st.smarts+c.st.charm)/2:60;
 const gain=Math.max(2,Math.round(4+talent/15-c.skills[k]/20+ri(-1,2)))+(k==="music"&&c.items.some(i=>i.instr)?2:0),was=c.skills[k];if(k==="writing")writeGain(gain);else learnTo(c.skills,gain,100,k);
 add("mood",H.mood||1);calm(5);if(H.charm&&ch(.4))add("charm",H.charm);if(H.learn)c.learn=Math.min(40,c.learn+H.learn);if(H.fitness)add("fitness",H.fitness);if(H.health)add("health",H.health);
 let m=pick(H.lines);const s=c.skills[k];
 if(s>=80&&ch(.2))m+=` People say you're genuinely gifted at ${H.name.toLowerCase()}.`;
 return R(m+(s>was?` (${H.name} skill +${s-was}, now ${s})`:s>=100||k==="writing"&&!writeRoom()?` (${H.name} skill ${s})`:` ${LEARN_NONE} (${H.name} skill ${s})`))}
// Vacation destinations come from the DEST bank and cost scales with distance from home: lodging by level and class + flight by distance and class.
const geoHome=()=>{const c=C(),d=DEST.find(x=>x[1].split(",")[0]===c.city);return d?[d[2],d[3]]:(HOMEGEO[c.country]||[40,-90])};
const kmBetween=(a,b)=>{const r=Math.PI/180,dl=(b[0]-a[0])*r,dn=(b[1]-a[1])*r,x=Math.sin(dl/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dn/2)**2;return Math.round(12742*Math.asin(Math.sqrt(x)))};
function destOf(key){const d=DEST.find(x=>x[0]===key);if(!d){const o=TRIPS.vacation.opts[key];return o?{...o,key,km:4000,legacy:1}:null}
 const T0=DEST_TYPES[d[4]],n=d[1].split(",")[0];return{key,name:d[1],base:LODGE[d[5]],mood:T0.mood,stress:T0.stress,learn:T0.learn,charm:T0.charm,fitness:T0.fitness,risk:T0.risk,cond:T0.cond,hurt:T0.hurt&&T0.hurt.replace("{n}",n),texts:T0.texts,short:n,km:kmBetween(geoHome(),[d[2],d[3]])}}
// Five or so options each time the menu opens: a couple near home, the rest from anywhere.
function tripSample(n=8){const h=geoHome(),home=C().city,sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const pool=DEST.filter(d=>d[1].split(",")[0]!==home),near=sh(pool.filter(d=>kmBetween(h,[d[2],d[3]])<2500)).slice(0,2),rest=sh(pool.filter(d=>!near.includes(d))).slice(0,n-near.length);
 return[...near,...rest].sort((a,b)=>a[1].localeCompare(b[1])).map(d=>d[0])}
const jetTrips=()=>{const c=C();return employee("pilot")?c.garage.map((g,i)=>[g,i]).filter(([g])=>g.kind==="plane"&&g.cls==="Jet"&&pilotCertified(g.name)):[]};
const jetTier=(kind,tier)=>{if(kind!=="vacation"||!/^jet\d+$/.test(tier||""))return null;const x=jetTrips().find(([,i])=>"jet"+i===tier);return x?{g:x[0],q:1.6,fuel:Math.max(50,Math.round(x[0].value*.002)),fee:staffFee("pilot",x[0])}:null};
const tripOpt=(kind,opt)=>kind==="vacation"?destOf(opt):TRIPS[kind]?.opts[opt];
const tripCost=(kind,opt,tier)=>{const K=TRIPS[kind],O=K&&tripOpt(kind,opt),J=jetTier(kind,tier),T2=J||(K&&K.tiers[tier]);if(!O||!T2)return 0;
 if(kind!=="vacation")return Math.round(O.base*T2.mult/10)*10;
 const km=O.km||0;if(J)return Math.round(O.base*2.2/10)*10+Math.round(2*(J.fuel*Math.max(.5,km/2000)+J.fee*Math.max(1,km/4000)));
 return Math.round((O.base*T2.mult+(O.legacy?0:(60+km*.14)*(T2.fm||1)))/10)*10};
// Vacations and boat or plane outings share one count: go as often as you like, but after two in a year each counts half as much as the one before.
function outing(){const n=yrCount("trip"),f=n<2?1:.5**(n-1);yrBump("trip");return{some:v=>Math.sign(v)*Math.max(1,Math.round(Math.abs(v)*f)),lasting:v=>Math.round(v*f)}}
function vacation(arg){const c=C(),[kind,opt,tier]=String(arg||"").split("|"),K=TRIPS[kind],O=K&&tripOpt(kind,opt),J=jetTier(kind,tier),T2=J||(K&&K.tiers[tier]);if(!O||!T2)return R("Pick a trip.",false);
 if(c.age<18)return R("You'll need to be 18 to plan your own trips.",false);const cost=tripCost(kind,opt,tier);
 if(J){const km=O.km||0,stop=staffTripStop("pilot",Math.round(2*(J.fuel*Math.max(.5,km/2000)+J.fee*Math.max(1,km/4000))));if(stop)return R(stop,false)}
 if(c.money<cost)return R(`This trip costs ${money(cost)}.`,false);c.money-=cost;let jt="";if(J){const m=employee("pilot");m.trips=(m.trips||0)+1;jt=`${m.name} flew you there in your ${J.g.name}. `}
 
 const {some,lasting}=outing();
 add("mood",some(O.mood*T2.q));calm(some(O.stress*T2.q));glow(some(5));if(O.charm)add("charm",lasting(O.charm));if(O.learn)c.learn=Math.min(40,c.learn+lasting(O.learn));if(O.fitness)add("fitness",lasting(O.fitness));
 if(O.risk&&ch(O.risk)){if(!hasCond(O.cond))c.conds.push(O.cond);return R(jt+O.hurt)}
 const tx=O.text||pick(O.texts).replace("{n}",O.short);
 if(!partner()&&ch(.1)){const p=mkPartner(null);c.people.push(p);return R(jt+tx+` You also met ${p.first} and started a long-distance romance.`)}
 return R(jt+tx)}
// Gambling law by country: casino age and lottery age (null = illegal). Hong Kong allows both at 18.
function gambleStop(lot){const c=C(),I=CI(),hk=c.city==="Hong Kong",age=hk?18:(lot?I.lotto:I.gamble);
 if(age==null)return`${lot?"Lotteries are":"Gambling is"} illegal in ${c.country}.`;if(c.age<age)return`You must be ${age} to ${lot?"buy lottery tickets":"gamble"} in ${c.country}.`;return null}
/** Lottery: one play a year. Opens a prompt to buy 1 ticket or 10. */
function lottery(){const c=C();{const g=gambleStop(true);if(g)return R(g,false)}if(c.yr.lottery>=1)return R("You already played the lottery this year.",false);
 const t=px(10);if(c.money<t)return R(`A ticket costs ${money(t)}.`,false);
 return R("",true,null,{ask:{cat:"Lottery",title:"Lottery Tickets",icon:"dice",a:"lotbuy",noclose:true,desc:`You can play once a year. One ticket costs ${money(t)}. Ten tickets give you more chances.`,rows:[["Ticket",money(t)],["Your money",money(c.money)]],
  buttons:[[`Buy 1 ticket · ${money(t)}`,"1"],...(c.money>=t*10?[[`Buy 10 tickets · ${money(t*10)}`,"10"]]:[]),["Never mind","0"]]}})}
function lotteryBuy(n){const c=C();n=+n;if(!(n===1||n===10))return R("",false);{const g=gambleStop(true);if(g)return R(g,false)}if(c.yr.lottery>=1)return R("You already played the lottery this year.",false);
 const t=px(10),cost=t*n;if(c.money<cost)return R(`${n} tickets cost ${money(cost)}.`,false);
 c.yr.lottery=1;c.money-=cost;c.addict.gambling=clamp(c.addict.gambling+(n>1?2:1));let won=0,jack=0,hits=0;
 for(let i=0;i<n;i++){if(ch(1/500000)){jack+=ri(5,60)*1e6}else if(ch(1/60)){won+=px(ri(20,800));hits++}}
 c.money+=won+jack;
 if(jack){tally("lotto");add("mood",30);return R(`You won the lottery jackpot: ${money(jack)}!`)}
 if(won){tally("lotto");add("mood",4);return R(`You bought ${n} ticket${n>1?"s":""} for ${money(cost)}. ${hits>1?hits+" of them won":"One won"}, for ${money(won)} in all.`)}
 return R(`You bought ${n} ticket${n>1?"s":""} for ${money(cost)}. No winners this year.`)}
// ----- Lifestyle -----
function setHabit(k,v){const c=C(),h=c.habits;const OK={diet:DIETS,exercise:EXERCISE,sleep:SLEEP,drink:DRINK,smoke:{yes:1,no:1}};if(!OK[k]||!(v in OK[k]))return R("Pick an option.",false);if(c.age<12)return R("Your parents decide that for now.",false);
 if(k==="smoke"){if(v==="yes"){if(h.smoke)return R("You already smoke.",false);if(c.age<13)return R("You're too young.",false);h.smoke=true;c.addict.nicotine=clamp(c.addict.nicotine+10);return R("You started smoking."+(c.age<CI().smoke?` It's illegal under ${CI().smoke} in ${c.country}.`:""))}
  if(!h.smoke)return R("You don't smoke.",false);
  const p=Math.max(.08,1-c.addict.nicotine/110);
  if(ch(p)){h.smoke=false;return R(c.addict.nicotine>50?"You quit smoking cold turkey. The cravings are brutal, but you did it.":"You quit smoking.")}
  add("mood",-3);return R("You tried to quit smoking but caved within a week.")}
 if(k==="drink"){if(v===h.drink)return R("That's already your habit.",false);if(c.age<15&&v!=="none")return R("You're too young to drink.",false);
  if(h.drink==="heavy"&&v!=="heavy"&&c.addict.alcohol>40&&!ch(1-c.addict.alcohol/120)){add("mood",-3);return R("You tried to cut back on drinking but couldn't stick with it.")}
  h.drink=v;return R({none:"You stopped drinking.",social:"You decided to drink only socially.",heavy:"You started drinking heavily."}[v]+(v!=="none"&&c.age<CI().drink?` The legal drinking age in ${c.country} is ${CI().drink}.`:""))}
 if(k==="diet"){if(v===h.diet)return R("That's already your diet.",false);h.diet=v;return R({junk:"You switched to fast food and frozen pizza.",normal:"You went back to eating normally.",healthy:"You started eating healthy: vegetables, whole grains, fewer snacks."}[v])}
 if(k==="exercise"){if(v===h.exercise)return R("That's already your routine.",false);h.exercise=v;return R({none:"You stopped exercising.",light:"You started a light exercise routine.",regular:"You committed to working out a few times a week.",intense:"You started training intensely almost every day."}[v])}
 if(k==="sleep"){if(v===h.sleep)return R("That's already how you sleep.",false);h.sleep=v;return R(v==="short"?"You started cutting sleep to get more done.":"You started getting a full night's sleep.")}
 return R("Unknown habit.",false)}

// ----- Money & stuff -----
function rentHome(type){const c=C(),H=HOMES[type];if(!H)return R("Pick a place.",false);if(c.age<18)return R("You need to be 18 to rent a place.",false);if(H.kind!=="rent")return R("That's not for rent.",false);
 if(c.home.type===type)return R("You already live there.",false);const deposit=Math.round(H.rent/6);if(c.money<deposit)return R(`You need ${money(deposit)} for the deposit.`,false);
 if(homeInfo().kind==="own")return R("Sell your home first.",false);
 c.money-=deposit;c.home={type,value:0,mortgage:0,pay:0};glow(3);return R(`You moved into a ${H.name.toLowerCase()} (${money(H.rent)} a year).`)}
function buyHome(type,cash){const c=C(),H=HOMES[type];if(!H)return R("Pick a home.",false);if(c.age<18)return R("You need to be 18 to buy a home.",false);if(H.kind!=="own")return R("That's not for sale.",false);
 if(homeInfo().kind==="own")return R("Sell your current home first.",false);
 const price=Math.round(H.price*(.9+rnd()*.2));
 if(cash){if(c.money<price)return R(`You need ${money(price)} in cash.`,false);c.money-=price;c.home={type,value:price,mortgage:0,pay:0};glow(6);return R(`You bought a ${H.name.toLowerCase()} outright for ${money(price)}.`)}
 const down=Math.round(price*.2),loan=price-down,pay=Math.round(loan*.0726);
 const income=(c.job?c.job.salary:0)+(ppl("spouse")[0]?.income||0)*.5;
 if(c.money<down)return R(`You need ${money(down)} for the down payment.`,false);
 if(income<pay*2.5)return R(`The bank wants an income of at least ${money(pay*2.5)} to approve this mortgage.`,false);
 c.money-=down;c.home={type,value:price,mortgage:loan,pay};glow(6);return R(`You bought a ${H.name.toLowerCase()} for ${money(price)} with a mortgage. Payments are ${money(pay)} a year.`)}
function sellHome(){const c=C();if(homeInfo().kind!=="own")return R("You don't own a home.",false);const eq=homeEquity(),name=homeInfo().name.toLowerCase();
 c.money+=eq;c.home={type:canGoHome()?"parents":"studio",value:0,mortgage:0,pay:0};return R(`You sold your ${name} and walked away with ${money(eq)}. You moved into a ${homeInfo().name.toLowerCase()} for now.`)}
function moveHome(){const c=C();if(c.age<18)return R("You live with your family.",false);if(homeInfo().kind==="parents")return R("You already live with family.",false);
 if(!canGoHome())return R("Your family won't take you in right now.",false);if(homeInfo().kind==="own")return R("Sell your home first.",false);
 c.home={type:"parents",value:0,mortgage:0,pay:0};return R("You moved back in with family to save money.")}
function buyCar(id){const c=C(),K=CARS[id];if(!K)return R("Pick a car.",false);if(c.age<16)return R("You're too young to own a car.",false);if(c.money<K.price)return R(`You need ${money(K.price)}.`,false);const trade=c.car?c.car.value:0;c.money-=K.price-trade;c.car={id,name:K.name,mood:K.mood,value:K.price,cond:id==="beater"?60:100,miles:id==="beater"?100000:0};glow(4);
 return R(trade?`You traded in your old car and bought a ${K.name.toLowerCase()}.`:`You bought a ${K.name.toLowerCase()}!`)}
function sellCar(){const c=C();if(!c.car)return R("You don't have a car.",false);if(isStolen(c.car))return sellStolen(c.car);const v=c.car.value,o=c.car.loan||0,n=carInfo(c.car).name.toLowerCase();c.money+=v-o;dropCar();return R(`You sold your ${n} for ${money(v)}${o?` and paid off the ${money(o)} loan`:""}.`)}
// Licenses are earned by passing a short quiz: the first call (no score) opens the exam, the second ("right/total") applies the result.
function examStart(lic){const E=EXAMS[lic],pool=[...E.qs],qs=[];while(qs.length<E.n&&pool.length){const q=pool.splice(Math.floor(rnd()*pool.length),1)[0],o=q.a.map((t,i)=>({t,i}));
  for(let i=o.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[o[i],o[j]]=[o[j],o[i]]}qs.push({q:q.q,o:o.map(x=>x.t),a:o.findIndex(x=>x.i===0)})}
 return R("",true,null,{exam:{lic,title:E.title,act:E.act,qs,i:0,right:0}})}
const examScore=arg=>{const [r,n]=String(arg).split("/").map(Number);return{r,n}};
const examTag=(r,n)=>` You got ${r} of ${n} questions right.`;
// Parents sometimes reward a new driver with a car. Odds and price follow the family's wealth.
function parentCarGift(){const c=C();if(c.age>25||c.prison||S.pending)return;const par=parents();if(!par.length)return;
 const bond=Math.max(...par.map(p=>p.close)),base={poor:.1,middle:.3,rich:.55}[c.wealth]||.2;if(!ch(base*(.5+bond/200)))return;
 let T=CAR_LOW,age,cond,step=50;
 if(c.wealth==="rich"){const x=rnd();if(x<.2){T=CAR_SPORT.filter(t=>t[1]<=500000||ch(.15));age=ri(0,1);cond=ri(92,100);step=500}else{T=CAR_HIGH;age=ri(0,3);cond=ri(85,100);step=500}}
 else if(c.wealth==="middle"){age=ri(4,10);cond=ri(55,80)}else{age=ri(9,16);cond=ri(30,55)}
 const t=pick(T),f=(1-.07*age)*(.65+cond/200)*(.92+rnd()*.16),price=Math.max(1500,Math.round(t[1]*f/step)*step);
 const car={id:"x",name:t[0],mood:t[2],value:price,cond,tier:T===CAR_LOW?"low":T===CAR_HIGH?"high":"sport",body:t[3],yrs0:age,bought:c.age,loan:0,pay:0,miles:initialCarMiles(age,T===CAR_LOW?"low":T===CAR_HIGH?"high":"sport",t[2],t[3])};
 const who=par.length>1?"Your parents":"Your "+(par[0].rel==="mother"?"mother":"father");
 S.pending={kind:"cargift",id:"cargift",title:"A Surprise!",cat:"Family",gift:car,text:`${who} were so proud of you for passing your driving test that they bought you ${aOrAn(t[0])} ${t[0]}, worth about ${money(price)}!`,
  choices:[{i:0,text:"Hug them and say thank you",ok:true},{i:1,text:"Play it cool and accept the keys",ok:true},{i:2,text:"Politely decline. You'll earn your own",ok:true}]}}
function resolveCarGift(pd,i){const c=C();if(i===2){add("karma",3);par_close(2);write("You politely turned down the car. Your parents were impressed by your independence.");return}
 const car=pd.gift;if(c.car)(c.cars||(c.cars=[])).push(c.car);c.car=car;glow(4);add("mood",i===0?12:8);par_close(i===0?8:4);
 write(`You accepted the ${car.name} from your parents${i===0?" with a big hug":""}. You're on the road!`,"+"+(i===0?12:8)+" Mood")}
function par_close(d){parents().forEach(p=>closer(p.id,d))}
function drivingTest(arg){const c=C();if(c.age<driveAge())return R(`You must be ${driveAge()} to drive in ${c.country}.`,false);if(c.license)return R("You already have a license.",false);if(c.money<px(50)&&c.age>=18)return R(`The test costs ${money(px(50))}.`,false);
 if(arg===undefined)return examStart("driver");const {r,n}=examScore(arg);if(c.age>=18)c.money-=px(50);
 if(r>=EXAMS.driver.need){c.license=true;glow(3);parentCarGift();return R("You passed your driving test!"+examTag(r,n),true,null,{title:"You passed!",tone:"yes"})}
 add("mood",-3);return R(pick(["You failed your driving test. You rolled through a stop sign.","You failed your driving test after a disastrous parallel park."])+examTag(r,n),true,null,{title:"You failed",tone:"no"})}
function boatingTest(arg){const c=C();if(c.age<16)return R("You must be 16.",false);if(c.lic.boat)return R("You already have a boating license.",false);if(c.money<px(100))return R(`The test costs ${money(px(100))}.`,false);
 if(arg===undefined)return examStart("boat");const {r,n}=examScore(arg);c.money-=px(100);
 if(r>=EXAMS.boat.need){c.lic.boat=true;add("mood",4);glow(2);return R("You passed your boating test! You can now buy a boat."+examTag(r,n),true,null,{title:"You passed!",tone:"yes"})}
 add("mood",-3);return R("You failed the boating test. The examiner suggested a kayak."+examTag(r,n),true,null,{title:"You failed",tone:"no"})}
function invest(amt){const c=C();if(amt!=="all"&&!(+amt>0))return R("Pick an amount.",false);if(c.age<18)return R("You must be 18 to invest.",false);amt=amt==="all"?Math.max(0,c.money-2000):+amt;
 if(amt<=0||c.money<amt)return R("You don't have that much cash to invest.",false);c.money-=amt;invAdd(amt);return R(`You put ${money(amt)} into the Whole Market Fund.`)}
function withdraw(){const c=C();if(c.invest<=0)return R("You have nothing invested.",false);const v=Math.round(c.invest),t=invTax(v,invBase());c.money+=v-t;c.invest=0;inv().base=0;return R(`You cashed out ${money(v)} from your investments${t?`, with ${money(t)} in tax`:""}.`)}
function leaveJobForMove(){const c=C();if(!c.job)return"";const t=jobTitle(c.job).toLowerCase();endJob();return` You left your job as ${t} to move.`}
function moveCity(city){const c=C();if(c.prison)return R("Not from in here.",false);if(!(COUNTRIES[c.country]||CITIES).includes(city))return R("Pick a city.",false);if(c.age<18)return R("You can't move on your own yet.",false);if(city===c.city)return R("You already live there.",false);if(c.money<px(3000))return R(`Moving costs about ${money(px(3000))}.`,false);
 if(homeInfo().kind==="own")return R("Sell your home first.",false);
 c.money-=px(3000);c.city=city;for(const p of ppl("friend"))p.close=clamp(p.close-20);for(const p of parents())p.close=clamp(p.close-5);
 if(homeInfo().kind==="parents")c.home={type:"studio",value:0,mortgage:0,pay:0};
 const j=leaveJobForMove();glow(3);return R(`You packed up and moved to ${city}. Your friends back home will miss you.${j}`)}
// Everything that has to be true before you may emigrate. Returns [[label, ok]] in display order.
const VISA_NAME={perm:"Permanent move",work:"Work visa",student:"Student visa"},VISA_YEARS={work:3,student:4};
function citizens(){const c=C();return c.cit||(c.cit=[c.country])}
function visaKinds(dest){const D=COUNTRY_INFO[dest]||{},k=["perm"];if(D.inc>=.5)k.push("work");if(D.uni)k.push("student");return k}
function visaFee(dest,kind){const D=COUNTRY_INFO[dest]||{visa:15000};return kind==="work"?Math.round(D.visa*.4):kind==="student"?Math.round(D.visa*.3):D.visa}
function emigrateReqs(dest,kind){kind=kind||"perm";const c=C(),home=homeInfo(),D=COUNTRY_INFO[dest]||{visa:15000,skilled:false},fee=visaFee(dest,kind);
 if(citizens().includes(dest))return[["Not on the run or in prison",!c.fugitive&&!c.prison],["No home or property to sell first",home.kind!=="own"&&!(c.props||[]).length],["No outstanding loans",!loanTotal()]];
 const L=[["Age 18 or older",c.age>=18],["Clean criminal record",!(c.record>0)],["Not on the run or in prison",!c.fugitive&&!c.prison],[`${money(fee)} for visas, flights and shipping`,c.money>=fee]];
 const deg=!!(c.ed.degrees&&c.ed.degrees.length);
 if(kind==="work")L.push(["A job offer: you need a job or a degree",deg||!!c.job]);
 else if(kind==="perm"&&D.skilled)L.push(["A degree or a job (they only take skilled workers)",deg||!!c.job]);
 return L.concat([["No home or property to sell first",home.kind!=="own"&&!(c.props||[]).length],["No outstanding loans",!loanTotal()]])}
function emigrate(country,kind){const c=C();if(!COUNTRIES[country])return R("Pick a country.",false);if(country===c.country)return R("You already live there.",false);
 const cz=citizens().includes(country);kind=cz?"perm":(visaKinds(country).includes(kind)?kind:"perm");const fee=cz?0:visaFee(country,kind);
 const bad=emigrateReqs(country,kind).find(r=>!r[1]);if(bad)return R(`You can't emigrate yet. Requirement: ${bad[0].toLowerCase()}.`,false);
 const edu=c.ed.degrees&&c.ed.degrees.length?.12:0,job=c.job?.08:0;
 if(!cz&&ch((kind==="perm"?.3:.15)-edu-job-Math.min(.1,netWorth()/1e7)))return R(`Immigration officials reviewed your ${kind==="perm"?"application":"visa application"} and politely declined it.`,false);
 const oldC=c.country,oldCity=c.city,prev=c.visa;
 return act(0,()=>{c.money-=fee;const city=pick(COUNTRIES[country]);if(c.biz)c.biz.at=c.biz.at||c.country;c.country=country;c.city=city;const j=leaveJobForMove();for(const p of ppl("friend"))p.close=clamp(p.close-30);for(const p of parents())p.close=clamp(p.close-10);
  const dp=ppl("partner")[0];if(dp)dp.close=clamp(dp.close-25);
  c.home={type:"studio",value:0,mortgage:0,pay:0};add("mood",ri(-4,8));add("stress",8);glow(3);
  let note="";
  if(cz){c.visa=null;note=`\n\nYou're a citizen of ${country}, so there was no visa and no fee.`}
  else if(kind==="perm"){if(!c.cit.includes(country))c.cit.push(country);c.visa=null;note=`\n\nYou are now a citizen of ${country}${c.cit.length>1?" and keep your other citizenship":""}.`}
  else{const y=VISA_YEARS[kind];c.visa={kind,dest:country,home:prev?prev.home:oldC,homeCity:prev?prev.homeCity:oldCity,left:y,total:y,asked:false};note=`\n\nYour ${VISA_NAME[kind].toLowerCase()} lasts ${y} years. Near the end you can apply for citizenship, or you'll be sent home.`}
  return R(`You moved to ${country} and settled in ${city}.${j}`,true,{kicker:kind==="perm"||cz?"New country":VISA_NAME[kind],title:"Fresh start!",tone:"yes",body:`You packed your life into a few suitcases and moved to ${city}, ${country}.${fee?`\n\nVisas, flights and shipping cost ${money(fee)}.`:""} Old friendships will fade.${j}${note}`,bars:[],money:-fee})})}
function citizenFee(){return Math.round((COUNTRY_INFO[C().country].visa||5000)*.5)}
function citizenOdds(){const c=C();if(c.record>0)return .1;return Math.min(.95,.5+(c.ed.degrees&&c.ed.degrees.length?.15:0)+(c.job?.15:0)+Math.min(.1,netWorth()/1e7))}
/** Yearly visa clock. Warns one year before the end, deports at the end. */
function yVisa(){const c=C(),v=c.visa;if(!v||!c.alive)return;
 if(citizens().includes(c.country)){c.visa=null;return}
 v.left--;
 if(v.left<=0){const from=c.country;if(c.biz)c.biz.at=c.biz.at||from;c.country=v.home;c.city=v.homeCity;const j=c.job?leaveJobForMove():"";c.home={type:"studio",value:0,mortgage:0,pay:0};c.visa=null;add("mood",-8);add("stress",12);
  write(`Your ${VISA_NAME[v.kind].toLowerCase()} for ${from} ran out and you were sent back to ${c.city}, ${c.country}.${j}`);
  if(!S.pending)S.pending={kind:"visa",id:"deported",title:"Deported",cat:"Immigration",text:`Your ${VISA_NAME[v.kind].toLowerCase()} for ${from} has expired and you didn't become a citizen. You were sent back to ${c.city}, ${c.country}.${j}`,choices:[{i:0,text:"Head home",ok:true}]};return}
 if(v.left<=1&&!v.asked){v.asked=true;const fee=citizenFee();
  queueP({kind:"visa",id:"citizen",title:"Your Visa Is Almost Up",cat:"Immigration",text:`Your ${VISA_NAME[v.kind].toLowerCase()} for ${c.country} ends in about a year. Apply for citizenship (${money(fee)}, about ${Math.round(citizenOdds()*100)}% chance) or you'll be deported back to ${v.home}.`,choices:[{i:0,text:`Apply for citizenship · ${money(fee)}`,ok:c.money>=fee},{i:1,text:"Let it expire",ok:true}]})}}
function resolveVisa(p,i){const c=C(),v=c.visa;if(p.id==="deported")return;if(!v)return;
 if(i===1){write(`You decided to let your visa expire and go back to ${v.home}.`);return}
 const fee=citizenFee();if(c.money<fee){write("You couldn't afford the citizenship fee.");return}
 c.money-=fee;
 if(ch(citizenOdds())){if(!c.cit.includes(c.country))c.cit.push(c.country);c.visa=null;add("mood",10);glow(3);write(`You became a citizen of ${c.country}! You keep your ${c.cit.filter(x=>x!==c.country).join(" and ")||"other"} citizenship too (dual citizenship).`)}
 else{add("mood",-5);write(`Your citizenship application was denied. Your visa still ends in ${v.left} year${v.left===1?"":"s"}.`)}}

// ----- Crime & justice -----
function crime(id,v,o){o=o||{};const c=C(),K=CRIMES.find(x=>x.id===id);if(!K)return R("Pick a crime.",false);if(c.age<K.minAge)return R("You're too young for that.",false);if(K.needJob&&!c.job)return R("You need a job to steal from.",false);
 let pc=K.catch+(v&&v.c||0)+(o.c||0)-(c.st.smarts-50)/(K.smartsHelps?250:500)+.04*c.record-(c.fit-50)/800;pc=Math.min(.85,Math.max(.08,pc));
 const verb=v&&CRIME_VERB[id]?CRIME_VERB[id].replace("%",v.n):pick(K.verbs);add("karma",-6);
 if(v&&v.fight&&ch(v.fight*Math.max(.3,1-martialBest()*.1))){const who=v.n.replace(/'s .*$/,"").replace(/^(a|an|the) /,"the ");
  const n=ri(1,3),d=ri(6,9)*n;add("health",-Math.min(d,Math.max(0,c.st.health-5)));add("mood",-ri(4,9));addTrait("bravery",-1);S.hits=n;
  return R(`You tried to ${verb}, but ${who} caught you and hit you ${["once","twice","three times"][n-1]}. You got away with nothing.`)}
 if(ch(pc)){c.caught++;add("mood",-ri(5,10));add("stress",15);
  if(c.age<13){parents().forEach(p=>closer(p.id,-12));return R(`You tried to ${verb} and got caught. Your parents had to come get you.`)}
  if(c.age<18)parents().forEach(p=>closer(p.id,-15));
  c.record++;if(K.needJob&&c.job){const t=jobTitle(c.job).toLowerCase();endJob();write(`You were fired from your job as ${t}.`)}
  const w=K.years[1]<=0?"got caught":"got arrested";startTrial(K.charge,K.years,`You tried to ${verb} and ${w}.`);return R(`You tried to ${verb} and ${w}.`)}
 tally("crime|"+id);if(K.guilt){add("karma",-K.guilt);add("mood",-ri(10,20));add("stress",20)}
 if(K.needJob){const t2=ri(Math.round(c.job.salary*.08),Math.round(c.job.salary*.6));c.money+=t2;add("mood",ri(0,3));return R(`You managed to ${verb} and got away with ${money(t2)}.`)}
 if(!K.take[1]){add("mood",ri(1,4));return R(K.guilt?`You managed to ${verb}. Nobody has connected it to you. Yet.`:`You managed to ${verb} and got away with it.`)}
 if(id==="cartheft"&&v&&v.car)return keepStolenCar(v,verb);
 const tk=v?v.take:K.take;if(v&&!tk[1]){add("mood",ri(1,4));return R(`You managed to ${verb} and got away with it.`)}
 const take=Math.round(ri(tk[0],tk[1])*(o.m||1));c.money+=take;add("mood",ri(0,3));
 if(take<=0)return R(`You managed to ${verb}, but there was nothing worth taking.`);
 return R(`You managed to ${verb} and got away with ${money(take)}.`)}
// ----- Crime popups: before anything happens, you pick a target from a dropdown (and for some crimes a weapon, disguise, getaway or method). -----
function shuffled(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]]}return a}
const lowFirst=t=>t.charAt(0).toLowerCase()+t.slice(1);
// n targets: usually all ordinary, and about a third of the time one of them is rich.
function withRich(L,n){const poor=L.filter(v=>!v.rich),rich=L.filter(v=>v.rich);
 const out=shuffled(poor).slice(0,rich.length&&ch(.35)?n-1:n);if(out.length<n&&rich.length&&out.length<poor.length+1&&(out.length<Math.min(n,poor.length)||ch(.35)))out.splice(ri(0,out.length),0,pick(rich));return out}
function crimeTargets(id){const L=CRIME_VICTIMS[id];return L?withRich(L,6):null}
function wealthWord(t){const a=(t[0]+t[1])/2;return a<=0?"":a<60?"Broke":a<1500?"Modest":a<10000?"Comfortable":a<60000?"Well-off":"Rich"}
function victimLine(v){const w=v.take[1]?wealthWord(v.take):"",x=[w,v.fight?"might fight back":"",(v.c||0)>=.1?"tight security":""].filter(Boolean);
 return cap(v.n)+(x.length?` (${x.join(", ")})`:"")}
const hasTargets=id=>!!CRIME_FORMS[id];
// Stolen cars: mostly everyday cars, now and then a luxury or sports car. A fence pays 15-30% of what it's worth.
function carTargets(){const Y=new Date().getFullYear(),L=shuffled(CAR_LOW).slice(0,ch(.35)?4:5).map(x=>[x,0]);if(L.length<5)L.splice(ri(0,L.length),0,[pick(ch(.6)?CAR_HIGH:CAR_SPORT),1]);
 return L.map(([x,r])=>{const yr=Y-ri(0,15),val=Math.round(x[1]*Math.max(.25,1-(Y-yr)*.06));
  return{n:`a ${yr} ${x[0]}`,label:`${yr} ${x[0]}`,take:[Math.round(val*.15),Math.round(val*.3)],c:x[1]>=1000000?.25:x[1]>=150000?.14:x[1]>=60000?.08:0,rich:r||undefined,
   car:{name:`${yr} ${x[0]}`,value:val,tier:x[2]||0,body:x[3]||"Car",age:Y-yr}}})}
// ----- Stolen cars: a successful car theft parks the car in your vehicles, marked as stolen. Drive it (police may pull you over) or sell it to a chop shop. -----
const isStolen=k=>!!(k&&k.stolen);
const fenceValue=k=>Math.round(k.value*.25);
function keepStolenCar(v,verb){const c=C(),K=v.car;add("mood",ri(1,4));
 if(allCars().length>=6){const t=Math.round(K.value*(.15+rnd()*.1));c.money+=t;return R(`You managed to ${verb}, but you had nowhere to park it, so you sold it to a chop shop for ${money(t)}.`)}
 const car={id:"x",name:K.name,mood:K.tier>=2?8:K.tier?5:3,value:K.value,cond:ri(40,90),tier:K.tier,body:K.body,yrs0:K.age,bought:c.age,loan:0,pay:0,stolen:true,miles:initialCarMiles(K.age,"low",0,K.body)};
 if(c.car){(c.cars||(c.cars=[])).push(car);return R(`You managed to ${verb} and parked it in your garage. It's marked as stolen in your vehicles: drive it at your own risk, or sell it to a chop shop.`)}
 c.car=car;return R(`You managed to ${verb}. It's your daily driver now, but it's stolen: the police could pull you over. You can also sell it to a chop shop.`)}
// The police find a stolen car: it's taken back and you're arrested for car theft.
// Yearly random event, only for people who own a car but have no driver's license: the police pull you over.
const NOLIC="driving without a license";
function noLicenseEvent(){const c=C(),k=c.car||(c.cars||[]).find(k=>!k.stored);if(!k||c.license||c.prison||c.age<14||S.pending)return false;
 if(!ch(c.car?.12:.04))return false;const nm=carInfo(k).name;
 S.pending={kind:"nolicense",title:"Pulled Over",cat:"Driving",tone:"no",text:(c.car?`Flashing lights fill your mirror while you're driving your ${nm}. The officer walks up and asks for your driver's license. You don't have one.`:`A patrol car pulls you over while you're driving the ${nm} from your garage. The officer asks for your driver's license. You don't have one.`)+(priors(NOLIC)?` The officer runs your name and finds ${priorWord(NOLIC)}.`:""),
  rows:[["Car",nm],["License","None"],["Priors for this",priors(NOLIC)?String(priors(NOLIC)):"None"],["Criminal record",c.record?String(c.record):"Clean"]],
  choices:[{i:0,text:"Admit you have no license",ok:true},{i:1,text:"Talk your way out of it",ok:true},{i:2,text:"Drive off",ok:true}]};return true}
function resolveNoLicense(p,i){const c=C(),k=c.car||(c.cars||[]).find(k=>!k.stored),nm=k?carInfo(k).name:"car";
 const arrested=(crime,years,text)=>{c.record++;add("mood",-6);add("stress",12);startTrial(crime,years,text)};
 const pn=priors(NOLIC);
 // Tickets get more expensive with every prior; from the third prior on, you're arrested every time.
 if(i===0){if(pn<3&&ch(.85-.12*pn)){const f=Math.round(px(ri(150,600))*(1+.6*pn));c.money-=f;add("mood",-3);addPrior(NOLIC,"fine");write(`You told the officer the truth. You got a ${money(f)} ticket for driving without a license${pn?` (more than usual because of your ${priorWord(NOLIC)})`:""} and a stern warning to stay off the road.`);return}
  return arrested("driving without a license",[0,1],`You admitted you had no license, but the officer arrested you anyway for driving your ${nm} without one.`)}
 if(i===1){if(ch(Math.max(.05,.2+c.st.charm/250-.08*pn))){add("stress",4);write("You talked fast and the officer let you go with a warning. You got lucky.");return}
  return arrested("driving without a license",[0,2],`The officer didn't buy your story, ran your name and found you have no license. You were arrested for driving without one and giving false information.`)}
 if(ch(Math.max(.1,.3-.05*pn))){add("stress",10);add("mood",-2);write(`You floored it and lost the patrol car. You're not sure the police won't come looking for you.`);return}
 arrested("evading police while unlicensed",[1,3],`You sped off in your ${nm}, but the patrol car caught up with you quickly. You were arrested for fleeing the police and driving without a license.`)}
function stolenCarCaught(k,text){const c=C(),nm=carInfo(k).name;if(c.car===k)dropCar();else if(c.cars)c.cars=c.cars.filter(x=>x!==k);
 c.caught++;c.record++;add("mood",-ri(5,10));add("stress",15);const K=CRIMES.find(x=>x.id==="cartheft");startTrial(K.charge,K.years,text.replace("%",nm));return text.replace("%",nm)}
// Selling a stolen car: a chop shop pays about a quarter of what it's worth, and now and then the buyer is an undercover cop.
function sellStolen(k){const c=C(),nm=carInfo(k).name;
 return act(0,()=>{if(ch(.1))return R(stolenCarCaught(k,"The chop shop buyer for your stolen % was an undercover cop. You were arrested."));
  const t=Math.round(fenceValue(k)*(.85+rnd()*.3));c.money+=t;if(c.car===k)dropCar();else c.cars=c.cars.filter(x=>x!==k);add("mood",ri(1,3));
  return R(`A chop shop paid you ${money(t)} cash for the stolen ${nm}. No questions asked.`)})}
function shopTargets(){return withRich(SHOP_ITEMS,6).map(x=>({n:lowFirst(x.n),label:`${x.n} (${money(x.p)})`,take:[x.p,x.p],c:x.c||(x.p>=200?.05:0),rich:x.rich}))}
function bankTargets(){const names=shuffled(BANK_NAMES);return withRich(CRIME_VICTIMS.bank,4).map((v,i)=>{const l=v.fmt.replace("%",names[i]);return{...v,n:lowFirst(l),label:l+(v.rich?" (huge vault)":"")}})}
// The popup for one crime: { id, title, art, intro, label, btn, T:[targets], extra:[{key,label,opts}] }. Murder lists real people plus a few strangers.
function crimeForm(id){const K=CRIMES.find(x=>x.id===id),F=CRIME_FORMS[id];if(!K||!F)return null;
 let T;if(id==="murder")T=murderGroups().flatMap(([g,L])=>L.map(p=>p.stranger?{id:p.id,label:`${p.stranger.first} ${p.stranger.last} (${p.stranger.n.replace(/^(a|an) /,"")})`}:{id:p.id,label:`${p.first} ${p.last} (${p.rel==="tenant"?"Tenant":relLabel(p)})`}));
 else if(id==="shoplift")T=shopTargets();else if(id==="cartheft")T=carTargets();else if(id==="bank")T=bankTargets();
 else T=crimeTargets(id).map(v=>({...v,label:victimLine(v)}));
 return{id,title:K.name,art:CRIME_ART[id],intro:F.intro,label:F.label,btn:F.btn,T,extra:(F.extra||[]).map(([k,l])=>({key:k,label:l,opts:CRIME_OPTS[k].map(o=>o.n)}))}}
// Commits the crime from the popup: ti is the target, ex the extra picks ({weapon:2,...}).
function crimeCommit(f,ti,ex){ex=ex||{};const t=f.T[ti];if(!t)return R("Pick a target.",false);const o={c:0,m:1,kill:.8,how:null};
 for(const x of f.extra){const v=CRIME_OPTS[x.key][ex[x.key]|0];o.c+=v.c||0;if(v.m)o.m*=v.m;if(v.kill)o.kill=v.kill;if(v.t)o.how=v.t}
 return act(20,()=>{addHeat(f.id==="murder"?40:15);return f.id==="murder"?murder(t.id,o):crime(f.id,t,o)})}
// ----- Murder: pick who. Family, your partner, friends, coworkers, classmates, tenants or a stranger. -----
const MURDER_REL={mother:.68,father:.68,sibling:.66,partner:.7,spouse:.72,child:.7,friend:.58,boss:.6,coworker:.56,classmate:.55,teacher:.58,tenant:.55};
function strangers(){const c=C();if(!S.mstr||S.mstr.age!==c.age||S.mstr.who!==c.first+c.last)S.mstr={age:c.age,who:c.first+c.last,list:shuffled(STRANGERS.filter(x=>!x.rich)).slice(0,ch(.35)?2:3).concat(ch(.35)?[pick(STRANGERS.filter(x=>x.rich))]:[]).map(x=>({...x,first:fname(ch(.5)?"male":"female"),last:lname()}))};return S.mstr.list}
function murderGroups(){const c=C(),A=alive().filter(p=>p.rel!=="pet"),G=[];
 const fam=A.filter(p=>["mother","father","sibling","child"].includes(p.rel)),pt=A.filter(p=>isRomantic(p.rel)),fr=A.filter(p=>p.rel==="friend");
 if(fam.length)G.push(["Family",fam]);if(pt.length)G.push(["Partner",pt]);if(fr.length)G.push(["Friends",fr]);
 const team=c.job?teamOf():[];if(team.length)G.push(["Work",team]);
 const sp=(inSchool()||inCollege())?schoolPeople():{mates:[],staff:[]},sch=[...sp.mates,...sp.staff];if(sch.length)G.push(["School",sch]);
 const tn=(c.props||[]).map(q=>q.tn).filter(Boolean);if(tn.length)G.push(["Tenants",tn]);
 G.push(["Strangers",strangers().map((s,i)=>({id:"s"+i,stranger:s})).filter(x=>!x.stranger.dead)]);return G}
function victimDies(p){const c=C();p.alive=false;p.cause="murdered";
 if(c.job&&c.job.team){const k=c.job.team.indexOf(p);if(k>=0)c.job.team.splice(k,1)}
 for(const L of[c.ed.mates,c.ed.staff]){if(L){const k=L.indexOf(p);if(k>=0)L.splice(k,1)}}
 for(const q of c.props||[])if(q.tn===p){delete q.tn;delete q.tenant;q.rented=false}
 if(p.rel==="mother"||p.rel==="father"){const notes=[];inherit(p,notes);notes.forEach(n=>write(n))}}
function murder(id,o){o=o||{kill:.8};const c=C();if(!c.alive)return R("You're no longer with us.",false);if(c.age<16)return R("You're too young for that.",false);
 let p=null,s=null;if(/^s\d+$/.test(id)){s=(S.mstr&&S.mstr.list||[])[+id.slice(1)];if(!s||s.dead)return R("Pick someone.",false)}
 else{p=person(id);if(!p||!p.alive||p.rel==="pet")return R("Pick someone.",false)}
 const who=p?(p.rel==="tenant"?`your tenant ${p.first} ${p.last}`:`your ${relLabel(p).toLowerCase()} ${p.first}`):`${s.n} named ${s.first} ${s.last}`;
 let pc=(p?MURDER_REL[p.rel]||.58:.45)+(o.c||0)-(c.st.smarts-50)/400+.04*c.record;pc=Math.min(.9,Math.max(.15,pc));
 add("karma",-40);add("mood",-ri(10,20));add("stress",20);c.mem=c.mem||{};c.mem.killer=true;
 if(s&&s.fight&&ch(s.fight*Math.max(.3,1-martialBest()*.1))&&!ch(pc)){const n=ri(1,3);add("health",-Math.min(9*n,Math.max(0,c.st.health-5)));S.hits=n;
  return R(`You went after ${who}, but they fought back and hit you ${["once","twice","three times"][n-1]}. You ran off before anyone saw your face.`)}
 const did=o.how?o.how.replace("%",who):"attacked "+who;
 if(ch(pc)){c.caught++;c.record++;const killed=ch(o.kill*.75);if(killed){if(p)victimDies(p)}else if(p){p.close=0}if(s)s.dead=true;
  const t=killed?`You ${did}. They died, and the police arrested you soon after.`:`You ${did}, but they survived and told the police it was you.`;
  startTrial(killed?"murder":"attempted murder",killed?[15,40]:[5,15],t);return R(t)}
 if(!ch(o.kill)){if(p){p.close=Math.min(p.close,10);return R(`You ${did}, but they survived. They don't know it was you, but something about you scares them now.`)}
  s.dead=true;return R(`You ${did}, but they survived and you slipped away.`)}
 if(p)victimDies(p);let loot="";if(s){s.dead=true;const tk=ri(s.take[0],s.take[1]);if(tk>0){c.money+=tk;loot=` You took ${money(tk)} off them.`}}
 return R(`You ${did}. They're dead.${loot} Nobody has connected it to you. Yet.`)}
function murderAct(id,o){return act(20,()=>murder(id,o))}
// Every arrest from age 13 goes to court. You choose: plead guilty for a sure, lighter deal, or fight it with a public defender, a cheap lawyer or an expensive one.
// The crime's severity sets the sentence range; a better defense moves you toward the bottom of it (never below), repeat offenders get longer.
const TRIAL_DEF=[{name:"Public defender",chance:.12,pos:[.45,1]},{name:"Cheap lawyer",chance:.3,pos:[.25,.8]},{name:"Expensive lawyer",chance:.55,pos:[0,.45]}];
const PLEA_POS=[.15,.3];
function crimeSeverity(years){const h=years[1];return h<=0?"petty offense":h<=1?"misdemeanor":h<=8?"felony":h<=20?"serious felony":"violent felony"}
function lawyerFees(years,juv){const m=Math.max(0,C().money),h=years?years[1]:5;
 if(juv||h<=0)return[0,px(h<=0?400:1500),px(h<=0?2500:6000)];if(h<=1)return[0,px(1500),px(8000)];
 return[0,Math.min(25000,Math.max(3000,tr(m*.02))),Math.min(1000000,Math.max(25000,tr(m*.1)))]}
const fineRange=()=>[px(200),px(1500)];
// Repeat offenders: each prior conviction adds 15% (up to double), but never past half again the crime's maximum.
const repeatMult=()=>1+Math.min(1,.15*Math.max(0,C().record-1));
// ----- Criminal history: every conviction or ticket is filed under its offense (c.hist). The court looks at your priors for the SAME offense and gets tougher. -----
const offKey=n=>String(n||"").toLowerCase().replace(/^(a|an|the)\s+/,"").trim();
const priors=o=>{const e=(C().hist||{})[offKey(o)];return e?e.n:0};
function addPrior(o,how){const c=C(),k=offKey(o);if(!k)return;c.hist=c.hist||{};const e=c.hist[k]||(c.hist[k]={n:0,fines:0,jail:0,last:c.age});e.n++;e.last=c.age;if(how==="jail")e.jail++;else e.fines++}
// Each prior for the same offense adds 25% to the sentence or fine (up to +150%).
const priorMult=list=>1+Math.min(1.5,.25*Math.max(0,...list.map(priors)));
const priorWord=(o,n=priors(o))=>`${n} prior${n===1?"":"s"} for ${offKey(o)}`;
function sentenceAt(years,pos,pm=1){const[lo,hi]=years;if(hi>=40&&pos>=.95)return 60;const base=lo+(hi-lo)*pos,y=Math.round(Math.min(hi*(hi<=4?1.25:hi<=8?1.4:1.5),base*repeatMult()*pm));return Math.max(lo,y)}
const yrs=y=>y>=60?"life in prison":`${y} year${y===1?"":"s"}`;
// ----- Justice: every arrest from age 13 goes police → lawyer → plea → verdict. -----
// Severity index: 0 petty, 1 misdemeanor, 2 felony, 3 serious felony, 4 violent felony.
const SEV_IX=y=>{const h=y[1];return h<=0?0:h<=1?1:h<=8?2:h<=20?3:4};
function caseFace(k){const fr=fineRange();return k.fine?`a fine of up to ${money(fr[1])}`:k.juv?`up to ${yrs(k.years[1])} in juvenile detention`:k.years[1]>=40?`${k.years[0]} years to life in prison`:`${k.years[0]} to ${yrs(k.years[1])} in prison`}
function chargeList(k){const L=k.charges;return L.length<2?L[0]:L.slice(0,-1).join(", ")+" and "+L[L.length-1]}
const bribeCost=k=>px([300,2000,12000,60000,250000][SEV_IX(k.years)]);
function startTrial(crimeName,years,text,o){o=o||{};const c=C();
 if(c.prison){c.prison.behave=Math.max(0,c.prison.behave-10);write("The guards wrote you up for it. No new trial: you're already inside.");return}
 if(c.fugitive){const y=recapture(ri(0,1));write(`The police caught you while you were on the run. You're back in prison for ${y} year${y===1?"":"s"}.`);return}
 years=years.map(y=>y>0?Math.max(1,Math.round(y*CI().pun)):0);logCrime(crimeName);
 let juv=c.age<18,adult="";if(juv&&years[1]>=12&&c.age>=16){juv=false;adult=" Because of how serious it is, you'll be tried as an adult."}
 if(juv)years=years[1]<=0?[0,0]:[0,Math.min(3,Math.ceil(years[1]/3))];
 const pr=priors(crimeName);if(pr){let up="";if(!juv&&years[1]<=0&&pr>=3){years=pr>=6?[1,2]:[0,1];up=" Prosecutors are pushing for jail time this time."}adult+=`\n\nYour record shows ${priorWord(crimeName,pr)}.${up}`}
 if(years[1]>0)actorArrestFallout(false);
 S.case={crime:crimeName,charges:[crimeName],years,juv,fine:years[1]<=0,adult,text,pat:ri(25,90)};arrestPrompt()}
// The police scene: go quietly, bribe, mouth off or run. The last three can add charges.
function arrestPrompt(){const k=S.case,c=C(),sv=SEV_IX(k.years),n=[2,3,ri(4,8),ri(9,16),ri(14,24)][sv],b=bribeCost(k);
 const scene=sv===0?"A security guard held you until the police arrived.":sv===1?"A patrol car pulled up with its lights flashing.":sv===2?`${n} officers surrounded you.`:sv===3?`${n} officers and ${ri(2,4)} detectives showed up.`:`${n} officers, ${ri(3,8)} detectives and the police chief are all on the scene.`;
 S.pending={kind:"arrest",cat:"Justice",title:"Police",tone:"no",text:`${k.text}${k.adult}\n\n${scene} What do you do?`,rows:[["Charge",cap(k.crime)]],meters:[["Patience",k.pat]],
  choices:[{i:0,text:"Go quietly",ok:true},{i:1,text:`Offer a bribe (${money(b)})`,ok:c.money>=b},{i:2,text:"Mouth off",ok:true},{i:3,text:"Make a run for it",ok:true}]}}
function addCharge(name,lo,hi){const k=S.case;k.charges.push(name);if(k.fine){if(hi>0){k.fine=false;k.years=[lo,hi]}}else k.years=[k.years[0]+lo,k.years[1]+hi];if(k.juv&&!k.fine)k.years=[0,Math.min(5,k.years[1])]}
function resolveArrest(p,i){const k=S.case,c=C();if(!k)return;const sv=SEV_IX(k.years);
 if(i===0){write("You put your hands up and went quietly.");return lawyerPrompt()}
 if(i===1){const b=bribeCost(k);if(c.money<b)return lawyerPrompt();
  if(ch([.6,.45,.3,.15,.06][sv]+(k.pat-50)/300)){c.money-=b;write(`You slipped the officer ${money(b)}. They looked around, pocketed it and let you go.`);crimeResult("Bribed the police");S.case=null;return verdict("Let Go","yes")}
  write(`The officer refused your ${money(b)} and added bribery to your charges.`);addCharge("bribing an officer",1,3);verdict("Add That to the Charges","no");return lawyerPrompt()}
 if(i===2){add("mood",ri(1,4));if(ch(.5)){const n=ri(1,2);add("health",-Math.min(5*n,Math.max(0,c.st.health-5)));S.hits=n;write("You mouthed off and the officers roughed you up.")}else write("You mouthed off. The officers just rolled their eyes.");
  if(ch(.5)){addCharge("resisting arrest",0,1);write("They added resisting arrest to your charges.");verdict("Add That to the Charges","no")}return lawyerPrompt()}
 const pr=Math.max(.08,Math.min(.7,.2+(c.fit-50)/250+(c.st.health-50)/500+[.2,.12,0,-.05,-.08][sv]));
 if(ch(pr)){S.case=null;if(k.fine){write("You ran and lost them in an alley. Nobody came after you over something this small.");crimeResult("Ran off");return verdict("You Got Away!","yes")}
  c.fugitive=true;c.esc={left:Math.max(1,sentenceAt(k.years,.5)),crime:chargeList(k)};write(`You ran and lost them! You're a fugitive now, wanted for ${chargeList(k)}.`);crimeResult("Fled");return verdict("You Got Away!","yes")}
 const n=ri(1,2);add("health",-Math.min(6*n,Math.max(0,c.st.health-5)));S.hits=n;write("You ran, but they tackled you before you made it a block.");addCharge("evading arrest",1,3);verdict("Add That to the Charges","no");return lawyerPrompt()}
// Pick a law firm (cheap or expensive) or take the free public defender. Parents pay for teens who can't.
function lawyerPrompt(){const k=S.case,c=C(),f=lawyerFees(k.years,k.juv),nm=shuffled(LAW_FIRMS);k.firms=[null,nm[0],nm[1]];k.fees=f;
 const pp=k.juv&&parents().length>0,can=i=>!f[i]||c.money>=f[i]||pp;
 S.pending={kind:"lawyer",cat:"Justice",title:"Criminal Charges",tone:"no",text:`You've been charged with ${chargeList(k)}${k.charges.length>1?"":`, a ${crimeSeverity(k.years)}`}, and face ${caseFace(k)}.\n\nWho will defend you in court?`,
  rows:[[k.firms[1],money(f[1])],[k.firms[2],money(f[2])],["Public defender",money(0)]],
  choices:[{i:1,text:k.firms[1],ok:can(1)},{i:2,text:k.firms[2],ok:can(2)},{i:0,text:"Public defender",ok:true}]}}
function resolveLawyer(p,i){const k=S.case,c=C();if(!k)return;const fee=k.fees[i]||0;
 if(fee){if(c.money>=fee){c.money-=fee;write(`You hired ${k.firms[i]} for ${money(fee)}.`)}else if(k.juv&&parents().length){parents().forEach(x=>closer(x.id,-6));write(`Your parents paid ${money(fee)} to hire ${k.firms[i]}.`)}else i=0}
 if(!i)write("The court assigned you a public defender.");k.law=i;pleaPrompt()}
function pleaPrompt(){const k=S.case;
 S.pending={kind:"plea",cat:"Justice",title:"Your Plea",tone:"no",text:`The judge asks how you plead to ${chargeList(k)}. Pleading guilty usually gets a lighter sentence than losing at trial.`,rows:[[k.fine?"Possible fine":"Possible sentence",cap(caseFace(k))]],
  choices:[{i:0,text:"Guilty",ok:true},{i:1,text:"Not guilty",ok:true},{i:2,text:"No contest",ok:true}]}}
// Guilty: a sure, light sentence. No contest: a little heavier. Not guilty: a trial, where your lawyer's skill decides, but losing costs more.
function resolvePlea(p,i){const k=S.case,c=C();if(!k)return;S.case=null;const L=k.law||0,D=TRIAL_DEF[L],[lo,hi]=k.years,fr=fineRange(),cr=chargeList(k);let pos;
 if(i===1){write(`You pleaded not guilty to ${cr}, and the case went to trial.`);
  const sevHit=hi<=0?-.05:hi<=1?0:hi<=8?.04:hi<=20?.1:.16,chance=D.chance-sevHit+(c.st.smarts-50)/400+(c.st.charm-50)/600+(c.karma-50)/600-.05*Math.min(4,c.record-1)-.04*(k.charges.length-1);
  if(ch(Math.max(.03,chance))){write(L===2?"Your lawyers tore the prosecution apart. Not guilty!":L===1?"Your lawyer found holes in the case. The jury found you not guilty.":"Against the odds, the jury found you not guilty!");add("mood",10);c.record=Math.max(0,c.record-1);crimeResult("Not guilty");return verdict("Not Guilty!","yes")}
  pos=Math.min(1,D.pos[0]+rnd()*(D.pos[1]-D.pos[0])+.05);write("The jury found you guilty.")}
 else{pos=Math.max(0,(i===0?PLEA_POS[0]+rnd()*(PLEA_POS[1]-PLEA_POS[0]):.25+rnd()*.2)-.05*L);write(i===0?`You pleaded guilty to ${cr}.`:`You pleaded no contest to ${cr}.`)}
 const pm=priorMult(k.charges),np=Math.max(0,...k.charges.map(priors)),npRow=np?[["Priors for this offense",String(np)]]:[],conv=h=>k.charges.forEach(x=>addPrior(x,h));
 if(k.fine){const amt=Math.round((fr[0]+(fr[1]-fr[0])*pos)*repeatMult()*pm);c.money-=amt;conv("fine");crimeResult("Fined "+money(amt));write(`You were fined ${money(amt)}.`);return verdict("Guilty","no",[["Fine",money(amt)],...npRow])}
 const y=k.juv?Math.round(hi*pos):sentenceAt(k.years,pos,pm);
 if(y<=0){conv("fine");crimeResult("Probation");write("You got probation and community service.");return verdict("Guilty: Probation","",[["Sentence","Probation"],...npRow])}
 conv("jail");const P=sendToPrison(y,cr);crimeResult(k.juv?`${yrs(y)} juvenile detention`:yrs(y));
 verdict("Guilty","no",[["Sentence",y>=60?"Life":`${y} year${y>1?"s":""}`],["Prison",P.name],["Security",cap(P.sec)],...npRow])}
function verdict(title,tone,rows,kicker,art){S.verdict={title,tone,rows,kicker,art:art||(tone==="no"&&rows?"handcuffs":tone==="yes"?"gavel":"handcuffs")}}

function resolveTrial(p,i){const c=C();if(!p.v2)i=i+1;const[lo,hi]=p.years,fr=fineRange();
 if(i===0){write(`You took the plea deal and pleaded guilty to ${p.crime}.`);
  if(p.fine){c.money-=p.plea;crimeResult("Fined "+money(p.plea));write(`You paid a ${money(p.plea)} fine.`);return verdict("Plea Deal","")}
  if(p.juv||p.plea<=0){crimeResult("Probation");write("You got probation and community service.");return verdict("Plea Deal","")}
  crimeResult(yrs(p.plea));write(`You were sentenced to ${yrs(p.plea)}.`);verdict("Plea Deal","no");return sendToPrison(p.plea,p.crime)}
 const k=i-1,D=TRIAL_DEF[k]||TRIAL_DEF[0];let fee=(p.fees||lawyerFees(p.years))[k]||0;
 if(fee){if(c.money>=fee){c.money-=fee;write(`You hired ${k===2?"an":"a"} ${D.name.toLowerCase()} for ${money(fee)}.`)}
  else if(p.juv&&parents().length){parents().forEach(x=>closer(x.id,-6));write(`Your parents paid ${money(fee)} for ${k===2?"an":"a"} ${D.name.toLowerCase()}.`)}
  else return resolveTrial({...p,v2:true},1)}
 else write("You were assigned a public defender.");
 // Bigger crimes are harder to get dismissed.
 const sevHit=hi<=0?-.05:hi<=1?0:hi<=8?.04:hi<=20?.1:.16;
 const chance=D.chance-sevHit+(c.st.smarts-50)/400+(c.st.charm-50)/600+(c.karma-50)/600-.05*Math.min(4,c.record-1);
 if(ch(Math.max(.03,chance))){write(k===2?"Your lawyer tore the prosecution apart. The charges were dismissed!":k===1?"Your lawyer found a hole in the case. The charges were dropped.":"Against the odds, the jury found you not guilty!");add("mood",10);c.record=Math.max(0,c.record-1);crimeResult("Charges dismissed");return verdict(k===0?"Not Guilty!":"Charges Dismissed!","yes")}
 const pos=D.pos[0]+rnd()*(D.pos[1]-D.pos[0]);
 if(p.fine){const amt=Math.round((fr[0]+(fr[1]-fr[0])*pos)*repeatMult());c.money-=amt;crimeResult("Fined "+money(amt));write(`You were found guilty and fined ${money(amt)}.`);return verdict("Guilty","no")}
 const y=p.juv?Math.round(hi*pos):sentenceAt(p.years,pos);
 if(y<=0){crimeResult("Probation");write(`You were found guilty but got probation${k>0?" thanks to your lawyer":""}.`);return verdict("Guilty: Probation","")}
 write(`${k===0?"The jury found you guilty.":"You were found guilty. Your lawyer argued for the lightest sentence they could."} You were sentenced to ${p.juv?`${yrs(y)} in juvenile detention`:yrs(y)}.`);crimeResult(p.juv?`${yrs(y)} juvenile detention`:yrs(y));verdict("Guilty","no");sendToPrison(y,p.juv?"juvenile "+p.crime:p.crime)}
// ----- Prison life: the Activities tab becomes the prison menu while you're locked up. -----
const SEC_WORD={juvenile:"Juvenile",minimum:"Minimum",medium:"Medium",maximum:"Maximum"};
function prisonOf(){const pr=C().prison;if(!pr)return null;if(pr.respect==null)pr.respect=20;if(!pr.sec)pr.sec=pr.total<=2?"minimum":pr.total<=10?"medium":"maximum";if(!pr.name)pr.name=`${pick(PRISON_PLACES)} ${PRISON_KINDS[pr.sec]}`;return pr}
// The inmates in your block: a nickname, how tough they are, and how they feel about you.
// Inmates have real names plus a yard nickname: First "Nick" Last.
function newInmate(id,nick){return{id,nick,first:fname("male"),last:lname(),age:ri(19,64),close:ri(0,15),tough:ri(10,95),gang:ch(.4)?ri(0,PRISON_GANGS.length-1):null}}
function inmates(){const pr=prisonOf();if(!pr)return[];if(!pr.inmates){const nk=shuffled(INMATE_NICKS);pr.inmates=nk.slice(0,10).map((n,i)=>newInmate("i"+i,n))}
 pr.inmates.forEach(m=>{if(!m.last)m.last=lname()});return pr.inmates}
const andList=L=>L.length<2?(L[0]||""):L.slice(0,-1).join(", ")+" and "+L[L.length-1];
const inmateName=m=>`${m.first} "${m.nick}" ${m.last}`;
// A new arrival takes the bunk of an inmate who died or was moved; ids keep counting up.
function replaceInmate(pr,m){const used=pr.inmates.map(x=>x.nick),nk=INMATE_NICKS.filter(n=>!used.includes(n)),n=pr.nid=(pr.nid||10)+1;
 const k=pr.inmates.indexOf(m);if(k>=0)pr.inmates[k]=newInmate("i"+n,nk.length?pick(nk):"New Guy");if(pr.foe===m.id)pr.foe=null}
const inmateOf=id=>inmates().find(m=>m.id===id);
function appeal(){const c=C(),pr=prisonOf(),L=yrLimit("appeal",1,"appealed your sentence");if(L)return L;const fee=px(pr.sec==="maximum"?20000:5000);
 if(c.money<fee)return R(`An appeal lawyer wants ${money(fee)}. You can't afford one.`,false);c.money-=fee;
 const p=.12+(c.st.smarts-50)/400+(pr.behave-50)/400;
 if(ch(p*.25)){c.prison=null;c.home={type:canGoHome()||c.age<18?"parents":"homeless",value:0,mortgage:0,pay:0};crimeResult("Overturned on appeal");return R(`You paid ${money(fee)} for an appeal lawyer, and the court overturned your conviction! You walked out a free person.`,true,null,{title:"Conviction Overturned!",tone:"yes"})}
 if(ch(p)){const cut=Math.max(1,Math.round(pr.left*(.25+rnd()*.35)));pr.left=Math.max(1,pr.left-cut);pr.total-=cut;return R(`You paid ${money(fee)} for an appeal lawyer. The judge cut ${cut} year${cut>1?"s":""} off your sentence.`,true,null,{title:"Appeal Granted",tone:"yes"})}
 return R(`You paid ${money(fee)} for an appeal lawyer, but the court rejected your appeal.`,true,null,{title:"Appeal Denied",tone:"no"})}
function bribeGuards(){const c=C(),pr=prisonOf(),L=yrLimit("pbribe",1,"tried to bribe a guard");if(L)return L;const cost=px({juvenile:3000,minimum:8000,medium:30000,maximum:120000}[pr.sec]);
 if(c.money<cost)return R(`A guard hinted it would take ${money(cost)}. You don't have it.`,false);
 if(ch({juvenile:.3,minimum:.35,medium:.2,maximum:.08}[pr.sec])){c.money-=cost;c.prison=null;c.home={type:canGoHome()||c.age<18?"parents":"homeless",value:0,mortgage:0,pay:0};crimeResult("Bribed out");return R(`You paid a guard ${money(cost)}. Your paperwork got "lost" and you walked out the front gate.`,true,null,{title:"You're Out!",tone:"yes"})}
 c.money-=Math.round(cost/2);pr.behave=clamp(pr.behave-20);const extra=ch(.5)?1:0;if(extra){pr.left++;pr.total++}
 return R(`The guard took ${money(Math.round(cost/2))} and reported you anyway.${extra?" A year was added to your sentence.":""}`,true,null,{title:"Busted",tone:"no"})}
function prisonLetter(id){const c=C(),p=person(id);if(!p||!p.alive)return R("Pick someone.",false);{const L=yrLimit("letter",3,"written letters");if(L)return L}
 closer(id,ri(4,10));const back=ch(.3+p.close/200);add("mood",back?ri(3,6):1);return R(`You wrote a letter to your ${relLabel(p).toLowerCase()} ${p.first}.${back?` ${p.first} wrote back!`:" You never heard back."}`)}
function prisonJob(k){const pr=prisonOf(),J=PRISON_JOBS[+k];if(!J)return R("Pick a job.",false);if(pr.job===+k)return R(`You already work in the ${J.n.toLowerCase()}.`,false);
 if(pr.behave<25)return R("The warden won't give you a job until your behavior improves.",false);pr.job=+k;pr.behave=clamp(pr.behave+3);return R(`You got a prison job: ${J.n.toLowerCase()}. It pays ${money(J.pay)} a year.`)}
function quitPrisonJob(){const pr=prisonOf();if(pr.job==null)return R("You don't have a prison job.",false);const J=PRISON_JOBS[pr.job];pr.job=null;return R(`You quit your job in the ${J.n.toLowerCase()}.`)}
function joinGang(k){const pr=prisonOf(),G=PRISON_GANGS[+k];if(!G)return R("Pick a gang.",false);if(pr.gang===+k)return R(`You're already in ${G.n}.`,false);
 if(pr.respect<G.need)return R(`${G.n} laughed you off. You need more respect in the yard first.`,false);
 if(pr.gang!=null){const O=PRISON_GANGS[pr.gang];pr.respect=clamp(pr.respect-10);write(`You left ${O.n}. They won't forget it.`)}
 pr.gang=+k;pr.respect=clamp(pr.respect+10);pr.behave=clamp(pr.behave-10);return R(`You joined ${G.n}. Nobody in the yard will mess with you as easily now.`)}
function leaveGang(){const pr=prisonOf();if(pr.gang==null)return R("You're not in a gang.",false);const G=PRISON_GANGS[pr.gang];pr.gang=null;pr.respect=clamp(pr.respect-10);pr.behave=clamp(pr.behave+5);
 if(ch(.4)){const n=ri(1,3);add("health",-Math.min(7*n,Math.max(0,C().st.health-5)));S.hits=n;return R(`You walked away from ${G.n}. They jumped you in the shower on your way out.`)}return R(`You walked away from ${G.n}.`)}
// The yard: talk to inmates, make friends or enemies, or start a fight.
function inmateAct(id,a){const c=C(),pr=prisonOf(),m=inmateOf(id);if(!m)return R("Pick someone.",false);const nm=m.nick;
 if(a==="talk"){m.close=clamp(m.close+ri(3,8));pr.respect=clamp(pr.respect+1);return R(pick([`You and ${nm} talked about life on the outside.`,`${nm} told you how they ended up in here.`,`You traded stories with ${nm} at lunch.`]))}
 if(a==="compliment"){m.close=clamp(m.close+ri(2,6));return R(`You told ${nm} their tattoos look sharp.`)}
 if(a==="favor"){if(m.close<30)return R(`${nm} doesn't know you well enough to help.`,false);const g=ri(1,3);add("mood",g+2);m.close=clamp(m.close-5);return R(pick([`${nm} snuck you an extra dessert from the kitchen.`,`${nm} got you a contraband candy bar.`,`${nm} warned you about a guard who's out to get you.`]))}
 if(a==="insult"){m.close=clamp(m.close-ri(8,15));if(m.tough>c.fit&&ch(.45)){const n=ri(1,3);add("health",-Math.min(7*n,Math.max(0,c.st.health-5)));S.hits=n;pr.respect=clamp(pr.respect-3);return R(`You insulted ${nm}. They hit you ${["once","twice","three times"][n-1]} before the guards broke it up.`)}
  pr.respect=clamp(pr.respect+3);return R(`You insulted ${nm} in front of the whole yard. They backed down.`)}
 if(a==="attack"){pr.behave=clamp(pr.behave-20);pr.foe=id;startFight("inmate");S.fight.foe=nm;return R(`You squared up to ${nm} in the yard.`)}
 return R("Nothing happened.",false)}
// Riot: the mini-game reports how many inmates you got to join before the guards caught you.
// Starting a riot: a prompt for now (the snake mini-game in ui.js is parked until character portraits exist).
// You need 10 inmates to join; if they do, the riot breaks out: people get hurt, sometimes killed, and your sentence goes up.
const RIOT_NEED=10,RIOT_WAYS=[["Rally the yard",0,.15,"You climbed onto a bench in the yard and started shouting about the guards"],["Start a brawl in the cafeteria",2,.3,"You flipped a tray onto the biggest guy in the cafeteria"],["Set a mattress on fire",4,.5,"You lit a mattress and shoved it into the hallway"]];
function riotPrompt(){const pr=prisonOf();if(!pr)return R("You're not in prison.",false);if(yrCount("riot")>=1)return R("You've already tried to start a riot this year. Try again next year.",false);
 const L=inmates(),fans=L.filter(m=>m.close>=40).length;
 S.pending={kind:"riot",title:"Start a Riot",cat:"Prison",tone:"no",text:`You'll need at least ${RIOT_NEED} inmates to join you before the guards lock it down. The more respect you have in the yard, the more will follow you. Bigger chaos pulls in more people, but someone could get killed.`,
  rows:[["Respect",`${pr.respect}/100`],["Friends in the yard",String(fans)],["Gang",pr.gang!=null?PRISON_GANGS[pr.gang].n:"None"]],
  choices:RIOT_WAYS.map((w,k)=>({i:k,text:w[0],ok:true})).concat([{i:3,text:"Never mind",ok:true}])};return R("",true)}
function riotJoin(k){const pr=prisonOf(),L=inmates();return Math.max(0,Math.round(pr.respect/12+L.filter(m=>m.close>=40).length*1.2+(pr.gang!=null?3:0)+RIOT_WAYS[k][1]+ri(-2,5)))}
function resolveRiot(p,k){const c=C(),pr=prisonOf();if(!pr||k>=3){write("You thought better of starting a riot.");return}
 yrBump("riot");const W=RIOT_WAYS[k],n=riotJoin(k),L=inmates();pr.behave=clamp(pr.behave-25);
 if(n<RIOT_NEED){const extra=ch(.5)?1:0;if(extra){pr.left+=1;pr.total+=1}pr.respect=clamp(pr.respect-5);
  write(`${W[3]}, but only ${n} inmate${n===1?"":"s"} joined in. The guards had it shut down in minutes.${extra?" A year was added to your sentence for inciting a riot.":""}`);
  return verdict("Sound the Alarm","no",[["Inmates who joined",`${n}/${RIOT_NEED}`],["Years added",String(extra)]],"Riot","handcuffs")}
 tally("riot"); // The riot breaks out
 const hurt=ri(3,9)+k*2,dead=ch(W[2])?ri(1,k+1):0,guard=ch(.04+k*.04);let you="";
 if(ch(.35+k*.1)){const h=ri(1,3);add("health",-Math.min(7*h,Math.max(0,c.st.health-5)));S.hits=h;you=` You took ${["a hit","two hits","three hits"][h-1]} in the chaos.`}
 const victims=shuffled(L.filter(m=>m.id!==pr.foe)).slice(0,dead);victims.forEach(m=>replaceInmate(pr,m));
 L.forEach(m=>{if(m.close>=20)m.close=clamp(m.close+5)});
 pr.respect=clamp(pr.respect+15+k*3);pr.behave=clamp(pr.behave-20);
 if(ch(.08)){const cn=pr.crime;c.esc={left:pr.left,crime:cn};c.prison=null;c.fugitive=true;c.home={type:c.age<18?"parents":"homeless",value:0,mortgage:0,pay:0};
  write(`${W[3]}, and ${n} inmates joined in. The block exploded. ${hurt} people were hurt${dead?` and ${dead} inmate${dead>1?"s were":" was"} killed`:""}. In the chaos, you slipped over the fence! You're a fugitive now.${you}`);
  return verdict("Riot!","yes",[["Inmates who joined",String(n)],["Injured",String(hurt)],["Killed",String(dead+(guard?1:0))]],"Riot","handcuffs")}
 const extra=ri(1,3)+(dead?ri(1,3):0)+(guard?ri(4,8):0);pr.left+=extra;pr.total+=extra;
 write(`${W[3]}, and ${n} inmates joined in. The riot took over the block for hours. ${hurt} people were hurt${dead?`, and ${andList(victims.map(inmateName))} ${dead>1?"were":"was"} killed`:""}${guard?". A guard died":""}.${you} When it was over, ${extra} year${extra>1?"s were":" was"} added to your sentence for starting it.`);
 verdict("Riot!","no",[["Inmates who joined",String(n)],["Injured",String(hurt)],["Killed",String(dead+(guard?1:0))],["Years added",String(extra)]],"Riot","handcuffs")}
const PRISON_ACTS={
 appeal:{name:"Appeal",sub:"Appeal your sentence",fn:appeal},
 bribe:{name:"Bribe a guard",sub:"Pay your way out",fn:bribeGuards},
 cry:{name:"Cry",sub:"Let it all out · the yard will hear about it",fn:()=>{add("mood",ri(2,5));add("stress",-ri(3,8));const pr=prisonOf(),lost=ri(12,20),before=pr.respect;pr.respect=clamp(pr.respect-lost);inmates().forEach(m=>{if(ch(.5))m.close=clamp(m.close-ri(2,6))});
  return R(pick(["You cried into your pillow after lights out. Your cellmate heard every sob and told the whole yard by breakfast.","You broke down crying in the cafeteria line. Nobody in the yard will let you forget it.","You sobbed in the shower, and someone saw. Now the whole block thinks you're soft."])+` (Respect ${before} → ${pr.respect})`,true,null,{title:"Everyone Saw",tone:"no"})}},
 infirmary:{name:"Infirmary",sub:"See the prison doctor",fn:()=>{{const L=yrLimit("infirm",2,"visited the infirmary");if(L)return L}const g=ri(4,12);add("health",g);return R(pick(["The prison doctor patched you up.","A nurse gave you some pills and sent you back to your cell."]))}},
 meditate:{name:"Meditate",sub:"Meditate in your cell",fn:()=>{add("stress",-ri(6,12));add("mood",ri(1,3));calm(3);return R("You sat cross-legged on your bunk and breathed slowly until the noise faded.")}},
 yard:{name:"Work out",sub:"Work out in the yard",fn:()=>{add("fitness",ri(3,6));add("health",ri(1,3));return R("You did push-ups in the yard until your arms gave out.")}},
 library:{name:"Library",sub:"Visit the prison library",fn:()=>{const c=C();c.learn=Math.min(40,c.learn+2);add("smarts",1);calm(4);return R(pick(["You read a dusty history book cover to cover.","You studied law books in the prison library."]))}},
 behave:{name:"Keep your head down",sub:"Follow every rule",fn:()=>{C().prison.behave=clamp(C().prison.behave+12);add("mood",-1);return R("You kept your head down and followed every rule.")}},
 ged:{name:"Earn a diploma",sub:"Study for your diploma",fn:()=>{const c=C();if(c.ed.diploma)return R("You already have a diploma.",false);if(ch(.3+c.st.smarts/150)){c.ed.diploma=true;tally("ged");c.prison.behave=clamp(c.prison.behave+10);return R("You earned your high school diploma in prison!")}return R("You studied for the diploma exam but failed it.")}},
 fight:{name:"Pick a fight",sub:"With whoever's closest",fn:()=>{const c=C();c.prison.behave=clamp(c.prison.behave-20);startFight("inmate");return R("You squared up to someone in the yard.")}},
 escape:{name:"Escape",sub:"Attempt to escape",fn:()=>{const c=C();{const L=yrLimit("escape",1,"tried to escape");if(L)return L}const tries=c.prison.tries||0;const p=Math.max(.02,.05+c.st.smarts/600+c.fit/600-.02*tries);
  if(ch(p)){const crimeName=c.prison.crime;c.esc={left:c.prison.left,crime:crimeName};c.prison=null;c.fugitive=true;c.home={type:c.age<18?"parents":"homeless",value:0,mortgage:0,pay:0};return R(`You escaped from prison! You're a fugitive now, wanted for ${crimeName}.`)}
  const extra=ri(2,4);c.prison.tries=tries+1;c.prison.left+=extra;c.prison.total+=extra;c.prison.behave=clamp(c.prison.behave-30);return R(`Your escape attempt failed. ${extra} years were added to your sentence.`)}}};
function prisonAct(k){const c=C();if(!c.prison)return R("You're not in prison.",false);const P=PRISON_ACTS[k];if(!P)return R("Can't do that here.",false);
 return act(k==="behave"?0:10,P.fn)}
// Getting caught after an escape: you serve what was left of the old sentence plus extra time for the escape.
function recapture(extra){const c=C(),e=c.esc||{left:0,crime:"escaping prison"};c.fugitive=false;c.esc=null;const y=Math.max(1,e.left)+extra;sendToPrison(y,e.crime+" and escaping prison");return y}
function surrender(){const c=C();if(!c.fugitive)return R("You're not on the run.",false);const y=recapture(ri(1,2));return R(`You turned yourself in. You'll serve the rest of your old sentence plus extra time for escaping: ${y} years in all.`)}

// ----- School & work -----
function studyHard(){if(!inSchool()&&!inCollege())return R("You're not in school.",false);{const L=yrLimit("studyHard",2);if(L)return L}
 return act(15,()=>{C().ed.grades=clamp(C().ed.grades+ri(6,12));C().learn=Math.min(40,C().learn+1);add("stress",4);return R(pick(["You studied hard and aced a test.","You turned in every assignment on time.","You stayed after class for extra help."]))})}
function study(){const c=C(),a=c.age;c.learn=Math.min(40,c.learn+ri(1,2));add("smarts",ri(0,2));const sch=inSchool()||inCollege();if(sch)c.ed.grades=clamp(c.ed.grades+ri(2,6));
 return R(pick(a<7?["You looked through a big picture book and named every animal.","You practiced writing your own name.","You counted all the way to twenty."]:a<13?["You read a whole chapter book by yourself.","You practiced your times tables.","You read about dinosaurs for hours."]:sch?["You hit the books hard.","You studied at the library until closing.","You made flashcards for everything."]:["You took an online course.","You read a thick book on history.","You learned some basics of a new language."]))}
function skipClass(){if(!inSchool()&&!inCollege())return R("You're not in school.",false);
 return act(0,()=>{C().ed.grades=clamp(C().ed.grades-ri(4,8));add("mood",ri(2,4));calm(4);
  if(inSchool()&&ch(.3)){parents().forEach(p=>closer(p.id,-8));return R("You skipped class and the school called your parents.")}
  return R("You skipped class and spent the day goofing off.")})}
function dropOut(){const e=C().ed;if(e.stage==="high"&&C().age<16)return R("You have to be 16 to drop out.",false);
 if(e.stage!=="high"&&e.stage!=="college")return R("There's nothing to drop out of.",false);
 return act(0,()=>{const col=e.stage==="college";e.stage="finished";e.program=null;e.dropped=true;return R(col?"You dropped out of college.":"You dropped out of high school.")})}
function exam(){const c=C();if(c.age<18||c.ed.diploma||inSchool())return R("You can't take the exam right now.",false);if(c.money<px(200))return R(`The exam costs ${money(px(200))}.`,false);
 return act(15,()=>{c.money-=px(200);if(ch(.25+c.st.smarts/120)){c.ed.diploma=true;add("mood",6);return R("You passed the high school equivalency exam!")}add("mood",-4);return R("You failed the high school equivalency exam.")})}
function workHarder(){{const L=yrLimit("harder",2);if(L)return L}if(!C().job)return R("You don't have a job.",false);
 return act(15,()=>{C().job.perf=clamp(C().job.perf+ri(6,12));add("stress",5);return R(pick(["You stayed late and impressed your boss.","You took on an extra project at work.","You were the first one in every morning."]))})}
// Promotions and raises get their own prompt: new title, old and new salary, and the percentage raise.
const NOTICES=[];
function portfolioReport(rev,exp){const c=C(),P=c.props,rented=P.filter(p=>p.tn),bills=exp.reduce((s,x)=>s+x[1],0);
 const cond=Math.round(P.reduce((s,p)=>s+(p.cond??70),0)/P.length),sat=rented.length?Math.round(rented.reduce((s,p)=>s+p.tn.sat,0)/rented.length):0;
 return{kicker:"Property",icon:"home",art:"real_estate_portfolio",title:"Real Estate Portfolio",tone:"",
  body:"The annual report for your real estate portfolio is now available!"+(rented.length?"\n\n"+(sat>=65?"Your tenants are generally pleased with their living conditions.":sat>=40?"Your tenants are mostly content, though some have complaints.":"Your tenants are unhappy with their living conditions."):"\n\nNone of your properties are rented out right now."),
  rows:[["Properties Rented",rented.length+" of "+P.length],["Total Revenue",money(rev)],["Total Expenses",money(bills)],["Net Earnings",money(rev-bills)]],
  meters:[["Property Condition",cond]].concat(rented.length?[["Tenant Satisfaction",sat]]:[])}}
function payModal(kind,j,oldTitle,oldSalary){const pct=Math.round((j.salary/oldSalary-1)*100);
 return kind==="raise"?{kicker:"Raise",art:"cash",title:"Raise approved!",tone:"yes",bars:[],body:`Your title: ${jobTitle(j)}\n\nSalary: ${money(oldSalary)} → ${money(j.salary)} a year\nRaise: +${pct}%`}
 :{kicker:"Promotion",art:"medal",title:"You were promoted!",tone:"yes",bars:[],body:`New title: ${jobTitle(j)}\nPrevious title: ${oldTitle}\nEmployer: ${j.emp||"your company"}\n\nSalary: ${money(oldSalary)} → ${money(j.salary)} a year\nRaise: +${pct}%`}}
function promo(bonus){const j=C().job;if(!j)return R("You don't have a job.",false);if(isMil(j))return milAsk();if(!canPromote(j))return R("You're already at the top here.",false);if(j.asked)return R("You already asked this year.",false);
 return act(0,()=>{j.asked=true;const p=((j.perf>=60?.2+(j.perf-60)/80+j.yal*.05:.04)+(bonus||0))*swing("promo",.6);
  if(ch(p)){const ot=jobTitle(j),os=j.salary;j.level++;j.yal=0;j.salary=tr(j.salary*130/100);add("mood",8);glow(3);return R(`You asked for a promotion and got it! You're now a ${jobTitle(j).toLowerCase()}.`,true,payModal("promo",j,ot,os))}
  j.perf=clamp(j.perf-3);add("mood",-4);return R(`You asked for a promotion. Your boss said "not this year."`)})}
function quit(){const j=C().job;if(!j)return R("You don't have a job.",false);return act(0,()=>{endJob();calm(8);return R(`You quit your job as ${jobTitle(j).toLowerCase()}.`)})}
function retire(){const c=C();if(c.age<55)return R("You can retire at 55.",false);if(c.retired)return R("You're already retired.",false);if(c.biz&&!c.biz.run)return R(c.biz.hired?`You still run ${c.biz.name}. Step down first, then retire.`:c.biz.pub?`You still run ${c.biz.name}. Hand it over or step down first, then retire.`:`You still run ${c.biz.name}. Hand it over or sell it first, then retire.`,false);
 if(c.dir?.proj?.tier)return R(`You're still directing ${c.dir.proj.title}. Finish it or resign first, then retire.`,false);
 return act(0,()=>{const sal=c.job?c.job.salary:0;c.pension=tr(sal*40/100);endJob();c.retired=true;add("mood",10);
  return R(sal>0?`You retired! Your pension pays ${money(c.pension)} a year.`:"You retired. No pension, but plenty of free time.")})}

// ----- People -----
function mkPartner(g){const c=C(),gg=g||(ch(.5)?"male":"female");const lo=c.age<18?Math.max(13,c.age-1):Math.max(18,c.age-6),hi=c.age<18?Math.min(17,c.age+1):c.age+6;
 const p=mkPerson("partner",gg,ri(lo,Math.max(lo,hi)),null,ri(50,75));if(p.age>=18)p.income=ri(1,10)<=2?0:Math.round(ri(18,95)*1000*CI().inc);return p}
function personActions(p){const c=C();if(!p.alive)return[];
 if(p.rel==="pet")return["play","vet"];
 if(c.prison)return p.rel==="friend"?["spend"]:["spend","insult"];
 const l=[];
 if(c.age>=3&&p.age>=10)l.push("ask");
 if(p.grudge)l.push("apologise");l.push("compliment","talk");if(c.age>=18)l.push("doctor","deal");l.push("gift");if(c.age>=18)l.push("givemoney");l.push("insult");if(c.age>=13)l.push("movie");l.push("spend");
 if(p.rel==="partner"&&c.age>=18&&!p.liveIn&&homeInfo().kind!=="parents"&&homeInfo().kind!=="none")l.push("movein");
 if(p.rel==="partner"&&c.age>=CI().marry)l.push("propose");
 if(isRomantic(p.rel)&&c.age>=18&&p.age>=18){l.push("anniversary","counsel","intimacy");if(p.g!==c.g)l.push("birthcontrol");if(p.rel==="spouse")l.push("vows");if(c.age<=50)l.push("baby")}
 if(p.rel==="child"&&c.age>=18&&p.age<18){l.push("parenttime");if(p.age>=6)l.push("allowance");}if(isRomantic(p.rel))l.push("breakup");return l}

// ----- Proposals: needs a ring (or something funny) and a venue; the venue changes how they react -----
const VENUES=[
 {id:"balloon",name:"Hot-air balloon at sunrise",cost:800,mod:.15,yes:"Above the clouds, {n} gasped, cried, and said yes before you finished the question.",no:"{n} loved the view, but not the question. The ride down was very quiet."},
 {id:"beach",name:"The beach at sunset",cost:0,mod:.12,yes:"With the waves rolling in and the sky on fire, {n} said yes through happy tears.",no:"It was a perfect sunset, and {n} still said no. The sunset felt a bit wasted."},
 {id:"fancy",name:"A fancy restaurant",cost:300,mod:.1,yes:"The whole restaurant clapped when {n} said yes. The dessert was on the house.",no:"{n} said no, and the waiter pretended not to hear. The cheesecake arrived anyway."},
 {id:"family",name:"Dinner with their family",cost:0,mod:.04,yes:"{n}'s family cheered, and somebody's grandma immediately started planning the wedding.",no:"{n} said no in front of the entire family. Somebody dropped a fork."},
 {id:"park",name:"A quiet park bench",cost:0,mod:.03,yes:"{n} smiled, wiped away a tear, and said yes. A squirrel watched respectfully.",no:"{n} said they weren't ready. The squirrel looked away."},
 {id:"home",name:"At home, on the couch",cost:0,mod:0,yes:"It wasn't fancy, but {n} said yes anyway and kissed you on the couch.",no:"{n} said no, gently. You both sat there with the TV on, not watching it."},
 {id:"stadium",name:"On the stadium jumbotron",cost:150,mod:-.05,yes:"Thousands of strangers roared as {n} said yes. You will never get away from this clip.",no:"{n} said no. On the jumbotron. In front of 40,000 people. The crowd went \"ooooh\"."},
 {id:"work",name:"At their workplace",cost:0,mod:-.1,yes:"{n}'s coworkers watched awkwardly, but {n} said yes. HR has questions.",no:"{n} was mortified. \"We're at WORK,\" they hissed, and then said no."},
 {id:"drive",name:"A fast-food drive-thru",cost:15,mod:-.12,yes:"{n} laughed so hard they cried, then said yes. The cashier gave you free fries.",no:"{n} stared at you through the drive-thru window. \"You brought me to a drive-thru for THIS?\""},
 {id:"restroom",name:"A public restroom",cost:0,mod:-.45,yes:"Somehow, against all odds, {n} said yes. Neither of you will ever mention where it happened.",no:"{n} left the restroom without a word. You stood there holding the ring next to a hand dryer."},
 {id:"funeral",name:"At a funeral",cost:0,mod:-.5,yes:"Incredibly, {n} said yes. Everyone at the funeral is still talking about it.",no:"{n} gave you a look you will remember on your deathbed. The mourners gasped."}
];
const ONION={onion:true,name:"Onion ring (from the snack bar)"};
function proposalRings(){const c=C(),l=[];c.items.forEach((it,i)=>{if(it.fine||it.fake)l.push({i,name:it.name,fake:!!it.fake,cost:it.cost})});
 return l.length?l:[{...ONION,i:-1}]}
function proposeTo(id,ringI,venueId){const c=C(),p=person(id),V=VENUES.find(v=>v.id===venueId);if(!p||!V)return R("Pick a ring and a place first.",false);if(c.age<CI().marry||p.age<CI().marry)return R(`You must both be ${CI().marry} to marry in ${c.country}.`,false);
 if(V.cost>0&&c.money<V.cost)return R(`You can't afford ${V.name.toLowerCase()} (${money(V.cost)}).`,false);
 const it=ringI>=0?c.items[ringI]:null;if(ringI>=0&&!(it&&(it.fine||it.fake)))return R("Pick a ring first.",false);
 const n=p.first;
 return act(0,()=>{c.money-=V.cost;let rm=0,notes="",bad=false;
  if(!it){rm=-.3;notes=` You presented an onion ring. ${n} stared at it for a long time.`;bad=true}
  else{const ringy=/ring/i.test(it.name);
   if(it.fake){rm=-.08;if(ch(.35)){rm-=.25;bad=true;notes=` ${n} held the ring up to the light. "Is this... plastic?"`}else notes=` ${n} didn't notice the ring was a fake. Yet.`}
   else{rm=it.cost>=20000?.15:it.cost>=4000?.1:.05;notes=` The ${it.name.toLowerCase()} sparkled.`}
   if(!ringy){rm-=.06;notes+=` It wasn't exactly a ring, though.`}}
  const odds=p.close/100*1.1-.05+V.mod+rm;
  if(ch(odds)){if(it)c.items.splice(ringI,1);p.rel="spouse";p.liveIn=true;p.close=clamp(p.close+15);add("mood",15);glow(8);
   return R(V.yes.replace(/\{n\}/g,n)+notes+" You're engaged and married!")}
  add("mood",-10);const leave=.25+(V.mod<-.1?.3:0)+(bad?.15:0);
  if(ch(leave)){c.people=c.people.filter(x=>x.id!==id);return R(V.no.replace(/\{n\}/g,n)+notes+` ${n} ended things.`)}
  closer(id,V.mod<0?-22:-12);return R(V.no.replace(/\{n\}/g,n)+notes)})}
const FAMILY_ACTIONS={anniversary:["Celebrate Anniversary","Plan a special day","heart",120,10],counsel:["Counseling","Work on your relationship","chat",200,12],intimacy:["Private Time","Share a romantic moment","heart",0,6],birthcontrol:["Birth Control","Discuss family planning","heart",0,2],vows:["Renew Vows","Celebrate your marriage","ring",500,14],parenttime:["Parenting","Support your child's growth","book",0,9],allowance:["Allowance","Give your child pocket money","wallet",50,5]};
 const PA={...FAMILY_ACTIONS,spend:["Spend Time","Spend time with them","cup"],talk:["Conversation","Have a conversation","chat"],gift:["Gift","Give them a gift","gift"],insult:["Insult","Insult them","bolt"],apologise:["Apologise","They are still upset with you","heart"],ask:["Ask for Money","Ask them for money","coin"],compliment:["Compliment","Pay them a compliment","heart"],doctor:["Doctor","Take them to the doctor","pill"],deal:["Deal","Sell something to them","bag"],givemoney:["Give Money","Give them some money","wallet"],movie:["Movie Theater","Go to the movies with them","film"],movein:["Move In Together","Split the rent","home"],propose:["Propose","Better odds when you're close","ring"],baby:["Have a Baby","Try for a child","baby"],breakup:["Break Up",null,"heartx"],play:["Play Together","Both of you get happier","paw"],vet:["Take to the Vet",`${money(px(200))}`,"cross"]};
// ----- Person prompts: gift, money, deal, doctor, movie (pick something, then confirm) -----
const TOPICS=["whether pineapple belongs on pizza","the best way to load a dishwasher","which decade had the best music","whether cereal counts as soup","how early is too early to put up holiday lights","the right way to fold a fitted sheet","whether a hot dog is a sandwich","who really won the last family game night","what the neighbors are up to","the best road trip snack"];
const COMPLIMENTS=["You told {n} that nobody tells a story quite like they do.","You told {n} they have the kindest laugh you know.","You told {n} you admire how they never give up.","You told {n} they make every room feel warmer.","You told {n} they are one of a kind.","You told {n} they always know exactly what to say."];
// [name, base price, minimum bond change, maximum bond change, reaction]
const GIFTS=[
 ["Scented candle",25,3,8,"liked it"],["Box of chocolates",30,5,10,"enjoyed it"],["Bouquet of tulips",40,5,12,"was delighted"],["Cozy blanket",45,5,12,"loved it"],["Leather wallet",60,4,11,"liked it"],["Fancy watch",250,9,18,"was impressed"],["Espresso machine",300,8,18,"was thrilled"],["Tablet computer",500,12,23,"was thrilled"],["Weekend getaway voucher",400,10,22,"was overjoyed"],["Tiny desktop cactus",12,1,5,"thought it was cute"],["Novelty potato trophy",9,-10,-4,"was a little confused"],["Rubber chicken",8,-12,-5,"didn't know what to say"],["Single loose shoelace",2,-18,-8,"looked insulted"],["Empty biscuit tin",4,-30,-15,"was disappointed"],["Used toothbrush",3,-50,-30,"was disgusted"],["Handmade card",0,4,9,"was touched"],["Paper flower",0,3,8,"smiled"],["Friendship bracelet",0,5,10,"loved it"],["Hand-drawn portrait",0,3,9,"was touched"],["Glitter-covered rock",0,-7,-3,"was puzzled"],["TrueLife Keepsake",5,100,100,"absolutely adored it"],
 ["Fresh fruit basket",22,3,8,"enjoyed it"],
 ["Personalized coffee mug",18,4,9,"loved the personal touch"],
 ["Favorite book",24,4,10,"was delighted"],
 ["Board game",35,4,11,"couldn't wait to play"],
 ["Gourmet cookie box",28,4,10,"was delighted"],
 ["Silk scarf",65,5,12,"was impressed"],
 ["Houseplant",32,3,9,"liked it"],
 ["Art supplies",48,4,12,"was excited to create something"],
 ["Watercolor painting",85,5,13,"admired it"],
 ["Concert tickets",150,8,17,"was thrilled"],
 ["Restaurant gift card",100,6,14,"was looking forward to dinner"],
 ["Cooking class voucher",120,6,15,"was excited to try it"],
 ["Spa day voucher",180,8,18,"was overjoyed"],
 ["Luxury perfume",140,6,15,"loved the scent"],
 ["Wireless headphones",180,8,17,"was thrilled"],
 ["Digital camera",450,10,22,"couldn't wait to use it"],
 ["Gaming console",550,12,23,"was thrilled"],
 ["Designer handbag",1200,12,23,"was blown away"],
 ["Diamond earrings",2400,14,23,"was overjoyed"],
 ["Gold bracelet",900,10,22,"was thrilled"],
 ["Luxury fountain pen",210,7,16,"was impressed"],
 ["Travel luggage set",350,9,19,"was delighted"],
 ["Home theater system",1800,13,23,"was amazed"],
 ["Gaming PC",2200,13,23,"was ecstatic"],
 ["City break voucher",1600,12,23,"was overjoyed"],
 ["Custom photo album",55,5,12,"was touched"],
 ["Handwritten recipe book",38,4,11,"was touched"],
 ["Personalized keychain",14,3,8,"liked it"],
 ["Movie night basket",45,4,10,"was delighted"],
 ["Succulent terrarium",45,3,10,"admired it"],
 ["Knitted winter hat",30,3,9,"loved it"],
 ["Box of artisan tea",28,4,10,"enjoyed it"],
 ["Running shoes",115,5,13,"was pleased"],
 ["Cooking utensil set",65,4,12,"liked it"],
 ["Puzzle collection",22,3,9,"was pleased"],
 ["Novelty socks",10,0,3,"laughed a little"],
 ["Miniature desk bell",7,-3,2,"wasn't sure what to do with it"],
 ["Plastic dinosaur",5,-2,3,"gave a puzzled smile"],
 ["Tiny snow globe",15,0,4,"thought it was cute"],
 ["Wacky refrigerator magnet",6,-3,3,"laughed awkwardly"],
 ["Roll of bubble wrap",4,-4,1,"looked confused"],
 ["Unusual rubber duck",8,-5,1,"was amused and confused"],
 ["A bag of ordinary pebbles",3,-12,-5,"was unimpressed"],
 ["Empty picture frame",8,-18,-8,"was disappointed"],
 ["Broken umbrella",4,-24,-12,"looked annoyed"],
 ["Mismatched worn socks",2,-30,-15,"was offended"],
 ["Half-eaten sandwich",1,-38,-22,"was appalled"],
 ["Cracked phone case",3,-20,-9,"was irritated"],
 ["Jar of stale popcorn",3,-22,-10,"was disappointed"],
 ["Used dish sponge",2,-48,-30,"was disgusted"],
 ["Bag of lint",1,-30,-15,"looked insulted"],
 ["Expired gift voucher",5,-35,-18,"felt cheated"],
 ["Broken alarm clock",8,-24,-12,"was annoyed"],
 ["Dusty empty bottle",2,-19,-8,"was baffled"],
 ["Tangled old earphones",5,-25,-12,"was frustrated"],
 ["Homemade bookmark",0,3,8,"was touched"],
 ["Origami animal",0,3,8,"smiled"],
 ["Decorated photo frame",0,4,10,"loved it"],
 ["Homemade coupon book",0,4,10,"thought it was sweet"],
 ["Paper crown",0,3,7,"laughed happily"],
 ["Handwritten poem",0,4,10,"was touched"],
 ["Painted pebble",0,3,7,"thought it was sweet"],
 ["Paper collage",0,3,9,"admired it"],
 ["Crumpled scrap of paper",0,-8,-3,"looked confused"],
 ["Empty paper bag",0,-12,-5,"was disappointed"],
 ["Scribbled complaint note",0,-15,-7,"looked offended"],
 ["Bent paperclip",0,-8,-3,"was puzzled"],
 ["Muddy leaf",0,-10,-4,"was unimpressed"]];
const RARE_GIFT=20;
function giftOptions(){const c=C(),ids=[],last=c.giftLast||[],paid=GIFTS.map((_,i)=>i).filter(i=>i!==RARE_GIFT&&GIFTS[i][1]>0),free=GIFTS.map((_,i)=>i).filter(i=>GIFTS[i][1]===0);
 const take=(list,n)=>{while(n--){const available=list.filter(i=>!ids.includes(i)),fresh=available.filter(i=>!last.includes(i)),pool=fresh.length?fresh:available;if(!pool.length)break;ids.push(pool[ri(0,pool.length-1)])}};
 if(c.age<13){take(free.filter(i=>GIFTS[i][2]>0),2);take(free.filter(i=>GIFTS[i][3]<0),1);take(paid.filter(i=>GIFTS[i][1]<=60),2)}
 else{take(paid.filter(i=>GIFTS[i][2]>=3),2);take(paid.filter(i=>GIFTS[i][2]>=-12&&GIFTS[i][3]<=5),1);take(paid.filter(i=>GIFTS[i][2]<-12&&GIFTS[i][3]<0),1);take(paid,1)}
 if(ch(.03))ids[4]=RARE_GIFT;
 c.giftLast=ids.slice();return ids}
function giftAllowed(p){if(!p?.alive||!C().alive||C().prison)return false;
 if(isTeam(p))return workActions(p).includes("gift");if(isSchoolPerson(p))return schoolActions(p).includes("gift");if(isTenant(p))return !!tenantProp(p.id)&&tenantActions(p).includes("gift");
 return personActions(p).includes("gift")}
function giftPrompt(id){const p=person(id);if(!giftAllowed(p))return R("You can't give them a gift right now.",false);
 if(p.actorContact&&yrCount("cast:gift:"+id))return R("You've already given them a gift this year.",false);
 const ids=giftOptions(),opts=ids.map((i,j)=>[j,GIFTS[i][0]+" ("+money(px(GIFTS[i][1]))+")"]);
 return R("",false,null,{ask:{title:"Gift",icon:"gift",cat:relLabel(p),who:pwho(p),desc:"Choose a gift for "+p.first+".",rows:[],form:[{id:"pf1",label:"Gift",type:"dd",opts,val:0}],a:"pact",ctx:{act:"gift",id,gifts:ids},buttons:[["Give the gift","go"]]}})}
function giveSelectedGift(id,sel,ctx){const p=person(id),c=C();if(!giftAllowed(p))return R("You can't give them a gift right now.",false);
 const key="cast:gift:"+id;if(p.actorContact&&yrCount(key))return R("You've already given them a gift this year.",false);
 const i=ctx?.gifts?.[sel],g=GIFTS[i];if(!Number.isInteger(sel)||!g)return R("Pick a gift first.",false);const cost=px(g[1]);if(c.money<cost)return R(g[0]+" costs "+money(cost)+".",false);
 return act(0,()=>{c.money-=cost;if(p.actorContact){yrBump(key)}const old=p.close,d=ri(g[2],g[3]);closer(id,d);if(d>0){add("mood",1);if(p.rel==="boss"&&c.job)c.job.perf=clamp(c.job.perf+3);if(p.rel==="teacher")c.ed.grades=clamp(c.ed.grades+ri(0,2));if(isTenant(p))p.sat=clamp(p.sat+ri(3,7))}
 else if(d<0){add("mood",-1);if(isTenant(p))p.sat=clamp(p.sat-3)}
 const t="You gave "+p.first+" "+g[0]+". "+p.first+" "+g[4]+".";
 return R(t,true,{title:d>0?"Gift well received":d<0?"Bad gift":"A strange gift",body:t,tone:d<0?"no":d>0?"yes":"",meters:[["Relationship",p.close,null,p.close-old]]})})}

const DEAL_ITEMS=[["A tea cozy",20],["Hand-knit mittens",35],["A jar of homemade jam",15],["A used bicycle",120],["A vintage radio",90],["A painting you made",150],["A fancy pen set",60],["A garden gnome",25],["Your old guitar",200],["A set of encyclopedias",40]];
const MOVIE_TITLES=[["The Last Lighthouse","Drama"],["Gnome Alone Tonight","Comedy"],["When Harry Met Ronda","Romantic Comedy"],["Midnight at the Marina","Thriller"],["Starfall Academy","Adventure"],["The Long Way Home","Drama"],["Pancake Panic","Comedy"],["Echoes in the Cellar","Horror"],["Orbit of Two","Romantic Comedy"],["The Great Kettle Heist","Comedy"]];
const FORM_ACTS=["gift","givemoney","deal","doctor","movie","baby",...Object.keys(FAMILY_ACTIONS)];
const pwho=p=>({name:p.first+(p.last?" "+p.last:""),rel:relLabel(p)});
function personForm(a,id){if(a==="gift")return giftPrompt(id);const p=person(id),c=C();if(!p||!p.alive)return R("They're not around anymore.",false);if(!personActions(p).includes(a))return R("You can't do that.",false);
 const n=p.first,ask=o=>R("",true,null,{ask:Object.assign({cat:relLabel(p),who:pwho(p),a:"pact",ctx:{act:a,id},rows:[],buttons:[]},o)});
 if(a==="baby")return ask({title:"Have a Baby",icon:"baby",desc:"Discuss starting or growing your family with "+n+".",buttons:[["Try for a child","go"]]});
 if(FAMILY_ACTIONS[a]){const [title,desc,icon,cost]=FAMILY_ACTIONS[a],k="family:"+a+":"+id;if(yrCount(k))return R("You've already done this this year.",false);
  return ask({title,icon,desc:desc+" with "+n+".",rows:a==="birthcontrol"?[["Current plan",p.birthControl?"Using birth control":"Not using birth control"]]:cost?[["Cost",money(px(cost))]]:[],buttons:a==="birthcontrol"?[["Use birth control","on"],["Stop birth control","off"]]:[["Go ahead","go"]]})}
 if(a==="givemoney"){if(c.money<px(20))return R("You don't have any money to spare.",false);const max=Math.max(px(20),Math.floor(c.money)),mn=px(20),step=Math.max(1,Math.round((max-mn)/200));
  return ask({title:"Give Money",icon:"wallet",desc:`Give ${n} some money today!`,rows:[["Bank Balance",money(c.money)]],form:[{id:"pf1",label:"Amount",type:"range",log:true,min:mn,max,step,val:Math.min(max,Math.max(mn,px(100)))}],buttons:[["Give it to them","go"]]})}
 if(a==="deal"){if(p.dealt===c.age)return R(`You already tried to sell something to ${n} this year.`,false);
  const L=DEAL_ITEMS.map((g,i)=>[i,g[0]]);return ask({title:"Deal",icon:"bag",desc:`Sell ${n} something today!`,form:[{id:"pf1",label:"Pick an item:",type:"dd",opts:L,val:0}],buttons:[["Make an offer","go"]]})}
 if(a==="doctor"){if(p.doc===c.age)return R(`You already took ${n} to the doctor this year.`,false);
  const fee=px(100),A=[ri(40,95),ri(40,95)],names=[fname(ch(.5)?"male":"female"),fname(ch(.5)?"male":"female")].map((f,i)=>"Dr. "+(i?lname()+"-"+lname():lname()));
  return ask({title:"Doctor",icon:"pill",desc:`Which local doctor will you take ${n} to see? The bars show their reputation.`,rows:[["Consultation Fee",money(fee)]],meters:names.map((x,i)=>[x,A[i]]),ctx:{act:a,id,docs:names.map((x,i)=>[x,A[i]])},buttons:names.map((x,i)=>[x,String(i)])})}
 if(a==="movie"){if(p.movied===c.age)return R(`You already went to the movies with ${n} this year.`,false);
  const mv=pick(MOVIE_TITLES),cost=c.age>=18?px(30):0;
  return ask({title:"Movie Theater",icon:"film",desc:`Take ${n} to the theater today!`,rows:[["Movie",mv[0]],["Genre",mv[1]]].concat(cost?[["Tickets",money(cost)]]:[]),ctx:{act:a,id,mv},buttons:[["Take them to the theater","go"]]})}
 return null}
function personDo(a,id,mode,v,ctx){if(a==="gift")return giveSelectedGift(id,v?.pf1==null?NaN:+v.pf1,ctx);const p=person(id),c=C();if(!p||!p.alive)return R("They're not around anymore.",false);if(!personActions(p).includes(a))return R("You can't do that.",false);
 const n=p.first,sel=+(v&&v.pf1);
 if(a==="baby")return interact(a,id);
 if(FAMILY_ACTIONS[a]){const [title,desc,icon,price,boost]=FAMILY_ACTIONS[a],cost=px(price),k="family:"+a+":"+id;if(yrCount(k))return R("You've already done this this year.",false);if(c.money<cost)return R("You can't afford this.",false);
  return act(0,()=>{yrBump(k);if(isRomantic(p.rel)&&!ch(Math.min(.98,.35+p.close/150)))return R(n+" wasn't interested right now.",true,{title:"Not this time",tone:"no"});c.money-=cost;
   if(a==="birthcontrol"){p.birthControl=mode==="on";}if(a==="parenttime")p.smarts=clamp((p.smarts||50)+2);closer(id,boost);add("mood",3);calm(3);
   const msg={anniversary:"You celebrated your anniversary with "+n+".",counsel:"You and "+n+" worked through your differences with a counselor.",intimacy:"You shared a private romantic moment with "+n+".",birthcontrol:"You and "+n+" agreed "+(p.birthControl?"to use":"to stop using")+" birth control.",vows:"You renewed your vows with "+n+".",parenttime:p.age<6?"You read to and played with "+n+".":"You helped "+n+" learn and work toward their goals.",allowance:"You gave "+n+" "+money(cost)+" in pocket money."}[a];return R(msg,true,{title,body:msg,meters:[["Relationship",p.close]]})})}


 if(a==="givemoney"){const amt=Math.round(+(v&&v.pf1));if(!(amt>0))return R("Pick an amount.",false);if(c.money<amt)return R("You don't have that much.",false);
  return act(0,()=>{c.money-=amt;const rel=amt/Math.max(px(100),1);closer(id,Math.min(15,Math.round(2+Math.log10(1+rel)*4)));add("mood",2);add("karma",1);const t=`You gave ${n} ${money(amt)}.`;return R(t,true,{title:"How generous",body:t,meters:[["Their Appreciation",person(id).close]]})})}
 if(a==="deal"){const it=DEAL_ITEMS[sel];if(!it)return R("Pick an item first.",false);
  return act(0,()=>{p.dealt=c.age;const price=px(it[1]),ok=ch(Math.min(.9,.2+p.close/150));
   if(ok){c.money+=price;closer(id,-1);const t=`${n} bought your ${it[0].replace(/^(A|An) /,"").toLowerCase()} for ${money(price)}.`;return R(t,true,{title:"Sold!",body:t})}
   closer(id,-ri(2,5));const t=`${n} politely declined your ${it[0].replace(/^(A|An) /,"").toLowerCase()}.`;return R(t,true,{title:"No sale",tone:"no",body:t})})}
 if(a==="doctor"){const d=ctx&&ctx.docs&&ctx.docs[+mode];if(!d)return R("Pick a doctor.",false);const fee=px(100);if(c.money<fee)return R(`The consultation costs ${money(fee)}.`,false);
  return act(0,()=>{c.money-=fee;p.doc=c.age;closer(id,ri(2,5));const rep=d[1],found=ch(Math.min(.5,Math.max(0,p.age-40)/120+.05));
   if(found){if(ch(rep/110)){add("karma",2);return R(`${d[0]} spotted a problem early and ${n} got the right treatment.`,true,{title:"Caught in time",body:`${d[0]} spotted a problem early and ${n} got the right treatment.`})}
    closer(id,-1);return R(`${d[0]} wasn't sure what was wrong with ${n}. It might be worth a second opinion.`,true,{title:"Hmm",tone:"no",body:`${d[0]} wasn't sure what was wrong with ${n}. It might be worth a second opinion.`})}
   const t=`${d[0]} determined that ${n} is not currently suffering from any conditions.`;return R(t,true,{title:"All good",body:t})})}
 if(a==="movie"){const mv=ctx&&ctx.mv;if(!mv)return R("Pick something first.",false);const cost=c.age>=18?px(30):0;if(c.money<cost)return R(`Tickets cost ${money(cost)}.`,false);
  return act(0,()=>{p.movied=c.age;c.money-=cost;closer(id,ri(4,9));add("mood",ri(2,4));calm(3);const t=pick([`You and ${n} watched ${mv[0]} and shared a giant bucket of popcorn.`,`${n} cried at the end of ${mv[0]}. You pretended not to.`,`You and ${n} argued about the plot of ${mv[0]} all the way home.`]);return R(t,true,{title:"Good times",body:t})})}
 return R("You can't do that.",false)}
function interact(a,id){const p=person(id);if(isTenant(p)){KICK=p.first;try{return tenantInteract(a,id)}finally{KICK=null}}if(isSchoolPerson(p)){KICK=p.first;try{return schoolInteract(a,id)}finally{KICK=null}}if(isTeam(p)){KICK=p.first;try{return workInteract(a,id)}finally{KICK=null}}KICK=p?p.first:null;try{return interact2(a,id)}finally{KICK=null}}
// Not every hangout or chat goes well: the bad ones cost closeness, mood and sometimes money.
function badHangout(p,id){const c=C(),n=p.first,rom=isRomantic(p.rel),par=p.rel==="mother"||p.rel==="father",kid=p.rel==="child";
 const loan=!rom&&!par&&!kid&&c.age>=18&&c.money>=px(100)&&ch(.3);let t;
 if(loan){const m=Math.min(c.money,px(ri(40,200)));c.money-=m;t=pick([`${n} "forgot their wallet" again, so you covered everything: ${money(m)} in total.`,`${n} borrowed ${money(m)} and changed the subject when you brought it up.`])}
 else if(rom)t=pick([`You and ${n} argued the whole evening about nothing.`,`${n} cancelled at the last minute and barely apologized.`,`${n} spent the whole date on their phone.`]);
 else if(par)t=pick([`${n} lectured you about your life choices for two hours.`,`${n} was in a terrible mood and took it out on you.`,`You and ${n} got into an old argument and neither of you backed down.`]);
 else if(kid)t=pick([`${n} threw a tantrum in public and you had to leave.`,`${n} wouldn't listen and the whole outing fell apart.`]);
 else t=pick([`${n} spent the whole time complaining.`,`${n} got a bit too drunk and embarrassed you.`,`You and ${n} had a falling-out over something stupid.`]);
 closer(id,-ri(2,8));add("mood",-ri(1,4));add("stress",ri(3,7));
 return R(t,true,{title:"That Went Badly",tone:"no",body:t,meters:[["Their Appreciation",person(id).close]]})}
function interact2(a,id){const p=person(id),c=C();if(!p||!p.alive)return R("They're not around anymore.",false);if(!personActions(p).includes(a))return R("You can't do that.",false);
 const n=p.first,kid=c.age<13;
 switch(a){
 case"spend":if(p.spent===c.age)return R(`You already spent time with ${n} this year.`,false);return act(10,()=>{p.spent=c.age;
  if(!c.prison&&ch(.15+(p.close<30?.1:0)+(c.stress>70?.05:0)))return badHangout(p,id);
  closer(id,ri(4,10));add("mood",ri(1,3));calm(3);
  if(c.prison)return R(`${n} came to visit you in prison.`);
  const L=(p.rel==="mother"||p.rel==="father")?(kid?[`You baked cookies with ${n}.`,`${n} read you a bedtime story.`,`You went to the zoo with ${n}.`]:[`You had a long dinner with ${n}.`,`You helped ${n} with chores around the house.`,`You watched an old movie with ${n}.`])
   :isRomantic(p.rel)?[`You and ${n} went on a picnic.`,`You had a cozy movie night with ${n}.`,`You and ${n} took a weekend trip.`]
   :p.rel==="child"?(p.age<13?[`You took ${n} to the playground.`,`You helped ${n} with homework.`]:[`You took ${n} out to lunch.`,`You and ${n} went to a ball game.`])
   :[`You hung out with ${n}.`,`You and ${n} played video games all afternoon.`,`You grabbed food with ${n}.`];return R(pick(L))});
 case"talk":if(p.talked===c.age)return R(`You already had a conversation with ${n} this year.`,false);
  return act(0,()=>{p.talked=c.age;const good=ch(Math.min(.9,Math.max(.4,.72+(c.st.charm-50)/250+(p.close-50)/300))),blow=!good&&ch(.25);
   closer(id,good?ri(3,7):blow?-ri(8,15):-ri(2,6));if(good)calm(3);else{add("mood",-ri(2,5));add("stress",ri(3,blow?12:8))}
   const topic=pick(TOPICS),agree=good?ri(62,96):blow?ri(0,14):ri(8,42);
   const res=good?"You saw eye to eye.":blow?pick(["It turned into a shouting match.","They brought up something from years ago and stormed off.","You said something you couldn't take back."]):pick(["It got awkward.","Neither of you would back down.","They seemed distracted and short with you."]);
   return R(`You and ${n} talked about ${topic}. ${res}`,true,{title:blow?"Blowup":"Let's talk",tone:good?"":"no",body:`You and ${n} talked about ${topic}. ${res}`,meters:[["Agreement",agree]]})});
 case"compliment":if(p.comp===c.age)return R(`You already complimented ${n} this year. Don't overdo it.`,false);
  return act(0,()=>{p.comp=c.age;const good=ch(Math.min(.9,.78+(c.st.charm-50)/400));closer(id,good?ri(2,6):-ri(2,6));add("mood",good?1:-1);
   const t=good?pick(COMPLIMENTS).replace(/\{n\}/g,n):pick([`You tried to compliment ${n}, but it came out strange.`,`${n} thought you were being sarcastic and got upset.`,`${n} took the compliment the wrong way and gave you a cold look.`]);
   return R(t,true,{title:good?"So sweet":"Oops",body:t,meters:[["Their Appreciation",person(id).close]]})});
 case"apologise":return act(0,()=>{if(ch(.55+p.close/300)){delete p.grudge;closer(id,ri(8,14));add("karma",2);return R(`${n} accepted your apology.`)}closer(id,-2);return R(`${n} isn't ready to forgive you yet.`,false)});
 case"insult":return act(0,()=>{p.grudge=1;closer(id,-ri(6,15));add("stress",4);const t=ch(.5)?`You insulted ${n} and walked away feeling oddly powerful.`:`You insulted ${n}. The silence afterwards was loud.`;add("mood",ch(.5)?2:-4);
   return R(t,true,{title:"Ouch",tone:"no",body:t,meters:[["Their Appreciation",person(id).close]]})});
 case"gift":return giftPrompt(id);
 case"givemoney":case"deal":case"doctor":case"movie":return R("Choose from the prompt first.",false);
 case"ask":if(c.yr.asked.includes(id))return R(`You already asked ${n} this year.`,false);
  return act(0,()=>{c.yr.asked.push(id);const par=p.rel==="mother"||p.rel==="father";
   if(!ch(p.close/(par?130:260))){closer(id,-8);return R(`You asked ${n} for money. They said no.`)}
   const W={poor:.3,middle:1,rich:5}[c.wealth];
   const amt=Math.round((c.age<13?ri(5,40):c.age<18?ri(20,150):par?ri(200,2000):ri(20,250))*(par?W:1));c.money+=amt;closer(id,-3);return R(`You asked ${n} for money and got ${money(amt)}.`)});
 case"movein":return act(0,()=>{p.liveIn=true;closer(id,ri(4,8));glow(3);return R(`${n} moved in with you. You're splitting the rent now.`)});
 case"propose":return R("Pick a ring and a place first.",false);
 case"baby":if(p.g!==c.g&&p.birthControl)return R("Discuss stopping birth control together first.",false);if(c.preg)return R("A baby is already on the way.",false);if(c.yr.baby)return R("Give it a year.",false);if(c.sterile&&c.g==="male"&&p.g!==c.g)return R("Your procedure means no kids with a partner.",false);if(ppl("child").length>=6)return R("Your house is full!",false);
  return act(0,()=>{c.yr.baby=true;if(!ch(Math.min(.98,.35+p.close/150)))return R(n+" isn’t ready for a child yet.");const adopt=p.g===c.g;
   const fert=adopt?.6:Math.max(.1,.6-Math.max(0,Math.min(c.age,p.age)-35)*.04);
   if(!ch(fert))return R(adopt?`You and ${n} applied to adopt. Still waiting to be matched.`:`You and ${n} tried for a baby. No luck yet.`);
   if(adopt){const b=mkPerson("child",null,0,c.last,ri(80,100));b.dna=cultureDna(b,true);c.people.push(b);tally("adopt");add("mood",12);glow(8);const w=b.g==="male"?"son":"daughter";return R(`You and ${n} adopted a baby ${w}, ${b.first}!`)}
   c.preg={text:`The baby you and ${n} were expecting arrived.`,twins:false,dna:dnaOf(p)};
   return R(`You and ${n} are expecting a baby! The baby is due in about nine months.`)});
 case"breakup":return act(0,()=>{c.people=c.people.filter(x=>x.id!==id);add("mood",p.rel==="spouse"?-12:-6);add("stress",10);
  if(p.rel==="spouse"){const half=Math.max(0,tr((c.money+invAll())/2));const fromInv=Math.round(invTake(half));c.money-=half-fromInv;splitCompany(p);return R(`You divorced ${n}.`+(half>0?` They got ${money(half)} in the settlement.`:""))}
  return R(`You broke up with ${n}.`)});
 case"play":if(p.played===c.age)return R(`You already played with ${n} this year.`,false);return act(5,()=>{p.played=c.age;
  if(ch(.15)){const k=ri(0,2);closer(id,-2);add("mood",-ri(1,3));
   if(k===0){const m=Math.min(c.money,px(ri(40,200)));c.money-=m;return R(`${n} knocked over a lamp and chewed through a cable. Cleaning up cost ${money(m)}.`)}
   if(k===1){add("health",-ri(1,3));return R(`${n} got overexcited and bit you during play.`)}
   add("stress",6);return R(`${n} bolted out the gate and you spent hours looking for them.`)}
  closer(id,ri(5,10));add("mood",ri(2,4));calm(5);return R(pick([`You played fetch with ${n} for an hour.`,`${n} curled up on your lap.`,`You took ${n} on a long walk.`]))});
 case"vet":if(c.age>=18&&c.money<px(200))return R(`A vet visit costs ${money(px(200))}.`,false);
  return act(0,()=>{if(c.age>=18)c.money-=px(200);if(ch(.3)){const x=Math.min(c.money,px(ri(100,600)));c.money-=x;add("mood",-3);closer(id,1);return R(`The vet found a problem with ${n}, and the treatment cost another ${money(x)}.`)}
  p.life+=ch(.5)?1:0;closer(id,2);return R(`You took ${n} to the vet. They're in good shape.`)});}}
// Things that only make sense in certain life situations (injuries, on the run, no home).
function blockedByLife(id,arg){const c=C();
 const hurt=hasCond("broken_leg")?"broken leg":hasCond("broken_arm")?"broken arm":hasCond("concussion")?"concussion":null;
 if(hurt&&(["gym","run","martial","outdoor"].includes(id)||(id==="hobby"&&arg==="sports")))return`With a ${hurt} you can't do that. Let it heal first.`;
 if(c.fugitive&&(id==="vacation"||id==="track"))return"You can't risk it while you're on the run.";
 if(id==="pets"&&homeInfo().kind==="none")return"You can't keep a pet with nowhere to live.";
 return null}
function runAct(id,arg){const A=ACTS.find(x=>x.id===id);if(!A||!A.fn)return R("Unknown activity.",false);const c=C();
 if(c.prison)return R("You can't do that from prison.",false);if(c.age<A.min)return R("You're too young for that.",false);
 const blk=blockedByLife(id,arg);if(blk)return R(blk,false);
 KICK=A.t?A.t(c.age):null;const lk=A.id+(arg&&A.rows?"|"+arg:"");try{if(A.lim&&yrCount(lk)>=A.lim)return R(A.lim===1?"You've already done that this year. Try again next year.":"You've done that enough this year. Try again next year.",false);if(A.exam&&arg===undefined){if(!c.alive)return R("You're no longer with us.",false);if(S.pending)return R("Decide on the event first.",false);return A.fn()}const kp=kidPayGate(A,arg);if(kp&&kp.stop)return kp.stop;const r=act(A.e,()=>A.fn(arg));kidPaySettle(kp,r);if(r.ok){maybeMeet(A.id);if(A.lim)yrBump(lk);if(A.id==="blood")tally("blood");if(A.id==="vacation"){tally("trip");tally("trip|"+String(arg).split("|").slice(0,2).join("|"))}}return r}finally{KICK=null;KIDPAY=null}}
// ----- Under 18: paid outings ask "pay it yourself or ask your parents" -----
let KIDPAY=null;
const KID_SELF_CHARGED=new Set(["concert","shop","accs"]);
function kidCost(A,arg){const id=A.id;
 if(id==="movies")return[px(15),"a movie ticket"];if(id==="concert")return[px(80),"a concert ticket"];if(id==="zoo")return[px(40),"a zoo ticket"];
 if(id==="outdoor"&&arg==="camp")return[px(150),"a camping trip"];if(id==="outdoor"&&arg==="fish")return[px(40),"a fishing trip"];
 if(id==="salon"&&SALON[arg])return[SALON[arg].cost,SALON[arg].name.toLowerCase()];
 if((id==="shop"||id==="accs")){const X=SHOP[arg]||ACCS[arg];if(X)return[Math.round(X.cost/8),X.name.toLowerCase()]}
 return null}
function kidPayGate(A,arg){const c=C();if(c.age>=18||c.prison)return null;const k=kidCost(A,arg);if(!k||!(k[0]>0))return null;const[cost,what]=k,id=A.id;
 if(!KIDPAY){const broke=c.money<cost;
  return{stop:R("",true,null,{ask:{cat:"Your Wallet",title:broke?"You're Broke":"Pay Up",icon:"coin",art:"coin",a:"kidpay",noclose:true,
   desc:broke?`You're broke. ${cap(what)} costs ${money(cost)}, so you'll have to ask your parents.`:`${cap(what)} costs ${money(cost)}. Pay for it yourself, or ask your parents?`,
   rows:[["Price",money(cost)],["Your money",money(Math.max(0,c.money))]],note:null,
   buttons:(broke?[]:[[`Pay ${money(cost)}`,"pay|"+id+"|"+(arg||"")]]).concat([["Ask your parents","ask|"+id+"|"+(arg||"")],["Never mind","cancel|"+id+"|"]])}})}}
 if(KIDPAY==="pay"){if(c.money<cost)return{stop:R(`You don't have ${money(cost)}.`,false)};return{cost,self:KID_SELF_CHARGED.has(id),paid:true}}
 // asking: 50/50, and the parents pay
 const par=parents();if(!par.length)return{stop:R("You don't have anyone to ask. You'll have to pay yourself.",false)};
 if(!ch(.5)){par.forEach(p=>closer(p.id,-1));return{stop:R(`You asked your parents for the money for ${what}. They said no.`,true)}}
 if(KID_SELF_CHARGED.has(id))c.money+=cost;
 return{cost,self:KID_SELF_CHARGED.has(id),granted:KID_SELF_CHARGED.has(id)}}
function kidPaySettle(kp,r){if(!kp||!kp.cost)return;const c=C();
 if(!r.ok){if(kp.granted)c.money-=kp.cost;return}
 if(kp.paid&&!kp.self)c.money-=kp.cost;
 if(!kp.paid)r.m="Your parents covered it. "+r.m}
function lifestyleAct(k,v){QUIET=true;try{return act(0,()=>setHabit(k,v))}finally{QUIET=false}}
function moneyAct(fn,...args){return act(0,()=>fn(...args))}
function crimeAct(id){const K=CRIMES.find(x=>x.id===id);return act(K&&K.years[1]>=4?20:10,()=>{addHeat(K&&K.years[1]>=4?20:12);return crime(id)})}

// ----- Police heat: every job raises it; it fades with quiet years. High heat follows you home and to work. -----
function addHeat(n){const c=C();c.heat=Math.min(100,(c.heat||0)+n)}
function yHeat(){const c=C();if(!c.heat)return;if(c.prison){delete c.heat;return}
 if(c.heat>=60){add("stress",6);if(c.job)c.job.perf=clamp(c.job.perf-4);const m=alive().find(p=>p.rel==="spouse"||p.rel==="partner");if(m)m.close=clamp(m.close-4);write("The police have been asking about you. People around you are nervous.","+Stress")}
 c.heat=Math.max(0,c.heat-15)}
// ----- Home life for children -----
function homeAct(kind,k){const c=C();if(c.age>17)return R("You've outgrown that.",false);const par=parents(),sib=ppl("sibling"),p=par[0];
 if(kind==="chores"){if(k==="babysit"&&c.age<11)return R("You're too young to babysit.",false);const pay=px(k==="babysit"?ri(20,40):k==="lawn"?ri(10,25):ri(3,10));c.money+=pay;for(const x of par)closer(x.id,3);add("mood",-1);add("karma",1);return R(`You ${k==="babysit"?"babysat":k==="lawn"?"mowed the lawn":"tidied up"} and earned ${money(pay)}. Your family noticed.`)}
 if(!p)return R("There's nobody at home to ask.",false);
 if(kind==="ask"){const rich=c.wealth==="rich"?.2:c.wealth==="poor"?-.2:0,big=k!=="allowance",odds=(big?.15:.5)+p.close/(big?300:200)+rich;
  if(ch(odds)){if(big){add("mood",k==="trip"?14:10);if(k==="bike")add("health",3);if(k==="console")add("smarts",1);return R(`${p.first} said yes to the ${k==="trip"?"family trip":k==="bike"?"new bike":"game console"}!`)}const amt=px(c.wealth==="rich"?ri(60,150):c.wealth==="poor"?ri(5,20):ri(20,60));c.money+=amt;return R(`${p.first} gave you ${money(amt)}.`)}
  closer(p.id,-3);add("mood",big?-6:-3);return R(`${p.first} said no.`,false)}
 if(!sib.length)return R("You don't have a brother or sister.",false);const s=pick(sib);
 if(k==="prank"){closer(s.id,-6);add("mood",5);if(ch(.3)){closer(p.id,-6);return R(`You pranked ${s.first}, got caught and were grounded.`,false)}return R(`You pranked ${s.first}. It was worth it.`)}
 closer(s.id,8);add("karma",2);add(k==="teach"?"smarts":"mood",2);return R(k==="teach"?`You helped ${s.first} with homework.`:`You and ${s.first} spent the afternoon playing.`)}
// ----- Fugitive life -----
function yFugitive(){const c=C();if(!c.fugitive||c.prison)return;
 if(ch(.25)){tell("law","The police finally tracked you down.",{h:"Caught!",p:89,tone:"no"});recapture(ri(2,4))}}

// ----- "Try anything": Claude judges a free-form action, the engine clamps it -----
function anythingContext(){const c=C(),p=partner();
 return{name:c.first+" "+c.last,age:c.age,gender:c.g,city:c.city,occupation:occupation(),education:eduSummary(),money:Math.round(c.money),netWorth:netWorth(),
  stats:{health:c.st.health,mood:c.st.mood,smarts:c.st.smarts,charm:c.st.charm,fitness:c.fit,stress:c.stress,karma:c.karma},
  home:homeInfo().name,car:c.car?carInfo(c.car).name:null,license:c.license,inPrison:!!c.prison,fugitive:c.fugitive,criminalRecord:c.record,
  habits:c.habits,conditions:c.conds.map(id=>CONDS[id].name),skills:c.skills,
  people:alive().slice(0,14).map(x=>({name:x.first,relation:relLabel(x),age:x.age,closeness:x.close})),partner:p?p.first:null}}
const ANY_SCHEMA={type:"object",properties:{
 possible:{type:"boolean"},reason:{type:"string"},text:{type:"string"},
 stats:{type:"object",properties:{health:{type:"integer"},mood:{type:"integer"},smarts:{type:"integer"},charm:{type:"integer"},fitness:{type:"integer"},stress:{type:"integer"},karma:{type:"integer"}}},
 money:{type:"integer"},
 closeness:{type:"array",items:{type:"object",properties:{name:{type:"string"},delta:{type:"integer"}},required:["name","delta"]}},
 condition:{type:["string","null"]},
 crime:{type:["object","null"],properties:{name:{type:"string"},severity:{type:"string",enum:["minor","serious","major"]},caught:{type:"boolean"}}},
 death:{type:["string","null"]}},required:["possible","text"]};
function anythingPrompt(action){
 return `You are the game master of a realistic text life simulator. The player typed an action. Judge it like real life: what would plausibly happen to THIS person right now, given their age, money, health, situation and relationships? Be fair, specific and a little witty. Toddlers can't drive; people in prison can't go to the beach; you can't spend money you don't have.

Reply with JSON:
- possible: false if the action is physically impossible for them right now (then give a short reason and a one-line text).
- text: one or two sentences, second person ("You..."), past tense, describing what happened. No markdown.
- stats: changes this year, each between -20 and 20 (health, mood, smarts, charm, fitness, stress, karma). Omit unchanged ones.
- money: cash change in dollars (negative for spending). It must be realistic and affordable.
- closeness: relationship changes, using names from the people list, each between -30 and 30.
- condition: one of ${Object.keys(CONDS).join(", ")}, or null.
- crime: if the action is illegal, {name, severity: minor|serious|major, caught}. caught should reflect how risky it was. Otherwise null.
- death: a short cause of death only if the action is extremely dangerous and goes fatally wrong. Usually null.

Player: ${JSON.stringify(anythingContext())}
Action: ${JSON.stringify(String(action).slice(0,200))}`}
function applyAnything(res,action){const c=C(),before=clone(c);
 if(!res||typeof res!=="object"||typeof res.text!=="string")return R("Nothing much came of it.",false);
 const text=res.text.replace(/\s+/g," ").trim().slice(0,320)||"Nothing much came of it.";
 if(res.possible===false){return R(text+(res.reason?` (${String(res.reason).slice(0,140)})`:""),false)}
 const n=v=>Number.isFinite(+v)?Math.round(+v):0,lim=(v,m)=>Math.max(-m,Math.min(m,n(v)));
 const st=res.stats||{};for(const k of ["health","mood","smarts","charm","fitness","stress","karma"])if(st[k])add(k,lim(st[k],20));
 // Money: losses are capped at what you could realistically lose, gains at a sane amount for your situation.
 let m=n(res.money);const gainCap=Math.max(2000,(c.job?c.job.salary*.5:0),netWorth()*.05);
 m=Math.max(-Math.max(5000,Math.abs(c.money)+invAll()+50000),Math.min(gainCap,m));c.money+=m;
 for(const x of Array.isArray(res.closeness)?res.closeness.slice(0,6):[]){const p=alive().find(q=>q.first.toLowerCase()===String(x.name||"").toLowerCase());if(p)closer(p.id,lim(x.delta,30))}
 if(res.condition&&CONDS[res.condition]&&!hasCond(res.condition)&&condAge(res.condition)&&res.condition!=="dementia")c.conds.push(res.condition);
 let extra="";
 if(res.crime&&typeof res.crime==="object"&&!c.prison){add("karma",-5);
  const sev=["minor","serious","major"].includes(res.crime.severity)?res.crime.severity:"minor";
  const cname=String(res.crime.name||"a crime").slice(0,40).toLowerCase();
  if(res.crime.caught){c.caught++;
   if(c.age<13){parents().forEach(p=>closer(p.id,-10));extra=" Your parents had to deal with the fallout."}
   else{c.record++;startTrial(cname,sev==="minor"?[0,0]:sev==="serious"?[1,4]:[5,15],"You were arrested.");extra=" You were arrested and charged."}}}
 write(text+extra,diff(before,c));
 if(res.death&&c.age>0&&ch(.85))die(String(res.death).slice(0,60).toLowerCase());
 return{m:text+extra,ok:true,logged:true}}

