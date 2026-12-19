// Regression: actual acting credits and guaranteed contracts count; liquid reserves can qualify without salary.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("Test","Actor","female",{country:"United States"});S.pending=null;
const c=C();c.age=28;c.money=5936614;c.job=null;c.people=[];c.props=[];c.home={type:"studio"};c.actor={skill:90,renown:90,credits:[]};
const L={id:"test",name:"Penthouse",type:"penthouse_o",addr:"1 Lake Rd",beds:3,baths:3,age:0,cond:90,price:7411500};
S.market={yr:c.age,L:{re_lux:[L]}};
const t=loanTerms(L.price);assert.equal(t.loan,5929200);assert.equal(t.need,1076150);
c.actor.credits=[{age:27,role:"Lead",net:9000000}];assert.equal(actingIncome(),0);
c.actor.show={rate:100000,episodes:12,cut:10};assert.equal(loanTerms(L.price).income,1080000);assert.equal(incomeNow(),1080000);
c.actor.credits.push({age:28,role:"Lead",net:1300000},{age:28,role:"Extra",net:100});
assert.equal(actingIncome(),1300100);assert.equal(finSummary().mine,1300100);
c.actor.show=null;c.actor.film={rate:2000000,cut:10,share:5};assert.equal(actingIncome(),1800000);
c.actor.film=null;c.money=t.down+1000;let r=buyListing("re_lux",L.id,"mortgage");assert.equal(r.modal.title,"Welcome home!");assert.equal(c.money,1000);assert.equal(c.home.mortgage,t.loan);
c.home={type:"studio"};S.market.L.re_lux=[L];c.actor.credits=[];c.money=t.down+1000;
r=buyListing("re_lux",L.id,"mortgage");assert.equal(r.modal.title,"Mortgage denied");assert.equal(c.money,t.down+1000);assert.equal(stock("re_lux").length,1);
c.money=5936614;r=buyListing("re_lux",L.id,"mortgage");assert.equal(r.modal.title,"Welcome home!");assert(r.m.includes("cash reserves"));assert.equal(c.money,5936614-t.down);assert.equal(c.home.mortgage,t.loan);
const reserve=mortgageReserve(t,L);assert(reserve>5*t.pay);c.home={type:"studio"};assert(mortgageReserve(t,L)<reserve);
c.actor.credits=[{age:28,role:"Lead",net:100000}];c.money=200000;const before=c.money;yMoney();
assert(c.finance.inc.some(x=>x[0]==="Acting income (after commission)"&&x[1]===100000));
assert.equal(c.money,before+c.finance.gross-c.finance.spent-100000);
console.log("PASS acting income, no double counting, historical income expiry, screenshot mortgage, cash reserve approval and denial, annual report");
`,{assert,console});
