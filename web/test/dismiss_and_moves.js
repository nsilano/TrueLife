// Shared purchase-prompt presentation and learned move names.
const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");
const html=fs.readFileSync(__dirname+"/../dist/index.html","utf8");
vm.runInNewContext(html.slice(html.indexOf("const CONTENT = "),html.indexOf("// ---------- Save ----------"))+`
newLife("Test","Actor","female",{country:"United States"});S.pending=null;
const c=C();c.age=25;c.money=1000000;c.actor={skill:100,renown:50,credits:[],agent:null,show:{title:"Test Series",genre:"Comedy",studio:"Test",part:"Actor",role:"Regular",season:2,episodes:10,rate:1000,cut:8,pop:80,perf:80,script:80,cast:[]}};
const check=(b,expected,automatic)=>{assert.deepEqual(promptButtons(b).map(x=>x[0]),expected);assert.equal(promptAutoClose(b),automatic)};
check(actorAction("details").ask,["Back"],false);
check(actorAction("press").ask,["Do it","Never mind"],false);
check(actorAction("quit").ask,["Leave production","Never mind"],false);
check({buttons:[["Buy","cash"]]},["Buy"],true);
check({buttons:[["Go to the ER","test|100"],["Cancel","cancel"]]},["Go to the ER","Never mind"],false);
check({buttons:[["Got it","cancel"]]},["Got it"],false);
check({buttons:[["Back","cancel"],["Never mind","cancel"]]},["Back"],false);
check({buttons:[["Accept","yes"],["Decline","no"]],noclose:true},["Accept","Decline"],false);
check({buttons:[["Request 1%","share1|film"],["Back to contract","view|film"]],noclose:true},["Request 1%","Back to contract"],false);
const choices={buttons:[["Buy ticket","1"],["Never mind","0"]],noclose:true};check(choices,["Buy ticket","Never mind"],false);assert.equal(promptButtons(choices)[1][1],"0");
check({buttons:[["Save","save"],["Never mind","cancel|thing|"]]},["Save","Never mind"],false);
assert.deepEqual(allMoves().map(fightMoveLabel),["Jab","Punch","Kick"]);
c.mart=Object.fromEntries(Object.keys(MARTIAL).map(k=>[k,330]));
const moves=allMoves(),labels=moves.map(fightMoveLabel);
assert.equal(moves.length,57);assert.equal(new Set(labels).size,57);
for(const m of moves)assert.equal(fightMoveLabel(m),m.style?m.name+" ("+MARTIAL[m.style].name+")":m.name);
assert(labels.includes("Armbar (Jiu-Jitsu)"));assert(labels.includes("Jab (Boxing)"));
assert(moves.some(m=>m.key==="jiujitsu|Armbar"&&m.name==="Armbar"));
console.log("PASS dismissal buttons, explicit action routing, all trained move labels and unchanged move IDs");
`,{console,assert,Math,JSON});
