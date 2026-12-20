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

## New icons needed for the newest features (list added 2026-12-20)
Spec as above: 512×512 transparent PNG, same chunky style, **original art** (no real logos, brands or faces), file name = the snake_case name, readable at 40 px on the dark navy UI. Where a feature already reuses an existing icon (`handcuffs`, `gavel`, `scales`, `courthouse`, `prison_cell`, `tv`, `microphone`, `camera`, `star`, `trophy`, `briefcase`, `hospital_bed`, `boxing_gloves`, `dumbbell`, `popcorn`, `handshake`, `contract`, `license_driver`, `police_car`, `car_key`, `cash`, `money_bag`, `gift`, `crown`) it is not listed.

### 1. Acting career (Occupation → Special Careers → Actor)
| File name | What it is | Used for |
|---|---|---|
| `clapperboard` | film slate | Actor career row, Special Careers list, active production row |
| `acting_mask` | comedy/tragedy masks | Acting Classes row (Activities → Mind & Body) |
| `audition` | casting-call sheet under a spotlight | Audition row, casting boards |
| `talent_agent` | person in a suit with a star badge | Talent agents screen, agent offers |
| `film_reel` | film reel | Filmography / credits |
| `script` | bound script with a pen | Script quality, reading a part |
| `red_carpet` | red carpet with velvet ropes | Film release and premiere notices |
| `box_office` | ticket stub with a coin | Box office / participation contract earnings |
| `tv_season` | TV with a "S2" number tag | Ongoing TV seasons, renewal and cancellation notices |
| `publicity_stunt` | megaphone with a camera flash | Publicity stunts |
| `cast_member` | two heads with a link | Cast and crew relationships |

### 2. Fame menu (Activities → Fame, unlocks at 10% fame)
| File name | What it is | Used for |
|---|---|---|
| `memoir_book` | hardcover book with a face on the cover | Book (memoir) |
| `commercial_shoot` | studio light and TV with a product | Commercial |
| `crash_out` | phone livestream with flames | Crash Out |
| `photo_shoot` | magazine cover with a camera flash | Photo Shoot |
| `talk_show` | two armchairs and a mic on a stage | Talk Show |
| `paparazzi` | camera with lots of flashes | Fame events, fame meter |
| `fame_star` | gold star with a glow | The gold Fame stat row |

### 3. Social media (six apps and posts). The apps use real names temporarily, so the tiles must be *original* look-alikes: generic shapes and colours, no logos
| File name | What it is | Used for |
|---|---|---|
| `app_photo` | camera-in-a-frame tile | Photo app (placeholder: Instagram) |
| `app_short_video` | play button with a music note tile | Short-video app (TikTok) |
| `app_microblog` | speech bubble with a bird-like shape tile | Short-text app (Twitter) |
| `app_video` | rounded play button tile | Video app (YouTube) |
| `app_friends` | two people in a circle tile | Friends app (Facebook) |
| `app_snap` | ghost-like chat bubble tile | Snap-chat app (Snapchat) |
| `verified_badge` | blue badge with a check mark | Verification |
| `followers` | person with a plus sign and a counter | Follower counts |
| `viral_post` | rocket over a phone | Viral posts |
| `live_stream` | phone with a red LIVE dot | Live streams |
| `brand_deal` | handshake with a price tag | Sponsorships and brand ambassador deals |
| `creator_income` | coin stack coming out of a phone | Creator payouts |

### 4. Crime, police and court (arrest → lawyer → plea → verdict)
| File name | What it is | Used for |
|---|---|---|
| `police_badge` | police shield badge | Arrest ("Police") popup |
| `lawyer` | person in a suit with a briefcase and scales | Lawyer choice popup |
| `public_defender` | same figure, plain grey | Public defender row |
| `plea` | open mouth over a folder | Plea popup |
| `bribe_cash` | envelope with banknotes | Bribe options (police and guards) |
| `mugshot` | height chart and number plate | Arrest / booking |
| `criminal_record` | rap-sheet folder with a stamp | Criminal history (to be added to the record page) |
| `traffic_ticket` | citation slip | Tickets and fines |
| `pulled_over` | patrol lights behind a car | "Pulled Over" event |
| `stolen_car` | car with a red STOLEN tag | Stolen cars (garage and vehicle pages) |
| `chop_shop` | car on a lift with sparks | Selling a stolen car |
| `wanted_poster` | WANTED poster | Fugitive status |
| `ankle_monitor` | ankle bracelet | Probation (future) |

### 5. Prison menu
| File name | What it is | Used for |
|---|---|---|
| `prison_appeal` | paper with a stamp and a gavel | Appeal |
| `bribe_guard` | guard cap with a banknote | Bribe a guard |
| `prison_cry` | face with a tear | Cry |
| `prison_escape` | ladder over a wall | Attempt escape |
| `prison_infirmary` | cot with a red cross | Infirmary |
| `prison_library` | shelf with a book | Library |
| `prison_meditate` | cross-legged figure | Meditate |
| `prison_yard` | fence and hoop | Yard / Work out |
| `head_down` | person looking down | Keep your head down |
| `prison_gang` | three tally marks / bandana | Gangs |
| `prison_job` | mop and bucket | Prison jobs |
| `prison_letter` | letter with a stamp | Letter home |
| `riot` | raised fists with sparks | Riot prompt |

### 6. Generations and the death screen
| File name | What it is | Used for |
|---|---|---|
| `family_tree` | tree with name tags | Continue as your child |
| `inheritance` | will with a key | Inheritance and estate |
| `estate_tax` | house with a percent tag | Estate tax |
| `candle` | lit candle | Headstone screen (optional) |
| `tombstone_emblem_*` | small emblems (cross, heart, star, paw, dove, anchor) | Headstone badges (optional; drawn in code today) |

### 7. Other
| File name | What it is | Used for |
|---|---|---|
| `pulled_admit` | raised hand | "Admit it" choice (optional) |
| `pulled_talk` | speech bubble | "Talk your way out" choice (optional) |
| `pulled_flee` | speeding car with lines | "Drive off" choice (optional) |
| `gift_bad` | gift box with a crack | Bad relationship gifts |

**Totals:** about 70 icons: Acting 11, Fame 7, Social 12, Crime/court 13, Prison 13, Generations 4+, Other 4. The ~30 you absolutely need first (they sit on rows players see all the time): acting 1–4, Fame menu 1–5, the six social app tiles, `verified_badge`, `police_badge`, `lawyer`, `traffic_ticket`, `stolen_car`, `criminal_record`, and the prison rows.
**Separate:** character portraits (layered, shoulders-up) are handled by the ChatGPT prompt and are not part of this list.
