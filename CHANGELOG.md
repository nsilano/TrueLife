# Changelog

Everything that has changed in TrueLife, newest first. **Rule:** every push to GitHub adds an entry here covering everything changed in the whole conversation since the previous entry (see `CLAUDE.md`).

## [Unreleased] – Swift app brought up to date with the web game (first full Swift build)

### Swift app (iOS)
- **Core rewritten as a faithful port of the web engine.** Same rules, same RNG (mulberry32), same numbers, so the iPhone app and the artifact play alike. Static tables (names, 26 countries with real cities, conditions, homes, programs, stores, gigs, crimes…) load from `TrueLife/Resources/Content/world.json`, generated from the web source by `web/tools/export_world.js`.
- New Core files: `JSON`, `Rng`, `Models`, `Content`, `Game`, `Factors`, `Aging`, `Events`, `Actions`, `People`, `Careers`, `Extras`, `Market`, `Meet`, `Menu`.
- New SwiftUI layer: main screen with log and stat bars, bottom bar with the AGE button, full-page menus for Occupation, Assets, Relationships, Activities and Me, event popups styled after the reference (banner, icon, blue buttons, "Surprise me!"), result popups, death summary, and a new-life screen with country, city/town and family-wealth pickers.
- Unit tests: content loads, country/city/wealth honoured, save round-trip, no income for toddlers, no "heart attack" for kids, funny rejection for unqualified applicants, and a 150-life fuzz run (average age at death 78, matching the web build).
- **Not yet compiled on a Mac.** The Core is verified with `swift test` on Linux; the SwiftUI views have not been built in Xcode yet, so expect a few compile fixes on first build.
- "Try Anything" (free-text actions judged by Claude) is web-only for now.

### Process
- Added this changelog and the standing rule in `CLAUDE.md`.

## Web artifact v6 (published to the artifact, source in `web/`)
- **Birth setup:** choose country (26), city/town and family wealth when starting a life.
- **Moving:** relocate within your country ($3,000) or emigrate ($15,000, 18+, a record can get you refused; friends and parents fade).
- **Death logic:** causes of death are age-appropriate (no heart attack at 14). Kids: rare illness, bicycle or drowning accident. Teens/young adults: car or freak accident, sports injury. Heart attacks and strokes from 40.
- **Kid money:** toddlers earn nothing. Ages 6–17 get an allowance only from a parent you're close to, sized to family wealth. The yearly log now says where money came from and went.
- **Parent labels:** first mention in an event reads "your mother Sara…".
- **Event popups:** every random event has a title, a category banner, a placeholder icon, a "What will you do?" line, blue buttons and a "Surprise me!" link, sized to match the reference image.
- Added `ICON_LIST.md` section 26 for event icons.

## Web artifact v5
- **Fight scene** (train, three match tiers, ranks, purses), **special careers**, **social media** (followers, sponsorships, viral/cancel events), **fast-track degrees**; Education rows hide their requirements.
- **Icon list** (`ICON_LIST.md`, 317 icons in 25 sections) for houses, cars, jewelry and everything else.

## Web artifact v4
- **Shopping:** 13 stores — low-end and high-end car dealers, fine and costume jewelry, music, bikes, standard and luxury real estate, aircraft, helicopters, boats. Yearly stock with condition, age, mileage and price.
- **Properties** with their own conditions, prices, beds/baths, mortgages, rent, upkeep and renovation; vehicles in a garage/hangar (a pilot's license is required for aircraft).
- **Occupation menu:** 134 jobs across sectors, part-time jobs, freelance gigs (small cash, no commitment), recruiter, military, education programs.
- Love-interest and friend encounters gained more choices (5 and 4).

## Web artifact v3
- **BitLife-style menus:** full-page screens for Occupation, Assets, Relationships, Activities and Me, with sub-menus, instead of a text box at the bottom.
- **Real-life gating:** jobs and programs need the right degrees, licenses, experience, charm, fitness or a clean record. Applying without qualifying shows a funny "Rejected" popup; requirements are no longer listed under the jobs.
- **Popups for actions:** every activity shows an outcome popup (title, text, stat changes, money) like the gym "Pure gains" reference.
- **Organic relationships:** no "make a friend" button; love interests and friends turn up randomly after activities and each year (gym, parties, school, work…).
- UI polish pass (richer colors, depth, animations).

## Web artifact v2
- **Causal stats:** health, mood, smarts, charm, fitness, stress and energy move toward targets built from named factors (age, habits, money, job, relationships, health conditions…); the Me screen explains why.
- Lifestyle (diet, exercise, sleep, drinking, smoking), addictions, diseases driven by lifestyle, money (taxes, rent, mortgage, loans, investments, bankruptcy), crime, courts and prison, pets, hobbies, vacations, and a "Try Anything" box judged by Claude.

## Web artifact v1 and Swift app v1
- Ported the original SwiftUI app to a single-file web page so it could run as an artifact.
- Original SwiftUI app: Concept H "Midnight" layout, Baloo 2 font, new life, Age Up with 1–4 events, choice events, tabs, death summary, save/load, events as JSON, seeded RNG and engine tests (from `LIFESIM_SPEC.md`).
