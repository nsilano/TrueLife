const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
newLife("Tyler","Brown","male",{country:"United States"});
const c=C();c.age=31;c.actor={skill:100,renown:80,credits:[
 {title:"Frenemies",role:"Regular",part:"Sam Ortiz",season:5,age:30,net:10},
 {title:"Frenemies",role:"Regular",part:"Sam Ortiz",season:2,age:28,net:10},
 {title:"The Sopranoes",role:"Regular",part:"Sam Ortiz",season:1,age:31,net:10}],show:{title:"The Sopranoes",part:"Sam Ortiz",role:"Regular",season:2},fr:[{title:"Frenemies (New Chapter)",root:"Frenemies",tv:true,part:"Sam Ortiz"}]};
normalize(S);
const a=c.actor;assert.equal(a.credits[0].part,"Sam Ortiz");assert.equal(a.credits[1].part,"Sam Ortiz");assert.notEqual(a.show.part,"Sam Ortiz");assert.equal(a.show.part,a.credits[2].part);assert.equal(a.fr[0].part,"Sam Ortiz");
const before=JSON.stringify(a);normalize(S);assert.equal(JSON.stringify(a),before);
const catalog=actorCatalogNames(a);assert.equal(new Set(catalog.values()).size,catalog.size);assert(catalog.size>50);
const normal=new Map();a.show=null;a.fr=[];for(let age=32;age<60;age++){c.age=age;for(const kind of ["film","tv","voice"]){const rows=castingBoard(kind);for(const r of rows.filter(x=>!x.fr)){const k=kind+"|"+r.title.toLowerCase();if(normal.has(k))assert.equal(normal.get(k),r.part);normal.set(k,r.part)}}}
assert.equal(new Set(normal.values()).size,normal.size);
console.log("PASS unique production names, stable across years, old-save collision repair, sequel and season continuity");
`,{assert,console});
