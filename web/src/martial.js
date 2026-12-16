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
const FOES={
 bully:{name:"the bully",hp:24,atk:5,skill:10,win:"The bully stumbled back, stunned. They don't mess with you anymore.",lose:"You went down hard. The bully laughed, but nobody was hurt badly.",flee:"You got away from the bully.",wmood:5,lmood:-5},
 drunk:{name:"the drunk",hp:38,atk:8,skill:15,win:"You put the drunk on the floor without breaking a sweat. The bouncer thanked you.",lose:"The drunk got you good before the bouncer stepped in.",flee:"You walked out and kept going.",wmood:4,lmood:-4},
 mugger:{name:"the mugger",hp:38,atk:9,skill:30,win:"You took the mugger down and they ran off empty handed.",lose:"The mugger beat you and took your wallet.",flee:"You bolted and lost them in the crowd.",wmood:6,lmood:-6,steal:.25},
 thug:{name:"a street thug",hp:52,atk:12,skill:40,win:"You handled the thug. He limped off into the dark.",lose:"The thug beat you up and left you on the ground.",flee:"You ran. He didn't follow.",wmood:6,lmood:-6,steal:.15},
 inmate:{name:"an inmate",hp:56,atk:13,skill:45,win:"You won the yard fight. People leave you alone now.",lose:"You picked a fight you couldn't win and got beaten badly.",flee:"You backed down before it got ugly.",wmood:5,lmood:-6}
};
const martialMap=()=>{const c=C();return c.mart||(c.mart={})};
const martialXp=k=>martialMap()[k]||0;
const martialLevel=k=>{const x=martialXp(k);let l=0;for(let i=0;i<MXP.length;i++)if(x>=MXP[i])l=i;return l};
const martialBest=()=>Math.max(0,...Object.keys(martialMap()).map(martialLevel));
const martialRank=k=>MARTIAL[k].ranks[martialLevel(k)];
const martialKnown=()=>{const o=[];for(const k in martialMap())for(const m of MARTIAL[k]?.moves||[])if(martialLevel(k)>=m[1])o.push({key:k+"|"+m[0],name:m[0],style:k,pow:m[2],acc:m[3]});return o};
const BASIC_MOVES=[{key:"basic|Punch",name:"Punch",style:"",pow:5,acc:0},{key:"basic|Shove",name:"Shove",style:"",pow:3,acc:.1}];
const allMoves=()=>BASIC_MOVES.concat(martialKnown());
function martialRows(){return Object.entries(MARTIAL).map(([k,m])=>{const x=martialXp(k);const t=m.flag+" "+m.name;
 const s=x>0?`${martialRank(k)} · ${martialKnown().filter(y=>y.style===k).length} moves`:(C().age>=18?"Start training · $80":"Start training");return[k,t,s]})}
function martialClass(k){const c=C(),m=MARTIAL[k];if(!m)return R("Pick a style.",false);if(c.age<8)return R("You're too young.",false);
 if(c.age>=18&&c.money<80)return R("Classes cost $80.",false);
 return act(15,()=>{if(c.age>=18)c.money-=80;const mp=martialMap(),was=martialLevel(k),wk=martialKnown().filter(y=>y.style===k).length;
  mp[k]=(mp[k]||0)+ri(10,16);const now=martialLevel(k);
  add("fitness",ri(1,3));calm(5);c.skills.sports=Math.min(100,c.skills.sports+2);add("mood",2);
  if(ch(.04)){add("health",-3);add("mood",-1)}
  if(now>was){const nm=martialKnown().filter(y=>y.style===k).slice(wk).map(y=>y.name);
   const txt=`You earned your ${m.ranks[now]} in ${m.name}!`+(nm.length?` You learned ${nm.join(" and ")}.`:"");
   return R(txt,true,null,{title:now===6?"Top rank!":"New rank!",tone:"yes"})}
  const nx=MXP[Math.min(6,martialLevel(k)+1)];
  return R(pick([`You drilled ${m.name} until the moves felt natural.`,`You sparred a few rounds of ${m.name} and learned from every mistake.`,`Your ${m.name} instructor corrected your stance and pushed you harder.`])+(martialLevel(k)<6?` (${martialXp(k)}/${nx} to the next rank)`:""))})}
// ----- the fight -----
function startFight(key){const c=C(),f=FOES[key]||FOES.thug;
 const pmax=Math.round(40+c.st.health*.3+c.fit*.3);
 S.fight={key,foe:f.name,fmax:f.hp,fhp:f.hp,pmax,php:pmax,round:1,log:["It's a fight. Pick your move."],guard:0};return S.fight}
function fightRates(){const c=C(),l=martialBest(),f=FOES[S.fight.key];
 // trained fighters hit more, get hit far less, and take less damage
 return{hit:Math.min(.97,Math.max(.2,.62+l*.05-f.skill/300)),theirHit:Math.max(.06,.62-l*.085-(f.skill<20?.05:0)),dmgMul:Math.max(.35,1-l*.09)}}
function fightEnd(win,fled){const c=C(),F=S.fight,f=FOES[F.key];S.fight=null;
 const lost=F.pmax-F.php;let dmg=Math.min(Math.round(lost*.2),Math.max(0,c.st.health-5));if(dmg)add("health",-dmg);
 let t;if(fled){t=f.flee;if(!win){}}
 else if(win){t=f.win;add("mood",f.wmood);add("karma",0);const bk=Object.keys(martialMap()).sort((a,b)=>martialXp(b)-martialXp(a))[0];if(bk)martialMap()[bk]+=6}
 else{t=f.lose;add("mood",f.lmood);if(f.steal){const loss=Math.min(Math.round(c.money*f.steal),400);if(loss>0){c.money-=loss;t+=` You lost ${money(loss)}.`}}}
 write(t);return{done:true,win,fled,text:t}}
function fightMove(key){const F=S.fight;if(!F)return null;const c=C(),f=FOES[F.key],mv=key==="guard"?null:allMoves().find(m=>m.key===key)||BASIC_MOVES[0],r=fightRates(),L=[];
 let guard=0;
 if(!mv){guard=1;L.push("You raise your guard and brace.")}
 else if(ch(Math.min(.97,Math.max(.1,r.hit+mv.acc)))){const d=Math.max(1,Math.round(mv.pow*(1+martialBest()*.1)*(.85+Math.random()*.3)));F.fhp=Math.max(0,F.fhp-d);L.push(`You land ${mv.name} (-${d}).`)}
 else L.push(`${mv.name} missed.`);
 if(F.fhp<=0){F.log=L;return fightEnd(true)}
 if(ch(r.theirHit)){let d=Math.max(1,Math.round(f.atk*r.dmgMul*(.8+Math.random()*.4)));if(guard)d=Math.round(d*.3);F.php=Math.max(0,F.php-d);L.push(`${f.name[0].toUpperCase()+f.name.slice(1)} hits you (-${d}).`)}
 else L.push(guard?"You blocked the attack.":`You avoid ${f.name}'s swing.`);
 if(F.php<=0){F.log=L;return fightEnd(false)}
 F.round++;F.log=L;return{done:false}}
function fightFlee(){const F=S.fight;if(!F)return null;const f=FOES[F.key];
 if(ch(.45+martialBest()*.08)){return fightEnd(true,true)}
 const r=fightRates(),d=Math.max(1,Math.round(f.atk*r.dmgMul));F.php=Math.max(0,F.php-d);F.log=[`You tried to run but got caught (-${d}).`];
 if(F.php<=0)return fightEnd(false);F.round++;return{done:false}}
