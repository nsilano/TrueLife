const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
const end=h.indexOf("try{\n S=load();");
const stub={addEventListener(){},querySelectorAll(){return []},getElementById(){return null},body:{}};
const ctx={console,assert,document:stub,window:{addEventListener(){}},localStorage:{getItem(){return null},setItem(){}},setTimeout(){},clearTimeout(){}};
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),end)+`
newLife("Alex","Moss","male",{country:"United States"});
const mkco=(cash=5e8)=>{const c=C();c.country="United States";c.age=35;c.prison=null;c.fugitive=false;c.retired=false;c.alive=true;c.biz=null;c.bizPast=[];c.job=null;c.money=9e8;c.st.smarts=80;S.pending=null;S.pq=[];c.yr.uses={};devBizOpen("ai");const b=C().biz;b.capital=cash;b.salary=0;return b};
{
 const b=mkco(),p=b.play,g=bizSect(bizInd(b.ind)).g;
 const prices=()=>[aiStarPay(b),aiTuneCost(b),aiCost(b,2),aiLabCost(b),aiAdoptCost(b)];
 let before=prices();b.rev=5.2e9;assert.deepEqual(prices(),before);console.log("Annual researcher, tuning, training, lab, adoption",before);
 const ten=limit=>{b.up=100;let spent=0;for(let i=0;i<10;i++){b.up=Math.max(0,b.up-wearLoss(b.up));if(b.up<=limit||i===9)while(b.up<100){const q=upkeepQuote(b,g);spent+=q.cost;b.up+=q.gain}}return spent};
 console.log("10 years maintained / neglected",ten(99),ten(30));assert(ten(99)<ten(30));
}
{
 const b=mkco(),p=b.play;Object.assign(p,{subs:1.3e6,biz:3.5e6,bizOn:true,aware:.5,trust:95,price:5,rent:5e9});b.up=95;b.brand=90;aiTop(p).sk.fill(60);p.plans=[{id:"test",name:"Plus",price:5,use:1}];
 let lead=0;for(let i=1;i<=15;i++){let x=aiNext(b);aiSwitch(b,x);p.yr++;p.subs=x.paid;p.biz=x.biz;
 const L=aiPool(b);assert.equal(Math.round(p.subs+p.biz)+L.reduce((n,t)=>n+t.n,0),Math.round(aiMarket(p)));if(!lead&&p.subs+p.biz>Math.max(...L.map(t=>t.n)))lead=i}
 console.log("Years to lead",lead);assert(lead);
}
{
 const b=mkco(),p=b.play;p.subs=20000000;p.free=0;
 for(let i=0;i<5;i++)p.models.push({...p.models[0],id:"copy"+i,born:C().age+i});
 const need=aiNeed(b);aiAudience(p);let old=p.models.slice(0,-1).map(m=>m.users);assert.equal(new Set(old).size,5);
 p.yr++;p.subs*=2;aiAudience(p);assert(p.models.slice(0,-1).every((m,i)=>m.users<old[i]));
 assert.equal(p.models.reduce((n,m)=>n+m.users,0),p.subs);const used=aiLoad(b);assert(Math.abs(used.models.reduce((n,m)=>n+m[1],0)-used.need)<.001);
}
{
 for(const count of [1,2,3]){
  const b=mkco(),p=b.play;p.lab=count===3;p.rent=1e9;
  for(let yr=0;yr<10;yr++){
   while(aiRuns(p).length<count)aiMake(b,{parent:aiTop(p).id,size:2,time:1,safe:1,pts:[2,2,2,2,2,2]});
   assert.equal(aiMaxed(p),count>1);aiAdvance(b);
   for(const m of p.models.filter(m=>m.st==="ready"))if(aiAvg(m.sk)>aiAvg(aiTop(p).sk))aiRelease(b,m,false);else m.st="off";
   assert(aiAvg(aiTop(p).sk)<=p.tech)
  }
  console.log(count,"slots after ten years",aiAvg(aiTop(p).sk),p.models.length-1,"started")
 }
 const b=mkco(),p=b.play,t={...aiTop(p),id:"old",st:"training",left:2,sk:Array(6).fill(10)};p.models.push(t);
 const drop=(v,shared)=>{const m={...aiTop(p),id:uid(),releasedBefore:false,sk:Array(6).fill(v),shared};p.models.push(m);aiRelease(b,m,true)};
 drop(40,true);assert.equal(t.sk[0],10);drop(40,false);drop(50,false);assert.equal(t.sk[0],13);aiAdvance(b);assert.equal(t.left,1)
}
{
 const b=mkco(1e12),p=b.play;p.boss=false;p.rent=1e9;p.lab=true;
 const parent=aiTop(p),draft={pts:[2,2,2,2,2,2],size:0,time:1,safe:1,focus:1,parent:parent.id};
 p.draft=draft;
 assert.equal(aiEffortLeft(draft),0);
 bizAction("pl_pt|2:1");assert.equal(draft.pts[2],2);
 bizAction("pl_pt|0:-1");bizAction("pl_pt|2:1");assert.equal(draft.pts.join(),"1,2,3,2,2,2");
 bizAction("pl_duration|5");assert.equal(aiEffort(draft),30);bizAction("pl_effortReset");assert(draft.pts.every(x=>x===5));
 bizAction("pl_duration|1");assert.equal(aiEffortLeft(draft),-18);assert(!bizAction("pl_trainDo",{ainame:"Too many"}).ok);assert.equal(aiRuns(p).length,0);
 bizAction("pl_duration|5");draft.size=3;draft.focus=0;
 const flagshipAim=aiAvg(aiAim(b,draft)),budget={...draft,pts:[2,2,2,2,2,2],time:1,size:0,focus:1};
 assert(flagshipAim>aiAvg(aiAim(b,budget)));assert(aiCost(b,3,5)>aiCost(b,0,1));assert(aiCost(b,3,5)>aiCost(b,3,2));
 const cash=b.capital;assert(bizAction("pl_trainDo",{ainame:"Flagship"}).ok);const long=aiRuns(p)[0],initial=aiAvg(long.sk);assert.equal(long.left,5);assert.equal(long.planYears,5);assert(long.research);assert(b.capital<cash);
 for(let y=1;y<=5;y++){
  p.draft={...budget,pts:budget.pts.slice(),parent:parent.id};assert(bizAction("pl_trainDo",{ainame:"Budget "+y}).ok);
  const short=aiRuns(p).find(m=>m!==long);assert(short&&aiW(short)<aiW(long));assert.equal(short.left,1);
  p.tech+=2;p.ceil+=2;aiAdvance(b);assert.equal(short.st,"ready");aiRelease(b,short,true);
  assert.equal(long.left,5-y);assert(aiAvg(long.sk)>=initial);if(y<5)assert.equal(long.st,"training");
 }
 assert.equal(long.st,"ready");assert(aiAvg(long.sk)>initial);assert(long.sk.every(v=>v<=p.tech));assert.equal(aiLive(p).length,6);
 aiRelease(b,long,true);assert.equal(aiLive(p).length,7);
 p.draft={...budget};const html=WAY.ai.view(b,"train").html;
 assert.equal((html.match(/data-x="bizway\\|trainskill:/g)||[]).length,6);
 assert(WAY.ai.view(b,"traincompare").html.includes(p.riv[0].co));assert(WAY.ai.view(b,"traineffort").html.includes("pl_pt|0:-1"));
 console.log("Five-year flagship alongside five one-year releases; effort budget, costs, technology and leaderboard PASS");
}
{
 const b=mkco(1e10),p=b.play;p.dcs=[{k:0,n:23,left:0}];assert.equal(aiOwn(p),5750000);assert.equal(p.dcs.length,23);
 const d=p.dcs[0],price=siteSale(d);assert.equal(sitePower(b,d),250000*aiPower(b));
 for(let i=0;i<3;i++){bizAction("pl_expandDo|all0");assert(p.dcs.every(x=>x.up));siteYear(p,[])}
 assert.equal(siteLevel(d),4);assert.equal(siteSale(d),price);assert.equal(siteQuote(b,d),null);
 for(let i=0;i<5;i++)siteYear(p,[]);assert.equal(siteLevel(d),3);
 const cash=b.capital;bizAction("pl_ownDo|"+d.id);assert.equal(b.capital,cash+price);assert.equal(p.dcs.length,22)
}
`,ctx);
