// Hold'em: raise only before the flop, folding costs the stake, the house keeps 15% of wins, and closing the game doesn't take a hand back
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const br=await chromium.launch(),p=await br.newPage({viewport:{width:375,height:667},deviceScaleFactor:2,reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(5000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=dir+"/he.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={ev:x=>eval(x)};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x)));if(!v)f++},ev=x=>p.evaluate(x=>T.ev(x),x),txt=()=>p.textContent("#mdl");
const tap=async x=>{await p.waitForTimeout(250);await p.click(`#mdl [data-x="${x}"]`);await p.waitForTimeout(80)},has=async x=>await p.locator(`#mdl [data-x="${x}"]`).count()===1;
const deal=async(bet,m=100000)=>{await ev(`const c=C();c.age=30;c.country="United States";c.money=${m};S.pending=null;S.pq=[];ui.modal=null;ui.casino=null;ui.caSeen=null;out(casinoOpen("holdem"));casinoBet(ui.casino,${bet});save();renderMain();0`);await p.waitForTimeout(150)};
await ev('const c=C();c.age=30;c.country="United States";c.money=1e5;out(casinoOpen("holdem"));0');await p.waitForTimeout(200);
ok("the table says the new rules",/before the flop/.test(await txt())&&/keeps 15%/.test(await txt()),await txt());await p.screenshot({path:dir+"/he_rules.png"});
await deal(100);ok("raise is offered before the flop",await has("raise"));await tap("call");ok("and not after it",!await has("raise"));
ok("the engine refuses a late raise too",await ev('/before the flop/.test(casinoAct(ui.casino,"raise"))&&ui.casino.mult===1'));
let m=await ev("C().money");await tap("fold");ok("folding costs the stake",await ev("C().money")===m-100,[m,await ev("C().money")]);
const rig=me=>ev(`const cs=ui.casino;cs.me=${me?"[[14,0],[14,1]]":"[[2,0],[3,1]]"};cs.opp=${me?"[[13,0],[12,1]]":"[[14,0],[14,1]]"};cs.board=[[4,2],[7,3],[9,0],[11,2],[5,1]];save();0`);
await deal(100);await rig(1);m=await ev("C().money");for(let k=0;k<4;k++)await tap("call");ok("a win pays 85%",await ev("C().money")===m+85,await txt());await p.screenshot({path:dir+"/he_win.png"});
await deal(100);await rig(1);await ev("window.R=rnd;rnd=()=>.999;0");m=await ev("C().money");await tap("raise");for(let k=0;k<3;k++)await tap("call");ok("a raised win pays 85% of double",await ev("C().money")===m+170,await ev("C().money")-m);await ev("rnd=window.R;0");
await deal(100);await rig(0);m=await ev("C().money");await ev("rnd=()=>.999;0");await tap("raise");await tap("fold");ok("folding a raised hand costs both",await ev("C().money")===m-200);await ev("rnd=window.R;0");
await deal(100);await rig(1);await ev("ui.casino.opp=[[3,0],[8,1]];rnd=()=>0;0");m=await ev("C().money");await tap("raise");ok("a dealer who folds pays the pot less the cut",await ev("C().money")===m+42,await ev("C().money")-m);await ev("rnd=window.R;0");
// closing the game mid-hand brings the same hand back
for(const g of ["holdem","blackjack","craps","highlow"]){
 await ev(`const c=C();c.money=1e5;ui.casino=null;ui.modal=null;out(casinoOpen("${g}"));let n=0;do{ui.casino.phase="bet";casinoBet(ui.casino,100)}while(ui.casino.phase!=="play"&&n++<50);save();renderMain();0`);
 const before=await ev("JSON.stringify([ui.casino.game,ui.casino.bet,ui.casino.p,ui.casino.me,ui.casino.cur,ui.casino.phase,C().money])");await p.reload();await p.waitForTimeout(400);
 const after=await ev("ui.casino&&JSON.stringify([ui.casino.game,ui.casino.bet,ui.casino.p,ui.casino.me,ui.casino.cur,ui.casino.phase,C().money])");ok(g+" hand is still there after closing",before===after,[before,after]);ok(g+" and on screen",await p.locator("#mdl.casino, #mdl .cbody").count()>0)}
await deal(100);await tap("fold");ok("a finished hand isn't kept",await ev("S.table===undefined")); 
await ev("ui.casino=null;delete S.table;save();0");await p.reload();await p.waitForTimeout(400);ok("a save without a table loads as before",await ev("!!C()&&!ui.casino"));
ok("no page errors",!errs.length,errs);console.log(f?f+" FAILED":"ALL PASS");await br.close();process.exit(f?1:0)})();
