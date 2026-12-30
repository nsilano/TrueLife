const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("T","B","male",{country:"United States"});const c=C();c.age=30;S.pending=null;S.pq=[];c.actor={skill:80,renown:70,credits:[],film:{title:"Silver Horizon",year:29,rate:100000,cut:10,payOrPlay:true}};const a=c.actor,b=c.money;
actorIndustryEvent("cancel",false);assert.equal(c.money,b+90000);assert.equal(a.film,null);assert.equal(a.credits.length,0);assert.equal(S.pending.kind,"industry");
S.pending=null;a.film={title:"Moon Harbor",year:29,rate:100000,cut:10};actorIndustryEvent("strike",false);assert.equal(a.film.year,30);finishFilm();assert.equal(a.credits.length,0);assert.equal(c.money,b+90000);
console.log("PASS mid-shoot cancellation, protected fee, strike delay and no false credit");
`,{assert,console});
