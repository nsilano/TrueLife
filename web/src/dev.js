// ----- Developer console (side menu): cheats for testing. Not part of normal play. -----
function devMoney(n){const c=C();n=Math.round(+n||0);c.money+=n;return R(`${n<0?"Removed":"Added"} ${money(Math.abs(n))}. Cash is now ${money(c.money)}.`)}
function devSetMoney(n){const c=C();c.money=Math.round(+n||0);return R(`Cash set to ${money(c.money)}.`)}
function devJump(target,safe){const c=C();target=Math.min(120,Math.round(+target||0));
 if(!c.alive)return R("This life is over.",false);if(!(target>c.age))return R("Pick an age above your current age.",false);
 let n=0;while(c.alive&&c.age<target&&n<130){
  if(S.pending){const p=S.pending,o=p.choices.find(x=>x.ok);choose(o?o.i:0);S.pending=null}
  {let g=0;while(S.fight&&g++<80)fightMove(allMoves().sort((a,b)=>b.pow-a.pow)[0].key)}
  if(safe){c.st.health=Math.max(c.st.health,70)}
  ageUp();n++}
 S.pending=null;
 return R(c.alive?`Jumped ahead to age ${c.age}.`:`You died at ${c.age} on the way.`)}
function devMaxStats(){const c=C();for(const k of["health","mood","smarts","charm","energy"])c.st[k]=100;c.fit=100;c.stress=0;return R("Stats maxed out.")}
function devMaxBiz(){const c=C(),b=c.biz;if(!b)return R("You don't run a company.",false);b.perf=100;b.brand=100;b.up=100;if(b.hired)b.board=100;if(b.pub)b.pub.conf=100;if(b.heir)b.heir.ready=100;for(const s of b.staff){s.morale=100;s.skill=100}return R("Company bars maxed out.")}
function devLicense(){const c=C();c.license=true;return R("You now have a driver's license.")}
function devClearRecord(){const c=C();c.record=0;c.hist={};c.fugitive=false;return R("Criminal record cleared.")}
function devDiploma(){const c=C();c.ed.diploma=true;if(c.ed.stage!=="college")c.ed.stage="finished";return R("High school diploma granted.")}
/** Earns achievements for testing: one by id, "next" for the next locked one, "three" for a grouped card, "all". The cards show after the redraw. */
function devAch(k){const c=C(),L=ach().filter(a=>!ACHV.got[a.id]),pickd=k==="next"?L.slice(0,1):k==="three"?L.slice(0,3):k==="all"?L:L.filter(a=>a.id===k);
 if(!pickd.length)return R("Already earned.",false);
 for(const a of pickd){ACHV.got[a.id]={w:c.first+" "+c.last,a:c.age,l:lifeId()};achGiven.push(a)}return R(pickd.length+" earned.")}
function devAchClear(){ACHV={got:{},n:{}};delete C().ach;achQ=[];return R("All achievements cleared. Any that this life already meets come straight back.")}
/** For testing how age slows learning: put every skill at the same level, and give this year's classes back. */
function devSkills(n){const c=C();for(const k in c.skills)c.skills[k]=n;(c.actor??={skill:0,renown:0,credits:[],agent:null}).skill=n;fightF().skill=n;if(c.dir)c.dir.skill=n;if(!n)c.mart={};return R(`Every skill is now ${n}.`)}
function devClasses(){const c=C();c.yr.uses={};c.st.energy=100;return R("Classes, hobbies and energy are back for this year.")}
function devClearEvent(){if(!S.pending)return R("No event is waiting.",false);S.pending=null;return R("Event dismissed.")}
function devSocTier(k){if(!SOC_TIERS[k])return R("Pick a level.",false);const s=soc();s.tier=k;return R(`Social media potential set to ${SOC_TIERS[k].name}.`)}
function devSocBreak(){const s=soc();s.broke=false;s.forceBreak=true;return R("Your next post will blow up.")}
function devFame(v){const c=C();if(v==="off"){delete c.fameDev;return R(`Fame is back to normal: ${fameWord()} (${fame()}/100).`)}c.fameDev=Math.max(0,Math.min(100,+v||0));return R(`Fame set to ${fameWord()} (${fame()}/100).`)}
function devChildActor(){return childActorOffer(true)?R("Child actor event ready."):R("Requires age 6–8, a living parent and no previous offer or waiting event.",false)}
function devSaga(){const c=C(),a=c.actor??={skill:0,renown:0,credits:[],agent:null};if(a.universe?.stage==="signed")return R("You're already under a franchise contract.",false);if(c.age<18)return R("You need to be 18.",false);
 a.universe={i:ri(0,UNIVERSES.length-1),h:null,star:true,open:false,stage:"offered",n:0,total:0,long:ri(10,12),rate:px(2000000),share:1,exclusive:false,pop:50,fans:0,last:c.age,history:[]};return R("A franchise offer is waiting under Actor → Franchise.")}
// Every bar casting looks at, for testing parts that ask for one.
const DEV_BARS={charm:"Max charm",smarts:"Max smarts",fit:"Max fitness",health:"Max health",mood:"Max mood",karma:"Max karma",energy:"Max energy",looks:"Max looks",stress:"No stress",rep:"Max standing"};
function devCastBar(k){const c=C(),all=k==="all"||k==="none",v=k==="none"?0:100;
 for(const b of all?Object.keys(DEV_BARS):[k]){if(["fit","karma","looks"].includes(b))c[b]=v;else if(b==="stress")c.stress=100-v;else if(b==="rep"){if(k!=="none")(c.actor??={skill:0,renown:0,credits:[],agent:null}).rep=100}else if(!(k==="none"&&b==="health"))c.st[b]=v}
 if(k==="none")c.st.health=20;return R(k==="all"?"Every casting bar is maxed out.":k==="none"?"Casting bars are at their lowest. Health is 20 so you survive.":DEV_BARS[k]+": done.")}
/** Judge career shortcuts: get the papers, take any seat, load any case or hearing, and bring back anything that normally takes years. */
function devLaw(){const c=C();if(!hasDeg("jd"))c.ed.degrees.push({id:"jd",name:"Law Degree",field:"Law",level:4});c.ed.diploma=true;c.lic.law=true;c.exp.legal=Math.max(c.exp.legal||0,6);judD();return R("Law degree, bar exam and 6 years of legal work: done.")}
let devCards=null;
// The news cards a shortcut raises, shown once the console closes.
function devJudge(x){const[k,v]=String(x||"").split("|"),c=C(),d=judD(),news=f=>{const o=NEWS;NEWS=[];NOTICES.length=0;try{f();newsCards([])}finally{NEWS=o}devCards=NOTICES.splice(0)};if(c.prison)return R("Get out of prison first.",false);if(c.age<18)return R("Jump to age 30 first.",false);
 if(k==="papers")return devLaw();if(k==="seat"){const r=Math.max(0,Math.min(3,+v||0));if(c.age<JUD.need[r][0])return R("Jump to age "+JUD.need[r][0]+" first.",false);if(c.age>=75)return R("Judges must step down at 75.",false);devLaw();c.record=0;d.know=Math.max(d.know,[45,55,70,80][r]);d.rep=Math.max(d.rep,[35,50,65,80][r]);judSeatTake(r);return R("You are now "+aOrAn(JUD.rank[r])+" "+JUD.rank[r]+".")}
 if(k==="max"){d.know=100;d.rep=100;d.trust=100;d.cc=0;judBar();for(const p of[...d.staff,...d.bar])p.rel=100;return R("Judge bars are maxed out.")}
 if(!onBench())return R("Take a seat on the bench first.",false);const low=judRank()<2,need=()=>R("Only local and trial judges hear these. Take one of those seats.",false);
 if(k==="docket"){d.docket=[];c.yr=newYear();judDocket();return R("New docket, and every yearly limit is reset.")}
 if(k==="case"){if(!low)return need();const id=String(x).split("|")[2]||document.getElementById("devcase")?.value,q=judCase(judRank(),judT(id)?id:null);d.docket.unshift(q);return R("Added "+judName(q)+" to your trials.")}
 if(k==="hears"){if(!low)return need();for(const t of["bail","war","vio","fta","cont"])judHearing(d.docket,t);for(let i=0,n=0;i<60&&n<3;i++)if(judHearing(d.docket,"hear"))n++;return R("Added one of every kind of hearing.")}
 if(k==="test"){if(S.pending)return R("Answer the event on screen first.",false);judTest(Math.max(0,Math.min(JUD.eth.length-1,+(String(x).split("|")[2]??document.getElementById("devtest")?.value)||0)));dev.open=false;return R("Test of character sent.")}
 if(k==="term"){if(S.pending)return R("Answer the event on screen first.",false);if(!JUD.term[judRank()])return R("Supreme Court seats have no term.",false);judTerm();dev.open=false;return R("Your term is up.")}
 if(k==="back"){const w=d.wait.find(w=>w.k===v)||(e=>e&&{k:v,id:e.id,p:d.people.find(p=>p.n===e.n)?.id,t:e.t,v:e.v,r:pick(["new","sent","harm","ok"]),why:"",wrong:ch(.5),g:e.v==="G",x:"A box of old files turned up, and the last page settled it."})(d.log.find(e=>["G","L"].includes(e.v)));if(!w)return R("Convict someone first.",false);d.wait=d.wait.filter(x=>x!==w);const keep=d.wait;d.wait=[{...w,due:c.age}];news(judLater);d.wait=keep.concat(d.wait);dev.open=false;return R(v==="appeal"?"The appeal came back.":"The truth came out.")}
 if(k==="board"){d.cc=Math.max(3,d.cc||0);d.ccAge=null;for(let i=0;i<40&&d.ccAge==null;i++)news(judCommission);dev.open=false;return R("The conduct board has ruled.")}
 return R("Pick a shortcut.",false)}
function devMaxDir(){const d=dirD();d.skill=100;d.rep=100;d.renown=Math.max(d.renown,90);d.cold=0;while(dirFeatures(d)<3)d.credits.push({title:["First Light","Second Wind","Third Rail"][dirFeatures(d)],genre:"Drama",tv:false,season:0,tier:1,age:C().age-1,q:80,pop:70,box:px(4000000),budget:px(1500000),take:px(500000),fee:0,share:0,sharePay:0,pay:0,hit:true,cast:[{role:"Lead",n:"Avery Hale",perf:80}]});if(d.proj){d.proj.mor=100;for(const m of d.proj.cast)if(m.a)m.a.perf=100}return R("Director bars maxed out. Three past films were added so every script is open.")}
function devMus(k){const c=C();if(c.age<10||c.prison)return R("Music shortcuts need age 10 and freedom.",false);const m=c.mus||musNew("pop","singer");
 if(k==="max"){m.craft=m.write=m.perf=100;c.skills.music=100;return R("Music skills are at 100.")}
 if(k==="star"){m.craft=m.write=m.perf=90;m.pop=85;m.resp=80;musSync(m);return R("You're a star.")}
 if(k==="songs"){while(m.songs.length<14)m.songs.unshift({id:++m.sid,t:musTitleFor(m,"love"),theme:"love",q:musSongQ(m,"love")});return R("Your songbook is full of songs.")}
 if(S.pending)return R("Answer the event that's waiting first.",false);
 if(k==="event"){const L=MUS_EV.filter(e=>e.need(m));if(!L.length)return R("No music event fits yet. Make me a star first.",false);musQueue(m,pick(L));return R("A music event is waiting.")}
 queueP({kind:"musp",ctx:{id:"award",cat:"Album of the Year",t:"Dev Songs",crit:88,tier:3},cat:"Golden Needle Awards",title:"You're nominated",tone:"friend",text:"\"Dev Songs\" put you up for Album of the Year.",choices:opts("Go to the ceremony","Stay home")});return R("A nomination is waiting.")}
function devLux(k){const c=C();if(c.age<18||c.prison)return R("Luxury shortcuts need an adult who is free.",false);const l=lux2();
 if(k==="cash"){c.money+=5e7;return R("Added "+money(5e7)+".")}
 if(k==="ready"){if(!l.orders.length)return R("Nothing is on order.",false);for(const o of l.orders)o.left=0;return R("Your commissions are ready.")}
 if(S.pending)return R("Answer the event that's waiting first.",false);if(!l.soc)l.soc={k:0,standing:50,owed:1,since:c.age,favorAge:-9};const was=S.pq?.length;for(let i=0;i<40&&!S.pending;i++)luxEvents();return S.pending?R("Something needs your decision."):R("Nothing happened this time.")}
function devMob(k){const c=C();if(c.age<18||c.prison)return R("Mafia shortcuts need an adult who is free.",false);
 if(k==="join"){if(mobIn())return R("You're already in a family.",false);mobNew(0);return R("You're in the "+MOB.family[0][0]+" family.")}
 if(!mobIn())return R("Join a family first.",false);
 if(k==="rank"){mobPromote();c.mob.respect=Math.max(c.mob.respect,70);return R("You're now "+mobTitle()+".")}
 if(S.pending)return R("Answer the event that's waiting first.",false);mobQueue(pick(MOB_EV));return R("Something needs your decision.")}
function devDlr(k){const c=C();if(c.age<18||c.prison)return R("Dealer shortcuts need an adult who is free.",false);
 if(!c.dlr)dlrNew();c.dlr.quit=false;
 if(k==="cool"){c.dlr.heat=0;return R("Nobody is looking for you.")}
 if(k==="event"){if(S.pending)return R("Answer the event that's waiting first.",false);dlrQueue(pick(DLR_EV));return R("Something needs your decision.")}
 Object.assign(c.dlr,{moved:px(4e7),respect:90,heat:0,crew:{look:true,run:true,law:true}});c.money+=px(2e5);dlrPrices();return R("The whole city buys from you.")}
function devHus(k){const c=C();if(c.age<12||c.prison)return R("Hustle shortcuts need someone 12 or older who is free.",false);
 if(!c.hust)husNew();c.hust.quit=false;
 if(k==="event"){if(S.pending)return R("Answer the event that's waiting first.",false);husQueue(pick(HUS_EV.filter(e=>!e.adult||c.age>=18)));return R("Something needs your decision.")}
 Object.assign(c.hust,{cred:90,skill:90,heat:0,spot:3,kit:{cart:true,amp:true,look:true},days:Math.max(1,c.hust.days)});return R("Everyone on the street knows you.")}
function devAst(k){const c=C();if(c.age<26||c.prison)return R("Space shortcuts need someone 26 or older who is free.",false);
 if(k==="star"){astJoin();const a=c.astro||astNew();Object.assign(a,{stage:"active",since:c.age,tech:90,body:90,nerve:90,team:90,standing:90,flights:Math.max(2,a.flights),dose:0,seat:null});c.st.health=Math.max(c.st.health,90);c.fit=Math.max(c.fit,85);return R("You're a veteran astronaut.")}
 if(!astActive())return R("Join the program first.",false);if(S.pending)return R("Answer the event that's waiting first.",false);
 if(k==="event"){astQueue(pick(AST_EV.filter(e=>!e.need||e.need(c.astro))));return R("Something needs your decision.")}
 c.astro.seat={k:"moon",i:0,good:0};astPhase();return R("You're on the pad.")}
function devModl(k){const c=C();if(c.age<16||c.prison)return R("Modeling shortcuts need someone 16 or older who is free.",false);
 if(!c.modl)modlNew();c.modl.quit=false;
 if(k==="event"){if(S.pending)return R("Answer the event that's waiting first.",false);modlQueue(pick(MODL_EV.filter(e=>!e.adult||c.age>=18)));return R("Something needs your decision.")}
 Object.assign(c.modl,{agency:3,rep:85,book:85,poise:85,fans:75});c.looks=Math.max(c.looks,90);modlOffers();return R("The cameras love you.")}
function devPrd(k){const c=C();if(c.age<16||c.prison)return R("Producing shortcuts need someone 16 or older who is free.",false);
 if(k==="money"){c.money+=px(1e6);return R("The studio fund is full.")}
 if(!c.prod)prdNew("pop");c.prod.quit=false;
 if(k==="event"){if(S.pending)return R("Answer the event that's waiting first.",false);prdQueue(pick(PRD_EV));return R("Something needs your decision.")}
 Object.assign(c.prod,{ear:90,rep:85,net:85,room:3});prdOffers();return R("Everyone wants you now.")}
function devAth(k){const c=C();if(c.age<18||c.prison)return R("Sports shortcuts need an adult who is free.",false);
 if(k==="event"){if(!athActive())return R("Turn pro first.",false);if(S.pending)return R("Answer the event that's waiting first.",false);athQueue(pick(ATH_EV.filter(e=>!e.need||e.need())));return R("Something needs your decision.")}
 if(k==="season"){if(!athActive())return R("Turn pro first.",false);athSeason();return R(c.ath.log[0].line)}
 const s=ATH.sport[k];if(!s)return R("No such sport.",false);const a=athNew(k,s.pos[0]);a.ovr=88;a.pot=95;a.fans=60;athGoPro(a);if(!s.ind){const t=athTeam();athJoin(a,{team:t,str:70,sal:athSalary(a,1),yrs:4})}else a.rank=12;return R("You're a star now.")}
function devPol(k){const c=C();if(c.age<18||c.prison)return R("Politics shortcuts need an adult who is free.",false);const p=polNew();
 if(k==="dirty"){p.dirty+=5;return R("There's now something to find.")}
 if(k==="polls"){if(!p.run)return R("Launch a campaign first.",false);p.run.boost+=80;polPoll();return R("The polls love you.")}
 if(k==="event"){if(p.office==null)return R("Take an office first.",false);if(S.pending)return R("Answer the event that's waiting first.",false);polQueue(pick(POL_EV.filter(e=>e.min<=p.office&&(!e.need||e.need(p)))));return R("Something needs your decision.")}
 const i=+k;p.run=null;p.promise=["econ","services"];polTake(i);p.appr=60;return R("You're now "+polName(i)+".")}
function devActorSkill(){const c=C();const a=c.actor??={skill:0,renown:0,credits:[],agent:null};a.skill=100;return R("Acting skill set to 100/100.")}
function devFameEvent(){const c=C();if(S.pending)return R("Answer the event that's waiting first.",false);if(fame()<30)return R("You need to be at least locally known (30). Set fame first.",false);
 const pool=EVENTS.filter(e=>e.requires&&e.requires.minFame!=null&&e.choices&&C().age>=e.minAge&&C().age<=e.maxAge&&meets(e.requires)&&[...tokensOf(e)].every(canBind));if(!pool.length)return R("No fame events fit right now.",false);present(pick(pool));return R("A fame event is waiting.")}
// Business testing. A business with its own way to play can add buttons through `dev` in BIZ_PLAY: {key:[label,b=>message]}.
function devBizOpen(id){const c=C(),i=bizInd(id);if(!i)return R("Pick a business.",false);if(c.age<18)return R("Jump to age 18 or older first.",false);if(!c.alive)return R("This life is over.",false);
 if(c.job)endJob();c.prison=null;c.fugitive=false;c.retired=false;c.biz=null;const b=bizCreate(i.id,bizName(i.id),1,Math.round(bizK({ind:i.id,locs:1})*3),bizPx(i.cost));b.years=1;S.pending=null;S.pq=[];return R("You now run "+b.name+", "+bizKind(i)+", for free. Capital: "+money(b.capital)+".")}
function devBizCash(){const b=C().biz;if(!b)return R("You don't run a company.",false);const n=Math.round(bizK(b)*3);b.capital+=n;return R("Company capital +"+money(n)+".")}
function devBizCo(k){const b=C().biz;if(!b||!coBuys(b))return R("This company has no rivals to buy.",false);const L=coList(b).slice().sort((x,y)=>x.n-y.n),x=L.find(y=>!coSub(y));
 if(k==="cash"){const n=coPrice(b,L[L.length-2],75);b.capital+=n;return R("Company capital +"+money(n)+".")}if(!x)return R("You own them all.",false);x.own=k==="own"?100:30;x.paid=coStakeCost(b,x,x.own);return R(b.name+" now holds "+x.own+"% of "+x.name+".")}
// Warehouses, online shops and the rules by country.
const DEV_LAND=["United States","Germany","Brazil","Sweden","India","Canada"];
function devBizSite(k){const b=C().biz;if(!b||!bizSite(b))return R("This business has no warehouse or online shop.",false);siteFix(b);
 if(k==="land"){b.at=DEV_LAND[(DEV_LAND.indexOf(b.at)+1)%DEV_LAND.length];const l=bizLaw(b);return R(b.name+" is now based in "+b.at+". Online shop: "+(bizWebMax(b)?"up to "+pctOf(bizWebMax(b))+" of sales":"not allowed")+"."+(l?" "+l[1]:""))}
 if(k==="room"){b.wh=siteNeed(b);return R("You have "+b.wh+" "+siteNames(b,b.wh)+", exactly enough.")}
 if(k==="full"){b.wh=0;b.locs=Math.max(b.locs,12);return R(b.locs+" locations and no "+siteNames(b)+".")}
 if(!bizWebMax(b))return R("This company can't sell online here.",false);const s=bizWebMax(b);if(b.web?.only)return R("Already online only.",false);b.web={lvl:4,n:b.locs*s/(1-s)};return R("The best online shop: "+pctOf(bizWebShare(b))+" of sales."+(bizCanDrop(b)?" You can go online only.":""))}
const devBizList=()=>{const b=C().biz;if(!b)return[];const own=bizPrompts().filter(x=>x.need==="p:"+b.ind||x.need?.startsWith("food:")&&foodQ(b)!=null),any=BIZ_PROMPTS.filter(x=>!own.includes(x)&&bizFits(x,b));return[...own,...any].filter(x=>!x.crew||b.staff.length)};
function devBizEvent(id){const b=C().biz;if(!b)return R("Open a business first.",false);const L=devBizList(),x=id==="next"?L[(L.findIndex(q=>q.id===dev.evt)+1)%L.length]:L.find(q=>q.id===id);if(!x)return R("Pick an event.",false);dev.evt=x.id;S.pending=null;S.pq=[];bizPrompt(x);return R("Showing \""+x.t+"\".")}
function devBizFood(k){const b=C().biz,F=FOOD_SUP[k];if(!b||!F||foodQ(b)==null)return R("This company doesn't sell food.",false);if(foodShop(b))b.play.sup=k;else for(const p of b.products)p.sup=foodSup(b,p.type,k);return R("Food now comes from "+F[0]+".")}
function devDegree(k){const c=C(),e=c.ed,i=c.biz&&bizInd(c.biz.ind),add_=(id,name,field,level)=>{if(!e.degrees.some(d=>d.id===id&&d.field===field))e.degrees.push({id,name,field,level})};
 if(k==="none"){e.degrees=[];e.degree=null}else{e.diploma=true;if(k==="field"){if(!i)return R("Open a business first.",false);add_("bachelor","Bachelor's degree",bizStudy(i)[0],3)}else add_("bachelor","Bachelor's degree","Business",3);if(k==="mba")add_("mba","MBA","Business",4);e.degree=e.degrees.at(-1).field}
 return R((k==="none"?"All degrees removed.":"Degree added.")+(i?" Know-how is now "+bizKnow(i)+"/100.":""))}
function devBizPlay(k){const b=C().biz,x=b&&bizPlayOn(b)?.dev?.[k];return x?R(x[1](b)):R("That isn't available.",false)}
// ----- Stats: set any of them low, average or high, hold them there, and open any prompt that depends on them -----
const DEV_STATS={health:"Health",mood:"Mood",smarts:"Smarts",charm:"Charm",fitness:"Fitness",energy:"Energy",stress:"Stress",karma:"Karma"};
function devPut(k,v){const c=C();if(k==="fitness")c.fit=v;else if(k==="stress"||k==="karma")c[k]=v;else{c.st[k]=v;if(k==="smarts")c.iq=v;if(k==="charm")c.looks=v}if(c.statDev&&k in c.statDev)c.statDev[k]=v}
function devStat(k,lv){if(k!=="all"&&!DEV_STATS[k])return R("Pick a stat.",false);const L=k==="all"?Object.keys(DEV_STATS):[k];
 for(const s of L)devPut(s,lv==="mid"?Math.round(statMid(s)):lv==="hi"?95:s==="health"?20:10);C().why=factors();
 return R((k==="all"?"Every stat":DEV_STATS[k])+" is now "+{lo:"low",mid:"average",hi:"high"}[lv]+(k==="all"?".":` (${statNow(k)}).`))}
/** Holding keeps every stat where it is now, year after year, to see how a whole life plays with it. */
function devHold(){const c=C();if(c.statDev){delete c.statDev;return R("Stats move on their own again.")}c.statDev={};for(const k in DEV_STATS)c.statDev[k]=statNow(k);return R("Stats will stay where they are every year.")}
const devStatEvents=()=>EVENTS.filter(e=>e.id.startsWith("sx_")||(e.choices||[]).some(x=>x.only)).sort((a,b)=>a.minAge-b.minAge||(a.title||"").localeCompare(b.title||""));
/** Opens one stat prompt at any age. It sets the stats it needs and adds the friend, partner, job or car it talks about. */
function devStatEvent(id){const c=C(),fit=devStatEvents().filter(e=>eligible(e)&&(e.id.startsWith("sx_")||e.choices.some(x=>x.only&&meets(x.requires)))),e=id==="fit"?pick(fit):devStatEvents().find(x=>x.id===id);if(!c.alive)return R("This life is over.",false);if(c.prison)return R("Not from prison.",false);if(S.pending)return R("Answer the event that's waiting first.",false);
 if(!e)return R(id==="fit"?"No stat prompt fits this life right now. Set a stat high or low first.":"Pick a prompt.",false);
 const T=tokensOf(e),r=e.requires||{},adult=(r.hasJob||T.has("boss")||T.has("coworker"))&&!c.job||(r.hasPartner||T.has("partner"))&&!partner()||(r.hasCar||T.has("car"))&&!c.car;if(adult&&c.age<18)return R("This one needs you to be 18.",false);
 for(const q of [r,...e.choices.filter(x=>x.only).map(x=>x.requires)]){for(const k in q.minStats||{})if(statNow(k)<q.minStats[k])devPut(k,Math.min(100,q.minStats[k]+10));for(const k in q.maxStats||{})if(statNow(k)>q.maxStats[k])devPut(k,Math.max(0,q.maxStats[k]-10))}
 if(T.has("friend")&&!ppl("friend").length)addFriend();if((r.hasPartner||T.has("partner"))&&!partner())c.people.push(mkPartner(loveGender()));
 if((r.hasJob||T.has("boss")||T.has("coworker"))&&!c.job){const j=JOBS.find(x=>x.id==="cashier");c.job={since:c.age,id:j.id,titles:j.titles,partTime:false,level:0,salary:j.salary,perf:55,years:0,yal:0,asked:false,emp:pick(EMP[j.emp]),sector:j.sector,grants:null,vol:false,mult:j.mult||1.3,promo:j.promo??.35,hours:"normal"};c.job.team=makeTeam(c.job)}
 if((r.hasCar||T.has("car"))&&!c.car){const k=Object.keys(CARS)[0];c.car={id:k,name:CARS[k].name,mood:CARS[k].mood,value:CARS[k].price,cond:90,miles:0}}
 settleFaces(c);const miss=[...T].find(t=>!canBind(t,e.id));if(miss)return R("This one needs a living "+miss+".",false);
 c.why=factors();present(e);return R("The prompt is open.")}
/** New classmates or coworkers, so popularity starts again from the stats you have now. */
function devCrowd(){const c=C();if(inSchool()||inCollege()){c.ed.mates=null;schoolPeople();return R("New classmates. Popularity is now "+schoolPop()+".")}
 if(c.job){c.job.team=makeTeam(c.job);return R("New coworkers. Popularity is now "+popularity()+".")}return R("You need to be in school or have a job.",false)}
/** Investment shortcuts. Market years run without aging the character; the news cards show once the console closes. */
function devInv(k){const c=C(),i=inv();if(c.age<18)return R("Jump to age 18 or older first.",false);const M=mkt(),year=f=>{const o=NEWS;NEWS=[];NOTICES.length=0;try{const r=f();newsCards([]);return r}finally{NEWS=o;devCards=NOTICES.splice(0)}},step=()=>{const r=year(invYear);c.money+=r.cash;return R(`A market year passed: stocks ${pctS(mkt().m)}, you ${signedMoney(r.ret)}, dividends and interest ${money(r.cash)}.`)};
 if(k==="next")return step();if(k==="boom"||k==="crash"){M.force=k==="boom"?.42:-.4;return R(k==="boom"?"Stocks will jump 42% next year.":"Stocks will fall 40% next year.")}
 if(k==="some"){for(const t of ["stock","stock","stock","penny","coin","fund"]){const a=pick(M.L.filter(a=>a.k===t&&a.s!=="idx"&&!i.own[a.i]));if(a){const o=i.own[a.i]={u:Math.max(1,Math.round(20000/a.p)),c:0};o.c=Math.round(o.u*a.p)}}invAdd(20000);const b=pick(M.bonds);i.bonds.push({i:"h"+M.id++,n:b.n,f:b.f,a:b.a,left:b.left,q:b.q,cp:b.cp,amt:20000,c:20000,len:b.left});return R("You now own a bit of everything.")}
 if(k==="x10"){for(const id in i.own){const a=invAsset(id);if(a){a.p=sig(a.p*10);a.h.push(a.p);if(a.h.length>6)a.h.shift()}}return R("Every stock, coin and fund you own is worth 10 times more.")}
 if(k==="bust"){const id=Object.keys(i.own)[0];if(!id)return R("You own nothing that can go to zero.",false);const h=i.own[id],a=invAsset(id);year(()=>{tell("inv",`${a.n} went to zero. Your ${money(h.u*a.p)} in it is gone.`,{h:"Down to nothing",p:60,tone:"no"})});i.loss+=h.c;delete i.own[id];tally("invbust");return R(a.n+" went to zero.")}
 if(k==="honest"||k==="crook"){i.adv=advNew(k);i.adv.bal=i.adv.put=50000;return R(advName(i.adv)+" now looks after $50,000 for you. "+(k==="crook"?"It's a scam.":"Skill "+i.adv.skill+"."))}
 if(k==="run"){const a=i.adv;if(!a)return R("Get an advisor first.",false);const n=a.bal;i.adv=null;year(()=>tell("inv",`${advName(a)} disappeared, and so did your ${money(n)}.`,{h:"Your advisor was a fraud",p:88,tone:"no"}));return R("The advisor is gone.")}
 if(k==="sell"){invTake(invAll());i.own={};i.bonds=[];i.adv=null;i.loss=0;return R("Your investments are gone, without any cash back.")}
 if(k==="coin"){if(i.coin)return R("You already have a coin.",false);const m=c.money;c.money+=px(60000);coinLaunch({n:coinName(),kind:"meme",sup:1e9,keep:40,co:false,build:px(10000),mktg:px(40000)});c.money=m;return R(i.coin.n+" is live. Open Investments to see it.")}
 if(k==="coinmoon"||k==="coindie"){const q=i.coin;if(!q)return R("Launch a coin first.",false);if(k==="coindie"){i.loss+=q.basis;year(()=>{tell("inv",`${q.n} has stopped trading. Nobody wants it any more.`,{h:"Your coin is dead",p:75,tone:"no"});coinEnd("Faded away")});return R("The coin is dead.")}coinMove(q,100);q.h.push(q.p);return R(q.n+" jumped 100 times.")}
 if(k==="coinev"){const q=i.coin;if(!q)return R("Launch a coin first.",false);if(S.pending)return R("Answer the event on screen first.",false);i.coinEv=pick(coinEvents(q));coinPrompt();dev.open=false;return R("Something happened to your coin.")}
 invTake(invAll());i.own={};i.bonds=[];S.mkt=null;mkt();return R("A brand new market. Your old investments are gone.")}
function devMil(x){const c=C(),[k,v]=String(x||"").split(":");if(c.prison)return R("Get out of prison first.",false);if(c.age<17)return R("Jump to age 18 first.",false);
 if(k==="join"){const j=JOBS.find(q=>q.id===v);if(!j||!MIL_JOB[v])return R("Pick a branch.",false);if(c.job)endJob();c.ed.diploma=true;if(c.mil)delete c.mil.dishonor;c.job={since:c.age,id:v,titles:j.titles,partTime:false,level:0,salary:j.salary,perf:70,years:2,yal:0,asked:false,emp:pick(EMP[j.emp]),sector:"military",mult:1.3,promo:0,hours:"normal"};c.job.team=makeTeam(c.job);return R(`You're now ${aOrAn(jobTitle(c.job))} ${jobTitle(c.job)} in the ${milBr(c.job).n}.`)}
 if(k==="win"||k==="hurt"||k==="discharge"||k==="die"){const p=S.pending;if(p?.kind!=="depl"||p.step!=="field")return R("Start a deployment and ship out first.",false);
  if(!p.f.mines)p.f.mines=mfLay(0);const m=k==="win"?milWin(p):milHit(p,p.f.mines[0],k);dev.open=false;if(!m.dead)devCards=[m];return R("Done.")}
 if(!isMil(c.job))return R("Join a branch first.",false);
 if(k==="promote"){if(!canPromote(c.job))return R("You're already at the top rank.",false);devCards=[milPromote()];dev.open=false;return R("Promoted.")}
 if(k==="deploy"){if(S.pending)return R("Answer the event on screen first.",false);milOrders();dev.open=false;return R("Deployment orders sent.")}
 return R("Unknown shortcut.",false)}
