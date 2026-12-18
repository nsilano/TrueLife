// In prison, the Assets tab is locked and reads "Inmate" (it never says "Living with family"); out of prison it opens normally.
const {chromium}=require("playwright");const fs=require("fs"),os=require("os"),path=require("path");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,ui,renderMain,push};}"+h.slice(i+1);const P=process.env.SHOT_DIR||os.tmpdir();const F=path.join(P,"pa.html");fs.writeFileSync(F,h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:375,height:667}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
let bad=0;const ok=(n,c,x)=>{console.log((c?"PASS ":"FAIL ")+n+(c?"":" "+JSON.stringify(x)));if(!c)bad++};
await pg.goto("file://"+F);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');await pg.waitForTimeout(150);
const t=await pg.evaluate(()=>{const c=__T.C();c.age=25;c.prison={years:3,total:3,left:3,served:0,crime:"burglary"};__T.push("assets");
 return{page:document.getElementById("page").innerText,tab:document.querySelector('nav .tab[data-x="assets"]').innerText}});
ok("no 'Living with family'",!/Living with family/.test(t.page),t);ok("Assets tab says Inmate and the page closed",/Inmate/.test(t.tab)&&!/Properties/.test(t.page),t);
await pg.waitForTimeout(700);await pg.screenshot({path:path.join(P,"prison_assets.png")});
const t2=await pg.evaluate(()=>{const c=__T.C();c.prison=null;__T.push("assets");return document.getElementById("page").innerText});
ok("out of prison: normal home text",/Living with family|Properties/.test(t2)&&!/Inmate/.test(t2),t2);
console.log("errors",errs);await b.close();process.exit(bad||errs.length?1:0)})();
