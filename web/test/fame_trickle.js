// Fame trickles both ways: actor fame grows social accounts and boosts posts; social fame helps casting and gives a crossover bump.
const {chromium}=require("playwright");const fs=require("fs"),os=require("os"),path=require("path");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,fame,fameTrickle,fameSocialPart,ySocial,castingOdds,actorRecognition,socJoin,socPost,soc};}"+h.slice(i+1);
const F=path.join(process.env.SHOT_DIR||os.tmpdir(),"ft.html");fs.writeFileSync(F,h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:375,height:667}});const errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+F);await pg.waitForTimeout(500);
const r=await pg.evaluate(()=>{const T=window.__T,c=T.C();c.age=30;c.alive=true;const out={};
 c.actor={skill:50,renown:0,credits:[],agent:null};c.social=c.social||{acc:{},followers:0};
 T.socJoin("instagram");const a0=T.soc().acc.instagram;a0.f=10000;out.base=a0.f;
 out.t0=T.fameTrickle();c.actor.renown=80;out.t80=T.fameTrickle();
 let before=a0.f;T.ySocial();const famous=a0.f-before;c.actor.renown=0;a0.f=10000;before=a0.f;T.ySocial();out.acting_year_gain=famous-(a0.f-before);c.actor.renown=0;
 // social -> acting
 c.actor.renown=0;a0.f=2e6;out.socPart=T.fameSocialPart();
 out.fit_social=T.castingOdds(c.actor,{tier:2,score:50}).fit;
 a0.f=0;out.fit_nosocial=T.castingOdds(c.actor,{tier:2,score:50}).fit;
 a0.f=2e6;c.actor.xover=0;T.actorRecognition(c.actor,"Lead",50,100000);out.renown_after=c.actor.renown;
 return out});
console.log(JSON.stringify(r));
const ok=(n,x)=>console.log((x?"PASS ":"FAIL ")+n);
ok("no fame, no trickle",r.t0===0);ok("star fame trickles",r.t80>.7);ok("acting fame grows followers in a year",r.acting_year_gain>150);
ok("social followers raise casting fit",r.fit_social>r.fit_nosocial);ok("first big credit gets a crossover bump",r.renown_after>10);
console.log("errors",errs);await b.close()})();
