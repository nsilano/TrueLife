// ----- Loans & credit: score from history, net worth and debts; borrowing power scales with income and net worth -----
const LOAN_TERMS=[1,3,5,10];
const loanList=()=>C().loans||(C().loans=[]);
const loanTotal=()=>loanList().reduce((s,l)=>s+l.bal,0)+(C().loan||0);
const incomeNow=()=>{const c=C();return(c.job?c.job.salary:0)+(c.biz?bizTake(c.biz):0)+(c.retired?c.pension:0)+actingIncome()+dirIncome()+(c.props||[]).reduce((s,p)=>s+rentOf(p),0)};
const netBeforeLoans=()=>netWorth()+loanList().reduce((s,l)=>s+l.bal,0);
function creditMix(){const c=C();return Number(c.home.mortgage>0||c.props.some(p=>p.mortgage>0))+Number(allCars().some(k=>k.loan>0))+Number(c.loan>0)+Number(loanList().length>0)}
function creditScore(){const c=C(),cr=c.cred||{ok:0,miss:0},first=cr.firstAge??(cr.ok>0?Math.max(18,c.age-cr.ok):c.age);
 const misses=cr.misses?cr.misses.filter(y=>c.age-y<7).length:cr.miss||0,inquiries=(cr.inquiries||[]).filter(y=>c.age-y<2).length;
 return Math.max(300,Math.min(850,620+Math.min(165,(cr.ok||0)*15)+Math.min(45,Math.max(0,c.age-first)*3)+creditMix()*6-Math.min(60,inquiries*7)-misses*40))}
function creditRecord(){const c=C(),cr=c.cred??={ok:0,miss:0};cr.firstAge??=Math.max(18,c.age-(cr.ok||0));cr.misses??=Array(cr.miss||0).fill(c.age);cr.inquiries??=[];return cr}
function creditInquiry(){const cr=creditRecord();cr.inquiries=cr.inquiries.filter(y=>C().age-y<2);cr.inquiries.push(C().age)}
function creditDelta(before){const now=creditScore(),d=now-before;return " Credit score: "+now+(d?" ("+(d>0?"+":"")+d+").":" (unchanged).")}
function rentReporting(){const c=C();if(c.age<18||c.prison)return R("Rent reporting is unavailable.",false);return act(0,()=>{const cr=creditRecord();cr.rentReporting=!cr.rentReporting;return R(cr.rentReporting?"Rent reporting enabled. Your future rent payments can build credit; missed payments can hurt it.":"Rent reporting disabled. Your past payment history remains.")})}
const creditWord=s=>s>=800?"Exceptional":s>=740?"Very good":s>=670?"Good":s>=580?"Fair":"Poor";
function loanLimit(){const c=C();if(c.age<18)return 0;if(c.brAge!=null&&c.age-c.brAge<7)return 0;const sc=creditScore(),base=incomeNow()*.8+Math.max(0,netBeforeLoans())*.3,mult=Math.min(1.2,Math.max(0,(sc-540)/250));
 return Math.round(base*mult/100)*100}
const loanAvail=()=>Math.max(0,loanLimit()-loanTotal());
const loanRate=(sc,yrs)=>Math.round(Math.max(.06,Math.min(.35,.30-(sc-540)/310*.22+(yrs>5?.01:0)))*1000)/1000;
const loanPay=(P,r,n)=>Math.round(P*r/(1-Math.pow(1+r,-n)));
function loanQuote(amt,yrs){const sc=creditScore(),r=loanRate(sc,yrs),pay=loanPay(amt,r,yrs);return{rate:r,pay,total:pay*yrs,interest:pay*yrs-amt}}
function loanAmounts(){const av=loanAvail(),L=[500,1000,2500,5000,10000,25000,50000,100000,250000,500000,1000000,2500000,5000000,10000000,50000000].filter(x=>x<=av);
 if(av>=500&&(!L.length||L[L.length-1]<av))L.push(Math.floor(av/100)*100);return L}
function loanAsk(){const c=C();if(c.age<18)return R("You must be 18 to borrow money.",false);if(c.prison)return R("Not from in here.",false);if(c.fugitive)return R("No bank will lend to someone on the run.",false);
 const sc=creditScore();if(sc<560)return R(`The bank turned you down. Your credit score is ${sc} (${creditWord(sc)}). Build a history of on-time payments.`,false);
 const av=loanAvail();if(av<500)return R(`The bank says you've borrowed all you can for now. Your limit is ${money(loanLimit())}.`,false);
 const am=loanAmounts();return R("",true,null,{loan:{amt:am[Math.min(am.length-1,2)],yrs:3}})}
function takeLoan(amt,yrs){const c=C();amt=Math.round(+amt);yrs=+yrs;if(c.age<18)return R("You must be 18.",false);
 if(!LOAN_TERMS.includes(yrs))return R("Pick a term.",false);if(!(amt>=500)||amt>loanAvail())return R(`The most you can borrow right now is ${money(loanAvail())}.`,false);
 const q=loanQuote(amt,yrs);
 return act(0,()=>{creditInquiry();c.money+=amt;loanList().push({id:"L"+(S.nextLoan=(S.nextLoan||0)+1),name:(amt>=100000?"Large":amt>=10000?"Personal":"Small")+" loan",orig:amt,bal:amt,rate:q.rate,pay:q.pay,left:yrs,taken:c.age});
  add("mood",3);return R(`The bank approved your ${money(amt)} loan at ${(q.rate*100).toFixed(1)}% over ${yrs} ${yrs===1?"year":"years"}. You'll pay ${money(q.pay)} a year.`,true,null,{title:"Approved!",tone:"yes"})})}
function loanPayoffAsk(i){const l=loanList()[+i];if(!l)return R("That loan is gone.",false);
 return repayAsk({a:"loanact",cat:"Loan",title:l.name,desc:`${(l.rate*100).toFixed(1)}% interest, ${money(l.pay)} a year, ${l.left} year${l.left===1?"":"s"} left.`,cash:C().money,owed:l.bal,rate:l.rate,reserve:ownYear(),buttons:[["Repay","some|"+i],["Back","cancel|0"]]})}
function loanPayoff(kind,i){const c=C(),l=loanList()[+i];if(!l)return R("That loan is gone.",false);const amt=kind==="all"?l.bal:kind==="some"?Math.min(l.bal,Math.max(0,Math.floor(c.money)),Math.round(ui.repayN||0)):Math.round(l.bal/2);if(amt<1)return R("You don't have the cash for that.",false);
 if(c.money<amt)return R(`You need ${money(amt)} in cash.`,false);
 return act(0,()=>{const before=creditScore();creditRecord();c.money-=amt;l.bal-=amt;if(l.bal<=0){loanList().splice(+i,1);add("mood",5);return R("You paid off your loan."+creditDelta(before),true,null,{title:"Debt free!",tone:"yes"})}
  l.pay=loanPay(l.bal,l.rate,Math.max(1,l.left));return R(`You paid ${money(amt)} toward your loan. ${money(l.bal)} to go.`)})}
// Called once a year from the finance step: interest, scheduled payments, credit history. Returns expense rows.
function loanYear(exp){const c=C(),rows=loanList(),cr=c.cred||(c.cred={ok:0,miss:0});
 for(let i=rows.length-1;i>=0;i--){const l=rows[i];l.bal=Math.round(l.bal*(1+l.rate));const pay=Math.min(l.pay,l.bal);exp.push(["Loan payment: "+l.name,pay]);l.bal-=pay;l.left--;
  if(l.bal<=0){rows.splice(i,1);{const t=`You made the final payment on your ${l.name.toLowerCase()}.`;write((S.log.at(-1)?.e||[]).some(e=>e[0]===t)?`You paid off another ${l.name.toLowerCase()} too.`:t)}}else if(l.left<=0){l.left=2;l.pay=loanPay(l.bal,l.rate,2)}}}
function loanAfterYear(exp){const c=C(),reported=exp.some(([n,v])=>v>0&&(/^(Mortgage|Car payment|Student loan payment|Loan payment:)/.test(n)||(n==="Rent"&&c.cred?.rentReporting)));
 if(!reported||c.age<18)return;const before=creditScore(),cr=creditRecord();cr.misses=cr.misses.filter(y=>c.age-y<7);cr.inquiries=cr.inquiries.filter(y=>c.age-y<2);
 if(c.money<0){cr.misses.push(c.age);cr.miss=cr.misses.length;write("You fell behind on reported payments."+creditDelta(before))}else{cr.ok=Math.min(20,(cr.ok||0)+1);write("Your on-time payments built your credit history."+creditDelta(before))}}

// ===== Investments: bonds, crypto, funds, penny stocks, stocks and a financial advisor =====
// The market (S.mkt) belongs to the save, so prices carry on for the next generation. What you own is in c.inv; money in the Whole Market Fund stays in c.invest.
// Every year each investment gets a hidden lean for the year ahead (o, about -2 to 2). News, opinions, the advisor and your own read are all guesses at it.
const INV_SECT={comm:"Communication",consumer:"Consumer",energy:"Energy",finance:"Finance",health:"Health",industry:"Industry",estate:"Real Estate",tech:"Technology"};
// [name, ticker, sector, picture, first price, dividend % a year, how much the price jumps around]
const INV_STOCKS=[["Larkspur Telecom","LKSP","comm","headset",38,4,.13],["Signal Harbor","SHBR","comm","phone",12,2,.2],["Paper Plane Media","PPLN","comm","tl26_058",64,0,.28],["Nightjar Broadcasting","NJAR","comm","tv",7,3,.24],
 ["Pocket Pretzel","PKTZ","consumer","tl26_402",46,2,.15],["Honking Goose Stores","HONK","consumer","tl26_026",88,1.5,.14],["Marmalade Shoes","MRMD","consumer","tl26_352",29,1,.22],["Daybreak Cereal","DAYB","consumer","tl26_395",55,3.5,.1],["Velvet Sofa","VSOF","consumer","tl26_337",18,2,.21],
 ["Copperline Power","CPRL","energy","job_electrician",41,4.5,.09],["Old Derrick Oil","ODRK","energy","tl26_074",72,4,.22],["Sunpatch Solar","SPCH","energy","tl26_072",16,0,.32],["Deep Lantern Gas","DLGS","energy","tl26_218",24,3.5,.2],
 ["Granite & Finch Bank","GFNB","finance","bank",95,3,.16],["Second Cousin Credit","COUZ","finance","credit_card",33,1.5,.24],["Tin Whistle Insurance","TWIN","finance","tl26_100",51,2.5,.12],["Quillpenny Payments","QLPY","finance","tl26_152",140,0,.27],
 ["Willowmend Hospitals","WMND","health","hospital_bed",62,1.5,.14],["Bright Molar Dental","BMLR","health","tl26_045",21,1,.18],["Pillbox Labs","PLBX","health","tl26_062",118,2,.2],["Helix & Thorn","HXTN","health","tl26_063",9,0,.38],
 ["Ironbark Machines","IBRK","industry","tl26_048",77,2,.16],["Yellow Crane Builders","YCRN","industry","tl26_071",35,1.5,.2],["Long Road Freight","LRFR","industry","tl26_081",48,2,.17],["Puddle Hopper Air","PHOP","industry","tl26_083",11,0,.3],["Rivet & Daughters","RVTD","industry","tl26_178",26,2.5,.15],
 ["Corner Lot Homes","CLOT","estate","tl26_209",58,2,.21],["Skylark Towers","SKLT","estate","tl26_514",84,4,.14],["Motel Magnolia","MMAG","estate","tl26_046",13,2,.25],["Storage Goblin","GOBL","estate","tl26_531",44,3.5,.12],
 ["Moonbyte Computers","MBYT","tech","tl26_049",165,.5,.24],["Tinfoil Security","TFOL","tech","tl26_056",39,0,.29],["Chipmunk Chips","CHMK","tech","tl26_053",112,.5,.32],["Robot Cousin","RBCN","tech","tl26_472",27,0,.36],["Marshcloud Software","MRSH","tech","tl26_057",91,1,.2]];
const INV_COINS=[["Waffle Coin","WAFL","#E8A33D",41000],["Gremlin","GRML","#6BBF59",2300],["PigeonPay","COO","#8FA3BF",310],["Yolk","YOLK","#F2C230",74],["Nanacoin","NANA","#E9D44C",12],["Zorp","ZORP","#9B6BE0",3.4],["Hog Token","HOGG","#F08FA8",.62],["Ctrl","CTRL","#4FB5E8",.08]];
const INV_COIN_NEW=[["Noodle","NOOD","#E0B070"],["Bongo Coin","BONG","#D9663F"],["Mothcoin","MOTH","#A79C8E"],["Sock Dollar","SOCK","#5F8FE0"],["Turbo Snail","SNLX","#5CC7A6"],["Crumb","CRMB","#C98B4B"],["Vibecoin","VIBE","#E06BC4"],["Pickle","PCKL","#79B53C"],["Goblin Gold","GGLD","#D8A21B"],["Lampcoin","LAMP","#F5E08A"],["Wizbit","WZBT","#7C6CF0"],["Ghost Token","BOOO","#B9C6DA"]];
const INV_FUNDS=[["Whole Market Fund","idx","globe",1],["Big Bond Fund","bond","tl26_148",1],["Property Fund","estate","tl26_517",1],
 ["Lantern Growth Fund","tech","tl26_518",0],["Old Oak Income Fund","consumer","tl26_144",0],["Bold Badger Fund","energy","tl26_534",0],["Paper Crane Technology Fund","tech","tl26_059",0],["Blue Heron Balanced Fund","finance","tl26_123",0],["Kind Harvest Fund","consumer","tl26_075",0],["Compass Health Fund","health","tl26_128",0],["Slow Tortoise Fund","industry","piggy_bank",0]];
// Small companies are made up as they come and go: a first word, then what they do.
const INV_FIRST="Acorn,Bluebell,Crooked Creek,Dusty Boot,Elbow Room,Foxglove,Gooseberry,Hilltop,Inkwell,Juniper Lane,Kettle Hill,Lopsided,Mudlark,Nutmeg,Otter Bay,Peppercorn,Quarry Street,Rusty Gate,Snowdrift,Thistledown,Upside,Wobbly Table,Yonder,Zigzag".split(",");
const INV_SMALL=[["Films","comm","film_reel"],["Radio","comm","microphone"],["Burgers","consumer","tl26_386"],["Pet Food","consumer","tl26_328"],["Toys","consumer","tl26_019"],["Breweries","consumer","tl26_011"],["Batteries","energy","tl26_050"],["Drilling","energy","tl26_217"],["Pawn & Loan","finance","coins_stack"],["Vitamins","health","tl26_060"],["Hearing Aids","health","tl26_359"],["Mining","industry","tl26_073"],["Boats","industry","tl26_066"],["Parking","estate","tl26_210"],["Drones","tech","tl26_047"],["Apps","tech","tl26_054"]];
/** Tax on profits when you sell, rounded from each country's usual rate for small investors. */
const INV_TAX={"United States":.15,"Canada":.2,"United Kingdom":.24,"Ireland":.33,"Australia":.2,"New Zealand":0,"Germany":.26,"France":.3,"Spain":.21,"Italy":.26,"Netherlands":.3,"Sweden":.3,"Norway":.35,"Mexico":.1,"Brazil":.15,"Argentina":.05,"Japan":.2,"South Korea":0,"China":0,"India":.125,"Singapore":0,"United Arab Emirates":0,"South Africa":.18,"Nigeria":.1,"Egypt":.1,"Kenya":.15};
const INV_SPREAD=[0,.7,2.2,4.2,6.5],INV_FAIL=[.0002,.002,.008,.02,.045],INV_RATE=["Very safe","Safe","Some risk","Risky","Very risky"];
/** The most one person can put into a single investment. Nobody can buy a penny company many times over. */
const INV_CAP={stock:2e10,coin:1e9,penny:3e6,fund:1e11};
const gz=()=>(rnd()+rnd()+rnd()+rnd()-2)*Math.sqrt(3),invLean=()=>Math.max(-2.2,Math.min(2.2,Math.round(gz()*100)/100)),sig=v=>+v.toPrecision(5);
const inv=()=>{const c=C();return c.inv||(c.inv={own:{},bonds:[],loss:0,adv:null,last:null})};
const invPrice=v=>v<1000?"$"+(v<.1?v.toFixed(3):v.toFixed(2)):money(v);

// ----- The market -----
// A newcomer arrives with five years of prices behind it, so every chart has something to show.
function invNew(M,k,d){const[n,t,s,a,p,div,v,x]=d,h=[sig(p)];if(k!=="fund")for(let j=0;j<5;j++)h.unshift(sig(Math.max(.001,h[0]/Math.exp(gz()*v*.8+.03))));return{i:M.id++,k,n,t,s,a,p:sig(p),h,d:div||0,v,o:invLean(),...(x||{})}}
function invSmall(M){const used=new Set(M.L.map(a=>a.n));for(let j=0;j<60;j++){const[w,s,a]=pick(INV_SMALL),f=pick(INV_FIRST),n=f+" "+w;if(used.has(n)&&j<59)continue;
  const L=(f+w).toUpperCase().replace(/[^A-Z]/g,""),raw=L[0]+L.slice(1).replace(/[AEIOU]/g,"");let t=raw.slice(0,4);for(let q=4;M.L.some(b=>b.t===t)&&q<raw.length;q++)t=raw.slice(0,3)+raw[q];
  return invNew(M,"penny",[n,t,s,a,.15+rnd()*rnd()*4.5,0,.7])}}
function invCoin(M,d){return invNew(M,"coin",[d[0],d[1],null,null,d[3]??.01*Math.pow(10,rnd()*3),0,.6,{col:d[2],tr:d[3]?ri(25,90):ri(45,85)}])}
function mkt(){if(S.mkt)return S.mkt;const M=S.mkt={y:0,id:1,m:.07,o:0,r:3.8,dr:0,ro:0,sec:{},L:[],bonds:[],news:[]};
 for(const k in INV_SECT)M.sec[k]=invLean();
 for(const d of INV_STOCKS)M.L.push(invNew(M,"stock",[...d.slice(0,4),d[4]*(.6+rnd()*.7),d[5],d[6],{b:Math.round((.5+d[6]*2.6)*100)/100}]));
 for(const d of INV_COINS)M.L.push(invCoin(M,[...d.slice(0,3),d[3]*(.4+rnd()*1.2)]));for(let i=0;i<6;i++)M.L.push(invSmall(M));
 for(const d of INV_FUNDS)M.L.push(invNew(M,"fund",[d[0],null,d[1],d[2],100,d[1]==="bond"?0:0,.05,{ix:d[3]}]));
 for(let i=0;i<5;i++)mktStep(M);return M}
/** One year of prices. Returns what happened, so the holder can be told: [asset, last price, new price, event]. */
function mktStep(M){const out=[],m=M.m=M.force!=null?M.force:Math.max(-.5,Math.min(.55,.07+.07*M.o+(rnd()+rnd()+rnd()-1.5)*.23));delete M.force;M.y++;
 const was=M.r;M.r=Math.max(.5,Math.min(9,Math.round((M.r+(3.8-M.r)*.2+M.ro*.5+gz()*.35)*10)/10));M.dr=Math.round((M.r-was)*10)/10;
 const sr={};for(const k in M.sec)sr[k]=M.sec[k]*.035+gz()*.05;
 for(let j=0;j<M.L.length;j++){const a=M.L[j],p=a.p;let r=0,ev=null;
  if(a.k==="stock"){r=a.b*m+sr[a.s]+a.o*.08+gz()*a.v-a.d/100;r=Math.max(-.85,r);if(ch(.0015+(r<-.5?.12:0))||p*(1+r)<.5)ev="bust"}
  else if(a.k==="penny"){r=Math.exp(gz()*.7-.245)*(1.03+a.o*.14+(m-.07)*.5)-1;if(ch(Math.max(.02,.09-.03*a.o)))ev="bust"}
  else if(a.k==="coin"){const old=a.tr;r=Math.exp(gz()*.55-.15)*(1.07+(old-50)*.003+a.o*.13+(m-.07)*.6)-1;a.tr=clamp(old+a.o*13+gz()*11+(50-old)*.18);if(old>=88&&ch(.3)){r=-ri(55,85)/100;a.tr=ri(20,45);ev="crash"}if(a.tr<6&&ch(.5)||ch(.012))ev="bust"}
  else if(a.s==="idx")r=m;else if(a.s==="bond")r=was/100-M.dr*.045+gz()*.01;else if(a.ix)r=.065+(m-.07)*.6+sr.estate;
  else r=m*.95+sr[a.s]*.6+a.o*.025+gz()*.05-.012;
  if(ev==="bust"){out.push([a,p,0,"bust"]);const cn=INV_COIN_NEW.filter(d=>!M.L.some(b=>b.n===d[0]));const s=invSmall(M);
   M.L[j]=a.k==="penny"?s:a.k==="coin"?invCoin(M,cn.length?pick(cn):[a.n+" 2",a.t.slice(0,3)+"2",a.col]):{...s,k:"stock",s:a.s,...(([n,,pic])=>({n:INV_FIRST.find(f=>s.n.startsWith(f+" "))+" "+n,a:pic}))(pick(INV_SMALL.filter(x=>x[1]===a.s))),p:sig(ri(8,40)),d:ri(0,3),v:.2,b:1.05};
   if(a.k==="stock"){const q=M.L[j];q.h=s.h.map(x=>sig(x/s.p*q.p));if(M.L.some(b=>b!==q&&b.n===q.n))q.n+=" Group"}continue}
  a.p=sig(Math.max(1e-4,p*(1+r)));a.h.push(a.p);if(a.h.length>6)a.h.shift();
  if(a.k==="penny"&&a.p>20){a.k="stock";a.v=.28;a.b=1.2;ev="up";M.L.push(invSmall(M))}
  out.push([a,p,a.p,ev]);
  // Shares that get too expensive to buy are split, ten for one. Nobody gains or loses.
  if((a.k==="stock"||a.k==="penny")&&a.p>900){a.p=sig(a.p/10);a.h=a.h.map(x=>sig(x/10));out.at(-1).push(10)}}
 M.o=invLean();M.ro=invLean();for(const k in M.sec)M.sec[k]=invLean();for(const a of M.L)a.o=invLean();
 mktBonds(M);mktNews(M,out);return out}
/** This year's bonds: seven countries at two lengths, and a few companies that need to borrow. */
function mktBonds(M){const L=[],spread=q=>INV_SPREAD[q],rate=(q,y)=>Math.round((M.r+spread(q)+y*.06+(rnd()-.5)*.4)*10)/10;
 for(const k of shuffled(Object.keys(COUNTRIES)).slice(0,7).sort()){const n=COUNTRY_INFO[k].inc,q=n>=.7?0:n>=.5?1:n>=.1?2:3;for(const y of [ri(7,10),ri(2,5)])L.push({i:"b"+L.length,f:k,n:k,left:y,q,cp:Math.max(.5,rate(q,y))})}
 for(let i=0;i<6;i++){const q=[1,2,2,3,3,4][i],y=ri(2,8),s=invSmall(M);L.push({i:"b"+L.length,n:s.n,a:s.a,left:y,q,cp:rate(q,y)})}
 M.bonds=L}
/** Four headlines: the biggest move of the year, which is a fact, and three tips about the year ahead, right about three times in four. */
function mktNews(M,out){const good=o=>ch(.76)?o>0:o<0,L=[],mv=out.filter(x=>x[0].k!=="fund").map(x=>[x[0],x[2]/x[1]-1,x[3]]).sort((x,y)=>Math.abs(y[1])*(y[0].k==="stock"?2:1)-Math.abs(x[1])*(x[0].k==="stock"?2:1))[0];
 if(mv){const[a,r,e]=mv,n=a.k==="coin"?a.n:a.n;L.push(e==="bust"?n+(a.k==="coin"?" Vanishes, and So Does the Money":" Goes Bankrupt"):r>0?n+" Up "+Math.round(r*100)+"% in a Wild Year":n+" Sinks "+Math.round(-r*100)+"%, Owners in Shock")}
 const sc=Object.entries(M.sec).sort((x,y)=>Math.abs(y[1])-Math.abs(x[1]))[0],st=pick(M.L.filter(a=>a.k==="stock"&&Math.abs(a.o)>.9))||M.L[0],wild=pick(M.L.filter(a=>(a.k==="coin"||a.k==="penny")&&Math.abs(a.o)>.7))||M.L.find(a=>a.k==="coin");
 L.push(ch(.5)&&Math.abs(M.ro)>.8?(good(M.ro)?"Interest Rates Likely to Climb, Bond Owners Nervous":"Rate Cuts on the Way, Good News for Bonds"):good(M.o)?pick(["Economists Expect a Strong Year for Markets","Shoppers Are Spending and Markets Like It"]):pick(["Economists Warn of a Rough Year Ahead","Big Investors Quietly Move Into Cash"]));
 L.push(good(sc[1])?pick([INV_SECT[sc[0]]+" Companies Set to Shine, Experts Say","Bright Outlook for the "+INV_SECT[sc[0]]+" Sector"]):pick(["Trouble Brewing in the "+INV_SECT[sc[0]]+" Sector",INV_SECT[sc[0]]+" Companies Brace for a Lean Year"]));
 const a=ch(.5)?st:wild;L.push(good(a.o)?pick([a.n+" Is Gaining Fans on Trading Floors","Insiders at "+a.n+" Are All Smiles"]):pick(["Is the Party Over for "+a.n+"?","Quiet Worries About "+a.n+" Get Louder"]));M.news=L}
// Bars on the menu. They mix how last year went with what people expect.
const invStockBar=()=>{const M=mkt();return clamp(48+(M.m-.05)*150+M.o*9)},invBondBar=()=>{const M=mkt();return clamp(58-M.dr*16-M.ro*9)};
const invAsset=id=>mkt().L.find(a=>a.i===+id),invBond=id=>mkt().bonds.find(b=>b.i===id);
/** What a bond is worth if it's sold today: the payments left, at today's rate. */
const bondYield=(q,left)=>(mkt().r+INV_SPREAD[q]+left*.06)/100,bondVal=b=>{const y=bondYield(b.q,b.left),k=Math.pow(1+y,-b.left);return Math.round(b.amt*(b.cp/100*(1-k)/y+k))};
const invYr=a=>a.h.length>1?a.p/a.h.at(-2)-1:0;

// ----- What you own -----
const invBase=()=>{const c=C(),i=inv();return i.base==null?i.base=c.invest:i.base};
/** What you hold of one investment: units, what it's worth, and what you paid. */
function invHeld(a){const c=C();if(a.s==="idx")return c.invest>0?{u:c.invest/a.p,v:Math.round(c.invest),c:invBase()}:null;const h=c.inv?.own[a.i];return h?{u:h.u,v:Math.round(h.u*a.p),c:h.c}:null}
const invHoldings=()=>S.mkt?S.mkt.L.map(a=>[a,invHeld(a)]).filter(x=>x[1]):[];
/** Everything invested, in every form. */
function invAll(){const c=C(),i=c.inv;let n=c.invest;if(i&&S.mkt){for(const id in i.own){const a=S.mkt.L.find(q=>q.i===+id);if(a)n+=i.own[id].u*a.p}for(const b of i.bonds)n+=bondVal(b);if(i.adv)n+=i.adv.bal}return Math.round(n)}
/** Takes money out of the pile without selling by hand (a divorce). */
function invTake(n){const c=C(),all=invAll();if(all<=0||n<=0)return 0;const k=Math.max(0,1-n/all),i=inv();invBase();c.invest=Math.round(c.invest*k);i.base*=k;for(const id in i.own){i.own[id].u*=k;i.own[id].c*=k}for(const b of i.bonds){b.amt*=k;b.c*=k}if(i.adv){i.adv.bal*=k;i.adv.put*=k}
 if(k<1e-9){c.invest=0;i.base=0;i.own={};i.bonds=[];if(i.adv)i.adv.bal=i.adv.put=0}return Math.min(n,all)}
/** Turns everything into cash (bankruptcy). */
function invCashOut(){const n=invAll();invTake(n);C().money+=n;return n}
function invAdd(n){const c=C(),i=inv();i.base=invBase()+n;c.invest+=n}
/** Tax on a sale. Losses are remembered and cancel later profits. Returns the tax; "peek" only looks. */
function invTax(got,paid,peek){const i=inv(),g=got-paid;if(g<=0){if(!peek)i.loss+=-g;return 0}const use=Math.min(i.loss,g),t=Math.round((g-use)*(INV_TAX[C().country]??.15));if(!peek)i.loss-=use;return t}

// ----- Reading the market -----
const INV_MAJOR=/^(Accounting|Business|Economics)$/;
/** How well you read the market, 0 to 100: smarts and a calm head, plus studying or working in finance. */
function invKnow(){const c=C(),study=c.ed.degrees.some(d=>d.id==="mba"||INV_MAJOR.test(d.field||""))?12:0,work=c.job?.sector==="finance"?15:c.exp?.finance?8:0;return clamp(40+100*pull("invest")+study+work)}
const INV_VIEW=["Looks weak","Could go either way","Looks strong"],invTrue=o=>o>.55?2:o<-.55?0:1;
/** A steady number from 0 to 1 for a piece of text. */
const invHash=t=>{let h=graveHash(t);h=Math.imul(h^h>>>15,2246822519);h=Math.imul(h^h>>>13,3266489917);return((h^h>>>16)>>>0)/4294967296};
/** Somebody's honest guess at a lean. The same person says the same thing all year. */
function invGuess(o,acc,who){const h=invHash(who+"|"+mkt().y+"|"+(S.lid||"")),t=invTrue(o);return h<acc?t:[0,1,2].filter(x=>x!==t)[h*9973%2|0]}
const invRead=a=>invKnow()<25?null:invGuess(a.o,.34+.52*invKnow()/100,"me|"+a.i);

// ----- The financial advisor -----
function advNew(kind){const p=mkPerson("advisor",null,ri(27,66),null,50),yrs=Math.max(1,p.age-ri(22,30)),skill=clamp(ri(15,80)+yrs*.6),crook=kind?kind==="crook":ch(.09);
 return{p:{first:p.first,last:p.last,g:p.g,age:p.age,looks:p.looks,rel:"advisor",id:p.id},yrs,skill,crook,rep:clamp(skill+ri(-18,18)+(crook?12:0)),cut:Math.max(4,Math.round(6+skill*.13+ri(-3,3)-(crook?5:0))),
  past:shuffled(["a retired dentist","two soccer players","a soap opera star","the owner of a carpet store","a famous chef","a lottery winner","a small-town mayor","a drummer","an airline pilot","a best-selling author"]).slice(0,ri(2,3)),bal:0,put:0}}
const advName=a=>a.p.first+" "+a.p.last,advShe=a=>a.p.g==="male"?"he":"she",advHer=a=>a.p.g==="male"?"him":"her";
/** A year with an advisor. An honest one earns what the market gives plus a little skill, and takes a cut of the profit. A crook invents steady numbers until the day it's all gone. */
function advYear(a,m){a.p.age++;a.yrs++;if(!a.bal)return{g:0};if(a.crook){if(ch(.16)){const n=a.bal;a.bal=0;return{gone:n,g:-n}}const g=Math.round(a.bal*.11);a.bal+=g;return{g}}
 let g=a.bal*(m*.8+.015+(a.skill-50)*.0007+gz()*.035);if(g>0)g*=1-a.cut/100;g=Math.round(Math.max(-a.bal*.6,g));a.bal+=g;return{g}}

// ----- The year -----
/** Moves the market on and settles what you own. Returns dividends and interest (cash) and the change in value (ret). */
function invYear(){const c=C(),i=c.inv,none={cash:0,ret:0,rows:[]};if(!S.mkt&&!(c.invest>0)&&!i)return none;
 const M=mkt(),start=invAll(),before={};for(const b of i?.bonds||[])before[b.i]=1;const rows=[];let cash=0,ret=0;const steps=mktStep(M);
 for(const[a,p,q,ev,split]of steps){if(a.s==="idx"){if(c.invest>0){const had=Math.round(c.invest),r=Math.max(-.6,M.m+.05*pull("invest"));invBase();c.invest=Math.max(0,Math.round(c.invest*(1+r)));ret+=c.invest-had;rows.push([a.n,c.invest-had])}continue}
  const h=i?.own[a.i];if(!h)continue;
  if(ev==="bust"){ret-=h.u*p;rows.push([a.n,-h.u*p]);i.loss+=h.c;delete i.own[a.i];tally("invbust");tell("inv",a.k==="coin"?`${a.n} collapsed overnight. Your ${money(h.u*p)} in it is gone.`:`${a.n} went bankrupt. Your ${money(h.u*p)} in it is worth nothing.`,{h:a.k==="coin"?"A coin collapsed":"A company went bankrupt",p:60,tone:"no"});continue}
  const g=h.u*(q-p);ret+=g;rows.push([a.n,g]);if(a.d)cash+=h.u*p*a.d/100;if(split)h.u*=split;
  if(ev==="up")tell("inv",`${a.n} outgrew the penny stocks and moved to the main stock market. Your shares are worth ${money(h.u*a.p)}.`,{h:"From pennies to the big board",p:58,tone:"yes"});
  else if(q>=p*2&&g>px(5000))tell("inv",`${a.n} more than doubled this year. Your ${a.k==="coin"?"coins are":"shares are"} up ${money(g)}.`,{h:"What a year!",p:45,tone:"yes"});
  else if(ev==="crash"&&-g>px(1000))tell("inv",`Everyone fell out of love with ${a.n} at once. You lost ${money(-g)}.`,{h:"The bubble popped",p:50,tone:"no"})}
 if(i){const keep=[];for(const b of i.bonds){const n=b.amt*b.cp/100;
   if(ch(INV_FAIL[b.q])){const back=Math.round(b.amt*.4);c.money+=back;ret-=b.amt-back;i.loss+=Math.max(0,b.c-back);rows.push([b.n+" bond",back-b.amt]);tell("inv",`${b.n} couldn't pay its debts. You got ${money(back)} back of the ${money(b.amt)} you lent.`,{h:"A bond wasn't paid",p:57,tone:"no"});continue}
   cash+=n;if(--b.left<=0){c.money+=Math.round(b.amt);tell("inv",`Your ${b.n} bond ran its course and paid back ${money(b.amt)}.`,{h:"A bond paid you back",p:20,tone:"yes",soft:1});continue}keep.push(b)}i.bonds=keep;
  if(i.adv){const a=i.adv,r=advYear(a,M.m);ret+=r.g;if(r.g)rows.push([advName(a),r.g]);
   if(r.gone){i.adv=null;i.loss+=a.put;add("mood",-8);add("stress",12);tell("inv",`${advName(a)} disappeared, and so did your ${money(r.gone)}. The steady profits were made up all along.`,{h:"Your advisor was a fraud",p:88,tone:"no"})}
   else if(a.p.age>=71){c.money+=a.bal;i.adv=null;tell("inv",`${advName(a)} retired${a.bal?` and gave you back your ${money(a.bal)}`:""}.`,{h:"Your advisor retired",p:30})}}}
 ret=Math.round(ret);cash=Math.round(cash);if(start>0){inv().last={ret,cash};const f=ret/Math.max(px(20000),netWorth()+Math.max(0,-ret));if(Math.abs(f)>=.04)add("mood",Math.max(-7,Math.min(6,Math.round(f*25))));if(f<=-.08)add("stress",Math.min(10,Math.round(-f*30)));
  if(M.m<=-.18&&ret<0)tell("inv",`Stock markets fell ${Math.round(-M.m*100)}% this year. Your investments lost ${money(-ret)}. Markets have always come back before, given time.`,{h:"The market crashed",p:65,tone:"no"})}
 return{cash,ret,rows:rows.filter(r=>Math.abs(r[1])>=1).sort((x,y)=>Math.abs(y[1])-Math.abs(x[1])).slice(0,4)}}

// ----- Buying, selling and asking =====
const invAsk=(title,desc,rows,buttons,x)=>R("",false,null,{ask:Object.assign({a:"inv",title,cat:"Investing",icon:"chart",art:"stocks_up",desc,rows,buttons},x||{})});
const invNo=msg=>R(msg,false,{kicker:"Investing",title:"Not right now",body:msg,tone:"no"}),invDone=(title,msg,tone="yes")=>R(msg,true,null,{title,tone});
const INV_KIND={stock:"share",penny:"share",coin:"coin",fund:"unit"},unitsOf=(a,n)=>{const w=INV_KIND[a.k];return Math.floor(n).toLocaleString("en-US")+" "+w+(Math.floor(n)===1?"":"s")};
const pctS=r=>(r>=0?"+":MINUS)+Math.abs(r*100).toFixed(1)+"%";
/** People who will talk money with you, closest first. The advisor comes before everyone. */
function invPeople(){const c=C(),L=alive().filter(p=>p.rel!=="pet"&&p.age>=6&&(isFamily(p.rel)||isRomantic(p.rel)||p.rel==="friend"));for(const p of (c.job?.team||[]).filter(p=>p.alive!==false).slice(0,8))if(!L.includes(p))L.push(p);return L.sort((x,y)=>y.close-x.close).slice(0,30)}
function invSay(p,v,what){const m=what==="the market";if(p.age<13)return pick2(p,[`"Buy the one with the best name!"`,`"Is it like trading cards? Then trade it."`,`"You should buy ice cream instead."`]);
 return[[`"Honestly? I'd stay away from ${what} this year."`,`"I've got a bad feeling about ${what}."`,`"If I had money in ${what}, I'd take it out."`],[`"No idea. ${m?"The market":cap(what)} could go anywhere."`,`"I wouldn't bet the house on it, but I wouldn't run either."`,`"Flip a coin. That's what the experts do."`],[`"I'd put money in ${what} right now if I were you."`,`"This is going to be a good year for ${what}."`,`"Everything I hear about ${what} is good."`]][v][graveHash(p.id+mkt().y+what)%3]}
const pick2=(p,L)=>L[graveHash(p.id+"|"+mkt().y)%L.length];
function invAction(x,v={}){const c=C(),[op,id,z]=String(x).split("|"),i=inv(),M=mkt();
 if(!c.alive)return R("You're no longer with us.",false);if(c.age<18)return invNo("You must be 18 to invest.");if(c.prison)return invNo("You can't trade from prison.");if(S.pending)return R("Decide on the event first.",false);
 const amt=Math.floor(+v.pf1||0),cash=Math.floor(c.money);
 // Stocks, coins and funds
 if(["view","buy","sell","sellDo"].includes(op)){const a=invAsset(id);if(!a)return invNo("This one isn't traded any more.");const h=invHeld(a),fund=a.k==="fund",room=Math.max(0,INV_CAP[a.k]-(h?.v||0)),can=Math.min(cash,room),most=fund?Math.floor(can):Math.floor(can/a.p+1e-9),rd=invRead(a),w=INV_KIND[a.k];
  const facts=[...(fund?[]:[[a.k==="coin"?"Coin":"Company",a.t+(a.k==="coin"?"":" · "+INV_SECT[a.s])]]),...(fund?[]:[["Price",invPrice(a.p)]]),["Last year",pctS(invYr(a))],...(a.d?[["Dividend",a.d+"% a year"]]:[]),...(fund&&!a.ix?[["Yearly fee","1.2%"]]:[]),...(rd==null?[]:[["Your read",INV_VIEW[rd]]]),...(h?[["You own",(fund?"":unitsOf(a,h.u)+", ")+money(h.v)]]:[])],
   desc=a.s==="idx"?"A small piece of every company on the market. Cheap, simple and hard to beat.":a.s==="bond"?"A mix of safe bonds. Slow and steady.":fund&&a.ix?"Homes, offices and malls, all in one fund.":fund?"A manager picks the investments for you, mostly in "+INV_SECT[a.s].toLowerCase()+".":a.k==="coin"?"Prices follow the hype, up and down.":a.k==="penny"?"A tiny company. It could take off, and it could be gone next year.":"Buy a small piece of "+a.n+".",
   meters=a.k==="coin"?[["Trendiness",a.tr]]:fund?[["Performance",clamp(45+invYr(a)*180)]]:null,look={pic:invPic(a),art:a.a,chart:a.i,meters};
  if(op==="view"){const form=most>=1?[{id:"pf1",type:"range",label:fund?"Amount":cap(w)+"s to buy",min:1,max:most,log:true,val:Math.max(1,Math.round(most*.1)),...(fund?{}:{each:a.p})}]:null;
   return invAsk(a.n,desc,facts,[...(most>=1?[["Buy","buy|"+a.i]]:[]),...(h?[["Sell","sell|"+a.i]]:[]),["Ask for an opinion","opinion|"+a.i],["Never mind","cancel"]],{...look,form,warn:most>=1?null:room<(fund?1:a.p)?"You own as much as anyone may buy.":`You can't afford ${fund?"this":"a single "+w} right now.`})}
  if(op==="buy"){const n=Math.min(amt,most);if(n<1)return invNo(most<1?"You can't afford this right now.":"Choose how much to buy.");const cost=fund?n:Math.min(cash,Math.round(n*a.p)||1);
   return act(0,()=>{c.money-=cost;if(a.s==="idx")invAdd(cost);else{const o=i.own[a.i]||(i.own[a.i]={u:0,c:0});o.u+=fund?cost/a.p:n;o.c+=cost}return invDone("Bought",fund?`You put ${money(cost)} into the ${a.n}.`:`You bought ${unitsOf(a,n)} ${a.k==="coin"?"of":"in"} ${a.n} for ${money(cost)}.`)})}
  if(!h)return invNo("You don't own any.");const top=fund?h.v:Math.floor(h.u+1e-9),part=top<1;
  if(op==="sell")return invAsk("Sell "+a.n,`You own ${fund?money(h.v):unitsOf(a,h.u)+" worth "+money(h.v)}.`,[["You paid",money(h.c)],[h.v>=h.c?"Profit":"Loss",money(Math.abs(h.v-h.c))],["Tax if you sell it all",money(invTax(h.v,h.c,1))],...(rd==null?[]:[["Your read",INV_VIEW[rd]]])],[["Sell","sellDo|"+a.i],["Never mind","cancel"]],{...look,form:part?null:[{id:"pf1",type:"range",label:fund?"Amount":cap(w)+"s to sell",min:1,max:top,log:true,val:top,...(fund?{}:{each:a.p})}]});
  const n=part?top:Math.min(amt,top);if(!part&&n<1)return invNo("Choose how much to sell.");const all=part||n>=top,k=all?1:fund?n/h.v:n/h.u,got=Math.round(h.v*k),paid=h.c*k,tax=invTax(got,paid);
  return act(0,()=>{c.money+=got-tax;if(a.s==="idx"){c.invest=all?0:Math.max(0,c.invest-got);i.base=all?0:i.base-paid}else if(all)delete i.own[a.i];else{i.own[a.i].u*=1-k;i.own[a.i].c-=paid}
   if(got>=paid*10&&got>=px(1000))tally("tenbag");const g=Math.round(got-paid);return invDone(g>=0?"Sold":"Sold at a loss",`You sold ${fund?money(got)+" of the "+a.n:(part?"the last":unitsOf(a,n))+" "+(a.k==="coin"?"of":"in")+" "+a.n+" for "+money(got)}. That's a ${g>=0?"profit":"loss"} of ${money(Math.abs(g))}${tax?`, with ${money(tax)} in tax`:""}.`,g>=0?"yes":"no")})}
 // Bonds
 if(op==="bond"||op==="bondDo"){const b=invBond(id);if(!b)return invNo("That bond is no longer on offer.");const min=100,max=Math.min(cash,1e10);if(max<min)return invNo("Bonds start at "+money(min)+".");
  if(op==="bond")return invAsk(bondName(b),"You lend them money. They pay interest every year and give it all back at the end, unless they go broke first.",[["Length",b.left+" years"],["Interest",b.cp.toFixed(1)+"% a year"],["Safety",INV_RATE[b.q]]],[["Buy","bondDo|"+b.i],["Never mind","cancel"]],{pic:bondPic(b),art:b.a,form:[{id:"pf1",type:"range",label:"Amount",min,max,log:true,val:Math.max(min,Math.round(max*.1))}]});
  if(amt<min)return invNo("Bonds start at "+money(min)+".");const n=Math.min(amt,max);return act(0,()=>{c.money-=n;i.bonds.push({i:"h"+M.id++,n:b.n,f:b.f,a:b.a,left:b.left,q:b.q,cp:b.cp,amt:n,c:n,len:b.left});return invDone("Bought",`You lent ${money(n)} to ${bondWho(b)} for ${b.left} years at ${b.cp.toFixed(1)}%.`)})}
 if(op==="mine"||op==="mineDo"){const b=i.bonds.find(q=>q.i===id);if(!b)return invNo("That bond is already gone.");const val=bondVal(b);
  if(op==="mine")return invAsk(bondName(b),"Keep it and you get everything back at the end. Sell early and you get today's price, which falls when interest rates rise.",[["You lent",money(b.amt)],["Interest",money(b.amt*b.cp/100)+" a year"],["Years left",b.left],["Safety",INV_RATE[b.q]],["Today's price",money(val)]],[["Sell now","mineDo|"+b.i],["Keep it","cancel"]],{pic:bondPic(b),art:b.a});
  const tax=invTax(val,b.c);return act(0,()=>{c.money+=val-tax;i.bonds=i.bonds.filter(q=>q!==b);return invDone("Sold",`You sold your ${b.n} bond for ${money(val)}${tax?`, with ${money(tax)} in tax`:""}.`)})}
 // Somebody else's opinion
 if(op==="opinion"){const a=id?invAsset(id):null,L=invPeople(),A=i.adv;if(!L.length&&!A)return invNo("There's nobody around to ask.");return invAsk("Opinion",`Whose opinion will you ask about ${a?a.n:"the market"}?`,[],[["Ask them","ask|"+(a?a.i:"")],...(a?[["Back","view|"+a.i]]:[["Never mind","cancel"]])],{art:"chat_bubbles",form:[{type:"select",id:"who",label:"Pick your person",opts:[...(A?[["adv",advName(A)+" (Advisor)"]]:[]),...L.map(p=>[p.id,p.first+" ("+relLabel(p)+")"])],val:A?"adv":L[0].id}]})}
 if(op==="ask"){const a=id?invAsset(id):null,A=v.who==="adv"?i.adv:null,p=A?{...A.p,close:60,smarts:A.skill}:invPeople().find(q=>q.id===v.who);if(!p)return invNo("They're not around.");const back=a?[["Back to "+a.n,"view|"+a.i]]:[["OK","cancel"]],who={name:p.first+" "+(p.last||""),rel:A?"Advisor":relLabel(p)};
  if(p.close<20)return invAsk("Opinion",`${p.first} doesn't want to talk to you, let alone about money.`,[],back,{who,art:"chat_bubbles"});
  const acc=A?.45+A.skill*.0045:p.age<13?.34:.34+(p.smarts??50)*.0035+(/bank|broker|econom|account|financ/i.test(p.occ||"")?.2:0),g=invGuess(a?a.o:M.o,acc,p.id+"|"+(a?a.i:"all"));
  if(!A&&!yrCount("invask"+p.id)){yrBump("invask"+p.id);closer(p.id,1)}
  return invAsk("Opinion",`${p.first} thinks about it. ${invSay(p,g,a?a.n:"the market")}`,[[A?"Experience":"Smarts",A?A.yrs+" years":Math.round(p.smarts??50)+"/100"]],back,{who,art:"chat_bubbles"})}
 // The advisor
 if(op==="adv"){const A=i.adv;if(A)return invAsk("Financial Advisor",A.bal?`${advName(A)} looks after ${money(A.bal)} for you.`:`${advName(A)} is waiting for you to hand over some money to invest.`,[["Experience",A.yrs+" years"],["Commission",A.cut+"% of profits"],["You put in",money(A.put)],[A.bal>=A.put?"Profit":"Loss",money(Math.abs(A.bal-A.put))]],[...(cash>=1?[["Hand over money","advPut"]]:[]),...(A.bal?[["Take money out","advOut"]]:[]),["What should I buy?","advTip"],["Let "+advHer(A)+" go","advFire"],["Never mind","cancel"]],{who:{name:advName(A),rel:"Advisor"},art:"job_financial_advisor",meters:[["Reputation",A.rep]]});
  if(id==="next"||!i.cand){if(yrCount("advlook")>=6)return invNo("You've met every advisor in town this year. Try again next year.");yrBump("advlook");i.cand=advNew(z);save_()}
  const A2=i.cand,sus=A2.crook&&invKnow()>=60;return invAsk("Financial Advisor",`${advName(A2)} would like to invest your money for you. ${cap(advShe(A2))} says ${A2.crook?`${advShe(A2)} has never had a losing year`:pick2(A2.p,[`good investing is mostly patience`,`${advShe(A2)} treats every client's money like ${advShe(A2)==="he"?"his":"her"} own`,`${advShe(A2)} always beats a savings account`])}.`,[["Age",A2.p.age],["Experience",A2.yrs+(A2.yrs===1?" year":" years")],["Commission",A2.cut+"% of profits"],["Past clients",list(A2.past)]],[["Hire "+advHer(A2),"advHire"],...(A2.hag?[]:[["Haggle","advHag"]]),["Look for someone else","adv|next"],["Never mind","cancel"]],{who:{name:advName(A2),rel:"Advisor"},art:"job_financial_advisor",meters:[["Reputation",A2.rep]],warn:sus?"No honest advisor wins every single year.":null})}
 if(op==="advHag"){const a=i.cand;if(!a||a.hag)return invAction("adv");a.hag=1;const n=ch(Math.max(.15,Math.min(.85,.45+.4*edge("charm"))))?Math.max(1,Math.round(a.cut*.25)):0;a.cut=Math.max(3,a.cut-n);return invAsk("Financial Advisor",n?`${a.p.first} laughs and agrees to ${a.cut}%.`:`${a.p.first} smiles politely. The commission stays at ${a.cut}%.`,[],[["Back","adv"]],{who:{name:advName(a),rel:"Advisor"},art:"handshake"})}
 if(op==="advHire"){if(!i.cand||i.adv)return invNo("There's nobody to hire.");return act(0,()=>{i.adv=i.cand;i.cand=null;return invDone("Hired",`${advName(i.adv)} is now your financial advisor. Hand over some money when you're ready.`)})}
 const A=i.adv;if(!A)return invNo("You don't have an advisor.");const whoA={who:{name:advName(A),rel:"Advisor"},art:"job_financial_advisor"};
 if(op==="advPut")return cash<1?invNo("You have no cash to hand over."):invAsk("Hand Over Money",`How much should ${A.p.first} invest for you?`,[["With "+A.p.first+" now",money(A.bal)]],[["Hand it over","advPutDo"],["Never mind","cancel"]],{...whoA,form:[{id:"pf1",type:"range",label:"Amount",min:1,max:cash,log:true,val:Math.max(1,Math.round(cash*.1))}]});
 if(op==="advPutDo"){const n=Math.min(cash,amt);if(n<1)return invNo("Choose an amount.");return act(0,()=>{c.money-=n;A.bal+=n;A.put+=n;return invDone("Money handed over",`You gave ${advName(A)} ${money(n)} to invest.`)})}
 if(op==="advOut")return A.bal<1?invNo("There's nothing to take out."):invAsk("Take Money Out",`${A.p.first} has ${money(A.bal)} of yours.`,[["Tax if you take it all",money(invTax(A.bal,A.put,1))]],[["Take it","advOutDo"],["Never mind","cancel"]],{...whoA,form:[{id:"pf1",type:"range",label:"Amount",min:1,max:Math.floor(A.bal),log:true,val:Math.floor(A.bal)}]});
 if(op==="advOutDo"||op==="advFireDo"){const n=op==="advFireDo"?A.bal:Math.min(Math.floor(A.bal),amt);if(op==="advOutDo"&&n<1)return invNo("Choose an amount.");return act(0,()=>{const k=A.bal?n/A.bal:0,paid=A.put*k,tax=invTax(n,paid);c.money+=n-tax;A.bal-=n;A.put-=paid;if(op==="advFireDo")i.adv=null;const m=n?`${op==="advFireDo"?`You let ${advName(A)} go and got back`:`${advName(A)} paid you`} ${money(n)}${tax?`, with ${money(tax)} in tax`:""}.`:`You let ${advName(A)} go.`;return invDone(op==="advFireDo"?"Let go":"Paid out",m)})}
 if(op==="advFire")return invAsk("Let "+advHer(A)+" go?",A.bal?`${advName(A)} will pay back your ${money(A.bal)}.`:`${advName(A)} has none of your money right now.`,A.bal?[["Tax on the profit",money(invTax(A.bal,A.put,1))]]:[],[["Let "+advHer(A)+" go","advFireDo"],["Never mind","cancel"]],whoA);
 if(op==="advTip"){if(i.tipY!==M.y){const L=shuffled(M.L.filter(a=>a.k!=="fund")).slice(0,2+Math.round(A.skill/18));i.tip=L.sort((x,y)=>y.o-x.o)[0].i;i.tipY=M.y}const a=invAsset(i.tip);if(!a)return invNo(A.p.first+" has nothing for you this year.");return invAsk("A Tip",`"If it were my money, I'd look at ${a.n}." Tips are guesses, even good ones.`,[["Type",{stock:"Stock",penny:"Penny stock",coin:"Crypto"}[a.k]],["Price",invPrice(a.p)]],[["Look at "+a.n,"view|"+a.i],["Never mind","cancel"]],whoA)}
 return invNo("Pick something from the list.")}
const save_=()=>{if(typeof save==="function")save()};
const bondWho=b=>b.f?(/^(United|Netherlands)/.test(b.f)?"the ":"")+b.f:b.n,bondName=b=>b.f?b.f+" Bond":b.n+" Bond";

// ----- Pictures: a coin with the ticker on it, and a bond certificate with the flag -----
const svgUrl=s=>"data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 88">'+s+"</svg>");
const coinPic=a=>svgUrl(`<circle cx="44" cy="46" r="40" fill="#0005"/><circle cx="44" cy="43" r="40" fill="${a.col}"/><circle cx="44" cy="43" r="40" fill="none" stroke="#0004" stroke-width="3"/><circle cx="44" cy="43" r="31" fill="#fff3" stroke="#0003" stroke-width="2.5"/><path d="M18 30a30 30 0 0 1 24-17" stroke="#fffa" stroke-width="5" fill="none" stroke-linecap="round"/><text x="44" y="51" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="${a.t.length>3?20:24}" fill="#1c2430">${a.t}</text>`);
const flagPic=f=>svgUrl(`<rect x="6" y="12" width="76" height="64" rx="7" fill="#F6E7C1" stroke="#B98A3C" stroke-width="4"/><rect x="13" y="19" width="62" height="50" rx="3" fill="none" stroke="#D9B86A" stroke-width="2"/><text x="44" y="53" text-anchor="middle" font-size="32">${flagOf(f)}</text><path d="M24 62h28" stroke="#B98A3C" stroke-width="3" stroke-linecap="round"/><circle cx="65" cy="63" r="8" fill="#D94F3D"/>`);
const invPic=a=>a.k==="coin"?coinPic(a):null,bondPic=b=>b.f?flagPic(b.f):null;
/** Five years of prices as a shaded line. Years are real; the wiggle between them is drawn from the investment's own number, so it never changes. */
function invChart(a){const H=a.h,n=8,P=[];for(let y=0;y<H.length-1;y++){let w=0;for(let s=0;s<n;s++){const f=s/n,e=(invHash(a.i+"|"+H[y]+"|"+s)-.5)*Math.min(.5,(a.v||.1)*.9)*(s?Math.sin(Math.PI*f):0);P.push(Math.max(0,H[y]+(H[y+1]-H[y])*f)*(1+e))}}P.push(H.at(-1));
 const W=300,h=92,L=52,mx=Math.max(...P)*1.06,x=j=>L+j/(P.length-1||1)*(W-L-4),y=v=>6+(1-v/mx)*(h-14),up=H.at(-1)>=H[0],col=up?"#3FB573":"#F0604A",lab=v=>!v?"$0":v>=1000?moneyShort(v):v>=10?"$"+Math.round(v):"$"+v.toFixed(v<.1?3:2),line=P.map((v,j)=>x(j).toFixed(1)+" "+y(v).toFixed(1)).join("L");
 return`<div class="ichart"><b>${H.length-1}-Year Performance</b><svg viewBox="0 0 ${W} ${h+4}" role="img" aria-label="${up?"Up":"Down"} over ${H.length-1} years">${[1,.5,0].map(k=>`<line x1="${L}" x2="${W-4}" y1="${y(mx/1.06*k)}" y2="${y(mx/1.06*k)}" stroke="#ffffff1f"/><text x="${L-5}" y="${y(mx/1.06*k)+3.5}" text-anchor="end">${lab(mx/1.06*k)}</text>`).join("")}<path d="M${line}L${x(P.length-1)} ${y(0)}L${L} ${y(0)}Z" fill="${col}55"/><path d="M${line}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linejoin="round"/>${H.map((_,j)=>`<line x1="${x(j*n)}" x2="${x(j*n)}" y1="${y(0)}" y2="${y(0)+4}" stroke="#fff9"/>`).join("")}</svg></div>`}
