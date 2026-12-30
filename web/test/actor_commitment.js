const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("T","B","male",{country:"United States"});const c=C();c.age=30;S.pending=null;c.st.health=100;c.st.mood=100;c.actor={skill:80,renown:40,credits:[],film:{title:"Original",part:"Avery Hale",role:"Lead",perf:60,cast:[],year:30,script:80,score:75}};const a=c.actor;
assert(actorAction("commitRole").ask.buttons.length===4);assert(actorAction("commitBody").ok);assert.equal(a.film.perf,75);assert.equal(c.st.health,92);assert(!actorAction("commitMethod").ok);c.yr=newYear();assert(!actorAction("commitStunts").ok);
a.show={title:"Original TV",part:"Morgan Hill",role:"Regular",perf:60,cast:[],year:30,script:80,pop:75};projFocus="show";assert(actorAction("commitMethod").ok);assert.equal(a.show.perf,72);assert.equal(c.st.mood,92);assert.equal(a.film.perf,75);console.log("PASS commitment choice, health/mood costs, persistent per-project guard and separate production");
`,{assert,console});
