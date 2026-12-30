const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,parentCarGift,choose,newLife};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"cg.html",h);
const b=await chromium.launch(),pg=await b.newPage(),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"cg.html");await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');await pg.waitForTimeout(150);
const r=await pg.evaluate(()=>{const c=__T.C(),S=__T.S(),o={};
 for(const w of["poor","middle","rich"]){let n=0,vals=[],names=[];for(let k=0;k<400;k++){c.wealth=w;c.age=17;c.car=null;c.cars=[];S.pending=null;c.people.filter(p=>p.rel==="mother"||p.rel==="father").forEach(p=>{p.alive=true;p.close=70});
  if(!c.people.some(p=>p.rel==="mother"||p.rel==="father"))c.people.push({id:"pm",first:"Ann",last:"X",g:"female",rel:"mother",age:45,close:70,alive:true});
  __T.parentCarGift();if(S.pending&&S.pending.kind==="cargift"){n++;vals.push(S.pending.gift.value);if(names.length<4)names.push(S.pending.gift.name);__T.choose(0);if(!c.car)throw "no car"}}
  vals.sort((a,b)=>a-b);o[w]={pct:Math.round(n/4),min:vals[0],median:vals[vals.length>>1],max:vals[vals.length-1],names}}
 c.wealth="rich";c.age=30;S.pending=null;let late=0;for(let k=0;k<200;k++){__T.parentCarGift();if(S.pending)late++;S.pending=null}o.age30=late;return o});
console.log(JSON.stringify(r,null,1),errs);await b.close()})();
