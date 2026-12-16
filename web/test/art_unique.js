// No two menus may share an icon. Prints duplicates (exit 1 if any).
const fs=require("fs");const W=__dirname+"/..";
const src=["art.js","art_fn.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
const vm=require("vm");const ctx={};vm.createContext(ctx);vm.runInContext(src+";this.R={ART:Object.keys(ART),MENU_ART,STORE_ART}",ctx);
const {ART,MENU_ART,STORE_ART}=ctx.R;const by={};
for(const[k,v]of Object.entries({...MENU_ART,...Object.fromEntries(Object.entries(STORE_ART).map(([k,v])=>["store:"+k,v]))}))(by[v]=by[v]||[]).push(k);
let bad=0;for(const[v,ks]of Object.entries(by)){if(!ART.includes(v)){console.log("MISSING FILE",v,ks);bad++}if(ks.length>1){console.log("SHARED",v,ks);bad++}}
// menus that are the same screen reached two ways may share; list them for review
console.log("menus with art:",Object.keys(MENU_ART).length+Object.keys(STORE_ART).length,"distinct icons:",Object.keys(by).length,"problems:",bad);process.exit(bad?1:0);
