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
 case"spend":if(p.spent===c.age)return R(`You already spent time with ${n} this year.`,false);return act(10,()=>{p.spent=c.age;closer(id,ri(4,9));add("mood",ri(1,3));return R(pick([`You had lunch with ${n}.`,`You and ${n} grabbed coffee and talked shop.`,`You and ${n} stayed late chatting after the office emptied.`]))});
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
   if(ch(pr)){const k=ri(4,10),os=j.salary;j.salary=Math.round(j.salary*(100+k)/100);add("mood",6);return R(`${n} approved a ${k}% raise! You now earn ${money(j.salary)} a year.`,true,payModal("raise",j,jobTitle(j),os))}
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
function driveCar(){const c=C(),e=needCar();if(e)return e;{const L=yrLimit("drive",2,"gone for a long drive");if(L)return L}if(!c.license)return R("You need a driver's license.",false);if(c.prison)return R("You're in prison.",false);const k=c.car;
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
 return act(0,()=>{const nm=carInfo(k).name.toLowerCase();let m=`You left your ${nm} on a quiet street and walked away.`;if(k.loan){c.money-=k.loan;m+=` The bank still collected ${money(k.loan)} from you.`}add("karma",-3);dropCar();return R(m)})}
function scrapCar(){const c=C(),e=needCar();if(e)return e;const k=c.car;
 return act(0,()=>{const nm=carInfo(k).name.toLowerCase(),pay=Math.round(k.value*.1)+150,net=pay-(k.loan||0);c.money+=net;dropCar();return R(`You sent your ${nm} to the scrapyard for ${money(pay)}${k.loan?`, and the loan took ${money(k.loan)} of it`:""}.`)})}
function giftCar(id){const c=C(),e=needCar();if(e)return e;const k=c.car,p=person(id);if(!p||!p.alive||p.rel==="pet"||p.age<16)return R("Pick someone who can drive.",false);if(k.loan)return R("Pay off the loan before you give it away.",false);
 return act(0,()=>{const nm=carInfo(k).name.toLowerCase();dropCar();closer(id,ri(25,40));add("mood",6);add("karma",3);return R(`You gave your ${nm} to ${p.first}. ${p.g==="male"?"He":"She"} was speechless.`)})}

// ----- Property ownership: amenities, tenants, parties, gifting (a "ref" is "home" or an index into c.props) -----
const AMEN=[
 {id:"sauna",name:"Sauna",base:18000,use:{health:3,stress:-8},say:"You sweated out the week's stress in your sauna."},
 {id:"bar",name:"Cocktail bar",base:12000,use:{mood:5},say:"You mixed a round of cocktails at your home bar."},
 {id:"tennis",name:"Tennis court",base:45000,use:{fit:4,mood:3},say:"You played a few sets on your tennis court."},
 {id:"smoke",name:"Smokehouse",base:9000,use:{mood:3},say:"You smoked a rack of ribs in your smokehouse. The neighbors noticed."},
 {id:"tether",name:"Tetherball court",base:2000,use:{mood:2,fit:1},say:"You played tetherball until you got dizzy."},
 {id:"pool",name:"Swimming pool",base:40000,use:{fit:2,stress:-4,mood:4},say:"You swam laps in your own pool."},
 {id:"theater",name:"Home theater",base:35000,use:{mood:6},say:"You watched a movie in your private theater."},
 {id:"gym",name:"Home gym",base:15000,use:{fit:4,health:1},say:"You worked out in your home gym with no one watching."},
 {id:"hottub",name:"Hot tub",base:9000,use:{stress:-7,mood:3},say:"You soaked in the hot tub under the stars."},
 {id:"library",name:"Library",base:14000,use:{smarts:3,stress:-3},say:"You curled up in your library with a good book."},
 {id:"game",name:"Game room",base:11000,use:{mood:5},say:"You spent the evening in your game room."},
 {id:"cellar",name:"Wine cellar",base:25000,use:{mood:4},say:"You opened something very old and very expensive."},
 {id:"green",name:"Greenhouse",base:8000,use:{health:1,mood:2,stress:-3},say:"You pottered around your greenhouse."},
 {id:"bowling",name:"Bowling alley",base:60000,use:{mood:6,fit:1},say:"You bowled a few frames in your private alley."},
 {id:"spa",name:"Spa room",base:30000,use:{stress:-10,health:2},say:"You booked yourself a full spa day, at home."}];
// Party incidents. fx keys: mood health smarts charm stress fit karma money record cond. chance/failFx/failR make a choice risky.
const PARTY=[
 {t:"One of your guests has overdosed.",c:[
  {t:"Take them to the hospital",fx:{karma:4,mood:-2,money:-400},r:"You rushed them to the hospital. They'll be okay, and you were a hero."},
  {t:"Kick them out",chance:.6,fx:{karma:-6,mood:-2},r:"You shoved them out the door. They were picked up by a friend.",failFx:{karma:-12,mood:-12,stress:12},failR:"You kicked them out and they collapsed on the lawn. Someone called an ambulance. You feel terrible."}]},
 {t:"Two guests are about to throw punches in your living room.",c:[
  {t:"Break it up",chance:.65,fx:{mood:3,karma:2},r:"You stepped between them and talked them down. Everyone clapped.",failFx:{health:-7,mood:-3},failR:"You stepped between them and took an elbow to the face."},
  {t:"Let them fight",fx:{mood:2,cond:-5},r:"They wrecked a coffee table and made up an hour later."},
  {t:"Join in",chance:.8,fx:{health:-8,mood:4,stress:-4},r:"You threw a punch for fun. It was a great night, and you have a black eye.",failFx:{health:-12,record:1,mood:-4},failR:"The police arrived mid-swing. You were cited for disorderly conduct."}]},
 {t:"Your neighbors called the police about the noise.",c:[
  {t:"Apologize and shut it down",fx:{mood:-3},r:"You apologized and sent everyone home. The party died, but the officer smiled."},
  {t:"Ignore them",chance:.5,fx:{mood:2},r:"The officers left after a warning. The party carried on.",failFx:{money:-600,mood:-3},failR:"The police came back and wrote you a $600 noise fine."},
  {t:"Offer the officer a bribe",chance:.4,fx:{money:-1000,mood:2},r:"The officer pocketed the cash and left. The party carried on.",failFx:{record:1,money:-1000,mood:-8},failR:"The officer was NOT amused. You were arrested for attempted bribery."}]},
 {t:"A guest spilled red wine on your carpet and shattered a lamp.",c:[
  {t:"Make them pay",chance:.6,fx:{money:600,mood:-1},r:"They grumbled and Venmo'd you for the damage.",failFx:{mood:-4,cond:-3},failR:"They refused, an argument followed and the party fizzled."},
  {t:"Let it slide",fx:{karma:2,cond:-3},r:"You waved it off. The carpet will never be the same."}]},
 {t:"A very drunk guest is about to drive home.",c:[
  {t:"Take their keys",fx:{karma:5,mood:1},r:"You took their keys and ordered them a ride. They thanked you in the morning."},
  {t:"Let them drive",chance:.5,fx:{karma:-3},r:"They swerved down the road and somehow made it home.",failFx:{karma:-10,mood:-10,stress:10},failR:"They crashed into a mailbox. Nobody was hurt, but you feel responsible."}]},
 {t:"A famous influencer crashed your party.",c:[
  {t:"Take selfies",fx:{charm:3,mood:5},r:"Your party went viral. You're briefly internet famous."},
  {t:"Ask them to leave",fx:{mood:-1,karma:1},r:"You asked them to leave. They did. Nobody believed you."}]},
 {t:"You noticed a guest slipping your jewelry into their pocket.",c:[
  {t:"Confront them",chance:.6,fx:{mood:2,karma:2},r:"You made them empty their pockets. Everyone saw.",failFx:{money:-1500,mood:-5},failR:"They denied it and left. Your jewelry box is a little lighter."},
  {t:"Ignore it",fx:{money:-800,mood:-3},r:"You pretended not to see. It stings."}]},
 {t:"You found two guests locked in your bedroom.",c:[
  {t:"Kick them out",fx:{mood:1},r:"You kicked them out of your bed. Awkward."},
  {t:"Pretend you didn't see",fx:{mood:-1},r:"You quietly closed the door and went to find a snack."},
  {t:"Ask them to change the sheets",fx:{mood:3,charm:1},r:"They did. Nobody has ever laughed so hard."}]},
 {t:"The party is a huge hit and a guest asks you to say a few words.",c:[
  {t:"Give a toast",chance:.7,fx:{charm:2,mood:5},r:"Your toast got a standing ovation.",failFx:{mood:-4},failR:"You forgot your own words halfway through. Crickets."},
  {t:"Let the music play",fx:{mood:2},r:"You turned the music up and everyone danced."}]}];
const GUEST_SIZE=[8,30];
function propOf(ref){const c=C();if(ref==="home")return homeInfo().kind==="own"?c.home:null;return c.props[+ref]||null}
const propWord=p=>(p.name||homeName()||"home").toLowerCase();
const propCap=p=>Math.max(3,(p.beds||2)+3);
const propRentable=ref=>ref!=="home";
const hasTenant=(ref,p)=>ref==="home"?!!p.roomer:p.rented!==false;
const amenCost=(p,id)=>{const a=AMEN.find(x=>x.id===id);return Math.round(a.base*Math.min(3.5,Math.max(.6,p.value/600000))/500)*500};
const partyCost=p=>Math.max(300,Math.round(p.value*.0004/50)*50);
const roomRent=p=>Math.round(rentOf({value:p.value,cond:p.cond??70})*.3);
function propRows(p){return[["Property Value",money(p.value)],["Remaining Capacity",String(propCap(p)-(p.amen||[]).length)]]}
function propAsk(kind,ref){const c=C(),p=propOf(ref);if(!p)return R("You don't own that.",false);const w=propWord(p);
 const ask=o=>R("",true,null,{ask:{cat:"Property",icon:o.icon,title:o.title,desc:o.desc,rows:o.rows||[],buttons:[[o.btn,kind+"|"+ref]],a:"propact"}});
 if(kind==="party"){if(p.partyYr===c.age)return R("You already threw a party here this year.",false);const cost=partyCost(p);if(c.money<cost)return R(`A party would cost ${money(cost)}.`,false);
  return ask({icon:"party",title:"House Party",desc:`Throw a house party at your ${w}!`,rows:[["Cost",money(cost)],["Expected Guests",GUEST_SIZE[0]+"–"+GUEST_SIZE[1]]],btn:"Throw the party"})}
 if(kind==="renov"){if(p.cond==null)return R("Nothing to renovate.",false);if(p.cond>=90)return R("It's in great shape already.",false);const cost=renovCost(p);if(c.money<cost)return R(`Renovations would cost ${money(cost)}.`,false);
  return ask({icon:"wrench",title:"Renovation",desc:`Get a quote for a renovation of your ${w}.`,rows:[["Condition",condWord(p.cond)],["Cost",money(cost)]],btn:"Start the project"})}
 if(kind==="rent"){if(ref==="home"){const on=!!p.roomer;return ask({icon:"home",title:on?"End Lease":"Rent Out a Room",desc:on?"Ask your roommate to move out?":`Rent a spare room in your ${w} to a tenant.`,rows:[["Income",money(roomRent(p))+"/yr"]],btn:on?"End the lease":"Find a tenant"})}
  const on=p.rented!==false;return ask({icon:"home",title:on?"Evict Tenant":"Rent It Out",desc:on?`Stop renting out your ${w}?`:`Rent out your ${w} to a new tenant.`,rows:[["Rent",money(rentOf({value:p.value,cond:p.cond??60}))+"/yr"]],btn:on?"Evict the tenant":"Find a tenant"})}
 if(kind==="sell"){const eq=Math.round(p.value-p.mortgage);return ask({icon:"coin",title:"Sell Property",desc:`Put your ${w}${p.addr?" at "+p.addr:""} on the market.`,rows:[["Value",money(p.value)],["Mortgage",money(p.mortgage)],["You'd Get",money(eq)]],btn:"Sell it"})}
 return R("Unknown.",false)}
const renovCost=p=>Math.round(p.value*.045*(100-p.cond)/50)+500;
function propAct(token){const [k,ref]=String(token).split("|");
 if(k==="party")return throwParty(ref);if(k==="renov")return renovate(ref);if(k==="sell")return ref==="home"?sellHome():sellProp(ref);if(k==="rent")return toggleRent(ref);return R("Unknown.",false)}
function toggleRent(ref){const c=C(),p=propOf(ref);if(!p)return R("You don't own that.",false);
 return act(0,()=>{if(ref==="home"){if(p.roomer){p.roomer=false;delete p.tenant;return R("Your roommate moved out. You have the place to yourself again.")}
   p.roomer=true;p.tenant=pick([...MALE,...FEMALE])+" "+pick(LAST);add("stress",3);return R(`${p.tenant} moved into your spare room and will pay ${money(roomRent(p))} a year.`)}
  if(p.rented!==false){p.rented=false;delete p.tenant;add("mood",-2);add("karma",-1);return R(`You evicted your tenant at ${p.addr}. The place is empty now.`)}
  p.rented=true;p.tenant=pick([...MALE,...FEMALE])+" "+pick(LAST);return R(`${p.tenant} signed a lease for your ${propWord(p)} at ${p.addr}.`)})}
function inspectProp(ref){const c=C(),p=propOf(ref);if(!p)return R("You don't own that.",false);if(!hasTenant(ref,p))return R("Nobody is renting this place.",false);
 if(p.insp===c.age)return R("You already inspected this year.",false);
 return act(0,()=>{p.insp=c.age;if(!p.tenant)p.tenant=pick([...MALE,...FEMALE])+" "+pick(LAST);const t=p.tenant,x=rnd();
  if(x<.5){add("mood",1);return R(`You dropped in on ${t}. The place was spotless and the rent is always on time.`)}
  if(x<.75){const d=ri(5,15);if(p.cond!=null)p.cond=Math.max(5,p.cond-d);return R(`You dropped in on ${t} and found a hole in the wall the size of a basketball. The condition dropped.`)}
  if(x<.9){const a=ri(200,900);c.money+=a;add("stress",2);return R(`${t} was behind on rent. After a firm chat, you collected ${money(a)}.`)}
  add("mood",-1);return R(`You dropped in on ${t} and discovered an unapproved iguana. It seems happy.`)})}
function upgradeQuote(ref){const p=propOf(ref);if(!p)return null;const have=p.amen||[];return{p,left:propCap(p)-have.length,list:AMEN.filter(a=>!have.includes(a.id)).map(a=>({id:a.id,name:a.name,cost:amenCost(p,a.id)}))}}
function buildAmen(ref,id){const c=C(),p=propOf(ref),a=AMEN.find(x=>x.id===id);if(!p||!a)return R("Pick a project.",false);p.amen=p.amen||[];
 if(p.amen.includes(id))return R("You already have that.",false);if(p.amen.length>=propCap(p))return R("You're out of room for amenities.",false);
 const cost=amenCost(p,id);if(c.money<cost)return R(`That would cost ${money(cost)}.`,false);
 return act(0,()=>{c.money-=cost;p.amen.push(id);p.value=Math.round(p.value+cost*.5);add("mood",3);glow(2);return R(`You built a ${a.name.toLowerCase()} at your ${propWord(p)} for ${money(cost)}.`)})}
function useAmen(ref,id){const c=C(),p=propOf(ref),a=AMEN.find(x=>x.id===id);if(!p||!a||!(p.amen||[]).includes(id))return R("You don't have that.",false);
 p.used=p.used||{};if(p.used[id]===c.age)return R("You've already enjoyed that this year.",false);
 return act(5,()=>{p.used[id]=c.age;applyFx(a.use);return R(a.say)})}
function applyFx(fx,p){if(!fx)return;for(const k of["mood","health","smarts","charm"])if(fx[k])add(k,fx[k]);if(fx.stress)add("stress",fx.stress);if(fx.fit)add("fitness",fx.fit);if(fx.karma)add("karma",fx.karma);
 if(fx.money)C().money+=fx.money;if(fx.record)C().record+=fx.record;if(fx.cond&&p&&p.cond!=null)p.cond=Math.max(5,Math.min(100,p.cond+fx.cond))}
function throwParty(ref){const c=C(),p=propOf(ref);if(!p)return R("You don't own that.",false);const cost=partyCost(p);
 if(p.partyYr===c.age)return R("You already threw a party here this year.",false);if(c.money<cost)return R(`A party would cost ${money(cost)}.`,false);
 return act(0,()=>{c.money-=cost;p.partyYr=c.age;const g=ri(GUEST_SIZE[0],GUEST_SIZE[1]),E=pick(PARTY);add("mood",ri(5,10));add("stress",-4);add("charm",1);
  S.pending={kind:"party",id:"party",title:"House Party",cat:"Property",ref,eid:PARTY.indexOf(E),text:`${g} guests came to the party at your ${propWord(p)}.\n\n${E.t}`,
   choices:E.c.map((x,i)=>({i,text:x.t,ok:true}))};return R(`You threw a house party at your ${propWord(p)}.`)})}
function resolveParty(pd,i){const c=C(),p=propOf(pd.ref),x=PARTY[pd.eid].c[i];if(!x)return;const worked=ch(x.chance??1),fx=worked?x.fx:(x.failFx||x.fx);
 const before=clone(c);applyFx(fx,p);write(worked?x.r:(x.failR||x.r),diff(before,C()))}
function giftProp(ref,pid){const c=C(),p=propOf(ref),q=person(pid);if(!p)return R("You don't own that.",false);if(!q||!q.alive||q.rel==="pet"||q.age<18)return R("Pick an adult.",false);
 const w=propWord(p);return act(0,()=>{if(ref==="home")c.home={type:canGoHome()?"parents":"studio",value:0,mortgage:0,pay:0};else c.props.splice(+ref,1);
  closer(pid,ri(25,40));add("mood",6);add("karma",3);return R(`You gave your ${w} to ${q.first}. ${q.g==="male"?"He":"She"} was speechless.${ref==="home"?" You moved into a rental for now.":""}`)})}

// ----- School: classmates & faculty -----
const SCHOOL_ACTS={befriend:["Befriend","Befriend {h}","handshake"],compliment:["Compliment","Pay {h} a compliment","wink"],disrespect:["Disrespect","Show {h} no respect","bolt"],
 flirt:["Flirt","Flirt with {h}","heart"],gift:["Gift","Give {h} a gift ($20)","gift"],insult:["Insult","Insult {h}","angry"],
 reportmate:["Report a Classmate","Tell the faculty about {h}","megaphone"],reportteacher:["Report a Teacher","Complain about {h}","megaphone"]};
const isSchoolPerson=p=>p&&(p.rel==="classmate"||p.rel==="teacher");
const schoolKey=()=>{const e=C().ed;return e.stage+"|"+(e.program||"")+"|"+(e.school||"")};
function mkMate(){const c=C(),e=c.ed,col=e.stage==="college",a=col?ri(18,25):Math.max(5,c.age+ri(-1,1));
 const p=mkPerson("classmate",null,a,null,ri(5,35));p.occ="Classmate";return p}
function mkStaff(role){const p=mkPerson("teacher",null,ri(30,66),null,ri(10,40));p.occ=role;return p}
function staffRoles(){return C().ed.stage==="college"?["Dean","Professor","Professor","Professor"]:["Principal","Teacher","Teacher","Teacher"]}
function schoolPeople(){const c=C(),e=c.ed;if(!inSchool()&&!inCollege())return{mates:[],staff:[]};
 if(!e.mates||!e.staff||e.pkey!==schoolKey()){e.pkey=schoolKey();e.mates=[];e.staff=[];for(let i=0;i<8;i++)e.mates.push(mkMate());staffRoles().forEach(r=>e.staff.push(mkStaff(r)))}
 return{mates:e.mates,staff:e.staff}}
function schoolPop(){const m=schoolPeople().mates;return m.length?Math.round(m.reduce((s,p)=>s+p.close,0)/m.length):0}
function tickSchool(){const e=C().ed;if(!inSchool()&&!inCollege()){if(e.mates||e.staff){e.mates=null;e.staff=null;e.pkey=null}return}
 if(!e.mates)return;for(const p of e.mates){p.age++;p.close=clamp(p.close+ri(-4,2)+(p.close<40?1:0))}
 for(const p of e.staff){p.age++;p.close=clamp(p.close+ri(-3,2))}}
function replaceSchoolPerson(p){const e=C().ed;const L=p.rel==="teacher"?e.staff:e.mates,i=L.indexOf(p);if(i<0)return;L.splice(i,1);L.push(p.rel==="teacher"?mkStaff(p.occ):mkMate())}
function schoolActions(p){const c=C();if(c.prison||!isSchoolPerson(p))return[];
 const l=["befriend","compliment","disrespect"];if(p.rel==="classmate"&&c.age>=16&&p.age>=16&&attracted(p))l.push("flirt");
 l.push("gift","insult");l.push(p.rel==="classmate"?"reportmate":"reportteacher");return l}
function schoolInteract(a,id){const c=C(),e=c.ed,p=person(id);
 if(!p||!isSchoolPerson(p)||!(e.mates||[]).concat(e.staff||[]).includes(p))return R("They're not around anymore.",false);
 if(!schoolActions(p).includes(a))return R("You can't do that.",false);
 const n=p.first,t=p.rel==="teacher",he=p.g==="male"?"he":"she",He=he[0].toUpperCase()+he.slice(1),charm=c.st.charm,who=t?`${p.occ.toLowerCase()} ${p.last}`:n;
 switch(a){
 case"befriend":return act(0,()=>{
  if(!ch(.35+(charm-50)/200+p.close/250)){closer(id,-2);return R(`You tried to befriend ${who}. ${He} wasn't interested.`)}
  closer(id,ri(8,15));
  if(!t&&p.close>=60){replaceSchoolPerson(p);p.rel="friend";p.met=c.age;c.people.push(p);S.friendsMade++;add("mood",6);return R(`You and ${n} hit it off. You're real friends now!`)}
  return R(t?`${who} took a liking to you.`:`You and ${n} are getting along much better.`)});
 case"compliment":return act(0,()=>{if(ch(.6+(charm-50)/250)){closer(id,ri(3,8));return R(`You complimented ${who} and ${he} smiled.`)}closer(id,-2);return R(`You complimented ${who}. It came out weird.`)});
 case"disrespect":return act(0,()=>{closer(id,-ri(8,16));if(t){e.grades=clamp(e.grades-ri(2,5));return R(`You were rude to ${who}. Your grades will probably feel it.`)}
   add("mood",1);return R(`You ignored ${n} and rolled your eyes. ${He} noticed.`)});
 case"gift":if(c.money<20)return R("A gift costs $20.",false);return act(0,()=>{c.money-=20;closer(id,ri(5,11));if(t)e.grades=clamp(e.grades+ri(0,2));return R(t?`You gave ${who} a small gift. ${He} seemed pleased.`:`You gave ${n} a gift. ${He} was touched.`)});
 case"insult":return act(0,()=>{closer(id,-ri(10,20));if(t){e.grades=clamp(e.grades-ri(3,7));add("mood",-2);if(inSchool()&&ch(.3)){parents().forEach(q=>closer(q.id,-6));return R(`You insulted ${who}. The school called your parents.`)}return R(`You insulted ${who}. That's going to hurt your grades.`)}
   add("mood",2);return R(pick([`You insulted ${n}. It felt good for about eleven seconds.`,`You told ${n} exactly what you think. Everyone heard.`]))});
 case"flirt":if(partner())return R("You're already in a relationship.",false);return act(0,()=>{
  if(ch(.2+(charm-50)/150+(c.looks-50)/250+(p.close-50)/200)){if(p.close>=45){replaceSchoolPerson(p);p.rel="partner";p.close=clamp(ri(55,70));p.income=0;p.met=c.age;c.people.push(p);add("mood",10);glow(4);return R(`${n} said yes! You two are officially dating.`)}
   closer(id,ri(8,14));return R(`${n} blushed and giggled. Things are warming up.`)}
  closer(id,-ri(4,10));add("mood",-2);return R(`You flirted with ${n}. ${He} laughed and walked away.`)});
 case"reportmate":return act(0,()=>{closer(id,-15);
  if(p.close<50&&ch(.5)){replaceSchoolPerson(p);add("mood",3);return R(`You reported ${n}. ${He} got detention and transferred soon after.`)}
  return R(`You reported ${n}, but nothing came of it. Now ${he} knows it was you.`)});
 case"reportteacher":return act(0,()=>{
  if(p.close<40&&ch(.5)){replaceSchoolPerson(p);add("mood",3);return R(`You reported ${who}. After a review, ${he} was moved to another school.`)}
  closer(id,-12);e.grades=clamp(e.grades-ri(1,4));add("mood",-3);return R(`Nothing happened to ${who}, who now knows it was you. Things are awkward.`)})}
 return R("Nothing happened.",false)}
