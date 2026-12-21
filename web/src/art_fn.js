// ---------- Art icons (sprite sheet PNGs, embedded by tools/make_art.py) ----------
const hsh=s=>[...String(s)].reduce((a,ch)=>(a*31+ch.charCodeAt(0))>>>0,7);
const pickBy=(s,L)=>L[hsh(s)%L.length];
const GENRE_ART={Thriller:"genre_thriller",Horror:"movie_horror","Sci-fi":"movie_scifi",Romance:"movie_romance",Comedy:"movie_comedy",Mystery:"genre_mystery",Drama:"movie_drama",Western:"genre_western",Action:"movie_action",Fantasy:"genre_fantasy",Adventure:"genre_adventure",Medical:"genre_medical",Crime:"genre_crime",Family:"genre_family"};
const MI_ART=["critic_review","performance_meter","popularity_meter","audience_score","viewership","box_office","production_budget","payday","guaranteed_fee","agent_commission","take_home_pay","on_set_section","casting_board","decline_offer","negotiate"]; // inline label pictures used as "@name|Label"
const ROLE_ART={Guest:"role_bit",Recurring:"role_supporting",Regular:"role_lead",Lead:"role_lead",Supporting:"role_supporting",Bit:"role_bit",Ensemble:"role_ensemble",Extra:"role_extra"};
const STATUS_ART={"Booked this year":"booked_stamp",Closed:"audition_closed","Limit reached":"audition_closed",Offer:"callback"};
const artImg=k=>ART[k]?`<img src="${ART[k]}" alt="" draggable="false">`:"";
function carArt(k){if(!k)return"car_blue";const b=String(k.body||"").toLowerCase(),n=k.name||k.id||"";
 if(b==="hypercar")return"car_hypercar";if(/Tesla/i.test(n))return"car_electric";if(b==="hatchback")return"car_hatchback";if(b==="crossover"||/Nissan Rogue|Mazda CX-5/i.test(n))return"car_crossover";if(/Bentley Continental GT|Aston Martin DB11/i.test(n))return"car_grand_tourer";if(b==="convertible")return"car_convertible";
 if(k.tier==="sport")return pickBy(n,["sport_red","sport_yellow","sport_red2"]);
 if(k.id==="sports")return"sport_red";if(k.id==="luxury")return"car_black";if(k.id==="suv")return"suv_white";if(k.id==="beater")return"car_blue2";
 if(k.tier==="high")return b==="suv"?"suv_white":pickBy(n,["car_black","car_black2"]);
 if(b==="pickup truck")return pickBy(n,["pickup_red","pickup_white"]);if(b==="minivan")return"minivan";if(b==="wagon")return"wagon";if(b==="suv")return"suv_white";
 if(b==="hatchback")return"car_blue2";if(b==="coupe")return"car_red";return pickBy(n,["car_blue","car_red","car_blue2"])}
function homeArt(t){return({fixer:"house_fixer",condo:"condo",townhouse:"home_townhouse",penthouse_o:"tower",ranch:"home_ranch",colonial:"home_colonial",craftsman:"home_craftsman",bungalow:"home_bungalow",farmhouse:"home_farmhouse",starterh:"house",
 modernh:"home_modern_glass",villa:"home_villa",lakeh:"home_lakefront",chateau:"home_chateau",ocean:"home_oceanfront",castle:"castle",apartment:"apartment",studio:"home_studio",penthouse:"tower",starter:"house",family:"house_garage",mansion:"mansion",parents:"home_small",homeless:"home_homeless"})[t]||"house"}
function rideArt(kind,name,cls){const n=String(name||"");
 if(kind==="heli")return"helicopter";if(kind==="plane"){if(/turboprop|caravan|pc-12/i.test(n))return"plane_turboprop";if(/business jet|hondajet|phenom|citation|learjet|gulfstream g(280|500)|challenger/i.test(n))return"plane_business_jet";if(/long-range jet|g650|g700|global|747|787|777/i.test(n))return"plane_long_range";if(/737/.test(n))return"plane_jet";return cls==="Blimp"?"blimp":cls==="Jet"?"plane_jet":"plane_prop"};
 if(/jet ski/i.test(n))return pickBy(n,["jetski","jetski2"]);if(/sail/i.test(n))return"sailboat";if(/dinghy/i.test(n))return"boat_dinghy";if(/fishing boat/i.test(n))return"boat_fishing";if(/cabin cruiser/i.test(n))return"boat_cabin_cruiser";if(/superyacht/i.test(n))return"boat_superyacht";if(/yacht|cruiser/i.test(n))return"yacht";return"speedboat"}
function itemArt(kind,name){const n=String(name||"");
 if(kind==="jewel"||kind==="fake"){return/ring/i.test(n)?pickBy(n,["ring","ring2"]):/watch/i.test(n)?pickBy(n,["watch_gold","watch_black"]):/tiara|crown/i.test(n)?"crown":/chain/i.test(n)?"chain":"necklace"}
 if(kind==="instr"){return/ukulele/i.test(n)?"music_ukulele":/keyboard/i.test(n)?"music_keyboard":/electric guitar/i.test(n)?"guitar_electric":/guitar/i.test(n)?pickBy(n,["guitar_acoustic","guitar3"]):/piano/i.test(n)?pickBy(n,["piano","piano2"]):null}
 return null}
function listArt(X,L){if(X.kind==="car")return carArt(L);if(X.kind==="home")return homeArt(L.type);if(["plane","heli","boat"].includes(X.kind))return rideArt(X.kind,L.name,L.cls);return itemArt(X.kind,L.name)}
const STORE_ART={car_lo1:"car_blue",car_lo2:"car_red",car_hi1:"car_black",car_hi2:"sport_red",jew_fine:"ring",jew_fake:"necklace",music:"guitar_acoustic",re_std:"house_garage",re_lux:"mansion",air:"plane_prop",air_lux:"plane_business_jet",heli:"helicopter",boat:"sailboat"};
// One picture per menu: no two menus share an icon (test/art.js checks it). Keys are "g:" group, "a:" activity, "s:" screen item,
// "sec:" career sector, "prog:" school program, "trip:" trip type, "mil:" military branch, or a plain menu title.
const MENU_ART={"g:martial":"martial_arts","g:salon":"salon_spa","a:pray":"praying_hands","a:zoo":"zoo_elephant","s:buycar":"car_key","Fight":"boxing_gloves","mil:coast_guard":"coast_guard",
 "g:mindbody":"heartbeat","a:gym":"dumbbell","a:run":"sneaker","a:study":"books","a:rest":"sleeping",
 "g:vacation":"beach_chair","trip:cruise":"cruise_ship","trip:fantasy":"island","trip:vacation":"plane_white",
 "g:outdoor":"mountains","g:night":"wine","a:goOut":"beer","a:party":"party_popper","a:concert":"microphone","g:hobbies":"guitar_folk",
 "g:doctor":"stethoscope","a:doctor":"firstaid","a:blood":"iv_drip","a:plasma":"syringe","a:er":"siren","a:optom":"eye","a:therapy":"brain","a:specialist":"dna","a:witch":"skull",
 "g:altdoc":"sprout","g:fertility":"baby","a:adopt":"parent_child","g:movies":"popcorn","g:accessories":"watch_gold","g:will":"contract",
 "g:surgery":"bandage","g:rehab":"pills","g:gamble":"slot_machine","a:lottery":"dice","a:track":"horse","g:pets":"pets_menu","edu:class":"classmates","edu:faculty":"faculty","g:shopping":"cart",
 "a:surrender":"handcuffs","a:volunteer":"heart_red","a:sweepstakes":"gift_wrapped",
 "s:licenses":"license_card","s:lifestyle":"groceries","s:social":"phone","s:crime":"balaclava","s:loans":"credit_card","s:relocate":"map_pin","s:emigrate":"passport",
 "Fast-Track Degree":"certificate","Education":"gradcap_black","Freelance Gigs":"headset","Job Recruiter":"resume","Jobs":"briefcase","Part-Time Jobs":"clock","Military":"helmet",
 "Special Careers":"star","Retire":"palm","Co-Workers":"friends","Hours":"change_work_hours","Human Resources":"hr_report",
 "sec:starter":"box","sec:retail":"shop","sec:trades":"hardhat","sec:office":"clipboard","sec:finance":"growth_green","sec:tech":"laptop_code","sec:medical":"medic_badge",
 "sec:legal":"scales","sec:education":"chalkboard","sec:public":"police_shield","sec:arts":"palette",
 "prog:community":"school","prog:university":"university_hall","prog:grad":"diploma_scroll","prog:business":"chart_arrow","prog:med":"microscope","prog:dental":"tooth","prog:law":"gavel",
 "prog:nursing":"hospital_bed","prog:vet":"paw_brown","prog:trade":"gear","prog:bootcamp":"laptop","prog:culinary":"chef_hat","prog:academy":"police_car","prog:pharmacy":"flask",
 "mil:army":"tank","mil:navy":"warship","mil:air_force":"jet_fighter","mil:marines":"marines_helmet","mil:officer":"medal_gold",
 "Finances":"wallet","Investments":"stocks_up","Properties":"house_red_roof","Belongings":"suitcase","Westgate Mall":"mall","Go Shopping":"bag_pink",
 "Resign":"resign_job","Work Harder":"work_harder","Compliment":"compliment","Insult":"insult","Prank":"prank","Rumor":"rumor","Seduce":"seduce","Spend Time":"spend_time","Ask for Money":"ask_money","Give Money":"give_money","Move In Together":"move_in_together","Disrespect":"relationship_disrespect","Ask Out":"date_outing","Abandon":"vehicle_abandon","Drive":"vehicle_drive","Dealers":"vehicle_dealers","Repair":"vehicle_repair","Scrap":"vehicle_scrap","Evict":"property_eviction","Inspect":"property_inspection","Renovate":"property_renovation","Post":"social_post","Take to the Vet":"pet_vet","Study Harder":"school_study_harder","Skip School":"school_skip_class","Tuition":"school_tuition","Rehearse":"actor_rehearse","Ask for a Visit":"prison_visitation","Pay Off":"vehicle_payoff"};
// Per-row pictures inside a submenu: key is "<activity id>|<row key>". Every row has its own icon.
const ROW_ART={
 "martial|boxing":"ma_boxing","martial|jiujitsu":"ma_jiu_jitsu","martial|judo":"ma_judo","martial|karate":"ma_karate","martial|kravmaga":"ma_krav_maga","martial|kungfu":"ma_kung_fu","martial|muaythai":"ma_muay_thai","martial|taekwondo":"ma_taekwondo","martial|wrestling":"ma_wrestling",
 "salon|cut":"salon_barber","salon|dye":"salon_dye","salon|facial":"salon_facial","salon|massage":"salon_massage","salon|nails":"salon_nails","salon|shave":"salon_shave","salon|tan":"salon_tanning","salon|wax":"salon_waxing","salon|spa":"salon_spa_day",
 "movies|comedy":"movie_comedy","movies|documentary":"movie_documentary","movies|drama":"movie_drama","movies|horror":"movie_horror","movies|romance":"movie_romance","movies|action":"movie_action","movies|scifi":"movie_scifi",
 "hobby|music":"hobby_music","hobby|art":"hobby_painting","hobby|coding":"hobby_coding","hobby|cooking":"hobby_cooking","hobby|sports":"hobby_sports","hobby|writing":"hobby_writing",
 "altdoc|acu":"alt_acupuncture","altdoc|chiro":"alt_chiropractor","altdoc|colon":"alt_colon","altdoc|homeo":"alt_homeopathy",
 "fertility|ivf":"fert_ivf","fertility|surrogate":"fert_surrogate","fertility|treat":"fert_treatment",
 "plastic|nose":"surg_nose","plastic|face":"surg_facelift","plastic|wrinkle":"surg_wrinkle","plastic|eyelid":"surg_eyelid","plastic|lipo":"surg_lipo","plastic|tuck":"surg_tummy","plastic|body":"surg_body","plastic|hair":"surg_hair","plastic|teeth":"surg_veneers","plastic|affirm":"surg_affirmation",
 "gamble|blackjack":"game_blackjack","gamble|craps":"craps_dice","gamble|fights":"game_fight_bet","gamble|highlow":"game_high_low","gamble|keno":"game_keno","gamble|roulette":"game_roulette","gamble|slots":"slots_machine","gamble|sports":"game_sports_bet","gamble|holdem":"texas_holdem","gamble|shuffle":"game_shuffle",
 "pets|dog":"dog","pets|cat":"cat","pets|rabbit":"pet_rabbit","pets|parrot":"pet_parrot","pets|hamster":"hamster",
 "accs|watch":"watch_black","accs|shades":"acc_sunglasses","accs|bag":"bag_red","accs|hat":"acc_hat","accs|chain":"chain",
 "shop|clothes":"shop_wardrobe","shop|tech":"shop_gadget","shop|jewelry":"necklace","shop|furniture":"shop_furniture","shop|art":"shop_artwork",
 "outdoor|hike":"hiking_boot","outdoor|camp":"tent","outdoor|fish":"fishing_rod","rehab|nicotine":"cigarette","rehab|alcohol":"quit_drinking","rehab|gambling":"stop_gambling"};
// Per-breed pet faces. Anything without its own face falls back to the species icon.
const PET_FACES=["abyssinian_cat","african_lion","alaskan_malamute","american_shorthair_cat","appaloosa_horse","arabian_horse","australian_cattle_dog","ball_python","basset_hound","beagle","bengal_cat","bengal_tiger","bernese_mountain_dog","betta_fish","bichon_frise","birman_cat","bloodhound","bluetick_coonhound","border_collie","boston_terrier","boxer_dog","bulldog","capuchin_monkey","capybara","chartreux_cat","clydesdale_horse","cockatiel","corgi","dachshund","fennec_fox","german_shepherd","golden_retriever","green_iguana","greyhound","guinea_pig","himalayan_cat","house_cat","husky","labrador_retriever","lemur","maine_coon_cat","mustang_horse","mutt","parakeet","peacock","persian_cat","pointer_dog","poodle","pug","quarter_horse","ragdoll_cat","rat","rottweiler","savannah_cat","shiba_inu","siamese_cat","snow_leopard","sphynx_cat","sugar_glider","thoroughbred_horse","tortoise"];
const PET_ALIAS={american_quarter_horse:"quarter_horse",boxer:"boxer_dog",pointer:"pointer_dog",rabbit:"pet_rabbit",labrador:"labrador_retriever"};
function petArt(sp,breed){const s=String(breed||"").toLowerCase().replace(/[^a-z]+/g,"_").replace(/^_|_$/g,"");const k=PET_ALIAS[s]||s;if(PET_FACES.includes(k)&&ART[k])return k;return(PETS[sp]||PETS.dog).ic}
const CRIME_ART={shoplift:"shoplift",pickpocket:"pickpocket",burglary:"burglar",cartheft:"car_theft",scam:"scam",bank:"bank_robbery",porch:"porch_pirate",mischief:"mischief",hack:"hack",embezzle:"embezzle",hitman:"hitman",murder:"murder"};
const LIC_ART={driver:"license_driver",boat:"license_boat",law:"license_law",medical:"license_medical",pilot:"license_pilot"};
const JOB_ART={surgeon:"job_surgeon",judge:"job_judge",data_analyst:"job_data_analyst",elevator_tech:"job_elevator_mech",banker:"job_loan_officer",teacher:"job_student_teacher",sales_rep:"job_sales_rep",reporter:"job_reporter",admin:"job_admin_assistant",receptionist:"job_receptionist"};
const menuArt=o=>o.art||MENU_ART[o.key||""]||MENU_ART[o.title]||null;

const legacyArt=k=>({star:"actor_walk_of_fame",hall:"actor_hall_of_fame",life:"actor_lifetime_achievement"})[k]||"award_trophy";
