// Visas and dual citizenship.
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json"));
const src=["data.js","art.js","art_fn.js","engine.js","actions.js","activities.js","meet.js","gigs.js","market.js","extras.js","luxury.js","work.js","music.js","politics.js","sports.js","producer.js","model.js","astro.js","street.js","dealer.js","mafia.js","studio.js","casino.js","loans.js","martial.js","races.js","pets.js","dev.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
const t=`
const EVENTS=[],JOBS=__jobs.jobs;const res=[];const ok=(n,c,x)=>res.push([c?"PASS":"FAIL",n,x===undefined?"":x]);
const mk=(country)=>{newLife("T","Z","male",{country});const c=C();c.age=30;c.ed.diploma=true;c.ed.stage="finished";c.money=100000;c.home={type:"studio",value:0,mortgage:0,pay:0};return c};
let c=mk("United States");
ok("starts with own citizenship",citizens().join()==="United States");
// student visa
c=mk("India");c.ed.degrees=[{id:"b",name:"BA",field:"Business",level:3}];c.money=500000;const home0=c.country;
for(let i=0;i<30&&c.country===home0;i++){c.fugitive=false;c.prison=null;c.money=500000;S.pending=null;emigrate("Germany","student")}
ok("student visa moved us",c.country==="Germany"&&c.visa&&c.visa.kind==="student",c.visa);
ok("visa keeps India citizenship",citizens().join()==="India");
ok("student visa 4 years",c.visa.left===4);
// countdown to prompt
for(let y=0;y<3;y++){S.pending=null;S.pq=[];c.alive=true;c.st.health=90;c.conds=[];c.prison=null;ageUp()}
ok("prompt one year before the end",(S.pending&&S.pending.kind==="visa"&&S.pending.id==="citizen")||c.visa===null,S.pending&&S.pending.id);
// apply: force success
if(S.pending&&S.pending.id==="citizen"){c.money=500000;const r0=rnd;rnd=()=>0;choose(0);rnd=r0}
ok("citizenship granted -> dual",c.country==="Germany"&&citizens().includes("Germany")&&citizens().includes("India")&&!c.visa,[c.country,citizens(),c.visa]);
// deport
c=mk("India");c.ed.degrees=[{id:"b",name:"BA",field:"Business",level:3}];c.money=500000;for(let i=0;i<30&&c.country==="India";i++){c.fugitive=false;c.prison=null;c.money=500000;S.pending=null;emigrate("Canada","work")}
ok("work visa 3 years",c.visa&&c.visa.kind==="work"&&c.visa.left===3,c.visa);
for(let i=0;i<5&&c.visa;i++){S.pending=null;c.alive=true;c.prison=null;ageUp();if(S.pending&&S.pending.id==="citizen"){S.pending=null}}
ok("deported home",c.country==="India"&&!c.visa,[c.country,c.visa]);
// permanent emigration gives dual citizenship; citizens move free
c=mk("Canada");c.money=500000;c.job=null;c.ed.degrees=[{id:"b",name:"BA",field:"Business",level:3}];for(let i=0;i<40&&c.country==="Canada";i++){c.fugitive=false;c.prison=null;c.money=500000;S.pending=null;emigrate("Australia","perm")}
ok("permanent move = dual citizen",c.country==="Australia"&&citizens().includes("Canada")&&citizens().includes("Australia"),citizens());
c.money=0;const r=emigrate("Canada","perm");ok("citizen moves free",c.country==="Canada"&&r.ok!==false,r&&r.msg);
ok("student visa only in university countries",visaKinds("Nigeria").join()==="perm"&&visaKinds("Germany").includes("student"));
// kid/party money scaled
c=mk("India");const b0=c.money;S.pending=null;applyFx({money:-1000},null);ok("event money scales with country",b0-c.money<400,b0-c.money);
res`;
const out=vm.runInNewContext(src+"\n"+t,{__jobs:jobs,console,Math,JSON});
let bad=0;for(const [s,n,x] of out){console.log(s,n,x!==""?JSON.stringify(x):"");if(s==="FAIL")bad++}
process.exit(bad?1:0);
