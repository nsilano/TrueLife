# TrueLife project rules

**The full shared rules live in `AGENTS.md`. Read it and follow it.** This project is built by Claude and ChatGPT (Codex) taking turns, and `AGENTS.md` is the shared memory both agents read.

@AGENTS.md

## Changelog (standing rule, applies to every push)
Before **every** push to GitHub, update `CHANGELOG.md` in the same commit. Do both steps:
1. Rewrite the **Handoff** block at the top so it is true after the push. It covers the state of the game, half-done work, known bugs and failing tests, next steps, and the owner's standing requests.
2. Add a detailed entry using the exact template in `AGENTS.md` §2. It covers **everything changed in the whole conversation** since the previous entry: features, fixes, content, tooling and process, on both the Swift app and the web artifact.

Be as detailed as possible and always use the same format, because ChatGPT picks up from the changelog with no other context. Do not push without it.

## Other standing rules (details in AGENTS.md)
- All game text, names and art must be original. Temporary exceptions: real car names (`CAR_LOW`, `CAR_HIGH`, `CAR_SPORT`) and real social app names (Twitter, not X).
- Swift (`TrueLife/Core`) is the main game; `web/` is kept in sync and is played at https://nsilano.github.io/TrueLife/ (GitHub Pages, deployed on every push to the dev branch; no claude.ai artifacts any more). Build in web first, then port to Swift.
- Keep the engines in step. Static tables go through `node web/tools/export_world.js TrueLife/Resources/Content/world.json`, and events/jobs JSON are copied from `web/content/`.
- Do not create a pull request unless asked.

## Workflow with ChatGPT (standing, see AGENTS.md §7-8)
- Work only on `claude/youthful-edison-smj6nu` (source of truth). Never merge into `main` without the owner's approval. Never squash, rebase or force-push.
- `git pull` before editing and before pushing: ChatGPT pushes to the same branch.
- Web change → `python3 web/build.py` → commit source and `web/dist/index.html` → update `CHANGELOG.md` and its Handoff block → push. Do not publish claude.ai artifacts.
- Don't claim the live Pages site has a change until the workflow run has succeeded. If I can't see the run, say "pushed; deployment not confirmed".
