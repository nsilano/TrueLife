# TrueLife

A free, personal, text-based life simulator for iPhone, built in SwiftUI. Single player. No server, ads or purchases, and everything saves on the device.

You're born, you tap **AGE**, and a year happens. Random events fill your life log, some of them ask you to choose, and you shape the rest from the four tabs: **Me** (your stats and health), **Work** (school, college and jobs), **People** (family, partner, kids and friends) and **Do** (gym, going out, studying, the doctor and petty crime). Sooner or later you die, see a summary of your life and start a new one.

## Running it on your iPhone

You need a Mac with **Xcode 16 or newer** and an iPhone on **iOS 17+**.

1. Open `TrueLife.xcodeproj`.
2. Select the **TrueLife** target, then **Signing & Capabilities**:
   - **Team:** pick your Apple ID. You can add one in Xcode › Settings › Accounts. A free account works.
   - **Bundle Identifier:** change `com.example.truelife` to something unique, like `com.yourname.truelife`.
3. Plug in your iPhone, choose it as the run destination, and press **Run** (⌘R).
4. The first time, the iPhone will ask you to trust the developer. Go to Settings › General › VPN & Device Management and trust your Apple ID. You may also need to turn on Developer Mode in Settings › Privacy & Security.

With a free Apple ID the app expires after 7 days, so re-run it from Xcode to reinstall. A paid developer account gives you year-long installs and TestFlight.

You can also run it in the iOS Simulator without signing anything.

## Project layout

```
TrueLife.xcodeproj         Xcode project (folder-synced: files you add under TrueLife/ are picked up automatically)
TrueLife/
  App/                     App entry point and GameStore (@Observable state, auto-save)
  Core/                    Game engine. Plain Swift with no UI, unit-tested.
    Models.swift           Character, Stats, Person, Job, Employment, LogEntry, GameState…
    Content.swift          LifeEvent, EventChoice, Effects, Requirements, Catalog (JSON loading)
    GameEngine.swift       New life, aging, yearly drift, events, death
    GameEngine+Actions.swift  Do / Work / People actions
    WorldData.swift        Names, fictional cities, majors, health conditions
    Random.swift           Seeded RNG (SplitMix64), so lives replay the same way in tests
    SaveStore.swift        Codable → JSON in the app's Documents folder
  Views/                   HeaderView, LifeLogView, AgeTabBar, StatsPanel, ChoiceSheet, DeathSummaryView, NewLifeView
    Tabs/                  MeTab, WorkTab, PeopleTab, DoTab
  Theme/Theme.swift        Concept H "Midnight" colors and Baloo 2 font
  Resources/
    Content/               events_child/teen/adult/senior.json, jobs.json
    Fonts/                 Baloo 2 (SIL Open Font License, see Baloo2-OFL.txt)
Package.swift              Builds Core on its own so `swift test` works
Tests/LifeSimCoreTests/    Engine tests, including a 300-life fuzz test
```

## Adding content (no code changes needed)

Events live in `TrueLife/Resources/Content/events_*.json`. The file names are only for organizing. What decides when an event can happen is its `minAge`/`maxAge`.

```json
{
  "id": "a_found_hobby",
  "text": "You took up pottery. Your bowls are lopsided but yours.",
  "minAge": 18, "maxAge": 59,
  "weight": 1.0,
  "once": false,
  "cooldown": 6,
  "requires": { "hasJob": true, "minStats": { "smarts": 40 } },
  "effects": { "stats": { "mood": 5, "smarts": 1 }, "money": -50 }
}
```

`weight` makes an event more or less likely (default 1). `once` limits it to one time per life. `cooldown` is the number of years before it can happen again (default 6).

A **choice event** has `choices` and no `effects`:

```json
"choices": [
  {
    "text": "Invest $5,000",
    "result": "It paid off. You doubled your money.",
    "effects": { "money": 5000 },
    "chance": 0.35,
    "failResult": "It was a scam. Your $5,000 is gone.",
    "failEffects": { "money": -5000 },
    "requires": { "minMoney": 5000 }
  },
  { "text": "Pass", "result": "You passed." }
]
```

**Placeholders** in any text: `{name}` `{city}` `{mother}` `{father}` `{parent}` `{sibling}` `{friend}` `{partner}` `{child}` `{job}` `{stranger}`. The game skips an event if it names someone you don't have, such as `{sibling}` for an only child, and relationship effects aimed at `sibling`, `friend` and so on go to the same person the text named.

**Effects:** `stats` (health, mood, smarts, charm, energy), `money`, `relationship` (mother, father, parents, parent, sibling, friend, partner, child, family), `addCondition`, `cureCondition`, `addFriend`, `addSibling`, `grades`, `performance`, `fired`, `breakUp`, `criminalRecord`, `death` (a cause, which ends the life).

**Requires:** `minStats`, `maxStats`, `gender`, `hasJob`, `inSchool`, `inCollege`, `hasPartner`, `married`, `hasDegree`, `retired`, `minMoney`, `maxMoney`, `hasCondition`, `lacksCondition`, `hasRecord`.

Health condition ids are listed in `Core/WorldData.swift`. Jobs are in `jobs.json`, each with a title ladder for promotions, a salary, and stat, diploma, degree or major requirements.

After editing content, run the tests. They check every event for typos in stat names, targets, conditions and placeholders.

## Tests

```sh
swift test
```

This runs on a Mac, or on Linux with Swift 5.9 or newer. The fuzz test plays 300 complete lives with random choices and actions. It checks that stats stay between 0 and 100, that no placeholder is left unfilled and that every life ends. It also prints the average lifespan and the most common causes of death, which helps with balancing.
