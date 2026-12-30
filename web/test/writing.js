// Writing: Mind & Body > Writing builds a skill over years, on top of a natural talent, and it feeds scripts, films and the memoir.
const {chromium}=require("playwright"),path=require("path"),fs=require("fs"),OUT=process.env.SHOT_DIR||"/tmp";
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:2});const errs=[];p.on("pageerror",e=>errs.push(e.message));
const src=fs.readFileSync(path.join(__dirname,"../dist/index.html"),"utf8").replace("const ch=p=>rnd()<p","let ch=p=>rnd()<p"),i=src.lastIndexOf("}"),f=path.join(OUT,"writing_page.html");fs.writeFileSync(f,src.slice(0,i)+";window.T={ev:x=>eval(x)};"+src.slice(i));
await p.goto("file://"+f);await p.click('[data-a="born"]');const ev=x=>p.evaluate(x=>T.ev(x),x);let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log((v?"PASS ":"FAIL ")+n+(v?"":" "+JSON.stringify(x??"")))};
await p.addStyleTag({content:"#devtab{display:none!important}"});
const shot=async n=>{await p.waitForTimeout(700);await p.screenshot({path:path.join(OUT,"writing_"+n+".png")})};
const fits=async n=>{await p.waitForTimeout(60);const r=await ev(`(()=>{const m=$("mdl"),r=m.getBoundingClientRect();return{h:r.height,over:m.scrollHeight>m.clientHeight+2,top:r.top,bot:r.bottom}})()`);ok(n+" fits a small screen",r.h>0&&!r.over&&r.top>=-1&&r.bot<=668,r)};
const show=()=>ev(`ui.modal=null;ui.mq=[];ui.buy=null;S.pending=null;S.pq=[];ui.stack=[{id:"activities"},{id:"group",arg:"mindbody"}];renderMain()`),okay=()=>ev(`ui.modal=null;S.pending=null;renderMain()`),wr=()=>ev(`C().skills.writing`);
await ev(`(()=>{const c=C();Object.assign(c,{age:30,money:50000,job:null,stress:20,drvAsked:true,knack:50});c.ed.stage="finished";for(const k in c.st)c.st[k]=70;c.st.energy=100;c.yr=newYear();c.skills.writing=0})()`);
await show();await p.click('[data-x="group|writing"]');ok("Mind & Body opens Writing",await ev(`top().arg==="writing"&&$("pgbody").innerText.includes("Natural talent")`));await shot("page");
for(const[k,choices]of[["read",["novel","trash"]],["story",["send","keep"]],["circle",["loud"]],["class",["go"]]])for(const c of choices){const w=await wr();await p.click('[data-a="wr"][data-x="'+k+'"]');await fits(k);if(c===choices[0])await shot(k);await p.click('#mdl [data-x="'+k+'|'+c+'"]');await fits(k+" "+c+" result");if(k==="story")await shot("story_result");
 ok(k+" "+c+" answers with a card and never lowers the skill",await ev(`!!ui.modal&&ui.modal.kicker==="Writing"`)&&await wr()>=w);await okay();if(k==="story"&&c==="keep")await ev(`C().yr.uses.writeUp=0`)}
ok("used-up activities are switched off",await ev(`["read","story","circle","class"].every(k=>!writeAct(k).ok)`));
await p.click('[data-x="journal"]');await okay();ok("the journal still works from here",await ev(`Object.keys(C().yr.uses).some(k=>/journal/.test(k))`),await ev(`JSON.stringify(C().yr)`));
// Every way to practice shares one yearly limit.
const yr=await ev(`[0,50,100].map(k=>{const c=C();c.knack=k;c.skills.writing=0;c.yr=newYear();for(let i=0;i<30;i++){writeGain(5);hobby("writing");journal()}return c.skills.writing})`);ok("a year of nonstop practice is capped, and talent learns faster",yr.join()==="7,10,12"||yr[0]===7&&yr[2]===12&&yr[1]>7&&yr[1]<12,yr);
const yrs=await ev(`[0,100].map(k=>{const c=C();c.knack=k;c.skills.writing=0;let n=0;while(c.skills.writing<100&&n<60){c.yr=newYear();writeGain(50);n++}return n})`);ok("mastery takes many years",yrs[0]>=15&&yrs[1]>=8&&yrs[1]<yrs[0],yrs);console.log("years to 100:",yrs.join(" (no talent), "),"(born storyteller)");
// It pays off where it should.
const q=await ev(`[0,50,100].map(w=>{let n=0;for(let i=0;i<300;i++){const c=C();c.dir=null;c.knack=50;c.skills.writing=w;c.st.smarts=70;const d=dirD();d.skill=50;n+=dirWrite([0,0,1,1,0,0,0,0]).q}return Math.round(n/300)})`);ok("better writers write better scripts",q[1]>=q[0]+6&&q[2]>=q[1]+6,q);console.log("script quality at writing 0/50/100:",q.join("/"));
ok("your own script gains more than a hired one",await ev(`C().skills.writing=100,dirPen({story:1})>dirPen({})`));
ok("a weak writer hurts their own film",await ev(`C().skills.writing=0,dirPen({story:1})<0`));
await ev(`C().dir=null;C().yr=newYear();C().skills.writing=60;dirWrite([0,0,1,1,0,0,0,0]);ui.stack=[{id:"work"},{id:"director"},{id:"dirscripts2"}];renderMain()`);await shot("drawer");ok("your scripts page links to Writing",await p.locator('[data-x="group|writing"]').count()===1);await p.click('[data-x="group|writing"]');
await p.click('[data-a="wr"][data-x="circle"]');await fits("group with a script");const q0=await ev(`C().dir.scripts[0].q`);await p.click('#mdl [data-x="circle|script"]');ok("the group improves a script, once",await ev(`C().dir.scripts[0].q`)>q0&&await ev(`C().dir.scripts[0].group===1`));await okay();
ok("memoirs show and use the writing skill",await ev(`C().age=30,C().renown=60,C().dir.renown=60,fameAction("book").ask.rows.some(r=>r[0]==="Writing skill")`).catch(()=>false));
await ev(`(()=>{const c=C();c.age=8;c.yr=newYear();ui.stack=[{id:"group",arg:"writing"}];renderMain()})()`);ok("a child can read but not join the group",await ev(`!writeAct("circle").ok&&!!writeAct("read").ask`));
ok("no page errors",!errs.length,errs);await b.close();process.exit(bad?1:0)})().catch(e=>{console.error("FAIL",e.message.slice(0,500));process.exit(1)});
