// The number of staff stays where the player put it, year after year, unless places close.
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667}}),errs=[];p.on("pageerror",e=>errs.push(e.message));
const dir=process.env.SHOT_DIR||"/tmp",h=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),i=h.lastIndexOf("}");fs.writeFileSync(dir+"/staff.html",h.slice(0,i)+";window.T={ev:x=>eval(x)}"+h.slice(i));
await p.goto("file://"+dir+"/staff.html");await p.click('[data-a="born"]');await p.waitForTimeout(200);
let f=0;const ok=(n,v,x)=>{console.log((v?"PASS ":"FAIL ")+n+(v||x==null?"":" "+JSON.stringify(x).slice(0,600)));if(!v)f++},ev=x=>p.evaluate(x=>T.ev(x),x);
const r=await ev(`(()=>{const bad=[];for(const id of Object.keys(BIZ_PLAY)){C().age=25;C().money=9e8;C().alive=true;S.pending=null;S.pq=[];devBizOpen(id);const b=C().biz;b.capital=bizK(b)*50;
 if(bizRoom(b))bizHire(b,bizRoom(b));const set=bizHeads(b),locs=b.locs;
 for(let y=0;y<12&&C().biz===b;y++){C().yr.uses={};C().age++;for(const s of b.staff)if(y%3===0)s.morale=5;if(b.capital<bizK(b))b.capital=bizK(b)*50;bizYear();S.pending=null;S.pq=[];if(C().biz!==b)break;if(b.locs<locs)break;if(bizHeads(b)!==set){bad.push([id,set,bizHeads(b),y]);break}}}return bad})()`);
ok("every business keeps its staff number for 12 years, through quitting",!r.length,r.slice(0,8));
// An AI company from a save that never stored a head count: it is fixed when it loads.
const k=await ev(`(()=>{C().age=30;devBizOpen("ai");const b=C().biz;b.capital=1e10;b.play.peak=aiK(b)*40;delete b.crew;save();S=null;S=load();const c=C().biz,set=bizHeads(c);c.play.peak=0;const same=bizHeads(c)===set;c.play.peak=aiK(c)*400;return[set,same,bizHeads(c),bizHeadsText(c)]})()`);
ok("an old save keeps one number, and says how many are needed",k[1]&&k[2]===k[0]&&/you have [\d,]+, need [\d,]+/.test(k[3]),k);
ok("no page errors",!errs.length,errs.slice(0,3));await b.close();console.log(f?f+" FAILED":"ALL PASS")})();
