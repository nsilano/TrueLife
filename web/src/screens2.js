// ---------- v5 screens: Shopping, Properties, Garage, Occupation menu ----------
const pageNote=t=>card(null,`<div class="muted" style="font-size:13px">${t}</div>`);
const carCondTxt=v=>v>=85?"Excellent":v>=65?"Good":v>=45?"Fair":v>=25?"Poor":"Wrecked";
// ----- Shopping -----
function shoppingScreen(){const c=C();let h="";
 if(c.age<5)return{title:"Shopping",html:card(null,`<div class="muted">You're too young to shop on your own.</div>`)};
 for(const cat of STORE_CATS){const L=storesIn(cat).filter(([,X])=>c.age>=Math.min(X.min,X.min>=16?18:X.min)||true);
  h+=sec(cat)+L.map(([id,X])=>li({a:"go",x:"store|"+id,nav:true,icon:X.icon,art:STORE_ART[id],title:X.name,sub:X.sub,off:false})).join("")}
 h+=sec("General Stores")+li({a:"go",x:"group|shopping",nav:true,icon:"bag",title:"Westgate Mall",sub:"Clothes, tech, furniture and more"});
 return{title:"Shopping",html:h}}
function listingSub(X,L){const p=money(L.price);
 if(X.kind==="car")return`${p} · ${L.age?L.age+" yr old":"Brand new"} · ${carCondTxt(L.cond)}`;
 if(X.kind==="home")return`${p} · ${L.beds}bd/${L.baths}ba · ${carCondTxt(L.cond)}`;
 if(X.kind==="plane"||X.kind==="heli"||X.kind==="boat")return`${p} · ${L.cls}`;return p}
function storeScreen(sid){const X=STORES[sid];if(!X)return{title:"Store",html:""};const c=C(),stop=storeStop(X);
 let h=stop?card(null,`<div style="color:var(--yellow);font-weight:700">${esc(stop)}</div>`):"";
 const L=stock(sid);h+=L.length?L.map(x=>li({a:"shop",x:sid+"|"+x.id,nav:true,icon:X.icon,art:listArt(X,x),title:x.name+(x.addr?` (${x.addr})`:""),sub:listingSub(X,x)})).join(""):card(null,`<div class="muted">Everything here sold out. New stock arrives next year.</div>`);
 return{title:X.name,html:h}}
function listingScreen(arg){const[sid,lid]=split(arg),X=STORES[sid],L=X&&findL(sid,lid),c=C();
 if(!L)return{title:"Sold",html:card(null,`<div class="muted" style="text-align:center">That one just sold.</div>`)};
 const stop=storeStop(X);let d="";
 if(X.kind==="car")d=il("Price",money(L.price))+il("Age",L.age?L.age+" years":"Brand new")+il("Mileage",L.miles.toLocaleString()+" mi")+il("Yearly costs",money(Math.round(L.price*.08)+1200));
 else if(X.kind==="home"){const t=loanTerms(L.price),up=upkeepOf({value:L.price,cond:L.cond});
  d=il("Price",money(L.price))+il("Address",L.addr)+il("Size",`${L.beds}bd/${L.baths}ba`)+il("Age",L.age+" years")+il("Yearly upkeep",money(up))+il("Yearly mortgage",money(t.pay))+il("Down payment (20%)",money(t.down))+(homeInfo().kind==="own"?il("Rents for",money(rentOf({value:L.price,cond:L.cond}))+"/yr","var(--green)"):"")}
 else if(X.kind==="plane"||X.kind==="heli"||X.kind==="boat")d=il("Price",money(L.price))+il("Type",L.cls)+il("Age",L.age+" years")+il("Yearly upkeep",money(Math.round(L.price*(X.kind==="boat"?.05:.035)+(X.kind==="boat"?900:X.kind==="heli"?8000:6000))))+(X.kind!=="boat"?il("Requires","Pilot's license",c.lic.pilot?"var(--green)":"var(--coral)"):"");
 else d=il("Price",money(L.price))+(X.kind==="jewel"?il("Holds its value","Yes","var(--green)"):X.kind==="fake"?il("Resale value","Next to nothing","var(--coral)"):"");
 let h=card(X.kind==="home"?"Property":"Item",`<div class="big">${esc(L.name)}</div>${d}`+(L.cond!=null&&X.kind!=="jewel"&&X.kind!=="fake"?statRow("Condition",L.cond):""));
 if(stop)h+=card(null,`<div style="color:var(--yellow);font-weight:700">${esc(stop)}</div>`);
 else if(X.kind==="home")h+=`<button class="prim" style="margin:0 16px 10px;width:calc(100% - 32px)" data-a="buyl" data-x="${sid}|${lid}|mortgage">Apply for a mortgage</button><button class="prim alt" style="margin:0 16px;width:calc(100% - 32px)" data-a="buyl" data-x="${sid}|${lid}|cash">Buy it with cash</button>`;
 else{h+=`<button class="prim" style="margin:0 16px;width:calc(100% - 32px)" data-a="buyl" data-x="${sid}|${lid}|cash"${c.money<L.price?" disabled":""}>${c.money<L.price?"Can't afford":"Buy it · "+money(L.price)}</button>`;
  if(X.kind==="car")h+=`<button class="prim alt" style="margin:10px 16px 0;width:calc(100% - 32px)" data-a="buyl" data-x="${sid}|${lid}|loan"${c.money<L.price*.2?" disabled":""}>Finance it · ${money(Math.round(L.price*.2))} down</button>`}
 return{title:X.kind==="home"?"Property":X.name,html:h}}
// ----- Properties -----
function pmTermRows(){const T=pmTerms();return sec("Terms")+li({a:"pmask",x:"pmcr|0",nav:true,icon:"id",title:"Minimum Credit Score",sub:pmCr(T.minCr)+" · tenants below this are turned away"})+li({a:"pmask",x:"pmmk|0",nav:true,icon:"coin",title:"Rent Markup",sub:pmMk(T.markup)+" vs market rent · higher rent, fewer applicants"})+li({a:"pmauto",x:"0",icon:"doc",title:"Auto-Adjust Rent",checked:T.auto,sub:"Every two years, your manager can raise rent toward market if the tenant is happy and can afford it."})}
function propmgrScreen(){const c=C(),m=c.pm;
 if(!m)return{title:"Property Manager",html:card(null,`<div class="muted">A manager finds tenants, handles move-outs and (from Professional up) inspects and bills tenants for damage. They take a cut of the rent plus a yearly fee per property capped at 0.1% of its value. You own ${c.props.length}.</div>`)+pmCands().map((x,i)=>li({face:x,a:"pmask",x:"pmhire|"+i,icon:"id",title:x.name,t2:`(${x.tag})`,sub:`${x.pct}% of rent + up to ${money(pmRetainer(x))} per property · ${x.does}`})).join("")+pmTermRows()};
 const r=m.rep||{},rev=c.props.reduce((s,p)=>s+rentOf(p),0);
 return{title:"Property Manager",html:card(null,portrait(m,56)+il("Manager",m.name)+il("Level",m.tag)+il("Cut of the rent",m.pct+"%")+il("Fee per property","Up to "+money(pmRetainer(m))+"/yr (0.1% value cap)")+il("Properties",String(c.props.length))+il("Estimated yearly cost",money(pmFee(rev,m)),"var(--coral)"))
  +card("Last year",il("Tenants found",String(r.found||0))+il("Move-outs handled",String(r.out||0))+il("Inspections",String(r.insp||0))+il("Repairs",String(r.repairs||0))+il("Rents raised",String(r.raised||0))+il("Raises held back",String(r.held||0))+il("Tenant care visits",String(r.care||0))+il("Fees paid",money(r.fee||0)))
  +pmTermRows()+li({a:"pmask",x:"pmfire|0",icon:"x",title:"Let "+m.name+" Go",sub:"Run the rentals yourself again"})}}
const propRowOwned=([p,i])=>li({a:"go",x:"property|"+i,nav:true,icon:"home",art:homeArt(p.type),title:p.addr,t2:`(${p.name})`,sub:"Condition",bar:p.cond??60});
const propRowRented=([p,i])=>li({a:"go",x:"property|"+i,nav:true,icon:"home",art:homeArt(p.type),title:p.addr,t2:`(${p.name})`,sub:`Satisfaction · ${money(p.tn.rent)}/mo`,bar:p.tn.sat});
// Three or more properties in a group collapse into one row that opens a list.
function propGroupRow(kind,L){const rented=kind==="rented",tot=L.reduce((s,[p])=>s+(rented?p.tn.rent:0),0),avg=Math.round(L.reduce((s,[p])=>s+(rented?p.tn.sat:(p.cond??60)),0)/L.length);
 return li({a:"go",x:"proplist|"+kind,nav:true,icon:"home",art:rented?"real_estate_portfolio":null,title:rented?"Rented Properties":"Owned Properties",t2:`(${L.length})`,sub:rented?`${money(tot)}/mo total rent · average satisfaction`:"Average condition",bar:avg})}
function proplistScreen(kind){const c=C();c.props.forEach(ensureTenant);const rented=kind==="rented",L=c.props.map((p,i)=>[p,i]).filter(([p])=>rented?p.tn:!p.tn);
 return{title:rented?"Rented Properties":"Owned Properties",html:L.length?L.map(rented?propRowRented:propRowOwned).join(""):card(null,`<div class="muted">Nothing here.</div>`)}}
function propertiesScreen(){const c=C(),hi=homeInfo(),own=hi.kind==="own";
 let h=card("Where you live",il("Home",homeName())+(c.home.addr?il("Address",c.home.addr)+il("Size",`${c.home.beds}bd/${c.home.baths}ba`):"")+(hi.kind==="rent"?il("Rent",money(hi.rent)+"/yr"):"")
  +(own?il("Value",money(c.home.value))+il("Mortgage",money(c.home.mortgage))+il("Equity",money(homeEquity()),"var(--green)")+il("Upkeep",money(upkeepOf(c.home))+"/yr")+(c.home.cond!=null?statRow("Condition",c.home.cond):""):"")+il("City",c.city));
 if(c.age<18)return{title:"Properties",html:h+card(null,`<div class="muted">You live with your family until you're 18.</div>`)};
 if(own)h=sec("Your home")+li({a:"go",x:"property|home",nav:true,icon:"home",art:homeArt(c.home.type),title:c.home.addr||homeName(),sub:`View your ${c.home.beds?c.home.beds+"br/"+c.home.baths+"ba ":""}${homeName().toLowerCase()}`});
 c.props.forEach(ensureTenant);
 const vac=c.props.map((p,i)=>[p,i]).filter(([p])=>!p.tn),let_=c.props.map((p,i)=>[p,i]).filter(([p])=>p.tn);
 if(vac.length)h+=sec("Owned")+(vac.length>=3?propGroupRow("owned",vac):vac.map(propRowOwned).join(""));
 if(let_.length)h+=sec("Rented out")+(let_.length>=3?propGroupRow("rented",let_):let_.map(propRowRented).join(""));
 h+=sec("Buy")+li({a:"go",x:"store|re_std",nav:true,icon:"home",art:STORE_ART.re_std,title:"Harborview Realty",sub:"Browse homes for sale"})+li({a:"go",x:"store|re_lux",nav:true,icon:"home",art:STORE_ART.re_lux,title:"Summit & Crown Estates",sub:"Browse luxury properties"});
 h+=sec("Rent")+Object.entries(HOMES).filter(([,H])=>H.kind==="rent").map(([k,H])=>li({a:"rent",x:k,icon:"home",art:homeArt(k),title:H.name,sub:`${money(H.rent)}/yr · ${money(Math.round(H.rent/6))} deposit`,off:c.home.type===k,tag:c.home.type===k?"Home":null})).join("");
 h+=sec("Other")+(own?(confirmBox("sellhome","Sell your home?","Sell")||li({a:"ask",x:"sellhome",icon:"coin",art:"sign_sale",title:"Sell Home",sub:`You'd get ${money(homeEquity())}`})):"")+(hi.kind==="rent"&&canGoHome()?li({a:"movehome",icon:"home",title:"Move Back In With Family",sub:"Free, but less independence"}):"");
 return{title:"Properties",html:h}}
// ----- Vehicles -----
function buycarScreen(){const c=C();if(c.age<driveAge())return{title:"Cars",html:card(null,`<div class="muted">You must be ${driveAge()} to drive in ${c.country}.</div>`)};
 return{title:"Cars",html:storesIn("Car Dealers").map(([id,X])=>li({a:"go",x:"store|"+id,nav:true,icon:X.icon,art:STORE_ART[id],title:X.name,sub:X.sub})).join("")}}
function garageScreen(i){const c=C(),g=c.garage[+i];if(!g)return{title:"Garage",html:card(null,`<div class="muted">It's gone.</div>`)};
 return{title:g.name,html:card(null,il("Type",g.cls||cap(g.kind))+il("Value",money(g.value))+il("Yearly upkeep",money(Math.round(g.value*g.up+g.fix)))+statRow("Condition",g.cond))
  +li({a:"usegar",x:i,icon:g.kind==="boat"?"vehicle":"plane",title:g.kind==="boat"?"Take It Out":"Take It Up",sub:"Relax and unwind",tag:energyTag(10)})+li({a:"sellgar",x:i,icon:"coin",title:"Sell",sub:`You'd get ${money(g.value)}`,tint:"y"})}}
function pcarScreen(i){const c=C(),k=(c.cars||[])[+i];if(!k)return{title:"Vehicle",html:card(null,`<div class="muted">It's gone.</div>`)};
 const K=carInfo(k);
 return{title:K.name,html:stolenBar(k)+card(null,il("Value",money(k.value))+il("Mileage",carMileage(k).toLocaleString()+" mi")+(isStolen(k)?il("Chop shop pays about",money(fenceValue(k)),"var(--coral)"):"")+(k.loan?il("Loan balance",money(k.loan),"var(--coral)")+il("Payment",money(k.pay||0)+"/yr"):"")+statRow("Condition",k.cond??70)+il("Storage",k.stored?"Preserved":"Parked")+il("Yearly costs",money(Math.round(k.value*.08)+1200)))
  +(k.stored?li({a:"pcarask",x:"restore|"+i,icon:"wrench",title:"Recommission",sub:money(carRecommissionCost(k))+" · return to road-ready condition"}):li({a:"usepcar",x:i,icon:"car",title:"Make daily driver",sub:c.car?"Swap it with the car you drive now":"Make it your car for daily use"}))
  +li({a:"pcarask",x:"maint|"+i,icon:"wrench",art:"maintenance_wrench",title:"Maintenance",sub:money(carMaintCost(k))+" · schedule maintenance"})
  +li({a:"pcarask",x:"repair|"+i,icon:"hammer",title:"Repair",sub:money(carRepairCost(k))+" · back to top shape"})
  +(k.stored?"":li({a:"pcarask",x:"store|"+i,icon:"lock",title:"Long-term Storage",sub:"Preserve the car for extended storage"}))
  +li({a:"sellpcar",x:i,icon:"coin",title:"Sell",sub:isStolen(k)?`To a chop shop · about ${money(fenceValue(k))} · small risk of a sting`:`You'd get ${money(k.value-(k.loan||0))}`,tint:"y",warn:isStolen(k)})}}
const isBoat=g=>g.kind==="boat",isAir=g=>g.kind==="plane"||g.kind==="heli";
const sumV=L=>L.reduce((t,k)=>t+k.value,0);
function vehiclesBlock(){const c=C();let h=sec("Vehicles");const cars=allCars();
 if(cars.length>=2||cars.length&&!c.car){const ns=cars.filter(isStolen).length;h+=li({a:"go",x:"fleetcars",nav:true,icon:"car",title:"Garage",sub:`${cars.length} cars · ${moneyShort(sumV(cars))}${ns?` · ${ns} stolen`:""}`})}
 else{h+=c.car?li({a:"go",x:"vehicle",nav:true,icon:"car",art:carArt(c.car),title:carInfo(c.car).name,bar:c.car.cond??70,sub:isStolen(c.car)?"Stolen · Condition":"Condition",warn:isStolen(c.car),...stolenTag(c.car)}):""}
 const row=(g,i)=>li({a:"go",x:"garage|"+i,nav:true,icon:g.kind==="boat"?"vehicle":"plane",art:rideArt(g.kind,g.name,g.cls),title:g.name,bar:g.cond,sub:moneyShort(g.value)});
 const boats=c.garage.map((g,i)=>[g,i]).filter(([g])=>isBoat(g)),air=c.garage.map((g,i)=>[g,i]).filter(([g])=>isAir(g));
 if(boats.length>=2){h+=li({a:"go",x:"dock",nav:true,icon:"vehicle",title:"Dock",sub:`${boats.length} boats · ${moneyShort(sumV(boats.map(x=>x[0])))}`})}else boats.forEach(([g,i])=>h+=row(g,i));
 if(air.length>=2){h+=li({a:"go",x:"hangar",nav:true,icon:"plane",title:"Hangar",sub:`${air.length} aircraft · ${moneyShort(sumV(air.map(x=>x[0])))}`})}else air.forEach(([g,i])=>h+=row(g,i));
 return h+li({a:"go",x:"licenses",nav:true,icon:"id",title:"Licenses",sub:"Manage your licenses"})}
function fleetCarsScreen(){const c=C(),cars=allCars();
 if(!cars.length)return{title:"Garage",html:card(null,`<div class="muted">You don't own a car.</div>`)};
 const owed=cars.reduce((t,k)=>t+(k.loan||0),0);
 let h=card("Your garage",il("Cars",String(cars.length))+il("Total value",money(sumV(cars)),"var(--green)")+(owed?il("Loans owed",MINUS+money(owed),"var(--coral)"):"")+il("Yearly costs",money(cars.reduce((t,k)=>t+Math.round(k.value*.08)+1200,0))));
 if(c.car)h+=sec("Daily driver")+li({a:"go",x:"vehicle",nav:true,icon:"car",art:carArt(c.car),title:carInfo(c.car).name,bar:c.car.cond??70,sub:isStolen(c.car)?"Stolen · "+moneyShort(c.car.value):moneyShort(c.car.value),warn:isStolen(c.car),...stolenTag(c.car)});
 if((c.cars||[]).length)h+=sec("Parked")+c.cars.map((k,i)=>li({a:"go",x:"pcar|"+i,nav:true,icon:"car",art:carArt(k),title:carInfo(k).name,bar:k.cond??70,sub:(k.stored?"Stored · ":"")+(isStolen(k)?"Stolen · ":"")+moneyShort(k.value),warn:isStolen(k),...stolenTag(k)})).join("");
 return{title:"Garage",html:h}}
function fleetScreen(title,test,none,shopSub){const c=C(),L=c.garage.map((g,i)=>[g,i]).filter(([g])=>test(g));
 if(!L.length)return{title,html:card(null,`<div class="muted">${none}</div>`)};
 const t=sumV(L.map(x=>x[0]));
 return{title,html:card(`Your ${title.toLowerCase()}`,il("Owned",String(L.length))+il("Total value",money(t),"var(--green)")+il("Yearly upkeep",money(L.reduce((s,[g])=>s+Math.round(g.value*g.up+g.fix),0))))
  +L.map(([g,i])=>li({a:"go",x:"garage|"+i,nav:true,icon:g.kind==="boat"?"vehicle":"plane",art:rideArt(g.kind,g.name,g.cls),title:g.name,bar:g.cond,sub:moneyShort(g.value)})).join("")
  +li({a:"go",x:"shopping",nav:true,icon:"bag",title:"Dealers",sub:shopSub})}}
const dockScreen=()=>fleetScreen("Dock",isBoat,"You don't own any boats.","Browse boats and more"),hangarScreen=()=>fleetScreen("Hangar",isAir,"You don't own any aircraft.","Browse planes and helicopters");
function employeesScreen(){const c=C(),roles=["property",...Object.keys(EMPLOYEES)],hired=k=>k==="property"?!!c.pm:!!employee(k);
 const row=k=>{if(k==="property")return li({face:C().pm,a:"go",x:"propmgr",nav:true,icon:"id",title:"Property Manager",sub:c.pm?c.pm.name+" · "+c.pm.tag:"Hire someone to run your rentals"});const D=EMPLOYEES[k],m=employee(k);return li({face:m,a:"go",x:"staff|"+k,nav:true,icon:D.icon,art:D.art,title:D.title,sub:m?m.name+" · "+money(staffSalary(k))+"/yr":"Hire · "+money(staffSalary(k))+"/yr"})};
 const active=roles.filter(hired),available=roles.filter(k=>!hired(k));return{title:"Employees",html:(active.length?sec("Hired")+active.map(row).join(""):"")+(available.length?sec("Available to Hire")+available.map(row).join(""):"")}}
function staffTermsScreen(k){return employee(k)?sec("Terms")+staffTermDefs(k).map(d=>li({a:"stafftermask",x:k+"|"+d[0],nav:true,icon:EMPLOYEES[k].icon,title:d[1],sub:staffTermLabel(d,staffTerm(k,d[0]))+" · "+d[2]})).join(""):""}
function pilotScreen(){const m=employee("pilot"),models=pilotModels(),D=EMPLOYEES.pilot;let h=card(null,(m?portrait(m,56):"")+il("Status",m?m.name:"Not hired")+il("Annual compensation",money(staffSalary("pilot")))+'<div class="muted">'+esc(D.desc)+'</div>',"employee-card");
 if(m)h+=card("Activity",il("Flights this year",String(m.trips||0))+il("Certifications",String((m.certs||[]).length))+il("Maintenance this year",money(m.serviceSpent||0)),"employee-card");
 if(models.length)h+=sec("Aircraft certifications")+models.map(n=>li({a:pilotCertified(n)?"noop":m?"pilottrainask":"pilothireask",x:n,icon:"plane",title:n,sub:pilotCertified(n)?"Certified · "+pilotProfile(n).crew+" pilot"+(pilotProfile(n).crew===2?"s":"")+" · "+money(px(pilotProfile(n).fee))+"/flight":m?"Train crew · "+money(pilotTrainCosts(n).total)+" total":"Hire certified crew · "+money(px(pilotProfile(n).salary))+"/yr",end:pilotCertified(n)?"✓":undefined})).join("");
 if(m&&(m.certs||[]).some(n=>!models.includes(n)))h+=card("Other certifications",m.certs.filter(n=>!models.includes(n)).map(n=>il(n,"Certified")).join(""));
 return{title:D.title,html:h+staffTermsScreen("pilot")+sec("Employment")+li({a:"staffask",x:"pilot|"+(m?"fire":"hire"),icon:m?"x":"id",title:m?"Let them go":"Hire standby pilot",sub:m?"End employment":"No aircraft certifications · "+money(staffSalary("pilot"))+"/yr"})}}
function staffScreen(k){if(k==="pilot")return pilotScreen();const D=EMPLOYEES[k],m=employee(k);if(!D)return{title:"Employees",html:""};return{title:D.title,html:card(null,(m?portrait(m,56):"")+il("Status",m?m.name:"Not hired")+il("Yearly salary",money(staffSalary(k)))+(D.fee?il("Per trip",money(staffFee(k))):"")+'<div class="muted">'+esc(D.desc)+'</div>',"employee-card")+(m?card("Activity",k==="social"?il("Posts scheduled",String(m.posts||0)):k==="finance"?il("Invested this year",money(m.invested||0)):k==="mechanic"?il("Cars serviced",String(m.services||0))+il("Maintenance this year",money(m.serviceSpent||0)):il("Trips this year",String(m.trips||0))+il("Maintenance this year",money(m.serviceSpent||0)),"employee-card"):"")+staffTermsScreen(k)+sec("Employment")+li({a:"staffask",x:k+"|"+(m?"fire":"hire"),icon:m?"x":"id",title:m?"Let them go":"Hire",sub:m?"End employment":"Pay first year's salary"})}}
function assetsScreen(){const c=C(),hi=homeInfo();
 let h=sec("Finances")+li({a:"finopen",nav:true,icon:"wallet",title:"Finances",sub:`Net worth ${moneyShort(netWorth())}`})
 +(c.age>=18?li({a:"go",x:"investments",nav:true,icon:"chart",title:"Investments",sub:invAll()?`${moneyShort(invAll())} invested`:"Grow your money"}):"")
 +sec("Real Estate")+(c.prison?li({a:"noop",icon:"home",title:"Properties",sub:"Inmate · you live in prison"+(c.props.length||hi.kind==="own"?` · ${c.props.length+(hi.kind==="own"?1:0)} owned`:""),off:true,end:"🔒"}):li({a:"go",x:"properties",nav:true,icon:"home",title:"Properties",sub:homeName()+(hi.kind==="own"?` · ${moneyShort(c.home.value)}`:hi.kind==="rent"?` · ${moneyShort(hi.rent)}/yr`:"")+(c.props.length?` · +${c.props.length} owned`:"")}))
 +vehiclesBlock()
 +(c.age>=18&&!c.prison?sec("Employees")+li({a:"go",x:"employees",nav:true,icon:"people",title:"Employees",sub:staffCount()?staffCount()+" employed":"Hire and manage staff"}):"")
 +(c.age>=18&&!c.prison?sec("Lifestyle")+li({a:"go",x:"luxury",nav:true,icon:"star",title:"Luxury Lifestyle",sub:"Private estates, collections and exclusive experiences"}):"")
 +sec("Collectibles")+li({a:"go",x:"belongings",nav:true,icon:"bag",title:"Belongings",sub:c.items.length?`${c.items.length} item${c.items.length>1?"s":""}`:"View your possessions"})
 +sec("Misc.")
 +(c.age<13&&!parentSocial()?li({a:"noop",key:"s:social",icon:"chat",title:"Social Media",sub:"Unlocks at age 13",off:true,end:"🔒"}):li({a:"go",x:"social",key:"s:social",nav:true,icon:"chat",title:"Social Media",sub:socTotal()?`${fmtK(socTotal())} followers`:"Your accounts and followers"}))
 +`<div style="padding:16px"><button class="shopbtn" data-a="go" data-x="shopping">${svg("bag")}<span>Go Shopping…</span></button></div>`;
 return{title:"Assets",html:h}}
// ----- Occupation -----
function workMenu(){const c=C(),on=!c.retired;
 // every option is listed; ones you are too young for (or retired from) are greyed out with the reason
 const row=(min,o,retiredBlocks)=>c.age<min?li({...o,a:"noop",nav:false,off:true,end:"🔒",sub:`Unlocks at age ${min}`,warn:false,bar:null}):retiredBlocks&&!on?li({...o,a:"noop",nav:false,off:true,end:"🔒",sub:"Not while retired"}):li(o);
 let h="";
 h+=sec("All");
 h+=row(inSchool()?5:12,{a:"go",x:"education",nav:true,icon:"cap",title:"Education",sub:c.age>=17?"Go back to school":eduSummary()});
 h+=row(12,{a:"go",x:"gigs",nav:true,icon:"wrench",title:"Freelance Gigs",sub:"Make some quick money"});
 h+=row(18,{a:"go",x:"recruiter",nav:true,icon:"id",title:"Job Recruiter",sub:c.yr.rec?"Your leads are in":"Visit the job recruiter"},1);
 h+=row(16,{a:"go",x:"jobs",nav:true,icon:"wallet",title:"Jobs",sub:c.job&&!c.job.partTime?"Look for a different job":"Browse full-time job listings"},1);
 h+=row(17,{a:"go",x:"military",nav:true,icon:"shield",title:"Military",sub:"Join the military"},1);
 h+=row(14,{a:"go",x:"ptjobs",nav:true,icon:"clock",title:"Part-Time Jobs",sub:"Browse hourly job listings"},1);
 h+=row(childActorActive()?6:14,{a:"go",x:"special",nav:true,icon:"star",title:"Special Careers",sub:"Acting, music, politics, business and more"},1);
 return h}
function fieldsScreen(){return{title:"Careers",html:Object.entries(SECTORS).filter(([k])=>careersIn(k).length&&k!=="military").map(([k,v])=>li({a:"go",x:"sector|"+k,nav:true,key:"sec:"+k,icon:v.icon,title:v.name,sub:v.sub})).join("")}}
function jobsScreen(){const js=listings(false);return{title:"Jobs",html:sec("Full-time openings")+(js.length?bySalary(js).map(jobRow).join(""):card(null,`<div class="muted">No openings right now. Check back next year.</div>`))}}
function ptjobsScreen(){const js=listings(true);return{title:"Part-Time Jobs",html:(js.length?bySalary(js).map(jobRow).join(""):card(null,`<div class="muted">Nothing hiring right now. Check back next year.</div>`))}}
function recruiterScreen(){const c=C();let h="";
 if(!c.yr.rec)return{title:"Job Recruiter",html:card(null,`<div class="big">Let someone else do the searching</div><div class="muted">A recruiter reviews your résumé and finds up to six openings you're actually qualified for, then vouches for you. Fee: ${money(RECRUIT_FEE)} once a year.</div>`)+`<button class="prim" style="margin:0 16px;width:calc(100% - 32px)" data-a="recruit"${c.money<RECRUIT_FEE?" disabled":""}>Hire a recruiter · ${money(RECRUIT_FEE)}</button>`};
 const L=c.yr.rec.map(id=>JOBS.find(j=>j.id===id)).filter(j=>j&&j.id!==c.job?.id);
 return{title:"Job Recruiter",html:sec("Your leads")+(L.length?L.map(jobRow).join(""):card(null,`<div class="muted">Nothing matches yet. Study up and come back next year.</div>`))}}
const BRANCH={army:["Army","Defend the land","shield"],navy:["Navy","Defend the sea","vehicle"],air_force:["Air Force","Defend the air","plane"],marines:["Marines","Attack the beach","bolt"],coast_guard:["Coast Guard","Defend the homeland","vehicle"],officer:["Army Officer","A commission, with a degree","star"],navy_officer:["Navy Officer","A commission, with a degree","star"],air_officer:["Air Force Officer","A commission, with a degree","star"],marines_officer:["Marine Officer","A commission, with a degree","star"],coast_officer:["Coast Guard Officer","A commission, with a degree","star"]};
function milRecord(){const c=C(),j=c.job,d=c.mil,on=isMil(j);if(!on&&!d)return"";
 let h=card("Service record",(on?il("Branch",milBr(j).n)+il("Rank",jobTitle(j))+il("Years served",String(j.years))+il("Pay",money(j.salary)+"/yr"):il("Status",d.dishonor?"Discharged for "+d.dishonor:d.pension?"Retired":"Former service member")+(d.pension?il("Pension",money(d.pension)+"/yr"):""))+il("Deployments completed",String(d?.tours||0))+(d?.va?il("Disability pay",money(d.va)+"/yr"):""));
 if(d?.log.length)h+=card("Deployments",d.log.slice().reverse().map(x=>il(MIL_MISSIONS[x.m][0],`Age ${x.age} · ${x.r}`)).join(""));
 if(d?.medals.length)h+=card("Medals",d.medals.slice().reverse().map(x=>il(x.n,`${x.c}, age ${x.age} · ${x.s}`)).join(""));
 return h}
function militaryScreen(){const rows=k=>milJobs().filter(j=>MIL_JOB[j.id][1]===k).map(j=>{const B=BRANCH[j.id];return li({a:"apply",x:j.id,key:"mil:"+j.id,icon:B[2],title:B[0],sub:B[1],end:moneyShort(j.salary)+"/yr"})}).join("");
 return{title:"Military",html:milRecord()+sec("Enlist")+rows("enl")+sec("Officers")+rows("off")}}
function gigsScreen(){const c=C(),left=GIGS_PER_YEAR-(c.yr.gigs||0);
 return{title:"Freelance Gigs",html:card(null,`<div class="muted">Quick cash, no commitment. ${left>0?`${left} gig${left>1?"s":""} left this year.`:"You've done enough this year."}</div>`)
  +GIGS.filter(g=>c.age>=g.min).map(g=>li({a:"gig",x:g.id,icon:g.icon,art:GIG_ART[g.id],title:g.name,sub:g.rate+(gigMiss(g).length?" · needs "+gigMiss(g)[0].toLowerCase():""),warn:gigMiss(g).length>0,tag:energyTag(8)})).join("")}}
function fightScreen(){const c=C(),f=fightF(),stop=fightStop(),nxt=f.rank<4?WINS_FOR[f.rank+1]:null;
 let h=card("Fight record",`<div class="big">${RANKS[f.rank]}</div>`+il("Record",`${f.w} W · ${f.l} L`)+il("Career earnings",money(f.earn),"var(--green)")+(nxt?il("Next rank",`${Math.max(0,nxt-f.w)} more wins`):il("Status","Top of the sport"))+statRow("Fight skill",f.skill)+statRow("Health",c.st.health)+`<div class="muted" style="font-size:13px">${(c.yr.fights||0)}/3 fights this year</div>`);
 if(stop)return{title:"Fight",html:h+card(null,`<div style="color:var(--yellow);font-weight:700">${esc(stop)}</div>`)};
 h+=li({a:"trainf",icon:"run",title:"Train at the Gym",sub:`${c.age>=18?`${money(px(40))} · `:""}Skill and fitness`,tag:energyTag(15)});
 h+=sec("Take a match")+TIERS.map(([n],t)=>li({a:"fightm",x:String(t),icon:"bolt",title:n,sub:`${oddsWord(fightOdds(t))} · purse about ${money(Math.round(PURSE[f.rank]*(1+t*.6)*(c.age<18?.1:1)))}`,tag:energyTag(25),tint:t===2?"y":""})).join("");
 return{title:"Fight",html:h}}
const SPEC_NAME={sp_actor:"Acting",sp_singer:"Music Career",sp_model:"Modeling",sp_basketball:"Pro Basketball",sp_soccer:"Pro Soccer",sp_tennis:"Pro Tennis",sp_racer:"Racing",sp_creator:"Content Creator",sp_comedian:"Comedy",sp_author:"Writing",sp_politician:"Politics",sp_astronaut:"Astronaut",sp_dj:"DJ"};
function specialScreen(){return{title:"Special Careers",html:sec("Available careers")+li({a:"go",x:"actor",nav:true,icon:"mask",art:"actor_career",title:"Actor",sub:"Build a career in movies and television"})+li({a:"go",x:"director",nav:true,icon:"film",art:null,title:"Movie Director",sub:C().age<14?"Unlocks at age 14":C().dir?.proj?(C().dir.proj.stage==="prep"?"Getting ready: ":"Filming: ")+C().dir.proj.title:"Cast it, budget it, film it",off:C().age<14})+li({a:"go",x:"production",nav:true,icon:"film",art:null,title:"Production Company",sub:C().age<18?"Unlocks at age 18":C().pco?C().pco.name+" · "+C().pco.projects.length+" project"+(C().pco.projects.length===1?"":"s"):"Produce your own films",off:C().age<18})+li({a:"go",x:"judge",nav:true,icon:"scale",art:"gavel",title:"Judge",sub:C().age<14?"Unlocks at age 14":onBench()?jobTitle(C().job):"Law school, the bench and beyond",off:C().age<14})+li({a:"go",x:"musician",nav:true,icon:"star",art:"microphone",title:"Musician",sub:C().age<10?"Unlocks at age 10":C().mus?musName()+" · "+musTitle():"Bands, record deals and world tours",off:C().age<10})+li({a:"go",x:"mafia",nav:true,icon:"star",art:"job_executive",title:"Mafia",sub:C().age<18?"Unlocks at age 18":mobIn()?mobTitle():"Join a family",off:C().age<18})+li({a:"go",x:"dealer",nav:true,icon:"star",art:"head_down",title:"Dealer",sub:C().age<18?"Unlocks at age 18":dlrActive()?DLR.rank[dlrRank(C().dlr)][0]:"The black market",off:C().age<18})+li({a:"go",x:"street",nav:true,icon:"star",art:"head_down",title:"Street Hustler",sub:C().age<12?"Unlocks at age 12":husActive()?husRank(C().hust):"Work a corner",off:C().age<12})+li({a:"go",x:"astro",nav:true,icon:"star",art:"tl26_070",title:"Astronaut",sub:C().age<26?"Unlocks at age 26":astActive()?astTitle():"Train, fly and come home",off:C().age<26})+li({a:"go",x:"model",nav:true,icon:"star",art:"camera",title:"Model",sub:C().age<16?"Unlocks at age 16":modlActive()?modlStanding(C().modl):"Castings, campaigns and runways",off:C().age<16})+li({a:"go",x:"producer",nav:true,icon:"star",art:"headset",title:"Music Producer",sub:C().age<16?"Unlocks at age 16":prdActive()?prdStanding(C().prod):"Make the records others sing",off:C().age<16})+li({a:"go",x:"athlete",nav:true,icon:"star",art:"amen_gym",title:"Pro Athlete",sub:C().age<15?"Unlocks at age 15":athActive()?athTitle():"Eight sports, one body",off:C().age<15})+li({a:"go",x:"politician",nav:true,icon:"star",art:"club_council",title:"Politician",sub:C().age<18?"Unlocks at age 18":polIn()?polName(C().pol.office):"School board to the top office",off:C().age<18})+li({a:"go",x:"business",nav:true,icon:"wallet",title:"Business",sub:C().biz?(C().biz.run?"Owner of ":"CEO of ")+C().biz.name:"Start, buy or run a company"})}}
function universeRow(a){const u=a?.universe;return u?sec("Franchise")+li({a:"go",x:"universe",icon:"star",art:"franchise_shield",title:u.stage==="offered"&&!u.comeback?"\""+uDef(u).code+"\"":uDef(u).world,sub:u.stage==="signed"?uHero(u)[0]+" · "+uPlural(u,u.n)+" of "+u.total:u.stage==="offered"?"Offer closes on your birthday":uStage(u),nav:true}):""}
const uStage=u=>u.dead?"Your character died":{offered:"Offer open",tested:"Waiting for your signature",signed:"Under contract",completed:"Completed",recast:"Recast",left:"You left",declined:"Passed"}[u.stage]||cap(u.stage);
function universeScreen(){const a=C().actor,u=a?.universe;if(!u)return{title:"Franchise",html:card(null,"No studio agreement.")};const d=uDef(u),hero=uHero(u),W=uWord(u),free=u.star&&u.h==null,row=(x,t,sub,off=false)=>li({a:"casting",x,title:t,sub,icon:"film",art:FRANCHISE_ART[x]||null,off});
 let h=card(null,'<div class="big" style="color:var(--yellow)">'+esc(free?"Your choice of character":hero[0])+'</div><div class="muted">'+esc(d.world+" · "+d.kind)+(free?"":" · "+esc(hero[1]))+'</div>'+(u.total?il(cap(W),u.n+" of "+u.total)+il("Story",u.dead?"Died":u.n<u.total?universeArc(u)[0]:"Finished"):"")+statRow("Popularity",u.pop)+il("Fans",fmtK(u.fans)))+card("Contract terms",il("Status",uStage(u))+il(u.stage==="signed"?"Next fee":"First fee",uFee(u))+(u.stage==="signed"?il("Raise each "+W,Math.round((u.raise??.18)*100)+"%")+il("Next talks",universeCanHold(a)?"Open now":"After "+uPlural(u,Math.max(1,3-(u.history.length-(u.talk||0)))))+il("Exclusivity",u.exclusive?"No other "+(d.tv?"shows":"films"):"None")+(bothJobs()?il("Running "+C().biz.name+" too","Stress +15, company −8 a year"):""):"")+(d.tv?"":il("Box office share",u.share+"%")));
 if(u.stage==="offered"&&u.star&&!u.comeback)h+=row("universeHero","Choose Your Character",free?"Three leads to pick from":hero[0]);
 if(["offered","tested"].includes(u.stage)&&!free)h+=row("universeContract","Agree Terms",u.deal!=null?"Agreed: "+SAGA_DEALS[u.deal][0].toLowerCase():"Pick how long to sign for");
 if(u.stage==="offered"&&u.deal!=null)h+=row("universeTest","Screen Test","Casting fit "+universeFit(a)+"%");
 if(["offered","tested"].includes(u.stage))h+=row("universeDecline","Turn It Down","The studio moves on to someone else");
 if(u.stage==="signed")h+=row("universeBook",universeFinale(u)?"The Last "+cap(W):"Next "+cap(W),universeBusy(a)?cap(W)+" slot booked this year":universeTitle(u)+(d.tv?" season "+(u.n+1):""),universeBusy(a))+row("universeHoldout","Contract Talks",universeCanHold(a)?"Ask for better terms":"Opens after every third "+W,!universeCanHold(a))+row("universeLeave","Leave Franchise",sevenYears(u)?"Free to go after seven years":"End your agreement");
 if(u.history.length)h+=sec(cap(W)+" history")+u.history.slice().reverse().map(t=>{const i=a.credits.findIndex(x=>x.universe&&(x.season?x.title+" season "+x.season:x.title)===t);return li({a:"go",x:"credit|"+i,title:t,sub:"Completed "+W,nav:true,icon:"film",art:d.tv?"tv_season":"film_reel"})}).join("");
 if(a.sagas?.length)h+=sec("Past franchises")+card(null,a.sagas.map(x=>il(x.hero,x.n+" releases"+(x.dead?" · died a hero":""))).join(""));
 return{title:"Franchise",html:h}}
function actorScreen(){
 const a=C().actor,agent=CASTING.agent[a?.agent];
 if(childActorActive())return {title:"Child Actor",html:card(null,il("Representation","Managed by your parents")+statRow("Acting skill",a.skill)+statRow("Recognition",a.renown)+il("Completed credits",a.credits.length)+il("Speaking credits",speakingCredits(a))+il("Your acting earnings",money(a.credits.reduce((n,x)=>n+x.net,0)))+il("Parents' share",money(a.credits.reduce((n,x)=>n+(x.parentShare||0),0))))+li({a:"go",x:"credits",nav:true,icon:"film",art:"film_reel",title:"Filmography",sub:"Your childhood roles"})+li({a:"casting",x:"childQuit",icon:"exit",title:"Stop Acting",sub:"Ask your parents to end your acting career"})};
 let html=card(null,il("Career",actorRank(a))+statRow("Recognition",a?.renown||0)+statRow("Industry standing",actRep(a))+il("Reputation",repWord(actRep(a)))+((a?.cold||0)>=2?il("Cold streak",a.cold+" flops in a row","var(--coral)"):"")+(a?.rival?il("Rival",a.rival.name+" · you lead "+a.rival.l+" to "+a.rival.w):"")+(typecast(a)?il("Typecast",GENRE_TAG[typecast(a)]+" ("+typecast(a)+")"):"")+((a?.residLast)?il("Residuals last year",money(a.residLast),"var(--green)"):"")+il("Completed credits",a?.credits.length||0)+il("Speaking credits",speakingCredits(a))+' <div class="muted">Speaking roles count toward auditions; extra and reality credits do not.</div>'+il("Career earnings",money((a?.credits||[]).reduce((n,x)=>n+x.net,0))),"actor-summary")+(activeProduction()?sec("Current work")+projectRows():"")+universeRow(a)+sec("Find work")
 +li({a:"go",x:"audition",icon:"chat",art:"audition",title:"Audition",sub:actorSlots(),nav:true})
 +li({a:"go",x:"otherwork",title:"Other Acting Work",sub:activeProduction()?"Finish your current projects":"Cameos, reality TV, stage",nav:true,icon:"mask",off:!!activeProduction()})
 +li({a:"casting",x:"extra",icon:"mask",art:"role_extra",title:"Extra",sub:nextExtra()?"Find paid background work · "+yrCount("background")+"/3 completed":"No more calls this year",off:!nextExtra()})
 +sec("My team")+li({a:"go",x:"actorteam",nav:true,icon:"id",art:"actor_team",title:"My Team",sub:"Representation and advisers"})
 +sec("Business")+li({a:"go",x:"endorsements",nav:true,icon:"wallet",art:"brand_deal",title:"Endorsements",sub:fame()<30?"Requires fame 30":"Brand offers and active deals",off:fame()<30&&!(a?.endorsements||[]).length})+sec("Your career")+li({a:"go",x:"credits",nav:true,icon:"film",art:"film_reel",title:"Filmography",sub:(a?.credits.length||0)+" credits · Honors · Acting skill",bar:a?.skill||0})+li({a:"go",x:"actorcontacts",nav:true,icon:"people",title:"Relationships",sub:"Your industry contacts"})+li({a:"go",x:"actorlegacy",nav:true,icon:"star",title:"Legacy",sub:"Honors, teaching and farewell tour"});
 return{title:"Actor",html}}
function endorsementsScreen(){const a=C().actor||{},active=a.endorsements||[],row=(e,on)=>li({a:"casting",x:"endorseView|"+e.i,title:e.brand,sub:on?money(e.pay)+"/yr · "+e.left+" yr left":endorsementStop(a,e.i)||money(e.pay)+"/yr · "+e.left+(e.left===1?" year":" years")+" · Morals clause",icon:"wallet",art:ENDORSE_ART[e.i],off:!on&&!!endorsementStop(a,e.i)});return{title:"Endorsements",html:(active.length?sec("Active deals")+active.map(e=>row(e,true)).join(""):"")+sec("Offers")+ACTOR_BRANDS.map((b,i)=>endorsementOffer(i)).filter(e=>!active.some(x=>x.i===e.i)).map(e=>row(e,false)).join("")}}
function actorTeamScreen(){const a=C().actor||{},keys=["agent",...Object.keys(ACTOR_TEAM)];return {title:"My Team",html:keys.map(k=>{const i=k==="agent"?a.agent:a.team?.[k],d=ACTOR_TEAM[k];return li({face:i==null?null:{name:k==="agent"?CASTING.agent[i][0]:d[1][i],age:k==="agent"?CASTING.agent[i][5]:30},a:"go",x:"teamrole|"+k,title:k==="agent"?"Agent":d[0],sub:i==null?"Not hired":k==="agent"?CASTING.agent[i][0]+" · "+CASTING.agent[i][2]+"%":d[1][i]+" · "+money(teamFee(i))+"/yr",icon:"id",art:TEAM_ART[k],nav:true})}).join("")+li({a:"casting",x:"guild",title:"Stage & Screen Guild",icon:"id",art:"actor_guild",sub:a.guild?"Member":"Join the actors' union"})+(actRep(a)<60?li({a:"casting",x:"prRep",title:"Repair Your Image",icon:"star",sub:"Industry standing "+actRep(a)}):"")}}
function actorTeamRole(k){const a=C().actor||{},d=ACTOR_TEAM[k],agent=k==="agent";if(!agent&&!d)return{title:"My Team",html:""};const hired=agent?a.agent:a.team?.[k];return{title:agent?"Agent":d[0],html:[0,1,2].map(i=>li({face:{name:agent?CASTING.agent[i][0]:d[1][i],age:agent?CASTING.agent[i][5]:30},a:"casting",x:"teamCandidate|"+k+":"+i,title:agent?CASTING.agent[i][0]:d[1][i],sub:(hired===i?"Hired · ":"")+(agent?CASTING.agent[i][2]+"% commission":money(teamFee(i))+"/yr")+" · "+(agent?"Callbacks":d[2]),bar:agent?CASTING.agent[i][4]:teamSkill(i),icon:"id",art:TEAM_ART[k],off:hired!=null&&hired!==i})).join("")}}
function actorSlots(){const a=C().actor;return "TV: "+(a?.show||yrCount("screenRoleTV")?"booked":"available")+" · Film/voice: "+(a?.film||yrCount("screenRole")?"booked":"available")}
function auditionsScreen(){return{title:"Audition",html:card(null,actorSlots())+li({a:"go",x:"roles|film",title:"Movie Roles",sub:"Browse film auditions",nav:true,icon:"film",art:"clapperboard"})+li({a:"go",x:"roles|voice",title:"Voice Roles",sub:"Animation, games and audiobooks",nav:true,icon:"mask"})+li({a:"go",x:"roles|tv",title:"Television Roles",sub:"Browse series auditions",nav:true,icon:"tvScreen",art:"tv_season"})+li({a:"go",x:"otherwork",title:"Other Acting Work",sub:"Cameos, reality TV, stage",nav:true,icon:"mask"})+li({a:"casting",x:"extra",title:"Extra",sub:"Apply for paid background work",icon:"mask",art:"role_extra",off:!nextExtra()})}}
// The Actor menu lists each project once; everything done on set lives on that project's own page.
function projectRows(){const a=C().actor;return [["tv",a?.show],["film",a?.film]].filter(x=>x[1]).map(([k,s])=>li({a:"go",x:"project|"+k,nav:true,icon:k==="tv"?"tv":"film",art:k==="tv"?"tl26_168":"film_reel",title:s.title,sub:s.part+" ("+s.role+") · "+(k==="tv"?"Season "+s.season:s.voice?"Recording":"In production"),bar:s.perf})).join("")}
function projectScreen(k){
 const a=C().actor;if(!(k==="tv"?a?.show:a?.film))return actorScreen();
 projFocus=k==="tv"?"show":"film";const s=activeProduction();
 const old=s.cast?.filter(m=>m.id).length||0;ensureCast(s);if(old!==s.cast.length)save();
 const row=(x,title,sub,icon,off=false,bar=null,art)=>li({a:"casting",x,title,sub,icon,off,bar,art});
 return{title:s.title,html:row("details",s.part,s.role+" · Performance","id",false,s.perf,"acting_part")+row("details",s.title,(s===a.show?"Season "+s.season:(s.voice?"Recording · releases next year":"In production · releases next year"))+" · Popularity",s===a.show?"tvScreen":"film",false,s.pop??s.score,null)
 +sec("@on_set_section|On set")
 +li({a:"go",x:"castcrew",title:"Cast & Crew",sub:"Relationships",icon:"people",art:"cast_member",nav:true,bar:castBond(s)})
 +(s.voice?row("vlessonPrompt","Voice Lessons","Train your voice · "+(2-yrCount("vlesson"))+" left","mask",yrCount("vlesson")>=2,null,"actor_voice_training"):"")+row("developPrompt","Develop Character","Explore your character’s motivations","book",!!yrCount(projectUseKey("developTV",s)),null,"develop_character")
 +row("commitRole","Commit to the role",s.commitment?"Already committed":"Method acting, transformation or stunts","mask",!!s.commitment,null,"role_commitment")+row("practicePrompt","Practice","Run lines · "+(3-yrCount(projectUseKey("lines",s)))+" sessions left","mask",yrCount(projectUseKey("lines",s))>=3,null,"run_lines")
 +row("press","Publicity Stunt","Attract attention to the production","star",!!yrCount(projectUseKey("promoTV",s)),null,"publicity_stunt")
 +row("quit","Quit","Leave the production","exit",false,null,"quit_production")}}
function castCrewScreen(){
 const s=activeProduction();return{title:"Cast & Crew",html:s?ensureCast(s).map(m=>{const p=person(m.id);return p?.alive?li({a:"go",x:"castperson|"+p.id,title:nameOf(p),sub:m.role+(p.actorRelation?" · "+p.actorRelation:"")+" · Relationship",icon:"people",nav:true,bar:p.close}):""}).join(""):card(null,"No active production.")}}
function castPersonScreen(id){
 const p=person(id);if(!p?.alive||!p.actorContact)return{title:"Industry contact",html:card(null,"This person is unavailable.")};
 const m=castMember(id);
 return{title:p.first,html:card(null,portrait(p,56)+`<div class="big">${esc(nameOf(p))}</div>`+il(m?.role||p.occ,"Age "+p.age)+(p.actorRelation?il("Connection",p.actorRelation):"")+statRow("Relationship",p.close)+statRow("Fame",p.actorFame||0))+(p.rel==="cast"?sec("After the project")+li({a:"casting",x:"keep|"+id,title:p.kept?"Lose Touch":"Stay in Touch",sub:p.kept?"You're staying in contact":"You'll drift apart after the project unless you do",icon:"handshake"}):"")+sec("Activities")+CAST_CONTACT_ACTIONS.filter(([k])=>castContactAvailable(p,k)).map(([k,title,sub,icon])=>li({a:"casting",x:"contact:"+k+"|"+id,title,sub,icon,off:yrCount("cast:"+k+":"+id)>=(k==="rehearse"?2:1)})).join("")}}
function creditsScreen(){
 const credits=C().actor?.credits||[];
 const a=C().actor||{},hon=li({a:"go",x:"honors",nav:true,icon:"star",art:"award_trophy",title:"Honors & Awards",sub:((a.awards||[]).filter(w=>w.won).length)+" wins · "+((a.legacy||[]).filter(h=>h.done).length)+" legacy honors"})+li({a:"go",x:"genres",nav:true,icon:"film",art:"actor_genre_reputation",title:"Genre Reputation",sub:typecast(a)?"Known for "+typecast(a):"Build a reputation in a genre"});
 return{title:"Filmography",html:hon+(credits.length?credits.map((x,i)=>li({a:"go",x:"credit|"+i,nav:true,icon:x.season?"tv":"film",art:x.season?tvGenreArt(x.genre,x.title):GENRE_ART[x.genre]||null,title:x.title,t2:x.season?"(Season "+x.season+")":x.voice?"(Voice · "+x.role+")":"("+x.role+" Role)",sub:"Performance",bar:x.perf})).join(""):card(null,"No completed credits yet."))}
}
function otherWorkScreen(){const a=C().actor||{},f=fame(),row=(x,t,sub,art,off)=>li({a:"casting",x,title:t,sub,icon:"mask",art,off});
 return{title:"Other Acting Work",html:row("cameo","Cameo",f>=25?(yrCount("cameo")?"Done this year":"A one-day appearance as yourself"):"Needs fame 25",null,f<25||!!yrCount("cameo"))+row("reality","Reality TV",C().age<18?"Adults only":yrCount("reality")?"Filmed this year":"Paid exposure, risky edit",null,C().age<18||!!yrCount("reality"))+row("stage","Theatre",(a.skill||0)<25?"Needs acting skill 25":yrCount("stage")?"Run finished this year":"Sharpen your craft on stage",null,(a.skill||0)<25||!!yrCount("stage"))}}
function honorsScreen(){const a=C().actor||{},aw=a.awards||[],lg=(a.legacy||[]).filter(h=>h.done);
 return{title:"Honors",html:card(null,il("Awards won",aw.filter(w=>w.won).length)+il("Nominations",aw.length)+il("Industry standing",actRep(a)+" ("+repWord(actRep(a))+")"))+(lg.length?sec("Legacy")+lg.map(h=>li({a:"noop",off:true,icon:"star",art:legacyArt(h.k),title:h.t,sub:"Age "+h.age})).join(""):"")+(aw.length?sec("Awards")+aw.slice().reverse().map(w=>li({a:"noop",off:true,icon:"star",art:w.won?"award_trophy":"ribbon",title:(w.won?"Won: ":"Nominated: ")+w.cat,sub:w.title+" · "+w.nm+" · age "+w.age})).join(""):card(null,"No awards yet. Strong critical and audience scores can earn nominations."))}}
function genresScreen(){const a=C().actor,g=genreCounts(a),tc=typecast(a),k=Object.entries(g).sort((x,y)=>y[1]-x[1]);
 return{title:"Genre Reputation",html:card(null,il("Typecast",tc?GENRE_TAG[tc]+" ("+tc+")":"Not typecast")+'<div class="muted" style="font-size:13px">Three of your last six credits in one genre typecasts you. Casting directors then favor that genre (+12) and doubt you elsewhere (-10).</div>')+(k.length?sec("Credits by genre")+k.map(([n,v])=>li({a:"noop",off:true,icon:"film",art:GENRE_ART[n],title:n,sub:v+" credit"+(v>1?"s":"")+(n===tc?" · your type":""),bar:Math.min(100,v*20)})).join(""):card(null,"No speaking credits yet."))}}
function creditScreen(id){
 const x=C().actor?.credits?.[Number(id)];if(!x)return{title:"Credit",html:card(null,"This credit is unavailable.")};
 const tv=!!x.season,viewers=creditViewers(x),audience=creditAudience(x),num=n=>n.toLocaleString("en-US");
 const item=(label,value)=>value==null?"":il(label,value),amt=(label,value)=>item(label,value==null?null:money(value)),meter=(label,value)=>value==null?"":statRow(label,value);
 let h=card(x.title,item("Role",x.part?x.part+" ("+x.role+")":x.role)+item("Age at release",x.age)+item("Genre",x.genre)+item("Format",x.voice?x.fmt:null)+item("Studio",x.studio)+item("Season",x.season)+item("Episodes",x.episodes)+item("Outcome",x.renewed==null?(x.flop?"Flop":x.hit?"Hit":null):(x.renewed?"Renewed":"Ended")+(x.flop?" · Flop":"")));
 h+=card("@critic_review|Performance & reviews",meter("@performance_meter|Performance",x.perf)+meter("@popularity_meter|Popularity",tv?x.retention:x.pop)+meter("@critic_review|Critical reception",x.critical)+meter("Audience score",audience)+meter("Audience impact",x.impact),"credit-meters");
 if(x.noms)h+=card("@award_trophy|Awards",il("Nominations",x.noms)+il("Wins",x.wins||0));
 if(viewers!=null)h+=card("@viewership|Viewership",il("Average per episode",num(viewers))+item("Total episode views",x.episodes==null?null:num(viewers*x.episodes)));
 if(x.box!=null)h+=card("@box_office|Box office",amt("@production_budget|Production budget",x.budget)+amt("Worldwide box office",x.box)+item("Gross / budget",x.budget>0?(x.box/x.budget).toFixed(2)+"×":null));
 if(x.child)h+=card("@payday|Earnings",amt("Gross earnings",x.rate)+amt("Parents’ share (70%)",x.parentShare)+amt("Your share (30%)",x.net));else h+=card("@payday|Earnings",amt(tv?"@guaranteed_fee|Per episode":"@guaranteed_fee|Guaranteed fee",x.rate)+amt(x.share!=null?"Box office share ("+x.share+"%)":"Box office share",x.sharePay)+amt("Gross earnings",x.fee!=null?x.net+x.fee:null)+amt(x.cut!=null?"@agent_commission|Agent commission ("+x.cut+"%)":"@agent_commission|Agent commission",x.fee)+amt("@take_home_pay|Take-home pay",x.net));
 return{title:tv?"Season "+x.season:"Film credit",html:h}
}
function castingScreen(kind){
 const tv=kind==="tv",booked=yrCount(tv?"screenRoleTV":"screenRole")||(tv?C().actor?.show:C().actor?.film);
 return{title:tv?"Television Roles":kind==="voice"?"Voice Roles":"Movie Roles",html:card(null,'<div class="muted">New calls every birthday. Any part you don\'t book this year goes to someone else.'+(kind!=="voice"&&C().age>=40?" At your age, most calls are for "+ageBracket(C().age)[0].toLowerCase()+" parts.":"")+'</div>')+'<div class="casting-list">'+castingBoard(kind).map(r=>{
  const status=(universeExclusive(C().actor,tv)|| (tv?C().actor?.film?.exclusive:C().actor?.show?.exclusive))?"Exclusive contract":booked?"Booked this year":yrCount("closed"+r.key)?"Closed":(r.fr||yrCount("offer"+r.key))?"Offer":yrCount("reads")>=actorAuditionLimit()?"Limit reached":"";
  const color=r.score<15?"#ec5848":r.score<35?"#ff952a":"#35bd6a";
  return `<button class="li" data-a="casting" data-x="view|${r.key}" ${status&&status!=="Offer"?"disabled":""}><span class="genre">${tv?artImg(tvGenreArt(r.genre,r.title)):GENRE_ART[r.genre]?artImg(GENRE_ART[r.genre]):r.icon}</span><span class="tx"><b>${esc(r.title)} <span class="t2">${ROLE_ART[r.role]?artImg(ROLE_ART[r.role]).replace("<img","<img class=\"mi\"")+" ":""}(${r.role} Role)</span></b><span class="rating">${status?(STATUS_ART[status]?artImg(STATUS_ART[status]).replace("<img","<img class=\"mi\"")+status:status):(r.score?productionLabel(r)+" · "+(tv?"Popularity":"Script Quality"):"NEW!")}${!status&&r.score?`<span class="mb" aria-label="${r.score}%"><i style="background:${color};width:${r.score}%"></i></span>`:""}</span></span><span class="end dots">•••</span></button>`
 }).join("")+"</div>"}}
function specScreen(id){const j=JOBS.find(x=>x.id===id);if(!j)return{title:"Career",html:""};
 return{title:SPEC_NAME[id]||j.titles[0],html:card("The ladder",j.titles.map((t,i)=>il(t,i===0?moneyShort(j.salary)+"/yr":"×"+(j.mult||1.3).toFixed(1)+" per step")).join(""))+`<button class="prim" style="margin:0 16px;width:calc(100% - 32px)" data-a="apply" data-x="${id}">Try to break in</button>`}}
function socialScreen(){const c=C(),s=soc(),mine=PLAT_ORDER.filter(k=>s.acc[k]),rest=PLAT_ORDER.filter(k=>!s.acc[k]),inc=socialIncome(),stop=socialStop();
 let h=card(null,`<div class="big">${fmtK(socTotal())} followers</div>`+(parentSocial()?il("Account management","Parents · until age 16"):"")+il("Handle",s.handle||"Not signed up yet")+il("Posts",String(s.posts||0))+(s.ft?il("Career",creatorTitle()):"")+il("Fame",fame()?`${fameWord()} (${fame()}/100)`:"Unknown")+(fame()&&C().fameDev==null?il("Known for",fameParts().sort((a,b)=>b[1]-a[1]).map(x=>x[0]).join(", ")):"")+il("Social media income",inc?money(inc)+"/yr":"Needs 10K followers","var(--green)"));
 if(mine.length)h+=sec("Your accounts")+mine.map(k=>{const P=PLATFORMS[k],a=s.acc[k];return li({a:"go",x:"socacct|"+k,nav:true,icon:P.icon,art:PLAT_ART[k],title:P.name,t2:a.ver?"✓ Verified":"",sub:`${fmtK(accTotal(a))} followers · ${a.posts} posts`})}).join("");
 if(rest.length)h+=sec("Sign up")+rest.map(k=>li({a:"socjoin",x:k,icon:PLATFORMS[k].icon,art:PLAT_ART[k],title:PLATFORMS[k].name,sub:stop||"Make an account",off:!!stop})).join("");
 if(mine.length){const fs=fullTimeStop(),ms=s.merch?null:(stop||(c.age<16?"You have to be 16":socReal()<merchMin?`Needs ${fmtK(merchMin)} real followers`:null)),as=ambStop(),ps=appearStop();
  h+=sec("Career")+(s.ft?li({a:"socft",x:"0",icon:"star",title:"Full-Time Creator",t2:"✓",sub:"Tap to stop doing it full-time"}):li({a:"socft",x:"1",icon:"star",title:"Go Full-Time",sub:fs||"More pitches and faster growth",off:!!fs}))
   +sec("Make Money")+li({a:"socmerchask",icon:"bag",title:"Merch Line",t2:s.merch?"✓":"",sub:s.merch?`About ${money(merchYear())}/yr in sales`:ms||`${money(merchCost())} to launch`,off:!!(s.merch||ms)})
   +li({a:"socamb",icon:"star",title:"Brand Ambassador",sub:s.amb?`${s.amb.brand} · ${money(s.amb.pay)}/yr · ${s.amb.left} yr left`:as||"Look for a long-term deal",off:!!(s.amb||as)})
   +li({a:"socappear",icon:"cup",title:"Paid Appearance",sub:ps||"Get paid to show up at an event",off:!!ps})}
 return{title:"Social Media",html:h}}
function socAcctScreen(pid){const P=PLATFORMS[pid],a=socAcc(pid);if(!P||!a)return{title:"Social Media",html:card(null,`<div class="muted">You don't have this account anymore.</div>`)};
 const c=C(),vs=verifyStop(pid),ss=sponsorStop(pid),stop=socialStop();
 let h=card(null,`<div class="big">${fmtK(accTotal(a))} followers</div>`+il("Handle",soc().handle)+il("Posts",String(a.posts))+il("Verified",a.ver?"Yes ✓":"No",a.ver?"var(--green)":null)+(a.fake?il("Bought followers",fmtK(a.fake),"var(--coral)"):"")+(a.vir?il("Viral posts",String(a.vir)):""));
 const pl=postsLeft(pid),ll=Math.min(livesLeft(pid),pl);
 h+=sec("Post")+li({a:"socpostask",x:pid,icon:"pencil",title:"Post",sub:stop||(pl?`${pl} post${pl===1?"":"s"} left this year`:"Posted a lot this year · fewer people will see it"),warn:!stop&&!pl,off:!!stop})
  +(P.live?li({a:"soclive",x:pid,icon:"film",title:"Go Live",sub:stop||(ll?`${ll} stream${ll===1?"":"s"} left this year · bigger gains, bigger risks`:"Streamed a lot this year · no tips, small audience"),warn:!stop&&!ll,off:!!stop}):"");
 h+=sec("Grow")+li({a:"socbuyask",x:pid,icon:"coin",title:"Buy Followers",sub:stop||(c.age<18?"You need to be 18":"Fake, but they look real"),off:!!stop||c.age<18})
  +li({a:"socver",x:pid,icon:"shield",title:"Request Verification",sub:a.ver?"Already verified":stop||vs||verifyWord(verifyOdds(pid)),off:!!(a.ver||stop||vs)})
  +li({a:"socspon",x:pid,icon:"wallet",title:"Request a Sponsorship",sub:stop||ss||`${pitchMax()-a.sp} pitch${pitchMax()-a.sp===1?"":"es"} left this year`,off:!!(stop||ss)})
  +li({a:"socsubs",x:pid,icon:"coin",title:"Fan Subscriptions",t2:a.subs?"✓":"",sub:a.subs?`About ${money(subsYear(pid))}/yr`:stop||(a.f<subsMin?`Needs ${fmtK(subsMin)} real followers`:"Fans pay monthly for extras"),off:!!(a.subs||stop||a.f<subsMin)});
 return{title:P.name,html:h}}
function fastScreen(){let h=card(null,`<div class="big">Fast-Track Degree</div><div class="muted">Become an overnight expert in the field of your dreams. Not valid for medicine or law, but accepted almost everywhere else.</div>`);
 for(const[k,F]of Object.entries(FAST))h+=card(`${F.name} · ${money(F.cost)}`,`<div class="chips">${MAJORS.map(m=>`<button class="chip" data-a="fast" data-x="${k}|${esc(m)}">${esc(m)}</button>`).join("")}</div>`);
 return{title:"Fast-Track",html:h}}
function relocateScreen(){const c=C();if(c.age<18)return{title:"Relocate",html:card(null,`<div class="muted">You can't move on your own yet.</div>`)};
 return{title:"Relocate",html:card(null,`<div class="muted">You live in ${esc(c.city)}, ${esc(c.country)}. Moving within the country costs about ${money(px(3000))}. Friends back home will drift.</div>`+chips((COUNTRIES[c.country]||[]).filter(x=>x!==c.city).map(x=>[x,x]),"city"))
  +li({a:"emiopen",icon:"globe",title:"Emigrate",sub:"Move to another country",nav:true})}}
// ----- Property page (owned home or investment property) -----
function propertyScreen(ref){const c=C(),p=propOf(ref);if(!p)return{title:"Property",html:card(null,`<div class="muted">You don't own this anymore.</div>`)};
 const have=(p.amen||[]).length,ten=hasTenant(ref,p),lock=ref!=="home"&&ten;
 let h=li({a:"go",x:"propinfo|"+ref,nav:true,icon:"home",art:homeArt(p.type||C().home.type),title:p.addr||homeName(),sub:`View your ${p.beds?p.beds+"br/"+p.baths+"ba ":""}${propWord(p)}`});
 if(ref!=="home"&&p.tn)h+=li({a:"go",x:"person|"+p.tn.id,nav:true,icon:"people",title:nameOf(p.tn),t2:"(Tenant)",sub:"Satisfaction",bar:p.tn.sat});
 h+=sec("Property Management")+(p.mortgage>0?li({a:"proppayoff",x:ref,icon:"coin",title:"Pay Off Mortgage",sub:money(p.mortgage)+" remaining"}):"")
  +li({a:"go",x:"amenities|"+ref,nav:have>0,icon:"star",title:"Amenities",sub:"Enjoy your home's luxury add-ons",off:!have})
  +li({a:"propinspect",x:ref,icon:"id",title:"Inspect",sub:"Drop in on your tenant, you choose the notice",off:!ten})
  +(ref==="home"?li({a:"proprent",x:ref,nav:true,icon:"doc",title:p.roomer?"End Lease":"Rent a Room",sub:"Rent out a spare room"})
   :ten?li({a:"propLease",x:ref,art:"lease_agreement",icon:"doc",title:"Lease",sub:"View your lease agreement"}):li({a:"proprent",x:ref,nav:true,icon:"doc",title:"Rent",sub:"Put it on the rental market"}))
  +(ref!=="home"?li({a:"proplive",x:ref,nav:true,icon:"home",title:"Make This My Home",sub:lock?"Locked · a tenant lives here":"Move in and live here",off:lock}):"")
  +li({a:"propmaint",x:ref,nav:true,icon:"hammer",title:"Maintenance",sub:"Perform maintenance on your property"})
  +li({a:"propupg",x:ref,nav:true,icon:"wrench",title:"Upgrade",sub:"Add amenities to your home"})
  +sec("Activities")
  +li({a:"go",x:"giftprop|"+ref,nav:true,icon:"gift",title:"Gift",sub:lock?"Locked · a tenant lives here":"Give it to someone",off:lock})
  +li({a:"propparty",x:ref,nav:true,icon:"party",title:"Party",sub:lock?"Locked · a tenant lives here":"Throw a house party",off:lock})
  +li({a:"proprenov",x:ref,nav:true,icon:"wrench",title:"Renovate",sub:lock?"Locked · a tenant lives here":"Undertake a renovation project",off:lock})
  +li({a:"propsell",x:ref,nav:true,icon:"wave",title:"Sell",sub:lock?"Locked · a tenant lives here":"Put it on the market",off:lock});
 return{title:(p.name||homeName()).replace(/\b\w/g,m=>m.toUpperCase()),html:h}}
function propinfoScreen(ref){const p=propOf(ref);if(!p)return{title:"Property",html:""};
 return{title:"Details",html:card(p.addr||homeName(),il("Type",p.name||homeName())+(ref==="home"?il("City",C().city):"")+(p.beds?il("Size",`${p.beds}bd/${p.baths}ba`):"")+il("Value",money(p.value))+(p.paid?il("Purchased for",money(p.paid))+il("Since purchase",(p.value>=p.paid?"+":"-")+money(Math.abs(p.value-p.paid))+" ("+(p.value>=p.paid?"+":"-")+Math.abs(Math.round((p.value/p.paid-1)*100))+"%)",p.value>=p.paid?"var(--green)":"var(--coral)"):"")+il("Mortgage",money(p.mortgage))+il("Equity",money(Math.round(p.value-p.mortgage)),"var(--green)")
  +il("Upkeep",money(upkeepOf({value:p.value,cond:p.cond??60}))+"/yr")+(p.cond!=null?statRow("Condition",p.cond):"")+(p.tn?il("Tenant",nameOf(p.tn))+il("Rent",money(p.tn.rent)+"/mo"):p.tenant?il("Tenant",p.tenant):"")+(p.trend!=null?il("Value last year",(p.trend>=0?"+":"")+p.trend+"%",p.trend>=0?"var(--green)":"var(--coral)"):"")+(p.cond!=null&&p.cond<40?il("Warning","Neglect is lowering its value","var(--coral)"):"")+(p.cond!=null?il("Monthly expenses",money(propMonthly(p,ref!=="home"))):"")+(ref!=="home"&&!p.tn?il("Market rent",money(marketRent(p))+"/mo"):"")+il("Amenities",String((p.amen||[]).length)+" of "+propCap(p)))}}
function amenitiesScreen(ref){const p=propOf(ref);if(!p)return{title:"Amenities",html:""};
 return{title:"Amenities",html:(p.amen||[]).map(id=>{const a=AMEN.find(x=>x.id===id),used=p.used&&p.used[id]===C().age;return li({a:"useamen",x:ref+"|"+id,icon:"star",art:AMEN_ART[id],title:a.name,sub:used?"Enjoyed this year":"Enjoy it",tag:used?null:energyTag(5),off:used})}).join("")||card(null,`<div class="muted">No amenities yet. Try Upgrade.</div>`)}}
function giftpropScreen(ref){const p=propOf(ref);if(!p)return{title:"Gift",html:""};const L=alive().filter(q=>q.rel!=="pet"&&q.age>=18);
 return{title:"Gift",html:L.length?L.map(q=>li({face:q,a:"giftprop",x:ref+"|"+q.id,icon:"gift",title:nameOf(q),sub:relLabel(q)})).join(""):card(null,`<div class="muted">There's nobody old enough to give it to.</div>`)}}
function loansScreen(){const c=C(),sc=creditScore(),L=loanList();
 let h=card("Credit score",`<div style="display:flex;align-items:baseline;gap:10px"><span style="font:800 40px 'Baloo 2'">${sc}</span><span class="muted">${creditWord(sc)}</span></div>`+statRow("Score",Math.round((sc-300)/5.5))
   )
  +card("Borrowing power",il("Limit",money(loanLimit()))+il("Borrowed",money(loanTotal()),loanTotal()?"var(--coral)":"")+il("Available",money(loanAvail()),"var(--green)") );
 h+=card("Credit history",il("On-time years",c.cred?.ok||0)+il("Recent missed years",c.cred?.misses?.filter(y=>c.age-y<7).length??c.cred?.miss??0)+il("Recent inquiries",(c.cred?.inquiries||[]).filter(y=>c.age-y<2).length)+il("Active loan types",creditMix())+'<div class="muted">On-time mortgage, car, student and personal loan payments build credit. Missed payments and new applications can lower it.</div>')+li({a:"rentreport",icon:"doc",title:"Rent Reporting",sub:c.cred?.rentReporting?"Enabled · tap to disable":"Disabled · tap to report future rent payments",off:c.age<18});
 h+=li({a:"loansopen",icon:"coin",title:"Borrow Money",sub:c.age<18?"You must be 18":sc<560?"Credit too low right now":"Apply for a loan",off:c.age<18,nav:true});
 if(L.length)h+=sec("Your loans")+L.map((l,i)=>li({a:"loanpay",x:i,nav:true,icon:"wallet",title:l.name,sub:`${money(l.bal)} left · ${(l.rate*100).toFixed(1)}% · ${money(l.pay)}/yr · ${l.left} yr left`})).join("");
 if(c.loan>0)h+=sec("Student loans")+li({a:"go",x:"finances",nav:true,icon:"cap",title:"Student loans",sub:`${money(c.loan)} · manage in Finances`});
 return{title:"Loans",html:h}}
Object.assign(SCREENS,{loans:loansScreen,invlist:invListScreen,invbonds:invBondsScreen,invmine:invMineScreen,invcoin:invCoinScreen});
Object.assign(SCREENS,{proplist:proplistScreen,employees:employeesScreen,staff:staffScreen,propmgr:propmgrScreen,property:propertyScreen,propinfo:propinfoScreen,amenities:amenitiesScreen,giftprop:giftpropScreen});
Object.assign(SCREENS,{judge:judScreen,judprep:judPrepScreen,judlaw:judLawScreen,judcases:judCasesScreen,judhears:judHearsScreen,judcase:judCaseScreen,judstaff:judStaffScreen,judseat:judSeatScreen,judlog:judLogScreen,judfile:judFileScreen,judpeople:judPeopleScreen,judnews:judNewsScreen,director:dirScreen,dirscripts:dirScriptsScreen,dircast:dirCastScreen,dirpart:dirPartScreen,dirfilms:dirFilmsScreen,dirscripts2:dirDrawerScreen,dirscript:dirScriptPage,dirstudios:dirStudiosScreen,dirstudio:dirStudioScreen,dirawards:dirAwardsScreen,dirpals:dirPalsScreen});
// The shared Finances page. f: verdict {text,tone}, sections [{title,rows:[[label,value,tone]]}], actions (rows), years [{label,income,cost,profit}], newest first, items [{name,sub,earned,profit}], best first.
function finView(f){const col=t=>t==="green"?"var(--green)":t==="coral"?"var(--coral)":"",cash=n=>(n<0?"−":"")+money(Math.abs(Math.round(n||0)));let h="";
 if(f.verdict)h+=card(null,`<div class="big"${col(f.verdict.tone)?` style="color:${col(f.verdict.tone)}"`:""}>${esc(f.verdict.text)}</div>`);
 for(const s of f.sections||[])if(s.rows.length)h+=card(s.title,s.rows.map(x=>il(x[0],x[1],col(x[2]))).join(""));
 if(f.actions?.length)h+=sec("Move money")+f.actions.join("");
 const Y=f.years||[];if(Y.length>1){const top=Math.max(1,...Y.map(y=>Math.abs(y.profit)));
  h+=card("Profit by year",`<div class="finbars" style="display:flex;align-items:flex-end;gap:6px;height:74px">`+[...Y].reverse().map(y=>`<i style="flex:1;border-radius:4px 4px 0 0;height:${Math.max(3,Math.round(Math.abs(y.profit)/top*74))}px;background:var(--${y.profit<0?"coral":"green"});align-self:${y.profit<0?"flex-start":"flex-end"}"></i>`).join("")+`</div><div class="muted">Oldest to newest. Green stands up for a profit, red hangs down for a loss.</div>`)}
 if(Y.length)h+=card("Past years",Y.map(y=>il(y.label,cash(y.profit),col(y.profit<0?"coral":"green"))+`<div class="muted">Income ${cash(y.income)} · Costs ${cash(y.cost)}</div>`).join(""));
 if(f.items?.length)h+=card("What earns, best first",f.items.map(x=>il(x.name,cash(x.profit),col(x.profit<0?"coral":"green"))+`<div class="muted">${esc(x.sub)} · earned ${cash(x.earned)}</div>`).join(""));
 return h}
Object.assign(SCREENS,{bizfin:bizFinScreen,pcotv:pcoTvScreen,pcolot:pcoLotScreen,pcoshow:pcoShowScreen,pcoseason:pcoSeasonScreen,pcostaff:pcoStaffScreen,pcosets:pcoSetsScreen,pcofilm:pcoFilmScreen,production:pcoScreen,pcofind:pcoFindScreen,pcoproj:pcoProjScreen,pcodepts:pcoDeptsScreen,pcolib:pcoLibScreen,mafia:mafiaScreen,dealer:dealerScreen,street:streetScreen,astro:astroScreen,model:modelScreen,producer:producerScreen,athlete:athleteScreen,politician:politicsScreen,musician:musicScreen,mussongs:musSongsScreen,musband:musBandScreen,musdisco:musDiscoScreen,musawards:musAwardsScreen,fleetcars:fleetCarsScreen,dock:dockScreen,hangar:hangarScreen,pcar:pcarScreen,relocate:relocateScreen,fight:fightScreen,special:specialScreen,actor:actorScreen,business:bizHomeScreen,bizindustries:bizIndustriesScreen,bizsale:bizSaleScreen,biz:bizScreen,bizproduct:bizProductScreen,bizfilms:bizFilmsScreen,bizsnacks:bizSnacksScreen,bizfoods:bizFoodScreen,bizshows:bizShowsScreen,bizoffers:bizOffersScreen,bizorig:bizOrigScreen,bizworld:bizWorldScreen,bizrivals:bizRivalsScreen,bizchurn:bizChurnScreen,bizapp:bizAppScreen,bizcar:bizCarScreen,bizway:bizWayScreen,bizrun:bizRunScreen,bizco:bizCoScreen,bizreports:bizReportsScreen,bizcorporate:corpScreen,bizmenu:bizMenuScreen,bizchefs:bizChefsScreen,bizpool:bizPoolScreen,bizact:bizActScreen,bizstaff:bizStaffScreen,bizemp:bizEmpScreen,castcrew:castCrewScreen,castperson:castPersonScreen,audition:auditionsScreen,roles:castingScreen,credits:creditsScreen,credit:creditScreen,otherwork:otherWorkScreen,honors:honorsScreen,genres:genresScreen,spec:specScreen,social:socialScreen,socacct:socAcctScreen,fast:fastScreen,shopping:shoppingScreen,store:storeScreen,listing:listingScreen,properties:propertiesScreen,buycar:buycarScreen,garage:garageScreen,assets:assetsScreen,fields:fieldsScreen,jobs:jobsScreen,ptjobs:ptjobsScreen,recruiter:recruiterScreen,military:militaryScreen,gigs:gigsScreen});
Object.assign(H,{
 shop:x=>{const[s,l]=x.split("|");ui.buy=purchaseInfo(s,l);renderMain()},closebuy:()=>{ui.buy=null;renderMain()},
 buyl:x=>{const[s,l,m]=x.split("|");ui.buy=null;out(moneyAct(buyListing,s,l,m))},
 renov:x=>out(moneyAct(renovate,x)),sellprop:x=>out(moneyAct(sellProp,x)),usepcar:x=>{const r=useParkedCar(x);if(r.ok&&top()?.id==="pcar")ui.stack.pop();out(r)},pcarask:x=>{const [t,i]=split(x);out(parkedCarAsk(t,i))},pcaract:x=>{const [t,i]=split(x);const f={maint:()=>maintainCar(i),repair:()=>moneyAct(repairCar,i),store:()=>storeParkedCar(i),restore:()=>recommissionCar(i)}[t];if(f)out(f())},sellpcar:x=>{const c=C(),i=+x,k=c.cars[i];if(k&&isStolen(k)){out(sellStolen(k));if(top()&&top().id==="pcar")ui.stack.pop();renderMain();return}if(k){const v=k.value-(k.loan||0);c.money+=v;c.cars.splice(i,1);out(R("You sold your "+carInfo(k).name.toLowerCase()+" for "+money(v)+"."))}if(top()&&top().id==="pcar")ui.stack.pop();renderMain()},usegar:x=>out(garageTripAsk(x)),staffride:x=>{const[i,mode]=split(x);out(useGarage(i,mode==="staff"))},stafftermask:x=>{const[k,key]=split(x);out(staffTermAsk(k,key))},stafftermset:x=>{const[k,key]=split(x),v=document.getElementById("staffvalue")?.value;ui.buy=null;out(staffTermSet(k,key,v))},staffask:x=>{const[k,mode]=split(x);out(staffAsk(k,mode==="fire"))},staffact:x=>{const[k,mode]=split(x),[op,cert]=split(mode);out(op==="fire"?staffFire(k):staffHire(k,cert))},pilothireask:x=>out(staffAsk("pilot",false,x)),pilottrainask:x=>out(pilotTrainAsk(x)),pilottrain:x=>out(pilotTrain(x)),sellgar:x=>{out(sellGarage(x));if(top()&&top().id==="garage")ui.stack.pop();renderMain()},
 gig:x=>out(doGig(x)),recruit:()=>out(recruit()),emig:x=>out(emigrate(x)),trainf:()=>out(trainFight()),fightm:x=>out(fightMatch(+x)),socjoin:x=>out(socJoin(x)),socpostask:x=>out(socPostAsk(x)),soclive:x=>out(socPost(x,null,true)),socbuyask:x=>out(socBuyAsk(x)),socver:x=>out(socVerify(x)),socspon:x=>out(socSponsor(x)),
 socpost:()=>{const b=ui.buy;if(!b||!b.ctx)return;const e=$("sptype"),k=e?e.value:null;ui.buy=null;out(socPost(b.ctx.pid,k))},
 socbuy:()=>{const b=ui.buy;if(!b||!b.ctx)return;const e=$("sppack"),i=e?e.value:0;ui.buy=null;out(socBuy(b.ctx.pid,i))},
 socdeal:x=>{const b=ui.buy;if(!b||!b.ctx)return;ui.buy=null;out(socDeal(b.ctx,x==="yes"))},
 socft:x=>out(socFullTime(x==="1")),socmerchask:()=>out(merchAsk()),socmerch:()=>{ui.buy=null;out(socMerch())},socamb:x=>{const b=ui.buy;if(b&&b.ctx&&b.a==="socamb"){ui.buy=null;out(socAmbDeal(b.ctx,x==="yes"));return}out(socAmbassador())},socappear:()=>out(socAppear()),socsubs:x=>out(socSubs(x)),fast:x=>{const[k,m]=split(x);out(fastTrack(k,m))}});
// ----- Dev console drawer -----
// Adding a shortcut: put a btn("dev","key|value","Label") in the group it belongs to in renderDev (grp(...) below), and handle
// "key" in H.dev. A new feature with several buttons gets its own grp. Search finds every button by itself. For a dropdown, give
// the <select> data-do="key|" and data-pre="Verb" so search lists its options too.
const dev={open:false,safe:true,ind:"cinema",evt:"",sec:"",sect:"",q:""};
const devBtn=(a,x,l,find)=>`<button class="dv" data-a="${a}" data-x="${esc(x)}"${find?` data-find="${esc(find)}"`:""}>${esc(l)}</button>`;
const devSel=(id,opts,v,label,does,pre)=>`<select id="${id}" class="dvsel" aria-label="${label}"${does?` data-do="${does}" data-pre="${pre}"`:""}>${opts.map(([k,l])=>`<option value="${esc(k)}"${String(k)===String(v)?" selected":""}>${esc(l)}</option>`).join("")}</select>`;
const devSub=t=>`<div class="dvsub">${esc(t)}</div>`,devNote=t=>`<div class="dvm">${esc(t)}</div>`,devWhy=t=>t?`<div class="dvw">${esc(t)}</div>`:"",devRow=h=>`<div class="dvr">${h}</div>`,devGrid=h=>`<div class="dvg">${h}</div>`;
const devDead=()=>C().alive?"":"This life is over, so most shortcuts won't do anything.";
function devBizHtml(){const c=C(),b=c.biz,L=devBizList(),D=b&&BIZ_PLAY[b.ind]?.dev,btn=devBtn;
 const inds=BIZ_IND.filter(i=>!dev.sect||i.sect===dev.sect).map(i=>[i.id,i.name]).sort((x,y)=>x[1]<y[1]?-1:1);
 return devWhy(devDead()||(c.age<18?"You need to be 18 to open a business. Jump ahead under Age & events.":""))+devNote(b?b.name+" · "+bizInd(b.ind).name+" · know-how "+bizKnow(bizInd(b.ind))+"/100":"No company yet")
  +devSub("Open a business, free")+devRow(devSel("devsect",[["","All "+BIZ_IND.length+" types"],...BIZ_SECT.map(x=>[x.id,x.name])],dev.sect,"Kind of business"))+devRow(devSel("devind",inds,dev.ind,"Business type")+btn("dev","bizopen","Open"))
  +(b?devSub("Your company")+devGrid(btn("dev","bizcash","Fill company bank")+btn("dev","biz","Max company bars")+btn("dev","bizev|next","Next event"))+devRow(devSel("devevt",L.map(x=>[x.id,x.t]),dev.evt,"Business event","bizev|","Show event")+btn("dev","bizev","Show"))
   :devWhy("Open a business to get its bank, event and industry shortcuts."))
  +(D?devSub(bizInd(b.ind).name+" only")+devGrid(Object.entries(D).map(([k,x])=>btn("dev","bizplay|"+k,x[0])).join("")):"")
  +(b&&bizSite(b)?devSub("Locations and online")+devGrid(btn("dev","bizsite|web","Max online shop")+btn("dev","bizsite|full","No room to ship")+btn("dev","bizsite|room","Enough "+siteNames(b))+btn("dev","bizsite|land","Move to another country")):"")
  +(b&&coBuys(b)?devSub("Rivals and takeovers")+devGrid(btn("dev","bizco|cash","Money for a takeover")+btn("dev","bizco|own","Own a rival")+btn("dev","bizco|half","Hold 30% of one")):"")
  +(b&&foodQ(b)!=null?devSub("Food supplier")+devGrid(Object.entries(FOOD_SUP).map(([k,x])=>btn("dev","food|"+k,x[0])).join("")):"")}
/** Search: every button and dropdown option in the console, plus all business types, as one flat list. */
function devFilter(){const el=document.getElementById("dev");if(!el)return;const q=dev.q.trim().toLowerCase().split(/\s+/).filter(Boolean),out=el.querySelector(".dvfound");
 el.classList.toggle("finding",!!q.length);if(!q.length){out.innerHTML="";return}
 const L=[];for(const g of el.querySelectorAll(".dvgrp")){const name=g.querySelector(".dvt").textContent;let sub="";
  for(const e of g.querySelectorAll(".dvb .dvsub, .dvb button[data-a], .dvb select[data-do]")){if(e.matches(".dvsub"))sub=e.textContent;
   else if(e.matches("select"))for(const o of e.options)L.push([name,"dev",e.dataset.do+o.value,e.dataset.pre+": "+o.textContent,sub]);
   else if(!["bizev","moneyin","setmoney","agein","statev","achin","bizopen","judge|case","judge|test"].includes(e.dataset.x))L.push([name,e.dataset.a,e.dataset.x,e.dataset.find||e.textContent,sub])}
  if(g.dataset.g==="biz")for(const i of BIZ_IND)L.push([name,"dev","bizopen|"+i.id,"Open "+i.name,bizSect(i).name])}
 const hit=L.filter(([g,,,l,sub])=>{const t=(g+" "+sub+" "+l).toLowerCase();return q.every(w=>t.includes(w))});
 out.innerHTML=hit.slice(0,40).map(([g,a,x,l])=>`<button class="dv dvhit" data-a="${a}" data-x="${esc(x)}">${esc(l)}<small>${esc(g)}</small></button>`).join("")
  +(hit.length>40?devNote("Showing 40 of "+hit.length+". Type more to narrow it down."):hit.length?"":devNote("No shortcut matches that."))}
function renderDev(){let el=document.getElementById("dev");const app=$("app");
 if(!document.getElementById("devtab")){const b=document.createElement("button");b.id="devtab";b.dataset.a="devtoggle";b.setAttribute("aria-label","Developer console");b.textContent="DEV";app.appendChild(b)}
 if(!el){el=document.createElement("aside");el.id="dev";app.appendChild(el)}
 el.className=dev.open?"on":"";const c=C(),btn=devBtn,typing=document.activeElement?.id==="devq",top_=el.scrollTop;
 const grp=(id,title,body)=>`<section class="dvgrp${dev.sec===id?" on":""}" data-g="${id}"><button class="dvt" data-a="devsec" data-x="${id}" aria-expanded="${dev.sec===id}">${title}</button><div class="dvb">${body}</div></section>`;
 el.innerHTML=`<div class="dvtop"><div class="dvh"><b>Developer console</b><button class="dvx" data-a="devtoggle" aria-label="Close">×</button></div>
  <div class="dvs">${esc(c.first+" "+c.last)} · age ${c.age} · ${money(c.money)}${c.alive?"":" · deceased"}</div>
  <input id="devq" type="search" placeholder="Search shortcuts" aria-label="Search shortcuts" autocomplete="off" value="${esc(dev.q)}"></div>
  <div class="dvfound"></div>
  ${grp("money","Money",devGrid([1e3,1e4,1e5,1e6,1e8].map(n=>btn("dev","money|"+n,"+"+moneyShort(n),"Add "+moneyShort(n))).join("")+btn("dev","money|-"+Math.max(0,c.money),"Zero cash"))
   +devRow(`<input id="devmoney" type="number" inputmode="numeric" placeholder="Amount"><button class="dv" data-a="dev" data-x="moneyin">Add</button><button class="dv" data-a="dev" data-x="setmoney">Set</button>`))}
  ${grp("age","Age & events",devWhy(devDead())+devSub("Jump to age")+devGrid([5,13,16,18,22,30,45,55,65,80].map(n=>btn("dev","age|"+n,String(n),"Jump to age "+n)).join(""))
   +devRow(`<input id="devage" type="number" inputmode="numeric" placeholder="Age" min="1" max="120"><button class="dv" data-a="dev" data-x="agein">Go</button>`)
   +`<label class="dvc"><input type="checkbox" id="devsafe" ${dev.safe?"checked":""}> Stay healthy on the way (no dying)</label>`
   +devNote("Events on the way are answered with the first available choice.")+devSub("Events")+devGrid(btn("dev","event","Dismiss event")))}
  ${grp("stats","Stats & skills",devGrid(btn("dev","stats","Max stats"))+devSub("Set one stat")+Object.entries(DEV_STATS).map(([k,l])=>`<div class="dvs3"><span>${l} <b>${statNow(k)}</b></span>${[["lo","Low"],["mid","Avg"],["hi","High"]].map(([v,t])=>btn("dev","stat|"+k+":"+v,t,l+": "+t)).join("")}</div>`).join("")
   +devGrid(btn("dev","stat|all:lo","All low")+btn("dev","stat|all:mid","All average")+btn("dev","stat|all:hi","All high")+btn("dev","hold",c.statDev?"Let stats move again":"Hold stats every year")+btn("dev","crowd","New classmates or coworkers"))
   +(inSchool()||inCollege()||c.job?"":devWhy("New classmates or coworkers needs school or a job."))
   +devSub("Stat prompts")+devGrid(btn("dev","statev|fit","Show one that fits me"))+devRow(devSel("devstatev",devStatEvents().map(e=>[e.id,`${e.title} (${e.minAge}–${e.maxAge})`]),dev.ev,"Stat prompt","statev|","Show prompt")+`<button class="dv" data-a="dev" data-x="statev">Show</button>`)
   +devSub("Skills and learning")+devNote(`Learning by age: ${learnWord()} (${Math.round(learnMul()*100)}%). One acting class: ${LEARN.slice(1).map(([a])=>a+" → +"+(6*learnMul(a)).toFixed(1)).join(", ")}`)+devGrid(btn("dev","skills|0","All skills to 0")+btn("dev","skills|50","All skills to 50")+btn("dev","classes","Classes back this year")))}
  ${grp("school","School, papers & record",devNote("Degrees: "+(c.ed.degrees.map(d=>d.name+(d.id==="mba"?"":" in "+d.field)).join(", ")||"none"))+devGrid(btn("dev","diploma","Diploma")+btn("dev","degree|biz","Business degree")+btn("dev","degree|mba","MBA")+(c.biz?btn("dev","degree|field","Degree in "+bizStudy(bizInd(c.biz.ind))[0]):"")+btn("dev","degree|none","Remove degrees")+btn("dev","license","Driver's license")+btn("dev","record","Clear criminal record"))
   +(c.biz?"":devWhy("A degree in your company's field appears once you run a business.")))}
  ${grp("biz","Business",devBizHtml())}
  ${grp("inv","Investments",devWhy(c.age<18?"Investments need age 18.":"")+`<div class="dvm">${S.mkt?`Market last year ${pctS(S.mkt.m)} · interest rate ${S.mkt.r}% · invested ${money(invAll())}${c.inv?.adv?` · advisor ${c.inv.adv.crook?"is a crook":"is honest"}, skill ${c.inv.adv.skill}`:""}`:"No market yet"}</div><div class="dvg">${btn("dev","inv|next","Next market year")}${btn("dev","inv|boom","Boom next year")}${btn("dev","inv|crash","Crash next year")}${btn("dev","inv|some","A bit of everything")}${btn("dev","inv|x10","Everything ×10")}${btn("dev","inv|coin","Launch a sample coin")}${btn("dev","inv|coinmoon","Coin ×100")}${btn("dev","inv|coinev","Coin event")}${btn("dev","inv|coindie","Coin dies")}${btn("dev","inv|bust","A holding goes to zero")}${btn("dev","inv|honest","Honest advisor")}${btn("dev","inv|crook","Crooked advisor")}${btn("dev","inv|run","Advisor runs off")}${btn("dev","inv|sell","Clear my investments")}${btn("dev","inv|fresh","New market")}</div>`)}
  ${grp("acting","Acting",devNote("Acting skill: "+(c.actor?.skill||0)+"/100")+devGrid(btn("dev","actorskill","Max acting skill")+btn("dev","saga","Franchise offer")+btn("dev","childactor","Child actor event"))
   +(c.age<18?devWhy("A franchise offer needs age 18."):"")+(c.age<6||c.age>8?devWhy("The child actor event needs ages 6 to 8 and a living parent."):"")
   +devSub("Casting bars")+devGrid(btn("dev","cast|all","Max all")+btn("dev","cast|none","Zero all")+Object.entries(DEV_BARS).map(([k,l])=>btn("dev","cast|"+k,l)).join("")))}
  ${grp("director","Movie director",devGrid(btn("dev","dir","Max director bars"))+devNote("Also adds three past films, so every script is open."))}
  ${grp("pco","Production company",devWhy(c.age<18?"A company needs age 18.":"")+`<div class="dvm">${c.pco?esc(c.pco.name)+" · "+money(c.pco.cash):"No company"}</div>`+devGrid(btn("dev","pco|open","Open with $500M")+btn("dev","pco|crew","Top crew")+btn("dev","pco|star","Top reputation")))}
  ${grp("music","Musician",devWhy(c.age<10?"Music needs age 10.":c.prison?"Music shortcuts don't work from prison.":"")+`<div class="dvm">${c.mus?`${esc(musName())} · popularity ${c.mus.pop} · respect ${c.mus.resp}`:"Not started"}</div>`+devGrid(btn("dev","mus|max","Max music skills")+btn("dev","mus|star","Make me a star")+btn("dev","mus|songs","Fill songbook")+btn("dev","mus|event","Music event now")+btn("dev","mus|award","Award nomination")))}
  ${grp("luxury","Luxury",devWhy(c.age<18?"Luxury takes adults only.":c.prison?"Not from prison.":"")+devGrid(btn("dev","lux|cash","Add $50,000,000")+btn("dev","lux|event","Luxury event now")+btn("dev","lux|ready","Finish commissions")))}
  ${grp("mafia","Mafia",devWhy(c.age<18?"The family takes adults only.":c.prison?"Mafia shortcuts don't work from prison.":"")+`<div class="dvm">${mobIn()?esc(mobTitle())+" · loyalty "+c.mob.loyalty:"Not in a family"}</div>`+devGrid(btn("dev","mob|join","Join a family")+btn("dev","mob|rank","Promote me")+btn("dev","mob|event","Family event now")))}
  ${grp("dealer","Dealer",devWhy(c.age<18?"Dealing needs age 18.":c.prison?"Dealer shortcuts don't work from prison.":"")+`<div class="dvm">${dlrActive()?"Heat "+c.dlr.heat+" · "+DLR.rank[dlrRank(c.dlr)][0]:"Not dealing"}</div>`+devGrid(btn("dev","dlr|star","Kingpin")+btn("dev","dlr|event","Dealer event now")+btn("dev","dlr|cool","Clear the heat")))}
  ${grp("street","Street Hustler",devWhy(c.age<12?"Hustling needs age 12.":c.prison?"Hustle shortcuts don't work from prison.":"")+`<div class="dvm">${husActive()?"Cred "+c.hust.cred+" · heat "+c.hust.heat:"Not hustling"}</div>`+devGrid(btn("dev","hus|star","Street legend")+btn("dev","hus|event","Street event now")))}
  ${grp("astro","Astronaut",devWhy(c.age<26?"The space program needs age 26.":c.prison?"Space shortcuts don't work from prison.":"")+`<div class="dvm">${astActive()?esc(astTitle())+" · readiness "+astReady(c.astro):"Not in the program"}</div>`+devGrid(btn("dev","ast|star","Join as a veteran")+btn("dev","ast|seat","Offer me a mission")+btn("dev","ast|event","Astronaut event now")))}
  ${grp("model","Model",devWhy(c.age<16?"Modeling needs age 16.":c.prison?"Modeling shortcuts don't work from prison.":"")+`<div class="dvm">${modlActive()?"Standing "+c.modl.rep+" · grade "+modlGrade():"Not modeling"}</div>`+devGrid(btn("dev","modl|star","Supermodel")+btn("dev","modl|event","Model event now")))}
  ${grp("producer","Music Producer",devWhy(c.age<16?"Producing needs age 16.":c.prison?"Producing shortcuts don't work from prison.":"")+`<div class="dvm">${prdActive()?"Reputation "+c.prod.rep+" · ear "+c.prod.ear:"Not producing"}</div>`+devGrid(btn("dev","prd|star","Top producer")+btn("dev","prd|event","Producer event now")+btn("dev","prd|money","Studio money")))}
  ${grp("athlete","Pro Athlete",devWhy(c.age<18?"Sports shortcuts need age 18.":c.prison?"Sports shortcuts don't work from prison.":"")+`<div class="dvm">${athActive()?esc(athTitle())+" · rating "+c.ath.ovr:"Not playing"}</div>`+devGrid(Object.entries(ATH.sport).map(([k,x])=>btn("dev","ath|"+k,x.name,"Join as a star")).join("")+btn("dev","ath|event","Athlete event now")+btn("dev","ath|season","Play a season")))}
  ${grp("politics","Politician",devWhy(c.age<18?"Politics needs age 18.":c.prison?"Politics shortcuts don't work from prison.":"")+`<div class="dvm">${polIn()?esc(polName(c.pol.office))+" · approval "+c.pol.appr:"Holding no office"}</div>`+devGrid(["School board","City council","Mayor","State house","Governor","Senate","Top office"].map((n,i)=>btn("dev","pol|"+i,n,"Take office: "+n)).join("")+btn("dev","pol|event","Office event now")+btn("dev","pol|dirty","Add a scandal")+btn("dev","pol|polls","Max my polls")))}
  ${grp("judge","Judge",devWhy(c.prison?"Judge shortcuts don't work from prison.":c.age<18?"Judge shortcuts need an adult. Jump to age 30 first.":!onBench()?"Take a seat first. Bars, cases and court events need one.":judRank()>1?"Cases and hearings are only for local and trial judges.":"")+`<div class="dvm">${c.jud?`${esc(onBench()?jobTitle(c.job):"Not on the bench")} · knowledge ${c.jud.know} · reputation ${c.jud.rep} · trust ${c.jud.trust}`:"Not started"}</div><div class="dvg">${btn("dev","judge|papers","Law degree and bar")}${JUD.rank.map((n,i)=>btn("dev","judge|seat|"+i,n)).join("")}${btn("dev","judge|max","Max judge bars")}${btn("dev","judge|docket","New docket")}${btn("dev","judge|hears","One of every hearing")}${btn("dev","judge|term","Term review now")}${btn("dev","judge|back|appeal","Appeal comes back")}${btn("dev","judge|back|truth","Truth comes out")}${btn("dev","judge|board","Conduct board")}</div>
  <div class="dvr"><select id="devcase" class="dvsel" aria-label="Case to add" data-do="judge|case|" data-pre="Add case">${JUD_CASES.map(t=>`<option value="${t.k}">${esc(t.l[0]+": "+t.k.replace(/([A-Z])/g," $1").toLowerCase())}</option>`).join("")}</select>${btn("dev","judge|case","Add case")}</div><div class="dvr"><select id="devtest" class="dvsel" aria-label="Test of character" data-do="judge|test|" data-pre="Send test">${JUD.eth.map((e,i)=>`<option value="${i}">${esc(e[0])}</option>`).join("")}</select>${btn("dev","judge|test","Send test")}</div>`)}
  ${grp("mil","Military",devWhy(c.prison?"Military shortcuts don't work from prison.":c.age<17?"Jump to age 18 first.":"")+`<div class="dvm">${isMil(c.job)?esc(milBr(c.job).n+" · "+jobTitle(c.job))+" · "+(c.mil?.tours||0)+" deployments":"Not serving"}</div>`+devGrid(Object.entries(BRANCH).map(([k,B])=>btn("dev","mil|join:"+k,B[0],"Join: "+B[0])).join("")+btn("dev","mil|promote","Promote me")+btn("dev","mil|deploy","Start a deployment")+btn("dev","mil|win","Clear the minefield")+btn("dev","mil|hurt","Hit a mine: wounded")+btn("dev","mil|discharge","Hit a mine: discharged")+btn("dev","mil|die","Hit a mine: killed")))}
  ${grp("fame","Fame & social media",devNote("Fame: "+fameWord()+" ("+fame()+"/100)"+(c.fameDev!=null?" · forced":""))+devGrid([["0","Unknown"],["55","Famous"],["75","Very famous"],["95","Superstar"],["off","Real fame"]].map(([v,l])=>btn("dev","fame|"+v,l,"Fame: "+l)).join("")+btn("dev","fameev","Fame event now"))
   +(fame()<30?devWhy("A fame event needs fame 30 or more. Set fame first."):"")
   +devSub("Social media potential")+devNote("Now: "+(c.social&&SOC_TIERS[c.social.tier]?SOC_TIERS[c.social.tier].name:"Not rolled yet")+(c.social&&c.social.broke?" · big break used":""))+devGrid(Object.keys(SOC_TIERS).map(k=>btn("dev","soctier|"+k,SOC_TIERS[k].name,"Potential: "+SOC_TIERS[k].name)).join("")+btn("dev","socbreak","Blow up next post")))}
  ${grp("ach","Achievements",devNote("Earned: "+ach().filter(a=>ACHV.got[a.id]).length+" of "+ach().length)+devGrid(btn("dev","ach|next","Earn the next one")+btn("dev","ach|three","Earn 3 at once")+btn("dev","ach|all","Earn all")+btn("dev","achclear","Clear all")+btn("achopen","","Open collection"))
   +devRow(`<select id="devach" class="dvsel" aria-label="Achievement" data-do="ach|" data-pre="Earn">${ACH_CATS.map(([k,t])=>`<optgroup label="${esc(t)}">${ach().filter(a=>a.cat===k).map(a=>`<option value="${a.id}">${ACHV.got[a.id]?"✓ ":""}${esc(a.name)}</option>`).join("")}</optgroup>`).join("")}</select><button class="dv" data-a="dev" data-x="achin">Earn</button>`))}`;
 el.scrollTop=top_;devFilter();if(typing){const i=$("devq");i.focus();i.setSelectionRange(i.value.length,i.value.length)}}
document.addEventListener("input",ev=>{if(ev.target.id==="devq"){dev.q=ev.target.value;devFilter()}});
document.addEventListener("change",ev=>{if(ev.target.id==="devsect"){dev.sect=ev.target.value;renderDev()}});
Object.assign(H,{devtoggle:()=>{dev.open=!dev.open;renderDev()},
 devsec:x=>{dev.sec=dev.sec===x?"":x;renderDev();const el=$("dev"),g=el.querySelector(".dvgrp.on");if(g)el.scrollTop=g.offsetTop-el.querySelector(".dvtop").offsetHeight-6},
 dev:x=>{const[k,v]=split(x);let r;const cb=document.getElementById("devsafe");if(cb)dev.safe=cb.checked;for(const[id,q]of[["devind","ind"],["devevt","evt"]]){const e=document.getElementById(id);if(e?.value)dev[q]=e.value}
  if(k==="bizopen"&&v){dev.ind=v;dev.sect=""}
  if(k==="money")r=devMoney(+v);else if(k==="moneyin")r=devMoney(+document.getElementById("devmoney").value);else if(k==="setmoney")r=devSetMoney(document.getElementById("devmoney").value);
  else if(k==="age")r=devJump(+v,dev.safe);else if(k==="agein")r=devJump(+document.getElementById("devage").value,dev.safe);
  else if(k==="stats")r=devMaxStats();else if(k==="biz")r=devMaxBiz();else if(k==="skills")r=devSkills(+v);else if(k==="classes")r=devClasses();else if(k==="dir")r=devMaxDir();else if(k==="judge")r=devJudge(x.slice(6));else if(k==="mil")r=devMil(x.slice(4));else if(k==="mus")r=devMus(v);else if(k==="pol")r=devPol(v);else if(k==="ath")r=devAth(v);else if(k==="prd")r=devPrd(v);else if(k==="modl")r=devModl(v);else if(k==="ast")r=devAst(v);else if(k==="hus")r=devHus(v);else if(k==="dlr")r=devDlr(v);else if(k==="mob")r=devMob(v);else if(k==="pco")r=devPco(v);else if(k==="lux")r=devLux(v);else if(k==="license")r=devLicense();else if(k==="diploma")r=devDiploma();else if(k==="record")r=devClearRecord();else if(k==="event")r=devClearEvent();else if(k==="soctier")r=devSocTier(v);else if(k==="socbreak")r=devSocBreak();else if(k==="fame")r=devFame(v);else if(k==="fameev")r=devFameEvent();else if(k==="saga")r=devSaga();else if(k==="cast")r=devCastBar(v);else if(k==="stat")r=devStat(...v.split(":"));else if(k==="hold")r=devHold();else if(k==="crowd")r=devCrowd();else if(k==="statev"){const id=v||(dev.ev=document.getElementById("devstatev").value);r=devStatEvent(id);if(r.ok)dev.open=false}else if(k==="actorskill")r=devActorSkill();else if(k==="ach"||k==="achin"){r=devAch(v||document.getElementById("devach").value);if(r.ok)dev.open=false}else if(k==="achclear")r=devAchClear();else if(k==="childactor"){r=devChildActor();if(r.ok)dev.open=false;}
  else if(k==="bizopen"){r=devBizOpen(dev.ind);if(r.ok){dev.evt="";ui.buy=null;ui.stack=[{id:"work"},{id:"biz"}]}}else if(k==="bizev"){r=devBizEvent(v||dev.evt);if(r.ok){dev.open=false;ui.buy=null;ui.stack=[]}}else if(k==="bizcash")r=devBizCash();else if(k==="food")r=devBizFood(v);else if(k==="degree")r=devDegree(v);else if(k==="bizplay")r=devBizPlay(v);else if(k==="bizsite")r=devBizSite(v);else if(k==="bizco")r=devBizCo(v);else if(k==="inv")r=devInv(v);
  if(!r)return;ui.out=null;ui.modal=null;if(devCards?.length){ui.mq=devCards;ui.modal=ui.mq.shift()}devCards=null;save();renderMain();renderDev();const s=document.querySelector("#dev .dvs");if(s){const m=document.createElement("div");m.className="dvm "+(r.ok?"ok":"no");m.textContent=r.m;s.after(m)}}});
{const _rm=renderMain;renderMain=function(){_rm.apply(this,arguments);renderDev()}}
// ----- Job menu, coworkers, vehicle menu -----
const face=x=>`<circle cx="12" cy="12" r="9"/>${x}`;
Object.assign(ICONS,{
 people:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M16 6a3 3 0 0 1 0 6M18 14c2 1 3 3 3 6"/>',
 handshake:'<path d="M3 12l4-4 4 2 3-2 4 3 3-1M7 8l5 7a2 2 0 0 0 3 0l4-5M9 17l2 2M12 18l2 2"/>',wink:face('<path d="M8 10h2M14 10l2 1M9 15c2 2 4 2 6 0"/>'),
 shades:face('<path d="M6 10h5v2H6zM13 10h5v2h-5zM11 11h2M9 16c2 1 4 1 6 0"/>'),angry:face('<path d="M7 9l3 1.5M17 9l-3 1.5M8 16c2-2 6-2 8 0"/>'),
 clown:face('<circle cx="9" cy="10" r="1"/><circle cx="15" cy="10" r="1"/><circle cx="12" cy="13" r="1.6"/><path d="M8 16c2 2 6 2 8 0"/>'),devil:'<path d="M5 4l3 4M19 4l-3 4"/>'+face('<path d="M8 10h2M14 10h2M8 15c2 1.5 6 1.5 8 0"/>'),
 clock:face('<path d="M12 7v5l3 2"/>'),briefcase:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>',
 megaphone:'<path d="M4 10v4h3l8 4V6L7 10zM18 9c1.5 1 1.5 5 0 6"/>',wave:'<path d="M7 13l-2-3a1.5 1.5 0 0 1 2.5-1.5L9 11M9 10l-1-4a1.5 1.5 0 0 1 3-.5l1 3M12 8l1-3a1.5 1.5 0 0 1 3 .5l-.5 5M16 10l3 2c0 5-3 8-7 8s-6-3-6-6"/>',
 flag:'<path d="M6 21V4M6 5h11l-2 3 2 3H6"/>',hourglass:'<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>',
 muscle:'<path d="M6 17c0-6 3-9 6-9s4 2 4 4-2 2-2 4 2 3 2 3"/><path d="M6 17c2 3 8 3 11 0"/>',tire:face('<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>'),
 trash:'<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>',hammer:'<path d="M14 6l4 4M5 19l9-9M12 4l3-1 5 5-1 3-3-1z"/>',suv:'<path d="M3 15v-3l2-4h12l3 4v3zM3 15h18M7 18a1.5 1.5 0 1 0 0-.01M17 18a1.5 1.5 0 1 0 0-.01"/>'});
const nameOf=p=>p.first+(p.last?" "+p.last:"");
function jobScreen(){const c=C(),j=c.job;if(j?.bench||j?.id==="judge")return judScreen();if(!j)return{title:"Job",html:card(null,`<div class="muted">You don't have a job right now.</div>`)};teamOf();
 let h=li({a:"noop",icon:"briefcase",title:jobTitle(j),sub:"Performance",bar:j.perf,end:" "})
  +card(null,il("Employer",j.emp||"—")+il("Salary",money(j.salary)+"/yr","var(--green)")+il("Years here",String(j.years))+il("Hours",HOURS[j.hours||"normal"].name)+(isMil(j)?il("Commendations",String(milMerit()))+(milNeed(j)>milMerit()?il("Needed for the next rank",String(milNeed(j))):""):""))
  +sec("Activities")
  +li({a:"go",x:"coworkers",nav:true,icon:"people",title:"Co-Workers",sub:"Popularity",bar:popularity()})
  +li({a:"go",x:"hours",nav:true,icon:"hourglass",title:"Hours",sub:"Adjust your hours"})
  +li({a:"go",x:"hr",nav:true,icon:"megaphone",title:"Human Resources",sub:"Report someone to HR"})
  +(confirmBox("quit","Resign from your job?","Resign")||li({a:"ask",x:"quit",icon:"wave",title:"Resign",sub:"Tender your resignation"}))
  +li({a:"retire",icon:"flag",title:"Retire",sub:c.age>=55?"Pension: 40% of your salary":"Consider retirement (age 55+)",off:c.age<55})
  +li({a:"harder",icon:"muscle",title:"Work Harder",sub:"Put in some extra effort",tag:energyTag(15)});
 return{title:"Job",html:h}}
function memberRow(p){return li({a:"go",x:"person|"+p.id,nav:true,icon:"people",title:`${nameOf(p)} (${p.occ||relLabel(p)})`,sub:"Relationship",bar:p.close})}
function coworkersScreen(){const t=teamOf(),b=boss();
 return{title:C().job?jobTitle(C().job):"Co-Workers",html:(b?memberRow(b):"")+sec("Team")+t.filter(p=>p.rel==="coworker").map(memberRow).join("")}}
function hoursScreen(){const j=C().job;if(!j)return{title:"Hours",html:""};teamOf();
 return{title:"Hours",html:Object.entries(HOURS).map(([k,H])=>li({a:"hours",x:k,icon:"hourglass",title:H.name,sub:H.sub,off:j.hours===k,tag:j.hours===k?"Current":null})).join("")}}
function hrScreen(){const j=C().job;if(!j)return{title:"Human Resources",html:""};
 return{title:"Human Resources",html:teamOf().map(p=>li({face:p,a:"hr",x:p.id,icon:"megaphone",title:nameOf(p),sub:p.rel==="boss"?"Supervisor":p.occ})).join("")}}
function teamPersonScreen(p){
 let h=card(null,`<div style="display:flex;gap:14px;align-items:center">${portrait(p,60)}<div><div class="big">${esc(nameOf(p))}</div><div class="muted">${esc(p.rel==="boss"?"Supervisor":p.occ||"Co-worker")} · Age ${p.age}</div></div></div>${statRow("Bond",p.close)}`)+sec("Activities");
 for(const k of workActions(p)){const[t,s,ic]=WORK_ACTS[k],him=hisher(p);
  h+=li({a:"interact",x:k,icon:ic,title:t,sub:s.replace("{h}",him),tag:k==="spend"?energyTag(10):null,tint:k==="insult"||k==="rumor"?"y":""})}
 return{title:p.rel==="boss"?"Supervisor":p.first,html:h}}
// The red "Stolen vehicle" strip on a stolen car's page, and the tag in vehicle lists.
const stolenBar=k=>isStolen(k)?`<div class="stolenbar" role="status">${ART["stolen_car"]?`<img src="${ART["stolen_car"]}" alt="" style="width:36px;height:36px;object-fit:contain;flex:none">`:svg("bolt")}<span><b>Stolen vehicle</b>You own it, but it's reported stolen. Police can pull you over while you drive it, or find it in your garage.</span></div>`:"";
const stolenTag=k=>isStolen(k)?{tag:"STOLEN",tagc:"stolen"}:{};
function vehicleScreen(){const c=C(),k=c.car;if(!k)return{title:"Vehicle",html:card(null,`<div class="muted">You don't have a daily driver.</div>`)};
 const K=carInfo(k),ag=carAge(k),body=(k.body||"car").toLowerCase();
 let h=li({a:"noop",icon:"suv",art:carArt(k),title:K.name,sub:`View your ${ag?ag+"-year old":"brand-new"} ${body}`,end:" "})
  +stolenBar(k)
  +card(null,il("Value",money(k.value))+il("Mileage",carMileage(k).toLocaleString()+" mi")+(isStolen(k)?il("Chop shop pays about",money(fenceValue(k)),"var(--coral)"):"")+(k.loan?il("Loan balance",money(k.loan),"var(--coral)")+il("Payment",money(k.pay||0)+"/yr"):"")+statRow("Condition",k.cond??70)+il("Yearly costs",money(Math.round(k.value*.08)+1200)))
  +sec("Activities")
  +(confirmBox("abandon","Abandon your car?","Abandon")||li({a:"ask",x:"abandon",icon:"trash",title:"Abandon",sub:"Leave it somewhere"}))
  +li({a:"drive",icon:"car",title:"Drive",sub:isStolen(k)?"Take it out for a spin · police could pull you over":"Take it out for a spin",tag:energyTag(5),warn:isStolen(k)})
  +li({a:"go",x:"giftcar",nav:true,icon:"gift",title:"Gift",sub:isStolen(k)?"You can't give away a stolen car":"Give it to someone",off:isStolen(k)})
  +li({a:"maint",icon:"wrench",title:"Maintenance",sub:`${money(carMaintCost(k))} · schedule maintenance`})
  +(isStolen(k)?"":li({a:"payoffcar",icon:"coin",title:"Pay Off",sub:k.loan?`Pay off your loan (${money(k.loan)})`:"Pay off your loan",off:!k.loan}))
  +li({a:"repair",icon:"hammer",title:"Repair",sub:`${money(carRepairCost(k))} · back to top shape`})
  +(confirmBox("sellcar",isStolen(k)?"Sell it to a chop shop?":"Sell your car?","Sell")||li({a:"ask",x:"sellcar",icon:"wave",art:isStolen(k)?"chop_shop":null,title:"Sell",sub:isStolen(k)?`To a chop shop · about ${money(fenceValue(k))} · small risk of a sting`:`You'd get ${money(k.value-(k.loan||0))}`,warn:isStolen(k)}))
  +(confirmBox("scrap","Scrap your car?","Scrap")||li({a:"ask",x:"scrap",icon:"trash",title:"Scrap",sub:`Sell it for parts · ${money(Math.round(k.value*.1)+150)}`}));
 return{title:"Vehicle",html:h}}
function giftcarScreen(){const c=C();if(!c.car)return{title:"Gift",html:""};
 const L=alive().filter(p=>p.rel!=="pet"&&p.age>=16);
 return{title:"Gift",html:(L.length?L.map(p=>li({face:p,a:"giftcar",x:p.id,icon:"gift",title:nameOf(p),sub:relLabel(p)})).join(""):card(null,`<div class="muted">There's nobody old enough to drive your car.</div>`))}}
function schoolRow(p){return li({a:"go",x:"person|"+p.id,nav:true,icon:"people",title:`${nameOf(p)}${p.rel==="teacher"?` (${p.occ})`:""}`,sub:"Relationship",bar:p.close})}
function classmatesScreen(){const m=schoolPeople().mates;return{title:"Class",html:m.length?m.map(schoolRow).join(""):card(null,`<div class="muted">You're not in school.</div>`)}}
function facultyScreen(){const m=schoolPeople().staff;return{title:"Faculty",html:m.length?m.map(schoolRow).join(""):card(null,`<div class="muted">You're not in school.</div>`)}}
function schoolPersonScreen(p){
 let h=card(null,`<div style="display:flex;gap:14px;align-items:center">${portrait(p,60)}<div><div class="big">${esc(nameOf(p))}</div><div class="muted">${esc(p.occ||"Classmate")} · Age ${p.age}</div></div></div>${statRow("Relationship",p.close)}`)+sec("Activities");
 for(const k of schoolActions(p)){const[t,s,ic]=SCHOOL_ACTS[k],him=hisher(p);
  h+=li({a:"interact",x:k,icon:ic,title:t,sub:s.replace("{h}",him),tint:k==="insult"||k==="disrespect"?"y":""})}
 return{title:p.first,html:h}}
Object.assign(SCREENS,{classmates:classmatesScreen,faculty:facultyScreen,job:jobScreen,coworkers:coworkersScreen,hours:hoursScreen,hr:hrScreen,vehicle:vehicleScreen,giftcar:giftcarScreen});
function tenantPersonScreen(p){
 let h=card(null,`<div style="display:flex;gap:14px;align-items:center">${portrait(p,60)}<div><div class="big">${esc(nameOf(p))}</div><div class="muted">Tenant · Age ${p.age}</div></div></div>${statRow("Relationship",p.close)}${statRow("Satisfaction",p.sat)}`)+sec("Activities");
 for(const k of tenantActions(p)){const[t,s,ic]=TEN_ACTS[k],him=hisher(p);
  if(k==="evict"){h+=confirmBox("evict",`Evict ${p.first}?`,"Evict")||li({a:"ask",x:"evict",icon:ic,title:t,sub:s.replace("{h}",him),tint:"y"});continue}
  h+=li({a:"interact",x:k,icon:ic,title:t,sub:s.replace("{h}",him)})}
 return{title:"Tenant",html:h}}
{const _ps=SCREENS.person;SCREENS.person=id=>{const p=person(id);return isTenant(p)?tenantPersonScreen(p):isSchoolPerson(p)?schoolPersonScreen(p):isTeam(p)?teamPersonScreen(p):_ps(id)}}
Object.assign(H,{
 propinspect:x=>out(inspectProp(x)),useamen:x=>{const[r,id]=split(x);out(useAmen(r,id))},
 giftprop:x=>{const[r,id]=split(x);const res=giftProp(r,id);out(res);if(res.ok&&ui.stack.length)ui.stack=ui.stack.filter(e=>!/^(property|propinfo|amenities|giftprop)$/.test(e.id));renderMain()},
 pmauto:()=>{const focused=document.activeElement?.matches('[data-a="pmauto"]');out(pmToggleAuto());if(focused)document.querySelector('[data-a="pmauto"]')?.focus({preventScroll:true})},pmask:x=>{const[k,i]=split(x);out(pmAsk(k,i))},proplive:x=>out(propAsk("live",x)),proprent:x=>{if(x!=="home"){const st=listingStop(x);if(st)return out(R(st,false));ui.ls=listingState(x);renderMain();return}out(propAsk("rent",x))},propLease:x=>out(leaseInfo(x)),propmaint:x=>out(propAsk("maint",x)),
 lsclose:()=>{ui.ls=null;renderMain()},lspost:()=>{const L=ui.ls;const r=postListing(L);if(!r.ok||S.rent||(r.modal&&r.modal.tone==="yes"))ui.ls=null;out(r)},rentpick:x=>out(rentChoose(x)),
 proppayoff:x=>out(propAsk("payoff",x)),rentreport:()=>out(rentReporting()),propparty:x=>out(propAsk("party",x)),proprenov:x=>out(propAsk("renov",x)),propsell:x=>out(propAsk("sell",x)),
 propact:x=>{const e=$("rpay");ui.repayN=e?+sliderVal(e):0;const res=propAct(x);ui.buy=null;out(res);if(res.ok&&x.startsWith("sell"))ui.stack=ui.stack.filter(e=>!/^(property|propinfo|amenities|giftprop)$/.test(e.id));renderMain()},
 propupg:x=>{const q=upgradeQuote(x);if(!q){return}if(!q.left)return out(R("You're out of room for amenities.",false));ui.upg={ref:x};renderMain()},
 upgclose:()=>{ui.upg=null;renderMain()},
 upgdo:()=>{const ref=ui.upg.ref,id=$("upgsel").value;const res=buildAmen(ref,id);if(res.ok)ui.upg=null;out(res)}});
Object.assign(H,{
 hours:x=>out(setHours(x)),hr:x=>out(reportHR(x)),drive:()=>out(driveCar()),maint:()=>out(maintainCar()),payoffcar:()=>out(carPayAsk()),
 giftcar:x=>{out(giftCar(x));if(!C().car&&top()&&top().id==="giftcar")ui.stack.pop();renderMain()},
 retire:()=>{out(retire());if(!C().job&&top()&&top().id==="job")ui.stack.pop();renderMain()}});
{const _y=H.yes;H.yes=x=>{
  if(x==="quit"){out(quit());if(!C().job&&top()&&["job","coworkers","hours","hr"].includes(top().id))ui.stack=ui.stack.filter(t=>!["job","coworkers","hours","hr"].includes(t.id));renderMain();return}
  const gone=()=>{if(!C().car)ui.stack=ui.stack.filter(t=>!["vehicle","giftcar"].includes(t.id));renderMain()};
  if(x==="sellcar"){out(moneyAct(sellCar));gone();return}if(x==="abandon"){out(abandonCar());gone();return}if(x==="scrap"){out(scrapCar());gone();return}
  return _y(x)}}

// School life screens: pick an activity or a clique, each opens a confirm prompt first.
function schoolClubsScreen(){const e=C().ed,mine=e.clubs||[];return{title:"Activities",html:card(null,`<div class="muted">You can be in up to 2 at a time. Teams hold tryouts once a year.</div>`)+[...SCHOOLX.clubs].sort((a,b)=>a[1].localeCompare(b[1])).map(x=>li({a:"schoolask",x:"club|"+x[0],icon:x[3],art:CLUB_ART[x[0]],title:x[1],sub:[mine.includes(x[0])?"Joined":x[2]==="t"?"Try out":"Join",clubSkillText(x[0])||clubBenefit(x[0])[2]].join(" · "),tint:mine.includes(x[0])?"g":undefined})).join("")}}
function cliquesScreen(){const e=C().ed;return{title:"Cliques",html:card(null,`<div class="muted">You can hang with one group at a time. Your stats and looks change your chances.</div>`)+SCHOOLX.cliques.map(x=>li({a:"schoolask",x:"clique|"+x[0],icon:x[3],art:CLIQUE_ART[x[0]],title:x[1],sub:e.clique===x[0]?"Your group":x[2]})).join("")}}
Object.assign(SCREENS,{schoolclubs:schoolClubsScreen,cliques:cliquesScreen});
Object.assign(H,{schoolask:x=>out(schoolAsk(x)),schoolact:x=>{ui.buy=null;if(x==="cancel"){renderMain();return}out(schoolAct(x))}});

function actorContactsScreen(){const list=alive().filter(p=>p.actorContact);return{title:"Industry Relationships",html:list.length?list.map(p=>li({a:"go",x:"castperson|"+p.id,title:nameOf(p),sub:p.actorRelation||p.occ,bar:p.close,icon:"people",nav:true})).join(""):card(null,"Meet cast and crew through a production.")}}

function actorLegacyScreen(){const a=C().actor||{credits:[]},sp=speakingCredits(a),c=C(),honors=a.legacy||[],teach=c.age>=40&&sp>=10&&a.skill>=70&&!yrCount("legacyTeach"),tour=c.age>=60&&sp>=20&&!a.farewell;return{title:"Legacy",html:card("Career",actorCareerFacts().map(([k,v])=>il(k,v)).join(""))+sec("Honors")+card(null,honors.length?honors.map(h=>il(h.t,h.done?"Received · age "+h.age:"Declined")).join(""):il("Lifetime Achievement","Age 60 · 25 speaking credits · standing 80"))+sec("Activities")+li({a:"casting",x:"legacyTeach",icon:"book",title:"Teach Acting",sub:teach?"Host a paid masterclass":yrCount("legacyTeach")?"Completed this year":"Age 40 · 10 speaking credits · skill 70",off:!teach})+li({a:"casting",x:"legacyFarewell",icon:"star",title:"Farewell Tour",sub:a.farewell?"Completed":tour?"Celebrate your career":"Age 60 · 20 speaking credits",off:!tour})}}

// ----- Main menu: lives and settings -----
const MENU_PAGES=["menu","lives","past","pastlife","settings","achievements","achgroup"],inMenu=()=>!!top()&&MENU_PAGES.includes(ui.stack[0].id);
const lifeRow=(a,x,L,sub)=>`<button class="li" data-a="${a}" data-x="${esc(x)}">${portrait(L,42)}<span class="tx"><b>${flagOf(L.country)} ${esc(L.first+" "+L.last)}</b><span>${esc(sub)}</span></span><span class="end">›</span></button>`;
function menuScreen(){const n=LIVES.length,d=pastLives().length;
 return{title:"Main Menu",html:sec("My lives")
  +li({a:"newlife",art:MENU_ART["menu:new"],title:"New Life",sub:C().alive?"The life you're playing is saved":"Start over as someone new",nav:true})
  +li({a:"go",x:"lives",title:"Saved Lives",t2:n?`(${n})`:"",sub:"Pick up a life where you left it",nav:true})
  +li({a:"go",x:"past",art:MENU_ART["menu:past"],title:"Past Lives",t2:d?`(${d})`:"",sub:"Look back at the lives you finished",nav:true})
  +sec("Game")+li({a:"go",x:"achievements",art:"award_trophy",title:"Achievements",t2:`(${achWon().length} of ${ach().length})`,sub:"Everything you've earned, in every life",nav:true})
  +li({a:"go",x:"settings",title:"Settings",sub:"Text size, animations and buttons",nav:true})}}
function livesScreen(){return{title:"Saved Lives",html:LIVES.length?LIVES.map(L=>lifeRow("lifeopen",L.id,L,`Age ${L.age} · ${L.occ} · ${locOf(L,money(L.money))}`)).join("")
  :card(null,`<div class="muted">No saved lives yet. When you start a new life, the one you're playing is kept here.</div>`)}}
function pastScreen(){const P=pastLives();return{title:"Past Lives",html:P.length?P.map(L=>lifeRow("go","pastlife|"+L.id,L,`Lived to ${L.age} · ${L.occ} · ${locOf(L,money(L.net))}`)).join("")
  :card(null,`<div class="muted">Nobody here yet. Lives you finish are remembered on this page.</div>`)}}
function pastLifeScreen(id){const L=pastLives().find(x=>x.id===id);if(!L)return{title:"Past Life",html:""};
 return{title:"Past Life",html:card(null,`<div style="display:flex;gap:14px;align-items:center">${portrait(L,64)}<div><div class="big">${esc(L.first+" "+L.last)}</div><div class="muted">Lived to ${L.age}</div>${L.gen>1?`<div class="muted">${genOrd(L.gen)} generation</div>`:""}</div></div>`)
  +card("Life",il("Born in",`${L.born}, ${L.country}`)+(L.cause?il("Died of",L.cause):"")+il("Career",L.occ)+il("Net worth",locOf(L,money(L.net))))
  +card("Their life",`<p class="gsum">${esc(locOf(L,L.sum))}</p>`)+(L.acc.length?card("Accomplishments",L.acc.map(x=>`<div class="gacc">★ ${esc(locOf(L,x))}</div>`).join("")):"")}}
const SETTINGS=[["big","Bigger Text","Makes your life story easier to read"],["anim","Animations","Pages, popups and bars move"],["undo","Undo Button","Show the red minus next to Age"],["buzz","Vibration","Buzz when you get hurt"]];
function settingsScreen(){return{title:"Settings",html:SETTINGS.filter(([k])=>k!=="buzz"||navigator.vibrate).map(([k,title,sub])=>li({a:"set_"+k,title,sub,checked:SET[k]})).join("")}}
Object.assign(SCREENS,{menu:menuScreen,lives:livesScreen,past:pastScreen,pastlife:pastLifeScreen,settings:settingsScreen});
for(const[k]of SETTINGS)H["set_"+k]=()=>{SET[k]=!SET[k];writeKey(SET_KEY,SET);applySettings();renderMain()};
Object.assign(H,{mainmenu:()=>{ui.stack=[];push("menu")},
 lifeopen:id=>{const L=LIVES.find(x=>x.id===id);if(!L)return;
  ui.buy={a:"lifeact",cat:"My Lives",icon:"id",title:L.first+" "+L.last,desc:C().alive?"Pick up where you left off? The life you're playing now is saved.":"Pick up where you left off?",rows:[["Age",L.age],["Occupation",L.occ],["Cash",locOf(L,money(L.money))]],buttons:[["Play this life","play|"+id],["Delete this life","ask|"+id]]};renderMain()},
 lifeact:x=>{const[k,id]=split(x),L=LIVES.find(x=>x.id===id);ui.buy=null;if(!L)return renderMain();
  if(k==="ask")ui.buy={a:"lifeact",cat:"My Lives",icon:"x",title:"Delete this life?",desc:`${L.first} ${L.last}, age ${L.age}, will be gone for good.`,buttons:[["Delete for good","del|"+id]]};
  else if(k==="del"){LIVES=LIVES.filter(x=>x!==L);yearsDrop(id);writeKey(LIVES_KEY,LIVES)}
  else{const e=playLife(id);if(e)return noRoom(e)}
  renderMain()}});

// ----- Achievements: the collection and the card that slides in when one is earned. The rules are in extras.js (ACH). -----
const ACH_KEY="truelife.achievements.v1",ACH_SHOW=3800;
ACHV={got:{},n:{},...readKey(ACH_KEY,{})};
const achWon=()=>ach().filter(a=>ACHV.got[a.id]),achNow=()=>achFacts(PAST),achNum=(a,v)=>a.m?moneyShort(v):grp(Math.floor(v));
/** One achievement: a trophy with who earned it, or a grey picture with how to get it and how far along you are. */
function achRow(a,f){const g=ACHV.got[a.id],hide=a.secret&&!g,goal=achGoal(a),v=g||hide||!goal?0:Math.max(0,Math.min(goal,a.test(f)||0));
 return`<div class="li ach${g?" won":""}" data-id="${a.id}" style="--medal:${ACH_TIER[a.tier][1]}"><span class="ic art">${artImg(hide?"eye":a.art)}</span><span class="tx"><b>${hide?"Secret":esc(a.name)}</b><span>${hide?"You'll know it when it happens.":esc(a.how)}</span>${g?`<span class="who">${esc(g.w)}, age ${g.a}</span>`:""}${v?`<span class="mb"><i style="width:${achPart(a,f)*100}%;background:var(--medal)"></i></span><span class="who">${achNum(a,v)} of ${achNum(a,goal)}</span>`:""}</span><span class="medal">${ACH_TIER[a.tier][0]}</span></div>`}
function achievementsScreen(){const L=ach(),W=achWon(),f=achNow(),got=Object.keys(ACHV.got),last=got.slice(-3).reverse().map(id=>L.find(a=>a.id===id)).filter(Boolean);
 const near=L.filter(a=>!ACHV.got[a.id]&&!a.secret&&a.id!=="all"&&a.goal).map(a=>[a,achPart(a,f)]).filter(x=>x[1]>=.5).sort((x,y)=>y[1]-x[1]).slice(0,3);
 return{title:"Achievements",html:card(null,`<div class="achtop"><b>${W.length}</b><span>of ${L.length} earned</span></div><div class="bar"><i style="width:${W.length/L.length*100}%;background:var(--yellow)"></i></div><div class="achmed">${Object.entries(ACH_TIER).map(([k,[n,col]])=>`<span style="--medal:${col}"><i></i>${n} ${W.filter(a=>a.tier===k).length}/${L.filter(a=>a.tier===k).length}</span>`).join("")}</div>`)
  +(near.length?sec("Almost there")+near.map(([a])=>achRow(a,f)).join(""):"")+(last.length?sec("Latest")+last.map(a=>achRow(a,f)).join(""):"")
  +sec("Collection")+ACH_CATS.map(([k,t,art])=>{const A=L.filter(a=>a.cat===k),n=A.filter(a=>ACHV.got[a.id]).length;return`<button class="li" data-a="go" data-x="achgroup|${k}"><span class="ic art">${artImg(art)}</span><span class="tx"><b>${t} <span class="t2">(${n} of ${A.length})</span></b><span class="mb"><i style="width:${n/A.length*100}%;background:var(--yellow)"></i></span></span><span class="end">›</span></button>`}).join("")}}
function achGroupScreen(k=ACH_CATS[0][0]){const f=achNow(),t=ACH_CATS.find(x=>x[0]===k),A=ach().filter(a=>a.cat===k),R_="bsg";
 return{title:t[1],html:A.sort((x,y)=>!!ACHV.got[y.id]-!!ACHV.got[x.id]||R_.indexOf(x.tier)-R_.indexOf(y.tier)).map(a=>achRow(a,f)).join("")}}
Object.assign(SCREENS,{achievements:achievementsScreen,achgroup:achGroupScreen});
/** For the gravestone: what this life added to the collection. */
function achGrave(){const L=ach().filter(a=>ACHV.got[a.id]?.l===S.lid);return L.length?card("Achievements earned",L.map(a=>`<div class="gach">${artImg(a.art)}<span>${esc(a.name)}</span></div>`).join("")):""}
// After every redraw: award what was earned, save it, and show the cards one at a time once no prompt is in the way.
let achSaved=JSON.stringify(ACHV),achQ=[],achGiven=[],achT=0;
function achTick(){if(ui.setup||ui.blank||!S?.c)return;lifeId();const won=achGiven.splice(0).concat(achCheck(PAST));
 if(won.length>2)achQ.push({art:"award_trophy",col:ACH_TIER.g[1],top:"Achievements earned",name:won.length+" at once!",sub:won.slice(0,2).map(a=>a.name).join(", ")+" and more"});
 else for(const a of won)achQ.push({art:a.art,col:ACH_TIER[a.tier][1],top:"Achievement earned",name:a.name,sub:a.how});
 const d=JSON.stringify(ACHV);if(d!==achSaved){achSaved=d;writeKey(ACH_KEY,ACHV)}if(won.length)save();achShow()}
function achShow(){const e=$("achpop");if(achT||!achQ.length||!$("modal").hidden)return;const q=achQ.shift(),calm=calmMotion();
 e.style.setProperty("--medal",q.col);e.classList.toggle("low",$("page").hidden&&$("cover").hidden);e.innerHTML=`${artImg(q.art)}<span><small>${q.top}</small><b>${esc(q.name)}</b><i>${esc(locText(q.sub))}</i></span>`;e.hidden=false;
 if(!calm)e.animate([{transform:"translateY(-130%)",opacity:0},{transform:"none",opacity:1}],{duration:MOTION.open,easing:EASE.spring});
 achT=setTimeout(()=>{const done=()=>{e.hidden=true;achT=0;achShow()};if(calmMotion())return done();e.animate([{transform:"none",opacity:1},{transform:"translateY(-130%)",opacity:0}],{duration:MOTION.close,easing:EASE.in}).finished.then(done,done)},ACH_SHOW)}
H.achopen=()=>{if(dev.open){dev.open=false;renderDev()}clearTimeout(achT);achT=0;$("achpop").hidden=true;achQ=[];if(!$("modal").hidden)return;if(top()?.id!=="achievements")push("achievements")};

function luxScreen(){const l=luxState(),row=(x,title,sub,icon="star",go=false)=>li({a:go?"go":"lux",x,title,sub,icon,nav:true});return{title:"Luxury Lifestyle",html:card(null,il("Personal cash",money(C().money))+il("Luxury portfolio",money(luxWorth())))+sec("Activities")+row("luxgiving","Philanthropy",moneyShort(l.donated)+" donated","gift",true)+row("luxwellness","Luxury spa","Rest, gossip and treatments","heart",true)+row("luxsocieties","Secret societies",l.soc?LUX_SOC[l.soc.k][0]:"Oaths, dues and favors","mask",true)+row("luxclubs","Clubs & VIP events",l.clubs?.length+" memberships","people",true)+sec("Shopping")+row("luxcurios","Curiosity shop","Heirlooms and oddities","bag",true)+row("luxjewels","Fine jewelers",(l.jewels?.length||0)+" pieces owned","ring",true)+row("luxestates","Private estates & islands",l.estates.length+" owned","home",true)+row("luxlots","Auction house",l.lots.length+" owned","bag",true)+row("luxair","Aircraft brokerage","Jets and classics","plane",true)+row("luxboats","Yacht dealership","Yachts, ships and submarines","vehicle",true)+row("luxcars","Car dealership","Coachbuilt and rare","car",true)+(l.orders?.length?row("orders","Your commissions",l.orders.length+" on order","car"):"")}}
function luxSection(kind,arg){const l=luxState(),row=(x,title,sub,icon="star",go=false)=>li({a:go?"go":"lux",x,title,sub,icon,nav:true}),list=(arr,op,icon)=>arr.map(([n,p],i)=>row(op+"|"+i,n,money(p),icon)).join("");
 if(kind==="estate"){const i=+arg,e=l.estates[i];if(!e)return{title:"Estate",html:card(null,"Estate no longer owned.")};return{title:e.name,html:card(null,il("Estimated value",money(e.value))+il("Annual upkeep",money(luxUp(e)))+il("Estate staff",e.staff?"Employed":"None"))+row("rename|"+i,"Rename estate","Personalize your property","home")+row("estatevisit|"+i,"Visit estate","Enjoy your retreat","home")+row("staff|"+i,e.staff?"Dismiss estate team":"Hire estate team","Manage upkeep","people")+sec("Amenities")+LUX_FEATURES.map(([n,p],j)=>e.features.includes(j)?li({a:"noop",title:n,sub:"Built",icon:"home",off:true}):row("feature|"+i+"|"+j,n,money(p),"home")).join("")+sec("Ownership")+row("estatesell|"+i,"Sell estate","Estimated proceeds "+moneyShort(e.value*.88),"wallet")}}
 if(kind==="estates")return{title:"Private Estates",html:(l.estates.length?sec("Your estates")+l.estates.map((e,i)=>row("luxestate|"+i,e.name,moneyShort(e.value)+" · "+e.features.length+" amenities","home",true)).join(""):"")+sec("Available properties")+list(LUX_ESTATES,"estate","home")};
 if(kind==="broker"){const T={plane:"Aircraft Brokerage",boat:"Yacht Dealership",car:"Car Dealership"};return{title:T[arg],html:(l.orders?.length?row("orders","Your commissions",l.orders.length+" on order","car"):"")+sec("Listings")+LUX_VEHICLES.map(([n,p,k],i)=>[n,p,k,i]).filter(x=>x[2]===arg).sort((a,b)=>b[1]-a[1]).map(([n,p,k,i])=>row("broker|"+i,n,money(p),k==="plane"?"plane":k==="car"?"car":"vehicle")).join("")}};
 if(kind==="lots")return{title:"Fine Collections",html:(l.lots.length?sec("Your collection")+l.lots.map((o,i)=>row("lotsell|"+i,o.name,moneyShort(o.value)+" · Sell","bag")).join(""):"")+sec("Auction catalog")+list(LUX_LOTS,"lot","bag")};
 if(kind==="wellness")return{title:"Luxury Spa",html:list(LUX_WELLNESS,"wellness","heart")};
 if(kind==="clubs")return{title:"Clubs & VIP Events",html:sec("Memberships")+LUX_CLUBS.map(([n,p,d],i)=>row((l.clubs.includes(i)?"clubleave":"club")+"|"+i,n,l.clubs.includes(i)?"Member · "+money(d)+"/yr · Leave":money(p)+" entry · "+money(d)+"/yr","people")).join("")+sec("VIP events")+list(LUX_NIGHTS,"event","star")};
 return{title:"Philanthropy",html:card(null,il("Lifetime donations",money(l.donated))+il("Annual foundation pledge",money(l.pledge)))+row("donate","Make a donation","One-time charitable giving","gift")+row("pledge","Foundation giving","Set or pause annual donations","gift")}}
Object.assign(SCREENS,{luxjewels:luxJewelScreen,luxcurios:luxCurioScreen,luxsocieties:luxSocScreen,luxury:luxScreen,luxestates:()=>luxSection("estates"),luxestate:a=>luxSection("estate",a),luxair:()=>luxSection("broker","plane"),luxboats:()=>luxSection("broker","boat"),luxcars:()=>luxSection("broker","car"),luxlots:()=>luxSection("lots"),luxwellness:()=>luxSection("wellness"),luxclubs:()=>luxSection("clubs"),luxgiving:()=>luxSection("giving")});
