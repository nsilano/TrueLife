// Cross-menu consistency audit: random play, then check things that must be tied together stay tied together.
const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={S:()=>S,C,ACTS,COUNTRIES,HOMES,CRIMES,runAct,crime,moveCity,emigrate,emigrateReqs,ageUp,newLife,loanList,applyJob,JOBS,ppl,homeInfo};}"+h.slice(i+1);
const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"au.html",h);
const b=await chromium.launch(),pg=await b.newPage(),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"au.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
const out=await pg.evaluate(()=>{const T=__T,bad={},seen=n=>bad[n]=(bad[n]||0)+1;let emi=0,emiBlocked=0;
 const chk=(where)=>{const c=T.C(),S=T.S();
  if(c.prison&&c.job)seen("prison but still employed @"+where);
  if(c.prison&&c.fugitive)seen("prison and fugitive @"+where);
  if(c.retired&&c.job)seen("retired but employed @"+where);
  if(!T.HOMES[c.home.type])seen("unknown home type "+c.home.type);
  if(!Number.isFinite(c.money))seen("money not finite @"+where);
  if(!(c.country in T.COUNTRIES))seen("unknown country");
  else if(c.city!==c.born&&!T.COUNTRIES[c.country].includes(c.city))seen("city not in country: "+c.city+" / "+c.country+" @"+where);
  for(const l of T.loanList())if(!(l.bal>=0))seen("negative loan");
  if(T.ppl("partner").length+T.ppl("spouse").length>1)seen("two partners");
  if(c.alive&&c.age<14&&c.job&&!c.job.partTime)seen("child with full-time job");};
 for(let life=0;life<120;life++){T.newLife("A","B",null,{});const c0=()=>T.C();
  for(let y=0;y<80&&c0().alive;y++){const c=c0(),S=T.S();if(S.pending)S.pending=null;
   c.money+=Math.random()<.3?40000:0;
   for(let k=0;k<4;k++){const r=Math.random();try{
     if(r<.25){const A=T.ACTS[Math.floor(Math.random()*T.ACTS.length)];if(A.rows){const rr=A.rows();if(rr.length)T.runAct(A.id,A.bets?rr[0][0]+"|100":rr[Math.floor(Math.random()*rr.length)][0])}else T.runAct(A.id)}
     else if(r<.45){const K=T.CRIMES[Math.floor(Math.random()*T.CRIMES.length)];T.crime(K.id)}
     else if(r<.6){const cs=T.COUNTRIES[c.country];T.moveCity(cs[Math.floor(Math.random()*cs.length)])}
     else if(r<.75){const ks=Object.keys(T.COUNTRIES),k=ks[Math.floor(Math.random()*ks.length)];const had=c.record>0||c.fugitive||c.prison||c.money<15000;const before=c.country;const res=T.emigrate(k);
       if(res&&res.ok&&c.country!==before){emi++;if(had)seen("emigrated despite blocker")}else emiBlocked++}
     else if(r<.85){const j=T.JOBS[Math.floor(Math.random()*T.JOBS.length)];T.applyJob(j.id)}
    }catch(e){seen("exception: "+e.message.slice(0,80))}
    if(S.pending)S.pending=null;chk("action")}
   try{T.ageUp()}catch(e){seen("ageUp exception: "+e.message.slice(0,80))}chk("ageUp")}}
 return{bad,emi,emiBlocked}});
console.log(JSON.stringify(out,null,1));console.log(errs);await b.close()})();
