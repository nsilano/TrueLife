// ---------- Fighting, fast-track degrees, social media ----------
const RANKS=["Newcomer","Amateur","Regional Contender","National Contender","Champion"];
const PURSE=[150,1500,12000,90000,900000],WINS_FOR=[0,3,8,16,28];
const TIERS=[["Easier match",-1],["Even match",0],["Step up",1.2]];
const fightF=()=>C().fight;
function fightStop(){const c=C();if(c.prison)return"Prison fights don't pay.";if(c.age<16)return"You must be 16 to enter the scene.";if(c.age>46)return"Your fighting days are over.";if(c.st.health<40)return"You're too beaten up to fight. Rest and heal first.";return null}
function fightOdds(t){const c=C(),f=fightF(),r=f.rank;
 return Math.min(.92,Math.max(.08,.5+(c.fit-50)/160+(f.skill-(r*18+TIERS[t][1]*12+10))/110+(c.st.health-60)/300+(c.st.smarts-50)/400+martialBest()*.025))}
const oddsWord=p=>p>=.72?"Heavy favorite":p>=.57?"Favored":p>=.43?"Even odds":p>=.28?"Underdog":"Long shot";
function trainFight(){const c=C(),f=fightF();{const L=yrLimit("trainf",2);if(L)return L}const s=fightStop();if(s&&c.age>=16&&c.age<=46&&c.st.health>=40)return R(s,false);if(c.age<16)return R("You must be 16.",false);
 if(c.age>=18&&c.money<px(40))return R(`A session at the fight gym costs ${money(px(40))}.`,false);
 return act(15,()=>{if(c.age>=18)c.money-=px(40);f.skill=Math.min(100,f.skill+ri(3,6));add("fitness",ri(1,3));calm(3);
  if(ch(.04)){add("health",-4);return R("You rolled your ankle sparring. Training continues, but slower.")}
  return R(pick(["You hit the heavy bag until your knuckles went numb.","You drilled footwork with an old coach who yells a lot.","You sparred six rounds and learned something new each time."]))})}
function fightMatch(t){const c=C(),f=fightF(),s=fightStop();if(s)return R(s,false);if(!TIERS[t])return R("Pick a match.",false);if((c.yr.fights||0)>=3)return R("You've fought enough this year. Let your body heal.",false);
 const p=fightOdds(t);
 return act(25,()=>{c.yr.fights=(c.yr.fights||0)+1;const g=ch(.9)?"male":"female",opp=fname(g)+" \""+pick(["The Wall","Hammer","Ghost","Mad Dog","Slick","Lightning","Tank","Cobra"])+"\" "+pick(LAST);
  if(ch(p)){let purse=Math.round(PURSE[f.rank]*(1+t*.6)*ri(8,12)/10);if(c.age<18)purse=Math.round(purse/10);c.money+=purse;f.w++;f.earn+=purse;f.skill=Math.min(100,f.skill+2);add("mood",6);glow(2);add("health",-ri(0,4));
   let m=`You beat ${opp} ${pick(["by knockout in the second round.","on a split decision.","with a vicious body shot in round four.","after a slugfest that had the crowd on its feet."])}`;
   let rk="";while(f.rank<4&&f.w>=WINS_FOR[f.rank+1]){f.rank++;rk=` You've been promoted to ${RANKS[f.rank]}!`;glow(4)}
   return R(m+rk,true,undefined,{title:rk?"Rank up!":"Victory!",tone:"yes"})}
  f.l++;const consolation=Math.round(PURSE[f.rank]*.08);c.money+=consolation;f.earn+=consolation;const hurt=ri(3,14);add("health",-hurt);add("mood",-5);
  let m=`${opp} beat you ${pick(["with a brutal right hook in round three.","by decision after twelve long rounds.","after you ran out of gas.","with a knockout you don't remember."])}`;
  if(!hasCond("concussion")&&ch(.18)){c.conds.push("concussion");m+=" You were diagnosed with a concussion."}
  if(c.st.health<25&&ch(.01)){die("a fatal injury in the ring");return R(m)}
  return R(m,true,undefined,{title:"Defeat",tone:"no"})})}
// ----- Fast-track degrees -----
const FAST={bachelor:{name:"Bachelor's degree",cost:120000,level:3},master:{name:"Master's degree",cost:220000,level:4}};
function fastTrack(kind,major){const c=C(),F=FAST[kind];if(!F)return R("Pick a degree.",false);if(!MAJORS.includes(major))return R("Pick a field.",false);
 if(c.prison)return R("Not from in here.",false);if(c.age<18)return R("You must be 18.",false);if(!c.ed.diploma&&!c.ed.degrees.length)return R("You need a high school diploma first.",false);
 if(inSchool()||inCollege())return R("Finish what you're enrolled in first.",false);
 if(kind==="bachelor"&&c.ed.degrees.some(d=>d.level>=3))return R("You already have a bachelor's degree.",false);
 if(kind==="master"&&!c.ed.degrees.some(d=>d.level===3))return R("You need a bachelor's degree first.",false);
 if(kind==="master"&&c.ed.degrees.some(d=>d.level===4&&d.id==="master"))return R("You already have a master's degree.",false);
 if(c.money<F.cost)return R(`This costs ${money(F.cost)}.`,false);
 return act(0,()=>{c.money-=F.cost;c.ed.degrees.push({id:kind,name:F.name,field:major,level:F.level});c.ed.degree=major;add("mood",8);glow(4);add("smarts",2);
  return R(`You paid ${money(F.cost)} for a fast-track ${F.name.toLowerCase()} in ${major}.`,true,{kicker:"Fast-Track",title:"Overnight expert!",tone:"yes",body:`A very discreet academy handed you a ${F.name.toLowerCase()} in ${major}, a diploma frame and a firm handshake.\n\nNo classes. No exams. Plenty of questions at the next reunion.`,bars:[],money:-F.cost})})}
// ----- Social media -----
// Several platforms, one account each. Post from a dropdown of post types, go live, buy (fake) followers, request verification and sponsorships.
// Followers also grow passively each year, faster the more you posted. Platform names are real placeholders (see CLAUDE.md); brands are original.
const PLATFORMS={
 instagram:{name:"Instagram",icon:"star",grow:1,pay:1,live:true,types:["meme","selfie","family","food","pet","travel","outfit","fit"]},
 tiktok:{name:"TikTok",icon:"music",grow:1.4,pay:.6,live:true,types:["trend","dance","meme","prank","lipsync","food","pet","family"]},
 twitter:{name:"Twitter",icon:"chat",grow:.8,pay:.5,live:false,types:["meme","hottake","thread","rant","family","food","pet"]},
 youtube:{name:"YouTube",icon:"film",grow:.7,pay:1.6,live:true,types:["vlog","prank","gaming","review","tutorial","family","food"]},
 facebook:{name:"Facebook",icon:"globe",grow:.5,pay:.5,live:true,types:["family","meme","food","pet","travel","rant"]},
 snapchat:{name:"Snapchat",icon:"spark",grow:.6,pay:.4,live:false,types:["selfie","meme","food","pet","family"]}};
const PLAT_ORDER=["instagram","tiktok","twitter","youtube","facebook","snapchat"];
// v: chance to go viral, risk: chance of backlash, g: how well it grows, need: what you must have, st: stat that helps
const POSTS={
 meme:{name:"A TrueLife meme",v:.08,risk:.03,g:1,r:["You posted a meme about adulting. People tagged their friends in it.","You posted a meme that was a little too relatable."]},
 selfie:{name:"A selfie",v:.03,risk:.01,g:.9,st:"looks",r:["You posted a selfie in perfect lighting.","You posted a selfie. Forty takes, one winner."]},
 family:{name:"A family photo",v:.03,risk:.005,g:.8,need:"family",r:["You posted a photo with your family. Everyone said you look alike.","You posted an old family photo. The comments were wholesome."]},
 food:{name:"A food photo",v:.03,risk:.005,g:.7,r:["You posted a photo of your dinner before anyone could eat it.","You posted a perfectly plated breakfast."]},
 pet:{name:"A pet photo",v:.07,risk:.003,g:1.1,need:"pet",r:["You posted {pet} doing something adorable.","You posted {pet} asleep in a ridiculous position."]},
 travel:{name:"A vacation photo",v:.04,risk:.01,g:1,r:["You posted a sunset photo with no caption. Mysterious.","You posted a beach photo and made everyone jealous."]},
 outfit:{name:"An outfit of the day",v:.03,risk:.01,g:.9,st:"looks",r:["You posted your outfit of the day.","You posted a mirror pic of a new outfit."]},
 fit:{name:"A workout video",v:.04,risk:.01,g:.9,st:"fit",r:["You posted a workout video. Very sweaty, very motivational.","You posted your new personal best."]},
 trend:{name:"A TikTok trend",v:.1,risk:.03,g:1.2,r:["You jumped on the latest trend.","You did the trend everyone's doing, with your own twist."]},
 dance:{name:"A dance video",v:.07,risk:.02,g:1.1,r:["You posted a dance video. Your moves were questionable but confident.","You nailed a dance routine on the first take."]},
 prank:{name:"A prank video",v:.09,risk:.08,g:1.2,r:["You pranked a friend on camera.","You posted a prank that had people screaming in the comments."]},
 lipsync:{name:"A lip sync",v:.05,risk:.01,g:1,r:["You lip synced to a song everyone knows.","You posted a dramatic lip sync."]},
 hottake:{name:"A hot take",v:.08,risk:.1,g:1,st:"smarts",r:["You posted a hot take and the replies lit up.","You posted an opinion nobody asked for. Lots of people answered anyway."]},
 thread:{name:"A long thread",v:.05,risk:.03,g:.9,st:"smarts",r:["You posted a long thread that people actually read.","You wrote a thread explaining something you know a lot about."]},
 rant:{name:"A rant",v:.05,risk:.06,g:.8,r:["You ranted about bad drivers.","You posted a rant about prices at the grocery store."]},
 vlog:{name:"A day-in-my-life vlog",v:.04,risk:.01,g:1,r:["You posted a vlog of your whole day.","You filmed a vlog and edited it all night."]},
 gaming:{name:"A gaming video",v:.05,risk:.02,g:1,r:["You posted a gaming video with loud reactions.","You posted a clip of your best play."]},
 review:{name:"A product review",v:.04,risk:.02,g:.9,st:"smarts",r:["You reviewed a gadget you bought.","You posted an honest review. The brand did not like it."]},
 tutorial:{name:"A tutorial",v:.04,risk:.005,g:.9,st:"smarts",r:["You posted a tutorial that helped a lot of people.","You posted a step-by-step how-to."]}};
// Bought followers: real-ish prices, all fake. They pad the count but don't engage, can get purged, and hurt verification and sponsorships.
const FOLLOWER_PACKS=[[1000,15],[10000,120],[100000,1000],[1000000,9000]];
const SPONSORS=["Brightbean Coffee","Zipwave Energy","Nestwell Mattresses","Glowmint Toothpaste","Pocketpal Phone Cases","Fernwood Skincare","Crunchwise Snacks","Pulseband Fitness","Tidewater Swimwear","Snugpaw Pet Treats","Cloudnest Pillows","Saltbay Sunglasses","Hearthbox Meal Kits","Velvet Lane Candles","Trailmark Backpacks","Sparkfizz Soda"];
const FAMILY_RELS=new Set(["mother","father","sibling","brother","sister","spouse","partner","fiance","child","grandmother","grandfather","grandchild","stepparent","stepchild"]);
const fmtK=n=>n>=1e6?(n/1e6).toFixed(1).replace(/\.0$/,"")+"M":n>=1e3?(n/1e3).toFixed(n>=1e4?0:1).replace(/\.0$/,"")+"K":String(n);
function socialStop(){const c=C();if(c.prison)return"No internet in here.";if(c.age<13)return"You have to be 13 to sign up for social media.";return null}
function soc(){const c=C(),s=c.social||(c.social={followers:0,posts:0});if(!s.acc){s.acc={};if(s.followers>0)s.acc.instagram={f:s.followers,fake:0,posts:s.posts||0,yp:0,ver:false,vreq:-1,sp:0,vir:0}}return s}
const socAcc=pid=>soc().acc[pid]||null;
const accTotal=a=>a.f+a.fake;
function socTotal(){const s=soc();return Object.values(s.acc).reduce((t,a)=>t+accTotal(a),0)}
function socHandle(){const c=C(),s=soc();if(!s.handle){const b=(c.first+c.last).toLowerCase().replace(/[^a-z0-9]/g,"")||"user";s.handle="@"+(ch(.5)?b:b.slice(0,12)+ri(1,99))}return s.handle}
function socJoin(pid){const P=PLATFORMS[pid],stop=socialStop();if(!P)return R("That app doesn't exist.",false);if(stop)return R(stop,false);if(socAcc(pid))return R(`You already have a ${P.name} account.`,false);
 const s=soc();s.acc[pid]={f:0,fake:0,posts:0,yp:0,ver:false,vreq:-1,sp:0,vir:0};const fr=Math.min(60,alive().filter(p=>p.rel!=="pet").length*ri(1,4));s.acc[pid].f=fr;s.followers=socTotal();
 return R(`You signed up for ${P.name} as ${socHandle()}.${fr?` ${fr} people you know followed you right away.`:""}`)}
function postNeedOk(k){const c=C(),T=POSTS[k];if(!T||!T.need)return true;if(T.need==="pet")return alive().some(p=>p.rel==="pet");if(T.need==="family")return alive().some(p=>FAMILY_RELS.has(p.rel));return true}
function socTalent(k){const c=C(),T=POSTS[k]||{};let t=.6+c.st.charm/80+(c.looks||50)/200;if(T.st==="looks")t+=(c.looks||50)/150;else if(T.st==="smarts")t+=c.st.smarts/150;else if(T.st==="fit")t+=(c.fit||50)/150;return t}
function socPostAsk(pid){const P=PLATFORMS[pid],a=socAcc(pid),stop=socialStop();if(!P||!a)return R("Sign up first.",false);if(stop)return R(stop,false);
 const opts=P.types.filter(postNeedOk).map(k=>[k,POSTS[k].name]);
 return R("",true,null,{ask:{cat:P.name,title:"New Post",icon:P.icon,a:"socpost",ctx:{pid},desc:`What do you want to post on ${P.name}?`,rows:[["Followers",fmtK(accTotal(a))],["Posts this year",String(a.yp)]],form:[{id:"sptype",label:"Pick a post",opts,val:opts[0][0]}],buttons:[["Post it","go"]]}})}
// One post (or live stream). Gains shrink a little with each post in the same year.
function socPost(pid,k,live){const c=C(),P=PLATFORMS[pid],a=socAcc(pid),T=live?{name:"live stream",v:.06,risk:.05,g:1.6,r:["You went live and chatted with viewers for two hours.","You streamed a Q&A and answered every question."]}:POSTS[k],stop=socialStop();
 if(!P||!a)return R("Sign up first.",false);if(stop)return R(stop,false);if(!T||(!live&&!P.types.includes(k)))return R("Pick something to post.",false);if(!live&&!postNeedOk(k))return R(T.need==="pet"?"You don't have a pet to show off.":"You don't have any family to post.",false);
 if(live&&!P.live)return R(`You can't go live on ${P.name}.`,false);
 return act(live?10:5,()=>{a.posts++;a.yp++;const s=soc();s.posts=(s.posts||0)+1;
  const fat=1/(1+.15*(a.yp-1)),base=ri(15,80)*P.grow*T.g*socTalent(k)*fat*(1+Math.sqrt(a.f)/60);let gain=Math.max(1,Math.round(base));
  const pet=alive().find(p=>p.rel==="pet"),line=pick(T.r).replace("{pet}",pet?pet.first:"your pet");
  if(ch(T.v*(1+Math.min(1,a.f/1e5)*.5))){gain=Math.round(Math.max(gain*ri(8,20),ri(2000,40000)*P.grow));a.f+=gain;a.vir++;glow(3);add("mood",8);s.followers=socTotal();
   return R(`${line} It went viral! You gained ${fmtK(gain)} ${P.name} followers.`,true,undefined,{title:"Gone viral!",tone:"yes"})}
  if(ch(T.risk)){const lose=Math.round(a.f*(.05+rnd()*.2));a.f=Math.max(0,a.f-lose);add("mood",-8);add("stress",6);s.followers=socTotal();
   return R(`${line} It didn't land. People piled on in the comments and you lost ${fmtK(lose)} followers.`,true,undefined,{title:"Backlash",tone:"no"})}
  a.f+=gain;add("mood",2);s.followers=socTotal();return R(`${line} (+${fmtK(gain)} followers)`)})}
function socBuyAsk(pid){const P=PLATFORMS[pid],a=socAcc(pid),stop=socialStop();if(!P||!a)return R("Sign up first.",false);if(stop)return R(stop,false);if(C().age<18)return R("You need a credit card for that. Wait until you're 18.",false);
 const opts=FOLLOWER_PACKS.map((x,i)=>[i,`${fmtK(x[0])} followers · ${money(px(x[1]))}`]);
 return R("",true,null,{ask:{cat:P.name,title:"Buy Followers",icon:"coin",a:"socbuy",ctx:{pid},desc:`A website promises real, active ${P.name} followers. They're not.`,rows:[["Your money",money(C().money)]],form:[{id:"sppack",label:"Pick a package",opts,val:0}],buttons:[["Buy them","go"]]}})}
function socBuy(pid,i){const c=C(),P=PLATFORMS[pid],a=socAcc(pid),pk=FOLLOWER_PACKS[+i];if(!P||!a||!pk)return R("Pick a package.",false);const cost=px(pk[1]);if(c.money<cost)return R(`That costs ${money(cost)}.`,false);
 return act(0,()=>{c.money-=cost;a.fake+=pk[0];soc().followers=socTotal();return R(`You bought ${fmtK(pk[0])} ${P.name} followers for ${money(cost)}. Your count looks great. Your comments are suspiciously quiet.`)})}
const fakeShare=a=>accTotal(a)?a.fake/accTotal(a):0;
// Verification: needs 10K followers or a viral post, once a year. Odds grow with real followers and virality; bought followers hurt.
const verifyMin=10000;
function verifyOdds(pid){const a=socAcc(pid);if(!a)return 0;const t=accTotal(a),fam=socTotal()>=250000;return Math.max(.02,Math.min(.95,.05+Math.log10(Math.max(1,a.f)/verifyMin)*.25+a.vir*.08+(fam?.15:0)-fakeShare(a)*.6))}
const verifyWord=p=>p>=.6?"Your chances look good":p>=.3?"Your chances are decent":p>=.12?"It's a long shot":"Very unlikely";
function verifyStop(pid){const c=C(),P=PLATFORMS[pid],a=socAcc(pid);if(!a)return"Sign up first.";if(a.ver)return"You're already verified.";if(a.vreq===c.age)return`${P.name} already turned you down this year. Try again next year.`;
 if(accTotal(a)<verifyMin&&!a.vir&&socTotal()<250000)return`${P.name} only verifies notable accounts. Get ${fmtK(verifyMin)} followers or go viral first.`;return null}
function socVerify(pid){const P=PLATFORMS[pid],st=socialStop()||verifyStop(pid);if(st)return R(st,false);const a=socAcc(pid),p=verifyOdds(pid);
 return act(0,()=>{a.vreq=C().age;if(ch(p)){a.ver=true;const g=Math.round(a.f*.1);a.f+=g;add("mood",10);glow(2);soc().followers=socTotal();return R(`${P.name} verified your account! The check mark brought in ${fmtK(g)} new followers.`,true,undefined,{title:"Verified!",tone:"yes"})}
  add("mood",-3);return R(`${P.name} reviewed your request and said no${fakeShare(a)>.3?". They noticed a lot of your followers aren't real":""}. You can try again next year.`,true,undefined,{title:"Not this time",tone:"no"})})}
// Sponsorships: up to 2 a year per account, from 5K followers. Pay is about $10 per 1,000 real followers, more when verified.
const sponsorMin=5000;
function sponsorStop(pid){const P=PLATFORMS[pid],a=socAcc(pid);if(!a)return"Sign up first.";if(accTotal(a)<sponsorMin)return`Brands want at least ${fmtK(sponsorMin)} followers.`;if(a.sp>=2)return`You've already pitched two brands on ${P.name} this year.`;return null}
function sponsorPay(pid){const P=PLATFORMS[pid],a=socAcc(pid);return Math.max(px(50),Math.round(px((a.f+a.fake*.1)*.01*P.pay*(a.ver?1.5:1)*(.7+rnd()*.6))))}
function socSponsor(pid){const P=PLATFORMS[pid],st=socialStop()||sponsorStop(pid);if(st)return R(st,false);const a=socAcc(pid);a.sp++;
 const odds=Math.min(.9,.5+Math.log10(accTotal(a)/sponsorMin)*.15+(a.ver?.1:0))-(fakeShare(a)>.5?.35:0);
 if(!ch(odds))return R(pick([`You pitched a few brands on ${P.name}. None of them wrote back.`,`A brand looked at your ${P.name} and passed${fakeShare(a)>.5?". Their analytics team said your followers don't engage":""}.`]));
 const brand=pick(SPONSORS),pay=sponsorPay(pid);
 return R("",true,null,{ask:{cat:P.name,title:"Sponsorship Offer",icon:"coin",a:"socdeal",noclose:true,ctx:{pid,brand,pay},desc:`${brand} wants you to post about them on ${P.name}.`,rows:[["Brand",brand],["Payment",money(pay)]],buttons:[["Take the deal","yes"],["Turn it down","no"]]}})}
function socDeal(ctx,yes){const P=PLATFORMS[ctx.pid],a=socAcc(ctx.pid);if(!P||!a)return R("",false);if(!yes)return R(`You turned down ${ctx.brand}.`);
 return act(0,()=>{const c=C();c.money+=ctx.pay;a.posts++;a.yp++;if(ch(.08)){const l=Math.round(a.f*.03);a.f-=l;soc().followers=socTotal();return R(`You posted an ad for ${ctx.brand} and got paid ${money(ctx.pay)}. Some followers called you a sellout and ${fmtK(l)} unfollowed.`)}
  add("mood",3);return R(`You posted an ad for ${ctx.brand} and got paid ${money(ctx.pay)}.`)})}
// Yearly: followers grow with how much you posted (or drift away), platforms sometimes purge fake followers, creator payouts.
function ySocial(){const c=C(),s=soc(),lines=[];let gainT=0;
 for(const pid of PLAT_ORDER){const a=s.acc[pid];if(!a)continue;const P=PLATFORMS[pid];
  const d=a.yp?Math.round(a.f*Math.min(.25,.03*a.yp)+a.yp*ri(5,30)*P.grow+(a.ver?a.f*.03:0)):-Math.round(a.f*.06);a.f=Math.max(0,a.f+d);gainT+=d;
  if(a.fake&&ch(.15)){const p=Math.round(a.fake*(.3+rnd()*.5));a.fake-=p;lines.push(`${P.name} purged fake accounts and you lost ${fmtK(p)} followers.`)}}
 const inc=socialIncome();
 for(const pid in s.acc){s.acc[pid].yp=0;s.acc[pid].sp=0}
 s.followers=socTotal();
 if(Object.keys(s.acc).length&&(gainT||lines.length))write(`${gainT>=0?`Your social media grew by ${fmtK(gainT)} followers`:`You barely posted and lost ${fmtK(-gainT)} followers`} this year.${lines.length?" "+lines.join(" "):""}`)
 return inc}
// Creator payouts from the platforms: needs 10K real followers on an account; much smaller if you didn't post that year.
function socialIncome(){const c=C(),s=c.social;if(!s||!s.acc)return 0;let t=0;for(const pid in s.acc){const a=s.acc[pid],P=PLATFORMS[pid];if(!P||a.f<10000)continue;t+=Math.min(a.f,2e6)*.03*P.pay*(a.yp?1:.25)}return Math.round(px(t))}
