const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("fs"),os=require("os"),path=require("path");
(async()=>{const b=await chromium.launch();try{
 const p=await b.newPage({viewport:{width:375,height:667}}),errors=[];p.on("pageerror",e=>errors.push(e.message));p.setDefaultTimeout(5000);
 const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),dir=fs.mkdtempSync(path.join(os.tmpdir(),"gift-variety-")),file=path.join(dir,"index.html");
 fs.writeFileSync(file,h.slice(0,i)+";window.T={C,ui,push,renderMain,S:()=>S};"+h.slice(i));
 await p.goto("file://"+file);await p.click('[data-a="born"]');
 await p.evaluate(()=>{T.C().age=30;T.C().money=50000;T.push("person",T.C().people.find(x=>x.rel==="mother").id)});
 const open=async()=>{await p.click('[data-a="interact"][data-x="gift"]');await p.click('[data-a="ddt"][data-x="pf1"]');const opts=p.locator('[data-a="ddp"][data-x^="pf1|"]');assert.equal(await opts.count(),5);return opts.allTextContents()};
 const a=await open();await p.locator('[data-a="ddp"][data-x^="pf1|"]').first().click();await p.click('[data-a="closebuy"]');const b2=await open();
 assert(b2.filter(x=>!x.includes("TrueLife Keepsake")).every(x=>!a.includes(x)));
 await p.reload();await p.evaluate(()=>T.push("person",T.C().people.find(x=>x.rel==="mother").id));const c=await open();
 assert(c.filter(x=>!x.includes("TrueLife Keepsake")).every(x=>!b2.includes(x)));
 assert.deepEqual(errors,[]);console.log("PASS five gifts, no repeat on reopen or reload");
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
