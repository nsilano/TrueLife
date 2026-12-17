const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"un.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"un.html");await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
console.log("undo hidden at start:",await pg.$eval("#undo",e=>e.hidden));
const hdr=()=>pg.$eval("#hdr, header, .hn",e=>e.textContent.replace(/\s+/g," ").slice(0,60)).catch(()=>"?");
const a0=await hdr();
const dis=async()=>{for(let k=0;k<6;k++){const v=await pg.$eval("#modal",e=>!e.hidden).catch(()=>false);if(!v)break;const m=await pg.$("#mdl button");if(!m)break;await m.click({force:true});await pg.waitForTimeout(200)}};
for(let i=0;i<5;i++){await dis();await pg.click("#age");await pg.waitForTimeout(250)}await dis();
console.log("before undo:",a0,"->",await hdr(),"undo visible:",!(await pg.$eval("#undo",e=>e.hidden)));
await pg.screenshot({path:P+"undo.png"});
for(let k=0;k<3;k++){await pg.click("#undo");await pg.waitForTimeout(300);await dis();console.log("after undo",k+1,":",await hdr(),"undo hidden:",await pg.$eval("#undo",e=>e.hidden))}
await pg.reload();await pg.waitForTimeout(300);console.log("after reload:",await hdr());
console.log(errs);await b.close()})();
