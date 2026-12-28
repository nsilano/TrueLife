const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("fs"),os=require("os"),path=require("path");
const devopen=require("./devopen");
(async()=>{const b=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]}:{});try{
 const p=await b.newPage({viewport:{width:375,height:667}}),errors=[];p.on("pageerror",e=>errors.push(e.message));p.setDefaultTimeout(5000);
 const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),dir=fs.mkdtempSync(path.join(os.tmpdir(),"child-actor-")),file=path.join(dir,"index.html");
 fs.writeFileSync(file,h.slice(0,i)+";window.T={C,ui,renderMain,S:()=>S,save};"+h.slice(i));
 await p.goto("file://"+file);
 const tap=(a,x)=>p.locator('[data-a="'+a+'"]'+(x?'[data-x="'+x+'"]':'')).first().click();
 await tap("born");await p.evaluate(()=>{T.C().age=6;T.C().ed.stage="elementary";T.renderMain()});
 await p.click("#devtab");await devopen(p,'#dev [data-x="childactor"]');await tap("dev","childactor");
 assert((await p.innerText("#mdl")).includes("A Shot at the Screen"));assert(await p.locator("#mdl").evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
 await tap("choose","0");if(await p.locator('[data-a="okmodal"]').isVisible())await tap("okmodal");
 assert(await p.evaluate(()=>T.C().actor.childStarted));
 await tap("tab","work");await tap("go","special");await tap("go","actor");assert((await p.locator("body").innerText()).includes("Managed by your parents"));
 await p.waitForTimeout(800);for(let i=0;i<5&&await p.isVisible("#modal");i++){await p.locator('#modal button:visible').last().click();await p.waitForTimeout(150)}await tap("casting","childQuit");assert((await p.innerText("#mdl")).includes("Step away from acting"));await tap("casting","cancel");
 await p.evaluate(()=>{T.ui.stack=[];T.renderMain()});await tap("tab","assets");await tap("go","social");assert((await p.locator("body").innerText()).includes("Parents · until age 16"));
 await tap("go","socacct|instagram");assert((await p.locator("body").innerText()).includes("Your parents manage these accounts until age 16"));
 await p.evaluate(()=>T.save());await p.reload();assert(await p.evaluate(()=>T.C().actor.childStarted));assert.deepEqual(errors,[]);console.log("PASS mobile child actor prompt, career/quit prompt, social restrictions and save reload");
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
