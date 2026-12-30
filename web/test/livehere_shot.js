// Properties screen: owners see only a "Your home" row (no stat card); the home page has the details and Make This My Home on others.
const {chromium}=require("playwright");const fs=require("fs");const P="/tmp/claude-0/s/982147823756/scratchpad/";
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,ui,push,renderMain,out,ensureTenant,HOMES,propertiesScreen,propinfoScreen,propertyScreen};"+h.slice(i);fs.writeFileSync(P+"lh.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:390,height:800}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"lh.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
const r=await pg.evaluate(()=>{const c=__T.C();c.age=40;c.money=1e8;const ht=Object.keys(__T.HOMES).find(k=>__T.HOMES[k].kind==="own");
 const mk=a=>({type:ht,name:"Cottage",addr:a,beds:3,baths:2,age:10,cond:80,value:300000,mortgage:0,pay:0,bought:30,rented:false});
 c.home=mk("1 Old Rd");c.props=[mk("2 Castle Ct")];
 return{props:__T.propertiesScreen().html.includes("Where you live"),info:__T.propinfoScreen("home").html.includes("City"),other:__T.propertyScreen("0").html.includes("Make This My Home"),home:__T.propertyScreen("home").html.includes("Make This My Home")}});
console.log(JSON.stringify(r),errs);
const ok=!r.props&&r.info&&r.other&&!r.home&&!errs.length;await b.close();process.exit(ok?0:1)})();
