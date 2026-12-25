// Checks the Android page in desktop Chromium: no internet use, fonts, saves and the Back button.
// Run: node android/test/page.js   (pictures go to SHOT_DIR if set)
const {chromium}=require("playwright"),{execFileSync}=require("child_process"),fs=require("fs"),os=require("os"),path=require("path"),http=require("http");
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"truelife-android-"));execFileSync("python3",[path.join(__dirname,"../tools/build_page.py"),dir]);
 const file=path.join(dir,"game/index.html");let h=fs.readFileSync(file,"utf8");
 // Let the test reach into the game, which keeps everything inside one block.
 const end=h.lastIndexOf("}\n</script>\n<script>");if(end<0)throw Error("could not find the end of the game script");
 fs.writeFileSync(file,h.slice(0,end)+";window.__T={C,S:()=>S,ui,renderMain,top,H};"+h.slice(end));
 const srv=http.createServer((q,r)=>{const f=path.join(dir,q.url.split("?")[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{"content-type":f.endsWith("html")?"text/html":"font/ttf"});r.end(fs.readFileSync(f))}).listen(0);
 const base="http://localhost:"+srv.address().port,b=await chromium.launch();let bad=0;
 const T=(n,ok,x="")=>{if(!ok)bad++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" "+x))};
 // Common Android sizes in dp, less about 24 for the status bar and 24 to 48 for the navigation bar.
 for(const [w,hh] of [[360,592],[360,752],[412,843],[600,912]]){
  const cx=await b.newContext({viewport:{width:w,height:hh},hasTouch:true,isMobile:true}),pg=await cx.newPage(),errs=[],outside=[];
  pg.on("pageerror",e=>errs.push(e.message));pg.on("request",q=>{if(!q.url().startsWith(base)&&!q.url().startsWith("data:"))outside.push(q.url())});
  // Stand-in for SaveStore.kt that outlives a reload.
  const files={};await pg.exposeFunction("fileSave",(k,v)=>{v===null?delete files[k]:files[k]=v});
  await pg.route("**/game/index.html",r=>r.fulfill({contentType:"text/html",body:fs.readFileSync(file,"utf8").replace("<head>",()=>"<head><script>(()=>{const f="+JSON.stringify(files).replace(/</g,"\\u003c")+";window.TrueLifeSaves={load:k=>k in f?f[k]:null,save:(k,v)=>{f[k]=v;fileSave(k,v)},remove:k=>{delete f[k];fileSave(k,null)}}})()</script>")}));
  const back=()=>pg.evaluate(()=>androidBack()),st=f=>pg.evaluate(f),shot=async n=>{if(process.env.SHOT_DIR){await pg.waitForTimeout(700);await pg.screenshot({path:path.join(process.env.SHOT_DIR,`android_${w}x${hh}_${n}.png`)})}},s=` (${w}x${hh})`;
  await pg.goto(base+"/game/index.html");await pg.waitForSelector('[data-a="born"]');await shot("new");
  T("first start: Back leaves the app"+s,await back()===false);
  await pg.tap('[data-a="nlpage"][data-x="stats"]');T("Back leaves the attributes page"+s,await back()===true&&await pg.isVisible('[data-a="born"]'));
  await pg.tap('[data-a="nlpage"][data-x="look"]');T("Back leaves the appearance page"+s,await back()===true&&await pg.isVisible('[data-a="born"]'));
  await pg.tap('[data-a="born"]');
  T("fonts load from the app"+s,await st(async()=>{const l=await Promise.all([500,600,700,800].map(x=>document.fonts.load(x+' 16px "Baloo 2"')));return l.every(x=>x.length===1)}));
  await st(()=>{const c=__T.C();c.age=30;c.money=100000;__T.S().pending=null;Object.assign(__T.ui,{modal:null,mq:[]});__T.renderMain()});
  T("main screen: Back leaves the app"+s,await back()===false);await shot("main");
  await pg.tap('nav [data-x="activities"]');await st(()=>{__T.ui.stack.push({id:"me"});__T.renderMain()});
  T("Back goes up one menu"+s,await back()===true&&await st(()=>__T.ui.stack.length===1));await shot("activities");
  await st(()=>{__T.ui.modal={title:"Test",body:"Test"};__T.renderMain()});
  T("Back closes a message"+s,await back()===true&&await st(()=>!__T.ui.modal&&__T.ui.stack.length===1));
  await st(()=>__T.H.finopen());T("Back closes Finances"+s,await back()===true&&await st(()=>!__T.ui.fin));
  await st(()=>__T.H.tripopen("vacation"));await shot("trip");T("Back closes the travel prompt"+s,await back()===true&&await st(()=>!__T.ui.trip));
  T("then the menu closes"+s,await back()===true&&await st(()=>!__T.ui.stack.length));
  await st(()=>{__T.S().pending={title:"A choice",text:"You must choose.",icon:"spark",choices:[{i:0,text:"First",ok:true},{i:1,text:"Second",ok:true}]};__T.renderMain()});
  T("an event that needs an answer stays"+s,await back()===true&&await st(()=>!!__T.S().pending&&!document.getElementById("modal").hidden));await shot("event");
  await st(()=>{__T.S().pending=null;__T.H.newlife()});
  T("Back cancels a new life"+s,await back()===true&&await st(()=>!__T.ui.setup));
  await st(()=>{__T.C().money=4321;__T.H.tab("activities")});await pg.tap("#age",{timeout:1500}).catch(()=>{});await st(()=>{__T.H.back();__T.H.age()});
  const m=await st(()=>__T.C().age);T("saves go to the app's files, not the browser"+s,!!files["truelife.save.v2"]&&!!files["truelife.undo.v3"]&&await st(()=>!Object.keys(localStorage).length));await pg.reload();await pg.waitForSelector("#age");T("the life is still there after reopening"+s,await st(()=>__T.C().age)===m&&m===31,String(m));
  await st(()=>{localStorage.clear()});await st(()=>{const S=__T.S();S.pending=null;S.pq=[];S.rent=null;__T.ui.modal=null;__T.ui.mq=[];__T.H.undo()});T("Back closes the go-back prompt"+s,await st(()=>!document.getElementById("modal").hidden&&window.androidBack()&&document.getElementById("modal").hidden&&__T.C().age===31));await st(()=>{__T.H.undo();__T.H.backgo()});T("going back a year still works after reopening"+s,await st(()=>__T.C().age)===m-1);
  // The main menu: two lives and a finished one must all come back, and Back must step out of every page.
  await st(()=>{const T=__T,calm=()=>{const S=T.S();S.pending=null;S.pq=[];S.rent=null;T.ui.modal=null;T.ui.mq=[]};calm();T.H.age();calm();T.C().st.health=90;T.renderMain()});const one=await st(()=>__T.C().first+" "+__T.C().age);
  await pg.tap("#menub");await pg.tap('[data-x="lives"]');
  T("Back steps from Saved Lives to the menu"+s,await back()===true&&await st(()=>__T.ui.stack.length===1&&__T.ui.stack[0].id==="menu"));
  T("then closes the menu"+s,await back()===true&&await st(()=>!__T.ui.stack.length));T("then leaves the app"+s,await back()===false);
  await pg.tap("#menub");await pg.waitForTimeout(500);await pg.tap('[data-a="newlife"]');await pg.tap('[data-a="born"]');const two=await st(()=>__T.C().first+" "+__T.C().age);
  await pg.tap("#menub");await pg.tap('[data-x="settings"]');await pg.waitForTimeout(500);await pg.tap('[data-a="set_big"]');await back();await back();
  T("lives and settings go to the app's files"+s,JSON.parse(files["truelife.lives.v1"]||"[]").length===1&&JSON.parse(files["truelife.settings.v1"]||"{}").big===true&&await st(()=>!Object.keys(localStorage).length));
  await pg.reload();await pg.waitForSelector("#menub");T("the new life and the setting are back after reopening"+s,await st(()=>__T.C().first+" "+__T.C().age)===two&&await st(()=>document.getElementById("app").classList.contains("bigtext")));
  const years=Object.keys(files).filter(k=>k.startsWith("truelife.years."));T("the kept life has its past years"+s,years.length===1&&files[years[0]].length>1000,years.join());
  await pg.tap("#menub");await pg.tap('[data-x="lives"]');await pg.waitForTimeout(500);await pg.tap('[data-a="lifeopen"]');T("Back closes the saved life popup"+s,await back()===true&&await st(()=>!__T.ui.buy));
  await pg.waitForTimeout(500);await pg.tap('[data-a="lifeopen"]');await pg.waitForTimeout(500);await pg.tap('#modal [data-x^="play|"]');T("the first life can be played again"+s,await st(()=>__T.C().first+" "+__T.C().age)===one);
  await st(()=>{const S=__T.S();S.pending=null;S.pq=[];S.rent=null;__T.ui.modal=null;__T.ui.mq=[];__T.renderMain()});const was=await st(()=>__T.C().age);T("and can still go back a year"+s,await st(()=>{if(!__T.ui.undoStack.length)return"no years";__T.H.undo();__T.H.backgo();return __T.C().age})<was);
  await st(()=>{__T.C().alive=false;__T.C().cause="old age";__T.H.quicklife()});await pg.reload();await pg.waitForSelector("#menub");
  T("a finished life is remembered after reopening"+s,JSON.parse(files["truelife.past.v1"]||"[]").length===1&&JSON.parse(files["truelife.lives.v1"]).length===1);
  T("nothing is asked from the internet"+s,!outside.length,outside.join(" "));T("no script errors"+s,!errs.length,errs.join(" | "));await cx.close()}
 await b.close();srv.close();fs.rmSync(dir,{recursive:true});console.log(bad?bad+" failed":"all passed");process.exit(bad?1:0)})();
