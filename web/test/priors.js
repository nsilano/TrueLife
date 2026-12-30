// Criminal history: priors for the same offense escalate tickets, sentences and charges.
const {chromium}=require("playwright");const fs=require("fs"),os=require("os"),path=require("path");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,priors,addPrior,priorMult,sentenceAt,startTrial,resolveNoLicense,CARS};}"+h.slice(i+1);
const F=path.join(process.env.SHOT_DIR||os.tmpdir(),"pri.html");fs.writeFileSync(F,h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:375,height:667}});const errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+F);await pg.waitForTimeout(500);
const r=await pg.evaluate(()=>{const T=window.__T,c=T.C(),S=T.S(),o={};c.age=30;c.alive=true;c.prison=null;c.money=1e6;c.hist={};c.license=false;c.record=0;
 const O="driving without a license";c.car={id:Object.keys(T.CARS)[0],value:9000,cond:70,bought:30};
 o.p0=T.priors(O);T.addPrior("A Driving Without a License","fine");o.p1=T.priors(O);
 o.mult=[0,1,2,3,6,9].map(n=>{c.hist[O]={n,fines:n,jail:0,last:30};return T.priorMult([O])});
 // tickets: fine grows, from 3 priors on it's always an arrest
 const run=n=>{let tick=0,arr=0,fines=[];for(let k=0;k<200;k++){c.hist={};if(n)c.hist[O]={n,fines:n,jail:0,last:30};S.pending=null;S.case=null;c.money=1e6;S.pending={kind:"nolicense"};const m=c.money;T.resolveNoLicense({},0);if(S.case)arr++;else{tick++;fines.push(m-c.money)}S.pending=null;S.case=null}return{tick,arr,avg:fines.length?Math.round(fines.reduce((a,b)=>a+b)/fines.length):0}};
 o.n0=run(0);o.n1=run(1);o.n2=run(2);o.n3=run(3);o.n6=run(6);
 // a fine-only charge becomes jail time at 6 priors
 c.hist={};c.hist[O]={n:6,fines:6,jail:0,last:30};T.startTrial(O,[0,0],"Pulled over.");o.years6=S.case.years;o.fine6=S.case.fine;S.case=null;S.pending=null;
 c.hist={};c.hist[O]={n:3,fines:3,jail:0,last:30};T.startTrial(O,[0,0],"x");o.years3=S.case.years;S.case=null;S.pending=null;
 c.hist={};T.startTrial(O,[0,0],"x");o.years0=S.case.years;S.case=null;S.pending=null;
 c.hist={};c.hist["burglary"]={n:4,fines:0,jail:4,last:20};o.sent=[T.sentenceAt([2,10],.5,1),T.sentenceAt([2,10],.5,T.priorMult(["burglary"]))];
 return o});
console.log(JSON.stringify(r));const ok=(n,x)=>console.log((x?"PASS ":"FAIL ")+n);
ok("priors count by offense, ignoring a/an/the and case",r.p0===0&&r.p1===1);
ok("sentence multiplier grows 1 → 2.5 and is capped",r.mult[0]===1&&r.mult[1]===1.25&&r.mult[4]===2.5&&r.mult[5]===2.5);
ok("first offense is mostly a ticket",r.n0.tick>130);
ok("tickets cost more with priors",r.n1.avg>r.n0.avg*1.3&&r.n2.avg>r.n1.avg*1.1);
ok("3+ priors: always arrested, never a ticket",r.n3.tick===0&&r.n6.tick===0&&r.n3.arr===200);
ok("3 priors raises a fine-only charge to a possible year",r.years3[1]===1&&r.years0[1]===0);
ok("6 priors means jail time",r.years6[0]>=1&&r.fine6===false);
ok("priors lengthen sentences",r.sent[1]>r.sent[0]);
console.log("errors",errs);await b.close()})();
