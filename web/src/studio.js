// ===== Production company: its own special career. Buy a script or book, hire a director, cast and department heads, raise the money, shoot, test it and get it into theaters or onto a streamer. =====
// State: c.pco. Round one is films; TV and streaming deals, then backlots and franchises, build on the same projects list.
const PCO={
 size:["Micro-budget","Independent","Mid-size","Tentpole"],
 // Recommended production budget by size, in US dollars.
 need:[[25e4,9e5],[3e6,12e6],[2e7,6e7],[9e7,2e8]],
 // Department heads: [key, title, what they change]
 head:[["writing","Head of Development","Better rewrites and a better shooting script"],["casting","Casting Director","More actors say yes, and perform better"],["line","Line Producer","Keeps the shoot on budget"],
  ["art","Production Designer","Sets and locations"],["costume","Costume Designer","Wardrobe"],["makeup","Makeup and Hair Head","Faces, wounds and creatures"],["camera","Director of Photography","How every frame looks"],["lighting","Chief Lighting Technician","Mood and visibility"],
  ["sound","Sound Supervisor","What the audience hears"],["music","Music Supervisor","Score and songs"],["stunts","Stunt Coordinator","Action and safety"],["vfx","Visual Effects Supervisor","Everything that can't be filmed"],["editing","Supervising Editor","Pace and story in the cut"],["marketing","Head of Marketing","Trailers, posters and tickets sold"]],
 // Head levels: [label, lowest skill, highest skill, share of each film's budget, smallest fee, standing needed]
 level:[["Up-and-comer",40,58,.002,1e3,0],["Seasoned",58,76,.004,3e3,0],["Award winner",76,94,.008,1e4,35]],
 // The five budget lines, and the heads whose work each one pays for.
 group:[["Sets, costumes, makeup",["art","costume","makeup"]],["Camera and lighting",["camera","lighting"]],["Effects and stunts",["vfx","stunts"]],["Sound and music",["sound","music"]],["Editing and post",["editing"]]],
 // What each genre needs, in the order of the five budget lines. Each row adds to 100.
 want:{Action:[15,18,45,12,10],"Sci-fi":[22,14,45,10,9],Fantasy:[35,14,33,10,8],Adventure:[25,30,25,10,10],Horror:[22,25,18,25,10],Thriller:[14,32,10,22,22],Mystery:[28,34,3,13,22],Crime:[22,34,8,14,22],Western:[38,34,10,10,8],Drama:[24,36,1,18,21],Romance:[32,32,1,22,13],Comedy:[25,27,5,17,26],Family:[28,18,28,16,10],Medical:[32,30,6,14,18]},
 // Where to shoot: [name, share of the budget paid back, quality, morale, note]
 loc:[["At home",0,0,4,"No rebate, happy crew"],["Georgia",.22,0,0,"Popular, with a strong rebate"],["Vancouver",.19,0,0,"Experienced crews and rain"],["Budapest",.24,-2,-4,"Cheapest, and a long way away"],["London",.2,3,0,"The best crews, and 8% dearer"]],
 // [name, genres it suits, boost there, boost elsewhere]
 win:[["Spring",["Comedy","Romance","Thriller","Crime","Medical"],3,0],["Summer",["Action","Sci-fi","Adventure","Family","Fantasy"],8,-6],["October",["Horror","Thriller","Mystery"],9,-3],["Fall awards season",["Drama","Western","Crime","Romance","Medical"],5,-3],["Holidays",["Family","Fantasy","Comedy","Romance"],6,-2],["January",["Horror","Action"],1,-6]],
 // [name, what it means for the work]
 style:[["Shoots fast","Fewer overruns"],["Perfectionist","Better film, dearer shoot"],["Actor's director","Stronger performances"],["Visual stylist","Gorgeous pictures"],["Difficult","Brilliant, and hard on the crew"],["Team player","A happy set"]],
 writer:[["A new writer",3e4,30,70],["A working writer",18e4,48,80],["A top screenwriter",11e5,66,93]],
 book:[["Bestselling novel",18,30],["True story",10,22],["Comic book",16,32],["Video game",12,28],["Stage play",6,16],["Hit podcast",8,18]],
 // Trouble on set. head: the department head whose skill helps. cost is % of the budget.
 ev:[
  {id:"rain",head:"line",g:["any"],t:"The weather turns",x:"It has rained for eight days on {t}. The schedule says sunshine.",c:[["Shoot in the rain","mood",55,{q:5},"It looked like you meant it.",{q:-5,mor:-5},"It looked like a wet mistake."],["Wait it out",null,100,{cost:5,mor:3},"The sun came back, and so did the bill."],["Move it indoors","smarts",60,{cost:1,q:1},"Your designer built a field in a warehouse.",{q:-4,cost:2},"The field looked like a carpet."]]},
  {id:"injury",head:"stunts",g:["Action","Thriller","Western","Adventure","Sci-fi","Crime","Fantasy"],t:"A stunt goes wrong",x:"A stunt performer on {t} fell badly and is on the way to hospital. The rig is still standing.",c:[["Stop and check every rig",null,100,{cost:5,mor:8,karma:4},"You lost a week. Nobody else got hurt."],["Carry on with a replacement","smarts",45,{q:1},"The second take was clean.",{cost:8,mor:-16,rep:-6,buzz:-6},"Someone else was hurt, and the papers found out."]]},
  {id:"star",head:"casting",g:["any"],t:"Your lead won't come out",x:"{l} has locked the trailer door on {t} and wants the script changed.",c:[["Talk it through","charm",58,{mor:4,q:3},"An hour later you had a better scene.",{cost:3,mor:-6},"You lost two days."],["Rewrite the scene","smarts",60,{q:2,cost:1},"Everyone was happy, even the writer.",{q:-4},"The new scene made no sense."],["Quote their contract",null,100,{mor:-8,q:-1},"They came out, and stopped smiling."]]},
  {id:"feud",head:"casting",g:["Romance","Comedy","Drama","Family","Medical"],t:"Your leads aren't speaking",x:"The two leads of {t} are meant to be in love. They now communicate through assistants.",c:[["Run a private rehearsal","charm",55,{q:6,mor:3},"They walked out laughing.",{q:-4,mor:-5},"They walked out with lawyers."],["Shoot them separately","smarts",60,{cost:3,q:1},"You cut it together and nobody will know.",{cost:3,q:-6},"You can tell they were never in the same room."]]},
  {id:"director",head:"line",g:["any"],t:"The director wants more days",x:"Your director says {t} needs two extra weeks, or the ending won't work.",c:[["Pay for the weeks",null,100,{cost:9,q:6,mor:2},"The ending is the best thing in it."],["Hold the schedule","charm",55,{q:1},"They found a way.",{q:-7,mor:-5},"The ending is a hurry, and it shows."],["Split the difference",null,100,{cost:4,q:2},"One good week is better than none."]]},
  {id:"vendor",head:"vfx",g:["Action","Sci-fi","Fantasy","Family","Adventure","Horror"],t:"The effects house is broke",x:"The company doing the effects for {t} has just filed for bankruptcy, with your shots on its computers.",c:[["Pay another house to redo them",null,100,{cost:7,q:2},"The new shots are better than the old ones."],["Pay the old staff directly","smarts",55,{cost:3},"The artists finished it from their kitchens.",{cost:6,q:-6},"Half the files were gone."],["Cut the effects scenes",null,100,{q:-7,cost:-2},"The monster now happens off screen."]]},
  {id:"union",head:"line",g:["any"],t:"The crew is working 16-hour days",x:"The union representative is on the set of {t} with a notebook.",c:[["Shorter days",null,100,{cost:4,mor:12,karma:2},"The crew came back rested."],["Negotiate overtime","charm",50,{cost:2,mor:3},"They took the deal.",{cost:6,mor:-10,buzz:-3},"The set shut down for three days."],["Ignore it","smarts",35,{q:1},"The notebook went away.",{cost:8,mor:-14,rep:-5},"The walkout made the trade papers."]]},
  {id:"leak",head:"marketing",g:["Sci-fi","Fantasy","Action","Mystery","Horror","Thriller"],t:"The ending is online",x:"Someone posted the last ten pages of {t}.",c:[["Write a new ending","smarts",55,{q:5,buzz:5},"The new one is better.",{q:-5,cost:3},"The new one is worse."],["Call it a fake","charm",50,{buzz:7},"Half the internet believed you.",{buzz:-4,rep:-2},"The other half had photos."],["Say nothing",null,100,{buzz:-3},"It blew over, mostly."]]},
  {id:"permit",head:"art",g:["Crime","Drama","Romance","Comedy","Medical","Thriller","Mystery"],t:"The city pulls your permit",x:"The street you built {t} around is closed to you. Filming is Monday.",c:[["Build the street on a stage",null,100,{cost:6,q:1},"You can't tell the difference, almost."],["Visit the permit office","charm",55,{q:1},"They stamped it while you waited.",{cost:4,mor:-4},"Come back Thursday, they said."],["Shoot it without one","smarts",40,{q:4,mor:4},"Nobody noticed a film crew. Somehow.",{cost:5,rep:-4,buzz:3},"Police on the set. Photos everywhere."]]},
  {id:"set",head:"art",g:["Western","Fantasy","Sci-fi","Adventure","Family","Horror"],t:"A fire on the lot",x:"The biggest set for {t} burned overnight. Nobody was inside.",c:[["Claim the insurance and rebuild","smarts",60,{cost:1,q:1},"The insurer paid, and the new one is better.",{cost:8},"The insurer found a clause."],["Rewrite around it","smarts",50,{q:3},"The scene works better in the ashes.",{q:-6},"The story has a hole where a castle was."]]},
  {id:"costume",head:"costume",g:["Western","Fantasy","Romance","Drama","Sci-fi","Family"],t:"The costumes are wrong",x:"The camera test for {t} shows the costumes look like party rentals.",c:[["Remake them",null,100,{cost:4,q:5},"Now they look lived in."],["Fix it with lighting","smarts",55,{q:2},"In shadow they look expensive.",{q:-5,mor:-3},"In shadow they look like party rentals in shadow."]]},
  {id:"dailies",head:"camera",g:["any"],t:"The footage is soft",x:"Three days of {t} came back slightly out of focus.",c:[["Reshoot all three days",null,100,{cost:5,q:3,mor:-3},"Everyone did it better the second time."],["Sharpen it in post","smarts",45,{cost:1},"It passes.",{q:-6},"It looks like soup."]]},
  {id:"noise",head:"sound",g:["any"],t:"You can't hear them",x:"A building site next to {t} starts drilling at seven every morning.",c:[["Pay the builders to stop","charm",60,{cost:2,mor:3},"They took lunch when you asked.",{cost:4},"They took the money and drilled."],["Re-record the voices later",null,100,{cost:2,q:-2},"The lips nearly match."]]},
  {id:"songs",head:"music",g:["Romance","Comedy","Drama","Family","Action"],t:"The song you can't afford",x:"The director built the big scene of {t} around a famous song. The owner wants a fortune.",c:[["Pay for the song",null,100,{cost:3,q:4,buzz:4},"The audience will sing along."],["Commission a new one","smarts",50,{q:3,buzz:3},"The new song may outlive the film.",{q:-4},"It sounds like hold music."],["Use the cheap library track",null,100,{q:-4},"It sounds like an advert for a bank."]]},
  {id:"makeup",head:"makeup",g:["Horror","Fantasy","Sci-fi","Western","Medical"],t:"Five hours in the chair",x:"{l} gets a rash from the makeup on {t} and can't wear it.",c:[["Redesign the look",null,100,{cost:3,q:1},"The new face is scarier."],["Use computer effects instead","smarts",50,{cost:4,q:2},"Nobody can tell.",{cost:4,q:-5},"Everybody can tell."],["Ask them to push through","charm",40,{mor:-3},"They did, heroically.",{cost:6,mor:-12,rep:-3},"Their agent called the press."]]},
  {id:"conduct",head:"line",g:["any"],t:"A complaint on set",x:"A crew member on {t} reports that a senior producer has been bullying the juniors.",c:[["Bring in an outside investigator",null,100,{cost:2,mor:10,karma:6,rep:2},"The producer is gone, and people trust you."],["Handle it quietly yourself","charm",50,{mor:2},"The talk worked.",{mor:-16,rep:-8,buzz:-6,karma:-4},"It went public, with your name first."]]},
  {id:"investor",head:"line",g:["any"],t:"Money goes missing",x:"The accounts for {t} don't add up. Someone has been padding invoices.",c:[["Audit every line",null,100,{cost:-2,mor:-3},"You found the thief and got some back."],["Trust your line producer","smarts",55,{cost:0,mor:3},"It was a typing error.",{cost:7},"It was not a typing error."]]},
  {id:"kid",head:"casting",g:["Family","Drama","Horror","Fantasy"],t:"The child actor's hours",x:"The young actor in {t} has reached the legal limit for the day, and the big scene isn't done.",c:[["Send them home",null,100,{cost:3,mor:5,karma:3},"Finished tomorrow, legally."],["Get one more take","smarts",30,{q:3},"It was perfect, and nobody checked the clock.",{cost:5,rep:-7,karma:-8},"A fine, an inspector and a headline."]]},
  {id:"flu",head:"line",g:["any"],t:"Half the crew is sick",x:"A stomach bug is going through the set of {t}.",c:[["Shut down for a week",null,100,{cost:6,mor:6},"Everyone came back."],["Keep shooting with whoever stands","health",40,{q:1,mor:-4},"You got your days.",{cost:7,health:-10,mor:-10},"You caught it too."]]},
  {id:"scene",head:"editing",g:["any"],t:"The middle drags",x:"Your editor has cut what's been shot of {t} together. The middle half hour is very long.",c:[["Write new scenes now","smarts",60,{q:6,cost:3},"The middle moves.",{q:-2,cost:3},"Now it's long and confusing."],["Cut it later",null,100,{q:-2},"It's a problem for another day."]]}],
 // Things that happen to the company itself.
 co:[
  {id:"lawsuit",need:p=>p.library.length,t:"You stole my story",x:"A writer says {film} was copied from a script they sent you years ago.",c:[["Settle quietly",null,100,{pay:4e5},"It cost money and ended there."],["Fight it in court","smarts",55,{rep:2},"The judge threw it out.",{pay:15e5,rep:-5},"The jury believed them."]]},
  {id:"strike",need:()=>true,t:"The writers walk out",x:"The writers' union has gone on strike across the industry. Your development has stopped.",c:[["Back the writers in public",null,100,{rep:3,karma:5,stall:1},"Writers will remember who stood with them."],["Wait quietly",null,100,{stall:1},"The strike ran for months."],["Hire non-union writers","smarts",25,{},"Nobody found out.",{rep:-12,karma:-8},"Everybody found out."]]},
  {id:"audit",need:p=>p.released,t:"The tax office writes",x:"The authorities want to check every rebate {co} has claimed.",c:[["Hire a good accountant",null,100,{pay:12e4},"Everything was in order."],["Answer it yourself","smarts",60,{},"You found every receipt.",{pay:6e5,rep:-3},"You didn't find every receipt."]]},
  {id:"poach",need:p=>Object.keys(p.heads).length,t:"A rival wants your {who}",x:"A big studio has offered your {who}, {hname}, a lot more money.",c:[["Match the offer",null,100,{raise:1},"{hname} is staying, for a bigger fee."],["Ask them to stay","charm",45,{},"{hname} stayed for the same money.",{lose:1},"{hname} cleared their desk on Friday."],["Wish them well",null,100,{lose:1},"The goodbye party was lovely."]]},
  {id:"exec",need:p=>p.rep>=30,t:"Lunch with a streaming boss",x:"The head of a streaming service wants to talk about {co}.",c:[["Pitch them your slate","charm",55,{money:8e5,rep:3},"They paid a development fee to see your next scripts first.",{rep:-1},"They ordered dessert and left."],["Just enjoy lunch",null,100,{rep:1},"Relationships matter."]]}]
};
const pcoGenres=()=>Object.keys(PCO.want);
const PCO_HOME=()=>C().country==="United States"?C().city:"your country";

// ---- You and your company ----
/** How well known you are in film, from acting, directing or writing. */
function pcoName(){const c=C(),d=c.dir,a=c.actor,spoke=a?speakingCredits(a):0;
 return clamp(Math.round(Math.max(d?.credits?.length?d.rep:0,spoke?(a.renown||0)+Math.min(12,spoke*4):0,d?.sold?.length||d?.credits?.some(x=>x.story)?18+(d.sold?.length||0)*3:0,c.pco?.rep||0)))}
const pcoStand=(p=C().pco)=>clamp(Math.round(Math.max(p.rep,pcoName()*.7)));
const pcoStop=()=>{const c=C();return c.age<18?"You need to be 18 to run a company.":c.prison?"You can't run a company from prison.":c.fugitive?"You can't run a company while you're on the run.":null};
const pcoCost=()=>px(25000);
const pcoLevel=(p=C().pco)=>p.released>=5&&p.rep>=60?2:p.released>=2&&p.rep>=35?1:0;
const PCO_RANK=["Indie company","Production company","Major production company"];
const pcoMax=p=>[2,3,5][pcoLevel(p)];
const pcoOverhead=p=>px([6e4,35e4,12e5][pcoLevel(p)]);
/** What your department heads are paid for one film: a share of its budget, out of that budget. */
const pcoHeadFee=(h,budget)=>Math.round(Math.max(px(h.min),budget*h.rate));
const pcoCrew=(p,budget)=>Object.values(p.heads).reduce((n,h)=>n+pcoHeadFee(h,budget),0);
const pcoPct=r=>+(r*100).toFixed(2)+"% of each budget";
const pcoActive=p=>p.projects.length;
const pcoProj=id=>C().pco?.projects.find(x=>x.id===+id);
/** What the company is worth: its cash, what its films should still earn and half of what's sunk into unfinished ones, less loans. */
function pcoWorth(p=C().pco){if(!p)return 0;return Math.round(p.cash+p.library.reduce((n,f)=>n+pcoLeft(f)*.7,0)+p.projects.reduce((n,j)=>n+(j.stage==="dev"?0:(j.mine||0)*.5-(j.fin?.loan||0)),0))}
function pcoNew(name){const c=C();c.pco={name,rep:Math.min(40,pcoName()),cash:0,projects:[],library:[],heads:{},age:c.age,sid:0,released:0,hits:0,flops:0,wins:0,paid:0,heat:{},last:[]};pcoHeat(c.pco);return c.pco}
function pcoHeat(p){for(const g of pcoGenres())p.heat[g]=p.heat[g]==null?ri(30,85):Math.max(12,Math.min(95,Math.round(p.heat[g]+(52-p.heat[g])*.2)+ri(-15,15)))}
function pcoRep(p,n){if(n>0)n=Math.max(1,Math.round(n*(1-p.rep/130)));p.rep=clamp(p.rep+Math.round(n))}
const pcoSkill=(p,k)=>p.heads[k]?.skill??40;

// ---- Scripts, books and writers ----
const pcoBudgetOf=size=>px(Math.round(ri(PCO.need[size][0]/1e4,PCO.need[size][1]/1e4))*1e4);
function pcoStory(genre,used){const L=DIR.film[genre].filter(x=>!used.has(x[0]));if(L.length&&ch(.75))return pick(L);const W=DIR.word[genre];let t;for(let i=0;i<20;i++){t="The "+pick(W[0])+" "+pick(W[1]);if(!used.has(t))break}return[t,pick(DIR.hero.filter(h=>h[2].includes(genre)).concat([DIR.hero[0]]))[1]+" "+pick(DIR.plot[genre])]}
const pcoUsed=p=>new Set([...p.library,...p.projects].map(x=>x.title));
const pcoScriptPrice=(size,q)=>px(Math.round([2e4,2e5,11e5,26e5][size]*(.25+Math.pow(q/65,3))/1000)*1000);
/** A new batch of scripts and book rights every year. Good writing and a big name mean better offers. */
function pcoMarket(){const c=C(),p=c.pco;if(p.market?.age===c.age)return p.market;const used=pcoUsed(p),st=pcoStand(p),scripts=[],books=[];
 [0,0,1,1,2,3].forEach((size,i)=>{let g=pick(pcoGenres());if(size===0&&ch(.4))g=pick(["Horror","Comedy","Drama","Thriller","Romance"]);const[title,line]=pcoStory(g,used);used.add(title);const q=Math.max(25,Math.min(95,ri(30,80)+Math.round(st/8)+(ch(.08)?12:0))),est=clamp(q+Math.round(ri(-100,100)*(110-c.st.smarts)/600));
  scripts.push({k:"s"+i,title,line,genre:g,size,q,est,need:pcoBudgetOf(size),price:pcoScriptPrice(size,q),hot:q>=70&&ch(.6)})});
 for(let i=0;i<3;i++){const g=pick(pcoGenres()),B=pick(PCO.book),size=pick([1,1,2,2,3]),[title,line]=pcoStory(g,used);used.add(title);const brand=ri(B[1],B[2]),cost=px(Math.round([0,6e4,3e5,14e5][size]*(brand/18)/1000)*1000*1);
  books.push({k:"b"+i,title,line,genre:g,size,brand,type:B[0],need:pcoBudgetOf(size),option:Math.round(cost*.15),price:cost})}
 return p.market={age:c.age,scripts,books}}
function pcoAdd(p,o){const j=Object.assign({id:++p.sid,stage:"dev",made:C().age,dir:null,cast:(o.size?["Lead","Co-lead","Supporting"]:["Lead","Supporting"]).map(role=>({role,a:null})),pool:{},loc:0,budget:0,alloc:null,fin:{inv:0,loan:0,pre:0},q:0,buzz:0,mor:60,sunk:0,drafts:0,brand:0},o);p.projects.push(j);return j}
const pcoWriterFee=(t,size)=>px(Math.round(PCO.writer[t][1]*[.35,1,2,3][size]));
function pcoDraft(p,t){const W=PCO.writer[t],c=C();return Math.max(20,Math.min(96,ri(W[2],W[3])+Math.round((pcoSkill(p,"writing")-40)/6)+Math.round((c.st.smarts-50)/12)))}

// ---- Directors and cast ----
function pcoDirPool(p,j){if(j.pool.dir)return j.pool.dir;const L=[],size=j.size,rate=[.02,.035,.05,.08];
 const T=[["First-time director",30,72,2,.5],["Festival favorite",55,84,22,1],["Reliable veteran",58,76,35,1.2],["Acclaimed director",72,90,60,2],["Superstar director",80,97,90,3.2]];
 T.forEach(([kind,lo,hi,fame,m],i)=>{if(i===4&&size<1)return;const g=ch(.5)?"male":"female",gift=i===0&&ch(.18);L.push({n:fname(g)+" "+lname(),kind,skill:gift?ri(76,94):ri(lo,hi),look:clamp(Math.round((lo+hi)/2)+ri(-6,6)),fame:clamp(fame+ri(-2,8)),style:ri(0,PCO.style.length-1),fee:Math.round(Math.max(px([8e3,6e4,25e4,8e5][size]),j.need*rate[size])*m/1000)*1000})});
 return j.pool.dir=L}
/** Would this director say yes? Names want a company with a name and a good script. */
const pcoDirOdds=(p,j,x)=>Math.max(4,Math.min(97,Math.round(84+Math.min(14,(pcoStand(p)-x.fame)*.7)+(j.script-55)*.4+(C().st.charm-50)*.2)));
const pcoFameRange=[[0,16],[4,50],[18,82],[40,99]];
const pcoAsk_=(f,size,role)=>size===0?Math.round(px(2000+f*f*60)*(role==="Lead"?1:.6)):dirPrice(f,size,role);
function pcoCastPool(p,j,slot){if(j.pool[slot])return j.pool[slot];const L=[],role=j.cast[slot].role,R=pcoFameRange[j.size],taken=new Set(j.cast.map(x=>x.a?.n));
 for(let i=0;i<5;i++){const g=ch(.5)?"male":"female",f=i===4?ri(0,8):ri(R[0],R[1]),skill=clamp(Math.round(32+f*.33)+ri(-14,28)),n=fname(g)+" "+lname();if(taken.has(n)){i--;continue}taken.add(n);L.push({n,g,age:ri(19,66),skill,fame:f,quirk:pick(DIR.quirk)[0],ask:pcoAsk_(f,j.size,role)})}
 for(const q of alive().filter(q=>q.actorContact&&q.occ==="Actor"&&q.close>=45&&q.age>=18&&(q.kept||q.actorRelation||q.rel!=="cast")&&!taken.has(q.first+" "+q.last)).sort((x,y)=>y.close-x.close).slice(slot,slot+1)){if(q.actSkill==null)q.actSkill=clamp(30+Math.round((q.actorFame||20)*.4)+ri(0,25));const f=q.actorFame||10;
  L.push({n:q.first+" "+q.last,g:q.g,age:q.age,skill:q.actSkill,fame:f,quirk:"kind",ask:Math.round(pcoAsk_(f,j.size,role)*(1-Math.max(0,q.close-40)/150)),pid:q.id})}
 return j.pool[slot]=L}
function pcoYes(p,j,x,k){const q=x.pid&&person(x.pid);return Math.max(3,Math.min(97,Math.round(80+Math.min(18,(pcoStand(p)-x.fame)*.6)+(j.script-55)*.35+((j.dir?.fame||0)-x.fame)*.1+(pcoSkill(p,"casting")-40)/4+(C().st.charm-50)*.2+(q?(q.close-50)*.4:0)+[-28,0,16][k])))}
const pcoOffer=(x,k)=>Math.round(x.ask*[.8,1,1.25][k]);
const pcoCanStar=()=>{const a=C().actor;return!!a&&speakingCredits(a)>0&&!childActorActive()};
const pcoCanDirect=()=>{const d=C().dir;return!!d&&(d.credits.length>0||d.skill>=15)};

// ---- Budget ----
const pcoATL=j=>(j.dir?.fee||0)+j.cast.reduce((n,m)=>n+(m.a?.pay||0),0);
const pcoCrewFor=j=>j.stage==="dev"?pcoCrew(C().pco,j.budget):j.crew||0;
/** Insurance and the completion bond: no bank or distributor touches a film without them. */
const pcoBond=j=>Math.round(j.budget*.04);
const pcoLeft_=j=>Math.max(0,j.budget-pcoATL(j)-pcoCrewFor(j)-pcoBond(j));
const pcoSpent=j=>j.alloc?j.alloc.reduce((n,x)=>n+x,0):0;
/** What one budget line should cost for this genre, if the whole film gets its recommended budget. */
const pcoLineNeed=(j,i)=>j.need*.62*PCO.want[j.genre][i]/100;
const pcoMoneyRate=(j,i,m)=>clamp(Math.round(100*(1-Math.exp(-1.7*m/Math.max(1,pcoLineNeed(j,i))))));
/** A department's work: 55% the money behind it, 45% the person running it. */
function pcoDeptRate(p,j,i,m=j.alloc?.[i]||0){const keys=PCO.group[i][1],head=keys.reduce((n,k)=>n+pcoSkill(p,k),0)/keys.length;return clamp(Math.round(pcoMoneyRate(j,i,m)*.55+head*.45))}
const pcoCraft=(p,j)=>Math.round(PCO.want[j.genre].reduce((n,w,i)=>n+w*pcoDeptRate(p,j,i),0)/100);
const pcoCares=(j,i)=>{const w=PCO.want[j.genre][i];return w>=30?"Matters a lot":w>=18?"Matters":w>=10?"Matters a little":"Barely matters"};
/** What the company has to put up itself once investors, the bank and any pre-sale have paid their part. */
function pcoOwnPart(j){return Math.max(0,j.budget-Math.round(j.budget*j.fin.inv)-j.fin.loan-j.fin.pre)}
const pcoInvMax=p=>pcoStand(p)>=45?.8:pcoStand(p)>=20?.65:.5;
const pcoPreSale=(p,j)=>{const star=pcoStarPower(j);return Math.round(j.budget*Math.max(.15,Math.min(.6,.18+star/220+pcoStand(p)/400+j.brand/200)))};
const pcoLoanMax=j=>Math.round(j.budget*.4);
const pcoReady=(p,j)=>!j.script?"Hire a writer to turn it into a script":!j.dir?"Hire a director":j.cast.some(m=>!m.a)?"Fill every part":!j.budget?"Set the budget":pcoSpent(j)>pcoLeft_(j)||!j.alloc?"Split the budget between departments":"";

// ---- Making it ----
function pcoCastScore(j){const L=j.cast.filter(m=>m.a);if(!L.length)return 0;const r=L.slice(1);return Math.round(r.length?L[0].a.perf*.55+r.reduce((n,m)=>n+m.a.perf,0)/r.length*.45:L[0].a.perf)}
function pcoStarPower(j){const L=j.cast.filter(m=>m.a),f=m=>m.a.fame;if(!L.length)return 0;const r=L.slice(1);return Math.round((r.length?f(L[0])*.65+r.reduce((n,m)=>n+f(m),0)/r.length*.35:f(L[0]))*.85+(j.dir?.fame||0)*.15)}
function pcoQuality(p,j){const dirScore=j.dir.self?dirYou(dirD(),j.genre):j.dir.skill;
 const raw=.27*j.script+.22*dirScore+.2*pcoCastScore(j)+.31*pcoCraft(p,j)+j.q+(j.mor-50)/10+(pcoSkill(p,"writing")-40)/14+(pcoSkill(p,"line")-40)/30;
 // Great gets harder to reach, and no plan survives the shoot exactly.
 return clamp(Math.round((raw>70?70+(raw-70)*.55:raw)+ri(-11,11)))}
function pcoGreenlight(p,j){j.crew=pcoCrew(p,j.budget);const own=pcoOwnPart(j),rebate=Math.round(j.budget*PCO.loc[j.loc][1]);p.cash-=own;p.cash+=0;j.stage="shoot";j.mine=own;j.rebate=rebate;j.years=j.size===3?2:1;
 const st=j.dir.style;j.mor=clamp(60+PCO.loc[j.loc][3]+(st===4?-14:st===5?10:0)+Math.round((C().karma-50)/6));j.q+=PCO.loc[j.loc][2]+(st===1?4:st===3?2:0)+(st===2?1:0);
 if(st===2)for(const m of j.cast)m.a.perf=clamp(m.a.perf+6);if(st===1)j.sunk+=Math.round(j.budget*.05);if(j.loc===4)j.sunk+=Math.round(j.budget*.08);if(st===1||j.loc===4)p.cash-=Math.round(j.budget*((st===1?.05:0)+(j.loc===4?.08:0)))}
/** Extra costs during the shoot. A good line producer trims them, and the completion bond pays anything over 12% of the budget. */
function pcoOver(p,j,pct){if(pct<0){const back=Math.round(j.budget*-pct/100);p.cash+=back;j.sunk-=back;return -back}
 const raw=j.budget*pct/100*(1-(pcoSkill(p,"line")-40)/160)*(j.dir.style===0?.75:1),cap=j.budget*.12,had=j.overrun||0,n=Math.round(Math.max(0,Math.min(raw,cap-had)));j.overrun=had+raw;p.cash-=n;j.sunk+=n;return n}
const pcoFill=(s,j)=>s.replaceAll("{t}",j.title).replaceAll("{l}",j.cast[0]?.a?.self?"your co-star":j.cast[0]?.a?.n||"your lead");
const pcoEvOdds=(p,e,x)=>x[2]>=100?100:Math.max(5,Math.min(95,Math.round(x[2]+(x[1]?(castStat(x[1])-50)/3:0)+(pcoSkill(p,e.head)-40)*.35)));
function pcoSetEvent(p,j){const fits=e=>!(j.seen||[]).includes(e.id)&&!p.last.includes(e.id)&&(e.g.includes("any")||e.g.includes(j.genre));let L=PCO.ev.filter(fits);if(!L.length){p.last=[];L=PCO.ev.filter(fits)}const e=pick(L);if(!e)return;(j.seen||(j.seen=[])).push(e.id);p.last=p.last.concat(e.id).slice(-8);
 queueP({kind:"pcop",ctx:{id:"set",ev:e.id,j:j.id},cat:"On set",title:e.t,tone:"friend",text:pcoFill(e.x,j),rows:e.c.map(x=>{const n=pcoEvOdds(p,e,x),fx=pcoFxText(j,x[3]),bad=x[5]&&pcoFxText(j,x[5]);return[x[0],n>=100?cap(fx||"no cost"):n+"%: "+(fx||"no cost")+"; if not, "+(bad||"nothing")]}),choices:opts(...e.c.map(x=>x[0]))})}
const pcoFxText=(j,o)=>Object.entries(o).filter(x=>x[1]).map(([k,n])=>k==="cost"?(n<0?"saves ":"costs ")+money(Math.round(j.budget*Math.abs(n)/100)):(DIR_FX[k]||k)+" "+(n<0?"−":"+")+Math.abs(n)).join(", ");
function pcoScreening(p,j){j.res=j.res??pcoQuality(p,j);j.test=clamp(j.res+Math.round(ri(-100,100)*(115-C().st.smarts)/900));j.stage="cut";const reshoot=Math.round(j.budget*.08);
 queueP({kind:"pcop",ctx:{id:"screen",j:j.id},cat:"Test screening",title:"The first audience",tone:"friend",text:j.title+" has been shown to a room of strangers. "+(j.test>=75?"They didn't want it to end.":j.test>=60?"Most of them liked it. The cards mention a slow stretch.":j.test>=45?"The room was polite. The cards are not.":"People left for the bathroom and didn't come back."),rows:[["Lock it","No cost"],["Reshoot","Costs "+money(reshoot)+" · usually better"],["Cut it faster","Buzz +5 · quality −3"]],meters:[["Audience score",j.test]],choices:opts("Lock the picture","Order reshoots","Cut it faster")})}

// ---- Release ----
const pcoPA=(p,j,level)=>Math.round(Math.max(px([6e4,15e5,1e7,45e6][j.size]),j.need*.5)*[.4,1,1.8][level]);
const pcoMarketing=(p,j,spend)=>clamp(Math.round(100*(1-Math.exp(-1.7*spend/Math.max(1,pcoPA(p,j,1))))+(pcoSkill(p,"marketing")-40)/5));
/** The film meets the public. route: 0 sell to a streamer, 1 a distributor, 2 release it yourself. */
function pcoPublic(p,j,win,level,route){const q=j.res,W=PCO.win[win],fit=W[1].includes(j.genre)?W[2]:W[3],spend=pcoPA(p,j,level),mk=pcoMarketing(p,j,spend),
 lucky=ch(.06),flopped=ch(Math.max(.08,.24+(q<45?.2:q>=75?-.1:q>=62?-.06:0)+(j.size===3?.03:0)));
 let pop=Math.round(.52*q+.17*pcoStarPower(j)+.16*mk+.15*p.heat[j.genre]+j.buzz+j.brand*.4+fit+ri(-16,14));if(pop>74)pop=Math.round(74+(pop-74)*.6);if(flopped&&!lucky)pop-=ri(12,26);else if(lucky)pop+=ri(8,18);pop=clamp(pop);
 const small=[1.6,1.2,.98,.9][j.size],spentOn=Math.min(j.budget,j.need*1.5);let mult=1;
 if(!flopped&&j.size<=1&&q>=68&&pop>=60&&ch(q>=78?.24:.13))mult=ri(28,90)/10;else if(!flopped&&pop>=72&&q>=70&&ch(.12))mult=ri(14,22)/10;
 const box=Math.round(spentOn*Math.max(.05,(pop-36)/17+ri(-25,25)/100)*small*(.55+.45*Math.min(85,mk)/70)*mult);
 return{pop,box,mult,mk,spend,flopped:flopped&&!lucky,why:flopped&&!lucky?pick(DIR_FLOP):mult>=2.5?"It became a phenomenon. People went back to see it again and again.":lucky?"Word of mouth turned it into a surprise hit.":""}}
/** What a film should still earn from streaming, television and home viewing. */
const PCO_TAIL=[.42,.2,.12,.09,.07,.06,.04];
const pcoLeft=f=>Math.round((f.tail||0)*PCO_TAIL.slice(f.yr||0).reduce((n,x)=>n+x,0)*(f.keep??1));
const pcoSaleOffer=(p,j)=>Math.round(j.budget*Math.max(.35,Math.min(1.55,.45+(j.res-40)/45+(pcoStarPower(j)-30)/200+j.buzz/100)));
const pcoAdvance=(p,j)=>Math.round(j.budget*Math.max(.08,Math.min(.55,(j.res-35)/110+pcoStarPower(j)/400)));
/** Every receipt is shared: investors take their percentage, then the bank is paid back, and the company keeps the rest. */
function pcoPay(p,j,gross){const inv=Math.round(gross*(j.fin.inv||0));let mine=gross-inv;const debt=j.debt??Math.round((j.fin.loan||0)*1.12),paid=Math.min(debt,mine);j.debt=debt-paid;mine-=paid;p.cash+=mine;return{inv,paid,mine}}
function pcoRelease(p,j,route,win=1,level=1){const c=C(),sale=route===0,offer=pcoSaleOffer(p,j),r=sale?{pop:clamp(Math.round(j.res*.7+pcoStarPower(j)*.2+j.buzz)),box:0,mult:1,mk:0,spend:0,flopped:false,why:""}:pcoPublic(p,j,win,level,route);
 const pre=!!j.fin.pre,rentals=Math.round(r.box*.5);let theater=0,pa=0,keep=1,tail=0;
 if(sale){theater=offer;keep=0}
 else if(pre){theater=r.pop>=72?Math.round(j.budget*.1):0;keep=.3}
 else if(route===1){theater=Math.max(pcoAdvance(p,j),Math.round(rentals*.7-r.spend));keep=.7}
 else{pa=r.spend;p.cash-=pa;theater=rentals}
 const rebate=j.rebate||0;p.cash+=rebate;const paid=pcoPay(p,j,theater);
 if(!sale)tail=Math.round(r.box*.42+j.budget*.1*r.pop/70);
 const debt=j.debt||0;p.cash-=debt;j.debt=0;
 const cost=(j.mine||0)+j.sunk+pa,later=Math.round(tail*keep*(1-(j.fin.inv||0))),back=paid.mine+rebate-debt+later,profit=back-cost,flop=profit<-.15*Math.max(cost,j.budget*.3),hit=profit>.2*Math.max(cost,j.budget*.3)&&r.pop>=50;
 const f={id:j.id,title:j.title,line:j.line,genre:j.genre,size:j.size,age:c.age,q:j.res,pop:r.pop,box:r.box,budget:j.budget,tail,keep:keep*(1-(j.fin.inv||0)),yr:0,earned:back-later,cost,profit,hit,flop,blow:r.mult>=2.5,sold:sale?offer:0,route,dir:j.dir.n,cast:j.cast.map(m=>m.a.n),self:j.dir.self?1:0};
 p.library.unshift(f);p.projects=p.projects.filter(x=>x!==j);p.released++;if(hit)p.hits++;if(flop)p.flops++;
 const was=p.rep;pcoRep(p,(j.res-52)/5+(f.blow?14:hit?7:flop?-7:1));
 for(const k in p.heads){const h=p.heads[k];h.films=(h.films||0)+1;h.skill=Math.min(97,h.skill+ri(1,3)+(hit?1:0))}
 for(const m of j.cast)if(m.a.id){const w=person(m.a.id);if(w?.alive){w.close=clamp(w.close+(hit?6:flop?-3:2));w.actorFame=clamp((w.actorFame||0)+(hit?ri(3,9):0))}}
 pcoCredit(p,j,f);add("mood",f.blow?12:hit?7:flop?-9:1);if(f.blow)add("stress",-5);
 if(!sale&&j.res>=74&&ch(Math.min(.8,(j.res-70)/20)))(p.noms||(p.noms=[])).push({t:f.title,q:j.res,age:c.age});
 const rows=sale?[["Sold to a streamer for",money(offer)],["Your share",money(paid.mine)]]:[["Ticket sales",money(r.box)],["Marketing",money(r.spend)+(pa?"":" (distributor's)")],[pre?"Pre-sale already paid":"To the company now",money(pre?j.fin.pre:paid.mine)],["Streaming, TV, home (7 yrs)","about "+money(later)]];
 if(rebate)rows.push(["Tax rebate",money(rebate)]);
 rows.push([profit>=0?"Expected profit":"Expected loss",money(Math.abs(profit)),profit>=0?"green":"coral"],["Company reputation",(p.rep-was<0?"−":"+")+Math.abs(p.rep-was)]);
 write(sale?p.name+" sold "+f.title+" to a streaming service for "+money(offer)+".":p.name+" released "+f.title+". It sold "+money(r.box)+" in tickets.");
 S.verdict={kicker:sale?"Sold":"Opening weekend",title:f.blow?"A phenomenon":hit?"A hit":flop?"A flop":sale?"A done deal":"It did all right",tone:flop?"no":"yes",icon:"film",art:null,rows,meters:[["Critics",j.res],["Audience",r.pop]]};
 return{f,body:(f.title+". "+r.why).trim(),verdict:S.verdict}}
/** A film you directed or starred in counts in that career too. */
function pcoCredit(p,j,f){const you=j.cast.find(m=>m.a?.self);
 if(j.dir.self){const d=dirD();d.credits.unshift({title:f.title,line:f.line,genre:f.genre,tv:false,tier:Math.max(1,f.size),age:f.age,q:f.q,pop:f.pop,box:f.box,budget:f.budget,take:f.profit,fee:0,share:0,sharePay:0,bonus:0,pay:0,flop:f.flop,hit:f.hit,over:0,studio:p.name,renewed:null,cast:j.cast.map(m=>({role:m.role,n:m.a.n,id:m.a.id||null,perf:m.a.perf})),prize:"",rates:[50,50,50,50,50],script:j.script});dirRep(d,(f.q-52)/6+(f.hit?3:f.flop?-3:0));learnTo(d,6)}
 if(you)dirActed({title:f.title,tv:false,genre:f.genre,budget:f.budget,studio:p.name,tier:Math.max(1,f.size),season:0,eps:0},{q:f.q,pop:f.pop,box:f.box,flop:f.flop},you.a)}

// ---- The year ----
function pcoYear(){const c=C(),p=c.pco;if(!p)return;const note=(h,t,tone="")=>tell("work",t,{k:p.name,ic:"film",h,p:62,tone});
 if(c.prison||c.fugitive){if(p.projects.some(j=>j.stage==="shoot")){p.projects=p.projects.filter(j=>j.stage!=="shoot");note("Filming stopped","With you gone, the backers shut down the shoot. The money spent is lost.","no");pcoRep(p,-10)}}
 pcoHeat(p);
 // Money from films already out, then the year's bills.
 let royalty=0;for(const f of p.library){if((f.yr||0)<PCO_TAIL.length){const n=Math.round((f.tail||0)*PCO_TAIL[f.yr||0]*(f.keep??1));if(f.yr>0||f.age<c.age){royalty+=n;f.earned+=n;f.yr=(f.yr||0)+1}}}
 const bills=pcoOverhead(p);p.cash+=royalty-bills;p.lastYear={royalty,bills};
 if(c.prison||c.fugitive)return;
 for(const j of p.projects)if(j.option&&j.stage==="dev"&&c.age-j.made>=2){note("An option ran out","Your option on "+j.title+" expired, and the rights went back to the owner.","no");j.dead=1}
 p.projects=p.projects.filter(j=>!j.dead);
 for(const j of p.projects)if(j.option&&j.stage==="dev"&&c.age-j.made===1)note("An option is running out","Your option on "+j.title+" ends next year. Film it or lose it.");
 let trouble=0;
 for(const j of p.projects.slice()){
  if(j.stage==="shoot"){if(trouble<2){pcoSetEvent(p,j);trouble++}
   j.years--;if(j.years<=0)pcoScreening(p,j);continue}
  if(j.stage==="cut"){pcoScreening(p,j);continue}
  if(j.stage==="ready"){j.waited=(j.waited||0)+1;pcoDatePrompt(p,j)}}
 for(const n of(p.noms||[]).splice(0))pcoAwardPrompt(p,n);
 if(!S.pending&&p.projects.length<3&&ch(.3)){const L=PCO.co.filter(e=>e.id!==p.lastCo&&e.need(p));if(L.length){const e=pick(L);p.lastCo=e.id;pcoCoEvent(p,e)}}
 if(p.cash<0)pcoRedPrompt(p)}
function pcoDatePrompt(p,j){queueP({kind:"pcop",ctx:{id:"date",j:j.id},cat:"Release",title:"The film is still on the shelf",tone:"friend",text:j.title+" has been finished for a while. Interest on it grows and the cast is asking when it comes out.",rows:[["Sell to a streamer",money(pcoSaleOffer(p,j))],["Distributor","Advance "+money(pcoAdvance(p,j))]],choices:opts("Sell it to a streamer","Give it to a distributor","Keep it on the shelf")})}
function pcoAwardPrompt(p,n){const big=px(3e6),small=px(4e5);queueP({kind:"pcop",ctx:{id:"award",t:n.t,q:n.q},cat:"Awards season",title:"Best Picture nomination",tone:"friend",text:n.t+" is up for Best Picture. Campaigns cost real money: screenings, adverts and a lot of dinners.",rows:[["Big campaign",money(big)],["Small campaign",money(small)],["No campaign","Free"]],meters:[["Film",n.q]],choices:opts(["Spend big",p.cash>=big],["Spend a little",p.cash>=small],"Let the film speak")})}
const pcoCoFill=(s,p,k)=>{const h=p.heads[k];return s.replaceAll("{co}",p.name).replaceAll("{film}",p.library[0]?.title||"your film").replaceAll("{who}",(PCO.head.find(x=>x[0]===k)?.[1]||"head").toLowerCase()).replaceAll("{hname}",h?.n||"them")};
function pcoCoEvent(p,e){const k=e.id==="poach"?pick(Object.keys(p.heads)):null,cost=o=>o.pay?" · costs "+money(px(o.pay)):o.raise?" · fee +30%":o.money?" · earns "+money(px(o.money)):"";
 queueP({kind:"pcop",ctx:{id:"co",ev:e.id,k},cat:p.name,title:pcoCoFill(e.t,p,k),tone:"friend",text:pcoCoFill(e.x,p,k),rows:e.c.map(x=>{const n=x[2]>=100?100:Math.max(5,Math.min(95,Math.round(x[2]+(castStat(x[1])-50)/3)));return[x[0],(n<100?n+"% chance":"Certain")+cost(x[3])+(x[5]?.pay?" · if it fails, "+money(px(x[5].pay)):"")]}),choices:opts(...e.c.map(x=>x[0]))})}
function pcoRedPrompt(p){const need=-p.cash,lib=p.library.reduce((n,f)=>n+pcoLeft(f),0),sale=Math.round(lib*.6);
 queueP({kind:"pcop",ctx:{id:"red"},cat:p.name,title:"The company is out of money",tone:"friend",text:p.name+" owes "+money(need)+". Payroll is on Friday.",rows:[["Your money",money(Math.max(0,C().money))],["Film library would fetch",money(sale)]],choices:opts(["Pay it yourself",C().money>=need],["Sell the film library",sale>=need],"Close the company")})}

// ---- Answers ----
function pcoResolve(q,i){const c=C(),p=c.pco,x=q.ctx;if(!p)return;const done=(title,body,tone,rows,meters)=>{write(body);S.verdict={kicker:"Production",title,tone:tone||"",rows,meters:meters||[["Company reputation",p.rep]],icon:"film",art:null}};
 const j=x.j!=null&&pcoProj(x.j);
 if(x.id==="set"){const e=PCO.ev.find(k=>k.id===x.ev),o=e?.c[i];if(!j||!o)return;const n=pcoEvOdds(p,e,o),ok=ch(n/100),fx=ok?o[3]:o[5],rows=[];
  for(const[k,v]of Object.entries(fx)){if(!v)continue;if(k==="q"){j.q+=v;if(j.res!=null)j.res=clamp(j.res+v)}else if(k==="buzz")j.buzz+=v;else if(k==="mor")j.mor=clamp(j.mor+v);else if(k==="rep")pcoRep(p,v);else if(k==="cost"){const m=pcoOver(p,j,v);if(m)rows.push(["Money",(m<0?"+":"−")+money(Math.abs(m))]);continue}else add(k,v);rows.push([cap(DIR_FX[k]||k),(v<0?"−":"+")+Math.abs(v)])}
  return done(ok&&n<100?"It worked":ok?"Back to work":"Trouble on set",pcoFill(ok?o[4]:o[6],j),ok?"yes":"no",rows,[["Crew morale",j.mor]])}
 if(x.id==="screen"){if(!j||j.stage!=="cut")return;let text="You locked the picture.";
  if(i===1){const n=pcoOver(p,j,8),ok=ch(.72);j.res=clamp(j.res+(ok?ri(4,10):-2));text=(ok?"The new scenes fixed the slow stretch.":"The new scenes don't match the old ones.")+" Reshoots cost "+money(n)+"."}
  else if(i===2){j.res=clamp(j.res-3);j.buzz+=5;text="It's twenty minutes shorter and much louder."}
  j.stage="ready";return done("Picture locked",text+" Choose how "+j.title+" meets the public from "+p.name+".",i===1?"yes":"",[["Next","Release plan"]],[["Quality",j.res]])}
 if(x.id==="date"){if(!j||j.stage!=="ready")return;if(i===2){j.buzz-=4;if(j.fin.loan){j.debt=Math.round((j.debt??j.fin.loan*1.12)*1.08)}return done("Still waiting",j.title+" stays on the shelf. Buzz fades.","no",[["Buzz","−4"]])}
  const r=pcoRelease(p,j,i,0,1);write(r.body);return}
 if(x.id==="award"){const cost=px([3e6,4e5,0][i]);p.cash-=cost;const odds=Math.max(6,Math.min(75,Math.round((x.q-70)*1.8+[26,14,6][i]))),win=ch(odds/100);if(win){p.wins++;pcoRep(p,12);add("mood",14);const f=p.library.find(k=>k.title===x.t);if(f){f.tail=Math.round(f.tail*1.25);f.won=1}}else{pcoRep(p,3);add("mood",-2)}
  return done(win?"Best Picture!":"Not this time",win?x.t+" won Best Picture. You walked up to collect it as its producer.":x.t+" lost Best Picture. The nomination still counts.",win?"yes":"no",cost?[["Campaign",money(cost)]]:undefined)}
 if(x.id==="co"){const e=PCO.co.find(k=>k.id===x.ev),o=e?.c[i];if(!o)return;const n=o[2]>=100?100:Math.max(5,Math.min(95,Math.round(o[2]+(castStat(o[1])-50)/3))),ok=ch(n/100),fx=ok?o[3]:o[5],rows=[],h=p.heads[x.k],text=pcoCoFill(ok?o[4]:o[6],p,x.k);
  if(fx.pay){p.cash-=px(fx.pay);rows.push(["Cost",money(px(fx.pay))])}if(fx.money){p.cash+=px(fx.money);rows.push(["Earned",money(px(fx.money))])}if(fx.rep){pcoRep(p,fx.rep);rows.push(["Reputation",(fx.rep<0?"−":"+")+Math.abs(fx.rep)])}if(fx.karma)add("karma",fx.karma);
  if(fx.raise&&h){h.rate=Math.round(h.rate*13e4)/1e5;h.min=Math.round(h.min*1.3);rows.push(["New fee",pcoPct(h.rate)])}if(fx.lose)delete p.heads[x.k];if(fx.stall){for(const k of p.projects)if(k.stage==="dev")k.made++;p.stall=c.age}
  return done(pcoCoFill(e.t,p,x.k),text,ok?"yes":"no",rows)}
 if(x.id==="red"){const need=-p.cash;if(need<=0)return;if(i===0&&c.money>=need){c.money-=need;p.cash=0;return done("You covered it","You paid "+money(need)+" of "+p.name+"'s bills from your own pocket.","")}
  if(i===1){const sale=Math.round(p.library.reduce((n,f)=>n+pcoLeft(f),0)*.6);if(sale>=need){p.cash+=sale;for(const f of p.library){f.tail=0;f.keep=0}return done("Library sold","The rights to your old films went for "+money(sale)+".","no")}}
  pcoClose();S.verdict={kicker:"Production",title:"The company closed",tone:"no",icon:"film",art:null};return}}
function pcoClose(){const c=C(),p=c.pco;if(!p)return 0;const lib=Math.round(p.library.reduce((n,f)=>n+pcoLeft(f),0)*.6),out=Math.max(0,p.cash+lib);c.money+=out;write(p.name+" closed after "+p.released+" release"+(p.released===1?"":"s")+"."+(out?" You walked away with "+money(out)+".":""));(c.pcoPast||(c.pcoPast=[])).push({name:p.name,released:p.released,hits:p.hits,wins:p.wins});c.pco=null;return out}
function pcoArrest(prison){const p=C().pco;if(!p)return;pcoRep(p,prison?-14:-5)}
function pcoFacts(){const c=C(),p=c.pco||c.pcoPast?.[c.pcoPast.length-1];if(!p)return[];return[["Company",p.name],["Films released",p.released],["Hits",p.hits],...(p.wins?[["Best Picture wins",p.wins]]:[])]}

// ---- Screens ----
const pcoAsk=(title,desc,rows,buttons,x)=>R("",false,null,{ask:Object.assign({a:"pco",title,cat:"Production",icon:"film",art:null,desc,rows,buttons},x||{})});
const pcoDone=(title,msg,tone="yes",x)=>R(msg,true,x&&(x.rows||x.meters)?{kicker:"Production",title,body:msg,tone,art:null,icon:"film",rows:x.rows,meters:x.meters}:null,{title,tone,...x});
const pcoNo=msg=>R(msg,false,{kicker:"Production",title:"Not right now",body:msg,tone:"no",art:null,icon:"film"});
const pcoRow=(x,title,sub,o={})=>li({a:"pco",x,title,sub,icon:"film",art:null,...o});
const pcoGo=(x,title,sub,o={})=>li({a:"go",x,nav:true,title,sub,icon:"film",art:null,...o});
const pcoStageName=(p,j)=>j.stage==="dev"?pcoReady(p,j)||"Ready to greenlight":j.stage==="shoot"?"Filming"+(j.years>1?" · two years":""):j.stage==="cut"?"Test screening":"Ready to release";
function pcoScreen(){const c=C(),stop=pcoStop(),p=c.pco;
 if(!p){const name=pcoName(),ok=name>=12;return{title:"Production Company",html:card(null,"Develop films, hire the crew, raise the money and get them seen.")+card("To start one",reqList([{ok:c.age>=18,t:"Age 18"},{ok,t:"A name in film from acting, directing or writing ("+name+" of 12)"},{ok:c.money>=pcoCost(),t:money(pcoCost())+" for an office and lawyers"}]))+pcoRow("start","Open a Company",stop||(ok?money(pcoCost()):"Make a name in film first"),{off:!!stop||!ok||c.money<pcoCost()})}}
 let h=card(p.name,il("Level",PCO_RANK[pcoLevel(p)])+statRow("Reputation",p.rep)+il("Company bank account",money(p.cash),p.cash<0?"var(--coral)":"var(--green)")+il("Yearly bills",money(pcoOverhead(p)))+il("Released",p.released+" · "+p.hits+" hit"+(p.hits===1?"":"s")+" · "+p.flops+" flop"+(p.flops===1?"":"s"))+(p.lastYear?.royalty?il("Old films paid last year",money(p.lastYear.royalty)):""));
 if(stop)return{title:"Production Company",html:h+card(null,esc(stop))};
 h+=sec("Projects ("+p.projects.length+" of "+pcoMax(p)+")")+p.projects.map(j=>pcoGo("pcoproj|"+j.id,j.title,j.genre+" · "+pcoStageName(p,j))).join("")
  +pcoGo("pcofind","Find a Project",p.projects.length>=pcoMax(p)?"Your slate is full":"Scripts, books and writers",{off:p.projects.length>=pcoMax(p)});
 h+=sec("The company")+pcoGo("pcodepts","Departments",Object.keys(p.heads).length+" of "+PCO.head.length+" heads hired")+pcoGo("pcolib","Film Library",p.library.length?p.library.length+" film"+(p.library.length===1?"":"s"):"Nothing released yet",{off:!p.library.length})
  +pcoRow("in","Put Money In",money(c.money)+" of your own",{off:c.money<px(1000)})+pcoRow("out","Pay Yourself",p.cash>0?"Take money out of the company":"The account is empty",{off:p.cash<=0})+pcoRow("close","Close the Company","Sell the library and take what's left");
 return{title:"Production Company",html:h}}
function pcoFindScreen(){const c=C(),p=c.pco;if(!p||pcoStop())return pcoScreen();const m=pcoMarket(),d=c.dir,mine=(d?.scripts||[]).filter(s=>!s.tv&&!s.deal);
 let h=card(null,il("Company bank account",money(p.cash)))+sec("Scripts for sale")+m.scripts.filter(s=>!s.gone).map(s=>pcoRow("script|"+s.k,s.title,s.genre+" · "+PCO.size[s.size]+" · "+money(s.price)+(s.hot?" · bidding war":""),{bar:s.est})).join("");
 h+=sec("Rights to adapt")+m.books.filter(s=>!s.gone).map(s=>pcoRow("book|"+s.k,s.title,s.type+" · "+s.genre+" · option "+money(s.option))).join("");
 h+=sec("Your own idea")+pcoRow("commission","Hire a Writer","Pick the genre, the size and who writes it");
 if(mine.length)h+=sec("Scripts you wrote")+mine.map(s=>pcoRow("mine|"+s.id,s.title,s.genre+" · "+PCO.size[s.tier]+" · free",{bar:s.q})).join("");
 return{title:"Find a Project",html:h}}
function pcoProjScreen(id){const p=C().pco,j=p&&pcoProj(id);if(!j||pcoStop())return pcoScreen();const dev=j.stage==="dev",x=j.id;
 let h=card(j.title,'<div class="muted">'+esc(j.line)+'</div>'+il("Genre",j.genre)+il("Scale",PCO.size[j.size])+il("Usual budget",money(j.need))+(j.script?statRow("Script",j.script):il("Script","Not written yet"))+(j.option?il("Option runs out","in "+Math.max(0,2-(C().age-j.made))+" yr"):""));
 if(dev){
  if(!j.script)h+=pcoRow("adapt|"+x,"Hire a Screenwriter","Turn the "+j.src.toLowerCase()+" into a script");
  else h+=pcoRow("rewrite|"+x,"Order a Rewrite",j.drafts>=3?"It's as good as it will get":"Draft "+(j.drafts+1)+" so far",{off:j.drafts>=3});
  h+=sec("People")+pcoRow("director|"+x,j.dir?j.dir.n:"Hire a Director",j.dir?"Director · "+money(j.dir.fee):"Nobody yet",{off:!j.script,bar:j.dir?(j.dir.self?dirYou(dirD(),j.genre):j.dir.look):null});
  h+=j.cast.map((m,i)=>pcoRow((m.a?"fire|":"cast|")+x+"|"+i,m.a?m.a.n:"Cast the "+m.role.toLowerCase(),m.a?m.role+" · "+money(m.a.pay):"Nobody yet",{off:!j.dir,bar:m.a?m.a.perf:null})).join("");
  h+=sec("Production")+pcoRow("loc|"+x,"Where to Shoot",PCO.loc[j.loc][0]+(PCO.loc[j.loc][1]?" · "+Math.round(PCO.loc[j.loc][1]*100)+"% back":""))
   +pcoRow("budget|"+x,"Production Budget",j.budget?money(j.budget):"Not set",{off:!j.dir||j.cast.some(m=>!m.a)})
   +pcoRow("split|"+x,"Department Budgets",j.alloc?"Craft rating "+pcoCraft(p,j)+"/100":"Not split yet",{off:!j.budget,bar:j.alloc?pcoCraft(p,j):null})
   +pcoRow("money|"+x,"Financing",j.budget?"You pay "+money(pcoOwnPart(j)):"Set the budget first",{off:!j.budget});
  const why=pcoReady(p,j);h+=sec("Start")+pcoRow("green|"+x,"Greenlight",why||"Spend "+money(pcoOwnPart(j))+" and start filming",{off:!!why})+pcoRow("drop|"+x,"Drop the Project","What you've spent is gone");
 }else{h+=card("The film",il("Director",j.dir.n)+il("Starring",j.cast.map(m=>m.a.n).slice(0,2).join(", "))+il("Budget",money(j.budget))+il("Your money in it",money(j.mine+j.sunk))+(j.stage==="shoot"?statRow("Crew morale",j.mor):statRow("Quality",j.res)));
  if(j.stage==="ready")h+=pcoRow("release|"+x,"Release Plan","Sell it, or put it in theaters");
  else h+=card(null,j.stage==="shoot"?"The cameras are rolling. Age up to see how it goes.":"The audience cards are on your desk. Age up to answer.")}
 return{title:j.title,html:h}}
function pcoDeptsScreen(){const p=C().pco;if(!p||pcoStop())return pcoScreen();
 return{title:"Departments",html:card(null,'<div class="muted">Heads are paid for each film out of its budget. An empty chair is filled by freelancers, who rate 40 of 100. Your heads get better with every film.</div>')+pcoRow("crew","Staff Every Empty Chair","Hire a whole crew at one level")
  +PCO.head.map(([k,name,what])=>{const h=p.heads[k];return pcoRow("head|"+k,name,h?h.n+" · "+pcoPct(h.rate):what,{bar:h?h.skill:null})}).join("")}}
function pcoLibScreen(){const p=C().pco;if(!p)return pcoScreen();
 return{title:"Film Library",html:p.library.map((f,i)=>pcoRow("film|"+i,f.title,"Age "+f.age+" · "+f.genre+" · "+(f.blow?"phenomenon":f.hit?"hit":f.flop?"flop":"broke even")+(f.won?" · Best Picture":""),{bar:f.pop})).join("")||card(null,"Nothing released yet.")}}

// ---- Taps ----
function pcoAction(cmd,v){v=v||{};return act(0,()=>{
 const c=C(),[op,a1,a2,a3]=String(cmd).split("|"),stop=pcoStop();if(stop)return pcoNo(stop);let p=c.pco;const N=(k,lo,hi,d=lo)=>Math.max(lo,Math.min(hi,Math.round(+(v[k]??d))||0));
 if(op==="start"||op==="startDo"){if(p)return pcoNo("You already have a company.");if(pcoName()<12)return pcoNo("Nobody in film knows you yet. Act, direct or sell a script first.");if(c.money<pcoCost())return pcoNo("You need "+money(pcoCost())+".");
  if(op==="start")return pcoAsk("Open a Company","An office, a lawyer and your name on the door.",[["Costs",money(pcoCost())],["Yearly bills",money(px(6e4))],["Your name in film",pcoName()+"/100"]],[["Open it","startDo"],["Never mind","cancel"]],{form:[{type:"text",id:"pn",label:"Company name",val:c.last+" Pictures",max:28}]});
  c.money-=pcoCost();const name=String(v.pn||"").trim().slice(0,28)||c.last+" Pictures";p=pcoNew(name);write("You opened "+name+".");return pcoDone("Open for business",name+" is yours. Put money in, then find your first project.","yes",{started:1})}
 if(!p)return pcoNo("You don't have a company.");
 if(op==="in"||op==="inDo"){const hi=Math.floor(c.money);if(hi<px(1000))return pcoNo("You have nothing to put in.");
  if(op==="in")return pcoAsk("Put Money In","Move your own money into "+p.name+".",[["Your money",money(c.money)],["In the company",money(p.cash)]],[["Move it","inDo"],["Never mind","cancel"]],{form:[{type:"range",id:"pf1",label:"Amount",min:px(1000),max:hi,step:1,log:1,val:Math.max(px(1000),Math.round(hi/2))}]});
  const n=N("pf1",0,hi);c.money-=n;p.cash+=n;p.put=(p.put||0)+n;return pcoDone("Invested",p.name+" now has "+money(p.cash)+".")}
 if(op==="out"||op==="outDo"){const hi=Math.floor(p.cash);if(hi<=0)return pcoNo("The account is empty.");
  if(op==="out")return pcoAsk("Pay Yourself","Take money out of "+p.name+" as its owner.",[["In the company",money(p.cash)],["Yearly bills",money(pcoOverhead(p))]],[["Take it","outDo"],["Never mind","cancel"]],{form:[{type:"range",id:"pf1",label:"Amount",min:1,max:hi,step:1,log:1,val:Math.max(1,Math.round(hi/4))}]});
  const n=N("pf1",0,hi);p.cash-=n;c.money+=n;p.paid+=n;const back=Math.min(n,p.put||0);p.put=(p.put||0)-back;c.pcoPay=(c.pcoPay||0)+n-back;return pcoDone("Paid","You took "+money(n)+" out of "+p.name+".")}
 if(op==="close"||op==="closeDo"){if(p.projects.some(j=>j.stage!=="dev"))return pcoNo("Release your unfinished films first.");if(op==="close")return pcoAsk("Close the Company","Sell the film library and shut the doors. You can't undo this.",[["You'd walk away with",money(Math.max(0,p.cash+Math.round(p.library.reduce((n,f)=>n+pcoLeft(f),0)*.6)))]],[["Close it","closeDo"],["Never mind","cancel"]]);
  const out=pcoClose();return pcoDone("Closed","You walked away with "+money(out)+".","",{closed:1})}
 // ---- Finding a project ----
 const full=p.projects.length>=pcoMax(p);
 if(["script","scriptDo","book","bookDo","commission","commissionDo","mine","mineDo"].includes(op)){if(full)return pcoNo("Your slate is full. Finish or drop a project first.");const m=pcoMarket();
  if(op==="script"||op==="scriptDo"){const s=m.scripts.find(x=>x.k===a1);if(!s||s.gone)return pcoNo("That script is gone.");
   if(op==="script")return pcoAsk(s.title,s.line+(s.hot?" Other companies want it too.":""),[["Genre",s.genre],["Scale",PCO.size[s.size]],["Usual budget",money(s.need)],["Price",money(s.price)]],[[s.hot?"Offer the asking price · "+Math.max(20,Math.min(80,30+pcoStand(p)))+"%":"Buy it","scriptDo|"+s.k+"|0"],...(s.hot?[["Outbid them · "+money(Math.round(s.price*1.6)),"scriptDo|"+s.k+"|1"]]:[]),["Never mind","cancel"]],{cat:"For sale",meters:[["Script, as you read it",s.est]]});
   const price=a2==="1"?Math.round(s.price*1.6):s.price;if(p.cash<price)return pcoNo("The company needs "+money(price)+". Put money in first.");
   if(s.hot&&a2!=="1"&&!ch(Math.max(20,Math.min(80,30+pcoStand(p)))/100)){s.gone=1;return pcoDone("Outbid","A bigger company paid more for "+s.title+".","no")}
   p.cash-=price;s.gone=1;const j=pcoAdd(p,{title:s.title,line:s.line,genre:s.genre,size:s.size,need:s.need,script:s.q,src:"script",sunk:price});return pcoDone("It's yours","You bought "+s.title+" for "+money(price)+".","yes",{proj:j.id})}
  if(op==="book"||op==="bookDo"){const s=m.books.find(x=>x.k===a1);if(!s||s.gone)return pcoNo("Those rights are gone.");
   if(op==="book")return pcoAsk(s.title,s.type+". "+s.line+" Fans already know it.",[["Genre",s.genre],["Usual budget",money(s.need)],["Option now (2 years)",money(s.option)],["Full rights when you film",money(s.price)]],[["Option it","bookDo|"+s.k],["Never mind","cancel"]],{cat:"Rights",meters:[["Built-in fans",Math.round(s.brand*3)]]});
   if(p.cash<s.option)return pcoNo("The company needs "+money(s.option)+".");p.cash-=s.option;s.gone=1;const j=pcoAdd(p,{title:s.title,line:s.line,genre:s.genre,size:s.size,need:s.need,script:0,src:s.type,brand:s.brand,option:1,rights:s.price,sunk:s.option});return pcoDone("Optioned","You have two years to get "+s.title+" filmed. Hire a screenwriter.","yes",{proj:j.id})}
  if(op==="mine"||op==="mineDo"){const d=c.dir,s=d?.scripts?.find(x=>x.id===+a1&&!x.tv);if(!s)return pcoNo("That script is gone.");
   if(op==="mine")return pcoAsk(s.title,s.line+" You wrote it, so it costs the company nothing.",[["Genre",s.genre],["Scale",PCO.size[s.tier]]],[["Put it on the slate","mineDo|"+s.id],["Never mind","cancel"]],{cat:"Your script",meters:[["Script",s.q]]});
   d.scripts=d.scripts.filter(x=>x!==s);const j=pcoAdd(p,{title:s.title,line:s.line,genre:s.genre,size:s.tier,need:pcoBudgetOf(s.tier),script:s.q,src:"your script"});return pcoDone("On the slate",s.title+" is now a "+p.name+" project.","yes",{proj:j.id})}
  if(op==="commission")return pcoAsk("Hire a Writer","Order a new script. A better writer costs more and usually delivers more.",[["Bigger films","Cost more to write"]],[...PCO.writer.map((w,t)=>[w[0],"commissionDo|"+t]),["Never mind","cancel"]],{cat:"Development",form:[{type:"select",id:"w0",label:"Genre",opts:pcoGenres().map((g,i)=>[i,g+(p.heat[g]>=68?" (in demand)":p.heat[g]<=35?" (out of fashion)":"")]),val:0},{type:"select",id:"w1",label:"Scale",opts:PCO.size.map((s,i)=>[i,s+" · writer from "+money(pcoWriterFee(0,i))]),val:1}]});
  const t=+a1,genre=pcoGenres()[N("w0",0,pcoGenres().length-1)],size=N("w1",0,3,1),W=PCO.writer[t];if(!W)return pcoNo("That writer is busy.");const fee=pcoWriterFee(t,size);if(p.stall===c.age)return pcoNo("The writers are on strike.");if(p.cash<fee)return pcoNo("The company needs "+money(fee)+".");p.cash-=fee;
  const[title,line]=pcoStory(genre,pcoUsed(p)),j=pcoAdd(p,{title,line,genre,size,need:pcoBudgetOf(size),script:pcoDraft(p,t),src:"original",sunk:fee});return pcoDone("A first draft",title+". "+line,"yes",{proj:j.id,meters:[["Script",j.script]]})}
 // ---- Departments ----
 if(op==="head"||op==="headDo"||op==="fireHead"){const H_=PCO.head.find(x=>x[0]===a1);if(!H_)return pcoNo("No such department.");const h=p.heads[a1];
  if(op==="fireHead"){if(!h)return pcoNo("That chair is empty.");delete p.heads[a1];c.st.mood=clamp(c.st.mood-1);return pcoDone("Let go",h.n+" packed a box and left.","")}
  if(h)return pcoAsk(H_[1],h.n+". "+H_[2]+".",[["Fee",pcoPct(h.rate)],["At least",money(px(h.min))],["Films with you",h.films||0]],[["Let them go","fireHead|"+a1],["Keep them","cancel"]],{cat:"Departments",meters:[["Skill",h.skill]]});
  p.cands=p.cands?.age===c.age?p.cands:{age:c.age};const L=p.cands[a1]||(p.cands[a1]=PCO.level.map(([lv,lo,hi,rate,min])=>{const g=ch(.5)?"male":"female";return{n:fname(g)+" "+lname(),lv,skill:ri(lo,hi),rate:Math.round(rate*ri(85,120)*1e3)/1e5,min}}));
  if(op==="head")return pcoAsk(H_[1],H_[2]+".",L.map((x,i)=>[x.n,x.lv+" · "+x.skill+"/100 · "+pcoPct(x.rate)+(pcoStand(p)<PCO.level[i][5]?" · wants reputation "+PCO.level[i][5]:"")]),[...L.map((x,i)=>["Hire "+x.n,"headDo|"+a1+"|"+i]).filter((_,i)=>pcoStand(p)>=PCO.level[i][5]),["Never mind","cancel"]],{cat:"Departments"});
  const x=L[+a2];if(!x||pcoStand(p)<PCO.level[+a2][5])return pcoNo("They won't join yet.");p.heads[a1]={n:x.n,skill:x.skill,rate:x.rate,min:x.min,films:0};return pcoDone("Hired",x.n+" is your "+H_[1].toLowerCase()+".","yes",{meters:[["Skill",x.skill]]})}
 if(op==="crew"||op==="crewDo"){const empty=PCO.head.filter(([k])=>!p.heads[k]);if(!empty.length)return pcoNo("Every chair is filled.");
  if(op==="crew")return pcoAsk("Staff Every Chair","Hire a head for all "+empty.length+" empty departments at one level.",PCO.level.map(l=>[l[0],"skill "+l[1]+"–"+l[2]+" · about "+pcoPct(l[3]*empty.length)]),[...PCO.level.map((l,i)=>[l[0]+" crew","crewDo|"+i]).filter((_,i)=>pcoStand(p)>=PCO.level[i][5]),["Never mind","cancel"]],{cat:"Departments"});
  const L=PCO.level[+a1];if(!L||pcoStand(p)<L[5])return pcoNo("They won't join yet.");for(const[k]of empty){const g=ch(.5)?"male":"female";p.heads[k]={n:fname(g)+" "+lname(),skill:ri(L[1],L[2]),rate:L[3],min:L[4],films:0}}return pcoDone("A full crew",empty.length+" department heads start on Monday. Each is paid when you film.","yes")}
 if(op==="film"){const f=p.library[+a1];if(!f)return pcoNo("That film is gone.");return pcoAsk(f.title,"Released when you were "+f.age+".",[["Director",f.dir],["Starring",f.cast.slice(0,2).join(", ")],["Budget",money(f.budget)],[f.sold?"Sold for":"Ticket sales",money(f.sold||f.box)],["Earned so far",money(f.earned)],["Still to come",money(pcoLeft(f))]],[["Close","cancel"]],{cat:"Library",meters:[["Critics",f.q],["Audience",f.pop]]})}
 // ---- One project ----
 const j=pcoProj(a1);if(!j)return pcoNo("That project is gone.");const dev=j.stage==="dev";
 if(op==="release"||op==="releaseDo"){if(j.stage!=="ready")return pcoNo("It isn't ready.");const offer=pcoSaleOffer(p,j);
  if(op==="release")return pcoAsk("Release Plan",j.title+" is ready.",[["Streamer pays",money(offer)+", they keep it"],...(j.fin.pre?[["Theaters","Already pre-sold"]]:[["Distributor","Advance "+money(pcoAdvance(p,j))+", takes 30%"],["Yourself","Marketing is yours, so is the rest"]])],[["Sell to a streamer","releaseDo|"+j.id+"|0"],["Use a distributor","releaseDo|"+j.id+"|1"],...(j.fin.pre?[]:[["Release it yourself","releaseDo|"+j.id+"|2"]]),["Never mind","cancel"]],{cat:"Release",meters:[["Quality",j.res]],form:[{type:"select",id:"rw",label:"Opening date",opts:PCO.win.map((w,i)=>[i,w[0]+(w[1].includes(j.genre)?" · suits "+j.genre.toLowerCase():"")]),val:Math.max(0,PCO.win.findIndex(w=>w[1].includes(j.genre)))},{type:"select",id:"rm",label:"Marketing",opts:["Small","Standard","Huge"].map((s,i)=>[i,s+" · "+money(pcoPA(p,j,i))]),val:1}]});
  const route=+a2,level=N("rm",0,2,1),win=N("rw",0,PCO.win.length-1);if(![0,1,2].includes(route)||route===2&&j.fin.pre)return pcoNo("That isn't possible.");if(route===2&&p.cash<pcoPA(p,j,level))return pcoNo("Marketing it yourself takes "+money(pcoPA(p,j,level))+" in the company.");
  const r=pcoRelease(p,j,route,win,level),V=r.verdict;S.verdict=null;return R(r.body,true,{kicker:V.kicker,title:V.title,body:r.body,tone:V.tone,art:null,icon:"film",rows:V.rows,meters:V.meters},{title:V.title,released:1})}
 if(!dev)return pcoNo("It's too late to change that.");
 if(op==="drop"||op==="dropDo"){if(op==="drop")return pcoAsk("Drop "+j.title,"Walk away from this project.",[["Already spent",money(j.sunk)]],[["Drop it","dropDo|"+j.id],["Never mind","cancel"]]);p.projects=p.projects.filter(x=>x!==j);return pcoDone("Dropped",j.title+" is back in a drawer.","",{gone:1})}
 if(op==="adapt"||op==="adaptDo"||op==="rewrite"||op==="rewriteDo"){const re=op.startsWith("rewrite");if(re?!j.script||j.drafts>=3:!!j.script)return pcoNo(re?"There's nothing left to fix.":"It already has a script.");if(p.stall===c.age)return pcoNo("The writers are on strike.");
  if(op==="adapt"||op==="rewrite")return pcoAsk(re?"Order a Rewrite":"Hire a Screenwriter",re?"A new draft usually helps. Sometimes it makes things worse.":"Turn the "+j.src.toLowerCase()+" into something you can film.",PCO.writer.map((w,t)=>[w[0],money(pcoWriterFee(t,j.size))]),[...PCO.writer.map((w,t)=>[w[0],op+"Do|"+j.id+"|"+t]),["Never mind","cancel"]],{cat:"Development",meters:re?[["Script",j.script]]:[]});
  const t=+a2;if(!PCO.writer[t])return pcoNo("That writer is busy.");const fee=pcoWriterFee(t,j.size);if(p.cash<fee)return pcoNo("The company needs "+money(fee)+".");p.cash-=fee;j.sunk+=fee;const was=j.script,nu=pcoDraft(p,t);
  if(re){j.drafts++;const gain=nu>was?Math.max(2,Math.round((nu-was)*.5)):ch(.25)?-3:1;j.script=Math.max(15,Math.min(96,was+gain))}else j.script=nu;
  return pcoDone(j.script<was?"A worse draft":"New pages",j.script<was?"The writer cut the best scene.":re?"The draft is tighter.":"You have a script.",j.script<was?"no":"yes",{rows:[["Writer",money(fee)]],meters:[["Script",j.script]]})}
 if(op==="director"||op==="hireDir"){if(!j.script)return pcoNo("Directors want a script first.");const L=pcoDirPool(p,j);
  if(op==="director"){if(j.dir)return pcoAsk(j.dir.n,(j.dir.self?"You're directing it yourself.":j.dir.kind+". "+PCO.style[j.dir.style][1]+"."),[["Fee",money(j.dir.fee)]],[["Replace","hireDir|"+j.id+"|drop"],["Keep","cancel"]],{cat:"Director"});
   return pcoAsk("Hire a Director","A first-timer is cheap and a gamble. Now and then one is brilliant.",L.map(x=>[x.n,x.kind+" · "+PCO.style[x.style][0]+" · "+money(x.fee)]),[...L.map((x,i)=>[x.n+" · "+pcoDirOdds(p,j,x)+"% yes","hireDir|"+j.id+"|"+i]),...(pcoCanDirect()?[["Direct it yourself","hireDir|"+j.id+"|me"]]:[]),["Never mind","cancel"]],{cat:"Director"})}
  if(a2==="drop"){j.dir=null;j.alloc=null;return pcoDone("Parted ways","The chair is open again.","")}
  if(j.dir)return pcoNo("You have a director.");
  if(a2==="me"){if(!pcoCanDirect())return pcoNo("Learn directing first.");j.dir={n:c.first+" "+c.last,self:1,kind:"You",skill:dirD().skill,look:dirD().skill,fame:pcoName(),style:5,fee:0};add("stress",8);return pcoDone("You're directing","You took the chair yourself.")}
  const x=L[+a2];if(!x)return pcoNo("They're not available.");if(!ch(pcoDirOdds(p,j,x)/100)){L.splice(+a2,1);return pcoDone("They passed",x.n+"'s agent says they aren't available.","no")}
  j.dir=x;j.alloc=null;return pcoDone(x.n+" is directing","Signed for "+money(x.fee)+". "+PCO.style[x.style][1]+".")}
 if(op==="cast"||op==="pick"||op==="offer"||op==="self"||op==="fire"||op==="fireDo"){const i=+a2,m=j.cast[i];if(!m||!j.dir)return pcoNo("Hire a director first.");
  if(op==="fire")return pcoAsk(m.a.n,m.role+" in "+j.title+".",[["Pay",money(m.a.pay)]],[["Recast","fireDo|"+j.id+"|"+i],["Keep","cancel"]],{cat:"Casting",meters:[["Performance",m.a.perf],["Fame",m.a.fame]]});
  if(op==="fireDo"){if(!m.a)return pcoNo("Nobody has that part.");const n=m.a.n;m.a=null;j.alloc=null;return pcoDone("Recast",n+" is off the film.","")}
  if(m.a)return pcoNo("That part is filled.");const L=pcoCastPool(p,j,i);
  if(op==="cast")return pcoAsk("Cast the "+m.role,j.title+" · "+j.genre,L.map(x=>[x.n,"skill "+x.skill+" · fame "+x.fame+" · "+money(x.ask)]),[...L.map((x,k)=>[x.n,"pick|"+j.id+"|"+i+"|"+k]),...(pcoCanStar()&&!j.cast.some(y=>y.a?.self)?[["Play it yourself","self|"+j.id+"|"+i]]:[]),["Never mind","cancel"]],{cat:"Casting"});
  if(op==="self"){if(!pcoCanStar()||j.cast.some(y=>y.a?.self))return pcoNo("You can't take this part.");const a=c.actor;m.a={n:c.first+" "+c.last,self:1,skill:a.skill,fame:fame(),quirk:"steady",pay:0,perf:clamp(Math.round(a.skill*.8)+ri(0,10))};add("stress",8);delete j.pool[i];return pcoDone("You're in it","You cast yourself.")}
  const x=L[+a3];if(!x)return pcoNo("They're not available.");
  if(op==="pick")return pcoAsk(x.n,(x.pid?"You two know each other. ":"")+m.role+" in "+j.title+".",[["Age",x.age],["Wants",money(x.ask)],["Known for",DIR.quirk.find(q=>q[0]===x.quirk)[1]]],[...[1,0,2].map(k=>[["Offer 20% less","Offer "+money(pcoOffer(x,1)),"Offer 25% more"][k]+" · "+pcoYes(p,j,x,k)+"%","offer|"+j.id+"|"+i+"|"+a3+"|"+k]),["Never mind","cancel"]],{cat:"Casting",meters:[["Skill",x.skill],["Fame",x.fame]]});
  const k=+String(cmd).split("|")[4];if(!(k>=0&&k<3))return pcoNo("Make an offer.");if(!ch(pcoYes(p,j,x,k)/100)){L.splice(+a3,1);return pcoDone("They said no",x.n+" passed on the part.","no",{pickAgain:1})}
  const Q=DIR.quirk.find(q=>q[0]===x.quirk);let q=x.pid&&person(x.pid);if(!q){q=mkPerson("cast",x.g,x.age,null,ri(35,55));const[f,...l]=x.n.split(" ");q.first=f;q.last=l.join(" ");q.occ="Actor";q.actorContact=true;q.actorFame=x.fame;q.actSkill=x.skill;c.people.push(q)}
  m.a={n:x.n,id:q.id,skill:x.skill,fame:x.fame,quirk:x.quirk,pay:pcoOffer(x,k),perf:clamp(Math.round(x.skill*.72)+ri(4,14)+Q[3]+Math.round((pcoSkill(p,"casting")-40)/10))};j.alloc=null;delete j.pool[i];return pcoDone(x.n+" is in","Signed for "+money(m.a.pay)+".")}
 if(op==="loc"||op==="locDo"){if(op==="loc")return pcoAsk("Where to Shoot","Rebates come back when the film is released.",PCO.loc.map(l=>[l[0],(l[1]?Math.round(l[1]*100)+"% back · ":"")+l[4]]),[...PCO.loc.map((l,i)=>[l[0],"locDo|"+j.id+"|"+i]),["Never mind","cancel"]],{cat:"Locations"});
  j.loc=Math.max(0,Math.min(PCO.loc.length-1,+a2||0));return pcoDone("Location set",j.title+" will shoot "+(j.loc?"in "+PCO.loc[j.loc][0]:"at home")+".")}
 if(op==="budget"||op==="budgetDo"){if(!j.dir||j.cast.some(m=>!m.a))return pcoNo("Sign your director and cast first.");let lo=Math.ceil((pcoATL(j)/.8+j.need*.15)/1000)*1000;while(lo*.8<pcoATL(j)+pcoCrew(p,lo))lo=Math.ceil(lo*1.1/1000)*1000;const hi=Math.max(lo*2,j.need*2);
  if(op==="budget")return pcoAsk("Production Budget","The whole cost of making it. Marketing comes later.",[["Films like this cost","about "+money(j.need)],["Director and cast",money(pcoATL(j))],["Department heads",money(pcoCrew(p,j.budget||j.need))],["Insurance and bond","4%"]],[["Set it","budgetDo|"+j.id],["Never mind","cancel"]],{cat:"Money",form:[{type:"range",id:"pf1",label:"Budget",min:lo,max:hi,step:1000,val:Math.max(lo,Math.min(hi,j.budget||j.need))}]});
  j.budget=N("pf1",lo,hi,j.need);j.alloc=null;j.fin={inv:0,loan:0,pre:0};return pcoDone("Budget set",money(j.budget)+". Now split it between the departments.")}
 if(op==="split"||op==="splitDo"){if(!j.budget)return pcoNo("Set the budget first.");const left=pcoLeft_(j);
  if(op==="splitDo"){let t=0;j.alloc=PCO.group.map((_,i)=>{const x=Math.min(Math.max(0,Math.min(100,Math.round(+v["sp"+i]||0))),100-t);t+=x;return Math.floor(left*x/100)});return pcoDone("Budgets approved",money(left-pcoSpent(j))+" is held back for surprises.","yes",{meters:PCO.group.map((g,i)=>[["Sets","Camera","Effects","Sound","Editing"][i],pcoDeptRate(p,j,i)])})}
  const cur=j.alloc?j.alloc.map(x=>left?Math.round(x/left*100):0):PCO.want[j.genre].map(w=>Math.round(w*.88));
  return pcoAsk("Department Budgets",j.genre+" needs: "+PCO.group.map((g,i)=>[i,PCO.want[j.genre][i]]).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([i])=>PCO.group[i][0].toLowerCase()).join(", then ")+".",[["To split",money(left)]],[["Approve","splitDo|"+j.id],["Never mind","cancel"]],{cat:"Money",form:[{type:"split",id:"sp",label:"Held back for surprises",total:left,rate:1,items:PCO.group.map((g,i)=>[g[0],cur[i],pcoCares(j,i)])}]})}
 if(op==="money"||op==="moneyDo"){if(!j.budget)return pcoNo("Set the budget first.");const inv=Math.round(j.budget*pcoInvMax(p)/2);
  if(op==="money")return pcoAsk("Financing","Other people's money lowers your risk and your share.",[["Budget",money(j.budget)],["You pay now",money(pcoOwnPart(j))],["Company has",money(p.cash)],["Investors","Up to "+Math.round(pcoInvMax(p)*100)+"%, same share of earnings"],["Pre-sale","Up to "+money(pcoPreSale(p,j))+", sells theaters"],["Bank loan","Up to "+money(pcoLoanMax(j))+" at 12%"]],[["Add investors","moneyDo|"+j.id+"|inv"],["Pre-sell to a distributor","moneyDo|"+j.id+"|pre"],["Take a bank loan","moneyDo|"+j.id+"|loan"],["Pay it all yourself","moneyDo|"+j.id+"|none"],["Never mind","cancel"]],{cat:"Money"});
  const f=j.fin;if(a2==="none")j.fin={inv:0,loan:0,pre:0};else if(a2==="inv")f.inv=f.inv>=pcoInvMax(p)?0:Math.min(pcoInvMax(p),f.inv+pcoInvMax(p)/2);else if(a2==="pre")f.pre=f.pre?0:pcoPreSale(p,j);else if(a2==="loan")f.loan=f.loan?0:pcoLoanMax(j);
  const over=j.budget-Math.round(j.budget*j.fin.inv)-j.fin.loan-j.fin.pre;if(over<0)f.loan=Math.max(0,f.loan+over);
  return pcoDone("Financing","You'd pay "+money(pcoOwnPart(j))+".","yes",{rows:[["Investors",Math.round(j.fin.inv*100)+"%"],["Pre-sale",money(j.fin.pre)],["Bank loan",money(j.fin.loan)],["You pay",money(pcoOwnPart(j))]]})}
 if(op==="green"){const why=pcoReady(p,j);if(why)return pcoNo(why+".");const own=pcoOwnPart(j),rights=j.rights||0;if(p.cash<own+rights)return pcoNo("The company needs "+money(own+rights)+". Put money in or bring in backers.");
  if(a2!=="1")return pcoAsk("Greenlight "+j.title,"Once the cameras roll the money is spent.",[["Budget",money(j.budget)],["You pay now",money(own+rights)],["Shoots",PCO.loc[j.loc][0]],["Takes",j.size===3?"Two years":"A year"]],[["Start filming","green|"+j.id+"|1"],["Never mind","cancel"]],{cat:"Greenlight",meters:[["Script",j.script],["Craft",pcoCraft(p,j)]]});
  p.cash-=rights;j.sunk+=rights;j.option=0;pcoGreenlight(p,j);add("stress",5);write(p.name+" started filming "+j.title+".");return pcoDone("Rolling",j.title+" is in production. Age up to see how the shoot goes.")}
 return pcoNo("Nothing to do.")})}
/** Dev console. */
function devPco(k){const c=C();if(c.age<18||c.prison)return R("Company shortcuts need age 18 and freedom.",false);
 if(k==="open"){const p=c.pco||pcoNew(c.last+" Pictures");p.rep=Math.max(p.rep,45);p.cash+=px(5e8);return R(p.name+" is open with "+money(p.cash)+".")}
 const p=c.pco;if(!p)return R("Open a company first.",false);
 if(k==="crew"){for(const[id]of PCO.head)p.heads[id]={n:fname("female")+" "+lname(),skill:90,rate:.008,min:1e4,films:0};return R("Every department has a top head.")}
 if(k==="star"){p.rep=95;return R("The company's reputation is 95.")}
 return R("Nothing happened.",false)}
