// Main menu: new life keeps the old one, saved lives can be played or deleted, finished lives are remembered, settings stick.
const {chromium}=require("playwright");const fs=require("fs"),os=require("os"),path=require("path");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,H,renderMain,lives:()=>LIVES,past:()=>PAST,save};}"+h.slice(i+1);const P=process.env.SHOT_DIR||os.tmpdir();const F=path.join(P,"menu.html");fs.writeFileSync(F,h);
const font=w=>`@font-face{font-family:"Baloo 2";font-weight:${w[1]};src:url(data:font/ttf;base64,${fs.readFileSync(`${__dirname}/../../TrueLife/Resources/Fonts/Baloo2-${w[0]}.ttf`).toString("base64")})}`;
const css=[["Medium",500],["SemiBold",600],["Bold",700],["ExtraBold",800]].map(font).join("");
const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:375,height:667},deviceScaleFactor:2}),pg=await ctx.newPage(),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await ctx.route("https://fonts.googleapis.com/**",r=>r.fulfill({contentType:"text/css",body:css}));
let bad=0;const ok=(n,c,x)=>{console.log((c?"PASS ":"FAIL ")+n+(c?"":" "+JSON.stringify(x)));if(!c)bad++};
const shot=n=>pg.waitForTimeout(500).then(()=>pg.screenshot({path:path.join(P,"menu_"+n+".png")})),tap=async s=>{await pg.click(s);await pg.waitForTimeout(120)};
const text=()=>pg.evaluate(()=>document.getElementById("pgbody").innerText),name=()=>pg.evaluate(()=>__T.C().first+" "+__T.C().last+" "+__T.C().age);
const age=(n,job)=>pg.evaluate(([n])=>{const c=__T.C();c.age=n;c.money=n*900;__T.S().pending=null;__T.save();__T.ui.lastLogLen=-1;__T.renderMain()},[n]);
const start=async(f,l)=>{await pg.fill("#fn",f);await pg.fill("#ln",l);await tap('[data-a="born"]')};
await pg.goto("file://"+F);await pg.waitForTimeout(300);
ok("first launch: setup has no close button",await pg.locator('[data-a="cancelSetup"]').count()===0);
await start("Ana","Reed");await age(31);await shot("main");
ok("starting the very first life keeps no blank life",await pg.evaluate(()=>__T.lives().length===0&&__T.past().length===0));
await tap("#menub");await shot("menu");ok("menu button opens the menu, not the profile",/New Life[\s\S]*Saved Lives[\s\S]*Past Lives[\s\S]*Settings/.test(await text()),await text());
await tap('.li[data-x="lives"]');ok("empty Saved Lives explains itself",/No saved lives yet/.test(await text()));await tap("#pgb");
await tap('.li[data-x="past"]');ok("empty Past Lives explains itself",/Nobody here yet/.test(await text()));await tap("#pgb");
await tap('.li[data-a="newlife"]');await tap('[data-a="cancelSetup"]');ok("closing setup returns to the same life",await name()==="Ana Reed 31",await name());
ok("nothing was saved twice",await pg.evaluate(()=>__T.lives().length===0));
await tap("#menub");await tap('.li[data-a="newlife"]');await start("Ben","Cole");await age(44);
ok("new life started, old one kept",await name()==="Ben Cole 44"&&await pg.evaluate(()=>__T.lives().length===1&&__T.lives()[0].first==="Ana"));
await tap("#hdr .hn");await tap('[data-a="newlife"]');await start("Cy","Dunn");await age(8);
await pg.reload();await pg.waitForTimeout(300);ok("everything is still there after a restart",await name()==="Cy Dunn 8"&&await pg.evaluate(()=>__T.lives().length===2));
await tap("#menub");await tap('.li[data-x="lives"]');await shot("lives");
await tap('.li[data-a="lifeopen"]:has-text("Ana Reed")');await shot("life_prompt");await tap('.opt:has-text("Play this life")');
ok("the picked life is back as it was",await name()==="Ana Reed 31"&&await pg.evaluate(()=>__T.C().money===27900&&!__T.ui.stack.length),await name());
ok("a life keeps its id through a switch",await pg.evaluate(()=>{const a=__T.S().lid;return!!a&&__T.lives().every(l=>l.id===l.s.lid&&l.id!==a)}));
ok("the life you left took its place",await pg.evaluate(()=>__T.lives().map(l=>l.first).sort().join()==="Ben,Cy"));
await pg.reload();await pg.waitForTimeout(300);ok("the switch survives a restart",await name()==="Ana Reed 31"&&await pg.evaluate(()=>__T.lives().length===2));
await tap("#menub");await tap('.li[data-x="lives"]');await tap('.li:has-text("Cy Dunn")');await tap('.opt:has-text("Delete this life")');
await tap('.opt:has-text("Never mind"),.opt:has-text("Back")');ok("backing out of delete keeps it",await pg.evaluate(()=>__T.lives().length===2));
await tap('.li:has-text("Cy Dunn")');await tap('.opt:has-text("Delete this life")');await tap('.opt:has-text("Delete for good")');
ok("deleted life is gone",await pg.evaluate(()=>__T.lives().length===1)&&!/Cy Dunn/.test(await text()));await tap("#pgb");
// Settings
await tap('.li[data-x="settings"]');await tap('[data-a="set_big"]');await shot("settings");
await tap('[data-a="set_undo"]');await tap('[data-a="set_anim"]');await tap("#pgb");await tap("#pgb");
await pg.evaluate(()=>{__T.C().st.health=95});await tap("#age");
const st=()=>pg.evaluate(()=>({size:getComputedStyle(document.querySelector(".en")).fontSize,undo:document.getElementById("undo").hidden,anim:getComputedStyle(document.getElementById("age")).animationName}));
ok("bigger text, no undo button, no animations",JSON.stringify(await st())==='{"size":"18px","undo":true,"anim":"none"}',await st());
await pg.evaluate(()=>{__T.S().pending=null;__T.ui.modal=null;__T.ui.mq=[];__T.renderMain()});await tap("#menub");ok("animations off covers prompts and pages too",await pg.evaluate(()=>document.getAnimations().filter(a=>a.playState==="running").length===0));await tap("#pgb");
await pg.reload();await pg.waitForTimeout(300);ok("settings survive a restart",JSON.stringify(await st())==='{"size":"18px","undo":true,"anim":"none"}',await st());
await pg.evaluate(()=>{for(const k of["big","undo","anim"])__T.H["set_"+k]()});ok("settings switch back",(await st()).size==="14px"&&!(await st()).undo,await st());
// Death
await pg.evaluate(()=>{const S=__T.S();S.pending=null;__T.ui.modal=null;__T.ui.mq=[];__T.C().alive=false;__T.C().cause="old age";__T.save();__T.renderMain()});
await tap('[data-a="graveok"]');await tap('#cover [data-a="mainmenu"]');await tap('.li[data-x="past"]');ok("the life that just ended is listed",/Ana Reed/.test(await text()));await shot("past");
await tap('.li:has-text("Ana Reed")');await shot("past_life");ok("its page tells the story",/Died of[\s\S]*Their life/i.test(await text()),await text());
await tap("#pgb");await tap("#pgb");await tap("#pgb");ok("closing the menu returns to the gravestone",await pg.isVisible("#cover .stone"));
await tap('#cover [data-a="mainmenu"]');await tap('.li[data-a="newlife"]');await start("Di","Ek");
ok("the finished life is remembered once, not saved to play",await pg.evaluate(()=>__T.past().map(l=>l.first).join()==="Ana"&&__T.lives().map(l=>l.first).join()==="Ben"));
// Family: the parent is remembered when you continue as a child
await pg.evaluate(()=>{const S=__T.S();S.pending=null;__T.ui.modal=null;const c=__T.C();c.age=70;c.people.push({...c.people[0],id:"kid1",rel:"child",first:"Eve",last:"Ek",age:30,alive:true,g:"female",close:80});c.alive=false;c.cause="old age";__T.renderMain()});
await tap('[data-a="graveok"]');await tap('[data-a="heirs"]');await tap('[data-a="heir"]');ok("continuing the family remembers the parent",await pg.evaluate(()=>__T.C().first==="Eve"&&__T.past().map(l=>l.first).join()==="Di,Ana"),await name());
// Limits
await pg.evaluate(()=>{const L=__T.lives();while(L.length<20)L.push({...L[0],id:"x"+L.length});__T.ui.modal=null;__T.S().pending=null;__T.H.newlife()});await tap('[data-a="born"]');
ok("a full list says so and keeps the life",/20 saved lives/.test(await pg.innerText("#mdl"))&&await pg.evaluate(()=>__T.C().first==="Eve"));
await tap('[data-a="okmodal"]');await tap('[data-a="cancelSetup"]');
await pg.evaluate(()=>{__T.H.mainmenu();});await tap('.li[data-x="lives"]');await tap('.li >> nth=3');await tap('.opt:has-text("Play this life")');
ok("switching still works with a full list",await pg.evaluate(()=>__T.C().first==="Ben"&&__T.lives().length===20),await name());
// Storage full: old undo steps make room for the save
const q=await pg.evaluate(()=>{__T.lives().length=1;localStorage.removeItem("truelife.lives.v1");__T.ui.modal=null;__T.S().pending=null;const old=a=>({a,r:"x".repeat(4e5),y:[]});__T.ui.undoStack=[old(1),old(2),old(3)];localStorage.setItem("truelife.undo.v3",JSON.stringify({y:[],st:__T.ui.undoStack.map(e=>[e.a,e.r,[]])}));
 let n=1e6;let pad="";while(n>50){try{localStorage.setItem("pad",pad+"y".repeat(n));pad+="y".repeat(n)}catch(e){n=n>>1}}
 __T.C().money=1234567;__T.S().note="z".repeat(5e4);const r=__T.save();const o={r,left:__T.ui.undoStack.length,saved:JSON.parse(localStorage["truelife.save.v2"]).c.money};localStorage.removeItem("pad");return o});
ok("full storage drops old undo steps instead of losing the save",q.r&&q.left<3&&q.saved===1234567,q);
// Each saved life keeps its own currency, and money never pushes the name off the top bar
await pg.evaluate(()=>{const L=__T.lives()[0];Object.assign(L,{country:"Kenya",money:1e6});__T.past()[0].country="Kenya";Object.assign(__T.past()[0],{net:2e6,sum:"Left $1,000 behind."});__T.C().country="Egypt";__T.ui.modal=null;__T.H.mainmenu();__T.H.go("lives")});
ok("a saved life shows its own currency",/KSh/.test(await text())&&!/E£/.test(await text()),await text());await tap('.li[data-a="lifeopen"]');ok("so does its prompt",/KSh/.test(await pg.innerText("#mdl"))&&!/E£/.test(await pg.innerText("#mdl")));await tap('[data-a="closebuy"]');
await tap("#pgb");await tap('.li[data-x="past"]');await tap('.li >> nth=0');ok("and a past life",(await text()).match(/KSh/g)?.length===2&&!/E£/.test(await text()),await text());
await pg.evaluate(()=>{const c=__T.C();c.country="Kenya";c.money=123456789;c.first="Maximiliano";__T.ui.stack=[];__T.renderMain()});ok("a fortune leaves room for the name",await pg.evaluate(()=>document.querySelector("#hdr .hn b").clientWidth>=120),await pg.evaluate(()=>document.querySelector("#hdr .hn b").clientWidth));
// The name box has no errors when Enter starts the life, and the space bar can't age behind an open prompt
await pg.evaluate(()=>__T.H.newlife());await pg.fill("#fn","");await pg.type("#fn","Zed");await pg.keyboard.press("Enter");await pg.waitForTimeout(300);ok("Enter starts the life",await name()==="Zed "+await pg.evaluate(()=>__T.C().last)+" 0");
for(let i=0;i<2;i++)await pg.evaluate(()=>{__T.H.age();__T.S().pending=null;__T.S().pq=[];__T.ui.modal=null;__T.ui.mq=[];__T.renderMain()});
await pg.evaluate(()=>{document.activeElement?.blur();__T.H.undo()});const was=await name();await pg.keyboard.press("Space");ok("the space bar doesn't age behind the clock",await name()===was,await name());await pg.evaluate(()=>__T.H.backclose());
// A refused action can still cost something, so it is saved too
ok("a refused action is saved as well",await pg.evaluate(()=>{const c=__T.C();c.money=0;c.st.mood=33;__T.H.invest("1000");return JSON.parse(localStorage["truelife.save.v2"]).c.st.mood===33}));await pg.evaluate(()=>{__T.ui.modal=null;__T.renderMain()});
// Fits small and wide phones
for(const[w,hh]of[[320,520],[412,915]]){await pg.setViewportSize({width:w,height:hh});await pg.evaluate(()=>{__T.ui.stack=[];__T.renderMain()});const f=await pg.evaluate(()=>{const o=[];document.getElementById("app").classList.add("still");const chk=n=>{for(const e of document.querySelectorAll("#hdr *,#pgbody *"))if(e.getBoundingClientRect().right>document.getElementById("app").getBoundingClientRect().right+1)o.push(n+":"+e.className)};chk("main");__T.H.mainmenu();for(const p of["menu","lives","past","settings"]){__T.ui.stack=[{id:p}];__T.renderMain();chk(p)}return o});ok(`nothing runs off a ${w}px screen`,!f.length,f)}
console.log("errors",errs);await b.close();process.exit(bad||errs.length?1:0)})();
