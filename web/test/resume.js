const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,renderMain,runAct,ageUp,push,SCREENS,endJob,logCrime,startTrial,buyCar,driveCar};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"rs.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:1100}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"rs.html");await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');
const r=await pg.evaluate(()=>{const c=__T.C(),o={};
 for(let k=0;k<20;k++)__T.ageUp();c.job={id:"x",titles:["Clerk"],level:0,salary:30000,since:19,emp:"Acme"};__T.endJob();
 c.job={id:"y",titles:["Barista"],level:0,salary:30000,since:20,emp:"Beans"};
 __T.logCrime("shoplifting");c.record=1;c.ed.stage="college";c.ed.program="university";c.ed.school="Test U";c.ed.major="Art";c.ed.year=1;c.ed.years=4;
 o.hist=c.jobHist;o.me=__T.SCREENS.me().html.includes("Work history")&&__T.SCREENS.me().html.includes("Criminal history");
 o.school=__T.SCREENS.schoolinfo().html.includes("Tuition");o.edu=__T.SCREENS.education?"":"";
 c.license=false;c.money=1e6;c.age=30;o.buy=__T.buyCar("beater").ok;return o});
console.log(JSON.stringify(r),errs);
await pg.evaluate(()=>{__T.S().pending=null;__T.ui.modal=null;__T.push("me");__T.renderMain&&__T.renderMain()});await pg.waitForTimeout(300);await pg.evaluate(()=>0);await pg.screenshot({path:P+"rs.png",fullPage:true});
await pg.evaluate(()=>{__T.push("education")});await pg.waitForTimeout(300);await pg.screenshot({path:P+"rs2.png"});
await b.close()})()
