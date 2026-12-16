const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={S:()=>S,C,ui,out,runAct,quickRound,crime,fertility,emigrate,newLife,GAMES,SALON,MOVIES,SURGERIES,TRIPS,CRIMES,ACCS,KENO_PAY,renderMain,push};}"+h.slice(i+1);
const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"mn.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"mn.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
const r=await pg.evaluate(()=>{const T=__T,c=T.C(),o={fail:[]};c.age=35;c.g="male";c.money=5e6;c.job={id:"x",titles:["Analyst"],partTime:false,level:0,salary:60000,perf:55,years:1};
 const run=(id,a)=>{try{const r=T.runAct(id,a);if(!r||r.m==null)o.fail.push(id+"|"+a+" no result");return r}catch(e){o.fail.push(id+"|"+a+" "+e.message)}};
 for(const k in T.SALON)run("salon",k);for(const k in T.MOVIES)run("movies",k);for(const k in T.TRIPS)for(const o in T.TRIPS[k].opts)for(const t2 in T.TRIPS[k].tiers){c.yr.uses={};run("vacation",k+"|"+o+"|"+t2)}
 for(const k in T.SURGERIES){c.yr.uses={};c.g="male";run("plastic",k)}
 for(const k of["donate","ivf","surrogate","vasectomy","treat"]){c.yr.baby=false;c.yr.uses={};run("fertility",k)}
 o.sterile=c.sterile;
 for(const K of T.CRIMES){c.age=40;for(let n=0;n<8;n++){if(S2().pending)S2().pending=null;c.prison=null;c.alive=true;try{T.crime(K.id)}catch(e){o.fail.push("crime "+K.id+e.message)}}}
 function S2(){return T.S()}
 for(const g of["highlow","holdem","keno","shuffle","sports"]){let net=0,N=4000;for(let n=0;n<N;n++)net+=T.quickRound(g,100).net;o[g]=(net/N/100).toFixed(3)}
 for(const k in T.ACCS){c.yr.uses={};run("accs",k)}
 c.fugitive=false;c.yr.uses={};run("pray");run("zoo");run("timem");
 const fr=c.people.find(p=>p.alive);if(fr)run("will",fr.id);o.heir=!!c.heir;
 c.money=3e5;c.age=30;c.home={type:"rent",value:0,mortgage:0,pay:0};
 c.home={type:"studio",value:0,mortgage:0,pay:0};T.S().pending=null;c.record=0;c.fugitive=false;o.em=null;for(let n=0;n<60&&!o.em;n++){T.S().pending=null;c.money=3e5;const r=T.emigrate("Canada");if(r.ok)o.em=r.m}
 return o});
console.log(JSON.stringify(r,null,1));
// screens + animation
await pg.evaluate(()=>{const T=__T,c=T.C();c.age=35;c.alive=true;c.prison=null;c.money=1e6;c.g="male";T.ui.stack=[];T.push("activities");});await pg.waitForTimeout(100);
const cls=await pg.evaluate(()=>document.getElementById("page").className);console.log("page class",cls);
await pg.waitForTimeout(700);await pg.screenshot({path:P+"m_act.png"});
for(const [g,n] of [["gamble","m_cas"],["salon","m_salon"],["surgery","m_surg"],["fertility","m_fert"],["movies","m_mov"],["accessories","m_acc"],["will","m_will"]]){
 await pg.evaluate(g=>{__T.push("group",g)},g);await pg.waitForTimeout(700);await pg.screenshot({path:P+n+".png"});await pg.evaluate(()=>__T.ui.stack.pop());}
await pg.evaluate(()=>{__T.push("crime")});await pg.waitForTimeout(700);await pg.screenshot({path:P+"m_crime.png"});
await pg.evaluate(()=>{__T.ui.stack=[{id:"activities"},{id:"relocate"}];__T.renderMain()});await pg.waitForTimeout(500);
await pg.click('[data-a="emiopen"]');await pg.waitForTimeout(500);await pg.screenshot({path:P+"m_emi.png"});
console.log(errs);await b.close()})();
