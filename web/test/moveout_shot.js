// The move-out prompt must fit a phone screen with nothing to scroll, on a small iPhone too.
const {chromium}=require("playwright");const fs=require("fs");const P=process.env.SHOT_DIR||require("os").tmpdir()+"/";
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,vacate,mkTenant,HOMES,renderMain,setRnd:v=>{rnd=()=>v},H};"+h.slice(i);fs.writeFileSync(P+"mo.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:390,height:700}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"mo.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');
let bad=0;
for(const VP of [{width:375,height:667},{width:390,height:844}]){await pg.setViewportSize(VP);
for(const [lvl,sat,rv] of [["wrecked",20,0],["minor",90,.15],["clean",90,.9]]){
 await pg.evaluate(([sat,rv])=>{const c=__T.C();c.age=40;c.money=1e6;const ht=Object.keys(__T.HOMES).find(k=>__T.HOMES[k].kind==="own");__T.S().pending=null;
  const p={type:ht,name:"Cottage",addr:"9 Test St",beds:3,baths:2,value:400000,mortgage:0,pay:0,cond:80,rented:true};const tn=__T.mkTenant(p,{rent:2000,feat:"none",loc:"quiet",pet:"none",dep:"1"});tn.sat=sat;tn.depHeld=2000;p.tn=tn;c.props=[p];__T.setRnd(rv);__T.vacate(p,"left");__T.renderMain()},[sat,rv]);
 await pg.waitForTimeout(250);await pg.screenshot({path:P+`mo_${lvl}_${VP.height}.png`});
 await pg.waitForTimeout(500);const r=await pg.evaluate(()=>{const e=document.getElementById("mdl"),m=e.getBoundingClientRect();return{top:m.top,bottom:m.bottom,h:innerHeight,scroll:e.scrollHeight-e.clientHeight}});
 if(r.top<0||r.bottom>r.h||r.scroll>1){bad++;console.log("DOES NOT FIT",VP.height,lvl,JSON.stringify(r))}}
}
console.log(errs.length?errs:"no page errors","bad",bad);await b.close();process.exit(bad||errs.length?1:0)})();
