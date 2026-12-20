// Curveballs: conversations and hangouts go badly sometimes, and the new Curveball events are well formed and only fire when they apply.
const {chromium}=require("playwright");const fs=require("fs"),os=require("os"),path=require("path");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,interact2,interact,EVENTS,eligible,curveMul,meets,person,mkPerson,pets};}"+h.slice(i+1);
const F=path.join(process.env.SHOT_DIR||os.tmpdir(),"cb.html");fs.writeFileSync(F,h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:375,height:667}});const errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+F);await pg.waitForTimeout(500);
const r=await pg.evaluate(()=>{const T=window.__T,c=T.C(),S=T.S(),o={};c.age=30;c.alive=true;c.money=1e6;c.st.charm=50;c.stress=20;
 const f=c.people.find(p=>p.rel==="mother")||c.people[0];o.rel=f.rel;
 const run=(a,n)=>{let good=0,bad=0,blow=0,minC=100,maxC=0;for(let k=0;k<n;k++){f.close=50;f.talked=null;f.spent=null;f.comp=null;c.st.mood=60;const r=T.interact2(a,f.id);S.pending=null;const d=f.close-50;if(d>0)good++;else if(d<0){bad++;if(d<=-8)blow++}}return{good,bad,blow}};
 o.talk=run("talk",400);o.spend=run("spend",400);o.comp=run("compliment",400);
 const cb=T.EVENTS.filter(e=>e.cat==="Curveball");o.count=cb.length;
 c.st.mood=50;c.wealth="middle";o.mulLow=T.curveMul();c.st.mood=100;c.wealth="rich";o.mulHigh=T.curveMul();c.wealth="middle";
 // gating
 c.car=null;c.cars=[];c.job=null;c.partner=null;c.people=c.people.filter(p=>p.rel!=="spouse"&&p.rel!=="partner"&&p.rel!=="pet");
 const need=id=>cb.find(e=>e.id===id);
 c.age=30;o.carNoCar=T.eligible(need("cb_pothole"));o.jobNoJob=T.eligible(need("cb_boss_blame"));o.partnerNone=T.eligible(need("cb_partner_fight"));o.petNone=T.eligible(need("cb_pet_sick"));
 c.car={id:Object.keys(window.CARS||{})[0]||"x",value:5000,cond:70,bought:30};o.carYes=T.eligible(need("cb_pothole"));
 c.job={title:"x",titles:["x"],level:0};o.jobYes=T.eligible(need("cb_boss_blame"));
 c.age=5;o.kidNoAdult=T.eligible(need("cb_scam_text"));
 return o});
console.log(JSON.stringify(r));const ok=(n,x)=>console.log((x?"PASS ":"FAIL ")+n);
ok("most conversations go well (>55%)",r.talk.good/400>.55);ok("some conversations go badly (>15%)",r.talk.bad/400>.15);ok("some bad ones are real blowups",r.talk.blow>4);
ok("hangouts sometimes go badly (8-30%)",r.spend.bad/400>.08&&r.spend.bad/400<.3);ok("compliments sometimes backfire",r.comp.bad>10&&r.comp.good/400>.7);
ok("41 curveball events loaded",r.count===41);ok("curveballs are likelier when life is great",r.mulHigh>r.mulLow*1.8);
ok("car, job, partner and pet curveballs need them",!r.carNoCar&&!r.jobNoJob&&!r.partnerNone&&!r.petNone&&r.carYes&&r.jobYes);ok("adult money scam never hits a 5 year old",!r.kidNoAdult);
console.log("errors",errs);await b.close()})();
