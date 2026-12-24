# TrueLife — remaining icon generation checklist
Audit: 2026-12-20. **2026-12-23 update:** owner approved and integrated 180 more designs, tracked in `web/test/approved_icon_keys.json`. Both web and native now contain 850 identical PNGs (716 web-embedded). The checklist below is historical; check the actual files before generating anything. **Update:** Sections A–D (125 icons) have been generated. See [ICON_GENERATION_PROGRESS.md](ICON_GENERATION_PROGRESS.md) for the 67 mapped icons and 58 reserve assets. Do not regenerate these. This is the **new-art-only list**, not a replacement for the existing icon inventory.

## Generation specification
- 512×512 PNG per icon, transparent background; centered subject with generous padding.
- Original chunky cartoon rendering, crisp dark-navy outlines (not pure black), soft glossy shading, bright saturated colors. Must read at 40px on #0E1A2B.
- No logo, real face, brand or lettering unless the icon explicitly requires a symbol. Use exact lowercase snake_case filenames below.
- Generate in batches of 12–24, or grid sheets of 8 columns with generous empty gutters. Do not draw a decorative header for a menu just because an icon exists.
- Same action or same subject keeps its existing icon across screens; distinct options on a single menu need distinct art.

## Already available — DO NOT REDRAW
The web and native inventories now match (850 PNGs each); the prior 103 web-only files were mirrored on 2026-12-23. In particular: `prison_cell`, `role_extra`, `acting_mask`, `microphone`, `clapperboard`, `tv_season`, `award_trophy`, all 44 delivered actor icons, `public_defender`, `family_tree`, `inheritance`, `estate_tax`, `candle`, all existing pet faces, and all current social app tiles are already drawn. See [web/assets/icons](web/assets/icons/) for the actual inventory. [ICONS_NEEDED.md](ICONS_NEEDED.md) contains historical lists, some of which are stale.

Audition assignment: Movie Roles = clapperboard; Voice Roles = microphone; Television Roles = tv_season; Other Acting Work = acting_mask; Extra = role_extra. No new images required.

### Existing asset placements, not generation tasks
- Child payment prompt references missing `coin`; existing `coins` or `cash` works. Prison cell is available on web; copy its existing image to native if needed.
- Relationship actions: reuse gift, gift_bad, handshake, chat_bubbles, add_friend, remove_friend, heart_broken, ring, wedding_rings, parent_child, stethoscope, paw, cash, wallet, friends.
- Job/vehicle actions: reuse briefcase, calendar, warning, palm, maintenance_wrench, car_key, sign_sale, cash, chop_shop, helmet, friends.
- Events use categories: reuse family_tree (Family), school (School), firstaid (Health), wallet (Money), house (Home), briefcase (Work), heart_pink (Love), friends (Friends), police_badge (Crime), paw (Pets), car_blue (Vehicle), lease_agreement (Landlord), apartment (Neighbors), warning (Peer Pressure/Curveball), dumbbell (Fitness), phone (Social), prison_cell (Prison), gavel (Court), fame_star (Fame). No need to draw 377 event icons.
- Health/general objects: reuse thermometer, virus, arm_sling, head_bandage, brain, heartbeat, pills, sleep-related art, hospital_bed, syringe, wheelchair, bandage, stethoscope.
- Use existing species or breed faces instead of new pet-category art; original pet sheets are complete.
- Small functional navigation symbols (back, chevrons, plus, close, check, overflow) can remain vector UI symbols; they are not collectible art.

## A. Current game — priority new artwork for existing screens and events
| File name | Drawing |
|---|---|
| actor_guild | membership card with a gold theatre seal |
| actor_hall_of_fame | wall of framed golden headshots |
| actor_walk_of_fame | single star set into a terrazzo pavement tile |
| actor_lifetime_achievement | sculpted laurel wreath around a small bronze figure, not a cup trophy |
| actor_residuals | repeat-payment arrow around a royalty envelope |
| actor_typecast | identical role tags stacked behind a single highlighted mask |
| actor_blacklisted | casting list with a crossed-out name silhouette |
| actor_fan_mail | envelope with a fan-drawn star and heart seal |
| actor_private_security | suited security guard with an earpiece |
| actor_rehearse | two actors facing one another with an open script between them |
| actor_voice_training | soundwave, vocal warmup notes and headphones |
| actor_genre_reputation | theater review board with contrasting colored genre tabs |
| hr_report | employee report folder with exclamation tab |
| resign_job | briefcase left beside an open office door |
| work_harder | rolled sleeves and a stack of completed tasks |
| change_work_hours | shift schedule with movable time blocks |
| compliment | smiling face with a little speech-heart |
| insult | sharp red speech bubble with a jagged lightning mark |
| prank | open joke spring box |
| rumor | two whispering silhouettes |
| seduce | pair of lips with a small rose |
| spend_time | two steaming mugs on a tabletop |
| ask_money | open palm facing a bill |
| give_money | hand offering a folded bill to another hand |
| move_in_together | two moving boxes carrying separate name tags and one key |
| relationship_disrespect | two speech bubbles with a cracked barrier |
| date_outing | two place settings with a single rose |
| vehicle_abandon | deserted car silhouette with an empty roadside signpost |
| vehicle_drive | steering wheel in driver's perspective |
| vehicle_dealers | showroom display pedestal with a price placard |
| vehicle_repair | lifted car chassis with a mechanic's spanner |
| vehicle_scrap | compressed cube of scrap metal with a bent wheel |
| vehicle_payoff | auto loan receipt with a paid check mark |
| property_eviction | apartment keys beside an official removal notice |
| property_inspection | clipboard with a house floor plan |
| property_renovation | paint roller against a partially painted wall |
| property_mortgage | house-shaped loan agreement with a calculator |
| property_rent_collection | rent envelope with a tiny front-door symbol |
| loan_denied | red rejection seal on an application |
| credit_score | credit report with a three-color gauge |
| social_post | phone showing a blank new post and plus symbol |
| pet_walk | rolled leash with paw trail |
| pet_adopt | shelter collar with adoption tag |
| pet_vet | stethoscope around a paw-print badge |
| school_homework | open exercise notebook with pencil |
| school_study_harder | textbook with highlighted passages and bookmarks |
| school_skip_class | empty desk beside a clock |
| school_graduation | ceremonial stage and a rolled diploma |
| school_discipline | school detention slip with warning stripe |
| school_tuition | university invoice and payment receipt |
| travel_visa | visa stamp inside an open passport |
| travel_luggage_check | luggage tag with luggage scanner |
| travel_deportation | travel document with a red return arrow |
| prison_visitation | glass partition with two handsets |
| prison_parole | key beside a signed release paper |
| prison_contraband | hidden object beneath a folded mattress |
| court_evidence | sealed evidence envelope |
| court_verdict | folded verdict sheet with a court seal |
| fight_defend | crossed forearms with an impact star |
| fight_surrender | raised open hands |
| fight_injury | cracked plaster shield and bandage |
| new_life_identity | blank silhouette identity card with pencil |
| personality_traits | puzzle pieces forming a head silhouette |
| tombstone | simple upright stone with a carved leaf |

## B. Current game — asset types currently sharing generic thumbnails
Generate these distinct silhouettes where the store catalogs currently reuse generic house, car, boat or aircraft art. Existing generic icons remain usable; these are optional if you only want menu art.
| File name | Drawing |
|---|---|
| home_studio | cutaway of a single-room studio with bed and kitchenette |
| home_townhouse | narrow multi-floor row house with front steps |
| home_ranch | long single-story brick house |
| home_colonial | symmetrical two-story house with central door and shutters |
| home_craftsman | broad timber porch and low gabled roof |
| home_bungalow | modest low bungalow with a sheltered veranda |
| home_farmhouse | white farmhouse with red barn silhouette |
| home_modern_glass | angular modern residence with large glass walls |
| home_villa | Mediterranean villa with terracotta roof and courtyard |
| home_lakefront | house sitting beside a quiet blue lake |
| home_chateau | ornate stone estate with steep French rooflines |
| home_oceanfront | coastal estate with terrace overlooking waves |
| home_homeless | folded blanket and backpack beside a bench, respectful depiction |
| car_hatchback | compact car with tall rear hatch |
| car_crossover | rounded small crossover with raised body |
| car_grand_tourer | long-hood elegant touring coupe |
| car_convertible | open-top road car |
| car_electric | streamlined electric car with charging port |
| car_hypercar | dramatic aerodynamic road hypercar |
| boat_dinghy | small inflatable dinghy with oars |
| boat_fishing | open fishing boat with a small rod holder |
| boat_cabin_cruiser | compact cabin boat with roof |
| boat_superyacht | multi-deck luxury vessel |
| plane_turboprop | twin turboprop with prominent propellers |
| plane_business_jet | compact swept-wing business jet |
| plane_long_range | large long-range passenger aircraft |
| music_ukulele | small four-string ukulele with distinct body |
| music_keyboard | compact electronic keyboard on a stand |

## C. Current game — individual health conditions (optional dedicated art)
Existing general medical assets cover common symptoms. These are only condition-specific concepts without an exact existing icon, not generic duplicate thermometers or bandages.
| File name | Drawing |
|---|---|
| condition_asthma | rescue inhaler |
| condition_migraine | head silhouette with a bright pain spot at one temple |
| condition_acne | cheek with small red blemishes |
| condition_back_pain | curved spine with highlighted lower vertebra |
| condition_insomnia | wide-open eye beside a crescent moon |
| condition_depression | person silhouette beneath a muted cloud |
| condition_anxiety | tangled thought spiral over a tense silhouette |
| condition_hypertension | blood pressure cuff and gauge |
| condition_diabetes | glucose meter with a test strip |
| condition_arthritis | knee-joint illustration with highlighted joint |
| condition_cancer | stylized cluster of irregular cells |
| condition_lung_cancer | lung silhouette with a highlighted nodule |
| condition_liver_disease | liver silhouette with a highlighted area |
| condition_obesity | neutral medical scale and waist measurement tape |
| condition_pneumonia | lungs with shaded air sacs |
| condition_dementia | puzzle-like head silhouette with a missing piece |
| condition_broken_leg | leg in a cast on a crutch |
| condition_concussion | head profile with an impact star |

## D. License question illustrations (optional, not menu icons)
Use one illustration per reusable road/aviation/marine concept, rather than separate pictures for questions that share the same subject.
| File name | Drawing |
|---|---|
| exam_traffic_lights | vertical three-light traffic signal |
| exam_stop_sign | isolated octagonal red traffic sign |
| exam_yield_sign | inverted triangular yield sign |
| exam_school_bus | stopped school bus with extended stop sign |
| exam_emergency_vehicle | ambulance with flashing light and clear passing lane |
| exam_seatbelt | securely fastened seat belt buckle |
| exam_crosswalk | striped pedestrian crossing with person silhouette |
| exam_lane_change | pair of lanes with safe curved arrow and mirror |
| exam_rain_driving | windshield wiper and raindrops |
| exam_navigation_lights | simple boat viewed from above with port/starboard light symbols |
| exam_lifejacket | orange life jacket with straps |
| exam_boat_wake | boat with illustrated V-shaped waves |
| exam_man_overboard | life ring being tossed from boat |
| exam_aircraft_preflight | aircraft checklist beside a small plane |
| exam_aircraft_heading | two aircraft with divergent course arrows |

## E. Future feature reserve — suggestions, not implemented or commitments
These are not needed for the currently playable build. Previously discussed: producing/directing, film festivals, character portraits and the riot mini-game. Additional optional actions here are only potential uses, not current gameplay. Other special careers are represented by placeholders in the job data; their full mechanics are not designed yet. Reuse existing musical instruments, sports balls, film art, microphone, camera, social logos, etc.; only create genuinely feature-specific assets.
| File name | Drawing |
|---|---|
| bank_deposit | bank slot receiving a banknote |
| bank_withdrawal | ATM dispensing a banknote |
| insurance_policy | umbrella protecting a policy folder |
| social_delete_post | torn social post with a trash symbol |
| social_comment | comment thread with a reply arrow |
| social_account_report | flagged profile document |
| pet_feed | pet food bowl with kibble |
| pet_bathe | pet shampoo bottle with bubbles |
| pet_train | clicker and pet training treat |
| pet_release | open pet carrier and paw trail |
| prison_shakedown | overturned bunk with inspection checklist |
| prison_solitary | closed solid cell door with a narrow viewing slot |
| court_bail | payment receipt attached to release papers |
| career_director | director's viewfinder and shot list, unlike existing actor chair |
| career_producer | producer's production ledger with film tabs |
| film_festival | festival pass and laurel with cinema ticket |
| director_storyboard | storyboard thumbnails on a pinned sheet |
| producer_pitch | presentation easel showing a film concept |
| producer_finance | production investment agreement and ledger |
| music_record_label | vinyl record inside a signed contract sleeve |
| music_recording_session | mixing console with moving faders |
| music_album_release | album cover sleeve sliding out of packaging |
| music_concert_tour | route map with stage locations |
| music_chart_ranking | chart of record sales with top position marker |
| career_model | fashion runway and camera flash |
| model_portfolio | open fashion lookbook |
| model_casting | runway comp card and measuring tape |
| career_athlete | stadium track lane and starting blocks |
| athlete_training_camp | training cones and whistle |
| athlete_contract | team jersey beside a signed salary agreement |
| athlete_championship | championship pennant and confetti |
| athlete_injury_recovery | rehabilitation resistance band |
| athlete_transfer | jersey swapping hands with a circular arrow |
| career_racer | racing helmet with checkered pattern |
| racer_pit_stop | pit stop wheel gun and tire |
| racer_podium | three-step winners' podium |
| career_content_creator | streaming control panel with recording indicator |
| creator_analytics | dashboard with audience retention curve |
| creator_collab | two webcams linked by a shared stream |
| career_comedian | spotlight over a stool with a wired microphone |
| comedian_special | comedy special ticket beside stage curtain |
| career_author | ink pen and manuscript pages, unlike memoir book |
| author_publishing_deal | manuscript beside publisher contract |
| author_book_tour | signed stack of books beside a route pin |
| career_politician | podium with multiple flags without real logos |
| election_ballot | ballot box with a folded vote slip |
| political_campaign | volunteer clipboard with campaign pins |
| government_office | government chamber with empty lectern |
| career_astronaut | astronaut helmet with reflected Earth |
| astronaut_training | centrifuge seat under a safety harness |
| astronaut_launch | orbital rocket on launchpad |
| astronaut_spacewalk | tethered astronaut glove and toolkit |
| career_dj | pair of turntables and headphones |
| business_startup | storefront blueprint and a small sprout |
| business_hire | vacant office chair beside candidate profiles |
| business_inventory | neatly arranged inventory shelf |
| business_supplier | shipping crate with delivery order |
| business_profit_report | profit-and-loss ledger with green/red columns |
| business_acquisition | two storefront blocks joined by an agreement |
| business_bankruptcy | closed business storefront with legal folder |
| riot_minigame_guard | top-down guard silhouette with flashlight |
| riot_minigame_exit | top-down emergency exit doorway |
| riot_minigame_alarm | wall alarm beacon |
| riot_minigame_tile | seamless prison corridor floor tile (separate game asset, not menu art) |

Portrait system: do **not** generate hundreds of complete portraits that will repeat. Plan a separate modular layered portrait set: base heads, skin-tone palette, age variants, hair silhouettes, eyes, brows, noses, mouths, facial hair, glasses, clothing, and prison uniforms. This needs a fixed portrait canvas, anchors, consistent lighting and layer masks before production. Reuse modular character portraits for inmates in the riot mini-game.

## F. Optional individual job art
The current listings use career-sector icons except for existing dedicated art. A separate file for each job is optional; the same role should reuse its image when it also appears as a freelance gig. The next table uses actual job identifiers, skipping roles already covered by current art or feature-specific entries above. Draw the role's most recognizable tool, uniform accessory or workstation (not a generic person in a different color).
| File name | Role |
|---|---|
| job_babysitter | Babysitter |
| job_grocery_bagger | Grocery Bagger |
| job_library_page | Library Assistant |
| job_lifeguard | Lifeguard |
| job_cafe_helper | Café Helper |
| job_paper_route | Newspaper Carrier |
| job_dishwasher | Dishwasher |
| job_fast_food | Crew Member |
| job_cashier | Cashier |
| job_retail | Retail Associate |
| job_waiter | Server |
| job_barista | Barista |
| job_bartender | Bartender |
| job_line_cook | Line Cook |
| job_store_manager | Assistant Manager |
| job_warehouse | Warehouse Worker |
| job_delivery | Delivery Driver |
| job_landscaper | Landscaper |
| job_construction | Construction Laborer |
| job_mail_carrier | Mail Carrier |
| job_mechanic | Auto Mechanic |
| job_electrician | Apprentice Electrician |
| job_plumber | Apprentice Plumber |
| job_truck_driver | Truck Driver |
| job_welder | Welder |
| job_customer_service | Support Agent |
| job_real_estate | Real Estate Agent |
| job_hr | HR Coordinator |
| job_marketing | Marketing Associate |
| job_office_manager | Office Manager |
| job_bank_teller | Bank Teller |
| job_accountant | Junior Accountant |
| job_auditor | Internal Auditor |
| job_financial_advisor | Financial Advisor |
| job_stockbroker | Junior Broker |
| job_exec | Business Manager |
| job_it_support | IT Support |
| job_software_dev | Junior Developer |
| job_security_eng | Security Analyst |
| job_civil_engineer | Junior Engineer |
| job_web_designer | Web Designer |
| job_cna | Nursing Assistant |
| job_emt | EMT |
| job_pharmacy_tech | Pharmacy Technician |
| job_lab_tech | Lab Technician |
| job_dental_hygienist | Dental Hygienist |
| job_physio | Jr. Physical Therapist |
| job_resident | Resident Physician |
| job_family_doc | Family Physician |
| job_plastic_surgeon | Plastic Surgeon |
| job_legal_secretary | Legal Secretary |
| job_paralegal | Paralegal |
| job_law_clerk | Law Clerk |
| job_attorney | Associate Attorney |
| job_prosecutor | Prosecutor |
| job_teaching_asst | Teaching Assistant |
| job_professor | Lecturer |
| job_principal | Vice Principal |
| job_park_ranger | Park Ranger |
| job_city_clerk | City Clerk |
| job_writer | Freelance Writer |
| job_graphic_designer | Junior Designer |
| job_bellhop | Bellhop |
| job_camp_counselor | Camp Counselor |
| job_doorman | Doorman |
| job_swim_instructor | Swim Instructor |
| job_caterer | Caterer |
| job_mystery_shopper | Mystery Shopper |
| job_golf_shop | Golf Shop Assistant |
| job_pool_cleaner | Pool Cleaner |
| job_concessions | Concessions Attendant |
| job_front_desk | Hotel Front Desk Clerk |
| job_usher | Movie Usher |
| job_stocker | Stock Clerk |
| job_car_wash | Car Wash Attendant |
| job_farmhand | Farmhand |
| job_ice_cream | Ice Cream Scooper |
| job_caddie | Golf Caddie |
| job_arcade | Arcade Attendant |
| job_rec_aide | Rec Center Aide |
| job_tailor_asst | Tailor's Assistant |
| job_pizza_delivery | Pizza Delivery Driver |
| job_dance_instr | Dance Instructor |
| job_bike_courier | Bike Courier |
| job_yard_crew | Yard Crew Member |
| job_lemonade | Fair Booth Worker |
| job_hvac | HVAC Apprentice |
| job_junior_web_dev | Web Developer |
| job_pastry_chef | Pastry Cook |
| job_sous_chef_pro | Sous Chef |
| job_veterinarian | Associate Veterinarian |
| job_vet_tech | Veterinary Assistant |
| job_security_guard | Security Guard |
| job_investigator | Investigator |
| job_probation_officer | Probation Officer |
| job_federal_agent | Agent |
| job_counselor | Counselor |
| job_policy_analyst | Policy Analyst |
| job_research_scientist | Research Assistant |
| job_chemist | Chemist |
| job_management_trainee | Management Trainee |
| job_economist | Junior Economist |
| job_art_director | Illustrator |
| job_pr_specialist | PR Assistant |
| job_school_counselor | Counselor |
| job_mech_engineer | Design Engineer |

Dog Walker reuses pet_walk; Tutor reuses school_study_harder. Same-role freelance gigs: reuse the matching job icon. For additional current gigs not already represented above, generate:

| File name | Drawing |
|---|---|
| gig_pet_sitter | pet feeding reminder card beside two food bowls |
| gig_house_cleaner | spray bottle and cleaning cloth |
| gig_handyman | toolbox with tape measure and small wrench |
| gig_caretaker | helping hand supporting an older person’s hand |
| gig_event_musician | music stand and event pass |
| gig_rideshare | car dashboard with ride pickup pin |
