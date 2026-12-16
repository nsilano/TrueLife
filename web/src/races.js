// ----- Horse races: gate, bet, run, results. A race (rc) lives in ui.race and is not saved. -----
const HORSE_NAMES=["Dust Devil","Sugar Rush","Lucky Penny","Midnight Oats","Velvet Thunder","Captain Carrot","Salt and Pepper","Rocket Fuel","Marmalade Sky","Paper Moon","Gravy Train","Copper Kettle","Jolly Roger Ham","Turbo Turnip","Blue Biscuit","Wild Clementine","Hoofprint","Second Wind","Ginger Snap","Last Call"];
const HORSE_COLORS=["#e00000","#f47421","#0a8a2a","#0a4dff","#7a0f8f"];
const RACE_ADMIT=10;
function raceOpen(){const c=C();if(c.age<18)return R("You must be 18 to go to the track.",false);if(c.prison)return R("Not from in here.",false);if(S.pending)return R("Decide on the event first.",false);
 {const L=yrLimit("track",2,"been to the track");if(L)return L}if(c.money<RACE_ADMIT)return R(`Admission is ${money(RACE_ADMIT)}.`,false);
 return R("",true,null,{race:{stage:"gate",track:c.city+" Downs"}})}
function raceGo(rc){const c=C();if(c.money<RACE_ADMIT)return"You can't afford admission.";c.money-=RACE_ADMIT;yrBump("track");
 const names=[...HORSE_NAMES].sort(()=>rnd()-.5).slice(0,5),w=names.map(()=>.6+rnd()*1.7),tot=w.reduce((a,b)=>a+b,0);
 rc.horses=names.map((n,i)=>{const p=w[i]/tot;return{n,col:HORSE_COLORS[i],p,mult:Math.max(1.3,Math.round(.86/p*10)/10)}});
 rc.stage="bet";rc.bet=Math.min(100,c.money);rc.pick=0;return null}
function raceRun(rc){let left=[0,1,2,3,4],order=[];
 while(left.length){const tot=left.reduce((s,i)=>s+rc.horses[i].p,0);let x=rnd()*tot,k=0;for(;k<left.length;k++){x-=rc.horses[left[k]].p;if(x<=0)break}k=Math.min(k,left.length-1);order.push(left[k]);left.splice(k,1)}
 rc.order=order;rc.rank=[];order.forEach((h,r)=>rc.rank[h]=r);
 rc.T=rc.horses.map((h,i)=>6+rc.rank[i]*.55+rnd()*.2);rc.seg=rc.horses.map((h,i)=>{const w=Array.from({length:8},()=>.5+rnd()),s=w.reduce((a,b)=>a+b,0);let a=0;return w.map(x=>a+=x/s*rc.T[i])});
 rc.stage="run";rc.t0=performance.now()}
function raceBet(rc,pick,amt){const c=C();amt=Math.round(+amt);if(!(amt>=10))return"The minimum bet is $10.";if(amt>c.money)return"You don't have that much cash.";
 c.money-=amt;rc.pick=+pick;rc.bet=amt;raceRun(rc);return null}
function raceWatch(rc){rc.pick=-1;rc.bet=0;raceRun(rc)}
const racePos=(rc,i,ms)=>{const t=ms/1000,T=rc.T[i];if(t>=T)return 1;const s=rc.seg[i];let j=0;while(j<7&&t>s[j])j++;const t0=j?s[j-1]:0;return(j+(t-t0)/(s[j]-t0))/8};
function raceFinish(rc){const c=C(),won=rc.pick>=0&&rc.pick===rc.order[0],H=rc.horses[rc.order[0]];rc.stage="done";rc.won=won;rc.payout=0;
 const before=clone(c);
 if(rc.pick<0){add("mood",2);write(`You watched the races at ${rc.track}. ${H.n} won.`,diff(before,c))}
 else if(won){rc.payout=Math.round(rc.bet*rc.horses[rc.pick].mult);c.money+=rc.payout;add("mood",6);glow(2);write(`You put ${money(rc.bet)} on ${rc.horses[rc.pick].n} at ${rc.track} and won ${money(rc.payout-rc.bet)}!`,diff(before,c))}
 else{add("mood",-2);write(`You bet ${money(rc.bet)} on ${rc.horses[rc.pick].n} at ${rc.track}. ${H.n} won. You lost it all.`,diff(before,c))}
 if(rc.pick>=0)c.addict.gambling=Math.min(100,c.addict.gambling+(rc.bet>=(c.money+rc.bet)*.3?4:1));S.peak=Math.max(S.peak,c.money)}
