// Writes Tests/Fixtures/faces.json: faces worked out by the web game, which the Swift tests must match exactly.
// Run after changing the "Inherited faces" section of web/src/engine.js: node web/tools/face_fixture.js
const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../..");
const page=fs.readFileSync(root+"/web/dist/index.html","utf8"),code=page.slice(page.indexOf("const CONTENT ="),page.lastIndexOf("try{\n S=load();"));
const make=`
const FX={names:[],kids:[],fam:null};
newLife("Ana","Ngata","female",{country:"New Zealand"});C().people=[];
const N=[["Robin Smith","New Zealand"],["Zoé Müller","Germany"],["Yuki Tanaka","Canada"],["Sipho Naidoo","South Africa"],["Jamal Reed","United States"],["Wei Khan","Singapore"],["Rae Holt","Mexico"],["Unknown","Norway"],["Björk Okafor","Sweden"],["Thandi Botha","South Africa"],["José García","Spain"]];
for(const [n,k] of N){C().country=k;const i=n.indexOf(" "),p=i<0?{first:n}:{first:n.slice(0,i),last:n.slice(i+1)};FX.names.push([p.first,p.last||"",k,sexOf(p),cultureDna(p),cultureDna(p,true),ownDna(p)])}
C().country="Canada";
for(let i=0;i<N.length-1;i++){const a=FX.names[i][4],b=FX.names[i+1][4],p={first:"Kid"+i,last:"Lee",g:"male"};FX.kids.push([p.first,childDna(p,a,b),childDna(p,a),parentDna(p,{first:"Zed",last:"Q",dna:a},true),parentDna(p,{first:"Zed",last:"Q",dna:a},false)])}
const M=[];for(const g of ["male","female"])for(const age of [0,1,2,8,17,30,50,90])for(let i=0;i<4;i++)M.push([i,g,age,faceModel({first:"X",g,age,dna:FX.names[i][4]})]);
FX.models=M;
// a whole family
const c=S.c=blankCharacter();c.first="Ana";c.last="Reed";c.g="female";c.country="Brazil";c.looksV=2;S.tree=[{first:"Old",last:"Reed",g:"male",country:"Brazil",age:80},{first:"Tom",last:"Reed",g:"male",country:"Brazil",age:70}];S.log=[{age:3,e:[["You adopted Bo, a 3-year-old boy!"]]}];
const P=(id,first,last,g,rel,alive=true)=>({id,first,last,g,rel,age:30,close:50,alive});
c.people=[P("p1","Mia","Reed","female","mother"),P("p2","Tom","Reed","male","father",false),P("p3","Sam","Reed","male","sibling"),P("p4","Li","Wong","male","spouse"),P("p5","Bo","Reed","male","child"),P("p6","Fay","Reed","female","child"),P("p7","Sam","Reed","male","friend")];
settleFaces(c);FX.fam={me:c.dna,people:c.people.map(p=>p.dna),tree:S.tree.map(g=>g.dna)};
return FX;
`;
const elements={},document={getElementById(id){return elements[id]??={}},addEventListener(){},querySelectorAll(){return []}};
const out=new Function("document","window","localStorage",code+"\n"+make)(document,{addEventListener(){}},{getItem(){return null},setItem(){}});
fs.writeFileSync(root+"/Tests/Fixtures/faces.json",JSON.stringify(out));console.log(out.names.length+" people, "+out.kids.length+" children, "+out.models.length+" portraits");
