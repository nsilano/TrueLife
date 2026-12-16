// ---------- Art icons (sprite sheet PNGs, embedded by tools/make_art.py) ----------
const hsh=s=>[...String(s)].reduce((a,ch)=>(a*31+ch.charCodeAt(0))>>>0,7);
const pickBy=(s,L)=>L[hsh(s)%L.length];
const artImg=k=>ART[k]?`<img src="${ART[k]}" alt="" draggable="false">`:"";
function carArt(k){if(!k)return"car_blue";const b=String(k.body||"").toLowerCase(),n=k.name||k.id||"";
 if(k.tier==="sport"||b==="hypercar")return pickBy(n,["sport_red","sport_yellow","sport_red2"]);
 if(k.id==="sports")return"sport_red";if(k.id==="luxury")return"car_black";if(k.id==="suv")return"suv_white";if(k.id==="beater")return"car_blue2";
 if(k.tier==="high")return b==="suv"?"suv_white":pickBy(n,["car_black","car_black2"]);
 if(b==="pickup truck")return pickBy(n,["pickup_red","pickup_white"]);if(b==="minivan")return"minivan";if(b==="wagon")return"wagon";if(b==="suv")return"suv_white";
 if(b==="hatchback")return"car_blue2";if(b==="coupe")return"car_red";return pickBy(n,["car_blue","car_red","car_blue2"])}
function homeArt(t){return({fixer:"house_fixer",condo:"condo",townhouse:"apartment",penthouse_o:"tower",ranch:"house_garage",colonial:"house_red",craftsman:"house",bungalow:"home_small",farmhouse:"cabin",starterh:"house",
 modernh:"mansion_cream",villa:"mansion",lakeh:"mansion_cream",chateau:"mansion",ocean:"mansion_cream",castle:"castle",apartment:"apartment",studio:"apartment",penthouse:"tower",starter:"house",family:"house_garage",mansion:"mansion",parents:"home_small",homeless:"cabin"})[t]||"house"}
function rideArt(kind,name,cls){const n=String(name||"");
 if(kind==="heli")return"helicopter";if(kind==="plane")return cls==="Blimp"?"blimp":cls==="Jet"?"plane_jet":"plane_prop";
 if(/jet ski/i.test(n))return pickBy(n,["jetski","jetski2"]);if(/sail/i.test(n))return"sailboat";if(/dinghy/i.test(n))return"sailboat2";if(/yacht|cruiser/i.test(n))return"yacht";return"speedboat"}
function itemArt(kind,name){const n=String(name||"");
 if(kind==="jewel"||kind==="fake"){return/ring/i.test(n)?pickBy(n,["ring","ring2"]):/watch/i.test(n)?pickBy(n,["watch_gold","watch_black"]):/tiara|crown/i.test(n)?"crown":/chain/i.test(n)?"chain":"necklace"}
 if(kind==="instr"){return/electric guitar/i.test(n)?"guitar_electric":/guitar|ukulele/i.test(n)?pickBy(n,["guitar_acoustic","guitar3"]):/piano|keyboard/i.test(n)?pickBy(n,["piano","piano2"]):null}
 return null}
function listArt(X,L){if(X.kind==="car")return carArt(L);if(X.kind==="home")return homeArt(L.type);if(["plane","heli","boat"].includes(X.kind))return rideArt(X.kind,L.name,L.cls);return itemArt(X.kind,L.name)}
const STORE_ART={car_lo1:"car_blue",car_lo2:"car_red",car_hi1:"car_black",car_hi2:"sport_red",jew_fine:"ring",jew_fake:"necklace",music:"guitar_acoustic",re_std:"house",re_lux:"mansion",air:"plane_prop",heli:"helicopter",boat:"sailboat"};
// default art for plain icon names, so menus that already say "home" or "paw" get the picture automatically
const ICON_ART={home:"house",paw:"paw",gift:"gift",star:"star",heart:"heart",coin:"coins",wallet:"cash",bag:"bag_pink",cap:"gradcap",school:"gradcap",columns:"university",briefcase:"briefcase",plane:"plane_jet",ring:"ring",suv:"suv_white",car:"car_blue",vehicle:"sailboat"};
