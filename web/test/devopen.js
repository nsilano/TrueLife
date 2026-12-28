// The dev console's groups start closed. Open the one holding `sel` before clicking or choosing it.
module.exports=(page,sel)=>page.evaluate(sel=>{const g=document.querySelector(sel)?.closest("#dev .dvgrp");if(g&&!g.classList.contains("on"))g.querySelector(".dvt").click()},sel);
