// ---------- Save ----------
const SAVE_KEY="truelife.save.v2",OLD_KEY="truelife.save.v1";
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S))}catch(e){}}
function load(){try{const s=JSON.parse(localStorage.getItem(SAVE_KEY));if(s&&s.c&&s.v===2){S=s;S.c.why=S.c.why||factors();return s}}catch(e){}
 try{const s=JSON.parse(localStorage.getItem(OLD_KEY));if(s&&s.c)return migrate(s)}catch(e){}return null}

// ---------- UI ----------
const $=id=>document.getElementById(id);
const ICONS={
 run:'<circle cx="14" cy="4.5" r="2"/><path d="M8 21l3-6 3 2v5M6 12l3-4 4 1 2 4 3 1M11 15l-1-4"/>',
 party:'<path d="M4 20l5-14 9 9z"/><path d="M14 4l1 2M19 9l2-1M17 5l2-2"/>',
 book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
 cross:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M12 10v7M8.5 13.5h7"/>',
 mask:'<path d="M4 6c5 2 11 2 16 0v6a8 8 0 0 1-16 0z"/><path d="M8 11h2M14 11h2M9 15c2 1.3 4 1.3 6 0"/>',
 doc:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7"/>',
 sun:'<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 7v2M5.6 10.6l1.4 1.4M18.4 10.6 17 12"/>',
 pencil:'<path d="M4 20l4-1 11-11-3-3L5 16z"/>',
 exit:'<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9"/>',
 x:'<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
 bolt:'<path d="M13 2 5 13h6l-1 9 8-11h-6z"/>',
 up:'<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
 cup:'<path d="M4 8h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a2 2 0 0 1 0 4h-2M7 3v2M11 3v2"/>',
 gift:'<rect x="3" y="8" width="18" height="5"/><path d="M5 13v8h14v-8M12 8v13M12 8c-2-4-6-4-6-1s6 1 6 1 6 2 6-1-4-3-6 1"/>',
 coin:'<circle cx="12" cy="12" r="9"/><path d="M15 9c-1-1-5-1.5-5 1s5 1.5 5 4-4 2-5 1M12 6v2M12 16v2"/>',
 ring:'<circle cx="12" cy="15" r="6"/><path d="M9 4h6l-3 5z"/>',
 baby:'<circle cx="12" cy="9" r="5"/><path d="M10 9h.01M14 9h.01M10.5 11.5c1 .7 2 .7 3 0M7 20c1-3 3-4 5-4s4 1 5 4"/>',
 heartx:'<path d="M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/><path d="M13 6l-2 5 3 1-2 5"/>',
 heart:'<path d="M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>',
 leaf:'<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19l7-7"/>',
 moon:'<path d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z"/>',
 chat:'<path d="M4 5h16v11H9l-5 4z"/>',
 star:'<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/>',
 music:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
 film:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4"/>',
 bag:'<path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
 plane:'<path d="M2 14l8-2 5-8h2l-2 8 5 1 2-2h1l-1 4 1 4h-1l-2-2-5 1 2 8h-2l-5-8-8-2z"/>',
 paw:'<circle cx="7" cy="10" r="1.8"/><circle cx="11" cy="6.5" r="1.8"/><circle cx="15.5" cy="7.5" r="1.8"/><circle cx="18" cy="12" r="1.8"/><path d="M8 18c0-3 2-5 4.5-5s4.5 2 4 4.5-3 2.5-4.5 2-3.5 1-4-1.5z"/>',
 dice:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01M12 12h.01"/>',
 car:'<path d="M3 16v-4l2-5h14l2 5v4zM3 16v3h3v-3M18 16v3h3v-3"/><circle cx="7.5" cy="13" r="1"/><circle cx="16.5" cy="13" r="1"/>',
 home:'<path d="M3 11l9-7 9 7v9H3z"/><path d="M10 20v-6h4v6"/>',
 mask2:'<path d="M3 9c3-2 15-2 18 0-1 5-4 7-6 7-1.5 0-2-1-3-1s-1.5 1-3 1c-2 0-5-2-6-7z"/><path d="M7 11h3M14 11h3"/>',
 lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 spark:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]||ICONS.spark}</svg>`;
const barColor=v=>v>=50?"var(--green)":v>=25?"var(--yellow)":"var(--coral)";
const barColorInv=v=>v<=40?"var(--green)":v<=65?"var(--yellow)":"var(--coral)";
const statRow=(l,v,o={})=>`<${o.a?`button data-a="${o.a}" data-x="${esc(o.x)}"`:"div"} class="sr${o.a?" tap":""}"><span>${esc(l)}</span><div class="bar"><i style="width:${v}%;background:${(o.inv?barColorInv:barColor)(v)}"></i></div><b>${v}</b></${o.a?"button":"div"}>`;
const avatar=(ini,size,color)=>`<div class="av" style="width:${size}px;height:${size}px;font-size:${Math.round(size*.38)}px;background:${color||"var(--coral)"}">${esc(ini)}</div>`;
const relColor={mother:"#6C8CFF",father:"#6C8CFF",sibling:"#4FB5C8",partner:"#FF6FA5",spouse:"#FF6FA5",child:"#FFC857",friend:"#58C98B",pet:"#B48CFF"};
const il=(l,v,col)=>`<div class="il"><span>${esc(l)}</span><b${col?` style="color:${col}"`:""}>${esc(v)}</b></div>`;
function row(o){return`<button class="row" data-a="${o.a}"${o.x!=null?` data-x="${esc(o.x)}"`:""}${o.off?" disabled":""}><span class="ic ${o.tint||""}">${svg(o.icon)}</span><span class="tx"><b>${esc(o.title)}</b>${o.sub?`<span>${esc(o.sub)}</span>`:""}</span>${o.tag?`<span class="tag">${esc(o.tag)}</span>`:""}</button>`}
const card=(title,inner)=>`<div class="card">${title?`<h4>${esc(title)}</h4>`:""}${inner}</div>`;
const energyTag=n=>n?`${MINUS}${n} energy`:null;
const chips=(items,a,on)=>`<div class="chips">${items.map(([v,l])=>`<button class="chip${on===v?" on":""}" data-a="${a}" data-x="${esc(v)}">${esc(l)}</button>`).join("")}</div>`;
const STAT_LABEL={health:"Health",mood:"Mood",smarts:"Smarts",charm:"Charm",energy:"Energy",fitness:"Fitness",stress:"Stress"};
const statVal=k=>k==="fitness"?C().fit:k==="stress"?C().stress:C().st[k];

let ui={tab:null,person:null,confirm:null,out:null,menu:null,cat:"body",why:null,setup:false,gender:null,lastLogLen:-1,busy:false,sample:undefined,draft:""};

function renderMain(){const c=C();
 $("hdr").innerHTML=`${avatar(initials(c.first,c.last),54)}<div class="hn"><b>${esc(c.first+" "+c.last)}</b><span>${esc(occupation())} · Age ${c.age}${c.fugitive?" · Wanted":""}</span></div><div class="bank"><b class="${c.money<0?"neg":""}">${moneyShort(c.money)}</b><span>Bank</span></div>`;
 const L=S.log.length+S.log.reduce((s,y)=>s+y.e.length,0);
 if(L!==ui.lastLogLen){
  $("log").innerHTML=S.log.map(y=>`<div class="yr"><h3>Age ${y.age}</h3>${y.e.map(e=>`<p class="en">${esc(e[0])}${e[1]?`<small>${esc(e[1])}</small>`:""}</p>`).join("")}</div>`).join("");
  ui.lastLogLen=L;requestAnimationFrame(()=>{$("log").scrollTop=$("log").scrollHeight})}
 $("stats").innerHTML=["health","mood","smarts","charm","fitness","energy"].map(k=>statRow(STAT_LABEL[k],statVal(k),{a:"whyopen",x:k})).join("");
 $("age").disabled=!c.alive||!!S.pending||ui.setup||ui.busy;
 const p=S.pending;$("choice").hidden=!p;
 if(p)$("chb").innerHTML=`<div class="ag">Age ${c.age}${p.kind==="trial"?" · Court":""}</div><p>${esc(p.text)}</p>${p.choices.map(o=>`<button class="opt" data-a="choose" data-x="${o.i}"${o.ok?"":" disabled"}>${esc(o.text)}<span>${o.ok?"›":""}</span></button>`).join("")}`;
 renderSheet();renderCover()}

function renderSheet(){const sh=$("sheet");if(!ui.tab){sh.hidden=true;return}sh.hidden=false;
 const names={me:"Me",work:C().prison?"Prison":"Work",people:"People",do:"Do"};
 let title=names[ui.tab];if(ui.tab==="people"&&ui.person){const p=person(ui.person);title=p?p.first:"People"}
 $("sht").textContent=title;
 const banner=ui.out?`<div class="banner ${ui.out.ok?"":"no"}"><i></i><span>${esc(ui.out.m)}</span></div>`:"";
 $("shb").innerHTML=banner+({me:meTab,work:workTab,people:ui.person?personView:peopleTab,do:doTab})[ui.tab]()}
function confirmBox(key,q,yes){return ui.confirm===key?`<div class="confirm"><b>${esc(q)}</b><div><button data-a="cancel">Cancel</button><button class="d" data-a="yes" data-x="${key}">${esc(yes)}</button></div></div>`:""}

// ----- Me -----
function whyList(k){const c=C(),w=c.why||factors(),F=w.F[k]||[],T=w.T[k];
 const now=statVal(k),inv=k==="stress";
 const dir=now<T-2?(inv?"rising":"rising"):now>T+2?"falling":"steady";
 return`<div class="why">${F.map(([l,v])=>`<div class="il"><span>${esc(l)}</span><b style="color:${v===0?"var(--mut)":(v>0)!==inv?"var(--green)":"var(--coral)"}">${k==="energy"||F[0][0]===l?v:signed(v)}</b></div>`).join("")}
 <div class="il" style="border-top:1px solid var(--div);padding-top:4px"><span>Heading toward</span><b>${T}</b></div>
 <div class="muted" style="font-size:13px">${k==="energy"?"Energy resets to this each birthday. It's what you can spend on activities.":`Now ${now}, ${dir}. Each year your ${STAT_LABEL[k].toLowerCase()} moves partway toward this number, so change the causes to change the stat.`}</div></div>`}
function meTab(){const c=C(),h=c.habits;
 const statsCard=card("Stats · tap for the why",["health","mood","smarts","charm","energy","fitness","stress"].map(k=>statRow(STAT_LABEL[k],statVal(k),{a:"why",x:k,inv:k==="stress"})+(ui.why===k?whyList(k):"")).join("")
  +statRow("Karma",c.karma));
 const life=card("Life",il("Occupation",occupation())+(c.job?il("Salary",money(c.job.salary)+"/yr"):"")+(c.retired&&c.pension?il("Pension",money(c.pension)+"/yr"):"")
   +il("Education",eduSummary())+il("Relationship",partner()?`${relLabel(partner())}: ${partner().first}`:"Single")+il("Home",homeInfo().name+(c.home.type!=="parents"&&c.home.type!=="homeless"?"":""))+il("City",c.city)
   +il("Family background",{poor:"Poor",middle:"Middle class",rich:"Wealthy"}[c.wealth])
   +(c.record?il("Criminal record",`${c.record} offense${c.record===1?"":"s"}`,"var(--coral)"):"")+(c.fugitive?il("Status","Fugitive","var(--coral)"):""));
 const f=c.finance;
 const assets=card("Money",il("Cash",money(c.money),c.money<0?"var(--coral)":"var(--green)")+(c.invest?il("Investments",money(c.invest)):"")
   +(homeInfo().kind==="own"?il(homeInfo().name,money(c.home.value))+(c.home.mortgage?il("Mortgage owed",MINUS+money(c.home.mortgage),"var(--coral)"):""):"")
   +(c.car?il(CARS[c.car.id].name,money(c.car.value)):"")+`<hr>`+il("Net worth",money(netWorth()),netWorth()<0?"var(--coral)":"var(--green)")
   +(f&&(f.inc.length||f.exp.length)?`<details><summary class="muted">Last year: ${signedMoney(f.gross-f.spent)}</summary><div class="why">${f.inc.map(([l,v])=>il(l,"+"+money(v),"var(--green)")).join("")}${f.exp.map(([l,v])=>il(l,MINUS+money(v),"var(--coral)")).join("")}${f.ret?il("Investment returns",signedMoney(f.ret)):""}</div></details>`:""));
 const lifestyle=c.age>=12?card("Lifestyle",il("Diet",DIETS[h.diet].name)+il("Exercise",EXERCISE[h.exercise].name)+il("Sleep",SLEEP[h.sleep].name)+il("Smoking",h.smoke?"Smoker":c.smokeYears?"Quit":"Never",h.smoke?"var(--coral)":null)+il("Drinking",DRINK[h.drink].name,h.drink==="heavy"?"var(--coral)":null)+`<button class="ghost" style="align-self:flex-start;padding-left:0" data-a="goLifestyle">Change lifestyle ›</button>`):"";
 const add=Object.entries(c.addict).filter(([,v])=>v>=15);
 const addict=add.length?card("Addictions",add.map(([k,v])=>statRow({nicotine:"Nicotine",alcohol:"Alcohol",gambling:"Gambling"}[k],v,{inv:true})).join("")+`<div class="muted" style="font-size:13px">High addiction makes quitting harder and can pull you back in.</div>`):"";
 const sk=Object.entries(c.skills).filter(([,v])=>v>0);
 const skills=sk.length?card("Skills",sk.map(([k,v])=>statRow(HOBBIES[k].name,v)).join("")):"";
 const health=card("Health",c.conds.length?c.conds.map(id=>{const k=CONDS[id];return`<div class="il"><b style="color:${k.h>=5?"var(--coral)":"var(--yellow)"}">${esc(k.name)}</b><span>${k.h?`${MINUS}${k.h*4} health target`:"mood"}</span></div>`}).join("")+`<div class="muted">A doctor can treat some conditions. Lifestyle changes help others.</div>`:`<div class="muted">No health conditions.</div>`);
 return card(null,`<div style="display:flex;gap:14px;align-items:center">${avatar(initials(c.first,c.last),64)}<div><div class="big">${esc(c.first+" "+c.last)}</div><div class="muted">${c.g==="male"?"Male":"Female"} · Age ${c.age}</div><div class="muted">Born in ${esc(c.born||c.city)}</div></div></div>`)
  +statsCard+life+assets+lifestyle+health+addict+skills
  +(confirmBox("restart","Abandon this life and start over?","Start over")||`<button class="ghost" data-a="ask" data-x="restart">Start a New Life</button>`)}

// ----- Do -----
const CATS=[["body","Body"],["mind","Mind"],["fun","Fun"],["life","Lifestyle"],["money","Money"],["crime","Crime"],["any","Anything"]];
function doTab(){const c=C();
 let h=card(null,statRow("Energy",c.st.energy)+`<div class="muted">Activities use energy. It refills when you age up.</div>`);
 if(c.prison){h+=card("Prison",il("Serving",c.prison.crime)+il("Years left",String(c.prison.left))+statRow("Behavior",c.prison.behave)+`<div class="muted" style="font-size:13px">Good behavior can earn parole after half your sentence.</div>`);
  h+=Object.entries(PRISON_ACTS).map(([k,P])=>row({a:"prison",x:k,icon:{yard:"run",library:"book",behave:"leaf",ged:"doc",fight:"bolt",escape:"exit"}[k],title:P.name,tag:energyTag(k==="behave"?0:10),tint:k==="fight"||k==="escape"?"y":""})).join("");
  return h+anythingCard()}
 h+=chips(CATS.filter(([k])=>k!=="any"||ui.sample!==null),"cat",ui.cat);
 const cat=ui.cat;
 if(["body","mind","fun"].includes(cat)){
  h+=ACTS.filter(A=>A.cat===cat&&(!A.show||A.show())).map(A=>{const young=c.age<A.min;
   let r=row({a:A.pick?"menu":"do",x:A.id,icon:A.icon,title:A.t(c.age),sub:young?`Age ${A.min}+`:A.s(c.age),tag:energyTag(A.e),off:young||!c.alive});
   if(ui.menu===A.id)r+=card(null,chips(A.pick,"dopick")+`<button class="ghost" style="align-self:flex-start;padding-left:0" data-a="cancel">Cancel</button>`);return r}).join("")}
 if(cat==="life")h+=lifestyleView();
 if(cat==="money")h+=moneyView();
 if(cat==="crime")h+=crimeView();
 if(cat==="any")h+=anythingCard();
 return h}
function lifestyleView(){const c=C(),h=c.habits;
 if(c.age<12)return card(null,`<div class="muted">Your parents decide what you eat and when you sleep. You'll get a say at 12.</div>`);
 let s=card("Diet",chips(Object.entries(DIETS).map(([k,d])=>[k,d.name]),"habit_diet",h.diet)+`<div class="muted" style="font-size:13px">Affects health, fitness, charm and disease risk. Healthy food costs more.</div>`)
  +card("Exercise",chips(Object.entries(EXERCISE).map(([k,d])=>[k,d.name]),"habit_exercise",h.exercise)+`<div class="muted" style="font-size:13px">Sets where your fitness heads. Fitness feeds health, energy and charm.</div>`)
  +card("Sleep",chips(Object.entries(SLEEP).map(([k,d])=>[k,d.name]),"habit_sleep",h.sleep)+`<div class="muted" style="font-size:13px">Less sleep gives you more energy to spend, but costs health and mood.</div>`);
 if(c.age>=13)s+=card("Smoking",`<div>${h.smoke?"You smoke.":"You don't smoke."}${c.addict.nicotine>=15?` Nicotine addiction: ${c.addict.nicotine}.`:""}</div>`+row({a:"habit_smoke",x:h.smoke?"no":"yes",icon:h.smoke?"leaf":"x",title:h.smoke?"Try to Quit":"Start Smoking",sub:h.smoke?"Harder the more addicted you are":"Cheap thrills, expensive later",tint:h.smoke?"":"y"}));
 if(c.age>=15)s+=card("Drinking",chips(Object.entries(DRINK).map(([k,d])=>[k,d.name]),"habit_drink",h.drink)+`<div class="muted" style="font-size:13px">Heavy drinking hurts health, smarts, work and relationships. Cutting back gets harder with addiction.</div>`);
 return s}
function moneyView(){const c=C(),hi=homeInfo();let s="";
 if(c.age<16)return card(null,`<div class="muted">You can manage money, cars and homes once you're older. For now, save your allowance.</div>`);
 // Housing
 let hh=il("You live in",hi.name)+(hi.kind==="rent"?il("Rent",money(hi.rent)+"/yr"):"")+(hi.kind==="own"?il("Value",money(c.home.value))+il("Mortgage",money(c.home.mortgage))+il("Equity",money(homeEquity()),"var(--green)"):"");
 if(c.age>=18){
  if(ui.menu==="rent")hh+=Object.entries(HOMES).filter(([,H])=>H.kind==="rent").map(([k,H])=>row({a:"rent",x:k,icon:"home",title:H.name,sub:`${money(H.rent)}/yr · ${money(Math.round(H.rent/6))} deposit`,off:c.home.type===k})).join("");
  else if(ui.menu==="buy")hh+=Object.entries(HOMES).filter(([,H])=>H.kind==="own").map(([k,H])=>card(H.name,`<div class="muted">About ${money(H.price)} · 20% down ${money(H.price*.2)} · ${money(H.price*.8*.0726)}/yr payments</div><div class="chips"><button class="chip" data-a="buy" data-x="${k}|m">Mortgage</button><button class="chip" data-a="buy" data-x="${k}|c">Pay cash</button></div>`)).join("");
  else hh+=`<div class="chips">${hi.kind!=="own"?`<button class="chip" data-a="menu" data-x="rent">Rent a place</button><button class="chip" data-a="menu" data-x="buy">Buy a home</button>`:""}${hi.kind==="own"?(confirmBox("sellhome","Sell your home?","Sell")||`<button class="chip" data-a="ask" data-x="sellhome">Sell home</button>`):""}${hi.kind==="rent"&&canGoHome()?`<button class="chip" data-a="movehome">Move back with family</button>`:""}</div>`;
  if(ui.menu==="rent"||ui.menu==="buy")hh+=`<button class="ghost" style="align-self:flex-start;padding-left:0" data-a="cancel">Cancel</button>`}
 s+=card("Home",hh);
 // Car
 let ch2=c.car?il("You drive",CARS[c.car.id].name)+il("Value",money(c.car.value)):`<div class="muted">${c.license?"You have a license but no car.":"No license yet."}</div>`;
 if(!c.license)ch2+=row({a:"do",x:"license",icon:"car",title:"Take the Driving Test",sub:c.age>=18?"$50":"Free with driver's ed",tag:energyTag(10)});
 else if(ui.menu==="car")ch2+=Object.entries(CARS).map(([k,K])=>row({a:"car",x:k,icon:"car",title:K.name,sub:money(K.price)+(c.car?" (trade-in "+money(c.car.value)+")":""),off:c.car&&c.car.id===k})).join("")+`<button class="ghost" style="align-self:flex-start;padding-left:0" data-a="cancel">Cancel</button>`;
 else ch2+=`<div class="chips"><button class="chip" data-a="menu" data-x="car">${c.car?"Trade up":"Buy a car"}</button>${c.car?`<button class="chip" data-a="sellcar">Sell car</button>`:""}</div>`;
 s+=card("Car",ch2);
 if(c.age>=18){
  s+=card("Investing",il("Invested",money(c.invest))+`<div class="muted" style="font-size:13px">An index fund averages about 7% a year, but some years it drops.</div><div class="chips">${[["1000","$1K"],["10000","$10K"],["100000","$100K"],["all","All but $2K"]].map(([v,l])=>`<button class="chip" data-a="invest" data-x="${v}">${l}</button>`).join("")}${c.invest>0?`<button class="chip" data-a="withdraw">Cash out</button>`:""}</div>`);
  s+=card("Move to a new city",ui.menu==="city"?chips(CITIES.filter(x=>x!==c.city).map(x=>[x,x]),"city")+`<button class="ghost" style="align-self:flex-start;padding-left:0" data-a="cancel">Cancel</button>`:`<div class="muted">About $3,000. Friends back home will drift.</div><div class="chips"><button class="chip" data-a="menu" data-x="city">Pick a city</button></div>`)}
 return s}
function crimeView(){const c=C();let s="";
 if(c.fugitive)s+=row({a:"surrender",icon:"lock",title:"Turn Yourself In",sub:"Stop running. You'll serve a shorter sentence.",tint:"y"});
 s+=card(null,`<div class="muted">Crime pays until it doesn't. Smarts help you avoid getting caught; a record makes the police look harder. Getting caught can mean fines, a trial and prison.</div>`);
 s+=CRIMES.map(K=>{const young=c.age<K.minAge;return row({a:"crime",x:K.id,icon:"mask2",title:K.name,sub:young?`Age ${K.minAge}+`:`Take ${money(K.take[0])}–${money(K.take[1])}`+(K.years[1]?` · up to ${K.years[1]} yrs`:" · fines"),tag:energyTag(K.years[1]>=4?20:10),tint:"y",off:young})}).join("");
 return s}
function anythingCard(){if(ui.sample===null)return"";const c=C();
 if(ui.sample===undefined)return card("Try anything",`<div class="muted">Connecting to the storyteller…</div>`);
 return card("Try anything",`<div class="muted" style="font-size:14px">Type anything you want to do. Claude decides what realistically happens to you, and the game applies it. Costs 10 energy.</div>
 <textarea id="anyin" maxlength="200" rows="2" placeholder="${c.age<6?"Try to climb the bookshelf":c.age<18?"Sneak out to a concert in another city":"Open a food truck selling tacos"}"${ui.busy?" disabled":""}>${esc(ui.draft)}</textarea>
 <button class="prim" data-a="anything"${ui.busy||c.st.energy<10||!c.alive?" disabled":""}>${ui.busy?"Living it out…":c.st.energy<10?"Too tired this year":"Do it"}</button>`)}

// ----- Work -----
function workTab(){const c=C(),e=c.ed;let h="";
 if(c.prison){const p=c.prison;return card("Prison",`<div class="big">Inmate</div>`+il("Crime",p.crime)+il("Sentence",`${p.total} years`)+il("Served",`${p.served} years`)+il("Left",`${p.left} years`)+statRow("Behavior",p.behave)+`<div class="muted">Prison activities are on the Do tab.</div>`)}
 if(c.age<5)h+=card(null,`<div class="muted">You're too young for school or work. Enjoy naptime.</div>`);
 if(inSchool()||inCollege()){
  h+=card("School",`<div class="big">${e.stage==="college"?`College · Year ${e.year+1} of 4`:STAGE[e.stage]}</div>${e.stage==="college"&&e.major?`<div class="muted">Major: ${esc(e.major)}</div>`:""}${statRow("Grades",e.grades)}`)
   +row({a:"studyHard",icon:"pencil",title:"Study Hard",sub:"Raise your grades. Adds some stress.",tag:energyTag(15)})
   +row({a:"skip",icon:"exit",title:"Skip Class",sub:"Fun now, worse grades later",tint:"y"});
  if(e.stage==="college"||c.age>=16)h+=confirmBox("dropout","Drop out of school?","Drop out")||row({a:"ask",x:"dropout",icon:"x",title:"Drop Out",sub:e.stage==="college"?"Leave college without a degree":"Leave high school without a diploma",tint:"m"})}
 if(canEnroll())h+=card("College",`<div class="muted">Four years, $9,000 a year. ${c.wealth==="rich"?"Your parents can cover it if you're on good terms.":c.wealth==="middle"?"Your parents can cover half if you're on good terms.":"You'll likely pay yourself, and may go into debt."} Pick a major:</div><div class="chips">${MAJORS.map(m=>`<button class="chip" data-a="enroll" data-x="${esc(m)}">${esc(m)}</button>`).join("")}</div>`);
 if(c.age>=18&&!e.diploma&&!inSchool())h+=row({a:"exam",icon:"doc",title:"Equivalency Exam",sub:"Earn a high school diploma · $200",tag:energyTag(15)});
 if(c.job){const j=c.job;
  h+=card("Your job",`<div class="big">${esc(jobTitle(j))}</div>${il("Salary",money(j.salary)+"/yr","var(--green)")}${il("Years here",String(j.years))}${statRow("Perform.",j.perf)}`)
   +row({a:"harder",icon:"bolt",title:"Work Harder",sub:"Boost performance. Adds stress.",tag:energyTag(15)})
   +row({a:"promo",icon:"up",title:"Ask for a Promotion",sub:canPromote(j)?"Once a year. Better odds with high performance.":"You're at the top of this ladder.",off:!canPromote(j)||j.asked})
   +(confirmBox("quit","Quit your job?","Quit")||row({a:"ask",x:"quit",icon:"exit",title:"Quit",tint:"m"}))}
 else if(c.retired)h+=card("Retired",`<div>${c.pension?`Your pension pays ${money(c.pension)} a year.`:"You're enjoying retirement."}</div>`);
 if(c.age>=55&&!c.retired)h+=row({a:"retire",icon:"sun",title:"Retire",sub:c.job?"Pension: 40% of your salary":"Stop looking for work"});
 if(c.age>=13&&!c.retired){const js=listings();
  h+=card(c.age<18?"Part-time openings":"Job openings",(js.length?js.map((j,i)=>{const b=blocker(j);
   const req=[j.partTime&&"Part-time",j.minSmarts&&`Smarts ${j.minSmarts}+`,j.minCharm&&`Charm ${j.minCharm}+`].filter(Boolean).join(" · ")||"No experience needed";
   return(i?"<hr>":"")+`<button class="job" data-a="apply" data-x="${j.id}"${b?" disabled":""}><span class="tx"><b>${esc(j.titles[0])}</b><span class="${b?"w":""}">${esc(b||req)}</span></span><b>${moneyShort(j.salary)}/yr</b></button>`}).join(""):`<div class="muted">No openings right now. Check back next year.</div>`)
   +`<div class="muted" style="font-size:13px">A record, homelessness or heavy drinking hurts your chances.</div>`)}
 return h}

// ----- People -----
function personRow(p){return`<button class="pr" data-a="person" data-x="${p.id}">${avatar(p.rel==="pet"?p.first[0]:initials(p.first,p.last),40,relColor[p.rel])}<span class="tx"><span class="top"><b>${esc(p.first+(p.last?" "+p.last:""))}</b><span>${esc(relLabel(p))} · ${p.age}</span></span><span class="bar" style="display:block"><i style="width:${p.close}%;background:${barColor(p.close)}"></i></span></span><span style="color:var(--mut)">›</span></button>`}
function group(t,ps){return ps.length?card(t,ps.map(personRow).join("<hr>")):""}
function peopleTab(){const c=C(),a=alive();let h="";
 if(c.prison)h+=card(null,`<div class="muted">You're in prison. Family can visit, but relationships fade faster while you're inside.</div>`);
 else if(c.age>=4){
  if(ui.menu==="date")h+=card("Find a date",`<div class="chips"><button class="chip" data-a="date" data-x="male">Men</button><button class="chip" data-a="date" data-x="female">Women</button><button class="chip" data-a="date" data-x="">Anyone</button><button class="chip" data-a="cancel">Cancel</button></div><div class="muted">${energyTag(10)}</div>`);
  else h+=`<div style="display:flex;gap:10px">${c.age>=15&&!partner()?`<button class="pill" data-a="datemenu">Find a Date</button>`:""}<button class="pill" data-a="friend">Make a Friend</button></div>`}
 const love=a.filter(p=>isRomantic(p.rel));
 h+=group("Family",a.filter(p=>["mother","father","sibling"].includes(p.rel)))+group(love[0]?.rel==="spouse"?"Married":"Dating",love)+group("Children",a.filter(p=>p.rel==="child"))+group("Pets",a.filter(p=>p.rel==="pet"))+group("Friends",a.filter(p=>p.rel==="friend"));
 const gone=c.people.filter(p=>!p.alive&&p.rel!=="friend");
 if(gone.length)h+=card("In memory",gone.map(p=>`<div class="muted">${esc(p.first+(p.last?" "+p.last:""))} · ${esc(relLabel(p))} · died at ${p.age}</div>`).join(""));
 if(!a.length)h+=card(null,`<div class="muted">No one in your life right now.</div>`);
 return h}
function personView(){const p=person(ui.person),c=C();
 let h=`<button class="ghost" style="align-self:flex-start;padding-left:0" data-a="back">‹ People</button>`;
 if(!p||!p.alive)return h+card(null,`<div class="muted">They're no longer in your life.</div>`);
 h+=card(null,`<div style="display:flex;gap:14px;align-items:center">${avatar(p.rel==="pet"?p.first[0]:initials(p.first,p.last),60,relColor[p.rel])}<div><div class="big">${esc(p.first+(p.last?" "+p.last:""))}</div><div class="muted">${esc(relLabel(p))} · Age ${p.age}${p.liveIn&&p.rel==="partner"?" · Lives with you":""}</div>${p.income&&isRomantic(p.rel)?`<div class="muted">Earns about ${moneyShort(p.income)}/yr</div>`:""}</div></div>${statRow("Bond",p.close)}`);
 for(const k of personActions(p)){let[t,s,ic]=PA[k];
  if(k==="gift"&&c.age<13)t="Make a Card";if(k==="breakup"&&p.rel==="spouse")t="Divorce";if(k==="spend"&&c.prison)t="Ask for a Visit";
  if(k==="breakup"){h+=confirmBox("breakup",`Are you sure you want to ${p.rel==="spouse"?"divorce":"break up with"} ${p.first}?`,"Yes, end it")||row({a:"ask",x:"breakup",icon:ic,title:t,sub:p.rel==="spouse"?"They take half of your cash and investments":null,tint:"y"});continue}
  h+=row({a:"interact",x:k,icon:ic,title:t,sub:s,tag:k==="spend"?energyTag(10):k==="play"?energyTag(5):null,tint:k==="argue"?"y":""})}
 return h}

// ----- Cover (setup & death) -----
function renderCover(){const cv=$("cover"),c=C();const show=ui.setup||!c.alive;cv.hidden=!show;if(!show)return;
 if(ui.setup){const g=ui.gender,canCancel=c.alive&&c.age>0;
  cv.innerHTML=`<div class="cv">${canCancel?`<button class="ghost" style="align-self:flex-end" data-a="cancelSetup">Cancel</button>`:`<div style="height:24px"></div>`}
   <div><h1>A New Life</h1><div class="muted" style="font-size:16px">Name your character, or leave it blank for a random one.</div></div>
   <div class="card"><input id="fn" placeholder="First name (random)" maxlength="20" autocomplete="off"><hr><input id="ln" placeholder="Last name (random)" maxlength="20" autocomplete="off"></div>
   <div class="card"><h4>Born a</h4><div class="seg">${[["","Random"],["male","Boy"],["female","Girl"]].map(([v,l])=>`<button data-a="gender" data-x="${v}" class="${(g||"")===v?"on":""}">${l}</button>`).join("")}</div></div>
   <div class="muted">Your birthplace, family wealth, parents, siblings, looks and talents are left to chance.</div>
   <button class="prim" data-a="born">Be Born</button></div>`;return}
 const tail=S.log[S.log.length-1].e.slice(-4);
 cv.innerHTML=`<div class="cv"><div class="hero">${avatar(initials(c.first,c.last),84,"var(--div)")}<div class="rip">Rest in peace</div><h1>${esc(c.first+" "+c.last)}</h1><div class="big" style="font-size:18px">Lived to ${c.age}</div>${c.cause?`<div class="muted" style="font-size:15px">Died of ${esc(c.cause)}.</div>`:""}</div>
  ${card("Life in numbers",il("Born in",c.born||c.city)+il("Final net worth",money(netWorth()),netWorth()<0?"var(--coral)":"var(--green)")+il("Peak net worth",money(S.peakNet))+il("Occupation",c.retired?"Retired":(c.job?jobTitle(c.job):"None"))+il("Education",eduSummary())+il("Children",String(c.people.filter(p=>p.rel==="child").length))+il("Friends made",String(S.friendsMade))+il("Jobs held",String(S.jobsHeld))+(c.record?il("Criminal record",String(c.record)):"")+(S.yearsInPrison?il("Years in prison",String(S.yearsInPrison)):""))}
  ${card("Final stats",STATS.filter(k=>k!=="energy").map(k=>statRow(cap(k),c.st[k])).join(""))}
  ${tail.length?card("Final year",tail.map(e=>`<div>${esc(e[0])}</div>`).join("")):""}
  <button class="prim" data-a="newlife">Start a New Life</button></div>`}

// ----- Handlers -----
function out(r){ui.out=r;ui.confirm=null;ui.menu=null;if(r.ok)save();renderMain()}
async function doAnything(){const c=C(),inp=$("anyin"),text=(inp?inp.value:"").trim();ui.draft=text;
 if(!text){out(R("Type what you want to do first.",false));return}
 if(c.st.energy<10){out(R(TIRED,false));return}
 if(S.pending){out(R("Decide on the event first.",false));return}
 ui.busy=true;ui.out=null;renderMain();const lifeAt=c.age,who=c;
 let res=null,err=null;
 try{res=await ui.sample.json(anythingPrompt(text),{modelTier:"quick"})}catch(e){err=e}
 ui.busy=false;
 if(C()!==who||C().age!==lifeAt||!C().alive){renderMain();return}
 if(err){if(err.code==="not_granted"){ui.sample=null;if(ui.cat==="any")ui.cat="body"}
  out(R(err.code==="rate_limited"?"The storyteller needs a breather. Try again in a bit.":err.code==="not_granted"?"Free-form actions need permission to ask Claude.":"That didn't work. Try again.",false));return}
 const r=applyAnything(res,text);
 if(r.ok){add("energy",-10);ui.draft=""}
 out(r)}
const H={
 age:()=>{ageUp();ui.out=null;ui.why=null;save();renderMain()},
 choose:x=>{choose(+x);save();renderMain()},
 tab:x=>{ui.tab=x;ui.person=null;ui.out=null;ui.confirm=null;ui.menu=null;renderMain();$("shb").scrollTop=0},
 close:()=>{ui.tab=null;renderMain()},
 whyopen:x=>{ui.tab="me";ui.person=null;ui.out=null;ui.why=x;renderMain()},
 why:x=>{ui.why=ui.why===x?null:x;renderMain()},
 goLifestyle:()=>{ui.tab="do";ui.cat="life";ui.out=null;renderMain();$("shb").scrollTop=0},
 cat:x=>{ui.cat=x;ui.menu=null;ui.out=null;renderMain()},
 menu:x=>{ui.menu=x;ui.out=null;renderMain()},
 do:x=>out(runAct(x)),
 dopick:x=>{const id=ui.menu;out(runAct(id,x))},
 habit_diet:x=>out(lifestyleAct("diet",x)),habit_exercise:x=>out(lifestyleAct("exercise",x)),habit_sleep:x=>out(lifestyleAct("sleep",x)),habit_drink:x=>out(lifestyleAct("drink",x)),habit_smoke:x=>out(lifestyleAct("smoke",x)),
 rent:x=>out(moneyAct(rentHome,x)),buy:x=>{const[k,m]=x.split("|");out(moneyAct(buyHome,k,m==="c"))},movehome:()=>out(moneyAct(moveHome)),
 car:x=>out(moneyAct(buyCar,x)),sellcar:()=>out(moneyAct(sellCar)),invest:x=>out(moneyAct(invest,x)),withdraw:()=>out(moneyAct(withdraw)),city:x=>out(moneyAct(moveCity,x)),
 crime:x=>out(crimeAct(x)),surrender:()=>out(moneyAct(surrender)),prison:x=>out(prisonAct(x)),
 anything:()=>{doAnything()},
 studyHard:()=>out(studyHard()),skip:()=>out(skipClass()),enroll:x=>out(enroll(x)),exam:()=>out(exam()),
 harder:()=>out(workHarder()),promo:()=>out(promo()),retire:()=>out(retire()),apply:x=>out(applyJob(x)),
 ask:x=>{ui.confirm=x;renderMain()},cancel:()=>{ui.confirm=null;ui.menu=null;renderMain()},
 yes:x=>{if(x==="restart"){ui.confirm=null;ui.tab=null;ui.setup=true;ui.gender=null;renderMain();return}
  if(x==="quit")return out(quit());if(x==="dropout")return out(dropOut());if(x==="breakup")return out(interact("breakup",ui.person));if(x==="sellhome")return out(moneyAct(sellHome))},
 person:x=>{ui.person=x;ui.out=null;ui.confirm=null;renderMain();$("shb").scrollTop=0},
 back:()=>{ui.person=null;ui.out=null;ui.confirm=null;renderMain()},
 interact:x=>out(interact(x,ui.person)),
 datemenu:()=>{ui.menu="date";renderMain()},date:x=>out(findDate(x||null)),friend:()=>out(makeFriend()),
 gender:x=>{const f=$("fn").value,l=$("ln").value;ui.gender=x||null;renderMain();$("fn").value=f;$("ln").value=l},
 born:()=>{newLife($("fn").value,$("ln").value,ui.gender);ui.setup=false;ui.tab=null;ui.out=null;ui.lastLogLen=-1;save();renderMain()},
 newlife:()=>{ui.setup=true;ui.gender=null;renderMain()},
 cancelSetup:()=>{ui.setup=false;renderMain()}};
document.addEventListener("click",ev=>{const b=ev.target.closest("[data-a]");if(!b||b.disabled)return;const f=H[b.dataset.a];if(f)f(b.dataset.x)});
document.addEventListener("input",ev=>{if(ev.target.id==="anyin")ui.draft=ev.target.value});
$("sheet").addEventListener("click",ev=>{if(ev.target===$("sheet"))H.close()});
document.addEventListener("keydown",ev=>{
 if(ev.key==="Escape"&&ui.tab)H.close();
 if((ev.key===" "||ev.key==="Enter")&&ev.target===document.body&&!ui.tab&&!S.pending&&!ui.setup&&!ui.busy&&C().alive){ev.preventDefault();H.age()}
 if(ev.key==="Enter"&&ev.target.tagName==="INPUT")H.born();
 if(ev.key==="Enter"&&ev.target.id==="anyin"&&!ev.shiftKey){ev.preventDefault();doAnything()}});

try{
 S=load();
 if(!S){newLife();ui.setup=true}
 renderMain();
}catch(err){const d=document.createElement("div");d.className="err";d.textContent="Something went wrong: "+err.message;$("app").appendChild(d);console.error(err)}
(async()=>{try{const cl=window.claude;const s=cl&&cl.use?await cl.use("sample"):null;ui.sample=s||null}catch(e){ui.sample=null}
 if(ui.sample===null&&ui.cat==="any")ui.cat="body";if(ui.tab==="do")renderMain()})();
