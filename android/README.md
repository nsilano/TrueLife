# TrueLife for Android

The app is a small Android shell around the web game. Every build packs the current `web/src` and `web/content` into the app, so **a change to the web game needs no Android work**. Everything runs offline; the app doesn't ask for internet access.

| Path | What it is |
|---|---|
| `app/src/main/java/.../MainActivity.kt` | Opens the packed game, pads it clear of the system bars and keyboard, passes Back to the page |
| `page/android.js` | Added to the game only on Android: decides which on-screen button Back presses |
| `page/saves.js`, `SaveStore.kt` | Keep the saved life in the app's files |
| `tools/build_page.py` | Makes the Android page from the web source (uses `web/build.py`), with the fonts from `TrueLife/Resources/Fonts` |
| `test/page.js` | Quick check in desktop Chromium at four phone sizes: `node android/test/page.js` |
| `test/screens.js` | Opens every menu and popup in seven kinds of life at five sizes and fails if one doesn't fit: `node android/test/screens.js [seed]`, about 75 seconds |
| `app/src/androidTest/` | Plays the app in an Android emulator |

Build: `cd android && ./gradlew assembleDebug` (needs Python 3, Java 17 and the Android SDK), or open `android/` in Android Studio. GitHub builds and tests every push: `.github/workflows/android-build.yml`. The installable app is that run's `TrueLife-debug-apk` file.

**When adding a popup to the web game:** give its way out a `pclose` button or a button labelled Back, Cancel, Never mind, Got it or OK. Back finds those by itself. A popup without one is treated as a choice the player must make.

## Batches
1. **App shell** (done): packed game, fonts, icon, Back, system bars, build and emulator check.
2. **Saves** (done): kept in the app's own files instead of browser storage, compressed, safe if the app is killed; new save data must use `localStorage` getItem, setItem or removeItem with a key that starts with `truelife.`; included in Android's backup.
3. **Screens** (done): every menu and popup opened at five sizes from 320×520 to 600×912; popups taller than the screen shrink to fit (`fitPop` in `web/src/ui.js`); phones with an old WebView are asked to update it. Text size follows the game, not the phone's large-text setting.
4. **Feel and speed** (done): slowed to a sixth of desktop speed, to stand in for a cheap phone, the game starts in 1.1 to 2.4 seconds, a year takes 0.1 to 0.2 seconds even at age 95, and menus open in 0.05 to 0.2 seconds. The game's own vibration when you get hit works. Still to do on a real phone: how it feels in the hand.
5. **Google Play** (started): the release build is made on every push, unsigned, with the DEV console hidden. Left: permanent app ID (still `com.example.truelife`), signing, placeholder car, plane and social app names replaced, store page, privacy form.
