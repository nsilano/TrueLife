// ----- Casino tables: real blackjack, craps, roulette and slots. A session (cs) lives in ui.casino and is not saved. -----
const CASINO_CHIPS=[10,100,1000,10000];
const RED_NUMS=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
const SLOT_SYMS=[["🍒",6,5],["🍋",5,8],["🔔",4,12],["⭐",3,20],["7️⃣",2,50],["💎",1,100]];
const ROUL_BETS={red:["Red",1],black:["Black",1],even:["Even",1],odd:["Odd",1],low:["1–18",1],high:["19–36",1],d1:["1st 12",2],d2:["2nd 12",2],d3:["3rd 12",2]};
const cardText=r=>["A","2","3","4","5","6","7","8","9","10","J","Q","K"][r-1];
const drawCard=()=>ri(1,13);
function handTotal(h){let t=0,a=0;for(const r of h){if(r===1){a++;t+=11}else t+=r>10?10:r}while(t>21&&a>0){t-=10;a--}return t}
const isBJ=h=>h.length===2&&handTotal(h)===21;
function casinoOpen(game){const c=C(),G=GAMES[game];if(!G||!G.table)return R("Pick a game.",false);if(c.age<18)return R("You must be 18 to gamble.",false);
 if(c.prison)return R("Not from in here.",false);if(S.pending)return R("Decide on the event first.",false);if(c.money<10)return R("You need at least $10 to sit down.",false);
 if(c.st.energy<10)return R(TIRED,false);return R("",true,null,{casino:{game,name:G.name,bet:0,phase:"bet",net:0,hands:0,seated:false,msg:"",last:0}})}
function casinoSettle(cs,profit,text){const c=C(),heavy=cs.bet>=(c.money-profit)*.5;c.money+=profit;cs.net+=profit;cs.hands++;cs.last=profit;cs.msg=text;cs.phase="done";
 c.addict.gambling=clamp(c.addict.gambling+(heavy?5:2));add("mood",profit>0?1:profit<0?-1:0);if(c.addict.gambling>60)add("stress",1);S.peak=Math.max(S.peak,c.money)}
function casinoBet(cs,bet){const c=C();bet=bet==="all"?c.money:Math.round(+bet);if(!(bet>=1)||bet>c.money)return"You don't have that much cash.";
 if(!cs.seated){if(c.st.energy<10)return TIRED;add("energy",-10);cs.seated=true}
 cs.bet=bet;cs.msg="";cs.last=0;
 if(cs.game==="blackjack"){cs.p=[drawCard(),drawCard()];cs.d=[drawCard(),drawCard()];cs.phase="play";cs.dbl=false;
  const pb=isBJ(cs.p),db=isBJ(cs.d);
  if(pb&&db)casinoSettle(cs,0,"Both of you have blackjack. Push.");else if(pb)casinoSettle(cs,Math.round(bet*1.5),"Blackjack! Pays 3 to 2.");else if(db)casinoSettle(cs,-bet,"Dealer has blackjack.");}
 else if(cs.game==="craps"){cs.point=null;cs.dice=null;cs.rolls=0;cs.phase="play";cs.pick=cs.pick||"pass"}
 else if(cs.game==="roulette"){cs.phase="pick";cs.spin=null}
 else if(cs.game==="slots"){const bag=[];for(const[s,w]of SLOT_SYMS)for(let i=0;i<w;i++)bag.push(s);cs.reels=[pick(bag),pick(bag),pick(bag)];cs.phase="play";
  const[a,b,d]=cs.reels,pays=Object.fromEntries(SLOT_SYMS.map(x=>[x[0],x[2]]));
  if(a===b&&b===d){const m=pays[a];casinoSettle(cs,bet*m-bet,`Three ${a}! You win ${money(bet*m)}!`)}
  else{const ch0=cs.reels.filter(x=>x==="🍒").length;if(ch0===2)casinoSettle(cs,0,"Two cherries: you get your bet back.");else if(ch0===1)casinoSettle(cs,-Math.ceil(bet/2),"One cherry: half your bet back.");else casinoSettle(cs,-bet,"No match. Better luck next spin.")}}
 return null}
function bjFinish(cs){while(handTotal(cs.d)<17)cs.d.push(drawCard());const p=handTotal(cs.p),d=handTotal(cs.d);
 if(d>21)casinoSettle(cs,cs.bet,`Dealer busts with ${d}. You win!`);else if(p>d)casinoSettle(cs,cs.bet,`You win, ${p} to ${d}.`);else if(p<d)casinoSettle(cs,-cs.bet,`Dealer wins, ${d} to ${p}.`);else casinoSettle(cs,0,`Push at ${p}.`)}
function casinoAct(cs,a,arg){const c=C();
 if(cs.game==="blackjack"&&cs.phase==="play"){
  if(a==="hit"){cs.p.push(drawCard());const t=handTotal(cs.p);if(t>21)casinoSettle(cs,-cs.bet,`Bust with ${t}. Dealer wins.`);else if(t===21)bjFinish(cs)}
  else if(a==="stand")bjFinish(cs);
  else if(a==="double"){if(cs.p.length!==2||c.money<cs.bet*2)return"You can't double right now.";cs.bet*=2;cs.p.push(drawCard());const t=handTotal(cs.p);if(t>21)casinoSettle(cs,-cs.bet,`You doubled and busted with ${t}.`);else bjFinish(cs)}}
 else if(cs.game==="craps"&&cs.phase==="play"&&a==="roll"){const d1=ri(1,6),d2=ri(1,6),s=d1+d2,dp=cs.pick==="dont";cs.dice=[d1,d2];cs.rolls++;
  if(cs.point==null){
   if(!dp){if(s===7||s===11)casinoSettle(cs,cs.bet,`${s}! A natural. Pass line wins.`);else if(s<=3||s===12)casinoSettle(cs,-cs.bet,`Craps! You rolled ${s}.`);else{cs.point=s;cs.msg=`The point is ${s}. Roll it again before a 7.`}}
   else{if(s===7||s===11)casinoSettle(cs,-cs.bet,`${s}. Don't pass loses.`);else if(s===2||s===3)casinoSettle(cs,cs.bet,`${s}! Don't pass wins.`);else if(s===12)casinoSettle(cs,0,"Boxcars! Push on the don't pass.");else{cs.point=s;cs.msg=`The point is ${s}. You win if a 7 comes first.`}}}
  else{if(s===cs.point)casinoSettle(cs,dp?-cs.bet:cs.bet,dp?`You rolled the point (${s}). Don't pass loses.`:`You hit the point (${s})! Pass line wins.`);
   else if(s===7)casinoSettle(cs,dp?cs.bet:-cs.bet,dp?"Seven out! Don't pass wins.":"Seven out! You lose.");else cs.msg=`You rolled ${s}. Point is ${cs.point}. Roll again.`}}
 else if(cs.game==="roulette"&&cs.phase==="pick"&&a==="pick"){const n=ri(0,36),red=RED_NUMS.includes(n),col=n===0?"green":red?"red":"black";let win=false,mult=1,label;
  if(arg==="num"){return"Pick a number first."}
  if(arg.startsWith("n")){const k=+arg.slice(1);win=n===k;mult=35;label=`number ${k}`}
  else{const B=ROUL_BETS[arg];label=B[0].toLowerCase();mult=B[1];win=n>0&&({red:red,black:!red,even:n%2===0,odd:n%2===1,low:n<=18,high:n>=19,d1:n<=12,d2:n>12&&n<=24,d3:n>24})[arg]}
  cs.spin={n,col};casinoSettle(cs,win?cs.bet*mult:-cs.bet,`The ball landed on ${n} ${col}. ${win?"Your "+label+" bet wins "+money(cs.bet*mult)+"!":"Your "+label+" bet loses."}`)}
 return null}
function casinoAgain(cs){const c=C();if(c.money<1||c.money<cs.bet){cs.phase="bet";return}const b=cs.bet,sd=cs.seated;cs.phase="bet";casinoBet(cs,b)}
function casinoLeave(cs){const c=C();if(cs.hands>0){const n=cs.net;write(`You spent some time at the ${cs.name.toLowerCase()} table and ${n>0?"walked away "+money(n)+" up":n<0?"walked away "+money(-n)+" down":"broke even"} after ${cs.hands} ${cs.hands===1?"hand":"hands"}.`);add("mood",n>0?3:n<0?-3:0)}}
