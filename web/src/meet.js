// ---------- Organic meetings: love interests and new friends ----------
const JOBS_NPC=["Barista","Nurse","Electrician","Teacher","Accountant","Software developer","Line cook","Paralegal","Personal trainer","Graphic designer","Mechanic","Sales rep","Photographer","Bartender","Civil engineer","Dental hygienist","Pilot","Journalist","Librarian","Carpenter","Pharmacist","Realtor","Paramedic","Florist"];
// where you are -> chance of bumping into someone. [love, friend]
const SPOTS={
 gym:{love:.12,friend:.07,at:"at the gym",kind:"fitness"},run:{love:.05,friend:.06,at:"on your run"},martial:{love:.04,friend:.1,at:"at the dojo"},
 meditate:{love:.05,friend:.06,at:"in class"},goOut:{love:.2,friend:.12,at:"while you were out"},party:{love:.22,friend:.14,at:"at the party"},
 concert:{love:.14,friend:.1,at:"at the show"},movies:{love:.06,friend:.04,at:"at the movies"},volunteer:{love:.12,friend:.14,at:"while volunteering"},
 hobby:{love:.07,friend:.14,at:"at your hobby group"},vacation:{love:.18,friend:.08,at:"on your trip"},outdoor:{love:.08,friend:.1,at:"on the trail"},
 salon:{love:.04,friend:.04,at:"at the salon"},pets:{love:.08,friend:.1,at:"at the animal shelter"},shop:{love:.05,friend:.04,at:"at the shops"}};
const SCHOOL_FRIEND=["a classmate","someone in your homeroom","a kid from your bus"];
function orientation(){return C().orient||"straight"}
function loveGender(){const c=C(),o=orientation();return o==="gay"?c.g:o==="bi"?(ch(.5)?"male":"female"):(c.g==="male"?"female":"male")}
function npcOcc(age){if(age<5)return"Toddler";if(age<18)return"Student";if(age>=68)return"Retired";return ch(.08)?"Between jobs":pick(JOBS_NPC)}
function loveAge(){const c=C();if(c.age<18)return Math.max(13,Math.min(17,c.age+ri(-1,1)));return Math.max(18,c.age+ri(-6,6))}
function newcomer(rel,g,age){const p=mkPerson(rel,g,age,null,0);p.occ=npcOcc(age);
 if(age>=18&&p.occ!=="Retired"){const inc=Math.round(ri(20,150)*1000*CI().inc);p.income=p.occ==="Between jobs"?0:inc;p.wealth=Math.max(5,Math.min(98,Math.round(inc/1600+ri(-10,10))))}
 return p}
function canMeetLove(){const c=C();return c.age>=14&&!partner()&&!c.prison&&c.alive}
function canMeetFriend(){const c=C();return c.age>=4&&!c.prison&&ppl("friend").length<9}
function offerMeet(type,where,scene,mode){const c=C();
 const p=type==="love"?newcomer("partner",mode==="lgbt"?c.g:loveGender(),loveAge()):newcomer("friend",null,c.age<18?Math.max(4,c.age+ri(-1,1)):Math.max(18,c.age+ri(-8,8)));
 if(mode==="celebrity"){p.actorFame=ri(30,95);p.occ=pick(["Actor","Singer","TV Host","Athlete"]);p.income=px(ri(80,850)*1000);p.wealth=ri(60,99)}
 const he=p.g==="male"?"he":"she",
  text=type==="love"?(scene||`You noticed someone ${where}. ${cap(he)} noticed you right back.`):(scene||`You got to talking with someone ${where}.`);
 const him=p.g==="male"?"him":"her",kid=c.age<18,cash=kid||c.money>=15;
 const L=mode==="casual"?[["casual","Meet for a casual date"],["pass","No, not my type"]]:type==="love"?[["date",`Ask ${him} on a date`],["chat","Strike up a friendly chat"],["treat",kid?"Share your snacks":`Buy them a coffee (${money(px(15))})`,cash],["show","Try to impress them"],["pass","No, not my type"]]
  :[["friend","Become friends"],["hang",kid?"Invite them to hang out":`Invite them out (${money(px(15))})`,cash],...(c.age<10?[]:[["nums","Swap numbers"]]),["pass","Maybe later"]];
 S.pending={kind:"meet",type,person:p,text,choices:L.map((x,i)=>({i,k:x[0],text:x[1],ok:x[2]!==false}))}}
function loveSearch(mode){
 const c=C(),places={date:"around town",app:"on a dating app",lgbt:"on an LGBTQ dating app",celebrity:"on a celebrity dating app",casual:"looking for a casual date"};
 if(!places[mode]||!canMeetLove()||S.pending)return R("You need to be single and free to date.",false);
 if(mode!=="date"&&c.age<18)return R("Dating apps unlock at 18.",false);
 if(mode==="celebrity"&&fame()<30)return R("Celebrity dating needs 30 fame.",false);
 if(yrCount("loveSearch")>=6)return R("You've met enough new matches this year.",false);
 yrBump("loveSearch");offerMeet("love",places[mode],null,mode);return R("",true)
}
// called after an activity succeeds
function maybeMeet(id){const c=C(),X=SPOTS[id];if(!X||S.pending||c.prison||!c.alive)return;
 const wantLove=canMeetLove(),wantFriend=canMeetFriend();
 if(wantLove&&ch(X.love*swing("love")))return offerMeet("love",X.at);
 if(wantFriend&&ch(X.friend*swing("friends")))offerMeet("friend",X.at)}
// Why a classmate comes over depends on who you are.
function schoolHello(){const c=C(),who=cap(pick(SCHOOL_FRIEND)),L=[`${who} started sitting with you at lunch.`],old=c.age>=11;
 if(edge("charm")>=.4)L.push(`${who} saved you a seat, and half the table moved over to make room.`,old?`${who} wants to be seen walking in with you.`:`${who} picked you first for their team.`);
 if(edge("smarts")>=.4)L.push(`${who} asked for help with homework, then stayed to talk.`);
 if(edge("fitness")>=.5)L.push(`${who} watched you win a race at recess and came over to say so.`);
 if(edge("karma")>=.4)L.push(`${who} remembers the time you were kind to them.`);
 if(edge("karma")<=-.4&&old)L.push(`${who} heard about the trouble you get into and thinks it's funny.`);
 if(edge("charm")<=-.4)L.push(`${who} noticed you eating alone and sat down without asking.`);
 return L.length>1?pick(L.slice(1)):L[0]}
// called once a year at the end of age-up
function yearMeet(ctx){const c=C();if(!ctx||S.pending)return;
 const place={school:"at school",work:"at work",town:"around town"}[ctx];
 if(canMeetFriend()&&ch((ctx==="school"?(ppl("friend").length<4?.5:.22):.1)*swing("friends")))return offerMeet("friend",place,ctx==="school"?schoolHello():ctx==="work"?"A coworker keeps stopping by your desk to chat.":null);
 if(canMeetLove()&&ch((c.age<18?.1:.12)*swing("love")))offerMeet("love",place,ctx==="work"?"Someone from the office keeps finding excuses to talk to you.":ctx==="school"?"Someone in your class keeps stealing glances at you.":null)}
const DENY=["said they were flattered, but they're not looking right now.","laughed nervously and said they had to be somewhere.","said they only see you as a friend.","said they were already seeing someone.","gave you a polite smile and walked away."];
function resolveMeet(p,i){const c=C(),x=p.person,k=(p.choices[i]||{}).k,he=x.g==="male"?"He":"She",kid=c.age<18;
 const pay=()=>{if(!kid)c.money-=px(15)};
 const join=(rel,close)=>{x.rel=rel;x.close=clamp(close+Math.round(8*pull(rel==="friend"?"friends":"love")));x.met=c.age;c.people.push(x)};
 if(k==="pass"){write(p.type==="love"?`You decided ${x.first} wasn't your type.`:`You told ${x.first} maybe another time.`);return}
 if(p.type==="love"){
  if(partner()){write(`You were already seeing someone, so you kept your distance from ${x.first}.`);return}
  const base=.12*(pull("love")-.4*edge("charm"))+(x.actorFame?Math.max(-.2,(fame()-x.actorFame)/250):0)+.42+(c.st.charm-x.looks)/220+(c.st.mood-50)/300+(c.job||c.age<22?.04:0)-(homeInfo().kind==="none"?.12:0);
  const date=(odds,how)=>{if(!ch(Math.min(.9,Math.max(.1,odds)))){add("mood",-4);add("charm",-1);write(`${how} ${he} ${pick(DENY)}`);return}
   join("partner",ri(50,70));add("mood",ri(6,10));glow(4);write(`${how} ${he} said yes! You're officially dating ${x.first}.`)};
  if(k==="casual"){if(c.age<18||x.age<18)return;if(ch(Math.min(.9,Math.max(.1,base+.1)))){add("mood",5);write("You and "+x.first+" enjoyed a casual date and parted on good terms.")}else write(x.first+" wasn’t interested in meeting up.");return}
  if(k==="date")return date(base,`You asked ${x.first} out.`);
  if(k==="treat"){pay();return date(base+.14,`You bought ${x.first} ${kid?"a snack":"a coffee"} and asked about their day.`)}
  if(k==="show"){const bold=c.st.charm>=60||c.fit>=70;if(!bold){add("mood",-8);add("charm",-2);write(`You tried to impress ${x.first} and it fell flat. Everyone saw.`);return}return date(base+.2,`You pulled out all the stops to impress ${x.first}.`)}
  if(k==="chat"){if(ch(.85)){join("friend",ri(40,58));S.friendsMade++;add("mood",2);write(`You and ${x.first} chatted for a while and swapped numbers. Who knows where it goes.`)}else write(`You chatted with ${x.first}, but the conversation fizzled out.`);return}
  return}
 if(k==="hang"){pay();if(ch(.92)){join("friend",ri(58,74));S.friendsMade++;add("mood",ri(3,5));write(`You and ${x.first} spent the afternoon together and clicked. You're friends now.`)}else write(`${x.first} was busy, so the hangout never happened.`);return}
 if(k==="nums"){if(ch(.95)){join("friend",ri(35,50));S.friendsMade++;write(`You and ${x.first} swapped numbers. It's a start.`)}else write(`You and ${x.first} never got around to swapping numbers.`);return}
 if(!ch(Math.min(.97,.8+.25*pull("friends")))){write(`You tried to befriend ${x.first}, but it never really clicked.`);return}
 join("friend",ri(45,65));S.friendsMade++;add("mood",ri(2,4));write(`You and ${x.first} hit it off. You're friends now.`)}
