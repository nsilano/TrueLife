// ----- Pets: venues, yearly listings, buying -----
// Pets live in c.people with rel:"pet", so they show up in Relationships.
const PET_VENUES=[
 ["shelter","Animal Shelter","Rescue an animal in need",5,"animal_shelter"],
 ["cats","Cat Breeders","Buy a pure bred cat",5,"cat_breeders"],
 ["dogs","Dog Breeders","Buy a pure bred dog",5,"dog_breeders"],
 ["exotic","Exotic Pet Dealer","Look for an exotic pet",18,"exotic_pet_dealer"],
 ["horse","Horse Ranch","Buy a horse",18,"horse_ranch"],
 ["store","Pet Store","Visit the pet store",5,"pet_store"]];
const petHash=s=>{let h=0;for(const ch_ of s)h=(h*31+ch_.charCodeAt(0))>>>0;return h};
const r5=n=>Math.round(n/5)*5;
function petAgeLabel(p){const P=PETS[p.species]||PETS.dog;return p.age<1?P.baby:`${p.age}-Year Old ${p.species==="exotic"&&p.pk?p.pk:P.noun}`}
function petBreedBase(sp,breed){const R_=PET_COST_RANGE[sp],h=petHash(breed)%10;return R_[0]+(R_[1]-R_[0])*h/10}
function petListing(sp,breed,price,o){o=o||{};const P=PETS[sp];
 return{id:"L"+(S.nid++),sp,breed,first:pick(PET_NAMES),g:ch(.5)?"male":"female",age:o.age!=null?o.age:(P.life[1]>=10?ri(0,4):ri(0,2)),price,
  color:o.color||pick(PET_COLORS[sp]||PET_COLORS.other),mo:o.mo||P.mo,pk:o.pk||null,life:o.life||ri(P.life[0],P.life[1]),
  hl:ri(55,95),hp:ri(55,95),sm:ri(20,90),cz:ri(10,80),venue:o.venue||"store"}}
function breedListing(sp,breed,venue){return petListing(sp,breed,Math.max(50,r5(petBreedBase(sp,breed)*(.8+rnd()*.5))),{venue})}
function petMarket(){const c=C();if(c.petMkt&&c.petMkt.age===c.age)return c.petMkt;
 const M={age:c.age,shelter:[],cats:{},dogs:{},horse:[],store:[],exotic:null,catList:[],dogList:[]};
 const shy=[["dog","Mutt"],["dog","Mutt"],["dog","Bulldog"],["dog","Pointer"],["dog","Beagle"],["cat","House Cat"],["cat","House Cat"],["cat","Persian Cat"],["rabbit","Rabbit"],["fish","Betta Fish"]];
 for(const[sp,b]of shy.slice().sort(()=>rnd()-.5).slice(0,8))M.shelter.push(petListing(sp,b,ri(5,30)*5,{venue:"shelter",age:ri(0,9)}));
 const shuf=a=>a.slice().sort(()=>rnd()-.5);
 M.catList=shuf(PET_BREEDS.cat).slice(0,10).sort();M.dogList=shuf(PET_BREEDS.dog).slice(0,12).sort();
 for(const b of M.catList)M.cats[b]=Array.from({length:ri(2,4)},()=>breedListing("cat",b,"cats"));
 for(const b of M.dogList)M.dogs[b]=Array.from({length:ri(2,4)},()=>breedListing("dog",b,"dogs"));
 M.horse=shuf(PET_BREEDS.horse).slice(0,ri(4,6)).map(b=>breedListing("horse",b,"horse"));
 const sm=[["guinea","Guinea Pig",ri(20,60)],["parrot","Cockatiel",ri(60,180)],["fish","Goldfish",ri(5,15)],["parrot","Parakeet",ri(25,60)],["rabbit","Rabbit",ri(40,120)],["rat","Rat",ri(10,30)],["hamster","Hamster",ri(15,35)],["fish","Betta Fish",ri(10,25)]];
 M.store=shuf(sm).slice(0,5).map(([sp,b,pr])=>petListing(sp,b,pr,{venue:"store"}));
 M.store.push(petListing("dog",pick(PET_BREEDS.dog),ri(250,900),{venue:"store",age:0}),petListing("cat",pick(PET_BREEDS.cat),ri(150,600),{venue:"store",age:0}));
 M.store=shuf(M.store);
 const E=pick(EXOTICS);M.exotic=petListing("exotic",E[1],r5(ri(E[2][0],E[2][1])),{venue:"exotic",mo:E[3],pk:E[0],life:ri(E[4][0],E[4][1]),age:ri(1,Math.min(25,E[4][0])),color:pick(PET_COLORS.other)});
 c.petMkt=M;return M}
function allListings(){const M=petMarket();return[...M.shelter,...Object.values(M.cats).flat(),...Object.values(M.dogs).flat(),...M.horse,...M.store,...(M.exotic?[M.exotic]:[])]}
function petLabel(L){const P=PETS[L.sp];return L.age<1?P.baby:`${L.age}-Year Old ${L.sp==="exotic"?L.pk:P.noun}`}
const petAn=w=>/^[aeiou]/i.test(w)?"an":"a";
function petInfo(id){const L=allListings().find(x=>x.id===id),c=C();if(!L)return null;
 const kid=c.age<18,P=PETS[L.sp],V=PET_VENUES.find(v=>v[0]===L.venue);
 const where={shelter:"The shelter",cats:"The breeder",dogs:"The breeder",horse:"The ranch",store:"The pet store",exotic:"The exotic pet dealer"}[L.venue];
 const word=L.sp==="exotic"?L.breed.toLowerCase():L.breed,him=L.g==="male"?"him":"her";
 return{cat:L.sp==="exotic"?L.pk:cap(P.noun),title:L.sp==="exotic"?"Exotic Pet":L.venue==="shelter"?"Rescue":"New Pet",art:petArt(L.sp,L.breed),icon:"paw",a:"petbuy",
  desc:`${where} has ${petAn(word)} ${word} named ${L.first} available for ${money(L.price)}.`,
  rows:[["Age",L.age<1?`Under a year`:`${L.age} Year${L.age>1?"s":""}`],["Gender",cap(L.g)],["Color",L.color],["Price",money(L.price)],["Monthly Expense",money(L.mo)]],
  meters:[["Health",L.hl],["Happiness",L.hp],["Smarts",L.sm],["Craziness",L.cz]],
  note:kid&&(L.venue==="exotic"||L.venue==="horse")?"You're too young for this.":null,
  buttons:[[kid?"Beg your parents":L.venue==="shelter"?`Adopt ${him}`:`Buy ${him}`,L.id]]}}
function removeListing(id){const M=petMarket();M.shelter=M.shelter.filter(x=>x.id!==id);M.horse=M.horse.filter(x=>x.id!==id);M.store=M.store.filter(x=>x.id!==id);
 for(const k of Object.keys(M.cats))M.cats[k]=M.cats[k].filter(x=>x.id!==id);for(const k of Object.keys(M.dogs))M.dogs[k]=M.dogs[k].filter(x=>x.id!==id);if(M.exotic&&M.exotic.id===id)M.exotic=null}
function petBuy(id){const c=C(),L=allListings().find(x=>x.id===id);
 if(!L)return R("Someone else already took that one.",false);
 if(pets().length>=PET_MAX)return R("You have enough pets for now.",false);
 const home=homeInfo().kind;if(home==="none")return R("You can't keep a pet with nowhere to live.",false);
 if(c.age<5)return R("You're too young.",false);
 const kid=c.age<18,him=L.g==="male"?"him":"her";
 if(kid){if(L.venue==="exotic"||L.venue==="horse")return R("Your parents laugh. You're not old enough for that.",false);
  if(c.petBeg===c.age)return R("You already begged this year. Give your parents a rest.",false);
  const par=parents();const best=par.length?Math.max(...par.map(p=>p.close)):0;const cheap=L.price<=600?1:L.price<=1500?.75:.5;
  if(!ch(best/130*cheap)){c.petBeg=c.age;par.forEach(p=>closer(p.id,-2));add("mood",-3);return R(`You begged for ${L.first} the ${L.sp==='exotic'?L.breed.toLowerCase():L.breed}. Your parents said no.`)}}
 else{if(c.money<L.price)return R(`${L.first} costs ${money(L.price)}.`,false);c.money-=L.price}
 const p=mkPet(L.sp,{breed:L.breed,first:L.first,g:L.g,age:L.age,color:L.color,mo:L.mo,pk:L.pk,life:L.life,hl:L.hl,hp:L.hp,sm:L.sm,cz:L.cz});
 c.people.push(p);removeListing(id);glow(4);add("mood",ri(4,8));
 return R(kid?`Your parents caved. You got ${L.first}, a ${L.sp==='exotic'?L.breed.toLowerCase():L.breed}!`:`You ${L.venue==="shelter"?"adopted":"bought"} ${L.first}, ${petAn(L.breed)} ${L.sp==='exotic'?L.breed.toLowerCase():L.breed}. ${cap(him==="him"?"he":"she")}'s a new member of the family.`)}

function petStats(p){if(p.hl==null){p.hl=ri(55,95);p.hp=ri(55,95);p.sm=ri(20,90);p.cz=ri(10,80)}
 return`<div class="tbs">${traitBar("Health",p.hl,"#5EE6A8")}${traitBar("Happiness",p.hp,"#FFC857")}${traitBar("Smarts",p.sm,"#59C2FF")}${traitBar("Craziness",p.cz,"#FF7AB6")}</div>`+
  `<div class="muted" style="margin-top:8px">${esc(p.g==="male"?"Male":"Female")}${p.color?" · "+esc(p.color):""} · ${money(p.mo||65)}/month${p.pk?" · "+esc(p.pk):""}</div>`}
function petsMenu(){const c=C(),M=petMarket();let h=card(null,`<div class="muted">${c.age<18?"You'll need to beg your parents to get a pet.":"Pets cost money every month, but they love you back."} Pets you get show up under Relationships.</div>`);
 for(const[k,t,s,min,art]of PET_VENUES){
  if(c.age<min){h+=li({a:"noop",off:true,art,icon:"paw",title:t,sub:`Age ${min}+`,end:"🔒"});continue}
  if(k==="exotic"){h+=M.exotic?li({a:"petopen",x:M.exotic.id,art,icon:"paw",title:t,sub:s}):li({a:"noop",off:true,art,icon:"paw",title:t,sub:"Nothing in stock this year"});continue}
  h+=li({a:"go",x:"petshop|"+k,art,icon:"paw",title:t,sub:s,nav:true})}
 return h}
function petRows(L){return L.length?L.map(x=>li({a:"petopen",x:x.id,art:petArt(x.sp,x.breed),icon:"paw",title:x.first,t2:`(${x.breed})`,sub:petLabel(x)})).join(""):card(null,`<div class="muted">Nothing left here this year. Check back after your next birthday.</div>`)}
function petShopScreen(arg){const M=petMarket(),c=C();arg=arg||"shelter";
 if(arg==="shelter")return{title:"Animal Shelter",html:petRows(M.shelter)};
 if(arg==="store")return{title:"Pet Store",html:petRows(M.store)};
 if(arg==="horse")return{title:"Horse Ranch",html:petRows(M.horse)};
 if(arg==="cats")return{title:"Cat Breeders",html:M.catList.map(b=>li({a:"go",x:"petshop|cat:"+b,art:petArt("cat",b),icon:"paw",title:b,nav:true})).join("")};
 if(arg==="dogs")return{title:"Dog Breeders",html:sec("This Year's Breeds")+M.dogList.map(b=>li({a:"go",x:"petshop|dog:"+b,art:petArt("dog",b),icon:"paw",title:b,nav:true})).join("")};
 if(arg.startsWith("cat:")){const b=arg.slice(4);return{title:b,html:petRows(M.cats[b]||[])}}
 if(arg.startsWith("dog:")){const b=arg.slice(4);return{title:b,html:petRows(M.dogs[b]||[])}}
 return{title:"Pets",html:""}}
