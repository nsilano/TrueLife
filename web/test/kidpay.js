const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,renderMain,runAct,ageUp,KP:v=>{KIDPAY=v}};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"kp.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:900}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"kp.html");await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');
const r=await pg.evaluate(()=>{const c=__T.C(),S=__T.S(),o={};c.age=15;c.money=100;S.pending=null;c.st.energy=100;
 let r=__T.runAct("movies","comedy");o.ask=r.ask&&r.ask.title;o.btns=r.ask&&r.ask.buttons.map(x=>x[0]);
 __T.KP("pay");r=__T.runAct("movies","comedy");__T.KP(null);o.payMoney=c.money;o.payOk=r.ok;
 c.money=3;r=__T.runAct("movies","drama");o.broke=r.ask.title;o.brokeBtns=r.ask.buttons.map(x=>x[0]);
 let yes=0,no=0;for(let k=0;k<200;k++){c.money=3;c.yr=c.yr||{};__T.C().yr.uses={};__T.S().pending=null;__T.KP("ask");const q=__T.runAct("movies","comedy");__T.KP(null);if(q.ok&&/covered/.test(q.m))yes++;else no++;if(c.money!==3)o.moneyMoved=true}
 o.yes=yes;o.no=no;
 c.money=5;__T.KP("ask");let g=0;for(let k=0;k<100;k++){c.money=5;c.yr.uses={};S.pending=null;__T.KP("ask");const q=__T.runAct("concert");__T.KP(null);if(q.ok)g++;if(q.ok&&c.money!==5)o.concertMoney=c.money}o.concertYes=g;
 c.money=500;c.yr.uses={};S.pending=null;__T.KP("pay");const q=__T.runAct("concert");__T.KP(null);o.concertPay=[q.ok,c.money];
 c.age=20;c.yr.uses={};S.pending=null;r=__T.runAct("movies","comedy");o.adult=r.ask?"asked":"direct";
 return o});
console.log(JSON.stringify(r),errs);
await pg.evaluate(()=>{const c=__T.C();c.age=15;c.money=3;__T.S().pending=null;__T.ui.buy=__T.runAct("movies","horror").ask;__T.renderMain()});await pg.waitForTimeout(300);await pg.screenshot({path:P+"kp.png"});
await b.close()})()
