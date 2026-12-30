// Nobody gets an illness, a family event or a pet event that can't happen at that age.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("fs");
(async()=>{const b=await chromium.launch();try{const dir=process.env.SHOT_DIR||"/tmp",path=dir+"/ages.html",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");
 fs.writeFileSync(path,h.slice(0,i)+";window.EV=s=>eval(s);"+h.slice(i));const p=await b.newPage({viewport:{width:375,height:667},reducedMotion:"reduce"}),errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto("file://"+path);await p.click('[data-a="born"]');const ev=s=>p.evaluate(s=>EV(s),s),json=s=>ev(`JSON.stringify(${s})`).then(JSON.parse);

 // Stressed, unhappy, with every bad habit: the most likely to fall ill. 4,000 tries at every age.
 const first=await json(`(()=>{const F={},c=C(),keep=clone(S);c.stress=95;c.st.mood=5;c.smokeYears=30;c.heavyYears=20;c.habits={...c.habits,diet:"junk",exercise:"none",smoke:true,drink:"heavy"};
  for(let a=1;a<=100;a++){c.age=a;for(let n=0;n<4000;n++){c.conds=[];NEWS=[];yDisease();for(const id of c.conds)F[id]??=a}S.log=clone(keep.log)}NEWS=null;S=keep;return F})()`);
 const min={anxiety:8,depression:10,migraines:10,obesity:12,high_blood_pressure:25,liver_disease:25,lung_cancer:30,heart_disease:30,arthritis:45,dementia:65};
 for(const k in min)assert(first[k]>=min[k]&&first[k]<=min[k]+25,k+" first seen at "+first[k]);console.log("PASS no illness comes too early, and each one can still come",JSON.stringify(first));

 // A small child saved with anxiety by the old version is well again; a grown-up keeps it.
 const load=(age,conds)=>json(`(()=>{const s=clone(S);s.c.age=${age};s.c.conds=${JSON.stringify(conds)};return normalize(s).c.conds})()`);
 assert.deepEqual(await load(1,["anxiety","asthma","depression"]),["asthma"]);assert.deepEqual(await load(30,["anxiety","asthma","depression"]),["anxiety","asthma","depression"]);console.log("PASS old saves of small children lose anxiety, adults keep it");

 // Events about a child, a sibling or a pet
 const who=(id,rel,o)=>ev(`(()=>{const c=C(),k=c.people;c.people=[{id:"q",first:"Test",last:"Person",rel:"${rel}",g:"female",alive:true,close:50,...${JSON.stringify(o)}}];const r=canBind("${rel}","${id}")&&!!bind(["${rel}"],"${id}").ids["${rel}"];c.people=k;return r})()`);
 for(const[id,rel,no,yes]of[["t_sibling_borrow","sibling",2,15],["a_sibling_loan","sibling",9,30],["st_sib_back","sibling",10,28],["c_sibling_fight","sibling",0,6],["a_child_school","child",30,9],["a_child_trouble","child",1,12],["a_child_milestone","child",0,4],["l_kid_pet","child",25,7],["s_birthday","child",3,30],["s_grandkid","child",12,25]]){
  assert.equal(await who(id,rel,{age:no}),false,id+" at "+no);assert.equal(await who(id,rel,{age:yes}),true,id+" at "+yes)}
 for(const id of["l_pet_cuddle","l_pet_chewed","cb_pet_escaped"]){assert.equal(await who(id,"pet",{species:"fish",age:1}),false,id);assert.equal(await who(id,"pet",{species:"dog",age:1}),true,id)}console.log("PASS family and pet events pick someone they can happen to");

 // Activities and meeting friends as a small child
 const says=(age,fn)=>json(`(()=>{const c=C(),a=c.age;c.age=${age};const r=[];for(let i=0;i<80;i++)r.push(${fn}().m);c.age=a;return[...new Set(r)]})()`);
 assert(!(await says(4,"study")).some(t=>/chapter book|times tables/.test(t)));assert((await says(9,"study")).some(t=>/times tables/.test(t)));assert(!(await says(12,"volunteer")).some(t=>/build a house/.test(t)));assert(!(await says(7,"meditate")).some(t=>/yoga|hour/.test(t)));
 const meet=age=>json(`(()=>{const c=C(),a=c.age,q=S.pending;c.age=${age};offerMeet("friend","at school");const r=S.pending.choices.map(x=>x.k);S.pending=q;c.age=a;return r})()`);
 assert(!(await meet(5)).includes("nums"));assert((await meet(14)).includes("nums"));console.log("PASS small children don't do times tables, build houses or swap phone numbers");
 assert.deepEqual(errs,[]);console.log("ALL PASS")}finally{await b.close()}})().catch(e=>{console.error("FAIL",e);process.exit(1)});
