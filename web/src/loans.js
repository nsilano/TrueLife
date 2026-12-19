// ----- Loans & credit: score from history, net worth and debts; borrowing power scales with income and net worth -----
const LOAN_TERMS=[1,3,5,10];
const loanList=()=>C().loans||(C().loans=[]);
const loanTotal=()=>loanList().reduce((s,l)=>s+l.bal,0)+(C().loan||0);
const incomeNow=()=>{const c=C();return(c.job?c.job.salary:0)+(c.retired?c.pension:0)+actingIncome()+(c.props||[]).reduce((s,p)=>s+rentOf(p),0)};
const netBeforeLoans=()=>netWorth()+loanList().reduce((s,l)=>s+l.bal,0);
function creditScore(){const c=C(),cr=c.cred||(c.cred={ok:0,miss:0}),nw=netWorth(),inc=Math.max(incomeNow(),1);
 let s=540+Math.min(60,Math.max(0,c.age-18)*3)+Math.min(60,cr.ok*8);
 const w=netBeforeLoans();s+=Math.max(0,Math.min(150,(Math.log10(Math.max(1,w))-3)*38));
 s-=Math.min(90,loanTotal()/inc*35);s-=cr.miss*40;s-=(c.record||0)*25;if(nw<0)s-=60;
 return Math.round(Math.max(300,Math.min(850,s)))}
const creditWord=s=>s>=800?"Exceptional":s>=740?"Very good":s>=670?"Good":s>=580?"Fair":"Poor";
function loanLimit(){const c=C();if(c.age<18)return 0;const sc=creditScore(),base=incomeNow()*.8+Math.max(0,netBeforeLoans())*.3,mult=Math.min(1.2,Math.max(0,(sc-540)/250));
 return Math.round(base*mult/100)*100}
const loanAvail=()=>Math.max(0,loanLimit()-loanTotal());
const loanRate=(sc,yrs)=>Math.round(Math.max(.06,Math.min(.35,.30-(sc-540)/310*.22+(yrs>5?.01:0)))*1000)/1000;
const loanPay=(P,r,n)=>Math.round(P*r/(1-Math.pow(1+r,-n)));
function loanQuote(amt,yrs){const sc=creditScore(),r=loanRate(sc,yrs),pay=loanPay(amt,r,yrs);return{rate:r,pay,total:pay*yrs,interest:pay*yrs-amt}}
function loanAmounts(){const av=loanAvail(),L=[500,1000,2500,5000,10000,25000,50000,100000,250000,500000,1000000,2500000,5000000,10000000,50000000].filter(x=>x<=av);
 if(av>=500&&(!L.length||L[L.length-1]<av))L.push(Math.floor(av/100)*100);return L}
function loanAsk(){const c=C();if(c.age<18)return R("You must be 18 to borrow money.",false);if(c.prison)return R("Not from in here.",false);if(c.fugitive)return R("No bank will lend to someone on the run.",false);
 const sc=creditScore();if(sc<560)return R(`The bank turned you down. Your credit score is ${sc} (${creditWord(sc)}). Pay down debts and keep your record clean.`,false);
 const av=loanAvail();if(av<500)return R(`The bank says you've borrowed all you can for now. Your limit is ${money(loanLimit())}.`,false);
 const am=loanAmounts();return R("",true,null,{loan:{amt:am[Math.min(am.length-1,2)],yrs:3}})}
function takeLoan(amt,yrs){const c=C();amt=Math.round(+amt);yrs=+yrs;if(c.age<18)return R("You must be 18.",false);
 if(!LOAN_TERMS.includes(yrs))return R("Pick a term.",false);if(!(amt>=500)||amt>loanAvail())return R(`The most you can borrow right now is ${money(loanAvail())}.`,false);
 const q=loanQuote(amt,yrs);
 return act(0,()=>{c.money+=amt;loanList().push({id:"L"+(S.nextLoan=(S.nextLoan||0)+1),name:(amt>=100000?"Large":amt>=10000?"Personal":"Small")+" loan",orig:amt,bal:amt,rate:q.rate,pay:q.pay,left:yrs,taken:c.age});
  add("mood",3);return R(`The bank approved your ${money(amt)} loan at ${(q.rate*100).toFixed(1)}% over ${yrs} ${yrs===1?"year":"years"}. You'll pay ${money(q.pay)} a year.`,true,null,{title:"Approved!",tone:"yes"})})}
function loanPayoffAsk(i){const l=loanList()[+i];if(!l)return R("That loan is gone.",false);
 return R("",true,null,{ask:{cat:"Loan",icon:"wallet",title:l.name,desc:`You owe ${money(l.bal)} at ${(l.rate*100).toFixed(1)}% interest.`,rows:[["Balance",money(l.bal)],["Yearly Payment",money(l.pay)],["Years Left",String(l.left)],["Your Cash",money(C().money)]],
  buttons:[["Pay it off · "+money(l.bal),"all|"+i],["Pay half · "+money(Math.round(l.bal/2)),"half|"+i]],a:"loanact"}})}
function loanPayoff(kind,i){const c=C(),l=loanList()[+i];if(!l)return R("That loan is gone.",false);const amt=kind==="all"?l.bal:Math.round(l.bal/2);
 if(c.money<amt)return R(`You need ${money(amt)} in cash.`,false);
 return act(0,()=>{c.money-=amt;l.bal-=amt;if(l.bal<=0){loanList().splice(+i,1);c.cred.ok++;add("mood",5);return R(`You paid off your loan. Your credit score will thank you.`,true,null,{title:"Debt free!",tone:"yes"})}
  l.pay=loanPay(l.bal,l.rate,Math.max(1,l.left));return R(`You paid ${money(amt)} toward your loan. ${money(l.bal)} to go.`)})}
// Called once a year from the finance step: interest, scheduled payments, credit history. Returns expense rows.
function loanYear(exp){const c=C(),rows=loanList(),cr=c.cred||(c.cred={ok:0,miss:0});
 for(let i=rows.length-1;i>=0;i--){const l=rows[i];l.bal=Math.round(l.bal*(1+l.rate));const pay=Math.min(l.pay,l.bal);exp.push(["Loan payment: "+l.name,pay]);l.bal-=pay;l.left--;
  if(l.bal<=0){rows.splice(i,1);cr.ok++;write(`You made the final payment on your ${l.name.toLowerCase()}.`)}else if(l.left<=0){l.left=2;l.pay=loanPay(l.bal,l.rate,2)}}}
function loanAfterYear(){const c=C(),cr=c.cred||(c.cred={ok:0,miss:0});if(!loanList().length)return;
 if(c.money<0){cr.miss++;write("You fell behind on your loan payments. Your credit score took a hit.")}else cr.ok=Math.min(20,cr.ok+1)}
