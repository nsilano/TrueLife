# Icons still needed

All 99 icons from the previous list have been delivered, sliced from the sprite sheets, added to `web/assets/icons` and `TrueLife/Resources/Icons`, and placed (see `ROW_ART`, `CRIME_ART`, `LIC_ART`, `JOB_ART` and `MENU_ART` in `web/src/art_fn.js`, mirrored in `TrueLife/Core/Art.swift`).

Spec for anything new: 512×512 transparent PNG, same chunky style, original art, file name = snake_case.

## Still reusing an existing icon (optional custom art)
- `pets|dog` uses `dog` (same as the Pets menu), `gamble|slots` uses `slot_machine` (same as Gamble), `gamble|craps` uses `dice` (same as Lottery), `gamble|holdem` uses `playing_cards`
- `shop|jewelry` uses `necklace`, `accs|chain` uses `chain`, `accs|bag` uses `bag_red`, `accs|watch` uses `watch_black`
- Outdoors rows use `hiking_boot`, `tent`, `fishing_rod`; Quit Smoking uses `cigarette`

## No icon yet (rows currently use the generic symbol)
- Rehab: Quit Drinking, Stop Gambling
- Fight screen (locked): `Fight` → `boxing_gloves` is mapped and appears when it unlocks
- New screens from recent builds: Classmates, Faculty, tenant/lease/maintenance rows, Real Estate Portfolio popup
