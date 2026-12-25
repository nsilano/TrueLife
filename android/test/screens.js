// Opens every menu, and taps every kind of button in it, at the sizes Android phones really have.
// Fails when a popup is taller or wider than the screen, a menu spills sideways, or the game throws an error.
// Run: node android/test/screens.js [seed]
const {chromium}=require("playwright"),{execFileSync}=require("child_process"),fs=require("fs"),os=require("os"),path=require("path");
// Screen left for the game after the status and navigation bars: small and old, usual, tall, small tablet, short split screen.
const SIZES=[[320,520],[360,592],[412,843],[600,912],[412,480]];
const LIVES={
 child:{age:9},teen:{age:16},grown:{age:27,money:4e5},
 rich:{age:45,money:9e8,fame:90,houses:2},prisoner:{age:33,money:5e4,prison:1},old:{age:82,money:2e6},bigText:{age:27,money:4e5,big:true}};
(async()=>{
 const seed=+process.argv[2]||7,dir=fs.mkdtempSync(path.join(os.tmpdir(),"truelife-screens-"));
 execFileSync("python3",[path.join(__dirname,"../tools/build_page.py"),dir]);
 const file=path.join(dir,"game/index.html");let h=fs.readFileSync(file,"utf8");const end=h.lastIndexOf("}\n</script>\n<script>");if(end<0)throw Error("could not find the end of the game script");
 h=h.slice(0,end)+";window.__T={C,S:()=>S,set:s=>{S=s},ui,renderMain,H,SCREENS,ageUp,choose,devJump,devFame};"+h.slice(end);
 fs.writeFileSync(file,h);
 const b=await chromium.launch(),problems=new Map();let seen=0;
 const visit=async([w,hh],[life,want])=>{
  const cx=await b.newContext({viewport:{width:w,height:hh},reducedMotion:"reduce"}),p=await cx.newPage();
  await p.addInitScript(s=>{let x=s;Math.random=()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296}},seed);
  await p.goto("file://"+file);
  const r=await p.evaluate(async({want,life})=>{
   const T=__T,$=id=>document.getElementById(id),bad=[],tick=()=>new Promise(r=>setTimeout(r,0));let count=0,where="start";
   window.onerror=m=>{bad.push([where,"error: "+m])};const ce=console.error;console.error=(...a)=>{ce(...a)};
   T.H.quicklife();if(want.big)T.H.set_big();T.devJump(want.age,true);
   const c=T.C();if(want.money)c.money=want.money;if(want.fame)T.devFame(want.fame);if(want.prison)c.prison={left:6,years:8,crime:"Burglary",sec:"medium",respect:40};
   const clear=()=>{T.S().pending=null;T.S().hits=0;for(const k of["modal","buy","pro","exam","upg","casino","loan","race","riot","cf","trip","fin","rel","emi","ls","adopt","confirm","out","menu","why"])T.ui[k]=null;T.ui.mq=[];T.ui.setup=false};
   clear();try{T.renderMain()}catch(e){bad.push(["setup",e.message]);return{bad,count}}
   const look=()=>{count++;const app=$("app").clientWidth,H=innerHeight;
    if(!$("modal").hidden){const m=$("mdl"),z=+getComputedStyle(m).zoom||1,ht=m.getBoundingClientRect().height,wd=m.getBoundingClientRect().width;
     if(ht>H+1)bad.push([where,`popup ${Math.round(ht)} tall on a ${H} screen: ${($("mdt")||{}).textContent}`]);if(wd>app+1)bad.push([where,`popup ${Math.round(wd)} wide on ${app}`]);
     if(z<.6)bad.push([where,`popup shrunk to ${z}: ${($("mdt")||{}).textContent}`]);
     for(const x of m.querySelectorAll("button"))if(x.scrollWidth>x.clientWidth+2)bad.push([where,"button text cut off: "+x.textContent.trim().slice(0,40)])}
    else if(!$("page").hidden){const B=$("pgbody");if(B.scrollWidth>B.clientWidth+1){const e=[...B.querySelectorAll("*")].find(x=>x.getBoundingClientRect().right>app+1);bad.push([where,`menu ${B.scrollWidth} wide on ${B.clientWidth}: ${e?e.className+" "+e.textContent.slice(0,40):""}`])}}
    else if(!$("cover").hidden){if($("cover").scrollWidth>app+1)bad.push([where,"cover spills sideways"])}
    else if($("log").clientHeight<60)bad.push([where,"timeline only "+$("log").clientHeight+" tall"])};
   const base=JSON.stringify(T.S());where="main";look();
   for(const id of Object.keys(T.SCREENS)){
    if(T.SCREENS[id].length)continue; // needs a target; reached by tapping below
    const open=stack=>{T.set(JSON.parse(base));clear();T.ui.stack=stack.map(x=>({...x}));T.renderMain()};
    const walk=async(stack,deep)=>{
     where=life+" › "+stack.map(x=>x.id+(x.arg?":"+x.arg:"")).join(" › ");try{open(stack)}catch(e){return}//not a menu this life can open
     if($("page").hidden)return;await tick();look();
     const kinds={},rows=[...$("pgbody").querySelectorAll("[data-a]:not(:disabled)")].map(x=>[x.dataset.a,x.dataset.x]).filter(([a])=>(kinds[a]=(kinds[a]||0)+1)<=(a==="go"?40:6));
     for(const[a,x]of rows){if(["newlife","quicklife","undo","back"].includes(a))continue;
      open(stack);const here=where,n=T.ui.stack.length;where=here+" › tap "+a+(x?" "+x:"");
      try{T.H[a]?T.H[a](x):bad.push([where,"button with no handler"])}catch(e){bad.push([where,"error: "+e.message]);where=here;continue}
      await tick();look();const top=T.ui.stack[T.ui.stack.length-1];
      if(deep&&T.ui.stack.length>n&&!done.has(top.id)){done.add(top.id);const s=T.ui.stack.map(y=>({id:y.id,arg:y.arg}));await walk(s,true)}
      where=here}};
    const done=new Set(Object.keys(T.SCREENS).filter(k=>!T.SCREENS[k].length));await walk([{id}],true)}
   return{bad,count}},{want,life}).catch(e=>({bad:[[life,"test stopped: "+e.message.slice(0,300)]],count:0}));
  seen+=r.count;for(const[at,what]of r.bad){const k=what.replace(/\d+/g,"#");const e=problems.get(k)||{what,at,n:0,on:new Set()};e.n++;e.on.add(w+"x"+hh);problems.set(k,e)}
  await cx.close()};
 const jobs=SIZES.flatMap(s=>Object.entries(LIVES).map(l=>[s,l]));await Promise.all([1,2,3,4].map(async()=>{while(jobs.length)await visit(...jobs.shift())}));
 await b.close();fs.rmSync(dir,{recursive:true});
 for(const e of[...problems.values()].sort((a,b)=>b.n-a.n))console.log(`FAIL ${e.what}  [${e.at}] ×${e.n} on ${[...e.on].join(", ")}`);
 console.log(`${seen} screens and popups looked at, ${problems.size} kinds of problem`);process.exit(problems.size||seen<500?1:0)})();
