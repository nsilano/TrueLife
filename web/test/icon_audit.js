const fs=require("node:fs"),assert=require("node:assert/strict"),vm=require("node:vm"),path=require("node:path"),crypto=require("node:crypto");
const W=path.join(__dirname,".."),N=path.join(W,"../TrueLife/Resources/Icons"),D=path.join(W,"assets/icons"),ctx={};
const keys=require("./approved_icon_keys.json");
vm.createContext(ctx);vm.runInContext(["art.js","art_fn.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n")+";this.R={ART,ACTION_ART,ACTION_KEY_ART,CLUB_ART,CLIQUE_ART,AMEN_ART,GIG_ART,JOB_ART,TV_GENRE_ART,TEAM_ART,FRANCHISE_ART,BIKE_ART,MENU_ART,ROW_ART,STORE_ART,VARIANT_ART,SYM_ART,menuArt,tvGenreArt}",ctx);
const R=ctx.R,sw=fs.readFileSync(W+"/../TrueLife/Core/Art.swift","utf8"),all=fs.readdirSync(D).filter(f=>f.endsWith(".png")).sort();
assert.deepEqual(all,fs.readdirSync(N).filter(f=>f.endsWith(".png")).sort());
for(const f of all)assert(fs.readFileSync(D+"/"+f).equals(fs.readFileSync(N+"/"+f)),f);
assert.equal(keys.length,180);assert.equal(new Set(keys).size,180);
const hashes=new Set();
for(const k of keys){const a=fs.readFileSync(D+"/"+k+".png");assert.equal(a.readUInt32BE(16),256,k);assert.equal(a.readUInt32BE(20),256,k);assert.equal(a[25],6,k);hashes.add(crypto.createHash("sha256").update(a).digest("hex"))}
assert.equal(hashes.size,180);
for(const [js,swift] of Object.entries({ACTION_ART:"action",ACTION_KEY_ART:"actionKey",CLUB_ART:"club",CLIQUE_ART:"clique",AMEN_ART:"amenity",GIG_ART:"gig",JOB_ART:"job",TV_GENRE_ART:"tvGenre",TEAM_ART:"team",FRANCHISE_ART:"franchise",BIKE_ART:"bike",MENU_ART:"menu",ROW_ART:"row",STORE_ART:"store",VARIANT_ART:"variant",SYM_ART:"symbol"})){
 const body=sw.match(new RegExp("public static let "+swift+": \\[String: String\\] = \\[([\\s\\S]*?)\\]"))[1];
 const native=Object.fromEntries([...body.matchAll(/"([^"]+)":\s*"([^"]+)"/g)].map(x=>[x[1],x[2]]));
 assert.deepEqual(JSON.parse(JSON.stringify(R[js])),native,js+" native parity");
 for(const k of Object.values(R[js]))assert(R.ART[k]&&fs.existsSync(N+"/"+k+".png"),js+" "+k);
}
for(const group of ["CLIQUE_ART","AMEN_ART","TEAM_ART","FRANCHISE_ART"])assert.equal(new Set(Object.values(R[group])).size,Object.keys(R[group]).length,group);
const jobs=JSON.parse(fs.readFileSync(W+"/content/jobs.json")).jobs;
assert(Object.keys(R.JOB_ART).every(id=>jobs.some(j=>j.id===id)),"every mapped job exists");
assert.deepEqual(jobs.filter(j=>!R.ART[R.JOB_ART[j.id]]).map(j=>j.id),[],"every job has a picture");
assert.equal(R.menuArt({key:"s:fame",title:"Fame"}),"fame_star");assert.equal(R.menuArt({key:"s:love",title:"Love"}),"heart_pink");assert.equal(R.menuArt({key:"a:meditate",title:"Yoga & Meditation"}),"yoga");assert.equal(R.menuArt({key:"a:journal",title:"Write in a Journal"}),"journal");
assert.equal(R.menuArt({key:"a:gym",title:"Play Outside"}),"hobby_sports");assert.equal(R.menuArt({key:"a:gym",title:"Work Out"}),"dumbbell");
assert.notEqual(R.tvGenreArt("Comedy","A"),R.tvGenreArt("Comedy","B"));
assert.equal(R.tvGenreArt("Crime","Example"),"tv_crime");
for(const k of ["tv_comedy_alt","tv_drama_alt"])assert(R.ART[k],k);
console.log("PASS "+all.length+" byte-identical mirrored assets; 180 distinct approved PNGs; action/club/job/TV/employee maps and native parity");
