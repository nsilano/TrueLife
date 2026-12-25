// Check the actual built event library and exercise both branches of corrected prompts.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),path=require("node:path");
const web=path.join(__dirname,"..");
for(const f of fs.readdirSync(web+"/content").filter(x=>x.startsWith("events_"))){
 assert.equal(fs.readFileSync(web+"/content/"+f,"utf8"),fs.readFileSync(web+"/../TrueLife/Resources/Content/"+f,"utf8"),f+" Swift parity");
}
const h=fs.readFileSync(web+"/dist/index.html","utf8");
vm.runInNewContext(h.slice(h.indexOf("const CONTENT = "),h.indexOf("// ---------- Save ----------"))+`
const event=id=>EVENTS.find(e=>e.id===id);
const ids=new Set();
let choices=0,random=0;
for(const e of EVENTS){
 assert(!ids.has(e.id),e.id);ids.add(e.id);
 assert(e.text.trim()&&e.minAge<=e.maxAge,e.id);
 for(const c of e.choices||[]){
  choices++;assert(c.text.trim()&&(c.fight||c.result.trim()),e.id);
  if(c.chance!=null){random++;assert(c.chance>=0&&c.chance<=1&&c.failResult?.trim(),e.id);}
 }
}
function fresh(age=35,country="United States"){
 newLife("Test","Person","female",{country});S.pending=null;S.pq=[];const c=C();c.age=age;c.money=100000;c.st.mood=50;c.fameDev=70;return c;
}
const originalRnd=rnd;
function answer(id,i,roll){
 present(event(id));rnd=()=>roll;
 try{choose(i)}finally{rnd=originalRnd}
 return S.log.at(-1).e.at(-1)[0];
}
let c=fresh();
assert.equal(event("f_tabloid").choices[0].chance,.95);
assert.match(answer("f_tabloid",0,.94),/settled/);assert.equal(c.money,175000);assert(fame()>=70&&c.st.mood>50);
c=fresh();assert.match(answer("f_tabloid",0,.96),/filing deadline/);assert.equal(c.money,60000);assert(fame()<70&&c.st.mood<50);
c=fresh();assert.match(answer("p_borrow",0,.1),/paid you back in full/);assert.equal(c.money,100000);
c=fresh();answer("p_borrow",0,.99);assert.equal(c.money,99900);
c=fresh();c.people.push(mkPerson("sibling",null,30,c.last,60));answer("a_sibling_loan",0,.1);assert.equal(c.money,100000);
c=fresh();answer("a_lottery",1,.1);assert.equal(c.money,99995);
c=fresh(16,"Singapore");assert(!eligible(event("t_drivers_test")));assert(!eligible(event("t_learners_permit")));
c=fresh(16,"United States");assert(eligible(event("t_drivers_test")));
c=fresh(65);assert(!eligible(event("s_grandkid_visit")));assert(!eligible(event("s_grandkid")));
c.people.push(mkPerson("child",null,8,c.last,60));assert(!eligible(event("s_grandkid")));
const adult=mkPerson("child",null,25,c.last,60);c.people.push(adult);assert(eligible(event("s_grandkid")));
assert.equal(bind(tokensOf(event("s_grandkid")),"s_grandkid").ids.child,adult.id);
happen(event("s_grandkid"));assert(eligible(event("s_grandkid_visit")));
c=fresh();c.mem={needle_fit:true};assert(!eligible(event("a_flu_shot")));
console.log("PASS "+ids.size+" unique event definitions, "+choices+" choices, "+random+" random branches, data parity and corrected engine outcomes");
`,{assert,console});
