// Opens each person prompt at phone size, screenshots it and fails on overflow or a missing meter result.
const {chromium}=require("playwright");const fs=require("fs");
const P="/tmp/claude-0/s/982147823756/scratchpad/";
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={S:()=>S,C,ui,personForm,personDo,interact,person,renderMain,out};"+h.slice(i);fs.writeFileSync(P+"ps.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:390,height:700},deviceScaleFactor:1}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"ps.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
await pg.evaluate(()=>{const c=__T.C();c.age=30;c.money=126056;c.st.energy=100;c.country="United States";});
let bad=0;
for(const a of ["gift","givemoney","deal","doctor","movie"]){
 await pg.evaluate(a=>{const c=__T.C();__T.S().pending=null;const p=c.people.find(x=>x.rel==="mother");__T.out(__T.personForm(a,p.id))},a);await pg.waitForTimeout(250);
 await pg.screenshot({path:P+`ps_${a}.png`});
 const r=await pg.evaluate(()=>{const m=document.getElementById("mdl").getBoundingClientRect();return{top:m.top,bottom:m.bottom,h:innerHeight,nm:!!document.querySelector("#mdl .nm")}});
 if(r.top<0||r.bottom>r.h||!r.nm){bad++;console.log("BAD",a,JSON.stringify(r))}}
await pg.evaluate(()=>{const c=__T.C(),p=c.people.find(x=>x.rel==="mother");__T.out(__T.interact("talk",p.id))});await pg.waitForTimeout(250);await pg.screenshot({path:P+"ps_talk.png"});
console.log(errs.length?errs:"no page errors","bad",bad);await b.close();process.exit(bad||errs.length?1:0)})();
