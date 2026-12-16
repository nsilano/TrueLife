const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,push,runAct,martialLevel,martialBest,allMoves,startFight,fightMove,martialMap,renderMain,MARTIAL};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"mart.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"mart.html");await pg.waitForTimeout(300);await pg.click('[data-a="born"]');await pg.waitForTimeout(200);
const r=await pg.evaluate(()=>{const c=__T.C();c.age=25;c.money=1e6;__T.S().pending=null;c.st.health=80;c.fit=60;
 const out={};out.basic=__T.allMoves().length;
 const best=()=>__T.allMoves().sort((a,b)=>b.pow-a.pow)[0].key;const sim=n=>{let w=0,hp=0;for(let i=0;i<n;i++){__T.startFight("mugger");let r;let g=0;while(g++<60){r=__T.fightMove(best());if(r.done)break}if(r.win)w++;c.st.health=80;c.money=1e6}return w/n};
 out.untrained=sim(300);
 for(let y=0;y<14;y++){c.yr={};for(let k=0;k<3;k++){__T.runAct("martial","karate");__T.S().pending=null}__T.S().pending=null;c.pending=null;c.st.health=80}
 out.lvl=__T.martialLevel("karate");out.moves=__T.allMoves().map(m=>m.name).join(",");
 out.trained=sim(300);
 // hp lost by a black belt vs mugger
 let lost=0;for(let i=0;i<100;i++){__T.startFight("mugger");const F=__T.S().fight;let g=0,r;while(g++<60){r=__T.fightMove(best());if(r.done)break}lost+=0}
 return out});
console.log(r);
// UI: start a fight and open the modal
await pg.evaluate(()=>{const c=__T.C();__T.S().pending=null;__T.S().fight=null;__T.startFight("drunk");__T.renderMain()});await pg.waitForTimeout(400);
console.log("modal:",await pg.evaluate(()=>document.querySelector("#mdl").textContent.replace(/\s+/g," ").slice(0,200)));
await pg.screenshot({path:P+"fight.png"});
await pg.click('[data-a="fightgo"]');await pg.waitForTimeout(300);
console.log("after strike:",await pg.evaluate(()=>document.querySelector("#mdl").textContent.replace(/\s+/g," ").slice(0,160)));
for(let i=0;i<40;i++){const has=await pg.$('[data-a="fightgo"]');if(!has)break;await pg.click('[data-a="fightgo"]');await pg.waitForTimeout(80)}
console.log("end:",await pg.evaluate(()=>document.querySelector("#mdl").textContent.replace(/\s+/g," ").slice(0,160)));
await pg.screenshot({path:P+"fight2.png"});
// menu
await pg.evaluate(()=>{__T.ui.modal=null;__T.S().pending=null;__T.S().fight=null;__T.push("group","martial");});await pg.waitForTimeout(500);
console.log("menu:",await pg.evaluate(()=>document.querySelector("#pgbody").textContent.replace(/\s+/g," ").slice(0,300)));
await pg.screenshot({path:P+"mmenu.png"});console.log(errs);await b.close()})();
