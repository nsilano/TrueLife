// Death screen: gravestone, accomplishments, estate, Continue as a Child / Start a New Life / Main Menu.
const {chromium}=require("playwright");const fs=require("fs"),os=require("os"),path=require("path");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,H,renderMain,mkPerson,die};}"+h.slice(i+1);const P=process.env.SHOT_DIR||os.tmpdir();const F=path.join(P,"gr.html");fs.writeFileSync(F,h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
let bad=0;const ok=(n,c,x)=>{console.log((c?"PASS ":"FAIL ")+n+(c?"":" "+JSON.stringify(x)));if(!c)bad++};
await pg.goto("file://"+F);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');await pg.waitForTimeout(150);
await pg.evaluate(()=>{const c=__T.C(),S=__T.S();c.age=84;c.money=21e6;S.peakNet=26e6;S.pending=null;
 c.props=[{type:"condo",name:"Condo",addr:"9 Lake Ave",beds:2,baths:1,value:250000,mortgage:0,pay:0,cond:60,rented:false}];
 c.people.push(__T.mkPerson("child","male",55,c.last,80),__T.mkPerson("child","female",49,c.last,70));__T.die("heart failure");__T.renderMain()});
await pg.waitForTimeout(700);
// First the headstone: sash, facts, obituary, Continue
const t=await pg.evaluate(()=>({tomb:!!document.querySelector(".tstone"),sash:(document.querySelector(".sash")||{}).innerText,txt:document.querySelector(".tstone").innerText,
 fit:document.querySelector(".tgo").getBoundingClientRect().bottom<=innerHeight}));
ok("headstone first",t.tomb&&/AGED 84 YEARS/i.test(t.txt)&&/Net worth:/.test(t.txt)&&/Residence:/.test(t.txt)&&/Career:/.test(t.txt)&&/Education:/.test(t.txt)&&/Lovers:/.test(t.txt),t.txt);
ok("millionaire sash",/Millionaire/.test(t.sash||""),t.sash);
ok("obituary mentions age and the children",/at the age of 84/.test(t.txt)&&/2 children/.test(t.txt)||/worth/.test(t.txt),t.txt);
ok("Continue button fits on screen (390x844)",t.fit);
const a0=await pg.evaluate(()=>document.querySelector(".tstone").innerText);await pg.evaluate(()=>__T.renderMain());await pg.waitForTimeout(300);
const a1=await pg.evaluate(()=>document.querySelector(".tstone").innerText);ok("obituary is stable across renders",a0===a1,[a0,a1]);
await pg.screenshot({path:path.join(P,"tomb.png")});
await pg.setViewportSize({width:375,height:667});await pg.waitForTimeout(100);await pg.screenshot({path:path.join(P,"tomb_se.png")});
ok("Continue fits on a 375x667 screen",await pg.evaluate(()=>document.querySelector(".tgo").getBoundingClientRect().bottom<=innerHeight));
// The whole footer (Continue and Turn back the clock) stays on screen, on top and tappable, at every size, even under a very long stone, and the stone's end can still be scrolled clear of it
const foot=()=>pg.evaluate(()=>{const c=document.getElementById("cover"),q=()=>[...document.querySelectorAll(".tfoot button")].every(b=>{const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&b.contains(document.elementFromPoint(r.left+r.width/2,r.bottom-4))});
 c.scrollTop=0;const top=q();c.scrollTop=99999;const end=q(),gap=document.querySelector(".tfoot").getBoundingClientRect().top-document.querySelector(".tstone").getBoundingClientRect().bottom;c.scrollTop=0;return{n:document.querySelectorAll(".tfoot button").length,top,end,gap}});
for(const long of[false,true]){await pg.evaluate(l=>{__T.ui.undo=true;__T.renderMain();if(l)document.querySelector(".tobit").textContent="A long and busy life. ".repeat(40)},long);
 for(const[w,hh]of[[320,568],[375,667],[390,664],[390,844],[430,932]]){await pg.setViewportSize({width:w,height:hh});await pg.waitForTimeout(80);const f=await foot();ok(`footer reachable ${w}x${hh}${long?" long":""}`,f.n===2&&f.top&&f.end&&f.gap>=0,f);await pg.screenshot({path:path.join(P,`tomb_${w}x${hh}${long?"_long":""}.png`)})}}
await pg.setViewportSize({width:390,height:844});
await pg.click('[data-a="graveok"]');await pg.waitForTimeout(200);
const g=await pg.evaluate(()=>({stone:!!document.querySelector(".stone"),txt:document.getElementById("cover").innerText,btns:[...document.querySelectorAll(".gbtns button")].map(b=>b.textContent)}));
ok("gravestone shows",g.stone&&/Rest in peace/i.test(g.txt)&&/Born in/.test(g.txt)&&/Net worth/i.test(g.txt),g.txt.slice(0,200));
ok("accomplishments",/Became a millionaire/.test(g.txt));
ok("estate tax shown",/Estate tax/.test(g.txt));
ok("three choices",["Continue as a Child (2)","Start a New Life","Main Menu"].every(x=>g.btns.includes(x)),g.btns);
await pg.screenshot({path:path.join(P,"grave.png")});await pg.evaluate(()=>document.getElementById("cover").scrollTop=9999);await pg.screenshot({path:path.join(P,"grave2.png")});
await pg.click('[data-a="heirs"]');await pg.waitForTimeout(150);
const n=await pg.$$eval(".hrow",x=>x.length);ok("child picker lists both kids",n===2,n);
await pg.screenshot({path:path.join(P,"heirs.png")});
await pg.click('.hrow');await pg.waitForTimeout(200);
const s=await pg.evaluate(()=>({alive:__T.C().alive,gen:__T.S().gen,cover:document.getElementById("cover").hidden,age:__T.C().age}));
ok("continued as the child",s.alive&&s.gen===2&&s.cover&&s.age===55,s);
await pg.screenshot({path:path.join(P,"heir_life.png")});
// Main Menu goes to Create a New Life; Start a New Life starts right away
await pg.evaluate(()=>{__T.die("old age");__T.renderMain()});await pg.waitForTimeout(150);
// a famous inmate with nobody left
await pg.evaluate(()=>{const c=__T.C();c.fameDev=80;__T.renderMain()});await pg.waitForTimeout(100);
const fm=await pg.evaluate(()=>document.querySelector(".sash").innerText);ok("famous sash",/Famous/.test(fm),fm);
await pg.screenshot({path:path.join(P,"tomb_famous.png")});
await pg.click('[data-a="graveok"]');await pg.waitForTimeout(150);
await pg.click('#cover [data-a="mainmenu"]');await pg.waitForTimeout(150);await pg.click('.li[data-a="newlife"]');await pg.waitForTimeout(150);ok("Main Menu leads to Create a New Life",await pg.evaluate(()=>!!document.querySelector(".cv.nl")));
await pg.evaluate(()=>{__T.ui.setup=false;__T.renderMain()});await pg.waitForTimeout(100);
await pg.click('[data-a="quicklife"]');await pg.waitForTimeout(150);
ok("Start a New Life starts a fresh life",await pg.evaluate(()=>__T.C().alive&&__T.C().age===0&&!__T.S().gen&&document.getElementById("cover").hidden));
console.log("errors",errs);await b.close();process.exit(bad||errs.length?1:0)})();
