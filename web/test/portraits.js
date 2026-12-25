// Run against the actual built page: node web/test/portraits.js
const fs=require("node:fs"),assert=require("node:assert/strict");
const page=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
const code=page.slice(page.indexOf("const CONTENT ="),page.lastIndexOf("try{\n S=load();"));
const tests=`
newLife("Jamie","Test","female");
let c=C(),mother=c.people.find(p=>p.rel==="mother"),father=c.people.find(p=>p.rel==="father");
const image=h=>h.match(/src="(data:image\\/svg[^"]+)"/)?.[1];
const before=S.rng;
assert.ok(image(headerHtml()));
assert.ok(image(peopleScreen().html));
assert.equal(image(personRow(mother)),image(personCard(mother)));
assert.notEqual(image(personRow(mother)),image(personRow(father)));
assert.equal(S.rng,before);
assert.deepEqual(promptPeople({ids:{mother:mother.id,father:father.id}}),[mother,father]);
assert.equal(promptPeople({who:pwho(mother)})[0],mother);
assert.equal(promptPeople({words:{stranger:"Jo"}})[0].name,"Jo");
assert.equal(promptPeople({title:"Cars",body:"Pick a vehicle."}).length,0);
const testFriend=mkPerson("friend","male",17,"Test",80);
S.pending={kind:"meet",type:"friend",person:testFriend,text:"Hi",choices:[{i:0,text:"OK",ok:true}]};
ui.setup=false;renderModal0();assert.equal(image($("mdl").innerHTML),image(personRow(testFriend)));
c.people.push(testFriend);assert.ok(peopleScreen().html.includes(image(personRow(testFriend))));
assert.ok(image(li({a:"go",x:"person|"+mother.id,title:"Mom"})));
assert.ok(promptPeople({text:"Your neighbor stopped by."}).length);
assert.equal(promptPeople({text:"Your parents want to talk."}).length,2);
assert.equal(promptPeople({text:"A stranger approached you."}).length,1);
assert.equal(promptPeople({who:{name:"Mira Lane",rel:"Tenant"}})[0].name,"Mira Lane");
const copy={...testFriend,id:"another-id"};c.people.push(copy);
assert.notEqual(image(personRow(copy)),image(personRow(testFriend)));
const element={outerHTML:""};$("mdl").querySelector=x=>x===".ttl .evi"?element:null;
S.pending={kind:"event",ids:{mother:mother.id}};drawPromptFaces();assert.equal(image(element.outerHTML),image(personRow(mother)));
S.pending=null;
assert.ok(image(memberRow(testFriend)));assert.ok(image(schoolRow(testFriend)));
assert.ok(image(lifeRow("load","0",lifeInfo(),"Saved")));
const babies=new Set(),grown=new Set();
for(let i=0;i<300;i++){
 const form=rollForm(),adult={...form,view:"adult"},baby={...form,age:0};
 const model=faceModel(baby),later=faceModel({...baby,age:25});
 babies.add(model.hair);grown.add(later.hair);
 assert.ok(FACE_KIT.groups.hair[model.hair].startsWith("baby_"));
 assert.equal(faceModel({...baby,age:1}).hair,model.hair);
 assert.equal(faceModel({...baby,age:2}).hair,later.hair);
 assert.equal(model.face,later.face);assert.equal(model.tone,later.tone);
 assert.equal(image(previewPortrait(form)),image(portrait(baby,54)));
 assert.equal(image(previewPortrait(adult)),image(portrait({...baby,age:25},54)));
 assert.notEqual(image(previewPortrait(form)),image(previewPortrait(adult)));
 assert.ok(decodeURIComponent(image(previewPortrait(form))).includes("translate(256 "+FACE_KIT.crowns[model.face]+") scale(0.78)"));
}
assert.equal(babies.size,4);assert.equal(grown.size,6);
for(let i=0;i<50;i++){newLife();assert.ok(faceModel(C()).hair>=7);assert.equal(image(headerHtml()),image(portrait(C(),54)))}
console.log("PASS: 300 preview pairs and 50 random births, four baby styles and six grown styles");
const seen=new Set();
for(let i=0;i<300;i++){const p={first:"T"+i,last:"Smith",age:i%92,g:i%2?"male":"female"};
 const a=image(portrait(p,40));assert.ok(a&&!a.includes("undefined"));assert.equal(a,image(portrait(JSON.parse(JSON.stringify(p)),54)));seen.add(a)}
assert.ok(seen.size>=299);
console.log("PASS: header, relationships, prompts, offline SVG portraits and deterministic reloads");
`;
const elements={};const document={getElementById(id){return elements[id]??={}},addEventListener(){},querySelectorAll(){return []}};
new Function("assert","document","window","localStorage",code+"\n"+tests)(assert,document,{addEventListener(){}},{getItem(){return null},setItem(){}});
