const {chromium}=require("playwright");const fs=require("fs");
(async()=>{let h=fs.readFileSync(__dirname+"/../dist/index.html","utf8");const i=h.lastIndexOf("}");
h=h.slice(0,i)+";window.__T={C,S:()=>S,ui,renderMain,ageUp,choose,TEN_EVENTS,resolveTenant,rollTenantEvent,marketRent,postListing,listingState,ensureTenant};}"+h.slice(i+1);const P="/tmp/claude-0/s/982147823756/scratchpad/";fs.writeFileSync(P+"te.html",h);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:900}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("file://"+P+"te.html");await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.waitForTimeout(250);await pg.click('[data-a="born"]');await pg.waitForTimeout(150);
const r=await pg.evaluate(()=>{const c=__T.C(),S=__T.S(),o={};c.age=35;c.money=5e6;S.pending=null;
 c.props=[{type:"ranch",name:"Ranch",addr:"7 Old Rd",beds:3,baths:2,value:300000,mortgage:0,pay:0,cond:60,rented:false}];
 let fired=0;for(let k=0;k<400;k++){S.pending=null;__T.rollTenantEvent();if(S.pending&&S.pending.kind==="tenant")fired++}o.vacantFired=fired;
 // own property, vacant: no events across ageUps
 let ev=0;for(let y=0;y<25&&c.alive;y++){S.pending=null;c.st.energy=100;c.money=Math.max(c.money,1e6);__T.ageUp();if(S.pending&&S.pending.kind==="tenant")ev++}o.vacantAgeUps=ev;
 // rented
 c.alive=true;c.props=[{type:"ranch",name:"Ranch",addr:"7 Old Rd",beds:3,baths:2,value:300000,mortgage:0,pay:0,cond:60}];__T.ensureTenant(c.props[0]);
 let n=0,kinds=new Set();for(let k=0;k<400;k++){S.pending=null;if(!c.props[0]){c.props=[{type:"ranch",name:"Ranch",addr:"7 Old Rd",beds:3,baths:2,value:300000,mortgage:0,pay:0,cond:60}];__T.ensureTenant(c.props[0])}if(!c.props[0].tn){c.props[0].rented=undefined;__T.ensureTenant(c.props[0])}__T.rollTenantEvent();if(S.pending&&S.pending.kind==="tenant"){n++;kinds.add(S.pending.eid);__T.choose(k%3<S.pending.choices.length?k%3:0)}}
 o.rentedFired=n;o.distinct=kinds.size;o.total=__T.TEN_EVENTS.length;
 // every event/choice resolves without error
 let bad=0;for(let e=0;e<__T.TEN_EVENTS.length;e++)for(let ch=0;ch<__T.TEN_EVENTS[e].c.length;ch++){try{if(!c.props[0])c.props=[{type:"ranch",name:"Ranch",addr:"7 Old Rd",beds:3,baths:2,value:300000,mortgage:0,pay:0,cond:60}];if(!c.props[0].tn){c.props[0].rented=undefined;__T.ensureTenant(c.props[0])}__T.resolveTenant({ref:"0",eid:e},ch)}catch(x){bad++}}o.bad=bad;return o});
console.log(r,errs);await b.close()})();
