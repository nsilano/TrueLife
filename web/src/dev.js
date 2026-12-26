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
function devMaxDir(){const d=dirD();d.skill=100;d.rep=100;d.renown=Math.max(d.renown,90);d.cold=0;while(dirFeatures(d)<3)d.credits.push({title:["First Light","Second Wind","Third Rail"][dirFeatures(d)],genre:"Drama",tv:false,season:0,tier:1,age:C().age-1,q:80,pop:70,box:px(4000000),budget:px(1500000),take:px(500000),fee:0,share:0,sharePay:0,pay:0,hit:true,cast:[{role:"Lead",n:"Avery Hale",perf:80}]});if(d.proj){d.proj.mor=100;for(const m of d.proj.cast)if(m.a)m.a.perf=100}return R("Director bars maxed out. Three past films were added so every script is open.")}
function devActorSkill(){const c=C();const a=c.actor??={skill:0,renown:0,credits:[],agent:null};a.skill=100;return R("Acting skill set to 100/100.")}
function devFameEvent(){const c=C();if(S.pending)return R("Answer the event that's waiting first.",false);if(fame()<30)return R("You need to be at least locally known (30). Set fame first.",false);
 const pool=EVENTS.filter(e=>e.requires&&e.requires.minFame!=null&&e.choices&&C().age>=e.minAge&&C().age<=e.maxAge&&meets(e.requires)&&[...tokensOf(e)].every(canBind));if(!pool.length)return R("No fame events fit right now.",false);present(pick(pool));return R("A fame event is waiting.")}
// Business testing. A business with its own way to play can add buttons through `dev` in BIZ_PLAY: {key:[label,b=>message]}.
function devBizOpen(id){const c=C(),i=bizInd(id);if(!i)return R("Pick a business.",false);if(c.age<18)return R("Jump to age 18 or older first.",false);if(!c.alive)return R("This life is over.",false);
 if(c.job)endJob();c.prison=null;c.fugitive=false;c.retired=false;c.biz=null;const b=bizCreate(i.id,bizName(i.id),1,Math.round(bizK({ind:i.id,locs:1})*3),bizPx(i.cost));b.years=1;S.pending=null;S.pq=[];return R("You now run "+b.name+", "+bizKind(i)+", for free. Capital: "+money(b.capital)+".")}
function devBizCash(){const b=C().biz;if(!b)return R("You don't run a company.",false);const n=Math.round(bizK(b)*3);b.capital+=n;return R("Company capital +"+money(n)+".")}
const devBizList=()=>{const b=C().biz;if(!b)return[];const own=bizPrompts().filter(x=>x.need==="p:"+b.ind||x.need?.startsWith("food:")&&foodQ(b)!=null),any=BIZ_PROMPTS.filter(x=>!own.includes(x)&&bizFits(x,b));return[...own,...any].filter(x=>!x.crew||b.staff.length)};
function devBizEvent(id){const b=C().biz;if(!b)return R("Open a business first.",false);const L=devBizList(),x=id==="next"?L[(L.findIndex(q=>q.id===dev.evt)+1)%L.length]:L.find(q=>q.id===id);if(!x)return R("Pick an event.",false);dev.evt=x.id;S.pending=null;S.pq=[];bizPrompt(x);return R("Showing \""+x.t+"\".")}
function devBizFood(k){const b=C().biz,F=FOOD_SUP[k];if(!b||!F||foodQ(b)==null)return R("This company doesn't sell food.",false);if(b.play?.snacks)b.play.sup=k;else for(const p of b.products)p.sup=foodSup(b,p.type,k);return R("Food now comes from "+F[0]+".")}
function devDegree(k){const c=C(),e=c.ed,i=c.biz&&bizInd(c.biz.ind),add_=(id,name,field,level)=>{if(!e.degrees.some(d=>d.id===id&&d.field===field))e.degrees.push({id,name,field,level})};
 if(k==="none"){e.degrees=[];e.degree=null}else{e.diploma=true;if(k==="field"){if(!i)return R("Open a business first.",false);add_("bachelor","Bachelor's degree",bizStudy(i)[0],3)}else add_("bachelor","Bachelor's degree","Business",3);if(k==="mba")add_("mba","MBA","Business",4);e.degree=e.degrees.at(-1).field}
 return R((k==="none"?"All degrees removed.":"Degree added.")+(i?" Know-how is now "+bizKnow(i)+"/100.":""))}
function devBizPlay(k){const b=C().biz,x=b&&bizPlayOn(b)?.dev?.[k];return x?R(x[1](b)):R("That isn't available.",false)}
