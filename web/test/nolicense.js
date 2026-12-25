// Pulled-over event: only fires for unlicensed people who own a car; each choice resolves, arrests start the court flow.
const {chromium}=require("playwright");const fs=require("fs"),os=require("os"),path=require("path");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,noLicenseEvent,choose,renderMain,carInfo,CARS};}"+h.slice(i+1);
const F=path.join(process.env.SHOT_DIR||os.tmpdir(),"nl.html");fs.writeFileSync(F,h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:375,height:667}});const errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+F);await pg.waitForTimeout(500);
const r=await pg.evaluate(()=>{const T=window.__T,c=T.C(),S=T.S(),o={};c.age=30;c.alive=true;c.prison=null;
 const tries=()=>{let n=0;for(let k=0;k<2000;k++){S.pending=null;if(T.noLicenseEvent())n++}S.pending=null;return n};
 c.car=null;c.cars=[];c.license=false;o.noCar=tries();
 c.car={id:Object.keys(T.CARS)[0],value:9000,cond:70,bought:30};
 try{o.carInfo=!!T.carInfo(c.car)}catch(e){o.carInfo=false}
 c.license=true;o.licensed=tries();
 c.license=false;o.unlicensed=tries();
 c.age=10;o.kid=tries();c.age=30;
 const kinds={};for(const ch of [0,1,2]){let hit=0;for(let k=0;k<400&&!hit;k++){S.pending=null;c.prison=null;if(T.noLicenseEvent())hit=1}
  o["prompt"+ch]=S.pending&&S.pending.kind;let any=0,arrest=0,txt="";for(let k=0;k<600;k++){c.hist={};c.prison=null;S.case=null;S.pending={kind:"nolicense",title:"x",cat:"d",choices:[{i:0},{i:1},{i:2}]};const n=c.record;T.choose(ch);if(S.pending&&S.pending.kind==="arrest")arrest++;else any++;S.pending=null}
  o["arrest"+ch]=arrest;o["quiet"+ch]=any}
 return o});
console.log(JSON.stringify(r));const ok=(n,x)=>console.log((x?"PASS ":"FAIL ")+n);
ok("never fires without a car",r.noCar===0);ok("never fires with a license",r.licensed===0);ok("fires for unlicensed car owners (~12%/yr)",r.unlicensed>160&&r.unlicensed<330);ok("never fires for a 10 year old",r.kid===0);
ok("prompt appears",r.prompt0==="nolicense");ok("admitting can end in arrest or a ticket",r.arrest0>50&&r.quiet0>50);ok("talking can work or fail",r.arrest1>50&&r.quiet1>30);ok("driving off mostly ends in arrest",r.arrest2>250);
console.log("errors",errs);await b.close()})();
