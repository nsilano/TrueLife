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
 const b=mkco(1e12),p=b.play;p.boss=false;p.subs=1e7;p.free=0;p.biz=0;p.dcs=[];p.rent=aiNeed(b)*1.2;
 const d={size:2,time:1,pts:[2,2,2,2,2,2],safe:1,focus:0,parent:aiTop(p).id},q=aiCapacityQuote(b,d);
 assert.equal(q.existing,0);assert.equal(q.added,q.r.training);assert(q.short>0&&!q.userShort);assert.equal(q.r.used,q.r.all-q.need);
 assert(aiCapacityStatus(q).desc.includes("Current users are covered"));p.rent=aiNeed(b)*.8;assert(aiCapacityQuote(b,d).userShort>0);
 p.rent=aiNeed(b)*10;assert(aiCapacityQuote(b,d).spare>0);p.boss=true;p.rent=0;assert(aiCapacityQuote(b,d).r.rent>aiCapacityQuote(b,d).now.rent);
 const m=aiTop(p),html=WAY.ai.view(b,"market").html,model=WAY.ai.view(b,"model",m.id).html;
 assert.equal((html.match(/ai-skill-row/g)||[]).length,6);assert.equal((model.match(/ai-skill-row/g)||[]).length,6);
 assert(!model.includes("Allocate Training Effort"));assert(WAY.ai.view(b,"modelskill",m.id+":0").html.includes(p.riv[0].co));
 assert(WAY.ai.view(b,"modelcompare",m.id).html.includes("Reasoning"));assert(WAY.ai.view(b,"train").html.includes("This new model (training)"));
 assert(WAY.ai.view(b,"dc").html.includes("Training")||WAY.ai.view(b,"dc").html.includes("Users are served first"));
 console.log("Computing estimates: full, training shortfall, user shortfall, auto rent; shared skill layout PASS");
}
{
 const b=mkco(1e13),p=b.play;assert.equal(p.riv.length,8);assert.equal(coList(b).length,8);assert.equal(aiRivals(b).length,8);
 // Existing saves receive new rivals without changing player accounts or prior ownership.
 const was=p.subs;p.riv=p.riv.slice(0,4);b.riv=b.riv.slice(0,4);b.riv[0].own=20;p.riv.forEach(r=>r.accounts=1e6);aiHeal(b);aiHeal(b);
 assert.equal(p.riv.length,8);assert.equal(b.riv.length,8);assert.equal(b.riv[0].own,20);assert.equal(p.subs,was);assert(p.riv.slice(4).every(r=>r.accounts>0));
 // Test a dominant player: all takeover paths are blocked, including a hostile bid and pre-existing clearance.
 const x=coList(b)[0];p.subs=aiMarket(p)*.60;p.biz=0;assert(aiMergerQuote(b,x).blocked);const capital=b.capital;
 assert.equal(bizAction("co_offer|"+x.id,{bzprem:75}).ask.title,"Acquisition blocked");assert.equal(bizAction("co_bid|"+x.id,{bzprem:75}).ask.title,"Acquisition blocked");x.aiClearedYear=C().age;
 assert(!coTake(b,x,1000,"hostile").ok);assert.equal(x.own,20);assert.equal(b.capital,capital);
 // Minimum independent rivals stops buyouts even when the player's current share is small.
 p.subs=aiMarket(p)*.01;for(let i=1;i<=4;i++){b.riv[i].own=100;b.riv[i].aiShare=.01}assert.equal(aiRivals(b).length,4);assert(aiMergerQuote(b,x).blocked);
 for(let i=1;i<=4;i++)b.riv[i].own=0;delete x.no;delete x.aiClearedYear;p.subs=aiMarket(p)*.31;const candidate=b.riv.find(c=>aiMergerQuote(b,c).review);assert(candidate);const review=bizAction("co_offer|"+candidate.id,{bzprem:75});assert.equal(review.ask.title,"Competition review");
 const forceRng=want=>{for(let seed=0;seed<10000;seed++){S.rng=seed;if(want(rnd())){S.rng=seed;return}}throw Error("No seed")};forceRng(v=>v>.9);assert(!coAct(b,"aireview",candidate.id+"|friend",{}).ok);assert.equal(candidate.aiDeniedUntil,C().age+2);assert(!coSub(candidate));
 const other=b.riv.find(c=>c!==candidate&&aiMergerQuote(b,c).review);assert(other);assert.equal(bizAction("co_bid|"+other.id,{bzprem:75}).ask.title,"Competition review");
 forceRng(v=>v<.01);assert.equal(coAct(b,"aireview",other.id+"|hostile",{}).ask.title,"Regulator approved");assert.equal(other.aiClearedYear,C().age);assert(coTake(b,other,1000,"hostile").ok);assert(coSub(other));
 p.yr=4;p.subs=aiMarket(p)*.4;forceRng(v=>v<.01);assert(aiRegulatoryPrompt(b));assert.equal(S.pending.ctx.id,"airegulation");assert.equal(S.pending.title,"Competition investigation");S.pending=null;S.pq=[];const r=aiRegQuote(b,"competition"),cash=b.capital;assert(aiRegResolve(b,0,r));assert.equal(b.capital,cash-r.comply);assert.equal(p.regUntil,p.yr+3);assert(aiMoney(b,aiNext(b)).reg>0);
 p.yr=p.regUntil;assert.equal(aiMoney(b,aiNext(b)).reg,0);assert(WAY.ai.view(b,"regulation").html.includes("50%"));
 console.log("Eight-rival saved-game migration, acquisition hard blocks, review and regulation expenses PASS");
}
{
 const b=mkco(1e10),p=b.play;p.dcs=[{k:0,n:23,left:0}];assert.equal(aiOwn(p),5750000);assert.equal(p.dcs.length,23);
 const d=p.dcs[0],price=siteSale(d);assert.equal(sitePower(b,d),250000*aiPower(b));
 for(let i=0;i<3;i++){bizAction("pl_expandDo|all0");assert(p.dcs.every(x=>x.up));siteYear(p,[])}
 assert.equal(siteLevel(d),4);assert.equal(siteSale(d),price);assert.equal(siteQuote(b,d),null);
 for(let i=0;i<5;i++)siteYear(p,[]);assert.equal(siteLevel(d),3);
 const cash=b.capital;bizAction("pl_ownDo|"+d.id);assert.equal(b.capital,cash+price);assert.equal(p.dcs.length,22)
}
{
 const b=mkco(1e13),p=b.play;p.freeOn=true;p.bizOn=true;p.rent=1e10;const opening=aiReportUsers(p);
 assert.equal(opening.total,opening.paid+opening.free+opening.business+opening.contracts);
 NEWS=[];C().age++;bizYear();const r=b.reports[0];assert(r.ai);assert.equal(r.ai.previous.total,opening.total);assert.equal(r.ai.users.total,aiReportUsers(p).total);
 const news=NEWS.find(n=>n.annualBrief);assert(news);assert.equal(news.rows[0][0],"Total users");assert.equal(news.rows[0][1],reportCount(r.ai.users.total));assert.equal(news.rows[1][2],r.ai.users.total>opening.total?"green":r.ai.users.total<opening.total?"coral":"mut");
 assert.equal(r.net,r.pre-r.tax);assert(Math.abs(r.rev-(r.ai.finance.individual+r.ai.finance.business+r.ai.finance.ads+r.ai.finance.deals))<2);
 assert(bizReportsScreen().html.includes("bizreports|0"));assert(bizReportsScreen("0").html.includes("User base"));assert(bizReportsScreen("0").html.includes("Revenue sources"));
 const saved=JSON.stringify(r);p.subs+=10000;assert.equal(JSON.stringify(r),saved);
 for(let y=0;y<11;y++){C().age++;S.pending=null;S.pq=[];C().yr.uses={};b.capital=1e13;bizYear()}
 assert.equal(b.reports.length,12);assert.equal(JSON.stringify(b.reports[11]),saved);assert.equal(b.reports[0].ai.previous.total,b.reports[1].ai.users.total);
 assert.equal(aiReportBrief({net:0,ai:{users:{total:50},previous:{total:100}}})[1][2],"coral");
 assert.equal(aiReportBrief({net:0,ai:{users:{total:100},previous:{total:50}}})[1][2],"green");
 b.reports.push({age:21,rev:5,cogs:1,payroll:1,rent:0,salary:0,tax:0,net:3,interest:0});assert(bizReportsScreen("12").html.includes("not recorded"));
 console.log("Annual reports: exact total and change, revenue reconciliation, twelve saved years, detail UI, legacy records PASS");
 NEWS=null;
}
{
 for(const id of BIZ_IND.map(i=>i.id).filter(id=>id!=="ai")){mkco();C().biz=null;devBizOpen(id);const b=C().biz;b.capital=1e12;b.salary=0;NEWS=[];C().age++;bizYear();const r=b.reports[0];assert(r,id);assert(!r.ai,id);assert(bizReportsScreen("0").html.includes("Income statement"),id);assert(NEWS.find(n=>n.annualBrief),id);assert(!/undefined|NaN/.test(bizReportsScreen("0").html),id);console.log(id,"annual report PASS")}
 NEWS=null;
}
{
 const b=mkco(2e12),p=b.play;
 assert(!p.rd);assert.equal(aiRdCompute(p),1);const originalNeed=aiNeed(b),originalCost=aiCost(b,2,3),originalPower=aiPower(b),originalCaps=aiCaps(p);p.lab=true;
 assert(bizAction("pl_rdHireDo|0").ok);assert.equal(aiRd(p).team[0],1);assert(aiRdPayroll(p)>0);
 assert(bizAction("pl_rdStartDo|0:2:2:1").ok);assert(bizAction("pl_rdStartDo|1:1:2:0").ok);assert(bizAction("pl_rdStartDo|2:1:1:0").ok);assert(!bizAction("pl_rdStartDo|3:1:2:0").ok);assert(!bizAction("pl_rdStartDo|0:1:2:0").ok);
 const r=aiRd(p),q=r.projects[0],base=aiRdBudget(q);assert(bizAction("pl_rdModifyDo|"+q.id+":0:1").ok);assert(aiRdBudget(q)<base);
 const finance=aiMoney(b,aiNext(b));assert.equal(finance.rdProjects,aiRdProjectCost(p));assert.equal(finance.rdPayroll,aiRdPayroll(p));assert(finance.cogs>=finance.rdProjects+finance.rdPayroll);
 for(const x of ["tech","rdprojects","rdteam","rddiscoveries","rdrivals"])assert(!/undefined|NaN/.test(WAY.ai.view(b,x).html),x);
 assert(WAY.ai.view(b,"rdproject",q.id).html.includes("Estimated success"));
 const oldRnd=rnd;rnd=()=>.001;let rows=[];p.yr++;aiRdYear(b,rows);assert.equal(q.left,1);assert.equal(r.levels[1],1);assert.equal(r.levels[2],1);assert.equal(aiCost(b,2,3),Math.round(aiK(b)*AI.size[2][2]*(1+.1*Math.min(25,p.yr))*AI.time[3][3]*AI.safe[1][1]*.9));assert(Math.abs(aiNeed(b)-originalNeed*.92)<.01);assert.equal(r.projects.length,1);
 p.yr++;aiRdYear(b,rows);assert.equal(r.levels[0],1);assert(aiCaps(p).every((n,i)=>n===originalCaps[i]+4));assert.equal(r.projects.length,0);
 const d=r.patents.find(a=>a.k===0);assert(d);assert(bizAction("pl_rdPatentDo|0:1").ok);const rival=p.riv[0];assert(bizAction("pl_rdLicenseDo|0:1:0").ok);assert.equal(rival.rdLevels[0],1);assert(!bizAction("pl_rdLicenseDo|0:1:0").ok);assert.equal(aiRdLicensePay(p),aiRdLicenseFee(d));
 for(let y=0;y<3;y++){assert(aiMoney(b,aiNext(b)).royalties>0);p.yr++;aiRdYear(b,[])}assert.equal(aiRdLicensePay(p),0);
 assert(bizAction("pl_rdStartDo|6:1:2:0").ok);p.yr++;aiRdYear(b,[]);assert.equal(r.levels[6],1);assert.equal(aiPower(b),originalPower*.92);
 assert(bizAction("pl_rdStartDo|3:1:0:0").ok);rnd=()=>.999;p.yr++;aiRdYear(b,[]);assert.equal(r.levels[3],0);assert(r.history.some(x=>x.k===3&&x.status==="Failed"));
 assert(bizAction("pl_rdStartDo|3:2:1:0").ok);const cancel=r.projects.find(x=>x.k===3);assert(bizAction("pl_rdCancelDo|"+cancel.id).ok);assert(r.history.some(x=>x.id===cancel.id&&x.status==="Canceled"));
 assert(p.riv.some(v=>v.rdLevels.some(Boolean)||v.rdProject));
 const restored=clone(p);assert.equal(aiRd(restored).levels[0],1);assert.equal(aiSkillCap(restored,0),p.tech+4);
 rnd=oldRnd;
 const live=p.models[0];const aim=aiAim(b,{size:3,time:5,safe:1,focus:0,pts:[5,5,5,5,5,5],parent:live.id});assert(aim.every((x,i)=>x<=aiSkillCap(p,i)));
 assert(WAY.ai.view(b,"rdpatent","0:1").html.includes("Patented"));
 console.log("R&D: projects, budgets, staff, failure, cancellation, discoveries, real computing/cost/cap effects, patents, royalties and rivals PASS");
}
{
 const b=mkco(1e12),p=b.play;p.lab=true;aiRdNew(b,0,3,1,0);const cost=aiRdProjectCost(p);NEWS=[];C().age++;bizYear();const r=b.reports[0];assert.equal(r.ai.finance.rdProjects,cost);assert.equal(r.ai.rd.projects[0].left,2);assert(bizReportsScreen("0").html.includes("Research &amp; development"));assert.equal(r.ai.finance.royalties,0);NEWS=null;console.log("R&D annual accounts and saved report PASS")
}
{
 assert.equal(moneyShort(1633090000000),"$1.63T");assert.equal(moneyShort(1e12),"$1T");assert.equal(moneyShort(1e9),"$1B");
 const b=mkco(1e12),p=b.play;p.yr=30;assert(aiMarket(p)<600e6);assert(aiMarket(p)<1.2e9);
 const initial=b.capital;delete p.marketV;aiHeal(b);assert(aiMarket(p)>1.2e9);assert.equal(b.capital,initial);const market=aiMarket(p);p.yr++;assert(aiMarket(p)<market);assert(aiMarket(p)>market*.93);
 const f=aiMoney(b,{paid:250e6,biz:20e6,free:500e6,room:{rent:0}});assert(f.globalOps>0);
 b.reports=[{net:100e9,rev:300e9},{net:80e9,rev:280e9},{net:60e9,rev:250e9}];b.years=30;b.net=100e9;
 const q=bizValuation(b);assert(q.multiple<4);assert(q.profit<100e9);assert(bizValue(b)>1e12);
 assert(bizStake(b)>0);assert(bizAction("valuation").ask);
 console.log("Trillion formatting, mature market, legacy transition and sustainable valuation PASS");
}
{
 const b=mkco(1e12),p=b.play;const oldCash=b.capital;
 const base=corpBoost(b);assert(bizAction("cap_buildDo|tower",{capname:"Hammer Campus"}).ok);assert.equal(b.capital,oldCash-bizPx(CORP_FAC.tower[1]));assert.equal(corpBoost(b),base);
 assert(bizAction("cap_buildDo|solar",{capname:"Power campus"}).ok);assert(bizAction("cap_buildDo|chips",{capname:"Chip works"}).ok);assert(bizAction("cap_buildDo|enterprise",{capname:"Software unit"}).ok);
 for(let n=0;n<3;n++)corpTick(b,[]);assert(corpBoost(b)>base);assert.equal(corpChipFactor(b),.9);assert(corpFlow(b).divisionRevenue>0);assert(corpPowerSavings(b,1e9)>0);
 assert(bizAction("cap_hireDo|1").ok);assert(corpHas(b,1));const f=corpFlow(b);assert(f.payroll>0);assert(f.cost>0);
 assert(bizAction("cap_ventureDo|0",{capamount:1e8,capname:"Pine Lab"}).ok);assert.equal(corpData(b).ventures.length,1);
 const x=corpData(b).ventures[0],cash=b.capital;assert(bizAction("cap_exitDo|"+x.id).ok);assert.equal(b.capital,cash+8e7);assert(corpData(b).history.length);
 assert(corpValue(b)>0);assert(bizValue(b)>0);assert.equal(corpScreen().title,"Capital Allocation");for(const a of ["hq","regions","energy","hardware","divisions","executives","ventures","assets"])assert(!/undefined|NaN/.test(corpScreen(a).html),a);
 const m=aiMoney(b,aiNext(b));assert.equal(m.corporateRevenue,f.rev);assert.equal(m.corporateCosts,f.cost);
 const raw=AI.dc[0],before=b.capital;assert(bizAction("pl_dcDo|0",{ain:1}).ok);assert.equal(before-b.capital,Math.round(raw[1]*bizPx(raw[2])*p.chip*.9));
 NEWS=[];C().age++;bizYear();const r=b.reports[0];assert(r.corporate);assert.equal(r.ai.finance.corporateRevenue,f.rev);assert(bizReportsScreen("0").html.includes("Capital allocation"));NEWS=null;
 console.log("Capital allocation: construction, asset value, energy, hardware, division revenue, hiring, venture exit and report PASS");
}
{
 mkco();C().biz=null;devBizOpen("cinema");const b=C().biz;b.capital=1e12;
 assert(!bizAction("cap_buildDo|chips").ok);assert(bizAction("cap_buildDo|europe").ok);assert(bizAction("cap_buildDo|hospitality").ok);
 for(let i=0;i<2;i++)corpTick(b,[]);assert(corpFlow(b).rev>0);assert(corpBoost(b)>1);C().age++;bizYear();assert(b.reports[0].corporate);assert(!b.reports[0].ai);
 console.log("Industry-specific corporate investment availability PASS");
}
`,ctx);
