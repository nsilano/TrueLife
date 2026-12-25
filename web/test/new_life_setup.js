// New-life screen: chosen attributes start the life, the rest stay random, and a chosen face stays with the character and shapes the family.
const {chromium}=require("playwright");const fs=require("fs"),os=require("os"),path=require("path");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,H,renderMain,newLife,ageUp,faceModel,lifeInfo,START_STATS,LOOKS,FACE_KIT,SKIN_ORDER};}"+h.slice(i+1);const P=process.env.SHOT_DIR||os.tmpdir(),F=path.join(P,"setup.html");
fs.writeFileSync(F,h);
const font=w=>`@font-face{font-family:"Baloo 2";font-weight:${w[1]};src:url(data:font/ttf;base64,${fs.readFileSync(`${__dirname}/../../TrueLife/Resources/Fonts/Baloo2-${w[0]}.ttf`).toString("base64")})}`;
const css=[["Medium",500],["SemiBold",600],["Bold",700],["ExtraBold",800]].map(font).join("");
const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2}),pg=await ctx.newPage(),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await ctx.route("https://fonts.googleapis.com/**",r=>r.fulfill({contentType:"text/css",body:css}));
let bad=0;const ok=(n,c,x)=>{console.log((c?"PASS ":"FAIL ")+n+(c?"":" "+JSON.stringify(x)));if(!c)bad++};
const shot=n=>pg.waitForTimeout(500).then(()=>pg.screenshot({path:path.join(P,"setup_"+n+".png")})),tap=async s=>{await pg.click(s);await pg.waitForTimeout(80)};
const slide=(k,v)=>pg.locator(`[data-stat="${k}"]`).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}))},v);
const row=k=>pg.locator(`.atr:has([data-stat="${k}"]) b`).innerText(),btn=()=>pg.innerText('[data-a="nlpage"][data-x="stats"]');
const got=()=>pg.evaluate(()=>{const c=__T.C();return{health:c.st.health,mood:c.st.mood,smarts:c.st.smarts,iq:c.iq,charm:c.st.charm,looks:c.looks,fit:c.fit,karma:c.karma}});
await pg.goto("file://"+F);await pg.waitForTimeout(300);await shot("1_main");
ok("attributes start as Random",/Random/.test(await btn()));
ok("appearance starts as Random",/Random/.test(await pg.innerText('[data-x="look"]')));
await pg.fill("#fn","Rosa");await pg.fill("#ln","Vale");await tap('[data-x="stats"]');
ok("six attributes, all random",await pg.locator(".atr.rnd").count()===6);await shot("2_attributes_random");
await pg.locator('[data-stat="smarts"]').focus();await pg.keyboard.press("ArrowRight");ok("the slider itself moves the number",await row("smarts")==="51%",await row("smarts"));
await pg.keyboard.press("Enter");ok("Enter on a slider does not start the life",await pg.isVisible(".atr"));
await slide("smarts",92);await slide("charm",18);await slide("karma",0);await slide("health",0);
ok("numbers follow, health stops at 10",await row("smarts")==="92%"&&await row("charm")==="18%"&&await row("karma")==="0%"&&await row("health")==="10%"&&await row("mood")==="Random");
await shot("3_attributes_chosen");await tap(".nlx");
ok("back keeps the name and the choices",await pg.inputValue("#fn")==="Rosa"&&/4 chosen/.test(await btn()),await btn());await shot("4_main_chosen");
await tap('[data-a="rerollform"]');ok("Randomize Details leaves the attributes alone",/4 chosen/.test(await btn()));
await tap('[data-a="born"]');let v=await got();
ok("the life starts with the chosen numbers",v.smarts===92&&v.iq===92&&v.charm===18&&v.looks===18&&v.karma===0&&v.health===10&&v.fit===55&&v.mood>=60&&v.mood<=90,v);
ok("a frail newborn survives being born",await pg.evaluate(()=>{__T.ageUp();return __T.C().age===1}));
await pg.evaluate(()=>{__T.S().pending=null;__T.ui.modal=null;__T.H.newlife()});
ok("the next life starts from Random again",/Random/.test(await btn()));
await tap('[data-x="stats"]');await slide("mood",5);await tap('[data-a="nlreset"]');ok("Set All to Random clears them",await pg.locator(".atr.rnd").count()===6);
await tap('.prim[data-a="nlpage"]');ok("Done returns to the main page",await pg.isVisible("#fn"));
ok("unset attributes keep their old ranges",await pg.evaluate(()=>{for(let i=0;i<400;i++){__T.newLife(null,null,null,{stats:{},look:{}});const c=__T.C();if(c.iq<20||c.iq>85||c.looks<20||c.looks>90||c.st.health<75||c.st.mood<60||c.karma!==50||c.fit!==55||c.look)return false}return true}));
for(const[w,hh]of[[375,667],[320,568]]){await pg.setViewportSize({width:w,height:hh});await pg.evaluate(()=>{__T.ui.form.page=null;__T.H.newlife()});
 const fits=()=>pg.evaluate(()=>{const B=document.querySelector(".nlbody");B.scrollTop=9e9;const r=B.lastElementChild.getBoundingClientRect(),f=document.querySelector(".nlfoot").getBoundingClientRect();return{x:B.scrollWidth<=B.clientWidth,y:r.bottom<=f.top+1,over:B.scrollHeight-B.clientHeight}});
 let f=await fits();ok(`main page fits or scrolls to its end at ${w}`,f.x&&f.y,f);console.log("  scroll",f.over);if(w===375)await shot("5_small_main");
 await tap('[data-x="stats"]');f=await fits();ok(`attributes page the same at ${w}`,f.x&&f.y,f);console.log("  scroll",f.over);if(w===375)await shot("6_small_attributes")}
// Appearance
await pg.setViewportSize({width:390,height:844});await pg.evaluate(()=>__T.H.newlife());
ok("every part has the count the kit has",await pg.evaluate(()=>{const g=__T.FACE_KIT.groups,n=Object.fromEntries(__T.LOOKS.map(x=>[x[0],x[2]]));return n.eyes===g.eyes.length&&n.brows===g.brows.length&&n.hair===g.hair.filter(x=>!x.startsWith("baby_")).length&&n.tone===__T.FACE_KIT.palettes.length&&n.skin===n.tone-1&&n.eye===n.tone-1}));
await tap('[data-x="look"]');await tap('[data-a="nlpart"][data-x="hair"]');
ok("every hairstyle looks different, also from the Baby view",await pg.evaluate(()=>new Set([...document.querySelectorAll(".lkgrid img")].map(i=>i.src)).size===7));
for(const[k,x]of[["skin",3],["hair",2],["tone",2],["eye",4]]){await tap(`[data-a="nlpart"][data-x="${k}"]`);await tap(`[data-a="nllook"][data-x="${x}"]`)}
await shot("7_appearance");const face=()=>pg.evaluate(()=>{const m=__T.faceModel({...__T.C(),age:25});return[m.skin,m.hair,m.tone,m.eye]});
await tap(".nlx");ok("the main page says Custom",/Custom/.test(await pg.innerText('[data-x="look"]')));await shot("8_main_custom");await tap('[data-a="born"]');ok("a chosen face stays with the character",(await face()).join()==="3,2,2,4",await face());
ok("saved-life lists show it too",await pg.evaluate(()=>__T.lifeInfo().dna[9]===3&&__T.lifeInfo().look.hair===2));
ok("the family matches the chosen face, not the drawn one",await pg.evaluate(()=>{const o=__T.SKIN_ORDER;for(let i=0;i<300;i++){const skin=i%6;__T.newLife(null,null,null,{look:{skin,eye:4}});const c=__T.C();if(c.dna[9]!==skin||c.dna[11]!==4)return false;const par=c.people.filter(p=>/mother|father/.test(p.rel));if(par.length!==2||!par.some(p=>p.dna[11]===4)||par.some(p=>Math.abs(o.indexOf(p.dna[9])-o.indexOf(skin))>1))return false}return true}));
ok("no page errors",!errs.length,errs);await b.close();console.log(bad?bad+" FAILED":"ALL PASS");process.exit(bad?1:0)})();
