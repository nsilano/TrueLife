// An old copy of the game left open picks up the newest build when the player comes back, once, without losing the life.
const {chromium}=require("playwright"),http=require("http"),fs=require("fs");
(async()=>{let f=0,html=fs.readFileSync(__dirname+"/../dist/index.html","utf8"),v=fs.readFileSync(__dirname+"/../dist/version.txt","utf8"),loads=0,down=false;const ok=(n,x)=>{console.log((x?"PASS ":"FAIL ")+n);if(!x)f++};
const srv=http.createServer((q,r)=>{if(q.url.startsWith("/version.txt")){if(down)return r.writeHead(500).end();return r.end(v)}r.writeHead(200,{"content-type":"text/html","cache-control":"max-age=600"});if(q.headers["sec-fetch-dest"]==="document")loads++;r.end(html)}).listen(0);
const b=await chromium.launch(),p=await b.newPage({viewport:{width:375,height:667}}),errs=[];p.on("pageerror",e=>errs.push(e.message));await p.goto("http://localhost:"+srv.address().port+"/");await p.waitForTimeout(500);
const back=async()=>{await p.evaluate(()=>document.dispatchEvent(new Event("visibilitychange")));await p.waitForTimeout(1200)},mine=html.match(/const BUILD="(\w+)"/)[1];
ok("the page knows its version",mine===v.trim());
await back();ok("nothing happens when it's current",loads===1);
const next="abcdef012345",old=html;html=html.replace(mine,next);v=next;
await back();ok("not while a new life is being set up",loads===1);
await p.click('[data-a="born"]');await p.waitForTimeout(500);const saved=()=>p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>{try{return JSON.parse(localStorage[k]).c?.first}catch(e){}});const c=JSON.parse(localStorage[k]).c;return c.first+c.last+c.age}),s0=await saved();
down=true;await back();ok("a missing answer changes nothing",loads===1);down=false;
await back();ok("coming back loads the new build",await p.evaluate(v=>[...document.scripts].some(x=>x.textContent.includes('const BUILD="'+v)),next));ok("the life is still there",await saved()===s0);
const m=loads;await back();ok("and only once",loads===m);const n=loads;html=old;v="111111111111";await back();await back();await back();ok("a wrong version can't cause a loop",loads-n<=1);
ok("no script errors",!errs.length);console.log(f?f+" FAILED":"ALL PASS");await b.close();srv.close();process.exit(f?1:0)})();
