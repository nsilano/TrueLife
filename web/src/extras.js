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
 return act(15,()=>{if(c.age>=18)c.money-=px(40);const up=learnTo(f,ri(3,6));add("fitness",ri(1,3));calm(3);
  if(ch(.04)){add("health",-4);return R("You rolled your ankle sparring. Training continues, but slower.")}
  return R(pick(["You hit the heavy bag until your knuckles went numb.","You drilled footwork with an old coach who yells a lot.","You sparred six rounds and went home sore."])+(up?` Fighting skill +${up}.`:f.skill>=100?"":" "+LEARN_NONE))})}
function fightMatch(t){const c=C(),f=fightF(),s=fightStop();if(s)return R(s,false);if(!TIERS[t])return R("Pick a match.",false);if((c.yr.fights||0)>=3)return R("You've fought enough this year. Let your body heal.",false);
 const p=fightOdds(t);
 return act(25,()=>{c.yr.fights=(c.yr.fights||0)+1;const g=ch(.9)?"male":"female",opp=fname(g)+" \""+pick(["The Wall","Hammer","Ghost","Mad Dog","Slick","Lightning","Tank","Cobra"])+"\" "+pick(LAST);
  if(ch(p)){let purse=Math.round(PURSE[f.rank]*(1+t*.6)*ri(8,12)/10);if(c.age<18)purse=Math.round(purse/10);c.money+=purse;f.w++;f.earn+=purse;learnTo(f,2);add("mood",6);glow(2);add("health",-ri(0,4));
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
const PLAT_ART={instagram:"app_photo",tiktok:"app_short_video",twitter:"app_microblog",youtube:"app_video",facebook:"app_friends",snapchat:"app_snap"};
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
function socialStop(){const c=C();if(c.prison)return"No internet in here.";if(parentSocial())return"Your parents manage these accounts until age 16.";if(c.age<13)return"You have to be 13 to sign up for social media.";return null}
function soc(){const c=C(),s=c.social||(c.social={followers:0,posts:0});if(!s.acc){s.acc={};if(s.followers>0)s.acc.instagram={f:s.followers,fake:0,posts:s.posts||0,yp:0,ver:false,vreq:-1,sp:0,vir:0}}return s}
const socAcc=pid=>soc().acc[pid]||null;
const accTotal=a=>a.f+a.fake;
const FOLLOWER_MAX=2e9; // no account can pass about a quarter of the world's population
function socTotal(){const s=soc();for(const a of Object.values(s.acc)){a.f=Math.min(a.f,FOLLOWER_MAX);a.fake=Math.min(a.fake||0,1e8)}return Object.values(s.acc).reduce((t,a)=>t+accTotal(a),0)}
function socHandle(){const c=C(),s=soc();if(!s.handle){const b=(c.first+c.last).toLowerCase().replace(/[^a-z0-9]/g,"")||"user";s.handle="@"+(ch(.5)?b:b.slice(0,12)+ri(1,99))}return s.handle}
function socJoin(pid){const P=PLATFORMS[pid],stop=socialStop();if(!P)return R("That app doesn't exist.",false);if(stop)return R(stop,false);if(socAcc(pid))return R(`You already have a ${P.name} account.`,false);
 const s=soc(),big=socBiggest();s.acc[pid]={f:0,fake:0,posts:0,yp:0,ver:false,vreq:-1,sp:0,vir:0};const fr=Math.min(60,alive().filter(p=>p.rel!=="pet").length*ri(1,4));
 const fans=big?Math.round(big[1].f*(.03+rnd()*.05)*P.grow*socCeil(big[1].f*.05)):0;const t0=fameTrickle(),star=t0>0?Math.round(t0*t0*8000*P.grow):0;s.acc[pid].f=fr+fans+star;s.followers=socTotal();
 return R(`You signed up for ${P.name} as ${socHandle()}.${fans>=100?` ${fmtK(fans)} of your ${PLATFORMS[big[0]].name} fans followed you there.`:""}${star>=100?` ${fmtK(star)} fans of your fame followed you right away.`:""}${fr?` ${fr} people you know followed you right away.`:""}`)}
function postNeedOk(k){const c=C(),T=POSTS[k];if(!T||!T.need)return true;if(T.need==="pet")return alive().some(p=>p.rel==="pet");if(T.need==="family")return alive().some(p=>FAMILY_RELS.has(p.rel));return true}
function socTalent(k){const c=C(),T=POSTS[k]||{};let t=.6+c.st.charm/80+(c.looks||50)/200;if(T.st==="looks")t+=(c.looks||50)/150;else if(T.st==="smarts")t+=c.st.smarts/150;else if(T.st==="fit")t+=(c.fit||50)/150;return t}
function socPostAsk(pid){const P=PLATFORMS[pid],a=socAcc(pid),stop=socialStop();if(!P||!a)return R("Sign up first.",false);if(stop)return R(stop,false);
 const opts=P.types.filter(postNeedOk).map(k=>[k,POSTS[k].name]);
 return R("",true,null,{ask:{cat:P.name,title:"New Post",icon:P.icon,art:PLAT_ART[pid],a:"socpost",ctx:{pid},desc:`What do you want to post on ${P.name}?`,rows:[["Followers",fmtK(accTotal(a))],["Posts left this year",postsLeft(pid)?String(postsLeft(pid)):"0 (extra posts reach fewer people)"]],form:[{id:"sptype",label:"Pick a post",opts,val:opts[0][0]}],buttons:[["Post it","go"]]}})}
// One post (or live stream). Gains shrink a little with each post in the same year.
function socPost(pid,k,live){const c=C(),P=PLATFORMS[pid],a=socAcc(pid),T=live?{name:"live stream",v:.06,risk:.05,g:1.6,r:["You went live and chatted with viewers for two hours.","You streamed a Q&A and answered every question."]}:POSTS[k],stop=socialStop();
 if(!P||!a)return R("Sign up first.",false);if(stop)return R(stop,false);if(!T||(!live&&!P.types.includes(k)))return R("Pick something to post.",false);if(!live&&!postNeedOk(k))return R(T.need==="pet"?"You don't have a pet to show off.":"You don't have any family to post.",false);
 if(live&&!P.live)return R(`You can't go live on ${P.name}.`,false);
 return act(live?10:5,()=>{const over=Math.max(0,a.yp+1-postMax()),liveOver=live&&(a.yl||0)>=liveMax();a.posts++;a.yp++;if(live)a.yl=(a.yl||0)+1;const s=soc();s.posts=(s.posts||0)+1;
  const Tt=socTier(),fat=1/(1+(soc().ft?.08:.15)*(Math.min(a.yp,postMax())-1)),spam=over||liveOver?.15/Math.max(1,over):1;
  const base=ri(15,80)*P.grow*T.g*socTalent(k)*fat*(1+Math.sqrt(a.f)/60)*Tt.m*socCeil(a.f)*spam*(1+Math.pow(fameTrickle(),1.5)*6);let gain=Math.max(1,Math.round(base));
  const pet=alive().find(p=>p.rel==="pet"),line=pick(T.r).replace("{pet}",pet?pet.first:"your pet");
  const tips=live&&!over&&!liveOver?liveTips(a):0;if(tips)c.money+=tips;const tipT=tips?` Viewers sent ${money(tips)} in tips.`:"";
  // Soft lock: past your yearly allowance, posts reach far fewer people and followers get tired of the spam.
  if(over||liveOver){if(ch(Math.min(.6,.15*Math.max(1,over)))){const lose=Math.max(1,Math.round(a.f*(.01+rnd()*.03)));a.f=Math.max(0,a.f-lose);s.followers=socTotal();add("mood",-2);
    return R(`${line} Your followers are getting tired of all the posts. ${fmtK(lose)} unfollowed you.`,true,undefined,{title:"Too much posting",tone:"no"})}
   a.f+=gain;s.followers=socTotal();return R(`${line} You've posted a lot this year, so hardly anyone saw it. (+${fmtK(gain)} followers)`)}
  // The big break: star lives (and rising ones, smaller) get one post that blows up, once they've posted a few times.
  if(!s.broke&&(s.forceBreak||(Tt.brk&&a.posts>=3&&ch(.3)))){s.broke=true;s.forceBreak=false;const B=Tt.brk||SOC_TIERS.star.brk,big=Math.round(ri(B[0],B[1])*P.grow);
   a.f+=big;a.vir++;glow(6);add("mood",15);const sp=viralSpill(pid,big);s.followers=socTotal();
   return R(`${line} Then it blew up. Clips of it were everywhere, and millions of people saw it. You gained ${fmtK(big)} ${P.name} followers overnight${sp?`, and ${fmtK(sp)} more on your other apps`:""}.${tipT}`,true,undefined,{title:"Overnight sensation!",tone:"yes"})}
  if(ch(T.v*(1+Math.min(1,a.f/1e5)*.5)*Math.min(2,Tt.m))){gain=Math.round(Math.max(gain*ri(8,20),ri(2000,40000)*P.grow*Tt.m*socCeil(a.f)));a.f+=gain;a.vir++;glow(3);add("mood",8);const sp=viralSpill(pid,gain);s.followers=socTotal();
   return R(`${line} It went viral! You gained ${fmtK(gain)} ${P.name} followers.${sp?` Another ${fmtK(sp)} found you on your other apps.`:""}${tipT}`,true,undefined,{title:"Gone viral!",tone:"yes"})}
  if(ch(T.risk)){const lose=Math.round(a.f*(.05+rnd()*.2));a.f=Math.max(0,a.f-lose);add("mood",-8);add("stress",6);s.followers=socTotal();
   return R(`${line} It didn't land. People piled on in the comments and you lost ${fmtK(lose)} followers.${tipT}`,true,undefined,{title:"Backlash",tone:"no"})}
  a.f+=gain;add("mood",2);s.followers=socTotal();return R(`${line} (+${fmtK(gain)} followers)${tipT}`)})}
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
function sponsorStop(pid){const P=PLATFORMS[pid],a=socAcc(pid);if(!a)return"Sign up first.";if(accTotal(a)<sponsorMin)return`Brands want at least ${fmtK(sponsorMin)} followers.`;if(a.sp>=pitchMax())return`You've already pitched ${pitchMax()===4?"four":"two"} brands on ${P.name} this year.`;return null}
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
function ySocial(){const c=C(),s=soc(),lines=[];let gainT=0,fanT=0;
 for(const pid of PLAT_ORDER){const a=s.acc[pid];if(!a)continue;const P=PLATFORMS[pid];
  const Tt=socTier(),yp=Math.min(a.yp,postMax());let d=yp?Math.round((a.f*Math.min(.25,.03*yp)+yp*ri(5,30)*P.grow+(a.ver?a.f*.03:0))*Tt.m*socCeil(a.f)):-Math.round(a.f*.06);if(s.ft&&d>0)d=Math.round(d*1.5);
  const sp=Math.round(crossSpill(pid)*socCeil(a.f));d+=sp;const ft=fameTrickle(),fs=ft?Math.round((200*ft+a.f*.05*ft)*P.grow*(.7+rnd()*.6)):0;d+=fs;fanT+=fs;a.f=Math.max(0,a.f+d);gainT+=d;
  if(a.fake&&ch(.15)){const p=Math.round(a.fake*(.3+rnd()*.5));a.fake-=p;lines.push(`${P.name} purged fake accounts and you lost ${fmtK(p)} followers.`)}}
 const inc=socialIncome();
 if(s.ft&&c.job&&!c.job.partTime){s.ft=false;lines.push("You took a full-time job, so you're no longer a full-time creator.")}
 if(s.amb){s.amb.left--;if(s.amb.left<=0){lines.push(`Your brand ambassador deal with ${s.amb.brand} ended.`);s.amb=null}}
 for(const pid in s.acc){s.acc[pid].yp=0;s.acc[pid].sp=0;s.acc[pid].yl=0}s.appear=false;
 s.followers=socTotal();
 if(Object.keys(s.acc).length&&(gainT||lines.length))write(`${gainT>=0?`Your social media grew by ${fmtK(gainT)} followers`:`You barely posted and lost ${fmtK(-gainT)} followers`} this year.${fanT>=10?` ${fmtK(fanT)} of them followed you because you're famous.`:""}${lines.length?" "+lines.join(" "):""}`)
 return inc}
// ----- Spillover: being big on one app pulls fans onto your other apps -----
function socBiggest(){const s=soc();let best=null;for(const k in s.acc)if(!best||s.acc[k].f>best[1].f)best=[k,s.acc[k]];return best&&best[1].f>0?best:null}
// Yearly: each account gains about 2% of your real followers on your other apps (more on fast-growing apps).
function crossSpill(pid){const s=soc(),P=PLATFORMS[pid];let o=0;for(const k in s.acc)if(k!==pid)o+=s.acc[k].f;return Math.round(Math.min(o,5e7)*.02*P.grow*(.7+rnd()*.6))}
// A viral post: 5–10% of the new followers also follow you on each other app.
function viralSpill(pid,gain){const s=soc();let t=0;for(const k in s.acc)if(k!==pid){const g=Math.round(gain*(.05+rnd()*.05)*PLATFORMS[k].grow);s.acc[k].f+=g;t+=g}return t}
// ----- Influencer career and money -----
const pitchMax=()=>soc().ft?4:2;
// Social potential, rolled once per life and hidden: most lives top out early, a rare few are destined to blow up.
// m scales growth and viral odds; cap is a soft ceiling (growth halves at the cap and keeps shrinking past it); brk is the one big break.
const SOC_TIERS={flop:{name:"Flop",m:.6,cap:5e4},normal:{name:"Normal",m:1,cap:5e5},rising:{name:"Rising",m:1.6,cap:5e6,brk:[30000,200000]},star:{name:"Star",m:2.5,cap:0,brk:[300000,1500000]}};
function socTier(){const s=soc();if(!SOC_TIERS[s.tier]){const x=rnd();s.tier=x<.05?"star":x<.15?"rising":x<.45?"flop":"normal"}return SOC_TIERS[s.tier]}
function socCeil(f){const T=socTier();return T.cap?1/(1+Math.pow(f/T.cap,2)):1}
// Yearly limits per app, so you can't spam posts or live streams for followers and tips.
const postMax=()=>soc().ft?12:6,liveMax=()=>soc().ft?4:2;
const postsLeft=pid=>{const a=socAcc(pid);return a?Math.max(0,postMax()-a.yp):0},livesLeft=pid=>{const a=socAcc(pid);return a?Math.max(0,liveMax()-(a.yl||0)):0};

const socReal=()=>Object.values(soc().acc).reduce((t,a)=>t+a.f,0);
const CREATOR_RANKS=[[1e7,"Internet Celebrity"],[1e6,"Social Media Star"],[1e5,"Influencer"],[0,"Content Creator"]];
const creatorTitle=()=>CREATOR_RANKS.find(r=>socReal()>=r[0])[1];
function fullTimeStop(){const c=C(),s=soc();if(socialStop())return socialStop();if(c.age<16)return"You have to be 16 to do this full-time.";if(c.job&&!c.job.partTime)return"Quit your full-time job first.";if(socReal()<10000)return"You need 10K real followers to make a living at it.";return null}
function socFullTime(on){const s=soc();if(on){const st=fullTimeStop();if(st)return R(st,false);if(s.ft)return R("You're already a full-time creator.",false)}
 return act(0,()=>{s.ft=!!on;if(on){add("mood",4);return R(`You're now a full-time ${creatorTitle().toLowerCase()}. More posts, more pitches, more growth.`,true,undefined,{title:"Full-time creator",tone:"yes"})}return R("You stopped creating full-time. Your accounts are still there.")})}
// Live tips: viewers send money when you go live (from 1K followers).
function liveTips(a){return a.f>=1000?px(Math.round(a.f*.003*(.5+rnd()))):0}
// Fan subscriptions: from 25K real followers on an app. About 0.2% of followers pay $5 a month; the app keeps 30%.
const subsMin=25000;
const subsYear=(pid)=>{const a=socAcc(pid);return a&&a.subs?Math.round(px(a.f*.002*60*.7*(a.yp?1:.5))):0};
function socSubs(pid){const P=PLATFORMS[pid],a=socAcc(pid),st=socialStop();if(!P||!a)return R("Sign up first.",false);if(st)return R(st,false);if(a.subs)return R("Fan subscriptions are already on.",false);if(a.f<subsMin)return R(`You need ${fmtK(subsMin)} real followers on ${P.name} first.`,false);
 return act(0,()=>{a.subs=true;const l=Math.round(a.f*.02);a.f-=l;soc().followers=socTotal();return R(`You turned on paid fan subscriptions on ${P.name}. About ${money(subsYear(pid))} a year at your current size. ${fmtK(l)} people grumbled about paywalls and unfollowed.`)})}
// Merch line: from 50K real followers, costs $20,000 to launch. Sales track your real followers, about $0.08 each a year.
const merchMin=50000,merchCost=()=>px(20000);
const merchYear=()=>{const s=soc();return s.merch?Math.round(px(socReal()*.08*(Object.values(s.acc).some(a=>a.yp)?1:.4))):0};
function merchAsk(){const s=soc(),st=socialStop();if(st)return R(st,false);if(s.merch)return R("Your merch line is already running.",false);if(C().age<16)return R("You have to be 16 to start a business.",false);if(socReal()<merchMin)return R(`You need ${fmtK(merchMin)} real followers before merch will sell.`,false);
 return R("",true,null,{ask:{cat:"Social Media",title:"Launch a Merch Line",icon:"bag",a:"socmerch",desc:"Hoodies, mugs and phone cases with your face on them.",rows:[["Launch cost",money(merchCost())],["Expected sales",money(Math.round(px(socReal()*.08)))+"/yr"]],buttons:[[`Launch it · ${money(merchCost())}`,"go"]]}})}
function socMerch(){const c=C(),s=soc();if(s.merch)return R("Your merch line is already running.",false);if(socReal()<merchMin)return R(`You need ${fmtK(merchMin)} real followers before merch will sell.`,false);if(c.money<merchCost())return R(`Launching costs ${money(merchCost())}.`,false);
 return act(0,()=>{c.money-=merchCost();s.merch=true;add("mood",5);return R(`You launched your merch line. Sales should bring in about ${money(merchYear())} a year while you keep posting.`,true,undefined,{title:"Merch drop!",tone:"yes"})})}
// Brand ambassador: a verified account with 500K real followers. A 3-year deal paying about $0.05 per follower a year.
const ambMin=500000;
function ambStop(){const s=soc(),st=socialStop();if(st)return st;if(s.amb)return`You're already an ambassador for ${s.amb.brand}.`;if(s.ambAsk===C().age)return"You already looked for an ambassador deal this year.";const b=socBiggest();if(!b||b[1].f<ambMin||!b[1].ver)return`Brands want a verified account with ${fmtK(ambMin)} real followers.`;return null}
function socAmbassador(){const st=ambStop();if(st)return R(st,false);const s=soc(),b=socBiggest(),P=PLATFORMS[b[0]];s.ambAsk=C().age;
 if(!ch(.7))return R(`You asked around for an ambassador deal. Nobody bit this year.`);
 const brand=pick(SPONSORS),pay=Math.round(px(Math.min(b[1].f,2e7)*.05*P.pay*(.8+rnd()*.4)));
 return R("",true,null,{ask:{cat:P.name,title:"Ambassador Offer",icon:"star",a:"socamb",noclose:true,ctx:{brand,pay,pid:b[0]},desc:`${brand} wants you as the face of their brand for 3 years.`,rows:[["Brand",brand],["Pay",money(pay)+" a year"],["Length","3 years"]],buttons:[["Sign the deal","yes"],["Turn it down","no"]]}})}
function socAmbDeal(ctx,yes){const s=soc();if(!yes)return R(`You turned down ${ctx.brand}.`);if(s.amb)return R("You already have an ambassador deal.",false);
 return act(0,()=>{s.amb={brand:ctx.brand,pay:ctx.pay,left:3,pid:ctx.pid};add("mood",6);return R(`You signed a 3-year deal as the face of ${ctx.brand}. They'll pay you ${money(ctx.pay)} a year.`,true,undefined,{title:"Brand ambassador",tone:"yes"})})}
// Paid appearance: once a year from 1M real followers. Events, meet-and-greets, award shows.
const appearMin=1e6;
function appearStop(){const s=soc(),st=socialStop();if(st)return st;if(s.appear)return"You already did a paid appearance this year.";if(socReal()<appearMin)return`Event planners want ${fmtK(appearMin)} real followers.`;return null}
function socAppear(){const st=appearStop();if(st)return R(st,false);const s=soc();
 return act(15,()=>{s.appear=true;const pay=Math.round(px(Math.min(socReal(),1e8)*.01*(.7+rnd()*.6)));C().money+=pay;add("mood",4);
  return R(pick([`You hosted a meet-and-greet and got paid ${money(pay)}.`,`You showed up at a launch party for an hour and got paid ${money(pay)}.`,`You presented an award at a show and got paid ${money(pay)}.`]))})}
// Yearly income from social media, row by row (creator payouts, subscriptions, merch, ambassador deal).
function socialIncomeRows(){const c=C(),s=c.social;if(parentSocial()||!s||!s.acc)return[];const L=[];let t=0;
 for(const pid in s.acc){const a=s.acc[pid],P=PLATFORMS[pid];if(!P||a.f<10000)continue;t+=Math.min(a.f,2e7)*.03*P.pay*(a.yp?1:.25)}
 if(t)L.push(["Social media payouts",Math.round(px(t))]);
 const sub=Object.keys(s.acc).reduce((x,pid)=>x+subsYear(pid),0);if(sub)L.push(["Fan subscriptions",sub]);
 if(s.merch&&merchYear())L.push(["Merch sales",merchYear()]);
 if(s.amb)L.push([`${s.amb.brand} ambassador deal`,s.amb.pay]);
 return L}
function socialIncome(){return socialIncomeRows().reduce((t,r)=>t+r[1],0)}

// ===== Generations: when you die, continue as one of your children. Your estate passes down, minus the country's estate tax. =====
const heirKids=()=>C().people.filter(p=>p.rel==="child"&&p.alive);
const willHeir=()=>{const c=C();return c.heir&&c.people.find(p=>p.id===c.heir&&p.alive&&p.rel!=="pet")||null};
const estRule=()=>CI().est||[0,0];
// What's left after debts and estate tax. Assets are sold (cars and toys first, homes last) when the cash can't cover the tax.
function estatePlan(){const c=C(),E=estRule(),gross=netWorth(),tax=Math.max(0,Math.round((gross-E[0])*E[1]));
 let cash=c.money+invAll()-c.loan-(c.loans||[]).reduce((s,l)=>s+l.bal,0);
 const home=homeInfo().kind==="own"?[{k:"home",o:c.home,v:Math.round(c.home.value-c.home.mortgage),n:homeName()}]:[];
 const sell=[...allCars().map(o=>({k:"car",o,v:Math.round(o.value-(o.loan||0)),n:carInfo(o).name})),...(c.garage||[]).map(o=>({k:"garage",o,v:o.value,n:o.name})),...c.items.map(o=>({k:"item",o,v:itemValue(o),n:o.name})),...[...(c.lux?.jewels||[]),...(c.lux?.curios||[])].map(o=>({k:"luxitem",o,v:o.value,n:o.name})),...(c.lux?.estates||[]).map(o=>({k:"luxestate",o,v:o.value,n:o.name})),...(c.lux?.lots||[]).map(o=>({k:"luxlot",o,v:o.value,n:o.name})),
  ...(c.props||[]).map(o=>({k:"prop",o,v:Math.round(o.value-o.mortgage),n:o.addr||o.name})).sort((a,b)=>a.v-b.v),...(c.biz&&!c.biz.hired?[{k:"biz",o:c.biz,v:bizStake(c.biz),n:"your shares in "+c.biz.name}]:[]),...(c.pco?[{k:"pco",o:c.pco,v:Math.max(0,pcoWorth(c.pco)),n:c.pco.name}]:[]),...home];
 const sold=[];while(cash<tax&&sell.length){const a=sell.shift();cash+=a.v;sold.push(a)}
 const taxPaid=Math.max(0,Math.min(tax,cash));cash=Math.max(0,cash-tax);
 return{gross,free:E[0],rate:E[1],tax,taxPaid,sold,cash:Math.round(cash),kept:sell}}
// What one child gets. A will leaves everything to one person; without one, the cash is split between your spouse and children and the child you continue as keeps the homes, cars and belongings.
function heirShare(id){const P=estatePlan(),w=willHeir(),kids=heirKids(),sp=ppl("spouse")[0];
 if(w)return w.id===id?{cash:P.cash,assets:true,P}:{cash:0,assets:false,to:w,P};
 const n=Math.max(1,kids.length+(sp?1:0));return{cash:Math.floor(P.cash/n),assets:true,split:n,P}}
function estateWord(){const E=estRule(),c=C();return E[1]?`${c.country} taxes estates at ${Math.round(E[1]*100)}% above ${money(E[0])}`:`${c.country} has no estate tax`}
const genOrd=n=>n+(n%100>=11&&n%100<=13?"th":["th","st","nd","rd"][n%10]||"th");
// Big things this person did, for the gravestone.
// Careers outside the regular job list, for the gravestone and obituary.
function lifeCareers(){const c=C(),sp=speakingCredits(),out=[];const co=[...(c.bizPast||[]),...(c.biz?[{name:c.biz.name,years:c.biz.years}]:[])].sort((a,b)=>b.years-a.years)[0];
 const best=[...(c.actor?.credits||[])].filter(x=>!SKIP_G.includes(x.role)).sort((x,y)=>(y.perf||0)-(x.perf||0))[0];
 return{sp,dir:dirFeatures(c.dir),dirBest:[...(c.dir?.credits||[])].sort((x,y)=>dirMerit(y)-dirMerit(x))[0],dirWins:(c.dir?.awards||[]).filter(w=>w.won).length,co:co&&(co.years>=1||c.biz)?co:null,actor:sp>=5,best,wins:(c.actor?.awards||[]).filter(w=>w.won&&w.mine).length}}
function lifeAccomplishments(){const c=C(),a=[],d=highestDegree(),sp=c.people.find(p=>p.rel==="spouse"&&p.alive),kids=c.people.filter(p=>p.rel==="child").length;
 if(S.peakNet>=1e9)a.push("Became a billionaire");else if(S.peakNet>=1e6)a.push("Became a millionaire");
 if(c.job)a.push(`${c.retired?"Retired as":"Worked as"} ${jobTitle(c.job)}`);else if(c.retired)a.push("Retired");
 {const L=lifeCareers();if(L.actor)a.push(`Acted in ${L.sp} productions`);if(L.wins)a.push(`Won ${L.wins} acting award${L.wins===1?"":"s"}`);if(L.actor&&L.best)a.push(`Best known for ${L.best.title}`);if(L.dir)a.push(`Directed ${L.dir} ${L.dir===1?"title":"titles"}, including ${L.dirBest.title}`);if(c.jud?.top!=null){const y=(c.jud.yrs||[]).reduce((n,q)=>n+q,0);a.push(`Served ${y?y+(y===1?" year":" years"):""} on the bench, rising to ${JUD.rank[c.jud.top]}`.replace("  "," "))}if(L.dirWins)a.push(`Won ${L.dirWins} directing award${L.dirWins===1?"":"s"}`);if(L.co)a.push(`Ran ${L.co.name}${L.co.years>1?` for ${L.co.years} years`:""}`)}
 if(c.social&&c.social.acc){const r=socReal();if(r>=1e5)a.push(`${creatorTitle()} with ${fmtK(r)} followers`)}
 if(d)a.push(degLabel(d));else if(c.ed.diploma)a.push("High school graduate");
 if(sp)a.push(`Married to ${sp.first} ${sp.last}`);if(kids)a.push(`Raised ${kids} ${kids===1?"child":"children"}`);
 const np=(c.props||[]).length;if(np)a.push(`Owned ${np} rental propert${np===1?"y":"ies"}`);
 if(c.fight&&c.fight.w)a.push(`Won ${c.fight.w} fight${c.fight.w===1?"":"s"}`);
 if(c.age>=100)a.push("Lived to 100");if(c.karma>=80)a.push("Known for their kindness");
 return a}
function lifeSummary(){const c=C(),g=S.gen||1,kids=c.people.filter(p=>p.rel==="child").length,occ=c.retired?"retired":c.job?jobTitle(c.job).toLowerCase():lifeCareers().co?"business owner":lifeCareers().dir>lifeCareers().sp/2?"film director":lifeCareers().actor?"professional actor":null;
 let t=`${c.first} was born in ${c.born||c.city}, ${c.country}${g>1?`, the ${genOrd(g)} generation of the ${c.last} family`:""}.`;
 if(occ)t+=` ${c.g==="male"?"He":"She"} ${c.retired?"was retired":`worked as ${/^[aeiou]/i.test(occ)?"an":"a"} ${occ}`}${kids?` and raised ${kids} ${kids===1?"child":"children"}`:""}.`;else if(kids)t+=` ${c.g==="male"?"He":"She"} raised ${kids} ${kids===1?"child":"children"}.`;
 if(c.record)t+=` ${c.g==="male"?"He":"She"} had ${c.record} criminal conviction${c.record===1?"":"s"}${S.yearsInPrison?` and spent ${S.yearsInPrison} year${S.yearsInPrison===1?"":"s"} in prison`:""}.`;
 return t+` ${c.g==="male"?"He":"She"} died of ${c.cause||"natural causes"} at ${c.age}.`}
// ----- Gravestone: badge, facts and obituary (stable per life: picks are seeded by the name and age) -----
function graveHash(t){let h=0;for(let i=0;i<t.length;i++)h=(Math.imul(h,31)+t.charCodeAt(i))>>>0;return h}
function gpick(a,salt){const c=C();return a[graveHash(`${c.first}|${c.last}|${c.age}|${salt}`)%a.length]}
const GRAVE_BADGES={famous:["Famous","#C9472F","star"],billionaire:["Billionaire","#2E8B57","coin"],millionaire:["Millionaire","#3A9D64","coin"],inmate:["Inmate","#5B6270","lock"],outlaw:["Outlaw","#7A3B2E","mask"],centenarian:["Centenarian","#7B5EA7","clock"],young:["Gone Too Soon","#3F6FA8","heart"],saint:["Kind Soul","#C58A1D","heart"]};
function graveBadge(){const c=C();const k=fame()>=50?"famous":S.peakNet>=1e9?"billionaire":c.prison?"inmate":S.peakNet>=1e6?"millionaire":c.record>=3?"outlaw":c.age>=100?"centenarian":c.age<18?"young":c.karma>=85?"saint":null;
 return k?{k,n:GRAVE_BADGES[k][0],col:GRAVE_BADGES[k][1],icon:GRAVE_BADGES[k][2]}:null}
function graveCareer(){const c=C();if(c.prison)return"Inmate";const L=lifeCareers();if(c.biz&&!c.biz.run)return"CEO of "+c.biz.name;if(L.dir>L.sp/2)return"Movie Director";if(L.actor)return"Actor";if(c.pco?.released)return"Film Producer";if(c.job)return jobTitle(c.job);if(c.jud?.top!=null&&c.retired)return"Retired "+JUD.rank[c.jud.top];if(L.co&&L.co.years>=3)return(L.co.hired?"Former CEO of ":"Founder of ")+L.co.name;if(L.sp)return"Actor";if(c.retired)return"Retired";if(c.age<18)return inSchool()?"Student":"None";const q=(c.bizPast||[]).at(-1);return q?"Former CEO of "+q.name:"Unemployed"}
function graveEdu(){const c=C(),d=highestDegree();if(d)return({associate:"Community college",bachelor:"University",master:"Graduate school"})[d.id]||d.name;
 if(c.ed.stage==="college")return"College (unfinished)";if(c.ed.diploma)return"High school";if(c.ed.dropped)return"Dropped out";return c.age<6?"None":"Some school"}
function graveFacts(){const c=C();return[["Net worth",money(netWorth())],["Residence",c.prison?(c.prison.name||"Prison"):`${c.city}, ${c.country}`],["Career",graveCareer()],["Education",graveEdu()],["Lovers",String((c.loves||[]).length)]]}
function mourners(){return C().people.filter(p=>p.alive&&p.rel!=="pet"&&!["boss","coworker","classmate","teacher","tenant"].includes(p.rel)&&p.close>=40).length}
function obituary(){const c=C(),he=c.g==="male"?"he":"she",his=c.g==="male"?"his":"her",He=cap(he),His=cap(his),nm=`${c.first} ${c.last}`,n=mourners(),cause=(c.cause||"natural causes").toLowerCase();
 const how=/natural|old age/.test(cause)?gpick([`slipped away quietly in ${his} sleep`,`passed on peacefully at home`,`closed ${his} eyes for the last time on a calm evening`],"how"):`died of ${cause}`;
 let a=`${nm} ${how} at the age of ${c.age}.`;
 a+=" "+(fame()>=50?gpick([`Fans left flowers and handwritten notes outside ${his} old home for weeks.`,`Thousands of strangers posted tributes, and ${n?`${n} loved one${n===1?"":"s"} said goodbye in person.`:"not one of them came to the service."}`],"fun")
  :n===0?gpick([`Not a single person came to say goodbye.`,`The chapel stayed empty; the flowers were from the funeral home.`],"fun")
  :n<=3?gpick([`Only a handful of people came to the service.`,`A small group gathered at the graveside in the rain.`],"fun")
  :n<=10?gpick([`Friends and family filled the chapel.`,`The service ran long because everyone wanted to speak.`],"fun")
  :`So many people came that the service spilled out onto the street.`);
 const adj=c.karma<=15?"ruthless":c.st.smarts>=80?"brilliant":c.looks>=85?"striking":c.st.charm>=80?"charming":c.karma>=80?"big-hearted":c.fit>=80?"tireless":gpick(["quiet","stubborn","curious","restless","easygoing"],"adj");
 const d=highestDegree(),edu=d?`studied ${(d.field||d.name).toLowerCase()} at ${d.id==="associate"?"community college":"university"}`:c.ed.diploma?"finished high school":c.ed.dropped?"dropped out of school":"never finished school";
 const job=c.prison?`spent ${his} final days behind bars at ${c.prison.name||"prison"}`:c.job?`${c.retired?"retired":"worked"} as ${/^[aeiou]/i.test(jobTitle(c.job))?"an":"a"} ${jobTitle(c.job).toLowerCase()}`:lifeCareers().dir>lifeCareers().sp/2?`directed ${lifeCareers().dir} ${lifeCareers().dir===1?"title":"titles"}, most famously ${lifeCareers().dirBest.title}`:lifeCareers().actor?`acted in ${lifeCareers().sp} productions${lifeCareers().best?`, most famously ${lifeCareers().best.title}`:""}`:lifeCareers().co?`built ${lifeCareers().co.name} ${lifeCareers().co.years>1?`over ${lifeCareers().co.years} years`:"from nothing"}`:c.retired?"enjoyed a long retirement":c.age<18?"had a whole life ahead of "+(c.g==="male"?"him":"her"):"never held a steady job";
 let b=`${/^[aeiou]/.test(adj)?"An":"A"} ${adj} ${c.g==="male"?"man":"woman"}${c.age<18?` (well, ${c.g==="male"?"boy":"girl"})`:""}, ${he} ${edu} and ${job}.`;
 const L=[];const kids=c.people.filter(p=>p.rel==="child").length,sp=c.people.find(p=>p.rel==="spouse"&&p.alive),pets=c.people.filter(p=>p.rel==="pet"&&p.alive);
 if(S.yearsInPrison)L.push(`${He} never liked to talk about the ${S.yearsInPrison} year${S.yearsInPrison===1?"":"s"} ${he} spent locked up.`);
 if((c.mem||{}).killer)L.push(`Some say ${he} carried a secret to the grave.`);
 if(S.peakNet>=1e6)L.push(`At ${his} peak, ${he} was worth ${money(S.peakNet)}.`);
 if(c.fight&&c.fight.w>=3)L.push(`Nobody who saw ${his} fights ever forgot them.`);
 if(pets.length)L.push(`${His} ${pets[0].species||"pet"} ${pets[0].first} still waits by the door.`);
 if(sp)L.push(`${He} is survived by ${his} ${relLabel(sp).toLowerCase()}, ${sp.first}${kids?`, and ${kids} ${kids===1?"child":"children"}`:""}.`);else if(kids)L.push(`${He} leaves behind ${kids} ${kids===1?"child":"children"}.`);
 if((S.gen||1)>1)L.push(`${He} was the ${genOrd(S.gen)} generation of the ${c.last} family.`);
 if(!L.length)L.push(gpick([`${He} always said ${he}'d get around to the big stuff someday.`,`${His} favorite chair is still by the window.`,`Neighbors remember ${his} terrible singing in the shower.`],"tail"));
 b+=" "+gpick(L,"fact");
 return[a,b]}
function graveOf(){const c=C();return{first:c.first,last:c.last,g:c.g,look:c.look,born:c.born||c.city,country:c.country,age:c.age,cause:c.cause,net:netWorth(),gen:S.gen||1,dna:dnaOf(c)}}
function continueAs(id){const old=C();if(old.alive)return R("You're still alive.",false);const k=heirKids().find(p=>p.id===id);if(!k)return R("Pick one of your children.",false);
 const sh=heirShare(id),P=sh.P,sold=new Set(P.sold.map(a=>a.o)),gen=(S.gen||1)+1,parentRel=old.g==="male"?"father":"mother";
 S.tree=(S.tree||[]).concat([graveOf()]);
 const n=blankCharacter();Object.assign(n,{first:k.first,last:k.last||old.last,g:k.g,dna:dnaOf(k),looksV:2,age:k.age,country:old.country,cit:[old.country],city:old.city,born:old.city,orient:rnd()<.86?"straight":rnd()<.5?"gay":"bi"});
 n.iq=k.smarts??ri(20,85);n.looks=k.looks??ri(20,90);n.st={health:ri(75,100),mood:ri(40,65),smarts:n.iq,charm:n.looks,energy:100};
 const a=k.age,e=n.ed;if(a>=18){e.stage="finished";e.diploma=true}else if(a>=5){e.stage=a>=14?"high":a>=11?"middle":"elementary";e.grades=Math.min(95,Math.max(35,n.iq+ri(-10,15)))}
 // Family: the parent you played is gone, your spouse is now the child's other parent, your other children are their siblings, and the pets come along.
 const ppl0=[{id:"p"+(S.nid++),first:old.first,last:old.last,g:old.g,rel:parentRel,age:old.age,close:Math.max(50,k.close||70),alive:false,looks:old.looks,smarts:old.st.smarts,wealth:50,crazy:30,dna:dnaOf(old),look:old.look}];
 const sp=old.people.find(p=>p.rel==="spouse"&&p.alive);if(sp)ppl0.push({...sp,rel:sp.g==="male"?"father":"mother",close:ri(55,90),liveIn:false});
 for(const p of old.people){if(p.id===k.id||!p.alive)continue;if(p.rel==="child")ppl0.push({...p,rel:"sibling",close:ri(45,85)});else if(p.rel==="pet")ppl0.push({...p})}
 n.people=ppl0;n.wealth=old.wealth;
 // Inheritance.
 const got=[];if(sh.assets){
  n.props=(old.props||[]).filter(p=>!sold.has(p));
  if(homeInfo().kind==="own"&&!sold.has(old.home)){if(a>=18){n.home={...old.home}}else n.props.push({type:old.home.type,name:homeName(),addr:old.home.addr||addrOf(),beds:old.home.beds||3,baths:old.home.baths||2,value:old.home.value,mortgage:old.home.mortgage,pay:old.home.pay,cond:old.home.cond??70,rented:false});got.push(`the family home`)}
  const cars=allCars().filter(x=>!sold.has(x));const daily=a>=16?cars.findIndex(k=>!k.stored):-1;n.car=daily>=0?cars[daily]:null;n.cars=a>=16?cars.filter((_,i)=>i!==daily):[];n.held=a>=16?[]:cars;n.garage=(old.garage||[]).filter(x=>!sold.has(x));n.items=old.items.filter(x=>!sold.has(x)).map(x=>({...x,bought:n.age}));if(old.lux&&sh.assets){n.lux=luxInherit(old,sold);if(luxGoods(n).length)got.push("private estates and collectibles")}
  if(n.props.length)got.push(`${n.props.length} propert${n.props.length===1?"y":"ies"}`);if(cars.length)got.push(`${cars.length} car${cars.length===1?"":"s"}`);if(n.garage.length)got.push(`${n.garage.length} vehicle${n.garage.length===1?"":"s"} in the garage`)}
 // The production company passes to an adult heir with its finished films; unfinished shoots end with you. A child's is sold and held for them.
 if(sh.assets&&old.pco&&!sold.has(old.pco)){if(a>=18){const q=n.pco=old.pco,shift=n.age-old.age;for(const j of q.projects)if(j.stage==="shoot")q.cash+=Math.round((j.mine||0)*.5);q.projects=q.projects.filter(j=>j.stage!=="shoot");for(const j of q.projects){j.made+=shift;delete j.w;delete j.brief;if(j.stage==="dev"){j.cast.forEach(m=>m.a=null);j.dir=null;j.alloc=null;j.budget=0;j.pool={}}else{if(j.dir)j.dir.self=0;j.cast.forEach(m=>{if(m.a){m.a.self=0;m.a.id=null}})}}for(const w of q.staff||[]){w.job=null;w.age+=shift}q.talent=null;q.reports=[];for(const f of q.library)f.age+=shift;q.age+=shift;q.market=null;q.cands=null;q.noms=[];q.heir=1}}
 // The company passes to an adult heir; a child's shares are sold and held for them.
 let extra=0,firm=null,groomed=false;if(sh.assets&&old.biz&&!old.biz.hired&&!sold.has(old.biz)){if(a>=18){firm=n.biz=old.biz;{const h=firm.heir,own=h?.id===k.id;firm.perf=own?40+Math.round(h.ready*.4):40;groomed=own&&h.ready>=50;firm.heir=null;firm.run=null;firm.road=null;firm.qr=null;firm.pull=null;firm.bad=0;firm.out=null;firm.actAt=null;firm.based=firm.invest-bizStake(firm);if(firm.pub){firm.pub.tip=null;firm.pub.ban=null;firm.pub.lock=null}}firm.care=null;firm.wed=null;firm.salary=0;firm.heat=0;firm.fudge=0;firm.at=firm.at||old.country;{const d=n.age-old.age;if(firm.pub)firm.pub.year+=d;for(const p of [...(firm.pat||[]),...(firm.rx?[firm.rx]:[])])if(p.hid)p.old=1;for(const p of firm.pat||[])p.until+=d;if(firm.rx)firm.rx.age+=d;if(firm.openAge!=null)firm.openAge+=d;if(firm.seat)firm.seat+=d;for(const k in firm.seen||{})firm.seen[k]+=d;const P=firm.play;if(P){for(const m of P.models||[])for(const k of["born","end","bye"])if(m[k]!=null)m[k]+=d;if(P.chef)for(const k of["mad","critic"])if(P[k]!=null)P[k]+=d;if(P.acts&&P.mine!=null)P.mine+=d}}if(!groomed)for(const s of firm.staff)s.morale=clamp(s.morale-10);got.push("control of "+firm.name)}else{extra=Math.round(bizStake(old.biz)*.9);got.push(money(extra)+" from the sale of "+old.biz.name)}}
 if(speakingCredits(old.actor)>=5){const pay=Math.round((old.actor.residLast||0)*.5);if(sh.assets&&pay>=100)n.royal={pay,left:5,from:old.first+"'s old films"};n.famName={from:old.first,fame:Math.round(Math.max(old.actor.peakFame||0,old.actor.renown||0)*.15)}}
 if(old.knack!=null)n.knack=clamp(Math.round(old.knack*.5)+ri(0,50));
 if(n.home.type==="parents"&&a>=18)n.home={type:"studio",value:0,mortgage:0,pay:0};
 n.money=sh.cash+extra+(sh.assets&&old.pco&&!n.pco&&!sold.has(old.pco)?Math.max(0,pcoWorth(old.pco)):0);const tot=n.money+(sh.assets?P.kept.reduce((s,x)=>s+Math.max(0,x.v),0):0);n.wealth=tot>=1e6?"rich":tot>=5e4?"middle":old.wealth==="rich"?"middle":old.wealth;
 // New life, same save: keep the family line and favorites, reset per-life stats.
 Object.assign(S,{c:n,gen,pending:null,pq:[],log:[{age:n.age,e:[]}],lastAge:{},friendsMade:0,jobsHeld:0,peak:n.money,peakNet:0,yearsInPrison:0});
 write(`You are ${n.first} ${n.last}, the ${n.g==="male"?"son":"daughter"} of ${old.first} ${old.last}. ${old.first} died of ${old.cause||"natural causes"} at ${old.age}.`);
 if(P.tax)write(P.taxPaid<P.tax?`The estate couldn't cover the full ${money(P.tax)} estate tax.`:`The estate paid ${money(P.taxPaid)} in estate tax (${Math.round(P.rate*100)}% above ${money(P.free)}).`);
 if(P.sold.length)write(`To pay ${P.tax?"the tax and debts":"the debts"}, the estate sold ${list(P.sold.map(x=>x.n))}.`);
 if(!sh.assets)write(`${old.first}'s will left everything to ${sh.to.first} ${sh.to.last}. You inherited nothing.`);
 else write(`You inherited ${money(sh.cash)}${got.length?` plus ${list(got)}`:""}${sh.split>1?` (the cash was split ${sh.split} ways)`:""}.`);
 if(S.bizM)S.bizM.who=n.first+n.last;if(firm)write(groomed?`${old.first} got you ready for this. The staff at ${firm.name} already trust you.`:`The staff at ${firm.name} are watching to see if you can fill ${old.first}'s shoes.`);
 n.why=factors();return R(`You are now ${n.first} ${n.last}, generation ${gen}.`)}

// ===== Fame: how well-known you are (0-100), from any source. Famous people get fame events (fans, paparazzi, tabloids). =====
const FAME_WORDS=[[90,"Superstar"],[70,"Very famous"],[50,"Famous"],[30,"Locally known"],[0,"Unknown"]];
function fameParts(){const c=C(),out=[];const lg=x=>Math.log10(Math.max(1,x));
 if(c.actor?.renown)out.push(["Acting",c.actor.renown]);if(c.dir?.renown)out.push(["Directing",c.dir.renown]);if(c.mus?.renown)out.push(["Music",c.mus.renown]);
 const f=c.social&&c.social.acc?socReal():0;if(f>=1e4)out.push(["Social media",Math.round(12+17*(lg(f)-4))]);
 const j=c.job;if(j&&(j.sector==="special"||/^sp_/.test(j.id||""))&&j.titles.length>1){const lv=Math.min(j.level,j.titles.length-1)/(j.titles.length-1);if(lv>=.4)out.push([jobTitle(j),Math.round(10+lv*80)])}
 if(c.biz){const v=Math.round(12*(lg(bizCap(c.biz)/px(10000)*10000)-7)+(c.biz.pub?6:0));if(v>=1)out.push(["Business",v])}
 const nw=netWorth();if(nw>=1e8)out.push(["Wealth",Math.round(25+15*(lg(nw)-8))]);
 return out.map(([k,v])=>[k,Math.max(0,Math.min(100,v))])}
function fameBase(){const v=fameParts().map(x=>x[1]).sort((a,b)=>b-a);return (v[0]||0)+Math.round((v[1]||0)*.15)}
function fame(){if(C().fameDev!=null)return C().fameDev;return clamp(fameBase()+(C().fameRep||0))}
// Apply the actual change to visible fame, even when several sources would otherwise cap it at 100.
// The better known you are, the less one good headline adds. Publicity alone never puts you more than 25 above what you've earned.
function publicFameChange(delta,before=fame()){const c=C();let d=delta;if(delta>0){const k=delta*(before<30?.5:before<60?.35:before<85?.22:.15),w=Math.floor(k);d=w+(ch(k-w)?1:0)}
 let target=clamp(before+d);if(c.fameDev!=null){c.fameDev=target;return target-before}
 if(d>0)target=Math.max(before,Math.min(target,fameBase()+25));c.fameRep=target-fameBase();return target-before}
/** Headlines fade every year, slower while you're on screen. */
function fameFade(){const c=C(),a=c.actor;if(!c.fameRep)return;const on=a&&(a.film||a.show||a.credits.some(x=>x.age>=c.age-2&&x.role!=="Extra"));c.fameRep=Math.trunc(c.fameRep*(on?.92:.85))}
// Only actual fame movement affects mood, once per completed action, choice or year.
function fameMood(before){if(C().actor)C().actor.peakFame=Math.max(C().actor.peakFame||0,before,fame());if(!C().alive)return;const d=fame()-before;if(d)add("mood",d<0?-Math.min(25,Math.max(1,Math.round(-d*.8))):Math.min(15,Math.max(1,Math.round(d*.5))))}
// Fame trickles between careers: acting/other fame feeds your social media; social fame opens doors in acting.
const fameSocialPart=()=>{const p=fameParts().find(x=>x[0]==="Social media");return p?p[1]:0};
const fameOther=()=>{if(C().fameDev!=null)return C().fameDev;const v=fameParts().filter(x=>x[0]!=="Social media").map(x=>x[1]);return v.length?Math.max(...v):0};
const fameTrickle=()=>Math.max(0,(fameOther()-5)/95);
const fameWord=(v=fame())=>FAME_WORDS.find(x=>v>=x[0])[1];
// Followers effect from events: grows or shrinks every account by a fraction of its real followers.
function fameFollowers(x){const c=C();if(!x||!c.social||!c.social.acc)return;for(const a of Object.values(c.social.acc))a.f=Math.max(0,a.f+Math.round(a.f*x));c.social.followers=socTotal()}
// On top of the usual random events, famous people get a fame event most years (more often the more famous they are).
function rollFameEvent(){const c=C(),v=fame();if(v<30||S.pending||!c.alive||c.prison)return;if(!ch(.25+v/150))return;
 const pool=EVENTS.filter(e=>e.requires&&e.requires.minFame!=null&&eligible(e));const e=wpick([...pool,null],x=>x?(x.weight??1):.0001);if(!e)return;
 if(e.choices&&e.choices.length)present(e);else happen(e)}

const FAME_ACTS=[["book","Book","Publish a memoir","book"],["commercial","Commercial","Film a paid advertisement","film"],["crash","Crash Out","Go wild on a livestream","chat"],["photo","Photo Shoot","Model for a magazine","camera"],["talk","Talk Show","Visit a late-night show","tvScreen"]];
function fameAvailable(){return fame()>=10&&!C().prison}
function fameQuote(k,v=fame()){const t=Math.max(0,(v-10)/90),mult=t*t*t;return px(k==="commercial"?2500+Math.round(1500000*mult):k==="photo"?1500+Math.round(150000*mult):4000+Math.round(75000*mult))}
function fameAction(cmd){return act(0,()=>{
 const c=C();if(childActorActive())return R("Your parents manage your public appearances until adulthood.",false);const [k,mode]=cmd.split("|"),row=FAME_ACTS.find(x=>x[0]===k),v=fame();
 if(!row||!fameAvailable())return R("You need at least 10% fame to do that.",false);
 if(yrCount("fame:"+k))return R("You've already done this activity this year.",false);
 const cost=px(1000),copies=Math.round((1000+v*v*2)*(.7+writeTalent()*.006)),royalty=px(3000),quote=fameQuote(k,v);
 if(!mode){const desc=k==="book"?"Publish a memoir. Sales depend on your fame and how well you write.":k==="crash"?"Start a public rant on a livestream? Fans might rally behind you or turn against you.":row[2]+".";
 const rows=k==="book"?[["Writing skill",c.skills.writing],["Publishing cost",money(cost)],["Royalty per 1,000 copies",money(royalty)]]:k==="crash"?[]:[["Appearance fee",money(quote)]];
 return R("",false,null,{ask:{a:"fameact",icon:row[3],title:row[1],cat:"Fame",desc,rows,buttons:[[k==="book"?"Publish":k==="crash"?"Go live":"Accept",""+k+"|confirm"],["Cancel","cancel"]]}})}
 if(mode!=="confirm")return R("Cancelled.",false);
 if(k==="book"&&c.money<cost)return R("You need "+money(cost)+" to publish.",false);
 yrBump("fame:"+k);let delta=2,msg,tone="yes";
 if(k==="book"){const sold=Math.round(copies*ri(50,150)/100),profit=Math.round(sold*royalty/1000)-cost;c.money+=profit;msg="Your memoir sold "+sold.toLocaleString("en-US")+" copies. Profit after publishing: "+money(profit)+"."}
 else if(k==="crash"){const good=ch(.45);delta=good?6:-10;tone=good?"yes":"no";fameFollowers(good?.12:-.15);msg=good?"Fans backed your unfiltered rant.":"The livestream backfired. Fans unfollowed you."}
 else{c.money+=quote;msg=({commercial:"Your commercial aired",photo:"Your magazine feature hit newsstands",talk:"Your late-night interview aired"})[k]+". You earned "+money(quote)+".";delta=k==="commercial"?1:3}
 if(k!=="crash")actorFans(v*20);delta=publicFameChange(delta,v);
 return R(msg+" Fame "+(delta>0?"+":"")+delta+" points.",true,null,{title:row[1],tone});
})}

// ===== Achievements: a collection that belongs to the player, not to one life. Undo, death and new lives never take one away. =====
// ACHV is what is saved: got = {id:{w:who, a:age, l:life id}} in the order earned, n = counts of things a life doesn't record itself.
let ACHV={got:{},n:{}};
/** Counts something that leaves no trace in the life itself (a trip, a lottery win). */
function tally(k){ACHV.n[k]=(ACHV.n[k]||0)+1}
const tallied=k=>ACHV.n[k]||0,tallyKinds=k=>Object.keys(ACHV.n).filter(x=>x.startsWith(k+"|")).length;
const ACH_CATS=[["school","School Days","gradcap_black"],["work","Work","briefcase"],["money","Money","coins_stack"],["home","Homes and Wheels","house"],["family","Love and Family","heart"],["pets","Pets","paw"],["self","Body and Mind","brain"],["travel","Travel","globe"],["crime","Crime","handcuffs"],["fame","Fame","fame_star"],["biz","Business","chart_arrow"],["legacy","Legacy","crown"]];
const ACH_TIER={b:["Bronze","#D08B52"],s:["Silver","#C3D0E0"],g:["Gold","#FFC857"]};
// Facts about the life on screen that several achievements share. past = lives already finished, passed in by the screen code.
function achFacts(past=[]){
 const c=C(),all=c.alive?past:[{country:c.country},...past],W=c.ach,A=c.actor,D=c.dir,L=alive();
 return{c,W,net:netWorth(),homes:[...(homeInfo().kind==="own"?[c.home]:[]),...(c.props||[])],kids:L.filter(p=>p.rel==="child"),fam:L.filter(p=>isFamily(p.rel)||p.rel==="spouse"),pals:L.filter(p=>p.rel==="friend"),pets:L.filter(p=>p.rel==="pet"),
  accs:Object.values(c.social?.acc||{}),parts:(A?.credits||[]).filter(x=>!SKIP_G.includes(x.role)),wins:(A?.awards||[]).filter(w=>w.won&&w.mine&&!w.minor),dirs:dirFeatures(D),dirWins:(D?.awards||[]).filter(w=>w.won&&!w.minor),dirWorst:(D?.awards||[]).filter(w=>w.worst),
  own:c.biz&&!c.biz.hired?c.biz:null,lives:all.length,lands:new Set(all.map(l=>l.country)).size}}
// One line each: [id, category, tier, name, how to earn it, picture, test, goal, options].
// test(f) gives true or a number; with a goal the number is shown as progress. m: money. from: where everybody starts, so the bar begins there. secret: hidden until earned. need(): the feature is in this build.
const ACH=[
 ["start","school","b","New Backpack","Start school.","school",f=>inSchool()],
 ["club","school","b","Sign-Up Sheet","Join a school club or team.","club_robotics",f=>inSchool()&&(f.c.ed.clubs||[]).length>0],
 ["teacher","school","b","Extra Credit","Get a teacher to really like you (80 or more).","chalkboard",f=>Math.max(0,...(f.c.ed.staff||[]).map(p=>p.close)),80],
 ["diploma","school","b","Caps in the Air","Finish high school.","diploma",f=>f.c.ed.diploma],
 ["grades","school","s","Straight A's","Reach 95 in school grades.","certificate",f=>inSchool()?f.c.ed.grades:0,95],
 ["popular","school","s","Hallway Famous","Have your classmates like you 70 or more on average.","clique_popular",f=>{const m=f.c.ed.mates||[];return inSchool()&&m.length?Math.round(m.reduce((t,p)=>t+p.close,0)/m.length):0},70],
 ["degree","school","s","Framed on the Wall","Earn a bachelor's degree.","diploma_scroll",f=>hasDeg("bachelor")],
 ["doctor","school","g","Doctor on Board","Finish medical school.","stethoscope",f=>hasDeg("md")],
 ["degrees","school","g","Professional Student","Earn 4 degrees or certificates in one life.","university_hall",f=>f.c.ed.degrees.length,4],

 ["job","work","b","First Paycheck","Get a job.","payday",f=>!!f.c.job],
 ["gigs","work","b","Side Hustle","Finish 10 freelance gigs, across all your lives.","headset",f=>tallied("gig"),10],
 ["uniform","work","b","In Uniform","Serve in the military.","helmet",f=>f.c.job?.sector==="military"],
 ["tour","work","b","Boots on the Ground","Complete a deployment.","helmet",f=>f.c.mil?.log.some(x=>x.r==="Completed")],
 ["medal","work","s","Pinned","Earn a military medal.","medal",f=>f.c.mil?.medals.length>0],
 ["tours","work","s","Old Hand","Complete 4 deployments in one life.","helmet",f=>f.c.mil?.log.filter(x=>x.r==="Completed").length||0,4],
 ["topbrass","work","g","Top Brass","Reach the highest rank in a military branch.","medal",f=>isMil(f.c.job)&&!canPromote(f.c.job)],
 ["retire","work","b","Out of Office","Retire.","beach_chair",f=>f.c.retired],
 ["ladder","work","s","Top of the Ladder","Climb to the highest title of a job with at least 3 ranks.","job_executive",f=>!!f.c.job&&f.c.job.titles.length>2&&!canPromote(f.c.job)],
 ["salary","work","s","Name Your Price","Earn a salary of $250,000 a year.","take_home_pay",f=>f.c.job?.salary||0,250000,{m:1}],
 ["watch","work","s","The Gold Watch","Stay in the same job for 25 years.","watch_gold",f=>f.c.job?.years||0,25],
 ["space","work","g","Office with a View","Become an astronaut.","tl26_070",f=>f.c.job?.id==="sp_astronaut"||f.c.astro?.flights>0],
 ["moonwalk","work","g","Beyond the Station","Fly three space missions.","tl26_070",f=>f.c.astro?.flights||0,3,{need:()=>typeof AST!=="undefined"}],
 ["president","work","g","Leader of the Nation","Be elected president.","bank_columns",f=>f.c.job?.id==="sp_politician"&&!canPromote(f.c.job)],

 ["rainy","money","b","Rainy Day Fund","Have $10,000 in cash.","piggy_bank",f=>f.c.money,10000,{m:1}],
 ["invest","money","b","Skin in the Game","Have $50,000 invested.","stocks_up",f=>invAll(),50000,{m:1}],
 ["mailbox","money","s","Mailbox Money","Collect $10,000 in dividends and interest in one year.","tl26_144",f=>f.c.inv?.last?.cash||0,10000,{m:1}],
 ["baskets","money","s","Every Egg, Every Basket","Own a stock, a penny stock, a coin, a fund and a bond at the same time.","tl26_222",f=>new Set(invHoldings().map(x=>x[0].k)).size+(f.c.inv?.bonds.length?1:0),5],
 ["tenbag","money","g","Ten Times Over","Sell an investment for 10 times what you paid.","tl26_534",f=>tallied("tenbag")>0],
 ["invbust","money","b","It Was Worth Something Yesterday","Own something that goes to zero.","crash_out",f=>tallied("invbust")>0,0,{secret:1}],
 ["lotto","money","b","Lucky Numbers","Win any lottery prize.","dice",f=>tallied("lotto")>0],
 ["horse","money","b","Photo Finish","Bet on the winning horse at the track.","thoroughbred_horse",f=>tallied("horse")>0],
 ["credit","money","s","Good for It","Reach a credit score of 800.","credit_score",f=>f.c.age>=18?creditScore():0,800,{from:620}],
 ["comeback","money","s","Comeback Story","Sink to a net worth of −$10,000, then climb to $100,000.","growth_green",f=>f.W.low?Math.max(0,f.net):0,100000,{m:1}],
 ["table","money","s","High Roller","Win $10,000 or more on a single casino bet.","craps_dice",f=>tallied("table")>0],
 ["million","money","s","Seven Digits","Reach a net worth of $1,000,000.","cash",f=>f.net,1e6,{m:1}],
 ["rags","money","g","From Nothing","Be born into a struggling family and reach a net worth of $1,000,000.","house_coins",f=>f.c.wealth==="poor"?f.net:0,1e6,{m:1}],
 ["billion","money","g","Ten Digits","Reach a net worth of $1,000,000,000.","crown",f=>f.net,1e9,{m:1}],

 ["ownhome","home","b","Keys in Hand","Own a home.","house_red_roof",f=>f.homes.length>0],
 ["tenant","home","b","Landlord","Rent a property out to a tenant.","tenant",f=>(f.c.props||[]).some(p=>p.tn)],
 ["party","home","b","The Neighbors Called","Throw a house party at a place you own.","party_popper",f=>f.homes.some(p=>p.partyYr!=null)],
 ["licenses","home","s","Land, Sea and Sky","Hold a driver's, boating and pilot's license at the same time.","license_pilot",f=>["driver","boat","pilot"].filter(hasLic).length,3],
 ["garage","home","s","Full Garage","Own 5 cars at once.","sport_red",f=>allCars().length,5],
 ["amenities","home","s","Never Leave the House","Build 5 amenities at one property.","amen_pool",f=>Math.max(0,...f.homes.map(p=>(p.amen||[]).length)),5],
 ["mansion","home","s","Room for Everyone","Own a home worth $2,500,000.","mansion",f=>Math.max(0,...f.homes.map(p=>p.value)),2.5e6,{m:1}],
 ["aircraft","home","s","Own the Sky","Own a plane or a helicopter.","helicopter",f=>(f.c.garage||[]).some(g=>g.kind==="plane"||g.kind==="heli")],
 ["street","home","g","The Whole Street","Own 10 investment properties at once.","real_estate_portfolio",f=>(f.c.props||[]).length,10],
 ["yacht","home","g","A Bigger Boat","Own a superyacht.","boat_superyacht",f=>(f.c.garage||[]).some(g=>g.kind==="boat"&&g.name==="Superyacht")],

 ["love","family","b","Butterflies","Fall in love.","heart_pink",f=>!!partner()],
 ["wed","family","b","I Do","Get married.","wedding_rings",f=>f.W.wed.length>0],
 ["child","family","b","Tiny Hands","Have a child.","baby",f=>f.kids.length>0],
 ["grand","family","b","Spoil Them Rotten","Become a grandparent.","grandma",f=>!!f.c.mem?.became_grandparent],
 ["bestie","family","b","Ride or Die","Get a friendship all the way to 100.","handshake",f=>Math.max(0,...f.pals.map(p=>p.close)),100],
 ["friends","family","b","The Group Chat","Have 5 friends at once.","friends",f=>f.pals.length,5],
 ["split","family","b","Two Moving Vans","Get divorced.","heart_broken",f=>f.W.wed.some(id=>!f.c.people.some(p=>p.id===id)),0,{secret:1}],
 ["adopt","family","s","Chosen Family","Adopt a child.","parent_child",f=>tallied("adopt")>0],
 ["wed3","family","s","Third Time's the Charm","Marry 3 different people in one life.","ring2",f=>f.W.wed.length,3],
 ["family5","family","s","Full Minivan","Have 5 children.","minivan",f=>f.kids.length,5],
 ["close","family","s","Nobody Left Out","From age 10, have at least 4 living family members and be close to every one of them (80 or more).","play_together",f=>f.c.age>=10&&f.fam.length>=4&&f.fam.every(p=>p.close>=80)],
 ["rocking","family","g","Two Rocking Chairs","Be 75 or older and still close to your spouse (90 or more).","anniversary",f=>f.c.age>=75&&f.fam.some(p=>p.rel==="spouse"&&p.close>=90)],

 ["pet","pets","b","Good Company","Bring home a pet.","dog",f=>f.pets.length>0],
 ["petlove","pets","s","Unconditional","Get your bond with a pet all the way to 100.","paw",f=>Math.max(0,...f.pets.map(p=>p.close)),100],
 ["zoo","pets","s","Small Zoo","Have 4 pets at once.","pets_menu",f=>f.pets.length,4],
 ["exotic","pets","s","Not in the Lease","Own an exotic pet.","bengal_tiger",f=>f.pets.some(p=>p.species==="exotic")],

 ["blood","self","b","Pint-Sized Hero","Donate blood 5 times, across all your lives.","heart_plus",f=>tallied("blood"),5],
 ["belt","self","s","Nothing Left to Learn","Reach the top rank in a martial art.","martial_arts",f=>martialBest(),6],
 ["skill","self","s","Ten Thousand Hours","Raise any hobby skill to 100.","guitar_acoustic",f=>Math.max(...Object.values(f.c.skills)),100],
 ["skills","self","s","A Bit of Everything","Have all 6 hobby skills at 50 or more.","palette",f=>Object.values(f.c.skills).filter(v=>v>=50).length,6],
 ["cured","self","s","Not Today","Beat cancer.","ribbon",f=>f.c.alive&&!!f.W.sick&&!achSick()],
 ["clean","self","s","One Day at a Time","Beat a serious addiction.","quit_drinking",f=>f.W.hook.some(k=>f.c.addict[k]<=5)],
 ["saint","self","s","Heart of Gold","Reach 100 karma.","heart",f=>f.c.karma,100],
 ["ring","self","g","Title Fight","Become a champion in the ring.","boxing_gloves",f=>f.c.fight.rank,4],
 ["whole","self","g","The Whole Package","Have health, mood, smarts, charm and fitness at 90 or more at the same time.","dumbbell",f=>["health","mood","smarts","charm"].filter(k=>f.c.st[k]>=90).length+(f.c.fit>=90?1:0),5],
 ["hundred","self","g","Triple Digits","Live to 100.","clock",f=>f.c.age,100],

 ["trip","travel","b","Wish You Were Here","Go on a trip.","suitcase",f=>tallied("trip")>0],
 ["trips","travel","s","Window Seat","Visit 10 different places, across all your lives.","plane_white",f=>tallyKinds("trip"),10],
 ["passport","travel","s","Second Passport","Become a citizen of another country.","passport",f=>citizens().length,2,{from:1}],
 ["lands","travel","s","Always Unpacking","Live in 3 countries in one life.","globe",f=>f.W.lived.length,3],
 ["orbit","travel","g","Weightless","Take a flight to the edge of space.","sun",f=>tallied("trip|fantasy|orbit")>0],

 ["crime","crime","b","Sticky Fingers","Get away with a crime.","balaclava",f=>tallyKinds("crime")>0],
 ["prison","crime","b","Top Bunk or Bottom","Go to prison.","prison_plate",f=>!!f.c.prison],
 ["crimes","crime","s","Wide Skill Set","Get away with 6 different kinds of crime, across all your lives.","burglar",f=>tallyKinds("crime"),6],
 ["ged","crime","s","Cell Block Scholar","Earn your diploma in prison.","prison_library",f=>tallied("ged")>0],
 ["riot","crime","s","Uproar","Start a prison riot that takes over the block.","riot",f=>tallied("riot")>0],
 ["straight","crime","s","Straight and Narrow","Serve time, get out and reach 80 karma.","prison_parole",f=>f.W.jail&&!f.c.prison&&!f.c.fugitive?f.c.karma:0,80],
 ["bank","crime","g","Inside the Vault","Rob a bank and get away with it.","bank_robbery",f=>tallied("crime|bank")>0],
 ["escape","crime","g","Over the Fence","Escape from prison.","prison_escape",f=>!!(f.c.fugitive&&f.c.esc)],
 ["secret","crime","s","Skeletons in the Closet","Die with a killing nobody ever charged you for.","skull",f=>!f.c.alive&&!!f.c.mem?.killer&&!(f.c.crimeLog||[]).some(x=>/murder/.test(x.n)),0,{secret:1}],

 ["story","fame","b","In Print","Get a short story published.","hobby_writing",f=>tallied("story")>0],
 ["part","fame","b","One Line, Nailed It","Land a speaking part in a film or show.","script",f=>f.parts.length>0],
 ["film","fame","s","Directed By","Direct a film or a show.","clapperboard",f=>f.dirs>0],
 ["lead","fame","s","Top Billing","Play the lead in a film or show.","role_lead",f=>f.parts.some(x=>x.role==="Lead")],
 ["verified","fame","s","It's Really You","Get a social media account verified.","verified_badge",f=>f.accs.some(a=>a.ver)],
 ["followers","fame","s","A Million Strangers","Reach 1,000,000 real followers.","followers",f=>f.accs.reduce((t,a)=>t+a.f,0),1e6],
 ["worst","fame","b","Burnt Popcorn","Be named worst director of the year.","popcorn",f=>f.dirWorst.length>0,0,{secret:1}],
 ["award","fame","g","Golden Night","Win a major acting award.","award_trophy",f=>f.wins.length>0],
 ["dirAward","fame","g","The Final Cut","Win a major award for a film or show you directed.","film_reel",f=>f.dirWins.length>0],
 ["saga","fame","g","The Last Chapter","Finish a whole franchise contract.","franchise_shield",f=>f.c.actor?.universe?.stage==="completed"],
 ["hall","fame","g","Set in Stone","Accept a star on the Boulevard of Stars.","actor_walk_of_fame",f=>(f.c.actor?.legacy||[]).some(x=>x.k==="star"&&x.done)],
 ["superstar","fame","g","Household Name","Reach 90 fame.","fame_star",f=>fame(),90],

 ["founder","biz","b","Open for Business","Own a company.","shop",f=>!!f.own],
 ["ceo","biz","s","Corner Office","Get hired to run someone else's company.","contract_offer",f=>!!f.c.biz?.hired],
 ["sold","biz","s","Cashing Out","Sell your company.","sign_sold",f=>(f.c.bizPast||[]).some(b=>b.how==="sold"&&!b.hired)],
 ["years","biz","s","Built to Last","Own the same company for 20 years.","medal",f=>f.own?.years||0,20],
 ["ipo","biz","g","Ring the Bell","Take your company public.","chart_arrow",f=>!!f.own?.pub],
 ["unicorn","biz","g","Unicorn","Build a company worth $1,000,000,000.","tower",f=>f.own?bizCap(f.own):0,1e9,{m:1}],

 ["born5","legacy","s","Citizen of the World","Finish lives in 5 different countries.","map_pin",f=>f.lands,5],
 ["lives10","legacy","s","Ten Stories","Finish 10 lives.","books",f=>f.lives,10],
 ["gen4","legacy","g","The Family Name","Reach the 4th generation of one family.","castle",f=>S.gen||1,4],
 ["all","legacy","g","The Whole Shelf","Earn every other achievement.","medal_gold",f=>ach().filter(a=>a.id!=="all"&&ACHV.got[a.id]).length,()=>ach().length-1],

 // These wait for features that are not in every build yet and show up by themselves once those are in.
 // Another new career or business only needs a line here. `need` keeps it out of builds without the feature.
 ["record","fame","b","Liner Notes","Release your first song or album.","microphone",f=>!!f.c.mus?.releases.length,0,{need:()=>typeof MUS!=="undefined"}],
 ["platinum","fame","s","Shiny Disc","Release a record that goes platinum.","award_trophy",f=>!!f.c.mus?.releases.some(r=>r.units>=1e6),0,{need:()=>typeof MUS!=="undefined"}],
 ["musichall","fame","g","Encore Forever","Be inducted into the Music Hall of Fame.","star",f=>!!f.c.mus?.hall,0,{need:()=>typeof MUS!=="undefined"}],
 ["heirloom","money","b","It Belonged to Someone","Own three curiosities at once.","shop_artwork",f=>(f.c.lux?.curios?.length||0)>=3,0,{need:()=>typeof LUX_CURIOS!=="undefined"}],
 ["sworn","money","s","Sworn to Secrecy","Join a secret society.","acting_mask",f=>!!f.c.lux?.soc,0,{need:()=>typeof LUX_SOC!=="undefined"}],
 ["made","crime","b","Made","Join a crime family.","job_executive",f=>!!f.c.mob,0,{need:()=>typeof MOB!=="undefined"}],
 ["thechair","crime","g","The Chair","Run a crime family.","crown",f=>f.c.mob?.rank>=4,0,{need:()=>typeof MOB!=="undefined"}],
 ["kingpin","crime","g","Top of the Market","Become a kingpin.","head_down",f=>f.c.dlr?.moved>=px(30000000),0,{need:()=>typeof DLR!=="undefined"}],
 ["gotout","crime","s","Got Out","Deal, then walk away for good.","head_down",f=>!!f.c.dlr?.quit&&f.c.dlr.moved>0,0,{need:()=>typeof DLR!=="undefined"}],
 ["curb","work","b","On the Curb","Earn your first street money.","head_down",f=>f.c.hust?.earned>0,0,{need:()=>typeof HUS!=="undefined"}],
 ["streetking","work","g","Street Legend","Reach the top of the street.","party_popper",f=>f.c.hust?.cred>=85,0,{need:()=>typeof HUS!=="undefined"}],
 ["booked","work","b","Signed and Booked","Book your first modeling job.","camera",f=>f.c.modl?.jobs>0,0,{need:()=>typeof MODL!=="undefined"}],
 ["covergirl","work","g","Cover Story","Land a magazine cover.","red_carpet",f=>f.c.modl?.covers>0,0,{need:()=>typeof MODL!=="undefined"}],
 ["producer","work","b","Behind the Glass","Produce a hit record.","headset",f=>f.c.prod?.hits>0,0,{need:()=>typeof PRD!=="undefined"}],
 ["needle","work","g","Golden Ears","Win Producer of the Year.","award_trophy",f=>f.c.prod?.awards>0,0,{need:()=>typeof PRD!=="undefined"}],
 ["drafted","work","b","Going Pro","Turn pro in a sport.","hobby_sports",f=>!!f.c.ath,0,{need:()=>typeof ATH!=="undefined"}],
 ["champion","work","g","Champion","Win a title or a major.","fame_star",f=>(f.c.ath?.titles||0)+(f.c.ath?.majors||0)>0,0,{need:()=>typeof ATH!=="undefined"}],
 ["elected","work","b","On the Ballot","Win an election.","club_council",f=>f.c.pol?.won>0,0,{need:()=>typeof POL!=="undefined"}],
 ["topoffice","work","g","Head of State","Lead the whole country.","crown",f=>f.c.pol?.office===6,0,{need:()=>typeof POL!=="undefined"}],
 ["robe","work","s","All Rise","Become a judge.","job_judge",f=>!!f.c.job?.bench,0,{need:()=>typeof JUD!=="undefined"}],
 ["docket","work","b","Next Case, Please","Decide 25 cases or hearings as a judge.","clipboard",f=>{const n=f.c.jud?.n;return n?n.G+n.L+n.N+n.P+n.X+n.h:0},25,{need:()=>typeof JUD!=="undefined"}],
 ["sound","work","g","Fair and Square","Have 90% sound rulings after at least 100 of them.","scales",f=>{const n=f.c.jud?.n;return !!n&&n.all>=100&&n.sound/n.all>=.9},0,{need:()=>typeof JUD!=="undefined"}],
 ["supreme","work","g","The Biggest Chair","Reach the Supreme Court.","courthouse",f=>!!f.c.job?.bench&&f.c.job.level===3,0,{need:()=>typeof JUD!=="undefined"}],
 ["dissent","work","g","Told You So","Write a dissent that becomes the law years later.","hobby_writing",f=>(f.c.jud?.legacy||[]).some(x=>x.back),0,{need:()=>typeof JUD!=="undefined"}],
 ["cinema","biz","b","Now Showing","Own a movie theater.","movie_comedy",f=>!!f.own?.play?.films,0,{need:()=>typeof CINE!=="undefined"}],
 ["screens","biz","s","Something for Everyone","Own a movie theater with 8 screens.","tv",f=>f.own?.play?.films?f.own.play.screens:0,8,{need:()=>typeof CINE!=="undefined"}],
 ["gourmet","biz","s","Every Egg Has a Name","Serve only the finest food at your own company (quality 88 or more).","chef_hat",f=>f.own&&foodQ(f.own)||0,88,{need:()=>typeof FOOD_SUP!=="undefined"}],
 ["viewers","biz","s","Are You Still Watching?","Have 10 million subscribers at your own streaming service.","live_stream",f=>f.own?.play?.mk?stSubs(f.own):0,1e7,{need:()=>typeof STREAM!=="undefined"}],
 ["numberone","biz","g","Every Couch on Earth","Own the biggest streaming service in the world.","viewership",f=>!!f.own?.play?.mk&&!!f.own.play.first,0,{need:()=>typeof STREAM!=="undefined"}],
 ["thinking","biz","s","It Says Hmm","Have 10 million people paying for your AI models.","brain",f=>f.own?.play?.models?f.own.play.subs:0,1e7,{need:()=>typeof AI!=="undefined"}],
 ["frontier","biz","g","Smartest Thing in the Room","Run a model that beats every rival at all six skills.","brain",f=>{const p=f.own?.play,m=p?.models&&aiTop(p);return!!m&&p.yr>=3&&m.sk.every((x,i)=>x>aiBest(p,i))},0,{need:()=>typeof AI!=="undefined"}],
 ["class","school","s","Longer Lunches for All","Be elected class president.","microphone",f=>!!f.c.mem?.class_president,0,{need:()=>EVENTS.some(e=>JSON.stringify(e).includes('"class_president"'))}]
].map(([id,cat,tier,name,how,art,test,goal,o])=>({id,cat,tier,name,how,art,test,goal:goal||0,...o}));
/** The achievements this build of the game can award. */
let ACH_ON=null;const ach=()=>ACH_ON||(ACH_ON=ACH.filter(a=>!a.need||a.need()));
const achGoal=a=>typeof a.goal==="function"?a.goal():a.goal;
const achSick=()=>hasCond("cancer")||hasCond("lung_cancer");
/** Notes things that pass, so they still count later: who you married, where you lived, how low you got. */
function achWatch(){const c=C(),W=c.ach||(c.ach={wed:[],lived:[],hook:[]}),put=(L,x)=>{if(!L.includes(x))L.push(x)};
 for(const p of ppl("spouse"))put(W.wed,p.id);put(W.lived,c.country);for(const k in c.addict)if(c.addict[k]>=50)put(W.hook,k);
 if(c.prison)W.jail=1;if(achSick())W.sick=1;if(netWorth()<=-10000)W.low=1}
/** How far along you are, 0 to 1. */
function achPart(a,f){const g=achGoal(a),v=a.test(f),b=a.from||0;return g?Math.max(0,Math.min(1,(v-b)/(g-b))):v?1:0}
/** Awards everything that has just been earned and returns it. */
function achCheck(past){achWatch();const f=achFacts(past),c=C(),won=[];
 for(const a of ach())if(!ACHV.got[a.id]&&achPart(a,f)>=1){ACHV.got[a.id]={w:c.first+" "+c.last,a:c.age,l:S.lid};won.push(a)}
 return won}

// Personal luxury: owned assets, recurring commitments and experiences, separate from company capital.
const LUX_ESTATES=[["Cove retreat",8500000],["Mountain compound",26000000],["Secluded tropical island",95000000],["Private island archipelago",1200000000]];
const LUX_FEATURES=[["Guest villas",4500000],["Marina",12000000],["Private runway",32000000],["Wellness pavilion",6500000],["Botanical gardens",1800000],["Solar microgrid",9000000],["Art gallery",18000000]];
const LUX_LOTS=[["Rare blue diamond",18000000],["Museum-grade sculpture",65000000],["Masterpiece painting",180000000],["One-of-a-kind watch",3500000],["Historic racing trophy",850000],["Rare manuscript",12000000]];
const LUX_VEHICLES=[["Boeing 747 VIP",400000000,"plane","Jet"],["Airbus A340 VIP",260000000,"plane","Jet"],["Gulfstream G800",75000000,"plane","Jet"],["Ocean expedition superyacht",340000000,"boat","Yacht"],["Custom 120m superyacht",650000000,"boat","Yacht"],["Pagani Zonda HP Barchetta",17500000,"car","Coupe"],["Bugatti La Voiture Noire",18500000,"car","Coupe"],["One-off coachbuilt hypercar",12000000,"car","Coupe"],["Rolls-Royce Phantom Extended",650000,"car","Sedan"],["Bentley Mulliner Batur",2200000,"car","Coupe"],["Boeing 767 private conversion",220000000,"plane","Jet"],["Retired military trainer jet",4500000,"plane","Jet"],["Restored wartime fighter",3200000,"plane","Propeller"],["58m explorer yacht",75000000,"boat","Yacht"],["Restored three-masted ship",11000000,"boat","Ship"],["Replica pirate galleon",14000000,"boat","Ship"],["Private touring submarine",9000000,"boat","Submarine"],["Deep-sea bathysphere",3500000,"boat","Submersible"]];
const LUX_WELLNESS=[["Private spa day",1800,5],["Restorative massage",650,3],["Facial and body treatment",2400,5],["Secluded wellness retreat",85000,10],["Longevity clinic program",250000,6]];
const LUX_CLUBS=[["Patrons’ circle",500000,100000],["International founders’ club",2500000,350000],["Private island society",10000000,1250000]];
const luxState=(c=C())=>c.lux||(c.lux={estates:[],lots:[],clubs:[],pledge:0,donated:0,donationAge:-1,yearDonated:0,visits:{}});
const luxWorth=(c=C())=>luxGoods(c).reduce((s,x)=>s+x.value,0);
const luxUp=e=>Math.round(e.value*(e.staff?.009:.012)+(e.staff?Math.max(150000,e.value*.002):0));
const luxAsk=(title,desc,rows,buttons,opts={})=>R("",false,null,{ask:{a:"lux",cat:"Luxury",icon:"star",title,desc,rows,buttons:[...buttons,["Never mind","cancel"]],...opts}});
function luxDonation(c,n){const l=luxState(c);if(l.donationAge!==c.age){l.donationAge=c.age;l.yearDonated=0}const before=l.yearDonated;l.donated+=n;l.yearDonated+=n;const score=x=>Math.min(10,Math.floor(Math.log10(1+x/1000)*2));add("karma",score(l.yearDonated)-score(before))}
function luxYear(c,exp){if(!c.lux)return;const l=luxState(c);let estate=0,insurance=0;for(const e of l.estates){estate+=luxUp(e);e.value=Math.max(1,Math.round(e.value*(.975+rnd()*.07)))}for(const o of l.lots){insurance+=Math.round(o.value*.006);o.value=Math.max(1,Math.round(o.value*(.88+rnd()*.25)))}if(estate)exp.push(["Private estates and staff",estate]);if(insurance)exp.push(["Collection insurance and storage",insurance]);if(l.clubs.length)exp.push(["Private club dues",l.clubs.reduce((s,i)=>s+LUX_CLUBS[i][2],0)]);if(l.pledge){const n=Math.min(l.pledge,Math.max(0,c.money-exp.reduce((s,x)=>s+x[1],0)));if(n){exp.push(["Charitable foundation",n]);luxDonation(c,n);write("Your charitable foundation distributed "+money(n)+".")}else write("Your foundation paused donations because cash was unavailable.")}lux2Year(c,exp)}
function luxLiquidate(c){const n=Math.round(luxWorth(c)*.8);if(c.lux){c.lux.estates=[];c.lux.lots=[];c.lux.jewels=[];c.lux.curios=[];c.lux.clubs=[];c.lux.pledge=0}return n}
function luxAction(x,v={}){const c=C();if(c.age<18||c.prison||!c.alive)return R("Luxury services are unavailable.",false);
 const more=lux2Action(x,v);if(more)return more;
 const l=luxState(c),[op,a,b]=x.split("|"),i=Number(a),j=Number(b),e=l.estates[i],o=l.lots[i],pay=(n,fn)=>c.money<n?R("You need "+money(n)+" in personal cash.",false):act(0,()=>{c.money-=n;return fn()});
 const confirm=(title,desc,n,code,rows=[])=>luxAsk(title,desc,[["Price",money(n)],["Your cash",money(c.money)],...rows],[["Confirm",code]]);
 const sale=(name,n,code)=>luxAsk("Sell "+name,"The buyer's offer includes brokerage and closing costs.",[["Net proceeds",money(n)]],[["Sell",code]]);
 const experience=(key,n,m,name)=>{if(l.visits[key]===c.age)return R("You have already enjoyed this experience this year.",false);return pay(n,()=>{l.visits[key]=c.age;add("mood",m);return R("You enjoyed "+name+".")})};
 if(op==="estate"&&LUX_ESTATES[i]){const [name,n]=LUX_ESTATES[i];return confirm(name,"Purchase a private estate that you can develop and visit.",n,"estatebuy|"+i,[["Estimated annual upkeep",money(n*.012)]])}
 if(op==="estatebuy"&&LUX_ESTATES[i]){const [name,n]=LUX_ESTATES[i];return pay(n,()=>{l.estates.push({name,value:n,features:[],staff:false});return R("You acquired "+name+".")})}
 if(op==="feature"&&e&&LUX_FEATURES[j]&&!e.features.includes(j)){const [name,n]=LUX_FEATURES[j];return confirm(name,"Add this amenity to "+e.name+".",n,"featurebuy|"+i+"|"+j)}
 if(op==="featurebuy"&&e&&LUX_FEATURES[j]&&!e.features.includes(j)){const [name,n]=LUX_FEATURES[j];return pay(n,()=>{e.features.push(j);e.value+=n*.8;return R(name+" has been built at "+e.name+".")})}
 if(op==="estatevisit"&&e){const r=experience("estate:"+i,Math.max(5000,Math.round(e.value*.0001)),Math.min(12,4+e.features.length),e.name);return r.ok?luxAfterAsk("isle",e.name):r}
 if(op==="staff"&&e)return luxAsk(e.staff?"Dismiss estate team":"Hire estate team","A permanent team maintains the estate and coordinates visits.",[["Annual property costs with team",money(luxUp({...e,staff:true}))]],[["Confirm","staffset|"+i]])
 if(op==="staffset"&&e)return act(0,()=>{e.staff=!e.staff;return R(e.staff?"Your estate team is in place.":"Your estate team was dismissed.")})
 if(op==="estatesell"&&e)return sale(e.name,Math.round(e.value*.88),"estatesold|"+i)
 if(op==="estatesold"&&e)return act(0,()=>{c.money+=Math.round(e.value*.88);l.estates.splice(i,1);return R("Estate sold.")})
 if(op==="lot"&&LUX_LOTS[i]){const [name,n]=LUX_LOTS[i];return confirm(name,"Acquire a collectible at auction. Its future value may rise or fall.",n,"lotbuy|"+i,[["Annual insurance",money(n*.006)]])}
 if(op==="lotbuy"&&LUX_LOTS[i]){const [name,n]=LUX_LOTS[i];return pay(n,()=>{l.lots.push({name,value:n});return R("Your winning bid secured the "+name.toLowerCase()+".")})}
 if(op==="lotsell"&&o)return sale(o.name,Math.round(o.value*.85),"lotsold|"+i)
 if(op==="lotsold"&&o)return act(0,()=>{c.money+=Math.round(o.value*.85);l.lots.splice(i,1);return R("The auction house sold your collectible.")})
 if(op==="broker"&&LUX_VEHICLES[i]){const [name,n,k]=LUX_VEHICLES[i];return luxAsk(name,"Buy the listed one today, or commission your own. Regular licensing and upkeep rules apply.",[["Listed price",money(n)],["Bespoke",money(n*1.25)],["Your cash",money(c.money)]],[["Buy it now","brokerbuy|"+i],["Commission my own","bespoke|"+i]])}
 if(op==="brokerbuy"&&LUX_VEHICLES[i]){const [name,n,k,cls]=LUX_VEHICLES[i];if(k==="plane"&&!c.lic.pilot&&!employee("pilot"))return R("Hire a private pilot or earn a pilot license first.",false);if(k==="boat"&&!c.lic.boat&&!employee("captain"))return R("Hire a captain or earn a boating license first.",false);return pay(n,()=>{if(k==="car"){if(c.car)c.cars.push(c.car);c.car={id:"x",name,mood:8,value:n,cond:100,tier:"sport",body:cls,yrs0:0,bought:c.age,loan:0,pay:0,miles:0}}else c.garage.push({kind:k,name,cls,cost:n,value:n,cond:100,bought:c.age,up:k==="boat"?.05:.035,fix:k==="boat"?900:6000,dep:k==="boat"?.06:.04});return R("You acquired "+name+". Check your vehicle collection."+(k==="plane"&&employee("pilot")&&!pilotCertified(name)?" Your pilot must be certified on this aircraft.":""))})}
 if(op==="wellness"&&LUX_WELLNESS[i]){const [name,n,m]=LUX_WELLNESS[i];return confirm(name,"Take time off and improve your mood.",n,"wellnessbuy|"+i)}
 if(op==="wellnessbuy"&&LUX_WELLNESS[i]){const [name,n,m]=LUX_WELLNESS[i];const r=experience("wellness:"+i,n,m,name);if(!r.ok)return r;if(i===4){if(ch(.07)){add("health",-9);return luxPop(name,"Your body objected to the program.","no")}add("health",8);add("looks",2);return r}return luxAfterAsk("spa",name)}
 if(op==="club"&&LUX_CLUBS[i]&&!l.clubs.includes(i)){const [name,n,dues]=LUX_CLUBS[i];return confirm(name,"Join this private network.",n,"clubbuy|"+i,[["Annual dues",money(dues)]])}
 if(op==="clubbuy"&&LUX_CLUBS[i]&&!l.clubs.includes(i)){const [name,n]=LUX_CLUBS[i];return pay(n,()=>{l.clubs.push(i);return R("You joined "+name+".")})}
 if(op==="clubleave"&&l.clubs.includes(i))return luxAsk("Leave club","You will no longer pay annual dues.",[],[["Leave","clubleft|"+i]])
 if(op==="clubleft"&&l.clubs.includes(i))return act(0,()=>{l.clubs=l.clubs.filter(x=>x!==i);return R("Membership ended.")})
 if(op==="rename"&&e)return luxAsk("Rename estate","Give this property a name.",[],[["Save name","renamed|"+i]],{form:[{id:"luxname",type:"text",label:"Estate name",val:e.name,max:32}]})
 if(op==="renamed"&&e)return act(0,()=>{e.name=String(v.luxname||e.name).trim().slice(0,32)||e.name;return R("Estate renamed to "+e.name+".")});
 if(op==="donate"||op==="pledge"){const max=Math.min(1e11,Math.max(0,Math.floor(c.money)));if(max<1000)return op==="pledge"?luxAsk("Foundation giving","Not enough cash to set a pledge.",[],[["Pause giving","pledgeset|0"]]):R("You need at least $1,000 in cash.",false);return luxAsk(op==="donate"?"Make a donation":"Set foundation annual giving","Choose an amount from your personal cash. Giving has diminishing karma benefits.",[["Available",money(c.money)]],[["Confirm",op+"amount"],...(op==="pledge"?[["Pause giving","pledgeset|0"]]:[])],{form:[{id:"luxamount",type:"range",label:"Amount",min:1000,max,val:1000,log:1}]})}
 if(op==="donateamount"||op==="pledgeamount")return luxAction((op==="donateamount"?"donateset":"pledgeset")+"|"+Math.round(+v.luxamount));
 if(op==="donateset"&&Number.isSafeInteger(i)&&i>=1000&&i<=1e11)return pay(i,()=>{luxDonation(c,i);return R("You donated "+money(i)+" to charitable causes.")});
 if(op==="pledgeset"&&Number.isSafeInteger(i)&&i>=0&&i<=1e11&&(i===0||i<=Math.max(0,c.money)))return act(0,()=>{l.pledge=i;return R(i?"Your foundation will donate up to "+money(i)+" each year, as cash allows.":"Foundation giving is paused.")});
 return R("That option is not available.",false)}
