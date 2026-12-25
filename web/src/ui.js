// ---------- Save ----------
const SAVE_KEY="truelife.save.v2",OLD_KEY="truelife.save.v1";
const UNDO_KEY="truelife.undo.v3",UNDO_MAX=20,BACK_YEARS=[1,3,5,10,15,20];
// One whole-game snapshot per age-up, oldest first, for the last UNDO_MAX years: {a:age, r:the state without its log, y:[each log year]}, all JSON text.
// The log is most of a save and past years never change, so on disk each log year is written once and shared: {y:[years],st:[[age,state,[year numbers]]]}.
// ui.undo is true while there is a year to go back to. Older saves hold a plain list of whole states.
function undoPack(s){const{log,...r}=s;return{a:s.c.age,r:JSON.stringify(r),y:log.map(y=>JSON.stringify(y))}}
function undoUnpack(e){const s=JSON.parse(e.r);s.log=e.y.map(y=>JSON.parse(y));return s}
function undoWrite(st){const y=[],at=new Map();return JSON.stringify({y,st:st.map(e=>[e.a,e.r,e.y.map(t=>{if(!at.has(t)){at.set(t,y.length);y.push(t)}return at.get(t)})])})}
function undoRead(t){const d=JSON.parse(t||"[]");return Array.isArray(d)?d.map(x=>undoPack(JSON.parse(x))):d.st.map(([a,r,k])=>({a,r,y:k.map(i=>d.y[i])}))}
function undoSave(){const st=ui.undoStack||[];ui.undo=st.length>0;
 try{if(!st.length){localStorage.removeItem(UNDO_KEY);return}
  while(st.length){try{localStorage.setItem(UNDO_KEY,undoWrite(st));return}catch(e){if(isFull(e)&&dropYears())continue;if(st.length<=1)return;st.shift()}}}catch(e){}}
function undoLoad(){try{ui.undoStack=undoRead(localStorage.getItem(UNDO_KEY))}catch(e){ui.undoStack=[]}ui.undo=ui.undoStack.length>0}
function undoClear(){ui.undoStack=[];undoSave()}
function undoPush(){const st=ui.undoStack||(ui.undoStack=[]);st.push(undoPack(S));while(st.length>UNDO_MAX)st.shift();undoSave()}
/** The choices of the turn-back-the-clock prompt: [years ago, age then], only for years this life still has. */
function backChoices(){const now=C().age,st=ui.undoStack||[];return BACK_YEARS.filter(n=>st.some(e=>e.a===now-n)).map(n=>[n,now-n])}
// A saved life's past years wait under their own key until it is played again.
const isFull=e=>/quota/i.test(e&&e.name||""),yearsKey=id=>"truelife.years."+id;
function yearsKeep(id,st){for(st=[...st];st.length;st.shift())try{localStorage.setItem(yearsKey(id),undoWrite(st));return}catch(e){if(!isFull(e))return}}
function yearsDrop(id){try{localStorage.removeItem(yearsKey(id))}catch(e){}}
function yearsTake(id){try{ui.undoStack=undoRead(localStorage.getItem(yearsKey(id)))}catch(e){ui.undoStack=[]}yearsDrop(id);undoSave()}
/** Makes room when storage is full: the saved life left longest ago gives up its past years. False when there are none. */
function dropYears(){const L=[...LIVES].reverse().find(x=>localStorage.getItem(yearsKey(x.id))!=null);if(!L)return false;yearsDrop(L.id);return true}
/** Saves the life being played. If the phone's space for the game is full, past years make room first. False if it could not be saved. */
function save(){const d=JSON.stringify(S);for(;;)try{localStorage.setItem(SAVE_KEY,d);return true}catch(e){if(!isFull(e))return false;if(dropYears())continue;if(!(ui.undoStack||[]).length)return false;ui.undoStack.shift();undoSave()}}
function load(){try{const s=JSON.parse(localStorage.getItem(SAVE_KEY));if(s&&s.c&&s.v===2){S=s;normalize(s);S.c.why=S.c.why||factors();return s}}catch(e){}
 try{const s=JSON.parse(localStorage.getItem(OLD_KEY));if(s&&s.c)return migrate(s)}catch(e){}return null}

// ---------- Settings, saved lives and past lives (each kept apart from the life being played) ----------
// Swift twin: GameLibrary in TrueLife/Core/Library.swift.
const SET_KEY="truelife.settings.v1",LIVES_KEY="truelife.lives.v1",PAST_KEY="truelife.past.v1",LIVES_MAX=20,PAST_MAX=100;
const readKey=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},writeKey=(k,v)=>{for(;;)try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){if(!isFull(e)||!dropYears())return false}};
const SET={big:false,buzz:true,anim:true,undo:true,...readKey(SET_KEY,{})};
let LIVES=readKey(LIVES_KEY,[]),PAST=readKey(PAST_KEY,[]);
const applySettings=()=>{$("app").classList.toggle("bigtext",SET.big);$("app").classList.toggle("still",!SET.anim)};
/** Names the life being played for as long as it lasts: through saves, switches and undo. A child you continue as is a new life. */
const lifeId=()=>S.lid||(S.lid=Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36));
function lifeInfo(){const c=C();return{id:lifeId(),first:c.first,last:c.last,g:c.g,country:c.country,age:c.age,occ:occupation(),money:c.money}}
function pastInfo(){const c=C();return{...lifeInfo(),occ:graveCareer(),born:c.born||c.city,cause:c.cause||"",net:netWorth(),gen:S.gen||1,sum:lifeSummary(),acc:lifeAccomplishments()}}
/** Past lives, newest first. A life that just ended counts as soon as you open the list, and can still be undone until you leave it. */
const pastLives=()=>ui.blank||C().alive?PAST:[{...pastInfo(),id:"now"},...PAST];
/** Keeps the current life before another one takes its place: a living one goes to Saved Lives, a finished one to Past Lives. Returns a message if there is no room. */
function keepLife(swap){if(ui.blank)return"";
 if(!C().alive){PAST=[pastInfo(),...PAST].slice(0,PAST_MAX);writeKey(PAST_KEY,PAST);return""}
 if(LIVES.length-(swap?1:0)>=LIVES_MAX)return`You already have ${LIVES_MAX} saved lives. Delete one from Saved Lives first.`;
 const L=[{...lifeInfo(),s:clone(S)},...LIVES];
 const st=ui.undoStack||[];undoClear();if(!writeKey(LIVES_KEY,L)){ui.undoStack=st;undoSave();return"There is no room left to save this life. Delete a saved life first."}
 LIVES=L;yearsKeep(L[0].id,st);return""}
/** Another life is on screen now: drop every prompt and page of the last one. */
function freshUi(){undoClear();setStatDelta([]);NOTICES.length=0;
 Object.assign(ui,{back:null,blank:false,setup:false,form:null,heirPick:false,graveFor:null,modal:null,mq:[],out:null,why:null,buy:null,exam:null,trip:null,rel:null,emi:null,loan:null,race:null,casino:null,pro:null,upg:null,confirm:null,stack:[],lastLogLen:-1})}
function playLife(id){const L=LIVES.find(x=>x.id===id);if(!L)return"";const old=S,had=LIVES,e=keepLife(true);if(e)return e;
 S=clone(L.s);S.lid=id;normalize(S);S.c.why=factors();
 if(!save()){S=old;LIVES=had;writeKey(LIVES_KEY,had);yearsTake(lifeId());return"There is no room left to switch lives. Delete a saved life first."}
 LIVES=LIVES.filter(x=>x.id!==id);writeKey(LIVES_KEY,LIVES);freshUi();yearsTake(id);return""}
const noRoom=m=>{ui.modal={kicker:"My Lives",title:"No room",body:m,tone:"no"};renderMain()};

// ---------- Icons & small components ----------
const $=id=>document.getElementById(id);
const ICONS={
 camera:'<rect x="2" y="6" width="20" height="15" rx="3"/><path d="M7 6l2-3h6l2 3"/><circle cx="12" cy="13.5" r="4"/>',
 tvScreen:'<rect x="2" y="6" width="20" height="15" rx="3"/><path d="M8 2l4 4 4-4M18 11v1m0 3v1"/><rect x="5" y="9" width="9" height="9" rx="1"/>',
 run:'<circle cx="14" cy="4.5" r="2"/><path d="M8 21l3-6 3 2v5M6 12l3-4 4 1 2 4 3 1M11 15l-1-4"/>',
 party:'<path d="M4 20l5-14 9 9z"/><path d="M14 4l1 2M19 9l2-1M17 5l2-2"/>',
 book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
 cross:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M12 10v7M8.5 13.5h7"/>',
 mask:'<path d="M4 6c5 2 11 2 16 0v6a8 8 0 0 1-16 0z"/><path d="M8 11h2M14 11h2M9 15c2 1.3 4 1.3 6 0"/>',
 doc:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7"/>',
 sun:'<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 7v2M5.6 10.6l1.4 1.4M18.4 10.6 17 12"/>',
 pencil:'<path d="M4 20l4-1 11-11-3-3L5 16z"/>',
 exit:'<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9"/>',
 x:'<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
 bolt:'<path d="M13 2 5 13h6l-1 9 8-11h-6z"/>',
 up:'<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
 cup:'<path d="M4 8h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a2 2 0 0 1 0 4h-2M7 3v2M11 3v2"/>',
 gift:'<rect x="3" y="8" width="18" height="5"/><path d="M5 13v8h14v-8M12 8v13M12 8c-2-4-6-4-6-1s6 1 6 1 6 2 6-1-4-3-6 1"/>',
 coin:'<circle cx="12" cy="12" r="9"/><path d="M15 9c-1-1-5-1.5-5 1s5 1.5 5 4-4 2-5 1M12 6v2M12 16v2"/>',
 ring:'<circle cx="12" cy="15" r="6"/><path d="M9 4h6l-3 5z"/>',
 baby:'<circle cx="12" cy="9" r="5"/><path d="M10 9h.01M14 9h.01M10.5 11.5c1 .7 2 .7 3 0M7 20c1-3 3-4 5-4s4 1 5 4"/>',
 heartx:'<path d="M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/><path d="M13 6l-2 5 3 1-2 5"/>',
 heart:'<path d="M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>',
 leaf:'<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19l7-7"/>',
 moon:'<path d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z"/>',
 chat:'<path d="M4 5h16v11H9l-5 4z"/>',
 star:'<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/>',
 music:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
 film:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4"/>',
 bag:'<path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
 plane:'<path d="M2 14l8-2 5-8h2l-2 8 5 1 2-2h1l-1 4 1 4h-1l-2-2-5 1 2 8h-2l-5-8-8-2z"/>',
 paw:'<circle cx="7" cy="10" r="1.8"/><circle cx="11" cy="6.5" r="1.8"/><circle cx="15.5" cy="7.5" r="1.8"/><circle cx="18" cy="12" r="1.8"/><path d="M8 18c0-3 2-5 4.5-5s4.5 2 4 4.5-3 2.5-4.5 2-3.5 1-4-1.5z"/>',
 dice:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01M12 12h.01"/>',
 car:'<path d="M3 16v-4l2-5h14l2 5v4zM3 16v3h3v-3M18 16v3h3v-3"/><circle cx="7.5" cy="13" r="1"/><circle cx="16.5" cy="13" r="1"/>',
 home:'<path d="M3 11l9-7 9 7v9H3z"/><path d="M10 20v-6h4v6"/>',
 mask2:'<path d="M3 9c3-2 15-2 18 0-1 5-4 7-6 7-1.5 0-2-1-3-1s-1.5 1-3 1c-2 0-5-2-6-7z"/><path d="M7 11h3M14 11h3"/>',
 lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 spark:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>',
 school:'<path d="M3 10l9-5 9 5M5 10v8h14v-8M9 18v-5h6v5"/>',
 columns:'<path d="M3 9l9-5 9 5zM6 10v8M10 10v8M14 10v8M18 10v8M3 20h18"/>',
 cap:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 tooth:'<path d="M7 4c-3 0-4 3-3 6s1 6 2 9c.5 1.5 2 1 2.5-1l1-4c.3-1 1.7-1 2 0l1 4c.5 2 2 2.5 2.5 1 1-3 1-6 2-9s0-6-3-6c-2 0-2.5 1-5 1s-3-1-5-1z"/>',
 scale:'<path d="M12 4v16M6 20h12M4 8h16M6 8l-3 7a3 3 0 0 0 6 0zM18 8l-3 7a3 3 0 0 0 6 0z"/>',
 pill:'<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-35 12 12)"/><path d="M9 8l6 8"/>',
 wrench:'<path d="M14 6a4 4 0 0 0 5 5l-9 9a2.5 2.5 0 0 1-3.5-3.5l9-9a4 4 0 0 0-1.5-1.5z"/>',
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
 scissors:'<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5L20 18M8 15.5L20 6"/>',
 wallet:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 14h2"/>',
 id:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.5-2 5.5-2 6 0M14 10h4M14 13h3"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]||ICONS.spark}</svg>`;
const icoHtml=o=>{const k=o.noart?null:menuArt(o);return k&&ART[k]?{cls:" art",html:artImg(k)}:{cls:" none",html:""}};
const barColor=v=>v>=50?"var(--green)":v>=25?"var(--yellow)":"var(--coral)";
const barColorInv=v=>v<=40?"var(--green)":v<=65?"var(--yellow)":"var(--coral)";
const HUE={Health:"#FF5C7A",Mood:"#FFC857",Smarts:"#59C2FF",Charm:"#FF7AB6",Fitness:"#4FE0A0",Energy:"#B48CFF",Karma:"#9AA9FF",Bond:"#FF7AB6",Fame:"#FFC857"};
const fillFor=(l,v,inv)=>HUE[l]&&!inv?`linear-gradient(90deg,${HUE[l]}88,${HUE[l]});box-shadow:0 0 8px ${HUE[l]}66`:(inv?barColorInv:barColor)(v);
const lab=l=>{const m=/^@([a-z_]+)\|(.*)$/.exec(String(l));return m?(ART[m[1]]?`<img class="mi" src="${ART[m[1]]}" alt="">`:"")+esc(m[2]):esc(l)};
const nolab=l=>String(l).replace(/^@[a-z_]+\|/,"");
const statRow=(l,v,o={})=>`<${o.a?`button data-a="${o.a}" data-x="${esc(o.x)}"`:"div"} class="sr${o.a?" tap":""}${nolab(l).length>8?" wide":""}${/^@/.test(String(l))?" mic":""}"><span>${lab(l)}</span><div class="bar"><i style="width:${v}%;background:${fillFor(nolab(l),v,o.inv)}"></i></div><b>${v}</b>${o.d==null?"":`<b class="delta ${o.d>0?"up":"dn"}">${signed(o.d)}</b>`}</${o.a?"button":"div"}>`;
const avatar=(ini,size,color)=>`<div class="av" style="width:${size}px;height:${size}px;font-size:${Math.round(size*.38)}px;background:${color||"var(--coral)"}">${esc(ini)}</div>`;
const relColor={mother:"#6C8CFF",father:"#6C8CFF",sibling:"#4FB5C8",partner:"#FF6FA5",spouse:"#FF6FA5",child:"#FFC857",friend:"#58C98B",cast:"#8B9AF3",pet:"#B48CFF"};
const petAv=(p,size)=>{const k=petArt(p.species,p.breed);return`<div class="av" style="width:${size}px;height:${size}px;background:${relColor.pet}">${ART[k]?`<img src="${ART[k]}" alt="" style="width:${Math.round(size*.72)}px;height:${Math.round(size*.72)}px;object-fit:contain">`:esc(p.first[0])}</div>`};
const il=(l,v,col)=>`<div class="il"><span>${lab(l)}</span><b${col?` style="color:${col}"`:""}>${esc(v)}</b></div>`;
const card=(title,inner,cls="")=>`<div class="card${cls?" "+esc(cls):""}">${title?`<h4>${lab(title)}</h4>`:""}${inner}</div>`;
const energyTag=()=>null;
const chips=(items,a,on)=>`<div class="chips">${items.map(([v,l])=>`<button class="chip${on===v?" on":""}" data-a="${a}" data-x="${esc(v)}">${esc(l)}</button>`).join("")}</div>`;
const ghost=(a,x,t)=>`<button class="ghost" style="align-self:flex-start;padding-left:0" data-a="${a}"${x!=null?` data-x="${esc(x)}"`:""}>${esc(t)}</button>`;
const sec=t=>`<div class="sec">${lab(t)}</div>`;
// Menu row. nav rows open another screen (›); action rows do something right away (•••).
const LOCKED=new Set(["fight","investments","fast","anything"]);
function li(o){if(o.a==="go"&&LOCKED.has(String(o.x||"").split("|")[0]))o={...o,a:"noop",off:true,nav:false,end:"🔒",sub:"Locked · coming soon",warn:false,bar:null};
 const isSwitch=typeof o.checked==="boolean";
 const semantics=isSwitch?` role="switch" aria-checked="${o.checked}" aria-label="${esc(o.title)}"${o.sub?` aria-describedby="${esc(o.a)}-description"`:""}`:"";
 return`<button class="li${isSwitch?" switch-row":""}"${semantics} data-a="${o.a}" data-x="${esc(o.x??"")}"${o.off?" disabled":""}><span class="ic ${o.tint||""}${icoHtml(o).cls}">${icoHtml(o).html}</span><span class="tx"><b>${esc(o.title)}${o.t2?` <span class="t2">${esc(o.t2)}</span>`:""}</b>${o.sub?`<span${isSwitch?` id="${esc(o.a)}-description"`:""} class="${o.warn?"w":""}">${esc(o.sub)}</span>`:""}${o.bar!=null?`<span class="mb"><i style="width:${o.bar}%;background:${barColor(o.bar)}"></i></span>`:""}</span>${o.tag?`<span class="tag${o.tagc?" "+o.tagc:""}">${esc(o.tag)}</span>`:""}${isSwitch?'<span class="switch-track" aria-hidden="true"></span>':`<span class="end${o.nav?"":" dots"}">${esc(o.end??(o.nav?"›":"•••"))}</span>`}</button>`}
const confirmBox=(key,q,yes)=>ui.confirm===key?`<div class="confirm"><b>${esc(q)}</b><div><button data-a="cancel">Cancel</button><button class="d" data-a="yes" data-x="${key}">${esc(yes)}</button></div></div>`:"";
const STAT_LABEL={health:"Health",mood:"Mood",smarts:"Smarts",charm:"Charm",energy:"Energy",fitness:"Fitness",stress:"Stress"};
const statVal=k=>k==="fitness"?C().fit:k==="stress"?C().stress:C().st[k];
const money0=v=>money(Math.round(v));

let ui={stack:[],confirm:null,out:null,menu:null,modal:null,favEdit:false,why:null,setup:false,gender:null,lastLogLen:-1,busy:false,sample:undefined,draft:""};

// ---------- Motion ----------
// Everything eases in and out instead of snapping. Swift twin: `Motion` in Theme.swift; keep the numbers the same (ms here).
// Motion only decorates: a new prompt's buttons work the moment it opens, and a closed one never blocks a tap.
const MOTION={open:440,close:240,swap:200,swapWait:80,row:260,rowGap:45,rowMax:6,bar:750,barFast:300,barHold:350,barWait:220,log:380};
const EASE={out:"cubic-bezier(.2,.8,.25,1)",in:"cubic-bezier(.5,0,.8,.4)",spring:"cubic-bezier(.34,1.45,.5,1)"};
const calmMotion=()=>!SET.anim||matchMedia("(prefers-reduced-motion:reduce)").matches;
const BARS=".bar>i,.li .mb>i,.rbar>i>u";
// Prompts that redraw themselves on every move (tables, races, fights) count as the same prompt while the title stays.
const popSame=m=>/\b(casino|race|riot|fight)\b/.test(m.className);
const popKey=m=>[m.querySelector("h2"),...(popSame(m)?[]:[m.querySelector(".band,.kick"),m.querySelector("#mdb")])].map(e=>e?e.textContent:"").join("|");
const popKind=m=>/\b(yes|no|love)\b/.exec(m.className)?.[1]||"ask";
const barRow=f=>f.closest(".sr,.li,.mbars .mb,.rbar,.tb")||f.parentElement;
/** Every bar in a box with its row and a key that survives a redraw (label plus how many times it came up). */
function barList(root){const n={};return[...root.querySelectorAll(BARS)].map(f=>{const r=barRow(f),l=(r.querySelector(".tx b")||r.querySelector("span"))?.textContent||"";n[l]=(n[l]||0)+1;return{f,r,k:l+"#"+n[l]}})}
/** What every bar in a box shows right now in percent, even halfway through an animation (now), and what to show if a prompt covers it (rest). */
function barSnap(root){const o=new Map();for(const{f,k}of barList(root)){const w=f.parentElement.clientWidth;if(!w)continue;const now=parseFloat(getComputedStyle(f).width)/w*100;o.set(k,{now,rest:f._held?now:parseFloat(f.style.width)||0})}return o}
/** Moves one bar from a to b. The gain or loss is marked first by a green or red strip, then the bar follows. */
function barMove(f,a,b,wait,good){const tr=f.parentElement,up=b>a,pc=v=>({width:Math.max(0,Math.min(100,v))+"%"});
 if(getComputedStyle(tr).position==="static")tr.style.position="relative";f.style.position="relative";
 if(good!=null&&Math.abs(b-a)>=1){const t=document.createElement("s"),at=Math.max(0,Math.min(a,b)-3),len=v=>pc(v-at);t.className="trail "+(good?"up":"dn");t.style.left=at+"%";tr.insertBefore(t,f);
  t.animate([len(a),len(b)],{duration:up?MOTION.barFast:MOTION.bar,delay:up?wait:wait+MOTION.barHold,easing:EASE.out,fill:"both"}).finished.then(()=>up?setTimeout(()=>t.remove(),MOTION.bar):t.remove(),()=>{})}
 f.animate([pc(a),pc(b)],up?{duration:MOTION.bar,delay:wait+(good==null?0:MOTION.barFast*.6),easing:EASE.out,fill:"backwards"}:{duration:MOTION.barFast*1.4,delay:wait,easing:EASE.out,fill:"backwards"})}
/** Counts a number up or down in step with its bar. */
function countTo(el,a,b,wait){const t0=performance.now()+wait,d=MOTION.bar;el.textContent=a;
 const f=t=>{if(!el.isConnected)return;const k=Math.max(0,Math.min(1,(t-t0)/d)),e=1-Math.pow(1-k,3);el.textContent=k<1?Math.round(a+(b-a)*e):b;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
/** After a redraw, moves every bar in root from what it showed before. While a prompt covers them the old values stay up, so the change plays when you can see it. */
function barsAfter(root,was,covered,wait,fresh){if(!was)return;const L=[];
 for(const{f,r,k}of barList(root)){const b=parseFloat(f.style.width)||0,p=was.get(k),a=p?(covered?p.rest:p.now):fresh&&!covered?0:b;if(Math.abs(a-b)>=.6)L.push([f,r,a,b])}
 for(const[f,r,a,b]of L){const num=r.classList.contains("sr")?r.querySelector(":scope>b:not(.delta)"):null,chip=r.querySelector(":scope>.delta"),v=num&&+num.textContent;
  if(covered){f._held=true;f.animate([{width:a+"%"},{width:a+"%"}],{duration:1,fill:"forwards"});if(num)num.textContent=Math.round(a);if(chip)chip.animate([{opacity:0},{opacity:0}],{duration:1,fill:"forwards"});continue}
  barMove(f,a,b,wait,was.size?b>a:null);if(num)countTo(num,Math.round(a),v,wait+(b>a&&was.size?MOTION.barFast*.6:0));
  if(chip)chip.animate([{transform:`translateY(${b>a?12:-12}px) scale(.6)`,opacity:0},{transform:"translateY(0) scale(1.25)",opacity:1,offset:.6},{transform:"none",opacity:1}],{duration:460,delay:wait+120,easing:EASE.out,fill:"backwards"})}}
/** The prompt box arrives: good news springs up, bad news drops in, love beats once, everything else rises. Then its lines and buttons follow one by one. */
function popEnter(m,swap){const w=swap?MOTION.swapWait:0,k=popKind(m),o=(d,easing)=>({duration:d,delay:w,easing,fill:"backwards"});
 if(k==="yes")m.animate([{transform:"translateY(34px) scale(.78)",opacity:0},{opacity:1,offset:.45},{transform:"none",opacity:1}],o(MOTION.open+60,EASE.spring));
 else if(k==="no")m.animate([{transform:"translateY(-46px) scale(.96)",opacity:0,easing:"cubic-bezier(.4,0,.7,1)"},{transform:"translateY(7px)",opacity:1,offset:.55,easing:"ease-out"},{transform:"translateY(-3px)",offset:.78},{transform:"none",opacity:1}],o(MOTION.open+40,"linear"));
 else if(k==="love")m.animate([{transform:"scale(.8)",opacity:0},{transform:"scale(1.04)",opacity:1,offset:.4},{transform:"scale(.99)",offset:.6},{transform:"scale(1.025)",offset:.78},{transform:"none",opacity:1}],o(MOTION.open+160,"ease-in-out"));
 else m.animate([{transform:"translateY(30px) scale(.9)",opacity:0},{opacity:1,offset:.5},{transform:"none",opacity:1}],o(MOTION.open,"cubic-bezier(.25,1.2,.4,1)"));
 if(popSame(m))return;
 const band=m.querySelector(":scope>.band"),pic=m.querySelector(".ttl .evi,:scope>.hero img");
 if(band)band.animate([{clipPath:"inset(0 0 0 100%)"},{clipPath:"inset(0 0 0 0)"}],o(MOTION.open,EASE.out));
 if(pic)pic.animate([{transform:"scale(.3) rotate(-14deg)",opacity:0},{transform:"none",opacity:1}],{...o(MOTION.open,EASE.spring),delay:w+120});
 [...m.children].filter(e=>!e.matches(".band,.ttl,.hero,.kick,h2,.pclose")).flatMap(e=>e.classList.contains("opts")?[...e.children]:[e]).forEach((e,i)=>e.animate([{transform:"translateY(12px)",opacity:0},{transform:"none",opacity:1}],{duration:MOTION.row,delay:w+110+Math.min(i,MOTION.rowMax)*MOTION.rowGap,easing:EASE.out,fill:"backwards"}));
 // Bars inside a prompt run from the old value when the change is known, otherwise they fill up from empty.
 for(const f of m.querySelectorAll(BARS)){const r=barRow(f),d=r.querySelector(":scope>.up,:scope>.dn"),b=parseFloat(f.style.width)||0,n=d?parseInt(d.textContent.replace("\u2212","-")):0;barMove(f,d?b-n:0,b,w+300,d&&n?d.classList.contains("up"):null)}}
/** A picture of something that is closing or being replaced. It fades out in its own layer, so the real one is truly closed: it takes no taps and nothing can read it. */
function ghostOf(el){const g=el.cloneNode(true);for(const e of[g,...g.querySelectorAll("*")]){for(const a of["id","data-a","data-x"])e.removeAttribute(a)}g.hidden=false;g.inert=true;return g}
function ghostOut(g,frames,dur,scroll){$("ghosts").appendChild(g);if(scroll)scroll(g);g.animate(frames,{duration:dur,easing:"ease-in",fill:"forwards"}).finished.then(()=>g.remove(),()=>g.remove())}
function shutModal(){const g=ghostOf($("modal"));ghostOut(g,[{opacity:1},{opacity:0}],MOTION.close);g.querySelector(".mdl").animate([{transform:"none"},{transform:"translateY(18px) scale(.93)"}],{duration:MOTION.close,easing:"ease-in",fill:"forwards"})}
function shutPage(){const top=$("pgbody").scrollTop;ghostOut(ghostOf($("page")),[{transform:"none",opacity:1},{transform:"translateY(34px)",opacity:0}],MOTION.close,g=>g.querySelector(".pgbody").scrollTop=top)}
function shutCover(){const top=$("cover").scrollTop;ghostOut(ghostOf($("cover")),[{opacity:1},{opacity:0}],MOTION.close,g=>g.scrollTop=top)}
const MOVERS=[["page",shutPage],["modal",shutModal],["cover",shutCover]];
function motionBefore(){if(calmMotion())return null;const m=$("mdl"),open=!$("modal").hidden,c=S.c,o={open,shut:MOVERS.map(([k])=>$(k).hidden),stats:barSnap($("stats")),who:ui.barWho,pgKey:ui.pgKey,page:$("page").hidden?null:barSnap($("pgbody")),out:ui.bannerFor,log:$("log").querySelectorAll(".en").length};
 ui.barWho=c?`${c.first}|${c.last}|${S.gen||1}`:null;
 if(open){o.key=popKey(m);o.bars=barSnap(m);o.ghost=ghostOf(m)}return o}
function motionAfter(o){if(!o)return;const m=$("mdl"),open=!$("modal").hidden;let shutting=false;
 MOVERS.forEach(([k,shut],i)=>{if($(k).hidden&&!o.shut[i]){shut();shutting=true}});
 if(open){const key=popKey(m);if(!o.open||key!==o.key){m.getAnimations().forEach(a=>a.cancel());
   if(o.open){const g=document.createElement("div");g.className="popghost";g.appendChild(o.ghost);ghostOut(g,[{transform:"none",opacity:1},{transform:"translateY(-22px) scale(.95)",opacity:0}],MOTION.swap)}
   popEnter(m,o.open)}else barsAfter(m,o.bars,false,0)}
 const pageUp=!$("page").hidden,wait=shutting?MOTION.barWait:60,same=o.who===ui.barWho;
 barsAfter($("stats"),same?o.stats:new Map(),open||pageUp||!$("cover").hidden,wait,true);
 if(pageUp&&o.page&&o.pgKey===ui.pgKey)barsAfter($("pgbody"),o.page,open,wait);
 const bn=$("pgbody").querySelector(":scope>.banner");if(bn&&o.out!==ui.out)bn.animate([{transform:"translateY(-14px)",opacity:0},{transform:"none",opacity:1}],{duration:MOTION.row+60,easing:EASE.out});ui.bannerFor=ui.out;
 const en=[...$("log").querySelectorAll(".en")],add=en.length-o.log;if(same&&add>0&&add<=40)en.slice(-add).forEach((e,i)=>{const h=e.previousElementSibling;for(const x of h&&h.tagName==="H3"?[h,e]:[e])x.animate([{transform:"translateY(14px)",opacity:0},{transform:"none",opacity:1}],{duration:MOTION.log,delay:80+Math.min(i,8)*70,easing:EASE.out,fill:"backwards"})})}

// ---------- Main screen ----------
function headerHtml(clickable){const c=C();
 return`${avatar(initials(c.first,c.last),54)}<div class="hn"><b>${flagOf(c.country)} ${esc(c.first+" "+c.last)}</b><span>${esc(c.country)} · Age ${c.age} · ${esc(occupation())}${c.fugitive?" · Wanted":""}</span></div><div class="bank"><b class="${c.money<0?"neg":""}${Math.abs(c.money)>=1e7?" lg":""}">${money(c.money)}</b><span>${esc(wealthTier())}</span></div>`}
// Hurt feedback: the screen pulses red and the phone buzzes once per hit. Fights say how many punches landed;
// any other health loss outside of aging up (accidents, prison fights, risky activities) counts as one hit, or two for a big one.
function hurtFx(n){n=Math.max(1,Math.min(3,n|0));const o=$("hurt"),a=$("app");if(!o)return;
 for(const el of[o,a]){el.classList.remove("go","shake");void el.offsetWidth;el.style.setProperty("--n",n)}o.classList.add("go");a.classList.add("shake");
 clearTimeout(ui.hurtT);ui.hurtT=setTimeout(()=>{o.classList.remove("go");a.classList.remove("shake")},420*n+50);
 try{if(navigator.vibrate&&SET.buzz){const p=[];for(let i=0;i<n;i++)p.push(70,350);navigator.vibrate(p)}}catch(e){}}
function hurtCheck(){if(S.hits){ui.hits=S.hits;delete S.hits}const c=C(),h=c.st.health,was=ui.hpAt;ui.hpAt={h,age:c.age,id:c};
 const hits=ui.hits;ui.hits=0;if(!c.alive||ui.setup)return;
 if(hits){hurtFx(hits);return}
 if(was&&was.id===ui.hpAt.id&&was.age===c.age&&h<was.h-1)hurtFx(was.h-h>=15?2:1)}
// In prison the Occupation, Assets and Relationships tabs lock and read "Inmate"; Activities becomes the Prison menu.
const JAIL_TABS=["work","assets","people"],TAB_NAMES={work:"Occupation",assets:"Assets",people:"Relationships",activities:"Activities"};
function renderMain(){const mo=motionBefore();drawMain();motionAfter(mo)}
function drawMain(){const c=C();
 if(c.prison&&top()&&["crime","jobs","sector","group","relocate","lifestyle","properties"].includes(top().id))ui.stack=[];
 if(c.prison&&ui.stack.length&&JAIL_TABS.includes(ui.stack[0].id))ui.stack=[];
 document.querySelectorAll("nav .tab").forEach(b=>{const k=b.dataset.x,jail=!!c.prison&&c.alive,locked=jail&&JAIL_TABS.includes(k);b.classList.toggle("jail",locked);b.classList.toggle("cell",jail&&k==="activities");
  b.querySelector(".tl").textContent=locked?"Inmate":jail&&k==="activities"?"Prison":TAB_NAMES[k];b.setAttribute("aria-label",locked?`${TAB_NAMES[k]} (locked while you're in prison)`:b.querySelector(".tl").textContent)});
 $("hdr").innerHTML=headerHtml();
 const L=S.log.length+S.log.reduce((s,y)=>s+y.e.length,0);
 if(L!==ui.lastLogLen){
  $("log").innerHTML=S.log.map(y=>`<div class="yr"><h3>Age ${y.age}</h3>${y.e.map(e=>`<p class="en ${logTone(e[1])}">${esc(e[0])}${e[1]?(e[1].includes("\u0001")?(d=>`<small>${esc(d[0])}</small><details class="emp"><summary>Show all ${esc(d[1].split("\n").length+"")} actions</summary><small>${esc(d[1])}</small></details>`)(e[1].split("\u0001")):`<small>${esc(e[1])}</small>`):""}</p>`).join("")}</div>`).join("");
  ui.lastLogLen=L;requestAnimationFrame(()=>{$("log").scrollTop=$("log").scrollHeight})}
 $("stats").innerHTML=["health","mood","smarts","charm","fitness"].map(k=>statRow(STAT_LABEL[k],statVal(k),{a:"whyopen",x:k,d:ui.statDelta?.[STAT_LABEL[k]]})).join("")+(fame()>0?statRow("Fame",fame(),{d:ui.statDelta?.Fame}):"");
 $("age").disabled=!c.alive||!!S.pending||ui.setup||ui.busy;$("undo").hidden=!SET.undo||!ui.undo||!c.alive||ui.setup;
 $("choice").hidden=true;
 renderPage();renderModal();renderCover();hurtCheck()}

// ---------- Pages (full-screen menus) ----------
const top=()=>ui.stack[ui.stack.length-1];
function push(id,arg){if(LOCKED.has(id))return;ui.stack.push({id,arg});ui.out=null;ui.confirm=null;ui.menu=null;ui.why=null;renderMain();$("pgbody").scrollTop=0}
function pageAnim(pg,t){const key=t.id+"|"+(t.arg==null?"":t.arg),len=ui.stack.length,pk=ui.pgKey,pl=ui.pgLen||0;ui.pgKey=key;ui.pgLen=len;
 if(pk===key&&pl===len)return;
 const kind=!pl?"rise":len>pl?"fwd":len<pl?"back":"fwd";
 pg.classList.remove("a-rise","a-fwd","a-back");void pg.offsetWidth;pg.classList.add("a-"+kind);
 const b=$("pgbody");b.classList.remove("stg");void b.offsetWidth;b.classList.add("stg");
 clearTimeout(ui.pgT);ui.pgT=setTimeout(()=>{pg.classList.remove("a-rise","a-fwd","a-back");b.classList.remove("stg")},900)}
function renderPage(){const pg=$("page");const t=top();if(!t){pg.hidden=true;ui.pgKey=null;ui.pgLen=0;return}pg.hidden=false;pageAnim(pg,t);
 const S2=SCREENS[t.id];if(!S2){ui.stack=[];pg.hidden=true;return}
 const r=S2(t.arg);const root=ui.stack.length===1;
 $("pgh").innerHTML=headerHtml();
 $("pgb").innerHTML=root?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
 $("pgb").setAttribute("aria-label",root?"Close":"Back");
 $("pgtitle").textContent=r.title;$("pgr").innerHTML=r.right||"";
 const banner=ui.out&&!ui.out.modal?`<div class="banner ${ui.out.ok?"":"no"}"><i></i><span>${esc(ui.out.m)}</span></div>`:"";
 const keep=$("pgbody").scrollTop;$("pgbody").innerHTML=banner+r.html;$("pgbody").scrollTop=keep}
function logTone(d){if(!d)return"";const m=/\$/.test(d);const neg=/(^|, )-/.test(d.split(",")[0])&&!m?"":"";
 if(/Got |-\d+ (Health|Mood)/.test(d))return"bad";if(m)return/-\$/.test(d)?"bad":"good";if(/\+\d/.test(d))return"good";return""}
const traitBar=(l,v,col)=>`<div class="tb"><span>${l}</span><div class="bar"><i style="width:${v}%;background:${col}"></i></div></div>`;
function personCard(p){traitsOf(p);const ic=p.g==="male"?"♂":"♀";
 return`<div class="mp">${avatar(initials(p.first,p.last),64,relColor[p.rel])}<div class="mpn"><b>${esc(p.first+" "+p.last)}</b><span>${ic} · Age ${p.age}</span><span>${esc(p.occ||"")}</span>${p.actorFame?`<span>Fame: ${esc(fameWord(p.actorFame))}</span>`:""}</div></div>
 <div class="tbs">${traitBar("Looks",p.looks,"#FF7AB6")}${traitBar("Smarts",p.smarts,"#59C2FF")}${traitBar("Money",p.wealth,"#5EE6A8")}${traitBar("Wild",p.crazy,"#FFC857")}</div>`}
const rbars=L=>{const w=Math.min(150,Math.round(Math.max(...L.map(x=>String(x[0]).length))*7.4+4));return L.map(([l,v,tone,d,inv])=>`<div class="rbar"><span style="width:${w}px">${esc(l)}</span><i><u style="width:${Math.max(0,v)}%;background:${tone==="yes"?"var(--green)":tone==="no"?"var(--coral)":tone==="intensity"?"#59C2FF":barColor(l==="Craziness"?100-v:v)}"></u></i>${d==null?(L.some(x=>x[3]!=null)?`<b class="delta none">+0</b>`:""):`<b class="delta ${d===0?"":(d>0)!==!!inv?"up":"dn"}">${signed(d)}</b>`}</div>`).join("")};
function modalBars(m){let h="";
 if(m.bars&&m.bars.length)h+=`<div class="mbars">${m.bars.map(b=>{const good=b.inv?b.d<0:b.d>0;return`<div class="mb"><span>${esc(b.l)}</span><div class="bar"><i style="width:${b.v}%;background:${good?"linear-gradient(90deg,#2FB36B,#5EE6A8)":"linear-gradient(90deg,#D4503A,#FF8068)"}"></i></div><b class="${good?"up":"dn"}">${signed(b.d)}</b></div>`}).join("")}</div>`;
 if(m.money)h+=`<div class="mmoney ${m.money>0?"up":"dn"}">${signedMoney(m.money)}</div>`;return h}
const splitTone=x=>"background:"+barColor(x);
// Sliders that share one pot of money: pushing one up can never take more than what is left.
const splitRate=(j,m)=>{const p=C().dir?.proj;return p?dirRate(p,j,{[j]:m}):0};
function splitHtml(f){let used=0;return f.items.map(([n,v,w],j)=>{used+=v;return`<label class="rbl spl"><span>${esc(n)}${w?`<small>${esc(w)}</small>`:""}</span><b id="${f.id}m${j}">${money(Math.floor(f.total*v/100))}</b>${f.rate?`<em id="${f.id}q${j}" style="${splitTone(splitRate(j,Math.floor(f.total*v/100)))}">Rating ${splitRate(j,Math.floor(f.total*v/100))}/100</em>`:""}</label><input type="range" id="${f.id}${j}" class="rsl" min="0" max="100" step="1" value="${v}" data-split="${f.id}" data-tot="${f.total}" data-n="${f.items.length}" aria-label="${esc(n)}">`}).join("")+`<label class="rbl spl sum"><span>${esc(f.label)}</span><b id="${f.id}r">${money(f.total-f.items.reduce((n,x)=>n+Math.floor(f.total*x[1]/100),0))}</b></label>`}
function splitMove(t){const id=t.dataset.split,n=+t.dataset.n,tot=+t.dataset.tot,L=[...Array(n)].map((_,j)=>$(id+j)),rest=L.reduce((s,e)=>s+(e===t?0:+e.value),0);if(+t.value>100-rest)t.value=100-rest;let sum=0;L.forEach((e,j)=>{const m=Math.floor(tot*+e.value/100);sum+=m;$(id+"m"+j).textContent=money(m);const q=$(id+"q"+j);if(q){const x=splitRate(j,m);q.textContent="Rating "+x+"/100";q.style.cssText=splitTone(x)}});$(id+"r").textContent=money(tot-sum)}
// Popups never have a website-style X: the close button turns into a "Never mind" option at the bottom.
function renderModal(){renderModal1();$("modal").classList.toggle("deep",!!ui.back);fitPop()}
function renderModal1(){renderModal0();const m=$("mdl"),x=m&&m.querySelector(".pclose");if(!x)return;
 const act=x.getAttribute("data-a");if(act==="finclose"||act==="backclose")return;//Finances and the clock keep their X
 const _a=act,label=act==="caleave"||act==="raceclose"?"Leave":"Never mind";x.remove();
 let o=m.querySelector(".opts");if(!o){o=document.createElement("div");o.className="opts";m.appendChild(o)}
 const b=document.createElement("button");b.className="opt nm";b.setAttribute("data-a",act);b.textContent=label;o.appendChild(b)}
const pendingArt=p=>p.kind==="legacy"?legacyArt(p.k):p.kind==="fan"?(p.type==="mail"?"actor_fan_mail":"actor_private_security"):JUST_ART[p.kind];
const JUST_ART={trial:"gavel",arrest:"police_badge",lawyer:"lawyer",plea:"plea",riot:"riot",nolicense:"pulled_over",carpet:"red_carpet",award:"award_trophy",scandal:"paparazzi",fan:"fame_star"};
function renderModal0(){const m=ui.modal,el=$("modal"),p=!ui.setup&&C().alive!==false?S.pending:null,b=!m&&!p?ui.buy:null,pr=!m&&!p&&!b?ui.pro:null,ex=!m&&!p&&!b&&!pr?ui.exam:null,up=!m&&!p&&!b&&!pr&&!ex?ui.upg:null,ca=!m&&!p&&!b&&!pr&&!ex&&!up?ui.casino:null,ln=!m&&!p&&!b&&!pr&&!ex&&!up&&!ca?ui.loan:null,rc=!m&&!p&&!b&&!pr&&!ex&&!up&&!ca&&!ln?ui.race:null;
 if(ui.back){$("mdl").className="mdl clock";$("mdl").innerHTML=clockHtml();el.hidden=false;return}
 if(ui.riot&&!m&&!p){if(!$("rboard")){$("mdl").className="mdl ev riot";$("mdl").innerHTML=riotHtml(ui.riot)}el.hidden=false;return}
 if(ui.cf&&!m&&!p&&!b&&!pr&&!ex&&!up&&!ca&&!ln&&!rc){const f=ui.cf;$("mdl").className="mdl ev ask buy crimef";
  $("mdl").innerHTML=`<button class="pclose" data-a="cfclose" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="band"><span>Crime</span></div><div class="ttl"><span class="evi${ART[f.art]?" art":""}">${ART[f.art]?artImg(f.art):svg("mask2")}</span><h2 id="mdt">${esc(f.title)}</h2></div><p id="mdb">${esc(f.intro)}</p><div class="pform"><label>${esc(f.label)}</label>${dd("cft",f.T.map((t,i)=>[i,t.label]),0)}${f.extra.map(x=>`<label>${esc(x.label)}</label>${dd("cfx_"+x.key,x.opts.map((o,i)=>[i,o]),0)}`).join("")}</div><div class="opts"><button class="opt" data-a="cfgo">${esc(f.btn)}</button></div>`;el.hidden=false;return}
 if(ui.trip&&!m&&!p&&!b&&!pr&&!ex&&!up&&!ca&&!ln&&!rc){const K=TRIPS[ui.trip.kind],o1=ui.trip.opts?ui.trip.opts.map(k=>[k,destOf(k).name]):Object.entries(K.opts).map(([k,x])=>[k,x.name]),o2=[...Object.entries(K.tiers).map(([k,x])=>[k,x.name]),...(ui.trip.kind==="vacation"?jetTrips().map(([g,i])=>["jet"+i,"Private jet · "+g.name]):[])];$("mdl").className="mdl ev ask buy";
  $("mdl").innerHTML=`<button class="pclose" data-a="tripclose" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="band"><span>Travel</span></div><div class="ttl"><span class="evi">${svg(K.icon)}</span><h2 id="mdt">${esc(K.title)}</h2></div><p id="mdb">Plan a ${esc(K.name.toLowerCase())} today!</p><div class="pform"><label>${esc(K.pick1)}</label>${dd("tp1",o1,o1[0][0])}<label>${esc(K.pick2)}</label>${dd("tp2",o2,o2.length>1?o2[1][0]:o2[0][0])}</div><p class="pnote" id="tpcost"></p><div class="opts"><button class="opt" data-a="tripgo">Book it</button></div>`;el.hidden=false;tripCostLine();return}
 if(ui.fin&&!m&&!p&&!b&&!pr&&!ex&&!up&&!ca&&!ln&&!rc){const F=finSummary(),c=C(),r=(k,v)=>`<div class="fr"><b>${esc(k)}:</b> ${esc(v)}</div>`,sp=F.spouse;$("mdl").className="mdl ev ask buy fin";
  $("mdl").innerHTML=`<button class="pclose" data-a="finclose" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="band"><span>You</span></div><div class="ttl"><span class="evi">${svg("wallet")}</span><h2 id="mdt">Finances</h2></div><div class="frs">${sp?r("Marriage",c.first+" "+c.last+" and "+sp.first+" "+sp.last):""}${r("Bank Balance",money(F.cash))}${r("Investment Portfolio",money(F.invest))}${sp?r("Combined Income",money(F.combined)):""}${r("Your Income",money(F.mine))}${sp?r(sp.g==="male"?"His Income":"Her Income",money(F.hers)):""}${r("Tax Rate",F.tax+"%")}${F.credit?r("Credit Score",F.credit):""}${r("Monthly Outflow",money(F.outflow))}${F.owned.map(x=>r(x[0],x[1])).join("")}${r("Assets",money(F.assets))}${F.debts.map(x=>r(x[0],x[1])).join("")}${r("Liabilities",money(F.liab))}${r("Net Worth",money(F.net))}</div>`;el.hidden=false;return}
 if(ui.rel&&!m&&!p&&!b&&!pr&&!ex&&!up&&!ca&&!ln&&!rc){const cs=(COUNTRIES[C().country]||CITIES).filter(k=>k!==C().city);$("mdl").className="mdl ev ask buy";
  $("mdl").innerHTML=`<button class="pclose" data-a="reloclose" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="band"><span>Moving</span></div><div class="ttl"><span class="evi">${svg("home")}</span><h2 id="mdt">Relocate</h2></div><p id="mdb">You live in ${esc(C().city)}, ${esc(C().country)}. Moving costs about ${money(px(3000))} and friends back home will drift.</p><div class="pform"><label>Pick your city</label>${dd("rlc",cs.map(k=>[k,k]),cs[0])}</div><div class="opts"><button class="opt" data-a="relogo">Move · ${money(px(3000))}</button></div>`;el.hidden=false;return}
 if(ui.emi&&!m&&!p&&!b&&!pr&&!ex&&!up&&!ca&&!ln&&!rc){const cs=Object.keys(COUNTRIES).filter(k=>k!==C().country),dst=ui.emi.country||cs[0],cz=citizens().includes(dst),kinds=cz?["perm"]:visaKinds(dst),kd=kinds.includes(ui.emi.kind)?ui.emi.kind:"perm",rq=emigrateReqs(dst,kd),KL={perm:"Immigrate permanently (citizenship)",work:"Work visa · 3 years",student:"Student visa · 4 years"};$("mdl").className="mdl ev ask buy";
  $("mdl").innerHTML=`<button class="pclose" data-a="emiclose" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="band"><span>Travel</span></div><div class="ttl"><span class="evi">${svg("globe")}</span><h2 id="mdt">Emigrate</h2></div><p id="mdb">Immigration only approves people who meet every requirement below. Even then, approval is not guaranteed.</p><div class="ptab">${rq.map(([l,ok])=>`<div><b>${ok?"✓":"✗"}</b> ${esc(l)}</div>`).join("")}</div><div class="pform"><label>Pick your country</label>${dd("emc",cs.map(k=>[k,flagOf(k)+"  "+k]),dst)}${cz?`<div class="muted" style="font-size:13px;margin-top:6px">You're already a citizen there.</div>`:`<label style="margin-top:10px">How do you want to go?</label>${dd("emk",kinds.map(k=>[k,KL[k]]),kd)}`}</div><div class="opts"><button class="opt" data-a="emigo"${rq.every(r=>r[1])?"":" disabled"}>${cz?"Move there · free":"Apply · "+money(visaFee(dst,kd))}</button></div>`;el.hidden=false;return}
 if(S.rent&&!m&&!p&&!ca&&!ln&&!rc){const D=S.rent,t=D.c,pp=propOf(D.ref),he=candHe(t),sur=`<a class="surp" data-a="rentpick" data-x="surprise" style="display:block;text-align:center;margin:14px 0 4px;color:#2f8fe0;text-decoration:underline;font-weight:700;cursor:pointer">🎲 Surprise me!</a>`;
  const row=(k,v)=>`<div><b>${k}:</b> ${esc(String(v))}</div>`,bar=(l,v)=>`<div class="rbar"><span style="width:116px">${l}</span><i><u style="width:${Math.max(3,v)}%;background:${barColor(v)}"></u></i></div>`;
  const btn=(k,tx)=>`<button class="opt" data-a="rentpick" data-x="${k}">${tx}</button>`;
  $("mdl").className="mdl ev ask buy";
  if(!D.checked)$("mdl").innerHTML=`<div class="band" style="justify-content:space-between;margin-left:60px!important"><b style="color:#fff;font-weight:700;font-size:15px;padding-left:16px">${esc(nameOf(t))}</b><span>Tenant</span></div><div class="ttl"><span class="evi">${svg("people")}</span><h2 id="mdt">Applicant</h2></div><p id="mdb">A new potential tenant named ${esc(nameOf(t))} has applied to live in your ${pp.beds?pp.beds+"br/"+pp.baths+"ba ":""}${esc(propWord(pp))} at ${esc(pp.addr)}.</p><div class="ptab">${row("Name",nameOf(t))}${row("Gender",t.g==="male"?"Male":"Female")}${row("Age",t.age)}${row("Household",t.adults+(t.adults>1?" Adults":" Adult")+(t.kids?", "+t.kids+(t.kids>1?" Children":" Child"):""))}</div>${bar("First Impression",t.imp)}<div class="opts">${btn("approve","Approve "+he+" on the spot")}${btn("check","Do a background check")}${btn("next","Pass and look for another candidate")}${btn("stop","Pass and stop looking")}</div>${sur}`;
  else $("mdl").innerHTML=`<div class="band" style="justify-content:space-between;margin-left:60px!important"><b style="color:#fff;font-weight:700;font-size:15px;padding-left:16px">${esc(nameOf(t))}</b><span>Tenant</span></div><div class="ttl"><span class="evi">${svg("doc")}</span><h2 id="mdt">Background Check</h2></div><p id="mdb">The background check for ${esc(nameOf(t))} has been processed.</p><p style="text-align:center">What will you do?</p><div class="ptab">${row("Name",nameOf(t))}${row("Gender",t.g==="male"?"Male":"Female")}${row("Age",t.age)}${row("Employment",t.job)}${row("Income",money(t.inc))}${row("Net Worth",money(t.nw))}${row("Past Evictions",t.ev)}${row("Criminal Record",t.crim?t.crim+(t.crim>1?" offenses":" offense"):"None")}</div>${bar("Credit Score "+t.cr,Math.round((t.cr-300)/5.5))}<div class="opts">${btn("approve","Approve "+he+" application")}${btn("next","Look for another candidate")}${btn("stop","Pass and stop looking")}</div>${sur}`;
  el.hidden=false;return}
 if(ui.ls&&!m&&!p&&!ca&&!ln&&!rc){const L=ui.ls,pp=propOf(L.ref);if(!pp){ui.ls=null}else{const r=rentRange(pp),dd_=(id,A,v)=>dd(id,A.map(x=>[x[0],x[1]]),v);
  $("mdl").className="mdl ev ask buy";$("mdl").innerHTML=`<button class="pclose" data-a="lsclose" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="band"><span>Property</span></div><div class="ttl"><span class="evi">${svg("home")}</span><h2 id="mdt">Property Listing</h2></div><p id="mdb">Create a property listing for your ${pp.beds?pp.beds+"br/"+pp.baths+"ba ":""}${esc(propWord(pp))} at ${esc(pp.addr)} today!</p><div class="ptab"><div><b>Property Value:</b> ${money(pp.value)}</div><div><b>Monthly Expenses:</b> ${money(propMonthly(pp))}</div><div><b>Market Rent:</b> ${money(r.m)}/mo</div></div><div class="pform"><label>Key Feature:</label>${dd_("lsfeat",LS_FEAT,L.feat)}<label>Location:</label>${dd_("lsloc",LS_LOC,L.loc)}<label>Pet Policy:</label>${dd_("lspet",LS_PET,L.pet)}<label>Deposit:</label>${dd_("lsdep",LS_DEP,L.dep)}
  <label class="rbl" style="display:flex;justify-content:space-between"><span>Rent Per Month</span><b id="lsamt">${money(L.rent)}</b></label><input type="range" id="lsrent" class="rsl" min="${r.lo}" max="${r.hi}" step="${r.s}" value="${Math.max(r.lo,Math.min(r.hi,L.rent))}"><p class="pnote" id="lsnote"></p></div><div class="opts"><button class="opt" data-a="lspost">Post</button></div>`;el.hidden=false;lsNote();return}}
 if(ui.adopt&&!m&&!p&&!ca&&!ln&&!rc&&C().adoptPool){const L=C().adoptPool;if(!$("adsel")||true){$("mdl").className="mdl ev ask buy";
  $("mdl").innerHTML=`<button class="pclose" data-a="adoptclose" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="band"><span>Adoption</span></div><div class="ttl"><span class="evi">${svg("baby")}</span><h2 id="mdt">Choose a Child</h2></div><p id="mdb">The agency introduced you to ${L.length} children. Adoption costs ${money(px(15000))}.</p><div class="pform"><label>Which child?</label>${dd("adsel",L.map((x,i)=>[i,adoptLabel(x)]),ui.adsel&&L[ui.adsel]?ui.adsel:0)}</div><div class="opts"><button class="opt" data-a="adoptgo">Adopt</button></div>`;el.hidden=false;return}}
 if(S.fight&&!m&&!p&&!ca&&!ln&&!rc){const F=S.fight,mv=allMoves().map(x=>[x.key,fightMoveLabel(x)]);if(!mv.some(o=>o[0]===ui.fmv))ui.fmv=mv[0][0];
  $("mdl").className="mdl ev ask buy fight";$("mdl").innerHTML=`<div class="band"><span>Fight!</span></div><div class="ttl"><span class="evi">${svg("bolt")}</span><h2 id="mdt">Throw down</h2></div>
  <p id="mdb">You're in a fight with ${esc(F.foe)}. Pick your move.</p><div class="pform"><label>Your move</label>${dd("fmv",mv,ui.fmv)}</div>
  <div class="opts"><button class="opt" data-a="fightgo">Strike</button></div>`;el.hidden=false;return}
 if(ln){const L=ln,am=loanAmounts();if(!am.includes(L.amt))L.amt=am[am.length-1]||500;const q=loanQuote(L.amt,L.yrs),sc=creditScore();$("mdl").className="mdl ev ask buy";
  $("mdl").innerHTML=`<button class="pclose" data-a="loanclose" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="band"><span>Bank</span></div><div class="ttl"><span class="evi">${svg("wallet")}</span><h2 id="mdt">Apply for a Loan</h2></div><p id="mdb">Credit score ${sc} (${creditWord(sc)}). You can borrow up to ${money(loanAvail())} right now.</p><div class="pform"><label>How much?</label>${dd("lnamt",am.map(x=>[x,money(x)]),L.amt)}<label>Repay over</label>${dd("lnterm",LOAN_TERMS.map(y=>[y,y+(y===1?" year":" years")]),L.yrs)}</div><div class="ptab"><div><b>Interest rate:</b> ${(q.rate*100).toFixed(1)}%</div><div><b>Yearly payment:</b> ${money(q.pay)}</div><div><b>Total repaid:</b> ${money(q.total)}</div></div><div class="opts"><button class="opt" data-a="loando">Take the loan</button></div>`;el.hidden=false;return}
 if(rc){$("mdl").className="mdl ev ask buy race";$("mdl").innerHTML=raceHtml(rc);el.hidden=false;raceAnim();return}
 if(ca){$("mdl").className="mdl ev ask buy casino";$("mdl").innerHTML=casinoHtml(ca);el.hidden=false;rollFaces();shufAnim();return}
 if(up){const q=upgradeQuote(up.ref);$("mdl").className="mdl ev ask buy";
  $("mdl").innerHTML=`<button class="pclose" data-a="upgclose" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="band"><span>Property</span></div><div class="ttl"><span class="evi">${svg("wrench")}</span><h2 id="mdt">Home Improvement</h2></div><p id="mdb">Get a quote for a home improvement project for your ${esc(propWord(q.p))}${q.p.addr?" at "+esc(q.p.addr):""} today!</p><div class="ptab">${propRows(q.p).map(([l,v])=>`<div><b>${esc(l)}:</b> ${esc(v)}</div>`).join("")}</div><div class="pform"><label>Pick your project:</label>${dd("upgsel",q.list.map(a=>[a.id,a.name+" · "+money(a.cost)]),q.list[0].id)}</div><div class="opts"><button class="opt" data-a="upgdo">Start the project</button></div>`;el.hidden=false;return}
 if(ex){const q=ex.qs[ex.i],ic={driver:"car",boat:"vehicle",pilot:"plane",law:"scale"}[ex.lic];$("mdl").className="mdl ev ask buy";
  $("mdl").innerHTML=`<button class="pclose" data-a="exclose" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="band"><span>License</span></div><div class="ttl"><span class="evi">${svg(ic)}</span><h2 id="mdt">${esc(ex.title)}</h2></div><p class="pnote" style="color:#9fb4d0">Question ${ex.i+1} of ${ex.qs.length}</p><p id="mdb">${esc(q.q)}</p><div class="opts">${q.o.map((t,i)=>`<button class="opt" data-a="exans" data-x="${i}">${esc(t)}</button>`).join("")}</div>`;el.hidden=false;return}
 if(pr){const rs=proposalRings(),pp=person(pr.id);$("mdl").className="mdl ev ask buy";
  $("mdl").innerHTML=`<button class="pclose" data-a="closepro" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="band"><span>Proposal</span></div><div class="ttl"><span class="evi">${svg("ring")}</span><h2 id="mdt">Pop the Question</h2></div><p id="mdb">Choose a ring and a place to propose to ${esc(pp?pp.first:"them")}. Where you do it matters.</p><div class="pform"><label>Ring</label>${dd("prg",rs.map(r=>[r.i,r.name+(r.cost?" · "+money(r.cost):"")+(r.fake?" (costume)":"")]),rs[0].i)}${rs[0].onion?`<p class="pnote">You don't own any jewelry. Go to a jeweler and buy a ring first, or... improvise.</p>`:""}<label>Venue</label>${dd("pvn",VENUES.map(v=>[v.id,v.name+(v.cost?" · "+money(v.cost):"")]),VENUES[0].id)}</div><div class="opts"><button class="opt" data-a="doprop">Propose</button></div>`;el.hidden=false;return}
 if(!m&&!p&&!b){el.hidden=true;return}el.hidden=false;
 if(b){const buttons=promptButtons(b);$("mdl").className="mdl ev ask buy"+(b.a==="casting"||b.a==="biz"||b.a==="dir"?" casting":"");
  $("mdl").innerHTML=`${!promptAutoClose(b)?"":`<button class="pclose" data-a="closebuy" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`}${b.who?`<div class="band" style="justify-content:space-between;margin-left:60px!important"><b style="color:#fff;font-weight:700;font-size:15px;padding-left:16px">${esc(b.who.name)}</b><span>${esc(b.who.rel)}</span></div>`:`<div class="band"><span>${esc(b.cat)}</span></div>`}<div class="ttl"><span class="evi${b.art?" art":""}">${b.art&&ART[b.art]?artImg(b.art):svg(b.icon)}</span><h2 id="mdt">${esc(b.title)}</h2></div><p id="mdb">${esc(b.desc)}</p>${(b.rows||[]).length?`<div class="ptab">${(b.rows||[]).map(([l,v])=>`<div><b>${esc(l)}:</b> ${esc(v)}</div>`).join("")}</div>`:""}${b.meters&&b.meters.length?rbars(b.meters):""}${b.form?`<div class="pform">${b.form.map(f=>f.type==="split"?splitHtml(f):f.type==="range"?`<label class="rbl" style="display:flex;justify-content:space-between"><span>${esc(f.label)}</span><b id="pfamt">${money(f.val)}</b></label>${f.log?`<input type="range" id="${f.id}" class="rsl" min="0" max="1000" step="1" data-mn="${f.min}" data-mx="${f.max}" value="${f.max>f.min?Math.round((Math.log(f.val)-Math.log(f.min))/(Math.log(f.max)-Math.log(f.min))*1000):0}">`:`<input type="range" id="${f.id}" class="rsl" min="${f.min}" max="${f.max}" step="${f.step}" value="${f.val}">`}`:`<label>${esc(f.label)}</label>${dd(f.id,f.opts,f.val)}`).join("")}</div>`:""}${b.note?`<p class="pnote">${esc(b.note)}</p>`:""}${b.warn?`<p class="pnote" style="color:#FFC857">${esc(b.warn)}</p>`:""}<div class="opts">${buttons.map(([l,mode])=>`<button class="opt" data-a="${b.a||"buyl"}" data-x="${b.a?mode:b.sid+"|"+b.lid+"|"+mode}"${b.note&&!promptDismissal([l,mode])?" disabled":""}>${esc(l)}</button>`).join("")}</div>`;return}
 if(m&&(m.rows||m.meters)){$("mdl").className="mdl ev "+(m.tone||"");$("mdl").innerHTML=`<div class="band"><span>${esc(m.kicker||"")}</span></div><div class="ttl"><span class="evi${m.art?" art":""}">${m.art&&ART[m.art]?artImg(m.art):svg(m.icon||"spark")}</span><h2 id="mdt">${esc(m.title)}</h2></div><p id="mdb">${esc(m.body).replace(/\n/g,"<br>")}</p>${m.rows?.length?`<div class="frs" style="text-align:center">${m.rows.map(r=>`<div class="fr"><b>${esc(r[0])}:</b> ${esc(r[1])}</div>`).join("")}</div>`:""}${(m.meters&&m.meters.length?rbars(m.meters):"")}${modalBars(m)}<button class="prim" data-a="okmodal">OK</button>`;return}
 if(m){$("mdl").className="mdl "+(m.tone||"");
  $("mdl").innerHTML=`${m.art&&ART[m.art]?`<div class="hero">${artImg(m.art)}</div>`:""}${m.kicker?`<div class="kick">${esc(m.kicker)}</div>`:""}<h2 id="mdt">${esc(m.title)}</h2><p id="mdb">${esc(m.body).replace(/\n/g,"<br>")}</p>${modalBars(m)}<button class="prim" data-a="okmodal">OK</button>`;return}
 if(p.kind==="moveout"&&p.mo){$("mdl").className="mdl ev ask moveout";$("mdl").innerHTML=moveOutHtml(p);return}
 if(p.kind==="award"&&p.step===2){const sl=(i,a,b,c)=>`<label class="rbl" style="display:flex;justify-content:space-between"><span>${a}</span><b>${b}</b></label><input type="range" id="sp${i}" class="rsl" min="0" max="100" value="50" aria-label="${c}">`;
  $("mdl").className="mdl ev yes";$("mdl").innerHTML=`<div class="band"><span>Awards</span></div><div class="ttl"><span class="evi art">${artImg("award_trophy")}</span><h2 id="mdt">Acceptance Speech</h2></div><p id="mdb">${esc(p.text)}</p><div class="pform">${sl(0,"Modest","Grateful","Gratitude")}${sl(1,"Short","Long","Length")}${sl(2,"Humble","Smug","Smugness")}</div><div class="opts"><button class="opt" data-a="speechgo">Give the speech</button></div>`;return}
 const meet=p.kind==="meet",band=meet?(p.type==="love"?"Love Interest":"New Friend"):(p.kind==="trial"?"Court":p.cat||"Life"),
  title=meet?(p.type==="love"?"Someone Caught Your Eye":"Meet Someone New"):(p.kind==="trial"?"Your Day in Court":p.title||"Something Happened");
 $("mdl").className="mdl ev "+(meet?(p.type==="love"?"love":"friend"):(p.tone||"ask"));
 $("mdl").innerHTML=`${p.who?`<div class="band" style="justify-content:space-between;margin-left:60px!important"><b style="color:#fff;font-weight:700;font-size:15px;padding-left:16px">${esc(p.who.name)}</b><span>${esc(p.who.rel)}</span></div>`:`<div class="band"><span>${esc(band)}</span></div>`}<div class="ttl"><span class="evi${pendingArt(p)||meet&&p.type==="love"?" art":""}" data-icon="${esc(p.id||p.kind||"event")}">${pendingArt(p)?artImg(pendingArt(p)):meet&&p.type==="love"?artImg("heart"):svg("spark")}</span><h2 id="mdt">${esc(title)}</h2></div><p id="mdb">${esc(p.text).replace(/\n/g,"<br>")}</p>${p.rows?`<div class="frs" style="text-align:center">${p.rows.map(r=>`<div class="fr"><b>${esc(r[0])}:</b> ${esc(r[1])}</div>`).join("")}</div>`:""}${p.meters?rbars(p.meters):""}${meet?personCard(p.person):""}${p.choices.length>1?'<p class="wd">What will you do?</p>':""}<div class="opts">${p.choices.map(o=>`<button class="opt" data-a="choose" data-x="${o.i}"${o.ok?"":" disabled"}>${esc(o.text)}</button>`).join("")}</div>${p.kind==="event"?`<button class="dice" data-a="surprise">${svg("dice")}<span>Surprise me!</span></button>`:""}`}

// ----- Tenant move-out: a flat option list. Each row says what it does; one Confirm at the bottom. -----
const nob=x=>String(x).replace(/\u200b/g,"\u2060");
function moveOutHtml(p){const sel=p.choices.some(o=>o.i===p.sel)?p.sel:0;
 const row=o=>{const on=o.i===sel;return`<div class="morow${on?" on":""}" data-a="mopick" data-x="${o.i}"><span class="dot"></span><div class="mot"><b>${esc(o.text)}</b>${o.sub?`<small>${nob(esc(o.sub))}</small>`:""}</div></div>`};
 return`${p.who?`<div class="band" style="justify-content:space-between;margin-left:60px!important"><b style="color:#fff;font-weight:700;font-size:15px;padding-left:16px">${esc(p.who.name)}</b><span>${esc(p.who.rel)}</span></div>`:`<div class="band"><span>${esc(p.cat||"Landlord")}</span></div>`}<div class="ttl"><span class="evi">${svg("home")}</span><h2 id="mdt">${esc(p.title||"Tenant Moved Out")}</h2></div><p id="mdb">${esc(p.text).replace(/\n/g,"<br>")}</p>${p.rows?`<div class="frs" style="text-align:center">${p.rows.map(r=>`<div class="fr"><b>${esc(r[0])}:</b> ${esc(r[1])}</div>`).join("")}</div>`:""}<div class="morows">${p.choices.map(row).join("")}</div><div class="opts"><button class="opt" data-a="moconfirm">Confirm</button></div>`}

// ----- Me -----
function whyList(k){const c=C(),w=c.why||factors(),F=w.F[k]||[],T=w.T[k];
 const now=statVal(k),inv=k==="stress";const dir=now<T-2?"rising":now>T+2?"falling":"steady";
 return`<div class="why">${F.map(([l,v],i)=>`<div class="il"><span>${esc(l)}</span><b style="color:${v===0?"var(--mut)":(v>0)!==inv?"var(--green)":"var(--coral)"}">${i===0?v:signed(v)}</b></div>`).join("")}
 <div class="il" style="border-top:1px solid var(--div);padding-top:4px"><span>Heading toward</span><b>${T}</b></div>
 <div class="muted" style="font-size:13px">Now ${now}, ${dir}. Each year your ${STAT_LABEL[k].toLowerCase()} moves partway toward this number, so change the causes to change the stat.</div></div>`}
function pastSchools(){const c=C(),e=c.ed,city=c.born||c.city,out=[];if(c.age<5||e.stage==="none")return out;
 if(c.age>=11)out.push([`${city} Elementary School`,"Ages 5–10"]);
 if(c.age>=14)out.push([`${city} Middle School`,"Ages 11–13"]);
 if(e.stage==="finished"||e.stage==="college"||e.dropped)out.push([`${city} High School`,e.diploma?"Graduated":e.dropped?"Dropped out":"Did not graduate"]);
 else if(e.diploma)out.push([`${city} High School`,"Equivalency diploma"]);
 return out}
function resumeCards(){const c=C(),e=c.ed;let h="";
 const jobs=[];if(c.job)jobs.push([jobTitle(c.job),`${c.job.emp||"—"} · Age ${c.job.since??"?"}–now`]);
 (c.jobHist||[]).slice().reverse().forEach(j=>jobs.push([j.t,`${j.emp||"—"} · Age ${j.from}–${j.to}`]));
 if(c.age>=14||jobs.length)h+=card("Work history",jobs.length?jobs.map(([a,b])=>il(a,b)).join(""):`<div class="muted">No jobs yet.</div>`);
 const ed=[];
 if(inSchool()||inCollege()){const col=inCollege(),P=col?PROGRAMS[e.program||"university"]:null;
  ed.push([col?(e.school||P.name):STAGE[e.stage],col?`Current · ${P.name}${e.major?", "+e.major:""} · ${money(P.tuition)}/yr tuition`:"Current · Free public school"])}
 e.degrees.slice().reverse().forEach(d=>ed.push([degLabel(d),d.school||"Graduated"]));
 pastSchools().reverse().forEach(x=>ed.push(x));
 if(ed.length)h+=card("Education",ed.map(([a,b])=>il(a,b)).join(""));
 const cr=c.crimeLog||[];
 if(cr.length||c.record)h+=card("Criminal history",cr.length?cr.slice().reverse().map(x=>il(cap(x.n),`Age ${x.age}${x.res?" · "+x.res:""}`,"var(--coral)")).join(""):il("Offenses",`${c.record}`,"var(--coral)"))+(c.fugitive?il("Status","Fugitive","var(--coral)"):"");
 return h}
function schoolInfoScreen(){const c=C(),e=c.ed;
 if(!inSchool()&&!inCollege())return{title:"School",html:card(null,`<div class="muted">You're not in school right now.</div>`)};
 const col=inCollege(),P=col?PROGRAMS[e.program||"university"]:null;
 let d=il("School",col?(e.school||P.name):`${c.born||c.city} ${STAGE[e.stage]}`);
 if(col)d+=il("Program",P.name)+(e.major?il("Major",e.major):"")+il("Year",`${e.year+1} of ${e.years||4}`)+il("Tuition",money(P.tuition)+"/yr")+il("You earn",P.degName)+(c.loan>0?il("Student loans",money(c.loan),"var(--coral)"):"");
 else d+=il("Level",STAGE[e.stage])+il("Tuition","Free · public school");
 return{title:"School",html:card(null,d+statRow("Grades",e.grades)+statRow("Popularity",schoolPop()))+""}}
function meScreen(){const c=C(),h=c.habits;
 const statsCard=card("Stats · tap for the why",["health","mood","smarts","charm","fitness","stress"].map(k=>statRow(STAT_LABEL[k],statVal(k),{a:"why",x:k,inv:k==="stress"})+(ui.why===k?whyList(k):"")).join("")+statRow("Karma",c.karma));
 const lic=[c.license&&"Driver's",c.lic.law&&"Law",c.lic.medical&&"Medical",c.lic.pilot&&"Pilot's"].filter(Boolean);
 const life=card("Life",il("Occupation",occupation())+(c.job?il("Employer",c.job.emp||"—")+il("Salary",money(c.job.salary)+"/yr"):"")+(c.retired&&c.pension?il("Pension",money(c.pension)+"/yr"):"")
   +il("Education",eduSummary())+(lic.length?il("Licenses",lic.join(", ")):"")+il("Relationship",partner()?`${relLabel(partner())}: ${partner().first}`:"Single")+il("Home",C().prison?"Prison":homeInfo().name)+il("City",c.city)
   +il("Family background",{poor:"Poor",middle:"Middle class",rich:"Wealthy"}[c.wealth])
   +"");
 const lifestyle=c.age>=12?card("Lifestyle",il("Diet",DIETS[h.diet].name)+il("Exercise",EXERCISE[h.exercise].name)+il("Sleep",SLEEP[h.sleep].name)+il("Smoking",h.smoke?"Smoker":c.smokeYears?"Quit":"Never",h.smoke?"var(--coral)":null)+il("Drinking",DRINK[h.drink].name,h.drink==="heavy"?"var(--coral)":null)+ghost("go","lifestyle","Change lifestyle ›")):"";
 const ad=Object.entries(c.addict).filter(([,v])=>v>=15);
 const addict=ad.length?card("Addictions",ad.map(([k,v])=>statRow({nicotine:"Nicotine",alcohol:"Alcohol",gambling:"Gambling"}[k],v,{inv:true})).join("")):"";
 const sk=Object.entries(c.skills).filter(([,v])=>v>0);
 const skills=sk.length?card("Skills",sk.map(([k,v])=>statRow(HOBBIES[k].name,v)).join("")):"";
 const health=card("Health",c.conds.length?c.conds.map(id=>{const k=CONDS[id];return`<div class="il"><b style="color:${k.h>=5?"var(--coral)":"var(--yellow)"}">${esc(k.name)}</b><span>${k.h?`${MINUS}${k.h*4} health target`:"mood"}</span></div>`}).join("")+`<div class="muted">A doctor can treat some conditions. Lifestyle changes help others.</div>`:`<div class="muted">No health conditions.</div>`);
 return{title:"Me",html:card(null,`<div style="display:flex;gap:14px;align-items:center">${avatar(initials(c.first,c.last),64)}<div><div class="big">${esc(c.first+" "+c.last)}</div><div class="muted">${c.g==="male"?"Male":"Female"} · Age ${c.age}</div><div class="muted">Born in ${esc(c.born||c.city)}</div></div></div>`)
  +statsCard+personalityCard()+life+card("Living in "+c.country,countryFacts().map(([a,b])=>il(a,b)).join(""))+resumeCards()+lifestyle+health+addict+skills
  +`<button class="ghost" data-a="newlife">Start a New Life</button>`}}

// ----- Work -----
function workScreen(){const c=C();let h="";
 if(c.prison){const p=c.prison;return{title:"Prison",html:card("Prison",`<div class="big">Inmate</div>`+il("Crime",p.crime)+il("Sentence",`${p.total} years`)+il("Served",`${p.served} years`)+il("Left",`${p.left} years`)+statRow("Behavior",p.behave)+`<div class="muted">Prison activities are in the Activities tab.</div>`)}}
 if(c.age<5)h+=card(null,`<div class="muted">You're too young for school or work. Enjoy naptime.</div>`);
 if(childActorActive())h+=li({a:"go",x:"actor",nav:true,icon:"film",art:"actor_career",title:"Child Actor",sub:"Parent-managed career · Acting skill",bar:c.actor.skill});
 for(const[k,p]of[["tv",c.actor?.show],["film",c.actor?.film]])if(p)h+=li({a:"go",x:"project|"+k,nav:true,icon:k==="tv"?"tv":"film",art:null,title:p.title,sub:p.part+" · Performance",bar:p.perf});
 if(!childActorActive()&&c.actor&&(c.actor.show||c.actor.film||(!c.job&&!c.retired&&c.actor.credits.some(x=>x.age>=c.age-2))))h+=li({a:"go",x:"actor",nav:true,icon:"mask",art:"actor_career",title:"Actor",sub:"Your acting career"});
 if(c.dir&&!c.retired&&(c.dir.proj||!c.job&&c.dir.credits.some(x=>x.age>=c.age-2)))h+=li({a:"go",x:"director",nav:true,icon:"film",art:null,title:c.dir.proj?c.dir.proj.title:"Movie Director",sub:c.dir.proj?(c.dir.proj.stage==="prep"?"Directing · Getting ready":"Directing · Filming"):"Your directing career"});
 if(c.biz)h+=li({a:"go",x:"biz",nav:true,icon:"briefcase",title:(c.biz.run?"Owner of ":"CEO of ")+c.biz.name,sub:"Performance",bar:c.biz.perf});
 if(c.job){const j=c.job;teamOf();
  h+=li({a:"go",x:"job",nav:true,icon:"briefcase",art:JOB_ART[j.id],title:jobTitle(j),sub:`${j.emp||"Your job"} · ${money(j.salary)}/yr`,bar:j.perf})}
 else if(c.retired)h+=card("Retired",`<div>${c.pension?`Your pension pays ${money(c.pension)} a year.`:"You're enjoying retirement."}</div>`);
 if(c.age>=55&&!c.retired&&!c.job)h+=li({a:"retire",icon:"sun",title:"Retire",sub:c.job?"Pension: 40% of your salary":"Stop looking for work"});
 h+=workMenu();
 return{title:"Occupation",html:h}}
function reqList(L){return`<div class="reqs">${L.map(r=>`<div class="rq ${r.ok?"ok":r.soft?"soft":"no"}"><i>${r.ok?"✓":r.soft?"~":"✗"}</i><span>${esc(r.t)}</span></div>`).join("")}</div>`}
function jobRow(j){return li({a:"apply",x:j.id,art:JOB_ART[j.id],icon:j.partTime?"clock":SECTORS[j.sector].icon,title:j.titles[0],t2:`(${EMP_LABEL[j.emp]||"Company"})`,sub:money(j.salary)})}
const bySalary=L=>L.slice().sort((a,b)=>b.salary-a.salary);
function jobsScreen(){const js=listings();
 return{title:"Jobs",html:sec("Open positions")+(js.length?js.map(jobRow).join(""):card(null,`<div class="muted">No openings right now. Check back next year.</div>`))
  +sec("Browse careers")+Object.entries(SECTORS).filter(([k])=>careersIn(k).length).map(([k,v])=>li({a:"go",x:"sector|"+k,nav:true,key:"sec:"+k,icon:v.icon,title:v.name,sub:v.sub})).join("")}}
function sectorScreen(k){return{title:SECTORS[k].name,html:bySalary(careersIn(k)).map(jobRow).join("")}}
function studyActions(){return li({a:"studyHard",icon:"pencil",title:"Study Harder",sub:"Put in some extra effort",tag:energyTag(15)})}
function educationScreen(){const c=C(),e=c.ed;let h="";
 if(inSchool()||inCollege()){const col=inCollege(),P=col?PROGRAMS[e.program||"university"]:null;schoolPeople();
  h+=li({a:"go",x:"schoolinfo",nav:true,icon:col?(P.icon||"columns"):"school",title:col?(e.school||P.name):(e.priv?"Private ":"Public ")+STAGE[e.stage],sub:col?`${P.name}${e.major?" · "+e.major:""} · Year ${e.year+1} of ${e.years||4}`:"Grades",bar:e.grades})
   +sec("Activities")
   +(inSchool()?li({a:"schoolask",x:"change",icon:"school",title:"Change Schools",sub:e.priv?"Switch back to public school":"Ask to go to private school"}):"")
   +(clubOK()?li({a:"go",x:"schoolclubs",nav:true,icon:"cup",title:"Activities",sub:joinedClubs().length?`${joinedClubs().length} joined`:"Join an extracurricular activity"}):"")
   +li({a:"go",x:"classmates",nav:true,key:"edu:class",icon:"people",title:"Class",sub:"Popularity",bar:schoolPop()})
   +(clubOK()&&c.age>=12?li({a:"schoolask",x:"party",icon:"party",title:"House Party",sub:"Throw a house party"}):"")
   +(clubOK()?li({a:"go",x:"cliques",nav:true,icon:"people",title:"Cliques",sub:e.clique?`Hanging with the ${schoolClique(e.clique)[1].toLowerCase()}`:"Join a school clique"}):"")
   +(inSchool()&&c.age<16?li({a:"noop",icon:"x",title:"Drop Out",sub:"Locked · you must be 16",off:true}):(confirmBox("dropout","Drop out of school?","Drop out")||li({a:"ask",x:"dropout",icon:"x",title:"Drop Out",sub:col?"Drop out of university":"Leave school without a diploma",tint:"m"})))
   +li({a:"go",x:"faculty",nav:true,key:"edu:faculty",icon:"cap",title:"Faculty",sub:col?"Dean and professors":"Principal and teachers"})
   +(clubOK()&&c.age>=12?li({a:"schoolask",x:"dance",icon:"music",title:"School Dance",sub:"Attend a school dance"}):"")
   +(inSchool()?li({a:"schoolask",x:"nurse",icon:"cross",title:"Nurse",sub:"Visit the school nurse"}):"")
   +li({a:"skip",icon:"exit",title:"Skip School",sub:"Skip class and do something else",tint:"y"})
   +studyActions()}
 h+=(c.loan>0?card("Student loans",il("Balance",money(c.loan),"var(--coral)")+ghost("go","finances","Manage in Finances ›")):"");
 if(c.age>=18&&!e.diploma&&!inSchool())h+=li({a:"exam",icon:"doc",title:"Equivalency Exam",sub:"Earn a high school diploma · $200",tag:energyTag(15)});
 if(!inSchool()&&!inCollege()){
  if(c.age<17||e.stage!=="finished"&&!e.diploma&&c.age<18)h+=card(null,`<div class="muted">College and other programs open up after high school.</div>`);
  else{h+=sec("Programs")+Object.entries(PROGRAMS).map(([k,P])=>{const stop=progStop(k),miss=progReqs(k).filter(r=>r.hard&&!r.ok);
    return li({a:"go",x:"program|"+k,nav:true,key:"prog:"+k,icon:P.icon,title:P.name,sub:stop||`${P.sub} · ${money(P.tuition)}/yr`,warn:!!stop})}).join("")}}
 return{title:"Education",html:h}}
function programScreen(k){const P=PROGRAMS[k],stop=progStop(k);
 let h=card(null,`<div class="big">${esc(P.name)}</div><div class="muted">${esc(P.sub)}</div>${il("Length",`${P.years} year${P.years>1?"s":""}`)}${il("Tuition",money(P.tuition)+"/yr")}${il("You earn",P.degName)}`);
 if(stop)h+=card(null,`<div style="color:var(--yellow);font-weight:700">${esc(stop)}</div>`);
 else if(P.major)h+=card("Pick a major to apply",`<div class="chips">${MAJORS.map(m=>`<button class="chip" data-a="enroll" data-x="${k}|${esc(m)}">${esc(m)}</button>`).join("")}</div>`);
 else h+=`<button class="prim" data-a="enroll" data-x="${k}|">Apply</button>`;
 return{title:P.name,html:h}}

// ----- Assets -----
function assetsScreen(){const c=C(),hi=homeInfo();let h=sec("Finances")
 +li({a:"finopen",nav:true,icon:"wallet",title:"Finances",sub:`Net worth ${moneyShort(netWorth())}`})
 +(c.age>=18?li({a:"go",x:"investments",nav:true,icon:"chart",title:"Investments",sub:c.invest?`${moneyShort(c.invest)} invested`:"Grow your money"}):"")
 +sec("Real Estate")+li({a:"go",x:"properties",nav:true,icon:"home",title:"Properties",sub:hi.name+(hi.kind==="own"?` · ${moneyShort(c.home.value)}`:hi.kind==="rent"?` · ${moneyShort(hi.rent)}/yr`:"")})
 +vehiclesBlock()
 +sec("Collectibles")+li({a:"go",x:"belongings",nav:true,icon:"bag",title:"Belongings",sub:c.items.length?`${c.items.length} item${c.items.length>1?"s":""}`:"View your possessions"})
 +`<div style="padding:16px"><button class="shopbtn" data-a="go" data-x="shopping">${svg("bag")}<span>Go Shopping…</span></button></div>`;
 return{title:"Assets",html:h}}
function financesScreen(){const c=C(),f=c.finance;
 let h=card(null,il("Cash",money(c.money),c.money<0?"var(--coral)":"var(--green)")+(c.invest?il("Investments",money(c.invest)):"")+(homeInfo().kind==="own"?il("Home equity",money(homeEquity())):"")+(allCars().length?il(allCars().length>1?"Vehicles":"Vehicle",money(allCars().reduce((s,k)=>s+k.value,0))):"")
  +(c.loan?il("Student loans",MINUS+money(c.loan),"var(--coral)"):"")+`<hr>`+il("Net worth",money(netWorth()),netWorth()<0?"var(--coral)":"var(--green)")+il("Wealth",wealthTier()));
 if(f&&(f.inc.length||f.exp.length))h+=card("Last year",f.inc.map(([l,v])=>il(l,"+"+money(v),"var(--green)")).join("")+f.exp.map(([l,v])=>il(l,MINUS+money(v),"var(--coral)")).join("")+(f.ret?il("Investment returns",signedMoney(f.ret)):"")+`<hr>`+il("Net",signedMoney(f.gross-f.spent)));
 if(c.loan>0)h+=card("Pay off student loans",`<div class="chips">${[["1000","$1K"],["5000","$5K"],["all","As much as I can"]].map(([v,l])=>`<button class="chip" data-a="payloan" data-x="${v}">${l}</button>`).join("")}</div>`);
 if(homeInfo().kind==="own"&&c.home.mortgage)h+=card("Mortgage",il("Owed",money(c.home.mortgage))+il("Payment",money(c.home.pay)+"/yr"));
 return{title:"Finances",html:h}}
function investmentsScreen(){const c=C();
 return{title:"Investments",html:card(null,il("Invested",money(c.invest))+`<div class="chips">${[["1000","$1K"],["10000","$10K"],["100000","$100K"],["all","All but $2K"]].map(([v,l])=>`<button class="chip" data-a="invest" data-x="${v}">${l}</button>`).join("")}${c.invest>0?`<button class="chip" data-a="withdraw">Cash out</button>`:""}</div>`)}}
function propertiesScreen(){const c=C(),hi=homeInfo();
 let h=card("Where you live",il("Home",hi.name)+(hi.kind==="rent"?il("Rent",money(hi.rent)+"/yr"):"")+(hi.kind==="own"?il("Value",money(c.home.value))+il("Mortgage",money(c.home.mortgage))+il("Equity",money(homeEquity()),"var(--green)"):"")+il("City",c.city));
 if(c.age<18)return{title:"Properties",html:h+card(null,`<div class="muted">You live with your family until you're 18.</div>`)};
 h+=sec("Rent")+Object.entries(HOMES).filter(([,H])=>H.kind==="rent").map(([k,H])=>li({a:"rent",x:k,icon:"home",title:H.name,sub:`${money(H.rent)}/yr · ${money(Math.round(H.rent/6))} deposit`,off:c.home.type===k,tag:c.home.type===k?"Home":null})).join("");
 h+=sec("Buy")+Object.entries(HOMES).filter(([,H])=>H.kind==="own").map(([k,H])=>card(H.name+(c.home.type===k?" · yours":""),`<div class="muted">About ${money(H.price)} · 20% down ${money(H.price*.2)} · ${money(H.price*.8*.0726)}/yr payments</div><div class="chips"><button class="chip" data-a="buy" data-x="${k}|m">Mortgage</button><button class="chip" data-a="buy" data-x="${k}|c">Pay cash</button></div>`)).join("");
 h+=sec("Other")+(hi.kind==="own"?(confirmBox("sellhome","Sell your home?","Sell")||li({a:"ask",x:"sellhome",icon:"coin",title:"Sell Home",sub:`You'd get ${money(homeEquity())}`})):"")+(hi.kind==="rent"&&canGoHome()?li({a:"movehome",icon:"home",title:"Move Back with Family",sub:"Save on rent"}):"")+li({a:"go",x:"relocate",nav:true,icon:"globe",title:"Move to Another City",sub:"About $3,000"});
 return{title:"Properties",html:h}}
function buycarScreen(){const c=C();
 return{title:"Cars",html:(c.age<driveAge()?card(null,`<div class="muted">You must be ${driveAge()} to drive in ${c.country}.</div>`):!c.license?card(null,`<div class="muted">You need a driver's license first.</div>`)+li({a:"go",x:"licenses",nav:true,icon:"id",title:"Licenses"}):Object.entries(CARS).map(([k,K])=>li({a:"car",x:k,icon:"car",title:K.name,sub:money(K.price)+(c.car?` · trade-in ${money(c.car.value)}`:""),off:c.car&&c.car.id===k})).join(""))}}
function belongingsScreen(){const c=C();
 return{title:"Belongings",html:c.items.length?c.items.map((it,i)=>li({a:"sellitem",x:i,icon:"bag",art:/jewel|ring|watch|chain|necklace|tiara/i.test(it.name)?itemArt("jewel",it.name):/guitar|piano|keyboard|ukulele/i.test(it.name)?itemArt("instr",it.name):null,title:it.name,sub:`Worth about ${money(itemValue(it))} · tap to sell`})).join(""):card(null,`<div class="muted">You don't own anything notable. Try some shopping.</div>`)+li({a:"go",x:"shopping",nav:true,icon:"bag",title:"Go Shopping"})}}
function licensesScreen(){const c=C();
 const rowL=(k,owned,sub,act,label)=>li({a:owned?"noop":act?"do":"noop",x:act||"",art:LIC_ART[k],icon:k==="boat"?"vehicle":k==="pilot"?"plane":k==="law"?"scale":k==="medical"?"cross":"car",title:LICENSES[k].name,sub:owned?"You have this license":sub,tag:owned?"Owned":null,end:owned?"✓":"•••",off:!owned&&!act});
 return{title:"Licenses",html:rowL("driver",c.license,c.age<driveAge()?`You must be ${driveAge()} in ${c.country}`:`${money(px(50))} · driving test`,c.age>=driveAge()?"license":null)
  +rowL("boat",!!c.lic.boat,c.age<16?"You must be 16":`${money(px(100))} · boating test`,c.age>=16?"boating":null)
  +rowL("law",!!c.lic.law,hasDeg("jd")?"$1,000 · take the bar exam":"Needs a law degree first",hasDeg("jd")?"bar":null)
  +rowL("medical",!!c.lic.medical,hasDeg("md")?"Finish your hospital residency":"Needs a medical degree first",null)
  +rowL("pilot",!!c.lic.pilot,c.age<18?"You must be 18":`${money(px(12000))} · flight test`,c.age>=18?"pilot":null)}}

// ----- Activities -----
const SCREEN_ITEMS=[
 {key:"s:licenses",t:"Licenses",s:"Manage your licenses",icon:"id",min:16,go:"licenses"},
 {key:"s:lifestyle",t:"Lifestyle",s:"Diet, exercise, sleep and habits",icon:"leaf",min:12,go:"lifestyle"},
 {key:"s:crime",t:"Crime",s:"Commit a crime",icon:"mask2",min:10,go:"crime"},
 {key:"s:loans",t:"Loans",s:"Borrow money and build credit",icon:"wallet",min:18,go:"loans"},
 {key:"s:relocate",t:"Relocate",s:"Move to another city",icon:"home",min:18,pop:"reloopen"},
 {key:"s:emigrate",t:"Emigrate",s:"Move to another country",icon:"globe",min:18,pop:"emiopen"},
 {key:"s:anything",t:"Try Anything",s:"Type any action and see what happens",icon:"spark",min:3,go:"anything",needsSample:true}];
function activityItems(){const c=C(),L=[{key:"s:love",t:"Love",s:"Dating and family life",icon:"heart",go:"love",nav:true,lock:14}];
 if(fameAvailable())L.push({key:"s:fame",t:"Fame",s:"Celebrity opportunities",icon:"star",go:"fame",nav:true,lock:0});
 for(const[k,g]of Object.entries(GRPS))if(!g.hidden&&!(g.max&&c.age>g.max))L.push({key:"g:"+k,t:g.t,s:g.s,icon:g.icon,go:"group|"+k,nav:true,lock:g.min});
 for(const A of ACTS)if(A.grp===null&&!A.hidden&&(!A.show||A.show()))L.push({key:"a:"+A.id,t:A.t(c.age),s:A.s(c.age),icon:A.icon,act:A.id,e:A.e,lock:A.min});
 for(const s of SCREEN_ITEMS)if(!(s.needsSample&&ui.sample===null))L.push({key:s.key,t:s.t,s:s.s,icon:s.icon,go:s.go,pop:s.pop,nav:!s.pop,lock:s.min});
 return L}
function activityRow(it){const fav=S.fav.includes(it.key);
 if(ui.favEdit)return`<button class="li" data-a="fav" data-x="${esc(it.key)}"><span class="ic${icoHtml(it).cls}">${icoHtml(it).html}</span><span class="tx"><b>${esc(it.t)}</b><span>${esc(it.s)}</span></span><span class="star${fav?" on":""}">${fav?"★":"☆"}</span></button>`;
if(it.lock>C().age)return li({a:"noop",off:true,key:it.key,icon:it.icon,title:it.t,sub:`Unlocks at age ${it.lock}`,end:"🔒"});
 if(it.pop)return li({a:it.pop,key:it.key,icon:it.icon,title:it.t,sub:it.s});
 return it.nav?li({a:"go",x:it.go,nav:true,key:it.key,icon:it.icon,title:it.t,sub:it.s}):li({a:"do",x:it.act,key:it.key,icon:it.icon,title:it.t,sub:it.s,tag:energyTag(it.e)})}
// ----- Prison menu (the Activities tab while you're locked up) -----
function prisonMenu(){const c=C(),pr=prisonOf(),A=PRISON_ACTS,row=(k,ic,art,tint)=>li({a:"prison",x:k,icon:ic,art,title:A[k].name,sub:A[k].sub,tint:tint||""});
 let h=li({a:"psent",icon:"lock",art:null,title:"Sentence",sub:`Behavior · ${pr.left>=60?"life":pr.left+" year"+(pr.left===1?"":"s")+" left"}`,bar:pr.behave,nav:false})
  +sec("Activities")+row("appeal","scale","prison_appeal")+row("bribe","coin","bribe_guard","y")+row("cry","moon","prison_cry")+row("escape","exit","prison_escape","y")
  +li({a:"go",x:"pgangs",nav:true,icon:"shield",art:"prison_gang",title:"Gangs",sub:pr.gang!=null?PRISON_GANGS[pr.gang].n:"Join a gang"})
  +row("infirmary","cross","prison_infirmary")
  +li({a:"go",x:"pletter",nav:true,icon:"pencil",art:"prison_letter",title:"Letter",sub:"Write to someone"})
  +li({a:"go",x:"pmind",nav:true,icon:"leaf",art:null,title:"Mind & Body",sub:"Pass the time productively"})
  +li({a:"go",x:"pjobs",nav:true,icon:"wrench",art:"prison_job",title:"Prison Jobs",sub:pr.job!=null?`Working: ${PRISON_JOBS[pr.job].n}`:"Get a prison job"})
  +li({a:"go",x:"pyard",nav:true,icon:"run",art:"prison_yard",title:"Prison Yard",sub:"Respect",bar:pr.respect})
  +li({a:"riot",icon:"bolt",art:"riot",title:"Riot",sub:"Start a riot",tint:"y"})+row("behave","leaf","head_down");
 return{title:"Prison",html:h+anythingBlock()}}
function sentenceModal(){const c=C(),pr=prisonOf();return{kicker:`${c.first} ${c.last}`,title:"Prison Sentence",body:"",art:"handcuffs",tone:"",
 rows:[["Sentence",pr.total>=60?"Life":`${pr.total} year${pr.total>1?"s":""}`],["Years left",pr.total>=60?"Life":String(pr.left)],["Prison",pr.name],["Security",SEC_WORD[pr.sec]],["Crimes",cap(pr.crime)]].concat(pr.gang!=null?[["Gang",PRISON_GANGS[pr.gang].n]]:[]),
 meters:[["Behavior",pr.behave],["Respect",pr.respect]]}}
function pmindScreen(){const A=PRISON_ACTS,row=(k,ic,art)=>li({a:"prison",x:k,icon:ic,art,title:A[k].name,sub:A[k].sub});
 return{title:"Mind & Body",html:row("yard","run",null)+row("library","book","prison_library")+row("meditate","leaf","prison_meditate")+(C().ed.diploma?"":row("ged","doc","diploma"))}}
function pjobsScreen(){const pr=prisonOf();if(!pr)return{title:"Prison Jobs",html:""};
 return{title:"Prison Jobs",html:PRISON_JOBS.map((J,i)=>li({a:"pjob",x:i,icon:"wrench",title:J.n,sub:pr.job===i?"Your job":`Pays ${money(px(J.pay))} a year`,end:pr.job===i?"✓":undefined})).join("")+(pr.job!=null?li({a:"pquit",icon:"x",title:"Quit your job",sub:PRISON_JOBS[pr.job].n,tint:"y"}):"")}}
function pgangsScreen(){const pr=prisonOf();if(!pr)return{title:"Gangs",html:""};
 return{title:"Gangs",html:card(null,`<div class="muted">Gangs protect their own, but the guards notice. Each gang wants a certain amount of respect before they'll take you.</div>`)
  +PRISON_GANGS.map((G,i)=>li({a:"pgang",x:i,icon:"shield",title:G.n,sub:pr.gang===i?"Your gang":`Needs respect ${G.need}+`,end:pr.gang===i?"✓":undefined})).join("")+(pr.gang!=null?li({a:"pleave",icon:"x",title:"Leave your gang",sub:PRISON_GANGS[pr.gang].n,tint:"y"}):"")}}
function pletterScreen(){const L=alive().filter(p=>p.rel!=="pet"&&!["boss","coworker","classmate","teacher","tenant"].includes(p.rel));
 return{title:"Letter",html:L.length?L.map(p=>li({a:"pletter",x:p.id,icon:"pencil",title:`${p.first} ${p.last}`,sub:relLabel(p),bar:p.close})).join(""):card(null,`<div class="muted">There's nobody to write to.</div>`)}}
function pyardScreen(){return{title:"Prison Yard",html:inmates().map(m=>li({a:"go",x:"inmate|"+m.id,nav:true,icon:"mask",title:inmateName(m),sub:"Relationship",bar:m.close})).join("")}}
function inmateScreen(arg){const id=String(arg||"").split("|")[1]||arg,m=inmateOf(id);if(!m)return{title:"Prison Yard",html:""};
 const tough=m.tough>=75?"Dangerous":m.tough>=45?"Tough":"Soft";
 return{title:m.nick,html:card(null,il("Name",inmateName(m))+il("Age",String(m.age))+il("Reputation",tough)+il("Gang",m.gang!=null?PRISON_GANGS[m.gang].n:"None")+statRow("Relationship",m.close))
  +[["talk","Talk","chat"],["compliment","Compliment","star"],["favor","Ask for a favor","gift"],["insult","Insult","x"],["attack","Attack","bolt"]].map(([k,t,ic])=>li({a:"inm",x:id+"|"+k,icon:ic,title:t,tint:k==="attack"||k==="insult"?"y":""})).join("")}}
// Riot mini-game (parked: not reachable yet; it comes back once character portraits exist): steer through the cell block, pick up inmates to join you, avoid walls, guards and your own line.
const RIOT_N=11,RIOT_GOAL=10;
function riotNew(){const mid=Math.floor(RIOT_N/2),g={snake:[{x:mid,y:mid}],dir:null,next:null,guards:[],rec:null,n:0,over:false,won:false};riotSpawn(g,"rec");for(let i=0;i<3;i++)riotSpawn(g,"guard");return g}
function riotFree(g){const L=[];for(let x=0;x<RIOT_N;x++)for(let y=0;y<RIOT_N;y++){if(g.snake.some(s=>s.x===x&&s.y===y)||g.guards.some(s=>s.x===x&&s.y===y)||(g.rec&&g.rec.x===x&&g.rec.y===y))continue;const h=g.snake[0];if(Math.abs(h.x-x)+Math.abs(h.y-y)<3)continue;L.push({x,y})}return L}
function riotSpawn(g,k){const p=pick(riotFree(g));if(!p)return;if(k==="rec")g.rec=p;else g.guards.push(p)}
function riotStep(g){if(g.over||!g.dir)return;if(g.next){const o={u:"d",d:"u",l:"r",r:"l"}[g.dir];if(g.next!==o||g.snake.length===1)g.dir=g.next;g.next=null}
 const h=g.snake[0],d={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]}[g.dir],nh={x:h.x+d[0],y:h.y+d[1]};
 const grow=g.rec&&nh.x===g.rec.x&&nh.y===g.rec.y,body=grow?g.snake:g.snake.slice(0,-1);
 if(nh.x<0||nh.y<0||nh.x>=RIOT_N||nh.y>=RIOT_N||g.guards.some(s=>s.x===nh.x&&s.y===nh.y)||body.some(s=>s.x===nh.x&&s.y===nh.y)){g.over=true;return}
 g.snake.unshift(nh);if(grow){g.n++;g.rec=null;if(g.n>=RIOT_GOAL){g.over=true;g.won=true;return}riotSpawn(g,"rec");if(g.n%3===0)riotSpawn(g,"guard")}else g.snake.pop()}
function riotBoard(g){let s="";for(let y=0;y<RIOT_N;y++)for(let x=0;x<RIOT_N;x++){const i=g.snake.findIndex(p=>p.x===x&&p.y===y);
  s+=`<i class="${i===0?"me":i>0?"mob":g.guards.some(p=>p.x===x&&p.y===y)?"grd":g.rec&&g.rec.x===x&&g.rec.y===y?"rec":""}"></i>`}return s}
function riotHtml(g){return`<div class="band"><span>Prison</span></div><div class="ttl"><span class="evi">${svg("bolt")}</span><h2 id="mdt">Prison Riot</h2></div><p id="mdb">Round up ${RIOT_GOAL} inmates. Don't hit the walls, the guards (blue) or your own crowd. Swipe or use the arrows.</p>
 <p class="rcount" id="rcount">Inmates recruited: ${g.n}/${RIOT_GOAL}</p><div class="rboard" id="rboard">${riotBoard(g)}</div>
 <div class="rpad"><button data-a="rdir" data-x="l" aria-label="Left">◀</button><button data-a="rdir" data-x="u" aria-label="Up">▲</button><button data-a="rdir" data-x="d" aria-label="Down">▼</button><button data-a="rdir" data-x="r" aria-label="Right">▶</button></div>`}
function riotTick(){const g=ui.riot;if(!g)return;riotStep(g);const b=$("rboard"),n=$("rcount");if(b)b.innerHTML=riotBoard(g);if(n)n.textContent=`Inmates recruited: ${g.n}/${RIOT_GOAL}`;
 if(g.over){clearInterval(ui.riotT);ui.riotT=null;setTimeout(()=>{ui.riot=null;renderMain()},450)}}
function riotDir(d){const g=ui.riot;if(!g||g.over)return;if(!g.dir){g.dir=d;ui.riotT=setInterval(riotTick,240)}else g.next=d}
function activitiesScreen(){const c=C();
 const right=c.prison?"":`<button class="edit" data-a="favedit">${ui.favEdit?"Done":"Edit"}</button>`;
 let h="";
 if(c.prison)return prisonMenu();
 const items=activityItems(),byKey=Object.fromEntries(items.map(i=>[i.key,i]));
 const favs=S.fav.map(k=>byKey[k]).filter(Boolean);
 if(favs.length)h+=sec("Favorites")+favs.map(activityRow).join("");
 const rest=ui.favEdit?items:items.filter(i=>!S.fav.includes(i.key));
 if(rest.length)h+=sec(favs.length?"More":"All")+rest.slice().sort((a,b)=>a.t.localeCompare(b.t)).map(activityRow).join("");
 return{title:"Activities",html:h,right}}
function personalityCard(){const c=C();if(c.age<3)return"";const bits=Object.keys(TRAITS).map(k=>{const v=trait(k);return statRow(TRAITS[k],v,{inv:k==="temper"})}).join("");const words=Object.keys(TRAITS).map(k=>traitWord(k,trait(k))).join(" · ");
 return card("Personality",bits+`<div class="muted" style="font-size:14px;margin-top:6px"><b>${esc(words)}</b></div>`)}
function groupScreen(id){const c=C(),G=GRPS[id];if(!G)return{title:"Activities",html:""};let h="";ui._ph=0;
 if(id==="mindbody"&&c.age>=8)h+=li({a:"casting",x:"lesson",title:"Acting Classes",icon:"mask",art:"acting_mask",sub:"Acting skill "+(c.actor?.skill||0)+"/100 · "+money(px(150))+(c.age<18?" · Parents pay":""),bar:c.actor?.skill||0});
 if(id==="pets")return{title:G.t,html:petsMenu()};if(id==="writing")return writingScreen();
 for(const A of ACTS.filter(a=>a.grp===id)){
  if(A.link){if(c.age>=A.min)h+=li({a:"go",x:"group|"+A.link,nav:true,key:"g:"+A.link,icon:A.icon,title:A.t(c.age),sub:A.s(c.age)});continue}
  if(A.rows){let rows=A.rows();if(id==="rehab")rows=rows.filter(r=>c.addict[r[0]]>=20);
   if(id==="rehab"&&!rows.length)h+=card(null,`<div class="muted">You're not struggling with any addiction right now. Good for you.</div>`);
   for(const[k,t,s]of rows){
    if(A.trip){h+=li({a:"tripopen",x:k,key:"trip:"+k,icon:TRIPS[k].icon,title:t,sub:s,nav:true});continue}
    if(A.bets&&GAMES[k]&&GAMES[k].prem&&!ui._ph){ui._ph=1;h+=sec("Premium Casino Games")}
    if(A.bets&&GAMES[k]&&GAMES[k].table){h+=li({a:"casino",x:k,art:ROW_ART["gamble|"+k],icon:A.icon,title:t,sub:"Take a seat at the table",tag:energyTag(A.e),nav:true});continue}
    if(A.bets){h+=li({a:"menu",x:k,art:ROW_ART["gamble|"+k],icon:A.icon,title:t,sub:s,tag:energyTag(A.e)});if(ui.menu===k)h+=card(null,chips([["100","$100"],["1000","$1,000"],["10000","$10,000"],["all","Everything"]].map(([v,l])=>[`${A.id}|${k}|${v}`,l]),"bet")+ghost("cancel",null,"Cancel"));continue}
    const bar=id==="hobbies"?c.skills[k]:null;
    const ra=ROW_ART[A.id+"|"+k]||menuArt({title:t});h+=li({a:"do",x:`${A.id}|${k}`,art:ra,noart:ra?0:1,icon:A.icon,title:t,sub:bar!=null?"Tap to practice":s,bar,tag:energyTag(A.e),off:c.age<A.min})}}
  else h+=li({a:"do",x:A.id,key:"a:"+A.id,icon:A.icon,title:A.t(c.age),sub:c.age<A.min?`Age ${A.min}+`:A.s(c.age),tag:energyTag(A.e),off:c.age<A.min})}
 return{title:G.t,html:h}}
function lifestyleScreen(){const c=C(),h=c.habits;
 if(c.age<12)return{title:"Lifestyle",html:card(null,`<div class="muted">Your parents decide what you eat and when you sleep. You'll get a say at 12.</div>`)};
 let s=card("Diet",chips(Object.entries(DIETS).map(([k,d])=>[k,d.name]),"habit_diet",h.diet))
  +card("Exercise",chips(Object.entries(EXERCISE).map(([k,d])=>[k,d.name]),"habit_exercise",h.exercise))
  +card("Sleep",chips(Object.entries(SLEEP).map(([k,d])=>[k,d.name]),"habit_sleep",h.sleep));
 if(c.age>=13)s+=card("Smoking",`<div>${h.smoke?"You smoke.":"You don't smoke."}${c.addict.nicotine>=15?` Nicotine addiction: ${c.addict.nicotine}.`:""}</div>`+li({a:"habit_smoke",x:h.smoke?"no":"yes",icon:h.smoke?"leaf":"x",title:h.smoke?"Try to Quit":"Start Smoking",sub:h.smoke?"Harder the more addicted you are":"Cheap thrills, expensive later",tint:h.smoke?"":"y"}));
 if(c.age>=15)s+=card("Drinking",chips(Object.entries(DRINK).map(([k,d])=>[k,d.name]),"habit_drink",h.drink));
 return{title:"Lifestyle",html:s}}
function crimeScreen(){const c=C();let s="";
 if(c.fugitive)s+=li({a:"surrender",icon:"lock",art:"wanted_poster",title:"Turn Yourself In",sub:"Stop running. You'll serve a shorter sentence.",tint:"y"});

 s+=CRIMES.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(K=>{const young=c.age<K.minAge,nojob=K.needJob&&!c.job;return li({a:"crime",x:K.id,art:CRIME_ART[K.id],icon:"mask2",title:K.name,sub:young?`Age ${K.minAge}+`:nojob?"You need a job":K.needJob?"Steal from your employer":K.id==="murder"?`Pick who · up to life`:hasTargets(K.id)?"Pick a target"+(K.years[1]?` · up to ${K.years[1]} yr${K.years[1]===1?"":"s"}`:" · fines"):K.take[1]?`Take ${money(K.take[0])}–${money(K.take[1])}`+(K.years[1]?` · up to ${K.years[1]} yr${K.years[1]===1?"":"s"}`:" · fines"):K.years[1]?`Up to ${K.years[1]} yr${K.years[1]===1?"":"s"}`:"Harmless fun, mostly",tag:energyTag(K.years[1]>=4?20:10),tint:"y",off:young||nojob})}).join("");
 return{title:"Crime",html:(c.heat?card(null,statRow("Police heat",c.heat)):"")+s}}
function relocateScreen(){const c=C();
 return{title:"Relocate",html:c.age<18?card(null,`<div class="muted">You can't move on your own yet.</div>`):card(null,`<div class="muted">Moving costs about ${money(px(3000))}. Friends back home will drift.</div>`+chips(CITIES.filter(x=>x!==c.city).map(x=>[x,x]),"city"))}}
function anythingBlock(){if(ui.sample===null)return"";if(LOCKED.has("anything"))return li({a:"noop",off:true,icon:"spark",title:"Try Anything",sub:"Locked · coming soon",end:"🔒"});const c=C();
 if(ui.sample===undefined)return card("Try anything",`<div class="muted">Connecting to the storyteller…</div>`);
 return card("Try anything",`<div class="muted" style="font-size:14px">Type anything you want to do. Claude decides what realistically happens to you, and the game applies it. Costs 10 energy.</div>
 <textarea id="anyin" maxlength="200" rows="2" placeholder="${c.age<6?"Try to climb the bookshelf":c.age<18?"Sneak out to a concert in another city":"Open a food truck selling tacos"}"${ui.busy?" disabled":""}>${esc(ui.draft)}</textarea>
 <button class="prim" data-a="anything"${ui.busy||!c.alive?" disabled":""}>${ui.busy?"Living it out…":"Do it"}</button>`)}
const anythingScreen=()=>({title:"Try Anything",html:anythingBlock()||card(null,`<div class="muted">This feature isn't available right now.</div>`)});

// ----- People -----
function personRow(p){return`<button class="pr" data-a="go" data-x="person|${p.id}">${p.rel==="pet"?petAv(p,40):avatar(initials(p.first,p.last),40,relColor[p.rel])}<span class="tx"><span class="top"><b>${esc(p.first+(p.last?" "+p.last:""))}</b><span>${esc(relLabel(p))} · ${p.rel==="pet"?petAgeLabel(p):p.age}</span></span><span class="bar" style="display:block"><i style="width:${p.close}%;background:${barColor(p.close)}"></i></span></span><span style="color:var(--mut)">›</span></button>`}
function group(t,ps){return ps.length?sec(t)+`<div class="plist">${ps.map(personRow).join("")}</div>`:""}
function peopleScreen(){const c=C(),a=alive().filter(p=>p.rel!=="cast"||p.kept||p.actorRelation);let h="";
 
 const love=a.filter(p=>isRomantic(p.rel));
 h+=group("Family",a.filter(p=>["mother","father","sibling"].includes(p.rel)))+group(love[0]?.rel==="spouse"?"Married":"Dating",love)+group("Children",a.filter(p=>p.rel==="child"))+group("Pets",a.filter(p=>p.rel==="pet"))+group("Friends",a.filter(p=>p.rel==="friend"))+group("Industry contacts",a.filter(p=>p.rel==="cast"&&p.actorContact));
 const gone=c.people.filter(p=>!p.alive&&p.rel!=="friend"&&p.rel!=="cast");
 if(gone.length)h+=sec("In memory")+card(null,gone.map(p=>`<div class="muted">${esc(p.first+(p.last?" "+p.last:""))} · ${esc(relLabel(p))} · died at ${p.age}</div>`).join(""));
 if(!a.length)h+=card(null,`<div class="muted">No one in your life right now.</div>`);
 return{title:"Relationships",html:h}}
function loveScreen(){const c=C(),p=partner(),row=(x,title,sub,off)=>li({a:"lovesearch",x,title,sub,off,icon:"heart"});
 let h=p?sec("Your partner")+personRow(p):sec("Meet someone")+row("date","Find a Date","Meet someone in person",!canMeetLove())+row("app","Dating App",c.age<18?"Unlocks at 18":"Find a match",c.age<18)+row("lgbt","LGBTQ Dating App",c.age<18?"Unlocks at 18":"Meet a same-gender match",c.age<18)+row("celebrity","Celebrity Dating",c.age<18?"Unlocks at 18":fame()<30?"Needs 30 fame":"Meet a famous match",c.age<18||fame()<30)+row("casual","Casual Dating",c.age<18?"Unlocks at 18":"Meet without a relationship commitment",c.age<18);
 if(c.age>=18)h+=sec("Family planning")+li({a:"do",x:"adopt",title:"Adoption",sub:adoptStop()||"Apply to adopt a child",icon:"baby",off:!!adoptStop()})+li({a:"go",x:"group|fertility",title:"Fertility Clinic",sub:"Explore fertility options",icon:"heart",nav:true});
 return {title:"Love",html:h}}
function personScreen(id){const p=person(id),c=C();
 if(!p||!p.alive)return{title:"People",html:card(null,`<div class="muted">They're no longer in your life.</div>`)};
 if(p.rel==="cast"&&p.actorContact)return castPersonScreen(id);
 let h=card(null,`<div style="display:flex;gap:14px;align-items:center">${p.rel==="pet"?petAv(p,60):avatar(initials(p.first,p.last),60,relColor[p.rel])}<div><div class="big">${esc(p.first+(p.last?" "+p.last:""))}</div><div class="muted">${esc(relLabel(p))} · ${p.rel==="pet"?petAgeLabel(p):"Age "+p.age}${p.liveIn&&p.rel==="partner"?" · Lives with you":""}</div>${p.occ&&p.rel!=="pet"?`<div class="muted">${esc(p.occ)}</div>`:""}${p.income&&isRomantic(p.rel)?`<div class="muted">Earns about ${moneyShort(p.income)}/yr</div>`:""}</div></div>${statRow("Bond",p.close)}${p.rel==="pet"?petStats(p):""}${p.rel==="pet"||p.age<10?"":`<div class="tbs">${(traitsOf(p),"")}${traitBar("Looks",p.looks,"#FF7AB6")}${traitBar("Smarts",p.smarts,"#59C2FF")}${traitBar("Money",p.wealth,"#5EE6A8")}${traitBar("Wild",p.crazy,"#FFC857")}</div>`}`);
 for(const k of personActions(p)){let[t,s,ic]=PA[k];
  if(k==="breakup"&&p.rel==="spouse")t="Divorce";if(k==="spend"&&c.prison)t="Ask for a Visit";
  if(k==="breakup"){h+=confirmBox("breakup",`Are you sure you want to ${p.rel==="spouse"?"divorce":"break up with"} ${p.first}?`,"Yes, end it")||li({a:"ask",x:"breakup",icon:ic,title:t,sub:p.rel==="spouse"?"They take half of your cash and investments":null,tint:"y"});continue}
  h+=li({a:"interact",x:k,icon:ic,title:t,sub:s,tag:k==="spend"?energyTag(10):k==="play"?energyTag(5):null,tint:k==="insult"?"y":""})}
 return{title:p.first,html:h}}

function fameScreen(){return {title:"Fame",html:fameAvailable()?card(null,statRow("Fame",fame())+il("Status",fameWord()))+FAME_ACTS.map(([k,title,sub,icon])=>li({a:"fameact",x:k,title,sub:yrCount("fame:"+k)?"Done this year":sub,icon,art:{book:"memoir_book",commercial:"commercial_shoot",crash:"crash_out",photo:"photo_shoot",talk:"talk_show"}[k],off:!!yrCount("fame:"+k)})).join(""):card(null,"Celebrity opportunities require fame of 10 or more.")}}
const SCREENS={project:projectScreen,actorlegacy:actorLegacyScreen,actorcontacts:actorContactsScreen,endorsements:endorsementsScreen,actorteam:actorTeamScreen,teamrole:actorTeamRole,universe:universeScreen,love:loveScreen,fame:fameScreen,schoolinfo:schoolInfoScreen,me:meScreen,work:workScreen,assets:assetsScreen,people:peopleScreen,activities:activitiesScreen,
 jobs:jobsScreen,sector:sectorScreen,education:educationScreen,program:programScreen,finances:financesScreen,investments:investmentsScreen,properties:propertiesScreen,
 vehicle:vehicleScreen,buycar:buycarScreen,belongings:belongingsScreen,licenses:licensesScreen,group:groupScreen,lifestyle:lifestyleScreen,crime:crimeScreen,pmind:pmindScreen,pjobs:pjobsScreen,pgangs:pgangsScreen,pletter:pletterScreen,pyard:pyardScreen,inmate:inmateScreen,relocate:relocateScreen,
 anything:anythingScreen,person:personScreen,petshop:petShopScreen};

// ----- Cover (setup & death) -----
function renderCover(){const cv=$("cover"),c=C();const show=ui.setup||!c.alive&&!inMenu();cv.hidden=!show;if(!show)return;
 if(ui.setup){const F=ui.form||(ui.form=rollForm()),canCancel=!ui.blank,nm=((F.first||"")+" "+(F.last||"")).trim()||"Unnamed";
  const opt=(v,l,sel)=>`<option value="${esc(v)}"${sel?" selected":""}>${esc(l)}</option>`;
  cv.innerHTML=`<div class="cv nl"><div class="nlh"><span class="nli">${svg("baby")}</span><div><div class="eyebrow">TRUELIFE</div><h1>Create a New Life</h1></div>${canCancel?`<button class="nlx" data-a="cancelSetup" aria-label="Close">X</button>`:""}</div>
   <div class="nlbody"><div class="prevcard"><div class="prevav">${avatar(initials(F.first||"?",F.last||""),84,F.gender==="male"?"#BFE0F8":"#F8C9DA")}</div><div class="prevtxt"><div class="nltag">New life</div><div class="nlname">${esc(nm)}</div><div class="nlloc">${flagOf(F.country)} ${esc(F.city)}, ${esc(F.country)}</div>
    <div class="vseg">${[["baby","Baby","baby"],["adult","Adult","id"]].map(([v,l,ic])=>`<button data-a="view" data-x="${v}" class="${F.view===v?"on":""}"><span>${svg(ic)}</span>${l}</button>`).join("")}</div></div></div>
   <div class="eyebrow">IDENTITY</div>
   <div class="two"><label><span>${svg("people")}First name</span><input id="fn" value="${esc(F.first)}" maxlength="20" autocomplete="off"></label><label><span>${svg("people")}Last name</span><input id="ln" value="${esc(F.last)}" maxlength="20" autocomplete="off"></label></div>
   <div class="two"><div class="sel"><span>${svg("heart")}Gender</span>${dd("gen",[["male","♂  Male"],["female","♀  Female"]],F.gender)}</div>
   <div class="sel"><span>${svg("wallet")}Family</span>${dd("wlt",[["","Random"],["poor","Struggling"],["middle","Comfortable"],["rich","Wealthy"]],F.wealth||"")}</div></div>
   <div class="eyebrow">BIRTHPLACE</div>
   <div class="two"><div class="sel"><span>${svg("globe")}Country</span>${dd("cty",Object.keys(COUNTRIES).map(k=>[k,flagOf(k)+"  "+k]),F.country)}</div>
   <div class="sel"><span>${svg("home")}City</span>${dd("cit",(COUNTRIES[F.country]||[]).map(k=>[k,k]),F.city)}</div></div>
   <div class="muted nlhint">Parents, siblings, looks and talents are always left to chance.</div></div>
   <div class="nlfoot"><button class="prim" data-a="born">Start Life</button><button class="prim alt" data-a="rerollform">Randomize Details</button></div></div>`;return}
 if(ui.heirPick){const kids=heirKids(),P=estatePlan();
  cv.innerHTML=`<div class="cv grave"><div class="ghead"><button class="nlx" data-a="heirback" aria-label="Back">‹</button><div><div class="eyebrow">THE ${esc(c.last.toUpperCase())} FAMILY</div><h2>Continue as…</h2></div></div>
   <p class="muted gnote">${esc(estateWord())}.${P.tax?` The estate owes ${money(P.tax)}.`:""}${willHeir()?` Your will leaves everything to ${esc(willHeir().first)}.`:kids.length+(ppl("spouse").length)>1?" Without a will, the cash is split between your spouse and children. The child you continue as keeps the homes, cars and belongings.":""}</p>
   <div class="hlist">${kids.map(k=>{const sh=heirShare(k.id),things=sh.assets?P.kept.filter(x=>x.k==="prop"||x.k==="home").length:0;
    return`<button class="hrow" data-a="heir" data-x="${k.id}">${avatar(initials(k.first,k.last),48,k.g==="male"?"#BFE0F8":"#F8C9DA")}<span><b>${esc(k.first+" "+k.last)}</b><small>${esc(relLabel(k))} · age ${k.age}</small><small class="${sh.cash||things?"gok":"gno"}">${sh.assets?`Inherits ${money(sh.cash)}${things?` + ${things} home${things===1?"":"s"}`:""}`:"Inherits nothing (not in the will)"}</small></span><i>›</i></button>`}).join("")}</div></div>`;return}
 if(ui.graveFor!==graveKey()){cv.innerHTML=tombHtml();return}
 const tail=S.log[S.log.length-1].e.slice(-4),acc=lifeAccomplishments(),kids=heirKids(),net=netWorth(),gen=S.gen||1,P=kids.length?estatePlan():null;
 cv.innerHTML=`<div class="cv grave"><div class="stone"><div class="rip">Rest in peace</div><h1>${esc(c.first)}<br>${esc(c.last)}</h1><div class="sline"></div>
   <div class="sfact">Born in ${esc((c.born||c.city)+", "+c.country)}</div><div class="sfact">Lived to ${c.age}${c.cause?` · died of ${esc(c.cause)}`:""}</div>
   <div class="snet"><span>Net worth</span><b style="color:${net<0?"var(--coral)":"var(--green)"}">${money(net)}</b></div>${gen>1?`<div class="sgen">${genOrd(gen)} generation</div>`:""}</div>
  ${card("Their life",`<p class="gsum">${esc(lifeSummary())}</p>`)}
  ${acc.length?card("Accomplishments",acc.map(x=>`<div class="gacc">★ ${esc(x)}</div>`).join("")):""}
  ${card("Life in numbers",il("Peak net worth",money(S.peakNet))+il("Occupation",c.retired?"Retired":(c.job?jobTitle(c.job):"None"))+il("Education",eduSummary())+il("Children",String(c.people.filter(p=>p.rel==="child").length))+il("Friends made",String(S.friendsMade))+il("Jobs held",String(S.jobsHeld))+(c.record?il("Criminal record",String(c.record)):"")+(S.yearsInPrison?il("Years in prison",String(S.yearsInPrison)):""))}
  ${P?card("Estate",il("Estate value",money(P.gross))+il("Estate tax",P.tax?money(P.tax):"None")+il("Left to heirs",money(P.cash+P.kept.reduce((s,x)=>s+Math.max(0,x.v),0)))+`<div class="muted" style="font-size:13px;padding-top:6px">${esc(estateWord())}.</div>`):""}
  ${(S.tree||[]).length?card("Family line",S.tree.map(t=>il(`${genOrd(t.gen)} · ${t.first} ${t.last}`,`${t.age} yrs · ${money(t.net)}`)).join("")):""}
  ${tail.length?card("Final year",tail.map(e=>`<div>${esc(e[0])}</div>`).join("")):""}
  <div class="gbtns"><button class="prim" data-a="heirs"${kids.length?"":" disabled"}>Continue as a Child${kids.length?` (${kids.length})`:""}</button>${kids.length?"":`<div class="muted gnote">No living children to continue as.</div>`}
  <button class="prim alt" data-a="quicklife">Start a New Life</button><button class="prim alt" data-a="mainmenu">Main Menu</button>
  ${ui.undo?`<button class="prim alt" data-a="undo">Turn Back the Clock</button>`:""}</div></div>`}

// Turn back the clock: pick how many years to go back; the life returns to exactly how it was at that age.
function clockHtml(){return`<button class="pclose" data-a="backclose" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
 <div class="ckbox"><div class="ckt">${artImg("turn_back_clock")}<h2 id="mdt">Turn Back the Clock</h2></div><p id="mdb">Everything since then will be undone.</p>
 <div class="cks" role="radiogroup" aria-labelledby="mdt">${backChoices().map(([n,a])=>`<button class="ck" role="radio" aria-checked="${n===ui.back}" data-a="backpick" data-x="${n}"><i>${n===ui.back?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l5 5L19.5 7"/></svg>':""}</i><span><b>${n} year${n===1?"":"s"} ago</b> (Age ${a})</span></button>`).join("")}</div></div>
 <button class="tgo" data-a="backgo">Go Back</button>`}

// The headstone shown first when you die: badge sash, life facts, obituary, then Continue to the full summary.
function graveKey(){const c=C();return`${c.first}|${c.last}|${c.age}|${S.gen||1}`}
const TOMB_EMBLEM=`<svg viewBox="0 0 64 74" width="58" height="66" aria-hidden="true"><ellipse cx="32" cy="22" rx="15" ry="17" fill="#FFD86B" opacity=".18"/><path d="M32 6c7 9 9 15 0 25c-9-10-7-16 0-25z" fill="#F4B942"/><path d="M32 15c3.5 5 3.5 9 0 13c-3.5-4-3.5-8 0-13z" fill="#FFF3C4"/><rect x="25" y="31" width="14" height="32" rx="3" fill="#EDE7D9"/><path d="M25 37c3 0 3 6 6 6s2-5 8-5v-4H25z" fill="#D9D1BF"/><rect x="31.2" y="27" width="1.6" height="5" fill="#3A3A3A"/><rect x="17" y="62" width="30" height="7" rx="3.5" fill="#A89F8C"/></svg>`;
function tombGrass(){let g="";for(let i=0;i<46;i++){const x=i*7.4+(i%3)*1.6,h=18+((i*37)%23),lean=((i*53)%11)-5,col=["#5E8B3A","#79A845","#4E7A30","#8DBB52"][i%4];
  g+=`<path d="M${x.toFixed(1)} 44 Q${(x+lean/2+2).toFixed(1)} ${44-h/2} ${(x+lean+3).toFixed(1)} ${44-h} Q${(x+lean/2+4).toFixed(1)} ${44-h/2} ${(x+6).toFixed(1)} 44Z" fill="${col}"/>`}
 const stones=[[30,47,14,6],[92,49,10,5],[170,47,16,6],[236,49,11,5],[300,47,13,6]].map(([x,y,rx,ry])=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#8E8A80"/>`).join("");
 return`<svg class="tgrass" viewBox="0 0 340 56" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="44" width="340" height="12" fill="#6F6A5E"/>${stones}${g}</svg>`}
function tombHtml(){const c=C(),b=graveBadge(),ob=obituary();
 return`<div class="cv tomb"><div class="tstone">${b?`<div class="sash" style="--sc:${b.col}"><span>${svg(b.icon)}${esc(b.n)}</span></div>`:""}
  <div class="tcrack" aria-hidden="true"></div><div class="temb">${TOMB_EMBLEM}</div>
  <h1 class="tname">${esc(c.first)} ${esc(c.last)}</h1><div class="tage">Aged ${c.age} year${c.age===1?"":"s"}</div>
  <div class="tfacts">${graveFacts().map(([k,v])=>`<div><b>${esc(k)}:</b> ${esc(v)}</div>`).join("")}</div>
  ${ob.map(t=>`<p class="tobit">${esc(t)}</p>`).join("")}${tombGrass()}</div>
  ${actorCareerFacts().length?card("Acting career",actorCareerFacts().map(([k,v])=>il(k,v)).join("")):""}${dirFacts().length?card("Directing career",dirFacts().map(([k,v])=>il(k,v)).join("")):""}<button class="tgo" data-a="graveok">Continue</button>${ui.undo?`<button class="tundo" data-a="undo">Turn back the clock</button>`:""}</div>`}

// ----- Handlers -----
// In-game dropdown (replaces the native <select>): a hidden input keeps the value, the list opens inline.
function dd(id,opts,sel){const cur=opts.find(o=>String(o[0])===String(sel))||opts[0]||["",""];
 return`<div class="dd"><input type="hidden" id="${id}" value="${esc(cur[0])}"><button type="button" class="ddb" data-a="ddt" data-x="${id}"><span>${esc(cur[1])}</span><i></i></button><div class="ddl" hidden>${opts.map(o=>`<button type="button" class="ddo${String(o[0])===String(cur[0])?" on":""}" data-a="ddp" data-x="${id}|${esc(o[0])}">${esc(o[1])}</button>`).join("")}</div></div>`}
function ddToggle(id){const inp=document.getElementById(id);if(!inp)return;const box=inp.parentElement,l=box.querySelector(".ddl"),open=l.hidden;
 document.querySelectorAll(".ddl").forEach(x=>{x.hidden=true;x.parentElement.classList.remove("open")});l.hidden=!open;box.classList.toggle("open",open);
 if(open){const on=l.querySelector(".on");if(on)l.scrollTop=Math.max(0,on.offsetTop-l.offsetTop-40);l.scrollIntoView({block:"nearest",behavior:"smooth"})}}
function lsNote(){const L=ui.ls,el=$("lsnote");if(!L||!el)return;const p=propOf(L.ref);if(!p)return;const m=marketRent(p),ch_=Math.round(listingChance(p,L)*100);el.textContent=(L.rent>m*1.15?"Priced above the market. ":L.rent<m*.85?"A bargain for tenants. ":"Fair market price. ")+`Chance of finding a tenant: about ${ch_}%.`}
function tripCostLine(){const t=ui.trip,a=document.getElementById("tp1"),b=document.getElementById("tp2"),el=document.getElementById("tpcost");if(!t||!a||!b||!el)return;const cost=tripCost(t.kind,a.value,b.value),km=t.kind==="vacation"?destOf(a.value)?.km:0;el.textContent=`Total: ${money(cost)}`+(km?` · ${km.toLocaleString()} km from home`:"")+(C().money<cost?" · you can't afford this":"");el.style.color=C().money<cost?"var(--coral)":""}
function ddPick(x){const i=x.indexOf("|"),id=x.slice(0,i),v=x.slice(i+1),inp=document.getElementById(id);if(!inp)return;const box=inp.parentElement;inp.value=v;
 box.querySelectorAll(".ddo").forEach(b=>{const on=b.dataset.x===x;b.classList.toggle("on",on);if(on)box.querySelector(".ddb span").textContent=b.textContent});
 box.querySelector(".ddl").hidden=true;box.classList.remove("open");inp.dispatchEvent(new Event("change",{bubbles:true}))}
const ROUL_ORDER=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
const rLabel=k=>!k?"…":k[0]==="n"?"number "+k.slice(1):ROUL_BETS[k][0].toLowerCase(),rPays=k=>k[0]==="n"?35:ROUL_BETS[k][1];
function betFromPos(p,mn,mx){p=+p/1000;if(p<=0||mx<=mn)return mn;if(p>=1)return mx;const v=Math.exp(Math.log(mn)+(Math.log(mx)-Math.log(mn))*p),pw=Math.pow(10,Math.max(0,Math.floor(Math.log10(v))-1));return Math.max(mn,Math.min(mx,Math.round(v/pw)*pw))}
const betPos=(b,mn,mx)=>mx<=mn?0:Math.round(1000*(Math.log(b)-Math.log(mn))/(Math.log(mx)-Math.log(mn)));
function wheelSvg(){const W=360/37,pt=(r,a)=>[(r*Math.sin(a*Math.PI/180)).toFixed(2),(-r*Math.cos(a*Math.PI/180)).toFixed(2)];let w="";
 ROUL_ORDER.forEach((n,k)=>{const a0=(k-.5)*W,a1=(k+.5)*W,[x0,y0]=pt(98,a0),[x1,y1]=pt(98,a1),[x2,y2]=pt(66,a1),[x3,y3]=pt(66,a0),col=n===0?"#1f8a4c":RED_NUMS.includes(n)?"#c9302c":"#1a1a1a";
  w+=`<path d="M${x0} ${y0}A98 98 0 0 1 ${x1} ${y1}L${x2} ${y2}A66 66 0 0 0 ${x3} ${y3}Z" fill="${col}" stroke="#d9b86a" stroke-width=".8"/><text transform="rotate(${(k*W).toFixed(2)}) translate(0,-82)" text-anchor="middle" dominant-baseline="middle" font-size="9" font-weight="800" fill="#fff">${n}</text>`});
 return`<svg class="rsvg" viewBox="-112 -112 224 224"><circle r="110" fill="#5a3a1a"/><circle r="104" fill="#2b1b0b" stroke="#d9b86a" stroke-width="1.5"/><g id="rw">${w}<circle r="64" fill="#0e3b25" stroke="#d9b86a" stroke-width="1.5"/><circle r="26" fill="#d9b86a"/><circle r="8" fill="#5a3a1a"/><path d="M0 -26V26M-26 0H26" stroke="#5a3a1a" stroke-width="3"/></g><g id="rb"><circle id="rbc" cx="0" cy="-101" r="4.2" fill="#fff" stroke="#888" stroke-width=".6"/></g></svg>`}
function rTable(cs,sel,T){const on=cs.phase==="pick",win=cs.spin?cs.spin.n:-1,dl=T?` style="animation-delay:${T.toFixed(2)}s"`:"";
 const cell=(k,t,cls)=>`<button class="rc ${cls||""}${sel===k?" sel":""}${k==="n"+win?" rwin":""}" ${k==="n"+win?dl:""} ${on?`data-a="rpick" data-x="${k}"`:"disabled"}>${t}</button>`,col=n=>n===0?"grn":RED_NUMS.includes(n)?"red":"blk";
 let g=`<div class="rtab${on?"":" off"}"><button class="rc grn zero${sel==="n0"?" sel":""}${win===0?" rwin":""}" ${win===0?dl:""} ${on?`data-a="rpick" data-x="n0"`:"disabled"}>0</button>`;
 for(let r=0;r<3;r++)for(let c=0;c<12;c++){const n=c*3+(3-r);g+=cell("n"+n,n,col(n))}
 for(const[k,t]of[["d1","1st 12"],["d2","2nd 12"],["d3","3rd 12"]])g+=`<button class="rc dz${sel===k?" sel":""}" ${on?`data-a="rpick" data-x="${k}"`:"disabled"}>${t}</button>`;
 for(const[k,t,cl]of[["low","1–18",""],["even","Even",""],["red","◆","red"],["black","◆","blk"],["odd","Odd",""],["high","19–36",""]])g+=`<button class="rc out ${cl}${sel===k?" sel":""}" ${on?`data-a="rpick" data-x="${k}"`:"disabled"}>${t}</button>`;
 return g+"</div>"}
function roulAnim(){if(ui.caRaf)return;const loop=()=>{const rw=document.getElementById("rw"),rb=document.getElementById("rb"),bc=document.getElementById("rbc");
  if(!rw||!ui.casino||ui.casino.game!=="roulette"){ui.caRaf=0;return}
  const t=performance.now(),R=ui.caR;let wa,ba,cy=-101,fin=false;
  if(!R){wa=t*.04;ba=-t*.33}else{const p=Math.min(1,(t-R.t0)/R.dur),e=1-Math.pow(1-p,3);wa=R.w0+(R.w1-R.w0)*e;ba=R.b0+(R.b1-R.b0)*e;const q=Math.max(0,(p-.72)/.28);cy=-101+19*q*q*(3-2*q);fin=p>=1}
  rw.setAttribute("transform","rotate("+wa+")");rb.setAttribute("transform","rotate("+ba+")");bc.setAttribute("cy",cy);
  if(fin){ui.caRaf=0;return}ui.caRaf=requestAnimationFrame(loop)};ui.caRaf=requestAnimationFrame(loop)}
function roulStart(n){const t0=performance.now(),w0=t0*.04,b0=-t0*.33,ak=ROUL_ORDER.indexOf(n)*360/37;
 ui.caR={t0,dur:3400,w0,w1:Math.ceil(w0/360)*360+720,b0,b1:b0-(((b0-ak)%360+360)%360+1440)}}
const dieHtml=(v,roll)=>`<span class="die${roll?" roll":""}" data-v="${v}" ${roll?`data-roll="900" data-pool='["1","2","3","4","5","6"]' data-final="${v}"`:""}>${"<i></i>".repeat(9)}</span>`;
function crapsTable(cs,fresh,bump){const pt=cs.point,bet=cs.phase==="bet",sel=cs.pick==="dont"?"dont":"pass",W={6:"SIX",9:"NINE"};
 let dice="";if(cs.dice){const rk=cs.round+"-"+cs.rolls;dice=cs.dice.map(d=>{const f=fresh(rk+"d");if(f)bump(1.1);return dieHtml(f?1+Math.floor(Math.random()*6):d,f).replace(/data-final="\d"/,f?`data-final="${d}"`:"")}).join("")}
 else dice=dieHtml(1,false)+dieHtml(1,false).replace('data-v="1"','data-v="6"');
 const chip=k=>sel===k&&!bet?`<b class="cchip">${money(cs.bet)}</b>`:sel===k?'<b class="cchip">●</b>':"";
 return`<div class="ctab"><div class="cnr">${[4,5,6,8,9,10].map(n=>`<div class="cn${pt===n?" pt":""}"><span>${W[n]||n}</span>${pt===n?'<i class="cpk on">ON</i>':""}</div>`).join("")}</div>
 <div class="cmid"><div class="cfield">FIELD<small>2 · 3 · 4 · 9 · 10 · 11 · 12</small></div><div class="ccome">COME</div></div>
 <button class="cband dp${sel==="dont"?" sel":""}" ${bet?'data-a="caact" data-x="line|dont"':"disabled"}>DON'T PASS BAR${chip("dont")}</button>
 <button class="cband pl${sel==="pass"?" sel":""}" ${bet?'data-a="caact" data-x="line|pass"':"disabled"}>PASS LINE${chip("pass")}</button>
 <div class="cdz"><div class="dice2">${dice}</div>${pt?"":'<i class="cpk off">OFF</i>'}</div></div>`}
const CASINO_HELP={blackjack:"Get closer to 21 than the dealer without going over. Face cards count 10 and an Ace is 1 or 11. Hit takes a card, Stand holds, Double down doubles your bet for one more card. Blackjack pays 3 to 2.",
 craps:"First roll: Pass line wins on 7 or 11 and loses on 2, 3 or 12. Any other number becomes the point; keep rolling and you win if the point comes up again before a 7. Don't pass is the opposite.",
 roulette:"Put a chip on a number (pays 35 to 1) or an outside bet like red, odd or a dozen, then lock in your bet and watch the ball. Zero is green and loses every outside bet.",
 shuffle:"Follow the queen as the dealer shuffles, then point at her. Pays 1.85 to 1, but street dealers are quick.",highlow:"Call whether the next card is higher or lower. Each right call raises your payout, and you can cash out any time. A tie loses.",keno:"Mark 10 numbers out of 80. The house draws 20. More hits pay more, and 0 hits pays too.",holdem:"Heads-up hold'em against the dealer. Fold, see the next cards, or raise once to double your stake. Best five-card hand wins.",sports:"Pick a matchup and a side. Favorites pay less, underdogs pay more.",fights:"Pick a fighter. Underdogs pay more, but favorites win more often.",slots:"Pull the lever. Three matching symbols win big (a 💎 jackpot pays 100 times your bet); cherries give part of your bet back."};
const ordinal=n=>n+(["th","st","nd","rd"][(n%100>10&&n%100<14)?0:Math.min(n%10,4)%4]||"th");
function raceHtml(rc){const c=C(),X=`<button class="pclose" data-a="raceclose" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
 const head=(band,sub)=>`<div class="band"><span>${band}</span></div><div class="ttl"><span class="evi">🏇</span><h2 id="mdt">${esc(rc.track)}</h2></div>${sub}`;
 if(rc.stage==="gate")return X+head("Leisure",`<p id="mdb">Go to the horse races today!</p><div class="rrow"><b>Admission:</b> ${money(RACE_ADMIT)}</div><div class="opts"><button class="opt" data-a="racego">Let's go!</button></div>`);
 if(rc.stage==="bet"){const mx=c.money,mn=Math.min(10,mx);if(!(rc.bet>=mn&&rc.bet<=mx))rc.bet=Math.max(mn,Math.min(mx,rc.bet||100));
  return X+head("Track",`<p id="mdb">Place your bets!</p><div class="rrow"><b>Bank Balance:</b> ${money(c.money)}</div><div class="pform"><label>Pick your horse:</label>${dd("rhorse",rc.horses.map((h,i)=>[i,h.n+" · "+(h.mult-1).toFixed(1)+":1"]),rc.pick)}
   <label class="rbl"><span>Bet</span><b id="rbamt">${money(rc.bet)}</b></label><input type="range" id="rbsl" class="rsl" min="0" max="1000" value="${betPos(rc.bet,mn,mx)}" data-mn="${mn}" data-mx="${mx}">${rc.msg?`<p class="pnote">${esc(rc.msg)}</p>`:""}</div>
   <div class="opts"><button class="opt" data-a="racebet">Place a bet!</button><button class="opt" data-a="racewatch">I just want to watch</button></div>`)}
 const done=rc.stage==="done",win=done&&rc.pick>=0&&rc.pick===rc.order[0];
 const lanes=rc.horses.map((h,i)=>`<div class="rl"><div class="rtr" id="rtr${i}" style="background:${h.col}"></div><span class="rhs" id="rh${i}">🏇</span></div>`).join("");
 const names=rc.horses.map((h,i)=>`<div class="rnm"><span class="rmo">${rc.pick===i?"💵":""}</span><div class="rbar" style="background:${h.col}">${esc(h.n)}</div><span class="rpl" id="rpl${i}">${done?(rc.rank[i]===0?"🏆":ordinal(rc.rank[i]+1)):""}</span></div>`).join("");
 const foot=done?`<div class="rres ${rc.pick<0?"":win?"win":"lose"}">${rc.pick<0?`${esc(rc.horses[rc.order[0]].n)} won!`:win?`🎉 You Won! +${money(rc.payout-rc.bet)}`:"😱 You Lost!"}</div><div class="opts"><button class="opt green" data-a="racedone">Continue</button></div>`
  :`<p class="rmsg">${rc.pick>=0?`You have ${money(rc.bet)} riding on ${esc(rc.horses[rc.pick].n)} to win.`:"Enjoy the race!"}</p>`;
 return head("Track","")+`<div class="rtrk"><span class="rst">START</span><span class="rfn">FINISH</span><div class="rls">${lanes}</div></div><div class="rnames">${names}</div>${foot}`}
function raceAnim(){if(ui.raceRaf)cancelAnimationFrame(ui.raceRaf);const rc=ui.race;if(!rc||(rc.stage!=="run"&&rc.stage!=="done"))return;
 const loop=()=>{if(ui.race!==rc)return;const ms=rc.stage==="done"?1e5:performance.now()-rc.t0;let fin=true;
  rc.horses.forEach((h,i)=>{const p=racePos(rc,i,ms),tr=document.getElementById("rtr"+i),hs=document.getElementById("rh"+i);if(!tr)return;tr.style.width=p*100+"%";hs.style.left=p*100+"%";if(p<1)fin=false});
  if(rc.stage==="run"&&fin&&ms/1000>Math.max(...rc.T)+.5){raceFinish(rc);save();renderMain();return}
  ui.raceRaf=requestAnimationFrame(loop)};ui.raceRaf=requestAnimationFrame(loop)}
function rollFaces(){if(ui.casino&&ui.casino.game==="roulette")roulAnim();document.querySelectorAll("#mdl [data-roll]").forEach(el=>{const end=Date.now()+ +el.dataset.roll,pool=JSON.parse(el.dataset.pool),fin=el.dataset.final,die=el.classList.contains("die"),setv=v=>{if(die)el.dataset.v=v;else el.textContent=v};
  const iv=setInterval(()=>{if(!el.isConnected){clearInterval(iv);return}if(Date.now()>=end){clearInterval(iv);setv(fin);el.classList.add("land");return}setv(pool[Math.floor(Math.random()*pool.length)])},80)})}
function casinoHtml(cs){const c=C(),seen=ui.caSeen||(ui.caSeen=new Set()),mark=[];let T=0;
 const fresh=k=>{if(seen.has(k))return false;mark.push(k);return true};
 // Deal order: you, dealer, you, dealer... each card flies in from the shoe; the hole card flips over when revealed.
 const sched={};{let t=0;const rv=cs.game==="blackjack"&&cs.phase!=="play"&&seen.has(cs.round+"d1")&&!seen.has(cs.round+"d1f");if(rv){sched.d1=0;t=.6}
  const n=Math.max((cs.p||[]).length,(cs.d||[]).length);for(let i=0;i<n;i++)for(const w of["p","d"]){if(rv&&w==="d"&&i===1)continue;const k=cs.round+w+i;if(!seen.has(k)&&!seen.has(k+"f")){sched[w+i]=t;t+=.3}}T=t+.35}
 const card=(r,i,w)=>{const kk=cs.round+w+i+"f",k=cs.round+w+i,face=`${"♥♦".includes(CARD_SUITS[(r+i)%4])?"red":""}`;
  const isFresh=!seen.has(k)&&!seen.has(kk)||(w==="d"&&i===1&&!seen.has(kk)&&seen.has(k));if(isFresh){mark.push(k,kk)}
  const flip=w==="d"&&i===1&&seen.has(k)&&!seen.has(kk);
  return`<span class="pc ${face} ${isFresh?(flip?"flip":"deal"):""}" ${isFresh?`style="animation-delay:${(sched[w+i]||0).toFixed(2)}s"`:""}>${cardText(r)}<i>${CARD_SUITS[(r+i)%4]}</i></span>`},
  back=(w,i)=>{const k=cs.round+w+i,isFresh=!seen.has(k);if(isFresh)mark.push(k);return`<span class="pc back ${isFresh?"deal":""}" ${isFresh?`style="animation-delay:${(sched[w+i]||0).toFixed(2)}s"`:""}></span>`};
 const hand=(h,hide,w)=>`<div class="hand">${h.map((r,i)=>hide&&i===1?back(w,i):card(r,i,w)).join("")}</div>`;
 let dseq=0;
 // A card that flies in from the shoe (or flips over) once per round; each new card waits for the one before it.
 const mc=(r,cls,s,a)=>{const su=s==null?(r*3)%4:s;let an="";if(a&&fresh(a[0])){const d=dseq;dseq+=a[2]||.32;an=` ${a[1]||"deal"}" style="animation-delay:${d.toFixed(2)}s`}
  return`<span class="pc ${"♥♦".includes(CARD_SUITS[su])?"red":""} ${cls||""}${an}">${r14(r)}<i>${CARD_SUITS[su]}</i></span>`};
 const bk=(a)=>{let an="";if(a&&fresh(a[0])){const d=dseq;dseq+=.32;an=` deal" style="animation-delay:${d.toFixed(2)}s`}return`<span class="pc back${an}"></span>`};
 const bal=`<div class="cbal">Cash <b>${money(c.money)}</b> · Session <b class="${cs.net>=0?"up":"dn"}">${cs.net>=0?"+":"−"}${money(Math.abs(cs.net))}</b></div>`;
 let body="",btns="";const play=cs.phase==="play"||cs.phase==="pick";
 if(cs.phase==="bet"){const mx=c.money,mn=Math.min(10,mx);if(!(ui.caBet>=mn&&ui.caBet<=mx))ui.caBet=Math.max(mn,Math.min(mx,cs.bet||100));
  body=`<p class="cmsg">How much do you want to bet?</p>`+(cs.game==="craps"?crapsTable(cs,fresh,()=>{})+`<div class="lbl">Tap the Pass line or Don't pass bar, then set your bet</div>`:"")
   +`<div class="bets"><div class="bamt" id="bamt">${money(ui.caBet)}</div><input type="range" id="betsl" min="0" max="1000" value="${betPos(ui.caBet,mn,mx)}" data-mn="${mn}" data-mx="${mx}"><div class="brange"><span>${money(mn)}</span><span>${money(mx)}</span></div><div class="bq"><button data-a="caq" data-x="min">Min</button><button data-a="caq" data-x="quarter">¼</button><button data-a="caq" data-x="half">½</button><button data-a="caq" data-x="max">All in</button></div></div>`;
  btns=`<button class="opt" id="bplace" data-a="cabetsl">Place bet · ${money(ui.caBet)}</button>`}
 else if(cs.game==="blackjack"){const hide=cs.phase==="play";body=`<div class="lbl">Dealer${hide?"":" · "+handTotal(cs.d)}</div>${hand(cs.d,hide,"d")}<div class="lbl">You · ${handTotal(cs.p)} · bet ${money(cs.bet)}</div>${hand(cs.p,false,"p")}`;
  if(cs.phase==="play")btns=`<button class="opt" data-a="caact" data-x="hit">Hit</button><button class="opt" data-a="caact" data-x="stand">Stand</button>`+(cs.p.length===2&&c.money>=cs.bet*2?`<button class="opt" data-a="caact" data-x="double">Double down</button>`:"")}
 else if(cs.game==="craps"){body=crapsTable(cs,fresh,t=>{T=Math.max(T,t)})+(cs.phase==="bet"?"":`<div class="lbl">${cs.pick==="dont"?"Don't pass":"Pass line"} · bet ${money(cs.bet)} · ${cs.point?"Point is "+cs.point:"Come-out roll"}</div>`);
  if(cs.phase==="play")btns=`<button class="opt" data-a="caact" data-x="roll">Roll the dice</button>`}
 else if(cs.game==="roulette"){const sel=ui.caPick,ro=cs.phase==="pick";if(ro)ui.caR=null;
  if(cs.spin&&fresh(cs.round+"s"))T=3.7;
  body=wheelSvg()+`<div class="lbl">${ro?(sel?`Bet ${money(cs.bet)} on ${rLabel(sel)}`:"Tap the table to place your bet"):`Bet ${money(cs.bet)} on ${rLabel(sel)}`}</div>`+rTable(cs,sel,T);
  if(ro)btns=sel?`<button class="opt" data-a="rlock">Lock in bet · pays ${rPays(sel)}:1</button>`:""}
 else if(cs.game==="slots"){const rdy=cs.phase==="ready",sf=!rdy&&fresh(cs.round+"r");if(sf)T=2;body=`<div class="reels-wrap"><div class="reels">${(rdy?["❔","❔","❔"]:cs.reels).map((r,i)=>sf?`<span class="roll" data-roll="${900+i*450}" data-pool='${JSON.stringify(SLOT_SYMS.map(x=>x[0]))}' data-final="${r}">❔</span>`:`<span>${r}</span>`).join("")}</div><div class="lever${sf?" pull":""}"><i></i></div></div><div class="lbl">Bet ${money(cs.bet)}</div>`;
  if(rdy)btns=`<button class="opt" data-a="caact" data-x="pull">Pull the lever</button>`}
 else if(cs.game==="highlow"){const pl=cs.phase==="play";body=`<div class="lbl">Bet ${money(cs.bet)} · streak ${cs.streak}${cs.streak?" · pays "+(cs.mult).toFixed(2)+"×":""}</div><div class="hand">${cs.hist.slice(-2).map(r=>mc(r,"dim")).join("")}${mc(cs.cur,"big",null,[cs.round+"h"+cs.hist.length,cs.hist.length?"flip":"deal",.3])}</div>`;T=Math.max(T,dseq+.3);
  if(pl)btns=`<button class="opt" data-a="caact" data-x="higher"${cs.cur>=14?" disabled":""}>Higher</button><button class="opt" data-a="caact" data-x="lower"${cs.cur<=2?" disabled":""}>Lower</button>`+(cs.streak?`<button class="opt ghost" data-a="caact" data-x="cash">Cash out · +${money(Math.max(1,Math.round(cs.bet*(cs.mult-1))))}</button>`:"")}
 else if(cs.game==="shuffle"){const dn=cs.phase==="done",FC=["J♠","Q♥","4♣"];
  body=`<div class="lbl" id="shlbl">${dn?"Bet "+money(cs.bet):"Watch the queen…"}</div><div class="shuf" id="shuf">${[0,1,2].map(i=>{const q=dn?cs.q:cs.q0,face=dn||i===cs.q0;return`<button class="sc${dn||cs.shufStarted?"":" face"}${dn&&i===cs.pk?" pk":""}" data-slot="${i}" style="left:${i*33.33}%" ${dn?"disabled":'data-a="caact" data-x="pick|'+i+'"'}><span class="sf${i===q?" q":""}">${i===q?"Q♥":i===0?"J♠":"4♣"}</span><span class="sbk"></span></button>`}).join("")}</div>`}
 else if(cs.game==="keno"){const sel=ui.caKeno||(ui.caKeno=[]),dn=cs.phase==="done",dT=dn&&fresh(cs.round+"k");if(dT)T=cs.draw.length*.09+.5;
  body=`<div class="lbl">${dn?"Bet "+money(cs.bet)+" · "+cs.hits+" hits":"Mark 10 numbers · "+sel.length+"/10"}</div><div class="keno">${[...Array(80).keys()].map(k=>{const n=k+1,di=dn?cs.draw.indexOf(n):-1,mine=dn?cs.mine.includes(n):sel.includes(n);return`<button class="kn${mine?" on":""}${di>=0?(mine?" hit":" dr"):""}"${di>=0&&dT?` style="animation-delay:${(di*.09).toFixed(2)}s"`:""}${dn?" disabled":` data-a="kn" data-x="${n}"`}>${n}</button>`}).join("")}</div>`;
  if(!dn)btns=`<button class="opt sm" data-a="kq">Quick pick</button><button class="opt sm" data-a="kc">Clear</button><button class="opt" data-a="caact" data-x="draw|${sel.join()}"${sel.length===10?"":" disabled"}>Draw the numbers</button>`}
 else if(cs.game==="holdem"){const dn=cs.phase==="done",vis=dn&&cs.reveal?5:[0,3,4,5][Math.min(cs.stage,3)],rv=!!cs.reveal;
  const o0=cs.round+"o",m0=mc(cs.me[0][0],"",cs.me[0][1],[cs.round+"m0","deal"]),b0=bk([o0+"b0"]),m1=mc(cs.me[1][0],"",cs.me[1][1],[cs.round+"m1","deal"]),b1=bk([o0+"b1"]),back=[b0,b1],mine=[m0,m1];
  body=`<div class="lbl">Dealer</div><div class="hand">${cs.opp.map(([r,s],i)=>rv?mc(r,"",s,[cs.round+"or"+i,"flip",.25]):back[i]).join("")}</div><div class="lbl">Board</div><div class="hand">${[0,1,2,3,4].map(i=>i<vis?mc(cs.board[i][0],"",cs.board[i][1],[cs.round+"b"+i,"deal",.3]):'<span class="pc slot"></span>').join("")}</div><div class="lbl">You · stake ${money(cs.bet*cs.mult)}</div><div class="hand">${mine.join("")}</div>`;T=Math.max(T,dseq+.3);
  if(cs.phase==="play")btns=`<button class="opt" data-a="caact" data-x="fold">Fold</button><button class="opt" data-a="caact" data-x="call">${["See the flop","See the turn","See the river","Showdown"][cs.stage]}</button>`+(cs.mult===1&&c.money>=cs.bet*2?`<button class="opt ghost" data-a="caact" data-x="raise">Raise · double the stake</button>`:"")}
 else if(cs.game==="sports"||cs.game==="fights"){const fi=cs.game==="fights",dn=cs.phase==="done",r=cs.res;
  if(!dn)body=cs.games.map((g,i)=>`<div class="mm"><button data-a="caact" data-x="pick|${i}a"><b>${esc(g.a)}</b><small>pays ${g.payA.toFixed(2)}×</small></button><i>vs</i><button data-a="caact" data-x="pick|${i}b"><b>${esc(g.b)}</b><small>pays ${g.payB.toFixed(2)}×</small></button></div>`).join("");
  else{const g=cs.games[r.i],wn=r.aWins?g.a:g.b;if(fresh(cs.round+"m"))T=fi?r.rounds*.7+.4:2.2;
   if(!fi){const sum=z=>z.reduce((p,x)=>p+x,0);body=`<div class="lbl">You backed ${esc(r.side==="a"?g.a:g.b)} · bet ${money(cs.bet)}</div><table class="sbd"><tr><td></td>${[1,2,3,4].map(q=>`<th>${q}</th>`).join("")}<th>T</th></tr>${[[g.a,r.A],[g.b,r.B]].map(([n,z])=>`<tr><td class="tn">${esc(n)}</td>${z.map((v,q)=>`<td class="rv" style="animation-delay:${(q*.45).toFixed(2)}s">${v}</td>`).join("")}<td class="rv tot" style="animation-delay:1.9s">${sum(z)}</td></tr>`).join("")}</table>`}
   else{const L=[];for(let k=1;k<=r.rounds;k++)L.push(k===r.rounds&&r.ko?`Round ${k}: ${esc(wn)} ends it!`:`Round ${k}: ${["Both trade heavy shots.","Jabs and footwork, nobody blinks.","A big swing lands clean.","Clinch after clinch.","The crowd is on its feet."][(k+r.i)%5]}`);
    body=`<div class="lbl">You backed ${esc(r.side==="a"?g.a:g.b)} · bet ${money(cs.bet)}</div><div class="fr">${L.map((t,k)=>`<p class="rv" style="animation-delay:${(k*.7).toFixed(2)}s">${t}</p>`).join("")}</div>`}}}
 const dl=T?` style="animation-delay:${T.toFixed(2)}s"`:"",dc=T?" lock":"";if(mark.length||T){const ks=mark.slice();setTimeout(()=>ks.forEach(k=>seen.add(k)),T*1000+400);ui.caT=T}
 const msg=cs.msg?`<p${dl} class="cmsg${dc} ${cs.phase==="done"?(cs.last>0?"win":cs.last<0?"lose":""):""}">${esc(cs.msg)}</p>`:"";
 if(cs.phase==="done")btns=(c.money>=1&&c.money>=cs.bet?`<button class="opt" data-a="caagain">${cs.game==="slots"?"Spin again":cs.game==="keno"?"Same numbers":"Play again"} · ${money(cs.bet)}</button>`:"")+`<button class="opt" data-a="cachange">Change bet</button>`;
 const x="";
 return`<div class="ttl"><span class="evi">${svg("dice")}</span><h2 id="mdt">${esc(cs.name)}</h2></div>${bal}${cs.phase==="bet"?`<p class="chelp">${CASINO_HELP[cs.game]||""}</p>`:""}<div class="cbody">${body}</div>${msg}<div class="opts${dc}"${dl}>${btns}${cs.phase==="done"||cs.phase==="bet"?`<button class="opt ghost" data-a="caleave">Leave the table</button>`:""}</div>`}
const CARD_SUITS=["♠","♥","♦","♣"];
const r14=r=>({11:"J",12:"Q",13:"K",14:"A"})[r]||r;
function mcard(r,_d,cls,s){const su=s==null?(r*3)%4:s;return`<span class="pc ${"♥♦".includes(CARD_SUITS[su])?"red":""} ${cls||""}">${r14(r)}<i>${CARD_SUITS[su]}</i></span>`}
/** Shrink a popup just enough that all of it fits the visible screen (short phones, browser bars, split screen). Past the limit it scrolls instead. */
function fitPop(){const m=$("mdl");if(!m||$("modal").hidden)return;m.style.zoom="";const room=innerHeight-16,h=m.offsetHeight;if(h>room)m.style.zoom=Math.max(ui.casino&&m.classList.contains("casino")?.45:.6,room/h).toFixed(3)}
window.addEventListener("resize",fitPop);document.fonts?.ready.then(fitPop);
/** Three-card shuffle: show the queen, flip the cards, then swap slots while the player watches. */
function shufAnim(){const cs=ui.casino;if(!cs||cs.game!=="shuffle"||cs.phase!=="pick"||cs.shufStarted)return;const w=$("shuf");if(!w)return;cs.shufStarted=true;ui.caBusy=true;
 const cards=[...w.querySelectorAll(".sc")],slot=[0,1,2],lbl=$("shlbl");
 setTimeout(()=>{if(!w.isConnected)return;cards.forEach(e=>e.classList.remove("face"));let i=0;const step=()=>{if(!w.isConnected)return;if(i>=cs.swaps.length){ui.caBusy=false;if(lbl)lbl.textContent="Where's the queen? Tap a card.";return}
   const[a,b]=cs.swaps[i++],ca=slot.indexOf(a),cb=slot.indexOf(b);slot[ca]=b;slot[cb]=a;cards[ca].style.left=b*33.33+"%";cards[cb].style.left=a*33.33+"%";cards[ca].dataset.slot=b;cards[cb].dataset.slot=a;cards[ca].dataset.x="pick|"+b;cards[cb].dataset.x="pick|"+a;setTimeout(step,300)};step()},1300)}
function fightAfter(r,b,n){if(r&&r.done){if(r.hits)ui.hits=r.hits;const t=newLogText(n),m=outcomeModal({m:t},b,"Fight");m.title=r.draw?"It fizzled out":r.win?"You won!":"You lost";m.tone=r.draw?"":r.win?"yes":"no";ui.modal=m}save();renderMain()}
function setStatDelta(L){ui.statDelta=Object.fromEntries((L||[]).map(b=>[b.l,b.d]))}
function out(r){if(r.changes&&!r.ask)setStatDelta(r.changes);if(r.race){ui.race=r.race;ui.modal=null;ui.buy=null;renderMain();return}if(r.loan){ui.loan=r.loan;ui.modal=null;ui.buy=null;renderMain();return}if(r.casino){ui.casino=r.casino;ui.modal=null;ui.buy=null;renderMain();return}if(r.ask){ui.buy=r.ask;ui.modal=null;if(r.ask.ctx?.act==="gift")save();renderMain();return}if(r.exam){ui.exam=r.exam;ui.modal=null;ui.buy=null;ui.pro=null;renderMain();return}ui.exam=null;ui.upg=null;ui.buy=null;ui.pro=null;ui.out=r;ui.modal=r.modal||null;ui.confirm=null;if(r.ok)save();renderMain()}
async function doAnything(){const c=C(),inp=$("anyin"),text=(inp?inp.value:"").trim();ui.draft=text;
 if(!text){out(R("Type what you want to do first.",false));return}
 if(S.pending){out(R("Decide on the event first.",false));return}
 ui.busy=true;ui.out=null;renderMain();const lifeAt=c.age,who=c;
 let res=null,err=null;
 try{res=await ui.sample.json(anythingPrompt(text),{modelTier:"quick"})}catch(e){err=e}
 ui.busy=false;
 if(C()!==who||C().age!==lifeAt||!C().alive){renderMain();return}
 if(err){if(err.code==="not_granted"){ui.sample=null;ui.stack=ui.stack.filter(x=>x.id!=="anything")}
  out(R(err.code==="rate_limited"?"The storyteller needs a breather. Try again in a bit.":err.code==="not_granted"?"Free-form actions need permission to ask Claude.":"That didn't work. Try again.",false));return}
 const r=applyAnything(res,text);
 if(r.ok){ui.draft=""}
 out(r)}
function rollForm(){const g=ch(.5)?"male":"female",k=pick(Object.keys(COUNTRIES));return{first:fname(g,k),last:lname(k),gender:g,country:k,city:pick(COUNTRIES[k]),wealth:"",view:"baby",auto:true}}
function openSetup(){ui.setup=true;ui.form=rollForm();ui.stack=[];ui.confirm=null}
function readForm(){const F=ui.form;if(!F||!$("fn"))return;if($("fn").value!==F.first||$("ln").value!==F.last)F.auto=false;F.first=$("fn").value;F.last=$("ln").value}
const logCount=()=>S.log.reduce((n,y)=>n+y.e.length,0);
function newLogText(n){const all=[];S.log.forEach(y=>y.e.forEach(e=>all.push(e[0])));return all.slice(n).join("\n")}
const split=x=>{const i=String(x).indexOf("|");return i<0?[x,""]:[x.slice(0,i),x.slice(i+1)]};
const H={
 lovesearch:x=>out(loveSearch(x)),
 age:()=>{if(!S.pending&&C().alive)undoPush();const before=clone(C()),oldFame=fame();NOTICES.length=0;ageUp();setStatDelta(statChanges(before,C(),oldFame));ui.out=null;ui.why=null;ui.mq=C().alive?NOTICES.splice(0):[];ui.modal=ui.mq.shift()||null;save();renderMain()},
 mopick:x=>{const p=S.pending;if(!p||p.kind!=="moveout"||p.sel===+x)return;p.sel=+x;renderMain()},
 moconfirm:()=>{const p=S.pending;if(!p||p.kind!=="moveout")return;const k=p.choices.some(o=>o.i===p.sel)?p.sel:0;H.choose(String(k))},
 speechgo:()=>{const p=S.pending;if(!p||p.kind!=="award"||p.step!==2)return;p.sl=[0,1,2].map(i=>+$("sp"+i).value);H.choose("0")},
 surprise:()=>{const p=S.pending;if(!p)return;const ok=p.choices.filter(x=>x.ok);if(ok.length)H.choose(String(ok[Math.floor(Math.random()*ok.length)].i))},
 choose:x=>{if(S.pending&&S.pending.kind==="grad"){const to=(S.pending.id==="gradc"?["education","jobs",null]:["education","jobs","military",null])[+x];choose(+x);ui.modal=null;save();renderMain();if(to)push(to);return}
  const dr=S.pending&&S.pending.kind==="drive"&&+x===0;if(dr){S.pending=null;ui.modal=null;save();out(runAct("license"));return}const b=clone(C()),f=fame(),n=logCount();choose(+x);const changes=statChanges(b,C(),f);setStatDelta(changes);const t=newLogText(n);
  if(t&&C().alive){const m=outcomeModal({m:t},b,"Age "+C().age,changes);if(m.title==="Age "+C().age)m.title="Moving on";if(S.verdict){m.kicker=S.verdict.kicker||"Justice";m.title=S.verdict.title;m.tone=S.verdict.tone;if(S.verdict.rows)m.rows=S.verdict.rows;if(S.verdict.meters)m.meters=S.verdict.meters;m.art=S.verdict.art;if(S.verdict.icon)m.icon=S.verdict.icon}if(S.verdict||!S.pending||!["lawyer","plea","carpet","award","pressTour"].includes(S.pending.kind))ui.modal=m}S.verdict=null;
  save();renderMain()},
 tab:x=>{const c=C();if(c.prison&&c.alive&&JAIL_TABS.includes(x)){ui.modal={kicker:"Inmate",title:"You're in prison",tone:"no",art:"handcuffs",
  body:`Your ${TAB_NAMES[x].toLowerCase()} will have to wait until you're out. ${c.prison.left>=60?"You're serving life.":`${c.prison.left} year${c.prison.left===1?"":"s"} left.`} Everything you can do inside is under Prison.`};renderMain();return}
  ui.stack=[{id:x}];ui.out=null;ui.confirm=null;ui.menu=null;ui.favEdit=false;renderMain();$("pgbody").scrollTop=0},
 go:x=>{const[id,arg]=split(x);push(id,arg||undefined)},
 wr:x=>{ui.buy=null;if(x==="cancel"){renderMain();return}const r=writeAct(x);if(r.ok||r.ask)save();out(r)},
 fameact:x=>{ui.buy=null;if(x==="cancel"){renderMain();return}out(fameAction(x))},
 dir:x=>{const f=ui.buy?.form||[],v={};for(const q of f)for(let j=0;j<(q.type==="split"?q.items.length:1);j++){const k=q.type==="split"?q.id+j:q.id,e=document.getElementById(k);if(e)v[k]=e.dataset&&e.dataset.mn?betFromPos(e.value,+e.dataset.mn,+e.dataset.mx):e.value}ui.buy=null;if(x==="cancel"){renderMain();return}const r=dirAction(x,v),t=top();
  if(r.page){ui.stack=[{id:"work"},{id:"director"},{id:"dirscripts2"},{id:r.page,arg:r.arg}];$("pgbody").scrollTop=0}else if(t?.id==="dirscript"&&!C().dir?.proj&&!dirScript(t.arg)){ui.stack.pop();$("pgbody").scrollTop=0}
  if(r.started||t?.id==="dirscripts"&&C().dir?.proj){ui.stack=[{id:"work"},{id:"director"}];$("pgbody").scrollTop=0}else if(t?.id==="dirpart"&&/^(offer|self|fire)/.test(x)&&!r.ask&&r.ok&&/^(offer|self\|\d\|1|fireDo)/.test(x)&&(x.startsWith("fire")||C().dir?.proj?.cast[+t.arg]?.a)){ui.stack.pop();$("pgbody").scrollTop=0}
  if(r.ok||r.ask)save();out(r)},
 biz:x=>{const f=ui.buy?.form||[],v={};for(const q of f){const e=document.getElementById(q.id);if(e)v[q.id]=e.dataset&&e.dataset.mn?betFromPos(e.value,+e.dataset.mn,+e.dataset.mx):e.value}ui.buy=null;if(x==="cancel"){renderMain();return}const had=!!C().biz,r=bizAction(x,v);if(had!==!!C().biz){ui.stack=C().biz?[{id:"work"},{id:"biz"}]:[{id:"work"}];$("pgbody").scrollTop=0}if(r.ok||r.ask)save();out(r)},
 casting:x=>{ui.buy=null;if(x==="cancel"){renderMain();return}const was=activeProduction(),r=actorAction(x);const top=ui.stack[ui.stack.length-1];if(top?.id==="project"&&!(top.arg==="tv"?C().actor?.show:C().actor?.film))ui.stack.pop();if(r.ok&&!was&&activeProduction()){ui.stack=[{id:"work"},{id:"actor"}];$("pgbody").scrollTop=0}if(r.ask)save();out(r)},
 erchoice:x=>{ui.buy=null;if(x==="cancel")renderMain();else out(runAct("er",x))},
 kidpay:x=>{const q=x.split("|");ui.buy=null;if(q[0]==="cancel"){renderMain();return}KIDPAY=q[0];try{out(runAct(q[1],q.slice(2).join("|")||undefined))}finally{KIDPAY=null}},
 petopen:x=>{ui.buy=petInfo(x);renderMain()},petbuy:x=>{ui.buy=null;out(act(5,()=>petBuy(x)))},
 back:()=>{ui.stack.pop();ui.out=null;ui.confirm=null;ui.menu=null;ui.favEdit=false;renderMain()},
 whyopen:x=>{ui.stack=[{id:"me"}];ui.out=null;ui.why=x;renderMain()},
 why:x=>{ui.why=ui.why===x?null:x;renderMain()},
 okmodal:()=>{ui.modal=(ui.mq&&ui.mq.shift())||null;renderMain()},
 noop:()=>{},
 favedit:()=>{ui.favEdit=!ui.favEdit;renderMain()},
 fav:x=>{const i=S.fav.indexOf(x);if(i>=0)S.fav.splice(i,1);else if(S.fav.length<8)S.fav.push(x);save();renderMain()},
 menu:x=>{ui.menu=ui.menu===x?null:x;ui.out=null;renderMain()},
 do:x=>{const[id,arg]=split(x);if(id==='adopt'&&!arg){const st=adoptStop();if(st)return out(R(st,false));adoptOffers();ui.adopt=true;renderMain();return}out(runAct(id,arg||undefined))},
 adoptgo:()=>{const v=$('adsel').value;ui.adopt=false;out(runAct('adopt',v))},adoptclose:()=>{ui.adopt=false;renderMain()},
 bet:x=>{const[id,rest]=split(x);out(runAct(id,rest))},
 habit_diet:x=>out(lifestyleAct("diet",x)),habit_exercise:x=>out(lifestyleAct("exercise",x)),habit_sleep:x=>out(lifestyleAct("sleep",x)),habit_drink:x=>out(lifestyleAct("drink",x)),habit_smoke:x=>out(lifestyleAct("smoke",x)),
 rent:x=>out(moneyAct(rentHome,x)),buy:x=>{const[k,m]=x.split("|");out(moneyAct(buyHome,k,m==="c"))},movehome:()=>out(moneyAct(moveHome)),
 car:x=>out(moneyAct(buyCar,x)),sellcar:()=>out(moneyAct(sellCar)),repair:()=>out(moneyAct(repairCar)),sellitem:x=>out(moneyAct(sellItem,x)),
 invest:x=>out(moneyAct(invest,x)),withdraw:()=>out(moneyAct(withdraw)),payloan:x=>out(moneyAct(payLoan,x)),city:x=>out(moneyAct(moveCity,x)),
 crime:x=>{const K=CRIMES.find(k=>k.id===x);if(K&&C().age<K.minAge)return out(R("You're too young for that.",false));
  if(hasTargets(x)){ui.cf=crimeForm(x);ui.out=null;ui.modal=null;return renderMain()}out(crimeAct(x))},
 cfclose:()=>{ui.cf=null;renderMain()},
 prison:x=>out(prisonAct(x)),surrender:()=>out(moneyAct(surrender)),
 psent:()=>{if(!C().prison)return;ui.modal=sentenceModal();renderMain()},
 pjob:x=>out(act(0,()=>prisonJob(x))),pquit:()=>out(act(0,quitPrisonJob)),pgang:x=>out(act(0,()=>joinGang(x))),pleave:()=>out(act(0,leaveGang)),
 pletter:x=>out(act(0,()=>prisonLetter(x))),
 inm:x=>{const[id,k]=x.split("|");const r=act(k==="attack"?0:5,()=>inmateAct(id,k));if(r.ok&&k==="attack"){ui.stack=[];ui.fmv=null}out(r)},
 riot:()=>{const r=riotPrompt();if(!r.ok)return out(r);ui.out=null;save();renderMain()},
 rdir:x=>riotDir(x),
 cfgo:()=>{const f=ui.cf;if(!f)return;const ti=+$("cft").value,ex={};for(const x of f.extra)ex[x.key]=+$("cfx_"+x.key).value;ui.cf=null;out(crimeCommit(f,ti,ex))},
 anything:()=>{doAnything()},
 studyHard:()=>out(studyHard()),skip:()=>out(skipClass()),enroll:x=>{const[k,m]=split(x);out(enrollProgram(k,m))},exam:()=>out(exam()),
 harder:()=>out(workHarder()),promo:()=>out(promo()),retire:()=>out(retire()),apply:x=>out(applyJob(x)),
 ask:x=>{ui.confirm=x;renderMain()},cancel:()=>{ui.confirm=null;ui.menu=null;renderMain()},
 yes:x=>{if(x==="quit")return out(quit());if(x==="dropout")return out(dropOut());if(x==="breakup")return out(interact("breakup",top().arg));if(x==="evict"){ui.confirm=null;return out(interact("evict",top().arg))}if(x==="sellhome")return out(moneyAct(sellHome))},
 interact:x=>{if(x==="propose"){ui.pro={id:top().arg};renderMain();return}if(FORM_ACTS.includes(x)){const r=personForm(x,top().arg);if(r){out(r);return}}out(interact(x,top().arg))},
 pact:x=>{const b=ui.buy;if(!b||!b.ctx)return;const v={};for(const f of b.form||[]){const e=document.getElementById(f.id);v[f.id]=e?(e.dataset&&e.dataset.mn?betFromPos(e.value,+e.dataset.mn,+e.dataset.mx):e.value):null}ui.buy=null;out(personDo(b.ctx.act,b.ctx.id,x,v,b.ctx))},
 racego:()=>{const e=raceGo(ui.race);if(e)ui.race.msg=e;save();renderMain()},racebet:()=>{const rc=ui.race,v=$("rhorse");const e=raceBet(rc,v?v.value:0,rc.bet);if(e)rc.msg=e;save();renderMain()},racewatch:()=>{raceWatch(ui.race);renderMain()},raceclose:()=>{ui.race=null;renderMain()},racedone:()=>{ui.race=null;save();renderMain()},
 loansopen:()=>out(loanAsk()),loanclose:()=>{ui.loan=null;renderMain()},loando:()=>{const L=ui.loan,r=takeLoan(L.amt,L.yrs);if(r.ok)ui.loan=null;out(r)},loanpay:x=>out(loanPayoffAsk(x)),loanact:x=>{const[k,i]=split(x);ui.buy=null;out(loanPayoff(k,i))},
 ddt:x=>ddToggle(x),ddp:x=>ddPick(x),
 casino:x=>out(casinoOpen(x)),
 cabet:x=>{const e=casinoBet(ui.casino,x);if(e)ui.casino.msg=e;save();renderMain()},
 cabetsl:()=>{const e=casinoBet(ui.casino,ui.caBet);if(e)ui.casino.msg=e;ui.caPick=null;save();renderMain()},
 caq:x=>{const cs=ui.casino,c=C(),mn=Math.min(10,c.money);ui.caBet=x==="min"?mn:x==="max"?c.money:Math.max(mn,betFromPos(betPos(Math.round(c.money*(x==="half"?.5:.25)),mn,c.money),mn,c.money));renderMain()},
 rpick:x=>{ui.caPick=x;renderMain()},
 rlock:()=>{const cs=ui.casino,k=ui.caPick;if(!k)return;const e=casinoAct(cs,"pick",k);if(e)cs.msg=e;else if(cs.spin)roulStart(cs.spin.n);save();renderMain()},
 kn:x=>{const s=ui.caKeno||(ui.caKeno=[]),n=+x,i=s.indexOf(n);if(i>=0)s.splice(i,1);else if(s.length<10)s.push(n);renderMain()},
 kq:()=>{const s=[];while(s.length<10){const n=ri(1,80);if(!s.includes(n))s.push(n)}ui.caKeno=s.sort((a,b)=>a-b);renderMain()},
 kc:()=>{ui.caKeno=[];renderMain()},
 caact:x=>{const cs=ui.casino,[a,arg]=split(x);let e=null;if(cs.game==="shuffle"&&ui.caBusy)return;if(a==="line"){cs.pick=arg}else if(a==="pick"&&arg==="num"){const v=document.getElementById("rnum"),n=Math.round(+(v&&v.value));if(!v||v.value===""||!(n>=0&&n<=36))e="Type a number from 0 to 36 first.";else e=casinoAct(cs,"pick","n"+n)}else e=casinoAct(cs,a,arg);if(e)ui.casino.msg=e;save();renderMain()},
 lotbuy:x=>{ui.buy=null;if(x==="0"){renderMain();return}out(lotteryBuy(x))},
 caagain:()=>{casinoAgain(ui.casino);save();renderMain()},
 cachange:()=>{ui.casino.phase="bet";renderMain()},
 caleave:()=>{casinoLeave(ui.casino);ui.casino=null;ui.caSeen=null;ui.caPick=null;ui.caR=null;ui.caKeno=null;ui.caShufRound=0;ui.caBusy=false;save();renderMain()},
 exclose:()=>{ui.exam=null;renderMain()},
 exans:x=>{const e=ui.exam;if(+x===e.qs[e.i].a)e.right++;e.i++;if(e.i<e.qs.length){renderMain();return}const r=runAct(e.act,e.right+"/"+e.qs.length);ui.exam=null;out(r)},
 closepro:()=>{ui.pro=null;renderMain()},
 fightgo:()=>{const b=clone(C()),n=logCount(),r=fightMove(ui.fmv);fightAfter(r,b,n)},
 tripopen:x=>{ui.trip={kind:x,opts:x==="vacation"?tripSample():null};renderMain()},tripclose:()=>{ui.trip=null;renderMain()},tripgo:()=>{const k=ui.trip.kind,a=$("tp1").value,b=$("tp2").value;ui.trip=null;out(runAct("vacation",`${k}|${a}|${b}`));renderMain()},
 finopen:()=>{ui.fin=true;renderMain()},finclose:()=>{ui.fin=null;renderMain()},reloclose:()=>{ui.rel=null;renderMain()},reloopen:()=>{const c=C();if(!COUNTRIES[c.country].some(x=>x!==c.city))return out(R(`${c.country} is one city, so there's nowhere else to move inside the country. Try Emigrate.`,true,{title:"Nowhere to move"}));ui.rel={};renderMain()},relogo:()=>{const k=$("rlc")?$("rlc").value:null;ui.rel=null;out(moveCity(k));renderMain()},
 emiclose:()=>{ui.emi=null;renderMain()},emiopen:()=>{ui.emi={};renderMain()},emigo:()=>{const k=$("emc")?$("emc").value:null,kd=$("emk")?$("emk").value:"perm";ui.emi=null;out(emigrate(k,kd));renderMain()},
 doprop:()=>{const id=ui.pro.id,r=+$("prg").value,v=$("pvn").value;const res=proposeTo(id,r,v);out(res)},
 view:x=>{readForm();ui.form.view=x;renderMain()},rerollform:()=>{ui.form=rollForm();renderMain()},
 born:()=>{readForm();const F=ui.form,e=keepLife();if(e)return noRoom(e);newLife(F.first.trim(),F.last.trim(),F.gender,{country:F.country,city:F.city,wealth:F.wealth||null});freshUi();save();renderMain()},
 newlife:()=>{ui.heirPick=false;openSetup();renderMain()},
 undo:()=>{const L=backChoices();if(!L.length)return;ui.back=L[0][0];renderMain()},
 backpick:x=>{ui.back=+x;renderMain()},backclose:()=>{ui.back=null;renderMain()},
 backgo:()=>{const age=C().age-ui.back,st=ui.undoStack||[],i=st.findIndex(e=>e.a===age);if(!ui.back||i<0)return;
  let s;try{s=undoUnpack(st[i])}catch(e){return}s.lid=s.lid||S.lid;S=s;setStatDelta([]);normalize(s);S.rng=(Math.random()*4294967296)|0;S.c.why=factors();
  st.length=i;undoSave();Object.assign(ui,{back:null,modal:null,mq:[],out:null,why:null,buy:null,exam:null,trip:null,rel:null,emi:null,loan:null,race:null,casino:null,pro:null,upg:null,confirm:null,cf:null,ls:null,adopt:false,fin:false,heirPick:false,stack:[],lastLogLen:-1});NOTICES.length=0;save();renderMain()},
 cancelSetup:()=>{ui.setup=false;renderMain()},
 graveok:()=>{ui.graveFor=graveKey();renderMain();$("cover").scrollTop=0},
 heirs:()=>{ui.heirPick=true;renderMain();$("cover").scrollTop=0},heirback:()=>{ui.heirPick=false;renderMain()},
 heir:x=>{const gone=pastInfo(),r=continueAs(x);if(!r.ok)return out(r);PAST=[gone,...PAST].slice(0,PAST_MAX);S.lid=null;writeKey(PAST_KEY,PAST);setStatDelta([]);undoClear();ui.heirPick=false;ui.stack=[];ui.out=null;ui.modal=null;ui.lastLogLen=-1;save();renderMain();$("cover").scrollTop=0},
 quicklife:()=>{const e=keepLife();if(e)return noRoom(e);newLife(null,null,null,{});freshUi();save();renderMain()}};
document.addEventListener("click",ev=>{const b=ev.target.closest("[data-a]");if(!b||b.disabled)return;const f=H[b.dataset.a];if(f)f(b.dataset.x)});
document.addEventListener("input",ev=>{const t=ev.target;if(t.dataset?.split)return splitMove(t);if(t.id==="pf1"&&t.type==="range"){const e=$("pfamt");if(e)e.textContent=money(t.dataset.mn?betFromPos(t.value,+t.dataset.mn,+t.dataset.mx):+t.value)}if(t.id==="lsrent"&&ui.ls){ui.ls.rent=+t.value;$("lsamt").textContent=money(ui.ls.rent);lsNote();return}if(t.id==="rbsl"&&ui.race){const v=betFromPos(t.value,+t.dataset.mn,+t.dataset.mx);ui.race.bet=v;$("rbamt").textContent=money(v);return}if(t.id==="betsl"&&ui.casino){const v=betFromPos(t.value,+t.dataset.mn,+t.dataset.mx);ui.caBet=v;$("bamt").textContent=money(v);$("bplace").textContent="Place bet · "+money(v)}});
document.addEventListener("change",ev=>{const t=ev.target;if(t.id==="emc"&&ui.emi){ui.emi.country=t.value;ui.emi.kind="perm";renderMain();return}if(t.id==="emk"&&ui.emi){ui.emi.kind=t.value;renderMain();return}if(t.id==="fmv"){ui.fmv=t.value;return}if(ui.ls&&/^ls(feat|loc|pet|dep)$/.test(t.id)){ui.ls[t.id.slice(2)]=t.value;lsNote();return}if((t.id==="tp1"||t.id==="tp2")&&ui.trip){tripCostLine();return}if(t.id==="rhorse"&&ui.race){ui.race.pick=+t.value;return}if(t.id==="lnamt"&&ui.loan){ui.loan.amt=+t.value;renderMain()}else if(t.id==="lnterm"&&ui.loan){ui.loan.yrs=+t.value;renderMain()}else if(t.id==="cty"){readForm();ui.form.country=t.value;ui.form.city=pick(COUNTRIES[t.value]);if(ui.form.auto){ui.form.first=fname(ui.form.gender,t.value);ui.form.last=lname(t.value)}renderMain()}else if(t.id==="cit")ui.form.city=t.value;else if(t.id==="gen"){readForm();ui.form.gender=t.value;if(ui.form.auto)ui.form.first=fname(t.value,ui.form.country);renderMain()}else if(t.id==="wlt")ui.form.wealth=t.value;else if(t.id==="fn"||t.id==="ln"){readForm();const n=document.querySelector(".nlname");if(n)n.textContent=((ui.form.first||"")+" "+(ui.form.last||"")).trim()||"Unnamed"}});
document.addEventListener("input",ev=>{if(ev.target.id==="anyin")ui.draft=ev.target.value;else if(ev.target.id==="fn"||ev.target.id==="ln"){readForm();const n=document.querySelector(".nlname");if(n)n.textContent=((ui.form.first||"")+" "+(ui.form.last||"")).trim()||"Unnamed"}});
document.addEventListener("keydown",ev=>{
 if(ui.riot){const d={ArrowUp:"u",ArrowDown:"d",ArrowLeft:"l",ArrowRight:"r",w:"u",s:"d",a:"l",d:"r"}[ev.key];if(d){ev.preventDefault();riotDir(d);return}}
 if(ev.key==="Escape"){if(ui.back)H.backclose();else if(ui.loan&&!ui.modal){ui.loan=null;renderMain()}else if(ui.casino&&ui.casino.phase!=="play"&&ui.casino.phase!=="pick"&&!ui.modal){H.caleave()}else if((ui.buy||ui.pro||ui.exam||ui.upg)&&!ui.modal){ui.buy=null;ui.pro=null;ui.exam=null;ui.upg=null;renderMain()}else if(ui.modal)H.okmodal();else if(ui.stack.length)H.back()}
 if((ev.key===" "||ev.key==="Enter")&&ev.target===document.body&&!ui.stack.length&&!ui.modal&&!S.pending&&!ui.setup&&!ui.busy&&C().alive){ev.preventDefault();H.age()}
 if(ev.key==="Enter"&&ev.target.tagName==="INPUT")H.born();
 if(ev.key==="Enter"&&ev.target.id==="anyin"&&!ev.shiftKey){ev.preventDefault();doAnything()}});

// ---- Currency: the engine writes base dollars; every "$1,234" shown on screen is converted to the country's currency here. ----
const LOCRE=/\$(\d[\d,]*(?:\.\d+)?)([KMB]?)/g,LOCSEEN=new WeakSet();
function locFmt(v,short){const I=CI(),a=Math.abs(v),t=(x,p)=>String(+x.toFixed(p));let b;
 if(short&&a>=1e9)b=t(a/1e9,2)+"B";else if(short&&a>=1e6)b=t(a/1e6,2)+"M";else if(short&&a>=1e5)b=t(a/1e3,0)+"K";else if(short&&a>=1e4)b=t(a/1e3,1)+"K";else b=grp(Math.round(a));
 return I.sym+(/[A-Za-z]$/.test(I.sym)?"\u00A0":I.sym==="$"?"\u2060":"")+b}
function locText(s){const I=CI();if(I.fx===1&&I.sym==="$")return s;return s.replace(LOCRE,(m,n,suf)=>locFmt(parseFloat(n.replace(/,/g,""))*({K:1e3,M:1e6,B:1e9}[suf]||1)*I.fx,!!suf))}
function locNode(n){if(n.nodeType===3){if(!LOCSEEN.has(n)){LOCSEEN.add(n);if(n.nodeValue.indexOf("$")>=0){const v=locText(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}}}
 else if(n.nodeType===1&&n.tagName!=="SCRIPT"&&n.tagName!=="STYLE"){const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);let t;while(t=w.nextNode())locNode(t)}}
if(typeof MutationObserver!=="undefined"){new MutationObserver(ms=>{for(const m of ms){if(m.type==="characterData")locNode(m.target);else m.addedNodes.forEach(locNode)}}).observe(document.body,{childList:true,subtree:true,characterData:true});locNode(document.body)}
// ---- EXTRA_SCREENS ----
try{
 S=load();applySettings();undoLoad();
 if(!S){newLife();ui.blank=true;openSetup()}
 renderMain();
}catch(err){const d=document.createElement("div");d.className="err";d.textContent="Something went wrong: "+err.message;$("app").appendChild(d);console.error(err)}
(async()=>{try{const cl=window.claude;const s=cl&&cl.use?await cl.use("sample"):null;ui.sample=s||null}catch(e){ui.sample=null}
 if(ui.sample===null&&top()&&top().id==="anything")ui.stack.pop();renderMain()})();

// Riot swipes
let riotTouch=null;
document.addEventListener("touchstart",ev=>{if(!ui.riot)return;const t=ev.touches[0];riotTouch={x:t.clientX,y:t.clientY}},{passive:true});
document.addEventListener("touchmove",ev=>{if(ui.riot&&ev.target.closest&&ev.target.closest(".rboard"))ev.preventDefault()},{passive:false});
document.addEventListener("touchend",ev=>{if(!ui.riot||!riotTouch)return;const t=ev.changedTouches[0],dx=t.clientX-riotTouch.x,dy=t.clientY-riotTouch.y;riotTouch=null;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;riotDir(Math.abs(dx)>Math.abs(dy)?(dx>0?"r":"l"):(dy>0?"d":"u"))});
