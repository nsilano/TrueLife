// Exercise actual generated menu markup without a browser.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
const source=h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Main screen ----------"))+
 h.slice(h.indexOf("const stolenTag="),h.indexOf("\n",h.indexOf("const stolenTag=")))+"\n"+
 h.slice(h.indexOf("const isBoat=g=>"),h.indexOf("function fleetCarsScreen()"))+
 h.slice(h.lastIndexOf("function assetsScreen(){"),h.indexOf("// ----- Occupation -----",h.lastIndexOf("function assetsScreen(){")));
vm.runInNewContext(source+`
newLife("Test","Assets","female",{country:"United States"});
const c=C();c.age=35;c.prison=null;
function check() {
 const html=assetsScreen().html;
 const rows=Array.from(html.matchAll(/<div class="sec">([^<]+)<\\/div>|<button class="li" data-a="[^"]+" data-x="([^"]*)"/g));
 let section="",where={};
 for(const m of rows){if(m[1])section=m[1];else (where[m[2]]||=[]).push(section)}
 assert.deepEqual(where.licenses,["Vehicles"]);
 assert.deepEqual(where.employees,["Employees"]);
 assert.deepEqual(where.social,["Misc."]);
}
check();
c.car={id:"x",name:"Test car",value:10000,cond:80,mood:0,tier:"low"};check();
c.age=12;assert(!assetsScreen().html.includes('<div class="sec">Employees</div>'));assert(assetsScreen().html.includes('data-x="licenses"'));
console.log("PASS Assets sections, Licenses with and without owned cars, employee age gate, Social Media unchanged");
`,{assert,console,Math,JSON});
