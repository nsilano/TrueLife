// ---------- Shopping: stores, stock and purchases ----------
const STORES={
 bikes:{cat:"Bicycles",name:"Spoke & Sprocket Cycles",sub:"Shop for bicycles",icon:"run",kind:"bike",min:5},
 car_lo1:{cat:"Car Dealers",name:"Bargain Bob's Pre-Owned",sub:"Shop for used cars",icon:"car",kind:"car",tier:"low",min:16},
 car_lo2:{cat:"Car Dealers",name:"Curbside Auto Outlet",sub:"Shop for budget cars",icon:"car",kind:"car",tier:"low",min:16},
 car_hi1:{cat:"Car Dealers",name:"Meridian Motorworks",sub:"Shop for luxury cars",icon:"car",kind:"car",tier:"high",min:16},
 car_hi2:{cat:"Car Dealers",name:"Apex Performance Cars",sub:"Shop for sports & supercars",icon:"car",kind:"car",tier:"sport",min:16},
 jew_fine:{cat:"Jewelers",name:"Aurelle Fine Jewelers",sub:"Shop for fine jewelry",icon:"ring",kind:"jewel",min:13},
 jew_fake:{cat:"Jewelers",name:"Glitterbox Gem Mart",sub:"Shop for costume jewelry",icon:"ring",kind:"fake",min:10},
 music:{cat:"Music Stores",name:"Fretwell & Sons Music",sub:"Shop for instruments",icon:"music",kind:"instr",min:8},
 re_std:{cat:"Real Estate Brokers",name:"Harborview Realty",sub:"Shop for properties",icon:"home",kind:"home",tier:"std",min:18},
 re_lux:{cat:"Real Estate Brokers",name:"Summit & Crown Estates",sub:"Shop for luxury properties",icon:"home",kind:"home",tier:"lux",min:18},
 air:{cat:"Specialty Vehicle Dealers",name:"Skyline Light Aircraft",sub:"Cessnas & small planes",icon:"plane",kind:"plane",tier:"std",min:18},
 air_lux:{cat:"Specialty Vehicle Dealers",name:"Summit Executive Aviation",sub:"Jets & airliners",icon:"plane",kind:"plane",tier:"lux",min:18},
 heli:{cat:"Specialty Vehicle Dealers",name:"Altitude Rotorcraft",sub:"Shop for helicopters",icon:"plane",kind:"heli",min:18},
 boat:{cat:"Specialty Vehicle Dealers",name:"Tidewater Marine",sub:"Shop for boats & more",icon:"vehicle",kind:"boat",min:16}};
const STORE_CATS=["Bicycles","Car Dealers","Jewelers","Music Stores","Real Estate Brokers","Specialty Vehicle Dealers"];
const BRANDS=["Corvane","Halden","Brisk","Altavera","Zephra","Nordhal","Kessler","Auria"];
const CAR_LOW=[["Toyota Corolla",21000,0,"Sedan"],["Honda Civic",24000,0,"Sedan"],["Ford F-150",38000,1,"Pickup Truck"],["Chrysler Pacifica",40000,0,"Minivan"],["Subaru Outback",29000,0,"Wagon"],["Ford Mustang",32000,1,"Coupe"],["Nissan Rogue",28000,1,"SUV"],["Hyundai Elantra",21000,0,"Sedan"],["Chevrolet Malibu",26000,0,"Sedan"],["Mazda CX-5",29000,1,"SUV"],["Kia Soul",20000,0,"Hatchback"],["Volkswagen Golf",24000,0,"Hatchback"]];
const CAR_HIGH=[["Lincoln Continental",55000,5,"Sedan"],["Mercedes-Benz S-Class",115000,5,"Sedan"],["BMW 7 Series",100000,5,"Sedan"],["Cadillac Escalade",85000,5,"SUV"],["Range Rover",110000,5,"SUV"],["Bentley Continental GT",230000,6,"Coupe"],["Audi A8",95000,5,"Sedan"],["Tesla Model S",90000,5,"Sedan"],["Rolls-Royce Phantom",460000,6,"Sedan"],["Lexus LS",80000,5,"Sedan"]];
const CAR_SPORT=[["Chevrolet Corvette",70000,5,"Coupe"],["Porsche 911",120000,6,"Coupe"],["Ferrari 488",280000,8,"Coupe"],["Lamborghini Huracán",250000,8,"Coupe"],["McLaren 720S",300000,8,"Coupe"],["Aston Martin DB11",215000,7,"Coupe"],["Nissan GT-R",115000,6,"Coupe"],["Ford GT",500000,8,"Coupe"],["Bugatti Chiron",3000000,10,"Hypercar"],["Koenigsegg Jesko",2800000,10,"Hypercar"]];
const STREETS=["Maple","Cedar","Harbor","Willow","Birch","Summit","Lakeview","Orchard","Ridge","Meadow","Sunset","Foxglove","Heron","Juniper","Larkspur","Quarry"],ROADS=["St","Ave","Ln","Dr","Blvd","Way","Ct","Rd"];
const addrOf=()=>`${ri(10,9899)} ${pick(STREETS)} ${pick(ROADS)}`;
// [name, key, minPrice, maxPrice, beds range, baths range, mood]
const HOME_STD=[["Condo","condo",140000,320000,[1,2],[1,2]],["Townhouse","townhouse",220000,430000,[2,3],[1,3]],["Ranch Home","ranch",240000,470000,[3,4],[2,3]],["Colonial Home","colonial",320000,640000,[3,5],[2,4]],
 ["Craftsman Home","craftsman",290000,580000,[3,4],[2,3]],["Bungalow","bungalow",170000,380000,[2,3],[1,2]],["Farmhouse","farmhouse",200000,540000,[3,5],[2,3]],["Fixer-Upper","fixer",70000,190000,[2,4],[1,2]],["Starter Home","starterh",200000,300000,[2,3],[1,2]]];
const HOME_LUX=[["Penthouse","penthouse_o",900000,6000000,[2,5],[2,5]],["Modern Glass House","modernh",1200000,9000000,[4,7],[3,7]],["Villa","villa",2000000,12000000,[5,8],[4,8]],["Lakefront Estate","lakeh",2500000,15000000,[5,9],[4,9]],
 ["Chateau","chateau",4000000,25000000,[6,12],[5,10]],["Oceanfront Mansion","ocean",5000000,40000000,[7,14],[6,14]],["Hilltop Castle","castle",8000000,60000000,[10,20],[8,16]]];
const HMOOD={condo:3,townhouse:4,ranch:5,colonial:6,craftsman:6,bungalow:4,farmhouse:5,fixer:1,starterh:5,penthouse_o:9,modernh:10,villa:11,lakeh:11,chateau:12,ocean:13,castle:14};
for(const[,k]of[...HOME_STD,...HOME_LUX])HOMES[k]={name:({condo:"Condo",townhouse:"Townhouse",ranch:"Ranch home",colonial:"Colonial home",craftsman:"Craftsman home",bungalow:"Bungalow",farmhouse:"Farmhouse",fixer:"Fixer-upper",starterh:"Starter home",penthouse_o:"Penthouse",modernh:"Modern glass house",villa:"Villa",lakeh:"Lakefront estate",chateau:"Chateau",ocean:"Oceanfront mansion",castle:"Hilltop castle"})[k],kind:"own",price:0,mood:HMOOD[k]};
const BIKES=[["Kids' Bike",80,260],["BMX Bike",150,500],["Cruiser",220,700],["Mountain Bike",400,1800],["Road Bike",600,3500],["Electric Bike",1200,4500],["Racing Bike",2500,9000]];
const FINE=[["Silver Pendant",300,1200],["Gold Chain",900,4500],["Pearl Necklace",1500,8000],["Diamond Stud Earrings",2000,12000],["Sapphire Bracelet",3500,20000],["Diamond Ring",4000,60000],["Platinum Watch",6000,90000],["Emerald Necklace",15000,150000],["Diamond Tennis Bracelet",25000,200000],["Royal Tiara",90000,900000]];
const FAKE=[["Cubic Zirconia Ring",15,120],["Gold-Plated Chain",20,150],["Costume Pearls",12,90],["Faux Diamond Studs",18,110],["Fake Designer Watch",30,250],["Plastic Tiara",8,40]];
const INSTR=[["Ukulele",60,220],["Acoustic Guitar",250,1200],["Electric Guitar",350,2800],["Keyboard",300,2200],["Drum Kit",500,4500],["Violin",400,6000],["Saxophone",700,5500],["Grand Piano",8000,45000],["DJ Rig",900,6000]];
const PLANES=[["Cessna 152",40000,110000,"Propeller"],["Piper PA-28 Cherokee",80000,300000,"Propeller"],["Cessna 172 Skyhawk",120000,450000,"Propeller"],["Cessna 182 Skylane",200000,650000,"Propeller"],["Cirrus SR22",400000,1000000,"Propeller"],["Beechcraft Bonanza G36",600000,1300000,"Propeller"],["Cessna 208 Caravan",1800000,3200000,"Propeller"]];
const PLANES_LUX=[["Pilatus PC-12 NGX",4000000,6500000,"Propeller"],["HondaJet Elite II",3500000,7500000,"Jet"],["Embraer Phenom 300E",5000000,10000000,"Jet"],["Cessna Citation Latitude",9000000,17000000,"Jet"],["Learjet 75",6000000,11000000,"Jet"],["Gulfstream G280",14000000,26000000,"Jet"],["Bombardier Challenger 350",13000000,28000000,"Jet"],["Gulfstream G500",30000000,50000000,"Jet"],["Gulfstream G650ER",45000000,72000000,"Jet"],["Bombardier Global 7500",55000000,78000000,"Jet"],["Gulfstream G700",60000000,80000000,"Jet"],["Boeing 737 BBJ",60000000,110000000,"Jet"],["Boeing 787 Dreamliner",110000000,250000000,"Jet"],["Boeing 747-8 Intercontinental",200000000,420000000,"Jet"],["Promo Blimp",40000000,72000000,"Blimp"]];
const HELIS=[["Robin Light Helicopter",300000,700000,"Helicopter"],["Gryphon Executive Chopper",2500000,9000000,"Helicopter"],["Rescue Rotor",1200000,3500000,"Helicopter"]];
const BOATS=[["Jet Ski",7000,16000,"Watercraft"],["Dinghy",1500,6000,"Boat"],["Fishing Boat",25000,70000,"Boat"],["Speedboat",60000,160000,"Boat"],["Sailboat",80000,320000,"Boat"],["Cabin Cruiser",300000,900000,"Boat"],["Yacht",1500000,9000000,"Yacht"],["Superyacht",25000000,180000000,"Yacht"]];
const nearest=(x,n)=>Math.round(x/n)*n;
function makeStock(id){const X=STORES[id],out=[];const n=X.kind==="home"?ri(8,10):X.kind==="car"?ri(6,9):ri(5,8);
 const seen=new Set();for(let i=0;i<n;i++){const lid=id+"-"+i;let L,tries=0;do{L=null;
  if(X.kind==="car"){const T=X.tier==="low"?CAR_LOW:X.tier==="high"?CAR_HIGH:CAR_SPORT,t=pick(T),age=X.tier==="low"?ri(2,17):ri(0,4),cond=X.tier==="low"?ri(30,88):ri(82,100);
   const f=(1-.07*age)*(.65+cond/200)*(.92+rnd()*.16);L={name:t[0],price:Math.max(1500,nearest(t[1]*f,X.tier==="low"?50:500)),age,cond,miles:initialCarMiles(age,X.tier,t[2],t[3]),mood:t[2],tier:X.tier,body:t[3]}}
  else if(X.kind==="home"){const T=pick(X.tier==="std"?HOME_STD:HOME_LUX),cond=T[1]==="fixer"?ri(15,45):X.tier==="std"?ri(35,100):ri(70,100),age=T[1]==="fixer"?ri(40,110):X.tier==="std"?ri(0,90):ri(0,200);
   const base=T[2]+rnd()*(T[3]-T[2]);const price=nearest(base*(.72+cond/360),X.tier==="std"?1000:5000);
   L={type:T[1],name:T[0],addr:addrOf(),beds:ri(T[4][0],T[4][1]),baths:ri(T[5][0],T[5][1]),age,cond,price,mood:HMOOD[T[1]]}}
  else if(X.kind==="bike"){const t=pick(BIKES);L={name:t[0],price:nearest(t[1]+rnd()*(t[2]-t[1]),10),cond:ri(60,100)}}
  else if(X.kind==="jewel"){const t=pick(FINE);L={name:t[0],price:nearest(t[1]+rnd()*(t[2]-t[1])*.4,50),cond:100}}
  else if(X.kind==="fake"){const t=pick(FAKE);L={name:t[0],price:nearest(t[1]+rnd()*(t[2]-t[1]),5),cond:100}}
  else if(X.kind==="instr"){const t=pick(INSTR);L={name:t[0],price:nearest(t[1]+rnd()*(t[2]-t[1]),10),cond:ri(70,100)}}
  else{const T=X.kind==="plane"?(X.tier==="lux"?PLANES_LUX:PLANES):X.kind==="heli"?HELIS:BOATS,t=pick(T);L={name:t[0],price:nearest(t[1]+rnd()*(t[2]-t[1]),1000),cond:ri(60,100),cls:t[3],age:ri(0,12)}}
  }while(L&&seen.has(L.name+(L.addr||""))&&++tries<25);if(seen.has(L.name+(L.addr||"")))continue;seen.add(L.name+(L.addr||""));L.id=lid;out.push(L)}
 return out.sort((a,b)=>b.price-a.price)}
function stock(id){if(!S.market||S.market.yr!==C().age)S.market={yr:C().age,L:{}};
 if(!S.market.L[id])S.market.L[id]=makeStock(id);return S.market.L[id]}
const findL=(sid,lid)=>stock(sid).find(x=>x.id===lid);
function storeStop(X){const c=C();if(c.prison)return"You can't shop from prison.";if(c.age<X.min)return X.kind==="car"?"You must be 16 to buy a car.":c.age<18&&X.min>=18?"You must be 18 to shop here.":"You're too young to shop here.";
 return null}
function loanTerms(price){const c=C(),down=Math.round(price*.2),loan=price-down,pay=Math.round(loan*.0726);
 const income=incomeNow()+Math.round((ppl("spouse")[0]?.income||0)*.5);
 return{down,loan,pay,need:Math.round(pay*2.5),income}}
// Asset-backed alternative: five years of mortgage, upkeep and existing debt payments must remain after the down payment.
function mortgageReserve(t,L){const c=C(),homes=[c.home,...(c.props||[])];
 const debt=homes.reduce((n,p)=>n+(p.mortgage>0?p.pay||0:0),0)+allCars().reduce((n,k)=>n+(k.loan>0?k.pay||k.loan:0),0)+(c.loans||[]).reduce((n,l)=>n+l.pay,0)+(c.loan>0?Math.min(c.loan,Math.max(1500,Math.round(c.loan*.1))):0);
 return 5*(t.pay+upkeepOf({value:L.price,cond:L.cond})+debt)}
function soldOut(sid,lid){const a=stock(sid);const i=a.findIndex(x=>x.id===lid);if(i>=0)a.splice(i,1)}
let _art=null;
const deal=(title,body,tone)=>R(body,true,{kicker:"Purchase",art:_art,title,tone:tone||"yes",body,bars:[],money:0});
const denied=(title,body)=>R(body,true,{kicker:"Denied",title,tone:"no",body,bars:[],money:0});
function buyListing(sid,lid,mode){const X=STORES[sid],c=C();if(!X)return R("Unknown store.",false);const L=findL(sid,lid);if(!L)return R("That one just sold.",false);
 const stop=storeStop(X);if(stop)return R(stop,false);
 if(c.money<(mode==="mortgage"||mode==="loan"?Math.round(L.price*.2):L.price))return R(mode==="mortgage"?`You need ${money(Math.round(L.price*.2))} for the down payment.`:`You can't afford ${L.name} (${money(L.price)}).`,false);
 return act(0,()=>{const price=L.price,it=C();_art=listArt(X,L)||STORE_ART[sid]||null;
  if(X.kind==="car"){const trade=0,fin=mode==="loan";let loan=0,pay=0;
   if(fin){creditInquiry();const t=loanTerms(price);loan=t.loan;pay=Math.round(loan*.24);if(t.income<pay*2.5)return denied("Loan denied",pick([`The finance manager slid your application back across the desk. They'd want ${money(Math.round(pay*2.5))} a year in income for this one.`,`Declined. The lender wants to see about ${money(Math.round(pay*2.5))} a year in income before financing ${money(loan)}.`]))}
   it.money-=(fin?price-loan:price)-trade;
   if(it.car)it.cars.push(it.car);
   it.car={id:"x",name:L.name,mood:L.mood,value:price,cond:L.cond,tier:L.tier,body:L.body,yrs0:L.age,bought:it.age,loan,pay,miles:L.miles??initialCarMiles(L.age||0,L.tier,L.mood,L.body)};glow(4);soldOut(sid,lid);
   return deal("Nice ride!",`You bought a ${L.name} for ${money(price)}${fin?` with a car loan (${money(pay)} a year)`:""}${trade?` and traded in your old car for ${money(trade)}`:""}.`)}
  if(X.kind==="home"){const t=loanTerms(price);
   if(mode==="mortgage")creditInquiry();const reserve=mortgageReserve(t,L),backed=it.money-t.down>=reserve;
   if(mode==="mortgage"&&t.income<t.need&&!backed)return denied("Mortgage denied",`The bank needs ${money(t.need)} in yearly income or ${money(reserve)} in cash reserves after the down payment. You have ${money(t.income)} in qualifying income and ${money(Math.max(0,it.money-t.down))} left after the down payment.`);
   it.money-=mode==="mortgage"?t.down:price;const rec={type:L.type,name:L.name,addr:L.addr,beds:L.beds,baths:L.baths,age:L.age,cond:L.cond,value:price,mortgage:mode==="mortgage"?t.loan:0,pay:mode==="mortgage"?t.pay:0,bought:it.age,paid:price,rented:false};
   soldOut(sid,lid);glow(6);
   if(homeInfo().kind==="own"){it.props.push(rec);return deal("Property acquired!",`You bought ${aOrAn(L.name)} ${L.name.toLowerCase()} at ${L.addr} as an investment. List it for rent from its property page to start earning about ${money(marketRent(rec))} a month.`+(mode==="mortgage"&&t.income<t.need?" Your cash reserves secured the mortgage.":""))}
   it.home=rec;return deal("Welcome home!",`You bought ${aOrAn(L.name)} ${L.name.toLowerCase()} at ${L.addr} for ${money(price)}${mode==="mortgage"?" with a mortgage":" in cash"}. You moved in right away.`+(mode==="mortgage"&&t.income<t.need?" Your cash reserves secured the mortgage.":""))}
  if(X.kind==="plane"||X.kind==="heli"){if(!it.lic.pilot&&!employee("pilot")){return denied("Grounded",pick(["The salesperson asked if you could point to the pilot's seat. You need a pilot's license or a hired private pilot to buy this.","The salesperson suggested flight school or hiring a private pilot first.","The dealer needs you to have a pilot's license or a hired private pilot."]))}}
  if(X.kind==="boat"&&!it.lic.boat&&!employee("captain"))return denied("Adrift",pick(["The dockmaster asked to see your boating license. You need a boating license or hired captain.","The salesperson asked you to hire a captain or obtain a boating license.","The salesperson said, kindly, that you need a boating license or a hired captain."]));
  if(X.kind==="plane"||X.kind==="heli"||X.kind==="boat"){it.money-=price;it.garage.push({kind:X.kind,name:L.name,cls:L.cls,cost:price,value:price,cond:L.cond,bought:it.age,up:X.kind==="boat"?.05:.035,fix:X.kind==="boat"?900:X.kind==="heli"?8000:6000,dep:X.kind==="boat"?.06:.04});
   glow(5);soldOut(sid,lid);const needsTraining=X.kind!=="boat"&&employee("pilot")&&!pilotCertified(L.name);return deal(X.kind==="boat"?"Anchors aweigh!":needsTraining?"Aircraft acquired!":"Cleared for takeoff!",`You bought a ${L.name} for ${money(price)}.`+(needsTraining?" Your pilot must be certified for this model before flying it.":""))}
  if(it.items.length>=30)return denied("Full house","You've got too much stuff. Sell something first.");
  it.money-=price;const base={id:X.kind,name:L.name,cost:price,bought:it.age};
  if(X.kind==="jewel"){it.items.push({...base,hold:true,fine:true});add("mood",4);it.fresh=Math.min(10,it.fresh+4);add("charm",price>=20000?2:1);soldOut(sid,lid);return deal("Something sparkly",`You bought a ${L.name.toLowerCase()} for ${money(price)}. It will hold its value.`)}
  if(X.kind==="fake"){it.items.push({...base,fake:true});add("mood",2);it.fresh=Math.min(10,it.fresh+1);soldOut(sid,lid);
   return ch(.1)?deal("Busted",`You bought a ${L.name.toLowerCase()} for ${money(price)}. A friend squinted at it and said "that's cute. Is it real?" You said yes.`,"no"):deal("Shiny",`You bought a ${L.name.toLowerCase()} for ${money(price)}. Nobody will know. It's worth almost nothing, but it looks great.`)}
  if(X.kind==="instr"){it.items.push({...base,instr:true,dep:.9});add("mood",3);soldOut(sid,lid);return deal("Music to your ears",`You bought ${aOrAn(L.name)} ${L.name.toLowerCase()} for ${money(price)}. Your music practice will go a lot better now.`)}
  if(X.kind==="bike"){it.items.push({...base,bike:true,dep:.8});add("fitness",2);add("mood",3);soldOut(sid,lid);return deal("Ready to ride",`You bought a ${L.name.toLowerCase()} for ${money(price)}.`)}
  return R("Nothing happened.",false)})}
// Selling & maintenance
function sellProp(i){const c=C(),p=c.props[+i];if(!p)return R("Pick a property.",false);const eq=Math.round(p.value-p.mortgage);return act(0,()=>{c.money+=eq;c.props.splice(+i,1);return R(`You sold the ${p.name.toLowerCase()} at ${p.addr} and walked away with ${money(eq)}.`)})}
function renovate(which){const c=C(),p=which==="home"?c.home:c.props[+which];if(!p||p.cond==null)return R("Nothing to renovate.",false);if(which==="home"&&homeInfo().kind!=="own")return R("You don't own this place.",false);
 if(p.cond>=90)return R("It's in great shape already.",false);const cost=Math.round(p.value*.045*(100-p.cond)/50)+500;if(c.money<cost)return R(`Renovations would cost ${money(cost)}.`,false);
 return act(0,()=>{c.money-=cost;p.cond=Math.min(100,p.cond+ri(35,55));p.value=Math.round(p.value*1.04);glow(2);return R(`You paid ${money(cost)} to renovate. The place looks new again.`)})}
function sellGarage(i){const c=C(),g=c.garage[+i];if(!g)return R("Pick a vehicle.",false);return act(0,()=>{c.money+=g.value;c.garage.splice(+i,1);return R(`You sold your ${g.name} for ${money(g.value)}.`)})}
function useGarage(i,withStaff=false){const c=C(),g=c.garage[+i];if(!g)return R("Pick a vehicle.",false);if(c.prison)return R("You're in prison.",false);if(g.used===c.age)return R("You already took it out this year.",false);const role=staffRole(g),m=employee(role);if(withStaff&&m&&role==="pilot"&&!pilotCertified(g.name))return R("Your pilot needs certification for the "+g.name+".",false);if(withStaff&&!m||!withStaff&&!c.lic[role==="pilot"?"pilot":"boat"])return R("You need the appropriate license or hired crew.",false);const fuel=Math.max(50,Math.round(g.value*.002)),fee=withStaff?staffFee(role,g):0;const stop=withStaff&&staffTripStop(role,fuel+fee);if(stop)return R(stop,false);if(c.money<fuel+fee)return R(`The outing costs ${money(fuel+fee)}.`,false);
 return act(10,()=>{g.used=c.age;c.money-=fuel+fee;if(withStaff)m.trips=(m.trips||0)+1;add("mood",ri(5,9));calm(12);add("stress",-8);glow(2);
  if(g.cond<30&&ch(.3)){add("mood",-4);return R(`Your ${g.name} broke down halfway. You spent the day waiting for help.`)}
  return R(withStaff?`${m.name} took you out in your ${g.name}. You paid ${money(fuel+fee)} in total: ${money(fee)} for their service and ${money(fuel)} for fuel.`:pick(g.kind==="boat"?[`You spent the day on the water in your ${g.name}.`,`You cruised out at sunrise and watched the sea turn gold.`]:[`You took your ${g.name} up for a spin and the world looked tiny.`,`You flew somewhere just for lunch. Because you can.`]))})}
const storesIn=cat=>Object.entries(STORES).filter(([,X])=>X.cat===cat);

// ----- Purchase prompt: everything you buy shows this popup first -----
const CAR_COLORS=["White","Black","Silver","Gray","Red","Blue","Green","Yellow","Orange","Burgundy"];
const idSum=s=>[...String(s)].reduce((a,c)=>a+c.charCodeAt(0),0);
const racingClass=m=>m<=1?"D":m<=4?"C":m===5?"B":m===6?"A":"S";
// Preserve every action ID; only standardize the way the player dismisses an ask.
const promptDismissal=([label,mode])=>/^cancel(?:\||$)/.test(String(mode))||/^(Back|Cancel|Never mind)$/i.test(label);
function promptButtons(b){const actions=b.buttons.filter(x=>!promptDismissal(x)),label=actions.length?"Never mind":"Back";let seen=false;
 return b.buttons.flatMap(([l,m])=>{if(!promptDismissal([l,m]))return [[l,m]];if(seen)return [];seen=true;return [[/^(Got it|OK)$/i.test(l)?l:label,m]]})}
const promptAutoClose=b=>!b.noclose&&!b.buttons.some(promptDismissal);
function purchaseInfo(sid,lid){const X=STORES[sid],L=X&&findL(sid,lid),c=C();if(!L)return null;
 const o={sid,lid,icon:X.icon,art:listArt(X,L)||STORE_ART[sid],title:L.name,cat:"Item",desc:"",rows:[["Price",money(L.price)]],buttons:[["Buy it","cash"]],note:storeStop(X)||"",warn:X.kind==="car"&&!c.license?"Careful: you don't have a driver's license. If you get pulled over, you could be arrested.":""};
 const R=(l,v)=>o.rows.push([l,v]);
 if(X.kind==="car"){const used=L.age>0;o.cat="Car";o.desc=`Buy this ${used?L.age+"-year old":"brand new"} ${L.name} today!`;
  R("Status",used?"Used":"New");R("Color",CAR_COLORS[idSum(lid)%CAR_COLORS.length]);R("Type",L.body||"Car");R("Racing Class",racingClass(L.mood||0));
  if(used)R("Mileage",L.miles.toLocaleString()+" mi");R("Condition",condWord(L.cond));R("Yearly Expense",money(Math.round(L.price*.08)+1200));
  o.buttons=[["Apply for a car loan","loan"],["Buy it with cash","cash"]]}
 else if(X.kind==="home"){const t=loanTerms(L.price),up=upkeepOf({value:L.price,cond:L.cond});o.cat="Property";o.desc=`This ${L.name.toLowerCase()} at ${L.addr} could be yours.`;
  R("Address",L.addr);R("Size",`${L.beds} bed / ${L.baths} bath`);R("Age",L.age+" years");R("Condition",condWord(L.cond));R("Yearly Upkeep",money(up));R("Yearly Mortgage",money(t.pay));R("Down Payment",money(t.down));
  if(homeInfo().kind==="own")R("Rents for",money(marketRent({value:L.price,cond:L.cond}))+"/mo");
  o.buttons=[["Apply for a mortgage","mortgage"],["Buy it with cash","cash"]]}
 else if(X.kind==="plane"||X.kind==="heli"||X.kind==="boat"){o.cat=X.kind==="boat"?"Boat":"Aircraft";o.desc=`Take this ${L.name} home today!`;R("Type",L.cls);R("Age",L.age+" years");R("Condition",condWord(L.cond));
  R("Yearly Expense",money(Math.round(L.price*(X.kind==="boat"?.05:.035)+(X.kind==="boat"?900:X.kind==="heli"?8000:6000))));R("Requires",X.kind==="boat"?"Boating license or captain":"Pilot’s license or model-certified crew");if(X.kind!=="boat")R("Annual crew cost",money(px(pilotProfile(L.name).salary))+"/yr");o.buttons=[["Buy it with cash","cash"]]}
 else{o.cat=X.kind==="jewel"||X.kind==="fake"?"Jewelry":X.kind==="instr"?"Instrument":X.kind==="bike"?"Bicycle":"Item";o.desc=`Add this ${L.name.toLowerCase()} to your collection.`;
  if(X.kind==="jewel")R("Holds its value","Yes");if(X.kind==="fake")R("Resale value","Next to nothing");R("Condition",condWord(L.cond))}
 return o}
const condWord=v=>v>=85?"Excellent":v>=65?"Good":v>=45?"Fair":v>=25?"Poor":"Wrecked";
