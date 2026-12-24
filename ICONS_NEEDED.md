# Icons still needed

**2026-12-23 update:** The approved audit added 180 original designs and mirrored 103 existing files to Swift. The two inventories now match at 850 PNGs. Use `web/test/approved_icon_keys.json` and the actual asset files to avoid redrawing any delivered icon; older entries below are historical.

**Current deduplicated generation checklist: [ICON_GENERATION_PLAN.md](ICON_GENERATION_PLAN.md).** This file is historical. The prison cell already exists in web assets; do not redraw it.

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

## Delivered 2026-12-20 (64 icons, from the owner's sprite sheet)
Acting 11, Fame 7, Social 12, Crime/court 13, Prison 13 (all except a cell door), Generations 4 (`family_tree`, `inheritance`, `estate_tax`, `candle`), plus `pulled_admit`, `pulled_talk`, `pulled_flee`, `gift_bad`. Files are 256x256 PNGs in `web/assets/icons` and `TrueLife/Resources/Icons`.

**Placed so far (web + Swift):** prison menu rows, arrest/lawyer/plea/riot/pulled-over popups, Fame menu, Acting Classes, actor screens (agent, audition, extra, filmography, film/TV roles), the six social app tiles, stolen-car strip, chop-shop sell row, Turn Yourself In (`wanted_poster`).

**Delivered but not placed yet:** `verified_badge`, `followers`, `viral_post`, `live_stream`, `brand_deal`, `creator_income`, `fame_star`, `paparazzi`, `script`, `red_carpet`, `box_office`, `publicity_stunt`, `cast_member`, `mugshot`, `criminal_record`, `traffic_ticket`, `ankle_monitor`, `bribe_cash` (police bribe option), `public_defender`, `family_tree`, `inheritance`, `estate_tax`, `candle`, `pulled_admit`, `pulled_talk`, `pulled_flee`, `gift_bad`.

**Still to draw:** `prison_cell`, `tombstone_emblem_*` (optional), exam question images.

## Actor career: full icon audit (2026-12-20)
Spec as above (original art, chunky style, 256-512 px transparent PNG, snake_case name).

### A. Drawn already, not placed yet (Claude will place these; no new art)
`script` (script quality, develop character), `red_carpet` (film release popup), `box_office` (box office card, participation), `publicity_stunt` (Publicity Stunt row), `cast_member` (Cast & Crew row), `fame_star` (Recognition meter), `paparazzi` (press/fame events), `tv_season` (TV rows, results), `film_reel` (credits), `talent_agent` (agent), `public_defender` is not actor.

### B. New icons needed
| File name | What it is | Used for |
|---|---|---|
| `actor_career` | star-topped director's chair | Special Careers → Actor row (today: mask) |
| `acting_part` | name card / script page with a highlighted role | Your part row on the production screen (today: id card) |
| `develop_character` | head profile with a thought bubble and a pencil | Develop Character |
| `run_lines` | page with a speech bubble | Practice (Run lines) |
| `quit_production` | exit door with a slate | Quit the production |
| `on_set_section` | set light on a stand | "On set" section header (optional) |
| `casting_board` | pinned casting sheets | Movie Roles / Television Roles list headers |
| `callback` | phone with a checkmark | Audition offers / callbacks |
| `booked_stamp` | green "BOOKED" stamp | Booked this year status |
| `audition_closed` | casting sheet with a red cross | Closed / limit reached |
| `genre_thriller` | magnifier and shadowy figure | Casting list, thriller films |
| `genre_mystery` | question mark over a keyhole | Mystery films and TV |
| `genre_western` | cowboy hat and boot | Western films |
| `genre_fantasy` | wand and sparkles / dragon | Fantasy films and TV |
| `genre_adventure` | compass and mountains | Adventure films |
| `genre_medical` | stethoscope and heartbeat line | Medical TV |
| `genre_crime` | police tape and a fingerprint | Crime TV |
| `genre_family` | house with two figures | Family TV |
| `role_lead` | gold star above a name | Role tier Lead |
| `role_supporting` | silver star | Role tier Supporting |
| `role_bit` | small bronze star | Role tier Bit part |
| `role_ensemble` | group of faces | Role tier Ensemble |
| `role_extra` | figure in the background of a slate | Extra / background work |
| `contract_offer` | contract with a pen and a green tick | Contract offer popup, Film contract popup |
| `negotiate` | two hands and a raised-arrow tag | Negotiate raise |
| `decline_offer` | contract with a red cross | Walk away |
| `guaranteed_fee` | pay cheque | Guaranteed fee / per-episode rate |
| `box_office_share` | ticket stub with a percent tag | Box office participation rows (3% / 5%) |
| `agent_search` | magnifier over a building | Talent agent search popup |
| `agent_commission` | handshake with a percent tag | Agent commission row |
| `take_home_pay` | wallet with coins | Take-home pay row |
| `critic_review` | thumbs-up inside a speech bubble with stars | Critical reception |
| `audience_score` | popcorn bucket | Audience score |
| `viewership` | eye in front of a TV | Viewership card |
| `production_budget` | clapperboard with a money bag | Budget |
| `tv_renewed` | TV with a green circular arrow | Series renewed |
| `tv_cancelled` | TV with a red cross | Series ended / cancelled |
| `season_finale` | TV with a flag and confetti | Season results popup |
| `film_premiere` | spotlights crossing over a theatre marquee | Film release popup |
| `payday` | cheque with a dollar sign | Payday popup |
| `final_compensation` | cheque with a bow | Your final compensation (quit/forfeit) |
| `award_trophy` | gold trophy | Awards (future) |
| `performance_meter` | masks with a gauge | Performance meter label |
| `popularity_meter` | heart with a rising arrow | Popularity meter label |

### C. Rows that should reuse existing icons (no new art)
Cast contact actions (Ask Out, Befriend, Compliment, Conversation, Gift, Hook Up, Insult, Rehearse, Spend Time) reuse the relationship icons already in the game; Acting Classes uses `acting_mask`.

**Total new actor icons: 43.**

### Update 2026-12-20 (later): the 44 actor icons are delivered
All of section B above (44 icons including `award_trophy`) was drawn and added to both icon folders. Placed in web + Swift: Special Careers Actor row, production screen rows (part, show/film, agent, Cast & Crew, Develop Character, Practice, Publicity Stunt, Quit), genre pictures on the casting board (new genre icons plus the existing `movie_*`), the Acting Classes / contract / box office / extra / quit / publicity / agent search popups, and the film release, season results, payday and final compensation notices.
**Still not placed:** `role_lead`, `role_supporting`, `role_bit`, `role_ensemble`, `callback`, `booked_stamp`, `audition_closed`, `casting_board`, `on_set_section`, `negotiate`, `decline_offer`, `guaranteed_fee`, `agent_commission`, `take_home_pay`, `critic_review`, `audience_score`, `viewership`, `production_budget`, `performance_meter`, `popularity_meter`, `tv_renewed`, `tv_cancelled`, `award_trophy`. These need places in the credit detail cards, status badges and role tiers that currently have no picture slot.

### Update 2026-12-20 (evening): actor icon slots added
Now placed (web + Swift where noted): role tier badges on the casting board (Lead, Supporting, Bit, Ensemble, Extra; TV Regular, Recurring, Guest) (web only), status badges (Booked, Closed, Limit reached, Offer) (web only), credit detail pictures (hero: film reel, TV season, renewed, cancelled; card and meter icons for reviews, performance, popularity, audience score, viewership, box office, budget, earnings, fee, commission, take-home), casting board picture on the Audition page (web only), "On set" section icon, negotiate and declined pictures on the contract popups (web only).
**Still unplaced:** `award_trophy` (the game has no awards yet), `callback`/`booked_stamp`/`audition_closed`/role badges in Swift (the Swift `Row` view has no inline-badge slot yet).
