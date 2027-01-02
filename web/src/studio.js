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
 loc:[["At home",0,0,4,"No rebate, happy crew"],["Georgia",.22,0,0,"Popular, with a strong rebate"],["Vancouver",.19,0,0,"Experienced crews and rain"],["Budapest",.24,-2,-4,"Cheapest, and a long way away"],["London",.2,3,0,"The best crews, and 8% dearer"],["New Zealand",.2,2,2,"Mountains and forests, far away"],["Morocco",.3,-1,-4,"Desert and old walls, cheap"],["Prague",.25,0,0,"Old streets and castles"],["Jordan",.25,-1,-4,"Red desert, small crews"],["Australia",.3,0,0,"Big rebate, long flights"]],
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
const pcoHeadFee=(h,budget)=>Math.round(Math.max(px(h.min),budget*h.rate)*pcoPrice(C().pco));
const pcoCrew=(p,budget)=>Object.values(p.heads).reduce((n,h)=>n+pcoHeadFee(h,budget),0);
const pcoPct=r=>+(r*100).toFixed(2)+"% of each budget";
const pcoActive=p=>p.projects.length;
const pcoProj=id=>C().pco?.projects.find(x=>x.id===+id);
/** What the company is worth: its cash, what its films should still earn and half of what's sunk into unfinished ones, less loans. */
function pcoWorth(p=C().pco){if(!p)return 0;return Math.round(p.cash+p.library.reduce((n,f)=>n+pcoLeft(f)*.7,0)+p.projects.reduce((n,j)=>n+(j.stage==="dev"?0:(j.mine||0)*.5-(j.fin?.loan||0)),0)+pcoLots(p).reduce((n,l)=>n+pcoLotSale(l),0)+pcoShows(p).reduce((n,s)=>n+pcoTvLeft(s)*.7+(s.run?s.run.cost*.5:0),0))}
function pcoNew(name){const c=C(),old=(c.pcoPast||[]).at(-1);c.pco={name,rep:Math.max(5,Math.min(40,pcoName())-(old?Math.max(0,(old.flops||0)-old.hits)*4:0)),cash:0,projects:[],library:[],heads:{},staff:[],sets:[],shows:[],age:c.age,sid:0,released:0,hits:0,flops:0,wins:0,paid:0,heat:{},last:[]};pcoHeat(c.pco);return c.pco}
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
 T.forEach(([kind,lo,hi,fame,m],i)=>{if(i===4&&size<1)return;const g=ch(.5)?"male":"female",gift=i===0&&ch(.18);L.push({n:fname(g)+" "+lname(),kind,skill:gift?ri(76,94):ri(lo,hi),look:clamp(Math.round((lo+hi)/2)+ri(-6,6)),fame:clamp(fame+ri(-2,8)),style:ri(0,PCO.style.length-1),fee:Math.round(Math.max(px([8e3,6e4,25e4,8e5][size]),j.need*rate[size])*m*pcoPrice(p)/1000)*1000})});
 return j.pool.dir=L}
/** Would this director say yes? Names want a company with a name and a good script. */
const pcoDirOdds=(p,j,x)=>Math.max(4,Math.min(97,Math.round(84+Math.min(14,(pcoStand(p)-x.fame)*.7)+(j.script-55)*.4+(C().st.charm-50)*.2)));
const pcoFameRange=[[0,16],[4,50],[18,82],[40,99]];
const pcoAsk_=(f,size,role)=>size===0?Math.round(px(2000+f*f*60)*(role==="Lead"?1:.6)):dirPrice(f,size,role);
function pcoCastPool(p,j,slot){if(j.pool[slot])return j.pool[slot];const L=[],role=j.cast[slot].role,R=pcoFameRange[j.size],taken=new Set(j.cast.map(x=>x.a?.n));
 for(let i=0;i<5;i++){const g=ch(.5)?"male":"female",f=i===4?ri(0,8):ri(R[0],R[1]),skill=clamp(Math.round(32+f*.33)+ri(-14,28)),n=fname(g)+" "+lname();if(taken.has(n)){i--;continue}taken.add(n);L.push({n,g,age:ri(19,66),skill,fame:f,quirk:pick(DIR.quirk)[0],ask:Math.round(pcoAsk_(f,j.size,role)*pcoPrice(p))})}
 for(const q of alive().filter(q=>q.actorContact&&q.occ==="Actor"&&q.close>=45&&q.age>=18&&(q.kept||q.actorRelation||q.rel!=="cast")&&!taken.has(q.first+" "+q.last)).sort((x,y)=>y.close-x.close).slice(slot,slot+1)){if(q.actSkill==null)q.actSkill=clamp(30+Math.round((q.actorFame||20)*.4)+ri(0,25));const f=q.actorFame||10;
  L.push({n:q.first+" "+q.last,g:q.g,age:q.age,skill:q.actSkill,fame:f,quirk:"kind",ask:Math.round(pcoAsk_(f,j.size,role)*pcoPrice(p)*(1-Math.max(0,q.close-40)/150)),pid:q.id})}
 const name=j.fr?.stars?.[slot];if(name&&!taken.has(name)){const q=alive().find(q=>q.first+" "+q.last===name&&q.occ==="Actor");if(q){const f=q.actorFame||20,at=L.findIndex(x=>x.n===name);if(at>=0)L.splice(at,1);L.unshift({n:name,g:q.g,age:q.age,skill:q.actSkill??clamp(40+Math.round(f*.4)),fame:f,quirk:"kind",ask:Math.round(pcoAsk_(f,j.size,role)*pcoPrice(p)*(j.fr.hit?1.4:1)),pid:q.id,back:1});if(L.length>5)L.length=5}}
 return j.pool[slot]=L}
function pcoYes(p,j,x,k){const q=x.pid&&person(x.pid);return Math.max(3,Math.min(97,Math.round(80+Math.min(18,(pcoStand(p)-x.fame)*.6)+(j.script-55)*.35+((j.dir?.fame||0)-x.fame)*.1+(pcoSkill(p,"casting")-40)/4+(C().st.charm-50)*.2+(q?(q.close-50)*.4:0)+[-28,0,16][k])))}
function pcoSign(p,j,i,x,pay){const c=C(),m=j.cast[i],Q=DIR.quirk.find(q=>q[0]===x.quirk);let q=x.pid&&person(x.pid);if(!q){q=mkPerson("cast",x.g,x.age,null,ri(35,55));const[f,...l]=x.n.split(" ");q.first=f;q.last=l.join(" ");q.occ="Actor";q.actorContact=true;q.actorFame=x.fame;q.actSkill=x.skill;c.people.push(q)}
 m.a={n:x.n,id:q.id,skill:x.skill,fame:x.fame,quirk:x.quirk,pay,perf:clamp(Math.round(x.skill*.72)+ri(4,14)+Q[3]+Math.round((pcoSkill(p,"casting")-40)/10))};delete j.pool[i]}
const pcoOffer=(x,k)=>Math.round(x.ask*[.8,1,1.25][k]);
const pcoCanStar=()=>{const a=C().actor;return!!a&&speakingCredits(a)>0&&!childActorActive()&&!a.film&&!yrCount("screenRole")};
/** You can only be on one set at a time. */
const pcoDirecting=but=>C().pco?.projects.find(j=>j!==but&&j.dir?.self&&(j.stage==="dev"||j.stage==="shoot"));
const pcoCanDirect=j=>{const d=C().dir;return!!d&&(d.credits.length>0||d.skill>=15)&&!d.proj&&!pcoDirecting(j)};

// ---- Budget ----
const pcoATL=j=>(j.dir?.fee||0)+j.cast.reduce((n,m)=>n+(m.a?.pay||0),0);
const pcoCrewFor=j=>j.stage==="dev"?pcoCrew(C().pco,j.budget):j.crew||0;
/** Insurance and the completion bond: no bank or distributor touches a film without them. */
const pcoBond=j=>Math.round(j.budget*.04);
const pcoLeft_=j=>Math.max(0,j.budget-pcoATL(j)-pcoCrewFor(j)-pcoBond(j)-pcoStyleCost(j));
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
const pcoPreSale=(p,j)=>{const star=pcoStarPower(j);return Math.round(j.budget*Math.max(.15,Math.min(.55,.15+star/260+pcoStand(p)/500+j.brand/200)))};
/** Backers together never pay more than 90%: they want you to have something to lose. */
function pcoCapFin(j){const f=j.fin,top=Math.round(j.budget*.9),inv=Math.round(j.budget*f.inv);f.pre=Math.max(0,Math.min(f.pre,top-inv));f.loan=Math.max(0,Math.min(f.loan,top-inv-f.pre))}
const pcoLoanMax=j=>Math.round(j.budget*.4);
const pcoReady=(p,j)=>j.set&&pcoSet(p,j.set)?.left>0?"The set is ready at age "+pcoReadyAge(pcoSet(p,j.set).left):j.alloc&&j.stage==="dev"&&(pcoSpent(j)>pcoLeft_(j))?"Split the budget again":!j.script?"Hire a writer to turn it into a script":!j.dir?"Hire a director":j.cast.some(m=>!m.a)?"Fill every part":!j.budget?"Set the budget":pcoSpent(j)>pcoLeft_(j)||!j.alloc?"Split the budget between departments":"";

// ---- Making it ----
function pcoCastScore(j){const L=j.cast.filter(m=>m.a);if(!L.length)return 0;const r=L.slice(1);return Math.round(r.length?L[0].a.perf*.55+r.reduce((n,m)=>n+m.a.perf,0)/r.length*.45:L[0].a.perf)}
function pcoStarPower(j){const L=j.cast.filter(m=>m.a),f=m=>m.a.fame;if(!L.length)return 0;const r=L.slice(1);return Math.round((r.length?f(L[0])*.65+r.reduce((n,m)=>n+f(m),0)/r.length*.35:f(L[0]))*.85+(j.dir?.fame||0)*.15)}
function pcoQuality(p,j){const st=pcoStyle(p,j),w=pcoRun(p,j),lead=w?(w.skill-72)/12+(w.likes.includes(j.genre)?1:-1.5)+[-1,2,-2][j.brief??1]:0;j.tags=st.tags;j.st={pop:st.pop,mult:st.mult,tail:st.tail};const dirScore=j.dir.self?dirYou(dirD(),j.genre):j.dir.skill;
 const raw=.27*j.script+.22*dirScore+.2*pcoCastScore(j)+.31*pcoCraft(p,j)+j.q+(j.mor-50)/10+(pcoSkill(p,"writing")-40)/14+(pcoSkill(p,"line")-40)/30+st.q+lead;
 // Great gets harder to reach, and no plan survives the shoot exactly.
 return clamp(Math.round((raw>70?70+(raw-70)*.55:raw)+ri(-11,11)))}
function pcoGreenlight(p,j){{const n=pcoOverCost(p,j);p.cash-=n;j.sunk+=n}const s=pcoSetOf(j);if(s){if(s.lot){const n=Math.round(j.budget*PCO_LOT.save);p.cash+=n;j.sunk-=n}s.uses++;j.setCost=s.uses===1?s.spent:0}if(p.team){p.team.xp=Math.min(100,Math.round(p.team.xp+(100-p.team.xp)*.06))}j.crew=pcoCrew(p,j.budget);const own=pcoOwnPart(j),rebate=Math.round(j.budget*PCO.loc[j.loc][1]);p.cash-=own;p.cash+=0;j.stage="shoot";j.mine=own;j.rebate=rebate;j.years=j.size===3?2:1;
 const st=j.dir.style;j.mor=clamp(60+PCO.loc[j.loc][3]+(st===4?-14:st===5?10:0)+Math.round((C().karma-50)/6));j.q+=PCO.loc[j.loc][2]+(st===1?4:st===3?2:0)+(st===2?1:0);
 if(st===2)for(const m of j.cast)m.a.perf=clamp(m.a.perf+6);if(st===1)j.sunk+=Math.round(j.budget*.05);if(j.loc===4)j.sunk+=Math.round(j.budget*.08);if(st===1||j.loc===4)p.cash-=Math.round(j.budget*((st===1?.05:0)+(j.loc===4?.08:0)))}
/** Extra costs during the shoot. A good line producer trims them, and the completion bond pays anything over 12% of the budget. */
function pcoOver(p,j,pct){if(pct<0){const back=Math.round(j.budget*-pct/100);p.cash+=back;j.sunk-=back;return -back}
 const w=pcoRun(p,j),raw=j.budget*pct/100*(1-(pcoSkill(p,"line")-40)/160)*(w?1-(w.skill-55)/220:1)*(j.brief===2?.6:1)*(j.dir.style===0?.75:1),cap=j.budget*.12,had=j.overrun||0,n=Math.round(Math.max(0,Math.min(raw,cap-had)));j.overrun=had+raw;p.cash-=n;j.sunk+=n;return n}
const pcoFill=(s,j)=>s.replaceAll("{t}",j.title).replaceAll("{l}",j.cast[0]?.a?.self?"your co-star":j.cast[0]?.a?.n||"your lead");
const pcoEvOdds=(p,e,x)=>x[2]>=100?100:Math.max(5,Math.min(95,Math.round(x[2]+(x[1]?(castStat(x[1])-50)/3:0)+(pcoSkill(p,e.head)-40)*.35)));
function pcoSetEvent(p,j){const fits=e=>!(j.seen||[]).includes(e.id)&&!p.last.includes(e.id)&&(e.g.includes("any")||e.g.includes(j.genre));let L=PCO.ev.filter(fits);if(!L.length){p.last=[];L=PCO.ev.filter(fits)}const o=pcoOpts(j),W=o.fx===0?["injury","makeup","set","rain"]:o.fx===2?["vendor"]:[],extra=L.filter(e=>W.includes(e.id)||o.place===0&&(e.id==="permit"||e.id==="rain"));const e=pick(L.concat(extra,extra));if(!e)return;(j.seen||(j.seen=[])).push(e.id);p.last=p.last.concat(e.id).slice(-8);
 const w=pcoRun(p,j),tip=w?pcoAdvice(p,j,e,w):null;
 // A producer settles the small things and brings you the big ones.
 if(w&&!PCO_BIG.includes(e.id)){const x=e.c[tip],odds=pcoEvOdds(p,e,x),ok=odds>=100||ch(odds/100);pcoApplyFx(p,j,ok?x[3]:x[5]);pcoReport(p,j.title+": "+e.t.toLowerCase()+". "+w.n+" chose to "+x[0].toLowerCase()+". "+pcoFill(ok?x[4]:x[6],j));return false}
 queueP({kind:"pcop",ctx:{id:"set",ev:e.id,j:j.id,tip},cat:w?w.n+" calls":"On set",title:e.t,tone:"friend",text:pcoFill(e.x,j)+(w?" "+w.n.split(" ")[0]+" would "+e.c[tip][0].toLowerCase()+".":""),rows:e.c.map(x=>{const n=pcoEvOdds(p,e,x),fx=pcoFxText(j,x[3]),bad=x[5]&&pcoFxText(j,x[5]);return[x[0],n>=100?cap(fx||"no cost"):n+"%: "+(fx||"no cost")+"; if not, "+(bad||"nothing")]}),choices:opts(...e.c.map(x=>{const pct=Math.max(x[3]?.cost||0,x[5]?.cost||0);return x[0]+(pct>0?" · up to "+money(Math.round(j.budget*pct/100)):"")}))});return true}
const pcoFxText=(j,o)=>Object.entries(o).filter(x=>x[1]).map(([k,n])=>k==="cost"?(n<0?"saves ":"costs ")+money(Math.round(j.budget*Math.abs(n)/100)):(DIR_FX[k]||k)+" "+(n<0?"−":"+")+Math.abs(n)).join(", ");
const PCO_TEST=[["They didn't want it to end.","The applause started before the credits did.","A woman asked when she could bring her sister.","Not one phone came out all night."],
 ["Most of them liked it. The cards mention a slow stretch.","Good laughs, a few coughs in the middle.","They liked the lead and argued about the ending.","The cards say good, not great."],
 ["The room was polite. The cards are not.","Several people asked who the second character was.","The biggest reaction was to a dog.","Half of them would not recommend it."],
 ["People left for the bathroom and didn't come back.","Someone laughed at the death scene.","The cards are mostly blank. One has a drawing.","A man asked for his evening back."]];
function pcoScreening(p,j){if(j.set){j.opts_set=1;j.res=j.res??pcoQuality(p,j);pcoFreeSet(p,j)}j.res=j.res??pcoQuality(p,j);j.test=clamp(j.res+Math.round(ri(-100,100)*(115-C().st.smarts)/900));j.stage="cut";const reshoot=Math.round(j.budget*.08);
 const w=pcoRun(p,j);
 if(w&&j.test>=52){let t="It tested at "+j.test+" of 100, and "+w.n+" locked the picture.";if(j.test<66&&ch(w.skill/100)){const n=pcoOver(p,j,8);j.res=clamp(j.res+(ch(.72)?ri(3,8):-2));t="It tested at "+j.test+" of 100. "+w.n+" ordered reshoots ("+money(n)+")."}j.stage="ready";pcoReport(p,j.title+" is finished. "+t+" Choose how to release it.");return}
 // Two screenings a year pop up. Past that, a good one locks itself and a poor one waits on its page.
 if((p.screens=(p.screens||0)+1)>2){if(j.test>=60){j.stage="ready";pcoReport(p,j.title+" tested at "+j.test+" of 100 and the cut was locked. Choose how to release it.")}else pcoReport(p,j.title+" tested at only "+j.test+" of 100. Open it to decide what to do.");return}
 queueP({kind:"pcop",ctx:{id:"screen",j:j.id},cat:"Test screening",title:"The first audience",tone:"friend",text:j.title+" has been shown to a room of strangers. "+pick(PCO_TEST[j.test>=75?0:j.test>=60?1:j.test>=45?2:3]),rows:[["Lock it","No cost"],["Reshoot","Costs "+money(reshoot)+" · usually better"],["Cut it faster","Buzz +5 · quality −3"]],meters:[["Audience score",j.test]],choices:opts("Lock the picture","Order reshoots · "+money(reshoot),"Cut it faster")})}

/** What the player does after a test screening: lock, reshoot or cut it faster. */
function pcoLock(p,j,i){let text="You locked the picture.";
 if(i===1){const n=pcoOver(p,j,8),ok=ch(.72);if(!ok)(j.tags||(j.tags=[])).push("messy");j.res=clamp(j.res+(ok?ri(4,10):-2));text=(ok?"The new scenes fixed the slow stretch.":"The new scenes don't match the old ones.")+" Reshoots cost "+money(n)+"."}
 else if(i===2){j.res=clamp(j.res-3);j.buzz+=5;(j.tags||(j.tags=[])).push("messy");text="It's twenty minutes shorter and much louder."}
 j.stage="ready";return text}

// ---- Release ----
const pcoPA=(p,j,level)=>Math.round(pcoPrice(p)*Math.max(px([6e4,15e5,1e7,45e6][j.size]),j.need*.5)*[.4,1,1.8][level]);
const pcoMarketing=(p,j,spend)=>clamp(Math.round(100*(1-Math.exp(-1.7*spend/Math.max(1,pcoPA(p,j,1))))+(pcoSkill(p,"marketing")-40)/5));
/** The film meets the public. route: 0 sell to a streamer, 1 a distributor, 2 release it yourself. */
// ---- What success costs. Real studios lose money on many films and live on a few big ones. ----
const PCO_ECON={box:1.07,tired:.15,same:3,clash:.13,clashCut:.68,over:.03,overStep:.004,overMax:.14};
/** Your own films fight each other: each one already out this year takes from the next. */
const pcoTired=p=>Math.max(.45,1-PCO_ECON.tired*p.library.filter(f=>f.age===C().age).length);
/** The same kind of story again so soon. */
const pcoSame=(p,g)=>Math.min(9,PCO_ECON.same*p.library.filter(f=>f.genre===g&&C().age-f.age<=1).length);
/** Offices, lawyers, development and interest, charged to each film. It grows with the company. */
const pcoOverRate=p=>PCO_ECON.over+Math.min(PCO_ECON.overMax-PCO_ECON.over,(p.released+p.hits)*PCO_ECON.overStep);
const pcoOverCost=(p,j)=>Math.round(j.budget*(1-(j.fin?.inv||0))*pcoOverRate(p));
/** Names and department heads ask more of a company that keeps winning. */
const pcoPrice=p=>1+Math.min(.6,(p?.hits||0)*.025);
function pcoPublic(p,j,win,level,route){const q=j.res,W=PCO.win[win],fit=W[1].includes(j.genre)?W[2]:W[3],spend=pcoPA(p,j,level),mk=pcoMarketing(p,j,spend),
 lucky=ch(.06),flopped=ch(Math.max(.16,.26+(q<45?.2:q>=75?-.07:q>=62?-.04:0)+(j.size===3?.05:j.size===2?.02:0)));
 const st=j.st||{pop:0,mult:1,tail:1};let pop=Math.round(.52*q+.17*pcoStarPower(j)+.16*mk+.15*p.heat[j.genre]+j.buzz+j.brand*.4+fit+st.pop-pcoSame(p,j.genre)+pcoFrPop(p,j,q).pop+ri(-16,14));if(pop>74)pop=Math.round(74+(pop-74)*.6);if(flopped&&!lucky)pop-=ri(12,26);else if(lucky)pop+=ri(8,18);pop=clamp(pop);
 const small=[1.6,1.2,.98,.9][j.size],spentOn=j.budget<=j.need?j.budget:j.need+(Math.min(j.budget,j.need*1.5)-j.need)*.65;let mult=1;
 if(!flopped&&j.size<=1&&q>=68&&pop>=60&&ch(q>=78?.24:.13))mult=ri(28,90)/10;else if(!flopped&&pop>=72&&q>=70&&ch(.12))mult=ri(14,22)/10;
 // The opening night grade decides how long it runs, and now and then a video review catches fire.
 const viral=ch(.08)?(q>=60?1:-1):0,clash=ch(PCO_ECON.clash+(j.size>=2?.06:0));
 const box=Math.round(spentOn*Math.max(.05,(pop-36)/17+ri(-25,25)/100)*small*(.55+.45*Math.min(85,mk)/70)*mult*st.mult*PCO_LEGS[pcoGradeAt(pop)]*(1+viral*.08)*pcoTired(p)*(clash?PCO_ECON.clashCut:1)*PCO_ECON.box);
 return{viral,pop,box,mult,mk,spend,flopped:flopped&&!lucky,why:flopped&&!lucky?pick(DIR_FLOP):clash?"A rival's big release landed the same weekend.":mult>=2.5?"It became a phenomenon. People went back to see it again and again.":lucky?"Word of mouth turned it into a surprise hit.":""}}
/** What a film should still earn from streaming, television and home viewing. */
const PCO_TAIL=[.42,.2,.12,.09,.07,.06,.04];
const pcoLeft=f=>PCO_TAIL.reduce((n,x,i)=>n+(i<(f.yr||0)?0:pcoYr(f,i)),0);
/** A streamer pays more than it cost only for a film that is clearly good. */
const pcoSaleOffer=(p,j)=>Math.round((.4+.6*pcoTired(p))*j.budget*Math.max(.3,Math.min(1.35,.32+(j.res-45)/42+(pcoStarPower(j)-30)/220+j.buzz/120)));
/** The share of ticket sales that comes from other countries. */
const pcoAbroad=j=>Math.max(.15,Math.min(.75,PCO_ABROADSHARE[j.genre]+pcoHash(j.id+"|"+j.title+"ab")%13/100-.06));
const pcoAdvance=(p,j)=>Math.round(j.budget*Math.max(.08,Math.min(.55,(j.res-35)/110+pcoStarPower(j)/400)));
/** Every receipt is shared: investors take their percentage, then the bank is paid back, and the company keeps the rest. */
/** Investors' slice of the takings: a bit less than their slice of the budget, the rest is your fee for making it. */
const pcoTheirs=j=>(j.fin.inv||0)*.85;
/** Marketing you paid comes back off the top before investors take their share. */
function pcoPay(p,j,gross,pa=0){const inv=Math.round(Math.max(0,gross-pa)*pcoTheirs(j));let mine=gross-inv;const debt=j.debt??Math.round((j.fin.loan||0)*1.12),paid=Math.min(debt,mine);j.debt=debt-paid;mine-=paid;p.cash+=mine;return{inv,paid,mine}}
function pcoRelease(p,j,route,win=1,level=1){const c=C(),sale=route===0,offer=pcoSaleOffer(p,j),r=sale?{pop:clamp(Math.round(j.res*.7+pcoStarPower(j)*.2+j.buzz)),box:0,mult:1,mk:0,spend:0,flopped:false,why:""}:pcoPublic(p,j,win,level,route);
 const pre=!!j.fin.pre,rentals=Math.round(r.box*.5);let theater=0,pa=0,keep=1,tail=0;
 // A pre-sale gives away the foreign half: you keep what the film earns at home.
 const abroad=pcoAbroad(j),home=pre?1-abroad:1;
 if(sale){theater=offer;keep=0}
 else if(route===1){theater=Math.round(Math.max(pcoAdvance(p,j),rentals*.7-r.spend)*home);keep=.7}
 else{pa=Math.round(r.spend*(pre?.7:1));p.cash-=pa;theater=Math.round(rentals*home)}
 if(pre){keep*=.6;if(r.pop>=72)theater+=Math.round(j.budget*.1)}
 // Investors take their share of everything that comes in, rebate and placement included.
 const rebate=j.rebate||0,placed=pcoPlaced(j),paid=pcoPay(p,j,theater+rebate+placed,pa);
 if(!sale)tail=Math.round((r.box*.42+j.budget*.1*r.pop/70)*(j.st?.tail||1));
 const debt=j.debt||0;p.cash-=debt;j.debt=0;
 const cost=(j.mine||0)+j.sunk+pa,got=paid.mine-debt,later=PCO_TAIL.reduce((n,x)=>n+Math.round(tail*x*keep*(1-pcoTheirs(j))),0),profit=got+later-cost,flop=profit<-.15*Math.max(cost,j.budget*.3),hit=profit>.2*Math.max(cost,j.budget*.3)&&r.pop>=50;
 const fan=pcoFrPop(p,j,j.res).mood;if(fan==="letdown")pcoRep(p,-4);
 const f={fr:j.fr||null,fan,id:j.id,title:j.title,line:j.line,genre:j.genre,size:j.size,age:c.age,q:j.res,pop:r.pop,box:r.box,budget:j.budget,tail,keep:keep*(1-pcoTheirs(j)),yr:0,earned:got,lib:0,cost,profit,hit,flop,blow:r.mult>=2.5,sold:sale?offer:0,route,dir:j.dir.n,cast:j.cast.map(m=>m.a.n),self:j.dir.self?1:0,
  tags:(j.tags||[]).concat(j.overrun>j.budget*.1?["messy"]:[]).filter((x,i,a)=>a.indexOf(x)===i),script:j.script,dirS:j.dir.self?dirYou(dirD(),j.genre):j.dir.skill,perf:j.cast[0].a.perf,rate:pcoOpts(j).rate,viral:r.viral||0,pre:pre?1:0,mk:r.spend,abroad:Math.round(r.box*abroad),
  m:{gross:theater,rebate,placed,invCut:paid.inv,bank:paid.paid+debt,got,mine:j.mine||0,sunk:j.sunk,pa,inv:Math.round(j.budget*(j.fin.inv||0)),pre:j.fin.pre||0,loan:j.fin.loan||0}};
 const maker=pcoRun(p,j);if(maker){f.by=maker.n;f.cut=pcoGrow(p,maker,j,f);maker.earned=f.hit?1:0}
 p.library.unshift(f);p.projects=p.projects.filter(x=>x!==j);p.released++;if(hit)p.hits++;if(flop)p.flops++;
 const was=p.rep;pcoRep(p,(j.res-52)/5+(f.blow?14:hit?7:flop?-7:1));
 for(const k in p.heads){const h=p.heads[k];h.films=(h.films||0)+1;h.skill=Math.min(94,h.skill+(h.skill>=80?ch(hit?.5:.2)?1:0:ri(0,2)+(hit?1:0)))}
 for(const m of j.cast)if(m.a.id){const w=person(m.a.id);if(w?.alive){w.close=clamp(w.close+(hit?6:flop?-3:2));w.actorFame=clamp((w.actorFame||0)+(hit?ri(3,9):0))}}
 pcoCredit(p,j,f);add("mood",f.blow?12:hit?7:flop?-9:1);if(f.blow)add("stress",-5);
 if(!sale&&j.res>=74&&ch(Math.min(.8,(j.res-70)/20)))(p.noms||(p.noms=[])).push({t:f.title,q:j.res,age:c.age});
 const rows=sale?[["Sold to a streamer for",money(offer)],["Your share",money(paid.mine)]]:[["Ticket sales",money(r.box)],["Marketing",money(r.spend)+(pa?"":" (distributor's)")],["To the company now",money(paid.mine)],["Streaming, TV, home (7 yrs)","about "+money(later)]];
 if(rebate)rows.push(["Tax rebate",money(rebate)]);if(placed)rows.push(["Product placement",money(placed)]);if(f.cut)rows.push(["Producer's share",money(f.cut)]);rows.push(["Opening night grade",PCO_GRADE[pcoGradeAt(r.pop)]]);if(fan)rows.push(["The fans",PCO_MOOD[fan]]);
 rows.push([profit>=0?"Expected profit":"Expected loss",money(Math.abs(profit)),profit>=0?"green":"coral"],["Company reputation",(p.rep-was<0?"−":"+")+Math.abs(p.rep-was)]);
 write(sale?p.name+" sold "+f.title+" to a streaming service for "+money(offer)+".":p.name+" released "+f.title+". It sold "+money(r.box)+" in tickets.");
 S.verdict={kicker:sale?"Sold":"Opening weekend",title:f.blow?"A phenomenon":hit?"A hit":flop?"A flop":sale?"A done deal":"It did all right",tone:flop?"no":"yes",icon:"film",art:null,rows,meters:[["Critics",j.res],["Audience",r.pop]]};
 return{f,body:f.title+". "+(r.why||(f.hit?"It made its money back and then some.":f.flop?"The money did not come back.":"It did steady business.")),verdict:S.verdict}}
/** A film you directed or starred in counts in that career too. */
function pcoCredit(p,j,f){const you=j.cast.find(m=>m.a?.self);
 if(j.dir.self){const d=dirD();d.credits.unshift({title:f.title,line:f.line,genre:f.genre,tv:false,tier:Math.max(1,f.size),age:f.age,q:f.q,pop:f.pop,box:f.box,budget:f.budget,take:f.profit,fee:0,share:0,sharePay:0,bonus:0,pay:0,flop:f.flop,hit:f.hit,over:0,studio:p.name,renewed:null,cast:j.cast.map(m=>({role:m.role,n:m.a.n,id:m.a.id||null,perf:m.a.perf})),prize:"",rates:[50,50,50,50,50],script:j.script});dirRep(d,(f.q-52)/6+(f.hit?3:f.flop?-3:0));learnTo(d,6)}
 if(you)dirActed({title:f.title,tv:false,genre:f.genre,budget:f.budget,studio:p.name,tier:Math.max(1,f.size),season:0,eps:0},{q:f.q,pop:f.pop,box:f.box,flop:f.flop},you.a)}

// ---- The year ----
function pcoYear(){const c=C(),p=c.pco;if(!p)return;const note=(h,t,tone="")=>tell("work",t,{k:p.name,ic:"film",h,p:62,tone});
 if(c.prison||c.fugitive){if(p.projects.some(j=>j.stage==="shoot")){p.projects=p.projects.filter(j=>j.stage!=="shoot");note("Filming stopped","With you gone, the backers shut down the shoot. The money spent is lost.","no");pcoRep(p,-10)}}
 pcoHeat(p);
 // Money from films already out, then the year's bills.
 p.reports=[];p.screens=0;let royalty=0;for(const f of p.library){if((f.yr||0)<PCO_TAIL.length&&f.age<c.age){const n=pcoYr(f,f.yr||0);royalty+=n;f.earned+=n;f.lib=(f.lib||0)+n;f.yr=(f.yr||0)+1}}
 const bills=pcoOverhead(p);p.cash+=royalty-bills;p.lastYear={royalty,bills:bills+pcoStaff(p).reduce((n,w)=>n+w.pay,0)};
 pcoSetYear(p);pcoStaffYear(p);pcoTvYear(p);pcoLotYear(p);pcoFrYear(p);
 if(c.prison||c.fugitive)return;
 for(const j of p.projects)if(j.option&&j.stage==="dev"&&c.age-j.made>=2){note("An option ran out","Your option on "+j.title+" expired, and the rights went back to the owner.","no");j.dead=1}
 p.projects=p.projects.filter(j=>!j.dead);
 for(const j of p.projects)if(j.option&&j.stage==="dev"&&c.age-j.made===1)note("An option is running out","Your option on "+j.title+" ends next year. Film it or lose it.");
 let trouble=0,mine=0;
 for(const j of p.projects.slice()){
  if(j.stage==="shoot"){const w=pcoRun(p,j);if(w){if(mine<1&&pcoSetEvent(p,j))mine++}else if(trouble<1){pcoSetEvent(p,j);trouble++}
   j.years--;if(j.years<=0)pcoScreening(p,j);continue}
  if(j.stage==="cut"){pcoScreening(p,j);continue}
  if(j.stage==="ready"){j.waited=(j.waited||0)+1;if(j.waited>1||!pcoRun(p,j))pcoDatePrompt(p,j)}}
 // One campaign a year: your best film. Others still get their mention.
 {const N=(p.noms||[]).splice(0).sort((a,b)=>b.q-a.q);if(N.length)pcoAwardPrompt(p,N[0]);for(const n of N.slice(1)){const f=p.library.find(k=>k.title===n.t);if(f)f.nom=1}}
 if(!S.pending&&p.projects.length<3&&ch(.3)){const L=PCO.co.filter(e=>e.id!==p.lastCo&&e.need(p));if(L.length){const e=pick(L);p.lastCo=e.id;pcoCoEvent(p,e)}}
 if(p.reports.length){tell("work",p.reports.join(" "),{k:p.name,ic:"film",h:"From your producers",p:61,tone:""})}
 if(p.cash<0)pcoRedPrompt(p)}
function pcoDatePrompt(p,j){queueP({kind:"pcop",ctx:{id:"date",j:j.id},cat:"Release",title:"The film is still on the shelf",tone:"friend",text:j.title+" has been finished for a while. Interest on it grows and the cast is asking when it comes out.",rows:[["Sell to a streamer",money(pcoSaleOffer(p,j))],["Distributor","Advance "+money(pcoAdvance(p,j))]],choices:opts(["Sell it to a streamer",!j.fin.pre],"Give it to a distributor","Keep it on the shelf")})}
function pcoAwardPrompt(p,n){const big=px(3e6),small=px(4e5),nf=p.library.find(k=>k.title===n.t);if(nf)nf.nom=1;queueP({kind:"pcop",ctx:{id:"award",t:n.t,q:n.q},cat:"Awards season",title:"Best Picture nomination",tone:"friend",text:n.t+" is up for Best Picture. Campaigns cost real money: screenings, adverts and a lot of dinners.",rows:[["Big campaign",money(big)],["Small campaign",money(small)],["No campaign","Free"]],meters:[["Film",n.q]],choices:opts(["Spend big · "+money(big),p.cash>=big],["Spend a little · "+money(small),p.cash>=small],"Let the film speak")})}
const pcoCoFill=(s,p,k)=>{const h=p.heads[k];return s.replaceAll("{co}",p.name).replaceAll("{film}",p.library[0]?.title||"your film").replaceAll("{who}",(PCO.head.find(x=>x[0]===k)?.[1]||"head").toLowerCase()).replaceAll("{hname}",h?.n||"them")};
function pcoCoEvent(p,e){const k=e.id==="poach"?pick(Object.keys(p.heads)):null,cost=o=>o.pay?" · costs "+money(px(o.pay)):o.raise?" · fee +30%":o.money?" · earns "+money(px(o.money)):"";
 queueP({kind:"pcop",ctx:{id:"co",ev:e.id,k},cat:p.name,title:pcoCoFill(e.t,p,k),tone:"friend",text:pcoCoFill(e.x,p,k),rows:e.c.map(x=>{const n=x[2]>=100?100:Math.max(5,Math.min(95,Math.round(x[2]+(castStat(x[1])-50)/3)));return[x[0],(n<100?n+"% chance":"Certain")+cost(x[3])+(x[5]?.pay?" · if it fails, "+money(px(x[5].pay)):"")]}),choices:opts(...e.c.map(x=>{const n=Math.max(x[3]?.pay||0,x[5]?.pay||0);return x[0]+(n>0?" · "+(x[3]?.pay?"":"up to ")+money(px(n)):"")}))})}
function pcoRedPrompt(p){const need=-p.cash,lib=p.library.reduce((n,f)=>n+pcoLeft(f),0),sale=Math.round(lib*.6);
 queueP({kind:"pcop",ctx:{id:"red"},cat:p.name,title:"The company is out of money",tone:"friend",text:p.name+" owes "+money(need)+". Payroll is on Friday.",rows:[["Your money",money(Math.max(0,C().money))],["Film library would fetch",money(sale)]],choices:opts(["Pay it yourself · "+money(need),C().money>=need],["Sell the film library",sale>=need],"Close the company")})}

// ---- Answers ----
function pcoResolve(q,i){const c=C(),p=c.pco,x=q.ctx;if(!p)return;const done=(title,body,tone,rows,meters)=>{write(body);S.verdict={kicker:"Production",title,tone:tone||"",rows,meters:meters||[["Company reputation",p.rep]],icon:"film",art:null}};
 const j=x.j!=null&&pcoProj(x.j);
 if(x.id==="set"){const e=PCO.ev.find(k=>k.id===x.ev),o=e?.c[i];if(!j||!o||j.stage==="dev")return;const n=pcoEvOdds(p,e,o),ok=ch(n/100),fx=ok?o[3]:o[5],rows=[];
  rows.push(...pcoApplyFx(p,j,fx));const w=pcoRun(p,j);if(w&&x.tip!=null)w.loyal=clamp(w.loyal+(i===x.tip?2:-3));
  return done(ok&&n<100?"It worked":ok?"Back to work":"Trouble on set",pcoFill(ok?o[4]:o[6],j),ok?"yes":"no",rows,[["Crew morale",j.mor]])}
 if(x.id==="lotbuy"){const l=pcoLot(p,x.l);if(!l||pcoOnLot(p,l).some(s=>s.job))return;if(i!==0)return done("Not for sale","You keep the lot.","");pcoSellLot(p,l,x.n);return done("Sold",money(x.n)+" goes to the company account.","yes")}
 if(x.id==="screen"){if(!j||j.stage!=="cut")return;const text=pcoLock(p,j,i);
  return done("Picture locked",text+" Choose how "+j.title+" meets the public from "+p.name+".",i===1?"yes":"",[["Next","Release plan"]],[["Quality",j.res]])}
 if(x.s)return pcoTvAnswer(p,x,i,done);
 if(x.w)return pcoStaffAnswer(p,x,i,done);
 if(x.id==="date"){if(!j||j.stage!=="ready"||i===0&&j.fin.pre)return;if(i===2){j.buzz-=4;if(j.fin.loan){j.debt=Math.round((j.debt??j.fin.loan*1.12)*1.08)}return done("Still waiting",j.title+" stays on the shelf. Buzz fades.","no",[["Buzz","−4"]])}
  const r=pcoRelease(p,j,i,0,1);write(r.body);return}
 if(x.id==="award"){const cost=px([3e6,4e5,0][i]);p.cash-=cost;const odds=Math.max(6,Math.min(75,Math.round((x.q-70)*1.8+[26,14,6][i]))),win=ch(odds/100);if(win){p.wins++;pcoRep(p,12);add("mood",14);const f=p.library.find(k=>k.title===x.t);if(f){f.tail=Math.round(f.tail*1.25);f.won=1}}else{pcoRep(p,3);add("mood",-2)}
  return done(win?"Best Picture!":"Not this time",win?x.t+" won Best Picture. You walked up to collect it as its producer.":x.t+" lost Best Picture. The nomination still counts.",win?"yes":"no",cost?[["Campaign",money(cost)]]:undefined)}
 if(x.id==="co"){const e=PCO.co.find(k=>k.id===x.ev),o=e?.c[i];if(!o)return;const n=o[2]>=100?100:Math.max(5,Math.min(95,Math.round(o[2]+(castStat(o[1])-50)/3))),ok=ch(n/100),fx=ok?o[3]:o[5],rows=[],h=p.heads[x.k],text=pcoCoFill(ok?o[4]:o[6],p,x.k);
  if(fx.pay){p.cash-=px(fx.pay);rows.push(["Cost",money(px(fx.pay))])}if(fx.money){p.cash+=px(fx.money);rows.push(["Earned",money(px(fx.money))])}if(fx.rep){pcoRep(p,fx.rep);rows.push(["Reputation",(fx.rep<0?"−":"+")+Math.abs(fx.rep)])}if(fx.karma)add("karma",fx.karma);
  if(fx.raise&&h){h.rate=Math.min(.016,Math.round(h.rate*13e4)/1e5);h.min=Math.min(3e4,Math.round(h.min*1.3));rows.push(["New fee",pcoPct(h.rate)])}if(fx.lose)delete p.heads[x.k];if(fx.stall){for(const k of p.projects)if(k.stage==="dev")k.made++;p.stall=c.age}
  return done(pcoCoFill(e.t,p,x.k),text,ok?"yes":"no",rows)}
 if(x.id==="red"){const need=-p.cash;if(need<=0)return;if(i===0&&c.money>=need){c.money-=need;p.cash=0;return done("You covered it","You paid "+money(need)+" of "+p.name+"'s bills from your own pocket.","")}
  if(i===1){const sale=p.library.reduce((n,f)=>n+Math.round(pcoLeft(f)*.6),0);if(sale>=need){p.cash+=sale;for(const f of p.library){f.lib=(f.lib||0)+Math.round(pcoLeft(f)*.6);f.tail=0;f.keep=0}return done("Library sold","The rights to your old films went for "+money(sale)+".","no")}}
  pcoClose();S.verdict={kicker:"Production",title:"The company closed",tone:"no",icon:"film",art:null};return}}
function pcoClose(){const c=C(),p=c.pco;if(!p)return 0;const lib=Math.round((p.library.reduce((n,f)=>n+pcoLeft(f),0)+pcoShows(p).reduce((n,s)=>n+pcoTvLeft(s),0))*.6),out=Math.max(0,p.cash+lib);c.money+=out+(p.cash+lib>=0?(p.sets||[]).reduce((n,s)=>n+pcoSetSale(s),0)+(p.lots||[]).reduce((n,l)=>n+pcoLotSale(l),0):0);write(p.name+" closed after "+p.released+" release"+(p.released===1?"":"s")+"."+(out?" You walked away with "+money(out)+".":""));(c.pcoPast||(c.pcoPast=[])).push({name:p.name,released:p.released,hits:p.hits,flops:p.flops,wins:p.wins});c.pco=null;return out}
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
 h+=sec("Projects ("+p.projects.length+" of "+pcoSlots(p)+")")+p.projects.map(j=>pcoGo("pcoproj|"+j.id,j.title,j.genre+" · "+pcoStageName(p,j))).join("")
  +pcoGo("pcofind","Find a Project",p.projects.length>=pcoSlots(p)?"Your slate is full":"Scripts, books and writers",{off:p.projects.length>=pcoSlots(p)});
 h+=sec("The company")+pcoGo("pcotv","Television",pcoLive(p).length?pcoLive(p).length+" show"+(pcoLive(p).length===1?"":"s")+" running or in the works":"Make shows for streamers and networks")+pcoGo("pcostaff","Producers",pcoStaff(p).length?pcoStaff(p).length+" on staff":"Hire someone to run films")+pcoGo("pcosets","Sets and Crew",pcoSets(p).length?pcoSets(p).length+" set"+(pcoSets(p).length===1?"":"s"):"Build, store and rework sets")+pcoGo("pcodepts","Departments",Object.keys(p.heads).length+" of "+PCO.head.length+" heads hired")+pcoGo("pcolib","Film Library",p.library.length?p.library.length+" film"+(p.library.length===1?"":"s"):"Nothing released yet",{off:!p.library.length})
  +pcoRow("in","Put Money In",money(c.money)+" of your own",{off:c.money<px(1000)})+pcoRow("out","Pay Yourself",p.cash>0?"Take money out of the company":"The account is empty",{off:p.cash<=0})+pcoRow("close","Close the Company","Sell the library and take what's left");
 return{title:"Production Company",html:h}}
function pcoFindScreen(){const c=C(),p=c.pco;if(!p||pcoStop())return pcoScreen();const m=pcoMarket(),d=c.dir,mine=(d?.scripts||[]).filter(s=>!s.tv&&!s.deal);
 let h=card(null,il("Company bank account",money(p.cash)))+sec("Scripts for sale")+m.scripts.filter(s=>!s.gone).map(s=>pcoRow("script|"+s.k,s.title,s.genre+" · "+PCO.size[s.size]+" · "+money(s.price)+(s.hot?" · bidding war":""),{bar:s.est})).join("");
 h+=sec("Rights to adapt")+m.books.filter(s=>!s.gone).map(s=>pcoRow("book|"+s.k,s.title,s.type+" · "+s.genre+" · option "+money(s.option))).join("");
 h+=sec("Your own idea")+pcoRow("commission","Hire a Writer","Pick the genre, the size and who writes it");
 if(mine.length)h+=sec("Scripts you wrote")+mine.map(s=>pcoRow("mine|"+s.id,s.title,s.genre+" · "+PCO.size[s.tier]+" · free",{bar:s.q})).join("");
 return{title:"Find a Project",html:h}}
function pcoProjScreen(id){const p=C().pco,j=p&&pcoProj(id);if(!j||pcoStop())return pcoScreen();const dev=j.stage==="dev",x=j.id;
 let h=card(j.title,'<div class="muted">'+esc(j.line)+'</div>'+il("Genre",j.genre)+il("Scale",PCO.size[j.size])+il("Usual budget",money(j.need))+(j.fr?il("Fans expect","critics about "+j.fr.q):"")+(j.script?statRow("Script",j.script):il("Script","Not written yet"))+(j.option?il("Option runs out","in "+Math.max(0,2-(C().age-j.made))+" yr"):""));
 if(dev){
  if(!j.script)h+=pcoRow("adapt|"+x,"Hire a Screenwriter","Turn the "+j.src.toLowerCase()+" into a script");
  else h+=pcoRow("rewrite|"+x,"Order a Rewrite",j.drafts>=3?"It's as good as it will get":"Draft "+(j.drafts+1)+" so far",{off:j.drafts>=3});
  h+=sec("People")+pcoRow("director|"+x,j.dir?j.dir.n:"Hire a Director",j.dir?"Director · "+money(j.dir.fee):"Nobody yet",{off:!j.script,bar:j.dir?(j.dir.self?dirYou(dirD(),j.genre):j.dir.look):null});
  h+=j.cast.map((m,i)=>pcoRow((m.a?"fire|":"cast|")+x+"|"+i,m.a?m.a.n:"Cast the "+m.role.toLowerCase(),m.a?m.role+" · "+money(m.a.pay):"Nobody yet",{off:!j.dir,bar:m.a?m.a.perf:null})).join("");
  const w=pcoRun(p,j),s=pcoSetOf(j);h+=sec("Producer")+(w?pcoRow("takeBack|"+x,w.n+" is running it","Tap to take it back · aim: "+PCO_BRIEF[j.brief??0][0].toLowerCase(),{bar:w.skill}):pcoRow("hand|"+x,"Hand to a Producer",!j.script?"Needs a script first":j.orphan?j.orphan+" left. Pick someone new":"They put the package together",{off:!j.script}))
   +sec("How it's made")+pcoRow("styleAsk|"+x+"|look","The Look",PCO_LOOK.filter(k=>pcoShown(j,k)).map(k=>PCO_OPT[k][1][pcoOpts(j)[k]][0]).slice(0,2).join(" · "))+pcoRow("styleAsk|"+x+"|film","The Film",PCO_OPT.rate[1][pcoOpts(j).rate][0]+" · "+PCO_OPT.len[1][pcoOpts(j).len][0].toLowerCase())
   +(pcoOpts(j).place===1?pcoRow("jobSet|"+x,"The Set",s?pcoSetName(s)+(s.left?" · ready at age "+pcoReadyAge(s.left):" · reserved"):"Renting one. Or build your own"):"");
  h+=sec("Production")+pcoRow("loc|"+x,"Where to Shoot",PCO.loc[j.loc][0]+(PCO.loc[j.loc][1]?" · "+Math.round(PCO.loc[j.loc][1]*100)+"% back":""))
   +pcoRow("budget|"+x,"Production Budget",j.budget?money(j.budget):"Not set",{off:!j.dir||j.cast.some(m=>!m.a)})
   +pcoRow("split|"+x,"Department Budgets",j.alloc?"Craft rating "+pcoCraft(p,j)+"/100":"Not split yet",{off:!j.budget,bar:j.alloc?pcoCraft(p,j):null})
   +pcoRow("money|"+x,"Financing",j.budget?"You pay "+money(pcoOwnPart(j)):"Set the budget first",{off:!j.budget});
  const why=pcoReady(p,j);h+=sec("Start")+pcoRow("green|"+x,"Greenlight",why||"Spend "+money(pcoOwnPart(j))+" and start filming",{off:!!why})+pcoRow("drop|"+x,"Drop the Project","What you've spent is gone");
 }else{h+=card("The film",il("Director",j.dir.n)+il("Starring",j.cast.map(m=>m.a.n).slice(0,2).join(", "))+il("Budget",money(j.budget))+il("Your money in it",money(j.mine+j.sunk))+(j.stage==="shoot"?statRow("Crew morale",j.mor):statRow("Quality",j.res)));
  if(j.stage==="ready")h+=pcoRow("release|"+x,"Release Plan","Sell it, or put it in theaters");
  else if(j.stage==="cut")h+=pcoRow("see|"+x,"The Test Screening","It tested at "+j.test+" of 100. Decide the final cut.",{bar:j.test});
  else h+=card(null,j.stage==="shoot"?"The cameras are rolling. Age up to see how it goes.":"The audience cards are on your desk. Age up to answer.")}
 return{title:j.title,html:h}}
function pcoDeptsScreen(){const p=C().pco;if(!p||pcoStop())return pcoScreen();
 return{title:"Departments",html:card(null,'<div class="muted">Heads are paid for each film out of its budget. An empty chair is filled by freelancers, who rate 40 of 100. Your heads get better with every film.</div>')+pcoRow("crew","Staff Every Empty Chair","Hire a whole crew at one level")
  +PCO.head.map(([k,name,what])=>{const h=p.heads[k];return pcoRow("head|"+k,name,h?h.n+" · "+pcoPct(h.rate):what,{bar:h?h.skill:null})}).join("")}}
function pcoLibScreen(){const p=C().pco;if(!p)return pcoScreen();
 return{title:"Film Library",html:p.library.map(f=>pcoGo("pcofilm|"+f.id,f.title,"Age "+f.age+" · "+f.genre+" · "+(f.blow?"phenomenon":f.hit?"hit":f.flop?"flop":"broke even")+(f.won?" · Best Picture":""),{bar:f.pop})).join("")||card(null,"Nothing released yet.")}}

// ---- Taps ----
function pcoAction(cmd,v){v=v||{};return act(0,()=>{
 const c=C(),[op,a1,a2,a3]=String(cmd).split("|"),stop=pcoStop();if(stop)return pcoNo(stop);let p=c.pco;const N=(k,lo,hi,d=lo)=>Math.max(lo,Math.min(hi,Math.round(+(v[k]??d))||0));
 if(p&&PCO_OPS[op])return PCO_OPS[op](p,a1,a2,v,a3);
 const meddle=()=>{const j=p&&pcoProj(a1),w=j&&pcoRun(p,j);if(w&&j.meddled!==c.age){j.meddled=c.age;w.loyal=clamp(w.loyal-4)}};if(["hireDir","pick","self","fire","locDo","budgetDo","splitDo"].includes(op))meddle();
 if(op==="start"||op==="startDo"){if(p)return pcoNo("You already have a company.");if(pcoName()<12)return pcoNo("Nobody in film knows you yet. Act, direct or sell a script first.");if(c.money<pcoCost())return pcoNo("You need "+money(pcoCost())+".");
  if(op==="start")return pcoAsk("Open a Company","An office, a lawyer and your name on the door.",[["Costs",money(pcoCost())],["Yearly bills",money(px(6e4))],["Your name in film",pcoName()+"/100"]],[["Open it · "+money(pcoCost()),"startDo"],["Never mind","cancel"]],{form:[{type:"text",id:"pn",label:"Company name",val:c.last+" Pictures",max:28}]});
  c.money-=pcoCost();const name=String(v.pn||"").trim().slice(0,28)||c.last+" Pictures";p=pcoNew(name);write("You opened "+name+".");return pcoDone("Open for business",name+" is yours. Put money in, then find your first project.","yes",{started:1})}
 if(!p)return pcoNo("You don't have a company.");
 if(op==="in"||op==="inDo"){const hi=Math.floor(c.money);if(hi<px(1000))return pcoNo("You have nothing to put in.");
  if(op==="in")return pcoAsk("Put Money In","Move your own money into "+p.name+".",[["Your money",money(c.money)],["In the company",money(p.cash)]],[["Move it","inDo"],["Never mind","cancel"]],{form:[{type:"range",id:"pf1",label:"Amount",min:px(1000),max:hi,step:1,log:1,val:Math.max(px(1000),Math.round(hi/2))}]});
  const n=N("pf1",0,hi);c.money-=n;p.cash+=n;p.put=(p.put||0)+n;return pcoDone("Invested",p.name+" now has "+money(p.cash)+".")}
 if(op==="out"||op==="outDo"){const hi=Math.floor(p.cash);if(hi<=0)return pcoNo("The account is empty.");
  if(op==="out")return pcoAsk("Pay Yourself","Take money out of "+p.name+" as its owner.",[["In the company",money(p.cash)],["Yearly bills",money(pcoOverhead(p))]],[["Take it","outDo"],["Never mind","cancel"]],{form:[{type:"range",id:"pf1",label:"Amount",min:1,max:hi,step:1,log:1,val:Math.max(1,Math.round(hi/4))}]});
  const n=N("pf1",0,hi);p.cash-=n;c.money+=n;p.paid+=n;const back=Math.min(n,p.put||0);p.put=(p.put||0)-back;c.pcoPay=(c.pcoPay||0)+n-back;return pcoDone("Paid","You took "+money(n)+" out of "+p.name+".")}
 if(op==="close"||op==="closeDo"){if(p.projects.some(j=>j.stage!=="dev")||pcoShows(p).some(s=>s.stage==="film"))return pcoNo("Finish what you are filming first.");if(op==="close")return pcoAsk("Close the Company","Sell the film library and shut the doors. You can't undo this.",[["You'd walk away with",money(Math.max(0,p.cash+Math.round((p.library.reduce((n,f)=>n+pcoLeft(f),0)+pcoShows(p).reduce((n,s)=>n+pcoTvLeft(s),0))*.6)))]],[["Close it","closeDo"],["Never mind","cancel"]]);
  const out=pcoClose();return pcoDone("Closed","You walked away with "+money(out)+".","",{closed:1})}
 // ---- Finding a project ----
 const full=p.projects.length>=pcoSlots(p);
 if(["script","scriptDo","book","bookDo","commission","commissionDo","mine","mineDo"].includes(op)){if(full)return pcoNo("Your slate is full. Finish or drop a project first.");const m=pcoMarket();
  if(op==="script"||op==="scriptDo"){const s=m.scripts.find(x=>x.k===a1);if(!s||s.gone)return pcoNo("That script is gone.");
   if(op==="script")return pcoAsk(s.title,s.line+(s.hot?" Other companies want it too.":""),[["Genre",s.genre],["Scale",PCO.size[s.size]],["Usual budget",money(s.need)],["Price",money(s.price)]],[[s.hot?"Offer the asking price · "+Math.max(20,Math.min(80,30+pcoStand(p)))+"% · "+money(s.price):"Buy it · "+money(s.price),"scriptDo|"+s.k+"|0"],...(s.hot?[["Outbid them · "+money(Math.round(s.price*1.6)),"scriptDo|"+s.k+"|1"]]:[]),["Never mind","cancel"]],{cat:"For sale",meters:[["Script, as you read it",s.est]]});
   const price=a2==="1"?Math.round(s.price*1.6):s.price;if(p.cash<price)return pcoNo("The company needs "+money(price)+". Put money in first.");
   if(s.hot&&a2!=="1"&&!ch(Math.max(20,Math.min(80,30+pcoStand(p)))/100)){s.gone=1;return pcoDone("Outbid","A bigger company paid more for "+s.title+".","no")}
   p.cash-=price;s.gone=1;const j=pcoAdd(p,{title:s.title,line:s.line,genre:s.genre,size:s.size,need:s.need,script:s.q,src:"script",sunk:price});return pcoDone("It's yours","You bought "+s.title+" for "+money(price)+".","yes",{proj:j.id})}
  if(op==="book"||op==="bookDo"){const s=m.books.find(x=>x.k===a1);if(!s||s.gone)return pcoNo("Those rights are gone.");
   if(op==="book")return pcoAsk(s.title,s.type+". "+s.line+" Fans already know it.",[["Genre",s.genre],["Usual budget",money(s.need)],["Option now (2 years)",money(s.option)],["Full rights when you film",money(s.price)]],[["Option it · "+money(s.option),"bookDo|"+s.k],["Never mind","cancel"]],{cat:"Rights",meters:[["Built-in fans",Math.round(s.brand*3)]]});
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
 // ---- One project ----
 const j=pcoProj(a1);if(!j)return pcoNo("That project is gone.");const dev=j.stage==="dev";
 if(op==="release"||op==="releaseDo"){if(j.stage!=="ready")return pcoNo("It isn't ready.");const offer=pcoSaleOffer(p,j);
  if(op==="release")return pcoAsk("Release Plan",j.title+" is ready.",[...(j.fin.pre?[]:[["Streamer pays",money(offer)+", they keep it"]]),...(j.fin.pre?[["Abroad","Already sold"]]:[]),["Distributor","Advance "+money(Math.round(pcoAdvance(p,j)*(j.fin.pre?1-pcoAbroad(j):1)))+", takes 30%"],["Yourself","Marketing is yours, so is the rest"]],[...(j.fin.pre?[]:[["Sell to a streamer","releaseDo|"+j.id+"|0"]]),["Use a distributor","releaseDo|"+j.id+"|1"],["Release it yourself · pay the marketing","releaseDo|"+j.id+"|2"],["Never mind","cancel"]],{cat:"Release",meters:[["Quality",j.res]],form:[{type:"select",id:"rw",label:"Opening date",opts:PCO.win.map((w,i)=>[i,w[0]+(w[1].includes(j.genre)?" · suits "+j.genre.toLowerCase():"")]),val:Math.max(0,PCO.win.findIndex(w=>w[1].includes(j.genre)))},{type:"select",id:"rm",label:"Marketing",opts:["Small","Standard","Huge"].map((s,i)=>[i,s+" · "+money(pcoPA(p,j,i))]),val:1}]});
  const route=+a2;if(route===0&&j.fin.pre)return pcoNo("The foreign rights are already sold, so a streamer won't buy it.");const level=N("rm",0,2,1),win=N("rw",0,PCO.win.length-1);if(![0,1,2].includes(route))return pcoNo("That isn't possible.");if(route===2&&p.cash<pcoPA(p,j,level))return pcoNo("Marketing it yourself takes "+money(pcoPA(p,j,level))+" in the company.");
  const r=pcoRelease(p,j,route,win,level),V=r.verdict;S.verdict=null;return R(r.body,true,{kicker:V.kicker,title:V.title,body:r.body,tone:V.tone,art:null,icon:"film",rows:V.rows,meters:V.meters},{title:V.title,released:1})}
 if(!dev)return pcoNo("It's too late to change that.");
 if(op==="drop"||op==="dropDo"){if(op==="drop")return pcoAsk("Drop "+j.title,"Walk away from this project.",[["Already spent",money(j.sunk)]],[["Drop it","dropDo|"+j.id],["Never mind","cancel"]]);const w=pcoRun(p,j);if(w){w.job=null;w.loyal=clamp(w.loyal-8)}pcoFreeSet(p,j);p.projects=p.projects.filter(x=>x!==j);return pcoDone("Dropped",j.title+" is back in a drawer.","",{gone:1})}
 if(op==="adapt"||op==="adaptDo"||op==="rewrite"||op==="rewriteDo"){const re=op.startsWith("rewrite");if(re?!j.script||j.drafts>=3:!!j.script)return pcoNo(re?"There's nothing left to fix.":"It already has a script.");if(p.stall===c.age)return pcoNo("The writers are on strike.");
  if(op==="adapt"||op==="rewrite")return pcoAsk(re?"Order a Rewrite":"Hire a Screenwriter",re?"A new draft usually helps. Sometimes it makes things worse.":"Turn the "+j.src.toLowerCase()+" into something you can film.",PCO.writer.map((w,t)=>[w[0],money(pcoWriterFee(t,j.size))]),[...PCO.writer.map((w,t)=>[w[0]+" · "+money(pcoWriterFee(t,j.size)),op+"Do|"+j.id+"|"+t]),["Never mind","cancel"]],{cat:"Development",meters:re?[["Script",j.script]]:[]});
  const t=+a2;if(!PCO.writer[t])return pcoNo("That writer is busy.");const fee=pcoWriterFee(t,j.size);if(p.cash<fee)return pcoNo("The company needs "+money(fee)+".");p.cash-=fee;j.sunk+=fee;const was=j.script,nu=pcoDraft(p,t);
  if(re){j.drafts++;const gain=nu>was?Math.max(2,Math.round((nu-was)*.5)):ch(.25)?-3:1;j.script=Math.max(15,Math.min(96,was+gain))}else j.script=nu;
  return pcoDone(j.script<was?"A worse draft":"New pages",j.script<was?"The writer cut the best scene.":re?"The draft is tighter.":"You have a script.",j.script<was?"no":"yes",{rows:[["Writer",money(fee)]],meters:[["Script",j.script]]})}
 if(op==="director"||op==="hireDir"){if(!j.script)return pcoNo("Directors want a script first.");const L=pcoDirPool(p,j);
  if(op==="director"){if(j.dir)return pcoAsk(j.dir.n,(j.dir.self?"You're directing it yourself.":j.dir.kind+". "+PCO.style[j.dir.style][1]+"."),[["Fee",money(j.dir.fee)]],[["Replace","hireDir|"+j.id+"|drop"],["Keep","cancel"]],{cat:"Director"});
   return pcoAsk("Hire a Director","A first-timer is cheap and a gamble. Now and then one is brilliant.",L.map(x=>[x.n,x.kind+" · "+PCO.style[x.style][0]+" · "+money(x.fee)]),[...L.map((x,i)=>[x.n+" · "+pcoDirOdds(p,j,x)+"% yes","hireDir|"+j.id+"|"+i]),...(pcoCanDirect(j)?[["Direct it yourself","hireDir|"+j.id+"|me"]]:[]),["Never mind","cancel"]],{cat:"Director"})}
  if(a2==="drop"){j.dir=null;j.alloc=null;return pcoDone("Parted ways","The chair is open again.","")}
  if(j.dir)return pcoNo("You have a director.");
  if(a2==="me"){if(!pcoCanDirect(j))return pcoNo("You can't direct this one: learn directing first, or finish the film you're directing.");j.dir={n:c.first+" "+c.last,self:1,kind:"You",skill:dirD().skill,look:dirD().skill,fame:pcoName(),style:5,fee:0};add("stress",8);return pcoDone("You're directing","You took the chair yourself.")}
  const x=L[+a2];if(!x)return pcoNo("They're not available.");if(!ch(pcoDirOdds(p,j,x)/100)){L.splice(+a2,1);return pcoDone("They passed",x.n+"'s agent says they aren't available.","no")}
  j.dir=x;j.alloc=null;return pcoDone(x.n+" is directing","Signed for "+money(x.fee)+". "+PCO.style[x.style][1]+".")}
 if(op==="cast"||op==="pick"||op==="offer"||op==="self"||op==="fire"||op==="fireDo"){const i=+a2,m=j.cast[i];if(!m||!j.dir)return pcoNo("Hire a director first.");
  if(op==="fire")return pcoAsk(m.a.n,m.role+" in "+j.title+".",[["Pay",money(m.a.pay)]],[["Recast","fireDo|"+j.id+"|"+i],["Keep","cancel"]],{cat:"Casting",meters:[["Performance",m.a.perf],["Fame",m.a.fame]]});
  if(op==="fireDo"){if(!m.a)return pcoNo("Nobody has that part.");const n=m.a.n;m.a=null;j.alloc=null;return pcoDone("Recast",n+" is off the film.","")}
  if(m.a)return pcoNo("That part is filled.");const L=pcoCastPool(p,j,i);
  if(op==="cast")return pcoAsk("Cast the "+m.role,j.title+" · "+j.genre,L.map(x=>[x.n,"skill "+x.skill+" · fame "+x.fame+" · "+money(x.ask)]),[...L.map((x,k)=>[x.n,"pick|"+j.id+"|"+i+"|"+k]),...(pcoCanStar()&&!j.cast.some(y=>y.a?.self)?[["Play it yourself","self|"+j.id+"|"+i]]:[]),["Never mind","cancel"]],{cat:"Casting"});
  if(op==="self"){if(!pcoCanStar()||j.cast.some(y=>y.a?.self))return pcoNo("You can't take this part.");const a=c.actor;m.a={n:c.first+" "+c.last,self:1,skill:a.skill,fame:fame(),quirk:"steady",pay:0,perf:clamp(Math.round(a.skill*.8)+ri(0,10))};add("stress",8);delete j.pool[i];yrBump("screenRole");return pcoDone("You're in it","You cast yourself.")}
  const x=L[+a3];if(!x)return pcoNo("They're not available.");
  if(op==="pick")return pcoAsk(x.n,(x.pid?"You two know each other. ":"")+m.role+" in "+j.title+".",[["Age",x.age],["Wants",money(x.ask)],["Known for",DIR.quirk.find(q=>q[0]===x.quirk)[1]]],[...[1,0,2].map(k=>[["Offer 20% less: ","Offer ","Offer 25% more: "][k===1?1:k?2:0]+money(pcoOffer(x,k))+" · "+pcoYes(p,j,x,k)+"%","offer|"+j.id+"|"+i+"|"+a3+"|"+k]),["Never mind","cancel"]],{cat:"Casting",meters:[["Skill",x.skill],["Fame",x.fame]]});
  const k=+String(cmd).split("|")[4];if(!(k>=0&&k<3))return pcoNo("Make an offer.");if(!ch(pcoYes(p,j,x,k)/100)){L.splice(+a3,1);return pcoDone("They said no",x.n+" passed on the part.","no",{pickAgain:1})}
  pcoSign(p,j,i,x,pcoOffer(x,k));j.alloc=null;return pcoDone(x.n+" is in","Signed for "+money(m.a.pay)+".")}
 if(op==="loc"||op==="locDo"){if(op==="loc")return pcoAsk("Where to Shoot","Rebates come back at release. A country that suits the story looks better.",[["Now",pcoPlace(j.loc)],["Suits this story",PCO.loc.map((l,i)=>i&&pcoSuits(i,j.genre)?l[0]:"").filter(Boolean).slice(0,4).join(", ")||"Anywhere near home"]],[["Choose","locDo|"+j.id],["Never mind","cancel"]],{cat:"Locations",form:[{type:"select",id:"pl",label:"Shoot in",val:j.loc,opts:PCO.loc.map((l,i)=>[i,pcoPlace(i)+(l[1]?" · "+Math.round(l[1]*100)+"% back":"")+(pcoSuits(i,j.genre)?" · suits it":"")])}]});
  j.loc=Math.max(0,Math.min(PCO.loc.length-1,+(v.pl??a2)||0));{const s=pcoSetOf(j);if(s&&(s.loc||0)!==j.loc)pcoFreeSet(p,j)}return pcoDone("Location set",j.title+" will shoot "+(j.loc?"in "+PCO.loc[j.loc][0]:"at home")+".")}
 if(op==="budget"||op==="budgetDo"){if(!j.dir||j.cast.some(m=>!m.a))return pcoNo("Sign your director and cast first.");let lo=Math.ceil((pcoATL(j)/.8+j.need*.15)/1000)*1000;while(lo*.8<pcoATL(j)+pcoCrew(p,lo))lo=Math.ceil(lo*1.1/1000)*1000;const hi=Math.max(lo*2,j.need*2);
  if(op==="budget")return pcoAsk("Production Budget","The whole cost of making it. Marketing comes later.",[["Films like this cost","about "+money(j.need)],["Director and cast",money(pcoATL(j))],["Department heads",money(pcoCrew(p,j.budget||j.need))],["Insurance and bond","4%"]],[["Set it","budgetDo|"+j.id],["Never mind","cancel"]],{cat:"Money",form:[{type:"range",id:"pf1",label:"Budget",min:lo,max:hi,step:1000,val:Math.max(lo,Math.min(hi,j.budget||j.need))}]});
  j.budget=N("pf1",lo,hi,j.need);j.alloc=null;j.fin={inv:0,loan:0,pre:0};return pcoDone("Budget set",money(j.budget)+". Now split it between the departments.")}
 if(op==="split"||op==="splitDo"){if(!j.budget)return pcoNo("Set the budget first.");const left=pcoLeft_(j);
  if(op==="splitDo"){let t=0;j.alloc=PCO.group.map((_,i)=>{const x=Math.min(Math.max(0,Math.min(100,Math.round(+v["sp"+i]||0))),100-t);t+=x;return Math.floor(left*x/100)});return pcoDone("Budgets approved",money(left-pcoSpent(j))+" is held back for surprises.","yes",{meters:PCO.group.map((g,i)=>[["Sets","Camera","Effects","Sound","Editing"][i],pcoDeptRate(p,j,i)])})}
  const cur=j.alloc?j.alloc.map(x=>left?Math.round(x/left*100):0):PCO.want[j.genre].map(w=>Math.round(w*.88));
  return pcoAsk("Department Budgets",j.genre+" needs: "+PCO.group.map((g,i)=>[i,PCO.want[j.genre][i]]).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([i])=>PCO.group[i][0].toLowerCase()).join(", then ")+".",[["To split",money(left)]],[["Approve","splitDo|"+j.id],["Never mind","cancel"]],{cat:"Money",form:[{type:"split",id:"sp",label:"Held back for surprises",total:left,rate:1,items:PCO.group.map((g,i)=>[g[0],cur[i],pcoCares(j,i)])}]})}
 if(op==="money"||op==="moneyDo"){if(!j.budget)return pcoNo("Set the budget first.");const inv=Math.round(j.budget*pcoInvMax(p)/2);
  if(op==="money")return pcoAsk("Financing","Other people's money lowers your risk and your share.",[["Budget",money(j.budget)],["You pay now",money(pcoOwnPart(j))],["Company has",money(p.cash)],["Investors","Up to "+Math.round(pcoInvMax(p)*100)+"%, for a bit less of the earnings"],["Pre-sale","Up to "+money(pcoPreSale(p,j))+", sells foreign rights"],["Bank loan","Up to "+money(pcoLoanMax(j))+" at 12%"]],[["Add investors","moneyDo|"+j.id+"|inv"],["Pre-sell to a distributor","moneyDo|"+j.id+"|pre"],["Take a bank loan","moneyDo|"+j.id+"|loan"],["Pay it all yourself","moneyDo|"+j.id+"|none"],["Never mind","cancel"]],{cat:"Money"});
  const f=j.fin;if(a2==="none")j.fin={inv:0,loan:0,pre:0};else if(a2==="inv")f.inv=f.inv>=pcoInvMax(p)?0:Math.min(pcoInvMax(p),f.inv+pcoInvMax(p)/2);else if(a2==="pre")f.pre=f.pre?0:pcoPreSale(p,j);else if(a2==="loan")f.loan=f.loan?0:pcoLoanMax(j);
  pcoCapFin(j);
  return pcoDone("Financing","You'd pay "+money(pcoOwnPart(j))+".","yes",{rows:[["Investors",Math.round(j.fin.inv*100)+"%"],["Pre-sale",money(j.fin.pre)],["Bank loan",money(j.fin.loan)],["You pay",money(pcoOwnPart(j))]]})}
 if(op==="green"){const why=pcoReady(p,j);if(why)return pcoNo(why+".");const own=pcoOwnPart(j),rights=(j.rights||0),fixed=pcoOverCost(p,j);if(p.cash<own+rights+fixed)return pcoNo("The company needs "+money(own+rights+fixed)+". Put money in or bring in backers.");
  if(a2!=="1")return pcoAsk("Greenlight "+j.title,"Once the cameras roll the money is spent.",[["Budget",money(j.budget)],["You pay now",money(own+rights)],["Company overhead",money(fixed)],["Shoots",PCO.loc[j.loc][0]],["Takes",j.size===3?"Two years":"A year"]],[["Start filming · "+money(own+rights+fixed),"green|"+j.id+"|1"],["Never mind","cancel"]],{cat:"Greenlight",meters:[["Script",j.script],["Craft",pcoCraft(p,j)]]});
  p.cash-=rights;j.sunk+=rights;j.option=0;pcoGreenlight(p,j);add("stress",5);write(p.name+" started filming "+j.title+".");return pcoDone("Rolling",j.title+" is in production. Age up to see how the shoot goes.")}
 return pcoNo("Nothing to do.")})}
/** Dev console. */
function devPco(k){const c=C();if(c.age<18||c.prison)return R("Company shortcuts need age 18 and freedom.",false);
 if(k==="open"){const p=c.pco||pcoNew(c.last+" Pictures");p.rep=Math.max(p.rep,45);p.cash+=px(5e8);return R(p.name+" is open with "+money(p.cash)+".")}
 const p=c.pco;if(!p)return R("Open a company first.",false);
 if(k==="crew"){for(const[id]of PCO.head)p.heads[id]={n:fname("female")+" "+lname(),skill:90,rate:.008,min:1e4,films:0};return R("Every department has a top head.")}
 if(k==="star"){p.rep=95;return R("The company's reputation is 95.")}
 return R("Nothing happened.",false)}

// ===== Creative choices: how a film is made. TV shows use the same list later. =====
// cost is a share of the budget. Each entry: [name, cost, what it does]
const PCO_OPT={
 fx:["Effects",[["Mostly practical",.08,"Looks real and ages well. Slower and riskier"],["Practical with CGI",.035,"A bit of both"],["Fully CGI",0,"Shows anything. Looks cheap if rushed"]]],
 place:["Where it looks like",[["Real locations",0,"Real light, real weather"],["Built sets",.03,"Full control"],["LED wall stage",.025,"Needs a strong effects head"]]],
 cam:["Camera",[["Digital",0,"Quick and clean"],["Real film",.035,"Rich pictures for a skilled crew"],["Giant-screen cameras",.06,"Sells tickets for spectacle"]]],
 color:["Picture",[["Color",0,""],["Black and white",0,"Critics like it. Most viewers don't"]]],
 rate:["Age rating",[["Everyone",0,"Widest audience, fewer sharp edges"],["Teens and up",0,"The middle road"],["Adults only",0,"Total freedom, smaller audience"]]],
 len:["Running time",[["Tight, under 100 min",-.015,"More showings a day"],["About two hours",0,""],["Long, over 150 min",.05,"Great if the script earns it"]]],
 music:["Music",[["Original score",0,""],["Famous composer",.035,"Prestige and buzz"],["Licensed hit songs",.035,"Crowds sing along. Dates quickly"]]],
 ads:["Product placement",[["None",0,""],["A few brands",0,"Pays 5% of the budget"],["Brands everywhere",0,"Pays 13%. Audiences notice"]]]};
const PCO_LOOK=["fx","place","cam","color"],PCO_FILM=["rate","len","music","ads"];
const pcoOpts=j=>j.opt||(j.opt={fx:1,place:0,cam:0,color:0,rate:j.genre==="Family"?0:["Horror","Crime"].includes(j.genre)?2:1,len:1,music:0,ads:0});
const PCO_SPECTACLE=["Action","Sci-fi","Fantasy","Adventure"];
/** Which choices matter for this film. */
function pcoShown(j,k){const g=j.genre;return k==="fx"?PCO.want[g][2]>=10||g==="Family":k==="color"?["Drama","Mystery","Horror","Crime","Western","Thriller","Romance"].includes(g):k==="ads"?j.size>0&&!["Western","Fantasy"].includes(g):true}
/** Items in one list that this film can't use are left out. */
const pcoAllowed=(j,k,i)=>!(k==="place"&&i===2&&j.size<1||k==="cam"&&i===2&&j.size<2);
const pcoStyleShare=j=>{const o=pcoOpts(j);return Object.keys(PCO_OPT).reduce((n,k)=>n+(pcoShown(j,k)&&!(k==="place"&&j.set)?PCO_OPT[k][1][o[k]][1]:0),0)+(j.brief===1?.05:0)+(j.loc?.015:0)+(o.place===0&&!pcoSuits(j.loc,j.genre)?.03:0)};
const pcoStyleCost=j=>Math.round((j.budget||0)*pcoStyleShare(j));
const pcoPlaced=j=>pcoShown(j,"ads")?Math.round(j.budget*[0,.05,.13][pcoOpts(j).ads]):0;
/** What the choices do to the finished film: q critics, pop audience, mult ticket sales, tail later income, tags for the reviewers. */
function pcoStyle(p,j){const o=pcoOpts(j),g=j.genre,spec=PCO_SPECTACLE.includes(g),r=i=>pcoDeptRate(p,j,i),out={q:0,pop:0,mult:1,tail:1,tags:[]},tag=t=>out.tags.push(t);
 if(pcoShown(j,"fx")){if(o.fx===0){const n=(r(0)+r(2))/2;out.q+=(n-64)/7+1;out.tail*=1.14;if(spec&&j.size<2)out.pop-=3;tag(n>=62?"practical":"rubber")}
  else if(o.fx===1){out.q+=(r(2)-62)/13;if(r(2)<45)tag("cgi_bad")}
  else{const n=r(2);out.q+=(n-74)/6;out.tail*=.87;if(spec&&n>=70)out.pop+=4;tag(n>=72?"cgi_good":n<60?"cgi_bad":"cgi_flat")}}
 const fits=pcoSuits(j.loc,g);if(o.place===0){out.q+=fits?2:-3;if(!fits)tag("wrong_place")}else if(o.place===1){const s=pcoSetOf(j);out.q+=(r(0)-62)/14;if(s){if(pcoShared(C().pco,s))out.q-=3;else if(s.lot)out.q+=1;out.q+=(s.q-60)/10+1;if(!(PCO_GLOOK[g]||[]).includes(s.look))out.q-=3;else if(PCO_LAND[j.loc][2].includes(s.look))out.q+=1;if(s.uses>=3){out.q-=3;out.pop-=3;tag("reused_set")}else if(s.q>=70)tag("great_set")}}else{const n=pcoSkill(p,"vfx");out.q+=n>=65?1:-3;if(n<65)tag("led_fake")}
 if(o.cam===1){out.q+=(r(1)-60)/9;out.tail*=1.04;if(r(1)>=65)tag("film_stock")}else if(o.cam===2){out.pop+=spec?5:-1;out.mult*=spec?1.07:.98;if(spec)tag("giant")}
 if(pcoShown(j,"color")&&o.color===1){out.q+=["Drama","Mystery","Crime","Western"].includes(g)?3:1;out.pop-=8;out.mult*=.85;tag("bw")}
 const dark=["Horror","Thriller","Crime"].includes(g);
 if(o.rate===0){out.mult*=1.13;if(dark){out.q-=3;out.pop-=8;tag("tame")}else if(["Drama","Romance","Western"].includes(g))out.q-=1}else if(o.rate===2){out.mult*=.83;if(dark||g==="Drama")out.q+=2.5;if(g==="Family"){out.pop-=15;tag("too_dark")}}
 if(o.len===0){out.mult*=1.02;if(["Drama","Fantasy","Western"].includes(g)||spec&&j.size>=2){out.q-=2.5;out.pop-=2;tag("rushed")}else out.pop+=1}else if(o.len===2){out.mult*=.9;if(j.script>=70){out.q+=2.5;tag("epic")}else{out.q-=4;out.pop-=3;tag("long")}}
 if(o.music===1){out.q+=(pcoSkill(p,"music")-52)/12;tag("score")}else if(o.music===2){out.pop+=["Comedy","Romance","Action","Family"].includes(g)?4:1;out.q-=["Drama","Western","Horror","Mystery"].includes(g)?2:0;out.tail*=.95;tag("songs")}
 if(pcoShown(j,"ads")&&o.ads){if(o.ads===2){out.q-=5;out.pop-=4;tag("ads")}else out.q-=.5}
 return out}
/** The two popups that hold the choices. */
function pcoStylePopup(j,which,cmd="styleDo"){const o=pcoOpts(j),keys=(which==="look"?PCO_LOOK:PCO_FILM).filter(k=>pcoShown(j,k));
 return pcoAsk(which==="look"?"The Look":"The Film",keys.map(k=>PCO_OPT[k][1][o[k]]).filter(x=>x[2]).slice(0,2).map(x=>x[0]+": "+x[2].toLowerCase()+".").join(" "),[["Extra cost now",money(pcoStyleCost(j))+(j.budget?"":" · set the budget first")]],[["Save",cmd+"|"+j.id+"|"+which],["Never mind","cancel"]],{cat:"Creative choices",form:keys.map(k=>({type:"select",id:"o_"+k,label:PCO_OPT[k][0],val:o[k],opts:PCO_OPT[k][1].map((x,i)=>[i,x[0]+(x[1]?" · "+(x[1]>0?"+":"−")+(Math.abs(x[1])*100).toFixed(1)+"% cost":"")]).filter(([i])=>pcoAllowed(j,k,i))}))})}

// ===== Staff producers: they run one project each. In television the same people are showrunners. =====
const PCO_TASTE=[["Crowd-pleasers",{fx:1,rate:1,len:0,ads:1,music:2}],["Awards hopefuls",{fx:0,len:2,music:1,cam:1,ads:0}],["Penny pinchers",{fx:2,ads:1,cam:0,music:0,len:0,place:0}],["Craft first",{fx:0,cam:1,music:1,place:1}],["Big spectacle",{fx:1,cam:2,place:2,music:0,rate:1}]];
const PCO_BRIEF=[["Play to the crowd","More buzz, less art"],["Make it great","Better film, 5% dearer"],["Bring it in cheap","Fewer overruns, plainer film"]];
const pcoStaff=p=>p.staff||(p.staff=[]);
const pcoMan=(p,id)=>pcoStaff(p).find(w=>w.id===+id);
const pcoRun=(p,j)=>j.w?pcoMan(p,j.w):null;
const pcoRate_=w=>px(Math.round(8e4*Math.exp((w.skill-35)/24)/1e3)*1e3);
const pcoReach=w=>w.skill>=74?3:w.skill>=58?2:1;
const pcoRankOf=w=>w.skill>=74?"Senior producer":w.skill>=58?"Producer":"Junior producer";
const pcoSlots=p=>pcoMax(p)+Math.min(pcoStaff(p).length,[1,3,5][pcoLevel(p)]);
const pcoFreeMen=(p,j)=>pcoStaff(p).filter(w=>!w.job&&!pcoShows(p).some(s=>s.w===w.id&&s.stage!=="ended")&&j.size<=pcoReach(w));
function pcoNewMan(p,lo,hi){const g=ch(.5)?"male":"female",skill=ri(lo,hi),likes=[pick(pcoGenres())];while(likes.length<2){const x=pick(pcoGenres());if(!likes.includes(x))likes.push(x)}
 return{id:++p.sid,n:fname(g)+" "+lname(),g,age:ri(27,58),skill,rep:clamp(skill-ri(8,25)),likes,taste:ri(0,PCO_TASTE.length-1),pay:0,share:0,loyal:50,films:0,hits:0,flops:0,job:null,past:[0,1].map(()=>{const G=pick(likes),q=clamp(skill+ri(-22,14));return[pcoStory(G,new Set())[0],q,clamp(q+ri(-14,14))]})}}
function pcoTalent(p){const c=C();if(p.talent?.age===c.age)return p.talent.list;const st=pcoStand(p);p.talent={age:c.age,list:[pcoNewMan(p,30,52),pcoNewMan(p,45,64),pcoNewMan(p,58,76),st>=45?pcoNewMan(p,72,90):pcoNewMan(p,50,70)]};return p.talent.list}
const pcoJoinOdds=(p,w,pay)=>{const r=pay/Math.max(1,pcoRate_(w));return r<=0?0:Math.max(0,Math.min(97,Math.round(72+Math.min(25,(r-1)*45)-Math.max(0,1-r)*160+(pcoStand(p)-w.rep)*.5+(C().st.charm-50)*.2)))};
/** A slider that keeps growing: set it at the end and the next time it reaches further. */
const pcoPayMax=(w,pay)=>Math.max(pcoRate_(w)*3,pay*3);
const pcoPayForm=(w,pay,label="Salary a year")=>({type:"range",id:"pf1",label,min:0,max:pcoPayMax(w,pay),step:1000,val:pay});
function pcoDropMan(p,w){const j=w.job&&p.projects.find(x=>x.id===w.job);if(j){delete j.w;j.orphan=w.n}p.staff=p.staff.filter(x=>x!==w);return j}
function pcoTakeBack(p,j){const w=pcoRun(p,j);if(w){w.job=null;w.loyal=clamp(w.loyal-10)}delete j.w;delete j.brief}
/** A producer's eye: good ones see the best option, weak ones guess. */
const pcoSees=(w,list,score)=>list.slice().sort((a,b)=>score(b)+ri(-1,1)*0-score(a))[ch(w.skill/110)?0:ri(0,list.length-1)];
/** They put the package together: director, cast, location, look and budget lines. The greenlight stays with you. */
function pcoPackage(p,j,w,budget){const blur=()=>ri(-1,1)*(100-w.skill)/3;j.budget=budget;j.alloc=null;j.fin=j.fin||{inv:0,loan:0,pre:0};
 const o=pcoOpts(j),T=PCO_TASTE[w.taste][1];for(const k in T)if(pcoAllowed(j,k,T[k]))o[k]=T[k];if(w.skill<50)for(const k of Object.keys(PCO_OPT))if(ch(.18)){const i=ri(0,PCO_OPT[k][1].length-1);if(pcoAllowed(j,k,i))o[k]=i}
 if(!j.dir){const L=pcoDirPool(p,j).filter(x=>x.fee<=budget*.12),A=(L.length?L:[pcoDirPool(p,j)[0]]).map(x=>[x,x.look+blur()]).sort((a,b)=>b[1]-a[1]);j.dir=(A.find(([x])=>ch(pcoDirOdds(p,j,x)/100))||[pcoDirPool(p,j)[0]])[0]}
 j.cast.forEach((s,i)=>{if(s.a)return;const L=pcoCastPool(p,j,i).filter(x=>x.ask<=budget*(i?.08:.14)),A=(L.length?L:[pcoCastPool(p,j,i).slice().sort((a,b)=>a.ask-b.ask)[0]]).map(x=>[x,x.skill+x.fame*(j.brief===0?.5:.2)+blur()]).sort((a,b)=>b[1]-a[1]);
  const got=(A.find(([x])=>ch(pcoYes(p,j,x,1)/100))||A[A.length-1])[0];pcoSign(p,j,i,got,pcoOffer(got,1))});
 j.loc=w.skill<45?ri(0,PCO.loc.length-1):j.brief===2?3:j.brief===1?4:1;
 j.budget=Math.max(j.budget,pcoBudgetMin(p,j));
 const L=pcoLeft_(j),want=PCO.want[j.genre].map(x=>Math.max(1,x*.9+blur()*.5)),sum=want.reduce((a,b)=>a+b,0),share=Math.min(.96,.9+(w.skill-60)/400);j.alloc=want.map(x=>Math.floor(L*x/sum*share))}
/** The smallest budget that still covers the people already signed. */
function pcoBudgetMin(p,j){let lo=Math.ceil((pcoATL(j)/.75+j.need*.15)/1e3)*1e3;for(let i=0;i<40&&lo*.8<pcoATL(j)+pcoCrew(p,lo);i++)lo=Math.ceil(lo*1.1/1e3)*1e3;return lo}
const PCO_BIG=["injury","director","star","vendor","conduct","investor","set","kid"];
/** What an answer is likely to be worth, for producers choosing on their own. */
function pcoWorthOf(p,j,e,x){const n=pcoEvOdds(p,e,x)/100,v=o=>o?(o.q||0)*2+(o.buzz||0)+(o.mor||0)*.2+(o.rep||0)*2+(o.health||0)*.2+(o.karma||0)*.4-(o.cost||0)*1.5:0;return n*v(x[3])+(1-n)*v(x[5])}
const pcoAdvice=(p,j,e,w)=>e.c.indexOf(pcoSees(w,e.c,x=>pcoWorthOf(p,j,e,x)));
function pcoApplyFx(p,j,fx){const rows=[];for(const[k,v]of Object.entries(fx)){if(!v)continue;if(k==="q"){j.q+=v;if(j.res!=null)j.res=clamp(j.res+v)}else if(k==="buzz")j.buzz+=v;else if(k==="mor")j.mor=clamp(j.mor+v);else if(k==="rep")pcoRep(p,v);else if(k==="cost"){const m=pcoOver(p,j,v);if(m)rows.push(["Money",(m<0?"+":"−")+money(Math.abs(m))]);continue}else add(k,v);rows.push([cap(DIR_FX[k]||k),(v<0?"−":"+")+Math.abs(v)])}return rows}
const pcoReport=(p,t)=>(p.reports||(p.reports=[])).push(t);

/** Salaries, loyalty, growth and the things producers come to you about. */
function pcoStaffYear(p){const c=C(),note=(h,t,tone="")=>tell("work",t,{k:p.name,ic:"film",h,p:63,tone});let asked=false;
 for(const w of pcoStaff(p).slice()){w.age++;const rate=pcoRate_(w),r=w.pay/Math.max(1,rate);p.cash-=w.pay;delete w.bonusAt;
  w.loyal=clamp(w.loyal+(r<1?-Math.round((1-r)*22):Math.min(5,Math.round(Math.log2(Math.max(1,r))*4)))+(w.job?0:-2)+(r>=1&&w.loyal<50?2:0));
  if(ch(w.age>62?(w.age-62)/300:.002)){const j=pcoDropMan(p,w);note("A death in the company",w.n+", your "+pcoRankOf(w).toLowerCase()+", has died."+(j?" "+j.title+" needs someone to run it.":""),"no");continue}
  if(w.pay<=0||w.loyal<18&&ch(.6)){const j=pcoDropMan(p,w);note("A resignation",w.n+" has left"+(w.pay<=0?". Nobody works for nothing.":". The goodbye was short.")+(j?" "+j.title+" needs someone to run it.":""),"no");continue}
  if(asked||c.prison||c.fugitive)continue;
  const ask=id=>{asked=true;pcoStaffPrompt(p,w,id)};
  if(w.skill>=58&&r<1.15&&ch(Math.max(.03,.12+(1-r)*.5-(w.loyal-50)/400)))ask("poach");
  else if(r<.85&&ch(.5))ask("raise");
  else if(w.loyal>=60&&w.films>=2&&!w.dream&&ch(.15))ask("passion");
  else if(w.loyal>=72&&ch(.22)){const m=pcoMarket(),g=pick(w.likes),size=Math.min(pcoReach(w),ri(1,3)),[title,line]=pcoStory(g,pcoUsed(p)),q=clamp(w.skill+ri(-6,14));m.scripts.unshift({k:"w"+w.id+"-"+c.age,title,line,genre:g,size,q,est:q,need:pcoBudgetOf(size),price:Math.round(pcoScriptPrice(size,q)*.5),by:w.n});pcoReport(p,w.n+" brought you a script, "+title+", at half price. It's under Find a Project.")}}}
function pcoStaffPrompt(p,w,id){const rate=pcoRate_(w),base={kind:"pcop",ctx:{id,w:w.id},cat:w.n,tone:"friend",meters:[["Loyalty",w.loyal]]};
 if(id==="poach"){const offer=Math.round(Math.max(rate*1.25,w.pay*1.2)/1e3)*1e3;base.ctx.offer=offer;queueP({...base,title:"A rival wants "+w.n.split(" ")[0],text:"Another studio has offered "+w.n+" "+money(offer)+" a year.",rows:[["You pay now",money(w.pay)],["Their offer",money(offer)]],choices:opts("Match their offer · "+money(offer)+" a year","Ask them to stay for loyalty","Wish them well")})}
 else if(id==="raise")queueP({...base,title:"Can we talk about pay?",text:w.n+" has learned what other producers earn.",rows:[["You pay now",money(w.pay)],["People like them earn",money(rate)]],choices:opts("Pay "+money(rate)+" a year","Offer "+money(Math.round((w.pay+rate)/2))+" a year","Say no")});
 else{const g=w.likes[0],size=Math.min(2,pcoReach(w)),[title,line]=pcoStory(g,pcoUsed(p)),price=Math.round(pcoScriptPrice(size,w.skill)*.5);Object.assign(base.ctx,{title,line,g,size,price});queueP({...base,title:"My passion project",text:w.n+" has wanted to make "+title+" for years. "+line,rows:[["Script",money(price)],["A "+PCO.size[size].toLowerCase()+" "+g.toLowerCase(),"Run by "+w.n.split(" ")[0]]],choices:opts(["Back it · "+money(price),p.cash>=price],"Not this year")})}}
/** Everything that grows when a producer's film comes out. */
function pcoGrow(p,w,j,f){w.films++;if(f.hit)w.hits++;if(f.flop)w.flops++;w.job=null;const up=2+(f.hit?3:0)+(w.loyal>=70?1:0);w.skill=Math.min(97,w.skill+(w.skill>80?Math.ceil(up/3):up));w.rep=clamp(w.rep+(f.hit?9:f.flop?-6:2));w.loyal=clamp(w.loyal+(f.hit?6:f.flop?-5:2));
 const cut=f.profit>0&&w.share?Math.round(f.profit*w.share/100):0;if(cut){p.cash-=cut;w.loyal=clamp(w.loyal+Math.min(6,Math.ceil(w.share/2)))}return cut}

// ===== Sets and the build crew. Sets take real months; a year passes between age-ups. =====
const PCO_LOOKS={city:["City streets",["urban"]],home:["Suburban house",["urban","home"]],period:["Period town",["old","urban"]],medieval:["Medieval village",["old","rural","magic"]],fantasy:["Fantasy kingdom",["magic","old"]],western:["Western town",["old","rural"]],ship:["Spaceship interior",["tech"]],lab:["Laboratory or hospital",["tech","urban"]],mansion:["Old mansion",["old","home"]],jungle:["Jungle temple",["rural","magic"]]};
const PCO_GLOOK={Action:["city","jungle","lab"],"Sci-fi":["ship","lab","city"],Fantasy:["fantasy","medieval","jungle"],Adventure:["jungle","medieval","western"],Horror:["mansion","home","period"],Western:["western","period"],Comedy:["home","city"],Drama:["home","period","city"],Romance:["home","period","city"],Family:["home","fantasy","ship"],Thriller:["city","lab","mansion"],Crime:["city","period","lab"],Mystery:["mansion","period","city"],Medical:["lab","city"]};
PCO_LOOKS.desert=["Desert outpost",["rural","old","tech"]];for(const g of["Adventure","Sci-fi","Western"])PCO_GLOOK[g].push("desert");
/** One row per shooting location: [build cost, build time, the looks its land and crews suit]. */
const PCO_LAND=[[1,1,["city","home"]],[.8,1,["home","city","mansion","period"]],[.9,.95,["city","lab","jungle","ship"]],[.65,1,["period","mansion","medieval","ship"]],[1.2,.9,["ship","lab","period","mansion","fantasy","city"]],
 [.95,1.05,["fantasy","medieval","jungle"]],[.55,1.15,["desert","medieval","western"]],[.65,1.05,["medieval","period","fantasy","mansion"]],[.7,1.15,["desert","ship","western"]],[.9,1,["western","jungle","desert","home"]]];
const pcoPlace=l=>l?PCO.loc[l][0]:"At home";
const pcoSuits=(l,g)=>(PCO_GLOOK[g]||["city"]).some(k=>PCO_LAND[l][2].includes(k));
const PCO_ABROAD=[["Permits were held up",.04,3],["The local crews' union stopped work",.06,2],["The rainy season came early",.05,3],["The exchange rate moved against you",.09,0],["A new government reviewed every foreign production",.03,4]];
const PCO_SETMO=[5,9,14,22],PCO_SETPRICE=[12e4,9e5,5e6,18e6];
/** [name, time, cost, yearly strain on the crew, chance of an accident] */
const PCO_PACE=[["Normal hours",1,1,0,.02],["Overtime",.75,1.25,6,.07],["Around the clock",.6,1.55,14,.16]];
const pcoSets=p=>p.sets||(p.sets=[]);
const pcoSet=(p,id)=>pcoSets(p).find(s=>s.id===+id);
const pcoSetOf=j=>j.set?pcoSet(C().pco,j.set):null;
/** How close two looks are: 1 the same, near 0 nothing alike. */
const pcoSim=(a,b)=>{if(a===b)return 1;const A=PCO_LOOKS[a][1],B=PCO_LOOKS[b][1],both=A.filter(t=>B.includes(t)).length;return Math.max(.05,.85*both/(A.length+B.length-both))};
/** Each country has its own crew experience; your own builders pass on half of theirs. */
const pcoXp=(p,loc=0)=>loc?Math.max(p.siteXp?.[loc]||0,Math.round((p.team?.xp||0)*.5)):p.team?.xp||0;
const pcoTeamWord=x=>x>=75?"Veterans: fast, careful, thrifty":x>=50?"Seasoned: noticeably quicker":x>=25?"Finding their rhythm":"New to each other";
const pcoBusy=(p,but)=>pcoSets(p).filter(s=>s.left>0&&s!==but).length;
/** Months and money for a set, new (from null) or rebuilt from a stored one. */
function pcoQuote(p,size,look,pace,from,loc=from?.loc||0){const P=PCO_PACE[pace],sim=from?pcoSim(from.look,look):0,xp=pcoXp(p,loc),L=PCO_LAND[loc],base=PCO_SETMO[size],grow=from&&size>from.size?(size-from.size)*.25:0;
 const lot=pcoLotAt(p,loc),own=lot&&(!lot.left||lot.adding)&&(from?.lot===lot.id||pcoLotFree(p,lot)>0),work=from?Math.max(.25,1-sim*.7+grow):1,crew=p.team?1-xp*.002:1,split=1+.15*pcoBusy(p);
 return{months:Math.max(2,Math.ceil((own?.9:1)*base*L[1]*Math.max(.5*work,work*P[1]*crew*split))),cost:Math.round((own?.85:1)*px(PCO_SETPRICE[size])*L[0]*(from?Math.max(.2,1-sim*.75+grow):1)*P[2]*(p.team?1-xp*.001:1)/1000)*1000}}
const pcoReadyAge=mo=>C().age+Math.ceil(mo/12);
const pcoWhen=mo=>mo+" months · ready at age "+pcoReadyAge(mo);
function pcoBuild(p,size,look,pace,from,loc=from?.loc||0){const Q=pcoQuote(p,size,look,pace,from,loc);p.cash-=Q.cost;
 const q=clamp(Math.round(46+pcoXp(p,loc)*.25+pcoSkill(p,"art")*.3-[0,3,8][pace]+ri(-6,8)));
 const s=from||{id:++p.sid,uses:0,spent:0};Object.assign(s,{loc,look,size:from?Math.max(from.size,size):size,left:Q.months,pace,q,spent:s.spent+Q.cost,job:null,out:0});if(from&&pcoSim(from.look,look)<.99)s.uses=Math.floor(s.uses*.5);if(!from)pcoSets(p).push(s);return{s,Q}}
const pcoSetName=s=>PCO_LOOKS[s.look][0]+" set";
function pcoFreeSet(p,j){const s=j.set&&pcoSet(p,j.set);if(s)s.job=null;delete j.set}
/** Yearly upkeep. Abroad you also pay someone local to look after it. */
const pcoStore=s=>Math.round(Math.max(px(3000),s.spent*.03)+(s.loc?px(6e4):0));
const pcoSetSale=s=>Math.round(s.spent*.25/Math.sqrt(1+s.uses));
const pcoTeamWage=(p)=>px([2e5,9e5,3e6][pcoLevel(p)]);
/** A year passes for every set and for the crew. */
function pcoSetYear(p){const note=(t,tone="")=>pcoReport(p,t),T=p.team;
 // A film that stopped for any reason lets go of its set and its producer.
 const live=new Set([...p.projects.map(j=>j.id),...pcoLive(p).map(s=>"s"+s.id)]);for(const s of pcoSets(p))if(s.job&&!live.has(s.job))s.job=null;for(const w of pcoStaff(p))if(w.job&&!live.has(w.job))w.job=null;
 for(const s of pcoSets(p).slice()){
  if(s.left>0){const P=PCO_PACE[s.pace];s.left=Math.max(0,s.left-12);
   const xp=pcoXp(p,s.loc);if(s.loc&&ch(.18-xp*.001)){const A=pick(PCO_ABROAD),bill=Math.round(s.spent*A[1]);p.cash-=bill;s.spent+=bill;s.left+=A[2];note(A[0]+" in "+PCO.loc[s.loc][0]+": "+(A[2]?A[2]+" more months and ":"")+money(bill)+".","no")}
   if(ch(Math.max(.03,P[4]-xp*.0008))){const bill=Math.round(s.spent*.08);p.cash-=bill;s.spent+=bill;s.left+=2;if(T)T.loyal=clamp(T.loyal-8);pcoRep(p,-2);note("A worker was hurt building the "+pcoSetName(s).toLowerCase()+". It cost "+money(bill)+".","no")}
   if(ch(Math.max(.04,.2-xp*.0015))){const bill=Math.round(s.spent*ri(4,14)/100),mo=ri(2,5);p.cash-=bill;s.spent+=bill;s.left+=mo;note("The "+pcoSetName(s).toLowerCase()+" ran late and over: "+mo+" more months and "+money(bill)+".","no")}
   if(!s.left){if(s.loc){const x=pcoXp(p,s.loc);(p.siteXp||(p.siteXp={}))[s.loc]=Math.min(100,Math.round(x+(100-x)*.18))}else if(T)T.xp=Math.min(100,Math.round(T.xp+(100-T.xp)*.18));note("The "+pcoSetName(s).toLowerCase()+" is ready.","yes")}}
  else if(!s.job){if(s.out){const fee=ch(.6)?Math.round(s.spent*.1):0;p.cash+=fee;s.earned=(s.earned||0)+fee;if(fee)note("Another company rented your "+pcoSetName(s).toLowerCase()+" for "+money(fee)+".","yes")}if(!s.lot)p.cash-=pcoStore(s)}}
 if(!T)return;p.cash-=T.pay;const r=T.pay/Math.max(1,pcoTeamWage(p)),over=Math.max(0,...pcoSets(p).filter(s=>s.left>0).map(s=>PCO_PACE[s.pace][3]));
 T.loyal=clamp(T.loyal+(r<1?-Math.round((1-r)*30):Math.min(6,Math.round((r-1)*10)))+(over?-over:3));
 if(T.pay<=0){delete p.team;note("Your build crew has gone. Nobody works for nothing.","no")}
 else if(T.loyal<30&&ch(.6)){T.xp=Math.max(0,T.xp-25);T.loyal=40;note("Several of your best builders quit. The crew has lost some of its edge.","no")}}

// ---- What the player taps: sets and crew ----
const PCO_OPS={};
PCO_OPS.see=(p,a1)=>{const j=pcoProj(a1);if(!j||j.stage!=="cut")return pcoNo("It's already locked.");return pcoAsk("The Test Screening",j.title+" tested at "+j.test+" of 100.",[["Reshoot","Usually better"],["Cut it faster","Buzz up, quality down"]],[["Lock the picture","seeDo|"+j.id+"|0"],["Order reshoots · "+money(Math.round(j.budget*.08)),"seeDo|"+j.id+"|1"],["Cut it faster","seeDo|"+j.id+"|2"],["Not yet","cancel"]],{cat:"Test screening",meters:[["Audience score",j.test]]})};
PCO_OPS.seeDo=(p,a1,a2)=>{const j=pcoProj(a1);if(!j||j.stage!=="cut")return pcoNo("It's already locked.");return pcoDone("Picture locked",pcoLock(p,j,+a2))};
/** The film or show a set is held by. */
function pcoHolder(p,s){if(!s.job)return null;const t=pcoLive(p).find(x=>"s"+x.id===s.job);return t?{title:t.title,tv:true}:p.projects.find(x=>x.id===s.job)}
function pcoSetsScreen(){const p=C().pco;if(!p||pcoStop())return pcoScreen();const T=p.team;
 let h=card(null,'<div class="muted">Sets take months to build. A film holds its set until filming ends. Stored sets cost money every year and can be reworked.</div>')
  +sec("Build crew")+pcoRow("team",T?"Your Build Crew":"Keep a Build Crew",T?pcoTeamWord(T.xp)+" · "+money(T.pay)+" a year":"Freelancers build your sets now",T?{bar:T.xp}:{});
 if(T)h+=card(null,il("Experience",T.xp+"/100")+il("Builds faster by",Math.round(T.xp*.2)+"%")+il("Loyalty",T.loyal+"/100"));
 h+=sec("Backlots")+pcoLots(p).map(l=>pcoGo("pcolot|"+l.id,pcoLotName(l),l.left&&!l.adding?"Being built, ready at age "+pcoReadyAge(l.left):(l.spaces-pcoLotFree(p,l))+" of "+l.spaces+" spaces in use")).join("")+pcoRow("lotNew","Buy a Backlot",pcoLevel(p)<1?"For established companies":"Own your stages in a country you shoot in",{off:pcoLevel(p)<1});
 const byLoc=pcoSets(p).slice().sort((a,b)=>(a.loc||0)-(b.loc||0));let at=null;h+=sec("Schedule")+(byLoc.map(s=>{const head=(s.loc||0)!==at?(at=s.loc||0,card(null,"<b>"+esc(pcoPlace(at))+"</b>"+(at?il("Local crew experience",pcoXp(p,at)+"/100"):""))):"";const j=pcoHolder(p,s);return head+pcoRow("setOne|"+s.id,pcoSetName(s),(s.lot?"On your lot · ":"")+(s.left?"Building · ready at age "+pcoReadyAge(s.left):j?"Held by "+j.title+(j.tv?" until the show ends":" until filming ends"):s.out?"In storage, up for rent":"In storage")+" · "+PCO.size[s.size],{bar:s.q})}).join("")||card(null,"No sets yet. Choose Built Sets on a project to order one."));
 return{title:"Sets and Crew",html:h}}
PCO_OPS.team=(p)=>{const T=p.team,w=pcoTeamWage(p),pay=T?T.pay:w;return pcoAsk(T?"Your Build Crew":"Keep a Build Crew","Carpenters, painters and riggers on your payroll. Every build together makes them quicker and more careful.",[["Going rate a year",money(w)],...(T?[["You pay",money(T.pay)],["Experience",T.xp+"/100"]]:p.oldTeam?[["Your old crew","Some would come back"]]:[])],[[T?"Change their pay":"Hire them","teamDo"],...(T?[["Let them go","teamLet"]]:[]),["Never mind","cancel"]],{cat:"Crew",form:[{type:"range",id:"pf1",label:"Pay a year",min:0,max:Math.max(w*3,pay*3),step:1000,val:pay},{type:"text",id:"pf2",label:"Or type an exact amount",val:"",max:12,ph:"Amount"}]})};
const pcoTyped=v=>{const t=String(v.pf2||"").replace(/[^0-9.]/g,""),n=t?Math.round(+t):Math.round(+v.pf1||0);return Number.isFinite(n)?Math.max(0,n):0};
const pcoUnlocal=(v,n)=>String(v.pf2||"").trim()?Math.round(n/(CI().fx||1)):n;
PCO_OPS.teamDo=(p,a1,a2,v)=>{const pay=pcoUnlocal(v,pcoTyped(v));if(pay<=0)return pcoNo("Nobody builds for nothing.");
 if(p.team){p.team.pay=pay;return pcoDone("Pay changed","The crew now costs "+money(pay)+" a year.")}
 const o=p.oldTeam,xp=o?Math.max(0,Math.round(o.xp*.75-5*(C().age-o.age))):0;p.team={pay,xp,loyal:60};delete p.oldTeam;return pcoDone("A crew of your own",(xp?"Much of the old team came back. ":"")+"They cost "+money(pay)+" a year, working or not.")};
PCO_OPS.teamLet=p=>{if(!p.team)return pcoNo("You have no crew.");p.oldTeam={xp:p.team.xp,age:C().age};delete p.team;return pcoDone("Crew let go","Some will find other jobs. The team loses part of its edge.","")};
PCO_OPS.setOne=(p,a1)=>{const s=pcoSet(p,a1);if(!s)return pcoNo("That set is gone.");const j=pcoHolder(p,s),free=!s.left&&!j;
 return pcoAsk(pcoSetName(s),s.left?"Still under construction.":j?j.title+" is using it. It's yours again when "+(j.tv?"the show ends.":"filming ends."):"Standing in storage.",[["Country",pcoPlace(s.loc||0)],["Built for",PCO.size[s.size]+" films"],["Spent on it",money(s.spent)],["Times used",String(s.uses)],...(s.left?[["Ready at age",String(pcoReadyAge(s.left))]]:[["Storage a year",s.lot?"None on your lot":money(pcoStore(s))],["Would sell for",money(pcoSetSale(s))]])],
  [...(free?[["Rework it","rework|"+s.id],[s.out?"Stop renting it out":"Offer it for rent","rentSet|"+s.id],["Sell it","sellSet|"+s.id],["Tear it down","tearSet|"+s.id]]:[]),...(s.lot&&!s.left?[["Move off the lot · "+money(pcoMoveCost(s)),"lotOut|"+s.id]]:!s.lot&&pcoLotAt(p,s.loc)&&pcoLotFree(p,pcoLotAt(p,s.loc))?[["Move onto your lot","lotIn|"+pcoLotAt(p,s.loc).id+"|"+s.id]]:[]),["Close","cancel"]],{cat:"Sets",meters:[["Set quality",s.q]]})};
PCO_OPS.rentSet=(p,a1)=>{const s=pcoSet(p,a1);if(!s||s.job||s.left)return pcoNo("It isn't free.");s.out=s.out?0:1;return pcoDone(s.out?"Up for rent":"Off the market",s.out?"Some years someone will take it.":"It stays in storage.","")};
PCO_OPS.sellSet=(p,a1)=>{const s=pcoSet(p,a1);if(!s||s.job||s.left)return pcoNo("It isn't free.");const n=pcoSetSale(s);p.cash+=n;p.sets=p.sets.filter(x=>x!==s);return pcoDone("Sold","The set went for "+money(n)+".","")};
PCO_OPS.tearSet=(p,a1)=>{const s=pcoSet(p,a1);if(!s||s.job||s.left)return pcoNo("It isn't free.");p.sets=p.sets.filter(x=>x!==s);return pcoDone("Torn down","No more storage bills for that one.","")};
PCO_OPS.rework=(p,a1)=>{const s=pcoSet(p,a1);if(!s||s.job||s.left)return pcoNo("It isn't free.");
 return pcoAsk("Rework the Set","The closer the new look, the cheaper and faster.",[["It's now a",PCO_LOOKS[s.look][0]]],[["See the price","reworkSee|"+s.id],["Never mind","cancel"]],{cat:"Sets",form:[{type:"select",id:"pl",label:"Turn it into",val:s.look,opts:Object.entries(PCO_LOOKS).map(([k,x])=>[k,x[0]+" · "+(k===s.look?"same":pcoSim(s.look,k)>=.5?"close":pcoSim(s.look,k)>=.2?"some reuse":"far off")])}]})};
PCO_OPS.reworkSee=(p,a1,a2,v)=>{const s=pcoSet(p,a1),look=v.pl;if(!s||!PCO_LOOKS[look])return pcoNo("That set is gone.");return pcoPacePopup(p,s.size,look,"reworkDo|"+s.id+"|"+look,s,s.loc||0)};
function pcoPacePopup(p,size,look,cmd,from,loc=0){return pcoAsk((from?"Rework: ":"Build: ")+PCO_LOOKS[look][0],(loc?"In "+PCO.loc[loc][0]+". ":"")+"Faster costs more, tires the crew and invites accidents. Delays can still happen.",PCO_PACE.map((P,i)=>{const Q=pcoQuote(p,size,look,i,from,loc);return[P[0],money(Q.cost)+" · "+pcoWhen(Q.months)]}),[...PCO_PACE.map((P,i)=>[P[0]+" · "+money(pcoQuote(p,size,look,i,from,loc).cost),cmd+"|"+i]),["Never mind","cancel"]],{cat:"Sets"})}
PCO_OPS.reworkDo=(p,a1,look,v,pace)=>{const s=pcoSet(p,a1),P=+pace;if(!s||s.job||s.left||!PCO_LOOKS[look]||!PCO_PACE[P])return pcoNo("It isn't free.");const Q=pcoQuote(p,s.size,look,P,s,s.loc||0);if(p.cash<Q.cost)return pcoNo("The company needs "+money(Q.cost)+".");pcoBuild(p,s.size,look,P,s);return pcoDone("Work begins","It will be a "+PCO_LOOKS[look][0].toLowerCase()+" set, ready at age "+pcoReadyAge(Q.months)+".")};
/** The set row on a project. */
PCO_OPS.jobSet=(p,a1)=>{const j=pcoProj(a1);if(!j||j.stage!=="dev")return pcoNo("That film is past that.");const s=pcoSetOf(j),looks=PCO_GLOOK[j.genre]||["city","home"],free=pcoSets(p).filter(x=>!x.left&&!x.job&&x.size>=j.size-1&&looks.includes(x.look));
 if(s)return pcoAsk(pcoSetName(s),s.left?"Ordered and being built. Ready at age "+pcoReadyAge(s.left)+".":"Reserved for "+j.title+".",[["Set quality",String(s.q)+"/100"]],[["Give it up","setDrop|"+j.id],["Close","cancel"]],{cat:"Sets"});
 return pcoAsk("The Set","Rent one and start now, or own one. A new set is built where you shoot: "+pcoPlace(j.loc)+".",[["Rented stage","In the film's budget, ready now"],...free.slice(0,2).map(x=>[pcoSetName(x),pcoPlace(x.loc||0)+" · used "+x.uses+" time"+(x.uses===1?"":"s")])],[...free.slice(0,2).map(x=>["Use my "+pcoSetName(x).toLowerCase(),"setUse|"+j.id+"|"+x.id]),...looks.map(k=>["Build: "+PCO_LOOKS[k][0].toLowerCase(),"setNew|"+j.id+"|"+k]),["Rent one","cancel"]],{cat:"Sets"})};
PCO_OPS.setUse=(p,a1,a2)=>{const j=pcoProj(a1),s=pcoSet(p,a2);if(!j||!s||s.job||s.left||j.stage!=="dev")return pcoNo("That set isn't free.");pcoFreeSet(p,j);s.job=j.id;s.out=0;j.set=s.id;if(j.loc!==(s.loc||0)){j.loc=s.loc||0}return pcoDone("Booked","The "+pcoSetName(s).toLowerCase()+" is held for "+j.title+".")};
PCO_OPS.setNew=(p,a1,look)=>{const j=pcoProj(a1);if(!j||j.set||!PCO_LOOKS[look])return pcoNo("That can't be built now.");return pcoPacePopup(p,j.size,look,"setBuild|"+j.id+"|"+look,null,j.loc)};
PCO_OPS.setBuild=(p,a1,look,v,pace)=>{const j=pcoProj(a1),P=+pace;if(!j||j.set||j.stage!=="dev"||!PCO_LOOKS[look]||!PCO_PACE[P])return pcoNo("That can't be built now.");const Q=pcoQuote(p,j.size,look,P,null,j.loc);if(p.cash<Q.cost)return pcoNo("The company needs "+money(Q.cost)+".");const{s}=pcoBuild(p,j.size,look,P,null,j.loc);s.job=j.id;j.set=s.id;return pcoSettle(p,s,"Ground broken","The set will be ready at age "+pcoReadyAge(s.left)+". "+j.title+" can film after that.")};
PCO_OPS.setDrop=(p,a1)=>{const j=pcoProj(a1);if(!j||j.stage!=="dev")return pcoNo("That film is past that.");pcoFreeSet(p,j);return pcoDone("Released","The set goes to storage when it's built.","")};
PCO_OPS.styleAsk=(p,a1,which)=>{const j=pcoProj(a1);return j&&j.stage==="dev"?pcoStylePopup(j,which):pcoNo("That film is past that.")};
PCO_OPS.styleDo=(p,a1,which,v)=>{const j=pcoProj(a1);if(!j||j.stage!=="dev")return pcoNo("That film is past that.");const o=pcoOpts(j);for(const k of which==="look"?PCO_LOOK:PCO_FILM){const i=+v["o_"+k];if(v["o_"+k]!=null&&PCO_OPT[k][1][i]&&pcoAllowed(j,k,i))o[k]=i}if(o.place!==1)pcoFreeSet(p,j);j.alloc=null;return pcoDone("Decided",j.title+" will be made that way. Split the department budgets again.","")};

// ---- What the player taps: producers ----
function pcoStaffScreen(){const p=C().pco;if(!p||pcoStop())return pcoScreen();
 return{title:"Producers",html:card(null,'<div class="muted">A producer runs one film at a time: director, cast and budget lines. You still greenlight and release. They grow with each film and want to be paid for it.</div>')
  +pcoStaff(p).map(w=>{const j=w.job&&p.projects.find(x=>x.id===w.job),tv=pcoLive(p).find(s=>s.w===w.id);return pcoRow("man|"+w.id,w.n,pcoRankOf(w)+" · "+(j?"on "+j.title:tv?"running "+tv.title:"free")+" · "+money(w.pay),{bar:w.skill})}).join("")
  +sec("Looking for work")+pcoTalent(p).filter(w=>!pcoMan(p,w.id)).map(w=>pcoRow("meet|"+w.id,w.n,pcoRankOf(w)+" · asks about "+money(pcoRate_(w)),{bar:w.skill})).join("")}}
const pcoPast=w=>w.past.map(x=>x[0]+" ("+x[1]+"/"+x[2]+")").join(", ");
const pcoManRows=w=>[["Likes",w.likes.join(", ")+" · "+PCO_TASTE[w.taste][0].toLowerCase()],["Runs up to",PCO.size[pcoReach(w)]+" films"],[w.films?"Films for you":"Past films (critics/crowd)",w.films?w.films+" · "+w.hits+" hits, "+w.flops+" flops":w.past[0][0]+" ("+w.past[0][1]+"/"+w.past[0][2]+")"]];
PCO_OPS.meet=(p,a1)=>{const w=pcoTalent(p).find(x=>x.id===+a1);if(!w||pcoMan(p,a1))return pcoNo("They've taken another job.");const r=pcoRate_(w);
 return pcoAsk(w.n,"Age "+w.age+". "+pcoRankOf(w)+".",[...pcoManRows(w),["People like them earn",money(r)],["Odds at that pay",pcoJoinOdds(p,w,r)+"%"]],[["Offer the job","hire|"+w.id],["Never mind","cancel"]],{cat:"Producers",meters:[["Skill",w.skill],["Name",w.rep]],form:[pcoPayForm(w,r),{type:"text",id:"pf2",label:"Or type an exact amount",val:"",max:12,ph:"Amount"}]})};
PCO_OPS.hire=(p,a1,a2,v)=>{const w=pcoTalent(p).find(x=>x.id===+a1);if(!w||pcoMan(p,a1))return pcoNo("They've taken another job.");const max=[2,4,6][pcoLevel(p)];if(pcoStaff(p).length>=max)return pcoNo("Your company has room for "+max+" producers.");if(yrCount("pcoHire"+w.id))return pcoNo("They'll think again next year.");
 const pay=pcoUnlocal(v,pcoTyped(v)),odds=pcoJoinOdds(p,w,pay);yrBump("pcoHire"+w.id);if(!ch(odds/100))return pcoNo(w.n+" turned you down at "+money(pay)+" ("+odds+"% chance).");w.pay=pay;w.loyal=clamp(50+Math.round(Math.min(20,(pay/pcoRate_(w)-1)*30)));pcoStaff(p).push(w);return pcoDone("Hired",w.n+" joins at "+money(pay)+" a year.")};
PCO_OPS.man=(p,a1)=>{const w=pcoMan(p,a1);if(!w)return pcoNo("They've left.");const r=pcoRate_(w);
 return pcoAsk(w.n,"Age "+w.age+". "+pcoRankOf(w)+".",[...pcoManRows(w),["You pay",money(w.pay)+" a year"],["People like them earn",money(r)],...(w.share?[["Profit share",w.share+"%"]]:[])],[["Change pay","payAsk|"+w.id],["Give a bonus","bonusAsk|"+w.id],["Share of profits","shareAsk|"+w.id],["Let them go","letGo|"+w.id],["Close","cancel"]],{cat:"Producers",meters:[["Skill",w.skill],["Loyalty",w.loyal]]})};
const pcoBack=["Never mind","cancel"],pcoExact={type:"text",id:"pf2",label:"Or type an exact amount",val:"",max:12,ph:"Amount"};
PCO_OPS.payAsk=(p,a1)=>{const w=pcoMan(p,a1);if(!w)return pcoNo("They've left.");return pcoAsk("Pay "+w.n.split(" ")[0],"Too little costs loyalty and invites rivals. More than the going rate helps, less and less.",[["Now",money(w.pay)],["People like them earn",money(pcoRate_(w))]],[["Set it","paySet|"+w.id],pcoBack],{cat:"Producers",form:[pcoPayForm(w,w.pay),pcoExact]})};
PCO_OPS.paySet=(p,a1,a2,v)=>{const w=pcoMan(p,a1);if(!w)return pcoNo("They've left.");const n=pcoUnlocal(v,pcoTyped(v)),cut=n<w.pay;if(cut)w.loyal=clamp(w.loyal-Math.min(30,Math.ceil((1-n/Math.max(1,w.pay))*50)));w.pay=n;return pcoDone(cut?"A pay cut":"Pay set",w.n+" earns "+money(n)+" a year."+(cut?" They are not pleased.":""),cut?"no":"yes")};
PCO_OPS.bonusAsk=(p,a1)=>{const w=pcoMan(p,a1);if(!w)return pcoNo("They've left.");const r=pcoRate_(w);return pcoAsk("A Bonus for "+w.n.split(" ")[0],"One a year counts. After a hit it means far more than out of nowhere.",[["Company account",money(p.cash)]],[["Pay it","bonus|"+w.id],pcoBack],{cat:"Producers",form:[{type:"range",id:"pf1",label:"Bonus",min:0,max:Math.max(0,Math.min(Math.floor(p.cash),r*5)),step:1000,val:Math.min(Math.floor(Math.max(0,p.cash)),Math.round(r*.25/1000)*1000)},pcoExact]})};
PCO_OPS.bonus=(p,a1,a2,v)=>{const w=pcoMan(p,a1);if(!w)return pcoNo("They've left.");const n=pcoUnlocal(v,pcoTyped(v));if(n<=0)return pcoNo("Pick an amount.");if(n>p.cash)return pcoNo("The company has only "+money(p.cash)+".");p.cash-=n;
 if(w.bonusAt===C().age)return pcoDone("Paid",w.n+" is grateful, though it's the second time this year.","");w.bonusAt=C().age;const gain=Math.round(Math.min(14,18*Math.log2(1+n/pcoRate_(w)))*(w.earned?1:.35));w.loyal=clamp(w.loyal+gain);w.earned=0;return pcoDone("A bonus",w.n+" got "+money(n)+". Loyalty +"+gain+".","yes")};
PCO_OPS.shareAsk=(p,a1)=>{const w=pcoMan(p,a1);if(!w)return pcoNo("They've left.");return pcoAsk("Share of Profits","A slice of the profit on films they run. It keeps them close.",[["Now",w.share+"%"]],[["Set it","share|"+w.id],pcoBack],{cat:"Producers",form:[{type:"select",id:"ps",label:"Share",val:w.share,opts:[0,2,5,10,15,20,30,50].map(x=>[x,x+"%"])}]})};
PCO_OPS.share=(p,a1,a2,v)=>{const w=pcoMan(p,a1);if(!w)return pcoNo("They've left.");const n=Math.max(0,Math.min(50,+v.ps||0));w.loyal=clamp(w.loyal+(n<w.share?-10:n>w.share&&w.shareAt!==C().age?Math.min(8,Math.ceil((n-w.share)/2)):0));if(n>w.share)w.shareAt=C().age;w.share=n;return pcoDone("Agreed",w.n+" gets "+n+"% of profits.")};
PCO_OPS.letGo=(p,a1)=>{const w=pcoMan(p,a1);if(!w)return pcoNo("They've left.");const j=pcoDropMan(p,w);return pcoDone("Let go",w.n+" cleared their desk."+(j?" "+j.title+" is yours to run again.":""),"")};
PCO_OPS.hand=(p,a1)=>{const j=pcoProj(a1);if(!j||j.stage!=="dev"||j.w)return pcoNo("That film can't be handed over.");if(!j.script)return pcoNo("Get a script first.");const L=pcoFreeMen(p,j);if(!L.length)return pcoNo(pcoStaff(p).length?"No free producer is big enough for this one.":"Hire a producer first.");
 return pcoAsk("Hand Over "+j.title,"Who runs it?",L.slice(0,4).map(w=>[w.n,"skill "+w.skill+" · "+(w.likes.includes(j.genre)?"loves "+j.genre.toLowerCase():"not their genre")]),[...L.slice(0,4).map(w=>[w.n,"handTo|"+j.id+"|"+w.id]),pcoBack],{cat:"Producers"})};
PCO_OPS.handTo=(p,a1,a2)=>{const j=pcoProj(a1),w=pcoMan(p,a2);if(!j||!w||w.job||j.w)return pcoNo("They're busy.");const lo=pcoBudgetMin(p,j),val=Math.max(lo,j.budget||Math.round(j.need/1000)*1000);
 return pcoAsk("The Brief","What should "+w.n.split(" ")[0]+" aim for, and with how much?",[["Usual budget",money(j.need)],["You greenlight it","Nothing starts without you"]],[["Hand it over","handDo|"+j.id+"|"+w.id],pcoBack],{cat:"Producers",form:[{type:"select",id:"pb",label:"Aim",val:0,opts:PCO_BRIEF.map((b,i)=>[i,b[0]+" · "+b[1].toLowerCase()])},{type:"range",id:"pf1",label:"Total budget",min:lo,max:Math.max(Math.round(j.need*3),val*2),step:1000,val},pcoExact]})};
PCO_OPS.handDo=(p,a1,a2,v)=>{const j=pcoProj(a1),w=pcoMan(p,a2);if(!j||!w||w.job||j.w||j.stage!=="dev"||!j.script)return pcoNo("They're busy.");const budget=Math.max(pcoBudgetMin(p,j),pcoUnlocal(v,pcoTyped(v)));j.w=w.id;delete j.orphan;j.brief=Math.max(0,Math.min(2,+v.pb||0));w.job=j.id;pcoPackage(p,j,w,budget);pcoCapFin(j);if(pcoOpts(j).place!==1)pcoFreeSet(p,j);
 return pcoDone("Packaged",w.n+" put "+j.title+" together. Check it, arrange the money and greenlight.","yes",{rows:[["Director",j.dir.n],["Starring",j.cast.map(m=>m.a.n).slice(0,2).join(", ")],["Budget",money(j.budget)],["You pay",money(pcoOwnPart(j))]]})};
PCO_OPS.takeBack=(p,a1)=>{const j=pcoProj(a1),w=j&&pcoRun(p,j);if(!w)return pcoNo("Nobody else is running it.");pcoTakeBack(p,j);return pcoDone("Yours again",w.n+" is off "+j.title+", and a little stung.","")};
/** Answers to what producers bring you. */
function pcoStaffAnswer(p,x,i,done){const w=pcoMan(p,x.w);if(!w)return;const first=w.n.split(" ")[0];
 if(x.id==="poach"){if(i===0){w.pay=Math.max(w.pay,x.offer);w.loyal=clamp(w.loyal+8);return done("Matched",first+" stays at "+money(w.pay)+" a year.","yes")}
  if(i===1&&ch(Math.max(0,(w.loyal-45)/55))){w.loyal=clamp(w.loyal-6);return done("Loyal",first+" turned the rival down.","yes")}
  const j=pcoDropMan(p,w);return done("Gone",w.n+" went to the rival."+(j?" "+j.title+" is yours to run.":""),"no")}
 if(x.id==="raise"){const r=pcoRate_(w),to=i===0?r:i===1?Math.round((w.pay+r)/2):w.pay;w.pay=Math.max(w.pay,to);w.loyal=clamp(w.loyal+[10,0,-14][i]);return done(["A raise","Half way","No raise"][i],first+" earns "+money(w.pay)+" a year.",i===2?"no":"yes")}
 if(i===0&&p.cash>=x.price){p.cash-=x.price;w.dream=1;w.loyal=clamp(w.loyal+16);const j=pcoAdd(p,{title:x.title,line:x.line,genre:x.g,size:x.size,need:pcoBudgetOf(x.size),script:clamp(w.skill+ri(-4,14)),sunk:x.price});return done("Backed",x.title+" is on your slate. "+first+" won't forget this.","yes",[["Script",money(x.price)]])}
 w.loyal=clamp(w.loyal-12);return done("Not this year",first+" put the script back in the drawer.","no")}

// ===== Reviews and results. Nothing is written into the save but the facts: every score and line is worked out from them. =====
const pcoHash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
/** A number from 0 to 1 that is always the same for this film and this purpose. */
const pcoSeed=(f,k)=>pcoHash(f.id+"|"+f.title+"|"+f.age+"|"+k)%10000/10000;
const PCO_GRADE=["A+","A","A−","B+","B","B−","C+","C","D"],PCO_GRADEAT=[82,75,68,61,54,47,40,33,0],PCO_LEGS=[1.12,1.08,1.04,1,.97,.93,.87,.8,.72];
const pcoGradeAt=pop=>PCO_GRADEAT.findIndex(x=>pop>=x);
const pcoOrd=n=>n+(n%100>10&&n%100<14?"th":["th","st","nd","rd"][n%10]||"th");
/** What reviewers say about each thing they can notice: [tag, +1 praise or −1 complaint, lines]. */
const PCO_SAY={practical:[1,["The effects are real, and you can feel their weight.","Somebody built that, and thank goodness they did."]],rubber:[-1,["The rubber creatures got the biggest laugh of the night.","You can see the wires."]],
 cgi_good:[1,["The digital work is seamless.","I forgot none of it was there."]],cgi_bad:[-1,["The effects look like a loading screen.","The monster appears to be made of soap."]],cgi_flat:[-1,["Glossy, weightless effects.","It all looks a little too clean."]],
 led_fake:[-1,["The skies look painted on a wall, because they were.","Everyone seems to be standing in front of a screensaver."]],film_stock:[1,["Shot on real film, and it glows.","Every frame could hang on a wall."]],giant:[1,["See it on the biggest screen you can find.","The giant picture earns the ticket price."]],
 bw:[1,["The black and white is gorgeous.","Color would only have ruined it."]],tame:[-1,["A scary story with its teeth pulled.","It keeps looking away from the good part."]],too_dark:[-1,["Nobody under ten slept that night.","Far too grim for the children it was sold to."]],
 rushed:[-1,["It sprints past everything that mattered.","Feels like an hour is missing."]],epic:[1,["Long, and I wanted longer.","It earns every minute."]],long:[-1,["Bring a pillow.","There is a good movie somewhere in these three hours."]],
 score:[1,["The music does half the crying for you.","A score to keep."]],songs:[1,["The soundtrack is a party.","Half the room was singing."]],ads:[-1,["The hero drinks the same soda eleven times.","A very long commercial with a plot."]],
 messy:[-1,["The edit feels like a committee fight.","Scenes arrive out of nowhere."]],great_set:[1,["The sets are a world you could move into.","Astonishing production design."]],reused_set:[-1,["Haven't we seen that street before? Several times?","The same old set in a new hat."]],wrong_place:[-1,["It never looks like where it says it is.","The scenery argues with the story."]]};
const PCO_CRITICS=["Mara Quill","Devon Ashby","Priya Nand","Theo Brask","June Okafor","Sal Merritt","Ines Duarte","Cole Ferris"],PCO_FANS=["popcorn_goblin","aisle_seat_amy","reelbrain","credits_stayer","dad_who_naps","midnightmarco"];
/** Opinions on the whole film, by how good it is, so no two places need say the same thing. */
const PCO_OVERALL=[["One of the best {g} films in years.","I will be thinking about this one all week.","This is what going to the movies is for.","A {g} that reminds you how good they can be.","Confident from the first minute to the last.","Go, and take someone you like.","The ending had the whole row silent."],
 ["A solid {g} that does its job.","Nothing new, but very well made.","Better in the second half than the first.","A good night out, if not a great one.","The middle wanders, then finds its way home.","Pleasant company for two hours.","It has three great scenes and a lot of good ones."],
 ["Watchable, and gone from memory by the parking lot.","There was a better film in here somewhere.","It starts well and then runs out of ideas.","Half a good {g}, which is not enough.","I checked the time twice.","Everything you expect, in the order you expect it.","Not bad enough to hate, not good enough to remember."],
 ["A hard sit.","I cannot think who this was made for.","The {g} genre has survived worse, but not much.","Skip it, and thank me later.","It never once comes alive.","The best part was the trailer.","People left. I envied them."]];
/** Up to n lines about this film: good ones or bad ones first. */
function pcoLines(f,k,n,good,skip=0){const L=(f.tags||[]).filter(t=>PCO_SAY[t]).map(t=>({d:PCO_SAY[t][0],s:PCO_SAY[t][1][pcoSeed(f,k+t)<.5?0:1]}));
 const who=f.cast?.[0]||"The lead",dir=f.dir||"The director",add_=(d,s)=>L.push({d,s});
 if((f.perf??60)>=72)add_(1,who+" is the reason to see it.");else if((f.perf??60)<50)add_(-1,who+" looks lost from the first scene.");
 if((f.script??55)>=72)add_(1,"The writing is sharp and knows where it's going.");else if((f.script??55)<48)add_(-1,"Nobody finished the script before they shot it.");
 if((f.dirS??60)>=75)add_(1,dir+" directs with real confidence.");else if((f.dirS??60)<45)add_(-1,dir+" never decides what kind of film this is.");
 const band=f.q>=75?0:f.q>=55?1:f.q>=40?2:3,G=f.genre.toLowerCase();for(const s of PCO_OVERALL[band])add_(band<2?1:-1,s.replace("{g}",G));
 const want=good?1:-1;L.sort((a,b)=>(b.d===want)-(a.d===want)||pcoSeed(f,a.s)-pcoSeed(f,b.s));const at=L.length>n?skip%(L.length-n+1):0;return L.slice(at,at+n).map(x=>x.s)}
const pcoStars=n=>"★".repeat(Math.floor(n))+(n%1?"½":"");
/** Eight places that judge a film, each with its own taste. */
function pcoSites(f){const t=new Set(f.tags||[]),has=x=>t.has(x)?1:0,g=f.genre,slow=["Drama","Mystery","Western","Romance","Crime"].includes(g),loud=PCO_SPECTACLE.includes(g),j=k=>Math.round(pcoSeed(f,k)*10)-5,
 name=(k,L=PCO_CRITICS,i=0)=>L[(pcoHash(f.title+k)+i*3)%L.length],say=(k,n,good,L)=>pcoLines(f,k,n,good,{sm:0,cm:3,fx:5,lp:7,bz:9}[k]).map((s,i)=>[name(k,L,i),s]),viewers=Math.max(40,Math.round((f.box||f.sold||1e5)/px(900)));
 const ten=clamp(Math.round(f.pop*.7+f.q*.3+j("fi")))/10,mass=clamp(f.q+3*has("bw")+2*has("film_stock")-3*has("ads")-2*has("tame")+j("cm")),
  stars=Math.max(.5,Math.min(5,Math.round((f.q*.55+f.pop*.45+6*has("practical")+6*has("bw")+4*has("epic")-6*has("ads")+j("rb")*2)/10)/2)),
  grade=pcoGradeAt(f.pop),crane=clamp(f.q-16+(slow?9:0)+(loud?-8:0)+10*has("bw")+6*has("epic")-8*has("cgi_flat")-10*has("cgi_bad")-8*has("ads")-6*has("songs")+j("ac")),cs=Math.max(0,Math.min(4,Math.round(crane/12.5)/2)),
  blaze=clamp(f.pop+(loud?8:0)+(slow?-14:0)+5*has("giant")+4*has("practical")-6*has("long")-12*has("bw")+j("bz")*3),
  age=f.rate===0?6:f.rate===2?17:13,flags=[["Horror","Thriller","Crime","Action","Western"].includes(g)&&f.rate!==0?"violence":"",f.rate===2?"strong language":f.rate===1?"some language":"",g==="Horror"?"frights":"",g==="Romance"&&f.rate!==0?"kissing and more":"",has("ads")?"lots of brand names":""].filter(Boolean),
  family=Math.max(1,Math.min(5,Math.round((f.q*.4+f.pop*.4+(f.rate===0?24:f.rate===1?8:-10))/20)));
 return[
  {n:"Splatmeter",what:"Critics and crowd, in percent",score:"Critics "+f.q+"% · Crowd "+f.pop+"%",good:f.q>=60,rows:say("sm",3,f.q>=60)},
  {n:"FlickIndex",what:"Viewers' marks out of 10",score:ten.toFixed(1)+"/10 · "+moneyless(viewers)+" votes",good:ten>=6.5,rows:say("fx",2,ten>=6.5,PCO_FANS)},
  {n:"Critical Mass",what:"Weighted critics, out of 100",score:mass+"/100",good:mass>=61,rows:[["Verdict",mass>=81?"Must see":mass>=61?"Generally favorable":mass>=40?"Mixed":"Unfavorable"],...say("cm",2,mass>=61)]},
  {n:"Reelbox",what:"Film fans' stars",score:pcoStars(stars)||"½",good:stars>=3.5,rows:pcoQuips(f,stars).map((s,i)=>[name("rb",PCO_FANS,i),s])},
  {n:"LobbyPoll",what:"Opening night audience grade",score:PCO_GRADE[grade],good:grade<5,rows:[["What it does",grade<3?"Strong word of mouth: a long run":grade<6?"An ordinary run":"Word spreads fast: a short run"],...say("lp",2,grade<5,PCO_FANS)]},
  {n:"The Evening Ledger",what:"Augustin Crane, hard to please",score:(pcoStars(cs)||"No stars")+" of 4",good:cs>=2.5,rows:pcoLines(f,"ac",2,cs>=3,2).map(s=>["Crane",s]).concat([["In short",cs>=3.5?"I am astonished to report that it is wonderful.":cs>=2.5?"Better than I feared.":cs>=1.5?"Competence is not art.":"I want the evening back."]])},
  {n:"Blaze Reacts",what:"Loud video reviews",score:(blaze>=75?"MUST SEE":blaze>=55?"Worth it":blaze>=35?"Skip it":"WORST EVER")+(f.viral?" · went viral":""),good:blaze>=55,rows:[["Blaze says",blaze>=75?"I SCREAMED. Go. Go now.":blaze>=55?"Yeah, it slaps. Mostly.":blaze>=35?"Bro. Wait for it at home.":"I want to fight this movie."],["Views",moneyless(Math.round(viewers*(f.viral?9:1)*3))],...say("bz",1,blaze>=55)]},
  {n:"ParentsPeek",what:"A guide for families",score:"Age "+age+"+ · "+pcoStars(family)+" of 5",good:family>=3,rows:[["Watch out for",flags.join(", ")||"nothing much"],["For families",has("too_dark")?"The poster says family. The film does not.":family>=4?"A great family pick.":family>=3?"Fine with a grown-up nearby.":"Leave the kids at home."]]}]}
/** A plain number with commas, for votes and viewers. */
const moneyless=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,",");
const pcoQuips=(f,s)=>{const L=s>=4?["ok I am not normal about this one","already bought tickets again","my whole personality now","cried in a good way"]:s>=3?["fine! I had fine!","the dog deserved more screen time","solid Tuesday movie","liked it, will forget it, no regrets"]:["I've had better naps","walked out, walked back for my coat","who hurt this script","two hours I could have spent flossing"];
 const a=pcoHash(f.title+"q")%4;return[L[a],L[(a+1)%4]]};

// ---- The numbers behind a release ----
const PCO_ABROADSHARE={Action:.62,Adventure:.62,"Sci-fi":.6,Fantasy:.6,Family:.57,Horror:.46,Thriller:.5,Comedy:.34,Drama:.39,Romance:.42,Western:.28,Crime:.45,Mystery:.45,Medical:.4};
/** Ticket sales week by week. The parts always add up to the total. */
function pcoWeeks(f){const g=pcoGradeAt(f.pop),d=[.74,.71,.68,.64,.6,.54,.49,.42,.35][g],n=[10,10,9,8,7,6,5,4,4][g],raw=Array.from({length:n},(_,i)=>d**i),sum=raw.reduce((a,b)=>a+b,0),out=raw.map(x=>Math.round(f.box*x/sum));out[0]+=f.box-out.reduce((a,b)=>a+b,0);return out}
const pcoYr=(f,i)=>Math.round((f.tail||0)*PCO_TAIL[i]*(f.keep??1));
/** What the film has made the company, from the money that has actually moved and what is still expected. */
const pcoNet=f=>{const m=f.m||{};return(m.got||0)+(f.lib||0)+pcoLeft(f)-((m.mine||0)+(m.sunk||0)+(m.pa||0))-(f.cut||0)};
const pcoBars=L=>{const top=Math.max(1,...L.map(x=>x[1]));return L.map(([l,v,t])=>il(l,t)+'<div style="height:5px;margin:-2px 0 5px;border-radius:3px;background:currentColor;opacity:.35;width:'+Math.max(2,Math.round(v/top*100))+'%"></div>').join("")};
const pcoFilm=id=>C().pco?.library.find(f=>f.id===+id);
function pcoFilmScreen(id){const p=C().pco,f=p&&pcoFilm(id);if(!f)return pcoLibScreen();const m=f.m||{},net=pcoNet(f),sale=f.route===0;
 const rank=1+p.library.filter(x=>pcoNet(x)>net).length,verdict=f.blow?"A phenomenon":f.hit?"A hit":f.flop?"A flop":"It did all right";
 let h=card(f.title,'<div class="muted">'+esc(f.line||"")+'</div>'+il(verdict,f.genre+" · age "+f.age)+il(net>=0?"Profit":"Loss",money(Math.abs(net)),net>=0?"var(--green)":"var(--coral)")+(p.library.length>1?il("Among your films by profit",pcoOrd(rank)+" of "+p.library.length):""));
 h+=sec("Reviews")+pcoSites(f).map((s,i)=>pcoRow("site|"+f.id+"|"+i,s.n,s.score)).join("");
 const theirs=sale?[["Streamer paid",money(m.gross)]]:[["Ticket sales",money(f.box)],["Sold at home",money(f.box-f.abroad)],["Sold abroad",money(f.abroad)],["Theaters kept",money(f.box-Math.round(f.box*.5))],[f.route===1?"Distributor paid":f.pre?"Your home share":"Your studio's share",money(m.gross)]];
 h+=sec("Money")+card("Coming in",theirs.map(x=>il(x[0],x[1])).join("")+(m.rebate?il("Tax rebate",money(m.rebate)):"")+(m.placed?il("Product placement",money(m.placed)):"")+(m.invCut?il("Investors took",money(m.invCut)):"")+(m.bank?il("Paid back to the bank",money(m.bank)):"")+il("Reached you at release",money(m.got))+il("Streaming, TV, home so far",money(f.lib||0))+il("Still expected",money(pcoLeft(f))))
  +card("Going out",il("Your share of the budget",money(m.mine))+il("Script, rights, extras",money(m.sunk))+(m.pa?il("Your marketing",money(m.pa)):"")+(f.cut?il("Producer's profit share",money(f.cut)):"")+il(net>=0?"Profit":"Loss",money(Math.abs(net))))
  +card("The budget",il("Production budget",money(f.budget))+(m.inv?il("From investors",money(m.inv)):"")+(m.pre?il("From pre-sales",money(m.pre)):"")+(m.loan?il("Borrowed",money(m.loan)):"")+(f.mk&&!m.pa?il("Distributor's marketing",money(f.mk)):""));
 if(sale){const total=Math.round(px(1)&&(f.pop*f.pop*1500+f.budget/px(40))),w=[.46,.26,.17,.11].map(x=>Math.round(total*x));h+=sec("Who watched")+card("Households, first month",pcoBars(w.map((v,i)=>["Week "+(i+1),v,moneyless(v)])))}
 else{const W=pcoWeeks(f),price=px(11);h+=sec("Who watched")+card("Ticket sales by week",il("Opening weekend",money(Math.round(W[0]*.68)))+il("Tickets sold",moneyless(Math.round(f.box/Math.max(1,price))))+pcoBars(W.map((v,i)=>["Week "+(i+1),v,money(v)])))}
 const young=Math.round(clamp((["Horror","Action","Comedy"].includes(f.genre)?44:f.genre==="Family"?38:["Drama","Western","Mystery"].includes(f.genre)?20:31)+(f.rate===0?8:f.rate===2?-6:0)+pcoSeed(f,"y")*10-5)),old=Math.round(clamp((["Drama","Western","Mystery","Crime"].includes(f.genre)?40:23)+pcoSeed(f,"o")*10-5,5,100-young-10)),women=Math.round({Romance:66,Drama:57,Horror:50,Action:38,"Sci-fi":39,Western:34}[f.genre]||49)+Math.round(pcoSeed(f,"w")*8)-4;
 h+=card("The audience",il("Under 25",young+"%")+il("25 to 44",100-young-old+"%")+il("45 and over",old+"%")+il("Women",women+"%"));
 h+=sec("Made by")+pcoRow("who|"+f.id+"|d",f.dir,"Director · past films")+f.cast.slice(0,2).map((n,i)=>pcoRow("who|"+f.id+"|"+i,n,(i?"Co-star":"Lead")+" · past films")).join("")+(f.by?pcoRow("who|"+f.id+"|p",f.by,"Producer · past films"):"");
 h+=sec("Awards")+card(null,f.won?"Won Best Picture.":f.nom?"Nominated for Best Picture.":"None.")+(f.fan?card(null,il("The fans",PCO_MOOD[f.fan])):"")+pcoFrRows(p,"f:"+f.id);
 return{title:f.title,html:h}}
PCO_OPS.site=(p,a1,a2)=>{const f=pcoFilm(a1),s=f&&pcoSites(f)[+a2];if(!s)return pcoNo("That page is gone.");return pcoAsk(s.n,s.what+". "+f.title+".",s.rows,[["Close","cancel"]],{cat:"Reviews",desc:s.what+": "+s.score})};
/** Earlier work: yours first, then what they did before they met you. */
PCO_OPS.who=(p,a1,a2)=>{const f=pcoFilm(a1);if(!f)return pcoNo("That film is gone.");const name=a2==="d"?f.dir:a2==="p"?f.by:f.cast[+a2];if(!name)return pcoNo("Nobody there.");
 const mine=p.library.filter(x=>x!==f&&(a2==="d"?x.dir===name:a2==="p"?x.by===name:x.cast.includes(name))).slice(0,4).map(x=>[x.title,"critics "+x.q+" · crowd "+x.pop]);
 const before=mine.length<2&&name!==C().first+" "+C().last?[0,1].map(i=>{const h=pcoHash(name+i),W=DIR.word[f.genre],q=35+h%50;return["The "+W[0][h%W[0].length]+" "+W[1][(h>>>5)%W[1].length],"critics "+q+" · crowd "+(35+(h>>>9)%50)+" · before you"]}):[];
 return pcoAsk(name,"Earlier films and how they were received.",mine.concat(before).slice(0,4),[["Close","cancel"]],{cat:"Track record"})};

// ===== Television and streaming. A show runs season by season; the producer who runs it is its showrunner. =====
/** [name, episodes, usual cost of one episode, the film scale its cast and craft compare to] */
const PCO_TV=[["Half-hour comedy or drama",10,6e5,1],["Hour-long drama",8,3e6,2],["Event series",8,9e6,3]];
/** Made-up buyers: [name, how much they pay, how patient they are, what they like] */
const PCO_BUYER=[["Streamly",1.04,.4,["Comedy","Romance","Family","Thriller"]],["Vantage+",1,.6,["Drama","Crime","Mystery","Medical"]],["Northstar Network",.96,.75,["Medical","Comedy","Family","Crime"]],["Kinetiq",1.08,.3,["Action","Sci-fi","Fantasy","Horror"]]];
const PCO_DEAL={plus:["Cost-plus","They pay the season's cost and a small fee, and own the show"],lic:["License","They pay part of the cost. You keep the rights and sell it later"]};
const pcoShows=p=>p.shows||(p.shows=[]);
const pcoShow=(p,id)=>pcoShows(p).find(s=>s.id===+id);
const pcoLive=p=>pcoShows(p).filter(s=>s.stage!=="ended");
const pcoShowMax=p=>[1,2,4][pcoLevel(p)]+Math.min(2,pcoStaff(p).length);
const pcoShowStop=p=>pcoLive(p).length>=pcoShowMax(p)?"You're running as many shows as the company can carry.":null;
const pcoRunner=(p,s)=>s.w?pcoMan(p,s.w):null;
const pcoSeasonNo=s=>s.seasons.length+1;
function pcoIdeas(){const c=C(),p=c.pco;if(p.ideas?.age===c.age)return p.ideas.list;const used=new Set([...pcoUsed(p),...pcoShows(p).map(s=>s.title)]),list=[0,1,2].map(i=>{const g=pick(pcoGenres()),[title,line]=pcoStory(g,used);used.add(title);const q=Math.max(30,Math.min(94,ri(35,78)+Math.round(pcoStand(p)/9))),scale=[0,1,ri(0,2)][i];return{k:i,title,line,genre:g,scale,script:q,est:clamp(q+Math.round(ri(-100,100)*(110-c.st.smarts)/900)),price:px(Math.round([4e4,2e5,8e5][scale]*(.3+(q/65)**3)/1e3)*1e3)}});p.ideas={age:c.age,list};return list}
function pcoNewShow(p,x){const T=PCO_TV[x.scale],need=px(T[2])*T[1];const s={id:++p.sid,title:x.title,line:x.line,genre:x.genre,scale:x.scale,size:T[3],script:x.script,need,budget:Math.round(need),stage:"dev",seasons:[],cast:[{role:"Lead",a:null},{role:"Co-lead",a:null}],pool:{},loc:0,q:0,buzz:0,mor:60,brand:0,deal:null,buyer:null,w:null,drop:1,made:C().age};pcoShows(p).push(s);return s}
/** The budget split the genre calls for, so craft is judged the same way as on a film. */
function pcoTvAlloc(s){const L=Math.max(0,s.budget*.6);s.alloc=PCO.want[s.genre].map(w=>Math.floor(L*w/100*.98))}
const pcoTvCost=s=>s.budget+Math.round(s.budget*pcoStyleShare(s));
const pcoTvOver=(p,s)=>Math.round(s.budget*pcoOverRate(p));
const pcoTvReady=s=>!s.cast[0].a?"Cast the lead first":null;
/** How good a script, a showrunner and a cast look to a buyer. */
function pcoPitch(p,s){const w=pcoRunner(p,s),run=w?w.skill:40,lead=s.cast[0].a;return clamp(Math.round(.42*s.script+.25*run+.18*(lead?lead.skill:40)+.15*pcoStand(p)))}
/** Offers for a new show. The same pitch gets the same answers all year. */
function pcoOffers(p,s){if(s.offers?.age===C().age&&s.offers.for===s.budget+"|"+(s.w||0))return s.offers.list;const v=pcoPitch(p,s)+(p.heat[s.genre]-50)/6+((s.cast[0].a?.fame||0)-30)/8,big=s.budget>s.need*1.25,list=[];
 PCO_BUYER.forEach((B,i)=>{const want=v+(B[3].includes(s.genre)?8:-4)-(s.scale===2?6:0)-(big?8:0)+ri(-12,12)-(p.cold?.[i]>C().age?25:0);if(want<50)return;const pilot=want<64&&s.scale>0;
  list.push({b:i,k:"plus",pilot,fee:Math.round((.08+Math.min(.07,Math.max(0,want-55)/400))*B[1]*1000)/1000});if(want>=56)list.push({b:i,k:"lic",pilot,share:Math.round(Math.min(.88,(.6+(want-56)/200)*B[1])*100)/100})});
 const best=[...list.filter(o=>o.k==="plus").slice(0,2),...list.filter(o=>o.k==="lic").slice(0,2)];s.offers={age:C().age,for:s.budget+"|"+(s.w||0),list:best};return best}
const pcoOfferText=(s,o)=>(o.k==="plus"?"cost + "+Math.round(o.fee*100)+"%":"pays "+Math.round(o.share*100)+"% of cost")+(o.pilot?" · pilot first":"");
/** Start filming a season (or the pilot). The company pays now; the buyer pays on delivery. */
function pcoTvFilm(p,s){const pilot=s.deal.pilot&&!s.seasons.length&&!s.piloted,eps=PCO_TV[s.scale][1],cost=pilot?Math.round(pcoTvCost(s)/eps*1.6):pcoTvCost(s),over=pilot?0:pcoTvOver(p,s);p.cash-=cost+over;pcoTvAlloc(s);s.run={cost,over,extra:0,pilot};s.stage="film";s.q=0;s.buzz=0;s.mor=60;const set=pcoSetOf(s);if(set){set.uses++;if(set.lot)p.cash+=Math.round(cost*PCO_LOT.save)}const w=pcoRunner(p,s);if(w)w.job="s"+s.id;if(p.team)p.team.xp=Math.min(100,Math.round(p.team.xp+(100-p.team.xp)*.04))}
const pcoTvNow=s=>{const pilot=s.deal.pilot&&!s.seasons.length&&!s.piloted,eps=PCO_TV[s.scale][1],cost=pilot?Math.round(pcoTvCost(s)/eps*1.6):pcoTvCost(s);return{pilot,cost,over:pilot?0:pcoTvOver(C().pco,s)}};
function pcoTvQuality(p,s){const st=pcoStyle(p,s),w=pcoRunner(p,s),lead=s.cast[0].a,co=s.cast[1].a,acting=lead.perf*.65+(co?co.perf:40)*.35,runner=w?w.skill+(w.likes.includes(s.genre)?5:-3):42;
 const raw=.3*s.script+.24*runner+.2*acting+.26*pcoCraft(p,s)+s.q+st.q+(s.mor-60)/10-Math.max(0,s.seasons.length-3)*2.5;return{st,q:clamp(Math.round((raw>70?70+(raw-70)*.55:raw)+ri(-10,10)))}}
/** Viewers per episode, in millions, from how much the audience liked it and where it plays. */
const pcoViewers=(pop,fame,scale,b,drop)=>Math.max(.1,Math.round((.25+Math.max(0,pop-35)**1.7/95)*[.8,1,1.4][scale]*(1+fame/200)*[1,.95,1.05,1][b]*(drop?1:1.08)*10)/10);
/** What a licensed season will bring in later, from sales abroad and reruns. Long runs sell for more. */
const pcoTvTail=(s,q,pop)=>Math.round(s.budget*Math.max(0,Math.min(.9,(q*.4+pop*.6-38)/45))*(1+Math.min(.6,.15*s.seasons.length)));
function pcoDeliver(p,s){const c=C(),run=s.run,o=s.deal,w=pcoRunner(p,s),{st,q}=pcoTvQuality(p,s),lead=s.cast[0].a;delete s.run;if(w&&w.job==="s"+s.id)w.job=null;
 let pop=Math.round(.5*q+.16*lead.fame+.14*p.heat[s.genre]+.14*(s.seasons.at(-1)?.pop??52)+s.buzz+st.pop+5-pcoSame(p,s.genre)/2+(s.seasons.length?0:pcoFrPop(p,s,q).pop)+ri(-13,13));if(ch(.1))pop-=ri(10,22);else if(ch(.06))pop+=ri(10,20);pop=clamp(pop>76?Math.round(76+(pop-76)*.6):pop);
 const paid=Math.round(run.cost*(o.k==="plus"?1+o.fee:o.share))+pcoPlaced(s);
 if(run.pilot){s.piloted=1;p.cash+=paid;const pass=ch(Math.max(.08,Math.min(.92,(q*.6+pop*.4-48)/28)));if(pass){s.stage="go";s.pilotNet=paid-run.cost;pcoReport(p,PCO_BUYER[o.b][0]+" liked the pilot of "+s.title+" and ordered a full season.")}else{pcoEndShow(p,s,"passed");pcoReport(p,PCO_BUYER[o.b][0]+" passed on the pilot of "+s.title+".")}return}
 p.cash+=paid;const n=pcoSeasonNo(s),tail=o.k==="lic"?pcoTvTail(s,q,pop):0,cost=run.cost+run.over+run.extra,viewers=pcoViewers(pop,lead.fame,s.scale,o.b,s.drop),net=paid+(s.pilotNet||0)-cost;delete s.pilotNet;
 const season={n,age:c.age,q,pop,viewers,cost,over:run.over+run.extra,paid,tail,yr:0,lib:0,net,drop:s.drop,buyer:o.b,deal:o.k,tags:st.tags,script:s.script,dirS:w?w.skill:42,perf:lead.perf,rate:pcoOpts(s).rate,cast:s.cast.filter(m=>m.a).map(m=>m.a.n),by:w?w.n:"",cliff:s.cliff?1:0};
 s.seasons.push(season);if(s.seasons.length===4){season.bonus=Math.round(s.budget*.5*(o.k==="lic"?1:.15)*Math.max(0,(pop-45)/30));p.cash+=season.bonus;season.net+=season.bonus}
 const hit=viewers>=[3,4.5,7][s.scale],flop=viewers<[1.1,1.8,3][s.scale];pcoRep(p,(q-55)/9+(hit?6:flop?-5:0));
 if(w){w.films++;if(hit)w.hits++;if(flop)w.flops++;w.skill=Math.min(94,w.skill+(w.skill>=80?ch(.4)?1:0:ri(1,2)));w.rep=clamp(w.rep+(hit?7:flop?-4:1));w.loyal=clamp(w.loyal+(hit?5:flop?-4:2));const cut=season.net>0&&w.share?Math.round(season.net*w.share/100):0;if(cut){p.cash-=cut;season.cut=cut;season.net-=cut}w.earned=hit?1:0}
 for(const m of s.cast)if(m.a?.id){const h=person(m.a.id);if(h?.alive&&hit)h.actorFame=clamp((h.actorFame||0)+ri(2,6))}
 // Renewal: viewers against what they cost, and how patient the buyer is.
 const odds=Math.max(.05,Math.min(.95,.35+(viewers/[1.6,2.4,4][s.scale]-.8)*.45+(q-60)/100+PCO_BUYER[o.b][2]*.2+(s.cliff?.07:0)-Math.max(0,n-4)*.08)),renewed=ch(odds);season.renewed=renewed?1:0;s.cliff=0;
 const head=s.title+" season "+n+": "+viewers+" million viewers an episode, critics "+q+", audience "+pop+". ";
 if(renewed){s.stage="go";for(const m of s.cast)if(m.a&&n>=2&&!m.a.self)m.a.want=Math.round(m.a.pay*(hit?1.4:1.15));pcoReport(p,head+PCO_BUYER[o.b][0]+" renewed it.")}
 else{if(season.cliff){pcoRep(p,-4);season.angry=1}pcoEndShow(p,s,"cancelled");pcoReport(p,head+PCO_BUYER[o.b][0]+" cancelled it."+(season.angry?" The cliffhanger will never be answered, and fans are furious.":""))}}
function pcoEndShow(p,s,why){s.stage="ended";s.why=why;pcoFreeSet(p,s);const w=pcoRunner(p,s);if(w&&w.job==="s"+s.id)w.job=null;delete s.run;s.pool={};delete s.offers}
const pcoTvLeft=s=>s.seasons.reduce((n,x)=>n+PCO_TAIL.reduce((a,r,i)=>a+(i<x.yr?0:Math.round((x.tail||0)*r)),0),0);
/** What a season has made: what has come in and what is still expected, less what it cost. */
const pcoSeasonNet=x=>x.net+(x.lib||0)+PCO_TAIL.reduce((a,r,i)=>a+(i<x.yr?0:Math.round((x.tail||0)*r)),0);
const pcoShowScore=s=>{const L=s.seasons,avg=k=>Math.round(L.reduce((n,x)=>n+x[k],0)/L.length);return{q:avg("q"),pop:avg("pop")}};
/** What goes wrong on a show: [title, text, [answer, effect, chance, effect if not, good news, bad news]] */
const PCO_TVEV=[
 ["The writers' room is at war","Two of the staff writers on {t} will not sit at the same table.",[["Let them fight it out",{},55,{q:-5,mor:-6},"The scripts got sharper for it.","One walked, and took an arc along."],["Bring in a script doctor",{cost:3,q:2},100,null,"A calm voice and clean drafts."]]],
 ["Scripts are running late","Episode six of {t} does not exist, and it shoots in nine days.",[["Shut down for two weeks",{cost:5},100,null,"Expensive, and the pages arrived."],["Shoot what you have",{},45,{q:-7,mor:-5},"Nobody could tell.","It shows on screen."]]],
 ["Notes from the buyer","The buyer of {t} wants it lighter, faster and with a dog.",[["Take the notes",{q:-3,pop:4},100,null,"It is a friendlier show now."],["Push back",{q:3},55,{pop:-4,mor:-3},"They gave in.","They stopped promoting it."]]],
 ["Your lead wants out early","{l} has a film offer that overlaps the last two episodes of {t}.",[["Write around it",{q:-3},70,{q:-7,pop:-4},"The other characters carried it.","The finale feels empty."],["Move the schedule",{cost:6},100,null,"Everyone waited. The finale is whole."]]],
 ["A leak","The ending of {t} is all over the internet.",[["Reshoot the ending",{cost:5,buzz:3},100,null,"The new ending is better kept."],["Leave it",{pop:-4},40,{pop:3,buzz:4},"It hurt a little.","The talk only made people curious."]]],
 ["Burnout","The crew on {t} has been working fourteen-hour days for a month.",[["Add a second unit",{cost:4,mor:8},100,null,"People are sleeping again."],["Push through",{},50,{mor:-12,q:-4,karma:-3},"They made the dates.","Two quit and one collapsed."]]],
 ["The director of the week","The director hired for episode four of {t} is shooting it like a perfume advert.",[["Replace them",{cost:3},100,null,"The next one understood the show."],["Let it be different",{},40,{q:-4,pop:-3},"Critics called it the best hour of the year.","Viewers thought their screens were broken."]]],
 ["A fire on the stage","A lamp fell and the main set of {t} is scorched.",[["Rebuild it properly",{cost:6},100,null,"It looks better than before."],["Paint over it",{},55,{q:-5,pop:-3},"Under the lights nobody sees.","Viewers noticed by episode two."]]]];
function pcoTvApply(p,s,fx){const rows=[];for(const[k,v]of Object.entries(fx||{})){if(!v)continue;if(k==="cost"){const n=Math.round((s.run?.cost||s.budget)*v/100);p.cash-=n;if(s.run)s.run.extra+=n;rows.push(["Money","−"+money(n)])}else if(k==="q"){s.q+=v;rows.push(["Quality",(v>0?"+":"−")+Math.abs(v)])}else if(k==="pop"||k==="buzz"){s.buzz+=v;rows.push(["Buzz",(v>0?"+":"−")+Math.abs(v)])}else if(k==="mor"){s.mor=clamp(s.mor+v);rows.push(["Crew morale",(v>0?"+":"−")+Math.abs(v)])}else{add(k,v);rows.push([cap(k),(v>0?"+":"−")+Math.abs(v)])}}return rows}
function pcoTvEvent(p,s,i=ri(0,PCO_TVEV.length-1)){const e=PCO_TVEV[i],w=pcoRunner(p,s),fill=t=>t.replaceAll("{t}",s.title).replaceAll("{l}",s.cast[0].a.n);
 // A showrunner deals with most things and tells you after.
 if(w&&ch(.75)){const x=e[2][ch(w.skill/100)?(e[2][1][2]===100?1:0):ri(0,1)],ok=x[2]>=100||ch(x[2]/100);pcoTvApply(p,s,ok?x[1]:x[3]);pcoReport(p,s.title+": "+e[0].toLowerCase()+". "+w.n+" chose to "+x[0].toLowerCase()+". "+(ok?x[4]:x[5]));return false}
 queueP({kind:"pcop",ctx:{id:"tv",s:s.id,e:i},cat:w?w.n+" calls":"On your show",title:e[0],tone:"friend",text:fill(e[1]),rows:e[2].map(x=>[x[0],x[2]>=100?"Certain":x[2]+"% it goes well"]),choices:opts(...e[2].map(x=>{const pct=Math.max(x[1]?.cost||0,x[3]?.cost||0);return x[0]+(pct?" · "+money(Math.round(s.run.cost*pct/100)):"")}))});return true}
function pcoTvAnswer(p,x,i,done){const s=pcoShow(p,x.s);if(!s)return;
 if(x.id==="tv"){const e=PCO_TVEV[x.e],o=e?.[2][i];if(!o||s.stage!=="film")return;const ok=o[2]>=100||ch(o[2]/100),rows=pcoTvApply(p,s,ok?o[1]:o[3]),n=(p.reports||[]).length;pcoDeliver(p,s);const after=p.reports.splice(n).join(" ");return done(ok?"Back to work":"Trouble on the show",(ok?o[4]:o[5])+(after?" "+after:""),ok?"yes":"no",rows)}
 const m=s.cast[x.m];if(x.id!=="tvraise"||!m?.a)return;const ask=m.a.want;delete m.a.want;
 if(i===0){m.a.pay=ask;return done("A raise",m.a.n+" is back at "+money(ask)+" a season.","yes")}
 if(i===1&&ch(.45))return done("They stayed",m.a.n+" took the old pay, and remembers it.","yes");
 const n=m.a.n;m.a=null;s.buzz-=5;s.left=1;return done("Written out",n+" leaves "+s.title+". Cast someone new before the next season.","no")}
/** A year of television. One news card covers every show. */
function pcoTvYear(p){const c=C();let asked=0;
 for(const s of pcoShows(p))for(const x of s.seasons)if(x.tail&&x.yr<PCO_TAIL.length&&x.age<c.age){const n=Math.round(x.tail*PCO_TAIL[x.yr]);p.cash+=n;x.lib+=n;x.yr++;p.lastYear.royalty+=n}
 if(c.prison||c.fugitive){for(const s of pcoShows(p))if(s.stage==="film"){pcoEndShow(p,s,"shut down");tell("work","With you gone, "+s.title+" was shut down. The money spent is lost.",{k:p.name,ic:"film",h:"A show shut down",p:62,tone:"no"})}return}
 for(const s of pcoLive(p)){
  if(s.stage==="film"){if(s.late){delete s.late;pcoReport(p,s.title+" slipped a year while its set was rebuilt.");continue}if(!s.run.asked&&asked<1&&ch(.45)&&!s.run.pilot&&pcoTvEvent(p,s)){asked++;s.run.asked=1}else pcoDeliver(p,s)}
  else if(s.stage==="go"){s.wait=(s.wait||0)+1;if(s.wait>=2){pcoEndShow(p,s,"lapsed");pcoReport(p,"You left "+s.title+" waiting too long, and the order lapsed.");continue}
   const i=s.cast.findIndex(m=>m.a?.want);if(i>=0){const m=s.cast[i];queueP({kind:"pcop",ctx:{id:"tvraise",s:s.id,m:i},cat:s.title,title:m.a.n+" wants more",tone:"friend",text:"The show is a fixture now, and "+m.a.n+" knows it.",rows:[["Paid now",money(m.a.pay)+" a season"],["Asks",money(m.a.want)]],choices:opts("Pay it · "+money(m.a.want)+" a season","Ask them to stay as they are","Write them out")})}}}
 // Streamers fall out of love with a genre now and then.
 if(ch(.12)){const b=ri(0,PCO_BUYER.length-1);(p.cold||(p.cold={}))[b]=c.age+2;if(pcoLive(p).length)pcoReport(p,PCO_BUYER[b][0]+" is cutting what it buys for the next two years.")}}

// ---- What the player taps: television ----
function pcoTvScreen(){const p=C().pco;if(!p||pcoStop())return pcoScreen();const live=pcoLive(p),past=pcoShows(p).filter(s=>s.stage==="ended"&&s.seasons.length);
 return{title:"Television",html:card(null,'<div class="muted">A show is sold to a buyer and filmed a season at a time. Cost-plus is safe. A license costs you money now and can pay for years.</div>')
  +sec("Your shows ("+live.length+" of "+pcoShowMax(p)+")")+(live.map(s=>pcoGo("pcoshow|"+s.id,s.title,pcoTvStage(s))).join("")||card(null,"Nothing on the air or in the works."))
  +sec("Pitches this year")+(pcoShowStop(p)?card(null,'<div class="muted">'+pcoShowStop(p)+" End one to take on another.</div>"):"")+pcoIdeas().filter(x=>!pcoShows(p).some(s=>s.title===x.title)).map(x=>pcoRow("idea|"+x.k,x.title,x.genre+" · "+PCO_TV[x.scale][0].toLowerCase()+" · "+money(x.price),{bar:x.est,off:!!pcoShowStop(p)})).join("")
  +(past.length?sec("Past shows")+past.map(s=>pcoGo("pcoshow|"+s.id,s.title,s.seasons.length+" season"+(s.seasons.length>1?"s":"")+" · "+s.why)).join(""):"")}}
const pcoTvStage=s=>s.stage==="dev"?(s.deal?PCO_BUYER[s.deal.b][0]+" ordered "+(s.deal.pilot&&!s.piloted?"a pilot":"it"):"In development"):s.stage==="film"?"Filming "+(s.run.pilot?"the pilot":"season "+pcoSeasonNo(s)):s.stage==="go"?"Season "+pcoSeasonNo(s)+" is ordered":s.why;
PCO_OPS.idea=(p,a1)=>{const x=pcoIdeas().find(y=>y.k===+a1);if(!x||pcoShows(p).some(s=>s.title===x.title))return pcoNo("That pitch is gone.");return pcoAsk(x.title,x.line,[["Genre",x.genre],["Format",PCO_TV[x.scale][0]+", "+PCO_TV[x.scale][1]+" episodes"],["Usual cost a season",money(px(PCO_TV[x.scale][2])*PCO_TV[x.scale][1])],["Price",money(x.price)]],[["Buy it · "+money(x.price),"ideaBuy|"+x.k],["Never mind","cancel"]],{cat:"Television",meters:[["Script, as you read it",x.est]]})};
PCO_OPS.ideaBuy=(p,a1)=>{const x=pcoIdeas().find(y=>y.k===+a1),why=pcoShowStop(p);if(why)return pcoNo(why);if(!x||pcoShows(p).some(s=>s.title===x.title))return pcoNo("That pitch is gone.");if(p.cash<x.price)return pcoNo("The company needs "+money(x.price)+".");p.cash-=x.price;pcoNewShow(p,x);return pcoDone("Yours",x.title+" is in development. Cast it, then pitch it to buyers.")};
function pcoShowScreen(id){const p=C().pco,s=p&&pcoShow(p,id);if(!s||pcoStop())return pcoTvScreen();const x=s.id,w=pcoRunner(p,s),free=s.stage==="dev"||s.stage==="go",set=pcoSetOf(s),score=s.seasons.length&&pcoShowScore(s);
 let h=card(s.title,'<div class="muted">'+esc(s.line)+'</div>'+il("Genre",s.genre)+il("Format",PCO_TV[s.scale][0])+(s.fr&&!s.seasons.length?il("Fans expect","critics about "+s.fr.q):"")+il("Status",cap(pcoTvStage(s)))+(s.deal?il("Buyer",PCO_BUYER[s.deal.b][0]+" · "+pcoOfferText(s,s.deal)):""));
 if(score)h+=sec("The show overall")+pcoSites(pcoSeasonFilm(s,null)).slice(0,4).map((v,i)=>pcoRow("tvsite|"+x+"|0|"+i,v.n,v.score)).join("")+sec("Seasons")+s.seasons.map(y=>pcoGo("pcoseason|"+x+"|"+y.n,"Season "+y.n,y.viewers+" million viewers · critics "+y.q+" · "+(pcoSeasonNet(y)>=0?"profit ":"loss ")+money(Math.abs(pcoSeasonNet(y))),{bar:y.pop})).join("");
 if(free){h+=sec("People")+pcoRow("tvrunner|"+x,w?w.n:"Choose a Showrunner",w?"Showrunner · skill "+w.skill:"Without one, a hired hand runs it",w?{bar:w.skill}:{})
   +s.cast.map((m,i)=>pcoRow("tvcast|"+x+"|"+i,m.a?m.a.n:"Cast the "+m.role.toLowerCase(),m.a?m.role+" · "+money(m.a.pay)+" a season":"Nobody yet",m.a?{bar:m.a.perf,off:!!s.seasons.length}:{})).join("")
   +sec("How it's made")+pcoRow("tvmoney|"+x,"Season Budget",money(s.budget)+" · "+(s.drop?"an episode a week":"all at once"),{off:!!s.deal&&!s.seasons.length})+pcoRow("tvstyle|"+x+"|look","The Look",PCO_LOOK.filter(k=>pcoShown(s,k)).map(k=>PCO_OPT[k][1][pcoOpts(s)[k]][0]).slice(0,2).join(" · "))+pcoRow("tvstyle|"+x+"|film","The Show",PCO_OPT.rate[1][pcoOpts(s).rate][0]+(s.cliff?" · ends on a cliffhanger":""))
   +pcoRow("tvset|"+x,"Its Stage",set?pcoSetName(set)+(set.left?" · ready at age "+pcoReadyAge(set.left):" · held until the show ends"):"A rented stage");
  h+=sec("Start");if(!s.deal)h+=pcoRow("pitch|"+x,"Pitch It to Buyers",pcoTvReady(s)||"See who wants it",{off:!!pcoTvReady(s)});
  else{const N=pcoTvNow(s),why=pcoTvReady(s)||(set?.left?"The set is still being built":null);h+=pcoRow("tvgo|"+x,N.pilot?"Film the Pilot":"Film Season "+pcoSeasonNo(s),why||"Costs "+money(N.cost+N.over)+" now",{off:!!why})}
  h+=pcoRow("tvend|"+x,s.seasons.length?"End the Show":"Drop the Show",s.seasons.length?"Fans will not thank you":"What you've spent is gone")}
 else if(s.stage==="film")h+=card(null,"The cameras are rolling. Age up to see how it goes.")+(w?card(null,il("Showrunner",w.n)):"");
 if(s.seasons.length)h+=pcoFrRows(p,"s:"+s.id);
 return{title:s.title,html:h}}
const pcoDevShow=(p,id)=>{const s=pcoShow(p,id);return s&&(s.stage==="dev"||s.stage==="go")?s:null};
PCO_OPS.tvrunner=(p,a1)=>{const s=pcoDevShow(p,a1);if(!s)return pcoNo("That show is busy.");const L=pcoStaff(p).filter(w=>!w.job&&w.id!==s.w&&!pcoShows(p).some(o=>o!==s&&o.w===w.id&&o.stage!=="ended")&&pcoReach(w)>=s.scale+1);
 if(!L.length&&!s.w)return pcoNo(pcoStaff(p).length?"No free producer is big enough to run it.":"Hire a producer first.");
 return pcoAsk("Showrunner","They run every season and keep the room together.",L.slice(0,4).map(w=>[w.n,"skill "+w.skill+" · "+(w.likes.includes(s.genre)?"loves "+s.genre.toLowerCase():"not their genre")]),[...L.slice(0,4).map(w=>[w.n,"tvrun|"+s.id+"|"+w.id]),...(s.w?[["No showrunner","tvrun|"+s.id+"|0"]]:[]),["Never mind","cancel"]],{cat:"Television"})};
PCO_OPS.tvrun=(p,a1,a2)=>{const s=pcoDevShow(p,a1);if(!s)return pcoNo("That show is busy.");const old=pcoRunner(p,s);if(old&&s.seasons.length){old.loyal=clamp(old.loyal-10);s.buzz-=3}const w=+a2?pcoMan(p,a2):null;if(+a2&&(!w||w.job))return pcoNo("They're busy.");s.w=w?w.id:null;delete s.offers;return pcoDone("Decided",w?w.n+" will run "+s.title+".":"Nobody is running it now.","")};
PCO_OPS.tvcast=(p,a1,a2)=>{const s=pcoDevShow(p,a1),m=s?.cast[+a2];if(!m)return pcoNo("That show is busy.");if(m.a){if(s.seasons.length)return pcoNo("The audience knows them now.");m.a=null;delete s.offers;return pcoDone("Recast","The part is open again.","")}
 const L=pcoCastPool(p,s,+a2).slice(0,5);return pcoAsk("Cast the "+m.role,s.title+". Pay is for one season.",L.map(x=>[x.n,"skill "+x.skill+" · fame "+x.fame+" · "+money(x.ask)]),[...L.map((x,k)=>[x.n+" · "+pcoYes(p,s,x,1)+"% yes","tvpick|"+s.id+"|"+a2+"|"+k]),["Never mind","cancel"]],{cat:"Casting"})};
PCO_OPS.tvpick=(p,a1,a2,v,a3)=>{const s=pcoDevShow(p,a1),m=s?.cast[+a2],x=s?.pool[+a2]?.[+a3];if(!x||m.a)return pcoNo("They've taken other work.");if(!ch(pcoYes(p,s,x,1)/100)){s.pool[+a2].splice(+a3,1);return pcoNo(x.n+" turned it down.")}pcoSign(p,s,+a2,x,x.ask);delete s.offers;return pcoDone("Cast",x.n+" is your "+m.role.toLowerCase()+".")};
PCO_OPS.tvmoney=(p,a1)=>{const s=pcoDevShow(p,a1);if(!s)return pcoNo("That show is busy.");if(s.deal&&!s.seasons.length)return pcoNo("The buyer approved this budget.");return pcoAsk("Season Budget",PCO_TV[s.scale][1]+" episodes. Buyers balk at a budget far above the usual one.",[["Shows like this cost","about "+money(s.need)]],[["Set it","tvmoneyDo|"+s.id],["Never mind","cancel"]],{cat:"Money",form:[{type:"range",id:"pf1",label:"Budget a season",min:Math.round(s.need*.5/1000)*1000,max:Math.round(s.need*2/1000)*1000,step:1000,val:s.budget},{type:"select",id:"pd",label:"How it comes out",val:s.drop,opts:[[1,"An episode a week · talk builds"],[0,"All at once · more viewers at first"]]}]})};
PCO_OPS.tvmoneyDo=(p,a1,a2,v)=>{const s=pcoDevShow(p,a1);if(!s)return pcoNo("That show is busy.");s.budget=Math.max(Math.round(s.need*.5),Math.min(Math.round(s.need*2),Math.round(+v.pf1||s.budget)));s.drop=+v.pd?1:0;delete s.offers;return pcoDone("Budget set",money(s.budget)+" a season.")};
PCO_OPS.tvstyle=(p,a1,which)=>{const s=pcoDevShow(p,a1);if(!s)return pcoNo("That show is busy.");const r=pcoStylePopup(s,which,"tvstyleDo");if(which==="film"&&r.ask)r.ask.form.push({type:"select",id:"cliff",label:"How the season ends",val:s.cliff?1:0,opts:[[0,"Wrap it up"],[1,"On a cliffhanger · renewal likelier, fans angry if cancelled"]]});return r};
PCO_OPS.tvstyleDo=(p,a1,which,v)=>{const s=pcoDevShow(p,a1);if(!s)return pcoNo("That show is busy.");const o=pcoOpts(s);for(const k of which==="look"?PCO_LOOK:PCO_FILM){const i=+v["o_"+k];if(v["o_"+k]!=null&&PCO_OPT[k][1][i]&&pcoAllowed(s,k,i))o[k]=i}if(v.cliff!=null)s.cliff=+v.cliff?1:0;return pcoDone("Decided",s.title+" will be made that way.")};
PCO_OPS.tvset=(p,a1)=>{const s=pcoDevShow(p,a1);if(!s)return pcoNo("That show is busy.");const set=pcoSetOf(s),looks=PCO_GLOOK[s.genre]||["city","home"];
 if(set)return pcoAsk(pcoSetName(set),"A running show holds its set. Moving out frees it for other work, but rebuilding elsewhere can hurt a season.",[["Country",pcoPlace(set.loc||0)],["Set quality",set.q+"/100"]],[["Move the show out","tvunset|"+s.id],["Keep it here","cancel"]],{cat:"Sets"});
 const free=pcoSets(p).filter(x=>!x.left&&!x.job&&looks.includes(x.look));return pcoAsk("Its Stage","A rented stage costs nothing extra. Your own set is held for as long as the show runs.",free.slice(0,2).map(x=>[pcoSetName(x),pcoPlace(x.loc||0)+" · quality "+x.q]),[...free.slice(0,2).map(x=>["Use my "+pcoSetName(x).toLowerCase(),"tvuse|"+s.id+"|"+x.id]),...looks.slice(0,3).map(k=>["Build: "+PCO_LOOKS[k][0].toLowerCase(),"tvbuild|"+s.id+"|"+k]),["Keep renting","cancel"]],{cat:"Sets"})};
PCO_OPS.tvuse=(p,a1,a2)=>{const s=pcoDevShow(p,a1),x=pcoSet(p,a2);if(!s||s.set||!x||x.job||x.left)return pcoNo("That set isn't free.");x.job="s"+s.id;x.out=0;s.set=x.id;s.loc=x.loc||0;pcoOpts(s).place=1;return pcoDone("Booked","The "+pcoSetName(x).toLowerCase()+" is held for "+s.title+".")};
PCO_OPS.tvbuild=(p,a1,look)=>{const s=pcoDevShow(p,a1);if(!s||s.set||!PCO_LOOKS[look])return pcoNo("That can't be built now.");return pcoPacePopup(p,s.size,look,"tvbuildDo|"+s.id+"|"+look,null,s.loc)};
PCO_OPS.tvbuildDo=(p,a1,look,v,pace)=>{const s=pcoDevShow(p,a1),P=+pace;if(!s||s.set||!PCO_LOOKS[look]||!PCO_PACE[P])return pcoNo("That can't be built now.");const Q=pcoQuote(p,s.size,look,P,null,s.loc);if(p.cash<Q.cost)return pcoNo("The company needs "+money(Q.cost)+".");const{s:x}=pcoBuild(p,s.size,look,P,null,s.loc);x.job="s"+s.id;s.set=x.id;pcoOpts(s).place=1;return pcoSettle(p,x,"Ground broken","Ready at age "+pcoReadyAge(x.left)+".")};
PCO_OPS.tvunset=(p,a1)=>{const s=pcoDevShow(p,a1);if(!s||!s.set)return pcoNo("There's nothing to move.");pcoFreeSet(p,s);if(s.seasons.length&&ch(.4)){s.buzz-=6;return pcoDone("Moved","The new stage never quite matches. Viewers may notice.","no")}return pcoDone("Moved","The set is free for other work.","")};
PCO_OPS.pitch=(p,a1)=>{const s=pcoDevShow(p,a1);if(!s||s.deal)return pcoNo("It's already sold.");const why=pcoTvReady(s);if(why)return pcoNo(why+".");const L=pcoOffers(p,s);if(!L.length)return pcoNo("Nobody made an offer. Try a better showrunner, cast or budget, or come back next year.");
 return pcoAsk("Offers for "+s.title,"Cost-plus: "+PCO_DEAL.plus[1].replace("They","they")+". License: "+PCO_DEAL.lic[1].replace("They","they")+".",L.map(o=>[PCO_BUYER[o.b][0],PCO_DEAL[o.k][0]+": "+pcoOfferText(s,o)]),[...L.map((o,i)=>[PCO_BUYER[o.b][0]+" · "+PCO_DEAL[o.k][0].toLowerCase(),"sell|"+s.id+"|"+i]),["Turn them down","cancel"]],{cat:"Television"})};
PCO_OPS.sell=(p,a1,a2)=>{const s=pcoDevShow(p,a1),o=s?.offers?.list[+a2];if(!o||s.deal)return pcoNo("That offer is gone.");s.deal=o;delete s.offers;return pcoDone("Sold",PCO_BUYER[o.b][0]+" takes "+s.title+(o.pilot?", starting with a pilot.":"."),"yes")};
PCO_OPS.tvgo=(p,a1,a2)=>{const s=pcoDevShow(p,a1);if(!s||!s.deal||pcoTvReady(s)||pcoSetOf(s)?.left)return pcoNo("It isn't ready.");const N=pcoTvNow(s),all=N.cost+N.over;if(p.cash<all)return pcoNo("The company needs "+money(all)+".");
 if(a2!=="1")return pcoAsk(N.pilot?"Film the Pilot":"Film Season "+pcoSeasonNo(s),"The buyer pays when you deliver.",[["Production",money(N.cost)],...(N.over?[["Company overhead",money(N.over)]]:[]),["Buyer will pay","about "+money(Math.round(N.cost*(s.deal.k==="plus"?1+s.deal.fee:s.deal.share)))]],[["Start filming · "+money(all),"tvgo|"+s.id+"|1"],["Never mind","cancel"]],{cat:"Greenlight"});
 const w=pcoRunner(p,s);if(w&&w.job&&w.job!=="s"+s.id)return pcoNo(w.n+" is on another project.");s.wait=0;for(const m of s.cast)if(m.a)delete m.a.want;pcoTvFilm(p,s);add("stress",3);return pcoDone("Rolling",s.title+" is filming. Age up to deliver it.")};
PCO_OPS.tvend=(p,a1,a2)=>{const s=pcoDevShow(p,a1);if(!s)return pcoNo("That show is busy.");if(a2!=="1")return pcoAsk((s.seasons.length?"End ":"Drop ")+s.title,s.seasons.length?"There will be no more seasons.":"Walk away from it.",[],[[s.seasons.length?"End the show":"Drop it","tvend|"+s.id+"|1"],["Never mind","cancel"]],{cat:"Television"});
 const last=s.seasons.at(-1),angry=last?.cliff&&last.renewed;if(s.stage==="go")pcoRep(p,angry?-6:-2);if(!s.seasons.length&&!s.deal){p.shows=p.shows.filter(x=>x!==s);pcoFreeSet(p,s);return pcoDone("Dropped",s.title+" is back in a drawer.","",{gone:1})}pcoEndShow(p,s,"ended by you");return pcoDone("Ended",s.title+" is over."+(angry?" The fans are furious about the cliffhanger.":""),"")};

// ---- A season's page ----
/** A season, or the whole show, in the shape the review sites read. */
function pcoSeasonFilm(s,x){const y=x||{...s.seasons.at(-1),...pcoShowScore(s)};return{id:s.id*100+(x?x.n:0),title:s.title,age:y.age,genre:s.genre,q:y.q,pop:y.pop,tags:y.tags,dir:y.by||"The showrunner",cast:y.cast,rate:y.rate,script:y.script,perf:y.perf,dirS:y.dirS,box:Math.round(y.viewers*px(5e5))}}
PCO_OPS.tvsite=(p,a1,a2,v,a3)=>{const s=pcoShow(p,a1),x=s&&+a2?s.seasons[+a2-1]:null;if(!s||!s.seasons.length)return pcoNo("That page is gone.");const site=pcoSites(pcoSeasonFilm(s,x))[+a3];if(!site)return pcoNo("That page is gone.");return pcoAsk(site.n,"",site.rows,[["Close","cancel"]],{cat:"Reviews",desc:(x?"Season "+x.n:"The whole show")+": "+site.score})};
/** Viewers episode by episode, in millions. */
function pcoEpisodes(s,x){const n=PCO_TV[s.scale][1],grow=(x.pop-60)/400,raw=Array.from({length:n},(_,i)=>x.drop?Math.max(.35,1+grow*i-(i&&i<3?.06:0)+(i===n-1?.08:0)):Math.max(.25,1.7*(.86**i))),avg=raw.reduce((a,b)=>a+b,0)/n;return raw.map(v=>Math.round(x.viewers*v/avg*10)/10)}
function pcoSeasonScreen(arg){const[a,b]=String(arg).split("|"),p=C().pco,s=p&&pcoShow(p,a),x=s?.seasons[+b-1];if(!x)return pcoTvScreen();const net=pcoSeasonNet(x),left=pcoSeasonNet(x)-x.net-(x.lib||0),E=pcoEpisodes(s,x);
 let h=card(s.title+": season "+x.n,il("Buyer",PCO_BUYER[x.buyer][0]+" · "+PCO_DEAL[x.deal][0].toLowerCase())+il("Aired at your age",x.age)+il("Viewers an episode",x.viewers+" million")+il(net>=0?"Profit":"Loss",money(Math.abs(net)),net>=0?"var(--green)":"var(--coral)")+il("Renewed",x.renewed?"Yes":"No"));
 h+=sec("Reviews")+pcoSites(pcoSeasonFilm(s,x)).map((v,i)=>pcoRow("tvsite|"+s.id+"|"+x.n+"|"+i,v.n,v.score)).join("");
 h+=sec("Money")+card(null,il("Cost of the season",money(x.cost))+(x.over?il("Of which overhead and overruns",money(x.over)):"")+il("Buyer paid",money(x.paid))+(x.bonus?il("Rerun package sold",money(x.bonus)):"")+(x.cut?il("Showrunner's profit share",money(x.cut)):"")+(x.deal==="lic"?il("Sales abroad so far",money(x.lib||0))+il("Still expected",money(left)):"")+il(net>=0?"Profit":"Loss",money(Math.abs(net))));
 h+=sec("Who watched")+card("Millions, episode by episode",pcoBars(E.map((v,i)=>["Episode "+(i+1),v,v+" million"])));
 h+=card("Made by",il("Showrunner",x.by||"A hired hand")+il("Starring",x.cast.join(", ")));
 return{title:"Season "+x.n,html:h}}

// ===== Backlots: land with stages in a shooting country. Sets stand in its spaces. =====
const PCO_LOT={land:3e7,more:2e7,months:24,moreMonths:12,max:8,upkeep:.04,rent:.065,save:.03};
const pcoLots=p=>p.lots||(p.lots=[]);
const pcoLot=(p,id)=>pcoLots(p).find(l=>l.id===+id);
const pcoLotAt=(p,loc)=>pcoLots(p).find(l=>l.loc===(loc||0));
const pcoLotName=l=>l.loc?"Your lot in "+PCO.loc[l.loc][0]:"Your home lot";
/** Sets standing on a lot. One that shares a stage takes no space of its own. */
const pcoOnLot=(p,l)=>pcoSets(p).filter(s=>s.lot===l.id);
/** Sharing holds only while the other set is still on the same lot. */
const pcoSharer=(p,s)=>!!s.share&&pcoSets(p).some(h=>h.id===s.share&&h.lot===s.lot);
const pcoLotFree=(p,l)=>Math.max(0,l.spaces-pcoOnLot(p,l).filter(s=>!pcoSharer(p,s)).length);
const pcoShared=(p,s)=>!!s&&!!s.lot&&(pcoSharer(p,s)||pcoSets(p).some(x=>x.share===s.id&&x.lot===s.lot));
const pcoLotPrice=(loc,pace)=>Math.round(px(PCO_LOT.land)*PCO_LAND[loc][0]*PCO_PACE[pace][2]/1e5)*1e5;
const pcoMorePrice=(l,pace)=>Math.round(px(PCO_LOT.more)*PCO_LAND[l.loc][0]*PCO_PACE[pace][2]/1e5)*1e5;
const pcoLotMonths=(loc,pace,base)=>Math.ceil(base*PCO_LAND[loc][1]*PCO_PACE[pace][1]);
/** What a buyer would give today. Land creeps up over the years. */
const pcoLotSale=l=>Math.round(l.spent*(.65+Math.min(.35,Math.max(0,C().age-l.age)*.02)));
const pcoMoveCost=s=>Math.round(s.spent*.2);
const pcoNewLot=(p,loc,pace)=>{const cost=pcoLotPrice(loc,pace);p.cash-=cost;const l={id:++p.sid,loc,spaces:2,left:pcoLotMonths(loc,pace,PCO_LOT.months),adding:0,spent:cost,rent:1,age:C().age,last:0};pcoLots(p).push(l);return l};
/** Put a new set on your lot if there is room. Says what happened, or asks what should give way. */
function pcoSettle(p,s,title,msg){const l=pcoLotAt(p,s.loc);if(!l||s.lot===l.id||(l.left&&!l.adding))return pcoDone(title,msg);
 if(pcoLotFree(p,l)>0){s.lot=l.id;return pcoDone(title,msg+" It stands on "+pcoLotName(l).toLowerCase()+".")}
 const there=pcoOnLot(p,l).filter(x=>!x.share&&x!==s&&!pcoShared(p,x)&&!x.left).slice(0,2),who=x=>pcoHolder(p,x)?.title||"stored "+pcoSetName(x).toLowerCase();
 return pcoAsk("Your Lot Is Full",msg+" Every space on "+pcoLotName(l).toLowerCase()+" is taken, so it goes up on rented ground unless something gives way.",pcoOnLot(p,l).filter(x=>!x.share).slice(0,4).map(x=>[cap(who(x)),pcoLotUntil(p,x)]),
  [...there.flatMap(x=>[["Move out "+who(x)+" · "+money(pcoMoveCost(x)),"lotBump|"+s.id+"|"+x.id],...(pcoHolder(p,x)?.tv?[["Share "+who(x)+"'s stage · "+money(Math.round(x.spent*.1)),"lotShare|"+s.id+"|"+x.id]]:[])]),...(!l.adding&&l.spaces<PCO_LOT.max?[["Add two stages · "+money(pcoMorePrice(l,0)),"lotMoreDo|"+l.id+"|0"]]:[]),["Use rented ground","cancel"]],{cat:"Backlot"})}
const pcoLotUntil=(p,s)=>{const h=pcoHolder(p,s);return s.left?"building, ready at age "+pcoReadyAge(s.left):h?(h.tv?"held until the show ends":"held until filming ends"):"standing idle"};
/** Moving a held set off the lot means building it again somewhere else. */
function pcoMoveOff(p,s){const n=pcoMoveCost(s);p.cash-=n;s.spent+=n;delete s.lot;delete s.share;for(const x of pcoSets(p))if(x.share===s.id)delete x.share;
 const t=pcoLive(p).find(x=>"s"+x.id===s.job);if(!t)return "It cost "+money(n)+".";t.buzz-=3;if(ch(.35)){t.late=1;return "It cost "+money(n)+", and the rebuild will make the next season of "+t.title+" a year late."}return "It cost "+money(n)+". "+t.title+" stays on schedule."}
/** A year passes on every lot. */
function pcoLotYear(p){const c=C();for(const l of pcoLots(p)){
  if(l.left>0){l.left=Math.max(0,l.left-12);if(!l.left){if(l.adding){l.spaces+=l.adding;l.adding=0;pcoReport(p,"The new stages on "+pcoLotName(l).toLowerCase()+" are ready.")}else pcoReport(p,pcoLotName(l)+" is open.")}}
  const open=!l.left||l.adding,up=Math.round(l.spent*PCO_LOT.upkeep);p.cash-=up;p.lastYear.bills+=up;
  let rent=0;if(open&&l.rent)for(let i=0;i<pcoLotFree(p,l);i++)rent+=Math.round(l.spent/(l.spaces+l.adding)*PCO_LOT.rent*ri(25,120)/100);l.last=rent;p.cash+=rent;p.lastYear.royalty+=rent;
  if(open&&ch(.05)){const bill=Math.round(l.spent*.03);p.cash-=bill;pcoReport(p,pick(["A storm tore roofs off","A brush fire reached","Flooding got into"])+" "+pcoLotName(l).toLowerCase()+". Repairs cost "+money(bill)+".")}}
 const L=pcoLots(p).filter(l=>!l.left&&!pcoOnLot(p,l).some(s=>s.job));
 if(L.length&&!S.pending&&!C().prison&&ch(.06)){const l=pick(L),n=Math.round(l.spent*(1.1+ri(0,30)/100));queueP({kind:"pcop",ctx:{id:"lotbuy",l:l.id,n},cat:"Backlot",title:"A developer wants your land",tone:"friend",text:"They would build apartments where "+pcoLotName(l).toLowerCase()+" stands.",rows:[["They offer",money(n)],["You have spent",money(l.spent)],["Rent last year",money(l.last)]],choices:opts("Sell for "+money(n),"Keep the lot")})}}
const pcoSellLot=(p,l,n)=>{for(const s of pcoOnLot(p,l)){delete s.lot;delete s.share}p.cash+=n;p.lots=p.lots.filter(x=>x!==l)};
// ---- What the player taps: backlots ----
function pcoLotScreen(id){const p=C().pco,l=p&&pcoLot(p,id);if(!l||pcoStop())return pcoSetsScreen();const on=pcoOnLot(p,l),free=pcoLotFree(p,l),open=!l.left||l.adding;
 let h=card(pcoLotName(l),il("Status",l.left?(l.adding?"Adding stages, ready at age ":"Being built, ready at age ")+pcoReadyAge(l.left):"Open")+il("Spaces",(l.spaces-free)+" of "+l.spaces+" in use")+il("Upkeep a year",money(Math.round(l.spent*PCO_LOT.upkeep)))+il("Rent last year",money(l.last))+il("Would sell for",money(pcoLotSale(l))));
 h+=sec("Schedule")+on.map(s=>pcoRow("setOne|"+s.id,pcoHolder(p,s)?.title||pcoSetName(s),(s.share?"Shares a stage · ":"")+(pcoHolder(p,s)?pcoSetName(s)+" · ":"")+cap(pcoLotUntil(p,s)),{bar:s.q})).join("")+(open&&free?pcoRow("lotFill|"+l.id,free+" free space"+(free>1?"s":""),l.rent?"Rented to other productions":"Standing empty"):on.length?"":card(null,"Nothing stands here yet."));
 h+=sec("The lot")+pcoRow("lotMore|"+l.id,"Add Two Stages",l.adding||l.left?"Builders are already here":l.spaces>=PCO_LOT.max?"There is no more room":money(pcoMorePrice(l,0))+" and up",{off:!!(l.adding||l.left)||l.spaces>=PCO_LOT.max})+pcoRow("lotRent|"+l.id,l.rent?"Stop Renting Out Space":"Rent Out Free Space",l.rent?"Keep it for your own work":"Earn from empty stages")+pcoRow("lotSell|"+l.id,"Sell the Lot","About "+money(pcoLotSale(l)));
 return{title:"Backlot",html:h}}
PCO_OPS.lotNew=p=>{if(pcoLevel(p)<1)return pcoNo("Only an established company can carry a backlot. Release more films first.");const L=PCO.loc.map((x,i)=>i).filter(i=>!pcoLotAt(p,i));if(!L.length)return pcoNo("You own a lot everywhere you shoot.");
 return pcoAsk("Buy a Backlot","Land and two stages. Building takes about two years. Your sets stand there free of storage, cost less to build, and empty stages earn rent.",[["Company account",money(p.cash)],["Upkeep a year","4% of what it cost"]],[["Buy and build","lotBuy"],["Never mind","cancel"]],{cat:"Backlot",form:[{type:"select",id:"pl",label:"Where",val:L[0],opts:L.map(i=>[i,(i?PCO.loc[i][0]:"At home")+" · "+money(pcoLotPrice(i,0))])},{type:"select",id:"pp",label:"Building pace",val:0,opts:[[0,"Normal hours · listed price"],[1,"Overtime · a quarter more, sooner"],[2,"Around the clock · half more, soonest"]]}]})};
PCO_OPS.lotBuy=(p,a1,a2,v)=>{const loc=+v.pl,P=+v.pp||0;if(pcoLevel(p)<1||!PCO.loc[loc]||!PCO_PACE[P]||pcoLotAt(p,loc))return pcoNo("That can't be bought now.");const n=pcoLotPrice(loc,P);if(p.cash<n)return pcoNo("The company needs "+money(n)+".");const l=pcoNewLot(p,loc,P);return pcoDone("Ground broken",pcoLotName(l)+" cost "+money(n)+" and opens at age "+pcoReadyAge(l.left)+".")};
PCO_OPS.lotMore=(p,a1)=>{const l=pcoLot(p,a1);if(!l||l.adding||l.left||l.spaces>=PCO_LOT.max)return pcoNo("That can't be built now.");return pcoAsk("Add Two Stages","Your other stages stay in use while these go up.",PCO_PACE.map((P,i)=>[P[0],money(pcoMorePrice(l,i))+" · "+pcoWhen(pcoLotMonths(l.loc,i,PCO_LOT.moreMonths))]),[...PCO_PACE.map((P,i)=>[P[0]+" · "+money(pcoMorePrice(l,i)),"lotMoreDo|"+l.id+"|"+i]),["Never mind","cancel"]],{cat:"Backlot"})};
PCO_OPS.lotMoreDo=(p,a1,a2)=>{const l=pcoLot(p,a1),P=+a2||0;if(!l||l.adding||l.left||l.spaces>=PCO_LOT.max||!PCO_PACE[P])return pcoNo("That can't be built now.");const n=pcoMorePrice(l,P);if(p.cash<n)return pcoNo("The company needs "+money(n)+".");p.cash-=n;l.spent+=n;l.adding=2;l.left=pcoLotMonths(l.loc,P,PCO_LOT.moreMonths);return pcoDone("Builders on site","Two more stages, ready at age "+pcoReadyAge(l.left)+".")};
PCO_OPS.lotRent=(p,a1)=>{const l=pcoLot(p,a1);if(!l)return pcoNo("That lot is gone.");l.rent=l.rent?0:1;return pcoDone(l.rent?"Open for rent":"Kept for yourself",l.rent?"Empty stages will be rented out.":"Empty stages will wait for your own work.","")};
PCO_OPS.lotFill=(p,a1)=>{const l=pcoLot(p,a1);if(!l)return pcoNo("That lot is gone.");const L=pcoSets(p).filter(s=>(s.loc||0)===l.loc&&!s.lot).slice(0,4);if(!L.length)return pcoNo("You have no set in this country waiting for a space.");
 return pcoAsk("Move a Set In","Standing on your lot it pays no storage.",L.map(s=>[pcoSetName(s),pcoHolder(p,s)?.title||"idle"]),[...L.map(s=>["Move in the "+pcoSetName(s).toLowerCase(),"lotIn|"+l.id+"|"+s.id]),["Never mind","cancel"]],{cat:"Backlot"})};
PCO_OPS.lotIn=(p,a1,a2)=>{const l=pcoLot(p,a1),s=pcoSet(p,a2);if(!l||!s||s.lot||(s.loc||0)!==l.loc||!pcoLotFree(p,l))return pcoNo("There's no room for it.");s.lot=l.id;return pcoDone("Moved in","The "+pcoSetName(s).toLowerCase()+" stands on "+pcoLotName(l).toLowerCase()+".")};
PCO_OPS.lotOut=(p,a1)=>{const s=pcoSet(p,a1);if(!s||!s.lot||s.left)return pcoNo("It can't be moved.");const held=!!s.job,msg=pcoMoveOff(p,s);return pcoDone("Moved off the lot",msg,held?"no":"")};
PCO_OPS.lotBump=(p,a1,a2)=>{const s=pcoSet(p,a1),x=pcoSet(p,a2),l=x&&pcoLot(p,x.lot);if(!s||!l||s.lot||(s.loc||0)!==l.loc||x.left)return pcoNo("That has changed.");const msg=pcoMoveOff(p,x);s.lot=l.id;return pcoDone("Room made",msg,"")};
PCO_OPS.lotShare=(p,a1,a2)=>{const s=pcoSet(p,a1),x=pcoSet(p,a2),l=x&&pcoLot(p,x.lot);if(!s||!l||s.lot||(s.loc||0)!==l.loc||pcoShared(p,x))return pcoNo("That has changed.");const n=Math.round(x.spent*.1);p.cash-=n;s.lot=l.id;s.share=x.id;return pcoDone("Sharing the stage","It cost "+money(n)+" to make both sets fold away. Each production will work a little worse for it.","")};
PCO_OPS.lotSell=(p,a1,a2)=>{const l=pcoLot(p,a1);if(!l)return pcoNo("That lot is gone.");const busy=pcoOnLot(p,l).find(s=>s.job);if(busy)return pcoNo((pcoHolder(p,busy)?.title||"A production")+" is using a stage there. Move it off first.");const n=pcoLotSale(l);
 if(a2!=="1")return pcoAsk("Sell the Lot",pcoLotName(l)+" and its stages.",[["You get",money(n)],["You spent",money(l.spent)]],[["Sell it · "+money(n),"lotSell|"+l.id+"|1"],["Keep it","cancel"]],{cat:"Backlot"});pcoSellLot(p,l,n);return pcoDone("Sold",money(n)+" goes to the company account.","",{gone:1})};

// ===== Franchises: sequels, spin-offs, what the fans expect, and how quickly they tire. =====
const pcoRoot=x=>x.fr?.root||x.title;
/** Everything already out under one name: films, and shows that have aired. */
const pcoFamily=(p,root)=>[...p.library.filter(f=>pcoRoot(f)===root).map(f=>({title:f.title,age:f.age,q:f.q,pop:f.pop,hit:!!f.hit,show:0,genre:f.genre,fr:f.fr})),
 ...pcoShows(p).filter(t=>t.seasons.length&&pcoRoot(t)===root).map(t=>{const x=t.seasons.at(-1);return{title:t.title,age:x.age,...pcoShowScore(t),hit:t.seasons.some(y=>y.viewers>=[3,4.5,7][t.scale]),show:1,genre:t.genre,fr:t.fr}})];
/** Entries so close together that people tire of them. */
const pcoFrNew=(p,root,but)=>pcoFamily(p,root).filter(x=>x.title!==but&&C().age-x.age<=2).length;
/** What the name is worth to a new entry: the old audience, less their boredom, then how it measured up. */
function pcoFrPop(p,x,q){const fr=x.fr;if(!fr)return{pop:0,mood:""};const built=Math.round((fr.pop-55)*.22),tired=5*pcoFrNew(p,fr.root,x.title)+4*Math.max(0,fr.n-2),met=q<fr.q-8?-8:q>=fr.q+5?4:0;
 return{pop:built-tired+met,mood:met<0?"letdown":met>0?"thrilled":tired>=8?"tired":"back"}}
const PCO_MOOD={letdown:"Fans feel let down",thrilled:"Fans are thrilled",tired:"Fans are getting tired of it",back:"The fans came back"};
const pcoSub=["Origins","After Dark","The Next Chapter","Off the Record","Legacy"];
function pcoFrTitle(p,root,kind){const used=new Set([...pcoUsed(p),...pcoShows(p).map(t=>t.title),...p.projects.map(j=>j.title)]),base=kind==="sequel"?[]:kind==="show"?[root+": The Series"]:[root+": The Movie"];
 for(const t of base)if(!used.has(t))return t;if(kind==="sequel")for(let n=2;n<30;n++)if(!used.has(root+" "+n))return root+" "+n;for(const w of pcoSub)if(!used.has(root+": "+w))return root+": "+w;return root+": Part "+ri(30,99)}
/** The film or show a new entry grows out of, as far as you still own it. */
function pcoSource(p,key){const[k,id]=String(key).split(":");if(k==="f"){const f=pcoFilm(id);return f&&{key,title:f.title,genre:f.genre,size:f.size,q:f.q,pop:f.pop,hit:f.hit,blow:f.blow,cast:f.cast,fr:f.fr,owned:f.route!==0,why:"The streamer that bought it owns it."}}
 const t=pcoShow(p,id);if(!t||!t.seasons.length)return null;const x=pcoShowScore(t);return{key,title:t.title,genre:t.genre,size:PCO_TV[t.scale][3],scale:t.scale,q:x.q,pop:x.pop,hit:t.seasons.some(y=>y.viewers>=[3,4.5,7][t.scale]),cast:t.seasons.at(-1).cast,fr:t.fr,owned:t.seasons.every(y=>y.deal==="lic"),why:"It was made cost-plus, so the buyer owns it."}}
const pcoFrOf=(p,src)=>{const root=pcoRoot(src),fam=pcoFamily(p,root);return{root,n:Math.max(fam.length,src.fr?.n||1)+1,q:src.q,pop:src.pop,stars:src.cast.slice(0,2),hit:src.hit?1:0}};
/** Rows on a film's or show's page. */
function pcoFrRows(p,key){const src=pcoSource(p,key);if(!src)return"";const root=pcoRoot(src),fam=pcoFamily(p,root).sort((a,b)=>a.age-b.age);
 let h=sec("Franchise")+(fam.length>1?card(root,fam.map(x=>il(x.title,(x.show?"show":"film")+" · age "+x.age+" · critics "+x.q)).join("")+(pcoMerch(p,root)?il("Toys and merchandise a year",money(pcoMerch(p,root))):"")):"");
 if(!src.owned)return h+card(null,'<div class="muted">'+src.why+"</div>");
 return h+pcoRow("fr|"+key+"|"+(src.scale==null?"sequel":"movie"),src.scale==null?"Make a Sequel":"Make a Movie of It",src.scale==null?"The fans will expect a lot":"Take the story to theaters")+pcoRow("fr|"+key+"|show",src.scale==null?"Make a Spin-off Show":"Spin Off a New Show","Same world, new story")}
PCO_OPS.fr=(p,a1,kind)=>{const src=pcoSource(p,a1);if(!src||!src.owned)return pcoNo("You don't own the rights to that.");const fr=pcoFrOf(p,src),tired=pcoFrNew(p,fr.root),tv=kind==="show",scale=src.scale??1,cost=tv?px([4e4,2e5,8e5][scale]):0;
 return pcoAsk(tv?"A Spin-off Show":kind==="movie"?"The Movie":"A Sequel","Fans of "+src.title+" will turn up, and they will compare."+(tired?" Another entry this soon will tire some of them.":""),[["They expect","critics about "+src.q],["Entry in the series",String(fr.n)],...(tv?[["Development",money(cost)]]:[["Usual budget",money(pcoBudgetOf(Math.min(3,src.size+(src.blow?1:0))))]])],[[tv?"Develop it · "+money(cost):"Put it on the slate","frDo|"+a1+"|"+kind],["Never mind","cancel"]],{cat:"Franchise",meters:[["Built-in fans",src.pop]]})};
PCO_OPS.frDo=(p,a1,kind)=>{const src=pcoSource(p,a1);if(!src||!src.owned)return pcoNo("You don't own the rights to that.");const fr=pcoFrOf(p,src),title=pcoFrTitle(p,fr.root,kind),line=kind==="sequel"?"The story of "+src.title+" goes on, and the stakes are higher.":kind==="movie"?"The people from "+src.title+", on the big screen.":"Someone else's life in the world of "+src.title+".";
 if(p.projects.some(j=>j.fr?.root===fr.root&&j.fr.from===a1&&kind!=="show"))return pcoNo("That one is already on your slate.");
 if(kind==="show"){const scale=src.scale??1,cost=px([4e4,2e5,8e5][scale]),why=pcoShowStop(p);if(why)return pcoNo(why);if(p.cash<cost)return pcoNo("The company needs "+money(cost)+".");p.cash-=cost;const t=pcoNewShow(p,{title,line,genre:src.genre,scale,script:Math.max(30,Math.min(94,ri(42,76)+Math.round(pcoStand(p)/9)))});t.fr={...fr,from:a1};return pcoDone("In development",title+" is yours to cast and pitch. Find it under Television.")}
 if(p.projects.length>=pcoSlots(p))return pcoNo("Your slate is full. Finish or drop a project first.");const size=Math.min(3,src.size+(src.blow?1:0));
 const j=pcoAdd(p,{title,line,genre:src.genre,size,need:pcoBudgetOf(size),script:0,src:kind==="movie"?"Show":"Story",fr:{...fr,from:a1}});return pcoDone("On the slate",title+" needs a script. Hire a screenwriter.","yes",{proj:j.id})};
/** Toys, games and lunch boxes: a series with two hits sells them for years. */
function pcoMerch(p,root){const fam=pcoFamily(p,root),hits=fam.filter(x=>x.hit).length;if(hits<2)return 0;const ago=C().age-Math.max(...fam.map(x=>x.age));if(ago>6)return 0;
 return Math.round(px(1.5e6)*Math.min(5,hits)*(["Family","Fantasy","Sci-fi","Action","Adventure","Comedy"].includes(fam[0].genre)?1.6:.6)*(1-ago*.12)/1e4)*1e4}
function pcoFrYear(p){const roots=[...new Set([...p.library,...pcoShows(p)].filter(x=>x.fr).map(x=>x.fr.root))];let n=0;for(const r of roots)n+=pcoMerch(p,r);if(n){p.cash+=n;p.lastYear.royalty+=n;pcoReport(p,"Toys and merchandise from your franchises brought in "+money(n)+".")}}
