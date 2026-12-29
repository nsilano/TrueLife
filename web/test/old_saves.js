// Saves made by earlier versions of the game, for every kind of business, loaded into this one.
// The earlier versions are built pages taken from git history, so this needs the full clone.
const {chromium}=require("playwright"),fs=require("fs"),{execSync}=require("child_process");
// Before the AI company was rebuilt, between that day's later updates, and just before the military one.
const OLD={before_ai:"92e8149~1",before_types:"c6e1b4f~1",before_tuning:"414c60b~1"};
(async()=>{const b=await chromium.launch(),dir=process.env.SHOT_DIR||"/tmp";let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x).slice(0,900)));if(!v)f++};
const page=async(html,name)=>{const i=html.lastIndexOf("}"),pa=dir+"/os_"+name+".html";fs.writeFileSync(pa,html.slice(0,i)+";window.T={ev:x=>eval(x)}"+html.slice(i));
 const c=await b.newContext({viewport:{width:375,height:667},reducedMotion:"reduce"}),p=await c.newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("console",m=>{if(m.type()==="error")errs.push(m.text())});p.setDefaultTimeout(5000);await p.goto("file://"+pa);return{p,errs,ev:x=>p.evaluate(x=>T.ev(x),x)}};
const now=await page(fs.readFileSync(process.env.PAGE||__dirname+"/../dist/index.html","utf8"),"now");
await now.p.click('[data-a="born"]');await now.p.waitForTimeout(200);
const ids=await now.ev("Object.keys(BIZ_PLAY)");
// Draw everything a company has: home, its page, the run page and every page one tap further in.
await now.ev(`window.look=()=>{const bad=[],draw=(n,s)=>{try{ui.modal=null;ui.buy=null;ui.stack=s;drawMain()}catch(e){bad.push(n+": "+e.message)}};
 const c=C();draw("home",[]);if(!c.biz)return bad;draw("company",[{id:"work"},{id:"biz"}]);draw("run",[{id:"work"},{id:"biz"},{id:"bizrun"}]);
 const seen=new Set();const rows=()=>[...document.querySelectorAll('#pgbody [data-x^="bizway|"]')].map(e=>e.dataset.x.slice(7));let q=rows();
 for(const x of q){if(seen.has(x))continue;seen.add(x);draw(x,[{id:"work"},{id:"biz"},{id:"bizway",arg:x}])}
 try{netWorth();bizValue(c.biz);bizForecast(c.biz)}catch(e){bad.push("value: "+e.message)}return bad}`);
const load=async(saved,undo)=>{await now.ev(`localStorage.clear();localStorage.setItem(SAVE_KEY,${JSON.stringify(saved)});${undo?`localStorage.setItem(UNDO_KEY,${JSON.stringify(undo)});`:""}window.save=((s)=>s)(save)`);
 return now.ev(`(()=>{S=null;S=load();undoLoad();ui.stack=[];ui.lastLogLen=-1;return!!S})()`)};
const years=`(()=>{try{for(let i=0;i<3&&C().biz;i++){C().age++;C().yr.uses={};C().st.health=90;bizYear();S.pending=null;S.pq=[]}renderMain();return""}catch(e){return e.message}})()`;
for(const [name,rev] of Object.entries(OLD)){
 const old=await page(execSync(`git show ${rev}:web/dist/index.html`,{cwd:__dirname+"/..",maxBuffer:1<<28}).toString(),name);
 await old.p.click('[data-a="born"]');await old.p.waitForTimeout(200);
 const bad=[],lost=[];let made=0,first=null;
 for(const id of ids){
  const s=await old.ev(`(()=>{if(!BIZ_PLAY[${JSON.stringify(id)}]&&!bizInd(${JSON.stringify(id)}))return null;const c=C();c.age=35;c.country="United States";c.money=9e8;c.st.smarts=80;c.alive=true;S.pending=null;S.pq=[];if(!devBizOpen(${JSON.stringify(id)}).ok)return null;
   const look=()=>{ui.stack=[{id:"work"},{id:"biz"}];renderMain()};look();for(let i=0;i<2&&c.biz;i++){c.age++;c.yr.uses={};c.st.health=90;bizYear();S.pending=null;S.pq=[]}if(!c.biz){devBizOpen(${JSON.stringify(id)})}look();ui.stack=[];save();
   return{raw:localStorage.getItem(SAVE_KEY),undo:undoWrite([undoPack(S)]),name:c.biz.name,cap:c.biz.capital,locs:c.biz.locs}})()`);
  if(!s)continue;made++;
  await load(s.raw,s.undo);
  const kept=await now.ev(`C().biz&&[C().biz.name,Math.round(C().biz.capital)]`);if(!kept||kept[0]!==s.name||kept[1]!==Math.round(s.cap))lost.push([id,kept]);
  const e=await now.ev("look()");
  // Going back a year brings an old company back too.
  const back=await now.ev(`(()=>{try{ui.back=1;const st=ui.undoStack;if(!st.length)return"no year kept";ui.back=C().age-st[0].a;H.backgo();return C().biz?"":"no company"}catch(e){return e.message}})()`);
  if(back&&back!=="no year kept")e.push("back: "+back);else e.push(...(await now.ev("look()")).map(x=>"back "+x));
  await load(s.raw);const y=await now.ev(years);if(y)e.push("years: "+y);else e.push(...(await now.ev("look()")).map(x=>"later "+x));
  if(id==="ai"){first=s;
   await load(s.raw);const k=await now.ev(`(()=>{const b=C().biz,p=b.play;return{subs:p.subs,hold:aiTarget(b).paid/p.subs,lag:aiLag(p),why:aiWhy(b),v:p.v}})()`);ok(name+": the AI company can keep its subscribers, and the screen says where they're heading",k.v===1&&k.hold>.9&&(name!=="before_ai"||k.lag<=8)&&/Next year: about/.test(k.why),k);
   // Left to an heir.
   await load(s.raw);const h=await now.ev(`(()=>{try{const c=C(),k=mkPerson("child","female",24,c.last,80);c.people.push(k);c.alive=false;const L=heirKids();if(!L.length)return"no heir";const r=continueAs(L[0].id);if(!r.ok)return r.m;renderMain();return C().biz?"":"not inherited"}catch(e){return e.message}})()`);
   if(h)e.push("heir: "+h);else e.push(...(await now.ev("look()")).map(x=>"heir "+x));
   // With shares in its rivals, on the way to taking one over.
   await load(s.raw);const t=await now.ev(`(()=>{try{const b=C().biz;b.capital=1e12;const L=coList(b);L[0].own=60;L[1].own=20;renderMain();return""}catch(e){return e.message}})()`);if(t)e.push("takeover: "+t);else e.push(...(await now.ev("look()")).map(x=>"takeover "+x))}
  if(e.length||now.errs.length){bad.push([id,[...new Set([...e,...now.errs])].slice(0,3)]);now.errs.length=0}
 }
 ok(name+": made saves for the businesses ("+made+")",made>=85,made);
 ok(name+": every company is still there, with its name and money",!lost.length,lost.slice(0,5));
 ok(name+": every screen draws",!bad.length,[bad.length,bad.slice(0,8)]);
 await old.p.context().close()}
// One broken part never blanks the game, and drawing never writes to the save.
await now.ev(`localStorage.clear()`);await now.ev(`newLife("Test","Person","female",{country:"United States"});freshUi();C().age=30;C().money=5e6;devBizOpen("ai");save()`);
const kept=await now.ev("localStorage.getItem(SAVE_KEY)");now.errs.length=0;
const part=await now.ev(`(()=>{const b=C().biz;b.play={models:1};ui.stack=[];ui.lastLogLen=-1;renderMain();const home=document.querySelectorAll("#stats>*").length>=5&&!!$("hdr").textContent&&$("page").hidden;
 ui.stack=[{id:"work"},{id:"biz"}];renderMain();return{home,page:!$("page").hidden&&!!$("pgbody").textContent&&!!$("pgb")}})()`);
ok("a broken company leaves the home screen whole",part.home,part);ok("its page says so and can be closed",part.page,part);
ok("drawing it did not write over the save",await now.ev("localStorage.getItem(SAVE_KEY)")===kept);
for(let i=0;i<3&&!await now.ev(`$("page").hidden`);i++)await now.p.click("#pgb");ok("closing it gets back to the game",await now.ev(`$("page").hidden`));
await b.close();console.log(f?f+" FAILED":"ALL PASS")})();
