// ===== Pro Athlete: its own special career. Get scouted, earn a roster spot or a ranking, play season after season, get hurt, get paid, win it all and decide when to stop. =====
const ATH={
 // Pay is US dollars a year: league minimum, a regular's pay, a superstar's pay. peak: the age the body tops out. ind: tour sports that pay prize money.
 sport:{
  football:{name:"Football",pos:["Quarterback","Wide Receiver","Running Back","Linebacker"],min:885000,avg:3300000,max:56000000,peak:28,games:17,risk:.2,art:"hobby_sports",title:"the League Bowl",teams:["Ironmen","Gales","Stallions","Sentinels","Volts","Marauders"],ages:[20,25]},
  basketball:{name:"Basketball",pos:["Point Guard","Shooting Guard","Forward","Center"],min:1360000,avg:11000000,max:58000000,peak:28,games:82,risk:.12,art:"basketball",title:"the Finals",teams:["Comets","Monarchs","Cyclones","Pilots","Sabers","Embers"],ages:[19,25]},
  baseball:{name:"Baseball",pos:["Pitcher","Catcher","Shortstop","Outfielder"],min:780000,avg:4900000,max:51000000,peak:30,games:162,risk:.11,art:"club_baseball",title:"the Pennant Series",teams:["Herons","Millers","Anchors","Foxes","Kites","Lumberjacks"],ages:[18,25]},
  hockey:{name:"Hockey",pos:["Goaltender","Defenseman","Winger","Center"],min:850000,avg:3600000,max:17000000,peak:28,games:82,risk:.16,art:"club_fieldhockey",title:"the Silver Cup Final",teams:["Glaciers","Timberwolves","Admirals","Blizzard","Forge","Ravens"],ages:[18,25]},
  soccer:{name:"Soccer",pos:["Goalkeeper","Defender","Midfielder","Striker"],min:113000,avg:1800000,max:40000000,peak:27,games:34,risk:.13,art:"soccer_ball",title:"the Champions Final",teams:["United","Rovers","Athletic","City","Wanderers","Real"],ages:[17,25]},
  tennis:{name:"Tennis",ind:true,pos:["Big server","Baseliner","All-court player"],major:3600000,field:2800000,peak:26,games:22,risk:.1,cost:120000,art:"tennis_racket",title:"a Grand Slam",majors:["the Melbourne Slam","the Paris Slam","the London Slam","the New York Slam"],ages:[15,27]},
  golf:{name:"Golf",ind:true,pos:["Long hitter","Short-game wizard","Steady putter"],major:3900000,field:4200000,peak:33,games:24,risk:.05,cost:150000,art:"golf",title:"a Major",majors:["the Magnolia Invitational","the Links Open","the National Open","the Tour Championship"],ages:[17,40]},
  racing:{name:"Auto Racing",ind:true,pos:["Open-wheel driver","Stock car driver","Endurance driver"],major:2000000,field:6000000,peak:30,games:22,risk:.09,cost:250000,art:"car_hypercar",title:"the World Title",majors:["the Coastal Grand Prix","the 500-mile Classic","the Twenty-Four Hour","the Street Circuit Cup"],ages:[17,32]}},
 train:[["skill","Drill Your Craft","Get better at your position"],["body","Hit the Weights","Stronger and harder to hurt"],["film","Study Film","See it before it happens"],["rest","Rest and Recover","Heal up and clear your head"]],
 brand:[["Voltade sports drink",.04,30],["Kestrel running shoes",.09,45],["Harbor & Co watches",.07,60],["Big Ben's Burgers",.03,25],["Northwind trucks",.06,50],["Lumen headphones",.05,40],["Pinnacle cereal boxes",.05,55],["Meridian bank",.08,70]]
};
// ---- Things that happen to athletes. c: [button, stat (null certain), base chance, ok effects, ok text, bad effects, bad text] ----
const ATH_EV=[
 {id:"rival",t:"A rival talks",x:"{rival} told reporters you're the most overrated name in {sport}.",c:[["Answer on the field","fit",55,{form:8,fans:5},"You answered with the game of your life.",{form:-6,mood:-6},"You tried too hard and it showed."],["Fire back","charm",55,{fans:8,fame:3},"Your reply is on T-shirts.",{fans:-7,trust:-6},"Your coach saw it at 2 a.m. and so did everyone."],["Say nothing",null,100,{trust:4},"Silence made them look small."]]},
 {id:"party",t:"A late night",x:"{crowd} want you out the night before a big day.",c:[["Go out","health",40,{mood:9,fans:2},"Legendary night, legendary game.",{form:-10,trust:-10},"Photos of 4 a.m. and a missed warm-up."],["Go home early",null,100,{trust:6,form:3},"You were the only one awake at morning practice."],["Drive everyone home","karma",70,{trust:4,karma:5,mood:4},"They owe you one, and they know it.",{mood:-4},"Somebody was sick in your new car."]]},
 {id:"needle",t:"Something in a vial",x:"A trainer you barely know says it'll add a step, and no test can find it.",c:[["Take it","smarts",35,{ovr:5,form:8,karma:-12,dirty:1},"You've never felt faster.",{ban:1,karma:-12,fans:-30},"The test found it in a week."],["Turn it down",null,100,{karma:6},"You told him to lose your number."],["Report him",null,100,{karma:10,fans:6,trust:-6,form:-5},"The league thanked you in public. Others in the sport stopped talking to you."]]},
 {id:"kid",t:"A kid at the fence",x:"A sick kid's family asks if you'd stop by the hospital.",c:[["Go this week",null,100,{karma:9,fans:8,mood:6,form:-5,trust:-4},"You gave up a training day, stayed three hours and signed a cast."],["Send a signed jersey",null,100,{fans:2},"It's framed over the bed."],["You're too busy",null,100,{fans:-8,karma:-6},"The family told the local paper."]]},
 {id:"gamble",t:"A friendly tip",x:"An old friend asks, very casually, whether you're healthy this week. He's been betting.",c:[["Tell him everything","smarts",30,{money:40,karma:-10,dirty:1},"He bought you dinner and an envelope.",{ban:1,fans:-25,karma:-10},"Investigators had his phone."],["Hang up",null,100,{karma:3},"You blocked the number."],["Tell the league",null,100,{trust:8,karma:8,form:-6,mood:-4},"Weeks of interviews followed. You lost a friend and your focus."]]},
 {id:"coach",t:"Benched",need:()=>!ATH.sport[C().ath.sport].ind,x:"Your coach says you'll start the next stretch from the bench.",c:[["Outwork everyone","fit",55,{trust:14,form:6,health:-4},"You were starting again within a month.",{health:-9,trust:2},"You practiced yourself into an ice bath."],["Ask why","charm",55,{trust:8},"You got a real answer and fixed it.",{trust:-9},"It went badly. Loudly."],["Complain to the press","charm",30,{fans:6},"The fans started chanting your name.",{trust:-18,fans:-6},"Now you're a 'locker room problem.'"]]},
 {id:"pain",t:"Playing hurt",x:"Something in your knee clicks. {stakes}",c:[["Tape it and play","health",45,{fans:10,trust:10,form:4},"Fans still talk about that night.",{hurt:2,form:-10},"It tore on the third step."],["Sit out and heal",null,100,{trust:-6,health:5},"The smart choice never looks brave."],["Get a second opinion","smarts",60,{health:8,form:3},"A small fix, and you were back quickly.",{money:-20,form:-4},"Two doctors, two opinions, one sore knee."]]},
 {id:"money",t:"Cousins appear",x:"A relative you've never met wants you to invest in a restaurant that only serves soup.",c:[["Write the check","smarts",25,{money:120,mood:4},"Against all odds, soup was huge.",{money:-250},"It closed before the sign went up."],["Say no kindly","charm",60,{},"No hard feelings.",{close:-10},"The whole family heard about it."],["Help the family instead",null,100,{money:-60,karma:6,close:10},"You paid off a mortgage and slept well."]]},
 {id:"home",t:"A missed birthday",x:"You've been on the road so long that {partner} is eating cake without you.",need:()=>!!partner(),c:[["Fly home for one night",null,100,{money:-30,close:15,form:-3},"Worth every hour of lost sleep."],["Video call","charm",55,{close:3},"It was almost like being there.",{close:-12},"The call froze on your worst face."],["Send something shiny",null,100,{money:-50,close:4},"It's lovely. It isn't you."]]},
 {id:"doc",t:"A camera crew",x:"A streaming service wants to film a whole season of your life.",c:[["Say yes","charm",55,{money:900,fans:14,fame:8},"Everyone loves the episode with your dog.",{money:900,fans:-6,trust:-8},"Episode three is just you sulking."],["Only the training","smarts",65,{money:300,fans:5},"Tasteful, and it paid.",{money:300},"Nobody watched."],["No cameras",null,100,{form:4},"You focused on the season."]]}];
const athD=()=>C().ath;
const athInfo=()=>ATH.sport[C().ath.sport];
const athActive=()=>!!C().ath&&C().ath.stage==="pro";
const athTitle=()=>{const a=C().ath,S_=ATH.sport[a.sport];return a.pro===false?"Minor-league "+a.pos:S_.ind?S_.name+" pro":a.pos+" for the "+a.team};
const athTeam=()=>{const s=athInfo();return pick(CITIES[C().country]||[C().city])+" "+pick(s.teams)};
const athPlayedSchool=()=>(C().ath_prep||0);
/** What a scout sees: practice, fitness, health and a gift nobody chose. */
function athScout(sport){const c=C(),gift=c.athGift??(c.athGift=ri(0,30));return clamp(Math.round(22+(c.skills.sports||0)*.24+(c.fit-50)*.3+(c.st.health-60)*.1+Math.min(8,athPlayedSchool()*2)+gift*.7))}
function athWhyNot(sport){const c=C(),s=ATH.sport[sport];if(c.prison)return"Not from prison.";if(c.fugitive)return"You're on the run.";if(!s)return"No such sport.";if(c.age<s.ages[0])return"Scouts start looking at "+s.ages[0]+".";if(c.age>s.ages[1])return"Rookies are "+s.ages[1]+" or younger.";if(c.age<18&&!s.ind)return"You can turn pro at 18.";if(c.ath?.banned)return"You're banned from pro sports.";return""}
function athNew(sport,pos){const c=C(),s=ATH.sport[sport],rating=athScout(sport),pot=clamp(Math.round(rating+ri(4,22)+((c.athGift||0)-15)*.4));
 return{sport,pos,team:"",ovr:rating,pot,stage:"pro",pro:true,since:c.age,years:0,salary:0,left:0,form:0,trust:50,fans:10,hurt:0,rank:s.ind?ri(260,520):0,titles:0,mvps:0,allstar:0,majors:0,wins:0,earned:0,dirty:0,deals:[],log:[],agent:false,coach:false,record:""}}
const athEarn=n=>{n=Math.round(n);if(!n)return;const c=C();c.money+=n;if(n>0){c.athPay=(c.athPay||0)+n;if(c.ath)c.ath.earned+=n}};
function athSalary(a,market){const s=ATH.sport[a.sport],o=a.ovr;const v=o<55?s.min:o<75?s.min+(s.avg-s.min)*(o-55)/20:s.avg+(s.max-s.avg)*Math.pow(Math.min(1,(o-75)/22),1.7);return Math.round(px(v)*(market||1)/1000)*1000}
function athOffers(a,n){const out=[];for(let i=0;i<n;i++){const t=athTeam(),str=ri(30,90),m=(a.agent?1.12:1)*(1.25-str/240)*(.9+rnd()*.25);if(t!==a.team&&!out.some(o=>o.team===t))out.push({team:t,str,sal:athSalary(a,m),yrs:ri(2,a.ovr>75?5:3)})}return out}
function athJoin(a,o){a.team=o.team;a.str=o.str;a.salary=o.sal;a.left=o.yrs;a.trust=50;a.pro=!o.minor}
// ---- Actions ----
const athAsk=(title,desc,rows,buttons,x)=>R("",false,null,{ask:Object.assign({a:"ath",title,cat:"Pro Athlete",icon:"star",art:"amen_gym",desc,rows,buttons},x||{})});
const athDone=(title,msg,tone="yes",x)=>R(msg,true,x&&(x.rows||x.meters)?{kicker:"Pro Athlete",title,body:msg,tone,art:null,icon:"star",rows:x.rows,meters:x.meters}:null,{title,tone,...x});
const athNo=msg=>R(msg,false,{kicker:"Pro Athlete",title:"Not right now",body:msg,tone:"no",art:null,icon:"star"});
function athGoPro(a){const c=C();if(c.job){recordJob(c.job);c.job=null}c.ath=a}
function athAction(cmd,v){v=v||{};return act(0,()=>{
 const c=C(),[op,arg]=String(cmd).split("|"),a=c.ath;if(c.prison)return athNo("Not from prison.");
 if(op==="try"){const why=athWhyNot(arg);if(why)return athNo(why);if(athActive())return athNo("You're already a pro.");const s=ATH.sport[arg];
  return athAsk(s.ind?"Turn Pro":"Declare for the Draft",s.ind?"Pay your own way on tour and earn a ranking. Prize money only comes if you win.":"Teams will watch you work out and decide whether to take you.",[["Sport",s.name],["Your scouting grade",athScout(arg)+" of 100"],...(s.ind?[["A season costs",money(px(s.cost))]]:[["League minimum",money(px(s.min))]])],[[s.ind?"Turn pro":"Declare","go|"+arg],["Never mind","cancel"]],{form:[{type:"select",id:"pos",label:s.ind?"Style":"Position",opts:s.pos.map((x,i)=>[i,x]),val:0}]})}
 if(op==="go"){const why=athWhyNot(arg);if(why||athActive())return athNo(why||"You're already a pro.");if(yrCount("athTry"))return athNo("Scouts saw you this year. Come back after your birthday.");yrBump("athTry");const s=ATH.sport[arg],n=athNew(arg,s.pos[+v.pos||0]);
  if(s.ind){if(c.money<px(s.cost))return athNo("You need "+money(px(s.cost))+" for your first season on tour.");c.money-=px(s.cost);athGoPro(n);return athDone("You turned pro","You're ranked "+n.rank+" in the world. Everyone has to start somewhere.","yes",{meters:[["Rating",n.ovr]]})}
  const g=n.ovr+ri(-6,6);if(g<48){add("mood",-10);return athDone("Not drafted","No team called. Train your sport and try again.","no")}
  athGoPro(n);if(g<58){n.pro=false;n.team=athTeam();n.str=ri(30,60);n.salary=px(Math.round(s.min*.08/1000)*1000);n.left=3;return athDone("Signed to the minors","No one drafted you, but the "+n.team+" farm club will give you a locker for "+money(n.salary)+" a year.","yes",{meters:[["Rating",n.ovr]]})}
  const pickNo=g>=78?ri(1,5):g>=68?ri(6,30):ri(31,120),o={team:athTeam(),str:ri(25,75),sal:Math.round(px(s.min)*(pickNo<=5?5:pickNo<=30?2.2:1)/1000)*1000,yrs:pickNo<=30?4:3};athJoin(n,o);publicFameChange(pickNo<=5?8:pickNo<=30?3:1);n.fans=pickNo<=5?40:pickNo<=30?22:10;add("mood",18);
  return athDone("Drafted!","With pick "+pickNo+", the "+o.team+" select "+c.first+" "+c.last+".","yes",{rows:[["Salary",money(o.sal)+"/yr"],["Contract",o.yrs+" years"]],meters:[["Rating",n.ovr]]})}
 if(op==="tv"){if(!a||a.stage!=="retired"||a.banned)return athNo("Nobody is asking.");if(yrCount("athTV"))return athNo("You've done your broadcasts this year.");yrBump("athTV");const why=athBoothWhy();if(why)return athNo(why);const n=px(Math.min(4e6,Math.round((90000+a.allstar*50000+a.titles*150000+a.mvps*400000+a.majors*300000)*(.6+c.st.charm/120))));athEarn(n);publicFameChange(2);return athDone("In the booth","You explained the game to millions and earned "+money(n)+".")}
 if(op==="clinic"){if(!a)return athNo("Nobody is asking.");if(yrCount("athCamp"))return athNo("One camp a year.");yrBump("athCamp");add("karma",7);add("mood",6);a.fans=clamp(a.fans+6);return athDone("Youth camp","Sixty kids, one whistle and a very muddy afternoon.","yes",{meters:[["Fans",a.fans]]})}
 if(op==="coach_kids"){if(!a||a.stage!=="retired")return athNo("Retire first.");if(c.age>=65)return athNo("Your coaching days are behind you.");if(yrCount("athCoach"))return athNo("Done for this year.");yrBump("athCoach");const n=px(Math.round((45000+a.ovr*900+a.titles*60000)*ri(8,14)/10));athEarn(n);add("mood",5);return athDone("Coaching","You coached a season and earned "+money(n)+". One of them might be good.")}
 if(!athActive())return athNo("You're not playing.");const s=athInfo();
 if(op==="train"){const t=ATH.train.find(x=>x[0]===arg);if(!t)return athNo("Pick something.");if(yrCount("athTrain")>=3)return athNo("Three training blocks a year is all your body allows.");yrBump("athTrain");
  if(arg==="rest"){a.hurt=Math.max(0,a.hurt-1);add("stress",-14);add("health",5);a.form=Math.min(20,a.form+2);return athDone("Recovery","You slept like it was your job.","yes")}
  if(ch((arg==="film"?.02:.07)*(1+yrCount("athTrain")*.4)*(a.hurt?2:1))){a.hurt=Math.max(a.hurt,1);a.form-=6;add("health",-8);return athDone("You tweaked something","A sharp pain, an ice pack and a week off.","no")}
  if(arg==="skill"){const g=a.ovr<a.pot?ri(1,2):ch(.25)?1:0;a.ovr=clamp(a.ovr+g);learnTo(c.skills,4,100,"sports");a.form=Math.min(20,a.form+3);add("stress",5);return athDone("Drills",g?"Something clicked. You're better than you were.":"Clean reps. No new tricks yet.","yes",{meters:[["Rating",a.ovr]]})}
  if(arg==="body"){c.fit=clamp(c.fit+ri(4,7));a.form=Math.min(20,a.form+3);add("health",2);add("stress",4);return athDone("Weights","Heavier bar, same stubborn face.","yes",{meters:[["Fitness",c.fit]]})}
  a.form=Math.min(20,a.form+5);a.trust=clamp(a.trust+4);return athDone("Film room","You saw the same play forty times. Now you'll see it coming.","yes")}
 if(op==="coach"){if(s.ind){a.coach=!a.coach;return athDone(a.coach?"Coach hired":"Coach let go",a.coach?"A coach will cost "+money(athCoachPay(a))+" a year and help you improve.":"You're on your own now.")}if(yrCount("athTalk"))return athNo("You've talked this year.");yrBump("athTalk");const good=ch(.35+c.st.charm/200+(a.form)/100);a.trust=clamp(a.trust+(good?ri(6,14):-ri(3,9)));return athDone("Coach's office",good?"You left with a bigger role in the plan.":"You left with a longer list of problems.",good?"yes":"no",{meters:[["Coach's trust",a.trust]]})}
 if(op==="agent"){a.agent=!a.agent;return athDone(a.agent?"Agent signed":"Agent dropped",a.agent?"An agent takes 4% of your pay and gets you better offers and more sponsors.":"You'll read your own contracts.")}
 if(op==="trade"){if(s.ind)return athNo("Nobody can trade you.");if(yrCount("athTrade"))return athNo("You've asked this year.");return athAsk("Ask for a Trade","If the front office says no and it gets out, your coach and the fans will hold it against you.",[["Chance they agree",Math.round(Math.min(.95,.2+a.ovr/200)*100)+"%"]],[["Ask","tradeDo"],["Stay put","cancel"]])}
 if(op==="tradeDo"){if(s.ind||yrCount("athTrade"))return athNo("Not this year.");yrBump("athTrade");if(!ch(.2+a.ovr/200)){a.trust=clamp(a.trust-15);a.fans=clamp(a.fans-4);return athDone("Request refused","The front office said no, and somebody leaked that you asked.","no")}const o=athOffers(a,1)[0];if(!o)return athNo("No takers.");o.sal=a.salary;o.yrs=Math.max(1,a.left);const old=a.team;athJoin(a,o);return athDone("Traded","The "+old+" sent you to the "+o.team+".","yes",{meters:[["Team strength",o.str]]})}
 if(op==="retire")return athAsk("Retire","Hang it up for good after "+a.years+(a.years===1?" season.":" seasons."),[["Career pay",money(a.earned)]],[["Retire","retireDo"],["One more year","cancel"]]);
 if(op==="retireDo"){athRetire();return athDone("You retired","The crowd stood for a long time. You looked at your shoes.")}
 return athNo("Nothing to do.")})}
// The broadcast booth only calls people the public remembers, and only until 65.
const athStar=a=>a.titles>0||a.mvps>0||a.majors>0||a.allstar>=3||a.wins>=8;
const athBoothWhy=()=>C().age>=65?"The networks want younger voices now.":athStar(C().ath)?"":"Only star players get the call.";
const athCoachPay=a=>px(Math.round(ATH.sport[a.sport].cost*.8));
function athRetire(banned){const c=C(),a=c.ath;if(!a||a.stage!=="pro")return;a.stage="retired";a.retiredAt=c.age;if(banned)a.banned=true;a.deals=[];a.left=0;
 (c.jobHist=c.jobHist||[]).push({t:"Pro "+ATH.sport[a.sport].name+" player",emp:a.team,from:a.since,to:c.age});
 // The Hall of Fame looks at the whole career.
 a.hofScore=(a.titles*(ATH.sport[a.sport].ind?0:14))+a.majors*22+a.mvps*24+a.allstar*5+Math.min(20,a.years*1.5)}
// ---- The season ----
function athSeason(){const c=C(),a=c.ath,s=ATH.sport[a.sport];
 const out=a.hurt>=2;const play=a.ovr+a.form*.4+(c.fit-60)*.15+(c.st.health-60)*.08-(a.hurt?8:0)-Math.max(0,c.stress-60)*.15+ri(-9,9);
 a.years++;let line="",extra=[];
 if(out){line="You missed the season hurt."}
 else if(s.ind){const before=a.rank;const target=Math.max(1,Math.round(Math.pow(Math.max(0,99-play),1.75)*.8)+1);a.rank=Math.max(1,Math.round(before*.35+target*.65));
  // Prize money: the better the ranking, the bigger the share of each event.
  let prize=Math.round(px(s.field)*(a.rank<=1?1.6:Math.pow(a.rank,-.78)*1.6));let wins=0,maj=0;
  for(let i=0;i<s.games;i++)if(ch(Math.max(0,(play-66)/300)))wins++;
  for(const m of s.majors)if(ch(Math.max(0,(play-86)/90))){maj++;prize+=px(s.major);extra.push(m)}
  a.wins+=wins;a.majors+=maj;if(a.rank===1)a.mvps++;if(a.rank<=30)a.allstar++;athEarn(prize);const cost=px(s.cost)+(a.coach?athCoachPay(a):0);c.money-=cost;
  line="World ranking "+a.rank+", "+wins+(wins===1?" win":" wins")+", "+money(prize)+" in prize money."+(maj?" You won "+extra.join(" and ")+"!":"")}
 else{const starter=play+(a.trust-50)*.2>=(a.pro?60:45);athEarn(a.salary);
  const team=a.str*.65+(starter?play:40)*.35+ri(-12,12),pct=Math.max(.08,Math.min(.85,(team-20)/80)),w=Math.round(s.games*pct),po=a.pro&&pct>=.52;a.record=w+"–"+(s.games-w);
  let champ=false;if(po&&ch(Math.max(.02,(team-60)/120))){champ=true}
  const allstar=a.pro&&starter&&play>=83&&ch(.25+(play-83)/28),mvp=a.pro&&starter&&play>=93&&ch((play-92)/32);
  if(allstar){a.allstar++;extra.push("All-Star")}if(mvp){a.mvps++;extra.push("Most Valuable Player")}
  line="The "+a.team+" went "+a.record+". "+(starter?"You started":"You came off the bench")+(po?" and made the playoffs.":".")+(extra.length?" Named "+extra.join(" and ")+".":"");
  if(champ&&ch(.55)){a.pendingFinal=true}else if(champ){a.titles++;extra.push("champion");line+=" You won "+s.title+"!"}
  a.fans=clamp(a.fans+(pct-.5)*18+(starter?3:-4)+(allstar?6:0)+(mvp?14:0));a.trust=clamp(a.trust+(starter?4:-2));a.left--}
 a.log.unshift({age:c.age,line});a.log.length=Math.min(a.log.length,30);
 // Sponsors pay while they last.
 for(const d of a.deals){athEarn(d.pay);d.left--}a.deals=a.deals.filter(d=>d.left>0);
 if(a.agent)c.money-=Math.round((s.ind?0:a.salary)*.04);
 publicFameChange(Math.round((a.fans-35)/14)+(extra.length?3:0));
 // Bodies grow, peak and wear out.
 const age=c.age,drop=age>s.peak+1?ri(3,6)+(age>s.peak+5?ri(2,4):0):0,grow=age<=s.peak&&a.ovr<a.pot?ri(1,4)+(a.coach?1:0):age<=s.peak+2&&ch(.25)?1:0;a.ovr=clamp(a.ovr+grow-drop-(out?ri(1,4):0));a.form=Math.round(a.form*.3);
 if(a.hurt)a.hurt--;
 if(!a.hurt&&ch(s.risk*(1+Math.max(0,age-s.peak)*.08)*(c.fit>=80?.65:c.fit<50?1.5:1))){a.hurt=ch(.25)?2:1;add("health",-10);if(a.hurt===2)queueP({kind:"athp",ctx:{id:"injury"},cat:"Injury",title:"A serious injury",tone:"no",text:"The doctors use the word 'reconstruction.' You'll miss the next season unless you rush it.",choices:opts("Do the full rehab","Rush back",C().money<px(120000)?["Experimental surgery ("+money(px(120000))+", can't afford)",false]:"Experimental surgery ("+money(px(120000))+")")})}
 tell("work",line,{k:"Season",ic:"star",h:s.name+" season",p:62,tone:extra.length?"yes":""})}
function athCheckContract(){const c=C(),a=c.ath,s=ATH.sport[a.sport];
 if(s.ind){if((a.rank>350&&a.years>=4)||(a.rank>200&&C().age>=s.peak+8)){athRetire();tell("work","Your ranking fell too far to get into events. Your tour days are over.",{k:"Pro Athlete",ic:"star",h:"Career over",p:70,tone:"no"})}return}
 if(!a.pro){if(a.ovr>=60&&ch(.7)){a.pro=true;a.salary=px(s.min);a.left=2;tell("work","The "+a.team+" called you up to the big league.",{k:"Pro Athlete",ic:"star",h:"Called up",p:70,tone:"yes"});return}a.left--;if(a.left<=0){athRetire();tell("work","The farm club let you go.",{k:"Pro Athlete",ic:"star",h:"Released",p:70,tone:"no"})}return}
 if(a.left>0&&!(a.ovr<46&&ch(.6)))return;
 const offers=a.ovr>=56?athOffers(a,a.ovr>=72?2:1):[],stay=a.ovr>=58&&a.trust>=30?{team:a.team,str:a.str,sal:athSalary(a,a.agent?1.08:1),yrs:ri(1,a.ovr>75?5:3)}:null,L=[...(stay?[stay]:[]),...offers];
 if(!L.length){athRetire();add("mood",-12);tell("work","No team offered you a contract.",{k:"Pro Athlete",ic:"star",h:"Career over",p:70,tone:"no"});return}
 queueP({kind:"athp",ctx:{id:"contract",offers:L},cat:"Free agency",title:"Your contract is up",tone:"friend",text:"Pick where you'll play next.",rows:L.map(o=>[o.team,money(o.sal)+" × "+o.yrs+" yr, strength "+o.str]),choices:opts(...L.map(o=>o.team===a.team?"Re-sign with the "+o.team:"Join the "+o.team),"Retire")})}
function athYear(){const c=C(),a=c.ath;
 if(inSchool()&&(c.ed.clubs||[]).some(id=>schoolClub(id)?.[2]==="t"))c.ath_prep=(c.ath_prep||0)+1;
 if(!a)return;
 if(a.stage!=="pro"){if(a.hofScore>=120&&!a.hof&&c.age-a.retiredAt>=5){a.hof=true;publicFameChange(10);queueP({kind:"athp",ctx:{id:"hof"},cat:"Hall of Fame",title:"You're in",tone:"friend",text:"The "+ATH.sport[a.sport].name+" Hall of Fame wants you in this year's class.",choices:opts("Give a tearful speech","Thank your coaches","Settle an old score")})}return}
 if(c.prison||c.fugitive){athRetire();tell("work","Your team tore up your contract.",{k:"Pro Athlete",ic:"star",h:"Contract voided",p:70,tone:"no"});return}
 if(c.age<=a.since)return;
 athSeason();
 if(a.pendingFinal){delete a.pendingFinal;const s=athInfo();queueP({kind:"athp",ctx:{id:"final"},cat:s.title.replace(/^the /,""),title:"It comes down to you",tone:"friend",text:"One play left in "+s.title+". The ball, the noise and every camera are on you.",choices:opts("Take the shot yourself","Set up a teammate","Do what the coach drew up")})}
 athCheckContract();if(a.stage!=="pro")return;
 if(c.age>=34&&c.age>=athInfo().peak+6&&ch(.35+(c.age-36)*.1))queueP({kind:"athp",ctx:{id:"old"},cat:"Pro Athlete",title:"Your body is talking",tone:"friend",text:"Everything hurts a little longer than it used to.",choices:opts("Play on","Retire on top")});
 // Sponsors come to people others watch.
 if(a.fans>=25&&a.deals.length<3&&ch(.35+(a.agent?.2:0))){const L=ATH.brand.filter(b=>b[2]<=a.fans+10&&!a.deals.some(d=>d.name===b[0]));if(L.length){const b=pick(L),s=athInfo(),pay=Math.round(px((s.ind?s.major:s.avg)*b[1])*(.4+a.fans/80)/1000)*1000;queueP({kind:"athp",ctx:{id:"deal",name:b[0],pay},cat:"Endorsement",title:b[0],tone:"friend",text:"They want your face for three years.",rows:[["Pays",money(pay)+" a year"]],choices:opts("Sign","Hold out for more","No thanks")})}}
 if(ch(.6)){const L=ATH_EV.filter(e=>e.id!==a.lastEv&&(!e.need||e.need()));const e=pick(L);a.lastEv=e.id;athQueue(e)}}
function athQueue(e){const a=athD(),s=athInfo(),PICK1=pick(ATH_RIVALS),fill=t=>t.replace(/\{sport\}/g,s.name.toLowerCase()).replace("{crowd}",s.ind?"Friends":"Teammates").replace("{stakes}",s.ind?"A big tournament is on the line.":"The playoffs are on the line.").replace(/\{rival\}/g,PICK1).replace(/\{partner\}/g,partner()?.first||"your family");queueP({kind:"athp",ctx:{id:"ev",ev:e.id,o:e.c.map(x=>[x[4],x[6]].map(t=>typeof t==="string"?fill(t):null))},cat:"Pro Athlete",title:e.t,tone:"friend",text:fill(e.x),choices:evOpts(e.c)})}
const ATH_RIVALS=["Dez Calloway","Tori Vance","Marek Sobol","Jalen Pierce","Ana Ferreira","Kofi Adjei","Bram Holt","Niko Sato"];
const athEvOdds=o=>o[2]>=100?100:Math.round(Math.max(5,Math.min(95,o[2]+(({charm:C().st.charm,smarts:C().st.smarts,health:C().st.health,karma:C().karma,fit:C().fit})[o[1]]-55)*.6)));
function athApply(a,fx){const c=C(),rows=[],sign=v=>(v<0?"−":"+")+Math.abs(v),names={form:"Form",fans:"Fans",trust:"Coach's trust",ovr:"Rating"};
 for(const[k,v]of Object.entries(fx)){if(k in names){a[k]=k==="form"?Math.max(-20,Math.min(20,a[k]+v)):clamp(a[k]+v);rows.push([names[k],sign(v)])}
  else if(k==="money"){const n=px(v*1000);if(n>0)athEarn(n);else c.money+=n;rows.push(["Money",(n<0?"−":"+")+money(Math.abs(n))])}
  else if(k==="hurt"){a.hurt=Math.max(a.hurt,v);add("health",-12);rows.push(["Injury",v>1?"Serious":"Minor"])}
  else if(k==="dirty")a.dirty+=v;
  else if(k==="ban"){rows.push(["League","Banned"]);athRetire(true)}
  else if(k==="close"){const q=partner()||c.people.find(p=>p.alive!==false&&["mother","father","sibling"].includes(p.rel));if(q)q.close=clamp(q.close+v)}
  else if(k==="fame")publicFameChange(v);
  else add(k,v)}
 return rows}
function athResolve(q,i){const c=C(),a=c.ath,x=q.ctx;if(!a)return;const done=(title,body,tone,rows,meters)=>{write(body);S.verdict={kicker:"Pro Athlete",title,tone:tone||"",rows,meters:meters||[["Fans",a.fans]]}};
 if(x.id==="ev"){const e=ATH_EV.find(k=>k.id===x.ev),o=e?.c[i];if(!o)return;const ok=ch(athEvOdds(o)/100),rows=athApply(a,ok?o[3]:o[5]);return done(ok?"It worked":"It went wrong",x.o?.[i]?.[ok?0:1]||(ok?o[4]:o[6]),ok?"yes":"no",rows)}
 if(x.id==="contract"){const o=x.offers[i];if(!o){athRetire();return done("Retired","You walked away on your own terms.")}athJoin(a,o);return done("Signed",`You're with the ${o.team} for ${o.yrs} ${o.yrs===1?"year":"years"} at ${money(o.sal)} a year.`,"yes")}
 if(x.id==="final"){const p=a.ovr+a.form,odds=[.3+(p-75)/70,.5+(c.st.smarts-60)/200,.45+(a.trust-50)/200][i],win=ch(Math.max(.1,Math.min(.9,odds)));
  if(win){a.titles++;a.fans=clamp(a.fans+(i===0?22:12));publicFameChange(i===0?9:5);add("mood",22);return done("Champions!",["You took it yourself and it went in. They'll show that clip forever.","A perfect pass, and your teammate did the rest. Champions.","The play worked exactly as drawn. Champions."][i],"yes")}
  a.fans=clamp(a.fans-(i===0?10:3));add("mood",-14);return done("So close",["You took it yourself and missed. It was very quiet.","Your teammate fumbled your perfect pass.","They read the play and stopped it cold."][i],"no")}
 if(x.id==="injury"){if(i===0){a.form-=2;add("stress",6);return done("The long road","A year of rehab, one stretch at a time.")}
  if(i===1){if(ch(.45)){a.hurt=1;return done("Back early","Against advice, you're playing again.","yes")}a.ovr=clamp(a.ovr-ri(6,12));a.hurt=2;add("health",-8);return done("Too soon","It went again, and it'll never be quite the same.","no")}
  const cost=px(120000);c.money-=cost;if(ch(.6)){a.hurt=1;return done("It took","The surgery worked. You're months ahead of schedule.","yes",[["Cost",money(cost)]])}a.ovr=clamp(a.ovr-ri(2,6));return done("No luck","The surgery did nothing you couldn't have done with ice.","no",[["Cost",money(cost)]])}
 if(x.id==="deal"){if(i===2)return done("Passed","You kept your face to yourself.");if(i===1){if(ch(.3+c.st.charm/300+(a.agent?.15:0))){a.deals.push({name:x.name,pay:Math.round(x.pay*1.4),left:3});return done("They blinked","Signed for "+money(Math.round(x.pay*1.4))+" a year.","yes")}return done("They walked","The offer is gone.","no")}a.deals.push({name:x.name,pay:x.pay,left:3});return done("Signed","Your face is on a billboard now.","yes")}
 if(x.id==="old"){if(i===1){athRetire();add("mood",6);return done("Retired on top","You left while they still wanted more.","yes")}a.trust=clamp(a.trust+2);return done("One more year","You iced everything and went back to work.")}
 if(x.id==="hof"){if(i===0){add("mood",10);publicFameChange(3)}else if(i===1){add("karma",6)}else{publicFameChange(5);add("karma",-6)}return done("Hall of Famer",["There wasn't a dry eye in the hall.","Your old coach needed a moment.","Somewhere a former rival turned off the TV."][i],"yes")}}
function athArrest(prison){const a=C().ath;if(!a||a.stage!=="pro")return;a.fans=clamp(a.fans-(prison?30:12));a.trust=clamp(a.trust-20);a.deals=[];if(prison)athRetire()}
function athFacts(){const a=C().ath;if(!a)return[];const s=ATH.sport[a.sport];return[["Sport",s.name+", "+a.pos],["Seasons",a.years],...(s.ind?[["Wins",a.wins],["Majors",a.majors]]:[["Championships",a.titles],["MVP awards",a.mvps],["All-Star picks",a.allstar]]),["Sports earnings",money(a.earned)],...(a.hof?[["Hall of Fame","Inducted"]]:[])]}
// ---- Screens ----
const athRow=(x,title,sub,art,o={})=>li({a:"ath",x,title,sub,icon:"star",art,...o});
function athleteScreen(){const c=C();if(c.prison)return{title:"Pro Athlete",html:card(null,"Not from prison.")};const a=c.ath;let h="";
 if(athActive()){const s=athInfo();h+=card(athTitle(),statRow("Rating",a.ovr)+statRow("Fans",a.fans)+(s.ind?il("World ranking",a.rank)+il("Wins",a.wins)+il("Majors",a.majors):statRow("Coach's trust",a.trust)+il("Salary",money(a.salary)+"/yr")+il("Contract",a.left+(a.left===1?" year":" years"))+il("Championships",a.titles))+(a.hurt?il("Injury",a.hurt>1?"Serious":"Minor"):"")+a.deals.map(d=>il(esc(d.name),money(d.pay)+"/yr")).join(""));
  const T=yrCount("athTrain");h+=sec("Train")+ATH.train.map((t,i)=>athRow("train|"+t[0],t[1],T>=3?"Done for this year":t[2],["hobby_sports","amen_gym","memoir_book","head_down"][i],{off:T>=3})).join("");
  h+=sec("Career")+(s.ind?athRow("coach",a.coach?"Let Your Coach Go":"Hire a Coach",money(athCoachPay(a))+"/yr","club_debate"):athRow("coach","Talk to Your Coach",yrCount("athTalk")?"Done this year":"Ask for a bigger role","club_debate",{off:!!yrCount("athTalk")})+athRow("trade","Ask for a Trade",yrCount("athTrade")?"Asked this year":"A change of scenery","contract",{off:!!yrCount("athTrade")}))
   +athRow("agent",a.agent?"Drop Your Agent":"Sign an Agent",a.agent?"Takes 4% of your pay":"Better offers, more sponsors","job_executive")+athRow("clinic","Run a Youth Camp",yrCount("athCamp")?"Done this year":"Give something back","heart_pink",{off:!!yrCount("athCamp")})+athRow("retire","Retire","Hang it up","party_popper")}
 else{if(a){h+=card("Retired",athFacts().map(([k,v])=>il(k,v)).join(""));if(!a.banned)h+=sec("Life after sports")+athRow("tv","Broadcast Games",athBoothWhy()||(yrCount("athTV")?"Done this year":"Talk for money"),"microphone",{off:!!athBoothWhy()||!!yrCount("athTV")})+athRow("coach_kids","Coach a Season",c.age>=65?"Retired from coaching":yrCount("athCoach")?"Done this year":"Teach what you know","club_debate",{off:c.age>=65||!!yrCount("athCoach")})+athRow("clinic","Run a Youth Camp",yrCount("athCamp")?"Done this year":"Give something back","heart_pink",{off:!!yrCount("athCamp")})}
  h+=sec(a?"Make a comeback":"Turn pro")+Object.entries(ATH.sport).map(([k,s])=>{const why=athWhyNot(k);return athRow("try|"+k,s.name,why||(s.ind?"Your scouting grade: "+athScout(k):"Draft · grade "+athScout(k)),s.art,{off:!!why})}).join("")}
 if(a?.log.length)h+=card("Seasons",a.log.slice(0,8).map(l=>il("Age "+l.age,esc(l.line))).join(""));
 return{title:"Pro Athlete",html:h}}
