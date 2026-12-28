// The store down the road, for the bigger shops.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:2,reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(5000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=dir+"/road.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={ev:x=>eval(x)}"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x)));if(!v)f++},ev=x=>p.evaluate(x=>T.ev(x),x),shot=n=>p.screenshot({path:dir+"/road_"+n+".png"});
const fits=async n=>{const m=await p.evaluate(()=>{const m=document.getElementById("mdl");return[m.scrollHeight,m.clientHeight,m.getBoundingClientRect().bottom]});ok(n+" fits 375x667",m[1]>0&&m[0]<=m[1]+2&&m[2]<=668,m)};
const home=()=>ev(`ui.modal=null;ui.buy=null;S.pending=null;S.pq=[];ui.stack=[{id:"work"},{id:"biz"}];renderMain()`);
const tap=async x=>{await home();if(!await p.locator(`#pgbody [data-x="${x}"]`).count()&&await p.locator('#pgbody [data-x="bizrun"]').count())await p.click('#pgbody [data-x="bizrun"]');await p.click(`#pgbody [data-x="${x}"]`);await p.waitForTimeout(100)};
await ev(`window.mkco=ind=>{const c=C();c.country="United States";c.age=30;c.prison=null;c.fugitive=false;c.retired=false;c.alive=true;c.biz=null;c.job=null;c.money=9e12;S.pending=null;S.pq=[];c.yr.uses={};bizAction("foundDo|"+ind,{});const b=C().biz;b.capital=bizK(b)*5;b.salary=0;return 1}`);
for(const ind of ["grocery","furniture"]){await ev(`mkco("${ind}")`);await tap("pl_road");await fits(ind+" rival");await shot(ind);await p.locator("#mdl button",{hasText:"Change your prices"}).click();await p.waitForTimeout(100);await fits(ind+" prices");
 ok(ind+": their prices move your customers",await ev(`(()=>{const b=C().biz,n=t=>{b.play.them=t;b.play.price=1;return WAY.shelf.sum(b,bizMarket()).L.reduce((s,r)=>s+r.want,0)};return n(2)>n(1)&&n(1)>n(0)})()`));
 ok(ind+": they follow a bargain",await ev(`(()=>{const b=C().biz;let c=0;for(let i=0;i<40;i++){b.play.price=0;b.play.them=1;WAY.shelf.turn(b,bizMarket(),WAY.shelf.sum(b,bizMarket(),true),[]);c+=b.play.them===0}return c>20})()`));
 ok(ind+": old save",await ev(`(()=>{delete C().biz.play.them;return roadFix(C().biz).them===1})()`));}
await ev(`mkco("flowers")`);await home();await p.click('#pgbody [data-x="bizrun"]').catch(()=>{});ok("flower shop stays simple",!await p.locator('#pgbody [data-x="pl_road"]').count()&&await ev("roadPull(C().biz)===1"));
ok("no page errors",!errs.length,errs.slice(0,3));console.log(f?f+" FAILED":"all passed");await b.close();process.exit(f?1:0)})();
