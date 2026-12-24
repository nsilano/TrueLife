// Industry contacts stay out of the Relationships tab until befriended.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667}}),errs=[];p.on("pageerror",e=>errs.push(e.message));let f=0;const ok=(n,v)=>{console.log((v?"PASS ":"FAIL ")+n);if(!v)f++};
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=(process.env.SHOT_DIR||"/tmp")+"/relcont.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={C,peopleScreen,mkPerson};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const c=T.C(),mk=(f,al)=>{const k=T.mkPerson("cast",null,35,null,60);k.first=f;k.last="Mc";k.actorContact=true;k.alive=al;c.people.push(k);return k};
 const a=mk("Casty",true);mk("Deadly",false);const h1=T.peopleScreen().html||"";a.rel="friend";const h2=T.peopleScreen().html||"";return{h1,h2}});
ok("contacts hidden",!/Casty|Deadly|Industry contacts/.test(r.h1));
ok("befriended contact shows under Friends",/Casty/.test(r.h2)&&/Friends/.test(r.h2));
ok("no page errors",errs.length===0);await b.close();process.exit(f?1:0)})();
