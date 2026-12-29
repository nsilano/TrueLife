// Trips have no yearly limit: only money (and prison or being on the run) stops you; later trips in a year count for less.
const {chromium}=require("playwright");
(async()=>{const fs=require("fs");let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
const P=(process.env.SHOT_DIR||"/tmp")+"/vacation_limit.html";fs.writeFileSync(P,h.slice(0,i)+";window.T={ev:x=>eval(x)};"+h.slice(i));
const br=await chromium.launch(),p=await br.newPage({viewport:{width:375,height:667}}),errs=[];p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+require("path").resolve(P));await p.click('[data-a="born"]');await p.waitForTimeout(300);
const ev=x=>p.evaluate(x=>T.ev(x),x),ok=(n,v)=>console.log((v?"PASS ":"FAIL ")+n);
await ev(`window.go=()=>{const c=C();S.pending=null;S.pq=[];ui.modal=null;c.conds=[];c.st.mood=20;c.learn=0;c.st.charm=20;const k=Object.keys(TRIPS.vacation.tiers)[0],m=c.money,cost=tripCost("vacation",DEST[0][0],k),r=runAct("vacation","vacation|"+DEST[0][0]+"|"+k);return{ok:r.ok,m:r.m,paid:m-c.money,cost,mood:c.st.mood-20,charm:c.st.charm-20,learn:c.learn}};const c=C();c.age=30;c.money=1e9;c.yr=newYear()`);
const L=[];for(let i=0;i<12;i++)L.push(await ev("go()"));
ok("twelve trips in one year, each paid for",L.every(x=>x.ok&&x.paid===x.cost&&x.cost>0));
ok("the second trip counts in full, later ones for less",L[1].mood===L[0].mood&&L[3].mood<L[0].mood&&L[11].mood>=1);
ok("no lasting charm or learning from endless repeats",L.slice(5).every(x=>x.charm===0&&x.learn===0));
ok("no money, no trip",await ev(`C().money=0;go().ok===false`));
ok("not from prison",await ev(`C().money=1e9;C().prison={left:2,sentence:2};const r=go();C().prison=null;r.ok===false`));
ok("not on the run",await ev(`C().fugitive={years:1};const r=go();C().fugitive=null;r.ok===false`));
const G=await ev(`(()=>{const c=C();c.age=40;c.yr=newYear();c.money=1e9;c.lic.boat=true;c.garage=[{name:"Sunfish",kind:"boat",value:1e5,cond:100}];const out=[];for(let i=0;i<8;i++){S.pending=null;S.pq=[];ui.modal=null;c.st.mood=20;c.stress=80;const m=c.money,r=useGarage(0);out.push({ok:r.ok,paid:m-c.money,mood:c.st.mood-20,relief:80-c.stress})}S.pending=null;const v=go();return{out,n:yrCount("trip"),v}})()`);
ok("a boat goes out as often as you pay for fuel",G.out.every(x=>x.ok&&x.paid>0));
ok("later outings relieve less",G.out[7].mood<=1&&G.out[7].relief<=1&&G.out[0].relief===8);
ok("outings and vacations share one count",G.n===9&&G.v.mood<=1&&G.v.charm===0);
console.log(errs.length?"FAIL page errors "+errs.slice(0,3):"PASS no page errors");await br.close()})();
