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
// Streaming service: start one, make it any size, and force the things that normally take years.
const DEV_STREAM={start:"Start a service",cash:"+$1B company money",s1:"1M subscribers",s50:"50M subscribers",top:"Make it number 1",world:"Open every country",offers:"New shows to license",hit:"Release a hit now",expire:"Licenses end this year",war:"Rival price war",crash:"Crash next year",event:"Next streaming event"};
function devStream(k){const c=C();let b=c.biz;
 if(k==="start"){if(b)return R("You already run a company. Sell it or step down first.",false);const stop=bizStop();if(stop)return R(stop,false);b=bizCreate("streaming",bizName("streaming"),1,stM({at:c.country},100),0,null,null,"all");return R(b.name+" is open, with "+money(b.capital)+" to spend. Find it under Occupation.")}
 if(b?.ind!=="streaming"||b.run)return R("Start a streaming service first.",false);bizPlayOn(b);const p=b.play,all=()=>{for(const n of stNew(b))p.mk[n]={s:[0,0,0],a:.3}},opened=()=>Object.keys(p.mk);
 if(k==="cash"){b.capital+=stM(b,1000);return R("Company money is now "+money(b.capital)+".")}
 if(k==="world"){all();return R("Open in all "+opened().length+" countries.")}
 if(k==="offers"){stOffers(b);return R(p.offers.length+" new shows are up for license.")}
 if(k==="hit"){const x={t:stOwnName(b,"Drama",0),g:"Drama",film:0,bud:2,star:1,sn:1,cost:0};stRelease(b,x);const t=p.titles.at(-1);t.q=92;t.pop=95;return R(t.t+" is out, with a quality of 92.")}
 if(k==="expire"){const L=p.titles.filter(t=>!t.mine);if(!L.length)return R("You have no licensed shows.",false);for(const t of L)t.left=1;return R(L.length+" licenses end when this year does.")}
 if(k==="war"){for(const r of p.riv)r.lv=.7;return R("Every rival cut its prices by 30%.")}
 if(k==="crash"){p.boom=1;return R("The servers will crash next year.")}
 if(k==="event"){if(S.pending)return R("Answer the event that's waiting first.",false);const L=bizPrompts().filter(x=>BIZ_PLAY.streaming.prompts.includes(x)||x.id.startsWith("own_streaming"));dev.stream=((dev.stream??-1)+1)%L.length;bizPrompt(L[dev.stream]);return R("Event "+(dev.stream+1)+" of "+L.length+" is waiting.")}
 // Sizes. A service that is too big for its countries opens the rest, and rivals make room.
 const want=k==="top"?Math.max(0,...p.riv.map(stRivalSubs))*1.1:k==="s50"?5e7:1e6,room=()=>stSum(opened().map(n=>stRoom(b,n)));if(want>room()*.4)all();const share=want/room();
 for(const n of opened()){const x=stRoom(b,n)*share,riv=stSum(p.riv.map(r=>stRivalIn(r,n))),left=stRoom(b,n)-x;p.mk[n]={...p.mk[n],s:[x*.4,x*.45,x*.15],a:Math.max(p.mk[n].a,Math.min(.9,.2+share*2))};delete p.mk[n].w;if(riv>left)for(const r of p.riv)if(r.s[n])r.s[n]*=left/riv}
 b.rev=stYear(b,bizMarket(),false).sales;b.capital=Math.max(b.capital,Math.round(b.rev*.3));return R(b.name+" has "+stN(stSubs(b))+" subscribers and is number "+stRank(b)+" in the world.")}
