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
 if(age>=18&&p.occ!=="Retired"){const inc=ri(20,150)*1000;p.income=p.occ==="Between jobs"?0:inc;p.wealth=Math.max(5,Math.min(98,Math.round(inc/1600+ri(-10,10))))}
 return p}
function canMeetLove(){const c=C();return c.age>=14&&!partner()&&!c.prison&&c.alive}
function canMeetFriend(){const c=C();return c.age>=4&&!c.prison&&ppl("friend").length<9}
function offerMeet(type,where,scene){const c=C();
 const p=type==="love"?newcomer("partner",loveGender(),loveAge()):newcomer("friend",null,c.age<18?Math.max(4,c.age+ri(-1,1)):Math.max(18,c.age+ri(-8,8)));
 const he=p.g==="male"?"he":"she",
  text=type==="love"?(scene||`You noticed someone ${where}. ${cap(he)} noticed you right back.`):(scene||`You got to talking with someone ${where}.`);
 S.pending={kind:"meet",type,person:p,text,
  choices:type==="love"?[{i:0,text:`Ask ${p.g==="male"?"him":"her"} on a date`,ok:true},{i:1,text:"No, not my type",ok:true}]:[{i:0,text:"Become friends",ok:true},{i:1,text:"Maybe later",ok:true}]}}
// called after an activity succeeds
function maybeMeet(id){const c=C(),X=SPOTS[id];if(!X||S.pending||c.prison||!c.alive)return;
 const wantLove=canMeetLove(),wantFriend=canMeetFriend();
 if(wantLove&&ch(X.love))return offerMeet("love",X.at);
 if(wantFriend&&ch(X.friend))offerMeet("friend",X.at)}
// called once a year at the end of age-up
function yearMeet(ctx){const c=C();if(!ctx||S.pending)return;
 const place={school:"at school",work:"at work",town:"around town"}[ctx];
 if(canMeetFriend()&&ch(ctx==="school"?(ppl("friend").length<4?.5:.22):.1))return offerMeet("friend",place,ctx==="school"?`${cap(pick(SCHOOL_FRIEND))} started sitting with you at lunch.`:ctx==="work"?"A coworker keeps stopping by your desk to chat.":null);
 if(canMeetLove()&&ch(c.age<18?.1:.12))offerMeet("love",place,ctx==="work"?"Someone from the office keeps finding excuses to talk to you.":ctx==="school"?"Someone in your class keeps stealing glances at you.":null)}
const DENY=["said they were flattered, but they're not looking right now.","laughed nervously and said they had to be somewhere.","said they only see you as a friend.","said they were already seeing someone.","gave you a polite smile and walked away."];
function resolveMeet(p,i){const c=C(),x=p.person;
 if(i===1){write(p.type==="love"?`You decided ${x.first} wasn't your type.`:`You told ${x.first} maybe another time.`);return}
 if(p.type==="love"){
  if(partner()){write(`You were already seeing someone, so you kept your distance from ${x.first}.`);return}
  const odds=Math.min(.88,Math.max(.12,.42+(c.st.charm-x.looks)/220+(c.st.mood-50)/300+(c.job||c.age<22?.04:0)-(homeInfo().kind==="none"?.12:0)+(c.age>=18&&x.income>c.money/4?-.03:0)));
  if(!ch(odds)){add("mood",-4);add("charm",-1);write(`You asked ${x.first} out. ${x.g==="male"?"He":"She"} ${pick(DENY)}`);return}
  x.close=ri(50,70);x.met=c.age;c.people.push(x);add("mood",ri(6,10));glow(4);
  write(`You asked ${x.first} on a date and ${x.g==="male"?"he":"she"} said yes! You're officially dating.`);return}
 if(!ch(.8+(c.st.charm-50)/300)){write(`You tried to befriend ${x.first}, but it never really clicked.`);return}
 x.close=ri(45,65);x.met=c.age;c.people.push(x);S.friendsMade++;add("mood",ri(2,4));
 write(`You and ${x.first} hit it off. You're friends now.`)}
