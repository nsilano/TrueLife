// Writes Tests/Fixtures/invest.txt: whole lives of investing with a fixed seed: every price, headline, page, prompt, button, news card and yearly result.
// The Swift test walks the same path with the same seed and must get the same lines. Run after changing the investments in loans.js or their pages: node web/tools/invest_fixture.js
const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../..");
const page=fs.readFileSync(root+"/web/dist/index.html","utf8"),code=page.slice(page.indexOf("const CONTENT ="),page.lastIndexOf("try{\n S=load();"))
 .replace(/^const esc=.*$/m,"const esc=s=>String(s);")
 .replace(/^const il=.*$/m,'const il=(l,v)=>"\\nfact "+l+"="+v+"\\n";')
 .replace(/^const sec=.*$/m,'const sec=t=>"\\n# "+t+"\\n";')
 .replace(/^function li\(o\)\{/m,'function li(o){return"\\nrow "+[o.a==="go"?"":o.x,o.a==="go"?o.x:"",o.title,o.t2||"",o.sub||"",o.subc||"",o.bar??"",o.tag||"",o.art||"",o.pic?"drawn":""].join("|")+"\\n"}function liOld(o){')
 .replace(/^const card=\(title.*$/m,'const card=(t,x)=>(t?"\\n## "+t+"\\n":"")+x;');
const make=`
{const OUT=[],say=x=>OUT.push(x),f2=x=>(+x).toFixed(2);
const text=h=>{h=h.replace(/<div class="tick".*?<\\/div><\\/div>/,m=>{const L=[...m.matchAll(/<i class="(..)">(.*?)<\\/i>/g)].map(x=>x[1]+" "+x[2]);return"\\ntick "+L.slice(0,L.length/2).join(" / ")+"\\n"});for(const x of h.replace(/<\\/(div|p|h4)>/g,"\\n").replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").split("\\n"))if(x.trim())say(x.trim())};
const show=r=>{const a=r.ask;if(!a)return say((r.ok?"yes ":"no ")+(r.title||r.modal?.title||"")+"|"+r.m);
 say("ask "+a.title+"|"+a.desc+"|"+(a.art||"")+"|"+(a.pic?"drawn":"")+"|"+(a.who?a.who.name+","+a.who.rel:""));for(const[k,v]of a.rows||[])say("- "+k+"="+v);for(const[k,v]of a.meters||[])say("m "+k+"="+v);
 for(const f of a.form||[])say("f "+f.label+": "+(f.opts?f.opts.map(o=>o[1]).join(" / "):[f.min,f.max,f.val,f.each??""].join(" ")));if(a.chart){const q=invAsset(a.chart);if(q.i%4===0)say("chart "+chartPts(q).map(x=>x.toPrecision(5)).join(" "))}if(a.warn)say("! "+a.warn);say("b "+a.buttons.map(x=>x.join(">")).join(" / "))};
const chartPts=a=>{const H=a.h,n=8,P=[];for(let y=0;y<H.length-1;y++)for(let s=0;s<n;s++){const f=s/n,e=(invHash(a.i+"|"+H[y]+"|"+s)-.5)*Math.min(.5,(a.v||.1)*.9)*(s?Math.sin(Math.PI*f):0);P.push(Math.max(0,H[y]+(H[y+1]-H[y])*f)*(1+e))}P.push(H.at(-1));return P};
const market=()=>{const M=mkt();say("market "+[M.y,M.id,M.m.toPrecision(8),f2(M.o),M.r,M.dr,f2(M.ro)].join(" ")+" "+Object.keys(INV_SECT).map(k=>f2(M.sec[k])).join(" "));for(const a of M.L)say("a "+[a.i,a.k,a.n,a.t||"",a.s||"",a.a||"",a.p,a.h.join(" "),a.d,a.v,f2(a.o),a.b??"",a.col||"",a.tr??"",a.ix?1:0].join("|"));for(const b of M.bonds)say("bond "+[b.i,b.f||"",b.n,b.a||"",b.left,b.q,b.cp].join("|"));for(const t of M.news)say("news "+t)};
const mine=()=>{const c=C(),i=inv();say("own "+c.money+" "+Math.round(c.invest)+" "+invAll()+" loss "+f2(i.loss)+" mood "+c.st.mood+" stress "+c.stress+" "+Object.entries(i.own).map(([k,o])=>k+":"+f2(o.u)+","+f2(o.c)).join(" ")+" bonds "+i.bonds.map(b=>b.i+","+b.left+","+f2(b.amt)).join(" ")+(i.adv?" adv "+[advName(i.adv),i.adv.p.age,i.adv.skill,i.adv.cut,i.adv.rep,i.adv.crook?1:0,f2(i.adv.bal),f2(i.adv.put)].join(","):""))};
const go=(x,...n)=>{say("> "+x+" "+n.join(","));const op=x.split("|")[0],v={pf1:n[0]};if(op==="ask"){const L=[...(C().inv?.adv?["adv"]:[]),...invPeople().map(p=>p.id)];v.who=L[n[0]]}const r=invAction(x,v);show(r);return r};
const year=()=>{NEWS=[];const r=invYear(),N=NEWS;NEWS=null;C().money+=r.cash;C().yr=newYear();say("year "+r.cash+" "+r.ret+" "+r.rows.map(x=>x[0]+"="+f2(x[1])).join(" / "));for(const n of N)say("tell "+[n.h,n.p,n.tone||"",n.soft?1:0,n.t].join("|"));C().st.mood=60;C().stress=20};
const start=(seed,o)=>{newLife("Ana","Reed","female",{country:"United States"});const c=C();c.people=[];c.age=30;c.st={...c.st,smarts:o.smarts,charm:60,mood:60,health:70,energy:100};c.karma=50;c.stress=20;c.fit=50;c.job=null;c.biz=null;c.actor=null;c.dir=null;c.money=o.money;c.invest=o.fund||0;c.inv=null;c.yr=newYear();c.home={type:"studio",value:0,mortgage:0,pay:0};c.ed.degrees=o.mba?[{id:"mba",name:"MBA",field:"Business",level:4}]:[];S.mkt=null;S.pending=null;S.pq=[];S.lid="same";S.nid=100;S.rng=seed;
 say("=== life "+seed);for(const[rel,age,close,smarts,occ]of[["mother",60,80,70,"Bank Teller"],["friend",31,50,40,""],["sibling",9,90,55,""],["friend",33,10,99,""]]){const p=mkPerson(rel,"female",age,"Reed",close);p.smarts=smarts;p.occ=occ;c.people.push(p)}};
const pages=()=>{const P={investments:investmentsScreen,invlist:invListScreen,invbonds:invBondsScreen,invmine:invMineScreen};for(const x of ["investments","invmine","invbonds","invlist|coin","invlist|fund","invlist|penny","invlist|stock"]){const[a,b]=x.split("|"),s=P[a](b);say("page "+s.title);text(s.html)}};
const LIVES=[[11,{smarts:80,money:2e6,mba:1}],[12,{smarts:50,money:30000,fund:7000}],[13,{smarts:10,money:5e8}],[14,{smarts:95,money:900}],[15,{smarts:60,money:3e10}]];
for(const[seed,o]of LIVES){start(seed,o);market();pages();
 for(let y=0;y<24;y++){say("--- "+y);const M=mkt(),kinds=["stock","coin","penny","fund","stock"];
  kinds.forEach((k,j)=>{const L=M.L.filter(a=>a.k===k),a=L[(y*7+j*3)%L.length],r=go("view|"+a.i),f=r.ask?.form?.[0];if(f)go("buy|"+a.i,[f.val,1,f.max][(y+j)%3])});
  const own=invHoldings();own.forEach(([a],j)=>{if((j+y)%3)return;const r=go("sell|"+a.i);if(r.ask)go("sellDo|"+a.i,(j+y)%2?Math.max(1,Math.floor((r.ask.form?.[0].max||1)/3)):r.ask.form?.[0].max||0)});
  const b=M.bonds[(y*5)%M.bonds.length],r=go("bond|"+b.i);if(r.ask)go("bondDo|"+b.i,r.ask.form[0].val);if(y%4===3&&inv().bonds.length){const q=inv().bonds[0].i;go("mine|"+q);go("mineDo|"+q)}
  go("opinion");go("opinion|"+M.L[y%M.L.length].i);for(let k=0;k<5;k++){go("ask|",k);go("ask|"+M.L[(y+k)%M.L.length].i,k)}
  if(!inv().adv){go("adv");go("advHag");go("adv|next");go("advHire")}else go("adv");go("advPut");go("advPutDo",Math.floor(C().money/20));go("advTip");if(y%5===2){go("advOut");go("advOutDo",Math.floor((inv().adv?.bal||0)/2))}if(y%9===8){go("advFire");go("advFireDo")}
  mine();if(y===10)M.force=-.4;if(y===12)M.force=.42;if(y===20){say("take "+invTake(Math.round(invAll()/3)));mine()}year();mine();if(y%6===0){pages();market()}}
 say("cashout "+invCashOut());mine()}
return OUT}
`;
const elements={},document={getElementById(id){return elements[id]??={}},addEventListener(){},querySelectorAll(){return []}};
const out=new Function("document","window","localStorage",code+"\n"+make)(document,{addEventListener(){}},{getItem(){return null},setItem(){}});
fs.writeFileSync(process.argv[2]||root+"/Tests/Fixtures/invest.txt",out.join("\n")+"\n");console.log("lines",out.length);
