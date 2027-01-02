// ---------- State & RNG ----------
let S=null;
function rnd(){let t=S.rng=(S.rng+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const ch=p=>rnd()<p;
const pick=a=>a.length?a[Math.floor(rnd()*a.length)]:undefined;
function wpick(a,w){const tot=a.reduce((s,x)=>s+Math.max(0,w(x)),0);if(tot<=0)return undefined;let r=rnd()*tot;for(const x of a){r-=Math.max(0,w(x));if(r<0)return x}return a[a.length-1]}
const clamp=v=>Math.max(0,Math.min(100,Math.round(v)));
const tr=Math.trunc;
const clone=o=>JSON.parse(JSON.stringify(o));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

// ---------- Formatting ----------
const grp=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,",");
const money=v=>(v<0?MINUS:"")+"$"+grp(Math.abs(Math.round(v)));
function moneyShort(v){const a=Math.abs(v),s=v<0?MINUS:"";const t=(x,p)=>String(+x.toFixed(p));
 if(a>=1e12)return s+"$"+t(a/1e12,2)+"T";if(a>=1e9)return s+"$"+t(a/1e9,2)+"B";if(a>=1e6)return s+"$"+t(a/1e6,2)+"M";if(a>=1e5)return s+"$"+t(a/1e3,0)+"K";if(a>=1e4)return s+"$"+t(a/1e3,1)+"K";return s+"$"+grp(Math.round(a))}
const signed=v=>v>=0?"+"+v:MINUS+Math.abs(v);
const signedMoney=v=>v>=0?"+"+money(v):money(v);
const list=a=>a.length<2?(a[0]||""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
const cap=s=>s[0].toUpperCase()+s.slice(1);

// ---------- Character helpers ----------
let APPLIED=null,BASE0=null;
const CI=()=>COUNTRY_INFO[(typeof S!=="undefined"&&S&&S.c&&S.c.country)||"United States"]||COUNTRY_INFO["United States"];
// Price helpers: px = local prices (housing, food, services), gx = goods (cars, gadgets), hx = out-of-pocket healthcare.
const px=v=>Math.round(v*CI().col),gx=v=>Math.round(v*Math.sqrt(CI().col)),hx=v=>Math.round(v*CI().hc*CI().col);
const C=()=>{const c=S.c;if(c&&c.country!==APPLIED)applyCountry();return c};
// Rescales the price/wage tables for the country the character lives in (always from the untouched base copy).
/** Scale a fixed event money amount by the average of the local price and wage levels. */
function evm(v){const I=CI(),f=(I.col+I.inc)/2;if(!v||f===1)return v;const a=Math.abs(v),u=a<20?1:a<100?5:a<1000?10:a<10000?50:100;return Math.max(1,Math.round(a*f/u)*u)*Math.sign(v)}
function evt(s){return s.replace(/\$(\d[\d,]*)/g,(m,n)=>money(evm(+n.replace(/,/g,""))))}
function applyCountry(){const c=S&&S.c;if(!c)return;const I=CI(),k=c.country||"United States";
 if(!BASE0)BASE0=JSON.parse(JSON.stringify({HOMES,HOME_STD,HOME_LUX,CAR_LOW,CARS,BIKES,INSTR,SHOP,ACCS,SALON,SURGERIES,DIETS,DRINK,PETS,PET_COST_RANGE,TRIPS,GIGS,PROGRAMS,JOBS:typeof JOBS!=="undefined"?JOBS.map(j=>j.salary):[]}));
 const B=BASE0,col=I.col,g=Math.sqrt(col),r=(v,n)=>v<=0?0:Math.max(n,Math.round(v/n)*n);
 for(const h in HOMES){if(B.HOMES[h].rent)HOMES[h].rent=r(B.HOMES[h].rent*col,10);if(B.HOMES[h].price)HOMES[h].price=r(B.HOMES[h].price*col,1000)}
 for(const L of[["HOME_STD",HOME_STD],["HOME_LUX",HOME_LUX]])L[1].forEach((t,i)=>{t[2]=r(B[L[0]][i][2]*col,1000);t[3]=r(B[L[0]][i][3]*col,1000)});
 CAR_LOW.forEach((t,i)=>{t[1]=r(B.CAR_LOW[i][1]*g,100)});for(const id in CARS)CARS[id].price=r(B.CARS[id].price*g,100);
 for(const n of["BIKES","INSTR"])eval(n).forEach((t,i)=>{t[1]=r(B[n][i][1]*g,5);t[2]=r(B[n][i][2]*g,5)});
 for(const n of["SHOP","ACCS"])for(const id in eval(n))eval(n)[id].cost=r(B[n][id].cost*g,5);
 for(const id in SALON)SALON[id].cost=r(B.SALON[id].cost*col,5);
 for(const id in SURGERIES)SURGERIES[id].cost=r(B.SURGERIES[id].cost*g,100);
 for(const id in DIETS)DIETS[id].food=r(B.DIETS[id].food*col,50);
 for(const id in DRINK)DRINK[id].cost=Math.round(B.DRINK[id].cost*col);
 for(const id in PETS){PETS[id].cost=r(B.PETS[id].cost*col,5);PETS[id].mo=r(B.PETS[id].mo*col,1)}
 for(const id in PET_COST_RANGE)PET_COST_RANGE[id]=B.PET_COST_RANGE[id].map(v=>r(v*col,10));
 for(const kk in TRIPS)for(const o in TRIPS[kk].opts)if(TRIPS[kk].opts[o].base!=null)TRIPS[kk].opts[o].base=r(B.TRIPS[kk].opts[o].base*g,50);
 GIGS.forEach((x,i)=>{x.pay=[Math.max(2,Math.round(B.GIGS[i].pay[0]*I.inc)),Math.max(4,Math.round(B.GIGS[i].pay[1]*I.inc))];x.rate=B.GIGS[i].rate.replace(/\$(\d+(?:\.\d+)?)/,(m,n)=>"$"+(+n*I.inc<1?(+n*I.inc).toFixed(2):Math.max(1,Math.round(+n*I.inc))))});
 for(const id in PROGRAMS)PROGRAMS[id].tuition=r(B.PROGRAMS[id].tuition*I.tu,100);
 if(typeof JOBS!=="undefined")JOBS.forEach((j,i)=>{if(B.JOBS[i]!=null)j.salary=r(B.JOBS[i]*I.inc,100)});
 if(typeof EVENTS!=="undefined"){if(BASE0.EV===undefined)BASE0.EV=JSON.stringify(EVENTS);const f=(col+I.inc)/2,base=JSON.parse(BASE0.EV);
  const rn=v=>{const a=Math.abs(v),u=a<20?1:a<100?5:a<1000?10:a<10000?50:100;return Math.max(1,Math.round(a*f/u)*u)*Math.sign(v)};
  const walk=o=>{if(typeof o==="string")return f===1?o:o.replace(/\$(\d[\d,]*)/g,(m,n)=>"$"+grp(rn(+n.replace(/,/g,""))));if(Array.isArray(o))return o.map(walk);
   if(o&&typeof o==="object"){const r={};for(const k in o)r[k]=f!==1&&(k==="money"||k==="minMoney"||k==="maxMoney")&&typeof o[k]==="number"?rn(o[k]):walk(o[k]);return r}return o};
  EVENTS.length=0;base.map(walk).forEach(e=>EVENTS.push(e))}
 if(APPLIED!==null){S.market=null;if(c.yr){c.yr.list=null;c.yr.ptl=null;c.yr.rec=null}}
 APPLIED=k}
const alive=()=>C().people.filter(p=>p.alive);
const ppl=rel=>alive().filter(p=>p.rel===rel);
const partner=()=>alive().find(p=>p.rel==="partner"||p.rel==="spouse");
const parents=()=>alive().filter(p=>p.rel==="mother"||p.rel==="father");
const pets=()=>ppl("pet");
const hasCond=id=>C().conds.includes(id);
const inSchool=()=>["elementary","middle","high"].includes(C().ed.stage);
const inCollege=()=>C().ed.stage==="college";
const inPrison=()=>!!C().prison;
const isFamily=r=>["mother","father","sibling","child"].includes(r);
const isRomantic=r=>r==="partner"||r==="spouse";
function relLabel(p){const m=p.g==="male";if(p.rel==="pet")return p.breed||cap(p.species);
 return{mother:"Mother",father:"Father",sibling:m?"Brother":"Sister",partner:m?"Boyfriend":"Girlfriend",spouse:m?"Husband":"Wife",friend:"Friend",cast:"Industry contact",boss:"Supervisor",coworker:"Coworker",classmate:"Classmate",tenant:"Tenant",teacher:p.occ||"Teacher",child:m?"Son":"Daughter"}[p.rel]}
const initials=(f,l)=>((f||"?")[0]+((l||"")[0]||"")).toUpperCase();
function add(k,v){const c=C();if(k in c.st)c.st[k]=clamp(c.st[k]+v);else if(k==="fitness")c.fit=clamp(c.fit+v);else if(k==="stress")c.stress=clamp(c.stress+v);else if(k==="karma")c.karma=clamp(c.karma+v)}
function closer(id,d){const p=person(id);if(p)p.close=clamp(p.close+d)}
const person=id=>C().people.find(p=>p.id===id)||((C().job&&C().job.team)||[]).find(p=>p.id===id)||(C().ed.mates||[]).find(p=>p.id===id)||(C().ed.staff||[]).find(p=>p.id===id)||((C().props||[]).map(q=>q.tn).find(t=>t&&t.id===id));
const jobTitle=j=>j.titles[Math.min(j.level,j.titles.length-1)];
const canPromote=j=>j.level<j.titles.length-1;
const homeInfo=()=>HOMES[C().home.type];
const fullTime=()=>C().job&&!C().job.partTime;
const homeEquity=()=>{const h=C().home;return homeInfo().kind==="own"?Math.round(h.value-h.mortgage):0};
const homeName=()=>C().home.name||homeInfo().name;
const carInfo=k=>k.name?k:CARS[k.id];
const dropCar=()=>{const c=C(),i=(c.cars||[]).findIndex(k=>!k.stored);c.car=i>=0?c.cars.splice(i,1)[0]:null};
const allCars=()=>{const c=C();return[...(c.car?[c.car]:[]),...(c.cars||[])]};
const propsEquity=()=>(C().props||[]).reduce((s,p)=>s+Math.round(p.value-p.mortgage),0);
const garageValue=()=>(C().garage||[]).reduce((s,g)=>s+g.value,0);
const upkeepOf=p=>Math.round(p.value*(.0008+(100-clamp(p.cond??60))*.000012));
const propertyTax=p=>Math.round(p.value*CI().ptax);
const rentOf=p=>p.tn?p.tn.rent*12:(p.rented===false?0:Math.round(p.value*.10*Math.sqrt(Math.max(25,p.cond??60)/100)));
const netWorth=()=>{const c=C();return Math.round(c.money+invAll()+bizStake(c.biz||null)+pcoWorth(c.pco||null)+homeEquity()+propsEquity()+garageValue()+luxWorth(c)+allCars().reduce((s,k)=>s+(k.stolen?fenceValue(k):k.value-(k.loan||0)),0)+c.items.reduce((s,i)=>s+itemValue(i),0)-c.loan-(c.loans||[]).reduce((s,l)=>s+l.bal,0))};
const highestDegree=()=>C().ed.degrees.reduce((b,d)=>!b||d.level>=b.level?d:b,null);
const degLabel=d=>["associate","bachelor","master"].includes(d.id)?`${d.name} in ${d.field}`:d.name;
const eduLevel=()=>{const c=C(),t=highestDegree();return t?t.level:c.ed.diploma?1:0};
const hasDeg=id=>C().ed.degrees.some(d=>d.id===id);
const hasLic=k=>k==="driver"?C().license:!!C().lic[k];
// Acting and running a company count as work, just like a regular job.
const actorWorking=()=>{const c=C(),a=c.actor;return !!a&&!c.retired&&!!(a.film||a.show||a.credits.some(x=>x.role!=="Extra"&&x.age>=c.age-1))};
const hasWork=()=>!!(C().job||C().biz&&!C().biz.run||actorWorking()||dirWorking()||musWorking()||C().pco&&!C().retired||polIn()||athActive()||prdActive()||modlActive()||astActive());
function wealthTier(){const n=netWorth();return n<0?"In debt":n<2000?"Broke":n<25000?"Scraping by":n<150000?"Comfortable":n<750000?"Well off":n<5e6?"Wealthy":n<5e7?"Filthy rich":"Mogul"}
function occupation(){const c=C();
 if(c.prison)return"Inmate";
 if(c.actor?.show)return c.actor.show.part+" in "+c.actor.show.title;
 if(c.actor?.film)return c.actor.film.part+" in "+c.actor.film.title;
 if(!c.retired&&(c.dir?.proj?.tier||!c.job&&!c.biz&&dirWorking()))return dirTitle();
 if(!c.retired&&c.actor?.credits.some(x=>x.role!=="Extra"&&(x.age===c.age||!c.job&&x.age===c.age-1)))return c.actor.renown>=50?"Famous Actor":"Actor";
 if(c.biz&&!c.biz.run)return"CEO of "+c.biz.name;
 if(c.pco&&!c.retired&&!c.job)return"Film Producer";
 if(polIn())return polName(c.pol.office);
 if(athActive())return athTitle();
 if(astActive())return astTitle();
 if(husActive()&&!c.job&&!inSchool()&&c.hust.days)return"Street Hustler";
 if(prdActive()&&!c.job)return"Music Producer";
 if(modlActive()&&!c.job)return"Model";
 if(musWorking()&&(!c.job||c.mus.pop>=45)&&!c.biz)return musTitle();
 if(c.job&&(!c.job.partTime||!inSchool()))return jobTitle(c.job);
 if(c.biz&&!c.retired)return"Owner of "+c.biz.name;
 if(c.retired)return"Retired";
 if(inSchool()||inCollege())return"Student";
 if(c.age<5)return c.age<2?"Baby":"Toddler";
 if(c.job)return jobTitle(c.job);
 if(c.social&&c.social.ft)return creatorTitle();
 return"Unemployed"}
function recordJob(j){const c=C();if(!j)return;(c.jobHist=c.jobHist||[]).push({t:jobTitle(j),emp:j.emp||"",from:j.since??c.age,to:c.age});if(c.jobHist.length>40)c.jobHist.shift()}
function endJob(){const c=C();recordJob(c.job);c.job=null}
function logCrime(n){const c=C();(c.crimeLog=c.crimeLog||[]).push({n,age:c.age,res:""});if(c.crimeLog.length>40)c.crimeLog.shift()}
function crimeResult(r){const l=(C().crimeLog||[]);if(l.length)l[l.length-1].res=r}
function eduSummary(){const e=C().ed;
 if(e.stage==="college"){const P=PROGRAMS[e.program||"university"];return`${P.name}${e.major||P.field?" ("+(P.field||e.major)+")":""}`}
 if(inSchool())return STAGE[e.stage];
 const top=highestDegree();if(top)return degLabel(top);
 if(e.diploma)return"High school diploma";if(e.dropped)return"Dropped out";
 return C().age<5?"Not in school yet":"No diploma"}
const STAGE={none:"Not in school",elementary:"Elementary School",middle:"Middle School",high:"High School",college:"College",finished:"Done with school"};

// Everyone you've ever dated or married, for the gravestone's "Lovers" count.
function noteLovers(){const c=C();if(!c||!c.people)return;const L=c.loves||(c.loves=[]);c.people.forEach(p=>{if((p.rel==="partner"||p.rel==="spouse")&&!L.includes(p.id))L.push(p.id)})}
function write(text,detail,age){noteLovers();if(!text)return;const a=age??C().age;let y=S.log[S.log.length-1];if(!y||y.age!==a){y={age:a,e:[]};S.log.push(y)}y.e.push(detail?[text,detail]:[text])}
// ----- Personality: traits shaped by how you react in prompts, and memories that echo later -----
const TRAITS={calm:"Calm",temper:"Temper",bravery:"Bravery",kindness:"Kindness",honesty:"Honesty"};
const TRAIT_WORDS={calm:["Hot-wired","Jumpy","Steady","Calm","Zen"],temper:["Placid","Easygoing","Average","Short fuse","Explosive"],bravery:["Timid","Cautious","Average","Bold","Fearless"],kindness:["Selfish","Reserved","Average","Kind","Generous"],honesty:["Fibber","Bends the truth","Average","Honest","Painfully honest"]};
const trait=k=>((C().traits||{})[k])??50;
const traitWord=(k,v)=>TRAIT_WORDS[k][v<25?0:v<45?1:v<=55?2:v<75?3:4];
function addTrait(k,v){const c=C();if(!TRAITS[k])return;const t=c.traits||(c.traits={});t[k]=clamp((t[k]??50)+v)}
function diff(a,b){const out=[];
 for(const k in TRAITS){const d=((b.traits||{})[k]??50)-((a.traits||{})[k]??50);if(d)out.push(signed(d)+" "+TRAITS[k])}
 for(const k of STATS){const d=b.st[k]-a.st[k];if(d)out.push(signed(d)+" "+cap(k))}
 if(b.fit!==a.fit)out.push(signed(b.fit-a.fit)+" Fitness");
 if(b.stress!==a.stress)out.push(signed(b.stress-a.stress)+" Stress");
 const m=Math.round(b.money-a.money);if(m)out.push(signedMoney(m));
 const old={};a.people.forEach(p=>old[p.id]=p);
 for(const p of b.people){const o=old[p.id];if(!o||!p.alive)continue;const d=p.close-o.close;if(d)out.push(p.first+" "+signed(d))}
 for(const c of b.conds)if(!a.conds.includes(c))out.push("Got "+CONDS[c].name.toLowerCase());
 for(const c of a.conds)if(!b.conds.includes(c))out.push("Cured "+CONDS[c].name.toLowerCase());
 return out.length?out.join(" · "):null}

let NK=null;
const nameKey=k=>k||NK||(S&&S.c&&S.c.country)||null;
function fname(g,k){const N=NAMES[nameKey(k)];return N?pick(g==="male"?N.m:N.f):pick(g==="male"?MALE:FEMALE)}
function lname(k){const N=NAMES[nameKey(k)];return N?pick(N.l):pick(LAST)}
// No two living brothers or sisters share a first name.
function kidName(g,taken=[]){const used=[...taken,...C().people.filter(p=>p.rel==="child"&&p.alive).map(p=>p.first)];let n=fname(g);for(let i=0;i<40&&used.includes(n);i++)n=fname(g);return n}
function mkPerson(rel,g,age,last,close){g=g||(ch(.5)?"male":"female");return{id:"p"+(S.nid++),first:rel==="child"&&C()?.people?kidName(g):fname(g),last:last||lname(),g,rel,age:Math.max(0,age),close,alive:true,looks:ri(15,95),smarts:ri(15,95),wealth:ri(10,90),crazy:ri(5,95)}}
// ---------- Inherited faces ----------
// dna is a person's 15 portrait picks: face, eyes, brows, ears, nose, mouth, hairstyle, shirt, beard, skin, hair color, eye color, cloth, graying, hair type (0 straight, 1 wavy, 2 coily).
// It is saved on the player and on everyone they know, so a face never changes afterward. These draws never touch the simulation RNG.
const DNA_MAX=[16,24,16,8,16,16,6,2,4,6,6,6,6,24],SKIN_ORDER=[2,4,0,5,1,3];//palette numbers from lightest to darkest
// What people of one background look like: weights for the six skin tones (lightest first), then hair colors, eye colors, hair types and, if set, eye shapes to draw from.
// Hair colors: 0 1 3 black, 5 dark brown, 4 brown, 6 blond, 2 red. Eye colors: 0 1 3 brown, 5 amber, 2 green, 4 blue.
const DARK_HAIR=[0,1,3],BROWN_EYES=[0,1,3];
const LOOKS_OF={
 nordic:{skin:[6,4,0,0,0,0],hair:[6,6,6,6,4,4,4,5,2],eye:[4,4,4,4,2,2,0,5],type:[0,0,0,1]},
 british:{skin:[5,5,0,0,0,0],hair:[4,4,4,4,5,5,6,6,2,0],eye:[4,4,4,2,2,0,3,5],type:[0,0,1]},
 irish:{skin:[7,3,0,0,0,0],hair:[4,4,4,5,5,6,2,2,0],eye:[4,4,4,2,2,2,0,5],type:[0,0,1]},
 european:{skin:[4,6,0,0,0,0],hair:[4,4,4,5,5,6,6,6,0],eye:[4,4,2,2,0,3,5],type:[0,0,0,1]},
 mediterranean:{skin:[1,6,3,0,0,0],hair:[5,5,5,4,4,0,0,1,6],eye:[0,0,3,3,5,2,4],type:[0,1,1]},
 mexican:{skin:[0,3,6,3,0,0],hair:[...DARK_HAIR,5],eye:[...BROWN_EYES,5],type:[0,0,1]},
 brazilian:{skin:[1,3,3,2,1,1],hair:[...DARK_HAIR,5,5,4],eye:[...BROWN_EYES,5],type:[0,1,1]},
 eastAsian:{skin:[3,6,2,0,0,0],hair:DARK_HAIR,eye:BROWN_EYES,type:[0],eyes:[1,2,3,9,12,20]},
 malay:{skin:[0,2,6,2,0,0],hair:DARK_HAIR,eye:BROWN_EYES,type:[0,0,0,1],eyes:[1,3,8,12,17,20]},
 southAsian:{skin:[0,1,4,4,1,0],hair:DARK_HAIR,eye:BROWN_EYES,type:[0,0,1]},
 arab:{skin:[0,4,5,1,0,0],hair:[...DARK_HAIR,5],eye:[...BROWN_EYES,5],type:[0,1,1]},
 egyptian:{skin:[0,2,5,3,0,0],hair:[...DARK_HAIR,5],eye:[...BROWN_EYES,5],type:[0,1,1]},
 african:{skin:[0,0,0,1,4,5],hair:DARK_HAIR,eye:BROWN_EYES,type:[2]},
 blackAmerican:{skin:[0,0,0,3,4,3],hair:DARK_HAIR,eye:BROWN_EYES,type:[2]},
 maori:{skin:[0,1,4,4,0,0],hair:[...DARK_HAIR,5],eye:BROWN_EYES,type:[0,1,1]}};
// Each country's usual backgrounds (listed more than once: more common), then names that point to another one.
const COUNTRY_LOOKS={"United States":[["british","european","british","blackAmerican"],{blackAmerican:["Jamal"]}],Canada:[["british","european"],{southAsian:["Singh"],eastAsian:["Lee"]}],
 "United Kingdom":[["british","british","british","british","british","british","british","blackAmerican"]],Ireland:[["irish"]],Australia:[["british"],{eastAsian:["Nguyen"]}],
 "New Zealand":[["british"],{maori:["Ngata","Tamati","Henare","Parata"]}],Germany:[["european"]],France:[["european","mediterranean"]],Spain:[["mediterranean"]],Italy:[["mediterranean"]],Netherlands:[["european","nordic"]],
 Sweden:[["nordic"]],Norway:[["nordic"]],Mexico:[["mexican"]],Brazil:[["brazilian"]],Argentina:[["mediterranean"]],Japan:[["eastAsian"]],"South Korea":[["eastAsian"]],China:[["eastAsian"]],India:[["southAsian"]],
 Singapore:[["eastAsian"],{malay:["Rahman","Abdullah"],southAsian:["Singh","Kumar"]}],"United Arab Emirates":[["arab"],{southAsian:["Khan","Hussain"]}],
 "South Africa":[["african"],{southAsian:["Naidoo","Pillay","Naicker"],european:["Botha","van der Merwe","Pretorius","Smith","Venter","du Plessis","Coetzee"]}],Nigeria:[["african"]],Egypt:[["egyptian"]],Kenya:[["african"]]};
// Named characters who are in no country's name list.
const NAMED_WOMEN=["Rae","Nia","Maren","Tess","Nell","Liora","Mina"],NAMED_MEN=["Leo","Ivo","Bram","Ari","Cato"];
const DAUGHTER_HAIR=[[3,4,3,4,3,3],[3,4,3,2,3,4],[2,5,2,5,4,3]],SON_HAIR=[[0,1,1,1,0,1],[1,1,2,0,1,2],[0,2,0,2,2,0]];
/** The hair art for a hairstyle pick. A face from before hair types keeps its old style, except that long hair and the bob are for women. */
const hairOf=(d,sex)=>d[14]==null?(sex==="female"?[2,3,3,4,4,5]:[0,1,1,2,0,2])[d[6]]:(sex==="female"?DAUGHTER_HAIR:SON_HAIR)[d[14]][d[6]];
function faceName(p){return p.first?[p.first,p.last].filter(Boolean).join(" "):p.name||p.nick||"Unknown"}
function faceDraws(text){let seed=2166136261;for(const b of unescape(encodeURIComponent(text.trim().normalize("NFC").replace(/[\ud800-\udfff]/gu,"\ufffd"))))seed=Math.imul(seed^b.charCodeAt(0),16777619);//UTF-8 bytes
 return n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}}
/** What a face is drawn from: the name, plus the id for a second person with the same name. */
function faceText(p){const name=faceName(p),same=S?.c?.people?.filter(x=>x.rel!=="pet"&&faceName(x)===name)||[];return p.id&&same.length>1&&same[0].id!==p.id?name+"|"+p.id:name}
function ownDna(p){const draw=faceDraws(faceText(p));return DNA_MAX.map(n=>draw(n))}
/** Male or female for someone known only by name. */
function sexOf(p){const s=p.g||p.gender||(p.nick?"male":"");if(s)return s;const name=faceName(p),f=name.split(" ")[0],here=NAMES[S?.c?.country],has=(L,k)=>L?.[k].some(n=>n===f||name.startsWith(n+" "));
 for(const L of [here,...Object.values(NAMES),{m:MALE,f:FEMALE},{m:NAMED_MEN,f:NAMED_WOMEN}]){const m=has(L,"m"),w=has(L,"f");if(m!==w)return m?"male":"female"}
 return faceDraws(name+"|sex")(2)?"male":"female"}
/** The background a name points to: the surname first, then the country the person lives in. */
function lookOf(p,draw){const name=faceName(p),here=p.country||S?.c?.country,ends=n=>name.endsWith(" "+n),homes=Object.keys(NAMES).filter(k=>NAMES[k].l.some(ends));
 const k=homes.includes(here)||!homes.length?here:homes[0],[usual,special]=COUNTRY_LOOKS[k]||COUNTRY_LOOKS["United States"],i=draw(usual.length);
 return LOOKS_OF[Object.keys(special||{}).find(g=>special[g].some(n=>ends(n)||name.startsWith(n+" ")))||usual[i]]}
/** The face of anyone who is not blood family: features from the name, coloring and hair from the background the name points to. An adopted child's surname says nothing, so theirs comes from the country. */
function cultureDna(p,adopted){const out=ownDna(p),draw=faceDraws(faceText(p)+"|look"),L=lookOf(adopted?{first:p.first,country:p.country}:p,draw),any=a=>a[draw(a.length)];
 let n=draw(L.skin.reduce((a,b)=>a+b,0)),r=0;while(n>=L.skin[r])n-=L.skin[r++];
 out[9]=SKIN_ORDER[r];out[10]=any(L.hair);out[11]=any(L.eye);out[14]=any(L.type);if(L.eyes)out[1]=any(L.eyes);else if(out[1]===2)out[1]=0;return out}
const skinRank=d=>SKIN_ORDER.indexOf(d[9]),hairType=d=>d[14]??(skinRank(d)>3?2:1),darkPick=(i,v)=>i===10?v!==2&&v!==6:v!==2&&v!==4;
/** A child of a and b: features from either parent or new ones, a skin tone between theirs, hair and eye color and hair type from one of them. With one known parent, coloring follows that parent. */
function childDna(p,a,b){const own=cultureDna(p),draw=faceDraws(faceName(p)+"|kin"),out=own.map((v,i)=>{if(i>5)return v;const r=draw(5);return r<2?a[i]:r<4&&b?b[i]:v}),o=b||a;
 const [lo,hi]=[skinRank(a),skinRank(o)].sort((x,y)=>x-y),r=(hi-lo)%2?lo+(hi-lo-1)/2+draw(2):(lo+hi)/2;out[9]=SKIN_ORDER[r];
 for(const i of [10,11]){const [x,y]=draw(2)?[a,o]:[o,a];out[i]=r>2&&!darkPick(i,x[i])?y[i]:x[i]}
 out[14]=hairType(draw(2)?a:o);return out}
/** A parent worked out from their child k: the two parents split the child's features, and their skin tones sit evenly around the child's. */
function parentDna(p,k,father){const own=cultureDna(p),draw=faceDraws(faceName(k)+"|parents"),out=own.map((v,i)=>i<6||i===10||i===11?(draw(2)===+father?k.dna[i]:v):v);
 const r=skinRank(k.dna),gap=draw(4)===0&&r>0&&r<5?(draw(2)===+father?1:-1):0;out[9]=SKIN_ORDER[r+gap];out[14]=hairType(k.dna);
 for(const i of [10,11])if(r+gap>2&&!darkPick(i,out[i]))out[i]=k.dna[i];return out}
/** Gives a face to the player and everyone they know who has none yet: new people, and saves from before faces were saved. */
function settleFaces(c){if(!c?.people)return;const line=S?.tree||[],last=line[line.length-1],played=p=>last&&/^(mother|father)$/.test(p.rel)&&faceName(p)===faceName(last);
 // Faces saved before looks followed names are drawn once more. The player, and a parent you once played, keep theirs.
 const redo=c.looksV!==2;if(redo){c.looksV=2;for(const p of c.people)if(!(p.dna&&played(p)))delete p.dna}
 if(!c.dna)c.dna=ownDna(c);
 const need=c.people.filter(p=>!p.dna&&p.rel!=="pet");
 for(const p of need)if(p.rel==="mother"||p.rel==="father")p.dna=parentDna(p,c,p.rel==="father");else if(p.rel!=="sibling"&&p.rel!=="child")p.dna=cultureDna(p);
 const par=father=>c.people.find(p=>p.rel===(father?"father":"mother"))?.dna||parentDna({name:faceName(c)+(father?"|father":"|mother")},c,father);
 const other=c.people.find(p=>p.rel==="spouse"&&p.alive)||c.people.find(p=>isRomantic(p.rel));
 for(const p of need)if(p.rel==="sibling")p.dna=childDna(p,par(false),par(true));else if(p.rel==="child")p.dna=wasAdopted(p)?cultureDna(p,true):childDna(p,c.dna,other?.dna);
 if(redo&&c.preg?.dna&&other)c.preg.dna=other.dna;
 for(const p of [...(c.ed?.mates||[]),...(c.ed?.staff||[]),...(c.job?.team||[]),...(c.props||[]).map(x=>x.tn),...(c.prison?.inmates||[]),...Object.values(c.staff||{}),c.pm])if(p&&!p.dna)p.dna=cultureDna(p);
 if(last&&!last.dna)for(let i=line.length-1,k=c;i>=0&&!line[i].dna;k=line[i--])line[i].dna=(k===c&&c.people.find(played)?.dna)||parentDna(line[i],k,line[i].g==="male")}
// The player's own face picks go into dna before the family is worked out from it, so everyone matches the chosen face.
const LOOK_SLOT={face:0,eyes:1,brows:2,skin:9,tone:10,eye:11};
function lookDna(p,look){const out=cultureDna(p);for(const k in LOOK_SLOT)if(look?.[k]!=null)out[LOOK_SLOT[k]]=look[k];return out}
// Older saves only say in the life story that a child was adopted.
function wasAdopted(p){const said=["You adopted "+p.first+",","adopted a baby son, "+p.first+"!","adopted a baby daughter, "+p.first+"!"];return S.log.some(y=>y.e.some(e=>{const t=Array.isArray(e)?e[0]:e;return typeof t==="string"&&said.some(s=>t.includes(s))}))}
const dnaOf=p=>{if(p&&!p.dna)settleFaces(C());return p?.dna};
function traitsOf(p){if(p.looks==null){p.looks=ri(20,90);p.smarts=ri(20,90);p.wealth=ri(10,80);p.crazy=ri(5,90)}return p}
function mkPet(species,o){o=o||{};const P=PETS[species];const br=o.breed||(PET_BREEDS[species]?pick(PET_BREEDS[species]):P.noun);
 return{id:"p"+(S.nid++),first:o.first||pick(PET_NAMES),last:"",g:o.g||(ch(.5)?"male":"female"),rel:"pet",species,breed:br,color:o.color||pick(PET_COLORS[species]||PET_COLORS.other),age:o.age||0,life:o.life||ri(P.life[0],P.life[1]),mo:o.mo||P.mo,pk:o.pk||null,close:ri(70,90),hl:o.hl??ri(55,95),hp:o.hp??ri(55,95),sm:o.sm??ri(20,90),cz:o.cz??ri(10,80),alive:true}}
const newYear=()=>({applied:[],asked:[],baby:false,dating:0,list:null,rested:false,lottery:0,promo:false});

// ---------- New life ----------
const DEFAULT_FAV=["s:licenses","g:mindbody","g:pets","g:salon","g:vacation"];
function freshState(){return{v:2,fav:DEFAULT_FAV.slice(),rng:(Math.random()*4294967296)|0,nid:1,log:[],pending:null,seen:{},lastAge:{},friendsMade:0,jobsHeld:0,peak:0,peakNet:0,yearsInPrison:0}}
function blankCharacter(){return{first:"",last:"",g:"male",city:"",born:"",age:0,st:{health:90,mood:70,smarts:50,charm:50,energy:100},money:0,
 ed:{stage:"none",grades:65,diploma:false,degree:null,major:null,year:0,dropped:false,degrees:[],program:null,school:null,years:4},job:null,retired:false,pension:0,people:[],conds:[],cit:null,visa:null,preg:null,record:0,caught:0,alive:true,cause:null,yr:newYear(),
 orient:"straight",fight:{w:0,l:0,rank:0,skill:0,earn:0},social:{followers:0,posts:0},country:"United States",props:[],garage:[],cars:[],iq:50,looks:50,learn:0,fit:55,stress:20,karma:50,wealth:"middle",surgery:0,calm:0,glow:0,
 habits:{diet:"normal",exercise:"none",sleep:"normal",smoke:false,drink:"none"},addict:{nicotine:0,alcohol:0,gambling:0},smokeYears:0,heavyYears:0,
 home:{type:"parents",value:0,mortgage:0,pay:0},car:null,license:false,invest:0,skills:{music:0,art:0,coding:0,cooking:0,sports:0,writing:0},
 prison:null,fugitive:false,finance:null,why:null,lic:{},exp:{},loan:0,loans:[],cred:{ok:0,miss:0},fresh:0,items:[]}}

// Stats the player can choose for a new life: [key, name, lowest, set]. Anything not chosen is left to chance.
const START_STATS=[["health","Health",10,(c,v)=>c.st.health=v],["mood","Mood",0,(c,v)=>c.st.mood=v],["smarts","Smarts",0,(c,v)=>c.iq=c.st.smarts=v],
 ["charm","Charm",0,(c,v)=>c.looks=c.st.charm=v],["fit","Fitness",0,(c,v)=>c.fit=v],["karma","Karma",0,(c,v)=>c.karma=v]];
function newLife(first,last,gender,opts){milSetup();opts=opts||{};
 const keepFav=S&&S.fav;S=freshState();if(keepFav)S.fav=keepFav;
 const clean=s=>(s||"").trim().slice(0,20)||null;
 const c=S.c=blankCharacter();
 c.g=gender||(ch(.5)?"male":"female");c.orient=(()=>{const r=rnd();return r<.86?"straight":r<.93?"gay":"bi"})();
 c.country=COUNTRIES[opts.country]?opts.country:pick(Object.keys(COUNTRIES));NK=c.country;c.cit=[c.country];c.last=clean(last)||lname(c.country);c.first=clean(first)||fname(c.g,c.country);c.city=c.born=(COUNTRIES[c.country].includes(opts.city)?opts.city:pick(COUNTRIES[c.country]));
 c.iq=ri(20,85);c.looks=ri(20,90);c.wealth=["poor","middle","rich"].includes(opts.wealth)?opts.wealth:wpick(["poor","middle","rich"],w=>({poor:30,middle:55,rich:15})[w]);
 c.st={health:ri(75,100),mood:ri(60,90),smarts:c.iq,charm:c.looks,energy:100};
 for(const [k,,lo,set] of START_STATS){const v=opts.stats?.[k];if(Number.isFinite(v))set(c,Math.max(lo,clamp(v)))}
 if(opts.look?.hair!=null)c.look={hair:opts.look.hair};
 if(ch(.04)){c.conds.push("asthma")}
 const momAge=ri(19,40);
 const mom=mkPerson("mother","female",momAge,c.last,ri(65,95)),dad=mkPerson("father","male",Math.max(19,momAge+ri(-3,7)),c.last,ri(55,92));
 c.people=[mom,dad];
 const n=momAge<22?0:wpick([0,1,2],i=>[45,40,15][i]);
 for(let i=0;i<n;i++)c.people.push(mkPerson("sibling",null,ri(1,Math.min(12,momAge-19)),c.last,ri(45,85)));
 S.log=[{age:0,e:[]}];
 const W={poor:"a family that struggles to make rent",middle:"a comfortable, middle-class family",rich:"a wealthy family"}[c.wealth];
 write(`You were born a ${c.g==="male"?"boy":"girl"} in ${c.city}, ${c.country}, into ${W}.`);
 write(`Your mother is ${mom.first} (${mom.age}) and your father is ${dad.first} (${dad.age}).`);
 const sibs=ppl("sibling").map(p=>`${relLabel(p).toLowerCase()} ${p.first} (${p.age})`);
 if(sibs.length)write(`You have an older ${list(sibs)}.`);
 if(hasCond("asthma"))write("You were born with asthma.");
 c.dna=lookDna(c,opts.look);settleFaces(c);c.why=factors();NK=null;
}

// Fill in any fields a saved game is missing (older versions).
function normalize(s){const c=s.c,b=blankCharacter();if(!c.country)c.country="United States";
 for(const k in b)if(!(k in c))c[k]=clone(b[k]);
 for(const k in b.ed)if(!(k in c.ed))c.ed[k]=clone(b.ed[k]);
 if(c.ed.degree&&!c.ed.degrees.length)c.ed.degrees.push({id:"bachelor",name:"Bachelor's degree",field:c.ed.degree,level:3});
 if(c.ed.stage==="college"&&!c.ed.program){c.ed.program="university";c.ed.years=4}
 if(c.car&&c.car.cond==null)c.car.cond=70;if(!c.cars)c.cars=[];
 if(!s.fav)s.fav=DEFAULT_FAV.slice();
 c.conds=c.conds.filter(id=>condAge(id,c.age)); // small children used to be able to get anxiety or depression
 repairActorNames(c.actor);settleFaces(c);payFix(c.biz);
 milSetup();if(s===S){milFix();bizUpkeep()}return s}
// Old saves (v1) get the new fields with sensible defaults.
function migrate(s){
 if(!s||!s.c)return null;
 if(s.v===2){S=s;normalize(s);return s}
 if(s.v!==1)return null;
 const base=blankCharacter(),c=s.c;
 for(const k in base)if(!(k in c))c[k]=clone(base[k]);
 c.born=c.born||c.city;c.iq=c.st.smarts;c.looks=c.st.charm;c.fit=50;
 if(c.age>=18)c.home={type:"studio",value:0,mortgage:0,pay:0};
 c.yr=Object.assign(newYear(),c.yr||{});
 if(c.job&&c.job.asked===undefined)c.job.asked=false;
 Object.assign(s,{v:2,peakNet:s.peak||0,yearsInPrison:0});
 if(s.pending&&!s.pending.kind)s.pending.kind="event";
 S=s;normalize(s);c.why=factors();return s}

// ---------- Why stats are what they are ----------
// Every stat drifts each year toward a target built from these factors.
function healthBase(a){if(a<40)return 88;if(a<60)return 88-tr((a-40)/2);if(a<80)return 78-(a-60);return Math.max(18,58-(a-80)*2)}
function energyBase(a){return a<40?100:Math.max(45,100-(a-40))}
const sum=f=>f.reduce((s,x)=>s+x[1],0);
function factors(){
 const c=C(),a=c.age,h=c.habits,F={};
 const adult=a>=18,kidsYoung=ppl("child").filter(k=>k.age<13).length,heavy=h.drink==="heavy";
 const p=partner(),friends=ppl("friend").length,home=homeInfo();
 // Fitness
 const fit=[[a<12?"Active childhood":"Exercise: "+EXERCISE[h.exercise].name,a<12?55:EXERCISE[h.exercise].fit]];
 if(a>30)fit.push(["Age",-Math.round((a-30)*.6)]);
 if(h.smoke)fit.push(["Smoking",-10]);if(heavy)fit.push(["Heavy drinking",-6]);
 if(h.diet==="junk")fit.push(["Junk food",-6]);if(h.diet==="healthy")fit.push(["Healthy diet",4]);
 if(hasCond("obesity"))fit.push(["Obesity",-10]);
 if(a>=12&&a<18&&inSchool())fit.push(["Gym class",10]);
 if(c.skills.sports>=40)fit.push(["Plays sports",6]);
 if(c.prison)fit.push(["Prison yard",5]);
 F.fitness=fit;
 // Stress
 const st=[["Baseline",15]];
 if(inSchool())st.push(["School",10]);if(inCollege())st.push(["College",18]);
 if(c.job){st.push([c.job.partTime?"Part-time job":"Full-time job",c.job.partTime?6:20]);if(c.job.perf<35)st.push(["Struggling at work",12])}
 if(c.dir?.proj&&!c.prison)st.push(dirShooting()?["Directing "+(c.dir.proj.tier?"a "+(c.dir.proj.tv?"show":"film"):"a short"),[4,10,14,20][c.dir.proj.tier]]:["Planning a film",c.dir.proj.tier?5:2]);
 if(c.biz&&!c.biz.run&&!c.prison)st.push(["Running a company",18+(c.biz.net<0?5:0)+(c.biz.capital<0?8:0)]);
 if((c.actor?.film||c.actor?.show)&&!c.prison)st.push(["On set",10]);
 if(bothJobs())st.push(["Company and franchise at once",15]);
 if(adult&&c.money<0)st.push(["Debt",Math.min(25,8+Math.round(-c.money/5000))]);
 if(adult&&!hasWork()&&!c.biz&&!c.retired&&!inCollege()&&!c.prison&&c.money<20000)st.push(["Money worries",10]);
 if(kidsYoung)st.push(["Young kids",Math.min(15,kidsYoung*5)]);
 if(c.st.health<40)st.push(["Poor health",10]);
 if(c.prison)st.push(["Prison",30]);if(c.fugitive)st.push(["On the run",25]);
 if(home.kind==="none")st.push(["No home",25]);
 if(h.sleep==="short")st.push(["Too little sleep",10]);
 if(a>=12&&(h.exercise==="regular"||h.exercise==="intense"))st.push(["Exercise",-8]);
 if(c.retired)st.push(["Retired",-10]);
 if(c.addict.gambling>50)st.push(["Gambling problem",10]);
 if(hasCond("anxiety"))st.push(["Anxiety",12]);
 if(c.calm)st.push(["Recent relaxation",-c.calm]);
 F.stress=st;
 // Health
 const he=[["Age "+a,healthBase(a)]];
 he.push(["Fitness",Math.round((c.fit-50)/5)]);
 if(h.diet==="junk")he.push(["Junk food",-6]);if(h.diet==="healthy")he.push(["Healthy diet",4]);
 if(h.sleep==="short")he.push(["Too little sleep",-5]);
 if(h.smoke)he.push(["Smoking",-(5+Math.min(10,tr(c.smokeYears/5)))]);
 if(heavy)he.push(["Heavy drinking",-6]);
 if(c.stress>50)he.push(["Stress",-Math.round((c.stress-50)/5)]);
 for(const id of c.conds){const k=CONDS[id];if(k.h)he.push([k.name,-k.h*4])}
 if(home.kind==="none")he.push(["Living rough",-10]);
 if(c.prison)he.push(["Prison",-5]);
 if(c.skills.cooking>=50)he.push(["Good cook",3]);
 F.health=he;
 // Mood
 const mo=[["Baseline",55]];
 if(p){mo.push([p.rel==="spouse"?"Marriage":"Relationship",Math.round((p.close-50)/5)])}else if(a>=25)mo.push(["Single",-3]);
 const par=parents();if(a<25&&par.length){const avg=par.reduce((s,x)=>s+x.close,0)/par.length;mo.push(["Parents",Math.round((avg-50)/8)])}
 if(a>=6){if(friends===0)mo.push(["No friends",-6]);else if(friends>=3)mo.push(["Good friends",4]);else mo.push(["A few friends",1])}
 const kids=ppl("child");if(kids.length)mo.push(["Children",Math.min(6,kids.length*2)]);
 if(pets().length)mo.push(["Pets",Math.min(6,2+pets().length*2)]);
 if(adult&&c.money<0)mo.push(["In debt",-Math.min(12,6+Math.round(-c.money/20000))]);
 if(adult&&netWorth()>250000)mo.push(["Financial security",netWorth()>2e6?8:4]);
 if(adult&&!hasWork()&&!c.biz&&!c.retired&&!inCollege()&&!c.prison)mo.push(c.social&&c.social.ft?["Creator life",2]:["Unemployed",-8]);
 if(c.job&&!c.job.partTime)mo.push(["Job",c.job.perf>=70?4:c.job.perf<35?-5:1]);
 if(c.biz&&!c.biz.run)mo.push(["Your company",c.biz.perf>=70?4:c.biz.perf<35?-5:1]);else if(!c.job&&dirWorking())mo.push(["Directing career",c.dir.cold>=2?-5:c.dir.rep>=70?4:1]);else if(!c.job&&actorWorking())mo.push(["Acting career",actRep(c.actor)>=75?4:actRep(c.actor)<35?-5:1]);
 if(c.st.health<45)mo.push(["Poor health",-Math.round((45-c.st.health)/3)]);
 for(const id of c.conds){const k=CONDS[id];if(k.m)mo.push([k.name,-k.m])}
 if(adult||home.kind!=="parents")mo.push(["Home: "+homeName(),home.mood+(home.kind==="parents"&&a>=25?-4:0)+(c.home.cond!=null&&home.kind==="own"?Math.round((c.home.cond-60)/25):0)]);
 if(c.car&&carInfo(c.car).mood)mo.push([carInfo(c.car).name,carInfo(c.car).mood]);
 if(c.garage&&c.garage.length)mo.push(["Toys: "+c.garage.length,Math.min(6,c.garage.length*2)]);
 if(a>=12){if(h.exercise==="regular"||h.exercise==="intense")mo.push(["Exercise",4]);if(h.sleep==="short")mo.push(["Too little sleep",-5]);if(heavy)mo.push(["Heavy drinking",-4])}
 if(c.addict.nicotine>60&&!h.smoke)mo.push(["Cravings",-4]);
 if(c.stress>40)mo.push(["Stress",-Math.round((c.stress-40)/4)]);
 if(c.prison)mo.push(["Prison",-20]);
 if(c.karma>=75)mo.push(["Good deeds",3]);
 if(trait("calm")>=65)mo.push(["Calm nature",2]);if(trait("temper")>=70)mo.push(["Short temper",-2]);
 if(c.glow)mo.push(["Recent good times",c.glow]);
 F.mood=mo;
 // Charm
 const chm=[["Natural charm",c.looks]];
 chm.push(["Fitness",Math.round((c.fit-50)/6)]);
 if(a>40)chm.push(["Age",-Math.round((a-40)/3)]);
 if(h.smoke)chm.push(["Smoking",-3]);if(heavy)chm.push(["Heavy drinking",-3]);
 if(h.diet==="healthy")chm.push(["Healthy diet",2]);if(h.sleep==="short")chm.push(["Tired look",-2]);
 if(friends>=3)chm.push(["Social life",3]);
 if(c.skills.music>=40)chm.push(["Musician",3]);
 if(c.surgery)chm.push(["Cosmetic work",c.surgery]);
 if(c.fresh)chm.push(["Fresh look",c.fresh]);
 if(hasCond("acne"))chm.push(["Acne",-4]);if(hasCond("obesity"))chm.push(["Obesity",-4]);
 if(home.kind==="none")chm.push(["Living rough",-10]);
 if(c.prison)chm.push(["Prison",-5]);
 F.charm=chm;
 // Smarts
 const sm=[["Natural ability",c.iq],["Learning",Math.round(c.learn*.6)]];
 if(c.ed.diploma)sm.push(["Diploma",3]);{const t=highestDegree();if(t)sm.push([t.name,t.level>=4?10:t.level===3?8:4])}
 if(a>65)sm.push(["Aging",-Math.round((a-65)/2)]);
 if(heavy)sm.push(["Heavy drinking",-4]);
 if(hasCond("dementia"))sm.push(["Dementia",-20]);
 F.smarts=sm;
 // Energy (the yearly action budget)
 const en=[["Age "+a,energyBase(a)],["Fitness",Math.round((c.fit-50)/5)]];
 if(c.job)en.push([c.job.partTime?"Part-time job":"Full-time job",c.job.partTime?-5:-15]);
 if(c.biz&&!c.biz.run&&!c.prison)en.push(["Running a company",-15]);if((c.actor?.film||c.actor?.show)&&!c.prison)en.push(["On set",-5]);if(dirShooting()&&!c.prison)en.push(["Directing",[-3,-7,-9,-12][c.dir.proj.tier]]);
 if(inSchool()||inCollege())en.push(["School",-10]);
 if(kidsYoung)en.push(["Young kids",-Math.min(15,kidsYoung*5)]);
 if(c.stress>60)en.push(["Stress",-Math.round((c.stress-60)/2)]);
 for(const id of c.conds){const k=CONDS[id];if(k.e)en.push([k.name,-k.e])}
 if(h.sleep==="short")en.push(["Less sleep, more hours",10]);
 if(heavy)en.push(["Hangovers",-8]);
 if(c.st.health<40)en.push(["Poor health",-10]);
 F.energy=en;
 const T={};for(const k in F)T[k]=clamp(sum(F[k]));
 return{F,T};
}

// ---------- Stats shape the life ----------
// LINKS is the one place that says what each stat does. Each part of life lists the stats behind it and how strongly each one counts,
// from -1 to 1. The Me screen reads the same table to show the player. Third entry: true when more of it is bad.
const STAT_MID={health:80,mood:60,smarts:50,charm:50,fitness:45,stress:35,energy:75,karma:50,popularity:35};
const LINKS={
 friends:["Making friends",{charm:.35,smarts:.1,karma:.15,mood:.15,energy:.1,stress:-.1}],
 keep:["Keeping friends and family close",{karma:.25,mood:.2,charm:.15,stress:-.3}],
 popular:["Popularity at school and work",{charm:.45,smarts:.2,fitness:.15,mood:.15,karma:.1,stress:-.05}],
 love:["Dates and romance",{charm:.4,fitness:.2,mood:.15,smarts:.1,karma:.1,health:.05}],
 grades:["School grades",{smarts:.6,mood:.15,health:.1,energy:.1,stress:-.2}],
 hired:["Getting hired",{smarts:.35,charm:.25,mood:.1,karma:.1,fitness:.05,health:.05}],
 promo:["Raises and promotions",{charm:.25,smarts:.15,karma:.1,mood:.1,stress:-.1}],
 work:["Doing well at work",{health:.2,mood:.15,energy:.15,stress:-.25}],
 ill:["Getting sick",{health:-.35,fitness:-.2,mood:-.1,stress:.25},true],
 death:["Risk of dying",{health:-.25,fitness:-.15,stress:.1},true],
 trouble:["Bad luck",{karma:-.35,energy:-.1,smarts:-.1,stress:.1},true],
 court:["Luck in court",{smarts:.25,charm:.2,karma:.2}],
 invest:["Investing",{smarts:.3,stress:-.1}]};
const statNow=k=>{const c=C();return k==="fitness"?c.fit:k==="stress"?c.stress:k==="karma"?c.karma:k==="popularity"?crowd():c.st[k]};
/** What is ordinary at this age: a fit and healthy 80-year-old is judged against other 80-year-olds. */
const statMid=k=>{const a=C().age;return k==="health"?Math.min(80,healthBase(a)-8):k==="energy"?Math.min(75,energyBase(a)-25):k==="fitness"?Math.max(15,45-Math.max(0,a-30)*.6):STAT_MID[k]};
/** How far a stat is from ordinary: 0 is average, 1 is as high as it goes, -1 as low. */
const edge=k=>{const v=statNow(k),m=statMid(k);return v>=m?(v-m)/(100-m):(v-m)/m};
/** What actually drives the job: strong backs for hands-on work, charm for dealing with people, smarts for the rest. */
const JOB_STATS={military:{fitness:.2,smarts:.1},public:{fitness:.15,smarts:.15},trades:{fitness:.15,smarts:.15},retail:{charm:.2,smarts:.1},office:{charm:.15,smarts:.15},arts:{charm:.2,smarts:.1},special:{charm:.2,fitness:.1},starter:{charm:.15,smarts:.15},education:{smarts:.2,charm:.1},legal:{smarts:.2,charm:.1}};
const linkStats=k=>k==="work"?{...LINKS.work[1],...(JOB_STATS[C().job?.sector]||{smarts:.3})}:LINKS[k][1];
/** The pull of all the stats on one part of life, about -1 to 1. Being both good-looking and bright counts for more than either alone. */
function pull(k){let n=0;const L=linkStats(k);for(const s in L)n+=L[s]*edge(s);if(k==="popular"||k==="friends")n+=.2*Math.max(0,Math.min(edge("charm"),edge("smarts")));return Math.max(-1,Math.min(1,n))}
/** 1 for an ordinary person, up to 1+size for the best stats and 1-size for the worst. */
const swing=(k,size=1)=>1+size*pull(k);
/** Rounds a small number up or down at random, so a tenth of a point still counts over the years. */
const drift=n=>Math.floor(n+rnd());
/** How fast a new skill sinks in, by age: half as fast again for a child, normal at 28, then slower every year. It never reaches zero. */
const LEARN=[[0,1.5],[14,1.5],[20,1.25],[28,1],[40,.75],[55,.5],[70,.3],[85,.2]];
const learnMul=(a=C().age)=>{const i=LEARN.findIndex(x=>x[0]>a);if(i<0)return .2;const[p,q]=LEARN[i-1],[r,s]=LEARN[i];return q+(s-q)*(a-p)/(r-p)};
/** What n points of practice really teach at this age. */
const learnGain=n=>{const x=n*learnMul();return Number.isInteger(x)?x:drift(x)};
/** Practice on anything with a skill (acting, directing, fighting), up to a cap. Returns the points gained. */
function learnTo(o,n,top=100,key="skill"){const was=o[key]||0;if(was<top)o[key]=Math.min(top,was+learnGain(n));return(o[key]||0)-was}
/** The gain to promise on a prompt, such as "+9" or "+4 to +5". */
const learnText=n=>{const x=Math.round(n*learnMul()*100)/100,a=Math.floor(x),b=Math.ceil(x);return a===b?"+"+a:a?"+"+a+" to +"+b:"Up to +"+b};
const learnWord=(a=C().age)=>{const m=learnMul(a);return m>=1.35?"Very fast":m>1.05?"Fast":m>=.9?"Normal":m>=.6?"A little slow":m>=.35?"Slow":"Very slow"};
/** Said after a class that taught nothing. */
const LEARN_NONE="Nothing new stuck this time. It takes more practice at your age.";
/** How liked you are where you spend your days, 0 to 100. */
const crowd=()=>inSchool()||inCollege()?schoolPop():C().job?popularity():STAT_MID.popularity;
/** Whether a part of life matters yet: no job worries for a six-year-old. */
const linkOn=id=>{const c=C(),s=inSchool()||inCollege();return id==="grades"?s:id==="popular"?s||!!c.job:id==="work"||id==="promo"?!!c.job:id==="hired"||id==="love"?c.age>=14:id==="invest"||id==="court"?c.age>=18:true};
/** What one stat is doing for the player right now, for the Me screen: [part of life, words, good or bad]. */
function statDoes(k){const e=edge(k),out=[];
 for(const id in LINKS){const w=linkStats(id)[k];if(!w||!linkOn(id))continue;
  const n=w*e,a=Math.abs(n),good=(n>0)!==!!LINKS[id][2];out.push([LINKS[id][0],a<.03?"No effect":(LINKS[id][2]?(n>0?"More likely":"Less likely"):(n>0?"Helps":"Hurts"))+(a>=.15?LINKS[id][2]?", a lot":" a lot":a<.07?", a little":""),a<.03?0:good?1:-1])}
 return out}
// An event's "lean" says which stats make it come up more (or, below 0, less) often.
function leanMul(e){let m=1;for(const k in e.lean||{})m*=Math.max(.15,1+e.lean[k]*edge(k));return Math.min(3,m)}
/** The odds of a risky choice: a choice's "stat" moves them by up to 25 points either way. */
const choiceOdds=x=>x.chance==null?1:x.stat?Math.max(.05,Math.min(.97,x.chance+.25*edge(x.stat))):x.chance;
/** The small line on a choice button when one of your stats opened it up or changes its odds. */
function choiceNote(x){const r=x.only&&x.requires?.minStats;if(r)return"Thanks to your "+Object.keys(r).join(" and ");
 if(x.chance==null||!x.stat)return"";const e=edge(x.stat);return Math.abs(e)<.3?"":`Your ${x.stat} ${e>0?"help":"hurt"}${x.stat==="smarts"?"":"s"} here`}

// ---------- Aging ----------
function mortality(a){if(a<1)return.002;if(a<50)return.0006;return.0012*Math.exp((a-50)/9.5)}

const takePrompts=()=>{const r=[S.pending,...(S.pq||[])].filter(Boolean);S.pending=null;S.pq=[];return r};
// ---------- News cards ----------
// Anything major that happens by itself at a birthday gets a card, so nothing big turns up only in the life story.
// tell(topic, line, options) writes the line and, while a year is passing, puts it on that topic's card.
// Options: d: the small detail line, h: card title, p: how big the news is (the biggest leads), tone, ic: icon, who: people to show,
// b: words for the card if they differ from the line ("" for none), row/rows/meters: facts to list, soft: only shown if the topic has a card anyway.
let NEWS=null;
const NEWS_CAT={family:"Family",health:"Health",work:"Work",school:"School",home:"Money & home",law:"Justice",act:"Acting",biz:"Business",inv:"Investing"};
const NEWS_ICON={family:"heart",health:"cross",work:"briefcase",school:"school",home:"home",law:"lock",act:"film",biz:"briefcase",inv:"chart"};
function tell(g,t,o={}){write(t,o.d);if(NEWS)NEWS.push({g,t,p:50,...o})}
function newsCard(L){const top=L[0],works=L.filter(n=>n.film),many=works.length>1,words=L.map(n=>n.b??n.t).filter(Boolean);
 // A business year with good and bad in it says both in the title; good news never hides the bad.
 const good=L.find(n=>n.tone==="yes"),bad=L.find(n=>n.tone==="no"&&!n.minor),mix=top.g==="biz"&&good&&bad;
 return{kicker:top.k||NEWS_CAT[top.g],icon:top.ic||NEWS_ICON[top.g],title:mix&&good.h&&(bad.s||bad.h)?good.h+", but "+(bad.s||bad.h.charAt(0).toLowerCase()+bad.h.slice(1)):top.h||L.find(n=>n.h)?.h||top.k||NEWS_CAT[top.g],tone:mix?"":top.tone||"",body:[...words,...new Set(L.map(n=>n.foot).filter(Boolean))].join("\n\n"),
  rows:L.flatMap(n=>n.film&&many?[[n.film,n.sum]]:n.row?[n.row]:n.rows||[]),meters:many?null:L.find(n=>n.meters)?.meters,folks:L.flatMap(n=>n.who||[]).filter(p=>p.rel!=="pet").slice(0,4)}}
/** One card per topic. Two at most, one if there are already two prompts this year; if several topics are left over they share a card. */
function newsCards(prompts){const all=NEWS||[],c=C();NEWS=null;if(!all.length||!c.alive)return;
 // A baby born this year gets its family face before it goes on the card.
 settleFaces(c);for(const q of all.flatMap(n=>n.who||[]))if(!q.dna)q.dna=c.people.find(x=>x.id===q.id)?.dna;
 const annual=all.filter(n=>n.annualBrief&&c.biz).map(n=>newsCard([n]));
 const has=(k,id)=>prompts.some(p=>p.kind===k&&(!id||p.ctx?.id===id)),by={};
 for(const n of all){
  if(n.annualBrief)continue;
  // The interview about a film shows how it did, and an offer or a bad quarter that has its own prompt isn't told twice.
  const tour=n.film&&prompts.find(p=>["carpet","pressTour"].includes(p.kind)&&p.ctx?.t===n.film);if(tour){tour.rows=[...(tour.rows||[]),...n.brief];continue}
  if(n.offer&&has("reboot")||n.qtr&&has("bizev","qtr")||n.rep&&!c.biz)continue;
  (by[n.g]||(by[n.g]=[])).push(n)}
 const L=Object.values(by).filter(G=>G.some(n=>!n.soft)).map(G=>G.sort((x,y)=>y.p-x.p)).sort((x,y)=>y[0].p-x[0].p),room=Math.max(0,(prompts.length>1?1:2)-annual.length),own=L.length<=room+1?L:L.slice(0,room),rest=L.slice(own.length),cards=own.map(newsCard);
 if(rest.length)cards.push({kicker:"Your year",icon:"doc",title:"Also this year",tone:"",body:rest.flatMap(G=>G.filter(n=>!n.soft&&!n.row).slice(0,3).map(n=>n.t)).join("\n\n"),rows:[],folks:[]});
 NOTICES.unshift(...annual,...cards)}

function ageUp(){const c=C();if(!c.alive||S.pending)return;if(zeroHealth())return;const oldFame=fame();NEWS=[];
 c.age++;c.yr=newYear();if(c.age>=16&&c.held&&c.held.length){const h=c.held;c.held=[];if(!c.car){const i=h.findIndex(k=>!k.stored);if(i>=0)c.car=h.splice(i,1)[0]}c.cars=(c.cars||[]).concat(h);write("The cars your parent left you are finally yours to drive.")}S.log.push({age:c.age,e:[]});
 // Career prompts are held back so ordinary life still happens in the same year.
 const held=[];dirYear();held.push(...takePrompts());actorAnnual();held.push(...takePrompts());bizYear();held.push(...takePrompts());judYear();held.push(...takePrompts());musYear();held.push(...takePrompts());polYear();held.push(...takePrompts());athYear();held.push(...takePrompts());prdYear();held.push(...takePrompts());modlYear();held.push(...takePrompts());astYear();held.push(...takePrompts());husYear();held.push(...takePrompts());dlrYear();held.push(...takePrompts());mobYear();held.push(...takePrompts());luxEvents();held.push(...takePrompts());pcoYear();held.push(...takePrompts());
 if(c.prison)yPrison();else yFugitive();
 yPeople();childActorYear();
 if(!c.prison){ySchool();yWork()}
 yBirth();yHabits();yDisease();yConditions();yMoney();ySocial();yHome();
 yStats();
 yVisa();
 childActorOffer();drivePrompt();ceoOffer();
 if(!c.prison||ch(.5))rollEvents();
 rollTenantEvent();rollKidEvent();
 if(c.alive&&!S.pending&&!c.prison)yearMeet(c.age<5?null:c.age<18?"school":hasWork()?"work":"town");
 if(c.alive){coinPrompt();const own=takePrompts();lifeLink(held.length);held.push(...takePrompts(),...own);let p=held.shift();while(p&&stalePrompt(p))p=held.shift();S.pending=p||null;S.pq=held}
 checkDeath();newsCards([S.pending,...(S.pq||[])].filter(Boolean));fameMood(oldFame);
 S.peak=Math.max(S.peak,c.money);S.peakNet=Math.max(S.peakNet,netWorth());
 if(c.alive&&c.statDev)for(const k in c.statDev)devPut(k,c.statDev[k]);// held by the developer console, after everything else in the year
 if(c.alive)c.why=factors()}

function yStats(){const c=C(),{T}=factors();
 c.fit=clamp(c.fit+(T.fitness-c.fit)/3);
 c.stress=clamp(c.stress+(T.stress-c.stress)/2);
 const t2=factors().T;
 c.st.health=clamp(c.st.health+(t2.health-c.st.health)*.35+ri(-2,2));
 c.st.mood=clamp(c.st.mood+(t2.mood-c.st.mood)*.5+ri(-3,3));
 c.st.charm=clamp(c.st.charm+(t2.charm-c.st.charm)*.25);
 c.st.smarts=clamp(c.st.smarts+(t2.smarts-c.st.smarts)*.3);
 c.st.energy=factors().T.energy;
 c.calm=Math.max(0,tr(c.calm/2));c.glow=Math.max(0,tr(c.glow/2));
 c.surgery=Math.max(0,c.surgery-1);c.fresh=Math.max(0,tr(c.fresh/2));
 if(c.age>25&&c.learn>0)c.learn=Math.max(0,c.learn-.5)}

function ySchool(){const c=C(),a=c.age,e=c.ed;
 schoolYear();
 if(a===5&&e.stage==="none"){e.stage="elementary";e.grades=Math.min(95,Math.max(35,c.st.smarts+ri(-10,15)));write("You started elementary school.");return}
 if(a===11&&e.stage==="elementary"){e.stage="middle";write("You moved up to middle school.")}
 else if(a===14&&e.stage==="middle"){e.stage="high";write("You started high school.")}
 else if(a===18&&e.stage==="high"){e.stage="finished";
  if(e.grades>=22){e.diploma=true;add("mood",8);c.glow+=4;write(e.grades>=85?"You graduated from high school with honors!":"You graduated from high school!","+8 Mood");if(!c.prison)queueP({kind:"grad",id:"grad",title:"You Graduated!",cat:"School",text:`You graduated from high school${e.grades>=85?" with honors":""}! What's next for you?`,choices:[{i:0,text:"Go to college",ok:true},{i:1,text:"Join the workforce",ok:true},{i:2,text:"Join the military",ok:true},{i:3,text:"Take some time off",ok:true}]})}
  else tell("school","Your grades weren't good enough to graduate high school.",{h:"No diploma",p:75,tone:"no"});return}
 if(inSchool()||inCollege()){const t=Math.min(97,c.st.smarts+6+Math.round((pull("grades")-.6*edge("smarts"))*20));e.grades=clamp(e.grades+tr((t-e.grades)/4)+ri(-5,5)-(c.st.energy<25?4:0)-(c.habits.drink==="heavy"?6:0));
  c.learn=Math.min(40,c.learn+(e.grades>=50?3:1.5));
  if(e.grades<25&&ch(.4))write("Your report card was rough this year.")}
 tickSchool();
 if(e.stage==="college"){e.year++;
  if(e.grades<12&&ch(.5)){e.stage="finished";e.program=null;tell("school","You were kicked out of school for failing grades.",{h:"Kicked out",p:75,tone:"no"})}
  else if(e.year>=(e.years||4))finishProgram()}
}
function finishProgram(){const c=C(),e=c.ed,P=PROGRAMS[e.program||"university"];
 const field=P.field||e.major||"General Studies";
 e.degrees.push({id:P.degree,name:P.degName,field,level:P.level,school:e.school||""});e.degree=field;e.stage="finished";e.program=null;
 add("mood",10);c.glow+=5;
 write(`You graduated from ${e.school||"school"} with ${DEG_TEXT[P.degree]}${["associate","bachelor","master"].includes(P.degree)?" in "+field:""}!`,"+10 Mood");
 if(!c.prison)queueP({kind:"grad",id:"gradc",title:"You Graduated!",cat:"School",text:`You graduated from ${e.school||"school"} and earned ${DEG_TEXT[P.degree]}${["associate","bachelor","master"].includes(P.degree)?" in "+field:""}! What's next for you?`,choices:[{i:0,text:"Study even more",ok:true},{i:1,text:"Start job hunting",ok:true},{i:2,text:"Take some time off",ok:true}]});
 if(P.degree==="jd")write("To practice law you still need to pass the bar exam. You'll find it under Licenses in Activities.");
 if(P.degree==="md")write("Next step: a residency at a hospital. Look under Medical jobs.");
 if(P.degree==="rn")write("You can now work as a nurse.")}
function yWork(){const c=C(),j=c.job;if(!j)return;if(j.bench)return judWork(j);
 j.years++;j.yal++;j.asked=false;j.raised=false;tickTeam();
 if(j.sector)c.exp[j.sector]=(c.exp[j.sector]||0)+(j.partTime?.5:1);
 if(j.grants&&j.years>=j.grants.years&&!c.lic[j.grants.lic]){c.lic[j.grants.lic]=true;write(j.grants.text||"You earned a license!","+"+LICENSES[j.grants.lic].name)}
 if(j.danger&&ch(j.danger*6)){if(ch(.1)){die("injuries sustained in the line of duty");return}add("health",-ri(6,14));add("mood",-6);tell("health",pick(["You were hurt during a training exercise.","The job left you with scars you can't see and a few you can.","You took a hard hit on duty and spent weeks recovering."]),{d:"Health down",h:"Hurt on duty",p:60,tone:"no"})}
 let d=ri(-8,5)+drift(pull("work")*10);if(c.st.mood<30)d-=4;if(c.st.energy<25)d-=4;if(c.addict.alcohol>60)d-=6;
 if(j.hours==="heavy"){add("stress",4);d+=2}else if(j.hours==="light")add("stress",-2);
 if(c.ed.degree||c.ed.grades>=85)d+=1;
 const mate=alive().find(p=>p.rel==="spouse"||p.rel==="partner");if(mate){if(mate.close>=70)d+=2;else if(mate.close<35)d-=3}
 j.perf=clamp(j.perf+d);
 // Pay follows performance: strong years earn real raises, average years only keep up with living costs, bad years earn nothing.
 if(!isMil(j)){const base=JOBS.find(x=>x.id===j.id),capped=base&&j.salary>=base.salary*Math.pow(j.mult||1.3,j.level)*1.4;
  const pr=capped?0:j.perf>=80?ri(2,3):j.perf>=65?ri(1,2):j.perf>=45?1:0;
  if(pr>0){j.salary=tr(j.salary*(100+pr)/100);if(pr>=3)write(j.perf>=80?`Your boss was thrilled with your work. You got a ${pr}% raise and now earn ${money(j.salary)} a year.`:`Solid reviews earned you a ${pr}% raise. You now earn ${money(j.salary)} a year.`)}
  else if(j.perf<30&&!capped)write("Your pay didn't change this year. Your reviews were poor.")}
 // Poor performance has consequences: a warning first, then discipline (military, because you're under contract) or the sack (civilian jobs).
 if(j.perf<35){j.low=(j.low||0)+1;const mil=j.sector==="military";
  if(mil){
   if(j.low===1){add("stress",8);add("mood",-6);j.perf=clamp(j.perf+8);write("Your commanding officer gave you extra duty for poor performance.","Stress up · -6 Mood")}
   else if(j.low===2){j.salary=tr(j.salary*92/100);add("mood",-8);tell("work",`You were disciplined and lost part of your pay. You now earn ${money(j.salary)} a year.`,{d:MINUS+"8 Mood",h:"Pay cut",p:60,tone:"no"})}
   else if(j.level>0){j.level--;j.salary=isMil(j)?milPay(j):tr(j.salary/(j.mult||1.3));j.low=1;add("mood",-12);tell("work",`You were demoted to ${jobTitle(j)} for repeated poor performance.`,{d:MINUS+"12 Mood",h:"Demoted",p:65,tone:"no",row:["New salary",money(j.salary)]})}
   else{endJob();add("mood",-15);tell("work","Your contract was ended with an administrative discharge for poor performance.",{d:MINUS+"15 Mood",h:"Discharged",p:75,tone:"no"});return}
  }else if(j.low===1&&j.perf>=15){add("stress",6);write(`Your boss gave you a written warning about your performance. Improve or risk losing your job as ${jobTitle(j).toLowerCase()}.`,"Stress up")}
  else if(ch(Math.min(.85,.12+(35-j.perf)/50+.2*(j.low-1)))){endJob();add("mood",-12);tell("work",`You were fired from your job as ${jobTitle(j).toLowerCase()} for poor performance.`,{d:MINUS+"12 Mood",h:"You're fired",p:75,tone:"no"});return}
  else write("Your boss is watching your performance closely. Your job is on the line.")
 }else j.low=0;
 if(isMil(j))milYear(j);else if(j.perf>=75&&j.yal>=2&&canPromote(j)&&ch(Math.min(.9,(j.promo??.35)*swing("promo",.6)*(j.perf>=90?1.4:1)*(c.ed.diploma?1:.7)*(c.ed.degree||c.ed.grades>=85?1.15:1)))){const ot=jobTitle(j),os=j.salary;j.level++;j.yal=0;j.salary=tr(j.salary*(j.mult||1.3));NOTICES.push(payModal("promo",j,ot,os));add("mood",8);c.glow+=3;write(`You were promoted to ${jobTitle(j)}!`,`Salary ${money(j.salary)} · +8 Mood`)}
}

// Family and partners carry weight every year: a good home steadies you, a bad one or nobody at all wears you down.
function yFamily(){const c=C();if(c.age<18||c.prison||!c.alive)return;const L=alive(),mate=L.find(p=>p.rel==="spouse"||p.rel==="partner"),kids=L.filter(p=>p.rel==="child"),close=L.filter(p=>p.close>=60);
 if(mate&&mate.close>=70){add("mood",4);add("stress",-4);add("health",1);write(`Life with ${mate.first} kept you steady this year.`,"+Mood · less stress")}
 else if(mate&&mate.close<35){add("mood",-5);add("stress",6);write(`Things are tense with ${mate.first}, and it is following you to work.`,"−Mood · more stress")}
 if(kids.some(k=>k.close>=70))add("mood",2);else if(kids.length&&kids.every(k=>k.close<30)){add("mood",-3);write("Your children barely speak to you.","−3 Mood")}
 if(!close.length){add("mood",-4);add("stress",3);add("health",-1);write("You felt alone this year. There was nobody you could really lean on.","−Mood · −Health")}
 if(c.money<px(500)){const h=close.find(p=>p.close>=75&&p.rel!=="child"&&p.rel!=="pet");if(h&&(c.helpAge==null||c.age-c.helpAge>=5)){c.helpAge=c.age;c.money+=px(2000);write(`${h.first} saw you were struggling and helped out with ${money(px(2000))}.`)}}}
function yPeople(){const c=C(),notes=[];let hit=0;
 // Castmates you never got to know leave your life once the project ends.
 {const a=c.actor,keep=new Set([a?.film,a?.show,...(a?.fr||[])].flatMap(s=>s?.cast||[]).map(m=>m.id).concat((c.dir?.proj?.cast||[]).map(m=>m.a?.id)));// Castmates drift away a year after the project wraps, unless you chose to stay in touch.
  c.people=c.people.filter(p=>{if(p.rel!=="cast"||p.kept||p.actorRelation)return true;if(keep.has(p.id)){delete p.wrapAge;return true}if(p.wrapAge==null)p.wrapAge=c.age;return c.age<=p.wrapAge})}
 for(const p of c.people){if(!p.alive)continue;p.age++;
  const dies=p.rel==="pet"?p.age>=p.life:ch(mortality(p.age));
  if(dies){p.alive=false;if(p.rel==="cast"&&!p.kept&&!p.actorRelation)continue;hit+=p.rel==="cast"?(p.close>=60?5:0):p.rel==="friend"?5:p.rel==="pet"?8:12;
   notes.push([p.rel==="pet"?`Your ${p.species} ${p.first} passed away at ${p.age}.`:`Your ${relLabel(p).toLowerCase()} ${p.first} passed away at ${p.age}.`,{h:p.rel==="pet"?`Goodbye, ${p.first}`:["friend","cast"].includes(p.rel)?"You lost a friend":isRomantic(p.rel)||p.rel==="child"?`You lost ${p.first}`:"A death in the family",p:p.rel==="pet"||p.rel==="friend"||p.rel==="cast"?60:90,tone:"no",ic:p.rel==="pet"?"paw":"heartx",who:[clone(p)]}]);
   if((p.rel==="mother"||p.rel==="father"))inherit(p,notes);
   continue}
  const dec={mother:[0,3],father:[0,3],sibling:[0,3],friend:[1,5],cast:[0,4],partner:[0,4],spouse:[0,4],child:[0,2],pet:[0,2]}[p.rel];
  p.close=clamp(p.close-Math.max(0,ri(dec[0],dec[1])-(p.rel==="pet"?0:drift(pull("keep")*2)))-(c.prison?ri(2,6):0));
  if(p.rel==="child"&&p.age===18)notes.push([`Your ${relLabel(p).toLowerCase()} ${p.first} turned 18 and moved out.`,{h:"All grown up",ic:"home",who:[clone(p)]}])}
 const leaving=new Set();
 for(const p of alive()){
  if(p.rel==="friend"&&p.close<=5){leaving.add(p.id);write(`You and ${p.first}${alive().some(q=>q!==p&&q.first===p.first)&&p.last?" "+p.last:""} drifted apart.`)}
  else if(isRomantic(p.rel)&&(p.close<=12||(c.prison&&ch(.25)))&&ch(.5)){leaving.add(p.id);hit+=10;notes.push([p.rel==="spouse"?`${p.first} filed for divorce.`:`${p.first} broke up with you.`,{h:p.rel==="spouse"?"Divorce papers":"It's over",p:80,tone:"no",ic:"heartx",who:[clone(p)]}]);if(p.rel==="spouse")splitCompany(p)}}
 c.people=c.people.filter(p=>!leaving.has(p.id));add("mood",-hit);notes.forEach(n=>typeof n==="string"?tell("family",n,{h:"An inheritance",p:55,ic:"wallet"}):tell("family",...n));for(const p of alive())if(p.grudge){p.close=clamp(p.close-3);if(ch(.25))delete p.grudge}yHeat();yFamily()}

function inherit(p,notes){const c=C();if(c.wealth==="poor")return;
 if(c.age<18){notes.push(`${p.first}'s estate was left in the care of your family until you grow up.`);return}
 const otherParent=parents().length>0,sibs=ppl("sibling").length+1;
 let estate=c.wealth==="rich"?ri(400000,4000000):ri(20000,150000);
 if(otherParent)estate=tr(estate*.3);
 const share=tr(estate/sibs);if(share<1000)return;
 c.money+=share;notes.push(`You inherited ${money(share)} from ${p.first}.`)}

function yHabits(){const c=C(),h=c.habits,ad=c.addict;
 if(h.smoke){c.smokeYears++;ad.nicotine=Math.min(100,ad.nicotine+15)}else ad.nicotine=Math.max(0,ad.nicotine-20);
 if(h.drink==="heavy"){c.heavyYears++;ad.alcohol=Math.min(100,ad.alcohol+12)}else if(h.drink==="social")ad.alcohol=Math.max(0,Math.min(100,ad.alcohol+(ad.alcohol>40?2:-3)));else ad.alcohol=Math.max(0,ad.alcohol-15);
 ad.gambling=Math.max(0,ad.gambling-6);
 // Heavy addiction pushes habits back
 if(!h.smoke&&ad.nicotine>70&&ch(.3)){h.smoke=true;tell("health","The cravings won. You started smoking again.",{h:"Old habits",tone:"no"})}
 if(h.drink!=="heavy"&&ad.alcohol>70&&ch(.3)){h.drink="heavy";tell("health","You slipped back into heavy drinking.",{h:"Old habits",tone:"no"})}
 if(ad.alcohol>=60&&c.age>=18&&ch(.12)){const before=clone(c);add("health",-5);c.st.mood=clamp(c.st.mood-5);write(pick(["You blacked out at a party and woke up somewhere unfamiliar.","You missed a family event because you were drunk.","Your drinking scared someone close to you."]),diff(before,c))}
}

// Youngest age each illness can be diagnosed. Illnesses that aren't listed can come at any age.
const COND_AGE={anxiety:8,depression:10,migraines:10,acne:10,insomnia:13,back_pain:18,obesity:12,high_blood_pressure:25,liver_disease:25,lung_cancer:30,heart_disease:30,arthritis:45,dementia:65};
const condAge=(id,a=C().age)=>a>=(COND_AGE[id]||0);
// Serious diseases come from age and lifestyle, not luck alone.
function diseaseRisks(){const c=C(),a=c.age,h=c.habits;
 const sed=h.exercise==="none"&&a>=18,junk=h.diet==="junk",obese=hasCond("obesity"),smk=h.smoke||c.smokeYears>10,heavy=h.drink==="heavy";
 const fitBonus=c.fit>70?.6:1;
 const R={};
 R.obesity=junk&&sed&&a>=14?.15:junk||sed?.03:0;
 R.cancer=a<25?.0002:.0004*Math.exp((a-40)/12);
 R.lung_cancer=smk&&a>=30?.0006*Math.exp((a-40)/15)*(1+Math.min(30,c.smokeYears)/20)*(h.smoke?1:.5):0;
 R.heart_disease=a<30?0:.0007*Math.exp((a-40)/11)*(junk?1.8:1)*(sed?1.6:1)*(smk?2:1)*(obese?2:1)*(c.stress>60?1.4:1)*fitBonus;
 R.diabetes=a<20?.0003:.0008*Math.exp((a-30)/15)*(junk?2.5:1)*(obese?3:1)*(sed?1.5:1);
 R.high_blood_pressure=a<25?0:.003*Math.exp((a-30)/15)*(c.stress>60?1.8:1)*(junk?1.5:1)*(heavy?1.5:1)*fitBonus;
 R.liver_disease=heavy&&a>=25?.0025*(1+Math.min(30,c.heavyYears)/8):0;
 R.pneumonia=a<65?(smk?.002:.0005):.008*Math.exp((a-65)/10)*(smk?2:1);
 R.arthritis=a<45?0:.01*Math.exp((a-45)/20)*(obese?2:1);
 R.depression=c.st.mood<30?.15:c.stress>70?.08:.01;
 R.anxiety=c.stress>65?.08:.005;
 R.dementia=a<65?0:.002*Math.exp((a-65)/7);
 R.migraines=a>=10&&a<60?.006*(c.stress>60?2:1):0;
 return R}
function yDisease(){const c=C(),R=diseaseRisks();
 for(const id in R){if(hasCond(id)||!condAge(id)||!ch(R[id]*swing("ill",.5)))continue;c.conds.push(id);
  const n=CONDS[id].name.toLowerCase();
  const why={lung_cancer:" Years of smoking caught up with you.",liver_disease:" The drinking took its toll.",obesity:" Junk food and the couch caught up with you.",heart_disease:c.habits.diet==="junk"?" Your diet didn't help.":"",depression:"",anxiety:""}[id]||"";
  const k=CONDS[id];tell("health",id==="depression"?"A heavy fog settled over you. You were diagnosed with depression.":id==="obesity"?"Your doctor told you that you're now medically obese."+why:`You were diagnosed with ${n}.`+why,{d:"Got "+n,h:k.h>=5?"Bad news from the doctor":"A diagnosis",p:k.h>=5?80:["depression","anxiety"].includes(id)?60:45,tone:"no",row:[k.name,[["Health",k.h*4],["Mood",k.m],["Energy",k.e]].filter(x=>x[1]).map(x=>x[0]+" "+MINUS+x[1]).join(" · ")],foot:k.dc?"A doctor may be able to treat it. You'll find one under Activities.":""})}
 if(c.age>=2&&ch(.07*swing("ill",.8))){const id=ch(.6)?"cold":"flu";if(!hasCond(id)){c.conds.push(id);write(id==="cold"?"You caught a nasty cold.":"You came down with the flu.","Got "+CONDS[id].name.toLowerCase())}}}
function yConditions(){const c=C(),h=c.habits;const cleared=[];
 c.conds=c.conds.filter(id=>{let p=CONDS[id].nc;
  if(id==="obesity"&&(h.diet==="healthy"||h.exercise==="regular"||h.exercise==="intense"))p=.5;
  if(id==="depression"&&c.st.mood>60)p+=.25;if(id==="anxiety"&&c.stress<35)p+=.3;
  if(ch(p)){cleared.push(id);return false}return true});
 cleared.forEach(id=>{const t=`Your ${CONDS[id].name.toLowerCase()} cleared up.`;if(CONDS[id].h>=5||["depression","diabetes"].includes(id))tell("health",t,{h:"You got better",p:42,tone:"yes"});else write(t)})}

// ---------- Money ----------
// Income tax: the country's brackets are on US-equivalent income (income / wage level), then scaled back.
function taxOn(x){const I=CI(),n=Math.max(0,x)/I.inc;let t=0,prev=0;for(const[cap,r]of I.tax){if(n>prev)t+=(Math.min(n,cap)-prev)*r;prev=cap}return Math.round(t*I.inc)}
// Rules of the country you live in, shown on the Me screen.
function countryFacts(){const c=C(),I=CI(),top=I.tax.filter(b=>b[1]>0).slice(-1)[0],lowest=I.tax[0][1];
 const hc=I.hc<=.2?"Public, nearly free":I.hc<=.45?"Mostly public":I.hc<=.7?"Mixed, you pay a share":"Mostly out of pocket";
 const gam=(c.city==="Hong Kong"?18:I.gamble),lot=(c.city==="Hong Kong"?18:I.lotto);
 return[["Citizenship",citizens().join(" + ")],...(c.visa?[["Visa",`${VISA_NAME[c.visa.kind]} · ${c.visa.left} year${c.visa.left===1?"":"s"} left`]]:[]),["Currency",I.sym+" · "+(CODES[c.country]||"")],["Income tax",top?`${Math.round((lowest>0?lowest:top[1]*0)*100)}–${Math.round(top[1]*100)}%`.replace(/^0–/,"up to "):"None"],["Payroll contributions",I.pay?Math.round(I.pay*100)+"% of wages":"None"],
  ["State pension",I.pen[1]>0?`From age ${I.pen[0]}`:"None for you"],["Unemployment benefit",I.un>0?"Yes":"None"],["Healthcare",hc+(I.ins>0?` · insurance ${money(I.ins)}/yr`:"")],
  ["University tuition",I.tu===0?"Free":I.tu<.3?"Low":I.tu<.8?"Moderate":"High"],["Drinking age",String(I.drink)],["Smoking age",String(I.smoke)],["Marriage age",String(I.marry)],["Adoption age",String(I.adopt)],
  ["Casinos",gam==null?"Illegal":"Legal from "+gam],["Lottery",lot==null?"Illegal":"Legal from "+lot],["Prison sentences",I.pun>=1.2?"Harsh":I.pun<=.7?"Lenient":"Average"]]}
const payrollOn=w=>Math.round(Math.max(0,w)*CI().pay);
const statePension=()=>{const c=C();return c.age>=CI().pen[0]&&!c.prison?CI().pen[1]:0};
// ----- Finances summary (the Finances popup) -----
function finSummary(){const c=C(),sp=ppl("spouse")[0],f=c.finance;
 const regular=(c.job?c.job.salary:0)+(c.biz?bizTake(c.biz):0)+(c.retired?(c.pension||0):0)+(c.mil?.pension||0)+statePension()+(typeof socialIncome==="function"?socialIncome():0),mine=regular+actingIncome()+dirIncome();
 const hers=sp&&sp.age>=18&&sp.income?Math.round(sp.income*.4):0;
 const liab=c.loan+(c.loans||[]).reduce((s,l)=>s+l.bal,0)+(homeInfo().kind==="own"?Math.round(c.home.mortgage):0)+(c.props||[]).reduce((s,p)=>s+Math.round(p.mortgage),0)+allCars().reduce((s,k)=>s+(k.loan||0),0)+Math.max(0,-c.money);
 const nw=netWorth();
 const homeV=homeInfo().kind==="own"?Math.round(c.home.value):0,propV=(c.props||[]).reduce((s,p)=>s+Math.round(p.value),0),rentY=(c.props||[]).reduce((s,p)=>s+(p.tn||p.rented!==false?rentOf(p):0),0);
 const mort=(homeInfo().kind==="own"?Math.round(c.home.mortgage):0)+(c.props||[]).reduce((s,p)=>s+Math.round(p.mortgage),0),carL=allCars().reduce((s,k)=>s+(k.loan||0),0),bank=(c.loans||[]).reduce((s,l)=>s+l.bal,0),veh=allCars().reduce((s,k)=>s+k.value,0)+garageValue();
 const owned=[],debts=[];
 if(homeV+propV)owned.push(["Real Estate",money(homeV+propV)]);if(rentY)owned.push(["Rental Income",money(rentY)+"/yr"]);if(veh)owned.push(["Vehicles",money(veh)]);
 if(mort)debts.push(["Mortgages",money(mort)]);if(bank)debts.push(["Bank Loans",money(bank)]);if(c.loan>0)debts.push(["Student Loans",money(c.loan)]);if(carL)debts.push(["Car Loans",money(carL)]);
 const credit=c.age>=18?creditScore()+" ("+creditWord(creditScore())+")":null;
 return{owned,debts,credit,spouse:sp||null,cash:c.money,invest:invAll(),mine,hers,combined:mine+hers,tax:mine>0?Math.round(taxOn(mine)/mine*1000)/10:0,
  outflow:f?Math.round(f.spent/12):Math.round(((homeInfo().kind==="rent"?homeInfo().rent:homeInfo().kind==="own"?(c.home.pay||0):0)+taxOn(mine))/12),assets:nw+liab,liab,net:nw}}
function yMoney(){const c=C(),a=c.age,inc=[],exp=[];employeeActions=[];staffRenew(exp);staffSocial();luxYear(c,exp);
 const iv=invYear();
 if(c.job)inc.push([jobTitle(c.job),c.job.vol?Math.round(c.job.salary*(.35+rnd()*1.5)):c.job.salary]);
 const acting=actingUntaxed();if(acting)inc.push(["Acting income (after commission)",acting]);
 // These were deposited when they were earned; here they are listed and taxed.
 const A=c.actor||{},early=[["Residuals",A.residLast||0],["Endorsements",A.endorsementLast||0],["Teaching and tours",A.legacyPay||0],["Directing",c.dirPay||0],["Music",c.musPay||0],["Public office",c.polPay||0],["Sports",c.athPay||0],["Producing",c.prodPay||0],["Modeling",c.modlPay||0],["Space program",c.astPay||0],["Hustling",c.husPay||0],["Street sales",c.dlrPay||0],["The family",c.mobPay||0],["Film company",c.pcoPay||0],["CEO salary",c.bizPay||0],["Dividends and bonuses",c.bizDiv||0]].filter(x=>x[1]>0),paid=acting+early.reduce((n,x)=>n+x[1],0),ceo=c.bizPay||0;for(const x of early)inc.push(x);c.bizPay=0;c.bizDiv=0;c.dirPay=0;c.musPay=0;c.polPay=0;c.athPay=0;c.prodPay=0;c.modlPay=0;c.astPay=0;c.husPay=0;c.dlrPay=0;c.mobPay=0;c.pcoPay=0;if(A.legacyPay)A.legacyPay=0;
 let royal=0;if(c.royal){royal=c.royal.pay;inc.push(["Residuals from "+c.royal.from,royal]);if(--c.royal.left<=0)c.royal=null}
 if(iv.cash)inc.push(["Dividends and interest",iv.cash]);
 if(c.retired&&c.pension)inc.push(["Pension",c.pension]);
 if(c.mil?.va)inc.push(["Veterans disability",c.mil.va]);if(c.mil?.pension)inc.push(["Military pension",c.mil.pension]);
 if(statePension()>0)inc.push([a>=65?"Senior benefits":"State pension",statePension()]);
 else if(a>=18&&CI().un>0&&!hasWork()&&!c.biz&&!c.retired&&!inCollege()&&!c.prison&&homeInfo().kind!=="parents"&&a<CI().pen[0])inc.push(["Unemployment assistance",CI().un]);
 const sp=ppl("spouse")[0];if(sp&&sp.age>=18&&sp.income)inc.push([sp.first+"'s income",tr(sp.income*.4)]);
 for(const r of socialIncomeRows())inc.push(r);
 for(const k of ["art","music","writing"])if(a>=14&&c.skills[k]>=70){const v=ri(0,tr(c.skills[k]*60));if(v>0)inc.push([HOBBIES[k].name+" on the side",v])}
 if(a>=6&&a<18&&parents().length&&!c.prison){const best=Math.max(...parents().map(p=>p.close));
  const al=Math.round(a*(c.wealth==="rich"?ri(40,160):c.wealth==="middle"?ri(8,35):ri(0,8)));if(best>=45&&al>0)inc.push(["Allowance from your parents",al])}
 let pRev=0;const rentalStart=exp.length;pmStart();for(const p of c.props){const cash=c.money,deposit=p.tn?.depHeld||0;let rent=tickRental(p);pmManage(p);if(!rent&&p.tn)rent=p.tn.rent*10;if(rent){inc.push(["Rent: "+p.name,rent]);pRev+=rent}
  // Deposits are refundable cash, not revenue. Move manager-paid repairs/care into the annual ledger exactly once.
  const costs=cash-c.money+(p.tn?.depHeld||0)-deposit;if(costs>0){c.money+=costs;exp.push(["Rental repairs & care: "+p.name,costs])}}pmPay(pRev,exp);const rentalBills=exp.slice(rentalStart),home=homeInfo();
 if(c.home.roomer&&home.kind==="own")inc.push(["Rent: spare room",roomRent(c.home)])
 const gross=inc.reduce((s,x)=>s+x[1],0),taxable=(c.job?c.job.salary:0)+(c.retired?c.pension:0)+(c.mil?.pension||0)+paid+royal;
 const tax=taxOn(taxable);if(tax)exp.push(["Income tax",tax]);
 const soc=payrollOn((c.job?c.job.salary:0)+ceo);if(soc)exp.push(["Social contributions",soc]);
 if(a>=18&&CI().ins>0&&(hasWork()||c.retired)&&!c.prison&&homeInfo().kind!=="parents")exp.push(["Health insurance",CI().ins]);
 if(home.kind==="rent")exp.push(["Rent",home.rent*(ppl("spouse").length||ppl("partner").some(p=>p.liveIn)?.5:1)]);
 if(home.kind==="own"){if(c.home.mortgage>0){const pay=Math.min(c.home.pay,Math.round(c.home.mortgage*1.06));exp.push(["Mortgage",pay]);c.home.mortgage=Math.max(0,Math.round(c.home.mortgage*1.06-pay));if(!c.home.mortgage)c.home.pay=0}exp.push(["Home upkeep",upkeepOf(c.home)])}
 const propertyStart=exp.length;const hmkt=(rnd()-.5)*.05;// the housing market: booms and busts that hit every property alike
 for(const p of c.props){if(p.mortgage>0){const pay=Math.min(p.pay,Math.round(p.mortgage*1.06));exp.push(["Mortgage: "+p.name,pay]);p.mortgage=Math.max(0,Math.round(p.mortgage*1.06-pay));if(!p.mortgage)p.pay=0}
  exp.push(["Upkeep: "+p.name,upkeepOf(p)]);exp.push(["Property tax: "+p.name,propertyTax(p)]);
  p.cond=Math.max(5,p.cond-ri(1,5));appreciate(p,hmkt)}
 rentalBills.push(...exp.slice(propertyStart));
 for(const g of c.garage){exp.push(["Upkeep: "+g.name,Math.round(g.value*g.up+g.fix)]);g.value=Math.round(g.value*(1-g.dep));g.cond=Math.max(5,g.cond-ri(2,6));staffGarageService(g,exp)}
 if(!c.prison&&home.kind==="none"&&a>=18)exp.push(["Food",px(1200)]);
 else if(!c.prison&&home.kind!=="parents"&&a>=18)exp.push(["Food",DIETS[c.habits.diet].food]);
 else if(!c.prison&&a>=18&&home.kind==="parents")exp.push(["Chipping in at home",px(1500)]);
 for(const k of allCars()){if(k.loan>0){k.loan=Math.round(k.loan*1.06);const pay=Math.min(k.loan,k.pay||k.loan);exp.push(["Car payment",pay]);k.loan-=pay;if(k.loan<=0){k.loan=0;k.pay=0}}
  exp.push(["Car costs",Math.round(k.value*.08)+1200]);const daily=k===c.car&&!k.stored;k.miles=carMileage(k)+(daily?ri(8000,12000):0);
  k.cond=Math.max(0,(k.cond??70)-(k.stored?ri(0,1):daily?ri(5,12):ri(2,4)));staffService(k,exp);k.value=carAnnualValue(k,daily);if(daily&&k.cond<25){exp.push(["Breakdown repairs",Math.round(k.value*.05)+400]);k.cond=50}}
 // Keeping a stolen car is a risk every year: more if it's your daily driver.
 if(!c.prison&&!S.pending)for(const k of allCars())if(k.stolen&&ch(k===c.car?.1:.04)){write(stolenCarCaught(k,k===c.car?"The police spotted the stolen % you drive every day and arrested you.":"The police tracked down the stolen % parked in your garage and arrested you."));break}
 noLicenseEvent();
 const kids=ppl("child").filter(k=>k.age<18).length;if(kids)exp.push(["Kids",kids*px(12000)]);
 if(a>=18&&pets().length)exp.push(["Pets",pets().reduce((a,p)=>a+(p.mo||px(65))*12,0)]);
 if(c.habits.smoke&&a>=18)exp.push(["Cigarettes",px(2500)]);
 if(DRINK[c.habits.drink].cost&&a>=18)exp.push(["Alcohol",DRINK[c.habits.drink].cost]);
 let tuition=0;
 if(inCollege()){const P=PROGRAMS[c.ed.program||"university"];let share=1;
  if(P.parents){const par=parents(),close=par.length?Math.max(...par.map(p=>p.close)):0;
   share=c.wealth==="rich"&&close>=40?0:c.wealth==="middle"&&close>=40?.5:1}
  tuition=Math.round(P.tuition*share);if(tuition)exp.push(["Tuition",tuition])}
 if(c.loan>0){c.loan=Math.round(c.loan*1.05);
  if(!inCollege()&&!c.prison&&a>=18){const pay=Math.min(c.loan,Math.max(1500,Math.round(c.loan*.1)));exp.push(["Student loan payment",pay]);c.loan-=pay}}
 loanYear(exp);
 if(c.money<0&&a>=18)exp.push(["Debt interest",Math.round(-c.money*.12)]);
 const spent=exp.reduce((s,x)=>s+x[1],0);
 c.money=Math.round(c.money+gross-paid-spent); // Acting and company pay was deposited when it was earned.
 // Only landlords get the yearly report: at least one property rented out (or rent collected this year).
 if((pRev>0||c.props.some(p=>p.tn))&&!c.prison)NOTICES.push(portfolioReport(pRev,rentalBills));
 loanAfterYear(exp);
 if(tuition&&c.money<0){const b=Math.min(-c.money,tuition),pg=c.ed.program||"university";c.loan+=b;c.money+=b;
  // The first shortfall is the player's call; saying yes covers the rest of that program.
  if(c.ed.loanOk===pg)write(`You took out a ${money(b)} student loan to cover tuition.`);
  else queueP({kind:"tuition",id:"tuition",cat:"School",icon:"school",title:"Tuition Is Due",text:`You can't cover this year's tuition at ${c.ed.school||"school"}. A student loan would pay the rest, this year and until you finish.`,ctx:{b,tuition,pg},rows:[["Tuition",money(tuition)],["You're short",money(b)],["Student debt after",money(c.loan)]],choices:[{i:0,text:"Take out the loan",ok:true},{i:1,text:"Leave school",ok:true}]})}
 // Investments
 const ret=iv.ret; // see invYear in loans.js
 staffInvest();
 if(c.home.value){if(c.home.cond!=null)c.home.cond=Math.max(5,c.home.cond-ri(1,4));appreciate(c.home,hmkt)}
 c.finance={inc,exp,ret,gross,spent};
 if(gross||spent){const nm=n=>n.replace(/^Rent: (.*)$/,"Rent from $1").replace(/^Upkeep: (.*)$/,"$1 upkeep").replace(/^Property tax: (.*)$/,"$1 property tax").replace(/^Mortgage: (.*)$/,"$1 mortgage"),
   line=x=>"• "+nm(x[0])+": "+money(x[1]);
  const top=exp.slice().sort((x,y)=>y[1]-x[1]).slice(0,3),src=inc.slice().sort((x,y)=>y[1]-x[1]).slice(0,4);
  const L=[];if(spent)L.push("Net "+signedMoney(gross-spent));
  if(src.length&&(a>=18||spent)){L.push("Money in:",...src.map(line))}
  if(top.length&&spent)L.push("Biggest costs:",...top.map(line));
  write(!gross?`Living costs came to ${money(spent)} this year.`:(a<18&&!c.job&&!spent)?`Your parents gave you ${money(gross)} in allowance this year.`:`You brought in ${money(gross)} and spent ${money(spent)}.`,L.join("\n"))}
 const actions=employeeActions;employeeActions=null;if(actions.length)write("Employee Actions · "+actions.length+" action"+(actions.length>1?"s":""),summarizeEmployeeActions(actions));
 if(ret)write(ret>0?`Your investments grew by ${money(ret)}.`:`Your investments lost ${money(-ret)} in a rough market.`,iv.rows.length>1?iv.rows.map(r=>"• "+r[0]+": "+signedMoney(r[1])).join("\n"):undefined)
 bankrupt()}
function bankrupt(){const c=C();if(c.age<18||c.money>=0)return;
 const income=(c.job?c.job.salary:0)+(c.retired?c.pension:0)+(c.mil?.pension||0)+(c.biz?bizTake(c.biz):0)+actingIncome()+dirIncome();
 if(-c.money<Math.max(40000,income*1.5))return;
 // Assets go first, then whatever is left is discharged.
 invCashOut();
 // A healthy company covers its owner: shares are sold if it's public, otherwise it borrows. Only a debt it can't carry costs you the company.
 if(c.money<0&&c.biz&&!c.biz.hired){const b=c.biz,n=-c.money,cap_=bizCap(b);
  if(b.pub?n<=bizStake(b)*.5:n<=bizStake(b)*.5&&(b.loan||0)+n<=bizValue(b)*.6){c.money=0;
   if(b.pub){const pct=n/cap_*100,h=(b.holders||(b.holders=[])).find(x=>x.name==="Public shareholders");b.own=bizOwn(b)-pct;if(h)h.pct+=pct;else b.holders.push({name:"Public shareholders",pct});tell("home","You were "+money(n)+" in debt, so shares in "+b.name+" worth that much were sold to cover it. If it happens again and your stake can't cover it, you lose the company.",{h:"Shares sold",p:80,tone:"no",ic:"wallet"})}
   else{b.loan=(b.loan||0)+n;b.salary=Math.min(b.salary,bizPayMax(b));tell("home","You were "+money(n)+" in debt, so "+b.name+" took out a loan to cover it. If the company can't carry the next one, it will be sold.",{h:"Your company paid your debts",p:80,tone:"no",ic:"wallet"})}
   return}}
 if(c.money<0&&c.biz&&!c.biz.hired){const b=c.biz,n=bizStake(b)-bizGainTax(bizStake(b),bizBasis(b));c.money+=n;bizGone("sold to pay your debts");tell("home","Your share of "+b.name+" was sold for "+money(n)+" to pay your debts.",{h:"You lost the company",p:85,tone:"no",ic:"wallet"})}for(const k of allCars())c.money+=k.stolen?0:k.value-(k.loan||0);c.car=null;c.cars=[]
 c.money+=propsEquity()+garageValue()+luxLiquidate(c);c.props=[];c.garage=[];
 if(homeInfo().kind==="own"){c.money+=homeEquity();c.home={type:canGoHome()?"parents":"studio",value:0,mortgage:0,pay:0}}
 if(c.money<0){c.money=0;c.bankrupt=(c.bankrupt||0)+1;c.loans=[];c.brAge=c.age;add("mood",-10);c.stress=clamp(c.stress+15);tell("home",c.loan>0?"Buried in debt, you declared bankruptcy. Everything except your student loan was wiped out, along with your credit.":"Buried in debt, you declared bankruptcy. Your debts were wiped out, along with your credit.",{d:MINUS+"10 Mood · Assets sold",h:"Bankruptcy",p:86,tone:"no",ic:"wallet"})}}

/** Yearly value change: about 3% a year, plus or minus the housing market. A well-kept place gains more; a neglected one slides. */
function appreciate(p,mkt){const cd=p.cond!=null?p.cond:60,g=.03+(cd-60)/1000+(cd<40?(cd-40)/500:0)+(mkt||0)+(rnd()-.5)*.05;
 p.value=Math.max(1,Math.round(p.value*(1+g)));p.trend=Math.round(g*1000)/10;return g}
function yHome(){const c=C(),a=c.age,home=homeInfo();
 if(c.prison)return;
 // Kids live with family; if parents are gone they stay with relatives.
 if(a<18){if(home.kind!=="parents")c.home={type:"parents",value:0,mortgage:0,pay:0};return}
 if(home.kind==="parents"){const par=parents();const best=par.length?Math.max(...par.map(p=>p.close)):0;
  if(!par.length||best<25||(a>=30&&ch(.15))){
   const can=c.money>=HOMES.studio.rent*.5||(c.job&&c.job.salary>=20000);
   c.home={type:can?"studio":"homeless",value:0,mortgage:0,pay:0};
   const why=!par.length?"With no family home to stay in, you had to find your own place.":"Your family told you it was time to move out.";
   if(can){write(why);housePrompt("out",why)}
   else{tell("home",why,{h:"Nowhere to live",p:82,tone:"no"});tell("home","You couldn't afford a place. You're homeless.",{h:"Nowhere to live",p:81,tone:"no"})}}}
 if(home.kind==="rent"&&c.money<-home.rent){c.home={type:canGoHome()?"parents":"homeless",value:0,mortgage:0,pay:0};
  tell("home","You fell too far behind on rent and were evicted."+(c.home.type==="parents"?" You moved back in with family.":" You're living on the streets."),{h:"Evicted",p:82,tone:"no"})}
 if(home.kind==="own"&&c.money<-60000){const eq=homeEquity();c.money+=eq;const t=home.name.toLowerCase();c.home={type:canGoHome()?"parents":"studio",value:0,mortgage:0,pay:0};tell("home",`The bank foreclosed on your ${t}. You got ${money(Math.max(0,eq))} back after the mortgage.`,{h:"The bank took your home",p:84,tone:"no"})}
 if(home.kind==="none"&&(c.money>6000||(c.job&&c.job.salary>=22000))&&!(c.roofAsk>c.age-3)){c.roofAsk=c.age;housePrompt("roof","You have enough to rent a place of your own again. Where do you want to live?")}}
/** Asks where to live. "out": you had to leave home, and a studio is yours unless you pick something else. "roof": you're homeless and can afford a place. */
function housePrompt(why,text){const c=C(),can=k=>c.money>=HOMES[k].rent*.5||(c.job&&c.job.salary>=HOMES[k].rent*2),k=["studio","apartment",null];
 queueP({kind:"house",id:"house",cat:"Home",icon:"home",title:why==="out"?"Time to Move Out":"A Roof Again",ctx:{why,k},text:why==="out"?text+" Where will you go?":text,rows:[["Studio apartment",money(HOMES.studio.rent)+" a year"],["Apartment",money(HOMES.apartment.rent)+" a year"],["Your cash",money(c.money)]],
  choices:[{i:0,text:"Rent a studio",ok:true},{i:1,text:"Rent an apartment",ok:can("apartment")},{i:2,text:why==="out"?"Sleep rough and save money":"Not yet, keep saving",ok:true}]})}
function resolveHouse(p,i){const c=C(),k=p.ctx.k[i];
 if(!k){if(p.ctx.why==="out")c.home={type:"homeless",value:0,mortgage:0,pay:0};c.roofAsk=c.age;write(p.ctx.why==="out"?"You decided to sleep rough and save your money.":"You decided to keep saving and stay where you are for now.");return}
 c.home={type:k,value:0,mortgage:0,pay:0};write(p.ctx.why==="out"?`You rented ${k==="studio"?"a small studio apartment":"an apartment"}.`:`You rented ${k==="studio"?"a studio":"an"} apartment. You have a roof again.`)}
function resolveTuition(p,i){const c=C(),x=p.ctx;if(i===0){c.ed.loanOk=x.pg;write(`You took out a ${money(x.b)} student loan to cover tuition.`);return}
 c.loan=Math.max(0,c.loan-x.b);c.money+=x.tuition-x.b;const n=c.ed.school||"school";c.ed.stage="finished";c.ed.program=null;c.ed.dropped=true;add("mood",-4);write(`You couldn't pay for ${n}, so you left without finishing.`)}
const canGoHome=()=>{const par=parents();return par.length&&Math.max(...par.map(p=>p.close))>=35};

// ---------- Prison ----------
function yPrison(){const c=C(),pr=c.prison;pr.served++;pr.left--;S.yearsInPrison++;
 if(pr.job!=null&&PRISON_JOBS[pr.job]){const J=PRISON_JOBS[pr.job];c.money+=px(J.pay);pr.behave=clamp(pr.behave+J.behave);write(`You earned ${money(px(J.pay))} working in the prison ${J.n.toLowerCase()}.`)}
 if(pr.respect!=null)pr.respect=clamp(pr.respect+(pr.gang!=null?2:-2));
 if(pr.inmates)for(const m of pr.inmates)m.close=clamp(m.close-ri(0,3));
 if(pr.left<=0||(pr.served>=pr.total/2&&pr.behave>=70&&ch(.4))){const early=pr.left>0;c.prison=null;
  tell("law",early?`You were granted parole after ${pr.served} year${pr.served>1?"s":""} for good behavior.`:`You were released from prison after serving ${pr.served} year${pr.served>1?"s":""}.`,{h:"You're free",p:88,tone:"yes"});
  c.home={type:canGoHome()||c.age<18?"parents":"homeless",value:0,mortgage:0,pay:0};
  if(c.home.type==="homeless")tell("law","With nowhere to go, you ended up on the streets.",{p:87});return}
 write(`You're serving time for ${pr.crime}. ${pr.left} year${pr.left>1?"s":""} to go.`)}
function sendToPrison(years,crime){const c=C();
 if(years<=0){write("You got probation instead of prison time.");return}
 const sec=c.age<18?"juvenile":years<=2?"minimum":years<=10?"medium":"maximum",name=`${pick(PRISON_PLACES)} ${PRISON_KINDS[sec]}`;
 c.prison={total:years,left:years,served:0,crime,behave:50,respect:ri(10,30),sec,name};c.fugitive=false;
 if(c.job){tell("law",`You lost your job as ${jobTitle(c.job).toLowerCase()}.`,{p:86});endJob()}
 actorArrestFallout(true);
 if(inSchool()||inCollege()){c.ed.stage="finished";c.ed.dropped=true}
 if(homeInfo().kind==="rent")c.home={type:"parents",value:0,mortgage:0,pay:0};
 tell("law",`You were sentenced to ${years>=60?"life":years+" year"+(years>1?"s":"")} in prison for ${crime}. They sent you to ${name}.`,{p:87,h:"Back behind bars",tone:"no"});return c.prison}

function deathCause(a){return pick(a<5?["a rare childhood illness","a sudden infection","a household accident"]:a<13?["a bicycle accident","a drowning accident","a rare illness","a playground accident"]:a<25?["a car accident","a freak accident","a sports injury","a sudden illness"]:a<40?["a car accident","an aneurysm","a freak accident","a sudden illness"]:["a sudden heart attack","a car accident","a stroke","an aneurysm"])}
const worstCond=()=>C().conds.map(id=>CONDS[id]).sort((a,b)=>b.h-a.h)[0];
// Nobody recovers from 0 health: whatever took you there was the end.
function zeroHealth(){const c=C();if(!c.alive||c.st.health>0)return false;const w=worstCond();die(w?"complications from "+w.name.toLowerCase():"failing health");return true}
function checkDeath(){const c=C();if(!c.alive)return;
 const worst=worstCond();
 if(zeroHealth())return;
 let p=mortality(c.age)*swing("death",.5);if(c.st.health<25)p+=(25-c.st.health)*.007;
 if(c.habits.drink==="heavy"&&c.car&&c.age>=16)p+=.004;
 if(c.home.type==="homeless")p+=.01;
 if(!ch(p))return;
 let cause;
 if(worst&&worst.h>=4&&c.st.health<45&&ch(.8))cause="complications from "+worst.name.toLowerCase();
 else if(c.age>=70)cause=pick(["natural causes","old age, peacefully in your sleep","heart failure"]);
 else if(c.habits.drink==="heavy"&&c.car&&ch(.5))cause="a drunk-driving crash";
 else cause=deathCause(c.age);
 die(cause)}
function die(cause){const c=C();if(!c.alive)return;c.alive=false;c.cause=cause;c.st.health=0;S.pending=null;S.pq=[];S.case=null;for(const k of ["film","show"]){const m=c.actor?.[k];if(!m)continue;const n=Math.round(m.rate*(k==="show"?m.episodes:1)*(1-(m.cut||0)/100)/2);c.money+=n;c.actor[k]=null;write(`The studio paid your estate ${money(n)}, half the fee for ${m.title}, which you didn't finish.`)}{const p=c.dir?.proj;if(p){if(p.own&&p.tier){const n=p.stage==="cut"?Math.round((p.sale||0)*(p.mine<1?.4:1)):dirRefund(p);if(p.stage==="cut")c.money+=n;if(n)write(`Your estate got ${money(n)} for ${p.title}, the film you were paying for.`)}else if(p.tier&&p.stage==="shoot"){const n=Math.round(p.fee/2);c.money+=n;write(`${p.studio} paid your estate ${money(n)}, half your fee for ${p.title}. Another director will finish it.`)}c.dir.proj=null}}write(`You died of ${cause} at age ${c.age}.`)}

// ---------- Events ----------
// Auto-prompt for the driving test the year a player reaches the driving age of their country.
function drivePrompt(){const c=C();if(c.license||c.drvAsked||c.prison||c.age<driveAge()||S.pending)return;c.drvAsked=true;const D=DRIVE[c.country]||[18,""];
 S.pending={kind:"drive",id:"drive",title:"Time to Drive?",cat:"Driving",text:`You're ${c.age}, old enough to get a driver's license in ${c.country}. ${D[1]} Ready to take the driving test?`,choices:[{i:0,text:"Take the driving test",ok:true},{i:1,text:"Maybe later",ok:true}]}}
// Curveballs come more often when life is going too well: high mood or a rich family doubles their weight at most.
function curveMul(){const c=C();return(1+Math.max(0,c.st.mood-60)/40+(c.wealth==="rich"?.3:0))*swing("trouble")}
function rollEvents(){const count=wpick([1,2,3,4],n=>[30,40,20,10][n-1]);let pool=EVENTS.filter(eligible);
 for(let i=0;i<count;i++){if(!C().alive)return;
  const e=wpick([...pool,null],x=>x?(x.weight??1)*(x.cat==="Curveball"?curveMul():1)*leanMul(x):3);if(!e)continue;
  pool=pool.filter(x=>x.id!==e.id);
  if(e.choices&&e.choices.length){if(S.pending)continue;present(e)}else happen(e)}
 rollFameEvent()}
function eligible(e){const c=C();
 if(c.age<e.minAge||c.age>e.maxAge)return false;
 if((e.id==="t_drivers_test"||e.id==="t_learners_permit")&&c.age<driveAge())return false;
 if(e.id==="p_lawyer_letter"&&c.prison?.left<=1)return false;
 if(!!e.prison!==!!c.prison)return false;
 if(e.once&&S.seen[e.id])return false;
 const last=S.lastAge[e.id];if(last!=null&&c.age-last<(e.cooldown??6))return false;
 if(!meets(e.requires))return false;
 for(const t of tokensOf(e))if(!canBind(t,e.id))return false;
 const fx=e.effects||{};
 if(fx.addCondition&&hasCond(fx.addCondition))return false;
 if(fx.addSibling){const m=ppl("mother")[0];if(!m||m.age>44||!ppl("father").length)return false}
 if(fx.addFriend&&ppl("friend").length>=8)return false;
 // Where homes cost less than the down payment, there is no mortgage to offer.
 if((e.choices||[]).some(x=>x.effects?.buyHome&&HOMES[x.effects.buyHome.type]?.price<=x.effects.buyHome.down))return false;
 return true}
function meets(r){if(!r)return true;const c=C();
 const val=k=>k==="fitness"?c.fit:k==="stress"?c.stress:k==="karma"?c.karma:c.st[k];
 for(const k in r.minStats||{})if(val(k)<r.minStats[k])return false;
 for(const k in r.maxStats||{})if(val(k)>r.maxStats[k])return false;
 if(r.gender&&r.gender!==c.g)return false;
 for(const k in r.minTraits||{})if(trait(k)<r.minTraits[k])return false;for(const k in r.maxTraits||{})if(trait(k)>r.maxTraits[k])return false;
 if(r.mem&&!(c.mem&&c.mem[r.mem]))return false;if(r.noMem&&c.mem&&c.mem[r.noMem])return false;
 const B=(v,x)=>v==null||v===x;
 if(!B(r.hasJob,!!c.job)||!B(r.inSchool,inSchool())||!B(r.inCollege,inCollege())||!B(r.hasPartner,!!partner()))return false;
 if(!B(r.married,partner()?.rel==="spouse")||!B(r.hasDegree,!!c.ed.degree)||!B(r.retired,c.retired)||!B(r.hasRecord,c.record>0))return false;
 if(!B(r.smokes,c.habits.smoke)||!B(r.heavyDrinker,c.habits.drink==="heavy")||!B(r.hasCar,!!c.car)||!B(r.license,c.license)||!B(r.hasPet,pets().length>0))return false;
 if(r.home&&homeInfo().kind!==r.home)return false;
 if(r.wealth&&c.wealth!==r.wealth)return false;
 if(r.minMoney!=null&&c.money<r.minMoney)return false;if(r.maxMoney!=null&&c.money>r.maxMoney)return false;
 if(r.minHeat!=null&&(c.heat||0)<r.minHeat)return false;if(r.minFame!=null&&fame()<r.minFame)return false;if(r.maxFame!=null&&fame()>r.maxFame)return false;
 if(r.hasCondition&&!hasCond(r.hasCondition))return false;if(r.lacksCondition&&hasCond(r.lacksCondition))return false;
 return true}
function tokensOf(e){const t=[e.text,e.title||""];for(const c of e.choices||[])t.push(c.text,c.result,c.failResult||"");const s=new Set();for(const x of t)for(const m of x.matchAll(/\{(\w+)\}/g))s.add(m[1]);return s}
const PERSON_TOK={mother:"mother",father:"father",sibling:"sibling",friend:"friend",child:"child",pet:"pet"};
// Who an event can be about: the youngest and oldest a child or sibling can be, or the pets it can't happen to.
const EV_WHO={s_grandkid:[18],s_tech:[10],s_birthday:[14],a_child_school:[6,17],a_child_trouble:[6,17],a_child_milestone:[2,17],l_kid_pet:[3,16],
 a_sibling_loan:[18],a_sibling_call:[10],c_sibling_fight:[2,17],c_sibling_fort:[2,17],c_sibling_toy:[1,12],cb_sibling_fight:[6],st_sib_secret:[4,20],st_sib_back:[18],cr_family:[12],t_sibling_borrow:[10,21]};
const EV_NOPET={a_pet_cuddle:["fish","horse"],l_pet_cuddle:["fish","horse"],a_pet_mess:["fish","horse"],l_pet_chewed:["fish","parrot","horse"],cb_pet_escaped:["fish","horse"],l_pet_sick:["fish"],cb_pet_sick:["fish"]};
const evPeople=(t,id)=>{const W=EV_WHO[id],N=EV_NOPET[id];return ppl(PERSON_TOK[t]).filter(p=>t==="pet"?!N||!N.includes(p.species):!W||t!=="child"&&t!=="sibling"||p.age>=W[0]&&p.age<=(W[1]??999))};
function canBind(t,id){switch(t){case"boss":case"coworker":return teamOf().some(p=>p.rel===t);case"name":case"city":case"stranger":return true;case"job":return!!C().job;case"partner":return!!partner();case"parent":return parents().length>0;case"car":return!!C().car}
 return PERSON_TOK[t]?evPeople(t,id).length>0:false}
function bind(tokens,eventId){const c=C(),ids={},words={};
 for(const t of [...tokens].sort()){
  if(t==="name")words[t]=c.first;else if(t==="city")words[t]=c.city;else if(t==="job")words[t]=c.job?jobTitle(c.job).toLowerCase():"job";
  else if(t==="car")words[t]=c.car?carInfo(c.car).name.toLowerCase():"car";
  else if(t==="stranger")words[t]=fname(ch(.5)?"male":"female");
  else{const cand=t==="boss"||t==="coworker"?teamOf().filter(p=>p.rel===t):t==="partner"?(partner()?[partner()]:[]):t==="parent"?parents():PERSON_TOK[t]?evPeople(t,eventId):[];const p=pick(cand);if(p){ids[t]=p.id;words[t]=p.first;(words.__role=words.__role||{})[t]=(p.rel==="pet"?p.species:relLabel(p)).toLowerCase()}}}
 return{ids,words}}
const render=(s,w,label)=>{const used=new Set();return s.replace(/\{(\w+)\}/g,(m,k,off,str)=>{const n=w[k];if(n==null)return m;
 const role=label&&w.__role&&w.__role[k];if(!role||used.has(k))return n;used.add(k);
 if(/\b(your|my|our)\s+\w*\s*$/i.test(str.slice(Math.max(0,off-14),off)))return n;
 const start=off===0||/[.!?]\s+$/.test(str.slice(0,off));const t="your "+role+" "+n;return start?cap(t):t})};
// Random events without a choice that are too big to only appear in the life story.
const NEWS_EV={c_new_sibling:["family","A new baby at home",70,"yes","baby"],s_grandkid:["family","You're a grandparent!",70,"yes","baby"],c_asthma:["health","A diagnosis",45,"no"],a_accident:["health","A serious crash",85,"no"],
 a_inheritance:["home","A surprise inheritance",45,"yes","wallet"],l_roof:["home","Storm damage",45,"no"],cb_pipe_burst:["home","A burst pipe",45,"no"],cb_break_in:["home","A break-in",45,"no"],cb_bad_tip:["home","A bad investment",45,"no","wallet"]};
function happen(e){S.seen[e.id]=1;S.lastAge[e.id]=C().age;const b=bind(tokensOf(e),e.id),before=clone(C());
 if(e.effects)apply(e.effects,b.ids);const N=NEWS_EV[e.id],t=render(e.text,b.words,true),d=diff(before,C());if(N&&NEWS)tell(N[0],t,{d,h:N[1],p:N[2],tone:N[3],ic:N[4],who:e.effects?.addSibling?[clone(C().people.at(-1))]:Object.values(b.ids).map(person).filter(Boolean).map(clone)});else write(t,d,before.age);if(e.effects?.death)die(e.effects.death)}
function present(e){S.seen[e.id]=1;S.lastAge[e.id]=C().age;const b=bind(tokensOf(e),e.id);
 S.pending={kind:"event",id:e.id,title:cap(render(e.title||"Something happened",b.words)),cat:e.cat||"Life",text:render(e.text,b.words,true),choices:e.choices.map((x,i)=>({i,text:render(x.text,b.words),ok:meets(x.requires),hide:x.only&&!meets(x.requires),note:choiceNote(x)})).filter(x=>!x.hide),ids:b.ids,words:b.words}}
function choose(i){const oldFame=fame();choose0(i);fameMood(oldFame);if(zeroHealth())return;while(!S.pending&&S.pq&&S.pq.length){const p=S.pq.shift();if(!stalePrompt(p))S.pending=p}}
// An earlier answer this year can make a waiting prompt pointless: you quit the job, lost the person or went to prison.
function stalePrompt(p){const c=C(),x=p.ctx||{};
 if(Object.values(p.ids||{}).some(id=>{const q=person(id);return!q||!q.alive}))return true;
 if(p.kind==="event"){const e=EVENTS.find(q=>q.id===p.id),r=e?.requires||{};return!e||!!e.prison!==!!c.prison||!!r.hasJob&&!c.job||!!r.hasPartner&&!partner()||!!r.hasCar&&!c.car}
 if(p.kind==="coinev")return!!c.prison||c.inv?.coin?.n!==x.n;
 if(p.kind==="depl")return p.step!=="medal"&&(!!c.prison||!isMil(c.job));
 if(p.kind==="judp")return!!c.prison||!onBench();
 if(p.kind==="astp")return!c.astro||!!c.prison||(x.id==="mission"&&!c.astro.seat)||(x.id==="seat"&&!astActive());
 if(p.kind==="pcop")return!c.pco||!!c.prison||!!c.fugitive||x.id==="set"&&!pcoProj(x.j)||x.id==="screen"&&pcoProj(x.j)?.stage!=="cut"||x.id==="date"&&pcoProj(x.j)?.stage!=="ready"||!!x.w&&!pcoMan(c.pco,x.w)||!!x.s&&!pcoShow(c.pco,x.s);
 if(p.kind==="luxp")return!c.lux||!!c.prison;
 if(p.kind==="mobp")return!c.mob||c.mob.stage!=="in"||!!c.prison;
 if(p.kind==="dlrp")return!c.dlr||c.dlr.quit||!!c.prison;
 if(p.kind==="husp")return!c.hust||!!c.prison;
 if(p.kind==="modlp")return!c.modl||!!c.prison;
 if(p.kind==="prdp")return!c.prod||!!c.prison;
 if(p.kind==="athp")return!c.ath||!!c.prison||(x.id!=="hof"&&c.ath.stage!=="pro");
 if(p.kind==="polp")return!c.pol||!!c.prison;
 if(p.kind==="musp")return!c.mus||!!c.prison||!!c.fugitive;
 if(p.kind==="dirp")return!!c.prison||!!c.fugitive||x.id==="set"&&!dirShooting()||x.id==="call"&&!!C().dir?.proj;
 if(p.kind==="house")return!!c.prison||(x.why==="out"?c.home.type!=="studio":homeInfo().kind!=="none");if(p.kind==="tuition")return!!c.prison||!inCollege();
 if(p.kind==="bizev")return!c.biz||!!c.prison&&x.id!=="bank";if(x.id==="ceo"&&(c.biz||c.prison||c.fugitive||c.retired))return true;
 // A co-star can die between the nomination and the ceremony.
 if(p.kind==="award"&&p.step===0&&x.noms){const live=x.noms.map(n=>n.kind!=="co"||n.id==null||!!person(n.id)?.alive);if(live.includes(false)){p.rows=p.rows.filter((_,i)=>live[i]);x.noms=x.noms.filter((_,i)=>live[i])}}
 if(p.kind==="link"){if(x.id==="spoil"&&(c.actor?.universe?.stage!=="signed"||c.prison||c.fugitive))return true;if(["care","split","wed"].includes(x.id)&&!c.biz)return true;if(x.id==="wed"&&!person(x.who)?.alive)return true;if(x.slot&&!c.actor?.[x.slot])return true;if(x.id==="clash"&&(x.job?!c.job:!c.biz))return true;return!!c.prison&&["fit","clash","set","wed"].includes(x.id)}
 if(["carpet","pressTour","scandal","reboot","universe","tvraise","fan"].includes(p.kind)&&(c.prison||c.fugitive))return true;
 return!!c.prison&&["meet","drive","party","nolicense","cargift"].includes(p.kind)}
function choose0(i){const p=S.pending;if(!p)return;S.pending=null;
 if(p.kind==="childactor")return resolveChildActor(i);
 if(p.kind==="drive"){if(i===1)write("You put off the driving test for now. You can take it any time from Licenses.");return}
 if(p.kind==="grad"){if(p.id==="gradc"){write(["You decided to keep studying.","You started looking for a job in your field.","You decided to take some time off and enjoy it."][i]||"You took a breath.");if(i===2)add("mood",3);return}write(["You decided to go to college.","You decided to join the workforce and start earning.","You decided to join the military.","You decided to take some time off and figure things out."][i]||"You took a breath.");if(i===3)add("mood",3);return}
 if(p.kind==="babyname")return resolveBabyName(p);if(p.kind==="house")return resolveHouse(p,i);if(p.kind==="tuition")return resolveTuition(p,i);if(p.kind==="party")return resolveParty(p,i);if(p.kind==="tenant")return resolveTenant(p,i);if(p.kind==="moveout")return resolveMoveOut(p,i);if(p.kind==="inspdmg")return resolveInspDmg(p,i);if(p.kind==="cargift")return resolveCarGift(p,i);if(p.kind==="kid")return resolveKid(p,i);
 if(p.kind==="trial")return resolveTrial(p,i);if(p.kind==="arrest")return resolveArrest(p,i);if(p.kind==="riot")return resolveRiot(p,i);if(p.kind==="nolicense")return resolveNoLicense(p,i);if(p.kind==="lawyer")return resolveLawyer(p,i);if(p.kind==="plea")return resolvePlea(p,i);
 if(p.kind==="visa")return resolveVisa(p,i);if(p.kind==="coinev")return coinResolve(p,i);if(p.kind==="bizev")return bizResolve(p,i);if(p.kind==="dirp")return dirResolve(p,i);if(p.kind==="judp")return judResolve(p,i);if(p.kind==="musp")return musResolve(p,i);if(p.kind==="polp")return polResolve(p,i);if(p.kind==="athp")return athResolve(p,i);if(p.kind==="prdp")return prdResolve(p,i);if(p.kind==="modlp")return modlResolve(p,i);if(p.kind==="astp")return astResolve(p,i);if(p.kind==="husp")return husResolve(p,i);if(p.kind==="dlrp")return dlrResolve(p,i);if(p.kind==="mobp")return mobResolve(p,i);if(p.kind==="pcop")return pcoResolve(p,i);if(p.kind==="depl")return milResolve(p,i);if(p.kind==="link")return resolveLink(p,i);if(["carpet","award","scandal","fan","legacy","reboot","universe","tvraise","industry","pressTour"].includes(p.kind))return resolveActing(p,i);
 if(p.kind==="visa")return resolveVisa(p,i);if(p.kind==="coinev")return coinResolve(p,i);if(p.kind==="bizev")return bizResolve(p,i);if(p.kind==="dirp")return dirResolve(p,i);if(p.kind==="judp")return judResolve(p,i);if(p.kind==="musp")return musResolve(p,i);if(p.kind==="polp")return polResolve(p,i);if(p.kind==="athp")return athResolve(p,i);if(p.kind==="prdp")return prdResolve(p,i);if(p.kind==="modlp")return modlResolve(p,i);if(p.kind==="astp")return astResolve(p,i);if(p.kind==="husp")return husResolve(p,i);if(p.kind==="dlrp")return dlrResolve(p,i);if(p.kind==="mobp")return mobResolve(p,i);if(p.kind==="luxp")return luxResolve(p,i);if(p.kind==="depl")return milResolve(p,i);if(p.kind==="link")return resolveLink(p,i);if(["carpet","award","scandal","fan","legacy","reboot","universe","tvraise","industry","pressTour"].includes(p.kind))return resolveActing(p,i);
 if(p.kind==="meet")return resolveMeet(p,i);
 const e=EVENTS.find(x=>x.id===p.id);
 if(!e||!e.choices[i]||!p.choices.find(q=>q.i===i)?.ok)return;
 const x=e.choices[i];if(x.fight){startFight(x.fight);for(const k in x.effects?.traits||{})addTrait(k,x.effects.traits[k]);return}
 const worked=ch(choiceOdds(x)),fx=worked?x.effects:x.failEffects,text=worked?x.result:(x.failResult||x.result);
 const before=clone(C());if(fx)apply(fx,p.ids);write(render(text,p.words),diff(before,C()));if(fx?.death)die(fx.death)}
function apply(fx,ids){const c=C(),oldFame=fx.fame!=null?fame():0;
 for(const k in fx.stats||{})add(k,fx.stats[k]);
 for(const k in fx.traits||{})addTrait(k,fx.traits[k]);if(fx.mem){const c2=C();(c2.mem||(c2.mem={}))[fx.mem]=true}
 if(fx.stress)add("stress",fx.stress);if(fx.fitness)add("fitness",fx.fitness);if(fx.karma)add("karma",fx.karma);
 if(fx.money&&!(fx.money<0&&c.age<18))c.money+=fx.money;
 for(const t in fx.relationship||{})for(const id of targets(t,ids))closer(id,fx.relationship[t]);
 if(fx.addCondition&&!hasCond(fx.addCondition)&&CONDS[fx.addCondition])c.conds.push(fx.addCondition);
 if(fx.cureCondition)c.conds=c.conds.filter(x=>x!==fx.cureCondition);
 if(fx.addFriend)addFriend();
 if(fx.addSibling)c.people.push(mkPerson("sibling",null,0,c.last,ri(55,80)));
 if(fx.grades)c.ed.grades=clamp(c.ed.grades+fx.grades);
 if(fx.performance&&c.job)c.job.perf=clamp(c.job.perf+fx.performance);
 if(fx.fired)endJob();
 if(fx.breakUp&&partner()){const id=partner().id;c.people=c.people.filter(p=>p.id!==id)}
 if(fx.criminalRecord){c.record++;logCrime("an offense")}
 if(fx.license)c.license=true;
 if(fx.wreckCar&&c.car){dropCar()}
 if(fx.addict)for(const k in fx.addict)c.addict[k]=clamp(c.addict[k]+fx.addict[k]);
 if(fx.learn)c.learn=Math.min(40,c.learn+fx.learn);
 if(fx.followers)fameFollowers(fx.followers);
 if(fx.fame!=null)publicFameChange(fx.fame,oldFame);
 if(fx.prison)startTrial(fx.prisonFor||"your crimes",[1,fx.prison],"You were arrested.");
 if(fx.prisonDelta&&c.prison){c.prison.left=Math.max(1,c.prison.left+fx.prisonDelta);c.prison.total+=fx.prisonDelta}
 if(fx.behave&&c.prison)c.prison.behave=clamp(c.prison.behave+fx.behave)
 if(fx.buyHome&&HOMES[fx.buyHome.type]&&homeInfo().kind!=="own"){const pr=HOMES[fx.buyHome.type].price,loan=Math.max(0,pr-fx.buyHome.down);c.home={type:fx.buyHome.type,value:pr,mortgage:loan,pay:Math.round(loan*.0726)}}
 if(fx.addPet&&PETS[fx.addPet]&&pets().length<PET_MAX)c.people.push(mkPet(fx.addPet));
 if(fx.petDies){const p=person(ids.pet);if(p&&p.rel==="pet")p.alive=false}}
function targets(t,ids){if(ids[t])return[ids[t]];
 if(t==="parents")return parents().map(p=>p.id);
 if(t==="family")return alive().filter(p=>isFamily(p.rel)||p.rel==="spouse").map(p=>p.id);
 if(t==="partner")return partner()?[partner().id]:[];
 if(t==="parent"){const p=pick(parents());return p?[p.id]:[]}
 const p=pick(ppl(t));return p?[p.id]:[]}
function addFriend(){if(ppl("friend").length>=8)return null;const f=mkPerson("friend",null,Math.max(1,C().age+ri(-2,2)),null,ri(40,65));C().people.push(f);S.friendsMade++;return f}
