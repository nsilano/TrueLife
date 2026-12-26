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
const copy={...testFriend,id:"another-id",dna:undefined};c.people.push(copy);
assert.notEqual(image(personRow(copy)),image(personRow(testFriend)));
const element={outerHTML:""};$("mdl").querySelector=x=>x===".ttl .evi"?element:null;
S.pending={kind:"event",ids:{mother:mother.id}};drawPromptFaces();assert.equal(image(element.outerHTML),image(personRow(mother)));
S.pending=null;
assert.ok(image(memberRow(testFriend)));assert.ok(image(schoolRow(testFriend)));
assert.ok(image(lifeRow("load","0",lifeInfo(),"Saved")));
for(const base of FACE_KIT.chinMasks){
 const ages=Array.from({length:22},(_,i)=>portraitGrowth(i,base));
 assert.equal(new Set(ages.map(x=>x.head)).size,22);
 assert.ok(ages.every(x=>!x.head.includes("NaN")));
 assert.equal(ages[21].head,base);
 assert.equal(ages[0].head.match(/[0-9.]+/g).length,INFANT_HEAD.length)
}
for(let face=0;face<16;face++){
 const f=rollForm(),dna=cultureDna(f);dna[0]=face;
 const at=age=>decodeURIComponent(image(portrait({...f,dna,age},54)));
 const baby=at(0);
 assert.ok(baby.includes(portraitGrowth(0,FACE_KIT.chinMasks[face]).head));
 assert.ok(!baby.includes(FACE_KIT.chinMasks[face]));
 assert.ok(at(25).includes(FACE_KIT.chinMasks[face]));
 assert.notEqual(at(4),at(10));assert.notEqual(at(13),at(18));
 assert.ok(at(85).includes("M156 267"));assert.equal(baby,at(0))
}
console.log("PASS: 16 inherited face shapes, growth through 21, senior lines and rewind");
const babies=new Set(),grown=new Set();
for(let i=0;i<300;i++){
 const form=rollForm(),adult={...form,view:"adult"},baby={...form,dna:cultureDna(form),age:0};
 const model=faceModel(baby),later=faceModel({...baby,age:25});
 babies.add(model.hair);grown.add(later.hair);
 assert.ok(FACE_KIT.groups.hair[model.hair].startsWith("baby_"));
 assert.equal(faceModel({...baby,age:1}).hair,model.hair);
 assert.equal(faceModel({...baby,age:2}).hair,later.hair);
 assert.equal(model.face,later.face);assert.equal(model.tone,later.tone);
 assert.equal(image(previewPortrait(form)),image(portrait(baby,54)));
 assert.equal(image(previewPortrait(adult)),image(portrait({...baby,age:25},54)));
 assert.notEqual(image(previewPortrait(form)),image(previewPortrait(adult)));
 assert.ok(decodeURIComponent(image(previewPortrait(form))).includes("translate(256 "+portraitGrowth(0,FACE_KIT.chinMasks[model.face]).crown+") scale(0.78)"));
}
assert.equal(babies.size,4);assert.equal(grown.size,6);
for(let i=0;i<50;i++){newLife();assert.ok(faceModel(C()).hair>=7);assert.equal(image(headerHtml()),image(portrait(C(),54)))}
console.log("PASS: 300 preview pairs and 50 random births, four baby styles and six grown styles");
const seen=new Set();
for(let i=0;i<300;i++){const p={first:"T"+i,last:"Smith",age:i%92,g:i%2?"male":"female"};
 const a=image(portrait(p,40));assert.ok(a&&!a.includes("undefined"));assert.equal(a,image(portrait(JSON.parse(JSON.stringify(p)),54)));seen.add(a)}
assert.ok(seen.size>=299);
// Families look related: a child's skin sits between their parents', and features and coloring come from them.
const rank=d=>SKIN_ORDER.indexOf(d[9]),of=rel=>C().people.filter(p=>p.rel===rel),between=(k,a,b)=>rank(k)>=Math.min(rank(a),rank(b))&&rank(k)<=Math.max(rank(a),rank(b));
const strip=()=>{delete C().dna;C().people.forEach(p=>delete p.dna)},everyone=()=>JSON.stringify([C().dna,...C().people.map(p=>p.dna)]);
let sibs=0,shared=0,traits=0;const tones=new Set();
for(let i=0;i<400;i++){
 newLife();const c=C(),m=of("mother")[0].dna,d=of("father")[0].dna;tones.add(rank(c.dna));
 assert.deepEqual(c.dna,cultureDna(c));
 for(const k of [c,...of("sibling")]){sibs++;assert.ok(between(k.dna,m,d));assert.ok(Math.abs(rank(k.dna)-rank(c.dna))<=1);
  for(const t of [10,11])assert.ok(k.dna[t]===m[t]||k.dna[t]===d[t]);for(let t=0;t<6;t++){traits++;shared+=k.dna[t]===m[t]||k.dna[t]===d[t]}}
 assert.ok(Math.abs(rank(m)-rank(d))<=2);
 // An older save gets the same family, and nothing in the simulation moves.
 const was=everyone(),rng=S.rng,mine=c.dna;strip();c.dna=mine;normalize(S);assert.equal(everyone(),was);assert.equal(S.rng,rng);
}
assert.ok(tones.size>=5);assert.ok(sibs>450);assert.ok(shared/traits>.7);
// The reported family: drawn first, saved second, and the same after a name change.
newLife("Sigrid","Larsen","female",{country:"Norway"});c=C();c.dna=ownDna(c);c.people=[["mother","Maja","female",30],["father","Jakob","male",33],["sibling","Thea","female",11]].map(([rel,first,g,age])=>Object.assign(mkPerson(rel,g,age,"Larsen",70),{first}));
const sigrid=c.dna.slice();strip();delete c.looksV;
peopleScreen();assert.deepEqual(c.dna,sigrid);for(const p of c.people)assert.ok(Math.abs(rank(p.dna)-rank(sigrid))<=1);
const faces=[c,...c.people].map(p=>image(portrait(p,40)));c.last="Berg";c.first="Ada";c.people.forEach(p=>p.last="Berg");
assert.deepEqual([c,...c.people].map(p=>image(portrait(p,40))),faces);
// Children blend both parents, whichever partner is around at the birth; adopted children keep their own face.
let mixed=0;
for(let i=0;i<200;i++){newLife();c=C();c.age=30;const p=mkPerson("partner",c.g==="male"?"female":"male",30,null,80);c.people.push(p);
 const mate=dnaOf(p);assert.deepEqual(mate,cultureDna(p));mixed+=rank(mate)!==rank(c.dna);
 c.preg={text:"Born.",twins:true,dna:mate};c.people=c.people.filter(x=>x!==p);yBirth();
 for(const k of of("child")){assert.ok(between(k.dna,c.dna,mate));assert.ok(k.dna[10]===c.dna[10]||k.dna[10]===mate[10])}
 const b=mkPerson("child",null,3,c.last,80);c.people.push(b);write("You adopted "+b.first+", a 3-year-old girl!");assert.deepEqual(dnaOf(b),cultureDna(b,true));
 // Playing on as a child keeps the whole family's faces, and the family line shows the parent you played.
 const kid=of("child")[0],face=kid.dna,mine=c.dna,bro=b.dna;c.alive=false;c.cause="old age";continueAs(kid.id);
 assert.deepEqual(C().dna,face);assert.deepEqual(of(c.g==="male"?"father":"mother")[0].dna,mine);assert.deepEqual(S.tree[0].dna,mine);assert.deepEqual(C().people.find(x=>x.id===b.id).dna,bro);
 // A save from before this change: the played parent matches the one in the family line.
 strip();S.tree.forEach(t=>delete t.dna);const self=ownDna(C());settleFaces(C());assert.deepEqual(C().dna,self);assert.deepEqual(S.tree[0].dna,of(c.g==="male"?"father":"mother")[0].dna)}
assert.ok(mixed>100);
// Looks follow the name and the country: skin, hair, eyes and hairstyle, for the player and for strangers.
const share=(country,test,g)=>{let n=0;for(let i=0;i<200;i++){newLife(null,null,g,{country});const f=mkPerson("friend",g,20,null,50);C().people.push(f);n+=test(dnaOf(f),f)+test(C().dna,C())}return n/400};
assert.equal(share("Norway",d=>rank(d)<=1&&d[14]<2),1);assert.ok(share("Norway",d=>d[10]===6)>.3);assert.equal(share("Nigeria",d=>rank(d)>=3&&d[14]===2&&darkPick(10,d[10])&&darkPick(11,d[11])),1);
for(const k of ["Japan","China","South Korea"])assert.equal(share(k,d=>rank(d)<=2&&d[14]===0&&[0,1,3].includes(d[10])&&[0,1,3].includes(d[11])),1);
for(const country in COUNTRIES){assert.ok(COUNTRY_LOOKS[country]);for(const [g,ok] of [["male",[0,1,2]],["female",[2,3,4,5]]])for(let i=0;i<30;i++){newLife(null,null,g,{country});for(const p of [C(),...C().people]){const h=hairOf(p.dna,p.g);assert.ok((p.g==="male"?[0,1,2]:[2,3,4,5]).includes(h));if(p.dna[14]===0)assert.ok(![2,5].includes(h));if(p.dna[14]===2&&p.g==="male")assert.notEqual(h,1)}}}
newLife("Jo","Hansen","female",{country:"Norway"});
const like=(name,L)=>assert.equal(lookOf({name},faceDraws("x")),LOOKS_OF[L],name);
like("Chioma Okafor","african");like("Wei Jie Tan","eastAsian");like("Priya Naidoo","southAsian");like("Tobias Hagen","nordic");like("Nobody Known","nordic");
C().country="South Africa";like("Pieter van der Merwe","european");like("Priya Naidoo","southAsian");like("Thabo Nkosi","african");C().country="Norway";
assert.equal(sexOf({name:"Ingrid Hansen"}),"female");assert.equal(sexOf({name:"Tobias Hagen"}),"male");assert.equal(sexOf({name:"Wei Jie Tan"}),"male");assert.equal(sexOf({name:"Rae Benton"}),"female");
assert.equal(promptPeople({text:"A woman waved at you."})[0].g,"female");
// A save from the first family fix: friends and coloring are redrawn once, skin tones and the player stay, and a second load changes nothing.
newLife("Tom","Hansen","male",{country:"Norway"});c=C();c.dna=ownDna(c);c.people.push(mkPerson("friend","male",9,"Hagen",50));strip();c.dna=ownDna(c);c.people.forEach(p=>p.dna=ownDna({name:"old "+p.first}));delete c.looksV;
const me=c.dna.slice();normalize(S);assert.deepEqual(c.dna,me);assert.ok(rank(c.people.at(-1).dna)<=1);const once=everyone();normalize(S);S=JSON.parse(JSON.stringify(S));normalize(S);assert.equal(everyone(),once);
console.log("PASS: looks fit names, countries and gender, and older saves are redrawn only once");
console.log("PASS: families share skin tone, coloring and features; faces survive renames, births, adoption, heirs and older saves");
console.log("PASS: header, relationships, prompts, offline SVG portraits and deterministic reloads");
`;
const elements={};const document={getElementById(id){return elements[id]??={}},addEventListener(){},querySelectorAll(){return []}};
new Function("assert","document","window","localStorage",code+"\n"+tests)(assert,document,{addEventListener(){}},{getItem(){return null},setItem(){}});
