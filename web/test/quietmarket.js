// Posting a listing when the market is quiet must close the listing prompt and show the warning on top.
const {chromium}=require("playwright");const fs=require("fs"),os=require("os"),path=require("path");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,H,renderMain};}"+h.slice(i+1);const P=process.env.SHOT_DIR||os.tmpdir();const F=path.join(P,"qm.html");fs.writeFileSync(F,h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:390,height:844}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+F);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');await pg.waitForTimeout(150);
await pg.evaluate(()=>{const c=__T.C(),S=__T.S();c.age=35;c.money=5e6;S.pending=null;
 c.props=[{type:"condo",name:"Condo",addr:"9 Lake Ave",beds:2,baths:1,value:250000,mortgage:0,pay:0,cond:60,rented:false,listYr:35,listN:3}];
 __T.H.proprent("0")});
await pg.waitForTimeout(150);const before=await pg.evaluate(()=>!!__T.ui.ls);
await pg.click('[data-a="lspost"]');await pg.waitForTimeout(200);
const after=await pg.evaluate(()=>({ls:!!__T.ui.ls,modal:__T.ui.modal&&__T.ui.modal.title,shown:(document.getElementById("mdl")||{}).innerText||""}));
const ok=before&&!after.ls&&after.modal==="Market Is Quiet"&&/three times this year/.test(after.shown);
console.log(ok?"PASS":"FAIL","quiet market closes the listing and warns on top",JSON.stringify({before,...after}));
await pg.screenshot({path:path.join(P,"quietmarket.png")});console.log("errors",errs);await b.close();process.exit(ok&&!errs.length?0:1)})();
