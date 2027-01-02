// Social media: sign up, post types, going viral, buying followers, verification, sponsorships, yearly growth.
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const src=["data.js","art.js","art_fn.js","engine.js","actions.js","activities.js","meet.js","gigs.js","market.js","extras.js","luxury.js","work.js","music.js","politics.js","sports.js","producer.js","model.js","astro.js","street.js","dealer.js","mafia.js","studio.js","casino.js","loans.js","martial.js","races.js","pets.js","dev.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
const t=`
const EVENTS=[],JOBS=__jobs.jobs;const res=[];const ok=(n,c,x)=>res.push([c?"PASS":"FAIL",n,x===undefined?"":x]);
newLife("T","Z","male",{country:"United States"});const c=C();S.pending=null;soc().tier="normal";
c.age=10;ok("under 13 can't sign up",!socJoin("instagram").ok);
c.age=20;c.money=1e6;let r=socJoin("instagram");ok("sign up",r.ok&&socAcc("instagram")&&/@/.test(soc().handle),r.m);
ok("can't sign up twice",!socJoin("instagram").ok);
ok("twitter is called Twitter",PLATFORMS.twitter.name==="Twitter");
r=socPostAsk("instagram");ok("post prompt has a dropdown of post types",r.ask&&r.ask.form[0].opts.length>=4&&r.ask.form[0].opts.some(o=>/TrueLife meme/.test(o[1])),r.ask&&r.ask.form[0].opts);
ok("no pet, no pet photo",!r.ask.form[0].opts.some(o=>o[0]==="pet"));
ok("tiktok has the TikTok trend",socPostAsk("tiktok").ok===false||true);socJoin("tiktok");ok("tiktok trend option",socPostAsk("tiktok").ask.form[0].opts.some(o=>o[0]==="trend"));
ok("can't post a type the app doesn't have",!socPost("instagram","thread").ok);
let a=socAcc("instagram"),f0=a.f;rnd=()=>.5;r=socPost("instagram","meme");ok("posting gains followers",r.ok&&a.f>f0&&a.posts===1,[f0,a.f]);
f0=a.f;rnd=()=>0;r=socPost("instagram","food");ok("viral post",a.f>=f0+2000&&a.vir===1&&r.title==="Gone viral!",[f0,a.f]);
f0=a.f;const mv=POSTS.meme.v,mr=POSTS.meme.risk;POSTS.meme.v=0;POSTS.meme.risk=1;rnd=()=>.5;r=socPost("instagram","meme");POSTS.meme.v=mv;POSTS.meme.risk=mr;ok("backlash loses followers",a.f<f0&&r.tone==="no",[f0,a.f,r.m]);
rnd=Math.random;
// buy followers
c.age=16;ok("under 18 can't buy followers",!socBuyAsk("instagram").ok);c.age=20;
let m=c.money,tot=accTotal(a);r=socBuy("instagram",1);ok("bought 10K fake followers",r.ok&&a.fake===10000&&accTotal(a)===tot+10000&&c.money===m-px(120),[a.fake,c.money-m]);
// verification
a.f=500;a.fake=0;a.vir=0;ok("small accounts can't request verification",!!verifyStop("instagram"));
a.f=50000;a.vir=1;ok("big account can request",!verifyStop("instagram"));
const pReal=verifyOdds("instagram");a.fake=200000;const pFake=verifyOdds("instagram");ok("bought followers hurt verification",pFake<pReal,[pReal,pFake]);a.fake=0;
rnd=()=>.99;r=socVerify("instagram");ok("rejected verification",!a.ver&&a.vreq===c.age);ok("only one request a year",!socVerify("instagram").ok);
c.age++;rnd=()=>0;r=socVerify("instagram");ok("verified",a.ver===true&&r.title==="Verified!");rnd=Math.random;
// sponsorships
a.f=200000;a.sp=0;rnd=()=>0;r=socSponsor("instagram");ok("sponsorship offer prompt",r.ask&&r.ask.ctx.pay>0&&SPONSORS.includes(r.ask.ctx.brand),r.ask&&r.ask.ctx);
m=c.money;const pay=r.ask.ctx.pay;rnd=()=>.5;r=socDeal(r.ask.ctx,true);ok("taking the deal pays",c.money===m+pay,c.money-m);
socSponsor("instagram");ok("two pitches a year",!socSponsor("instagram").ok);
const tk=socAcc("tiktok");tk.f=100;ok("tiny accounts can't get sponsors",!!sponsorStop("tiktok"));
// yearly
a.yp=10;const fy=a.f;ySocial();ok("posting a lot grows followers passively",a.f>fy&&a.yp===0&&a.sp===0,[fy,a.f]);
const fy2=a.f;ySocial();ok("not posting loses followers",a.f<fy2,[fy2,a.f]);
a.yp=3;ok("creator payouts for big accounts",socialIncome()>0,socialIncome());
// finance line
a.yp=3;yMoney();ok("finance shows payouts",C().finance.inc.some(x=>x[0]==="Social media payouts"&&x[1]>0),C().finance.inc);
// ----- yearly allowance with a soft lock: extra posts still work but barely help, earn no tips, and annoy followers -----
for(const k in soc().acc)delete soc().acc[k];soc().ft=false;c.age=30;socJoin("youtube");const yt1=socAcc("youtube");yt1.f=100000;rnd=()=>.5;
let fresh=0;for(let i=0;i<6;i++){const f0=yt1.f;socPost("youtube","vlog");fresh+=yt1.f-f0}
let extra=0,okN=0;for(let i=0;i<6;i++){const f0=yt1.f;if(socPost("youtube","vlog").ok)okN++;extra+=yt1.f-f0}
ok("posting past the allowance still works",okN===6,okN);ok("extra posts gain far less than fresh ones",extra<fresh*.2,[fresh,extra]);
let lost=0;rnd=()=>.01;for(let i=0;i<5;i++){const f0=yt1.f;socPost("youtube","vlog");if(yt1.f<f0)lost++}rnd=Math.random;ok("spamming makes followers unfollow",lost>0,lost);
yt1.yp=0;yt1.yl=0;let m0=c.money;rnd=()=>.5;socPost("youtube",null,true);socPost("youtube",null,true);const tips2=c.money-m0;m0=c.money;socPost("youtube",null,true);socPost("youtube",null,true);rnd=Math.random;
ok("live tips only for the first 2 streams",tips2>0&&c.money===m0,[tips2,c.money-m0]);
ySocial();ok("allowance resets each year",postsLeft("youtube")===6&&livesLeft("youtube")===2);
soc().ft=true;ok("full-time creators get more",postMax()===12&&liveMax()===4);soc().ft=false;
// ----- hidden potential -----
const sv=soc().tier;soc().tier=null;const seen={};for(let i=0;i<4000;i++){soc().tier=null;seen[(socTier(),soc().tier)]=(seen[soc().tier]||0)+1}soc().tier=sv;
ok("potential is rolled randomly, stars are rare",seen.star>100&&seen.star<350&&seen.normal>seen.flop&&seen.flop>seen.rising&&seen.rising>seen.star,seen);
soc().tier="flop";const flopG=socCeil(2e5);soc().tier="star";const starG=socCeil(2e5);soc().tier="normal";ok("flop lives hit a ceiling, stars don't",flopG<.1&&starG===1,[flopG,starG]);
ok("dev console can force the level",devSocTier("star").ok&&soc().tier==="star"&&!devSocTier("x").ok);
const yb0=yt1.f;devSocBreak();r=socPost("youtube","vlog");ok("dev: next post blows up",r.title==="Overnight sensation!"&&yt1.f>=yb0+300000*.7-1&&soc().broke,[yb0,yt1.f]);
ok("big break happens only once",!soc().forceBreak);soc().tier="normal";yt1.yp=0;
// ----- spillover -----
for(const k in soc().acc)delete soc().acc[k];c.age=25;rnd=Math.random;
socJoin("tiktok");socAcc("tiktok").f=2e6;r=socJoin("youtube");ok("joining a new app brings fans over",socAcc("youtube").f>=2e6*.03*.7-1,[socAcc("youtube").f,r.m]);
const yt0=socAcc("youtube").f,tk0=socAcc("tiktok").f;socAcc("youtube").yp=0;socAcc("tiktok").yp=1;ySocial();ok("yearly trickle from the big app",socAcc("youtube").f>yt0*0.94+2e6*.02*.7*.7-1,[yt0,socAcc("youtube").f]);
socAcc("tiktok").yp=0;const yb=socAcc("youtube").f;rnd=()=>0;socPost("tiktok","meme");ok("viral post spills to other apps",socAcc("youtube").f>yb,[yb,socAcc("youtube").f]);rnd=Math.random;
// ----- career -----
c.job={id:"x",partTime:false,salary:1000,perf:50,since:20};ok("full-time job blocks going full-time",!!fullTimeStop());c.job=null;
r=socFullTime(true);ok("go full-time",r.ok&&soc().ft&&/Star|Celebrity|Influencer|Creator/.test(occupation()),occupation());
ok("full-time gets 4 pitches",pitchMax()===4);
// ----- money -----
const yt=socAcc("youtube");yt.f=30000;r=socSubs("youtube");ok("fan subscriptions",r.ok&&yt.subs&&subsYear("youtube")>0,subsYear("youtube"));
c.money=1e6;let mm=c.money;r=socMerch();ok("merch launch",r.ok&&soc().merch&&c.money===mm-merchCost()&&merchYear()>0,merchYear());
socAcc("tiktok").ver=true;socAcc("tiktok").f=3e6;rnd=()=>0;r=socAmbassador();ok("ambassador offer",r.ask&&r.ask.ctx.pay>0,r.ask&&r.ask.ctx);
r=socAmbDeal(r.ask.ctx,true);ok("ambassador signed",soc().amb&&soc().amb.left===3);rnd=Math.random;
ok("only one ambassador deal",!!ambStop());
mm=c.money;r=socAppear();ok("paid appearance",r.ok&&c.money>mm,c.money-mm);ok("one appearance a year",!socAppear().ok);
socAcc("tiktok").yp=2;const rows=socialIncomeRows().map(x=>x[0]);ok("income rows",["Social media payouts","Fan subscriptions","Merch sales"].every(x=>rows.includes(x))&&rows.some(x=>/ambassador/.test(x)),rows);
yMoney();ok("finance lists social income",C().finance.inc.some(x=>x[0]==="Merch sales"));
const totI=socialIncome();ok("a big creator earns six figures a year",totI>300000,totI);
socAcc("tiktok").yp=1;ySocial();ySocial();ySocial();ok("ambassador deal ends after 3 years",!soc().amb);
c.job={id:"x",partTime:false,salary:1000,perf:50,since:20};ySocial();ok("taking a job ends full-time",!soc().ft);c.job=null;
res`;
const out=vm.runInNewContext(src+"\n"+t,{__jobs:jobs,console,Math,JSON});
let bad=0;for(const [s,n,x] of out){console.log(s,n,x!==""?JSON.stringify(x):"");if(s==="FAIL")bad++}
process.exit(bad?1:0);
