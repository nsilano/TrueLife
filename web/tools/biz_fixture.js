// Writes Tests/Fixtures/business.txt: every business with its own way to play, run for a few years with fixed luck: its pages, prompts, buttons and yearly results.
// The Swift tests walk the same path and must get the same lines. Run after changing BIZ_PLAY or its functions: node web/tools/biz_fixture.js
const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../..");
const page=fs.readFileSync(root+"/web/dist/index.html","utf8"),code=page.slice(page.indexOf("const CONTENT ="),page.lastIndexOf("try{\n S=load();"));
const ids=/Object\.assign\(SCREENS,\{fleetcars[^}]*\}/.exec(code)[0].match(/biz\w+:biz\w+Screen/g).map(x=>x.split(":"));
const ways=code.indexOf("const WAY={}"),swap=(code.slice(0,ways)+code.slice(ways).replace(/Math\.random\(\)/g,"rnd()"))
 .replace(/^function rnd\(\)\{.*$/m,"let FLAT=.5,ROWS=[];function rnd(){return FLAT}")
 .replace(/^const esc=.*$/m,"const esc=s=>String(s);")
 .replace(/^const statRow=.*$/m,'const statRow=(l,v)=>"\\nstat "+l+"="+v+"\\n";')
 .replace(/^const il=.*$/m,'const il=(l,v)=>"\\nfact "+l+"="+v+"\\n";')
 .replace(/^const sec=.*$/m,'const sec=t=>"\\n# "+t+"\\n";')
 .replace(/^function li\(o\)\{/m,'function li(o){ROWS.push(o);return"\\nrow "+[o.title,o.t2||"",o.sub||"",o.bar??"",o.off?"off":"",o.end||""].join("|")+"\\n"}function liOld(o){')
 .replace(/^const card=\(title.*$/m,'const card=(t,x)=>(t?"\\n## "+t+"\\n":"")+x;');
const make=`
{const OUT=[],say=x=>OUT.push(x),PAGES={${ids.map(([a,b])=>a+":"+b).join(",")}};
const text=h=>{for(const x of String(h).replace(/<\\/(div|p|h4)>/g,"\\n").replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").split("\\n"))if(x.trim())say(x.trim())};
let n=0;const LUCK=[.5,.12,.88,.31,.67,.02,.97];const luck=()=>{FLAT=LUCK[n++%LUCK.length]};
const market=k=>{const c=C();S.bizM={age:c.age,who:c.first+c.last,at:c.biz?.at||c.country,sale:[],d:{},c:{},n:{}};for(const i of BIZ_IND){S.bizM.d[i.id]=40+k*15;S.bizM.c[i.id]=60-k*12;S.bizM.n[i.id]=0}};
const show=r=>{const a=r.ask;if(!a)return say((r.ok?"yes ":"no ")+(r.title||r.modal?.title||"")+"|"+r.m);
 say("ask "+a.title+"|"+a.desc);for(const [k,v] of a.rows||[])say("- "+k+"="+v);for(const [k,v] of a.meters||[])say("m "+k+"="+v);for(const f of a.form||[])say("f "+f.label+": "+(f.opts?f.opts.map(o=>(String(o[0])===String(f.val??f.opts[0][0])?"*":"")+o[1]).join(" / "):f.val));if(a.warn)say("! "+a.warn);say("b "+a.buttons.map(x=>x[0]).join(" / "))};
const run=(id,kind,at,years)=>{
 newLife("Ana","Reed","female",{country:"United States"});const c=C();c.people=[];c.age=40;c.money=1e8;c.st={...c.st,smarts:70,charm:60,mood:60,health:70,energy:100};c.karma=50;c.stress=20;c.fit=50;c.job=null;S.pending=null;S.pq=[];c.actor=null;c.dir=null;c.biz=null;
 say("=== "+id+" "+kind+" "+at);market(1);n=0;FLAT=.5;const P=BIZ_PLAY[id];bizCreate(id,"Test Co",P.fixed?1:3,40000000,1000,null,at,kind);const b=c.biz;
 b.perf=55;b.staff=[0,1,2,3,4,5,6,7].map(k=>({id:"w"+k,name:"Kim Lee",role:bizInd(id).roles[k%3],morale:50+k,skill:40+k*5}));b.crew=0;b.rev=6000000;b.brand=20;b.up=60;market(1);
 for(let y=0;y<years;y++){
  say("--- year "+y);const todo=[];ROWS=[];text(P.screen(b));todo.push(...ROWS);
  for(const t of ROWS.filter(o=>o.a==="go"&&PAGES[o.x.split("|")[0]]&&o.x!=="bizfoods")){ROWS=[];const [p,x]=t.x.split("|"),s=PAGES[p](x);say("page "+s.title);text(s.html);todo.push(...ROWS)}
  let k=y;for(const o of todo.filter(o=>o.a==="biz"&&o.x.startsWith("pl_")&&!o.off)){k++;luck();let [op,x]=o.x.slice(3).split("|");say("> "+op);let r=P.act(b,op,x,{});
   for(let d=0;d<3;d++){show(r);const L=(r.ask?.buttons||[]).filter(x=>String(x[1]).startsWith("pl_"));if(!L.length)break;const go=L[k%L.length],v={};for(const f of r.ask.form||[])v[f.id]=f.opts?String(f.opts[k%f.opts.length][0]):f.val;[op,x]=go[1].slice(3).split("|");say("> "+op);luck();r=P.act(b,op,x,v)}}
  luck();say("capital "+b.capital+" value "+(P.assets?P.assets(b):0)+" tip "+(P.tip?P.tip(b):""));const g=P.plan(b);say("plan "+Math.round(g.rev)+" "+Math.round(g.cogs));
  say("rates "+[P.rent,P.open,P.crew,P.size].map(f=>f?f(b).toFixed(4):"1.0000").join(" "));
  const Y=P.year(b,S.bizM);say("turn "+Math.round(Y.rev)+" "+Math.round(Y.cogs)+" "+Math.round(Y.paid||0)+" "+(Y.word||0).toFixed(3));for(const r of Y.rows||[])say("- "+r.join("="));
  b.capital+=Math.round(Y.rev)-Math.round(Y.cogs)+Math.round(Y.paid||0);b.rev=Math.round(Y.rev);b.years++;b.up=60;c.age++;c.yr={};S.pending=null;S.pq=[];market(y%4);b.perf=55}
 };
const kinds=id=>{const f=BIZ_PLAY[id].form({})[0];return f?f.opts.map(o=>o[0]):["-"]};
// The parts every company shares: wages, crews, opening and selling locations, warehouses, online shops and the rules by country.
const co=(id,at)=>{
 newLife("Ana","Reed","female",{country:"United States"});const c=C();c.people=[];c.age=40;c.money=1e8;c.st={...c.st,smarts:70,charm:60,mood:60,health:70,energy:100};c.karma=50;c.stress=20;c.fit=50;c.job=null;S.pending=null;S.pq=[];c.actor=null;c.dir=null;c.biz=null;
 say("=== company "+id+" "+at);market(1);n=0;FLAT=.5;bizCreate(id,"Test Co",BIZ_PLAY[id].fixed?1:3,40000000,1000,null,at,kinds(id)[0]);const b=c.biz,fix=(x,k=4)=>x.toFixed(k);b.perf=60;b.brand=20;
 const facts=()=>{say("size "+[b.locs,bizPer(b),bizMost(b),bizNeed(b),bizHeads(b),bizRoom(b)].join(" "));say("pay "+[bizWage(b),bizWage(b,0),bizWage(b,4),bizPayroll(b),bizKeep(b),bizRent(b)].join(" "));
  say("flow "+[bizReach(b),bizFlow(b),siteLost(b),bizWebShare(b),bizWebMax(b),bizLift(bizInd(id))].map(x=>fix(x)).join(" "));say("sums "+[Math.round(bizPool(b)),bizOut(b,1e7),bizSpotPay(b),Math.round(bizK(b)),Math.round(bizDebtLine(b)),siteHave(b)].join(" "));ROWS=[];siteRows(b);for(const o of ROWS)say("row "+o.title+"|"+o.sub+"|"+(o.bar??""));ROWS=[]};
 const go=(op,v={})=>{say("> "+op);b.capital=Math.max(b.capital,4e8);c.yr={};show(bizAction(op,v))};
 ROWS=[];facts();go("payroll");go("payrollDo",{bzcomp:bizWage(b,3)});go("payrollDo",{bzcomp:bizWage(b,.5)});go("payrollDo",{bzcomp:bizWage(b)+1});facts();
 for(const op of ["facilities","hire","close","site","web"])go(op);go("openDo",{bzn:14});facts();go("hire");go("hireDo",{bzhire:9});go("site");go("siteDo",{bzsite:1});go("siteOver");facts();go("siteOver");go("webDo");go("web");go("webDo");go("webDo");go("webDo");go("webDo");
 for(let y=0;y<12;y++){const L=[];if(bizSite(b))bizWebYear(b,L);for(const r of L)say("- "+r.join("="));if(y%4===3)facts()}
 for(const op of ["close","closeDo","siteSell","siteSold","webOnly","webOnlyDo","hire","web","facilities","sheet"])go(op,{bzclose:4});
 for(let y=0;y<3;y++){const L=[];if(bizSite(b))bizWebYear(b,L);for(const r of L)say("- "+r.join("="))}facts();go("openDo",{bzn:2});facts();S.pending=null;S.pq=[]};
// Rivals: the list, buying and selling shares, offers, hostile bids, the board's fight, the regulator, running a company and the yearly payout.
const riv=(id,at)=>{
 newLife("Ana","Reed","female",{country:"United States"});const c=C();c.people=[];c.age=40;c.money=1e8;c.st={...c.st,smarts:70,charm:60,mood:60,health:70,energy:100};c.karma=50;c.stress=20;c.fit=50;c.job=null;S.pending=null;S.pq=[];c.actor=null;c.dir=null;c.biz=null;
 say("=== rivals "+id+" "+at);market(1);n=0;FLAT=.5;bizCreate(id,"Test Co",3,40000000,1000,null,at,kinds(id)[0]);const b=c.biz;b.perf=60;b.brand=20;b.capital=5e9;
 const see=x=>{ROWS=[];const s=bizCoScreen(x);say("page "+s.title);text(s.html);ROWS=[]},state=()=>{say("money "+[b.capital,b.loan||0,bizValue(b),Math.round(bizPool(b)),coWorth(b)].join(" "));for(const x of b.riv)say("co "+[x.name,x.n.toFixed(4),x.h,x.own,x.paid,x.no?"no":""].join("|"))};
 const go=(op,luck=.5,v={})=>{say("> "+op);FLAT=luck;c.yr={};show(bizAction(op,v));FLAT=.5};
 see("");for(const k of [0,1,2,3])see("co"+k);
 for(const k of [0,1,2,3]){go("co_buy|co"+k);go("co_buyDo|co"+k,.5,{bzco:7})}go("co_friend|co1");go("sell");ui.bizOffer=null;
 go("co_buyDo|co1",.5,{bzco:60});state();see("");see("co1");go("co_sell|co1");go("co_sellDo|co1",.5,{bzco:9});go("co_fund|co1");
 go("co_friend|co0");go("co_offer|co0",.97,{bzprem:20});go("co_offer|co0",.02,{bzprem:20});b.riv[0].no=undefined;go("co_offer|co0",.02,{bzprem:75});see("co0");state();
 for(const k of ["fund","send","send","cut","cut"])go("co_"+k+"|co0",k==="send"?.02:.5);see("co0");
 for(const [def,op,luck] of [["pill","co_sue",.97],["knight","co_raise",.97],["staff","co_promise",.97],["pill","co_vote",.97],["staff","co_walk",.5],["pill","co_sue",.02],["knight","co_raise",.02]]){const x=b.riv[1];x.no=undefined;go("co_hostile|co1");go("co_bid|co1",.97,{bzprem:35});if(x.own>50)break;if(x.bid){x.bid.def=def;see("co1");const cash=b.capital;if(def==="pill"){b.capital=0;go("co_resume|co1");b.capital=cash}go("co_resume|co1");go(op+"|co1",luck)}}
 state();see("");
 go("co_hostile|co3");go("co_bid|co3",.02,{bzprem:50});go("co_court|co3|hostile",.97);b.riv[3].no=undefined;go("co_bid|co3",.02,{bzprem:50});go("co_split|co3|hostile");go("co_bid|co3",.02,{bzprem:50});state();see("");
 b.riv[2].no=undefined;go("co_offer|co2",.02,{bzprem:75});go("co_court|co2|friend",.02);go("co_offer|co2",.02,{bzprem:75});state();
 for(const k of [0,1,2]){S.pending=null;S.pq=[];FLAT=[.5,.88,.12][k];coYear(b);FLAT=.5;say("year "+b.coPay);state()}
 b.capital=-Math.round(coValue(b,b.riv[0])*.5);coSellForDebt(b);state();b.capital=-1e13;coSellForDebt(b);state();S.pending=null;S.pq=[]};
// The businesses iPhone has. Add an id here when it is ported.
// Still to catch up with the web (2026-12-28): pets sports furniture kitchen grocery mining oil farm ranch fishing.
const DONE="cinema cars foodtruck bakery icecream health pizzeria coffee steakhouse fastfood recordlabel publishing streaming motorcycles bikes boats planes drones robotics electronics batteries consoles phones chips toys brewery distillery winery softdrinks chocolate vitamins perfume beauty nightclub casino flowers gift novelty books romance music cannabis clothing shoes lingerie eyewear jewelry watches salon tattoo spa gym daycare vet dental funeral carwash construction cleaning security paper hotel cruise taxi delivery trucking airline apps software cyber ai games pharma biotech meddev solar themepark arcade bowling rockets".split(" ");
for(const id of DONE){const L=kinds(id);run(id,L[0],"United States",2);run(id,L[L.length-1],"India",1)}
run("streaming","all","United States",4);
for(const id of DONE)for(const at of ["United States","Sweden",...(id==="cars"||id==="winery"?["Brazil"]:[])])co(id,at);
for(const at of ["United States","India"])for(const id of ["bakery","software","boats"])riv(id,at);
return OUT}
`;
const elements={},document={getElementById(id){return elements[id]??={}},addEventListener(){},querySelectorAll(){return []}};
const out=new Function("document","window","localStorage",swap+"\n"+make)(document,{addEventListener(){}},{getItem(){return null},setItem(){}});
fs.mkdirSync(root+"/Tests/Fixtures",{recursive:true});fs.writeFileSync(process.argv[2]||root+"/Tests/Fixtures/business.txt",out.join("\n")+"\n");console.log("lines",out.length);
