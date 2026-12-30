const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={S:()=>S,C,proposeTo,proposalRings,VENUES,person,mkPerson,ui,H,renderMain,interact};"+h.slice(i);
fs.writeFileSync("/tmp/claude-0/s/982147823756/scratchpad/propose.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file:///tmp/claude-0/s/982147823756/scratchpad/propose.html");await pg.waitForTimeout(300);
await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
const r=await pg.evaluate(()=>{const T=__T,c=T.C();c.age=28;c.money=100000;const p=T.mkPerson("partner",null,28,"X",80);c.people.push(p);
 const o={};
 o.noRing=T.proposalRings();
 o.broke=(c.money=10,T.proposeTo(p.id,-1,"balloon").ok);c.money=100000;
 c.items.push({id:"fake",name:"Cubic Zirconia Ring",cost:50,fake:true},{id:"jewel",name:"Diamond Ring",cost:12000,fine:true,hold:true});
 o.rings=T.proposalRings().map(r=>r.name);
 // stats across venues
 const rate={};for(const v of ["balloon","restroom"]){let y=0;for(let k=0;k<300;k++){const q=T.mkPerson("partner",null,28,"X",70);c.people.push(q);c.items=[{id:"jewel",name:"Diamond Ring",cost:12000,fine:true}];c.money=1e6;c.st.energy=100;
  const res=T.proposeTo(q.id,0,v);if(q.rel==="spouse")y++;}rate[v]=y/300}
 o.rate=rate;
 c.items=[{id:"jewel",name:"Diamond Ring",cost:12000,fine:true}];c.money=1e6;T.ui.pro={id:p.id};T.renderMain();return o});
console.log(JSON.stringify(r));
await pg.waitForTimeout(700);await pg.screenshot({path:"/tmp/claude-0/s/982147823756/scratchpad/s_prop.png"});
await pg.click('[data-a="ddt"][data-x="pvn"]');await pg.click('[data-x="pvn|drive"]');await pg.click('[data-a="doprop"]');await pg.waitForTimeout(300);
console.log((await pg.textContent("#mdb")).slice(0,200),errs);await b.close()})();
