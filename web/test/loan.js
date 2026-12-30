const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={S:()=>S,C,ui,out,loanAsk,takeLoan,loanPayoff,loanPayoffAsk,creditScore,loanLimit,loanAvail,loanQuote,loanList,runAct,yrCount,ageUp,renderMain,netWorth};"+h.slice(i);
const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"ln.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"ln.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
const r=await pg.evaluate(()=>{const T=__T,c=T.C(),o={};c.age=30;c.money=20000;c.job={id:"x",titles:["Analyst"],partTime:false,level:0,salary:60000,perf:55,years:3,yal:0,asked:false,emp:"Acme",sector:"office",grants:null,vol:false,mult:1.3,promo:.35};
 o.score=T.creditScore();o.limit=T.loanLimit();o.avail=T.loanAvail();
 o.q=T.loanQuote(10000,5);
 const a=T.loanAsk();o.ask=!!a.loan;
 const t=T.takeLoan(10000,5);o.take=t.ok;o.money=c.money;o.loans=T.loanList().length;o.availAfter=T.loanAvail();
 o.over=T.takeLoan(1e9,5).ok;
 const m0=c.money;for(let k=0;k<3;k++)T.ageUp();o.afterYrs=T.loanList().map(l=>[l.bal,l.left]);
 __T.S().pending=null;o.poor=(c.money=1e6,T.loanPayoff("all",0).ok);o.left=T.loanList().length;
 // low credit denial
 c.record=6;c.cred.miss=3;o.score2=T.creditScore();o.denied=T.loanAsk().ok;
 // doctor + limits
 c.record=0;c.cred.miss=0;c.alive=true;c.age=30;o.dr1=T.runAct("blood").ok;o.dr2=T.runAct("blood").ok;o.dr3=T.runAct("blood").ok;
 o.alt=T.runAct("altdoc","acu").ok;o.alt2=T.runAct("altdoc","acu").ok;o.chiro=T.runAct("altdoc","chiro").ok;
 o.witch=T.runAct("witch").m;o.er=T.runAct("er").ok;
 o.gym=[T.runAct("gym").ok,T.runAct("gym").ok,T.runAct("gym").ok];
 return o});
console.log(JSON.stringify(r));
await pg.evaluate(()=>{const c=__T.C();c.money=5e4;__T.ui.stack=[{id:"activities"},{id:"loans"}];__T.out(__T.loanAsk())});await pg.waitForTimeout(400);
await pg.screenshot({path:P+"s_loan.png"});console.log(errs);await b.close()})();
