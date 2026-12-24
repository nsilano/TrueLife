// Give Money slider is logarithmic: endpoints exact, and the default $100 maps to a slider position that maps back to ~$100.
const {chromium}=require("playwright");
(async()=>{const b=await chromium.launch(),pg=await b.newPage();
await pg.goto("file://"+require("path").resolve(__dirname,"../dist/index.html"));
const r=await pg.evaluate(()=>{const mn=20,mx=24815993,pos=Math.round((Math.log(100)-Math.log(mn))/(Math.log(mx)-Math.log(mn))*1000);return[betFromPos(0,mn,mx),betFromPos(1000,mn,mx),betFromPos(pos,mn,mx)]});
console.log(r[0]===20&&r[1]===24815993&&r[2]>=90&&r[2]<=120?"PASS give-money slider is log-scaled and shows the amount it gives":"FAIL "+r);await b.close()})()
