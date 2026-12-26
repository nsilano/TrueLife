// ----- Martial arts: styles, ranks, moves and the turn-based fight -----
const MXP=[0,30,70,120,180,250,330];
const BELTS=["White Belt","Yellow Belt","Orange Belt","Green Belt","Blue Belt","Brown Belt","Black Belt"];
// moves: [name, level needed, power, accuracy bonus]
const MARTIAL={
 boxing:{name:"Boxing",flag:"🇬🇧",ranks:["Rookie","Novice","Amateur","Contender","Semi-Pro","Veteran","Champion"],moves:[["Jab",0,7,.1],["Cross",1,10,0],["Hook",2,13,0],["Body Shot",3,14,.1],["Uppercut",5,18,-.05],["Knockout Combo",6,26,-.12]]},
 jiujitsu:{name:"Jiu-Jitsu",flag:"🇧🇷",ranks:["White Belt","Grey Belt","Blue Belt","Purple Belt","Brown Belt","Black Belt","Black Belt, 1st Degree"],moves:[["Hip Escape",0,7,.1],["Arm Drag",1,9,.1],["Triangle Choke",2,13,0],["Armbar",3,16,0],["Kimura",5,19,-.04],["Rear Naked Choke",6,28,-.1]]},
 judo:{name:"Judo",flag:"🇯🇵",ranks:BELTS,moves:[["Hip Throw",0,8,.05],["Foot Sweep",1,9,.1],["Shoulder Throw",2,13,0],["Sweeping Hip",3,15,0],["Pin Hold",5,17,.05],["Perfect Throw",6,27,-.1]]},
 karate:{name:"Karate",flag:"🇯🇵",ranks:BELTS,moves:[["Front Kick",0,7,.1],["Straight Punch",1,10,.05],["Knife Hand",2,12,0],["Roundhouse Kick",3,15,0],["Spinning Back Kick",5,19,-.08],["Dragon Strike",6,27,-.1]]},
 kravmaga:{name:"Krav Maga",flag:"🇮🇱",ranks:["Level P1","Level P2","Level P3","Level P4","Level P5","Graduate","Expert"],moves:[["Palm Strike",0,8,.1],["Groin Kick",1,11,.1],["Elbow Smash",2,13,.05],["Disarm",3,15,.1],["Knee Strike",5,18,0],["Takedown Combo",6,27,-.08]]},
 kungfu:{name:"Kung Fu",flag:"🇨🇳",ranks:BELTS,moves:[["Tiger Claw",0,7,.1],["Crane Kick",1,10,0],["Iron Palm",2,13,0],["Drunken Sweep",3,14,.1],["Dragon Fist",5,19,-.05],["Thousand Strikes",6,28,-.12]]},
 muaythai:{name:"Muay Thai",flag:"🇹🇭",ranks:["Student","Fighter","Prospect","Contender","Veteran","Kru","Grand Kru"],moves:[["Teep",0,7,.1],["Low Kick",1,10,.05],["Elbow",2,13,0],["Clinch Knee",3,16,0],["Body Kick",5,19,-.05],["Flying Knee",6,28,-.12]]},
 taekwondo:{name:"Taekwondo",flag:"🇰🇷",ranks:BELTS,moves:[["Front Snap",0,7,.1],["Side Kick",1,10,.05],["Axe Kick",2,12,0],["Roundhouse",3,15,0],["Spin Hook Kick",5,19,-.08],["Jumping Spin Kick",6,27,-.12]]},
 wrestling:{name:"Wrestling",flag:"🇺🇸",ranks:["Rookie","Varsity","Starter","Regional Champ","State Champ","All-American","National Champ"],moves:[["Shoot",0,8,.05],["Single Leg",1,10,.05],["Double Leg",2,13,0],["Suplex",3,16,0],["Fireman's Carry",5,19,-.04],["Pin",6,28,-.1]]}
};
// hp = how tough they are (a hit of power P knocks out roughly P/hp of them); atk = how hard they hit back
const FOES={
 bully:{name:"the bully",hp:24,atk:5,skill:10,wmood:5,lmood:-5},
 classmate:{name:"a classmate",hp:24,atk:5,skill:10,wmood:4,lmood:-4},
 homeless:{name:"a homeless man",hp:34,atk:7,skill:15,wmood:3,lmood:-4},
 drunk:{name:"the drunk",hp:38,atk:8,skill:15,wmood:4,lmood:-4},
 mugger:{name:"the mugger",hp:38,atk:9,skill:30,wmood:6,lmood:-6,steal:.25},
 thug:{name:"a street thug",hp:52,atk:12,skill:40,wmood:6,lmood:-6,steal:.15},
 inmate:{name:"an inmate",hp:56,atk:13,skill:45,wmood:5,lmood:-6}
};
const martialMap=()=>{const c=C();return c.mart||(c.mart={})};
const martialXp=k=>martialMap()[k]||0;
const martialLevel=k=>{const x=martialXp(k);let l=0;for(let i=0;i<MXP.length;i++)if(x>=MXP[i])l=i;return l};
const martialBest=()=>Math.max(0,...Object.keys(martialMap()).map(martialLevel));
const martialRank=k=>MARTIAL[k].ranks[martialLevel(k)];
const martialKnown=()=>{const o=[];for(const k in martialMap())for(const m of MARTIAL[k]?.moves||[])if(martialLevel(k)>=m[1])o.push({key:k+"|"+m[0],name:m[0],style:k,pow:m[2],acc:m[3]});return o};
const BASIC_MOVES=[{key:"basic|Jab",name:"Jab",style:"",pow:4,acc:.1},{key:"basic|Punch",name:"Punch",style:"",pow:6,acc:0},{key:"basic|Kick",name:"Kick",style:"",pow:7,acc:-.06}];
const allMoves=()=>BASIC_MOVES.concat(martialKnown());
const fightMoveLabel=m=>MARTIAL[m.style]?m.name+" ("+MARTIAL[m.style].name+")":m.name;
function martialRows(){return Object.entries(MARTIAL).map(([k,m])=>{const x=martialXp(k);const t=m.flag+" "+m.name;
 const s=x>0?`${martialRank(k)} · ${martialKnown().filter(y=>y.style===k).length} moves`:(C().age>=18?`Start training · ${money(px(80))}`:"Start training");return[k,t,s]})}
function martialClass(k){const c=C(),m=MARTIAL[k];if(!m)return R("Pick a style.",false);if(c.age<8)return R("You're too young.",false);
 if(c.age>=18&&c.money<px(80))return R(`Classes cost ${money(px(80))}.`,false);
 return act(15,()=>{if(c.age>=18)c.money-=px(80);const pace=Math.min(1,learnMul()),mp=martialMap(),was=martialLevel(k),wk=martialKnown().filter(y=>y.style===k).length;
  mp[k]=(mp[k]||0)+Math.round(ri(115,130)*pace);const now=martialLevel(k);
  add("fitness",ri(1,3));calm(5);learnTo(c.skills,2,100,"sports");add("mood",2);
  if(ch(.04)){add("health",-3);add("mood",-1)}
  if(now>was){const nm=martialKnown().filter(y=>y.style===k).slice(wk).map(y=>y.name);
   const txt=`You earned your ${m.ranks[now]} in ${m.name}!`+(nm.length?` You learned ${nm.join(" and ")}.`:"");
   return R(txt,true,null,{title:now===6?"Top rank!":"New rank!",tone:"yes"})}
  const nx=MXP[Math.min(6,martialLevel(k)+1)];
  return R(pick([`You drilled ${m.name} until the moves felt natural.`,`You sparred a few rounds of ${m.name} and learned from every mistake.`,`Your ${m.name} instructor corrected your stance and pushed you harder.`])+(martialLevel(k)<6?` (${martialXp(k)}/${nx} to the next rank)`:""))})}
// ----- the fight: one move, and your training decides how it goes -----
function startFight(key){const k=FOES[key]?key:"thug";S.fight={key:k,foe:FOES[k].name};return S.fight}
function fightMove(key){const F=S.fight;if(!F)return null;const c=C(),f=FOES[F.key],l=martialBest(),mv=allMoves().find(m=>m.key===key)||BASIC_MOVES[1];S.fight=null;
 let t,win=false,draw=false,hits=0;
 if(ch(Math.min(.95,Math.max(.2,.58+l*.07+mv.acc*.5-f.skill/400+(trait("bravery")-50)/500)))){
  const r=mv.pow*(1+l*.12)*(.85+Math.random()*.3)/f.hp;win=true;addTrait("bravery",3);addTrait("temper",2);add("mood",f.wmood);
  t=`You hit ${F.foe||f.name} with ${mv.name}. `+(r<.3?"It landed clean and they backed off.":r<.65?"They crumpled and had to be helped away.":r<1?"They went down hard and didn't get up for a while.":"They were knocked out cold.");
  const bk=Object.keys(martialMap()).sort((a,b)=>martialXp(b)-martialXp(a))[0];if(bk)martialMap()[bk]+=4}
 else if(ch(Math.max(.06,.55-l*.085))){const d=Math.max(1,Math.round(f.atk*Math.max(.35,1-l*.09)*(.7+Math.random()*.6)));
  hits=d>=f.atk*1.15?3:d>=f.atk*.85?2:1;add("health",-Math.min(d,Math.max(0,c.st.health-5)));add("mood",f.lmood);addTrait("bravery",-1);t=`Your ${mv.name} missed and ${F.foe||f.name} hit you ${["once","twice","three times"][hits-1]}.`;
  if(f.steal){const loss=Math.min(Math.round(c.money*f.steal),400);if(loss>0){c.money-=loss;t+=` You lost ${money(loss)}.`}}}
 else{draw=true;add("mood",-1);t=`Your ${mv.name} missed. Nobody landed much and it broke up.`}
 if(c.prison&&F.key==="inmate"){const pr=c.prison;pr.respect=clamp((pr.respect??20)+(win?8:draw?0:-5));const m=pr.foe&&(pr.inmates||[]).find(x=>x.id===pr.foe);if(m)m.close=clamp(m.close-20);pr.foe=null}
 write(t);return{done:true,win,draw,hits,text:t}}
