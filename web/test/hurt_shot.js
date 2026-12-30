// Getting hit: a lost fight pulses the screen red once per punch and buzzes the phone the same number of times;
// other health loss (same age) gives one pulse; aging up does not.
const {chromium}=require("playwright");const fs=require("fs"),os=require("os"),path=require("path");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,H,renderMain,startFight,fightMove,add};}"+h.slice(i+1);const P=process.env.SHOT_DIR||os.tmpdir();const F=path.join(P,"hurt.html");fs.writeFileSync(F,h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:375,height:667}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.addInitScript(()=>{window.__vib=[];navigator.vibrate=p=>{window.__vib.push(p);return true}});
let bad=0;const ok=(n,c,x)=>{console.log((c?"PASS ":"FAIL ")+n+(c?"":" "+JSON.stringify(x)));if(!c)bad++};
await pg.goto("file://"+F);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');await pg.waitForTimeout(150);
await pg.evaluate(()=>{const c=__T.C();c.age=20;c.st.health=90;__T.renderMain();window.__vib=[]});
// engine: hit counts 1-3, text matches
const eng=await pg.evaluate(()=>{const c=__T.C(),cnt={},bad=[];for(let k=0;k<600;k++){c.st.health=90;__T.startFight("thug");const r=__T.fightMove("punch");
 if(r.win||r.draw)continue;cnt[r.hits]=(cnt[r.hits]||0)+1;const w=["once","twice","three times"][r.hits-1];if(!w||!r.text.includes("hit you "+w))bad.push(r)}return{cnt,bad:bad.slice(0,2)}});
const seen=eng.cnt;console.log("hit counts",JSON.stringify(seen));ok("hit text matches count",!eng.bad.length,eng.bad);
for(const n of [1,2,3]){
 const r=await pg.evaluate(n=>{const c=__T.C();c.st.health=90;__T.ui.modal=null;__T.renderMain();window.__vib=[];const fm=window.fightMove;
  __T.startFight("thug");let res;for(let k=0;k<400;k++){c.st.health=90;__T.startFight("thug");__T.ui.fmv="punch";const b=JSON.parse(JSON.stringify(c));
   res=__T.fightMove("punch");if(!res.win&&!res.draw&&res.hits===n)break}
  __T.ui.hits=0;window.__vib=[];__T.ui.hpAt={h:90,age:c.age,id:c};__T.ui.hits=n;__T.renderMain();const o=document.getElementById("hurt");
  return{n:+getComputedStyle(o).getPropertyValue("--n"),go:o.classList.contains("go"),sh:document.getElementById("app").classList.contains("shake"),v:window.__vib}},n);
 ok(`hit ${n}x: ${n} red pulses + ${n} buzzes`,r.go&&r.sh&&r.n===n&&r.v.length===1&&r.v[0].length===2*n,r);
 if(n===2){await pg.waitForTimeout(80);await pg.screenshot({path:path.join(P,"hurt.png")})}
 await pg.waitForTimeout(1400)}
// real UI path: fight lost through the Strike button handler
const ui=await pg.evaluate(()=>{const c=__T.C();for(let k=0;k<400;k++){c.st.health=90;__T.ui.modal=null;__T.renderMain();window.__vib=[];__T.startFight("thug");__T.ui.fmv="punch";__T.H.fightgo();
 if(__T.ui.modal&&__T.ui.modal.title==="You lost"){const o=document.getElementById("hurt");return{n:+getComputedStyle(o).getPropertyValue("--n"),go:o.classList.contains("go"),v:window.__vib,txt:document.getElementById("mdl").innerText}}}});
const un={once:1,twice:2,"three times":3}[(/hit you (once|twice|three times)/.exec(ui.txt)||[])[1]];
ok("Strike → lost: pulses match the punches in the text",ui.go&&ui.n===un&&ui.v[0].length===2*un,ui);
await pg.evaluate(()=>{__T.ui.modal=null;__T.renderMain()});await pg.waitForTimeout(1400);
ok("saw 1, 2 and 3 hits",Object.keys(seen).length===3,seen);
await pg.waitForTimeout(1400);
const gone=await pg.evaluate(()=>!document.getElementById("hurt").classList.contains("go"));ok("pulse clears afterwards",gone);
const acc=await pg.evaluate(()=>{window.__vib=[];__T.add("health",-20);__T.renderMain();return{go:document.getElementById("hurt").classList.contains("go"),n:+getComputedStyle(document.getElementById("hurt")).getPropertyValue("--n"),v:window.__vib}});
ok("injury (-20 health) pulses twice",acc.go&&acc.n===2&&acc.v.length===1,acc);
await pg.waitForTimeout(1200);
const age=await pg.evaluate(()=>{window.__vib=[];const c=__T.C();c.age++;c.st.health-=10;__T.renderMain();return{go:document.getElementById("hurt").classList.contains("go"),v:window.__vib.length}});
ok("aging up with lower health does not pulse",!age.go&&age.v===0,age);
console.log("errors",errs);await b.close();process.exit(bad||errs.length?1:0)})();
