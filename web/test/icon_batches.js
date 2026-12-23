const fs=require("fs"),assert=require("assert/strict"),vm=require("vm"),path=require("path");
const W=path.join(__dirname,".."),root=path.join(W,"..");
const progress=fs.readFileSync(root+"/ICON_GENERATION_PROGRESS.md","utf8");
const keys=[...progress.matchAll(/^- `([a-z0-9_]+)`$/gm)].map(m=>m[1]);
assert.equal(keys.length,125);assert.equal(new Set(keys).size,125);
const ctx={};vm.createContext(ctx);vm.runInContext(["art.js","art_fn.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n")+";this.R={ART,MENU_ART,homeArt,carArt,rideArt,itemArt,legacyArt}",ctx);
const {ART,MENU_ART,homeArt,carArt,rideArt,itemArt,legacyArt}=ctx.R;
let embedded=0;const hashes=new Set();
for(const k of keys){const a=fs.readFileSync(W+"/assets/icons/"+k+".png"),b=fs.readFileSync(root+"/TrueLife/Resources/Icons/"+k+".png");assert(a.equals(b),k);assert.equal(a.readUInt32BE(16),256,k);assert.equal(a.readUInt32BE(20),256,k);assert.equal(a[25],6,k);hashes.add(require("crypto").createHash("sha256").update(a).digest("hex"));if(ART[k])embedded++}
assert.equal(hashes.size,125);assert(embedded>=67,"previously integrated icon count must not shrink");
assert.equal(homeArt("chateau"),"home_chateau");assert.equal(homeArt("ocean"),"home_oceanfront");
assert.equal(carArt({body:"Hypercar",tier:"sport"}),"car_hypercar");assert.equal(carArt({name:"Tesla Model S",tier:"high"}),"car_electric");
assert.equal(rideArt("boat","Superyacht","Yacht"),"boat_superyacht");assert.equal(rideArt("plane","Gulfstream G650ER","Jet"),"plane_long_range");
assert.equal(itemArt("instr","Ukulele"),"music_ukulele");assert.equal(legacyArt("hall"),"actor_hall_of_fame");assert.equal(MENU_ART["Work Harder"],"work_harder");
console.log("PASS 125 unique mirrored RGBA PNGs; at least 67 embedded icon mappings and representative selectors");
