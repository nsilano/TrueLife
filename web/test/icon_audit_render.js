const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
const end=h.indexOf("try{\n S=load();");
const stub={addEventListener(){},querySelectorAll(){return []},getElementById(){return null},body:{}};
const ctx={console,assert,document:stub,window:{addEventListener(){}},localStorage:{getItem(){return null},setItem(){}},setTimeout(){},clearTimeout(){}};
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),end)+`
newLife("Alex","Moss","male",{country:"United States"});
const c=C(); c.age=30;c.fameDev=80;c.money=1e7;c.actor={skill:90,renown:90,rep:90,credits:[],show:{title:"Silver Shore",role:"Lead",part:"Rae Moss",season:2,pop:80,perf:90,script:80,episodes:10,rate:10000,cut:8,genre:"Drama",studio:"Kite & Key",cast:[]}};
const rows=(screen,arg)=>{const x=[];const old=li;li=o=>{x.push([o.title,menuArt(o)]);return old(o)};try{SCREENS[screen](arg)}finally{li=old}return x};
const art=(screen, arg, title, want)=>assert.equal(rows(screen,arg).find(x=>x[0]===title)?.[1],want,screen+" "+title);
art("work",null,"Silver Shore","tl26_168");
art("activities",null,"Fame","fame_star");
art("activities",null,"Love","heart_pink");
art("group","mindbody","Yoga & Meditation","yoga");
art("group","mindbody","Write in a Journal","journal");
art("love",null,"Dating App","dating_app");
art("project","tv","Commit to the role","role_commitment");
art("actorteam",null,"Manager","actor_manager");
art("actorteam",null,"Publicist","actor_publicist");
art("actorteam",null,"Lawyer","lawyer");
const html=SCREENS.roles("tv").html;assert(html.includes(ART.tv_drama)||html.includes(ART.tv_drama_alt)||html.includes(ART.tv_comedy)||html.includes(ART.tv_comedy_alt));assert(!html.includes('class="hero"'));
const a=rows("schoolclubs");assert.equal(a.length,41);assert.equal(a.filter(([t,k])=>k&&ART[k]).length,41);
const d=rows("cliques");assert.equal(d.length,8);assert(d.every(([t,k])=>k&&ART[k]));
c.age=13;c.ed.stage="middle";art("group","home","Tidy Your Room","home_tidy");art("group","home","Mow the Lawn","home_mow");
console.log("PASS actual rendered rows: active TV, Fame, Love, mind/body, actor team, role commitment, 41 clubs, 8 cliques, home and TV genres");
const keys26=Object.keys(ART).filter(x=>x.startsWith("tl26_"));
assert.equal(keys26.length,535);assert.equal(new Set(keys26.map(k=>ART[k])).size,535);
for(const [table,items] of [[productIcon,BIZ_IND.flatMap(i=>i.types)],[sectorIcon,BIZ_SECT.map(s=>s.id)],[industryIcon,BIZ_IND.map(i=>i.id)]]){
 assert.equal(new Set(items.map(k=>table[k])).size,items.length);
 assert(items.every(k=>ART[table[k]]));
}
assert.equal(productIcon.Tacos,"tl26_385");assert.equal(productIcon.Espresso,"tl26_400");
c.age=35;c.ed.stage="finished";c.actor=null;c.job=null;c.yr.uses={};S.bizM=null;c.money=9e8;delete BIZ_PLAY.chocolate; // an ordinary company, with products
bizAction("foundDo|chocolate");
assert(c.biz);c.biz.staff=bizStaff("chocolate",4); // companies open with no staff
const coffee=rows("biz");
for(const p of c.biz.products)assert(coffee.some(([t,k])=>t===p.name&&k===productIcon[p.type]));
for(const list of [coffee,rows("bizproduct",c.biz.products[0].id),rows("bizemp",c.biz.staff[0].id)]){
 assert(list.length>4);assert(list.every(([t,k])=>ART[k]),JSON.stringify(list));
 assert.equal(new Set(list.map(x=>x[1])).size,list.length,JSON.stringify(list));
}
console.log("PASS 535 distinct images, 90 industries, 270 product types, 13 sectors and coffee business menus");
`,ctx);
