// Very large audiences (harder to grow and keep, and their prompts), and marketing kept apart from reputation.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const br=await chromium.launch(),p=await br.newPage({viewport:{width:375,height:667},deviceScaleFactor:2,reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(8000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=dir+"/crowd.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={ev:x=>eval(x)};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x)));if(!v)f++},ev=x=>p.evaluate(x=>T.ev(x),x),shot=n=>p.screenshot({path:dir+"/crowd_"+n+".png"});
await ev(`window.mkco=id=>{const c=C();c.country="United States";c.age=35;c.prison=null;c.fugitive=false;c.retired=false;c.alive=true;c.biz=null;c.bizPast=[];c.job=null;c.money=1e13;c.st.smarts=85;c.st.charm=60;S.pending=null;S.pq=[];c.yr.uses={};ui.modal=null;ui.out=null;devBizOpen(id);const b=C().biz;b.capital=1e12;b.salary=0;b.perf=55;return b};
window.mkbig=(id,n)=>{const b=mkco(id),p=b.play;if(id==="ai"){p.free=n*.85;p.subs=n*.15;p.aware=1}else if(id==="streaming"){stForce(b,n)}else{p.users=90;b.locs=Math.round(Math.pow(n/(Math.pow(.9,1.7)*wd(b).per),1/.9))}return b}`);
// Small companies are left alone.
for(const id of ["apps","software","cyber","ai","streaming"])ok(id+": an ordinary-sized company is untouched",await ev(`(()=>{const b=mkco("${id}"),was=crowdN(b);crowdYear(b,was);return Math.abs(crowdN(b)-was)<1&&!b.crowd?.due})()`));
// Huge ones lose some, gradually, and growth is slower.
for(const[id,n] of [["apps",3e9],["software",9e8],["ai",3e9],["streaming",9e8]]){
 const r=await ev(`(()=>{let low=9,high=0,sum=0,g=0;for(let k=0;k<200;k++){const b=mkbig("${id}",${n}),was=crowdN(b);crowdYear(b,was);const x=crowdN(b)/was;low=Math.min(low,x);high=Math.max(high,x);sum+=x/200;const c=mkbig("${id}",${n}),w=crowdN(c);crowdYear(c,w/1.3);g+=crowdN(c)/(w/1.3)/200}return{n:crowdN(mkbig("${id}",${n})),low,high,sum,g}})()`);
 ok(id+": a huge audience swings but never crashes in a year",r.low>.82&&r.high<1.15&&r.high-r.low>.05,r);ok(id+": it drifts down a little",r.sum<1&&r.sum>.93,r);ok(id+": most of a 30% growth year doesn't arrive",r.g>.95&&r.g<1.15,r)}
ok("a good name loses fewer than a bad one",await ev(`(()=>{const b=mkco("ai");b.brand=80;b.perf=80;const a=crowdGrudge(b);b.brand=-30;b.perf=30;return a<crowdGrudge(b)})()`));
// Every prompt, every choice, on every kind of company: it fits, resolves and stays sane.
let bad=[];for(const[id,n] of [["apps",3e9],["software",9e8],["ai",3e9],["streaming",9e8]]){const r=await ev(`(()=>{const out=[];for(const k in CROWD_EV){const E=crowdEv(mkbig("${id}",${n}),k);for(let i=0;i<E[2].length;i++)for(let t=0;t<8;t++){const b=mkbig("${id}",${n}),was=crowdN(b);b.crowd={seen:Object.fromEntries(Object.keys(CROWD_EV).filter(q=>q!==k).map(q=>[q,C().age])),due:1};if(!crowdAsk(b)){out.push(k+" no prompt");continue}const q=S.pending||S.pq[0];S.pending=null;S.pq=[];crowdDo(b,i,q.ctx);const x=crowdN(b)/was;if(!(x>.6&&x<1.06)||!isFinite(b.capital))out.push(k+" "+i+" "+x)}}return out})()`);bad.push(...r.map(x=>id+" "+x))}
ok("every prompt and choice resolves sensibly",!bad.length,bad.slice(0,8));
let tall=[];for(const id of ["apps","software","ai","streaming"])for(const k of await ev("Object.keys(CROWD_EV)")){await ev(`(()=>{const b=mkbig("${id}",2e9);b.rev=8e10;b.name="Extraordinarily Long Company";b.crowd={seen:Object.fromEntries(Object.keys(CROWD_EV).filter(q=>q!=="${k}").map(q=>[q,C().age])),due:1};crowdAsk(b);renderMain()})()`);await p.waitForTimeout(60);const m=await p.evaluate(()=>{const m=document.getElementById("mdl");return[m.scrollHeight,m.clientHeight,m.getBoundingClientRect().bottom]});if(!(m[1]>0&&m[0]<=m[1]+1&&m[2]<=668))tall.push(id+" "+k+" "+m);if(k==="leak"||k==="ban"&&id==="ai")await shot(id+"_"+k)}
ok("every prompt fits 375x667",!tall.length,tall);
ok("no text hints at a limit",await ev(`!/\\blimit|\\bcap\\b|too big|too large|saturat|maximum/i.test(JSON.stringify([CROWD_EV,CROWD_AS]))`));
ok("a year of a huge company runs",await ev(`(()=>{for(const id of ["apps","ai","streaming"]){const b=fill(id,2e9);C().age++;bizYear();bizRollEvent();S.pending=null;S.pq=[]}return true})()`));
{const x=await ev(`(()=>{const b=mkbig("apps",3e9);delete b.noticed;delete b.crowd;delete b.play.hold;C().age++;bizYear();return[b.play.hold,b.play.users,!!C().biz]})()`);ok("an old save with none of the new fields is fine, and loses little to size in its first year",(x[0]??1)>.82&&x[2],x)}
// Marketing gets you noticed. Reputation is separate.
const home=()=>ev(`S.pending=null;S.pq=[];ui.modal=null;ui.buy=null;ui.out=null;ui.stack=[{id:"work"},{id:"biz"}];renderMain()`);
await ev(`mkco("coffee").brand=10`);await home();if(!await p.locator('#pgbody [data-x="market"]').count())await p.click('#pgbody [data-x="bizrun"]').catch(()=>{});await shot("company");
await ev(`H.go("biz");out(bizAction("market"))`).catch(()=>ev(`out(bizAction("market"))`));await p.waitForTimeout(400);await shot("marketing");
const r=await ev(`(()=>{const b=C().biz;b.capital=1e12;const s=bizRunWell(b);C().yr.uses={};bizAction("marketDo",{bzad:3});return{n:b.noticed,brand:b.brand,up:bizRunWell(b)/s}})()`);
ok("a TV campaign gets you noticed, sells more, and adds only a little reputation",r.n>=50&&r.brand>10&&r.brand<=13&&r.up>1.03,r);
ok("marketing adds no reputation to a disliked or already loved name",await ev(`[-20,70].every(v=>{const b=mkco("coffee");b.brand=v;bizAction("marketDo",{bzad:3});return b.brand===v&&b.noticed>0})`));
ok("pay, upkeep and ads move reputation, with reasons",await ev(`(()=>{const run=(comp,up)=>{const b=mkco("coffee");b.comp=comp;b.up=up;return Object.fromEntries(bizConduct(b))};const a=run(4,90),z=run(2,20);const s=mkco("streaming");s.play.ad=3;return a["Excellent pay"]===2&&a["Everything is well kept"]===1&&z["The place is falling apart"]===-2&&Object.fromEntries(bizConduct(s))["Lots of ads"]===-3})()`));
ok("the Reputation page says why after a year",await ev(`(()=>{const b=mkco("coffee");b.comp=4;b.up=100;C().age++;bizYear();return b.repy.some(x=>x[0]==="Excellent pay")})()`));
await ev(`const b=mkco("coffee");b.brand=30;b.comp=4;b.up=100;b.locs=20;b.crew=bizCrew(b);`);
ok("closing half the places costs reputation",await ev(`(()=>{const b=C().biz,was=b.brand;bizAction("closeDo",{bzclose:10});return b.brand<was&&b.repx.some(x=>x[0]==="Layoffs")})()`));
ok("letting half the staff go costs reputation",await ev(`(()=>{const b=C().biz,was=b.brand;C().yr.uses={};bizAction("layoffDo",{bzfire:Math.floor(bizHeads(b)/2)});return b.brand<was})()`));
await ev(`C().age++;bizYear();S.pending=null;S.pq=[];`);await home();await ev(`ach?0:0`).catch(()=>{});await p.waitForTimeout(6000);await ev(`out(bizAction("rep"))`);await p.waitForTimeout(400);await shot("reputation");
ok("no page errors",!errs.length,errs);console.log(f?f+" FAILED":"all passed");await br.close();process.exit(f?1:0)})();
