// ----- Casino tables: real blackjack, craps, roulette and slots. A session (cs) lives in ui.casino and is not saved. -----
const CASINO_CHIPS=[10,100,1000,10000];
const RED_NUMS=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
const SLOT_SYMS=[["🍒",6,5],["🍋",5,8],["🔔",4,12],["⭐",3,20],["7️⃣",2,50],["💎",1,100]];
const ROUL_BETS={red:["Red",1],black:["Black",1],even:["Even",1],odd:["Odd",1],low:["1–18",1],high:["19–36",1],d1:["1st 12",2],d2:["2nd 12",2],d3:["3rd 12",2]};
const cardText=r=>["A","2","3","4","5","6","7","8","9","10","J","Q","K"][r-1];
const drawCard=()=>ri(1,13);
function handTotal(h){let t=0,a=0;for(const r of h){if(r===1){a++;t+=11}else t+=r>10?10:r}while(t>21&&a>0){t-=10;a--}return t}
const isBJ=h=>h.length===2&&handTotal(h)===21;
function casinoOpen(game){const c=C(),G=GAMES[game];if(!G||!G.table)return R("Pick a game.",false);{const g=gambleStop();if(g)return R(g,false)}
 if(c.prison)return R("Not from in here.",false);if(S.pending)return R("Decide on the event first.",false);if(c.money<px(10))return R(`You need at least ${money(px(10))} to sit down.`,false);
 return R("",true,null,{casino:{game,name:G.name,bet:0,phase:"bet",net:0,hands:0,seated:false,msg:"",last:0}})}
function casinoSettle(cs,profit,text){const c=C(),heavy=cs.bet>=(c.money-profit)*.5;c.money+=profit;if(profit>=10000)tally("table");cs.net+=profit;cs.hands++;cs.last=profit;cs.msg=text;cs.phase="done";
 c.addict.gambling=clamp(c.addict.gambling+(heavy?5:2));add("mood",profit>0?1:profit<0?-1:0);if(c.addict.gambling>60)add("stress",1);S.peak=Math.max(S.peak,c.money)}
// Hold'em: the house takes 15% of everything you win, you may raise only before the flop, and folding costs the stake.
// Best possible play still loses about 3 cents on each dollar of the first bet.
const HOLDEM_CUT=.15,holdemWin=n=>n-Math.ceil(n*HOLDEM_CUT);
function casinoBet(cs,bet){const c=C();bet=bet==="all"?c.money:Math.round(+bet);if(!(bet>=1)||bet>c.money)return"You don't have that much cash.";
 cs.seated=true;cs.round=(cs.round||0)+1
 cs.bet=bet;cs.msg="";cs.last=0;
 if(cs.game==="blackjack"){cs.p=[drawCard(),drawCard()];cs.d=[drawCard(),drawCard()];cs.phase="play";cs.dbl=false;
  const pb=isBJ(cs.p),db=isBJ(cs.d);
  if(pb&&db)casinoSettle(cs,0,"Both of you have blackjack. Push.");else if(pb)casinoSettle(cs,Math.round(bet*1.5),"Blackjack! Pays 3 to 2.");else if(db)casinoSettle(cs,-bet,"Dealer has blackjack.");}
 else if(cs.game==="craps"){cs.point=null;cs.dice=null;cs.rolls=0;cs.phase="play";cs.pick=cs.pick||"pass"}
 else if(cs.game==="roulette"){cs.phase="pick";cs.spin=null}
 else if(cs.game==="slots"){cs.reels=null;cs.phase="ready"}
 else if(cs.game==="highlow"){cs.cur=ri(2,14);cs.hist=[];cs.streak=0;cs.mult=1;cs.phase="play";cs.msg=`The first card is ${CARD_N(cs.cur)==="Ace"?"an Ace":"a "+CARD_N(cs.cur)}. Higher or lower?`}
 else if(cs.game==="shuffle"){cs.phase="pick";cs.q0=ri(0,2);cs.swaps=[];for(let i=0;i<11;i++){const a=ri(0,2);let b=ri(0,2);if(b===a)b=(a+1+ri(0,1))%3;cs.swaps.push([a,b])}cs.q=null;cs.pk=null}
 else if(cs.game==="keno"){cs.phase="pick";cs.mine=null;cs.draw=null;cs.hits=0}
 else if(cs.game==="holdem"){const deck=[];for(let r=2;r<=14;r++)for(let s2=0;s2<4;s2++)deck.push([r,s2]);const d=[];while(d.length<9)d.push(deck.splice(ri(0,deck.length-1),1)[0]);
  cs.me=d.slice(0,2);cs.opp=d.slice(2,4);cs.board=d.slice(4,9);cs.stage=0;cs.mult=1;cs.phase="play";cs.msg="Your hole cards are dealt. Raise now or not at all."}
 else if(cs.game==="sports"||cs.game==="fights"){cs.games=mkMatches(cs.game);cs.res=null;cs.phase="pick";cs.msg="Pick a side. The odds show what each one pays."}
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
 else if(cs.game==="slots"&&cs.phase==="ready"&&a==="pull"){const bag=[];for(const[s0,w]of SLOT_SYMS)for(let i=0;i<w;i++)bag.push(s0);cs.reels=[pick(bag),pick(bag),pick(bag)];const bet=cs.bet;
  const[x,y,z]=cs.reels,pays=Object.fromEntries(SLOT_SYMS.map(q=>[q[0],q[2]]));
  if(x===y&&y===z){const m=pays[x];casinoSettle(cs,bet*m-bet,`Three ${x}! You win ${money(bet*m)}!`)}
  else{const n0=cs.reels.filter(q=>q==="🍒").length;if(n0===2)casinoSettle(cs,0,"Two cherries: you get your bet back.");else if(n0===1)casinoSettle(cs,-Math.ceil(bet/2),"One cherry: half your bet back.");else casinoSettle(cs,-bet,"No match. Better luck next spin.")}}
 else if(cs.game==="highlow"&&cs.phase==="play"){const cur=cs.cur;
  if(a==="cash"){if(cs.streak<1)return"Make a call first.";const p=Math.max(1,Math.round(cs.bet*(cs.mult-1)));casinoSettle(cs,p,`You cashed out after ${cs.streak} right call${cs.streak>1?"s":""}.`)}
  else if(a==="higher"||a==="lower"){const hi=a==="higher",pw=hi?(14-cur)/13:(cur-2)/13;if(pw<=0)return"That can't win.";const nx=ri(2,14),win=hi?nx>cur:nx<cur;cs.hist.push(cur);cs.cur=nx;
   if(win){cs.streak++;cs.mult*=.94/pw;cs.msg=`Right! It was ${nx===14?"an Ace":"a "+CARD_N(nx)}. Cash out now for +${money(Math.max(1,Math.round(cs.bet*(cs.mult-1))))} or keep going.`}
   else casinoSettle(cs,-cs.bet,`The next card was ${nx===14?"an Ace":"a "+CARD_N(nx)}. You called ${a} and lost.`)}}
 else if(cs.game==="shuffle"&&cs.phase==="pick"&&a==="pick"){const k=+arg;if(!(k>=0&&k<=2))return"Pick a card.";const win=ch(1/3);cs.pk=k;cs.q=win?k:[0,1,2].filter(x=>x!==k)[ri(0,1)];
  casinoSettle(cs,win?Math.round(cs.bet*1.85):-cs.bet,win?"You tracked the queen and pointed right at her!":"Wrong card. The dealer's hands are quick.")}
 else if(cs.game==="keno"&&cs.phase==="pick"&&a==="draw"){const mine=String(arg).split(",").map(Number).filter(n=>n>=1&&n<=80);if(new Set(mine).size!==10)return"Mark exactly 10 numbers.";
  const pool=[...Array(80).keys()].map(x=>x+1),draw=[];while(draw.length<20)draw.push(pool.splice(ri(0,pool.length-1),1)[0]);
  const hits=mine.filter(x=>draw.includes(x)).length,m=KENO_PAY[hits],p=Math.round(cs.bet*m);cs.mine=mine;cs.draw=draw;cs.hits=hits;
  casinoSettle(cs,p,`You hit ${hits} of 10. ${p>0?"That pays "+money(p)+"!":p<0?"You lose "+money(-p)+".":"No change."}`)}
 else if(cs.game==="holdem"&&cs.phase==="play"){const c0=C();
  if(a==="fold")casinoSettle(cs,-cs.bet*cs.mult,"You folded and lost your stake.");
  else if(a==="call"||a==="raise"){
   if(a==="raise"){if(cs.stage>0||cs.mult>1||c0.money<cs.bet*2)return"You can only raise before the flop.";cs.mult=2;
    const cards=cs.opp,pr=new Set(cards.map(x=>x[0])).size<cards.length,hi=Math.max(cs.opp[0][0],cs.opp[1][0]);
    if(!pr&&hi<=10&&ch(.5)){const w=holdemWin(Math.floor(cs.bet/2));casinoSettle(cs,w,`The dealer folds to your raise. You take the pot: ${money(w)} after the house's 15%.`);cs.reveal=true;return null}}
   if(cs.stage<3){cs.stage++;cs.msg=["","The flop is out. Play on?","The turn is out. Play on?","The river is out. One more round."][cs.stage]}
   else{const x=best7([...cs.me,...cs.board]),y=best7([...cs.opp,...cs.board]),cm=cmpS(x,y),st=cs.bet*cs.mult,t=`You had ${HAND_N[x[0]].toLowerCase()}; the dealer had ${HAND_N[y[0]].toLowerCase()}.`;
    cs.stage=4;cs.reveal=true;if(cm>0){const w=holdemWin(st);casinoSettle(cs,w,t+` You win ${money(w)} after the house's 15%.`)}else if(cm<0)casinoSettle(cs,-st,t+" The dealer wins.");else casinoSettle(cs,0,t+" It's a split pot.")}}}
 else if((cs.game==="sports"||cs.game==="fights")&&cs.phase==="pick"&&a==="pick"){const i=+arg[0],side=arg[1],g=cs.games[i];if(!g||(side!=="a"&&side!=="b"))return"Pick a side.";
  const aWins=ch(g.pa),mine=side==="a"?g.pa:1-g.pa,win=(side==="a")===aWins,pay=side==="a"?g.payA:g.payB,res={i,side,aWins};
  if(cs.game==="sports"){const q=()=>[ri(0,10),ri(0,10),ri(0,10),ri(0,10)];let A=q(),B=q();const sum=z=>z.reduce((p,x)=>p+x,0);let n=0;while(sum(A)===sum(B)||(sum(A)>sum(B))!==aWins){A=q();B=q();if(++n>60){const w=aWins?A:B;w[3]+=Math.abs(sum(A)-sum(B))+1;break}}res.A=A;res.B=B}
  else{const ko=ch(.4),rounds=ri(2,5);res.ko=ko;res.rounds=ko?rounds:5;res.how=ko?pick(["a knockout","a body shot that ended it","a stoppage by the referee"]):pick(["a unanimous decision","a split decision","the judges' scorecards"])}
  cs.res=res;const nm=aWins?g.a:g.b,pr=Math.round(cs.bet*pay);
  casinoSettle(cs,win?pr:-cs.bet,`${nm} won${cs.game==="fights"?" by "+res.how:" "+Math.max(...[res.A,res.B].map(z=>z.reduce((p,x)=>p+x,0)))+"–"+Math.min(...[res.A,res.B].map(z=>z.reduce((p,x)=>p+x,0)))}. ${win?"Your pick pays "+money(pr)+"!":"Your pick lost."}`)}
 return null}
const MASCOTS=["Comets","Foxes","Ironmen","Harriers","Tides","Wolves","Stags","Rovers","Falcons","Miners","Pilots","Badgers"],NICKS=["The Hammer","Slick","Ice","Mad Dog","The Ghost","Thunder","Iron Jaw","Lightning"];
/** Three matchups with odds. pa is side A's win chance; each side pays by its own odds with a small house cut. */
function mkMatches(kind){const c=C(),cities=(COUNTRIES[c.country]||["Metro"]).slice(),L=[],used=new Set(),oddsFor=p=>Math.max(.15,Math.round((1-p)/p*.93*100)/100);
 for(let i=0;i<3;i++){const pa=[.35,.45,.55,.65,.7][ri(0,4)];let a,b;
  if(kind==="sports"){let m1,m2;do{m1=pick(MASCOTS);m2=pick(MASCOTS)}while(m1===m2||used.has(m1)||used.has(m2));used.add(m1);used.add(m2);const c1=pick(cities);let c2=pick(cities);if(c2===c1)c2="North "+c2;a=c1+" "+m1;b=c2+" "+m2}
  else{const g1=ch(.5)?"male":"female",g2=g1;a=`${fname(g1)} "${pick(NICKS)}" ${lname()}`;do{b=`${fname(g2)} "${pick(NICKS)}" ${lname()}`}while(b===a)}
  L.push({a,b,pa,payA:oddsFor(pa),payB:oddsFor(1-pa)})}
 return L}
function casinoAgain(cs){const c=C();if(c.money<1||c.money<cs.bet){cs.phase="bet";return}const b=cs.bet,sd=cs.seated;cs.phase="bet";casinoBet(cs,b)}
function casinoLeave(cs){const c=C();if(cs.hands>0){const n=cs.net;write(`You spent some time at the ${cs.name.toLowerCase()} table and ${n>0?"walked away "+money(n)+" up":n<0?"walked away "+money(-n)+" down":"broke even"} after ${cs.hands} ${cs.hands===1?"hand":"hands"}.`);add("mood",n>0?3:n<0?-3:0)}}
