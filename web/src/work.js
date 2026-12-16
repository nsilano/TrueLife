// ----- Workplace: coworkers, supervisor, hours, HR · vehicle menu -----
const WORK_ACTS={
 befriend:["Befriend","Befriend {h}","handshake"],compliment:["Compliment","Pay {h} a compliment","wink"],convo:["Conversation","Have a conversation with {h}","chat"],
 deal:["Deal","Sell something to {h}","shades"],gift:["Gift","Give {h} a gift ($100)","gift"],insult:["Insult","Insult {h}","angry"],prank:["Prank","Prank {h}","clown"],
 promotion:["Promotion","Ask {h} for a promotion","chart"],raise:["Raise","Ask {h} for a raise","coin"],rumor:["Rumor","Start a rumor about {h}","devil"],
 seduce:["Seduce","Try to seduce {h}","heart"],spend:["Spend Time","Spend time with {h}","clock"]};
const HOURS={light:{name:"Reduced hours",sub:"Pay −25% · less stress",m:.75},normal:{name:"Standard hours",sub:"Regular pay and stress",m:1},heavy:{name:"Overtime",sub:"Pay +20% · more stress, better performance",m:1.2}};
const hisher=p=>p.g==="male"?"him":"her";
function mkTeamMember(j,boss){const c=C(),g=ch(.5)?"male":"female";
 const p=mkPerson(boss?"boss":"coworker",g,boss?ri(30,58):ri(19,62),null,boss?ri(30,55):ri(25,62));
 p.occ=boss?"Supervisor":j.titles[ri(0,Math.min(j.titles.length-1,(j.level||0)+1))];p.income=undefined;return p}
function makeTeam(j){const n=j.partTime?ri(3,5):ri(5,8),t=[mkTeamMember(j,true)];for(let i=0;i<n;i++)t.push(mkTeamMember(j,false));return t}
function teamOf(){const j=C().job;if(!j)return[];if(!j.team||!j.team.length)j.team=makeTeam(j);if(!j.hours)j.hours="normal";return j.team}
const boss=()=>teamOf().find(p=>p.rel==="boss");
const isTeam=p=>p&&(p.rel==="boss"||p.rel==="coworker");
const popularity=()=>{const t=teamOf().filter(p=>p.rel==="coworker");return t.length?Math.round(t.reduce((s,p)=>s+p.close,0)/t.length):0};
function dropMember(id,why){const j=C().job,t=teamOf(),i=t.findIndex(p=>p.id===id);if(i<0)return;const old=t[i];t.splice(i,1);t.push(mkTeamMember(j,old.rel==="boss"));return old}
function tickTeam(){const j=C().job;if(!j)return;const t=teamOf();
 for(const p of t.slice()){p.age++;p.close=clamp(p.close+ri(-4,2)+(p.close<40?1:0));if(ch(p.rel==="boss"?.06:.12))dropMember(p.id)}}
function workActions(p){const c=C();if(c.prison||!isTeam(p))return[];
 const l=["befriend","compliment","convo","deal","gift","insult","prank"];if(p.rel==="boss")l.push("promotion","raise");l.push("rumor");
 if(c.age>=18&&p.age>=18)l.push("seduce");l.push("spend");return l}
function attracted(p){const o=C().orient||"straight",c=C();return o==="bi"||(o==="gay"?p.g===c.g:p.g!==c.g)}
function setHours(h){const c=C(),j=c.job;if(!j)return R("You don't have a job.",false);if(!HOURS[h])return R("Pick your hours.",false);teamOf();
 if(j.hours===h)return R("You already work "+HOURS[h].name.toLowerCase()+".",false);
 return act(0,()=>{j.salary=Math.round(j.salary*HOURS[h].m/HOURS[j.hours].m);const was=j.hours;j.hours=h;
  return R(h==="heavy"?`You signed up for overtime. Your salary is now ${money(j.salary)} a year.`:h==="light"?`You cut back your hours. Your salary is now ${money(j.salary)} a year.`:`You went back to standard hours. Your salary is now ${money(j.salary)} a year.`)})}
function reportHR(id){const c=C(),j=c.job,p=person(id);if(!j||!isTeam(p)||!teamOf().includes(p))return R("They're not around anymore.",false);
 return act(0,()=>{const n=p.first;
  if(p.close<40&&ch(.6)){dropMember(id);add("mood",4);j.perf=clamp(j.perf+2);return R(`You reported ${n} to HR. After an investigation, ${n} was let go.`)}
  if(ch(.2)&&p.close<40){closer(id,-10);return R(`HR looked into it and issued ${n} a warning.`)}
  closer(id,-15);j.perf=clamp(j.perf-ri(3,7));add("mood",-4);return R(`HR found nothing. ${n} knows it was you, and things are awkward now.`)})}
function workInteract(a,id){const c=C(),j=c.job,p=person(id);
 if(!j||!isTeam(p)||!teamOf().includes(p))return R("They're not around anymore.",false);if(!workActions(p).includes(a))return R("You can't do that.",false);
 const n=p.first,b=p.rel==="boss",him=hisher(p),charm=c.st.charm;
 switch(a){
 case"spend":return act(10,()=>{closer(id,ri(4,9));add("mood",ri(1,3));return R(pick([`You had lunch with ${n}.`,`You and ${n} grabbed coffee and talked shop.`,`You and ${n} stayed late chatting after the office emptied.`]))});
 case"convo":if(p.talked===c.age)return R(`You already had a real conversation with ${n} this year.`,false);
  return act(0,()=>{p.talked=c.age;const good=ch(.55+(charm-50)/200+(p.close-50)/250);closer(id,good?ri(3,7):-ri(1,4));
   return R(good?`You and ${n} had a great chat by the water cooler.`:`You tried to chat with ${n}, but ${him==="him"?"he":"she"} kept staring at ${him==="him"?"his":"her"} screen.`)});
 case"compliment":return act(0,()=>{if(ch(.6+(charm-50)/250)){closer(id,ri(3,8));return R(`You complimented ${n}'s work and ${him==="him"?"he":"she"} beamed.`)}closer(id,-2);return R(`You complimented ${n}. It came out weird and ${him==="him"?"he":"she"} backed away slowly.`)});
 case"befriend":return act(0,()=>{
  if(!ch(.3+(charm-50)/200+p.close/250)){closer(id,-2);return R(`You tried to befriend ${n}. ${him==="him"?"He":"She"} was polite, but not interested.`)}
  closer(id,ri(8,15));
  if(!b&&p.close>=60){const t=teamOf(),i=t.findIndex(x=>x.id===id);t.splice(i,1);t.push(mkTeamMember(j,false));delete p.liveIn;p.rel="friend";p.met=c.age;C().people.push(p);S.friendsMade++;add("mood",6);
   return R(`You and ${n} hit it off. You're real friends now!`)}
  return R(`You and ${n} are getting along much better.`)});
 case"deal":if(p.dealt===c.age)return R(`You already pitched ${n} this year.`,false);
  return act(0,()=>{p.dealt=c.age;if(ch(.35+charm/250+p.close/300)){const amt=ri(40,400)*(b?2:1);c.money+=amt;closer(id,2);return R(pick([`You sold ${n} some old gadgets and made ${money(amt)}.`,`${n} bought your homemade merch for ${money(amt)}.`,`You flipped a "can't-miss deal" to ${n} and pocketed ${money(amt)}.`]))}
   closer(id,-4);return R(`You tried to sell ${n} something. ${him==="him"?"He":"She"} wasn't buying it.`)});
 case"gift":if(c.money<100)return R("A gift costs $100.",false);
  return act(0,()=>{c.money-=100;closer(id,ri(6,12));if(b)j.perf=clamp(j.perf+3);return R(b?`You gave ${n} a gift. Suspiciously thoughtful, but it worked.`:`You gave ${n} a nice gift. ${him==="him"?"He":"She"} was touched.`)});
 case"insult":return act(0,()=>{closer(id,-ri(10,20));
  if(b&&ch(.3)&&j.perf<70){c.job=null;add("mood",-10);return R(`You insulted ${n}, your supervisor. You were fired on the spot.`)}
  if(ch(.3)){j.perf=clamp(j.perf-ri(5,10));add("mood",-3);return R(`You insulted ${n}. HR got involved and it's going on your record.`)}
  add("mood",2);return R(`You insulted ${n}. It felt good for about eleven seconds.`)});
 case"prank":return act(0,()=>{if(ch(.5)){closer(id,ri(4,9));add("mood",4);return R(pick([`You hid ${n}'s stapler in a cup of gelatin. ${him==="him"?"He":"She"} laughed for a full minute.`,`You covered ${n}'s desk in sticky notes. It was a hit.`]))}
   closer(id,-ri(6,14));j.perf=clamp(j.perf-ri(3,7));add("mood",-2);return R(`Your prank on ${n} fell flat. Someone mentioned it to management.`)});
 case"promotion":return promo(Math.round((p.close-50)/3)/100);
 case"raise":if(j.raised)return R("You already asked for a raise this year.",false);
  return act(0,()=>{j.raised=true;const pr=j.perf>=60?.2+(j.perf-60)/120+(p.close-50)/300:.05;
   if(ch(pr)){const k=ri(4,10);j.salary=Math.round(j.salary*(100+k)/100);add("mood",6);return R(`${n} approved a ${k}% raise! You now earn ${money(j.salary)} a year.`)}
   j.perf=clamp(j.perf-2);add("mood",-3);return R(`You asked ${n} for a raise. "Budgets are tight," ${him==="him"?"he":"she"} said.`)});
 case"rumor":return act(0,()=>{
  if(ch(.45)){dropMember(id);add("mood",3);return R(b?`The rumor spread and ${n} was reassigned. You have a new supervisor.`:`The rumor about ${n} took off. ${him==="him"?"He":"She"} left the company soon after.`)}
  closer(id,-ri(15,30));j.perf=clamp(j.perf-ri(4,10));add("mood",-4);
  if(ch(.15)&&j.perf<60){c.job=null;return R(`Your rumor about ${n} traced back to you. You were fired.`)}
  return R(`Your rumor about ${n} traced back to you. Everyone is giving you the cold shoulder.`)});
 case"seduce":if(partner())return R("You're already in a relationship.",false);if(!attracted(p))return R(`${n} isn't who you're looking for.`,false);
  return act(0,()=>{if(ch(.15+(charm-50)/150+(c.looks-50)/250+(p.close-50)/200)){const t=teamOf(),i=t.findIndex(x=>x.id===id);t.splice(i,1);t.push(mkTeamMember(j,b));
    p.rel="partner";p.close=clamp(ri(55,70));p.income=ri(25,90)*1000;p.met=c.age;c.people.push(p);add("mood",10);glow(5);return R(`${n} said yes! You two are officially dating.`)}
   closer(id,-ri(6,16));add("mood",-3);if(p.close<30){j.perf=clamp(j.perf-6);return R(`${n} reported you to HR for the advance. Awkward.`)}
   return R(`You tried to seduce ${n}. ${him==="him"?"He":"She"} politely declined.`)})}
 return R("Nothing happened.",false)}

// ----- Vehicle -----
const carAge=k=>(k.yrs0||0)+(C().age-(k.bought==null?C().age:k.bought));
const carOwed=k=>k.loan||0;
const carRepairCost=k=>Math.round(k.value*.08)+200,carMaintCost=k=>Math.round(k.value*.03)+120;
function needCar(){const c=C();return c.car?null:R("You don't have a car.",false)}
function driveCar(){const c=C(),e=needCar();if(e)return e;if(!c.license)return R("You need a driver's license.",false);if(c.prison)return R("You're in prison.",false);const k=c.car;
 return act(5,()=>{const nm=carInfo(k).name;
  if(k.cond<35&&ch(.3)){const fee=Math.round(k.value*.03)+80;c.money-=fee;add("mood",-3);return R(`Your ${nm} broke down on the highway. The tow cost ${money(fee)}.`)}
  if(ch(.05+(100-k.cond)/1500+(c.habits.drink==="heavy"?.05:0))){k.cond=Math.max(5,k.cond-ri(20,40));k.value=Math.round(k.value*.85);add("health",-ri(4,12));add("mood",-6);return R(`You got into a fender bender in your ${nm}. You're shaken, and so is the car.`)}
  if(ch(.08)){const f=ri(80,250);c.money-=f;add("mood",-2);return R(`You were pulled over in your ${nm} for speeding. The ticket was ${money(f)}.`)}
  add("mood",ri(3,7));calm(6);add("stress",-5);return R(pick([`You took your ${nm} out on a long, open road.`,`You rolled the windows down and drove with the radio up.`,`You drove to the coast and back for no reason at all.`]))})}
function maintainCar(){const c=C(),e=needCar();if(e)return e;const k=c.car,cost=carMaintCost(k);if(k.cond>=95)return R("It's running perfectly already.",false);if(c.money<cost)return R(`Scheduled maintenance costs ${money(cost)}.`,false);
 return act(0,()=>{c.money-=cost;k.cond=Math.min(100,k.cond+ri(12,22));return R(`You paid ${money(cost)} for scheduled maintenance. It's running smoother.`)})}
function payOffCar(){const c=C(),e=needCar();if(e)return e;const k=c.car;if(!k.loan)return R("You don't owe anything on it.",false);if(c.money<=0)return R("You don't have any cash.",false);
 return act(0,()=>{const p=Math.min(k.loan,c.money);c.money-=p;k.loan-=p;if(k.loan<=0){k.loan=0;k.pay=0;return R(`You paid off your car loan: ${money(p)}.`)}return R(`You paid ${money(p)} toward your car loan. ${money(k.loan)} left.`)})}
function abandonCar(){const c=C(),e=needCar();if(e)return e;const k=c.car;
 return act(0,()=>{const nm=carInfo(k).name.toLowerCase();let m=`You left your ${nm} on a quiet street and walked away.`;if(k.loan){c.money-=k.loan;m+=` The bank still collected ${money(k.loan)} from you.`}add("karma",-3);c.car=null;return R(m)})}
function scrapCar(){const c=C(),e=needCar();if(e)return e;const k=c.car;
 return act(0,()=>{const nm=carInfo(k).name.toLowerCase(),pay=Math.round(k.value*.1)+150,net=pay-(k.loan||0);c.money+=net;c.car=null;return R(`You sent your ${nm} to the scrapyard for ${money(pay)}${k.loan?`, and the loan took ${money(k.loan)} of it`:""}.`)})}
function giftCar(id){const c=C(),e=needCar();if(e)return e;const k=c.car,p=person(id);if(!p||!p.alive||p.rel==="pet"||p.age<16)return R("Pick someone who can drive.",false);if(k.loan)return R("Pay off the loan before you give it away.",false);
 return act(0,()=>{const nm=carInfo(k).name.toLowerCase();c.car=null;closer(id,ri(25,40));add("mood",6);add("karma",3);return R(`You gave your ${nm} to ${p.first}. ${p.g==="male"?"He":"She"} was speechless.`)})}
