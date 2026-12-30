// Render the real screen functions with a saved child, without a browser.
const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");
const h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
const screens=h.slice(h.indexOf("function personRow("),h.indexOf("function personScreen("));
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+screens+`
const sec=t=>t,li=o=>o.title,card=(t,b)=>b,portrait=()=>"",petAv=()=>"",relColor={},barColor=()=>"";
newLife("Taylor","Test","female",{country:"United States"});
const c=C();c.age=30;S.pending=null;
const child=mkPerson("child","female",4,c.last,80);child.first="Olivia";c.people.push(child);
const link='data-x="person|'+child.id+'"';
assert(!loveScreen().html.includes(link));assert(!loveScreen().html.includes("Your children"));assert(loveScreen().html.includes("Adoption"));assert(peopleScreen().html.includes(link));
const p=mkPerson("spouse","male",31,c.last,90);c.people.push(p);
assert(!loveScreen().html.includes(link));assert(loveScreen().html.includes('data-x="person|'+p.id+'"'));assert(peopleScreen().html.includes(link));assert(person(child.id));
console.log("PASS children appear only in Relationships, with dating, spouse and family planning unchanged");
`,{assert,console});
