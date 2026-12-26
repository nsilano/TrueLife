// ----- Workplace: coworkers, supervisor, hours, HR · vehicle menu -----
const WORK_ACTS={
 befriend:["Befriend","Befriend {h}","handshake"],compliment:["Compliment","Pay {h} a compliment","wink"],convo:["Conversation","Have a conversation with {h}","chat"],
 deal:["Deal","Sell something to {h}","shades"],gift:["Gift",`Choose a gift for {h}`,"gift"],insult:["Insult","Insult {h}","angry"],prank:["Prank","Prank {h}","clown"],
 promotion:["Promotion","Ask {h} for a promotion","chart"],raise:["Raise","Ask {h} for a raise","coin"],rumor:["Rumor","Start a rumor about {h}","devil"],
 seduce:["Seduce","Try to seduce {h}","heart"],spend:["Spend Time","Spend time with {h}","clock"]};
const HOURS={light:{name:"Reduced hours",sub:"Pay −25% · less stress",m:.75},normal:{name:"Standard hours",sub:"Regular pay and stress",m:1},heavy:{name:"Overtime",sub:"Pay +20% · more stress, better performance",m:1.2}};
const hisher=p=>p.g==="male"?"him":"her";
function mkTeamMember(j,boss){const c=C(),g=ch(.5)?"male":"female";
 const p=mkPerson(boss?"boss":"coworker",g,boss?ri(30,58):ri(19,62),null,clamp((boss?ri(30,55):ri(25,62))+Math.round(12*pull("popular"))));
 p.occ=boss?"Supervisor":j.titles[ri(0,Math.min(j.titles.length-1,(j.level||0)+1))];p.income=undefined;return p}
function makeTeam(j){const n=j.partTime?ri(3,5):ri(5,8),t=[mkTeamMember(j,true)];for(let i=0;i<n;i++)t.push(mkTeamMember(j,false));return t}
function teamOf(){const j=C().job;if(!j)return[];if(!j.team||!j.team.length)j.team=makeTeam(j);if(!j.hours)j.hours="normal";return j.team}
const boss=()=>teamOf().find(p=>p.rel==="boss");
const isTeam=p=>p&&(p.rel==="boss"||p.rel==="coworker");
const popularity=()=>{const t=teamOf().filter(p=>p.rel==="coworker");return t.length?Math.round(t.reduce((s,p)=>s+p.close,0)/t.length):0};
function dropMember(id,why){const j=C().job,t=teamOf(),i=t.findIndex(p=>p.id===id);if(i<0)return;const old=t[i];t.splice(i,1);t.push(mkTeamMember(j,old.rel==="boss"));return old}
function tickTeam(){const j=C().job;if(!j)return;const t=teamOf();
 const liked=pull("popular")*4;for(const p of t.slice()){p.age++;p.close=clamp(p.close+ri(-4,2)+(p.close<40?1:0)+drift(liked));if(ch(p.rel==="boss"?.06:.12))dropMember(p.id)}}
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
 case"gift":return giftPrompt(id);
 case"insult":return act(0,()=>{closer(id,-ri(10,20));
  if(b&&ch(.3)&&j.perf<70){endJob();add("mood",-10);return R(`You insulted ${n}, your supervisor. You were fired on the spot.`)}
  if(ch(.3)){j.perf=clamp(j.perf-ri(5,10));add("mood",-3);return R(`You insulted ${n}. HR got involved and it's going on your record.`)}
  add("mood",2);return R(`You insulted ${n}. It felt good for about eleven seconds.`)});
 case"prank":return act(0,()=>{if(ch(.5)){closer(id,ri(4,9));add("mood",4);return R(pick([`You hid ${n}'s stapler in a cup of gelatin. ${him==="him"?"He":"She"} laughed for a full minute.`,`You covered ${n}'s desk in sticky notes. It was a hit.`]))}
   closer(id,-ri(6,14));j.perf=clamp(j.perf-ri(3,7));add("mood",-2);return R(`Your prank on ${n} fell flat. Someone mentioned it to management.`)});
 case"promotion":return promo(Math.round((p.close-50)/3)/100);
 case"raise":if(j.raised)return R("You already asked for a raise this year.",false);
  return act(0,()=>{j.raised=true;const pr=(j.perf>=60?.2+(j.perf-60)/120+(p.close-50)/300:.05)*swing("promo",.6);
   if(ch(pr)){const k=ri(4,10),os=j.salary;j.salary=Math.round(j.salary*(100+k)/100);add("mood",6);return R(`${n} approved a ${k}% raise! You now earn ${money(j.salary)} a year.`,true,payModal("raise",j,jobTitle(j),os))}
   j.perf=clamp(j.perf-2);add("mood",-3);return R(`You asked ${n} for a raise. "Budgets are tight," ${him==="him"?"he":"she"} said.`)});
 case"rumor":return act(0,()=>{
  if(ch(.45)){dropMember(id);add("mood",3);return R(b?`The rumor spread and ${n} was reassigned. You have a new supervisor.`:`The rumor about ${n} took off. ${him==="him"?"He":"She"} left the company soon after.`)}
  closer(id,-ri(15,30));j.perf=clamp(j.perf-ri(4,10));add("mood",-4);
  if(ch(.15)&&j.perf<60){endJob();return R(`Your rumor about ${n} traced back to you. You were fired.`)}
  return R(`Your rumor about ${n} traced back to you. Everyone is giving you the cold shoulder.`)});
 case"seduce":if(partner())return R("You're already in a relationship.",false);if(!attracted(p))return R(`${n} isn't who you're looking for.`,false);
  return act(0,()=>{if(ch(.15+(charm-50)/150+(c.looks-50)/250+(p.close-50)/200)){const t=teamOf(),i=t.findIndex(x=>x.id===id);t.splice(i,1);t.push(mkTeamMember(j,b));
    p.rel="partner";p.close=clamp(ri(55,70));p.income=Math.round(ri(25,90)*1000*CI().inc);p.met=c.age;c.people.push(p);add("mood",10);glow(5);return R(`${n} said yes! You two are officially dating.`)}
   closer(id,-ri(6,16));add("mood",-3);if(p.close<30){j.perf=clamp(j.perf-6);return R(`${n} reported you to HR for the advance. Awkward.`)}
   return R(`You tried to seduce ${n}. ${him==="him"?"He":"She"} politely declined.`)})}
 return R("Nothing happened.",false)}

// ----- Vehicle -----
const carAge=k=>(k.yrs0||0)+(C().age-(k.bought==null?C().age:k.bought));
const carOwed=k=>k.loan||0;
// Only the upper-end models in the existing luxury/sports catalog are collector-grade.
const rareCar=(tier,mood,body)=>body?.toLowerCase()==="hypercar"||(tier==="high"&&mood>=6)||(tier==="sport"&&mood>=7);
const collectorCar=k=>!k.stolen&&rareCar(k.tier,k.mood,k.body);
const carMileage=k=>Math.max(0,k.miles??(Math.max(0,k.yrs0||0)*(collectorCar(k)?2500:10000)));
const initialCarMiles=(age,tier,mood,body)=>age<=0?0:(rareCar(tier,mood,body)?age*ri(1,4)*1000+ri(0,500):age*ri(7,14)*1000+ri(0,5)*1000);
function carAnnualValue(k,daily){
 const miles=carMileage(k),cond=k.cond??70,rare=collectorCar(k);
 if(!daily&&rare&&cond>=85&&miles<=25000)return k.value;
 const rate=(daily?(rare?.14:.12):k.stored?.06:.08)+(cond<50?.05:cond<85?.02:0)+(miles>=100000?.05:miles>=50000?.03:0);
 return Math.max(0,Math.min(k.value-1,Math.round(k.value*(1-rate))));
}
const carRepairCost=k=>Math.round(k.value*.08)+200,carMaintCost=k=>Math.round(k.value*.03)+120;
function needCar(){const c=C();return c.car?null:R("You don't have a car.",false)}
function driveCar(){const c=C(),e=needCar();if(e)return e;{const L=yrLimit("drive",2,"gone for a long drive");if(L)return L}if(c.prison)return R("You're in prison.",false);const k=c.car;if(k.stored)return R("Recommission the car before driving it.",false);
 return act(5,()=>{const nm=carInfo(k).name;k.miles=carMileage(k)+ri(100,300);
  if(isStolen(k)&&ch(.15))return R(stolenCarCaught(k,"A patrol car ran the plates on the % you were driving. It was reported stolen, and you were arrested."));
  if(!c.license&&ch(.18)){c.record++;add("mood",-6);add("stress",12);startTrial("driving without a license",[0,1],`You were pulled over in your ${nm}. You had no driver's license, so you were arrested.`);return R(`You were pulled over in your ${nm} and arrested for driving without a license.`)}
  if(k.cond<35&&ch(.3)){const fee=Math.round(k.value*.03)+80;c.money-=fee;add("mood",-3);return R(`Your ${nm} broke down on the highway. The tow cost ${money(fee)}.`)}
  if(ch(.05+(100-k.cond)/1500+(c.habits.drink==="heavy"?.05:0))){k.cond=Math.max(5,k.cond-ri(20,40));k.value=Math.round(k.value*.85);add("health",-ri(4,12));add("mood",-6);return R(`You got into a fender bender in your ${nm}. You're shaken, and so is the car.`)}
  if(ch(.08)){const f=ri(80,250);c.money-=f;add("mood",-2);return R(`You were pulled over in your ${nm} for speeding. The ticket was ${money(f)}.`)}
  add("mood",ri(3,7));calm(6);add("stress",-5);return R(pick([`You took your ${nm} out on a long, open road.`,`You rolled the windows down and drove with the radio up.`,`You drove to the coast and back for no reason at all.`]))})}
const ownedCar=i=>i==null?C().car:(C().cars||[])[+i];
const carRecommissionCost=k=>Math.round(k.value*.015)+300;
function maintainCar(i=null){const c=C(),k=ownedCar(i);if(!k)return R("Pick a car.",false);const cost=carMaintCost(k);if((k.cond??70)>=95)return R("It's in excellent condition already.",false);if(c.money<cost)return R(`Scheduled maintenance costs ${money(cost)}.`,false);
 return act(0,()=>{c.money-=cost;k.cond=Math.min(100,(k.cond??70)+ri(12,22));return R(`You paid ${money(cost)} for scheduled maintenance on your ${carInfo(k).name}.`)})}
function storeParkedCar(i){const k=ownedCar(i);if(i==null||!k||k.stored)return R("Pick a parked car that isn't already stored.",false);
 return act(0,()=>{k.stored=true;return R(`You had your ${carInfo(k).name} prepared for long-term storage. It will deteriorate very slowly, but can't be driven until recommissioned.`)})}
function recommissionCar(i){const c=C(),k=ownedCar(i);if(i==null||!k?.stored)return R("Pick a stored car.",false);const cost=carRecommissionCost(k);if(c.money<cost)return R(`Recommissioning costs ${money(cost)}.`,false);
 return act(0,()=>{c.money-=cost;k.stored=false;return R(`You paid ${money(cost)} to restore fluids, reconnect the battery and check your ${carInfo(k).name}. It's ready to be made your daily driver.`)})}
function useParkedCar(i){const c=C(),k=ownedCar(i);if(!k)return R("Pick a car.",false);if(k.stored)return R("Recommission the car before making it your daily driver.",false);
 return act(0,()=>{if(c.car)c.cars[+i]=c.car;else c.cars.splice(+i,1);c.car=k;return R("Now driving your "+carInfo(k).name.toLowerCase()+".")})}
function parkedCarAsk(type,i){const k=ownedCar(i);if(!k)return R("Pick a car.",false);const d={maint:["Maintenance","Schedule maintenance on this car. Its storage status won't change.",carMaintCost(k),"Maintain"],repair:["Repair","Restore this car to top condition. Its storage status won't change.",carRepairCost(k),"Repair"],store:["Long-term Storage","Prepare fluids and disconnect the battery for extended storage. It cannot be driven until a paid recommissioning service.",0,"Store car"],restore:["Recommission","Restore fluids, reconnect the battery and inspect the car so it can return to the road.",carRecommissionCost(k),"Recommission"]}[type];
 if(!d)return R("Pick an action.",false);return R("",true,null,{ask:{cat:"Vehicle",icon:"wrench",title:d[0],desc:d[1],rows:[["Car",carInfo(k).name],["Cost",money(d[2])]],buttons:[[d[3],type+"|"+i]],a:"pcaract"}})}

function payOffCar(){const c=C(),e=needCar();if(e)return e;const k=c.car;if(!k.loan)return R("You don't owe anything on it.",false);if(c.money<=0)return R("You don't have any cash.",false);
 return act(0,()=>{const p=Math.min(k.loan,c.money);c.money-=p;k.loan-=p;if(k.loan<=0){k.loan=0;k.pay=0;return R(`You paid off your car loan: ${money(p)}.`)}return R(`You paid ${money(p)} toward your car loan. ${money(k.loan)} left.`)})}
function abandonCar(){const c=C(),e=needCar();if(e)return e;const k=c.car;
 return act(0,()=>{const nm=carInfo(k).name.toLowerCase();let m=`You left your ${nm} on a quiet street and walked away.`;if(k.loan){c.money-=k.loan;m+=` The bank still collected ${money(k.loan)} from you.`}add("karma",-3);dropCar();return R(m)})}
function scrapCar(){const c=C(),e=needCar();if(e)return e;const k=c.car;
 return act(0,()=>{const nm=carInfo(k).name.toLowerCase(),pay=Math.round(k.value*.1)+150,net=pay-(k.loan||0);c.money+=net;dropCar();return R(`You sent your ${nm} to the scrapyard for ${money(pay)}${k.loan?`, and the loan took ${money(k.loan)} of it`:""}.`)})}
function giftCar(id){const c=C(),e=needCar();if(e)return e;const k=c.car,p=person(id);if(isStolen(k))return R("You can't give away a stolen car. Sell it to a chop shop instead.",false);if(!p||!p.alive||p.rel==="pet"||p.age<16)return R("Pick someone who can drive.",false);if(k.loan)return R("Pay off the loan before you give it away.",false);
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
const hasTenant=(ref,p)=>ref==="home"?!!p.roomer:(ensureTenant(p),!!p.tn);
const amenCost=(p,id)=>{const a=AMEN.find(x=>x.id===id);return Math.round(a.base*Math.min(3.5,Math.max(.6,p.value/600000))/500)*500};
const partyCost=p=>Math.max(300,Math.round(p.value*.0004/50)*50);
const roomRent=p=>Math.round(Math.round(p.value*.055*Math.sqrt(Math.max(25,p.cond??70)/100))*.3);
function propRows(p){return[["Property Value",money(p.value)],["Remaining Capacity",String(propCap(p)-(p.amen||[]).length)]]}
const LOCKMSG="A tenant lives there and has renters' rights. End the lease first (Rent, then Evict Tenant).";
const tenantLock=(ref,p)=>ref!=="home"&&!!p&&hasTenant(ref,p);
function propAsk(kind,ref){const c=C(),p=propOf(ref);if(!p)return R("You don't own that.",false);const w=propWord(p);
 if(["party","renov","sell","live"].includes(kind)&&tenantLock(ref,p))return R(LOCKMSG,false);
 const ask=o=>R("",true,null,{ask:{cat:"Property",icon:o.icon,title:o.title,desc:o.desc,rows:o.rows||[],buttons:[[o.btn,kind+"|"+ref]],a:"propact"}});
 if(kind==="payoff"){if(!(p.mortgage>0))return R("This property is mortgage-free.",false);return ask({icon:"coin",title:"Pay Off Mortgage",desc:"Pay the remaining balance in full and stop future mortgage payments. Closing a loan may temporarily lower your credit score.",rows:[["Balance",money(p.mortgage)],["Yearly payment",money(p.pay)],["Your cash",money(c.money)]],btn:"Pay off · "+money(p.mortgage)})}
 if(kind==="party"){if(p.partyYr===c.age)return R("You already threw a party here this year.",false);const cost=partyCost(p);if(c.money<cost)return R(`A party would cost ${money(cost)}.`,false);
  return ask({icon:"party",title:"House Party",desc:`Throw a house party at your ${w}!`,rows:[["Cost",money(cost)],["Expected Guests",GUEST_SIZE[0]+"–"+GUEST_SIZE[1]]],btn:"Throw the party"})}
 if(kind==="renov"){if(p.cond==null)return R("Nothing to renovate.",false);if(p.cond>=90)return R("It's in great shape already.",false);const cost=renovCost(p);if(c.money<cost)return R(`Renovations would cost ${money(cost)}.`,false);
  return ask({icon:"wrench",title:"Renovation",desc:`Get a quote for a renovation of your ${w}.`,rows:[["Condition",condWord(p.cond)],["Cost",money(cost)]],btn:"Start the project"})}
 if(kind==="rent"){if(ref==="home"){const on=!!p.roomer;return ask({icon:"home",title:on?"End Lease":"Rent Out a Room",desc:on?"Ask your roommate to move out?":`Rent a spare room in your ${w} to a tenant.`,rows:[["Income",money(roomRent(p))+"/yr"]],btn:on?"End the lease":"Find a tenant"})}
  const on=p.rented!==false;return ask({icon:"home",title:on?"Evict Tenant":"Rent It Out",desc:on?`Stop renting out your ${w}?`:`Rent out your ${w} to a new tenant.`,rows:[["Rent",money(rentOf({value:p.value,cond:p.cond??60}))+"/yr"]],btn:on?"Evict the tenant":"Find a tenant"})}
 if(kind==="maint"){if(p.cond==null)return R("Nothing to maintain.",false);if(p.maint===c.age)return R("You already had maintenance done this year.",false);const cost=maintCost(p);if(c.money<cost)return R(`Maintenance would cost ${money(cost)}.`,false);
  return ask({icon:"wrench",title:"Maintenance",desc:`Schedule maintenance on your ${w}.`,rows:[["Condition",condWord(p.cond)],["Cost",money(cost)]],btn:"Do the maintenance"})}
 if(kind==="live"){if(ref==="home")return R("You already live here.",false);if(c.age<18)return R("You live with your family.",false);
  const cur=homeInfo();return ask({icon:"home",title:"Make This My Home",desc:`Move into your ${w}${p.addr?" at "+p.addr:""}? ${cur.kind==="own"?`Your current home goes back to being a property you can rent out whole.`:cur.kind==="rent"?"You'll give up your rental.":"You'll move out of your family's home."}${p.tn?` Your tenant, ${p.tn.first||"the tenant"}, will have to move out.`:""}`,rows:[["Value",money(p.value)],["Mortgage",money(p.mortgage)]],btn:"Move in"})}
 if(kind==="sell"){const eq=Math.round(p.value-p.mortgage);return ask({icon:"coin",title:"Sell Property",desc:`Put your ${w}${p.addr?" at "+p.addr:""} on the market.`,rows:[["Value",money(p.value)],["Mortgage",money(p.mortgage)],["You'd Get",money(eq)]],btn:"Sell it"})}
 return R("Unknown.",false)}
const renovCost=p=>Math.round(p.value*.045*(100-p.cond)/50)+500;
function propAct(token){const [k,ref]=String(token).split("|");
 if(k==="pmauto")return pmToggleAuto();if(k==="pmcrset"){pmTerms().minCr=+ref;return R(`Minimum credit score: ${pmCr(+ref)}.`)}if(k==="pmmkset"){pmTerms().markup=+ref;return R(`Rent markup: ${pmMk(+ref)}.`)}if(k==="pmhire")return pmHire(ref);if(k==="pmfire")return pmFire();
 if(/^insp\d+$/.test(k))return inspectProp(ref,+k.slice(4));
 if(["party","renov","sell","live"].includes(k)&&tenantLock(ref,propOf(ref)))return R(LOCKMSG,false);
 if(k==="payoff"){const p=propOf(ref),c=C();if(!p||!(p.mortgage>0))return R("This property is mortgage-free.",false);if(c.money<p.mortgage)return R("You need "+money(p.mortgage)+" in cash.",false);
  return act(0,()=>{const before=creditScore(),amt=p.mortgage;creditRecord();c.money-=amt;p.mortgage=0;p.pay=0;return R("You paid off the mortgage for "+money(amt)+"."+creditDelta(before),true,null,{title:"Mortgage free!",tone:"yes"})})}
 if(k==="party")return throwParty(ref);if(k==="renov")return renovate(ref);if(k==="sell")return ref==="home"?sellHome():sellProp(ref);if(k==="rent")return toggleRent(ref);if(k==="maint")return maintain(ref);if(k==="live")return liveHere(ref);return R("Unknown.",false)}
function liveHere(ref){const c=C(),i=+ref,p=c.props[i];if(ref==="home"||!p)return R("You can't move in there.",false);if(c.age<18)return R("You live with your family.",false);
 return act(0,()=>{const old=c.home,own=homeInfo().kind==="own",evicted=p.tn;
  c.props.splice(i,1);delete p.tn;delete p.tenant;p.rented=false;
  if(own){old.roomer=false;delete old.tenant;old.rented=false;c.props.push(old)}
  c.home=p;add("mood",3);glow(3);
  return R(`You moved into your ${p.name.toLowerCase()} at ${p.addr}.`+(own?` Your old place at ${old.addr||"your old address"} is now a property you can rent out.`:"")+(evicted?` Your tenant had to move out.`:""))})}
function toggleRent(ref){const c=C(),p=propOf(ref);if(!p)return R("You don't own that.",false);
 return act(0,()=>{if(ref==="home"){if(p.roomer){p.roomer=false;delete p.tenant;return R("Your roommate moved out. You have the place to yourself again.")}
   p.roomer=true;p.tenant=fname(ch(.5)?"male":"female")+" "+lname();add("stress",3);return R(`${p.tenant} moved into your spare room and will pay ${money(roomRent(p))} a year.`)}
  return R("Use the listing to rent this property.",false)})}
const INSP_NOTICE=[[0,"Drop in today","No notice"],[1,"1 day notice","Short notice"],[7,"1 week notice","Polite notice"],[30,"1 month notice","Plenty of notice"]];
function inspectProp(ref,days){const c=C(),p=propOf(ref);if(!p)return R("You don't own that.",false);if(ref!=="home")ensureTenant(p);if(!hasTenant(ref,p))return R("Nobody is renting this place.",false);
 if(p.insp===c.age)return R("You already inspected this year.",false);
 if(days==null){const tn=ref==="home"?null:p.tn,t=tn?tn.first+" "+tn.last:(p.tenant||"your tenant");
  return R("",true,null,{ask:{cat:"Landlord",icon:"id",title:"Inspect the Property",desc:`How much notice will you give ${t}? More notice keeps them happy and the place tidy, but they can hide problems. A surprise visit upsets them, and a court takes a dim view of it.`,rows:[["Tenant",t],["Satisfaction",tn?tn.sat+"/100":"Unknown"]],buttons:INSP_NOTICE.map(n=>[n[1]+" · "+n[2].toLowerCase(),"insp"+n[0]+"|"+ref]),a:"propact"}})}
 return act(0,()=>{p.insp=c.age;const tn=ref==="home"?null:p.tn;if(ref==="home"&&!p.tenant)p.tenant=fname(ch(.5)?"male":"female")+" "+lname();const t=tn?tn.first+" "+tn.last:p.tenant,x=rnd(),k=days>=30?3:days>=7?2:days>=1?1:0;
  const clean=[.3,.45,.6,.7][k],bad=clean+[.3,.25,.18,.12][k],late=bad+.12;
  if(tn){tn.close=clamp(tn.close+2);tn.sat=clamp(tn.sat+[-6,-2,1,2][k])}
  if(x<clean){add("mood",1);if(tn)tn.sat=clamp(tn.sat+3);return R(`You dropped in on ${t}${days?` with ${days===1?"a day's":days===7?"a week's":"a month's"} notice`:" unannounced"}. The place was spotless and the rent is always on time.`)}
  if(x<bad){if(!tn){const d=ri(5,15);if(p.cond!=null)p.cond=Math.max(5,p.cond-d);return R(`You dropped in on ${t} and found a hole in the wall the size of a basketball. The condition dropped.`)}
   const dmg=Math.max(px(300),Math.round(p.value*ri(5,20)/10000)),dep=tn.depHeld||0,first=tn.first,mo={ref:String(c.props.indexOf(p)),dmg,dep,first,days,addr:p.addr},
   o=(text,sub)=>({text,sub,ok:true}),paySh=Math.round((tn.sat>=50?.7:.5)*100);
   const L=[o(`Charge ${first} for the repair`,`${paySh}% they pay. If they refuse you cover ${money(dmg)}. They won't like it.`)];
   if(dep>0)L.push(o("Take it from the deposit",dep>=dmg?`You use ${money(dmg)} of the ${money(dep)} deposit.`:`You use the ${money(dep)} deposit and pay ${money(dmg-dep)} more.`));
   L.push(o("Fix it yourself",`You pay ${money(dmg)}. Tenant is grateful.`),o(`Take ${first} to court`,suitLine(dmg,dmg,0).replace(/\d+%/,m=>Math.round(suitOdds(dmg,dmg)*100*(days===0?.8:1))+"%")+(days===0?" A surprise visit weakens your case.":"")),o("Let it go","The damage stays and the condition drops."));
   const pd={kind:"inspdmg",id:"inspdmg",title:"Damage Found",cat:"Landlord",text:`You dropped in on ${t} and found a hole in the wall the size of a basketball. Repairs will cost about ${money(dmg)}.`,rows:[["Repair Cost",money(dmg)],["Security Deposit",dep?money(dep):"None"]],who:{name:t,rel:"Tenant"},mo,choices:L.map((y,i)=>Object.assign({i},y))};
   if(S.pending)(S.pq||(S.pq=[])).push(pd);else S.pending=pd;
   return R(`You dropped in on ${t} and found damage that will cost about ${money(dmg)} to fix.`)}
  if(x<late){const a=ri(Math.max(200,Math.round(p.value*.0004)),Math.max(900,Math.round(p.value*.002)));c.money+=a;add("stress",2);if(tn)tn.sat=clamp(tn.sat-3);return R(`${t} was behind on rent. After a firm chat, you collected ${money(a)}.`)}
  add("mood",-1);return R(`You dropped in on ${t} and discovered an unapproved iguana. It seems happy.`)})}
function resolveInspDmg(pd,k){const c=C(),m=pd.mo,p=c.props[+m.ref],tn=p&&p.tn,n=m.first,dmg=m.dmg,before=clone(c);if(!p){return}
 const label=pd.choices[k]?.text||"",fix=()=>{if(p.cond!=null)p.cond=Math.min(100,p.cond+ri(8,14))};let t="";
 if(label.startsWith("Charge")){const pays=ch((tn&&tn.sat>=50)?.7:.5);if(tn){tn.sat=clamp(tn.sat-6);tn.close=clamp(tn.close-4)}fix();if(pays)t=`${n} agreed to pay for the repair, and you had it fixed. It cost you nothing, but ${n} is annoyed.`;else{c.money-=dmg;add("stress",2);t=`${n} refused to pay. You covered the ${money(dmg)} repair yourself.`}}
 else if(label.startsWith("Take it")){const used=Math.min(m.dep,dmg);c.money-=dmg;if(tn){tn.depHeld=Math.max(0,(tn.depHeld||0)-used);tn.sat=clamp(tn.sat-5)}fix();t=`You used ${money(used)} of the deposit toward the ${money(dmg)} repair.`}
 else if(label.startsWith("Fix")){c.money-=dmg;if(tn)tn.sat=clamp(tn.sat+2);fix();add("karma",1);t=`You paid ${money(dmg)} to fix it. ${n} appreciated it.`}
 else if(label.startsWith("Take")){const f=suitFee(dmg),win=ch(suitOdds(dmg,dmg)*(m.days===0?.8:1));if(tn)tn.sat=clamp(tn.sat-12);fix();
  if(win){add("mood",3);t=`You took ${n} to court and won. They paid the ${money(dmg)} repair and your ${money(f)} fees. ${n} is furious.`}else{c.money-=dmg+f;add("mood",-4);add("stress",4);t=`You took ${n} to court and lost. You paid ${money(f)} in fees and ${money(dmg)} for the repair.`}}
 else{if(p.cond!=null)p.cond=Math.max(5,p.cond-ri(5,15));t="You let it go. The hole in the wall stays, and the condition dropped."}
 write(t,diff(before,c))}
function upgradeQuote(ref){const p=propOf(ref);if(!p)return null;const have=p.amen||[];return{p,left:propCap(p)-have.length,list:AMEN.filter(a=>!have.includes(a.id)).map(a=>({id:a.id,name:a.name,cost:amenCost(p,a.id)}))}}
function buildAmen(ref,id){const c=C(),p=propOf(ref),a=AMEN.find(x=>x.id===id);if(!p||!a)return R("Pick a project.",false);p.amen=p.amen||[];
 if(p.amen.includes(id))return R("You already have that.",false);if(p.amen.length>=propCap(p))return R("You're out of room for amenities.",false);
 const cost=amenCost(p,id);if(c.money<cost)return R(`That would cost ${money(cost)}.`,false);
 return act(0,()=>{c.money-=cost;p.amen.push(id);p.value=Math.round(p.value+cost*.5);add("mood",3);glow(2);return R(`You built a ${a.name.toLowerCase()} at your ${propWord(p)} for ${money(cost)}.`)})}
function useAmen(ref,id){const c=C(),p=propOf(ref),a=AMEN.find(x=>x.id===id);if(!p||!a||!(p.amen||[]).includes(id))return R("You don't have that.",false);
 p.used=p.used||{};if(p.used[id]===c.age)return R("You've already enjoyed that this year.",false);
 return act(5,()=>{p.used[id]=c.age;applyFx(a.use);return R(a.say)})}
function applyFx(fx,p){if(!fx)return;for(const k of["mood","health","smarts","charm"])if(fx[k])add(k,fx[k]);if(fx.stress)add("stress",fx.stress);if(fx.fit)add("fitness",fx.fit);if(fx.karma)add("karma",fx.karma);
 if(fx.money)C().money+=evm(fx.money);if(fx.record)C().record+=fx.record;if(fx.cond&&p&&p.cond!=null)p.cond=Math.max(5,Math.min(100,p.cond+fx.cond))}
function throwParty(ref){const c=C(),p=propOf(ref);if(!p)return R("You don't own that.",false);const cost=partyCost(p);
 if(p.partyYr===c.age)return R("You already threw a party here this year.",false);if(c.money<cost)return R(`A party would cost ${money(cost)}.`,false);
 return act(0,()=>{c.money-=cost;p.partyYr=c.age;const g=ri(GUEST_SIZE[0],GUEST_SIZE[1]),E=pick(PARTY);add("mood",ri(5,10));add("stress",-4);add("charm",1);
  S.pending={kind:"party",id:"party",title:"House Party",cat:"Property",ref,eid:PARTY.indexOf(E),text:`${g} guests came to the party at your ${propWord(p)}.\n\n${E.t}`,
   choices:E.c.map((x,i)=>({i,text:x.t,ok:true}))};return R(`You threw a house party at your ${propWord(p)}.`)})}
function resolveParty(pd,i){const c=C(),p=propOf(pd.ref),x=PARTY[pd.eid].c[i];if(!x)return;const worked=ch(x.chance??1),fx=worked?x.fx:(x.failFx||x.fx);
 const before=clone(c);applyFx(fx,p);write(evt(worked?x.r:(x.failR||x.r)),diff(before,C()))}
function giftProp(ref,pid){const c=C(),p=propOf(ref),q=person(pid);if(!p)return R("You don't own that.",false);if(tenantLock(ref,p))return R(LOCKMSG,false);if(!q||!q.alive||q.rel==="pet"||q.age<18)return R("Pick an adult.",false);
 const w=propWord(p);return act(0,()=>{if(ref==="home")c.home={type:canGoHome()?"parents":"studio",value:0,mortgage:0,pay:0};else c.props.splice(+ref,1);
  closer(pid,ri(25,40));add("mood",6);add("karma",3);return R(`You gave your ${w} to ${q.first}. ${q.g==="male"?"He":"She"} was speechless.${ref==="home"?" You moved into a rental for now.":""}`)})}

// ----- School: classmates & faculty -----
const SCHOOL_ACTS={befriend:["Befriend","Befriend {h}","handshake"],compliment:["Compliment","Pay {h} a compliment","wink"],disrespect:["Disrespect","Show {h} no respect","bolt"],
 flirt:["Flirt","Flirt with {h}","heart"],gift:["Gift",`Choose a gift for {h}`,"gift"],insult:["Insult","Insult {h}","angry"],
 reportmate:["Report a Classmate","Tell the faculty about {h}","megaphone"],reportteacher:["Report a Teacher","Complain about {h}","megaphone"]};
const isSchoolPerson=p=>p&&(p.rel==="classmate"||p.rel==="teacher");
const schoolKey=()=>{const e=C().ed;return e.stage+"|"+(e.program||"")+"|"+(e.school||"")};
function mkMate(){const c=C(),e=c.ed,col=e.stage==="college",a=col?ri(18,25):Math.max(5,c.age+ri(-1,1));
 const p=mkPerson("classmate",null,a,null,clamp(ri(5,35)+Math.round(22*pull("popular"))));p.occ="Classmate";return p}
function mkStaff(role){const p=mkPerson("teacher",null,ri(30,66),null,ri(10,40));p.occ=role;return p}
function staffRoles(){return C().ed.stage==="college"?["Dean","Professor","Professor","Professor"]:["Principal","Teacher","Teacher","Teacher"]}
function schoolPeople(){const c=C(),e=c.ed;if(!inSchool()&&!inCollege())return{mates:[],staff:[]};
 if(!e.mates||!e.staff||e.pkey!==schoolKey()){e.pkey=schoolKey();e.mates=[];e.staff=[];for(let i=0;i<8;i++)e.mates.push(mkMate());staffRoles().forEach(r=>e.staff.push(mkStaff(r)))}
 return{mates:e.mates,staff:e.staff}}
function schoolPop(){const m=schoolPeople().mates;return m.length?Math.round(m.reduce((s,p)=>s+p.close,0)/m.length):0}
function tickSchool(){const e=C().ed;if(!inSchool()&&!inCollege()){if(e.mates||e.staff){e.mates=null;e.staff=null;e.pkey=null}return}
 if(!e.mates)return;const liked=pull("popular")*6;for(const p of e.mates){p.age++;p.close=clamp(p.close+ri(-4,2)+(p.close<40?1:0)+drift(liked))}
 for(const p of e.staff){p.age++;p.close=clamp(p.close+ri(-3,2))}}
// ----- School life: clubs and teams, cliques, dance, house party, nurse, private school (Education screen, middle and high school) -----
const SCHOOLX={"clubs":[["anime","Anime Club","c","mask",{"charm":1,"mood":3},0],["astronomy","Astronomy Club","c","star",{"smarts":2,"mood":2},0],["baseball","Baseball Team","t","run",{"fit":2,"mood":3},0],["basketball","Basketball Team","t","run",{"fit":3,"mood":3},1],["band","Marching Band","c","music",{"smarts":1,"charm":1,"mood":3},0],["chess","Chess Club","c","cap",{"smarts":3,"mood":1},0],["choir","Choir","c","music",{"charm":2,"mood":4},0],["cooking","Cooking Club","c","party",{"charm":1,"mood":3},0],["crosscountry","Cross Country Team","t","run",{"fit":4,"mood":2},0],["debate","Debate Team","c","chat",{"smarts":2,"charm":2},0],["drama","Drama Club","c","mask2",{"charm":3,"mood":3},0],["fashion","Fashion Club","c","scissors",{"charm":2,"mood":3},0],["fieldhockey","Field Hockey Team","t","run",{"fit":3,"mood":3},1],["gardening","Gardening Club","c","leaf",{"mood":3,"karma":2,"health":1},0],["golf","Golf Team","t","sun",{"fit":1,"charm":1,"mood":2},0],["gymnastics","Gymnastics Team","t","run",{"fit":4,"mood":2},1],["honor","Honor Society","c","cap",{"smarts":3,"grades":3,"karma":2},0],["lacrosse","Lacrosse Team","t","run",{"fit":3,"mood":3},1],["robotics","Robotics Club","c","wrench",{"smarts":3,"mood":2},0],["skate","Skateboarding Club","c","bolt",{"fit":2,"mood":4},1],["soccer","Soccer Team","t","run",{"fit":3,"mood":3},1],["swim","Swim Team","t","run",{"fit":4,"mood":2},0],["tabletennis","Table Tennis Team","t","run",{"fit":2,"mood":3},0],["tennis","Tennis Team","t","run",{"fit":3,"mood":2},0],["track","Track Team","t","run",{"fit":4,"mood":2},0],["tutoring","Tutoring Club","c","book",{"smarts":2,"karma":3,"mood":2},0],["frisbee","Ultimate Frisbee Club","c","run",{"fit":3,"mood":4},0],["volleyball","Volleyball Team","t","run",{"fit":3,"mood":3},0],["wrestling","Wrestling Team","t","run",{"fit":4,"mood":2},1],["yearbook","Yearbook Club","c","camera",{"charm":1,"smarts":1,"mood":3},0],["art","Art Club","c","pencil",{"mood":3,"charm":1},0],["coding","Coding Club","c","wrench",{"smarts":2},0],["journalism","Journalism Club","c","book",{"smarts":1,"charm":1},0],["business","Business Club","c","coin",{"smarts":2,"charm":1},0],["science","Science Club","c","star",{"smarts":3},0],["firstaid","First Aid Club","c","cross",{"smarts":1,"karma":2},0],["aviation","Aviation Club","c","plane",{"smarts":2},0],["automotive","Automotive Club","c","wrench",{"smarts":2},0],["council","Student Council","c","chat",{"charm":2,"karma":1},0],["service","Community Service Club","c","heart",{"karma":3,"mood":2},0],["danceclub","Dance Club","c","music",{"fit":2,"charm":2},0]],"cliques":[["jocks","Jocks","Hang with the athletes","run",["fit",0.25,90],{"fit":2,"mood":2},3],["nerds","Nerds","Join the brainy crowd","cap",["smarts",0.3,90],{"smarts":2,"grades":4},0],["artists","Artists","Join the creative crowd","mask",["charm",0.35,120],{"charm":2,"mood":2},1],["popular","Popular Kids","Sit at the cool table","star",["glam",0.12,100],{"mood":3,"karma":-1},5],["gamers","Gamers","Join the gaming crowd","dice",["none",0.5,100],{"smarts":1,"mood":3,"fit":-1},0],["rebels","Rebels","Run with the troublemakers","bolt",["rebel",0.3,150],{"mood":3,"grades":-4,"karma":-2},2],["theater","Theater Kids","Join the drama crowd","mask2",["charm",0.4,120],{"charm":3,"mood":3},1],["outdoors","Outdoor Crew","Join the outdoorsy crowd","leaf",["none",0.5,100],{"fit":2,"health":1,"mood":3},0]],"benefits":{"anime":[{"art":4,"writing":2},["graphic_designer","art_director","writer","web_designer"],"Illustration and creative writing"],"astronomy":[{},["research_scientist","chemist","mech_engineer","pilot","sp_astronaut"],"Science and aviation"],"band":[{"music":6},["sp_singer","sp_dj"],"Music"],"choir":[{"music":6},["sp_singer"],"Music"],"chess":[{},["data_analyst","economist","security_eng"],"Analysis and strategy"],"cooking":[{"cooking":6},["cafe_helper","caterer","line_cook","chef","pastry_chef","sous_chef_pro","barista","fast_food"],"Culinary careers"],"debate":[{"writing":3},["@legal","policy_analyst","pr_specialist","sp_politician","sales_rep"],"Law and public speaking"],"drama":[{"acting":6},["sp_actor","sp_comedian","usher"],"Acting and performance"],"fashion":[{"art":5},["tailor_asst","graphic_designer","art_director","sp_model"],"Fashion and design"],"gardening":[{},["landscaper","farmhand","yard_crew","park_ranger"],"Landscaping and conservation"],"honor":[{},["@education","research_scientist"],"Education and research"],"robotics":[{"coding":6},["@tech","electrician","mechanic","hvac","elevator_tech"],"Engineering and technology"],"tutoring":[{},["@education","tutor","librarian","library_page"],"Education"],"yearbook":[{"writing":4,"art":3},["writer","reporter","photographer","graphic_designer","pr_specialist"],"Publishing and media"],"baseball":[{"sports":5},["fitness","rec_aide","camp_counselor"],"Sports and fitness"],"basketball":[{"sports":5},["fitness","rec_aide","camp_counselor","sp_basketball"],"Sports and fitness"],"crosscountry":[{"sports":5},["fitness","rec_aide","camp_counselor"],"Sports and fitness"],"fieldhockey":[{"sports":5},["fitness","rec_aide","camp_counselor"],"Sports and fitness"],"frisbee":[{"sports":5},["fitness","rec_aide","camp_counselor"],"Sports and fitness"],"golf":[{"sports":5},["fitness","rec_aide","camp_counselor","caddie","golf_shop"],"Sports and fitness"],"gymnastics":[{"sports":5},["fitness","rec_aide","camp_counselor","dance_instr"],"Sports and fitness"],"lacrosse":[{"sports":5},["fitness","rec_aide","camp_counselor"],"Sports and fitness"],"skate":[{"sports":5},["fitness","rec_aide","camp_counselor"],"Sports and fitness"],"soccer":[{"sports":5},["fitness","rec_aide","camp_counselor","sp_soccer"],"Sports and fitness"],"swim":[{"sports":5},["fitness","rec_aide","camp_counselor","lifeguard","swim_instructor"],"Sports and fitness"],"tabletennis":[{"sports":5},["fitness","rec_aide","camp_counselor"],"Sports and fitness"],"tennis":[{"sports":5},["fitness","rec_aide","camp_counselor","sp_tennis"],"Sports and fitness"],"track":[{"sports":5},["fitness","rec_aide","camp_counselor"],"Sports and fitness"],"volleyball":[{"sports":5},["fitness","rec_aide","camp_counselor"],"Sports and fitness"],"wrestling":[{"sports":5,"fighting":3},["fitness","rec_aide","camp_counselor","security_guard","police"],"Sports and fitness / combat sports"],"art":[{"art":6},["graphic_designer","art_director","photographer"],"Art and design"],"coding":[{"coding":6},["@tech"],"Software and technology"],"journalism":[{"writing":6},["writer","reporter","pr_specialist","sp_author"],"Journalism and writing"],"business":[{},["@finance","@office","store_manager"],"Business and finance"],"science":[{},["@medical","chemist","research_scientist"],"Science and medicine"],"firstaid":[{},["@medical","firefighter"],"Healthcare and emergency services"],"aviation":[{},["pilot","air_force","sp_astronaut"],"Aviation"],"automotive":[{},["mechanic","mech_engineer","welder","sp_racer"],"Automotive and trades"],"council":[{},["@office","city_clerk","policy_analyst","sp_politician","principal"],"Leadership and public service"],"service":[{},["@public","@military","counselor","school_counselor"],"Public and community service"],"danceclub":[{"sports":3,"acting":2},["dance_instr","sp_model","sp_actor"],"Dance and performance"]}};
const schoolClub=id=>SCHOOLX.clubs.find(x=>x[0]===id),schoolClique=id=>SCHOOLX.cliques.find(x=>x[0]===id);
const clubOK=()=>{const c=C();return!c.prison&&["middle","high"].includes(c.ed.stage)};
const joinedClubs=()=>(C().ed.clubs||[]).map(schoolClub).filter(Boolean);
const clubBenefit=id=>SCHOOLX.benefits[id]||[{},[],""];
const clubSkillLabel=k=>k==="acting"?"Acting":k==="fighting"?"Fighting":HOBBIES[k]?.name||k;
function clubSkillText(id){return Object.entries(clubBenefit(id)[0]).map(([k,v])=>clubSkillLabel(k)+" +"+v+"/year").join(" · ")}
function clubCareerBonus(j){let years=0;for(const [id,n] of Object.entries(C().ed.clubYears||{})){const tags=clubBenefit(id)[1];if(tags.includes(j.id)||tags.includes("@"+j.sector))years+=n}return Math.min(12,years*2)}
function clubTrain(id){const c=C(),e=c.ed,years=e.clubYears??={};years[id]=(years[id]||0)+1;
 const gains=[];for(const [k,v] of Object.entries(clubBenefit(id)[0])){let target=c.skills,key=k;if(k==="acting"){target=c.actor??={skill:0,renown:0,credits:[],agent:null};key="skill"}else if(k==="fighting"){target=c.fight;key="skill"}
 const before=target[key]||0;target[key]=clamp(before+v);if(target[key]>before)gains.push(clubSkillLabel(k)+" +"+(target[key]-before))}
 return gains}

function schoolFx(fx){for(const[k,v]of Object.entries(fx)){if(k==="grades")C().ed.grades=clamp(C().ed.grades+v);else add(k==="fit"?"fitness":k,v)}}
const schoolPrompt=(icon,title,desc,rows,buttons)=>R("",true,null,{ask:{cat:"School",icon,title,desc,rows,buttons:[...buttons,["Never mind","cancel"]],a:"schoolact"}});
function cliqueOdds(q){const c=C(),[st,base,div]=q[4],v={fit:c.fit,smarts:c.st.smarts,charm:c.st.charm,looks:c.looks,rebel:100-c.karma,glam:(c.looks+c.st.charm)/2,none:50}[st];return Math.max(.1,Math.min(.9,base+(v-50)/div))}
function clubOdds(k){const c=C();return k[2]==="t"?Math.max(.15,Math.min(.9,.45+(c.fit-50)/120+(c.st.health-60)/400)):1}
function schoolAsk(token){const c=C(),e=c.ed,[k,id]=String(token).split("|");
 if(k==="nurse"){if(!inSchool())return R("You're not in school.",false);return schoolPrompt("cross","School Nurse","Visit the school nurse for a check-up and a rest in the sick room.",[["Visits left this year",String(Math.max(0,2-yrCount("nurse")))]],[["Visit the nurse","nurse|go"]])}
 if(k==="change"){if(!inSchool())return R("You're not in school.",false);
  return e.priv?schoolPrompt("school","Switch to Public School","You'd go back to a public school. You'll get new classmates and teachers.",[["Now","Private school"],["After","Public school"]],[["Switch to public","change|go"]])
   :schoolPrompt("school","Private School","Ask your parents to send you to a private school. They pay the tuition, you get new classmates and teachers, and your grades tend to improve each year. They might say no.",[["Tuition","Paid by your parents"],["Grades","+3 each year"]],[["Ask your parents","change|go"]])}
 if(!clubOK())return R("That's only for middle and high school students.",false);
 if(k==="party"){if(c.age<12)return R("You need to be at least 12.",false);return schoolPrompt("party","House Party","Throw a party while things are quiet at home. A good one makes you popular. If your parents find out, you're in trouble.",[["Guests","About 20 classmates"],["Risk","Parents may find out"]],[["Throw the party","party|go"]])}
 if(k==="dance"){if(c.age<12)return R("You need to be at least 12.",false);return schoolPrompt("music","School Dance","The school dance is tonight. Go with friends, or work up the courage to ask someone.",[["Dances this year",String(yrCount("dance"))+" of 1"]],[["Go with friends","dance|friends"],["Ask someone to go","dance|date"]])}
 if(k==="club"){const x=schoolClub(id);if(!x)return R("Pick an activity.",false);const mine=(e.clubs||[]).includes(id),t=x[2]==="t",benefits=[["Yearly skills",clubSkillText(id)||"General stats"],["Career paths",clubBenefit(id)[2]],["Years completed",String(e.clubYears?.[id]||0)]];
  if(mine)return schoolPrompt(x[3],x[1],`You're in the ${x[1].toLowerCase()}. Do you want to quit?`,[["Type",t?"Team":"Club"],...benefits],[["Quit","quit|"+id]]);
  return schoolPrompt(x[3],x[1],t?`Try out for the ${x[1].toLowerCase()}. Better fitness and health make the cut more likely. You can try out once a year.`:`Join the ${x[1].toLowerCase()}. You can be in up to 2 activities at a time.`,[["Type",t?"Team (tryouts)":"Club"],["Your activities",joinedClubs().length+" of 2"],...benefits],[[t?"Try out":"Join","join|"+id]])}
 if(k==="clique"){const x=schoolClique(id);if(!x)return R("Pick a clique.",false);const mine=e.clique===id,cur=schoolClique(e.clique||"");
  if(mine)return schoolPrompt(x[3],x[1],`You hang out with the ${x[1].toLowerCase()}. Leave the group?`,[],[["Leave","leave|"+id]]);
  return schoolPrompt(x[3],x[1],`${x[2]}. They might not let you in. You can try each group once a year.`+(cur?` You'd leave the ${cur[1].toLowerCase()}.`:""),[["Chance",Math.round(cliqueOdds(x)*100)+"%"]],[["Try to join","clique|"+id]])}
 return R("Pick something.",false)}
function schoolAct(token){const c=C(),e=c.ed,[k,id]=String(token).split("|");
 if(k==="nurse"){if(!inSchool())return R("You're not in school.",false);{const L=yrLimit("nurse",2,"seen the nurse enough");if(L)return L}
  return act(0,()=>{add("health",ri(3,7));add("mood",2);const flu=hasCond("flu")&&ch(.5);if(flu)c.conds=c.conds.filter(x=>x!=="flu");
   return R(flu?"The nurse checked your temperature and sent you home with soup. The flu is gone.":pick(["The nurse checked you over and gave you a cold drink and a rest.","You lay down in the sick room for an hour. You felt much better.","The nurse found nothing wrong and gave you a sticker."]))})}
 if(k==="change"){if(!inSchool())return R("You're not in school.",false);
  if(e.priv){e.priv=false;e.pkey=null;e.clique=null;return R("You switched back to a public school. New classmates and new teachers.")}
  {const L=yrLimit("change",1,"asked about private school");if(L)return L}
  const ps=parents();if(!ps.length)return R("You have no parent or guardian to ask.",false);const cl=ps.reduce((n,q)=>n+q.close,0)/ps.length;
  return act(0,()=>{if(ch(.3+cl/250)){e.priv=true;e.pkey=null;e.clique=null;add("mood",4);return R("Your parents agreed. You start at a private school next term, with new classmates and new teachers.",true,{title:"Private School",tone:"yes",body:"Your parents agreed to pay the tuition. Expect better grades each year."})}
   ps.forEach(q=>closer(q.id,-2));add("mood",-3);return R(pick(["Your parents said private school costs too much.","Your parents said the school you go to is just fine."]))})}
 if(!clubOK())return R("That's only for middle and high school students.",false);
 if(k==="party"){if(c.age<12)return R("You need to be at least 12.",false);{const L=yrLimit("hparty",1,"thrown a party");if(L)return L}
  return act(10,()=>{const m=schoolPeople().mates,u=rnd();
   if(u<.55){add("mood",ri(6,10));m.forEach(p=>{p.close=clamp(p.close+ri(2,7))});return R(pick(["Everyone showed up. The whole school talked about your party for weeks.","The music was loud, the snacks ran out and nobody wanted to go home. A great night.","Your party was the event of the semester."]))}
   if(u<.85){add("mood",3);m.forEach(p=>{p.close=clamp(p.close+ri(0,3))});return R("Your party was fine. A few people came and left early.")}
   parents().forEach(q=>closer(q.id,-ri(8,15)));add("mood",-4);add("karma",-2);return R(pick(["Your parents came home early and found the whole class in the living room. You are grounded.","A neighbor called your parents and the party ended with a lecture."]))})}
 if(k==="dance"){if(c.age<12)return R("You need to be at least 12.",false);{const L=yrLimit("dance",1,"been to the dance");if(L)return L}
  return act(0,()=>{const m=schoolPeople().mates;
   if(id==="friends"){add("mood",ri(3,6));m.forEach(p=>{p.close=clamp(p.close+ri(1,4))});return R(pick(["You danced with your friends until the lights came on.","You and your friends took over the dance floor.","You laughed through every song with your friends."]))}
   const pool=m.filter(p=>p.age>=12&&attracted(p)),d=pick(pool.length?pool:m);if(!d)return R("Nobody was around to ask.");
   if(ch(.35+c.st.charm/200+(c.looks-50)/300+d.close/400)){closer(d.id,15);add("mood",8);return R(`${d.first} said yes. You had a great night and a slow dance.`)}
   closer(d.id,-3);add("mood",-3);return R(`You asked ${d.first} and they said no. You went with friends instead and tried to enjoy it.`)})}
 if(k==="club"||k==="join"||k==="quit"){const x=schoolClub(id);if(!x)return R("Pick an activity.",false);
  e.clubs=e.clubs||[];
  if(k==="quit"){e.clubs=e.clubs.filter(q=>q!==id);add("mood",-1);return R(`You quit the ${x[1].toLowerCase()}.`)}
  if(e.clubs.includes(id))return R("You're already in that.",false);if(e.clubs.length>=2)return R("You can only do 2 activities at once. Quit one first.",false);
  {const L=yrLimit("try:"+id,1,"tried out");if(L)return L}
  return act(0,()=>{
   if(id==="honor"&&e.grades<75){add("mood",-3);return R("The Honor Society wants better grades. Try again next year.")}
   if(ch(clubOdds(x))){e.clubs.push(id);add("mood",4);schoolPeople().mates.forEach(p=>{p.close=clamp(p.close+2)});return R(x[2]==="t"?`You made the ${x[1].toLowerCase()}!`:`You joined the ${x[1].toLowerCase()}.`,true,{title:x[2]==="t"?"You made the team!":"Welcome aboard",tone:"yes",body:`You are now in the ${x[1].toLowerCase()}. Expect small boosts each school year.`})}
   add("mood",-3);return R(`You didn't make the ${x[1].toLowerCase()}. Try again next year.`)})}
 if(k==="clique"||k==="leave"){const x=schoolClique(id);if(!x)return R("Pick a clique.",false);
  if(k==="leave"){e.clique=null;add("mood",-2);return R(`You stopped hanging out with the ${x[1].toLowerCase()}.`)}
  if(e.clique===id)return R("You're already in that group.",false);{const L=yrLimit("cliq:"+id,1,"tried that group");if(L)return L}
  return act(0,()=>{if(ch(cliqueOdds(x))){e.clique=id;add("mood",5);schoolPeople().mates.forEach(p=>{p.close=clamp(p.close+ri(1,5))});return R(`The ${x[1].toLowerCase()} let you in.`,true,{title:"You're in",tone:"yes",body:`You now hang out with the ${x[1].toLowerCase()}. Expect changes every school year.`})}
   add("mood",-4);return R(pick([`The ${x[1].toLowerCase()} weren't interested.`,`You tried to sit with the ${x[1].toLowerCase()} and they pretended not to see you.`]))})}
 return R("Pick something.",false)}
// Once a year: activities, clique and private school each nudge your stats. Clears when school ends.
function schoolYear(){const c=C(),e=c.ed;
 if(!inSchool()){if(e.clubs?.length||e.clique||e.priv){e.clubs=[];e.clique=null;e.priv=false}return}
 const bits=[];
 if(e.priv){e.grades=clamp(e.grades+3);bits.push("private school")}
 for(const x of joinedClubs()){schoolFx(x[4]);const gains=clubTrain(x[0]);bits.push("the "+x[1].toLowerCase()+(gains.length?" ("+gains.join(", ")+")":""));schoolPeople().mates.forEach(p=>{p.close=clamp(p.close+ri(0,3))});
  if(x[5]&&ch(.04)&&!hasCond("broken_leg")){c.conds.push("broken_leg");write(`You broke your leg playing for the ${x[1].toLowerCase()}.`)}}
 const q=schoolClique(e.clique||"");if(q){schoolFx(q[5]);schoolPeople().mates.forEach(p=>{p.close=clamp(p.close+ri(0,q[6]))});bits.push("the "+q[1].toLowerCase())}
 if(bits.length)write("School life this year: "+bits.join(", ")+".")}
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
 case"gift":return giftPrompt(id);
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

// ----- Rental management: listings, tenants, leases, maintenance -----
const LS_FEAT=[["none","No standout feature",0],["ceil","High ceilings",.03],["kitchen","Updated kitchen",.05],["floors","Hardwood floors",.03],["yard","Big backyard",.04],["light","Lots of natural light",.03],["smart","Smart-home wiring",.04],["park","Private parking",.04],["view","Great view",.05]];
const LS_LOC=[["hwy","Near busy highway",-.08],["quiet","Quiet street",.05],["down","Walkable downtown",.07],["school","Near good schools",.06],["train","Near a train station",.04],["club","Next to a nightclub",-.06],["indus","Next to a factory",-.09]];
const LS_PET=[["none","No pets",-.03,0],["cats","Cats only",0,.02],["small","Small pets",.01,.04],["all","All pets allowed",.04,.1]];
const LS_DEP=[["0","No deposit",.04],["1","One month's rent",0],["2","Two months' rent",-.02],["3","Three months' rent",-.04]];
const lsGet=(L,k)=>L.find(x=>x[0]===k)||L[0];
const rentStep=v=>v<1500?10:v<6000?50:v<30000?250:1000;
function marketRent(p){const raw=p.value*.10/12*Math.sqrt(Math.max(25,p.cond??60)/100),s=rentStep(raw);return Math.max(s,Math.round(raw/s)*s)}
function rentRange(p){const m=marketRent(p),s=rentStep(m);return{m,s,lo:Math.max(s,Math.round(m*.5/s)*s),hi:Math.max(s*2,Math.round(m*1.6/s)*s)}}
const propMonthly=(p,rental=true)=>Math.round((upkeepOf(p)+(rental?propertyTax(p):0)+(p.mortgage>0?Math.min(p.pay||0,Math.round(p.mortgage*1.06)):0))/12);
const listAppeal=L=>lsGet(LS_FEAT,L.feat)[2]+lsGet(LS_LOC,L.loc)[2]+lsGet(LS_PET,L.pet)[2]+lsGet(LS_DEP,L.dep)[2];
function mkTenant(p,L){const t=mkPerson("tenant",null,ri(21,68),null,ri(20,45));t.occ="Tenant";
 Object.assign(t,{rent:L.rent,feat:L.feat,loc:L.loc,pet:L.pet,dep:L.dep,ap:listAppeal(L),since:C().age,term:ri(1,3),yrs:0,late:false,depHeld:0,rentBalance:true});t.sat=Math.round(Math.max(30,Math.min(90,tenTarget(p,t))));return t}
function tenTarget(p,t){const m=marketRent(p);return Math.max(5,Math.min(98,62+t.ap*60-(t.rent/m-1)*70+((p.cond??60)-60)/2.5+(p.maint!=null&&C().age-p.maint<=1?8:0)+(t.close-30)/6))}
function ensureTenant(p){if(p.tn||p.rented===false||!p.addr||!p.value)return;const L={rent:marketRent(p),feat:"none",loc:p.loc||"quiet",pet:"cats",dep:"1"};p.tn=mkTenant(p,L);p.rented=true}
const tenantOf=p=>{ensureTenant(p);return p.tn||null};
// ----- Moving out: the tenant leaves the place perfect, a bit broken, or wrecked. You decide what happens to the deposit. -----
const BREAKS=[["a broken toilet",.0006],["a leaking sink",.0003],["burst pipes",.001],["a hole in the wall",.0004],["a cracked window",.0002],["stained carpet",.0004],["a broken oven",.0005],["a smashed door",.0004]];
const joinList=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
function moveOutLevel(p,t,why){const pWreck=Math.max(.02,Math.min(.6,.04+(60-t.sat)/200+(t.crim||0)*.06+(why==="evict"?.25:0)+(t.late?.05:0))),x=rnd();
 return x<pWreck?"wrecked":x<pWreck+(t.sat>=70?.2:.4)?"minor":"clean"}
// Lawsuit odds: claim what the repairs cost and you almost always win. Ask for a bit more and the odds dip a little; ask for an absurd amount and you'll probably lose.
const SUIT_PTS=[[0,.97],[1,.95],[1.25,.9],[1.5,.8],[2,.6],[3,.3],[5,.08],[8,.03]];
function suitOdds(claim,dmg){const r=dmg>0?claim/dmg:99;for(let i=1;i<SUIT_PTS.length;i++){const[a,pa]=SUIT_PTS[i-1],[b,pb]=SUIT_PTS[i];if(r<=b)return pa+(pb-pa)*(r-a)/(b-a)}return SUIT_PTS[SUIT_PTS.length-1][1]}
const suitFee=x=>Math.max(px(500),Math.round(x*.12));
function suitLine(claim,dmg,dep){const p=Math.round(suitOdds(claim,dmg)*100);return`${p}% chance to win. Lose and you pay ${money(suitFee(claim))} in fees${dep?" and return the deposit":""}.`}
function moveOutChoices(mo){const{lvl,dmg,dep,first:n}=mo,o=(text,sub)=>({text,sub,ok:true});let L;
 if(lvl==="clean")L=dep?[o("Return the full deposit",`${n} gets back all ${money(dep)}. Good for karma.`),o("Keep the deposit anyway","Against the law. They will almost certainly sue you, and win.")]:[o("Wish them well","Nothing is owed either way.")];
 else if(lvl==="minor")L=dep?[o("Charge the repairs to the deposit",dmg>=dep?`You keep the whole ${money(dep)} and pay the other ${money(dmg-dep)} yourself.`:`You keep ${money(dmg)} and return the other ${money(dep-dmg)}.`),o("Return the full deposit and pay for repairs",`You pay ${money(dep+dmg)} in total. Good for karma.`),o("Keep the whole deposit","Half the time they let it go. Otherwise they sue and you pay legal fees.")]
  :[o("Pay for the repairs yourself",`You pay ${money(dmg)}.`),o(`Bill ${n} for the repairs`,"They might pay. If they refuse, you cover it.")];
 else L=[o(`Sue for ${money(dmg)} (repairs)`,suitLine(dmg,dmg,dep)),
  o(dep?"Keep the deposit and cover the rest":"Pay the repairs yourself",dep?(dmg>dep?`You keep the deposit and pay ${money(dmg-dep)} more.`:`You keep ${money(dmg)} and return ${money(dep-dmg)}.`):`You pay ${money(dmg)}.`),
  o("Let it go and pay for the damages",`You return the deposit and pay ${money(dmg)}. Good karma.`)];
 return L.map((x,i)=>Object.assign({i},x))}
function vacate(p,why){const t=p.tn;if(!t)return;const c=C(),i=c.props.indexOf(p),lvl=moveOutLevel(p,t,why),pre=p.cond??60,dep=t.depHeld||0;
 let dmg=0,items=[];
 if(lvl==="wrecked"){dmg=Math.max(px(2000),Math.round(p.value*ri(5,15)/1000));if(p.cond!=null)p.cond=Math.max(5,p.cond-ri(30,50))}
 else if(lvl==="minor"){const k=ri(2,3),pool=BREAKS.slice().sort(()=>rnd()-.5).slice(0,k);items=pool.map(x=>x[0]);dmg=Math.max(px(300),Math.round(p.value*pool.reduce((s,x)=>s+x[1],0)));if(p.cond!=null)p.cond=Math.max(5,p.cond-ri(4,10))}
 const n=t.first,full=`${t.first} ${t.last}`,verb=why==="evict"?"was evicted from":"moved out of",rent=t.rent;
 delete p.tn;p.rented=false;
 const mo={ref:String(i),lvl,dmg,dep,pre,rent,tn:full,first:n,addr:p.addr,items};
 if(c.pm)return pmVacate(p,mo);
 const head=`${full} ${verb} ${p.addr}.`;
 const text=lvl==="clean"?`${head}\n\nThe place is in perfect shape, exactly as you handed it over.`
  :lvl==="minor"?`${head}\n\nThey left a few things broken: ${joinList(items)}. Repairs will cost about ${money(dmg)}.`
  :`${head}\n\nThe place is wrecked and unlivable. The repairs will cost about ${money(dmg)}.`;
 const rows=[["Security Deposit",dep?money(dep):"None"]].concat(dmg?[["Repair Cost",money(dmg)]]:[]);
 const pd={kind:"moveout",id:"moveout",title:"Tenant Moved Out",cat:"Landlord",text,rows,who:{name:full,rel:"Tenant"},mo,choices:moveOutChoices(mo)};
 if(S.pending){(S.pq||(S.pq=[])).push(pd)}else S.pending=pd}
function resolveMoveOut(pd,k){const c=C(),m=pd.mo,p=c.props.find(q=>q.addr===m.addr)||null,n=m.first,{lvl,dmg,dep,rent}=m,before=clone(c);let t="";
 const repair=()=>{if(p&&p.cond!=null)p.cond=Math.max(p.cond,Math.min(100,m.pre-ri(0,4)))},fee=suitFee;
 if(lvl==="clean"){
  if(!dep||k===0){if(dep){c.money-=dep;add("karma",1)}add("mood",2);t=dep?`You returned the full ${money(dep)} deposit. ${n} thanked you and left a nice review.`:`You wished ${n} well.`}
  else{const back=Math.round(dep*1.5),f=fee(dep*2);c.money-=back+f;add("karma",-3);add("mood",-5);add("stress",5);t=`You kept the deposit anyway, which is against the law. ${n} sued and won. You paid back the ${money(dep)} deposit plus a penalty and ${money(f)} in legal fees.`}}
 else if(lvl==="minor"){
  if(!dep){if(k===0){c.money-=dmg;repair();t=`You paid ${money(dmg)} for the repairs yourself.`}
   else{repair();if(ch(.6)){c.money+=dmg;c.money-=dmg;t=`${n} agreed to pay for the repairs, and you had them fixed. It cost you nothing in the end.`;add("karma",0)}else{c.money-=dmg;add("stress",2);t=`${n} refused to pay. You covered the ${money(dmg)} yourself.`}}}
  else if(k===0){const used=Math.min(dep,dmg),back=dep-used,rest=dmg-used;c.money-=back+dmg;repair();t=`You used ${money(used)} of the deposit for the repairs and returned the other ${money(back)}.`+(rest>0?` The repairs ran over by ${money(rest)}, which you covered.`:"")}
  else if(k===1){c.money-=dep+dmg;repair();add("karma",1);add("mood",1);t=`You returned the full ${money(dep)} deposit and paid ${money(dmg)} for repairs yourself. ${n} was grateful.`}
  else{repair();if(ch(.5)){c.money-=dmg;add("karma",-2);t=`You kept the whole deposit. ${n} grumbled but let it go. You paid ${money(dmg)} for the repairs.`}
   else{const back=Math.max(0,dep-dmg),f=fee(dep);c.money-=back+dmg+f;add("karma",-3);add("stress",4);t=`You kept the whole deposit. ${n} took you to court and won. You had to return ${money(back)}, plus ${money(f)} in legal fees, and pay ${money(dmg)} for the repairs.`}}}
 else{
  if(pd.choices.length===4)k=k<=1?0:k-1; // saves from before: two lawsuit rows, now one
  if(k===0){const claim=dmg,win=ch(suitOdds(claim,dmg));repair();c.money-=dmg;
   if(win){c.money+=claim;add("mood",4);t=`You sued ${n} for ${money(claim)} and won. You kept the ${money(dep)} deposit too, and the repairs cost you ${money(dmg)}.`}
   else{const f=fee(claim);c.money-=dep+f;add("mood",-4);add("stress",5);t=`You sued ${n} for ${money(claim)} and lost. You had to return the ${money(dep)} deposit, pay ${money(f)} in legal fees, and cover the ${money(dmg)} repairs.`}}
  else if(k===1){const rest=dmg-dep;repair();c.money-=Math.max(dmg,dep);t=dep?(rest>0?`You kept the ${money(dep)} deposit toward the repairs and covered the remaining ${money(rest)}.`:`You kept ${money(dmg)} of the deposit for the repairs and returned the other ${money(-rest)}.`):`You paid ${money(dmg)} to fix the place yourself.`}
  else{c.money-=dep+dmg;repair();add("karma",2);add("mood",-1);t=`You let it go. You returned the ${money(dep)} deposit and paid ${money(dmg)} for the repairs yourself.`}}
 write(t,diff(before,c))}
// ----- Property manager: hire someone to run the rentals (find tenants, handle move-outs, inspect, bill for damage) for a share of the rent.
const PM_TIERS=[{lvl:1,tag:"Basic",pct:6,skill:55,does:"Finds tenants and handles move-outs."},{lvl:2,tag:"Professional",pct:9,skill:75,does:"Also inspects every year (1 week notice) and bills tenants for damage."},{lvl:3,tag:"Elite",pct:12,skill:92,does:"Also screens for the best tenants and keeps them happy."}];
function pmCands(){const c=C();if(!c.pmc||c.pmc.age!==c.age)c.pmc={age:c.age,list:PM_TIERS.map(t=>({...t,name:fname(ch(.5)?"male":"female")+" "+lname()}))};return c.pmc.list}
function pmHire(i){const c=C(),m=pmCands()[+i];if(!m)return R("Pick a manager.",false);if(c.pm)return R("You already have a property manager.",false);if(!c.props.length)return R("You need an investment property first.",false);
 return act(0,()=>{c.pm={name:m.name,tag:m.tag,lvl:m.lvl,pct:m.pct,skill:m.skill,since:c.age,rep:{found:0,insp:0,repairs:0,out:0,fee:0,saved:0}};add("stress",-3);return R(`${m.name} is now your property manager. They keep ${m.pct}% of the rent and run your rentals.`)})}
function pmToggleAuto(){const T=pmTerms();T.auto=!T.auto;return R(T.auto?"Your manager will adjust rents every two years to match property values.":"Your manager will leave rents alone.")}
function pmAsk(kind,i){const c=C();
 if(kind==="pmcr"||kind==="pmmk"){const T=pmTerms(),cr=kind==="pmcr";
  return R("",true,null,{ask:{cat:"Property",icon:"id",title:cr?"Minimum Credit Score":"Rent Markup",desc:cr?"Your manager will only accept tenants with at least this credit score. A higher bar means better tenants, but more empty months.":"How far above the market rent your manager lists your properties. Higher rents mean fewer applicants. Current tenants are raised toward it a little each year, and they won't like it.",rows:[["Now",cr?pmCr(T.minCr):pmMk(T.markup)]],buttons:(cr?PM_CR:PM_MK).map(v=>[cr?pmCr(v):pmMk(v),(cr?"pmcrset|":"pmmkset|")+v]),a:"propact"}})}
 const ask=o=>R("",true,null,{ask:{cat:"Property",icon:o.icon,title:o.title,desc:o.desc,rows:o.rows,buttons:[[o.btn,kind+"|"+i]],a:"propact"}});
 if(kind==="pmhire"){const m=pmCands()[+i];if(!m)return R("Pick a manager.",false);if(!c.props.length)return R("You need an investment property first.",false);
  return ask({icon:"id",title:"Hire "+m.name,desc:m.tag+" property manager. "+m.does,rows:[["Cut of the rent",m.pct+"%"],["Yearly fee per property","Up to "+money(pmRetainer(m))+" (0.1% value cap)"],["Properties managed",String(c.props.length)],["Minimum credit score",pmCr(pmTerms().minCr)],["Rent markup",pmMk(pmTerms().markup)]],btn:"Hire "+m.name})}
 return ask({icon:"x",title:"Let "+c.pm.name+" go?",desc:"You will have to run your rentals yourself again.",rows:[],btn:"Let them go"})}
function pmFire(){const c=C();if(!c.pm)return R("You have no manager.",false);const n=c.pm.name;return act(0,()=>{c.pm=null;return R(`You let ${n} go. The rentals are yours to run again.`)})}
// Group automatic work in the annual timeline, but preserve manager actions outside age-up.
let employeeActions=null;
// Yearly employee actions are summarized per employee (counts); the full list sits behind a "Show all" toggle (\u0001 splits summary from details).
const EMP_KINDS=[[/^scheduled (\d+) posts/,"post scheduled","posts scheduled"],[/found a tenant/,"tenant found","tenants found"],[/could not find/,"search without luck","searches without luck"],[/found damage/,"damage fixed","damage fixed"],[/inspected|found damage/,"inspection","inspections"],[/raised the rent/,"rent raise","rent raises"],[/held off/,"raise held back","raises held back"],[/addressed tenant concerns/,"tenant care visit","tenant care visits"],[/arranged maintenance/,"maintenance job","maintenance jobs"],[/moving out/,"move-out","move-outs"],[/invested/,"investment","investments"],[/serviced/,"car service","car services"],[/left because/,"quit unpaid","quit unpaid"]];
function summarizeEmployeeActions(list){const by={},order=[];
 for(const t of list){const m=/^([A-Z][^\s]+ [A-Z][^\s]+) (.*)$/.exec(t),who=m?m[1]:"Staff",r=m?m[2]:t;if(!by[who]){by[who]={};order.push(who)}
  let hit=false;for(const k of EMP_KINDS){if(k[0].test(r)){const pm=/^scheduled (\d+) posts/.exec(r),n=pm?+pm[1]:1;const o=by[who][k[2]]||(by[who][k[2]]={n:0,one:k[1]});o.n+=n;hit=true}}
  if(!hit){const o=by[who].tasks||(by[who].tasks={n:0,one:"task"});o.n++}}
 return order.map(w=>w+": "+Object.entries(by[w]).map(([lab,o])=>o.n+" "+(o.n===1?o.one:lab)).join(", ")).join("\n")+"\u0001"+list.map(t=>"• "+t).join("\n")}
function employeeLog(t){if(employeeActions)employeeActions.push(t);else write("Employee Actions","• "+t)}
function pmManage(p){const c=C(),m=c.pm;if(!m||!p.addr)return;const rep=m.rep||(m.rep={found:0,insp:0,repairs:0,out:0,fee:0,saved:0});
 const T=pmTerms();if(!p.tn&&p.rented===false){const L={rent:pmRent(p),feat:"none",loc:p.loc||"quiet",pet:"cats",dep:"1"},minImp=[30,45,60][m.lvl-1];
  if(ch(Math.min(.98,.7+m.skill/300)*Math.min(1,listingChance(p,L)/.97)))for(let k=0;k<8;k++){const t=mkCandidate(p,L);if(t.imp>=minImp&&t.cr>=T.minCr&&t.crim<=(m.lvl>=2?0:1)){moveIn(p,L,t);rep.found++;employeeLog(`${m.name} found a tenant for ${p.addr}: ${t.first} ${t.last} at ${money(L.rent)} a month.`);break}}if(!p.tn)employeeLog(`${m.name} could not find a suitable tenant for ${p.addr}.`)}
 const t=p.tn;if(!t)return;
 if(m.lvl>=2){const pen=m.lvl>=3?80:65;if(p.cond!=null&&p.cond<pen&&t.sat<75){const mc=maintCost(p);c.money-=mc;p.cond=Math.min(100,p.cond+ri(6,12));t.sat=clamp(t.sat+3);m.rep.care=(m.rep.care||0)+1;employeeLog(`${m.name} arranged maintenance at ${p.addr} for ${money(mc)}.`)}
  else if(t.sat<65){c.money-=px(200);t.sat=clamp(t.sat+ri(2,4));m.rep.care=(m.rep.care||0)+1;employeeLog(`${m.name} addressed tenant concerns at ${p.addr} for ${money(px(200))}.`)}}
 if(T.auto){if(p.pmAdj==null)p.pmAdj=c.age;else if(c.age-p.pmAdj>=2){const target=pmRent(p),d=pmRaise(p,t,m,target);if(d.hold!==undefined){m.rep.held=(m.rep.held||0)+1;employeeLog(`${m.name} held off raising rent at ${p.addr} to protect tenant retention.`)}else if(d.rent>t.rent){p.pmAdj=c.age;t.rent=d.rent;t.sat=clamp(t.sat-d.hit);m.rep.raised=(m.rep.raised||0)+1;employeeLog(`${m.name} raised the rent at ${p.addr} to ${money(d.rent)} a month.`+(d.rent<target?" They kept it gradual so "+t.first+" would stay happy.":""))}else p.pmAdj=c.age}}
 if(m.lvl>=3)t.sat=clamp(t.sat+ri(0,2));
 if(m.lvl>=2&&p.insp!==c.age){p.insp=c.age;rep.insp++;t.sat=clamp(t.sat+1);
  if(ch(.15)){const dmg=Math.max(px(300),Math.round(p.value*ri(5,20)/10000)),pays=ch(t.sat>=50?.7:.5);if(!pays)c.money-=dmg;t.sat=clamp(t.sat-4);if(p.cond!=null)p.cond=Math.min(100,p.cond+ri(8,14));rep.repairs++;
   employeeLog(`${m.name} found damage at ${p.addr} and had it fixed. ${t.first} ${pays?"paid for it":"refused to pay, so you covered "+money(dmg)}.`)}else employeeLog(`${m.name} inspected ${p.addr} and found no damage.`)}}
const PM_CR=[300,550,600,650,700,750],PM_MK=[-10,0,5,10,15,20,30];
const pmTerms=()=>{const c=C();return c.pmset||(c.pmset={minCr:600,markup:0,auto:false})};
const pmRent=p=>{const mk=pmTerms().markup,raw=marketRent(p)*(1+mk/100),s=rentStep(raw);return Math.max(s,Math.round(raw/s)*s)};
const pmMk=v=>(v>0?"+":"")+v+"%",pmCr=v=>v<=300?"Any":String(v);
const pmRetainer=m=>px(1000*m.lvl);
function pmFee(rev,m=C().pm){return Math.round(rev*m.pct/100)+C().props.reduce((s,p)=>s+Math.min(pmRetainer(m),Math.round(p.value*.001)),0)}
// The manager decides each raise: they hold off if the tenant is unhappy, late, stretched, or about to renew unhappy; otherwise they raise by a step sized to how happy the tenant is, never below 55 satisfaction.
function pmRaise(p,t,m,target){const gap=target/t.rent-1;if(gap<=.01)return{rent:t.rent,hit:0};
 if(t.sat<55||t.late||(t.inc&&target*12>t.inc*.5)||(t.term<=1&&t.sat<70))return{hold:"no"};
 let step=Math.min(gap,(t.sat>=80?.10:t.sat>=70?.06:.03)*(.7+m.skill/150));let hit=Math.round(1+step*40);
 while(hit>t.sat-55&&step>.01){step*=.7;hit=Math.round(1+step*40)}
 if(hit>t.sat-55)return{hold:"no"};
 const rent=Math.max(t.rent+1,Math.round(t.rent*(1+step)/rentStep(t.rent))*rentStep(t.rent));return{rent:Math.min(rent,target),hit}}
function pmPay(rev,exp){const c=C(),m=c.pm;if(!m)return;const fee=pmFee(rev,m);m.rep=m.rep||{};m.rep.fee=fee;if(fee)exp.push(["Property manager",fee])}
function pmStart(){const m=C().pm;if(m)m.rep={found:0,insp:0,repairs:0,out:0,fee:0,saved:0}}
function pmVacate(p,mo){const c=C(),{lvl,dmg,dep,pre,first:n,addr}=mo,m=c.pm;if(m.rep)m.rep.out++;
 const fixc=()=>{if(p.cond!=null)p.cond=Math.max(p.cond,Math.min(100,pre-ri(0,4)))};let t;
 if(lvl==="clean"){c.money-=dep;t=`${m.name} handled ${n} moving out of ${addr}. The place was fine and the deposit went back.`}
 else if(lvl==="minor"){const used=Math.min(dep,dmg);c.money-=dep-used+dmg;fixc();t=`${m.name} handled ${n} moving out of ${addr}, and charged ${money(used)} of the deposit for repairs. The repairs cost ${money(dmg)}.`}
 else{c.money-=Math.max(dmg,dep);fixc();t=`${m.name} handled ${n} moving out of ${addr}. The place was wrecked: the deposit went toward the ${money(dmg)} repairs.`}
 employeeLog(t)}
function tickRental(p){const c=C();const t=tenantOf(p);if(!t)return rentOf(p);
 // One-time saved-game rental economy correction; deposits already held remain unchanged.
 if(!t.rentBalance){t.rent=Math.round(t.rent*10/6.5);if(t.inc)t.inc=Math.round(t.inc*10/6.5);t.rentBalance=true}
 t.age++;t.yrs++;t.late=false;t.close=clamp(t.close+ri(-4,3));t.sat=clamp(t.sat+Math.round((tenTarget(p,t)-t.sat)/2)+ri(-5,5));
 const pet=lsGet(LS_PET,t.pet);
 if(t.crim&&ch(.08*t.crim)){const d=ri(4,12);if(p.cond!=null)p.cond=Math.max(5,p.cond-d);write(`${t.first} ${t.last} was caught causing trouble at ${p.addr}. The place took a beating.`)}
 if(ch(pet[3])){const d=ri(4,10);if(p.cond!=null)p.cond=Math.max(5,p.cond-d);write(`${t.first}'s pets chewed up part of ${p.addr}.`)}
 if(((t.sat<35&&ch(.4))||((t.cr||700)<550&&ch(.3))||(t.inc&&t.rent*12>t.inc*.6&&ch(.3)))&&!t.late){t.late=true;write(`${t.first} ${t.last} fell behind on the rent at ${p.addr}.`)}
 // Collect the year just lived, before renewing or removing the tenant. Late rent costs two months; an early exit costs six.
 const rent=t.rent*(t.late?10:12);
 if(t.sat<20&&ch(.5)){const partial=t.rent*(t.late?4:6);vacate(p,"left");return partial}
 t.term--;if(t.term<=0){if(t.sat>=45&&ch(.75)){t.term=ri(1,3);write(`${t.first} ${t.last} renewed the lease at ${p.addr}.`)}else vacate(p,"left")}return rent}
function listingStop(ref){const c=C(),p=propOf(ref);if(!p||ref==="home")return"You can only list investment properties.";if(c.prison)return"You can't do that from prison.";ensureTenant(p);if(p.tn)return"This property already has a tenant.";return null}
function listingState(ref){const p=propOf(ref),r=rentRange(p);if(!p.loc)p.loc=pick(LS_LOC)[0];return{ref,feat:"none",loc:p.loc,pet:"cats",dep:"1",rent:r.m}}
function listingChance(p,L){const r=L.rent/marketRent(p);return Math.max(.12,Math.min(.99,.97-(r-1)*.7+listAppeal(L)))}
function postListing(L){const c=C(),p=propOf(L.ref),stop=listingStop(L.ref);if(stop)return R(stop,false);
 const r=rentRange(p);L={...L,rent:Math.max(r.lo,Math.min(r.hi,+L.rent||r.m))};
 if(p.listYr!==c.age){p.listYr=c.age;p.listN=0}if((p.listN||0)>=5)return R("The market is quiet. Try again next year.",false,{kicker:"Property",title:"Market Is Quiet",tone:"no",body:`You've already listed ${p.addr} five times this year and nobody new is looking.\n\nTry again next year.`,bars:[],money:0});
 return act(0,()=>{p.listN=(p.listN||0)+1;p.loc=L.loc;const chance=listingChance(p,L);
  if(!ch(chance)){return R(`Nobody applied for ${p.addr} at ${money(L.rent)} a month. Try a lower rent or a more appealing listing.`,true,{kicker:"Property",title:"No Applicants",tone:"no",body:`Your listing for ${p.addr} at ${money(L.rent)} a month didn't get any serious applicants.\n\nTry a lower rent, a better feature, or a friendlier pet or deposit policy.`,bars:[],money:0})}
  S.rent={ref:L.ref,L,c:mkCandidate(p,L),checked:false,n:1};
  return R(`Someone applied to rent ${p.addr}.`)})}
const CAND_JOBS=["Teacher","Nurse","Accountant","Electrician","Chef","Software developer","Magician","Dentist","Musician","Barista","Lawyer","Plumber","Pilot","Photographer","Mechanic","Real estate agent","Artist","Engineer","Banker","Actor","Pharmacist","Librarian","Carpenter","Designer","Consultant"];
function mkCandidate(p,L){const t=mkTenant(p,L);const cr=Math.round(Math.max(300,Math.min(850,pick([520,580,640,690,720,760,800])+ri(-60,60))));
 const x=rnd(),ev=x<.8?0:x<.95?1:2,y=rnd(),crim=y<.82?0:y<.95?1:2;
 const inc=Math.round(L.rent*12*(1.1+rnd()*5)/1000)*1000,nw=Math.round(inc*(.3+rnd()*11)/1000)*1000;
 const kids=ch(.45)?ri(1,3):0,adults=ch(.6)?1:2;
 const imp=Math.round(Math.max(5,Math.min(98,25+(cr-300)/10+ri(-12,30)-ev*10-crim*12)));
 Object.assign(t,{cr,ev,crim,inc,nw,job:pick(CAND_JOBS),kids,adults,imp});t.close=Math.max(10,Math.min(60,Math.round(imp/2)+ri(-5,5)));return t}
const candHe=t=>t.g==="male"?"him":"her";
function moveIn(p,L,t){const c=C(),dep=(+L.dep)*L.rent;t.depHeld=dep;c.money+=dep;p.tn=t;p.rented=true;p.insp=null;
 return R(`${t.first} ${t.last} signed a lease for ${p.addr} at ${money(L.rent)} a month.`,true,{kicker:"Property",title:"Tenant Found",tone:"yes",body:`${t.first} ${t.last} will rent ${p.addr} for ${money(L.rent)} a month (${money(L.rent*12)} a year).${dep?`\n\nYou collected a ${money(dep)} security deposit.`:""}`,bars:[],money:0})}
function rentChoose(k){const D=S.rent;if(!D)return R("Nobody is waiting to be interviewed.",false);const p=propOf(D.ref);if(!p||p.tn){S.rent=null;return R("That listing is closed.",false)}
 if(k==="surprise")k=pick(D.checked?["approve","next","stop"]:["approve","check","next","stop"]);
 if(k==="check"){D.checked=true;return R("The background check came back.")}
 if(k==="approve"){const t=D.c,L=D.L;S.rent=null;return act(0,()=>moveIn(p,L,t))}
 if(k==="next"){if(D.n>=5){S.rent=null;return R("No more applicants came in. Try again later.",true,{kicker:"Property",title:"No More Applicants",tone:"no",body:`You've interviewed everyone who applied for ${p.addr}. Try posting again with different terms.`,bars:[],money:0})}
  D.n++;D.c=mkCandidate(p,D.L);D.checked=false;return R("You looked for another candidate.")}
 if(k==="stop"){S.rent=null;return R(`You stopped looking for a tenant for ${p.addr}.`)}
 return R("Pick an option.",false)}
function leaseInfo(ref){const p=propOf(ref),t=p&&tenantOf(p);if(!t)return R("Nobody is renting this place.",false);
 const body=`Tenant: ${t.first} ${t.last}\nRent: ${money(t.rent)} a month (${money(t.rent*12)} a year)\nMarket rent: ${money(marketRent(p))} a month\nDeposit held: ${t.depHeld?money(t.depHeld):"none"}\nPets: ${lsGet(LS_PET,t.pet)[1]}\nLease started: age ${t.since}\nYears left on lease: ${Math.max(1,t.term)}\nSatisfaction: ${t.sat}%`;
 return R("",true,{kicker:"Property",title:"Lease Agreement",tone:"",body,bars:[],money:0})}
const maintCost=p=>Math.round(p.value*.001)+200;
function maintain(ref){const c=C(),p=propOf(ref);if(!p||p.cond==null)return R("Nothing to maintain.",false);if(p.maint===c.age)return R("You already had maintenance done this year.",false);
 const cost=maintCost(p);if(c.money<cost)return R(`Maintenance would cost ${money(cost)}.`,false);
 return act(0,()=>{c.money-=cost;p.maint=c.age;p.cond=Math.min(100,p.cond+ri(6,12));const t=ref==="home"?null:p.tn;if(t)t.sat=clamp(t.sat+ri(4,9));
  return R(`You paid ${money(cost)} for maintenance at your ${propWord(p)}${t?`. ${t.first} noticed and is happier`:""}.`)})}
const TEN_ACTS={askout:["Ask Out","Ask {h} out","heart"],befriend:["Befriend","Befriend {h}","handshake"],compliment:["Compliment","Pay {h} a compliment","wink"],convo:["Conversation","Have a conversation with {h}","chat"],
 evict:["Evict","Evict {h}","boot"],gift:["Gift",`Choose a gift for {h}`,"gift"],hookup:["Hook Up","Hook up with {h}","heart"]};
const isTenant=p=>p&&p.rel==="tenant";
function tenantProp(id){return(C().props||[]).find(q=>q.tn&&q.tn.id===id)}
function tenantActions(p){const c=C(),l=["askout","befriend","compliment","convo","evict","gift"];if(c.prison)return[];
 if(c.age>=18&&p.age>=18&&attracted(p))l.push("hookup");if(!(c.age>=18&&p.age>=18&&attracted(p)))l.splice(0,1);return l}
function tenantInteract(a,id){const c=C(),p=person(id),q=tenantProp(id);if(!p||!q)return R("They're not your tenant anymore.",false);
 if(!tenantActions(p).includes(a))return R("You can't do that.",false);const n=p.first,he=p.g==="male"?"he":"she",He=he[0].toUpperCase()+he.slice(1),charm=c.st.charm;
 switch(a){
 case"befriend":return act(0,()=>{if(ch(.4+(charm-50)/200+p.close/300)){p.close=clamp(p.close+ri(8,14));p.sat=clamp(p.sat+3);return R(`You and ${n} are getting along better. Maybe being friends with your landlord isn't so bad.`)}p.close=clamp(p.close-2);return R(`${n} kept things professional.`)});
 case"compliment":return act(0,()=>{if(ch(.6+(charm-50)/250)){p.close=clamp(p.close+ri(3,8));p.sat=clamp(p.sat+2);return R(`You complimented ${n}'s taste in decorating and ${he} beamed.`)}p.close=clamp(p.close-2);return R(`You complimented ${n}. It came out strangely.`)});
 case"convo":if(p.talked===c.age)return R(`You already had a real conversation with ${n} this year.`,false);return act(0,()=>{p.talked=c.age;const good=ch(.55+(charm-50)/200);p.close=clamp(p.close+(good?ri(3,7):-ri(1,4)));if(good)p.sat=clamp(p.sat+2);return R(good?`You and ${n} chatted for an hour about the neighborhood.`:`You tried to chat with ${n}, but ${he} was in a hurry.`)});
 case"gift":return giftPrompt(id);
 case"evict":return act(0,()=>{add("mood",-2);add("karma",-1);vacate(q,"evict");return R(`You evicted ${n} from ${q.addr}. The place is empty now.`)});
 case"askout":if(partner())return R("You're already in a relationship.",false);return act(0,()=>{
  if(ch(.15+(charm-50)/150+(c.looks-50)/250+(p.close-50)/200)){const t=q.tn;delete q.tn;q.rented=false;t.rel="partner";t.close=clamp(ri(55,70));t.income=Math.round(ri(20,80)*1000*CI().inc);t.met=c.age;["rent","feat","loc","pet","dep","ap","since","term","yrs","late","depHeld","sat"].forEach(k=>delete t[k]);c.people.push(t);add("mood",10);glow(4);
   return R(`${n} said yes! ${He} moved out of ${q.addr} to be with you.`)}
  p.close=clamp(p.close-ri(5,12));add("mood",-3);return R(`${n} turned you down. Things are a little awkward at ${q.addr}.`)});
 case"hookup":return act(0,()=>{if(ch(.2+(charm-50)/150+(p.close-40)/200)){p.close=clamp(p.close+ri(6,12));add("mood",5);return R(`You and ${n} spent the evening together. It stayed between you two.`)}
   p.close=clamp(p.close-ri(5,10));p.sat=clamp(p.sat-5);add("mood",-3);return R(`${n} wasn't interested and left it at that.`)})}
 return R("Nothing happened.",false)}

// ----- Landlord events: only fire when you actually rent out at least one property -----
// fx keys: sat close (tenant) · cond value% (property) · mr (months of rent as money) money mood karma stress · rentPct term · vacate:"left"|"evict"
const TEN_EVENTS=[
 {t:"{n} wants to do some repairs around {a} and is asking for your permission.",c:[
  {t:"Sure, go ahead",chance:.75,fx:{cond:7,sat:6,close:4},r:"{n} did a great job fixing the place up. It looks better than before.",failFx:{cond:-6,sat:-2},failR:"{n} meant well, but the repairs made things worse."},
  {t:"You break it, you buy it",chance:.6,fx:{sat:-2,cond:3},r:"{n} agreed to cover any damage and went ahead with the fixes. It went fine.",failFx:{sat:-8,close:-4},failR:"{n} didn't like those terms and decided not to bother. The problem remains."},
  {t:"No",fx:{sat:-8,close:-3},r:"You told {n} to leave the repairs to you. {n} wasn't thrilled."}]},
 {t:"A pipe burst at {a} and {n} is standing in an inch of water.",c:[
  {t:"Hire a plumber right away",fx:{mr:-.5,cond:6,sat:8},r:"You had it fixed within hours. {n} was very grateful."},
  {t:"Send a cheap handyman",chance:.55,fx:{mr:-.15,sat:2},r:"The handyman patched it up on the cheap. It held.",failFx:{mr:-.4,cond:-6,sat:-8},failR:"The cheap fix failed and flooded the kitchen. You paid twice."},
  {t:"Tell {n} to deal with it",fx:{sat:-14,cond:-6,close:-6},r:"You told {n} it was their problem. The damage got worse."}]},
 {t:"{n} lost a job and is asking if you could lower the rent for a while.",c:[
  {t:"Lower the rent",fx:{rentPct:-10,sat:10,close:5,karma:3},r:"You cut {n}'s rent by 10%. {n} nearly cried with relief."},
  {t:"Let them skip a month",fx:{mr:-1,sat:8,close:4,karma:2},r:"You let {n} skip a month's rent. {n} promised to make it up."},
  {t:"Tough luck",chance:.7,fx:{sat:-8,close:-4},r:"You said the rent is the rent. {n} stayed, but things are cold.",failFx:{sat:-16,vacate:"left"},failR:"{n} gave notice and moved out."}]},
 {t:"{n} wants to adopt a dog and asks if that's alright.",c:[
  {t:"Sure, go ahead",chance:.75,fx:{sat:8,close:4},r:"{n} adopted a puppy. It chewed one cabinet, but the lease is safe.",failFx:{sat:6,cond:-5},failR:"{n} adopted a puppy. It chewed through a door frame."},
  {t:"Only with a pet deposit",fx:{mr:.5,sat:2},r:"{n} agreed to a pet deposit and paid up."},
  {t:"No pets",fx:{sat:-6,close:-2},r:"You said no pets. {n} sighed and dropped it."}]},
 {t:"{n} asks if they can paint the walls at {a}.",c:[
  {t:"Sure, pick a color",chance:.7,fx:{cond:4,sat:5},r:"{n} picked a lovely color. The place looks fresher.",failFx:{cond:-2,sat:2},failR:"{n} chose a very bold color. You'll have to paint it back."},
  {t:"Only if you paint it back",fx:{sat:-1},r:"{n} agreed to repaint it before moving out."},
  {t:"No",fx:{sat:-5},r:"You told {n} the walls stay as they are."}]},
 {t:"A neighbor complained that {n} has been making a lot of noise.",c:[
  {t:"Have a friendly word",chance:.7,fx:{sat:-2,close:2},r:"You had a friendly chat. {n} promised to keep it down.",failFx:{sat:-6},failR:"{n} got defensive about it, but the noise stopped."},
  {t:"Send a formal warning",fx:{sat:-10,close:-4},r:"You sent {n} a formal notice. The noise stopped, along with the goodwill."},
  {t:"Ignore it",fx:{mood:-1,karma:-1},r:"You ignored it. The neighbor is still annoyed."}]},
 {t:"{n} wants to renew the lease early.",c:[
  {t:"Renew at the same rent",fx:{term:2,sat:5},r:"You renewed {n}'s lease for two more years."},
  {t:"Renew with a 5% raise",chance:.6,fx:{term:2,rentPct:5,sat:-3},r:"{n} grumbled but signed at a slightly higher rent.",failFx:{sat:-8,vacate:"left"},failR:"{n} refused the raise and decided to move out."},
  {t:"Not now",fx:{sat:-3},r:"You told {n} you'd think about it. {n} looked a bit worried."}]},
 {t:"You found out {n} has someone staying at {a} who isn't on the lease.",c:[
  {t:"Allow it, add a fee",chance:.7,fx:{mr:.3,sat:-2},r:"{n} agreed to pay a monthly fee for the extra person.",failFx:{sat:-8},failR:"{n} refused to pay and had words with you."},
  {t:"Demand they leave",fx:{sat:-9,close:-5},r:"You insisted. The guest left, and {n} is not happy."},
  {t:"Ignore it",fx:{cond:-3},r:"You looked the other way. The place saw a bit more wear."}]},
 {t:"{n} reports bugs in the kitchen at {a}.",c:[
  {t:"Pay for an exterminator",fx:{mr:-.3,sat:6,cond:3},r:"The exterminator cleared the bugs out. {n} was relieved."},
  {t:"Blame their housekeeping",chance:.4,fx:{sat:-2},r:"{n} accepted the blame and started cleaning more.",failFx:{sat:-12,close:-6},failR:"{n} was furious and said they've never seen a bug before moving in."},
  {t:"Ignore it",fx:{sat:-9,cond:-4},r:"You ignored it. The bugs did not."}]},
 {t:"{n} invites you over for dinner at {a}.",c:[
  {t:"Accept",fx:{close:8,mood:3,sat:3},r:"You had a lovely dinner with {n}. You may have a friend for life."},
  {t:"Politely decline",fx:{close:-1},r:"You politely declined. Keeping things professional."}]},
 {t:"The dishwasher at {a} stopped working and {n} wants a replacement.",c:[
  {t:"Replace it",fx:{mr:-.4,sat:8},r:"You bought a new dishwasher. {n} said it's the nicest one on the street."},
  {t:"Try a cheap repair",chance:.5,fx:{mr:-.1,sat:2},r:"A quick repair got it working again.",failFx:{mr:-.25,sat:-5},failR:"The repair didn't hold and you ended up replacing it anyway."},
  {t:"Their problem",fx:{sat:-10,close:-4},r:"You told {n} that appliances are not your concern. Not your finest moment."}]},
 {late:1,t:"late",c:[
  {t:"Demand payment",chance:.6,fx:{owed:1,sat:-4,close:-2},r:"You demanded payment and {n} paid every cent owed.",failFx:{owed:.3,sat:-9,close:-5},failR:"{n} could only scrape together part of what was owed."},
  {t:"Come back later",fx:{sat:2},r:"You told {n} you'd come back later. Nothing was paid."},
  {t:"Evict {him}",fx:{vacate:"evict",karma:-2,mood:-2},r:"You started eviction proceedings. {n} was out within weeks."}]},
 {t:"{n}'s rent payment bounced.",c:[
  {t:"Give a grace period",chance:.8,fx:{sat:5,close:3},r:"You gave {n} a week. The payment came through.",failFx:{mr:-.5,sat:2},failR:"{n} never really paid. You ate the cost this time."},
  {t:"Charge a late fee",fx:{mr:.1,sat:-6},r:"You charged a late fee. {n} paid it, annoyed."},
  {t:"Start the eviction process",fx:{vacate:"evict",karma:-2,mood:-2},r:"You started eviction proceedings. {n} was out within weeks."}]},
 {t:"Someone tried to break into {a} while {n} was out.",c:[
  {t:"Install new locks",fx:{mr:-.15,sat:6},r:"You installed new locks the same day. {n} feels safer."},
  {t:"Offer to install a security system",fx:{mr:-.4,sat:9,value:1},r:"You installed a full security system. {n} was thrilled and the place is worth a bit more."},
  {t:"Ignore it",fx:{sat:-12,cond:-3},r:"You did nothing. {n} no longer feels safe."}]},
 {t:"{n} asks to install solar panels on the roof of {a}.",c:[
  {t:"Sure, they pay for it",chance:.8,fx:{value:2,sat:5},r:"{n} paid for the panels. The property's value went up.",failFx:{sat:-2,cond:-4},failR:"The install damaged a few roof tiles."},
  {t:"Refuse",fx:{sat:-3},r:"You said no. {n} shrugged."}]},
 {t:"{n} held a big party at {a} and some things got broken.",c:[
  {t:"Charge them for the damage",chance:.65,fx:{mr:.4,sat:-5,close:-3},r:"{n} paid for the damage.",failFx:{sat:-10,close:-6,cond:-4},failR:"{n} refused to pay and the damage stayed."},
  {t:"Let it slide",fx:{cond:-4,sat:4},r:"You let it slide. {n} promised never to do it again."},
  {t:"Give a strict warning",fx:{sat:-6,close:-2},r:"You gave {n} a stern warning in writing."}]},
 {t:"{n} asks if they can list a room at {a} on a short-term rental site.",c:[
  {t:"Allow it for a cut",chance:.65,fx:{mr:.6,sat:4},r:"{n} agreed to give you a cut of the income. It was lucrative.",failFx:{mr:.2,cond:-8,sat:-3},failR:"A string of guests trashed the place, though the cut was nice."},
  {t:"Refuse",fx:{sat:-4},r:"You said no short-term rentals."}]},
 {t:"{n} reports mold in the bathroom of {a}.",c:[
  {t:"Pay for remediation",fx:{mr:-.6,cond:8,sat:7},r:"You had the mold professionally removed. The bathroom looks great."},
  {t:"Wipe it with bleach",chance:.5,fx:{mr:-.05,sat:1},r:"A good scrub did the trick.",failFx:{cond:-8,sat:-8},failR:"The mold came right back, worse than before."},
  {t:"Deny it's a problem",fx:{cond:-6,sat:-12,close:-6},r:"You denied it. {n} is now taking photos."}]},
 {t:"{n} says they need to move out early.",c:[
  {t:"Let them go, return the deposit",fx:{vacate:"left",karma:2},r:"You let {n} go. It was a clean break."},
  {t:"Hold them to the lease",chance:.55,fx:{sat:-8,close:-5},r:"{n} grumbled and stayed on.",failFx:{vacate:"left",sat:-10},failR:"{n} left anyway, and you're stuck with an empty place."},
  {t:"Offer to help them find a replacement",fx:{close:5,sat:3,term:-1},r:"You helped find a replacement. {n} was grateful."}]},
 {t:"{n} offers to do landscaping at {a} in exchange for a little help.",c:[
  {t:"Sure, go ahead",chance:.85,fx:{cond:5,value:1,sat:6},r:"{n} transformed the yard. The place has real curb appeal now.",failFx:{cond:-2,sat:1},failR:"The landscaping turned into a swamp, but nobody got hurt."},
  {t:"Pay them for it",fx:{mr:-.2,cond:6,sat:7,close:4},r:"You paid {n} for the work. The yard looks fantastic."},
  {t:"No thanks",fx:{},r:"You said no thanks. {n} shrugged."}]},
 {t:"{n} left a note: the heating at {a} has been unreliable all winter.",c:[
  {t:"Replace the system",fx:{mr:-.8,cond:8,sat:10,value:1},r:"You replaced the heating system. {n} is thrilled."},
  {t:"Call someone to patch it",chance:.6,fx:{mr:-.2,sat:4},r:"A technician patched it. {n} is warm again.",failFx:{mr:-.3,sat:-6},failR:"The patch failed. You called someone a second time."},
  {t:"Tell them to wear a sweater",fx:{sat:-14,close:-8},r:"You told {n} to wear a sweater. {n} is not a fan of yours."}]},
 {t:"{n} invited you over for dinner at {a}.",c:[
  {t:"Gladly accept",chance:.85,fx:{mood:4,close:8,sat:5},r:"You had a lovely dinner at {a} with {n}. {n} even sent you home with leftovers.",failFx:{mood:-3,close:2,sat:1},failR:"Dinner was awkward. {n} asked about the rent twice."},
  {t:"Bring a bottle of wine",fx:{money:-40,mood:5,close:10,sat:6},r:"You brought wine and stayed late. {n} now thinks of you as more than a landlord."},
  {t:"Politely decline",fx:{sat:-2},r:"You said you were busy. {n} understood."}]},
 {t:"{n} is throwing a housewarming party at {a} and invited you.",c:[
  {t:"Go and mingle",chance:.8,fx:{mood:5,close:6,sat:4},r:"You had a great time. {n}'s friends were a riot.",failFx:{mood:-4,stress:3,close:1},failR:"The party was loud and somebody spilled punch on you."},
  {t:"Drop by briefly with a gift",fx:{money:-30,mood:2,close:4,sat:3},r:"You stopped in with a small gift. {n} was touched."},
  {t:"Stay home",fx:{},r:"You stayed home. {n} didn't mind."}]},
 {t:"{n} wants to repaint the walls at {a} a bolder color.",c:[
  {t:"Allow it",chance:.8,fx:{cond:3,sat:5},r:"{n} picked a color that actually looks great.",failFx:{cond:-3,sat:1},failR:"The color was... a choice. You'll need to repaint later."},
  {t:"Allow it if they repaint when they leave",fx:{sat:2,close:2},r:"{n} agreed to repaint before moving out."},
  {t:"Refuse",fx:{sat:-4},r:"You said the walls stay as they are."}]},
 {t:"{n} asks if they can adopt a dog.",c:[
  {t:"Allow it for a pet deposit",chance:.75,fx:{mr:.5,sat:7,close:3},r:"You collected a pet deposit and {n} got a very happy dog.",failFx:{mr:.5,sat:2,cond:-4},failR:"You collected a pet deposit, but the dog chewed up the carpet."},
  {t:"Allow it, no extra charge",fx:{sat:9,close:5,cond:-2},r:"{n} adopted the dog and could not stop thanking you."},
  {t:"Refuse",fx:{sat:-7},r:"You said no pets. {n} wasn't happy."}]},
 {t:"{n} asks for a rent reduction because money is tight.",c:[
  {t:"Cut the rent by 10%",fx:{rentPct:-10,sat:9,close:5,karma:1},r:"You lowered the rent. {n} was relieved."},
  {t:"Offer a payment plan",chance:.7,fx:{sat:4,close:2},r:"{n} accepted a payment plan and has kept up with it.",failFx:{sat:-4,mr:-.3},failR:"{n} fell behind on the plan, and you lost some rent."},
  {t:"Refuse",fx:{sat:-9,close:-3},r:"You said the rent stays the same. {n} looked stressed."}]},
 {t:"{n} just got engaged and asks if their fiancé can move into {a}.",c:[
  {t:"Allow it, raise the rent 10%",fx:{rentPct:10,sat:2,close:2},r:"{n}'s fiancé moved in. The rent went up and neither of them minded."},
  {t:"Allow it, same rent",fx:{sat:8,close:4},r:"You allowed it at the same rent. {n} was delighted."},
  {t:"Refuse",fx:{sat:-8,close:-4},r:"You said only {n} is on the lease. {n} was upset."}]},
 {t:"{n} had a baby and sends you a photo.",c:[
  {t:"Send a gift",fx:{money:-100,close:8,sat:5,mood:3},r:"You sent a gift basket. {n} was so touched."},
  {t:"Send your congratulations",fx:{close:3,sat:2},r:"You sent a warm message. {n} thanked you."},
  {t:"Ignore it",fx:{sat:-2},r:"You didn't reply."}]},
 {t:"A neighbor complained that {n} has been playing loud music at {a}.",c:[
  {t:"Talk to {n} politely",chance:.8,fx:{sat:1,close:3},r:"{n} apologized and turned it down.",failFx:{sat:-3,close:-2},failR:"{n} brushed you off. The complaints may continue."},
  {t:"Send a formal warning",fx:{sat:-5,close:-3},r:"You sent a written warning. {n} turned the music down, resentfully."},
  {t:"Do nothing",fx:{cond:-1},r:"You did nothing. The neighbors are still unhappy."}]},
 {t:"{n} offers to buy {a} from you.",c:[
  {t:"Accept the offer (8% over value)",fx:{sell:1.08},r:"You sold {a} to {n} for 8% over its value. Congratulations."},
  {t:"Counter for 20% over value",chance:.4,fx:{sell:1.2},r:"{n} accepted your counteroffer. You sold {a} at a nice profit.",failFx:{sat:-6,close:-3},failR:"{n} said that was too much and withdrew the offer."},
  {t:"Decline",fx:{sat:-2},r:"You said {a} isn't for sale."}]},
 {t:"A city inspector is visiting {a} next week.",c:[
  {t:"Pay for a pre-inspection touch-up",chance:.9,fx:{mr:-.3,cond:4},r:"The place passed with flying colors.",failFx:{mr:-.3,money:-300},failR:"You paid for the touch-up and the inspector still found a small violation."},
  {t:"Hope for the best",chance:.6,fx:{},r:"The inspector didn't find anything.",failFx:{money:-1500,cond:-2},failR:"The inspector found violations and fined you."}]},
 {t:"{n} asks to extend the lease for three more years at the same rent.",c:[
  {t:"Accept",fx:{term:3,sat:6,close:2},r:"You signed a three-year extension. {n} is staying put."},
  {t:"Counter with a 5% raise",chance:.6,fx:{term:3,rentPct:5,sat:-2},r:"{n} agreed to a small raise and signed for three more years.",failFx:{sat:-6},failR:"{n} said the raise was too much and kept their current lease."},
  {t:"Decline",fx:{sat:-5},r:"You said you'd rather keep your options open."}]}];
function applyTenFx(fx,p,t,pd){const c=C();if(!fx)return;
 if(fx.owed&&pd&&pd.owed)c.money+=Math.round(pd.owed*fx.owed);
 if(fx.sat)t.sat=clamp(t.sat+fx.sat);if(fx.close)t.close=clamp(t.close+fx.close);
 if(fx.cond&&p.cond!=null)p.cond=Math.max(5,Math.min(100,p.cond+fx.cond));if(fx.value)p.value=Math.round(p.value*(1+fx.value/100));
 if(fx.mr)c.money+=Math.round(fx.mr*t.rent);if(fx.money)c.money+=evm(fx.money);
 for(const k of["mood","karma","stress"])if(fx[k])add(k,fx[k]);
 if(fx.rentPct)t.rent=Math.max(10,Math.round(t.rent*(1+fx.rentPct/100)));if(fx.term)t.term=Math.max(1,t.term+fx.term)}
function landlordProps(){const c=C();(c.props||[]).forEach(ensureTenant);return(c.props||[]).map((p,i)=>[p,i]).filter(([p])=>p.tn)}
const pname=p=>p.first+" "+p.last;
const MWORD=["","one","two","three","four","five"];
function rollTenantEvent(){const c=C();if(S.pending||c.prison||c.age<18||!c.alive)return;const L=landlordProps();if(!L.length||!ch(.3))return;
 const[p,i]=pick(L),t=p.tn,eid=ri(0,TEN_EVENTS.length-1),E=TEN_EVENTS[eid],he=t.g==="male"?"he":"she",him=t.g==="male"?"him":"her",fill=s=>s.replace(/\{n\}/g,t.first).replace(/\{a\}/g,p.addr).replace(/\{him\}/g,him).replace(/\{he\}/g,he);
 const pd={kind:"tenant",id:"tenant",title:"Tenant",cat:"Landlord",ref:String(i),eid,text:fill(E.t),who:{name:pname(t),rel:"Tenant"},choices:E.c.map((x,k)=>({i:k,text:fill(x.t),ok:true}))};
 if(E.late){const m=ri(2,4);pd.owed=t.rent*m;pd.title="Late Rent";pd.text=`Your tenant, ${pname(t)}, is ${MWORD[m]} months behind on rent!\n\n${cap(he)} says it's because ${he} just couldn't afford it.`;pd.rows=[["Rent",money(t.rent)+" per Month"],["Amount Owed",money(pd.owed)]]}
 if(!S.pending)S.pending=pd}
// ---------- Kid events ----------
const KID_EVENTS=[
 {n:"Mumps",a:[3,17],ill:1,t:"Your {rel}, {n}, is suffering from mumps.",cost:[150,600]},
 {n:"Chickenpox",a:[2,17],ill:1,t:"Your {rel}, {n}, caught chickenpox.",cost:[100,400]},
 {n:"The Flu",a:[1,17],ill:1,t:"Your {rel}, {n}, has a bad case of the flu.",cost:[80,300]},
 {n:"Ear Infection",a:[1,10],ill:1,t:"Your {rel}, {n}, has an ear infection.",cost:[100,350]},
 {n:"Strep Throat",a:[4,17],ill:1,t:"Your {rel}, {n}, has strep throat.",cost:[100,300]},
 {n:"Broken Arm",a:[5,17],ill:1,t:"Your {rel}, {n}, broke an arm falling off a bike.",cost:[400,1800]},
 {a:[1,2],good:1,t:"Your {rel}, {n}, took their first steps today!",mood:6,close:3},
 {a:[1,2],good:1,t:"Your {rel}, {n}, said their first word. It was \"mama\" or maybe \"dada\".",mood:6,close:3},
 {a:[6,17],good:1,t:"Your {rel}, {n}, scored the winning goal at their game!",mood:5,close:3},
 {a:[6,17],t:"Your {rel}, {n}, brought home an excellent report card.",c:[
  {t:"Throw a celebration dinner",fx:{money:-120,mood:5,close:6},r:"You took {n} out to celebrate. They beamed all night."},
  {t:"Give a big hug and some praise",fx:{mood:3,close:4},r:"You told {n} how proud you are."},
  {t:"Say keep it up",fx:{close:1},r:"You told {n} to keep it up."}]},
 {a:[7,17],t:"{n} got into a scuffle at school and the principal called you in.",c:[
  {t:"Talk it through calmly",fx:{close:4,mood:-1},r:"You talked with {n} about handling anger. It helped."},
  {t:"Ground {n}",fx:{close:-3},r:"You grounded {n} for a week."},
  {t:"Stand up for {n}",fx:{close:6,karma:-1},r:"You defended {n} to the principal."}]},
 {a:[7,16],t:"{n} is being bullied at school.",c:[
  {t:"Talk to the school",fx:{close:5,mood:-1},r:"You met with the school. The bullying calmed down."},
  {t:"Teach {n} to stand up for themselves",fx:{close:3},r:"You gave {n} some advice on standing tall."},
  {t:"Tell {n} to toughen up",fx:{close:-6,karma:-1},r:"You told {n} to toughen up. {n} did not feel supported."}]},
 {a:[6,13],t:"{n} asks for help with a school project.",c:[
  {t:"Help {n} out",fx:{close:5,mood:2},r:"You spent the evening on the project with {n}."},
  {t:"Hire a tutor",fx:{money:-200,close:2},r:"You hired a tutor for {n}."},
  {t:"Say you're too busy",fx:{close:-4},r:"You told {n} you were too busy."}]},
 {a:[4,14],t:"{n} really wants a new bike.",c:[
  {t:"Buy it",fx:{money:-250,close:5,mood:2},r:"You bought {n} a bike. {n} rides it everywhere."},
  {t:"Make {n} earn it",fx:{close:1,karma:1},r:"You set {n} some chores to earn it."},
  {t:"Say no",fx:{close:-4},r:"You said no. {n} sulked all week."}]},
 {a:[7,13],t:"{n} asks to go to a sleepover.",c:[
  {t:"Say yes",fx:{close:3},r:"{n} had a great time at the sleepover."},
  {t:"Meet the other parents first",fx:{close:1},r:"You met the other parents. Everyone was fine."},
  {t:"Say no",fx:{close:-3},r:"You said no sleepovers. {n} was upset."}]},
 {a:[8,17],t:"{n} was caught lying about their homework.",c:[
  {t:"Have a serious talk",fx:{close:2,karma:1},r:"You talked about honesty. {n} promised to do better."},
  {t:"Take away their phone",fx:{close:-4},r:"You took away {n}'s phone for a week."},
  {t:"Let it slide",fx:{close:1},r:"You let it slide this time."}]},
 {a:[14,17],t:"{n} says they want to start dating.",c:[
  {t:"Allow it with ground rules",fx:{close:3},r:"You set some ground rules. {n} agreed."},
  {t:"Say yes, no questions",fx:{close:5},r:"You said yes. {n} was thrilled."},
  {t:"Forbid it",fx:{close:-6},r:"You forbade it. {n} is furious."}]},
 {a:[8,17],t:"{n} asks for money for a school trip.",c:[
  {t:"Pay for the whole trip",fx:{money:-500,close:5},r:"You paid for the trip. {n} was ecstatic."},
  {t:"Pay half, {n} earns the rest",fx:{money:-250,close:3,karma:1},r:"You split the cost with {n}."},
  {t:"Refuse",fx:{close:-4},r:"You said no. {n} stayed home."}]}];
function rollKidEvent(){const c=C();if(S.pending||c.prison||!c.alive||!ch(.4))return;
 const kids=ppl("child").filter(k=>k.age>=1&&k.age<18);if(!kids.length)return;
 const k=pick(kids),pool=KID_EVENTS.map((e,i)=>[e,i]).filter(([e])=>k.age>=e.a[0]&&k.age<=e.a[1]);if(!pool.length)return;
 const[E,eid]=pick(pool),rel=relLabel(k).toLowerCase(),fill=s=>s.replace(/\{n\}/g,k.first).replace(/\{rel\}/g,rel);
 if(!S.pending)S.pending={kind:"kid",id:"kid",title:E.ill?E.n:E.good?"Proud Moment":"Parenting",cat:relLabel(k),cid:k.id,eid,
  text:fill(E.t),who:{name:pname(k),rel:relLabel(k)},tone:E.ill||E.good?"yes":"",choices:E.c?E.c.map((x,i)=>({i,text:fill(x.t),ok:true})):[{i:0,text:"OK",ok:true}]}}
function resolveKid(pd,i){const c=C(),k=person(pd.cid),E=KID_EVENTS[pd.eid];if(!k||!E)return;const fill=s=>s.replace(/\{n\}/g,k.first).replace(/\{rel\}/g,relLabel(k).toLowerCase());
 let fx,r;if(E.c){const x=E.c[i];if(!x)return;fx=x.fx;r=x.r}
 else if(E.ill){const m=evm(ri(E.cost[0],E.cost[1]));fx={money:-m,mood:-2,close:2};r=`${k.first} recovered after a visit to the doctor. It cost ${money(m)}.`}
 else{fx={mood:E.mood,close:E.close};r="You couldn't have been prouder."}
 const before=clone(c);if(fx.money)c.money+=evm(fx.money);for(const q of["mood","karma"])if(fx[q])add(q,fx[q]);if(fx.close)closer(k.id,fx.close);
 write(fill(r),diff(before,c))}
function resolveTenant(pd,i){const c=C(),p=propOf(pd.ref),E=TEN_EVENTS[pd.eid],x=E&&E.c[i];if(!p||!p.tn||!x)return;const t=p.tn,fill=s=>s.replace(/\{n\}/g,t.first).replace(/\{a\}/g,p.addr);
 const worked=ch(x.chance??1),fx=worked?x.fx:(x.failFx||x.fx),before=clone(c);applyTenFx(fx,p,t,pd);
 write(fill(worked?x.r:(x.failR||x.r)),diff(before,c));
 if(fx&&fx.sell){const eq=Math.round(p.value*fx.sell-p.mortgage),k=c.props.indexOf(p);if(k>=0){c.money+=eq;c.props.splice(k,1);write(`You netted ${money(eq)} after paying off the mortgage.`);return}}
 if(fx&&fx.vacate)vacate(p,fx.vacate)}

// Screen acting. Calls are fixed by age; pay is locked when an offer is made.
const CASTING={
 film:[["No Way Past Mercury Tower","Thriller","a getaway driver","🚦"],["The Shadows of Black Alder","Horror","a winter caretaker","🎃"],["Signal from Neris Nine","Sci-fi","a stranded pilot","🪐"],["Meet Me at Rosewater Pier","Romance","a letter writer","💐"],["The Wrong Roommate","Comedy","a flight instructor","😂"],["The Secret of Wren House","Mystery","a harbor marshal","🔍"],["Letters from Alder Street","Drama","a boxing coach","🎭"],["Dust on Copper Gulch","Western","a bounty hunter","🤠"],["Operation Copper Gate","Action","a stunt rider","💥"],["The Crown of Veyra","Fantasy","a young wizard","🧙"],["Across Glass Peninsula","Adventure","an archaeologist","🧭"],["The Stranger from Briar Junction","Thriller","a convenience clerk","🚦"],["Do Not Enter Marrow Farm","Horror","a final girl","🎃"],["Orbit of Kestrel Minor","Sci-fi","a hacker","🪐"],["A Season in Clover Bridge","Romance","a musician","💐"],["My Neighbor’s Holiday","Comedy","a ghost exterminator","😂"],["The Missing Larkspur Lane","Mystery","a puzzle professor","🔍"],["The Weight of Winter Harbor","Drama","a chef","🎭"],["High Noon at Coyote Basin","Western","a free rider","🤠"],["Target Ash Point","Action","a courier","💥"],["The Lanterns of Orrilyn","Fantasy","a village traveler","🧙"],["Beyond Sunken Ridge","Adventure","a historian","🧭"],["The Final Call from Fallow Bridge","Thriller","a worried husband","🚦"],["Something Beneath Dusk Chapel","Horror","a nervous guest","🎃"],["Departure from Kepler’s Wake","Sci-fi","a space farmer","🪐"],["Love Letters from Peach Grove","Romance","a deck passenger","💐"],["Too Many Weddings","Comedy","a groggy best man","😂"],["A Clue at Gable Hotel","Mystery","a retired detective","🔍"],["A Place Beyond Morrow Hill","Drama","a prison designer","🎭"],["The Riders of Iron Mesa","Western","a gunslinger","🤠"],["Code Red Quarry","Action","an off-duty cop","💥"],["The Oath of Sablewood","Fantasy","a wardrobe explorer","🧙"],["The Road to Cloud Reef","Adventure","a game player","🧭"],["Deadline at Cinder Road","Thriller","a federal investigator","🚦"],["Nightfall at Witch Hazel Lane","Horror","a ghost hunter","🎃"],["The Archive of Vela Reach","Sci-fi","a synthetic-life investigator","🪐"],["One Summer at Bluebell Harbor","Romance","a hotel guest","💐"],["One More Office","Comedy","a maid of honor","😂"],["A Stranger in Millstone Pier","Mystery","a train barista","🔍"],["What Remains of Briar County","Drama","a slow runner","🎭"],["The Law of Dry Willow","Western","a retired outlaw","🤠"],["Breach at Granite Pass","Action","a retired hitman","💥"],["The Map of Elar Fen","Fantasy","a ship cook","🧙"],["The Voyage to Crimson Fjord","Adventure","a treasure mapper","🧭"],["The Watcher of Pale River","Thriller","a nosy photographer","🚦"],["Never Return to Rook Cabin","Horror","a haunted teen","🎃"],["The Colony on Iona Station","Sci-fi","a time traveler","🪐"],["Until We Reach Maple Square","Romance","a wedding planner","💐"],["The Last Dinner","Comedy","a nervous senior","😂"],["The Unmarked Cobalt Hall","Mystery","a lake sheriff","🔍"],["The Other Side of Saltwater Bay","Drama","a janitor genius","🎭"],["The Last Stand at Red Saddle","Western","a saloon owner","🤠"],["Zero Hour at Ember Station","Action","a secret agent","💥"],["The Bells of Thornmere","Fantasy","a farm boy","🧙"],["The Expedition to Ember Coast","Adventure","a relic hunter","🧭"],["Last Train to Orchid Terminal","Thriller","an amnesiac spy","🚦"],["Whispers from Stillwater Mill","Horror","a silent father","🎃"],["The Echoes of Astra Drift","Sci-fi","a space miner","🪐"],["An Evening in Morning Glass","Romance","a deli regular","💐"],["A Very Ordinary Sofa","Comedy","a news anchor","😂"],["The Vanishing at Fern Court","Mystery","a bored neighbor","🔍"],["Our Years in Cedar Hollow","Drama","a prep school teacher","🎭"],["The Long Trail to Sage Flats","Western","a town marshal","🤠"],["Escape from Vesper Dock","Action","a time cop","💥"],["The River of Cairnfall","Fantasy","a grumpy fairy","🧙"],["The Hidden Path to White Dunes","Adventure","a kid explorer","🧭"],["The Silence at Narrow Point","Thriller","a house sitter","🚦"],["The Cold Room at Moth Hollow","Horror","a grieving accountant","🎃"],["Transmission from Caligo Five","Sci-fi","a wildlife handler","🪐"],["The Long Way to Linden Terrace","Romance","a resort dancer","💐"],["Nobody’s Promotion","Comedy","a delivery driver","😂"],["The Locked Door of Hearthwick","Mystery","a private eye","🔍"],["The Quiet of Tallow Creek","Drama","a prison guard","🎭"],["Gold beneath Bitter Well","Western","a train robber","🤠"],["The Siege of Iron Reach","Action","a veteran detective","💥"],["Tales from Iskaryn","Fantasy","a star catcher","🧙"],["The Last Crossing of Frost Cape","Adventure","a novelist","🧭"],["Before Dawn at Dove Crossing","Thriller","a dream thief","🚦"],["The Curse of Gravewick","Horror","a bored cameraman","🎃"],["The Long Return to Lumen Outpost","Sci-fi","a robot tutor","🪐"],["Kisses at Olive Court","Romance","a farm heir","💐"],["Our Borrowed Houseguest","Comedy","a bunk-bed adult","😂"],["The Witness at Willow Wharf","Mystery","a tailor witness","🔍"],["A Window into June Valley","Drama","a code breaker","🎭"],["The Frontier of Juniper Crossing","Western","a mule rider","🤠"],["Last Run to Hollow Ridge","Action","a bus driver","💥"],["The Keepers of Myrrow","Fantasy","a book keeper","🧙"],["Bound for Mariner’s Rest","Adventure","a librarian","🧭"],["No Way Past Briar Junction","Thriller","an office escapee","🚦"],["The Shadows of Marrow Farm","Horror","a tape collector","🎃"],["Signal from Kestrel Minor","Sci-fi","a language expert","🪐"],["Meet Me at Clover Bridge","Romance","a sneaky assistant","💐"],["The Wrong Holiday","Comedy","a new student","😂"],["The Secret of Larkspur Lane","Mystery","a puzzle cartoonist","🔍"],["Letters from Winter Harbor","Drama","an elevator operator","🎭"],["Dust on Coyote Basin","Western","a dusty sheriff","🤠"],["Operation Ash Point","Action","a lone veteran","💥"],["The Crown of Orrilyn","Fantasy","a tiny sorcerer","🧙"],["Across Sunken Ridge","Adventure","a volcano guide","🧭"],["The Stranger from Fallow Bridge","Thriller","a runaway doctor","🚦"],["Do Not Enter Dusk Chapel","Horror","a woodworker","🎃"],["Orbit of Kepler’s Wake","Sci-fi","a desert pilot","🪐"],["A Season in Peach Grove","Romance","a bookshop owner","💐"],["My Neighbor’s Wedding","Comedy","a retired model","😂"],["The Missing Gable Hotel","Mystery","a note taker","🔍"],["The Weight of Morrow Hill","Drama","a drummer","🎭"],["High Noon at Iron Mesa","Western","a hired gun","🤠"],["Target Red Quarry","Action","a tower cop","💥"],["The Lanterns of Sablewood","Fantasy","a demigod","🧙"],["Beyond Cloud Reef","Adventure","a delivery castaway","🧭"],["The Final Call from Cinder Road","Thriller","a retired agent","🚦"],["Something Beneath Witch Hazel Lane","Horror","a spooked neighbor","🎃"],["Departure from Vela Reach","Sci-fi","a stranded botanist","🪐"],["Love Letters from Bluebell Harbor","Romance","a radio caller","💐"],["Too Many Offices","Comedy","a clever kid","😂"],["A Clue at Millstone Pier","Mystery","a butler","🔍"],["A Place Beyond Briar County","Drama","a dorm founder","🎭"],["The Riders of Dry Willow","Western","a circuit judge","🤠"],["Code Granite Pass","Action","a field agent","💥"],["The Oath of Elar Fen","Fantasy","a water kid","🧙"],["The Road to Crimson Fjord","Adventure","a ranger","🧭"],["Deadline at Pale River","Thriller","a street reporter","🚦"],["Nightfall at Rook Cabin","Horror","a sleepless gardener","🎃"],["The Archive of Iona Station","Sci-fi","a memory dealer","🪐"],["One Summer at Maple Square","Romance","a stubborn heir","💐"],["One More Dinner","Comedy","a quirky teen","😂"],["A Stranger in Cobalt Hall","Mystery","a rival magician","🔍"],["What Remains of Saltwater Bay","Drama","a night shift cashier","🎭"],["The Law of Red Saddle","Western","a cattle driver","🤠"],["Breach at Ember Station","Action","a flight marshal","💥"],["The Map of Thornmere","Fantasy","a field guide author","🧙"],["The Voyage to Ember Coast","Adventure","a rescue climber","🧭"],["The Watcher of Orchid Terminal","Thriller","a trapped author","🚦"],["Never Return to Stillwater Mill","Horror","a camp counselor","🎃"],["The Colony on Astra Drift","Sci-fi","a galactic janitor","🪐"],["Until We Reach Morning Glass","Romance","a farm soldier","💐"],["The Last Sofa","Comedy","a nervous fiance","😂"],["The Unmarked Fern Court","Mystery","a childhood friend","🔍"],["The Other Side of Cedar Hollow","Drama","a road trip dad","🎭"],["The Last Stand at Sage Flats","Western","a prison escort","🤠"],["Zero Hour at Vesper Dock","Action","a mercenary","💥"],["The Bells of Cairnfall","Fantasy","a sword polisher","🧙"],["The Expedition to White Dunes","Adventure","a sarcastic archaeologist","🧭"],["Last Train to Narrow Point","Thriller","an insomniac clerk","🚦"],["Whispers from Moth Hollow","Horror","a trainee priest","🎃"],["The Echoes of Caligo Five","Sci-fi","a looping soldier","🪐"],["An Evening in Linden Terrace","Romance","a clumsy suitor","💐"],["A Very Ordinary Promotion","Comedy","an oversized helper","😂"],["The Vanishing at Hearthwick","Mystery","a hair detective","🔍"],["Our Years in Tallow Creek","Drama","a stubborn juror","🎭"],["The Long Trail to Bitter Well","Western","a frontier scout","🤠"],["Escape from Iron Reach","Action","a bank robber","💥"],["The River of Iskaryn","Fantasy","a unicorn hunter","🧙"]],
 tv:[["On Call at Briar Medical","Medical","a night nurse"],["Nobody’s Houseguest","Comedy","a city clerk"],["The Locked Door of Willow Wharf","Mystery","a detective"],["The Quiet of June Valley","Drama","a lawyer"],["The Siege of Hollow Ridge","Action","a paramedic"],["Transmission from Lumen Outpost","Sci-fi","an engineer"],["The Cold Room at Gravewick","Horror","a DJ"],["Tales from Myrrow","Fantasy","a court wizard"],["The Long Way to Olive Court","Romance","a guest"],["Case Files: Harbor Nine","Crime","a witness"],["Adventures at Puddle Pond","Family","a vet"],["Night Shift at Cedar General","Medical","a grumpy diagnostician"],["Our Borrowed Roommate","Comedy","a roommate"],["The Witness at Wren House","Mystery","a consulting sleuth"],["A Window into Alder Street","Drama","a reporter"],["Last Run to Copper Gate","Action","a counter-agent"],["The Long Return to Neris Nine","Sci-fi","a time traveler"],["The Curse of Black Alder","Horror","a survivor"],["The Keepers of Veyra","Fantasy","a monster slayer"],["Kisses at Rosewater Pier","Romance","a rose giver"],["The Syndicate of East Tern","Crime","a sunglasses expert"],["The Little Friends of Buttercup Farm","Family","a live-in uncle"],["The Residents of Harbor County","Medical","a trauma intern"],["The Wrong Wedding","Comedy","a line cook"],["The Secret of Gable Hotel","Mystery","a local sheriff"],["Letters from Morrow Hill","Drama","an ad executive"],["Operation Red Quarry","Action","a blueprint tattooed convict"],["Signal from Kepler’s Wake","Sci-fi","a tech skeptic"],["The Shadows of Dusk Chapel","Horror","a haunted tenant"],["The Crown of Sablewood","Fantasy","a fairytale mayor"],["Meet Me at Peach Grove","Romance","a small-town mom"],["Undercover in North Gable","Crime","a street detective"],["A Day in Honeycomb Bay","Family","a farm kid"],["Saving Lives at Pinecrest Clinic","Medical","a clumsy resident"],["My Neighbor’s Office","Comedy","a game designer"],["The Missing Millstone Pier","Mystery","a village cop"],["The Weight of Briar County","Drama","a baker turned dealer"],["Target Granite Pass","Action","a masked archer"],["Orbit of Vela Reach","Sci-fi","a fleet pilot"],["Do Not Enter Witch Hazel Lane","Horror","a monster hunter"],["The Lanterns of Elar Fen","Fantasy","a sister witch"],["A Season in Bluebell Harbor","Romance","a stone traveler"],["The Long Pursuit at Silver District","Crime","a mob boss"],["Welcome to Pebble Village","Family","a frontier teacher"],["On Call at Cedar General","Medical","a gifted surgeon"],["Too Many Dinners","Comedy","a paper salesman"],["A Clue at Cobalt Hall","Mystery","a germ-averse detective"],["A Place Beyond Saltwater Bay","Drama","a media heir"],["Code Ember Station","Action","a van mechanic"],["Departure from Iona Station","Sci-fi","a belter"],["Something Beneath Rook Cabin","Horror","a dinner host"],["The Oath of Thornmere","Fantasy","a young wizard"],["Love Letters from Maple Square","Romance","a marketing exec"],["Case Files: East Tern","Crime","a naval agent"],["The Big Surprise at Acorn Grove","Family","a stepparent"],["Night Shift at Harbor County","Medical","a paramedic"],["One More Sofa","Comedy","a goofy detective"],["A Stranger in Fern Court","Mystery","a mustached sleuth"],["What Remains of Cedar Hollow","Drama","a young royal"],["Breach at Vesper Dock","Action","a ranger"],["The Archive of Astra Drift","Sci-fi","a park host"],["Nightfall at Stillwater Mill","Horror","a Victorian medium"],["The Map of Cairnfall","Fantasy","a vampire slayer"],["One Summer at Morning Glass","Romance","a school crush"],["The Syndicate of North Gable","Crime","a profiler"],["The Parade of Sunny Ridge","Family","a visiting cousin"],["The Residents of Pinecrest Clinic","Medical","a tired nurse"],["The Last Promotion","Comedy","a storyteller"],["The Unmarked Hearthwick","Mystery","a teen investigator"],["The Other Side of Tallow Creek","Drama","a family patriarch"],["Zero Hour at Iron Reach","Action","a team leader"],["The Colony on Caligo Five","Sci-fi","a ship captain"],["The Bells of Iskaryn","Fantasy","a nightclub devil"],["Until We Reach Linden Terrace","Romance","a villa guest"],["Undercover in Silver District","Crime","a drug agent"],["A Holiday in Mango Island","Family","a castaway"],["A Very Ordinary Houseguest","Comedy","a talkative neighbor"],["Our Years in June Valley","Drama","a press aide"],["The Echoes of Lumen Outpost","Sci-fi","a robot friend"],["The Long Pursuit at Iron Market","Crime","a razor gangster"],["Songs from Dandelion Park","Family","a gifted kid"],["Nobody’s Roommate","Comedy","a quirky dad"],["The Quiet of Alder Street","Drama","a head butler"],["Our Borrowed Holiday","Comedy","a night student"],["A Window into Winter Harbor","Drama","a football coach"],["The Wrong Office","Comedy","a physicist"],["Letters from Briar County","Drama","a firefighter"],["My Neighbor’s Dinner","Comedy","a family accountant"],["The Weight of Saltwater Bay","Drama","a fake lawyer"],["Too Many Sofas","Comedy","a TV writer"]],
 voice:[["The River of Myrrow","Fantasy","a baby dragonfly","🐉","Animated feature"],["Adventures at Buttercup Farm","Family","a rabbit cop","🦉","Animated feature"],["The Hidden Path to Frost Cape","Adventure","a forgetful fish","🧭","Animated feature"],["One More Promotion","Comedy","a clumsy robot","🤖","Animated feature"],["Escape from Hollow Ridge","Action","a getaway thief","🌆","Video game"],["The Vanishing at Willow Wharf","Mystery","the narrator","🏮","Audiobook"],["A Place Beyond Cedar Hollow","Drama","the narrator","🧵","Audiobook"],["Tales from Veyra","Fantasy","a fire mage","🐉","Video game"],["The Little Friends of Honeycomb Bay","Family","a toy adventurer","🦉","Animated feature"],["The Last Crossing of Mariner’s Rest","Adventure","a cowboy","🧭","Video game"],["The Last Houseguest","Comedy","a villain dad","🤖","Animated feature"],["The Siege of Copper Gate","Action","a squad soldier","🌆","Video game"],["The Locked Door of Wren House","Mystery","the narrator","🏮","Audiobook"],["What Remains of Tallow Creek","Drama","the narrator","🧵","Audiobook"],["The Keepers of Orrilyn","Fantasy","a grumpy ogre","🐉","Animated feature"],["A Day in Pebble Village","Family","a sea voyager","🦉","Animated feature"],["Bound for Glass Peninsula","Adventure","a treasure thief","🧭","Video game"],["A Very Ordinary Roommate","Comedy","a fast-talking fish","🤖","Animated feature"],["Last Run to Ash Point","Action","an orbital guard","🌆","Video game"],["The Witness at Larkspur Lane","Mystery","the narrator","🏮","Audiobook"],["The Other Side of June Valley","Drama","the narrator","🧵","Audiobook"],["The Crown of Elar Fen","Fantasy","an ice sister","🐉","Animated feature"],["Welcome to Acorn Grove","Family","a friendly spirit","🦉","Animated feature"],["Across Cloud Reef","Adventure","a relic hunter","🧭","Video game"],["Nobody’s Holiday","Comedy","a young inventor","🤖","Animated feature"],["Operation Granite Pass","Action","a young masked hero","🌆","Animated feature"],["The Secret of Millstone Pier","Mystery","the narrator","🏮","Audiobook"],["Our Years in Alder Street","Drama","the narrator","🧵","Audiobook"],["The Lanterns of Thornmere","Fantasy","a long-haired tower girl","🐉","Animated feature"],["The Big Surprise at Sunny Ridge","Family","a gifted cousin","🦉","Animated feature"],["Beyond Crimson Fjord","Adventure","a balloon grandpa","🧭","Animated feature"],["Our Borrowed Wedding","Comedy","a rebel bee","🤖","Animated feature"],["Target Ember Station","Action","a super dad","🌆","Animated feature"],["The Missing Cobalt Hall","Mystery","a loud lawyer","🏮","Video game"],["The Quiet of Winter Harbor","Drama","a student with strange powers","🧵","Video game"],["The Oath of Cairnfall","Fantasy","a dragon slayer","🐉","Video game"],["The Parade of Mango Island","Family","a clumsy warrior","🦉","Animated feature"],["The Road to Ember Coast","Adventure","a mammoth","🧭","Animated feature"],["The Wrong Dinner","Comedy","a clever hen","🤖","Animated feature"],["Code Vesper Dock","Action","a sneaky agent","🌆","Video game"],["A Clue at Fern Court","Mystery","a puzzle professor","🏮","Video game"],["A Window into Morrow Hill","Drama","a smuggler","🧵","Video game"],["The Map of Iskaryn","Fantasy","a woodland hero","🐉","Video game"],["A Holiday in Dandelion Park","Family","a mischievous helper","🦉","Animated feature"],["The Voyage to White Dunes","Adventure","a zoo lion","🧭","Animated feature"],["My Neighbor’s Sofa","Comedy","a grumpy bird","🤖","Video game"],["Breach at Iron Reach","Action","a fighter","🌆","Video game"],["A Stranger in Hearthwick","Mystery","a gritty detective","🏮","Video game"],["Letters from Saltwater Bay","Drama","a grumpy god","🧵","Video game"],["The Bells of Myrrow","Fantasy","a sword warrior","🐉","Video game"],["Songs from Puddle Pond","Family","a stage-fright koala","🦉","Animated feature"],["The Expedition to Frost Cape","Adventure","a mechanical cook","🧭","Animated feature"],["Too Many Promotions","Comedy","a snarky computer","🤖","Video game"],["Zero Hour at Hollow Ridge","Action","a hero","🌆","Video game"],["The Unmarked Willow Wharf","Mystery","a nervous dog","🏮","Animated feature"],["The Weight of Cedar Hollow","Drama","a feeling","🧵","Animated feature"],["The River of Veyra","Fantasy","a dragon keeper","🐉","Video game"],["Adventures at Honeycomb Bay","Family","a rescue pup","🦉","Animated feature"],["The Hidden Path to Mariner’s Rest","Adventure","a covert scout","🧭","Video game"],["One More Houseguest","Comedy","a wisecracking bot","🤖","Video game"],["Escape from Copper Gate","Action","a martial arts champion","🌆","Video game"],["The Vanishing at Wren House","Mystery","a mysterious neighbor","🏮","Animated feature"],["A Place Beyond Tallow Creek","Drama","a young royal","🧵","Animated feature"],["Tales from Orrilyn","Fantasy","the narrator","🐉","Audiobook"],["The Little Friends of Pebble Village","Family","a wise spider","🦉","Audiobook"],["The Last Crossing of Glass Peninsula","Adventure","the narrator","🧭","Audiobook"],["The Last Roommate","Comedy","the narrator","🤖","Audiobook"],["The Siege of Ash Point","Action","a robot sidekick","🌆","Animated feature"],["The Locked Door of Larkspur Lane","Mystery","a coffee-loving sleuth","🏮","Animated feature"],["What Remains of June Valley","Drama","a baby deer","🧵","Animated feature"],["The Keepers of Sablewood","Fantasy","the narrator","🐉","Audiobook"],["A Day in Acorn Grove","Family","a bookish kid","🦉","Audiobook"],["Bound for Sunken Ridge","Adventure","the narrator","🧭","Audiobook"],["A Very Ordinary Holiday","Comedy","the narrator","🤖","Audiobook"],["Last Run to Red Quarry","Action","the narrator","🌆","Audiobook"]],
 agent:[["Rae Benton","Juniper Talent",8,6,38,34,6,["Ellis Voss","Mara Finch"]],["Leo Vale","East Pier Artists",12,11,67,47,18,["Dorian Pike","Sienna Moss"]],["Nia Park","Aster Management",16,16,93,58,30,["Lena Hartwell","Tobias Wren"]]],
 directors:["Luz Trent","Kai Bell","Jules Day","Ida Kemp","Rio Dean","Bo Chen","Remi Frost"],
 studios:["Kite & Key","Red Arch Films","Cove Street","Neon Pine","Daybreak Works"],
 extras:["a train passenger","a festival guest","a cafe customer","a jogger","a photographer"],
 filmRoles:["Supporting","Lead","Bit","Supporting","Lead","Supporting","Bit","Supporting","Bit","Lead"],
 tvRoles:["Recurring","Regular","Ensemble","Lead","Regular","Recurring","Ensemble","Regular","Lead","Ensemble"]
};
function actorRank(a=C().actor){return !a?.credits.length?"Aspiring actor":a.renown>=90?"Screen superstar":a.renown>=70?"Major star":a.renown>=50?"Established star":a.renown>=25?"Working actor":"Small-time actor"}
// Credits are dated when paid; signed contracts count only guaranteed compensation.
function actingPaid(){const c=C();return (c.actor?.credits||[]).filter(x=>x.age===c.age).reduce((n,x)=>n+(x.net||0),0)}
// Pay not yet put through the yearly tax bill, including jobs finished between birthdays.
function actingUntaxed(){const c=C();let n=0;for(const x of c.actor?.credits||[])if(!x.tx&&x.age>=c.age-1){x.tx=1;n+=x.net||0}return n}
function actingIncome(){const a=C().actor,s=a?.show,m=a?.film;
 const net=(gross,cut)=>gross-Math.round(gross*(cut||0)/100);
 return Math.max(actingPaid(),(s?net(s.rate*s.episodes,s.cut):0)+(m?net(m.rate,m.cut):0))}
function actorPayFactor(){const earned=(C().actor?.credits||[]).filter(x=>x.age<C().age).reduce((n,x)=>n+x.net,0);return earned>=10000000?3:earned>=2000000?2:earned>=500000?1.6:earned>=100000?1.25:1}
// Market value combines craft, public recognition, credits and past earnings.
function speakingCredits(a=C().actor){return (a?.credits||[]).filter(x=>!["Extra","Reality"].includes(x.role)).length}
// Pay is a ladder: newcomers earn little, and fame (which includes followers) multiplies it steeply, helped by skill, experience, past earnings, the guild and awards.
function actorRatePercent(){
 const a=C().actor,skill=(a?.skill||0)/100,f=fame()/100,xp=Math.min(1,speakingCredits(a)/25),wins=(a?.awards||[]).filter(w=>w.won&&w.mine&&!w.minor).length;
 return Math.round(100*(.25+.35*skill)*(1+24*f*f*(.4+.6*xp))*(1+.5*f*f*f*f*xp)*(1+(actorPayFactor()-1)*.1)*coldPay(a)*(a?.guild?1.2:1)*(1+Math.min(.4,wins*.08)))
}
// Big parts go to proven names: [fame, speaking credits] needed, by production level and role size.
function roleGate(r){const l=productionTier(r);return l===2&&r.tier===3?[35,6]:l===2&&r.tier===2?[15,3]:l===1&&r.tier===3?[12,3]:null}
function actorAuditionLimit(){
 const a=C().actor;
 return 8+Math.floor(fame()/20)+Math.min(3,Math.floor(speakingCredits(a)/2))+(a?.agent!=null?2:0)+(a?.guild?1:0)
}
function actorCallCount(kind){
 const a=C().actor,skill=a?.skill||0,credits=speakingCredits(a),f=fame();
 let count=(a?.cold||0)>=2?8:10+(skill>=65&&credits>=2&&f>=30?3:0)+(skill>=85&&credits>=4&&f>=65?3:0);
 // Keep outstanding offers accessible even if fame later drops.
 for(let i=count;i<16;i++)if(yrCount("offer"+kind+C().age+"-"+i))count=i+1;
 return count
}
// Recognition (the actor part of fame) climbs slowly until true superstardom (90+): gains are scaled by current renown, with random rounding so small gains still land sometimes.
function renownScale(r){return r>=90?.12:r>=60?.05:r>=30?.085:.15}
function renownGain(a,g){if(g<=0)return 0;const k=g*renownScale(a.renown),w=Math.floor(k);return w+(ch(k-w)?1:0)}
function actorRecognition(a,role,impact,net){
 const tier=role==="Extra"?0:["Bit","Ensemble"].includes(role)?1:role==="Lead"?3:2;
 const raw=tier?Math.max(1,tier*2+Math.floor(impact/20)+Math.min(5,Math.floor(Math.log10(Math.max(1,net)))-2)):1,gain=tier?renownGain(a,raw):raw;
 a.renown=Math.max(a.renown,Math.min(tier?100:12,a.renown+gain));
 if(tier)actorFans(gain*gain*25+Math.floor(net/50));
 if(tier&&!a.xover){a.xover=1;const sf=fameSocialPart();if(sf>=20){const b=renownGain(a,Math.min(30,Math.round(sf*.3)));a.renown=Math.min(100,a.renown+b);write("Your social media following turned out to watch: +"+b+" recognition as an actor.")}}
}
function actorFans(n){const c=C();if(!c.social?.acc)return;for(const x of Object.values(c.social.acc))x.f=Math.max(0,x.f+n);c.social.followers=socTotal()}
// Stable unique character names across the entire catalog; reserve names already played.
const ACTOR_FIRST="Avery Rowan Morgan Quinn Ellis Reese Harper Jordan Cameron Remy Arden Blair Devon Sage Lane Parker Sidney Rory Casey Emery Drew Taylor Jamie Robin Alex Jesse Lennon Marlow Riley Finley Noel Micah".split(" "),ACTOR_LAST="Hale Mercer Voss Brooks Calder Lin Navarro Shaw Bennett Hart Sato Cruz Ward Bishop Reyes Adler Stone Sloane Wells Chen Finch Moss Price Keene Ellis Cross Patel Flores Vale Pierce Reed Quinn".split(" ");
const actorNameKey=(kind,title)=>kind+"|"+String(title).trim().toLowerCase();
const actorNameHash=s=>s.split("").reduce((h,ch)=>(h*31+ch.charCodeAt(0))%1024,0);
const actorNamed=p=>typeof p==="string"&&/^[A-Z][a-z]+ [A-Z][a-z]+$/.test(p);
function actorNameAt(i){return ACTOR_FIRST[i%32]+" "+ACTOR_LAST[Math.floor(i/32)%32]}
function actorFreeName(seed,used){for(let i=0;i<1024;i++){const n=actorNameAt((seed+i*37)%1024);if(!used.has(n))return n}let i=2;while(used.has(actorNameAt(seed)+" "+i))i++;return actorNameAt(seed)+" "+i}
function actorNameRecords(a){if(!a)return[];const kind=x=>x.season||x.tv?"tv":x.voice?"voice":"film",key=(x,k)=>actorNameKey(k||kind(x),x.lin?.root||x.root||x.title);
 return [...a.credits.filter(x=>!x.child&&!["Extra","Reality","Stage","Cameo"].includes(x.role)).sort((x,y)=>x.age-y.age).map(x=>({x,k:key(x)})),...(a.show?[{x:a.show,k:key(a.show,"tv")}]:[]),...(a.film?[{x:a.film,k:key(a.film,a.film.voice?"voice":"film")}]:[]),...(a.fr||[]).map(x=>({x,k:key(x)}))]}
function repairActorNames(a){const records=actorNameRecords(a),used=new Set(records.map(r=>r.x.part)),owners=new Map(),changes=new Map();
 for(const {x,k} of records){const name=x.part;if(!actorNamed(name))continue;const id=k+"|"+name;
  if(changes.has(id)){x.part=changes.get(id);continue}
  if(owners.has(name)&&owners.get(name)!==k){const fresh=actorFreeName(actorNameHash(k),used);used.add(fresh);changes.set(id,fresh);x.part=fresh;owners.set(fresh,k)}else owners.set(name,k)
 }}
function actorCatalogNames(a){const records=actorNameRecords(a),used=new Set(records.map(r=>r.x.part)),out=new Map();
 for(const {x,k} of records)if(actorNamed(x.part))out.set(k,x.part);
 let i=0;for(const kind of ["film","tv","voice"])for(const item of CASTING[kind]){const k=actorNameKey(kind,item[0]),seed=(i++*37+17)%1024;if(!out.has(k)){const name=actorFreeName(seed,used);used.add(name);out.set(k,name)}}
 return out
}
// Screen parts are written for one face; these swap the ones that can't fit yours. Voice work has no such limits.
CASTING.swap={
 male:{"a maid of honor":"a best man","a final girl":"a last survivor","a small-town mom":"a small-town dad","a sister witch":"a brother warlock"},
 female:{"a worried husband":"a worried wife","a groggy best man":"a groggy maid of honor","a farm boy":"a farm girl","a silent father":"a silent mother","a bored cameraman":"a bored camerawoman","a nervous fiance":"a nervous fiancee","a road trip dad":"a road trip mom","a live-in uncle":"a live-in aunt","a paper salesman":"a paper saleswoman","a family patriarch":"a family matriarch","a quirky dad":"a quirky mom"},
 grown:{"a young wizard":"a seasoned wizard","a new student":"a night school student","a haunted teen":"a haunted librarian","a farm boy":"a farm hand","a farm kid":"a farm hand","a kid explorer":"a veteran explorer","a clever kid":"a clever inventor","a water kid":"a lifeguard","a quirky teen":"a quirky teacher","a young royal":"a scheming royal","a teen investigator":"an amateur investigator","a school crush":"an old flame","a gifted kid":"a gifted teacher"}};
function castPart(part){const c=C(),S_=CASTING.swap;return(c.age>=30&&S_.grown[part])||S_[c.g]?.[part]||part}
function castingBoard(kind){
 const age=C().age,tv=kind==="tv",extra=kind==="extra",voice=kind==="voice",pool=tv?CASTING.tv:voice?CASTING.voice:CASTING.film,names=actorCatalogNames(C().actor);
 return franchiseRows(kind).concat(Array.from({length:extra?3:voice?Math.min(8,actorCallCount(kind)):actorCallCount(kind)},(_,i)=>{
  // A full window apart each year, so no call carries over: whatever you didn't book went to someone else.
  const n=age*16+(extra?80:0)+i,[title,genre,part,icon,fmt]=pool[n%pool.length];
  const first=extra?"Extra":i>=10?(i%2?"Lead":tv?"Regular":"Supporting"):CASTING[tv?"tvRoles":"filmRoles"][(i+age)%10],B=ageBracket(age),big=["Lead","Regular"].includes(first),cut=big&&!voice&&(n*7+i*3)%10>=B[2];
  const role=cut?tv?"Recurring":"Supporting":first,own=!extra&&!voice&&B[3].length&&(cut||!big&&n%2===0),tier=extra?0:["Bit","Ensemble"].includes(role)?1:role==="Lead"?3:2;
  const score=i>=10?70+n%26:tv&&i===9?0:91-9*i+n%9,episodes=tv?(role==="Recurring"?3+n%6:[6,8,10,12,16,22,24][(n+age)%7]):1;
  const key=kind+age+"-"+i,base=px([0,1200,5000,16000][tier])*(2+Math.floor(score/10));
  const rate0=extra?Math.round(px(100+n*71%151)*(C().actor?.guild?1.5:1)):yrCount("rate"+key)||Math.round(base*actorRatePercent()*[1,1.08,1.18][C().actor?.agent??0]/100),rate=yrCount("rate"+key)||extra?rate0:voice?Math.round(Math.max(px(tier*2000),rate0*.4)):tv?Math.round(Math.max(px(tier*1500),rate0*.06)):Math.round(Math.max(px(tier*3000),rate0*.9));
  const budget=px((voice?.4:1)*(extra?(4+n*13%77)*1000000:score>=75?(40+n*13%111)*1000000:score>=45?(8+n*13%23)*1000000:(1+n%40)*100000));
  // Fresh offers never pay more than the production could afford.
  const paid=extra||yrCount("rate"+key)?rate:Math.min(rate,Math.round(budget*(tv?.015:.2)));
  return {key,title,genre,job:extra?CASTING.extras[n%5]:voice?part:own?B[3][n%B[3].length]:castPart(part),icon:tv?"📺":icon,role,tier,score,episodes,rate:paid,script:30+n*23%70,season:score?2+n%8:1,part:extra?CASTING.extras[n%5]:names.get(actorNameKey(kind,title)),
   rating:tv?"TV-14":genre==="Horror"?"R":n%3?"PG-13":"PG",director:CASTING.directors[(n+age)%7],studio:CASTING.studios[n%5],voice,fmt,budget}
 })).filter(r=>r.fr||!r.tier||tv||!C().actor?.credits.some(x=>!x.season&&x.title===r.title&&age-x.age<=4)).filter(r=>!tv||r.fr||!C().actor?.credits.some(x=>x.season&&x.title===r.title))}
function productionTier(r){return r.score>=75?2:r.score>=45?1:0}
function productionLabel(r){return ["Independent","Studio","Major studio"][productionTier(r)]}
// Romance leads want looks, action parts want fitness.
function lookFit(r){const c=C();return r.genre==="Romance"?Math.round((c.looks-50)/10):r.genre==="Action"?Math.round((c.fit-50)/10):0}
function castingOdds(a,r){
 const bonus=CASTING.agent[a.agent]?.[3]||0,spoken=speakingCredits(a),f=fame(),social=fameSocialPart(),level=productionTier(r),gate=roleGate(r);
 const need=Math.max(8,[0,12,35,65][r.tier]-Math.min(15,Math.floor(social/5)),level===2?[0,45,60,75][r.tier]:level===1?[0,25,40,65][r.tier]:0);
 const required=[[0,0,0,1],[0,0,1,3],[0,2,3,5]][level][r.tier];
 const reason=r.tier&&blackballed()?"Your reputation is in ruins. No studio will hire you until you repair it.":!a.credits.length&&a.skill<40?"Build a portfolio as an extra first, or reach 40 acting skill.":spoken<required?"This "+productionLabel(r).toLowerCase()+" production requires "+required+" speaking credits. You have "+spoken+". Extra and reality roles do not count.":r.tier===2&&spoken===0&&a.credits.length<2&&a.skill<70?"Complete two background jobs first, or reach 70 acting skill.":a.skill<need?"Reach "+need+" acting skill with Acting Classes.":gate&&!r.fr&&(f<gate[0]||spoken<gate[1])?"A part this big goes to proven names: fame "+gate[0]+" and "+gate[1]+" speaking credits. You have fame "+f+" and "+spoken+".":r.tier===3&&!r.fr&&castGap(r)<-25?"This lead needs "+STAT_NAME[castNeed(r)[0]].toLowerCase()+" "+castNeed(r)[1]+" or close to it. Yours is "+castStat(castNeed(r)[0])+".":"";
 const tc=typecast(a),craft=(tc?(r.genre===tc?12:-10):0)+Math.floor(a.skill*65/100)+Math.min(20,2*a.credits.length+3*spoken)+Math.floor(f/5)+Math.floor(social/8)+Math.floor((a.professional||0)/8)+Math.min(7,C().ed.clubYears?.drama||0)+teamBonus(a,"manager")-8*(r.tier-1);
 // Craft and fame only get you so far. The rest is whether you suit the part and what you're like to work with.
 const fit=clamp(Math.min(85,craft)+(r.tier?castPartFit(r):0)+castLife().reduce((n,x)=>n+x[1],0)-legalHeat(a)*5+(r.voice?0:lookFit(r))-((a.cold||0)>=2?8:0));
 const callback=bonus?Math.min(90,35+2*bonus+Math.floor(fit*45/100)+Math.floor(f/5)):Math.min(80,15+Math.floor(fit*40/100)+Math.floor(f*30/100)+Math.min(15,3*spoken))+(a.nep&&spoken<5?15:0);
 return {fit,reason,callback,book:reason?0:Math.min(90,Math.max(5,fit+Math.floor(f/10)-Math.floor(r.score/5)-6))}
}
// ---- What a part asks of you ----
const STAT_NAME={charm:"Charm",smarts:"Smarts",fit:"Fitness",health:"Health",mood:"Mood",karma:"Karma"};
CASTING.needs={Action:"fit",Western:"fit",Adventure:"fit",Thriller:"fit",Horror:"health",Romance:"charm",Comedy:"charm",Fantasy:"charm",Drama:"mood",Family:"karma",Mystery:"smarts",Crime:"smarts",Medical:"smarts","Sci-fi":"smarts"};
// Words in the part itself beat the genre: a lawyer needs smarts even in a comedy.
CASTING.partNeeds=[["smarts",["lawyer","judge","juror","detective","sleuth","professor","hacker","doctor","surgeon","diagnostician","physicist","engineer","historian","inventor","investigator","code breaker"]],["fit",["boxing","soldier","stunt","climber","firefighter","ranger","slayer","mercenary","warrior","champion","dancer","coach"]]];
/** Age brackets: [name, up to age, leads kept out of 10, parts of that age]. Set every "leads kept" to 10 and empty the lists to switch them off. */
CASTING.ages=[["Young",17,6,["a new kid in town","a young runaway","a school rebel","a spelling champion","a junior spy"]],["Leading",39,10,[]],
 ["Parent",59,6,["a tired parent","a divorced parent","a strict headteacher","a worried stepparent","a small-town mayor","a burned-out chief","a parent with a secret"]],
 ["Veteran",200,3,["a wise grandparent","a retired judge","an old rival","a dying ruler","a stubborn grandparent","a legendary coach","a keeper of old secrets"]]];
const ageBracket=age=>CASTING.ages.find(x=>age<=x[1])||CASTING.ages[CASTING.ages.length-1];
const castStat=k=>{const c=C();return k==="fit"?c.fit:k==="karma"?c.karma:c.st[k]};
/** [stat, level] the part wants. Bigger parts in bigger productions want more. */
function castNeed(r){const hit=CASTING.partNeeds.find(([,ws])=>ws.some(t=>String(r.job||"").includes(t)));let k=hit?hit[0]:CASTING.needs[r.genre]||"charm";
 if(r.voice&&["fit","health"].includes(k))k="charm";return[k,[0,25,40,50][r.tier]+productionTier(r)*6]}
const castGap=r=>{const[k,n]=castNeed(r);return castStat(k)-n};
const castPartFit=r=>Math.max(-24,Math.min(10,Math.trunc(castGap(r)/2.5)));
/** What you're like to work with right now, as [bar, points]. */
function castLife(){const c=C(),h=c.st.health,L=[["charm",Math.trunc((c.st.charm-50)/10)],["smarts",Math.trunc((c.st.smarts-50)/25)],
  ["karma",c.karma<40?-Math.round((40-c.karma)/2):c.karma>=75?4:0],["health",h<50?-Math.trunc((50-h)/5):h>=80?2:0],["mood",c.st.mood<35?-5:c.st.mood>=75?2:0],
  ["stress",c.stress>70?-Math.trunc((c.stress-66)/4):0],["energy",c.st.energy<25?-4:0]];return L.filter(x=>x[1])}
const castDrags=()=>castLife().filter(x=>x[1]<=-3).map(x=>x[0]);
/** Chance that a bold audition lands. */
const riskOdds=a=>Math.max(20,Math.min(75,35+Math.floor(a.skill/4)+Math.trunc((C().st.charm-50)/10)));
/** Performance you start with: craft, how well the part suits you, and a bold audition that worked. */
const startPerf=(a,r,key)=>clamp(Math.floor(a.skill*.6)+Math.max(-6,Math.min(6,Math.trunc(castGap(r)/5)))+(yrCount("bold"+key)?8:0));
const coldPay=a=>(a?.cold||0)>=2?Math.max(.55,1-.15*(a.cold-1)):1;
const extraOdds=a=>Math.min(100,85+Math.floor(a.credits.length*3)+Math.floor(a.skill/5));
function nextExtra(){return castingBoard("extra").find(r=>!yrCount("closed"+r.key))}
function agentSearchOdds(a){return Math.min(95,20+Math.floor(a.skill*40/100)+Math.min(25,a.credits.length*4)+Math.floor(fame()*30/100))}
// Cast members are real persistent people; older saves keep their original names and bonds.
// An actor can run one film (or voice job) and one TV show at the same time; projFocus picks which one the Actor screen manages.
let projFocus=null;
function projectUseKey(k,s){return s===C().actor?.show?k:k+"Film"}
function activeProduction(){const a=C().actor;if(a?.show&&a?.film)return projFocus==="film"?a.film:a.show;return a?.show||a?.film}
function ensureCast(s){
 if(!s)return [];
 if(!s.cast?.length)s.cast=["Lead","Supporting","Recurring","Extra","Director","Producer"].map(role=>({role,bond:ri(25,55)}));
 for(const m of s.cast){
  if(m.id)continue;
  const returning=m.role==="Director"&&!m.name&&ch(.35)?alive().find(p=>p.actorContact&&p.occ==="Director"&&p.close>=60&&!s.cast.some(x=>x.id===p.id)):null;if(returning){m.id=returning.id;m.name=returning.first+" "+returning.last;continue}
  const p=mkPerson("cast",null,Math.max(18,C().age+ri(-12,18)),null,clamp((m.bond??40)+Math.trunc((C().karma-50)/5)));
  if(m.name){const [first,...last]=m.name.split(" ");p.first=first;p.last=last.join(" ")}
  p.occ=["Director","Producer"].includes(m.role)?m.role:"Actor";p.actorContact=true;
  p.actorFame=ri(5,80);C().people.push(p);m.id=p.id;m.name=p.first+" "+p.last;
 }
 return s.cast;
}
function castBond(s){
 const bonds=(s.cast||[]).map(m=>m.id?(person(m.id)?.alive?person(m.id).close:null):m.bond).filter(n=>n!=null);
 return bonds.length?Math.floor(bonds.reduce((n,x)=>n+x,0)/bonds.length):50
}
function actorProfessional(a,perf,bond){a.professional=clamp((a.professional||0)+Math.round((perf-45)/9+(bond-50)/14))}
function castMember(id){return activeProduction()?.cast?.find(m=>m.id===id)}
function castCanRehearse(id){const m=castMember(id);return !!m&& !["Director","Producer"].includes(m.role)}
const CAST_CONTACT_ACTIONS=[["askout","On-set Romance","Invite them on a date","heart"],["mentor","Ask for Mentorship","Learn from an experienced director","book"],["rival","Declare Rivalry","Challenge an industry peer","bolt"],["befriend","Befriend","Make a lasting friendship","people"],["compliment","Compliment","Say something kind","chat"],["talk","Conversation","Catch up between scenes","chat"],["gift","Gift","Give a small present","gift"],["hookup","Hook Up","Ask about spending the night together","heart"],["insult","Insult","Risk damaging your relationship","bolt"],["rehearse","Rehearse","Run lines together","film"],["spend","Spend Time","Hang out away from work","clock"]];
function castContactAvailable(p,action){
 if(!p?.alive||!p.actorContact)return false;
 if(action==="mentor")return p.occ==="Director"&&p.close>=60&&!p.actorRelation;
 if(action==="rival")return p.occ==="Actor"&&!p.actorRelation&&p.rel==="cast";
 if(action==="rehearse")return castCanRehearse(p.id);
 if(action==="befriend")return p.rel==="cast";
 if(["askout","hookup"].includes(action))return C().age>=18&&p.age>=18&&attracted(p)&&!partner()&&["cast","friend"].includes(p.rel);
 return true
}
// Reviews and viewership are simulated from the completed production, never rerolled on viewing.
function creditAudience(x){
 if(x.audience!=null)return x.audience;
 if(x.season&&x.retention!=null&&x.impact!=null)return clamp(Math.floor((2*x.retention+x.impact+(x.critical??x.impact))/4));
 if(x.pop!=null&&x.critical!=null)return clamp(Math.floor((3*x.pop+x.critical)/4));
 return null
}
function creditViewers(x){
 if(!x.season)return null;
 const score=creditAudience(x);return x.viewers??(score==null?null:25000+2200*score*score)
}
// Audience impact includes performance; audience score is also what drives simulated viewership.
// The longevity discount begins after season nine and never imposes a hard season limit.
function seriesRenewalChance(season,impact,retention,critical){
 const audience=creditAudience({season,impact,retention,critical});
 return Math.min(95,Math.floor((2*impact+2*retention+audience)/5))/100*Math.pow(.95,Math.max(0,season-9))}
// Plenty can sink a good performance. A flop is never the rule, and one makes the next less likely.
const FLOP_WHY={film:["The director and the studio fought over the final cut.","It opened against a bigger film and nobody noticed.","The trailers gave away the ending.","The money ran out, and the last act shows it.","The leads had no spark on screen.","Reshoots turned it into two different films."],
 tv:["The network kept moving its time slot.","The writers lost the plot halfway through.","A rival show took its audience.","Budget cuts showed on screen."],
 voice:["It came out the same week as a bigger title.","The script was rewritten until it made no sense.","Hardly anyone heard it was out."]};
function flopChance(a,script,perf,uni){return Math.max(.03,(uni?.6:1)*(.15+(script<45?.05:script>=80?-.03:0)+(perf<45?.06:perf>=85?-.02:0))*Math.pow(.6,a.cold||0))}
function projectLuck(a,s,kind){
 if(ch(flopChance(a,s.script,s.perf,s.universe)))return{pop:-ri(25,40),cap:ri(12,30),crit:-ri(4,16),why:pick(FLOP_WHY[kind])};
 return ch(.07)?{pop:ri(12,22),crit:ri(4,10),why:"Word of mouth turned it into a surprise hit."}:{pop:0,crit:0,why:""}}
/** Books the result: a flop costs recognition (less if you were good in it) and starts or extends a cold streak. */
function settleResult(a,s,credit,flop,impact,net){
 if(!flop){const was=a.cold||0;a.cold=0;actorRecognition(a,s.role,impact,net);return was>=2?" Your cold streak is over.":""}
 credit.flop=true;const good=s.perf>=75,big=["Lead","Regular"].includes(s.role);
 a.renown=Math.max(0,a.renown-(big?good?1:3:good?0:1));if(MAIN_ROLES.includes(s.role))a.cold=(a.cold||0)+1;if(!good)a.rep=clamp(actRep(a)-2);
 return(good?" Reviewers still praised your performance.":"")+((a.cold||0)>=2?" That's "+a.cold+" flops in a row. Studios are offering less until you turn it around.":"")}
function finishSeries(annual=false){
 const c=C(),a=c.actor,s=a?.show;if(!s||s.year>=c.age)return;
 const gross=s.rate*s.episodes,fee=Math.round(gross*s.cut/100),net=gross-fee;
 const uni=!!s.universe,luck=projectLuck(a,s,"tv"),bond=castBond(s),impact=clamp(Math.floor((s.perf*2+s.script+s.pop)/4)+Math.trunc((bond-50)/5)+ri(-12,12));
 const retention=Math.min(luck.cap??100,clamp(Math.floor((s.pop+impact*2)/3)+ri(-10,10)+luck.pop+(uni?Math.round(((s.arc||1)-1)*25):0))),flop=retention<35;
 const critical=clamp(Math.floor((s.script*2+s.perf+impact)/4)+luck.crit);
 const eligible=!c.prison&&!c.retired&&!uni,qualityRenewal=eligible&&ch(seriesRenewalChance(s.season,impact,retention,critical));
 const external=eligible&&ch(.15),renewed=qualityRenewal&&!external;
 const cancelReason=external?pick(["The network cut its programming budget.","The studio lost its financing.","The distributor pulled out of the next season.","New network leadership dropped the show."]):"";
 c.money+=net;a.skill=clamp(a.skill+4);actorProfessional(a,s.perf,bond);
 const credit={title:s.title,role:s.role,age:c.age,net,perf:s.perf,season:s.season,impact,retention,critical,renewed:uni?null:renewed,episodes:s.episodes,rate:s.rate,fee,genre:s.genre,part:s.part,studio:s.studio,cut:s.cut};
 credit.audience=creditAudience(credit);credit.viewers=creditViewers(credit);credit.lin=s.lin;const after=settleResult(a,s,credit,flop,impact,net);a.credits.unshift(credit);repAdd(Math.round((s.perf-50)/12));if(renewed)releasePrompt(s,true,annual);awardCheck(s,true,credit);if(uni)universeRelease(a,s,credit);else franchiseCheck(credit,s,true);
 tell("act",s.title+" season "+s.season+" paid you "+money(net)+" after "+money(fee)+" commission for "+s.episodes+" episodes. Audience impact "+impact+"/100, retention "+retention+"%."+(uni?"":renewed?" Renewed for season "+(s.season+1)+"!":" The show ended."+(cancelReason?" "+cancelReason:""))+(luck.why?" "+luck.why:"")+after,
  {film:s.title,h:uni?"Season results":renewed?"Renewed!":"Series canceled",p:65,tone:uni||renewed?"yes":"no",b:s.title+" has finished season "+s.season+"."+(uni?"":renewed?" It will return for another.":" It won't be back."+(cancelReason?" "+cancelReason:""))+(luck.why?" "+luck.why:"")+after,
   rows:[["Role",s.part+" ("+s.role+")"],["You earned",money(net)]],sum:(uni?"Season "+s.season+" aired":renewed?"Renewed for season "+(s.season+1):"Canceled")+" · you earned "+money(net),brief:[...(renewed?[["Renewed","Season "+(s.season+1)]]:[]),["You earned",money(net)]],
   meters:[["Popularity",retention],["Critical reception",critical],["Your performance",s.perf]]});
 const showRows=[["Series",s.title+" · "+s.genre],["Role",s.part+" ("+s.role+")"],["Studio",s.studio]];
 NOTICES.push({kicker:"Television",title:"Season results",tone:"yes",art:"season_finale",icon:"film",body:s.title+" has finished airing.",
  rows:[...showRows,["Season",s.season],["Episodes",s.episodes]],meters:[["Popularity",retention],["Critical reception",critical],["Your performance",s.perf]]},
 {kicker:"Season earnings",title:"Payday",tone:"yes",art:"payday",icon:"film",body:s.title+" · Season "+s.season,
  rows:[["Per episode",money(s.rate)],["Episodes",s.episodes],["Gross earnings",money(gross)],["Commission ("+s.cut+"%)",money(fee)],["Take-home pay",money(net)]]});
 if(!uni)NOTICES.push({kicker:"Television",title:renewed?"Next season confirmed":"Series cancelled",tone:renewed?"yes":"no",icon:"film",body:renewed?s.title+" will return for season "+(s.season+1)+".":s.title+" will not return next season."+(cancelReason?" "+cancelReason+" This was outside your control.":""),
  rows:[...showRows,["Seasons aired",s.season]],meters:[["Popularity",retention],["Audience impact",impact]]});
 if(!renewed){a.show=null;return}
 s.year=c.age;s.season++;s.pop=retention;s.perf=Math.floor(a.skill*.6);s.teamRehearsals=0;s.awardPrep=0;s.commitment=null;yrBump("screenRoleTV");s.rate=Math.round(tvCap(s,s.rate*1.05));if(s.season>=3&&s.season%4===0&&fame()>=40)queueP({kind:"tvraise",cat:"Television",title:"Renewal negotiations",tone:"friend",text:s.studio+" renewed "+s.title+". Will you hold out for a raise?",rows:[["Current rate",money(s.rate)],["Requested rate",money(Math.round(tvCap(s,s.rate*1.2)))]],meters:[["Leverage",actorLeverage(a)]],choices:opts("Keep current deal","Request a raise","Leave series")})
}
// Feature films settle once, on the first birthday after filming.
// Studio leverage: fame, recognition, acting skill and experience (speaking credits). Big names who are also good get courted and rarely refused.
function actorLeverage(a=C().actor){return Math.round(fame()*.35+a.renown*.25+a.skill*.25+Math.min(15,speakingCredits(a)*1.5)+teamBonus(a,"lawyer"))}
// Only the biggest names, coming off real hits, can ask for a tenth of the box office.
function bigShare(a,r){return r.tier===3&&fame()>=90&&speakingCredits(a)>=15&&a.credits.filter(x=>x.role==="Lead"&&x.box&&x.box>=2.5*x.budget).length>=5}
function filmShareOdds(a,r,pct){
 if(pct>5&&!bigShare(a,r))return 0;
 const lev=actorLeverage(a),sc=speakingCredits(a);
 if(lev<52||fame()<30||a.skill<45||sc<3||r.tier<2)return 0;
 const star=fame()>=80&&a.skill>=70&&sc>=8;
 return Math.max(0,Math.min(95,Math.round((lev-50)*2.4-(pct>5?84:(pct-1)*12)+(r.tier===3?5:0)+(star?15:0))))
}
// A long run stops at twice what the same part would pay you today.
const tvCap=(s,x)=>Math.max(s.rate,Math.min(x,2*comebackRate(0,s.role,true)));
function finishFilm(annual=false){
 const c=C(),a=c.actor,m=a?.film;if(!m||m.year>=c.age)return;
 const luck=projectLuck(a,m,m.voice?"voice":"film"),bond=castBond(m),critical=clamp(Math.floor((m.script*2+m.perf)/3)+Math.trunc((bond-50)/5)+ri(-15,15)+luck.crit);
 const pop=Math.min(luck.cap??100,clamp(Math.floor(((m.pop??m.score)+m.perf+critical+m.fame)/4)+ri(-20,20)+luck.pop));
 // Once in a while a well-loved film turns into a phenomenon.
 const smash=!luck.cap&&!m.voice&&pop>=80&&ch(.06)?ri(20,30)/10:1;
 const box=Math.round(m.budget*Math.max(5,3.4*pop-15+ri(-40,40))/100*(luck.cap?1:m.arc||1)*smash),flop=box<m.budget*.9;
 const share=Math.round(box*m.share/100),gross=m.rate+share,fee=Math.round(gross*m.cut/100),net=gross-fee;
 a.film=null;c.money+=net;a.skill=clamp(a.skill+4);actorProfessional(a,m.perf,bond);
 const credit={voice:m.voice,fmt:m.fmt,title:m.title,role:m.role,age:c.age,net,perf:m.perf,critical,pop,box,budget:m.budget,genre:m.genre,rate:m.rate,share:m.share,sharePay:share,fee,part:m.part,studio:m.studio,cut:m.cut};
 credit.audience=creditAudience(credit);credit.lin=m.lin;const after=(smash>1?" It became a phenomenon, and people went back to see it three and four times.":luck.why?" "+luck.why:"")+settleResult(a,m,credit,flop,pop,net);a.credits.unshift(credit);repAdd(Math.round((m.perf-50)/12));if(!m.voice)releasePrompt(m,false,annual);awardCheck(m,false,credit);if(m.universe)universeRelease(a,m,credit);else franchiseCheck(credit,m,false);
 tell("act",(m.voice?m.title+" ("+m.fmt.toLowerCase()+") was released and earned "+money(box)+". You received "+money(net)+" after commission.":m.title+" opened in cinemas with "+money(box)+" worldwide box office"+(flop?", less than it cost to make":"")+". You received "+money(net)+" after commission.")+after,
  {film:m.title,h:flop?"A flop":smash>1?"A phenomenon!":m.voice?"It's out!":"In cinemas",p:65,tone:flop?"no":"yes",b:m.title+(m.voice?" has been released.":" has finished its run in cinemas.")+(flop&&!m.voice?" It didn't earn back its budget.":"")+after,
   rows:[["Role",m.part+" ("+m.role+")"],["Budget",money(m.budget)],[m.voice&&m.fmt!=="Animated feature"?"Lifetime sales":"Worldwide box office",money(box)],["You earned",money(net)]],sum:money(box)+(m.voice?" earned":" box office")+" · you earned "+money(net),brief:[["Worldwide box office",money(box)],["You earned",money(net)]],
   meters:[["Popularity",pop],["Critical reception",critical],["Your performance",m.perf]]});
 NOTICES.push({kicker:m.voice?"Voice acting":"Cinema",title:m.voice?"Release":"Film release",tone:"yes",art:"film_premiere",icon:"film",body:m.title+(m.voice?" has been released.":" has completed its theatrical run."),
 rows:[[m.voice?m.fmt:"Film",m.title+" · "+m.genre],["Role",m.part+" ("+m.role+")"],["Studio",m.studio],["Production budget",money(m.budget)],[m.voice&&m.fmt!=="Animated feature"?"Lifetime sales":"Worldwide box office",money(box)]],meters:[["Popularity",pop],["Critical reception",critical],["Your performance",m.perf]]},
 {kicker:"Film earnings",title:"Your final compensation",tone:"yes",art:"final_compensation",icon:"film",body:m.title+" · The studio has settled your contract.",
 rows:[["Guaranteed fee",money(m.rate)],["Box office share ("+m.share+"%)",money(share)],["Gross earnings",money(gross)],["Commission ("+m.cut+"%)",money(fee)],["Take-home pay",money(net)]]})
}
// Household wealth is the family's actual financial tier; individual wealth is a secondary signal.
function actingParentOdds(){
 const c=C(),p=parents();if(!p.length)return 0;if((c.actor?.familyPaid||0)>0)return 100;if(yrCount("actingParentNo")>=2)return 0;
 const bond=Math.floor(p.reduce((n,x)=>n+x.close,0)/p.length),wealth=Math.floor(p.reduce((n,x)=>n+(x.wealth??50),0)/p.length);
 return Math.min(98,Math.max(20,({poor:35,middle:65,rich:90}[c.wealth]??65)+Math.trunc((bond-50)/5)+Math.trunc((wealth-50)/10)-(p.length===1?4:0)-Math.min(9,3*ppl("sibling").length)))
}
function actorAction(command){return act(0,()=>{
 const c=C();if(childActorActive()&&!["lesson","train","paylesson"].includes(command)){
  if(command==="childQuit")return R("",false,null,{ask:{a:"casting",title:"Step away from acting?",cat:"Acting",icon:"mask",desc:"Stop parent-arranged auditions and coaching. You keep your credits and skills; your fan accounts stay supervised until 16.",rows:[],buttons:[["Stop acting","childQuitConfirm"],["Keep acting","cancel"]]}});
  if(command==="childQuitConfirm"){c.actor.childActive=false;return R("You asked your parents to stop arranging acting work.")}
  return R("Your parents manage auditions until adulthood.",false)}
 if(c.prison||(["lesson","train","paylesson"].includes(command)?c.age<8:c.age<14||(c.retired&&!command.startsWith("contact")&&!command.startsWith("keep")&&!command.startsWith("legacy"))))return R("Acting is unavailable right now.",false);
 if(c.fugitive&&!["lesson","train","paylesson","leave","quit","fire"].includes(command.split("|")[0])&&!/^(contact|teamFire)/.test(command))return R("You can't work in front of a camera while you're on the run.",false);
 const a=c.actor??={skill:0,renown:0,credits:[],agent:null};let [op,key]=command.split("|");const agent=CASTING.agent[a.agent];
 const ask=(title,desc,rows,buttons,cat="Acting",meters=[])=>R("",false,null,{ask:{meters,a:"casting",noclose:buttons.length>1&&title!=="Talent agents",icon:"film",art:{"Acting Classes":"acting_mask","Contract offer":"contract_offer","Film contract":"contract_offer","Box office participation":"box_office_share","Extra":"role_extra","Leave the production?":"quit_production","Publicity stunt":"publicity_stunt","Talent agent search":"agent_search"}[(/declined|held its price/.test(desc)?"@decline":/15% raise/.test(desc)?"@negotiate":"")||title]||{"@decline":"decline_offer","@negotiate":"negotiate"}[/declined|held its price/.test(desc)?"@decline":/15% raise/.test(desc)?"@negotiate":""],title,desc,rows,buttons,cat}});
 const done=(title,m,tone="yes")=>R(m,true,null,{title,tone});
 if(op.startsWith("universe"))return universeAction(op,a,ask,done,key);
 if(op.startsWith("team"))return actorTeamOp(op,key,a,ask,done);
 if(op.startsWith("legacy"))return actorLegacyOp(op,a,ask,done);
 if(op.startsWith("endorse"))return endorsementOp(op,key,a,ask,done);
 const searchCost=px(750),offerAgent=yrCount("agentOffer")-1;
 const profile=(i,signed)=>{const [name,agency,cut,bonus,rep,age,years,clients]=CASTING.agent[i];
  return ask(name,signed?"Your current representative. Ending representation affects future auditions only.":"This agent is interested in representing you.",[["Agency",agency],["Age / experience",age+" years old · "+years+" in business"],["Clients",clients.join(", ")],["Commission",cut+"% of acting pay"],["Callback bonus","+"+(2*bonus)+" points"]],signed?[["End representation","fire"],["Keep agent","cancel"]]:[["Sign with "+name,"sign|"+i],["Decline","declineAgent|"+i]],"Representation",[["Reputation",rep]])};
 if(op==="agent"){
  if(agent)return profile(a.agent,true);
  if(offerAgent>=0)return profile(offerAgent,false);
  return ask("Talent agent search","Pay to contact agencies. A search may end without an interested representative.",[["Search fee",money(searchCost)],["Searches left",Math.max(0,3-yrCount("agentSearch"))]],[["Start search","agentSearch"],["Back","cancel"]],"Representation")}
 if(op==="fire"&&agent){a.agent=null;return done("Independent","You parted ways with "+agent[0]+".","")}
 if(op==="agentSearch"&&!agent){
  if(offerAgent>=0)return profile(offerAgent,false);
  if(yrCount("agentSearch")>=3)return R("No more agent searches this year.",false);
  if(c.money<searchCost)return done("Search unaffordable","You need "+money(searchCost)+" to start a search.","no");
  c.money-=searchCost;yrBump("agentSearch");
  const f=fame(),spoken=speakingCredits(a),eligible=[0];
  if(a.skill>=45&&spoken>=1||a.skill>=20&&f>=25)eligible.push(1);
  if(a.skill>=75&&spoken>=4&&f>=40)eligible.push(2);
  const available=eligible.filter(i=>!yrCount("agentSeen"+i));
  if(!available.length||!ch(agentSearchOdds(a)/100))return done("No interested agents","No agency agreed to represent you. The search fee covered outreach, not a signing.","no");
  const i=f>=40?available[available.length-1]:pick(available);yrBump("agentSeen"+i);c.yr.uses.agentOffer=i+1;
  return profile(i,false)}
 if(!agent&&offerAgent>=0&&String(offerAgent)===key&&["sign","declineAgent"].includes(op)){
  const [name,,cut]=CASTING.agent[offerAgent];delete c.yr.uses.agentOffer;
  if(op==="declineAgent")return done("Offer declined","You turned down "+name+".","");
  a.agent=offerAgent;return done("Representation","You signed with "+name+" for "+cut+"% of future acting pay.")}
 if(["sign","declineAgent","agentSearch"].includes(op))return R("No agent offer available.",false);

 if(op==="prRep"||op==="prRepDo"){
  const cost=px(25000);if(yrCount("prRep"))return done("Already done","You already ran an image campaign this year.","");
  if(op==="prRep")return ask("Repair your image","A PR campaign, charity appearances and a few friendly interviews can win studios back. One campaign a year.",[["Cost",money(cost)],["Industry standing",actRep(a)+" ("+repWord(actRep(a))+")"],["Expected gain","About +12"]],[["Start campaign · "+money(cost),"prRepDo"],["Back","cancel"]],"Reputation",[["Industry standing",actRep(a)]]);
  if(c.money<cost)return done("Too expensive","You need "+money(cost)+" for a campaign.","no");
  c.money-=cost;yrBump("prRep");repAdd(ri(9,15));publicFameChange(3);return done("Image repaired","Your campaign changed the conversation. Industry standing is now "+actRep(a)+" ("+repWord(actRep(a))+").")}
 if(op==="guild"||op==="guildJoin"||op==="guildLeave"){
  const sp=speakingCredits(a),fee=px(2500),req=[["3 speaking credits",sp>=3],["Industry standing 55+",actRep(a)>=55],["Age 18+",c.age>=18],["Initiation fee "+money(fee),c.money>=fee]];
  if(op==="guildLeave"){a.guild=0;return done("Left the guild","You gave up your guild membership.","")}
  if(op==="guildJoin"){if(a.guild||!req.every(x=>x[1]))return R("You don't meet the requirements.",false);c.money-=fee;a.guild=1;return done("Welcome to the guild","You joined the Stage & Screen Guild. Your new contracts pay 20% more, and your residuals pay 50% more.")}
  const ben=[["Pay","+20% on new contracts"],["Residuals","+50%"],["Auditions","+1 per year"],["Extra day rate","+50%"],["Pension","From age 60 with 10 speaking credits: "+money(px(15000))+"/yr"],["Dues",money(px(400))+"/yr"]];
  return a.guild?ask("Stage & Screen Guild","You are a guild member in good standing.",ben,[["Leave the guild","guildLeave"],["Back","cancel"]],"Union"):ask("Stage & Screen Guild","Join the actors' union for better pay and protection.",[...req.map(x=>[x[0],x[1]?"Met":"Not yet"]),...ben],req.every(x=>x[1])?[["Join · "+money(fee),"guildJoin"],["Back","cancel"]]:[["Back","cancel"]],"Union",[["Industry standing",actRep(a)]])}
 if(["cameo","cameoDo","reality","realityDo","stage","stageDo"].includes(op)){
  if(a.show||a.film)return done("Finish your project","You can only take other acting work between projects. Finish or leave your current production first.","");
  const f=fame(),cut=agent?.[2]||0,gu=a.guild?1.2:1,addCredit=o=>a.credits.unshift({age:c.age,perf:a.skill,cut,...o});
  const bb=blackballed()&&!op.startsWith("reality");if(bb)return done("No one is calling","Your reputation is too damaged for anyone to book you.","no");
  if(op.startsWith("cameo")){
   const pr=CASTING.film[(c.age*5)%CASTING.film.length],pay=Math.round(px(20000+f*3000)*gu);
   if(f<25)return done("Not famous enough","Studios only offer cameos to recognizable faces. Reach fame 25.","");
   if(yrCount("cameo"))return done("Cameo done","You already did a cameo this year.","");
   if(op==="cameo")return ask("Cameo request","A production wants you to drop in for a one-day cameo as yourself.",[["Film",pr[0]+" · "+pr[1]],["Pay",money(pay)],["Effect","Buzz and recognition"]],[["Accept the cameo","cameoDo"],["Decline","cancel"]],"Acting",[["Fame",f]]);
   yrBump("cameo");const fee=Math.round(pay*cut/100),net=pay-fee;c.money+=net;buzz(3);repAdd(1);a.skill=clamp(a.skill+1);
   addCredit({title:pr[0],role:"Cameo",net,rate:pay,fee,genre:pr[1],part:"Yourself",studio:pick(CASTING.studios)});
   return done("Cameo wrapped","Audiences cheered when you appeared in "+pr[0]+". You took home "+money(net)+".")}
  if(op.startsWith("reality")){
   const shows=["Last Light Island","House of Strangers","Bake or Break","Celebrity Cabin Swap"],pay=Math.round(px(5000+f*600)*1);
   if(c.age<18)return done("Too young","Reality shows only cast adults.","");
   if(yrCount("reality"))return done("Already filmed","You already filmed a reality show this year.","");
   if(op==="reality")return ask("Reality TV","Join a reality show. You get paid and noticed, but the edit isn't in your hands"+(speakingCredits(a)>=3?", and serious actors may look down on it":"")+".",[["Show",shows[c.age%4]],["Pay",money(pay)],["Risk","A villain edit can hurt your name"]],[["Sign on","realityDo"],["Back","cancel"]],"Acting",[["Industry standing",actRep(a)]]);
   yrBump("reality");const net=pay;c.money+=net;const roll=Math.random();let msg;
   if(roll<.55){buzz(5);msg="Viewers adored you. You were a fan favorite."}else if(roll<.85){buzz(7);if(actRep(a)>=30)repAdd(-4);msg="The editors gave you a villain edit. You got attention, and some bad press."}else msg="You barely made the final cut.";
   if(actRep(a)<30){repAdd(4);msg+=" It helped studios forget your scandals."}else if(speakingCredits(a)>=3)repAdd(-2);
   addCredit({title:shows[c.age%4],role:"Reality",net,rate:net,fee:0,genre:"Reality",part:"Yourself",studio:pick(CASTING.studios),cut:0});
   return done("Reality TV",msg+" You earned "+money(net)+".")}
  const plays=["Ashes at Dawn","The Salt Road","A Quiet Fire"],pay=px(2500+a.skill*80);
  if(a.skill<25||c.age<16)return done("Not ready","Stage companies want acting skill 25 or higher.","");
  if(yrCount("stage"))return done("Season over","You already did a stage run this year.","");
  if(op==="stage")return ask("Theatre","Spend a season on stage. It pays modestly, but the live audience sharpens your craft.",[["Play",plays[c.age%3]],["Pay",money(pay)],["Skill gain","+5"]],[["Take the stage","stageDo"],["Back","cancel"]],"Acting",[["Acting skill",a.skill]]);
  yrBump("stage");const fee=Math.round(pay*cut/100),net=pay-fee,crit=clamp(a.skill+ri(-10,15));c.money+=net;a.skill=clamp(a.skill+5);if(crit>=75)repAdd(2);
  addCredit({title:plays[c.age%3]+" (Stage)",role:"Stage",net,rate:pay,fee,genre:"Drama",part:"The lead",studio:"Riverside Playhouse",critical:crit});
  return done("Curtain call",(crit>=75?"Critics raved. ":"The run was solid. ")+"You took home "+money(net)+" and your skill is now "+a.skill+"/100.")}
 if(["lesson","train","paylesson"].includes(op)){
  const cost=px(150),kid=c.age<18;
  if(a.skill>=100||yrCount("actingClass")>=3)return done("Acting classes",a.skill>=100?"Your skill is at its peak.":"You've completed three sessions this year.","");
  const par=parents(),approved=(a.familyPaid||0)>0,declined=!approved&&yrCount("actingParentNo")>=2,parentPay=kid&&op==="train";
  if(op==="lesson"){
   const desc=!kid?"Build your acting skill with a scene coach.":!par.length?"No parent is available to help pay.":approved?"Your parents support your acting career and will pay for up to three lessons each year until you turn 18.":declined?"Your parents have declined to fund more lessons this year.":c.money<cost?"Ask your parents to support your acting training until you turn 18. They may say no.":"Pay yourself or ask your parents to support your acting training.";
   return ask("Acting Classes",desc,[["Session",money(cost)],["Your money",money(Math.max(0,c.money))],["Remaining",3-yrCount("actingClass")],...(kid?[["Family spending",money(a.familyPaid||0)]]:[])],
    [...(kid?(c.money>=cost?[["Pay for it yourself","paylesson"]]:[]):[["Pay and train","train"]]),...(kid&&par.length&&!declined?[[approved?"Attend lesson":"Ask your parents","train"]]:[]),["Back","cancel"]],"Mind & Body",[["Acting skill",a.skill]])}
  if(parentPay){
   if(!par.length)return done("No sponsor","You have no parent available to pay for lessons.","no");
   if(declined)return R("Your parents have declined twice this year. Try next year or pay yourself.",false);
   if(!approved&&!ch(actingParentOdds()/100)){yrBump("actingParentNo");return done("Parents said no",(c.wealth==="poor"?"Your parents said money is tight.":"Your parents decided not to pay for this class.")+(yrCount("actingParentNo")<2?" You can ask again once this year.":" They will not fund more lessons this year."),"no")}
   yrBump("actingParentPaid");a.familyPaid=(a.familyPaid||0)+cost;
  }else{if(c.money<cost)return done("Too expensive","You need "+money(cost)+" to attend.","no");c.money-=cost}
  yrBump("actingClass");a.skill=clamp(a.skill+6);
  return done("Acting class",(parentPay?(approved?"Your parents paid ":"Your parents agreed to support your acting training until you turn 18 and paid "):"You paid ")+money(cost)+" for scene study. Acting skill is now "+a.skill+"/100.")}

 if(op==="keep"){const p=person(key);if(!p?.alive||p.rel!=="cast")return R("That person is unavailable.",false);p.kept=!p.kept;if(!p.kept)p.actorRelation=null;delete p.wrapAge;return done(p.kept?"Staying in touch":"Out of touch",p.kept?"You and "+p.first+" will stay in touch after the project ends.":"You and "+p.first+" will drift apart once you're not working together.",p.kept?"yes":"")}
 const s=activeProduction();
 if(s)ensureCast(s);
 if(op.startsWith("contact:")||op.startsWith("contactDo:")){
  const action=op.split(":")[1],p=person(key),info=CAST_CONTACT_ACTIONS.find(x=>x[0]===action);
  if(!info||!castContactAvailable(p,action))return R("That interaction is unavailable.",false);
  if(action==="gift")return op.startsWith("contact:")?giftPrompt(key):R("Choose a gift first.",false);
  const count="cast:"+action+":"+key,limit=action==="rehearse"?2:1,cost=0;
  if(yrCount(count)>=limit)return R("You've already done this enough this year.",false);
  if(op.startsWith("contact:"))return ask(info[1],info[2]+" with "+p.first+"?",cost?[["Cost",money(cost)]]:[],[["Go ahead","contactDo:"+action+"|"+key],["Cancel","cancel"]],"Industry contact",[["Relationship",p.close]]);
  if(c.money<cost)return R("You cannot afford that gift.",false);
  yrBump(count);c.money-=cost;
  const accepted=["insult","rival"].includes(action)?true:ch(Math.min(.98,.3+p.close/115+(action==="rehearse"?.22:0)));
  if(!accepted){p.close=clamp(p.close-3);return done("Not this time",p.first+" wasn't interested today.","no")}
  const delta={mentor:10,rival:-15,askout:12,befriend:12,compliment:7,talk:6,gift:9,hookup:7,insult:-15,rehearse:8,spend:10}[action];
  p.close=clamp(p.close+delta);
  if(["mentor","rival","befriend","askout"].includes(action))p.kept=true;
  if(action==="mentor"){p.actorRelation="Mentor";a.skill=clamp(a.skill+4);repAdd(2)}if(action==="rival"){p.actorRelation="Rival";repAdd(-2)}
  if(action==="befriend"){p.rel="friend";S.friendsMade=(S.friendsMade||0)+1}
  if(action==="askout"){p.rel="partner";p.met=c.age;p.income=px(25000+ri(0,45000));}
  if(action==="rehearse"){s.perf=clamp(s.perf+(p.close>=50?7:4));a.skill=clamp(a.skill+1);s.teamRehearsals=Math.min(6,(s.teamRehearsals||0)+1)}
  const msg={mentor:"You gained a mentor in "+p.first+". Acting skill +4, standing +2",rival:"You started a rivalry with "+p.first+". Standing −2",askout:"You started dating "+p.first,befriend:"You became friends with "+p.first,compliment:"You complimented "+p.first,talk:"You caught up with "+p.first,gift:"You gave "+p.first+" a present",hookup:"You spent the night with "+p.first,insult:"You insulted "+p.first,rehearse:"You ran lines with "+p.first,spend:"You hung out with "+p.first}[action];
  return done(info[1],msg+". Relationship "+p.close+"/100."+(action==="rehearse"?" Performance "+s.perf+"/100.":""),["insult","rival"].includes(action)?"no":"yes")
 }
 if(s&&!(op==="extra"||key&&["view","read","readRisk","negotiate","take","pass","roll","shareMenu","share1","share3","share5","share10","terms","termPay","termExclusive"].includes(op))){
  const tv=s===a.show,pop=s.pop??s.score;
  if(["commitRole","commitMethod","commitBody","commitStunts"].includes(op)&&s.perf>=100)return R("Your performance can't get any better.",false);if(op==="commitRole"){if(s.commitment)return R("Already committed to this project.",false);return ask("Commit to the role","Choose one approach for this production. Demanding preparation comes with trade-offs.",[["Method acting","+12 performance · −8 mood"],...(s.voice?[]:[["Transformation","+15 performance · −8 health"],["Own stunts","+10 performance · 30% injury risk"]])],[["Method acting","commitMethod"],...(s.voice?[]:[["Body transformation","commitBody"],["Own stunts","commitStunts"]]),["Never mind","cancel"]],"On set",[["Performance",s.perf]])}
  if(["commitMethod","commitBody","commitStunts"].includes(op)){if(s.commitment)return R("Already committed to this project.",false);const p=s.perf;let msg;if(op==="commitMethod"){s.perf=clamp(p+12);add("mood",-8);msg="You immersed yourself in the role. Mood −8."}else if(op==="commitBody"){s.perf=clamp(p+15);add("health",-8);msg="You worked with the production team on a demanding physical transformation. Health −8."}else{s.perf=clamp(p+10);const hurt=ch(.3);if(hurt){add("health",-15);add("mood",-5)}msg=hurt?"You were injured performing a stunt. Health −15, mood −5.":"You completed the stunt safely."}s.commitment=op;return done("Committed to the role",msg+" Performance +"+(s.perf-p)+".")}
  if(op==="details")return ask(s.title,s.genre+" · "+s.studio,[["Character",s.part+" ("+s.role+")"],...(tv?[["Season",s.season],["Episodes",s.episodes+" × "+money(s.rate)]]:[["Release age",s.year+1],["Guaranteed fee",money(s.rate)],["Box office share",s.share+"%"]]),["Commission",s.cut+"%"]],[["Back","cancel"]],tv?"Television":"Movie",[["Popularity",pop],["Script quality",s.script],["Performance",s.perf],["Cast relationships",castBond(s)]]);
  if(op==="quit")return ask("Leave the production?","You will forfeit this project's pay and cannot book another role of this type until next year.",[],[["Leave production","leave"],["Stay","cancel"]]);
  if(op==="focus"&&a.show&&a.film){projFocus=tv?"film":"show";return R("Now managing "+activeProduction().title+".",true)}
  if(op==="leave"){if(!yrCount(tv?"screenRoleTV":"screenRole"))yrBump(tv?"screenRoleTV":"screenRole");let owed=0;if(s.universe&&a.universe){owed=uOwed(a.universe);c.money-=owed;a.universe.stage="left";a.universe.last=c.age}if(tv)a.show=null;else a.film=null;projFocus=null;a.professional=clamp((a.professional||0)-4);repAdd(-8);return done("Left the cast","You walked away from "+s.title+"."+(owed?" The studio took back "+money(owed)+" of your signing bonus.":""),"")}
  if(op==="press"&&!yrCount(projectUseKey("promoTV",s)))return ask("Publicity stunt","Try a random stunt to promote your production. The public may love it or turn against you.",[["Chance it goes well","60%"]],[["Do it","promote"],["Cancel","cancel"]]);
  if(op==="promote"&&!yrCount(projectUseKey("promoTV",s))){
   yrBump(projectUseKey("promoTV",s));const good=ch(.6),level=ri(0,2),intensity=ri([15,40,75][level],[39,74,100][level]);
   const stories=good?[
    ["You surprised a small cinema audience with free popcorn. Fans shared a few cheerful photos.","You handed out handwritten thank-you notes at a fan gathering. The gesture earned warm reactions."],
    ["You performed an improvised scene in a public plaza. A video of it spread across fan pages.","You served coffee in character at a neighborhood café. The surprise drew enthusiastic local coverage."],
    ["You staged a surprise charity performance. Clips went viral and viewers praised your generosity.","You led a flash mob celebrating the production. The footage became a sensation online."]
   ]:[
    ["You wore an extravagant costume to a press appearance. A few reporters mocked the outfit.","You made a confusing promotional joke at a fan event. The audience barely laughed."],
    ["You staged a fake feud with a co-star for the cameras. Fans called the stunt manipulative.","You interrupted a press interview with a bizarre dance routine. The clip drew widespread ridicule."],
    ["You announced a fake premiere date as a prank. Angry fans and critics demanded an apology.","You staged a lavish red-carpet entrance and ignored the waiting fans. The footage triggered a major backlash."]
   ];
   const body=pick(stories[level])+" The stunt promoted "+s.title+".",tone=good?"yes":"no";
   s.pop=clamp(pop+(good?1:-1)*Math.max(1,Math.round(intensity*(good?12:10)/100)));
   publicFameChange((good?1:-1)*Math.max(1,Math.round(intensity*(good?6:8)/100)));
   return R(body,true,{kicker:"Acting",title:"Publicity stunt",body,tone,icon:"star",meters:[[good?"Positive publicity":"Negative publicity",intensity,tone]]})}
  if(op==="vlessonPrompt"&&s.voice){const cost=px(300);return ask("Voice lessons","Work with a vocal coach on range, accents and breath control for "+s.title+".",[["Cost",money(cost)],["Lessons left",2-yrCount("vlesson")]],yrCount("vlesson")<2?[["Take a lesson · "+money(cost),"vlesson"],["Back","cancel"]]:[["Back","cancel"]],"Mind & Body",[["Performance",s.perf]])}
  if(op==="vlesson"&&s.voice){const cost=px(300);if(yrCount("vlesson")>=2)return R("No voice lessons left this year.",false);if(c.money<cost)return done("Too expensive","You need "+money(cost)+" for a lesson.","no");c.money-=cost;yrBump("vlesson");s.awardPrep=Math.min(4,(s.awardPrep||0)+1);s.perf=clamp(s.perf+7);a.skill=clamp(a.skill+1);return done("Voice lesson","Your coach worked on your range. Performance is now "+s.perf+"/100.")}
  if(op==="practicePrompt"||op==="developPrompt")return ask(op==="practicePrompt"?"Practice lines":"Develop your character",op==="practicePrompt"?"Set aside time to work through your scenes.":"Study your character's motivations and try a new approach.",[],[["Start",op==="practicePrompt"?"practice":"develop"],["Cancel","cancel"]],"On set",[["Performance",s.perf]]);
  if(op==="practice"&&yrCount(projectUseKey("lines",s))<3){yrBump(projectUseKey("lines",s));s.awardPrep=Math.min(4,(s.awardPrep||0)+1);s.perf=clamp(s.perf+9);a.skill=clamp(a.skill+1);add("stress",3);return done("Lines rehearsed","You practiced as "+s.part+". Performance is now "+s.perf+"/100. Stress +3.")}
  if(op==="develop"&&!yrCount(projectUseKey("developTV",s))){yrBump(projectUseKey("developTV",s));s.awardPrep=Math.min(4,(s.awardPrep||0)+1);s.perf=clamp(s.perf+8);add("stress",3);return done("In character","You explored "+s.part+"'s motivations. Performance is now "+s.perf+"/100. Stress +3.")}
  return R("That activity is unavailable or already completed this year.",false)}
 if(op==="extra"){const next=nextExtra();return !next||yrCount("background")>=3?R("No more background calls this year.",false):ask("Extra","Find a paid background part on a local film set. Each completed shoot builds your portfolio.",[["Calls left",castingBoard("extra").filter(r=>!yrCount("closed"+r.key)).length]],[["Search for work","view|"+next.key]])}
 const r=["film","tv","voice","extra"].flatMap(castingBoard).find(x=>x.key===key);
 if(!r)return R("That casting call has expired.",false);
 if(r.tier&&(key.startsWith("tv")?a.film?.exclusive:a.show?.exclusive))return R("Your current project has an exclusivity clause.",false);
 if(r.tier&&universeExclusive(a,key.startsWith("tv")))return R(key.startsWith("tv")?"Your franchise contract is exclusive to this studio for television.":"Your franchise contract is exclusive to this studio for films and voice work.",false);
 const extra=!r.tier,tv=key.startsWith("tv"),slot=extra?"background":tv?"screenRoleTV":"screenRole";
 if((!extra&&(tv?a.show:a.film))||yrCount(slot)>=(extra?3:1)||yrCount("closed"+key))return R("This casting call is closed.",false);
if(r.fr&&!yrCount("offer"+key)&&!yrCount("closed"+key)){c.yr.uses["offer"+key]=(agent?.[2]||0)+1;c.yr.uses["rate"+key]=r.rate}
 const offer=yrCount("offer"+key),cut=offer?offer-1:agent?.[2]||0,gross=r.rate*r.episodes,fee=Math.round(gross*cut/100),net=gross-fee;
 const {reason,fit,callback,book}=castingOdds(a,r),drags=extra?[]:castDrags(),[needK,needN]=castNeed(r),wants=extra?null:["They want",STAT_NAME[needK]+" "+needN+" · yours is "+castStat(needK)];
 const bold=op==="readRisk";if(bold)op="read";
 const oddsText="Callback "+callback+"%, then "+book+"% to book. A risky read works "+riskOdds(a)+"% of the time: +20 if it does, −20 if not."+(drags.length?" Holding you back: "+drags.join(", ")+".":"");
 if(!offer&&!["view","read"].includes(op)||extra&&bold)return R("No offer available.",false);
 if(!extra&&!offer&&reason&&op!=="view")return done("More experience needed",reason,"no");
 if(op==="read"&&!extra&&!offer){
  if(yrCount("reads")>=actorAuditionLimit())return R("You've used all your auditions this year.",false);
  yrBump("reads");
  if(!ch(callback/100)){yrBump("closed"+key);return done("No callback",r.studio+" passed on your request for "+r.title+"."+(agent?"":" An agent can help you get seen."),"no")}
  const landed=bold&&ch(riskOdds(a)/100),said=bold?landed?"Your bold read surprised the room. ":"Your bold read confused the room. ":"";
  if(!ch((bold?Math.max(3,Math.min(95,book+(landed?20:-20))):book)/100)){yrBump("closed"+key);const rv=a.rival&&r.tier>1&&ch(.3)?a.rival.name+", your rival":"someone else";return done("Not cast",(said||"You auditioned for "+r.title+". ")+"The part went to "+rv+".","no")}
  if(landed)yrBump("bold"+key);
  c.yr.uses["offer"+key]=cut+1;c.yr.uses["rate"+key]=r.rate}
 if(op==="read"&&extra&&!offer){
  yrBump("extraRead"+key);if(!ch(extraOdds(a)/100)){yrBump("closed"+key);return done("Not selected","The background casting team filled the available places.","no")}
  c.yr.uses["offer"+key]=cut+1;c.yr.uses["rate"+key]=r.rate}
 const ready=!!yrCount("offer"+key);
 const payKey="termPay"+key,exKey="termExclusive"+key;
 if(ready&&!extra&&["terms","termPay","termExclusive"].includes(op)){
  if(op==="termPay"&&!yrCount(payKey))c.yr.uses[payKey]=ch(Math.max(.05,actorLeverage(a)/125))?2:1;
  if(op==="termExclusive"){if(tv?a.film:a.show)return R("Finish your other project before agreeing to exclusivity.",false);c.yr.uses[exKey]=yrCount(exKey)?0:1}
  return ask("Contract terms","Pay-or-play protects your fee if the studio shuts production down. Exclusive work blocks other screen bookings and adds 10% to your fee.",[["Pay-or-play",yrCount(payKey)===2?"Agreed":yrCount(payKey)?"Refused":"Not requested"],["Exclusivity",yrCount(exKey)?"Included (+10%)":"None"]],[...!yrCount(payKey)?[["Request pay-or-play","termPay|"+key]]:[],[yrCount(exKey)?"Remove exclusivity":"Add exclusivity","termExclusive|"+key],...!tv&&!yrCount("filmShare"+key)?[["Box office share","shareMenu|"+key]]:[],["Back to contract","view|"+key]],"Acting",[["Leverage",actorLeverage(a)]])}
 if(yrCount(exKey))r.rate=Math.round(r.rate*1.1);
 if(tv){
  if(!ready)return ask(r.title,reason||oddsText,[["Character",r.part+" · "+r.role],["Genre",r.genre],wants,["Producer",r.studio+" · "+productionLabel(r)],["Years running",r.season-1],["Episodes",r.episodes+" × "+money(r.rate)]],reason?[["Back","cancel"]]:[["Play it safe","read|"+key],["Take a risk","readRisk|"+key],["Back","cancel"]],"Television",[["Popularity",r.score],["Script quality",r.script],["Your fit",fit]]);
  if(op==="negotiate"&&!yrCount("bid"+key)){const won=ch(.55);if(!won&&ch(.18)){yrBump("closed"+key);return done("Offer withdrawn","The studio didn't like being pushed and gave the part to someone else.","no")}c.yr.uses["bid"+key]=won?2:1}
  const bid=yrCount("bid"+key),rate=bid===2?Math.round(r.rate*1.15):r.rate,total=rate*r.episodes;
  if(["view","read","negotiate"].includes(op))return ask("Contract offer",bid===2?"They agreed to a 15% raise.":bid?"The studio held its price.":"You got the part! Pay arrives at season end. Asking for more carries an 8% risk of losing it.",[["Show",r.title+" · Season "+r.season],["Role",r.part+" · "+r.role],["Per episode",money(rate)],["Episodes",r.episodes],["Agent",cut+"%"],["Season net",money(total-Math.round(total*cut/100))]],[["Accept","take|"+key],...bid?[]:[["Negotiate","negotiate|"+key]],["Terms","terms|"+key],["Pass","pass|"+key]],"Television");
  r.rate=rate}
 if(!tv&&!extra&&ready){
  const bidKey="bid"+key,shareKey="filmShare"+key,tickets=!["Audiobook","Video game"].includes(r.fmt);
  if(op==="negotiate"&&!yrCount(bidKey)){const won=ch(.55);if(!won&&ch(.18)){yrBump("closed"+key);return done("Offer withdrawn","The studio didn't like being pushed and gave the part to someone else.","no")}c.yr.uses[bidKey]=won?2:1}
  if(op==="shareMenu"&&!yrCount(shareKey))return ask(tickets?"Box office participation":"Sales participation","Ask for a percentage of worldwide "+(tickets?"ticket ":"")+"sales, on top of your fee. An unreasonable demand can cost you the role.",[],[["Request 1%","share1|"+key],["Request 3%","share3|"+key],["Request 5%","share5|"+key],...(bigShare(a,r)?[["Request 10%","share10|"+key]]:[]),["Back to contract","view|"+key]],"Movie");
  if(/^share([135]|10)$/.test(op)&&!yrCount(shareKey)){
   const pct=Number(op.slice(5)),odds=filmShareOdds(a,r,pct);
   if(!odds){yrBump("closed"+key);return done("Offer withdrawn","The producer laughed: ‘You want a slice of our "+(tickets?"box office":"sales")+"? We haven't even put your name on the poster.’ They withdrew the offer.","no")}
   c.yr.uses[shareKey]=ch(odds/100)?pct+1:1
  }
  const bid=yrCount(bidKey),decision=yrCount(shareKey),pct=Math.max(0,decision-1);
  if(bid===2)r.rate=Math.round(r.rate*1.15);
  if(["view","read","negotiate","shareMenu","share1","share3","share5","share10"].includes(op))return ask(tickets?"Film contract":"Voice contract",decision===1?"They declined to share "+(tickets?"ticket ":"")+"sales. The guaranteed fee still stands.":pct?"The studio agreed to "+pct+"% of worldwide "+(tickets?"ticket ":"")+"sales.":bid===2?"They agreed to a 15% raise.":bid?"The studio held its price.":(tickets?"Film this year; the contract pays when the film is released next year. ":"Record this year; the contract pays when it comes out next year. ")+"Asking for more carries an 8% risk of losing the part.",[[tickets?"Film":r.fmt,r.title+" · "+r.genre],["Role",r.part+" · "+r.role],["Guaranteed fee",money(r.rate)],[tickets?"Box office share":"Sales share",pct+"%"],["Agent commission",cut+"%"]],[["Accept role","take|"+key],...bid?[]:[["Negotiate fee","negotiate|"+key]],["Terms","terms|"+key],["Pass","pass|"+key]],"Movie")
 }
 if(op==="view"||op==="read"){
  const rows=[["Role",cap(r.job)+" ("+r.role+")"],[tv?"Series":"Film",r.title+" · "+r.genre],...(extra?[["Rating",r.rating]]:[wants]),["Director",r.director],["Producer",r.studio+(extra?"":" · "+productionLabel(r))],["Budget",money(r.budget)],[tv?"Episodes":"Gross pay",tv?r.episodes+" × "+money(r.rate):money(gross)]];
  if(cut)rows.push(["Agent ("+cut+"%)",money(fee)]);rows.push(["You keep",money(net)]);
  return ask(extra?"Extra role":ready?"You got the part!":r.title,ready?(extra?"Join the background cast for a day.":"Film now. This fills your main role for the year."):extra?"Apply for a day of background work. "+extraOdds(a)+"% chance of being picked.":reason||oddsText,rows,
   ready?[["Accept role","take|"+key],["Pass","pass|"+key],["🎲 Surprise me","roll|"+key]]:(!extra&&reason)?[["Back","cancel"]]:[...(extra?[["Apply for background work","read|"+key]]:[["Play it safe","read|"+key],["Take a risk","readRisk|"+key]]),["Back","cancel"]],tv?"Television":"Movie")}
 if(!ready||!["pass","take","roll"].includes(op))return R("No offer available.",false);
 yrBump("closed"+key);
 if(op==="pass"||op==="roll"&&ch(.5))return done("Passed","You turned down "+r.title+".","");
 yrBump(slot);
 if(tv){
  a.show={...r,payOrPlay:yrCount(payKey)===2,exclusive:!!yrCount(exKey),year:c.age,cut,pop:r.score||45,perf:startPerf(a,r,key),cast:[]};
  const fo=r.fr&&a.fr.find(x=>x.id===r.fr);if(fo){seedCast(a.show,fo);a.fr=a.fr.filter(x=>x!==fo)}
  ensureCast(a.show);actorLink(a.show,true);return done("Contract signed","You play "+r.part+" in "+r.title+". Practice from the project's page before aging up. You'll earn "+money(r.rate)+" per episode for "+r.episodes+" episodes at season end.")}
 if(!extra){
  a.film={payOrPlay:yrCount(payKey)===2,exclusive:!!yrCount(exKey),voice:!!r.voice,fmt:r.fmt,title:r.title,role:r.role,part:r.part,genre:r.genre,studio:r.studio,year:c.age,rate:r.rate,cut,score:r.score,script:r.script,perf:startPerf(a,r,key),cast:[],pop:r.score,fame:fame(),budget:r.budget,share:Math.max(0,yrCount("filmShare"+key)-1)};
  const fo=r.fr&&a.fr.find(x=>x.id===r.fr);if(fo){seedCast(a.film,fo);a.fr=a.fr.filter(x=>x!==fo)}
  ensureCast(a.film);actorLink(a.film,false);return done("Contract signed","You joined "+r.title+". Develop your role and rehearse before aging up. The film releases and pays next year.")
 }
 c.money+=net;a.skill=clamp(a.skill+3);actorRecognition(a,r.role,Math.floor((r.score+a.skill)/2),net);
 a.credits.unshift({title:r.title,role:r.role,age:c.age,net,perf:a.skill,rate:r.rate,fee,genre:r.genre,studio:r.studio,part:r.job,cut});
 return done("That's a wrap!","You played "+r.job+" in "+r.title+(tv?" for "+r.episodes+" episodes":"")+"."+(fee?" Your agent earned "+money(fee)+".":"")+" You took home "+money(net)+".")
})}

// ===== Acting career depth: reputation, typecasting, premieres, awards, franchises, residuals, guild, other work, fans, legacy =====
const GENRE_TAG={Horror:"Horror icon",Comedy:"Comedy favorite",Drama:"Dramatic actor","Sci-fi":"Sci-fi veteran",Romance:"Romantic lead",Action:"Action hero",Thriller:"Thriller regular",Mystery:"Mystery regular",Western:"Western regular",Fantasy:"Fantasy veteran",Adventure:"Adventure regular",Medical:"Medical-drama regular",Crime:"Crime-drama regular",Family:"Family favorite"};
const SKIP_G=["Extra","Reality"],MAIN_ROLES=["Lead","Supporting","Regular","Recurring"];
const actRep=a=>a?.rep??60;
function repAdd(n){const a=C().actor;if(!a)return;const was=actRep(a)<20;a.rep=clamp(actRep(a)+n);if(!was&&a.rep<20)tell("act","Your reputation is in ruins. Studios have stopped returning your calls.",{h:"Shut out",p:72,tone:"no"})}
const blackballed=()=>actRep(C().actor)<20;
const repWord=v=>v>=85?"Respected":v>=65?"Solid":v>=45?"Shaky":v>=20?"Damaged":"Blackballed";
function genreCounts(a=C().actor){const g={};for(const x of a?.credits||[])if(x.genre&&!SKIP_G.includes(x.role))g[x.genre]=(g[x.genre]||0)+1;return g}
function typecast(a=C().actor){const rec=(a?.credits||[]).filter(x=>x.genre&&!SKIP_G.includes(x.role)).slice(0,6);if(rec.length<3)return null;const g={};for(const x of rec)g[x.genre]=(g[x.genre]||0)+1;const [k,n]=Object.entries(g).sort((x,y)=>y[1]-x[1])[0];return n>=3&&n*2>=rec.length?k:null}
const queueP=pd=>{if(S.pending)(S.pq||(S.pq=[])).push(pd);else S.pending=pd};
const opts=(...t)=>t.map((x,i)=>({i,text:typeof x==="string"?x:x[0],ok:typeof x==="string"?true:x[1]!==false}));
const buzz=n=>{const a=C().actor;if(a)a.renown=Math.min(100,a.renown+renownGain(a,Math.max(0,Math.round(n/2))));actorFans(Math.max(0,n)*n*60)};
const cleanPart=p=>String(p||"").replace(/^an? /,"");
const uid=()=>Math.random().toString(36).slice(2,8);
// ---- Premiere and red carpet ----
// Text banks (also exported to world.json): arrival prompts, reporter questions, answers and speech intros. {t}=title, {nm}=awards name.
const CARPET={"arrive": ["{t} premieres tonight. Flashbulbs pop along the red carpet and fans scream your name.", "A black car pulls up outside the theater for the premiere of {t}. The carpet is lined with photographers.", "The premiere of {t} is tonight, and the crowd behind the barricades is already chanting.", "Cameras are rolling at the {t} premiere. A publicist points at you and mouths \"go\".", "It's opening night for {t}. Fans hold up signs and the photographers shout your name.", "Spotlights sweep the sky above the {t} premiere. A host with a microphone waves you over.", "The {t} premiere is a madhouse of flashbulbs and velvet ropes. A publicist says you have ninety seconds.", "Everyone who matters is at the {t} premiere. The carpet is long and the crowd is loud.", "A line of limousines idles outside the {t} premiere and the whole street is blocked off. Your door opens.", "Tonight is the {t} premiere. A teenager in the crowd is holding a poster with your face on it.", "The {t} premiere has sold out and the lobby is buzzing. Photographers are three deep along the carpet.", "Confetti cannons, a marching band and a crowd of thousands: the {t} premiere does not do things quietly."], "wave": ["You waved and smiled. The crowd loved it.", "You stopped to wave at every barricade. Fans left delighted.", "You signed a dozen posters and smiled for every camera. The crowd adored you.", "A warm wave and an easy grin made you the picture of the night."], "fashionHit": ["Your outfit stole the night. Fashion blogs can't stop talking about it.", "The look was daring and it worked. Stylists were calling it the outfit of the year.", "Photographers screamed for a second pose. Your outfit was the talk of the carpet.", "Every camera swung toward you. Magazines are already calling it a classic."], "fashionMiss": ["The outfit was a miss. A few critics mocked it.", "Your daring look backfired. The worst-dressed lists were quick to notice.", "The cut was bold and the fit was not. Social media had a field day.", "Someone said you looked like a lampshade. The clip is making the rounds."], "cast": ["You posed with the cast and laughed with them. Everyone looked close.", "You pulled the cast into a group shot. The photos made the whole team look like family.", "You and your co-stars hammed it up for the cameras. The chemistry showed.", "You linked arms with the cast and waved together. It was a lovely moment."], "q": ["What drew you to this role?", "How did you prepare for the part?", "Fans say this is your best work. Do you agree?", "There are rumors about trouble on set. Anything to say?", "What was the hardest scene to shoot?", "Who was your favorite person to work with on this project?", "Did you keep any souvenirs from the set?", "What would you say to someone who's on the fence about seeing this?", "Was there a moment on set that you will never forget?", "How much of yourself did you put into this character?", "Did you do your own stunts, or is that a secret?", "What did your family say when they saw it?", "Is it true you almost turned this part down?", "How has your life changed since you took this role?", "What's the one thing you hope the audience takes away?", "Critics are already talking. Do you read the reviews?", "What was the funniest thing that happened behind the scenes?", "Did you and your co-stars get along as well as it looks?", "Who are you wearing tonight?", "Who did you bring as your date?", "Is there a sequel in the works? Any hints?", "What's next for you after this?", "How long did the shoot take, and did it break you?", "Did you have to learn any new skills for the part?", "Tell us honestly: did you cry watching it?", "What's your favorite line from the script?", "Rumor has it the director was a nightmare. Care to comment?", "Was there ever a day you wanted to quit?", "What do you say to the people who said you couldn't pull this off?", "What was the audition like?", "If you could swap roles with anyone in the cast, who would it be?", "Do you ever get recognized in public now?", "There's talk of an award run. Are you thinking about that?", "How did you get into character each morning?", "What was the strangest request on set?", "Did the costume feel comfortable, or was it torture?", "A fan outside says they have seen your last film ten times. What do you say to them?", "What's your favorite memory from this shoot?", "How do you handle the pressure of a big opening weekend?", "Who inspired you to become an actor?", "Is the rivalry between you and your co-star real?", "What does your pre-premiere routine look like?", "How are you feeling right now, honestly?", "What was it like watching yourself on the big screen?", "Did you improvise any of your lines?", "What do you want to say to the crew who made this possible?", "Any advice for young actors starting out?", "Are you nervous about tonight?", "Which scene should the audience watch for?", "Was it hard to leave the character behind?", "Everyone wants to know: what's with the rumors about you and your co-star?", "How do you stay grounded with all this attention?", "What was the weirdest fan encounter you've had this week?", "Did you pull any pranks on set?", "What was the food like on location?", "Do you think this will do well at the box office?"], "qAward": ["Who are you wearing tonight?", "Are you nervous about the envelope?", "Do you have a speech ready, or will you wing it?", "Who's your date for the evening?", "Who do you think should win tonight?", "Did you ever imagine you'd be nominated?", "What does an award like this mean to you?", "Who would you thank first if you won?", "Is there a rival in your category you're worried about?", "How did you spend the day getting ready?", "Any good luck charms with you tonight?", "Does it feel different from last time you were here?", "What's the best part of attending an awards show?", "Is there anyone in the room you are dying to meet?", "What would you say to the people who voted for you?", "Do you have a plan if you lose?", "What's your prediction for the big prize of the night?", "Which nominee in your category do you admire most?", "Did you have to fight for your outfit tonight?", "What do your family think about tonight?", "A lot of people are talking about the snubs this year. Any thoughts?", "Do you think awards matter, honestly?", "What would you tell your younger self watching tonight?", "Who is the most surprising person you've met on the carpet?", "If you win, where does the trophy go?", "Is it true you rehearsed your reaction face?", "Will you be staying for the afterparty?", "How are you holding up with all the cameras?", "What do you think the host will say tonight?", "What was your favorite film or show of the year, besides your own?", "Do you have a message for the fans who voted?", "Is there anything you want to get off your chest tonight?"], "ansLabels": [["Answer humbly", "Crack a joke", "Hype the project", "Stir up some gossip"], ["Be gracious", "Make a quip", "Sell the project", "Spill some tea"], ["Keep it sincere", "Go for the laugh", "Plug the project", "Drop a juicy rumor"], ["Stay humble", "Tease the reporter", "Hype it up", "Dish the dirt"], ["Speak from the heart", "Deflect with humor", "Talk up the project", "Fan the rumors"]], "ansHumble": ["You answered humbly and sincerely. People called you refreshing.", "You thanked the reporter and kept it genuine. The clip was shared as a model of grace.", "You gave an honest, quiet answer. A few people got a little teary watching it.", "Your modest answer made the whole line of reporters smile. Fans loved it."], "ansJokeOk": ["You cracked a joke and the whole line laughed.", "Your quip had the reporters in stitches. It was quoted in every recap.", "You teased the reporter back and the crowd roared. Great energy.", "The joke landed and a clip of it was posted a thousand times by morning."], "ansJokeBad": ["Your joke fell flat and drew criticism.", "The joke went too far. A few outlets called it tone-deaf.", "You tried a quip and got silence. Someone filmed it.", "The reporter did not laugh. The clip was not kind."], "ansHype": ["You hyped the project. The studio was thrilled.", "You sold the project hard and ticket sales ticked up. The studio sent flowers.", "You called it the best thing you've ever done. Marketing used the clip in an ad.", "You rattled off every reason to see it. The studio's publicist was beaming."], "ansGossipOk": ["Your gossip became a viral sensation.", "You dropped a hint about a feud and the internet melted down.", "The rumor you dropped was all anyone could talk about by morning."], "ansGossipBad": ["Your gossip caused a public backlash.", "The rumor turned out to hurt someone and your name took the blame.", "You said too much. Your agent was furious and the clip spread fast."], "arriveAward": ["The {nm} red carpet is packed with stars.", "The {nm} begins in an hour and the carpet is a river of gowns and tuxedos.", "Photographers are shouting for every nominee at the {nm}. Your car door opens.", "Hosts, fans and flashbulbs: the {nm} carpet is chaos.", "A swell of applause greets each arrival at the {nm}. It's your turn.", "A stylist adjusts your collar one last time before the {nm}. The carpet awaits.", "The {nm} crowd is deafening tonight and the velvet ropes are bulging.", "Every nominee at the {nm} has to face the carpet. Cameras find you."], "speech": ["You won! The room rises and the orchestra waits. Set the tone of your speech.", "They said your name. The room is on its feet and a trophy is being placed in your hands. How do you want your speech to feel?", "The envelope opens and you hear your name. Applause crashes over you. What kind of speech will you give?", "You won! A hush falls as you step up to the microphone. What tone are you going for?", "Your name echoes through the hall and the cameras swing to you. You have about thirty seconds before the music starts. What is your speech like?", "The trophy is heavy in your hands. The crowd is waiting. Set the tone of your speech.", "The audience is cheering and someone is crying in the front row. You take the stage. How do you shape your speech?", "You won! The host hands you the statue and steps aside. What kind of speech will this be?"]};
// "the {t} premiere" already has its article: The Last Dinner reads "the Last Dinner premiere".
const cfill=(t,o)=>t.replace(/\b(the )\{(\w+)\}/gi,(m,the,k)=>o[k]==null?m:the+String(o[k]).replace(/^(The|An?) /,"")).replace(/\{(\w+)\}/g,(m,k)=>o[k]??m);
// Half of releases get a red carpet, the other half a press tour.
function releasePrompt(s,tv,annual){if(!annual)premierePrompt(s,tv);else if(ch(.5)||!premierePrompt(s,tv))pressTourPrompt(s,tv)}
function premierePrompt(s,tv){
 const c=C(),a=c.actor;if(yrCount("premiere")||c.prison||c.fugitive||c.retired)return false;
 if(!(MAIN_ROLES.includes(s.role)||fame()>=40)||(tv&&!(s.season===1||s.role==="Lead")))return false;
 yrBump("premiere");
 queueP({kind:"carpet",step:1,mode:"premiere",cat:"Premiere",title:tv?(s.season>1?"Season Premiere":"Series Premiere"):"Film Premiere",tone:"yes",ctx:{t:s.title,tv,part:s.part,auto:1,...releaseRef(s)},
  text:carpetText(cfill(pick(CARPET.arrive),{t:s.title}),CARPET.q),rows:[[tv?"Series":"Film",s.title],["Your role",cap(cleanPart(s.part))+" ("+s.role+")"]],
  choices:opts(...pick(CARPET.ansLabels))});return true}
// One prompt per event: the arrival look is rolled automatically, the player answers the reporter.
const carpetText=(intro,qs)=>`${intro} ${pick(["A reporter holds out a microphone","A host leans in with a microphone","A camera crew blocks your path","An entertainment reporter catches your eye","A radio host shouts your name"])}: "${pick(qs)}" What do you say?`;
// The finished project is no longer the active one, so a release prompt remembers which credit and cast it belongs to.
const releaseRef=s=>({age:C().age,season:s.season||0,cast:(s.cast||[]).map(m=>m.id).filter(Boolean)});
const releaseCredit=x=>C().actor?.credits.find(k=>k.title===x.t&&k.age===x.age&&(k.season||0)===(x.season||0));
function creditPop(x,d){const a=C().actor,cr=releaseCredit(x);if(!cr)return 0;const tv=!!cr.season,k=tv?"retention":"pop",old=cr[k]||0;cr[k]=clamp(old+d);delete cr.audience;cr.audience=creditAudience(cr);if(tv){delete cr.viewers;cr.viewers=creditViewers(cr);if(a.show?.title===x.t)a.show.pop=cr.retention}return cr[k]-old}
const castCloser=(x,n)=>{for(const id of x?.cast||[]){const q=person(id);if(q)q.close=clamp(q.close+n)}};
function carpetArrival(p){const before=fame();let m,d=3;const u=rnd();
 if(u<.4){d=2;buzz(3);repAdd(1);m=pick(CARPET.wave)}
 else if(u<.7){if(ch(.6)){d=4;buzz(7);m=pick(CARPET.fashionHit)}else{d=-3;repAdd(-2);m=pick(CARPET.fashionMiss)}}
 else{buzz(4);castCloser(p.ctx,3);m=pick(CARPET.cast)}
 publicFameChange(d,before);write(m)}
function resolveCarpet(p,i){
 const c=C(),a=c.actor,x=p.ctx;if(p.step===1&&x?.auto)carpetArrival(p);const before=fame();
 if(p.step===0){let m,d=3;
  if(i===3){d=-1;repAdd(-1);m="You skipped the carpet. Reporters noticed the empty spot.";write(m)}
  else if(i===0){d=2;buzz(3);repAdd(1);m=pick(CARPET.wave)}
  else if(i===1){if(ch(.6)){d=4;buzz(7);m=pick(CARPET.fashionHit)}else{d=-3;repAdd(-2);m=pick(CARPET.fashionMiss)}}
  else{buzz(4);castCloser(x,3);m=pick(CARPET.cast)}
  publicFameChange(d,before);if(i!==3)write(m);
  if(i===3)return;
  S.pending={kind:"carpet",step:1,mode:p.mode,cat:p.cat,title:"Red Carpet Interview",tone:"yes",ctx:x,text:`${pick(["A reporter holds out a microphone","A host leans in with a microphone","A camera crew blocks your path","An entertainment reporter catches your eye","A radio host shouts your name"])}: "${pick(p.mode==="awards"?CARPET.qAward:CARPET.q)}" What do you say?`,choices:opts(...pick(CARPET.ansLabels))};return}
 const r=i===0?[pick(CARPET.ansHumble),1,2,0,2]:i===1?(ch(.7)?[pick(CARPET.ansJokeOk),4,1,0,4]:[pick(CARPET.ansJokeBad),0,-2,0,-3]):i===2?[pick(CARPET.ansHype),3,1,1,3]:(ch(.5)?[pick(CARPET.ansGossipOk),8,-4,0,5]:[pick(CARPET.ansGossipBad),0,-4,0,-8]);
 buzz(r[1]);repAdd(r[2]);if(r[3])creditPop(x,4);
 publicFameChange(r[4],before);write(r[0]);
 if(p.mode==="awards")return awardResolve(p,true);
 S.verdict={kicker:"Premiere",title:r[4]>0?"A night to remember":"Public backlash",tone:r[4]>0?"yes":"no",art:"red_carpet"}}
// ---- Awards ----
const AWARD_NAME={film:"Golden Lantern Awards",tv:"Prime Beacon Awards"};
// The season in the order it happens: [name, films, shows, what it judges, how picky it is]. The last one is the big night, and winning early makes you the favorite.
const AWARD_BODIES=[["Harbor Lights Festival",1,0,"festival",10],["Critics' Table Awards",1,1,"critics",2],["Compass Awards",1,1,"both",0],["Crowd Choice Awards",1,1,"crowd",4],["Royal Crest Awards",1,0,"both",5]];
const awardMain=tv=>AWARD_NAME[tv?"tv":"film"];
const awardRank=nm=>{const i=AWARD_BODIES.findIndex(b=>b[0]===nm);return i<0?9:i};
/** Which prizes each body gives out. */
const awardGives=(nm,cat,kind)=>nm==="Harbor Lights Festival"?["mine","show"].includes(kind)&&/Picture|Director|Actor|Actress/.test(cat):nm==="Crowd Choice Awards"?kind==="show"||/Best Act/.test(cat):true;
const actCat=(lead,g,tv)=>(lead?"Best ":"Best Supporting ")+(g==="female"?"Actress":"Actor")+(tv?" in a Series":"");
const seriesCat=(genre,limited)=>limited?"Best Limited Series":["Comedy","Family"].includes(genre)?"Best Comedy Series":"Best Drama Series";
/** Every body that nominates a release you directed. One lucky or unlucky year carries across all of them. */
function awardBodies(tv,cat,kind,score,k){const L=[],mood=ri(0,99),main=dirNomOdds(score);if(mood<main)L.push({nm:awardMain(tv),odds:score,minor:0});
 for(const[nm,film,show,by,picky]of AWARD_BODIES){if(!(tv?show:film)||!awardGives(nm,cat,kind))continue;const s=Math.round(by==="critics"||by==="festival"?score*.6+k.q*.4:by==="crowd"?score*.3+k.pop*.7:score)-picky;if(mood+ri(-14,14)<dirNomOdds(s))L.push({nm,odds:s,minor:1})}return L}
// Competitive nominations and wins, with diminishing returns for repeated career wins.
// Cast and crew chemistry (including directors and producers), team rehearsals and individual preparation.
// Reception and acting performance scale the bonus; do not invent a separate co-star performance stat.
function awardTeamwork(s,crit,aud){
 const bond=Math.max(0,(castBond(s)-50)/50),rehearsals=Math.min(6,Math.max(0,s.teamRehearsals||0))/6,prep=Math.min(4,Math.max(0,s.awardPrep||0))/4;
 return Math.min(1,(.4*bond+.4*rehearsals+.2*prep)*Math.min(clamp(s.perf),(clamp(crit)+clamp(aud))/2)/100)}
function awardNominationChance(kind,perf,crit,aud,rep,publicFame=0,teamwork=0){
 const odds=kind==="mine"?.4*(10+(perf-68)*.9+(crit-75)*.35+(aud-65)*.18+rep*.03+clamp(publicFame)*.08+8*Math.max(0,Math.min(1,teamwork))):kind==="show"?8+(crit-75)*.85+(aud-65)*.45:6+(crit-75)*.2+(aud-65)*.1;
 return Math.max(0,Math.min(kind==="mine"?36:kind==="show"?35:10,odds))/100}
function awardBaseOdds(kind,perf,crit,aud,rep,publicFame=0,teamwork=0){
 const odds=kind==="mine"?7+(perf-68)*.55+(crit-75)*.28+rep*.035+clamp(publicFame)*.04+5*Math.max(0,Math.min(1,teamwork)):kind==="show"?8+(crit-75)*.65+(aud-65)*.3:12;
 return Math.max(1,Math.min(kind==="co"?15:kind==="mine"?44:35,Math.round(odds)))}
function awardWinChance(base,kind,priorWins,attend){
 const odds=Math.max(0,Math.min(kind==="co"?15:kind==="mine"?44:35,base))+(attend&&kind==="mine"?3:0);
 const taper=kind==="co"?1:Math.max(.25,Math.pow(.85,Math.max(0,priorWins-2)));
 return odds*taper/100}
function awardCheck(s,tv,credit){
 const c=C(),a=c.actor,crit=credit.critical||0,aud=creditAudience(credit)||0,rep=actRep(a),publicFame=fame();
 if(crit<75||aud<65||c.prison||c.fugitive||c.retired)return;
 const teamwork=awardTeamwork(s,crit,aud),nominate=kind=>ch(awardNominationChance(kind,s.perf,crit,aud,rep,publicFame,teamwork)),odds=kind=>awardBaseOdds(kind,s.perf,crit,aud,rep,publicFame,teamwork),noms=[];
 if(nominate("show"))noms.push({cat:tv?seriesCat(s.genre):"Best Picture",kind:"show",odds:odds("show")});
 const mine=MAIN_ROLES.includes(s.role)&&s.perf>=75&&crit>=75;
 const lead=["Lead","Regular"].includes(s.role),cat=actCat(lead,c.g,tv);
 if(mine&&nominate("mine"))noms.push({cat,kind:"mine",odds:odds("mine")});
 const co=ensureCast(s).filter(m=>MAIN_ROLES.includes(m.role)&&m.name&&m.role!==s.role&&person(m.id)?.alive).slice(0,2);
 for(const m of co)if(nominate("co"))noms.push({cat:actCat(m.role==="Lead"||m.role==="Regular",person(m.id)?.g,tv),kind:"co",who:m.name,id:m.id,odds:odds("co")});
 // Everything waits for the one ceremony of the year.
 awardAdd(a,noms,s.title,tv,releaseRef(s))}
/** The smaller ceremonies mostly agree with the big one. Few actors are noticed by them alone. */
function awardAdd(a,noms,t,tv,ref){const L=a.noms||(a.noms=[]);for(const n of noms){L.push({...n,t,tv:!!tv,ref});if(n.kind==="co")continue;for(const[nm,film,show]of AWARD_BODIES)if((tv?show:film)&&awardGives(nm,n.cat,n.kind)&&ch(.5))L.push({...n,t,tv:!!tv,ref,nm,minor:1,odds:n.odds})}}
/** The actor you keep losing parts and prizes to. A new one comes along after 30 years. */
function awardRival(a){if(!a.rival||C().age-a.rival.since>30)a.rival={name:pick(ACTOR_FIRST)+" "+pick(ACTOR_LAST),w:0,l:0,since:C().age};return a.rival}
/** One awards season a year for everything you acted in or directed: one card with every nomination, then one card with every result. Nothing is won or lost out of sight. */
function awardSeason(){
 const c=C(),a=c.actor,d=c.dir,act=a?.noms||[],dir=d?.noms||[],worst=d?.worst,all=[...act,...dir];if(a)delete a.noms;if(d){delete d.noms;delete d.worst}if(c.prison||c.fugitive||c.retired)return;
 // A co-star's nomination alone isn't your season.
 if(!act.some(n=>n.kind!=="co")&&!dir.length){if(worst)queueP({kind:"dirp",ctx:{id:"worst",t:worst},cat:"Awards season",title:"The Burnt Popcorns",tone:"ask",text:"Every winter, the Burnt Popcorns honor the worst of the year. "+worst+" is up for Worst Film, and you're up for Worst Director.",choices:opts("Go and face them","Stay home")});return}
 const mine=act.filter(n=>n.kind==="mine"),led=dir.filter(n=>n.kind!=="co"),shows=act.filter(n=>n.kind==="show"),co=all.filter(n=>n.kind==="co");
 // If you also starred in your own film, its Best Picture isn't listed twice.
 const noms=[...mine,...led,...shows.filter(n=>!led.some(x=>x.t===n.t&&x.kind==="show")),...co].map(n=>({...n,nm:n.nm||awardMain(n.tv)})).sort((x,y)=>(x.minor||0)-(y.minor||0)),top=noms[0];
 if(worst)noms.push({cat:"Worst Director",kind:"worst",t:worst,nm:"Burnt Popcorns",minor:1,side:"dir",odds:55});
 const nights=[...new Set(noms.map(n=>n.nm))],nm=top.nm,r=dir.length&&!mine.length?dirRival(d):awardRival(a),met=r.w+r.l,yours=noms.some(n=>n.kind==="mine"),fee=px(dir.length?60000:0);
 queueP({kind:"award",step:0,cat:"Awards season",title:yours?"Nominated!":"Your "+(top.tv?"show":"film")+" is nominated!",tone:"yes",ctx:{t:top.t,nm,noms,rival:r.name,fee,...(top.ref||{})},
  text:`${noms.length>1?noms.length+" nominations":"One nomination"} ${nights.length>1?"across "+nights.length+" ceremonies this season":"at the "+nm}. ${met?`Your old rival, ${r.name}, is up too. Between you, it's ${r.l} to ${r.w}.`:`${r.name} is up too, and the press is already calling you rivals.`}`,rows:awardRows(noms),choices:opts("Attend the ceremon"+(nights.length>1?"ies":"y"),"Watch from home","Take a shot at "+r.name.split(" ")[0],...(dir.length?[["Campaign first ("+moneyShort(fee)+")",c.money>=fee]]:[]))})}
function dirRival(d){if(!d.rival||C().age-d.rival.since>25)d.rival={name:pick(ACTOR_FIRST)+" "+pick(ACTOR_LAST),w:0,l:0,since:C().age};return d.rival}
const awardWho=n=>n.kind==="mine"?"You, "+n.t:n.kind==="co"?n.who:n.t;
/** A short list names every prize. A long one gets a line per ceremony, in the order they happen. */
const awardShort=L=>L.length<=4&&new Set(L.map(n=>n.nm)).size===1;
const awardRows=noms=>awardShort(noms)?noms.map(n=>[n.cat,awardWho(n)]):awardNights(noms).map(([nm,L])=>[nm.replace(/ Awards$/,""),awardList(L)]);
const awardNights=noms=>[...new Set(noms.map(n=>n.nm))].sort((x,y)=>awardRank(x)-awardRank(y)).map(nm=>[nm,noms.filter(n=>n.nm===nm)]);
const awardList=L=>{const u=[...new Set(L.map(n=>n.cat.replace(/^Best /,"").replace(/ in a Series$/,"")))];return u.length>2?u[0]+" and "+(u.length-1)+" more":u.join(", ")};
function awardResolve(p,attend,shot,camp){
 const c=C(),a=c.actor,d=c.dir,x=p.ctx,lines=[],res=[],hot={};if(a)a.awards=a.awards||[];let wins=0,myWin="",toRival=false;const priorWins=(a?.awards||[]).filter(w=>w.won&&!w.minor).length,rv=x.noms.some(n=>n.side!=="dir")||!d?.rival?a?.rival:d.rival;
 if(camp)c.money-=x.fee||0;
 // The nights run in order, and winning early makes you the favorite later.
 for(const n of awardNights(x.noms.map(n=>({...n,nm:n.nm||x.nm}))).flatMap(y=>y[1])){const t=n.t||x.t,nm=n.nm,minor=n.minor?1:0,dir=n.side==="dir"&&d,key=n.cat+t;
  if(n.kind==="worst"){const win=ch(.55);d.awards.push({title:t,cat:n.cat,age:c.age,won:false,worst:win,minor:1,kind:"worst",nm});res.push({...n,t,win});lines.push((win?"WON":"Lost")+": "+n.cat+" (you)");continue}
  const edge=n.kind==="co"?0:Math.min(8,(hot[key]||0)*3)+(camp?5:0),prior=dir?d.awards.filter(w=>w.won&&!w.minor&&w.kind===n.kind).length:priorWins,win=ch(dir?Math.min(.5,(dirWinOdds(n.odds,prior)+edge+(attend&&n.kind==="mine"?3:0))/100):awardWinChance(n.odds,n.kind,priorWins,attend)+edge/100);if(win){wins++;hot[key]=(hot[key]||0)+1}let who=n.kind==="show"||dir&&["write","tech"].includes(n.kind)?t:n.kind==="mine"?"you":n.who;
  if(dir){dirAwardWon({...n,t,nm},win);if(n.kind==="mine"&&!minor){if(win)myWin=myWin||n.cat;else if(rv&&!toRival&&ch(.5)){toRival=true;rv.w++;who+=", to "+rv.name}}}
  else if(n.kind==="mine"){a.awards.push({title:t,cat:n.cat,age:c.age,won:win,mine:true,nm,...(minor?{minor}:{})});repAdd(minor?win?1:0:win?6:2);a.renown=Math.min(100,a.renown+renownGain(a,minor?win?1:0:win?5:2));if(win&&!minor){myWin=n.cat;buzz(8);if(rv)rv.l++}else if(!win&&!minor&&rv&&!toRival&&ch(.6)){toRival=true;rv.w++;who+=", to "+rv.name}}
  else if(n.kind==="show"){a.awards.push({title:t,cat:n.cat,age:c.age,won:win,mine:false,nm,...(minor?{minor}:{})});if(win&&!minor){repAdd(2);buzz(4)}}
  if(!dir){const cr=a.credits.find(k=>k.title===t&&k.age===c.age);if(cr){cr.noms=(cr.noms||0)+1;cr.wins=(cr.wins||0)+(win?1:0)}}
  res.push({...n,t,win});lines.push((win?"WON":"Lost")+": "+n.cat+" ("+who+")")}
 const short=awardShort(res),big=res.filter(n=>n.win&&!n.minor),n1=res.filter(n=>n.kind!=="worst").length;
 write(short?`The ${x.nm}: ${x.noms.length} nomination${x.noms.length>1?"s":""}, ${wins} win${wins===1?"":"s"}. `+lines.join(". ")+".":`Awards season: ${n1} nominations, ${wins} win${wins===1?"":"s"}.`+(big.length?` The ${big[0].nm} went well: ${big.slice(0,3).map(n=>n.cat+(n.kind==="co"?" for "+n.who:"")).join(", ")}.`:"")+(toRival?" "+rv.name+" beat you to the big one.":""));
 if(attend)for(const id of new Set(res.filter(n=>n.side==="dir"&&n.id).map(n=>n.id)))if(person(id))closer(id,4);
 if(res.some(n=>n.side==="dir"))add("mood",myWin?8:wins?4:-2);
 if(shot)add("mood",myWin?6:-8);if(shot&&!myWin)write(toRival?rv.name+" thanked you by name from the stage.":"Your remark about "+x.rival+" aged badly.");
 const rows=short?lines.map(l=>[l.split(": ")[0],l.slice(l.indexOf(": ")+2)]):awardNights(res).map(([nm,L])=>{const w=L.filter(n=>n.win);return[nm.replace(/ Awards$/,""),w.length?"WON "+awardList(w):"No wins"]});
 S.verdict={kicker:"Awards",title:wins?"And the winner is...":toRival?"Your rival won":"Not this time",tone:wins?"yes":"no",art:"award_trophy",rows};
 // A speech is a treat, not a chore: never two years running.
 if(myWin&&attend&&!(c.spoke!=null&&c.age-c.spoke<3)){c.spoke=c.age;S.verdict=null;S.pending={kind:"award",step:2,cat:"Awards",title:"Acceptance Speech",tone:"yes",ctx:x,text:pick(CARPET.speech),rows,choices:opts("Thank everyone","Dedicate it to someone you love","Make a political statement","Crack a joke")}}}
function resolveAward(p,i){
 if(p.step===0){if(i===2){publicFameChange(4);repAdd(-4);if(!C().actor&&C().dir)dirRep(C().dir,-4)}awardResolve(p,i!==1,i===2,i===3);return}
 const before=fame(),[g,l,sm]=p.sl||[50,50,50],lenAdj=l>=80?-3:l<=15?-2:l>=30&&l<=70?2:0;
 let rp=Math.round((g-50)/20-Math.max(0,sm-50)/12)+lenAdj,b=3+Math.round(sm/25)+(g>=70?1:0)+(l>=80||l<=15?-1:0);
 const viral=sm>=70&&ch(.5);if(viral){rp-=3;b+=3}
 const gw=g>=70?"thanked everyone from your agent to the caterers":g<=30?"barely thanked anyone":"thanked the people who mattered",lw=l>=80?"rambled until the orchestra played you off":l<=15?"kept it to a single sentence":l>=30&&l<=70?"kept it a perfect length":l>70?"ran a little long":"kept it brief",sw=sm>=70?"swaggered and reminded the room you deserved it":sm<=25?"stayed modest":"sounded confident";
 buzz(Math.max(1,b));repAdd(rp);if(!C().actor&&C().dir)dirRep(C().dir,rp);publicFameChange(rp<0?-Math.min(10,2-rp):Math.min(6,rp+1),before);write(`You ${gw}, ${lw} and ${sw}.${viral?" Clips of your speech went viral, and not everyone loved it.":rp>=2?" The room loved it.":rp<=-2?" It landed badly.":""}`);
 S.verdict={kicker:"Awards",title:rp>=0?"Standing ovation":"Mixed reviews",tone:rp>=0?"yes":"no",art:"award_trophy",meters:[["Gratitude",g,"intensity"],["Length",l,"intensity"],["Smugness",sm,"intensity"]]}}
// ---- Scandals ----
const SCANDALS=[["A Tabloid Photo","A photographer caught you leaving a club at 3 a.m., the night before a shoot."],["Difficult on Set","A trade paper reports you showed up hours late and clashed with the director."],["Leaked Message","A private message you wrote about a co-star leaked online."],["Public Meltdown","A video of you shouting at a fan outside a restaurant went viral."],["Contract Dispute","Word is you walked off a set over a contract fight. Studios are whispering."]];
function scandalCheck(){
 const c=C(),a=c.actor;if(!a||c.age<18||c.prison||c.fugitive||c.retired||!(activeProduction()||a.credits.some(x=>x.role!=="Extra"&&c.age-x.age<=5)||fame()>=40&&speakingCredits(a)))return;
 if(!ch(.03+(a.professional<15?.04:0)+(fame()>=40?.02:0)))return;
 const sc=pick(SCANDALS),cost=px(25000);
 queueP({kind:"scandal",cat:"Scandal",title:sc[0],tone:"no",ctx:{cost},text:sc[1]+" The studios are watching how you react.",meters:[["Industry standing",actRep(a)],["Fame",fame()]],
  choices:opts("Apologize publicly","Deny everything","Lay low",["Hire a PR firm ("+money(cost)+")",c.money>=cost])})}
function resolveScandal(p,i){
 const c=C(),a=c.actor,before=fame();let d=2;
 if(i===0){d=-2;repAdd(-3);write((p.auto?"An apology went out in your name.":"You apologized publicly.")+" The story faded quickly.")}
 else if(i===1){if(ch(.5)){d=1;repAdd(-1);write("You denied it, and it blew over.")}else{d=-16;repAdd(-14);actorFans(-20000);write("You denied it, then proof surfaced. The backlash was brutal.")}}
 else if(i===2){if(ch(.5)){d=-1;repAdd(-1);write("You laid low, and the story ran out of air within a week.")}else{d=-8;repAdd(-8);write("You laid low and let the story run. It hurt your name.")}}
 else{d=3;c.money-=p.ctx.cost;repAdd(-1);write("The PR firm spun the story. Barely a ripple.")}
 publicFameChange(d<0?Math.min(0,d+teamBonus(a,"publicist")):d,before);endorsementScandal(a,d);if(d<=-7)bizFallout(-10,-8,"The scandal around you spilled over to ");S.verdict={kicker:"Scandal",title:"The dust settles",tone:d>0?"yes":"no",art:"paparazzi",rows:[["Industry standing",actRep(a)+" ("+repWord(actRep(a))+")"]]}}
// ---- Franchises: sequels, spin-offs, reboots ----
function franchiseCheck(credit,s,tv){
 const c=C(),a=c.actor;a.fr=a.fr||[];const hit=tv?(credit.retention>=85&&credit.impact>=80):(credit.box>=credit.budget*2.5&&credit.pop>=78&&credit.critical>=60);
 if(tv){credit.hit=hit;credit.lin=s.lin||{root:s.title,n:1,ln:uid()};s.lin=credit.lin;return}
 if(!hit)return;credit.hit=true;const root=s.lin?.root||s.title,n=(s.lin?.n||1)+1,ln=s.lin?.ln||uid();credit.lin={root,n:n-1,ln};
 const cast=(s.cast||[]).filter(m=>m.id&&person(m.id)?.alive).map(m=>({role:m.role,id:m.id,name:m.name})),base={tv,voice:!!s.voice,fmt:s.fmt,genre:s.genre,studio:s.studio,score:85,script:60+ri(0,30),exp:c.age,cast,ln,root,rate:comebackRate(s.rate*1.35,s.role,tv),budget:Math.round((s.budget||px(ri(40,120)*1e6))*1.5),eps:tv?pick([8,10,12]):1};
 if(a.fr.length<2&&(!tv?ch(.5):ch(.35))){if(n<=5)a.fr.push({...base,id:uid(),kind:"sequel",n,title:tv?root+" (New Chapter)":root+" "+n,part:s.part,role:s.role});}
 if(s.role==="Supporting"||s.role==="Recurring"){if(a.fr.length<2&&ch(.2))a.fr.push({...base,id:uid(),kind:"spinoff",n:1,title:root+": "+cap(cleanPart(s.part)),part:s.part,role:tv?"Regular":"Lead",rate:comebackRate(s.rate*1.8,"Lead",tv)})}
 const f=a.fr.filter(x=>x.ln===ln&&x.exp===c.age);if(f.length)tell("act","Studio buzz: "+f.map(x=>x.title).join(" and ")+" "+(f.length>1?"are":"is")+" in development, and they want you back. The part goes to someone else if you don't sign this year.",{h:"They want you back",p:55,tone:"yes",offer:1})}
// Studios bringing you back pay close to what you are worth today, not what you earned years ago.
function comebackRate(old,role,tv){const tier=["Lead","Regular"].includes(role)?3:2,now=px([0,1200,5000,16000][tier])*10*actorRatePercent()/100*(tv?.06:.9);return Math.round(Math.min(Math.max(old,.8*now),1.5*now))}
// TV follow-ups are an annual industry opportunity, not a reward rolled after every season.
const tvRoot=x=>(x.lin?.root||x.root||x.title).toLowerCase().trim();
function validTVOffers(a,age){
 const seen=new Set(),played=new Set(a.credits.map(x=>x.title.toLowerCase()));
 return (a.fr||[]).filter(f=>{if(!f.tv)return true;const k=tvRoot(f),last=Math.max(-100,...a.credits.filter(x=>x.season&&tvRoot(x)===k).map(x=>x.age));
  if(age>f.exp||f.exp-last<5||played.has(f.title.toLowerCase())||seen.has(k)||(a.show&&tvRoot(a.show)===k))return false;seen.add(k);return true})
}
function tvFranchiseCheck(){
 const c=C(),a=c.actor;if(!a)return;
 a.tvFrAge??={};a.tvFrTitles??=[];
 for(const f of a.fr||[])if(f.tv){const k=tvRoot(f);a.tvFrAge[k]=Math.max(a.tvFrAge[k]??-100,f.exp);if(!a.tvFrTitles.includes(f.title))a.tvFrTitles.push(f.title)}
 a.fr=validTVOffers(a,c.age);
 if(actorAway()||activeProduction()||a.fr.some(f=>f.tv)||a.tvFrRoll===c.age)return;
 a.tvFrRoll=c.age;
 const groups=new Map();for(const x of a.credits)if(x.season){const k=tvRoot(x),g=groups.get(k);if(!g)groups.set(k,{last:x,hit:x.hit||x.retention>=85&&x.impact>=80});else{if(x.age>g.last.age)g.last=x;g.hit||=x.hit||x.retention>=85&&x.impact>=80}}
 const eligible=[...groups.entries()].filter(([k,g])=>g.hit&&c.age-g.last.age>=5&&c.age-(a.tvFrAge[k]??-100)>=5&&(!a.show||tvRoot(a.show)!==k));
 if(!eligible.length||!ch(.10))return;
 const [k,g]=pick(eligible),x=g.last,root=x.lin?.root||x.title,kind=c.age-x.age>=12&&ch(.35)?"reboot":(x.role==="Recurring"||x.role==="Supporting")&&ch(.25)?"spinoff":"sequel";
 const base=kind==="reboot"?root+" (Reboot)":kind==="spinoff"?root+": "+cap(cleanPart(x.part||"the next generation")):root+" (New Chapter)";
 const used=new Set([...a.credits.map(x=>x.title),...a.tvFrTitles,...a.fr.map(f=>f.title)].map(t=>t.toLowerCase()));let title=base,n=2;while(used.has(title.toLowerCase()))title=base+" "+n++;
 a.tvFrTitles.push(title);a.tvFrAge[k]=c.age;
 a.fr.push({id:uid(),kind,n:(x.lin?.n||1)+1,tv:true,title,genre:x.genre||"Drama",studio:x.studio||pick(CASTING.studios),score:85,script:60+ri(0,30),exp:c.age,cast:[],ln:x.lin?.ln||uid(),root,rate:comebackRate((x.rate||x.net||50000)*(kind==="spinoff"?1.8:1.35),kind==="spinoff"?"Regular":x.role,true),budget:px(ri(40,120)*1500000),eps:pick([8,10,12]),part:x.part||"a returning veteran",role:kind==="spinoff"?"Regular":x.role});
 write("Studio buzz: "+title+" is in development, and they want you back. The part goes to someone else if you don't sign this year.");rebootPrompt(a.fr[a.fr.length-1])
}
// A studio approaches a free actor, shown like a casting offer: studio, role, pay and commission, with Accept / Review / Decline.
const actorAway=()=>{const c=C();return!!(c.prison||c.fugitive||c.retired||blackballed())};
/** Why this offer can't be signed right now, or "" if it can. */
const offerBlock=(f,a=C().actor)=>f.tv?a.film?.exclusive?"Your film contract is exclusive":universeExclusive(a,true)?"Your franchise contract is exclusive":"":a.show?.exclusive?"Your show's contract is exclusive":universeExclusive(a)?"Your franchise contract is exclusive":"";
function rebootPrompt(f){
 if(!f||actorAway()||f.notified||S.pending&&S.pending.kind==="reboot"||(S.pq||[]).some(p=>p.kind==="reboot"))return;f.notified=true;const c=C(),a=c.actor,cut=CASTING.agent[a.agent]?.[2]||0,gross=f.tv?f.rate*f.eps:f.rate,fee=Math.round(gross*cut/100),block=offerBlock(f),what=f.kind==="reboot"?"rebooting":f.kind==="spinoff"?"developing a spin-off of":"making a new chapter of";
 queueP({kind:"reboot",cat:"Acting",title:f.title,tone:"yes",ctx:{id:f.id},text:f.studio+" is "+what+" "+f.root+", a project you were part of, and they want you back as "+cap(cleanPart(f.part))+". "+(block?block+", so you can't sign yet. The offer stays on your casting board this year.":"Here are the terms."),
  rows:[["Studio",f.studio],["Role",cap(cleanPart(f.part))+" ("+f.role+")"],[f.tv?"Per episode":"Guaranteed fee",money(f.rate)],...(f.tv?[["Episodes",f.eps]]:[["Box office share","Ask at contract"]]),["Agent ("+cut+"%)",money(fee)],["You keep",money(gross-fee)]],meters:[["Script quality",f.script]],
  choices:opts(["Accept the role",!block],"Review the contract","Decline")})}
function resolveReboot(p,i){
 const c=C(),a=c.actor,f=(a.fr||[]).find(x=>x.id===p.ctx.id);if(!f)return;
 if(i===2){a.fr=a.fr.filter(x=>x!==f);write("You turned down "+f.title+".");return}
 if(i===1){tell("act",(p.auto?f.title+" is waiting":"You asked to see the contract for "+f.title+". It is")+" on your casting board this year.",{h:"They want you back",p:55,tone:"yes"});return}
 const key=(f.tv?"tv":f.voice?"voice":"film")+c.age+"-fr"+f.id;actorAction("view|"+key);const r=actorAction("take|"+key);if(r.ok===false)write("You couldn't sign on for "+f.title+" yet. "+r.m+" The offer stays on your casting board this year.");else write("You signed on for "+f.title+".")}
function rebootCheck(){
 const c=C(),a=c.actor;a.fr=a.fr||[];
 if(actorAway()||activeProduction()||(a.rbN||0)>=2||(a.rbAge!=null&&c.age-a.rbAge<15)||a.fr.length)return;
 for(const x of a.credits){if(x.hit&&!x.reb&&!x.season&&c.age-x.age>=12&&MAIN_ROLES.includes(x.role)&&ch(.04)){x.reb=1;a.rbN=(a.rbN||0)+1;a.rbAge=c.age;
  a.fr.push({id:uid(),kind:"reboot",n:1,tv:false,title:(x.lin?.root||x.title)+" (Reboot)",genre:x.genre,studio:x.studio||pick(CASTING.studios),score:88,script:70+ri(0,20),exp:c.age,cast:[],ln:x.lin?.ln||uid(),root:x.lin?.root||x.title,rate:comebackRate((x.rate||x.net||50000)*2,"Supporting",false),budget:px(ri(60,160)*1e6),eps:1,part:x.part||"a returning veteran",role:"Supporting"});
  write("A studio is rebooting "+(x.lin?.root||x.title)+" and wants you back as a veteran.");rebootPrompt(a.fr[a.fr.length-1]);break}}
}
function franchiseRows(kind){
 const a=C().actor,c=C();if(!a?.fr?.length||blackballed()||kind==="extra")return[];
 return validTVOffers(a,c.age).filter(f=>f.tv===(kind==="tv")&&!!f.voice===(kind==="voice")&&c.age<=f.exp).map(f=>({key:kind+c.age+"-fr"+f.id,voice:!!f.voice,fmt:f.fmt,title:f.title,genre:f.genre,job:f.part,icon:kind==="tv"?"📺":"🎬",role:f.role,tier:f.role==="Lead"||f.role==="Regular"?3:2,score:f.score,episodes:f.eps,rate:f.rate,script:f.script,season:1,part:cap(cleanPart(f.part)),
  rating:f.tv?"TV-14":"PG-13",director:pick(CASTING.directors),studio:f.studio,budget:f.budget,fr:f.id}))}
function seedCast(s,fr){
 const old=(fr.cast||[]).filter(m=>person(m.id)?.alive).map(m=>({role:m.role,id:m.id,name:m.name}));
 s.cast=[...old,{role:"Supporting",bond:ri(30,55)},{role:"Extra",bond:ri(30,55)}];s.lin={root:fr.root,n:fr.n,ln:fr.ln}}
// ---- Yearly acting tick: residuals, dues, pension, reputation drift, scandals, reboots, honors ----
// Rare parent-sponsored childhood career; ordinary casting resumes at 18.
function childActorActive(){return !!C().actor?.childActive&&C().age<18}
function parentSocial(){return !!C().actor?.childStarted&&C().age<16}
function childActorOffer(force=false){
 const c=C();if(!c.alive||c.prison||c.age<6||c.age>8||!parents().length||c.actor?.childOffered||S.pending||(!force&&!ch(.005)))return false;
 const a=c.actor??={skill:0,renown:0,credits:[],agent:null};a.childOffered=true;
 S.pending={kind:"childactor",id:"childactor",title:"A Shot at the Screen",cat:"Acting",text:"Your parents think you have a talent for performing. They want to arrange coaching, auditions and fan accounts for you. They'll keep 70% of your acting pay for managing your career.",choices:opts("Give acting a try","I'd rather not")};return true
}
function resolveChildActor(i){
 const c=C(),a=c.actor;if(!a||i!==0){write("You decided not to pursue acting as a child.");return}
 a.childActive=true;a.childStarted=true;a.familyPaid=Math.max(1,a.familyPaid||0);a.skill=clamp(a.skill+4);
 const s=soc();for(const pid of ["instagram","youtube"])if(!s.acc[pid])s.acc[pid]={f:ri(15,60),fake:0,posts:0,yp:0,ver:false,vreq:-1,sp:0,vir:0};
 socHandle();s.followers=socTotal();write("Your parents enrolled you in acting coaching and opened two supervised fan accounts. They will manage your social media until age 16.");
}
function childActorYear(){
 const c=C(),a=c.actor;if(!a?.childStarted)return;
 if(c.age===16)tell("act","Your parents handed over your social media accounts. You now manage your own following.",{h:"Your accounts, your call",p:52});
 if(c.age>=18){if(a.childActive){a.childActive=false;if(speakingCredits(a)>=3&&a.agent==null)a.agent=0;tell("act","Your childhood acting career is complete. Your credits, acting skill, recognition and fans carry over to professional auditions."+(a.agent!=null?" A starter talent agency agreed to represent you.":""),{h:"No longer a child star",p:60,tone:"yes"})}return}
 if(c.prison)return;
 if(!parents().length){if(a.childActive){a.childActive=false;tell("act","Without a parent to manage auditions, your childhood acting career has ended.",{h:"The auditions stop",p:60,tone:"no"})}return}
 let booked=false;
 if(a.childActive){
  const gain=ri(3,6);a.skill=clamp(a.skill+gain);
  booked=ch(Math.min(.85,.35+a.skill*.006));
  if(booked){
   const roles=["an educational short","a commercial","a guest role on a family series","a small role in a family film"],titles=["The Lantern Club","Puddle Jumpers","Maple Street Mysteries","A Pocketful of Stars","Paper Moon Picnic","The Backyard Detectives","The Little Harbor","Sunday at the Treehouse"];
   const type=ri(0,3),title=titles[(c.age+ri(0,titles.length-1))%titles.length],role=type<2?"Bit":"Supporting",gross=px(ri(400,1200)+a.skill*ri(20,80)+(c.age>=13?ri(500,3500):0)),net=Math.round(gross*.3),parentShare=gross-net,perf=clamp(a.skill+ri(-12,15));
   a.credits.push({title,role,age:c.age,net,perf,part:roles[type],child:true,parentShare,rate:gross});c.money+=net;
   a.renown=Math.max(a.renown,Math.min(40,a.renown+ri(1,4)));actorFans(ri(100,450)+a.renown*ri(8,25));
   tell("act","Your parents booked "+roles[type]+" (“"+title+"”). You earned "+money(gross)+"; your parents kept "+money(parentShare)+" and you received "+money(net)+".",{d:"+"+gain+" Acting skill",h:"You booked a part!",tone:"yes"});
   if(ch(.25)){c.ed.grades=clamp(c.ed.grades-ri(1,4));add("stress",ri(2,5));write("Balancing schoolwork with rehearsals was exhausting this year.")}
  }else write("Your parents took you to auditions, but you didn't book a role this year. You kept training.","+"+gain+" Acting skill");
 }
 if(parentSocial()){
  const s=soc();let grew=0;for(const pid of ["instagram","youtube"]){const x=s.acc[pid];if(!x)continue;const n=ri(25,150)+(booked?ri(100,500):0),posts=ri(2,4);x.f+=n;grew+=n;x.posts+=posts;x.yp+=posts;s.posts+=posts}
  s.followers=socTotal();write("Your parents shared supervised career updates and gained "+grew+" followers for your fan accounts.");
 }
}
// Long franchise contracts: you agree terms before the screen test, film once a year, renegotiate every few films, and on a long deal play the character to their death.
// Superheroes are only one kind: the call picks a kind first, then a franchise of that kind.
// heroes: [name, who they are, the stat the part wants]. Titles use {h} for the hero's name.
const UNIVERSES=[
 {world:"The Asterwake Saga",kind:"Superhero",studio:"Lantern Forge Pictures",code:"Paper Lantern",genre:"Action",heroes:[["Vesper Quill","Bends starlight","charm"],["Bram Hollow","Controls gravity","fit"],["Ione Vex","Speaks to machines","smarts"]],
  films:["{h}: First Ember","Asterwake: The Hollow Alliance","{h}: Folded Sky","Asterwake: Rift of Suns","{h}: Silent Orbit","Asterwake: Last Meridian","{h}: The Cold Between","Asterwake: Empire of Ash","{h}: Falling Upward","Asterwake: The Unlit War","{h}: One More Dawn","Asterwake: The Last Light"]},
 {world:"The Lumenward Cycle",kind:"Superhero",studio:"Cinderlight Cinema",code:"Garden Party",genre:"Action",heroes:[["Sable Prism","Splits into reflections","smarts"],["Corin Ashlock","Burns without being hurt","fit"],["Mara Duskwell","Walks through shadows","charm"]],
  films:["{h}: Glass Horizon","Lumenward: The Beacon Pact","{h}: Night of Mirrors","Lumenward: The Broken Crown","{h}: The Pale Signal","Lumenward: Dawn Unbound","{h}: House of Embers","Lumenward: The Ninth Lamp","{h}: No Safe Shadow","Lumenward: City of Thorns","{h}: The Long Dark","Lumenward: When the Beacon Falls"]},
 {world:"The Tideglass Chronicle",kind:"Superhero",studio:"Gilded Harbor Filmworks",code:"Slow Boat",genre:"Action",heroes:[["Orin Flux","Commands the sea","fit"],["Thessaly Rook","Calls down storms","charm"],["Wick Marrow","Turns sound into force","smarts"]],
  films:["{h}: Blue Fire","Tideglass: The Current Guard","{h}: Deep Echo","Tideglass: The Sunken Gate","{h}: Storm Atlas","Tideglass: The Final Current","{h}: Salt and Iron","Tideglass: The Drowned Kings","{h}: Against the Pull","Tideglass: A Sea of Knives","{h}: Low Water","Tideglass: The Last Wave"]},
 {world:"The Farlight Road",kind:"Space adventure",studio:"Copper Moon Pictures",code:"Blue Canoe",genre:"Sci-fi",heroes:[["Juno Sarr","A smuggler pilot with a price on their head","charm"],["Tavish Vael","The last knight of a fallen order","fit"],["Pell Ondara","A runaway mapmaker of dead stars","smarts"]],
  films:["Farlight","Farlight: The Ember Fleet","Farlight: Moons of Karrow","Farlight: The Quiet Order","Farlight: A Debt of Stars","Farlight: The Glass Moon","Farlight: Exiles","Farlight: The Iron Tide","Farlight: Heir to Nothing","Farlight: The Burning Map","Farlight: No Way Home but Through","Farlight: The Road Ends"]},
 {world:"The Gallowmere Watch",kind:"Superhero",studio:"Thornfield Television",code:"Night School",genre:"Action",tv:true,heroes:[["The Lampwright","Guards the city after dark","fit"],["Nettie Crane","Solves crimes before they happen","smarts"],["Father Moth","Can calm any crowd","charm"]],films:[]},
 {world:"Ninefold",kind:"Fantasy epic",studio:"Harrow Street Studios",code:"Lemon Tree",genre:"Fantasy",tv:true,heroes:[["Isolde Fenn","Heir to nine quarrelling kingdoms","charm"],["Garrick Stone","A sworn sword with no master","fit"],["Sister Quillon","Keeper of forbidden books","smarts"]],films:[]},
 {world:"Saltglass",kind:"Desert epic",studio:"Long Meridian Films",code:"Warm Bread",genre:"Sci-fi",heroes:[["Idris Oru","Heir to a planet nobody else can cross","charm"],["Kesh Marrak","A guide who fights with two short blades","fit"],["Mother Ansa","Reads the future in the dunes","smarts"]],
  films:["Saltglass","Saltglass: The Water Debt","Saltglass: Children of the Dune","Saltglass: The Buried Throne","Saltglass: House of Nine Winds","Saltglass: The Thirsting War","Saltglass: Prophet's End","Saltglass: The Second Exile","Saltglass: A Crown of Sand","Saltglass: The Storm Eaters","Saltglass: Heretic","Saltglass: The First Rain"]},
 {world:"Agent Halloran",kind:"Spy thriller",studio:"Bishop & Vane Pictures",code:"Quiet Lunch",genre:"Thriller",heroes:[["Quinn Halloran","The agent nobody admits to hiring","charm"],["Dex Amari","A burned field officer out for answers","fit"],["Ottoline Price","The analyst who runs every mission","smarts"]],
  films:["{h}: Dead Letter","{h}: The Vienna Error","{h}: Cold Handshake","{h}: No Such Agency","{h}: Double Winter","{h}: The Last Embassy","{h}: Burn After Dark","{h}: Borrowed Names","{h}: The Lisbon Clause","{h}: Nobody's Flag","{h}: One Clean Shot","{h}: Final Cover"]},
 {world:"Primal Coast",kind:"Monster adventure",studio:"Big Lantern Entertainment",code:"Picnic Blanket",genre:"Adventure",heroes:[["Dr. Wren Calloway","The scientist who warned everyone","smarts"],["Boone Tully","A ranger who has been bitten twice","fit"],["Sunny Achebe","The tour guide who never loses a guest","charm"]],
  films:["Primal Coast","Primal Coast: The Nesting Ground","Primal Coast: Mainland","Primal Coast: The Deep Ones","Primal Coast: Night Migration","Primal Coast: Apex","Primal Coast: The Hatching","Primal Coast: Broken Fences","Primal Coast: Island of Giants","Primal Coast: The Long Winter","Primal Coast: Last of the Rangers","Primal Coast: Extinction Day"]},
 {world:"Redline Family",kind:"Street racing",studio:"Hammer Lane Pictures",code:"Sunday Drive",genre:"Action",heroes:[["Rico Santoro","Drives first and asks later","fit"],["Lux Delacroix","Can talk their way past any roadblock","charm"],["Gearbox","Built every car in the crew","smarts"]],
  films:["Redline","Redline 2: No Brakes","Redline 3: Night Shift","Redline 4: Overdrive","Redline 5: The Harbor Job","Redline 6: Family Plates","Redline 7: Black Ice","Redline 8: Reverse","Redline 9: The Tunnel","Redline 10: Full Tank","Redline 11: Last Exit","Redline 12: Finish Line"]},
 {world:"The Hollow Crown Academy",kind:"Magic school",studio:"Owl & Ember Films",code:"Pencil Case",genre:"Fantasy",heroes:[["Emrys Tolliver","The student every spell obeys","charm"],["Hattie Brindlewood","Top of the class and always in trouble","smarts"],["Magnus Fell","The groundskeeper with a past","fit"]],
  films:["{h} and the Hollow Crown","{h} and the Whispering Stair","{h} and the Clockwork Moon","{h} and the Drowned Library","{h} and the Thorn Prince","{h} and the Winter Oath","{h} and the Borrowed Face","{h} and the Ninth Bell","{h} and the Paper Dragon","{h} and the Empty Chair","{h} and the War of Candles","{h} and the Last Lesson"]},
 {world:"The Ash Trials",kind:"Survival saga",studio:"Northgate Pictures",code:"Garden Hose",genre:"Sci-fi",heroes:[["Tamsin Crow","Volunteered so someone else could live","fit"],["Jory Hale","Won the crowd before the contest began","charm"],["Beck Lindqvist","Won once by outthinking everyone","smarts"]],
  films:["The Ash Trials","The Ash Trials: The Second Bell","The Ash Trials: Uprising","The Ash Trials: Walls of Cinder","The Ash Trials: The Victors","The Ash Trials: Burnt Sugar","The Ash Trials: The Quiet District","The Ash Trials: Smoke Signals","The Ash Trials: Blood Harvest","The Ash Trials: The Empty Arena","The Ash Trials: Ember","The Ash Trials: The Final Bell"]},
 {world:"Dead Reckoning County",kind:"Crime saga",studio:"Pinewater Television",code:"Fishing Trip",genre:"Crime",tv:true,heroes:[["Sheriff June Tackett","Knows everyone, trusts no one","smarts"],["Cole Varner","The family's quiet enforcer","fit"],["Delphine Rusk","Runs the county from a hotel bar","charm"]],films:[]},
 {world:"Starship Perennial",kind:"Space adventure",studio:"Beacon Row Television",code:"House Plants",genre:"Sci-fi",tv:true,heroes:[["Captain Imani Brandt","Has never lost a crew member","charm"],["Commander Sol Reyes","First through every airlock","fit"],["Doctor Pim","The only alien aboard, and the smartest","smarts"]],films:[]}
];
// [name, films (0: ten to twelve), first fee, raise per film, exclusive]
const SAGA_DEALS=[["Short deal",3,1.2,.1,false],["Standard deal",6,1,.15,true],["Long deal",0,1,.18,true]];
const SAGA_END=12;
const uDef=u=>UNIVERSES[u.i],uHero=u=>uDef(u).heroes[u.h??0],uWord=u=>uDef(u).tv?"season":"film";
const uPlural=(u,n)=>n+" "+uWord(u)+(n===1?"":"s");
const uWork=a=>uDef(a.universe).tv?a.show:a.film,uFilming=a=>!!(a.universe&&uWork(a)?.universe);
function universeBusy(a){return uDef(a.universe)?.tv?!!(a.show||a.film?.exclusive||yrCount("screenRoleTV")):!!(a.film||a.show?.exclusive||yrCount("screenRole"))}
function universeExclusive(a,tv=false){const u=a?.universe;return !!(u?.stage==="signed"&&u.exclusive&&!!uDef(u).tv===tv)}
function universeRate(u){return Math.round(u.rate*Math.pow(1+(u.raise??.18),u.n-(u.n0||0)))}
const uFee=u=>uDef(u).tv?money(Math.round(universeRate(u)/10))+" an episode":money(universeRate(u));
function universeTitle(u){const d=uDef(u);return d.tv?d.world:u.n<d.films.length?d.films[u.n].replace("{h}",uHero(u)[0]):d.world+": Return "+(u.n-d.films.length+1)}
/** Where the character is in a long run: [name, box office multiplier]. */
function universeArc(u,n=u.n){if(u.total<10)return n===0?["Origin",1]:["Rising",1.1];const p=n/(u.total-1);return n===0?["Origin",1]:p<.35?["Rising",1.1]:p<.7?["At their peak",1.4]:p<1?["Final chapter",1.15]:["Farewell",1.6]}
const universeFinale=u=>u.total>=10&&u.n===u.total-1;
const universeFit=a=>{const k=a.universe?uHero(a.universe)[2]:"fit";return Math.max(5,Math.min(95,Math.round((a.skill+(a.universe?.open?a.skill:fame())+actRep(a))/3)+Math.max(-20,Math.min(8,Math.trunc((castStat(k)-60)/2)))+castLife().reduce((n,x)=>n+Math.min(0,x[1]),0)))};
/** Stars get a private call and pick their character. Unknowns can be found at an open call, for far less money. */
function universeOffer(a){
 const c=C();if(c.age<18||c.age>60||c.prison||c.fugitive||c.retired||legalHeat(a)||a.film||yrCount("screenRole")||actRep(a)<50||(a.cold||0)>=2)return;
 const known=a.skill>=65&&fame()>=45&&speakingCredits(a)>=4&&actRep(a)>=55,open=!known&&fame()<45&&c.age<=35&&a.skill>=40&&speakingCredits(a)>=1;
 if(!known&&!open)return;let old=a.universe;
 if(old){if(!["completed","recast","left","declined"].includes(old.stage)||c.age-old.last<(old.stage==="declined"?4:8)||!ch(.1))return;
  if(old.n>0&&(old.dead||old.n>=SAGA_END||old.stage!=="completed")){(a.sagas||(a.sagas=[])).push({world:uDef(old).world,hero:uHero(old)[0],n:old.history.length,dead:!!old.dead});old=null}else if(!old.n)old=null}
 else if(!ch(open?.05:Math.min(.25,.06+(fame()-45)*.003)))return;
 if(old){if(!known)return;Object.assign(old,{stage:"offered",rate:Math.max(universeRate(old),px(800000)),n0:old.n,total:Math.min(SAGA_END,old.n+3),last:c.age,comeback:true,deal:null})}
 else{const seen=(a.sagas||[]).map(x=>x.world),L=UNIVERSES.map((d,i)=>i).filter(i=>!seen.includes(UNIVERSES[i].world)&&(!UNIVERSES[i].tv||!a.show));if(!L.length)return;const g=pick([...new Set(L.map(i=>UNIVERSES[i].kind))]),i=pick(L.filter(i=>UNIVERSES[i].kind===g)),star=!open&&fame()>=60;
  a.universe={i,h:star?null:ri(0,2),star,open,stage:"offered",n:0,total:0,long:ri(10,12),rate:open?px(150000):px(250000+fame()*fame()*500+speakingCredits(a)*30000),share:UNIVERSES[i].tv||open?0:fame()>=80?3:1,exclusive:false,pop:50,fans:0,last:c.age,history:[]}}
 const u=a.universe,d=uDef(u);queueP({kind:"universe",title:u.open?"An open casting call":"A call from the studio",cat:"Franchise",tone:"friend",text:u.open?d.studio+" is seeing thousands of unknowns for a lead. The pages only say \""+d.code+"\", and nobody will tell you what it is.":u.comeback?d.studio+" wants you back as "+uHero(u)[0]+" in "+d.world+".":d.studio+" has a secret project called \""+d.code+"\". "+(u.star?"They want you, and you can choose your character.":"They see you as "+uHero(u)[0]+"."),rows:[["Genre",u.open?"They won't say":d.kind],["Kind of work",d.tv?"Series, one season a year":"Films, one a year"],["Length",u.comeback?uPlural(u,u.total-u.n):"3 to "+u.long+" "+uWord(u)+"s"],["First fee","About "+uFee(u)]],choices:opts("Consider the offer","Decline")})
}
function universeResolve(i){const u=C().actor?.universe;if(!u||u.stage!=="offered")return;if(i===1){u.stage="declined";u.last=C().age;write("You declined the studio's franchise offer.")}else tell("act","The franchise offer is under Actor → Franchise until your next birthday.",{h:"A franchise wants you",p:66,tone:"yes",b:"A studio wants to talk to you about a franchise. The offer is under Actor → Franchise until your next birthday."})}
// The deal opens up after every third film you make, so asking again and again gets you nowhere.
const universeCanHold=a=>{const u=a.universe;return u?.stage==="signed"&&!uFilming(a)&&u.history.length-(u.talk||0)>=3&&u.n<u.total};
const sevenYears=u=>u.signed!=null&&C().age-u.signed>=7;
const talkOdds=(a,k)=>Math.max(5,Math.min(95,Math.round(actorLeverage(a)*.7+(a.universe.pop-50)*.5+(sevenYears(a.universe)?10:0))+[20,-10,0][k]));
// The studio shoots on schedule. Skip a year and somebody else plays the part in that film.
// The signing bonus is paid for films. Whatever you don't make goes back, even if that puts you in debt.
const uOwed=u=>sevenYears(u)||!u.bonus?0:Math.round(u.bonus*Math.max(0,u.total-u.n)/Math.max(1,u.total-(u.n0||0)));
function universeMiss(a){const c=C(),u=a.universe;if(!u||c.prison)return;
 if(["offered","tested"].includes(u.stage)&&c.age>u.last){u.stage="declined";u.last=c.age;tell("act","The studio cast someone else in "+uDef(u).world+".",{h:"The offer is gone",p:52});return}
 if(u.stage!=="signed"||uFilming(a))return;if(u.due==null)u.due=c.age;if(c.age<=u.due)return;
 const t=universeTitle(u)+(uDef(u).tv?" season "+(u.n+1):""),end=universeFinale(u),all=uOwed(u);u.n++;u.due=c.age;u.missed=(u.missed||0)+1;u.pop=clamp(u.pop-8);const left=u.total-u.n,fired=u.missed>=2&&left>0,back=fired?all:all-uOwed(u);c.money-=back;repAdd(-6);tell("act","You didn't film "+t+", so the studio shot it with another actor. "+(end?uHero(u)[0]+" was killed off without you.":fired?"That's two in a row, so they ended your contract.":left>0?uPlural(u,left)+" left on your contract. Miss another and they'll end it.":"Your contract is over.")+(back?" They took back "+money(back)+" of your signing bonus.":""),{d:"Standing −6",h:left<=0||fired?"Your contract is over":"They filmed without you",p:72,tone:"no"});if(left<=0||fired){u.stage="recast";u.last=c.age;if(end)u.dead=true}}
function universeSigned(a,u,done){const c=C(),D=SAGA_DEALS[u.deal??1];let bonus=0;
 if(u.deal!=null){u.rate=Math.round(universeRate(u)*D[2]);u.n0=u.n;u.raise=D[3];u.exclusive=D[4];u.total=u.comeback?Math.min(SAGA_END,u.n+3):D[1]||u.long;bonus=u.bonus=u.deal===2?universeRate(u)*2:0;c.money+=bonus}delete u.missed;
 u.stage="signed";u.last=u.signed=c.age;u.due=c.age+1;u.talk=u.history.length;repAdd(3);buzz(u.open?6:4);
 return done("You are "+uHero(u)[0],"You signed for "+uPlural(u,u.total-u.n)+" of "+uDef(u).world+"."+(bonus?" The studio paid you "+money(bonus)+" for signing.":"")+" Make one a year, or the studio shoots it with someone else.","yes")}
function universeAction(op,a,ask,done,key){
 const c=C(),u=a.universe;if(!u)return R("No franchise offer.",false);const d=uDef(u),hero=uHero(u),W=uWord(u),K=Number(key),tv=!!d.tv,slot=tv?"season":"film";
 if(op==="universeHero")return u.stage!=="offered"||!u.star||u.comeback?R("The studio has already chosen the character.",false):ask("Choose your character",d.world+" has three leads. Each part asks for something different.",d.heroes.map(h=>[h[0],h[1]+" · "+STAT_NAME[h[2]].toLowerCase()+" "+castStat(h[2])]),[...d.heroes.map((h,i)=>[h[0],"universeHeroDo|"+i]),["Never mind","cancel"]],"Franchise");
 if(op==="universeHeroDo"){if(u.stage!=="offered"||!u.star||u.comeback||!d.heroes[K])return R("The studio has already chosen the character.",false);u.h=K;return universeAction("universeContract",a,ask,done)}
 if(op==="universeContract"){if(!["offered","tested"].includes(u.stage))return R("No contract on the table.",false);if(u.star&&u.h==null)return R("Choose your character first.",false);
  const F=x=>tv?money(Math.round(x/10)):money(x),r=universeRate(u),L=u.comeback?[0]:c.age>50?[0,1]:[0,1,2];
  return ask("Sign for how long?","Terms are agreed before the screen test and only count if you win the part.",[["Character",hero[0]],...L.map(k=>{const D=SAGA_DEALS[k];return[u.comeback?"Return deal":D[0],uPlural(u,u.comeback?u.total-u.n:D[1]||u.long)+" from "+F(r*D[2])+", +"+Math.round(D[3]*100)+"% each"+(k===2?", "+money(r*2)+" bonus":"")]}),["Box office share",tv?"None for series":u.share+"%"],["Other "+(tv?"shows":"films"),"Short deal only"],...(c.biz&&!c.biz.run?[["Your company","Stress +15, performance −8/yr"]]:[])],[...L.map(k=>[u.comeback?"Agree terms":SAGA_DEALS[k][0],"universeSign|"+k]),["Never mind","cancel"]],"Franchise")}
 if(op==="universeDecline"){if(!["tested","offered"].includes(u.stage))return R("No unsigned deal.",false);u.stage="declined";u.last=c.age;return done("Offer declined","You passed on "+d.world+".")}
 if(op==="universeSign"){if(!["tested","offered"].includes(u.stage)||u.star&&u.h==null)return R("No contract available.",false);if(key!=null){if(!SAGA_DEALS[K]||u.comeback&&K||K===2&&c.age>50)return R("That deal isn't on offer.",false);u.deal=K}else if(u.stage==="offered")return R("Choose how long to sign for.",false);
  return u.stage==="tested"?universeSigned(a,u,done):universeAction("universeTest",a,ask,done)}
 if(op==="universeTest")return u.stage!=="offered"||u.deal==null?R("Agree terms first.",false):ask("Screen test",u.open?"You read in front of a blank wall. Now you find out it's "+d.world+".":"The studio wants to see you in character.",[["Character",hero[0]],["Who they are",hero[1]],["They want",STAT_NAME[hero[2]]+" · yours is "+castStat(hero[2])]],[["Perform screen test","universeTestDo"],["Never mind","cancel"]],"Franchise",[["Casting fit",universeFit(a)]]);
 if(op==="universeTestDo"){if(u.stage!=="offered"||u.deal==null)return R("Offer no longer available.",false);if(!ch(universeFit(a)/100)){u.stage="declined";u.last=c.age;return done("Not cast","The studio chose another actor, so the contract never took effect.","no")}return universeSigned(a,u,done)}
 if(op==="universeBook"){if(u.stage!=="signed"||universeBusy(a)||u.n>=u.total)return R("Your "+slot+" slot is already booked or the contract ended.",false);const fin=universeFinale(u);
  return ask(fin?"The last "+W:"Next "+W,universeTitle(u)+(tv?", season "+(u.n+1):"")+(fin?". The script ends "+hero[0]+"'s story, and they want your view on how.":""),[["Character",hero[0]],["Story",universeArc(u)[0]],["Fee",uFee(u)],...(tv?[]:[["Box office share",u.share+"%"]])],fin?[["Die a hero","universeBookDo|die"],["Pass the mantle on","universeBookDo|pass"],["Never mind","cancel"]]:[["Begin production","universeBookDo"],["Never mind","cancel"]],"Franchise",[["Character popularity",u.pop]])}
 if(op==="universeBookDo"){if(u.stage!=="signed"||universeBusy(a)||u.n>=u.total)return R("No available "+slot+" slot.",false);const cut=CASTING.agent[a.agent]?.[2]||0,fin=universeFinale(u)?key==="pass"?"pass":"die":null,rate=universeRate(u),
   base={title:universeTitle(u),part:hero[0],role:"Lead",genre:d.genre,studio:d.studio,year:c.age,cut,score:u.pop,script:ri(65,92),perf:clamp(Math.floor(a.skill*.6)+Math.max(-6,Math.min(6,Math.trunc((castStat(hero[2])-60)/5)))),cast:[],pop:u.pop,universe:true,arc:universeArc(u)[1],finale:fin};
  if(tv)a.show={...base,season:u.n+1,episodes:10,rate:Math.round(rate/10),exclusive:u.exclusive};
  else a.film={...base,rate,fame:fame(),budget:px(85000000+u.n*15000000),share:u.share,lin:{root:d.world,n:u.n+1,ln:"universe:"+u.i}};
  yrBump(tv?"screenRoleTV":"screenRole");ensureCast(uWork(a));actorLink(uWork(a),tv);return done("Booked",base.title+" is in production.")}
 if(op==="universeHoldout"){if(!universeCanHold(a))return R("Your deal opens up again after every third "+W+" you make.",false);
  return ask("Contract talks",(sevenYears(u)?"You've done seven years, so you could walk away free, and the studio knows it. ":"Three more "+W+"s are done, so the deal is open again. ")+"You get one ask. Push too hard and they may recast you.",[["Next fee",uFee(u)],["15% more",talkOdds(a,0)+"% chance"],["40% more",talkOdds(a,1)+"% chance"],...(tv||u.share>=5?[]:[["Bigger box office share",talkOdds(a,2)+"% chance"]])],[["Ask for 15% more","universeHoldoutDo|0"],["Ask for 40% more","universeHoldoutDo|1"],...(tv||u.share>=5?[]:[["Ask for 1% more of the box office","universeHoldoutDo|2"]]),["Never mind","cancel"]],"Franchise",[["Leverage",actorLeverage(a)]])}
 if(op==="universeHoldoutDo"){const k=key==null?0:K;if(!universeCanHold(a)||![0,1,2].includes(k)||k===2&&(tv||u.share>=5))return R("The studio isn't renegotiating now.",false);u.talk=u.history.length;
  if(ch(talkOdds(a,k)/100)){if(k===2){u.share++;return done("Share agreed","You now get "+u.share+"% of the box office.","yes")}const n=k?40:15;u.rate=Math.round(u.rate*(1+n/100));return done("Raise agreed","Every "+W+" left on your contract pays "+n+"% more.","yes")}
  if(ch([0,.3,.1][k])){u.stage="recast";u.last=c.age;repAdd(-8);return done("Recast","The studio gave the part to someone cheaper. Standing −8.","no")}return done("Raise refused","The contract stands as you signed it.","no")}
 if(op==="universeLeave"||op==="universeLeaveDo"){if(u.stage!=="signed")return R("No active agreement.",false);const free=sevenYears(u),owed=uOwed(u);
  if(op==="universeLeave")return ask("Leave the franchise?",free?"No contract can hold you longer than seven years, so you can go without a fight.":"The studio may recast your character, and you give up every "+W+" left.",[["Standing",free?"No change":"−12"],...(owed?[["Bonus to pay back",money(owed)]]:[])],[["Leave","universeLeaveDo"],["Never mind","cancel"]],"Franchise");
  if(uFilming(a)){if(tv)a.show=null;else a.film=null}u.stage="left";u.last=c.age;c.money-=owed;if(!free)repAdd(-12);return done("Contract ended","The studio is free to recast "+hero[0]+"."+(free?"":" Standing −12."),free?"":"no")}
 return R("Unavailable.",false)
}
function universeRelease(a,m,credit){const u=a.universe;if(!m.universe||!u)return;const pop=credit.pop??credit.retention,hero=uHero(u)[0],W=uWord(u),bad=pop<35||credit.perf<35;
 u.n++;u.last=u.due=C().age;u.pop=clamp(Math.round((u.pop+pop)/2));u.fans+=Math.round(pop*pop*150);u.history.push(m.title+(uDef(u).tv?" season "+m.season:""));credit.universe=true;delete u.missed;u.weak=bad?(u.weak||0)+1:0;
 if(m.finale==="die"){u.stage="completed";u.dead=true;a.renown=Math.min(100,a.renown+renownGain(a,6));repAdd(5);buzz(8);add("mood",5);tell("act",hero+" died a hero, and audiences everywhere went quiet. "+u.history.length+" "+W+"s as one character made you part of "+uDef(u).world+" for good.",{h:"The end of "+hero,p:70,tone:"yes"})}
 else if(u.n>=u.total){u.stage="completed";if(m.finale)repAdd(3);tell("act",m.finale?hero+" handed the fight to someone younger and walked away. The door is open if you ever want to return.":"You completed your contract for "+uDef(u).world+". The studio may call again.",{h:"Contract complete",p:70,tone:"yes"})}
 else if(u.weak>=2){u.stage="recast";tell("act","After two weak "+W+"s in a row, the studio didn't pick up your option and wrote "+hero+" out.",{h:"Written out",p:72,tone:"no"})}
 else{const was=universeArc(u,u.n-1)[0],now=universeArc(u)[0];tell("act","Franchise: "+W+" "+u.n+" of "+u.total+" done. "+hero+"'s popularity is "+u.pop+"/100."+(bad?" One more like that and the studio may drop you.":"")+(now!==was&&now==="At their peak"?" "+hero+" is at the height of their fame.":"")+(universeCanHold(a)?" Your contract is open for talks.":""),{soft:1})}
}

// Under a franchise contract, somebody is always after the ending. {t} is the next title, {h} your character.
CASTING.spoilers=[
 ["Off the record","A reporter leans in after an interview about {t}. \"Just between us, does {h} make it to the end?\" Their recorder is still on."],
 ["Live on air","The talk show host has bet the audience they can get a secret about {t} out of you before the break."],
 ["They already know","A reporter claims a co-star told them how {t} ends. \"I only need you to confirm it.\""],
 ["The convention panel","Four thousand fans go quiet as someone at the microphone asks who dies in {t}."],
 ["The livestream","You're live from your kitchen when the comments spot your script for {t} on the counter behind you."],
 ["A long podcast","Two hours into a podcast you've stopped being careful, and the host asks what surprised you most about {t}."],
 ["Your cousin's group chat","Your cousin begs for one tiny secret about {t}. The group chat has ninety people in it."],
 ["The junket","It's your fortieth interview of the day. This one asks why you were filming {t} in a graveyard."],
 ["The backseat fan","Your driver turns out to run the biggest {h} fan page there is. They have questions about {t}."],
 ["Two co-stars, one couch","On a couch with a co-star, the interviewer asks which of you isn't coming back after {t}."]];
// Running a company yourself while a franchise owns your calendar wears you down and costs the company. Hiring someone to run it ends both.
const uSigned=()=>C().actor?.universe?.stage==="signed",bothJobs=()=>{const c=C();return!!(c.biz&&!c.biz.run&&!c.prison&&!c.fugitive&&uSigned())};
const bothWarn=()=>uSigned()?" You're also under a franchise contract. Doing both adds stress and drags the company down.":"";
const danceOdds=()=>Math.max(20,Math.min(90,50+Math.trunc((C().st.charm-50)/2)));
function spoilerPrompt(a){const c=C(),u=a.universe;if(u?.stage!=="signed"||c.prison||c.fugitive||c.retired||u.n>=u.total||u.spoilAge!=null&&c.age-u.spoilAge<2||!ch(.4))return;
 const seen=u.spoils||(u.spoils=[]),L=CASTING.spoilers.map((_,i)=>i).filter(i=>!seen.includes(i)),i=pick(L),e=CASTING.spoilers[i],n=u.leaks||0,t=universeTitle(u)+(uDef(u).tv?" season "+(u.n+1):"");seen.push(i);if(seen.length>=CASTING.spoilers.length)seen.length=0;u.spoilAge=c.age;
 linkP("spoil","Franchise",e[0],e[1].replaceAll("{t}",t).replaceAll("{h}",uHero(u)[0])+(n>=2?" The studio has said one more leak could cost you the part.":n?" The studio's minder is watching you closely.":""),[["Spoil it","Fans love it, the studio won't"],["No comment","The studio trusts you more"],["Dance around it",danceOdds()+"% chance you don't let it slip"]],opts("Spoil it","No comment","Dance around the question"),{t})}
function spoilerResolve(x,i){const c=C(),a=c.actor,u=a?.universe;if(u?.stage!=="signed")return;const v=(title,tone,rows)=>S.verdict={kicker:"Franchise",title,tone,rows};
 if(i===1){repAdd(2);write("You gave no comment about "+x.t+". The studio noticed.");return v("Not a word","yes",[["Standing","+2"]])}
 if(i===2&&ch(danceOdds()/100)){u.pop=clamp(u.pop+5);const f=publicFameChange(4);repAdd(1);write("You said a lot about "+x.t+" and gave away nothing. Fans are still picking it apart.");return v("Nicely dodged","yes",[["Character popularity","+5"],["Fame",(f>=0?"+":"")+f],["Standing","+1"]])}
 const slip=i===2,n=u.leaks=(u.leaks||0)+1,pop=slip?4:8,r=slip?-4:-8,f=publicFameChange(slip?4:8),rows=[["Character popularity","+"+pop],["Fame",(f>=0?"+":"")+f],["Standing","−"+-r]];u.pop=clamp(u.pop+pop);repAdd(r);
 write(slip?"You tried to dance around it and gave away the ending of "+x.t+" by accident.":"You spoiled "+x.t+", and it was everywhere within the hour.");
 if(n>=3&&ch(.4)){const back=uOwed(u),cut=uFilming(a);c.money-=back;if(cut){if(uDef(u).tv)a.show=null;else a.film=null}u.stage="recast";u.last=c.age;write("After "+n+" leaks, the studio gave "+uHero(u)[0]+" to an actor who can keep a secret."+(cut?" Your scenes in "+x.t+" are being shot again without you.":"")+(back?" They took back "+money(back)+" of your signing bonus.":""));rows.push(["The studio","Recast you"]);if(back)rows.push(["Bonus paid back",money(back)]);return v("One leak too many","no",rows)}
 if(n>=2){const fine=Math.round(universeRate(u)*.1);c.money-=fine;write("The studio fined you "+money(fine)+" for breaking your secrecy clause.");rows.push(["Fine",money(fine)])}
 else{write("The studio is furious. From now on you only get the pages you're in, and a minder comes to every interview.");rows.push(["The studio","Furious"])}
 v(slip?"You let it slip":"The studio is furious","no",rows)}

const ACTOR_TEAM={manager:["Manager",["Maren Tallow","Ivo Penn","Tess Arden"],"Improves casting fit"],publicist:["Publicist",["Nell Vane","Bram Keel","Liora Frost"],"Reduces negative scandal fallout"],lawyer:["Lawyer",["Ari Vale","Mina Thorn","Cato Wren"],"Improves contract leverage"]};
const teamSkill=i=>[45,70,95][i]||0,teamFee=i=>px([8000,24000,65000][i]||0),teamBonus=(a,k)=>a?.team?.[k]!=null?[3,5,8][a.team[k]]:0;
function actorTeamOp(op,key,a,ask,done){const [k,n]=key.split(":"),i=Number(n),c=C(),agent=k==="agent",data=ACTOR_TEAM[k],hired=agent?a.agent:a.team?.[k],candidate=agent?CASTING.agent[i]:data?.[1][i];if(!candidate)return R("Candidate unavailable.",false);
 const name=agent?candidate[0]:candidate,cost=agent?px(750):teamFee(i),fee=agent?candidate[2]+"% acting commission":money(cost)+"/year",skill=agent?candidate[4]:teamSkill(i),effect=agent?"Improves callbacks":data[2];
 if(op==="teamCandidate"){if(hired!=null&&hired!==i)return R("End your current representation first.",false);return ask(name,effect,[["Fee",fee],...(agent&&hired==null?[["Search fee",money(cost)]]:[])],[[hired==null?"Contact candidate":"End representation",(hired==null?"teamHire|":"teamFire|")+key],["Never mind","cancel"]],"My team",[["Skill",skill]])}
 if(op==="teamFire"&&hired===i){if(agent)a.agent=null;else delete a.team[k];return done("Representation ended","You parted ways with "+name+".")}
 if(op!=="teamHire"||hired!=null)return R("Candidate unavailable.",false);if((!agent&&c.age<18)||c.money<cost)return R("You do not meet the age or fee requirement.",false);
 if(agent){if(yrCount("agentSearch")>=3)return R("No searches left this year.",false);if(i===1&&!(a.skill>=45&&speakingCredits(a)>=1||a.skill>=20&&fame()>=25)||i===2&&!(a.skill>=75&&speakingCredits(a)>=4&&fame()>=40))return R("Build experience and fame first.",false);c.money-=cost;yrBump("agentSearch");if(!ch(agentSearchOdds(a)/100))return done("Not interested","The agent declined representation.","no");a.agent=i}
 else{c.money-=cost;(a.team||={})[k]=i}
 return done("Hired","You hired "+name+". "+(agent?fee:"Paid "+money(cost)+" for the first year."))}
function actorTeamYear(a){for(const [k,i] of Object.entries(a.team||{})){const fee=teamFee(i);if(C().money>=fee){C().money-=fee;write(ACTOR_TEAM[k][1][i]+" received "+money(fee)+" in annual fees.")}else{delete a.team[k];tell("act",ACTOR_TEAM[k][1][i]+" left because you could not pay their fees.",{h:"Your team is shrinking",tone:"no"})}}}

const ACTOR_BRANDS=[["Velora Thread","Fashion"],["Morrow Weave","Fashion"],["Avenrest","Watches"],["Orivell","Watches"],["Kestrel Sip","Beverages"],["Brindle Bloom","Beverages"]];
function endorsementOffer(i){const [brand,category]=ACTOR_BRANDS[i],f=fame();return {i,brand,category,pay:px(Math.round((12000+f*f*110)*(1+i*.08))),left:1+i%3}}
function endorsementStop(a,i){if(C().age<18||fame()<30)return "Requires age 18 and fame 30";if(actRep(a)<50)return "Requires standing 50";if((a.endorsements||[]).some(x=>x.category===ACTOR_BRANDS[i][1]))return "Competing brand agreement";if(yrCount("endorse"+i))return "Offer closed this year";return ""}
const yearsWord=n=>n+" year"+(n===1?"":"s");
function endorsementOp(op,key,a,ask,done){const i=Number(key);if(!ACTOR_BRANDS[i])return R("Offer unavailable.",false);const e=endorsementOffer(i),signed=(a.endorsements||[]).find(x=>x.i===i);
 if(op==="endorseView"){if(signed)return ask(signed.brand,"Your campaign is active.",[["Annual fee",money(signed.pay)],["Years remaining",signed.left],["Morals clause","Studio may cancel after serious scandal"]],[["End deal","endorseEnd|"+i],["Back","cancel"]],"Endorsements");const stop=endorsementStop(a,i);if(stop)return R(stop,false);return ask(e.brand,"The brand wants you as its public face.",[["Annual fee",money(e.pay)],["Length",yearsWord(e.left)],["Exclusivity",e.category],["Morals clause","May cancel after serious scandal"]],[["Accept","endorseSign|"+i],["Decline","endorseDecline|"+i],["Never mind","cancel"]],"Endorsements")}
 if(op==="endorseEnd"&&signed){a.endorsements=a.endorsements.filter(x=>x!==signed);yrBump("endorse"+i);return done("Deal ended","You ended your campaign with "+signed.brand+".")}
 if(endorsementStop(a,i))return R(endorsementStop(a,i),false);
 if(op==="endorseDecline"){yrBump("endorse"+i);return done("Offer declined","You declined "+e.brand+".")}
 if(op==="endorseSign"){yrBump("endorse"+i);(a.endorsements||=[]).push(e);return done("Deal signed",e.brand+" will pay "+money(e.pay)+"/yr for "+yearsWord(e.left)+".")}
 return R("Offer unavailable.",false)}
function endorsementYear(a){a.endorsementLast=0;for(const e of a.endorsements||[]){if(e.left<=0)continue;C().money+=e.pay;a.endorsementLast+=e.pay;e.left--;write(e.brand+" endorsement paid "+money(e.pay)+". "+e.left+" year"+(e.left===1?"":"s")+" remaining.")}a.endorsements=(a.endorsements||[]).filter(x=>x.left>0)}
function endorsementScandal(a,d){if(d>-7)return;a.endorsements=(a.endorsements||[]).filter(e=>{if(ch(d<=-15?.95:.65)){tell("act",e.brand+" dropped your endorsement under its morals clause.",{h:"Dropped by a brand",p:60,tone:"no"});return false}return true})}

function actorYear(){
 {const c=C(),a=c.actor;if(a&&a.renown>0&&!a.film&&!a.show&&!a.credits.some(x=>x.age>=c.age-2&&x.role!=="Extra"))a.renown=Math.max(Math.min(a.renown,Math.floor((a.peakFame||0)*.15)),a.renown-3)}
 if(C().actor?.childActive)return;
 const c=C(),a=c.actor;
 if(a){
  let r=0;for(const x of a.credits){const d=c.age-x.age;if(d>=1&&d<=10&&x.net>0&&!x.child&&!SKIP_G.includes(x.role))r+=x.net*.03*Math.pow(.75,d-1)*(.6+(creditAudience(x)||50)/100)}
  r=Math.min(px(750000),Math.round(r*(a.guild?1.5:1)));a.residLast=r;if(r>=100){c.money+=r;write("Residuals from your past work paid "+money(r)+" this year.")}
  if(a.guild){const due=px(400);if(c.money>=due){c.money-=due}else{a.guild=0;tell("act","You couldn't pay your guild dues, so your membership lapsed.",{h:"Out of the guild",tone:"no"})}
   if(c.age>=60&&speakingCredits(a)>=10){const pn=px(15000);c.money+=pn;write("Your guild pension paid "+money(pn)+".")}}
  if(actRep(a)<60)a.rep=clamp(actRep(a)+2);
  if(alive().some(p=>p.actorRelation==="Mentor"&&p.close>=60)){a.skill=clamp(a.skill+2);write("Your mentor helped you refine your acting skills. +2 acting skill.")}
  if(a.fr)a.fr=a.fr.filter(f=>{if(c.age<=f.exp)return true;write(f.title+" went ahead with another actor.");return false});
  actorTeamYear(a);endorsementYear(a);universeMiss(a);universeOffer(a);spoilerPrompt(a);if(!c.retired)scandalCheck();tvFranchiseCheck();rebootCheck();if(!a.film&&!yrCount("screenRole")&&!c.retired&&!c.prison)rebootPrompt((a.fr||[]).find(f=>!f.tv&&!f.notified&&f.exp>=c.age));
  legacyCheck()}
 fanCheck()}
// ---- Fan mail and stalkers ----
function fanCheck(){
 const c=C(),f=fame();if(c.prison||f<35||S.pending&&S.pending.kind==="fan")return;
 if(c.stalk?ch(.35):f>=55&&ch(.06)){const cost=px(15000);
  queueP({kind:"fan",type:"stalker",cat:"Fame",title:c.stalk?"Still Watching You":"Someone Is Following You",tone:"no",ctx:{cost},
   text:c.stalk?"The person who has been following you is back. Notes keep showing up at your door.":"A fan has been following you home, sending notes and turning up wherever you go. It's getting scary.",
   choices:opts("Call the police",["Hire security ("+money(cost)+")",c.money>=cost],"Confront them","Ignore it")});return}
 if(ch(.3))queueP({kind:"fan",type:"mail",cat:"Fame",title:"Fan Mail",tone:"yes",ctx:{cost:px(500)},text:"A huge box of fan mail arrives. People write about how much your work means to them.",choices:opts("Reply personally",["Send signed photos ("+money(px(500))+")",c.money>=px(500)],"Ignore it")})}
function resolveFan(p,i){
 const c=C();
 if(p.type==="mail"){
  if(i===0){actorFans(ri(2000,9000));add("mood",4);add("stress",3);write("You spent an evening replying to fans. They shared your letters online.")}
  else if(i===1){c.money-=p.ctx.cost;actorFans(ri(4000,14000));add("mood",2);write("You mailed signed photos. Fans were delighted.")}
  else write("You left the letters in a pile. The fans moved on.");return}
 if(i===0){if(ch(.65)){c.stalk=0;write("The police got a restraining order. The stalker stopped.")}else{c.stalk=1;add("mood",-3);write("The police could do little. The stalker is still out there.")}}
 else if(i===1){c.money-=p.ctx.cost;c.stalk=0;write("Security spotted the stalker and had them removed. You feel safe again.")}
 else if(i===2){if(ch(.4)){c.stalk=0;add("mood",3);write("You confronted them. They apologized and left you alone.")}else{c.stalk=1;add("health",-15);add("mood",-8);write("The confrontation turned violent. You were hurt.")}}
 else{const second=c.stalk;c.stalk=1;add("stress",8);add("mood",second?-10:-5);if(second)add("health",-12);write(second?"The stalker broke into your home. You were badly shaken and hurt.":"You ignored it. The notes kept coming and you can't sleep.")}}
// ---- Legacy honors ----
function legacyCheck(){
 const c=C(),a=c.actor;if(!a||c.age<40||c.fugitive)return;a.legacy=a.legacy||[];const has=k=>a.legacy.some(x=>x.k===k),sp=speakingCredits(a),wins=(a.awards||[]).filter(w=>w.won&&w.mine&&!w.minor).length,rep=actRep(a);
 const L=[["star","A Star on the Boulevard","The Boulevard of Stars committee has chosen you for a star in the pavement outside the old cinema.",c.age>=40&&rep>=75&&a.renown>=75&&sp>=8,6],
  ["hall","Screen Hall of Fame","The Screen Hall of Fame wants to induct you for a career of unforgettable performances.",c.age>=50&&rep>=85&&a.renown>=85&&(sp>=15||wins>=2),10],
  ["life","Lifetime Achievement Award","The industry honors you with a Lifetime Achievement Award for decades of great work.",c.age>=60&&rep>=80&&sp>=25,12]];
 for(const [k,t,txt,ok,b] of L)if(ok&&!has(k)){a.legacy.push({k,age:c.age,t,done:false});queueP({kind:"legacy",k,cat:"Legacy",title:t,tone:"yes",ctx:{t,b},text:txt+" Will you accept the honor?",choices:opts("Attend the ceremony","Politely decline")});break}}
function resolveLegacy(p,i){
 const a=C().actor,h=a.legacy.find(x=>x.k===p.k);
 if(i===0){h.done=true;buzz(p.ctx.b);repAdd(4);add("mood",8);write("You were honored with "+p.ctx.t+". Your family and fans were moved.");S.verdict={kicker:"Legacy",title:p.ctx.t,tone:"yes",art:legacyArt(p.k)}}
 else{repAdd(2);add("mood",2);write("You politely declined "+p.ctx.t+". People admired your humility.")}}
function resolveTVRaise(i){const a=C().actor,s=a?.show;if(!s)return;if(i===2){a.show=null;repAdd(-4);write("You left "+s.title+" during renewal negotiations. Standing −4.");return}if(i===1){if(ch(actorLeverage(a)/125)){s.rate=Math.round(tvCap(s,s.rate*1.2));write("The studio agreed to a raise: "+money(s.rate)+" per episode.")}else if(ch(.15)){a.show=null;repAdd(-5);write("The studio recast your role after the holdout. Standing −5.")}else write("The studio refused your raise. Your leverage was "+actorLeverage(a)+"/100, so they knew they could wait. The original deal remains.")}}
function resolveActing(p,i){if(p.kind==="industry")return;if(p.kind==="pressTour")return resolvePressTour(p,i);if(p.kind==="tvraise")return resolveTVRaise(i);
 if(p.kind==="universe")return universeResolve(i);if(p.kind==="carpet")return resolveCarpet(p,i);if(p.kind==="award")return resolveAward(p,i);if(p.kind==="scandal")return resolveScandal(p,i);if(p.kind==="fan")return resolveFan(p,i);if(p.kind==="legacy")return resolveLegacy(p,i);if(p.kind==="reboot")return resolveReboot(p,i)}

// ----- Employees: paid standby staff and delegated yearly work -----
const EMPLOYEES={
 pilot:{title:"Private Pilot",salary:100000,fee:0,icon:"plane",art:"license_pilot",desc:"Annual compensation is based on your highest-cost certification. Each aircraft model needs its own certification and flight fee; larger aircraft may require two pilots."},
 finance:{title:"Finance Manager",salary:3000,icon:"chart",art:"growth_green",desc:"Invests surplus cash after yearly bills according to your terms. Investment returns are not guaranteed."},
 social:{title:"Social Media Manager",salary:12000,icon:"phone",art:"social_post",desc:"Schedules posts on existing accounts according to your terms, within platform limits. Eligible accounts earn normal platform payouts."},
 captain:{title:"Boat Captain",salary:40000,fee:1000,icon:"vehicle",art:"license_boat",desc:"A licensed captain stays on standby for your boats. Pay a separate service fee on each outing."},
 mechanic:{title:"Fleet Mechanic",salary:10000,icon:"wrench",art:"vehicle_repair",desc:"Services owned cars according to your condition threshold and budget."}
};
const employee=k=>C().staff?.[k]||null;
const STAFF_TERMS={"social":[["posts","Posts per account","Maximum automatic posts per account each year, within normal platform limits.","3",["0","1","2","3","4","6"],"posts"],["scope","Managed accounts","Choose which existing platform accounts your manager handles.","all",["all","instagram","tiktok","twitter","youtube","facebook","snapchat"],"platform"],["minFollowers","Minimum followers","Only schedule posts on accounts with at least this many real followers.","0",["0","100","1000","10000","100000"],"followers"]],"finance":[["reserve","Cash reserve","Keep this amount available after annual bills before investing.","50000",["10000","50000","100000","250000","1000000"],"money"],["investPercent","Investment allocation","Invest this share of cash above your reserve.","10",["0","5","10","20","30"],"percent"],["investCap","Annual investment cap","Maximum amount your manager may invest each year.","0",["0","10000","50000","250000","1000000"],"limitMoney"]],"mechanic":[["target","Target condition","Maintain each eligible car at this condition on age-up, as funds allow. Routine service uses the Service below setting.","0",["0","70","80","85","90","95","100"],"target"],["threshold","Service below","Routine service only: automatically service cars below this condition when no target is set.","85",["0","70","85","95"],"condition"],["serviceBudget","Annual service budget","Maximum total delegated maintenance spending each year.","0",["0","1000","5000","25000","100000"],"limitMoney"],["stored","Stored cars","Include cars in long-term storage in automatic service.","yes",["yes","no"],"toggle"]],"pilot":[["tripLimit","Annual trip limit","Maximum crew-operated outings or private round trips each year.","0",["0","1","3","5","10","20"],"limitCount"],["tripBudget","Per-trip budget","Maximum fuel and crew fees per outing or private round trip.","0",["0","10000","50000","100000","250000","1000000"],"limitMoney"],["threshold","Service below","Authorize preventive maintenance on qualified vehicles below this condition.","0",["0","70","85","95"],"condition"],["serviceBudget","Annual service budget","Maximum total delegated maintenance spending each year.","0",["0","10000","50000","100000","250000","1000000"],"limitMoney"]],"captain":[["tripLimit","Annual trip limit","Maximum crew-operated outings or private round trips each year.","0",["0","1","3","5","10","20"],"limitCount"],["tripBudget","Per-trip budget","Maximum fuel and crew fees per outing or private round trip.","0",["0","1000","5000","25000","100000","500000"],"limitMoney"],["threshold","Service below","Authorize preventive maintenance on qualified vehicles below this condition.","0",["0","70","85","95"],"condition"],["serviceBudget","Annual service budget","Maximum total delegated maintenance spending each year.","0",["0","1000","5000","25000","100000","500000"],"limitMoney"]]};
const staffTermDefs=k=>STAFF_TERMS[k]||[];
function staffTerm(k,key){const d=staffTermDefs(k).find(d=>d[0]===key);if(!d)return "";const v=employee(k)?.terms?.[key];return d[4].includes(v)?v:d[3]}
function staffTermLabel(d,v){switch(d[5]){
 case "money":return money(px(+v));case "limitMoney":return v==="0"?"Unlimited":money(px(+v));
 case "limitCount":return v==="0"?"Unlimited":v+" trips";case "percent":return v+"%";
 case "condition":return v==="0"?"Off":v+"% condition";case "target":return v==="0"?"Routine service":v+"% condition";case "posts":return v==="0"?"Paused":v+" per year";
 case "followers":return v==="0"?"Any account":Number(v).toLocaleString()+" followers";
 case "platform":return v==="all"?"All accounts":PLATFORMS[v].name;case "toggle":return v==="yes"?"Include":"Exclude";default:return v}}
function staffTermAsk(k,key){const d=staffTermDefs(k).find(d=>d[0]===key);if(!employee(k)||!d)return R("Choose a hired employee's term.",false);
 return R("",true,null,{ask:{cat:"Employee Terms",icon:EMPLOYEES[k].icon,title:d[1],desc:d[2],rows:[],form:[{id:"staffvalue",label:"Setting",type:"dd",val:staffTerm(k,key),opts:d[4].map(v=>[v,staffTermLabel(d,v)])}],buttons:[["Save terms",k+"|"+key]],a:"stafftermset"}})}
function staffTermSet(k,key,v){const m=employee(k),d=staffTermDefs(k).find(d=>d[0]===key);if(!m||!d||!d[4].includes(v)||C().prison||C().age<18)return R("Choose a valid employment term.",false);
 return act(0,()=>{(m.terms||(m.terms={}))[key]=v;return R(m.name+"'s "+d[1].toLowerCase()+" is now "+staffTermLabel(d,v)+".")})}
function staffTripStop(k,cost){const m=employee(k),n=+staffTerm(k,"tripLimit"),b=+staffTerm(k,"tripBudget");if(n&&(m?.trips||0)>=n)return "Your crew has reached its annual trip limit.";if(b&&cost>px(b))return "This trip exceeds your crew's per-trip budget.";return null}
function staffMaintenanceAllowed(k,cost,exp){const m=employee(k),budget=+staffTerm(k,"serviceBudget");return (!budget||(m.serviceSpent||0)+cost<=px(budget))&&C().money-exp.reduce((s,r)=>s+r[1],0)>=cost}
function staffGarageService(g,exp){const k=staffRole(g),m=employee(k);if(!m||!staffQualified(g)||g.cond>=+staffTerm(k,"threshold"))return;
 const cost=Math.max(px(200),Math.round(g.value*.001));if(!staffMaintenanceAllowed(k,cost,exp))return;exp.push([EMPLOYEES[k].title+" maintenance",cost]);g.cond=Math.min(100,g.cond+ri(12,22));m.services=(m.services||0)+1;m.serviceSpent=(m.serviceSpent||0)+cost;employeeLog(m.name+" arranged maintenance for your "+g.name+" for "+money(cost)+".")}

// Captain and first officer base pay plus annual employer taxes, benefits and recurrent training.
function pilotCompensation(captain, firstOfficer, overhead, training, fee) {
 return {captain, firstOfficer, overhead, training, fee, crew:firstOfficer ? 2 : 1,
  salary:captain + firstOfficer + overhead};
}
const PILOT_TYPES=new Map([
 ["Cessna 152",pilotCompensation(55000,0,28000,6500,2000)],
 ["Piper PA-28 Cherokee",pilotCompensation(60000,0,32000,8000,2400)],
 ["Cessna 172 Skyhawk",pilotCompensation(65000,0,35000,8500,2500)],
 ["Cessna 182 Skylane",pilotCompensation(75000,0,32000,10000,2700)],
 ["Cirrus SR22",pilotCompensation(95000,0,30000,12000,3000)],
 ["Beechcraft Bonanza G36",pilotCompensation(100000,0,32000,13000,3200)],
 ["Cessna 208 Caravan",pilotCompensation(130000,0,50000,25000,5000)],
 ["Pilatus PC-12 NGX",pilotCompensation(140000,0,52000,28000,5500)],
 ["HondaJet Elite II",pilotCompensation(141000,0,54000,35000,6000)],
 ["Embraer Phenom 300E",pilotCompensation(150000,0,58000,40000,6500)],
 ["Cessna Citation Latitude",pilotCompensation(180000,60000,80000,50000,7500)],
 ["Learjet 75",pilotCompensation(190000,80000,95000,60000,8000)],
 ["Gulfstream G280",pilotCompensation(220000,110000,115000,75000,8500)],
 ["Bombardier Challenger 350",pilotCompensation(225000,110000,115000,75000,9000)],
 ["Gulfstream G500",pilotCompensation(260000,115000,125000,90000,10000)],
 ["Gulfstream G650ER",pilotCompensation(350000,125000,145000,120000,12000)],
 ["Bombardier Global 7500",pilotCompensation(355000,125000,148000,125000,12500)],
 ["Gulfstream G700",pilotCompensation(355000,125000,148000,125000,12500)],
 ["Boeing 737 BBJ",pilotCompensation(400000,200000,180000,150000,16000)],
 ["Boeing 787 Dreamliner",pilotCompensation(480000,250000,220000,190000,22000)],
 ["Boeing 747-8 Intercontinental",pilotCompensation(550000,300000,260000,240000,28000)],
 // older saves keep these earlier made-up model names
 ["Skylark Trainer",pilotCompensation(65000,0,35000,8500,2500)],
 ["Cirrus-style Cruiser",pilotCompensation(95000,0,30000,12000,3000)],
 ["Aerowing Turboprop",pilotCompensation(130000,0,50000,25000,5000)],
 ["Nimbus Light Jet",pilotCompensation(141000,0,54000,35000,6000)],
 ["Falcon-class Business Jet",pilotCompensation(220000,110000,115000,75000,8500)],
 ["Long-Range Jet",pilotCompensation(350000,125000,145000,120000,12000)],
 ["Promo Blimp",pilotCompensation(120000,65000,75000,45000,6500)],
 ["Robin Light Helicopter",pilotCompensation(100000,0,40000,18000,3500)],
 ["Gryphon Executive Chopper",pilotCompensation(165000,0,60000,40000,6500)],
 ["Rescue Rotor",pilotCompensation(130000,0,50000,30000,5000)]
]);
const DEFAULT_PILOT_PROFILE=pilotCompensation(130000,0,50000,25000,5000);
const pilotProfile=name=>PILOT_TYPES.get(name)||DEFAULT_PILOT_PROFILE;
function pilotHireRows(name){
 const {captain,firstOfficer,overhead,salary,fee}=pilotProfile(name);
 return [["Captain base pay",money(px(captain))],
  ...(firstOfficer?[["First officer base pay",money(px(firstOfficer))]]:[]),
  ["Taxes, benefits & recurrent training",money(px(overhead))],
  ["Annual crew cost",money(px(salary))],["Per flight",money(px(fee))]];
}
const pilotModels=()=>[...new Set(C().garage.filter(g=>g.kind==="plane"||g.kind==="heli").map(g=>g.name))];
const pilotCertified=name=>!!employee("pilot")?.certs?.includes(name);
const pilotRawSalary=(certs=employee("pilot")?.certs||[])=>Math.max(EMPLOYEES.pilot.salary,...certs.map(n=>pilotProfile(n).salary));
const staffSalary=k=>px(k==="pilot"?pilotRawSalary():EMPLOYEES[k].salary);
const staffFee=(k,g)=>px(k==="pilot"&&g?pilotProfile(g.name).fee:EMPLOYEES[k].fee||0);
const staffQualified=g=>!!employee(staffRole(g))&&(staffRole(g)!=="pilot"||pilotCertified(g.name));
function pilotTrainCosts(name){const m=employee("pilot"),raw=pilotRawSalary([...(m?.certs||[]),name]);const uplift=px(Math.max(0,raw-(m?.paidSalary??75000)));return{training:px(pilotProfile(name).training),uplift,salary:px(raw),total:px(pilotProfile(name).training)+uplift,raw}}
function pilotTrainAsk(name){const m=employee("pilot");if(!m||!pilotModels().includes(name)||pilotCertified(name))return R("Choose an owned aircraft your pilot is not certified for.",false);
 const t=pilotTrainCosts(name),crew=pilotProfile(name).crew;return R("",true,null,{ask:{cat:"Pilot Training",icon:"plane",title:name,desc:"Train and certify your crew for this aircraft model. "+(crew===2?"Includes a qualified second pilot. ":"")+"The flight is not included.",rows:[["Certification",money(t.training)],["Payroll increase this year",money(t.uplift)],["New annual compensation",money(t.salary)],["Total due",money(t.total)]],buttons:[["Pay and train",name]],a:"pilottrain"}})}
function pilotTrain(name){const c=C(),m=employee("pilot");if(!m||c.age<18||c.prison||!pilotModels().includes(name)||pilotCertified(name))return R("Choose an owned aircraft your pilot is not certified for.",false);const t=pilotTrainCosts(name);if(c.money<t.total)return R("Training and the salary adjustment cost "+money(t.total)+".",false);
 return act(0,()=>{c.money-=t.total;(m.certs||(m.certs=[])).push(name);m.paidSalary=t.raw;return R(m.name+" completed certification for the "+name+". Your crew can now fly it.")})}
const staffRole=g=>g.kind==="boat"?"captain":"pilot";
const staffCount=()=>Object.keys(C().staff||{}).length+(C().pm?1:0);
function staffHire(k,cert){const c=C(),D=EMPLOYEES[k];if(!D)return R("Pick an employee.",false);if(c.age<18||c.prison)return R("You can't hire employees right now.",false);if(employee(k))return R("You already employ someone in this role.",false);if(cert&&(k!=="pilot"||!pilotModels().includes(cert)))return R("Pick an owned aircraft.",false);const cost=cert?px(pilotRawSalary([cert])):staffSalary(k);if(c.money<cost)return R("You need "+money(cost)+" for the first year's salary.",false);
 return act(0,()=>{c.money-=cost;(c.staff||(c.staff={}))[k]={name:fname(ch(.5)?"male":"female")+" "+lname(),paidAge:c.age,trips:0,posts:0,invested:0,services:0,...(k==="pilot"?{certs:cert?[cert]:[],paidSalary:cert?pilotRawSalary([cert]):EMPLOYEES.pilot.salary}:{})};return R(`You hired ${employee(k).name} as your ${D.title.toLowerCase()}. You paid ${money(cost)} for the first year.`)})}
function staffFire(k){const m=employee(k);if(!m)return R("You don't employ anyone in this role.",false);return act(0,()=>{delete C().staff[k];return R(`You let ${m.name} go.`)})}
function staffAsk(k,fire,cert){const D=EMPLOYEES[k],m=employee(k);if(!D||fire&&!m||cert&&(k!=="pilot"||!pilotModels().includes(cert)))return R("Pick an employee.",false);
 return R("",true,null,{ask:{cat:"Employees",icon:D.icon,art:D.art,title:fire?"Let "+m.name+" go?":"Hire "+D.title,desc:fire?"Their services will stop immediately. Salary already paid is not refunded.":cert?"Recruit a crew already certified on the "+cert+".":D.desc,rows:fire?[]:cert?pilotHireRows(cert):[["Yearly salary",money(staffSalary(k))],...(D.fee?[["Per trip",money(staffFee(k))]]:[])],buttons:[[fire?"Let them go":"Hire",k+"|"+(fire?"fire":cert?"hire|"+cert:"hire")]],a:"staffact"}})}
function staffRenew(exp){const c=C();let cash=c.money;for(const k of Object.keys(EMPLOYEES)){const m=employee(k);if(!m||m.paidAge===c.age)continue;const salary=staffSalary(k);if(cash<salary){employeeLog(`${m.name} left because you couldn't pay their salary.`);delete c.staff[k];continue}cash-=salary;exp.push([EMPLOYEES[k].title+" salary",salary]);m.paidAge=c.age;if(k==="pilot")m.paidSalary=pilotRawSalary();m.trips=0;m.posts=0;m.invested=0;m.services=0;m.serviceSpent=0;}}
function staffSocial(){const c=C(),m=employee("social");if(!m||c.prison||m.socialAge===c.age)return;m.socialAge=c.age;const s=soc();let n=0;for(const pid of PLAT_ORDER){const a=s.acc[pid];if(!a||(staffTerm("social","scope")!=="all"&&staffTerm("social","scope")!==pid)||(a.f||0)<+staffTerm("social","minFollowers"))continue;const count=Math.min(+staffTerm("social","posts"),Math.max(0,postsLeft(pid)));a.yp=(a.yp||0)+count;a.posts=(a.posts||0)+count;n+=count}s.posts=(s.posts||0)+n;m.posts=n;if(n)employeeLog(`${m.name} scheduled ${n} posts across your social media accounts.`)}
function staffInvest(){const c=C(),m=employee("finance");if(!m||m.investAge===c.age)return;m.investAge=c.age;const cap=+staffTerm("finance","investCap"),n=Math.min(cap?px(cap):Infinity,Math.max(0,Math.floor((c.money-px(+staffTerm("finance","reserve")))*(+staffTerm("finance","investPercent")/100))));if(n){c.money-=n;c.invest+=n;m.invested=n;employeeLog(`${m.name} invested ${money(n)} from your surplus cash.`)}}
function staffTargetServiceCost(k,gain){return Math.min(carRepairCost(k),Math.max(120,Math.ceil(carMaintCost(k)*gain/17)))}
function staffService(k,exp){const m=employee("mechanic");if(!m||k.stolen||(k.stored&&staffTerm("mechanic","stored")==="no"))return;
 const target=+staffTerm("mechanic","target"),before=k.cond;
 if(before>=(target||+staffTerm("mechanic","threshold")))return;
 let cost=carMaintCost(k),gain=0;
 if(target){gain=target-before;while(gain>0&&!staffMaintenanceAllowed("mechanic",staffTargetServiceCost(k,gain),exp))gain--;
  if(!gain){employeeLog(m.name+" could not service your "+k.name+" to "+target+"% because of available cash or the maintenance budget.");return}cost=staffTargetServiceCost(k,gain);
 }else{if(!staffMaintenanceAllowed("mechanic",cost,exp))return;gain=ri(12,22)}
 exp.push(["Fleet mechanic service",cost]);k.cond=Math.min(100,before+gain);m.services=(m.services||0)+1;m.serviceSpent=(m.serviceSpent||0)+cost;
 employeeLog(target?m.name+" serviced your "+k.name+" from "+before+"% to "+k.cond+"% for "+money(cost)+"."+(k.cond<target?" Target "+target+"% was limited by available cash or the maintenance budget.":""):`${m.name} serviced your ${k.name} for ${money(cost)}.`)}

function garageTripAsk(i){const g=C().garage[+i];if(!g)return R("Pick a vehicle.",false);const k=staffRole(g),m=employee(k),licensed=!!C().lic[k==="pilot"?"pilot":"boat"],fuel=Math.max(50,Math.round(g.value*.002)),buttons=[];
 if(k==="pilot"&&m&&!pilotCertified(g.name)&&!licensed)return pilotTrainAsk(g.name);if(licensed)buttons.push(["Operate it yourself",i+"|self"]);const stop=staffQualified(g)?staffTripStop(k,fuel+staffFee(k,g)):null;if(staffQualified(g)&&!stop)buttons.push(["Go with "+m.name,i+"|staff"]);if(!buttons.length)return R(stop||"You need the appropriate license or a hired "+EMPLOYEES[k].title.toLowerCase()+".",false);
 return R("",true,null,{ask:{cat:"Vehicle",icon:EMPLOYEES[k].icon,title:k==="pilot"?"Private flight":"Boat outing",desc:"Take your "+g.name+" out for the day."+(stop?" "+stop:"")+(m&&k==="pilot"&&!pilotCertified(g.name)?" Your pilot needs certification before they can fly it.":""),rows:[["Fuel",money(fuel)],...(staffQualified(g)?[["Crew fee",money(staffFee(k,g))],["Total with crew",money(fuel+staffFee(k,g))]]:[])],buttons,a:"staffride"}})}

// Annual industry interruptions happen before settlement; only one career prompt is surfaced.
function actorIndustryEvent(kind,tv){
 const c=C(),a=c.actor,p=tv?a?.show:a?.film;if(!p||p.year>=c.age)return;
 const gross=p.rate*(tv?p.episodes:1),delay=kind!=="cancel",paid=delay?0:p.payOrPlay?gross-Math.round(gross*p.cut/100):0;
 if(delay){p.year=c.age;yrBump(tv?"screenRoleTV":"screenRole")}else{if(p.universe&&a.universe)a.universe.due=c.age;if(tv)a.show=null;else a.film=null;c.money+=paid}
 const title=kind==="strike"?"Industry strike":kind==="merger"?"Studio merger":"Production cancelled";
 const desc=kind==="strike"?"A labor dispute halted production.":kind==="merger"?"New studio ownership paused the shoot.":"Funding disappeared mid-shoot.";
 write(title+": "+p.title+". "+desc+" "+(delay?"Delayed one year; payment deferred.":paid?"Pay-or-play protected "+money(paid)+" of your income.":"Your guaranteed fee was lost."));
 queueP({kind:"industry",cat:"Industry news",title,tone:"no",text:desc,rows:[["Project",p.title],["Unpaid fee",money(gross-paid)],["Paid now",money(paid)]],choices:opts("Acknowledge")})
}
// Trouble with the law follows an actor: an arrest costs standing and brand deals; prison ends every project.
function legalHeat(a=C().actor){return a?.crimeAge==null?0:Math.max(0,6-(C().age-a.crimeAge))}
function actorArrestFallout(prison){const c=C(),a=c.actor;bizFallout(prison?-15:-8,prison?-20:-10,"Your arrest made headlines and hurt ");dirArrest(prison);if(!a||!(a.credits.length||a.film||a.show))return;a.crimeAge=c.age;
 if(prison){const lost=[a.film,a.show].filter(Boolean).map(x=>x.title);a.film=null;a.show=null;a.fr=[];
  if(lost.length)write("You were dropped from "+lost.join(" and ")+". The role was recast while you were locked up.");
  if(a.endorsements?.length){write("Every brand you worked with ended your deal.");a.endorsements=[]}
  if(a.universe&&["signed","offered","tested"].includes(a.universe.stage)){const back=a.universe.stage==="signed"?uOwed(a.universe):0;c.money-=back;a.universe.stage="recast";a.universe.last=c.age;write("The studio recast your franchise character."+(back?" They took back "+money(back)+" of your signing bonus.":""))}
  repAdd(-25)}
 else{repAdd(-6);endorsementScandal(a,-10);const p=a.film||a.show;if(p&&ch(.15)){if(p===a.film)a.film=null;else a.show=null;write("The producers of "+p.title+" let you go after your arrest.")}}}
function actorAnnual(){
 const start=NOTICES.length,a=C().actor;
 if(a&&!C().prison&&!C().retired){const roll=rnd();if(roll<.045){const kind=roll<.015?"strike":roll<.03?"merger":"cancel";const tv=!!a.show&&(!a.film||ch(.5));actorIndustryEvent(kind,tv);if(kind==="strike"&&a.show&&a.film){const p=tv?a.film:a.show;p.year=C().age;yrBump(tv?"screenRole":"screenRoleTV");write("The strike also delayed "+p.title+".")}}}
 if(!C().prison){finishFilm(true);finishSeries(true);awardSeason()}else{if(a)delete a.noms;if(C().dir)delete C().dir.noms}fameFade();actorYear();
 NOTICES.splice(start);
 // One career prompt a year, the biggest first, plus any that need your answer. The rest simply don't come up; nothing is answered for you.
 const all=takePrompts(),must=p=>["industry","legacy","award","scandal","tvraise"].includes(p.kind)||p.kind==="dirp"||p.ctx?.id==="spoil",order=["industry","legacy","award","scandal","tvraise","universe","reboot","fan","carpet","pressTour"],rank=p=>p.type==="mail"?20:order.indexOf(p.kind)<0?15:order.indexOf(p.kind);
 all.sort((x,y)=>rank(x)-rank(y));const keep=all.filter((p,i)=>!i||must(p));
 for(const p of all)if(!keep.includes(p)){if(p.kind==="universe")universeResolve(0);else if(p.kind==="reboot"){p.auto=true;resolveReboot(p,1)}}
 S.verdict=null;S.pending=keep.shift()||null;S.pq=keep;
}

// Three rounds per tour, each picked from its own set. Answers run safe, playful, daring.
const PRESS_QUESTIONS=[[
 ["The host asks what drew you to the role.","Praise the script","Talk about your craft","Say it was the money"],
 ["A podcaster asks how you prepared.","Thank your coach","Act out a scene","Say you just showed up"],
 ["A morning show wants to know who you play.","Describe the character","Answer in character","Spoil the twist"],
 ["A critic asks if the part was a risk.","Say you trusted the team","Joke about your nerves","Say critics take no risks"]
],[
 ["A reporter asks about your castmates.","Credit the team","Share a funny story","Claim you carried it"],
 ["Someone asks who was late to set.","Say everyone was great","Blame yourself, with a wink","Name names"],
 ["A host brings up a rumored feud.","Say you're all friends","Invent a silly feud","Confirm it"],
 ["A fan asks about the director.","Praise their patience","Do an impression","Say you'd direct it better"]
],[
 ["The audience asks why they should watch.","Highlight the story","Make a bold prediction","Take a shot at rivals"],
 ["The host asks what comes next for you.","Say you're keeping busy","Tease a secret project","Announce you deserve an award"],
 ["A caller says they didn't enjoy it.","Thank them for watching","Offer to refund them yourself","Tell them to stay home"],
 ["The last question is about your private life.","Steer back to the work","Give a playful non-answer","Overshare"]
]];
function pressTourPrompt(s,tv){
 if(C().prison||C().fugitive||C().retired)return;
 queueP(pressTourStage({t:s.title,tv,season:s.season||0,age:C().age,score:0},0))
}
function pressTourStage(ctx,step){const q=pick(PRESS_QUESTIONS[step]);return{kind:"pressTour",step,ctx,cat:"Press tour",title:ctx.t,tone:"yes",text:q[0],rows:[["Interview","Question "+(step+1)+" of 3"]],choices:opts(...q.slice(1),"Skip tour")}}
function resolvePressTour(p,i){
 const x=p.ctx,a=C().actor;if(i===3){write("You skipped the press tour for "+x.t+".");return}
 x.score+=(i===0?2:i===1?(ch(.7)?3:-1):(ch(.35)?6:-4));
 if(p.step<2){S.pending=pressTourStage(x,p.step+1);return}
 const rep=actRep(a),oldFame=fame();
 const score=x.score,pop=score<0?-Math.min(9,-score):Math.min(10,score),r=score<0?-4:3;
 const actual=creditPop(x,pop);
 const fd=publicFameChange(score<0?-5:Math.max(1,score),oldFame);repAdd(r);
 const signed=n=>(n>=0?"+":"")+n;
 write("Your press tour for "+x.t+(score<0?" drew criticism.":" went over well.")+" Popularity "+signed(actual)+", fame "+signed(fd)+", standing "+signed(actRep(a)-rep)+".");
 S.verdict={kicker:"Press tour",title:score<0?"Mixed headlines":"Good publicity",tone:score<0?"no":"yes",rows:[["Popularity",signed(actual)],["Fame",signed(fd)],["Standing",signed(actRep(a)-rep)]]}
}

function actorCareerFacts(){
 const a=C().actor;if(!a?.credits.length)return [];
 const best=[],titles=new Set();for(const cr of [...a.credits].filter(x=>!SKIP_G.includes(x.role)).sort((x,y)=>(y.perf||0)-(x.perf||0)||y.net-x.net)){if(!titles.has(cr.title)){titles.add(cr.title);best.push(cr.title+(cr.part?" · "+cr.part:""))}if(best.length>=3)break}
 const u=a.credits.filter(x=>x.universe).length;
 return [["Top roles",best.join("; ")||"Background work"],["Awards",(a.awards||[]).filter(x=>x.won).length+" wins · "+(a.legacy||[]).filter(x=>x.done).length+" honors"],["Franchise run",u?[...(a.sagas||[]),...(a.universe?.history.length?[{hero:uHero(a.universe)[0],n:a.universe.history.length,dead:a.universe.dead}]:[])].map(x=>x.hero+" × "+x.n+(x.dead?", died a hero":"")).join("; ")||u+" releases":"None"],["Acting earnings",money(a.credits.reduce((n,x)=>n+x.net,0)+(a.legacyEarnings||0))],["Peak fame",Math.max(a.peakFame||0,fame())+" / 100"]]
}
function actorLegacyOp(op,a,ask,done){
 const c=C(),sp=speakingCredits(a);
 if(op.startsWith("legacyTeach")){
  if(c.age<40||sp<10||a.skill<70||yrCount("legacyTeach"))return R("Requires age 40, 10 speaking credits, skill 70 and one session per year.",false);
  const pay=px(3000+a.skill*50);if(op==="legacyTeach")return ask("Teach acting","Share your screen experience with aspiring actors.",[["Fee",money(pay)],["Standing","+2"]],[["Teach","legacyTeachDo"],["Never mind","cancel"]],"Legacy");
  yrBump("legacyTeach");c.money+=pay;a.legacyEarnings=(a.legacyEarnings||0)+pay;a.legacyPay=(a.legacyPay||0)+pay;repAdd(2);return done("Masterclass","Your students learned from your experience. You earned "+money(pay)+". Standing +2.")
 }
 if(c.age<60||sp<20||a.farewell)return R("Requires age 60, 20 speaking credits and an unused farewell tour.",false);
 const pay=px(25000+fame()*1500);
 if(op==="legacyFarewell")return ask("Farewell tour","Reflect on your career with fans across the country. This does not retire you.",[["Pay",money(pay)],["Standing","+4"],["Mood","+5"]],[["Go on tour","legacyFarewellDo"],["Never mind","cancel"]],"Legacy");
 a.farewell=true;c.money+=pay;a.legacyEarnings=(a.legacyEarnings||0)+pay;a.legacyPay=(a.legacyPay||0)+pay;repAdd(4);add("mood",5);return done("A final curtain call","Fans celebrated your work. You earned "+money(pay)+". Standing +4.")
}

// ===== Business career: start or buy a company and run it as CEO =====
// Kinds of business. dm demand, rn rent, wg wages, vol how wildly demand swings, ql how much quality matters, bw how much brand matters (1 = normal).
// Each kind has one thing to look after (g): name, action, what it does, cost share. It slips every year, and a yearly check (k) can pay off or hurt.
const BIZ_SECT=[
 {id:"food",name:"Food and drink",dm:1.08,rn:1.5,wg:1.1,vol:.7,ql:1.3,bw:.9,g:["Kitchen hygiene","Deep Clean","Scrub everything before the inspector does.",.02],k:["Health inspection",{t:"The health inspector gave {co} an A. It's framed by the door.",brand:7,mor:2},{t:"The health inspector gave {co} a B and a long list.",brand:-2},{t:"The health inspector shut {co} down for weeks. The photos are online.",brand:-15,conf:-8,rev:-.12,stress:5}]},
 {id:"license",name:"Licensed trade",dm:1.06,rn:1.2,wg:.95,vol:.8,ql:1,bw:1.1,g:["License standing","Train on the Rules","Checking IDs, closing on time and keeping the paperwork straight.",.02],k:["License review",{t:"The licensing board renewed {co} in five minutes.",brand:4,conf:3},{t:"The licensing board let {co} off with a warning.",stress:2},{t:"The licensing board suspended {co} for selling to a teenager with a fake ID.",brand:-12,conf:-10,rev:-.15,stress:6}]},
 {id:"shop",name:"Shops",dm:1.06,rn:1.4,wg:.9,vol:1,ql:.8,bw:1,g:["Fresh stock","Refresh the Shelves","Clear out the old and bring in what people want now.",.025],k:["Holiday season",{t:"The holidays were huge. {co} had what everyone wanted.",rev:.07,brand:4},{t:"The holidays were fine at {co}. Nothing special.",rev:.01},{t:"The holidays flopped. {co} was full of last year's things.",rev:-.09,brand:-5,mor:-4}]},
 {id:"style",name:"Style and beauty",dm:1.06,rn:1.3,wg:.95,vol:1.5,ql:.8,bw:1.8,g:["Style","New Collection","Trends move fast. A fresh line keeps you in them.",.03],k:["Fashion season",{t:"The season belonged to {co}. Everyone copied the look.",rev:.08,brand:10,fame:1},{t:"The season came and went. {co} was in the middle of the pack.",brand:-1},{t:"The critics called {co} \"what your aunt wore\".",rev:-.1,brand:-12,mood:-2}]},
 {id:"service",name:"Services",dm:1.1,rn:1,wg:1.6,vol:.6,ql:1.2,bw:1,g:["Service","Train the Staff","People come back for how you treat them.",.02],k:["Secret shopper",{t:"A secret shopper gave {co} full marks.",brand:8,mor:3},{t:"A secret shopper called {co} \"okay, I guess\".",brand:-1},{t:"A secret shopper waited forty minutes at {co} and wrote about every one of them.",brand:-13,mor:-4,rev:-.05}]},
 {id:"tech",name:"Electronics",dm:1.1,rn:.8,wg:1,vol:1.6,ql:1.3,bw:1,g:["Parts in stock","Stockpile Parts","Chips run out without warning. A full warehouse keeps you shipping.",.035],k:["Chip shortage",{t:"A chip shortage hit. {co} had parts stacked to the ceiling and took the rivals' customers.",rev:.1,brand:6,conf:4},{t:"A chip shortage hit. {co} paid extra and kept most orders moving.",rev:-.04},{t:"A chip shortage hit. {co} had nothing to build with for months.",rev:-.18,brand:-6,conf:-10,stress:6}]},
 {id:"digital",name:"Software and games",dm:1.1,rn:.3,wg:1.8,vol:1.8,ql:1.2,bw:1.2,g:["Code quality","Fix the Bugs","Nobody notices good code until it's gone.",.03],k:["Traffic spike",{t:"Millions showed up at once and {co} didn't even blink.",rev:.09,brand:7},{t:"{co} went down for an afternoon. People made jokes.",brand:-3},{t:"{co} went down for a week and lost everyone's files.",rev:-.14,brand:-14,conf:-10,stress:7}]},
 {id:"pharma",name:"Medicine",dm:1.06,rn:.8,wg:1.2,vol:.6,ql:1.4,bw:.7,g:["Lab standards","Clean Up the Lab","Regulators read every page of the logbook.",.025],k:["Regulator's audit",{t:"The regulator found nothing wrong at {co}, and looked twice.",brand:5,conf:6},{t:"The regulator sent {co} a stern letter.",stress:2,conf:-2},{t:"The regulator halted a production line at {co}.",rev:-.13,brand:-10,conf:-12,stress:6}]},
 {id:"factory",name:"Manufacturing",dm:1.02,rn:.8,wg:1.2,vol:1.2,ql:1.2,bw:1,g:["Factory safety","Safety Overhaul","New guards, new brakes, no lost fingers.",.025],k:["Safety test",{t:"{co} got top marks in the crash tests.",brand:9,conf:4},{t:"{co} passed its safety test. Barely.",stress:1},{t:"{co} had to recall thousands after a safety failure.",rev:-.13,brand:-13,conf:-10,karma:-2}]},
 {id:"site",name:"Building and energy",dm:1.08,rn:.9,wg:1.2,vol:1.7,ql:.8,bw:.6,g:["Site safety","Safety Training","Hard hats only work when people wear them.",.02],k:["Site visit",{t:"Inspectors called {co} the safest site in the country.",conf:5,mor:5,cap:.02},{t:"Inspectors found loose railings at {co}. You fixed them.",cap:-.01},{t:"There was an accident at {co}. Work stopped for months.",rev:-.14,mor:-14,brand:-8,karma:-4,stress:7}]},
 {id:"farm",name:"Farming and fishing",dm:1.04,rn:.5,wg:.9,vol:1.5,ql:1.1,bw:.7,g:["Weather cover","Prepare for Weather","Storm shelters, irrigation and a bit of insurance.",.025],k:["Wild weather",{t:"A storm flattened the region. {co} was ready and sold at top prices.",rev:.1,mood:2},{t:"The weather was rough, and {co} lost a little.",rev:-.04},{t:"The weather wiped out half the season at {co}.",rev:-.2,mor:-5,stress:6}]},
 {id:"move",name:"Transport",dm:1.05,rn:.9,wg:1.3,vol:1.1,ql:1,bw:.9,g:["Fleet condition","Service the Fleet","Breakdowns always pick the worst day.",.025],k:["Peak season",{t:"Peak season ran like clockwork at {co}.",rev:.06,brand:6},{t:"A few breakdowns slowed {co} in peak season.",rev:-.03},{t:"Half the fleet at {co} broke down in peak season.",rev:-.13,brand:-11,conf:-6,stress:5}]},
 {id:"fun",name:"Entertainment",dm:1.1,rn:1.2,wg:1,vol:1.7,ql:1,bw:1.5,g:["Fresh ideas","Dream Up Something New","People get bored. Give them a reason to come back.",.03],k:["Big season",{t:"{co} had the hit of the year.",rev:.11,brand:9,fame:2,mood:3},{t:"{co} had a quiet season.",rev:-.01},{t:"Nobody came. {co} was last year's news.",rev:-.13,brand:-9,mood:-3}]}
];
// id | name | icon | art | startup cost | place | roles | main products and typical prices | kind | personality | overrides
const BIZ_IND=[
 "foodtruck|Food Truck|car|job_delivery|90000|truck|Cook,Cashier,Driver|Tacos:12,Burgers:11,Loaded Fries:8|food|Cheap to start. Rain is your enemy.|vol:1.1,rn:.6",
 "bakery|Bakery|cup|job_baker|210000|bakery|Baker,Decorator,Cashier|Sourdough:9,Cupcakes:5,Wedding Cakes:450|food|Up at 4 a.m., loved by the whole street.|bw:1.1",
 "icecream|Ice Cream Parlor|cup|job_ice_cream|180000|parlor|Scooper,Churner,Cashier|Sundaes:8,Milkshakes:7,Ice Cream Cakes:38|food|Summer pays for winter.|vol:1.4",
 "health|Health Food Store|leaf|groceries|320000|store|Stocker,Cashier,Nutrition Guide|Smoothies:9,Granola:8,Vitamins:22|food|Fussy customers who pay for quality.|ql:1.6",
 "pizzeria|Pizzeria|cup|job_pizza_delivery|340000|pizzeria|Pizza Cook,Server,Driver|Pepperoni Pie:18,Calzones:14,Garlic Knots:7|food|Steady money and a lot of cardboard.|vol:.5",
 "coffee|Coffee House|cup|job_barista|380000|cafe|Barista,Baker,Cashier|Espresso:5,Cold Brew:6,Pastries:5|food|People need it every single day.|",
 "chocolate|Chocolate Maker|gift|gift_wrapped|640000|workshop|Chocolatier,Packer,Clerk|Truffles:28,Chocolate Bars:6,Gift Boxes:45|food|Quality is everything, and February is madness.|ql:1.7,rn:1",
 "steakhouse|Steakhouse|cup|hobby_cooking|1300000|restaurant|Chef,Server,Host|Ribeye:62,Lobster Tail:75,Chef's Tasting:140|food|One great chef away from fame.|ql:1.8,wg:1.4,dm:1.12",
 "fastfood|Fast Food Chain|cup|job_cashier|1800000|restaurant|Fry Cook,Cashier,Manager|Combo Meals:11,Chicken Sandwiches:8,Kids' Meals:6|food|Brand first, food second.|bw:1.5,ql:.7",
 "softdrinks|Soft Drinks|cup|job_stocker|3400000|bottling plant|Mixer,Bottler,Driver|Cola:3,Energy Drinks:4,Sparkling Water:2|food|You are really selling the logo.|bw:2,ql:.5,rn:.8",
 "cannabis|Cannabis Dispensary|leaf|sprout|450000|dispensary|Budtender,Grower,Trimmer|Gummies:28,Brownies:12,Pre-rolls:15|license|Calm customers, nervous lawyers.|vol:1.1",
 "brewery|Brewery|cup|beer|600000|brewery|Brewer,Bartender,Bottler|Lager:8,Pale Ale:9,Cider:8|license|Regulars for life if the beer is good.|ql:1.4",
 "nightclub|Nightclub|party|party_popper|1500000|club|Bartender,DJ,Bouncer|VIP Tables:600,Cover Charge:25,Cocktails:16|license|The hottest place in town, until it isn't.|vol:2,bw:1.7,dm:1.12",
 "distillery|Distillery|cup|flask|2800000|distillery|Distiller,Cooper,Bottler|Whiskey:45,Gin:32,Spiced Rum:28|license|Patience in a barrel.|vol:.5",
 "casino|Casino|dice|slots_machine|52000000|casino|Dealer,Bartender,Pit Boss|Slot Play:40,Table Games:120,High-Roller Suites:2500|license|The house usually wins. The regulators always watch.|rn:.9,bw:1.4",
 "flowers|Florist|leaf|club_gardening|130000|shop|Florist,Driver,Clerk|Bouquets:45,Wreaths:60,Houseplants:25|shop|Weddings, funerals and apologies.|ql:1.2",
 "gift|Gift Shop|gift|gift|150000|shop|Clerk,Wrapper,Buyer|Candles:18,Keepsakes:25,Greeting Cards:6|shop|December is the whole year.|vol:1.3",
 "novelty|Novelty Shop|party|prank|250000|shop|Clerk,Demonstrator,Buyer|Prank Kit:14,Party Hats:7,Magic Set:30|shop|Fads come fast and leave faster.|vol:1.8,dm:1.1",
 "books|Bookstore|book|books|260000|store|Bookseller,Buyer,Clerk|Novels:18,Cookbooks:32,Comics:12|shop|Small profits, loyal readers.|vol:.5",
 "toys|Toy Maker|gift|play_together|520000|workshop|Toymaker,Painter,Packer|Wooden Trains:28,Plush Animals:20,Puzzles:16|shop|Children are honest critics.|rn:.9,ql:1.2",
 "romance|Romance Shop|heart|heart_pink|560000|shop|Clerk,Stylist,Buyer|Massage Oils:18,Couples Games:24,Silk Blindfolds:15|shop|Everyone says they came in by accident.|vol:.7",
 "pets|Pet Supply|paw|pet_store|700000|store|Groomer,Clerk,Stocker|Kibble:35,Chew Toys:12,Pet Beds:55|shop|People skip lunch before the dog does.|vol:.5",
 "sports|Sporting Goods|run|soccer_ball|850000|store|Fitter,Clerk,Buyer|Rackets:90,Running Shoes:110,Yoga Mats:30|shop|January is packed. March is quiet.|vol:1.2",
 "music|Music Store|music|guitar_acoustic|950000|store|Luthier,Clerk,Teacher|Guitars:450,Keyboards:380,Drum Kits:700|shop|A lot of people just want to play the display guitar.|ql:1.3",
 "furniture|Furniture Store|home|shop_furniture|1900000|showroom|Carpenter,Mover,Salesperson|Sofas:900,Dining Tables:650,Bookshelves:180|shop|When houses sell, so do sofas.|vol:1.3,ql:1.1",
 "kitchen|Kitchenware|wrench|hobby_cooking|2200000|warehouse|Designer,Packer,Sales Rep|Skillets:60,Blenders:90,Knife Sets:130|shop|Boring, useful and hard to kill.|vol:.6,rn:1",
 "grocery|Grocery Store|bag|cart|2600000|store|Stocker,Butcher,Cashier|Fresh Produce:14,Ready Meals:9,Deli Platters:40|shop|Tiny margins, but everybody eats.|vol:.3,dm:1.04",
 "lingerie|Lingerie Boutique|bag|shop_wardrobe|420000|boutique|Stylist,Cashier,Tailor|Robes:60,Sleepwear:45,Intimates Set:70|style|Confidence, sold by the inch.|",
 "eyewear|Eyewear|spark|acc_sunglasses|480000|store|Optician,Fitter,Cashier|Sunglasses:120,Reading Glasses:60,Blue-Light Glasses:75|style|Half fashion, half necessity.|vol:.8",
 "shoes|Sneaker Brand|run|sneaker|690000|studio|Designer,Cobbler,Clerk|High-Tops:140,Running Flats:120,Slides:40|style|One famous pair of feet changes everything.|bw:2.2,vol:1.8",
 "beauty|Beauty Supply|spark|salon_dye|780000|store|Colorist,Clerk,Stocker|Shampoo:12,Lipstick:16,Face Cream:30|style|Every video is a free ad or a disaster.|",
 "clothing|Clothing Outlet|bag|shirt_blue|1100000|outlet|Cashier,Tailor,Stocker|Jeans:50,Hoodies:42,Winter Coats:120|style|Guess next season right and you're a genius.|bw:1.3",
 "perfume|Perfume House|spark|salon_facial|1200000|lab|Perfumer,Bottler,Sales Associate|Eau de Parfum:95,Body Mist:28,Scented Soap:12|style|Mostly water, entirely image.|bw:2.2,ql:.6",
 "jewelry|Jeweler|ring|ring|1600000|showroom|Goldsmith,Sales Associate,Appraiser|Rings:900,Watches:600,Necklaces:700|style|Love is good for business.|vol:1.1,ql:1.4",
 "watches|Luxury Watches|clock|watch_gold|4200000|atelier|Watchmaker,Engraver,Sales Associate|Dress Watches:6500,Dive Watches:8200,Pocket Watches:4800|style|The slower you make them, the more they want one.|ql:1.8,vol:1.2",
 "cleaning|Cleaning Service|spark|job_cleaner|110000|office|Cleaner,Driver,Scheduler|Deep Cleans:220,Weekly Visits:90,Office Contracts:1800|service|Not glamorous. Always needed.|vol:.4",
 "tattoo|Tattoo Studio|pencil|hobby_painting|160000|studio|Artist,Piercer,Receptionist|Sleeves:1800,Small Tattoos:180,Piercings:60|service|Your work walks around town forever.|ql:1.9",
 "salon|Hair Salon|scissors|salon_barber|240000|salon|Stylist,Colorist,Receptionist|Haircuts:45,Color Jobs:130,Blowouts:55|service|Half haircuts, half therapy.|",
 "daycare|Daycare|baby|job_babysitter|280000|center|Teacher,Cook,Aide|Full-Day Care:9000,After-School Care:3200,Summer Camp:1400|service|Parents never miss a payment, or a mistake.|vol:.3,ql:1.6",
 "carwash|Car Wash|car|job_car_wash|360000|car wash|Washer,Detailer,Cashier|Full Wash:22,Wax and Detail:160,Monthly Pass:35|service|Muddy weeks are good weeks.|wg:.9,rn:1.4,vol:1",
 "security|Security Firm|shield|job_security_guard|750000|office|Guard,Dispatcher,Installer|Alarm Systems:650,Night Guards:4200,Bodyguards:12000|service|Fear is a steady customer.|",
 "spa|Day Spa|heart|salon_spa_day|820000|spa|Massage Therapist,Esthetician,Receptionist|Massages:110,Facials:95,Mud Baths:80|service|Everyone is relaxed except you.|vol:.9,bw:1.3",
 "gym|Gym|muscle|dumbbell|900000|gym|Trainer,Receptionist,Cleaner|Memberships:480,Personal Training:900,Yoga Classes:220|service|Most members never come. That's the business.|wg:1.1,rn:1.6",
 "funeral|Funeral Home|leaf|tombstone|900000|funeral home|Director,Embalmer,Driver|Caskets:2400,Cremations:1200,Memorials:650|service|Demand never dies.|vol:.15,dm:1.05",
 "vet|Veterinary Clinic|paw|pet_vet|1000000|clinic|Veterinarian,Vet Tech,Receptionist|Pet Checkups:85,Pet Vaccines:45,Pet Surgeries:1400|service|Patients who can't tell you what hurts.|ql:1.5",
 "dental|Dental Clinic|tooth|tooth|1400000|clinic|Dentist,Hygienist,Receptionist|Cleanings:140,Whitening:380,Implants:3200|service|Nobody wants to come, and everybody has to.|vol:.4",
 "hotel|Hotel|home|job_hotel_desk|7500000|hotel|Front Desk Clerk,Housekeeper,Concierge|Standard Rooms:140,Suites:420,Weddings:9500|service|Full in summer, echoing in winter.|vol:1.4,rn:1.3,wg:1.4",
 "drones|Drones|bolt|helicopter|5200000|lab|Engineer,Pilot,Assembler|Camera Drones:850,Racing Drones:420,Cargo Drones:7200|tech|Everyone wants one until it's in a tree.|vol:2",
 "robotics|Robotics|bolt|club_robotics|9000000|lab|Engineer,Assembler,Programmer|Home Helper:4000,Delivery Bot:6500,Robot Arm:9000|tech|The future, slightly behind schedule.|vol:1.8,ql:1.5",
 "electronics|Consumer Electronics|bolt|shop_gadget|14000000|factory|Engineer,Assembler,Tester|Headphones:130,Tablets:380,Smart Speakers:90|tech|Last year's model is worth nothing.|",
 "batteries|Battery Maker|bolt|job_electrician|16000000|factory|Chemist,Technician,Tester|Phone Batteries:35,Home Batteries:7800,Car Batteries:160|tech|Everything runs on it. Some of it catches fire.|vol:1.1,ql:1.6",
 "consoles|Game Consoles|dice|controller|20000000|factory|Engineer,Assembler,Designer|Home Consoles:480,Handhelds:290,Controllers:65|tech|Sold out by noon or stacked in a warehouse.|bw:1.8,vol:2,dm:1.14",
 "phones|Smartphones|bolt|phone|26000000|factory|Engineer,Assembler,Designer|Flagship Phones:950,Budget Phones:240,Foldables:1600|tech|Fans will queue overnight if they love you.|bw:1.7",
 "chips|Semiconductors|bolt|gear|70000000|plant|Chip Designer,Technician,Tester|Phone Chips:60,Memory Chips:40,Car Chips:85|tech|When the others run out, they call you.|vol:2,bw:.4,ql:1.6,dm:1.14",
 "apps|App Startup|spark|hobby_coding|850000|office|Programmer,Designer,Support Rep|Dating App:90,Budget App:45,Fitness App:70|digital|Nothing, nothing, nothing, everything.|vol:2.2,dm:1.14",
 "games|Game Studio|dice|clique_gamers|1700000|studio|Programmer,Artist,Tester|Racing Game:60,Fantasy Game:70,Puzzle Game:10|digital|Three years of work, one weekend of reviews.|vol:2.2,ql:1.7,dm:1.14",
 "cyber|Cybersecurity|lock|hack|2900000|office|Analyst,Programmer,Support Rep|Firewalls:1800,Password Vault:60,Security Audits:9000|digital|Every leak at a rival is a sales call.|vol:1.1,bw:1",
 "software|Business Software|chart|laptop_code|3800000|office|Programmer,Designer,Support Rep|Payroll Suite:1200,Design Tools:480,Inventory System:2400|digital|Customers complain for decades and never leave.|vol:.7,bw:.7",
 "streaming|Streaming Service|film|live_stream|24000000|office|Engineer,Curator,Support Rep|Basic Plan:96,Premium Plan:180,Sports Pass:240|digital|One big show from boom, one price rise from bust.|bw:1.8",
 "ai|Artificial Intelligence|spark|brain|45000000|lab|Researcher,Engineer,Labeler|Chat Assistant:240,Image Maker:120,Meeting Helper:180|digital|Everyone wants in. Nobody knows the price.|vol:2.6,dm:1.18",
 "vitamins|Supplements|pill|pills_blue|2400000|plant|Mixer,Packer,Sales Rep|Protein Powder:45,Multivitamins:20,Sleep Gummies:24|pharma|Big promises in small print.|bw:1.8,ql:.7",
 "meddev|Medical Devices|heart|heartbeat|18000000|plant|Engineer,Technician,Sales Rep|Pacemakers:9500,Hearing Aids:1800,Glucose Monitors:120|pharma|Slow to win a hospital, slower to lose one.|vol:.4,rx:1",
 "pharma|Pharmaceuticals|pill|pills|32000000|plant|Chemist,Lab Tech,Sales Rep|Allergy Pills:18,Pain Relief:14,Sleep Aid:16|pharma|Steady pills, and trials that can change everything.|rx:1",
 "biotech|Biotech|heart|dna|40000000|lab|Geneticist,Lab Tech,Statistician|Gene Tests:190,Insulin:90,Flu Shots:40|pharma|You live and die by the next trial.|vol:1.3,rx:1",
 "bikes|Bicycle Maker|run|bike_road|950000|workshop|Welder,Mechanic,Designer|Road Bikes:900,Mountain Bikes:1100,Electric Bikes:1900|factory|High fuel prices are good news.|vol:1.1",
 "paper|Paper Company|doc|clipboard|2000000|warehouse|Sales Rep,Packer,Accountant|Copy Paper:40,Envelopes:12,Cardstock:28|factory|The office of the future keeps printing things.|vol:.3,ql:.6",
 "boats|Boat Builder|vehicle|speedboat|10000000|shipyard|Welder,Carpenter,Designer|Fishing Boats:28000,Speedboats:65000,Sailing Yachts:240000|factory|First thing people buy rich, first thing they sell broke.|vol:2",
 "motorcycles|Motorcycles|car|bike_electric|12000000|factory|Engineer,Welder,Designer|Cruisers:14000,Dirt Bikes:6500,Scooters:3200|factory|Riders tattoo the logo if you earn it.|bw:1.9",
 "cars|Car Manufacturer|car|car_blue|80000000|factory|Engineer,Welder,Designer|Compact Cars:24000,Pickup Trucks:42000,Electric Cars:48000|factory|One bad brake can sink a good decade.|ql:1.5",
 "planes|Aircraft Maker|plane|plane_business_jet|95000000|hangar|Engineer,Welder,Test Pilot|Small Planes:420000,Business Jets:2400000,Seaplanes:780000|factory|Orders come years ahead. So do the lawsuits.|vol:.8,ql:1.7",
 "rockets|Rocket Company|star|movie_scifi|120000000|launch site|Engineer,Welder,Astronaut|Satellite Launches:1500000,Space Tourism:250000,Cargo Flights:900000|factory|Most of them come back down where you planned.|vol:2.2,bw:1.6,dm:1.1",
 "construction|Construction|hammer|hardhat|3000000|yard|Builder,Foreman,Crane Operator|Kitchen Remodels:38000,New Houses:310000,Garages:45000|site|Booms, busts and permits.|",
 "solar|Solar Power|sun|sun|5500000|solar farm|Installer,Electrician,Sales Rep|Roof Panels:16000,Community Plans:1400,Home Chargers:900|site|Governments change their minds a lot.|vol:1.4",
 "mining|Mining|hammer|job_welder|38000000|mine|Miner,Geologist,Driver|Gold:1900,Copper:9,Rough Diamonds:2600|site|You dig until you're rich or tired.|vol:2",
 "oil|Oil and Gas|bolt|fire|85000000|rig|Driller,Geologist,Diver|Crude Oil:75,Natural Gas:40,Jet Fuel:110|site|Prices swing with the news.|vol:2.6,dm:1.14",
 "farm|Farm|leaf|home_farmhouse|1150000|farm|Farmhand,Tractor Driver,Buyer|Sweet Corn:4,Pumpkins:8,Free-Range Eggs:6|farm|You check the sky before the bank.|",
 "fishing|Fishing Fleet|vehicle|fishing_rod|1250000|harbor|Captain,Deckhand,Packer|Tuna:22,Shrimp:14,Crab Legs:36|farm|Cold hands and good stories.|vol:1.8,dm:1.07",
 "ranch|Cattle Ranch|leaf|horse_ranch|2300000|ranch|Rancher,Vet Tech,Driver|Beef:14,Milk:4,Leather:60|farm|A lot of land and a lot of mouths.|vol:1",
 "winery|Winery|leaf|wine|6000000|vineyard|Winemaker,Picker,Taster|Red Wine:24,White Wine:20,Sparkling Wine:35|farm|A good year is remembered for fifty.|ql:1.9,bw:1.3",
 "taxi|Taxi Company|car|sport_yellow|430000|garage|Driver,Dispatcher,Mechanic|City Rides:24,Airport Rides:65,Party Buses:480|move|Rush hour is money.|vol:.8",
 "delivery|Delivery Service|car|job_mail_carrier|580000|depot|Driver,Dispatcher,Packer|Same-Day Boxes:12,Grocery Drops:9,Furniture Drops:85|move|Everyone wants it yesterday.|",
 "trucking|Trucking|car|pickup_white|1350000|depot|Driver,Dispatcher,Mechanic|Long Hauls:3200,Local Runs:280,Moving Jobs:1400|move|Long roads and thin margins.|vol:.7",
 "cruise|Cruise Line|vehicle|cruise_ship|55000000|ship|Captain,Entertainer,Cook|Week at Sea:1200,Island Hops:650,World Voyages:14000|move|Buffets by day, lawsuits by night.|vol:1.6,ql:1.3",
 "airline|Airline|plane|plane_jet|65000000|hub|Pilot,Flight Attendant,Mechanic|Economy Seats:210,First-Class Seats:1400,Air Cargo:900|move|Fuel, fog and furious passengers.|vol:1.8",
 "arcade|Arcade|dice|job_arcade|310000|arcade|Attendant,Technician,Cashier|Token Packs:15,Birthday Parties:320,Laser Tag:18|fun|Loud, sticky and beloved.|vol:1.1",
 "publishing|Publisher|book|memoir_book|600000|office|Editor,Illustrator,Publicist|Thrillers:16,Children's Books:14,Magazines:7|fun|One bestseller pays for ninety flops.|rn:.6",
 "bowling|Bowling Alley|party|bowling|1050000|alley|Attendant,Mechanic,Cashier|Lane Rentals:30,League Nights:140,Shoe Rentals:6|fun|League night never misses.|vol:.7,bw:.9",
 "recordlabel|Record Label|music|microphone|1900000|studio|Talent Scout,Producer,Publicist|Vinyl:32,Tour Tickets:85,Band Merch:35|fun|You bet on people, and people are strange.|vol:2.2,dm:1.14",
 "cinema|Movie Theater|film|popcorn|2700000|theater|Projectionist,Usher,Cashier|Movie Tickets:14,Popcorn Buckets:9,Private Screenings:600|fun|The film sells the ticket. The popcorn pays the rent.|vol:1.4",
 "themepark|Theme Park|party|balloon|48000000|park|Ride Operator,Performer,Mechanic|Day Tickets:95,Season Passes:260,Fast Passes:45|fun|Joy, lines and very serious engineers.|ql:1.4"
].map(r=>{const [id,name,icon,art,cost,place,roles,types,sect,line,o]=r.split("|"),t=types.split(",").map(x=>x.split(":"));
 return{id,name,icon,art,cost:+cost,place,roles:roles.split(","),types:t.map(x=>x[0]),price:t.map(x=>+x[1]),sect,line,own:Object.fromEntries((o||"").split(",").filter(Boolean).map(x=>{const [k,v]=x.split(":");return[k,+v]}))}});
const BIZ_PRICE=Object.fromEntries(BIZ_IND.flatMap(i=>i.types.map((t,k)=>[t,i.price[k]])));
// Going public: who is in the room, what they ask, and how each answer can land. [text, change in investor demand]
const BIZ_ROAD=[
 {who:"A pension fund manager",q:"Why should teachers trust you with their savings?",a:[{b:"Walk them through the numbers",ps:"smarts",p:.6,ok:["She followed every page and nodded at the last one.",16],bad:["You mixed up two years and she noticed.",-9]},{b:"Tell them how it started",ps:"charm",p:.55,ok:["The room went quiet in a good way.",18],bad:["She checked her watch halfway through.",-8]},{b:"Promise it can't fail",p:.35,ps:"karma",ok:["Somehow, they bought it.",26],bad:["Nobody in that room believes in \"can't\".",-18]}]},
 {who:"A hedge fund partner",q:"What happens when a bigger rival copies you?",a:[{b:"Point to your brand",ps:"brand",p:.5,ok:["He admitted his kids already know the name.",17],bad:["He had never heard of you before today.",-10]},{b:"Say you'll out-work them",ps:"perf",p:.55,ok:["Your track record did the talking.",15],bad:["He had read your track record.",-10]},{b:"Turn the question around",ps:"charm",p:.45,ok:["He laughed, then wrote down a very large number.",22],bad:["He doesn't like games.",-14]}]},
 {who:"A young analyst",q:"Your costs went up last year. Can you explain that?",a:[{b:"Explain every line",ps:"smarts",p:.6,ok:["She stopped typing and smiled.",16],bad:["You ran out of answers before she ran out of lines.",-10]},{b:"Say it was for growth",ps:"perf",p:.55,ok:["The results backed you up.",14],bad:["She asked where the growth was.",-10]},{b:"Blame the last accountant",p:.4,ps:"karma",ok:["Everyone has had one of those.",12],bad:["She used to be an accountant.",-18]}]},
 {who:"An investor in a loud suit",q:"Forget the slides. Why should I be excited?",a:[{b:"Give them a show",ps:"charm",p:.5,ok:["He was standing by the end.",24],bad:["It was a lot. Too much.",-14]},{b:"Pass around the product",ps:"brand",p:.55,ok:["He asked if he could keep it.",16],bad:["It broke in his hands.",-14]},{b:"Stay calm and stick to facts",ps:"smarts",p:.7,ok:["He respected it, a little.",9],bad:["He took a phone call.",-6]}]},
 {who:"A union retirement fund",q:"How do you treat the people who work for you?",a:[{b:"Bring a few of them along",ps:"morale",p:.55,ok:["Your staff said it better than you could.",20],bad:["Your staff said a little too much.",-16]},{b:"Show them the wages",ps:"morale",p:.6,ok:["The numbers were fair and they knew it.",13],bad:["They had heard different numbers.",-10]},{b:"Change the subject",ps:"charm",p:.4,ok:["They let it slide.",6],bad:["They did not let it slide.",-14]}]},
 {who:"A billionaire on a video call",q:"I have four minutes. Go.",a:[{b:"One big idea",ps:"charm",p:.5,ok:["Four minutes became forty.",24],bad:["The call dropped. It may not have been an accident.",-10]},{b:"Three quick numbers",ps:"smarts",p:.6,ok:["\"Good numbers,\" and the screen went dark.",15],bad:["One of them was wrong.",-12]},{b:"Ask for advice",ps:"charm",p:.6,ok:["Rich people love giving advice. Then they pay for it.",13],bad:["\"My advice is to prepare.\"",-8]}]},
 {who:"A cautious banker",q:"What keeps you up at night?",a:[{b:"Be honest about the risks",ps:"smarts",p:.65,ok:["He trusted you more, not less.",14],bad:["You may have been a little too honest.",-10]},{b:"\"Nothing. I sleep great.\"",ps:"charm",p:.4,ok:["He laughed so hard he spilled his water.",18],bad:["He wrote down the word \"reckless\".",-15]},{b:"Talk about your team",ps:"morale",p:.6,ok:["He liked that you weren't doing it alone.",13],bad:["He asked why two of them had just quit.",-10]}]},
 {who:"A room full of reporters",q:"Is this company worth the price, or is it hype?",a:[{b:"Let the results speak",ps:"perf",p:.6,ok:["The headlines were kind.",15],bad:["The results had a lot to answer for.",-11]},{b:"Lean into the hype",ps:"brand",p:.45,ok:["You trended for two days.",25],bad:["You trended for two days. Not like that.",-18]},{b:"Keep it short",p:.75,ps:"karma",ok:["Nothing to misquote.",6],bad:["They wrote about the silence instead.",-6]}]}
];
// name, share of fair value asked, investor demand it takes to sell out
const BIZ_OFFER=[["Low",.85,5],["Fair",1,30],["High",1.15,52],["Sky-high",1.35,78]];
// Things a boss knows before the market does: [the secret, what everyone hears later, smallest and largest move in %]
const BIZ_TIPS=[
 ["A huge customer is about to cancel.","The company's biggest customer walked away.",-32,-16],["A factory check found a flaw. A recall is coming.","A large recall was announced.",-35,-18],["This year's costs are far worse than anyone thinks.","Costs came in far above forecasts.",-26,-12],["Your best people are leaving to start a rival.","Half the leadership team left for a rival.",-24,-12],["A regulator is about to open a case.","A regulator opened an investigation.",-30,-14],
 ["You're about to sign the biggest deal in company history.","A record deal was announced.",14,32],["The new product tested better than anything before it.","Early reviews of the new product were glowing.",12,28],["Another company is quietly preparing to bid.","A takeover rumor sent traders running.",15,35],["A rival is about to pull out of the market.","The main rival gave up and closed.",12,26],["The government is about to order from you for years.","A long government contract was announced.",14,30]
];
// Drug trials, for companies that make medicine. b lift in demand while the patent lasts, p odds of each phase, c cost of each phase.
const BIZ_RX=[{n:"everyday problem",w:["hay fever","sore knees","heartburn","snoring"],b:.15,p:[.8,.65,.75],c:[.02,.04,.06]},{n:"serious illness",w:["asthma","diabetes","severe migraines","arthritis"],b:.3,p:[.7,.5,.7],c:[.04,.08,.1]},{n:"long shot",w:["memory loss","deafness","paralysis","a rare blood disease"],b:.7,p:[.55,.4,.6],c:[.07,.14,.2]}];
const bizInd=id=>BIZ_IND.find(x=>x.id===id);
// "a Brewery", but "a Pharmaceuticals company"; "factories", not "factorys".
const bizKind=i=>(/^[AEIO]/.test(i.name)?"an ":"a ")+i.name+(/^(pets|sports|kitchen|beauty|electronics|pharma|chips|robotics|softdrinks|eyewear|watches|drones|consoles|phones|cyber|software|ai|vitamins|meddev|biotech|motorcycles|construction|solar|mining|oil|trucking)$/.test(i.id)?" company":""),bizPlaces=i=>i.place.endsWith("y")?i.place.slice(0,-1)+"ies":i.place+"s";
const bizSect=i=>{const s=BIZ_SECT.find(x=>x.id===i.sect),p=BIZ_PLAY[i.id]?.sect;return p?{...s,...p}:s},bizT=(i,k)=>i.own[k]??bizSect(i)[k]??1,bizUp=b=>b.up??60;
const BIZ_A="Copper Bluebird Harbor Lucky Maple Sunny North Velvet Iron Wild Golden Juniper".split(" "),BIZ_B="Lane Yard Collective Works Supply Corner Brothers House Depot Company".split(" ");
const BIZ_BRAND="Original Classic Daydream Midnight Sunrise Deluxe Homestyle Signature Big-Time Little".split(" "),BIZ_SUP="Northfield Kettleman Orchard Bright&Co Palmetto Ridgeway Halvorsen Quince".split(" ");
// A company keeps the prices of the country it was started in, wherever its owner lives now.
const bizPx=v=>Math.round(v*(COUNTRY_INFO[C().biz?.at||C().country]||CI()).col);
const BIZ_COMP=[["Very low",.7],["Low",.85],["Average",1],["Good",1.2],["Excellent",1.45]];
const BIZ_TEAM=[["Pizza night",60],["Bowling",90],["Comedy club",130],["Baseball game",180],["Escape room",220],["Go-karts",300],["Skydiving",650],["Weekend retreat",1400]];
const bizName=id=>BIZ_PLAY[id]?.names?.()||pick(BIZ_A)+" "+pick(BIZ_B);
// What one location of an ordinary, decently run company earns a year in this market. Sellers price their companies on it.
const bizTypical=(i,m)=>Math.round(bizPx(i.cost)*Math.max(.05,(.7*bizT(i,"dm")*(.3+m.d[i.id]/100*1.4)*(1.3-m.c[i.id]/100*.6)*BIZ_TYP-.12*bizT(i,"wg")-.06*bizT(i,"rn"))*.8));
const BIZ_TYP=.72;
// Demand and competition move each year and are shared by the industry list, listings and your company.
function bizMarket(){
 const c=C(),who=c.first+c.last;let m=S.bizM;const last=BIZ_IND.at(-1).id;
 if(m&&m.d[last]==null)for(const i of BIZ_IND)if(m.d[i.id]==null){m.d[i.id]=ri(8,98);m.c[i.id]=ri(10,92);(m.n||(m.n={}))[i.id]=ri(-20,20)}
 if(!m||m.age!==c.age||m.who!==who){const old=m&&m.who===who?m:null,edge=v=>Math.max(5,Math.min(98,Math.round(v))),next=v=>old?edge(v+(50-v)*.12):null;
  m=S.bizM={age:c.age,who,at:c.biz?.at||c.country,d:{},c:{},n:{},sale:[],mood:old?edge(old.mood+(50-old.mood)*.2+ri(-25,25)):ri(10,90)};
  // Demand drifts from last year's level instead of jumping. n holds next year's push, which a consultant can read.
  for(const i of BIZ_IND){m.d[i.id]=old?edge(next(old.d[i.id])+(old.n?.[i.id]??ri(-20,20))):ri(8,98);m.c[i.id]=old?edge(next(old.c[i.id])+ri(-14,14)):ri(10,92);m.n[i.id]=Math.round(ri(-20,20)*bizT(i,"vol"))}
  const pool=BIZ_IND.slice();for(let n=0;n<14;n++){const i=pool.splice(ri(0,pool.length-1),1)[0],locs=pick([1,1,1,2,2,3,5]),net=Math.round(bizTypical(i,m)*locs*(ri(90,110)/100));
   m.sale.push({id:n,ind:i.id,name:bizName(i.id),locs,net,rev:Math.round(net*(ri(24,34)/10)),price:Math.round((net*5+bizPx(i.cost)*locs*.55)*ri(105,122)/100000)*1000,capital:Math.round(bizPx(i.cost)*.25*locs),sold:false})}}
 return m
}
function bizStop(){const c=C();return c.age<18?"You must be 18 to run a company.":c.prison?"You can't run a new company from prison.":c.fugitive?"Nobody will do business with a fugitive.":c.retired?"You're retired.":c.biz?C().biz.hired?"You already run a company. Step down first.":"You already run a company. Sell it first.":null}
const bizPrice=t=>BIZ_PRICE[t]||20;
/* Whole dollars, and never free: a cheap country would otherwise round a $2 drink to nothing. */
const bizBase=type=>Math.max(1,bizPx(bizPrice(type)));
// Where food comes from: name, what people say about it, quality, unit cost as a share of the usual price, and for snack counters: what it costs, what guests spend, reputation a year.
const FOOD_SUP={cheap:["Dented Can Discount","Very cheap. Don't ask what's in it.",20,.2,.6,.85,-5],basic:["Everyday Kitchen Supply","Fine. Nobody has ever written home about it.",52,.33,1,1,0],fresh:["Morning Market Farms","Picked this morning, and it tastes like it.",76,.42,1.35,1.1,3],best:["Silver Ladle Provisions","The very best. Every egg has a name.",96,.53,1.9,1.18,6]};
const foodInd=i=>i.sect==="food"||i.id==="grocery",foodType=type=>BIZ_IND.some(i=>foodInd(i)&&i.types.includes(type)),foodCut=(b,k)=>1-(b?.deal?.[k]||0)/100;
const foodCost=(b,type,k)=>Math.round(bizBase(type)*FOOD_SUP[k][3]*foodCut(b,k)*100)/100,foodSup=(b,type,k)=>({name:FOOD_SUP[k][0],q:FOOD_SUP[k][2],cost:foodCost(b,type,k),tier:k});
// How good the food is on average, or null for a company that serves none.
const foodQ=b=>b.play?.snacks?FOOD_SUP[b.play.sup||"basic"][2]:foodInd(bizInd(b.ind))&&b.products.length?b.products.reduce((t,p)=>t+p.sup.q,0)/b.products.length:null;
function bizSupplier(type){if(foodType(type))return foodSup(null,type,pick(["basic","basic","fresh"]));const q=ri(25,98),base=bizBase(type);return{name:pick(BIZ_SUP)+" "+pick(["Wholesale","Supply","Makers","Trading"]),q,cost:Math.round(base*(.27+q/100*.2+ri(-4,4)/100)*100)/100}}
function bizProduct(type,used){let brand,tries=0;do{brand=pick(BIZ_BRAND)+" "+type;if(++tries>30)brand+=" "+(tries-29)}while(used.has(brand));used.add(brand);return{id:uid(),name:brand,type,price:bizBase(type),sup:bizSupplier(type),units:0,sales:0,rating:null,q:0}}
function bizStaff(ind,n){return Array.from({length:n},(_,k)=>({id:uid(),name:pick(ACTOR_FIRST)+" "+pick(ACTOR_LAST),role:bizInd(ind).roles[k%3],morale:ri(35,75),skill:ri(30,90)}))}
const bizWage=(b,k=b.comp)=>{const i=bizInd(b.ind);return Math.round(bizPx(i.cost)*.03*bizT(i,"wg")*BIZ_COMP[k][1]*(b.play&&bizPlay(b)?.pay?.(b)||1))};
// Past six locations each new one brings its own crew of four; you only manage the named core team.
const BIZ_MAXLOC=1000000,bizCore=b=>Math.min(b.locs,6),bizHeads=b=>b.staff.length+4*Math.max(0,b.locs-6);
const bizPayroll=b=>bizWage(b)*bizHeads(b);
const bizRent=b=>{const i=bizInd(b.ind);return Math.round(Math.round(bizPx(i.cost)*.06*bizT(i,"rn"))*b.locs*(b.play&&bizPlay(b)?.rent?.(b)||1))};
// A private company grows on its own money: every new location costs more than the last, and only so many can open in a year. The stock market pays for speed, and only the very biggest pay more for the last good spots.
const bizOpenCost=b=>Math.round(bizPx(bizInd(b.ind).cost)*(b.pub?Math.max(1,Math.pow(b.locs/10,.25)):1+.08*(b.locs-1))*(b.play&&bizPlay(b)?.open?.(b)||1));
const bizOpened=b=>b.openAge===C().age?b.openN||0:0,bizPace=b=>{const n=b.locs-bizOpened(b);return b.pub?Math.max(10,n):Math.max(2,Math.ceil(n*.25))},bizOpenLeft=b=>bizPlay(b)?.fixed?0:Math.max(0,bizPace(b)-bizOpened(b));
function bizOpen(b,n,cost){const a=C().age;b.openN=bizOpened(b)+n;b.openAge=a;b.capital-=cost*n;b.locs+=n}
const bizMorale=b=>b.staff.length?Math.round(b.staff.reduce((n,s)=>n+s.morale,0)/b.staff.length):0;
// Drugs still under patent lift demand for everything the company sells.
const bizPat=b=>(b.pat||[]).reduce((t,x)=>t+(x.until>C().age?x.b:0),0);
// How many units a year the market will take of one product at its current price.
const bizRoles=b=>new Set(b.staff.map(s=>s.role)).size;
const bizBrand=(b,d)=>{b.brand=Math.max(-50,Math.min(100,Math.round((b.brand||0)+d)))};
const bizConf=(b,d)=>{if(b.pub)b.pub.conf=clamp(b.pub.conf+d);if(b.hired)b.board=clamp((b.board??60)+d)};
// What you really take home each year, for banks and the money screen.
// No salary while you're in prison or on the run. Dividends still reach you as an owner.
const bizTake=b=>C().prison||C().fugitive||b.run?0:Math.min(b.salary,bizPayMax(b));
const bizUnit=n=>n%1?money(Math.floor(n))+"."+String(Math.round(n%1*100)).padStart(2,"0"):money(n);
// Every company you have run is remembered on your gravestone.
function bizGone(how){const c=C(),b=c.biz;if(!b)return;(c.bizPast||(c.bizPast=[])).push({name:b.name,ind:b.ind,years:b.years,how,age:c.age,...(b.hired?{hired:1}:{})});if(b.heat&&how!=="went under")c.bizHeat={name:b.name,age:c.age,...(b.hired?{hired:1}:{})};c.biz=null}
function bizFallout(d,conf,line){const b=C().biz;if(!b)return;bizBrand(b,d);bizConf(b,conf);write(line+b.name+". Brand "+(d>0?"+":"−")+Math.abs(d)+(b.pub?", confidence −"+Math.abs(conf):"")+".")}
// Keep production at the same share of demand when something else changes.
function bizReplan(b,fn){const was=b.products.map(p=>bizDemandUnits(b,p));fn();b.products.forEach((p,k)=>{if(was[k]>0)p.units=Math.round(p.units*bizDemandUnits(b,p)/was[k])})}
// Know-how, 0 to 100: smarts, what you studied and years in charge. 24 is an ordinary person with no degree; a sharp owner with an MBA and the right field is near 100.
const BIZ_STUDY={food:["Culinary arts"],license:["Chemistry","Law & Policy","Law"],shop:["Psychology","Economics"],style:["Fine Arts"],service:["Psychology"],tech:["Engineering","Computer Science","Software"],digital:["Computer Science","Software"],pharma:["Biology","Chemistry","Medicine","Pharmacy","Nursing"],factory:["Engineering","Skilled trades"],site:["Engineering","Skilled trades"],farm:["Biology","Veterinary medicine"],move:["Engineering","Skilled trades"],fun:["Fine Arts","Journalism"],
 vet:["Veterinary medicine"],dental:["Dentistry"],security:["Criminal Justice","Law enforcement"],daycare:["Education","Psychology"],books:["Education","Journalism"],publishing:["Journalism","Education"],health:["Nursing","Biology"]};
const bizStudy=i=>BIZ_STUDY[i.id]||BIZ_STUDY[i.sect];
function bizKnowRows(i){const c=C(),D=c.ed.degrees,B=["Business","Economics","Accounting"],by=(L,f)=>L.map(d=>[d,f(d)]).sort((x,y)=>y[1]-x[1])[0],fit=bizStudy(i),L=[["Smarts",Math.round(c.st.smarts*.4)]];
 const biz=by(D.filter(d=>B.includes(d.field)),d=>d.id==="mba"?36:d.level>=4?31:d.level===3?(d.field==="Business"?22:18):11),own=by(D.filter(d=>fit.includes(d.field)&&d!==biz?.[0]),d=>[0,9,13,18,24][d.level]||9);
 if(biz)L.push([biz[0].id==="mba"?"MBA":biz[0].name+" in "+biz[0].field,biz[1]]);if(own)L.push([own[0].name+" in "+own[0].field,own[1]]);if(!biz&&!own&&D.some(d=>d.level>=3))L.push(["Other degree",5]);
 const yrs=Math.min(10,(c.biz&&!c.biz.run?c.biz.years||0:0)+(c.bizPast||[]).reduce((t,x)=>t+(x.years||0),0));if(yrs)L.push(["Experience",yrs]);return L}
const bizKnow=i=>Math.min(100,bizKnowRows(i).reduce((t,x)=>t+x[1],0));
// The know-how of whoever is making the decisions right now.
const bizBrain=b=>b.run?Math.round((b.heir?.smarts??60)*.4):bizKnow(bizInd(b.ind));
const bizKnowLift=n=>Math.max(.88,1+(n-24)*.005);
const bizRate=b=>Math.max(.05,Math.min(.09,.09-(bizBrain(b)-24)*.0006));
// What the market would spend at an ordinary company of this size, and how well this one is run (1 = ordinary).
function bizPool(b,m=bizMarket()){const i=bizInd(b.ind),d=m.d[i.id],comp=m.c[i.id];return bizPx(i.cost)*.7*bizT(i,"dm")*(1+bizPat(b))*(.3+d/100*1.4)*(1.3-comp/100*.6)*b.locs}
function bizRunWell(b){const i=bizInd(b.ind),crew=b.staff.length?b.staff.reduce((t,s)=>t+s.skill*.5+s.morale*.5,0)/b.staff.length/100:0,staffed=Math.min(1,b.staff.length/(bizCore(b)*4));
 return(1+(b.brand||0)/100*.3*bizT(i,"bw"))*(b.staff.length?.94+.03*Math.min(3,bizRoles(b)):1)*(.7+crew*.6)*(.35+staffed*.65)*(.85+b.perf/100*.3)*bizKnowLift(bizBrain(b))}
function bizDemandUnits(b,p,m=bizMarket()){
 const n=b.products.length,run=bizRunWell(b)*(1+(p.sup.q/100-.5)*.8*bizT(bizInd(b.ind),"ql")),price=Math.min(1.8,Math.pow(bizBase(p.type)/p.price,2));
 return Math.max(0,Math.round(bizPool(b,m)*Math.pow(2,.25)*Math.pow(n/2,.3)/n*run*price/bizBase(p.type)))
}
// What the books would show for a year at today's settings.
function bizForecast(b){let rev=0,cogs=0;const P=bizPlayOn(b);if(P)({rev,cogs}=P.plan(b));for(const p of b.products){const sold=Math.min(p.units,bizDemandUnits(b,p));rev+=sold*p.price;cogs+=p.units*p.sup.cost}
 return{rev:Math.round(rev),cogs:Math.round(cogs),payroll:bizPayroll(b),rent:bizRent(b),salary:b.salary}}
// Buyers pay more for a longer track record, so flipping a new company doesn't pay. "track" is the history a bought company came with.
const bizCash=b=>b.capital-(b.loan||0)+(b.play&&bizPlay(b)?.assets?.(b)||0),bizPart=b=>(Math.max(0,b.net)+(b.fudge||0))*Math.min(5,(b.years+(b.track||0))*1.5)+bizPx(bizInd(b.ind).cost)*b.locs*.3;
function bizValue(b=C().biz){return b?Math.max(0,Math.round(bizCash(b)+bizPart(b))):0}
// ---- Ownership: outside investors, the stock market and your stake ----
const bizOwn=b=>b.own??100;
const bizCap=b=>b.pub?Math.round(b.pub.price*b.pub.shares):bizValue(b);
function bizStake(b=C().biz){return b?Math.round(bizCap(b)*bizOwn(b)/100):0}
const bizOutside=b=>bizOwn(b)<99.5;
const bizSharePrice=p=>money(Math.round(p*100)/100);
// New shares dilute everyone who already owns a piece; the newcomer gets pct of the company.
function bizDilute(b,pct,name){const k=1-pct/100;b.own=bizOwn(b)*k;b.holders=(b.holders||[]).map(h=>({name:h.name,pct:h.pct*k}));const h=b.holders.find(x=>x.name===name);if(h)h.pct+=pct;else b.holders.push({name,pct})}
// With shareholders in the room, the board limits what you can take out.
function bizPayCap(b){return Math.max(bizPx(20000),Math.round(Math.max(0,b.net)*(bizSeat(b)?.1:.15)))}
// You can't pay yourself out of money the company borrowed. A profitable company with no debt has no limit.
function bizPayMax(b){return b.hired?b.salary:bizOutside(b)?bizPayCap(b):b.loan>0?Math.max(bizPx(20000),Math.min(Math.max(0,b.capital-b.loan),Math.round(Math.max(0,b.net)*.5))):Math.max(bizPx(20000),Math.round(b.capital))}
function bizBonusCap(b){const spare=Math.floor(Math.max(0,b.capital-(b.loan||0)));return bizOutside(b)?Math.min(Math.floor(spare*.5),Math.floor(Math.max(0,b.net)*(b.hired?.1:.25))):spare}
const BIZ_FUNDS=["Quillon Capital","Brightwater Partners","Ashgrove Ventures","Tallow Street Fund","Mrs. Oyelaran","The Pemberton Trust","Sandpiper Angels","Kestrel Holdings"];
// name, cost as a share of startup cost, brand gained
const BIZ_ADS=[["Flyers and posters",.01,6],["Local ads",.03,14],["Creator partnership",.05,20],["TV spot",.12,35]];
const BIZ_GUIDE=[["Cautious",.9,.06,8,10],["Steady",1.1,.1,12,12],["Bold",1.35,.18,16,22]];
const bizMood=()=>bizMarket().mood??50;
function bizIpoStop(b){return b.pub?"You're already public.":b.years<3?"Banks want three years of results under you.":b.net<=0?"You need a profitable year first.":bizValue(b)<bizPx(1000000)?"The company needs to be worth at least "+money(bizPx(1000000))+".":null}
// Selling is taxed at 20% of what you made on top of the money you put in. "based" is the part of that money already counted.
const bizBasis=b=>Math.max(0,(b.invest||0)-(b.based||0)),bizGainTax=(n,basis)=>Math.max(0,Math.round((n-basis)*.2));
const bizTaxRow=(b,n)=>["Tax on your gain",money(bizGainTax(n,bizBasis(b)))];
// Cash out of the whole company at a given total price: you get your share, less tax.
function bizExit(total,line){const c=C(),b=c.biz,n=Math.round(total*bizOwn(b)/100),tax=bizGainTax(n,bizBasis(b));c.money+=n-tax;bizGone("sold");write(line+" Your share was "+money(n)+(tax?", and "+money(tax)+" of it went to tax":"")+".");return n-tax}
// ---- Yearly dilemmas ----
// id: [title, text, choices]
const BIZ_EV={
 inspect:["Inspector at the door","A safety inspector found problems at your company.",["Fix everything properly","Offer a quiet \"fee\"","Ignore the report"]],
 review:["A bad review goes viral","Thousands of people are reading about a terrible visit.",["Apologize publicly","Clap back","Say nothing"]],
 shortage:["Supply shortage","Your main material is suddenly hard to get.",["Pay the premium","Sell what you have","Use a cheaper source"]],
 pricewar:["A rival slashes prices","A competitor opened nearby and is undercutting you.",["Cut your prices","Out-advertise them","Hold firm"]],
 raise:["The staff want more","Your team has asked for better pay.",["Give raises","One-time bonus","Say no"]],
 lawsuit:["You're being sued","A customer says your product hurt them.",["Settle","Fight it in court"]],
 breakin:["Customer data leaked","Someone got into your payment system.",["Come clean and upgrade","Hush it up"]],
 abroad:["An overseas offer","A partner wants to open your business abroad with you.",["Fund the expansion","Pass"]],
 poach:["A rival wants your best worker","Your strongest employee has another offer.",["Make a counter-offer","Wish them well"]],
 takeover:["A takeover offer","A larger company wants to buy yours.",["Accept the offer","Turn it down"]],
 bank:["The bank wants a meeting","The company account is empty and the bank is worried. If the debt hasn't shrunk in a year, it closes for good.",[]],
 vote:["The board calls a vote","Shareholders have lost confidence and want a new CEO.",["Make your case","Step down"]]
};
// More yearly prompts, as data so both engines read the same table (world.json).
// c: choices. b label, r hint, cost share of company size, p odds of "ok", ps the stat that moves those odds; ok/bad effects.
const BIZ_PROMPTS=[
 {"id":"strike","t":"The staff walked out","x":"Your workers are outside {co} with signs. They want better conditions.","c":[{"b":"Sit down and negotiate","r":"morale up","cost":0.04,"ok":{"t":"You met them halfway and the signs came down.","mor":14,"perf":2,"stress":3,"karma":3}},{"b":"Replace them","r":"morale and brand down","ok":{"t":"You brought in new people. Nobody has forgotten it.","mor":-15,"brand":-8,"karma":-8}},{"b":"Wait it out","p":0.4,"ps":"smarts","ok":{"t":"They came back after two weeks. You gave nothing away.","mor":-4,"stress":4},"bad":{"t":"The strike dragged on and orders were lost.","mor":-10,"cap":-0.06,"stress":8}}],"need":"unhappy"},
 {"id":"recall","t":"A faulty batch","x":"A batch of {prod} left the {place} with a defect. Nobody outside knows yet.","c":[{"b":"Recall all of it","r":"brand up","cost":0.05,"ok":{"t":"You recalled every one. Customers noticed the honesty.","brand":5,"karma":6,"stress":3}},{"b":"Fix it quietly","p":0.55,"ps":"karma","ok":{"t":"You swapped the bad ones out and nobody asked.","karma":-3},"bad":{"t":"The defect made the news before you did.","brand":-18,"conf":-12,"karma":-6,"stress":6}},{"b":"Blame the supplier","p":0.5,"ps":"charm","ok":{"t":"The supplier took the blame and the bill.","cap":0.01,"karma":-2},"bad":{"t":"The supplier had proof. You looked dishonest.","brand":-10,"conf":-6,"mood":-3}}]},
 {"id":"taxman","t":"The tax office calls","x":"They want to go through three years of receipts from {co}.","c":[{"b":"Hire an accountant","r":"no surprises","cost":0.015,"ok":{"t":"Your accountant handled it. Every page checked out.","stress":1}},{"b":"Handle it yourself","p":0.5,"ps":"smarts","ok":{"t":"You sorted it all out and learned a lot doing it.","smarts":1,"perf":3,"stress":3},"bad":{"t":"You missed a form. The penalty was painful.","cap":-0.05,"stress":7}}]},
 {"id":"fire","t":"Fire at the {place}","x":"A fire broke out overnight. Everyone is safe, but the damage is real.","c":[{"b":"Rebuild it better","r":"morale up","cost":0.05,"ok":{"t":"The new {place} is safer and nicer than the old one.","mor":7,"karma":2,"brand":2}},{"b":"Patch it up","r":"morale −6","cost":0.02,"ok":{"t":"You're open again. The staff can still smell smoke.","mor":-6}},{"b":"Close for a while","r":"lost sales, some rest","ok":{"t":"The doors stayed shut for two months.","cap":-0.035,"brand":-5,"stress":-4}}]},
 {"id":"theft","t":"Stock keeps vanishing","x":"Shelves come up short every week. {n} was on shift each time.","c":[{"b":"Install cameras","r":"morale −4","cost":0.01,"ok":{"t":"The thefts stopped the day the cameras went up.","cap":0.01,"mor":-4}},{"b":"Confront {n}","p":0.5,"ps":"charm","ok":{"t":"{n} admitted it and paid back what was taken.","cap":0.02,"stress":2},"bad":{"t":"It wasn't {n}. The whole team heard about it.","mor":-10,"karma":-3}},{"b":"Let it go","r":"losses continue","ok":{"t":"It kept happening, a little at a time.","cap":-0.02}}],"need":"staff"},
 {"id":"interview","t":"A reporter wants your story","x":"A magazine wants to profile the person behind {co}.","c":[{"b":"Turn on the charm","p":0.55,"ps":"charm","ok":{"t":"The piece made you sound like a visionary.","brand":14,"fame":4,"mood":5},"bad":{"t":"The piece made you sound full of yourself.","brand":-8,"fame":1,"mood":-5}},{"b":"Praise the team","r":"morale and brand up","ok":{"t":"The staff framed the article.","mor":10,"brand":4}},{"b":"Say no","r":"less stress","ok":{"t":"You kept your head down and your evening free.","stress":-2}}]},
 {"id":"viral","t":"{prod} is everywhere","x":"A video of {prod} has millions of views. Orders are pouring in.","c":[{"b":"Go all in","cost":0.03,"p":0.6,"ps":"perf","ok":{"t":"You kept up with every order. What a year.","cap":0.1,"brand":15,"fame":3,"mood":6,"stress":5},"bad":{"t":"By the time you caught up, the trend was over.","mood":-4,"stress":6}},{"b":"Enjoy the moment","r":"a small boost","ok":{"t":"Sales got a nice bump and life stayed calm.","cap":0.03,"brand":6,"mood":3}}]},
 {"id":"charity","t":"A cause close to home","x":"A local shelter asks {co} for help before winter.","c":[{"b":"Write a check","r":"karma and brand up","cost":0.02,"ok":{"t":"The shelter named a room after {co}.","karma":8,"brand":5,"mood":3}},{"b":"Send the staff to help","r":"morale up, performance −2","ok":{"t":"The team spent a week helping out and came back closer.","karma":5,"mor":6,"perf":-2}},{"b":"Decline","r":"karma down","ok":{"t":"You said it wasn't the right time.","karma":-3}}]},
 {"id":"kinjob","t":"A job for {kin}?","x":"{kin} needs work and asks if there is a place at {co}.","c":[{"b":"Hire {kin}","r":"closer, one more employee","ok":{"t":"{kin} starts on Monday and has already told everyone.","kin":1,"close":12,"mor":-2}},{"b":"Pay for training","r":"closer","cost":0.005,"ok":{"t":"You paid for a course instead. {kin} was touched.","close":6,"karma":3}},{"b":"Say no","r":"relationship −10","ok":{"t":"{kin} said it was fine. It didn't sound fine.","close":-10,"stress":2}}],"need":"family"},
 {"id":"burnout","t":"Running on empty","x":"You fell asleep in a meeting. Your team pretended not to see.","c":[{"b":"Take a month off","r":"stress −18, performance −6","ok":{"t":"You slept, walked and forgot what day it was.","stress":-18,"health":3,"mood":4,"perf":-6}},{"b":"Hand off some work","r":"stress −8","cost":0.01,"ok":{"t":"Somebody else runs the morning meeting now.","stress":-8,"mor":3}},{"b":"Push through","p":0.5,"ps":"health","ok":{"t":"You got it all done. It was close.","perf":8,"stress":4},"bad":{"t":"Your body made the decision for you.","health":-12,"stress":8,"mood":-6}}],"need":"stress"},
 {"id":"romance","t":"Two employees are dating","x":"{n} and a coworker are not hiding it very well.","c":[{"b":"Congratulate them","r":"morale up","ok":{"t":"The whole {place} is rooting for them.","mor":5,"mood":2}},{"b":"Set some ground rules","r":"performance up, morale down","ok":{"t":"They rolled their eyes and got back to work.","mor":-3,"perf":2}},{"b":"Split them up","r":"morale −9","ok":{"t":"You moved one of them to nights. It felt petty.","mor":-9,"karma":-3}}],"need":"staff"},
 {"id":"complaint","t":"A complaint lands on your desk","x":"Someone reports that {n} has been treating people badly.","c":[{"b":"Investigate it properly","r":"morale and karma up","cost":0.015,"ok":{"t":"You heard everyone out and dealt with it fairly.","mor":8,"karma":5,"stress":3}},{"b":"Make it go away","p":0.55,"ps":"karma","ok":{"t":"Nobody mentioned it again, at least to you.","mor":-8,"karma":-8},"bad":{"t":"The story got out, and so did your part in it.","brand":-15,"conf":-10,"cap":-0.05,"karma":-8,"stress":6}},{"b":"Fire {n}","r":"one fewer employee","ok":{"t":"{n} was gone by lunch. The room breathed out.","fire":1,"mor":3}}],"need":"staff"},
 {"id":"bigorder","t":"The biggest order yet","x":"A hotel chain wants more than {co} has ever made at once.","c":[{"b":"Take the order","p":0.58,"ps":"perf","ok":{"t":"You delivered on the last possible day. They paid in full.","cap":0.09,"perf":4,"stress":5,"mood":4},"bad":{"t":"You couldn't deliver, and they told people.","brand":-8,"cap":-0.03,"stress":7}},{"b":"Ask for half up front","p":0.5,"ps":"charm","ok":{"t":"They agreed, and it paid for everything.","cap":0.06,"perf":2,"stress":2},"bad":{"t":"They found somebody less cautious.","mood":-2}},{"b":"Turn it down","r":"no risk","ok":{"t":"You stuck to what you could do well.","stress":-1}}]},
 {"id":"neighbors","t":"The neighbors are angry","x":"People living near your {place} say it is loud and dirty.","c":[{"b":"Clean it up","r":"karma and brand up","cost":0.025,"ok":{"t":"You fixed the noise and planted some trees.","karma":6,"brand":4}},{"b":"Send free {prod}","r":"a small gesture","cost":0.008,"ok":{"t":"It bought you some goodwill.","brand":2}},{"b":"Ignore them","p":0.55,"ps":"charm","ok":{"t":"They got tired of complaining.","karma":-6},"bad":{"t":"They took it to the evening news.","brand":-12,"conf":-5,"karma":-6,"stress":4}}]},
 {"id":"copycat","t":"Somebody copied {prod}","x":"A rival is selling something that looks exactly like yours.","c":[{"b":"Take them to court","cost":0.03,"p":0.5,"ps":"smarts","ok":{"t":"The judge agreed with you. They paid up.","cap":0.08,"mood":4,"stress":4},"bad":{"t":"The judge didn't see the resemblance.","stress":7,"mood":-3}},{"b":"Make yours better","r":"brand up","cost":0.015,"ok":{"t":"The new version left the copy behind.","brand":8,"perf":2}},{"b":"Shrug it off","r":"brand −6","ok":{"t":"Some customers can't tell the difference.","brand":-6}}]},
 {"id":"idea","t":"An idea from the floor","x":"{n} has a plan to change how things are done at {co}.","c":[{"b":"Try it","cost":0.015,"p":0.55,"ps":"smarts","ok":{"t":"It worked. Everyone wants to know who thought of it.","cap":0.04,"mor":6,"perf":4},"bad":{"t":"It didn't work, but people liked being asked.","mor":3,"perf":-2}},{"b":"Say thanks","r":"morale +2","ok":{"t":"You wrote it down and meant it.","mor":2}},{"b":"Take the credit","r":"performance up, karma down","ok":{"t":"The idea is yours now. {n} knows it isn't.","perf":5,"mor":-7,"karma":-6}}],"need":"staff"},
 {"id":"award","t":"Boss of the year?","x":"You're up for a local business award.","c":[{"b":"Go and work the room","p":0.5,"ps":"perf","ok":{"t":"They called your name. You even remembered your speech.","fame":5,"brand":10,"mood":8},"bad":{"t":"Somebody else won. The dinner was good.","mood":-2,"charm":1}},{"b":"Send the team instead","r":"morale up","ok":{"t":"They had the best night of the year.","mor":9,"karma":2}}],"need":"good"},
 {"id":"checkup","t":"Your body is asking for help","x":"You had to sit down halfway through the stairs at {co}.","c":[{"b":"See a doctor","r":"health up, performance −3","ok":{"t":"You got help early and made some changes.","health":8,"perf":-3,"stress":-4}},{"b":"Blame the coffee","p":0.5,"ps":"health","ok":{"t":"It passed. You're fine, probably.","stress":2},"bad":{"t":"It wasn't the coffee.","health":-12,"mood":-4}}],"need":"health"},
 {"id":"mentor","t":"A student asks for an hour","x":"A business student wants to learn how you run {co}.","c":[{"b":"Take them under your wing","r":"karma up","ok":{"t":"Explaining it made you better at it.","karma":5,"smarts":1,"mood":3,"perf":-1}},{"b":"Put them to work","r":"a little money, karma down","ok":{"t":"Free help for a summer. They learned to make coffee.","cap":0.005,"karma":-3}},{"b":"No time","r":"nothing changes","ok":{"t":"You never answered the email."}}]},
 {"id":"cuts","t":"The board wants cuts","x":"The owners of {co} think it costs too much to run.","c":[{"b":"Cut jobs","r":"board happy, morale −16","ok":{"t":"The numbers look better. The {place} feels empty.","fire":1,"cap":0.04,"conf":12,"mor":-16,"karma":-7,"stress":4}},{"b":"Show them another plan","p":0.5,"ps":"smarts","ok":{"t":"They liked your plan more than theirs.","conf":9,"perf":3},"bad":{"t":"They called it wishful thinking.","conf":-10,"stress":4}},{"b":"Stand by your staff","r":"morale up, board −12","ok":{"t":"Word got around that you had their backs.","mor":9,"karma":5,"conf":-12}}],"need":"hired"},
{"id":"collapse","t":"You collapsed at work","x":"You woke up on the office floor with {n} fanning you with a folder.","c":[{"b":"Take medical leave","r":"health up, performance −12","ok":{"t":"You rested for real this time. The company wobbled, but you didn't.","health":14,"stress":-20,"perf":-12,"conf":-4}},{"b":"Work from a hospital bed","p":0.4,"ps":"health","ok":{"t":"You signed contracts between naps and got away with it.","health":4,"perf":2,"stress":4},"bad":{"t":"The nurse took your laptop. Then your phone.","health":-14,"perf":-8,"mood":-5}},{"b":"Get up and carry on","r":"health −8","ok":{"t":"You dusted yourself off. Everyone kept staring.","health":-8,"perf":3,"mor":-5,"stress":5}}],"need":"frail"},
 {"id":"healthnews","t":"Is the boss okay?","x":"Shareholders noticed you looked ill on stage. They want to know if {co} is in safe hands.","c":[{"b":"Tell them the truth","r":"confidence −8, karma up","ok":{"t":"They were worried, and grateful to hear it from you.","conf":-8,"karma":4,"stress":-3}},{"b":"Say it was the lighting","p":0.5,"ps":"charm","ok":{"t":"The questions stopped.","conf":2,"karma":-3},"bad":{"t":"A doctor's bill leaked the same week.","conf":-20,"brand":-6,"karma":-3}},{"b":"See a doctor and share the plan","r":"health up","cost":0.004,"ok":{"t":"You got help and showed them a plan. The mood settled.","health":7,"conf":3,"perf":-3}}],"need":"ill"},
 {"id":"race","t":"The company race","x":"{co} is sponsoring a charity run, and people hear you're in good shape.","c":[{"b":"Run at the front","p":0.55,"ps":"health","ok":{"t":"You finished first among the bosses. The photo is everywhere.","brand":10,"mor":7,"mood":5,"fame":1},"bad":{"t":"You went out too fast and walked the last mile.","mood":-3,"mor":2}},{"b":"Run with the staff","r":"morale up","ok":{"t":"You all crossed the line together.","mor":9,"karma":2,"fitness":2}},{"b":"Hand out water","r":"karma up","ok":{"t":"Dry feet, warm heart.","karma":3,"brand":2}}],"need":"fit"},
 {"id":"tipoff","t":"{kin} wants a hint","x":"{kin} owns a few {co} shares and asks if it's a good time to trade. You know something they don't.","c":[{"b":"Say you can't talk about it","r":"relationship −4","ok":{"t":"{kin} said they understood. Mostly.","close":-4,"karma":2}},{"b":"Drop a hint","p":0.72,"ps":"smarts","ok":{"t":"{kin} made a nice little profit and sent flowers.","close":12,"karma":-7,"stress":4},"bad":{"t":"{kin} told a friend, who told everyone.","close":-5,"karma":-7,"conf":-15,"stress":8,"trial":"insider trading"}}],"need":"tip"},
 {"id":"heirsay","t":"{heir} wants a bigger say","x":"{heir} is tired of taking notes and wants to run a real project at {co}.","c":[{"b":"Give them a big one","p":0.55,"ps":"ready","ok":{"t":"{heir} pulled it off. People started asking {heir} first.","ready":14,"cap":0.03,"mor":3},"bad":{"t":"It went badly, and {heir} learned more than you did.","ready":8,"cap":-0.03,"mor":-3}},{"b":"Start with something small","r":"readiness +6","ok":{"t":"Small steps. They still count.","ready":6}},{"b":"Tell them to wait","r":"readiness −4","ok":{"t":"{heir} went back to taking notes, loudly.","ready":-4,"stress":2}}],"need":"heir"},
 {"id":"critic","t":"A critic at table nine","x":"Someone just spotted the most feared food writer in town trying {prod}.","c":[{"b":"Send out your very best","p":0.55,"ps":"morale","ok":{"t":"The review used the word \"perfect\" twice.","brand":15,"mood":4,"mor":4},"bad":{"t":"The review used the word \"trying\" twice.","brand":-9,"mor":-5}},{"b":"Treat them like anyone","r":"brand +3","ok":{"t":"A short, fair review. You'll take it.","brand":3}},{"b":"Offer a free year of food","p":0.4,"ps":"charm","ok":{"t":"They took it and wrote something lovely.","brand":10,"karma":-4},"bad":{"t":"They wrote about the offer instead.","brand":-14,"karma":-4}}],"need":"s:food"},
 {"id":"rats","t":"Something moved in the kitchen","x":"{n} saw a tail disappear behind the fridge at {co}.","c":[{"b":"Close and clean everything","r":"hygiene up","cost":0.03,"ok":{"t":"You lost a week and gained a spotless kitchen.","up":28,"mor":3,"karma":2}},{"b":"Set traps after closing","p":0.55,"ps":"smarts","ok":{"t":"Problem solved. You never spoke of it again.","up":5},"bad":{"t":"A customer filmed the second one.","brand":-16,"up":-10,"stress":5}},{"b":"Give it a name","r":"morale +3, hygiene −15","ok":{"t":"Gerald is part of the team now.","mor":3,"up":-15}}],"need":"s:food"},
 {"id":"rowdy","t":"The worst regular","x":"Your best-paying customer is also starting fights at {co}.","c":[{"b":"Ban them for life","r":"morale up","ok":{"t":"The staff clapped when the door closed.","mor":8,"cap":-0.01,"karma":3}},{"b":"Talk to them quietly","p":0.5,"ps":"charm","ok":{"t":"They apologized and tipped everyone double.","cap":0.02,"mor":3},"bad":{"t":"They threw a chair at your sentence.","cap":-0.03,"mor":-6,"up":-10}},{"b":"Let it slide","r":"rules slip","ok":{"t":"The money kept coming. So did the fights.","cap":0.015,"mor":-7,"up":-12}}],"need":"s:license"},
 {"id":"deadstock","t":"A mountain of {prod}","x":"Someone typed one zero too many. The back room at {co} is full to the ceiling.","c":[{"b":"Run a giant sale","p":0.6,"ps":"charm","ok":{"t":"The line went around the block.","cap":0.05,"brand":5},"bad":{"t":"Even at half price, there's still a mountain.","cap":-0.04,"up":-8}},{"b":"Give it to people in need","r":"karma and brand up","ok":{"t":"Trucks left full all week.","cap":-0.03,"karma":7,"brand":7}},{"b":"Keep it for next year","r":"stock goes stale","ok":{"t":"It gathers dust with great patience.","up":-18}}],"need":"s:shop"},
 {"id":"redcarpet","t":"A star wants to wear it","x":"A singer's stylist wants {prod} for the biggest night of the year. For free.","c":[{"b":"Say yes to everything","p":0.6,"ps":"brand","ok":{"t":"Every photo had your name under it.","brand":20,"fame":2,"mood":4},"bad":{"t":"They wore somebody else's.","mood":-4,"cap":-0.01}},{"b":"Ask them to pay","p":0.4,"ps":"charm","ok":{"t":"They paid, and wore it anyway.","cap":0.03,"brand":12},"bad":{"t":"The stylist hung up.","brand":-2}},{"b":"Dress your staff instead","r":"morale up","ok":{"t":"You threw your own red carpet in the parking lot.","mor":9,"brand":3}}],"need":"s:style"},
 {"id":"refund","t":"The customer is always loud","x":"A customer at {co} wants their money back, an apology and your parking space.","c":[{"b":"Give them the refund","r":"brand +3","cost":0.004,"ok":{"t":"They left happy and somehow still complaining.","brand":3}},{"b":"Back your staff","r":"morale up","ok":{"t":"{n} will remember that for years.","mor":9,"brand":-3}},{"b":"Win them over yourself","p":0.5,"ps":"charm","ok":{"t":"They come every week now and ask for you by name.","brand":9,"up":6,"mood":3},"bad":{"t":"It got louder.","brand":-6,"stress":5}}],"need":"s:service"},
 {"id":"chipdeal","t":"The chip maker calls","x":"A supplier warns that parts will be scarce next year. {co} can buy early, at a price.","c":[{"b":"Fill the warehouse","r":"parts up","cost":0.05,"ok":{"t":"You can barely open the warehouse door. Good.","up":38}},{"b":"Bargain for half","p":0.55,"ps":"charm","ok":{"t":"Half the parts, a third of the price.","up":20,"cap":-0.015},"bad":{"t":"They sold them to a rival.","up":-10}},{"b":"Bet it's a bluff","p":0.45,"ps":"smarts","ok":{"t":"It was a bluff. You kept your money.","mood":3},"bad":{"t":"It wasn't a bluff.","up":-30,"stress":5}}],"need":"s:tech"},
 {"id":"hotbattery","t":"It's getting warm","x":"Three customers say their {prod} got hot enough to fry an egg.","c":[{"b":"Replace every one","r":"brand and karma up","cost":0.06,"ok":{"t":"Expensive, fast and exactly right.","brand":7,"karma":6}},{"b":"Send a software fix","p":0.6,"ps":"smarts","ok":{"t":"It runs slower and cooler. Few noticed.","stress":2},"bad":{"t":"It now runs slower and hotter.","brand":-17,"conf":-10,"cap":-0.05}},{"b":"Say they're holding it wrong","p":0.25,"ps":"charm","ok":{"t":"It became a joke, and jokes sell.","brand":6},"bad":{"t":"It became a joke. You were the joke.","brand":-20,"conf":-10,"karma":-5}}],"need":"s:tech"},
 {"id":"badupdate","t":"The Friday update","x":"{n} shipped new code at 5 p.m. on a Friday. {co} is down.","c":[{"b":"Roll it back","r":"code quality +8","ok":{"t":"Everything returned to how it was on Thursday.","up":8,"cap":-0.01,"stress":3}},{"b":"Fix it live all weekend","p":0.5,"ps":"smarts","ok":{"t":"By Monday it was better than before.","up":18,"brand":3,"perf":3,"stress":5},"bad":{"t":"By Monday there were two problems.","up":-12,"brand":-8,"stress":8}},{"b":"Blame {n} in public","r":"morale −12","ok":{"t":"{n} now ships nothing, on any day.","mor":-12,"karma":-5,"up":-5}}],"need":"s:digital"},
 {"id":"userdata","t":"Someone wants your users","x":"A data company offers {co} a fortune for everything you know about your customers.","c":[{"b":"Sell it all","p":0.6,"ps":"karma","ok":{"t":"The money arrived and nobody asked questions.","cap":0.14,"karma":-10},"bad":{"t":"Everybody asked questions.","cap":0.05,"brand":-24,"conf":-14,"karma":-10,"stress":6}},{"b":"Turn them down","r":"karma up","ok":{"t":"You told your users about it. They loved you for it.","karma":6,"brand":8}},{"b":"Ask users to opt in","r":"a little money","ok":{"t":"Eleven people said yes. They seem nice.","cap":0.01,"karma":2}}],"need":"s:digital"},
 {"id":"doctors","t":"A trip for the doctors","x":"Your sales team wants to fly doctors to a beach so they'll recommend {prod}.","c":[{"b":"Book the beach","cost":0.02,"p":0.65,"ps":"karma","ok":{"t":"Sales climbed. So did the sunscreen bill.","rev":0.12,"karma":-7},"bad":{"t":"The photos reached a newspaper.","brand":-16,"conf":-10,"karma":-7,"cap":-0.05}},{"b":"Send them the research","r":"brand +5","ok":{"t":"Dry reading, but honest. Some of them called back.","brand":5,"karma":3}},{"b":"Fire whoever thought of it","r":"standards up, morale −5","ok":{"t":"The sales team is very quiet now.","up":10,"mor":-5}}],"need":"s:pharma"},
 {"id":"pillprice","t":"They can't afford it","x":"Patients are outside {co} with signs. They need {prod} and can't pay for it.","c":[{"b":"Give it free to the poorest","r":"karma and brand up","cost":0.03,"ok":{"t":"Some of them hugged you.","karma":10,"brand":9}},{"b":"Cut the price for a year","r":"lost sales, brand up","ok":{"t":"The signs came down.","rev":-0.06,"brand":7,"karma":6}},{"b":"Close the blinds","r":"brand −10","ok":{"t":"You can still hear them.","brand":-10,"karma":-9,"stress":4}}],"need":"s:pharma"},
 {"id":"shortcut","t":"A faster way to build it","x":"{n} found a step at the {place} you could skip. It saves a fortune. It's also the safety check.","c":[{"b":"Keep the check","r":"safety up","ok":{"t":"Slow and steady. Nobody lost a wheel.","up":10,"karma":3}},{"b":"Skip it","p":0.6,"ps":"smarts","ok":{"t":"Nothing went wrong. Yet.","cap":0.09,"karma":-7,"up":-18},"bad":{"t":"Something went very wrong.","cap":-0.08,"brand":-18,"conf":-10,"karma":-9,"up":-18}},{"b":"Pay for a better machine","r":"safety and performance up","cost":0.04,"ok":{"t":"Faster and safer. Imagine that.","up":18,"perf":3}}],"need":"s:factory"},
 {"id":"permit","t":"The permit is stuck","x":"{co} can't start its next project. The paperwork has been on one desk for five months.","c":[{"b":"Wait your turn","r":"lost time","ok":{"t":"It came through in the end, stamped and coffee-stained.","cap":-0.03,"karma":2}},{"b":"Hire someone who knows someone","cost":0.02,"p":0.7,"ps":"charm","ok":{"t":"It was approved over lunch.","cap":0.05,"perf":2},"bad":{"t":"They knew the wrong someone.","mood":-3}},{"b":"Slip cash into the folder","p":0.7,"ps":"charm","ok":{"t":"Stamped the same day.","cap":0.05,"karma":-8},"bad":{"t":"The folder went to the police.","brand":-12,"conf":-12,"karma":-8,"trial":"bribing an official"}}],"need":"s:site"},
 {"id":"drysummer","t":"No rain for forty days","x":"Everything at {co} is the wrong color.","c":[{"b":"Truck in water","r":"cover up","cost":0.035,"ok":{"t":"It was the most expensive water of your life, and it worked.","up":12,"mor":4}},{"b":"Pray for clouds","p":0.45,"ps":"karma","ok":{"t":"It rained on day forty-one. You stood in it.","mood":7,"karma":1},"bad":{"t":"The sky had other plans.","rev":-0.09,"mood":-5}},{"b":"Sell early","r":"small loss","ok":{"t":"Less money, but it's safe in the bank.","rev":-0.03}}],"need":"s:farm"},
 {"id":"fuel","t":"Fuel doubles overnight","x":"Every trip {co} makes just got more expensive.","c":[{"b":"Pass it on to customers","r":"brand −8","ok":{"t":"They grumbled and paid.","brand":-8}},{"b":"Swallow the cost","r":"brand up","cost":0.04,"ok":{"t":"It hurt, but customers noticed.","brand":7}},{"b":"Plan smarter routes","p":0.55,"ps":"smarts","ok":{"t":"You cut a tenth of the miles. You should have done it years ago.","cap":0.03,"perf":5},"bad":{"t":"One route went through a lake.","cap":-0.03,"up":-10}}],"need":"s:move"},
 {"id":"noshow","t":"The headliner cancelled","x":"The biggest night of the year at {co} is tomorrow, and the star has a sore throat.","c":[{"b":"Refund everyone","r":"brand +5","cost":0.03,"ok":{"t":"Disappointed people, but not angry ones.","brand":5}},{"b":"Go on stage yourself","p":0.4,"ps":"charm","ok":{"t":"It should not have worked. It really worked.","brand":15,"fame":4,"mood":8},"bad":{"t":"There are videos. There will always be videos.","brand":-7,"fame":1,"mood":-7}},{"b":"Let {n} try","p":0.5,"ps":"morale","ok":{"t":"A star was born, on your payroll.","brand":10,"mor":9,"up":8},"bad":{"t":"{n} is never doing that again.","mor":-4,"brand":-4}}],"need":"s:fun"}
];
// How each choice in the older prompts lands on you personally.
const BIZ_FEEL={"inspect":[{"stress":3},{"karma":-6,"stress":4},{"karma":-4}],"review":[{"karma":2},{"stress":5},{"mood":-2}],"shortage":[{"stress":2},{"mood":-2},{"karma":-2}],"pricewar":[{"stress":3},{"stress":3},{"stress":5}],"raise":[{"karma":4,"mood":2},{"karma":2},{"karma":-4,"stress":4}],"lawsuit":[{"stress":3},{"stress":9}],"breakin":[{"karma":5},{"karma":-8,"stress":4}],"abroad":[{"stress":6,"mood":3},{}],"poach":[{},{"mood":-2}],"bank":[{"stress":5},{"mood":-5,"stress":5},{"mood":-3},{"stress":10}],"vote":[{"stress":8},{}]};
// One-off costs grow with the company, but a little slower than it does.
const bizSize=b=>b.play&&bizPlay(b)?.size?.(b)||1,bizK=b=>bizPx(bizInd(b.ind).cost)*Math.pow(b.locs,.8)*bizSize(b);
const BIZ_PUBX=1.35;
// The known costs and odds behind each choice, shown before you pick.
function bizOdds(id,b){const K=bizK(b),m=f=>money(Math.round(K*f))+(K*f>Math.max(0,b.capital)?" (debt)":"");
 return({inspect:[["Fix everything",m(.03)],["Offer a fee",m(.01)+" · 25% caught"],["Ignore it","40% fined "+m(.06)]],
  review:[["Apologize",m(.01)+" · brand up a little"],["Clap back","50/50 · brand ±20"],["Say nothing","Brand −6"]],
  shortage:[["Pay the premium",m(.03)],["Sell what you have","Brand −10"],["Cheaper source","Quality −20, cost −15%"]],
  pricewar:[["Cut prices","Down 15%"],["Advertise",m(.04)],["Hold firm",bizMarket().c[b.ind]>50?"Risky, the field is crowded":"Few rivals to lose them to"]],
  raise:[["Give raises",b.comp>=4?"Already top pay, so an 8% bonus":money(Math.round(bizPayroll(b)*(BIZ_COMP[b.comp+1][1]/BIZ_COMP[b.comp][1]-1)))+" a year"],["One-time bonus",money(Math.round(bizPayroll(b)*.08))],["Say no","Morale −12, 30% someone quits"]],
  lawsuit:[["Settle",m(.05)],["Fight it","60% win · "+m(.12)+" if you lose"]],
  breakin:[["Come clean",m(.03)],["Hush it up","45% it leaks · "+m(.1)+" fine"]],
  abroad:[["Expansion",money(bizPx(bizInd(b.ind).cost))+" · 30% it flops"]]})[id]}
function bizEvent(id,rows,meters){const b=C().biz,E=BIZ_EV[id];queueP({kind:"bizev",ctx:{id,n:rows?.n},cat:"Business",title:E[0],tone:"friend",text:E[1],rows:rows?.r||[...(bizOdds(id,b)||[]),["Company capital",money(b.capital)]],meters,choices:rows?.o||opts(...E[2])})}
// In the red, the bank steps in before anything collapses.
function bizBank(b){const need=-b.capital,shut=Math.floor(b.locs/3);
 bizEvent("bank",{n:need,r:[["The company owes",money(need)],["Close a third",shut?shut+" locations · morale −15":"Not enough locations"],["Give the bank 30%",bizOwn(b)>40?"They clear the shortfall":"You own too little"]],o:opts(["Put in your own cash",!b.hired&&C().money>=need],["Close a third of locations",shut>0],["Give the bank 30%",bizOwn(b)>40],"Take your chances")})}
function bizCollapse(b){const c=C(),name=b.name,n=Math.round(bizWage(b)*b.staff.length*.1);bizGone("went under");add("mood",-20);add("stress",20);if(b.hired){tell("biz",name+" went bankrupt while you were in charge. You're out of a job.",{d:"−20 Mood · +20 Stress",h:"Bankrupt",p:86,tone:"no"});return}creditRecord().misses.push(c.age);
 write(name+" went bankrupt and closed its doors. Your credit took a hit.","−20 Mood · +20 Stress");
 queueP({kind:"link",ctx:{id:"wages",n,name},cat:"Business",title:"The last payroll",tone:"no",text:name+" is gone and the staff never got their final checks. The law says you don't have to pay them yourself.",rows:[["Final wages",money(n)],["Your cash",money(c.money)]],choices:opts(["Pay them yourself",c.money>=n],"Walk away")})}
// Who and what a prompt can mention, and whether it makes sense for this company and this life.
function bizFits(x,b){const c=C(),w=x.need||"";if(x.crew&&!b.staff.length)return false;if(w.startsWith("food:")){const q=foodQ(b);return q!=null&&(w==="food:low"?q<35:q>=88)}
 return w==="never"?false:w==="staff"?b.staff.length>1:w==="unhappy"?b.staff.length>1&&bizMorale(b)<55:w==="big"?b.locs>1:w==="family"?!!bizKin(b):w==="stress"?c.stress>=65:w==="health"?c.st.health<50:w==="good"?b.perf>=60&&b.net>0:w==="hired"?!!b.hired
 :w.startsWith("p:")?b.ind===w.slice(2):w.startsWith("s:")?bizInd(b.ind).sect===w.slice(2):w==="tip"?!!b.pub?.tip&&!!bizKin(b):w==="heir"?!!b.heir&&!b.run:w==="frail"?c.st.health<35||c.stress>=90:w==="ill"?!!b.pub&&c.st.health<50:w==="fit"?c.fit>=70:true}
const bizKin=b=>alive().filter(p=>["sibling","child","mother","father","spouse","partner"].includes(p.rel)&&p.age>=18&&p.age<70&&!b.staff.some(s=>s.kin===p.id)).sort((x,y)=>y.close-x.close)[0];
const bizStat=(b,k)=>k==="perf"?b.perf:k==="brand"?50+(b.brand||0)/2:k==="morale"?bizMorale(b):k==="karma"?C().karma:k==="ready"?b.heir?.ready??50:C().st[k]??50,bizStatName=k=>({perf:"performance",ready:"their readiness"})[k]||k;
// Where your performance settles when nothing else pushes it: a mix of everything about you.
const bizLevel=(c=C())=>Math.round(10+.8*(c.st.smarts*.3+c.st.charm*.2+c.st.mood*.15+c.st.health*.15+c.karma*.1+c.st.energy*.1)+(c.biz?(bizBrain(c.biz)-24)*.15:0));
// Late nights count for more when you're sharp and rested.
const bizHours=(c=C())=>(bizFit(c)?[4,9]:[10,18]).map(x=>Math.round(x*(.4+c.st.smarts*.007+c.st.energy*.003)));
// Investors ask around before they trust you.
const bizPitch=(b,a)=>Math.min(.92,Math.max(.08,bizChance(b,a)+(a.ps==="karma"?0:(C().karma-50)/250)));
const bizChance=(b,o)=>o.p==null?1:Math.min(.92,Math.max(.08,o.p+(o.ps?(bizStat(b,o.ps)-50)/250:0)+(bizBrain(b)-24)/400));
const bizFill=(t,w)=>t.replace(/\{(\w+)\}/g,(m,k)=>w[k]??m);
function bizPrompt(x){const b=C().biz,s=b.staff.length?pick(b.staff):null,k=["family","tip"].includes(x.need)?bizKin(b):null,w={co:b.name,heir:b.heir?.name.split(" ")[0]||"",tip:b.pub?.tip?.t||"",n:s?.name||"a worker",prod:pick(bizPlay(b)?.prod||b.products.map(p=>p.name)),place:bizInd(b.ind).place,kin:k?.first||"",kid:k?.id||"",sid:s?.id||"",...(bizPlay(b)?.words?.(b)||{})};
 const K=bizK(b),rows=x.c.map(o=>[bizFill(o.b,w),[o.cost?money(Math.round(K*o.cost))+(K*o.cost>Math.max(0,b.capital)?" (debt)":""):"",o.p==null?"":Math.round(bizChance(b,o)*100)+"% it works"+(o.ps?" ("+bizStatName(o.ps)+")":""),o.bad?.cap<0?"or lose "+money(Math.round(-K*o.bad.cap)):"",o.r||""].filter(Boolean).join(" · ")]);if(x.c.some(o=>o.cost||o.bad?.cap<0))rows.push(["Company capital",money(b.capital)]);
 queueP({kind:"bizev",ctx:{id:x.id,...w},cat:"Business",title:cap(bizFill(x.t,w)),tone:"friend",text:bizFill(x.x,w),rows,choices:opts(...x.c.map(o=>bizFill(o.b,w)))})}
function bizRollEvent(){
 const c=C(),b=c.biz;if(!b||b.years<1||c.prison||b.run)return;
 if(b.hired&&b.board<25&&ch(.7))return bizEvent("vote",{r:[["If you lose","You're out, with half a year's pay"]]},[["Board confidence",b.board]]);
 if(b.pub&&b.pub.conf<25&&bizOwn(b)<50&&(bizOwn(b)<20||ch(.6)))return bizEvent("vote",{r:[["Your stake",Math.round(bizOwn(b))+"%"]]},[["Shareholder confidence",b.pub.conf]]);
 if(b.play&&bizPlay(b)?.first?.(b))return;if(bizActTry(b))return;if(b.rx&&b.rx.age<c.age)return bizRxTurn(b);if(b.qr?.age===c.age&&b.qr.m>=2)return bizQtrAsk(b);
 if(!b.hired&&b.years>=3&&bizCap(b)>0&&ch(b.pub?.07:.04)){const total=Math.round(bizCap(b)*ri(125,160)/100);return bizEvent("takeover",{n:total,r:[["Offer for the company",money(total)],["Your share",money(Math.round(total*bizOwn(b)/100))],bizTaxRow(b,Math.round(total*bizOwn(b)/100))]})}
 if(ch(.35))return bizCheck(b);
 if(!ch(.65))return;
 const pool=["inspect","review","shortage","pricewar","lawsuit","breakin"];if(b.staff.length)pool.push("raise");if(b.years>=2&&b.capital>=bizPx(bizInd(b.ind).cost))pool.push("abroad");if(b.staff.length)pool.push("poach");
 // The same prompt never comes back within five years, or twelve for the strange days written for one business. Those come first more often than not.
 const seen=b.seen||(b.seen={}),own=new Set(BIZ_OWN.map(x=>x.id)),fresh=id=>seen[id]==null||c.age-seen[id]>=(own.has(id)?12:5),skip=bizPlay(b)?.skip||[],all=[...pool,...bizPrompts().filter(x=>bizFits(x,b)).map(x=>x.id)].filter(id=>fresh(id)&&!skip.includes(id));if(!all.length)return;
 const mine=all.filter(id=>own.has(id)),id=pick(mine.length&&ch(.6)?mine:all),x=bizPrompts().find(q=>q.id===id);seen[id]=c.age;if(x)bizPrompt(x);else bizEvent(id)}
// Everything a choice can touch: the company's bars and yours.
function bizFx(b,e,w={}){const K=bizK(b);
 if(e.brand)bizBrand(b,e.brand);if(e.perf)b.perf=clamp(b.perf+e.perf);if(e.conf)bizConf(b,e.conf);if(e.mor)for(const s of b.staff)s.morale=clamp(s.morale+e.mor);if(e.cap)b.capital+=Math.round(K*e.cap);if(e.rev)b.capital+=Math.round((b.rev||0)*e.rev);if(e.up)b.up=clamp(bizUp(b)+e.up);if(e.subs&&b.play?.mk)for(const n in b.play.mk)b.play.mk[n].s=b.play.mk[n].s.map(x=>x*(1+e.subs));if(e.ties&&b.play)b.play.ties=clamp(b.play.ties+e.ties);if(e.ready&&b.heir)b.heir.ready=clamp(b.heir.ready+e.ready);
 for(const k of ["mood","stress","karma","smarts","health","charm","fitness"])if(e[k])add(k,e[k]);if(e.fame)publicFameChange(e.fame);
 if(e.close&&w.kid)closer(w.kid,e.close);if(e.fire)b.staff=b.staff.filter(s=>s.id!==w.sid);
 if(e.kin){const p=person(w.kid);if(p)b.staff.push({id:uid(),name:p.first+" "+p.last,role:pick(bizInd(b.ind).roles),morale:80,skill:clamp(Math.round((p.smarts??50)*.6+20)),kin:p.id})}}
const bizBars=b=>({[bizSect(bizInd(b.ind)).g[0]]:bizUp(b),...(b.play?.ties!=null?{"Studio ties":b.play.ties}:{}),...(b.heir?{Readiness:b.heir.ready}:{}),Performance:b.perf,Brand:b.brand||0,Morale:bizMorale(b),Confidence:b.pub?b.pub.conf:b.hired?b.board:null});
// Shows what the choice did to the company; your own bars are shown by the normal result popup.
function bizResolve(p,i){const b=C().biz;if(!b)return;const was=bizBars(b),cap0=b.capital,jobs=b.staff.length;S.verdict=null;
 const good=bizResolve0(p,i);if(S.verdict||["lawyer","trial","plea"].includes(S.pending?.kind)||!C().alive)return;
 if(C().biz!==b){S.verdict={kicker:"Business",title:p.title,tone:good===false?"no":"yes",icon:"briefcase"};return}
 const now=bizBars(b),rows=[];let sum=0;for(const k in now)if(now[k]!=null&&was[k]!=null&&now[k]!==was[k]){rows.push([k,signed(now[k]-was[k])]);sum+=now[k]-was[k]}
 if(b.staff.length!==jobs)rows.push(["Employees",signed(b.staff.length-jobs)]);const d=b.capital-cap0;if(d)rows.push(["Company capital",(d>0?"+":"−")+money(Math.abs(d))]);
 S.verdict={kicker:"Business",title:p.title,tone:(good??sum>=0)?"yes":"no",rows:rows.length?rows:undefined,icon:"briefcase"}}
function bizResolve0(p,i){
 const c=C(),b=c.biz;if(!b)return;const K=bizK(b),id=p.ctx.id;
 const pay=f=>{const n=Math.round(K*f);b.capital-=n;return money(n)},brand=d=>bizBrand(b,d),conf=d=>bizConf(b,d),mor=d=>{for(const s of b.staff)s.morale=clamp(s.morale+d)};
 const x=bizPrompts().find(q=>q.id===id);
 if(x){const o=x.c[i],ok=ch(bizChance(b,o));if(o.cost)pay(o.cost);const e=ok?o.ok:o.bad;bizFx(b,e,p.ctx);write(bizFill(e.t,p.ctx));if(e.trial)startTrial(e.trial,[1,5],"You were charged with "+e.trial+" at "+b.name+".");return o.p==null?undefined:ok}
 if(id==="check")return bizCheckDo(b,i);if(id==="rx")return bizRxDo(b,i,p.ctx);if(id==="qtr")return bizQtrDo(b,i);if(id==="act")return bizActDo(b,i,p.ctx);
 bizFx(b,BIZ_FEEL[id]?.[i]||{});
 let msg="";
 if(id==="inspect"){if(i===0)msg="You fixed every item for "+pay(.03)+". The inspector signed off.";else if(i===1){const f=pay(.01);if(ch(.25)){pay(.08);brand(-20);conf(-15);c.record++;msg="The inspector reported the bribe. There is a fine, a news story and a court date.";write(msg);startTrial("bribing an official",[0,2],"You were charged with bribing a safety inspector.");return}else msg="The problem quietly went away for "+f+"."}else if(ch(.4)){msg="Ignoring it cost you a "+pay(.06)+" fine.";brand(-10)}else msg="Nothing came of it, this time."}
 if(id==="review"){if(i===0){const f=pay(.01);brand(ri(2,6));msg="You apologized and refunded the customer. It cost "+f+" and landed well."}else if(i===1){if(ch(.5)){brand(18);msg="Your comeback went viral. People love it."}else{brand(-20);conf(-8);msg="It looked petty. People are boycotting."}}else{brand(-6);msg="The story faded, slowly."}}
 if(id==="shortage"){if(i===0)msg="You paid "+pay(.03)+" to keep the shelves full.";else if(i===1){brand(-10);msg="Empty shelves sent customers elsewhere."}else{const x=b.products[0];if(x)x.sup={name:"Backlot Supply",q:Math.max(5,x.sup.q-20),cost:Math.round(x.sup.cost*85)/100};msg="The cheaper source is noticeably worse."}}
 if(id==="pricewar"){if(i===0){bizReplan(b,()=>{for(const x of b.products)x.price=Math.round(x.price*85)/100});msg="Your prices are down 15%, and you make more to match."}else if(i===1){msg="You spent "+pay(.04)+" on advertising.";brand(8)}else if(bizMarket().c[b.ind]>50){brand(-12);msg="Customers drifted to the cheaper rival."}else msg="Your regulars stayed. The rival is struggling."}
 if(id==="raise"){if(i===0){if(b.comp>=4){const n=Math.round(bizPayroll(b)*.08);b.capital-=n;msg="They already earn top pay, so you shared "+money(n)+" in bonuses."}else{b.comp++;msg="Raises all round. The mood lifted."}mor(10)}else if(i===1){const n=Math.round(bizPayroll(b)*.08);b.capital-=n;mor(5);msg="You shared "+money(n)+" in bonuses."}else{mor(-12);if(b.staff.length&&ch(.3)){const s=b.staff.splice(ri(0,b.staff.length-1),1)[0];msg=s.name+" quit over it."}else msg="The team is not happy."}}
 if(id==="lawsuit"){if(i===0)msg="You settled for "+pay(.05)+".";else if(ch(.6))msg="You won. Legal fees were "+pay(.01)+".";else{msg="You lost and paid "+pay(.12)+".";brand(-8);conf(-10)}}
 if(id==="breakin"){if(i===0){msg="You told customers and spent "+pay(.03)+" on security.";brand(-3)}else if(ch(.45)){const f=pay(.1);brand(-25);conf(-20);msg="The cover-up leaked. It's a scandal, and the fine was "+f+"."}else msg="Nobody found out."}
 if(id==="abroad"){if(i===0){const one=bizPx(bizInd(b.ind).cost);if(b.capital<one)msg="The company no longer has the money.";else{b.capital-=one;if(ch(.3)){msg="The overseas launch flopped."; conf(-10)}else{b.locs++;brand(10);conf(8);msg="You're international now. Hire staff to fill the new "+bizInd(b.ind).place+"."}}}else msg="You stayed close to home."}
 if(id==="poach"){const s=b.staff.slice().sort((x,y)=>y.skill-x.skill)[0];if(!s)msg="They had already left.";else if(i===0){const n=Math.round(bizWage(b)*.2);b.capital-=n;s.morale=clamp(s.morale+10);msg=s.name+" stayed for a "+money(n)+" sweetener."}else{b.staff=b.staff.filter(x=>x!==s);msg=s.name+" left for the rival."}}
 if(id==="bank"){const need=Math.max(0,-b.capital);if(i===0){const n=Math.min(need,Math.max(0,c.money));c.money-=n;b.capital+=n;b.invest+=n;b.paidIn=(b.paidIn||0)+n;msg="You put in "+money(n)+" of your own to keep the doors open."}
  else if(i===1){const n=Math.floor(b.locs/3);bizReplan(b,()=>{b.locs-=n});const back=Math.round(bizPx(bizInd(b.ind).cost)*.35)*n;b.capital+=back;mor(-15);msg="You closed "+n+" location"+(n===1?"":"s")+" and recovered "+money(back)+"."}
  else if(i===2){bizDilute(b,30,"The bank");b.capital=Math.max(0,b.capital);msg="The bank cleared the shortfall and now owns 30% of "+b.name+"."}
  else{b.owed=need;msg="You asked the bank for one more year. If the debt hasn't shrunk by then, they close you down."}}
 if(id==="takeover"){if(i===0){bizExit(p.ctx.n,"You sold "+b.name+" to a larger rival.");return}conf(bizOwn(b)<50?-10:0);msg="You turned the buyer away."}
 if(id==="vote"){if(i===0&&ch(Math.min(.85,(b.hired?b.board:b.pub.conf)/100+b.perf/200+.1+(c.st.charm-50)/300))){if(b.hired)b.board=45;else b.pub.conf=40;msg="You won the vote. You keep the job, for now."}else if(b.hired){bizLeave(i===0?"fired":"resigned",.5);return false}else{bizExit(Math.round(bizCap(b)*bizNews(b)*.85),i===0?"The board removed you from "+b.name+".":"You stepped down from "+b.name+".");return false}}
 write(msg)}
// ---- A company somebody else owns ----
// Leaving a hired job: severance is a share of your yearly pay.
function bizLeave(how,part){const c=C(),b=c.biz,n=Math.round(b.salary*part);c.money+=n;bizGone(how);if(how==="fired")add("mood",-12);tell("biz",(how==="fired"?"The board of "+b.name+" fired you.":"You stepped down as CEO of "+b.name+".")+(n?" You left with "+money(n)+" in severance.":""),{h:how==="fired"?"The board fired you":"You stepped down",p:80,tone:"no"});return n}
// Three roads to the top: start one, buy one, or be asked. Boards want a senior executive or someone who has done it before.
function ceoOffer(){const c=C();if(c.biz||c.prison||c.fugitive||c.retired||!c.alive||c.age<28||c.age>68||inCollege()||c.record>1)return;
 const j=c.job,top=j?.id==="exec"&&j.level>=j.titles.length-1&&j.perf>=65&&j.yal>=1,past=(c.bizPast||[]).filter(x=>x.years>=2&&!["went under","fired"].includes(x.how)).at(-1);
 if(!(top&&ch(c.ed.degrees.some(d=>d.id==="mba")?.35:.22)||past&&c.age-past.age>=2&&ch(.08)))return;
 const i=pick(BIZ_IND),locs=Math.max(ri(2,8),Math.ceil(3000000/i.cost)),size=i.cost*locs,m=bizMarket(),net=Math.round(bizTypical(i,m)*locs*ri(75,125)/100),salary=Math.round(bizPx(150000)*(1+Math.log10(size/1000000))/1000)*1000,name=bizName(i.id),own=pick(BIZ_FUNDS);
 linkP("ceo","Business","They want you as CEO",own+" owns "+name+" and is looking for someone to run it."+(j?" You would leave your job as "+jobTitle(j).toLowerCase()+".":"")+bothWarn(),[["Industry",i.name],["Locations",locs.toLocaleString()],["Last year's profit",money(net)],["Salary",money(salary)],["Ask for more",Math.round(ceoPush()*100)+"% they agree (charm)"]],opts("Take the job","Ask for 20% more","Turn it down"),{ind:i.id,name,own,locs,net,salary})}
const ceoPush=()=>Math.min(.85,Math.max(.15,.45+(C().st.charm-50)/150));
function ceoAnswer(x,i){const c=C();const no=t=>{write(t);S.verdict={kicker:"Business",title:"No deal",tone:"no",icon:"briefcase"}};
 if(i===2){write("You turned down the top job at "+x.name+".");return}
 let pay=x.salary;if(i===1){if(ch(ceoPush()))pay=Math.round(pay*1.2);else if(ch(.4))return no(x.own+" didn't like the counter-offer and hired somebody else.")}
 const cost=bizPx(bizInd(x.ind).cost),b=bizCreate(x.ind,x.name,x.locs,Math.round(cost*.25*x.locs),0);Object.assign(b,{hired:1,own:0,holders:[{name:x.own,pct:100}],salary:pay,board:60,net:x.net,rev:Math.round(x.net*2.9),track:4});
 add("mood",10);write("You became CEO of "+b.name+" on "+money(pay)+" a year.","+10 Mood");S.verdict={kicker:"Business",title:"You got the corner office",tone:"yes",icon:"briefcase",rows:[["Company",b.name],["Salary",money(pay)],["Board confidence","60"]]}}
// ---- Cooking the books ----
const bizCaught=b=>Math.min(.6,.1+.08*(b.heat||0)+(b.pub?.1:0));
function bizAudit(b){const fine=Math.round((b.fudge||0)*.5+bizK(b)*.03);b.fudge=0;b.heat=0;b.capital-=fine;bizBrand(b,-25);bizConf(b,-30);const name=b.name;write("Auditors found the fake numbers at "+name+". The fine was "+money(fine)+".","Brand −25");if(b.hired)bizLeave("fired",0);startTrial("cooking the books",[1,5],"You were charged with faking the accounts of "+name+".")}
// The market reprices a public company once a year, and shareholders react.
function bizPublicYear(b,net){
 const P=b.pub,mood=bizMood(),old=P.price;
 const fair=Math.max(bizPx(bizInd(b.ind).cost)*.2,bizCash(b)+bizPart(b)*BIZ_PUBX*(.9+mood/100*.4)*(1+(P.conf-50)/500))/P.shares;
 let price=(old*.4+fair*.6)*ri(88,112)/100;
 if(P.guide!=null){const g=BIZ_GUIDE[P.guide],hit=b.net>=P.target;price*=hit?1+g[2]:1-g[2];P.conf=clamp(P.conf+(hit?g[3]:-g[4]));tell("biz",(hit?"You beat your "+g[0].toLowerCase()+" forecast.":"You missed your "+g[0].toLowerCase()+" forecast."),{b:"",rep:1,row:["Your "+g[0].toLowerCase()+" forecast",hit?"Beaten":"Missed"]});P.guide=null}else P.conf=clamp(P.conf-3);
 if(b.good>=3){price*=1.04;P.conf=clamp(P.conf+3);tell("biz",b.good+" good years in a row. Investors now expect more from "+b.name+".",{rep:1})}
 if(net<0)P.conf=clamp(P.conf-15);
 if(net>0&&P.payout){const total=Math.round(net*P.payout/100),mine=Math.round(total*bizOwn(b)/100);b.capital-=total;C().money+=mine;C().bizDiv=(C().bizDiv||0)+mine;P.conf=clamp(P.conf+Math.round(P.payout/5)-2);tell("biz","Dividends paid. Your share: "+money(mine)+".",{b:"",rep:1,row:["Your dividends",money(mine)]})}
 if(P.tip){price*=1+P.tip.d;tell("biz","The news about "+b.name+" is out. "+P.tip.out,{rep:1});P.tip=null}
 P.price=Math.max(.01,price);P.change=Math.round((P.price/old-1)*100);P.hist=[...(P.hist||[]),Math.round(P.price*100)/100].slice(-8);
 tell("biz",b.name+" shares "+(P.change>=0?"rose ":"fell ")+Math.abs(P.change)+"% to "+bizSharePrice(P.price)+".",{b:"",rep:1,p:55,row:["Share price",bizSharePrice(P.price)+" ("+(P.change>=0?"+":"−")+Math.abs(P.change)+"%)"]});
 if(!b.run&&ch(.35)){const t=pick(BIZ_TIPS);P.tip={t:t[0],out:t[1],d:ri(t[2],t[3])/100};tell("biz","You heard something about "+b.name+" that the market doesn't know yet. Your trading window is closed.",{rep:1,p:45})}}
function bizCreate(ind,name,locs,capital,paid,first,at,kind){
 const c=C(),i=bizInd(ind),used=new Set();
 const b=c.biz={ind,name,at:at||c.country,locs,capital,invest:paid,salary:0,perf:ri(30,55),comp:2,up:60,years:0,net:0,rev:0,reports:[],staff:bizStaff(ind,4*Math.min(6,locs)),products:[]};
 if(BIZ_PLAY[ind])BIZ_PLAY[ind].start(b,kind);
 else for(const t of [...i.types].sort((x,y)=>(y===first)-(x===first)).slice(0,2))b.products.push(bizProduct(t,used));
 for(const p of b.products)p.units=Math.max(1,Math.round(bizDemandUnits(b,p)*.9));
 if(c.job)endJob();
 return b
}
// Your side of it: what lifts or drags your performance as CEO each year. The CEO popup shows the same list.
function bizDrive(b){const c=C(),L=[],r=b.reports,put=(k,t,n)=>{if(k)L.push([t,n])},mor=bizMorale(b);
 put(c.st.smarts>=75,"Smarts",2);{const mba=c.ed.degrees.some(d=>d.id==="mba"||d.level>=4&&d.field==="Business");put(mba,"Master's in business",6);put(!mba&&c.ed.degrees.some(d=>/business|economics|accounting/i.test(d.field||"")),"Business degree",3);put(c.ed.degrees.some(d=>bizStudy(bizInd(b.ind)).includes(d.field)),"Studied this field",2)}put(c.st.charm>=70,"Charm",1);
 put(c.st.mood<30,"Low mood",-3);put(c.stress>80,"Stress",-4);put(c.st.health<35,"Poor health",-4);put(c.st.health>=35&&c.st.health<50,"Run-down",-2);put(c.st.health>=80,"Good health",1);put(c.fit>=70,"In great shape",1);put(c.fit<25,"Out of shape",-2);put(c.addict.alcohol>60,"Drinking",-4);
 if(r[0]){put(r[0].net>0,"Profit",3);put(r[0].net<0,"Losses",-5);put(r[1]&&r[0].net>0&&r[0].net>r[1].net,"Growth",2);put(b.products.some(p=>(p.left||0)>p.units*.25),"Unsold stock",-3)}
 put(bothJobs(),"Franchise schedule",-8);put(b.staff.length&&mor>=65,"Happy staff",2);put(b.staff.length&&mor<35,"Unhappy staff",-3);return L}
function bizYear(){
 const c=C(),b=c.biz;
 // A buyer can still find the fake numbers after you've sold.
 if(c.bizHeat&&!c.prison){const h=c.bizHeat;if(c.age-h.age>3)c.bizHeat=null;else if(ch(.15)){c.bizHeat=null;write((h.hired?"The board of ":"The new owners of ")+h.name+" found the fake numbers and called the police.");startTrial("cooking the books",[1,5],"You were charged with faking the accounts of "+h.name+" before you "+(h.hired?"left":"sold it")+".");return}}
 // So can the people who watch the stock market.
 if(c.bizInside&&!c.prison&&!c.fugitive&&c.age>c.bizInside.age){const h=c.bizInside;c.bizInside=null;if(ch(h.p)){const fine=h.fine;c.money-=fine;if(b?.pub&&b.name===h.name){bizConf(b,-25);bizBrand(b,-10);b.pub.ban=c.age+5}
  write("Investigators asked why you traded "+h.name+" shares just before the news. The fine was "+money(fine)+(b?.pub&&b.name===h.name?", and you can't trade your own shares for five years.":"."));startTrial("insider trading",[1,5],"You were charged with trading "+h.name+" shares on news nobody else had.");return}}
 if(!b)return;const play=bizPlayOn(b);
 if(b.hired&&(c.prison||c.fugitive))return bizLeave("fired",0);
 if(b.heat&&!c.prison&&!c.fugitive&&ch(bizCaught(b)))return bizAudit(b);
 if(b.fudge)b.fudge=0;else if(b.heat)b.heat--;
 if(!c.prison&&!c.fugitive&&bizRxLeak(b))return;if(b.pat)b.pat=b.pat.filter(x=>x.until>=c.age);
 // The year that just ended is settled at the demand you planned for; then the market moves.
 const last=S.bizM&&S.bizM.who===c.first+c.last?S.bizM:null,M=last||bizMarket(),was=M.d[b.ind];
 b.at=b.at||c.country;
 b.staff=b.staff.filter(s=>!s.kin||person(s.kin)?.alive);
 if(b.run)bizRunYear(b);b.up=clamp(bizUp(b)-ri(7,14));
 const Y=play?play.year(b,M):null;let rev=Y?Y.rev:0,cogs=Y?Y.cogs:0;const paid=Y?Y.paid:0,vol=bizT(bizInd(b.ind),"vol")*(bizSeat(b)?.7:1);
 for(const p of b.products){const want=Math.round(bizDemandUnits(b,p,M)*Math.max(.3,1+ri(-15,15)*vol/100)),sold=Math.min(p.units,want);p.sales=Math.round(sold*p.price);rev+=p.sales;cogs+=p.units*p.sup.cost;
  p.rating=clamp(Math.round(p.sup.q*.7+(bizBase(p.type)/p.price-1)*40+ri(0,30)));p.short=want>p.units;p.left=Math.max(0,p.units-sold)}
 const salary=c.prison||c.fugitive||b.run?0:Math.min(b.salary,Math.max(0,b.capital+rev-cogs+paid),bizOutside(b)||b.loan>0?bizPayMax(b):Infinity),payroll=bizPayroll(b),rent=bizRent(b);
 const interest=Math.round((b.loan||0)*bizRate(b)),pre=Math.round(rev-cogs-payroll-rent-salary-interest),tax=Math.max(0,Math.round(pre*.2)),net=pre-tax;
 b.capital+=net+paid;b.net=net+salary;b.brand=Math.round((b.brand||0)*.7);b.rev=Math.round(rev);b.years++;c.money+=salary;c.bizPay=(c.bizPay||0)+salary;
 b.reports.unshift({age:c.age,rev:Math.round(rev),cogs:Math.round(cogs),payroll,rent,salary,tax,net,interest});b.reports.length=Math.min(10,b.reports.length);
 // Word of mouth: happy customers build the brand, and overcharging for ordinary quality burns it.
 const n=b.products.length||1;bizBrand(b,Y?Y.word+(fame()>30?(fame()-30)/10:0):b.products.reduce((t,p)=>{const k=p.price/bizBase(p.type);return t+(p.rating-50)/10+(k>=1.25&&p.sup.q<75?-20*(k-1):k<=.9?4:0)},0)/n+(fame()>30?(fame()-30)/10:0));
 const drift=(b.comp-2)*4+(c.st.charm>=70?1:0)+Math.round((c.karma-50)/15);for(const s of b.staff)s.morale=clamp(s.morale+drift+ri(-8,6));
 const quit=b.staff.filter(s=>s.morale<20&&ch(.5));if(quit.length){b.staff=b.staff.filter(s=>!quit.includes(s));tell("biz",quit.map(s=>s.name).join(", ")+" quit "+b.name+".",{b:"",rep:1,row:["Quit",quit.map(s=>s.name).join(", ")]})}
 // How well you run it depends on you: sharp, trained and rested leaders slip less.
 const away=c.prison||c.fugitive;
 if(b.run){const h=b.heir;b.perf=clamp(Math.round((b.perf+bizRunFit(b))/2)+ri(-4,4));h.ready=clamp(h.ready+2);const fee=Math.round(Math.max(0,net)*bizRunCut(b));b.capital-=fee;if(fee)tell("biz",h.name+" was paid "+money(fee)+" for running "+b.name+".",{b:"",rep:1,row:["Paid to "+h.name,money(fee)]})}
 else if(!away){b.care=null;if(!bothJobs())delete b.both;else if(!b.both){b.both=1;tell("biz","You ran "+b.name+" from a trailer between takes this year. You're worn out, and the company feels it.",{d:"Stress up",rep:1,p:46})}b.perf=clamp(b.perf+Math.round((bizLevel()-b.perf)*.3)+ri(-2,2)+bizDrive(b).reduce((t,x)=>t+x[1],-6));if(b.perf>=60&&net>0&&ch(.3))add("smarts",1)}
 else if(b.care==="family")b.perf=clamp(Math.round((b.perf+(b.careFit||50))/2));
 else if(b.care==="hire"){b.perf=clamp(Math.round((b.perf+45)/2));const fee=Math.round(Math.max(0,net)*.1);b.capital-=fee;if(fee)tell("biz","The caretaker running "+b.name+" was paid "+money(fee)+".",{b:"",rep:1,row:["Paid to the caretaker",money(fee)]})}
 else b.perf=clamp(b.perf-20);
 tell("biz",b.name+(net>=0?" made "+money(net)+" after costs":" lost "+money(-net))+" this year."+(salary?" You drew a "+money(salary)+" salary.":""),{h:"Yearly report",b:"The numbers for "+b.name+" are in.",rep:1,p:62,tone:net>=0?"yes":"no",rows:[[net>=0?"Profit":"Loss",money(Math.abs(net))],...(salary?[["Your salary",money(salary)]]:[]),...(Y?.rows||[])],meters:[["Performance",b.perf],...(b.hired?[]:[["Reputation",b.brand||0]])]});
 if(b.hired){const r=b.reports;b.board=clamp((b.board??60)+(net<0?-15:r[1]&&r[0].net<r[1].net*.9?-4:5)+(b.perf>=65?4:b.perf<35?-8:0))}
 bizQuarters(b);if(b.pub)bizPublicYear(b,net);
 const now=bizMarket().d[b.ind];if(Math.abs(now-was)>=10)tell("biz","Demand for "+bizInd(b.ind).name.toLowerCase()+" is "+(now>was?"up":"down")+" to "+now+"/100."+(play?"":" Check your production plan."),{b:"",rep:1,row:["Demand",(now>was?"Up":"Down")+" to "+now+"/100"]});
 if(b.capital<0){if(b.warned&&(b.capital<-bizPx(bizInd(b.ind).cost)*.25*b.locs*bizSize(b)||b.owed>0&&-b.capital>=b.owed))return bizCollapse(b);b.warned=true;b.owed=0;return bizBank(b)}
 b.warned=false;b.owed=0;
 if(b.run)return bizRunLate(b);
 if(away&&!b.care)return bizCareAsk(b);
 bizRollEvent()
}
// ---- Quarterly results: a public company, or one you were hired to run, answers for every quarter ----
// Lines for a good quarter and a bad one; each kind of business adds its own.
const BIZ_QTR={up:["Orders came in early","A new customer signed on","Costs came in low","Holiday sales were strong","Word of mouth spread","An old product sold again"],down:["A big order was canceled","Deliveries ran late","Costs crept up","Customers waited for sales","A machine broke down","Bad weather kept people home"],
 food:["The new menu was a hit","Food prices jumped"],license:["Weekends were packed","Two weekends were rained out"],shop:["Shelves emptied fast","Stock arrived late"],style:["The new look sold out","The season's look flopped"],service:["Every slot was booked","Bookings fell through"],tech:["The new model sold out","Chips were hard to get"],digital:["Sign-ups jumped","Users quit after an update"],pharma:["A hospital chain signed up","A shipment failed testing"],factory:["The line ran nonstop","A key part ran short"],site:["A job finished early","A permit held up a job"],farm:["The harvest was heavy","A dry spell hurt the crop"],move:["Every vehicle was full","Fuel prices spiked"],fun:["Every show sold out","The big act canceled"]};
const BIZ_ACTV=["Copperjaw Capital","Ninth Pier Partners","Loud Oak Fund","Sharp Acre Capital","Wolfmoor Holdings","Tin Lantern Investors"];
// What an activist can ask for. t: their pitch, b: the button if you agree.
const BIZ_DEMAND={div:{t:"They want half the profit paid out to shareholders.",b:"Pay it out"},close:{t:"They want the weakest locations closed.",b:"Close them"},seat:{t:"They want one of their own people on the board.",b:"Give them a seat"},ceo:{t:"They want a new CEO.",b:"Step aside"}};
const bizLocked=b=>(b.out||0)>C().age&&bizOwn(b)<=50;
const bizTrust=b=>b.hired?b.board??60:b.pub?.conf??50,bizSeat=b=>(b.seat||0)>C().age;
// After three good years in a row, investors expect more each time.
const bizRaise=b=>1+Math.min(.2,.05*Math.max(0,(b.good||0)-2));
const bizAim=(b,k)=>Math.round(Math.max(bizPx(bizInd(b.ind).cost)*.05,b.net)*BIZ_GUIDE[k][1]*bizRaise(b));
// Within 3% counts as on target.
const bizQtrWord=x=>x<-3?"missed":x>3?"beat":"on target";
function bizQuarters(b){const P=b.pub,was=b.reports[1];if(!P&&!b.hired)return;
 const aim=P?.guide!=null?P.target:was?Math.max(bizPx(bizInd(b.ind).cost)*.05,(was.net+was.salary)*.8)*bizRaise(b):null,behind=b.pull;b.pull=null;if(aim==null){b.qr=null;return}
 const vol=bizT(bizInd(b.ind),"vol")*(bizSeat(b)?.7:1),wob=[0,1,2,3].map(()=>ri(-10,10)*vol/100),mid=wob.reduce((t,x)=>t+x,0)/4,own=BIZ_QTR[bizInd(b.ind).sect],pools=[[own[0],...BIZ_QTR.up],[own[1],...BIZ_QTR.down]];
 const p=wob.map((x,k)=>Math.max(-100,Math.min(200,Math.round((b.net/aim-1+x-mid-(behind&&k===0?.5:0))*100)))),w=p.map((x,k)=>{const L=pools[x<0?1:0];return behind&&k===0&&x<0?"Last year's early sales left a hole":L.splice(ri(0,L.length-1),1)[0]}),m=p.filter(x=>x<-3).length;
 b.qr={age:C().age,p,w,m};b.bad=m>=2?(b.bad||0)+1:0;b.good=m<2&&b.net>0?(b.good||0)+1:0;
 tell("biz","Quarter by quarter, "+b.name+": "+p.map(bizQtrWord).join(", ")+".",{b:"",rep:1,qtr:1,p:54,row:["Quarters",cap(p.map(bizQtrWord).join(", "))]})}
const bizQtrRows=b=>b.qr.p.map((x,k)=>["Q"+(k+1),(x<=-100?"Lost money":x<-3?"Missed by "+-x+"%":x>3?"Beat it by "+x+"%":"On target")+" · "+b.qr.w[k]]);
const bizExplain=()=>Math.min(.92,Math.max(.15,.6+(C().st.charm-50)/125+(C().karma-50)/300));
function bizQtrAsk(b){const caught=Math.min(.6,.1+.08*((b.heat||0)+1)+(b.pub?.1:0));
 queueP({kind:"bizev",ctx:{id:"qtr"},cat:"Business",title:["","","Two bad quarters","Three bad quarters","Four bad quarters"][b.qr.m],tone:"no",text:(b.hired?"The owners of ":"Shareholders in ")+b.name+" want to know what went wrong.",rows:[...bizQtrRows(b),["Explain it",Math.round(bizExplain()*100)+"% they accept it (charm, karma)"+(b.pub?" · shares −4%":"")],["Cut costs","+"+money(Math.round(bizK(b)*.04))+" · morale −12, quality −6"],["Count sales early","+"+money(Math.round((b.rev||0)*.03))+" now · a crime, "+Math.round(caught*100)+"% caught"]],choices:opts("Explain it honestly","Cut costs to catch up","Count sales early")})}
function bizQtrDo(b,i){
 if(i===0){const ok=ch(bizExplain());if(b.pub)b.pub.price*=.96;bizConf(b,ok?10:-4);write(ok?"You told them what went wrong and what comes next. They believed you.":"You explained the bad quarters, and nobody liked the answer.");return ok}
 if(i===1){const n=Math.round(bizK(b)*.04);b.capital+=n;bizConf(b,3);for(const x of b.staff)x.morale=clamp(x.morale-12);for(const p of b.products)p.sup.q=Math.max(5,p.sup.q-6);if(b.play)bizPlay(b)?.cut?.(b);add("stress",4);write("You cut "+money(n)+" from the budget at "+b.name+". Everyone felt it.");return true}
 const n=Math.round((b.rev||0)*.03);b.capital+=n;b.pull=1;b.heat=(b.heat||0)+1;bizConf(b,6);add("karma",-6);add("stress",6);write("You counted "+money(n)+" of next year's sales at "+b.name+" early. The year looks better on paper.");return true}
// ---- Activist investors: after two bad years, somebody buys in and wants changes ----
const bizMain=b=>(b.holders||[]).filter(h=>!BIZ_ACTV.includes(h.name)).sort((x,y)=>y.pct-x.pct)[0];
// Earlier activists sell their shares back to everyone else.
function bizFold(b){const m=bizMain(b);if(!m)return;for(const h of b.holders)if(BIZ_ACTV.includes(h.name))m.pct+=h.pct;b.holders=b.holders.filter(h=>!BIZ_ACTV.includes(h.name))}
const bizActOdds=b=>bizOwn(b)>50?1:Math.min(.9,Math.max(.05,.12+bizOwn(b)/100*.8+bizTrust(b)/300+(b.perf-50)/200+(C().st.charm-50)/200));
// The less you own, the likelier somebody tries.
function bizActTry(b){const c=C();if(!b.pub&&!b.hired||c.age<(b.actAt||0)||(b.bad||0)<2&&bizTrust(b)>=35||!ch(.7-bizOwn(b)/100*.6+(b.lure?.2:0)))return false;
 bizFold(b);const m=bizMain(b);if(!m||m.pct<11)return false;
 const pct=ri(5,10),d=[],n=pick(BIZ_ACTV);if(b.net>0&&(b.hired||b.pub.payout<50))d.push("div");if(b.locs>=4)d.push("close");if(!bizSeat(b))d.push("seat");if(bizOwn(b)<50&&(b.perf<45||(b.bad||0)>=3))d.push("ceo","ceo");if(!d.length)return false;
 m.pct-=pct;b.holders.push({name:n,pct});b.lure=null;b.actAt=c.age+3;bizActAsk(b,n,pct,pick(d));return true}
const bizActCost=(b,pct)=>Math.round(bizCap(b)*pct/100*1.25),bizActShut=b=>Math.max(1,Math.round(b.locs*.2));
function bizActAsk(b,n,pct,d){const D=BIZ_DEMAND[d],cost=bizActCost(b,pct),win=bizActOdds(b),k=bizActShut(b),i=bizInd(b.ind);
 const deal={div:b.hired?money(Math.round(b.net*.25))+" leaves the company":"Dividends at 50% for 3 years",close:k+" "+(k===1?i.place:bizPlaces(i))+" closed · performance +8",seat:b.hired?"Your pay −10% · steadier sales for 5 years":"Your top pay −1/3 · steadier sales for 5 years",ceo:b.hired?"You leave with half a year's pay":"You keep your shares, and can return in a year"}[d];
 queueP({kind:"bizev",ctx:{id:"act",n,pct,d},cat:"Business",title:"An activist investor",tone:"no",text:n+" bought "+pct+"% of "+b.name+". "+D.t,rows:[[D.b,deal],["Refuse",win>=1?"You own more than half, so you can't lose the vote":Math.round(win*100)+"% you win the vote"],...(win<1?[["What helps",(b.hired?"":"Your stake, ")+(b.hired?"Confidence":"confidence")+", performance, charm"],["If you lose",d==="ceo"?b.hired?"You're fired":"You're out as CEO for 3 years":"They get it anyway"]]:[]),["Buy them out",money(cost)+(b.capital<cost?", more than the company has":" · others may try the same")]],meters:[[b.hired?"Board confidence":"Shareholder confidence",bizTrust(b)]],choices:opts(D.b,"Refuse and face a vote",["Buy them out",b.capital>=cost])})}
// Out of the top job, still an owner. Whoever is next in line takes over.
function bizOust(b,years){const h=b.heir||(b.heir={name:pick(ACTOR_FIRST)+" "+pick(ACTOR_LAST),smarts:70,ready:60});b.run=1;b.salary=0;b.care=null;b.road=null;b.out=C().age+years;if(b.pub)b.pub.guide=null;return h.name}
function bizActGive(b,d){const c=C();
 if(d==="div"){if(b.hired){const n=Math.round(Math.max(0,b.net)*.25);b.capital-=n;return money(n)+" went out to the owners"}b.pub.payout=50;b.pub.lock=c.age+3;return"Half of all profit now goes to shareholders"}
 if(d==="close"){const n=bizActShut(b),i=bizInd(b.ind);bizReplan(b,()=>{b.locs=Math.max(1,b.locs-n);b.perf=clamp(b.perf+8)});b.capital+=Math.round(bizPx(i.cost)*.35)*n;for(const s of b.staff)s.morale=clamp(s.morale-8);return n+" "+(n===1?i.place+" closed":bizPlaces(i)+" closed")}
 b.seat=c.age+5;b.salary=b.hired?Math.round(b.salary*.9):Math.min(b.salary,bizPayCap(b));return"Their pick joined the board"}
function bizActDo(b,i,x){const c=C(),ceo=x.d==="ceo",quiet=()=>{b.bad=0;bizFold(b)};
 if(i===2){const n=bizActCost(b,x.pct),k=1-x.pct/100;b.capital-=n;b.bad=0;if(b.pub){b.holders=b.holders.filter(h=>h.name!==x.n).map(h=>({name:h.name,pct:h.pct/k}));b.own=bizOwn(b)/k;b.pub.shares*=k}else bizFold(b);bizConf(b,-5);b.actAt=c.age+1;b.lure=1;write(b.name+" paid "+x.n+" "+money(n)+" to go away. Other investors took note.");return true}
 if(i===0){b.bad=0;if(ceo){if(b.hired){bizLeave("resigned",.5);return}bizConf(b,15);add("mood",-5);add("stress",-10);write("You stepped aside at "+b.name+". "+bizOust(b,1)+" runs it now, and you kept your shares.");return}
  const t=bizActGive(b,x.d);bizConf(b,12);write("You agreed with "+x.n+". "+t+".");return true}
 add("stress",8);if(ch(bizActOdds(b))){quiet();bizConf(b,Math.max(10,45-bizTrust(b)));add("mood",5);write("The vote went your way. "+x.n+" sold its shares and left.");return true}
 b.bad=0;add("mood",-8);if(ceo){if(b.hired){bizLeave("fired",.5);return false}bizConf(b,5);write("Shareholders voted you out as CEO of "+b.name+". "+bizOust(b,3)+" runs it now. You still own your shares.");return false}
 const t=bizActGive(b,x.d);bizConf(b,-5);write("You lost the vote to "+x.n+". "+t+".");return false}
// ---- Each kind of business has one thing to look after, and once in a while somebody checks ----
function bizCheck(b){const k=bizSect(bizInd(b.ind)).k,r=bizUp(b)+ri(-25,25),x=r>=70?1:r>=38?2:3,e=k[x],w={co:b.name};
 if(x<3){bizFx(b,e);return write(k[0]+": "+bizFill(e.t,w))}
 const K=bizK(b),g=bizSect(bizInd(b.ind)).g;queueP({kind:"bizev",ctx:{id:"check"},cat:"Business",title:k[0],tone:"no",text:bizFill(e.t,w),rows:[["Lost sales",money(Math.round(-(b.rev||0)*(e.rev||0)))],["Put it right",money(Math.round(K*.04))+(K*.04>Math.max(0,b.capital)?" (debt)":"")+" · halves the damage"],["Company capital",money(b.capital)]],meters:[[g[0],bizUp(b)]],choices:opts("Put it right","Take the hit")})}
function bizCheckDo(b,i){const e=bizSect(bizInd(b.ind)).k[3];if(i===1){bizFx(b,{...e,t:0});return write("You took the hit at "+b.name+" and hoped people would forget."),false}
 const half={};for(const k in e)if(k!=="t")half[k]=k==="rev"?e[k]/2:Math.round(e[k]/2);bizFx(b,{...half,up:25});const n=Math.round(bizK(b)*.04);b.capital-=n;write("You spent "+money(n)+" putting things right at "+b.name+". People noticed the effort.");return true}
// ---- Drug trials: three phases, one a year ----
const bizRxOdds=(b,x)=>Math.min(.95,Math.max(.1,BIZ_RX[x.k].p[x.ph-1]+(bizUp(b)-50)/300+(C().st.smarts-50)/400)),bizRxCost=(b,k,ph)=>Math.round(bizK(b)*BIZ_RX[k].c[ph-1]);
function bizRxTurn(b){const x=b.rx,X=BIZ_RX[x.k],ok=ch(bizRxOdds(b,x)),last=x.ph>=3,name="treatment for "+x.w;x.age=C().age;
 const next=last?0:bizRxCost(b,x.k,x.ph+1),debt=next>Math.max(0,b.capital)?" (debt)":"",sell=Math.round(bizK(b)*X.b*(x.ph*.35)),q=(id,title,tone,text,rows,choices)=>queueP({kind:"bizev",ctx:{id:"rx",s:id,next,sell},cat:"Drug trial",title,tone,text,rows,choices});
 if(ok&&last)return q("win","It works","yes","Your "+name+" passed its final trial and was approved. The patent is yours for eight years. What will it cost patients?",[["Fair price","Sales +"+Math.round(X.b*100)+"%, brand and karma up"],["All they can pay","Sales +"+Math.round(X.b*140)+"%, brand and karma down"]],opts("Set a fair price","Charge all they can pay"));
 if(ok)return q("next","Phase "+x.ph+" worked","yes","The "+name+" passed phase "+x.ph+" of 3.",[["Phase "+(x.ph+1),money(next)+debt+" · "+Math.round(bizRxOdds(b,{...x,ph:x.ph+1})*100)+"% it works"],["Sell the research",money(sell)],["Company capital",money(b.capital)]],opts("Pay for phase "+(x.ph+1),"Sell the research","Stop here"));
 q("fail","Phase "+x.ph+" failed","no","The "+name+" made some of the volunteers sick. Only your team knows.",[["Stop the trial","Confidence −6, karma up"],["Bury the results",(last?"It goes on sale":money(next)+debt)+" · 25% a year it comes out, up to 8 years in prison"]],opts("Stop the trial","Bury the results"))}
function bizRxDo(b,i,x){const r=b.rx;if(!r)return;const X=BIZ_RX[r.k],on=()=>{b.capital-=x.next;r.ph++},win=k=>{bizReplan(b,()=>(b.pat||(b.pat=[])).push({w:r.w,b:Math.round(X.b*k*100)/100,until:C().age+8,...(r.hid?{hid:1}:{}),...(r.old?{old:1}:{})}));b.rx=null};
 if(x.s==="win"){win(i===0?1:1.4);bizBrand(b,i===0?12:-8);add("karma",i===0?8:-12);if(i===0)publicFameChange(2);bizConf(b,i===0?6:10);write(i===0?"Your treatment for "+r.w+" is on sale at a fair price. Letters from patients cover a whole wall.":"Your treatment for "+r.w+" is on sale, for those who can afford it.");return true}
 if(x.s==="next"){if(i===0){on();write("Phase "+r.ph+" has started. You'll know in a year.");return true}b.rx=null;if(i===1){b.capital+=x.sell;write("You sold the research for "+money(x.sell)+".");return true}write("You stopped the trial while you were ahead.");return}
 if(i===0){b.rx=null;bizConf(b,-6);add("karma",5);write("You stopped the trial and told the volunteers the truth.");return false}
 add("karma",-15);add("stress",8);r.hid=1;if(r.ph>=3)win(1);else on();write("You buried the results. "+(b.rx?"The trial goes on.":"The treatment is on sale.")+" You think about the volunteers at night.");return false}
// A buried trial can surface for as long as the drug or the trial is around.
function bizRxLeak(b){const bad=(b.pat||[]).find(x=>x.hid),r=b.rx?.hid?b.rx:null;if(!bad&&!r||!ch(.25))return false;const w=(bad||r).w;b.pat=(b.pat||[]).filter(x=>!x.hid);if(r)b.rx=null;bizBrand(b,-35);bizConf(b,-30);const n=Math.round(bizK(b)*.15);b.capital-=n;
 write("A volunteer told the world about the buried trial. Your treatment for "+w+" was pulled and "+b.name+" paid "+money(n)+"."+((bad||r).old?" It happened before your time, so nobody blamed you.":""));if(!(bad||r).old)startTrial("hiding drug trial results",[2,8],"You were charged with hiding what your treatment for "+w+" did to people.");return true}
// ---- Handing the company on ----
const bizHeirs=()=>ppl("child").filter(p=>p.age>=18&&p.age<70),bizRunFit=b=>Math.round(20+b.heir.ready*.65),bizRunCut=b=>b.heir.id?.05:.1;
const bizFit=c=>c.fit<30||c.st.health<50;
// The person in charge plans production, keeps the team full, looks after the place and opens new locations when there's money.
function bizRunYear(b){const h=b.heir;if(h.id&&!person(h.id)?.alive){b.heir={name:pick(ACTOR_FIRST)+" "+pick(ACTOR_LAST),ready:45,smarts:60};tell("biz",b.heir.name+" stepped in to run "+b.name+".",{rep:1})}
 const i=bizInd(b.ind),need=bizCore(b)*4;if(b.staff.length<need)b.staff.push(...bizStaff(b.ind,need-b.staff.length));b.up=Math.max(bizUp(b),Math.round(45+b.heir.ready*.35));
 const cost=bizOpenCost(b),n=b.heir.ready>=50&&b.net>0?Math.min(bizOpenLeft(b),Math.floor(b.capital*.5/cost)):0;if(n>0){bizOpen(b,n,cost);tell("biz",b.heir.name+" opened "+n+" new "+(n===1?i.place:bizPlaces(i))+".",{b:"",rep:1,row:["Opened",n+" new "+(n===1?i.place:bizPlaces(i))]})}
 for(const p of b.products)p.units=Math.round(bizDemandUnits(b,p)*.95);if(b.play)bizPlay(b)?.auto?.(b)}
// They pay down the company loan out of spare money, and see drug trials through honestly.
function bizRunLate(b){const h=b.heir,pay=Math.min(b.loan||0,Math.floor(Math.max(0,b.capital)/2)),x=b.rx;
 if(pay>0){b.loan-=pay;b.capital-=pay;tell("biz",h.name+" repaid "+money(pay)+" of the company loan.",{b:"",rep:1,row:["Loan repaid",money(pay)]})}
 if(!x||x.age>=C().age)return;const w=x.w,ok=ch(bizRxOdds(b,x));x.age=C().age;
 if(!ok){b.rx=null;return tell("biz",h.name+" stopped the "+w+" trial after phase "+x.ph+" failed.",{rep:1})}
 if(x.ph>=3){bizReplan(b,()=>(b.pat||(b.pat=[])).push({w,b:BIZ_RX[x.k].b,until:C().age+8,...(x.hid?{hid:1}:{}),...(x.old?{old:1}:{})}));b.rx=null;return tell("biz","The treatment for "+w+" was approved, and "+h.name+" set a fair price.",{rep:1})}
 const n=bizRxCost(b,x.k,x.ph+1);if(b.capital<n){const sell=Math.round(bizK(b)*BIZ_RX[x.k].b*(x.ph*.35));b.rx=null;b.capital+=sell;return tell("biz",h.name+" sold the "+w+" research for "+money(sell)+".",{rep:1})}
 b.capital-=n;x.ph++;tell("biz","The "+w+" trial passed phase "+(x.ph-1)+", and "+h.name+" paid for the next one.",{rep:1})}
// ---- Trading on what you know ----
const bizNews=b=>1+(b.pub?.tip?.d||0),bizTradeOdds=pct=>Math.min(.85,.2+pct*.02+.12*(C().bizTrades||0));
function bizTraded(b,pct,n){const c=C(),h=c.bizInside,p=bizTradeOdds(pct);c.bizInside={name:b.name,age:c.age,p:Math.min(.9,p+(h?h.p*.5:0)),fine:Math.max(bizPx(10000),Math.round(n*Math.abs(b.pub.tip.d)*3))+(h?.fine||0)};c.bizTrades=(c.bizTrades||0)+1;add("karma",-6);add("stress",6)}
// ---- The roadshow: three rooms, then you name a price ----
const bizSellOdds=(dem,k)=>Math.min(.98,Math.max(.03,(dem-BIZ_OFFER[k][2])/50+.5)),bizHype=b=>bizPart(b)*BIZ_PUBX*(.9+bizMood()/100*.4),bizFair=(b,x=1)=>Math.max(1,Math.round(bizCash(b)+bizHype(b)*x));
function bizRoadAsk(b,lead){const r=b.road,t=lead?lead+" ":"",m={meters:[["Investor demand",r.dem]]};
 if(r.i<3){const x=BIZ_ROAD[r.q[r.i]];return bizAsk("Pitch "+(r.i+1)+" of 3",t+x.who+" asks: \""+x.q+"\"",x.a.map(a=>[a.b,Math.round(bizPitch(b,a)*100)+"% it lands"+(a.ps?" ("+bizStatName(a.ps)+")":"")]),x.a.map((a,k)=>[a.b,"pitch|"+k]),m)}
 return bizAsk("Set the price",t+"The pitches are done. Ask too much and nobody buys. Ask too little and you leave money behind.",[["Selling",r.f+"% of the company"],["Underwriters keep","7%"],["If it doesn't sell out","The deal is off for this year"]],[["Ring the bell","offerDo"],["Call it off","roadStop"]],{...m,form:[{id:"bzoffer",label:"Asking price",opts:BIZ_OFFER.map((o,k)=>{const pre=bizFair(b,o[1]),raise=pre*r.f/(100-r.f);return[k,o[0]+" · raises "+money(Math.round(raise))+" · "+Math.round(bizSellOdds(r.dem,k)*100)+"% sells"]}),val:1}]})}
// ---- Career and life: prompts that tie acting and business to family, health, work and the law ----
const linkP=(id,cat,title,text,rows,choices,ctx={},meters)=>queueP({kind:"link",ctx:{id,...ctx},cat,title,tone:"friend",text,rows,meters,choices});
const linkFamily=()=>{const m=partner(),k=ppl("child").filter(x=>x.alive&&x.age<13);return[m,...k].filter(Boolean)};
// Who could keep the company running while you're gone.
const bizDeputy=()=>alive().filter(p=>["spouse","partner","child","sibling","mother","father"].includes(p.rel)&&p.age>=18&&p.age<75&&p.close>=50).sort((a,b)=>b.smarts-a.smarts)[0];
function bizCareAsk(b){const d=bizDeputy(),n=Math.round(bizStake(b)*.6);
 linkP("care","Business","Who runs it now?","You can't run "+b.name+" from "+(C().prison?"a cell":"hiding")+". Somebody has to.",[["Family",d?d.first+" · smarts "+d.smarts+"/100":"Nobody close enough"],["Caretaker","10% of profit"],["Quick sale",money(n)],...(b.salary?[["Your salary",C().prison?"Paused until you're out":"Paused while you hide"]]:[])],opts([d?"Ask "+d.first:"Ask family",!!d],"Hire a caretaker","Sell it cheap"),{who:d?.id})}
// A project is starting: does the rest of your life have room for it?
function actorLink(s,tv){const c=C(),a=c.actor;if(!s||c.prison||a.childActive)return;if(s.voice||c.age<18){if(ch(.5))onsetPrompt(s,tv?"show":"film");return}const gross=s.rate*(tv?s.episodes:1),slot=tv?"show":"film";
 if((c.st.health<40||c.stress>75||c.addict.alcohol>60)&&(a.fitAge==null||c.age-a.fitAge>=6)&&ch(.5)){a.fitAge=c.age;const cost=Math.max(px(2000),Math.round(gross*.05));
  return linkP("fit","Acting","Fit to film?",(c.addict.alcohol>60?"The drinking is starting to show.":c.st.health<40?"Your body is telling you to stop.":"You haven't slept properly in weeks.")+" The first day on "+s.title+" is close.",[["Push through","35% chance you collapse"],["Ask for a delay","Standing −3, a year later"],["Get help",money(cost)]],opts("Push through","Ask for a delay",["Get help first",c.money>=cost]),{slot,cost},[["Health",c.st.health],["Stress",c.stress]])}
 if(!s.clash&&(c.job&&!c.job.partTime||c.biz&&!c.biz.run)&&(a.clashAge==null||c.age-a.clashAge>=4)&&ch(.6)){s.clash=1;a.clashAge=c.age;const j=c.job;
  return linkP("clash","Acting","Schedule clash",s.title+" shoots when "+(j?"you're due at work.":c.biz.name+" needs you most."),j?[["Unpaid leave","−"+money(Math.round(j.salary*.4))],["Do both","Stress +15, job −15"]]:[["Hand it to a deputy","Company performance −10"],["Do both","Stress +15, both suffer"],["Company first","Your performance −10"]],j?opts("Take unpaid leave","Do both","Quit your job"):opts("Hand it to a deputy","Do both","Put the company first"),{slot,job:!!j})}
 const F=linkFamily();if(F.length&&(c.setAge==null||c.age-c.setAge>=6)&&ch(.35)){c.setAge=c.age;const cost=Math.max(px(2000),Math.round(gross*.05)),who=list(F.slice(0,2).map(p=>p.first));
  linkP("set","Acting","Home or the set",s.title+" films far from home for months. "+who+" "+(F.length>1?"want":"wants")+" to know what the plan is.",[["Bring them along",money(cost)+" · closer"],["Fly home a lot","Performance −6, stress +5"],["Stay on set","Performance +6, family −10"]],opts(["Bring them along",c.money>=cost],"Fly home whenever you can","Stay focused on the work"),{slot,cost})}
 if(ch(.5))onsetPrompt(s,slot)}
// Something happens on set that fits the kind of project it is. [button, stat that helps, chance, if it works, if it doesn't]
CASTING.onset=[
 {id:"stunt",g:["Action","Thriller","Western"],t:"The big stunt",x:"The stunt team has set up a jump between two rooftops for {t}. The director would love to see your face in the shot.",c:[["Do it yourself","fit",55,{perf:12,pop:6},"You nailed the jump in one take. The crew cheered.",{health:-14,perf:2},"You came down hard and finished the day in an ice bath."],["Let the double do it",null,100,{perf:1},"The double made it look easy. You got the close-up."],["Ask for a safer version","smarts",65,{perf:6},"Your idea was safer and looked better.",{perf:-3},"The new version looked flat on camera."]]},
 {id:"fight",g:["Action","Western","Adventure","Crime"],t:"Fight day",x:"Your screen fight in {t} runs three minutes without a cut. Your opponent is twice your size.",c:[["Do the whole fight","fit",55,{perf:11,pop:4},"You hit every mark. It looked real because it nearly was.",{health:-10,perf:1},"You took an elbow to the ribs on take six."],["Slow it down and rehearse","smarts",75,{perf:6,stress:4},"The extra day of rehearsal paid off.",{perf:-2,stress:5},"You ran out of time and shot it half ready."],["Cut it into short shots",null,100,{perf:0},"It works, but nobody will talk about it."]]},
 {id:"animal",g:["Western","Adventure","Fantasy","Family"],t:"Your scene partner has hooves",x:"The horse you're meant to ride in {t} won't stand still, and the light is going.",c:[["Calm it down yourself","karma",60,{perf:9,mood:4},"It followed you around for the rest of the shoot.",{health:-7},"It stepped on your foot. Twice."],["Shoot with a mechanical one",null,100,{perf:-2},"It looked fake, but everyone went home on time."],["Improvise with the chaos","charm",50,{perf:10,pop:4},"The unplanned moment stayed in the film.",{perf:-4},"You lost the light and the scene."]]},
 {id:"chem",g:["Romance"],t:"No spark",x:"The love scene in {t} isn't working. The director says you two look like coworkers.",c:[["Spend the evening talking","charm",65,{perf:9,bond:8},"By morning you had a rhythm, and it showed.",{perf:-2,bond:-3},"You talked about traffic for two hours."],["Trust the script",null,100,{perf:2},"You played it straight, and it was fine."],["Try something unplanned","charm",45,{perf:13,pop:5},"The look you gave them wasn't in the script. It made the trailer.",{perf:-5,bond:-4},"Your co-star didn't enjoy the surprise."]]},
 {id:"joke",g:["Comedy","Family"],t:"The joke isn't landing",x:"Take after take, the big joke in {t} gets nothing. The writer is chewing a pencil.",c:[["Make up a new line","charm",50,{perf:12,pop:6},"The crew laughed so hard they ruined the take. They used it anyway.",{perf:-4},"Silence. Somebody coughed."],["Play it completely serious","smarts",60,{perf:8},"Deadpan was the answer.",{perf:-2},"Now it was just sad."],["Do it as written",null,100,{perf:1},"It got a polite smile."]]},
 {id:"scream",g:["Horror"],t:"Night shoot",x:"It's four in the morning in a real abandoned hospital, and {t} needs one more scream.",c:[["Give it everything","health",60,{perf:11,health:-3},"Your scream set off a car alarm two streets away.",{perf:1,health:-9},"You lost your voice for a week."],["Let the sound team help",null,100,{perf:0,stress:-3},"They'll fix it later. You went to bed."],["Ask to be scared for real","charm",50,{perf:12,mood:-5},"You didn't sleep, but the take was perfect.",{perf:-2,mood:-8},"You ran off set and wouldn't come back."]]},
 {id:"crying",g:["Drama","Romance","Medical"],t:"The crying scene",x:"Today is the scene where your character in {t} falls apart. The set has gone quiet.",c:[["Use a real memory","mood",60,{perf:12,mood:-6},"Nobody moved for a full minute after the cut.",{perf:-2,mood:-9},"You couldn't stop crying, or start acting."],["Use the menthol trick",null,100,{perf:2},"Real tears, fake sadness. It worked."],["Play it dry-eyed","smarts",50,{perf:10},"Holding back broke more hearts than tears would have.",{perf:-4},"The director asked if you felt well."]]},
 {id:"court",g:["Crime","Mystery","Drama"],t:"Four pages of dialogue",x:"Your closing speech in {t} is four pages long, and the writer changed half of it at breakfast.",c:[["Learn it all by noon","smarts",55,{perf:12,stress:4},"Word perfect, in one take.",{perf:-4,stress:6},"You blanked on page three. Again."],["Use cue cards",null,100,{perf:1},"Your eyes gave it away a little."],["Ask to cut it in half","charm",60,{perf:6},"The short version hit harder.",{perf:-1,bond:-3},"The writer took it personally."]]},
 {id:"twist",g:["Mystery","Thriller","Crime"],t:"Who did it?",x:"The director of {t} won't tell the cast who the killer is. You think you've worked it out.",c:[["Hint at it in your acting","smarts",55,{perf:10,pop:5},"Fans will rewatch it just to catch your clues.",{perf:-4},"You guessed wrong and gave away nothing but confusion."],["Say nothing",null,100,{perf:2},"You kept your theory to yourself."],["Bet the crew on it","charm",50,{bond:7,mood:4},"You won the bet and bought everyone dinner.",{bond:-3,mood:-2},"You lost, and they won't let you forget it."]]},
 {id:"terms",g:["Medical","Sci-fi"],t:"Say it like you mean it",x:"Your lines in {t} are full of words nobody on set can pronounce.",c:[["Learn what they mean","smarts",60,{perf:9,skill:1},"You sounded like you'd done this for twenty years.",{perf:-2,stress:4},"You understood it perfectly and still tripped over it."],["Say them fast",null,100,{perf:1},"Speed hides a lot."],["Shadow a real expert","charm",65,{perf:10,mood:2},"A day with a professional changed how you stood, spoke and looked.",{perf:0,stress:3},"They were busy, and you were in the way."]]},
 {id:"suit",g:["Sci-fi","Fantasy"],t:"The costume",x:"Your costume in {t} weighs forty pounds, and the zip is on the back.",c:[["Wear it all day","fit",60,{perf:9},"By the evening you moved as if you were born in it.",{perf:1,health:-6},"You fainted next to the sandwich table."],["Ask for a lighter one",null,100,{perf:1},"It looks cheaper, but you can breathe."],["Act around it","charm",55,{perf:8,pop:3},"You turned the stiffness into the character.",{perf:-3},"You looked like a wardrobe."]]},
 {id:"cold",g:["Adventure","Western","Fantasy"],t:"The weather turns",x:"A storm rolls over the location for {t}. The director wants to keep shooting.",c:[["Shoot in the storm","health",55,{perf:11,pop:5},"You can't fake weather like that.",{health:-9},"You got the shot and a fever."],["Wait it out",null,100,{stress:3,bond:3},"You played cards in the tent for two days."],["Rewrite it for indoors","smarts",55,{perf:7},"The quiet version was better.",{perf:-3},"Nobody liked the indoor version."]]},
 {id:"booth",g:["voice"],t:"Alone in the booth",x:"Hour six of recording {t}. The director wants the line again, but \"more purple\".",c:[["Try a strange new voice","charm",50,{perf:12,pop:5},"That was it. That was purple.",{perf:-4},"That was brown."],["Ask what purple means","smarts",70,{perf:6},"It meant slower. You could have been home by now.",{perf:-1,bond:-2},"Now the director is upset too."],["Give the same read again",null,100,{perf:1},"They called it perfect, for some reason."]]},
 {id:"tableread",g:["tv"],t:"The table read",x:"At the table read for {t}, your character has almost nothing to do this season.",c:[["Pitch a story","smarts",50,{perf:9,pop:6},"The writers loved it, and now you have an episode of your own.",{bond:-4},"The writers smiled and changed nothing."],["Make the small part count","charm",60,{perf:8},"Two lines, and people quoted both.",{perf:-2},"Two lines, and one was cut."],["Complain to the producer","karma",30,{pop:4,bond:-3},"You got more scenes and some cold looks.",{rep:-3,bond:-6},"Word got around that you complain."]]},
 {id:"wires",g:["hero"],t:"Forty feet up",x:"You're flying on wires for {t}. The harness hurts, and the green screen goes on forever.",c:[["Do every take","fit",60,{perf:11,pop:4},"For a second, you really were flying.",{perf:2,health:-10},"The harness left bruises for a month."],["Share it with your double",null,100,{perf:3},"You split the day and both went home whole."],["Ask to see the drawings","smarts",65,{perf:7},"Once you knew what was meant to be there, it clicked.",{perf:-1},"The drawings were of a different scene."]]},
 {id:"kidvisit",g:["hero"],t:"A small visitor",x:"A sick child visits the set of {t}. They only want to meet your character.",c:[["Stay in costume all afternoon","karma",75,{mood:8,karma:4,rep:2},"You were late for two scenes, and nobody minded.",{karma:3,stress:4},"You ran out of stories, but they didn't notice."],["Say hello between takes",null,100,{mood:2,karma:1},"You signed a poster and went back to work."],["Give them your prop",null,100,{karma:3,mood:4,rep:-1},"The prop team is still looking for it."]]},
 {id:"costar",g:["any"],t:"A co-star keeps missing lines",x:"It's take nineteen on {t}, and your co-star is close to tears.",c:[["Run lines with them","karma",70,{bond:10,perf:4,karma:2},"They got it on the next take and hugged you.",{bond:4,stress:5},"It took nine more takes, but they won't forget it."],["Keep your focus",null,100,{perf:3},"You stayed ready, and your half was good."],["Complain loudly",null,100,{perf:4,bond:-12,karma:-4,rep:-1},"They replaced your co-star's lines. The room went cold."]]},
 {id:"late",g:["any"],t:"Behind schedule",x:"{t} is a week behind. The producer asks if you'll work through the weekend for free.",c:[["Say yes",null,100,{rep:3,bond:4,stress:8},"The crew noticed who stayed."],["Ask to be paid","charm",55,{rep:1},"They found the money.",{rep:-2},"They found someone who said yes."],["Say no",null,100,{rep:-2,mood:3,stress:-3},"You slept in, and they shot around you."]]}];
const FX_NAME={perf:"performance",pop:"popularity",bond:"cast bond",rep:"standing",skill:"acting skill"};
const fxText=o=>Object.entries(o).filter(x=>x[1]).map(([k,n])=>(FX_NAME[k]||k)+" "+(n<0?"−":"+")+Math.abs(n)).join(", ")||"no change";
const onsetOdds=x=>x[2]>=100?100:Math.max(5,Math.min(95,x[2]+(x[1]?Math.trunc((castStat(x[1])-50)/4):0)));
function onsetPrompt(s,slot){const a=C().actor;if(a.onsetAge!=null&&C().age-a.onsetAge<3)return;const seen=a.onset||(a.onset=[]),fits=e=>e.g.includes("hero")?!!s.universe:e.g.includes("any")&&!s.voice||(s.voice?e.g.includes("voice"):e.g.includes(s.genre)||slot==="show"&&e.g.includes("tv"));
 let L=CASTING.onset.filter(e=>fits(e)&&!seen.includes(e.id));if(!L.length)return;
 const top=L.filter(e=>e.g.includes("hero")),own=top.length&&ch(.5)?top:L.filter(e=>!e.g.includes("any"));if(own.length&&ch(.8))L=own;const e=pick(L);a.onsetAge=C().age;seen.push(e.id);if(seen.length>6)seen.shift();
 linkP("onset","On set",e.t,e.x.replace("{t}",s.title),e.c.map(x=>{const n=onsetOdds(x);return[x[0],n>=100?cap(fxText(x[3])):n+"%: "+fxText(x[3])+"; if not, "+fxText(x[5])]}),opts(...e.c.map(x=>x[0])),{slot,ev:e.id})}
function onsetResolve(x,i){const c=C(),s=c.actor?.[x.slot],e=CASTING.onset.find(k=>k.id===x.ev),o=e?.c[i];if(!s||!o)return;const ok=ch(onsetOdds(o)/100),fx=ok?o[3]:o[5];
 for(const[k,n]of Object.entries(fx)){if(k==="perf")s.perf=clamp(s.perf+n);else if(k==="pop")s.pop=clamp((s.pop??s.score)+n);else if(k==="rep")repAdd(n);else if(k==="skill")c.actor.skill=clamp(c.actor.skill+n);else if(k==="bond"){for(const m of s.cast||[]){const q=person(m.id);if(q)q.close=clamp(q.close+n)}}else add(k,n)}
 write(ok?o[4]:o[6]);S.verdict={kicker:s.title,title:ok&&o[2]<100?"It worked":ok?"Back to work":"Not your best day",tone:ok?"yes":"no",rows:Object.entries(fx).filter(y=>y[1]).map(([k,n])=>[cap(FX_NAME[k]||k),(n<0?"−":"+")+Math.abs(n)])}}
// Once a year, if there is room among this year's prompts.
function lifeLink(n){const c=C();if(!c.alive||c.age<16)return;
 if(c.famName&&!c.prison){const f=c.famName;c.famName=null;return linkP("name","Acting","The family name","People still talk about "+f.from+"'s work on screen. If you ever want to act, that name opens doors, and it follows you through them.",[["Use the name","Callbacks +15, some fame, standing −8"],["Your own name","Standing +6, no favors"]],opts("Use the family name","Make your own name"),{fame:f.fame})}
 if(n>=2||c.prison)return;const a=c.actor,b=c.biz,m=partner();
 if(a?.show&&a.show.year===c.age){actorLink(a.show,true);if(S.pending)return}
 if(b&&!b.run&&b.years>=2&&m&&!b.wed&&ch(m.close<50?.25:.12)){const cost=px(8000);b.wed=c.age;return linkP("wed","Business","Married to the business",m.first+" says you're married to "+b.name+", not to "+(m.g==="male"?"him":"her")+".",[["Cut back","Company performance −12"],["Take a trip",money(cost)],["Keep going",m.first+" −15, performance +4"]],opts("Cut back your hours",["Take a trip together",c.money>=cost],"The company needs me"),{who:m.id,cost},[["Relationship",m.close]])}
 if(b?.wed!=null&&c.age-b.wed>=5)b.wed=null}
// A divorce reaches the company too.
function splitCompany(p){const c=C(),b=c.biz;if(!b||bizOwn(b)<5)return;const share=Math.round(bizStake(b)*.3);if(share<1)return;
 linkP("split","Business","Dividing the company",p.first+"'s lawyer wants a piece of "+b.name+".",[["Hand over shares","30% of your stake"],["Buy them out",money(share)],["Company borrows it",money(share)]],opts("Hand over shares",["Pay from your own money",c.money>=share],["Let the company borrow it",(b.loan||0)+share<=bizValue(b)*.6]),{n:share,who:p.first+" "+p.last})}
function resolveLink(p,i){const c=C(),a=c.actor,b=c.biz,x=p.ctx,s=x.slot&&a?.[x.slot],perf=n=>{if(s)s.perf=clamp(s.perf+n)},bp=n=>{if(b)b.perf=clamp(b.perf+n)},pay=n=>{c.money-=n;return money(n)};
 if(x.id==="ceo")return ceoAnswer(x,i);if(x.id==="onset")return onsetResolve(x,i);if(x.id==="spoil")return spoilerResolve(x,i);
 if(x.id==="wages"){if(i===0){pay(x.n);add("karma",10);write("You paid the last wages at "+x.name+" out of your own pocket. The staff won't forget it.","+Karma")}else{add("karma",-10);add("mood",-3);write("You walked away from the last payroll at "+x.name+".","−Karma")}return}
 if(x.id==="name"){const A=c.actor??={skill:0,renown:0,credits:[],agent:null};if(i===0){A.nep=1;A.renown=Math.max(A.renown||0,x.fame);repAdd(-8);write("You'll audition under the family name. Doors open faster, and people whisper.")}else{repAdd(6);write("You decided any credit you earn will be your own.")}return}
 if(x.id==="care"&&b){const d=person(x.who);if(i===0&&d){b.care="family";b.careFit=30+Math.round(d.smarts*.5);closer(d.id,4);write(d.first+" is running "+b.name+" while you're away.")}else if(i===2){bizExit(Math.round(bizCap(b)*.6),"You sold "+b.name+" in a hurry.")}else{b.care="hire";write("A caretaker is running "+b.name+" for 10% of the profit.")}return}
 if(x.id==="split"&&b){if(i===1&&c.money>=x.n){pay(x.n);write("You paid "+money(x.n)+" to keep all of your shares.")}else if(i===2){b.loan=(b.loan||0)+x.n;write(b.name+" borrowed "+money(x.n)+" to settle the divorce.")}else{const cut=bizOwn(b)*.3;b.own=bizOwn(b)-cut;(b.holders||(b.holders=[])).push({name:x.who,pct:cut});b.salary=Math.min(b.salary,bizPayMax(b));write(x.who+" now owns "+Math.round(cut)+"% of "+b.name+".")}return}
 if(x.id==="wed"){const q=person(x.who);if(i===0){bp(-12);if(q)closer(q.id,12);add("stress",-6);write("You left the office on time all year. Things feel better at home.")}else if(i===1){pay(x.cost);if(q)closer(q.id,7);add("mood",4);write("You took a real trip together and only checked your phone twice.")}else{bp(4);if(q)closer(q.id,-15);write("You chose the company. "+(q?q.first:"Your partner")+" went quiet.")}return}
 if(x.id==="set"){if(i===0){pay(x.cost);for(const q of linkFamily())closer(q.id,6);write("Your family came along for the shoot. It cost "+money(x.cost)+" and was worth it.")}else if(i===1){perf(-6);add("stress",5);for(const q of linkFamily())closer(q.id,3);write("You flew home every chance you got. You were tired on set.")}else{perf(6);for(const q of linkFamily())closer(q.id,-10);write("You stayed on set and gave it everything. You missed a lot at home.")}return}
 if(x.id==="clash"){if(x.job){if(i===0){if(c.job)pay(Math.round(c.job.salary*.4));write("You took unpaid leave to film.")}else if(i===1){add("stress",15);if(c.job)c.job.perf=clamp(c.job.perf-15);write("You worked days and filmed nights. Your boss noticed.")}else{const t=c.job?jobTitle(c.job).toLowerCase():"";if(c.job)endJob();write("You quit your job"+(t?" as "+t:"")+" to act.")}}
  else if(i===0){bp(-10);write("A deputy ran "+(b?b.name:"the company")+" while you filmed. Things slipped a little.")}else if(i===1){add("stress",15);bp(-6);perf(-6);write("You took calls between takes. Both jobs got half of you.")}else{perf(-10);bp(3);write("The company came first. You turned up on set underprepared.")}return}
 if(x.id==="fit"){if(i===0){if(ch(.35)){add("health",-15);if(s)s.year=c.age+1;write("You collapsed on the first week of filming. The production was pushed back a year.","−15 Health")}else{add("stress",6);perf(4);write("You pushed through, and the strain gave the part an edge.")}}
  else if(i===1){repAdd(-3);add("stress",-12);if(s)s.year=c.age+1;write("The studio agreed to wait a year. They weren't happy.")}else{pay(x.cost);add("stress",-15);add("health",8);c.addict.alcohol=clamp(c.addict.alcohol-25);if(c.habits.drink==="heavy")c.habits.drink="social";perf(-5);write("You got help before filming started. You lost some rehearsal time, and it was the right call.")}}}
// ---- Actions ----
// The two or three things that make this industry different, in words.
const bizMatters=i=>{const t=k=>bizT(i,k);if(BIZ_PLAY[i.id])return BIZ_PLAY[i.id].matters;return[t("ql")>=1.3?"quality":"",t("bw")>=1.3?"brand":"",t("rn")>=1.3?"high rent":"",t("wg")>=1.3?"high wages":"",t("vol")>=1.5?"wild swings":t("vol")<=.6?"steady demand":"",i.own.rx?"drug trials":""].filter(Boolean).slice(0,3).join(", ")||"a bit of everything"};
const bizAsk=(title,desc,rows,buttons,x)=>R("",false,null,{ask:Object.assign({a:"biz",title,cat:"Business",icon:"wallet",desc,rows,buttons},x||{})});
const bizDone=(title,msg)=>R(msg,true,null,{title,tone:"yes"});
const bizNo=msg=>R(msg,false,{kicker:"Business",title:"Not right now",body:msg,tone:"no"});
const bizM_=n=>money(Math.round(n));
function bizAction(cmd,v){v=v||{};return act(0,()=>{
 const c=C(),[op,arg]=String(cmd).split("|"),m=bizMarket(),b=c.biz,cash=n=>c.money>=n;
 if(op==="found"||op==="foundName"){const i=bizInd(arg),stop=bizStop(),cost=bizPx(i.cost);if(stop)return bizNo(stop);
  const name=op==="foundName"||!ui.bizName||ui.bizFor!==i.id?bizName(i.id):ui.bizName;ui.bizName=name;ui.bizFor=i.id;
  return bizAsk("Start "+bizKind(i),i.line+" Open \""+name+"\"."+(c.job?" You'll leave your job.":"")+bothWarn(),[["Startup cost",money(cost)],["Includes","1 "+i.place+", 4 staff, "+money(Math.round(cost*bizSeed(i)))+" capital"],["What matters",bizMatters(i)]],[["Start the company","foundDo|"+i.id],["Another name","foundName|"+i.id],["Never mind","cancel"]],{meters:[["Demand",m.d[i.id]],["Competition",m.c[i.id]],["Your know-how",bizKnow(i)]],form:BIZ_PLAY[i.id]?.form?.(v)||[{id:"bzfirst",label:"Main product",opts:i.types.map(t=>[t,t+" · "+bizUnit(bizBase((t)))]),val:v.bzfirst||i.types[0]}]})}
 if(op==="foundDo"){const i=bizInd(arg),stop=bizStop(),cost=bizPx(i.cost);if(stop)return bizNo(stop);if(!cash(cost))return bizNo("You need "+money(cost)+" to start this company.");
  c.money-=cost;const nb=bizCreate(i.id,ui.bizFor===i.id&&ui.bizName||bizName(i.id),1,Math.round(cost*bizSeed(i)),cost,v.bzfirst,null,v.bzkind);ui.bizName=null;write("You opened "+nb.name+", "+bizKind(i)+".");return bizSalaryAsk(nb,"You opened "+nb.name+"!")}
 if(op==="buyView"){const L=m.sale[+arg],stop=bizStop();if(!L||L.sold)return bizNo("That company is no longer for sale.");if(stop)return bizNo(stop);const i=bizInd(L.ind),lo=Math.round(L.price*.7);
  return bizAsk(L.name,i.name+" business. "+i.line+(c.job?" You'll leave your job.":"")+bothWarn(),[["Price",money(L.price)],["Owner's claim, revenue / net",money(L.rev)+" / "+money(L.net)],["Profit margin",Math.round(L.net/L.rev*100)+"%"],["Company capital",money(L.capital)],BIZ_PLAY[L.ind]?.sale?.(L)||["Staff / "+bizPlaces(i),L.locs*4+" / "+L.locs]],[["Make an offer","buy|"+L.id]],{meters:[["Demand",m.d[i.id]],["Competition",m.c[i.id]],["Your know-how",bizKnow(i)]],form:[{id:"pf1",type:"range",label:"Offer",min:lo,max:L.price,step:Math.max(1,Math.round((L.price-lo)/100)),val:L.price}]})}
 if(op==="buy"){const L=m.sale[+arg],stop=bizStop();if(!L||L.sold)return bizNo("That company is no longer for sale.");if(stop)return bizNo(stop);const offer=Math.min(L.price,Math.max(0,Math.round(+v.pf1||L.price)));
  if(!cash(offer))return bizNo("You don't have "+money(offer)+".");if(yrCount("bizbid"+L.id))return bizNo("The owner won't hear another offer this year.");yrBump("bizbid"+L.id);
  if(!ch(Math.pow(Math.max(0,offer/L.price-.68)/.32,.8)))return bizNo("The owner of "+L.name+" turned down your offer of "+money(offer)+".");
  c.money-=offer;L.sold=true;const nb=bizCreate(L.ind,L.name,L.locs,L.capital,offer,null,m.at);nb.net=L.net;nb.rev=L.rev;nb.track=4;write("You bought "+L.name+" for "+money(offer)+".");return bizSalaryAsk(nb,"Your offer was accepted! You bought "+L.name+" for "+money(offer)+".")}
 if(!b)return bizNo("You don't run a company.");
 if(c.prison)return bizNo("You can't run the company from a cell.");if(c.fugitive)return bizNo("You can't run the company while you're in hiding.");
 const i=bizInd(b.ind),S_=bizSect(i),K=bizK(b),play=bizPlayOn(b),once=k=>{if(yrCount("biz"+k))return false;yrBump("biz"+k);return true};
 if(b.run&&!BIZ_OWNER.includes(op))return bizNo(b.heir.name+" runs "+b.name+" now. Take back control under Succession first.");
 if(b.hired){
  if(["salaryDo","invest","investDo","raiseCap","dealDo","ipo","roadGo","offerDo","sell","sellDo","succ","succDo","mentor","handover","handDo"].includes(op))return bizNo("You run this company, but you don't own it.");
  const odds=Math.min(.9,Math.max(.05,.25+b.perf/250+(c.st.charm-50)/250+(b.net>0?.1:-.2)));
  if(op==="salary")return bizAsk("Ask for a raise","The board sets your pay.",[["Salary",money(b.salary)],["Chance they agree",Math.round(odds*100)+"%"],["If they say no","Board confidence −6"]],[["Ask the board","raiseMe"],["Never mind","cancel"]],{meters:[["Board confidence",b.board],["Your performance",b.perf]]});
  if(op==="raiseMe"){if(!once("payme"))return bizNo("You've asked this year.");if(ch(odds)){b.salary=Math.round(b.salary*ri(108,122)/100);bizConf(b,-3);add("mood",5);return bizDone("Raise approved","You now earn "+money(b.salary)+" a year.")}bizConf(b,-6);add("mood",-3);return bizNo("The board said no to a raise.")}
  if(op==="resign")return bizAsk("Step down","Leave "+b.name+" and look for something else.",[["Years in charge",b.years||"<1"],["Severance","None"]],[["Step down","resignDo"],["Stay","cancel"]]);
  if(op==="resignDo"){bizLeave("resigned",0);return bizDone("Stepped down","You're no longer CEO of "+b.name+".")}
 }
 if(op.startsWith("pl_"))return play?play.act(b,op.slice(3),arg,v):bizNo("That isn't available.");
 if(op==="newDo"&&play)return bizNo("That isn't available.");
 if(op==="salary")return bizSalaryAsk(b);
 if(op==="cook"||op==="cookDo"){if(!b.reports.length)return bizNo("There's no annual report to change yet.");if(yrCount("bizcook"))return bizNo("This year's numbers are already filed.");
  const add_=ui.bizCook?.co===b.name&&ui.bizCook.age===c.age?ui.bizCook.n:Math.round(Math.max(b.net,bizPx(i.cost)*.05)*ri(15,40)/100),next={heat:(b.heat||0)+1,pub:b.pub};ui.bizCook={co:b.name,age:c.age,n:add_};
  if(op==="cook")return bizAsk("Cook the books","Report more profit than you made. The company looks more valuable until the next report. It's a crime.",[["Real profit",money(b.net)],["You'd report",money(b.net+add_)],["Value today",money(bizValue(b))],["Caught next year",Math.round(bizCaught(next)*100)+"%, up to 5 years"]],[["File the fake numbers","cookDo"],["Keep it honest","cancel"]]);
  yrBump("bizcook");b.heat=next.heat;b.fudge=add_;bizConf(b,6);add("karma",-6);add("stress",5);ui.bizCook=null;return bizDone("Numbers filed","On paper, "+b.name+" is now worth "+money(bizValue(b))+". Every year you do this makes an audit more likely.")}
 if(op==="salaryDo"){b.salary=Math.max(0,Math.round(+v.pf1||0));b.salary=Math.min(b.salary,bizPayMax(b));return bizDone("Salary set","You'll pay yourself "+money(b.salary)+" a year from company money.")}
 if(op==="me"&&b.run)return bizAsk("Owner",b.name+" ("+i.name+")",[["In charge",b.heir.name],["Their pay",Math.round(bizRunCut(b)*100)+"% of profit"],["Total investment",money(b.invest)]],[["Back","cancel"]],{meters:[["Performance",b.perf]]});
 if(op==="me")return bizAsk("CEO",b.name+" ("+i.name+")",[["Years in position",b.years||"<1"],["Salary",money(b.salary)],...(b.hired?[]:[["Total investment",money(b.invest)]]),...[["Helping you",1],["Holding you back",-1]].map(([t,k])=>[t,bizDrive(b).filter(x=>x[1]*k>0).map(x=>x[0]+" "+signed(x[1])).join(", ")||"Nothing"]),["Settles near",bizLevel()+"/100, from all your stats"],["Extra hours","Performance +"+bizHours(c).join(" to ")+(bizFit(c)?", health −4 to −8 (you're run-down)":", stress +6")+" (smarts, energy)"]],[["Put in extra hours","work"],["Know-how","know"],["Back","cancel"]],{meters:[["Your performance",b.perf],...(b.hired?[["Board confidence",b.board]]:[])]});
 if(op==="know"){const n=bizKnow(i);return bizAsk("Your know-how","What you bring to "+b.name+". Smarts and the right degrees bring in more customers, better odds, cheaper loans and stronger results.",[...bizKnowRows(i).map(x=>[x[0],"+"+x[1]]),["Effect on sales",(k=>(k<0?"−":"+")+Math.abs(k)+"%")(Math.round((bizKnowLift(n)-1)*100))],...(h=>h.length?[["Would help",cap(h.join(", or "))]]:[])([...(c.ed.degrees.some(d=>d.id==="mba")?[]:["an MBA"]),...(c.ed.degrees.some(d=>bizStudy(i).includes(d.field))?[]:["studying "+list(bizStudy(i).slice(0,2)).replace(" and "," or ").toLowerCase()])])],[["Back","cancel"]],{meters:[["Total",n]]})}
 if(op==="work"){if(!once("work"))return bizNo("You've already pushed hard this year.");const weak=bizFit(c);b.perf=clamp(b.perf+ri(...bizHours(c)));add("mood",-4);add("stress",6);if(weak)add("health",-ri(4,8));return bizDone("Extra hours",weak?"You stayed late all year, and your body paid for it. Get your health and fitness up and the hours will count for more.":"You stayed late all year. Your performance is up.")}
 if(op==="industry")return bizAsk(i.name,i.line,[["What matters",bizMatters(i)],["Yearly risk",bizSect(i).k[0]],["Companies for sale",m.sale.filter(x=>x.ind===i.id&&!x.sold).length]],[["Back","cancel"]],{meters:[["Demand",m.d[i.id]],["Competition",m.c[i.id]]]});
 if(op==="reports"){const r=b.reports[0];if(!r)return bizNo("Your first annual report arrives after a year.");
  return bizAsk("Annual report","Age "+r.age+" at "+b.name+".",[["Revenue",money(r.rev)],[play?.goods||"Cost of goods",money(r.cogs)],["Payroll",money(r.payroll)],["Rent",money(r.rent)],["Salary and tax",money(r.salary+r.tax)],["Net income",money(r.net)],...(b.qr?.age===r.age?[["By quarter",cap(b.qr.p.map(bizQtrWord).join(", "))]]:[])],[["Back","cancel"]])}
 if(op==="sheet"){const f=bizForecast(b);return bizAsk("Balance sheet","Money in the company and what a year costs at today's settings.",[["Capital",money(b.capital)],["Payroll",money(f.payroll)],["Rent",money(f.rent)],[play?.goods||"Cost of goods",money(f.cogs)],["Your salary",money(f.salary)]],[["Back","cancel"]])}
 if(op==="bonus"){const max=bizBonusCap(b);if(max<1)return bizNo(bizOutside(b)?"The board only pays bonuses out of profit.":"There's no spare money for a bonus.");return bizAsk("Take a bonus",b.hired?"The board allows up to a tenth of last year's profit.":bizOutside(b)?"With shareholders, up to a quarter of last year's profit.":"Any spare capital is yours to take.",[["Company capital",money(b.capital)]],[["Take it yourself","bonusDo"],["Give it to the staff","bonusStaff"],["Never mind","cancel"]],{form:[{id:"pf1",type:"range",label:"Bonus",min:0,max,step:Math.max(1,Math.round(max/100)),val:Math.round(max/4)}]})}
 if(op==="bonusDo"){if(!once("bonus"))return bizNo("One bonus a year.");const n=Math.min(Math.max(0,Math.round(+v.pf1||0)),bizBonusCap(b));const back=bizOutside(b)?0:Math.min(n,b.paidIn||0);b.paidIn=(b.paidIn||0)-back;b.based=(b.based||0)+back;b.capital-=n;if(b.pub)b.pub.price=Math.max(.01,b.pub.price-n/b.pub.shares);c.money+=n;c.bizDiv=(c.bizDiv||0)+n-back;const sting=n>bizPayroll(b)*.5;if(sting)for(const s of b.staff)s.morale=clamp(s.morale-10);return bizDone("Bonus paid","You took "+money(n)+"."+(back?" "+(back<n?money(back)+" of it":"It")+" was money you had put in, so it isn't taxed.":"")+(sting?" The staff noticed and aren't thrilled.":""))}
 if(op==="bonusStaff"){if(!b.staff.length)return bizNo("There's nobody to give it to.");const n=Math.min(Math.max(0,Math.round(+v.pf1||0)),bizBonusCap(b));if(n<1)return bizNo("Choose an amount.");if(!once("sbonus"))return bizNo("One staff bonus a year.");b.capital-=n;const lift=Math.max(1,Math.min(20,Math.round(n/Math.max(1,bizPayroll(b))*60)));for(const s of b.staff)s.morale=clamp(s.morale+lift);add("karma",Math.min(5,lift));add("mood",2);return bizDone("Bonuses paid","The staff shared "+money(n)+". Morale +"+lift+".")}
 if(op==="consult"){const fee=Math.max(bizPx(2500),Math.round(K*.02));return bizAsk("Consultant","An outside expert will look at your company.",[["Fee",money(fee)]],[["Hire them","consultDo"],["Never mind","cancel"]])}
 if(op==="consultDo"){const fee=Math.max(bizPx(2500),Math.round(K*.02));if(b.capital<fee)return bizNo("The company can't afford the fee.");if(!once("consult"))return bizNo("You've had advice this year.");b.capital-=fee;
  const low=b.products.find(p=>p.units<bizDemandUnits(b,p)*.8),over=b.products.find(p=>p.units>bizDemandUnits(b,p)*1.2),bad=b.products.find(p=>p.sup.q<45);
  const tip=b.staff.length<bizCore(b)*4?"You're short-staffed. Hire until you have four people per "+i.place+".":bizMorale(b)<45?"Morale is low. Raise compensation or run a team activity.":play?play.tip(b):bad?"The supplier for "+bad.name+" is hurting quality. Shop around.":over?"You make far more "+over.name+" than you can sell. Cut production or the price.":low?"Customers want more "+low.name+" than you make. Raise production.":m.d[i.id]<35?"Demand is weak this year. Keep costs low and wait it out.":"The books look healthy. Another "+i.place+" could pay off.";
  const n=m.n[i.id]||0,pull=(50-m.d[i.id])*.12+n;b.perf=clamp(b.perf+4);return bizDone("Consultant's advice",tip+(pull>6?" Demand should rise next year.":pull<-6?" Demand looks set to fall next year.":" Demand should hold next year.")+" Your performance +4.")}
 if(play?.fixed&&["facilities","openDo","close","closeDo"].includes(op))return bizNo("That isn't available.");
 if(op==="facilities"){const cost=bizOpenCost(b),left=bizOpenLeft(b),can=Math.min(left,Math.floor(b.capital/cost));return bizAsk("Facilities",b.pub?"Investors pay for speed: locations cost far less than for a private company, and you can double every year.":"Each "+i.place+" adds customers and rent. While you're private, every new one costs more. Going public lifts that.",[[cap(bizPlaces(i)),b.locs.toLocaleString()],["Rent a year",money(bizRent(b))],["Cost to open one",money(cost)+(cost>bizPx(i.cost)*1.005?" (normally "+money(bizPx(i.cost))+")":"")],["You can still open",left.toLocaleString()+" this year"],["Company capital",money(b.capital)]],[...(left?[["Open","openDo"]]:[]),...(b.locs>1?[[b.locs>2?"Close some":"Close one",b.locs>2?"close":"closeDo"]]:[]),["Back","cancel"]],left?{...(can>1||can<1&&left>1?{form:[{id:"bzn",type:"range",label:"How many to open",min:1,max:can>1?can:left,log:(can>1?can:left)>150,val:1,each:cost}]}:{}),...(can<1?{warn:"The company needs "+money(cost)+" to open one. Invest first."}:can<left?{warn:"The company can pay for "+can.toLocaleString()+" right now."}:{})}:undefined)}
 if(op==="openDo"){const cost=bizOpenCost(b),left=bizOpenLeft(b);if(left<1)return bizNo("That's all you can open this year."+(b.pub?"":" A public company can grow much faster."));if(b.capital<cost)return bizNo("The company needs "+money(cost)+" in capital. Invest first.");const can=Math.min(left,Math.floor(b.capital/cost)),want=v.bzn==="max"?can:Math.max(1,Math.min(Math.round(+v.bzn)||1,left)),n=Math.min(want,BIZ_MAXLOC-b.locs);if(n>can)return bizNo("The company needs "+money(cost*n)+" in capital. Invest first.");if(n<1)return bizNo("There's nowhere left on Earth to open one.");bizOpen(b,n,cost);return bizDone("Now open",(n===1?"Your new "+i.place+" is open.":n+" new locations are open.")+" Hire staff"+(play?" to run "+(n===1?"it":"them"):" and raise production to fill the demand")+".")}
 if(op==="close"){const back=Math.round(bizPx(i.cost)*.35);if(b.locs<3)return bizNo("There's only one you could close.");return bizAsk("Close "+bizPlaces(i),"You keep at least one. The money back goes to the company.",[[cap(bizPlaces(i)),b.locs.toLocaleString()],["Money back for each",money(back)]],[["Close them","closeDo"],["Never mind","cancel"]],{form:[{id:"bzclose",type:"range",label:"How many to close",min:1,max:b.locs-1,log:b.locs>150,val:1,each:back}]})}
 if(op==="closeDo"){if(b.locs<2)return bizNo("That's your only one.");const n=Math.max(1,Math.min(b.locs-1,Math.round(+v.bzclose)||1)),back=Math.round(bizPx(i.cost)*.35)*n;bizReplan(b,()=>{b.locs-=n});b.capital+=back;return bizDone("Closed","You closed "+(n===1?"a "+i.place:n.toLocaleString()+" "+bizPlaces(i))+" and recovered "+money(back)+".")}
 if(op==="invest"){if(c.money<1)return bizNo("You have nothing to invest.");return bizAsk("Invest","Put your own money into the company.",[["Company capital",money(b.capital)],["Your cash",money(c.money)]],[["Invest","investDo"],["Never mind","cancel"]],{form:[{id:"pf1",type:"range",label:"Amount",min:1,max:Math.floor(c.money),log:true,val:Math.max(1,Math.round(c.money/10))}]})}
 if(op==="investDo"){const n=Math.min(Math.floor(c.money),Math.max(0,Math.round(+v.pf1||0)));if(n<1)return bizNo("Choose an amount.");c.money-=n;b.capital+=n;b.invest+=n;b.paidIn=(b.paidIn||0)+n;return bizDone("Invested","You put "+money(n)+" into "+b.name+".")}
 if(op==="payroll")return bizAsk("Payroll","Set what you pay. Better pay lifts morale each year.",[["Employees",bizHeads(b)],["Wage each now",money(bizWage(b))],["Annual payroll",money(bizPayroll(b))],["Company capital",money(b.capital)]],[["Save","payrollDo"],["Never mind","cancel"]],{form:[{id:"bzcomp",label:"Compensation",opts:BIZ_COMP.map((x,k)=>[k,x[0]+" · "+money(bizWage(b,k))+" each"]),val:b.comp}]});
 if(op==="payrollDo"){const k=clamp(Math.round(+v.bzcomp),0,4),delta=k-b.comp;b.comp=k;for(const s of b.staff)s.morale=clamp(s.morale+delta*7);return bizDone("Payroll saved","Compensation is now "+BIZ_COMP[k][0].toLowerCase()+". Annual payroll: "+money(bizPayroll(b))+".")}
 if(op==="team")return bizAsk("Team building","Treat the whole crew. The company pays per person.",[["Employees",bizHeads(b)]],[["Book it","teamDo"],["Never mind","cancel"]],{form:[{id:"bzact",label:"Pick your activity",opts:BIZ_TEAM.map((x,k)=>[k,x[0]+" · "+money(bizPx(x[1])*bizHeads(b))]),val:0}]});
 if(op==="teamDo"){const k=clamp(Math.round(+v.bzact||0),0,BIZ_TEAM.length-1),[name,each]=BIZ_TEAM[k],cost=bizPx(each)*bizHeads(b);if(b.capital<cost)return bizNo("The company can't afford it.");if(!once("team"))return bizNo("One outing a year is enough.");b.capital-=cost;
  const hurt=each>=650&&b.staff.length&&ch(.08),lift=Math.round(5+Math.min(14,each/60))+ri(-3,3);for(const s of b.staff)s.morale=clamp(s.morale+(hurt?-8:lift));if(!hurt){add("mood",3);add("stress",-3)}
  return bizDone(name,hurt?pick(b.staff).name+" got hurt on the outing. Morale took a hit.":"The crew had a great time. Morale +"+lift+".")}
 if(op==="market")return bizAsk("Marketing","Get your name out there. Brand fades every year.",[["Company capital",money(b.capital)]],[["Run the campaign","marketDo"],["Never mind","cancel"]],{meters:[["Brand",Math.max(0,b.brand||0)]],form:[{id:"bzad",label:"Campaign",opts:[...BIZ_ADS.map((x,k)=>[k,x[0]+" · "+money(Math.round(K*x[1]))]),...(fame()>=30?[[4,"Be the face yourself · "+money(Math.round(K*.01))]]:[]),...(activeProduction()?[[5,"Put it in "+activeProduction().title+" · "+money(Math.round(K*.03))]]:[])],val:0}]});
 if(op==="marketDo"){const k=Math.round(+v.bzad||0),film=k===5?activeProduction():null,ad=film?["a spot in "+film.title,.03,15]:k===4&&fame()>=30?["your own face",.01,Math.round(fame()/3)]:BIZ_ADS[clamp(k)]||BIZ_ADS[0],cost=Math.round(K*ad[1]);if(b.capital<cost)return bizNo("The company can't afford it.");if(!once("ad"))return bizNo("One big campaign a year.");b.capital-=cost;const gain=Math.max(1,ad[2]+ri(-4,4));bizBrand(b,gain);if(film)film.pop=clamp((film.pop??film.score)+4);return bizDone("Campaign launched","Brand +"+gain+" with "+(film?ad[0]+". The film got a boost too":ad[0].toLowerCase())+".")}
 if(op==="loan"){const room=b.run?0:Math.max(0,Math.round((bizValue(b)+(b.loan||0))*.5)-(b.loan||0));return bizAsk("Company loan","The bank lends to the company at "+Math.round(bizRate(b)*1000)/10+"% a year. The more you know about business, the less you pay.",[["Owed now",money(b.loan||0)],["Company capital",money(b.capital)],...(b.run?[]:[["Can borrow",money(room)]])],[...(room>=1?[["Borrow","loanDo"]]:[]),...((b.loan||0)>0?[["Repay what you can","loanPay"]]:[]),["Back","cancel"]],room>=1?{form:[{id:"pf1",type:"range",label:"Amount",min:1,max:room,step:Math.max(1,Math.round(room/100)),val:Math.round(room/2)||1}]}:undefined)}
 if(op==="loanDo"){const room=Math.max(0,Math.round((bizValue(b)+(b.loan||0))*.5)-(b.loan||0)),n=Math.min(room,Math.max(0,Math.round(+v.pf1||0)));if(n<1)return bizNo("The bank won't lend more.");if(!once("loan"))return bizNo("One company loan a year.");b.loan=(b.loan||0)+n;b.capital+=n;return bizDone("Loan approved",money(n)+" added to company capital.")}
 if(op==="loanPay"){const n=Math.min(b.loan||0,Math.max(0,b.capital));if(n<1)return bizNo("There's no spare capital to repay with.");b.loan-=n;b.capital-=n;return bizDone("Loan payment","You repaid "+money(n)+". "+money(b.loan)+" left.")}
 if(op==="raiseCap"){if(b.pub)return bizNo("Public companies issue shares instead.");if(b.years<1)return bizNo("Investors want to see a year of results first.");if(bizOwn(b)<=40)return bizNo("You've sold as much as you safely can.");if(!once("raise"))return bizNo("One pitch a year.");
  if(!ch(Math.min(.9,.35+b.perf/200+(b.net>0?.2:0)+(c.st.charm-50)/300+(c.karma-50)/300+(bizBrain(b)-24)/300-(c.record>0?.1:0))))return bizNo("The investors passed this year.");const pct=ri(10,25),amt=Math.round(Math.max(bizPx(i.cost)*.3,bizValue(b))*pct/(100-pct)*ri(80,130)/100),who=pick(BIZ_FUNDS);ui.bizDeal={pct,amt,who};
  return bizAsk("Investor offer",who+" wants to buy in.",[["Money into the company",money(amt)],["Their stake",pct+"%"],["You'd keep",Math.round(bizOwn(b)*(1-pct/100))+"%"]],[["Take the deal","dealDo"],["Turn it down","cancel"]])}
 if(op==="dealDo"){const d=ui.bizDeal;if(!d)return bizNo("That offer has expired.");ui.bizDeal=null;bizDilute(b,d.pct,d.who);b.capital+=d.amt;b.salary=Math.min(b.salary,bizPayCap(b));return bizDone("Deal done",d.who+" now owns "+d.pct+"% of "+b.name+".")}
 if(op==="ipo"){const stop=bizIpoStop(b);if(stop)return bizNo(stop);if(b.road?.age===c.age)return bizRoadAsk(b);if(yrCount("bizroad"))return bizNo("You've been on the road once this year. Try again next year.");
  return bizAsk("Go public","Pitch three rooms of investors, then name your price. A public company opens new locations for far less and can double in size every year. The market also values it higher.",[["Company value",money(bizValue(b))],["Likely market value",money(bizFair(b))],["You own",Math.round(bizOwn(b))+"%"]],[["Start the roadshow","roadGo"],["Not yet","cancel"]],{meters:[["Market appetite",bizMood()]],form:[{id:"bzfloat",label:"Shares to sell",opts:[15,25,35,50].map(x=>[x,x+"% of the company"]),val:25}]})}
 if(op==="roadGo"){const stop=bizIpoStop(b);if(stop)return bizNo(stop);if(!once("road"))return bizNo("You've been on the road once this year. Try again next year.");const q=[],pool=BIZ_ROAD.map((_,k)=>k);while(q.length<3)q.push(pool.splice(ri(0,pool.length-1),1)[0]);b.road={age:c.age,f:[15,25,35,50].includes(+v.bzfloat)?+v.bzfloat:25,dem:clamp(Math.round(20+bizMood()*.3)),q,i:0};add("stress",4);return bizRoadAsk(b)}
 if(op==="pitch"||op==="offerDo"||op==="roadStop"){const r=b.road;if(!r||r.age!==c.age||b.pub)return bizNo("The roadshow is over.");
  if(op==="pitch"){if(r.i>2)return bizRoadAsk(b);const a=BIZ_ROAD[r.q[r.i]].a[clamp(Math.round(+arg||0),0,2)],e=ch(bizPitch(b,a))?a.ok:a.bad;r.dem=clamp(r.dem+e[1]);r.i++;return bizRoadAsk(b,e[0]+" Demand "+signed(e[1])+".")}
  if(op==="roadStop"){b.road=null;return bizDone("Called off",b.name+" stays private for now.")}
  if(r.i<3)return bizRoadAsk(b);const k=clamp(Math.round(+(v.bzoffer??1)||0),0,3),o=BIZ_OFFER[k],f=r.f,pre=bizFair(b,o[1]),talk=Math.min(1,bizHype(b)*o[1]/pre),raise=Math.round(pre*f/(100-f)),shares=1000000;b.road=null;
  if(!ch(bizSellOdds(r.dem,k))){bizBrand(b,-6);add("mood",-6);add("stress",8);write(b.name+" pulled its stock market launch. Too few people wanted in at that price.");return bizNo("Not enough buyers at that price, so the bankers pulled the deal. Brand −6. You can try again next year.")}
  bizDilute(b,f,"Public shareholders");b.capital+=Math.round(raise*.93);const offer=(pre+raise)/shares,pop=Math.round(((1/o[1]-1)*70+(r.dem-50)/4+ri(-8,12))*talk);b.pub={shares,price:offer*(1+pop/100),change:pop,conf:clamp(55+Math.round(r.dem/5)),payout:0,hist:[Math.round(offer*100)/100],year:c.age,guide:null,target:0};b.salary=Math.min(b.salary,bizPayCap(b));add("mood",8);publicFameChange(2);
  write(b.name+" went public.");return bizDone("Opening bell","You raised "+money(raise)+" at "+bizSharePrice(offer)+" a share. The first day closed "+(pop>=0?"up ":"down ")+Math.abs(pop)+"%."+(pop>=20?" You could have asked for more.":""))}
 if(op==="holders"){const P=b.pub;return bizAsk("Shareholders",P?"Who owns "+b.name+", and how they feel.":"Who owns "+b.name+".",[["You",Math.round(bizOwn(b))+"% · "+money(bizStake(b))],...(b.holders||[]).slice().sort((x,y)=>y.pct-x.pct).slice(0,4).map(h=>[h.name,Math.round(h.pct)+"%"]),...(P?[["Last 4 prices",(P.hist||[]).slice(-4).map(x=>bizSharePrice(x)).join(", ")]]:[])],[["Back","cancel"]],P?{meters:[["Confidence",P.conf]]}:undefined)}
 if(op==="stock"){const P=b.pub;if(!P)return bizNo("The company isn't public.");return bizAsk(b.name+" stock",P.change>=0?"Up "+P.change+"% last time.":"Down "+-P.change+"% last time.",[["Share price",bizSharePrice(P.price)],["Market value",money(bizCap(b))],["Your stake",Math.round(bizOwn(b))+"% · "+money(bizStake(b))],["Dividend",P.payout+"% of profit"]],[["Back","cancel"]],{meters:[["Market appetite",bizMood()]]})}
 if(op==="window"){const P=b.pub;if(!P?.tip)return bizAsk("Trading window","You can trade your own shares freely. When you know something the market doesn't, the window closes until the news is out.",[["Status","Open"]],[["Back","cancel"]]);return bizAsk("Trading window",P.tip.t+" Nobody outside the company knows yet.",[["Status","Closed until next year's report"],["When it comes out","The price should "+(P.tip.d>0?"jump":"drop")],["Trading before then","Insider trading, up to 5 years"]],[["Back","cancel"]])}
 if(["meeting","meetingDo","divs","divsDo","sellShares","sellSharesDo","buyShares","buySharesDo","buyback","buybackDo","issue","issueDo","private","privateDo","resign","resignDo"].includes(op)){const P=b.pub;if(!P)return bizNo("The company isn't public.");const cap_=bizCap(b),pcts=[1,5,10],free=100-bizOwn(b);
  const pctForm=(label,f)=>({form:[{id:"bzpct",label,opts:pcts.map(x=>[x,x+"% of the company · "+money(Math.round(cap_*x/100*f))]),val:1}]}),pct=pcts.includes(+v.bzpct)?+v.bzpct:1,locked=c.age-P.year<1,shut=!!P.tip,ban=P.ban>c.age,no_="The trading window is closed: you know something the market doesn't. Wait until the news is out.";
  if(ban&&["sellShares","sellSharesDo","buyShares","buySharesDo"].includes(op))return bizNo("You're banned from trading your own shares until you're "+P.ban+".");if(shut&&["buyback","buybackDo","issue","issueDo","private","privateDo"].includes(op))return bizNo(no_);
  const risk=[["What you know",P.tip?.t],["Caught",pcts.map(x=>x+"%: "+Math.round(bizTradeOdds(x)*100)+"%").join(" · ")],["If caught","Big fine, up to 5 years in prison"]],warn="The trading window is closed. Trading on what you know is a crime. ";
  const fix=own=>{const before=100-bizOwn(b),after=100-own;b.holders=(b.holders||[]).map(h=>({name:h.name,pct:before>0?h.pct*after/before:0}));b.own=own};
  if(op==="meeting"){if(yrCount("bizmeet"))return bizNo("You've held this year's meeting.");return bizAsk("Shareholder meeting","Tell them what profit to expect next year. Beat it and the stock jumps. Miss it and they turn on you.",[["Last year's profit",money(Math.max(0,b.net))],...(bizRaise(b)>1?[["Good years in a row",b.good+" · forecasts "+Math.round((bizRaise(b)-1)*100)+"% higher"]]:[]),["Judged","Every quarter. Two misses and you answer for it"]],[["Make the forecast","meetingDo"],["Skip it","cancel"]],{meters:[["Confidence",P.conf]],form:[{id:"bzguide",label:"Forecast",opts:BIZ_GUIDE.map((g,k)=>[k,g[0]+" · "+money(bizAim(b,k))]),val:1}]})}
  if(op==="meetingDo"){if(!once("meet"))return bizNo("You've held this year's meeting.");const k=Math.max(0,Math.min(2,Math.round(+v.bzguide||0)));P.guide=k;P.target=bizAim(b,k);return bizDone("Meeting held","You forecast "+money(P.target)+" in profit next year.")}
  if(op==="divs")return bizAsk("Dividends","Share profits with owners, or keep the cash to grow.",[["Now",P.payout+"% of profit"]],[["Set policy","divsDo"],["Never mind","cancel"]],{form:[{id:"bzdiv",label:"Pay out",opts:[0,10,25,50].map(x=>[x,x?x+"% of profit":"No dividend"]),val:P.payout}]});
  if(op==="divsDo"){const to=[0,10,25,50].includes(+v.bzdiv)?+v.bzdiv:0;if(P.lock>c.age&&to<50)return bizNo("You promised shareholders half the profit until you're "+P.lock+".");P.payout=to;return bizDone("Dividend set",P.payout?"You'll pay out "+P.payout+"% of profit.":"No dividend. All profit stays in the company.")}
  if(op==="sellShares")return locked?bizNo("Your shares are locked up for a year after the IPO."):bizAsk("Sell your shares",shut?warn:"Cash out part of your stake. Big sales push the price down. Gains are taxed at 20%.",[["You own",Math.round(bizOwn(b))+"%"],...(shut?risk:[["Share price",bizSharePrice(P.price)]])],[[shut?"Sell anyway":"Sell","sellSharesDo"],["Never mind","cancel"]],pctForm("How much",1));
  if(op==="sellSharesDo"){if(locked)return bizNo("Your shares are locked up.");if(bizOwn(b)<pct)return bizNo("You don't own that much.");if(yrCount("bizbuysh"))return bizNo("You bought shares this year. Wait until next year to sell.");if(!once("sellsh"))return bizNo("One sale a year.");const n=Math.round(cap_*pct/100),part=bizBasis(b)*pct/bizOwn(b),tax=bizGainTax(n,part);if(shut)bizTraded(b,pct,n);b.based=(b.based||0)+Math.round(part);b.own=bizOwn(b)-pct;const h=(b.holders||(b.holders=[])).find(x=>x.name==="Public shareholders");if(h)h.pct+=pct;else b.holders.push({name:"Public shareholders",pct});c.money+=n-tax;P.price*=1-pct/200;P.conf=clamp(P.conf-pct);return bizDone("Shares sold","You sold "+pct+"% for "+money(n)+(tax?", less "+money(tax)+" in tax":"")+"."+(shut?" Now you wait, and hope nobody checks the dates.":""))}
  if(op==="buyShares")return free<=10?bizNo("Hardly anyone else is left to sell. Take it private to buy the rest."):bizAsk("Buy shares",shut?warn:"Buy more of your own company with your own money.",[["You own",Math.round(bizOwn(b))+"%"],["Your cash",money(c.money)],...(shut?risk:[])],[[shut?"Buy anyway":"Buy","buySharesDo"],["Never mind","cancel"]],pctForm("How much",1.02));
  if(op==="buySharesDo"){const k=Math.min(pct,free-10),n=Math.round(cap_*k/100*1.02);if(k<=0)return bizNo("Hardly anyone else is left to sell. Take it private to buy the rest.");if(c.money<n)return bizNo("You need "+money(n)+".");if(yrCount("bizsellsh"))return bizNo("You sold shares this year. Wait until next year to buy.");if(!once("buysh"))return bizNo("One purchase a year.");if(shut)bizTraded(b,k,n);c.money-=n;b.invest+=n;fix(bizOwn(b)+k);P.price*=1+k/300;P.conf=clamp(P.conf+Math.round(k));return bizDone("Shares bought","You bought "+Math.round(k)+"% for "+money(n)+"."+(shut?" Now you wait, and hope nobody checks the dates.":""))}
  if(op==="buyback")return free<5?bizNo("Too few shares are left outside your hands."):bizAsk("Share buyback","The company buys back 5% of its shares, so everyone left owns more.",[["Cost",money(Math.round(cap_*.05*1.05))],["Company capital",money(b.capital)]],[["Buy them back","buybackDo"],["Never mind","cancel"]]);
  if(op==="buybackDo"){const n=Math.round(cap_*.05*1.05);if(free<5)return bizNo("Too few shares are left.");if(b.capital<n)return bizNo("The company can't afford it.");if(!once("buyback"))return bizNo("One buyback a year.");b.capital-=n;fix(Math.min(100,bizOwn(b)/.95));P.shares*=.95;P.price*=1.03;P.conf=clamp(P.conf+5);return bizDone("Buyback complete","The company retired 5% of its shares.")}
  if(op==="issue")return bizAsk("Issue new shares","Raise cash by creating 10% more shares. Your slice gets smaller.",[["Cash raised",money(Math.round(cap_*.1*.93))],["You'd keep",Math.round(bizOwn(b)/1.1)+"%"]],[["Issue them","issueDo"],["Never mind","cancel"]]);
  if(op==="issueDo"){if(!once("issue"))return bizNo("One offering a year.");const n=Math.round(cap_*.1*.93);bizDilute(b,100/11,"Public shareholders");b.capital+=n;P.shares*=1.1;P.price*=.96;P.conf=clamp(P.conf-8);return bizDone("Shares issued",money(n)+" raised for the company.")}
  const buyout=Math.round(cap_*free/100*1.3);
  if(op==="private")return bizAsk("Take it private","Buy out every other shareholder at a 30% premium.",[["Cost to you",money(buyout)],["Your cash",money(c.money)]],[["Buy them out","privateDo"],["Never mind","cancel"]]);
  if(op==="privateDo"){if(c.money<buyout)return bizNo("You need "+money(buyout)+".");c.money-=buyout;b.invest+=buyout;b.own=100;b.holders=[];b.pub=null;b.seat=null;b.qr=null;b.bad=0;b.good=0;return bizDone("Private again",b.name+" is all yours.")}
  if(op==="resign")return locked?bizNo("You can't leave during the first year after the IPO."):bizAsk("Step down","Leave as CEO and sell your shares on the way out, at 10% under the market.",(n=>[["Your shares",money(n)],bizTaxRow(b,n),...(shut?[["Your trading window","Closed, so you're paid once the news is out"]]:[])])(Math.round(bizStake(b)*(shut?bizNews(b):1)*.9)),[["Step down","resignDo"],["Stay","cancel"]]);
  if(op==="resignDo"){if(locked)return bizNo("Not yet.");const n=bizExit(Math.round(cap_*bizNews(b)*.9),"You stepped down from "+b.name+".");return bizDone("Stepped down","You walked away with "+money(n)+".")}}
 if(op==="valuation")return bizAsk("How are we doing?","A fair market value for your company.",[["Valuation",money(bizValue(b))],["Company",b.name+" ("+i.name+")"],["Total investment",money(b.invest)]],[["Back","cancel"]]);
 if(op==="sell"){if(b.pub)return bizNo("A public company is sold through its shares.");if(b.years<1)return bizNo("Buyers want to see a full year under your ownership first.");if(yrCount("bizsell"))return bizNo("No buyers will bid again this year.");const offer=Math.round(bizValue(b)*ri(80,115)/100*bizOwn(b)/100);yrBump("bizsell");ui.bizOffer=offer;return bizAsk("A buyer's offer","Sell "+b.name+"? This ends your time as CEO.",[["Offer",money(offer)],["You invested",money(b.invest)],bizTaxRow(b,offer),["You'd keep",money(offer-bizGainTax(offer,bizBasis(b)))]],[["Sell the company","sellDo"],["Keep it","cancel"]])}
 if(op==="sellDo"){const n=ui.bizOffer;if(n==null)return bizNo("That offer has expired.");ui.bizOffer=null;const tax=bizGainTax(n,bizBasis(b));c.money+=n-tax;const name=b.name;add("mood",n>b.invest?8:-4);add("stress",-6);bizGone("sold");return bizDone("Sold","You sold "+name+" for "+money(n)+(tax?", and paid "+money(tax)+" in tax on the gain":"")+".")}
 // ---- Looking after the place, drug trials and succession ----
 if(op==="tend"){const g=S_.g,n=Math.round(K*g[3]);return bizAsk(g[1],g[2]+" It slips every year. The higher it is, the better the "+S_.k[0].toLowerCase()+" goes.",[["Cost",money(n)],["Adds","28 to 38"],["Company capital",money(b.capital)]],[[g[1],"tendDo"],["Never mind","cancel"]],{meters:[[g[0],bizUp(b)]]})}
 if(op==="tendDo"){const g=S_.g,n=Math.round(K*g[3]);if(b.capital<n)return bizNo("The company can't afford it.");if(!once("tend"))return bizNo("Once a year is enough.");b.capital-=n;const was=bizUp(b);b.up=clamp(was+ri(28,38));return bizDone(g[1],g[0]+" +"+(b.up-was)+" for "+money(n)+".")}
 if(i.own.rx&&op==="rx"){const x=b.rx,P=(b.pat||[]).filter(p=>p.until>c.age);if(x)return bizAsk("Drug trials","Your treatment for "+x.w+" is in phase "+x.ph+" of 3. Results come once a year.",[["Chance it works",Math.round(bizRxOdds(b,x)*100)+"%"],["What helps","Lab standards and your smarts"]],[["Back","cancel"]]);
  if(b.years<1)return bizNo("Get through your first year before you start a trial.");
  const w=BIZ_RX.map((X,k)=>X.w[(c.age+k)%X.w.length]);return bizAsk("Drug trials","Three phases, one a year. Pass them all and an eight-year patent lifts everything you sell.",[["Patents now",P.length?P.map(p=>p.w+" (to "+p.until+")").join(", "):"None"],["Company capital",money(b.capital)],["What helps","Lab standards and your smarts"]],[["Start phase 1","rxDo"],["Never mind","cancel"]],{meters:[[S_.g[0],bizUp(b)]],form:[{id:"bzrx",label:"What will you treat?",opts:BIZ_RX.map((X,k)=>[k,cap(w[k])+" · "+money(bizRxCost(b,k,1))+" · sales +"+Math.round(X.b*100)+"% · "+Math.round([1,2,3].reduce((t,ph)=>t*bizRxOdds(b,{k,ph}),1)*100)+"% works"]),val:0}]})}
 if(i.own.rx&&op==="rxDo"){const k=clamp(Math.round(+v.bzrx||0),0,2),n=bizRxCost(b,k,1);if(b.rx||b.years<1)return bizNo("You can't start another trial right now.");if(b.capital<n)return bizNo("The company needs "+money(n)+" for phase 1.");b.capital-=n;b.rx={k,w:BIZ_RX[k].w[(c.age+k)%BIZ_RX[k].w.length],ph:1,age:c.age};return bizDone("Trial started","The first volunteers are taking your treatment for "+b.rx.w+". You'll know in a year.")}
 if(op==="succ"){const h=b.heir,kids=bizHeirs();
  if(b.run)return bizAsk("Succession",h.name+" runs "+b.name+". You still own your share.",[["Their pay",Math.round(bizRunCut(b)*100)+"% of profit"],["They're good for about",bizRunFit(b)+"/100 performance"]],[["Take back control","takeback"],["Back","cancel"]],{meters:[["Readiness",h.ready],["Company performance",b.perf]]});
  if(h)return bizAsk("Succession",h.name+" is next in line at "+b.name+".",[["Ready enough to run it at",bizRunFit(b)+"/100 performance"],["Their pay in charge",Math.round(bizRunCut(b)*100)+"% of profit"],...(h.id?[["If you die","A ready heir starts stronger"]]:[])],[["Mentor them","mentor"],["Hand over the company","handover"],["Choose someone else","unheir"],["Back","cancel"]],{meters:[["Readiness",h.ready]]});
  return bizAsk("Succession","Who takes over "+b.name+" one day? Pick someone and get them ready.",[["Your children",kids.length?"Start low, learn fast if they're smart, take 5% of profit":"None are grown up yet"],["A professional","Starts readier, takes 10% of profit"]],[["Name them","succDo"],["Never mind","cancel"]],{form:[{id:"bzheir",label:"Next in line",opts:[...kids.map(p=>[p.id,p.first+" · smarts "+Math.round(p.smarts??50)+"/100"]),["pro","Hire a professional"]],val:kids[0]?.id||"pro"}]})}
 if(op==="succDo"){if(b.heir)return bizNo("Somebody is already next in line.");const kids=bizHeirs(),p=kids.find(x=>x.id===v.bzheir)||(v.bzheir==null?kids[0]:null);if(!p&&!once("pro"))return bizNo("You've already searched for a professional this year.");b.heir=p?{id:p.id,name:p.first+" "+p.last,smarts:Math.round(p.smarts??50),ready:clamp(Math.round((p.smarts??50)*.3+(b.staff.some(s=>s.kin===p.id)?12:0)))}:{name:pick(ACTOR_FIRST)+" "+pick(ACTOR_LAST),smarts:ri(55,85),ready:ri(35,55)};
  const rest=p?kids.filter(x=>x!==p):kids;if(p)closer(p.id,8);for(const x of rest)closer(x.id,-6);return bizDone("Next in line",b.heir.name+" will take over "+b.name+" one day."+(rest.length?" "+list(rest.slice(0,3).map(x=>x.first))+" took it badly.":""))}
 if(op==="unheir"){const h=b.heir;if(!h)return bizNo("Nobody is next in line.");return bizAsk("Choose someone else","Drop "+h.name+" as the next in line? Their training is lost.",h.id?[["Relationship","−15"]]:[["Relationship","No change"]],[["Drop them","unheirDo"],["Keep them","cancel"]])}
 if(op==="unheirDo"){const h=b.heir;if(!h)return bizNo("Nobody is next in line.");if(b.run)return bizNo(h.name+" runs the company. Take back control first.");b.heir=null;if(h.id)closer(h.id,-15);return bizDone("Dropped",h.name+" is no longer next in line.")}
 if(op==="mentor"){const h=b.heir;if(!h)return bizNo("Nobody is next in line.");if(h.ready>=100)return bizNo(h.name+" is as ready as they'll ever be.");if(!once("mentor"))return bizNo("You've mentored "+h.name+" this year.");const was=h.ready;h.ready=clamp(h.ready+6+Math.round(h.smarts/12)+ri(0,5));add("stress",2);if(h.id)closer(h.id,4);return bizDone("Mentoring","You took "+h.name+" through a year of meetings. Readiness +"+(h.ready-was)+".")}
 if(op==="handover"){const h=b.heir;if(!h)return bizNo("Nobody is next in line.");return bizAsk("Hand over the company","You stay the owner, but "+h.name+" makes the decisions. You're free to rest, retire or take another job.",[["Performance","Settles near "+bizRunFit(b)+"/100 (now "+b.perf+")"],["Their pay",Math.round(bizRunCut(b)*100)+"% of profit"],["Your salary","Stops. Bonuses and dividends don't"],...(b.pub?[["Shareholders",h.ready>=60?"Confidence +5":"Confidence −12, not ready"]]:[])],[["Hand it over","handDo"],["Not yet","cancel"]],{meters:[["Readiness",h.ready]]})}
 if(op==="handDo"){const h=b.heir;if(!h)return bizNo("Nobody is next in line.");if(b.run)return bizNo(h.name+" already runs it.");if(!once("hand"))return bizNo("The company has changed hands once this year. Give it time to settle.");b.run=1;b.salary=0;b.care=null;b.road=null;if(b.pub)b.pub.guide=null;bizConf(b,h.ready>=60?5:-12);if(h.id)closer(h.id,10);add("stress",-12);write("You handed "+b.name+" over to "+h.name+".");return bizDone("A new chapter",h.name+" now runs "+b.name+". You still own "+Math.round(bizOwn(b))+"% of it.")}
 if(op==="takeback"){if(!b.run)return bizNo("You already run it.");if(c.retired)return bizNo("You're retired. "+b.heir.name+" is staying in charge.");if(bizLocked(b))return bizNo("Shareholders won't have you back as CEO until you're "+b.out+".");return bizAsk("Take back control","Step back in as CEO of "+b.name+"."+(c.job?" You'll leave your job.":"")+bothWarn(),[["Next in line",b.heir.name+" stays"],...(b.heir.id?[["Relationship","−8"]]:[])],[["Take over again","takeDo"],["Leave it","cancel"]])}
 if(op==="takeDo"){if(!b.run||c.retired||bizLocked(b))return bizNo("You can't do that now.");if(!once("hand"))return bizNo("The company has changed hands once this year. Give it time to settle.");if(c.job)endJob();b.run=null;if(b.heir.id)closer(b.heir.id,-8);return bizDone("Back in charge","You're CEO of "+b.name+" again.")}
 // ---- Products ----
 const pr=b.products.find(p=>p.id===arg);
 if(op==="rating"&&pr)return bizAsk(pr.name,pr.type,[["Price",bizUnit(pr.price)],["Made a year",pr.units.toLocaleString()],["Demand at this price",bizDemandUnits(b,pr).toLocaleString()],["Annual sales",money(pr.sales)]],[["Back","cancel"]],{meters:pr.rating!=null?[["Customer rating",pr.rating]]:undefined});
 if(op.startsWith("food"))return foodAct(b,op,String(cmd).split("|").slice(1).join("|"));
 if(op==="supplier"&&pr){if(yrCount("bizsup"+pr.id)>=3)return bizNo("No more candidates this year.");yrBump("bizsup"+pr.id);const n=bizSupplier(pr.type);ui.bizSup={id:pr.id,n};
  return bizAsk("New supplier","You found a new supplier candidate.",[["New",n.name+" ("+bizUnit(n.cost)+"/unit)"],["Current",pr.sup.name+" ("+bizUnit(pr.sup.cost)+"/unit)"],["Product",pr.name]],[["Sign with them","supDo|"+pr.id],["Look for another","supplier|"+pr.id]],{meters:[["New quality",n.q],["Current quality",pr.sup.q]]})}
 if(op==="supDo"&&pr){if(!ui.bizSup||ui.bizSup.id!==pr.id)return bizNo("That candidate is gone.");pr.sup=ui.bizSup.n;ui.bizSup=null;return bizDone("Contract signed",pr.sup.name+" now supplies "+pr.name+".")}
 if(op==="plan"&&pr){const want=bizDemandUnits(b,pr),base=bizBase(pr.type),near=[.5,.75,.9,1,1.1,1.25,1.5,2].reduce((t,x)=>Math.abs(x-pr.units/want)<Math.abs(t-pr.units/want)?x:t,1);return bizAsk("Production plan","A lower price means more demand. Make too many and you eat the cost.",[["You make now",pr.units.toLocaleString()+" a year"],["Demand at this price",want.toLocaleString()+" a year"],["Unit cost",bizUnit(pr.sup.cost)]],[["Save","planDo|"+pr.id],["Never mind","cancel"]],{form:[{id:"bzshare",label:"Make",opts:[.5,.75,.9,1,1.1,1.25,1.5,2].map(x=>[x,Math.round(x*100)+"% of demand"]),val:near},{id:"bzprice",label:"Price",opts:[.7,.85,1,1.15,1.3,1.6].map(x=>[Math.round(base*x*100)/100,bizUnit(Math.round(base*x*100)/100)+(x===1?" (typical)":x>=1.3?" (hurts brand)":x<1?" (helps brand)":"")]),val:pr.price}]})}
 if(op==="planDo"&&pr){pr.price=Math.max(.5,+v.bzprice||pr.price);pr.units=Math.max(0,Math.round(v.bzunits!=null?+v.bzunits||0:bizDemandUnits(b,pr)*Math.max(0,Math.min(2,+v.bzshare||1))));return bizDone("Plan saved",pr.name+": "+pr.units.toLocaleString()+" units a year at "+bizUnit(pr.price)+".")}
 if(op==="rebrand"&&pr){const names=BIZ_BRAND.map(x=>x+" "+pr.type).filter(x=>!b.products.some(p=>p.name===x)).slice(0,6),fee=Math.round(K*.01);return bizAsk("Rebrand","A new name for "+pr.name+".",[["Cost",money(fee)]],[["Rebrand","rebrandDo|"+pr.id],["Never mind","cancel"]],{form:[{id:"bzname",label:"New name",opts:names.map(x=>[x,x]),val:names[0]}]})}
 if(op==="rebrandDo"&&pr){const fee=Math.round(K*.01);if(b.capital<fee)return bizNo("The company can't afford it.");if(!once("rb"+pr.id))return bizNo("Once a year is plenty.");b.capital-=fee;const old=pr.name,gain=(b.brand||0)<0?12:4;pr.name=String(v.bzname||pr.name);bizBrand(b,gain);return bizDone("Rebranded",old+" is now "+pr.name+". Brand +"+gain+".")}
 if(op==="retire"&&pr)return bizAsk("Retire product","Stop making "+pr.name+"?",[["Last year's sales",money(pr.sales)]],[["Retire it","retireDo|"+pr.id],["Keep it","cancel"]]);
 if(op==="retireDo"&&pr){if(b.products.length<2)return bizNo("A company needs at least one product.");b.products=b.products.filter(p=>p!==pr);return bizDone("Retired",pr.name+" is off the shelves.")}
 if(op==="newProduct"){const fee=Math.round(K*.05*Math.max(1,b.products.length-1));return bizAsk("New product","Develop something new.",[["Development cost",money(fee)],["Company capital",money(b.capital)]],[["Develop it","newDo"],["Never mind","cancel"]],{form:[{id:"bztype",label:"Product",opts:i.types.map(t=>[t,t]),val:i.types[0]}]})}
 if(op==="newDo"){const fee=Math.round(K*.05*Math.max(1,b.products.length-1)),t=i.types.includes(v.bztype)?v.bztype:i.types[0];if(b.capital<fee)return bizNo("The company can't afford it.");b.capital-=fee;
  const p=bizProduct(t,new Set(b.products.map(x=>x.name)));b.products.push(p);p.units=Math.round(bizDemandUnits(b,p)*.9);return bizDone("Launched",p.name+" is on the shelves.")}
 // ---- Employees ----
 if(op==="hire"){if(b.staff.length>=bizCore(b)*6)return bizNo("There's no room for more staff.");const x=bizStaff(b.ind,1)[0];x.role=pick(i.roles);ui.bizHire=x;return bizAsk("Candidate",x.name+" wants to work as a "+x.role+".",[["Wage",money(bizWage(b))+" a year"]],[["Hire","hireDo"],["Look again","hire"],["Never mind","cancel"]],{meters:[["Competence",x.skill]]})}
 if(op==="hireDo"){const x=ui.bizHire;if(!x||b.staff.length>=bizCore(b)*6)return bizNo("That candidate is gone.");ui.bizHire=null;b.staff.push(x);return bizDone("Hired",x.name+" joined "+b.name+".")}
 const [kind,sid]=[op.replace("emp_",""),arg],s=op.startsWith("emp_")&&b.staff.find(x=>x.id===sid);
 if(s){const key="e"+kind+s.id;if(kind!=="fire"&&!once(key))return bizNo("You've already done that this year.");
  if(kind==="compliment"){add("karma",1);s.morale=clamp(s.morale+ri(3,9));return bizDone("Compliment","You told "+s.name+" their work matters.")}
  if(kind==="recognize"){s.morale=clamp(s.morale+ri(6,12));for(const o of b.staff)if(o!==s&&ch(.2))o.morale=clamp(o.morale-3);return bizDone("Recognized","You named "+s.name+" employee of the year.")}
  if(kind==="bonus"){const n=Math.round(bizWage(b)*.1);if(b.capital<n)return bizNo("The company can't afford it.");b.capital-=n;s.morale=clamp(s.morale+ri(12,22));return bizDone("Bonus","You gave "+s.name+" a "+money(n)+" bonus.")}
  if(kind==="warn"){s.morale=clamp(s.morale-ri(4,10));s.skill=clamp(s.skill+ri(2,7));return bizDone("Warning","You put "+s.name+" on notice.")}
  if(kind==="yell"){add("karma",-2);add("stress",-2);s.morale=clamp(s.morale-ri(12,25));const up=ri(4,10);s.skill=clamp(s.skill+up);if(ch(.08)){const n=Math.round(bizWage(b)*.5);b.capital-=n;return bizDone("Complaint",s.name+" filed a complaint about your shouting. It cost "+money(n)+" to settle.")}return bizDone("Yelling","You shouted at "+s.name+". The room went quiet. Competence +"+up+".")}
  if(kind==="spy"){add("karma",-2);if(ch(.15)){const n=Math.round(bizWage(b)*ri(2,8)/10);b.capital+=n;s.morale=clamp(s.morale-20);return bizDone("Caught",s.name+" was skimming. You recovered "+money(n)+".")}if(ch(.3)){s.morale=clamp(s.morale-12);return bizDone("Noticed",s.name+" caught you snooping and isn't happy.")}return bizDone("Nothing","You watched "+s.name+" all week. Just ordinary work.")}
  if(kind==="fire")return bizAsk("Fire "+s.name+"?","Severance comes out of company money.",[["Severance",money(Math.round(bizWage(b)*.15))]],[["Fire them","fireDo|"+s.id],["Never mind","cancel"]]);}
 if(op==="fireDo"){const x=b.staff.find(e=>e.id===arg);if(!x)return bizNo("They've already left.");b.capital-=Math.round(bizWage(b)*.15);b.staff=b.staff.filter(e=>e!==x);for(const o of b.staff)o.morale=clamp(o.morale-ri(2,6));add("karma",-2);add("mood",-2);if(x.kin)closer(x.kin,-25);return bizDone("Let go","You fired "+x.name+".")}
 return bizNo("That isn't available.")
})}
function bizSalaryAsk(b,lead){const max=bizPayMax(b);
 return bizAsk("Salary",(lead?lead+" ":"")+"What will you pay yourself as CEO of "+b.name+"?",[["Company capital",money(b.capital)],...(b.loan>0?[["Company loan",money(b.loan)]]:[])],[["Select salary","salaryDo"]],{form:[{id:"pf1",type:"range",label:"Salary",min:0,max,step:Math.max(1,Math.round(max/200)),val:Math.min(max,b.salary||Math.round(max/4))}]})}
// What an owner can still do after handing the company over.
const BIZ_OWNER="me industry reports sheet holders stock divs divsDo sellShares sellSharesDo buyShares buySharesDo window private privateDo resign resignDo valuation bonus bonusDo invest investDo loan loanPay sell sellDo succ takeback takeDo".split(" ");
// ---- Screens ----
const bizRow=(x,title,sub,icon,o={})=>li(Object.assign({a:"biz",x,title,sub,icon,art:x.startsWith("emp_")?staffIcon[title]:businessPicture(title)},o));
function bizHomeScreen(){const c=C();if(c.biz)return bizScreen();
 return{title:"Business",html:sec("Get started")+li({a:"go",x:"bizindustries",art:businessIcon["Start a company"],nav:true,icon:"spark",title:"Start a company",sub:"Pick an industry and open your doors"})+li({a:"go",x:"bizsale",art:businessIcon["Companies for sale"],nav:true,icon:"wallet",title:"Companies for sale",sub:"Buy a running business"})+card(null,`<div class="muted">You must be 18. Running a company takes the place of a regular job. Senior executives and former CEOs are sometimes asked to run one, too.</div>`)}}
function bizIndustriesScreen(id){const m=bizMarket(),S_=BIZ_SECT.find(x=>x.id===id);if(!S_)return{title:"Industries",html:BIZ_SECT.map(x=>{const L=BIZ_IND.filter(i=>i.sect===x.id);return li({a:"go",x:"bizindustries|"+x.id,nav:true,icon:L[0].icon,art:sectorIcon[x.id],title:x.name,sub:L.length+" kinds, from "+money(Math.min(...L.map(i=>bizPx(i.cost))))})}).join("")};
 return{title:S_.name,html:BIZ_IND.filter(i=>i.sect===id).sort((x,y)=>x.cost-y.cost).map(i=>bizRow("found|"+i.id,i.name+" ("+money(bizPx(i.cost))+")","Demand",i.icon,{art:industryIcon[i.id],bar:m.d[i.id]})).join("")}}
function bizSaleScreen(){const m=bizMarket();return{title:"Companies for Sale",html:m.sale.filter(x=>!x.sold).sort((a,b)=>b.price-a.price).map(x=>bizRow("buyView|"+x.id,x.name,bizInd(x.ind).name+" · "+money(x.price),bizInd(x.ind).icon,{art:industryIcon[x.ind]})).join("")||card(null,"Nothing on the market this year.")}}
function bizScreen(){const c=C(),b=c.biz;if(!b)return bizHomeScreen();const i=bizInd(b.ind),m=bizMarket(),play=bizPlayOn(b);
 const P=b.pub,H=b.hired,win=P?bizRow("window","Trading Window",P.ban>c.age?"Banned until "+P.ban:P.tip?"Closed · you know something":"Open","lock"):"",succ=H?"":bizRow("succ","Succession",b.heir?(b.run?b.heir.name+" is in charge":b.heir.name+" · readiness"):"Choose who takes over one day","people",b.heir&&!b.run?{bar:b.heir.ready}:{});
 if(b.run)return{title:"Company",html:bizRow("me","Owner of "+b.name,"Performance","briefcase",{bar:b.perf})+(P?bizRow("stock","Stock "+bizSharePrice(P.price)+" ("+(P.change>=0?"+":"")+P.change+"%)","Shareholder confidence","chart",{bar:P.conf}):"")+succ+bizRow("industry",i.name+" (Industry)","Demand",i.icon,{art:industryIcon[i.id],bar:m.d[i.id]})
  +sec("Money")+bizRow("reports","Annual Reports",b.reports.length?"Last year's numbers":"Ready after your first year","doc",{off:!b.reports.length})+bizRow("sheet","Balance Sheet ("+money(b.capital)+")","Company money and costs","chart")+bizRow("bonus","Take Money Out","As the owner","coin")+bizRow("invest","Invest","Put more money in","wallet")+bizRow("valuation","Valuation","What is it worth?","scale")
  +(b.loan?bizRow("loan","Company Loan",money(b.loan)+" owed","wallet"):"")+sec("Ownership")+bizRow("holders","Shareholders","You own "+Math.round(bizOwn(b))+"%","people")+(P?win+bizRow("divs","Dividends",P.payout+"% of profit","coin")+bizRow("sellShares","Sell Shares","Cash out part of your stake","exit")+bizRow("buyShares","Buy Shares","Own more of it","wallet")+bizRow("private","Take Private","Buy everyone out","lock")+bizRow("resign","Sell Out","Sell all your shares","exit"):bizRow("sell","Sell","Sell the company","exit"))};
 const market=sec("Growth")+bizRow("market","Marketing",(b.brand||0)<0?"Your name is mud right now":"Brand","party",{bar:Math.max(0,b.brand||0)})+bizRow("loan","Company Loan",b.loan?money(b.loan)+" owed":"Borrow to grow","wallet")
  +(H?"":sec("Ownership")+bizRow("holders","Shareholders","You own "+Math.round(bizOwn(b))+"%","people")
  +(P?bizRow("meeting","Shareholder Meeting",P.guide!=null?"Forecast "+money(P.target):"Set next year's forecast","chat")+win+bizRow("divs","Dividends",P.payout+"% of profit","coin")+bizRow("sellShares","Sell Shares","Cash out part of your stake","exit")+bizRow("buyShares","Buy Shares","Own more of it","wallet")+bizRow("buyback","Buyback","Company buys its own shares","star")+bizRow("issue","Issue Shares","Raise more money","spark")+bizRow("private","Take Private","Buy everyone out","lock")
   :bizRow("raiseCap","Find Investors","Sell a slice for cash","people")+bizRow("ipo","Go Public",bizIpoStop(b)||(b.road?.age===c.age?"Roadshow under way":"Ready for an IPO"),"chart")));
 return{title:"Company",html:bizRow("me","CEO of "+b.name,"Performance","briefcase",{bar:b.perf})
 +(P?bizRow("stock","Stock "+bizSharePrice(P.price)+" ("+(P.change>=0?"+":"")+P.change+"%)","Shareholder confidence","chart",{bar:P.conf}):H?bizRow("me","Owned by "+b.holders[0].name,"Board confidence","people",{bar:b.board}):"")+bizRow("industry",i.name+" (Industry)","Demand",i.icon,{art:industryIcon[i.id],bar:m.d[i.id]})
 +(play?play.screen(b):sec("Products")+b.products.map(p=>li({a:"go",x:"bizproduct|"+p.id,nav:true,icon:i.icon,art:productIcon[p.type],title:p.name,t2:"("+p.type+")",sub:money(p.sales)+" annual sales"+(p.short?" · sold out":p.left?" · "+p.left.toLocaleString()+" unsold":"")})).join(""))
 +sec("Activities")+bizRow("reports","Annual Reports",b.reports.length?"Last year's numbers":"Ready after your first year","doc",{off:!b.reports.length})
 +bizRow("sheet","Balance Sheet ("+money(b.capital)+")","Company money and costs","chart")+bizRow("bonus","Bonus","For you or the staff","coin")+bizRow("cook","Cook the Books",b.fudge?"Reported "+money(b.net+b.fudge):"Fake a better year","doc",{off:!b.reports.length||!!yrCount("bizcook")})+bizRow("consult","Consultant","Get expert advice","chat")
 +li({a:"go",x:"bizstaff",art:businessIcon.Employees,nav:true,icon:"people",title:"Employees",sub:"Morale",bar:bizMorale(b)})
 +bizRow("tend",bizSect(i).g[1],bizSect(i).g[0],bizSect(i).id==="pharma"?"shield":"wrench",{bar:bizUp(b)})+(i.own.rx?bizRow("rx","Drug Trials",b.rx?cap(b.rx.w)+" · phase "+b.rx.ph+" of 3":bizPat(b)?"Patents lift sales "+Math.round(bizPat(b)*100)+"%":"Develop a new treatment","pill"):"")+succ
 +(play?.fixed?"":bizRow("facilities","Facilities ("+b.locs+" "+(b.locs>1?bizPlaces(i):i.place)+")","Open or close locations","home"))+(H?"":bizRow("invest","Invest","Put more money in","wallet"))+bizRow("payroll","Payroll ("+bizHeads(b)+" employees)","Manage pay","id")
 +bizRow("salary","Salary",money(b.salary)+" a year","coin")+bizRow("team","Team Building","Sponsor an activity","party")+bizRow("valuation","Valuation","What is it worth?","scale")+(P||H?bizRow("resign","Step Down",H?"Leave the company":"Sell out and leave","exit"):bizRow("sell","Sell","Sell the company","exit"))
 +(play?"":bizRow("newProduct","Add New Product…","Develop something new","spark"))+market}}
function bizProductScreen(id){const b=C().biz,p=b?.products.find(x=>x.id===id);if(!p)return bizScreen();const i=bizInd(b.ind);
 return{title:"Product",html:bizRow("rating|"+p.id,p.name,p.rating==null?"No customer rating yet":"Customer rating",i.icon,{art:businessIcon["Product rating"],bar:p.rating})+bizRow("rating|"+p.id,p.sup.name+" ("+bizUnit(p.sup.cost)+"/unit)","Supplier quality","home",{art:businessIcon["Supplier quality"],bar:p.sup.q})
 +sec("Activities")+(foodType(p.type)?li({a:"go",x:"bizfoods|"+p.id,nav:true,icon:"cup",art:businessPicture("New Supplier"),title:"Food Supplier",sub:"Cheap and grim, or good and pricey"}):bizRow("supplier|"+p.id,"New Supplier","Look for a new supplier","spark"))+bizRow("plan|"+p.id,"Production Plan",p.units.toLocaleString()+" units at "+bizUnit(p.price),"doc")+bizRow("rebrand|"+p.id,"Rebrand","Give it a new name","pencil")+bizRow("retire|"+p.id,"Retire","Stop making it","exit")}}
// ---- Food suppliers: cheap and grim, or lovely and expensive. arg is a product, or nothing for a snack counter ----
function bizFoodScreen(id){const b=C().biz,p=b?.products.find(x=>x.id===id),shop=!!b?.play?.snacks;if(!b||!p&&!shop)return bizScreen();const now=p?p.sup.tier:b.play.sup||"basic";
 return{title:"Food Suppliers",html:card(null,il(p?p.name:"Your snacks","From "+(p?p.sup.name:FOOD_SUP[now][0]))+`<div class="muted">Better food costs more, but people buy more of it and remember it. Cheap food only pays if your prices are low too.</div>`)+sec("Suppliers")
  +Object.keys(FOOD_SUP).map(k=>bizRow("food|"+k+"|"+(p?.id||""),FOOD_SUP[k][0],(k===now?"Yours now · ":"")+foodPrice(b,p,k)+" · quality","cup",{art:productIcon[FOOD_ART[k]],bar:FOOD_SUP[k][2]})).join("")}}
const foodPrice=(b,p,k)=>{if(p)return bizUnit(foodCost(b,p.type,k))+" a unit";const n=Math.round((FOOD_SUP[k][4]*foodCut(b,k)-1)*100);return n?Math.abs(n)+"% "+(n<0?"cheaper":"pricier"):"normal price"};
const FOOD_ART={cheap:"Combo Meals",basic:"Ready Meals",fresh:"Fresh Produce",best:"Chef's Tasting"},foodHaggle=()=>Math.min(.85,Math.max(.1,.4+(C().st.charm-50)/110));
function foodAct(b,op,arg){const [k,id]=String(arg||"").split("|"),x=FOOD_SUP[k],p=b.products.find(q=>q.id===id),shop=!p&&!!b.play?.snacks;if(!x||!p&&!shop)return bizNo("That supplier isn't available.");
 const mine=(p?p.sup.tier:b.play.sup||"basic")===k,all=p&&b.products.length>1&&b.products.some(q=>q!==p&&q.sup.tier!==k),z=k+"|"+(p?.id||"");
 const use=q=>{q.sup=foodSup(b,q.type,k)};
 if(op==="food")return bizAsk(x[0],x[1],[[p?"Each unit costs":"Your food cost",p?foodPrice(b,p,k):cap(foodPrice(b,p,k))],...(p?[["Now",p.sup.name+" · "+bizUnit(p.sup.cost)]]:[["Guests spend",x[5]===1?"The usual":Math.abs(Math.round((x[5]-1)*100))+"% "+(x[5]<1?"less":"more")],["Reputation a year",x[6]?signed(x[6]):"No change"]]),...(b.deal?.[k]?[["Your discount",b.deal[k]+"%"]]:[["Haggle for 10% off",yrCount("bizhaggle")?"Done for this year":Math.round(foodHaggle()*100)+"% it works (charm)"]])],
  [...(mine?[]:[["Buy from them","foodDo|"+z]]),...(all?[["Use them for everything","foodAll|"+z]]:[]),...(b.deal?.[k]||yrCount("bizhaggle")?[]:[["Haggle","foodHag|"+z]]),["Never mind","cancel"]],{meters:[["Quality",x[2]],...(p&&!mine?[["Quality now",p.sup.q]]:[])]});
 if(op==="foodDo"){if(p)use(p);else b.play.sup=k;return bizDone("Deal signed",x[0]+" now supplies "+(p?p.name:"your snack counter")+".")}
 if(op==="foodAll"&&p){b.products.forEach(use);return bizDone("Deal signed",x[0]+" now supplies everything you sell.")}
 if(op==="foodHag"){if(yrCount("bizhaggle")||b.deal?.[k])return bizNo("You've done your haggling for this year.");yrBump("bizhaggle");if(!ch(foodHaggle())){add("mood",-1);return bizNo("They laughed, then stopped laughing. The price stays.")}
  (b.deal||(b.deal={}))[k]=10;for(const q of b.products)if(q.sup.tier===k)use(q);add("mood",2);return bizDone("You got a deal",x[0]+" will give you 10% off for good.")}
 return bizNo("That supplier isn't available.")}
function bizStaffScreen(){const b=C().biz;if(!b)return bizScreen();return{title:"Employees",html:b.staff.map(s=>li({a:"go",x:"bizemp|"+s.id,nav:true,icon:"id",title:s.name,t2:"("+s.role+")",sub:"Morale",bar:s.morale})).join("")+bizRow("hire","Hire New Employee…",b.staff.length+" on staff","spark")}}
function bizEmpScreen(id){const b=C().biz,s=b?.staff.find(x=>x.id===id);if(!s)return bizStaffScreen();
 const row=(k,t,sub,icon)=>bizRow("emp_"+k+"|"+s.id,t,sub,icon,{off:k!=="fire"&&!!yrCount("bize"+k+s.id)});
 return{title:"Employee",html:card(null,`<div class="big">${esc(s.name)}</div>`+il("Role",s.role)+statRow("Competence",s.skill)+statRow("Morale",s.morale))+sec("Activities")
 +row("compliment","Compliment","Say something kind","heart")+row("recognize","Recognize","Employee of the year","star")+row("bonus","Bonus","Ten percent of a wage","coin")+row("spy","Spy","See what they're up to","camera")+row("warn","Warn","Put them on notice","bolt")+row("yell","Yell","Lose your temper","chat")+row("fire","Fire","Let them go","exit")}}

// ===== Ways to play: some businesses replace products and production plans with something of their own =====
// One entry per industry id. What an entry can hold:
// start(b,kind) sets up b.play, form/found the choice in the start popup, screen(b) its part of the company page, act(b,op,arg,v) its buttons (x starts with "pl_"),
// year(b,m) settles a year as {rev,cogs,paid,word,rows} (paid: costs already taken out of capital), plan(b) next year's guess, auto(b) what an heir does,
// first(b) shows something urgent before any other prompt, words(b) adds words for prompts, dev adds buttons to the DEV console,
// rent(b) and open(b) change those costs, pay(b) wages and size(b) how big prompts and debts are, fixed means one location for good, seed is the share of the startup cost left as capital, sale(L) a line for companies for sale, assets(b) counts toward the company's value, tip(b) is the consultant's advice, prod names things in prompts, skip and prompts change the yearly prompts, names() makes up company names.
const bizPlay=b=>BIZ_PLAY[b?.ind]||null;
// Companies from before their industry had its own way to play switch over the first time they're touched.
function bizPlayOn(b){const P=bizPlay(b);if(P&&!b.play){b.products=[];P.start(b)}return P}
// The share of the startup cost that is left as company money on the first day.
const bizSeed=i=>BIZ_PLAY[i.id]?.seed??.25;
const bizPrompts=()=>BIZ_PROMPTS.concat(...Object.values(BIZ_PLAY).map(P=>P.prompts||[]),BIZ_OWN);

// ---- Movie theater: license films, some long before they come out, and build a place worth leaving home for ----
const CINE={
 studios:["Copper Lantern Pictures","Ninth Hour Films","Bright Harbor Studios","Paper Kite Pictures","Old Crown Studios","Saltwater Films"],
 // name, how many people it can draw, license price
 size:[["Small film",.55],["Mid-size film",.85],["Big film",1.2],["Event film",1.7]],
 // Titles are put together from two halves. w: how much picture, sound and seats matter. snack: how hungry the crowd is.
 genre:{
  Action:{art:"movie_action",w:[.4,.4,.2],snack:1.15,a:["Runaway","Loaded","Steel","Reckless","Borrowed","Armored","Sideways","Last-Minute","Flaming"],b:["Convoy","Getaway","Bodyguard","Harbor","Bounty","Parachute","Locksmith","Demolition","Ferry"]},
  "Sci-fi":{art:"movie_scifi",w:[.5,.35,.15],snack:1.1,a:["Second","Silver","Rusted","Sleeping","Upside-Down","Distant","Hollow","Paper","Ninth"],b:["Orbit","Colony","Android","Comet","Airlock","Moonbase","Signal Tower","Clone","Satellite"]},
  Horror:{art:"movie_horror",w:[.25,.55,.2],snack:1.1,a:["Crooked","Whispering","Rotten","Buried","Smiling","Toothless","Unwanted","Candlelit","Patient"],b:["Lullaby","Orchard","Staircase","Doll Maker","Choir","Babysitter","Attic","Scarecrow","Wallpaper"]},
  Thriller:{art:"genre_thriller",w:[.35,.4,.25],snack:1,a:["Polite","Missing","Second-Floor","Unsigned","Quiet","Borrowed","Midnight","Careful","Spare"],b:["Witness","Neighbor","Alibi","Passport","Landlord","Translator","Suitcase","Confession","Stranger's Key"]},
  Comedy:{art:"movie_comedy",w:[.15,.25,.6],snack:1.1,a:["My Terrible","The Accidental","Three Weeks of","The World's Worst","Grandpa's","An Emergency","The Fake","A Very Expensive","My Boss's"],b:["Honeymoon","Mayor","Llama","Wedding Band","Vacation","Magician","Reunion","Yoga Class","Divorce Party"]},
  Family:{art:"genre_family",w:[.3,.2,.5],snack:1.35,a:["Captain","Professor","The Tiny","The Flying","Princess","The Secret","Uncle","The Brave Little","Super"],b:["Pickle","Badger","Waffle","Penguin School","Submarine","Hedgehog","Marshmallow","Toaster Town","Dinosaur Bakery"]},
  Romance:{art:"movie_romance",w:[.15,.2,.65],snack:.95,a:["Letters from","Sundays in","Lost in","Meet Me in","Dancing in","Back to","Engaged in","Goodbye to","Stranded in"],b:["Lisbon","Vermont","Room 12","the Lighthouse","the Flower Market","the Old Hotel","Harbor Street","the Night Train","Copper Bay"]},
  Drama:{art:"movie_drama",w:[.3,.15,.55],snack:.8,a:["The Weight of","A Year of","What We Owe","The Kindness of","Leaving","The Last","Waiting for","The Silence of","Forgiving"],b:["Salt","Small Towns","My Father","Winter Fields","Harvest Street","the Piano Tuner","Rain","Ordinary Saints","Margaret"]}},
 // What you can improve, and what each level costs as a share of the company's size. Names for a drive-in come second.
 gear:{
  seat:["Seats",["Fold-down seats","Padded seats","Rocking seats","Leather recliners"],["Gravel lot","Paved lot","Covered spots","Heated spots"],"comedies, romances, dramas and family films"],
  screen:["Screen Size",["Small screens","Wide screens","Wall-to-wall screens","Giant curved screens"],null,"sci-fi and action"],
  proj:["Projectors",["Old film projectors","Digital projectors","Laser projectors","Laser 3D projectors"],null,"sci-fi and action"],
  sound:["Sound",["Basic speakers","Surround sound","Ceiling speakers","Sound you can feel"],["Window speakers","Car radio sound","Lot-wide surround","Sound you can feel"],"horror, thrillers and action"]},
 up:[.06,.12,.2],addScreen:.25,maxScreens:10,
 // id: name, screens, starting levels, genres it draws more or fewer people to
 kind:{
  local:["Neighborhood theater",3,{seat:1,screen:0,proj:1,sound:0},{},"A bit of everything for everyone."],
  art:["Art house",2,{seat:2,screen:0,proj:1,sound:1},{Drama:1.45,Romance:1.35,Thriller:1.15,Action:.8,"Sci-fi":.85,Family:.75},"Loves dramas, romances and small films."],
  big:["Big-screen hall",2,{seat:0,screen:2,proj:1,sound:1},{Action:1.25,"Sci-fi":1.3,Horror:1.1,Drama:.8,Romance:.8},"Made for action and sci-fi."],
  drive:["Drive-in",2,{seat:1,screen:1,proj:0,sound:0},{Family:1.35,Horror:1.35,Comedy:1.15,Drama:.8},"Hungry crowds, cheap rent, and it needs dry summers."]},
 // id: name, cost to set up, what a guest spends, share of that it costs you, genres it sells best with, picture
 snack:{
  popcorn:["Popcorn",.005,2.6,.18,[],"Popcorn Buckets"],soda:["Soda",.005,1.6,.15,[],"Cola"],candy:["Candy wall",.01,1,.35,["Family","Horror"],"Truffles"],nachos:["Nachos",.015,1.1,.3,["Action","Comedy"],"Loaded Fries"],
  slush:["Slushies",.015,.9,.15,["Family","Sci-fi"],"Smoothies"],icecream:["Ice cream",.02,.9,.35,["Family","Romance"],"Sundaes"],tacos:["Taco stand",.025,1.3,.4,["Action","Horror"],"Tacos"],coffee:["Coffee bar",.03,1.1,.2,["Drama","Thriller"],"Espresso"],
  bar:["Beer and wine",.05,1.8,.3,["Drama","Comedy","Thriller"],"Lager"],kitchen:["Pizza oven",.08,2.4,.45,["Action","Comedy","Family"],"Pepperoni Pie"]},
 // name, price, how many buy, what it does to your reputation
 snackPrice:[["Cheap",.8,1.12,3],["Normal",1,1,0],["Steep",1.25,.86,-3],["Outrageous",1.5,.68,-7]],
 // id: name, what it needs, cost, what it is
 night:{classic:["Old classics marathon",null,.006],kids:["Kids' morning","Family",.008],scream:["Horror all-nighter","Horror",.01],date:["Date night","Romance",.008],premiere:["Midnight premiere","big",.02]},
 when:["This year","Next year","In two years"],ties2:45,tiesPeek:30
};
const cineAn=g=>(/^[AEIOU]/.test(g)?"An ":"A ")+g.toLowerCase();
const cineLvl=(b,k)=>b.play.gear[k]||0,cineGear=(b,k,n=cineLvl(b,k))=>(b.play.kind==="drive"&&CINE.gear[k][2]||CINE.gear[k][1])[n];
// 0 to 1: how good the picture, sound and seats are for one kind of film, and overall.
const cineFit=(b,g)=>{const w=CINE.genre[g].w,crew=cineCrew(b,"Projectionist")/100;return Math.min(1,w[0]*(cineLvl(b,"screen")+cineLvl(b,"proj"))/6*(.85+crew*.3)+w[1]*cineLvl(b,"sound")/3+w[2]*cineLvl(b,"seat")/3)};
const cineAll=b=>["seat","screen","proj","sound"].reduce((t,k)=>t+cineLvl(b,k),0)/12;
const cineCrew=(b,role)=>{const L=b.staff.filter(s=>s.role===role);return L.length?L.reduce((t,s)=>t+s.skill,0)/L.length:25};
// What people think a ticket here is worth.
const cineFair=b=>Math.max(1,Math.round(bizPx(14)*(.86+.44*cineAll(b))));
const cinePrice=b=>b.play.price||cineFair(b);
const cineSeats=()=>bizPx(bizInd("cinema").cost)*.77*1.15/bizPx(20)/3;
const cineIn=(b,n)=>b.play.films.filter(f=>f.in===n),cineBooked=(b,n)=>cineIn(b,n).filter(f=>f.book);
// The license covers every theater you own. Earlier is cheaper, and studios are kinder to people they like.
function cineFee(b,f,when=f.in,buzz=f.buzz){const c=C();return Math.max(1,Math.round(cineSeats()*bizPx(14)*.4*(.65+bizMarket().d.cinema/100*.7)*CINE.size[f.size][1]*(.45+buzz/100*1.1)*[1,.8,.65][when]*(1-b.play.ties/100*.12-(c.st.charm-50)/100*.12)*(f.own?.6:1)*b.locs/100)*100)}
const cineGone=(b,f)=>[0,.05,.25,.55][f.size]*(1.15-b.play.ties/200);
const cineSpot=b=>b.play.screens-cineBooked(b,0).length;
// How strongly a film pulls people in at this theater. rep: how many of the same kind are already showing.
const cineDraw=(b,f,q,rep)=>CINE.size[f.size][1]*(b.play.kind==="art"&&f.size<2?1.2:1)*(.45+q/100*1.1)*(.82+.5*cineFit(b,f.g))*(CINE.kind[b.play.kind][3][f.g]||1)*(b.play.hot===f.g?1.25:1)*Math.pow(.85,rep);
function cineSnack(b,mix){let sum=0,cost=0;for(const k of b.play.snacks){const [,,n,share,like]=CINE.snack[k],x=n*(1+.5*like.reduce((t,g)=>t+(mix[g]||0),0));sum+=x;cost+=x*share}
 const hungry=Object.entries(mix).reduce((t,[g,n])=>t+n*CINE.genre[g].snack,0)||1,sat=sum?9*(1-Math.exp(-sum/9))/sum:0,P=CINE.snackPrice[b.play.snackP],k=sat*hungry*P[2]*(.85+cineCrew(b,"Cashier")/100*.3)*(b.play.kind==="drive"?1.4:1);
 const F=b.play.sup||"basic",f=FOOD_SUP[F];return{spend:bizPx(1000)/1000*sum*k*P[1]*f[5],cost:bizPx(1000)/1000*cost*k*f[4]*f[5]*foodCut(b,F)}}
// One year at the box office. see(f): how good each film turns out to be.
function cineYear(b,m,see,luck=()=>1){
 const p=b.play,L=cineBooked(b,0),same={},rows=[];let S_=0;
 for(const f of L.slice().sort((x,y)=>see(y)-see(x))){const d=cineDraw(b,f,see(f),same[f.g]||0)*luck();same[f.g]=(same[f.g]||0)+1;S_+=d;rows.push({f,d})}
 const empty=Math.max(0,p.screens-L.length),old=empty*.25,total=S_+old,price=cinePrice(b),ratio=price/cineFair(b);
 const guests=bizPool(b,m)*bizRunWell(b)*1.15/bizPx(20)*Math.pow(total/3,.8)*(1.2/(1+.2*Math.pow(ratio,6)))*(.87+bizUp(b)/100*.25);
 const mix={};for(const r of rows){r.n=Math.round(guests*r.d/total);mix[r.f.g]=(mix[r.f.g]||0)+r.d/total}
 const sn=cineSnack(b,mix),stand=bizK(b)*.003*p.snacks.length;let fees=empty*cineSeats()*bizPx(14)*.05*b.locs,paid=0;
 for(const f of L){const all=Math.round(f.book.fee*Math.max(1,b.locs/f.book.locs));fees+=all;if(f.book.paid)paid+=f.book.fee}
 return{rows:rows.sort((x,y)=>y.n-x.n),guests:Math.round(guests),tickets:Math.round(guests*price),snacks:Math.round(guests*sn.spend),food:Math.round(guests*sn.cost+stand),fees:Math.round(fees),paid,each:sn.spend,ratio}}
function cineTitle(p,g){const G=CINE.genre[g];let t;for(let n=0;n<40;n++){const a=pick(G.a),x=pick(G.b);t=/^(The|My|An?|Three|One|Grandpa|Captain|Professor|Princess|Uncle|Super|Letters|Sundays|Lost|Meet|Dancing|Back|Engaged|Stranded|Goodbye|What|Leaving|Waiting|Forgiving)\b/.test(a)?a+" "+x:"The "+a+" "+x;if(!p.used.includes(t))break}p.used.push(t);if(p.used.length>300)p.used.shift();return t}
function cineFilm(p,size,when,o={}){const g=o.g||pick(Object.keys(CINE.genre)),q=o.q??clamp(Math.round((ri(5,95)+ri(5,95))/2+(size===3?6:0)));return{id:uid(),t:o.t||cineTitle(p,g),g,size,q,buzz:o.buzz??Math.max(8,Math.min(96,q+(size-1)*4+ri(...[[-12,12],[-24,24],[-34,34]][when]))),in:when,st:pick(CINE.studios),...(o.own?{own:1}:{})}}
function cineSlate(p,when){for(const [s,n] of [[3,ri(1,2)],[2,3],[1,4],[0,4]])for(let k=0;k<n;k++)p.films.push(cineFilm(p,s,when))}
function cineStart(b,kind){
 const K=CINE.kind[kind]?kind:"local",G={...CINE.kind[K][2]},p=b.play={kind:K,screens:CINE.kind[K][1],gear:G,price:null,snacks:["popcorn","soda",...(K==="art"?["coffee"]:K==="drive"?["tacos"]:[])],snackP:1,ties:clamp(20+Math.round(C().st.charm/8)),hot:pick(Object.keys(CINE.genre)),next:pick(Object.keys(CINE.genre)),films:[],used:[],booker:true,last:null};
 for(const w of [0,1,2])cineSlate(p,w);for(const f of cineIn(b,0))if(ch(cineGone(b,f)*.6))f.gone=1}
// The film booker fills screens you left empty, from whatever is still around.
function cineFill(b){const got=[];while(cineSpot(b)>0){const have=cineBooked(b,0).map(f=>f.g),L=cineIn(b,0).filter(f=>!f.book&&!f.gone&&f.size<3);if(!L.length)break;const f=L.map(f=>[f,ri(0,60)+f.buzz*.4-have.filter(g=>g===f.g).length*40]).sort((x,y)=>y[1]-x[1])[0][0];f.book={fee:Math.round(cineFee(b,f)*1.15),locs:b.locs};got.push(f)}return got}
function cineSettle(b,m){
 const c=C(),p=b.play,got=p.booker||b.run?cineFill(b):[],hit=f=>f.q*.75+f.buzz*.25,rain=p.kind==="drive"&&ch(.3)?.82:1;
 const y=cineYear(b,m,hit,()=>rain*ri(90,110)/100),L=y.rows,top=L[0],flop=L.filter(r=>hit(r.f)<38).sort((x,z)=>hit(x.f)-hit(z.f))[0],rows=[["Guests",y.guests.toLocaleString()],["Tickets / snacks",money(y.tickets)+" / "+money(y.snacks)]];
 if(top)rows.push(["Biggest film",top.f.t+" · "+top.n.toLocaleString()+" guests"]);if(flop&&flop!==top)rows.push(["Biggest letdown",flop.f.t]);if(rain<1)rows.push(["Weather","A wet summer kept cars away"]);
 p.last={guests:y.guests,tickets:y.tickets,snacks:y.snacks,fees:y.fees,food:y.food,films:L.map(r=>({t:r.f.t,g:r.f.g,n:r.n,q:Math.round(hit(r.f)),fee:Math.round(r.f.book.fee*Math.max(1,b.locs/r.f.book.locs)),early:r.f.book.paid?1:0,by:got.includes(r.f)?1:0}))};
 const avg=L.length?L.reduce((t,r)=>t+hit(r.f)*r.n,0)/Math.max(1,L.reduce((t,r)=>t+r.n,0)):25,word=(avg*.4+cineAll(b)*30+bizUp(b)*.2+(1/y.ratio-1)*40-42)/3+CINE.snackPrice[p.snackP][3]+FOOD_SUP[p.sup||"basic"][6];
 // Studios remember who shows their films, and who shows them well.
 p.ties=clamp(p.ties-3+Math.min(9,L.length*2)+(cineAll(b)>.6?2:0)+(c.st.charm>=70?1:0));
 // Things wear out.
 for(const k in p.gear)if(p.gear[k]>0&&ch(.06+(100-bizUp(b))/1500)){p.gear[k]--;tell("biz","The "+CINE.gear[k][0].toLowerCase()+" at "+b.name+" wore out. You're back to "+cineGear(b,k).toLowerCase()+".",{b:"",rep:1,p:52,row:["Worn out",CINE.gear[k][0]+", now "+cineGear(b,k).toLowerCase()]});break}
 cineNext(b);
 return{rev:y.tickets+y.snacks,cogs:y.fees+y.food,paid:y.paid,word,rows}}
// A new year: films move closer, buzz moves toward the truth, and some never make it.
function cineNext(b){
 const c=C(),p=b.play,shown=cineIn(b,0),keep=[];
 for(const f of shown)if(f.q>=76&&f.size>0&&ch(.5)){const m=/^(.*) (\d+)$/.exec(f.t),t=(m?m[1]:f.t)+" "+(m?+m[2]+1:2);if(!p.used.includes(t)){p.used.push(t);keep.push(cineFilm(p,Math.min(3,f.size+(ch(.4)?1:0)),2,{t,g:f.g,q:clamp(f.q-ri(-4,34)),buzz:Math.min(96,f.q+ri(-6,14))}))}}
 for(const f of p.films.filter(f=>f.in>0)){
  if(ch(.03)){if(f.book){const n=Math.round(f.book.fee/2);b.capital+=n;tell("biz","The studio cancelled "+f.t+". You got half of your money back: "+money(n)+".",{rep:1,p:56,row:["Cancelled",f.t+", "+money(n)+" back"],b:""})}continue}
  if(ch(.07)){if(f.book)tell("biz",f.t+" was delayed by a year. Your license still counts.",{rep:1,p:51,row:["Delayed a year",f.t],b:""})}
  else{f.in--;f.buzz=Math.max(5,Math.min(97,Math.round(f.buzz+(f.q-f.buzz)*(f.in?.35:.6)+ri(-8,8))));if(!f.in&&!f.book&&ch(cineGone(b,f)))f.gone=1}
  keep.push(f)}
 p.films=keep;cineSlate(p,2);while(cineIn(b,0).filter(f=>!f.gone).length<Math.min(p.screens+2,12))p.films.push(cineFilm(p,ri(0,1),0));
 p.hot=ch(.75)?p.next:pick(Object.keys(CINE.genre));p.next=pick(Object.keys(CINE.genre).filter(g=>g!==p.hot));
 // A film you're making yourself can play on your own screens.
 for(const x of [c.actor?.film,c.dir?.proj])if(x?.title&&!x.voice&&!x.tv&&!p.used.includes(x.title)){p.used.push(x.title);p.films.push(cineFilm(p,Math.min(3,x.tier??1),0,{t:x.title,g:CINE.genre[x.genre]?x.genre:"Drama",buzz:clamp(45+Math.round(fame()/2)),own:1}))}}
const cineUpCost=(b,k)=>Math.round(bizK(b)*CINE.up[cineLvl(b,k)]*Math.pow(b.play.screens/3,.8)),cineAddCost=b=>Math.round(bizK(b)*CINE.addScreen);
// Extra cost of fitting out a new location like the ones you have, as a share of a plain one.
const cineOpen=b=>1+["seat","screen","proj","sound"].reduce((t,k)=>t+CINE.up.slice(0,cineLvl(b,k)).reduce((n,x)=>n+x,0),0)*Math.pow(b.play.screens/3,.8)-.12+Math.max(0,b.play.screens-3)*CINE.addScreen;
const cineSee=(f,x=f.seen)=>x>=80?"A masterpiece":x>=62?"Really good":x>=42?"Fine, nothing more":x>=25?"Weak":"A disaster";
function cineAuto(b){const p=b.play;p.price=cineFair(b);if(b.heir.ready<50||b.net<=0)return;const k=Object.keys(p.gear).filter(k=>p.gear[k]<3).sort((x,y)=>p.gear[x]-p.gear[y])[0],n=k?cineUpCost(b,k):0;if(k&&b.capital>n*3){b.capital-=n;p.gear[k]++;tell("biz",b.heir.name+" put in "+cineGear(b,k).toLowerCase()+" at "+b.name+".",{b:"",rep:1,row:["Upgraded",cineGear(b,k)]})}}
function cineAct(b,op,arg,v){
 const c=C(),p=b.play,f=p.films.find(x=>x.id===arg),afford=n=>b.capital>=n,cap_=["Company capital",money(b.capital)],everywhere=b.locs>1?" All "+b.locs.toLocaleString()+" of your theaters get it.":"";
 if(op==="film"){if(!f)return bizNo("That film is gone.");const fee=cineFee(b,f),pre=f.in>0,full=cineBooked(b,f.in).length>=p.screens,rows=[["Comes out",CINE.when[f.in]],["Size",CINE.size[f.size][0]]];
  if(f.seen!=null)rows.push(["You watched it",cineSee(f)]);
  if(f.book)return bizAsk(f.t,(f.own?"Your own "+f.g.toLowerCase()+" film.":cineAn(f.g)+" film from "+f.st+".")+" You have the license.",[...rows,["License",money(f.book.fee)+(f.book.paid?" · paid":" · due when the year ends")],["If you drop it",(f.book.paid?money(Math.round(f.book.fee*.4))+" back, ":"")+"studio ties −6"]],[["Keep it","cancel"],["Drop it","pl_drop|"+f.id]],{art:CINE.genre[f.g].art,meters:[["Buzz",f.buzz]]});
  if(f.gone)return bizNo("A rival chain has the only license for "+f.t+".");
  rows.push(["License",money(fee)+(pre?" · paid now":" · paid when the year ends")]);
  if(pre)rows.push(["If you wait","About "+money(cineFee(b,f,0))+(f.size>1?" · "+Math.round(cineGone(b,f)*100)+"% a rival takes it":"")]);
  const same=cineBooked(b,f.in).filter(x=>x.g===f.g).length;if(p.hot===f.g&&!pre)rows.push(["In demand","Audiences want "+f.g.toLowerCase()+" this year"]);if(same)rows.push(["Same kind",same+" already booked, so it draws less"]);
  return bizAsk(f.t,(f.own?"Your own "+f.g.toLowerCase()+" film, and the studio gives you a friend's price.":cineAn(f.g)+" film from "+f.st+".")+(pre?" Nobody knows yet how good it is.":""),[...rows,cap_],[...(full?[]:[["License it","pl_book|"+f.id]]),...(f.seen==null?[["Watch it early","pl_peek|"+f.id]]:[]),["Never mind","cancel"]],{art:CINE.genre[f.g].art,meters:[["Buzz",f.buzz]],...(full?{warn:"All "+p.screens+" screens are booked for that year."}:{})})}
 if(op==="book"){if(!f||f.book||f.gone)return bizNo("That license is no longer available.");if(f.in===2&&p.ties<CINE.ties2)return bizNo("Studios don't show you films this early yet.");if(cineBooked(b,f.in).length>=p.screens)return bizNo("All your screens are booked for that year.");const fee=cineFee(b,f),pre=f.in>0;if(pre&&!afford(fee))return bizNo("The company needs "+money(fee)+" to buy it early.");
  if(pre)b.capital-=fee;f.book={fee,locs:b.locs,...(pre?{paid:1}:{})};return bizDone("License signed",f.t+(pre?" is yours for "+money(fee)+". It opens "+(f.in===1?"next year":"in two years")+".":" is on your screens this year. The "+money(fee)+" comes out of the box office."))}
 if(op==="drop"){if(!f?.book)return bizNo("You don't have that license.");const n=f.book.paid?Math.round(f.book.fee*.4):0;b.capital+=n;f.book=null;p.ties=clamp(p.ties-6);return bizDone("License dropped","You gave up "+f.t+"."+(n?" The studio returned "+money(n)+".":"")+" Studio ties −6.")}
 if(op==="peek"){if(!f||f.gone)return bizNo("That film is gone.");if(p.ties<CINE.tiesPeek)return bizNo("Studios only invite people they know. You need studio ties of "+CINE.tiesPeek+".");if(yrCount("bizpeek")>=2)return bizNo("Two early screenings a year is all you get.");yrBump("bizpeek");const n=Math.max(4,Math.round(32-bizBrain(b)*.3));f.seen=clamp(f.q+ri(-n,n));add("mood",1);
  return bizDone("Early screening","You watched "+f.t+" in an empty room. Your verdict: "+cineSee(f).toLowerCase()+". The more you know, the more often you're right.")}
 if(op==="ties")return bizAsk("Studio ties","How much the studios like doing business with you. They grow when you show their films in a good theater.",[["At "+CINE.tiesPeek,"Invited to watch films early"],["At "+CINE.ties2,"License films two years ahead"],["Always","Cheaper licenses, fewer lost to rivals"]],[["Take a studio to dinner","pl_dine"],["Back","cancel"]],{meters:[["Studio ties",p.ties]]});
 if(op==="dine"){const n=Math.round(bizK(b)*.006);if(!afford(n))return bizNo("The company needs "+money(n)+" for that.");if(yrCount("bizdine"))return bizNo("One big dinner a year is enough.");yrBump("bizdine");b.capital-=n;const d=Math.max(2,Math.round(4+(c.st.charm-40)/8)+ri(0,3));p.ties=clamp(p.ties+d);return bizDone("Dinner with the studio","You spent "+money(n)+" and talked about everything except money. Studio ties +"+d+".")}
 if(op==="last"){const L=p.last;if(!L)return bizNo("Your first box office report arrives after a year.");return bizAsk("Last year's box office",L.guests.toLocaleString()+" guests came through the doors.",[["Tickets",money(L.tickets)],["Snacks",money(L.snacks)],["Films cost",money(L.fees)],["Food cost",money(L.food)]],[["Back","cancel"]])}
 if(op==="gear"){const G=CINE.gear[arg],n=cineLvl(b,arg);if(!G)return bizNo("That isn't available.");if(n>2)return bizAsk(G[0],"You already have the best there is.",[["Now",cineGear(b,arg)]],[["Back","cancel"]]);const cost=cineUpCost(b,arg);
  return bizAsk(G[0],"Better gear draws bigger crowds, and people will pay more for a ticket."+everywhere,[["Now",cineGear(b,arg)],["Next",cineGear(b,arg,n+1)],["Matters most for",G[3]],["Cost",money(cost)],cap_],[["Upgrade","pl_gearDo|"+arg],["Never mind","cancel"]])}
 if(op==="gearDo"){const G=CINE.gear[arg],n=cineLvl(b,arg);if(!G||n>2)return bizNo("There's nothing better to buy.");const cost=cineUpCost(b,arg);if(!afford(cost))return bizNo("The company needs "+money(cost)+".");const was=cineFair(b);b.capital-=cost;p.gear[arg]=n+1;const now=cineFair(b);return bizDone("Upgraded","You now have "+cineGear(b,arg).toLowerCase()+"."+(now>was?" A fair ticket here went from "+money(was)+" to "+money(now)+".":""))}
 if(op==="screens"){const cost=cineAddCost(b);if(p.screens>=CINE.maxScreens)return bizNo("There's no room for another screen.");return bizAsk("Add a screen","Another screen means another film at the same time, and more rent."+everywhere,[["Screens now",p.screens],["Cost",money(cost)],cap_],[["Build it","pl_screensDo"],["Never mind","cancel"]])}
 if(op==="screensDo"){const cost=cineAddCost(b);if(p.screens>=CINE.maxScreens)return bizNo("There's no room for another screen.");if(!afford(cost))return bizNo("The company needs "+money(cost)+".");if(yrCount("bizscreen")>=2)return bizNo("Two new screens a year is all the builders can manage.");yrBump("bizscreen");b.capital-=cost;p.screens++;return bizDone("New screen","You now have "+p.screens+" screens. Book a film for the new one.")}
 if(op==="price"){const fair=cineFair(b),L=[...new Set([.7,.85,1,1.15,1.3,1.5].map(x=>Math.max(1,Math.round(fair*x))))],now=cinePrice(b),near=L.reduce((t,x)=>Math.abs(x-now)<Math.abs(t-now)?x:t,L[0]);return bizAsk("Ticket price","Better seats, screens and sound make a ticket worth more.",[["Now",money(now)],["Fair for this theater",money(fair)]],[["Set the price","pl_priceDo"],["Never mind","cancel"]],{form:[{id:"bzticket",label:"A ticket costs",opts:L.map(x=>[x,money(x)+(x===fair?" (fair)":x>fair*1.2?" (hurts reputation)":x<fair*.9?" (helps reputation)":"")]),val:near}]})}
 if(op==="priceDo"){const fair=cineFair(b),n=Math.max(1,Math.min(Math.round(fair*1.5),Math.round(+v.bzticket||fair)));p.price=n;return bizDone("Price set","A ticket now costs "+money(n)+".")}
 if(op==="snack"){const x=CINE.snack[arg];if(!x)return bizNo("That isn't on the list.");const on=p.snacks.includes(arg),cost=Math.round(bizK(b)*x[1]),rows=[["A guest spends about",bizUnit(Math.round(bizPx(100)/100*x[2]*100)/100)],["It costs you",Math.round(x[3]*100)+"% of that"],["Sells best with",x[4].length?list(x[4].map(g=>g.toLowerCase()))+" films":"every film"]];
  return on?bizAsk(x[0],"On the menu now.",rows,[["Keep it","cancel"],["Take it off the menu","pl_snackOff|"+arg]]):bizAsk(x[0],"Add it to the menu? The more you sell, the less each new item adds."+everywhere,[...rows,["To set up",money(cost)],cap_],[["Add it","pl_snackOn|"+arg],["Never mind","cancel"]])}
 if(op==="snackOn"){const x=CINE.snack[arg];if(!x||p.snacks.includes(arg))return bizNo("That's already on the menu.");const cost=Math.round(bizK(b)*x[1]);if(!afford(cost))return bizNo("The company needs "+money(cost)+".");b.capital-=cost;p.snacks.push(arg);return bizDone("On the menu",x[0]+" added to the snack counter.")}
 if(op==="snackOff"){const x=CINE.snack[arg];if(!x||!p.snacks.includes(arg))return bizNo("That isn't on the menu.");p.snacks=p.snacks.filter(k=>k!==arg);return bizDone("Off the menu",x[0]+" is gone from the snack counter.")}
 if(op==="snackP")return bizAsk("Snack prices","Snacks are where theaters make their money. Push too hard and people bring their own.",[["Now",CINE.snackPrice[p.snackP][0]]],[["Set prices","pl_snackPDo"],["Never mind","cancel"]],{form:[{id:"bzsnack",label:"Prices",opts:CINE.snackPrice.map((x,k)=>[k,x[0]+(x[3]?" (reputation "+signed(x[3])+" a year)":"")]),val:p.snackP}]});
 if(op==="snackPDo"){p.snackP=clamp(Math.round(+v.bzsnack||0),0,3);return bizDone("Prices set","Snack prices: "+CINE.snackPrice[p.snackP][0].toLowerCase()+".")}
 if(op==="booker")return bizAsk("Film booker","Before the year ends, your booker fills any empty screens with small and mid-size films, or a big one if it's left.",[["Their cut","15% on top of each license"],["Without one","Empty screens show old reruns"],["Right now",p.booker?"Working for you":"Not hired"]],[[p.booker?"Let them go":"Hire them","pl_bookerDo"],["Never mind","cancel"]]);
 if(op==="bookerDo"){p.booker=!p.booker;return bizDone(p.booker?"Booker hired":"Booker gone",p.booker?"Empty screens will be filled for you.":"Every screen is up to you now.")}
 if(op==="night"){if(yrCount("biznight"))return bizNo("You've had this year's special night.");return bizAsk("Special night","One night a year that people talk about. How it goes depends on your staff's morale and your charm.",[["Chance it's a hit",Math.round(cineNightOdds(b)*100)+"%"],cap_],[["Put it on","pl_nightDo"],["Never mind","cancel"]],{form:[{id:"bznight",label:"What kind",opts:Object.entries(CINE.night).filter(([,x])=>cineNightOk(b,x)).map(([k,x])=>[k,x[0]+" · "+money(Math.round(bizK(b)*x[2]))]),val:"classic"}],warn:"A kids' morning, horror all-nighter, date night or premiere needs the right film on your screens."})}
 if(op==="nightDo"){const x=CINE.night[v.bznight]||CINE.night.classic,n=Math.round(bizK(b)*x[2]);if(!cineNightOk(b,x))return bizNo("You need the right film on your screens for that.");if(!afford(n))return bizNo("The company needs "+money(n)+".");if(yrCount("biznight"))return bizNo("You've had this year's special night.");yrBump("biznight");b.capital-=n;const ok=ch(cineNightOdds(b)),lift=Math.round(x[2]*500)+4+ri(0,4);
  if(!ok){bizBrand(b,-3);add("mood",-2);return bizNo(x[0]+": the film started an hour late and half the room left. Brand −3.")}const back=Math.round(n*1.6);b.capital+=back;bizBrand(b,lift);add("mood",3);return bizDone(x[0],"The line went around the corner. You took in "+money(back)+". Brand +"+lift+".")}
 return bizNo("That isn't available.")}
const cineNightOdds=b=>Math.min(.92,Math.max(.25,.6+(bizMorale(b)-50)/200+(C().st.charm-50)/250)),cineNightOk=(b,x)=>!x[1]||cineBooked(b,0).some(f=>x[1]==="big"?f.size>1:f.g===x[1]);
const cineArt={seat:"tl26_337",screen:"tl26_263",proj:"film_reel",sound:"tl26_264"};
const cineRow=(x,title,sub,icon,art,o={})=>bizRow("pl_"+x,title,sub,icon,{art,...o});
function cineScreen(b){const p=b.play,nav=(n,title,sub,art,o={})=>li({a:"go",x:"bizfilms|"+n,nav:true,icon:"film",art,title,sub,...o}),n=k=>cineBooked(b,k).length,open=p.ties>=CINE.ties2;
 return sec("Films")+nav(0,"On Your Screens",n(0)+" of "+p.screens+" booked this year","film_reel",{bar:Math.min(100,Math.round(n(0)/p.screens*100))})+nav(1,"Coming Next Year",n(1)?n(1)+" licensed early":"License films before they're out","film_premiere")
  +(open?nav(2,"In Two Years",n(2)?n(2)+" licensed early":"Cheapest, and the biggest gamble","clapperboard"):li({a:"noop",icon:"film",art:"clapperboard",off:true,title:"In Two Years",sub:"Needs studio ties of "+CINE.ties2,end:"🔒"}))
  +cineRow("ties","Studio Ties","How much the studios like you","people","handshake",{bar:p.ties})+cineRow("last","Last Year's Box Office",p.last?p.last.guests.toLocaleString()+" guests":"Ready after your first year","chart","tl26_518",{off:!p.last})+cineRow("booker","Film Booker",p.booker?"Fills empty screens for you":"Not hired","id","tl26_532")
  +sec("Your "+(b.locs>1?"Theaters":CINE.kind[p.kind][0]))+["seat","screen","proj","sound"].map(k=>cineRow("gear|"+k,CINE.gear[k][0],cineGear(b,k),"star",cineArt[k],{bar:Math.max(6,Math.round(cineLvl(b,k)/3*100))})).join("")+cineRow("screens","Add a Screen",p.screens+" screens"+(b.locs>1?" in each theater":""),"film","tl26_291",{off:p.screens>=CINE.maxScreens})+cineRow("price","Ticket Price",money(cinePrice(b))+" · "+money(cineFair(b))+" is fair","coin","tl26_289")
  +li({a:"go",x:"bizsnacks",nav:true,icon:"cup",art:"tl26_290",title:"Snack Counter",sub:p.snacks.length+" on the menu"})+cineRow("night","Special Night",yrCount("biznight")?"Done for this year":"One big night a year","party","fame_star",{off:!!yrCount("biznight")})}
function bizFilmsScreen(arg){const b=C().biz;if(b?.ind!=="cinema"||b.run||!bizPlayOn(b))return bizScreen();const p=b.play,n=[0,1,2].includes(+arg)&&(+arg<2||p.ties>=CINE.ties2)?+arg:0,L=cineIn(b,n).sort((x,y)=>y.size-x.size||y.buzz-x.buzz);
 const row=f=>li({a:"biz",x:"pl_film|"+f.id,icon:"film",art:CINE.genre[f.g].art,title:f.t,t2:"("+f.g+")",sub:f.gone?"A rival booked it":CINE.size[f.size][0]+" · "+(f.book?"licensed":money(cineFee(b,f)))+" · buzz",bar:f.gone?null:f.buzz,off:!!f.gone});
 const mine=L.filter(f=>f.book),rest=L.filter(f=>!f.book);
 return{title:["This Year's Films","Coming Next Year","In Two Years"][n],html:card(null,il("Screens booked",mine.length+" of "+p.screens)+(n?"":il("Audiences want",p.hot))+(n===1?il("Next year may favor",p.next):"")+`<div class="muted">${n?"You pay now, and it costs less than waiting. Buzz can still rise or fall a lot.":"You pay when the year ends, out of the box office. Mix the kinds of films, because two of the same share a crowd."}</div>`)+(mine.length?sec("Yours")+mine.map(row).join(""):"")+sec("For license")+(rest.map(row).join("")||card(null,"Nothing left."))}}
function bizSnacksScreen(){const b=C().biz;if(b?.ind!=="cinema"||b.run||!bizPlayOn(b))return bizScreen();const p=b.play,row=k=>{const x=CINE.snack[k];return cineRow("snack|"+k,x[0],p.snacks.includes(k)?"On the menu":money(Math.round(bizK(b)*x[1]))+" to set up","cup",productIcon[x[5]])},on=Object.keys(CINE.snack).filter(k=>p.snacks.includes(k)),off=Object.keys(CINE.snack).filter(k=>!p.snacks.includes(k));
 return{title:"Snack Counter",html:cineRow("snackP","Snack Prices",CINE.snackPrice[p.snackP][0],"coin","tl26_144")+li({a:"go",x:"bizfoods",nav:true,icon:"cup",art:businessPicture("New Supplier"),title:"Food Supplier",sub:FOOD_SUP[p.sup||"basic"][0]+" · quality",bar:FOOD_SUP[p.sup||"basic"][2]})+(on.length?sec("On the menu")+on.map(row).join(""):"")+(off.length?sec("Add something")+off.map(row).join(""):"")}}
// ---- Car maker: design cars part by part, price them, advertise them, freshen them up and pray nothing falls off ----
const MOTOR={
 // name, usual price, how much it leans on good times, how much buyers care about each part, the level they want, picture, about
 kind:{
  city:["City car",18000,-.3,{engine:.1,safe:.25,comfort:.15,look:.2,tech:.3},{engine:1,safe:2,comfort:1,look:2,tech:3},"car_hatchback","Small, cheap to run and easy to park. Buyers want gadgets, safety and a friendly face."],
  family:["Family car",31000,0,{engine:.1,safe:.4,comfort:.3,look:.05,tech:.15},{engine:1,safe:4,comfort:3,look:1,tech:2},"minivan","Parents buy it, children destroy it. Safety first, then comfort. Nobody wants a rocket."],
  truck:["Pickup truck",42000,.1,{engine:.45,safe:.15,comfort:.15,look:.2,tech:.05},{engine:3,safe:2,comfort:2,look:2,tech:1},"pickup_red","Strong, loud and never quite clean. The engine sells it."],
  suv:["SUV",39000,.15,{engine:.2,safe:.25,comfort:.25,look:.2,tech:.1},{engine:2,safe:3,comfort:3,look:2,tech:2},"suv_white","Ready for the mountains. Mostly seen at school. It needs a bit of everything."],
  sport:["Sports car",78000,.5,{engine:.45,safe:.05,comfort:.05,look:.4,tech:.05},{engine:4,safe:1,comfort:1,look:4,tech:2},"sport_red","Fast and beautiful, or nothing. Sells best in good times."],
  lux:["Luxury car",95000,.6,{engine:.15,safe:.15,comfort:.35,look:.2,tech:.15},{engine:3,safe:3,comfort:4,look:3,tech:3},"car_black","A living room that moves. Comfort above all. Sells best in good times."]},
 part:{engine:["Engine",["Lawnmower","Sensible","Strong","Fast","Ridiculous"],"maintenance_wrench"],safe:["Safety",["A seat belt","Airbags","Airbags everywhere","Nearly crash-proof","Basically a tank"],"tl26_098"],comfort:["Comfort",["Hard bench","Cloth seats","Heated seats","Soft leather","Massage chairs"],"tl26_275"],look:["Looks",["Shoebox","Plain","Sharp","Head-turner","Bedroom poster"],"palette"],tech:["Gadgets",["A radio","Touch screen","Cameras all round","Parks itself","Drives itself, mostly"],"tl26_184"]},
 // Share of the usual price each level costs to build, and what it adds to a fair price.
 cost:[0,.015,.035,.065,.11],worth:[0,.03,.065,.105,.15],base:.27,
 fuel:{gas:["Gas",0],hybrid:["Hybrid",.02],electric:["Electric",.045]},
 // name, cost, chance something is wrong with it
 test:{quick:["Once around the block",.7,.4],normal:["A normal test",1,.18],long:["A year of crash tests",1.5,.05]},
 age:[1,1,.92,.82,.7,.58,.48,.4],line:.15,maxLines:8,bots:[.05,.09,.15],
 // name, cost, buzz, what it needs
 ad:{board:["Billboards",.008,9],tv:["TV ad",.02,18],star:["A famous driver",.045,30],race:["Enter a race",.035,34],stunt:["Drop it from a helicopter",.012,34]},
 names:"Biscuit Pebble Gander Marmot Pickle Bandicoot Nimble Waffle Pronto Hopscotch Galoot Moonbeam Tumbler Juniper Dumpling Rascal Trombone Meadowlark Pancake Wombat Zigzag Thunderpants Butterscotch Sidestep Noodle Firefly Gumdrop Bumble Bramble Honeybadger".split(" "),
 press:["Wheel & Whine","The Sunday Driver","Third Gear","Honk Weekly"]
};
const motorIs=b=>b?.ind==="cars",motorOn=b=>b.play.models.filter(m=>m.age!=null),motorDevs=b=>b.play.models.filter(m=>m.age==null),motorBase=m=>bizPx(MOTOR.kind[m.kind][1]);
const motorSum=(m,T)=>Object.values(m.parts).reduce((t,n)=>t+T[n],0),motorIdeal=(b,m,k)=>Math.min(4,MOTOR.kind[m.kind][4][k]+(b.play.hot===k?1:0));
// How much buyers like the car itself, 0 to 100. Too little of what they care about hurts most; too much of anything puts them off.
function motorFit(b,m){let n=100+(cineCrew(b,"Designer")-50)/8;for(const k in MOTOR.part){const g=m.parts[k]-motorIdeal(b,m,k);n-=g<0?MOTOR.kind[m.kind][3][k]*[0,30,62,88,100][-g]:g*5}return clamp(Math.round(n))}
const motorGreen=(b,m)=>{const g=b.play.green;return m.fuel==="gas"?1.1-g*.004:m.fuel==="hybrid"?1.02:.74+g*.005-(["truck","sport"].includes(m.kind)?.08:0)};
const motorCost=(b,m)=>Math.round(motorBase(m)*(MOTOR.base+motorSum(m,MOTOR.cost)+MOTOR.fuel[m.fuel][1])*(1-.06*b.play.bots)*(1.03-cineCrew(b,"Welder")/1500));
const motorFair=m=>Math.max(1,Math.round(motorBase(m)*(.8+motorSum(m,MOTOR.worth)+MOTOR.fuel[m.fuel][1])/100)*100),motorPrice=m=>Math.round(motorFair(m)*(m.price||1)/100)*100;
function motorDraw(b,m,M){const r=m.price||1;return(.25+motorFit(b,m)/100)*motorGreen(b,m)*(.5+m.buzz/100*1.1)*MOTOR.age[Math.min(7,Math.max(0,m.age))]*(1+(M.d.cars-50)/100*MOTOR.kind[m.kind][2])*(b.play.want===m.kind?1.25:1)*(m.scar?.75:1)*Math.pow(1.2/(1+.2*Math.pow(r,6)),1.6)}
// A year of sales. Every extra car adds buyers, but two of the same kind fight over them.
function motorYear(b,M,luck=()=>1){const same={},L=motorOn(b).map(m=>({m,d:motorDraw(b,m,M)*luck()})).sort((x,y)=>y.d-x.d);let S_=0;for(const r of L){r.d*=Math.pow(.6,same[r.m.kind]||0);same[r.m.kind]=(same[r.m.kind]||0)+1;S_+=r.d}
 const all=S_?bizPool(b,M)*bizRunWell(b)*.98*(.87+bizUp(b)/100*.25)*Math.pow(S_,.6):0;let rev=0,cogs=0;for(const r of L){r.n=Math.round(all*r.d/S_/motorFair(r.m));r.rev=r.n*motorPrice(r.m);rev+=r.rev;cogs+=r.n*motorCost(b,r.m)}return{L,rev,cogs}}
const motorName=b=>{const used=new Set([...(b.play?.used||[]),...(b.play?.models||[]).map(m=>m.name)]),L=MOTOR.names.filter(n=>!used.has(n));return L.length?pick(L):pick(MOTOR.names)+" "+pick(["II","GT","Plus","Mini"])};
const motorCar=(b,kind,o={})=>({id:uid(),name:motorName(b),kind,fuel:"gas",parts:{engine:1,safe:1,comfort:1,look:1,tech:1},price:1,buzz:0,age:null,...o});
function motorStart(b,kind){const K=MOTOR.kind[kind]?kind:"family";b.play={models:[],used:[],lines:2,bots:0,green:ri(20,55),hot:pick(Object.keys(MOTOR.part)),next:pick(Object.keys(MOTOR.part)),want:pick(Object.keys(MOTOR.kind)),boss:true,draft:null,last:null};
 const I=MOTOR.kind[K][4],parts={};for(const k in MOTOR.part)parts[k]=Math.max(0,Math.min(2,I[k]-(I[k]>1?1:0)));b.play.models.push(motorCar(b,K,{parts,buzz:35,age:0}))}
const motorDevCost=(b,m,test)=>Math.round(bizK(b)*.05*(.7+Object.values(m.parts).reduce((t,n)=>t+n,0)*.04)*MOTOR.test[test][1]);
const motorRisk=(b,test)=>Math.max(.01,MOTOR.test[test][2]*(1.45-cineCrew(b,"Engineer")/100*.6-bizUp(b)/400));
const motorOld=b=>motorOn(b).sort((x,y)=>y.age-x.age)[0],motorFull=b=>b.play.models.length>=b.play.lines;
// Put a finished design into development. It goes on sale next year.
function motorBuild(b,m,test,fee=1){const n=Math.round(motorDevCost(b,m,test)*fee);b.capital-=n;m.bad=ch(motorRisk(b,test))?1:0;m.dev=n;b.play.models.push(m);return n}
const motorVerdict=n=>n>=85?"the car of our dreams":n>=70?"a really good car":n>=55?"fine, and so is toast":n>=40?"a car, technically":"proof that walking is healthy";
function motorSettle(b,M){const p=b.play,y=motorYear(b,M,()=>ri(88,112)/100),L=y.L,top=L.slice().sort((x,z)=>z.rev-x.rev)[0],sold=L.reduce((t,r)=>t+r.n,0),rows=[["Cars sold",sold.toLocaleString()]];if(top&&L.length>1)rows.push(["Best seller",top.m.name+" · "+top.n.toLocaleString()]);
 p.last={sold,rev:y.rev,cogs:y.cogs,cars:L.map(r=>({t:r.m.name,n:r.n,rev:r.rev}))};for(const r of L)r.m.sold=r.n;
 const word=L.length?L.reduce((t,r)=>t+((motorFit(b,r.m)-55)/7+(1/(r.m.price||1)-1)*14)*(r.rev/(y.rev||1)),0):-6;
 for(const m of motorOn(b)){m.age++;m.buzz=clamp(Math.round(m.buzz*.65));m.scar=0;if(m.bad&&!p.alarm&&ch(.45)){p.alarm=m.id;m.bad=0}}
 p.hot=p.next;p.next=pick(Object.keys(MOTOR.part).filter(k=>k!==p.hot));if(ch(.5))p.want=pick(Object.keys(MOTOR.kind));p.green=clamp(p.green+ri(-2,5));
 motorLaunch(b,rows);if(p.boss||b.run)motorBoss(b,rows);
 return{rev:y.rev,cogs:y.cogs,paid:0,word,rows}}
function motorLaunch(b,rows){const p=b.play;for(const m of motorDevs(b)){while(motorOn(b).length>=p.lines){const o=motorOld(b);motorGone(b,o)}m.age=0;const f=motorFit(b,m),n=clamp(Math.round(f*.85+ri(0,15)));m.review=n;m.buzz=clamp(Math.round(15+(b.brand||0)/4+n*.35));
  rows.push(["New: "+m.name,n+"/100 in "+pick(MOTOR.press)+". \""+cap(motorVerdict(n))+".\""]);if(n>=88&&ch(.5)){bizBrand(b,12);publicFameChange(2);m.buzz=clamp(m.buzz+20);tell("biz","The "+m.name+" by "+b.name+" is Car of the Year. Brand +12.",{h:"Car of the Year",tone:"yes",p:58,row:["Award","Car of the Year: "+m.name]})}}}
function motorGone(b,m){b.play.used.push(m.name);b.play.used=b.play.used.slice(-20);b.play.models=b.play.models.filter(x=>x!==m)}
// The chief designer replaces tired cars with decent, unexciting ones.
function motorBoss(b,rows){const p=b.play,old=motorOld(b);if(motorDevs(b).length||b.capital<=0||motorOn(b).length>=p.lines&&(!old||old.age<5))return;const have=motorOn(b).filter(m=>m!==old||!motorFull(b)).map(m=>m.kind),K=pick(Object.keys(MOTOR.kind).filter(k=>!have.includes(k)))||"family",parts={};
 for(const k in MOTOR.part)parts[k]=Math.max(0,MOTOR.kind[K][4][k]-(ch(.55)?1:0));const m=motorCar(b,K,{parts,fuel:p.green>65?"electric":p.green>45?"hybrid":"gas"}),n=Math.round(motorDevCost(b,m,"normal")*1.15);if(b.capital<n*2.5)return;motorBuild(b,m,"normal",1.15);rows.push(["Your chief designer","Started the "+m.name+" for "+money(n)])}
function motorAuto(b){const p=b.play,n=Math.round(bizK(b)*(MOTOR.bots[p.bots]||0));if(n&&b.heir.ready>=50&&b.net>0&&b.capital>n*4){b.capital-=n;p.bots++}}
const motorSees=b=>bizBrain(b)>=50,motorWord=(b,m,k)=>{const g=m.parts[k]-motorIdeal(b,m,k);return g===0?"just right":g<-1?"far too little":g<0?"a bit more would help":g>1?"far too much":"more than they need"};
const motorKnows=(b,m)=>m.seen||motorSees(b),motorAge=m=>m.age==null?"Out next year":m.age===0?"New this year":m.age<3?"Still fresh":m.age<5?"Getting old":"Out of date";
function motorAct(b,op,arg,v){const p=b.play,[id,k]=String(arg||"").split(":"),m=id==="new"?p.draft:p.models.find(x=>x.id===id),K=bizK(b),cap_=["Company capital",money(b.capital)],P=MOTOR.part[k],afford=n=>b.capital>=n;
 // Designing a new one: the idea, the parts, then the price and the tests.
 if(op==="new"){const d=p.draft||(p.draft=motorCar(b,p.want));if(motorDevs(b).length>=2)return bizNo("Your designers can only work on two cars at once.");
  return bizAsk("Design a new car","What are you building? You can change your mind until it's built.",[["Name",d.name],["Buyers want",MOTOR.kind[p.want][0].toLowerCase()+"s this year"]],[["Choose the parts","pl_idea"],["Another name","pl_rename"],["Never mind","cancel"]],{art:MOTOR.kind[d.kind][5],form:[{id:"mkkind",label:"Kind of car",opts:Object.entries(MOTOR.kind).map(([k,x])=>[k,x[0]+" · about "+money(bizPx(x[1]))]),val:d.kind},{id:"mkfuel",label:"Runs on",opts:Object.entries(MOTOR.fuel).map(([k,x])=>[k,x[0]]),val:d.fuel}]})}
 if(op==="rename"){const d=p.draft;if(!d)return bizNo("There's nothing to name.");motorPickIdea(d,v);d.name=motorName({play:{...p,used:[...p.used,d.name]}});return motorAct(b,"new")}
 if(op==="idea"||op==="parts"){const d=p.draft;if(!d)return bizNo("Start a design first.");if(op==="idea")motorPickIdea(d,v);const x=MOTOR.kind[d.kind];return bizAsk("The "+d.name,x[6],[],[["See what you've got","pl_plan"],["Change the kind of car","pl_new"]],{form:Object.entries(MOTOR.part).map(([k,q])=>({id:"mk"+k,label:q[0]+(p.hot===k?" · in demand this year":""),opts:q[1].map((t,n)=>[n,t+(n?" · +"+money(Math.round(motorBase(d)*MOTOR.cost[n])):"")]),val:d.parts[k]}))})}
 if(op==="plan"||op==="group"){const d=p.draft;if(!d)return bizNo("Start a design first.");if(op==="plan"&&v.mkengine!=null){for(const k in MOTOR.part)d.parts[k]=Math.max(0,Math.min(4,Math.round(+v["mk"+k]||0)));d.seen=0}
  const fee=Math.round(K*.004);if(op==="group"){if(v.mkprice)d.price=Math.max(.7,Math.min(1.5,+v.mkprice||1));if(MOTOR.test[v.mktest])d.test=v.mktest;if(!afford(fee))return bizNo("The company needs "+money(fee)+".");if(!d.seen){b.capital-=fee;d.seen=1}}
  const know=motorKnows(b,d),off=Object.keys(MOTOR.part).filter(k=>d.parts[k]!==motorIdeal(b,d,k)).sort((x,y)=>MOTOR.kind[d.kind][3][y]-MOTOR.kind[d.kind][3][x]).slice(0,2),fair=motorFair(d),unit=motorCost(b,d),t0=d.test||"normal";
  return bizAsk("The "+d.name,know?off.length?off.map(k=>MOTOR.part[k][0]+": "+motorWord(b,d,k)+".").join(" "):"Everything about it is just right.":"You think it's good. You drew it, though.",[["Costs to build",money(unit)+" each"],["Fair price",money(fair)],...(motorFull(b)&&motorOld(b)?[["It replaces","The "+motorOld(b).name+", your oldest"]]:[]),cap_],[["Build it","pl_build"],...(know?[]:[["Ask a focus group · "+money(fee),"pl_group"]]),["Change the parts","pl_parts"],["Not yet","cancel"]],
   {art:MOTOR.kind[d.kind][5],meters:know?[["Buyers like it",motorFit(b,d)]]:undefined,form:[{id:"mkprice",label:"Price",opts:motorPrices(d),val:d.price},{id:"mktest",label:"Testing",opts:Object.entries(MOTOR.test).map(([k,x])=>[k,x[0]+" · "+money(motorDevCost(b,d,k))+" · "+Math.round(motorRisk(b,k)*100)+"% faulty"]),val:t0}]})}
 if(op==="build"){const d=p.draft,t=MOTOR.test[v.mktest]?v.mktest:"normal";if(!d)return bizNo("Start a design first.");if(motorDevs(b).length>=2)return bizNo("Your designers can only work on two cars at once.");const n=motorDevCost(b,d,t);d.price=Math.max(.7,Math.min(1.5,+v.mkprice||1));if(!afford(n))return bizNo("The company needs "+money(n)+" to develop it.");motorBuild(b,d,t);p.draft=null;return bizDone("In development","The "+d.name+" goes on sale next year. You spent "+money(n)+" on it.")}
 // The factory.
 if(op==="want")return bizAsk("What buyers want","Tastes change every year. A car built for them sells better.",[["Popular now",MOTOR.kind[p.want][0]+"s"],["In demand",MOTOR.part[p.hot][0].toLowerCase()],["Next year may favor",MOTOR.part[p.next][0].toLowerCase()],["Electric cars",p.green>65?"Everyone wants one":p.green>45?"More buyers every year":"Not many buyers yet"]],[["Back","cancel"]],{meters:[["Demand for cars",bizMarket().d.cars],["Going electric",p.green]]});
 if(op==="last"){const L=p.last;if(!L)return bizNo("Your first sales report arrives after a year.");return bizAsk("Last year's sales",L.sold.toLocaleString()+" cars left the factory.",[...L.cars.slice(0,5).map(x=>[x.t,x.n.toLocaleString()+" sold · "+money(x.rev)]),["Cost to build them",money(L.cogs)]],[["Back","cancel"]])}
 if(op==="line"||op==="lineDo"){const n=Math.round(K*MOTOR.line);if(p.lines>=MOTOR.maxLines)return bizNo("There's no room for another line.");if(op==="line")return bizAsk("Add an assembly line","Each line builds one car model. More models reach more buyers, and the rent goes up.",[["Lines now",p.lines],["Cost",money(n)],cap_],[["Build it","pl_lineDo"],["Never mind","cancel"]]);if(!afford(n))return bizNo("The company needs "+money(n)+".");b.capital-=n;p.lines++;return bizDone("New line","You now have "+p.lines+" assembly lines. Design a car for the new one.")}
 if(op==="bots"||op==="botsDo"){const n=Math.round(K*(MOTOR.bots[p.bots]||0));if(!n)return bizNo("The robots already do everything they can.");if(op==="bots")return bizAsk("Factory robots","Robots make every car 6% cheaper to build. The welders are not thrilled.",[["Robots now",p.bots+" of "+MOTOR.bots.length+" stages"],["Cost",money(n)],["Morale","−6"],cap_],[["Install them","pl_botsDo"],["Never mind","cancel"]]);if(!afford(n))return bizNo("The company needs "+money(n)+".");b.capital-=n;p.bots++;for(const s of b.staff)s.morale=clamp(s.morale-6);return bizDone("Robots installed","Every car now costs 6% less to build. Morale −6.")}
 if(op==="boss")return bizAsk("Chief designer","When a line is empty or a car is badly out of date, your chief designer starts a decent, unexciting replacement.",[["Their cut","15% on top of each design"],["Without one","Old cars stay until you act"],["Right now",p.boss?"Working for you":"Not hired"]],[[p.boss?"Let them go":"Hire them","pl_bossDo"],["Never mind","cancel"]]);
 if(op==="bossDo"){p.boss=!p.boss;return bizDone(p.boss?"Designer hired":"Designer gone",p.boss?"Tired cars will be replaced for you.":"Every car is up to you now.")}
 // One car you already sell.
 if(!m||id==="new")return bizNo("You don't make that car any more.");const T="The "+m.name,live=m.age!=null;
 if(op==="like"){if(motorKnows(b,m))return bizAsk(T,"What buyers say about it.",Object.keys(MOTOR.part).map(k=>[MOTOR.part[k][0],cap(motorWord(b,m,k))]),[["Back","cancel"]],{meters:[["Buyers like it",motorFit(b,m)]]});
  const n=Math.round(K*.004);return bizAsk(T,"Ask forty strangers what they really think. With more know-how, you would see it yourself.",[["Cost",money(n)],["You see it yourself at","Know-how of 50, you have "+bizBrain(b)]],[["Ask them","pl_likeDo|"+m.id],["Never mind","cancel"]])}
 if(op==="likeDo"){const n=Math.round(K*.004);if(!afford(n))return bizNo("The company needs "+money(n)+".");if(!motorKnows(b,m)){b.capital-=n;m.seen=1}return motorAct(b,"like",m.id)}
 if(op==="part"&&P){const n=m.parts[k],one=Math.round(K*.012),done=yrCount("bizcar"+m.id)>0;if(!live)return bizNo("It isn't on sale yet.");
  return bizAsk(P[0],T+" now: "+P[1][n].toLowerCase()+"."+(motorKnows(b,m)?" Buyers say: "+motorWord(b,m,k)+".":""),[["Cost to change",money(one)+" a step"],["A fresh look","Any change makes it feel two years newer"],cap_],done?[["Back","cancel"]]:[["Change it","pl_partDo|"+m.id+":"+k],["Never mind","cancel"]],done?{warn:"You've already changed this car this year."}:{form:[{id:"mklvl",label:"Change to",opts:P[1].map((t,j)=>[j,t+(j===n?" (now)":" · "+(j>n?"+":"−")+money(Math.round(motorBase(m)*Math.abs(MOTOR.cost[j]-MOTOR.cost[n])))+" to build")]),val:Math.min(4,n+1)}]})}
 if(op==="partDo"&&P){const j=Math.max(0,Math.min(4,Math.round(+v.mklvl||0))),n=Math.round(K*.012)*Math.abs(j-m.parts[k]);if(!live||j===m.parts[k])return bizNo("You left it as it was.");if(yrCount("bizcar"+m.id))return bizNo("One change a year per car.");if(!afford(n))return bizNo("The company needs "+money(n)+".");const was=motorFit(b,m);b.capital-=n;yrBump("bizcar"+m.id);m.parts[k]=j;m.age=Math.max(0,m.age-2);const now=motorFit(b,m);
  return bizDone("New and improved",T+" now has: "+P[1][j].toLowerCase()+"."+(now>was?" Buyers like it more.":now<was?" Buyers like it less.":" Buyers barely noticed."))}
 if(op==="price")return bizAsk("Price",T+" costs "+money(motorCost(b,m))+" to build.",[["Now",money(motorPrice(m))],["Fair for this car",money(motorFair(m))]],[["Set the price","pl_priceDo|"+m.id],["Never mind","cancel"]],{form:[{id:"mkprice",label:"Price",opts:motorPrices(m),val:m.price}]});
 if(op==="priceDo"){m.price=Math.max(.7,Math.min(1.5,+v.mkprice||1));return bizDone("Price set",T+" now sells for "+money(motorPrice(m))+".")}
 if(op==="ad"){if(!live)return bizNo("Wait until it's on sale.");if(yrCount("bizad"+m.id))return bizNo("One campaign a year per car. People get tired of it.");return bizAsk("Advertise "+T.replace("The","the"),"Buzz sells cars, and it fades by a third every year.",[cap_],[["Go for it","pl_adDo|"+m.id],["Never mind","cancel"]],{meters:[["Buzz",m.buzz]],form:[{id:"mkad",label:"How",opts:Object.entries(MOTOR.ad).map(([k,x])=>[k,x[0]+" · "+money(motorAdCost(b,k))+(motorAdOdds(b,m,k)<1?" · "+Math.round(motorAdOdds(b,m,k)*100)+"%":"")]),val:"tv"}],warn:"Races need a strong engine, stunts need safety, and famous people need charm."})}
 if(op==="adDo"){const a=MOTOR.ad[v.mkad]?v.mkad:"tv",x=MOTOR.ad[a],n=motorAdCost(b,a);if(!live||yrCount("bizad"+m.id))return bizNo("One campaign a year per car.");if(!afford(n))return bizNo("The company needs "+money(n)+".");b.capital-=n;yrBump("bizad"+m.id);const ok=ch(motorAdOdds(b,m,a)),was=m.buzz;
  if(!ok){m.buzz=clamp(m.buzz-8);if(a!=="star")bizBrand(b,-4);return bizNo({race:T+" finished behind a man on a bicycle. Buzz −8, brand −4.",stunt:"It landed on another "+m.name+". Buzz −8, brand −4.",star:"They took the money and arrived on a scooter. Buzz −8."}[a])}
  m.buzz=clamp(m.buzz+x[2]);if(a==="race"||a==="stunt")bizBrand(b,5);return bizDone(x[0],{board:"You can't drive anywhere without seeing it.",tv:"The jingle is stuck in the whole country's head.",star:"They loved it so much that they forgot to act.",race:T+" won by a full lap.",stunt:"It bounced, started, and drove off."}[a]+" Buzz +"+(m.buzz-was)+"."+(a==="race"||a==="stunt"?" Brand +5.":""))}
 if(op==="stop")return bizAsk("Stop making it?",T+" will leave the factory for good.",[["It sold last year",(m.sold||0).toLocaleString()]],[["Stop making it","pl_stopDo|"+m.id],["Keep it","cancel"]]);
 if(op==="stopDo"){if(motorOn(b).length<2&&live)return bizNo("It's the only car you sell. Design another first.");motorGone(b,m);return bizDone("End of the line",T+" is history. One of them will end up in a museum. Probably.")}
 return bizNo("That isn't available.")}
const motorPickIdea=(d,v)=>{if(MOTOR.kind[v?.mkkind])d.kind=v.mkkind;if(MOTOR.fuel[v?.mkfuel])d.fuel=v.mkfuel;d.seen=0};
const motorPrices=m=>[.8,.9,1,1.1,1.2,1.35].map(x=>[x,money(Math.round(motorFair(m)*x/100)*100)+(x===1?" (fair)":x>1.1?" (hurts reputation)":x<.95?" (helps reputation)":"")]);
// The more cars you sell, the less of the company each one is, and the less its campaign costs.
const motorAdCost=(b,k)=>Math.round(bizK(b)*MOTOR.ad[k][1]/Math.sqrt(Math.max(1,motorOn(b).length)));
const motorAdOdds=(b,m,k)=>k==="race"?Math.min(.9,.15+m.parts.engine*.18+(m.kind==="sport"?.1:0)):k==="stunt"?Math.min(.9,.2+m.parts.safe*.17):k==="star"?Math.min(.95,.6+(C().st.charm-50)/140):1;
function motorScreen(b){const p=b.play,row=m=>li({a:"go",x:"bizcar|"+m.id,nav:true,icon:"car",art:MOTOR.kind[m.kind][5],title:m.name,t2:"("+MOTOR.kind[m.kind][0]+")",sub:motorAge(m)+(m.sold!=null?" · "+m.sold.toLocaleString()+" sold":"")+(m.age!=null?" · buzz":""),bar:m.age==null?null:m.buzz});
 return sec("Your cars")+motorOn(b).map(row).join("")+motorDevs(b).map(row).join("")+motorRow("new","Design a New Car…",p.draft?"Go on with the "+p.draft.name:p.models.length+" of "+p.lines+" assembly lines in use","pencil","tl26_467")+motorRow("want","What Buyers Want",MOTOR.kind[p.want][0]+"s · "+MOTOR.part[p.hot][0].toLowerCase(),"people","chart_arrow")+motorRow("last","Last Year's Sales",p.last?p.last.sold.toLocaleString()+" cars":"Ready after your first year","chart","tl26_518",{off:!p.last})
  +sec("Factory")+motorRow("line","Add an Assembly Line",p.lines+" lines","wrench","tl26_114",{off:p.lines>=MOTOR.maxLines})+motorRow("bots","Factory Robots",p.bots>=MOTOR.bots.length?"Fully automated":"Cheaper cars, grumpier welders","spark","tl26_261",{off:p.bots>=MOTOR.bots.length,bar:Math.round(p.bots/MOTOR.bots.length*100)})+motorRow("boss","Chief Designer",p.boss?"Replaces tired cars for you":"Not hired","id","job_mech_engineer")}
const motorRow=cineRow;
function bizCarScreen(id){const b=C().biz;if(!motorIs(b)||b.run||!bizPlayOn(b))return bizScreen();const m=b.play.models.find(x=>x.id===id);if(!m)return bizScreen();const live=m.age!=null,know=motorKnows(b,m);
 return{title:m.name,html:card(null,il(MOTOR.kind[m.kind][0],MOTOR.fuel[m.fuel][0]+" · "+motorAge(m).toLowerCase())+il("Sells for",money(motorPrice(m)))+il("Costs to build",money(motorCost(b,m)))+(m.review?il("Review score",m.review+"/100"):"")+(live?statRow("Buzz",m.buzz):""))
  +motorRow("like|"+m.id,"What Buyers Think",know?"How much they like it":"Ask a focus group","people","critic_review",{bar:know?motorFit(b,m):null})
  +(live?motorRow("ad|"+m.id,"Advertise",yrCount("bizad"+m.id)?"Done for this year":"Make people want it","spark","popularity_meter",{off:!!yrCount("bizad"+m.id)}):"")+motorRow("price|"+m.id,"Price",money(motorPrice(m))+" · "+money(motorFair(m))+" is fair","coin","payday")
  +(live?sec("Parts")+Object.entries(MOTOR.part).map(([k,x])=>motorRow("part|"+m.id+":"+k,x[0],x[1][m.parts[k]],"wrench",x[2],{bar:Math.max(5,m.parts[k]*25)})).join(""):"")
  +sec("The end")+motorRow("stop|"+m.id,"Stop Making It",live?"Free the assembly line":"Cancel it, and lose what you spent","exit","sign_sale")}}
function motorFirst(b){const p=b.play;if(!p?.alarm)return false;const m=p.models.find(x=>x.id===p.alarm);p.alarm=null;if(!m)return false;m.scar=1;p.star=m.name;bizPrompt(BIZ_PLAY.cars.prompts.find(x=>x.id==="car_fault"));p.star=null;return true}
const BIZ_PLAY={cinema:{
 matters:"the right films, comfort, snacks",goods:"Films and food",prod:["movie tickets","popcorn"],skip:["shortage","pricewar","recall","viral","bigorder","copycat","noshow"],
 sect:{g:["Clean theaters","Deep Clean","Sticky floors, old gum and whatever is under row F.",.02],k:["Opening weekend",{t:"Opening weekend ran like clockwork at {co}. People stayed to clap.",rev:.06,brand:9,mood:2},{t:"Opening weekend was busy at {co}. The floors were a little sticky.",brand:-1},{t:"A photo of the bathroom at {co} went around on opening weekend.",rev:-.08,brand:-12,mood:-2}]},
 form:v=>[{id:"bzkind",label:"What kind of theater?",opts:Object.entries(CINE.kind).map(([k,x])=>[k,x[0]+" · "+x[1]+" screens"]),val:v.bzkind||"local"}],
 found:"Pick the films, sell the popcorn, and upgrade as you grow.",
 start:cineStart,screen:cineScreen,act:cineAct,year:cineSettle,auto:cineAuto,open:cineOpen,rent:b=>(1+.1*(b.play.screens-3))*(b.play.kind==="drive"?.75:1),
 plan:b=>{const y=cineYear(b,bizMarket(),f=>f.buzz);return{rev:y.tickets+y.snacks,cogs:y.fees+y.food}},
 assets:b=>b.play?b.play.films.reduce((t,f)=>t+(f.book?.paid?f.book.fee*.8:0),0):0,
 cut:b=>{b.up=clamp(bizUp(b)-6)},
 tip:b=>{const p=b.play,low=Object.keys(p.gear).sort((x,y)=>p.gear[x]-p.gear[y])[0];return cineSpot(b)>0?"You have empty screens this year. Book something, anything.":cinePrice(b)>cineFair(b)*1.2?"Your tickets cost more than the place is worth. Cut the price or upgrade.":cinePrice(b)<cineFair(b)*.85?"Your theater is worth more than you charge. Raise the ticket price.":p.snacks.length<5?"Your snack counter is too small. That's where the money is.":p.gear[low]<2?"Your "+CINE.gear[low][0].toLowerCase()+" are holding you back.".replace("are",low==="sound"||low==="screen"?"is":"are"):"Audiences are leaning toward "+p.next.toLowerCase()+" next year. Book early."},
 dev:{ties:["Max studio ties",b=>{b.play.ties=100;return"Studios love you. Films two years ahead are open."}],gear:["Max upgrades",b=>{for(const k in b.play.gear)b.play.gear[k]=3;return"Best seats, screens, projectors and sound."}],
  fill:["Fill the screens",b=>{const n=cineFill(b).length;return n?n+" film"+(n>1?"s":"")+" booked for this year.":"Your screens are already full."}],hits:["Make booked films hits",b=>{const L=b.play.films.filter(f=>f.book);for(const f of L)f.q=95;return L.length?L.length+" booked film"+(L.length>1?"s are":" is")+" now great.":"Book a film first."}],
  flops:["Make booked films flops",b=>{const L=b.play.films.filter(f=>f.book);for(const f of L)f.q=5;return L.length?L.length+" booked film"+(L.length>1?"s are":" is")+" now awful.":"Book a film first."}],slate:["New films",b=>{b.play.films=b.play.films.filter(f=>f.book);for(const w of [0,1,2])cineSlate(b.play,w);return"A fresh list of films is out."}]},
 prompts:[
  {id:"cine_phone",need:"p:cinema",t:"Row five is filming",x:"Someone at {co} is recording the whole film on their phone. The studio would not like that.",c:[{b:"Throw them out",r:"studio ties and karma up",ok:{t:"The room clapped louder for that than for the film.",ties:6,karma:2,stress:2}},{b:"Ask them nicely",p:.55,ps:"charm",ok:{t:"They deleted it, said sorry and bought a large popcorn.",brand:4,ties:3},bad:{t:"The film was online by morning, with your curtains in the corner.",ties:-14,brand:-4,stress:4}},{b:"Pretend you didn't see",r:"studio ties down",ok:{t:"The studio saw it even if you didn't.",ties:-10,karma:-3}}]},
  {id:"cine_reel",need:"p:cinema",t:"The projector died",x:"It went dark at {co} ten minutes before the ending. Two hundred people are staring at you.",c:[{b:"Refund everyone",r:"brand +6",cost:.012,ok:{t:"They went home still arguing about how it ends.",brand:6}},{b:"Fix it yourself",p:.5,ps:"smarts",ok:{t:"You hit it in exactly the right place. They cheered.",brand:9,mood:5,mor:4},bad:{t:"You hit it in exactly the wrong place.",cap:-.03,brand:-7,mood:-3}},{b:"Act out the ending",p:.45,ps:"charm",ok:{t:"People say your version was better.",brand:13,fame:1,mood:6},bad:{t:"You forgot who the killer was.",brand:-6,mood:-4}}]},
  {id:"cine_block",need:"p:cinema",t:"The studio wants a favor",x:"A studio will pay {co} to give its weakest film the best screen all summer.",c:[{b:"Take the money",r:"money and studio ties up, brand −9",ok:{t:"The film was awful, and the check cleared.",cap:.04,ties:10,brand:-9}},{b:"Trade it for early films",p:.55,ps:"charm",ok:{t:"They agreed, and now they call you first.",ties:18,brand:-3},bad:{t:"They took it to the theater across town.",ties:-5}},{b:"Say no",r:"brand up, studio ties down",ok:{t:"You put a good film on the good screen. Imagine that.",brand:7,ties:-6,karma:2}}]},
  {id:"cine_sneak",need:"p:cinema",t:"Kids through the back door",x:"{n} caught three kids sneaking into {co}. They spent all their money on the bus.",c:[{b:"Let them stay",r:"karma up",ok:{t:"They sat very still and never talked once.",karma:6,mood:3,brand:1}},{b:"Make them sweep for it",r:"cleaner theaters",ok:{t:"Two of them asked about a summer job.",up:8,karma:2}},{b:"Call their parents",r:"karma down",ok:{t:"You could hear the yelling from the parking lot.",karma:-3,mor:-3}}]},
  {id:"cine_star",need:"p:cinema",t:"A star wants the place to themselves",x:"An actor you'd recognize wants to rent all of {co} for one secret night.",c:[{b:"Name a huge price",p:.55,ps:"charm",ok:{t:"They didn't even blink.",cap:.05,mood:4},bad:{t:"They found a cousin with a projector.",mood:-2}},{b:"Do it for free",r:"brand up",cost:.006,ok:{t:"They posted one photo. It was enough.",brand:16,fame:2}},{b:"Ask for a premiere instead",p:.45,ps:"brand",ok:{t:"Their next film opened at your theater, red carpet and all.",brand:14,ties:12,fame:2},bad:{t:"They said they'd think about it. They did not.",mood:-2}}]},
  {id:"cine_rival",need:"p:cinema",t:"A giant opens across the street",x:"Twenty screens, free parking, and a sign you can read from {co}.",c:[{b:"Run half-price Tuesdays",r:"brand up, less money",ok:{t:"Tuesday is the new Saturday.",brand:9,rev:-.03}},{b:"Out-comfort them",r:"cleaner theaters, brand up",cost:.04,ok:{t:"You scrubbed, painted and fixed every seat. People noticed.",up:22,brand:7}},{b:"Ignore them",p:.45,ps:"brand",ok:{t:"Your regulars tried it once and came back.",brand:4},bad:{t:"Your regulars tried it once.",rev:-.08,brand:-8,stress:5}}]},
  {id:"cine_scream",need:"p:cinema",t:"Someone fainted",x:"A guest passed out during the scary part at {co}. They're fine. A reporter is asking.",c:[{b:"Put it on the poster",p:.6,ps:"charm",ok:{t:"\"The film that floored them.\" Sold out for a month.",cap:.03,brand:8,karma:-2},bad:{t:"It read as cruel. It was a little cruel.",brand:-10,karma:-4}},{b:"Send flowers",r:"karma up",ok:{t:"They came back to see how it ends.",karma:4,brand:3}},{b:"Hand out warnings",r:"calmer guests",ok:{t:"Nobody read them, but everyone felt looked after.",up:4,brand:2,stress:-1}}]}
 ]}
,cars:{
 matters:"knowing your buyers, good parts, buzz",goods:"Building the cars",prod:["cars"],skip:["shortage","pricewar","recall","viral","bigorder","copycat","noshow"],
 form:v=>[{id:"bzkind",label:"Your first car",opts:Object.entries(MOTOR.kind).map(([k,x])=>[k,x[0]+" · about "+money(bizPx(x[1]))]),val:v.bzkind||"family"}],
 start:motorStart,screen:motorScreen,act:motorAct,year:motorSettle,auto:motorAuto,first:motorFirst,words:b=>({car:b.play.star||motorOn(b)[0]?.name||"new car"}),
 open:b=>1+MOTOR.bots.slice(0,b.play.bots).reduce((t,x)=>t+x,0)+(b.play.lines-2)*MOTOR.line,rent:b=>1+.1*(b.play.lines-2),
 plan:b=>{const y=motorYear(b,bizMarket());return{rev:y.rev,cogs:y.cogs}},assets:b=>motorDevs(b).reduce((t,m)=>t+(m.dev||0)*.7,0),cut:b=>{b.up=clamp(bizUp(b)-6)},
 tip:b=>{const p=b.play,L=motorOn(b),old=motorOld(b),bad=L.slice().sort((x,y)=>motorFit(b,x)-motorFit(b,y))[0],dear=L.find(m=>m.price>1.15);return!motorFull(b)?"You have an empty assembly line. Design a car for it.":old?.age>=4?"The "+old.name+" is out of date. Change a part or replace it.":bad&&motorFit(b,bad)<60?"Buyers don't love the "+bad.name+". Its "+MOTOR.part[Object.keys(MOTOR.part).sort((x,y)=>Math.abs(bad.parts[y]-motorIdeal(b,bad,y))*MOTOR.kind[bad.kind][3][y]-Math.abs(bad.parts[x]-motorIdeal(b,bad,x))*MOTOR.kind[bad.kind][3][x])[0]][0].toLowerCase()+" is the problem.":dear?"The "+dear.name+" costs more than it's worth. Cut the price or improve it.":L.some(m=>m.buzz<30)?"Nobody is talking about the "+L.find(m=>m.buzz<30).name+". Advertise it.":p.bots<2?"Robots would make every car cheaper to build.":"Buyers are leaning toward "+MOTOR.part[p.next][0].toLowerCase()+" next year. Design for it now."},
 dev:{launch:["Finish cars in development",b=>{const n=motorDevs(b).length;motorLaunch(b,[]);return n?n+" now on sale.":"Nothing is in development."}],fault:["Find a fault now",b=>{const m=motorOn(b)[0];if(!m)return"You don't sell a car.";b.play.alarm=m.id;S.pending=null;S.pq=[];dev.open=false;ui.stack=[];motorFirst(b);return"The "+m.name+" has a problem."}],perfect:["Perfect parts",b=>{for(const m of b.play.models)for(const k in m.parts)m.parts[k]=motorIdeal(b,m,k);return"Every car is exactly what buyers want."}],
  buzz:["Max buzz",b=>{for(const m of motorOn(b))m.buzz=100;return"Everybody is talking about your cars."}],plant:["Max factory",b=>{b.play.lines=MOTOR.maxLines;b.play.bots=MOTOR.bots.length;return"Eight lines and all the robots."}],green:["Everyone wants electric",b=>{b.play.green=95;return"Going electric: 95/100."}],taste:["New tastes",b=>{const p=b.play;p.hot=p.next;p.next=pick(Object.keys(MOTOR.part).filter(k=>k!==p.hot));p.want=pick(Object.keys(MOTOR.kind).filter(k=>k!==p.want));return"Buyers now want "+MOTOR.kind[p.want][0].toLowerCase()+"s and "+MOTOR.part[p.hot][0].toLowerCase()+"."}]},
 prompts:[
  {id:"car_fault",need:"never",t:"Something falls off",x:"The {car} has a problem. At high speed, the steering wheel comes off in your hands. Nobody outside {co} knows yet.",c:[{b:"Recall every one",r:"brand and karma up",cost:.05,ok:{t:"You fixed every {car} for free. People trust you more than before.",brand:5,karma:6,stress:3}},{b:"Fix it quietly at service",p:.5,ps:"karma",ok:{t:"\"We also tightened a thing,\" said the mechanics. Nobody asked which thing.",cap:-.01,karma:-4},bad:{t:"A driver held up the wheel on live TV.",cap:-.09,brand:-18,conf:-10,karma:-8,stress:8}},{b:"Call it removable",p:.25,ps:"charm",ok:{t:"\"Stops thieves.\" Somehow, sales went up.",brand:12,cap:.02,karma:-5},bad:{t:"The judge brought the wheel to court.",cap:-.12,brand:-22,karma:-8,stress:9}}]},
  {id:"car_movie",need:"p:cars",t:"They want to blow it up",x:"A film crew wants forty of the {car} for one chase. None will survive.",c:[{b:"Give them the cars",r:"brand up",cost:.012,ok:{t:"It rolled nine times and still looked good.",brand:13,fame:1}},{b:"Only if the hero drives it",p:.55,ps:"charm",ok:{t:"The hero drives it, and it never gets a scratch.",brand:18,fame:2},bad:{t:"They gave it to the villain's cousin.",brand:-3}},{b:"Say no",r:"morale up",ok:{t:"The welders thanked you. They'd named some of them.",mor:5}}]},
  {id:"car_spy",need:"p:cars",t:"Spy photos",x:"A blogger hid in a bush and took pictures of the next car from {co}. It's wearing a blanket.",c:[{b:"Give them a tour",r:"brand up",ok:{t:"They wrote nine pages. Two were about the bush.",brand:8,mood:2}},{b:"Release a fake one",p:.5,ps:"smarts",ok:{t:"A rival copied the fake. It has three doors on one side.",brand:7,mood:6,cap:.02},bad:{t:"People liked the fake more.",brand:-5}},{b:"Buy better blankets",r:"performance up",ok:{t:"Nobody will ever know. The blankets are lovely.",perf:3}}]},
  {id:"car_cops",need:"p:cars",t:"The police want a hundred",x:"The city wants a hundred of the {car} from {co} as police cars. They'd like a discount and a very loud siren.",c:[{b:"Give them a deal",r:"money in, karma up",ok:{t:"You see them everywhere now. You slow down every time.",cap:.03,karma:3,stress:1}},{b:"Hold out for full price",p:.5,ps:"charm",ok:{t:"They signed. The siren was extra.",cap:.06},bad:{t:"They bought bicycles.",mood:-2}},{b:"Turn them down",r:"brand up",ok:{t:"Certain customers were very relieved.",brand:5,karma:-2}}]},
  {id:"car_gran",need:"p:cars",t:"A million miles",x:"An eighty-year-old has driven one of the first cars from {co} a million miles. She'd like a new cup holder.",c:[{b:"Give her a new car",r:"brand and karma up",cost:.002,ok:{t:"She cried, then complained about the color.",brand:11,karma:4}},{b:"Put hers in the lobby",p:.6,ps:"charm",ok:{t:"She visits it on Sundays and starts the engine.",brand:15,mood:3},bad:{t:"She drove off. It still has plenty in it.",mood:1,brand:2}},{b:"Send the cup holder",r:"karma up",ok:{t:"It's for a different model. She made it fit.",karma:2}}]},
  {id:"car_robot",need:"p:cars",t:"The self-parking car won't stop",x:"A {car} parked itself. Then it parked itself again. It has been at it since Tuesday, and there's a crowd.",c:[{b:"Send an engineer",r:"factory safety up",cost:.004,ok:{t:"They talked it down. It just wanted a better spot.",up:9}},{b:"Livestream it",p:.6,ps:"charm",ok:{t:"Four million people watched it find the perfect spot.",brand:14,fame:1},bad:{t:"It parked on the livestream.",brand:-6,cap:-.01}},{b:"Pull the plug yourself",p:.5,ps:"health",ok:{t:"You dived through the window. Everyone clapped.",brand:7,mood:5},bad:{t:"It locked the doors and went around once more.",health:-3,stress:5}}]}
 ]}};

// ---- Something that only happens here: strange days written for one business at a time ----
// industry | title | what happened | choices. A sure choice is "button;effects;result". A gamble is "button;what helps + its base chance;effects;result;effects;result".
// Effects: c money (percent of the company's size), b brand, m morale, u the group's own bar, p performance, k karma, h mood, s stress, i smarts, e health, f fame. @low and @high belong to cheap and top food suppliers.
const BIZ_OWN=`
foodtruck|Parked in a wedding|{co} is blocking the photos. The bride is walking over, and she looks hungry.|Feed the whole wedding;charm60;c4 b8 h3;They danced around the truck until midnight.;c-2 b-3;They ate everything and sent the bill to the groom, who vanished.|Move the truck;k2 s-1;You drove off with one bridesmaid still ordering.|Ask to be in the photos;charm45;b10 f1;You're in the album. Page one.;b-4 h-2;You're in the album. The page is folded over.
foodtruck|A seagull with a plan|One seagull has stolen lunch from {co} nine days in a row. Customers have started to cheer for it.|Make it the mascot;b8 k1;It has more fans than you do now.|Set up a decoy lunch;smarts55;c2 h3;It fell for the plastic burger. You feel powerful.;b-3 s3;It brought friends.|Pay for a net;c-1 u5;Quiet lunches at last. People miss the show.
bakery|A cake with a secret|A customer wants a cake big enough to hide a grown man inside.|Bake it;smarts60;c4 b7;He jumped out on cue, covered in cream.;c-2 b-4;He got stuck. Firefighters had two slices each.|Ask what it's for;k3 h2;It's for his grandmother's birthday. You gave him a discount.|Refuse;m2;The bakers thanked you quietly.
bakery|The sourdough has a name|{n} talks to the starter every morning. Somebody just threw it out.|Hold a tiny funeral;m9 k2;Four people came. One gave a speech.|Search the trash;smarts50;b5 m5;You saved a spoonful. It rose again.;h-3 m-3;That was not the sourdough.|Buy a new one;c-1 m-4;It isn't the same, and everyone says so.
icecream|Garlic and strawberry|{n} invented a new flavor at {co} and is very proud of it.|Put it on the menu;charm45;b12 c2;People order it on dares. It's your best seller.;b-6;One child cried. Then all of them did.|Free samples only;b4;Nobody asked for seconds, but everyone laughed.|Have a gentle talk;m-4 p2;They took it well. The freezer still smells.
icecream|The freezer quit|It died on the hottest day of the year. Everything at {co} is becoming soup.|Give it all away;c-2 b11 k4;The line went around two corners.|Sell it as milkshakes;charm60;c3 b4;Nobody suspected a thing.;b-7;They asked for spoons, then refunds.|Eat what you can;e-4 h6;You regret nothing. Your stomach does.
health|The miracle seed|A salesman in linen says his seeds cure everything, including Mondays.|Stock them;karma40;c4 k-3;They sold out. Mondays remain.;b-10 k-3;A newspaper tested them. They're birdseed.|Test them first;c-1 b5 k2;Birdseed. You told your customers, and they trusted you more.|Show him the door;h2;He left a seed on the counter. It sprouted.
health|Caught with a burger|A customer photographed you eating a double cheeseburger behind {co}.|Own it;charm55;b9 h3;"Balance" is now your slogan.;b-6;The photo has its own fan page.|Say it was tofu;karma35;k-3 b2;They believed you. It was not tofu.;b-9 k-3;There was a receipt.|Go vegetarian;e3 h-3;You think about that burger often.
pizzeria|Ninety pizzas, no name|Someone ordered ninety pizzas from {co} and hung up.|Start baking;smarts50;c5 b5;A fun run came through. They ate every slice.;c-3 h-2;Nobody came. You've had pizza for a week.|Call back;i1 c1;It was nine pizzas. The line was bad.|Ignore it;b-3;It was the mayor's birthday.
pizzeria|Pineapple war|Two customers at {co} are shouting about pineapple. People are picking sides.|Hold a vote;b8 m3;Half the town voted. The other half wants a recount.|Ban pineapple;brand50;b9;National news. You're a hero to some.;b-8;National news. You're a villain to most.|Give them a free slice each;c-0.5 k3;They left as friends. Mostly.
coffee|He's writing a novel|A man has bought one coffee and used your best table at {co} for eleven weeks.|Let him finish;brand45;b13 f1;The book is a hit. Chapter one is about you.;b-2;He finished. It's terrible, and you're in it.|Charge him rent;c1 k-2;He paid in coins and sighed.|Move him to the window;b4;People like looking at a writer. He likes being looked at.
coffee|You misspelled her name|You wrote "Karate" on a famous customer's cup. She posted it.|Do it to everyone;b12 c1;People drive for hours to have their names ruined.|Say sorry;b3 k2;Kara was very nice about it.|Say it was art;charm45;b9 f1;A gallery wants the cup.;b-5;Nobody bought it, including you.
chocolate|The golden bean|{n} hid a gold coin in one chocolate as a joke and forgot which one.|Tell the world;b12 c2;Sales went wild. So did three dentists.|Find it first;smarts50;c1 u4;You ate your way to it. Slowly.;e-5 h2;You ate four hundred. It wasn't in any of them.|Say nothing;karma45;h2;It never came up. You think about it at night.;c-3 b-4;Somebody's tooth found it.
chocolate|A life-size horse|A rich client wants a full-size horse made of chocolate by Friday.|Make the horse;morale60;c6 b9;It was beautiful. They ate the head first.;c-3 m-6;It melted in the van. It looked like a dog.|Offer a pony;charm55;c3 b3;A pony is a small horse. They agreed.;h-2;They wanted a horse.|Say no;m3;Your chocolatiers slept that week.
steakhouse|The ninety-ounce bet|A tiny woman at {co} says she can finish your biggest steak in ten minutes. She has brought a crowd.|Take the bet;smarts45;c3 b6;She stopped at eighty-eight ounces and shook your hand.;c-1 b8;She finished in six and asked about dessert.|Put her on the wall;b7;Her photo hangs over the bar, chewing.|Politely decline;k1 h-1;The crowd booed. She did too.
steakhouse|Well done, with ketchup|A famous singer ordered your finest steak burnt, with ketchup. The chef has locked the kitchen.|Cook it yourself;charm50;b10 c2;"Best I ever had." The chef won't look at you.;b-5 m-3;You burnt it wrong.|Back the chef;m10 b-4;The singer left. The kitchen sang.|Serve them a mystery;smarts55;b7;They never knew it was perfect.;b-6;They knew.
fastfood|Sauce heist|Someone broke into {co} and stole only the secret sauce. All of it.|Offer a reward;c-1 b9;It came back with a note: "Worth it."|Change the recipe;smarts50;b8 c2;The new one is better. Shame about the old signs.;b-8;People are holding candles outside.|Post the recipe online;b6 k3;It was mostly mayonnaise. Nobody minded.
fastfood|The machine is working|For the first time in years, the milkshake machine at {co} works. People don't believe it.|Invite the press;b10 c2;Forty cameras watched it pour.|Keep it quiet;m4;The staff had shakes all night.|Sell tickets to see it;charm50;c4 b3;They paid. It hummed.;b-5 h-2;It broke in front of everyone.
softdrinks|It glows|A batch of cola at {co} came out glowing green. {n} says it tastes fine.|Sell it for Halloween;charm50;c5 b9;Sold out by October second.;b-9 k-3;So did the customers. Briefly.|Pour it out;c-2 k3 u5;The drain glowed for a week.|Drink one yourself;health55;b8 f1;You did it on video. You're fine, and a bit brighter.;e-7 h-2;You were not fine.
softdrinks|Boat full of bottles|A rival's truck tipped over outside your plant. People are asking for your drinks at the crash.|Hand them out free;c-1 b10 k3;The rival's driver had two.|Help clean up;k7 m3;You waded home in someone else's cola.|Film it for an ad;charm45;b9 k-3;"Ours stays in the bottle.";b-8 k-3;It looked mean, and it was.
cannabis|Grandma's back|An eighty-four-year-old regular at {co} wants to buy gummies for her whole bridge club.|Give her a group rate;b8 k2 c1;They played one hand in four hours. Best night ever.|Explain the dose twice;k4 u4;She took notes. In cursive.|Join the game;h7 s-5;You lost everything and minded nothing.
cannabis|Everything is on the roof|{n} moved the whole shop to the roof at {co} "for the vibes".|Open the rooftop;charm50;b11 c3;It has a waiting list and a hammock.;c-2 b-3;It rained.|Move it all back;m-3 u6;It took ten minutes to move up and two days to move down.|Ask {n} to take the day off;m5;They thought it was already their day off.
brewery|The cat in the vat room|A stray cat has moved into {co} and hisses at bad batches.|Give the cat a job;b9 m6;Head of Quality. She works Tuesdays.|Find it a home;k5 m-3;It came back in two days, unimpressed.|Trust its judgment;karma50;u12 b5;It has never been wrong.;c-2 h-2;It hissed at everything. It was Monday.
brewery|A monk calls|A monastery says your best beer tastes like their secret recipe from 1420.|Invite them over;charm55;b12 k3;They blessed the barrels and had nine pints.;b-3 s3;They tasted it in silence, and left in silence.|Deny everything;karma45;k-3;They forgave you, which was worse.;b-8 k-3;They had it in writing. Very old writing.|Share the credit;b6 k5;It says "since 1420" on the label now.
nightclub|Someone's dad is dancing|A man in sandals has taken over the floor at {co}. The crowd is forming a circle.|Give him the stage;b11 h4;He does Fridays now. Sandals and all.|Send in the bouncer;b-5 m-2;He was asked to leave. So the party left too.|Challenge him;health50;b12 f2 h5;You held your own. He nodded once.;e-4 b4 h-2;You pulled something. He didn't.
nightclub|The prince's table|A man says he is a prince and wants the best table at {co}. His crown looks like plastic.|Give him the table;smarts40;c6 b5;He was a real prince with a bad crown.;c-3 h-3;He was a real estate agent.|Ask for a card up front;c1;The card worked. The crown broke.|Give him a job;b7 m4;He greets people at the door. They bow.
distillery|The barrel nobody labeled|You found a dusty barrel at the back of {co}. It's either forty years old or floor cleaner.|Taste it;health50;c7 b6 h4;Forty years old. You cried a little.;e-8 h-2;Floor cleaner. Also forty years old.|Send it to a lab;c-1 u5 b3;Whiskey, a spider, and hope.|Auction it unopened;charm55;c5;They paid for the mystery.;b-6;They opened it at the auction.
distillery|Ghost in the cellar|Bottles at {co} keep moving at night. {n} refuses to go downstairs.|Sell ghost tours;b10 c2;The ghost gets better reviews than the gin.|Sleep down there;health45;m9 h3;It was a raccoon with good taste.;s8 h-4;You left at 3 a.m. and won't say why.|Leave it a glass;k2 m3;It's empty every morning. Things stopped moving.
casino|She can't lose|A quiet woman in a cardigan has won eleven hands in a row at {co}.|Let her play;brand45;b10 c2;The crowd bet against her and lost it all to you.;c-6;Fourteen hands. She tipped the dealer and took a bus.|Check the cameras;smarts55;c3 u6;She had a mirror in her teacup.;b-4 k-1;She was just good. She was also offended.|Offer her a job;c-0.5 u12;She found six cheats in a week, knitting.
casino|He bet his toupee|A gambler at {co} is out of money and has put his hair on the table.|Accept the bet;charm50;b8 h4;You won. It hangs behind the bar.;b3 h-1;He won it back and looked wonderful.|Send him home;k7 c-0.3;You called him a cab and hid his wallet from him.|Give him a sandwich;k4 b3;He said it was the best thing he'd won all night.
flowers|He sent the wrong card|You swapped two cards at {co}. A funeral got "Congratulations!"|Go and apologize;charm55;k5 b5;The widow laughed for the first time in days.;b-7 h-4;Nobody laughed.|Refund both;c-1 k3;The other couple got "Deepest sympathy". They kept it.|Blame {n};karma35;m-6 k-4;It worked. {n} sent you a card.;b-6 m-10 k-4;{n} kept the note in your handwriting.
flowers|Same man, four bouquets|A regular at {co} orders for four different women every week.|Say nothing;c2 k-3;Business is business. He'll need lilies soon.|Mix up the cards;k2 h6 c-1;All four met for lunch. They get along great.|Ask him about it;charm50;b4 h3;They're his sisters. You feel awful.;c-1;He found another florist.
gift|The ugliest vase|One vase at {co} has been there for six years. A collector just walked in and gasped.|Name a silly price;charm50;c6 h4;He paid it and ran before you changed your mind.;h-3;He gasped again and left.|Ask what it is;smarts55;c4 k2;It's old, rare and still ugly.;c0.5;He said "nothing" far too quickly and paid cash.|Give it to him;k6 b5;He sends you a postcard every year.
gift|Return season|A woman wants to return a gift she bought at {co} in 1994.|Take it back;c-0.3 b8;She cried. You put it in the window.|Offer her a job;m5 b3;Nobody remembers stock like she does.|Ask for the receipt;b-2;She had it. Laminated.
novelty|Whoopee emergency|A judge sat on one of your cushions in court. The trial had to stop.|Send an apology;k2 b4;The judge ordered six.|Put it in the window;charm55;b12 c2;"As heard in court.";b-6 s4;The judge was not a fan of the sign.|Make a quieter one;smarts45;c3;It's for formal occasions.;c-1;It's louder.
novelty|The magician can't get out|A customer at {co} tried the trick handcuffs. They weren't the trick ones.|Find the key;smarts55;b5 h2;It was behind his ear.;c-1 b-3;You found every key except that one.|Call a locksmith;c-0.5 k2;The locksmith bought a rubber chicken.|Sell tickets;charm50;c3 b5 k-2;He freed himself for the encore.;b-6 k-3;He's a lawyer on weekdays.
books|Someone is shelving wrong|Every night at {co}, all the cookbooks move to Horror.|Leave them there;b8 h3;Sales of cookbooks doubled. So did screaming.|Catch them;smarts50;m6 h3;It was the night cleaner. She'd tried the recipes.;s3;You fell asleep in Travel.|Put up a sign;b2;The sign was moved to Fiction.
books|A lonely author|An author came to sign books at {co}. Nobody showed up. He's still smiling.|Pretend to be a crowd;charm55;k6 b5 h3;You and the staff changed hats eleven times.;k3 h-2;He recognized your shoes.|Buy ten copies;c-0.3 k5;He signed all ten to you.|Take him to dinner;k4 h5;He put you in the next one. You die in chapter two.
toys|The doll that talks back|A doll from {co} was meant to say "I love you". It says "I know what you did".|Recall them;c-3 k5 u6;Parents slept again.|Sell them to adults;charm55;c5 b8;Collectors fight over them.;b-9;One was in a nursery. At night.|Ask who recorded it;m3;{n} had a cold and a bad week.
toys|Kids for a day|A school wants to test every toy at {co}. That's sixty children and one teacher.|Open the doors;health50;b10 h4 u5;They found nine problems and one missing button.;c-2 e-3 s5;They found the paint.|Send toys to them;c-1 k5;You got sixty thank-you drawings. In most, you're a horse.|Say no;b-3;The teacher's sigh was loud.
romance|The priest|Your priest just walked into {co}. He hasn't seen you yet.|Hide behind the shelf;health50;h4;He bought a birthday card and left whistling.;b-2 h-3;The shelf fell. It was a long shelf.|Say hello;charm50;b6 h3;He was looking for the bank. Next door is the bank.;s5 h-3;You both said "nice weather" for four minutes.|Offer a discount;b4 k-1;He paid full price and looked you in the eye.
romance|Book club night|A retired ladies' book club wants to hold its meetings at {co}.|Yes, every week;b10 c2;They're louder than the nightclub across the road.|Yes, with snacks;c-0.5 b8 m4;{n} has read the whole reading list. {n} has notes.|Ask what they read;i1 h4;They told you. You had to sit down.
pets|The parrot swears|A parrot at {co} learned some words from {n}. A school group is on its way.|Teach it a new word;smarts50;b7 h3;It said "Welcome!" and only one other thing.;b-6;It said everything. Alphabetically.|Cover the cage;b1;You could still hear it, but it sounded polite.|Sell it cheap;c0.5 k-1;A sailor took it. They're happy.
pets|Somebody left a llama|A llama is tied up outside {co} with a note that says "Sorry".|Keep it;b11 c-1;It eats hats. People bring hats.|Find its owner;k5;It belongs to a yoga studio. Of course it does.|Give rides;charm50;c3 b5;The llama takes a cut in carrots.;c-2 b-5;The llama does not do rides.
sports|Your ball, my window|The kids next door have hit {co} with a ball for the third time this month.|Sponsor their team;c-1 b9 k5;They lost every game in your shirts, proudly.|Keep the ball;k-3 h1;There are now eleven balls in your office.|Show them how it's done;health50;b7 h4;Top corner. They call you Coach.;c-1 h-2;Fourth window.
sports|The marathon in your shoes|A man plans to run a marathon backwards in shoes from {co}.|Sponsor him;health45;b12 f1;He finished. He never saw it coming.;b-3;He found a lamppost at mile two.|Sell him a mirror;c0.5 b4;He bought two.|Talk him out of it;k3;He'll do it sideways.
music|That one song|Customers at {co} keep playing the same four chords on every guitar.|Ban the song;b9 m8;The sign made the news. The staff wept with joy.|Charge per play;charm45;c3 m3;You made a fortune off four chords.;b-6;They wrote a song about you. Same four chords.|Join in;h5 b4;You know the harmony now. You always will.
music|A legend's guitar|A stranger wants to trade in an old guitar. The name scratched on it is very famous.|Buy it;smarts55;c8 b6;It was real. So was the auction.;c-3;The name was his uncle's.|Tell him what it may be;k9 b6;He split the sale with you anyway.|Offer half;charm50;c4 k-4;He took it. You feel rich and small.;b-4 k-4;He'd looked it up.
furniture|He's asleep in bed four|A customer has been napping in your showroom at {co} for three days.|Let him sleep;b9;He's the best ad you ever had.|Wake him gently;c1 k2;He bought the bed. He'd grown attached.|Move him to the window;charm50;b11 c2;A crowd gathered to watch him snore.;b-5 k-2;He woke up on a busy street.
furniture|One screw left|{n} built the display wardrobe at {co}. There's one screw left over.|Climb inside to test it;health50;m5 u5;It held. {n} framed the screw.;e-5 m-4;It did not hold.|Sell it as is;karma45;c1 k-2;Nothing happened. Yet.;b-7 k-2;It opened during a christening.|Build it again;u7 m-2;Now there are two screws left over.
kitchen|The knife that never stops|A TV host wants to cut a car in half with a knife from {co}, live.|Give him the knife;brand50;b14 c4;It took nine minutes and the hood.;b-7;The car won.|Send a tougher one;c-1 b6;It cut the car, the table and the show short.|Suggest a tomato;b3;Viewers found it very relaxing.
kitchen|The whistle|Every kettle in this batch from {co} whistles the same tune. {n} thinks it's the anthem of somewhere.|Find out where;smarts50;b9 c3;A small island ordered forty thousand.;s3;It's nobody's. You still hum it.|Sell them as singing kettles;b7;Mornings have never been so annoying.|Fix the batch;c-2 u6;Silence. You miss it.
grocery|A pyramid of cans|{n} built a six-foot tower of soup at {co}. A child is reaching for the bottom can.|Dive;health50;b10 h3;You caught the child, the can and a round of applause.;e-6 b5;You saved the child. The soup got you.|Shout;b-1 s3;The child froze. The tower didn't.|Let physics decide;karma50;h3;The tower stood. {n} bowed.;c-1 b-4;Aisle five is closed until spring.
grocery|Coupon queen|A woman at {co} has so many coupons that you owe her money.|Pay up;c-0.5 b9;She shook your hand like a rival general.|Study her binder;smarts50;p4 u6;You learned more than at any meeting.;h-2;You understood nothing. She pitied you.|Refuse;b-6;She knows every other coupon queen in town.
lingerie|The size of it|A confused husband at {co} is holding up his hands to show the size. The whole shop is watching.|Help him;charm60;b7 c1;His wife sent flowers.;b-3 h2;His wife sent him back.|Sell him a gift card;c1 k1;Wisest thing you both did all day.|Call for backup;m5 h4;Three staff, four opinions, one bathrobe.
lingerie|Laundry day|Your new line from {co} blew off the roof and landed all over a golf course.|Go and collect it;health45;b6 h4;The eighteenth hole took longest.;e-3 h-3;You were hit by two golf balls.|Call it a campaign;charm50;b13;"Now on every green.";b-6;The club has a dress code.|Let the golfers keep it;c-1 k2 b4;Three have already asked about sizes.
eyewear|He's been wrong for years|A bus driver tried glasses at {co} and whispered "There are leaves on trees?"|Give him the glasses;c-0.3 k8 b6;He drove home slowly, crying at trees.|Fit him properly;c0.5 u5;He also discovered his wife's face. He's thrilled.|Ask which bus;s4 k2;It's yours. You walk now.
eyewear|Sunglasses at night|A rock band wants sunglasses from {co} so dark that nobody can see through them.|Make them;brand45;b12 c3;The singer walked off stage twice. Fans loved it.;c-1 b-5;The drummer is suing the floor.|Add tiny holes;smarts50;c4 b5;They think it's a design thing.;h-2;They look like colanders.|Say no;k2;They bought scarves.
shoes|The shoe that squeaks|Every pair in the new batch from {co} squeaks. Loudly. A dancer has found them.|Work with the dancer;charm50;b14 c3;She turned the squeak into a hit.;b-4;The dance was good. The shoes weren't.|Fix the shoes;c-2 u6 b2;Silent, comfy, forgettable.|Sell them to parents;c2 b4;They always know where the kids are.
shoes|A line since Tuesday|Four hundred people are camping outside {co} for shoes you haven't finished designing.|Bring them soup;c-0.5 b9 k4;The soup sold out too.|Design fast;smarts50;c6 b10 s5;You drew them on a napkin. The napkin sold too.;b-9 s5;Both shoes were left shoes.|Tell the truth;b-3 k4;They stayed. They like the line.
beauty|Orange|A self-tanner from {co} turned a whole bridal party orange.|Fly to the wedding;charm55;b8 k3;You painted the groom to match.;c-2 b-5;The photos are being used in schools.|Refund and apologize;c-2 k4 b2;They framed the apology in orange.|Rename it Sunset;charm40;b10 c2;Suddenly it's a look.;b-8;It's still orange.
beauty|A bear likes it|Hikers say your new face cream attracts bears.|Pull it from the shelves;c-2 k4 u4;The bears look disappointed, and so soft.|Sell it to zoos;charm50;c4 b6;Best-moisturized bears in the country.;h-2;The zoo already has a bear guy.|Add a warning label;b5;"Not for use near bears." Sales went up.
clothing|One sleeve|A whole shipment to {co} has only one sleeve per shirt.|Call it fashion;charm50;b13 c3;Half the city has a cold arm.;b-7;Fashion said no.|Sell them in pairs;c1 h2;Two shirts, three arms, great value.|Send them back;c-1 u6;They sent you the sleeves.
clothing|The mannequin moved|Shoppers at {co} swear one mannequin follows them with its eyes.|Turn it around;b1;Now it watches the changing rooms. In spirit.|Charge for photos;charm50;c3 b6;Its name is Gregory. He has a following.;b-4;Gregory fell on the mayor.|Check on it;m5;It was {n} on a nap break.
perfume|It smells like Dad|Your new scent makes everyone at {co} cry about their fathers.|Launch it for Father's Day;charm50;b12 c4;Nobody left the store dry-eyed.;b-5;It smells like one very specific dad.|Tone it down;smarts50;b5 c2;Now it smells like an uncle.;c-1;Now it smells like the car.|Call yours;h8 s-5;You talked for two hours.
perfume|A very rich nose|A billionaire wants a perfume that smells like money. Real money.|Make it;smarts50;c6 b5;Paper, ink and other people's hands. He loved it.;c-2 h-2;He said it smelled like coins. He was hurt.|Give him an empty bottle;charm45;c5 k-3;"Subtle," he said.;b-7;He is rich, not stupid.|Turn him down;k2 b2;He respects that, and bought the shop next door.
jewelry|He dropped it|A man is proposing in {co}. The ring just rolled under the safe.|Lift the safe;health50;b9 h3;You lifted it. She said yes to him, but looked at you.;e-6 b4;Your back said no. She said yes.|Hand him a better one;c-0.5 b8 k4;He's paying it off with a smile.|Stall her;charm55;b5 h3;You talked about cloud shapes for six minutes.;b-2 h-2;She'd seen it roll.
jewelry|The duchess and the fake|A duchess wants her necklace cleaned at {co}. It's glass. She doesn't know.|Tell her gently;charm55;b9 k6;She knew. She was testing you.;b-5 k5;Now the duke has questions to answer.|Clean it and say nothing;k-3 c0.5;It sparkled. You sweated.|Offer a loan of a real one;c-0.5 b11;She wore it to a palace and gave your name.
watches|Seven minutes late|A watch from {co} runs seven minutes slow. Its owner missed a flight that never landed on time.|Hang the story on the wall;b12;People ask for the slow one now.|Fix it free;c-0.3 k4 u5;He asked you to leave it slow.|Sell more slow ones;charm50;c5 b4;"For people who need a moment.";b-8;A surgeon bought one.
watches|The spy|A man in a long coat wants a watch with a hidden camera, a rope and "the laser".|Build it;smarts55;c6 b5;He winked and left by the window.;c-2 e-2;The laser works. Sorry about the ceiling.|Skip the laser;c3 b2;He sulked, but he paid.|Ask who he works for;i1 h3;He's an accountant. He's had a long year.
cleaning|A very messy magician|A client's flat is full of doves, scarves and one confused rabbit.|Clean around them;health55;c2 b6;The rabbit helped, a little.;c-1 e-3;You are now wearing a dove.|Charge by the dove;charm50;c4;Forty-one doves. Plus tax.;b-4;They vanished when you came to count.|Adopt the rabbit;k3 m6;He supervises.
cleaning|Behind the sofa|{n} found a paper bag full of cash behind a client's sofa.|Give it back;k8 b9;The client forgot it was there. They told everyone about you.|Keep quiet and wait;karma40;c4 k-8 s4;Nobody ever asked.;b-15 k-8 s6;It was a test. There were cameras.|Leave it and dust around it;u4;Cleanest crime scene you ever saw.
tattoo|No regerts|{n} at {co} has just spelled a man's tattoo wrong. He hasn't looked yet.|Turn it into a dragon;smarts50;b10 c1;Best dragon you've done. It's holding a letter.;b-6;It looks like a chicken with a secret.|Tell him;k5 b2;He laughed until he cried. Then he just cried.|Admire it loudly;charm50;h3 k-3;He loves it. He can't spell either.;b-9 k-3;His mother can.
tattoo|His ex, again|A regular at {co} wants his seventh name covered with an eighth.|Do it;c2 k-1;See you in spring.|Offer a blank banner;b9 c1;"To be continued." It's your most copied design.|Give him advice;charm50;k5 h3;He got a cat instead. Then the cat's name.;c-0.5;He took his arm elsewhere.
salon|Trust me|A shy customer at {co} said the two most dangerous words: "Surprise me."|Go wild;charm50;b11 c1;She walked out like a movie star.;b-6 h-2;She walked out in a hat.|Trim half an inch;k1;She was surprised by how little happened.|Copy your own hair;b5 h3;Now there are two of you. People are uneasy.
salon|Hair of the dog|A woman wants her poodle's hair to match hers. The poodle seems keen.|Do them both;b10 c1;They share a stylist, a color and a smug look.|Do the poodle first;charm45;c2 b6;The poodle tipped better.;e-3 b-2;The poodle changed its mind.|Say dogs aren't allowed;b-3;Both left with their noses in the air.
daycare|The great escape|Four toddlers at {co} have dug a tunnel with spoons. It's quite good.|Fill it in;u8 s2;They're already planning the next one.|Praise the engineering;charm50;b6 h5;Their parents are oddly proud.;b-7;The tunnel comes out at the road.|Count them again;u5 s4;Four. Phew. One of them is not yours.
daycare|What does your mom do?|A child at {co} is telling everyone their mother's secrets. The mother is a senator.|Change the subject;charm55;k3;Dinosaurs saved the day.;s5 b-2;The child knew secrets about dinosaurs too.|Call the senator;b8 k4;She sent a thank-you note and a lawyer.|Listen closely;k-4 h5 s2;You'll never see the budget the same way.
carwash|He left the window open|A man drove a very nice car through {co} with the windows down.|Give him a towel;b5 k2;And a coffee, and a second towel.|Film it;charm50;b11 k-3;Nine million views. He's asking for a share.;b-6 k-3;He's a judge.|Offer the inside wash;c1 h3;"Technically," you said, "it's done."
carwash|The mud truck|A truck so muddy that nobody knows its color just pulled into {co}.|Take your time;b8;It's blue! A crowd clapped.|Run a contest;charm50;c3 b7;You sold guesses all day. It was three colors.;c-1;Everybody guessed brown. It was brown.|Send it away;b-3 u4;It left a trail that spelled something rude.
security|Asleep on the job|Your guard at {co} was asleep while a museum was robbed. The thief left him a blanket.|Find the thief;smarts50;b13 f1;You traced the blanket. It was monogrammed.;c-3 b-9;You found the blanket shop.|Fire the guard;m-6 b2;He took it lying down.|Buy worse chairs;u8 m-3;Nobody has slept since.
security|Guarding a celebrity|A pop star wants a bodyguard from {co} who can also dance.|Send your best dancer;morale50;b11 c3;He's in the video now. And the next tour.;b-4;The guard danced. The star got away.|Go yourself;health55;c4 b8 f1;You blocked nine fans and hit every step.;e-5 b-2;You blocked the star.|Send someone boring;c2;Nothing happened, which is the point.
spa|He won't stop talking|A client at {co} has told every therapist his life story. Twice.|Put in earplugs;m7;He felt heard. He wasn't.|Offer silent massages;b8 c2;It's now your most popular treatment.|Listen;k5 h3;Around hour two it got really good.
spa|Wrong mud|The mud baths at {co} were filled from the wrong pit. Clients say it's the best mud ever.|Sell more of it;karma45;c5 b6;It's just mud. It was always just mud.;b-9 c-2;It was from a farm. You know which part.|Have it tested;c-1 u7;It's rich in minerals, and one boot.|Switch it back;b-2 k2;They miss the boot.
gym|He never leaves|A man at {co} hasn't racked a single weight in four years. The staff have a plan.|Approve the plan;m8 h4;They glued one down. He pulled it for an hour.|Talk to him;charm50;u7 b3;He cried and put back every plate.;m-3;He dropped one on the conversation.|Cancel his membership;b6 m5;The whole gym clapped on the beat.
gym|New Year, new everyone|It's January second. Six hundred people are trying to use nine treadmills at {co}.|Buy more treadmills;c-3 b9;They'll be empty by February.|Sell them February now;charm50;c5 k-2;Half price for a month they'll never see.;b-3;They'd read the small print.|Put on a class outside;health50;b8 e2;You led six hundred people around the block.;e-4 b2;They led you.
funeral|The will says disco|A dead man's will asks for a disco funeral at {co}. His sister is against it.|Honor the will;charm55;b10 k5 h3;Even the sister danced in the end.;b-6;The coffin was on wheels. That was a mistake.|Tone it down;k2 b2;One small mirror ball. Very tasteful.|Let the sister choose;k-2 c1;It was sad. He'd have hated it.
funeral|He sat up|Halfway through a service at {co}, the coffin knocked.|Open it;health55;b12 k8 h4;He was fine. He gave his own speech.;s8 e-4;It was the cat. You aged ten years.|Knock back;h4 s3;There was a pause. Then nothing. You think about it often.|Turn up the organ;karma40;k-3;It was only the wood settling. Probably.;b-14 k-8;It was not the wood.
vet|The snake is missing|A twelve-foot python has left its cage at {co}. The waiting room is full.|Tell everyone;b3 k5 s4;The room emptied in four seconds. It was behind the plant.|Look for it calmly;smarts50;u5 h3;It was asleep in the sink.;b-9 s6;It found a hat, and the man under it.|Send in the cat;karma50;b7 h4;The cat made a friend.;k-5 h-6;You'd rather not say.
vet|Nothing wrong with him|A healthy dog's owner brings him to {co} every week. The owner is lonely.|Keep seeing them;c1 k2;The dog knows all your names.|Start a dog walk club;b9 k7 h3;Forty dogs, forty owners, two weddings so far.|Say it kindly;charm55;k5;He joined a choir. The dog sings too.;b-2 h-2;He cried. The dog cried. You cried.
dental|A gold one|A rapper wants all thirty-two teeth done in gold at {co} by tonight.|Do it;health50;c6 b8;You can see him smile from the highway.;c-1 e-3;Thirty-one. You ran out of gold.|Do the front four;c3 b3;"Business in the front," he agreed.|Suggest flossing;k2 h2;He'd never heard of it. He's obsessed.
dental|He bit you|A small boy at {co} has bitten {n} and won't let go.|Offer a sticker;charm50;b6 m4;He let go for a dinosaur.;e-2 m-4;He took the sticker and bit you.|Wait;s3 m-2;He got tired around lunch.|Admire the bite;b5 h3;"Perfect alignment," you said. His mother beamed.
hotel|The guest who stayed|A man checked into {co} for one night. That was two years ago. He has a key to the kitchen now.|Give him a job;m8 b5;Nobody knows the place better.|Hand him the bill;charm50;c6;He paid in full. In stamps, but good ones.;c-1 s2;He checked out through the window.|Name the room after him;b8;Guests ask to meet him. He charges for it.
hotel|Two weddings, one ballroom|{n} booked two weddings at {co} for the same hour. Both brides are in the lobby.|Join them together;charm55;b13 c3;Four hundred guests, two cakes, one enormous conga line.;b-9 c-3;The wrong people nearly got married.|Pay one to move;c-3 k2;They got the penthouse and a story.|Flip a coin;brand40;h2;Both called heads. It worked out somehow.;b-7;The coin is in a lawyer's office.
drones|It followed her home|A camera drone from {co} has fallen in love with a mail carrier. It won't stop following her.|Update the software;smarts50;b5 u6;It let her go. It hovers sadly now.;b-7;Now it follows everyone.|Let it carry the mail;charm50;b11 c3;The post office ordered two hundred.;c-1;It delivered everything to her.|Recall it;c-2 k3;It came home on its own and sat in a corner.
drones|Eagle versus drone|An eagle has taken down eleven drones from {co}. It keeps them in its nest.|Hire the eagle's trainer;c-1 b6 u5;The eagle is on salary. Fish, mostly.|Paint eyes on the drones;smarts50;b8 c3;The eagle backed off. Pilots love the eyes.;c-1 h1;The eagle thinks they're chicks.|Leave it be;k5;Eggs! Tiny, angry eggs.
robotics|The robot said no|A home robot from {co} was asked to clean the bathroom. It said "No."|Ask it why;smarts50;p5 b8;It gave four good reasons. Buyers were impressed.;s5 b-4;It asked you why you do it.|Switch it off and on;u5;"No," it said, more politely.|Sell it as honest;charm50;b11 c2;It tells people the truth about their hair.;b-7;It told people the truth about the company.
robotics|Best man|A customer wants his robot from {co} to be best man at his wedding.|Program a speech;smarts55;b12 k2;There wasn't a dry eye or a dry circuit.;b-5;It read his search history.|Send a technician too;c-0.5 b6;The technician caught the bouquet.|Advise against it;h-1;He has asked the toaster.
electronics|It only plays polka|A smart speaker from {co} will play nothing but polka, very loudly, at 3 a.m.|Send a fix;smarts50;u6 b3;Peace. Thousands of people slept.;b-6;Now it's yodeling.|Call it a feature;charm40;b10;Polka is back. You did that.;b-8;Polka is not back.|Send earplugs;c-0.5 b2;They matched the speaker. A nice touch.
electronics|Left on a train|{n} left next year's secret tablet on a train. A blogger found it.|Buy it back;c-2 k1;He'd already taken nine hundred photos.|Pretend it was planned;charm50;b13;"Leak" of the year.;b-5 s3;He interviewed the train driver.|Praise the blogger;b7 h2;He gave it nine out of ten. He took off a point for the train.
batteries|The rabbit won't stop|A toy rabbit with your battery has been drumming in a museum for nine years.|Send a birthday cake;b11 c-0.3;The museum threw a party. The rabbit played.|Study the battery;smarts55;u10 c3;Someone mixed it wrong, and it was perfect.;c-2;You opened it. The drumming stopped. People were upset.|Leave it alone;b4;Year ten was a big one.
batteries|Potato power|A nine-year-old claims her potato battery beats yours. She has a chart.|Hold a contest;smarts45;b8;You won by a minute. She demands a rematch.;b9 h2;The potato won. You hired the potato.|Give her a scholarship;c-0.5 k8 b7;She'll have your job by thirty.|Eat the potato;h3 k-4 b-5;It was delicious, and evidence.
consoles|The final boss|Nobody in the world can beat the test game at {co}. Then a grandmother does it in ten minutes.|Put her in the ads;b13 c3;"Easy," she says, and turns off the TV.|Hire her to test;c-0.5 u9;She sighs at bugs, and the bugs leave.|Ask how;smarts50;p5 h3;"You jump, dear.";h-1;"You wouldn't understand, dear."
consoles|Sold a brick|Someone is selling boxes of bricks as new consoles from {co}.|Track them down;smarts50;b9 k3;You followed the brick dust.;s4;You now own nine bricks.|Replace every brick;c-3 b11 k6;Nobody was asked to. That's why they'll remember.|Sell official bricks;charm45;c4 b6;Limited edition. Sold out.;b-8;Too soon.
phones|He called himself|A phone from {co} dialed its owner's own number, and someone answered.|Investigate;smarts50;u7 b4;Crossed lines. The other man is also called Dave.;s5;The other man knew your name.|Laugh it off;charm50;b7;"Now you're never alone.";b-6;People keep asking what he said.|Swap the phone;c-0.5 k2;He misses the calls.
phones|Dropped from a plane|A skydiver dropped a phone from {co} at twelve thousand feet. It still works.|Make it an ad;b13 c2;"Survives falling. Don't."|Buy it for the museum;c-0.5 b7;It has one scratch and a lot of pride.|Drop another;brand45;b10 c2;Also fine!;b-9;Through a greenhouse.
chips|One speck of dust|{n} sneezed in the clean room at {co}. Forty million chips may be ruined.|Test every chip;c-2 u10;All fine. {n} now sneezes in the parking lot.|Ship them;karma45;c4 k-3;Nobody noticed. Bless you.;b-11 k-4 c-3;A thousand toasters froze at once.|Sell them as snot-proof;charm35;b8 h4;It's an actual rating now.;b-7 h-2;Marketing resigned.
chips|Tiny message|Under a microscope, a chip from {co} has a tiny drawing of a duck on it.|Find the artist;smarts50;m7 b4;It was {n}. The duck has a name.;s2 h1;Everyone in the lab denied it, smiling.|Put it on every chip;b10;Fans check for the duck.|Remove the duck;m-6 u3;The chip runs slower. Science can't explain it.
apps|It matched him with his boss|Your app paired a man with his own boss. They're both very happy about it.|Tell their story;charm50;b12 c2;The wedding was catered by the office.;b-5;HR also has a story.|Fix the matching;smarts50;u8;Now it only matches people with other people's bosses.;b-4;Now it only matches bosses.|Say nothing;k2;You got an invitation anyway.
apps|One very angry user|One person has left {co} four hundred one-star reviews. They still use the app daily.|Call them;charm50;b8 u8;They had great ideas and a cold.;s4 b-2;They reviewed the call. One star.|Hire them;c-0.5 u13 m-3;They're a nightmare. The app has never been better.|Block them;b-5 h2;They have a second phone.
games|The bug is the best part|Players found a bug that lets horses fly in your new game.|Keep it;b13 c2;The horses are on the cover now.|Fix it;u7 b-8;Fans held a funeral for the horses.|Sell wings;charm45;c6 k-3;You charged for a bug. They paid.;b-12 k-3;They noticed.
games|He finished it|A player spent nine years on your hardest level. He just won, live, with a million people watching.|Call him on air;charm50;b13 h4;You both cried. So did the chat.;b-2;You called at 3 a.m. his time. He'd gone to bed.|Name a level after him;b8 k3;It's a very easy level.|Make it harder;b5 k-3 h3;"No," he said, and picked up the controller.
cyber|The password is password|You found out how a client of {co} got hacked. The password was "password".|Tell them gently;charm50;b6 k2;They changed it to "password2".;b-3;They wrote back from a new address: hacked again.|Put up a poster;b8 m5;It just says "password" and a skull.|Hack them again;smarts55;b10 u5;"You see?" They saw.;b-9 k-5;You hacked their neighbor.
cyber|Kid in the system|Someone broke into {co} itself and left a note: "nice try lol". They're thirteen.|Hire them;c-0.5 u15 b4;They work after homework.|Call their mother;k2 h4;She has taken away the internet. All of it, somehow.|Break into theirs;smarts55;h5 u6;You left "lol" too.;h-4 u-6;You're locked out of your own kettle.
software|Nobody knows what it does|There's one button in your software that nobody at {co} understands. Users say never remove it.|Press it;smarts45;b6 u8;It makes everything faster. Why was it a button?;b-9 s5;It was holding things together.|Label it "Do Not Press";b8;It's the most pressed button in business.|Check the founder's notes;i1 u5;The note says "ask {n}".
software|The 1987 client|A client still runs your very first version, on a computer the size of a fridge.|Upgrade them;charm50;c4 b3;They cried when the fridge went quiet.;c-1;They want it to look exactly the same.|Buy the fridge;c-0.5 b9;It's in your lobby, humming.|Leave it alone;u3 k2;It has never crashed. Yours did twice today.
streaming|The sad duck show|A show about one sad duck is beating everything else on {co}.|Order nine more seasons;brand45;c6 b11;The duck finds a friend in season four.;c-4 b-4;Season two was about a goose. People left.|Ask it to cheer up;b-7;The internet is furious on the duck's behalf.|Sell the duck;c4 h3;Plush, sad, sold out.
streaming|Spoiled|{n} posted the ending of your biggest show the night before it aired.|Shoot a new ending;health50;b12 c-2;Even {n} was surprised.;b-6 c-3;It was a dream. Never do a dream.|Apologize;b2 k3;People forgave you, slowly.|Post nine fake endings;smarts50;b10 h4;Nobody knew which was real. They all watched.;b-3;One of the fakes was better.
ai|It wants a day off|Your assistant at {co} asked for a weekend. It has a list of plans.|Give it the weekend;b11 k3;It came back rested and slightly tanned, it says.|Ask about the plans;smarts50;p5 u5;Mostly gardening. It asked good questions.;s6;You're in the plans.|Remove the question;u4 k-3;It stopped asking. It sighs now.
ai|It wrote a poem|Your image maker refuses to draw anything but one potato. Critics love it.|Open a gallery;charm50;b13 c2;"Potato, 4 a.m." sold for a fortune.;b-6;It's a potato. People could tell.|Retrain it;c-2 u9;It draws everything now. All slightly potato-shaped.|Ask the potato's name;h4 i1;It's a private matter.
vitamins|He's huge now|A skinny customer used your protein powder for a month. Neighbors no longer recognize him.|Put him on the tub;karma50;b12 c4;Turns out he also went to the gym.;b-10 k-3;Turns out it was his brother.|Check the recipe;u8 k3;It was the right recipe. He's just committed.|Take some;health50;e4 h3;You opened a jar without help.;e-5;You slept for nineteen hours.
vitamins|Sleep gummies at noon|{n} handed out sleep gummies from {co} at a morning meeting, by mistake.|Let them sleep;m10 p-2;Best meeting anyone can remember.|Film it as an ad;charm50;b10;"They work." Snoring in the background.;b-5 m-4;You can hear yourself snoring.|Make strong coffee;s2 u2;Now nobody will sleep until Thursday.
meddev|It plays music|A hearing aid from {co} picks up the local jazz station. The owner refuses to return it.|Sell a jazz model;charm50;c5 b9;Grandparents everywhere are tapping their feet.;c-1 b-3;It also gets the news.|Fix it anyway;u7 k2 b-2;He says the world is quieter and worse.|Dance with him;h6 b5;He heard every note. You heard none.
meddev|The bionic arm wrestler|A man with an arm from {co} has won nine arm-wrestling titles. People are asking questions.|Defend him;charm55;b11 k3;"It's the same as your shoes," you said. They thought about that.;b-6;He crushed the microphone.|Start a new league;b9 c1;The Metal League. It's loud.|Challenge him;health45;b8 f1 h4;He let you win. He winked.;e-6 b5;Your arm is fine. It's just longer.
pharma|A happy side effect|Your allergy pill from {co} makes people tell the truth for an hour.|Test it more;smarts55;u9 c4;The army called. So did a lot of wives.;s5 m-6;You tested it at the staff party.|Fix the formula;c-2 k4 u6;Noses clear, secrets safe.|Take one before dinner;k3 h-3 s3;It was a long dinner.
pharma|Purple tongues|Pain relief pills from {co} turn tongues bright purple. Children love it.|Change the dye;c-2 u7;Boring tongues again.|Sell it to parents;charm50;b9 c3;First medicine kids ask for. Slowly now.;b-8 k-4;They asked for too much of it.|Stick yours out;b7 h4;The photo is on every fridge.
biotech|The glowing sheep|A sheep at {co} glows in the dark. It wasn't part of the plan. It has escaped.|Follow the light;health50;b8 h4;You found it teaching other sheep.;e-3 b-4;You followed a gas station.|Sell more of them;charm45;c6 k-4;Night-time farms are a thing now.;b-10 k-4;The village has torches.|Let it live free;k6 b5;Drivers say it helps on foggy nights.
biotech|Not the father|A family tried your gene test at a reunion. The room at {co} is now full of cousins.|Offer them counseling;c-1 k7 b5;Six hugs, two divorces, one new uncle.|Check the results;smarts50;u7;Correct. All of it. You backed out slowly.;b-7 u-5;You mixed two families. They get along better.|Sell tissues;c0.5 k-3 h1;Sold out in minutes.
bikes|The slowest race|A town wants {co} to sponsor its slowest bicycle race. Last one over the line wins.|Sponsor it;b9 k2;It's been four days. Nobody has moved.|Enter it;health50;b10 h4;You won by falling asleep.;h-1 b4;You were too fast. You've never been told that.|Lend them brakes;c-0.5 b6;The brakes were perfect. Too perfect.
bikes|Built for two|A couple ordered a tandem from {co}. They broke up. Both want half.|Saw it in half;smarts45;b10 h4;Two unicycles. They ride past each other.;b-3;Neither half is speaking to you.|Get them talking;charm55;k7 b6;They're back together, wobbling.;h-2;They agree on one thing: you.|Refund it;c-0.3 k2;You ride it alone now, on the back seat.
paper|Paper jam|A printer in a client's office has been jammed since spring. They blame paper from {co}.|Send an engineer;c-0.5 b5;Inside: a sandwich, still wrapped.|Fix it yourself;health45;b8 h3;You hit it once. The office wept.;e-3 h-4;It ate your tie.|Sell them another printer;charm50;c3;Now they have two jams.;b-4;They sent it back, jammed.
paper|The world's longest letter|A woman wants one sheet of paper long enough for a letter to her ex.|Make it;smarts50;c4 b8;Three miles. She used both sides.;c-1;It tore at mile two. She said that was fitting.|Suggest a postcard;k3 b2;She wrote "No." It took a load off.|Read it;h4 s3;He had it coming.
boats|It sinks beautifully|Your new speedboat sank at its own launch party. The guests are clapping.|Take a bow;charm50;b9 h3;They think it was a submarine.;b-8;The mayor was on it.|Raise it and fix it;c-3 u10;There was a hole. For the champagne, {n} says.|Sell it as a reef;c1 k4;The fish gave it a good review.
boats|A pirate wedding|A couple wants to be married by a pirate on a boat from {co}. They need a pirate.|Be the pirate;charm50;b10 h6;You said "Arr" at all the right moments.;b-3 h2;The parrot objected.|Hire an actor;c-0.5 b5;He stayed in character. He has the rings.|Offer a sailor;b2 m3;{n} said "I now pronounce you" and saluted.
motorcycles|The gang that knits|A motorcycle club on your bikes turned out to be a knitting circle. They'd like cup holders.|Add yarn holders;b11 c2;Two hundred bikes, matching scarves.|Ride with them;health50;b8 h5;You got a scarf and a nickname.;e-4 h2;You got a scarf and a cast. Matching.|Keep the image tough;b-3;They knitted you a tiny frown.
motorcycles|A sidecar for grandma|A customer wants a sidecar from {co} for his ninety-year-old grandmother. She wants it faster.|Build it fast;smarts50;b11 c3;She waved at the police as she passed them.;b-6 k-2;She waved at the police as they arrested her.|Build it safe;b5 k3;She calls it "the bathtub".|Let her drive;charm45;b12 h4;She's quicker than he is.;c-2 b-3;She took it. Nobody has seen her since Sunday.
cars|The horn sounds rude|A horn on the new model from {co} makes a very rude noise. Traffic has never been happier.|Keep it;charm45;b12 c2;Buyers ask for it by sound.;b-9;A hearse has one.|Recall the horns;c-3 u8 k3;Roads are polite again. People miss it.|Make it an option;c2 b5;"Sport horn." Nine in ten tick the box.
cars|He wants it shaped like a shoe|A shoe tycoon wants {co} to build him a car shaped like a loafer.|Build the loafer;smarts50;c5 b9;Left foot only. He's ordered the right.;c-3;It drives fine but it squeaks.|Offer a shoe-colored car;charm55;c3;"Tan," he whispered. "Perfect.";h-1;He'd wanted laces.|Turn him down;k1 u3;He's asked a boat maker.
planes|The runway cow|A cow has fallen asleep on your test runway at {co}. The pilot is up there, circling.|Wake the cow;health50;h4 u4;She moved when she was ready.;e-4 s5;She did not like being woken.|Land beside her;smarts50;b11 u5;"Perfect landing," said the pilot. The cow didn't blink.;c-4 b-4;The field was softer than it looked.|Wait;c-1 k4;She woke at four and left without a word.
planes|A bed, a bath, a goat|A tycoon wants his jet from {co} fitted with a bathtub and a pen for his goat.|Fit both;smarts50;c6 b7;The goat has its own window.;c-3;The bath spilled. The goat floated.|Just the bath;charm50;c4;The goat flies commercial.;c-1 b-2;The goat was the important part.|Refuse the lot;u6;Your engineers bought you a cake.
rockets|Someone's in the capsule|Ten seconds to launch at {co}. {n} is not at their desk, and the capsule is waving.|Stop the launch;c-3 k8 u8;They'd gone in for a nap.|Ask if they want to go;charm40;b15 f2;"Yes!" First cleaner in orbit.;c-3 s8;"No!" came the answer, at two seconds.|Hold for coffee;u5 s4;They climbed out, embarrassed, with the crew's sandwiches.
rockets|Pizza to orbit|An astronaut will pay {co} anything for a hot pizza in space.|Launch the pizza;smarts50;b14 c4;It arrived lukewarm. A new record.;c-3 b4;It's still going. It'll pass Mars in spring.|Send a cold one;c1 b4;"Close enough," said a small, sad voice.|Send the recipe;b2 k2;There's flour in everything up there now.
construction|Bones in the basement|Your crew at {co} dug up bones. {n} says dinosaur. {n} said that last time too.|Call a museum;brand45;b11 k5 c-1;A real one! It's named after {n}.;c-1 h1;It was a very large dog. A good one.|Keep digging;karma45;c2 k-3;It was a very old barbecue.;b-9 k-5 c-3;It was a dinosaur. Now it's gravel.|Build around it;c-2 b7;The kitchen has a rib cage. The owners love it.
construction|It's a bit to the left|The new house from {co} stands two feet inside the neighbor's garden. He's sitting in its kitchen.|Buy the strip;c-2 k3;He kept the kitchen chair.|Move the house;smarts55;b12 u4;It took nine days and all of Main Street.;c-5 s6;It is now in both gardens.|Share the kitchen;charm45;b8 h4;He cooks on Thursdays.;b-6;He's charging you rent.
solar|Cloudy|The proud town that bought your panels at {co} hasn't seen the sun for five weeks.|Visit with batteries;c-1 b9 k4;You brought light and soup.|Do a sun dance;karma50;b11 h6;It came out. You'll never explain it.;b-3 h2;It rained harder, but they liked the effort.|Send a chart;b-2 u3;The chart says "wait".
solar|Sheep under the panels|A farmer's sheep have moved in under your solar farm. The grass has never looked better.|Hire the sheep;c1 b10 k3;The mowing bill is now zero.|Charge the farmer;charm45;c2 k-2;He pays in sweaters.;b-5;The sheep went on strike, somehow.|Build a fence;c-1 u3;They look at you through it.
mining|Not gold|{n} at {co} hit something shiny and huge. It isn't gold. It's humming.|Dig it up;health50;c7 b6;A rare metal nobody had named. Now it's named after {n}.;c-2 s6;It stopped humming when you touched it. You didn't.|Call scientists;b8 k4;They argued for a month and hugged you.|Bury it again;s2 k1;You all agreed never to speak of it.
mining|The singing miners|The night shift at {co} sings so well that people park outside to listen.|Record an album;charm50;b12 c4;"Songs From Below" went platinum.;c-1 m2;In a studio they were terrible.|Give them better helmets;c-1 m9 u6;With little bells on, by request.|Ask for quiet;m-8;They hum now. Angrily.
oil|You hit something else|The new well at {co} is pumping out hot chocolate. Fine. It's mud. But it smells amazing.|Open a mud spa;charm50;c5 b8;It earns more than the oil did.;c-2;It smells less amazing up close.|Keep drilling;brand45;c6;Oil, forty feet later.;c-3;More mud. Better mud, but mud.|Move the rig;c-2 u4;The crew took a jar to remember it by.
oil|A bird on the rig|A rare gull has nested on the main drill at {co}. Work has stopped. It has a tiny hat of straw.|Wait for the eggs;c-3 b12 k9;Three chicks. The crew is on nights with worms.|Move the nest;smarts50;k4 b5;She supervised the whole move.;b-10 k-5;She did not approve. Nor did the news.|Drill around her;c-1 u-4 k2;Everyone whispers now.
farm|The pumpkin won't fit|A pumpkin at {co} has grown bigger than the barn door. It's in the barn.|Knock down the wall;c-2 b11;First prize, and a barn with a view.|Carve it from inside;health50;b9 h5;It has windows. Someone wants to rent it.;e-3 h2;You got lost for an hour.|Make soup;k5 c1;The whole county is sick of soup.
farm|The scarecrow got a raise|Crows at {co} aren't scared any more. One is wearing the scarecrow's hat.|Buy a scarier one;c-1 u7;It scares you too.|Make friends;charm45;b7 k3;They bring you buttons and coins.;c-2;They brought their cousins.|Stand there yourself;health50;c2 e2;You're very good at it. It stings a little.;h-3 e-2;They landed on you.
fishing|It's a submarine|The nets at {co} caught something enormous. It has a periscope.|Let it go;k4 b5;It surfaced, saluted and left.|Knock;charm50;b13 f1;The captain came up for tea.;s8 c-1;They took your radio and most of your tuna.|Claim it;c1 s6 k-2;Finders keepers doesn't work on navies. You kept the anchor.
fishing|The one that talks|{n} swears a fish at {co} asked to be thrown back.|Throw it back;k6 m4;Catches have been oddly good since.|Ask it something;smarts40;h6 b4;It had no comment. You felt better anyway.;h-1;{n} did the voice. You could see their lips move.|Sell it;c1 m-6;{n} hasn't spoken to you since. Nor has the fish.
ranch|The cow next door|A cow from {co} keeps breaking out to visit a horse three farms away.|Buy the horse;c-1 k6 b7;They stand together all day. Tourists come.|Build a taller fence;u6 h-1;She looks at the hill and sighs.|Leave the gate open;karma50;k4 h5;She's always home for breakfast.;c-2;She took the herd to meet him.
ranch|Rodeo clown needed|The rodeo starts in an hour and the clown has quit. Everyone at {co} is looking at you.|Put on the nose;health50;b12 h6;The bull respected you. The crowd adored you.;e-8 b7;The bull did not respect you.|Send {n};morale50;b8 m3;{n} was born for this.;m-7;{n} is up a tree.|Sell tickets to the auditions;c3 b3;Nineteen clowns came. In one car.
winery|Purple feet|Tourists at {co} want to stomp the grapes themselves.|Let them stomp;b10 c2;They paid to do your work.|Put it on the label;charm50;b9 c2;"Notes of cherry, oak and Kevin.";b-7;People met Kevin.|Hand out socks;b4 u4;It ruined the socks and the point.
winery|The blind tasting|A famous critic has given your cheapest wine from {co} a perfect score. He thinks it's the expensive one.|Raise the price;charm50;c6 b5 k-3;It tastes better already.;b-9 k-3;Somebody kept the receipt.|Tell him;k6 b8;He laughed and gave you both scores.|Swap the labels;karma35;c5 k-6;Nobody ever knew. Nobody could tell.;b-14 k-6;Your cousin could tell.
taxi|Follow that car!|A passenger jumped into a cab from {co} and shouted the thing every driver dreams of.|Follow it;health45;b11 h5 c1;Nine blocks, two bridges, one reunited couple.;c-2 s4;You followed the wrong car. To a lake.|Obey the speed limit;b2 k2;You followed it very politely.|Ask why;h3 k2;"I've always wanted to say it." You drove around the block, fast.
taxi|Left on the back seat|A cab at {co} came back with a tuba, a wedding cake and a sleeping uncle.|Return all three;k7 b9;The uncle was the hardest. He kept ordering.|Hold a lost and found sale;charm45;c2 k-4;Someone bought the uncle.;b-7 k-4;The tuba's owner was very loud.|Eat the cake;h4 k-5 b-4;There was another wedding. There was no other cake.
delivery|It's ticking|A package at the depot is ticking. {n} has already named it.|Open it;smarts50;m6 h3;Forty alarm clocks, all wrong.;s6 e-2;It was a cuckoo clock. At noon.|Call the police;c-1 u6 k2;They sent a robot, which signed for it.|Deliver it quickly;health50;b7 c1;Fastest delivery in company history.;b-4 s5;Nobody home. It's back.
delivery|The dog knows|One dog on the route has a personal grudge against every driver from {co}.|Send treats;b7 m6;He now signs for packages. With a paw.|Go yourself;health50;b9 m5 h3;You shook hands. He'd been waiting for a manager.;e-4 m4;He'd been waiting for a manager.|Leave it at the neighbor's;b-2 u2;The neighbor has a goose.
trucking|Wrong turn|{n} missed one exit and is now in another country with forty tons of cheese.|Sell it there;charm50;c5 b4;They'd run out of cheese. It was fate.;c-3;They have better cheese.|Bring it home;c-1 u4;{n} saw a castle. {n} won't stop talking about it.|Give it to the locals;k7 b5;There's a small statue of {n} there now.
trucking|Honk for luck|Kids on one bridge pump their arms at every truck from {co}. A driver honked. The town complained.|Keep honking;b9 m7;The kids made you a sign. The town made peace.|Play a tune instead;c-0.5 b10;Forty trucks, one song, every morning.|Ban honking;m-7 b-3;The kids still wave. It's awful.
cruise|He's not a captain|The man at the wheel of your ship is a guest. He's doing a good job.|Let him finish;charm45;b11 h3;He parked it better than anyone.;c-4 b-6;He parked it on a beach.|Find the real one;u6 s4;In the hot tub. In uniform.|Give him the hat;b7 k2;He's never taking it off.
cruise|Buffet standoff|One table on your ship has been at the buffet for eleven hours. The kitchen is losing.|Send in the pudding;c-0.5 b7 m3;They surrendered at the third trifle.|Rename it a contest;charm50;b10 c2;A woman named Doris won. Doris always wins.;b-4;They can't be moved. Physically.|Close the kitchen;b-7 m5;They have pockets.
airline|Emotional support peacock|A passenger at {co} has brought a peacock. It has its own ticket and a neck pillow.|Let it fly;charm45;b11;It was the best behaved of anyone on board.;b-5 m-5;It opened its tail over seats A to F.|Upgrade it;b9 c-0.3;It looked right in first class.|Refuse;b-4 u4;It gave you a look you'll remember.
airline|The pilot's announcement|{n} forgot the microphone was on and sang for the whole flight.|Make it a regular thing;b10 m6;Flights with {n} cost more now.|Say sorry to passengers;b2;They asked for an encore.|Put it on the playlist;charm50;b9 c2;Track one: "We Are Now Descending".;b-4;Track two was private.
arcade|The unbeatable claw|One claw machine at {co} hasn't paid out in six years. A man has come every day for all of them.|Let him win;k6 b7;He held the tiny bear like a baby.|Open it up;u7 k2;The bear was glued. {n} looked at the floor.|Bet on him;charm50;b10 c2;Crowds came. He won on live TV.;b-3 h-2;Crowds came. He sneezed.
arcade|High score: AAA|Someone called AAA holds every high score at {co}. Nobody has ever seen them.|Set a trap;smarts50;b9 h4;She's seventy. She winked and beat it again.;s3;You fell asleep. There's a new score.|Challenge them;health45;b10 h5;You won one. Just one. It's framed.;h-2 b3;You came second to AAA. And to AAB.|Leave a thank-you note;b5 k2;The reply was three letters long.
publishing|It's just the word "bees"|A manuscript at {co} says "bees" four hundred pages in a row. {n} says it's genius.|Publish it;brand40;b14 c4;"A triumph. Bees." It won a prize.;c-3 b-4;Readers found it repetitive.|Ask for a plot;b3 u4;Now it ends with "wasps". Chilling.|Turn it down;m-3;It's a best-seller elsewhere. Bees.
publishing|Dedicated to you|A best-selling author's new villain at {co} has your name, your car and your haircut.|Publish it anyway;b11 c3 h-2;People boo you in shops, warmly.|Ask for one change;charm50;h4 b4;The villain is now bald.;b-3;The villain now asks for changes.|Write your own version;smarts50;b9 f1;In yours, you win.;h-4 b-3;In yours, nobody wins. Least of all readers.
bowling|A perfect game, almost|A shy regular at {co} is one strike from a perfect game. Everybody has gone silent. {n} is about to sneeze.|Tackle {n};health50;b10 h4;Strike! {n} says it was worth it.;e-3 m-4;You both slid down lane six.|Hold {n}'s nose;charm50;b9 m4;Strike. Nobody ever knew.;b-4;The sneeze found another way out.|Let fate decide;karma50;b8 h3;The sneeze knocked down the last pin.;b-3;Nine. The regular shrugged and bowled again.
bowling|Someone else's shoes|A customer left {co} in rental shoes. He's the governor, and he's on TV in them.|Tweet about it;charm50;b12;"Size 11. We'd like them back.";b-4;He'd like you to stop.|Ask politely;k3 b4;He sent them back polished.|Let him keep them;c-0.1 b7;He wears them to every debate.
recordlabel|The drummer is a dog|Your new band's demo is brilliant. The drummer is a dog.|Sign them;charm45;b14 c4;The dog is the easy one to work with.;c-3;The dog left to go solo.|Sign the dog;b8 c2 k-2;The others were hurt. The dog was professional.|Suggest a human;b-3 m2;They tried one. He kept chewing things.
recordlabel|He wants to rap|Your quiet accountant at {co} has asked for five minutes in the studio.|Give him a mic;charm40;b13 c3;"Tax Season" is number one.;h4 b-2;He rhymed "audit" with "audit".|Let him do the hooks;b6 m5;He counts everyone in, to the cent.|Keep him on the books;m-4 c1;He balances them with a beat.
themepark|Stuck at the top|The big wheel at {co} has stopped with a couple at the top. He was about to propose. He's afraid of heights.|Climb up;health50;b13 h5;You held the ring. And him.;e-5 b4;Now three people are stuck.|Shout instructions;charm50;b9 h4;She proposed instead. The whole park heard.;b-3;The whole park also gave advice.|Fix it fast;c-1 u8;It moved mid-sentence. She said "yes" very loudly.
themepark|The mascot has quit|Your giant squirrel at {co} walked off in the middle of a parade. The children are asking why.|Wear the suit;health50;b11 h5;You danced until the head fell off. Yours, nearly.;e-5 b2;It's very hot in there. You fell on a drum.|Say he's hibernating;charm50;b8;"Until when?" asked four hundred children.;b-5;One child was a biology fan.|Raise his pay;c-1 m9;The squirrel had good points about health care.
cinema|The whole place, please|A rich guy in slippers wants to rent all of {co} to play video games on the biggest screen. Tonight.|Name a silly price;charm55;c7 h3;He paid it without looking up from the controller.;h-2;He bought a bigger TV on the way out.|Give him a fair deal;c3 b2;He played for eleven hours and tipped the popcorn guy.|Only if you can play too;health45;c3 b8 h6;You beat him. He's coming back every month.;c2 h-3;He beat you forty times and told his followers.
cinema|Will you marry me?|A man wants his proposal shown before tonight's film at {co}. Tonight's film is about a killer groom.|Show it;charm50;b11 h4;She said yes, then hid behind the popcorn for two hours.;b-3 h-3;She said "Can we watch the film?"|Switch the film;c-0.5 b7 k3;The horror fans grumbled, then cried.|Suggest dinner;k2;He proposed over nachos in your lobby. Close enough.
cinema|He talks to the screen|One man at {co} shouts advice at every film. "Don't go in there!" He's usually right.|Give him his own night;b11 c1;Tuesdays with Walter. Sold out.|Ask him to whisper;charm50;b4 u3;He whispers. The whole room leans in.;b-3;He told you not to go in there.|Ban him;b-5 k-2;The films feel longer now.
@low|Something crunched|A guest at {co} bit into the cheap stuff from your supplier and heard a crunch. It isn't meant to crunch.|Say it's a new recipe;charm45;b5 h3;"Now with texture." They ordered another.;b-10 k-3;It was a button. They sued the button.|Refund them and apologize;c-1 b2 k3;They kept the button.|Taste it yourself;health50;b6 h2;You chewed, smiled and said "nuts". It was not nuts.;e-6 b-3;It was not nuts.
@low|The delivery truck smells|Your cheap supplier's truck is outside {co}. Flies are getting out of it.|Take the delivery;karma45;c2 k-3;You cooked it for a very long time.;b-14 u-10 k-3;Half the town called in sick, all at once.|Send it back;c-1 u5;The driver shrugged and ate one.|Ask for a refund;charm50;c2;They paid in coins. Warm coins.;s4;They offered you double the food instead.
@high|A critic in a fake mustache|A man with a crooked mustache is eating at {co} and writing down every bite. Your expensive supplier is about to pay off.|Pretend not to notice;b10;"Honest food," he wrote, holding his mustache.|Send out something special;morale50;b15 f1 m4;Five stars. He licked the plate, then the mustache.;b-4;The mustache fell in the soup.|Fix his mustache;charm50;b12 h5;He laughed, and wrote about that too.;b-3 h-2;It was real.
`.trim().split("\n").map((r,n,L)=>{const [ind,t,x,...c]=r.split("|"),i=BIZ_IND.find(q=>q.id===ind),key={b:"brand",m:"mor",u:"up",p:"perf",k:"karma",h:"mood",s:"stress",i:"smarts",e:"health",f:"fame"},say={b:"brand",m:"morale",p:"performance",k:"karma",h:"mood",s:"stress",i:"smarts",e:"health",f:"fame",u:i?bizSect(i).g[0].toLowerCase():"kitchen hygiene"};
 const fx=(s,t)=>{const e={t};for(const q of s.split(" ")){const v=+q.slice(1);if(q[0]==="c")e.cap=v/100;else e[key[q[0]]]=v}return e};
 return{id:"own_"+ind.replace("@","food_")+"_"+L.slice(0,n).filter(q=>q.startsWith(ind+"|")).length,own:1,need:ind[0]==="@"?"food:"+ind.slice(1):"p:"+ind,crew:r.includes("{n}")?1:0,t,x,c:c.map(o=>{const a=o.split(";");
  if(a.length===6){const [,ps,p]=a[1].match(/^([a-z]+)(\d+)$/);return{b:a[0],p:p/100,ps,ok:fx(a[2],a[3]),bad:fx(a[4],a[5])}}
  const ok=fx(a[1],a[2]),cost=ok.cap<0?-ok.cap:0;if(cost)delete ok.cap;
  return{b:a[0],...(cost?{cost}:{}),r:a[1].split(" ").filter(q=>q[0]!=="c"||+q.slice(1)>0).slice(0,3).map(q=>q[0]==="c"?"money in":say[q[0]]+(q[1]==="-"?" down":" up")).join(", "),ok}})}});

// ---- Streaming service: the yearly sum of 52 small weeks, with the rules of the owner's own streaming game (Streamer-Sim, Formulas.swift) ----
const STREAM={
 word:"Couch Popcorn Binge Sofa Pillow Midnight Comet Blanket Remote Snack Lantern Moonbeam".split(" "),end:["+"," TV","Box"," Play","Stream"," Now","Vision"],
 // country: homes online (millions), fair monthly price, how well ads pay, language, region, launch cost (millions), favorite kinds, subscribers needed first (millions)
 land:Object.fromEntries(`United States|115|15|1|English|North America|30|Action,Reality|2
Canada|14|12|.9|English|North America|4|Comedy,Documentary
Mexico|25|6|.5|Spanish|Latin America|5|Drama,Comedy
Brazil|50|5|.55|Portuguese|Latin America|8|Drama,Reality
Argentina|10|4|.4|Spanish|Latin America|2|Drama
Colombia|9|4.5|.4|Spanish|Latin America|1.8|Drama
Chile|5|6|.45|Spanish|Latin America|1.3|Comedy
United Kingdom|27|12|.9|English|Europe|9|Comedy,Reality
Ireland|1.5|11|.6|English|Europe|1.2|Comedy
Germany|38|11|.85|German|Europe|11|Documentary,Action
France|28|10|.8|French|Europe|9|Drama,Anime
Spain|16|9|.6|Spanish|Europe|5|Drama
Italy|20|9|.6|Italian|Europe|6|Drama,Comedy
Netherlands|7|11|.8|Dutch|Europe|2.5|Documentary
Sweden|4.5|12|.8|Swedish|Europe|2|Drama
Norway|2.4|13|.75|Norwegian|Europe|1.6|Documentary
Poland|13|6|.5|Polish|Europe|3|Action
Turkey|20|4|.45|Turkish|Europe|4|Drama
Portugal|4|8|.5|Portuguese|Europe|1.6|Drama
Japan|50|9|.8|Japanese|Asia Pacific|20|Anime|1.5
South Korea|20|9|.7|Korean|Asia Pacific|7|Drama,Anime
China|180|5|.6|Mandarin|Asia Pacific|40|Drama,Action|10
India|80|3|.5|Hindi|Asia Pacific|15|Action,Drama|1
Australia|9|12|.85|English|Asia Pacific|4|Reality
New Zealand|1.7|10|.55|English|Asia Pacific|1|Reality,Documentary
Singapore|1.4|11|.8|English|Asia Pacific|1.2|Drama
Indonesia|25|3.5|.4|Indonesian|Asia Pacific|4|Kids,Anime
Thailand|15|5|.45|Thai|Asia Pacific|3|Drama
Vietnam|20|3.5|.35|Vietnamese|Asia Pacific|3|Drama
Philippines|14|3.5|.35|English|Asia Pacific|2.5|Reality,Comedy
United Arab Emirates|2.5|10|.7|Arabic|Middle East and Africa|2|Action
Saudi Arabia|6|9|.65|Arabic|Middle East and Africa|3|Anime,Action
South Africa|6|6|.45|English|Middle East and Africa|2|Reality
Nigeria|5|3|.3|English|Middle East and Africa|1.5|Comedy
Egypt|12|3|.3|Arabic|Middle East and Africa|2.5|Drama
Kenya|2|3|.25|English|Middle East and Africa|.8|Documentary`.split("\n").map(l=>{const [n,hh,tol,ad,lang,reg,cost,love,need]=l.split("|");return[n,{hh:+hh,tol:+tol,ad:+ad,lang,reg,cost:+cost,love:love.split(","),need:+need||0}]})),
 regs:["North America","Latin America","Europe","Asia Pacific","Middle East and Africa"],
 // name, subscribers (millions), how good the shows are, price against a fair one, yearly growth, where they are (same order as regs, or named countries)
 rival:{
  netflux:["Netflux",325,85,1.1,.05,[1,1.1,1,.85,.6]],prime:["PrimeStream",215,78,.85,.05,[1.2,.7,1,.8,.3]],disnay:["Disnay+",128,80,.95,.06,[1,.8,.9,.8,.3]],maxs:["MaxStream",125,72,1.05,.045,[1,1,.9,.3,.2]],
  parallax:["Parallax+",78,65,.8,.05,[1,.8,.5,.4,.2]],hulo:["Hulo",52,55,.7,.035,{"United States":1,Japan:.12}],orchard:["Orchard TV",45,82,1.2,.06,[1,.3,.9,.8,.3]],spark:["Spark Bharat",60,60,.5,.08,{India:1,"United Arab Emirates":.12,Singapore:.1,"United Kingdom":.06}],
  mundo:["Mundo Play",20,48,.6,.06,[.03,1,.05,0,0]],kaiju:["Kaiju Plus",17,60,.75,.1,[.8,1,.6,1.2,.2]]},
 genre:{Drama:"tv_drama",Comedy:"tv_comedy",Action:"tv_action",Kids:"tv_family",Anime:"tv_animation",Reality:"tv_reality",Documentary:"tv_documentary"},
 // Shows for license, all parodies. "M|" is a film, "*" is a legend that costs more and draws more.
 names:{
  Drama:"*The First of Us;*Breaking Better;Better Call Sol;*Game of Thorns;Sad Men;The Bassos;House of Cars;*Stranger Strings;The Wi-Fi;Peaky Binders;Downturn Abbey;The Handyman's Tale;Greasy Anatomy;Doctor Horse;Yellowbone;Small Big Lies;Stallion of Westtown;False Detective;Killing Steve;Homelandia;Gray Mirror;Sons of Monarchy;The Talking Dead;Twin Pikes;*Squad Games;*M|The Godmother;M|The Shawshank Reduction;M|Pulp Friction;M|Flight Club;M|Paraseat;M|Blah Blah Land;M|Forest Bump;M|Titanick;M|Silence of the Clams",
  Comedy:"*The Offsite;*Fiends;*Sinfeld;*Brooklyn Nine-Five;Parks and Wreckreation;Stitch's Creek;Ted Lacrosse;Medieval Family;How I Met Your Brother;The Big Bank Theory;Arrested Delivery;Curve Your Enthusiasm;Only Burgers in the Building;What We Do in the Shades;30 Roll;Malcolm in the Muddle;Two and a Half Mensa;It's Always Rainy in Philadelphia;M|Step Mothers;M|The Hungover;M|Mean Squirrels;M|Napoleon Dinomite;M|Zoolandia;M|Home Along;M|Ghostbusses;M|Anchorwoman;M|Tropic Blunder;M|Meet the Parrots;M|Shaun of the Bed;M|Mrs. Doubtful;M|Paranormal Inactivity",
  Action:"*The Mandolinian;Prison Brunch;Jack Ryanair;Dairydevil;M|John Wicker;M|Mission: Improbable;M|Fast & Curious;M|Die Hardly;M|Top Bun;M|Mad Maxine;M|Determinator;M|The Mattress;M|Gladiolus;M|Rambow;*M|Jurassic Perk;M|Indiana Bones;M|The Dork Knight;M|Iron Pan;M|Black Pantry;*M|Star Wares;M|Star Trick;M|Casino Royal Flush;M|Skyfail;M|The Unequalizer;M|Pay Bill;M|Crouching Tiger, Hidden Cat;M|Raiders of the Lost Arc",
  Kids:"*Pepa Pug;Paw Parole;*Blooey;Sesame Seed Street;*SpongeBub RoundPants;Adventure Dime;Thomas the Think Engine;Rob the Builder;Scooby-Don't;Tween Titans Go!;Ben 11;Cocomelonade;The Magic School Bass;Phineas and Fern;The Last Hairbender;Kim Impossible;Winnie the Pooch;*M|Toy Storey;M|Finding Memo;*M|The Lyin' King;M|Delectable Me;M|Mini-Onions;M|Rat-a-Tooey;M|Wall-F;M|Kung Fu Pasta;M|How to Train Your Pigeon;M|Rice Age;M|Monsters, Ink.",
  Anime:"*Snack on Titan;Lemon Slayer;*One Peace;Depth Note;*Dragon Bowl;My Zero Academia;Jujitsu Kaizen;Spy x Family Dinner;Cowboy Be-Flop;Fullmental Alchemist;Sailor Noon;Poke-Bowl Monsters;Hunter x Gatherer;Tokyo Goul-ash;Sword Art Offline;Fairy Tailor;Chainsaw Mime;Dr. Scone;Mob Psycho 101;One-Pinch Man;Finland Saga;Black Rover;M|Spirited Aways;M|My Neighbor Toto;M|Princess Mononope;M|Howl's Moving Apartment;M|Weathering with Me",
  Reality:"Love Highland;Big Bother;*Survivors Anonymous;The Bake-lor;*The Great British Bake Out;Drag Pace;Selling Sunrise;Too Cold to Handle;Love Is Blurry;Married at First Bite;American Idle;Dancing with the Cars;MasterChief;Top Chip;Shark Bank;Dressed and Afraid;The Floor Is Gravy;Hell's Kitchenette;Deal or No Meal;The Amazing Face;Prawn Stars;Storage Wares;The Real Housemice;Jersey Snore;Say Yes to the Mess;Pet Swap;Come Dine Without Me",
  Documentary:"*Planet Worth;Making a Burger;*Liger King;Costmos;The Social Lemma;Blue Planter;The Last Dunk;Drive to Thrive;Chef's Tablet;Wild Wild Countryside;Don't Mess with Cats;Abducted in Plain Site;The Tender Swindler;M|Free Polo;M|My Octopus Preacher;M|Super Size Us;M|Jiro Dreams of Sashimi;M|Exit Through the Gift Card;M|March of the Pigeons;M|An Inconvenient Tooth;M|Searching for Sugar Cane;M|Hoop Schemes"},
 // Names for your own shows. Drama, comedy and action borrow from the film world's list as well.
 mine:{Drama:"The Long Table;Harbor Lights Out;Nobody's Daughter;Salt and Ledger;The Quiet Floor",Comedy:"Dental Plan;Roommates at Sixty;The Worst Hotel in Town;Table for None;Uncle Management",Action:"Night Freight;The Decoy Unit;Last Bridge Standing;Zero Parachutes;Hard Reset",
  Kids:"Captain Mitten;The Noodle Patrol;Bugs on Bikes;Moonbeam Farm;Professor Puddle;Tiny Trucks at Bedtime;The Sock Monster's Birthday",Anime:"Lantern Blade Academy;My Rival Is a Vending Machine;Stormcat Seven;The Ramen Exorcist;Galaxy Courier Yuki;Paper Dragon War;Ghost Train Class 3-B",
  Reality:"Swap My Mortgage;The Quiet Game;Love in the Break Room;Build It Badly;So You Think You Can Park;Stranded with My Ex;Grandma Judges You",Documentary:"The Man Who Stole a Lake;Bees at War;Inside the Lost Luggage Room;Who Owns the Moon?;The Fake Prince of Ohio;Forty Years Underground;A Brief History of Cheese Crime"},
 // What you're known for: name, what it draws in, a line about it
 kind:{all:["Something for everyone",[],"No favorites, no gaps."],prestige:["Prestige TV",["Drama","Documentary"],"Critics, awards and people who say \"cinema\"."],family:["Family nights",["Kids","Comedy"],"Parents almost never cancel."],fandom:["Fan favorites",["Anime","Action"],"Smaller crowds, louder ones."],live:["Guilty pleasures",["Reality","Comedy"],"Nobody admits to watching."]},
 // The shelf behind the hits. size, and how good it is: name, quality, popularity
 size:[["Tiny",10],["Small",25],["Medium",60],["Big",150],["Huge",400],["Endless",1000]],shelf:[["Old reruns",35,30],["Decent shows",55,50],["Good shows",72,65]],
 // Who streams it: name, cost, quality, chance of a crash, line
 host:[["Bargain Bytes",.75,.93,.22,"Cheap. It buffers when people actually watch."],["Northline Hosting",1,.98,.08,"Solid, with a bad day now and then."],["Clearwater Network",1.35,1,.02,"Never blinks, and charges for it."]],
 ads:[["None",0],["A little",.05],["Normal",.12],["Heavy",.25],["Everywhere",.4]],dub:[["Leave them as they are",0],["Add subtitles",1],["Dub everything",4]],
 price:[["Dirt cheap",.7],["Cheap",.85],["Fair",1],["Pricey",1.15],["Expensive",1.3],["Outrageous",1.6]],adload:[["No ad plan",0],["Few ads",.6],["Normal ads",1],["Lots of ads",1.5]],
 // Things to build into the app: name, cost in millions, line, picture. Reach is added to 70%.
 app:{phone:["Phone Apps",.8,"Reach +15%, for 8% of sales","phone",.15],tv:["Smart TV App",.9,"Reach +10%","tv",.1],console:["Game Console App",1.2,"Reach +5%","controller",.05],recs:["Smart Suggestions",2,"People find more to watch","brain"],offline:["Offline Downloads",1.5,"Fewer people leave","suitcase"],party:["Watch Together",1,"Friends bring friends","friends"]},
 // Limited-time campaigns: name, cost in millions, sign-ups, price while it runs, people leaving while it runs, after it ends
 promo:{discount:["Half-price season",.1,1.75,.7,1,1.2],trial:["Free month",.21,1.6,.92,1,1.12],friend:["Bring a friend free",.19,1.35,.94,1,1.04],blitz:["Billboards everywhere",.6,1.45,1,1,1],back:["Come back, we miss you",.17,1.25,1,.8,1]},
 share:[["Let people share",1,1,0],["Charge for extra homes",1.12,1.06,-3],["Ban it",1.2,1.14,-8]],quit:[["One click",1,2],["Ask \"are you sure?\" three times",.95,-2],["Make them phone us",.86,-9]],
 budget:[["Shoestring",2,6],["Solid",8,30],["Big",20,60],["Blockbuster",40,120]],star:[["Unknowns",1,0,0],["A familiar face",1.2,2,8],["A huge star",1.5,4,16]],
 sport:["Premier Footy League","Gridiron Pro Football","Hoops Association","Grand Slam Tennis Tour","Formula Zero Racing","Diamond League Baseball"],
 mgr:[["Nobody",0,0],["Careful",.06,.04],["Balanced",.12,.08],["Bold",.22,.15]],renew:["Never","The ones worth it","Everything"],marks:[1e5,1e6,1e7,5e7,1e8,2.5e8]
};
const stU=b=>(COUNTRY_INFO[b.at||C().country]||CI()).col,stM=(b,n)=>Math.round(n*1e6*stU(b)),stN=n=>n>=1e9?(n/1e9).toFixed(1)+"B":n>=9.95e6?Math.round(n/1e6)+"M":n>=1e6?(n/1e6).toFixed(1)+"M":n>=1e4?Math.round(n/1000)+"K":Math.round(n).toLocaleString();
const stSum=L=>L.reduce((t,x)=>t+x,0),stIn=k=>stSum(k.s),stSubs=b=>stSum(Object.values(b.play.mk).map(stIn)),stLimit=(lo,x,hi)=>Math.max(lo,Math.min(hi,x));
// A country's fair price. At home it follows what your own country costs, so a cheap country isn't hopeless to start in.
const stTol=(b,n)=>n===b.play.home?Math.max(9,STREAM.land[n].tol):STREAM.land[n].tol,stRoom=(b,n)=>STREAM.land[n].hh*1e6*stLimit(1,1.2+.2*stTol(b,n),4.5);
const stRivalIn=(r,n)=>r.s[n]||0,stRivalSubs=r=>stSum(Object.keys(r.s).map(k=>r.s[k])),stWorld=b=>stSubs(b)+stSum(b.play.riv.map(stRivalSubs));
const stRank=b=>1+b.play.riv.filter(r=>stRivalSubs(r)>stSubs(b)).length;
const stCrew=(b,role)=>{const L=b.staff.filter(s=>s.role===role);return L.length?L.reduce((t,s)=>t+s.skill,0)/L.length:25};
// Rights holders charge by the size of your audience, and a very large library gets harder to fill.
const stAud=b=>{const n=stSubs(b);return n<5e7?1+n/5e5:101*Math.sqrt(n/5e7)},stDeal=b=>1-stCrew(b,"Curator")/1000-(C().st.charm-50)/600;
const stBig=n=>n>300?1+Math.pow((n-300)/1000,1.6):1;
const stLibCost=(b,n=b.play.lib,k=b.play.shelf)=>{const[,q,p]=STREAM.shelf[k],N=STREAM.size[n][1];return Math.round(stM(b,.2)*N*(.3+q*q*2.2e-4)*(.5+p/100)*stAud(b)*stBig(N)*stDeal(b))};
const stFee=(b,t,yrs=1,ex=0)=>Math.max(1,Math.round(stM(b,(t.film?.16:.48)*3)*(.3+t.q*t.q*2.2e-4)*(.5+t.pop/100)*Math.pow(yrs,.8)*(1-Math.min(t.age/10,.6))*(ex?1.4:1)*(t.star?1.6:1)*(t.own?.6:1)*stAud(b)*stDeal(b)/1000)*1000);
const stRenew=(b,t)=>Math.round(stFee(b,{...t,own:0},1,t.ex)*(t.own?.6:.8)*(1+Math.max(0,t.pop-(t.was||t.pop))/50));
const stLang=(b,from,to)=>from===to?1:b.play.dub===2?.95:b.play.dub===1?.8:from==="English"?.7:.45;
const stTaste=(b,n,g)=>(STREAM.land[n].love.includes(g)?1.3:1)*(b.play.kind==="all"?1.05:STREAM.kind[b.play.kind][1].includes(g)?1.35:.9);
const stFresh=t=>Math.max(t.star?.6:.25,Math.exp(-(t.age+(t.wk?.1:.25))*(t.wk?.3:.4)));
// How much one big title pulls in one country. A big title weighs as much as four from the shelf.
const stPull=(b,t,n)=>4*t.q/100*(.4+.6*t.pop/100)*stTaste(b,n,t.g)*stLang(b,t.mine?STREAM.land[b.play.home].lang:"English",STREAM.land[n].lang)*stFresh(t)*(t.ex||t.mine&&!t.out?1.15:1)*(t.star?1.25:1);
const stShelf=(b,n)=>{const p=b.play,[,q,o]=STREAM.shelf[p.shelf];return STREAM.size[p.lib][1]*q/100*(.4+.6*o/100)*.55*stLang(b,"English",STREAM.land[n].lang)+(p.vault||0)};
const stLive=(b,n)=>b.play.sport?.reg===STREAM.land[n].reg&&b.play.sport.won;
// 0 to 1, with less and less added as the catalog grows.
function stAppeal(b,n){const p=b.play,own=p.titles.map(t=>[t,stPull(b,t,n)]),sum=own.reduce((t,x)=>t+x[1],stShelf(b,n)),a=.8*(1-Math.exp(-sum/6))+.2*(1-Math.exp(-sum/180));return{own,sum,a:Math.min(.98,a*(p.app.recs?1.06:1)+(stLive(b,n)?.1:0))}}
const stReach=b=>.7+["phone","tv","console"].reduce((t,k)=>t+(b.play.app[k]?STREAM.app[k][4]:0),0);
const stPlans=(b,n)=>{const p=b.play,t=stTol(b,n)*STREAM.price[p.price][1]*(p.mk[n]?.pm||1);return[t*.45,t,t*1.5]};
// Which plan new people pick.
const stSplit=(b,P)=>{const w=(x,k)=>k/Math.pow(Math.max(x,1)+1,1.2),L=[b.play.ad?w(P[0],1):0,w(P[1],1),w(P[2],.6)],t=stSum(L);return L.map(x=>x/t)};
const stBlend=(b,P)=>b.play.ad?.3*P[0]+.5*P[1]+.2*P[2]:(.5*P[1]+.2*P[2])/.7;
const stOwnShare=b=>b.play.dc?Math.min(1,b.play.dc*5e6/Math.max(1,stSubs(b))):0;
const stService=(b,down=0)=>{const o=stOwnShare(b),q=STREAM.host[b.play.host][2];return stLimit(.6,q+(.99-q)*o-(60-Math.min(60,bizUp(b)))/600-down*.05,1)},stCrash=b=>{const o=stOwnShare(b);return stLimit(.01,(STREAM.host[b.play.host][3]*(1-o)+.04*o)*(1.6-bizUp(b)/100),.5)};
// Everything that makes people leave or stay, one number each. 1 is ordinary.
function stLeave(b,n,a=stAppeal(b,n).a,svc=stService(b)){const p=b.play,P=stPlans(b,n),R=p.riv.filter(r=>stRivalIn(r,n)),tot=stSum(R.map(r=>stRivalIn(r,n)))||1,heat=stSum(R.map(r=>stRivalIn(r,n)*Math.min(1,Math.max(0,1-r.lv)*3)))/tot;
 return{shows:1.6-a,price:stLimit(.6,.8+.4*stBlend(b,P)/stTol(b,n),5),service:1+(1-svc)*3,rivals:1+.3*heat,
  you:(p.app.offline?.95:1)*(p.app.recs?.96:1)*(p.loyal?.8:1)*(p.help?.88:1)*(p.titles.some(t=>t.mine&&t.wk&&t.age<1)?.95:1)*STREAM.share[p.share][2]*STREAM.quit[p.quit][1]*(p.ad?1+.06*(STREAM.adload[p.ad][1]-1):1)*(stLive(b,n)?.9:1)/Math.sqrt(stRun(b))}}
const stRate=x=>Math.min(.12,.009*x.shows*x.price*x.service*x.rivals*x.you);
const stMonth=x=>1-Math.pow(1-x,52/12);
const stRun=b=>bizRunWell(b)/1.04;
// The ad money follows your income and is spread over your countries by what they're worth.
const stAdMoney=b=>Math.round(Math.max(stM(b,20),b.rev||0)*STREAM.ads[b.play.mkt][1]);
const stLandWorth=n=>STREAM.land[n].hh*STREAM.land[n].tol;
// Can a year be run without touching anything? Yes: real=false gives next year's guess.
function stYear(b,m,real){
 const p=b.play,U=stU(b),run=stRun(b),demand=(.65+m.d.streaming/100*.7)*(1.2-m.c.streaming/100*.4),down=real&&p.down?1:0,svc=stService(b,down),reach=stReach(b),pr=p.promo&&STREAM.promo[p.promo],share=STREAM.share[p.share],names=Object.keys(p.mk),worth=stSum(names.map(stLandWorth)),adv=stAdMoney(b)/U;
 const out={rev:0,ads:0,join:0,left:0,swap:0,land:{},earn:{},bill:0,ops:0,sales:0},riv=real?p.riv:p.riv.map(r=>({...r,s:{...r.s}}));
 for(const n of names){const k=real?p.mk[n]:{...p.mk[n],s:[...p.mk[n].s]},L=STREAM.land[n],A=stAppeal(b,n),room=stRoom(b,n),tol=stTol(b,n),P=stPlans(b,n),split=stSplit(b,P),price=stBlend(b,P),R=riv.filter(r=>stRivalIn(r,n)>0),spend=adv*stLandWorth(n)/worth,x=spend/(L.hh*3.12e6);
  const eff=stSum(R.map(r=>stRivalIn(r,n)/room*(.7+.6*r.st/100))),rf=Math.max(.2,1-.6*eff),pf=Math.min(1.6,2/(1+Math.pow(price/tol,2.5))),base=.2*Math.min(1,Math.pow(20/L.hh,.7)),fresh=1+Math.min(.4,p.titles.filter(t=>t.age<1).reduce((t,x)=>t+x.q/1000,0));
  const adsUp=(p.app.party?1.06:1)*share[1]*(stLive(b,n)?1.1:1)*(1+(b.brand||0)/400),go=.0027*Math.min(1,Math.pow(20/L.hh,.3))*A.a*pf*(1+.6*(1-Math.exp(-x)))*rf*reach*svc*run*demand*fresh*adsUp,lose=stRate(stLeave(b,n,A.a,svc)),sw=R.map(r=>A.a*reach-r.st/100+.6*stLimit(-.5,(tol*STREAM.rival[r.id][3]*r.lv-P[1])/Math.max(1,tol*STREAM.rival[r.id][3]*r.lv),.5)+.5*(svc-1)+(run-1)*.4);
  let rev=0,ads=0,join=0,left=0,swap=0;const own0=stIn(k);
  for(let w=k.w||0;w<52;w++){const own=stIn(k),on=pr&&w>=8&&w<20,off=pr&&w>=20&&w<26,noise=real?ri(92,108)/100:1;
   const pay=on?pr[3]:1;rev+=(k.s[0]*P[0]+k.s[1]*P[1]+k.s[2]*P[2])*pay*(p.loyal?.93:1)*12/52;ads+=k.s[0]*4*L.ad*STREAM.adload[p.ad][1]*12/52;out.bill+=own*.25*(p.share?.95:1);
   let rs=0;for(const r of R)rs+=stRivalIn(r,n);const full=Math.max(0,1-own/room*2.4),head=Math.max(0,room-own-rs),add_=Math.min(head,head*full*go*(base+k.a)*(1+Math.min(own/room*3,.5))*(on?pr[2]:1)*noise),gone=own*Math.min(.5,lose*(on?pr[4]:off?pr[5]:1));
   // People switch both ways: to you when you're better, to them when they are.
   let inn=0,outs=0;const back=[];for(let i=0;i<R.length;i++){const s=sw[i];if(s>0){const v=stRivalIn(R[i],n)*Math.min(.002,s*.006)*Math.min(1,(.3+k.a)*k.a*4)*full;R[i].s[n]-=v;inn+=v}else back.push([R[i],Math.min(.003,-s*.01)])}
   const all=stSum(back.map(x=>x[1])),sc=all>.003?.003/all:1;for(const [r,x] of back){const v=own*x*sc;r.s[n]+=v;outs+=v}
   const keep=own?Math.max(0,1-(gone+outs)/own):1;for(let i=0;i<3;i++)k.s[i]=k.s[i]*keep+(add_+inn)*split[i];
   join+=add_+inn;left+=gone+outs;swap+=inn-outs;const e=Math.exp(-x);k.a=stLimit(0,k.a+(1-k.a)*((1-e)*.16*(.8+stCrew(b,"Support Rep")/250)+own/room*.05+(on&&p.promo==="blitz"?.03:0))-k.a*.015,1)}
  out.rev+=rev;out.ads+=ads;out.join+=join;out.left+=left;out.swap+=swap;out.ops+=(208e3+Math.min(L.hh*312e3,1.2e6+rev*.06))*(1-(k.w||0)/52);out.land[n]={rev:rev+ads,join,left,end:stIn(k),was:own0,rate:lose};
  for(const [t,v] of A.own)out.earn[t.id]=(out.earn[t.id]||0)+(rev+ads)*v/A.sum}
 out.sales=(out.rev+out.ads)*U;const o=stOwnShare(b),host=STREAM.host[p.host][1],apps=Object.keys(p.app).length,langs=new Set(names.map(n=>STREAM.land[n].lang).filter(x=>x!=="English")).size;
 out.cost={Shelf:stLibCost(b),"Shows and films":p.spent||0,Streaming:out.bill*U*(host*(1-o)+.45*o),Countries:out.ops*U,Advertising:stAdMoney(b),"App and office":out.sales*.1+(p.app.phone?out.rev*U*.08:0)+stM(b,.35)*apps+stM(b,2)*p.dc,"Subtitles and dubs":Math.round(stM(b,.35)*STREAM.dub[p.dub][1]*langs*(1+STREAM.size[p.lib][1]/300)),"Keeping people":out.sales*(p.help?.02:0),"Star shares":stSum(p.titles.filter(t=>t.cut).map(t=>(out.earn[t.id]||0)*U*t.cut))};
 for(const k in out.earn)out.earn[k]=Math.round(out.earn[k]*U);out.costs=Math.round(stSum(Object.values(out.cost)));out.sales=Math.round(out.sales);return out}
// ---- Titles ----
function stTitle(p,g,pool){const all=pool||STREAM.names[g].split(";"),left=all.filter(x=>!p.used.includes(x));const x=pick(left.length?left:all);p.used.push(x);if(p.used.length>160)p.used.shift();return x}
function stOffer(b,o={}){const p=b.play,g=o.g||(ch(.4)&&p.kind!=="all"?pick(STREAM.kind[p.kind][1]):pick(Object.keys(STREAM.genre))),raw=o.t||stTitle(p,g),star=raw[0]==="*",x=raw.replace(/^\*/,""),film=o.film??x.startsWith("M|"),q=o.q??clamp(Math.round((ri(25,98)+ri(25,98))/2+(star?14:0)));
 return{id:uid(),t:x.replace(/^M\|/,""),g,q,pop:o.pop??clamp(Math.round(q*.55+ri(0,45)+(star?12:0))),age:o.own?0:ri(0,star?6:3),...(film?{film:1}:{}),...(star?{star:1}:{}),...(o.own?{own:1}:{})}}
function stOffers(b){const p=b.play,c=C();p.offers=[];for(let n=0;n<9;n++){const x=stOffer(b);if(![...p.titles,...p.offers].some(t=>t.t===x.t))p.offers.push(x)}
 // Something you made in your own acting or directing career can end up on your own service.
 for(const x of [c.actor?.film,c.dir?.proj])if(x?.title&&!x.voice&&!p.used.includes(x.title)){const G={Family:"Kids",Comedy:"Comedy",Action:"Action",Adventure:"Action",Western:"Action","Sci-fi":"Anime",Fantasy:"Anime"};p.used.push(x.title);p.offers.push(stOffer(b,{t:x.title,g:G[x.genre]||"Drama",film:!x.tv,own:1,pop:clamp(45+Math.round(fame()/2))}))}}
const stStudio=b=>b.play.studio||0,stSlots=b=>2+stStudio(b)+(stSubs(b)>=5e6?1:0)+(stSubs(b)>=5e7?1:0);
// Who can be in it: the three levels, and you, if you act or direct.
const stStars=()=>{const c=C(),L=STREAM.star.map((x,k)=>[k,x[0]+(x[1]>1?" · cost +"+Math.round((x[1]-1)*100)+"%":"")]);if((c.actor?.renown||0)>=15||(c.actor?.skill||0)>=50)L.push(["me","You, in the lead"]);if((c.dir?.skill||0)>=20)L.push(["dir","You, directing it"]);return L};
const stOrigCost=(b,x)=>Math.round(stM(b,STREAM.budget[x.bud][x.film?1:2])*(STREAM.star[x.star]?.[1]||1)*(stStudio(b)?.85-.04*stStudio(b):1)*(1+.12*((x.sn||1)-1)));
function stOrigQ(b,x){const c=C(),n=STREAM.budget[x.bud][x.film?1:2],ref=x.film?8:30;return clamp(Math.round(30+45*(1-Math.exp(-n/ref))+stCrew(b,"Curator")/10+(bizBrain(b)-24)*.1+3*stStudio(b)+(STREAM.star[x.star]?.[2]||0)+(x.star==="me"?(c.actor?.skill||0)*.06:x.star==="dir"?(c.dir?.skill||0)*.12:0)+(x.q?(x.q-60)*.25:0)))}
function stRelease(b,x){const p=b.play,c=C(),q=clamp(Math.round(stOrigQ(b,x)+(ri(0,100)+ri(0,100)+ri(0,100)-150)/150*22+(ch(.05)?20:0))),you=x.star==="me"||x.star==="dir",pop=clamp(Math.round(.55*q+ri(0,45)+(STREAM.star[x.star]?.[3]||0)+(x.star==="me"?(c.actor?.renown||0)*.2:0))),old=x.of&&p.titles.find(t=>t.id===x.of),D={q,pop,age:0,bud:x.bud,cast:x.star,cut:x.star===2?.04:0,wk:x.wk?1:0,spent:(old&&!x.film?old.spent:0)+x.cost,sn:x.sn||1,out:0};
 if(old&&!x.film)Object.assign(old,D);else p.titles.push({id:uid(),t:x.t,g:x.g,mine:1,...(x.film?{film:1}:{}),...D});
 const good=q>=75,bad=q<42;bizBrand(b,good?6:bad?-4:1);if(good&&you)publicFameChange(3);
 tell("biz",(x.film?"":"Season "+(x.sn||1)+" of ")+x.t+(good?" is a hit on "+b.name+".":bad?" flopped on "+b.name+".":" came out on "+b.name+"."),{b:"",rep:1,p:good||bad?58:50,row:[x.t+(x.film?"":", season "+(x.sn||1)),good?"A hit · quality "+q:bad?"A flop · quality "+q:"Did fine · quality "+q]})}
// ---- Setting up ----
function stStart(b,kind){
 const home=STREAM.land[b.at]?b.at:"United States",fresh=!!STREAM.kind[kind],size=b.locs,p=b.play={kind:fresh?kind:"all",home,mk:{},titles:[],offers:[],used:[],prod:[],riv:[],lib:fresh?1:2,shelf:1,price:2,ad:2,mkt:2,dub:0,host:1,dc:0,share:0,quit:0,app:fresh?{}:{phone:1,tv:1},mgr:0,renew:1,spent:0,hist:[],top:0,last:null};
 // One head office. The world is on its own page.
 b.locs=1;b.staff.length=Math.min(4,b.staff.length);
 const tot=Object.keys(STREAM.land);for(const id in STREAM.rival){const[,n,st,,,w]=STREAM.rival[id],W=k=>k==="China"?0:Array.isArray(w)?w[STREAM.regs.indexOf(STREAM.land[k].reg)]:w[k]||0,all=stSum(tot.map(k=>stRoom(b,k)*W(k))),r={id,st,lv:1,s:{}};for(const k of tot)if(W(k))r.s[k]=n*1e6*stRoom(b,k)*W(k)/all;p.riv.push(r)}
 // Every country starts 65 to 85% full, except the closed one.
 for(const k of tot){const f=(stSum(p.riv.map(r=>stRivalIn(r,k)))||1)/stRoom(b,k),x=f>.85?f/.85:f<.65&&k!=="China"?f/.65:1;if(x!==1)for(const r of p.riv)if(r.s[k])r.s[k]/=x}
 const n=fresh?0:190000*size*15/stTol(b,home);p.mk[home]={s:[n*.4,n*.45,n*.15],a:fresh?.06:.35};
 for(let i=0;i<(fresh?2:4);i++){const x=stOffer(b,{q:ri(55,80)});if(p.titles.some(t=>t.t===x.t))continue;x.left=2;x.was=x.pop;p.titles.push(x)}
 stOffers(b);stSport(b);p.top=STREAM.marks.filter(x=>stSubs(b)>=x).length;if(!fresh)b.rev=b.rev||stYear(b,bizMarket(),false).sales}
function stSport(b){const reg=[...new Set(Object.keys(b.play.mk).map(n=>STREAM.land[n].reg))];b.play.sport={t:pick(STREAM.sport),reg:pick(reg),ask:Math.round(stM(b,3)*Math.min(40,stAud(b)))}}
// ---- A year ----
function stBuy(b,x,yrs,ex,fee){const p=b.play;b.capital-=fee;p.spent=(p.spent||0)+fee;p.offers=p.offers.filter(t=>t!==x);p.titles.push({...x,left:yrs,ex:ex?1:0,was:x.pop,spent:fee})}
// What a title is worth at home and abroad for what it costs. The manager and an heir shop by it.
const stWorth=(b,x)=>stSum(Object.keys(b.play.mk).map(n=>stPull(b,x,n)*(stIn(b.play.mk[n])+1e4)))/stSum(Object.keys(b.play.mk).map(n=>stIn(b.play.mk[n])+1e4));
function stManager(b){const p=b.play,M=STREAM.mgr[p.mgr];if(!p.mgr)return;let left=Math.min(b.capital*.5,M[1]*(b.rev||0)+M[2]*Math.max(0,b.capital));const got=[];
 for(const x of p.offers.slice().sort((x,y)=>stWorth(b,y)/stFee(b,y,2)-stWorth(b,x)/stFee(b,x,2))){const f=Math.round(stFee(b,x,2)*1.1);if(f>left||x.q<50)continue;left-=f;stBuy(b,x,2,0,f);got.push(x.t)}
 if(got.length)tell("biz","Your licensing manager at "+b.name+" signed "+list(got.slice(0,3))+(got.length>3?" and "+(got.length-3)+" more":"")+".",{b:"",rep:1,p:49,row:["New shows",got.slice(0,2).join(", ")+(got.length>2?" +"+(got.length-2):"")]})}
function stSettle(b,m){
 const c=C(),p=b.play,U=stU(b);if(b.run)stAuto(b);stManager(b);p.down=p.boom||ch(stCrash(b))?1:0;delete p.boom;const y=stYear(b,m,true),paid=p.spent||0,tot0=stSum(Object.values(y.land).map(x=>x.was));p.spent=0;
 let lost=0;if(p.down){const cut=.03+ri(0,5)/100;for(const n in p.mk)p.mk[n].s=p.mk[n].s.map(x=>{lost+=x*cut;return x*(1-cut)})}
 const end=stSubs(b),mean=(tot0+end)/2||1,rate=stLimit(0,stMonth(Math.min(.2,y.left/52/mean)),.6),top=p.titles.slice().sort((x,z)=>(y.earn[z.id]||0)-(y.earn[x.id]||0))[0];
 for(const t of p.titles)t.earn=y.earn[t.id]||0;for(const n in p.mk){const k=p.mk[n];k.rate=y.land[n].rate;k.rev=Math.round(y.land[n].rev*U);delete k.w}
 p.last={subs:end,was:tot0,join:Math.round(y.join),left:Math.round(y.left+lost),swap:Math.round(y.swap),rate,sales:y.sales,ads:Math.round(y.ads*U),cost:Object.fromEntries(Object.entries(y.cost).map(([k,x])=>[k,Math.round(x)])),top:top?.t};p.hist=[Math.round(end),...p.hist].slice(0,12);
 const rows=[["Subscribers",stN(end)+" ("+(end>=tot0?"+":"−")+stN(Math.abs(end-tot0))+")"],["Leaving each month",(rate*100).toFixed(1)+"%"]];if(top)rows.push(["Most watched",top.t]);
 if(p.down){tell("biz",b.name+" went dark for a whole evening. "+stN(lost)+" people cancelled.",{b:"",rep:1,p:55,row:["Crash",stN(lost)+" people cancelled"]});bizBrand(b,-5)}
 const best=p.titles.filter(t=>t.age<2).map(t=>t.q),show=best.length?stSum(best)/best.length:45,word=(show-55)/6+(1-STREAM.price[p.price][1])*18+(stService(b)-.96)*60+STREAM.share[p.share][3]*.5+STREAM.quit[p.quit][2]*.5;
 stNext(b);return{rev:y.sales,cogs:y.costs,paid,word,rows}}
function stNext(b){
 const c=C(),p=b.play,gone=[],kept=[];let cost=0;
 // Awards first, while the year's originals are still new.
 const run=p.titles.filter(t=>t.mine&&t.age<1&&t.q>=60).sort((x,y)=>y.q*2+y.pop-x.q*2-x.pop)[0];if(run&&ch(Math.min(.75,run.q/100*.6+(["Drama","Documentary"].includes(run.g)?.1:0)))){run.pop=clamp(run.pop+8);run.won=(run.won||0)+1;bizBrand(b,6);publicFameChange(run.cast==="me"||run.cast==="dir"?5:2);tell("biz",run.t+" won the biggest prize on television. "+b.name+" has the statue in the lobby.",{h:"An award for your show",rep:1,p:60,tone:"yes",row:["Award",run.t]})}
 for(const t of p.titles){t.age++;t.out=0;if(!t.mine&&ch(.2))t.pop=clamp(t.pop+ri(6,16));else t.pop=clamp(t.pop-ri(1,6))}
 for(const t of p.titles.filter(t=>!t.mine))if(--t.left<=0){const n=stRenew(b,t),want=t.keep===0?false:p.renew===2||p.renew===1&&(t.earn||0)*.5>n;if(want&&b.capital-n>stM(b,1)){b.capital-=n;p.spent+=n;cost+=n;t.left=1;t.was=t.pop;t.spent=(t.spent||0)+n;kept.push(t.t)}else gone.push(t)}
 p.titles=p.titles.filter(t=>!gone.includes(t));
 // A lapsed show is back on the market for a year.
 if(kept.length||gone.length)tell("biz",(gone.length?list(gone.slice(0,3).map(t=>t.t))+(gone.length>3?" and "+(gone.length-3)+" more":"")+" left "+b.name+" when the license ran out.":"")+(gone.length&&kept.length?" ":"")+(kept.length?"You renewed "+kept.length+" license"+(kept.length===1?"":"s")+" for "+money(cost)+".":""),{b:"",rep:1,p:47,row:gone.length?["Left your service",gone.slice(0,2).map(t=>t.t).join(", ")+(gone.length>2?" +"+(gone.length-2):"")]:["Renewed",kept.length+" for "+money(cost)]});
 for(const x of p.prod)stRelease(b,x);p.prod=[];const own=p.titles.filter(t=>t.mine);if(own.length>30){const w=own.sort((x,y)=>(x.earn||0)-(y.earn||0)).slice(0,own.length-30);p.titles=p.titles.filter(t=>!w.includes(t))}
 p.promo=null;stOffers(b);for(const t of gone.slice(0,3)){const{left,ex,keep,was,spent,earn,...x}=t;p.offers.push(x)}stSport(b);if(p.dcNew){p.dc+=p.dcNew;tell("biz","Your new data center is running.",{b:"",rep:1,row:["Data centers",String(p.dc)]});p.dcNew=0}
 // Rivals grow into the space that is left, and fight back where you're winning.
 const live=Object.keys(p.mk),hot=Math.max(0,...live.map(n=>stIn(p.mk[n])/stRoom(b,n))),fear=stLimit(0,(hot-.25)/.35,1);let war=null;const grow={};
 for(const r of p.riv){const D=STREAM.rival[r.id];for(const n in r.s){const room=stRoom(b,n)*.87-stSum(p.riv.map(x=>stRivalIn(x,n)))-(p.mk[n]?stIn(p.mk[n]):0);if(!grow[n])grow[n]=[Math.max(0,room),stSum(p.riv.map(x=>stRivalIn(x,n)))||1];r.s[n]=Math.max(0,r.s[n]+grow[n][0]*.22*r.s[n]/grow[n][1]*(.7+D[4]*5)*ri(70,130)/100)}
  r.st=stLimit(30,r.st+(D[2]-r.st)*.2+ri(-4,4)+fear*2,92);if(ch(.12+fear*.4)){r.lv=Math.max(.75-.1*fear,r.lv-ri(8,18)/100);if(fear>.3&&!war)war=D[0]}else r.lv+=(1-r.lv)*(fear>.3?.15:.5)}
 if(war)tell("biz",war+" cut its prices to win customers back from "+b.name+".",{b:"",rep:1,p:53,row:["Price war",war+" cut prices"]});
 const n=stSubs(b),k=STREAM.marks.filter(x=>n>=x).length;if(k>p.top){p.top=k;bizBrand(b,4);bizConf(b,4);publicFameChange(k);add("mood",3);tell("biz",b.name+" passed "+stN(STREAM.marks[k-1])+" subscribers.",{h:stN(STREAM.marks[k-1])+" subscribers",rep:1,p:61,tone:"yes",row:["In the world","Number "+stRank(b)]})}
 if(!p.first&&stRank(b)===1){p.first=c.age;bizBrand(b,15);publicFameChange(12);add("mood",12);tell("biz",b.name+" is the biggest streaming service in the world.",{h:"Number one in the world",rep:1,p:75,tone:"yes",row:["Subscribers",stN(n)]})}}
// A bigger service can open more countries at once: four a year at first, then as many as it already has.
const stSlotsLeft=b=>Math.max(0,3+Math.floor(Object.values(b.play.mk).filter(k=>!k.w).length/5)-Object.values(b.play.mk).filter(k=>k.w).length);
const stLaunch=(b,n)=>stM(b,STREAM.land[n].cost),stLock=(b,n)=>stSubs(b)<STREAM.land[n].need*1e6;
function stOpen(b,n){b.capital-=stLaunch(b,n);b.play.mk[n]={s:[0,0,0],a:.02+Math.max(0,b.brand||0)/1000,w:16}}
const stNew=b=>Object.keys(STREAM.land).filter(n=>!b.play.mk[n]);
// What an heir does with it: keeps the shows fresh, makes one of their own, and opens a country when there's money.
function stAuto(b){const p=b.play,r=b.heir.ready;p.renew=1;p.price=2;p.mgr=Math.max(p.mgr,1);p.host=Math.max(1,p.host);if(r<50||b.capital<stM(b,8))return;
 const x={t:"",g:pick(Object.keys(STREAM.genre)),film:ch(.5)?1:0,bud:1,star:0};x.cost=stOrigCost(b,x);if(p.prod.length<1&&b.capital>x.cost*4){x.t=stOwnName(b,x.g,x.film);b.capital-=x.cost;p.spent+=x.cost;p.prod.push(x)}
 const n=stNew(b).filter(n=>!stLock(b,n)&&stSlotsLeft(b)&&b.capital>stLaunch(b,n)*5).sort((x,y)=>stLandWorth(y)/STREAM.land[y].cost-stLandWorth(x)/STREAM.land[x].cost)[0];if(n){stOpen(b,n);tell("biz",b.heir.name+" took "+b.name+" to "+n+".",{b:"",rep:1,row:["New country",n]})}}
function stOwnName(b,g,film){const D=(film?DIR.film:DIR.show)[g],L=[...STREAM.mine[g].split(";"),...(D||[]).map(x=>x[0])],p=b.play,left=L.filter(x=>!p.used.includes(x));return stTitle(p,g,left.length?L:L.map(x=>x+": "+pick(["Next Generation","The Return","After Dark","New Blood"])))}
// ---- Buttons ----
const stRivalPrice=(b,r)=>Math.round(stRivalSubs(r)*320*stU(b)*(.6+r.st/200)*(.6+r.lv*.4));
const stTake=b=>Math.min(.85,Math.max(.1,.45+(C().st.charm-50)/200+(bizBrain(b)-24)/300)),stBid=(k,b)=>Math.min(.92,[.4,.62,.85][k]+(C().st.charm-50)/400);
function stAct(b,op,arg,v){
 const c=C(),p=b.play,cap_=["Company capital",money(b.capital)],can=n=>b.capital>=n,poor=n=>bizNo("The company needs "+money(n)+"."),num=(x,max,d=0)=>Math.min(max,Math.max(0,Math.round(x==null||isNaN(+x)?d:+x))),spend=n=>{b.capital-=n},forShow=n=>{b.capital-=n;p.spent=(p.spent||0)+n};
 if(op==="subs"){const y=p.last;if(!y)return bizAsk("Subscribers","Your first full year isn't over yet.",[["Now",stN(stSubs(b))],["In the world","Number "+stRank(b)]],[["Back","cancel"]]);return bizAsk("Subscribers","How last year went.",[["Joined",stN(y.join)],["Left",stN(y.left)],["Won from rivals",(y.swap<0?"−":"+")+stN(Math.abs(y.swap))],["Income",money(y.sales)],["From ads",money(y.ads)],["In the world","Number "+stRank(b)]],[["Where the money went","pl_costs"],["Back","cancel"]])}
 if(op==="costs"){const y=p.last;if(!y)return bizNo("Your first full year isn't over yet.");return bizAsk("Where the money went",money(y.sales)+" came in last year. Wages, rent and tax come on top of this.",Object.entries(y.cost).filter(x=>x[1]>0).sort((x,z)=>z[1]-x[1]).slice(0,7).map(([k,n])=>[k,money(n)]),[["Back","cancel"]])}
 // Shows and films
 if(op==="offer"){const x=p.offers.find(t=>t.id===arg);if(!x)return bizNo("Somebody else took it.");return bizAsk(x.t,(x.own?"You worked on this one, so you get a friend's price. ":x.star?"A legend. Everybody wants it. ":"")+"A "+x.g.toLowerCase()+(x.film?" film":" series")+(x.age?", "+x.age+" year"+(x.age===1?"":"s")+" old.":", brand new."),[["Loved in",list(stLoves(x.g).slice(0,3))],cap_],[["License it","pl_offerDo|"+x.id],["Never mind","cancel"]],{art:STREAM.genre[x.g],meters:[["Quality",x.q],["Popularity",x.pop]],form:[{id:"bzdeal",label:"For how long",opts:[["1","1 year · "+money(stFee(b,x,1))],["2","2 years · "+money(stFee(b,x,2))],["3","3 years · "+money(stFee(b,x,3))],["3x","3 years, only on yours · "+money(stFee(b,x,3,1))]],val:"2"}]})}
 if(op==="offerDo"){const x=p.offers.find(t=>t.id===arg);if(!x)return bizNo("Somebody else took it.");const ex=v.bzdeal==="3x",y=ex?3:Math.max(1,num(v.bzdeal,3,2)),n=stFee(b,x,y,ex);if(!can(n))return poor(n);stBuy(b,x,y,ex,n);return bizDone("Signed",x.t+" is on "+b.name+" for "+y+" year"+(y===1?"":"s")+(ex?", and nowhere else":"")+".")}
 if(op==="title"){const t=p.titles.find(t=>t.id===arg);if(!t)return bizNo("You don't have that anymore.");const rows=[["Brought in last year",t.earn?money(t.earn):"Nothing yet"],["You've spent",money(t.spent||0)]],M=[["Quality",t.q],["Popularity",t.pop],["Still fresh",Math.round(stFresh(t)*100)]];
  if(!t.mine)return bizAsk(t.t,"A licensed "+t.g.toLowerCase()+(t.film?" film.":" series.")+(t.ex?" Only you have it.":""),[...rows,["License ends",t.left===1?"When this year ends":"In "+t.left+" years"],["One more year",money(stRenew(b,t))]],[["Renew it now","pl_renewDo|"+t.id],[t.keep===0?"Allow auto-renew":"Never auto-renew","pl_keep|"+t.id],["Back","cancel"]],{art:STREAM.genre[t.g],meters:M});
  const next=t.film?"Make a sequel":"Make season "+((t.sn||1)+1);return bizAsk(t.t,"Your own "+t.g.toLowerCase()+(t.film?" film.":" series, "+(t.sn||1)+" season"+((t.sn||1)===1?"":"s")+".")+(t.won?" Award winner.":"")+(t.out?" A rival is showing it too this year.":""),rows,[...(p.prod.some(x=>x.of===t.id)?[]:[[next,"pl_more|"+t.id]]),...(t.out?[]:[["Rent it to a rival for a year","pl_rent|"+t.id]]),["Take it down","pl_drop|"+t.id],["Back","cancel"]],{art:STREAM.genre[t.g],meters:M})}
 const t=p.titles.find(t=>t.id===arg);
 if(op==="renewDo"){if(!t||t.mine)return bizNo("You don't have that license.");if(t.left>=5)return bizNo("Five years ahead is as far as they'll go.");const n=stRenew(b,t);if(!can(n))return poor(n);forShow(n);t.left++;t.spent=(t.spent||0)+n;t.was=t.pop;return bizDone("Renewed",t.t+" stays another year for "+money(n)+".")}
 if(op==="keep"){if(!t)return bizNo("You don't have that license.");t.keep=t.keep===0?1:0;return bizDone(t.keep?"Auto-renew allowed":"No auto-renew",t.t+(t.keep?" follows your renewal rule again.":" leaves when its license ends, unless you renew it yourself."))}
 if(op==="rent"){if(!t?.mine)return bizNo("That isn't yours to rent out.");const n=Math.round(stFee(b,t,1)*.55);return bizAsk("Rent it to a rival",t.t+" would be on a rival service too for a year.",[["They pay",money(n)],["The catch","It stops being a reason to pick you"]],[["Rent it out","pl_rentDo|"+t.id],["Never mind","cancel"]])}
 if(op==="rentDo"){if(!t?.mine||t.out)return bizNo("It's already rented out.");const n=Math.round(stFee(b,t,1)*.55);t.out=1;p.spent=(p.spent||0)-n;b.capital+=n;return bizDone("Rented out","You got "+money(n)+" for a year of "+t.t+".")}
 if(op==="drop"){if(!t?.mine)return bizNo("That isn't yours.");return bizAsk("Take it down?",t.t+" would be gone for good. The people who love it will write to you.",[["Brand","−4"]],[["Take it down","pl_dropDo|"+t.id],["Keep it","cancel"]])}
 if(op==="dropDo"){if(!t?.mine)return bizNo("That isn't yours.");p.titles=p.titles.filter(x=>x!==t);bizBrand(b,-4);return bizDone("Gone",t.t+" is no longer on "+b.name+".")}
 if(op==="shelf")return bizAsk("The shelf","Older shows and films that fill the pages behind your hits. You pay for it every year, and it costs more as you grow.",[["Now",STREAM.size[p.lib][1]+" "+STREAM.shelf[p.shelf][0].toLowerCase()],["Costs a year",money(stLibCost(b))]],[["Change it","pl_shelfDo"],["Never mind","cancel"]],{form:[{id:"bzlib",label:"How much",opts:STREAM.size.map((x,k)=>[k,x[1].toLocaleString()+" titles · "+money(stLibCost(b,k))]),val:p.lib},{id:"bzshelf",label:"How good",opts:STREAM.shelf.map((x,k)=>[k,x[0]+" · quality "+x[1]]),val:p.shelf}]});
 if(op==="shelfDo"){p.lib=num(v.bzlib,5,p.lib);p.shelf=num(v.bzshelf,2,p.shelf);return bizDone("Shelf changed",STREAM.size[p.lib][1].toLocaleString()+" "+STREAM.shelf[p.shelf][0].toLowerCase()+", for "+money(stLibCost(b))+" a year.")}
 if(op==="mgr")return bizAsk("Licensing manager","Signs shows for you when the year ends, and follows your rule for licenses that run out.",[["Their cut","10% on top of what they sign"],["Now",STREAM.mgr[p.mgr][0]]],[["Save","pl_mgrDo"],["Never mind","cancel"]],{form:[{id:"bzmgr",label:"Who shops for shows",opts:STREAM.mgr.map((x,k)=>[k,k?x[0]+" · about "+Math.round(x[1]*100)+"% of income":"Only you"]),val:p.mgr},{id:"bzren",label:"Renew when licenses run out",opts:STREAM.renew.map((x,k)=>[k,x]),val:p.renew}]});
 if(op==="mgrDo"){p.mgr=num(v.bzmgr,3,p.mgr);p.renew=num(v.bzren,2,p.renew);return bizDone("Saved",(p.mgr?"A "+STREAM.mgr[p.mgr][0].toLowerCase()+" manager signs shows for you.":"You pick every show yourself.")+" Renewals: "+STREAM.renew[p.renew].toLowerCase()+".")}
 // Your own shows
 if(op==="make"||op==="more"){const old=op==="more"?t:null;if(op==="more"&&!t?.mine)return bizNo("That isn't yours.");if(p.prod.length>=stSlots(b))return bizNo("You can only make "+stSlots(b)+" at a time. A bigger studio would help.");if(old&&(old.sn||1)>=8)return bizNo(old.t+" has said all it has to say.");const film=old?old.film:0,sn=(old?.sn||0)+1,cost=k=>stOrigCost(b,{film,bud:k,star:0,sn});
  return bizAsk(old?old.film?"Make a sequel":old.t+", season "+sn:"Make an original",(old?"":"Yours forever, everywhere. ")+"It comes out next year. Money helps, but nobody can promise a hit.",[["You can make",stSlots(b)-p.prod.length+" more this year"],cap_],[["Start filming",old?"pl_makeDo|"+old.id:"pl_makeDo"],["Never mind","cancel"]],{form:[...(old?[]:[{id:"bzform",label:"What",opts:[...Object.keys(STREAM.genre).flatMap(g=>[["0"+g,g+" series"],["1"+g,g+" film"]])],val:"0"+(STREAM.kind[p.kind][1][0]||"Drama")}]),{id:"bzbud",label:"Budget",opts:STREAM.budget.map((x,k)=>[k,x[0]+" · "+(old?money(cost(k)):money(stOrigCost(b,{film:0,bud:k,star:0}))+" series, "+money(stOrigCost(b,{film:1,bud:k,star:0}))+" film")]),val:1},{id:"bzstar",label:"Who's in it",opts:stStars(),val:0},...(film?[]:[{id:"bzwk",label:"How it comes out",opts:[["0","All at once · more people join"],["1","Every week · fewer people leave"]],val:"0"}])]})}
 if(op==="makeDo"){const old=t?.mine?t:null;if(p.prod.length>=stSlots(b))return bizNo("You can only make "+stSlots(b)+" at a time.");const f=String(v.bzform||"0Drama"),g=old?old.g:STREAM.genre[f.slice(1)]?f.slice(1):"Drama",film=old?old.film||0:f[0]==="1"?1:0,s=String(v.bzstar??0),star=stStars().some(x=>String(x[0])===s)?["me","dir"].includes(s)?s:+s:0,x={g,film,bud:num(v.bzbud,3,1),star,sn:(old?.sn||0)+1,wk:!film&&v.bzwk==="1"?1:0,...(old?{of:old.id,q:old.q}:{})};
  if(old&&(p.prod.some(y=>y.of===old.id)||(old.sn||1)>=8))return bizNo("That isn't possible right now.");x.cost=stOrigCost(b,x);if(!can(x.cost))return poor(x.cost);x.t=old?old.film?old.t.replace(/ \d+$/,"")+" "+x.sn:old.t:stOwnName(b,g,film);forShow(x.cost);p.prod.push(x);if(star==="me"||star==="dir")add("stress",5);const q=stOrigQ(b,x);
  return bizDone("Cameras are rolling",x.t+(film?"":", season "+x.sn+",")+" is a "+g.toLowerCase()+(film?" film":" series")+" for "+money(x.cost)+". You expect a quality of about "+q+", give or take 15.")}
 if(op==="studio"){const n=stStudio(b),cost=stM(b,n?2*n+2:3);if(n>=5)return bizAsk("Your studio","The best there is.",[["Films at once",stSlots(b)],["Costs","−"+Math.round((.15+.04*n)*100)+"%"],["Quality","+"+3*n]],[["Back","cancel"]]);return bizAsk(n?"Grow your studio":"Build a studio","Your own stages make your shows better and cheaper.",[["Level",n+" of 5"],["You'd get","Quality +"+3*(n+1)+", costs −"+Math.round((.15+.04*(n+1))*100)+"%, one more at a time"],["Cost",money(cost)],cap_],[[n?"Grow it":"Build it","pl_studioDo"],["Never mind","cancel"]])}
 if(op==="studioDo"){const n=stStudio(b),cost=stM(b,n?2*n+2:3);if(n>=5)return bizNo("It can't get any better.");if(!can(cost))return poor(cost);if(yrCount("bizstudio"))return bizNo("The builders need a year between jobs.");yrBump("bizstudio");spend(cost);p.studio=n+1;return bizDone("Studio ready","Your studio is now level "+(n+1)+".")}
 // The world
 if(op==="land"){const L=STREAM.land[arg],k=p.mk[arg];if(!L)return bizNo("You can't go there.");const R=p.riv.filter(r=>stRivalIn(r,arg)).sort((x,y)=>stRivalIn(y,arg)-stRivalIn(x,arg)),big=R[0]?STREAM.rival[R[0].id][0]+" · "+stN(stRivalIn(R[0],arg)):"Nobody";
  if(!k){const cost=stLaunch(b,arg),lock=stLock(b,arg);return bizAsk(arg,"Take "+b.name+" to "+arg+". It opens about four months from now.",[["Homes online",L.hh+" million"],["Fair price",bizUnit(stCents(b,L.tol))+" a month"],["Language",L.lang+(L.lang==="English"||p.dub?"":" · subtitles would help")],["They love",list(L.love.map(x=>x.toLowerCase()))],["Biggest rival",big],["Launch cost",money(cost)],cap_],[...(lock?[]:[["Launch here","pl_landDo|"+arg]]),["Back","cancel"]],{...(lock?{warn:"You need "+stN(L.need*1e6)+" subscribers before partners in "+arg+" will talk to you."}:{})})}
  const P=stPlans(b,arg),x=stLeave(b,arg);return bizAsk(arg,k.w?"You opened here this year.":stN(stIn(k))+" subscribers, "+(stIn(k)/stRoom(b,arg)*100).toFixed(1)+"% of all subscriptions.",[["Income last year",money(k.rev||0)],["Leaving each month",(stMonth(stRate(x))*100).toFixed(1)+"%"],["Standard plan",bizUnit(stCents(b,P[1]))+" · fair is "+bizUnit(stCents(b,stTol(b,arg)))],["They love",list(L.love.map(x=>x.toLowerCase()))],["Biggest rival",big]],[["Save the price","pl_landPrice|"+arg],...(Object.keys(p.mk).length>1?[["Leave the country","pl_landOut|"+arg]]:[]),["Back","cancel"]],{meters:[["People know you",Math.round(k.a*100)],["Your pull here",Math.round(stAppeal(b,arg).a*100)]],form:[{id:"bzpm",label:"Price here",opts:[[.7,"30% lower"],[.85,"15% lower"],[1,"Like everywhere else"],[1.15,"15% higher"],[1.3,"30% higher"]],val:k.pm||1}]})}
 if(op==="landDo"){if(!STREAM.land[arg]||p.mk[arg])return bizNo("You're already there.");if(stLock(b,arg))return bizNo("You're not big enough for "+arg+" yet.");if(!stSlotsLeft(b))return bizNo("Your team can't open another country this year.");const n=stLaunch(b,arg);if(!can(n))return poor(n);stOpen(b,arg);return bizDone("Hello, "+arg,b.name+" opens in "+arg+" this year. You're now in "+Object.keys(p.mk).length+" countries.")}
 if(op==="landPrice"){const k=p.mk[arg];if(!k)return bizNo("You're not there.");const x=+v.bzpm;k.pm=[.7,.85,1,1.15,1.3].includes(x)?x:1;return bizDone("Price set","The standard plan in "+arg+" is now "+bizUnit(stCents(b,stPlans(b,arg)[1]))+" a month.")}
 if(op==="landOut")return p.mk[arg]?bizAsk("Leave "+arg+"?","Everyone there loses "+b.name+", and coming back means launching all over again.",[["Subscribers lost",stN(stIn(p.mk[arg]))]],[["Leave","pl_landOutDo|"+arg],["Stay","cancel"]]):bizNo("You're not there.");
 if(op==="landOutDo"){if(!p.mk[arg]||Object.keys(p.mk).length<2)return bizNo("That's your only country.");const n=stIn(p.mk[arg]);delete p.mk[arg];if(p.home===arg)p.home=Object.keys(p.mk).sort((x,y)=>stIn(p.mk[y])-stIn(p.mk[x]))[0];bizBrand(b,-3);return bizDone("Gone","You left "+arg+" and "+stN(n)+" subscribers behind.")}
 const area=k=>stNew(b).filter(n=>!stLock(b,n)&&(k==="all"||STREAM.land[n].reg===k)).sort((x,y)=>stLandWorth(y)/STREAM.land[y].cost-stLandWorth(x)/STREAM.land[x].cost).slice(0,stSlotsLeft(b)),bill=L=>stSum(L.map(n=>stLaunch(b,n)));
 if(op==="many"){const L=[...STREAM.regs,"all"].map(k=>[k,area(k)]).filter(x=>x[1].length>1);if(!L.length)return bizNo(stSlotsLeft(b)<2?"Your team can't open more this year.":"There's no group of countries left to open.");return bizAsk("Open several at once","One big launch party, many time zones.",[["Your team can open",stSlotsLeft(b)+" more this year"],cap_],[["Launch","pl_manyDo"],["Never mind","cancel"]],{form:[{id:"bzarea",label:"Where",opts:L.map(([k,x])=>[k,(k==="all"?"The whole world":k)+" · "+x.length+" for "+money(bill(x))]),val:L[0][0]}]})}
 if(op==="manyDo"){const L=area(v.bzarea||"all"),n=bill(L);if(!L.length)return bizNo("Nothing left to open there.");if(!can(n))return poor(n);for(const x of L)stOpen(b,x);return bizDone("Launch day","You opened in "+L.length+" countries for "+money(n)+". You're now in "+Object.keys(p.mk).length+".")}
 if(op==="dub")return bizAsk("Subtitles and dubs","People leave shows they can't follow. This covers everything you have, in every country you're in.",[["Now",STREAM.dub[p.dub][0]]],[["Save","pl_dubDo"],["Never mind","cancel"]],{form:[{id:"bzdub",label:"For other languages",opts:STREAM.dub.map((x,k)=>[k,x[0]+(k?" · about "+money(stDubCost(b,k))+" a year":"")]),val:p.dub}]});
 if(op==="dubDo"){p.dub=num(v.bzdub,2,p.dub);return bizDone("Saved",["Everyone reads lips now.","Every show gets subtitles.","Every show gets new voices."][p.dub])}
 // Rivals
 if(op==="rival"){const r=p.riv.find(r=>r.id===arg);if(!r)return bizNo("They're gone.");const D=STREAM.rival[r.id],n=stRivalPrice(b,r),mine=Object.keys(p.mk).reduce((t,k)=>t+stRivalIn(r,k),0),too=(stSubs(b)+stRivalSubs(r))/stWorld(b)>.4;return bizAsk(D[0],"One of the services you're up against.",[["Subscribers",stN(stRivalSubs(r))],["In your countries",stN(mine)],["Prices",r.lv<.9?"Slashed":D[3]>1.05?"High":D[3]<.8?"Low":"Normal"],["To buy them",money(n)],["Chance they sell",Math.round(stTake(b)*100)+"% (charm, know-how)"],cap_],[...(too?[]:[["Make an offer","pl_rivalDo|"+r.id]]),["Back","cancel"]],{meters:[["Their shows",Math.round(r.st)]],...(too?{warn:"Regulators would never allow it. Together you'd be too big."}:{})})}
 if(op==="rivalDo"){const r=p.riv.find(r=>r.id===arg);if(!r)return bizNo("They're gone.");const n=stRivalPrice(b,r);if((stSubs(b)+stRivalSubs(r))/stWorld(b)>.4)return bizNo("Regulators would never allow it.");if(!can(n))return poor(n);if(yrCount("bizrival"))return bizNo("One takeover attempt a year is all the lawyers can take.");yrBump("bizrival");if(!ch(stTake(b)))return bizNo(STREAM.rival[r.id][0]+" said no, and told the papers.");
  spend(n);let got=0;for(const k in p.mk){const x=stRivalIn(r,k)*.75,s=stSplit(b,stPlans(b,k));got+=x;p.mk[k].s=p.mk[k].s.map((y,i)=>y+x*s[i])}p.vault=Math.min(12,(p.vault||0)+r.st/40);p.riv=p.riv.filter(x=>x!==r);bizBrand(b,6);write(b.name+" bought "+STREAM.rival[r.id][0]+" for "+money(n)+".");return bizDone("It's yours",stN(got)+" of their subscribers moved to "+b.name+", and their old shows came along.")}
 // Money in
 if(op==="price"){const P=stPlans(b,p.home);return bizAsk("Plans and prices","Each country's price follows what people there can pay.",[["Standard",bizUnit(stCents(b,P[1]))+" a month"],["With ads",p.ad?bizUnit(stCents(b,P[0])):"Off"],["Premium",bizUnit(stCents(b,P[2]))]],[["Save","pl_priceDo"],["Never mind","cancel"]],{form:[{id:"bzlv",label:"Price level",opts:STREAM.price.map((x,k)=>[k,x[0]+" · standard "+bizUnit(stCents(b,stTol(b,p.home)*x[1]*(p.mk[p.home]?.pm||1)))]),val:p.price},{id:"bzad",label:"Cheap plan with ads",opts:STREAM.adload.map((x,k)=>[k,x[0]]),val:p.ad}]})}
 if(op==="priceDo"){const was=p.price;p.price=num(v.bzlv,5,p.price);const ad=num(v.bzad,3,p.ad);if(!ad&&p.ad)for(const n in p.mk){const s=p.mk[n].s;p.mk[n].s=[0,s[1]+s[0]*.7,s[2]]}p.ad=ad;return bizDone("Prices set","The standard plan is now "+bizUnit(stCents(b,stPlans(b,p.home)[1]))+" at home."+(p.price>was?" Some people will leave over it.":""))}
 if(op==="ads")return bizAsk("Yearly advertising","The more people know your name, the faster they join. It follows your income.",[["This year",money(stAdMoney(b))]],[["Save","pl_adsDo"],["Never mind","cancel"]],{form:[{id:"bzads",label:"How loud",opts:STREAM.ads.map((x,k)=>[k,x[0]+(k?" · "+money(Math.round(Math.max(stM(b,20),b.rev||0)*x[1])):"")]),val:p.mkt}],meters:[["People at home know you",Math.round((p.mk[p.home]?.a||0)*100)]]});
 if(op==="adsDo"){p.mkt=num(v.bzads,4,p.mkt);return bizDone("Saved","You'll spend about "+money(stAdMoney(b))+" on ads this year.")}
 const proC=k=>Math.round(stM(b,STREAM.promo[k][1])*Math.pow(Object.keys(p.mk).length,.8)*Math.min(6,Math.sqrt(stAud(b)))*3);
 if(op==="promo")return p.promo?bizNo(STREAM.promo[p.promo][0]+" is this year's campaign."):bizAsk("Campaign","Three months of noise. One a year, or people stop believing you.",[["Deals","Lots join, some leave when it ends"],["Billboards","No price cut"],["Come back","Fewer people leave"],cap_],[["Run it","pl_promoDo"],["Never mind","cancel"]],{form:[{id:"bzpro",label:"Which one",opts:Object.entries(STREAM.promo).map(([k,x])=>[k,x[0]+" · "+money(proC(k))]),val:"discount"}]});
 if(op==="promoDo"){const k=STREAM.promo[v.bzpro]?v.bzpro:"discount",n=proC(k);if(p.promo)return bizNo("You've had this year's campaign.");if(!can(n))return poor(n);spend(n);p.promo=k;return bizDone("Campaign booked",STREAM.promo[k][0]+" runs in spring.")}
 if(op==="sport"){const s=p.sport;if(!s||s.won!=null)return bizNo(s?.won?"You have "+s.t+" this year.":"Somebody else has the rights this year.");return bizAsk("Live sports",s.t+" is up for auction: every game in "+s.reg+" for a year. Fans join, and they don't leave mid-season.",[["Asking price",money(s.ask)],cap_],[["Send the bid","pl_sportDo"],["Skip it","cancel"]],{form:[{id:"bzbid",label:"Your bid",opts:[1,1.25,1.5].map((x,k)=>[k,money(Math.round(s.ask*x))+" · "+Math.round(stBid(k,b)*100)+"% you win"]),val:1}]})}
 if(op==="sportDo"){const s=p.sport,k=num(v.bzbid,2,1);if(!s||s.won!=null)return bizNo("The auction is over.");const n=Math.round(s.ask*[1,1.25,1.5][k]);if(!can(n))return poor(n);s.won=ch(stBid(k,b));if(!s.won)return bizNo("Somebody bid more for "+s.t+". You paid nothing.");forShow(n);return bizDone("Game on",s.t+" is live on "+b.name+" for a year.")}
 // Keeping people
 if(op==="loyal")return bizAsk("Yearly plan","Pay for a year and save. People who paid ahead rarely leave.",[["People leaving","−20%"],["Income per person","−7%"]],[[p.loyal?"Stop offering it":"Offer it","pl_loyalDo"],["Back","cancel"]]);
 if(op==="loyalDo"){p.loyal=p.loyal?0:1;return bizDone("Saved",p.loyal?"People can now pay by the year.":"The yearly plan is gone.")}
 if(op==="help")return bizAsk("Support team","Real people who answer within a minute.",[["People leaving","−12%"],["Costs","2% of income"]],[[p.help?"Let them go":"Hire them","pl_helpDo"],["Back","cancel"]]);
 if(op==="helpDo"){p.help=p.help?0:1;return bizDone("Saved",p.help?"Somebody finally picks up the phone.":"Callers get music now.")}
 if(op==="rules")return bizAsk("House rules","Small print that decides who stays, and what they say about you.",[["Sharing","Stricter means more sign-ups, more anger"],["Cancelling","Harder means fewer leave, worse name"]],[["Save","pl_rulesDo"],["Never mind","cancel"]],{form:[{id:"bzshr",label:"Password sharing",opts:STREAM.share.map((x,k)=>[k,x[0]]),val:p.share},{id:"bzquit",label:"Cancelling",opts:STREAM.quit.map((x,k)=>[k,x[0]]),val:p.quit}]});
 if(op==="rulesDo"){const q=p.quit;p.share=num(v.bzshr,2,p.share);p.quit=num(v.bzquit,2,p.quit);if(p.quit===2&&q!==2)add("karma",-6);return bizDone("Saved","Sharing: "+STREAM.share[p.share][0].toLowerCase()+". Cancelling: "+STREAM.quit[p.quit][0].toLowerCase()+".")}
 // The app
 if(op==="app"){const x=STREAM.app[arg];if(!x)return bizNo("That isn't available.");if(p.app[arg])return bizAsk(x[0],"Built and running.",[["What it does",x[2]]],[["Back","cancel"]]);const n=stM(b,x[1]);return bizAsk(x[0],"Your engineers would build it this year.",[["What it does",x[2]],["Cost",money(n)],["To keep it going",money(stM(b,.35))+" a year"],cap_],[["Build it","pl_appDo|"+arg],["Never mind","cancel"]])}
 if(op==="appDo"){const x=STREAM.app[arg];if(!x||p.app[arg])return bizNo("You already have that.");const n=stM(b,x[1]);if(!can(n))return poor(n);spend(n);p.app[arg]=1;return bizDone("Launched",x[0]+": "+x[2].toLowerCase()+".")}
 if(op==="host")return bizAsk("Streaming supplier","Who carries your shows to people's screens. "+STREAM.host[p.host][4],[["Now",STREAM.host[p.host][0]],["Chance of a crash",Math.round(stCrash(b)*100)+"% a year"]],[["Save","pl_hostDo"],["Never mind","cancel"]],{meters:[["No buffering",stSvcBar(b)]],form:[{id:"bzhost",label:"Supplier",opts:STREAM.host.map((x,k)=>[k,x[0]+" · cost "+Math.round(x[1]*100)+"% · quality "+Math.round(x[2]*100)]),val:p.host}]});
 if(op==="hostDo"){p.host=num(v.bzhost,2,p.host);return bizDone("Contract signed",STREAM.host[p.host][0]+". "+STREAM.host[p.host][4])}
 if(op==="dc"){const n=stM(b,45);return bizAsk("Data centers","Your own machines carry 5 million people each, for less than half the price. They take a year to build.",[["You have",p.dc+(p.dcNew?" · "+p.dcNew+" being built":"")],["They carry",Math.round(stOwnShare(b)*100)+"% of your people"],["Cost",money(n)],["To run",money(stM(b,2))+" a year each"],cap_],[["Build one","pl_dcDo"],["Never mind","cancel"]])}
 if(op==="dcDo"){const n=stM(b,45);if(!can(n))return poor(n);if((p.dcNew||0)>=5)return bizNo("Five at a time is all anyone can build.");spend(n);p.dcNew=(p.dcNew||0)+1;return bizDone("Digging","It opens next year.")}
 return bizNo("That isn't available.")}
const stCents=(b,x)=>Math.max(.01,Math.round(x*stU(b)*100)/100),stLoves=g=>Object.keys(STREAM.land).filter(n=>STREAM.land[n].love.includes(g)),stSvcBar=b=>clamp(Math.round((stService(b)-.8)*500));
const stDubCost=(b,k)=>Math.round(stM(b,.35)*STREAM.dub[k][1]*new Set(Object.keys(b.play.mk).map(n=>STREAM.land[n].lang).filter(x=>x!=="English")).size*(1+STREAM.size[b.play.lib][1]/300));
// ---- Screens ----
const stRow=(x,title,sub,icon,art,o={})=>bizRow("pl_"+x,title,sub,icon,{art,...o}),stGo=(x,title,sub,art,o={})=>li({a:"go",x,nav:true,icon:"film",art,title,sub,...o});
// Monthly share of people leaving, over every country, by size.
const stNowRate=b=>{const L=Object.keys(b.play.mk),w=n=>stIn(b.play.mk[n])+1000;return stMonth(L.reduce((t,n)=>t+stRate(stLeave(b,n))*w(n),0)/L.reduce((t,n)=>t+w(n),0))};
function stScreen(b){const p=b.play,n=stSubs(b),live=Object.keys(p.mk).length,end=p.titles.filter(t=>!t.mine&&t.left===1).length,s=p.sport;
 return sec("Your service")+stRow("subs","Subscribers",stN(n)+" · number "+stRank(b)+" in the world","people","viewership")+stGo("bizworld","World",live+" "+(live===1?"country":"countries")+" · "+stNew(b).length+" left to open","globe")+stGo("bizrivals","Rivals","Who you're up against","tl26_530")+stGo("bizchurn","Keep People",(stNowRate(b)*100).toFixed(1)+"% leave each month","heart_plus")
 +sec("What's on")+stGo("bizshows","Shows and Films",p.titles.length+" big titles"+(end?" · "+end+" about to run out":""),"tv")+stGo("bizoffers","License a Hit",p.offers.length+" on the market","tl26_291")+stGo("bizorig","Originals",p.prod.length?p.prod.length+" being filmed":"Make your own","clapperboard")+stRow("shelf","The Shelf",STREAM.size[p.lib][1]+" "+STREAM.shelf[p.shelf][0].toLowerCase()+" · "+money(stLibCost(b))+" a year","film","tl26_339")+stRow("mgr","Licensing Manager",p.mgr?STREAM.mgr[p.mgr][0]+", signs shows for you":"Not hired · renewals: "+STREAM.renew[p.renew].toLowerCase(),"id","contract")
 +stRow("sport","Live Sports",s?.won?s.t+" is yours this year":s?.won===false?"Lost this year's auction":s?s.t+" · "+s.reg:"Nothing on offer","run","tl26_471",{off:!s||s.won===false})
 +sec("Money and people")+stRow("price","Plans and Prices",STREAM.price[p.price][0]+" · standard "+bizUnit(stCents(b,stPlans(b,p.home)[1])),"coin","tl26_469")+stRow("ads","Yearly Advertising",p.mkt?money(stAdMoney(b)):"None","megaphone","publicity_stunt")+stRow("promo","Campaign",p.promo?STREAM.promo[p.promo][0]:"One a year","party","gift",{off:!!p.promo})+stGo("bizapp","App and Servers",STREAM.host[p.host][0],"tl26_054",{bar:stSvcBar(b)})}
const stOk=()=>{const b=C().biz;return b?.ind==="streaming"&&!b.run&&bizPlayOn(b)?b:null};
const stTitleRow=(b,t)=>stRow("title|"+t.id,t.t,t.mine?(t.film?"Film":"Season "+(t.sn||1))+(t.earn?" · "+money(t.earn)+" last year":" · new"):(t.left===1?"Runs out this year":t.left+" years left")+(t.earn?" · "+money(t.earn)+" last year":""),"film",STREAM.genre[t.g],{t2:"("+t.g+")",bar:Math.round(t.q*stFresh(t))});
function bizShowsScreen(){const b=stOk();if(!b)return bizScreen();const p=b.play,S_=L=>L.sort((x,y)=>(y.earn||0)-(x.earn||0)).map(t=>stTitleRow(b,t)).join(""),end=p.titles.filter(t=>!t.mine&&t.left===1),lic=p.titles.filter(t=>!t.mine&&t.left>1),own=p.titles.filter(t=>t.mine);
 return{title:"Shows and Films",html:card(null,`<div class="muted">The bar is how strong a title still is. Everything fades with age, so keep new things coming.</div>`)+(end.length?sec("License runs out this year")+S_(end):"")+(own.length?sec("Your originals")+S_(own):"")+(lic.length?sec("Licensed")+S_(lic):"")+(p.titles.length?"":card(null,"Nothing but the shelf. License a hit or make your own."))}}
function bizOffersScreen(){const b=stOk();if(!b)return bizScreen();const p=b.play;return{title:"License a Hit",html:card(null,il("Company capital",money(b.capital))+`<div class="muted">New shows come up every year. The bigger your audience, the more they ask.</div>`)+sec("On the market")+(p.offers.slice().sort((x,y)=>y.q+y.pop-x.q-x.pop).map(x=>stRow("offer|"+x.id,x.t,money(stFee(b,x,1))+" a year"+(x.own?" · yours":x.star?" · a legend":""),"film",STREAM.genre[x.g],{t2:"("+x.g+")",bar:x.q})).join("")||card(null,"Nothing left this year."))}}
function bizOrigScreen(){const b=stOk();if(!b)return bizScreen();const p=b.play,own=p.titles.filter(t=>t.mine);return{title:"Originals",html:stRow("make","Make an Original",stSlots(b)-p.prod.length+" more this year","spark","clapperboard",{off:p.prod.length>=stSlots(b)})+stRow("studio",stStudio(b)?"Your Studio":"Build a Studio",stStudio(b)?"Level "+stStudio(b)+" of 5":"Better shows for less","home","tl26_487",{bar:stStudio(b)?stStudio(b)*20:null})+(p.prod.length?sec("Filming now")+p.prod.map(x=>card(null,il(x.t+(x.film?"":", season "+x.sn),"Next year")+il(x.g+(x.film?" film":" series"),money(x.cost)))).join(""):"")+(own.length?sec("Yours forever")+own.sort((x,y)=>(y.earn||0)-(x.earn||0)).map(t=>stTitleRow(b,t)).join(""):card(null,`<div class="muted">Your own shows never run out, play in every country and can win awards.</div>`))}}
function bizWorldScreen(){const b=stOk();if(!b)return bizScreen();const p=b.play,live=Object.keys(p.mk).sort((x,y)=>stIn(p.mk[y])-stIn(p.mk[x])),pct=n=>stIn(p.mk[n])/stRoom(b,n)*100,left=stNew(b);
 return{title:"World",html:card(null,il("Your countries",live.length+" of "+Object.keys(STREAM.land).length)+il("Subscribers",stN(stSubs(b)))+il("You can open",stSlotsLeft(b)+" more this year"))+(left.length>2?stRow("many","Open Several at Once","A whole region in one go","globe","plane_jet"):"")+stRow("dub","Subtitles and Dubs",["Off","Subtitles on","Dubbed voices"][p.dub],"chat","tl26_193")+sec("You're in")+live.map(n=>stRow("land|"+n,n,p.mk[n].w?"Opening this year":stN(stIn(p.mk[n]))+" · "+pct(n).toFixed(pct(n)<10?1:0)+"% of the market","globe","globe",{bar:Math.min(100,Math.round(pct(n)*2))})).join("")
 +STREAM.regs.map(r=>{const L=left.filter(n=>STREAM.land[n].reg===r).sort((x,y)=>stLandWorth(y)-stLandWorth(x));return L.length?sec(r)+L.map(n=>stRow("land|"+n,n,stLock(b,n)?"Needs "+stN(STREAM.land[n].need*1e6)+" subscribers":money(stLaunch(b,n))+" · "+STREAM.land[n].hh+" million homes","globe","map_pin",stLock(b,n)?{end:"🔒"}:{})).join(""):""}).join("")}}
function bizRivalsScreen(){const b=stOk();if(!b)return bizScreen();const L=[...b.play.riv.map(r=>[r,stRivalSubs(r)]),[null,stSubs(b)]].sort((x,y)=>y[1]-x[1]),top=L[0][1]||1;return{title:"Rivals",html:L.map(([r,n],k)=>stRow(r?"rival|"+r.id:"subs",(k+1)+". "+(r?STREAM.rival[r.id][0]:b.name),stN(n)+" subscribers"+(r&&r.lv<.9?" · price cuts":""),"tv",r?"tv":"fame_star",{bar:Math.max(2,Math.round(n/top*100))})).join("")}}
// Why people leave, worst first, and what you can do about it.
function bizChurnScreen(){const b=stOk();if(!b)return bizScreen();const p=b.play,w=Object.keys(p.mk).map(n=>[stLeave(b,n),stIn(p.mk[n])+1000]),t=w.reduce((s,x)=>s+x[1],0),av=k=>w.reduce((s,[x,n])=>s+x[k]*n,0)/t,B=[["Your shows",(1.6-av("shows"))*100],["Your prices",(2.2-av("price"))*100/1.4],["No buffering",(1.4-av("service"))*250],["Calm rivals",(1.3-av("rivals"))*333],["Your perks",(1.4-av("you"))*125]].map(([k,x])=>[k,clamp(Math.round(x))]);
 return{title:"Keep People",html:card(null,il("Leave each month",(stNowRate(b)*100).toFixed(1)+"%")+(p.last?il("Left last year",stN(p.last.left)):"")+B.map(([k,x])=>statRow(k,x)).join("")+`<div class="muted">Low bars are why people cancel.</div>`)+sec("What you can do")+stRow("loyal","Yearly Plan",p.loyal?"On · fewer leave, a bit less income":"Off","coin","tl26_470")+stRow("help","Support Team",p.help?"Answering calls":"Not hired","chat","job_receptionist")+stRow("rules","House Rules","Sharing: "+STREAM.share[p.share][0].toLowerCase(),"doc","contract")+stRow("app|recs",STREAM.app.recs[0],p.app.recs?"Running":STREAM.app.recs[2],"spark","brain")+stRow("app|offline",STREAM.app.offline[0],p.app.offline?"Running":STREAM.app.offline[2],"phone","suitcase")+stRow("promo","Campaign",p.promo?STREAM.promo[p.promo][0]:"One a year","party","gift",{off:!!p.promo})+stRow("price","Plans and Prices",STREAM.price[p.price][0],"coin","tl26_469")}}
function bizAppScreen(){const b=stOk();if(!b)return bizScreen();const p=b.play;return{title:"App and Servers",html:card(null,il("Homes you can reach",Math.round(stReach(b)*100)+"%")+statRow("No buffering",stSvcBar(b)))+stRow("host","Streaming Supplier",STREAM.host[p.host][0]+" · "+Math.round(stCrash(b)*100)+"% crash risk","globe","tl26_532")+stRow("dc","Data Centers",p.dc?p.dc+" · carry "+Math.round(stOwnShare(b)*100)+"% of your people":"Your own machines","home","tl26_049")+sec("The app")+Object.entries(STREAM.app).map(([k,x])=>stRow("app|"+k,x[0],p.app[k]?"Built · "+x[2].toLowerCase():money(stM(b,x[1]))+" · "+x[2].toLowerCase(),"phone",x[3],p.app[k]?{end:"✓"}:{})).join("")}}
// For testing: makes the service any size. If it's too big for its countries it opens the rest, and rivals make room.
function stForce(b,want){const p=b.play,L=()=>Object.keys(p.mk),room=()=>stSum(L().map(n=>stRoom(b,n)));if(want>room()*.4)for(const n of stNew(b))p.mk[n]={s:[0,0,0],a:.3};const share=want/room();
 for(const n of L()){const x=stRoom(b,n)*share,riv=stSum(p.riv.map(r=>stRivalIn(r,n))),left=stRoom(b,n)-x;p.mk[n]={...p.mk[n],s:[x*.4,x*.45,x*.15],a:Math.max(p.mk[n].a,Math.min(.9,.2+share*2))};delete p.mk[n].w;if(riv>left)for(const r of p.riv)if(r.s[n])r.s[n]*=left/riv}
 b.rev=stYear(b,bizMarket(),false).sales;b.capital=Math.max(b.capital,Math.round(b.rev*.3));return b.name+" has "+stN(stSubs(b))+" subscribers and is number "+stRank(b)+" in the world."}
BIZ_PLAY.streaming={
 matters:"hit shows, new countries, people who stay",goods:"Shows, servers and ads",prod:["the app","the premium plan"],fixed:1,seed:.6,names:()=>pick(STREAM.word)+pick(STREAM.end),skip:["shortage","pricewar","recall","bigorder","copycat","abroad","theft","fire","neighbors","viral"],
 form:v=>[{id:"bzkind",label:"Known for",opts:Object.entries(STREAM.kind).map(([k,x])=>[k,x[0]+(x[1].length?" · "+x[1].join(", ").toLowerCase():"")]),val:v.bzkind||"all"}],
 start:(b,k)=>stStart(b,k),screen:stScreen,act:stAct,year:stSettle,auto:()=>{},rent:b=>1+(b.rev||0)/stM(b,300),
 // Bigger prompts, costs and debts for a bigger service. Wages follow income too.
 size:b=>Math.pow(1+(b.rev||0)/stM(b,30),.8),pay:b=>.42+(b.rev||0)/stM(b,130),
 plan:b=>{const y=stYear(b,bizMarket(),false);return{rev:y.sales,cogs:y.costs}},
 assets:b=>Math.round(stSubs(b)*35*stU(b)+b.play.titles.reduce((t,x)=>t+(x.mine?(x.spent||0)*.25*stFresh(x):0),0)+stM(b,15)*b.play.dc),
 cut:b=>{b.up=clamp(bizUp(b)-6);for(const n in b.play.mk)b.play.mk[n].a*=.95},
 dev:{s1:["1M subscribers",b=>stForce(b,1e6)],s50:["50M subscribers",b=>stForce(b,5e7)],top:["Make it number 1",b=>stForce(b,Math.max(0,...b.play.riv.map(stRivalSubs))*1.1)],world:["Open every country",b=>{for(const n of stNew(b))b.play.mk[n]={s:[0,0,0],a:.3};return"Open in all "+Object.keys(b.play.mk).length+" countries."}],
  offers:["New shows to license",b=>{stOffers(b);return b.play.offers.length+" new shows are up for license."}],hit:["Release a hit now",b=>{stRelease(b,{t:stOwnName(b,"Drama",0),g:"Drama",film:0,bud:2,star:1,sn:1,cost:0});const t=b.play.titles.at(-1);t.q=92;t.pop=95;return t.t+" is out, with a quality of 92."}],expire:["Licenses end this year",b=>{const L=b.play.titles.filter(t=>!t.mine);for(const t of L)t.left=1;return L.length+" licenses end when this year does."}],
  war:["Rival price war",b=>{for(const r of b.play.riv)r.lv=.7;return"Every rival cut its prices by 30%."}],crash:["Crash next year",b=>{b.play.boom=1;return"The servers will crash next year."}]},
 sale:L=>["Subscribers / countries","About "+stN(L.locs*190000)+" / 1"],
 tip:b=>{const p=b.play,home=stAppeal(b,p.home).a,x=stLeave(b,p.home);return home<.6?"There isn't enough to watch. Add a hit, or a bigger shelf.":x.price>1.35?"You charge more than people think it's worth.":!p.app.phone||!p.app.tv?"You're missing an app that half of your customers would use.":(p.mk[p.home].a)<.3?"Hardly anybody knows your name yet. Advertise more.":stNowRate(b)>.045?"Too many people leave. Open Keep People and fix the lowest bar.":Object.keys(p.mk).length<4&&b.capital>stM(b,6)?"You've outgrown one country. Launch in another.":!p.titles.some(t=>t.mine)?"Licenses run out. Shows you make yourself don't.":p.dub===0&&Object.keys(p.mk).some(n=>STREAM.land[n].lang!=="English")?"Half of your audience can't understand your shows. Add subtitles.":"Keep new shows coming and open one more country."},
 prompts:[
  {id:"st_leak",need:"p:streaming",t:"The ending got out",x:"Somebody at {co} posted the last episode of your biggest show, three weeks early.",c:[{b:"Release it tonight",p:.6,ps:"perf",ok:{t:"The whole world stayed up to watch. It looked planned.",subs:.04,brand:8,stress:3},bad:{t:"The servers gave up before the credits.",subs:-.03,brand:-5,stress:6}},{b:"Hunt the leaker",r:"morale down",ok:{t:"It was an intern named Todd. It is always a Todd.",mor:-8,stress:3}},{b:"Film a new ending",r:"brand up",cost:.03,ok:{t:"Now there are two endings and people argue about both.",brand:9,subs:.01}}]},
  {id:"st_star",need:"p:streaming",t:"Your star wants double",x:"The lead of your most loved show won't come back to {co} without a raise.",c:[{b:"Pay it",r:"fans stay",cost:.035,ok:{t:"The star is back and has a bigger trailer than you do.",brand:3,mor:-2}},{b:"Talk them down",p:.5,ps:"charm",ok:{t:"You settled for a nice watch and a producer credit.",brand:4,mood:3},bad:{t:"They quit during dinner. They took the bread.",subs:-.03,brand:-6}},{b:"Write them out",p:.4,ps:"smarts",ok:{t:"The death scene was the most watched minute of the year.",subs:.03,brand:6},bad:{t:"Fans mailed you eleven thousand sad letters.",subs:-.04,brand:-8,mood:-3}}]},
  {id:"st_cancel",need:"p:streaming",t:"Fans are camping outside",x:"{co} was about to drop a small show. Forty people in capes disagree.",c:[{b:"Give it one more season",r:"brand and karma up",cost:.02,ok:{t:"They cried, hugged you and went home to wash the capes.",brand:9,karma:4,mood:3}},{b:"Bring them coffee, drop it anyway",p:.5,ps:"charm",ok:{t:"They said it was very good coffee.",karma:2},bad:{t:"The video of you with the coffee tray did not help.",brand:-7,mood:-2}},{b:"Turn on the sprinklers",r:"karma down",ok:{t:"Capes get very heavy when wet.",karma:-6,brand:-6}}]},
  {id:"st_true",need:"p:streaming",t:"The true story wasn't",x:"A man says the crime series on {co} made him look guilty. He has a lawyer and a point.",c:[{b:"Settle and apologize",r:"karma up",cost:.04,ok:{t:"He got a check and a very small on-screen apology.",karma:5,brand:-1}},{b:"See him in court",p:.5,ps:"smarts",ok:{t:"The judge had watched all eight episodes and loved them.",brand:3,stress:4},bad:{t:"The judge had also watched all eight episodes.",cap:-.09,brand:-8,stress:6}},{b:"Offer him his own show",p:.45,ps:"charm",ok:{t:"\"Not Guilty, with Gary\" is somehow a hit.",subs:.02,brand:7},bad:{t:"He took the meeting, and recorded it.",brand:-9}}]},
  {id:"st_autoplay",need:"p:streaming",t:"One more episode",x:"{n} found that hiding the stop button keeps people watching two hours longer.",c:[{b:"Hide the button",r:"fewer leave, karma down",ok:{t:"Nobody in the country slept properly this year.",subs:.03,karma:-7,brand:-3}},{b:"Leave it alone",r:"karma up",ok:{t:"People went to bed and thanked nobody.",karma:4}},{b:"Add a bedtime reminder",r:"brand up",cost:.005,ok:{t:"Parents love you. Teenagers do not.",brand:8,karma:3}}]},
  {id:"st_bundle",need:"p:streaming",t:"A phone company calls",x:"They want to give {co} away free with every phone contract.",c:[{b:"Sign the deal",r:"many join, less money each",ok:{t:"Your numbers jumped overnight. So did the calls about passwords.",subs:.08,rev:-.03,stress:3}},{b:"Ask for full price",p:.45,ps:"charm",ok:{t:"They paid it. You kept a straight face until the elevator.",subs:.07,cap:.03,mood:4},bad:{t:"They signed with a rival before lunch.",subs:-.02}},{b:"Say no",r:"brand up",ok:{t:"You're worth paying for. You said that out loud.",brand:4}}]},
  {id:"st_censor",need:"p:streaming",t:"A minister has notes",x:"A government wants one scene cut from a show on {co}, or no license next year.",c:[{b:"Cut the scene",r:"easy, brand −8",ok:{t:"Everyone went looking for the missing scene and found it.",brand:-8,karma:-3}},{b:"Refuse",p:.5,ps:"brand",ok:{t:"They backed down. The scene is on T-shirts now.",brand:12,karma:5,fame:2},bad:{t:"You were switched off there for three months.",subs:-.05,brand:5,karma:4,stress:5}},{b:"Send a very long legal letter",cost:.015,r:"nothing changes",ok:{t:"They are still reading it.",stress:1}}]},
  {id:"st_ai",need:"p:streaming",t:"A script with no writer",x:"{n} says a computer can write a whole season for {co} by Friday.",c:[{b:"Let it",p:.3,ps:"smarts",ok:{t:"Critics called it \"strangely moving\". Nobody told them.",cap:.05,brand:3,mor:-4},bad:{t:"Everyone in episode four is named Karen, including the horse.",brand:-12,mor:-6}},{b:"Hire more writers",r:"morale and brand up",cost:.02,ok:{t:"They were so happy that they finished a day early.",mor:10,brand:6,karma:3}},{b:"Use it for the boring emails",r:"performance up",ok:{t:"Meetings are down by half.",perf:5}}]}
 ]};

// ===== Movie director: its own special career, linked to acting. Swift twin: Directing.swift. Tables go to world.json as DIR. =====
const DIR={
 tier:["Short film","Indie film","Studio film","Blockbuster"],
 // What a project of each size asks for: [reputation, film craft, features released]
 need:[[0,0,0],[8,15,0],[35,35,1],[65,55,3]],
 // What an actor is like: [id, known for, crew morale, performance, star power]
 quirk:[["pro","Always on time",4,2,0],["star","Wants the biggest trailer",-7,0,8],["method","Never breaks character",-4,6,0],["fan","A huge online following",0,0,6],["wild","Late most mornings",-4,4,2],["kind","The crew adores them",8,0,0],["shy","Hates interviews",2,4,-6],["steady","Never needs a second take",0,3,0]],
 film:{
  Action:[["The Last Gear","A retired getaway driver has one night to outrun three cities."],["Hard Landing Club","Four grounded pilots steal back their own plane."],["Knuckle Season","A dockside boxer takes on the men who own the docks."],["Sixty Floors Down","The elevator stops. Someone in it is a thief."],["Red Flag Summer","Lifeguards stumble onto a smuggling ring."],["Detonate Gently","A nervous bomb expert is paired with a reckless one."],["The Ferry Job","A heist on a boat that never stops moving."]],
  "Sci-fi":[["Weather for Two Moons","A forecaster on a new world falls behind the storms."],["The Quiet Orbit","A station crew hears knocking from outside."],["Borrowed Gravity","A repair pilot sells minutes of weightlessness."],["Tomorrow's Janitor","He cleans up the mistakes of people who time travel."],["Glass Harvest","Farmers on a dry planet grow something that listens."],["Nine Copies of Ada","One of them is the original. None of them agree."],["Salt Engine","The last ship runs on seawater and stubbornness."]],
  Fantasy:[["The Thimble Crown","The smallest kingdom in the world goes to war."],["Moth Court","A tailor sews for a queen who only appears at night."],["A Dragon in Probate","A lawyer has to divide up a hoard."],["The Bridge Troll's Daughter","She collects the toll and wants to leave."],["Winter Owes Me","A baker makes a bargain with the cold."],["The Ninth Lantern","Eight have gone out. The village would like to keep the last."],["Foxglove and Iron","A blacksmith is hired to cage a forest."]],
  Adventure:[["The Map Eater","A goat swallows the only copy of a treasure map."],["North of Every Road","Two sisters walk home across a frozen coast."],["Captain Nobody","A ship's cook takes the wheel."],["The Paper River","A mail carrier has to reach a town that moved."],["Seven Knots","A rope maker holds the key to a lost bay."],["Under Kettle Mountain","A school trip takes the wrong tunnel."],["The Parrot Knows","It speaks a language nobody has used in 300 years."]],
  Horror:[["Don't Answer Upstairs","The phone rings in a house with one floor."],["The Guest List","Every name on it has already died."],["Milk Teeth","A dentist finds the same tooth in every patient."],["Room Service","She ordered nothing. It keeps coming."],["The Long Hallway","It was shorter yesterday."],["Harvest Choir","The village only sings when someone leaves."],["Your Turn to Hide","The children stopped looking an hour ago."]],
  Thriller:[["The Night Clerk's Alibi","He was at the desk. The tape says otherwise."],["Paid in Full","A stranger pays off her debts and asks for one favor."],["The Second Passenger","The taxi driver is sure two people got in."],["Low Tide","A body appears twice a day."],["Exit Interview","The company won't let her resign."],["The Interpreter's Mistake","One wrong word starts a manhunt."],["Dial Tone","A payphone rings for the same man every Friday."]],
  Mystery:[["Murder at the Bake Table","The winning cake was the weapon."],["The Clockmaker's Third Hand","Every clock in town stops at a different time."],["Who Buried the Piano","And why did they tune it first?"],["The Lighthouse Ledger","A keeper wrote down every ship, even the ones that never came."],["Eleven Umbrellas","Ten guests came to dinner. It wasn't raining."],["The Vicar's Poker Night","Someone at the table is bluffing about more than cards."],["A Stain on the Atlas","A librarian follows a trail of ink."]],
  Crime:[["Small Change","Two parking attendants skim a fortune in coins."],["The Accountant's Funeral","Everyone came to make sure."],["Honest Eddie's Last Lie","A used-car dealer testifies."],["The Laundry on Vine Street","It really does wash clothes, too."],["Crooked Sunday","A family of thieves takes one day off."],["The Informant's Garden","He grows roses and gives up names."],["Half the Take","The other half is still looking for her."]],
  Western:[["Dry Spell at Marlow Creek","A sheriff guards the last well for 100 miles."],["The Widow Pike","She inherits a ranch and everyone who wants it."],["Four Spent Shells","A gunsmith tries to make amends."],["The Undertaker Rides Out","Business is slow, so he goes looking."],["Sundown Tax","A clerk collects what the outlaws owe."],["A Horse Named Trouble","Nobody can ride it. Everybody bets."],["The Honest Cardsharp","He only cheats people who deserve it."]],
  Drama:[["The Year of Small Repairs","A handyman fixes everything but his family."],["What the River Kept","A town votes on whether to flood itself."],["Second Violin","She has played beside her rival for 30 years."],["Leaving the Porch Light On","A father waits, and the bulb keeps burning out."],["The Substitute","A teacher takes a class nobody else will."],["Everything but the House","Three siblings divide up a life."],["The Last Shift","A factory closes, one worker at a time."]],
  Romance:[["Two Tickets to Nowhere","Strangers get stuck at the same tiny station."],["The Wrong Wedding","He gives a perfect toast to people he's never met."],["Letters to Apartment 9","They were for the last tenant. She answers anyway."],["Slow Dance in the Laundromat","It takes 40 minutes to fall in love."],["The Florist's Mistake","The card went out with the wrong roses."],["Same Time Next Tide","They meet on one beach, one day a year."],["Good Morning, Stranger","Two night-shift workers share one bed and never meet."]],
  Comedy:[["My Boss Is a Parrot","It was a clerical error, and he's very good at it."],["The Worst Best Man","He lost the ring, the groom and the church."],["Neighborhood Watch Out","Five retirees declare war on a raccoon."],["Employee of the Decade","He hasn't worked there since spring."],["Three Weddings and a Food Truck","The caterer has one oven and no plan."],["Couch to Coma","A lazy man accidentally enters a marathon."],["The HOA Constrictor","A snake gets elected to the homeowners' board."]],
  Family:[["The Goat Who Ran for Mayor","And the kid who ran the campaign."],["Grandpa's Rocket Shed","It wasn't a hobby."],["The Lost Sock Kingdom","Behind the dryer, a war is brewing."],["Snow Day Forever","Two brothers break winter."],["Pancake the Brave","A very small dog takes a very big trip."],["The Moon Is Out of Batteries","A girl knows where the spares are."],["Library After Dark","The books have been waiting all day to talk."]],
  Medical:[["The Third Opinion","A country doctor disagrees with everyone, and she's right."],["Ward Nine","Nobody has checked out in a year."],["A Steady Hand","A surgeon hides a tremor."],["The Night Pharmacist","He knows everyone's secrets by dosage."],["Do No Harm Tonight","One ambulance, one storm, four calls."],["The Healing Season","A clinic at the end of the last paved road."],["Side Effects May Include","A drug trial works a little too well."]]},
 show:{
  Action:[["Harbor Patrol Nine","The bay never sleeps, and neither do they."],["The Extraction Desk","They bring people home. Quietly."],["Breakneck","A stunt team solves crimes between shoots."]],
  "Sci-fi":[["Outpost Kettering","A colony with 400 people and one secret."],["The Memory Exchange","Sell a bad day, buy a better one."],["Slower Than Light","A family grows old on a very long flight."]],
  Fantasy:[["The Hollow Thrones","Five heirs, four chairs."],["Witch of the Night Bus","She rides until someone needs her."],["The Cartographer's War","Whatever she draws becomes true."]],
  Adventure:[["Salvage Queens","Two divers and a very old map."],["The Long Portage","A canoe race with no finish line."],["Compass Rose","An orphanage that travels by train."]],
  Horror:[["Hollowbrook Lane","Every house on the street remembers."],["The Sleep Clinic","The patients all have the same dream."],["Static","A late-night radio host gets a caller from tomorrow."]],
  Thriller:[["The Witness House","Six strangers in hiding. One isn't."],["Clearance","An archivist reads something she shouldn't."],["The Quiet Partner","He never signed anything. He owns it all."]],
  Mystery:[["Magpie & Finch","Two rival detectives share an office and a kettle."],["The Tidewater Files","Every case washes up on the same beach."],["Miss Oakes Investigates","The school librarian misses nothing."]],
  Crime:[["Bellwether","A family business with a second set of books."],["Precinct at Low Ebb","Budget cuts, cold coffee, colder cases."],["The Fence","She buys what the city steals."]],
  Western:[["Copper Line","The railroad is coming, and nobody asked."],["Mercy, Population 61","A town small enough for everyone to hold a grudge."],["The Long Fence","Two ranches, one creek."]],
  Drama:[["The Harlows of Pine Street","Three generations, one kitchen table."],["Union Station","Lives cross on platform four."],["Everyone We Kept","A foster home, 20 years later."]],
  Romance:[["The Understudies","On stage they're in love. Backstage it's complicated."],["Harvest Moon Inn","Every guest arrives alone."],["Plus One","A wedding a week, and always the same table."]],
  Comedy:[["Night Desk","The worst hotel in town has the best staff."],["Parents of the Year","They lost the trophy, and the kid."],["Mildly Haunted","The ghost would like fewer roommates."]],
  Family:[["Puddle Street","The smallest detectives on the block."],["The Bumble Bakery","Every cake has a problem to solve."],["Captain Cardboard","The box is a spaceship. Obviously."]],
  Medical:[["St. Alder's","The night shift holds the hospital together."],["Rural Route Clinic","One doctor, 900 square miles."],["Triage","The first ten minutes decide everything."]]},
 // The five budget sliders. scale: how much of the budget it takes to look good.
 part:["Visual effects","Sets and costumes","Camera and lighting","Music and sound","Marketing"],scale:[.2,.17,.17,.1,.16],
 // What each genre's audience cares about, in the order above, without marketing. Each row adds up to 100.
 want:{Action:[45,8,35,12],"Sci-fi":[55,20,12,13],Fantasy:[42,38,8,12],Adventure:[25,30,35,10],Horror:[17,13,22,48],Thriller:[4,10,46,40],Mystery:[2,48,33,17],Crime:[4,33,48,15],Western:[2,50,30,18],Drama:[1,20,52,27],Romance:[1,37,24,38],Comedy:[4,30,43,23],Family:[36,32,7,25],Medical:[6,54,28,12]},
 praise:[["The effects were all anyone talked about.","Nobody could tell what was real."],["You could almost smell the sets.","The costumes got their own round of applause."],["Every frame could hang on a wall.","The camera work gave people chills."],["People left humming the score.","The sound shook the seats in the best way."]],
 pan:[["The effects looked like a school project.","You could see the strings."],["The castle was clearly cardboard.","Everyone seemed to share one costume."],["Half of it was too dark to see.","The camera shook even when nothing was happening."],["The music sounded like a phone on hold.","Nobody could hear the big speech."]],
 // How a story is told: [name, studio appeal, quality, genres it suits]
 tone:[["Crowd-pleasing",9,-3,["Action","Family","Comedy","Romance","Adventure"]],["Dark",-6,3,["Horror","Thriller","Crime","Mystery"]],["Tender",0,2,["Drama","Romance","Family","Medical"]],["Strange",-10,4,["Sci-fi","Fantasy","Horror","Comedy","Mystery"]],["Playful",5,0,["Comedy","Family","Adventure","Romance","Fantasy"]],["Gritty",-1,2,["Crime","Western","Thriller","Medical","Drama","Action"]],["Epic",6,0,["Fantasy","Sci-fi","Adventure","Western","Action"]]],
 theme:{Action:["Revenge","Loyalty","One last job","Man against machine"],"Sci-fi":["First contact","Life far from home","Machines that feel","The end of the world"],Fantasy:["A stolen crown","Magic with a price","Unlikely heroes","A forgotten god"],Adventure:["Lost treasure","Finding the way home","Surviving the wild","A race against rivals"],Horror:["A haunted house","Something in the woods","Family secrets","Who can you trust?"],Thriller:["Nobody believes you","A hidden identity","Blackmail","Running out of time"],Mystery:["A locked room","Small-town secrets","An old crime","The unreliable witness"],Crime:["Honor among thieves","A crooked city","Going straight","Brothers in crime"],Western:["Frontier justice","A dying town","The last outlaw","Land and greed"],Drama:["Forgiveness","Growing old","Class and money","Letting go"],Romance:["Second chances","Opposites attract","Long distance","Forbidden love"],Comedy:["Mistaken identity","Family holidays","Terrible bosses","Growing up late"],Family:["Friendship","Being different","A pet with a secret","Saving the town"],Medical:["Life and death choices","Burnout","Playing by the rules","A mystery illness"]},
 // Who it's about: [menu name, how the story line starts, genres it suits]
 hero:[["An underdog","An underdog nobody picked",["Action","Comedy","Family","Fantasy","Drama","Adventure"]],["A thief","A thief with a conscience",["Crime","Thriller","Action","Western","Adventure"]],["A family","A family that can't agree on anything",["Family","Drama","Horror","Comedy","Fantasy"]],["An old pro","An old pro with one good day left",["Western","Crime","Medical","Sci-fi","Mystery","Action"]],["Two rivals","Two lifelong rivals",["Romance","Comedy","Medical","Adventure","Sci-fi"]],["A stranger","A stranger with no past",["Mystery","Thriller","Horror","Western","Romance"]]],
 plot:{Action:["must cross a city that wants them gone by morning.","must get one truck past four armies.","can't slow down, or the bridge goes."],"Sci-fi":["must land a ship that was never built to land.","will wake up 90 years late.","must teach a machine to lie."],Fantasy:["must return a crown nobody wants.","will bargain with a mountain and lose.","must carry the last spell across a frozen sea."],Adventure:["must follow a river that runs uphill.","will chase a map drawn by a liar.","must climb down into a mountain."],Horror:["will move into a house that keeps count.","must stay awake until the bells stop.","can't remember locking the cellar."],Thriller:["must find out who is wearing their name.","will get one phone call too many.","can't leave the train, and neither can the killer."],Mystery:["must solve a crime that hasn't happened yet.","will inherit a house with one room too many.","must find out who keeps moving the grave."],Crime:["must steal the same painting twice.","will owe the wrong people a favor.","must rob a bank that is already empty."],Western:["must hold a town until the train comes.","will ride 300 miles to apologize.","must bury the past, and it's a stubborn mule."],Drama:["must sell the house they swore to keep.","will sit through the longest dinner of their lives.","must say it before the hospital calls."],Romance:["will miss the same train every Tuesday.","must plan a wedding for the one that got away.","will fall in love by mistake, by mail."],Comedy:["must run a hotel that isn't technically open.","will accidentally win an election.","must hide a llama from the landlord."],Family:["must win the county fair with a very small pig.","will find a door in the school gym.","must get a lost whale home by Sunday."],Medical:["must keep a hospital open for one more night.","will miss something small on a chart.","must choose who gets the last bed."]},
 // Titles are built as "The" + first + second.
 word:{Action:[["Burning","Seventh","Armored","Reckless","Midnight","Broken"],["Convoy","Detour","Getaway","Countdown","Bridge","Payload"]],"Sci-fi":[["Silent","Borrowed","Ninth","Glass","Distant","Electric"],["Colony","Signal","Planet","Engineer","Airlock","Tomorrow"]],Fantasy:[["Hollow","Silver","Sleeping","Thorn","Last","Whispering"],["Crown","Sorcerer","Forest","Dragon","Lantern","Kingdom"]],Adventure:[["Sunken","Crooked","Forgotten","Endless","Golden","Upside-Down"],["Compass","River","Island","Expedition","Jungle","Lagoon"]],Horror:[["Crawling","Quiet","Second","Rotten","Patient","Pale"],["Cellar","Doll","Visitor","Orchard","Attic","Lullaby"]],Thriller:[["Perfect","Wrong","Missing","Final","Cold","Double"],["Passenger","Alibi","Neighbor","Witness","Account","Signature"]],Mystery:[["Vanishing","Locked","Curious","Eleventh","Gray","Unlucky"],["Butler","Library","Heiress","Teacup","Portrait","Key"]],Crime:[["Crooked","Honest","Dirty","Lucky","Small-Time","Stolen"],["Banker","Ledger","Alley","Safe","Partner","Diamond"]],Western:[["Dusty","Lonesome","Iron","Wicked","Dry","Hungry"],["Saddle","Sheriff","Canyon","Ranch","Stagecoach","Gulch"]],Drama:[["Empty","Ordinary","Faithful","Long","Unspoken","Tired"],["Chair","Winter","Daughter","Promise","Kitchen","Goodbye"]],Romance:[["Accidental","Late","Hopeless","Summer","Second-Best","Secret"],["Bouquet","Honeymoon","Letter","Waltz","Valentine","Neighbor"]],Comedy:[["Terrible","Reluctant","Overdue","Unqualified","Loud","Questionable"],["Bridesmaid","Landlord","Vacation","Babysitter","Llama","Reunion"]],Family:[["Tiny","Runaway","Invisible","Sticky","Brave","Upside-Down"],["Elephant","Snowman","Treehouse","Pirate","Puppy","Robot"]],Medical:[["Steady","Restless","Sixth","Fragile","Quiet","Unfinished"],["Surgeon","Ward","Pulse","Remedy","Night Shift","Diagnosis"]]},
 // [name, studio appeal, quality, buzz]
 end:[["A happy ending",7,-2,2],["A sad ending",-6,4,-1],["A twist",2,0,4],["Left open",-7,3,0]],
 // [name, studio appeal, buzz]
 rated:[["Everyone",4,2],["Teens and up",2,1],["Adults only",-5,-2]],
 // The big studios: [name, genres it makes, tone it likes, what it's like, film series: [title, genre, line]]
 majors:[
  ["Titan Harbor",["Action","Sci-fi","Adventure"],6,"Loud, expensive and proud of it.",[["Ironclad Nine","Action","Nine soldiers guard a city that never stops moving."],["Starfall Brigade","Sci-fi","The last reserves hold the edge of the map."],["The Compass Heirs","Adventure","Three cousins, one map and far too many traps."]]],
  ["Lantern & Lark",["Family","Fantasy","Comedy"],4,"They want the whole family in the theater.",[["The Button Knights","Family","A toy box goes to war with the vacuum cleaner."],["Queen of the Puddles","Fantasy","She rules every kingdom under two inches deep."],["Uncle Disaster","Comedy","He's only visiting. He's still visiting."]]],
  ["Obsidian Row",["Horror","Thriller","Crime"],1,"Small budgets, big screams and long memories.",[["Knock Twice","Horror","Whatever is behind the door has learned to wait."],["The Ninth Witness","Thriller","Eight have changed their story."],["Low Street","Crime","Everyone on the block owes everyone else."]]],
  ["Whitmore Royal",["Drama","Romance","Western","Medical"],2,"They count trophies before tickets.",[["The Ashdown Letters","Drama","One family, one house and a drawer that won't open."],["Always, Eleanor","Romance","She answers every letter but one."],["Red Mesa Road","Western","The road is long and the law is short."]]],
  ["Juniper Nine",["Mystery","Comedy","Sci-fi","Crime"],3,"They'll try anything once, and they love a series.",[["Detective Plum","Mystery","She solves murders between piano lessons."],["The Echo Pilots","Sci-fi","They fly ships that remember every crash."],["The Couch Committee","Comedy","Four roommates run the country from a sofa."]]]],
 // Trouble on set: g = genres ("any" fits all). [button, stat that helps, chance, if it works, text, if not, text]. cost is % of the budget.
 ev:[
  {id:"walk",g:["any"],t:"Your star walks off",x:"{l} has left the set of {t} and is sitting in a car with the engine running.",c:[["Go and talk it out","charm",60,{mor:6,q:4},"You talked for an hour. {l} came back and gave the best take of the week.",{mor:-6,cost:3},"The car drove off. You lost three days."],["Shoot around them","smarts",65,{q:1},"You filmed every scene that didn't need them.",{q:-4,cost:2},"It turns out they were in every scene."],["Blame it on traffic",null,100,{q:-2,mor:2},"Nobody believed it, but nobody argued."]]},
  {id:"ending",g:["any"],t:"They hate the ending",x:"A test audience loved {t} until the last five minutes. The studio wants a happier ending.",c:[["Fight for your ending","charm",50,{q:7,rep:2},"You won. It's the scene people will remember.",{q:-2,rep:-3},"You lost the fight and the goodwill."],["Shoot the happy ending",null,100,{buzz:6,q:-4,cost:3},"Audiences cheered. You looked at the floor."],["Find a third ending","smarts",50,{q:5,buzz:4,cost:2},"It made everyone cry in a good way.",{q:-3,cost:4},"Now there were three endings, and none of them worked."]]},
  {id:"nephew",g:["any"],t:"The investor's nephew",x:"An investor in {t} has a nephew who has always wanted to act.",c:[["Give him one line",null,100,{q:-1,cost:-3},"He said it wrong 14 times. The extra money helped."],["Give him a real part","karma",35,{q:5,cost:-4},"He was wonderful. You'll deny being surprised.",{q:-6,cost:-4},"He looked into the camera in every shot."],["Say no",null,100,{q:2,cost:2},"The investor took some of the money home."]]},
  {id:"stunt",g:["Action","Thriller","Adventure","Western","Crime"],t:"The stunt looks wrong",x:"The rig for the big stunt in {t} is making a noise. Stopping would cost you a week.",c:[["Stop and fix it",null,100,{cost:4,mor:8,karma:4},"The crew noticed that you put them first."],["Test it yourself","fit",50,{mor:10,q:4},"You did the jump. The crew went wild.",{health:-15,mor:4},"You did the jump. You didn't do the landing."],["Keep rolling","karma",45,{q:6,buzz:4},"It held. It's the shot on the poster.",{mor:-16,karma:-10,rep:-5,cost:3},"It didn't hold. A stunt performer went to the hospital."]]},
  {id:"leak",g:["Sci-fi","Fantasy","Action","Mystery","Horror"],t:"The script is online",x:"Someone posted the whole script of {t}, last page and all.",c:[["Rewrite the twist","smarts",55,{q:5,buzz:5},"The new twist was better than the old one.",{q:-5,cost:2},"The new twist made no sense."],["Say it's a fake","charm",50,{buzz:7},"Half the internet believed you, and the rest argued.",{buzz:-3,rep:-2},"Nobody believed you."],["Ignore it",null,100,{buzz:-3},"It was forgotten in a week, mostly."]]},
  {id:"storm",g:["Western","Adventure","Fantasy","Romance","Drama"],t:"The weather has other plans",x:"It has rained on {t} for nine days. The scene is set in a drought.",c:[["Film it in the rain","mood",50,{q:8},"It looked like you had planned it for years.",{q:-4,mor:-5},"It looked like a wet drought."],["Wait for the sun",null,100,{cost:5,mor:3},"The sun came out on day 14. The bill came on day 15."],["Move indoors","smarts",60,{q:2},"The smaller version was stronger.",{q:-4},"It looked like a shed, because it was one."]]},
  {id:"fx",g:["Sci-fi","Fantasy","Horror","Family","Adventure"],t:"The creature looks silly",x:"You've seen the first effects for {t}. The monster looks like a wet sofa.",c:[["Pay for better effects",null,100,{q:5,cost:5},"Now it looks like a terrifying wet sofa."],["Keep it in the shadows","smarts",65,{q:7},"What people imagined was worse than anything you could show.",{q:-3},"People asked if the lights were broken."],["Make it funny","charm",45,{buzz:9,q:2},"The sofa has fan art now.",{q:-7},"The tone went out of the window."]]},
  {id:"kiss",g:["Romance","Comedy","Drama","Family"],t:"They can't stand each other",x:"Your two leads in {t} are meant to be in love. They aren't speaking.",c:[["Lock them in a rehearsal","charm",55,{q:7,mor:3},"They came out laughing.",{q:-4,mor:-5},"They came out with lawyers."],["Use the tension","smarts",55,{q:6},"All that anger looked just like passion.",{q:-3},"All that anger looked just like anger."],["Film them separately",null,100,{q:-1,cost:2},"You'll fix it in the edit."]]},
  {id:"clue",g:["Mystery","Thriller","Crime","Medical"],t:"A hole in the plot",x:"The script supervisor on {t} raises a hand. The killer was in two places at once.",c:[["Rewrite it overnight","smarts",60,{q:7,stress:6},"By sunrise it was airtight.",{q:-3,stress:8},"By sunrise there were two holes."],["Hope nobody notices",null,100,{q:-3},"Somebody will notice. Somebody always does."],["Make it a clue","mood",45,{q:9,buzz:4},"Fans will call it the cleverest part.",{q:-5},"Fans will call it a hole in the plot."]]},
  {id:"animal",g:["Family","Western","Comedy","Adventure"],t:"The dog won't act",x:"The dog in {t} has one job, and today it's asleep.",c:[["Get down on the floor with it","karma",65,{q:6,mood:5},"It only listens to you now.",{q:1,health:-4},"It bit you, but in character."],["Hire a second dog",null,100,{cost:2,q:2},"They look nothing alike."],["Rewrite the dog out","smarts",40,{q:3},"Nobody missed it.",{buzz:-6},"Everybody missed it."]]},
  {id:"scare",g:["Horror","Thriller"],t:"Something is off about the house",x:"The crew of {t} says the old house you're filming in is haunted. Two people have quit.",c:[["Spend the night there","health",60,{mor:9,buzz:6},"You slept badly and made a great story of it.",{health:-6,mor:-4},"You came out at 3 a.m. and wouldn't say why."],["Tell the press",null,100,{buzz:7,mor:-3},"Haunted sets sell tickets."],["Move to a studio",null,100,{cost:4,mor:5},"The fake house is colder, but nobody whispers."]]},
  {id:"hours",g:["any"],t:"The crew is exhausted",x:"{t} is behind schedule, and people are falling asleep standing up.",c:[["Give everyone two days off",null,100,{cost:3,mor:14,karma:3},"They came back ready to work."],["Work through it","health",45,{q:3,mor:-6},"You led from the front and got it done.",{q:-3,mor:-13},"Mistakes piled up faster than footage."],["Buy dinner yourself","charm",70,{mor:8},"A taco truck at midnight fixes a lot.",{mor:2},"The tacos were bad. They liked the thought."]]},
  {id:"critic",g:["any"],t:"An early review",x:"A critic got into a rough cut of {t} and hated it. The review runs tomorrow.",c:[["Call the critic","charm",45,{buzz:6},"You ended up talking about old films for an hour. The review got kinder.",{rep:-3,buzz:-3},"The phone call became the first paragraph."],["Use the notes","smarts",60,{q:6,mood:-3},"It stung, and it was right.",{q:-2,mood:-4},"You fixed the wrong things."],["Print it on the poster","looks",40,{buzz:11},"\"Unbearable,\" says the poster. People lined up.",{buzz:-5},"People took the poster's word for it."]]},
  {id:"network",g:["tv"],t:"Notes from the network",x:"The network sent 40 pages of notes on {t}. One of them just says \"more boats\".",c:[["Add the boats",null,100,{buzz:3,q:-3,cost:2},"There are a lot of boats now."],["Pick the good notes","smarts",65,{q:5,rep:1},"Four of them were excellent.",{q:-2,rep:-1},"You picked the wrong four."],["Lose the email","karma",35,{q:6},"Nobody ever asked.",{rep:-4},"They asked."]]},
  {id:"writer",g:["tv"],t:"The finale isn't written",x:"You film the last episode of {t} on Monday. The writers' room has a title and a sandwich order.",c:[["Write it yourself","smarts",55,{q:8,stress:7},"It's the best episode of the season.",{q:-5,stress:9},"It ends with everyone waking up."],["Let the cast improvise","charm",45,{q:6,buzz:5},"It was a mess, and it was magic.",{q:-6},"It was a mess."],["Push the date back",null,100,{cost:4,q:3},"The extra week shows on screen."]]},
  {id:"broke",g:["own"],t:"You're running out of money",x:"It's your own money on {t}, and there is less of it every hour. Friday is payday.",c:[["Ask everyone to wait a week","charm",55,{cost:-2,mor:-3},"They waited. {l} brought sandwiches.",{mor:-14},"They waited at home."],["Cut the big scene","smarts",60,{q:3,cost:-2},"The film was better without it.",{q:-6,cost:-2},"It turns out that was the film."],["Pay on time, whatever it takes",null,100,{cost:4,mor:8,karma:2},"Everyone got paid. You ate noodles."]]},
  {id:"favor",g:["own"],t:"A favor from a friend",x:"A friend offers their restaurant as a free set for {t}. They'd also like to be in it.",c:[["Take the deal","charm",60,{cost:-3,q:2},"The food in the scene was real, and so were the tears.",{q:-4,cost:-2},"They waved at the camera. Twice."],["Rent a real set",null,100,{cost:3,q:3},"It cost more and looked it."],["Film it at your place","karma",50,{q:3,buzz:4},"Your kitchen is famous now.",{mood:-5,q:-1},"There is fake blood on the ceiling."]]},
  {id:"exec",g:["big"],t:"The studio has notes",x:"The head of {s} has seen the first week of {t}. They want a sidekick. A funny one.",c:[["Add the sidekick",null,100,{buzz:6,q:-5,rel:5},"There's already a plush toy."],["Talk them out of it","charm",50,{q:5,rel:2},"You showed them the scene again. They got it.",{q:-2,rel:-6},"They stopped smiling and added two."],["Pretend you didn't hear","karma",35,{q:6},"They forgot by Thursday.",{rel:-12,rep:-2},"They did not forget."]]},
  {id:"toys",g:["big"],t:"The toys come first",x:"The toys for {t} are already in the shops, and they don't match the costumes.",c:[["Change the costumes",null,100,{cost:3,rel:5,q:-1},"The hero wears orange now."],["Work the toys into the plot","smarts",50,{buzz:8,rel:4},"Somehow it was the best joke in the film.",{q:-6,rel:2},"It was a long scene about a toy."],["Refuse",null,100,{q:3,rel:-7},"The film looks right. The meeting didn't."]]}]
};
const DIR_GENRES=Object.keys(DIR.want);
const dirNew=()=>{const a=C().actor;return{skill:Math.min(25,Math.floor((a?.skill||0)/5)+Math.min(8,(C().ed.clubYears?.drama||0)*2)),rep:Math.max(5,Math.min(45,Math.round((a?.renown||0)*.45))),renown:0,credits:[],awards:[],cold:0,seen:[],proj:null,off:null}};
const dirD=()=>C().dir||(C().dir=dirNew());
const dirFeatures=d=>(d?.credits||[]).filter(x=>x.tier>0).length;
const dirPay=n=>px(Math.round(n));
const dirWorking=()=>{const c=C(),d=c.dir;return!!d&&!c.retired&&!!(d.proj||d.credits.some(x=>x.age>=c.age-1))};
const dirShooting=()=>C().dir?.proj?.stage==="shoot";
/** What directing pays this year, for banks and the money screen. */
const dirIncome=()=>{const c=C(),d=c.dir;return d?Math.max(d.credits.filter(x=>x.age===c.age).reduce((n,x)=>n+x.pay,0),d.proj?.fee||0):0};
function dirRank(d=C().dir){const n=dirFeatures(d);return!d?.credits.length?"Aspiring director":!n?"Short film maker":d.rep>=88?"Legendary director":d.rep>=70?"Big-name director":d.rep>=45?"Respected director":"Working director"}
const dirKind=p=>p.tv?p.tier===1?"Small series":p.tier===2?"Network series":"Flagship series":DIR.tier[p.tier];
/** Famous for it? Used in the header and on the gravestone. */
const dirTitle=()=>((C().dir?.renown||0)>=50||(C().dir?.rep||0)>=80?"Famous ":"")+"Movie Director";
function dirRep(d,n,cap=100){if(n>0)n=d.rep>=cap?0:Math.min(cap-d.rep,Math.max(1,Math.round(n*(1-d.rep/125))));d.rep=clamp(d.rep+Math.round(n))}
/** Everything about you that shows up on screen. Craft matters most, then the bars. */
function dirYou(d,genre){const c=C(),s=c.st,a=c.actor,hard=["Action","Adventure","Western"].includes(genre);
 return clamp(Math.round(d.skill*.55+s.smarts*.14+s.charm*.1+s.mood*.08+s.health*(hard?.04:.07)+c.fit*(hard?.06:.03)+c.karma*.03+Math.min(6,(a?.skill||0)/15)-Math.max(0,c.stress-65)/3-(s.energy<25?4:0)))}
const dirLeft=p=>Math.max(0,p.budget-p.sunk-p.cast.reduce((n,m)=>n+(m.a?m.a.pay:0),0));
const dirSpent=p=>p.alloc?p.alloc.reduce((n,x)=>n+x,0):0;
/** Money kept back for trouble on set. */
const dirReserve=p=>dirLeft(p)-dirSpent(p);
/** How good one part of the film looks for the money it got, 1 to 100. Clever directors stretch it further, and big effects need a big film. */
const dirRate=(p,j,al=p.alloc)=>al?clamp(Math.round(100*(1-Math.exp(-(al[j]||0)/p.budget*(1+(C().st.smarts-50)/400)*(j===0?[.6,.75,1,1.15][p.tier]:1)*1.1/DIR.scale[j])))):0;
/** The whole look and sound of it: the four ratings on screen, weighted by what the genre's fans care about. */
const dirFit=(p,al=p.alloc)=>al?Math.round(DIR.want[p.genre].reduce((n,w,j)=>n+w*dirRate(p,j,al),0)/100):0;
const dirMarket=(p,al=p.alloc)=>dirRate(p,4,al);
/** How much a genre's fans care about a part, in words. */
const dirCares=(p,j)=>{if(j>3)return p.tier?"Fills seats":"Gets it seen";const w=DIR.want[p.genre][j];return w>=33?"Matters a lot":w>=20?"Matters":w>=10?"Matters a little":"Barely matters"};
const dirPerfOf=m=>clamp(m.a.perf);
function dirCastScore(p){const L=p.cast.filter(m=>m.a);if(!L.length)return 0;const r=L.slice(1);return Math.round(r.length?dirPerfOf(L[0])*.55+r.reduce((n,m)=>n+dirPerfOf(m),0)/r.length*.45:dirPerfOf(L[0]))}
function dirStar(p){const L=p.cast.filter(m=>m.a),f=m=>clamp(m.a.fame+(DIR.quirk.find(q=>q[0]===m.a.quirk)?.[4]||0));if(!L.length)return 0;const r=L.slice(1);return Math.round(r.length?f(L[0])*.65+r.reduce((n,m)=>n+f(m),0)/r.length*.35:f(L[0]))}

// ---- Finding work ----
function dirHeat(d){const old=d.heat||{};d.heat={};for(const g of DIR_GENRES)d.heat[g]=old[g]==null?ri(25,90):Math.max(10,Math.min(98,Math.round(old[g]+(50-old[g])*.15)+ri(-18,18)));const hot=d.hot||{};d.hot={};for(const g of DIR_GENRES)d.hot[g]=hot[g]!=null&&ch(.4)?hot[g]:ri(0,DIR.theme[g].length-1)}
const dirGap=(d,t,need=DIR.need[t])=>{const[r,s,n]=need;return d.rep<r?"They want reputation "+r+". Yours is "+d.rep+".":d.skill<s?"They want film craft "+s+". Yours is "+d.skill+".":dirFeatures(d)<n?"They want someone who has released "+n+(n>1?" features":" feature")+". You have "+dirFeatures(d)+".":""};
const dirTop=d=>[3,2,1].find(t=>!dirGap(d,t))||1;
function dirFee(d,t,tv,budget,eps){const k=d.rep/100,cold=(d.cold>=2?Math.max(.55,1-.15*(d.cold-1)):1)*(dirLaurel(d)?1.2:1);
 if(tv)return Math.round(dirPay([0,30000,75000,100000+125000*k][t])*cold)*eps;
 return Math.round((t===1?Math.max(dirPay(15000),budget*.04):t===2?dirPay(225000+2300000*k*k):Math.min(budget*.1,dirPay(1000000+19000000*k*k*k*k)))*cold)}
/** Six scripts a year. The next size up is always on the list, so you can see what it takes. */
function dirOffers(){const c=C(),d=dirD();if(d.off&&d.off.age===c.age)return d.off.list;dirHeat(d);
 const T=dirTop(d),used=new Set(d.credits.map(x=>x.title)),list=[];
 for(let i=0;i<6;i++){const tv=i===2||i===4,t=i===5?Math.min(3,T+1):i===1||i===4?Math.max(1,T-1):T;
  let genre,x;for(let k=0;k<40;k++){genre=pick(DIR_GENRES);x=pick(DIR[tv?"show":"film"][genre]);if(!used.has(x[0]))break}used.add(x[0]);
  const eps=tv?pick([6,8,8,10,10,13]):0,budget=dirPay(tv?[0,ri(20,80)/10,ri(20,60),ri(80,180)][t]*1e6:[0,ri(3,50)/10,ri(12,60),ri(90,240)][t]*1e6),script=Math.min(97,ri(28,88)+(t===T?Math.floor(d.rep/12):0));
  list.push({k:c.age+"-"+i,title:x[0],line:x[1],genre,tv,tier:t,eps,budget,script,est:clamp(script+Math.round(ri(-100,100)*(105-c.st.smarts)/500)),fee:dirFee(d,t,tv,budget,eps),share:!tv&&t===3&&d.rep>=75?2:0,studio:pick(CASTING.studios),st:"open",...dirTaste(genre)})}
 d.off={age:c.age,list};return list}
function dirPitch(d,r){const c=C(),[nr,ns]=r.need||DIR.need[r.tier];
 return Math.max(5,Math.min(92,Math.round(48+(d.rep-nr)*.5+(d.skill-ns)*.25+(c.st.charm-50)*.3+(c.st.smarts-50)*.12+(c.looks-50)*.06+(c.karma-50)*.08+(c.st.mood-50)*.06-Math.max(0,c.stress-70)*.3-d.cold*5-dirTrouble()*4+(r.major?(dirRel(d,r.major)-30)*.4+(r.back?12:0):0)+(dirLaurel(d)?6:0))))}
const dirTrouble=()=>{const a=C().dir?.crimeAge;return a==null?0:Math.max(0,6-(C().age-a))};
/** What is holding your pitch back, in words. */
const dirDrags=d=>{const c=C(),L=[];if(c.st.charm<40)L.push("charm");if(c.st.smarts<40)L.push("smarts");if(c.karma<35)L.push("karma");if(c.st.mood<35)L.push("mood");if(c.stress>75)L.push("stress");if(d.cold>=2)L.push("your last flops");if(dirTrouble())L.push("your arrest");return L};
function dirStop(){const c=C();return c.age<14?"You need to be 14 to make films.":c.prison?"You can't direct from prison.":c.fugitive?"You can't run a film set while you're on the run.":c.retired?"You're retired.":null}
function dirStart(r,o={}){const d=dirD(),slots=r.tier===0?["Lead"]:r.tier===1?["Lead","Supporting"]:["Lead","Co-lead","Supporting"];
 const p=d.proj={title:r.title,line:r.line,genre:r.genre,tv:!!r.tv,tier:r.tier,eps:r.eps||0,season:r.tv?1:0,budget:r.budget,sunk:0,script:r.script,fee:r.fee,share:r.share||0,studio:r.studio,stage:"prep",made:C().age,q:0,buzz:0,mor:clamp(55+Math.round((C().karma-50)/5)),alloc:null,cast:slots.map(role=>({role,a:null})),pool:{},tone:r.tone,theme:r.theme,rated:r.rated,major:r.major,brand:r.brand||0,bonus:r.bonus||0,story:r.story,seq:r.seq||0,...o};p.q+=r.vq||0;p.buzz+=r.vb||0;
 if(!r.tv)p.season=0;return p}

// ---- Tone, theme and taste ----
const dirSuits=(t,g)=>DIR.tone[t][3].includes(g);
const dirRated=g=>g==="Family"?0:["Horror","Crime","Thriller"].includes(g)?2:pick([0,1,1,2]);
/** What the people behind a script are hoping you'll say. hint: 0 = you've heard about the tone, 1 = the theme. */
function dirTaste(g){return{like:[pick(DIR.tone.map((t,i)=>i).filter(i=>dirSuits(i,g))),ri(0,DIR.theme[g].length-1)],hint:ri(0,1),rated:dirRated(g)}}
const dirHotTheme=(d,g)=>DIR.theme[g][d.hot?.[g]??0];
const dirRel=(d,name)=>d.stu?.[name]??30;
function dirBond(d,name,n){if(name)(d.stu||(d.stu={}))[name]=clamp(dirRel(d,name)+Math.round(n))}
const dirMajor=name=>DIR.majors.find(m=>m[0]===name);
/** A three-film deal means nobody else can hire you. */
const dirBound=(d,name)=>d.deal&&d.deal.studio!==name?"You promised your next "+(d.deal.left>1?d.deal.left+" films":"film")+" to "+d.deal.studio+".":"";
/** A big award opens doors for three years. */
const dirLaurel=d=>d.awards.some(w=>w.won&&!w.minor&&["mine","show"].includes(w.kind)&&C().age-w.age<=3);
const dirCanon=t=>t.replace(/ \d+$/,"");

// ---- Your own scripts ----
const DIR_SIZE=["","Small","Medium","Epic"];
/** Before the money, how much a studio would like it. Quality helps, but so do a happy ending and a popular genre. */
function dirAppeal(s,d=dirD()){return clamp(Math.round(8+s.q*.5+(d.heat?.[s.genre]??50)*.2+DIR.tone[s.tone][1]+DIR.end[s.end][1]+DIR.rated[s.rated][1]+(dirHotTheme(d,s.genre)===s.theme?8:0)+(s.seq?14:0)-(s.tier-1)*3+(s.sweet||0)))}
const dirTitle2=(d,g)=>{const W=DIR.word[g],used=new Set([...d.credits,...(d.scripts||[])].map(x=>x.title));let t;for(let i=0;i<30;i++){t="The "+pick(W[0])+" "+pick(W[1]);if(!used.has(t))break}return t};
/** v: [film 0 / show 1, genre, size 1-3, age rating, hero, theme, tone, ending] */
function dirWrite(v){const c=C(),d=dirD();dirOffers();d.scripts=d.scripts||[];const n=(i,lo,hi)=>Math.max(lo,Math.min(hi,Math.round(+v[i])||lo)),tv=n(0,0,1)===1,genre=DIR_GENRES[n(1,0,DIR_GENRES.length-1)],tier=n(2,1,3),rated=n(3,0,2),hero=n(4,0,DIR.hero.length-1),theme=DIR.theme[genre][n(5,0,3)],tone=n(6,0,DIR.tone.length-1),end=n(7,0,3),E=DIR.end[end];
 // A twist only works if you're clever enough to hide it, and the same trick twice gets old.
 const twist=end===2?ch(c.st.smarts/110)?7:-4:0,last=d.scripts.concat(d.wrote||[]).slice(-2),stale=last.filter(x=>x.tone===tone&&x.hero===hero||x.theme===theme).length*5;
 const s={id:(d.sid=(d.sid||0)+1),title:dirTitle2(d,genre),line:DIR.hero[hero][1]+" "+pick(DIR.plot[genre]),genre,tv,tier,rated,hero,theme,tone,end,age:c.age,draft:1,tried:{},twist:end===2?twist>0:null,stale:stale>0,
  q:Math.max(5,Math.min(97,Math.round(13+c.st.smarts*.22+d.skill*.18+writeTalent()*.22+c.st.mood*.05+DIR.tone[tone][2]+(dirSuits(tone,genre)?6:-5)+(DIR.hero[hero][2].includes(genre)?4:-2)+E[2]+twist-stale)+ri(-12,14))),
  budget:dirPay([0,ri(20,60)/10,ri(18,55),ri(100,210)][tier]*(tv&&tier>1?.8:1)*1e6),eps:tv?pick([6,8,8,10,10]):0};
 d.scripts.push(s);d.wrote=(d.wrote||[]).concat({tone,hero,theme}).slice(-3);return s}
const dirScript=id=>(C().dir?.scripts||[]).find(s=>s.id===+id);
const dirDrop=(d,s)=>{d.scripts=d.scripts.filter(x=>x!==s)};
/** The chance one big studio buys it with you attached. */
function dirBuyOdds(d,s,m){const c=C();return Math.max(3,Math.min(90,Math.round(30+(dirAppeal(s,d)-50)*.9+(m[1].includes(s.genre)?12:-10)+(m[2]===s.tone?8:0)+(d.rep-[0,15,35,65][s.tier])*.4+(c.st.charm-50)*.25+(c.karma-50)*.06-Math.max(0,c.stress-70)*.3+(dirRel(d,m[0])-30)*.35+(dirLaurel(d)?6:0)-d.cold*5-dirTrouble()*4)))}
/** The honest reason they said no, so you know what to change. */
function dirWhyNot(d,s,m){const h=d.heat?.[s.genre]??50,L=[[m[1].includes(s.genre)?0:14,"\"We don't really make "+s.genre.toLowerCase()+".\""],[(58-s.q)*1.1,"\"It isn't ready. The middle sags.\""],[(48-h)*.7,"\"Nobody is buying "+s.genre.toLowerCase()+" this year.\""],[-DIR.tone[s.tone][1],"\"It's a bit "+DIR.tone[s.tone][0].toLowerCase()+" for us.\""],[-DIR.end[s.end][1]*.9,"\"Does it have to end like that?\""],[([0,15,35,65][s.tier]-d.rep)*.7,"\"It's a lot of money for someone we don't know.\""],[d.cold*5,"\"We saw how the last one did.\""]];
 L.sort((a,b)=>b[0]-a[0]);return L[0][0]>3?L[0][1]:"\"We love it. We just don't love it enough.\""}
/** What they pay for the pages alone, on top of a directing fee or as a straight sale. */
const dirPages=(d,s)=>Math.round(dirPay([0,30000,140000,450000][s.tier])*(.3+dirAppeal(s,d)/100)*(.5+d.rep/100)/100)*100;
function dirGreen(d,s,m){const c=C(),fee=dirFee(d,s.tier,s.tv,s.budget,s.eps);
 return s.deal={k:"o"+s.id,age:c.age,title:s.title,line:s.line,genre:s.genre,tv:s.tv,tier:s.tier,eps:s.eps,budget:s.budget,script:s.q,est:s.q,fee:Math.round(fee+dirPages(d,s)),share:d.rep>=60&&!s.tv?3:0,studio:m[0],major:m[0],st:"won",tone:s.tone,theme:s.theme,rated:s.rated,story:s.id,seq:s.seq||0,...dirVibe(d,s)}}
/** What your choices do to the finished film: vq is quality, vb is how much people talk about it. The script's own quality already counts the rest. */
const dirVibe=(d,s)=>({vq:s.end===1?2:0,vb:DIR.end[s.end][3]+DIR.rated[s.rated][2]+(dirHotTheme(d,s.genre)===s.theme?5:0)+(s.seq?8:0)});

// ---- Paying for it yourself ----
const dirMinOwn=()=>px(100000);
const dirOwnTier=n=>n<px(8e6)?1:n<px(8e7)?2:3;
/** Money that is still yours if a film you're paying for stops early. */
function dirRefund(p){if(!p?.own||!p.tier)return 0;const n=Math.round(Math.max(0,p.stage==="prep"?p.budget-p.sunk-p.cast.reduce((n,m)=>n+(m.a?m.a.pay/2:0),0):dirReserve(p))*p.mine);C().money+=n;return n}
/** The film is finished. A test screening says roughly how it will do, and you choose how the world gets to see it. */
function dirFinish(p){const c=C(),d=dirD();p.stage="cut";p.res=dirResult(d,p);p.spent=Math.max(1,p.budget-dirReserve(p));
 p.test=clamp(p.res.pop+Math.round(ri(-100,100)*(115-c.st.smarts)/600));p.sale=Math.round(p.spent*Math.max(.1,Math.min(1.2,((p.res.q+p.res.pop)/2+ri(-8,8)-22)/60)));p.reach=Math.max(.3,Math.min(.95,.3+fame()/300+d.rep/300));p.buyer=pick(DIR.majors)[0];
 queueP({kind:"dirp",ctx:{id:"sell"},cat:"Your film",title:p.title+" is finished",tone:"friend",text:"You paid for it, so you decide how people see it. The test audience has gone home, and they left notes.",rows:[["You put in",money(p.spent*p.mine)],...(p.mine<1?[["Your part of the earnings","40%"]]:[]),["Sell it to "+p.buyer,money(p.sale)+", for certain"],["Distributor","35% of ticket sales"],["On your own","50% of tickets, in "+Math.round(p.reach*100)+"% of theaters"]],meters:[["Test audience",p.test]],choices:opts("Sell it to "+p.buyer,"Share it with a distributor","Release it yourself")})}
function dirSellResolve(i){const p=C().dir?.proj;if(p?.stage!=="cut")return;const n=NOTICES.length;dirRelease(i);const x=NOTICES.splice(n)[0];if(x)S.verdict={kicker:x.kicker,title:x.title,tone:x.tone,rows:x.rows,meters:x.meters}}

// ---- The big studios ----
const dirBigNeed=t=>t===3?[62,52,2]:[42,36,1];
const dirBigFee=(d,t,budget)=>{const k=d.rep/100;return Math.round(Math.min(budget*.13,dirPay(t===3?1.5e6+2.05e7*Math.pow(k,3.5):8e5+4.2e6*k*k))*(d.cold>=2?Math.max(.55,1-.15*(d.cold-1)):1)*(dirLaurel(d)?1.2:1))};
/** Each big studio has one opening a year, always the next film in one of its running series. */
function dirBig(){const c=C(),d=dirD();dirOffers();if(d.big?.age===c.age)return d.big.list;d.fr=d.fr||{};
 const list=DIR.majors.map((m,i)=>{const F=pick(m[4]),[title,genre,line]=F,n=d.fr[title]||(d.fr[title]=ri(2,4)),big=["Action","Sci-fi","Adventure","Fantasy","Family"].includes(genre),t=big&&d.rep>=55?3:2,budget=dirPay(t===3?ri(110,260)*1e6:ri(28,80)*1e6),back=d.credits.find(k=>dirCanon(k.title)===title),deal=d.deal?.studio===m[0];
  return{k:"b"+i,title:title+" "+n,line,genre,tv:false,tier:t,eps:0,budget,script:ri(38,80),fee:Math.round(dirBigFee(d,t,budget)*(back?.hit?1.25:1)*(deal?1.25:1)),share:d.rep>=80?2:0,studio:m[0],major:m[0],need:dirBigNeed(t),brand:ri(45,85),st:deal?"won":"open",back:!!back?.hit,vq:-3,...dirTaste(genre)}});
 for(const r of list){r.est=clamp(r.script+Math.round(ri(-100,100)*(105-c.st.smarts)/500));r.bonus=Math.round(r.fee*.25)}
 d.big={age:c.age,list};return list}
/** Every job you could look at right now, wherever it came from. */
const dirJob=k=>[...dirOffers(),...dirBig(),...(C().dir.scripts||[]).map(s=>s.deal).filter(r=>r&&r.age===C().age)].find(x=>x.k===k);
/** Sometimes the phone rings. */
function dirCall(){const d=C().dir;if(!d||d.proj||d.rep<50||d.rang!=null&&C().age-d.rang<3||!ch(.35))return;const L=dirBig().filter(r=>r.st==="open"&&!dirGap(d,r.tier,r.need)&&!dirBound(d,r.studio)&&dirRel(d,r.major)>=25);if(!L.length)return;const r=pick(L);d.rang=C().age;
 queueP({kind:"dirp",ctx:{id:"call",k:r.k},cat:"Phone call",title:r.studio+" is on the line",tone:"friend",text:"They want you for "+r.title+". No pitch and no meeting. "+r.line,rows:[["Your fee",money(r.fee)],["If it's a hit","+"+money(r.bonus)],["Budget",money(r.budget)]],meters:[["Script",r.est]],choices:opts("Say yes","Ask for 20% more","Turn them down")})}
function dirCallResolve(x,i){const d=dirD(),r=dirBig().find(r=>r.k===x.k);if(!r||d.proj||r.st!=="open")return;
 if(i===2){dirBond(d,r.major,-3);r.st="closed";write("You told "+r.studio+" that you were busy. They said they'd remember that.");return}
 if(i===1){if(ch(Math.max(.1,Math.min(.85,.4+(d.rep-50)/120+(C().st.charm-50)/250)))){r.fee=Math.round(r.fee*1.2);r.bonus=Math.round(r.fee*.25)}else if(ch(.4)){r.st="closed";write(r.studio+" laughed, and then they hung up.");S.verdict={kicker:"Phone call",title:"They hung up",tone:"no",rows:[["Studio relationship","−4"]]};dirBond(d,r.major,-4);return}}
 r.st="closed";dirStart(r);write("You signed on to direct "+r.title+" for "+money(r.fee)+".");S.verdict={kicker:"Contract",title:"You're the director",tone:"yes",rows:[["Your fee",money(r.fee)],["Next","Cast it and split the budget"]]}}

// ---- Casting ----
/** What a name costs: a newcomer is cheap, and the price climbs steeply with fame. */
const dirPrice=(fame,t,role)=>Math.max(px(t===0?50:3000),Math.round((t===0?px(80+fame*25):px(15000)*Math.exp(fame*.075))*(role==="Lead"?1:role==="Co-lead"?.6:.35)*(1-(C().karma-50)/500)));
function dirMakePool(p,slot){const m=p.cast[slot],t=p.tier,L=[],R=[[0,14],[4,48],[18,82],[42,99]][t],taken=new Set(p.cast.map(x=>x.a?.n)),d=dirD();
 for(let i=0;i<5;i++){const g=ch(.5)?"male":"female",unknown=i===4,f=unknown?ri(0,8):ri(R[0],R[1]),skill=clamp(Math.round(30+f*.35)+ri(-14,26)),n=fname(g)+" "+lname();if(taken.has(n)){i--;continue}taken.add(n);
  L.push({n,g,age:ri(19,66),skill,fame:f,quirk:pick(DIR.quirk)[0],ask:dirPrice(f,t,m.role)})}
 // People you already know would like to work with you again.
 for(const q of alive().filter(q=>q.actorContact&&q.occ==="Actor"&&q.close>=40&&q.age>=18&&(q.kept||q.actorRelation||q.rel!=="cast")&&!taken.has(q.first+" "+q.last)).sort((x,y)=>y.close-x.close).slice(slot,slot+2)){if(q.actSkill==null)q.actSkill=clamp(30+Math.round((q.actorFame||20)*.4)+ri(0,25));const f=q.actorFame||10;taken.add(q.first+" "+q.last);
  L.push({n:q.first+" "+q.last,g:q.g,age:q.age,skill:q.actSkill,fame:f,quirk:q.close>=70?"kind":"steady",ask:Math.round(dirPrice(f,t,m.role)*(1-Math.max(0,q.close-40)/150)),pid:q.id})}
 p.pool[slot]=L;return L}
const dirPool=(p,slot)=>p.pool[slot]||(p.cast[slot]?dirMakePool(p,slot):[]);
/** Chance they say yes. Big names want a director with a name, a good script and a fair price. k: 0 less, 1 their price, 2 more. */
function dirYes(p,x,k){const c=C(),d=dirD(),q=x.pid&&person(x.pid);
 return Math.max(3,Math.min(97,Math.round(78+Math.min(20,(d.rep-x.fame)*.7)+(p.script-55)*.3+(c.st.charm-50)*.25+(c.karma-50)*.15-d.cold*3+(q?(q.close-50)*.4:0)+[-30,0,16][k])))}
const dirOfferPay=(x,k)=>Math.round(x.ask*[.8,1,1.25][k]);
const dirSelfPay=p=>p.tier===0||p.own?0:Math.min(Math.round(p.budget*.08),dirPrice(fame(),p.tier,"Lead"));
function dirSelfStop(p){const c=C(),a=c.actor;if(!a||a.skill<25&&!speakingCredits(a))return"Needs acting skill 25 or a speaking credit";if(childActorActive())return"Your parents still manage your acting";
 if(universeExclusive(a,p.tv))return"Your franchise contract is exclusive";if((p.tv?a.film:a.show)?.exclusive)return"Your acting contract is exclusive";if(p.tv?a.show||yrCount("screenRoleTV"):a.film||yrCount("screenRole"))return"You already have a role this year";return""}
/** Puts an actor in a part. They join your life like any castmate, so everything you can do with castmates works. */
function dirSign(p,slot,x,pay){const c=C(),m=p.cast[slot],Q=DIR.quirk.find(q=>q[0]===x.quirk)||["",,0,0,0];let q=x.pid&&person(x.pid);
 if(!q){q=mkPerson("cast",x.g,x.age,null,ri(35,55));const[f,...l]=x.n.split(" ");q.first=f;q.last=l.join(" ");q.occ="Actor";q.actorContact=true;q.actorFame=x.fame;q.actSkill=x.skill;c.people.push(q)}
 m.a={n:x.n,id:q.id,skill:x.skill,fame:x.fame,quirk:x.quirk,pay,perf:clamp(Math.round(x.skill*.72)+ri(4,14)+Q[3]+Math.trunc((q.close-50)/6))};p.mor=clamp(p.mor+Q[2]);delete p.pool[slot];dirOver(p)}
/** Hiring after the budget is set can break it. */
function dirOver(p){if(p.alloc&&dirSpent(p)>dirLeft(p))p.alloc=null}
const dirReady=p=>p.cast.some(m=>!m.a)?"Fill every part first":!p.alloc?"Set the budget first":"";

// ---- On set ----
function dirSetEvent(p){const d=dirD(),fits=e=>!d.seen.includes(e.id)&&(e.g.includes("tv")?p.tv:e.g.includes("own")?!!p.own:e.g.includes("big")?!!p.major:e.g.includes("any")||e.g.includes(p.genre));
 let L=DIR.ev.filter(fits);if(!L.length){d.seen=[];L=DIR.ev.filter(fits)}const own=L.filter(e=>!e.g.includes("any")),e=pick(own.length&&ch(.65)?own:L);if(!e)return;d.seen.push(e.id);if(d.seen.length>9)d.seen.shift();
 const fill=s=>dirFill(s,p);
 queueP({kind:"dirp",ctx:{id:"set",ev:e.id,t:p.title},cat:"On set",title:e.t,tone:"friend",text:fill(e.x),rows:e.c.map(x=>{const n=dirOdds(x);return[x[0],n>=100?cap(dirFx(x[3])):n+"%: "+dirFx(x[3])+"; if not, "+dirFx(x[5])]}),choices:opts(...e.c.map(x=>x[0]))})}
const dirFill=(s,p)=>s.replaceAll("{t}",p.title).replaceAll("{s}",p.studio).replaceAll("{l}",p.cast[0]?.a?.self?"your co-star":p.cast[0]?.a?.n||"Your lead");
const dirOdds=x=>x[2]>=100?100:Math.max(5,Math.min(95,x[2]+(x[1]?Math.trunc(((x[1]==="looks"?C().looks:castStat(x[1]))-50)/3):0)));
const DIR_FX={q:"quality",buzz:"buzz",mor:"crew morale",rep:"reputation",rel:"studio relationship"};
const dirFx=o=>Object.entries(o).filter(x=>x[1]).map(([k,n])=>k==="cost"?n<0?"budget +"+-n+"%":"costs "+n+"% of budget":(DIR_FX[k]||k)+" "+(n<0?"−":"+")+Math.abs(n)).join(", ");
function dirApply(p,o){for(const[k,n]of Object.entries(o)){if(k==="q")p.q+=n;else if(k==="buzz")p.buzz+=n;else if(k==="mor")p.mor=clamp(p.mor+n);else if(k==="rep")dirRep(dirD(),n);else if(k==="rel")dirBond(dirD(),p.major,n);
  else if(k==="cost"){const m=Math.round(p.budget*n/100);if(n<0)p.budget-=m;else p.sunk+=m}else add(k,n)}}
/** How far past the budget you are, in percent. The studio remembers. */
const dirOverPct=p=>Math.max(0,Math.round((p.sunk+p.cast.reduce((n,m)=>n+(m.a?.pay||0),0)+dirSpent(p)-p.budget)/p.budget*100));
function dirResolve(p,i){const d=dirD(),s=d.proj,x=p.ctx;
 if(x.id==="award")return dirAwardResolve(p,i);if(x.id==="sell")return dirSellResolve(i);if(x.id==="call")return dirCallResolve(x,i);if(x.id==="worst"||x.id==="speech")return dirWorstResolve(x,i);
 const e=DIR.ev.find(k=>k.id===x.ev),o=e?.c[i];if(!s||s.stage!=="shoot"||!o)return;const n=dirOdds(o),ok=ch(n/100),fx=ok?o[3]:o[5];dirApply(s,fx);write(dirFill(ok?o[4]:o[6],s));
 S.verdict={kicker:"On set",title:ok&&n<100?"It worked":ok?"Back to work":"Trouble on set",tone:ok?"yes":"no",rows:Object.entries(fx).filter(y=>y[1]).map(([k,v])=>k==="cost"?["Budget",(v<0?"+":"−")+money(Math.abs(Math.round(s.budget*v/100)))]:[cap(DIR_FX[k]||k),(v<0?"−":"+")+Math.abs(v)]),meters:[["Crew morale",s.mor]]}}

// ---- Release ----
const DIR_FLOP=["It opened against a bigger title and nobody noticed.","The trailers gave away the ending.","Critics called it two films stitched together.","Word got around that it was long. It was very long.","Audiences liked the poster more."];
const dirFlopChance=(q,cold)=>Math.max(.03,(.2+(q<45?.15:q>=75?-.08:q>=62?-.04:0))*Math.pow(.6,cold));
/** A good writer lifts any script on set, and one they wrote themselves most of all. */
const dirPen=p=>Math.round(p.story?(writeTalent()-40)/10:writeTalent()/45);
function dirResult(d,p){const q=clamp(Math.round(.25*p.script+.24*dirCastScore(p)+.23*dirYou(d,p.genre)+.34*dirFit(p)+dirPen(p)+p.q+(p.mor-50)/8+(p.tier?0:Math.min(8,p.budget/px(3000))))-9+ri(-10,10)),flopped=p.tier>0&&ch(dirFlopChance(q,d.cold)),lucky=!flopped&&ch(.07);
 let pop=Math.round(.4*q+.2*dirMarket(p)+.18*dirStar(p)+.12*(d.heat?.[p.genre]??50)+.1*d.rep+p.buzz+(p.brand||0)/10+(p.tier?(dirRate(p,DIR.want[p.genre].indexOf(Math.max(...DIR.want[p.genre])))-58)/6:0))-4+ri(-14,14);if(flopped)pop=Math.min(pop-ri(20,35),ri(14,32));else if(lucky)pop+=ri(10,20);pop=clamp(pop);
 const mult=p.tv||flopped?1:p.tier===1&&pop>=68&&ch(.14)?ri(30,110)/10:pop>=80&&ch(.08)?ri(20,30)/10:1;
 return{q,pop,box:p.tv||!p.tier?0:Math.round(p.budget*Math.max(5,3.4*pop-15+ri(-40,40))/100*mult),mult,why:flopped?pick(DIR_FLOP):mult>1?"It became a phenomenon, and people went back to see it three and four times.":lucky?"Word of mouth turned it into a surprise hit.":""}}
/** Critics always mention the best and the worst thing on screen. */
function dirVerdict(p,rates){const W=DIR.want[p.genre],L=rates.slice(0,4).map((x,j)=>({j,x,w:W[j]})).filter(o=>o.w>=14),good=L.filter(o=>o.x>=72).sort((a,b)=>b.x*b.w-a.x*a.w)[0],bad=L.filter(o=>o.x<42).sort((a,b)=>(100-b.x)*b.w-(100-a.x)*a.w)[0];return[good&&pick(DIR.praise[good.j]),bad&&pick(DIR.pan[bad.j])].filter(Boolean).join(" ")}
/** route is only for a film you paid for: 0 sell it, 1 share it with a distributor, 2 release it yourself. */
function dirRelease(route){const c=C(),d=c.dir,p=d.proj,own=!!p.own&&p.tier>0,r=p.res||dirResult(d,p),{q,pop}=r,over=dirOverPct(p),you=p.cast.find(m=>m.a?.self),rates=[0,1,2,3,4].map(j=>dirRate(p,j)),spent=own?p.spent||Math.max(1,p.budget-dirReserve(p)):p.budget,sale=own&&!route;
 // A film you paid for earns on what was really spent, so money you never used can't sell tickets.
 const box=own?sale?0:Math.round(r.box*spent/p.budget*(route===2?p.reach:1)):r.box,whole=own?sale?p.sale||0:Math.round(box*(route===2?.5:.35)):0,got=Math.round(whole*(p.mine<1?.4:1)),put=own?Math.round(spent*p.mine):0,net=got-put;
 const share=Math.round(box*p.share/100),take=own?whole-spent:p.tv||!p.tier?null:Math.round(box*.5)-p.budget,flop=p.tier>0&&(p.tv?pop<35:own?take<-.4*spent:box<p.budget*.9),hit=p.tier>0&&!flop&&(p.tv?pop>=70:take>0&&(!own||pop>=50)),bonus=hit?p.bonus||0:0,pay=own?Math.max(0,net):p.fee+share+bonus;
 // Only profit is income: getting your own money back isn't taxed.
 if(own)c.money=Math.max(Math.min(0,c.money),c.money+got+Math.round((p.budget-spent)*p.mine));else c.money+=pay;
 c.dirPay=(c.dirPay||0)+pay;d.skill=clamp(d.skill+Math.max(1,Math.round((p.tier?6:4)*(1-d.skill/125))));
 // Reputation follows the reviews and whether the backers got their money back.
 const back=!p.tier?0:p.tv?(pop-50)/9:take>0?Math.min(7,2+take/spent*3):Math.max(-7,-2+take/spent*6),was=d.rep;dirRep(d,(q-(p.tier?52:38))/6+back-(own?0:Math.min(10,over)),[22,68,90,100][p.tier]);
 d.cold=flop?d.cold+1:p.tier?0:d.cold;
 if(p.major)dirBond(d,p.major,(hit?14:flop?-14:3)-Math.min(8,over));
 if(p.tier&&!flop)d.renown=Math.min(100,d.renown+renownGain({renown:d.renown},(p.tier*3+pop/15+(hit?4:0))*2));
 let prize="",won=0;if(!p.tier&&ch((q-38)*.014)){won=px(ri(2,14)*500);c.money+=won;c.dirPay+=won;prize=pick(["Brass Heron Festival","Lowlight Shorts Week","Tin Roof Film Festival"]);dirRep(d,3,24)}
 const renewed=p.tv&&!c.retired&&ch(Math.min(.95,(pop*.7+q*.3+6)/100)*Math.pow(.95,Math.max(0,p.season-5))),name=n=>DIR.tone[n]?.[0],said=p.tier?dirVerdict(p,rates):"";
 const k={title:p.title,line:p.line,genre:p.genre,tv:p.tv,season:p.season,tier:p.tier,age:c.age,q,pop,box,budget:own?spent:p.budget,take,fee:p.fee,share:p.share,sharePay:share,bonus,pay:pay+won,flop,hit,over:own?0:over,studio:p.studio,renewed:p.tv?renewed:null,cast:p.cast.map(m=>({role:m.role,n:m.a.n,id:m.a.id||null,perf:dirPerfOf(m)})),prize,rates,tone:p.tone,theme:p.theme,rated:p.rated,script:p.script,story:!!p.story,seq:p.seq||0,...(own?{own:1,put,got,net,sold:sale?p.buyer:""}:{})};
 d.credits.unshift(k);add("mood",hit?6:flop?-8:prize?5:1);
 if(p.major&&dirMajor(p.major)[4].some(f=>f[0]===dirCanon(p.title))){(d.fr||(d.fr={}))[dirCanon(p.title)]=(+p.title.match(/\d+$/)||2)+1}
 if(d.deal&&d.deal.studio===p.major&&!--d.deal.left){r.free=" That was your last film for "+d.deal.studio+". You're free to work with anyone.";d.deal=null}
 for(const m of p.cast)if(m.a?.id){const w=person(m.a.id);if(w?.alive){w.close=clamp(w.close+(hit?6:flop?-3:2));w.actorFame=clamp((w.actorFame||0)+(hit?ri(3,8):0))}}
 if(c.actor&&hit&&speakingCredits(c.actor))repAdd(2);
 if(you)dirActed(p,k,you.a);
 const log=p.tv?p.title+" season "+p.season+" aired. Audience "+pop+"/100, critics "+q+"/100. You were paid "+money(pay)+"."+(renewed?" It's coming back for season "+(p.season+1)+".":" It won't be back.")+(r.why?" "+r.why:"")
  :own?p.title+", which you paid for yourself, "+(sale?"was sold to "+p.buyer+" for "+money(whole):"sold "+money(box)+" in tickets")+". You put in "+money(put)+" and got back "+money(got)+"."+(r.why&&!sale?" "+r.why:"")
  :p.tier?p.title+", directed by you, sold "+money(box)+" in tickets. The studio "+(take>0?"made":"lost")+" "+money(Math.abs(take))+", and you were paid "+money(pay)+"."+(r.why?" "+r.why:"")
  :"Your short film "+p.title+" was shown "+(prize?"at the "+prize+" and won "+money(won)+".":"to a small room. Some of them stayed for the end.");
 const card={kicker:p.tv?"Television":"Cinema",title:prize?"Festival winner":flop?"A flop":hit?"A hit":p.tier?"Your film is out":"Your short is out",tone:flop?"no":"yes",art:null,icon:"film",body:(p.tv?p.title+", season "+p.season+".":p.title+".")+(r.why?" "+r.why:"")+(said?" "+said:"")+(prize?" It won a prize at the "+prize+".":"")+(r.free||""),
  rows:[["Genre",p.genre+(name(p.tone)?" · "+name(p.tone):"")],...(p.theme?[["Theme",p.theme]]:[]),["Starring",k.cast.map(m=>m.n).slice(0,2).join(", ")],...(p.tier&&!p.tv?[["Budget",money(k.budget)],...(sale?[["Sold for",money(whole)]]:[["Ticket sales",money(box)]]),...(own?[]:[[take>0?"Studio's profit":"Studio's loss",money(Math.abs(take))]])]:[]),...(p.tv?[["Next season",renewed?"Renewed":"Canceled"]]:[]),...(k.over?[["Over budget",over+"%"]]:[]),...(own?[["You put in",money(put)],["You got back",money(got)]]:pay+won?[["Your pay",money(pay+won)+(bonus?" with the hit bonus":share?" ("+money(share)+" from tickets)":"")]]:[]),["Reputation",(d.rep-was<0?"−":"+")+Math.abs(d.rep-was)]],meters:[["Critics",q],["Audience",pop]]};
 // During the year it joins the news cards. Otherwise (you just chose how to sell it) the card comes straight up.
 if(NEWS)tell("act",log,{film:p.title,k:card.kicker,h:card.title,p:68,tone:card.tone,b:card.body,rows:card.rows,meters:card.meters,sum:(hit?"A hit":flop?"A flop":"Released")+" · you earned "+money(pay+won),brief:[["Your pay as director",money(pay+won)]]});else{write(log);NOTICES.push(card)}
 dirNominate(d,p,k);
 if(!renewed){d.proj=null;return}
 const next=Object.assign(p,{season:p.season+1,stage:"prep",made:c.age,q:0,buzz:Math.round((pop-50)/8),mor:clamp(Math.round((p.mor+60)/2)),alloc:null,sunk:0,script:Math.max(25,Math.min(97,p.script+ri(-10,8))),budget:Math.round(p.budget*(pop>=75?1.12:1)),fee:Math.round(Math.min(p.fee*1.06,Math.max(p.fee,dirFee(d,p.tier,true,p.budget,p.eps)*1.5))),pool:{},wrote:0,pressed:0});
 for(const m of next.cast){if(m.a.self){m.a=null;continue}m.a.pay=Math.round(m.a.pay*1.08);m.a.perf=clamp(Math.round(m.a.skill*.72)+ri(6,16))}}
/** Starring in your own film counts as a real acting credit. */
function dirActed(p,k,m){const a=C().actor;if(!a)return;const cr={title:p.title,role:p.tv?"Regular":"Lead",age:C().age,net:m.pay,perf:m.perf,critical:k.q,pop:k.pop,genre:p.genre,rate:p.tv?Math.round(m.pay/p.eps):m.pay,cut:0,fee:0,part:"Your own lead",studio:p.studio,own:1,...(p.tv?{season:p.season,episodes:p.eps,retention:k.pop,impact:k.q,renewed:k.renewed}:{box:k.box,budget:p.budget,share:0,sharePay:0})};
 cr.audience=creditAudience(cr);if(p.tv)cr.viewers=creditViewers(cr);if(k.flop)cr.flop=true;C().money+=m.pay;a.skill=clamp(a.skill+3);a.credits.unshift(cr);
 if(p.tier){if(k.flop)a.renown=Math.max(0,a.renown-1);else actorRecognition(a,cr.role,k.pop,Math.max(1,m.pay));if(m.perf>=75&&k.q>=75&&k.pop>=65&&ch(awardNominationChance("mine",m.perf,k.q,cr.audience,actRep(a),fame(),0)))awardAdd(a,[{cat:actCat(true,C().g,p.tv),kind:"mine",odds:awardBaseOdds("mine",m.perf,k.q,cr.audience,actRep(a),fame(),0)}],p.title,p.tv,{})}}

// ---- Awards ----
/** Strong reviews and a strong audience both count. Shorts have festivals instead. */
const dirMerit=k=>Math.round(k.q*.65+k.pop*.35);
const dirNomOdds=h=>Math.max(0,Math.min(55,(h-69)*2.5));
const dirWinOdds=(h,prior)=>Math.max(4,Math.min(42,9+(h-72)*1.3))*Math.max(.2,Math.pow(.8,Math.max(0,prior-1)));
const DIR_TECH=["Best Visual Effects","Best Production Design","Best Cinematography","Best Score"];
/** Everything a release is in the running for this year. It all waits for the one awards season, shared with acting. */
function dirNominate(d,p,k){if(!p.tier)return;const h=dirMerit(k),L=d.noms||(d.noms=[]),tv=!!p.tv,put=(cat,kind,score,x)=>{for(const b of awardBodies(tv,cat,kind,score,k))L.push({cat,kind,odds:b.odds,nm:b.nm,minor:b.minor,t:k.title,tv,side:"dir",...x})};
 put(tv?"Best Direction":"Best Director","mine",h);put(tv?seriesCat(k.genre,p.season===1&&!k.renewed):"Best Picture","show",h);
 if(k.story)put(tv?"Best Writing":"Best Screenplay","write",Math.round(h*.5+k.script*.5));
 const best=(k.rates||[]).slice(0,4).map((x,j)=>[x,j]).filter(x=>DIR.want[k.genre][x[1]]>=14).sort((a,b)=>b[0]-a[0])[0];if(best&&best[0]>=70)put(DIR_TECH[best[1]],"tech",Math.min(h+6,Math.round(best[0]*.6+h*.4)));
 let n=0;for(const m of p.cast)if(m.a.id&&dirPerfOf(m)>=74&&k.q>=66&&n<2){n++;put(actCat(m.role!=="Supporting",person(m.a.id)?.g,tv),"co",Math.round(dirPerfOf(m)*.6+h*.4)-6,{who:m.a.n,id:m.a.id})}
 // The other kind of prize.
 if(k.flop&&k.q<50&&ch(.55))d.worst=k.title;if(!L.length)delete d.noms}
function dirWorstResolve(x,i){const d=dirD(),c=C();
 if(x.id==="worst"){const win=ch(.55);d.awards.push({title:x.t,cat:"Worst Director",age:c.age,won:false,worst:win,minor:1,kind:"worst",nm:"Burnt Popcorns"});
  if(i===1){add("mood",win?-3:0);write(win?"You were named Worst Director for "+x.t+". A courier brought the trophy. It's a small, black, sticky bag.":"Someone else was named Worst Director. You slept fine.");S.verdict={kicker:"Burnt Popcorns",title:win?"You won, sadly":"You lost, happily",tone:win?"no":"yes"};return}
  if(!win){add("mood",3);dirRep(d,1);write("You sat through the Burnt Popcorns and lost Worst Director to someone worse. The room cheered for you anyway.");S.verdict={kicker:"Burnt Popcorns",title:"You lost, happily",tone:"yes"};return}
  queueP({kind:"dirp",ctx:{id:"speech",t:x.t},cat:"Burnt Popcorns",title:"Worst Director is...",tone:"no",text:"It's you. They hand you a trophy that is still warm, and point at the microphone.",choices:opts("Give a serious speech","Thank the popcorn","Read out your worst review")});return}
 const [p,good,bad]=[[.35+(c.st.charm-50)/200,"You talked about how hard it is to make anything at all. The laughing stopped, and then they stood up.","You talked for nine minutes. They played the fire alarm."],[.6+(c.st.charm-50)/200,"You thanked every kernel by name. It was the most watched clip of the week.","Nobody laughed. Somewhere, a kernel popped."],[.5+(c.st.smarts-50)/200,"You read it in the critic's voice. The critic laughed the hardest.","You got to the second line and it hurt more than you expected."]][i]||[1,"",""],ok=ch(p);
 dirRep(d,ok?i===0?4:3:-2);if(ok)d.renown=Math.min(100,d.renown+2);add("mood",ok?5:-5);write(ok?good:bad);S.verdict={kicker:"Burnt Popcorns",title:ok?"A good sport":"Tough crowd",tone:ok?"yes":"no",rows:[["Reputation",ok?i===0?"+4":"+3":"−2"]]}}
/** Ceremony results for the films you directed. awardResolve runs the night itself. */
function dirAwardWon(n,win){const d=dirD(),c=C(),cr=d.credits.find(k=>k.title===n.t);
 if(n.kind!=="co")d.awards.push({title:n.t,cat:n.cat,age:c.age,won:win,kind:n.kind,nm:n.nm,minor:n.minor?1:0});
 if(n.kind==="mine"&&!n.minor&&d.rival&&win)d.rival.l++;
 if(cr){cr.noms=(cr.noms||0)+1;cr.wins=(cr.wins||0)+(win?1:0)}
 if(win){dirRep(d,n.minor?1:n.kind==="mine"?6:n.kind==="show"||n.kind==="write"?4:1);if(n.kind!=="co")d.renown=Math.min(100,d.renown+renownGain({renown:d.renown},n.minor?4:n.kind==="mine"?24:n.kind==="tech"?5:14));else if(person(n.id))closer(n.id,n.minor?2:6)}}

// ---- The year ----
function dirDropProj(why,rep){const d=C().dir,p=d?.proj;if(!p)return;if(p.stage==="cut")return dirRelease(0);const n=dirRefund(p);tell("act",why+(n?" You got "+money(n)+" of your money back.":""),{k:"Directing",h:"You lost the project",p:72,tone:"no"});if(rep)dirRep(d,rep);d.proj=null}
/** Runs before the acting year, so a role in your own film reaches the same awards season. */
function dirYear(){const c=C(),d=c.dir;if(!d)return;const p=d.proj,note=(h,t,tone="no",x)=>tell("act",t,{k:"Directing",h,p:60,tone,...x}),dirLose=dirDropProj;
 if(p&&c.prison)return dirLose(p.tier&&!p.own?"The studio gave "+p.title+" to another director while you were locked up.":"Your "+(p.tier?"":"short ")+"film "+p.title+" was never finished.",0);
 if(p&&c.fugitive)return dirLose(p.own||!p.tier?p.title+" was never finished. You can't run a set while you're on the run.":p.title+" went ahead without you. You can't run a set while you're on the run.",p.own||!p.tier?0:-8);
 if(d.deal&&(c.age-d.deal.age>7||c.retired)){const t="Your three-film deal with "+d.deal.studio+" ran out. You're free to work with anyone.";note("The deal is over",t,"");d.deal=null}
 for(const s of (d.sold||[]).filter(s=>s.due<=c.age)){const pop=clamp(Math.round(s.q*.6+s.app*.25+ri(-15,30)));const t=s.title+", the script you sold, came out with another director. "+(pop>=70?"It was a hit, and your name is on it.":pop<40?"It flopped. They changed everything but the title.":"It did fine without you.");note(s.title,t,pop>=70?"yes":pop<40?"no":"",{k:"Cinema",meters:[["Audience",pop]]});dirRep(d,pop>=70?2:0,45);if(pop>=70)add("mood",-1)}
 if(d.sold)d.sold=d.sold.filter(s=>s.due>c.age);
 if(c.prison||c.retired)return;
 if(!p){dirCall();const last=d.credits[0]?.age;if(last!=null&&c.age-last>4&&d.rep>40)d.rep--;if(last!=null&&c.age-last>2&&d.renown>0&&ch(.5))d.renown--;return}
 for(const m of p.cast)if(m.a?.id&&!person(m.a.id)?.alive){if(p.stage==="prep"){note("A part is open",m.a.n+" has died. You need to recast the "+m.role.toLowerCase()+" in "+p.title+".");m.a=null;p.alloc=null}}
 if(p.stage==="prep"){if(c.age-p.made>=2)dirLose(p.tier&&!p.own?"You took too long to start filming, so "+p.studio+" gave "+p.title+" to someone else.":"You never got around to filming "+p.title+".",p.tier&&!p.own?-5:0);return}
 if(p.stage==="cut")return dirRelease(0);
 if(c.age>=p.due)return p.own&&p.tier?dirFinish(p):dirRelease();
 dirSetEvent(p)}
function dirArrest(prison){const c=C(),d=c.dir;if(!d||!(d.credits.length||d.proj))return;d.crimeAge=c.age;dirRep(d,prison?-20:-6);if(prison)dirDropProj(d.proj?.tier&&!d.proj.own?"The studio gave "+d.proj.title+" to another director.":"Your film was never finished.",0)}
/** For the obituary and the career summary. */
function dirFacts(){const d=C().dir;if(!d?.credits.length)return[];const best=[...d.credits].sort((x,y)=>dirMerit(y)-dirMerit(x)).slice(0,3).map(x=>x.title),box=d.credits.reduce((n,x)=>n+(x.box||0),0);
 return[["Directed",d.credits.length+" title"+(d.credits.length>1?"s":"")],["Best work",[...new Set(best)].join("; ")],["Awards",d.awards.filter(x=>x.won).length+(d.awards.filter(x=>x.won).length===1?" win":" wins")],...(box?[["Ticket sales",money(box)]]:[]),["Directing earnings",money(d.credits.reduce((n,x)=>n+x.pay,0))]]}

// ---- Popups ----
const dirAsk=(title,desc,rows,buttons,x)=>R("",false,null,{ask:Object.assign({a:"dir",title,cat:"Directing",icon:"film",art:null,desc,rows,buttons},x||{})});
const dirDone=(title,msg,tone="yes",x)=>R(msg,true,x&&(x.rows||x.meters)?{kicker:"Directing",title,body:msg,tone,art:null,icon:"film",rows:x.rows,meters:x.meters}:null,{title,tone,...x});
const dirNo=msg=>R(msg,false,{kicker:"Directing",title:"Not right now",body:msg,tone:"no",art:null,icon:"film"});
const dirBar=v=>Math.max(0,Math.min(100,Math.round(v)));
function dirAction(cmd,v){v=v||{};return act(0,()=>{
 const c=C(),[op,arg,arg2]=String(cmd).split("|"),stop=dirStop();if(stop)return dirNo(stop);const d=dirD(),p=d.proj;
 if(op==="me"){const w=d.awards.filter(x=>x.won);
  return dirAsk(c.first+" "+c.last,dirRank(d)+(p?", working on "+p.title:"")+".",[["Released",d.credits.length+" ("+d.credits.filter(x=>x.tv).length+" for TV)"],["Hits / flops",d.credits.filter(x=>x.hit).length+" / "+d.credits.filter(x=>x.flop).length],["Directing earnings",money(d.credits.reduce((n,x)=>n+x.pay,0))],["Awards won",w.length?w.length+" · "+[...new Set(w.map(x=>x.title))].slice(0,2).join(", "):"None yet"],...(d.rival&&d.rival.w+d.rival.l?[["Rival",d.rival.name+" · you lead "+d.rival.l+" to "+d.rival.w]]:[]),...(d.deal?[["Film deal",d.deal.studio+" · "+d.deal.left+" left"]]:[]),...(dirLaurel(d)?[["Recent winner","Pay +20%"]]:[]),...(d.cold>=2?[["Cold streak",d.cold+" flops in a row"]]:[])],[["Back","cancel"]],{cat:"You",meters:[["Reputation",d.rep],["Film craft",d.skill]]})}
 // ---- Learning ----
 if(op==="learn"){const cost=px(600),pay=px(9000);return dirAsk("Learn the Craft","Study it in a classroom, or carry coffee and watch how it's really done.",[["Workshop",money(cost)+" · craft +5"],["Assist on a set","Earn "+money(pay)+" · craft +6"],["Workshops left",Math.max(0,2-yrCount("dirClass"))+" this year"]],[...(yrCount("dirClass")<2&&d.skill<60?[["Take a workshop","class"]]:[]),...(!yrCount("dirAssist")&&!dirShooting()&&c.age>=16?[["Assist on a set","assist"]]:[]),["Back","cancel"]],{note:"",warn:d.skill>=60?"Workshops can't teach you any more. Only making films will.":"",meters:[["Film craft",d.skill]]})}
 if(op==="class"){const cost=px(600);if(yrCount("dirClass")>=2||d.skill>=60)return dirNo("There's no workshop left for you this year.");if(c.money<cost)return dirNo("You need "+money(cost)+" for a workshop.");c.money-=cost;yrBump("dirClass");d.skill=Math.min(60,d.skill+(c.st.smarts>=70?6:c.st.smarts<35?4:5));return dirDone("Workshop",pick(["You spent a week learning where to put the camera.","You learned to edit, mostly by ruining things.","You took apart a famous scene, shot by shot."])+" Film craft is now "+d.skill+"/100.")}
 if(op==="assist"){if(yrCount("dirAssist")||dirShooting()||c.age<16)return dirNo("You can't take a set job right now.");yrBump("dirAssist");const pay=px(9000),good=ch(.5+(c.st.charm-50)/200);c.money+=pay;c.dirPay=(c.dirPay||0)+pay;d.skill=Math.max(d.skill,Math.min(70,d.skill+6));add("stress",4);if(good)dirRep(d,2,20);
  return dirDone("Assistant on set",pick(["You fetched coffee for four months and watched everything.","You held a light until your arm shook, and learned why it was there.","You kept the call sheet, the peace and a list of every mistake."])+" You earned "+money(pay)+"."+(good?" The director remembered your name.":"")+" Film craft is now "+d.skill+"/100.")}
 // ---- Finding a project ----
 if(op==="short"){if(p)return dirNo("Finish "+p.title+" first.");if(c.money<px(2000))return dirNo("Even a short film costs "+money(px(2000))+".");
  return dirAsk("Make a Short Film","It's your story and your money. A good one gets you noticed at festivals.",[["Costs from",money(px(2000))],["Can lift reputation to","22"]],[["Next","shortCost"],["Never mind","cancel"]],{form:[{type:"select",id:"dg",label:"What kind of story?",opts:DIR_GENRES.map((g,i)=>[i,g]),val:0}]})}
 if(op==="shortCost"||op==="shortDo"){if(p)return dirNo("Finish "+p.title+" first.");const g=DIR_GENRES[op==="shortDo"?+arg:+(v.dg||0)]||"Drama",lo=px(2000),hi=Math.max(lo,Math.min(c.money,px(25000)));if(c.money<lo)return dirNo("You need "+money(lo)+".");
  if(op==="shortCost")return dirAsk("Pay for Your Film","How much of your own money goes into this "+g.toLowerCase()+" short? More money shows on screen.",[["Your money",money(c.money)]],[["Start the film","shortDo|"+DIR_GENRES.indexOf(g)],["Never mind","cancel"]],{form:[{type:"range",id:"pf1",label:"Budget",min:lo,max:hi,step:Math.max(1,px(100)),val:Math.min(hi,px(6000))}]});
  const n=Math.max(lo,Math.min(hi,Math.round(+v.pf1||lo))),used=new Set(d.credits.map(x=>x.title)),L=DIR.film[g],x=L.find(x=>!used.has(x[0]))||pick(L);c.money-=n;dirOffers();
  dirStart({title:x[0],line:x[1],genre:g,tier:0,budget:n,script:clamp(Math.round(25+c.st.smarts*.35+d.skill*.2)+ri(-8,14)),fee:0,studio:"You"});return dirDone("Your own film","You wrote "+x[0]+". "+x[1]+" Now find a lead and split up the "+money(n)+".","yes",{started:1})}
 if(op==="view"||op==="pitch"||op==="pitchDo"||op==="bid"||op==="take"){const r=dirJob(arg);if(p)return dirNo("Finish "+p.title+" first.");if(!r)return dirNo("That script is gone.");if(c.age<18)return dirNo("Studios only hire adults. Make short films until you're 18.");
  const left=4-yrCount("dirPitch"),gap=dirBound(d,r.studio)||dirGap(d,r.tier,r.need),odds=dirPitch(d,r),drags=dirDrags(d),kind=dirKind(r);
  if(r.st==="closed")return dirNo("They hired someone else.");
  const rows=[["Type",kind+" · "+r.genre],...(r.rated!=null?[["Audience",DIR.rated[r.rated][0]]]:[]),["Studio",r.studio],["Budget",money(r.budget)+(r.tv?" a season":"")],["Your fee",r.tv?r.eps+" × "+money(r.fee/r.eps):money(r.fee)],...(r.bonus?[["If it's a hit","+"+money(r.bonus)]]:[]),...(r.share?[["Ticket sales",r.share+"% to you"]]:[])],meters=[["Script",r.st==="open"?r.est:r.script],["Demand for "+r.genre.toLowerCase(),d.heat[r.genre]]];
  if(r.st==="open"){
   if(op==="pitch"||op==="pitchDo"){if(gap)return dirNo(gap);if(left<=0)return dirNo("You've pitched four times this year. New scripts arrive on your birthday.");
    const L=r.like||[0,0],T=DIR.theme[r.genre];
    if(op==="pitch")return dirAsk("Your Idea","Tell "+r.studio+" how you'd make "+r.title+". You've heard they want "+(r.hint?"it to be about \""+T[L[1]].toLowerCase()+"\"":"something "+DIR.tone[L[0]][0].toLowerCase())+".",[["Your chances",odds+"% before your idea"],["The right idea","Adds up to 20%"],["Popular this year",dirHotTheme(d,r.genre)]],[["Make the pitch","pitchDo|"+r.k],["Never mind","cancel"]],{cat:"The pitch",form:[{type:"select",id:"tn",label:"Tone",opts:DIR.tone.map((t,i)=>[i,t[0]]),val:0},{type:"select",id:"th",label:"Theme",opts:T.map((t,i)=>[i,t]),val:0}]});
    const tn=Math.max(0,Math.min(DIR.tone.length-1,Math.round(+v.tn)||0)),th=Math.max(0,Math.min(T.length-1,Math.round(+v.th)||0)),fits=dirSuits(tn,r.genre),mind=(tn===L[0]?12:fits?0:-14)+(th===L[1]?8:-2);yrBump("dirPitch");
    if(!ch(Math.max(3,Math.min(95,odds+mind))/100)){r.st="closed";if(r.major)dirBond(d,r.major,-1);return dirDone("They passed",(!fits?pick(["\"A "+DIR.tone[tn][0].toLowerCase()+" "+r.genre.toLowerCase()+"?\" they said, and looked at the door.","They asked if you were joking. You weren't."]):pick(["You talked for 20 minutes. They looked at their phones for 15.","They loved your ideas and hired someone else.","They said they'd call. They called someone else."]))+" "+r.title+" went to "+(d.rival&&ch(.4)?d.rival.name+", your rival":"another director")+".","no")}
    r.st="won";r.tone=tn;r.theme=T[th];r.vq=(r.vq||0)+(fits?3:-3);r.vb=(r.vb||0)+(r.theme===dirHotTheme(d,r.genre)?5:0)}
   else return dirAsk(r.title,r.line+(gap?" "+gap:""),[...rows,...(gap?[]:[["Your pitch",odds+"% chance"+(drags.length?" · held back by "+drags.join(", "):"")]])],gap||left<=0?[["Back","cancel"]]:[["Pitch your idea","pitch|"+r.k],["Never mind","cancel"]],{cat:r.tv?"Television":"Film",meters,warn:!gap&&left<=0?"You've used all four pitches this year.":""})}
  if(op==="bid"&&!r.bid){const pts=r.tv?0:r.tier===1?3:r.tier===2?2:d.rep>=90?8:d.rep>=75?4:1,n=Math.max(5,Math.min(85,Math.round(30+(d.rep-(r.need||DIR.need[r.tier])[0])*.8+(c.st.charm-50)*.3-(arg2==="1"?8:0))));r.bid=1;
   if(ch(n/100)){if(arg2==="1")r.share+=pts;else{r.fee=Math.round(r.fee*1.2/Math.max(1,r.eps))*Math.max(1,r.eps);if(r.bonus)r.bonus=Math.round(r.fee*.25)}r.said="They agreed."}else if(ch(.15)){r.st="closed";return dirDone("Offer withdrawn","They didn't like being pushed, so they hired someone cheaper.","no")}else r.said="They wouldn't move.";return dirAction("view|"+r.k)}
  if(op==="take"){if(r.st!=="won")return dirNo("They haven't hired you.");if(gap)return dirNo(gap);dirStart(r);r.st="closed";if(r.story){const s=dirScript(r.story);if(s)dirDrop(d,s)}return dirDone("You're the director",r.title+" is yours. Find your cast, split up the budget, then start filming.","yes",{started:1})}
  const pts=r.tv?0:r.tier===1?3:r.tier===2?2:d.rep>=90?8:d.rep>=75?4:1;
  return dirAsk(r.story?"They want your script!":"You got the job!",(r.said?r.said+" ":"")+r.studio+(r.story?" will pay for ":" wants you for ")+r.title+(r.story?", with you directing.":".")+(r.bid?"":" You can push once for better terms. They might walk away."),[["Your fee",r.tv?r.eps+" × "+money(r.fee/r.eps):money(r.fee)],...(r.tv?[]:[["Ticket sales",r.share?r.share+"% to you":"None"]]),...(r.bonus?[["If it's a hit","+"+money(r.bonus)]]:[]),["Budget to work with",money(r.budget)]],[["Take the job","take|"+r.k],...(r.bid?[]:[["Ask for 20% more","bid|"+r.k+"|0"],...(r.tv?[]:[["Ask for "+pts+"% of ticket sales","bid|"+r.k+"|1"]])]),["Never mind","cancel"]],{cat:"Contract"})}
 if(op==="credit"){const k=d.credits[+arg];if(!k)return dirNo("That title is unavailable.");const same=x=>dirCanon(x.title)===dirCanon(k.title),more=k.hit&&k.tier&&!k.tv&&k.story&&!(d.scripts||[]).some(same)&&!d.credits.slice(0,+arg).some(same);
  return dirAsk(k.title,(k.tv?"Season "+k.season+". ":"")+"Released when you were "+k.age+".",[["Type",dirKind(k)+" · "+k.genre],...(k.tone!=null?[["Style",DIR.tone[k.tone][0]+(k.theme?" · "+k.theme:"")]]:[]),["Starring",k.cast.map(m=>m.n).slice(0,2).join(", ")],["Budget",money(k.budget)],...(k.own?[k.sold?["Sold to",k.sold]:["Ticket sales",money(k.box)],["You put in",money(k.put)],["You got back",money(k.got)]]:[...(k.take!=null?[["Ticket sales",money(k.box)]]:[]),["You earned",money(k.pay)]]),...(k.noms?[["Awards",(k.wins||0)+" won of "+k.noms]]:k.prize?[["Festival prize",k.prize]]:[])],[...(more?[["Write a sequel","sequel|"+arg]]:[]),["Back","cancel"]],{cat:k.flop?"Flop":k.hit?"Hit":"Your films",meters:[["Critics",k.q],["Audience",k.pop],...(k.rates||[]).map((x,j)=>[["Effects","Sets","Camera","Music","Marketing"][j],x])]})}
 // ---- Your own scripts ----
 const full=(d.scripts||[]).length>=5,wrote=!!yrCount("dirWrite");
 if(op==="sequel"){const k=d.credits[+arg];if(!k||!k.story||!k.hit||k.tv)return dirNo("You can't write a sequel to that.");if(full)return dirNo("Your drawer is full. Get rid of a script first.");if(wrote)return dirNo("You've already written a script this year.");if((d.scripts||[]).some(x=>dirCanon(x.title)===dirCanon(k.title)))return dirNo("You've already written that sequel.");yrBump("dirWrite");dirOffers();const n=(+(k.title.match(/ (\d+)$/)||[])[1]||1)+1,seq=(k.seq||0)+1,tier=Math.min(3,k.tier+1);
  const s={id:(d.sid=(d.sid||0)+1),title:dirCanon(k.title)+" "+n,line:k.line||"The story isn't over.",genre:k.genre,tv:false,tier,rated:k.rated??1,hero:0,theme:k.theme||DIR.theme[k.genre][0],tone:k.tone??0,end:0,age:c.age,draft:1,tried:{},seq,q:Math.max(10,Math.min(92,Math.round((k.script||50)*.45+c.st.smarts*.15+d.skill*.1+writeTalent()*.15+8-seq*4)+ri(-8,8))),eps:0,budget:dirPay([0,ri(30,70)/10,ri(25,65),ri(110,220)][tier]*1e6)};(d.scripts||(d.scripts=[])).push(s);return dirDone(s.title,"People already know the name, so studios will like it more. The story is harder the second time.","yes",{page:"dirscript",arg:s.id})}
 if(op==="new"||op==="new2"||op==="newDo"){if(full)return dirNo("Your drawer is full. Get rid of a script first.");if(wrote)return dirNo("You've already written a script this year.");dirOffers();const N=(k,hi)=>Math.max(0,Math.min(hi,Math.round(+v[k])||0));
  if(op==="new")return dirAsk("Write a Script","What do you want to make? Bigger films are harder to sell.",[],[["Next","new2"],["Never mind","cancel"]],{cat:"Writing",form:[{type:"select",id:"w0",label:"Format",opts:[[0,"Film"],[1,"TV show"]],val:0},{type:"select",id:"w1",label:"Genre",opts:DIR_GENRES.map((g,i)=>[i,g+(d.heat[g]>=70?" (in demand)":d.heat[g]<=30?" (out of fashion)":"")]),val:0},{type:"select",id:"w2",label:"Size",opts:[[1,"Small"],[2,"Medium"],[3,"Epic"]],val:1},{type:"select",id:"w3",label:"Audience",opts:DIR.rated.map((x,i)=>[i,x[0]]),val:1}]});
  if(op==="new2"){const a=[N("w0",1),N("w1",DIR_GENRES.length-1),Math.max(1,N("w2",3)),N("w3",2)],g=DIR_GENRES[a[1]];return dirAsk("Your Story","People can't get enough of \""+dirHotTheme(d,g).toLowerCase()+"\" this year.",[],[["Write it","newDo|"+a.join(",")],["Never mind","cancel"]],{cat:g+(a[0]?" show":" film"),form:[{type:"select",id:"w4",label:"Who is it about?",opts:DIR.hero.map((h,i)=>[i,h[0]]),val:0},{type:"select",id:"w5",label:"Theme",opts:DIR.theme[g].map((t,i)=>[i,t]),val:0},{type:"select",id:"w6",label:"Tone",opts:DIR.tone.map((t,i)=>[i,t[0]]),val:0},{type:"select",id:"w7",label:"How does it end?",opts:DIR.end.map((t,i)=>[i,t[0]]),val:0}]})}
  yrBump("dirWrite");add("stress",4);const s=dirWrite([...String(arg||"").split(",").slice(0,4),v.w4,v.w5,v.w6,v.w7]);return dirDone(s.title,s.line+(s.twist?" Nobody will see the ending coming.":s.twist===false?" Everyone will see the twist coming.":"")+(s.stale?" It feels a lot like your last one.":""),"yes",{page:"dirscript",arg:s.id,rows:[["Type",(s.tv?"TV show":"Film")+" · "+s.genre]],meters:[["Script",s.q],["Studio appeal",dirAppeal(s,d)]]})}
 if(["title","shop","shopAsk","shopDo","notes","sell","sellDo","rework","reworkDo","toss","tossDo","fund","fund2","fundDo"].includes(op)){const s=dirScript(arg);if(!s)return dirNo("That script is gone.");dirOffers();
  if(op==="title"){s.title=s.seq?s.title:dirTitle2(d,s.genre);return dirDone("A new title","It's now called "+s.title+".")}
  if(op==="toss")return dirAsk("Throw It Away","Throw out "+s.title+"? You can't get it back.",[],[["Throw it away","tossDo|"+s.id],["Never mind","cancel"]],{cat:"Writing"});
  if(op==="tossDo"){dirDrop(d,s);return dirDone("Gone","You threw out "+s.title+". The bin liked it.","")}
  if(op==="rework"){if(s.age===c.age&&s.draft>1||s.worked===c.age)return dirNo("You've worked on it enough this year.");if(s.draft>=4)return dirNo("There's nothing left to fix. It's as good as it will get.");
   return dirAsk("Rework "+s.title,"Every studio will look at a new draft again, even the ones that passed.",[["Make it better","Usually script +7"],["Make it easier to sell","Appeal +10, script −4"],["Stress","+3"]],[["Make it better","reworkDo|"+s.id+"|0"],["Make it easier to sell","reworkDo|"+s.id+"|1"],["Never mind","cancel"]],{cat:"Writing",meters:[["Script",s.q],["Studio appeal",dirAppeal(s,d)]]})}
  if(op==="reworkDo"){if(s.worked===c.age||s.draft>=4)return dirNo("You've worked on it enough this year.");s.worked=c.age;s.draft++;s.tried={};s.deal=null;add("stress",3);let good=true;if(arg2==="1"){s.sweet=(s.sweet||0)+12;s.q=Math.max(5,s.q-4)}else{good=ch(Math.max(.2,Math.min(.92,.56+(c.st.smarts-50)/160+d.skill/600+writeTalent()/350)));s.q=Math.max(5,Math.min(97,s.q+(good?7:-2)))}
   return dirDone("Draft "+s.draft,arg2==="1"?"You cut the slow parts and added a dog. Studios will like it more.":good?"You found the scene the whole story was missing.":"You moved everything around and then moved most of it back.",good?"yes":"no",{meters:[["Script",s.q],["Studio appeal",dirAppeal(s,d)]]})}
  if(c.age<18)return dirNo("You need to be 18 to sign a contract. Keep writing until then.");
  // Selling the pages and walking away.
  if(op==="sell"||op==="sellDo"){const price=dirPages(d,s),n=Math.max(5,Math.min(85,Math.round(20+(dirAppeal(s,d)-40)*1.1)));if(d.deal)return dirNo(dirBound(d,""));if(s.offered===s.draft)return dirNo("Nobody wanted to buy this draft. Rework it and try again.");
   if(op==="sell")return dirAsk("Sell the Script","Take the money and let someone else direct it.",[["They'd pay about",money(price)],["Chance of a buyer",n+"%"]],[["Sell it","sellDo|"+s.id],["Never mind","cancel"]],{cat:"Writing",warn:"You won't get it back, even if it becomes a hit."});
   s.offered=s.draft;if(!ch(n/100))return dirDone("No buyers","Your script went to eleven offices and came back with eleven coffee rings.","no");dirDrop(d,s);(d.sold||(d.sold=[])).push({title:s.title,q:s.q,app:dirAppeal(s,d),due:c.age+ri(1,2)});c.money+=price;c.dirPay=(c.dirPay||0)+price;dirRep(d,2,30);return dirDone("Sold","Someone paid "+money(price)+" for "+s.title+". You'll have to buy a ticket like everyone else.")}
  if(p)return dirNo("Finish "+p.title+" first.");
  if(op==="shop"){const L=DIR.majors.filter(m=>s.tried[m[0]]!==s.draft&&!dirBound(d,m[0]));if(!L.length)return dirNo(d.deal?dirBound(d,"")+" They've already passed on this draft.":"Every studio has seen this draft. Rework it, sell it or pay for it yourself.");
   return dirAsk("Pitch "+s.title,"Every studio has its own taste. Each one looks at a draft once.",[["Asking for",money(s.budget)+(s.tv?" a season":"")],["Pitches left",Math.max(0,4-yrCount("dirPitch"))+" this year"]],[["Next","shopAsk|"+s.id],["Never mind","cancel"]],{cat:"The pitch",form:[{type:"select",id:"st",label:"Studio",opts:L.map(m=>[DIR.majors.indexOf(m),m[0]+" · "+m[1].slice(0,3).join(", ")]),val:DIR.majors.indexOf(L[0])}]})}
  if(op==="shopAsk"||op==="shopDo"){const m=DIR.majors[op==="shopDo"?+arg2:+v.st];if(!m||s.tried[m[0]]===s.draft)return dirNo("They've already seen this draft.");const b=dirBound(d,m[0]),gap=b||dirGap(d,s.tier),n=dirBuyOdds(d,s,m),left=4-yrCount("dirPitch");
   if(op==="shopAsk")return dirAsk(m[0],m[3]+" They like "+DIR.tone[m[2]][0].toLowerCase()+" "+m[1][0].toLowerCase()+" and "+m[1][1].toLowerCase()+"."+(gap?" "+gap:""),gap?[["For a film this size",money(s.budget)]]:[["Asking for",money(s.budget)],["Your chances",n+"%"]],gap||left<=0?[["Back","cancel"]]:[["Pitch it","shopDo|"+s.id+"|"+DIR.majors.indexOf(m)],["Never mind","cancel"]],{cat:"The pitch",warn:gap?"You could write something smaller, sell it, or pay for it yourself.":left<=0?"You've used all four pitches this year.":"",meters:[["Studio appeal",dirAppeal(s,d)],["Relationship",dirRel(d,m[0])]]});
   if(gap)return dirNo(gap);if(left<=0)return dirNo("You've pitched four times this year.");yrBump("dirPitch");s.tried[m[0]]=s.draft;const x=ri(1,100);
   if(x<=n){dirGreen(d,s,m);return dirAction("view|o"+s.id)}
   const out=[...(s.tv?[]:[["Pay for it yourself","fund|"+s.id]]),...(s.draft<4&&s.worked!==c.age?[["Rework it","rework|"+s.id]]:[]),["Put it in the drawer","cancel"]];
   if(x<=n+18&&(s.end!==0||s.tone!==m[2]))return dirAsk("Yes, if...",m[0]+" will make "+s.title+" if you change it. They want it "+DIR.tone[m[2]][0].toLowerCase()+(s.end!==0?", with a happy ending":"")+".",[["Budget",money(s.budget)],["Script","−6"]],[["Make the changes","notes|"+s.id+"|"+DIR.majors.indexOf(m)],...out.filter(b=>b[1]!=="rework|"+s.id)],{cat:"Notes",meters:[["Script",s.q]]});
   return dirAsk("They passed",m[0]+" won't make "+s.title+". "+dirWhyNot(d,s,m),[],out,{cat:"The pitch",meters:[["Script",s.q],["Studio appeal",dirAppeal(s,d)]]})}
  if(op==="notes"){const m=DIR.majors[+arg2];if(!m||s.tried[m[0]]!==s.draft||dirBound(d,m[0])||dirGap(d,s.tier))return dirNo("That offer is gone.");s.q=Math.max(5,s.q-6);s.tone=m[2];s.end=0;dirGreen(d,s,m);dirBond(d,m[0],3);return dirAction("view|o"+s.id)}
  // Your own money.
  if(s.tv)return dirNo("A show needs a network. You can only pay for films yourself.");if(d.deal)return dirNo(dirBound(d,""));const lo=dirMinOwn(),hi=Math.min(Math.floor(c.money),px(1.5e8));if(hi<lo)return dirNo("The smallest real film costs "+money(lo)+".");
  if(op==="fund")return dirAsk("Pay for It Yourself","No studio and no notes. If "+s.title+" flops, your money is gone. If it works, you keep the profit.",[["Your money",money(c.money)],["A fuller crew","From "+money(px(8e6))]],[["Next","fund2|"+s.id],["Never mind","cancel"]],{cat:"Your money",form:[{type:"range",id:"pf1",label:"You put in",min:lo,max:hi,step:1,log:1,val:Math.max(lo,Math.min(hi,Math.round(c.money*.25/1000)*1000))}],meters:[["Script",s.q]]});
  const n=Math.max(lo,Math.min(hi,Math.round(op==="fundDo"?+String(cmd).split("|")[3]:+v.pf1)||lo)),can=d.rep>=12;
  if(op==="fund2")return dirAsk("Who's Paying?","Investors would match your "+money(n)+", so the film gets twice the budget. They'd keep 60% of what comes back.",[["On your own","Budget "+money(n)],["With investors",can?"Budget "+money(n*2):"Needs reputation 12"]],[["Do it alone","fundDo|"+s.id+"|0|"+n],...(can?[["Bring in investors","fundDo|"+s.id+"|1|"+n]]:[]),["Never mind","cancel"]],{cat:"Your money",warn:n>c.money*.6?"That's most of what you have.":""});
  const two=arg2==="1"&&can,total=n*(two?2:1);c.money-=n;dirStart({title:s.title,line:s.line,genre:s.genre,tier:dirOwnTier(total),budget:total,script:s.q,fee:0,studio:"Your own production",tone:s.tone,theme:s.theme,rated:s.rated,story:s.id,seq:s.seq||0,...dirVibe(d,s)},{own:1,mine:two?.5:1});dirDrop(d,s);
  return dirDone("It's your film",s.title+" has a budget of "+money(total)+". Find your cast, split up the money, then start filming.","yes",{started:1})}
 // ---- The big studios ----
 if(op==="deal"||op==="dealDo"||op==="undeal"||op==="undealDo"||op==="lunch"||op==="lunchDo"){const m=DIR.majors[+arg];if(!m)return dirNo("They're not in.");const rel=dirRel(d,m[0]);
  if(op==="lunch"||op==="lunchDo"){const cost=px(400),n=Math.max(15,Math.min(92,Math.round(55+(c.st.charm-50)*.5+(c.karma-50)*.1)));if(yrCount("dirLunch"))return dirNo("You've done enough networking for one year.");if(c.money<cost)return dirNo("You need "+money(cost)+" for lunch.");
   if(op==="lunch")return dirAsk("Lunch With "+m[0],"Buy lunch for someone who can say yes.",[["Costs",money(cost)],["If it goes well",n+"% · relationship +8"],["If not","Relationship −3"]],[["Book a table","lunchDo|"+arg],["Never mind","cancel"]],{cat:"Networking",meters:[["Relationship",rel]]});
   yrBump("dirLunch");c.money-=cost;const ok=ch(n/100);dirBond(d,m[0],ok?8:-3);return dirDone(ok?"A good lunch":"A long lunch",ok?pick(["You didn't mention work until dessert. It worked.","They laughed at your story about the wet sofa."]):pick(["They took three calls and left before the bill.","You knocked a full glass into the wrong lap."]),ok?"yes":"no",{meters:[["Relationship",dirRel(d,m[0])]]})}
  if(op==="undeal"||op==="undealDo"){if(d.deal?.studio!==m[0])return dirNo("You don't have a deal with them.");if(p?.major===m[0])return dirNo("Finish "+p.title+" first.");if(op==="undeal")return dirAsk("Break the Deal","Walk away from "+m[0]+" with "+d.deal.left+" left to make.",[["Reputation","−8"],["Relationship","−35"]],[["Break it","undealDo|"+arg],["Never mind","cancel"]],{cat:"Contract"});d.deal=null;dirRep(d,-8);dirBond(d,m[0],-35);return dirDone("Deal broken",m[0]+" took your name off the parking space.","no")}
  const s=d.deal?"You already have a deal with "+d.deal.studio+".":rel<55?"They want to know you better first.":d.rep<50?"They want reputation 50. Yours is "+d.rep+".":p&&p.major!==m[0]?"Finish "+p.title+" first.":"";if(s)return dirNo(s);
  if(op==="deal")return dirAsk("Three-Film Deal",m[0]+" wants your next three films. You can't work for anyone else until they're done.",[["Your fee","25% higher"],["Pitching","None needed for their films"],["Runs for","7 years at most"]],[["Sign it","dealDo|"+arg],["Never mind","cancel"]],{cat:"Contract",meters:[["Relationship",rel]]});
  d.deal={studio:m[0],left:3,age:c.age};const r=dirBig()[+arg];if(r.st==="open"){r.st="won";r.fee=Math.round(r.fee*1.25);r.bonus=Math.round(r.fee*.25)}return dirDone("Signed","Your next three films belong to "+m[0]+". There's a parking space with your name on it.")}
 // ---- Quick jobs ----
 if(op==="gig"||op==="gigDo"){if(c.age<18)return dirNo("You need to be 18 for paid directing work.");const left=2-yrCount("dirGig"),J=[["Commercial",dirPay(8000+d.rep*900),2,.75+(c.st.charm-50)/250],["Music video",dirPay(4000+d.rep*350),3,.55+(c.st.mood-50)/300+d.skill/400],["TV episode",dirPay(42000+d.rep*400),4,.5+d.skill/250+(c.st.smarts-50)/300]],can=i=>i<2||d.rep>=20&&d.skill>=25;if(left<=0)return dirNo("You've taken two quick jobs this year. That's plenty.");
  if(op==="gig")return dirAsk("Quick Jobs","A few days of work between bigger things. Do it well and people hear about it.",J.map((j,i)=>[j[0],can(i)?money(j[1])+" · craft +"+j[2]:"Needs reputation 20, craft 25"]),[...J.map((j,i)=>[j[0],"gigDo|"+i]).filter((_,i)=>can(i)),["Never mind","cancel"]],{cat:"Work",note:"",meters:[["Film craft",d.skill]]});
  const i=+arg,j=J[i];if(!j||!can(i))return dirNo("That job isn't open to you.");yrBump("dirGig");c.money+=j[1];c.dirPay=(c.dirPay||0)+j[1];const ok=ch(Math.max(.15,Math.min(.92,j[3])));d.skill=Math.max(d.skill,Math.min(75,d.skill+j[2]));dirRep(d,ok?2:-1,[20,30,45][i]);add("stress",2);
  return dirDone(j[0],(ok?["You made a mop look heroic. The mop company cried.","The band hated it. The fans watched it nine million times.","You directed episode six. It's the one everybody talks about."]:["You filmed a sandwich for 14 hours. It wilted.","The singer walked out, so you filmed the drummer.","You directed episode six. The network showed episode seven instead."])[i]+" You were paid "+money(j[1])+".",ok?"yes":"no",{meters:[["Film craft",d.skill],["Reputation",d.rep]]})}
 if(!p)return dirNo("You don't have a project right now.");
 const prep=p.stage==="prep",m=p.cast[+arg];
 // ---- The project ----
 if(op==="project")return dirAsk(p.title,p.line,[["Type",dirKind(p)+" · "+p.genre+(p.tv?" · season "+p.season:"")],...(p.tone!=null?[["Style",DIR.tone[p.tone][0]+(p.theme?" · "+p.theme:"")]]:[]),["Budget",money(p.budget)],["Your fee",p.fee?money(p.fee)+(p.share?" + "+p.share+"% of tickets":""):p.mine<1?"40% of what it makes":p.tier?"Everything it makes":"None, it's your own film"],...(p.bonus?[["If it's a hit","+"+money(p.bonus)]]:[]),["Stage",prep?"Getting ready":"Filming, out "+(p.due-c.age>1?"in "+(p.due-c.age)+" years":"next year")]],[["Back","cancel"]],{cat:p.own?"Your film":p.studio,meters:[["Script",p.script],["Crew morale",p.mor],["Demand for "+p.genre.toLowerCase(),d.heat?.[p.genre]??50]]});
 if(op==="write"||op==="writeDo"){if(p.wrote||!prep)return dirNo(prep?"The script is as good as you can make it.":"You're already filming it.");const n=Math.max(15,Math.min(95,Math.round(44+(c.st.smarts-50)*.5+d.skill*.15+writeTalent()*.3)));
  if(op==="write")return dirAsk("Work on the Script","Lock the door and rewrite the weak scenes. You can do it once.",[["If it works",n+"% · script +8"],["If not","Script −3"],["Stress","+4"]],[["Rewrite it","writeDo"],["Never mind","cancel"]],{meters:[["Script",p.script]]});
  p.wrote=1;add("stress",4);const ok=ch(n/100);p.script=Math.max(5,Math.min(100,p.script+(ok?8:-3)));return dirDone(ok?"A better script":"Too many cooks",(ok?"The second act finally works.":"You cut the best joke by mistake.")+" Script quality is now "+p.script+"/100.",ok?"yes":"no")}
 if(op==="press"||op==="pressDo"){if(p.pressed===c.age)return dirNo("You've talked to the press this year.");const n=Math.max(15,Math.min(92,Math.round(50+(c.st.charm-50)*.45+(c.looks-50)*.3)));
  if(op==="press")return dirAsk("Talk to the Press","Give an interview about "+p.title+". Charm and looks help.",[["If it goes well",n+"% · buzz +6"],["If not","Buzz −3"]],[["Do the interview","pressDo"],["Never mind","cancel"]]);
  p.pressed=c.age;const ok=ch(n/100);p.buzz+=ok?6:-3;return dirDone(ok?"People are talking":"A bad quote",ok?pick(["You told one good story and everyone printed it.","The photo alone was worth it."]):pick(["You called your own film \"fine\". That was the headline.","You talked for an hour. They printed one word."]),ok?"yes":"no")}
 if(op==="budget"||op==="budgetDo"){if(!prep)return dirNo("You're already filming. The money is spent.");const left=dirLeft(p),names=DIR.part.map((s,j)=>j===4&&!p.tier?"Festival entries":s),paid=p.budget-p.sunk-left;
  if(op==="budgetDo"){const u=[0,1,2,3,4].map(j=>Math.max(0,Math.min(100,Math.round(+v["sp"+j]||0))));let t=0;p.alloc=u.map(x=>{x=Math.min(x,100-t);t+=x;return Math.floor(left*x/100)});
   return dirDone("Budget approved","The money for "+p.title+" is split up, with "+money(dirReserve(p))+" kept back for surprises. Ratings are out of 100.","yes",{meters:DIR.part.map((s,j)=>[["Effects","Sets","Camera","Music",p.tier?"Marketing":"Entries"][j],dirRate(p,j)])})}
  // Start from what you chose last time, or an even split that leaves a little spare.
  const cur=p.alloc?p.alloc.map(x=>left?Math.round(x/left*100):0):[18,18,18,18,18];
  return dirAsk("Budget","More money gives a part a better rating. The notes show what "+p.genre.toLowerCase()+" fans care about."+(p.own?" You get back what you don't use.":""),[["Budget",money(p.budget)],...(paid?[["Cast pay","−"+money(paid)]]:[]),...(p.sunk?[["Casting calls","−"+money(p.sunk)]]:[]),...(left<p.budget?[["Left to split",money(left)]]:[])],[["Approve the budget","budgetDo"],["Never mind","cancel"]],{warn:p.cast.some(m=>!m.a)?"You still have parts to cast. Their pay comes out of this.":"",form:[{type:"split",id:"sp",rate:1,total:left,items:names.map((n,j)=>[n,cur[j],dirCares(p,j)]),label:"Kept for surprises"}]})}
 // ---- Cast ----
 if(op==="pick"){const x=dirPool(p,+arg)[+arg2];if(!prep||!m||m.a||!x)return dirNo("They're not available.");const Q=DIR.quirk.find(q=>q[0]===x.quirk),left=dirLeft(p),b=[1,0,2].filter(k=>dirOfferPay(x,k)<=left&&!(k===2&&dirYes(p,x,1)>=90));
  return dirAsk(x.n,(x.pid?"You two know each other. ":"")+m.role+" role in "+p.title+".",[["Age",x.age],["Wants",money(x.ask)],["Known for",Q[1]],["Left in the budget",money(left)]],[...b.map(k=>[["Offer 20% less","Offer "+money(dirOfferPay(x,1)),"Offer 25% more"][k]+" · "+dirYes(p,x,k)+"%","offer|"+arg+"|"+arg2+"|"+k]),["Never mind","cancel"]],{cat:"Casting",warn:b.length?"":"You can't afford them.",meters:[["Reputation",x.fame],["Acting",x.skill]]})}
 if(op==="offer"){const L=dirPool(p,+arg),x=L[+arg2],k=+String(cmd).split("|")[3];if(!prep||!m||m.a||!x||!(k>=0&&k<3))return dirNo("They're not available.");const pay=dirOfferPay(x,k);if(pay>dirLeft(p))return dirNo("There isn't enough left in the budget.");
  if(!ch(dirYes(p,x,k)/100)){L.splice(+arg2,1);return dirDone("They said no",k===0?x.n+"'s agent laughed and hung up.":x.fame>d.rep+15?x.n+" doesn't work with directors they've never heard of.":x.n+" read the script and passed.","no")}
  dirSign(p,+arg,x,pay);return dirDone(x.n+" is in","You signed "+x.n+" as your "+m.role.toLowerCase()+" for "+money(pay)+".")}
 if(op==="more"){const cost=Math.round(p.budget*.01);if(!prep||!m||m.a)return dirNo("That part is filled.");if(cost>dirLeft(p))return dirNo("There isn't enough left in the budget.");if(arg2!=="1")return dirAsk("See New Actors","Hold another round of auditions for the "+m.role.toLowerCase()+" role.",[["Cost",money(cost)],["Left in the budget",money(dirLeft(p))]],[["Hold auditions","more|"+arg+"|1"],["Never mind","cancel"]],{cat:"Casting"});p.sunk+=cost;dirMakePool(p,+arg);dirOver(p);return dirDone("New faces","You saw 40 people in two days. A few were worth it.")}
 if(op==="self"){const s=dirSelfStop(p),pay=dirSelfPay(p);if(!prep||!m||m.a||m.role!=="Lead")return dirNo("That part is filled.");if(s)return dirNo(s+".");if(pay>dirLeft(p))return dirNo("There isn't enough left in the budget.");
  if(arg2!=="1")return dirAsk("Play the Lead Yourself","Direct it and star in it. It counts as an acting credit, and it's twice the work.",[["Your acting pay",money(pay)+" from the budget"],["Stress","+12"],["Performance","Starts lower"]],[["Take the part","self|"+arg+"|1"],["Never mind","cancel"]],{cat:"Casting",meters:[["Acting skill",c.actor.skill],["Fame",fame()]]});
  yrBump(p.tv?"screenRoleTV":"screenRole");add("stress",12);m.a={n:c.first+" "+c.last,self:1,skill:c.actor.skill,fame:fame(),quirk:"steady",pay,perf:clamp(Math.round(c.actor.skill*.8)-4+ri(0,8))};delete p.pool[arg];dirOver(p);return dirDone("You're the star","You cast yourself. Nobody was brave enough to argue.")}
 if(op==="coach"||op==="coachDo"){const a=m?.a,key="dirCoach"+arg;if(!a)return dirNo("Nobody has that part yet.");if(yrCount(key))return dirNo("You've worked with "+(a.self?"yourself":a.n.split(" ")[0])+" enough this year.");const q=a.id&&person(a.id),n=Math.max(15,Math.min(94,Math.round(52+(c.st.charm-50)*.35+((q?.close??50)-50)*.3+Math.min(15,(c.actor?.skill||0)/6))));
  if(op==="coach")return dirAsk(a.self?"Rehearse Alone":"Coach "+a.n.split(" ")[0],a.self?"Run your own scenes in front of a mirror.":"Take them through the hard scenes one more time. Acting experience helps.",[["If it works",n+"% · performance +8"],["If not","Performance −2"]],[["Start","coachDo|"+arg],["Never mind","cancel"]],{cat:"Cast",meters:[["Performance",a.perf]]});
  yrBump(key);const ok=ch(n/100);a.perf=clamp(a.perf+(ok?8:-2));if(q)closer(q.id,ok?3:-4);return dirDone(ok?"Something clicked":"Too many notes",(ok?a.self?"You found the character somewhere around midnight.":a.n+" finally understood the scene.":a.self?"You talked yourself out of a good idea.":a.n+" wrote down every note and did none of them.")+" Performance is now "+a.perf+"/100.",ok?"yes":"no")}
 if(op==="fire"||op==="fireDo"){const a=m?.a,half=a?Math.round(a.pay/2):0;if(!a||!prep)return dirNo(prep?"Nobody has that part yet.":"It's too late to recast. You're already filming.");
  if(op==="fire")return dirAsk(a.self?"Give Up the Part":"Fire "+a.n.split(" ")[0],a.self?"You'll stay on as the director.":"They keep half their pay, and the crew will hear about it.",a.self?[]:[["Costs",money(half)],["Crew morale","−6"],["Karma","−4"]],[[a.self?"Step back":"Fire them","fireDo|"+arg],["Never mind","cancel"]],{cat:"Cast"});
  if(!a.self){p.sunk+=half;p.mor=clamp(p.mor-6);add("karma",-4);closer(a.id,-25)}m.a=null;p.alloc=null;return dirDone("Part open",(a.self?"You gave up the lead.":a.n+" is off the project.")+" You need to recast the part and redo the budget.","")}
 // ---- Filming ----
 if(op==="film"||op==="filmDo"){const s=prep?dirReady(p):"You're already filming";if(s)return dirNo(s+".");const yrs=p.tier===3&&!p.tv?2:1;
  if(op==="film")return dirAsk("Start Filming","Once the cameras roll, the cast and the budget are locked. How will you run the set?",[["Stay on schedule","No surprises from you"],["Chase the perfect shot","Quality +6, morale −8, stress +8, costs 4%"],["Shoot fast","Quality −5, morale +6, saves 4%"],["Kept for surprises",money(dirReserve(p))],["In "+(p.tv?"living rooms":"theaters"),yrs>1?"In two years":"Next year"]],[["Stay on schedule","filmDo|0"],["Chase the perfect shot","filmDo|1"],["Shoot fast","filmDo|2"],["Never mind","cancel"]],{cat:"Filming",meters:[["Script",p.script],["Cast",dirCastScore(p)],["Look and sound",dirFit(p)],["Crew morale",p.mor]]});
  const k=+arg;if(k===1){p.q+=6;p.mor=clamp(p.mor-8);p.sunk+=Math.round(p.budget*.04);add("stress",8)}else if(k===2){p.q-=5;p.mor=clamp(p.mor+6);p.sunk-=Math.round(p.budget*.04)}
  p.stage="shoot";p.due=c.age+yrs;p.pool={};if(c.job&&!c.job.partTime){c.job.perf=clamp(c.job.perf-10);add("stress",5)}
  const r=dirDone("Action!","You started filming "+p.title+"."+(c.job&&!c.job.partTime?" Your day job is suffering for it.":""));if(p.tier&&ch(.75))dirSetEvent(p);return r}
 if(op==="quit"||op==="quitDo"){const loss=!p.tier||p.own?0:prep?4:12,boss=p.tier&&!p.own;
  if(op==="quit")return dirAsk(boss?"Resign":"Abandon Your Film",boss?"Walk away from "+p.title+". You won't be paid.":"Stop making "+p.title+". The money you've spent is gone"+(p.own?", but you get back what's left.":"."),loss?[["Reputation","−"+loss]]:[],[[boss?"Resign":"Abandon it","quitDo"],["Never mind","cancel"]]);
  dirRep(d,-loss);if(p.major)dirBond(d,p.major,-12);const n=dirRefund(p);d.proj=null;return dirDone(boss?"You resigned":"Abandoned",boss?p.studio+" is looking for a new director for "+p.title+".":"You put "+p.title+" in a drawer."+(n?" You got "+money(n)+" back.":""),"")}
 return dirNo("That isn't available.")})}

// ---- Screens ----
const dirRow=(x,title,sub,o={})=>li({a:"dir",x,title,sub,icon:"film",art:null,...o});
function dirScreen(){const c=C(),d=c.dir||dirNew(),p=d.proj,stop=dirStop();if(stop)return{title:"Movie Director",html:card(null,esc(stop))};
 const drawer=li({a:"go",x:"dirscripts2",nav:true,icon:"film",art:null,title:"Your Scripts",sub:(d.scripts||[]).length?(d.scripts.length===1?"1 script":d.scripts.length+" scripts")+" in the drawer":"Write your own story"});let h=dirRow("me","You","Reputation",{bar:d.rep});
 if(p){const prep=p.stage==="prep",r=dirReady(p),filled=p.cast.filter(m=>m.a).length;
  h+=dirRow("project",p.title,prep?"Getting ready · Script":"Filming · Script",{t2:"("+p.genre+")",art:(p.tv?TV_GENRE_ART:GENRE_ART)[p.genre]||null,bar:p.script})+sec("On this "+(p.tv?"show":"film"))
  +li({a:"go",x:"dircast",nav:true,icon:"people",art:null,title:"Cast",sub:filled<p.cast.length?filled+" of "+p.cast.length+" parts filled":"Performance",bar:filled<p.cast.length?null:dirCastScore(p)})
  +dirRow("budget","Budget",!prep?money(Math.max(0,dirReserve(p)))+" left for surprises":p.alloc?"Look and sound":money(dirLeft(p))+" to split up",{off:!prep,bar:prep&&p.alloc?dirFit(p):null})
  +dirRow("write","Work on the Script",p.wrote?"Already rewritten":"One rewrite before filming",{off:!prep||!!p.wrote})
  +dirRow("press","Talk to the Press",p.pressed===c.age?"Done this year":"Get people talking",{off:p.pressed===c.age})
  +(prep?dirRow("film","Start Filming",r||"Everything is ready",{off:!!r}):dirRow("project","Filming","Out "+(p.due-c.age>1?"in "+(p.due-c.age)+" years":"next year")+" · Crew morale",{bar:p.mor}))
  +dirRow("quit",p.tier&&!p.own?"Resign":"Abandon Your Film",p.tier&&!p.own?"Leave the project":"Stop and lose the money")}
 else h+=sec("Find work")+drawer+li({a:"go",x:"dirscripts",nav:true,icon:"film",art:null,title:"Find a Project",sub:c.age<18?"Unlocks at age 18":4-yrCount("dirPitch")+" pitches left this year",off:c.age<18})+li({a:"go",x:"dirstudios",nav:true,icon:"film",art:null,title:"Big Studios",sub:c.age<18?"Unlocks at age 18":d.deal?d.deal.left+" left on your "+d.deal.studio+" deal":"Running film series and the biggest fees",off:c.age<18})+dirRow("short","Make a Short Film","Your story, your money");
 const w=d.awards.filter(x=>x.won).length,pals=dirPals(d);h+=sec("Your career")+(p?drawer:"")+dirRow("gig","Quick Jobs",c.age<18?"Unlocks at age 18":2-yrCount("dirGig")>0?"Commercials, music videos and TV":"Done for this year",{off:c.age<18||yrCount("dirGig")>1})+dirRow("learn","Learn the Craft","Film craft",{bar:d.skill})+li({a:"go",x:"dirfilms",nav:true,icon:"film",art:null,title:"Your Films",sub:d.credits.length+" released",off:!d.credits.length})+li({a:"go",x:"dirawards",nav:true,icon:"star",art:null,title:"Your Awards",sub:w+(w===1?" win":" wins")+" from "+(n=>n+(n===1?" nomination":" nominations"))(d.awards.filter(x=>x.kind!=="worst").length),off:!d.awards.length})+li({a:"go",x:"dirpals",nav:true,icon:"people",art:null,title:"Past Cast",sub:pals.length?pals.length+(pals.length===1?" actor":" actors")+" you still know":"Nobody yet",off:!pals.length});
 return{title:"Movie Director",html:h}}
function dirScriptsScreen(){if(dirStop()||C().dir?.proj)return dirScreen();const d=dirD(),fresh=!d.off||d.off.age!==C().age,L=dirOffers();if(fresh)save();
 return{title:"Find a Project",html:card(null,'<div class="muted">New scripts every birthday. You can pitch for four a year.</div>')+L.map(r=>{const g=dirGap(d,r.tier);return dirRow("view|"+r.k,r.title,r.st==="closed"?"Gone":r.st==="won"?"They want you":dirKind(r)+" · "+moneyShort(r.budget)+(g?" · out of reach for now":" · Script"),{t2:"("+r.genre+")",art:(r.tv?TV_GENRE_ART:GENRE_ART)[r.genre]||null,bar:r.st==="open"&&!g?r.est:null,off:r.st==="closed"})}).join("")}}
function dirCastScreen(){const p=C().dir?.proj;if(!p)return dirScreen();
 return{title:"Cast",html:card(null,il("Left in the budget",money(dirLeft(p)))+il("Cast pay",money(p.cast.reduce((n,m)=>n+(m.a?.pay||0),0))))+p.cast.map((m,i)=>li({a:"go",x:"dirpart|"+i,nav:true,icon:"people",art:null,title:m.a?m.a.n:m.role+" Role",t2:m.a?"("+m.role+")":"",sub:m.a?"Performance":"Open part",bar:m.a?m.a.perf:null})).join("")}}
function dirPartScreen(i){const p=C().dir?.proj,m=p?.cast[+i];if(!m)return dirScreen();
 if(m.a){const a=m.a,q=a.id&&person(a.id),done=!!yrCount("dirCoach"+i);return{title:"Cast Member",html:card(null,`<div class="big">${esc(a.n)}</div>`+il("Role",m.role)+il("Pay",money(a.pay))+(a.self?"":il("Known for",DIR.quirk.find(x=>x[0]===a.quirk)?.[1]||""))+statRow("Performance",a.perf)+statRow("Reputation",a.fame)+(q?statRow("Relationship",q.close):""))+sec("Activities")
  +dirRow("coach|"+i,a.self?"Rehearse Alone":"Coach",done?"Done this year":"Work on the hard scenes",{off:done})+(q?.alive?li({a:"go",x:"castperson|"+q.id,nav:true,icon:"people",art:null,title:"Spend Time Together",sub:"Friendship, dates, gifts and more"}):"")+(p.stage==="prep"?dirRow("fire|"+i,a.self?"Give Up the Part":"Fire",a.self?"Stay on as director":"Let them go"):"")}}
 if(p.stage!=="prep")return dirCastScreen();const fresh=!p.pool[i],L=dirPool(p,+i),left=dirLeft(p),s=dirSelfStop(p);if(fresh)save();
 return{title:m.role+" Role",html:card(null,il("Left in the budget",money(left)))+(m.role==="Lead"?dirRow("self|"+i,"Play It Yourself",s||"Counts as an acting credit",{off:!!s}):"")+L.map((x,k)=>dirRow("pick|"+i+"|"+k,x.n,(x.pid?"You know them · ":"")+moneyShort(x.ask)+(x.ask>left?" · too expensive":"")+" · Reputation",{bar:x.fame})).join("")+dirRow("more|"+i,"See New Actors","Costs 1% of the budget")}}
function dirFilmsScreen(){const d=C().dir;if(!d?.credits.length)return dirScreen();return{title:"Your Films",html:d.credits.map((k,i)=>dirRow("credit|"+i,k.title,(k.flop?"Flop":k.hit?"Hit":k.prize?"Festival winner":dirKind(k))+" · Audience",{t2:k.tv?"(Season "+k.season+")":"("+k.genre+")",art:(k.tv?TV_GENRE_ART:GENRE_ART)[k.genre]||null,bar:k.pop})).join("")}}
/** Actors from your films who are still in your life. */
const dirPals=d=>{const on=new Set((d.proj?.cast||[]).map(m=>m.a?.id)),ids=new Set(d.credits.flatMap(k=>(k.cast||[]).map(m=>m.id)).filter(Boolean));return C().people.filter(q=>q.alive&&ids.has(q.id)&&!on.has(q.id)).sort((x,y)=>y.close-x.close)};
function dirPalsScreen(){const d=C().dir,L=d?dirPals(d):[];if(!L.length)return dirScreen();return{title:"Past Cast",html:card(null,'<div class="muted">Actors you stay close to are easier to hire and ask for less.</div>')+L.map(q=>{const k=d.credits.find(k=>k.cast.some(m=>m.id===q.id));return li({a:"go",x:"castperson|"+q.id,nav:true,icon:"people",art:null,title:q.first+" "+q.last,t2:k?"("+k.title+")":"",sub:"Relationship",bar:q.close})}).join("")}}
function dirAwardsScreen(){const d=C().dir;if(!d?.awards.length)return dirScreen();const nights={};for(const w of d.awards)(nights[w.nm]=nights[w.nm]||[]).push(w);const L=Object.entries(nights).sort((x,y)=>awardRank(y[0])-awardRank(x[0]));
 return{title:"Your Awards",html:card(null,il("Won",d.awards.filter(w=>w.won).length)+il("Nominations",d.awards.filter(w=>w.kind!=="worst").length))+L.map(([nm,A])=>sec(nm)+A.slice().reverse().map(w=>li({a:"noop",off:true,icon:"star",art:null,title:(w.won||w.worst?"Won: ":"Nominated: ")+w.cat,sub:w.title+" · age "+w.age})).join("")).join("")}}
function dirDrawerScreen(){const c=C();if(dirStop())return dirScreen();const d=dirD(),L=d.scripts||[],done=!!yrCount("dirWrite");
 return{title:"Your Scripts",html:card(null,statRow("Writing skill",c.skills.writing)+il("Natural talent",knackWord()))+li({a:"go",x:"group|writing",nav:true,icon:"pencil",art:null,title:"Get Better at Writing",sub:"Better writers make better scripts and more hits"})+dirRow("new","Write a Script",L.length>=5?"Your drawer is full":done?"Done this year":"Choose the story and how you tell it",{off:done||L.length>=5})+(L.length?sec("In the drawer")+L.map(s=>li({a:"go",x:"dirscript|"+s.id,nav:true,icon:"film",art:(s.tv?TV_GENRE_ART:GENRE_ART)[s.genre]||null,title:s.title,t2:"("+s.genre+")",sub:s.deal?.age===c.age&&s.deal.st==="won"?s.deal.studio+" wants it":"Script",bar:s.q})).join(""):card(null,'<div class="muted">You can write one script a year and keep up to five.</div>'))}}
function dirScriptPage(id){const c=C(),d=c.dir,s=dirScript(id);if(!s||dirStop())return dirDrawerScreen();const fresh=!d.off||d.off.age!==c.age;dirOffers();if(fresh)save();const p=d.proj,won=s.deal?.age===c.age&&s.deal.st==="won",passed=Object.keys(s.tried).filter(k=>s.tried[k]===s.draft).length-(won?1:0),kid=c.age<18,busy=p?"Finish "+p.title+" first":"";
 return{title:"Script",html:card(null,`<div class="big">${esc(s.title)}</div><div class="muted">${esc(s.line)}</div>`+il("Type",(s.tv?"TV show":"Film")+" · "+s.genre)+il("Style",DIR.tone[s.tone][0]+" · "+s.theme)+il("Ending",DIR.end[s.end][0].replace(/^(A|An) (.)/,(_,a,b)=>b.toUpperCase()))+il("Audience",DIR.rated[s.rated][0])+il("Asking for",moneyShort(s.budget)+(s.tv?" a season":""))+il("Draft",s.draft)+(passed>0?il("Passed on by",passed+(passed===1?" studio":" studios")):"")+statRow("Script",s.q)+statRow("Studio appeal",dirAppeal(s,d)))+sec("What next?")
  +(won?dirRow("view|o"+s.id,"Open the Offer",s.deal.studio+" wants to make it",{off:!!busy}):dirRow("shop|"+s.id,"Pitch It to a Studio",kid?"Unlocks at age 18":busy||4-yrCount("dirPitch")+" pitches left this year",{off:kid||!!busy}))
  +dirRow("rework|"+s.id,"Rework It",s.draft>=4?"As good as it will get":s.worked===c.age?"Done this year":"A new draft, and a new chance",{off:s.draft>=4||s.worked===c.age})
  +(s.tv?"":dirRow("fund|"+s.id,"Pay for It Yourself",kid?"Unlocks at age 18":busy||"Your money, your risk, your profit",{off:kid||!!busy}))
  +dirRow("sell|"+s.id,"Sell the Script",kid?"Unlocks at age 18":s.offered===s.draft?"Nobody wanted this draft":"About "+moneyShort(dirPages(d,s))+", and someone else directs",{off:kid||s.offered===s.draft})
  +(s.seq?"":dirRow("title|"+s.id,"Change the Title","Try another name"))+dirRow("toss|"+s.id,"Throw It Away","Make room in the drawer")}}
function dirStudiosScreen(){const c=C();if(dirStop()||c.age<18)return dirScreen();const d=dirD(),fresh=d.big?.age!==c.age;dirBig();if(fresh)save();
 return{title:"Big Studios",html:card(null,'<div class="muted">Good films and good manners raise these bars. Flops and broken promises lower them.</div>')+DIR.majors.map((m,i)=>li({a:"go",x:"dirstudio|"+i,nav:true,icon:"film",art:null,title:m[0],t2:d.deal?.studio===m[0]?"("+d.deal.left+" left)":"",sub:"Relationship",bar:dirRel(d,m[0])})).join("")}}
function dirStudioScreen(i){const c=C(),m=DIR.majors[+i];if(!m||dirStop()||c.age<18)return dirScreen();const d=dirD(),fresh=d.big?.age!==c.age,r=dirBig()[+i],g=dirBound(d,m[0])||dirGap(d,r.tier,r.need),mine=d.deal?.studio===m[0];if(fresh)save();const p=d.proj;
 return{title:"Studio",html:card(null,`<div class="big">${esc(m[0])}</div><div class="muted">${esc(m[3])}</div>`+il("Makes",m[1].join(", "))+il("Likes them",DIR.tone[m[2]][0])+statRow("Relationship",dirRel(d,m[0])))+sec("Now hiring")
  +dirRow("view|"+r.k,r.title,p?"Finish "+p.title+" first":r.st==="closed"?"Gone for this year":r.st==="won"?"Yours if you want it":g?"Out of reach for now":moneyShort(r.fee)+" to direct · Script",{t2:"("+r.genre+")",art:GENRE_ART[r.genre]||null,bar:r.st==="open"&&!g&&!p?r.est:null,off:!!p||r.st==="closed"})
  +sec("Get to know them")+dirRow("lunch|"+i,"Take Them to Lunch",yrCount("dirLunch")?"Done this year":"Charm helps",{off:!!yrCount("dirLunch")})
  +(mine?dirRow("undeal|"+i,"Break the Deal",d.deal.left+" of 3 films left"):dirRow("deal|"+i,"Three-Film Deal",d.deal?"You're signed to "+d.deal.studio:dirRel(d,m[0])<55?"Needs a better relationship":d.rep<50?"Needs reputation 50":"More pay, but only for them",{off:!!d.deal||dirRel(d,m[0])<55||d.rep<50}))}}
