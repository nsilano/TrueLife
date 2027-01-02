// A billion and up is shown short ($1.8T), rounded down. Display only: stored text and amounts keep every digit.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:2,reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(4000);
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(process.env.PAGE||__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}"),pa=dir+"/money.html";fs.writeFileSync(pa,h.slice(0,i)+";window.T={ev:x=>eval(x)};"+h.slice(i));
await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);
let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x)));if(!v)f++},ev=x=>p.evaluate(x=>T.ev(x),x),shot=n=>p.screenshot({path:dir+"/money_"+n+".png"});
const usa=`(()=>{const c=C();c.country="United States";APPLIED=null;C()})()`;await ev(usa);
// What a piece of text reads as once it is on the page.
const seen=t=>p.evaluate(async t=>{const e=document.createElement("div");e.textContent=t;document.body.appendChild(e);await new Promise(r=>setTimeout(r));const v=e.textContent;e.remove();return v},t);
for(const[a,w]of[["$999,999,999","$999,999,999"],["$1,000,000,000","$1B"],["$1,199,999,999","$1.1B"],["$999,999,999,999","$999.9B"],["$1,000,000,000,000","$1T"],["$1,861,167,450,423","$1.8T"],["+$1,857,821,935,185","+$1.8T"],["\u2212$1,800","\u2212$1,800"],["\u2212$1,861,167,450,423","\u2212$1.9T"],["$999,999,999,999,999","$999.9T"],["$2,500,000,000,000,000","$2.5Q"],["$4,000,000,000,000,000,000","$4Qi"],["$1.86B","$1.8B"],["$2.3T","$2.3T"],["$1.5M","$1.5M"],["$2.35","$2.35"]]){const g=await seen("x "+a+".");ok(a+" reads "+w,g==="x "+w+".",g)}
ok("the short form rounds down too",await seen(await ev("moneyShort(1999999999)"))==="$1.9B");ok("no $1000M",await seen(await ev("moneyShort(999999999)"))==="$999.99M");
const story="You sold HammerAI for $2,322,230,737,798, and paid $464,408,802,613 in tax on the gain.";
await ev(`(()=>{const c=C();c.age=62;c.money=1861167450423;S.pending=null;S.pq=[];ui.modal=null;ui.stack=[];write(${JSON.stringify(story)});renderMain()})()`);await p.waitForTimeout(300);
const head=await p.textContent(".bank b"),log=await p.textContent("#log");ok("header",head==="$1.8T",head);ok("life story",/HammerAI for \$2\.3T, and paid \$464\.4B in tax/.test(log),log.slice(-200));
ok("saved text and money keep every digit",await ev(`C().money===1861167450423&&JSON.stringify(S).includes("$2,322,230,737,798")`));await shot("life");
await ev(`(()=>{S.pending=null;ui.modal={title:"Sold",body:"You sold HammerAI for $2,322,230,737,798.",rows:[["Tax","$464,408,802,613"],["You keep","$1,857,821,935,185"]]};renderMain()})()`);await p.waitForTimeout(300);
const pop=await p.textContent("#mdl");ok("popup",pop.includes("$2.3T")&&pop.includes("$1.8T")&&!/\d,\d{3},\d{3},\d{3}/.test(pop),pop);await shot("popup");
// An amount being set keeps every digit.
const full=await p.evaluate(async()=>{const e=document.createElement("b");e.dataset.full="";e.textContent="$1,861,167,450,423";document.body.appendChild(e);await new Promise(r=>setTimeout(r));const v=e.textContent;e.remove();return v});ok("set amounts stay exact",full==="$1,861,167,450,423",full);
await ev(`(()=>{const c=C();c.country="Japan";APPLIED=null;C();ui.modal=null;c.money=50000000;renderMain()})()`);await p.waitForTimeout(200);const yen=await p.textContent(".bank b");ok("other currencies shorten after converting",/^¥\d+(\.\d)?B$/.test(yen),yen);
ok("no script errors",!errs.length,errs);console.log(f?f+" FAILED":"ALL PASS");await b.close();process.exit(f?1:0)})();
