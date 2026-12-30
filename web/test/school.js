const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,ageUp,top,renderMain,schoolPeople,enrollProgram,interact,push};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"sc.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"sc.html");await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');await pg.waitForTimeout(150);
const r=await pg.evaluate(()=>{const c=__T.C(),S=__T.S(),o={};
 c.age=18;c.ed.stage="finished";c.ed.diploma=true;c.st.smarts=40;c.ed.grades=60;S.pending=null;c.st.energy=100;
 let ok=0;for(let k=0;k<20;k++){c.ed.stage="finished";c.ed.program=null;c.job=null;const x=__T.enrollProgram("university","Business");if(c.ed.stage==="college")ok++}
 o.accepted=ok;
 c.ed.stage="college";c.ed.program="university";c.ed.school="Test U";c.ed.year=0;c.ed.years=4;
 const sp=__T.schoolPeople();o.mates=sp.mates.length;o.staff=sp.staff.map(p=>p.occ).join(",");
 const d=sp.staff[0];o.dean=d.occ;S.pending=null;c.st.energy=100;
 const res=[];for(const a of["befriend","compliment","disrespect","gift","insult","reportteacher"]){S.pending=null;c.st.energy=100;const q=__T.interact(a,d.id);res.push(a+":"+(a==="gift"?q.ask?.a==="pact":q.ok!==false))}
 o.dean_actions=res.join(" ");
 const m=sp.mates[0];S.pending=null;for(let k=0;k<12;k++){c.st.energy=100;S.pending=null;__T.interact("befriend",m.id)}
 o.afterBefriend=c.people.some(p=>p.id===m.id)||m.close;
 S.pending=null;for(let y=0;y<4;y++){S.pending=null;c.st.energy=100;__T.ageUp()}
 o.alive=c.alive;return o});
console.log(r);
await pg.evaluate(()=>{const c=__T.C();__T.S().pending=null;if(!c.alive)return;c.ed.stage="college";c.ed.program="university";c.ed.school="Test U";c.ed.year=0;c.ed.years=4;__T.push&&0;__T.renderMain()});
await pg.evaluate(()=>{const c=__T.C();c.alive=true});
await pg.evaluate(()=>{__T.ui.stack=[{id:"education"}];__T.renderMain()});await pg.waitForTimeout(300);
await pg.screenshot({path:P+"edu_school.png"});
await pg.evaluate(()=>{__T.ui.stack=[{id:"education"},{id:"faculty"}];__T.renderMain()});await pg.waitForTimeout(300);await pg.screenshot({path:P+"edu_faculty.png"});
console.log(errs);await b.close()})();
