const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,renderMain,ageUp,choose,petMarket,petInfo,petBuy,pets,allListings,petAgeLabel,runAct};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"pt.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:900}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"pt.html");await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');await pg.waitForTimeout(150);
const r=await pg.evaluate(()=>{const c=__T.C(),S=__T.S(),o={};c.age=30;c.money=5e6;S.pending=null;c.st.energy=100;
 const M=__T.petMarket();o.shelter=M.shelter.length;o.cats=M.catList.length;o.dogs=M.dogList.length;o.horse=M.horse.length;o.store=M.store.length;o.exotic=!!M.exotic;
 const L=M.shelter[0];const info=__T.petInfo(L.id);o.info=info.desc;
 const res=__T.petBuy(L.id);o.buy=res.m;o.pets=__T.pets().length;o.gone=!__T.allListings().some(x=>x.id===L.id);
 const ex=__T.petMarket().exotic;o.exoticDesc=__T.petInfo(ex.id).desc;const e2=__T.petBuy(ex.id);o.exBuy=e2.m;o.exLabel=__T.petAgeLabel(__T.pets().slice(-1)[0]);
 c.money=10;const cheap=__T.petMarket().store[0];o.broke=__T.petBuy(cheap.id).m;
 // kid
 c.money=5e6;c.age=9;S.pending=null;let got=0;for(let k=0;k<30;k++){c.age=9;c.petBeg=null;__T.C().people=__T.C().people.filter(p=>p.rel!=="pet");c.petMkt=null;const l=__T.petMarket().shelter[0];if(__T.petBuy(l.id).ok&&__T.pets().length)got++}
 o.kidGot=got;
 // event beg
 return o});
console.log(JSON.stringify(r,null,1));
// screens
await pg.evaluate(()=>{const c=__T.C();c.age=30;c.money=5e6;c.petMkt=null;__T.C().people=__T.C().people.filter(p=>p.rel!=="pet");__T.ui.stack=[{id:"group",arg:"pets"}];__T.renderMain()});await pg.waitForTimeout(300);await pg.screenshot({path:P+"pets1.png"});
await pg.evaluate(()=>{__T.ui.stack.push({id:"petshop",arg:"dogs"});__T.renderMain()});await pg.waitForTimeout(300);await pg.screenshot({path:P+"pets2.png"});
await pg.evaluate(()=>{const M=__T.petMarket();const b=M.dogList[0];__T.ui.stack.push({id:"petshop",arg:"dog:"+b});__T.renderMain()});await pg.waitForTimeout(300);
await pg.click('.li[data-a="petopen"]');await pg.waitForTimeout(300);await pg.screenshot({path:P+"pets3.png"});
await pg.click('[data-a="petbuy"]');await pg.waitForTimeout(400);await pg.screenshot({path:P+"pets4.png"});
await pg.evaluate(()=>{__T.ui.modal=null;__T.ui.stack=[{id:"people"}];__T.renderMain()});await pg.waitForTimeout(300);await pg.screenshot({path:P+"pets5.png"});
await pg.click('.pr[data-x^="person|"]');await pg.waitForTimeout(300);await pg.screenshot({path:P+"pets6.png"});
console.log("errs",errs);await b.close()})()
