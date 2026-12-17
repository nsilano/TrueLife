const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,ageUp,top,renderMain};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"gr.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
for(const [choice,want] of [[0,"education"],[1,"jobs"],[2,"military"],[3,null]]){
 await pg.goto("file://"+P+"gr.html");await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');await pg.waitForTimeout(150);
 await pg.evaluate(()=>{const c=__T.C(),S=__T.S();c.age=17;c.ed.stage="high";c.ed.grades=80;S.pending=null;__T.ageUp();__T.renderMain()});await pg.waitForTimeout(300);
 const t=await pg.evaluate(()=>({k:__T.S().pending&&__T.S().pending.kind,vis:/You Graduated/.test(document.body.textContent)}));
 await pg.click(`#mdl .opt >> nth=${choice}`);await pg.waitForTimeout(500);
 const top=await pg.evaluate(()=>{const t=__T.top();return t?t.id:null});
 console.log(choice,t,"->",top,top===want?"OK":"MISMATCH");}
console.log(errs);await b.close()})();
// college graduation prompt
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,ageUp,top,renderMain};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"gc.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:860}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
for(const [choice,want] of [[0,"education"],[1,"jobs"],[2,null]]){
 await pg.goto("file://"+P+"gc.html");await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');await pg.waitForTimeout(150);
 await pg.evaluate(()=>{const c=__T.C(),S=__T.S();c.age=21;c.ed.diploma=true;c.ed.stage="college";c.ed.program="university";c.ed.school="Test U";c.ed.major="Business";c.ed.years=4;c.ed.year=3;c.ed.grades=80;S.pending=null;__T.ageUp();__T.renderMain()});await pg.waitForTimeout(300);
 const t=await pg.evaluate(()=>({id:__T.S().pending&&__T.S().pending.id,txt:__T.S().pending&&__T.S().pending.text}));
 await pg.click(`#mdl .opt >> nth=${choice}`);await pg.waitForTimeout(500);
 const top=await pg.evaluate(()=>{const t=__T.top();return t?t.id:null});
 console.log("college",choice,t,"->",top,top===want?"OK":"MISMATCH");}
console.log(errs);await b.close()})();
