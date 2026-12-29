const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
const end=h.indexOf("try{\n S=load();");
const stub={addEventListener(){},querySelectorAll(){return []},getElementById(){return null},body:{}};
const ctx={console,assert,document:stub,window:{addEventListener(){}},localStorage:{getItem(){return null},setItem(){}},setTimeout(){},clearTimeout(){}};
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),end)+`
newLife("Alex","Moss","male",{country:"United States"});
const mkco=(cash=5e8)=>{const c=C();c.country="United States";c.age=35;c.prison=null;c.fugitive=false;c.retired=false;c.alive=true;c.biz=null;c.bizPast=[];c.job=null;c.money=9e8;c.st.smarts=80;S.pending=null;S.pq=[];c.yr.uses={};devBizOpen("ai");const b=C().biz;b.capital=cash;b.salary=0;return b};
{
 const b=mkco(),p=b.play,g=bizSect(bizInd(b.ind)).g;
 const prices=()=>[aiStarPay(b),aiTuneCost(b),aiCost(b,2),aiLabCost(b),aiAdoptCost(b)];
 let before=prices();b.rev=5.2e9;assert.deepEqual(prices(),before);console.log("Annual researcher, tuning, training, lab, adoption",before);
 const ten=limit=>{b.up=100;let spent=0;for(let i=0;i<10;i++){b.up=Math.max(0,b.up-wearLoss(b.up));if(b.up<=limit||i===9)while(b.up<100){const q=upkeepQuote(b,g);spent+=q.cost;b.up+=q.gain}}return spent};
 console.log("10 years maintained / neglected",ten(99),ten(30));assert(ten(99)<ten(30));
}
{
 const b=mkco(),p=b.play;Object.assign(p,{subs:1.3e6,biz:3.5e6,bizOn:true,aware:.5,trust:95,price:5,rent:5e9});b.up=95;b.brand=90;aiTop(p).sk.fill(60);p.plans=[{id:"test",name:"Plus",price:5,use:1}];
 let lead=0;for(let i=1;i<=15;i++){let x=aiNext(b);aiSwitch(b,x);p.yr++;p.subs=x.paid;p.biz=x.biz;
 const L=aiPool(b);assert.equal(Math.round(p.subs+p.biz)+L.reduce((n,t)=>n+t.n,0),Math.round(aiMarket(p)));if(!lead&&p.subs+p.biz>Math.max(...L.map(t=>t.n)))lead=i}
 console.log("Years to lead",lead);assert(lead);
}
{
 const b=mkco(),p=b.play;p.subs=20000000;p.free=0;
 for(let i=0;i<5;i++)p.models.push({...p.models[0],id:"copy"+i,born:C().age+i});
 const need=aiNeed(b);aiAudience(p);let old=p.models.slice(0,-1).map(m=>m.users);assert.equal(new Set(old).size,5);
 p.yr++;p.subs*=2;aiAudience(p);assert(p.models.slice(0,-1).every((m,i)=>m.users<old[i]));
 assert.equal(p.models.reduce((n,m)=>n+m.users,0),p.subs);const used=aiLoad(b);assert(Math.abs(used.models.reduce((n,m)=>n+m[1],0)-used.need)<.001);
}
`,ctx);
