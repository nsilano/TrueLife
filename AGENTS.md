# TrueLife: rules for every AI agent (Claude, ChatGPT/Codex, or anyone else)

This project is built by more than one AI, taking turns. The owner switches between Claude (Claude Code) and ChatGPT (Codex), and sometimes runs both at the same time.

This file is the shared memory. Read all of it before you change anything. `CLAUDE.md` points here, so both agents follow the same rules.

## 1. Start of every session: pick up where the last agent left off
1. Read the **Handoff** block at the top of `CHANGELOG.md`. It says what state the game is in, what is half-done, what is broken and what to do next.
2. Read the newest changelog entry under it, to see exactly what was changed last and in which files.
3. Run `git log --oneline -15` and `git status` to see recent commits and any uncommitted work.
4. Pull the working branch before you start, because the other agent may have pushed since.

## 2. Changelog rule (mandatory, every push, no exceptions)
Before **every** push to GitHub, update `CHANGELOG.md` in the **same commit**. The changelog is how the next agent knows where we left off, so it must be detailed and always in the same format.

### 2a. Update the Handoff block (top of the file)
Rewrite it so it is true **after** your push. Keep these exact headings:

```
## Handoff (keep this block current; rewrite it on every push)
_Last updated: YYYY-MM-DD by <Claude | ChatGPT> · branch `<branch>` · commit after this push: see `git log -1`_

### State of the game right now
- One line per major system that is working. Say "web only" or "web + Swift".
### In progress / half-done
- Anything started but not finished: what is done, what is missing, and which files.
### Known bugs and failing tests
- Each one with the file and test name. Say if it existed before your change.
### Next steps (in priority order)
1. What the owner asked for that isn't done yet, then everything else.
### Owner's standing requests and preferences
- Things the owner told us that apply from now on: style, wording, what to avoid.
```

### 2b. Add a new entry below the Handoff block
Put it at the top of the entries, under `## [Unreleased]` until a release is cut. Use this exact template and fill in every heading. Write "None" if a heading doesn't apply; never delete it.

```
### <Added | Changed | Fixed | Removed> (<short plain-English title>) – YYYY-MM-DD, <Claude | ChatGPT>
**What the owner asked for:** the request in one or two sentences, in their words where possible.

**What changed for the player:**
- Every visible change: screens, buttons, prompts, numbers (odds, money, ranges), text.
- Give exact values (e.g. "respect −12 to −20", "10% chance a year"), so the other engine can match them.

**How it works (code):**
- Web: file → functions added or changed, and what each does.
- Swift: file → functions added or changed, and what each does.
- New data, save fields or JSON tables, and any migration for old saves.

**Web ↔ Swift parity:** Done in both / web only (Swift TODO: …) / Swift only.

**Tests:** new or changed test files, what they check, and the result (pass/fail). Say plainly that Swift was not compiled if you couldn't run `swift test`.

**Files touched:** the full list of paths.

**Not done / follow-ups:** anything left over, or "None".
```

Also log tooling, process and documentation changes (like this file) the same way.

## 3. Project layout
- `TrueLife/Core/` is the **Swift game engine**: plain Swift with no UI, built as the `LifeSimCore` package (`Package.swift`) and tested with `swift test` (`Tests/LifeSimCoreTests/CoreTests.swift`). This is the real game, which is going to the iPhone App Store via TestFlight.
- `TrueLife/Views/`, `App/` and `Theme/` hold the SwiftUI app. The Xcode project uses folder-synced groups, so new files are picked up automatically.
- `TrueLife/Resources/Content/` holds the JSON game content (events, jobs, `world.json`).
- `web/` is the **web version**. It is kept in sync with Swift and is what the owner plays and tests right now.
  - `web/src/*.js` is the source. `web/src/shell.html` holds the page and CSS.
  - `python3 web/build.py` concatenates everything into `web/dist/index.html` (committed). Run it after every web change.
  - `web/content/` holds the events and jobs JSON. Copy changes to `TrueLife/Resources/Content/`.
  - Static tables are exported with `node web/tools/export_world.js TrueLife/Resources/Content/world.json`. The path argument is required.
  - The web file order is fixed in `web/build.py` (`ENGINE` list), and many tests hard-code it, so put new code in an existing file rather than adding a new `.js` file.
- `web/test/*.js` are Playwright tests. Run one with `cd web && SHOT_DIR=/tmp node test/<name>.js`. Each prints PASS/FAIL lines.
- `android/` is the **Android app**: a shell that packs the current web game at build time, so web changes need no Android port. Read `android/README.md` before adding a new kind of popup.
- `ICONS_NEEDED.md` and `ICON_LIST.md` track icon art that still needs drawing.

## 4. Workflow rule: web first, then Swift
- **iPhone is on hold (owner, 2026-12-28):** build on web only and add what Swift still needs to `IPHONE_BACKLOG.md` until the owner asks for the next iPhone batch.
- Build each feature in the **web version first**, make it fully work, and test it with Playwright.
- Then **port it to Swift** with the same numbers, odds, text and flow. Big features must exist in both. If you can't port something yet, write that down under "Not done" and in the Handoff block.
- Keep the two engines in step. A function in `web/src/actions.js` should have a Swift twin with the same name where possible, usually in `TrueLife/Core/Actions.swift` or a topic file (e.g. `Justice.swift`, `PrisonLife.swift`, `CrimeForms.swift`).
- If you can't compile Swift (no Xcode or Swift toolchain), say so in the changelog. Claude's cloud container has no Swift, so Swift code from Claude sessions has **not been compiled** until someone runs `swift test` or builds in Xcode.

## 5. Coding style (match what's already there; don't reformat)
Two agents write here, so consistency matters more than personal taste. Copy the style of the surrounding code, and never reformat or restyle code you didn't need to change.

**Web (`web/src`):**
- Plain JavaScript in one global scope: no modules, frameworks, build tools or npm dependencies in the game.
- Compact, dense lines, the same as the existing code. Short helpers are used everywhere:
  - Random and math: `ri(a,b)` (random int), `ch(p)` (chance), `pick(arr)`, `clamp(x)`.
  - State: `C()` (current character), `S` (game state), `add(stat,n)`.
  - Results: `R(text, ok, modal, {title,tone})`.
  - UI: `li({...})` rows, `push(screenId,arg)`, `out(result)`, `act(energy,fn)`, `renderMain()`.
- Every tappable row needs an `a:` action name with a matching handler in the `H` map in `web/src/ui.js`. A row whose handler is missing silently does nothing, which is exactly how the prison buttons broke once. Add a Playwright test that **taps** new rows; don't just call the engine.
- Prompts (popups) must fit a 375×667 screen without scrolling. Menus may scroll.
- Money is formatted with `money()` (always `$`). A display pass converts it to the player's local currency.

**Swift (`TrueLife/Core`):**
- The engine is the `Game` class, split across files with `extension Game`.
- Use the existing helpers: `ri`, `ch`, `pickS`, `clamp`, `add`, `R(...)`, `T("TABLE")` (JSON tables from `world.json`), `editPrison {}`, `yrLimit`, and `setVerdict(...)`.
- New save fields must be optional, or have defaults, so old saves still load.
- Add a unit test in `Tests/LifeSimCoreTests/CoreTests.swift` for new engine logic.

## 6. Content rules
- **All game text, names and art must be original.** Genre mechanics are fine, but never copy another game's names, text, characters or art (BitLife included: owner screenshots of other games are layout references only).
- **Temporary exception (owner request):** real car makes and models are placeholders (`CAR_LOW`, `CAR_HIGH`, `CAR_SPORT` in `web/src/market.js`). Replace them before release.
- **Same temporary exception:** real social app names are placeholders (Instagram, TikTok, Twitter, YouTube, Facebook, Snapchat in `PLATFORMS` in `web/src/extras.js` and `Game.platforms` in Swift). Call it Twitter, not X.
- **Owner exception (2026-12-21):** movie, TV and voice-acting titles in `CASTING` (`web/src/work.js`, `world.json`) are deliberate parodies of real titles (pun names such as "Top Gum"). Never use the real title itself, and keep character/cast names original.
- **Owner exception (2026-12-21):** aircraft in `PLANES` / `PLANES_LUX` (`web/src/market.js`, `world.json`) use real models (Cessna, Piper, Cirrus, Gulfstream, Boeing and so on). Same temporary placeholder status as the real car names; replace before release. Dealer names stay original.
- Sponsor brands, icons and art stay original.
- **Icons (owner, 2026-12-25, newest rule):** no button may be blank. Use the picture from the icon bank that fits best. Prefer one that is not used yet, but repeats are fine. This replaces the earlier "leave it blank" and "no repeats" rules. `web/test/art_filled.js` checks it.
- Players should never tap something and have it "just happen". Actions with a target or a risk open a prompt that explains what's about to happen and lets the player choose.

## 7. Git
### Branch policy (owner decision, 2026-12-18)
- **`claude/youthful-edison-smj6nu` is the active development branch and the source of truth.** It is far ahead of `main`. Never start work from `main` or from any other branch: you would be working from outdated code.
- **`main` is for the stable, working version only.** Nothing is merged into `main` until ChatGPT has reviewed the development branch and the owner approves the merge.
- When it is merged, use a normal merge. **Never squash, rebase or rewrite the existing commit history.**
- Both agents commit to the development branch. Run `git pull` before starting and before pushing, so you never overwrite the other agent's work.

### General
- Work on the development branch above unless the owner names a different branch.
- Never force-push and never rewrite history. If a push is rejected, fetch and merge.
- Commit messages: a short summary line, then details.
- Don't open pull requests unless the owner asks.
- Never commit secrets.
- The playable build is GitHub Pages (see §8). Always commit the rebuilt `web/dist/index.html`.

## 8. Shared playable build: GitHub Pages (owner decision, 2026-12-18)
- **Live build:** https://nsilano.github.io/TrueLife/ . The workflow `.github/workflows/deploy-pages.yml` runs on every push to `claude/youthful-edison-smj6nu`: it runs `python3 web/build.py` and deploys `web/dist/`.
- **There are no more claude.ai artifacts and no other playable copies.** Claude no longer updates the artifact. The Pages site is the only shared test build.
- Every web change: run `python3 web/build.py`, commit the rebuilt `web/dist/index.html` together with the source, and push.
- **Pages can take about a minute to update. Don't say the live page has the change until the workflow run has succeeded.** If you can't see the run (no access to the Actions tab), say "pushed; deployment not confirmed" instead.
- End each task by telling the owner the commit hash, the URL, and a short list of what to tap to test.
- Pull before editing and before pushing, since both agents use this branch.
