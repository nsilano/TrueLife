// One picture per feature: no icon may sit on two different features. Prints problems (exit 1 if any).
// The same feature may be listed twice (a key and its title, a club id and its name), so those pairs are declared here.
const fs=require("fs"),vm=require("vm"),W=__dirname+"/..";
const src=["art.js","art_fn.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n"),ctx={};
const maps="MENU_ART ROW_ART JOB_ART GIG_ART CRIME_ART LIC_ART CLUB_ART CLIQUE_ART AMEN_ART TEAM_ART FRANCHISE_ART BIKE_ART ACTION_KEY_ART ACTION_ART".split(" ");
vm.createContext(ctx);vm.runInContext(src+";this.R={ART:Object.keys(ART),menuArt,"+maps.join(",")+"}",ctx);
const R=ctx.R,by={};let bad=0;const say=(...x)=>{console.log(...x);bad++};
for(const m of maps)for(const[k,v]of Object.entries(R[m]))if(v){if(!R.ART.includes(v))say("MISSING FILE",v,m,k);((by[v]||(by[v]={}))[m]||(by[v][m]=[])).push(k)}
// titles that are the same button under another spelling, or the same action in another place
const ALIAS=[["Private Time","Make Love"],["Apologise","Apologize"],["Befriend","Add Friend"],["Conversation","Talk","Have a Conversation"],["Gift","Give a Gift"],["Wedding","Get Married"],["Break Up","Divorce"],["Nurse","School Nurse"],
 ["Tidy Room","Tidy Up","Tidy Your Room"],["Mow Lawn","Mow the Lawn"],["Family Trip","Family Vacation","Ask for a Family Trip"],["Minimum Credit Score","Credit Score"],["Go Full Time","Go Full-Time","Full-Time Creator"],["Merch","Merchandise","Merch Line"],
 ["Verify","Get Verified","Request Verification"],["Maintain","Maintenance","Maintain Car"],["Sell","Sell Property"],["Rent Out","Rent","Rent out"],["Public Middle School","Private Middle School","Public Primary School","Private Primary School"]];
const same=L=>new Set(L.map(x=>x.toLowerCase().replace(/-/g," "))).size===1||ALIAS.some(a=>L.every(x=>a.includes(x)));
const TWIN={CLUB_ART:1,CLIQUE_ART:1,AMEN_ART:1,TEAM_ART:1,FRANCHISE_ART:1,BIKE_ART:1,GIG_ART:1,ACTION_KEY_ART:1};// each repeats its ACTION_ART title
const PAIR=new Set(["a:adopt|Adoption","g:movies|Movie Theater","s:licenses|Licenses","s:emigrate|Emigrate","Co-Workers|Co-Workers","Prank|Play a Prank","Ask for Money|Ask for money","Skip School|Skip Class","mil:army|army","mil:navy|navy","mil:air_force|air_force","mil:coast_guard|coast_guard","mil:officer|officer","sp_actor|Child Actor"]);
for(const[v,o]of Object.entries(by)){const ms=Object.keys(o);
 for(const m of ms)if(o[m].length>1&&!same(o[m]))say("SHARED",v,m,o[m]);
 const main=ms.filter(m=>!(TWIN[m]&&o.ACTION_ART));
 if(main.length>1&&!(main.length===2&&PAIR.has(o[main[0]][0]+"|"+o[main[1]][0])))say("SHARED",v,JSON.stringify(o))}
// a picture given directly in a row must not belong to another feature in the maps
const LIT={clapperboard:1,tv_season:1,actor_team:1,acting_mask:1};for(const k of Object.keys(LIT))if(by[k]&&k!=="actor_team")say("SHARED",k,JSON.stringify(by[k]));
// a row with no picture stays blank
if(R.menuArt({title:"Brand New Feature"})!==null||R.menuArt({art:null,title:"Sell"})!==null)say("a row without a picture must be blank");
console.log("icons in use:",Object.keys(by).length,"problems:",bad);process.exit(bad?1:0);
