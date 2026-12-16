// ---------- v5 screens: Shopping, Properties, Garage, Occupation menu ----------
const pageNote=t=>card(null,`<div class="muted" style="font-size:13px">${t}</div>`);
const carCondTxt=v=>v>=85?"Excellent":v>=65?"Good":v>=45?"Fair":v>=25?"Poor":"Wrecked";
// ----- Shopping -----
function shoppingScreen(){const c=C();let h="";
 if(c.age<5)return{title:"Shopping",html:card(null,`<div class="muted">You're too young to shop on your own.</div>`)};
 for(const cat of STORE_CATS){const L=storesIn(cat).filter(([,X])=>c.age>=Math.min(X.min,X.min>=16?18:X.min)||true);
  h+=sec(cat)+L.map(([id,X])=>li({a:"go",x:"store|"+id,nav:true,icon:X.icon,title:X.name,sub:X.sub,off:false})).join("")}
 h+=sec("General Stores")+li({a:"go",x:"group|shopping",nav:true,icon:"bag",title:"Westgate Mall",sub:"Clothes, tech, furniture and more"});
 return{title:"Shopping",html:h}}
function listingSub(X,L){const p=money(L.price);
 if(X.kind==="car")return`${p} · ${L.age?L.age+" yr old":"Brand new"} · ${carCondTxt(L.cond)}`;
 if(X.kind==="home")return`${p} · ${L.beds}bd/${L.baths}ba · ${carCondTxt(L.cond)}`;
 if(X.kind==="plane"||X.kind==="heli"||X.kind==="boat")return`${p} · ${L.cls}`;return p}
function storeScreen(sid){const X=STORES[sid];if(!X)return{title:"Store",html:""};const c=C(),stop=storeStop(X);
 let h=stop?card(null,`<div style="color:var(--yellow);font-weight:700">${esc(stop)}</div><div class="muted" style="font-size:13px">You can still browse.</div>`):"";
 const L=stock(sid);h+=L.length?L.map(x=>li({a:"go",x:"listing|"+sid+"|"+x.id,nav:true,icon:X.icon,title:x.name+(x.addr?` (${x.addr})`:""),sub:listingSub(X,x)})).join(""):card(null,`<div class="muted">Everything here sold out. New stock arrives next year.</div>`);
 return{title:X.name,html:h+pageNote("Inventory changes every year.")}}
function listingScreen(arg){const[sid,lid]=split(arg),X=STORES[sid],L=X&&findL(sid,lid),c=C();
 if(!L)return{title:"Sold",html:card(null,`<div class="muted">That one just sold.</div>`)};
 const stop=storeStop(X);let d="";
 if(X.kind==="car")d=il("Price",money(L.price))+il("Age",L.age?L.age+" years":"Brand new")+il("Mileage",L.miles.toLocaleString()+" mi")+il("Yearly costs",money(Math.round(L.price*.08)+1200))+(c.car?il("Trade-in value",money(c.car.value)):"");
 else if(X.kind==="home"){const t=loanTerms(L.price),up=upkeepOf({value:L.price,cond:L.cond});
  d=il("Price",money(L.price))+il("Address",L.addr)+il("Size",`${L.beds}bd/${L.baths}ba`)+il("Age",L.age+" years")+il("Yearly upkeep",money(up))+il("Yearly mortgage",money(t.pay))+il("Down payment (20%)",money(t.down))+(homeInfo().kind==="own"?il("Rents for",money(rentOf({value:L.price,cond:L.cond}))+"/yr","var(--green)"):"")}
 else if(X.kind==="plane"||X.kind==="heli"||X.kind==="boat")d=il("Price",money(L.price))+il("Type",L.cls)+il("Age",L.age+" years")+il("Yearly upkeep",money(Math.round(L.price*(X.kind==="boat"?.05:.035)+(X.kind==="boat"?900:X.kind==="heli"?8000:6000))))+(X.kind!=="boat"?il("Requires","Pilot's license",c.lic.pilot?"var(--green)":"var(--coral)"):"");
 else d=il("Price",money(L.price))+(X.kind==="jewel"?il("Holds its value","Yes","var(--green)"):X.kind==="fake"?il("Resale value","Next to nothing","var(--coral)"):"");
 let h=card(X.kind==="home"?"Property":"Item",`<div class="big">${esc(L.name)}</div>${d}`+(L.cond!=null&&X.kind!=="jewel"&&X.kind!=="fake"?statRow("Condition",L.cond):""));
 if(stop)h+=card(null,`<div style="color:var(--yellow);font-weight:700">${esc(stop)}</div>`);
 else if(X.kind==="home")h+=`<button class="prim" style="margin:0 16px 10px;width:calc(100% - 32px)" data-a="buyl" data-x="${sid}|${lid}|mortgage">Apply for a mortgage</button><button class="prim alt" style="margin:0 16px;width:calc(100% - 32px)" data-a="buyl" data-x="${sid}|${lid}|cash">Buy it with cash</button>`;
 else h+=`<button class="prim" style="margin:0 16px;width:calc(100% - 32px)" data-a="buyl" data-x="${sid}|${lid}|cash"${c.money<L.price?" disabled":""}>${c.money<L.price?"Can't afford":"Buy it · "+money(L.price)}</button>`;
 return{title:X.kind==="home"?"Property":X.name,html:h}}
// ----- Properties -----
function propertiesScreen(){const c=C(),hi=homeInfo(),own=hi.kind==="own";
 let h=card("Where you live",il("Home",homeName())+(c.home.addr?il("Address",c.home.addr)+il("Size",`${c.home.beds}bd/${c.home.baths}ba`):"")+(hi.kind==="rent"?il("Rent",money(hi.rent)+"/yr"):"")
  +(own?il("Value",money(c.home.value))+il("Mortgage",money(c.home.mortgage))+il("Equity",money(homeEquity()),"var(--green)")+il("Upkeep",money(c.home.cond!=null?upkeepOf(c.home):Math.round(c.home.value*.01))+"/yr")+(c.home.cond!=null?statRow("Condition",c.home.cond):""):"")+il("City",c.city));
 if(c.age<18)return{title:"Properties",html:h+card(null,`<div class="muted">You live with your family until you're 18.</div>`)};
 if(own&&c.home.cond!=null&&c.home.cond<90)h+=li({a:"renov",x:"home",icon:"wrench",title:"Renovate",sub:`${money(Math.round(c.home.value*.045*(100-c.home.cond)/50)+500)} · restore its condition`});
 if(c.props.length){h+=sec("Investment properties");c.props.forEach((p,i)=>{h+=card(p.name+" · "+p.addr,il("Value",money(p.value))+il("Rent",money(rentOf(p))+"/yr","var(--green)")+il("Mortgage",money(p.mortgage))+statRow("Condition",p.cond))
  +(p.cond<90?li({a:"renov",x:String(i),icon:"wrench",title:"Renovate",sub:`${money(Math.round(p.value*.045*(100-p.cond)/50)+500)}`}):"")+li({a:"sellprop",x:String(i),icon:"coin",title:"Sell Property",sub:`You'd get ${money(Math.round(p.value-p.mortgage))}`,tint:"y"})})}
 h+=sec("Buy")+li({a:"go",x:"store|re_std",nav:true,icon:"home",title:"Harborview Realty",sub:"Browse homes for sale"})+li({a:"go",x:"store|re_lux",nav:true,icon:"home",title:"Summit & Crown Estates",sub:"Browse luxury properties"});
 h+=sec("Rent")+Object.entries(HOMES).filter(([,H])=>H.kind==="rent").map(([k,H])=>li({a:"rent",x:k,icon:"home",title:H.name,sub:`${money(H.rent)}/yr · ${money(Math.round(H.rent/6))} deposit`,off:c.home.type===k,tag:c.home.type===k?"Home":null})).join("");
 h+=sec("Other")+(own?(confirmBox("sellhome","Sell your home?","Sell")||li({a:"ask",x:"sellhome",icon:"coin",title:"Sell Home",sub:`You'd get ${money(homeEquity())}`})):"")+(hi.kind==="rent"&&canGoHome()?li({a:"movehome",icon:"home",title:"Move Back In With Family",sub:"Free, but less independence"}):"");
 return{title:"Properties",html:h}}
// ----- Vehicles -----
function buycarScreen(){const c=C();if(c.age<16)return{title:"Cars",html:card(null,`<div class="muted">You must be 16.</div>`)};
 return{title:"Cars",html:(!c.license?card(null,`<div class="muted">You need a driver's license first.</div>`)+li({a:"go",x:"licenses",nav:true,icon:"id",title:"Licenses"}):"")+storesIn("Car Dealers").map(([id,X])=>li({a:"go",x:"store|"+id,nav:true,icon:X.icon,title:X.name,sub:X.sub})).join("")}}
function garageScreen(i){const c=C(),g=c.garage[+i];if(!g)return{title:"Garage",html:card(null,`<div class="muted">It's gone.</div>`)};
 return{title:g.name,html:card(null,il("Type",g.cls||cap(g.kind))+il("Value",money(g.value))+il("Yearly upkeep",money(Math.round(g.value*g.up+g.fix)))+statRow("Condition",g.cond))
  +li({a:"usegar",x:i,icon:g.kind==="boat"?"vehicle":"plane",title:g.kind==="boat"?"Take It Out":"Take It Up",sub:"Relax and unwind",tag:energyTag(10)})+li({a:"sellgar",x:i,icon:"coin",title:"Sell",sub:`You'd get ${money(g.value)}`,tint:"y"})}}
function vehiclesBlock(){const c=C();let h=sec("Vehicles");
 h+=c.car?li({a:"go",x:"vehicle",nav:true,icon:"car",title:carInfo(c.car).name,bar:c.car.cond??70,sub:"Condition"}):"";
 c.garage.forEach((g,i)=>{h+=li({a:"go",x:"garage|"+i,nav:true,icon:g.kind==="boat"?"vehicle":"plane",title:g.name,bar:g.cond,sub:moneyShort(g.value)})});
 if(!c.car)h+=li({a:"go",x:"buycar",nav:true,icon:"car",title:c.age<16?"No vehicle":"Buy a car",sub:c.age<16?"You must be 16":c.license?"Browse dealers":"You'll need a license first",off:c.age<16});
 return h}
function assetsScreen(){const c=C(),hi=homeInfo();
 let h=sec("Finances")+li({a:"go",x:"finances",nav:true,icon:"wallet",title:"Finances",sub:`Net worth ${moneyShort(netWorth())}`})
 +(c.age>=18?li({a:"go",x:"investments",nav:true,icon:"chart",title:"Investments",sub:c.invest?`${moneyShort(c.invest)} invested`:"Grow your money"}):"")
 +sec("Real Estate")+li({a:"go",x:"properties",nav:true,icon:"home",title:"Properties",sub:homeName()+(hi.kind==="own"?` · ${moneyShort(c.home.value)}`:hi.kind==="rent"?` · ${moneyShort(hi.rent)}/yr`:"")+(c.props.length?` · +${c.props.length} owned`:"")})
 +vehiclesBlock()
 +sec("Collectibles")+li({a:"go",x:"belongings",nav:true,icon:"bag",title:"Belongings",sub:c.items.length?`${c.items.length} item${c.items.length>1?"s":""}`:"View your possessions"})
 +sec("Misc.")+li({a:"go",x:"licenses",nav:true,icon:"id",title:"Licenses",sub:"Manage your licenses"})
 +`<div style="padding:16px"><button class="shopbtn" data-a="go" data-x="shopping">${svg("bag")}<span>Go Shopping…</span></button></div>`;
 return{title:"Assets",html:h}}
// ----- Occupation -----
function workMenu(){const c=C();let h="";if(c.age<12)return h;
 if(c.age>=17&&!c.retired)h+="";
 h+=li({a:"go",x:"education",nav:true,icon:"cap",title:"Education",sub:eduSummary()});
 if(c.age>=12)h+=li({a:"go",x:"gigs",nav:true,icon:"wrench",title:"Freelance Gigs",sub:"Make some quick money"});
 if(c.age>=18&&!c.retired)h+=li({a:"go",x:"recruiter",nav:true,icon:"id",title:"Job Recruiter",sub:c.yr.rec?"Your leads are in":`Pay ${money(RECRUIT_FEE)} for tailored leads`});
 if(c.age>=16&&!c.retired)h+=li({a:"go",x:"jobs",nav:true,icon:"wallet",title:"Jobs",sub:c.job&&!c.job.partTime?"Look for a different job":"Browse full-time job listings"});
 if(c.age>=16&&!c.retired)h+=li({a:"go",x:"fight",nav:true,icon:"bolt",title:"Fight",sub:"Enter the fighter scene"});
 if(c.age>=14&&!c.retired)h+=li({a:"go",x:"special",nav:true,icon:"star",title:"Special Careers",sub:"Find a special career",tint:"y"});
 if(c.age>=17&&!c.retired)h+=li({a:"go",x:"military",nav:true,icon:"shield",title:"Military",sub:"Join the military"});
 if(c.age>=14&&!c.retired)h+=li({a:"go",x:"ptjobs",nav:true,icon:"star",title:"Part-Time Jobs",sub:"Browse part-time listings"});
 if(c.age>=16&&!c.retired)h+=li({a:"go",x:"fields",nav:true,icon:"jobs",title:"Browse Careers",sub:"See every field and what it takes"});
 return h}
function fieldsScreen(){return{title:"Careers",html:Object.entries(SECTORS).filter(([k])=>careersIn(k).length&&k!=="military").map(([k,v])=>li({a:"go",x:"sector|"+k,nav:true,icon:v.icon,title:v.name,sub:v.sub})).join("")+pageNote("Tap any job to apply. If you're missing something, they'll tell you.")}}
function jobsScreen(){const js=listings(false);return{title:"Jobs",html:sec("Full-time openings")+(js.length?js.map(jobRow).join(""):card(null,`<div class="muted">No openings right now. Check back next year.</div>`))+pageNote("Tap any job to apply. Applying is free. Rejection is free too.")}}
function ptjobsScreen(){const js=listings(true);return{title:"Part-Time Jobs",html:(js.length?js.map(jobRow).join(""):card(null,`<div class="muted">Nothing hiring right now. Check back next year.</div>`))+pageNote("Part-time jobs pay less but fit around school and other work.")}}
function recruiterScreen(){const c=C();let h="";
 if(!c.yr.rec)return{title:"Job Recruiter",html:card(null,`<div class="big">Let someone else do the searching</div><div class="muted">A recruiter reviews your résumé and finds up to six openings you're actually qualified for, then vouches for you. Fee: ${money(RECRUIT_FEE)} once a year.</div>`)+`<button class="prim" style="margin:0 16px;width:calc(100% - 32px)" data-a="recruit"${c.money<RECRUIT_FEE?" disabled":""}>Hire a recruiter · ${money(RECRUIT_FEE)}</button>`};
 const L=c.yr.rec.map(id=>JOBS.find(j=>j.id===id)).filter(j=>j&&j.id!==c.job?.id);
 return{title:"Job Recruiter",html:sec("Your leads")+(L.length?L.map(jobRow).join(""):card(null,`<div class="muted">Nothing matches yet. Study up and come back next year.</div>`))+pageNote("Your recruiter puts in a good word, so your odds are better on these.")}}
const BRANCH={army:["Army","Defend the land","shield"],navy:["Navy","Defend the sea","vehicle"],air_force:["Air Force","Defend the air","plane"],marines:["Marines","Attack the beach","bolt"],coast_guard:["Coast Guard","Defend the homeland","vehicle"],officer:["Officer Commission","Lead from the front (needs a degree)","star"]};
function militaryScreen(){const c=C();return{title:"Military",html:milJobs().map(j=>{const B=BRANCH[j.id]||[j.titles[0],"Serve","shield"];return li({a:"apply",x:j.id,icon:B[2],title:B[0],sub:B[1],end:moneyShort(j.salary)+"/yr"})}).join("")+pageNote("Service requires a diploma, a clean record and good fitness. Pay rises with rank. It can be dangerous work.")}}
function gigsScreen(){const c=C(),left=GIGS_PER_YEAR-(c.yr.gigs||0);
 return{title:"Freelance Gigs",html:card(null,`<div class="muted">Quick cash, no commitment. ${left>0?`${left} gig${left>1?"s":""} left this year.`:"You've done enough this year."}</div>`)
  +GIGS.filter(g=>c.age>=g.min).map(g=>li({a:"gig",x:g.id,icon:g.icon,title:g.name,sub:g.rate+(gigMiss(g).length?" · needs "+gigMiss(g)[0].toLowerCase():""),warn:gigMiss(g).length>0,tag:energyTag(8)})).join("")}}
function fightScreen(){const c=C(),f=fightF(),stop=fightStop(),nxt=f.rank<4?WINS_FOR[f.rank+1]:null;
 let h=card("Fight record",`<div class="big">${RANKS[f.rank]}</div>`+il("Record",`${f.w} W · ${f.l} L`)+il("Career earnings",money(f.earn),"var(--green)")+(nxt?il("Next rank",`${Math.max(0,nxt-f.w)} more wins`):il("Status","Top of the sport"))+statRow("Fight skill",f.skill)+statRow("Health",c.st.health)+`<div class="muted" style="font-size:13px">${(c.yr.fights||0)}/3 fights this year</div>`);
 if(stop)return{title:"Fight",html:h+card(null,`<div style="color:var(--yellow);font-weight:700">${esc(stop)}</div>`)};
 h+=li({a:"trainf",icon:"run",title:"Train at the Gym",sub:`${c.age>=18?"$40 · ":""}Skill and fitness`,tag:energyTag(15)});
 h+=sec("Take a match")+TIERS.map(([n],t)=>li({a:"fightm",x:String(t),icon:"bolt",title:n,sub:`${oddsWord(fightOdds(t))} · purse about ${money(Math.round(PURSE[f.rank]*(1+t*.6)*(c.age<18?.1:1)))}`,tag:energyTag(25),tint:t===2?"y":""})).join("");
 return{title:"Fight",html:h+pageNote("Fights can injure you. Train, stay healthy and climb the ranks.")}}
const SPEC_NAME={sp_actor:"Acting",sp_singer:"Music Career",sp_model:"Modeling",sp_basketball:"Pro Basketball",sp_soccer:"Pro Soccer",sp_tennis:"Pro Tennis",sp_racer:"Racing",sp_creator:"Content Creator",sp_comedian:"Comedy",sp_author:"Writing",sp_politician:"Politics",sp_astronaut:"Astronaut",sp_dj:"DJ"};
function specialScreen(){const L=careersIn("special");
 return{title:"Special Careers",html:L.map(j=>li({a:"go",x:"spec|"+j.id,nav:true,icon:"star",title:SPEC_NAME[j.id]||j.titles[0],sub:"Top: "+j.titles[j.titles.length-1],end:moneyShort(j.salary)+"+"})).join("")+pageNote("Special careers are long shots with huge payoffs. Pay can swing from year to year.")}}
function specScreen(id){const j=JOBS.find(x=>x.id===id);if(!j)return{title:"Career",html:""};
 return{title:SPEC_NAME[id]||j.titles[0],html:card("The ladder",j.titles.map((t,i)=>il(t,i===0?moneyShort(j.salary)+"/yr":"×"+(j.mult||1.3).toFixed(1)+" per step")).join(""))+(j.vol?pageNote("Income is unpredictable: some years boom, some bust."):"")+`<button class="prim" style="margin:0 16px;width:calc(100% - 32px)" data-a="apply" data-x="${id}">Try to break in</button>`}}
function socialScreen(){const c=C(),s=c.social;
 return{title:"Social Media",html:card(null,`<div class="big">${fmtK(s.followers)} followers</div>`+il("Posts",String(s.posts))+il("Sponsorship income",socialIncome()?money(socialIncome())+"/yr":"Needs 5K followers","var(--green)")+`<div class="muted" style="font-size:13px">Post regularly or your audience drifts away.</div>`)
  +li({a:"soc",x:"post",icon:"chat",title:"Post Something",sub:"Free",tag:energyTag(5)})+li({a:"soc",x:"live",icon:"film",title:"Go Live",sub:"Bigger gains, bigger risks",tag:energyTag(10)})
  +li({a:"soc",x:"promo",icon:"coin",title:"Buy a Promotion",sub:"$500 · quick follower boost"})+li({a:"soc",x:"collab",icon:"star",title:"Collab With a Creator",sub:"Needs 1K followers",tag:energyTag(10),off:s.followers<1000})}}
function fastScreen(){let h=card(null,`<div class="big">Fast-Track Degree</div><div class="muted">Become an overnight expert in the field of your dreams. Not valid for medicine or law, but accepted almost everywhere else.</div>`);
 for(const[k,F]of Object.entries(FAST))h+=card(`${F.name} · ${money(F.cost)}`,`<div class="chips">${MAJORS.map(m=>`<button class="chip" data-a="fast" data-x="${k}|${esc(m)}">${esc(m)}</button>`).join("")}</div>`);
 return{title:"Fast-Track",html:h}}
function relocateScreen(){const c=C();if(c.age<18)return{title:"Relocate",html:card(null,`<div class="muted">You can't move on your own yet.</div>`)};
 return{title:"Relocate",html:card(null,`<div class="muted">You live in ${esc(c.city)}, ${esc(c.country)}. Moving within the country costs about $3,000. Friends back home will drift.</div>`+chips((COUNTRIES[c.country]||[]).filter(x=>x!==c.city).map(x=>[x,x]),"city"))
  +sec("Emigrate")+Object.keys(COUNTRIES).filter(k=>k!==c.country).map(k=>li({a:"emig",x:k,icon:"globe",title:k,sub:"About $15,000 · start over abroad"})).join("")}}
Object.assign(SCREENS,{relocate:relocateScreen,fight:fightScreen,special:specialScreen,spec:specScreen,social:socialScreen,fast:fastScreen,shopping:shoppingScreen,store:storeScreen,listing:listingScreen,properties:propertiesScreen,buycar:buycarScreen,garage:garageScreen,assets:assetsScreen,fields:fieldsScreen,jobs:jobsScreen,ptjobs:ptjobsScreen,recruiter:recruiterScreen,military:militaryScreen,gigs:gigsScreen});
Object.assign(H,{
 buyl:x=>{const[s,l,m]=x.split("|");out(moneyAct(buyListing,s,l,m));if(!findL(s,l)&&top()&&top().id==="listing")ui.stack.pop();renderMain()},
 renov:x=>out(moneyAct(renovate,x)),sellprop:x=>out(moneyAct(sellProp,x)),usegar:x=>out(moneyAct(useGarage,x)),sellgar:x=>{out(moneyAct(sellGarage,x));if(top()&&top().id==="garage")ui.stack.pop();renderMain()},
 gig:x=>out(doGig(x)),recruit:()=>out(recruit()),emig:x=>out(emigrate(x)),trainf:()=>out(trainFight()),fightm:x=>out(fightMatch(+x)),soc:x=>out(socialAct(x)),fast:x=>{const[k,m]=split(x);out(fastTrack(k,m))}});
