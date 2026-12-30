// Job performance drives raises, promotions, warnings, firing (civilian) and discipline (military).
const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,yWork,NOTICES};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"pf.html",h);
const b=await chromium.launch(),pg=await b.newPage(),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"pf.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
const r=await pg.evaluate(()=>{const T=__T,c=T.C(),o={};c.age=30;
 const mk=(perf,sector)=>{c.job={id:"x",titles:["A","B","C"],partTime:false,level:1,salary:60000,perf,yal:3,promo:.35,mult:1.3,emp:"Acme",sector};T.S().pending=null;c.alive=true};
 const trial=(perf,sector,n)=>{let fired=0,promoted=0,raise=0,demoted=0,disch=0,warn=0,N=400;for(let k=0;k<N;k++){mk(perf,sector);const log0=T.S().log.length;const s0=c.job.salary;
   const before=JSON.stringify(T.S().log).length;
   for(let y=0;y<n&&c.job;y++){c.job.perf=perf;const lv=c.job.level;T.yWork();if(c.job&&c.job.level>lv)promoted++;if(c.job&&c.job.level<lv)demoted++;}
   if(!c.job){sector==="military"?disch++:fired++}else if(c.job.salary>s0*1.01)raise++}
   return{fired,disch,promoted,demoted,raise,of:N}};
 o.great=trial(92,null,1);o.good=trial(70,null,1);o.average=trial(50,null,1);o.poor1=trial(20,null,1);o.poor3=trial(20,null,3);o.milPoor1=trial(20,"military",1);o.milPoor3=trial(20,"military",3);o.milPoor5=trial(20,"military",5);return o});
console.log(JSON.stringify(r,null,1),errs);await b.close()})();
