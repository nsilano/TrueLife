# Icons still needed

All 99 icons from the first list and all 79 from the pet/extras list have been delivered, added to `web/assets/icons` and `TrueLife/Resources/Icons`, and placed (`ROW_ART`, `PET_FACES`/`petArt`, `MENU_ART` on web; `Art.swift` on Swift).

Spec for anything new: 512×512 transparent PNG, same chunky style, original art, file name = snake_case.

## Still reusing an existing icon (optional custom art)
- `shop|jewelry` uses `necklace`, `accs|chain` uses `chain`, `accs|bag` uses `bag_red`, `accs|watch` uses `watch_black`
- Outdoors rows use `hiking_boot`, `tent`, `fishing_rod`; Quit Smoking uses `cigarette`
- Goldfish, rabbit and hamster use their older species icons (`goldfish`, `pet_rabbit`, `hamster`); any new pet breed without its own face falls back to the species icon (`dog`, `cat`, `horse`, ...)

## No icon yet (rows use the generic symbol)
- `prison_cell`: a barred cell door (or bars over a small window). For the prison Sentence row and popup, the "You're in prison" popup on locked tabs, and guilty verdicts. Those use `handcuffs` until it exists. (They wrongly used the jewelry `chain` for a while.)
- Fight screen (locked): `Fight` maps to `boxing_gloves` and appears when it unlocks
- Question images for the license exams
