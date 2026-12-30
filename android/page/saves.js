// Runs before the game, only inside the Android app. The game keeps calling localStorage as it does on the web;
// for its own keys that now means files kept by the app (SaveStore.kt), which outlive a killed or updated app
// and travel to a new phone with Android's backup.
(function () {
  const files = window.TrueLifeSaves, web = Storage.prototype;
  if (!files) return;
  const { getItem, setItem, removeItem } = web, ours = k => String(k).startsWith("truelife.");
  web.getItem = function (k) {
    if (!ours(k)) return getItem.call(this, k);
    const kept = files.load(String(k));
    return kept == null ? getItem.call(this, k) : kept; // the fallback finds a life saved before the app kept files
  };
  web.setItem = function (k, v) { ours(k) ? files.save(String(k), String(v)) : setItem.call(this, k, v) };
  web.removeItem = function (k) { if (ours(k)) files.remove(String(k)); removeItem.call(this, k) };
})();
