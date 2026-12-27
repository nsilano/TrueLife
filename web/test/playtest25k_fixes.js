// Bugs found by the 25,000-life actor and company playtest.
const fs=require("fs"),vm=require("vm"),assert=require("assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
const engine=h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"));
vm.runInNewContext(engine+`
var ui={};
const clear=()=>{S.pending=null;S.pq=[];S.verdict=null};
const fresh=(g="female")=>{newLife("Test","Person",g,{country:"United States"});clear();S.bizM=null;ui={};const c=C();c.age=35;c.money=5e7;c.ed.stage="finished";c.job=null;c.people=[];c.record=0;c.home={type:"studio",value:0,mortgage:0,pay:0};c.drvAsked=true;return c};
const star=(age=35,o={})=>{const c=fresh();c.age=age;c.yr=newYear();c.actor={skill:90,renown:80,credits:[],agent:null,rep:80,professional:60,...o};for(let i=0;i<8;i++)c.actor.credits.push({title:"Old "+i,role:"Lead",age:age-1-i%3,net:1e5,rate:1e5,perf:80,genre:"Drama",studio:"X",part:"A B",tx:1});return c};
const film=(c,o={})=>({title:"Test Film",role:"Lead",part:"Jo Hale",genre:"Drama",studio:"X",year:c.age,rate:1e6,cut:0,score:80,script:90,perf:95,cast:[],pop:80,fame:80,budget:5e7,share:0,...o});
const last=()=>S.log.at(-1).e.at(-1)[0],body=r=>r.modal?.body||r.m;
let c,b,r;
// ---- Acting ----
c=star();awardResolve({kind:"award",ctx:{t:"Quill: First Ember",nm:"X",tv:false,noms:[{cat:"Best Picture",kind:"show",odds:10}]}},false);assert.equal(S.verdict.rows[0][1],"Best Picture (Quill: First Ember)");
// Interviews help the released project and its cast, not whatever is filming now
c=star();const mate=mkPerson("cast",null,30,null,50);c.people=[mate];const done=film(c,{season:0,cast:[{role:"Lead",id:mate.id}]});c.actor.credits.unshift({title:"Test Film",role:"Lead",age:c.age,pop:60,critical:60,net:1,perf:80});c.actor.show=film(c,{title:"Other",season:2,episodes:8,pop:50});
resolveCarpet({kind:"carpet",step:1,mode:"premiere",ctx:{t:"Test Film",...releaseRef(done)}},2);assert.equal(c.actor.credits[0].pop,64);assert.equal(c.actor.show.pop,50);castCloser(releaseRef(done),3);assert.equal(mate.close,53);
// No comebacks, scandals or premieres you can't take part in
for(const why of ["prison","fugitive","retired"]){c=star(50);c.actor.credits=[{title:"Hit",role:"Lead",age:30,net:1e6,rate:1e6,perf:90,genre:"Drama",studio:"X",part:"Jo Hale",hit:true}];c[why]=why==="prison"?{total:5,left:5,served:0,crime:"x",behave:50}:true;for(let i=0;i<400;i++){rebootCheck();scandalCheck();premierePrompt(film(c),false);pressTourPrompt(film(c),false)}assert(!S.pending&&!S.pq?.length,why);if(why!=="retired")assert(stalePrompt({kind:"reboot"})&&stalePrompt({kind:"carpet"}))}
for(const [age,credits] of [[15,[{role:"Lead",age:14}]],[35,[{role:"Extra",age:34}]],[70,[{role:"Lead",age:20}]]]){c=star(age);c.actor.renown=5;c.actor.credits=credits.map(x=>({title:"x",net:1,...x}));for(let i=0;i<600;i++)scandalCheck();assert(!S.pending,"no scandal at "+age)}
c=star();for(let i=0;i<600&&!S.pending;i++)scandalCheck();assert.equal(S.pending.kind,"scandal");
// A comeback you can't sign yet says so
for(const on of [true,false]){c=star();const f={id:"x",kind:"reboot",tv:false,title:"Hit (Reboot)",root:"Hit",studio:"X",role:"Lead",part:"Jo Hale",genre:"Drama",rate:1e6,eps:0,script:70,cast:[]};c.actor.fr=[f];c.actor.universe={i:0,stage:"signed",exclusive:on,n:1,total:4,rate:1e6,share:3,pop:50,fans:0,last:30,history:[]};rebootPrompt(f);const p=S.pending||S.pq[0];assert.equal(p.choices[0].ok,!on);assert.equal(/can't sign yet/.test(p.text),on)}
// Contract talks open only after every third film you make
c=star();c.actor.universe={i:0,stage:"signed",n:1,total:4,rate:1e6,share:3,pop:50,fans:0,last:30,history:[]};actorAction("universeHoldoutDo");clear();c.actor.universe.stage="signed";const fee=c.actor.universe.rate;for(let i=0;i<20;i++){c.age++;c.yr=newYear();clear();actorAction("universeHoldoutDo")}assert.equal(c.actor.universe.rate,fee);assert(!universeCanHold(c.actor));c.actor.universe.history=["a","b"];assert(!universeCanHold(c.actor));c.actor.universe.history.push("c");assert(universeCanHold(c.actor));
// Dead co-stars aren't nominated
for(let i=0;i<300;i++){c=star();const s=film(c,{season:3});ensureCast(s);for(const m of s.cast)person(m.id).alive=false;awardCheck(s,true,{critical:95,impact:90,retention:95,season:3});awardSeason();assert(!S.pending||!S.pending.ctx.noms.some(n=>n.kind==="co"))}
// A renewed show lets you commit again; a cancelled one has no premiere
let renewed=0,ended=0;for(let i=0;i<300;i++){c=star();c.actor.show=film(c,{season:1,episodes:8,year:c.age-1,commitment:"commitMethod"});finishSeries(true);const all=[S.pending,...S.pq||[]].filter(Boolean);if(c.actor.show){renewed++;assert(!c.actor.show.commitment)}else{ended++;assert(!all.some(p=>["carpet","pressTour"].includes(p.kind)&&p.mode!=="awards"))}clear()}assert(renewed&&ended);
// Contacts you barely know fade and don't cost mood
c=star(40);c.people=[mkPerson("cast",null,30,null,30),mkPerson("cast",null,30,null,70),mkPerson("cast",null,30,null,20)];c.people[1].kept=true;c.people[2].actorRelation="Rival";yPeople();assert.equal(c.people.length,3);c.age++;yPeople();assert.equal(c.people.length,2);assert(c.people.every(p=>p.kept||p.actorRelation));
// Teaching is taxed, text is right
c=star(65);c.actor.credits.push(...Array.from({length:15},(_,i)=>({title:"Z"+i,role:"Lead",age:40,net:1,tx:1})));actorAction("legacyTeachDo");const lp=c.actor.legacyPay;assert(lp>0);yMoney();assert(c.finance.inc.some(x=>x[0]==="Teaching and tours"&&x[1]===lp));assert.equal(c.actor.legacyPay,0);
assert.equal(yearsWord(1),"1 year");assert.equal(yearsWord(3),"3 years");
c=fresh("male");c.age=80;assert.equal(castPart("a clever kid"),"a clever inventor");assert.equal(castPart("a maid of honor"),"a best man");c=fresh();c.age=20;assert.equal(castPart("a farm boy"),"a farm girl");assert.equal(castPart("a clever kid"),"a clever kid");c.age=40;assert.equal(castPart("a farm boy"),"a farm hand");
for(const m of Object.values(CASTING.swap))for(const k in m)assert([...CASTING.film,...CASTING.tv].some(x=>x[2]===k),k);
// ---- Companies ----
// Every business plays its own way now, so chocolate is made ordinary here to test what all companies share.
delete BIZ_PLAY.chocolate;
const firm=(o={})=>{const c=fresh();bizAction("foundDo|chocolate");Object.assign(c.biz,{staff:bizStaff("chocolate",4)},o);clear();return c};
const goPublic=c=>{Object.assign(c.biz,{locs:10,capital:2e6,years:5,net:4e6});c.yr=newYear();bizAction("roadGo",{bzfloat:25});c.biz.road.dem=100;c.biz.road.i=3;while(!c.biz.pub){c.yr=newYear();if(!c.biz.road)bizAction("roadGo",{bzfloat:25});c.biz.road.dem=100;c.biz.road.i=3;bizAction("offerDo",{bzoffer:1})}clear()};
// A small personal debt no longer sells a big company
c=firm({locs:50,capital:3e7,net:2e7,years:9});c.money=-45000;bankrupt();assert(c.biz);assert.equal(c.money,0);assert.equal(c.biz.loan,45000);assert(!c.bankrupt);
c=firm({locs:50});goPublic(c);c.biz.net=2e7;let own=bizOwn(c.biz);c.money=-45000;bankrupt();assert(c.biz.pub&&bizOwn(c.biz)<own&&bizOwn(c.biz)>own-1);assert(Math.abs(bizOwn(c.biz)+c.biz.holders.reduce((n,h)=>n+h.pct,0)-100)<.001);
c=firm({locs:1,capital:1000,net:0});c.money=-9e6;bankrupt();assert(!c.biz&&c.bankrupt);
// Divorce settles the cash first, so the buyout button knows what's left
c=firm({capital:8e6});c.money=2.6e6;c.invest=0;let sp=mkPerson("spouse",null,40,null,20);c.people=[sp];interact("breakup",sp.id);assert.equal(c.money,1.3e6);assert.equal(S.pending.choices[1].ok,false);
// An heir can sell, step down, and isn't blamed for the parent's books
c=firm();goPublic(c);c.biz.pub.year=69;c.biz.seen={strike:68};c.biz.heat=3;c.biz.fudge=5;c.age=70;c.people=[mkPerson("child",null,30,c.last,80)];c.alive=false;continueAs(c.people[0].id);b=C().biz;assert.equal(b.pub.year,29);assert.equal(b.seen.strike,28);assert.equal(b.heat,0);assert(/Step down/.test(bizAction("resign").ask?.title));
// Prompts about a company you just lost never show
c=firm();S.pq=[];c.biz=null;assert(stalePrompt({kind:"bizev",ctx:{id:"strike"}}));
// Moving abroad doesn't reprice the company
c=firm({capital:8e6});const cost=bizPx(640000);b=c.biz;assert.equal(b.at,"United States");c.country="Nigeria";assert.equal(bizPx(640000),cost);assert(px(640000)<cost);c.biz=null;assert.equal(bizPx(640000),px(640000));
// Companies for sale cost about what they're worth
{let t=0,n=0;for(let i=0;i<150;i++){c=fresh();c.money=1e12;for(const L of bizMarket().sale){c.biz=null;const q=bizCreate(L.ind,L.name,L.locs,L.capital,1);q.net=L.net;q.track=4;t+=bizValue(q)/L.price;n++}c.biz=null}assert(t/n<1&&t/n>.85,"value/price "+t/n)}
// A hired CEO who faked the books can still be caught after quitting
c=fresh();ceoAnswer({ind:"chocolate",name:"X",own:"Y",locs:8,net:1e6,salary:3e5},0);clear();c.biz.reports=[{age:34,net:1e6}];c.biz.years=1;bizAction("cookDo");bizAction("resignDo");assert(c.bizHeat&&c.bizHeat.hired);
c=firm({heat:0});bizGone("sold");assert(!c.bizHeat);
// The plan follows the price you pick
c=firm();b=c.biz;for(const k of [.7,1.6]){const p=b.products[0];bizAction("planDo|"+p.id,{bzshare:1,bzprice:px(bizPrice(p.type))*k});assert.equal(p.units,bizDemandUnits(b,p))}
c=firm({locs:9});b=c.biz;for(const p of b.products)p.units=bizDemandUnits(b,p);b.capital=-1e5;bizBank(b);choose(1);assert.equal(b.locs,6);for(const p of b.products)assert(Math.abs(p.units/bizDemandUnits(b,p)-1)<.12);
clear();bizEvent("pricewar");choose(0);for(const p of b.products)assert(Math.abs(p.units/bizDemandUnits(b,p)-1)<.12);
// A forecast is judged on the same profit it was based on
c=firm();goPublic(c);b=c.biz;b.pub.guide=0;b.pub.target=900000;b.net=1e6;bizPublicYear(b,8e5);assert(S.log.at(-1).e.some(x=>/You beat your cautious forecast/.test(x[0])));
// The bank closes a company whose debt never shrinks
c=firm({staff:[],salary:0});b=c.biz;for(const p of b.products)p.units=0;b.capital=-38000;c.age++;bizYear();assert.equal(S.pending.ctx.id,"bank");choose(3);assert(b.owed>0);clear();c.age++;c.yr=newYear();bizYear();assert.equal(c.biz,null);
// On the run: no orders, no salary
c=firm({capital:1e7,salary:2e5});c.fugitive=true;assert(/in hiding/.test(body(bizAction("work"))));assert.equal(bizTake(c.biz),0);c.bizPay=0;c.biz.care="hire";c.age++;bizYear();assert.equal(c.bizPay,0);
// Your own money comes back untaxed; profit is still taxed
c=firm({capital:1e6});c.money=5e6;c.bizDiv=0;bizAction("investDo",{pf1:1e6});bizAction("bonusDo",{pf1:15e5});assert.equal(c.bizDiv,5e5);assert.equal(c.biz.paidIn,0);
// Sell-and-rebuy, empty offices, wording
c=firm();goPublic(c);c.age+=2;c.yr=newYear();bizAction("sellSharesDo",{bzpct:10});own=bizOwn(c.biz);bizAction("buySharesDo",{bzpct:10});assert.equal(bizOwn(c.biz),own);
c=firm({staff:[],years:2});for(let i=0;i<300;i++){c.biz.seen={};clear();bizRollEvent();assert.notEqual(S.pending?.ctx.id,"raise")}
assert.equal(bizKind(bizInd("pharma")),"a Pharmaceuticals company");assert.equal(bizKind(bizInd("brewery")),"a Brewery");assert.equal(bizPlaces(bizInd("cars")),"factories");
// A bar that only appears after the choice is left out, not shown as NaN.
c=firm({staff:[],years:2});b=c.biz;clear();bizEvent("pricewar");{const heir={name:"A B",ready:20,smarts:50};let n=0;Object.defineProperty(b,"heir",{configurable:true,get:()=>n++?heir:undefined});choose(0);assert(!JSON.stringify(S.verdict?.rows||[]).includes("NaN"));delete b.heir}
// Living brothers and sisters never share a first name.
c.people=[];for(let i=0;i<5;i++)c.people.push(mkPerson("child","male",0,c.last,90));assert.equal(new Set(c.people.map(p=>p.first)).size,5);
for(let i=0;i<60;i++){const L=[...adoptOffers()||c.adoptPool||[]];assert.equal(new Set([...L.map(x=>x.first),...c.people.map(p=>p.first)]).size,L.length+5)}
console.log("PASS 25k playtest fixes");
`,{console,assert,Math,JSON,setTimeout});
