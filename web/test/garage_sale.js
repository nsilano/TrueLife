// Run against the actual built page: node web/test/garage_sale.js
const fs=require("node:fs"),assert=require("node:assert/strict");
const page=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
const code=page.slice(page.indexOf("const CONTENT ="),page.lastIndexOf("try{\n S=load();"));
const tests=`
newLife("Rachel","Tan","female");
const owner=C(), price=37346786;
owner.age=73;owner.money=205524959;
let result;
out=r=>{result=r};renderMain=()=>{};
const entries=()=>S.log.flatMap(y=>y.e).filter(e=>e[0].includes("You sold your"));
for(const name of ["Gulfstream G500","Gulfstream G500","Test boat"]){
 const before=owner.money,count=entries().length;
 owner.garage.push({name,value:price,kind:name==="Test boat"?"boat":"plane"});
 H.sellgar("0");
 assert.ok(result.ok);assert.equal(owner.money,before+price);
 assert.equal(owner.garage.length,0);
 assert.equal(entries().length,count+1);
 assert.ok(entries().at(-1)[0].includes(name));
 H.sellgar("0");
 assert.ok(!result.ok);assert.equal(owner.money,before+price);
 assert.equal(entries().length,count+1);
}
console.log("PASS: one payment and timeline entry per sale, including equal-price sales and stale requests");
`;
const elements={};const document={getElementById(id){return elements[id]??={}},addEventListener(){},querySelectorAll(){return []}};
new Function("assert","document","window","localStorage",code+"\n"+tests)(assert,document,{addEventListener(){}},{getItem(){return null},setItem(){}});
