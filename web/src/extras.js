// ---------- Fighting, fast-track degrees, social media ----------
const RANKS=["Newcomer","Amateur","Regional Contender","National Contender","Champion"];
const PURSE=[150,1500,12000,90000,900000],WINS_FOR=[0,3,8,16,28];
const TIERS=[["Easier match",-1],["Even match",0],["Step up",1.2]];
const fightF=()=>C().fight;
function fightStop(){const c=C();if(c.prison)return"Prison fights don't pay.";if(c.age<16)return"You must be 16 to enter the scene.";if(c.age>46)return"Your fighting days are over.";if(c.st.health<40)return"You're too beaten up to fight. Rest and heal first.";return null}
function fightOdds(t){const c=C(),f=fightF(),r=f.rank;
 return Math.min(.92,Math.max(.08,.5+(c.fit-50)/160+(f.skill-(r*18+TIERS[t][1]*12+10))/110+(c.st.health-60)/300+(c.st.smarts-50)/400+martialBest()*.025))}
const oddsWord=p=>p>=.72?"Heavy favorite":p>=.57?"Favored":p>=.43?"Even odds":p>=.28?"Underdog":"Long shot";
function trainFight(){const c=C(),f=fightF();{const L=yrLimit("trainf",2);if(L)return L}const s=fightStop();if(s&&c.age>=16&&c.age<=46&&c.st.health>=40)return R(s,false);if(c.age<16)return R("You must be 16.",false);
 if(c.age>=18&&c.money<px(40))return R(`A session at the fight gym costs ${money(px(40))}.`,false);
 return act(15,()=>{if(c.age>=18)c.money-=px(40);f.skill=Math.min(100,f.skill+ri(3,6));add("fitness",ri(1,3));calm(3);
  if(ch(.04)){add("health",-4);return R("You rolled your ankle sparring. Training continues, but slower.")}
  return R(pick(["You hit the heavy bag until your knuckles went numb.","You drilled footwork with an old coach who yells a lot.","You sparred six rounds and learned something new each time."]))})}
function fightMatch(t){const c=C(),f=fightF(),s=fightStop();if(s)return R(s,false);if(!TIERS[t])return R("Pick a match.",false);if((c.yr.fights||0)>=3)return R("You've fought enough this year. Let your body heal.",false);
 const p=fightOdds(t);
 return act(25,()=>{c.yr.fights=(c.yr.fights||0)+1;const g=ch(.9)?"male":"female",opp=fname(g)+" \""+pick(["The Wall","Hammer","Ghost","Mad Dog","Slick","Lightning","Tank","Cobra"])+"\" "+pick(LAST);
  if(ch(p)){let purse=Math.round(PURSE[f.rank]*(1+t*.6)*ri(8,12)/10);if(c.age<18)purse=Math.round(purse/10);c.money+=purse;f.w++;f.earn+=purse;f.skill=Math.min(100,f.skill+2);add("mood",6);glow(2);add("health",-ri(0,4));
   let m=`You beat ${opp} ${pick(["by knockout in the second round.","on a split decision.","with a vicious body shot in round four.","after a slugfest that had the crowd on its feet."])}`;
   let rk="";while(f.rank<4&&f.w>=WINS_FOR[f.rank+1]){f.rank++;rk=` You've been promoted to ${RANKS[f.rank]}!`;glow(4)}
   return R(m+rk,true,undefined,{title:rk?"Rank up!":"Victory!",tone:"yes"})}
  f.l++;const consolation=Math.round(PURSE[f.rank]*.08);c.money+=consolation;f.earn+=consolation;const hurt=ri(3,14);add("health",-hurt);add("mood",-5);
  let m=`${opp} beat you ${pick(["with a brutal right hook in round three.","by decision after twelve long rounds.","after you ran out of gas.","with a knockout you don't remember."])}`;
  if(!hasCond("concussion")&&ch(.18)){c.conds.push("concussion");m+=" You were diagnosed with a concussion."}
  if(c.st.health<25&&ch(.01)){die("a fatal injury in the ring");return R(m)}
  return R(m,true,undefined,{title:"Defeat",tone:"no"})})}
// ----- Fast-track degrees -----
const FAST={bachelor:{name:"Bachelor's degree",cost:120000,level:3},master:{name:"Master's degree",cost:220000,level:4}};
function fastTrack(kind,major){const c=C(),F=FAST[kind];if(!F)return R("Pick a degree.",false);if(!MAJORS.includes(major))return R("Pick a field.",false);
 if(c.prison)return R("Not from in here.",false);if(c.age<18)return R("You must be 18.",false);if(!c.ed.diploma&&!c.ed.degrees.length)return R("You need a high school diploma first.",false);
 if(inSchool()||inCollege())return R("Finish what you're enrolled in first.",false);
 if(kind==="bachelor"&&c.ed.degrees.some(d=>d.level>=3))return R("You already have a bachelor's degree.",false);
 if(kind==="master"&&!c.ed.degrees.some(d=>d.level===3))return R("You need a bachelor's degree first.",false);
 if(kind==="master"&&c.ed.degrees.some(d=>d.level===4&&d.id==="master"))return R("You already have a master's degree.",false);
 if(c.money<F.cost)return R(`This costs ${money(F.cost)}.`,false);
 return act(0,()=>{c.money-=F.cost;c.ed.degrees.push({id:kind,name:F.name,field:major,level:F.level});c.ed.degree=major;add("mood",8);glow(4);add("smarts",2);
  return R(`You paid ${money(F.cost)} for a fast-track ${F.name.toLowerCase()} in ${major}.`,true,{kicker:"Fast-Track",title:"Overnight expert!",tone:"yes",body:`A very discreet academy handed you a ${F.name.toLowerCase()} in ${major}, a diploma frame and a firm handshake.\n\nNo classes. No exams. Plenty of questions at the next reunion.`,bars:[],money:-F.cost})})}
// ----- Social media -----
function socialStop(){const c=C();if(c.prison)return"No internet in here.";if(c.age<10)return"You're too young for social media.";return null}
const fmtK=n=>n>=1e6?(n/1e6).toFixed(1)+"M":n>=1e3?(n/1e3).toFixed(n>=1e4?0:1)+"K":String(n);
function socialAct(kind){const c=C(),s=c.social,stop=socialStop();if(stop)return R(stop,false);
 const K={post:{e:5,cost:0,g:[10,60]},live:{e:10,cost:0,g:[30,200]},promo:{e:0,cost:500,g:[200,900]},collab:{e:10,cost:0,g:[100,800],need:1000}}[kind];if(!K)return R("Pick something to do.",false);
 if(K.need&&s.followers<K.need)return R(`Creators want ${fmtK(K.need)} followers before they'll collab.`,false);if(K.cost&&c.money<K.cost)return R(`That costs ${money(K.cost)}.`,false);
 return act(K.e,()=>{c.money-=K.cost;s.yp=(s.yp||0)+1;s.posts++;
  const talent=.6+c.st.charm/80+(c.looks||50)/200;let gain=Math.round(ri(K.g[0],K.g[1])*talent*(1+Math.sqrt(s.followers)/80));
  if(ch(.04)){const v=ri(3,8);gain*=v;s.followers+=gain;glow(3);add("mood",8);return R(`Your ${kind==="live"?"stream":"post"} went viral! You gained ${fmtK(gain)} followers overnight.`,true,undefined,{title:"Gone viral!",tone:"yes"})}
  if(kind!=="promo"&&ch(.05)){const lose=Math.round(s.followers*.2);s.followers=Math.max(0,s.followers-lose);add("mood",-8);add("stress",6);return R(`A joke landed badly and the internet piled on. You lost ${fmtK(lose)} followers.`,true,undefined,{title:"Canceled?",tone:"no"})}
  s.followers+=gain;add("mood",kind==="promo"?1:3);
  return R(pick(kind==="live"?["You went live and chatted with fans for two hours.","You streamed a Q&A and read every comment."]:kind==="collab"?["You teamed up with another creator and both of you got a bump."]:kind==="promo"?["You paid for a promotion and watched the numbers tick up."]:["You posted a photo with a very good filter.","You posted a clip that got a respectable number of likes."])+` (+${fmtK(gain)} followers)`)})}
function ySocial(){const c=C(),s=c.social;if(!s)return;
 if(s.followers>0){const inc=Math.round(socialIncome()*(s.yp?1:.3));if(inc>0)write(`Your ${fmtK(s.followers)} followers brought in ${money(inc)} in sponsorships.`);
  if(!s.yp&&c.age>=10)s.followers=Math.round(s.followers*.9)}
 s.yp=0}
function socialIncome(){const c=C(),s=c.social;return s&&s.followers>=5000?Math.round(Math.min(s.followers*.015,400000)):0}
