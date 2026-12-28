// Exports the static game tables (names, countries, jobs tables, stores...) to JSON for the Swift app.
const fs=require("fs"),path=require("path"),vm=require("vm");
const W=path.join(__dirname,"..");
const src=["art.js","art_fn.js","data.js","engine.js","actions.js","activities.js","meet.js","gigs.js","market.js","extras.js","work.js","casino.js","loans.js","martial.js","races.js","dev.js"].map(f=>fs.readFileSync(W+"/src/"+f,"utf8")).join("\n");
const names="AI BIZ_KIND BIZ_TOP CO_NAME CO_TAIL PAY_WORK EDU_LEVEL COUNTRY_INFO PET_BREEDS PET_COLORS PET_COST_RANGE EXOTICS NAMES KID_EVENTS TEN_EVENTS SCHOOL_ACTS MXP MARTIAL FOES MALE FEMALE LAST COUNTRIES MAJORS SCI PET_NAMES CONDS HOMES CARS TRIPS SALON MOVIES ACCS KENO_PAY HOBBIES DIETS EXERCISE SLEEP DRINK CRIMES CRIME_VICTIMS CRIME_VERB CRIME_FORMS CRIME_OPTS SHOP_ITEMS BANK_NAMES STRANGERS LAW_FIRMS PRISON_PLACES PRISON_KINDS INMATE_NICKS PRISON_GANGS PRISON_JOBS PETS PROGRAMS LICENSES SECTORS EMP REJECT ADMIT_NO STORES STORE_CATS BRANDS CAR_LOW CAR_HIGH CAR_SPORT STREETS ROADS HOME_STD HOME_LUX HMOOD BIKES FINE FAKE INSTR PLANES PLANES_LUX HELIS BOATS SURGERIES GAMES SHOP GRPS GIGS GIG_NO RANKS PURSE WINS_FOR TIERS FAST JOBS_NPC SPOTS SCHOOL_FRIEND DENY PRISON_ACTS POS NEG EMP_LABEL CODES HOURS WORK_ACTS VENUES EXAMS AMEN PARTY DRIVE CASTING CARPET UNIVERSES SAGA_DEALS FLOP_WHY SCHOOLX DEST DEST_TYPES LODGE HOMEGEO BIZ_PROMPTS BIZ_FEEL BIZ_SECT BIZ_IND BIZ_ROAD BIZ_OFFER BIZ_TIPS BIZ_RX BIZ_QTR BIZ_ACTV BIZ_DEMAND DIR LOOKS_OF COUNTRY_LOOKS NAMED_WOMEN NAMED_MEN JUD JUD_CASES BIZ_STUDY FOOD_SUP CINE MAKE WAY KITCH TAL STREAM BIZ_PLAY BIZ_OWN BIZ_PAY SITE WEB_LVL INV_SECT INV_STOCKS INV_COINS INV_COIN_NEW INV_FUNDS INV_FIRST INV_SMALL INV_TAX".split(" ");
const out=`const __o={};for(const n of ${JSON.stringify(names)}){try{__o[n]=eval(n)}catch(e){__o[n]="ERR "+e.message}}__o`;
const ctx=vm.createContext({console,Math,JSON,Object,Array,Date});
const o=vm.runInContext(src+"\n"+out,ctx);
for(const k in o)if(typeof o[k]==="string"&&o[k].startsWith("ERR"))console.error(k,o[k]);
// Lists that also have named parts (crops, rides) keep them as one last object.
fs.writeFileSync(process.argv[2],JSON.stringify(o,(k,v)=>typeof v==="function"?undefined:Array.isArray(v)&&Object.keys(v).some(x=>isNaN(x))?[...v,Object.fromEntries(Object.entries(v).filter(([x])=>isNaN(x)))]:v));
console.log("keys",Object.keys(o).length);
