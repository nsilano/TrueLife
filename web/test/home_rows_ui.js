// At Home rows are tappable for a child and hidden for adults.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667}}),errs=[];p.on("pageerror",e=>errs.push(e.message));
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=(process.env.SHOT_DIR||"/tmp")+"/home.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={C,ui,push,renderMain,S:()=>S};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
await p.evaluate(()=>{const c=T.C();c.age=12;c.st.energy=100;T.S().pending=null;T.S().pq=[];T.ui.stack=[];T.push("group","home")});await p.waitForTimeout(300);
const before=await p.evaluate(()=>T.C().money),row=p.locator('[data-x*="chores|lawn"]').first();const n=await row.count();if(n)await row.click();await p.waitForTimeout(300);
const after=await p.evaluate(()=>T.C().money);
console.log(n&&after>before&&!errs.length?"PASS At Home chores row works":"FAIL rows="+n+" money "+before+">"+after+" "+errs);await b.close()})()
