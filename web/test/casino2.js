// New casino mini games: engine behaviour, edge simulation, and UI flows.
const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={S:()=>S,C,ui,casinoOpen,casinoBet,casinoAct,casinoAgain,casinoLeave,renderMain,out,gamble,GAMES};"+h.slice(i);
const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"c2.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:390,height:600}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"c2.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
await pg.evaluate(()=>{const c=__T.C();c.age=30;c.money=1e7;c.st.energy=100;c.country="United States"});
const r=await pg.evaluate(()=>{const T=__T,c=T.C(),o={},bad=[];
 const run=(g,play,n)=>{let net=0;for(let k=0;k<n;k++){c.money=1e7;const cs=T.casinoOpen(g).casino;T.casinoBet(cs,100);let guard=0;while(cs.phase!=="done"&&guard++<30){const e=play(cs);if(e&&typeof e==="string"&&guard>25)bad.push(g+": "+e)}
   if(cs.phase!=="done"){bad.push(g+" stuck "+cs.phase);return 0}net+=cs.last}return(net/(n*100)).toFixed(3)};
 o.slots=run("slots",cs=>T.casinoAct(cs,"pull"),4000);
 o.highlow=run("highlow",cs=>{if(cs.streak>=2)return T.casinoAct(cs,"cash");return T.casinoAct(cs,cs.cur<=8?"higher":"lower")},4000);
 o.shuffle=run("shuffle",cs=>T.casinoAct(cs,"pick","1"),4000);
 o.keno=run("keno",cs=>T.casinoAct(cs,"draw","1,2,3,4,5,6,7,8,9,10"),4000);
 o.holdem=run("holdem",cs=>{if(cs.stage===0&&cs.mult===1&&Math.random()<.3)return T.casinoAct(cs,"raise");return T.casinoAct(cs,"call")},4000);
 o.holdemRaise=run("holdem",cs=>{if(cs.stage===0&&cs.mult===1)return T.casinoAct(cs,"raise");return T.casinoAct(cs,"call")},4000);
 o.sports=run("sports",cs=>T.casinoAct(cs,"pick",Math.floor(Math.random()*3)+(Math.random()<.5?"a":"b")),4000);
 o.fights=run("fights",cs=>T.casinoAct(cs,"pick",Math.floor(Math.random()*3)+(Math.random()<.5?"a":"b")),4000);
 return{o,bad:bad.slice(0,5)}});
console.log("edge per $ bet",JSON.stringify(r.o),"problems",JSON.stringify(r.bad));
let fail=r.bad.length?1:0;
// UI flows
async function open(g){await pg.evaluate(g=>{const c=__T.C();c.money=126056;__T.S().pending=null;__T.ui.casino=null;__T.out(__T.casinoOpen(g))},g);await pg.waitForTimeout(300);await pg.click("#mdl #bplace");await pg.waitForTimeout(300)}
// keno: quick pick then draw
await open("keno");await pg.click('[data-a="kq"]');await pg.waitForTimeout(100);
console.log("keno picks",await pg.evaluate(()=>__T.ui.caKeno.length));await pg.click('[data-a="caact"][data-x^="draw"]');await pg.waitForTimeout(3200);
console.log("keno phase",await pg.evaluate(()=>__T.ui.casino.phase),await pg.evaluate(()=>document.querySelectorAll(".keno .kn.hit,.keno .kn.dr").length),"drawn cells");
// shuffle: wait for anim then tap
await open("shuffle");await pg.waitForTimeout(5200);console.log("busy after anim",await pg.evaluate(()=>__T.ui.caBusy));
await pg.click('.shuf .sc[data-slot="1"]');await pg.waitForTimeout(300);console.log("shuffle phase",await pg.evaluate(()=>__T.ui.casino.phase));
// shuffle taps ignored while busy
await pg.evaluate(()=>{__T.ui.casino=null});await open("shuffle");await pg.waitForTimeout(500);await pg.click('.shuf .sc[data-slot="0"]',{force:true}).catch(()=>{});console.log("tap while busy ignored",await pg.evaluate(()=>__T.ui.casino.phase==="pick"));
// slots lever
await open("slots");console.log("slots ready",await pg.evaluate(()=>__T.ui.casino.phase));await pg.click('[data-x="pull"]');await pg.waitForTimeout(300);console.log("slots after pull",await pg.evaluate(()=>__T.ui.casino.phase));
// high-low buttons
await open("highlow");await pg.click('[data-x="higher"]:not([disabled]),[data-x="lower"]:not([disabled])');await pg.waitForTimeout(200);console.log("highlow",await pg.evaluate(()=>[__T.ui.casino.phase,__T.ui.casino.streak]));
// holdem showdown flow
await open("holdem");for(let k=0;k<4;k++){const d=await pg.evaluate(()=>__T.ui.casino.phase==="done");if(d)break;await pg.click('[data-x="call"]');await pg.waitForTimeout(150)}
console.log("holdem done",await pg.evaluate(()=>[__T.ui.casino.phase,__T.ui.casino.msg]));
// sports pick
await open("sports");await pg.click('.mm button');await pg.waitForTimeout(2800);console.log("sports",await pg.evaluate(()=>__T.ui.casino.phase),await pg.evaluate(()=>document.querySelectorAll(".sbd .rv").length));
// activities list shows the games as tables
await pg.evaluate(()=>{__T.ui.casino=null;__T.ui.stack=[{id:"activities"}];__T.renderMain()});
console.log("errors",errs);await b.close();process.exit(fail||errs.length?1:0)})();
