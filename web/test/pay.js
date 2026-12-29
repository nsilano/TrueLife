// Salary is capped only by a board, and loans are repaid by the amount you choose.
const {chromium}=require("playwright"),fs=require("fs"),{execSync}=require("child_process");
(async()=>{const b=await chromium.launch(),dir=process.env.SHOT_DIR||"/tmp";let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x).slice(0,600)));if(!v)f++};
const page=async(html,name)=>{const i=html.lastIndexOf("}"),pa=dir+"/pay_"+name+".html";fs.writeFileSync(pa,html.slice(0,i)+";window.T={ev:x=>eval(x)}"+html.slice(i));
 const p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:2,reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(5000);await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(200);return{p,errs,ev:x=>p.evaluate(x=>T.ev(x),x)}};
const{p,ev,errs}=await page(fs.readFileSync(__dirname+"/../dist/index.html","utf8"),"now");
const fits=async n=>{const m=await p.evaluate(()=>{const m=document.getElementById("mdl");return[m.scrollHeight,m.clientHeight,m.getBoundingClientRect().bottom]});ok(n+" fits 375x667",m[1]>0&&m[0]<=m[1]+2&&m[2]<=668,m)};
const press=async x=>{await p.waitForTimeout(350);await p.click(`#mdl [data-x="${x}"]`);await p.waitForTimeout(150)};
const act=async(op)=>{await ev(`ui.modal=null;ui.buy=null;ui.out=null;S.pending=null;S.pq=[];out(bizAction("${op}"));renderMain()`);await p.waitForTimeout(150)};
const drag=async(id,pos)=>p.evaluate(([id,pos])=>{const e=document.getElementById(id);e.value=pos;e.dataset.p="";e.dispatchEvent(new Event("input",{bubbles:true}))},[id,pos]);
await ev(`window.mk=(ind="ai")=>{const c=C();c.country="United States";c.age=29;c.alive=true;c.biz=null;c.money=4e7;c.yr.uses={};S.pending=null;S.pq=[];devBizOpen(ind);const b=C().biz;b.capital=62294349;b.loan=193509677;b.net=-2e6;b.salary=0;return b}`);
await ev("mk()");await act("salary");await fits("salary");await drag("pf1",1000);await p.screenshot({path:dir+"/pay_salary.png"});
ok("with no board, the top is the company's cash, loan or not",await ev("bizPayMax(C().biz)")===62294349&&/62,294,349/.test(await p.textContent("#pfamt")),await p.textContent("#pfamt"));
ok("the risk is said",/clawed back/.test(await p.textContent("#mdl")));await press("salaryDo");ok("and the figure is saved",await ev("C().biz.salary")===62294349);
const drawn=await ev(`(()=>{const b=C().biz;b.salary=3e7;bizPayAfter(b,3e7);return[b.drawn,b.bankMad,bizRate(b)]})()`);ok("the bank notices big pay on borrowed money",drawn[0]>2e7&&drawn[1]===0||drawn[0]>2e7,drawn);
ok("and takes it back if the company fails",await ev(`(()=>{const c=C(),b=c.biz;b.drawn=5e7;const was=c.money;bizCollapse(b);return c.money<=was-5e7+1&&!c.biz})()`));
ok("no claw-back with the loan paid",await ev(`(()=>{const b=mk();b.loan=0;bizPayAfter(b,3e7);const c=C(),was=c.money;bizCollapse(b);return b.drawn===0&&c.money===was})()`));
await ev(`const b=mk();b.seat=C().age+5;b.loan=0;b.net=2e7;b.salary=1e5`);await act("salary");await fits("salary with a board");await p.screenshot({path:dir+"/pay_board.png"});await drag("pf1",1000);await press("salaryDo");
ok("a board refuses a silly figure and says why",/refused/.test(await p.textContent("#mdl"))&&await ev("C().biz.salary")===1e5,await p.textContent("#mdl"));
await ev(`const b2=mk();b2.seat=C().age+5;b2.loan=0;b2.net=2e7;b2.salary=1e5;ui.modal=null;bizAction("salaryDo",{pf1:Math.round(bizPayFair(b2)*1.5)})`);
ok("a bit much gets a counter-offer",await ev("ui.payOffer>1e5"));await ev(`bizAction("payTake")`);ok("which can be taken",await ev("C().biz.salary>1e5"));
ok("a fair figure is approved",await ev(`(()=>{const b=mk();b.seat=C().age+5;b.loan=0;b.net=2e7;b.salary=1e5;const n=Math.round(bizPayFair(b));bizAction("salaryDo",{pf1:n});return b.salary===n})()`));
ok("every kind of business: no board means up to its cash",await ev(`BIZ_IND.every(i=>{const b=mk(i.id);if(!b)return false;return bizPayMax(b)===Math.max(bizPx(20000),Math.round(b.capital))})`));
// Repaying.
await ev("mk()");await act("loanPay");await fits("repay");await p.screenshot({path:dir+"/pay_repay.png"});
ok("repaying asks how much",await ev("C().biz.loan")===193509677&&/Cash left/.test(await p.textContent("#mdl")));
const a=await p.textContent("#pfamt");await drag("rpay",500);ok("the figures follow the slider",await p.textContent("#pfamt")!==a&&/Interest saved a year/.test(await p.textContent("#mdl")));
await drag("rpay",1000);ok("and warn when it leaves too little",/Less than a year/.test(await p.textContent("#mdl")));await drag("rpay",300);const n=await p.evaluate(()=>+document.getElementById("rpay").value);await press("loanPayDo");
ok("only the chosen amount is paid",await ev("C().biz.capital>0&&C().biz.loan<193509677&&Math.abs((62294349-C().biz.capital)-(193509677-C().biz.loan))<1&&C().biz.capital>4e7"),await ev("[C().biz.capital,C().biz.loan]"));
await ev("ui.modal=null");await act("loanPay");await press("loanPayDo");ok("and again the same year",await ev("C().biz.loan<193509677"));
// Home, car and bank loans.
const own=async()=>ev(`(()=>{const c=C();ui.modal=null;ui.buy=null;ui.out=null;S.pending=null;S.pq=[];c.yr.uses={};c.age=35;c.money=500000;c.home={...c.home,type:Object.keys(HOMES).find(k=>HOMES[k].kind==="own"),name:"House",addr:"1 Elm St",loc:"quiet",value:400000,mortgage:300000,pay:21000,cond:80};c.car={type:"sedan",value:20000,loan:15000,pay:4000,cond:80,age:1,miles:0,name:"Car"};c.loans=[{name:"Personal loan",bal:40000,rate:.1,pay:9000,left:5}]})()`);
await own();await ev(`out(propAsk("payoff","home"));renderMain()`);await fits("mortgage");await drag("rpay",500);await press("paydown|home");ok("part of a mortgage can be paid",await ev("C().home.mortgage>0&&C().home.mortgage<300000&&C().home.pay<21000&&C().money<500000&&C().money>200000"),await ev("[C().home.mortgage,C().money]"));
await own();await ev(`out(carPayAsk());renderMain()`);await fits("car");await drag("rpay",500);await press("carpay|0");ok("part of a car loan",await ev("C().car.loan>0&&C().car.loan<15000"),await ev("C().car&&C().car.loan"));
await own();await ev(`out(loanPayoffAsk(0));renderMain()`);await fits("bank loan");await drag("rpay",500);await press("some|0");ok("part of a bank loan",await ev("C().loans[0].bal>0&&C().loans[0].bal<40000"),await ev("C().loans"));
// A save from before this, with a company in debt.
const old=await page(execSync("git show d42de00:web/dist/index.html",{cwd:__dirname+"/..",maxBuffer:1<<28}).toString(),"old");
const saved=await old.ev(`(()=>{const c=C();c.age=29;c.country="United States";c.money=4e7;c.alive=true;S.pending=null;S.pq=[];devBizOpen("ai");const b=c.biz;b.capital=62294349;b.loan=193509677;b.salary=20000;save();return localStorage.getItem(SAVE_KEY)})()`);
await ev(`localStorage.setItem(SAVE_KEY,${JSON.stringify(saved)});S=load();ui.stack=[];ui.modal=null;ui.buy=null`);await act("salary");await drag("pf1",1000);await press("salaryDo");ok("an old save can raise its pay past $20,000",await ev("C().biz.salary")===62294349,await ev("C().biz.salary"));
await act("loanPay");await press("loanPayDo");ok("and repay part of its loan",await ev("C().biz.loan<193509677&&C().biz.capital>=0&&!!C().biz"));
ok("a year runs on it",await ev(`(()=>{C().age++;bizYear();S.pending=null;S.pq=[];return true})()`));
ok("no page errors",!errs.length,errs.slice(0,3));await b.close();console.log(f?f+" FAILED":"ALL PASS");process.exit(f?1:0)})();
