// Actor summary: long labels must never overlap the meters on phone widths.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("fs"),os=require("os"),path=require("path");
(async()=>{
 const browser=await chromium.launch(),tmp=fs.mkdtempSync(path.join(os.tmpdir(),"actor-layout-"));
 try{
  const p=await browser.newPage({viewport:{width:375,height:667},reducedMotion:"reduce"}),errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");
  const file=path.join(tmp,"index.html");
  fs.writeFileSync(file,h.slice(0,i)+";window.T={C,renderMain};"+h.slice(i));
  await p.goto("file://"+file);await p.click('[data-a="born"]');
  await p.evaluate(()=>{const c=T.C();c.age=37;c.money=10965005;c.actor={skill:100,renown:100,rep:96,credits:Array.from({length:20},(_,i)=>({title:"Test "+i,role:"Lead",age:36,net:1110573,genre:"Mystery",perf:90,pop:90,critical:90,audience:90})),agent:0,guild:1,residLast:409261};T.renderMain()});
  for(const [a,x] of [["tab","work"],["go","special"],["go","actor"]])await p.click('[data-a="'+a+'"][data-x="'+x+'"]');
  for(const width of [320,375,430]){
   await p.setViewportSize({width,height:667});await p.evaluate(()=>document.fonts.ready);
   const result=await p.locator(".actor-summary").evaluate(card=>{
    const cr=card.getBoundingClientRect(),rows=[...card.querySelectorAll(".sr")].map(row=>{
     const label=row.querySelector("span"),bar=row.querySelector(".bar"),value=row.querySelector("b");
     const l=label.getBoundingClientRect(),b=bar.getBoundingClientRect(),v=value.getBoundingClientRect();
     return {label:label.textContent,clear:l.right<=b.left&&b.right<=v.left&&label.scrollWidth<=label.clientWidth+1,barLeft:b.left,barWidth:b.width,valueInside:v.right<=cr.right,wrap:getComputedStyle(label).whiteSpace==="normal"};
    });
    const info=[...card.querySelectorAll(".il")].every(row=>{const [l,v]=row.children;return l.getBoundingClientRect().right<=v.getBoundingClientRect().left&&l.scrollWidth<=l.clientWidth+1&&v.scrollWidth<=v.clientWidth+1});
    return {rows,info,cardFits:cr.left>=0&&cr.right<=innerWidth};
   });
   assert.deepEqual(result.rows.map(r=>r.label),["Recognition","Industry standing"]);
   assert(result.rows.every(r=>r.clear&&r.valueInside&&r.wrap&&r.barWidth>=30),JSON.stringify(result));assert.equal(result.rows[0].barLeft,result.rows[1].barLeft);
   assert(result.info&&result.cardFits,JSON.stringify(result));console.log("PASS Actor summary at "+width+"px");
  }
  assert.equal(errors.length,0);
 }finally{await browser.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
