# iPhone backlog (web features Swift doesn't have yet)

**On hold since 2026-12-28 (owner).** Don't start porting until the owner asks. Add one line per web change.

Swift is level with web `414c60b` (batches 1 to 6).

## How to keep the two the same
- After a business change: `python3 web/build.py`, `node web/tools/export_world.js TrueLife/Resources/Content/world.json`, `node web/tools/biz_fixture.js`, then fix Swift until `testBusinessesMatchTheWeb` passes. New web `const` tables must be named in `export_world.js`.
- After an Investments change: the same with `node web/tools/invest_fixture.js` and `testInvestmentsMatchTheWeb`.

## Waiting
- Nine special careers (musician, politician, athlete, producer, model, astronaut, street hustler, dealer, mafia) and their 2027-01-02 fixes (booth for stars, model looks cap and steady work, price on answers, new events, election waits); your own crypto coin; military life choices and commendations (`MIL_EV`, `milMerit`). See CHANGELOG 2026-12-31 and 2027-01-02. Nothing in Swift.
- Huge audiences (`crowd*`, `CROWD_EV`), and marketing ("noticed") kept apart from reputation (`bizConduct`, layoff reputation). See CHANGELOG 2026-12-31.
- Personal Luxury Lifestyle: private islands/estates, amenities, teams, ownership/resale/inheritance, private vehicle brokers, collectible auctions, wellness, clubs/events, donations and foundations with annual accounting.
- Capital Allocation industry-specific projects, regional hubs, energy/foundry facilities, divisions, executive roster, venture investments, annual accounting and valuation.
- Trillion compact formatting, sector-specific sustainable valuation and disclosure, mature AI market transition and global operating costs.
- AI targeted R&D: eight three-level tracks, project duration/intensity, specialist teams, odds and history, patent/licensing royalties, autonomous rival research, real skill ceiling, training, user computing, safety and power effects, financial reports, optional save fields.
- Annual report archives for all industries: preserve every year, immutable financial/operating snapshots and navigable details, AI total users and signed year-over-year gains/losses, cohort/revenue/cost/computing/competition breakdowns, compact yearly popup, graceful old-save fallback.
- Old saves (web `49f5b1a`): every old company is brought up to date at load before net worth is read; partly covered by `wayFix`, the rest not reviewed.
- No vacation limit (web `c07d0e0`): remove `yrLimit("trip", 2, …)` in `Actions.swift`, keep counting, scale gains by 0.5^(n-1) from the third trip.
- No boat or plane outing limit (web `c068edf`): drop the `g.used` check in `useGarage`; outings share the vacation trip count and fade.
- AI company up to web `d42de00`: price slider label, old companies brought up to date, player-named models and companies, rename, users and paying counts, steady subscribers, slower rivals, big-tech demand never falls, computing page, staff count no longer drops, unlimited models, founded businesses start with no staff and AI from nothing, data choice, star researchers, chips, tuning, ads, Pro plan, company deals.
- Custom plans with price and usage (web `e33abd8` onward).
- Repay any loan amount with a slider; salary capped only by a board, with board vote and claw-back; new salons, studios and trade firms start empty (web `531e065`).
- Model list order: training, ready, then newest (web `316793a`).
- Reputation earned by good work, the Reputation page, plan value by usage (web `7a71fed`).
- Over-limit warning: red pulsing bars, company page row, popup before the year, news (`bizOver`).

- Annual researcher bands $820k/$1.12M/$1.47M adjusted for demand and time, 10% signing bonus, legacy hires at middle grade. Chips, lab, adoption, training and feedback use resources instead of sales. Non-rushed successor failures lose 6 instead of 14 points to limit extreme lag.

- Upkeep shows exact cost and gain up to 35. Wear accelerates from 4 to 22 points. Fleet repairs and ride safety prices follow wear. No charge at full condition.

- AI companies share the growing paid and workplace market. Track changes and net switching, service and capacity limits, rival discounts and rushed releases.

- Older live models retain loyal users and migrate annually. Store loyalty, core, shareYear, releaseYear and users lazily. Keep blended billing unchanged and reconcile per-model computing.

- Skill bars compare each skill to its strongest rival with a named marker, verdict and shared technology ceiling.

- Parallel runs share researchers and capacity. Rush jobs use one slot for the year. Better releases can teach each unfinished model once, up to three points without relaying boosts.

- Four facility pages split existing groups without changing capacity. Upgrade cooling, expand or install five-year chips. Sale value excludes upgrades and tracks original construction cost.
- Computing: users served first, training takes spare room only, coming-soon text (`aiRoom`, `aiSoon`).
- Demand pacing: waitlist, free users first, limited free plan, lower heavy-use computing, build popup 'Enough for'.

- AI data center build sliders: exact total construction price beside quantity; preserve capacity-duration estimate.

- Projected AI skills leaderboard, all-rival skill comparisons, explicit allocated effort controls; 0–5 year training with 12/12/16/20/25/30 points and adopted technology gains for 3–5-year projects.

- AI capacity preview and computing status breakdown; shared skill leaderboard on all comparison/model pages. Eight competitors, saved-game migration, AI acquisition review/hard limits, government prompts and annual oversight costs.
- Computing building menu (live 2026-12-30): per size, summary card, Build a new one, Upgrade all, then one row per set of identical buildings (same build time left, upgrade, chip years, cooling, expansion). Order: building, upgrading, chips ending (1y), ready to upgrade, rest, each with a tag. A row opens one building: room, yearly power, status, chips, next upgrade; buttons upgrade, Sell, Never mind. Short sums ($66.52B) on the list, full on confirm. Web `siteNeeds`, `siteGroups`, `siteList`, op `dcview`.
- Bought businesses keep a 5x earnings multiple that fades into the normal valuation over 3 years (`bizValuation`, `deal`).
- Company clients count the best live model at their skill (`aiYearExtra`).
- Musician special career (branch claude/project-thread-66dc38, not live until Nic OKs it, 2026-12-31): all of web/src/music.js, plus its hooks (year tick, prompts, fame, taxes, arrest, gravestone, achievements, dev console).
- Politician special career (branch claude/project-thread-66dc38, not live until Nic OKs it, 2026-12-31): all of web/src/politics.js, plus its hooks (year tick, prompts, occupation, taxes, arrest, gravestone, achievements, dev console). It replaces the sp_politician job row. Nothing in Swift.
- Pro Athlete special career (branch claude/project-thread-66dc38, not live until Nic OKs it, 2026-12-31): all of web/src/sports.js plus its hooks. It replaces the basketball, soccer and tennis job rows. Nothing in Swift.
- Music Producer special career (branch claude/project-thread-66dc38, not live until Nic OKs it, 2026-12-31): all of web/src/producer.js plus its hooks. Nothing in Swift.
- Model special career (branch claude/project-thread-66dc38, not live until Nic OKs it, 2026-12-31): all of web/src/model.js plus its hooks. It replaces the sp_model job row. Nothing in Swift.
- Astronaut special career (branch claude/project-thread-66dc38, not live until Nic OKs it, 2026-12-31): all of web/src/astro.js plus its hooks. It replaces the sp_astronaut job row. Nothing in Swift.
- Street Hustler special career (branch claude/project-thread-66dc38, not live until Nic OKs it, 2026-12-31): all of web/src/street.js plus its hooks. Nothing in Swift.
- Business news card: rows instead of repeated paragraphs, mixed good/bad title (branch `design/lab-popup`, waiting for the owner).
- Your own crypto coin (web, waiting for the owner's yes): `COIN_KIND`, `COIN_EX`, the `coin...` functions in loans.js, `coinev` prompt, screen invcoin, three launch prompts, tiny-price currency formatting, saves `c.inv.coin/past/heat`, dev buttons.
- Dealer special career (branch claude/project-thread-66dc38, not live until Nic OKs it, 2026-12-31): all of web/src/dealer.js plus its hooks. Nothing in Swift.
- Mafia special career (branch claude/project-thread-66dc38, not live until Nic OKs it, 2026-12-31): all of web/src/mafia.js plus its hooks. Nothing in Swift.

- Production company career (web/src/studio.js): films, departments, producers, creative choices, sets in ten countries, build crew, review sites and results pages, television and streaming deals (shows, showrunners, buyers, seasons), backlots, franchises. Live on web since 2027-01-02.
- Luxury shops (branch claude/project-thread-66dc38, live since 2027-01-02): all of web/src/luxury.js plus the Luxury Lifestyle changes in extras.js and screens2.js. Nothing in Swift.
- Fight betting, lawsuits and identity in Activities (branch claude/project-thread-66dc38, live since 2027-01-02): the last section of web/src/activities.js. Nothing in Swift.
- Big money short form (web, live 2027-01-02): only the main screen (header balance and life story) shows $1B+ as one decimal and B/T/Q, rounded down; everywhere else stays full (`SHORT_AT`/`bigNum`/`locText` in web/src/ui.js). Nothing in Swift.
- Finances page for every company (`bizFinScreen`, `finView`); reports save income, demand, rivalry.
