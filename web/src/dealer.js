// ===== Dealer: its own special career, for adults. A black market of made-up goods: buy low, sell high, hold your turf, and know that it ends badly for most. =====
const DLR={
 // [name, usual price a pack, how far it swings, heat per pack moved, rank needed]
 goods:[["Giggle Gummies",60,.45,.04,0],["Night Owls",240,.55,.09,1],["Blue Static",900,.6,.2,2],["Gold Dust",4200,.7,.5,3]],
 // [name, police presence, price lean]
 area:[["Southside",.8,.88],["The Docks",1.2,.95],["College Row",.9,1.14],["Downtown",1.5,1.3]],
 // [name, cash moved needed to reach it, packs you can hold, what suppliers will front]
 rank:[["Corner kid",0,60],["Runner",25000,200],["Supplier",200000,600],["Distributor",1500000,1800],["Kingpin",30000000,6000]],
 crew:{look:["Lookout",9000,"Raids are spotted sooner"],run:["Runners",45000,"Two more trades a year and more room"],law:["A lawyer on call",60000,"Shorter trouble when it comes"]}
};
// ---- Trouble and temptation. c: [button, stat (null certain), base chance, ok effects, ok text, bad effects, bad text] ----
const DLR_EV=[
 {id:"rival",t:"Turf",x:"{rival}'s people are selling on your block.",c:[["Talk it out","charm",50,{heat:-5,respect:6},"You drew a line on a napkin and both kept it.",{money:-.15,respect:-10},"They took the block and your cash box."],["Make a show of force","fit",45,{respect:16,heat:14,karma:-8},"They left. Everyone heard.",{health:-28,heat:14,respect:-6},"You woke up in an emergency room."],["Give up the block",null,100,{respect:-14},"Smaller, and still breathing."]]},
 {id:"friend",t:"A friend asks",x:"An old friend wants to work for you. They are not careful people.",c:[["Say no",null,100,{karma:4,mood:-3},"They stopped calling."],["Take them on","smarts",40,{respect:6,money:.08},"They surprised everyone.",{heat:28,money:-.1},"They bragged to the wrong person."],["Lend them money instead",null,100,{money:-.06,karma:5},"You won't see it again. That's fine."]]},
 {id:"kid",t:"Somebody's kid",x:"A customer's mother is waiting by your car. Her son is in the hospital.",c:[["Listen, and stop selling to him","karma",60,{karma:8,respect:-3},"She didn't thank you. You didn't expect it.",{karma:2,heat:15},"She went to the police anyway."],["Pay the hospital bill",null,100,{karma:6,money:-.12,mood:-6},"It doesn't fix what's wrong."],["Drive away",null,100,{karma:-18,mood:-8,heat:10},"Her face stayed with you."]]},
 {id:"cop",t:"An officer with a price",x:"A detective offers to look elsewhere, for a monthly envelope.",c:[["Pay",null,100,{heat:-40,money:-.2,karma:-5},"Your block got very quiet."],["Refuse politely","charm",55,{},"They shrugged and left.",{heat:22},"Refusing was noted."],["Record the offer","smarts",40,{heat:-25,respect:12},"Now you own a detective.",{heat:45},"They found the phone."]]},
 {id:"short",t:"Light",x:"A supplier's shipment is a third short and they swear it isn't.",c:[["Eat the loss",null,100,{money:-.1,respect:-3},"Business is business."],["Demand it back","charm",45,{money:.06,respect:9},"They found the rest, suddenly.",{money:-.15,respect:-6},"They cut you off for a season."],["Find a new supplier","smarts",60,{respect:4},"Better prices, fewer surprises.",{money:-.12,heat:12},"The new one was a friend of the police."]]},
 {id:"out",t:"A way out",x:"An uncle offers you a real job at his garage. The pay is small and the hours are honest.",c:[["Take it and walk away",null,100,{leave:1,karma:14,mood:8},"Grease under your nails and nobody at your door."],["Not yet",null,100,{mood:-2},"He said the offer stands, but not forever."],["Offer him a cut","charm",25,{money:.1,karma:-8},"He took it. You're both surprised.",{mood:-10,karma:-5},"He didn't speak to you again."]]},
 {id:"bad_batch",t:"A bad batch",x:"Word is that something from your last shipment put two people in hospital.",c:[["Pull it all and eat the loss",null,100,{money:-0.15,karma:6,respect:-2},"Expensive. Nobody else got hurt."],["Find out who cut it","smarts",45,{respect:10,karma:3},"You found the leak and closed it.",{heat:20,respect:-6},"You asked too many questions."],["Sell it anyway","karma",25,{money:0.08,karma:-14},"Nothing more happened, this time.",{heat:35,karma:-20,mood:-10},"It happened again, and they have your name."]]},
 {id:"car",t:"Lights behind you",x:"A patrol car has been behind you for six blocks, and the bag is on the back seat.",c:[["Drive like a tax accountant","smarts",55,{},"It turned off at the bakery.",{heat:25,money:-0.1},"They found a reason."],["Ditch the bag",null,100,{money:-0.12,heat:-10},"Somebody's lucky morning."],["Talk your way through","charm",40,{respect:6},"You left with directions.",{heat:35},"They asked you to step out."]]},
 {id:"home",t:"Questions at home",x:"Someone who loves you found a roll of cash in your coat and wants to know why.",c:[["Tell the truth","charm",40,{karma:5,mood:4},"They cried, then they stayed.",{mood:-12},"They cried, then they left the room."],["Invent a night job","smarts",55,{},"You are now, officially, a baker.",{mood:-8,karma:-5},"Bakers don't carry that much."],["Promise to stop soon",null,100,{mood:-4,respect:-3},"They are counting the days."]]},
 {id:"poach",t:"A better price",x:"A new supplier from out of town offers stock far below what you pay.",c:[["Switch","smarts",45,{money:0.15,respect:6},"The price was real.",{money:-0.2,heat:18},"He was wearing a wire for somebody."],["Stay loyal",null,100,{respect:5},"Your man heard, and remembered."],["Play one against the other","charm",45,{money:0.08,respect:8},"Both came down.",{respect:-12,health:-10},"They talk to each other."]]},
 {id:"school",t:"Too close",x:"Your newest regular buyer turns out to hang around a school gate.",c:[["Cut him off",null,100,{karma:8,money:-0.06},"You lost a customer and slept better."],["Warn him off hard","fit",50,{karma:5,respect:8},"He found another city.",{health:-16,heat:12},"He brought friends."],["Look away",null,100,{karma:-20,heat:14,mood:-8},"You know what you did."]]}];
const dlrD=()=>C().dlr;
const dlrActive=()=>!!C().dlr&&!C().dlr.quit;
const dlrRank=d=>DLR.rank.reduce((r,x,i)=>d.moved>=px(x[1])?i:r,0);
const dlrRoom=d=>Math.round(DLR.rank[dlrRank(d)][2]*(d.crew.run?1.4:1));
const dlrHeld=d=>d.stash.reduce((s,n)=>s+n,0);
const dlrMoves=()=>8+(C().dlr.crew.run?2:0)-(C().job?3:0);
function dlrStop(){const c=C();return c.age<18?"Not for anyone under 18.":c.prison?"Not from inside.":""}
function dlrPrices(){const d=dlrD();d.prices=DLR.area.map(a=>DLR.goods.map(g=>{const spike=ch(.08)?ch(.5)?2.1:.45:1;return Math.max(1,Math.round(px(g[1])*a[2]*(1+(rnd()*2-1)*g[2])*spike))}))}
function dlrNew(){const c=C(),d=c.dlr={area:0,heat:0,respect:5,moved:0,profit:0,stash:[0,0,0,0],crew:{},busts:0,quit:false,since:c.age,lastEv:"",prices:null,at:c.age};dlrPrices();return d}
const dlrEarn=n=>{n=Math.round(n);if(!n)return;const c=C();c.money+=n;if(n>0){c.dlrPay=(c.dlrPay||0)+n;if(c.dlr){c.dlr.profit+=n}}};
const dlrRisk=(i,qty)=>{const d=dlrD(),g=DLR.goods[i];return Math.max(.01,Math.min(.45,(.012+d.heat*.0022+Math.min(.12,qty*g[3]*.004))*DLR.area[d.area][1]*(d.crew.look?.6:1)*(1+i*.12)))};
/** The police close in: the stash is gone and a case opens. */
function dlrBust(){const c=C(),d=dlrD(),worth=d.stash.reduce((s,n,i)=>s+n*px(DLR.goods[i][1]),0),big=worth>=px(60000);d.stash=[0,0,0,0];d.busts++;d.heat=clamp(d.heat-30);d.respect=clamp(d.respect-8);
 c.record++;add("mood",-10);add("stress",14);const cash=Math.min(c.money,Math.round(Math.min(worth*.5,c.money*.3)));c.money-=cash;const crime=big?"drug trafficking":"drug dealing",yrs=big?d.crew.law?[3,10]:[5,18]:d.crew.law?[0,2]:[1,5];startTrial(crime,yrs,`Police raided you on ${DLR.area[d.area][0]} and took everything you were holding. You were arrested for ${crime}.`)}
// ---- Actions ----
const dlrAsk=(title,desc,rows,buttons,x)=>R("",false,null,{ask:Object.assign({a:"dlr",title,cat:"Dealer",icon:"star",art:"head_down",desc,rows,buttons},x||{})});
const dlrDone=(title,msg,tone="yes",x)=>R(msg,true,x&&(x.rows||x.meters)?{kicker:"Dealer",title,body:msg,tone,art:null,icon:"star",rows:x.rows,meters:x.meters}:null,{title,tone,...x});
const dlrNo=msg=>R(msg,false,{kicker:"Dealer",title:"Not right now",body:msg,tone:"no",art:null,icon:"star"});
function dlrAction(cmd,v){v=v||{};return act(0,()=>{
 const c=C(),[op,arg]=String(cmd).split("|"),stop=dlrStop();if(stop)return dlrNo(stop);let d=c.dlr;
 if(op==="start"){if(dlrActive())return dlrNo("You're already in it.");return dlrAsk("Cross the Line","Fast money, real prison time and people who get hurt. Most who start don't end well.",[["A first batch costs",money(px(400))]],[["Start dealing","begin"],["Walk away","cancel"]])}
 if(op==="begin"){if(dlrActive())return dlrNo("You're already in it.");if(c.money<px(400))return dlrNo("You need "+money(px(400))+" for a first batch.");if(d){d.quit=false;d.respect=clamp(d.respect-10);dlrPrices()}else d=dlrNew();add("karma",-8);return dlrDone("In the game","A man with a gym bag gave you a price list and no receipt.","")}
 if(!dlrActive())return dlrNo("You're not dealing.");
 const i=+arg,g=DLR.goods[i],price=g&&d.prices[d.area][i];
 if(op==="good"){if(!g)return dlrNo("No such thing.");if(dlrRank(d)<g[4])return dlrNo("Nobody will supply you that yet.");const room=dlrRoom(d)-dlrHeld(d),can=Math.min(room,Math.floor(c.money/price));
  return dlrAsk(g[0],"Today's price on "+DLR.area[d.area][0]+".",[["A pack",money(price)],["Usually about",money(px(g[1]))],["You hold",d.stash[i]+" packs"],["Room for",Math.max(0,room)+" more"],["Trades left",Math.max(0,dlrMoves()-yrCount("dlrMove"))]],[...(can>0?[["Buy "+can+" ("+money(can*price)+")","buy|"+i]]:[]),...(can>=4?[["Buy "+Math.floor(can/4),"buy4|"+i]]:[]),...(d.stash[i]?[["Sell all "+d.stash[i]+" ("+money(d.stash[i]*price)+")","sell|"+i]]:[]),["Back","cancel"]],{note:""})}
 if(["buy","buy4","sell"].includes(op)){if(!g||dlrRank(d)<g[4])return dlrNo("You can't move that.");if(yrCount("dlrMove")>=dlrMoves())return dlrNo("Too much movement for one year. Somebody would notice.");
  const can=Math.min(dlrRoom(d)-dlrHeld(d),Math.floor(c.money/price)),qty=op==="sell"?d.stash[i]:op==="buy"?can:Math.floor(can/4);if(qty<=0)return dlrNo(op==="sell"?"You've none to sell.":"You can't buy any.");yrBump("dlrMove");add("stress",2);
  if(ch(dlrRisk(i,qty))){if(op!=="sell"){c.money-=qty*price;d.stash[i]+=qty}dlrBust();return dlrDone("Raid","Lights, shouting and your face on a car hood.","no")}
  d.heat=clamp(d.heat+Math.max(1,Math.round(qty*g[3]*(op==="sell"?1:.5))));
  if(op==="sell"){const take=qty*price;d.stash[i]=0;d.moved+=take;dlrEarn(take);d.respect=clamp(d.respect+Math.min(4,Math.round(Math.log10(1+take/px(500)))));add("karma",-2);return dlrDone("Sold","You moved "+qty+" packs of "+g[0]+".","yes",{rows:[["Cash",money(take)]],meters:[["Heat",d.heat]]})}
  c.money-=qty*price;d.stash[i]+=qty;return dlrDone("Stocked up","You're holding "+d.stash[i]+" packs of "+g[0]+".","",{rows:[["Paid",money(qty*price)]],meters:[["Heat",d.heat]]})}
 if(op==="area"){const a=DLR.area[i];if(!a||i===d.area)return dlrNo("You're already there.");d.area=i;return dlrDone(a[0],"New faces, new prices.","")}
 if(op==="hire"||op==="hireDo"){const k=DLR.crew[arg];if(!k||d.crew[arg])return dlrNo("Already done.");if(op==="hire")return dlrAsk(k[0],k[2]+".",[["Costs",money(px(k[1]))]],[["Hire","hireDo|"+arg],["Not now","cancel"]]);const cost=px(k[1]);if(c.money<cost)return dlrNo("It costs "+money(cost)+".");c.money-=cost;d.crew[arg]=true;return dlrDone("Hired",k[0]+". "+k[2]+".")}
 if(op==="low"){if(yrCount("dlrLow"))return dlrNo("You've laid low already.");yrBump("dlrLow");d.heat=clamp(d.heat-40);return dlrDone("Laying low","You ate at home and answered nothing.","",{meters:[["Heat",d.heat]]})}
 if(op==="quit")return dlrAsk("Get Out","Flush what you hold and lose the phone.",[["Stash you'd lose",dlrHeld(d)+" packs"]],[["Get out","quitDo"],["Stay","cancel"]]);
 if(op==="quitDo"){dlrLeave();add("karma",8);return dlrDone("Out","You threw the phone off a bridge and slept for a day.","yes")}
 return dlrNo("Nothing to do.")})}
function dlrLeave(){const d=C().dlr;if(!d)return;d.quit=true;d.stash=[0,0,0,0];d.heat=clamp(d.heat-30)}
// ---- The year ----
function dlrYear(){const c=C(),d=c.dlr;if(!d)return;if(d.quit){d.heat=clamp(d.heat-20);return}if(c.prison){d.stash=[0,0,0,0];d.heat=0;d.crew={};return}
 // The longer you stand there, the more people know your name.
 if(d.heat>=55&&ch((d.heat-45)/180*(d.crew.look?.6:1))){const held=dlrHeld(d);dlrBust();tell("work",held?"A dawn raid took your stash.":"A dawn raid found you with nothing but your name on a list.",{k:"Dealer",ic:"star",h:"Raided",p:75,tone:"no"});return}
 d.heat=clamp(d.heat-18);d.respect=clamp(d.respect-2);dlrPrices();
 if(d.moved>0&&ch(.6)){const e=freshEv(d,DLR_EV.filter(e=>true));dlrQueue(e)}
 else if(ch(.02*(dlrRank(d)+1))){add("health",-ri(10,30));tell("work","Someone who wanted your corner put you in hospital.",{k:"Dealer",ic:"star",h:"Attacked",p:70,tone:"no"})}}
/** What a bad moment takes: a share of the business, never more than you have. */
const dlrLoss=v=>Math.round(Math.min(C().money,Math.max(px(200),Math.min(C().money,Math.max(px(2000),C().dlr.moved*.1))*-v*4)));
function dlrQueue(e){const PICK1=pick(["Big Saffron","Knuckles Ferrante","The Twins","Old Marek"]),fill=t=>t.replace(/\{rival\}/g,PICK1);queueP({kind:"dlrp",ctx:{id:"ev",ev:e.id,o:e.c.map(x=>[x[4],x[6]].map(t=>typeof t==="string"?fill(t):null))},cat:"Dealer",title:e.t,tone:"friend",text:fill(e.x),choices:evOpts(e.c,v=>dlrLoss(v),true)})}
const dlrEvOdds=o=>o[2]>=100?100:Math.round(Math.max(5,Math.min(95,o[2]+((o[1]==="karma"?C().karma:o[1]==="fit"?C().fit:C().st[o[1]])-55)*.6+(dlrD().respect-30)*.15)));
function dlrResolve(q,i){const c=C(),d=c.dlr,x=q.ctx;if(!d)return;const e=DLR_EV.find(k=>k.id===x.ev),o=e?.c[i];if(!o)return;const ok=ch(dlrEvOdds(o)/100),fx=ok?o[3]:o[5],rows=[],sign=v=>(v<0?"−":"+")+Math.abs(v);
 for(const[k,v]of Object.entries(fx)){if(k==="respect"){d.respect=clamp(d.respect+v);rows.push(["Respect",sign(v)])}else if(k==="heat"){d.heat=clamp(d.heat+v);rows.push(["Heat",sign(v)])}else if(k==="money"){const n=v<0?-dlrLoss(v):Math.round(Math.max(px(200),Math.min(c.money,d.moved*.1)*v*4));if(!n)continue;if(n>0)dlrEarn(n);else c.money+=n;rows.push(["Money",(n<0?"−":"+")+money(Math.abs(n))])}else if(k==="leave"){dlrLeave();rows.push(["The life","Left"])}else add(k,v)}
 const body=x.o?.[i]?.[ok?0:1]||(ok?o[4]:o[6]);write(body);S.verdict={kicker:"Dealer",title:ok?"It worked":"It went wrong",tone:ok?"yes":"no",rows,meters:[["Respect",d.respect]]}}
function dlrArrest(prison){const d=C().dlr;if(!d)return;d.heat=clamp(d.heat+8);if(prison){d.stash=[0,0,0,0];d.crew={};d.respect=clamp(d.respect-10)}}
function dlrFacts(){const d=C().dlr;if(!d||!d.moved)return[];return[["Rank on the street",DLR.rank[dlrRank(d)][0]],["Money moved",money(d.moved)],["Raids",d.busts]]}
// ---- Screens ----
const dlrRow=(x,title,sub,art,o={})=>li({a:"dlr",x,title,sub,icon:"star",art,...o});
function dealerScreen(){const c=C(),stop=dlrStop();if(stop)return{title:"Dealer",html:card(null,esc(stop))};const d=c.dlr;
 if(!dlrActive())return{title:"Dealer",html:(d?card("The old life",dlrFacts().map(([k,v])=>il(k,v)).join("")):card(null,"A black market with its own prices, rivals and police. It pays until the day it doesn't."))+dlrRow("start",d?"Go Back In":"Start Dealing","Fast money, real prison time","head_down")};
 const rank=dlrRank(d),next=DLR.rank[rank+1];let h=card(DLR.rank[rank][0],statRow("Heat",d.heat)+statRow("Respect",d.respect)+il("Where",DLR.area[d.area][0])+il("Holding",dlrHeld(d)+" of "+dlrRoom(d)+" packs")+il("Money moved",money(d.moved))+(next?il("Next: "+next[0],money(px(next[1]))):"")+il("Trades left",Math.max(0,dlrMoves()-yrCount("dlrMove"))));
 h+=sec("Today's prices")+DLR.goods.map((g,i)=>{const locked=rank<g[4],p=d.prices[d.area][i],r=p/px(g[1]);return dlrRow("good|"+i,g[0],locked?"Needs rank: "+DLR.rank[g[4]][0]:money(p)+" a pack · "+(r<.75?"cheap":r>1.3?"dear":"usual")+(d.stash[i]?" · you hold "+d.stash[i]:""),["party_popper","fame_star","headset","award_trophy"][i],{off:locked})}).join("");
 h+=sec("Move")+DLR.area.map((a,i)=>i===d.area?"":dlrRow("area|"+i,a[0],a[1]>1.3?"Rich buyers, many police":a[1]>1?"Watched":a[2]>1.1?"Students pay well":"Quiet and cheap","contract")).join("")+sec("Your operation")+Object.entries(DLR.crew).map(([k,x])=>d.crew[k]?"":dlrRow("hire|"+k,x[0],money(px(x[1]))+" · "+x[2],"job_executive")).join("")+dlrRow("low","Lay Low",yrCount("dlrLow")?"Done this year":"Let the heat fade","acting_mask",{off:!!yrCount("dlrLow")})+dlrRow("quit","Get Out","Leave the life","head_down");
 return{title:"Dealer",html:h}}
