// Rivals: buying shares, taking a company over and running it; and the growth rules by what a company sells.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const br=await chromium.launch(),p=await br.newPage({viewport:{width:375,height:667},deviceScaleFactor:2,reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(4000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=dir+"/co.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={ev:x=>eval(x)};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x)));if(!v)f++},ev=x=>p.evaluate(x=>T.ev(x),x),shot=n=>p.screenshot({path:dir+"/co_"+n+".png"}),txt=()=>p.textContent("#mdl"),body=()=>p.textContent("#pgbody");
const fits=async n=>{const m=await p.evaluate(()=>{const m=document.getElementById("mdl");return[m.scrollHeight,m.clientHeight,m.getBoundingClientRect().bottom]});ok(n+" fits 375x667",m[0]<=m[1]+2&&m[2]<=668,m);await shot(n.replace(/\W+/g,"_"))};
const set=async(id,x="")=>ev(`(()=>{const c=C();c.age=30;c.country="United States";c.job=null;c.yr={};c.st.charm=60;S.pending=null;S.pq=[];S.acht=null;ui.modal=null;ui.buy=null;devBizOpen("${id}");const b=C().biz;b.capital=1e12;${x};ui.stack=[{id:"work"},{id:"biz"}];renderMain()})()`);
const tap=async x=>{await p.click(`#pgbody [data-x="${x}"]`);await p.waitForTimeout(60)},press=async x=>{await p.waitForTimeout(350);await p.click(`#mdl [data-x^="${x}"]`);await p.waitForTimeout(60)},close=()=>ev("ui.modal=null;ui.buy=null;renderMain()");
await ev('C().age=30;S.pending=null;S.pq=[];0');
// Growth rules
ok("every business has a kind and a size for its trade",await ev('BIZ_IND.every(i=>BIZ_TOP[i.id]&&BIZ_KIND[BIZ_TOP[i.id][0]])'));
ok("nothing slows a small company",await ev('BIZ_IND.every(i=>bizDrag(i,1)===1&&bizDrag(i,20)===1)'));
ok("past its market a company still grows, only dearer",await ev('(()=>{const i=bizInd("coffee"),r=bizRoomN(i);return bizDrag(i,r*4)>2&&bizDrag(i,r*4)<4&&bizDrag(i,bizTopN(i)*4)>bizDrag(i,bizTopN(i))*2})()'));
ok("car makers can get far bigger than food trucks",await ev('bizSalesAt(bizInd("cars"))>100*bizSalesAt(bizInd("foodtruck"))'));
ok("opening many costs the same as opening them in turn",await ev('(()=>{const bad=[];for(const id of ["tattoo","coffee","cars"])for(const pub of [0,1]){devBizOpen(id);const b=C().biz;b.pub=pub?{}:null;b.locs=3;const all=bizOpenSum(b,500);let t=0;for(let k=0;k<500;k++){t+=bizOpenCost(b);b.locs++}if(Math.abs(all/t-1)>.02)bad.push([id,pub,all/t])}return bad})()').then(x=>!x.length));
const start=async id=>ev(`(()=>{const c=C();c.biz=null;c.job=null;c.money=1e13;c.yr={};S.pending=null;S.pq=[];const f=BIZ_PLAY["${id}"].form?.({}),v={};for(const q of f||[])if(q.opts)v[q.id]=q.opts[0][0];bizAction("foundDo|${id}",v);S.pending=null;S.pq=[];return[C().biz.known??100,bizTrusted(C().biz)]})()`);
const car=await start("cars"),tat=await start("tattoo");ok("a new car maker has to earn trust, a tattoo studio doesn't",car[0]===0&&car[1]<.7&&tat[1]===1,[car,tat]);
await start("cars");ok("trust comes with years",await ev('(()=>{let y=0;for(;y<15&&C().biz&&C().biz.known!=null;y++){C().age++;C().yr={};C().biz.capital=1e12;C().biz.perf=60;bizYear();S.pending=null;S.pq=[]}return y>=4&&y<=12&&bizTrusted(C().biz)===1})()'));
// Buying shares
await set("coffee");ok("the company page has one Rivals row",await p.locator('#pgbody [data-x="bizco"]').count()===1);await tap("bizco");ok("four rivals from small to giant",await p.locator('#pgbody [data-x^="bizco|"]').count()===4,await body());await shot("rivals");
await tap("bizco|co1");ok("a rival page shows what it is worth",/Worth\$/.test(await body())&&/Buy Shares/.test(await body())&&/Hostile Takeover/.test(await body()),await body());await shot("rival");
await tap("co_buy|co1");await fits("buy shares");ok("buying is a slider with the cost",await p.getAttribute("#bzco","type")==="range"&&/It costs\$/.test(await txt()),await txt());
await p.evaluate(()=>{const r=document.getElementById("bzco");r.value="30";r.dispatchEvent(new Event("input",{bubbles:true}))});ok("the price follows the slider",await ev('document.getElementById("pfsum").textContent===sumRows("stake",30,"co1").replace(/<[^>]*>/g,"")'),await txt());await p.click('#mdl [data-x="bzco|-1"]');ok("and the minus button",await ev('document.getElementById("pfsum").textContent===sumRows("stake",29,"co1").replace(/<[^>]*>/g,"")'),await txt());await p.evaluate(()=>{const r=document.getElementById("bzco");r.value="5";r.dispatchEvent(new Event("input",{bubbles:true}))});
const cap0=await ev("C().biz.capital");await press("co_buyDo");await close();ok("shares are bought",await ev(`C().biz.riv[1].own===5&&C().biz.capital<${cap0}&&C().biz.riv[1].paid===${cap0}-C().biz.capital`),await ev("C().biz.riv[1]"));
await tap("co_sell|co1");await fits("sell shares");await press("co_sellDo");await close();ok("selling straight back never makes money",await ev(`C().biz.riv[1].own===0&&C().biz.capital<${cap0}`));
// Friendly offer
await set("coffee");await ev('window.R0=rnd;rnd=()=>0;0');await tap("bizco");await tap("bizco|co0");await tap("co_friend|co0");await fits("offer");await press("co_offer|co0");await p.waitForTimeout(300);await fits("bought");await close();
ok("a yes makes it yours",await ev('C().biz.riv[0].own===100'));ok("and the page turns into running it",/Put Money In/.test(await body())&&/Sell It/.test(await body()),await body());await shot("owned");
for(const k of ["fund","send","cut"]){await tap("co_"+k+"|co0");await fits("sub "+k);await close()}
ok("a company you own pays you each year",await ev('(()=>{const b=C().biz,x=b.riv[0];x.h=70;NEWS=[];const c0=b.capital;coYear(b);const n=NEWS.length;NEWS=null;return n===1&&b.capital-c0===coProfit(b,x)&&coProfit(b,x)>0})()'));
ok("a badly run one costs you",await ev('(()=>{const b=C().biz,x=b.riv[0];x.h=8;const c0=b.capital;NEWS=[];coYear(b);NEWS=null;return b.capital<c0})()'));
ok("it counts toward what your company is worth",await ev('(()=>{const b=C().biz,a=bizValue(b),x=b.riv[0];x.own=0;const z=bizValue(b);x.own=100;return a>z})()'));
// Hostile bid, every answer from the board
for(const def of [["pill","co_sue"],["knight","co_raise"],["staff","co_promise"],["pill","co_vote"],["staff","co_walk"]]){
 await set("coffee");await ev('rnd=window.R0;coList(C().biz);0');await tap("bizco");await tap("bizco|co1");await tap("co_hostile|co1");if(def[0]==="pill"&&def[1]==="co_sue")await fits("hostile");
 await ev('rnd=()=>.999;0');await press("co_bid|co1");ok("the board fights back",await ev('!!C().biz.riv[1].bid?.def'),await txt());
 await close();await ev(`const b=C().biz;b.riv[1].bid.def="${def[0]}";out(coFight(b,b.riv[1]));0`);await p.waitForTimeout(80);await fits("fight "+def[0]);
 await ev('rnd=()=>0;0');await press(def[1]);ok(def[1]+" ends the fight",await ev(`!C().biz.riv[1].bid&&C().biz.riv[1].own===${def[1]==="co_walk"?0:100}`),await ev("C().biz.riv[1]"));await close()}
await set("coffee");await ev('rnd=window.R0;coList(C().biz);0');await tap("bizco");await tap("bizco|co1");await tap("co_hostile|co1");await ev('rnd=()=>.999;0');await press("co_bid|co1");await ev('rnd=()=>.999;0');await press("co_vote");await close();
ok("a lost fight means waiting a year",await ev('C().biz.riv[1].own===0&&C().biz.riv[1].no===C().age'));await tap("co_hostile|co1");ok("and says so",/cannot try this deal again yet/.test(await txt()),await txt());await close();
// Closing the game mid-fight doesn't end it
await set("coffee");await ev('rnd=window.R0;coList(C().biz);0');await tap("bizco");await tap("bizco|co1");await tap("co_hostile|co1");await ev('rnd=()=>.999;0');await press("co_bid|co1");ok("a fight has no way to wave it off",!/Never mind/.test(await txt()),await txt());await ev('ui.modal=null;ui.buy=null;ui.stack=[{id:"work"},{id:"biz"},{id:"bizco",arg:"co1"}];renderMain();0');await tap("co_resume|co1");ok("an unfinished fight can be picked up again",/fire the board/.test(await txt()),await txt());await ev('rnd=()=>0;0');await press("co_vote");await close();ok("and finished",await ev('C().biz.riv[1].own===100'));await ev('rnd=window.R0;0');
// The bank and the regulator
await set("coffee");await ev('rnd=window.R0;const b=C().biz;coList(b);b.capital=Math.round(coPrice(b,b.riv[1],35)*.7);0');await tap("bizco");await tap("bizco|co1");await ev('rnd=()=>0;0');await tap("co_friend|co1");await press("co_offer|co1");await close();
ok("the bank lends part of the price",await ev('C().biz.riv[1].own===100&&C().biz.loan>0&&C().biz.capital===0'),await ev("[C().biz.capital,C().biz.loan]"));
await set("coffee");await ev('rnd=window.R0;coList(C().biz)[3].n=bizTopN(bizInd("coffee"));0');await tap("bizco");await tap("bizco|co3");await ev('rnd=()=>0;0');await tap("co_friend|co3");await press("co_offer|co3");ok("the regulator stops a monopoly",/regulator objects/i.test(await txt()),await txt());await fits("regulator");
await press("co_split|co3");await fits("split");await press("co_offer|co3");await close();ok("sell part of it off and the deal goes through",await ev('(()=>{const b=C().biz;return b.riv[3].own===100&&coShare(b)<=CO_LIMIT+.001})()'),await ev("[coShare(C().biz),C().biz.riv[3]]"));
await set("coffee");await ev('rnd=window.R0;coList(C().biz)[3].n=bizTopN(bizInd("coffee"));0');await tap("bizco");await tap("bizco|co3");await ev('rnd=()=>0;0');await tap("co_friend|co3");await press("co_offer|co3");await press("co_court|co3");await press("co_offer|co3");await close();ok("or win in court",await ev('C().biz.riv[3].own===100'));
await ev('rnd=window.R0;0');
// Money can't be made out of nothing
await set("coffee");ok("buying a slice at a time costs what one big buy does",await ev('(()=>{const b=C().biz,x=coList(b)[1];const one=coStakeCost(b,x,20);let t=0;for(let k=0;k<20;k++){t+=coStakeCost(b,x,1);x.own++}x.own=0;return Math.abs(t-one)<=20})()'));
ok("cutting costs pays only your share",await ev('(()=>{const b=C().biz,x=coList(b)[1];x.own=60;x.h=80;const c0=b.capital;bizAction("co_cut|co1",{});return Math.abs(b.capital-c0-coValue(b,{...x,h:80})*.06*.6)<=1})()'));
ok("a part sold off for the regulator stays theirs if you walk",await ev('(()=>{const b=C().biz;C().yr={};const x=coList(b)[3];x.n=bizTopN(bizInd("coffee"));const n=x.n,whole=coPrice(b,x,35);bizAction("co_split|co3|friend",{});const part=x.cut<n&&coPrice(b,x,35)<whole;coYear(b);return part&&!x.cut&&!x.cleared&&x.n>n*.9})()'));
ok("sending people never claims more than it did",await ev('(()=>{const b=C().biz,x=coList(b)[0];x.own=100;x.h=100;const c0=b.capital;const r=bizAction("co_send|co0",{});return b.capital===c0&&/any better/.test(JSON.stringify(r))})()'));
ok("no money for lawyers, no lawsuit",await ev('(()=>{const b=C().biz,x=coList(b)[2];b.capital=0;x.bid={prem:35,def:"pill"};const r=bizAction("co_sue|co2",{});return b.capital===0&&/afford/.test(JSON.stringify(r))})()'));
ok("in debt it sells its shares before the bank shuts it down",await ev('(()=>{const b=C().biz,x=coList(b)[1];x.own=100;x.paid=500;b.capital=-Math.round(coStakeBack(b,x,100)/2);NEWS=[];coSellForDebt(b);const n=NEWS.length;NEWS=null;return b.capital>=0&&x.own<100&&x.own>40&&x.paid<500&&n===1})()'));
// Every business
const bad=[];for(const id of await ev("BIZ_IND.map(i=>i.id)")){await set(id);const n=await p.locator('#pgbody [data-x="bizco"]').count();if(n!==(id==="streaming"?0:1)){bad.push([id,n]);continue}if(!n)continue;await tap("bizco");await tap("bizco|co0");const t=await body();if(/undefined|NaN|\$-/.test(t)||!/Buy Shares/.test(t))bad.push([id,t.slice(0,200)]);
 const r=await ev('(()=>{const b=C().biz,x=b.riv;return[x.map(y=>coValue(b,y)),x.map(y=>coProfit(b,y))]})()');if(!r[0].every(v=>v>0&&Number.isFinite(v))||r[0][0]>r[0][3])bad.push([id,r])}
ok("every business has rivals it can buy",!bad.length,bad.slice(0,4));
await set("coffee");ok("a company from before has no surprises",await ev('(()=>{const b=C().biz;delete b.riv;NEWS=[];coYear(b);const n=NEWS.length;NEWS=null;return n===0&&!b.riv})()'));
ok("the console can hand you a rival",await ev('(()=>{devBizCo("cash");devBizCo("own");devBizCo("half");return coSubs(C().biz).length===1})()'));
ok("no page errors",!errs.length,errs);console.log(f?f+" FAILED":"ALL PASS");await br.close();process.exit(f?1:0)})();
