const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,listings,JOBS,studyFits,jobQualified};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"sj.html",h);
const b=await chromium.launch(),pg=await b.newPage(),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"sj.html");await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');
const r=await pg.evaluate(()=>{const c=__T.C(),o={};c.age=26;c.ed.stage="finished";c.ed.diploma=true;
 const majors=["Criminal Justice","Psychology","Law & Policy","Biology","Chemistry","Business","Economics","Fine Arts","Journalism","Education","Engineering","Computer Science","Accounting","Nursing"];
 for(const m of majors){c.ed.degrees=[{id:"bachelor",name:"Bachelor's degree",field:m,level:3}];c.ed.degree=m;c.yr.list=null;
  const L=__T.listings(false);o[m]=[L.filter(__T.studyFits).length+"/"+L.length,L.filter(__T.studyFits).filter(__T.jobQualified).length+" qualified"].join(" ")}
 return o});console.log(r,errs);await b.close()})()
