// Person interactions: compliment, conversation, insult, gift, give money, deal, doctor, movie.
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const src=["data.js","art.js","art_fn.js","engine.js","actions.js","activities.js","meet.js","gigs.js","market.js","extras.js","luxury.js","work.js","music.js","politics.js","sports.js","producer.js","model.js","astro.js","street.js","dealer.js","mafia.js","studio.js","casino.js","loans.js","martial.js","races.js","pets.js","dev.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
const t=`
const EVENTS=[],JOBS=__jobs.jobs;const res=[];const ok=(n,c,x)=>res.push([c?"PASS":"FAIL",n,x===undefined?"":x]);
newLife("T","Z","male",{country:"United States"});const c=C();c.age=30;c.money=100000;c.st.energy=100;
const p=c.people.find(x=>x.rel==="mother");const id=p.id;
ok("action list",personActions(p).join()==="ask,compliment,talk,doctor,deal,gift,givemoney,insult,movie,spend",personActions(p).join());
let r=interact("compliment",id);ok("compliment has meter",r.ok&&r.modal&&r.modal.meters[0][0]==="Their Appreciation",r.m);
ok("compliment once a year",interact("compliment",id).ok===false);
r=interact("talk",id);ok("conversation has agreement meter",r.ok&&r.modal.meters[0][0]==="Agreement");
r=interact("insult",id);ok("insult",r.ok&&r.modal.title==="Ouch");
for(const a of ["gift","givemoney","deal","doctor","movie"]){const f=personForm(a,id);ok(a+" opens a prompt",f&&f.ask&&f.ask.a==="pact"&&f.ask.who,f&&f.m)}
const f1=personForm("gift",id).ask;const m0=c.money;r=personDo("gift",id,"go",{pf1:"3"},f1.ctx);ok("gift costs money",r.ok&&c.money<m0,r.m);
S.rng=910;const rolls=Array.from({length:500},()=>giftOptions());
ok("every adult list has a guaranteed bad gift",rolls.every(x=>x.some(i=>GIFTS[i][3]<0)));
ok("five unique randomized gifts",rolls.every(x=>x.length===5&&new Set(x).size===5)&&new Set(rolls.map(x=>x.join())).size>100);
ok("89 gifts, with every paid ordinary option sampled",GIFTS.length===89&&new Set(rolls.flat()).size===GIFTS.filter((g,i)=>g[1]>0).length);
ok("consecutive adult lists share no ordinary gifts",rolls.slice(1).every((x,j)=>x.every(i=>i===RARE_GIFT||!rolls[j].includes(i))));
const savedGiftHistory=JSON.parse(JSON.stringify(c.giftLast));c.giftLast=savedGiftHistory;ok("gift history survives serialization",giftOptions().every(i=>i===RARE_GIFT||!savedGiftHistory.includes(i)));
const rare=rolls.filter(x=>x.includes(RARE_GIFT)).length;ok("rare keepsake around 3 percent",rare>=5&&rare<=30,rare);
const oldMoney=c.money,oldBond=p.close;const prompt=interact("gift",id).ask;ok("opening costs nothing",prompt.form[0].opts.length===5&&c.money===oldMoney&&p.close===oldBond);
const ctx={gifts:[0,12,RARE_GIFT]};p.close=40;
r=personDo("gift",id,"go",{pf1:"0"},ctx);ok("good gift raises bond",r.ok&&p.close>40&&c.money===oldMoney-px(25));
const bond=p.close;r=personDo("gift",id,"go",{pf1:"1"},ctx);ok("bad gift reduces bond",r.ok&&p.close<bond&&r.modal.meters[0][3]===p.close-bond);
for(const i of [10,11,12,13,14,19]){p.close=100;const bad=personDo("gift",id,"go",{pf1:"0"},{gifts:[i]});ok("gag gift negative "+i,bad.ok&&p.close<100&&bad.modal.meters[0][3]===p.close-100)}
p.close=2;const floor=personDo("gift",id,"go",{pf1:"0"},{gifts:[14]});ok("clamped negative delta",floor.modal.meters[0][3]===-2&&p.close===0);
const skills=act(0,()=>{c.skills.music=15;c.karma=90;return R("Practice")});ok("generic skill and karma deltas",skills.modal.bars.some(x=>x.l==="Music skill"&&x.d===15)&&skills.modal.bars.some(x=>x.l==="Karma"));
const beforeRare=c.money;r=personDo("gift",id,"go",{pf1:"2"},ctx);ok("keepsake maxes bond for five dollars",r.ok&&p.close===100&&c.money===beforeRare-5&&r.modal.meters[0][3]===100);
ok("invalid selection rejected",!personDo("gift",id,"go",{pf1:"9"},ctx).ok);
c.money=0;ok("cannot afford gift",!personDo("gift",id,"go",{pf1:"0"},ctx).ok&&c.money===0);c.age=10;
const childLists=Array.from({length:300},()=>giftOptions());
ok("every child list has a guaranteed bad gift",childLists.every(x=>x.some(i=>GIFTS[i][3]<0)));
ok("child lists have three varied free options",childLists.every(x=>x.slice(0,3).every(i=>GIFTS[i][1]===0))&&new Set(childLists.flatMap(x=>x.slice(0,3))).size===GIFTS.filter(g=>g[1]===0).length);
ok("consecutive child lists share no ordinary gifts",childLists.slice(1).every((x,j)=>x.every(i=>i===RARE_GIFT||!childLists[j].includes(i))));
const kids=interact("gift",id).ask;ok("kids get free gift options",kids.ctx.gifts.slice(0,3).every(i=>GIFTS[i][1]===0));r=personDo("gift",id,"go",{pf1:"0"},kids.ctx);ok("free child gift",r.ok&&c.money===0);c.age=30;c.money=100000;
const cw=mkPerson("coworker","male",30,null,40),bossP=mkPerson("boss","female",40,null,40);c.job={team:[cw,bossP],perf:50};
const mate=mkPerson("classmate","female",30,null,40),teacher=mkPerson("teacher","male",45,null,40);teacher.occ="Professor";c.ed.mates=[mate];c.ed.staff=[teacher];c.ed.stage="college";
const tenant=mkPerson("tenant","male",30,null,40);tenant.sat=50;c.props=[{tn:tenant}];
const castP=mkPerson("industry","female",30,null,40);castP.actorContact=true;c.people.push(castP);
for(const target of [cw,bossP,mate,teacher,tenant,castP]){const q=interact("gift",target.id).ask;ok(target.rel+" uses dropdown",q?.form[0].opts.length===5);const cash=c.money;const chosen=q?.ctx.gifts[0];if(q){const z=personDo("gift",target.id,"go",{pf1:"0"},q.ctx);ok(target.rel+" completes gift",z.ok&&target.close>40&&c.money===cash-px(GIFTS[chosen][1]));}}
ok("cast gift limit applies across menus",!interact("gift",castP.id).ask);ok("tenant satisfaction increased",tenant.sat>50);c.props=[];c.job=null;c.ed.stage="finished";
const f2=personForm("givemoney",id).ask;const m1=c.money;r=personDo("givemoney",id,"go",{pf1:"500"});ok("give money",r.ok&&c.money===m1-500,r.m);
rnd=()=>0;personForm("deal",id);r=personDo("deal",id,"go",{pf1:"0"});ok("deal sells",r.ok&&/bought/.test(r.m),r.m);
const d=personForm("doctor",id).ask;r=personDo("doctor",id,"0",{},d.ctx);ok("doctor visit",r.ok&&r.modal,r.m);
ok("doctor once a year",personForm("doctor",id).ok===false);
const mv=personForm("movie",id).ask;r=personDo("movie",id,"go",{},mv.ctx);ok("movie",r.ok&&r.modal.title==="Good times",r.m);
c.age=10;ok("kid has no money actions",!personActions(p).includes("givemoney")&&!personActions(p).includes("doctor"));
res`;
const out=vm.runInNewContext(src+"\n"+t,{__jobs:jobs,console,Math,JSON});
let bad=0;for(const [s,n,x] of out){console.log(s,n,x!==""?JSON.stringify(x):"");if(s==="FAIL")bad++}
process.exit(bad?1:0);
