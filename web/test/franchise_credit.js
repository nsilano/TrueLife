const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("Test","Actor","female",{country:"United States"});S.pending=null;const c=C();
c.age=25;c.money=200000;c.actor={skill:90,renown:90,credits:[],agent:null};
const a=c.actor,s={title:"Test Series",part:"River",genre:"Drama",role:"Recurring",rate:10000,studio:"Studio",cast:[]};
for(let i=0;i<3;i++){let x={...s,age:23+i,season:i+1,retention:100,impact:100};franchiseCheck(x,s,true);a.credits.unshift(x)}
assert.equal(a.fr.length,0);assert.equal(a.credits[0].lin.ln,a.credits[1].lin.ln);
const old={id:"old",tv:true,root:s.title,title:s.title+" (New Chapter)",exp:25};a.fr=[old,{...old,id:"duplicate"}];assert.equal(franchiseRows("tv").length,0);
tvFranchiseCheck();assert.equal(a.fr.length,0);
let winning=0;while(winning<1000){S.rng=winning;if(rnd()<.1)break;winning++}
for(c.age=26;c.age<30;c.age++){S.rng=winning;tvFranchiseCheck();assert.equal(a.fr.length,0)}
c.age=30;a.show=s;S.rng=winning;tvFranchiseCheck();assert.equal(a.fr.length,0);
c.age=31;a.show=null;S.rng=winning;tvFranchiseCheck();assert.equal(a.fr.length,1);
const first=a.fr[0];assert.notEqual(first.title,old.title);assert.equal(first.root,s.title);
a.fr=[];for(c.age=32;c.age<36;c.age++){S.rng=winning;tvFranchiseCheck();assert.equal(a.fr.length,0)}
c.age=36;S.rng=winning;tvFranchiseCheck();assert.equal(a.fr.length,1);assert.notEqual(a.fr[0].title,first.title);S.pending=null;S.pq=[];
a.credits.push({title:"Background",role:"Extra"},{title:"Reality",role:"Reality"});assert.equal(speakingCredits(a),3);
c.cred={ok:2,miss:0};c.home={type:"condo",name:"Condo",value:200000,mortgage:50000,pay:6000,cond:80};c.props=[];c.money=100000;
assert.equal(homeInfo().kind,"own");const before=creditScore(),nw=netWorth();
assert.equal(propAsk("payoff","home").ask.title,"Pay Off Mortgage");
assert(propAct("payoff|home").ok);assert.equal(c.money,50000);assert.equal(c.home.mortgage,0);assert.equal(c.home.pay,0);assert.equal(netWorth(),nw);assert.equal(creditScore(),before-6);
assert(!propAct("payoff|home").ok);c.props=[{...c.home,mortgage:60000,pay:10000,rented:true}];assert(!propAct("payoff|0").ok);c.money=80000;assert(propAct("payoff|0").ok);assert.equal(c.props[0].pay,0);
let score=creditScore();loanAfterYear([["Mortgage",5000],["Car payment",2500]]);assert.equal(c.cred.ok,3);assert.equal(creditScore(),score+15);
score=creditScore();creditInquiry();assert.equal(creditScore(),score-7);
score=creditScore();c.money=-1;loanAfterYear([["Student loan payment",500]]);assert.equal(creditScore(),score-40);
c.money=100;assert(rentReporting().ok);score=creditScore();loanAfterYear([["Rent",100]]);assert.equal(creditScore(),score+15);
c.age+=7;assert.equal(creditScore(),620+4*15+27);
console.log("PASS TV cooldown, legacy duplicates, unique offers, speaking count, mortgage payoff, payment history, inquiries and rent reporting");
`,{assert,console});
