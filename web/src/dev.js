// ----- Developer console (side menu): cheats for testing. Not part of normal play. -----
function devMoney(n){const c=C();n=Math.round(+n||0);c.money+=n;return R(`${n<0?"Removed":"Added"} ${money(Math.abs(n))}. Cash is now ${money(c.money)}.`)}
function devSetMoney(n){const c=C();c.money=Math.round(+n||0);return R(`Cash set to ${money(c.money)}.`)}
function devJump(target,safe){const c=C();target=Math.min(120,Math.round(+target||0));
 if(!c.alive)return R("This life is over.",false);if(!(target>c.age))return R("Pick an age above your current age.",false);
 let n=0;while(c.alive&&c.age<target&&n<130){
  if(S.pending){const p=S.pending,o=p.choices.find(x=>x.ok);choose(o?o.i:0);S.pending=null}
  if(safe){c.st.health=Math.max(c.st.health,70);c.st.energy=100}
  ageUp();n++}
 S.pending=null;c.st.energy=Math.max(c.st.energy,60);
 return R(c.alive?`Jumped ahead to age ${c.age}.`:`You died at ${c.age} on the way.`)}
function devMaxStats(){const c=C();for(const k of["health","mood","smarts","charm","energy"])c.st[k]=100;c.fit=100;c.stress=0;return R("Stats maxed out.")}
function devEnergy(){C().st.energy=100;return R("Energy refilled.")}
function devLicense(){const c=C();c.license=true;return R("You now have a driver's license.")}
function devClearRecord(){const c=C();c.record=0;c.fugitive=false;return R("Criminal record cleared.")}
function devDiploma(){const c=C();c.ed.diploma=true;if(c.ed.stage!=="college")c.ed.stage="finished";return R("High school diploma granted.")}
function devClearEvent(){if(!S.pending)return R("No event is waiting.",false);S.pending=null;return R("Event dismissed.")}
