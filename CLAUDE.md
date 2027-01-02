# TrueLife

A text-based life simulator: you're born, tap AGE, a year happens, and you choose what to do with it. Single player, saved on the device, no server.
There are three versions: the **web game** (features are built here first; live at https://nsilano.github.io/TrueLife/), a **native iPhone app** in SwiftUI (a port of the web game), and an **Android app** (a shell that packs the web game).

The rules shared with ChatGPT (style, content, git, changelog template) are in `AGENTS.md`. Follow them:

@AGENTS.md

## Save tokens (always)
- **Build and test output: show only errors, never the full log.** Send output to a file, then filter it (commands below). If it passed, say so in one line.
- **Search for the relevant code; don't read whole large files.** `grep -n` for the function, table or section heading, then read only those lines (`sed -n '100,160p'`). Sections in `web/src` start with a `// -----` or `// =====` comment: `grep -nE '^// ?(-|=)' web/src/work.js | cut -c1-120`.
- Never open whole: `web/src/work.js` (1.6 MB), `web/src/art.js` (generated images), `web/dist/index.html` (generated), `web/src/ui.js`, `CHANGELOG.md` (read the Handoff block and the newest entry only), `world.json` (one huge line).
- Lines are long, so pipe searches through `cut -c1-200`, and leave `art.js` and `web/dist` out of them.

## Folders
| Path | What it is |
|---|---|
| `web/src/` | Web game source: plain JavaScript in one global scope, plus `shell.html` (page and CSS) |
| `web/content/` | Random events (`events_*.json`) and `jobs.json` |
| `web/dist/` | Built game that GitHub Pages serves. Never edit `index.html` or `version.txt` by hand |
| `web/test/`, `web/tools/` | Playwright tests; exporters and generators |
| `TrueLife/Core/` | iPhone game engine: `Game` class split into extensions, no UI |
| `TrueLife/Views/`, `App/`, `Theme/` | SwiftUI screens, `GameStore` (state and autosave), colors, font and motion |
| `TrueLife/Resources/Content/` | Copies of `web/content/`, and `world.json` exported from the web tables |
| `Tests/` | Swift engine tests, fixtures made from the web game, iPhone screen tour |
| `android/` | Android shell; see `android/README.md` |
| `.github/workflows/` | Pages deploy, iPhone build, Android build |

## Where each system lives
Web files are in `web/src/`, Swift files in `TrueLife/Core/`.

| System | Web | Swift |
|---|---|---|
| State, new life, aging, money, events, stat links | `engine.js` | `Game`, `Models`, `Aging`, `Factors`, `Links`, `Events`, `News` |
| Player actions, person prompts, proposals | `actions.js` | `Actions`, `PersonPrompts`, `Propose` |
| Crime, justice, prison | `actions.js` | `CrimeForms`, `Justice`, `PrisonLife` |
| Education, licenses, doctors, writing, Activities menu | `activities.js` | `Careers`, `Doctors`, `Writing`, `Menu` |
| Jobs, coworkers, school life | `activities.js`, `work.js` | `Careers`, `Work`, `School`, `SchoolLife` |
| Hired staff (pilot, finance manager and so on) | `work.js` | `Employees` |
| Homes, rentals, property manager | `work.js` | `Property`, `Rental`, `PropManager` |
| Acting | `work.js` (`CASTING`) | `Acting*`, `Actor*` |
| Movie director | `work.js` (`DIR`) | `Directing`, `DirectorScripts` |
| Judge | `work.js` (`JUD`, `jud...`) | `Judge`, `JudgeCourt` |
| Musician | `music.js` (`MUS`, `mus...`) | not ported |
| Politician | `politics.js` (`POL`, `pol...`) | not ported |
| Pro athlete | `sports.js` (`ATH`, `ath...`) | not ported |
| Music producer | `producer.js` (`PRD`, `prd...`) | not ported |
| Model | `model.js` (`MODL`, `modl...`) | not ported |
| Astronaut | `astro.js` (`AST`, `ast...`) | not ported |
| Street hustler | `street.js` (`HUS`, `hus...`) | not ported |
| Dealer | `dealer.js` (`DLR`, `dlr...`) | not ported |
| Mafia | `mafia.js` (`MOB`, `mob...`) | not ported |
| Production company | `studio.js` (`PCO`, `pco...`) | not ported |
| Business and CEO, shared parts | `work.js` (`biz...`) | `Business`, `BusinessDepth`, `BizSites`, `CareerLife` |
| Businesses with their own way to play | `work.js` (`BIZ_PLAY`, `WAY`, `MAKE`, `CINE`, `MOTOR`, `KITCH`, `TAL`, `STREAM`) | `BizPlay`, `BizWay`, `Way*`, `Cinema`, `CarMaker`, `Kitchen`, `Talent`, `Streaming*` |
| Loans, investments | `loans.js` | `Loans`, `Invest`, `InvestMenu` |
| Social media, fame, generations, gravestone, achievements | `extras.js` | `Extras`, `Fame`, `Generations`, `Grave`, `Achievements` |
| Shopping | `market.js` | `Market` |
| Fight betting, lawsuits, identity | `activities.js` (`cage...`, `sue...`, `ident...`) | not ported |
| Luxury shops, societies, nights out | `luxury.js` (`lux...`), older parts in `extras.js` and `screens2.js` | not ported |
| Meeting people, pets | `meet.js`, `pets.js` | `Meet`, `People`, `Pets` |
| Casino, horse races, martial arts | `casino.js`, `races.js`, `martial.js` | `Casino`, `Races`, `Martial` |
| Faces, icons | `engine.js`, `art_fn.js` | `Faces`, `Art` |
| Screens, taps (`H` map), saves, motion | `ui.js`, `screens2.js` | `TrueLife/Views/`, `App/GameStore.swift` |
| Developer console | `dev.js` (actions), `screens2.js` (drawer: groups and search) | `Dev` |

## Build and test
```sh
# Web: run after every web change, and commit web/dist with the source
python3 web/build.py > /tmp/build.log 2>&1 || tail -20 /tmp/build.log
# One web test (needs Playwright). Run the tests for what you changed, not all of them
(cd web && SHOT_DIR=/tmp node test/judge.js > /tmp/t.log 2>&1); echo "exit $?"; grep -E 'FAIL|Error' /tmp/t.log | cut -c1-300
# Swift engine (Mac or Linux with Swift)
swift test > /tmp/swift.log 2>&1 || grep -E 'error|failed' /tmp/swift.log | sort -u | head -40
# iPhone app (Mac with Xcode)
xcodebuild -project TrueLife.xcodeproj -scheme TrueLife -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build > /tmp/ios.log 2>&1 || grep 'error:' /tmp/ios.log | sort -u | head -40
# Android (Java 17 and the Android SDK)
(cd android && ./gradlew -q assembleDebug > /tmp/android.log 2>&1) || grep -E '^e:|error|FAILED|went wrong' /tmp/android.log | head -40
```
No Mac or Swift here? Push, and GitHub builds the iPhone app (`ios-build.yml`). Put `[tour]` in the commit message to photograph every screen. Don't call Swift code compiled until that run passes.

## Working rules
- Work only on `claude/youthful-edison-smj6nu`; `main` is far behind. `git pull` before editing and before pushing. Never force-push, and don't open a pull request unless asked.
- Every push to that branch updates the live game. Update `CHANGELOG.md` in the same commit (Handoff block and a new entry, template in `AGENTS.md` §2).
- Web first. The iPhone app catches up in batches, so list what Swift still needs in the changelog. When porting, copy changed `web/content/` files, run `node web/tools/export_world.js TrueLife/Resources/Content/world.json`, and use the same numbers and text.
