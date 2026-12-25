// No blank icons: every picture named in the maps exists, and every menu row on every screen shows a picture or a portrait.
const {chromium}=require("playwright"),fs=require("fs"),vm=require("vm"),W=__dirname+"/..";let bad=0;const ok=(n,v,x="")=>{console.log(v?"PASS":"FAIL",n,x);if(!v)bad++};
const maps="STORE_ART MENU_ART ROW_ART JOB_ART GIG_ART CRIME_ART LIC_ART CLUB_ART CLIQUE_ART AMEN_ART TEAM_ART FRANCHISE_ART BIKE_ART ACTION_KEY_ART ACTION_ART VARIANT_ART SYM_ART".split(" ");
const ctx={};vm.createContext(ctx);vm.runInContext(["art.js","art_fn.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n")+";this.R={ART,WORD_ART,ENDORSE_ART,menuArt,itemArt,"+maps.join(",")+"}",ctx);const R=ctx.R;
const miss=[];for(const m of maps)for(const[k,v]of Object.entries(R[m]))if(!R.ART[v])miss.push(m+" "+k+" "+v);for(const v of [...R.ENDORSE_ART,...R.WORD_ART.map(w=>w[1])])if(!R.ART[v])miss.push(v);
ok("every mapped picture exists",!miss.length,miss.join("; "));
ok("a new row still gets a picture",R.ART[R.menuArt({title:"Brand New Feature"})]&&R.ART[R.menuArt({art:null,title:"X",icon:"home"})]);
ok("instruments and jewelry have pictures",["Violin","DJ Rig","Drum Kit","Saxophone"].every(n=>R.ART[R.itemArt("instr",n)])&&["Diamond Stud Earrings","Sapphire Bracelet"].every(n=>R.ART[R.itemArt("jewel",n)]));
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:["--no-sandbox"]});const p=await b.newPage({viewport:{width:375,height:667},reducedMotion:"reduce"});const errs=[];p.on("pageerror",e=>errs.push(e.message));
const h=fs.readFileSync(W+"/dist/index.html","utf8"),i=h.lastIndexOf("}");
await p.route("http://localhost/x",r=>r.fulfill({contentType:"text/html",body:h.slice(0,i)+";window.T={C,ui,renderMain,S:()=>S,SCREENS,GRPS,EMPLOYEES,BIZ_SECT,PLATFORMS,STORES,SECTORS,bizAction,bizMarket};"+h.slice(i)}));
await p.goto("http://localhost/x");await p.click('[data-a="born"]');
const r=await p.evaluate(()=>{const blank=new Set(),fail=[];let rows=0;const SKIP=["person","property","proplist","sector","program","petshop"];
const go=(id,arg,w)=>{try{T.S().pending=null;T.S().pq=[];T.ui.modal=null;T.ui.buy=null;T.ui.stack=[{id,arg}];T.renderMain();document.querySelectorAll("#pgbody .li").forEach(e=>{const ic=e.querySelector(".ic");rows++;if(ic&&!ic.querySelector("img"))blank.add(w+" "+id+(arg?"|"+arg:"")+" > "+e.querySelector("b")?.textContent)})}catch(e){fail.push(w+" "+id+"|"+arg+" "+e.message)}};
const all=w=>{for(const id of Object.keys(T.SCREENS))if(!SKIP.includes(id))go(id,undefined,w);for(const g of Object.keys(T.GRPS))go("group",g,w);for(const s of Object.keys(T.STORES))go("store",s,w);for(const s of Object.keys(T.SECTORS))go("sector",s,w);
 for(const k of Object.keys(T.PLATFORMS))go("socacct",k,w);for(const k of Object.keys(T.EMPLOYEES))go("staff",k,w);for(const k of T.BIZ_SECT)go("bizindustries",k.id,w);for(const s of ["shelter","cats","dogs","store","horse"])go("petshop",s,w);for(const k of ["film","tv","voice"])go("roles",k,w);for(const k of ["agent","manager","publicist","lawyer"])go("teamrole",k,w);for(const x of T.C().people)go("person",x.id,w)};
const c=T.C();c.age=8;c.ed.stage="primary";all("child");c.age=15;c.ed.stage="high";all("teen");
c.age=35;c.ed.stage="finished";c.ed.diploma=true;c.money=9e8;c.fameDev=80;c.license=true;c.lic={boat:1,pilot:1,law:1,medical:1};c.cars=[];all("adult");
c.actor={skill:90,renown:85,rep:40,credits:[{title:"A",role:"Lead",genre:"Comedy",perf:60,age:33}],awards:[{won:true,cat:"Best",title:"A",nm:"x",age:33}],show:{title:"Silver Shore",role:"Lead",part:"Rae Moss",season:2,pop:80,perf:90,script:80,episodes:10,rate:10000,cut:8,genre:"Drama",studio:"Kite",cast:[]}};all("actor");go("project","tv","actor");go("actorlegacy",undefined,"actor");
c.actor=null;c.job=null;c.yr.uses={};T.S().bizM=null;T.bizAction("foundDo|coffee");if(!c.biz)fail.push("no company");else{go("biz",undefined,"company");for(const x of c.biz.products)go("bizproduct",x.id,"company")}
return{rows,blank:[...blank],fail}});
ok("every row on every screen has a picture",!r.blank.length,r.blank.slice(0,30).join("; "));ok("the walk covered the screens",r.rows>1500,r.rows+" rows "+r.fail.join("; "));ok("no script errors",!errs.length&&!r.fail.length,errs.join("; "));
for(const id of (process.env.SHOT_DIR?["shopping","business","activities","work","biz","assets"]:[])){await p.evaluate(id=>{T.S().pending=null;T.ui.modal=null;T.ui.stack=[{id}];T.renderMain()},id);await p.setViewportSize({width:375,height:1500});await p.waitForTimeout(150);await p.screenshot({path:process.env.SHOT_DIR+"/fill_"+id+".png"})}
await b.close();process.exit(bad?1:0)})();
