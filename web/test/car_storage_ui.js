const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path");
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"truelife-car-")),browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]}:{});
 try{
  const p=await browser.newPage({viewport:{width:375,height:667},reducedMotion:"reduce"}),errors=[];p.on("pageerror",e=>errors.push(e.message));
  const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),file=path.join(tmp,"index.html");
  fs.writeFileSync(file,h.slice(0,i)+";window.T={C,ui,push,renderMain,S};"+h.slice(i));
  await p.goto("file://"+file);await p.click('[data-a="born"]');
  await p.evaluate(()=>{const c=T.C();c.age=35;c.license=true;c.money=100000;c.car={id:"x",name:"Daily",value:20000,cond:90};c.cars=[{id:"x",name:"Collector",value:20000,cond:50,miles:1250}];T.S.pending=null;T.ui.stack=[];T.push("fleetcars")});
  const click=(a,x)=>p.locator('[data-a="'+a+'"]'+(x==null?"":'[data-x="'+x+'"]')).first().click();
  assert.equal(await p.getByText("Buy another car",{exact:true}).count(),0);
  await click("go","pcar|0");assert(await p.getByText("1,250 mi",{exact:true}).count());await click("pcarask","maint|0");assert.match(await p.locator("#mdt").innerText(),/Maintenance/);await click("pcaract","maint|0");await click("okmodal");
  assert(await p.evaluate(()=>T.C().cars[0].cond>50&&T.C().car.cond===90));
  await click("pcarask","store|0");await click("pcaract","store|0");await click("okmodal");
  assert(await p.evaluate(()=>T.C().cars[0].stored));assert.equal(await p.getByText("Make daily driver",{exact:true}).count(),0);
  await click("pcarask","restore|0");await click("closebuy");assert(await p.evaluate(()=>T.C().cars[0].stored));
  await click("pcarask","restore|0");const cash=await p.evaluate(()=>T.C().money);await click("pcaract","restore|0");await click("okmodal");
  assert.equal(await p.evaluate(()=>T.C().money),cash-600);
  await click("usepcar","0");await click("okmodal");await click("go","vehicle");assert.equal(await p.getByText("Dealers",{exact:true}).count(),0);
  assert.equal(await p.evaluate(()=>T.C().car.name),"Collector");
  await p.evaluate(()=>{T.ui.stack=[];T.push("shopping")});assert(await p.getByText(/dealers/i).count()>0);
  assert.deepEqual(errors,[]);console.log("PASS mobile parked maintenance, storage, cancel, recommission, daily driver switch and dealer navigation");
 }finally{await browser.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
