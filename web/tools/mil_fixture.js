// Writes Tests/Fixtures/military.txt: the rank ladders, promotion and mine odds, and the minefield's layouts and solver, from the web game.
// The Swift test works the same cases out and must get the same lines. Run after changing the military in web/src/work.js: node web/tools/mil_fixture.js
const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../..");
const page=fs.readFileSync(root+"/web/dist/index.html","utf8"),code=page.slice(page.indexOf("const CONTENT ="),page.lastIndexOf("try{\n S=load();"));
const ways=code.indexOf("const WAY={}"),swap=(code.slice(0,ways)+code.slice(ways).replace(/Math\.random\(\)/g,"rnd()")).replace(/^function rnd\(\)\{.*$/m,"let FLAT=.5;function rnd(){return FLAT}");
const make=`
{const OUT=[],say=x=>OUT.push(x);let seed=7;const next=n=>{seed=(seed*48271)%2147483647;return seed%n};
newLife("Ana","Reed","female",{country:"United States"});const c=C();c.people=[];c.age=30;
for(const id of Object.keys(MIL_JOB)){const j=JOBS.find(x=>x.id===id);say("job "+id+" "+j.titles.join(",")+" "+MIL_PAY[MIL_JOB[id][1]].join(","))}
for(const m of MIL_MISSIONS)say("mission "+m.join("|"));
for(let t=0;t<250;t++){const first=next(MF_CELLS),mines=[];while(mines.length<MF_MINES){const k=next(MF_CELLS);if(k!==first&&!mfNear(first).includes(k)&&!mines.includes(k))mines.push(k)}
 const open=Array(MF_CELLS).fill(0);mfFlood(mines,open,first);say("field "+first+" "+mines.join(",")+" "+(mfSolvable(mines,first)?1:0)+" "+open.filter(Boolean).length)}
for(const luck of [.02,.12,.31,.5,.67,.88,.97])for(const first of [0,9,27,56,63]){FLAT=luck;say("lay "+luck+" "+first+" "+mfLay(first).join(","))}
FLAT=.5;const ids=Object.keys(MIL_JOB);
for(let t=0;t<400;t++){const id=ids[next(ids.length)],k=MIL_JOB[id][1],J=JOBS.find(x=>x.id===id),a={id,level:next(J.titles.length),yal:next(8),perf:30+next(71),boost:next(2),fit:next(101),smarts:next(101),tours:next(9),health:next(101),mood:next(101),charm:next(101),karma:next(101),stress:next(101)};
 c.st.smarts=a.smarts;c.st.charm=a.charm;c.st.mood=a.mood;c.st.health=a.health;c.st.energy=80;c.karma=a.karma;c.stress=a.stress;c.fit=a.fit;c.mil={tours:a.tours,medals:[],log:[]};
 c.job={id,titles:J.titles,level:a.level,yal:a.yal,perf:a.perf,boost:!!a.boost,sector:"military",salary:30000,years:5,emp:"x",partTime:false};const j=c.job;
 say("odds "+[a.id,a.level,a.yal,a.perf,a.boost,a.fit,a.smarts,a.tours,a.health,a.mood,a.charm,a.karma,a.stress].join(" ")+" = "+[milOdds(j).toFixed(6),milDeathOdds().toFixed(6),milPay(j),milDetectors(j),milTime(j)].join(" "))}
for(const [b,o] of Object.entries(MIL_OLD))for(const [title,at] of Object.entries(o)){const id=b,J=JOBS.find(x=>x.id===id);const short=Object.keys(o);
 c.job={id,titles:short,level:short.indexOf(title),sector:"military",salary:1000,years:3,yal:0,perf:60,emp:"x",partTime:false};milFix();say("old "+id+" "+title+" = "+c.job.level+" "+c.job.salary)}
return OUT}`;
const noop=()=>{},window={addEventListener:noop},el={},document={getElementById:()=>el,querySelector:()=>null,addEventListener:noop,createElement:()=>el,body:el,documentElement:el};
const out=new Function("window","document","localStorage","navigator","location","matchMedia",swap+"\n"+make)(window,document,{getItem:()=>null,setItem:noop,removeItem:noop},{},{search:""},()=>({matches:false,addEventListener:noop}));
fs.writeFileSync(root+"/Tests/Fixtures/military.txt",out.join("\n")+"\n");console.log(out.length+" lines");
