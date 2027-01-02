// Producers, sets, reviews, television: every row and every button behind it is pressed on a normal and a small phone.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),dir=process.env.SHOT_DIR||"/tmp";let f=0;const ok=(n,v,x)=>{console.log((v===true?"PASS ":"FAIL ")+n+(v===true?"":" "+JSON.stringify(x??v)));if(v!==true)f++};
const SETUP=`window.setup=()=>{const c=C();Object.assign(c,{pcoPay:0,first:"Jordan",last:"Vale",g:"female",country:"United States",city:"Los Angeles",age:40,prison:null,fugitive:false,retired:false,biz:null,job:null,pco:null,dir:null,actor:null,alive:true,money:5e7,people:[]});c.st={health:85,mood:75,smarts:70,looks:65,charm:80};c.yr=newYear();S.pending=null;S.pq=[];ch=()=>false;
  const d=dirD();d.rep=70;d.skill=70;d.credits=[{title:"Early Days",genre:"Drama",tier:1,age:28,q:60,pop:55,box:1e6,pay:0,cast:[],tv:false,budget:1e6,take:0,fee:0,rates:[50,50,50,50,50]}];
  const q=pcoNew("Vale Pictures");q.cash=9e8;q.rep=80;
  const mk=(g,size,t)=>pcoAdd(q,{title:t,line:"A long story about one stubborn person who will not go home.",genre:g,size,need:pcoBudgetOf(size),script:72});
  // one film with a producer, one being packaged by hand, one ready to release
  const a=mk("Fantasy",2,"The Glass Orchard"),b_=mk("Drama",1,"The Long Winter"),r=mk("Action",2,"Last Convoy");
  const W=pcoTalent(q)[3];W.pay=pcoRate_(W);W.loyal=70;q.staff.push(W);pcoTalent(q)[2].pay=1e5;q.staff.push(pcoTalent(q)[2]);
  PCO_OPS.handDo(q,a.id,W.id,{pb:1,pf1:a.need});
  pcoOpts(b_).place=1;
  q.team={pay:pcoTeamWage(q),xp:40,loyal:60};
  const s1=pcoBuild(q,2,"medieval",0,null,5).s;s1.left=0;const s2=pcoBuild(q,2,"city",1,null,0).s;s2.left=0;s2.out=1;pcoBuild(q,3,"ship",0,null,4);
  PCO_OPS.handDo(q,r.id,q.staff[1].id,{pb:0,pf1:r.need});r.stage="ready";r.res=78;r.buzz=5;r.mine=pcoOwnPart(r);r.sunk=1e5;r.tags=["practical","epic","score"];r.st={pop:0,mult:1,tail:1};
  const done=mk("Comedy",1,"Two Weddings");W.job=null;PCO_OPS.handDo(q,done.id,W.id,{pb:0,pf1:done.need});W.job=a.id;delete done.w;done.stage="ready";done.res=66;done.mine=pcoOwnPart(done);done.tags=["songs","ads","cgi_bad","reused_set"];done.st={pop:0,mult:1,tail:1};const got=pcoRelease(q,done,2,1,1);S.verdict=null;
  // television: one pitch to sell, one ordered, one with three seasons behind it, one over
  const tv=(k,title)=>{const t=pcoNewShow(q,{title,line:"Two sisters run a ferry.",genre:"Drama",scale:k,script:90});for(let i=0;i<2;i++){const L=pcoCastPool(q,t,i);pcoSign(q,t,i,L[0],L[0].ask)}return t};
  const W3=pcoTalent(q)[0];q.staff.push(W3);W3.skill=90;const o=tv(1,"Harbor Lights"),h=tv(1,"Cold Water"),n=tv(0,"Night Ferry"),g=tv(2,"The Last Crossing");h.w=W3.id;
  h.deal={b:0,k:"lic",share:.8,pilot:false};for(let y=0;y<3;y++){pcoTvFilm(q,h);const _=ch;ch=()=>true;C().age++;pcoDeliver(q,h);ch=_}h.stage="go";
  g.deal={b:1,k:"plus",fee:.1,pilot:true};pcoTvFilm(q,g);pcoDeliver(q,g);pcoEndShow(q,g,"cancelled");
  n.deal={b:2,k:"plus",fee:.1,pilot:true};q.reports=[];S.verdict=null;return{o:o.id,h:h.id,n:n.id,g:g.id,a:a.id,b:b_.id,r:r.id,film:got.f.id,W:W.id,set:s1.id}};
 window.show=s=>{ui.modal=null;ui.mq=[];ui.buy=null;S.pending=null;S.pq=[];ui.stack=s;renderMain()};0`;
for(const[w,h]of(process.env.SIZE?[process.env.SIZE.split("x").map(Number)]:[[375,667],[320,568]])){const p=await b.newPage({viewport:{width:w,height:h}}),errs=[];p.on("pageerror",e=>errs.push(e.message));p.setDefaultTimeout(4000);
 const html=fs.readFileSync(__dirname+"/../dist/index.html","utf8").replace(/const (ri=[^\n]*?)?ch=/,m=>m.replace("const","let")),i=html.lastIndexOf("}"),pa=dir+"/studio_more.html";fs.writeFileSync(pa,html.slice(0,i)+";window.T={ev:x=>eval(x)};"+html.slice(i));
 await p.goto("file://"+pa);await p.click('[data-a="born"]');await p.waitForTimeout(300);const ev=x=>p.evaluate(x=>T.ev(x),x);
 await ev(SETUP);
 const ids=await ev(`setup()`),snap=await ev(`JSON.stringify(S)`);
 const back=async stack=>{await ev(`S=JSON.parse(${JSON.stringify(snap)});show(${JSON.stringify(stack)})`)};
 const look=async name=>{await p.waitForTimeout(300);const m=await p.evaluate(()=>{const o=document.getElementById("modal");if(!o||o.hidden)return null;const m=document.getElementById("mdl"),r=m.getBoundingClientRect();
   return{sh:m.scrollHeight,ch:m.clientHeight,b:r.bottom,t:r.top,over:m.scrollWidth-m.clientWidth,text:m.innerText,vh:innerHeight}});if(!m)return false;
  const bad=m.text.match(/undefined|NaN|\[object|Infinity|\$-/);if(!(m.sh<=m.ch+1&&m.b<=m.vh+1&&m.t>=-1&&m.over<=4&&!bad))ok(name+" at "+w+"x"+h,false,{sh:m.sh,ch:m.ch,over:m.over,bad:bad&&bad[0]});return true};
 const W_=[{id:"work"},{id:"production"}];
 const TV=[...W_,{id:"pcotv"}],shw=k=>[...TV,{id:"pcoshow",arg:""+ids[k]}];
 const screens=[["home",W_],["television",TV],["pitching",shw("o")],["ordered",shw("n")],["running",shw("h")],["over",shw("g")],["season",[...shw("h"),{id:"pcoseason",arg:ids.h+"|2"}]],["producers",[...W_,{id:"pcostaff"}]],["sets",[...W_,{id:"pcosets"}]],["library",[...W_,{id:"pcolib"}]],["producer project",[...W_,{id:"pcoproj",arg:""+ids.a}]],["own project",[...W_,{id:"pcoproj",arg:""+ids.b}]],["ready",[...W_,{id:"pcoproj",arg:""+ids.r}]],["film page",[...W_,{id:"pcolib"},{id:"pcofilm",arg:""+ids.film}]],["find",[...W_,{id:"pcofind"}]],["departments",[...W_,{id:"pcodepts"}]]];
 let pops=0;
 for(const[name,stack]of screens){await back(stack);
  const page=await p.evaluate(()=>{const e=document.getElementById("pgbody");return{text:e.innerText,over:e.scrollWidth-e.clientWidth}});const bad=page.text.match(/undefined|NaN|\[object|Infinity|\$-/);if(bad||page.over>1)ok(name+" page at "+w,false,{bad:bad&&bad[0],over:page.over});
  await p.waitForTimeout(500);await p.screenshot({path:dir+"/"+w+"_"+name.replace(/ /g,"_")+".png"});
  const rows=await p.$$eval('#pgbody [data-a="pco"]:not([disabled])',L=>L.map(x=>x.dataset.x));
  for(const x of rows){await back(stack);await p.click(`#pgbody [data-x="${x}"]`);if(!await look(name+" › "+x)){ok(name+" › "+x+" opens something",false);continue}pops++;
   await p.screenshot({path:dir+"/"+w+"_"+name.replace(/ /g,"_")+"_"+x.replace(/\W/g,"-")+".png"});
   const btns=await p.$$eval('#mdl [data-a="pco"]:not([disabled])',L=>L.map(x=>x.dataset.x));
   for(const y of btns){await back(stack);await p.click(`#pgbody [data-x="${x}"]`);await p.waitForTimeout(80);try{await p.click(`#mdl [data-x="${y}"]`)}catch(e){ok(name+" › "+x+" › "+y+" can be pressed",false,e.message.slice(0,200));continue}
    if(await look(name+" › "+x+" › "+y)){pops++;const deeper=await p.$$eval('#mdl [data-a="pco"]:not([disabled])',L=>L.map(x=>x.dataset.x));
     for(const z of deeper){await back(stack);try{await p.click(`#pgbody [data-x="${x}"]`);await p.waitForTimeout(60);await p.click(`#mdl [data-x="${y}"]`);await p.waitForTimeout(120);await p.click(`#mdl [data-x="${z}"]`)}catch(e){ok(name+" › "+x+" › "+y+" › "+z+" can be pressed",false,e.message.slice(0,200));continue}if(await look(name+" › "+x+" › "+y+" › "+z))pops++}}}}}
 // Every prompt a producer can bring, each answer.
 for(const id of["poach","raise","passion"])for(let i=0;i<3;i++){await back(W_);await ev(`pcoStaffPrompt(C().pco,C().pco.staff[0],"${id}");show(${JSON.stringify(W_)});S.pending=S.pending||null;pcoStaffPrompt(C().pco,C().pco.staff[0],"${id}");renderMain();0`);
  if(!await look("prompt "+id)){ok("prompt "+id+" shows",false);continue}pops++;const o=await p.$$('#mdl .opt');if(!o[i])continue;if(await o[i].isEnabled()){await o[i].click();await look("prompt "+id+" answer "+i)}}
 // A film left waiting after its test screening is decided from its own page.
 for(const y of[0,1,2]){const cut=[...W_,{id:"pcoproj",arg:""+ids.b}];await back(W_);await ev(`(()=>{const j=pcoProj(${ids.b});j.stage="cut";j.res=55;j.test=50;j.budget=j.need;j.dir={n:"Sam Reed",look:60};j.cast.forEach(m=>m.a=m.a||{n:"Lee Park",pay:1e6,perf:60,fame:30});show(${JSON.stringify(cut)})})()`);
  await p.click(`#pgbody [data-x="see|${ids.b}"]`);if(!await look("test screening from the page")){ok("test screening opens",false);break}await p.click(`#mdl [data-x="seeDo|${ids.b}|${y}"]`);await look("picture locked "+y);ok("screening answer "+y+" at "+w,await ev(`pcoProj(${ids.b}).stage==="ready"`))}
 // What goes wrong on a show, and a star asking for more.
 for(let e=0;e<await ev(`PCO_TVEV.length`);e++)for(let i=0;i<2;i++){await back(W_);await ev(`(()=>{const q=C().pco,t=pcoShow(q,${ids.h});pcoTvFilm(q,t);t.w=null;pcoTvEvent(q,t,${e});renderMain()})()`);
  if(!await look("tv event "+e)){ok("tv event "+e+" shows",false);continue}pops++;const o=await p.$$('#mdl .opt');if(await o[i].isEnabled()){await o[i].click();await look("tv event "+e+" answer "+i)}}
 for(let i=0;i<3;i++){await back(W_);await ev(`(()=>{const q=C().pco,t=pcoShow(q,${ids.h});t.cast[0].a.want=t.cast[0].a.pay*2;queueP({kind:"pcop",ctx:{id:"tvraise",s:t.id,m:0},title:"More money",text:"x",rows:[],choices:opts("Pay it","Ask them to stay","Write them out")});renderMain()})()`);
  if(!await look("tv raise")){ok("tv raise shows",false);continue}pops++;const o=await p.$$('#mdl .opt');await o[i].click();await look("tv raise answer "+i)}
 // Years pass: sets finish, producers report, nothing breaks.
 await back(W_);await ev(`ch=n=>Math.random()<n;0`);for(let y=0;y<12;y++){await ev(`C().age++;C().yr=newYear();ui.modal=null;pcoYear();let n=0;while(S.pending&&n++<20){const q=S.pending;S.pending=(S.pq||[]).shift()||null;const c=(q.choices||[]).filter(x=>x.ok!==false);if(q.kind==="pcop"&&c.length&&!stalePrompt(q))pcoResolve(q,c[Math.floor(Math.random()*c.length)].i);S.verdict=null}renderMain();0`)}
 ok("twelve years pass at "+w,await ev(`!C().pco||[C().pco.cash,C().money].every(Number.isFinite)`),await ev(`C().pco&&C().pco.cash`));
 console.log("pressed",pops,"popups at",w+"x"+h);ok("no page errors at "+w,errs.length===0,errs.slice(0,4));await p.close()}
 // ---- Odd play ----
 {const p=await b.newPage({viewport:{width:375,height:667}}),errs=[];p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+dir+"/studio_more.html");await p.click('[data-a="born"]');await p.waitForTimeout(300);const ev=x=>p.evaluate(x=>T.ev(x),x);
 await ev(SETUP);
 await ev(`ch=n=>Math.random()<n;window.tick=(pickI)=>{C().age++;C().yr=newYear();ui.modal=null;pcoYear();let n=0;while(S.pending&&n++<30){const q=S.pending;S.pending=(S.pq||[]).shift()||null;const c=(q.choices||[]).filter(x=>x.ok!==false);if(q.kind==="pcop"&&c.length&&!stalePrompt(q)){const I=c[Math.min(c.length-1,pickI||0)].i;try{pcoResolve(q,I)}catch(e){const E=PCO.ev.find(k=>k.id===q.ctx.ev);throw new Error(JSON.stringify([q.ctx,I,E&&E.c[I],ch(1),ch(.5),E&&E.c[I]&&pcoEvOdds(C().pco,E,E.c[I])])+e.stack)}}S.verdict=null}};
 window.sane=()=>{const p=C().pco;if(!p)return true;const ids=new Set([...p.projects.map(j=>j.id),...pcoLive(p).map(s=>"s"+s.id)]);return Number.isFinite(p.cash)&&Number.isFinite(C().money)&&(p.sets||[]).every(s=>!s.job||ids.has(s.job))&&(p.staff||[]).every(w=>!w.job||ids.has(w.job))&&p.library.every(f=>Number.isFinite(pcoNet(f)))};0`);
 const shoot=`(()=>{const q=C().pco;for(const j of q.projects.filter(j=>j.stage==="dev")){if(!j.dir||j.cast.some(m=>!m.a)){const w=pcoNewMan(q,80,90);w.pay=1e6;w.loyal=90;q.staff.push(w);PCO_OPS.handDo(q,j.id,w.id,{pb:1,pf1:j.need})}if(j.set&&pcoSet(q,j.set))pcoSet(q,j.set).left=0;const r=pcoAction("green|"+j.id+"|1",{});S.verdict=null}return q.projects.filter(j=>j.stage==="shoot").length})()`;
 await ev(`setup();ch=n=>Math.random()<n;0`);let n=await ev(`(()=>{const q=C().pco;for(const g of["Horror","Western","Romance"])pcoAdd(q,{title:"Extra "+g,line:"x",genre:g,size:0,need:pcoBudgetOf(0),script:60});return 0})()`);n=await ev(shoot);ok("several films shoot at once",n>=4,n);
 const snap=await ev(`JSON.stringify(S)`),back=()=>ev(`S=JSON.parse(${JSON.stringify(snap)});0`);
 await ev(`C().pco.cash=-5e8;tick(0);0`);ok("going broke mid-shoot is survivable or closes cleanly",await ev(`sane()`));
 for(const i of[1,2]){await back();await ev(`C().pco.cash=-5e8;tick(${i});0`);ok("broke, answer "+i,await ev(`sane()`))}
 await back();await ev(`C().prison={years:5,left:5,name:"X"};tick(0);0`);ok("prison stops the shoots and frees sets and producers",await ev(`sane()&&C().pco.projects.every(j=>j.stage!=="shoot")`));
 await ev(`C().prison=null;tick(0);tick(0);0`);ok("and the company carries on after",await ev(`sane()`));
 await back();await ev(`C().retired=true;tick(0);tick(0);0`);ok("retired owner",await ev(`sane()`));
 await back();await ev(`(()=>{const q=C().pco;for(const w of q.staff.slice())pcoDropMan(q,w)})();tick(0);tick(0);tick(0);0`);ok("every producer gone mid-project",await ev(`sane()&&C().pco.library.length>0`));
 await back();await ev(`for(const w of C().pco.staff)w.age=1000;tick(0);0`);ok("producers dying mid-project",await ev(`sane()&&C().pco.staff.length===0`));
 await back();const cl=await ev(`(()=>{const r=pcoAction("closeDo",{});return[r.ok,!!C().pco]})()`);ok("can't close with films shooting",cl[0]===false&&cl[1]===true,cl);
 await back();await ev(`pcoClose();tick(0);0`);ok("forced close mid-project",await ev(`!C().pco&&Number.isFinite(C().money)`));
 await back();await ev(`const s=JSON.stringify(S);S=JSON.parse(s);for(let i=0;i<8;i++)tick(i%3);0`);ok("save, reload and eight more years",await ev(`sane()`));
 // A save from before producers and sets existed.
 await back();await ev(`(()=>{const q=C().pco;delete q.staff;delete q.sets;delete q.team;delete q.talent;delete q.reports;for(const j of q.projects){delete j.opt;delete j.w;delete j.set;delete j.st;delete j.tags}for(const f of q.library){delete f.m;delete f.tags;delete f.lib;delete f.abroad}})();for(let i=0;i<4;i++)tick(0);ui.stack=[{id:"work"},{id:"production"}];renderMain();0`);ok("a company without the new fields still runs",await ev(`sane()`));
 // Television while things go wrong.
 await back();const film=`(()=>{const q=C().pco,h=pcoShows(q).find(s=>s.title==="Cold Water"),n=pcoShows(q).find(s=>s.title==="Night Ferry");const W=q.staff.find(w=>!w.job);if(W)n.w=W.id;pcoTvFilm(q,h);pcoTvFilm(q,n);return pcoShows(q).filter(s=>s.stage==="film").length})()`;
 ok("two shows film beside the films",await ev(film)===2);const tvsnap=await ev(`JSON.stringify(S)`),tvback=()=>ev(`S=JSON.parse(${JSON.stringify(tvsnap)});0`),clean=`sane()&&pcoShows(C().pco).every(s=>s.stage!=="film")`;
 await ev(`C().prison={years:5,left:5,name:"X"};tick(0);0`);ok("prison shuts the shows down",await ev(clean));
 await tvback();await ev(`C().pco.cash=-5e8;tick(0);tick(0);0`);ok("broke while a show films",await ev(`sane()`));
 await tvback();await ev(`(()=>{const q=C().pco;for(const w of q.staff.slice())pcoDropMan(q,w)})();tick(0);tick(0);tick(0);0`);ok("showrunner gone mid-season",await ev(`sane()`));
 await tvback();const c2=await ev(`(()=>{const r=pcoAction("closeDo",{});return[r.ok,!!C().pco]})()`);ok("can't close with shows filming",c2[0]===false&&c2[1]===true,c2);
 await tvback();await ev(`pcoClose();tick(0);0`);ok("forced close mid-season",await ev(`!C().pco&&Number.isFinite(C().money)`));
 await tvback();await ev(`const s2=JSON.stringify(S);S=JSON.parse(s2);for(let i=0;i<10;i++)tick(i%3);0`);ok("save, reload and ten more years of television",await ev(`sane()&&pcoShows(C().pco).every(s=>s.seasons.every(x=>Number.isFinite(pcoSeasonNet(x))&&Number.isFinite(x.viewers)))`));
 await tvback();await ev(`delete C().pco.shows;delete C().pco.ideas;for(const w of C().pco.staff)if(String(w.job).startsWith("s"))w.job=null;for(const x of C().pco.sets)if(String(x.job).startsWith("s"))x.job=null;tick(0);ui.stack=[{id:"work"},{id:"production"},{id:"pcotv"}];renderMain();0`);ok("a save from before television",await ev(`sane()`));
 ok("no page errors in odd play",errs.length===0,errs.slice(0,4));await p.close()}
console.log(f?f+" FAILED":"ALL PASS");await b.close()})().catch(e=>{console.log("FAIL crashed",e.message.slice(0,1500));process.exit(1)});
