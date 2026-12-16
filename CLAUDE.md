# TrueLife project rules

## Changelog (standing rule, applies to every push)
Whenever you push changes to GitHub, first add an entry to `CHANGELOG.md` describing **everything that was changed in the entire conversation** since the previous entry — features, fixes, content, tooling and process changes, on both the Swift app and the web artifact. Put the entry at the top, under a new heading (or `[Unreleased]` until released). Do not push without updating the changelog in the same commit.

## Other standing rules
- All game text, names and art must be original. **Temporary exception (user request):** car makes and models use real names as placeholders (`CAR_LOW`, `CAR_HIGH`, `CAR_SPORT` in `web/src/market.js`); replace them with original names before release. Genre mechanics are fine; never copy another game's names, text or art.
- The main game is written in Swift (`TrueLife/Core` is the engine, tested with `swift test`). The web version in `web/` is kept in sync and published as an artifact until TestFlight.
- Keep the web engine and the Swift engine in step. Static tables go through `web/tools/export_world.js` → `TrueLife/Resources/Content/world.json`; events and jobs JSON are copied from `web/content/`.
- Do not create a pull request unless asked.
