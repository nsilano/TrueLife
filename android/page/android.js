// Added to the web game only inside the Android app (see android/tools/build_page.py).
// The phone's Back button presses the same button a player would tap to step back.
// Returns true when something on screen handled it, false when the app should go to the background.
window.androidBack = function () {
  const shown = id => { const e = document.getElementById(id); return e && !e.hidden ? e : null };
  const tap = (root, ...selectors) => {
    for (const s of selectors) { const b = root.querySelector(s); if (b && !b.disabled) { b.click(); return true } }
    return false;
  };
  const dev = document.getElementById("dev"), modal = shown("modal"), cover = shown("cover"), page = shown("page");
  if (dev && dev.classList.contains("on") && tap(document, "#devtab")) return true;
  // A popup with no way out (an event that needs an answer) swallows Back, so a choice is never skipped.
  if (modal) {
    if (tap(modal, ".pclose", ".opt.nm", '[data-a="finclose"]', '[data-a="okmodal"]', '[data-a="caleave"]', '[data-x="cancel"]', '[data-x^="cancel|"]')) return true;
    const out = [...modal.querySelectorAll(".opt")].find(b => !b.disabled && /^(Back|Cancel|Never mind|Got it|OK)$/i.test(b.textContent.trim()));
    if (out) out.click();
    return true;
  }
  if (cover) return tap(cover, '[data-a="heirback"]', '[data-a="cancelSetup"]');
  if (page) return tap(page, "#pgb");
  return false;
};

// Small phones and split screen: a popup taller than the screen shrinks until all of its buttons show.
// The keyboard can leave very little room, so past a point the popup scrolls instead of getting unreadable.
(function () {
  const wrap = document.getElementById("modal"), box = document.getElementById("mdl");
  const fit = () => {
    box.style.zoom = "";
    const room = innerHeight - 16, tall = box.offsetHeight;
    if (!wrap.hidden && tall > room) box.style.zoom = Math.max(.6, room / tall).toFixed(3);
  };
  new MutationObserver(fit).observe(wrap, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class", "hidden"] });
  addEventListener("resize", fit);
  document.fonts.ready.then(fit);
  fit();
})();
